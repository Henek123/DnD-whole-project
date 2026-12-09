import React from "react";
import { ChevronDown, X } from "lucide-react";
import { useFilteredSpells, useSpellFilter } from "../hooks/useSpellLists";
import Filter from "./Filter";
import FilterToggle from "./FilterToggle";
import SearchBar from "./SearchBar";
import Spell from "./Spell";
import "./styles/SavedSpell.css";

export default function SavedSpells(props) {
  const { setShowOverlay } = props;
  const [expandedLevels, setExpandedLevels] = React.useState({});
  const [search, setSearch] = React.useState("");
  const [sortOption, setSortOption] = React.useState("name-asc");
  const [filtersVisible, setFiltersVisible] = React.useState(false);
  const [filters, setFilters] = useSpellFilter();
  const dialogRef = React.useRef(null);
  const closeRef = React.useRef(null);
  const filterToggleRef = React.useRef(null);
  const classResults = useFilteredSpells(filters.classes, "className");
  const schoolResults = useFilteredSpells(filters.schools, "school");

  React.useEffect(() => {
    const previousFocus = document.activeElement;
    closeRef.current.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        event.preventDefault();
        setShowOverlay(false);
      } else if (event.key === "Tab") {
        const focusable = [
          ...dialogRef.current.querySelectorAll(
            'button:not(:disabled), input:not(:disabled), select:not(:disabled), summary, a[href], [tabindex]:not([tabindex="-1"])',
          ),
        ].filter((element) => element.getClientRects().length > 0);
        if (!focusable.length) return;
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus && previousFocus.isConnected) previousFocus.focus();
    };
  }, [setShowOverlay]);

  const savedNames = React.useMemo(
    () => new Set(props.savedSpells),
    [props.savedSpells],
  );
  const preparedNames = React.useMemo(
    () => new Set(props.preparedSpells),
    [props.preparedSpells],
  );

  const classIndexes = filters.classes.length
    ? new Set((classResults.spells || []).map((spell) => spell.index))
    : null;

  const schoolIndexes = filters.schools.length
    ? new Set((schoolResults.spells || []).map((spell) => spell.index))
    : null;

  const matchingSpells = props.spellList.filter(
    (spell) =>
      savedNames.has(spell.name) &&
      spell.name.toLowerCase().includes(search) &&
      (!classIndexes || classIndexes.has(spell.index)) &&
      (!schoolIndexes || schoolIndexes.has(spell.index)) &&
      (!filters.prepared || props.preparedSpells.includes(spell.name)),
  );

  const levels = Array.from({ length: 10 }, (_, level) => ({
    level,
    title: level === 0 ? "Cantrips" : `Level ${level}`,
    spells: matchingSpells
      .filter((spell) => spell.level === level)
      .sort((first, second) =>
        sortOption === "name-desc"
          ? second.name.localeCompare(first.name)
          : first.name.localeCompare(second.name),
      ),
  })).filter((group) => group.spells.length > 0);

  if (sortOption === "level-desc") levels.reverse();
  const isLoading =
    props.isLoading ||
    classResults.isLoading ||
    schoolResults.isLoading ||
    (filters.classes.length > 0 &&
      !classResults.spells &&
      !classResults.error) ||
    (filters.schools.length > 0 &&
      !schoolResults.spells &&
      !schoolResults.error);
  const error = props.error || classResults.error || schoolResults.error;
  const filterCount =
    filters.classes.length +
    filters.schools.length +
    (filters.prepared ? 1 : 0);

  function closeFilters() {
    setFiltersVisible(false);
    filterToggleRef.current.focus();
  }

  function retryLoading() {
    if (props.error) props.onRetry();
    if (classResults.error) classResults.retry();
    if (schoolResults.error) schoolResults.retry();
  }

  return (
    <section
      ref={dialogRef}
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="saved-spells-title"
    >
      <div className="overlay-container">
        <div className="saved-header">
          <div>
            <h1 id="saved-spells-title">Saved spells</h1>
            <p>Browse and prepare your spell collection.</p>
          </div>
          <button
            ref={closeRef}
            type="button"
            className="hide-btn"
            aria-label="Close saved spells"
            onClick={() => setShowOverlay(false)}
          >
            <X aria-hidden="true" />
          </button>
        </div>

        <div
          className={`saved-browser${filtersVisible ? "" : " is-filter-collapsed"}`}
        >
          <div className="spell-controls">
            <FilterToggle
              visible={filtersVisible}
              onToggle={() => setFiltersVisible((visible) => !visible)}
              controlsId="saved-spell-filters"
              count={filterCount}
              buttonRef={filterToggleRef}
            />
            <SearchBar
              searchLabel="Search saved spells"
              placeholder="Search saved spells..."
              setSearched={setSearch}
              spellCount={matchingSpells.length}
              sortOption={sortOption}
              setSortOption={setSortOption}
            />
          </div>
          {filtersVisible && (
            <div className="filter-overlay" onClick={closeFilters} />
          )}
          <aside
            id="saved-spell-filters"
            className={`filter-sidebar${filtersVisible ? " filter-visible" : ""}`}
            aria-label="Saved spell filters"
            hidden={!filtersVisible}
          >
            <Filter
              handleClick={setFilters}
              showLevel={false}
              onClose={closeFilters}
              showPrepared={true}
            />
          </aside>

          <div className="saved-results" aria-live="polite">
            {error ? (
              <p role="alert">
                Couldn’t load saved spells: {error.message}{" "}
                <button
                  type="button"
                  className="retry-button"
                  onClick={retryLoading}
                >
                  Retry
                </button>
              </p>
            ) : isLoading ? (
              <p>Loading saved spells...</p>
            ) : props.savedSpells.length === 0 ? (
              <p>No saved spells yet. Save spells to see them here.</p>
            ) : levels.length === 0 ? (
              <p>No saved spells match your search or filters.</p>
            ) : (
              levels.map(({ level, title, spells }) => {
                const expanded = Boolean(expandedLevels[level]);
                const preparedCount = spells.filter((spell) =>
                  preparedNames.has(spell.name),
                ).length;
                const sectionId = `saved-level-${level}`;

                return (
                  <section className="saved-level" key={level}>
                    <h2>
                      <button
                        type="button"
                        className="saved-level-toggle"
                        aria-expanded={expanded}
                        aria-controls={sectionId}
                        onClick={() =>
                          setExpandedLevels((current) => ({
                            ...current,
                            [level]: !current[level],
                          }))
                        }
                      >
                        <span className="saved-level-title">{title}</span>
                        <span className="saved-level-counts">
                          <span className="saved-count">
                            {spells.length}{" "}
                            {spells.length === 1 ? "spell" : "spells"}
                          </span>
                          <span className="saved-count saved-prepared-count">
                            {preparedCount} prepared
                          </span>
                        </span>
                        <ChevronDown
                          className={`saved-level-chevron${expanded ? " is-expanded" : ""}`}
                          aria-hidden="true"
                        />
                      </button>
                    </h2>
                    <div
                      id={sectionId}
                      className="saved-level-content"
                      hidden={!expanded}
                    >
                      {expanded &&
                        spells.map((spell) => (
                          <Spell
                            key={spell.index}
                            saved={true}
                            spellIndex={spell.index}
                            nameSpell={spell.name}
                            savedSpells={props.savedSpells}
                            removeSavedSpell={props.removeSavedSpell}
                            preparedSpells={props.preparedSpells}
                            addPreparedSpell={props.addPreparedSpell}
                            removePreparedSpell={props.removePreparedSpell}
                            canEditSavedSpells={props.canEditSavedSpells}
                          />
                        ))}
                    </div>
                  </section>
                );
              })
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
