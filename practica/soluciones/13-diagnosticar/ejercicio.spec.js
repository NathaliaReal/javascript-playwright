// Lección 13. Solución
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('un recaudo pagado no se puede pagar otra vez', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1003');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await expect(page.getByTestId('estado')).toHaveText('PAGADO');
  await expect(page.getByRole('button', { name: 'Pagar' })).toBeDisabled();
});

test('muestra las recargas del día', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor: 10000 } });
  await request.post('/api/recargas', { headers, data: { celular: '3000000002', valor: 20000 } });

  await page.goto('/movimientos');
  await expect(page.getByRole('button', { name: 'Reversar' })).toHaveCount(2);
});
