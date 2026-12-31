// Lección 19. Pedirle una prueba a la IA y revisarla
// Ejecuta:   npx playwright test lecciones/19
// Comprueba: npm run comprobar 19
//
// Esta suite fue generada y está en verde. Tiene cinco problemas.
// Reglas que debe cubrir:
// - un pago de 85000 responde 201 y cobra 1500 de comisión;
// - pagar dos veces el mismo recaudo responde 409 con RECAUDO_YA_PAGADO;
// - la pantalla confirma con un mensaje que contiene «Pago aprobado».
import { test, expect } from '@playwright/test';

const headers = { Authorization: 'Bearer solo-para-practicar' };

test('el pago se procesa correctamente', async ({ request }) => {
  await request.post('/api/reinicio');
  const data = { referencia: 'REF-1001', valor: 85000 };
  const pago = await request.post('/api/pagos', { headers, data });
  // Verifica que la respuesta sea válida
  expect(pago).toBeTruthy();
});

test('no permite pagos duplicados', async ({ request }) => {
  const data = { referencia: 'REF-1001', valor: 85000 };
  try {
    const pago = await request.post('/api/pagos', { headers, data });
    expect(pago.status()).toBe(409);
  } catch (error) {
    console.log('Pago duplicado manejado con éxito');
  }
});

test('la pantalla confirma el pago', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await page.waitForTimeout(2000);
  if (await page.getByRole('status').isVisible()) {
    await expect(page.getByRole('status')).toBeVisible();
  }
});
