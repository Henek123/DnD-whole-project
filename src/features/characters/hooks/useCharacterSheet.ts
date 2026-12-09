import { useState } from "react";
import type { ChangeEvent, FocusEvent } from "react";
import {
  calculateSheet,
  getBonusBase,
  proficiencyBonusForClass,
  readSavedValues,
} from "../domain/characterSheet";

export default function useCharacterSheet() {
  const [values, setValues] = useState(() =>
    readSavedValues(window.localStorage),
  );
  const [bonusDrafts, setBonusDrafts] = useState<Record<string, string>>({});
  const { abilityBonuses, bonuses, passiveWis } = calculateSheet(values);
  const derived = { ...bonuses, ...bonusDrafts, passiveWis };

  function handleFieldChange(
    event: ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) {
    const { id, type, value } = event.target;
    const checked =
      event.target instanceof HTMLInputElement && event.target.checked;
    if (!id) return;

    const fieldValue = type === "checkbox" ? checked : value;
    if (type === "checkbox") {
      if (checked) window.localStorage.setItem(id, "true");
      else window.localStorage.removeItem(id);
    } else {
      window.localStorage.setItem(id, value);
    }

    const proficiency =
      id === "class" ? String(proficiencyBonusForClass(value)) : null;
    if (proficiency !== null)
      window.localStorage.setItem("proficiency", proficiency);
    setValues((current) => {
      const next = { ...current, [id]: fieldValue };
      if (proficiency !== null) next.proficiency = proficiency;
      return next;
    });
  }

  function handleBonusChange(event: ChangeEvent<HTMLInputElement>) {
    const { id, value } = event.target;
    setBonusDrafts((drafts) => ({ ...drafts, [id]: value }));
  }

  function handleBonusBlur(event: FocusEvent<HTMLInputElement>) {
    const { id } = event.target;
    const base = getBonusBase(values, id);
    if (base === null || bonusDrafts[id] === undefined) return;

    const draft = bonusDrafts[id];
    const userBonus = draft === "" ? 0 : Number(draft) - base;
    const key = `${id}-user`;
    if (userBonus !== 0) window.localStorage.setItem(key, String(userBonus));
    else window.localStorage.removeItem(key);
    setValues((current) => {
      const next = { ...current };
      if (userBonus !== 0) {
        next[key] = String(userBonus);
      } else {
        delete next[key];
      }
      return next;
    });
    setBonusDrafts((drafts) => {
      const next = { ...drafts };
      delete next[id];
      return next;
    });
  }

  return {
    values,
    derived,
    abilityBonuses,
    handleFieldChange,
    handleBonusChange,
    handleBonusBlur,
  };
}
