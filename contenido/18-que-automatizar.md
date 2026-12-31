leccion: 18
titulo: Qué automatizar y qué no
minutos: 45
objetivo: Decidir con criterio qué se automatiza y conservar el vínculo entre criterio, caso y prueba.
sintaxis: annotation, test.step, etiquetas por riesgo y mensajes que explican el fallo
practica: Del caso de prueba al código, con trazabilidad

## Lograr
Vas a escoger qué casos vale la pena automatizar, justificarlo en una frase y llevar un caso escrito al código sin perderle el rastro.

**En qué situación real sirve.** Alguien pide «el 100 % automatizado». Nadie define 100 % de qué. Tres meses después hay 400 pruebas, 60 fallan «pero siempre fallan» y nadie sabe si el límite diario está cubierto.

### Automatiza cuando
- Se repite en cada versión.
- El resultado esperado es exacto: un código, un saldo, un mensaje.
- El riesgo es alto: dinero, datos o algo que no se puede deshacer.
- Hay muchos datos para la misma regla.

### Déjalo manual cuando
- Se necesita juicio: si un mensaje se entiende, si algo se siente confuso.
- La historia todavía cambia cada dos días.
- Se hace una vez y ya.
- Preparar la automatización cuesta más que todas las veces que se va a ejecutar.

Manual no significa «sin importancia». Explorar es la parte que encuentra lo que nadie escribió.

## Ejemplo
El caso, como está en la hoja de casos:

| Campo | Valor |
|---|---|
| Id | CP-07 |
| Criterio | CA3. Un código se usa una sola vez |
| Precondición | Código de $ 50.000 ya retirado |
| Pasos | Intentar el retiro otra vez |
| Esperado | 409 `CODIGO_USADO` y el saldo no cambia |

Y el mismo caso en código:

```js ejemplo archivo=tests/retiros.spec.js
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('CP-07 rechaza un código que ya se usó', {
  tag: ['@retiros', '@critico'],
  annotation: { type: 'criterio', description: 'CA3. Un código se usa una sola vez' },
}, async ({ request }) => {
  let data;

  await test.step('Dado un código de $ 50.000 ya retirado', async () => {
    await request.post('/api/reinicio');
    const generado = await request.post('/api/retiros/codigos', { headers, data: { celular: '3000000001', valor: 50000 } });
    const { codigo } = await generado.json();
    data = { codigo, valor: 50000 };
    const primero = await request.post('/api/retiros', { headers, data });
    expect(primero.status(), 'primer retiro').toBe(201);
  });

  await test.step('Cuando se intenta otra vez, entonces lo rechaza', async () => {
    const segundo = await request.post('/api/retiros', { headers, data });
    expect(segundo.status(), 'segundo retiro').toBe(409);
  });

  await test.step('Y el saldo solo cambió una vez', async () => {
    const comercio = await request.get('/api/comercio');
    const { saldo } = await comercio.json();
    expect(saldo, 'saldo del comercio').toBe(6050000);
  });
});
```

## Sintaxis
### El id en el título: `'CP-07 rechaza…'`
Qué es: El mismo identificador que tiene el caso en tu hoja o herramienta de gestión.
Por qué va ahí: El título aparece en la terminal, en el reporte y en la ejecución automática. Con `--grep "CP-07"` corres solo ese caso.
Variantes: Si un caso necesita varias pruebas: `CP-07a`, `CP-07b`, o el mismo id con títulos distintos.
Si falta: Cuando algo falla, hay que adivinar qué criterio quedó sin cubrir. Es una reunión que se podía evitar.

### `annotation: { type, description }`
Qué es: Una nota con tipo y descripción que queda en el reporte HTML.
Por qué va ahí: Va en el mismo objeto que `tag`, entre el título y la función. Los nombres del tipo los decides tú: `criterio`, `historia`, `defecto`.
Variantes: Una lista para varias: `annotation: [{ ... }, { ... }]`.
Si falta: La prueba corre igual. Lo que se pierde es saber por qué existe.

### `tag: ['@retiros', '@critico']`
Qué es: Varias etiquetas, en una lista. Una dice de qué trata y la otra, el riesgo.
Por qué va ahí: Permite correr lo crítico en cada cambio y el resto en la noche.
Variantes: Pocas y acordadas por el equipo.
Si falta: Con 30 etiquetas distintas, filtrar cuesta más que correr todo.

### `await test.step('nombre', async () => { })`
Qué es: Le pone nombre a un grupo de acciones. El reporte y la traza lo muestran como un paso.
Por qué va ahí: Convierte el Dado, Cuando y Entonces en algo que se ve al fallar. Lleva `await` porque adentro hay acciones.
Variantes: Puede entregar un valor: `const codigo = await test.step('...', async () => { ... return codigo; });`.
Si falta: Sin `await`, la prueba podría terminar antes que el paso. Si no usas pasos, no pasa nada: en pruebas cortas sobran.

### `let data;` fuera de los pasos
Qué es: Un nombre sin valor todavía. Lo que se crea con `const` dentro de un paso no existe afuera.
Por qué va ahí: El segundo paso necesita los datos que preparó el primero.
Variantes: Entregar el valor con `return` desde el paso.
Si falta: `ReferenceError: data is not defined`.

### Trazabilidad
Qué es: Poder ir del criterio al caso, del caso a la prueba y de la prueba al resultado. Y también al revés.
Por qué va ahí: Responde las dos preguntas que siempre llegan tarde: «¿eso está probado?» y «¿puedo borrar esta prueba?».
Variantes: Una lista en código, una hoja o una herramienta. Lo importante es que el id sea el mismo.
Si falta: Queda la memoria de alguien. Ese alguien sale a vacaciones.

## Predice
Un equipo tiene 10 criterios y 200 pruebas automatizadas, todas en verde. ¿Qué puedes asegurar?

- [ ] Que los 10 criterios están cubiertos :: Las 200 podrían ser del mismo criterio, con distintos datos.
- [ ] Que hay 20 pruebas por criterio :: Es el promedio. Al criterio con cero pruebas el promedio no le ayuda.
- [x] Que esas 200 comprobaciones pasaron, y nada más :: Sin vínculo entre criterio y prueba, la cantidad no dice qué se cubrió. Doscientas es un número, no una respuesta.
- [ ] Que no hay defectos :: Las pruebas muestran defectos presentes. No demuestran que no existan.

## Ejercicio 1 | completar | Que no se pierda el rastro
Lleva este caso al código: **CP-12**, criterio **CA2**: «La recarga aprobada descuenta el saldo». Completa el id, la nota y los pasos.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('____ la recarga aprobada descuenta el saldo', {
  tag: '@recargas',
  ____: { type: 'criterio', description: '____' },
}, async ({ request }) => {
  await test.step('Dado un comercio con saldo inicial', async () => {
    await request.post('/api/reinicio');
  });

  await test.____('Cuando recarga 20.000, entonces queda en 5.980.000', async () => {
    const data = { celular: '3000000001', valor: 20000 };
    const respuesta = await request.post('/api/recargas', { headers, data });
    expect(respuesta.status()).toBe(201);
    const { saldoComercio } = await respuesta.json();
    expect(saldoComercio).toBe(____);
  });
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('CP-12 la recarga aprobada descuenta el saldo', {
  tag: '@recargas',
  annotation: { type: 'criterio', description: 'CA2' },
}, async ({ request }) => {
  await test.step('Dado un comercio con saldo inicial', async () => {
    await request.post('/api/reinicio');
  });

  await test.step('Cuando recarga 20.000, entonces queda en 5.980.000', async () => {
    const data = { celular: '3000000001', valor: 20000 };
    const respuesta = await request.post('/api/recargas', { headers, data });
    expect(respuesta.status()).toBe(201);
    const { saldoComercio } = await respuesta.json();
    expect(saldoComercio).toBe(5980000);
  });
});
```
```js comprobar
{ revisa(r) { const p = r.pruebas[0]; if (!/\bCP-12\b/.test(p.titulo)) return 'El título debe llevar el id del caso: `CP-12`.'; const n = p.anotaciones.find((a) => a.type === 'criterio'); if (!n) return 'Falta la nota con tipo `criterio`.'; if (!/\bCA2\b/.test(n.description || '')) return 'La nota debe decir qué criterio cubre: `CA2`.'; return null; }, mutantes: [M.cuerpo('el saldo no cambie', 'POST /api/recargas', (c) => { c.saldoComercio = 6000000; }), M.status('la recarga responda 500', 'POST /api/recargas', 500)] }
```
- malo: `annotation:` => `annotations:` :: nombre equivocado, no se registra
- malo: `'CA2'` => `'pendiente'` :: no dice qué criterio cubre
- malo: `'CP-12 la` => `'La` :: título sin id
- pista: El id va al comienzo del título, tal como está en el caso.
- pista: La nota se escribe con `annotation`, en singular.
- pista: `CP-12`, `annotation`, `CA2`, `step` y `5980000`.
explica: Playwright no se queja si escribes `annotations`: la ignora. El reporte sale sin la nota y nadie lo nota hasta la auditoría.

## Ejercicio 2 | corregir | El caso dice una cosa
El caso:

- **CP-21** · **CA5** · Una recarga por debajo del mínimo (1.000) se rechaza con 422 `VALOR_FUERA_DE_LIMITE` y **no mueve el saldo** (6.000.000).

La prueba está en verde, pero no comprueba ese caso. Corrígela, incluida la trazabilidad.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('CP-12 recarga mínima', {
  annotation: { type: 'criterio', description: 'CA2' },
}, async ({ request }) => {
  await request.post('/api/reinicio');
  const data = { celular: '3000000001', valor: 1000 };
  const respuesta = await request.post('/api/recargas', { headers, data });
  expect(respuesta.status()).not.toBe(500);
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('CP-21 rechaza una recarga por debajo del mínimo', {
  annotation: { type: 'criterio', description: 'CA5' },
}, async ({ request }) => {
  await request.post('/api/reinicio');
  const data = { celular: '3000000001', valor: 999 };
  const respuesta = await request.post('/api/recargas', { headers, data });
  expect(respuesta.status()).toBe(422);
  const { codigo } = await respuesta.json();
  expect(codigo).toBe('VALOR_FUERA_DE_LIMITE');

  const comercio = await request.get('/api/comercio');
  const { saldo } = await comercio.json();
  expect(saldo).toBe(6000000);
});
```
```js comprobar
{ revisa(r) { const p = r.pruebas.find((x) => /\bCP-21\b/.test(x.titulo)); if (!p) return 'El título debe llevar el id del caso: `CP-21`.'; if (!p.anotaciones.some((a) => /\bCA5\b/.test(a.description || ''))) return 'La nota todavía apunta a otro criterio.'; return null; }, mutantes: [M.regla('se acepte una recarga de 999', { minimoRecarga: 999 }), M.cuerpo('el rechazo llegue con otra razón', 'POST /api/recargas', (c) => { if (c.codigo) c.codigo = 'ERROR'; }), M.respuesta('el rechazo mueva el saldo', 'POST /api/recargas', (r, p, e) => { if (r.status === 422) e.saldo -= 999; return r; })] }
```
- malo: `valor: 999` => `valor: 500` :: no prueba el borde del límite
- malo: `description: 'CA5'` => `description: 'CA2'` :: apunta a otro criterio
- malo: `  expect(saldo).toBe(6000000);\n` => `` :: no revisa el saldo
- pista: Compara el caso con la prueba, campo por campo: id, criterio, dato y resultado.
- pista: El dato que prueba el límite por debajo es 999. Con 1000 debe aprobarse.
- pista: Son tres verificaciones: 422, `codigo` y el saldo consultado en `/api/comercio`.
explica: La prueba original hacía una recarga válida y celebraba que no fuera un 500. Tenía id, criterio y color verde. Solo le faltaba probar algo.

## Ejercicio 3 | escribir | Del caso al código
Automatiza este caso completo:

| Campo | Valor |
|---|---|
| Id | CP-30 |
| Criterio | CA4 |
| Precondición | Recaudo `REF-1003`, ya pagado. Datos reiniciados |
| Pasos | Enviar un pago de 320000 |
| Esperado | 409, `codigo` `RECAUDO_YA_PAGADO`, saldo en 6.000.000 |

Incluye el id en el título, la nota de criterio y la etiqueta `@critico`.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('CP-30 no permite pagar dos veces un recaudo', {
  tag: '@critico',
  annotation: { type: 'criterio', description: 'CA4' },
}, async ({ request }) => {
  await request.post('/api/reinicio');

  const pago = await request.post('/api/pagos', { headers, data: { referencia: 'REF-1003', valor: 320000 } });
  expect(pago.status()).toBe(409);
  const { codigo } = await pago.json();
  expect(codigo).toBe('RECAUDO_YA_PAGADO');

  const comercio = await request.get('/api/comercio');
  const { saldo } = await comercio.json();
  expect(saldo).toBe(6000000);
});
```
```js comprobar
{ revisa(r) { const p = r.pruebas.find((x) => /\bCP-30\b/.test(x.titulo)); if (!p) return 'El título debe llevar el id `CP-30`.'; if (!p.etiquetas.includes('@critico')) return 'Falta la etiqueta `@critico`.'; if (!p.anotaciones.some((a) => a.type === 'criterio' && /\bCA4\b/.test(a.description || ''))) return 'Falta la nota de tipo `criterio` con `CA4`.'; return null; }, mutantes: [M.status('el pago repetido se apruebe', 'POST /api/pagos', 201), M.cuerpo('el rechazo llegue con otra razón', 'POST /api/pagos', (c) => { if (c.codigo) c.codigo = 'ERROR'; }), M.respuesta('el rechazo descuente el saldo', 'POST /api/pagos', (r, p, e) => { if (r.status === 409) e.saldo -= 320000; return r; })] }
```
- malo: `  tag: '@critico',\n` => `` :: sin etiqueta de riesgo
- malo: `  expect(codigo).toBe('RECAUDO_YA_PAGADO');\n` => `` :: no revisa la razón
- malo: `  expect(saldo).toBe(6000000);\n` => `` :: no revisa el saldo
- pista: El objeto con `tag` y `annotation` va entre el título y la función.
- pista: Cada parte de «Esperado» es un `expect`: son tres.
- pista: El saldo se consulta después, con `GET /api/comercio`.
explica: El caso ya traía todo lo necesario. Cuando un caso no se puede llevar a código, casi siempre es porque «Esperado» dice «funciona correctamente».

## Ejercicio 4 | reto | El criterio, por escrito
Tu equipo acordó estas reglas. Se aplican **en este orden**: la primera que se cumpla decide.

1. Si la regla de negocio todavía cambia (`estable` es `false`): `'esperar'`.
2. Si necesita juicio humano (`requiereJuicio` es `true`): `'manual'`.
3. Si el `riesgo` es `'alto'`: `'automatizar'`.
4. Si se ejecuta **4 o más** veces al mes (`vecesAlMes`): `'automatizar'`.
5. En los demás casos: `'manual'`.

Escribe la función `decidir(caso)` y expórtala. Recibe un objeto así: `{ estable: true, requiereJuicio: false, riesgo: 'alto', vecesAlMes: 1 }`.

archivo: ayudas/decidir.js

```js inicial
export function decidir(caso) {

}
```
```js solucion
export function decidir(caso) {
  if (!caso.estable) {
    return 'esperar';
  }
  if (caso.requiereJuicio) {
    return 'manual';
  }
  if (caso.riesgo === 'alto' || caso.vecesAlMes >= 4) {
    return 'automatizar';
  }
  return 'manual';
}
```
```js oculta
import { test, expect } from '@playwright/test';
import { decidir } from '../ayudas/decidir.js';

const casos = [
  { nombre: 'inestable, aunque el riesgo sea alto', caso: { estable: false, requiereJuicio: false, riesgo: 'alto', vecesAlMes: 20 }, esperado: 'esperar' },
  { nombre: 'inestable y con juicio humano', caso: { estable: false, requiereJuicio: true, riesgo: 'bajo', vecesAlMes: 1 }, esperado: 'esperar' },
  { nombre: 'con juicio humano, aunque el riesgo sea alto', caso: { estable: true, requiereJuicio: true, riesgo: 'alto', vecesAlMes: 20 }, esperado: 'manual' },
  { nombre: 'riesgo alto y poco frecuente', caso: { estable: true, requiereJuicio: false, riesgo: 'alto', vecesAlMes: 1 }, esperado: 'automatizar' },
  { nombre: 'riesgo bajo, 4 veces al mes', caso: { estable: true, requiereJuicio: false, riesgo: 'bajo', vecesAlMes: 4 }, esperado: 'automatizar' },
  { nombre: 'riesgo bajo, 3 veces al mes', caso: { estable: true, requiereJuicio: false, riesgo: 'bajo', vecesAlMes: 3 }, esperado: 'manual' },
  { nombre: 'riesgo medio, 12 veces al mes', caso: { estable: true, requiereJuicio: false, riesgo: 'medio', vecesAlMes: 12 }, esperado: 'automatizar' },
];

for (const { nombre, caso, esperado } of casos) {
  test(nombre, async () => {
    expect(decidir(caso)).toBe(esperado);
  });
}
```
```js comprobar
({})
```
- malo: `vecesAlMes >= 4` => `vecesAlMes > 4` :: excluye el límite
- malo: `  if (!caso.estable) {\n    return 'esperar';\n  }\n` => `` :: ignora la primera regla
- malo: `caso.riesgo === 'alto' || caso` => `caso.riesgo === 'alto' && caso` :: exige las dos condiciones
- pista: Cada regla es un `if` con su `return`. Como `return` termina la función, el orden queda garantizado.
- pista: `!caso.estable` significa «no es estable».
- pista: Las reglas 3 y 4 pueden ir juntas con `||`, que significa «o».
explica: Las reglas son inventadas y las de tu equipo serán otras. Lo que sirve es tenerlas escritas: discutir un número es más corto que discutir una opinión.

## Computador
1. Abre `lecciones/18-que-automatizar`. En `casos.js` hay seis casos: decide cuáles automatizar y escribe el motivo de cada decisión.
2. En `ejercicio.spec.js`, automatiza **todos** los que marcaste con `automatizar: true`, con su id en el título.
3. Ejecuta solo uno por su id y después comprueba:

```bash
npx playwright test lecciones/18 --grep "CP-01"
```
```bash
npm run comprobar 18
```

4. Abre el reporte y busca la nota de criterio en el detalle de la prueba:

```bash
npx playwright show-report
```

**Resultado esperado:** `Lección 18: aprobada`. La comprobación revisa que cada caso marcado tenga su prueba y que ninguna prueba quede sin caso.

**Si falla:** el mensaje dice qué id quedó suelto. Revisa que esté escrito igual en los dos archivos.

## Lider
Entregan esta matriz con el mensaje «todo cubierto».

```js
export const casos = [
  { id: 'CP-01', criterio: 'CA1', titulo: 'Genera un código válido', automatizar: true, motivo: 'Se ejecuta en cada versión' },
  { id: 'CP-02', criterio: 'CA1', titulo: 'Rechaza un valor sobre el máximo', automatizar: true, motivo: 'Límite de dinero' },
  { id: 'CP-03', criterio: 'CA2', titulo: 'El retiro funciona correctamente', automatizar: true, motivo: 'Es importante' },
  { id: 'CP-04', criterio: 'CA4', titulo: 'Rechaza un código vencido', automatizar: true, motivo: 'Regla exacta y repetible' },
];
```
lineas: 4
pista: Lee cada título e imagina el `expect`. ¿Con cuál no puedes?

«Funciona correctamente» no se puede verificar: no dice qué código, qué saldo ni qué mensaje. Y «es importante» no es un motivo, es un deseo.

```js
{ id: 'CP-03', criterio: 'CA2', titulo: 'El retiro aprobado suma su valor al saldo del comercio', automatizar: true, motivo: 'Mueve dinero y el resultado es exacto' },
```

Además falta CA3, que nadie mencionó. Los huecos no aparecen en la lista: hay que buscarlos contra los criterios.

**Regla para revisar:** si del título no sale un `expect`, el caso no está terminado.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `test('CP-07 ...', { }, async () => { })` | Id del caso en el título |
| `annotation: { type: 'criterio', description: 'CA3' }` | Nota en el reporte |
| `tag: ['@retiros', '@critico']` | Tema y riesgo |
| `await test.step('Dado...', async () => { })` | Pasos con nombre |

| Automatizar | Dejar manual |
|---|---|
| Repetitivo, exacto, riesgoso | Exploratorio, de juicio, de una sola vez |
| Muchos datos para una regla | Reglas que cambian cada semana |

**Para llevar:** el porcentaje de automatización no dice nada si nadie sabe qué quedó por fuera.
