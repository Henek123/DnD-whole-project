const API_URL = "https://www.dnd5eapi.co/api/monsters/";
const CACHE_PREFIX = "monster-cache:";
const CACHE_DURATION = 24 * 60 * 60 * 1000;
const MAX_CONCURRENT_REQUESTS = 8;
const REQUEST_INTERVAL = 50;
const REQUEST_TIMEOUT = 15000;

export type MonsterSummary = { index: string; name: string };
export type MonsterDetail = MonsterSummary & Record<string, unknown>;
type CacheEntry = { data: unknown; expiresAt: number };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isMonster(value: unknown): value is MonsterDetail {
  return (
    isRecord(value) &&
    typeof value.index === "string" &&
    typeof value.name === "string"
  );
}

function isMonsterList(value: unknown): value is MonsterSummary[] {
  return Array.isArray(value) && value.every(isMonster);
}

function readCache(key: string): CacheEntry | null {
  try {
    const value = localStorage.getItem(CACHE_PREFIX + key);
    if (value) {
      const cached: unknown = JSON.parse(value);
      if (
        isRecord(cached) &&
        "data" in cached &&
        typeof cached.expiresAt === "number"
      ) {
        return { data: cached.data, expiresAt: cached.expiresAt };
      }
      throw new Error("Invalid monster cache entry");
    }
    if (key === "list") return null;
    const legacy = localStorage.getItem(key);
    if (!legacy) return null;
    return {
      data: JSON.parse(legacy),
      expiresAt: Number(localStorage.getItem("!expiration date monsters")),
    };
  } catch (error) {
    console.warn("Could not read the monster cache:", error);
    return null;
  }
}

function writeCache(key: string, data: unknown) {
  try {
    localStorage.setItem(
      CACHE_PREFIX + key,
      JSON.stringify({
        data,
        expiresAt: Date.now() + CACHE_DURATION,
      }),
    );
  } catch (error) {
    console.warn("Could not save the monster cache:", error);
  }
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException("Request aborted", "AbortError"));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", abort);
      resolve();
    }, ms);
    function abort() {
      clearTimeout(timer);
      reject(new DOMException("Request aborted", "AbortError"));
    }
    signal.addEventListener("abort", abort, { once: true });
  });
}

async function fetchWithTimeout(url: string, signal: AbortSignal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  else signal.addEventListener("abort", abort, { once: true });
  const timer = setTimeout(abort, REQUEST_TIMEOUT);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener("abort", abort);
  }
}

export async function fetchMonsterList(
  signal: AbortSignal,
): Promise<{ monsters: MonsterSummary[]; stale: boolean }> {
  try {
    const response = await fetchWithTimeout(API_URL, signal);
    if (!response.ok)
      throw new Error(`Monster list request failed (HTTP ${response.status})`);
    const data: unknown = await response.json();
    if (!isRecord(data) || !isMonsterList(data.results))
      throw new Error("Invalid monster list response");
    writeCache("list", data.results);
    return { monsters: data.results, stale: false };
  } catch (error) {
    if (signal.aborted) throw error;
    const cached = readCache("list");
    if (isMonsterList(cached?.data))
      return { monsters: cached.data, stale: true };
    throw error;
  }
}

export async function loadMonsterDetails(
  monsters: ReadonlyArray<Pick<MonsterSummary, "index">>,
  signal: AbortSignal,
  onMonster: (monster: MonsterDetail) => void,
  onComplete: (index: string, error: unknown) => void,
): Promise<void> {
  let nextRequestAt = 0;
  let pauseUntil = 0;
  let nextIndex = 0;
  const pending: Array<Pick<MonsterSummary, "index">> = [];

  for (const item of monsters) {
    if (signal.aborted) return;
    const cached = readCache(item.index);
    if (
      cached &&
      isMonster(cached.data) &&
      cached.data.index === item.index &&
      cached.data.name
    ) {
      onMonster(cached.data);
      if (cached.expiresAt > Date.now()) {
        onComplete(item.index, null);
        continue;
      }
    }
    pending.push(item);
  }

  async function fetchDetail(index: string): Promise<MonsterDetail> {
    for (let attempt = 0; attempt < 3; attempt++) {
      const start = Math.max(Date.now(), nextRequestAt, pauseUntil);
      nextRequestAt = start + REQUEST_INTERVAL;
      await wait(start - Date.now(), signal);
      // Another request may have been rate-limited while this one was waiting.
      while (Date.now() < pauseUntil) {
        const resume = Math.max(pauseUntil, nextRequestAt);
        nextRequestAt = resume + REQUEST_INTERVAL;
        await wait(resume - Date.now(), signal);
      }
      let response;
      try {
        response = await fetchWithTimeout(
          `${API_URL}${encodeURIComponent(index)}`,
          signal,
        );
      } catch (error) {
        if (signal.aborted || attempt === 2) throw error;
        await wait(1000 * 2 ** attempt, signal);
        continue;
      }
      if (response.ok) {
        const data: unknown = await response.json();
        if (!isMonster(data) || data.index !== index || !data.name)
          throw new Error(`Invalid monster response for ${index}`);
        return data;
      }
      if ((response.status !== 429 && response.status < 500) || attempt === 2) {
        throw new Error(
          `Monster ${index} request failed (HTTP ${response.status})`,
        );
      }
      const retryAfter = response.headers.get("Retry-After");
      const seconds = Number(retryAfter);
      const retryDate = retryAfter === null ? NaN : Date.parse(retryAfter);
      const delay =
        retryAfter && Number.isFinite(seconds)
          ? seconds * 1000
          : Number.isFinite(retryDate)
            ? retryDate - Date.now()
            : 1000 * 2 ** attempt;
      if (response.status === 429)
        pauseUntil = Math.max(pauseUntil, Date.now() + Math.max(0, delay));
      else await wait(Math.max(0, delay), signal);
    }
    throw new Error(`Monster ${index} request failed after retries`);
  }

  async function worker() {
    while (!signal.aborted) {
      const item = pending[nextIndex++];
      if (!item) return;
      try {
        const data = await fetchDetail(item.index);
        if (signal.aborted) return;
        writeCache(item.index, data);
        onMonster(data);
        onComplete(item.index, null);
      } catch (error) {
        if (signal.aborted) return;
        onComplete(item.index, error);
      }
    }
  }

  await Promise.all(
    Array.from(
      { length: Math.min(MAX_CONCURRENT_REQUESTS, pending.length) },
      worker,
    ),
  );
}
