import { defineConfig, devices } from "@playwright/test";

const e2ePort = Number(process.env.PLAYWRIGHT_PORT ?? 3101);
const e2eBaseUrl = `http://127.0.0.1:${e2ePort}`;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  globalSetup: "./tests/e2e/global-setup.ts",
  use: {
    baseURL: e2eBaseUrl,
    trace: "on-first-retry"
  },
  webServer: {
    command: `npm.cmd start -- --hostname 127.0.0.1 --port ${e2ePort}`,
    env: {
      ...process.env,
      NEXTAUTH_URL: e2eBaseUrl,
      PORT: String(e2ePort)
    },
    url: e2eBaseUrl,
    reuseExistingServer: false,
    timeout: 120000
  },
  projects: [
    {
      name: "msedge",
      use: {
        ...devices["Desktop Chrome"],
        channel: "msedge"
      }
    }
  ]
});