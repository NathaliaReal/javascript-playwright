// Lección 7. POST, encabezados y datos
// Ejecuta:   npx playwright test lecciones/07
// Comprueba: npm run comprobar 7
import { test, expect } from '@playwright/test';

// Completa el encabezado leyendo la variable de entorno TOKEN_COMERCIO.
const headers = { Authorization: '' };
const recarga = { celular: '3000000001', valor: 20000 };

// Reinicia los datos con POST /api/reinicio, haz la recarga en /api/recargas
// y verifica el código 201 y que el estado sea APROBADA.
test.fixme('aprueba una recarga válida', async ({ request }) => {

});

// Reinicia, haz la misma recarga dos veces y verifica que la segunda responda 409
// con el codigo RECARGA_DUPLICADA. Después, con spread, cambia solo el valor a 30000
// y verifica que esa sí se apruebe (201).
test.fixme('rechaza solo la recarga repetida', async ({ request }) => {

});
