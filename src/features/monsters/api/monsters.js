const API_URL = 'https://www.dnd5eapi.co/api/monsters/';
const CACHE_PREFIX = 'monster-cache:';
const CACHE_DURATION = 24 * 60 * 60 * 1000;
const MAX_CONCURRENT_REQUESTS = 8;
const REQUEST_INTERVAL = 50;
const REQUEST_TIMEOUT = 15000;

function readCache(key) {
  try {
    const value = localStorage.getItem(CACHE_PREFIX + key);
    if (value) return JSON.parse(value);
    if (key === 'list') return null;
    const legacy = localStorage.getItem(key);
    if (!legacy) return null;
    return {
      data: JSON.parse(legacy),
      expiresAt: Number(localStorage.getItem('!expiration date monsters')),
    };
  } catch (error) {
    console.warn('Could not read the monster cache:', error);
    return null;
  }
}

function writeCache(key, data) {
  try {
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({
      data,
      expiresAt: Date.now() + CACHE_DURATION,
    }));
  } catch (error) {
    console.warn('Could not save the monster cache:', error);
  }
}

function wait(ms, signal) {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Request aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', abort);
      resolve();
    }, ms);
    function abort() {
      clearTimeout(timer);
      reject(new DOMException('Request aborted', 'AbortError'));
    }
    signal.addEventListener('abort', abort, { once: true });
  });
}

async function fetchWithTimeout(url, signal) {
  const controller = new AbortController();
  const abort = () => controller.abort();
  if (signal.aborted) abort();
  else signal.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(abort, REQUEST_TIMEOUT);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
    signal.removeEventListener('abort', abort);
  }
}

export async function fetchMonsterList(signal) {
  try {
    const response = await fetchWithTimeout(API_URL, signal);
    if (!response.ok) throw new Error(`Monster list request failed (HTTP ${response.status})`);
    const data = await response.json();
    if (!Array.isArray(data.results)) throw new Error('Invalid monster list response');
    writeCache('list', data.results);
    return { monsters: data.results, stale: false };
  } catch (error) {
    if (signal.aborted) throw error;
    const cached = readCache('list');
    if (Array.isArray(cached?.data)) return { monsters: cached.data, stale: true };
    throw error;
  }
}

export async function loadMonsterDetails(monsters, signal, onMonster, onComplete) {
  let nextRequestAt = 0;
  let pauseUntil = 0;
  let nextIndex = 0;
  const pending = [];

  for (const item of monsters) {
    if (signal.aborted) return;
    const cached = readCache(item.index);
    if (cached?.data?.index === item.index && cached.data.name) {
      onMonster(cached.data);
      if (cached.expiresAt > Date.now()) {
        onComplete(item.index, null);
        continue;
      }
    }
    pending.push(item);
  }

  async function fetchDetail(index) {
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
        response = await fetchWithTimeout(`${API_URL}${encodeURIComponent(index)}`, signal);
      } catch (error) {
        if (signal.aborted || attempt === 2) throw error;
        await wait(1000 * (2 ** attempt), signal);
        continue;
      }
      if (response.ok) {
        const data = await response.json();
        if (data.index !== index || !data.name) throw new Error(`Invalid monster response for ${index}`);
        return data;
      }
      if ((response.status !== 429 && response.status < 500) || attempt === 2) {
        throw new Error(`Monster ${index} request failed (HTTP ${response.status})`);
      }
      const retryAfter = response.headers.get('Retry-After');
      const seconds = Number(retryAfter);
      const retryDate = Date.parse(retryAfter);
      const delay = retryAfter && Number.isFinite(seconds)
        ? seconds * 1000
        : Number.isFinite(retryDate) ? retryDate - Date.now() : 1000 * (2 ** attempt);
      if (response.status === 429) pauseUntil = Math.max(pauseUntil, Date.now() + Math.max(0, delay));
      else await wait(Math.max(0, delay), signal);
    }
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

  await Promise.all(Array.from({ length: Math.min(MAX_CONCURRENT_REQUESTS, pending.length) }, worker));
}
