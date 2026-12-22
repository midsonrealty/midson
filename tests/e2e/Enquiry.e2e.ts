import { expect, test } from '@playwright/test';

test.describe('Enquiry', () => {
  test('thanks a visitor who sends the enquiry form', async ({ page }) => {
    await page.goto('/');

    await page.getByLabel('Your name').fill('Asha Rao');
    await page.getByLabel('Email address').fill('asha@example.com');
    await page.getByLabel('I am enquiring about').selectOption('owner');
    await page.getByLabel('A little context').fill('I own an office in Gurugram.');
    await page.getByLabel(/I agree/u).check();
    await page.getByRole('button', { name: 'Send enquiry' }).click();

    await expect(page.getByText('Thank you. Someone from Midson Realty')).toBeVisible();
  });
});
