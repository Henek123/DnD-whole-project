import React from "react";
import { getSpells } from "../api/spells";
import type { SpellSummary } from "../api/spells";

type SpellFilter = { levels: number[]; classes: string[]; schools: string[] };

export function useSpellFilter() {
  const [spellFilter, setSpellFilter] = React.useState<SpellFilter>({
    levels: [],
    classes: [],
    schools: [],
  });
  const updateSpellFilter = React.useCallback((nextFilter: SpellFilter) => {
    setSpellFilter((previous) => {
      const sameClasses =
        previous.classes.length === nextFilter.classes.length &&
        previous.classes.every(
          (className, index) => className === nextFilter.classes[index],
        );
      const sameSchools =
        previous.schools.length === nextFilter.schools.length &&
        previous.schools.every(
          (school, index) => school === nextFilter.schools[index],
        );

      return {
        ...nextFilter,
        classes: sameClasses ? previous.classes : nextFilter.classes,
        schools: sameSchools ? previous.schools : nextFilter.schools,
      };
    });
  }, []);
  return [spellFilter, updateSpellFilter] as const;
}

export function useFilteredSpells(
  values: string[],
  filterName: "className" | "school",
) {
  const [result, setResult] = React.useState<{
    key: string;
    spells: SpellSummary[] | null;
    error: Error | null;
  }>({ key: "", spells: null, error: null });
  const [attempt, setAttempt] = React.useState(0);
  const requestKey = JSON.stringify([filterName, values, attempt]);
  const retry = React.useCallback(
    () => setAttempt((previous) => previous + 1),
    [],
  );

  React.useEffect(() => {
    if (values.length === 0) return undefined;

    let cancelled = false;

    Promise.all(values.map((value) => getSpells({ [filterName]: value })))
      .then((lists) => {
        if (!cancelled) {
          const byIndex = new Map<string, SpellSummary>();
          lists.forEach((list) =>
            list.forEach((spell) => {
              if (!byIndex.has(spell.index)) byIndex.set(spell.index, spell);
            }),
          );
          setResult({
            key: requestKey,
            spells: [...byIndex.values()],
            error: null,
          });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            spells: null,
            error: error instanceof Error ? error : new Error(String(error)),
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [values, filterName, requestKey]);

  const currentResult = result.key === requestKey ? result : null;

  return {
    spells: currentResult?.spells ?? null,
    isLoading: values.length > 0 && currentResult === null,
    error: currentResult?.error ?? null,
    retry,
  };
}

export default function useSpellLists(classes: string[], schools: string[]) {
  const [summaryResult, setSummaryResult] = React.useState<{
    attempt: number;
    spells: SpellSummary[];
    error: Error | null;
  }>({ attempt: -1, spells: [], error: null });
  const [attempt, setAttempt] = React.useState(0);
  const classResults = useFilteredSpells(classes, "className");
  const schoolResults = useFilteredSpells(schools, "school");

  React.useEffect(() => {
    let cancelled = false;

    getSpells()
      .then((spells) => {
        if (!cancelled) {
          setSummaryResult({ attempt, spells, error: null });
        }
      })
      .catch((error: unknown) => {
        if (!cancelled) {
          setSummaryResult((previous) => ({
            attempt,
            spells: previous.spells,
            error: error instanceof Error ? error : new Error(String(error)),
          }));
        }
      });

    return () => {
      cancelled = true;
    };
  }, [attempt]);

  const spellSummaries = summaryResult.spells;
  const isLoading = summaryResult.attempt !== attempt;
  const error = summaryResult.attempt === attempt ? summaryResult.error : null;
  const availableSpells = classes.length
    ? classResults.spells || []
    : spellSummaries;
  const schoolIndexes = schools.length
    ? new Set((schoolResults.spells || []).map((spell) => spell.index))
    : null;

  return {
    spellSummaries,
    availableSpells,
    schoolIndexes,
    isLoading: isLoading || classResults.isLoading || schoolResults.isLoading,
    error: error || classResults.error || schoolResults.error,
    summaryLoading: isLoading,
    summaryError: error,
    retrySummary: () => setAttempt((previous) => previous + 1),
    retry: () => {
      if (error) setAttempt((previous) => previous + 1);
      if (classResults.error) classResults.retry();
      if (schoolResults.error) schoolResults.retry();
    },
  };
}
