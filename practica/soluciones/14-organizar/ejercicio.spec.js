// Lección 14. Solución
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const data = { referencia: 'REF-1001', valor: 85000 };

test.describe('Pagos', { tag: '@pagos' }, () => {
  test.beforeEach(async ({ request }) => {
    await request.post('/api/reinicio');
  });

  test('paga un recaudo', async ({ request }) => {
    const pago = await request.post('/api/pagos', { headers, data });
    expect(pago.status()).toBe(201);
  });

  test('consulta el recaudo pagado', async ({ request }) => {
    await request.post('/api/pagos', { headers, data });
    const consulta = await request.get('/api/recaudos/REF-1001');
    const { estado } = await consulta.json();
    expect(estado).toBe('PAGADO');
  });

  test('reversa el pago', async ({ request }) => {
    const pago = await request.post('/api/pagos', { headers, data });
    const { id } = await pago.json();
    const reverso = await request.post('/api/reversos', { headers, data: { transaccion: id } });
    expect(reverso.status()).toBe(201);
    const { saldoComercio } = await reverso.json();
    expect(saldoComercio).toBe(6000000);
  });
});
