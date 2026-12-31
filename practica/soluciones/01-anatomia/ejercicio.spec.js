// Lección 1. Solución
import { test, expect } from '@playwright/test';

test('la lista de convenios responde', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  expect(respuesta.status()).toBe(200);
});

test('la página de recargas abre', async ({ page }) => {
  await page.goto('/recargas');
  await expect(page).toHaveTitle('Recargas | Punto Ceiba');
});
