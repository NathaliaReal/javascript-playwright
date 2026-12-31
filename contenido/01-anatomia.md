leccion: 1
titulo: Anatomía de una prueba
minutos: 45
objetivo: Leer una prueba completa de Playwright y decir qué hace cada pieza.
sintaxis: import, { }, test, título, async, =>, page, request, await, const, expect, toBe
practica: Escribir dos pruebas: una de API y una de pantalla

## Lograr
Al terminar vas a poder abrir un archivo de pruebas y explicar qué hace cada línea, sin adivinar.

**En qué situación real sirve.** Alguien del equipo dice «eso ya está automatizado» y te manda un enlace. Hoy tienes dos opciones: creerle o preguntarle. Después de esta lección hay una tercera: leer la prueba.

No partes de cero. Una prueba automatizada tiene lo mismo que un caso de prueba:

| En tu caso de prueba | En Playwright |
|---|---|
| Título del caso | El primer texto dentro de `test( )` |
| Pasos | Las líneas con `await` |
| Resultado esperado | Las líneas con `expect` |
| Aprobado o fallido | ✓ o ✗, según se cumplan los `expect` |

## Ejemplo
Este archivo tiene dos pruebas. La primera revisa el servicio, como harías en Postman. La segunda abre una pantalla. Ejecútalo y luego toca cada palabra.

```js ejemplo archivo=tests/primera.spec.js
import { test, expect } from '@playwright/test';

// Prueba de API: el servicio está vivo
test('el servicio responde', async ({ request }) => {
  const respuesta = await request.get('/api/salud');
  expect(respuesta.status()).toBe(200);
});

// Prueba de pantalla: la página abre
test('la página de recaudos abre', async ({ page }) => {
  await page.goto('/recaudos');
  await expect(page).toHaveTitle('Recaudos | Punto Ceiba');
});
```

Léelo en voz alta: «trae `test` y `expect` de Playwright. Prueba *el servicio responde*: pide `/api/salud`, espera la respuesta y verifica que el código sea 200».

## Sintaxis
Cada pieza por separado. Las primeras aparecen abiertas; abre las demás a medida que las necesites.

### El archivo `.spec.js`
Qué es: Un archivo de texto con código JavaScript (`.js`) que contiene pruebas (`.spec`, de *specification*).
Por qué va ahí: Playwright recorre la carpeta de pruebas y solo abre los archivos que terminan en `.spec.js` o `.test.js`.
Variantes: `pago.spec.js`, `pago.test.js`. También `.ts` si el proyecto usa TypeScript, que no se cubre en este curso.
Si falta: Si lo llamas `pago.js`, Playwright no lo ve y responde `Error: No tests found`. La prueba está perfecta; simplemente nadie la corre.

### `import` y `from`
Qué es: `import` trae herramientas que están en otro lugar. `from` dice de dónde: aquí, del paquete `@playwright/test`.
Por qué va ahí: Va en la primera línea porque JavaScript necesita conocer `test` y `expect` antes de usarlos.
Variantes: En proyectos antiguos verás `const { test, expect } = require('@playwright/test');`. Hace lo mismo con otra escritura. En un mismo archivo usa una sola de las dos.
Si falta: `ReferenceError: test is not defined`. Significa: «me hablas de `test` y no sé qué es».

### Las llaves `{ }`
Qué es: Dos signos que siempre van en pareja. Lo que significan depende del lugar.
Por qué va ahí: En `import { test, expect }` encierran los nombres que quieres tomar del paquete. En `({ page })` sacan solo `page` de todo lo que Playwright ofrece. En `=> { ... }` encierran los pasos de la prueba.
Variantes: Más adelante también encerrarán datos, como en un JSON.
Si falta: Si olvidas la última, `SyntaxError: Unexpected token`, casi siempre señalando el final del archivo: JavaScript llegó hasta abajo buscando el cierre.

### `test`
Qué es: La función que declara una prueba. Recibe dos cosas separadas por coma: un título y una función con los pasos.
Por qué va ahí: Cada `test(...)` es un caso independiente. Se aprueba o falla por su cuenta.
Variantes: `test.only(...)` corre solo esa y `test.skip(...)` la salta. Útiles mientras trabajas; peligrosas si se quedan ahí.
Si falta: Los pasos quedan sueltos en el archivo y Playwright no encuentra pruebas.

### El título
Qué es: El texto entre comillas que va después de `test(`.
Por qué va ahí: Es lo que leerás en el reporte cuando falle un viernes en la tarde. Escribe el comportamiento esperado: «rechaza un recaudo vencido».
Variantes: Puede llevar el identificador del caso: `'CP-07 rechaza un recaudo vencido'`.
Si falta: `test` se queja al cargar el archivo. Si repites un título, `duplicate test title`. Si lo llamas «prueba 1», no hay error, solo consecuencias.

### `async`
Qué es: Una marca que va antes de la función y significa «aquí adentro hay esperas».
Por qué va ahí: Pedir algo a un servicio o abrir una página toma tiempo. `async` habilita la palabra `await` dentro de la función.
Variantes: Va siempre pegada a la función: `async ({ page }) => { }`.
Si falta: `SyntaxError` apenas aparece el primer `await`, porque `await` solo se permite dentro de una función `async`.

### La función flecha `=>`
Qué es: Una forma corta de escribir una función. A la izquierda de `=>` va lo que recibe; a la derecha, lo que hace.
Por qué va ahí: `test` necesita que le entregues los pasos empacados, para ejecutarlos cuando le toque el turno a esa prueba.
Variantes: `async function ({ page }) { ... }` es equivalente y más larga.
Si falta: `SyntaxError: Unexpected token`. Ojo con el orden: es `=>`, no `>=`, que significa «mayor o igual».

### `page` y `request`
Qué es: Las dos herramientas que Playwright te entrega ya listas. `page` es una pestaña de navegador. `request` es un cliente de API, sin pantalla.
Por qué va ahí: Van entre llaves en los paréntesis de la función, porque ahí le dices a Playwright qué necesita esta prueba. Si no pides `page`, ni abre el navegador.
Variantes: Puedes pedir las dos: `async ({ page, request }) =>`. Los nombres son fijos; no los inventas tú.
Si falta: Con un nombre equivocado, `Test has unknown parameter "pagina"`. Sin las llaves, `First argument must use the object destructuring pattern`.

### `await`
Qué es: «Espera a que esto termine antes de seguir».
Por qué va ahí: Va delante de todo lo que toma tiempo: `page.goto`, `request.get` y las verificaciones sobre la página.
Variantes: `expect(respuesta.status()).toBe(200)` no lo lleva: compara un número que ya tienes, no hay nada que esperar.
Si falta: Depende. En `request.get`, `TypeError: respuesta.status is not a function`, porque la respuesta aún no llega. En una verificación de pantalla, la prueba termina sin esperar y suele fallar con `Test ended`, aunque la pantalla esté bien.

### `const`
Qué es: Le pone nombre a un valor para usarlo después. Aquí, `respuesta` guarda lo que contestó el servicio.
Por qué va ahí: Primero pides, luego verificas. Entre una línea y otra necesitas dónde guardar la respuesta.
Variantes: `let`, cuando el valor va a cambiar. Lo verás en la lección 5.
Si falta: `ReferenceError: respuesta is not defined`.

### `expect` y las verificaciones como `toBe`
Qué es: `expect(valor)` abre una verificación y lo que sigue dice qué debe cumplir. `toBe(200)` exige que sea exactamente 200.
Por qué va ahí: Es el resultado esperado del caso. Sin `expect`, la prueba solo hace cosas y sale en verde: una visita turística por la aplicación.
Variantes: `toBe` compara un valor. `toHaveTitle` revisa el título de la página y `toHaveURL` su dirección; estas dos van con `await` porque reintentan durante unos segundos.
Si falta: Ningún error, y ese es el problema: pasa aunque todo esté roto.

### Punto, paréntesis, comillas y punto y coma
Qué es: El punto entra a algo para usar lo que tiene adentro: `request.get`. Los paréntesis ejecutan: `status()`. Las comillas encierran texto literal. El punto y coma cierra la instrucción.
Por qué va ahí: `respuesta.status()` se lee «de la respuesta, dame el código». Sin los paréntesis solo mencionas la función, no la usas.
Variantes: Comillas simples `' '` o dobles `" "`: da igual, pero abre y cierra con la misma. El punto y coma es opcional en muchos casos; en el curso va siempre.
Si falta: Sin comilla de cierre, `Unterminated string constant`. Sin paréntesis en `status`, la comparación falla mostrando `Received: [Function status]`.

### Los comentarios `//`
Qué es: Una nota para las personas. JavaScript ignora todo lo que sigue en esa línea.
Por qué va ahí: Explica el porqué de algo que no es obvio.
Variantes: `/* ... */` para varias líneas.
Si falta: Nada. Un comentario que repite el código tampoco hace falta.

## Predice
El servicio está sano y `/api/salud` responde 200. ¿Qué pasa con esta prueba?

```js correr
import { test, expect } from '@playwright/test';

test('el servicio responde', async ({ request }) => {
  const respuesta = await request.get('/api/salud');
});
```

- [ ] Falla, porque no tiene resultado esperado :: Tendría sentido, pero Playwright no lo exige.
- [x] Pasa en verde :: Hizo la petición, nada explotó y nada se verificó. Pasaría igual si el servicio respondiera 500. Ejecútala y mírala con desconfianza.
- [ ] Da error, porque `respuesta` no se usa :: Guardar algo y no usarlo es un descuido, no un error.
- [ ] Queda marcada como saltada :: Solo se saltan las que llevan `skip` o `fixme`.

## Ejercicio 1 | completar | Las cuatro piezas que faltan
Completa los `____` para que la prueba verifique que el servicio responde con código 200.

```js inicial
import { test, ____ } from '@playwright/test';

test('el servicio responde', ____ ({ request }) => {
  const respuesta = ____ request.get('/api/salud');
  expect(respuesta.status()).____(200);
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('el servicio responde', async ({ request }) => {
  const respuesta = await request.get('/api/salud');
  expect(respuesta.status()).toBe(200);
});
```
```js comprobar
{ mutantes: [M.status('el servicio responda 500', 'GET /api/salud', 500), M.status('el servicio responda 503', 'GET /api/salud', 503)] }
```
- malo: `await request` => `request` :: sin await
- malo: `toBe(200)` => `toBe(201)` :: código equivocado
- malo: `  expect(respuesta.status()).toBe(200);\n` => `` :: no verifica nada
- pista: Mira qué palabra se usa en la última línea y no aparece en el `import`.
- pista: Hay un `await` adentro de la función (o debería). ¿Qué necesita la función para permitirlo?
- pista: En orden: `expect`, `async`, `await`, `toBe`.
explica: `expect` se importa junto con `test`. `async` permite usar `await`, y `await` espera la respuesta antes de preguntarle el código.

## Ejercicio 2 | corregir | «En mi máquina abría»
Esta prueba debe abrir `/recargas` y verificar que el título de la página sea exactamente `Recargas | Punto Ceiba`. Tiene tres errores. Ejecútala, lee el mensaje, corrige uno y vuelve a ejecutar.

```js inicial
import { test, expect } from '@playwright/test';

test('abre la página de recargas', async (page) => {
  await page.goto('/recaudos');
  await expect(page).toHaveTitle('Recargas');
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('abre la página de recargas', async ({ page }) => {
  await page.goto('/recargas');
  await expect(page).toHaveTitle('Recargas | Punto Ceiba');
});
```
```js comprobar
{ exige: [[/goto\(\s*['"`][^'"`]*\/recargas/, 'La prueba debe abrir `/recargas`.']], mutantes: [M.titulo('la página de recargas muestre otro título', '/recargas', 'Punto Ceiba'), M.titulo('el título diga solo «Recargas»', '/recargas', 'Recargas')] }
```
- malo: `({ page })` => `(page)` :: sin llaves
- malo: `'/recargas'` => `'/recaudos'` :: abre otra página
- malo: `  await expect(page).toHaveTitle('Recargas | Punto Ceiba');\n` => `` :: sin verificación
- pista: El primer mensaje habla de *object destructuring pattern*. Compara los paréntesis con los del ejemplo.
- pista: ¿Qué dirección abre? Compárala con lo que pide el enunciado.
- pista: `toHaveTitle` con un texto exige el título completo, no una parte.
explica: Las llaves sacan `page` de todo lo que Playwright ofrece. La dirección apuntaba a otra pantalla, y `toHaveTitle` compara el texto completo.

## Ejercicio 3 | escribir | Tu primera prueba completa
Escribe una prueba que consulte la lista de convenios con una petición GET a `/api/convenios` y verifique que responde con código 200.

```js inicial
// Escribe aquí tu prueba, empezando por el import
```
```js solucion
import { test, expect } from '@playwright/test';

test('la lista de convenios responde', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  expect(respuesta.status()).toBe(200);
});
```
```js comprobar
{ mutantes: [M.status('la lista de convenios responda 500', 'GET /api/convenios', 500), M.status('la lista de convenios responda 404', 'GET /api/convenios', 404)] }
```
- malo: `import { test, expect } from '@playwright/test';\n` => `` :: sin import
- malo: `/api/convenios` => `/api/salud` :: consulta otra ruta
- malo: `toBe(200)` => `toBe('200')` :: compara con texto
- pista: Es la misma estructura del ejemplo de API. Cambian el título y la ruta.
- pista: Orden: `import`, `test('título', async ({ request }) => {`, pedir, verificar, `});`.
- pista: Pedir: `const respuesta = await request.get('/api/convenios');`. Verificar: `expect(respuesta.status()).toBe(200);`.
explica: El código de respuesta es un número, por eso `200` va sin comillas. Con comillas sería un texto, y `toBe` no perdona esa diferencia.

## Ejercicio 4 | reto | El camino feliz no viaja solo
Regla de negocio: *si una referencia no existe, el servicio responde 404; y la pantalla de movimientos debe estar disponible para consultar el día.*

Escribe **dos pruebas** en el mismo archivo:

- una consulta `/api/recaudos/REF-9999`, que no existe, y verifica el código **404**;
- otra abre `/movimientos` y verifica que el título sea `Movimientos | Punto Ceiba`.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('responde 404 si la referencia no existe', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-9999');
  expect(respuesta.status()).toBe(404);
});

test('la pantalla de movimientos abre', async ({ page }) => {
  await page.goto('/movimientos');
  await expect(page).toHaveTitle('Movimientos | Punto Ceiba');
});
```
```js comprobar
{ minimo: 2, mutantes: [M.status('una referencia inexistente responda 200', 'GET /api/recaudos/:id', 200, (p, r) => r.status === 404), M.status('una referencia inexistente responda 500', 'GET /api/recaudos/:id', 500, (p, r) => r.status === 404), M.titulo('la pantalla de movimientos muestre otro título', '/movimientos', 'Error')] }
```
- malo: `toBe(404)` => `toBe(200)` :: espera el camino feliz
- malo: `  await expect(page).toHaveTitle('Movimientos | Punto Ceiba');\n` => `` :: la segunda no verifica
- malo: `REF-9999` => `REF-1001` :: usa una referencia que sí existe
- pista: Son dos bloques `test(...)`, uno debajo del otro. El `import` va una sola vez.
- pista: La primera necesita `request` y la segunda necesita `page`.
- pista: Un 404 puede ser el resultado correcto: `expect(respuesta.status()).toBe(404);`.
explica: Una prueba que espera un error y lo recibe está en verde. El color no dice si el servicio respondió bien o mal, sino si se comportó como debía.

## Computador
Si todavía no tienes nada instalado, haz primero la lección 2 y regresa. Si ya tienes el proyecto `practica`:

1. Abre la carpeta `practica` en Visual Studio Code.
2. Abre `lecciones/01-anatomia/ejercicio.spec.js`. Las pruebas empiezan con `test.fixme`: así se marca una prueba pendiente. Cuando empieces, cambia `test.fixme` por `test`.
3. Completa el archivo siguiendo los comentarios.
4. En la terminal, dentro de `practica`, ejecuta:

```bash
npx playwright test lecciones/01
```

5. Comprueba que la prueba también detecta errores:

```bash
npm run comprobar 1
```

**Resultado esperado:** `2 passed` en el primer comando y `Lección 1: aprobada` en el segundo.

**Si falla:** si dice `2 skipped`, dejaste los `test.fixme`. Si dice `No tests found`, revisa que la terminal esté en la carpeta `practica`. Si te atascas, la solución está en `soluciones/01-anatomia`.

## Lider
Una IA generó esta prueba para verificar que el servicio de comisiones responde bien. Pasa en verde.

```js
import { test, expect } from '@playwright/test';

test('el servicio de comisiones responde', async ({ request }) => {
  const respuesta = await request.get('/api/comisiones?valor=50000');
  expect(200).toBe(200);
});
```
lineas: 5
pista: Busca dónde se usa `respuesta` después de guardarla.

La verificación compara 200 con 200. Es una gran noticia para las matemáticas, pero no dice nada del servicio: `respuesta` nunca se usa. Debía ser:

```js
expect(respuesta.status()).toBe(200);
```

**Regla para revisar:** dentro de `expect( )` debe haber algo que venga de la aplicación.

## Resumen
| Pieza | Para qué |
|---|---|
| `import { test, expect } from '@playwright/test';` | Traer las herramientas |
| `test('título', async ({ request }) => { ... });` | Declarar una prueba |
| `{ request }` / `{ page }` | Pedir cliente de API o navegador |
| `await` | Esperar lo que toma tiempo |
| `const respuesta = await request.get('/ruta');` | Pedir y guardar la respuesta |
| `respuesta.status()` | Leer el código de respuesta |
| `await page.goto('/ruta');` | Abrir una página |
| `expect(valor).toBe(esperado);` | Verificar un valor exacto |
| `await expect(page).toHaveTitle('...');` | Verificar el título de la página |

**Para llevar:** una prueba sin `expect` siempre pasa. Por eso no sirve.
