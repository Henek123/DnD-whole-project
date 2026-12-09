import { lazy, Suspense, useState, useEffect } from "react";
import useAccount from "./useAccount";
import useTheme from "./useTheme";
import Header from "./Header";
import "../shared/theme.css";
import "./launcher.css";

const CharacterSheetApp = lazy(() => import("../features/characters/App.jsx"));
const MonsterListApp = lazy(() => import("../features/monsters/App.jsx"));
const SpellListApp = lazy(() => import("../features/spells/App.jsx"));

const tools = [
  {
    id: "monster-list",
    title: "Monster list",
    description: "Browse monsters, compare their stats, and plan encounters.",
    letter: "M",
  },
  {
    id: "spell-list",
    title: "Spell list",
    description: "Search spells, filter the list, and keep track of favorites.",
    letter: "S",
  },
  {
    id: "character-sheet",
    title: "Character sheet",
    description: "Create and manage your character details and abilities.",
    letter: "C",
  },
] as const;

type ToolId = (typeof tools)[number]["id"];

function getActiveTool(): ToolId | null {
  const id = window.location.hash.slice(2); // removes "#/"
  return tools.find((tool) => tool.id === id)?.id ?? null;
}

function App() {
  const [activeTool, setActiveTool] = useState<ToolId | null>(getActiveTool);
  const [showSavedSpells, setShowSavedSpells] = useState(false);
  const account = useAccount();
  const { theme, setTheme } = useTheme();

  useEffect(() => {
    function syncFromUrl() {
      setActiveTool(getActiveTool());
      setShowSavedSpells(false);
    }

    window.addEventListener("hashchange", syncFromUrl);
    return () => window.removeEventListener("hashchange", syncFromUrl);
  }, []);

  return (
    <div
      className={`tool-screen${activeTool ? ` tool-screen--${activeTool}` : ""}`}
      data-theme={theme}
    >
      <Header
        activeTool={activeTool}
        onHome={() => {
          window.location.hash = "/";
        }}
        theme={theme}
        onToggleTheme={() =>
          setTheme((current) => (current === "light" ? "dark" : "light"))
        }
        account={account}
        showSavedSpells={showSavedSpells}
        onToggleSavedSpells={() => setShowSavedSpells((current) => !current)}
      />
      {activeTool ? (
        <div className="workspace">
          <Suspense
            fallback={<p className="workspace-loading">Loading tool…</p>}
          >
            {activeTool === "monster-list" && <MonsterListApp theme={theme} />}
            {activeTool === "spell-list" && (
              <SpellListApp
                {...account}
                theme={theme}
                showOverlay={showSavedSpells}
                setShowOverlay={setShowSavedSpells}
              />
            )}
            {activeTool === "character-sheet" && (
              <CharacterSheetApp theme={theme} />
            )}
          </Suspense>
        </div>
      ) : (
        <div className="launcher">
          <header className="launcher-header">
            <p className="launcher-eyebrow">
              Your Dungeons &amp; Dragons toolkit
            </p>
            <h1 className="launcher-title">One adventure. Every tool.</h1>
            <p className="launcher-intro">
              Choose what you need for your next session.
            </p>
          </header>
          <div className="launcher-grid">
            {tools.map((tool) => (
              <button
                className="launcher-card"
                key={tool.id}
                type="button"
                onClick={() => {
                  window.location.hash = `/${tool.id}`;
                }}
              >
                <span className="launcher-card-letter" aria-hidden="true">
                  {tool.letter}
                </span>
                <span className="launcher-card-title">{tool.title}</span>
                <span className="launcher-card-description">
                  {tool.description}
                </span>
                <span className="launcher-card-action">
                  Open tool <span aria-hidden="true">→</span>
                </span>
              </button>
            ))}
          </div>
          <p className="launcher-footer">Select a tool to get started</p>
        </div>
      )}
    </div>
  );
}

export default App;
