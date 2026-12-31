// Proyecto final. Una solución posible.
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const CLIENTE = '3000000001';
const criterio = (id) => ({ annotation: { type: 'criterio', description: id } });

const generar = (request, valor, celular = CLIENTE) => request.post('/api/retiros/codigos', { headers, data: { celular, valor } });
const retirar = (request, codigo, valor) => request.post('/api/retiros', { headers, data: { codigo, valor } });

async function crearCodigo(request, valor, celular = CLIENTE) {
  const respuesta = await generar(request, valor, celular);
  expect(respuesta.status(), 'generar el código').toBe(201);
  const { codigo } = await respuesta.json();
  return codigo;
}
async function saldo(request) {
  const comercio = await request.get('/api/comercio');
  const { saldo: valor } = await comercio.json();
  return valor;
}

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

for (const { id, valor, esperado, codigo } of [
  { id: 'CP-01', valor: 10000, esperado: 201 },
  { id: 'CP-02', valor: 600000, esperado: 201 },
  { id: 'CP-03a', valor: 0, esperado: 422, codigo: 'VALOR_FUERA_DE_LIMITE' },
  { id: 'CP-03b', valor: 610000, esperado: 422, codigo: 'VALOR_FUERA_DE_LIMITE' },
  { id: 'CP-04', valor: 15000, esperado: 422, codigo: 'VALOR_NO_MULTIPLO' },
]) {
  test(`${id} generar un código por ${valor} responde ${esperado}`, criterio('CA1'), async ({ request }) => {
    const respuesta = await generar(request, valor);
    expect(respuesta.status()).toBe(esperado);
    const cuerpo = await respuesta.json();
    expect(cuerpo).toMatchObject(esperado === 201 ? { valor } : { codigo });
  });
}

test('CP-05 el retiro aprobado suma su valor al saldo', criterio('CA2'), async ({ request }) => {
  const codigo = await crearCodigo(request, 50000);
  const retiro = await retirar(request, codigo, 50000);
  expect(retiro.status()).toBe(201);
  expect(await saldo(request)).toBe(6050000);
});

test('CP-06 un código usado se rechaza y no mueve el saldo', criterio('CA3'), async ({ request }) => {
  const codigo = await crearCodigo(request, 50000);
  await retirar(request, codigo, 50000);
  const antes = await saldo(request);

  const segundo = await retirar(request, codigo, 50000);
  expect(segundo.status()).toBe(409);
  expect(await segundo.json()).toMatchObject({ codigo: 'CODIGO_USADO' });
  expect(await saldo(request)).toBe(antes);
});

test('CP-07 a los 29:50 el código todavía sirve', criterio('CA4'), async ({ request }) => {
  const codigo = await crearCodigo(request, 50000);
  await request.post('/api/reloj', { data: { avanzarSegundos: 1790 } });
  const retiro = await retirar(request, codigo, 50000);
  expect(retiro.status()).toBe(201);
});

test('CP-08 a los 30:01 el código está vencido', criterio('CA4'), async ({ request }) => {
  const codigo = await crearCodigo(request, 50000);
  await request.post('/api/reloj', { data: { avanzarSegundos: 1801 } });
  const retiro = await retirar(request, codigo, 50000);
  expect(retiro.status()).toBe(410);
  expect(await retiro.json()).toMatchObject({ codigo: 'CODIGO_VENCIDO' });
});

test('CP-09 el tercer intento fallido bloquea el código', criterio('CA5'), async ({ request }) => {
  const codigo = await crearCodigo(request, 50000);
  for (const valor of [10000, 20000, 30000]) {
    const fallido = await retirar(request, codigo, valor);
    expect(fallido.status(), `intento con ${valor}`).toBe(422);
  }
  const correcto = await retirar(request, codigo, 50000);
  expect(correcto.status()).toBe(423);
  expect(await correcto.json()).toMatchObject({ codigo: 'CODIGO_BLOQUEADO' });
});

test('CP-10 con dos intentos fallidos todavía se puede retirar', criterio('CA5'), async ({ request }) => {
  const codigo = await crearCodigo(request, 50000);
  await retirar(request, codigo, 10000);
  await retirar(request, codigo, 20000);
  const correcto = await retirar(request, codigo, 50000);
  expect(correcto.status()).toBe(201);
});

test('CP-11 permite 1.200.000 al día y rechaza lo que sigue', criterio('CA6'), async ({ request }) => {
  for (const vez of [1, 2]) {
    const codigo = await crearCodigo(request, 600000);
    const retiro = await retirar(request, codigo, 600000);
    expect(retiro.status(), `retiro ${vez}`).toBe(201);
  }
  const codigo = await crearCodigo(request, 10000);
  const extra = await retirar(request, codigo, 10000);
  expect(extra.status()).toBe(422);
  expect(await extra.json()).toMatchObject({ codigo: 'LIMITE_DIARIO' });
});

test('CP-12 el límite diario es por celular', criterio('CA6'), async ({ request }) => {
  for (const celular of [CLIENTE, CLIENTE, '3000000002']) {
    const codigo = await crearCodigo(request, 600000, celular);
    const retiro = await retirar(request, codigo, 600000);
    expect(retiro.status(), `retiro de ${celular}`).toBe(201);
  }
});

test('CP-13 la conciliación incluye los retiros y cierra en cero', criterio('CA6'), async ({ request }) => {
  const codigo = await crearCodigo(request, 50000);
  await retirar(request, codigo, 50000);
  const conciliacion = await request.get('/api/conciliacion');
  expect(await conciliacion.json()).toMatchObject({ totalRetiros: 50000, diferencia: 0 });
});
