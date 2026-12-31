// Lección 9. Solución
import { test, expect } from '@playwright/test';

const casos = [
  { valor: 1000, comision: 1500 },
  { valor: 200000, comision: 1500 },
  { valor: 200001, comision: 3000 },
  { valor: 1000000, comision: 3000 },
  { valor: 1000001, comision: 4500 },
  { valor: 2000000, comision: 4500 },
];

for (const { valor, comision } of casos) {
  test(`cobra ${comision} por ${valor}`, async ({ request }) => {
    const respuesta = await request.get('/api/comisiones', { params: { valor } });
    expect(respuesta.status()).toBe(200);
    const cuerpo = await respuesta.json();
    expect(cuerpo.comision).toBe(comision);
  });
}
