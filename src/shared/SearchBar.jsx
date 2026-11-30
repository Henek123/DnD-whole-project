import { useId, useState } from 'react'
import { Search } from 'lucide-react'

export default function SearchBar({
  label, placeholder, itemName, count, onSearch, sortOption, onSortChange, sortOptions,
  sortClassName, countClassName, sortingClassName,
}) {
  const [searchInput, setSearchInput] = useState('')
  const sortingId = useId()

  function updateSearch(value) {
    setSearchInput(value)
    onSearch(value.trim().toLowerCase())
  }

  return (
    <section className='search-section'>
      <div className='search-bar-container'>
        <Search className='search-icon' aria-hidden='true' />
        <input
          className='search-bar'
          type='text'
          name='search bar'
          aria-label={label}
          placeholder={placeholder}
          onChange={event => updateSearch(event.target.value)}
          value={searchInput}
        />
        <button type='button' className='search-clear-btn' aria-label='Clear search'
          onClick={() => updateSearch('')}>×</button>
      </div>
      <div className='search-controls'>
        <p className={countClassName}>{searchInput ? 'Found' : 'Showing'} {count} {itemName}</p>
        <span className={sortingClassName}>
          <label htmlFor={sortingId}>Sort by: </label>
          <select id={sortingId} className={sortClassName} value={sortOption}
            onChange={event => onSortChange(event.target.value)}>
            {sortOptions.map(option =>
              <option key={option.value} value={option.value}>{option.label}</option>
            )}
          </select>
        </span>
      </div>
    </section>
  )
}
