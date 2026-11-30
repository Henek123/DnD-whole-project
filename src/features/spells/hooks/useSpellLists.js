import React from 'react';
import {getSpells} from '../api/spells';

export function useSpellFilter() {
    const [spellFilter, setSpellFilter] = React.useState({levels: [], classes: [], schools: []});
    const updateSpellFilter = React.useCallback(nextFilter => {
        setSpellFilter(previous => {
            const sameClasses = previous.classes.length === nextFilter.classes.length &&
                previous.classes.every((className, index) => className === nextFilter.classes[index]);
            const sameSchools = previous.schools.length === nextFilter.schools.length &&
                previous.schools.every((school, index) => school === nextFilter.schools[index]);

            return {
                ...nextFilter,
                classes: sameClasses ? previous.classes : nextFilter.classes,
                schools: sameSchools ? previous.schools : nextFilter.schools
            };
        });
    }, []);
    return [spellFilter, updateSpellFilter];
}

export function useFilteredSpells(values, filterName) {
    const [spells, setSpells] = React.useState(null);
    const [isLoading, setIsLoading] = React.useState(false);
    const [error, setError] = React.useState(null);
    const [attempt, setAttempt] = React.useState(0);
    const retry = React.useCallback(() => setAttempt(previous => previous + 1), []);

    React.useEffect(() => {
        if (values.length === 0) {
            setSpells(null);
            setIsLoading(false);
            setError(null);
            return undefined;
        }

        let cancelled = false;
        setSpells(null);
        setIsLoading(true);
        setError(null);

        Promise.all(values.map(value => getSpells({[filterName]: value})))
            .then(lists => {
                if (!cancelled) {
                    const byIndex = new Map();
                    lists.forEach(list => list.forEach(spell => {
                        if (!byIndex.has(spell.index)) byIndex.set(spell.index, spell);
                    }));
                    setSpells([...byIndex.values()]);
                }
            })
            .catch(error => {
                if (!cancelled) setError(error);
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [values, filterName, attempt]);

    return {spells, isLoading, error, retry};
}

export default function useSpellLists(classes, schools) {
    const [spellSummaries, setSpellSummaries] = React.useState([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState(null);
    const [attempt, setAttempt] = React.useState(0);
    const classResults = useFilteredSpells(classes, 'className');
    const schoolResults = useFilteredSpells(schools, 'school');

    React.useEffect(() => {
        let cancelled = false;
        setIsLoading(true);
        setError(null);

        getSpells()
            .then(spells => {
                if (!cancelled) setSpellSummaries(spells);
            })
            .catch(error => {
                if (!cancelled) setError(error);
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    const availableSpells = classes.length ? classResults.spells || [] : spellSummaries;
    const schoolIndexes = schools.length
        ? new Set((schoolResults.spells || []).map(spell => spell.index))
        : null;

    return {
        spellSummaries,
        availableSpells,
        schoolIndexes,
        isLoading: isLoading || classResults.isLoading || schoolResults.isLoading,
        error: error || classResults.error || schoolResults.error,
        summaryLoading: isLoading,
        summaryError: error,
        retrySummary: () => setAttempt(previous => previous + 1),
        retry: () => {
            if (error) setAttempt(previous => previous + 1);
            if (classResults.error) classResults.retry();
            if (schoolResults.error) schoolResults.retry();
        }
    };
}
