import { defineConfig, devices } from "@playwright/test";

// 여백 E2E 스모크 — 외부 의존 없이 자체완결.
const PORT = Number(process.env.E2E_PORT ?? 3100);
const BASE_URL = `http://127.0.0.1:${PORT}`;

export default defineConfig({
  testDir: "./e2e",
  // CI에서는 .only 차단, 재시도 2회, 단일 워커.
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  timeout: 30_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    actionTimeout: 10_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    // 프로덕션 빌드로 실제 동작에 가깝게 검증.
    command: "pnpm build && pnpm start",
    url: BASE_URL,
    env: {
      PORT: String(PORT),
      NEXT_TELEMETRY_DISABLED: "1",
    },
    reuseExistingServer: !process.env.CI,
    // 빌드까지 포함하므로 넉넉히.
    timeout: 180_000,
    stdout: "pipe",
    stderr: "pipe",
  },
});
