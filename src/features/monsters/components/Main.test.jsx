import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, expect, test, vi } from "vitest";
import Main from "./Main";

vi.mock("./MonsterCard", () => ({
  default: ({ monster }) => <p>{monster.name}</p>,
}));

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

test("shows loaded monsters while other requests fail and allows retry", async () => {
  const list = [
    {
      index: "a",
      name: "Alpha",
      challenge_rating: 1,
      type: "dragon",
      size: "Large",
    },
    {
      index: "b",
      name: "Beta",
      challenge_rating: 2,
      type: "beast",
      size: "Small",
    },
  ];
  let failBeta = true;
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (url.endsWith("/monsters/"))
      return { ok: true, json: async () => ({ results: list }) };
    if (url.endsWith("/a")) return { ok: true, json: async () => list[0] };
    if (failBeta) return { ok: false, status: 404 };
    return { ok: true, json: async () => list[1] };
  });

  render(<Main />);
  expect(await screen.findByText("Alpha")).toBeInTheDocument();
  expect(
    await screen.findByText(/Could not refresh 1 monster/),
  ).toBeInTheDocument();
  failBeta = false;
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText("Beta")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("textbox", { name: "Search monsters" }), {
    target: { value: "beta" },
  });
  await waitFor(() =>
    expect(screen.queryByText("Alpha")).not.toBeInTheDocument(),
  );
});

test("sorts monsters and clears active filters", async () => {
  const list = [
    {
      index: "a",
      name: "Alpha",
      challenge_rating: 1,
      type: "dragon",
      size: "Large",
    },
    {
      index: "b",
      name: "Beta",
      challenge_rating: 2,
      type: "beast",
      size: "Small",
    },
  ];
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (url.endsWith("/monsters/"))
      return { ok: true, json: async () => ({ results: list }) };
    const monster = list.find((item) => url.endsWith(`/${item.index}`));
    return { ok: true, json: async () => monster };
  });
  render(<Main />);
  await screen.findByText("Beta");
  expect(screen.getByText("Showing 2 monsters")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("combobox", { name: "Sort by:" }), {
    target: { value: "cr-desc" },
  });
  const region = screen.getByRole("region", { name: "Monsters" });
  expect(
    within(region)
      .getByText("Beta")
      .compareDocumentPosition(within(region).getByText("Alpha")) &
      Node.DOCUMENT_POSITION_FOLLOWING,
  ).toBeTruthy();

  fireEvent.click(screen.getByRole("checkbox", { name: "Dragon" }));
  expect(screen.getByText("1 Active")).toBeInTheDocument();
  expect(screen.getByText("Showing 1 monsters")).toBeInTheDocument();
  expect(within(region).queryByText("Beta")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(
    screen.queryByRole("checkbox", { name: "All types" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("checkbox", { name: "Dragon" })).not.toBeChecked();
  expect(screen.getByText("0 Active")).toBeInTheDocument();
  expect(within(region).getByText("Beta")).toBeInTheDocument();
  fireEvent.change(screen.getByRole("slider", { name: /From/ }), {
    target: { value: "2" },
  });
  fireEvent.click(screen.getByRole("checkbox", { name: "Small" }));
  expect(screen.getByText("2 Active")).toBeInTheDocument();
  expect(within(region).queryByText("Alpha")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(screen.getByRole("slider", { name: /From/ })).toHaveValue("0");
  expect(screen.getByRole("slider", { name: /To/ })).toHaveValue("30");
  expect(
    screen.queryByRole("checkbox", { name: "All sizes" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("checkbox", { name: "Small" })).not.toBeChecked();
  expect(within(region).getByText("Alpha")).toBeInTheDocument();
});

test("combines type and size filters, then narrows by CR and search", async () => {
  const list = [
    {
      index: "a",
      name: "Alpha",
      challenge_rating: 1,
      type: "dragon",
      size: "Large",
    },
    {
      index: "b",
      name: "Beta",
      challenge_rating: 2,
      type: "beast",
      size: "Small",
    },
    {
      index: "c",
      name: "Gamma",
      challenge_rating: 8,
      type: "fiend",
      size: "Medium",
    },
    {
      index: "d",
      name: "Delta",
      challenge_rating: 15,
      type: "undead",
      size: "Huge",
    },
  ];
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (url.endsWith("/monsters/"))
      return { ok: true, json: async () => ({ results: list }) };
    return {
      ok: true,
      json: async () => list.find((item) => url.endsWith(`/${item.index}`)),
    };
  });
  render(<Main />);
  await screen.findByText("Delta");
  const region = screen.getByRole("region", { name: "Monsters" });

  fireEvent.click(screen.getByRole("checkbox", { name: "Dragon" }));
  expect(within(region).getByText("Alpha")).toBeInTheDocument();
  expect(within(region).queryByText("Beta")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("checkbox", { name: "Small" }));
  expect(within(region).getByText("Alpha")).toBeInTheDocument();
  expect(within(region).getByText("Beta")).toBeInTheDocument();
  expect(within(region).queryByText("Gamma")).not.toBeInTheDocument();
  fireEvent.change(screen.getByRole("slider", { name: /From/ }), {
    target: { value: "8" },
  });
  fireEvent.change(screen.getByRole("slider", { name: /To/ }), {
    target: { value: "8" },
  });
  expect(screen.getByText("3 Active")).toBeInTheDocument();
  expect(within(region).queryByText("Gamma")).not.toBeInTheDocument();
  expect(screen.getByText("Showing 0 monsters")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("checkbox", { name: "Medium" }));
  expect(within(region).getByText("Gamma")).toBeInTheDocument();
  expect(within(region).queryByText("Delta")).not.toBeInTheDocument();
  expect(screen.getByText("Showing 1 monsters")).toBeInTheDocument();

  fireEvent.change(screen.getByRole("textbox", { name: "Search monsters" }), {
    target: { value: "gamma" },
  });
  expect(within(region).getByText("Gamma")).toBeInTheDocument();
  expect(within(region).queryByText("Alpha")).not.toBeInTheDocument();
  expect(within(region).queryByText("Beta")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear search" }));
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(screen.getByText("0 Active")).toBeInTheDocument();
  expect(screen.getByText("Showing 4 monsters")).toBeInTheDocument();
  expect(within(region).getByText("Delta")).toBeInTheDocument();
});

test("filters by an inclusive CR slider range and keeps its bounds ordered", async () => {
  const list = [
    {
      index: "a",
      name: "Alpha",
      challenge_rating: 0.125,
      type: "dragon",
      size: "Large",
    },
    {
      index: "b",
      name: "Beta",
      challenge_rating: 1,
      type: "beast",
      size: "Small",
    },
    {
      index: "c",
      name: "Gamma",
      challenge_rating: 2,
      type: "fiend",
      size: "Medium",
    },
  ];
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (url.endsWith("/monsters/"))
      return { ok: true, json: async () => ({ results: list }) };
    return {
      ok: true,
      json: async () => list.find((item) => url.endsWith(`/${item.index}`)),
    };
  });
  render(<Main />);
  await screen.findByText("Gamma");
  const region = screen.getByRole("region", { name: "Monsters" });
  const from = screen.getByRole("slider", { name: /From/ });
  const to = screen.getByRole("slider", { name: /To/ });

  fireEvent.change(from, { target: { value: "1" } });
  expect(to).toHaveAttribute("min", "1");
  expect(within(region).queryByText("Alpha")).not.toBeInTheDocument();
  fireEvent.change(to, { target: { value: "1" } });
  expect(from).toHaveAttribute("max", "1");
  expect(within(region).getByText("Beta")).toBeInTheDocument();
  expect(within(region).queryByText("Gamma")).not.toBeInTheDocument();
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(from).toHaveValue("0");
  expect(to).toHaveValue("30");
  expect(within(region).getByText("Alpha")).toBeInTheDocument();
  expect(within(region).getByText("Gamma")).toBeInTheDocument();
});

test("selects and deselects multiple types and sizes independently", async () => {
  const list = [
    {
      index: "a",
      name: "Alpha",
      challenge_rating: 1,
      type: "dragon",
      size: "Large",
    },
    {
      index: "b",
      name: "Beta",
      challenge_rating: 2,
      type: "beast",
      size: "Small",
    },
    {
      index: "c",
      name: "Gamma",
      challenge_rating: 8,
      type: "fiend",
      size: "Medium",
    },
    {
      index: "d",
      name: "Delta",
      challenge_rating: 15,
      type: "undead",
      size: "Huge",
    },
  ];
  vi.spyOn(globalThis, "fetch").mockImplementation(async (url) => {
    if (url.endsWith("/monsters/"))
      return { ok: true, json: async () => ({ results: list }) };
    return {
      ok: true,
      json: async () => list.find((item) => url.endsWith(`/${item.index}`)),
    };
  });
  render(<Main />);
  await screen.findByText("Delta");
  const region = screen.getByRole("region", { name: "Monsters" });
  const dragon = screen.getByRole("checkbox", { name: "Dragon" });
  const beast = screen.getByRole("checkbox", { name: "Beast" });
  const medium = screen.getByRole("checkbox", { name: "Medium" });
  const huge = screen.getByRole("checkbox", { name: "Huge" });

  fireEvent.click(dragon);
  fireEvent.click(beast);
  expect(dragon).toBeChecked();
  expect(beast).toBeChecked();
  expect(within(region).getByText("Alpha")).toBeInTheDocument();
  expect(within(region).getByText("Beta")).toBeInTheDocument();
  expect(within(region).queryByText("Gamma")).not.toBeInTheDocument();
  fireEvent.click(medium);
  fireEvent.click(huge);
  expect(screen.getByText("4 Active")).toBeInTheDocument();
  expect(screen.getByText("Showing 4 monsters")).toBeInTheDocument();
  fireEvent.click(dragon);
  fireEvent.click(medium);
  expect(dragon).not.toBeChecked();
  expect(medium).not.toBeChecked();
  expect(beast).toBeChecked();
  expect(huge).toBeChecked();
  expect(within(region).queryByText("Alpha")).not.toBeInTheDocument();
  expect(within(region).queryByText("Gamma")).not.toBeInTheDocument();
  expect(within(region).getByText("Beta")).toBeInTheDocument();
  expect(within(region).getByText("Delta")).toBeInTheDocument();
  fireEvent.click(beast);
  fireEvent.click(huge);
  expect(screen.getByText("0 Active")).toBeInTheDocument();
  expect(screen.getByText("Showing 4 monsters")).toBeInTheDocument();

  fireEvent.click(dragon);
  fireEvent.click(beast);
  fireEvent.click(medium);
  fireEvent.click(huge);
  fireEvent.click(screen.getByRole("button", { name: "Clear" }));
  expect(dragon).not.toBeChecked();
  expect(beast).not.toBeChecked();
  expect(medium).not.toBeChecked();
  expect(huge).not.toBeChecked();
  expect(screen.getByText("Showing 4 monsters")).toBeInTheDocument();
});

test("toggles filters and closes them with Escape", async () => {
  vi.spyOn(globalThis, "fetch").mockResolvedValue({
    ok: true,
    json: async () => ({ results: [] }),
  });
  render(<Main />);
  const toggle = screen.getByRole("button", { name: "Hide filters" });
  expect(toggle).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(toggle);
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(toggle);
  expect(
    screen.getByRole("complementary", { name: "Monster filters" }),
  ).toBeVisible();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(toggle).toHaveAttribute("aria-expanded", "false");
  expect(toggle).toHaveFocus();
  await waitFor(() =>
    expect(
      screen.queryByText("Loading monster list..."),
    ).not.toBeInTheDocument(),
  );
});
