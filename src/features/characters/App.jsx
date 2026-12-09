import { useRef, useState } from "react";
import "./styles/global.css";
import "./styles/app.css";
import "./styles/sheet.css";
import FirstPage from "./components/FirstPage";
import CharacterDetailsPage from "./components/CharacterDetailsPage";
import Footer from "./components/Footer";
import SpellcastingPage from "./components/SpellcastingPage";
import useCharacterSheet from "./hooks/useCharacterSheet";

const tabs = [
  { id: "character", label: "Character" },
  { id: "details", label: "Character details" },
  { id: "spellcasting", label: "Spellcasting" },
];

function App({ theme }) {
  const {
    values,
    derived,
    abilityBonuses,
    handleFieldChange,
    handleBonusChange,
    handleBonusBlur,
  } = useCharacterSheet();
  const [activeTab, setActiveTab] = useState("character");
  const tabRefs = useRef([]);

  function handleTabKeyDown(event, index) {
    let nextIndex;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft")
      nextIndex = (index + tabs.length - 1) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;

    event.preventDefault();
    setActiveTab(tabs[nextIndex].id);
    tabRefs.current[nextIndex].focus();
  }

  return (
    <div className="app" data-theme={theme}>
      <main>
        <div
          className="sheet-tabs"
          role="tablist"
          aria-label="Character sheet pages"
        >
          {tabs.map((tab, index) => (
            <button
              key={tab.id}
              ref={(element) => {
                tabRefs.current[index] = element;
              }}
              type="button"
              role="tab"
              id={`tab-${tab.id}`}
              aria-controls={`panel-${tab.id}`}
              aria-selected={activeTab === tab.id}
              tabIndex={activeTab === tab.id ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(event) => handleTabKeyDown(event, index)}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div
          role="tabpanel"
          id="panel-character"
          aria-labelledby="tab-character"
          hidden={activeTab !== "character"}
        >
          <FirstPage
            values={values}
            onFieldChange={handleFieldChange}
            onBonusChange={handleBonusChange}
            onBonusBlur={handleBonusBlur}
            derived={derived}
            abilityBonuses={abilityBonuses}
          />
        </div>
        <div
          role="tabpanel"
          id="panel-details"
          aria-labelledby="tab-details"
          hidden={activeTab !== "details"}
        >
          <CharacterDetailsPage
            values={values}
            onFieldChange={handleFieldChange}
          />
        </div>
        <div
          role="tabpanel"
          id="panel-spellcasting"
          aria-labelledby="tab-spellcasting"
          hidden={activeTab !== "spellcasting"}
        >
          <SpellcastingPage values={values} onFieldChange={handleFieldChange} />
        </div>
      </main>
      <Footer />
    </div>
  );
}

export default App;
