import test from "node:test";
import assert from "node:assert/strict";
import { fetchMonsterList, loadMonsterDetails } from "./monsters.ts";

test("validates monster responses and falls back to a valid cached list", async (t) => {
  const cache = new Map();
  globalThis.localStorage = {
    getItem: (key) => cache.get(key) ?? null,
    setItem: (key, value) => cache.set(key, value),
  };
  t.after(() => {
    delete globalThis.localStorage;
  });
  let response = { results: [{ index: "aboleth", name: "Aboleth" }] };
  t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
    json: async () => response,
  }));
  const signal = new AbortController().signal;

  assert.deepEqual(await fetchMonsterList(signal), {
    monsters: response.results,
    stale: false,
  });
  response = { results: [{ index: "broken" }] };
  assert.deepEqual(await fetchMonsterList(signal), {
    monsters: [{ index: "aboleth", name: "Aboleth" }],
    stale: true,
  });
  cache.clear();
  await assert.rejects(
    fetchMonsterList(signal),
    /Invalid monster list response/,
  );
});

test("reports malformed monster details instead of caching them", async (t) => {
  const cache = new Map();
  globalThis.localStorage = {
    getItem: (key) => cache.get(key) ?? null,
    setItem: (key, value) => cache.set(key, value),
  };
  t.after(() => {
    delete globalThis.localStorage;
  });
  t.mock.method(globalThis, "fetch", async () => ({
    ok: true,
    json: async () => ({ index: "different", name: "Wrong monster" }),
  }));
  const completed = [];
  const monsters = [];
  await loadMonsterDetails(
    [{ index: "aboleth" }],
    new AbortController().signal,
    (monster) => monsters.push(monster),
    (index, error) => completed.push({ index, error }),
  );
  assert.equal(monsters.length, 0);
  assert.match(completed[0].error.message, /Invalid monster response/);
  assert.equal(cache.size, 0);
});
