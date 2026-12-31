// Lección 18. Solución
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('CP-01 aprueba el pago, cobra la comisión y descuenta el saldo', {
  annotation: { type: 'criterio', description: 'CA1' },
}, async ({ request }) => {
  const pago = await request.post('/api/pagos', { headers, data: { referencia: 'REF-1001', valor: 85000 } });
  expect(pago.status()).toBe(201);
  expect(await pago.json()).toMatchObject({ comision: 1500, saldoComercio: 5915000 });
});

test('CP-02 rechaza un pago por encima del máximo', {
  annotation: { type: 'criterio', description: 'CA2' },
}, async ({ request }) => {
  const pago = await request.post('/api/pagos', { headers, data: { referencia: 'REF-1006', valor: 2000001 } });
  expect(pago.status()).toBe(422);
  expect(await pago.json()).toMatchObject({ codigo: 'LIMITE_TRANSACCION' });
});

test('CP-04 no permite pagar un recaudo vencido', {
  annotation: { type: 'criterio', description: 'CA4' },
}, async ({ request }) => {
  const consulta = await request.get('/api/recaudos/REF-1004');
  const { valor } = await consulta.json();
  const pago = await request.post('/api/pagos', { headers, data: { referencia: 'REF-1004', valor } });
  expect(pago.status()).toBe(422);
  expect(await pago.json()).toMatchObject({ codigo: 'RECAUDO_VENCIDO' });
});
