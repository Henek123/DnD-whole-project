import React from "react";
import { fetchMonsterList, loadMonsterDetails } from "../api/monsters";
import type { MonsterDetail, MonsterSummary } from "../api/monsters";

export default function useMonsters() {
  const [monsterList, setMonsterList] = React.useState<MonsterSummary[]>([]);
  const [monsters, setMonsters] = React.useState<Record<string, MonsterDetail>>(
    {},
  );
  const [loadingList, setLoadingList] = React.useState(true);
  const [completed, setCompleted] = React.useState(0);
  const [failures, setFailures] = React.useState<string[]>([]);
  const [listError, setListError] = React.useState("");
  const [retry, setRetry] = React.useState(0);

  React.useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const result = await fetchMonsterList(controller.signal);
        if (controller.signal.aborted) return;
        setMonsterList(result.monsters);
        setLoadingList(false);
        if (result.stale)
          setListError(
            "Could not refresh the monster list. Showing the saved list.",
          );
        await loadMonsterDetails(
          result.monsters,
          controller.signal,
          (monster) => {
            setMonsters((previous) => ({
              ...previous,
              [monster.index]: monster,
            }));
          },
          (index, error) => {
            setCompleted((previous) => previous + 1);
            if (error) {
              console.error(`Could not load monster ${index}:`, error);
              setFailures((previous) => [...previous, index]);
            }
          },
        );
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error("Could not load the monster list:", error);
        setLoadingList(false);
        setListError("Could not load the monster list.");
      }
    }

    load();
    return () => controller.abort();
  }, [retry]);

  function retryLoading() {
    setLoadingList(true);
    setListError("");
    setCompleted(0);
    setFailures([]);
    setRetry((previous) => previous + 1);
  }

  return {
    monsterList,
    monsters,
    loadingList,
    completed,
    failures,
    listError,
    retryLoading,
  };
}
