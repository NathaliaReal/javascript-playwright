// Lección 10. Grabar un recorrido
// Ejecuta:   npx playwright test lecciones/10
// Comprueba: npm run comprobar 10
import { test, expect } from '@playwright/test';

// Pega aquí lo que grabaste al pagar REF-1001 y límpialo:
// - ruta corta (/recaudos), sin http://localhost
// - sin clics de más
// - al final, verifica que aparezca el mensaje «Pago aprobado»
// La primera línea reinicia los datos, para que el recaudo siempre esté pendiente.
test.fixme('paga un recaudo pendiente', async ({ page, request }) => {
  await request.post('/api/reinicio');

});
