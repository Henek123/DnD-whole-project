import SearchBar from "../../../shared/SearchBar";
import "./styles/SearchBar.css";

const sortOptions = [
  { value: "name-asc", label: "Name (A-Z)" },
  { value: "name-desc", label: "Name (Z-A)" },
  { value: "cr-asc", label: "CR (Low to High)" },
  { value: "cr-desc", label: "CR (High to Low)" },
];

export default function MonsterSearchBar({
  setSearchBarInput,
  monsterCount,
  sortOption,
  setSortOption,
}) {
  return (
    <SearchBar
      label="Search monsters"
      placeholder="Search monsters by name..."
      itemName="monsters"
      count={monsterCount}
      onSearch={setSearchBarInput}
      sortOption={sortOption}
      onSortChange={setSortOption}
      sortOptions={sortOptions}
      sortClassName="monster-sorting"
    />
  );
}
