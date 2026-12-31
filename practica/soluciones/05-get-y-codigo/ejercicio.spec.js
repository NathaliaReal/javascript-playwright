// Lección 5. Solución
import { test, expect } from '@playwright/test';

test('consulta un recaudo pagado', async ({ request }) => {
  const referencia = 'REF-1003';
  const respuesta = await request.get(`/api/recaudos/${referencia}`);
  expect(respuesta.status()).toBe(200);
});

test('informa que una referencia no existe', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-0000');
  expect(respuesta.status()).toBe(404);
});

test('rechaza un valor por encima del máximo', async ({ request }) => {
  const respuesta = await request.get('/api/comisiones', { params: { valor: 2000001 } });
  expect(respuesta.status()).toBe(422);
});
