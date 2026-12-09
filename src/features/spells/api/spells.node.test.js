import test from "node:test";
import assert from "node:assert/strict";
import axios from "axios";

test("validates spell responses and caches normalized details", async (t) => {
  const cache = new Map();
  globalThis.window = {
    localStorage: {
      getItem: (key) => cache.get(key) ?? null,
      setItem: (key, value) => cache.set(key, value),
    },
  };
  t.after(() => {
    delete globalThis.window;
  });
  let data;
  const originalAdapter = axios.defaults.adapter;
  axios.defaults.adapter = async (config) => ({
    data,
    status: 200,
    statusText: "OK",
    headers: {},
    config,
  });
  t.after(() => {
    axios.defaults.adapter = originalAdapter;
  });
  const { getSpells, getSpell, getCachedSpell } = await import("./spells.ts");

  data = { results: [{ index: "fireball", name: "Fireball", level: 3 }] };
  assert.deepEqual(await getSpells(), data.results);
  data = { results: [{ index: "fireball", name: "Fireball" }] };
  await assert.rejects(getSpells(), /Invalid spell list response/);

  data = { index: "wrong", name: "Wrong spell" };
  await assert.rejects(getSpell("fireball"), /Invalid spell response/);
  data = {
    index: "fireball",
    name: "Fireball",
    description: "Fire!",
    higher_level: "More fire!",
  };
  const spell = await getSpell("fireball");
  assert.deepEqual(spell.desc, ["Fire!"]);
  assert.deepEqual(spell.higher_level, ["More fire!"]);
  assert.deepEqual(getCachedSpell("fireball"), spell);

  data = {
    index: "mage-hand",
    name: "Mage Hand",
    description: null,
    higher_level: null,
  };
  const cantrip = await getSpell("mage-hand");
  assert.deepEqual(cantrip.desc, []);
  assert.deepEqual(cantrip.higher_level, []);
});
