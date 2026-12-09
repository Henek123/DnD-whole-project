import { fireEvent, render, screen } from "@testing-library/react";
import { expect, test, vi } from "vitest";
import Header from "./Header";

test("shows shared account controls and the active feature action", () => {
  const onHome = vi.fn();
  const onToggleTheme = vi.fn();
  const onToggleSavedSpells = vi.fn();
  render(
    <Header
      activeTool="spell-list"
      onHome={onHome}
      theme="light"
      onToggleTheme={onToggleTheme}
      account={{ auth: null, authLoading: false, userUID: false }}
      showSavedSpells={false}
      onToggleSavedSpells={onToggleSavedSpells}
    />,
  );

  expect(
    screen.queryByRole("button", { name: "Log In" }),
  ).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "All tools" }));
  fireEvent.click(screen.getByRole("button", { name: "Switch to dark theme" }));
  fireEvent.click(screen.getByRole("button", { name: "Show Saved Spells" }));
  expect(onHome).toHaveBeenCalledOnce();
  expect(onToggleTheme).toHaveBeenCalledOnce();
  expect(onToggleSavedSpells).toHaveBeenCalledOnce();
});
