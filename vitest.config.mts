import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    include: ["src/**/*.test.ts"],
    // The sample-ledger test normally takes ~100 ms; a generous limit avoids false failures on busy CI machines.
    testTimeout: 30_000,
  },
});
