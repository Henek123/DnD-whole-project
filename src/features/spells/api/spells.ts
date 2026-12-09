import axios from "axios";

const apiVersion = "2024";
const api = axios.create({
  baseURL: `https://www.dnd5eapi.co/api/${apiVersion}`,
});

const spellCacheDuration = 1000 * 60 * 60 * 24;
type SpellText = string | string[] | null;
type SpellFields = Record<string, unknown> & {
  desc?: SpellText;
  description?: SpellText;
  higher_level?: SpellText;
};
export type SpellSummary = { index: string; name: string; level: number };
export type SpellDetail = SpellFields & {
  index: string;
  name: string;
  desc: string[];
  higher_level: string[];
};
const spellRequests = new Map<string, Promise<SpellDetail>>();

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isSpellText(value: unknown): value is SpellText | undefined {
  return (
    value == null ||
    typeof value === "string" ||
    (Array.isArray(value) && value.every((item) => typeof item === "string"))
  );
}

function isSpellFields(value: unknown): value is SpellFields {
  return (
    isRecord(value) &&
    isSpellText(value.desc) &&
    isSpellText(value.description) &&
    isSpellText(value.higher_level)
  );
}

function isSpellSummary(value: unknown): value is SpellSummary {
  return (
    isRecord(value) &&
    typeof value.index === "string" &&
    typeof value.name === "string" &&
    typeof value.level === "number"
  );
}

export function normalizeSpell<T extends SpellFields>(spell: T) {
  const description = spell.desc || spell.description;
  const higherLevel = spell.higher_level;

  return {
    ...spell,
    desc: Array.isArray(description)
      ? description
      : description
        ? [description]
        : [],
    higher_level: Array.isArray(higherLevel)
      ? higherLevel
      : higherLevel
        ? [higherLevel]
        : [],
  };
}

export async function getSpells({
  className,
  school,
}: { className?: string; school?: string } = {}): Promise<SpellSummary[]> {
  const endpoint = className
    ? `/classes/${encodeURIComponent(className)}/spells`
    : "/spells";
  const options = school
    ? { params: { school: school.toLowerCase() } }
    : undefined;
  const { data } = await api.get<unknown>(endpoint, options);
  if (
    !isRecord(data) ||
    !Array.isArray(data.results) ||
    !data.results.every(isSpellSummary)
  ) {
    throw new Error("Invalid spell list response");
  }
  return data.results;
}

function readCachedSpell(cacheKey: string): SpellDetail | null {
  try {
    const cachedValue = window.localStorage.getItem(cacheKey);
    if (!cachedValue) return null;

    const cachedSpell: unknown = JSON.parse(cachedValue);
    if (
      !isRecord(cachedSpell) ||
      typeof cachedSpell.expiresAt !== "number" ||
      !isSpellFields(cachedSpell.data) ||
      typeof cachedSpell.data.index !== "string" ||
      typeof cachedSpell.data.name !== "string"
    )
      throw new Error("Invalid spell cache entry");
    if (cachedSpell.expiresAt > Date.now()) {
      return {
        ...normalizeSpell(cachedSpell.data),
        index: cachedSpell.data.index,
        name: cachedSpell.data.name,
      };
    }
  } catch (error) {
    console.warn("Unable to read the spell cache.", error);
  }
  return null;
}

function writeCachedSpell(cacheKey: string, spell: SpellDetail) {
  try {
    window.localStorage.setItem(
      cacheKey,
      JSON.stringify({
        expiresAt: Date.now() + spellCacheDuration,
        data: spell,
      }),
    );
  } catch (error) {
    console.warn("Unable to write the spell cache.", error);
  }
}

export function getCachedSpell(index: string): SpellDetail | null {
  if (!index) return null;
  return readCachedSpell(`dnd5e-spell-${apiVersion}-v2:${index}`);
}

export async function getSpell(index: string): Promise<SpellDetail> {
  if (!index) throw new Error("A spell index is required.");

  const cacheKey = `dnd5e-spell-${apiVersion}-v2:${index}`;
  const cachedSpell = getCachedSpell(index);
  if (cachedSpell) return cachedSpell;
  const pending = spellRequests.get(index);
  if (pending) return pending;

  const request = api
    .get<unknown>(`/spells/${encodeURIComponent(index)}`)
    .then(({ data }) => {
      if (
        !isSpellFields(data) ||
        data.index !== index ||
        typeof data.name !== "string"
      ) {
        throw new Error(`Invalid spell response for ${index}`);
      }
      const spell = { ...normalizeSpell(data), index, name: data.name };
      writeCachedSpell(cacheKey, spell);
      return spell;
    })
    .finally(() => {
      spellRequests.delete(index);
    });

  spellRequests.set(index, request);
  return request;
}
