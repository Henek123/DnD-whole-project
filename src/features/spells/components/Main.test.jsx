import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import Main from "./Main";
import { getCachedSpell, getSpell, getSpells } from "../api/spells";

vi.mock("../api/spells", () => ({
  getCachedSpell: vi.fn(() => null),
  getSpells: vi.fn(),
  getSpell: vi.fn(),
}));

const spellList = [
  {
    index: "fireball",
    name: "Fireball",
    level: 3,
    school: { name: "Evocation" },
  },
  {
    index: "mage-hand",
    name: "Mage Hand",
    level: 0,
    school: { name: "Conjuration" },
  },
];

function renderMain(overrides = {}) {
  return render(
    <Main
      savedSpells={[]}
      addSavedSpell={vi.fn()}
      removeSavedSpell={vi.fn()}
      preparedSpells={[]}
      addPreparedSpell={vi.fn()}
      removePreparedSpell={vi.fn()}
      showOverlay={false}
      setShowOverlay={vi.fn()}
      canEditSavedSpells={true}
      {...overrides}
    />,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  getCachedSpell.mockImplementation((index) => {
    const spell = spellList.find((item) => item.index === index);
    return spell ? { ...spell, school: { name: "Evocation" } } : null;
  });
  getSpells.mockImplementation(({ school } = {}) => {
    if (school)
      return Promise.resolve(
        spellList.filter((spell) => spell.school.name === school),
      );
    return Promise.resolve(spellList);
  });
  getSpell.mockImplementation((index) => {
    const spell = spellList.find((item) => item.index === index);
    return Promise.resolve(
      spell ? { ...spell, school: { name: "Evocation" } } : null,
    );
  });
});

test("loads spell summaries and filters by search text", async () => {
  renderMain();

  expect(await screen.findByText("Fireball")).toBeInTheDocument();
  expect(screen.getByText("Mage Hand")).toBeInTheDocument();

  fireEvent.change(screen.getByRole("textbox", { name: "Search spells" }), {
    target: { value: "  MAGE  " },
  });

  expect(screen.getByText("Mage Hand")).toBeInTheDocument();
  await waitFor(() => {
    expect(screen.queryByText("Fireball")).not.toBeInTheDocument();
  });
});

test("filters spell summaries by level without changing the source list", async () => {
  renderMain();

  await screen.findByText("Fireball");
  fireEvent.click(screen.getByRole("button", { name: "Level 3" }));

  expect(screen.getByText("Fireball")).toBeInTheDocument();
  expect(screen.queryByText("Mage Hand")).not.toBeInTheDocument();
  expect(spellList).toHaveLength(2);
});

test("hides the filter sidebar without hiding the search bar", async () => {
  renderMain();
  await screen.findByText("Fireball");

  const searchBar = screen.getByRole("textbox", { name: "Search spells" });
  const filterSidebar = screen.getByRole("complementary", {
    name: "Spell filters",
  });

  fireEvent.click(screen.getByRole("button", { name: "Hide filters" }));

  expect(filterSidebar).toHaveClass("filter-sidebar");
  expect(filterSidebar).not.toHaveClass("filter-visible");
  expect(filterSidebar).not.toBeVisible();
  expect(searchBar).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Show filters" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );

  fireEvent.click(screen.getByRole("button", { name: "Show filters" }));
  expect(filterSidebar).toHaveClass("filter-visible");
});

test("closes filters from the panel without clearing selections", async () => {
  renderMain();
  await screen.findByText("Fireball");

  fireEvent.click(screen.getByRole("button", { name: "Level 3" }));
  fireEvent.click(
    screen.getByRole("button", { name: "Close filters", hidden: true }),
  );
  expect(screen.getByRole("button", { name: "Show filters" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  expect(screen.getByRole("button", { name: "Show filters" })).toHaveFocus();

  fireEvent.click(screen.getByRole("button", { name: "Show filters" }));
  expect(screen.getByRole("button", { name: "Level 3" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("shows spells from any selected class (union logic)", async () => {
  const wizardSpells = [
    {
      index: "fireball",
      name: "Fireball",
      level: 3,
      school: { name: "Evocation" },
    },
    {
      index: "magic-missile",
      name: "Magic Missile",
      level: 1,
      school: { name: "Evocation" },
    },
  ];
  const clericSpells = [
    {
      index: "fireball",
      name: "Fireball",
      level: 3,
      school: { name: "Evocation" },
    },
    {
      index: "cure-wounds",
      name: "Cure Wounds",
      level: 1,
      school: { name: "Evocation" },
    },
  ];

  getSpells.mockImplementation(({ className } = {}) => {
    if (className === "wizard") return Promise.resolve(wizardSpells);
    if (className === "cleric") return Promise.resolve(clericSpells);
    return Promise.resolve(spellList);
  });

  renderMain();
  await screen.findByText("Fireball");

  fireEvent.click(screen.getByRole("button", { name: "Wizard" }));
  await waitFor(() => {
    expect(screen.getByText("Fireball")).toBeInTheDocument();
    expect(screen.getByText("Magic Missile")).toBeInTheDocument();
  });

  fireEvent.click(screen.getByRole("button", { name: "Cleric" }));
  await waitFor(() => {
    expect(screen.getByText("Fireball")).toBeInTheDocument();
    expect(screen.getByText("Magic Missile")).toBeInTheDocument();
    expect(screen.getByText("Cure Wounds")).toBeInTheDocument();
  });
});

test("does not reload class spells when only level or school filters change", async () => {
  renderMain();
  await screen.findByText("Fireball");

  fireEvent.click(screen.getByRole("button", { name: "Wizard" }));
  await waitFor(() =>
    expect(getSpells).toHaveBeenCalledWith({ className: "wizard" }),
  );
  await waitFor(() =>
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument(),
  );
  expect(screen.getByText("Fireball")).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Level 3" }));
  fireEvent.click(screen.getByRole("button", { name: "Evocation" }));

  expect(
    getSpells.mock.calls.filter(([options]) => options && options.className),
  ).toHaveLength(1);
  expect(await screen.findByText("Fireball")).toBeInTheDocument();
  expect(screen.queryByText("Mage Hand")).not.toBeInTheDocument();
});

test("restores the previous body overflow after the saved spells overlay closes", async () => {
  const originalOverflow = document.body.style.overflow;
  document.body.style.overflow = "scroll";

  try {
    const { unmount } = renderMain({ showOverlay: true });
    await screen.findByText("Fireball");
    expect(document.body.style.overflow).toBe("hidden");

    unmount();
    expect(document.body.style.overflow).toBe("scroll");
  } finally {
    document.body.style.overflow = originalOverflow;
  }
});

test("shows spells from any selected school (union logic)", async () => {
  renderMain();
  await screen.findByText("Fireball");
  await screen.findByText("Mage Hand");

  fireEvent.click(screen.getByRole("button", { name: "Evocation" }));
  expect(await screen.findByText("Fireball")).toBeInTheDocument();
  expect(screen.queryByText("Mage Hand")).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "Conjuration" }));
  expect(await screen.findByText("Fireball")).toBeInTheDocument();
  expect(await screen.findByText("Mage Hand")).toBeInTheDocument();
});

test("intersects selected classes with selected schools", async () => {
  getSpells.mockImplementation(({ className, school } = {}) => {
    if (className) return Promise.resolve(spellList);
    if (school)
      return Promise.resolve(
        spellList.filter((spell) => spell.school.name === school),
      );
    return Promise.resolve(spellList);
  });
  renderMain();
  await screen.findByText("Fireball");

  fireEvent.click(screen.getByRole("button", { name: "Wizard" }));
  await waitFor(() =>
    expect(getSpells).toHaveBeenCalledWith({ className: "wizard" }),
  );
  await waitFor(() =>
    expect(screen.queryByText("Loading...")).not.toBeInTheDocument(),
  );
  fireEvent.click(screen.getByRole("button", { name: "Conjuration" }));

  expect(await screen.findByText("Mage Hand")).toBeInTheDocument();
  expect(screen.queryByText("Fireball")).not.toBeInTheDocument();
});

test("reports a school filter request failure", async () => {
  getSpells.mockImplementation(({ school } = {}) =>
    school
      ? Promise.reject(new Error("School request failed"))
      : Promise.resolve(spellList),
  );
  renderMain();
  await screen.findByText("Fireball");

  fireEvent.click(screen.getByRole("button", { name: "Evocation" }));
  expect(await screen.findByRole("alert")).toHaveTextContent(
    "School request failed",
  );
});

test("retries a failed spell list request without reloading the page", async () => {
  getSpells
    .mockRejectedValueOnce(new Error("Network failed"))
    .mockResolvedValueOnce(spellList);
  renderMain();
  expect(await screen.findByRole("alert")).toHaveTextContent("Network failed");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(await screen.findByText("Fireball")).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("starts with mobile filters closed and closes them when entering mobile view", async () => {
  let onChange;
  const media = {
    matches: true,
    addEventListener: vi.fn((event, listener) => {
      onChange = listener;
    }),
    removeEventListener: vi.fn(),
  };
  const original = window.matchMedia;
  window.matchMedia = vi.fn(() => media);
  try {
    const { unmount } = renderMain();
    await screen.findByText("Fireball");
    expect(
      screen.getByRole("button", { name: "Show filters" }),
    ).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(screen.getByRole("button", { name: "Show filters" }));
    act(() => onChange({ matches: true }));
    expect(
      screen.getByRole("button", { name: "Show filters" }),
    ).toHaveAttribute("aria-expanded", "false");
    unmount();
    expect(media.removeEventListener).toHaveBeenCalledWith("change", onChange);
  } finally {
    window.matchMedia = original;
  }
});

test("ignores a school response after that filter is cleared", async () => {
  let resolveSchool;
  getSpells.mockImplementation(({ school } = {}) =>
    school
      ? new Promise((resolve) => {
          resolveSchool = resolve;
        })
      : Promise.resolve(spellList),
  );
  renderMain();
  await screen.findByText("Fireball");

  fireEvent.click(screen.getByRole("button", { name: "Evocation" }));
  fireEvent.click(screen.getByRole("button", { name: "Evocation" }));
  await act(async () => resolveSchool([spellList[0]]));

  expect(screen.getByText("Fireball")).toBeInTheDocument();
  expect(screen.getByText("Mage Hand")).toBeInTheDocument();
});
