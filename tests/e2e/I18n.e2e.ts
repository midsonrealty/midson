import { expect, test } from '@playwright/test';

test.describe('I18n', () => {
  test.describe('Language Switching', () => {
    test('should switch language from English to Hindi using dropdown and verify text on the homepage', async ({
      page,
    }) => {
      await page.goto('/');

      await expect(
        page.getByRole('heading', { name: 'Real estate with a financial perspective' }),
      ).toBeVisible();

      await page.getByRole('button', { name: 'Open menu' }).click();
      await page.getByLabel('Change language').selectOption('hi');

      await expect(
        page.getByRole('heading', { name: 'रियल एस्टेट, वित्तीय नज़रिए के साथ।' }),
      ).toBeVisible();
    });

    test('should show the homepage in Hindi using URL', async ({ page }) => {
      await page.goto('/hi');

      await expect(
        page.getByRole('heading', { name: 'रियल एस्टेट, वित्तीय नज़रिए के साथ।' }),
      ).toBeVisible();
    });
  });
});
