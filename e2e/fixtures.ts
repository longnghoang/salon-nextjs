import {
  test as base,
  expect,
  type BrowserContext,
  type Page,
} from '@playwright/test';
import { encode, type JWT } from 'next-auth/jwt';

export const BASE_URL = 'http://127.0.0.1:3100';
export const MOCK_API_URL = 'http://127.0.0.1:3101';
export const E2E_AUTH_SECRET = 'e2e-test-auth-secret-32-chars-minimum!';
export const SESSION_COOKIE_NAME = 'authjs.session-token';

export async function mintSessionCookie(overrides: Partial<JWT> = {}) {
  const token: JWT = {
    sub: 'e2e-user-1',
    id: 'e2e-user-1',
    name: 'Test Admin',
    email: 'admin@salon.test',
    roles: ['Admin'],
    accessToken: 'e2e-access-token',
    refreshToken: 'e2e-refresh-token',
    accessTokenExpires: Date.now() + 60 * 60 * 1000,
    ...overrides,
  };

  return encode({
    token,
    secret: E2E_AUTH_SECRET,
    salt: SESSION_COOKIE_NAME,
  });
}

export async function authenticateContext(
  context: BrowserContext,
  overrides: Partial<JWT> = {}
) {
  const value = await mintSessionCookie(overrides);
  await context.addCookies([
    {
      name: SESSION_COOKIE_NAME,
      value,
      domain: '127.0.0.1',
      path: '/',
      httpOnly: true,
      sameSite: 'Lax',
    },
  ]);
}

export async function resetMockApi() {
  const res = await fetch(`${MOCK_API_URL}/__reset`, { method: 'POST' });
  if (!res.ok) {
    throw new Error(`Failed to reset mock API: ${res.status}`);
  }
}

export async function setMockScenario(scenario: {
  ordersCursor?: 'default' | 'empty' | 'error';
}) {
  const res = await fetch(`${MOCK_API_URL}/__scenario`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(scenario),
  });
  if (!res.ok) {
    throw new Error(`Failed to set mock scenario: ${res.status}`);
  }
}

interface E2EFixtures {
  authedPage: Page;
}

export const test = base.extend<E2EFixtures>({
  authedPage: async ({ context, page }, provide) => {
    await authenticateContext(context);
    await provide(page);
  },
});

test.beforeEach(async () => {
  await resetMockApi();
});

export { expect };
