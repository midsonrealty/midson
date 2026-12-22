import { expect, test } from '@playwright/test';

test.describe('Leads', () => {
  test('redirects a signed-out visitor from the leads page to sign in', async ({ page }) => {
    await page.goto('/dashboard/leads');

    await expect(page).toHaveURL(/sign-in/u);
  });
});
