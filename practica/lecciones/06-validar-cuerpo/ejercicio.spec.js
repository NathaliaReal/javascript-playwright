// Lección 6. Validar el cuerpo
// Ejecuta:   npx playwright test lecciones/06
// Comprueba: npm run comprobar 6
import { test, expect } from '@playwright/test';

// Consulta REF-1005. Lee el cuerpo y verifica:
// - el nombre del convenio: Cooperativa La Semilla
// - el valor: 2000000, y el descuento: 0
// Usa desestructuración al menos una vez.
test.fixme('el recaudo de la cooperativa trae sus datos', async ({ request }) => {

});

// Consulta REF-1004 y verifica que cliente.contacto sea null
// y que la respuesta no incluya el campo documento.
test.fixme('un recaudo sin contacto no expone datos de más', async ({ request }) => {

});
