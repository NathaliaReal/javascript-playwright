leccion: 15
titulo: Funciones, módulos y Page Object
minutos: 55
objetivo: Reutilizar pasos sin esconder lo que la prueba verifica.
sintaxis: function, return, valores por defecto, export e import, class, constructor, this, new
practica: Ayudas de API y un Page Object de recargas

## Lograr
Vas a sacar los pasos repetidos a funciones y clases, y a reconocer cuándo eso ayuda y cuándo solo mueve el desorden de carpeta.

**En qué situación real sirve.** Cambiaron la etiqueta de un campo. Está en 47 pruebas. Puedes corregir 47 archivos o corregir uno. La diferencia se decide meses antes, el día en que alguien copió y pegó por segunda vez.

## Ejemplo
Un **Page Object** es una clase que sabe usar una pantalla. Vive en su propio archivo:

```js toca archivo=paginas/recaudos.js
export class PaginaRecaudos {
  constructor(page) {
    this.page = page;
    this.referencia = page.getByLabel('Número de referencia');
    this.estado = page.getByTestId('estado');
    this.mensaje = page.getByRole('status');
  }

  async consultar(referencia) {
    await this.page.goto('/recaudos');
    await this.referencia.fill(referencia);
    await this.page.getByRole('button', { name: 'Consultar' }).click();
  }

  async pagar() {
    await this.page.getByRole('button', { name: 'Pagar' }).click();
    await this.page.getByRole('button', { name: 'Confirmar' }).click();
  }
}
```

Y las preparaciones por API, en una función:

```js toca archivo=ayudas/datos.js
export async function reiniciar(request) {
  const respuesta = await request.post('/api/reinicio');
  return respuesta.ok();
}
```

La prueba queda como un caso escrito en español:

```js ejemplo archivo=tests/pago.spec.js
import { test, expect } from '@playwright/test';
import { PaginaRecaudos } from '../paginas/recaudos.js';
import { reiniciar } from '../ayudas/datos.js';

test('paga un recaudo pendiente', async ({ page, request }) => {
  await reiniciar(request);
  const recaudos = new PaginaRecaudos(page);

  await recaudos.consultar('REF-1001');
  await recaudos.pagar();

  await expect(recaudos.mensaje).toContainText('Pago aprobado');
  await expect(recaudos.estado).toHaveText('PAGADO');
});
```

## Sintaxis
### `function reiniciar(request) { }`
Qué es: Una función con nombre. Lo que va entre paréntesis es lo que necesita para trabajar.
Por qué va ahí: Recibe `request` porque Playwright solo se lo entrega a la prueba. La prueba se lo presta.
Variantes: Como flecha: `const reiniciar = async (request) => { ... };`. Las dos sirven.
Si falta: Si usas `request` adentro sin recibirlo, `ReferenceError: request is not defined`.

### `async function` y `return`
Qué es: `async` porque adentro hay `await`. `return` entrega un resultado a quien la llamó.
Por qué va ahí: `return` termina la función: lo que esté debajo no se ejecuta.
Variantes: Una función sin `return` entrega `undefined`.
Si falta: Al llamarla también se necesita `await`: `await reiniciar(request)`. Sin él, la prueba sigue antes de que los datos estén listos.

### Valores por defecto: `{ valor = 20000 } = {}`
Qué es: Si no llega el dato, se usa el que está después del `=`.
Por qué va ahí: Permite llamar `crearRecarga(request)` y también `crearRecarga(request, { valor: 5000 })`: solo escribes lo que importa en ese caso.
Variantes: Para un dato suelto: `function esperar(veces = 3)`.
Si falta: El `= {}` del final evita el error `Cannot destructure property 'valor' of 'undefined'` cuando no envías nada.

### `export` e `import { } from './archivo.js'`
Qué es: `export` comparte algo de un archivo. `import` lo trae.
Por qué va ahí: La ruta empieza con `./` (esta carpeta) o `../` (la de arriba). Sin eso, JavaScript lo busca en los paquetes instalados.
Variantes: `export default` comparte una sola cosa principal y se importa sin llaves.
Si falta: Sin `export`, `reiniciar is not a function`. Con la ruta mal escrita, `Cannot find module`.

### `class PaginaRecaudos { }`
Qué es: Un molde que reúne los localizadores de una pantalla y las acciones que se hacen en ella.
Por qué va ahí: Su nombre empieza con mayúscula, por convención. Las acciones de adentro se escriben sin `function`.
Variantes: Para pasos de API o cálculos, una función simple alcanza. No todo merece una clase.
Si falta: Los localizadores quedan repartidos en cada prueba, como los conocimientos del equipo antes de unas vacaciones.

### `constructor(page) { }`
Qué es: Lo que corre al crear el objeto con `new`. Recibe la página y prepara los localizadores.
Por qué va ahí: No lleva `async` ni hace clics: solo guarda. Un localizador describe, todavía no busca.
Variantes: Puede recibir más datos, como la dirección base.
Si falta: `this.page` queda en `undefined` y aparece `Cannot read properties of undefined (reading 'goto')`.

### `this`
Qué es: El objeto mismo. `this.estado` es «mi localizador del estado».
Por qué va ahí: Permite que `consultar` use lo que guardó el constructor.
Variantes: Desde la prueba se escribe con el nombre del objeto: `recaudos.estado`.
Si falta: `estado is not defined`: JavaScript busca una variable suelta que no existe.

### `new PaginaRecaudos(page)`
Qué es: Crea un objeto a partir del molde y le entrega la página de esta prueba.
Por qué va ahí: Se crea dentro de cada prueba porque cada una tiene su propia `page`.
Variantes: Si todas lo necesitan, créalo en `beforeEach`.
Si falta: Sin `new`, `Class constructor PaginaRecaudos cannot be invoked without 'new'`.

### Dónde va el `expect`
Qué es: Las verificaciones quedan en la prueba. El Page Object entrega localizadores y acciones.
Por qué va ahí: Quien lee la prueba debe ver qué se comprueba, sin abrir otro archivo.
Variantes: Una función de ayuda puede verificar su propia preparación.
Si falta: Con métodos como `verificarTodo()`, el reporte dice que falló «todo». Muy preciso.

## Predice
¿Qué recibe `total` en esta prueba?

```js correr
import { test, expect } from '@playwright/test';

function sumarComision(valor, comision = 1500) {
  valor + comision;
}

test('calcula el total', async () => {
  const total = sumarComision(85000);
  expect(total).toBe(86500);
});
```

- [ ] 86500 :: La suma se hizo, pero nadie entregó el resultado.
- [ ] `NaN`, porque falta la comisión :: La comisión tiene valor por defecto: 1500.
- [x] `undefined` :: Falta `return`. La función calculó, no le contó a nadie y terminó. La prueba falla con `Received: undefined`.
- [ ] Da error al llamarla con un solo dato :: JavaScript no se queja por datos de menos.

## Ejercicio 1 | completar | Una función con memoria corta
Completa `crearRecarga`: si no le dan celular o valor, usa los suyos, y entrega **la respuesta** del servicio.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

async ____ crearRecarga(request, { celular = '3000000001', valor ____ 20000 } = {}) {
  const respuesta = await request.post('/api/recargas', { headers, data: { celular, valor } });
  ____ respuesta;
}

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('usa los valores por defecto', async ({ request }) => {
  const respuesta = await crearRecarga(request);
  const { valor } = await respuesta.json();
  expect(valor).toBe(20000);
});

test('rechaza una recarga de 500', async ({ request }) => {
  const respuesta = ____ crearRecarga(request, { valor: 500 });
  expect(respuesta.status()).toBe(422);
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

async function crearRecarga(request, { celular = '3000000001', valor = 20000 } = {}) {
  const respuesta = await request.post('/api/recargas', { headers, data: { celular, valor } });
  return respuesta;
}

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('usa los valores por defecto', async ({ request }) => {
  const respuesta = await crearRecarga(request);
  const { valor } = await respuesta.json();
  expect(valor).toBe(20000);
});

test('rechaza una recarga de 500', async ({ request }) => {
  const respuesta = await crearRecarga(request, { valor: 500 });
  expect(respuesta.status()).toBe(422);
});
```
```js comprobar
{ minimo: 2, mutantes: [M.regla('se acepten recargas de 500', { minimoRecarga: 1 }), M.cuerpo('se recargue otro valor', 'POST /api/recargas', (c) => { if (c.valor) c.valor = 1; })] }
```
- malo: `  return respuesta;\n` => `` :: no entrega nada
- malo: `await crearRecarga(request, { valor: 500 })` => `crearRecarga(request, { valor: 500 })` :: no espera la función
- malo: `valor = 20000` => `valor` :: sin valor por defecto
- pista: Una función se declara con una palabra y entrega su resultado con otra.
- pista: Como la función es `async`, quien la llama también espera.
- pista: `function`, `=`, `return` y `await`.
explica: La función prepara y entrega. La prueba decide si 422 era bueno o malo. Por eso `crearRecarga` no lleva `expect` adentro.

## Ejercicio 2 | corregir | El objeto que no se conoce
Este Page Object de `/movimientos` tiene cuatro errores. Mi prueba lo usará así:

```js
const movimientos = new PaginaMovimientos(page);
await movimientos.abrir();
await movimientos.filtrar('Recargas');
await expect(movimientos.filas).toHaveCount(2);
```

`filas` debe encontrar solo las filas con datos, no la del encabezado.

archivo: paginas/movimientos.js

```js inicial
class PaginaMovimientos {
  constructor(page) {
    page = page;
    this.tipo = page.getByLabel('Tipo de movimiento');
    this.filas = page.getByRole('row');
  }

  async abrir() {
    await this.page.goto('/movimientos');
  }

  async filtrar(nombre) {
    await tipo.selectOption(nombre);
  }
}
```
```js solucion
export class PaginaMovimientos {
  constructor(page) {
    this.page = page;
    this.tipo = page.getByLabel('Tipo de movimiento');
    this.filas = page.locator('tbody tr');
  }

  async abrir() {
    await this.page.goto('/movimientos');
  }

  async filtrar(nombre) {
    await this.tipo.selectOption(nombre);
  }
}
```
```js oculta
import { test, expect } from '@playwright/test';
import { PaginaMovimientos } from '../paginas/movimientos.js';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor: 10000 } });
  await request.post('/api/recargas', { headers, data: { celular: '3000000002', valor: 10000 } });
  await request.post('/api/pagos', { headers, data: { referencia: 'REF-1001', valor: 85000 } });
});

test('abre y muestra todos los movimientos', async ({ page }) => {
  const movimientos = new PaginaMovimientos(page);
  await movimientos.abrir();
  await expect(movimientos.filas).toHaveCount(3);
});

test('filtra las recargas', async ({ page }) => {
  const movimientos = new PaginaMovimientos(page);
  await movimientos.abrir();
  await movimientos.filtrar('Recargas');
  await expect(movimientos.filas).toHaveCount(2);
});

test('filtra los pagos', async ({ page }) => {
  const movimientos = new PaginaMovimientos(page);
  await movimientos.abrir();
  await movimientos.filtrar('Pagos');
  await expect(movimientos.filas).toHaveCount(1);
});
```
```js comprobar
({})
```
- malo: `export class` => `class` :: no se comparte
- malo: `this.page = page` => `page = page` :: no guarda la página
- malo: `await this.tipo` => `await tipo` :: olvida el this
- malo: `page.locator('tbody tr')` => `page.getByRole('row')` :: cuenta el encabezado
- pista: Para usarla desde otro archivo hay que compartirla. ¿Qué palabra falta antes de `class`?
- pista: Todo lo que el objeto guarda o usa de sí mismo empieza por `this.`.
- pista: Para las filas sin encabezado puedes usar `page.locator('tbody tr')`, o filtrar las filas que tengan un botón.
explica: Eran `export`, dos `this.` y un localizador que contaba el encabezado. `page.getByRole('row').filter({ has: page.getByRole('button') })` también es correcto.

## Ejercicio 3 | escribir | Una ayuda para pagar
Escribe el archivo `ayudas/pagos.js`. Debe exportar una función `pagar(request, referencia)` que:

1. consulte el recaudo en `/api/recaudos/` con esa referencia;
2. pague por API el valor que corresponde: `valor` menos `descuento`;
3. entregue el **cuerpo** de la respuesta del pago.

archivo: ayudas/pagos.js

```js inicial
const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

```
```js solucion
const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

export async function pagar(request, referencia) {
  const consulta = await request.get(`/api/recaudos/${referencia}`);
  const { valor, descuento } = await consulta.json();

  const data = { referencia, valor: valor - descuento };
  const pago = await request.post('/api/pagos', { headers, data });
  return pago.json();
}
```
```js oculta
import { test, expect } from '@playwright/test';
import { pagar } from '../ayudas/pagos.js';

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('paga un recaudo sin descuento', async ({ request }) => {
  expect(await pagar(request, 'REF-1001')).toMatchObject({ estado: 'APROBADA', valor: 85000, referencia: 'REF-1001' });
});

test('paga un recaudo con descuento', async ({ request }) => {
  expect(await pagar(request, 'REF-1002')).toMatchObject({ estado: 'APROBADA', valor: 137500, referencia: 'REF-1002' });
});

test('entrega el rechazo de un recaudo pagado', async ({ request }) => {
  expect(await pagar(request, 'REF-1003')).toMatchObject({ codigo: 'RECAUDO_YA_PAGADO' });
});
```
```js comprobar
({})
```
- malo: `valor: valor - descuento` => `valor` :: olvida el descuento
- malo: `  return pago.json();\n` => `` :: no entrega el cuerpo
- malo: `return pago.json()` => `return pago` :: entrega la respuesta, no su cuerpo
- pista: Empieza con `export async function pagar(request, referencia) {`.
- pista: Son tres partes: consultar, pagar y entregar. La primera te da `valor` y `descuento`.
- pista: `return pago.json();` o `return await pago.json();`. Las dos sirven, porque quien llama usa `await`.
explica: La función no decide si el pago debía aprobarse: también entrega el rechazo. Así sirve para casos positivos y negativos.

## Ejercicio 4 | reto | Tu primer Page Object
Escribe `paginas/recargas.js` con la clase `PaginaRecargas`. Mi prueba necesita:

- `abrir()`: abre `/recargas`;
- `recargar({ celular, valor, operador })`: llena el formulario, marca la casilla y oprime Recargar. Si no llega `operador`, usa **Móvil Andes**;
- `exito`: localizador del mensaje con rol `status`;
- `error`: localizador del mensaje con rol `alert`.

Recuerda: `fill` recibe texto, pero mi prueba enviará `valor` como número. `String(20000)` lo convierte en `'20000'`.

archivo: paginas/recargas.js

```js inicial

```
```js solucion
export class PaginaRecargas {
  constructor(page) {
    this.page = page;
    this.exito = page.getByRole('status');
    this.error = page.getByRole('alert');
  }

  async abrir() {
    await this.page.goto('/recargas');
  }

  async recargar({ celular, valor, operador = 'Móvil Andes' }) {
    await this.page.getByLabel('Celular').fill(celular);
    await this.page.getByLabel('Operador').selectOption(operador);
    await this.page.getByLabel('Valor de la recarga').fill(String(valor));
    await this.page.getByLabel('El cliente confirmó el número').check();
    await this.page.getByRole('button', { name: 'Recargar' }).click();
  }
}
```
```js oculta
import { test, expect } from '@playwright/test';
import { PaginaRecargas } from '../paginas/recargas.js';

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('recarga con el operador por defecto', async ({ page }) => {
  const recargas = new PaginaRecargas(page);
  await recargas.abrir();
  await recargas.recargar({ celular: '3000000001', valor: 20000 });
  await expect(recargas.exito).toHaveText('Recarga exitosa de $ 20.000 al 3000000001');
  await expect(page.getByLabel('Operador')).toHaveValue('andes');
});

test('recarga con otro operador', async ({ page }) => {
  const recargas = new PaginaRecargas(page);
  await recargas.abrir();
  await recargas.recargar({ celular: '3000000002', valor: 5000, operador: 'Red Costa' });
  await expect(recargas.exito).toHaveText('Recarga exitosa de $ 5.000 al 3000000002');
  await expect(page.getByLabel('Operador')).toHaveValue('costa');
});

test('muestra el error de una recarga repetida', async ({ page }) => {
  const recargas = new PaginaRecargas(page);
  await recargas.abrir();
  await recargas.recargar({ celular: '3000000003', valor: 10000 });
  await expect(recargas.exito).toBeVisible();
  await recargas.recargar({ celular: '3000000003', valor: 10000 });
  await expect(recargas.error).toHaveText('Ya hiciste esta recarga hace menos de 5 minutos.');
});
```
```js comprobar
({})
```
- malo: `fill(String(valor))` => `fill(valor)` :: fill no recibe números
- malo: `operador = 'Móvil Andes'` => `operador` :: sin operador por defecto
- malo: `    await this.page.getByLabel('El cliente confirmó el número').check();\n` => `` :: no marca la casilla
- malo: `getByRole('alert')` => `getByRole('status')` :: el error apunta al éxito
- pista: Usa como molde la clase del ejemplo: `export class`, `constructor(page)` y acciones `async`.
- pista: `exito` y `error` se guardan en el constructor con `this.`. No llevan `await`.
- pista: `async recargar({ celular, valor, operador = 'Móvil Andes' }) {` y adentro, una línea por campo.
explica: Usar `check()` y no `click()` en la casilla importa: en la segunda recarga ya está marcada, y un clic la habría desmarcado.

## Computador
1. En `lecciones/15-reutilizar` hay tres archivos: la prueba, `paginas/retiros.js` y `ayudas/codigos.js`. Completa los dos últimos. La prueba ya está escrita: solo cambia `test.fixme` por `test`.
2. Ejecuta y comprueba:

```bash
npx playwright test lecciones/15
```
```bash
npm run comprobar 15
```

**Resultado esperado:** `2 passed` y `Lección 15: aprobada`.

**Si falla:** `Cannot find module` indica que la ruta del `import` no coincide con la carpeta. En Mac y Windows a veces funciona aunque cambien las mayúsculas del nombre; en el servidor de integración, con Linux, no. Escríbelo idéntico.

## Lider
Todo quedó reutilizable y la prueba se lee en tres líneas. ¿Qué verifica?

```js
import { test } from '@playwright/test';
import { PaginaRecaudos } from '../paginas/recaudos.js';

test('no permite pagar un recaudo vencido', async ({ page }) => {
  const recaudos = new PaginaRecaudos(page);
  await recaudos.consultar('REF-1004');
  await recaudos.validarFlujo();
});
```
lineas: 7
pista: Lee el título y busca en este archivo dónde se comprueba eso.

`validarFlujo()` podría comprobar el estado, podría no comprobar nada o podría estar vacío desde marzo. Desde aquí no hay forma de saberlo: ni siquiera se importa `expect`.

```js
await expect(recaudos.estado).toHaveText('VENCIDO');
await expect(page.getByRole('button', { name: 'Pagar' })).toBeDisabled();
```

**Regla para revisar:** el Page Object sabe *cómo* se usa la pantalla. La prueba dice *qué* debe pasar.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `async function pagar(request, ref) { }` | Pasos reutilizables |
| `return dato;` | Entregar un resultado |
| `{ valor = 20000 } = {}` | Valores por defecto |
| `export` / `import { x } from './x.js'` | Compartir entre archivos |
| `class Pagina { constructor(page) { } }` | Molde de una pantalla |
| `this.estado` | Algo del propio objeto |
| `new Pagina(page)` | Crear el objeto |

**Cuándo extraer:** a la tercera repetición, o cuando el nombre de la función explique mejor que sus líneas.

**Para llevar:** reutiliza los pasos, no el criterio. El `expect` se queda en la prueba.
