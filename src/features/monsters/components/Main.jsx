import React from "react";
import MonsterCard from "./MonsterCard";
import Filters from "./Filters";
import SearchBar from "./SearchBar";
import Calculator from "./Calculator";
import { ChevronRight, SlidersHorizontal } from "lucide-react";
import useMonsters from "../hooks/useMonsters";
import "./styles/Main.css";

export default function Main() {
  const {
    monsterList,
    monsters,
    loadingList,
    completed,
    failures,
    listError,
    retryLoading,
  } = useMonsters();
  const [searchBarInput, setSearchBarInput] = React.useState("");
  const [crLimits, setCrLimits] = React.useState({
    currentLowerLimit: 0,
    currentUpperLimit: 30,
  });
  const [monsterTypes, setMonsterTypes] = React.useState([]);
  const [monsterSizes, setMonsterSizes] = React.useState([]);
  const [sortOption, setSortOption] = React.useState("name-asc");
  const [filtersVisible, setFiltersVisible] = React.useState(
    () =>
      !window.matchMedia || !window.matchMedia("(max-width: 760px)").matches,
  );
  const filterToggleRef = React.useRef(null);

  React.useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mobile = window.matchMedia("(max-width: 760px)");
    const handleChange = (event) => {
      if (event.matches) setFiltersVisible(false);
    };
    if (mobile.addEventListener) {
      mobile.addEventListener("change", handleChange);
      return () => mobile.removeEventListener("change", handleChange);
    }
    mobile.addListener(handleChange);
    return () => mobile.removeListener(handleChange);
  }, []);

  function closeFilters() {
    setFiltersVisible(false);
    filterToggleRef.current?.focus();
  }

  React.useEffect(() => {
    if (!filtersVisible) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") closeFilters();
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [filtersVisible]);

  const crFilterActive =
    crLimits.currentLowerLimit !== 0 || crLimits.currentUpperLimit !== 30;
  const filterCount = Number(monsterTypes.length) + Number(monsterSizes.length);

  const visibleMonsters = monsterList
    .map((item) => monsters[item.index])
    .filter(
      (monster) =>
        monster &&
        monster.name.toLowerCase().includes(searchBarInput) &&
        monster.challenge_rating >= crLimits.currentLowerLimit &&
        monster.challenge_rating <= crLimits.currentUpperLimit &&
        (filterCount === 0 ||
          monsterTypes.includes(monster.type) ||
          monsterSizes.includes(monster.size.toLowerCase())),
    )
    .sort((a, b) => {
      switch (sortOption) {
        case "name-desc":
          return b.name.localeCompare(a.name);
        case "cr-asc":
          return (
            a.challenge_rating - b.challenge_rating ||
            a.name.localeCompare(b.name)
          );
        case "cr-desc":
          return (
            b.challenge_rating - a.challenge_rating ||
            a.name.localeCompare(b.name)
          );
        default:
          return a.name.localeCompare(b.name);
      }
    });
  const list = visibleMonsters.map((monster) => (
    <MonsterCard key={monster.index} monster={monster} />
  ));
  return (
    <main className={`main${filtersVisible ? "" : " filters-collapsed"}`}>
      <div className="monster-controls">
        <div className="filters-header">
          <button
            ref={filterToggleRef}
            type="button"
            className="filter-toggle"
            aria-label={filtersVisible ? "Hide filters" : "Show filters"}
            aria-expanded={filtersVisible}
            aria-controls="monster-filters"
            onClick={() => setFiltersVisible((visible) => !visible)}
          >
            <SlidersHorizontal aria-hidden="true" />
            <span>Filters</span>
            <ChevronRight
              className={`filter-expander${filtersVisible ? "" : " is-expanded"}`}
              aria-hidden="true"
            />
          </button>
          <p className="filter-count">{filterCount + crFilterActive} Active</p>
        </div>
        <SearchBar
          setSearchBarInput={setSearchBarInput}
          monsterCount={visibleMonsters.length}
          sortOption={sortOption}
          setSortOption={setSortOption}
        />
      </div>
      {filtersVisible && (
        <div className="filter-overlay" onClick={closeFilters} />
      )}
      <aside
        id="monster-filters"
        className={`filter-sidebar${filtersVisible ? " filter-visible" : ""}`}
        aria-label="Monster filters"
        hidden={!filtersVisible}
      >
        <Filters
          crLimits={crLimits}
          setCrLimits={setCrLimits}
          monsterTypes={monsterTypes}
          setMonsterTypes={setMonsterTypes}
          monsterSizes={monsterSizes}
          setMonsterSizes={setMonsterSizes}
          onClose={closeFilters}
        />
      </aside>
      <section className="monster-list" aria-label="Monsters">
        <div className="monster-loading-status" role="status">
          {loadingList
            ? "Loading monster list..."
            : completed < monsterList.length
              ? `Loading monsters: ${completed} / ${monsterList.length}`
              : null}
          {listError && <p>{listError}</p>}
          {failures.length > 0 && (
            <p>
              Could not refresh {failures.length} monster(s). Saved data is
              shown where available.
            </p>
          )}
          {(listError || failures.length > 0) && (
            <button onClick={retryLoading}>Retry</button>
          )}
        </div>
        {/* <Calculator /> */}
        {list}
        {!loadingList &&
          completed === monsterList.length &&
          !listError &&
          failures.length === 0 &&
          list.length === 0 && <h1 className="no-results">No Results</h1>}
      </section>
    </main>
  );
}
