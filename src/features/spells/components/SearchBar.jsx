import SearchBar from "../../../shared/SearchBar";
import "./styles/SearchBar.css";

const sortOptions = [
  { value: "name-asc", label: "Name (A-Z)" },
  { value: "name-desc", label: "Name (Z-A)" },
  { value: "level-asc", label: "Level (Low to High)" },
  { value: "level-desc", label: "Level (High to Low)" },
];

export default function SpellSearchBar(props) {
  return (
    <SearchBar
      label={props.searchLabel || "Search spells"}
      placeholder={props.placeholder || "Search spells by name..."}
      itemName="spells"
      count={props.spellCount}
      onSearch={props.setSearched}
      sortOption={props.sortOption}
      onSortChange={props.setSortOption}
      sortOptions={sortOptions}
      sortClassName="spell-sorting"
      countClassName="spell-count"
      sortingClassName="sorting"
    />
  );
}
