// Lección 12. Solución
import { test, expect } from '@playwright/test';

test('recarga después de confirmar el número', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await page.goto('/recargas');
  const recargar = page.getByRole('button', { name: 'Recargar' });
  await expect(recargar).toBeDisabled();

  await page.getByLabel('Celular').fill('3000000001');
  await page.getByLabel('Operador').selectOption('Red Costa');
  await page.getByLabel('Valor de la recarga').fill('20000');
  await page.getByLabel('El cliente confirmó el número').check();
  await recargar.click();
  await expect(page.getByRole('status')).toHaveText('Recarga exitosa de $ 20.000 al 3000000001');
});

test('informa que el proveedor no respondió', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1007');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'El proveedor no respondió. Consulta Movimientos antes de repetir el pago.',
    { timeout: 10000 },
  );
  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');
});
