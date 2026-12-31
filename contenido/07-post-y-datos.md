leccion: 7
titulo: POST, encabezados y datos
minutos: 50
objetivo: Crear operaciones por API sin dejar claves en el código.
sintaxis: objetos, spread ..., data, headers, process.env, propiedades abreviadas
practica: Recargas, pagos y control de duplicados

## Lograr
Vas a crear recargas y pagos por API, reutilizar datos sin copiarlos y usar una clave sin escribirla en el archivo.

**En qué situación real sirve.** Alguien toca dos veces «Recargar» porque «no salió nada». ¿Se cobra una o dos veces? Esa pregunta vale plata, y repetirla a mano en cada pase aburre a cualquiera.

## Ejemplo
Una recarga válida y una por encima del máximo. La segunda reutiliza los datos de la primera y cambia un solo campo.

```js ejemplo archivo=tests/recargas.spec.js
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000001', valor: 20000 };

test('aprueba una recarga válida', async ({ request }) => {
  await request.post('/api/reinicio');

  const respuesta = await request.post('/api/recargas', {
    headers,
    data: recarga,
  });

  expect(respuesta.status()).toBe(201);
  expect(await respuesta.json()).toMatchObject({ estado: 'APROBADA', valor: 20000 });
});

test('rechaza una recarga por encima del máximo', async ({ request }) => {
  const respuesta = await request.post('/api/recargas', {
    headers,
    data: { ...recarga, valor: 100001 },
  });

  expect(respuesta.status()).toBe(422);
});
```

La ruta `/api/reinicio` devuelve los datos inventados a su estado inicial. Así la prueba no depende de lo que haya pasado antes. Solo existe en ambientes de prueba, por razones que preferimos no comprobar en producción.

## Sintaxis
### Un objeto: `{ celular: '3000000001', valor: 20000 }`
Qué es: Un grupo de datos con nombre. Cada par es `campo: valor` y se separan con coma.
Por qué va ahí: Es el cuerpo que vas a enviar. Se parece al JSON, pero los nombres no necesitan comillas.
Variantes: Un valor puede ser otro objeto: `{ cliente: { nombre: 'Marta' } }`. Un nombre con guion sí lleva comillas: `{ 'Idempotency-Key': 'abc' }`.
Si falta: Sin la coma entre campos, `SyntaxError: Unexpected token`. La coma después del último es opcional y se recomienda.

### `request.post(ruta, { data })`
Qué es: Envía una petición POST. `data` es el cuerpo.
Por qué va ahí: Al recibir un objeto, Playwright lo convierte a JSON y agrega el encabezado `Content-Type: application/json`.
Variantes: También existen `put`, `patch` y `delete`, con la misma forma.
Si falta: Sin `data`, el servicio recibe un cuerpo vacío y responde 400. Si escribes `body`, Playwright lo ignora y pasa lo mismo.

### `headers`
Qué es: Los encabezados de la petición: datos sobre el envío, como tu identificación.
Por qué va ahí: Este servicio exige `Authorization` en cada POST.
Variantes: Puedes agregar otros: `{ ...headers, 'Idempotency-Key': 'pago-1' }`. Ese evita procesar dos veces la misma solicitud, si el servicio lo soporta.
Si falta: El servicio responde 401.

### Propiedad abreviada: `{ headers }`
Qué es: Forma corta de `{ headers: headers }`, cuando el campo y la constante se llaman igual.
Por qué va ahí: Evita repetir la misma palabra dos veces.
Variantes: Se mezcla con campos normales: `{ headers, data: recarga }`.
Si falta: Si la constante se llama distinto, debes escribirla completa: `{ headers: encabezados }`.

### `process.env.TOKEN_COMERCIO`
Qué es: Lee una **variable de entorno**: un valor que llega desde el computador, no desde el código.
Por qué va ahí: Las claves no se escriben en los archivos de prueba, porque terminan en el repositorio y en su historial.
Variantes: Definirla en Mac: `export TOKEN_COMERCIO=valor`. En PowerShell: `$env:TOKEN_COMERCIO="valor"`.
Si falta: Vale `undefined` y se envía `Bearer undefined`: el servicio responde 401. `practica` trae un valor de juguete para el servicio local; una clave real no lleva valor por defecto.

### Spread: `{ ...recarga, valor: 100001 }`
Qué es: Tres puntos que copian todos los campos de un objeto dentro de otro.
Por qué va ahí: Copia la recarga y luego reemplaza `valor`. La original queda intacta.
Variantes: Con listas: `[...lista, otro]`. El orden importa: lo último que se escribe gana.
Si falta: `{ recarga, valor: 100001 }`, sin puntos, crea un campo llamado `recarga` con el objeto adentro. El servicio responde 400 y tú te preguntas por qué.

### Leer un error con criterio
Qué es: Un rechazo trae código HTTP y, en el cuerpo, un código de negocio: `{ "codigo": "RECARGA_DUPLICADA", "mensaje": "..." }`.
Por qué va ahí: Varias reglas responden 422. El `codigo` dice cuál actuó.
Variantes: Verifica `codigo` y no `mensaje`: el texto lo cambia cualquiera por una tilde.
Si falta: Puedes celebrar un rechazo correcto por la razón equivocada.

## Predice
Aquí el spread quedó **después** de `valor`. ¿Qué pasa?

```js correr
import { test, expect } from '@playwright/test';

const recarga = { celular: '3000000001', valor: 20000 };

test('cambia el valor de la recarga', async () => {
  const otra = { valor: 5000, ...recarga };
  expect(otra.valor).toBe(5000);
});
```

- [ ] Pasa: `valor` se escribió como 5000 :: Se escribió, pero después llegó la copia y lo reemplazó.
- [x] Falla con `Received: 20000` :: Los campos se aplican de izquierda a derecha y gana el último. Por eso el spread va primero y los cambios después.
- [ ] Da error por repetir un campo :: Repetir un campo en un objeto es válido. Silencioso, pero válido.
- [ ] Falla con `Received: undefined` :: `valor` existe en los dos lados.

## Ejercicio 1 | completar | Tu primer pago por API
Completa la prueba que paga `REF-1001` por $ 85.000. El servicio debe responder 201 y la comisión debe ser 1500.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.____}` };

test('paga un recaudo pendiente', async ({ request }) => {
  await request.post('/api/reinicio');

  const respuesta = await request.____('/api/pagos', {
    headers,
    ____: { referencia: 'REF-1001', valor: 85000 },
  });

  expect(respuesta.status()).toBe(201);
  const { comision } = await respuesta.json();
  expect(comision).toBe(1500);
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('paga un recaudo pendiente', async ({ request }) => {
  await request.post('/api/reinicio');

  const respuesta = await request.post('/api/pagos', {
    headers,
    data: { referencia: 'REF-1001', valor: 85000 },
  });

  expect(respuesta.status()).toBe(201);
  const { comision } = await respuesta.json();
  expect(comision).toBe(1500);
});
```
```js comprobar
{ mutantes: [M.status('el pago responda 200 en vez de 201', 'POST /api/pagos', 200), M.cuerpo('la comisión llegue en cero', 'POST /api/pagos', (c) => { c.comision = 0; })] }
```
- malo: `data:` => `body:` :: opción de otra herramienta
- malo: `TOKEN_COMERCIO` => `TOKEN` :: variable que no existe
- malo: `request.post('/api/pagos'` => `request.get('/api/pagos'` :: método equivocado
- pista: El nombre de la variable de entorno está en el ejemplo de la lección.
- pista: Crear algo se hace con POST, y su cuerpo va en una opción que empieza por `d`.
- pista: `TOKEN_COMERCIO`, `post` y `data`.
explica: 201 significa «creado». Si tu herramienta anterior aceptaba cualquier 2xx, aquí conviene ser exacto: un 200 puede indicar que el servicio reutilizó un pago anterior.

## Ejercicio 2 | corregir | La clave que viajó en el commit
La prueba debe aprobar una recarga de $ 10.000 (código 201). Tiene un problema grave de seguridad y dos errores que la hacen fallar. Corrige los tres.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: 'Bearer clave-de-pruebas-2024' };
const recarga = { celular: '3000000002', valor: 20000 };

test('aprueba una recarga de 10.000', async ({ request }) => {
  await request.post('/api/reinicio');

  const respuesta = await request.post('/api/recargas', {
    headers,
    data: { recarga, valor: '10000' },
  });

  expect(respuesta.status()).toBe(201);
  const { valor } = await respuesta.json();
  expect(valor).toBe(10000);
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000002', valor: 20000 };

test('aprueba una recarga de 10.000', async ({ request }) => {
  await request.post('/api/reinicio');

  const respuesta = await request.post('/api/recargas', {
    headers,
    data: { ...recarga, valor: 10000 },
  });

  expect(respuesta.status()).toBe(201);
  const { valor } = await respuesta.json();
  expect(valor).toBe(10000);
});
```
```js comprobar
{ prohibe: [[/clave-de-pruebas|token-simulado|Bearer\s+[\w-]+['"`]/, 'La clave sigue escrita en el código. Debe llegar por la variable de entorno `TOKEN_COMERCIO`.']], mutantes: [M.status('la recarga responda 500', 'POST /api/recargas', 500), M.cuerpo('se recargue otro valor', 'POST /api/recargas', (c) => { c.valor = 20000; })] }
```
- malo: `${process.env.TOKEN_COMERCIO}` => `token-simulado-731` :: clave en el código
- malo: `...recarga` => `recarga` :: sin los tres puntos
- malo: `valor: 10000 }` => `valor: '10000' }` :: valor como texto
- pista: Un 401 dice que no te reconocen. La clave correcta no se adivina: se lee del entorno.
- pista: Un 400 dice que el cuerpo está mal armado. ¿Qué campos recibe realmente el servicio?
- pista: `` `Bearer ${process.env.TOKEN_COMERCIO}` `` y `{ ...recarga, valor: 10000 }`.
explica: Una clave que llegó a un commit se considera filtrada, aunque la borres en el siguiente: sigue en el historial. Se reemplaza la clave, no solo la línea.

## Ejercicio 3 | escribir | Pagar dos veces lo mismo
Un recaudo pagado no se puede volver a pagar. Escribe una prueba que:

1. reinicie los datos con `/api/reinicio`;
2. pague `REF-1001` por 85000 y verifique el código **201**;
3. repita el mismo pago y verifique el código **409** y que el campo `codigo` sea `RECAUDO_YA_PAGADO`.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('no permite pagar dos veces el mismo recaudo', async ({ request }) => {
  await request.post('/api/reinicio');
  const pago = { headers, data: { referencia: 'REF-1001', valor: 85000 } };

  const primero = await request.post('/api/pagos', pago);
  expect(primero.status()).toBe(201);

  const segundo = await request.post('/api/pagos', pago);
  expect(segundo.status()).toBe(409);
  const { codigo } = await segundo.json();
  expect(codigo).toBe('RECAUDO_YA_PAGADO');
});
```
```js comprobar
{ mutantes: [M.respuesta('el segundo pago también se apruebe', 'POST /api/pagos', (r) => (r.status === 409 ? { ...r, status: 201, cuerpo: { id: 'TRX-9999', estado: 'APROBADA' } } : r)), M.cuerpo('el rechazo llegue con otro código de negocio', 'POST /api/pagos', (c, p, r) => { if (r.status === 409) c.codigo = 'ERROR'; }), M.status('el primer pago falle', 'POST /api/pagos', 500, (p, r) => r.status === 201)] }
```
- malo: `toBe(409)` => `toBe(422)` :: código HTTP equivocado
- malo: `  const { codigo } = await segundo.json();\n  expect(codigo).toBe('RECAUDO_YA_PAGADO');\n` => `` :: no revisa la razón del rechazo
- malo: `  expect(primero.status()).toBe(201);\n` => `` :: no confirma el primer pago
- pista: Guarda las dos respuestas con nombres distintos, por ejemplo `primero` y `segundo`.
- pista: Los dos pagos envían lo mismo: guarda las opciones en una constante y úsala dos veces.
- pista: `const segundo = await request.post('/api/pagos', pago);` y luego `const { codigo } = await segundo.json();`.
explica: Verificar el primer pago evita una falsa alegría: si ambos fallaran, el «rechazo» del segundo no probaría nada.

## Ejercicio 4 | reto | El doble toque
Reglas de recargas:

1. Repetir **el mismo celular y el mismo valor** en menos de 5 minutos se rechaza con **409**.
2. El rechazo informa en `original` el `id` de la primera recarga.
3. Otro celular con el mismo valor **sí** se aprueba (201).
4. La recarga rechazada **no** descuenta saldo: `/api/comercio` responde `saldo`, que inicia en 6000000.

Escribe la prueba o las pruebas que cubran las cuatro reglas. Reinicia los datos en cada una.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000003', valor: 20000 };

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };
const recarga = { celular: '3000000003', valor: 20000 };

test('rechaza la recarga repetida y no descuenta saldo', async ({ request }) => {
  await request.post('/api/reinicio');
  const primera = await request.post('/api/recargas', { headers, data: recarga });
  expect(primera.status()).toBe(201);
  const { id } = await primera.json();

  const repetida = await request.post('/api/recargas', { headers, data: recarga });
  expect(repetida.status()).toBe(409);
  const { original } = await repetida.json();
  expect(original).toBe(id);

  const comercio = await request.get('/api/comercio');
  const { saldo } = await comercio.json();
  expect(saldo).toBe(5980000);
});

test('acepta el mismo valor para otro celular', async ({ request }) => {
  await request.post('/api/reinicio');
  await request.post('/api/recargas', { headers, data: recarga });
  const otra = await request.post('/api/recargas', {
    headers,
    data: { ...recarga, celular: '3000000004' },
  });
  expect(otra.status()).toBe(201);
});
```
```js comprobar
{ mutantes: [M.regla('la recarga repetida se cobre dos veces', { bloqueaDuplicado: false }), M.cuerpo('el rechazo informe otra recarga como original', 'POST /api/recargas', (c, p, r) => { if (r.status === 409) c.original = 'TRX-9999'; }), M.respuesta('se rechace también a otro celular con el mismo valor', 'POST /api/recargas', (r, p, e) => (r.status === 201 && e.transacciones.length > 1 && e.transacciones[0].celular !== p.cuerpo.celular ? { ...r, status: 409, cuerpo: { codigo: 'RECARGA_DUPLICADA' } } : r)), M.respuesta('el rechazo descuente saldo de todas formas', 'POST /api/recargas', (r, p, e) => { if (r.status === 409) e.saldo -= p.cuerpo.valor; return r; })] }
```
- malo: `  expect(saldo).toBe(5980000);\n` => `` :: no revisa el saldo
- malo: `expect(original).toBe(id)` => `expect(original).toBeTruthy()` :: no compara el id
- malo: `toBe(5980000)` => `toBe(5960000)` :: espera el doble cobro
- pista: Guarda el `id` de la primera recarga: lo necesitas para comparar con `original`.
- pista: Para el otro celular usa spread: copia la recarga y cambia solo `celular`.
- pista: 6000000 menos una sola recarga de 20000 da 5980000. Consulta `/api/comercio` después del rechazo.
explica: El 409 es lo que se ve. El saldo es lo que se paga. Una operación rechazada que igual mueve plata es de los defectos más caros, y solo aparece si vas a mirar.

## Computador
1. Abre `lecciones/07-post-y-datos/ejercicio.spec.js` y completa las dos pruebas.
2. Ejecuta y comprueba:

```bash
npx playwright test lecciones/07
```
```bash
npm run comprobar 7
```

3. Mira qué pasa cuando la clave no es la correcta. Con el servicio apagado, define otra solo para las pruebas:

En **Mac**:

```bash
TOKEN_COMERCIO=otra npx playwright test lecciones/07
```

En **Windows (PowerShell)**:

```powershell
$env:TOKEN_COMERCIO="otra"; npx playwright test lecciones/07; Remove-Item Env:TOKEN_COMERCIO
```

**Resultado esperado:** `2 passed` y `Lección 7: aprobada`. En el paso 3 también pasan, porque el servicio local se enciende con esa misma variable: el código no cambió y la clave sí. Esa es la gracia.

**Si falla:** `Received: 401` indica que el servicio ya estaba encendido con otra clave. Cierra la terminal donde corre `npm run servidor` y repite.

## Lider
Prueba lista para subir al repositorio. Funciona perfecto.

```js
import { test, expect } from '@playwright/test';

test('consulta el saldo y hace una recarga', async ({ request }) => {
  const respuesta = await request.post('/api/recargas', {
    headers: { Authorization: 'Bearer 8f2c91aa-prod' },
    data: { celular: '3000000005', valor: 5000 },
  });
  expect(respuesta.status()).toBe(201);
});
```
lineas: 5
pista: Imagina este archivo en un repositorio público. ¿Qué línea te quitaría el sueño?

La clave está escrita en el archivo, y termina en `prod`. Son dos problemas por el precio de uno: cualquiera con acceso al repositorio la tiene, y las pruebas crean recargas donde no deberían.

```js
headers: { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` },
```

Si ya se subió: avisa, haz que la reemplacen y después corrige el código. Borrar la línea no la saca del historial.

**Regla para revisar:** busca `Bearer`, `password`, `token` y `secret` seguidos de un valor escrito. No deberían existir.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `{ celular: '...', valor: 20000 }` | Un objeto con datos |
| `request.post(ruta, { headers, data })` | Enviar una operación |
| `{ headers }` | Forma corta de `{ headers: headers }` |
| `{ ...recarga, valor: 500 }` | Copiar y cambiar un campo |
| `process.env.TOKEN_COMERCIO` | Leer una clave desde el entorno |
| `toMatchObject({ estado: 'APROBADA' })` | Verificar los campos que importan |

**Para llevar:** en un rechazo revisa tres cosas: el código, la razón y que no haya movido plata.
