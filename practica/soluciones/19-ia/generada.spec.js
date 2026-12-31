// Lección 19. Solución. Los cinco problemas eran:
// 1. la clave escrita en el código;
// 2. expect(pago).toBeTruthy(), que pasa con cualquier respuesta;
// 3. la segunda prueba dependía de la primera;
// 4. el try/catch que escondía el fallo;
// 5. la pausa fija y el if que decidía si se verificaba.
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const data = { referencia: 'REF-1001', valor: 85000 };

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('aprueba el pago y cobra 1500 de comisión', async ({ request }) => {
  const pago = await request.post('/api/pagos', { headers, data });
  expect(pago.status()).toBe(201);
  expect(await pago.json()).toMatchObject({ comision: 1500 });
});

test('no permite pagar dos veces el mismo recaudo', async ({ request }) => {
  const primero = await request.post('/api/pagos', { headers, data });
  expect(primero.status()).toBe(201);
  const segundo = await request.post('/api/pagos', { headers, data });
  expect(segundo.status()).toBe(409);
  expect(await segundo.json()).toMatchObject({ codigo: 'RECAUDO_YA_PAGADO' });
});

test('la pantalla confirma el pago', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('status')).toContainText('Pago aprobado');
});
