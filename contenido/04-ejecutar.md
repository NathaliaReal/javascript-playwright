leccion: 4
titulo: Ejecutar y leer resultados
minutos: 40
objetivo: Ejecutar justo las pruebas que necesitas y entender lo que dice el resultado.
sintaxis: Etiquetas con { tag }, filtros de terminal, --headed, --ui, show-report
practica: Correr una sola prueba, un grupo por etiqueta y abrir el reporte HTML

## Lograr
Vas a correr todas las pruebas, una sola o un grupo, y a leer el resultado sin saltarte la parte que dice qué pasó.

**En qué situación real sirve.** Es viernes, 5:40 p. m., y hay un «pase urgente, es un cambio pequeñito». No vas a correr cuatrocientas pruebas. Vas a correr las de humo, y necesitas saber cómo.

## Ejemplo
Dos pruebas con etiqueta. La etiqueta es un dato adicional que sirve para filtrar al ejecutar.

```js ejemplo archivo=tests/humo.spec.js
import { test, expect } from '@playwright/test';

test('consulta un recaudo pendiente', { tag: '@humo' }, async ({ request }) => {
  const respuesta = await request.get('/api/recaudos/REF-1001');
  expect(respuesta.status()).toBe(200);
});

test('muestra los movimientos', { tag: ['@humo', '@pantalla'] }, async ({ page }) => {
  await page.goto('/movimientos');
  await expect(page).toHaveTitle('Movimientos | Punto Ceiba');
});
```

En la terminal, el resultado de un proyecto se ve así:

```texto
Running 5 tests using 1 worker

  ✓  1 [chromium] › tests/api/recaudos.spec.js:5:5 › consulta un recaudo pendiente @humo (312ms)
  ✘  2 [chromium] › tests/pantalla/pago.spec.js:8:5 › paga un recaudo pendiente @humo (5.9s)
  -  3 [chromium] › tests/api/recargas.spec.js:6:5 › rechaza una recarga duplicada @regresion

  1 failed
    [chromium] › tests/pantalla/pago.spec.js:8:5 › paga un recaudo pendiente @humo
  1 skipped
  1 passed (8.2s)
```

De izquierda a derecha: resultado, navegador, archivo con su línea, título, etiquetas y duración. `✓` pasó, `✘` falló y `-` se saltó.

## Sintaxis
### `{ tag: '@humo' }`
Qué es: Un objeto con detalles de la prueba, entre el título y la función. `tag` es su etiqueta.
Por qué va ahí: Permite agrupar pruebas de distintos archivos: humo, regresión, pagos.
Variantes: Varias etiquetas en una lista: `{ tag: ['@humo', '@pantalla'] }`. En proyectos antiguos la verás dentro del título: `'paga un recaudo @humo'`.
Si falta: Sin la arroba, `Tag must start with "@" symbol`. Sin la etiqueta, la prueba no sale al filtrar: nadie la corrió y nadie lo notó.

### Todas: `npx playwright test`
Qué es: Ejecuta todo lo que encuentra en `testDir`, sin mostrar el navegador.
Por qué va ahí: Es la orden base; lo demás son filtros y opciones que se le agregan.
Variantes: `--list` muestra cuáles correría, sin correrlas. Muy recomendable antes de confiar en un filtro.
Si falta: Con `npx playwright` a secas solo ves la ayuda.

### Un archivo o una carpeta
Qué es: Escribes parte de la ruta después de `test`: `npx playwright test tests/api`.
Por qué va ahí: Playwright corre los archivos cuya ruta contenga ese texto. `pago` alcanza para `tests/pantalla/pago.spec.js`.
Variantes: Con línea: `pago.spec.js:8` corre solo la prueba declarada en esa línea. Varios filtros separados por espacio se suman.
Si falta: Si nada coincide, `Error: No tests found`.

### Por título o etiqueta: `--grep`
Qué es: Filtra por texto del título o de la etiqueta. `-g` es la forma corta.
Por qué va ahí: `npx playwright test --grep @humo` corre las de humo sin importar en qué archivo estén.
Variantes: `--grep "@humo|@pagos"` corre las que tengan una u otra. `--grep-invert @lenta` corre todas menos esas.
Si falta: Un texto con espacios necesita comillas: `-g "paga un recaudo"`. En **PowerShell**, pon también entre comillas las etiquetas: `--grep "@humo"`.

### Con navegador visible: `--headed`
Qué es: Muestra el navegador mientras corre la prueba.
Por qué va ahí: Por defecto corre sin ventana (*headless*), que es más rápido. A veces necesitas mirar.
Variantes: `--debug` abre el inspector y avanza paso a paso.
Si falta: La prueba corre igual; solo que no la ves.

### Modo UI: `--ui`
Qué es: Abre una ventana con todas las pruebas, donde las corres con un clic y revisas cada paso con su foto de la pantalla.
Por qué va ahí: Es la forma más cómoda de trabajar mientras escribes una prueba.
Variantes: Se combina con filtros: `npx playwright test pago --ui`.
Si falta: Nada. Es ayuda, no requisito. No funciona en servidores sin pantalla.

### El reporte HTML: `show-report`
Qué es: `npx playwright show-report` abre el último reporte en el navegador.
Por qué va ahí: Ahí está el detalle: pasos, error, captura y traza de cada prueba que falló.
Variantes: `--reporter=html` lo genera aunque la configuración pida otro formato.
Si falta: Si todavía no has corrido pruebas, `No report found`.

### Repetir solo lo que falló: `--last-failed`
Qué es: Vuelve a correr únicamente las que fallaron la última vez.
Por qué va ahí: Mientras corriges, no necesitas esperar a las otras.
Variantes: `-x` hace lo contrario: se detiene en el primer fallo.
Si falta: Corres todo de nuevo y miras el techo.

## Predice
Los títulos de dos pruebas son `paga un recaudo` (etiqueta `@humo`) y `cancela un pago` (etiqueta `@regresion`). ¿Cuáles corren con este comando?

```bash
npx playwright test --grep "paga|cancela" --grep-invert @regresion
```

- [ ] Las dos :: Las dos cumplen el primer filtro, pero el segundo saca una.
- [x] Solo `paga un recaudo` :: `|` significa «o», así que el primer filtro toma ambas. Luego `--grep-invert` descarta las de `@regresion`.
- [ ] Solo `cancela un pago` :: Es justo la que saca `--grep-invert`.
- [ ] Ninguna: no se pueden combinar :: Sí se combinan. Con `--list` puedes confirmarlo sin ejecutar.

## Ejercicio 1 | completar | Lo mismo, con menos esperas
El proyecto tiene estas pruebas. Vas a usarlas en los cuatro ejercicios.

| Archivo y línea | Título | Etiqueta |
|---|---|---|
| `tests/api/recaudos.spec.js:5` | consulta un recaudo pendiente | `@humo` |
| `tests/api/recaudos.spec.js:12` | responde 404 si la referencia no existe | |
| `tests/api/recargas.spec.js:6` | rechaza una recarga duplicada | `@regresion` |
| `tests/pantalla/pago.spec.js:8` | paga un recaudo pendiente | `@humo` |
| `tests/pantalla/pago.spec.js:21` | cancela el pago antes de confirmar | `@regresion` |

Completa los tres comandos.

```bash inicial
# 1. Solo las pruebas de humo
npx playwright test ____ @humo
# 2. Solo las de la carpeta tests/api
npx playwright test ____
# 3. Todas, viendo el navegador
npx playwright test ____
```
```bash solucion
# 1. Solo las pruebas de humo
npx playwright test --grep @humo
# 2. Solo las de la carpeta tests/api
npx playwright test tests/api
# 3. Todas, viendo el navegador
npx playwright test --headed
```
```js comprobar
{ comandos(l, A) { if (l.length !== 3) return 'Deben quedar tres comandos, uno por línea.'; if (l.some((x) => x.includes('____'))) return 'Quedan espacios `____` por completar.'; const r = l.map(A.playwright); const e = r.findIndex((x) => x.error); if (e >= 0) return `Comando ${e + 1}: ${r[e].error}`; if (!A.mismas(r[0], [0, 3])) return `El comando 1 correría ${r[0].pruebas ? r[0].pruebas.length : 0} pruebas y deben ser las dos de humo.`; if (!A.mismas(r[1], [0, 1, 2])) return `El comando 2 correría ${r[1].pruebas ? r[1].pruebas.length : 0} pruebas y deben ser las tres de API.`; if (!A.mismas(r[2], [0, 1, 2, 3, 4]) || !r[2].op.headed) return 'El comando 3 debe correr todas, con el navegador visible.'; return null; } }
```
- malo: `--grep @humo` => `@humo` :: filtra por archivo, no por etiqueta
- malo: `--headed` => `--visible` :: opción inventada
- malo: `test tests/api` => `test --grep tests/pantalla` :: otra carpeta
- pista: Para filtrar por etiqueta hay una opción que empieza por `--g`.
- pista: Para una carpeta basta con escribir su ruta.
- pista: `--grep`, `tests/api` y `--headed`.
explica: Sin `--grep`, Playwright busca `@humo` en el nombre de los archivos y no encuentra nada. Con `--grep`, lo busca en títulos y etiquetas.

## Ejercicio 2 | corregir | El comando que corría «las de pagos»
Alguien dejó estos comandos en la documentación. Ninguno hace lo que dice. Corrígelos.

```bash inicial
# 1. Solo la prueba «paga un recaudo pendiente» (línea 8)
npx playwright test tests/pantalla/pago.spec.js
# 2. Las de regresión
npx playwright test --grep @regression
# 3. Todas menos las de humo
npx playwright test --grep @humo
```
```bash solucion
# 1. Solo la prueba «paga un recaudo pendiente» (línea 8)
npx playwright test tests/pantalla/pago.spec.js:8
# 2. Las de regresión
npx playwright test --grep @regresion
# 3. Todas menos las de humo
npx playwright test --grep-invert @humo
```
```js comprobar
{ comandos(l, A) { if (l.length !== 3) return 'Deben quedar tres comandos, uno por línea.'; const r = l.map(A.playwright); const e = r.findIndex((x) => x.error); if (e >= 0) return `Comando ${e + 1}: ${r[e].error}`; const n = (x) => (x.pruebas ? x.pruebas.length : 0); if (!A.mismas(r[0], [3])) return `El comando 1 correría ${n(r[0])} pruebas y debe ser solo «paga un recaudo pendiente».`; if (!A.mismas(r[1], [2, 4])) return `El comando 2 correría ${n(r[1])} pruebas y deben ser las dos de regresión.`; if (!A.mismas(r[2], [1, 2, 4])) return `El comando 3 correría ${n(r[2])} pruebas y deben ser las tres que no son de humo.`; return null; } }
```
- malo: `pago.spec.js:8` => `pago.spec.js` :: corre las dos del archivo
- malo: `@regresion` => `@regression` :: la etiqueta no existe
- malo: `--grep-invert @humo` => `--grep-invert @regresion` :: excluye el grupo equivocado
- pista: En el resultado, el archivo aparece seguido de dos puntos y un número. Ese formato también sirve para pedirla.
- pista: Compara la etiqueta del comando 2 con la de la tabla, letra por letra.
- pista: Para excluir existe `--grep-invert`.
explica: El segundo es el más traicionero: una etiqueta mal escrita no corre nada. Playwright avisa con `No tests found`, siempre que alguien lea el aviso. Para el primero también sirve `-g "paga un recaudo"`.

## Ejercicio 3 | escribir | El pase del viernes
Escribe tres comandos, uno por línea:

1. **Listar**, sin ejecutar, las pruebas de humo.
2. Ejecutar las de humo.
3. Abrir el reporte HTML.

```bash inicial
# 1. Listar

# 2. Ejecutar

# 3. Reporte

```
```bash solucion
# 1. Listar
npx playwright test --grep @humo --list
# 2. Ejecutar
npx playwright test --grep @humo
# 3. Reporte
npx playwright show-report
```
```js comprobar
{ comandos(l, A) { if (l.length !== 3) return `Encontré ${l.length} comandos y deben ser tres.`; const r = l.map(A.playwright); const e = r.findIndex((x) => x.error); if (e >= 0) return `Comando ${e + 1}: ${r[e].error}`; if (!r[0].op.list) return 'El comando 1 debe listar sin ejecutar.'; if (!A.mismas(r[0], [0, 3])) return 'El comando 1 debe listar solo las dos de humo.'; if (r[1].op.list) return 'El comando 2 debe ejecutar, no listar.'; if (!A.mismas(r[1], [0, 3])) return 'El comando 2 debe correr las dos de humo.'; if (r[2].orden !== 'show-report') return 'El comando 3 debe abrir el reporte.'; return null; } }
```
- malo: ` --list` => `` :: ejecuta en vez de listar
- malo: `show-report` => `report` :: orden inventada
- malo: `npx playwright test --grep @humo\n# 3` => `npx playwright test\n# 3` :: corre todas
- pista: Listar es una opción más del mismo comando de ejecutar.
- pista: El reporte no usa `test`: es otra orden de `playwright`.
- pista: `--list` y `npx playwright show-report`.
explica: Listar primero toma dos segundos y evita correr cero pruebas creyendo que todo pasó.

## Ejercicio 4 | reto | La ventana de regresión
Reglas de la ventana de despliegue. Escribe **un solo comando** por cada punto:

1. Corre todo lo que sea de humo **o** de regresión, y se detiene en el primer fallo.
2. Corre las de regresión que estén en `tests/pantalla`, con **2 reintentos**.
3. Vuelve a correr solo las que fallaron la última vez, con el navegador visible.

```bash inicial
# 1.

# 2.

# 3.

```
```bash solucion
# 1.
npx playwright test --grep "@humo|@regresion" -x
# 2.
npx playwright test tests/pantalla --grep @regresion --retries=2
# 3.
npx playwright test --last-failed --headed
```
```js comprobar
{ comandos(l, A) { if (l.length !== 3) return `Encontré ${l.length} comandos y deben ser tres.`; const r = l.map(A.playwright); const e = r.findIndex((x) => x.error); if (e >= 0) return `Comando ${e + 1}: ${r[e].error}`; if (!A.mismas(r[0], [0, 2, 3, 4])) return `El comando 1 correría ${r[0].pruebas ? r[0].pruebas.length : 0} pruebas y deben ser cuatro: las de humo y las de regresión.`; if (!r[0].op.x && r[0].op.maxFailures !== '1') return 'El comando 1 debe detenerse en el primer fallo.'; if (!A.mismas(r[1], [4])) return 'El comando 2 debe correr solo la regresión de `tests/pantalla`.'; if (r[1].op.retries !== '2') return 'Al comando 2 le faltan los 2 reintentos.'; if (!r[2].op.lastFailed) return 'El comando 3 debe correr solo las que fallaron.'; if (!r[2].op.headed) return 'En el comando 3 el navegador debe verse.'; return null; } }
```
- malo: `"@humo|@regresion"` => `"@humo @regresion"` :: exige las dos etiquetas juntas
- malo: ` -x` => `` :: no se detiene
- malo: `tests/pantalla --grep` => `--grep` :: incluye las de API
- pista: En `--grep`, el signo `|` significa «o». Va entre comillas para que la terminal no lo interprete.
- pista: Filtro de carpeta y filtro de etiqueta se pueden usar juntos. Los reintentos van con `--retries=2`.
- pista: `-x` se detiene en el primer fallo y `--last-failed` repite los que fallaron.
explica: Sin comillas, la terminal cree que `|` es suyo e intenta ejecutar un programa llamado `@regresion`. No existe, por fortuna.

## Computador
En la carpeta `practica`, prueba cada forma de ejecutar:

```bash
npx playwright test --list
```
```bash
npx playwright test tests/listo.spec.js --headed
```
```bash
npx playwright test --ui
```

Cierra la ventana del modo UI cuando termines. Luego abre `lecciones/04-ejecutar/ejercicio.spec.js`, cambia `test.fixme` por `test` y agrega la etiqueta `@humo` a las dos pruebas que indica el archivo. Ejecuta:

```bash
npx playwright test lecciones/04 --grep "@humo"
```
```bash
npx playwright show-report
```
```bash
npm run comprobar 4
```

**Resultado esperado:** corren 2 de las 3 pruebas del archivo y el reporte se abre en `http://localhost:9323`. Para cerrarlo, <kbd>Ctrl</kbd> + <kbd>C</kbd> en la terminal.

**Si falla:** `No tests found` significa que el filtro no coincidió con nada: revisa la etiqueta con `--list`. Si el puerto 9323 está ocupado, usa `npx playwright show-report --port 9400`.

## Lider
Este es el paso de pruebas de la ejecución automática. Lleva tres meses sin una sola falla. Impecable, dicen.

```bash
npm ci
npx playwright install chromium
npx playwright test --grep "@humo" || true
echo "Pruebas ejecutadas"
```
lineas: 3
pista: ¿Qué hace la terminal cuando un comando falla y después viene `|| true`?

`|| true` significa «y si falla, di que salió bien». El paso queda en verde aunque no pase ni una. Tres meses sin fallas, efectivamente: también sin pruebas.

**Regla para revisar:** el comando de pruebas va solo, sin nada que esconda su resultado. Desconfía también de `continue-on-error: true`.

## Resumen
| Comando | Qué corre |
|---|---|
| `npx playwright test` | Todas |
| `npx playwright test tests/api` | Una carpeta o archivo |
| `npx playwright test pago.spec.js:8` | La prueba de esa línea |
| `npx playwright test --grep "@humo"` | Por etiqueta o título |
| `npx playwright test --grep-invert "@lenta"` | Todas menos esas |
| `... --headed` / `--ui` / `--debug` | Con navegador visible / modo UI / paso a paso |
| `... --last-failed` / `-x` | Solo las fallidas / parar en la primera |
| `npx playwright show-report` | Abrir el reporte HTML |

**Para llevar:** antes de celebrar el verde, mira cuántas pruebas corrieron.
