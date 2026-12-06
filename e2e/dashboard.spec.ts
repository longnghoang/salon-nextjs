import { test, expect } from './fixtures';

test.describe('Dashboard', () => {
  test('displays today metrics, recent orders, and recent customers from API', async ({
    authedPage,
  }) => {
    await authedPage.goto('/');

    await expect(authedPage.getByText('Test Admin')).toBeVisible();

    await expect(authedPage.getByText("Today's Revenue")).toBeVisible();
    await expect(authedPage.getByText('500.000 ₫')).toBeVisible();
    await expect(authedPage.getByText('1/2 completed')).toBeVisible();

    await expect(authedPage.getByText("Today's Orders")).toBeVisible();
    await expect(authedPage.getByText('1 pending payment')).toBeVisible();

    await expect(authedPage.getByText('New Customers')).toBeVisible();
    await expect(authedPage.getByText('Registered today')).toBeVisible();

    await expect(
      authedPage.getByRole('heading', { name: 'Recent Orders' })
    ).toBeVisible();
    await expect(authedPage.getByText('ORD-1025')).toBeVisible();
    await expect(authedPage.getByText('ORD-1024')).toBeVisible();

    await expect(
      authedPage.getByRole('heading', { name: 'Recent Customers' })
    ).toBeVisible();
    await expect(
      authedPage.getByRole('heading', { name: 'Alice Smith' })
    ).toBeVisible();
    await expect(
      authedPage.getByRole('heading', { name: 'Bob Nguyen' })
    ).toBeVisible();
  });

  test('navigates from Dashboard to Orders via sidebar', async ({
    authedPage,
  }) => {
    await authedPage.goto('/');

    await authedPage.getByRole('link', { name: 'Orders' }).click();

    await expect(authedPage).toHaveURL(/\/orders/);
    await expect(
      authedPage.getByRole('heading', { name: 'Orders' })
    ).toBeVisible();
  });
});
