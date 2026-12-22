import { expect, test } from '@playwright/test';

test.describe('I18n', () => {
  test.describe('Language Switching', () => {
    test('should switch language from English to French using dropdown and verify text on the homepage', async ({
      page,
    }) => {
      await page.goto('/');

      await expect(
        page.getByRole('heading', { name: 'Real estate with a financial perspective' }),
      ).toBeVisible();

      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByLabel('Change language').selectOption('fr');

      await expect(
        page.getByRole('heading', { name: "L'immobilier avec un regard financier" }),
      ).toBeVisible();
    });

    test('should show the homepage in French using URL', async ({ page }) => {
      await page.goto('/fr');

      await expect(
        page.getByRole('heading', { name: "L'immobilier avec un regard financier" }),
      ).toBeVisible();
    });
  });
});
