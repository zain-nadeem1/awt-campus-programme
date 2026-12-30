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
      command: "npm run api",
      url: "http://127.0.0.1:4100/api/health",
      env: {
        PORT: "4100",
        DATABASE_URL: "",
        LOCAL_PG_DIR: "memory://",
        JWT_SECRET: randomUUID(),
      },
      reuseExistingServer: false,
    },
    {
      command: "npm run start -- -p 3100",
      url: baseURL,
      env: {
        API_BASE_URL: "http://127.0.0.1:4100",
        NEXTAUTH_URL: baseURL,
        NEXTAUTH_SECRET: randomUUID(),
      },
      reuseExistingServer: false,
    },
  ],
});
