import { mergeConfig } from "vite";
import { configDefaults, defineConfig } from "vitest/config";
import viteConfig from "./vite.config.ts";

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      globals: true,
      environment: "jsdom",
      setupFiles: ["./src/setupTests.js"],
      exclude: [
        ...configDefaults.exclude,
        "**/*.node.test.js",
        "**/characterSheet.test.js",
      ],
    },
  }),
);
