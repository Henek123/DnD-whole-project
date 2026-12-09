import React from "react";
import "./styles/Filter.css";
import { X } from "lucide-react";

function toggleSelection(setSelection, value) {
  setSelection((previous) => {
    const next = new Set(previous);
    if (next.has(value)) {
      next.delete(value);
    } else {
      next.add(value);
    }
    return next;
  });
}

export default function LevelFilter(props) {
  const [levelFilter, setLevelFilter] = React.useState(new Set());
  const [classFilter, setClassFilter] = React.useState(new Set());
  const [schoolFilter, setSchoolFilter] = React.useState(new Set());
  const [preparedFilter, setPreparedFilter] = React.useState(false);
  const { handleClick, onClose, showLevel = true, showPrepared } = props;

  const levels = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9"];
  const classes = [
    "bard",
    "cleric",
    "druid",
    "paladin",
    "sorcerer",
    "warlock",
    "wizard",
  ];
  const unavailablePaladinLevels = new Set(["0", "6", "7", "8", "9"]);
  const schoolsOfMagic = [
    "Abjuration",
    "Conjuration",
    "Divination",
    "Enchantment",
    "Evocation",
    "Illusion",
    "Necromancy",
    "Transmutation",
  ];

  React.useEffect(() => {
    handleClick({
      levels: [...levelFilter].map(Number),
      classes: [...classFilter],
      schools: [...schoolFilter],
      prepared: preparedFilter,
    });
  }, [levelFilter, classFilter, schoolFilter, preparedFilter, handleClick]);

  const resetFilters = () => {
    setLevelFilter(new Set());
    setClassFilter(new Set());
    setSchoolFilter(new Set());
    setPreparedFilter(false);
  };

  function fillLevelButtons() {
    return levels.map((level) => {
      const disabled =
        classFilter.has("paladin") && unavailablePaladinLevels.has(level);
      const isSelected = levelFilter.has(level);
      return (
        <button
          className={`filter-btn ${isSelected ? "active" : ""} ${disabled ? "disabled" : ""}`}
          key={level}
          value={level}
          disabled={disabled}
          aria-pressed={isSelected}
          onClick={() => toggleSelection(setLevelFilter, level)}
        >
          {level > 0 ? `Level ${level}` : "Cantrips"}
        </button>
      );
    });
  }

  function fillClassButtons() {
    return classes.map((className) => {
      const disabled =
        className === "paladin" &&
        [...levelFilter].some((level) => unavailablePaladinLevels.has(level));
      const isSelected = classFilter.has(className);

      return (
        <button
          className={`filter-btn ${isSelected ? "active" : ""} ${disabled ? "disabled" : ""}`}
          key={className}
          value={className}
          disabled={disabled}
          aria-pressed={isSelected}
          onClick={() => toggleSelection(setClassFilter, className)}
        >
          {className.charAt(0).toUpperCase() + className.slice(1)}
        </button>
      );
    });
  }

  function fillSchoolButtons() {
    return schoolsOfMagic.map((school) => {
      const isSelected = schoolFilter.has(school);
      return (
        <button
          className={`filter-btn ${isSelected ? "active" : ""}`}
          key={school}
          value={school}
          aria-pressed={isSelected}
          onClick={() => toggleSelection(setSchoolFilter, school)}
        >
          {school}
        </button>
      );
    });
  }

  return (
    <div className="filters">
      <div className="header-filters">
        <h3>Filters:</h3>
        <div className="filter-header-actions">
          <button type="button" className="clear-btn" onClick={resetFilters}>
            Clear
          </button>
          {onClose && (
            <button
              type="button"
              className="filter-close-btn"
              aria-label="Close filters"
              onClick={onClose}
            >
              <X aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
      {showLevel && (
        <div className="filter-level">
          <p className="filter-label">Level:</p>
          <div className="filter-level-buttons">{fillLevelButtons()}</div>
        </div>
      )}
      {showPrepared && (
        <div className="filter-prepared">
          <p className="filter-label">Prepared:</p>
          <div className="filter-prepared-buttons">
            <button
              className={`filter-btn ${preparedFilter ? "active" : ""}`}
              value="prepared"
              aria-pressed={preparedFilter}
              onClick={() => setPreparedFilter((prev) => !prev)}
            >
              Prepared
            </button>
          </div>
        </div>
      )}
      <div className="filter-class">
        <p className="filter-label">Class:</p>
        <div className="filter-class-buttons">{fillClassButtons()}</div>
      </div>
      <div className="filter-school">
        <p className="filter-label">School:</p>
        <div className="filter-school-buttons">{fillSchoolButtons()}</div>
      </div>
    </div>
  );
}
