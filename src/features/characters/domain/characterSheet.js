export const abilities = [
  { id: "strength", bonusId: "str-bonus", label: "Strength", abbreviation: "Str" },
  { id: "dexterity", bonusId: "dex-bonus", label: "Dexterity", abbreviation: "Dex" },
  { id: "constitution", bonusId: "con-bonus", label: "Constitution", abbreviation: "Con" },
  { id: "wisdom", bonusId: "wis-bonus", label: "Wisdom", abbreviation: "Wis" },
  { id: "inteligence", bonusId: "int-bonus", label: "Intelligence", abbreviation: "Int" },
  { id: "charisma", bonusId: "cha-bonus", label: "Charisma", abbreviation: "Cha" },
];

export const skills = [
  { id: "acrobatics", ability: "dexterity", label: "Acrobatics" },
  { id: "handling", ability: "wisdom", label: "Animal Handling" },
  { id: "arcana", ability: "inteligence", label: "Arcana" },
  { id: "athletics", ability: "strength", label: "Athletics" },
  { id: "deception", ability: "charisma", label: "Deception" },
  { id: "history", ability: "inteligence", label: "History" },
  { id: "insight", ability: "wisdom", label: "Insight" },
  { id: "intimidation", ability: "charisma", label: "Intimidation" },
  { id: "invegistation", ability: "inteligence", label: "Investigation" },
  { id: "medicine", ability: "wisdom", label: "Medicine" },
  { id: "nature", ability: "inteligence", label: "Nature" },
  { id: "perception", ability: "wisdom", label: "Perception" },
  { id: "performance", ability: "charisma", label: "Performance" },
  { id: "presuasion", ability: "charisma", label: "Persuasion" },
  { id: "religion", ability: "inteligence", label: "Religion" },
  { id: "sleight", ability: "dexterity", label: "Sleight of Hand" },
  { id: "stealth", ability: "dexterity", label: "Stealth" },
  { id: "survival", ability: "wisdom", label: "Survival" },
];

export const savingThrows = [
  { id: "save-str", ability: "strength" },
  { id: "save-dex", ability: "dexterity" },
  { id: "save-con", ability: "constitution" },
  { id: "save-wis", ability: "wisdom" },
  { id: "save-int", ability: "inteligence" },
  { id: "save-cha", ability: "charisma" },
];

const numericValue = (value) => Number(value) || 0;

export function proficiencyBonusForClass(classAndLevel = "") {
  const level = Number(classAndLevel.match(/\d+/)?.[0] ?? 1);
  if (level >= 1 && level <= 4) return 2;
  if (level >= 5 && level <= 8) return 3;
  if (level >= 9 && level <= 12) return 4;
  if (level >= 13 && level <= 16) return 5;
  if (level >= 17 && level <= 20) return 6;
  return 0;
}

export function readSavedValues(storage) {
  const values = {};
  for (let index = 0; index < storage.length; index += 1) {
    const key = storage.key(index);
    if (key !== null) values[key] = storage.getItem(key);
  }
  values.proficiency ??= String(proficiencyBonusForClass(values.class ?? ""));
  return values;
}

export function calculateAbilityBonuses(values) {
  return Object.fromEntries(
    abilities.map(({ id, bonusId }) => {
      const score = values[id];
      return [
        bonusId,
        score === undefined || score === "" ? "" : String(Math.floor((numericValue(score) - 10) / 2)),
      ];
    }),
  );
}

export function calculateSheet(values) {
  const abilityBonuses = calculateAbilityBonuses(values);
  const proficiency = numericValue(values.proficiency);
  const bonuses = {};
  const calculateBonus = ({ id, ability }, bonusId) => {
    const statBonus = numericValue(abilityBonuses[abilities.find((stat) => stat.id === ability).bonusId]);
    const proficient = values[id] === true || values[id] === "true";
    const userBonus = numericValue(values[`${bonusId}-user`]);
    bonuses[bonusId] = String(statBonus + (proficient ? proficiency : 0) + userBonus);
  };

  skills.forEach((skill) => calculateBonus(skill, `${skill.id}-bonus`));
  savingThrows.forEach((save) => calculateBonus(save, `${save.id}-bonus`));

  return {
    abilityBonuses,
    bonuses,
    passiveWis: String(10 + numericValue(bonuses["perception-bonus"])),
  };
}

export function getBonusBase(values, bonusId) {
  const skill = skills.find(({ id }) => `${id}-bonus` === bonusId);
  const save = savingThrows.find(({ id }) => `${id}-bonus` === bonusId);
  const entry = skill ?? save;
  if (!entry) return null;

  const ability = abilities.find(({ id }) => id === entry.ability);
  const statBonus = numericValue(calculateAbilityBonuses(values)[ability.bonusId]);
  return statBonus + (values[entry.id] === true || values[entry.id] === "true"
    ? numericValue(values.proficiency)
    : 0);
}
