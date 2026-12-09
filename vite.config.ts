import react from "@vitejs/plugin-react";
import prefixSelector from "postcss-prefix-selector";
import { defineConfig } from "vite";

const featureScopes: Record<string, string> = {
  characters: "character-sheet",
  monsters: "monster-list",
  spells: "spell-list",
};

export default defineConfig({
  base: process.env.PAGES_BASE_PATH ? `${process.env.PAGES_BASE_PATH}/` : "/",
  plugins: [react()],
  envPrefix: ["VITE_", "REACT_APP_"],
  css: {
    postcss: {
      plugins: [
        prefixSelector({
          prefix: ".tool-screen",
          transform: (_prefix, selector, prefixedSelector, filePath = "") => {
            const normalizedPath = filePath.replace(/\\/g, "/");
            if (normalizedPath.includes("/src/shared/account/")) {
              return prefixedSelector;
            }
            const feature = normalizedPath.match(
              /\/src\/features\/(monsters|spells|characters)\//,
            )?.[1];

            if (!feature) return selector;

            const appPrefix = `.tool-screen--${featureScopes[feature]}`;
            if ([":root", "html", "body"].includes(selector.trim())) {
              return appPrefix;
            }

            return prefixedSelector.replace(".tool-screen", appPrefix);
          },
        }),
      ],
    },
  },
});
