// Lección 4. Ejecutar y leer resultados
// Ejecuta:   npx playwright test lecciones/04 --grep "@humo"
// Comprueba: npm run comprobar 4
//
// 1. Cambia los tres test.fixme por test.
// 2. Ponle la etiqueta @humo a las dos primeras pruebas, no a la tercera.
import { test, expect } from '@playwright/test';

test.fixme('consulta un recaudo pendiente', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1001');
  expect(respuesta.status()).toBe(200);
});

test.fixme('muestra los movimientos', async ({ page }) => {
  await page.goto('/movimientos');
  await expect(page).toHaveTitle('Movimientos | Punto Ceiba');
});

test.fixme('abre el detalle de retiros', async ({ page }) => {
  await page.goto('/retiros');
  await expect(page).toHaveTitle('Retiros | Punto Ceiba');
});
