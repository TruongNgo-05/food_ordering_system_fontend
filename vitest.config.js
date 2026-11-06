import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    include: ["tests/unit/**/*.test.{js,jsx}"],
    pool: "threads",
    maxWorkers: 1,
    minWorkers: 1,
    restoreMocks: true,
  },
});
