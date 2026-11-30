import React from 'react'
import Spell from './Spell.jsx';
import './styles/Main.css'
import Filter from './Filter.jsx'
import FilterToggle from './FilterToggle.jsx';
import Loading from './Loading.jsx';
import SavedSpells from './SavedSpells.jsx';
import SearchBar from './SearchBar.jsx';
import useSpellLists, { useSpellFilter } from '../hooks/useSpellLists';

export default function Main(props){
    const [searched, setSearched] = React.useState('');
    const [spellFilter, updateSpellFilter] = useSpellFilter();
    const [filtersVisible, setFiltersVisible] = React.useState(
        () => !window.matchMedia || !window.matchMedia('(max-width: 760px)').matches
    );
    const filterToggleRef = React.useRef(null);
    const [sortOption, setSortOption] = React.useState('name-asc');
    const {spellSummaries, availableSpells, schoolIndexes, isLoading, error, summaryLoading, summaryError, retry, retrySummary} =
        useSpellLists(spellFilter.classes, spellFilter.schools);

    React.useEffect(() => {
        if (!window.matchMedia) return undefined;
        const mobile = window.matchMedia('(max-width: 760px)');
        const handleChange = event => {
            if (event.matches) setFiltersVisible(false);
        };
        if (mobile.addEventListener) {
            mobile.addEventListener('change', handleChange);
            return () => mobile.removeEventListener('change', handleChange);
        }
        mobile.addListener(handleChange);
        return () => mobile.removeListener(handleChange);
    }, []);

    function closeFilters() {
        setFiltersVisible(false);
        filterToggleRef.current.focus();
    }

    const visibleSpells = availableSpells
        .filter(spell =>
            (spellFilter.levels.length === 0 || spellFilter.levels.includes(spell.level)) &&
            (!schoolIndexes || schoolIndexes.has(spell.index)) &&
            spell.name.toLowerCase().includes(searched)
        )
        .sort((a, b) => {
            switch (sortOption) {
                case 'name-asc':
                    return a.name.localeCompare(b.name);
                case 'name-desc':
                    return b.name.localeCompare(a.name);
                case 'level-asc':
                    return a.level - b.level;
                case 'level-desc':
                    return b.level - a.level;
                default:
                    return 0;
            }
        });

    React.useEffect(() => {
        if (!props.showOverlay) return undefined;

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [props.showOverlay]);

    const list = visibleSpells.map(spell => (
        <Spell
            key={spell.index}
            spellIndex={spell.index}
            nameSpell={spell.name}
            savedSpells={props.savedSpells}
            addSavedSpell={props.addSavedSpell}
            removeSavedSpell={props.removeSavedSpell}
            preparedSpells={props.preparedSpells}
            addPreparedSpell={props.addPreparedSpell}
            removePreparedSpell={props.removePreparedSpell}
            canEditSavedSpells={props.canEditSavedSpells}
        />
    ));

    const filterCount = spellFilter.classes.length + spellFilter.levels.length + spellFilter.schools.length;

    return(
        <div className={`container${filtersVisible ? '' : ' filters-collapsed'}`}>
            {props.showOverlay && <SavedSpells
                spellList={spellSummaries}
                isLoading={summaryLoading}
                error={summaryError}
                onRetry={retrySummary}
                savedSpells={props.savedSpells}
                removeSavedSpell={props.removeSavedSpell}
                setShowOverlay={props.setShowOverlay}
                preparedSpells={props.preparedSpells}
                addPreparedSpell={props.addPreparedSpell}
                removePreparedSpell={props.removePreparedSpell}
                canEditSavedSpells={props.canEditSavedSpells}
            />}
            <div className='spell-controls'>
                <FilterToggle visible={filtersVisible} onToggle={() => setFiltersVisible(visible => !visible)}
                    controlsId='spell-filters' count={filterCount} buttonRef={filterToggleRef} />
                <SearchBar sortOption={sortOption} setSortOption={setSortOption} setSearched={setSearched} spellCount={list.length} />
            </div>
            {filtersVisible && <div className='filter-overlay' onClick={closeFilters} />}
            <aside
                id='spell-filters'
                className={`filter-sidebar${filtersVisible ? ' filter-visible' : ''}`}
                aria-label='Spell filters'
                hidden={!filtersVisible}
            >
                <Filter handleClick={updateSpellFilter} onClose={closeFilters} />
            </aside>
            <section className='spell-list'>
                {isLoading && <Loading />}
                {error && <p role='alert'>Couldn’t load spells: {error.message}{' '}
                    <button type='button' className='retry-button' onClick={retry}>Retry</button>
                </p>}
                {!isLoading && !error &&
                    (list.length > 0 ? list : <h1 className='no-results'>No Results</h1>)}
            </section>
        </div>
    )
}
