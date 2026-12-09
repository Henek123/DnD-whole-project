import React from "react";
import { SlidersHorizontal, ChevronRight } from "lucide-react";

export default function FilterToggle({
  visible,
  onToggle,
  controlsId,
  count,
  buttonRef,
}) {
  return (
    <div className="filters-header">
      <button
        ref={buttonRef}
        type="button"
        className="filter-toggle"
        aria-label={visible ? "Hide filters" : "Show filters"}
        aria-expanded={visible}
        aria-controls={controlsId}
        onClick={onToggle}
      >
        <SlidersHorizontal aria-hidden="true" />
        <span style={{ margin: "0.1rem" }}>Filters</span>
        <ChevronRight
          className={`expander-icon ${visible ? "" : "is-expanded"}`}
          aria-hidden="true"
        />
      </button>
      <p className="filter-count">{count} Active</p>
    </div>
  );
}
