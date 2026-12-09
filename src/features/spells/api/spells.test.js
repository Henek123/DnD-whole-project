import axios from "axios";
import { getSpells, normalizeSpell } from "./spells";

vi.mock("axios", () => ({
  default: { create: vi.fn(() => ({ get: vi.fn() })) },
}));

const api = axios.create.mock.results[0].value;

beforeEach(() => {
  api.get.mockReset();
});

test("loads summaries without requesting every spell detail", async () => {
  const summaries = [{ index: "fireball", name: "Fireball", level: 3 }];
  api.get.mockResolvedValue({ data: { results: summaries } });

  await expect(getSpells()).resolves.toEqual(summaries);
  expect(api.get).toHaveBeenCalledTimes(1);
  expect(api.get).toHaveBeenCalledWith("/spells", undefined);
});

test("queries the API for a selected school", async () => {
  api.get.mockResolvedValue({ data: { results: [] } });

  await getSpells({ school: "Evocation" });
  expect(api.get).toHaveBeenCalledWith("/spells", {
    params: { school: "evocation" },
  });
});

test("queries the class spell endpoint", async () => {
  api.get.mockResolvedValue({ data: { results: [] } });

  await getSpells({ className: "wizard" });
  expect(api.get).toHaveBeenCalledWith("/classes/wizard/spells", undefined);
});

test("propagates summary request failures", async () => {
  api.get.mockRejectedValue(new Error("Network error"));
  await expect(getSpells()).rejects.toThrow("Network error");
});

test("normalizes the 2024 REST spell text fields for the card UI", () => {
  const spell = normalizeSpell({
    description: "A spell description.",
    higher_level: "The damage increases at higher levels.",
  });

  expect(spell.desc).toEqual(["A spell description."]);
  expect(spell.higher_level).toEqual([
    "The damage increases at higher levels.",
  ]);
});

test("preserves text fields that are already arrays", () => {
  const spell = normalizeSpell({
    desc: ["First paragraph.", "Second paragraph."],
    higher_level: [],
  });

  expect(spell.desc).toEqual(["First paragraph.", "Second paragraph."]);
  expect(spell.higher_level).toEqual([]);
});
