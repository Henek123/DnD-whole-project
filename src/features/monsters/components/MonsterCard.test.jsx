import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test } from "vitest";
import MonsterCard from "./MonsterCard";

test("shows monster summary and expands its details", () => {
  const monster = {
    name: "Aboleth",
    size: "Large",
    type: "aberration",
    alignment: "lawful evil",
    challenge_rating: 10,
    armor_class: [{ value: 17, type: "natural" }],
    hit_points: 135,
    hit_points_roll: "18d10",
    speed: { walk: "10 ft." },
    strength: 21,
    dexterity: 9,
    constitution: 15,
    intelligence: 18,
    wisdom: 15,
    charisma: 18,
    proficiencies: [
      {
        proficiency: {
          index: "skill-sleight-of-hand",
          name: "Skill: Sleight of Hand",
        },
        value: 5,
      },
    ],
    damage_vulnerabilities: [],
    damage_resistances: [],
    damage_immunities: [],
    condition_immunities: [],
    senses: {},
    languages: "",
    special_abilities: [],
    actions: [],
    legendary_actions: [],
    xp: 5900,
  };
  render(<MonsterCard monster={monster} />);
  expect(screen.getByText("CR 10")).toBeInTheDocument();
  expect(screen.getByText("135")).toBeInTheDocument();
  const toggle = screen.getByRole("button", { name: "Show Aboleth details" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(toggle);
  expect(
    screen.getByRole("button", { name: "Hide Aboleth details" }),
  ).toHaveAttribute("aria-expanded", "true");
  expect(screen.getByText(/5900 XP/)).toBeInTheDocument();
  expect(screen.getByText(/Sleight of Hand \+5/)).toBeInTheDocument();
});
