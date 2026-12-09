import { useEffect, useState } from "react";

type Theme = "light" | "dark";
const themeKey = "dnd-toolkit-theme";
const legacyKeys = [
  "dnd-spell-list-theme",
  "dnd-monster-list-theme",
  "dnd-character-sheet-theme",
];

function readTheme(): Theme {
  try {
    for (const key of [themeKey, ...legacyKeys]) {
      const value = window.localStorage.getItem(key);
      if (value === "light" || value === "dark") return value;
      if (value !== null)
        console.warn(`Ignoring invalid theme preference: ${key}`);
    }
  } catch (error) {
    console.warn("Unable to read the saved theme.", error);
  }
  return "light";
}

export default function useTheme() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useEffect(() => {
    try {
      window.localStorage.setItem(themeKey, theme);
    } catch (error) {
      console.warn("Unable to save the theme.", error);
    }
  }, [theme]);
  return { theme, setTheme };
}
