leccion: 6
titulo: Validar el cuerpo
minutos: 45
objetivo: Leer una respuesta JSON y verificar sus datos, incluidos los que faltan.
sintaxis: json(), objetos anidados, desestructuración, ?., null, undefined, 0 y '', toEqual, toMatchObject
practica: Verificar un recaudo completo y sus campos opcionales

## Lograr
Vas a verificar lo que trae la respuesta por dentro, y a distinguir «no hay dato», «el dato es cero» y «el dato no llegó».

**En qué situación real sirve.** El servicio responde 200, el tablero está en verde y el comprobante dice «Cliente: undefined». El código de respuesta era correcto. Todo lo demás, no tanto.

## Ejemplo
Un recaudo trae datos dentro de datos. Esta es la respuesta de `/api/recaudos/REF-1001`:

```json
{
  "referencia": "REF-1001",
  "convenio": { "codigo": "501", "nombre": "Acueducto Río Claro" },
  "cliente": { "nombre": "Marta Rincón", "contacto": { "correo": "marta@ejemplo.test" } },
  "valor": 85000,
  "descuento": 0,
  "observacion": "",
  "estado": "PENDIENTE",
  "vencimiento": "2030-05-15"
}
```

```js ejemplo archivo=tests/cuerpo.spec.js
import { test, expect } from '@playwright/test';

test('el recaudo trae los datos para cobrar', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1001');
  expect(respuesta.status()).toBe(200);

  const recaudo = await respuesta.json();
  expect(recaudo.convenio.nombre).toBe('Acueducto Río Claro');

  const { valor, estado, descuento } = recaudo;
  expect(valor).toBe(85000);
  expect(estado).toBe('PENDIENTE');
  expect(descuento).toBe(0);
});

test('un cliente puede no tener contacto', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1002');
  const recaudo = await respuesta.json();

  expect(recaudo.cliente.contacto).toBeNull();
  expect(recaudo.cliente.contacto?.correo).toBeUndefined();
});
```

## Sintaxis
### `await respuesta.json()`
Qué es: Lee el cuerpo de la respuesta y lo convierte en un objeto de JavaScript.
Por qué va ahí: Lleva `await` porque leer el cuerpo también toma tiempo. Se guarda en una constante para consultarlo varias veces.
Variantes: `await respuesta.text()` entrega el texto tal como llegó. Útil si no es JSON.
Si falta: Sin `await`, los campos valen `undefined`. Si el cuerpo no es JSON, `SyntaxError: Unexpected token '<'`: seguramente llegó una página de error en HTML.

### Objetos anidados: `recaudo.convenio.nombre`
Qué es: Cada punto entra un nivel: del recaudo, el convenio; del convenio, el nombre.
Por qué va ahí: Sigue la misma forma del JSON. Léelo de izquierda a derecha.
Variantes: `recaudo['convenio']` hace lo mismo. Es necesario cuando el nombre tiene guiones o espacios.
Si falta: Un nombre mal escrito no da error: entrega `undefined`. Pero pedirle algo a `undefined` sí: `TypeError: Cannot read properties of undefined (reading 'nombre')`.

### Desestructuración: `const { valor, estado } = recaudo`
Qué es: Saca varios campos del objeto y crea una constante con cada uno.
Por qué va ahí: Evita repetir `recaudo.` en cada línea. Son las mismas llaves de `({ request })`: también ahí sacabas una pieza de un objeto.
Variantes: Con otro nombre: `const { valor: total } = recaudo`. Anidada: `const { convenio: { nombre } } = recaudo`.
Si falta: Sin llaves, `const valor = recaudo` guarda el objeto completo. Si el campo no existe, queda en `undefined`.

### `?.`
Qué es: «Sigue solo si lo anterior existe». Si es `null` o `undefined`, entrega `undefined` en vez de fallar.
Por qué va ahí: `contacto` puede ser `null`. Con un punto normal, leer `.correo` daría error.
Variantes: Se puede encadenar: `recaudo.cliente?.contacto?.correo`.
Si falta: `TypeError: Cannot read properties of null (reading 'correo')`. No lo pongas en todas partes: si un dato es obligatorio, quieres enterarte de que falta.

### `null`, `undefined`, `0` y `''`
Qué es: Cuatro formas distintas de que «no haya nada». `null`: vacío a propósito. `undefined`: el campo no llegó. `0`: un número. `''`: un texto sin letras.
Por qué va ahí: Para el negocio no son lo mismo. Descuento `0` es «no tiene descuento»; descuento `undefined` es «el servicio no lo dijo».
Variantes: `toBeNull()`, `toBeUndefined()`, `toBe(0)` y `toBe('')`.
Si falta: `toBeFalsy()` acepta las cuatro. Cómodo, y justo por eso no distingue un descuento en cero de un campo perdido.

### `toEqual`
Qué es: Compara el contenido completo de un objeto o una lista.
Por qué va ahí: `toBe` sirve para números, textos, `true` y `false`. Con objetos pregunta si son *el mismo objeto*, no si se parecen.
Variantes: `toStrictEqual` también distingue un campo ausente de uno en `undefined`.
Si falta: Con `toBe`: `serializes to the same string`. Traducción: «se ven iguales, pero no son el mismo».

### `toMatchObject`
Qué es: Comprueba solo los campos que escribes. Los demás se ignoran.
Por qué va ahí: Sirve cuando la respuesta trae datos que no te interesan o que cambian, como la fecha.
Variantes: `expect(recaudo).toMatchObject({ estado: 'PENDIENTE', convenio: { codigo: '501' } })`.
Si falta: Con `toEqual`, cualquier campo nuevo del servicio rompe la prueba. A veces es justo lo que quieres; decide a propósito.

### `not`
Qué es: Invierte la verificación: `expect(valor).not.toBe(0)`.
Por qué va ahí: Va entre `expect(...)` y la verificación.
Variantes: Funciona con todas: `not.toBeNull()`, `not.toEqual(...)`.
Si falta: Nada. Úsalo poco: «no es 0» acepta casi cualquier cosa.

## Predice
En `REF-1001` el campo `descuento` vale `0`. ¿Qué pasa?

```js correr
import { test, expect } from '@playwright/test';

test('el recaudo informa el descuento', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1001');
  const { descuento } = await respuesta.json();
  expect(descuento).toBeTruthy();
});
```

- [ ] Pasa: el campo llegó :: Llegó, pero `toBeTruthy` no pregunta eso.
- [x] Falla con `Received: 0` :: Para JavaScript, `0`, `''`, `null` y `undefined` cuentan como falso. El servicio está bien; la prueba preguntó mal. Lo correcto es `toBe(0)`.
- [ ] Da `TypeError` por la desestructuración :: Sacar un campo que vale 0 funciona perfectamente.
- [ ] Pasa, pero con advertencia :: Playwright aprueba o falla. Las advertencias las pones tú.

## Ejercicio 1 | completar | Entrar al objeto
Completa la prueba para verificar el nombre del convenio, el valor y el estado de `REF-1003`.

```js inicial
import { test, expect } from '@playwright/test';

test('consulta un recaudo pagado', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1003');
  const recaudo = await respuesta.____();

  expect(recaudo.____.nombre).toBe('Colegio Los Guayacanes');

  const { valor, ____ } = recaudo;
  expect(valor).toBe(320000);
  expect(estado).toBe('PAGADO');
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('consulta un recaudo pagado', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1003');
  const recaudo = await respuesta.json();

  expect(recaudo.convenio.nombre).toBe('Colegio Los Guayacanes');

  const { valor, estado } = recaudo;
  expect(valor).toBe(320000);
  expect(estado).toBe('PAGADO');
});
```
```js comprobar
{ mutantes: [M.cuerpo('el convenio llegue con otro nombre', 'GET /api/recaudos/:id', (c) => { if (c.convenio) c.convenio.nombre = 'Otro convenio'; }), M.cuerpo('el valor llegue como texto', 'GET /api/recaudos/:id', (c) => { c.valor = String(c.valor); }), M.cuerpo('el estado llegue como PENDIENTE', 'GET /api/recaudos/:id', (c) => { c.estado = 'PENDIENTE'; })] }
```
- malo: `respuesta.json()` => `respuesta.text()` :: es texto, no objeto
- malo: `recaudo.convenio.nombre` => `recaudo.cliente.nombre` :: otro nombre
- malo: `toBe(320000)` => `toBe('320000')` :: compara con texto
- pista: El primer espacio convierte el cuerpo en un objeto.
- pista: Mira el JSON del ejemplo: ¿en qué campo está el nombre del convenio?
- pista: `json`, `convenio` y `estado`.
explica: Los nombres dentro de `const { }` deben ser idénticos a los del JSON. Si escribes `Estado`, obtienes `undefined` y ningún aviso.

## Ejercicio 2 | corregir | El contacto que no estaba
La prueba revisa `REF-1002`: un recaudo de $ 142.500, con descuento de 5000 y **sin contacto** (`null`). Tiene tres errores.

```js inicial
import { test, expect } from '@playwright/test';

test('consulta un recaudo sin contacto', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1002');
  const recaudo = await respuesta.json();

  expect(recaudo.cliente.contacto.correo).toBeUndefined();
  expect(recaudo.convenio).toBe({ codigo: '502', nombre: 'Energía del Valle Alto' });

  const { valor, Descuento } = recaudo;
  expect(valor - Descuento).toBe(137500);
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('consulta un recaudo sin contacto', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1002');
  const recaudo = await respuesta.json();

  expect(recaudo.cliente.contacto).toBeNull();
  expect(recaudo.convenio).toEqual({ codigo: '502', nombre: 'Energía del Valle Alto' });

  const { valor, descuento } = recaudo;
  expect(valor - descuento).toBe(137500);
});
```
```js comprobar
{ mutantes: [M.cuerpo('el contacto llegue con datos de otra persona', 'GET /api/recaudos/:id', (c) => { if (c.cliente) c.cliente.contacto = { correo: 'otra@ejemplo.test' }; }), M.cuerpo('el convenio llegue con otro código', 'GET /api/recaudos/:id', (c) => { if (c.convenio) c.convenio.codigo = '999'; }), M.cuerpo('el descuento llegue en cero', 'GET /api/recaudos/:id', (c) => { c.descuento = 0; })] }
```
- malo: `toEqual(` => `toBe(` :: toBe con un objeto
- malo: `const { valor, descuento } = recaudo;\n  expect(valor - descuento).toBe(137500);` => `const { valor } = recaudo;\n  expect(valor).toBe(142500);` :: deja de revisar el descuento
- malo: `recaudo.cliente.contacto).toBeNull` => `recaudo.contacto).toBeNull` :: el campo no está ahí
- pista: El primer mensaje es `Cannot read properties of null`. ¿Qué está valiendo `null`?
- pista: Para comparar el contenido de un objeto se usa otra verificación, no `toBe`.
- pista: `NaN` significa «no es un número»: algo de la resta es `undefined`. JavaScript distingue mayúsculas.
explica: `contacto` es `null`, así que se verifica directo o con `?.`. Los objetos se comparan con `toEqual`. Y `Descuento` no es `descuento`.

## Ejercicio 3 | escribir | Las cuentas de la comisión
Escribe una prueba que consulte `/api/comisiones` con `valor` 85000 y verifique el **cuerpo completo**:

- `valor`: 85000
- `comision`: 1500
- `total`: 86500

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('calcula la comisión de 85.000', async ({ request }) => {
  const respuesta = await request.get('/api/comisiones', { params: { valor: 85000 } });
  expect(respuesta.status()).toBe(200);
  expect(await respuesta.json()).toEqual({ valor: 85000, comision: 1500, total: 86500 });
});
```
```js comprobar
{ mutantes: [M.cuerpo('la comisión llegue en 3000', 'GET /api/comisiones', (c) => { c.comision = 3000; }), M.cuerpo('el total no sume la comisión', 'GET /api/comisiones', (c) => { c.total = c.valor; }), M.cuerpo('el valor llegue cambiado', 'GET /api/comisiones', (c) => { c.valor = 1; }), M.cuerpo('el total llegue como texto', 'GET /api/comisiones', (c) => { c.total = String(c.total); })] }
```
- malo: `, total: 86500 }` => ` }` :: falta un campo en toEqual
- malo: `expect(await respuesta.json()).toEqual({ valor: 85000, comision: 1500, total: 86500 });` => `expect(respuesta.ok()).toBe(true);` :: solo mira que respondió
- malo: `toEqual({ valor: 85000, comision: 1500, total: 86500 })` => `toMatchObject({ comision: 1500 })` :: no revisa el total
- pista: Primero la petición con `params`, después leer el cuerpo y al final comparar.
- pista: Puedes comparar todo de una vez con `toEqual({ ... })` o campo por campo con `toBe`.
- pista: `expect(await respuesta.json()).toEqual({ valor: 85000, comision: 1500, total: 86500 });`
explica: Escribe los números esperados a mano. Si calculas `valor + comision` con los datos de la respuesta, solo compruebas que el servicio está de acuerdo consigo mismo.

## Ejercicio 4 | reto | Vacío, cero, nulo o perdido
Acuerdo entre negocio y desarrollo sobre `/api/recaudos/:referencia`:

1. Sin descuento, `descuento` llega en **0**, no en `null`.
2. Sin observación, `observacion` llega como **texto vacío**.
3. Sin datos de contacto, `cliente.contacto` llega en **null**. El campo no puede faltar.
4. Por protección de datos, la respuesta **nunca** incluye el campo `documento`.

`REF-1001` no tiene descuento ni observación, pero sí contacto. `REF-1002` no tiene contacto. Escribe las pruebas que hagan cumplir las cuatro reglas.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('informa que no hay descuento ni observación', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1001');
  const { descuento, observacion, documento } = await respuesta.json();
  expect(descuento).toBe(0);
  expect(observacion).toBe('');
  expect(documento).toBeUndefined();
});

test('informa que no hay contacto', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1002');
  const { cliente } = await respuesta.json();
  expect(cliente.contacto).toBeNull();
});
```
```js comprobar
{ mutantes: [M.cuerpo('el descuento llegue en null', 'GET /api/recaudos/:id', (c) => { if (c.descuento === 0) c.descuento = null; }), M.cuerpo('la observación desaparezca', 'GET /api/recaudos/:id', (c) => { delete c.observacion; }), M.cuerpo('el campo contacto no llegue', 'GET /api/recaudos/:id', (c) => { if (c.cliente && c.cliente.contacto === null) delete c.cliente.contacto; }), M.cuerpo('la respuesta incluya el documento del cliente', 'GET /api/recaudos/:id', (c) => { c.documento = '0000000'; })] }
```
- malo: `expect(descuento).toBe(0)` => `expect(descuento).toBeFalsy()` :: acepta null
- malo: `expect(cliente.contacto).toBeNull()` => `expect(cliente.contacto?.correo).toBeUndefined()` :: no distingue null de ausente
- malo: `  expect(documento).toBeUndefined();\n` => `` :: no cuida los datos personales
- pista: Son cuatro reglas y cada una necesita su verificación exacta. `toBeFalsy` es demasiado amable.
- pista: Un campo que no debe llegar vale `undefined` cuando intentas leerlo.
- pista: `toBe(0)`, `toBe('')`, `toBeNull()` y `toBeUndefined()`, en ese orden.
explica: Las cuatro verificaciones parecen decir lo mismo y ninguna reemplaza a otra. La regla 4 además cubre lo que casi nadie prueba: lo que *no* debería estar.

## Computador
1. Abre `lecciones/06-validar-cuerpo/ejercicio.spec.js` y completa las dos pruebas.
2. Para conocer una respuesta nueva, imprímela mientras escribes:

```js
console.log(await respuesta.json());
```

3. Ejecuta y comprueba:

```bash
npx playwright test lecciones/06
```
```bash
npm run comprobar 6
```

**Resultado esperado:** `2 passed` y `Lección 6: aprobada`.

**Si falla:** `Received: undefined` indica que el campo no existe con ese nombre. Compáralo con lo impreso, letra por letra. Quita el `console.log` al final: los reportes no necesitan leer tus apuntes.

## Lider
Prueba generada para «validar que todo cliente tenga correo de contacto». Está en verde, incluso con `REF-1002`.

```js
import { test, expect } from '@playwright/test';

test('el cliente tiene correo de contacto', async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1002');
  const recaudo = await respuesta.json();
  expect(recaudo.cliente?.contacto?.correo).not.toBe('');
});
```
lineas: 6
pista: ¿Cuánto vale esa expresión cuando `contacto` es `null`? ¿Es distinto de un texto vacío?

`REF-1002` no tiene contacto, así que la expresión vale `undefined`. Y `undefined` no es `''`: aprobada. Los `?.` esconden el dato que falta y el `not` acepta cualquier otra cosa.

```js
expect(recaudo.cliente.contacto.correo).toContain('@');
```

`toContain` comprueba que un texto contenga otro. Así la prueba falla cuando el contacto no existe, que era la idea.

**Regla para revisar:** `?.` junto a `not` casi siempre esconde un «no sé qué llegó».

## Resumen
| Sintaxis | Para qué |
|---|---|
| `const cuerpo = await respuesta.json()` | Leer el JSON |
| `cuerpo.convenio.nombre` | Entrar por niveles |
| `const { valor, estado } = cuerpo` | Sacar varios campos |
| `cuerpo.cliente.contacto?.correo` | Seguir solo si existe |
| `toBe(0)`, `toBe('')` | Cero o texto vacío exactos |
| `toBeNull()` / `toBeUndefined()` | Vacío a propósito / no llegó |
| `toEqual({ ... })` | Contenido completo |
| `toMatchObject({ ... })` | Solo los campos que escribes |
| `expect(x).not.toBe(y)` | Lo contrario. Con moderación |

**Para llevar:** el código 200 dice que hubo respuesta. El cuerpo dice si era la correcta.
