leccion: 16
titulo: Simular un proveedor
minutos: 45
objetivo: Comprobar qué hace la pantalla cuando el proveedor falla, tarda o desaparece.
sintaxis: page.route, patrones **/, route.fulfill, route.abort, route.continue, contar peticiones
practica: Un 504, una red caída y un pago lento

## Lograr
Vas a provocar a voluntad los errores que en el ambiente de pruebas nunca aparecen cuando los necesitas.

**En qué situación real sirve.** Para probar «el proveedor no responde» hay dos caminos: escribirle a alguien para que apague su servicio un momentico, o interceptar la petición. El segundo no requiere acta.

## Ejemplo
El servicio de pagos funciona bien. La prueba intercepta la petición de **la pantalla** y le responde un 504 inventado.

```js ejemplo archivo=tests/proveedor.spec.js
import { test, expect } from '@playwright/test';

test('avisa que el proveedor no respondió', async ({ page }) => {
  await page.route('**/api/pagos', async (route) => {
    await route.fulfill({
      status: 504,
      json: { codigo: 'PROVEEDOR_SIN_RESPUESTA', mensaje: 'El proveedor no respondió.' },
    });
  });

  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByRole('alert')).toHaveText('El proveedor no respondió.');
  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');
});
```

En este curso, además, la pantalla y el servicio son simulados. En tu computador `page.route` intercepta peticiones reales del navegador.

## Sintaxis
### `page.route(patrón, función)`
Qué es: Intercepta las peticiones de la página que coincidan con el patrón y se las entrega a tu función.
Por qué va ahí: Se escribe **antes** de la acción que dispara la petición. Lo que ya salió no se puede interceptar.
Variantes: `page.unroute(patrón)` deja de interceptar. `{ times: 1 }`, como tercer dato, intercepta una sola vez.
Si falta: La petición llega al servicio verdadero. Solo afecta lo que pide **la pantalla**: las llamadas con `request` no pasan por aquí.

### `'**/api/pagos'`
Qué es: Un patrón de dirección. `**` significa «lo que sea antes»: el servidor y el puerto.
Por qué va ahí: Sirve en cualquier ambiente, sin escribir la dirección completa.
Variantes: `'**/api/recaudos/*'` acepta cualquier referencia: `*` es un solo tramo. También acepta un patrón entre barras: `/recaudos/`.
Si falta: Si no coincide, no hay error: simplemente no intercepta nada. Es el primer sospechoso cuando «el mock no funciona».

### `route`
Qué es: La petición detenida. Tu función decide qué hacer con ella.
Por qué va ahí: Es lo que recibe la función flecha. `route.request()` dice qué se pidió: `route.request().method()`, por ejemplo.
Variantes: Debes terminarla con `fulfill`, `abort` o `continue`.
Si falta: Si no haces ninguna de las tres, la petición queda colgada y la pantalla se queda esperando.

### `route.fulfill({ status, json })`
Qué es: Responde tú, sin llegar al servicio.
Por qué va ahí: `status` es el código y `json` el cuerpo. Deben tener la misma forma que la respuesta real.
Variantes: `body` para texto, `headers` para encabezados.
Si falta: Sin `status`, responde 200. Un error simulado con 200 no simula nada.

### `route.abort()`
Qué es: Corta la petición, como si no hubiera red.
Por qué va ahí: No es lo mismo que un 500: aquí no llega ninguna respuesta.
Variantes: `route.abort('timedout')` indica el tipo de fallo.
Si falta: Muchas pantallas manejan bien un 500 y se quedan en blanco sin red. Vale la pena mirar las dos.

### `route.continue()`
Qué es: Deja seguir la petición hacia el servicio verdadero.
Por qué va ahí: Sirve para demorarla, contarla o modificar solo algunas.
Variantes: Con una espera antes, simulas lentitud: `await new Promise((seguir) => setTimeout(seguir, 3000));`. Es una pausa de 3 segundos **en la red**, no en la prueba.
Si falta: La petición no llega nunca.

### Contar peticiones
Qué es: Una variable `let envios = 0` que aumenta en cada intercepción: `envios += 1` significa «súmale 1».
Por qué va ahí: Responde si un doble clic envió uno o dos pagos.
Variantes: Guardar los datos enviados: `route.request().postDataJSON()`.
Si falta: Verías un solo mensaje en pantalla y dos cobros en el extracto.

### Qué demuestra y qué no
Qué es: Simular prueba **la pantalla**: cómo reacciona ante cierta respuesta.
Por qué va ahí: No prueba que el servicio responda así de verdad. Si el proveedor cambia su formato, tu simulación sigue igual de contenta.
Variantes: Combínala con pruebas de API contra el servicio real y con algunas de punta a punta.
Si falta: Una suite entera simulada prueba tu imaginación.

## Predice
La prueba intercepta los pagos **después** de confirmar. ¿Qué mensaje aparece?

```js
await page.getByRole('button', { name: 'Confirmar' }).click();
await page.route('**/api/pagos', async (route) => {
  await route.fulfill({ status: 504, json: { mensaje: 'El proveedor no respondió.' } });
});
await expect(page.getByRole('alert')).toBeVisible();
```

- [ ] El error simulado :: La petición ya iba en camino cuando se puso la trampa.
- [x] «Pago aprobado», y la verificación falla :: El pago salió hacia el servicio real y se aprobó. La intercepción llegó tarde y se quedó esperando un segundo pago.
- [ ] Ninguno: la página queda en blanco :: La petición siguió su camino normal.
- [ ] Error: `route` va antes de `goto` :: Puede ir después de `goto`. Lo importante es que vaya antes de la petición.

## Ejercicio 1 | completar | Un 500 a pedido
Completa la prueba: la consulta del recaudo debe fallar con 500 y la pantalla debe mostrar el mensaje.

```js inicial
import { test, expect } from '@playwright/test';

test('muestra el error de la consulta', async ({ page }) => {
  await page.____('**/api/recaudos/*', async (route) => {
    await route.____({
      ____: 500,
      json: { codigo: 'ERROR_INTERNO', mensaje: 'Intenta de nuevo en unos minutos.' },
    });
  });

  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();

  await expect(page.getByRole('____')).toHaveText('Intenta de nuevo en unos minutos.');
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('muestra el error de la consulta', async ({ page }) => {
  await page.route('**/api/recaudos/*', async (route) => {
    await route.fulfill({
      status: 500,
      json: { codigo: 'ERROR_INTERNO', mensaje: 'Intenta de nuevo en unos minutos.' },
    });
  });

  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();

  await expect(page.getByRole('alert')).toHaveText('Intenta de nuevo en unos minutos.');
});
```
```js comprobar
{ mutantes: [M.quitar('la pantalla no muestre el error', '[role=alert]'), M.pantalla('la pantalla muestre un texto genérico', (d) => d.querySelectorAll('[role=alert]').forEach((x) => { if (x.textContent !== 'Error') x.textContent = 'Error'; }))] }
```
- malo: `'**/api/recaudos/*'` => `'/api/recaudo/*'` :: patrón que no coincide
- malo: `route.fulfill` => `route.continue` :: deja pasar la petición
- malo: `mensaje: 'Intenta` => `message: 'Intenta` :: no tiene la forma de la respuesta real
- pista: Primero se intercepta y después se responde: son dos verbos distintos.
- pista: Los errores de esta pantalla usan el rol `alert`.
- pista: `route`, `fulfill`, `status` y `alert`.
explica: El servicio está sano y la prueba nunca lo toca. Lo que se comprueba es que la pantalla muestre el mensaje que recibe.

## Ejercicio 2 | corregir | El mock que no mockeaba
La prueba quiere simular un proveedor caído y ver el aviso. Hoy el pago se aprueba de verdad. Tiene tres errores: el momento, el patrón y el código.

```js inicial
import { test, expect } from '@playwright/test';

test('avisa cuando el proveedor falla', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await page.route('/pagos', async (route) => {
    await route.fulfill({ json: { mensaje: 'Proveedor en mantenimiento.' } });
  });

  await expect(page.getByRole('alert')).toHaveText('Proveedor en mantenimiento.');
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('avisa cuando el proveedor falla', async ({ page }) => {
  await page.route('**/api/pagos', async (route) => {
    await route.fulfill({ status: 503, json: { mensaje: 'Proveedor en mantenimiento.' } });
  });

  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByRole('alert')).toHaveText('Proveedor en mantenimiento.');
});
```
```js comprobar
{ mutantes: [M.quitar('la pantalla no muestre el aviso', '[role=alert]'), M.pantalla('la pantalla celebre un pago fallido', (d) => d.querySelectorAll('[role=alert]').forEach((x) => { x.setAttribute('role', 'status'); x.textContent = 'Pago aprobado'; }))] }
```
- malo: `'**/api/pagos'` => `'/pagos'` :: patrón que no coincide
- malo: `await page.route('**/api/pagos'` => `await page.route('**/api/recaudos/*'` :: intercepta la consulta
- malo: `await expect(page.getByRole('alert')).toHaveText('Proveedor en mantenimiento.')` => `await expect(page.getByRole('status')).toBeHidden()` :: pasa antes de que haya respuesta
- pista: ¿En qué momento sale la petición del pago? La intercepción debe existir antes.
- pista: El patrón necesita aceptar lo que va delante de `/api/pagos`.
- pista: Sin `status`, la respuesta simulada es 200. Usa un código de error, como 503.
explica: Un mock que no intercepta falla en silencio. Una buena costumbre: verifica algo que **solo** pueda aparecer si la simulación funcionó, como un mensaje propio.

## Ejercicio 3 | escribir | Sin red
Simula que se cae la red al confirmar el pago de `REF-1001`. Verifica que:

- aparezca el error **Sin conexión con el servicio. No repitas la operación: revisa primero Movimientos.**
- el estado siga en `PENDIENTE`.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('informa que se perdió la conexión', async ({ page }) => {
  await page.route('**/api/pagos', async (route) => {
    await route.abort();
  });

  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByRole('alert')).toHaveText('Sin conexión con el servicio. No repitas la operación: revisa primero Movimientos.');
  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');
});
```
```js comprobar
{ mutantes: [M.pantalla('el mensaje invite a repetir el pago', (d) => d.querySelectorAll('[role=alert]').forEach((x) => { if (x.textContent !== 'Error. Intenta otra vez.') x.textContent = 'Error. Intenta otra vez.'; })), M.pantalla('el recaudo quede como PAGADO', (d) => { const e = d.querySelector('[data-testid=estado]'); if (d.querySelector('[role=alert]') && e && e.textContent !== 'PAGADO') e.textContent = 'PAGADO'; })] }
```
- malo: `route.abort()` => `route.continue()` :: la red sigue viva
- malo: `getByRole('alert')).toHaveText('Sin conexión con el servicio. No repitas la operación: revisa primero Movimientos.')` => `getByRole('alert')).toBeVisible()` :: acepta cualquier error
- malo: `  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');\n` => `` :: no revisa el estado
- pista: Cortar la red no es responder un error: se usa otro método de `route`.
- pista: `route.abort()` dentro de `page.route('**/api/pagos', ...)`.
- pista: El resto es el recorrido de pago de siempre y dos verificaciones al final.
explica: Sin red no se sabe si el pago se hizo. Por eso el mensaje pide revisar Movimientos y no «intentar de nuevo», que es la forma amable de pedir un pago doble.

## Ejercicio 4 | reto | Tres segundos de tentación
Cuando un pago tarda, la persona vuelve a oprimir el botón. Reglas:

1. Mientras se procesa, la pantalla muestra **Procesando pago…**
2. Durante ese tiempo el botón **Pagar** queda deshabilitado.
3. Al terminar aparece **Pago aprobado**.
4. En total se envía **un solo** pago.

Demora la petición 3 segundos, déjala seguir y cuenta cuántas salieron.

```js inicial
import { test, expect } from '@playwright/test';

test('un pago lento se envía una sola vez', async ({ page }) => {
  let envios = 0;

});
```
```js solucion
import { test, expect } from '@playwright/test';

test('un pago lento se envía una sola vez', async ({ page }) => {
  let envios = 0;
  await page.route('**/api/pagos', async (route) => {
    envios += 1;
    await new Promise((seguir) => setTimeout(seguir, 3000));
    await route.continue();
  });

  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByText('Procesando pago…')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Pagar' })).toBeDisabled();
  await expect(page.getByRole('status')).toContainText('Pago aprobado');
  expect(envios).toBe(1);
});
```
```js comprobar
{ exige: [[/setTimeout/, 'Demora la petición con `setTimeout` dentro de `page.route`.']], prohibe: [[/waitForTimeout/, 'La demora va en la red, dentro de `page.route`, no en la prueba.']], mutantes: [M.pantalla('no aparezca «Procesando pago…»', (d) => d.querySelectorAll('#mensaje p').forEach((x) => { if (/Procesando/.test(x.textContent)) x.remove(); })), M.pantalla('el botón Pagar siga habilitado durante el pago', (d) => { const b = d.querySelector('#pagar'); if (b && b.disabled && /Procesando/.test(d.body.textContent)) b.disabled = false; }), M.status('el pago termine rechazado', 'POST /api/pagos', 500), M.pantalla('la pantalla envíe el pago dos veces', (d) => { const v = d.defaultView; const s = d.querySelector('#si'); if (s && !s.__doble) { s.__doble = true; s.addEventListener('click', () => { if (!v.__repitio) { v.__repitio = true; s.dispatchEvent(new v.Event('click')); } }); } })] }
```
- malo: `  await expect(page.getByRole('button', { name: 'Pagar' })).toBeDisabled();\n` => `` :: no revisa el bloqueo
- malo: `  expect(envios).toBe(1);\n` => `` :: no cuenta los envíos
- malo: `    await route.continue();\n` => `` :: la petición queda colgada
- pista: Dentro de `page.route`: cuenta, espera y deja continuar. En ese orden.
- pista: Las verificaciones van en el orden en que ocurren: procesando, bloqueado, aprobado y, al final, el conteo.
- pista: `await new Promise((seguir) => setTimeout(seguir, 3000));` y después `await route.continue();`.
explica: `expect(envios).toBe(1)` va al final porque compara un número en ese instante: no reintenta. Si se verifica antes de la aprobación, un segundo envío podría llegar después.

## Computador
1. Abre `lecciones/16-simular/ejercicio.spec.js` y completa las dos pruebas.
2. Ejecuta y comprueba:

```bash
npx playwright test lecciones/16
```
```bash
npm run comprobar 16
```

3. En el reporte, abre la traza de una prueba con `--trace on` y busca la pestaña **Network**: verás tu respuesta inventada.

```bash
npx playwright test lecciones/16 --trace on
```

**Resultado esperado:** `2 passed` y `Lección 16: aprobada`.

**Si falla:** si el pago se aprueba y no debía, la intercepción no coincidió. Pon `console.log(route.request().url());` dentro de `page.route`: si no imprime nada, el patrón está mal o llegó tarde.

## Lider
Prueba de punta a punta del saldo, según su autor.

```js
import { test, expect } from '@playwright/test';

test('el pago descuenta el saldo del comercio', async ({ page }) => {
  await page.route('**/api/comercio', async (route) => {
    await route.fulfill({ json: { saldo: 5915000 } });
  });
  await page.goto('/');
  await expect(page.getByTestId('saldo')).toHaveText('$ 5.915.000');
});
```
lineas: 5
pista: ¿Quién calculó ese saldo? ¿Dónde está el pago?

La prueba inventa el saldo y después comprueba que aparezca el saldo que inventó. No hay ningún pago. Demuestra que la pantalla pone puntos de miles, que está muy bien, pero no es lo que dice el título.

Para esa regla hay que pagar de verdad (por API, por ejemplo) y consultar el saldo sin simularlo.

**Regla para revisar:** si el dato verificado es el mismo que se simuló, la prueba no llega al sistema.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `await page.route('**/api/pagos', fn)` | Interceptar, antes de la acción |
| `route.fulfill({ status: 504, json: { } })` | Responder algo inventado |
| `route.abort()` | Cortar la red |
| `route.continue()` | Dejar seguir la petición |
| `await new Promise((s) => setTimeout(s, 3000))` | Demorar la red |
| `envios += 1` | Contar peticiones |

| Prueba con simulación | Prueba con servicio real |
|---|---|
| Cómo reacciona la pantalla | Si las reglas se cumplen |
| Errores difíciles de provocar | Que las piezas encajen |

**Para llevar:** simula lo que no controlas, nunca lo que estás probando.
