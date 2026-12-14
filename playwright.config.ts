import { defineConfig, devices } from "@playwright/test";

const rawDatabase = process.env.CMS_E2E_DATABASE_URL;
const database = rawDatabase ? new URL(rawDatabase) : null;
if (
  !database ||
  !["postgres:", "postgresql:"].includes(database.protocol) ||
  !["127.0.0.1", "localhost"].includes(database.hostname) ||
  !/^\/hef_(?:ci|e2e(?:_\w+)?)$/.test(database.pathname)
) {
  throw new Error("Đặt CMS_E2E_DATABASE_URL tới database PostgreSQL thử riêng, ví dụ hef_ci hoặc hef_e2e trên localhost.");
}
if (!process.env.CMS_E2E_EMAIL || !process.env.CMS_E2E_PASSWORD) {
  throw new Error("Đặt CMS_E2E_EMAIL và CMS_E2E_PASSWORD của quản trị viên trong database thử.");
}

const port = Number(process.env.CMS_E2E_PORT ?? "3220");
if (!Number.isInteger(port) || port < 1024 || port > 65535) {
  throw new Error("CMS_E2E_PORT phải là cổng từ 1024 đến 65535.");
}
const origin = `http://127.0.0.1:${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  workers: 1,
  timeout: 120_000,
  expect: { timeout: 15_000 },
  forbidOnly: Boolean(process.env.CI),
  outputDir: process.env.CMS_E2E_DIST_DIR === "1" ? ".next-e2e/test-results" : "test-results",
  reporter: "list",
  use: {
    ...devices["Desktop Chrome"],
    baseURL: origin,
    viewport: { width: 1536, height: 1024 },
    actionTimeout: 20_000,
    navigationTimeout: 45_000,
    channel: process.env.CMS_E2E_BROWSER === "chrome" ? "chrome" : undefined,
    trace: "retain-on-failure",
  },
  webServer: {
    command: `pnpm ${process.env.CMS_E2E_DEV === "1" ? "dev" : "start"} --hostname 127.0.0.1 --port ${port}`,
    url: `${origin}/api/health`,
    timeout: 180_000,
    env: {
      DATABASE_URL: database.href,
      DIRECT_URL: database.href,
      CMS_E2E_DIST_DIR: process.env.CMS_E2E_DIST_DIR ?? (process.env.CMS_E2E_DEV === "1" ? "1" : "0"),
      CLOUDINARY_CLOUD_NAME: "hef-cms-e2e",
      CLOUDINARY_API_KEY: "cms-e2e-key",
      CLOUDINARY_API_SECRET: "cms-e2e-secret",
      NEXT_TELEMETRY_DISABLED: "1",
    },
  },
});
