// Lección 16. Solución
import { test, expect } from '@playwright/test';

test('avisa que los movimientos no están disponibles', async ({ page }) => {
  await page.route('**/api/transacciones', async (route) => {
    await route.fulfill({ status: 500, json: { mensaje: 'Movimientos no disponible.' } });
  });
  await page.goto('/movimientos');
  await expect(page.getByRole('alert')).toHaveText('Movimientos no disponible.');
});

test('una recarga lenta se envía una sola vez', async ({ page, request }) => {
  await request.post('/api/reinicio');
  let envios = 0;
  await page.route('**/api/recargas', async (route) => {
    envios += 1;
    await new Promise((seguir) => setTimeout(seguir, 2000));
    await route.continue();
  });

  await page.goto('/recargas');
  await page.getByLabel('Celular').fill('3000000001');
  await page.getByLabel('Operador').selectOption('Móvil Andes');
  await page.getByLabel('Valor de la recarga').fill('20000');
  await page.getByLabel('El cliente confirmó el número').check();
  await page.getByRole('button', { name: 'Recargar' }).click();

  await expect(page.getByText('Enviando recarga…')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Recargar' })).toBeDisabled();
  await expect(page.getByRole('status')).toHaveText('Recarga exitosa de $ 20.000 al 3000000001');
  expect(envios).toBe(1);
});
