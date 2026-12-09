import React from "react";
import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { getSpells } from "../api/spells";
import SavedSpells from "./SavedSpells";

vi.mock("../api/spells", () => ({ getSpells: vi.fn() }));
vi.mock("./Spell", () => ({
  default: (props) => (
    <div>
      <span>{props.nameSpell}</span>
      <button
        type="button"
        onClick={() => props.addPreparedSpell(props.nameSpell)}
      >
        Prepare {props.nameSpell}
      </button>
      <button
        type="button"
        onClick={() => {
          props.removeSavedSpell(props.nameSpell);
          props.removePreparedSpell(props.nameSpell);
        }}
      >
        Remove {props.nameSpell}
      </button>
    </div>
  ),
}));

const spells = [
  { index: "mage-hand", name: "Mage Hand", level: 0 },
  { index: "fireball", name: "Fireball", level: 3 },
  { index: "fly", name: "Fly", level: 3 },
];

function renderSaved(overrides = {}) {
  function Wrapper() {
    const [savedSpells, setSavedSpells] = React.useState([
      "Mage Hand",
      "Fireball",
      "Fly",
    ]);
    const [preparedSpells, setPreparedSpells] = React.useState(["Fireball"]);
    return (
      <SavedSpells
        spellList={spells}
        savedSpells={savedSpells}
        preparedSpells={preparedSpells}
        addPreparedSpell={(name) =>
          setPreparedSpells((current) => [...current, name])
        }
        removePreparedSpell={(name) =>
          setPreparedSpells((current) =>
            current.filter((item) => item !== name),
          )
        }
        removeSavedSpell={(name) =>
          setSavedSpells((current) => current.filter((item) => item !== name))
        }
        setShowOverlay={vi.fn()}
        {...overrides}
      />
    );
  }
  return render(<Wrapper />);
}

beforeEach(() => {
  getSpells.mockReset();
});

test("groups saved spells and updates matching and prepared counts", () => {
  renderSaved();
  const level = screen.getByRole("button", {
    name: /Level 3.*2 spells.*1 prepared/,
  });
  expect(level).toHaveAttribute("aria-expanded", "false");
  fireEvent.click(level);
  expect(level).toHaveAttribute("aria-expanded", "true");
  fireEvent.click(screen.getByRole("button", { name: "Prepare Fly" }));
  expect(level).toHaveTextContent("2 prepared");
  fireEvent.click(screen.getByRole("button", { name: "Remove Fireball" }));
  expect(level).toHaveTextContent("1 spell");
  expect(level).toHaveTextContent("1 prepared");
  fireEvent.click(level);
  expect(screen.queryByText("Fly")).not.toBeInTheDocument();

  fireEvent.change(
    screen.getByRole("textbox", { name: "Search saved spells" }),
    { target: { value: "mage" } },
  );
  expect(
    screen.getByRole("button", { name: /Cantrips.*1 spell.*0 prepared/ }),
  ).toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: /Level 3/ }),
  ).not.toBeInTheDocument();
});

test("filters saved spells by class and school without offering levels", async () => {
  getSpells.mockImplementation(({ className, school }) => {
    if (className === "wizard") return Promise.resolve([spells[1], spells[2]]);
    if (school === "Evocation") return Promise.resolve([spells[1]]);
    return Promise.resolve([]);
  });
  renderSaved();
  fireEvent.click(screen.getByRole("button", { name: "Show filters" }));
  const filterPanel = screen.getByText("Filters:").closest(".filters");
  expect(within(filterPanel).queryByText("Level:")).not.toBeInTheDocument();
  fireEvent.click(within(filterPanel).getByRole("button", { name: "Wizard" }));
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: /Level 3.*2 spells/ }),
    ).toBeInTheDocument(),
  );
  expect(
    screen.queryByRole("button", { name: /Cantrips/ }),
  ).not.toBeInTheDocument();

  fireEvent.click(
    within(filterPanel).getByRole("button", { name: "Evocation" }),
  );
  await waitFor(() =>
    expect(
      screen.getByRole("button", { name: /Level 3.*1 spell.*1 prepared/ }),
    ).toBeInTheDocument(),
  );
  expect(
    getSpells.mock.calls.filter(([options]) => options.className === "wizard"),
  ).toHaveLength(1);
  fireEvent.click(screen.getByRole("button", { name: "Hide filters" }));
  fireEvent.click(screen.getByRole("button", { name: "Show filters" }));
  expect(
    within(filterPanel).getByRole("button", { name: "Wizard" }),
  ).toHaveAttribute("aria-pressed", "true");
  fireEvent.click(
    within(filterPanel).getByRole("button", { name: "Close filters" }),
  );
  expect(screen.getByRole("button", { name: "Show filters" })).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "Show filters" }));
  fireEvent.click(within(filterPanel).getByRole("button", { name: "Clear" }));
  expect(
    await screen.findByRole("button", { name: /Cantrips.*1 spell/ }),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /Level 3.*2 spells/ }),
  ).toBeInTheDocument();
});

test("reports filter request errors and distinguishes empty results from an empty collection", async () => {
  getSpells
    .mockRejectedValueOnce(new Error("Network failed"))
    .mockResolvedValueOnce(spells);
  const { unmount } = renderSaved();
  fireEvent.click(screen.getByRole("button", { name: "Show filters" }));
  fireEvent.click(screen.getByRole("button", { name: "Wizard" }));
  expect(await screen.findByRole("alert")).toHaveTextContent("Network failed");
  fireEvent.click(screen.getByRole("button", { name: "Retry" }));
  expect(
    await screen.findByRole("button", { name: /Level 3.*2 spells/ }),
  ).toBeInTheDocument();
  unmount();

  const { rerender } = render(
    <SavedSpells
      spellList={spells}
      savedSpells={[]}
      preparedSpells={[]}
      setShowOverlay={vi.fn()}
    />,
  );
  expect(screen.getByText(/No saved spells yet/)).toBeInTheDocument();
  rerender(
    <SavedSpells
      spellList={spells}
      savedSpells={["Fireball"]}
      preparedSpells={[]}
      setShowOverlay={vi.fn()}
    />,
  );
  fireEvent.change(
    screen.getByRole("textbox", { name: "Search saved spells" }),
    { target: { value: "unknown" } },
  );
  expect(screen.getByText(/No saved spells match/)).toBeInTheDocument();
});

test("sorts levels and spell names using the search controls", () => {
  renderSaved();
  fireEvent.change(screen.getByRole("combobox", { name: "Sort by:" }), {
    target: { value: "level-desc" },
  });
  const headings = screen.getAllByRole("heading", { level: 2 });
  expect(headings[0]).toHaveTextContent("Level 3");
  expect(headings[1]).toHaveTextContent("Cantrips");

  fireEvent.change(screen.getByRole("combobox", { name: "Sort by:" }), {
    target: { value: "name-desc" },
  });
  fireEvent.click(screen.getByRole("button", { name: /Level 3/ }));
  const level = document.getElementById("saved-level-3");
  const names = within(level)
    .getAllByText(/^(Fireball|Fly)$/)
    .map((node) => node.textContent);
  expect(names).toEqual(["Fly", "Fireball"]);
});

test("focuses the close button and closes on Escape", () => {
  const setShowOverlay = vi.fn();
  renderSaved({ setShowOverlay });
  expect(
    screen.getByRole("button", { name: "Close saved spells" }),
  ).toHaveFocus();
  fireEvent.keyDown(document, { key: "Escape" });
  expect(setShowOverlay).toHaveBeenCalledWith(false);
});
