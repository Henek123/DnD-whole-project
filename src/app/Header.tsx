import { useState } from "react";
import { signOut } from "firebase/auth";
import { Moon, Sun } from "lucide-react";
import D20Icon from "../shared/D20Icon";
import LogInModal from "../shared/account/LogInModal";
import type useAccount from "./useAccount";

type ToolId = "monster-list" | "spell-list" | "character-sheet";
type HeaderProps = {
  activeTool: ToolId | null;
  onHome: () => void;
  theme: "light" | "dark";
  onToggleTheme: () => void;
  account: ReturnType<typeof useAccount>;
  showSavedSpells: boolean;
  onToggleSavedSpells: () => void;
};

const titles: Record<ToolId, { full: string; short: string }> = {
  "monster-list": { full: "Monster List", short: "Monsters" },
  "spell-list": { full: "Spell List", short: "Spells" },
  "character-sheet": { full: "Character Sheet", short: "Character" },
};

export default function Header({
  activeTool,
  onHome,
  theme,
  onToggleTheme,
  account,
  showSavedSpells,
  onToggleSavedSpells,
}: HeaderProps) {
  const [showLogin, setShowLogin] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  async function handleSignOut() {
    if (!account.auth) return;
    setSignOutError(false);
    try {
      await signOut(account.auth);
      account.setUserUID(false);
    } catch {
      setSignOutError(true);
    }
  }

  const title = activeTool
    ? titles[activeTool]
    : { full: "Toolkit", short: "Toolkit" };
  return (
    <>
      <header className="app-shell-header">
        <div className="app-shell-brand">
          <D20Icon />
          <h1>
            <span className="app-shell-title-prefix">
              Dungeons &amp; Dragons{" "}
            </span>
            <span className="app-shell-title-full">{title.full}</span>
            <span className="app-shell-title-short">{title.short}</span>
          </h1>
        </div>
        <nav className="app-shell-actions" aria-label="Project navigation">
          {activeTool && (
            <button type="button" onClick={onHome}>
              All tools
            </button>
          )}
          <button
            type="button"
            className="app-shell-theme"
            onClick={onToggleTheme}
            aria-label={
              theme === "light"
                ? "Switch to dark theme"
                : "Switch to light theme"
            }
          >
            {theme === "light" ? (
              <Moon aria-hidden="true" />
            ) : (
              <Sun aria-hidden="true" />
            )}
          </button>
          {account.authLoading ? (
            <span className="app-shell-auth-status">Checking account…</span>
          ) : (
            account.auth &&
            (account.userUID ? (
              <button type="button" onClick={handleSignOut}>
                Log Out
              </button>
            ) : (
              <button type="button" onClick={() => setShowLogin(true)}>
                Log In
              </button>
            ))
          )}
          {activeTool === "spell-list" && (
            <button
              type="button"
              className="app-shell-feature-action"
              aria-expanded={showSavedSpells}
              disabled={showLogin || account.authLoading}
              onClick={onToggleSavedSpells}
            >
              {showSavedSpells ? "Hide Saved Spells" : "Show Saved Spells"}
            </button>
          )}
          {activeTool === "monster-list" && (
            <button type="button" className="app-shell-feature-action">
              Show Saved Monsters
            </button>
          )}
          {(activeTool === "spell-list" || activeTool === "monster-list") && (
            <button type="button" onClick={() => window.scrollTo({ top: 0 })}>
              Return To Top
            </button>
          )}
        </nav>
      </header>
      {account.firebaseError || account.authError || signOutError ? (
        <p className="account-service-error" role="alert">
          {signOutError
            ? "Couldn’t sign out. Please try again."
            : "Account services are unavailable. You can still use the toolkit as a guest."}
        </p>
      ) : null}
      {showLogin && (
        <div data-theme={theme}>
          <LogInModal
            auth={account.auth}
            userUID={account.userUID}
            setUserUID={account.setUserUID}
            setShowLogInModal={setShowLogin}
          />
        </div>
      )}
    </>
  );
}
