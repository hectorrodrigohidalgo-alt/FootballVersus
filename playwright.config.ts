import { defineConfig, devices } from "playwright/test";

const baseURL = "http://127.0.0.1:3100";

export default defineConfig({
  testDir: "./e2e",
  use: { baseURL },
  webServer: {
    command: "npm run dev -- --hostname 127.0.0.1 --port 3100",
    url: baseURL,
    timeout: 120_000,
  },
  projects: [
    { name: "escritorio", use: devices["Desktop Chrome"] },
    { name: "móvil", use: devices["Pixel 5"] },
  ],
});
