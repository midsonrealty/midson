import { expect, test } from '@playwright/test';

test.describe('Leads', () => {
  test('hides the leads page from visitors', async ({ page }) => {
    const response = await page.goto('/dashboard/leads');

    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { name: 'Leads' })).toHaveCount(0);
  });
});
