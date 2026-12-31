// Lección 14. Organizar y no depender
// Ejecuta:   npx playwright test lecciones/14
// Comprueba: npm run comprobar 14
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

// Estas tres pruebas solo pasan juntas y en este orden. Reorganízalas:
// - ponlas en un grupo llamado Pagos, con la etiqueta @pagos;
// - prepara los datos con beforeEach;
// - logra que cada una pase sola.
let id;

test.fixme('paga un recaudo', async ({ request }) => {
  await request.post('/api/reinicio');
  const data = { referencia: 'REF-1001', valor: 85000 };
  const pago = await request.post('/api/pagos', { headers, data });
  expect(pago.status()).toBe(201);
  const cuerpo = await pago.json();
  id = cuerpo.id;
});

test.fixme('consulta el recaudo pagado', async ({ request }) => {
  const consulta = await request.get('/api/recaudos/REF-1001');
  const { estado } = await consulta.json();
  expect(estado).toBe('PAGADO');
});

test.fixme('reversa el pago', async ({ request }) => {
  const reverso = await request.post('/api/reversos', { headers, data: { transaccion: id } });
  expect(reverso.status()).toBe(201);
  const { saldoComercio } = await reverso.json();
  expect(saldoComercio).toBe(6000000);
});
