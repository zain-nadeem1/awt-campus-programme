import { defineConfig } from "@playwright/test";
import { randomUUID } from "node:crypto";
const baseURL = "http://localhost:3100";
export default defineConfig({
  testDir: "./e2e",
  workers: 1,
  reporter: "list",
  use: {
    baseURL,
    channel: process.env.PLAYWRIGHT_CHANNEL || undefined,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "npm run start -- -p 3100",
      url: baseURL,
      env: {
        DATABASE_URL: "",
        LOCAL_PG_DIR: "./test-results/database-" + randomUUID(),
        NEXTAUTH_URL: baseURL,
        NEXTAUTH_SECRET: randomUUID(),
      },
      reuseExistingServer: false,
    },
  ],
});
