import { test, expect, setMockScenario } from './fixtures';

test.describe('Orders Flow', () => {
  test('renders seeded orders list and paginates with Next and Previous', async ({
    authedPage,
  }) => {
    await authedPage.goto('/orders');
    await expect(authedPage).toHaveURL(/startDate=.*endDate=/);

    await expect(authedPage.getByText('ORD-1025')).toBeVisible();
    await expect(authedPage.getByText('Showing 20 orders')).toBeVisible();

    const nextLink = authedPage.getByRole('link', { name: 'Go to next page' });
    await expect(nextLink).toBeVisible();
    await nextLink.click();

    await expect(authedPage).toHaveURL(/after=20/);
    await expect(authedPage.getByText('ORD-1005')).toBeVisible();
    await expect(authedPage.getByText('ORD-1001')).toBeVisible();
    await expect(authedPage.getByText('Showing 5 orders')).toBeVisible();

    const prevLink = authedPage.getByRole('link', {
      name: 'Go to previous page',
    });
    await prevLink.click();

    await expect(authedPage).toHaveURL(/before=20/);
    await expect(authedPage.getByText('ORD-1025')).toBeVisible();
    await expect(authedPage.getByText('Showing 20 orders')).toBeVisible();
  });

  test('filters orders by status and clears filter', async ({ authedPage }) => {
    await authedPage.goto('/orders');
    await expect(authedPage).toHaveURL(/startDate=.*endDate=/);

    await authedPage.getByRole('combobox').click();
    await authedPage.getByRole('option', { name: 'Đã thanh toán' }).click();
    await authedPage.getByRole('button', { name: 'Apply' }).click();

    await expect(authedPage).toHaveURL(/status=3/);
    await expect(authedPage.getByText('ORD-1025')).toBeVisible();
    await expect(authedPage.getByText('ORD-1024')).toBeHidden();

    await authedPage.getByRole('button', { name: 'Clear' }).click();

    await expect(authedPage).not.toHaveURL(/status=/);
    await expect(authedPage.getByText('ORD-1024')).toBeVisible();
    await expect(authedPage.getByText('Showing 20 orders')).toBeVisible();
  });

  test('creates a new order with customer and service item', async ({
    authedPage,
  }) => {
    await authedPage.goto('/orders');
    await expect(authedPage).toHaveURL(/startDate=.*endDate=/);

    await authedPage.getByRole('button', { name: 'Add New' }).click();

    const dialog = authedPage.getByRole('dialog');
    await expect(
      dialog.getByRole('heading', { name: 'Create New Order' })
    ).toBeVisible();

    // Enable Saved Profile and select Alice Smith
    await dialog.locator('input[type="checkbox"]').first().check();
    await dialog
      .getByRole('button', { name: 'Search customer by name or phone...' })
      .click();
    await authedPage.getByPlaceholder('Type name or phone...').fill('Alice');
    await authedPage.getByRole('button', { name: /Alice Smith/ }).click();

    await expect(dialog.getByText('Alice Smith')).toBeVisible();

    // Select Hair Coloring service item
    await dialog.getByRole('button', { name: 'Select item...' }).click();
    await authedPage.getByRole('button', { name: /Hair Coloring/ }).click();

    await dialog.locator('#payment-amount-input').fill('500000');

    await dialog.getByRole('button', { name: 'Save' }).click();
    await expect(dialog).toBeHidden();

    const newRow = authedPage.locator('tr', { hasText: 'ORD-1026' });
    await expect(newRow).toBeVisible();
    await expect(newRow).toContainText('Alice Smith');
    await expect(newRow).toContainText('500.000');
  });

  test('edits an existing order and reflects updated amount', async ({
    authedPage,
  }) => {
    await authedPage.goto('/orders');
    await expect(authedPage).toHaveURL(/startDate=.*endDate=/);

    await authedPage.getByRole('button', { name: 'ORD-1025' }).click();

    const dialog = authedPage.getByRole('dialog');
    await expect(
      dialog.getByRole('heading', { name: 'Edit Order #ORD-1025' })
    ).toBeVisible();

    const updateButton = dialog.getByRole('button', { name: 'Update Order' });
    await expect(updateButton).toBeVisible();

    await dialog.locator('#order-discount-input').fill('50000');
    await expect(dialog.getByText('250.000')).toBeVisible();

    await updateButton.click();
    await expect(dialog).toBeHidden();

    const updatedRow = authedPage.locator('tr', { hasText: 'ORD-1025' });
    await expect(updatedRow).toContainText('250.000');
  });

  test('renders empty state when no orders are returned', async ({
    authedPage,
  }) => {
    await setMockScenario({ ordersCursor: 'empty' });
    await authedPage.goto('/orders');

    await expect(authedPage.getByText('No orders found.')).toBeVisible();
  });

  test('renders error state when orders API returns 500', async ({
    authedPage,
  }) => {
    await setMockScenario({ ordersCursor: 'error' });
    await authedPage.goto('/orders');

    await expect(
      authedPage.getByText('Failed to load orders. Please try again later.')
    ).toBeVisible();
  });
});
