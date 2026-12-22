import { expect, test } from '@playwright/test';

test.describe('Voice assistant', () => {
  test('shows the consent note before a call and hides it on cancel', async ({ page }) => {
    await page.goto('/');

    await page.getByRole('button', { name: 'Talk to us' }).first().click();

    await expect(page.getByText(/talking to an AI assistant/u)).toBeVisible();

    const box = await page.getByRole('dialog').boundingBox();
    const viewportWidth = page.viewportSize()?.width ?? Number.NaN;

    expect(box).not.toBeNull();
    expect(viewportWidth - ((box?.x ?? 0) + (box?.width ?? 0))).toBeLessThanOrEqual(32);

    await page.getByRole('button', { name: 'Cancel' }).click();

    await expect(page.getByText(/talking to an AI assistant/u)).toBeHidden();
  });

  test('shows the button in Hindi on the Hindi page', async ({ page }) => {
    await page.goto('/hi');

    await expect(page.getByRole('button', { name: 'हमसे बात करें' }).first()).toBeVisible();
  });

  test('shows no button on the dashboard', async ({ page }) => {
    await page.goto('/dashboard/leads');

    await expect(page.getByRole('button', { name: 'Talk to us' })).toHaveCount(0);
  });
});
