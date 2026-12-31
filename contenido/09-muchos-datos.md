leccion: 9
titulo: Una prueba, muchos datos
minutos: 45
objetivo: Convertir particiones, valores límite y tablas de decisión en pruebas.
sintaxis: for...of, listas de objetos, pruebas dentro de un ciclo, if
practica: Comisiones, límites y reglas de retiro con datos en tabla

## Lograr
Vas a escribir una sola prueba y a ejecutarla con muchos datos, cada uno con su propio resultado en el reporte.

**En qué situación real sirve.** Diseñaste una tabla de decisión impecable. Terminó en una hoja de cálculo llamada `casos_final_v3_ahora_sí`. Aquí esa tabla se ejecuta.

Las técnicas ya las conoces. Lo nuevo es dónde se escriben:

| Técnica | En el código |
|---|---|
| Partición de equivalencia | Un objeto de la lista por cada partición |
| Valores límite | Un objeto por cada borde y su vecino |
| Tabla de decisión | Un objeto por cada regla (columna) |

## Ejemplo
La comisión depende del valor: hasta $ 200.000 cuesta 1.500; hasta $ 1.000.000, 3.000; por encima, 4.500.

```js ejemplo archivo=tests/comisiones.spec.js
import { test, expect } from '@playwright/test';

const casos = [
  { valor: 1000, comision: 1500, nota: 'mínimo permitido' },
  { valor: 200000, comision: 1500, nota: 'último de la primera franja' },
  { valor: 200001, comision: 3000, nota: 'primero de la segunda franja' },
  { valor: 1000000, comision: 3000, nota: 'último de la segunda franja' },
  { valor: 1000001, comision: 4500, nota: 'primero de la tercera franja' },
];

for (const { valor, comision, nota } of casos) {
  test(`cobra ${comision} por pagar ${valor}: ${nota}`, async ({ request }) => {
    const respuesta = await request.get('/api/comisiones', { params: { valor } });
    expect(respuesta.status()).toBe(200);
    const cuerpo = await respuesta.json();
    expect(cuerpo.comision).toBe(comision);
  });
}
```

## Sintaxis
### Lista de objetos: `[{ ... }, { ... }]`
Qué es: Una lista donde cada elemento es un caso, con sus datos de entrada y su resultado esperado.
Por qué va ahí: Separa los datos de los pasos. Agregar un caso es agregar una línea.
Variantes: Un campo `nota` que explique por qué existe ese caso. En seis meses lo vas a agradecer.
Si falta: Sin coma entre objetos, `SyntaxError: Unexpected token, expected ","`.

### `for (const caso of casos) { }`
Qué es: Repite el bloque una vez por elemento. En cada vuelta, `caso` vale uno distinto.
Por qué va ahí: Está **fuera** de `test`, para que cada vuelta cree una prueba independiente.
Variantes: Desestructurando: `for (const { valor, comision } of casos)`. Si el ciclo va *dentro* de una sola prueba, el primer fallo detiene los demás datos.
Si falta: Con `in` en lugar de `of` recibes posiciones (`'0'`, `'1'`…) y no elementos. Los campos quedan en `undefined`.

### El título con datos
Qué es: Una plantilla que incluye el dato del caso.
Por qué va ahí: Playwright exige títulos distintos en un mismo archivo, y tú necesitas saber cuál falló.
Variantes: El identificador del caso: `` `${id} rechaza ${valor}` ``.
Si falta: `Error: duplicate test title`. Tiene razón: cinco fallos llamados «valida comisión» no ayudan a nadie.

### El resultado esperado, escrito a mano
Qué es: `comision: 1500` está en la tabla. No se calcula en la prueba.
Por qué va ahí: Viene de la regla de negocio, no del código que estás probando.
Variantes: Si son demasiados datos, pueden vivir en un archivo JSON aparte.
Si falta: Si copias la fórmula del servicio en la prueba, copias también su error. Los dos se equivocan juntos y todo queda en verde.

### `if`
Qué es: Ejecuta un bloque solo si la condición es verdadera.
Por qué va ahí: No está en el ejemplo, y es a propósito. Una prueba debe saber de antemano qué espera.
Variantes: `if (...) { } else { }`. Es razonable en funciones de ayuda; sospechoso alrededor de un `expect`.
Si falta: Si dudas entre dos resultados, son dos casos: ponlos en la tabla con su esperado.

## Predice
La lista tiene dos casos y el segundo valor esperado está mal: debería ser 3000. ¿Qué muestra el resultado?

```js correr
import { test, expect } from '@playwright/test';

const casos = [
  { valor: 200000, comision: 1500 },
  { valor: 200001, comision: 1500 },
];

for (const { valor, comision } of casos) {
  test(`comisión de ${valor}`, async ({ request }) => {
    const respuesta = await request.get('/api/comisiones', { params: { valor } });
    const cuerpo = await respuesta.json();
    expect(cuerpo.comision).toBe(comision);
  });
}
```

- [ ] Una prueba fallida :: El `test` está dentro del ciclo: se crea uno por vuelta.
- [x] Una prueba aprobada y una fallida :: Cada dato es una prueba con su propio resultado. En el reporte se ve exactamente cuál valor falló.
- [ ] Dos fallidas: el error detiene todo :: Un fallo solo detiene su propia prueba.
- [ ] Error por título repetido :: El título incluye `${valor}`, que cambia en cada vuelta.

## Ejercicio 1 | completar | De la tabla al ciclo
Completa la prueba para que recorra los casos.

```js inicial
import { test, expect } from '@playwright/test';

const casos = [
  { referencia: 'REF-1001', estado: 'PENDIENTE' },
  { referencia: 'REF-1003', estado: 'PAGADO' },
  { referencia: 'REF-1004', estado: 'VENCIDO' },
];

____ (const { referencia, ____ } ____ casos) {
  test(`${referencia} está ${estado}`, async ({ request }) => {
    const respuesta = await request.get(`/api/recaudos/${____}`);
    const recaudo = await respuesta.json();
    expect(recaudo.estado).toBe(estado);
  });
}
```
```js solucion
import { test, expect } from '@playwright/test';

const casos = [
  { referencia: 'REF-1001', estado: 'PENDIENTE' },
  { referencia: 'REF-1003', estado: 'PAGADO' },
  { referencia: 'REF-1004', estado: 'VENCIDO' },
];

for (const { referencia, estado } of casos) {
  test(`${referencia} está ${estado}`, async ({ request }) => {
    const respuesta = await request.get(`/api/recaudos/${referencia}`);
    const recaudo = await respuesta.json();
    expect(recaudo.estado).toBe(estado);
  });
}
```
```js comprobar
{ minimo: 3, mutantes: [M.cuerpo('un recaudo vencido aparezca PENDIENTE', 'GET /api/recaudos/:id', (c) => { if (c.estado === 'VENCIDO') c.estado = 'PENDIENTE'; }), M.cuerpo('un recaudo pagado aparezca PENDIENTE', 'GET /api/recaudos/:id', (c) => { if (c.estado === 'PAGADO') c.estado = 'PENDIENTE'; }), M.cuerpo('un recaudo pendiente aparezca PAGADO', 'GET /api/recaudos/:id', (c) => { if (c.estado === 'PENDIENTE') c.estado = 'PAGADO'; })] }
```
- malo: `} of casos` => `} in casos` :: recorre posiciones
- malo: `${referencia} está ${estado}` => `consulta el estado` :: título repetido
- malo: `toBe(estado)` => `toBe(recaudo.estado)` :: compara el dato consigo mismo
- pista: La estructura es la del ejemplo: una palabra para repetir y otra antes de la lista.
- pista: Mira qué nombres se usan dentro de la prueba: todos deben salir del objeto.
- pista: `for`, `estado`, `of` y `referencia`.
explica: Se crean tres pruebas independientes. Si mañana aparece un estado nuevo, agregas una línea a la tabla y no tocas los pasos.

## Ejercicio 2 | corregir | La tabla que nadie revisó
Regla: los pagos van de $ 1.000 a $ 2.000.000, **ambos incluidos**. La prueba tiene tres problemas: dos datos de la tabla contradicen la regla y el título no sirve.

```js inicial
import { test, expect } from '@playwright/test';

const casos = [
  { valor: 999, status: 422 },
  { valor: 1000, status: 422 },
  { valor: 2000000, status: 200 },
  { valor: 2000001, status: 200 },
];

for (const { valor, status } of casos) {
  test('valida el valor', async ({ request }) => {
    const respuesta = await request.get('/api/comisiones', { params: { valor } });
    expect(respuesta.status()).toBe(status);
  });
}
```
```js solucion
import { test, expect } from '@playwright/test';

const casos = [
  { valor: 999, status: 422 },
  { valor: 1000, status: 200 },
  { valor: 2000000, status: 200 },
  { valor: 2000001, status: 422 },
];

for (const { valor, status } of casos) {
  test(`responde ${status} con valor ${valor}`, async ({ request }) => {
    const respuesta = await request.get('/api/comisiones', { params: { valor } });
    expect(respuesta.status()).toBe(status);
  });
}
```
```js comprobar
{ minimo: 4, mutantes: [M.regla('el mínimo suba a 1.001', { minimoPago: 1001 }), M.regla('el mínimo baje a 999', { minimoPago: 999 }), M.regla('el máximo baje un peso', { maximoPago: 1999999 }), M.regla('el máximo suba un peso', { maximoPago: 2000001 })] }
```
- malo: `  { valor: 1000, status: 200 },\n` => `` :: quita el caso que fallaba
- malo: `{ valor: 2000001, status: 422 }` => `{ valor: 3000000, status: 422 }` :: se aleja del borde
- malo: `responde ${status} con valor ${valor}` => `responde ${status}` :: títulos repetidos
- pista: El primer mensaje es `duplicate test title`. ¿Qué dato haría distinto cada título?
- pista: «Ambos incluidos» significa que 1000 y 2000000 se aceptan.
- pista: 1000 da 200 y 2000001 da 422. Título: `` `responde ${status} con valor ${valor}` ``.
explica: Cuando una prueba de datos falla, la primera sospechosa es la tabla. Corregirla según la regla está bien. Corregirla para que coincida con lo que responde el servicio es maquillaje.

## Ejercicio 3 | escribir | Límites de una recarga
Regla: una recarga va de $ 1.000 a $ 100.000, ambos incluidos. Dentro del rango responde **201**; fuera, **422**.

Escribe las pruebas con una tabla y un ciclo, usando **valores límite**. Reinicia los datos en cada prueba y usa el celular `3000000001`.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

const casos = [

];

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

const casos = [
  { valor: 999, status: 422 },
  { valor: 1000, status: 201 },
  { valor: 100000, status: 201 },
  { valor: 100001, status: 422 },
];

for (const { valor, status } of casos) {
  test(`recarga de ${valor} responde ${status}`, async ({ request }) => {
    await request.post('/api/reinicio');
    const respuesta = await request.post('/api/recargas', {
      headers,
      data: { celular: '3000000001', valor },
    });
    expect(respuesta.status()).toBe(status);
  });
}
```
```js comprobar
{ minimo: 4, mutantes: [M.regla('se acepten recargas de 999', { minimoRecarga: 999 }), M.regla('se rechacen recargas de 1.000', { minimoRecarga: 1001 }), M.regla('se rechacen recargas de 100.000', { maximoRecarga: 99999 }), M.regla('se acepten recargas de 100.001', { maximoRecarga: 100001 })] }
```
- malo: `valor: 999,` => `valor: 500,` :: lejos del borde inferior
- malo: `  { valor: 100000, status: 201 },\n` => `` :: falta un borde
- malo: `valor: 100001` => `valor: 200000` :: lejos del borde superior
- pista: Cada límite necesita dos valores: el último que pasa y el primero que no.
- pista: Son cuatro casos. El ciclo es el del ejercicio 2, cambiando la petición por un POST.
- pista: 999 y 100001 dan 422; 1000 y 100000 dan 201.
explica: Cuatro datos alcanzan para vigilar los dos límites. Probar 50.000 además es válido, pero ningún defecto de borde se deja ver desde allá.

## Ejercicio 4 | reto | Tabla de decisión para el retiro
Reglas para generar un código (`POST /api/retiros/codigos` con `celular` y `valor`):

| Condición | R1 | R2 | R3 | R4 |
|---|---|---|---|---|
| Menor que $ 10.000 | Sí | No | No | No |
| Mayor que $ 600.000 | No | Sí | No | No |
| Múltiplo de $ 10.000 | – | – | No | Sí |
| **Código HTTP** | 422 | 422 | 422 | **201** |
| **`codigo` del cuerpo** | `VALOR_FUERA_DE_LIMITE` | `VALOR_FUERA_DE_LIMITE` | `VALOR_NO_MULTIPLO` | – |

Escribe los casos necesarios para detectar cualquier límite corrido. Ojo: dos reglas responden 422, así que verifica también `codigo`, que dice cuál de las dos actuó.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

const aprobados = [10000, 600000];
const rechazados = [
  { valor: 0, codigo: 'VALOR_FUERA_DE_LIMITE' },
  { valor: 610000, codigo: 'VALOR_FUERA_DE_LIMITE' },
  { valor: 15000, codigo: 'VALOR_NO_MULTIPLO' },
];

for (const valor of aprobados) {
  test(`genera código por ${valor}`, async ({ request }) => {
    const data = { celular: '3000000001', valor };
    const respuesta = await request.post('/api/retiros/codigos', { headers, data });
    expect(respuesta.status()).toBe(201);
  });
}

for (const { valor, codigo } of rechazados) {
  test(`rechaza ${valor} con ${codigo}`, async ({ request }) => {
    const data = { celular: '3000000001', valor };
    const respuesta = await request.post('/api/retiros/codigos', { headers, data });
    expect(respuesta.status()).toBe(422);
    const cuerpo = await respuesta.json();
    expect(cuerpo.codigo).toBe(codigo);
  });
}
```
```js comprobar
{ minimo: 5, mutantes: [M.regla('el mínimo suba a 20.000', { minimoRetiro: 20000 }), M.regla('no se aplique el mínimo', { minimoRetiro: 0 }), M.regla('el máximo baje a 590.000', { maximoRetiro: 590000 }), M.regla('el máximo suba a 610.000', { maximoRetiro: 610000 }), M.regla('se acepten múltiplos de 5.000', { multiploRetiro: 5000 }), M.cuerpo('el rechazo por múltiplo llegue con otra razón', 'POST /api/retiros/codigos', (c) => { if (c.codigo === 'VALOR_NO_MULTIPLO') c.codigo = 'VALOR_FUERA_DE_LIMITE'; })] }
```
- malo: `    const cuerpo = await respuesta.json();\n    expect(cuerpo.codigo).toBe(codigo);\n` => `` :: solo mira el 422, sin la razón
- malo: `  { valor: 610000, codigo: 'VALOR_FUERA_DE_LIMITE' },\n` => `` :: falta el borde superior
- malo: `valor: 15000` => `valor: 10001` :: un múltiplo de 5.000 se le escapa
- malo: `[10000, 600000]` => `[50000, 300000]` :: aprueba solo valores cómodos
- pista: Haz una lista de aprobados y otra de rechazados, con un ciclo para cada una.
- pista: ¿Cuál es el múltiplo de 10.000 justo por debajo de 10.000? ¿Y justo por encima de 600.000?
- pista: Aprobados: 10000 y 600000. Rechazados: 0 y 610000 por límite, y 15000 por múltiplo.
explica: 600.001 incumple dos reglas a la vez. Si solo verificas el 422, el límite puede estar roto y el rechazo por múltiplo lo tapa. Dos defensas: verificar `codigo` y elegir datos como 610.000, que incumplen **una sola** regla.

## Computador
1. Abre `lecciones/09-muchos-datos/ejercicio.spec.js` y completa la tabla.
2. Ejecuta:

```bash
npx playwright test lecciones/09
```

3. Corre un solo dato, filtrando por su título:

```bash
npx playwright test lecciones/09 --grep 200001
```

4. Comprueba:

```bash
npm run comprobar 9
```

**Resultado esperado:** una línea por cada dato y `Lección 9: aprobada`.

**Si falla:** `duplicate test title` indica que falta el dato en el título. Si `comprobar` dice que un límite se corre y no lo notas, agrega el vecino que falta.

## Lider
Cubre todas las franjas de comisión en un solo ciclo. Elegante y en verde.

```js
import { test, expect } from '@playwright/test';

const casos = [{ valor: 200000, comision: 1500 }, { valor: 200001, comision: 3000 }];

for (const { valor, comision } of casos) {
  test(`comisión de ${valor}`, async ({ request }) => {
    const respuesta = await request.get('/api/comision', { params: { valor } });
    if (respuesta.ok()) {
      const cuerpo = await respuesta.json();
      expect(cuerpo.comision).toBe(comision);
    }
  });
}
```
lineas: 7, 8
pista: ¿Qué pasa con el `expect` si la respuesta no es exitosa? Mira también la ruta con cuidado.

La ruta correcta es `/api/comisiones`. Esta responde 404, el `if` no se cumple y el `expect` nunca se ejecuta. La prueba verifica la comisión solo si todo salió bien, y si no, mira para otro lado.

```js
expect(respuesta.status()).toBe(200);
const cuerpo = await respuesta.json();
expect(cuerpo.comision).toBe(comision);
```

**Regla para revisar:** un `expect` dentro de un `if` es una verificación opcional. Las verificaciones no son opcionales.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `const casos = [{ valor: 1, status: 200 }]` | Tabla de datos |
| `for (const caso of casos) { test(...) }` | Una prueba por dato |
| `for (const { valor, status } of casos)` | Lo mismo, sacando los campos |
| `` test(`valor ${valor}`, ...) `` | Título único por dato |
| `--grep 200001` | Correr un solo dato |

| Técnica | Cuántos datos |
|---|---|
| Valores límite | Dos por cada borde: el que pasa y el que no |
| Caso negativo | Incumple una sola regla a la vez |

**Para llevar:** el resultado esperado sale de la regla de negocio, no de la respuesta del servicio.
