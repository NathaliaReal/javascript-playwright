// Lección 10. Solución
import { test, expect } from '@playwright/test';

test('paga un recaudo pendiente', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await page.goto('/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('status')).toContainText('Pago aprobado');
});
