import { defineConfig, devices } from '@playwright/test';

const BASE_URL = 'http://127.0.0.1:3100';
const MOCK_API_URL = 'http://127.0.0.1:3101';
const E2E_AUTH_SECRET = 'e2e-test-auth-secret-32-chars-minimum!';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 2 : 0,
  reporter: 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
  webServer: [
    {
      command: 'node e2e/mock-api-server.mjs',
      url: `${MOCK_API_URL}/__health`,
      reuseExistingServer: !process.env.CI,
      env: {
        MOCK_API_PORT: '3101',
      },
    },
    {
      command: process.env.CI
        ? 'pnpm build && pnpm exec next start -p 3100 -H 127.0.0.1'
        : 'pnpm exec next dev --turbopack -p 3100 -H 127.0.0.1',
      url: `${BASE_URL}/login`,
      reuseExistingServer: !process.env.CI,
      timeout: 120_000,
      env: {
        API_BASE_URL: MOCK_API_URL,
        AUTH_SECRET: E2E_AUTH_SECRET,
        AUTH_TRUST_HOST: 'true',
        AUTH_URL: BASE_URL,
      },
    },
  ],
});
