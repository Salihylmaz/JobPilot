import { defineConfig } from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        env: {
            NODE_ENV: "test",
            DATABASE_URL: "postgres://jobpilot:jobpilot_dev@localhost:5433/jobpilot_test",
        },
        fileParallelism: false,
    },
});