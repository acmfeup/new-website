import { defineConfig } from "vitest/config";

// tsconfig has jsx "preserve" for Next, so Vitest needs its own JSX transform,
// and tsconfigPaths makes the "@/" alias resolve in tests.
export default defineConfig({
  oxc: { jsx: { runtime: "automatic" } },
  resolve: { tsconfigPaths: true },
});
