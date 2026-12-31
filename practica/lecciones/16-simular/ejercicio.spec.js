// Lección 16. Simular un proveedor
// Ejecuta:   npx playwright test lecciones/16
// Comprueba: npm run comprobar 16
import { test, expect } from '@playwright/test';

// La pantalla /movimientos consulta /api/transacciones.
// Simula que responde 500 con el mensaje «Movimientos no disponible.»
// y verifica que la pantalla lo muestre.
test.fixme('avisa que los movimientos no están disponibles', async ({ page }) => {

});

// En /recargas, haz una recarga de 20000 al 3000000001, demorando 2 segundos
// la petición a /api/recargas. Verifica, en orden:
// - que aparezca «Enviando recarga…» y el botón «Recargar» quede deshabilitado;
// - que aparezca «Recarga exitosa de $ 20.000 al 3000000001»;
// - que se haya enviado una sola petición.
test.fixme('una recarga lenta se envía una sola vez', async ({ page, request }) => {
  await request.post('/api/reinicio');

});
