// Lección 5. GET y código de respuesta
// Ejecuta:   npx playwright test lecciones/05
// Comprueba: npm run comprobar 5
import { test, expect } from '@playwright/test';

// En cada prueba, cambia test.fixme por test cuando empieces.

// Crea una constante con REF-1003 y úsala en la ruta con una plantilla de texto.
// Verifica el código 200.
test.fixme('consulta un recaudo pagado', async ({ request }) => {

});

// Consulta /api/recaudos/REF-0000 y verifica el código 404.
test.fixme('informa que una referencia no existe', async ({ request }) => {

});

// Consulta /api/comisiones con params y un valor un peso por encima de 2000000.
// Verifica el código 422.
test.fixme('rechaza un valor por encima del máximo', async ({ request }) => {

});
