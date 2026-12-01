import { test, expect } from '@playwright/test';

test.describe('Página inicial', () => {
  test('deve carregar a aplicação corretamente', async ({ page }) => {
    const response = await page.goto('/');

    expect(response?.ok()).toBeTruthy();

    await expect(page.locator('body')).toBeVisible();
  });

  test('deve apresentar um título válido', async ({ page }) => {
    await page.goto('/');

    await expect(page).toHaveTitle(/\S+/);
  });
});
