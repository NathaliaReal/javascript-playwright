// Lección 13. Diagnosticar fallos
// Ejecuta:   npx playwright test lecciones/13
// Comprueba: npm run comprobar 13
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

// Estas dos pruebas fallan a propósito. La aplicación está bien.
// Cambia test.fixme por test, ejecuta, lee el reporte y corrige la prueba.

// Regla: un recaudo pagado se consulta, pero no se puede volver a pagar.
test.fixme('un recaudo pagado no se puede pagar otra vez', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Numero de referencia').fill('REF-1003');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await expect(page.getByTestId('estado')).toHaveText('Pagado');
  await page.getByRole('button', { name: 'Pagar' }).click();
});

// Regla: Movimientos muestra las dos recargas del día.
test.fixme('muestra las recargas del día', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor: 10000 } });
  await request.post('/api/recargas', { headers, data: { celular: '3000000002', valor: 20000 } });

  await page.goto('/movimientos');
  expect(await page.getByRole('button', { name: 'Reversar' }).count()).toBe(2);
});
