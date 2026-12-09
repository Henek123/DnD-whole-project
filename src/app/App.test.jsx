import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import App from "./App";

vi.mock("./useAccount", () => ({
  default: () => ({ auth: null, authLoading: false, userUID: false }),
}));
vi.mock("./useTheme", () => ({
  default: () => ({ theme: "light", setTheme: vi.fn() }),
}));
vi.mock("../features/characters/App.jsx", () => ({
  default: () => <div>Character tool</div>,
}));
vi.mock("../features/monsters/App.jsx", () => ({
  default: () => <div>Monster tool</div>,
}));
vi.mock("../features/spells/App.jsx", () => ({
  default: () => <div>Spell tool</div>,
}));

afterEach(() => {
  cleanup();
  window.history.replaceState(null, "", window.location.pathname);
});

test.each([
  ["spell-list", "Spell tool"],
  ["monster-list", "Monster tool"],
  ["character-sheet", "Character tool"],
])("opens %s from the initial URL", async (route, content) => {
  window.history.replaceState(null, "", `#/${route}`);
  render(<App />);
  expect(await screen.findByText(content)).toBeInTheDocument();
});

test("navigates from a restored tool to the launcher and back", async () => {
  window.history.replaceState(null, "", "#/spell-list");
  render(<App />);
  await screen.findByText("Spell tool");
  fireEvent.click(screen.getByRole("button", { name: "All tools" }));
  await screen.findByRole("heading", { name: "One adventure. Every tool." });
  fireEvent.click(screen.getByRole("button", { name: /^Spell list/ }));
  await waitFor(() =>
    expect(screen.getByText("Spell tool")).toBeInTheDocument(),
  );
});
