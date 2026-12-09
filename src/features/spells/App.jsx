import "./App.css";
import Main from "./components/Main.jsx";
import React from "react";
import { doc, writeBatch, getDoc } from "firebase/firestore";
import Footer from "./components/Footer.jsx";

function App({ db, authLoading, userUID, theme, showOverlay, setShowOverlay }) {
  const [cloudDataError, setCloudDataError] = React.useState(null);
  const [loadAttempt, setLoadAttempt] = React.useState(0);
  const [saveAttempt, setSaveAttempt] = React.useState(0);
  const [loadedUserUID, setLoadedUserUID] = React.useState(null);
  const loadedSpells = React.useRef(null);
  const [userDataLoading, setUserDataLoading] = React.useState(false);
  const [savedSpells, setSavedSpells] = React.useState([]);
  const [preparedSpells, setPreparedSpells] = React.useState([]);

  React.useEffect(() => {
    if (!userUID) {
      setSavedSpells([]);
      setPreparedSpells([]);
      setLoadedUserUID(null);
      loadedSpells.current = null;
      setUserDataLoading(false);
      setCloudDataError(null);
      return undefined;
    }

    let cancelled = false;
    setLoadedUserUID(null);
    setCloudDataError(null);
    setUserDataLoading(true);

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
          loadedSpells.current = { userUID, saved, prepared };
          setSavedSpells(saved);
          setPreparedSpells(prepared);
          setLoadedUserUID(userUID);
        }
      } catch (error) {
        if (!cancelled) setCloudDataError(error);
      } finally {
        if (!cancelled) setUserDataLoading(false);
      }
    }

    loadUserSpells();
    return () => {
      cancelled = true;
    };
  }, [db, userUID, loadAttempt]);

  React.useEffect(() => {
    if (!userUID || loadedUserUID !== userUID) return undefined;
    if (
      loadedSpells.current &&
      loadedSpells.current.userUID === userUID &&
      loadedSpells.current.saved === savedSpells &&
      loadedSpells.current.prepared === preparedSpells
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
        if (!cancelled) setCloudDataError(null);
      })
      .catch((error) => {
        if (!cancelled) setCloudDataError(error);
      });

    return () => {
      cancelled = true;
    };
  }, [db, userUID, loadedUserUID, savedSpells, preparedSpells, saveAttempt]);

  function addSavedSpell(spellName) {
    setSavedSpells((previous) =>
      previous.includes(spellName) ? previous : [...previous, spellName],
    );
  }

  function removeSavedSpell(spellName) {
    setSavedSpells((previous) => previous.filter((item) => item !== spellName));
  }

  function addPreparedSpell(spellName) {
    setPreparedSpells((previous) =>
      previous.includes(spellName) ? previous : [...previous, spellName],
    );
  }

  function removePreparedSpell(spellName) {
    setPreparedSpells((previous) =>
      previous.filter((item) => item !== spellName),
    );
  }

  const canEditSavedSpells =
    !authLoading && !userDataLoading && (!userUID || loadedUserUID === userUID);

  return (
    <div data-theme={theme} id="main-container">
      {cloudDataError && (
        <p className="app-error" role="alert">
          {`Unable to load or save your spells: ${cloudDataError.message}`}
          {cloudDataError && userUID && (
            <button
              type="button"
              onClick={() => {
                if (loadedUserUID !== userUID) {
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
        savedSpells={savedSpells}
        addSavedSpell={addSavedSpell}
        removeSavedSpell={removeSavedSpell}
        preparedSpells={preparedSpells}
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
