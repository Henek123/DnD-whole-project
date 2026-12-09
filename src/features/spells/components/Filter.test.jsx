import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import Filter from "./Filter";

test("allows multiple level selections", () => {
  const handleClick = vi.fn();
  render(<Filter handleClick={handleClick} />);

  fireEvent.click(screen.getByRole("button", { name: "Cantrips" }));
  fireEvent.click(screen.getByRole("button", { name: "Level 3" }));

  expect(screen.getByRole("button", { name: "Cantrips" })).toHaveClass(
    "active",
  );
  expect(screen.getByRole("button", { name: "Cantrips" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  expect(screen.getByRole("button", { name: "Level 3" })).toHaveClass("active");
  expect(handleClick).toHaveBeenLastCalledWith({
    levels: [0, 3],
    classes: [],
    schools: [],
    prepared: false,
  });
});

test("allows multiple class selections", () => {
  const handleClick = vi.fn();
  render(<Filter handleClick={handleClick} />);

  fireEvent.click(screen.getByRole("button", { name: "Wizard" }));
  fireEvent.click(screen.getByRole("button", { name: "Cleric" }));

  expect(screen.getByRole("button", { name: "Wizard" })).toHaveClass("active");
  expect(screen.getByRole("button", { name: "Cleric" })).toHaveClass("active");
  expect(handleClick).toHaveBeenLastCalledWith({
    levels: [],
    classes: ["wizard", "cleric"],
    schools: [],
    prepared: false,
  });
});
