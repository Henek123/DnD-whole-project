import { afterEach, beforeEach, expect, test, vi } from "vitest";
import { fetchMonsterList, loadMonsterDetails } from "./monsters";

beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
});

afterEach(() => {
  vi.restoreAllMocks();
  vi.useRealTimers();
});

test("limits concurrent requests and caches successful details", async () => {
  const pending = [];
  let active = 0;
  let maxActive = 0;
  const fetchMock = vi.spyOn(globalThis, "fetch").mockImplementation((url) => {
    active++;
    maxActive = Math.max(maxActive, active);
    return new Promise((resolve) =>
      pending.push(() => {
        active--;
        const index = url.split("/").pop();
        resolve({ ok: true, json: async () => ({ index, name: index }) });
      }),
    );
  });
  const items = Array.from({ length: 10 }, (_, index) => ({
    index: String(index),
  }));
  const onMonster = vi.fn();
  const onComplete = vi.fn();
  const controller = new AbortController();
  const loading = loadMonsterDetails(
    items,
    controller.signal,
    onMonster,
    onComplete,
  );

  await vi.advanceTimersByTimeAsync(500);
  expect(fetchMock).toHaveBeenCalledTimes(8);
  expect(maxActive).toBe(8);
  pending.splice(0).forEach((resolve) => resolve());
  await vi.advanceTimersByTimeAsync(500);
  pending.splice(0).forEach((resolve) => resolve());
  await loading;
  expect(onMonster).toHaveBeenCalledTimes(10);
  expect(onComplete).toHaveBeenCalledTimes(10);

  fetchMock.mockClear();
  await loadMonsterDetails(items, controller.signal, onMonster, onComplete);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("displays all stale cached details before waiting for refreshes", async () => {
  const monsters = Array.from({ length: 10 }, (_, index) => ({
    index: String(index),
    name: `Monster ${index}`,
  }));
  monsters.forEach((monster) =>
    localStorage.setItem(
      `monster-cache:${monster.index}`,
      JSON.stringify({ data: monster, expiresAt: 0 }),
    ),
  );
  const controller = new AbortController();
  vi.spyOn(globalThis, "fetch").mockImplementation(
    (url, { signal }) =>
      new Promise((resolve, reject) =>
        signal.addEventListener("abort", () =>
          reject(new DOMException("Aborted", "AbortError")),
        ),
      ),
  );
  const onMonster = vi.fn();
  const loading = loadMonsterDetails(
    monsters,
    controller.signal,
    onMonster,
    vi.fn(),
  );

  expect(onMonster).toHaveBeenCalledTimes(10);
  controller.abort();
  await loading;
});

test("paces queued requests after a shared rate-limit pause", async () => {
  const starts = [];
  let first = true;
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    starts.push(Date.now());
    if (first) {
      first = false;
      return {
        ok: false,
        status: 429,
        headers: new Headers({ "Retry-After": "1" }),
      };
    }
    const index = url.split("/").pop();
    return { ok: true, json: async () => ({ index, name: index }) };
  });
  const items = Array.from({ length: 4 }, (_, index) => ({
    index: String(index),
  }));
  const loading = loadMonsterDetails(
    items,
    new AbortController().signal,
    vi.fn(),
    vi.fn(),
  );
  await vi.runAllTimersAsync();
  await loading;
  expect(starts).toHaveLength(5);
  const afterPause = starts.slice(1);
  expect(afterPause[0] - starts[0]).toBeGreaterThanOrEqual(1000);
  for (let i = 1; i < afterPause.length; i++) {
    expect(afterPause[i] - afterPause[i - 1]).toBeGreaterThanOrEqual(50);
  }
});

test("respects rate limits and retries a detail request", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockResolvedValueOnce({
      ok: false,
      status: 429,
      headers: new Headers({ "Retry-After": "2" }),
    })
    .mockResolvedValueOnce({
      ok: true,
      json: async () => ({ index: "aboleth", name: "Aboleth" }),
    });
  const onMonster = vi.fn();
  const onComplete = vi.fn();
  const loading = loadMonsterDetails(
    [{ index: "aboleth" }],
    new AbortController().signal,
    onMonster,
    onComplete,
  );

  await vi.advanceTimersByTimeAsync(1999);
  expect(fetchMock).toHaveBeenCalledTimes(1);
  await vi.advanceTimersByTimeAsync(1001);
  await loading;
  expect(fetchMock).toHaveBeenCalledTimes(2);
  expect(onMonster).toHaveBeenCalledWith({ index: "aboleth", name: "Aboleth" });
  expect(onComplete).toHaveBeenCalledWith("aboleth", null);
});

test("uses stale cached detail if refreshing fails", async () => {
  const monster = { index: "aboleth", name: "Aboleth" };
  localStorage.setItem(
    "monster-cache:aboleth",
    JSON.stringify({ data: monster, expiresAt: 0 }),
  );
  vi.spyOn(globalThis, "fetch").mockResolvedValue({ ok: false, status: 404 });
  const onMonster = vi.fn();
  const onComplete = vi.fn();
  const loading = loadMonsterDetails(
    [monster],
    new AbortController().signal,
    onMonster,
    onComplete,
  );

  await vi.runAllTimersAsync();
  await loading;
  expect(onMonster).toHaveBeenCalledWith(monster);
  expect(onComplete).toHaveBeenCalledWith("aboleth", expect.any(Error));
});

test("reuses unexpired monster data from the previous cache", async () => {
  const monster = { index: "aboleth", name: "Aboleth" };
  localStorage.setItem(monster.index, JSON.stringify(monster));
  localStorage.setItem("!expiration date monsters", String(Date.now() + 10000));
  const fetchMock = vi.spyOn(globalThis, "fetch");
  const onMonster = vi.fn();

  await loadMonsterDetails(
    [monster],
    new AbortController().signal,
    onMonster,
    vi.fn(),
  );
  expect(onMonster).toHaveBeenCalledWith(monster);
  expect(fetchMock).not.toHaveBeenCalled();
});

test("falls back to the saved list when the API fails", async () => {
  const monsters = [{ index: "aboleth", name: "Aboleth" }];
  localStorage.setItem(
    "monster-cache:list",
    JSON.stringify({ data: monsters, expiresAt: 0 }),
  );
  vi.spyOn(globalThis, "fetch").mockRejectedValue(new Error("Offline"));

  await expect(fetchMonsterList(new AbortController().signal)).resolves.toEqual(
    { monsters, stale: true },
  );
});

test("cancels queued requests when the component unmounts", async () => {
  const fetchMock = vi
    .spyOn(globalThis, "fetch")
    .mockImplementation(
      (url, { signal }) =>
        new Promise((resolve, reject) =>
          signal.addEventListener("abort", () =>
            reject(new DOMException("Aborted", "AbortError")),
          ),
        ),
    );
  const controller = new AbortController();
  const onComplete = vi.fn();
  const loading = loadMonsterDetails(
    [{ index: "a" }, { index: "b" }],
    controller.signal,
    vi.fn(),
    onComplete,
  );
  await vi.advanceTimersByTimeAsync(0);
  controller.abort();
  await loading;
  expect(fetchMock).toHaveBeenCalledTimes(1);
  expect(onComplete).not.toHaveBeenCalled();
});
