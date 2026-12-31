leccion: 12
titulo: Acciones y esperas
minutos: 45
objetivo: Actuar y verificar sin pausas fijas, aunque la aplicación tarde.
sintaxis: espera automática, toBeEnabled, toBeDisabled, toBeHidden, toHaveValue, toHaveCount, press, { timeout }
practica: Un pago lento, un botón que se habilita y un proveedor que no responde

## Lograr
Vas a escribir pruebas que esperan lo justo: ni fallan porque el servicio tardó, ni pierden cinco segundos por si acaso.

**En qué situación real sirve.** En tu máquina pasa. En el servidor de integración falla, porque allá todo es más lento. La solución tradicional es agregar una pausa de 5 segundos. Luego otra. Un día la suite dura dos horas y nadie recuerda por qué.

## Ejemplo
El pago tarda casi un segundo. Fíjate en que ninguna línea dice «espera».

```js ejemplo archivo=tests/pago-lento.spec.js
import { test, expect } from '@playwright/test';

test('paga y actualiza el estado', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByLabel('Número de referencia').press('Enter');

  const pagar = page.getByRole('button', { name: 'Pagar' });
  await expect(pagar).toBeEnabled();
  await pagar.click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByRole('status')).toContainText('Pago aprobado', { timeout: 10000 });
  await expect(page.getByTestId('estado')).toHaveText('PAGADO');
  await expect(pagar).toBeDisabled();
  await expect(page.getByRole('dialog')).toBeHidden();
});
```

## Sintaxis
### La espera de las acciones
Qué es: Antes de un `click`, Playwright espera a que el elemento exista, sea único, se vea, esté quieto, reciba el clic y esté habilitado.
Por qué va ahí: Por eso no hay que «esperar a que cargue» antes de oprimir un botón.
Variantes: `fill` espera que el campo se vea, esté habilitado y se pueda editar.
Si falta: Si algo no se cumple, `locator.click: Timeout 5000ms exceeded`, con la razón: `element is not enabled`, por ejemplo.

### La espera de las verificaciones
Qué es: `await expect(localizador)...` repite la comprobación hasta que se cumpla o pasen 5 segundos.
Por qué va ahí: El mensaje de pago tarda en salir. La verificación sigue apenas aparece, sin gastar un segundo de más.
Variantes: Reintentan las que reciben un localizador o `page`. **No** reintentan las que reciben un valor ya leído: `expect(5).toBe(5)`.
Si falta: Sin `await`, la prueba termina antes y suele fallar con `Test ended`.

### `{ timeout: 10000 }`
Qué es: Cambia el tiempo máximo de **esa** verificación, en milisegundos.
Por qué va ahí: Un pago depende de un tercero y puede tardar más que el resto. No obliga a esperar 10 segundos: es el tope.
Variantes: En `toBeVisible({ timeout: 10000 })` es el único dato. En `toContainText('...', { timeout: 10000 })` va de segundo. El valor general está en `playwright.config.js`.
Si falta: Se usa el tope general de 5 segundos.

### `toBeEnabled()` y `toBeDisabled()`
Qué es: Verifican si un elemento se puede usar o está bloqueado.
Por qué va ahí: Un recaudo pagado no debe poderse pagar otra vez.
Variantes: `toBeChecked()` revisa casillas. `not.toBeChecked()`, lo contrario.
Si falta: `click` sobre un botón deshabilitado espera y falla. Para comprobar que *no* se puede, verifica el estado; no intentes el clic.

### `toBeVisible()` y `toBeHidden()`
Qué es: Que se vea, o que no se vea. `toBeHidden` también pasa si el elemento no existe.
Por qué va ahí: Al confirmar, la ventana debe desaparecer.
Variantes: `not.toBeVisible()` equivale a `toBeHidden()`.
Si falta: Cuidado: `toBeHidden` con un localizador mal escrito pasa siempre. Lo que no existe, no se ve.

### `toHaveValue('...')`
Qué es: Verifica lo que hay escrito en un campo.
Por qué va ahí: El valor de un campo no es su texto: `toHaveText` no lo ve.
Variantes: `toHaveValue('')` comprueba que quedó vacío.
Si falta: Con `toHaveText` en un campo, `Received: ""` aunque tenga algo escrito.

### `toHaveCount(3)`
Qué es: Verifica cuántos elementos encuentra el localizador, y reintenta.
Por qué va ahí: Las listas suelen llegar después que la página.
Variantes: `toHaveCount(0)` comprueba que no haya ninguno.
Si falta: `expect(await filas.count()).toBe(3)` cuenta una sola vez, en ese instante, y a veces llega temprano.

### `press('Enter')`
Qué es: Presiona una tecla sobre el elemento.
Por qué va ahí: Muchas personas envían el formulario con <kbd>Enter</kbd>. También hay que probarlo.
Variantes: `press('Tab')`, `press('Control+A')`.
Si falta: Con un nombre inventado, `Unknown key: "Intro"`.

### Por qué evitar `page.waitForTimeout(5000)`
Qué es: Una pausa fija. Se detiene 5 segundos pase lo que pase.
Por qué va ahí: No va. Si la aplicación tarda 1, pierdes 4. Si tarda 6, la prueba falla igual.
Variantes: Sirve un momento mientras investigas. La documentación oficial pide no usarla en pruebas reales.
Si falta: Nada. En su lugar, verifica lo que estabas esperando: el mensaje, el botón, la fila.

## Predice
El mensaje de pago tarda 800 milisegundos en aparecer. ¿Qué pasa?

```js correr
import { test, expect } from '@playwright/test';

test('muestra el pago aprobado', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  expect(await page.getByText('Pago aprobado').isVisible()).toBe(true);
});
```

- [ ] Pasa: Playwright espera el mensaje :: Espera en `expect(localizador)`. Aquí `expect` recibe un `true` o `false` ya leído.
- [x] Falla con `Received: false` :: `isVisible()` responde de inmediato: en ese instante todavía dice «Procesando pago…». Lo correcto es `await expect(...).toBeVisible()`.
- [ ] Falla con `Timeout` :: No hubo tiempo de espera: `isVisible` no espera.
- [ ] Pasa a veces :: En esta pantalla el mensaje siempre tarda. En una más rápida sí pasaría a veces, que es peor.

## Ejercicio 1 | completar | La casilla que habilita
El botón **Recargar** está bloqueado hasta marcar la casilla. Completa la prueba.

```js inicial
import { test, expect } from '@playwright/test';

test('la casilla habilita el botón', async ({ page }) => {
  await page.goto('/recargas');
  const recargar = page.getByRole('button', { name: 'Recargar' });
  const casilla = page.getByLabel('El cliente confirmó el número');

  await expect(recargar).____();
  await casilla.____();
  await expect(casilla).toBeChecked();
  await expect(recargar).____();

  await page.getByLabel('Celular').fill('3000000001');
  await expect(page.getByLabel('Celular')).____('3000000001');
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('la casilla habilita el botón', async ({ page }) => {
  await page.goto('/recargas');
  const recargar = page.getByRole('button', { name: 'Recargar' });
  const casilla = page.getByLabel('El cliente confirmó el número');

  await expect(recargar).toBeDisabled();
  await casilla.check();
  await expect(casilla).toBeChecked();
  await expect(recargar).toBeEnabled();

  await page.getByLabel('Celular').fill('3000000001');
  await expect(page.getByLabel('Celular')).toHaveValue('3000000001');
});
```
```js comprobar
{ mutantes: [M.pantalla('el botón empiece habilitado', (d) => { const b = d.querySelector('#ir'); const c = d.querySelector('#ok'); if (b && c && !c.checked && b.disabled) b.disabled = false; }), M.pantalla('la casilla no habilite el botón', (d) => { const b = d.querySelector('#ir'); if (b && !b.disabled) b.disabled = true; })] }
```
- malo: `toHaveValue('3000000001')` => `toHaveText('3000000001')` :: el campo no tiene texto
- malo: `(recargar).toBeDisabled()` => `(recargar).toBeVisible()` :: no revisa el bloqueo
- malo: `await casilla.check();` => `await casilla.fill('sí');` :: una casilla no se llena
- pista: Primero comprueba que el botón esté bloqueado y al final que no.
- pista: Para un campo se verifica su valor, no su texto.
- pista: `toBeDisabled`, `check`, `toBeEnabled` y `toHaveValue`.
explica: Verificar el estado *antes* de marcar demuestra que la casilla es la que habilita el botón. Si ya empezaba habilitado, la casilla era decoración.

## Ejercicio 2 | corregir | Cinco segundos por si acaso
Esta prueba falla cuando el pago tarda más de lo previsto y pierde tiempo cuando no. Quita las pausas fijas y las lecturas instantáneas. La probaré también con un servicio más lento.

```js inicial
import { test, expect } from '@playwright/test';

test('paga un recaudo', async ({ page }) => {
  await page.goto('/recaudos');
  await page.waitForTimeout(2000);
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await page.waitForTimeout(500);
  expect(await page.getByRole('status').isVisible()).toBe(true);
  const estado = await page.getByTestId('estado').textContent();
  expect(estado).toBe('PAGADO');
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('paga un recaudo', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('status')).toBeVisible();
  await expect(page.getByTestId('estado')).toHaveText('PAGADO');
});
```
```js comprobar
{ prohibe: [[/waitForTimeout/, 'Todavía hay una pausa fija: `waitForTimeout`.']], variantes: [{ nombre: 'El pago tarda 3,5 segundos.', reglas: { demoraPago: 3500, demora: 1500 } }], mutantes: [M.status('el pago falle', 'POST /api/pagos', 500), M.texto('el estado no cambie a PAGADO', '[data-testid=estado]', 'PAGADO', 'PENDIENTE')] }
```
- malo: `await expect(page.getByRole('status')).toBeVisible()` => `expect(await page.getByRole('status').isVisible()).toBe(true)` :: lectura instantánea
- malo: `  await expect(page.getByTestId('estado')).toHaveText('PAGADO');\n` => `` :: deja de revisar el estado
- malo: `  await expect(page.getByRole('status')).toBeVisible();` => `  await page.waitForTimeout(5000);\n  await expect(page.getByRole('status')).toBeVisible();` :: conserva una pausa
- pista: Las pausas se pueden borrar sin más: `fill` y `click` ya esperan.
- pista: Pon el localizador dentro de `expect(...)`, no el resultado de leerlo.
- pista: `await expect(page.getByRole('status')).toBeVisible();` y `await expect(page.getByTestId('estado')).toHaveText('PAGADO');`
explica: Quedó más corta, más rápida y más estable. `textContent()` e `isVisible()` leen una sola vez; `expect(localizador)` insiste.

## Ejercicio 3 | escribir | Cancelar también es una opción
En `/recaudos`, consulta `REF-1001`, oprime **Pagar** y, en la ventana de confirmación (rol `dialog`), oprime **Cancelar**. Verifica que:

- la ventana de confirmación **se vio** y luego **desapareció**;
- el estado sigue en `PENDIENTE`;
- el botón **Pagar** sigue habilitado.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('cancelar no paga el recaudo', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();

  const ventana = page.getByRole('dialog');
  await expect(ventana).toBeVisible();
  await ventana.getByRole('button', { name: 'Cancelar' }).click();

  await expect(ventana).toBeHidden();
  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');
  await expect(page.getByRole('button', { name: 'Pagar' })).toBeEnabled();
});
```
```js comprobar
{ mutantes: [M.pantalla('la ventana no se cierre al cancelar', (d) => { const v = d.defaultView; const x = d.querySelector('[role=dialog]'); if (x) v.__copia = x.cloneNode(true); else if (v.__copia && d.querySelector('#mensaje') && !d.querySelector('#mensaje').innerHTML) d.querySelector('#mensaje').append(v.__copia); }), M.pantalla('cancelar deje el recaudo como PAGADO', (d) => { const v = d.defaultView; const x = d.querySelector('[role=dialog]'); const e = d.querySelector('[data-testid=estado]'); if (x) v.__abrio = true; else if (v.__abrio && e && e.textContent !== 'PAGADO') e.textContent = 'PAGADO'; }), M.pantalla('cancelar bloquee el botón Pagar', (d) => { const v = d.defaultView; const x = d.querySelector('[role=dialog]'); const b = d.querySelector('#pagar'); if (x) v.__abrio = true; else if (v.__abrio && b && !b.disabled) b.disabled = true; })] }
```
- malo: `  await expect(ventana).toBeHidden();\n` => `` :: no revisa que se cierre
- malo: `  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');\n` => `` :: no revisa el estado
- malo: `name: 'Cancelar'` => `name: 'Confirmar'` :: oprime el otro botón
- pista: Guarda la ventana en una constante: la usas para verla, oprimir y confirmar que se fue.
- pista: Para que desaparezca: `toBeHidden()`. Para que siga usable: `toBeEnabled()`.
- pista: `const ventana = page.getByRole('dialog');`
explica: Comprobar que la ventana se vio primero evita la trampa de `toBeHidden`: si nunca hubiera aparecido, también habría pasado.

## Ejercicio 4 | reto | El proveedor que no contesta
`REF-1007` es de un convenio cuyo proveedor no responde. Reglas:

1. Tras unos segundos, la pantalla muestra el error: **El proveedor no respondió. Consulta Movimientos antes de repetir el pago.**
2. El estado del recaudo sigue en `PENDIENTE`.
3. No aparece ningún mensaje de éxito (rol `status`).
4. En `/movimientos` dice **No hay movimientos.**

Escribe la prueba. El error puede tardar hasta **8 segundos**.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('informa que el proveedor no respondió', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1007');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();

  await expect(page.getByRole('alert')).toHaveText(
    'El proveedor no respondió. Consulta Movimientos antes de repetir el pago.',
    { timeout: 10000 },
  );
  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');
  await expect(page.getByRole('status')).toBeHidden();

  await page.goto('/movimientos');
  await expect(page.getByText('No hay movimientos.')).toBeVisible();
});
```
```js comprobar
{ prohibe: [[/waitForTimeout/, 'Sin pausas fijas: dale más tiempo a la verificación.']], variantes: [{ nombre: 'El proveedor tarda 8 segundos.', reglas: { demoraProveedor: 8000 } }], mutantes: [M.cuerpo('el mensaje sea «Error interno»', 'POST /api/pagos', (c, p, r) => { if (r.status === 504) c.mensaje = 'Error interno'; }), M.pantalla('el recaudo quede como PAGADO', (d) => { const e = d.querySelector('[data-testid=estado]'); if (d.querySelector('[role=alert]') && e && e.textContent !== 'PAGADO') e.textContent = 'PAGADO'; }), M.pantalla('además del error aparezca un mensaje de éxito', (d) => { const a = d.querySelector('[role=alert]'); if (a && !d.querySelector('[role=status]')) { const s = d.createElement('p'); s.setAttribute('role', 'status'); s.textContent = 'Pago aprobado'; a.after(s); } }), M.cuerpo('el pago fallido aparezca en movimientos', 'GET /api/transacciones', (c) => [...c, { id: 'TRX-0099', tipo: 'PAGO', valor: 47800, estado: 'APROBADA' }])] }
```
- malo: `,\n    { timeout: 10000 },\n  );` => `,\n  );` :: se rinde a los 5 segundos
- malo: `  await expect(page.getByRole('status')).toBeHidden();\n` => `` :: no revisa el falso éxito
- malo: `  await expect(page.getByText('No hay movimientos.')).toBeVisible();\n` => `` :: no revisa los movimientos
- pista: Dale más tiempo solo a la verificación del error, con `{ timeout: ... }` de segundo dato.
- pista: Revisa la ausencia del éxito **después** de ver el error. Antes, tampoco habría estado.
- pista: `await expect(page.getByRole('alert')).toHaveText('...', { timeout: 10000 });`
explica: Es la prueba que nadie hace a mano porque «toca esperar». El orden importa: primero el error, que es la señal de que terminó, y después las ausencias.

## Computador
1. Abre `lecciones/12-esperas/ejercicio.spec.js` y completa las dos pruebas.
2. Ejecuta con el navegador visible para ver las esperas:

```bash
npx playwright test lecciones/12 --headed
```

3. Comprueba. Esta vez también se ejecutan contra un servicio lento:

```bash
npm run comprobar 12
```

**Resultado esperado:** `2 passed` y `Lección 12: aprobada`.

**Si falla:** `Timeout: 5000ms` en una verificación indica que tardó más que el tope o que nunca apareció. Mira la captura: si el mensaje está ahí, sube el `timeout` de esa línea; si no está, el problema es otro.

## Lider
La prueba revisa que el pago muestre el mensaje de éxito. Pasa siempre. **Siempre.**

```js
import { test, expect } from '@playwright/test';

test('muestra el mensaje de pago', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('status')).toBeVisible;
});
```
lineas: 9
pista: Compara el final de esa línea con las demás. Falta algo muy pequeño.

Faltan los paréntesis. `toBeVisible` sin `()` menciona la verificación, pero no la ejecuta. No hay error ni espera, y todo queda en verde. Dos caracteres separan una prueba de un adorno.

```js
await expect(page.getByRole('status')).toBeVisible();
```

**Regla para revisar:** toda verificación termina en paréntesis, y las de pantalla empiezan con `await`. Haz fallar la prueba una vez a propósito: si no falla, no verifica.

## Resumen
| En vez de | Usa |
|---|---|
| `await page.waitForTimeout(5000)` | `await expect(mensaje).toBeVisible()` |
| `expect(await x.isVisible()).toBe(true)` | `await expect(x).toBeVisible()` |
| `expect(await x.textContent()).toBe('A')` | `await expect(x).toHaveText('A')` |
| `expect(await x.count()).toBe(3)` | `await expect(x).toHaveCount(3)` |

| Verificación | Comprueba |
|---|---|
| `toBeEnabled()` / `toBeDisabled()` | Que se pueda usar o no |
| `toBeHidden()` | Que no se vea o no exista |
| `toBeChecked()` | Casilla marcada |
| `toHaveValue('...')` | Contenido de un campo |
| `{ timeout: 10000 }` | Tope de espera de esa línea |

**Para llevar:** espera hechos, no segundos.
