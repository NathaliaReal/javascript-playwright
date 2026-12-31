// Lección 8. Listas de respuestas
// Ejecuta:   npx playwright test lecciones/08
// Comprueba: npm run comprobar 8
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

// Consulta /api/convenios y verifica:
// - que haya exactamente 3 convenios de la categoría servicios;
// - que todos los de servicios estén activos;
// - que el 602 esté inactivo.
test.fixme('los convenios de servicios están activos', async ({ request }) => {

});

// Reinicia los datos, haz una recarga de 15000 y un pago de REF-1001 por 85000.
// Consulta /api/transacciones?tipo=RECARGA y verifica que traiga
// un solo movimiento, de 15000.
test.fixme('el filtro por tipo trae solo recargas', async ({ request }) => {

});
