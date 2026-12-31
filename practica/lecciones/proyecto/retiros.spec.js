import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('CP-01 genera un código por el valor mínimo', {
  annotation: { type: 'criterio', description: 'CA1' },
}, async ({ request }) => {
  const respuesta = await request.post('/api/retiros/codigos', { headers, data: { celular: '3000000001', valor: 10000 } });
  expect(respuesta.status()).toBe(201);
});
