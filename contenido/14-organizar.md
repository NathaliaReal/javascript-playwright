leccion: 14
titulo: Organizar y no depender
minutos: 45
objetivo: Agrupar pruebas, escribir la preparación en un solo lugar y lograr que cada una funcione sola.
sintaxis: test.describe, test.beforeEach, test.afterEach, etiquetas de grupo, test.skip con motivo
practica: Suite de reversos y límite diario

## Lograr
Vas a organizar una suite donde cada prueba prepara lo suyo, corre en cualquier orden y no le hereda problemas a la siguiente.

**En qué situación real sirve.** La prueba 14 falla. La corres sola y pasa. La corres con las otras y falla. Resulta que la 3 paga el recaudo que la 14 necesita. Nadie lo escribió, pero todos lo sabían, menos la persona que está de turno.

## Ejemplo
Tres piezas: un grupo, una preparación que corre antes de **cada** prueba y dos pruebas que no saben nada la una de la otra.

```js ejemplo archivo=tests/reversos.spec.js
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test.describe('Reversos', { tag: '@reversos' }, () => {
  test.beforeEach(async ({ request }) => {
    await request.post('/api/reinicio');
    const data = { referencia: 'REF-1001', valor: 85000 };
    const pago = await request.post('/api/pagos', { headers, data });
    expect(pago.status(), 'pago de preparación').toBe(201);
  });

  test('devuelve el saldo al comercio', async ({ request }) => {
    const reverso = await request.post('/api/reversos', { headers, data: { transaccion: 'TRX-0001' } });
    const { saldoComercio } = await reverso.json();
    expect(saldoComercio).toBe(6000000);
  });

  test('deja el recaudo pendiente otra vez', async ({ request }) => {
    await request.post('/api/reversos', { headers, data: { transaccion: 'TRX-0001' } });
    const consulta = await request.get('/api/recaudos/REF-1001');
    const { estado } = await consulta.json();
    expect(estado).toBe('PENDIENTE');
  });
});
```

## Sintaxis
### `test.describe('nombre', () => { })`
Qué es: Agrupa pruebas relacionadas. El nombre aparece antes de cada título en el reporte: `Reversos › devuelve el saldo`.
Por qué va ahí: Envuelve las pruebas y su preparación. La función **no** lleva `async`: solo declara.
Variantes: Se puede poner un grupo dentro de otro. Más de dos niveles y ya necesitas un mapa.
Si falta: Las pruebas funcionan igual, pero la preparación aplica a todo el archivo.

### `test.beforeEach(async ({ request }) => { })`
Qué es: Corre antes de **cada** prueba del grupo, siempre desde cero.
Por qué va ahí: Las dos pruebas necesitan un pago hecho. Se escribe una vez y se ejecuta dos.
Variantes: Fuera de `describe`, aplica a todo el archivo. Puede pedir `page`, `request` o ambas.
Si falta: Si falla la preparación, la prueba aparece fallida aunque no haya empezado. Por eso conviene verificar ahí adentro que los datos quedaron listos.

### `test.afterEach(...)`
Qué es: Corre después de cada prueba, haya pasado o no.
Por qué va ahí: Sirve para limpiar lo que se creó: cerrar una sesión, borrar un registro.
Variantes: Limpiar **antes** suele ser más seguro. Si el computador se apaga a la mitad, `afterEach` no corre y la próxima ejecución recibe el desorden.
Si falta: Nada, si cada prueba empieza preparando sus datos.

### `test.beforeAll(...)`
Qué es: Corre una sola vez, antes de todas.
Por qué va ahí: No está en el ejemplo, a propósito: lo que prepara lo comparten todas las pruebas.
Variantes: Útil para algo costoso que nadie modifica, como leer un catálogo.
Si falta: Si la primera prueba cambia esos datos, las demás reciben la versión usada. No admite `page`.

### Etiqueta de grupo: `{ tag: '@reversos' }`
Qué es: La misma etiqueta de la lección 4, puesta en `describe`. Aplica a todas las pruebas de adentro.
Por qué va ahí: Va entre el nombre y la función.
Variantes: Cada prueba puede sumar la suya: `{ tag: '@humo' }`. Se filtran con `--grep @reversos`.
Si falta: Toca etiquetar una por una y siempre se escapa alguna.

### Pruebas independientes
Qué es: Cada prueba pasa sola, con las demás y en cualquier orden.
Por qué va ahí: Playwright puede correr archivos en paralelo, en varios procesos (*workers*). El orden entre archivos no está garantizado.
Variantes: Si comparten un mismo servicio con un solo saldo, usa `workers: 1` o datos distintos para cada una. Este proyecto usa `workers: 1`.
Si falta: La prueba que falla no es la culpable, y buscas el error en el lugar equivocado.

### `test.skip(condición, 'motivo')`
Qué es: Dentro de una prueba, la salta si se cumple la condición y deja el motivo en el reporte.
Por qué va ahí: Un caso que no aplica en cierto ambiente se declara, no se borra.
Variantes: `test.fixme` marca algo por arreglar. `test.describe.skip` salta un grupo.
Si falta: Un `skip` sin motivo ni fecha es un entierro sin lápida.

## Predice
Un archivo tiene estas dos pruebas y ninguna preparación. ¿Qué pasa si corres **solo** la segunda, con `--grep`?

```js
test('paga el recaudo', async ({ request }) => {
  const data = { referencia: 'REF-1001', valor: 85000 };
  const pago = await request.post('/api/pagos', { headers, data });
  expect(pago.status()).toBe(201);
});

test('el recaudo aparece pagado', async ({ request }) => {
  const consulta = await request.get('/api/recaudos/REF-1001');
  const { estado } = await consulta.json();
  expect(estado).toBe('PAGADO');
});
```

- [ ] Pasa: Playwright corre primero la que hace falta :: Playwright no sabe que existe una relación. Nadie se la contó.
- [x] Falla: `Received: "PENDIENTE"` :: Depende de lo que dejó la primera. Juntas pasan; separadas, no. Y si la primera falla, fallan las dos por una sola causa.
- [ ] Queda saltada :: Solo se salta lo que está marcado para saltarse.
- [ ] Da error por datos repetidos :: No alcanza a repetir nada.

## Ejercicio 1 | completar | La preparación va aparte
Completa la suite. Cada prueba necesita los datos reiniciados.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000001', valor: 20000 };

test.____('Recargas', { tag: '@recargas' }, () => {
  test.____(async ({ request }) => {
    await request.post('/api/____');
  });

  test('aprueba una recarga', async ({ request }) => {
    const respuesta = await request.post('/api/recargas', { headers, data: recarga });
    expect(respuesta.status()).toBe(201);
  });

  test('descuenta la recarga del saldo', async ({ request }) => {
    const respuesta = await request.post('/api/recargas', { headers, data: recarga });
    const { saldoComercio } = await respuesta.json();
    expect(saldoComercio).toBe(5980000);
  });
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000001', valor: 20000 };

test.describe('Recargas', { tag: '@recargas' }, () => {
  test.beforeEach(async ({ request }) => {
    await request.post('/api/reinicio');
  });

  test('aprueba una recarga', async ({ request }) => {
    const respuesta = await request.post('/api/recargas', { headers, data: recarga });
    expect(respuesta.status()).toBe(201);
  });

  test('descuenta la recarga del saldo', async ({ request }) => {
    const respuesta = await request.post('/api/recargas', { headers, data: recarga });
    const { saldoComercio } = await respuesta.json();
    expect(saldoComercio).toBe(5980000);
  });
});
```
```js comprobar
{ minimo: 2, independientes: true, mutantes: [M.status('la recarga responda 500', 'POST /api/recargas', 500), M.cuerpo('el saldo no cambie', 'POST /api/recargas', (c) => { c.saldoComercio = 6000000; })] }
```
- malo: `test.beforeEach` => `test.beforeAll` :: prepara una sola vez
- malo: `/api/reinicio` => `/api/comercio` :: no reinicia nada
- malo: `    await request.post('/api/reinicio');\n` => `` :: preparación vacía
- pista: La primera palabra agrupa. La segunda significa «antes de cada una».
- pista: La ruta que devuelve los datos al inicio la usas desde la lección 7.
- pista: `describe`, `beforeEach` y `reinicio`.
explica: Con `beforeAll`, la segunda recarga sería idéntica a la primera y el servicio la rechazaría por duplicada. Justo lo que debe hacer.

## Ejercicio 2 | corregir | La cadena de favores
Estas dos pruebas pasan juntas y en ese orden. La segunda usa el `id` que dejó la primera. Hazlas **independientes**: las correré al revés y cada una por separado.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000001', valor: 20000 };
let id;

test('registra la recarga', async ({ request }) => {
  await request.post('/api/reinicio');
  const respuesta = await request.post('/api/recargas', { headers, data: recarga });
  expect(respuesta.status()).toBe(201);
  const cuerpo = await respuesta.json();
  id = cuerpo.id;
});

test('reversa la recarga', async ({ request }) => {
  const respuesta = await request.post('/api/reversos', { headers, data: { transaccion: id } });
  expect(respuesta.status()).toBe(201);
  const { valorDevuelto } = await respuesta.json();
  expect(valorDevuelto).toBe(20000);
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000001', valor: 20000 };

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('registra la recarga', async ({ request }) => {
  const respuesta = await request.post('/api/recargas', { headers, data: recarga });
  expect(respuesta.status()).toBe(201);
});

test('reversa la recarga', async ({ request }) => {
  const creada = await request.post('/api/recargas', { headers, data: recarga });
  const { id } = await creada.json();

  const respuesta = await request.post('/api/reversos', { headers, data: { transaccion: id } });
  expect(respuesta.status()).toBe(201);
  const { valorDevuelto } = await respuesta.json();
  expect(valorDevuelto).toBe(20000);
});
```
```js comprobar
{ minimo: 2, independientes: true, mutantes: [M.status('la recarga responda 500', 'POST /api/recargas', 500), M.cuerpo('el reverso devuelva la mitad', 'POST /api/reversos', (c) => { c.valorDevuelto = 10000; })] }
```
- malo: `test.beforeEach` => `test.beforeAll` :: la segunda recarga queda duplicada
- malo: `  const creada = await request.post('/api/recargas', { headers, data: recarga });\n  const { id } = await creada.json();` => `  const id = 'TRX-0001';` :: supone que otra prueba la creó
- malo: `  expect(valorDevuelto).toBe(20000);\n` => `` :: no revisa el valor devuelto
- pista: La segunda prueba necesita una recarga. ¿Quién debería crearla?
- pista: Pon el reinicio en un `beforeEach` y crea la recarga dentro de la prueba que la usa.
- pista: En la segunda: crea la recarga, saca el `id` con `const { id } = await creada.json();` y luego reversa.
explica: Se repite una línea y desaparece un problema. En pruebas, un poco de repetición visible vale más que una dependencia escondida.

## Ejercicio 3 | escribir | Una suite de convenios
Escribe un grupo llamado **Convenios**, con la etiqueta `@catalogo`, y dos pruebas:

- la lista (`/api/convenios`) tiene **6** convenios;
- la segunda lleva **además** la etiqueta `@humo` y comprueba que `/api/salud` responde 200.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test.describe('Convenios', { tag: '@catalogo' }, () => {
  test('la lista está completa', async ({ request }) => {
    const respuesta = await request.get('/api/convenios');
    expect(await respuesta.json()).toHaveLength(6);
  });

  test('el servicio responde', { tag: '@humo' }, async ({ request }) => {
    const respuesta = await request.get('/api/salud');
    expect(respuesta.status()).toBe(200);
  });
});
```
```js comprobar
{ minimo: 2, revisa(r) { const con = (e) => r.pruebas.filter((p) => p.etiquetas.includes(e)); if (r.pruebas.some((p) => !/^Convenios › /.test(p.titulo))) return 'Las dos pruebas deben estar dentro del grupo `Convenios`.'; if (con('@catalogo').length !== r.pruebas.length) return 'Todas las pruebas del grupo deben tener la etiqueta `@catalogo`.'; if (con('@humo').length !== 1) return `Debe haber una sola prueba con \`@humo\` y hay ${con('@humo').length}.`; return null; }, mutantes: [M.cuerpo('falte un convenio', 'GET /api/convenios', (c) => c.slice(1)), M.status('el servicio responda 503', 'GET /api/salud', 503)] }
```
- malo: `{ tag: '@catalogo' }, ` => `` :: grupo sin etiqueta
- malo: `{ tag: '@humo' }, ` => `` :: falta la etiqueta de humo
- malo: `'Convenios', { tag: '@catalogo' }` => `'Convenios', { tag: ['@catalogo', '@humo'] }` :: todas quedan de humo
- pista: La etiqueta del grupo se pone igual que en una prueba: entre el nombre y la función.
- pista: `test.describe('Convenios', { tag: '@catalogo' }, () => { ... })`, y las dos pruebas adentro.
- pista: La segunda: `test('...', { tag: '@humo' }, async ({ request }) => { ... })`.
explica: La segunda prueba queda con las dos etiquetas. `--grep @catalogo` corre ambas y `--grep @humo`, solo esa.

## Ejercicio 4 | reto | El límite del día
Reglas del comercio:

1. El total de pagos del día no puede pasar de **$ 5.000.000**. Llegar exactamente a ese valor **sí** se permite.
2. Un pago que lo supere se rechaza con **422** y `codigo` `LIMITE_DIARIO`.
3. Reversar un pago **libera** cupo: después de reversar, se puede volver a pagar.

`REF-2000` recibe abonos de cualquier valor, de 1.000 a 2.000.000, las veces que quieras. El reverso es `POST /api/reversos` con `{ transaccion: id }`.

Escribe pruebas **independientes** para las tres reglas.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const abono = { referencia: 'REF-2000', valor: 2000000 };

test.describe('Límite diario', () => {
  test.beforeEach(async ({ request }) => {
    await request.post('/api/reinicio');
    await request.post('/api/pagos', { headers, data: abono });
    await request.post('/api/pagos', { headers, data: abono });
  });

  test('permite llegar exactamente al límite', async ({ request }) => {
    const pago = await request.post('/api/pagos', { headers, data: { ...abono, valor: 1000000 } });
    expect(pago.status()).toBe(201);
  });

  test('rechaza el pago que supera el límite', async ({ request }) => {
    const pago = await request.post('/api/pagos', { headers, data: { ...abono, valor: 1000001 } });
    expect(pago.status()).toBe(422);
    const { codigo } = await pago.json();
    expect(codigo).toBe('LIMITE_DIARIO');
  });

  test('un reverso libera cupo', async ({ request }) => {
    const ultimo = await request.post('/api/pagos', { headers, data: { ...abono, valor: 1000000 } });
    const { id } = await ultimo.json();
    await request.post('/api/reversos', { headers, data: { transaccion: id } });

    const otro = await request.post('/api/pagos', { headers, data: { ...abono, valor: 1000000 } });
    expect(otro.status()).toBe(201);
  });
});
```
```js comprobar
{ minimo: 3, independientes: true, mutantes: [M.regla('el límite se alcance un peso antes', { maximoDiario: 4999999 }), M.regla('el límite se corra un peso hacia arriba', { maximoDiario: 5000001 }), M.regla('no se aplique el límite', { maximoDiario: 99000000 }), M.cuerpo('el rechazo llegue con otra razón', 'POST /api/pagos', (c) => { if (c.codigo === 'LIMITE_DIARIO') c.codigo = 'ERROR'; }), M.respuesta('el reverso no libere cupo', 'POST /api/reversos', (r, p, e) => { if (r.status === 201) e.acumulado += r.cuerpo.valorDevuelto; return r; })] }
```
- malo: `valor: 1000001` => `valor: 2000000` :: se aleja del límite
- malo: `    await request.post('/api/reinicio');\n` => `` :: arrastra los pagos anteriores
- malo: `    await request.post('/api/reversos', { headers, data: { transaccion: id } });\n` => `` :: nunca reversa
- pista: Las tres pruebas parten del mismo punto: 4.000.000 ya pagados. Eso va en `beforeEach`.
- pista: Desde ahí, 1000000 llega justo al límite y 1000001 lo supera por un peso.
- pista: Para la regla 3: paga 1000000, guarda el `id`, reversa y vuelve a pagar 1000000.
explica: `beforeEach` deja a cada prueba en la puerta del límite. Lo que queda dentro de cada una es solo lo que la hace distinta.

## Computador
1. Abre `lecciones/14-organizar/ejercicio.spec.js`. Tiene tres pruebas que dependen unas de otras: reorganízalas con `describe` y `beforeEach`.
2. Corre una sola y luego todas:

```bash
npx playwright test lecciones/14 --grep "consulta"
```
```bash
npx playwright test lecciones/14
```

3. Comprueba. También se ejecutan una por una:

```bash
npm run comprobar 14
```

**Resultado esperado:** la prueba filtrada pasa sola, las tres pasan juntas y ves `Lección 14: aprobada`.

**Si falla:** si pasan juntas y fallan solas, todavía hay una dependencia. Busca variables `let` fuera de las pruebas y datos que nadie prepara.

## Lider
Suite ordenada, con la preparación en un solo lugar. ¿Qué le ves?

```js
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test.beforeAll(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('una recarga descuenta el saldo', async ({ request }) => {
  const data = { celular: '3000000001', valor: 20000 };
  const recarga = await request.post('/api/recargas', { headers, data });
  const { saldoComercio } = await recarga.json();
  expect(saldoComercio).toBe(5980000);
});

test('un pago descuenta el saldo', async ({ request }) => {
  const data = { referencia: 'REF-1001', valor: 85000 };
  const pago = await request.post('/api/pagos', { headers, data });
  const { saldoComercio } = await pago.json();
  expect(saldoComercio).toBe(5895000);
});
```
lineas: 5, 21
pista: Resta 85.000 a 6.000.000. ¿De dónde salió el otro valor?

El saldo esperado, 5.895.000, ya incluye la recarga de la prueba anterior. Como `beforeAll` reinicia una sola vez, la segunda prueba depende de la primera: sola, falla. Y el número «mágico» deja la pista.

```js
test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});
```

Con eso, el valor esperado del pago es 5915000, que sí se explica con la regla.

**Regla para revisar:** si un valor esperado no se puede explicar leyendo solo esa prueba, depende de otra.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `test.describe('Reversos', () => { })` | Agrupar |
| `test.describe('...', { tag: '@x' }, () => { })` | Agrupar y etiquetar |
| `test.beforeEach(async ({ request }) => { })` | Preparar antes de cada prueba |
| `test.afterEach(...)` | Limpiar después de cada una |
| `test.beforeAll(...)` | Una sola vez. Solo para lo que nadie modifica |
| `test.skip(condición, 'motivo')` | Saltar y decir por qué |

**Para llevar:** si una prueba necesita que otra corra antes, no son dos pruebas: es una, mal repartida.
