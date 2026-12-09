import React from "react";
import CrFilter from "./CrFilter";
import TypeFilter from "./TypeFilter";
import SizeFilter from "./SizeFilter";
import { X } from "lucide-react";
import "./styles/Filters.css";

export default function Filters(props) {
  function resetFilters() {
    props.setCrLimits({ currentLowerLimit: 0, currentUpperLimit: 30 });
    props.setMonsterSizes([]);
    props.setMonsterTypes([]);
  }

  return (
    <section className="filters">
      <div className="filters-heading">
        <h2>Filters:</h2>
        <div className="filter-header-actions">
          <button type="button" className="clear-btn" onClick={resetFilters}>
            Clear
          </button>
          <button
            type="button"
            className="filter-close"
            onClick={props.onClose}
            aria-label="Close filters"
          >
            <X aria-hidden="true" />
          </button>
        </div>
      </div>
      <CrFilter crLimits={props.crLimits} setCrLimits={props.setCrLimits} />
      <SizeFilter
        monsterSizes={props.monsterSizes}
        setMonsterSizes={props.setMonsterSizes}
      />
      <TypeFilter
        monsterTypes={props.monsterTypes}
        setMonsterTypes={props.setMonsterTypes}
      />
    </section>
  );
}
