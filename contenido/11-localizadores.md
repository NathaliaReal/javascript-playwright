leccion: 11
titulo: Localizadores, uno por uno
minutos: 60
objetivo: Escoger el localizador correcto para cada elemento y resolver los que encuentran de más.
sintaxis: getByRole, getByLabel, getByPlaceholder, getByText, getByAltText, getByTitle, getByTestId, locator, filter, first, nth
practica: Encontrar elementos en una vitrina y reversar el movimiento correcto

## Lograr
Vas a señalar cualquier elemento de una pantalla de forma clara y resistente, y a decidir con criterio qué localizador usar.

**En qué situación real sirve.** Alguien movió un botón diez píxeles y se cayeron cuarenta pruebas. No era un defecto: eran cuarenta pruebas agarradas del diseño con las uñas.

## Ejemplo
Todos los localizadores de esta lección se prueban sobre la misma pantalla: la **vitrina**.

```js ejemplo archivo=tests/vitrina.spec.js
import { test, expect } from '@playwright/test';

test('encuentra elementos de ocho maneras', async ({ page }) => {
  await page.goto('/vitrina');

  await expect(page.getByRole('heading', { name: 'Recaudos de hoy' })).toBeVisible();
  await page.getByLabel('Correo para el comprobante').fill('marta@ejemplo.test');
  await page.getByPlaceholder('Buscar convenio').fill('gas');
  await expect(page.getByText('Turno de la mañana')).toBeVisible();
  await expect(page.getByAltText('Fachada de la tienda')).toBeVisible();
  await page.getByTitle('Limpiar búsqueda').click();
  await expect(page.getByTestId('total-turno')).toHaveText('$ 542.500');
  await expect(page.locator('ul.tarjetas > li')).toHaveCount(3);

  const energia = page.getByRole('listitem').filter({ hasText: 'Energía del Valle Alto' });
  await energia.getByRole('button', { name: 'Pagar' }).click();
});
```

## Sintaxis
Prueba cada uno en la vitrina mientras lees.

[[probador]]

### `getByRole(rol, { name })`
Qué es: Busca por lo que el elemento **es** para una persona (botón, enlace, título, campo) y por su nombre.
Por qué va ahí: Es la primera opción. Usa la misma información que un lector de pantalla, así que resiste cambios de diseño. Ejemplo: `page.getByRole('button', { name: 'Cerrar turno' })`.
Variantes: `{ name: 'Pagar', exact: true }` exige el nombre completo. `{ name: /pagar/i }` usa un patrón; la `i` ignora mayúsculas. `{ level: 2 }` para títulos de nivel 2.
Si falta: **Error típico:** usar el rol equivocado. Algo que parece botón puede ser un enlace (`link`). **Cuándo no:** si el elemento no tiene rol ni nombre, como un texto suelto.

### `getByLabel(texto)`
Qué es: Busca un campo por su **etiqueta**, el texto que dice qué va ahí.
Por qué va ahí: Es la forma más natural de llenar formularios. Ejemplo: `page.getByLabel('Correo para el comprobante')`.
Variantes: También funciona con casillas y listas desplegables.
Si falta: **Error típico:** el texto está al lado, pero no conectado al campo en el HTML. No lo encuentra, y de paso acabas de hallar un problema de accesibilidad. **Cuándo no:** para botones o textos.

### `getByPlaceholder(texto)`
Qué es: Busca un campo por el **texto de ejemplo** que muestra cuando está vacío.
Por qué va ahí: Sirve cuando el campo no tiene etiqueta. Ejemplo: `page.getByPlaceholder('Buscar convenio')`.
Variantes: Acepta `{ exact: true }` y patrones.
Si falta: **Error típico:** confundirlo con el valor escrito. El placeholder sigue siendo el mismo aunque el campo tenga texto. **Cuándo no:** si hay etiqueta, usa `getByLabel`.

### `getByText(texto)`
Qué es: Busca por el texto visible, sin distinguir mayúsculas y aceptando coincidencias parciales.
Por qué va ahí: Ideal para mensajes y párrafos. Ejemplo: `page.getByText('Turno de la mañana')`.
Variantes: `{ exact: true }` exige el texto completo y respeta mayúsculas.
Si falta: **Error típico:** `getByText('Pagar')` encuentra botones, avisos y hasta «Pagaré». **Cuándo no:** para botones, enlaces o campos: ahí va `getByRole`.

### `getByAltText(texto)`
Qué es: Busca una imagen por su **texto alternativo**, la descripción para quien no la ve.
Por qué va ahí: Es lo que identifica a una imagen. Ejemplo: `page.getByAltText('Fachada de la tienda')`.
Variantes: `getByRole('img', { name: '...' })` suele encontrar lo mismo.
Si falta: **Error típico:** buscar un texto dibujado *dentro* de la imagen. Playwright no lee imágenes. **Cuándo no:** si la imagen no tiene `alt`; pídelo, que además lo necesitan otras personas.

### `getByTitle(texto)`
Qué es: Busca por el atributo `title`, el cartelito que aparece al dejar el cursor encima.
Por qué va ahí: Útil en íconos sin texto. Ejemplo: `page.getByTitle('Limpiar búsqueda')`.
Variantes: Acepta `{ exact: true }`.
Si falta: **Error típico:** confundirlo con el título de la página, que se revisa con `toHaveTitle`. **Cuándo no:** si el elemento tiene rol y nombre.

### `getByTestId(id)`
Qué es: Busca por el atributo `data-testid`, una marca que desarrollo pone para las pruebas.
Por qué va ahí: Perfecto para valores que cambian. Ejemplo: `page.getByTestId('total-turno')`. Buscar «$ 542.500» por su texto solo funciona hasta la próxima venta.
Variantes: El nombre del atributo se puede cambiar en la configuración, con `testIdAttribute`.
Si falta: **Error típico:** usarlo para todo. Un botón con `data-testid` y sin texto pasa la prueba y nadie lo entiende en pantalla. **Cuándo no:** si hay un rol y un nombre claros.

### `locator('css')`
Qué es: Busca con un selector CSS: `#correo` por identificador, `.estado` por clase, `ul > li` por estructura.
Por qué va ahí: Es el último recurso, cuando nada de lo anterior alcanza. Ejemplo: `page.locator('ul.tarjetas > li')`.
Variantes: También acepta XPath. Que se pueda no significa que se deba.
Si falta: **Error típico:** copiar del navegador algo como `div:nth-child(3) > span.x9f3a`. Dura hasta el próximo despliegue. **Cuándo no:** casi siempre.

### `.filter({ hasText })`
Qué es: De varios elementos, se queda con los que contienen ese texto.
Por qué va ahí: Hay tres tarjetas iguales; el nombre del convenio las distingue.
Variantes: `{ has: page.getByRole(...) }` pide que contenga otro elemento. `{ hasNotText: '...' }` descarta.
Si falta: Te quedan los tres elementos y la acción falla por ambigüedad.

### Encadenar localizadores
Qué es: Buscar **dentro** de lo que ya encontraste: `energia.getByRole('button', { name: 'Pagar' })`.
Por qué va ahí: Primero la tarjeta, después su botón. Igual que lo explicarías por teléfono.
Variantes: Guarda el contenedor en una constante, sin `await`: un localizador es una descripción, no una búsqueda. Busca de nuevo cada vez que lo usas.
Si falta: `page.getByRole(...)` busca en toda la página.

### `.first()`, `.last()` y `.nth(1)`
Qué es: Escogen por posición. `nth` cuenta desde 0: `nth(1)` es el segundo.
Por qué va ahí: Solo cuando la posición *es* lo que se prueba: «el movimiento más reciente sale de primero».
Variantes: `toHaveCount(3)` verifica cuántos hay.
Si falta: **Error típico:** agregar `.first()` para callar un error de ambigüedad. La prueba deja de fallar y empieza a oprimir cualquier cosa.

### Cuando encuentra varios: `strict mode violation`
Qué es: Playwright se niega a actuar si el localizador encuentra más de un elemento. El mensaje los enumera.
Por qué va ahí: Te protege de hacer clic en el botón equivocado.
Variantes: Resuélvelo en este orden: 1) agrega `name`; 2) usa `exact: true`; 3) filtra o busca dentro de su contenedor; 4) pide un `data-testid`; 5) posición, solo si la posición importa.
Si falta: `resolved to 3 elements` dice cuántos encontró. Léelo: sugiere incluso cómo separarlos.

## Predice
En la vitrina hay tres tarjetas, cada una con su botón **Pagar**. ¿Qué pasa?

```js correr
import { test, expect } from '@playwright/test';

test('paga un recaudo', async ({ page }) => {
  await page.goto('/vitrina');
  await page.getByRole('button', { name: 'Pagar' }).click();
});
```

- [ ] Hace clic en el primero :: Otras herramientas lo hacen. Y luego preguntas por qué se pagó el acueducto.
- [ ] Hace clic en los tres :: Por fortuna, no.
- [x] Falla con `strict mode violation` :: Encontró tres y no adivina. Hay que decir cuál, por ejemplo filtrando la tarjeta por su convenio.
- [ ] Falla porque no encuentra ninguno :: Encuentra demasiados, que es otro problema.

## Ejercicio 1 | completar | Escoge y mira qué resalta
Para cada elemento, escoge un localizador o escribe el tuyo. La pantalla resalta lo que encuentra. Debe hallar **solo** lo que se pide y resistir cambios de diseño.

```json objetivos
[
  { "pide": "El botón **Cerrar turno**.", "opciones": ["getByRole('link', { name: 'Cerrar turno' })", "getByRole('button')", "getByRole('button', { name: 'Cerrar turno' })", "locator('main > button')"], "meta": "getByRole('button', { name: 'Cerrar turno' })", "fragil": [["^locator", "Lo encuentra, pero depende de la estructura del HTML. Descríbelo por su rol y su nombre."], ["getByText", "Lo encuentra, pero no exige que sea un botón. Usa `getByRole`."]], "bien": "Rol más nombre visible: la primera opción para botones." },
  { "pide": "El campo donde se escribe el **correo**.", "opciones": ["getByText('Correo para el comprobante')", "getByLabel('Correo para el comprobante')", "getByPlaceholder('Correo')", "getByRole('textbox')"], "meta": "getByLabel('Correo para el comprobante')", "fragil": [["^locator", "Lo encuentra, pero hay una etiqueta visible que lo describe mejor."]], "bien": "La etiqueta está conectada con el campo. `getByText` encontraba la etiqueta, no el campo." },
  { "pide": "El **campo de búsqueda**, que no tiene etiqueta.", "opciones": ["getByLabel('Buscar convenio')", "getByText('Buscar convenio')", "getByRole('button', { name: 'Buscar convenio' })", "getByPlaceholder('Buscar convenio')"], "meta": "getByPlaceholder('Buscar convenio')", "fragil": [["^locator", "Lo encuentra, pero el texto de ejemplo es más claro que un selector CSS."]], "bien": "Sin etiqueta, el texto de ejemplo es la mejor pista." },
  { "pide": "La **imagen** de la tienda.", "opciones": ["getByAltText('Fachada de la tienda')", "getByTitle('Fachada de la tienda')", "getByText('Fachada de la tienda')", "getByRole('img', { name: 'Logo' })"], "meta": "getByAltText('Fachada de la tienda')", "fragil": [["^locator", "Lo encuentra, pero cualquier otra imagen rompería la prueba."]], "bien": "El texto alternativo identifica la imagen." },
  { "pide": "El **valor total del turno**, que cambia con cada venta.", "opciones": ["getByText('$ 542.500')", "locator('.x9f3a')", "getByText('Total del turno')", "getByTestId('total-turno')"], "meta": "getByTestId('total-turno')", "fragil": [["getByText", "Hoy lo encuentra. Con la próxima venta el valor cambia y la prueba se pierde."], ["^locator", "Esa clase la genera una herramienta y cambia en cada versión."]], "bien": "Un dato que cambia necesita una marca que no cambie." },
  { "pide": "El botón **Pagar** de **Energía del Valle Alto**.", "opciones": ["getByRole('button', { name: 'Pagar' })", "getByRole('button', { name: 'Pagar' }).nth(1)", "getByRole('listitem').filter({ hasText: 'Energía' }).getByRole('button', { name: 'Pagar' })", "getByText('Energía del Valle Alto')"], "meta": "getByRole('listitem').filter({ hasText: 'Energía' }).getByRole('button', { name: 'Pagar' })", "fragil": [["nth|first|last", "Hoy es el segundo. Si mañana cambia el orden, pagas otro recibo."], ["^locator", "Lo encuentra, pero depende de la estructura. Filtra la tarjeta por su texto."]], "bien": "Primero la tarjeta por su contenido y luego el botón adentro." }
]
```
- pista: Pregúntate qué es el elemento para una persona: ¿un botón, un campo, una imagen, un texto?
- pista: Si encuentra varios, agrega el nombre o busca dentro de su tarjeta.
- pista: En orden: rol con nombre, etiqueta, placeholder, texto alternativo, test id, y tarjeta filtrada con el botón adentro.
explica: Dos localizadores pueden encontrar lo mismo hoy. La diferencia aparece el día en que alguien cambia el diseño, el orden o los datos.

## Ejercicio 2 | corregir | Demasiados candidatos
La prueba revisa la tarjeta de **Colegio Los Guayacanes** en `/vitrina`: debe decir **Pagado** y tener un botón **Ver detalle** visible. Hoy falla por ambigüedad. Corrígela **sin** usar posiciones.

```js inicial
import { test, expect } from '@playwright/test';

test('el colegio aparece pagado', async ({ page }) => {
  await page.goto('/vitrina');
  const tarjeta = page.getByRole('listitem');
  await expect(tarjeta.locator('.estado')).toHaveText('Pagado');
  await expect(page.getByRole('button', { name: 'Ver detalle' })).toBeVisible();
});
```
```js solucion
import { test, expect } from '@playwright/test';

test('el colegio aparece pagado', async ({ page }) => {
  await page.goto('/vitrina');
  const tarjeta = page.getByRole('listitem').filter({ hasText: 'Colegio Los Guayacanes' });
  await expect(tarjeta.locator('.estado')).toHaveText('Pagado');
  await expect(tarjeta.getByRole('button', { name: 'Ver detalle' })).toBeVisible();
});
```
```js comprobar
{ prohibe: [[/\.(first|last|nth)\(/, 'Sin posiciones: identifica la tarjeta por su texto.']], variantes: [{ nombre: 'Las tarjetas aparecen en otro orden.', dom: (d) => { const u = d.querySelector('ul.tarjetas'); if (u && !u.dataset.vuelta) { u.dataset.vuelta = '1'; [...u.children].reverse().forEach((x) => u.append(x)); } } }], mutantes: [M.pantalla('el colegio aparezca Pendiente', (d) => d.querySelectorAll('ul.tarjetas li').forEach((x) => { if (/Guayacanes/.test(x.textContent) && x.querySelector('.estado').textContent !== 'Pendiente') x.querySelector('.estado').textContent = 'Pendiente'; })), M.pantalla('la tarjeta del colegio no tenga Ver detalle', (d) => d.querySelectorAll('ul.tarjetas li').forEach((x) => { if (/Guayacanes/.test(x.textContent) && x.querySelectorAll('button').length > 1) x.querySelectorAll('button')[1].remove(); }))] }
```
- malo: `.filter({ hasText: 'Colegio Los Guayacanes' })` => `.last()` :: escoge por posición
- malo: `tarjeta.getByRole('button'` => `page.getByRole('button'` :: busca en toda la página
- malo: `toHaveText('Pagado')` => `toBeVisible()` :: no revisa el estado
- pista: `resolved to 3 elements`: hay tres tarjetas. ¿Qué texto distingue la que buscas?
- pista: Con la tarjeta correcta guardada en `tarjeta`, el botón también se busca **dentro** de ella.
- pista: `page.getByRole('listitem').filter({ hasText: 'Colegio Los Guayacanes' })`.
explica: Una vez que la tarjeta es la correcta, todo lo demás se busca adentro. Comprobé tu prueba también con las tarjetas en otro orden.

## Ejercicio 3 | escribir | Cada elemento con su localizador
En `/recaudos`, escribe una prueba que consulte `REF-1002` y verifique tres cosas:

- el **título** Energía del Valle Alto (rol `heading`);
- el **valor**, marcado con el test id `valor`: `$ 137.500`;
- el **estado**, marcado con el test id `estado`: `PENDIENTE`.

El campo tiene la etiqueta **Número de referencia**.

```js inicial
import { test, expect } from '@playwright/test';

```
```js solucion
import { test, expect } from '@playwright/test';

test('muestra el detalle con el descuento aplicado', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1002');
  await page.getByRole('button', { name: 'Consultar' }).click();

  await expect(page.getByRole('heading', { name: 'Energía del Valle Alto' })).toBeVisible();
  await expect(page.getByTestId('valor')).toHaveText('$ 137.500');
  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');
});
```
```js comprobar
{ mutantes: [M.cuerpo('el valor no aplique el descuento', 'GET /api/recaudos/:id', (c) => { c.descuento = 0; }), M.cuerpo('el recaudo aparezca VENCIDO', 'GET /api/recaudos/:id', (c) => { if (c.estado) c.estado = 'VENCIDO'; }), M.cuerpo('el convenio llegue con otro nombre', 'GET /api/recaudos/:id', (c) => { if (c.convenio) c.convenio.nombre = 'Otro convenio'; })] }
```
- malo: `toHaveText('$ 137.500')` => `toHaveText('$ 142.500')` :: valor sin descuento
- malo: `  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');\n` => `` :: no revisa el estado
- malo: `getByRole('heading', { name: 'Energía del Valle Alto' })` => `getByRole('heading')` :: hay dos títulos
- pista: Un localizador para cada cosa: etiqueta, rol y test id.
- pista: Con tres verificaciones, cada una lleva su `await expect(...)`.
- pista: `await expect(page.getByTestId('valor')).toHaveText('$ 137.500');`
explica: El valor y el estado cambian según el recaudo, por eso tienen test id. El título se busca por su nombre porque eso es justo lo que quieres comprobar.

## Ejercicio 4 | reto | Reversar el movimiento correcto
En `/movimientos` cada recarga es una fila (rol `row`) con su botón **Reversar**.

1. Por API, reinicia los datos y crea tres recargas al `3000000001`: 10000, 20000 y 30000.
2. En la pantalla, reversa **solo** la de `$ 20.000`.
3. Verifica que la fila de `$ 20.000` quede en `REVERSADA` y la de `$ 30.000` siga en `APROBADA`.

El orden de las filas no está garantizado: no uses posiciones.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('reversa solo la recarga indicada', async ({ page, request }) => {
  await request.post('/api/reinicio');
  for (const valor of [10000, 20000, 30000]) {
    await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor } });
  }

  // Sigue tú: abre /movimientos
});
```
```js solucion
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test('reversa solo la recarga indicada', async ({ page, request }) => {
  await request.post('/api/reinicio');
  for (const valor of [10000, 20000, 30000]) {
    await request.post('/api/recargas', { headers, data: { celular: '3000000001', valor } });
  }

  await page.goto('/movimientos');
  const deVeinte = page.getByRole('row').filter({ hasText: '$ 20.000' });
  const deTreinta = page.getByRole('row').filter({ hasText: '$ 30.000' });
  await deVeinte.getByRole('button', { name: 'Reversar' }).click();

  await expect(deVeinte).toContainText('REVERSADA');
  await expect(deTreinta).toContainText('APROBADA');
});
```
```js comprobar
{ prohibe: [[/\.(first|last|nth)\(/, 'El orden puede cambiar: identifica la fila por su valor.']], variantes: [{ nombre: 'Los movimientos llegan en otro orden.', respuesta: (r, p) => (p.ruta === 'GET /api/transacciones' ? { ...r, cuerpo: [...r.cuerpo].reverse() } : r) }], mutantes: [M.cuerpo('el reverso marque la fila equivocada', 'GET /api/transacciones', (c) => { if (c.some((x) => x.estado === 'REVERSADA')) c.forEach((x) => { x.estado = x.valor === 30000 ? 'REVERSADA' : 'APROBADA'; }); }), M.cuerpo('el reverso marque todas las filas', 'GET /api/transacciones', (c) => { if (c.some((x) => x.estado === 'REVERSADA')) c.forEach((x) => { x.estado = 'REVERSADA'; }); }), M.status('el reverso falle', 'POST /api/reversos', 500)] }
```
- malo: `  await expect(deTreinta).toContainText('APROBADA');\n` => `` :: no revisa las demás
- malo: `filter({ hasText: '$ 20.000' })` => `nth(2)` :: escoge por posición
- malo: `await deVeinte.getByRole('button', { name: 'Reversar' }).click()` => `await page.getByRole('button', { name: 'Reversar' }).click()` :: hay tres botones
- pista: Una fila se busca igual que una tarjeta: rol `row` y un filtro por texto.
- pista: Guarda cada fila en una constante. Como el localizador busca de nuevo cada vez, sirve antes y después del reverso.
- pista: `page.getByRole('row').filter({ hasText: '$ 20.000' }).getByRole('button', { name: 'Reversar' })`.
explica: La tabla se vuelve a dibujar después del reverso y tu localizador sigue sirviendo: describe la fila, no la guarda. Verificar la otra fila es lo que distingue «reversó» de «reversó la que era».

## Computador
1. Abre `lecciones/11-localizadores/ejercicio.spec.js` y completa las dos pruebas.
2. Para probar localizadores sobre la página real, usa el modo UI y su botón **Pick locator**: señalas un elemento y te propone cómo encontrarlo.

```bash
npx playwright test lecciones/11 --ui
```

3. Ejecuta y comprueba:

```bash
npx playwright test lecciones/11
```
```bash
npm run comprobar 11
```

**Resultado esperado:** `2 passed` y `Lección 11: aprobada`.

**Si falla:** con `strict mode violation`, lee la lista de elementos que encontró. Con `Timeout`, el localizador no encontró nada: revisa el rol y el texto exacto.

## Lider
«Fallaba por *strict mode*, ya lo arreglé». Pasa en verde.

```js
import { test, expect } from '@playwright/test';

test('reversa la recarga de $ 20.000', async ({ page }) => {
  await page.goto('/movimientos');
  await page.getByRole('button', { name: 'Reversar' }).first().click();
  await expect(page.getByRole('status')).toContainText('Reverso aplicado');
});
```
lineas: 5
pista: ¿Cuál movimiento se está reversando?

`.first()` silenció el error y dejó la prueba oprimiendo el primer botón que aparezca. El título promete la de $ 20.000; el código reversa la que le tocó en suerte.

```js
await page.getByRole('row').filter({ hasText: '$ 20.000' })
  .getByRole('button', { name: 'Reversar' }).click();
```

**Regla para revisar:** ante un `.first()` o un `.nth()`, pregunta qué garantiza el orden. Si nadie sabe, no lo garantiza nada.

## Resumen
| Necesitas encontrar | Usa | Ejemplo |
|---|---|---|
| Botón, enlace, título, casilla | `getByRole` | `getByRole('button', { name: 'Pagar' })` |
| Campo con etiqueta | `getByLabel` | `getByLabel('Celular')` |
| Campo sin etiqueta | `getByPlaceholder` | `getByPlaceholder('Buscar convenio')` |
| Mensaje o párrafo | `getByText` | `getByText('Turno cerrado')` |
| Imagen | `getByAltText` | `getByAltText('Fachada')` |
| Ícono con cartelito | `getByTitle` | `getByTitle('Limpiar búsqueda')` |
| Dato que cambia | `getByTestId` | `getByTestId('total-turno')` |
| Nada de lo anterior | `locator` | `locator('ul.tarjetas > li')` |
| Uno entre varios iguales | `filter` y encadenar | `getByRole('row').filter({ hasText: '...' })` |

**Para llevar:** describe el elemento como se lo dirías a alguien por teléfono.
