import { expect, test } from '@playwright/test';

/**
 * Fumaça do fluxo completo nos dois temas (Épico 14): nada quebra
 * funcionalmente com a nova fundação de tokens, e a alternância de tema de
 * fato muda o fundo (Chalk no light, Ink no dark) sem flash incorreto
 * no primeiro paint.
 */
for (const colorScheme of ['light', 'dark'] as const) {
  test.describe(`tema ${colorScheme}`, () => {
    test.use({ colorScheme });

    test(`/ carrega com o fundo correto para o tema (${colorScheme})`, async ({ page }) => {
      await page.goto('/');
      await expect(
        page.getByRole('heading', { name: /descubra seu nível técnico/i }),
      ).toBeVisible();

      // Épico 48: o fundo vem de --stx-bg do design system — Chalk no claro, Ink no escuro.
      const fundo = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
      const [r, g, b] = fundo.match(/\d+/g)!.map(Number);
      if (colorScheme === 'light') expect(fundo).toBe('rgb(247, 247, 245)');
      else expect(Math.max(r, g, b)).toBeLessThan(40);
    });

    test(`fluxo completo (Landing → Quiz → Lead → Resultado) funciona no tema ${colorScheme}`, async ({
      page,
    }) => {
      await page.goto('/');
      await page.getByRole('link', { name: 'Iniciar avaliação' }).first().click();
      await expect(page).toHaveURL(/\/quiz$/);

      await page.waitForSelector('[data-slot="card-title"]');
      await page.getByRole('radio').first().click();
      await page.getByRole('button', { name: 'Próxima' }).click();

      for (let i = 0; i < 15; i += 1) {
        await page.waitForSelector('[data-slot="card-title"]', { timeout: 10_000 });
        await page.getByRole('radio').first().click();
        await page.getByRole('button', { name: 'Próxima' }).click();
      }
      await page.waitForURL('**/lead', { timeout: 10_000 });

      await page.locator('#lead-name').fill('Teste Tema');
      await page.locator('#lead-email').fill(`e2e-tema-${colorScheme}-${Date.now()}@example.com`);
      await page.getByRole('checkbox').click();
      await Promise.all([
        page.waitForResponse((response) => response.url().includes('/api/submit')),
        page.getByRole('button', { name: 'Ver meu resultado' }).click(),
      ]);
      await page.waitForURL('**/resultado', { timeout: 10_000 });

      await expect(page.getByTestId('score-classificacao')).toBeVisible();
    });
  });
}
