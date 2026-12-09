import "./App.css";
import Main from "./components/Main.jsx";
import React from "react";
import { doc, writeBatch, getDoc } from "firebase/firestore";
import Footer from "./components/Footer.jsx";

function App({
  db,
  authLoading,
  authRevision = 0,
  userUID,
  theme,
  showOverlay,
  setShowOverlay,
}) {
  const [cloudDataErrorState, setCloudDataErrorState] = React.useState({
    userUID: null,
    authRevision: null,
    error: null,
  });
  const [loadAttempt, setLoadAttempt] = React.useState(0);
  const [saveAttempt, setSaveAttempt] = React.useState(0);
  const [loadedSpells, setLoadedSpells] = React.useState(null);
  const [failedUserSession, setFailedUserSession] = React.useState(null);
  const [savedSpells, setSavedSpells] = React.useState([]);
  const [preparedSpells, setPreparedSpells] = React.useState([]);
  const [guestSavedSpells, setGuestSavedSpells] = React.useState([]);
  const [guestPreparedSpells, setGuestPreparedSpells] = React.useState([]);

  const isUserDataLoaded = Boolean(
    userUID &&
    loadedSpells?.userUID === userUID &&
    loadedSpells.authRevision === authRevision,
  );
  const loadFailed = Boolean(
    userUID &&
    failedUserSession?.userUID === userUID &&
    failedUserSession.authRevision === authRevision,
  );
  const userDataLoading = Boolean(userUID && !isUserDataLoaded && !loadFailed);
  const cloudDataError =
    userDataLoading ||
    cloudDataErrorState.userUID !== userUID ||
    cloudDataErrorState.authRevision !== authRevision
      ? null
      : cloudDataErrorState.error;
  const visibleSavedSpells = userUID
    ? isUserDataLoaded
      ? savedSpells
      : []
    : guestSavedSpells;
  const visiblePreparedSpells = userUID
    ? isUserDataLoaded
      ? preparedSpells
      : []
    : guestPreparedSpells;

  React.useEffect(() => {
    if (!userUID) return undefined;

    let cancelled = false;

    async function loadUserSpells() {
      try {
        const savedRef = doc(db, userUID, "saved-spells");
        const preparedRef = doc(db, userUID, "prepared-spells");
        const [savedSnapshot, preparedSnapshot] = await Promise.all([
          getDoc(savedRef),
          getDoc(preparedRef),
        ]);
        const saved = savedSnapshot.exists() ? savedSnapshot.data().spells : [];
        const prepared = preparedSnapshot.exists()
          ? preparedSnapshot.data().prepared
          : [];

        if (!Array.isArray(saved) || !Array.isArray(prepared)) {
          throw new Error("The saved spell data has an unexpected format.");
        }

        if (!cancelled) {
          setLoadedSpells({ userUID, authRevision, saved, prepared });
          setSavedSpells(saved);
          setPreparedSpells(prepared);
          setFailedUserSession(null);
          setCloudDataErrorState({ userUID, authRevision, error: null });
        }
      } catch (error) {
        if (!cancelled) {
          setFailedUserSession({ userUID, authRevision });
          setCloudDataErrorState({ userUID, authRevision, error });
        }
      }
    }

    loadUserSpells();
    return () => {
      cancelled = true;
    };
  }, [db, userUID, authRevision, loadAttempt]);

  React.useEffect(() => {
    if (!userUID || !isUserDataLoaded) return undefined;
    if (
      loadedSpells.saved === savedSpells &&
      loadedSpells.prepared === preparedSpells
    )
      return undefined;

    let cancelled = false;
    const batch = writeBatch(db);
    batch.set(doc(db, userUID, "saved-spells"), { spells: savedSpells });
    batch.set(doc(db, userUID, "prepared-spells"), {
      prepared: preparedSpells,
    });
    batch
      .commit()
      .then(() => {
        if (!cancelled) {
          setCloudDataErrorState((previous) =>
            previous.userUID === userUID &&
            previous.authRevision === authRevision
              ? { userUID: null, authRevision: null, error: null }
              : previous,
          );
        }
      })
      .catch((error) => {
        if (!cancelled)
          setCloudDataErrorState({ userUID, authRevision, error });
      });

    return () => {
      cancelled = true;
    };
  }, [
    db,
    userUID,
    authRevision,
    isUserDataLoaded,
    loadedSpells,
    savedSpells,
    preparedSpells,
    saveAttempt,
  ]);

  function addSavedSpell(spellName) {
    const update = userUID ? setSavedSpells : setGuestSavedSpells;
    update((previous) =>
      previous.includes(spellName) ? previous : [...previous, spellName],
    );
  }

  function removeSavedSpell(spellName) {
    const update = userUID ? setSavedSpells : setGuestSavedSpells;
    update((previous) => previous.filter((item) => item !== spellName));
  }

  function addPreparedSpell(spellName) {
    const update = userUID ? setPreparedSpells : setGuestPreparedSpells;
    update((previous) =>
      previous.includes(spellName) ? previous : [...previous, spellName],
    );
  }

  function removePreparedSpell(spellName) {
    const update = userUID ? setPreparedSpells : setGuestPreparedSpells;
    update((previous) => previous.filter((item) => item !== spellName));
  }

  const canEditSavedSpells =
    !authLoading && !userDataLoading && (!userUID || isUserDataLoaded);

  return (
    <div data-theme={theme} id="main-container">
      {cloudDataError && (
        <p className="app-error" role="alert">
          {`Unable to load or save your spells: ${cloudDataError.message}`}
          {cloudDataError && userUID && (
            <button
              type="button"
              onClick={() => {
                if (!isUserDataLoaded) {
                  setFailedUserSession(null);
                  setLoadAttempt((attempt) => attempt + 1);
                } else {
                  setSaveAttempt((attempt) => attempt + 1);
                }
              }}
            >
              {loadedUserUID !== userUID ? "Retry loading" : "Retry saving"}
            </button>
          )}
        </p>
      )}
      <Main
        savedSpells={visibleSavedSpells}
        addSavedSpell={addSavedSpell}
        removeSavedSpell={removeSavedSpell}
        preparedSpells={visiblePreparedSpells}
        addPreparedSpell={addPreparedSpell}
        removePreparedSpell={removePreparedSpell}
        showOverlay={showOverlay}
        setShowOverlay={setShowOverlay}
        canEditSavedSpells={canEditSavedSpells}
      />
      <Footer />
    </div>
  );
}

export default App;
