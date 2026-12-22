import { expect, test } from '@playwright/test';

test.describe('Voice assistant', () => {
  test('shows the consent note before a call and hides it on cancel', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Talk to us' }).click();

    await expect(page.getByText(/talking to an AI assistant/u)).toBeVisible();

    const box = await page.getByRole('dialog').boundingBox();
    const viewportWidth = page.viewportSize()?.width ?? Number.NaN;

    expect(box).not.toBeNull();
    expect(viewportWidth - ((box?.x ?? 0) + (box?.width ?? 0))).toBeLessThanOrEqual(32);

    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page.getByText(/talking to an AI assistant/u)).toBeHidden();
  });

  test('shows the button in French on the French page', async ({ page }) => {
    await page.goto('/fr');

    await expect(page.getByRole('button', { name: 'Parlez-nous' })).toBeVisible();
  });

  test('keeps the footer text clear of the button on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/fr');

    await page.evaluate(() => {
      window.scrollTo(0, document.documentElement.scrollHeight);
    });

    const button = await page.getByRole('button', { name: 'Parlez-nous' }).boundingBox();
    const footerTextBottom = await page.getByRole('contentinfo').evaluate((footer) => {
      const range = document.createRange();
      range.selectNodeContents(footer);

      return range.getBoundingClientRect().bottom;
    });

    expect(button).not.toBeNull();
    expect(footerTextBottom).toBeLessThanOrEqual(button?.y ?? 0);
  });

  test('shows no button on the dashboard', async ({ page }) => {
    await page.goto('/dashboard/leads');

    await expect(page.getByRole('button', { name: 'Talk to us' })).toHaveCount(0);
  });
});
