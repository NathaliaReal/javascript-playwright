// Lección 11. Localizadores
// Ejecuta:   npx playwright test lecciones/11
// Comprueba: npm run comprobar 11
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

// En /vitrina, sin usar posiciones (first, last, nth):
// - escribe marta@ejemplo.test en el campo «Correo para el comprobante»;
// - verifica que la tarjeta de «Acueducto Río Claro» contenga «$ 85.000» y «Pendiente»;
// - oprime «Cerrar turno» y verifica que aparezca «Turno cerrado».
test.fixme('cierra el turno desde la vitrina', async ({ page }) => {

});

// Los datos ya están listos. En /movimientos, reversa solo la recarga de $ 7.000
// y verifica que esa fila diga REVERSADA y la de $ 9.000 siga en APROBADA.
test.fixme('reversa solo la recarga de 7.000', async ({ page, request }) => {
  await request.post('/api/reinicio');
  for (const valor of [5000, 7000, 9000]) {
    await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor } });
  }

});
