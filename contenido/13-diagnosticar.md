leccion: 13
titulo: Diagnosticar fallos
minutos: 45
objetivo: Averiguar por qué falló una prueba y distinguir defecto, prueba mala y prueba inestable.
sintaxis: Lectura del mensaje, test.step, captura, trace, show-trace, --repeat-each, --debug
practica: Tres fallos distintos y una prueba inestable

## Lograr
Vas a leer un fallo en orden y a responder la única pregunta que importa: ¿se rompió la aplicación, la prueba o el ambiente?

**En qué situación real sirve.** Hay una prueba en rojo y alguien escribe: «vuélvela a correr, a veces pasa». Es la medicina más recetada del gremio. También es como se ignoran los defectos de verdad.

## Ejemplo
La prueba tiene pasos con nombre, para que el reporte se lea como un caso de prueba.

```js ejemplo archivo=tests/pago-pasos.spec.js
import { test, expect } from '@playwright/test';

test('paga un recaudo pendiente', async ({ page }) => {
  await test.step('Consultar la referencia', async () => {
    await page.goto('/recaudos');
    await page.getByLabel('Número de referencia').fill('REF-1001');
    await page.getByRole('button', { name: 'Consultar' }).click();
  });

  await test.step('Pagar y confirmar', async () => {
    await page.getByRole('button', { name: 'Pagar' }).click();
    await page.getByRole('button', { name: 'Confirmar' }).click();
  });

  await test.step('Ver el comprobante', async () => {
    await expect(page.getByRole('status'), 'mensaje de pago').toContainText('Pago aprobado');
  });
});
```

Este es un fallo real de Playwright. La prueba esperaba «Pago exitoso»:

```texto
Error: expect(locator).toContainText(expected) failed

Locator: getByRole('status')
Expected substring: "Pago exitoso"
Received string:    "Pago aprobadoTransacción TRX-0001 · Comisión $ 1.500"
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByRole('status') with timeout 5000ms
  - waiting for getByRole('status')
    9 × locator resolved to <div role="status">…</div>
      - unexpected value "Pago aprobadoTransacción TRX-0001 · Comisión $ 1.500"

> 10 |   await expect(page.getByRole('status')).toContainText('Pago exitoso');
     |                                          ^
```

## Sintaxis
### Primero: la primera línea
Qué es: Dice qué tipo de problema hubo. `expect(...) failed`: algo no fue como se esperaba. `TimeoutError: locator.click`: no se pudo actuar. `SyntaxError` o `ReferenceError`: el código está mal.
Por qué va ahí: Ordena la investigación antes de tocar nada.
Variantes: `net::ERR_CONNECTION_REFUSED` apunta al ambiente: la aplicación no está encendida.
Si falta: Si empiezas por el final del mensaje, terminas leyendo archivos internos de Playwright. Interesante, pero no.

### `Expected` y `Received`
Qué es: Lo que pidió la prueba y lo que llegó.
Por qué va ahí: Compáralos con la **regla de negocio**, no entre sí. En el ejemplo, el pago funcionó: el texto esperado era otro.
Variantes: `element(s) not found` en vez de `Received`: el elemento nunca apareció.
Si falta: Cambiar `Expected` para que coincida con `Received` siempre pone la prueba en verde. A veces también entierra un defecto.

### `Call log`
Qué es: El diario de lo que Playwright intentó: qué buscó, cuántas veces y qué encontró.
Por qué va ahí: `9 × locator resolved to` dice que lo encontró nueve veces, siempre con el texto equivocado. No es un problema de espera.
Variantes: Si solo dice `waiting for...`, nunca lo encontró: sospecha del localizador o de un paso anterior.
Si falta: Sin leerlo, la tentación es subir el tiempo de espera. Aquí no serviría de nada.

### La línea marcada con `>`
Qué es: Dónde se notó el problema.
Por qué va ahí: La causa puede estar antes: si la consulta falló en la línea 6, el botón **Pagar** «no aparece» en la 7.
Variantes: Al hacer clic en `archivo:línea` en la terminal de Visual Studio Code, se abre justo ahí.
Si falta: Revisa siempre la línea anterior a la marcada.

### `test.step('nombre', async () => { })`
Qué es: Agrupa líneas bajo un nombre que aparece en el reporte y en la traza.
Por qué va ahí: El reporte dice «falló en Ver el comprobante» en vez de solo un número de línea.
Variantes: Puede entregar un valor con `return`. Úsalo en pruebas largas; en una de cuatro líneas sobra.
Si falta: Lleva `await` adelante. Sin él, los pasos se mezclan y la prueba termina antes de tiempo.

### La captura de pantalla
Qué es: Una foto del momento del fallo. Este proyecto la toma sola: `screenshot: 'only-on-failure'`.
Por qué va ahí: Responde rápido: ¿había un error visible?, ¿una ventana encima?, ¿la página en blanco?
Variantes: Está en el reporte HTML y en la carpeta `test-results`.
Si falta: Con `screenshot: 'off'` no hay foto, y queda la imaginación.

### La traza: `npx playwright show-trace`
Qué es: Una grabación de toda la prueba: cada paso, cómo se veía la página antes y después, la red y la consola.
Por qué va ahí: Permite ver el fallo de otro computador como si estuvieras ahí. Adiós a «en mi máquina funciona».
Variantes: Se abre también desde el reporte. `--trace on` la graba aunque la prueba pase. Aquí está configurada con `retain-on-failure`.
Si falta: La traza guarda lo que se escribió en pantalla y las respuestas. Con datos reales, trátala como información sensible.

### `--debug`
Qué es: Abre el inspector y ejecuta paso a paso.
Por qué va ahí: Es un comando de terminal: `npx playwright test pago --debug`.
Variantes: El modo `--ui` cumple un papel parecido y es más cómodo para casi todo.
Si falta: Nada. Es para cuando el mensaje y la traza no alcanzan.

### `--repeat-each=20` y las pruebas inestables
Qué es: Repite cada prueba 20 veces. Una prueba **inestable** (*flaky*) pasa y falla sin que nada cambie.
Por qué va ahí: Convierte «a veces falla» en un número: 3 de 20.
Variantes: `retries: 1` reintenta y la marca como `flaky` si pasa al segundo intento. Eso la detecta; no la arregla.
Si falta: Causas frecuentes: pausas fijas, lecturas instantáneas (`count`, `isVisible`), datos compartidos, orden no garantizado y fechas.

## Predice
Este es el resultado de un clic. ¿Cuál es la causa más probable?

```texto
TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Recargar' })
    - locator resolved to <button id="ir" disabled class="principal">Recargar</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
```

- [ ] El localizador está mal escrito :: Lo encontró: `locator resolved to <button ...>`.
- [ ] La página tardó más de 5 segundos en cargar :: El botón ya estaba. Darle más tiempo no lo habilita.
- [x] El botón está deshabilitado: falta un paso antes :: `element is not enabled` lo dice todo. En esta pantalla falta marcar la casilla. También podría ser un defecto, si la casilla ya estaba marcada.
- [ ] Hay varios botones **Recargar** :: Eso sería `strict mode violation`.

## Ejercicio 1 | completar | Las herramientas de la escena
Escribe los comandos que te darán la información. La prueba está en `tests/pantalla/pago.spec.js`, línea 8.

```bash inicial
# 1. Repite 20 veces esa prueba, para medir si es inestable
npx playwright test tests/pantalla/pago.spec.js:8 ____
# 2. Ejecútala grabando la traza aunque pase
npx playwright test tests/pantalla/pago.spec.js:8 ____
# 3. Abre la traza que quedó guardada
npx playwright ____ test-results/pago/trace.zip
```
```bash solucion
# 1. Repite 20 veces esa prueba, para medir si es inestable
npx playwright test tests/pantalla/pago.spec.js:8 --repeat-each=20
# 2. Ejecútala grabando la traza aunque pase
npx playwright test tests/pantalla/pago.spec.js:8 --trace on
# 3. Abre la traza que quedó guardada
npx playwright show-trace test-results/pago/trace.zip
```
```js comprobar
{ comandos(l, A) { if (l.length !== 3) return 'Deben quedar tres comandos, uno por línea.'; if (l.some((x) => x.includes('____'))) return 'Quedan espacios `____` por completar.'; const r = l.map(A.playwright); const e = r.findIndex((x) => x.error); if (e >= 0) return `Comando ${e + 1}: ${r[e].error}`; if (!A.mismas(r[0], [3])) return 'El comando 1 debe correr solo la prueba de la línea 8.'; if (r[0].op.repeatEach !== '20') return 'Al comando 1 le falta repetir 20 veces.'; if (r[0].op.retries) return 'Reintentar no es lo mismo que repetir.'; if (!A.mismas(r[1], [3])) return 'El comando 2 debe correr solo la prueba de la línea 8.'; if (r[1].op.trace !== 'on') return 'El comando 2 debe grabar la traza siempre: `on`.'; if (r[2].orden !== 'show-trace' || !/trace\.zip$/.test(r[2].filtros[0] || '')) return 'El comando 3 debe abrir el archivo `trace.zip`.'; return null; } }
```
- malo: `--repeat-each=20` => `--retries=20` :: reintentar esconde, no mide
- malo: `--trace on` => `--trace off` :: no graba
- malo: `show-trace` => `show-report` :: abre otra cosa
- pista: El comando 1 usa una opción que en inglés dice «repetir cada una».
- pista: Los reintentos se detienen cuando pasa. Aquí quieres las 20, pase o falle.
- pista: `--repeat-each=20`, `--trace on` y `show-trace`.
explica: `--retries=20` buscaría un verde hasta encontrarlo. `--repeat-each=20` te dice cuántas veces de 20 falla, que es el dato que necesitas.

## Ejercicio 2 | corregir | Tres fallos, uno detrás de otro
Regla: *una referencia vencida se consulta, muestra el estado VENCIDO y no se puede pagar.* `REF-1004` está vencida. La aplicación funciona bien; la prueba tiene tres errores. Lee cada mensaje completo antes de cambiar algo.

```js inicial
import { test, expect } from '@playwright/test';

test('un recaudo vencido no se puede pagar', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Numero de referencia').fill('REF-1004');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await expect(page.getByTestId('estado')).toHaveText('Vencido');
  await page.getByRole('button', { name: 'Pagar' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('un recaudo vencido no se puede pagar', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1004');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await expect(page.getByTestId('estado')).toHaveText('VENCIDO');
  await expect(page.getByRole('button', { name: 'Pagar' })).toBeDisabled();
});
```
```js comprobar
{ mutantes: [M.pantalla('el botón Pagar esté habilitado', (d) => { const b = d.querySelector('#pagar'); if (b && b.disabled) b.disabled = false; }), M.cuerpo('el recaudo aparezca PAGADO', 'GET /api/recaudos/:id', (c) => { if (c.estado) c.estado = 'PAGADO'; })] }
```
- malo: `  await expect(page.getByRole('button', { name: 'Pagar' })).toBeDisabled();\n` => `` :: borra lo que fallaba
- malo: `toHaveText('VENCIDO')` => `toBeVisible()` :: afloja la verificación
- malo: `REF-1004` => `REF-1001` :: cambia el dato para que pase
- pista: `waiting for getByLabel(...)` sin más: nunca lo encontró. Compara la etiqueta letra por letra, con tildes.
- pista: En el segundo, `Received` muestra lo que hay. La pantalla usa mayúsculas y la regla también.
- pista: Si no se debe poder pagar, no intentes el clic: verifica que el botón esté deshabilitado con `toBeDisabled()`.
explica: Tres causas distintas: localizador, dato esperado e intención. En el tercero, `element is not enabled` era la aplicación haciendo exactamente lo correcto.

## Ejercicio 3 | escribir | Un caso, paso por paso
Convierte este caso en una prueba con **tres pasos** (`test.step`), usando estos nombres:

1. **Consultar** – abre `/recaudos` y consulta `REF-1002`.
2. **Pagar** – oprime Pagar y Confirmar.
3. **Verificar** – el mensaje de éxito contiene **Pago aprobado** y la comisión (test id `comision`) es `$ 1.500`.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('paga un recaudo y muestra la comisión', async ({ page }) => {
  await test.step('Consultar', async () => {
    await page.goto('/recaudos');
    await page.getByLabel('Número de referencia').fill('REF-1002');
    await page.getByRole('button', { name: 'Consultar' }).click();
  });

  await test.step('Pagar', async () => {
    await page.getByRole('button', { name: 'Pagar' }).click();
    await page.getByRole('button', { name: 'Confirmar' }).click();
  });

  await test.step('Verificar', async () => {
    await expect(page.getByRole('status')).toContainText('Pago aprobado');
    await expect(page.getByTestId('comision')).toHaveText('$ 1.500');
  });
});
```
```js comprobar
{ exige: [[/await\s+test\.step\(\s*['"`]Consultar/, 'Falta el paso `Consultar`, con `await test.step(...)`.'], [/await\s+test\.step\(\s*['"`]Pagar/, 'Falta el paso `Pagar`, con `await test.step(...)`.'], [/await\s+test\.step\(\s*['"`]Verificar/, 'Falta el paso `Verificar`, con `await test.step(...)`.']], mutantes: [M.cuerpo('la comisión llegue en 3000', 'POST /api/pagos', (c) => { c.comision = 3000; }), M.status('el pago falle', 'POST /api/pagos', 500)] }
```
- malo: `await test.step('Pagar'` => `test.step('Pagar'` :: paso sin await
- malo: `    await expect(page.getByTestId('comision')).toHaveText('$ 1.500');\n` => `` :: no revisa la comisión
- malo: `name: 'Confirmar'` => `name: 'Cancelar'` :: no paga
- pista: Cada paso tiene la forma `await test.step('Nombre', async () => { ... });`.
- pista: `page` ya está disponible: lo pide la prueba y los pasos lo usan.
- pista: Dentro de cada paso, las líneas son las mismas de siempre, con su `await`.
explica: En el reporte, si falla la comisión, verás **Consultar ✓, Pagar ✓, Verificar ✗**. Quien lo lea entiende sin abrir el código.

## Ejercicio 4 | reto | Pasa casi siempre
Esta prueba falla 1 de cada 10 veces en el servidor. Reglas que debe cubrir, con los datos que ya prepara:

1. Al filtrar por **Recargas** hay exactamente **2** botones Reversar.
2. Al filtrar por **Pagos** hay exactamente **1**.
3. Al filtrar por **Retiros** dice **No hay movimientos.**

Hazla estable. La correré con un servicio lento y con los movimientos en otro orden.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('filtra los movimientos por tipo', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor: 10000 } });
  await request.post('/api/recargas', { headers, data: { celular: '3000000002', valor: 20000 } });
  await request.post('/api/pagos', { headers, data: { referencia: 'REF-1001', valor: 85000 } });

  await page.goto('/movimientos');
  await page.waitForTimeout(400);
  const botones = page.getByRole('button', { name: 'Reversar' });

  await page.getByLabel('Tipo de movimiento').selectOption('Recargas');
  await page.waitForTimeout(400);
  expect(await botones.count()).toBe(2);

  await page.getByLabel('Tipo de movimiento').selectOption('Pagos');
  await expect(page.getByRole('row').nth(1)).toContainText('PAGO');

  await page.getByLabel('Tipo de movimiento').selectOption('Retiros');
  await page.waitForTimeout(400);
  expect(await page.getByText('No hay movimientos.').isVisible()).toBe(true);
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('filtra los movimientos por tipo', async ({ page, request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor: 10000 } });
  await request.post('/api/recargas', { headers, data: { celular: '3000000002', valor: 20000 } });
  await request.post('/api/pagos', { headers, data: { referencia: 'REF-1001', valor: 85000 } });

  await page.goto('/movimientos');
  const botones = page.getByRole('button', { name: 'Reversar' });
  await expect(botones).toHaveCount(3);

  await page.getByLabel('Tipo de movimiento').selectOption('Recargas');
  await expect(botones).toHaveCount(2);

  await page.getByLabel('Tipo de movimiento').selectOption('Pagos');
  await expect(botones).toHaveCount(1);

  await page.getByLabel('Tipo de movimiento').selectOption('Retiros');
  await expect(page.getByText('No hay movimientos.')).toBeVisible();
});
```
```js comprobar
{ prohibe: [[/waitForTimeout/, 'Todavía hay pausas fijas.']], variantes: [{ nombre: 'El servicio tarda 2,5 segundos en cada consulta.', reglas: { demora: 2500, demoraPago: 2500 } }, { nombre: 'Los movimientos llegan en otro orden.', respuesta: (r, p) => (p.ruta === 'GET /api/transacciones' ? { ...r, cuerpo: [...r.cuerpo].reverse() } : r) }], mutantes: [M.respuesta('el filtro no filtre', 'GET /api/transacciones', (r, p, e) => ({ ...r, cuerpo: e.transacciones.map((t) => ({ ...t })) })), M.respuesta('el filtro de pagos traiga recargas', 'GET /api/transacciones', (r, p, e) => (p.consulta.tipo === 'PAGO' ? { ...r, cuerpo: e.transacciones.filter((t) => t.tipo === 'RECARGA') } : r)), M.respuesta('el filtro de retiros traiga pagos', 'GET /api/transacciones', (r, p, e) => (p.consulta.tipo === 'RETIRO' ? { ...r, cuerpo: e.transacciones.filter((t) => t.tipo === 'PAGO') } : r))] }
```
- malo: `await expect(botones).toHaveCount(2)` => `expect(await botones.count()).toBe(2)` :: cuenta una sola vez
- malo: `  await expect(botones).toHaveCount(1);\n` => `` :: no revisa el filtro de pagos
- malo: `await expect(page.getByText('No hay movimientos.')).toBeVisible()` => `expect(await page.getByText('No hay movimientos.').isVisible()).toBe(true)` :: lectura instantánea
- pista: Busca las causas de la lista: pausas fijas, lecturas instantáneas y posiciones.
- pista: `toHaveCount` reemplaza a `count()` y reintenta mientras la tabla se actualiza.
- pista: `await expect(botones).toHaveCount(2);` en cada filtro, con su cantidad.
explica: El servicio respondía en 300 ms y la pausa era de 400. Funcionaba por cien milisegundos de suerte. Con verificaciones que reintentan, la velocidad del servicio deja de importar.

## Computador
1. En `lecciones/13-diagnosticar/ejercicio.spec.js` hay dos pruebas que **fallan a propósito**. Cambia `test.fixme` por `test` y ejecútalas:

```bash
npx playwright test lecciones/13
```

2. Abre el reporte, entra a la que falló y busca en este orden: mensaje, captura y **Trace**:

```bash
npx playwright show-report
```

3. Corrige las pruebas, no la aplicación. Mide si quedaron estables:

```bash
npx playwright test lecciones/13 --repeat-each=10
```
```bash
npm run comprobar 13
```

**Resultado esperado:** `20 passed` al repetir y `Lección 13: aprobada`.

**Si falla:** si el reporte no abre, revisa que no tengas otro encendido en el puerto 9323. Para abrir una traza sin el reporte, copia el comando `npx playwright show-trace ...` que aparece en la terminal al fallar.

## Lider
«Esta era inestable y ya quedó resuelta. No ha vuelto a fallar».

```js
import { test, expect } from '@playwright/test';

test('muestra el saldo del comercio', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByTestId('saldo')).toHaveText('$ 6.000.000').catch(() => {});
});
```
lineas: 5
pista: ¿Qué se hace con el error cuando la verificación falla?

`.catch(() => {})` atrapa el error y no hace nada con él. La prueba no puede volver a fallar, ni siquiera si el saldo desaparece. Técnicamente, quedó estable.

```js
await expect(page.getByTestId('saldo')).toHaveText('$ 6.000.000');
```

**Regla para revisar:** desconfía de `.catch`, de `try` alrededor de un `expect` y de los reintentos que suben cada mes. Una prueba inestable se arregla o se retira; no se anestesia.

## Resumen
| Lo que ves | Sospecha primero de |
|---|---|
| `Expected` / `Received` distintos | La regla: ¿quién tiene razón? |
| `waiting for ...` y nada más | El localizador o un paso anterior |
| `element is not enabled` | Un paso que falta, o un bloqueo correcto |
| `strict mode violation` | Un localizador ambiguo |
| `ERR_CONNECTION_REFUSED` | El ambiente |
| Pasa y falla sin cambios | Pausas, lecturas instantáneas, datos compartidos |

| Comando | Para qué |
|---|---|
| `npx playwright show-report` | Ver el fallo con captura y traza |
| `npx playwright show-trace ruta/trace.zip` | Abrir una traza |
| `... --repeat-each=20` | Medir la inestabilidad |
| `... --debug` / `--ui` | Avanzar paso a paso |

**Para llevar:** antes de volver a correr, entiende por qué falló. Si pasa sola, tampoco lo arreglaste.
