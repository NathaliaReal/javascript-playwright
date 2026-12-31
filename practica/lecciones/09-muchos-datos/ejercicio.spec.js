// Lección 9. Una prueba, muchos datos
// Ejecuta:   npx playwright test lecciones/09
// Comprueba: npm run comprobar 9
import { test, expect } from '@playwright/test';

// Reglas de comisión:
//   de 1000 a 200000      cobra 1500
//   de 200001 a 1000000   cobra 3000
//   de 1000001 a 2000000  cobra 4500
//
// 1. Completa la tabla con los valores límite de cada franja (son 6 datos).
// 2. Cambia test.fixme por test.
// 3. Consulta /api/comisiones con cada valor y verifica la comisión.
const casos = [
  { valor: 1000, comision: 1500 },
];

for (const { valor, comision } of casos) {
  test.fixme(`cobra ${comision} por ${valor}`, async ({ request }) => {

  });
}
