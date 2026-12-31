leccion: 8
titulo: Listas de respuestas
minutos: 45
objetivo: Buscar, filtrar y verificar datos dentro de una lista.
sintaxis: listas [ ], funciones flecha cortas, find, filter, map, some, every, === y &&
practica: Revisar convenios y movimientos del día

## Lograr
Vas a verificar listas completas sin depender de la posición de los datos ni revisarlas con el dedo en la pantalla.

**En qué situación real sirve.** El reporte de movimientos trae 300 registros. Revisar los primeros tres y firmar es un método muy usado y muy poco recomendable.

## Ejemplo
`/api/convenios` responde una lista de seis convenios, cada uno con `codigo`, `nombre`, `categoria` y `activo`.

```js ejemplo archivo=tests/convenios.spec.js
import { test, expect } from '@playwright/test';

test('la lista de convenios está completa', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  const convenios = await respuesta.json();

  expect(convenios).toHaveLength(6);

  const gas = convenios.find((c) => c.codigo === '503');
  expect(gas.nombre).toBe('Gas Loma Fría');

  const servicios = convenios.filter((c) => c.categoria === 'servicios' && c.activo);
  const codigos = servicios.map((c) => c.codigo);
  expect(codigos).toEqual(['501', '502', '503']);

  expect(convenios.some((c) => c.categoria === 'creditos')).toBe(true);
  expect(convenios.every((c) => c.nombre !== '')).toBe(true);
});
```

## Sintaxis
### Una lista: `[ ]`
Qué es: Varios valores en orden, separados por coma. `convenios[0]` es el primero, porque se cuenta desde 0.
Por qué va ahí: El servicio responde una lista de objetos. Cada uno se lee igual que en la lección 6.
Variantes: `lista.length` da la cantidad. `lista[lista.length - 1]` es el último.
Si falta: Pedir una posición que no existe da `undefined`, no un error. El error llega al leer algo de ahí.

### Función flecha corta: `(c) => c.codigo === '503'`
Qué es: Una función sin llaves ni `return`: lo que está a la derecha de la flecha es el resultado.
Por qué va ahí: `find`, `filter` y las demás la ejecutan una vez por elemento. `c` es el elemento de esa vuelta.
Variantes: El nombre lo eliges tú: `(convenio) => ...`. Con llaves necesitas `return`: `(c) => { return c.activo; }`.
Si falta: Con llaves y sin `return`, la función entrega `undefined` y no encuentra nada. Sin error, por supuesto.

### `===`
Qué es: Pregunta si dos valores son iguales, en contenido y en tipo.
Por qué va ahí: Es la condición de búsqueda. `'503' === 503` es falso: uno es texto y el otro número.
Variantes: `!==` pregunta si son distintos. También `>`, `>=`, `<` y `<=` para números. Existe `==`, que mezcla tipos: evítalo.
Si falta: Con un solo `=` no preguntas, asignas: cambias el dato y la condición resulta casi siempre verdadera.

### `&&` y `||`
Qué es: `&&` es «y»: se cumplen ambas. `||` es «o»: basta una.
Por qué va ahí: Pide convenios de servicios **y** activos.
Variantes: `!` significa «no»: `!c.activo` son los inactivos.
Si falta: Con un solo `&` JavaScript hace otra operación, con números. El resultado puede engañar.

### `find`
Qué es: Entrega **el primer elemento** que cumple la condición.
Por qué va ahí: Buscas uno en particular y no te importa en qué posición venga.
Variantes: `findIndex` entrega su posición.
Si falta: Si ninguno cumple, entrega `undefined`, y luego `Cannot read properties of undefined (reading 'nombre')`. Es una buena noticia mal redactada: el dato no está.

### `filter`
Qué es: Entrega **otra lista** con todos los que cumplen.
Por qué va ahí: Puede haber varios servicios activos.
Variantes: Se encadena: `lista.filter(...).map(...)`.
Si falta: Si ninguno cumple, entrega una lista vacía `[]`. No es `undefined` y no da error.

### `map`
Qué es: Crea otra lista transformando cada elemento. Aquí, de convenios a solo códigos.
Por qué va ahí: Comparar `['501', '502', '503']` es más claro que comparar tres objetos completos.
Variantes: `map((t) => t.valor)` para sacar valores.
Si falta: La lista resultante siempre tiene la misma cantidad de elementos: `map` no filtra.

### `some` y `every`
Qué es: `some` responde `true` si **alguno** cumple. `every`, si cumplen **todos**.
Por qué va ahí: Verifican una condición sobre la lista entera.
Variantes: Entregan `true` o `false`, así que van con `toBe(true)` o `toBe(false)`.
Si falta: Cuidado: `every` con una lista vacía es `true`. Verifica primero la cantidad.

### `toHaveLength` y `toContain`
Qué es: `toHaveLength(6)` verifica la cantidad. `toContain('701')` verifica que la lista incluya ese valor.
Por qué va ahí: Dan un mensaje más útil que comparar `length` con `toBe`.
Variantes: Para buscar un objeto dentro de la lista: `toContainEqual({ ... })`.
Si falta: `toEqual` exige además el mismo orden. Si el orden no es parte del acuerdo, no lo exijas.

## Predice
Todavía no hay movimientos, así que la lista llega vacía. ¿Qué pasa?

```js correr
import { test, expect } from '@playwright/test';

test('todos los movimientos están aprobados', async ({ request }) => {
  const respuesta = await request.get('/api/transacciones');
  const movimientos = await respuesta.json();
  expect(movimientos.every((m) => m.estado === 'APROBADA')).toBe(true);
});
```

- [ ] Falla, porque no hay movimientos :: Sería lo sensato. JavaScript opina distinto.
- [x] Pasa en verde :: Ningún elemento incumple, así que `every` responde `true`. «Todos mis yates están asegurados» también es verdad si no tienes yates.
- [ ] Da `TypeError` por la lista vacía :: `every` acepta listas vacías sin protestar.
- [ ] Queda saltada :: Nadie la marcó con `skip`.

## Ejercicio 1 | completar | Cada función en su lugar
Completa con `find`, `filter`, `map` y `every`.

```js inicial
import { test, expect } from '@playwright/test';

test('revisa los convenios', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  const convenios = await respuesta.json();

  // Uno solo: el del código 701
  const cooperativa = convenios.____((c) => c.codigo === '701');
  expect(cooperativa.nombre).toBe('Cooperativa La Semilla');

  // Todos los de educación
  const educacion = convenios.____((c) => c.categoria === 'educacion');
  expect(educacion).toHaveLength(2);

  // Solo sus nombres
  const nombres = educacion.____((c) => c.nombre);
  expect(nombres).toContain('Colegio Los Guayacanes');

  // Todos tienen un código de 3 caracteres
  expect(convenios.____((c) => c.codigo.length === 3)).toBe(true);
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('revisa los convenios', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  const convenios = await respuesta.json();

  // Uno solo: el del código 701
  const cooperativa = convenios.find((c) => c.codigo === '701');
  expect(cooperativa.nombre).toBe('Cooperativa La Semilla');

  // Todos los de educación
  const educacion = convenios.filter((c) => c.categoria === 'educacion');
  expect(educacion).toHaveLength(2);

  // Solo sus nombres
  const nombres = educacion.map((c) => c.nombre);
  expect(nombres).toContain('Colegio Los Guayacanes');

  // Todos tienen un código de 3 caracteres
  expect(convenios.every((c) => c.codigo.length === 3)).toBe(true);
});
```
```js comprobar
{ variantes: [{ nombre: 'La misma lista en otro orden.', respuesta: (r, p) => (p.ruta === 'GET /api/convenios' ? { ...r, cuerpo: [...r.cuerpo].reverse() } : r) }], mutantes: [M.cuerpo('falte un convenio de educación', 'GET /api/convenios', (c) => c.filter((x) => x.codigo !== '602')), M.cuerpo('un código llegue con 4 caracteres', 'GET /api/convenios', (c) => { c[3].codigo = '6010'; }), M.cuerpo('la cooperativa llegue con otro nombre', 'GET /api/convenios', (c) => { c[5].nombre = 'Otro'; })] }
```
- malo: `convenios.find(` => `convenios.filter(` :: entrega una lista, no un elemento
- malo: `convenios.every(` => `convenios.some(` :: basta con uno
- malo: `educacion.map(` => `educacion.filter(` :: no transforma
- pista: Fíjate en lo que se hace después: `cooperativa.nombre` necesita un solo elemento; `toHaveLength` necesita una lista.
- pista: Para pasar de objetos a nombres hay que transformar, no filtrar.
- pista: En orden: `find`, `filter`, `map`, `every`.
explica: `find` da un elemento, `filter` una lista más corta, `map` una lista igual de larga con otra forma y `every` una respuesta de sí o no.

## Ejercicio 2 | corregir | No encuentra nada, y es mentira
La prueba debe comprobar que hay **un solo** convenio inactivo y que es el `602`. Tiene tres errores: uno en cada línea que busca o compara.

```js inicial
import { test, expect } from '@playwright/test';

test('solo el instituto nocturno está inactivo', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  const convenios = await respuesta.json();

  const inactivos = convenios.filter((c) => { c.activo === false; });
  expect(inactivos).toHaveLength(1);

  const instituto = convenios.find((c) => c.codigo === 602);
  expect(instituto.nombre).toBe('Instituto Nocturno Central');

  const codigos = inactivos.map((c) => c.codigo);
  expect(codigos).toBe(['602']);
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('solo el instituto nocturno está inactivo', async ({ request }) => {
  const respuesta = await request.get('/api/convenios');
  const convenios = await respuesta.json();

  const inactivos = convenios.filter((c) => c.activo === false);
  expect(inactivos).toHaveLength(1);

  const instituto = convenios.find((c) => c.codigo === '602');
  expect(instituto.nombre).toBe('Instituto Nocturno Central');

  const codigos = inactivos.map((c) => c.codigo);
  expect(codigos).toEqual(['602']);
});
```
```js comprobar
{ mutantes: [M.cuerpo('otro convenio también esté inactivo', 'GET /api/convenios', (c) => { c[0].activo = false; }), M.cuerpo('el inactivo sea otro', 'GET /api/convenios', (c) => { c[4].activo = true; c[5].activo = false; }), M.cuerpo('el 602 llegue con otro nombre', 'GET /api/convenios', (c) => { c[4].nombre = 'Otro'; })] }
```
- malo: `(c) => c.activo === false` => `(c) => c.activo = false` :: asigna en vez de comparar
- malo: `=== '602'` => `=== 602` :: compara texto con número
- malo: `expect(codigos).toEqual(['602']);` => `expect(codigos.length).toBe(1);` :: no revisa cuál es
- pista: La primera función tiene llaves. ¿Qué entrega una función con llaves y sin `return`?
- pista: En el servicio, los códigos son textos. `===` distingue `'602'` de `602`.
- pista: Para comparar listas se usa la misma verificación que para objetos: `toEqual`.
explica: Las llaves sin `return` dejaban la lista vacía, el número nunca es igual al texto y `toBe` no compara el contenido de las listas.

## Ejercicio 3 | escribir | Lo que aparece en Movimientos
Escribe una prueba que reinicie los datos, haga **dos recargas** (10000 al `3000000001` y 25000 al `3000000002`) y consulte `/api/transacciones`. Debe verificar que:

- la lista tenga exactamente 2 movimientos;
- los dos estén en estado `APROBADA`;
- los valores sean 10000 y 25000.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('las recargas aparecen en los movimientos', async ({ request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor: 10000 } });
  await request.post('/api/recargas', { headers, data: { celular: '3000000002', valor: 25000 } });

  const respuesta = await request.get('/api/transacciones');
  const movimientos = await respuesta.json();

  expect(movimientos).toHaveLength(2);
  expect(movimientos.every((m) => m.estado === 'APROBADA')).toBe(true);
  expect(movimientos.map((m) => m.valor)).toEqual([10000, 25000]);
});
```
```js comprobar
{ mutantes: [M.cuerpo('un movimiento llegue PENDIENTE', 'GET /api/transacciones', (c) => { if (c[1]) c[1].estado = 'PENDIENTE'; }), M.cuerpo('falte el último movimiento', 'GET /api/transacciones', (c) => c.slice(0, -1)), M.cuerpo('un valor llegue cambiado', 'GET /api/transacciones', (c) => { if (c[0]) c[0].valor = 1000; }), M.cuerpo('un movimiento aparezca repetido', 'GET /api/transacciones', (c) => (c[0] ? [...c, c[0]] : c))] }
```
- malo: `movimientos.every(` => `movimientos.some(` :: basta con uno aprobado
- malo: `  expect(movimientos.map((m) => m.valor)).toEqual([10000, 25000]);\n` => `` :: no revisa los valores
- malo: `  await request.post('/api/reinicio');\n  await request.post('/api/recargas', { headers, data: { celular: '3000000001'` => `  await request.post('/api/reinicio');\n  await request.post('/api/recargas', { data: { celular: '3000000001'` :: primera recarga sin identificación
- pista: Son tres partes: preparar (reinicio y recargas), consultar y verificar.
- pista: Cantidad con `toHaveLength`, estado con `every` y valores con `map`.
- pista: `expect(movimientos.map((m) => m.valor)).toEqual([10000, 25000]);`
explica: Verificar la cantidad primero protege a `every` de la lista vacía. Si el orden no estuviera acordado, podrías usar `toContain` para cada valor.

## Ejercicio 4 | reto | El reverso deja rastro
Reglas:

1. Al reversar una recarga (`POST /api/reversos` con `{ transaccion: id }`, responde 201), el movimiento **no desaparece**: queda en estado `REVERSADA`.
2. Los demás movimientos siguen `APROBADA`.
3. `/api/transacciones?estado=APROBADA` no debe incluir los reversados.

Haz tres recargas de valores distintos, reversa **una** y comprueba las tres reglas.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('el reverso queda registrado', async ({ request }) => {
  await request.post('/api/reinicio');
  const celular = '3000000001';
  await request.post('/api/recargas', { headers, data: { celular, valor: 10000 } });
  const segunda = await request.post('/api/recargas', { headers, data: { celular, valor: 20000 } });
  await request.post('/api/recargas', { headers, data: { celular, valor: 30000 } });

  const { id } = await segunda.json();
  const reverso = await request.post('/api/reversos', { headers, data: { transaccion: id } });
  expect(reverso.status()).toBe(201);

  const todos = await (await request.get('/api/transacciones')).json();
  expect(todos).toHaveLength(3);
  expect(todos.find((m) => m.id === id).estado).toBe('REVERSADA');
  const otros = todos.filter((m) => m.id !== id);
  expect(otros.every((m) => m.estado === 'APROBADA')).toBe(true);

  const consulta = await request.get('/api/transacciones', { params: { estado: 'APROBADA' } });
  const aprobadas = await consulta.json();
  expect(aprobadas.map((m) => m.valor)).toEqual([10000, 30000]);
});
```
```js comprobar
{ mutantes: [M.cuerpo('el movimiento reversado desaparezca', 'GET /api/transacciones', (c) => c.filter((x) => x.estado !== 'REVERSADA')), M.cuerpo('el reversado siga apareciendo como APROBADA', 'GET /api/transacciones', (c) => { c.forEach((x) => { x.estado = 'APROBADA'; }); }), M.cuerpo('el reverso marque también a los demás', 'GET /api/transacciones', (c, p) => { if (!p.consulta.estado && c.some((x) => x.estado === 'REVERSADA')) c.forEach((x) => { x.estado = 'REVERSADA'; }); }), M.respuesta('el filtro por estado no filtre', 'GET /api/transacciones', (r, p, e) => (p.consulta.estado ? { ...r, cuerpo: e.transacciones.map((t) => ({ ...t })) } : r))] }
```
- malo: `  expect(aprobadas.map((m) => m.valor)).toEqual([10000, 30000]);\n` => `` :: no verifica el filtro
- malo: `  expect(otros.every((m) => m.estado === 'APROBADA')).toBe(true);\n` => `` :: no mira los demás
- malo: `m.id !== id` => `m.id === id` :: filtra al revés
- pista: Guarda la respuesta de la recarga que vas a reversar: necesitas su `id`.
- pista: Con `find` ubicas el reversado y con `filter` más `!==` obtienes los demás.
- pista: Para la regla 3: `request.get('/api/transacciones', { params: { estado: 'APROBADA' } })` y verifica que queden solo dos.
explica: `await (await request.get(...)).json()` hace en una línea lo que venías haciendo en dos: espera la respuesta y luego lee el cuerpo. Los paréntesis obligan a resolver primero la petición. Si te enreda, usa dos líneas: nadie cobra por línea.

## Computador
1. Abre `lecciones/08-listas/ejercicio.spec.js` y completa las dos pruebas.
2. Ejecuta y comprueba:

```bash
npx playwright test lecciones/08
```
```bash
npm run comprobar 8
```

3. Para ver una lista como tabla en la terminal, agrega por un momento:

```js
console.table(convenios);
```

**Resultado esperado:** `2 passed` y `Lección 8: aprobada`.

**Si falla:** si el mensaje dice `Expected length: 1` y `Received length: 0`, tu condición no encontró a nadie. Revisa comillas, `===` y si la función tiene llaves sin `return`.

## Lider
La prueba asegura que ninguna recarga quedó en estado de error. Verde desde el primer día.

```js
import { test, expect } from '@playwright/test';

test('ninguna recarga quedó en error', async ({ request }) => {
  const respuesta = await request.get('/api/transacciones?tipo=RECARGAS');
  const recargas = await respuesta.json();
  expect(recargas.every((r) => r.estado !== 'ERROR')).toBe(true);
});
```
lineas: 4, 6
pista: ¿Cuántas recargas trae esa consulta? El tipo correcto es `RECARGA`.

El filtro tiene una S de más, así que la lista llega vacía. Y `every` con una lista vacía es `true`. La prueba nunca ha visto una recarga.

```js
expect(recargas.length).toBeGreaterThan(0);
```

`toBeGreaterThan` comprueba que un número sea mayor que otro. Con esa línea antes del `every`, el error de escritura habría salido el primer día.

**Regla para revisar:** todo `every` y todo recorrido de una lista necesita, antes, una verificación de cantidad.

## Resumen
| Sintaxis | Entrega |
|---|---|
| `lista.find((x) => x.id === 'A')` | El primero que cumple, o `undefined` |
| `lista.filter((x) => x.activo)` | Una lista con los que cumplen |
| `lista.map((x) => x.valor)` | Una lista transformada |
| `lista.some((x) => ...)` | `true` si alguno cumple |
| `lista.every((x) => ...)` | `true` si todos cumplen (o si está vacía) |
| `expect(lista).toHaveLength(3)` | Cantidad exacta |
| `expect(lista).toContain('701')` | Que incluya un valor |
| `expect(lista).toEqual([1, 2])` | Mismo contenido y orden |
| `===`, `!==`, `&&`, `!` | Igual, distinto, y, no |

**Para llevar:** antes de afirmar algo sobre todos, confirma que haya alguno.
