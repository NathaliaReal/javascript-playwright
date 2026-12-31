// Lección 7. Solución
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000001', valor: 20000 };

test('aprueba una recarga válida', async ({ request }) => {
  await request.post('/api/reinicio');
  const respuesta = await request.post('/api/recargas', { headers, data: recarga });
  expect(respuesta.status()).toBe(201);
  const { estado } = await respuesta.json();
  expect(estado).toBe('APROBADA');
});

test('rechaza solo la recarga repetida', async ({ request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: recarga });

  const repetida = await request.post('/api/recargas', { headers, data: recarga });
  expect(repetida.status()).toBe(409);
  const { codigo } = await repetida.json();
  expect(codigo).toBe('RECARGA_DUPLICADA');

  const otra = await request.post('/api/recargas', { headers, data: { ...recarga, valor: 30000 } });
  expect(otra.status()).toBe(201);
});
