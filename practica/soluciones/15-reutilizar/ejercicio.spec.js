// Lección 15. Solución
import { test, expect } from '@playwright/test';
import { PaginaRetiros } from './paginas/retiros.js';
import { crearCodigo } from './ayudas/codigos.js';

test('entrega el efectivo con un código válido', async ({ page, request }) => {
  await request.post('/api/reinicio');
  const codigo = await crearCodigo(request, { valor: 50000 });

  const retiros = new PaginaRetiros(page);
  await retiros.abrir();
  await retiros.retirar(codigo, 50000);
  await expect(retiros.exito).toHaveText('Entrega $ 50.000 al cliente');
});

test('rechaza un código que ya se usó', async ({ page, request }) => {
  await request.post('/api/reinicio');
  const codigo = await crearCodigo(request);

  const retiros = new PaginaRetiros(page);
  await retiros.abrir();
  await retiros.retirar(codigo, 20000);
  await expect(retiros.exito).toBeVisible();
  await retiros.retirar(codigo, 20000);
  await expect(retiros.error).toHaveText('Este código ya se usó.');
});
