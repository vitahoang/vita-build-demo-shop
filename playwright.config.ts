import { defineConfig, devices } from "@playwright/test";

const port = 3100;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  reporter: "list",
  use: {
    baseURL: process.env.BASE_URL ?? `http://localhost:${port}`,
    screenshot: "only-on-failure",
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // Skipped when BASE_URL points at a deployed copy.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        // CI has already built the app, and a cold dev server is slow enough to fail tests at random.
        command: `npm run ${process.env.CI ? "start" : "dev"} -- --port ${port}`,
        url: `http://localhost:${port}`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
});
