leccion: 5
titulo: GET y código de respuesta
minutos: 40
objetivo: Consultar un servicio con distintos datos y verificar cómo responde.
sintaxis: const y let, plantillas de texto con ${ }, llamadas con opciones, params, ok, toBeOK
practica: Verificar respuestas 200, 400, 404 y 422 de un servicio de recaudos

## Lograr
Vas a consultar un servicio con distintos datos y a verificar su código de respuesta, incluido el que debe salir mal.

**En qué situación real sirve.** Tienes una colección de Postman con 60 peticiones y cada pase las corres a mano, mirando el código con cara de concentración. Aquí empiezas a delegarle eso al computador, que no parpadea.

| En Postman | En Playwright |
|---|---|
| Variable `{{referencia}}` | `const referencia = '...'` y `${referencia}` |
| Pestaña *Params* | `params: { ... }` |
| `pm.response.to.have.status(200)` | `expect(respuesta.status()).toBe(200)` |

## Ejemplo
La primera prueba arma la ruta con una variable. La segunda envía un parámetro.

```js ejemplo archivo=tests/consulta.spec.js
import { test, expect } from '@playwright/test';

const referencia = 'REF-1001';

test(`consulta el recaudo ${referencia}`, async ({ request }) => {
  const respuesta = await request.get(`/api/recaudos/${referencia}`);
  expect(respuesta.status(), 'código de la consulta').toBe(200);
});

test('calcula la comisión de un pago', async ({ request }) => {
  const respuesta = await request.get('/api/comisiones', {
    params: { valor: 85000 },
    timeout: 2000,
  });
  await expect(respuesta).toBeOK();
});
```

## Sintaxis
### `const`
Qué es: Le pone nombre a un valor. Ese nombre no se puede volver a asignar.
Por qué va ahí: Está fuera de las pruebas porque la referencia se usa en dos lugares: el título y la ruta. Si cambia, cambia una sola vez.
Variantes: Dentro de una prueba solo existe en esa prueba. Arriba del archivo la ven todas.
Si falta: `ReferenceError: referencia is not defined`. Si intentas cambiarla, `TypeError: Assignment to constant variable`.

### `let`
Qué es: También crea un nombre, pero su valor sí puede cambiar.
Por qué va ahí: Se usa cuando el mismo nombre recibe varios valores, como una respuesta que vuelves a pedir.
Variantes: `let respuesta = await request.get('/a');` y después `respuesta = await request.get('/b');`, sin repetir `let`.
Si falta: Con `const` en su lugar, la segunda asignación falla. Regla práctica: empieza con `const` y cambia a `let` solo cuando lo necesites.

### Plantilla de texto: `` `...${valor}` ``
Qué es: Un texto entre acentos graves (`` ` ``) que permite insertar valores con `${ }`.
Por qué va ahí: Arma la ruta: `` `/api/recaudos/${referencia}` `` se convierte en `/api/recaudos/REF-1001`.
Variantes: Unir con `+`: `'/api/recaudos/' + referencia`. Da lo mismo, con más oportunidades de olvidar una comilla.
Si falta: Con comillas normales no hay error: se pide literalmente la ruta `/api/recaudos/${referencia}` y el servicio responde 404. El acento grave está a la izquierda del 1 en teclados en inglés; en teclados latinoamericanos suele salir con <kbd>Alt Gr</kbd> + <kbd>}</kbd>.

### `request.get(ruta, { opciones })`
Qué es: Una llamada con dos datos separados por coma: la ruta y un objeto con opciones.
Por qué va ahí: Lo obligatorio va primero. Lo opcional va entre llaves, con nombre, y en cualquier orden.
Variantes: Opciones frecuentes: `params`, `headers`, `timeout`. En la lección 7 verás `data`.
Si falta: Sin opciones, usa los valores normales. Si las escribes sin llaves, `SyntaxError: Unexpected token`.

### `params: { valor: 85000 }`
Qué es: Los parámetros de la dirección. Playwright los convierte en `?valor=85000`.
Por qué va ahí: Es más legible que pegarlos a mano y maneja tildes y espacios.
Variantes: `'/api/comisiones?valor=85000'` hace lo mismo.
Si falta: El servicio no recibe el valor y responde 400. Si escribes `param`, sin la s, Playwright lo ignora en silencio: de ahí sale una tarde completa.

### `timeout: 2000`
Qué es: Cuánto esperar la respuesta, en milisegundos. Aquí, 2 segundos.
Por qué va ahí: Hace explícito que una consulta de comisión no debería tardar más.
Variantes: Sin él, Playwright espera hasta 30 segundos.
Si falta: Nada, solo más paciencia. Si se cumple: `apiRequestContext.get: Timeout 2000ms exceeded`.

### `status()`, `ok()` y `toBeOK()`
Qué es: `status()` da el código. `ok()` responde `true` si está entre 200 y 299. `toBeOK()` verifica eso mismo directamente sobre la respuesta.
Por qué va ahí: `toBeOK` lleva `await` y recibe la respuesta completa: `await expect(respuesta).toBeOK()`. Si falla, su mensaje incluye lo que contestó el servicio.
Variantes: `expect(respuesta.ok()).toBe(true)` también sirve, pero el error solo dirá `Expected: true, Received: false`. Muy elocuente.
Si falta: Para casos de error usa siempre `status()` con el código exacto.

### `expect(valor, 'nota')`
Qué es: El segundo dato es una nota que aparece en el reporte si la verificación falla.
Por qué va ahí: Cuando hay varias verificaciones parecidas, dice cuál fue.
Variantes: Puede ser una plantilla con el dato: `` `código de ${referencia}` ``.
Si falta: Nada. La prueba funciona igual.

## Predice
Mira bien las comillas de la ruta. ¿Qué pasa?

```js correr
import { test, expect } from '@playwright/test';

const referencia = 'REF-1001';

test('consulta un recaudo', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/${referencia}');
  expect(respuesta.status()).toBe(200);
});
```

- [ ] Pasa: la referencia existe :: La referencia existe, pero no es la que se está pidiendo.
- [ ] Da `SyntaxError` por el `$` :: `$` dentro de un texto normal es un carácter más.
- [x] Falla con `Expected: 200` y `Received: 404` :: Con comillas simples no hay reemplazo. Se consulta una referencia llamada `${referencia}` y, con toda razón, no existe.
- [ ] Da `ReferenceError` :: `referencia` sí está creada. Solo que aquí nadie la usa.

## Ejercicio 1 | completar | La ruta por piezas
Completa la prueba: debe consultar la referencia guardada en la constante y verificar el código 200.

```js inicial
import { test, expect } from '@playwright/test';

____ referencia = 'REF-1002';

test('consulta un recaudo con descuento', async ({ request }) => {
  const respuesta = await request.get(`/api/recaudos/____`);
  expect(respuesta.____()).toBe(200);
});
```
```js solucion
import { test, expect } from '@playwright/test';

const referencia = 'REF-1002';

test('consulta un recaudo con descuento', async ({ request }) => {
  const respuesta = await request.get(`/api/recaudos/${referencia}`);
  expect(respuesta.status()).toBe(200);
});
```
```js comprobar
{ mutantes: [M.status('la referencia REF-1002 responda 404', 'GET /api/recaudos/:id', 404, (p) => p.id === 'REF-1002'), M.status('el servicio responda 500', 'GET /api/recaudos/:id', 500)] }
```
- malo: `${referencia}` => `referencia` :: pide la palabra, no el valor
- malo: `respuesta.status()` => `respuesta.ok()` :: compara true con 200
- malo: `${referencia}` => `{referencia}` :: falta el signo $
- pista: Los tres espacios son: crear un nombre, insertar su valor y leer el código.
- pista: Dentro de los acentos graves, un valor se inserta con `$` y llaves.
- pista: `const`, `${referencia}` y `status`.
explica: `${referencia}` se reemplaza por `REF-1002` antes de hacer la petición. El servicio nunca se entera de que había una variable.

## Ejercicio 2 | corregir | Tres errores de copiar y pegar
La prueba debe consultar `REF-1001` y después `REF-1003`, y verificar que ambas respondan 200. Alguien la armó con pedazos de otras. Ejecuta, lee y corrige.

```js inicial
import { test, expect } from '@playwright/test';

test('consulta dos recaudos', async ({ request }) => {
  const referencia = 'REF-1001';
  let respuesta = await request.get(`/api/recaudos/{referencia}`);
  expect(respuesta.status()).toBe(200);

  referencia = 'REF-1003';
  respuesta = await request.get(`/api/recaudos/${referencia}`);
  expect(respuesta.status).toBe(200);
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('consulta dos recaudos', async ({ request }) => {
  let referencia = 'REF-1001';
  let respuesta = await request.get(`/api/recaudos/${referencia}`);
  expect(respuesta.status()).toBe(200);

  referencia = 'REF-1003';
  respuesta = await request.get(`/api/recaudos/${referencia}`);
  expect(respuesta.status()).toBe(200);
});
```
```js comprobar
{ mutantes: [M.status('la consulta de REF-1001 responda 500', 'GET /api/recaudos/:id', 500, (p) => p.id === 'REF-1001'), M.status('la consulta de REF-1003 responda 404', 'GET /api/recaudos/:id', 404, (p) => p.id === 'REF-1003')] }
```
- malo: `let referencia` => `const referencia` :: reasigna una constante
- malo: `/${referencia}` => `/{referencia}` :: sin el signo $
- malo: `\n  referencia = 'REF-1003';` => `` :: consulta dos veces la misma
- pista: El primer fallo es un 404. ¿Qué ruta se está pidiendo realmente?
- pista: El segundo mensaje habla de una constante. ¿Cuál cambia de valor?
- pista: El último muestra `[Function status]`: mencionaste la función, pero no la ejecutaste. Faltan los paréntesis.
explica: Faltaba `$` en la primera plantilla, `referencia` debía ser `let` porque cambia, y `status` necesitaba `()` para entregar el código. Otra solución válida es crear dos constantes distintas.

## Ejercicio 3 | escribir | Comisión con parámetros
El servicio `/api/comisiones` recibe el parámetro `valor`. Escribe **dos pruebas**:

- con `valor` 500000 responde **200**;
- con `valor` 500, que está por debajo del mínimo, responde **422**.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('calcula la comisión de un valor permitido', async ({ request }) => {
  const respuesta = await request.get('/api/comisiones', { params: { valor: 500000 } });
  expect(respuesta.status()).toBe(200);
});

test('rechaza un valor menor al mínimo', async ({ request }) => {
  const respuesta = await request.get('/api/comisiones', { params: { valor: 500 } });
  expect(respuesta.status()).toBe(422);
});
```
```js comprobar
{ minimo: 2, mutantes: [M.regla('el servicio acepte valores por debajo del mínimo', { minimoPago: 1 }), M.status('el servicio responda 500 a un valor permitido', 'GET /api/comisiones', 500, (p, r) => r.status === 200), M.status('un valor menor al mínimo responda 400', 'GET /api/comisiones', 400, (p, r) => r.status === 422)] }
```
- malo: `params: { valor: 500000 }` => `param: { valor: 500000 }` :: opción mal escrita
- malo: `toBe(422)` => `toBe(400)` :: código equivocado
- malo: `{ params: { valor: 500 } }` => `{ params: { valor: 1000 } }` :: no es menor al mínimo
- pista: Parte de la segunda prueba del ejemplo: ya envía un parámetro.
- pista: Las dos pruebas solo se diferencian en el título, el valor y el código esperado.
- pista: `await request.get('/api/comisiones', { params: { valor: 500 } });`
explica: 400 significa «no entendí lo que enviaste» y 422 «lo entendí, pero no cumple una regla». Verificar solo «que no sea 200» aceptaría cualquiera, incluido un 500.

## Ejercicio 4 | reto | El límite por transacción
Reglas de negocio de `/api/comisiones`:

1. El máximo por transacción es **$ 2.000.000**, incluido.
2. Un peso por encima se rechaza con **422**.
3. Si no llega el parámetro `valor`, responde **400**.
4. Un valor que no es un número, como `abc`, también responde **400**.

Escribe una prueba para cada regla: **cuatro** en total.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

const ruta = '/api/comisiones';

test('acepta el máximo exacto', async ({ request }) => {
  const respuesta = await request.get(ruta, { params: { valor: 2000000 } });
  expect(respuesta.status()).toBe(200);
});

test('rechaza un peso por encima del máximo', async ({ request }) => {
  const respuesta = await request.get(ruta, { params: { valor: 2000001 } });
  expect(respuesta.status()).toBe(422);
});

test('exige el parámetro valor', async ({ request }) => {
  const respuesta = await request.get(ruta);
  expect(respuesta.status()).toBe(400);
});

test('rechaza un valor que no es número', async ({ request }) => {
  const respuesta = await request.get(ruta, { params: { valor: 'abc' } });
  expect(respuesta.status()).toBe(400);
});
```
```js comprobar
{ minimo: 4, mutantes: [M.regla('el máximo quede un peso más abajo', { maximoPago: 1999999 }), M.regla('el máximo quede un peso más arriba', { maximoPago: 2000001 }), M.status('la falta del parámetro responda 200', 'GET /api/comisiones', 200, (p) => p.consulta.valor === undefined), M.status('un texto en lugar de número responda 500', 'GET /api/comisiones', 500, (p) => /[a-z]/i.test(p.consulta.valor || ''))] }
```
- malo: `valor: 2000000 }` => `valor: 1500000 }` :: no prueba el límite exacto
- malo: `valor: 2000001` => `valor: 3000000` :: se aleja del límite
- malo: `valor: 'abc'` => `valor: 0` :: cero sí es un número
- pista: Un límite se prueba justo en el borde y un paso después.
- pista: Para la regla 3, haz la petición sin opciones.
- pista: Valores: `2000000` da 200, `2000001` da 422, sin parámetro da 400 y `'abc'` da 400.
explica: Con 1.500.000 y 3.000.000 las pruebas también quedarían en verde, pero un límite corrido un peso pasaría inadvertido. Los errores viven en los bordes; el centro casi siempre funciona.

## Computador
1. Abre `lecciones/05-get-y-codigo/ejercicio.spec.js` y completa las tres pruebas.
2. Ejecuta:

```bash
npx playwright test lecciones/05
```

3. Comprueba que tus pruebas también detecten errores:

```bash
npm run comprobar 5
```

**Resultado esperado:** `3 passed` y `Lección 5: aprobada`.

**Si falla:** `Received: 404` casi siempre es una ruta mal armada: revisa que uses acentos graves. Para ver qué respondió el servicio, agrega un momento `console.log(await respuesta.text());`, que imprime la respuesta en la terminal. Quítalo al terminar.

## Lider
«Ya cubrí la consulta de recaudos, incluso con una referencia mala». Pasa en verde.

```js
import { test, expect } from '@playwright/test';

test('consulta un recaudo', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-99');
  expect(respuesta).toBeTruthy();
});
```
lineas: 5
pista: ¿Qué tendría que pasar para que `respuesta` no exista?

`toBeTruthy` comprueba que haya *algo*. Y siempre hay algo: un 404 es una respuesta, un 500 también. La referencia ni siquiera existe y la prueba está feliz.

```js
expect(respuesta.status()).toBe(404);
```

**Regla para revisar:** la verificación debe nombrar el resultado esperado, no solo confirmar que hubo respuesta.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `const x = ...` | Nombre que no cambia |
| `let x = ...` | Nombre que sí cambia |
| `` `/api/recaudos/${referencia}` `` | Insertar un valor en un texto |
| `request.get(ruta, { params: { valor: 500 } })` | Enviar parámetros |
| `{ timeout: 2000 }` | Límite de espera en milisegundos |
| `respuesta.status()` | Código exacto |
| `await expect(respuesta).toBeOK()` | Verificar 200 a 299 |
| `expect(valor, 'nota')` | Dejar una nota para el reporte |

**Para llevar:** un 404 esperado es una prueba que pasa. Un 200 inesperado es un defecto.
