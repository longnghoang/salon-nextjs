import { test, expect, authenticateContext } from './fixtures';

test.describe('Authentication & Route Protection', () => {
  test('redirects unauthenticated visit to / to /login', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole('heading', { name: 'Welcome back' })
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: 'Sign In with Azure AD B2C' })
    ).toBeVisible();
  });

  test('redirects unauthenticated visit to /orders to /login with callbackUrl', async ({
    page,
  }) => {
    await page.goto('/orders');

    await expect(page).toHaveURL(/\/login\?callbackUrl=.*orders/);
    await expect(
      page.getByRole('button', { name: 'Sign In with Azure AD B2C' })
    ).toBeVisible();
  });

  test('redirects authenticated visit to /login back to /', async ({
    authedPage,
  }) => {
    await authedPage.goto('/login');

    await expect(authedPage).toHaveURL(/\/$/);
    await expect(authedPage.getByText('Test Admin')).toBeVisible();
  });

  test('shows Session Expired dialog on RefreshTokenError and signs out to /login', async ({
    context,
    page,
  }) => {
    await authenticateContext(context, {
      error: 'RefreshTokenError',
      accessTokenExpires: Date.now() + 60 * 60 * 1000,
    });

    await page.goto('/');

    await expect(
      page.getByRole('heading', { name: 'Session Expired' })
    ).toBeVisible();
    await expect(
      page.getByText(
        'Your session has expired. Please sign in again to continue.'
      )
    ).toBeVisible();

    await page.getByRole('button', { name: 'OK' }).click();

    await expect(page).toHaveURL(/\/login/);
    await expect(
      page.getByRole('heading', { name: 'Welcome back' })
    ).toBeVisible();
  });
});
