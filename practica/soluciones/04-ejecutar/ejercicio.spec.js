// Lección 4. Solución
import { test, expect } from '@playwright/test';

test('consulta un recaudo pendiente', { tag: '@humo' }, async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1001');
  expect(respuesta.status()).toBe(200);
});

test('muestra los movimientos', { tag: '@humo' }, async ({ page }) => {
  await page.goto('/movimientos');
  await expect(page).toHaveTitle('Movimientos | Punto Ceiba');
});

test('abre el detalle de retiros', async ({ page }) => {
  await page.goto('/retiros');
  await expect(page).toHaveTitle('Retiros | Punto Ceiba');
});
