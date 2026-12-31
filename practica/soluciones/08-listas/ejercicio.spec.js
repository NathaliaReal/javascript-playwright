// Lección 8. Solución
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('los convenios de servicios están activos', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  const convenios = await respuesta.json();

  const servicios = convenios.filter((c) => c.categoria === 'servicios');
  expect(servicios).toHaveLength(3);
  expect(servicios.every((c) => c.activo)).toBe(true);

  const instituto = convenios.find((c) => c.codigo === '602');
  expect(instituto.activo).toBe(false);
});

test('el filtro por tipo trae solo recargas', async ({ request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor: 15000 } });
  await request.post('/api/pagos', { headers, data: { referencia: 'REF-1001', valor: 85000 } });

  const respuesta = await request.get('/api/transacciones', { params: { tipo: 'RECARGA' } });
  const recargas = await respuesta.json();
  expect(recargas.map((r) => r.valor)).toEqual([15000]);
});
