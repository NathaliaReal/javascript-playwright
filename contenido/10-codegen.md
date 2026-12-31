leccion: 10
titulo: Grabar un recorrido
minutos: 40
objetivo: Grabar pasos con codegen, entender cada línea y convertirlos en una prueba.
sintaxis: codegen, page.goto, getByRole con name, fill, click, selectOption, check, toBeVisible, toContainText
practica: Consultar y pagar un recaudo desde la pantalla

## Lograr
Vas a grabar un recorrido, entender lo que quedó escrito y agregarle lo que la grabadora no sabe: qué debía pasar.

**En qué situación real sirve.** La historia llegó sin criterios de aceptación, pero con un video de alguien haciendo clic. `codegen` es lo mismo, con la ventaja de que deja código.

## Ejemplo
Esto se obtiene al grabar el pago de un recaudo, después de limpiarlo y agregarle la última línea. Ejecútalo y mira la pantalla.

```js ejemplo archivo=tests/pago.spec.js
import { test, expect } from '@playwright/test';

test('paga un recaudo pendiente', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('status')).toContainText('Pago aprobado');
});
```

Todas las líneas de pantalla tienen la misma forma: **dónde** (el localizador) y **qué hacer** (la acción).

## Sintaxis
### `npx playwright codegen`
Qué es: Abre un navegador y una ventana aparte que escribe código mientras usas la página.
Por qué va ahí: Es un comando de terminal, no una línea de la prueba. Recibe la dirección que quieres abrir.
Variantes: `--device="iPhone 13"` graba como teléfono. `--output tests/borrador.spec.js` guarda lo grabado en un archivo.
Si falta: Sin dirección, abre una página en blanco y navegas tú. Si la aplicación local no está encendida, `ERR_CONNECTION_REFUSED`.

### `page.goto('/recaudos')`
Qué es: Abre una dirección y espera a que la página cargue.
Por qué va ahí: Es el primer paso: cada prueba empieza en una pestaña vacía.
Variantes: La grabadora escribe la dirección completa, `http://localhost:3123/recaudos`. Cámbiala por la ruta corta para que la prueba sirva en otros ambientes.
Si falta: La prueba busca elementos en una página en blanco y termina en `Timeout`.

### `getByRole('button', { name: 'Consultar' })`
Qué es: Encuentra un elemento por lo que **es** (su rol) y por su **nombre visible**.
Por qué va ahí: Describe el botón como lo haría una persona. En la lección 11 verás las otras formas.
Variantes: Roles que verás seguido: `button`, `textbox` (campo de texto), `link`, `heading` (título), `checkbox` y `combobox` (lista desplegable).
Si falta: Sin `name`, busca cualquier botón. Si hay varios, `strict mode violation`: Playwright no adivina.

### `.fill('texto')`
Qué es: Borra el campo y escribe el texto.
Por qué va ahí: Va pegado al localizador del campo, con un punto.
Variantes: El valor siempre es texto: `fill('20000')`, con comillas aunque sea un número.
Si falta: Con un número, `locator.fill: value: expected string, got number`. Si apuntas a un botón, `Element is not an <input>`.

### `.click()`
Qué es: Hace clic, después de esperar a que el elemento se vea y esté habilitado.
Por qué va ahí: Las acciones van al final, después de decir sobre qué elemento.
Variantes: `dblclick()` para doble clic. `press('Enter')` presiona una tecla.
Si falta: Un localizador sin acción ni verificación no hace nada. Tampoco protesta.

### `.selectOption()` y `.check()`
Qué es: `selectOption('Móvil Andes')` elige de una lista desplegable. `check()` marca una casilla.
Por qué va ahí: Son lo que la grabadora escribe en formularios como el de recargas.
Variantes: `selectOption` acepta el texto visible o el valor interno. `uncheck()` desmarca.
Si falta: Si la opción no existe, `did not find some options` y la prueba espera hasta agotar el tiempo.

### `await expect(localizador).toBeVisible()`
Qué es: Verifica que el elemento se vea en la pantalla. Reintenta hasta 5 segundos.
Por qué va ahí: Lleva `await` porque la aplicación puede tardar en mostrarlo.
Variantes: `toContainText('Pago aprobado')` exige que contenga ese texto. `toHaveText(...)` exige el texto completo.
Si falta: La grabadora tiene íconos para agregar verificaciones, pero tú decides cuáles. Un recorrido sin verificaciones es un paseo.

## Predice
Esta es la grabación tal como quedó. El servicio de pagos está caído y la pantalla muestra un error. ¿Qué pasa?

```js
test('test', async ({ page }) => {
  await page.goto('http://localhost:3123/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
});
```

- [ ] Falla, porque el pago no se aprobó :: ¿En qué línea se le dijo que el pago debía aprobarse?
- [x] Pasa en verde :: Todos los clics se pudieron hacer. Lo que ocurrió después del último no le interesa a nadie en este archivo.
- [ ] Se queda esperando el mensaje :: Ninguna línea espera un mensaje.
- [ ] Falla por llamarse `test` :: Es un título lamentable, pero permitido.

## Ejercicio 1 | completar | Terminar la grabación
Completa el recorrido para consultar `REF-1003` y verificar que está pagado.

```js inicial
import { test, expect } from '@playwright/test';

test('muestra un recaudo pagado', async ({ page }) => {
  await page.____('/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).____('REF-1003');
  await page.getByRole('____', { name: 'Consultar' }).click();
  await expect(page.getByRole('article')).____('PAGADO');
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('muestra un recaudo pagado', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-1003');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await expect(page.getByRole('article')).toContainText('PAGADO');
});
```
```js comprobar
{ mutantes: [M.cuerpo('el recaudo aparezca PENDIENTE', 'GET /api/recaudos/:id', (c) => { if (c.estado) c.estado = 'PENDIENTE'; }), M.status('la consulta falle', 'GET /api/recaudos/:id', 500)] }
```
- malo: `fill('REF-1003')` => `click('REF-1003')` :: no escribe
- malo: `toContainText('PAGADO')` => `toBeVisible()` :: solo revisa que haya un detalle
- malo: `'button', { name: 'Consultar' }` => `'link', { name: 'Consultar' }` :: es un botón, no un enlace
- pista: Los verbos en orden: abrir, escribir, y luego el tipo de elemento que se oprime.
- pista: La última línea compara una parte del texto, no todo.
- pista: `goto`, `fill`, `button` y `toContainText`.
explica: `article` es el rol de la tarjeta que muestra el detalle. `toContainText` busca `PAGADO` en cualquier parte de ella.

## Ejercicio 2 | corregir | Recién salida de la grabadora
Esta grabación pasa en verde. Déjala digna de un repositorio:

1. usa la ruta corta, sin `http://localhost`;
2. ponle un título que diga el comportamiento;
3. quita los clics que sobran sobre el campo;
4. verifica que aparezca el mensaje **Pago aprobado**.

```js inicial
import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:3123/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).click();
  await page.getByRole('textbox', { name: 'Número de referencia' }).click();
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-1002');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('paga un recaudo con descuento', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-1002');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('status')).toContainText('Pago aprobado');
});
```
```js comprobar
{ prohibe: [[/https?:\/\//, 'Todavía hay una dirección completa. Usa la ruta corta `/recaudos`.'], [/test\(\s*['"`]test['"`]/, 'El título sigue siendo `test`. Descríbele el comportamiento a quien lea el reporte.'], [/(textbox[^\n]*|getByLabel[^\n]*|getByPlaceholder[^\n]*)\.click\(/, 'Sobran clics en el campo: `fill` no los necesita.']], mutantes: [M.status('el pago sea rechazado', 'POST /api/pagos', 500), M.respuesta('el proveedor no responda', 'POST /api/pagos', (r) => ({ ...r, status: 504, cuerpo: { mensaje: 'El proveedor no respondió.' } }))] }
```
- malo: `  await expect(page.getByRole('status')).toContainText('Pago aprobado');\n` => `` :: sigue sin verificar
- malo: `await expect(page.getByRole('status')).toContainText('Pago aprobado')` => `await expect(page.getByRole('article')).toBeVisible()` :: eso ya se veía antes de pagar
- malo: `'/recaudos'` => `'http://localhost:3123/recaudos'` :: dirección fija
- pista: El mensaje de éxito tiene el rol `status`, como en el ejemplo.
- pista: `fill` ya enfoca el campo, así que los clics previos se pueden borrar.
- pista: Última línea: `await expect(page.getByRole('status')).toContainText('Pago aprobado');`
explica: Verificar algo que ya se veía antes de pagar no prueba el pago. La verificación debe apuntar a lo que **cambia** por la acción.

## Ejercicio 3 | escribir | La referencia que no existe
Escribe el recorrido completo: abre `/recaudos`, consulta `REF-9999` y verifica que aparezca el mensaje **No encontramos esa referencia.** Los mensajes de error de esta pantalla tienen el rol `alert`.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('avisa que la referencia no existe', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-9999');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await expect(page.getByRole('alert')).toHaveText('No encontramos esa referencia.');
});
```
```js comprobar
{ exige: [[/REF-9999/, 'Consulta la referencia `REF-9999`.']], mutantes: [M.cuerpo('el mensaje sea «Error interno»', 'GET /api/recaudos/:id', (c, p, r) => { if (r.status === 404) c.mensaje = 'Error interno'; }), M.quitar('no aparezca ningún mensaje', '[role=alert]')] }
```
- malo: `getByRole('alert')).toHaveText('No encontramos esa referencia.')` => `getByRole('alert')).toBeVisible()` :: acepta cualquier error
- malo: `REF-9999` => `REF-1001` :: esa sí existe
- malo: `  await page.getByRole('button', { name: 'Consultar' }).click();\n` => `` :: nunca consulta
- pista: Son cuatro líneas: abrir, escribir, consultar y verificar.
- pista: `page.getByRole('alert')` encuentra el mensaje de error.
- pista: `await expect(page.getByRole('alert')).toHaveText('No encontramos esa referencia.');`
explica: «Aparece un error» no basta: «Error interno» también es un error, y le dice otra cosa a quien está en el mostrador.

## Ejercicio 4 | reto | El doble toque, ahora en pantalla
En `/recargas` hay un campo **Celular**, una lista **Operador**, un campo **Valor de la recarga**, la casilla **El cliente confirmó el número** y el botón **Recargar**, que solo se habilita con la casilla marcada.

Reglas:

1. Una recarga de 20000 al `3000000001`, operador `Móvil Andes`, muestra en el mensaje de éxito **Recarga exitosa de $ 20.000 al 3000000001**.
2. Oprimir **Recargar** otra vez, sin cambiar nada, muestra el error **Ya hiciste esta recarga hace menos de 5 minutos.**

Escribe una prueba que cubra las dos.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('impide repetir una recarga', async ({ page }) => {
  await page.goto('/recargas');
  await page.getByRole('textbox', { name: 'Celular' }).fill('3000000001');
  await page.getByRole('combobox', { name: 'Operador' }).selectOption('Móvil Andes');
  await page.getByRole('textbox', { name: 'Valor de la recarga' }).fill('20000');
  await page.getByRole('checkbox', { name: 'El cliente confirmó el número' }).check();
  await page.getByRole('button', { name: 'Recargar' }).click();
  await expect(page.getByRole('status')).toHaveText('Recarga exitosa de $ 20.000 al 3000000001');

  await page.getByRole('button', { name: 'Recargar' }).click();
  await expect(page.getByRole('alert')).toHaveText('Ya hiciste esta recarga hace menos de 5 minutos.');
});
```
```js comprobar
{ mutantes: [M.regla('la recarga repetida se apruebe', { bloqueaDuplicado: false }), M.status('la primera recarga falle', 'POST /api/recargas', 500, (p, r) => r.status === 201), M.pantalla('el mensaje muestre otro valor', (d) => d.querySelectorAll('[role=status]').forEach((x) => { if (x.textContent.includes('$ 20.000')) x.textContent = x.textContent.replace('$ 20.000', '$ 2.000'); })), M.cuerpo('el segundo intento muestre otro error', 'POST /api/recargas', (c, p, r) => { if (r.status === 409) c.mensaje = 'Error interno'; })] }
```
- malo: `  await expect(page.getByRole('status')).toHaveText('Recarga exitosa de $ 20.000 al 3000000001');\n` => `` :: no revisa la primera
- malo: `  await page.getByRole('checkbox', { name: 'El cliente confirmó el número' }).check();\n` => `` :: el botón sigue deshabilitado
- malo: `getByRole('alert')).toHaveText('Ya hiciste esta recarga hace menos de 5 minutos.')` => `getByRole('alert')).toBeVisible()` :: acepta cualquier error
- pista: La lista desplegable tiene el rol `combobox` y se llena con `selectOption`.
- pista: Verifica el éxito **antes** del segundo clic. Así te aseguras de que la primera ya terminó.
- pista: Casilla: `getByRole('checkbox', { name: 'El cliente confirmó el número' }).check()`.
explica: La verificación del medio cumple dos papeles: comprueba la regla 1 y hace esperar a la prueba. Sin ella, el segundo clic llegaría demasiado pronto.

## Computador
1. Enciende la aplicación inventada y déjala corriendo:

```bash
npm run servidor
```

2. En **otra** terminal, dentro de `practica`, graba:

```bash
npx playwright codegen http://localhost:3123/recaudos
```

3. Consulta `REF-1001`, págalo y mira cómo aparece el código. Cópialo y cierra la ventana.
4. Reinicia los datos, porque acabas de pagarlo de verdad (dentro de lo inventado):

```bash
npm run reiniciar
```

5. Pega tu grabación en `lecciones/10-codegen/ejercicio.spec.js`, límpiala como en el ejercicio 2 y ejecuta:

```bash
npx playwright test lecciones/10
```
```bash
npm run comprobar 10
```

**Resultado esperado:** `1 passed` y `Lección 10: aprobada`.

**Si falla:** `ERR_CONNECTION_REFUSED` al grabar indica que el servidor no está encendido. Si la prueba no encuentra el botón **Pagar** habilitado, el recaudo ya estaba pagado: agrega al inicio `await request.post('/api/reinicio');`, pidiendo `request` junto a `page`.

## Lider
Grabada en dos minutos y con verificación incluida. ¿La apruebas?

```js
import { test, expect } from '@playwright/test';

test('paga un recaudo', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByRole('textbox', { name: 'Número de referencia' }).fill('REF-1001');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await page.getByRole('button', { name: 'Pagar' }).click();
  await page.getByRole('button', { name: 'Confirmar' }).click();
  await expect(page.getByRole('heading', { name: 'Consulta y pago de recaudos' })).toBeVisible();
});
```
lineas: 9
pista: ¿Ese título aparece *por* haber pagado, o estaba desde que se abrió la página?

El título de la página se ve desde el primer segundo. Está ahí si el pago se aprueba, si se rechaza y si el servicio se incendia. La verificación correcta apunta al resultado del pago:

```js
await expect(page.getByRole('status')).toContainText('Pago aprobado');
```

**Regla para revisar:** pregúntate si la verificación habría pasado *antes* de la acción. Si la respuesta es sí, no verifica la acción.

## Resumen
| Sintaxis | Para qué |
|---|---|
| `npx playwright codegen URL` | Grabar un recorrido |
| `await page.goto('/recaudos')` | Abrir una página |
| `page.getByRole('button', { name: '...' })` | Encontrar por rol y nombre |
| `.fill('...')` / `.click()` | Escribir / hacer clic |
| `.selectOption('...')` / `.check()` | Elegir de una lista / marcar |
| `await expect(x).toBeVisible()` | Que se vea |
| `await expect(x).toContainText('...')` | Que contenga un texto |
| `await expect(x).toHaveText('...')` | Que sea ese texto completo |

**Después de grabar:** título claro, ruta corta, sin clics de más y con una verificación de lo que cambió.
