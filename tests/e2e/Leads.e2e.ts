import { expect, test } from '@playwright/test';

test.describe('Leads', () => {
  test('sends visitors to the sign-in page', async ({ page }) => {
    await page.goto('/dashboard/leads');

    await expect(page).toHaveURL(/\/dashboard\/sign-in$/u);
    await expect(page.getByRole('heading', { name: 'Sign in.' })).toBeVisible();
  });

  test('refuses the export to visitors', async ({ request }) => {
    const response = await request.get('/api/leads/export');

    expect(response.status()).toBe(401);
  });

  test('refuses a wrong password', async ({ page }) => {
    await page.goto('/dashboard/sign-in');
    await page.getByLabel('Password', { exact: true }).fill('not-the-password');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByText('That password is not correct')).toBeVisible();
  });

  test('opens the dashboard with the staff password', async ({ page }) => {
    await page.goto('/dashboard/sign-in');
    await page.getByLabel('Password', { exact: true }).fill('test-staff-password');
    await page.getByRole('button', { name: 'Sign in' }).click();

    await expect(page.getByRole('heading', { name: 'Enquiries.' })).toBeVisible();

    await page.getByRole('link', { name: 'Voice calls' }).click();

    await expect(page.getByRole('heading', { name: 'Voice calls.' })).toBeVisible();

    await page.getByRole('button', { name: 'Sign out' }).click();

    await expect(page.getByRole('heading', { name: 'Sign in.' })).toBeVisible();
  });
});
