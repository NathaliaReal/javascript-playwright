// Lección 12. Acciones y esperas
// Ejecuta:   npx playwright test lecciones/12
// Comprueba: npm run comprobar 12
import { test, expect } from '@playwright/test';

// Sin waitForTimeout. En /recargas:
// - verifica que «Recargar» empiece deshabilitado;
// - recarga 20000 al 3000000001, operador Red Costa, con la casilla marcada;
// - verifica el mensaje «Recarga exitosa de $ 20.000 al 3000000001».
test.fixme('recarga después de confirmar el número', async ({ page, request }) => {
  await request.post('/api/reinicio');

});

// En /recaudos, paga REF-1007. El proveedor no responde y el error tarda:
// - verifica el mensaje «El proveedor no respondió. Consulta Movimientos antes de repetir el pago.»,
//   con un tope de 10 segundos;
// - verifica que el estado (test id estado) siga en PENDIENTE.
test.fixme('informa que el proveedor no respondió', async ({ page, request }) => {
  await request.post('/api/reinicio');

});
