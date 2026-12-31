// Lección 18. Qué automatizar y qué no
// Ejecuta:   npx playwright test lecciones/18
// Comprueba: npm run comprobar 18
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

// Primero toma las decisiones en casos.js. Después, escribe aquí una prueba
// por cada caso marcado con automatizar: true, con su id en el título.
// Datos: REF-1001 vale 85000 · REF-1006 vale 2000001 · REF-1004 está vencido (valor 61000).
test.fixme('CP-01 aprueba el pago, cobra la comisión y descuenta el saldo', {
  annotation: { type: 'criterio', description: 'CA1' },
}, async ({ request }) => {
  await request.post('/api/reinicio');

});
