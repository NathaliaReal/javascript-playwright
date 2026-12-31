// La primera comprobación del proyecto: servicio, paquetes y navegador.
import { test, expect } from '@playwright/test';

test('el servicio de práctica responde', async ({ request }) => {
  const respuesta = await request.get('/api/salud');
  expect(respuesta.status()).toBe(200);
});

test('el navegador abre la página de inicio', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Corresponsal Punto Ceiba');
});
