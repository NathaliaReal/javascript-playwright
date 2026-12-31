// Lección 6. Solución
import { test, expect } from '@playwright/test';

test('el recaudo de la cooperativa trae sus datos', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1005');
  const recaudo = await respuesta.json();
  expect(recaudo.convenio.nombre).toBe('Cooperativa La Semilla');

  const { valor, descuento } = recaudo;
  expect(valor).toBe(2000000);
  expect(descuento).toBe(0);
});

test('un recaudo sin contacto no expone datos de más', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1004');
  const { cliente, documento } = await respuesta.json();
  expect(cliente.contacto).toBeNull();
  expect(documento).toBeUndefined();
});
