import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateSheet,
  getBonusBase,
  proficiencyBonusForClass,
  readSavedValues,
} from "./characterSheet.ts";

test("proficiency bonus follows the D&D character level bands", () => {
  assert.equal(proficiencyBonusForClass("Wizard"), 2);
  assert.equal(proficiencyBonusForClass("Fighter 5"), 3);
  assert.equal(proficiencyBonusForClass("Rogue 9"), 4);
  assert.equal(proficiencyBonusForClass("Paladin 13"), 5);
  assert.equal(proficiencyBonusForClass("Bard 17"), 6);
  assert.equal(proficiencyBonusForClass("Fighter 21"), 0);
});

test("ability, skill, saving throw, and passive wisdom values derive from the sheet", () => {
  const result = calculateSheet({
    strength: "15",
    dexterity: "8",
    wisdom: "14",
    proficiency: "3",
    athletics: "true",
    "save-str": "true",
    perception: "true",
  });

  assert.equal(result.abilityBonuses["str-bonus"], "2");
  assert.equal(result.abilityBonuses["dex-bonus"], "-1");
  assert.equal(result.bonuses["athletics-bonus"], "5");
  assert.equal(result.bonuses["acrobatics-bonus"], "-1");
  assert.equal(result.bonuses["save-str-bonus"], "5");
  assert.equal(result.passiveWis, "15");
});

test("user-entered skill adjustments are added to the calculated bonus", () => {
  const result = calculateSheet({
    dexterity: "14",
    proficiency: "2",
    acrobatics: "true",
    "acrobatics-bonus-user": "3",
  });

  assert.equal(result.bonuses["acrobatics-bonus"], "7");
});

test("passive perception includes a manual perception adjustment", () => {
  const result = calculateSheet({
    wisdom: "14",
    proficiency: "2",
    perception: true,
    "perception-bonus-user": "-3",
  });

  assert.equal(result.bonuses["perception-bonus"], "1");
  assert.equal(result.passiveWis, "11");
  assert.equal(
    getBonusBase(
      { wisdom: "14", proficiency: "2", perception: true },
      "perception-bonus",
    ),
    4,
  );
});

test("saved proficiency overrides the class calculation, with a fallback for older data", () => {
  function storageFor(entries) {
    const data = new Map(Object.entries(entries));
    return {
      length: data.size,
      key: (index) => [...data.keys()][index] ?? null,
      getItem: (key) => data.get(key) ?? null,
    };
  }

  assert.equal(
    readSavedValues(storageFor({ class: "Wizard 5", proficiency: "5" }))
      .proficiency,
    "5",
  );
  assert.equal(
    readSavedValues(storageFor({ class: "Wizard 5" })).proficiency,
    "3",
  );
});
