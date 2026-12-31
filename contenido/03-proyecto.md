leccion: 3
titulo: Un proyecto por dentro
minutos: 40
objetivo: Reconocer cada archivo de un proyecto de Playwright y ajustar su configuración.
sintaxis: objetos { nombre: valor }, listas [ ], export default, defineConfig, process.env, ? :
practica: Escribir un playwright.config.js que se comporte distinto en local y en la ejecución automática

## Lograr
Vas a abrir un proyecto ajeno y saber qué es cada archivo, qué puedes tocar y qué no.

**En qué situación real sirve.** Heredas un proyecto de pruebas. Quien lo hizo ya no está y la documentación es un README que dice «TODO». Estos archivos te cuentan casi todo:

| Archivo o carpeta | Qué es | ¿Lo editas? |
|---|---|---|
| `package.json` | Nombre, comandos cortos y paquetes que necesita el proyecto | Sí, con cuidado |
| `package-lock.json` | La versión exacta de cada paquete instalado | No: lo mantiene npm |
| `node_modules/` | Los paquetes descargados | Nunca. Tampoco se sube a Git |
| `playwright.config.js` | Cómo se ejecutan las pruebas | Sí |
| `tests/` | Tus pruebas | Sí, es tu trabajo |
| `test-results/` | Capturas y trazas de los fallos | No. Se borra y se vuelve a crear |
| `playwright-report/` | El reporte HTML | No. Tampoco se sube a Git |

## Ejemplo
Esta es una prueba común y, debajo, la configuración que la hace posible. Fíjate en que la prueba usa `/recaudos` y no la dirección completa: el resto lo pone `baseURL`.

```js ejemplo archivo=tests/pantallas.spec.js
import { test, expect } from '@playwright/test';

test('la página de retiros abre', async ({ page }) => {
  await page.goto('/retiros');
  await expect(page).toHaveTitle('Retiros | Punto Ceiba');
});
```

```js toca archivo=playwright.config.js
import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  retries: process.env.CI ? 1 : 0,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3123',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],
});
```

## Sintaxis
### Un objeto: `{ nombre: valor }`
Qué es: Un grupo de datos con nombre, separados por comas. Es la idea de un JSON, escrita en JavaScript.
Por qué va ahí: La configuración es un objeto: cada opción tiene su nombre y su valor.
Variantes: En JavaScript el nombre va sin comillas y se permite una coma al final. En un archivo `.json`, las comillas dobles son obligatorias y la coma final está prohibida.
Si falta: Sin una coma entre opciones, `SyntaxError: Unexpected token, expected ","`.

### Un objeto dentro de otro
Qué es: Un valor también puede ser un objeto. Aquí `use` contiene `baseURL`, `trace` y `screenshot`.
Por qué va ahí: Playwright busca cada opción en su lugar. `testDir` va en el primer nivel; `baseURL`, dentro de `use`.
Variantes: Dentro de `use` va lo que afecta al navegador y a las peticiones. Afuera, lo que afecta a la ejecución.
Si falta: Si pones `baseURL` fuera de `use`, no hay error en la configuración: simplemente no hace nada. Te enteras cuando `page.goto('/retiros')` dice `Cannot navigate to invalid URL`.

### Una lista: `[ ]`
Qué es: Varios valores en orden, separados por comas y entre corchetes.
Por qué va ahí: `projects` acepta varios navegadores, así que es una lista aunque hoy tenga uno.
Variantes: Lista de textos: `['chromium', 'firefox']`. Lista de objetos: `[{ name: 'chromium' }, { name: 'firefox' }]`.
Si falta: Sin los corchetes, Playwright avisa que `config.projects must be an array`.

### `export default`
Qué es: Entrega algo a quien importe este archivo. `default` significa «esto es lo principal».
Por qué va ahí: Playwright abre `playwright.config.js` y toma lo que exporta. Si no exporta, no hay configuración.
Variantes: En proyectos antiguos: `module.exports = defineConfig({ ... });`.
Si falta: La configuración se ignora y todo corre con los valores de fábrica, sin decir una palabra.

### `defineConfig( )` y `devices`
Qué es: `defineConfig` recibe el objeto y lo devuelve; sirve para que el editor te sugiera opciones y marque errores. `devices` es un catálogo de dispositivos listos.
Por qué va ahí: `devices['Desktop Chrome']` trae el tamaño de pantalla y otros datos de un navegador de escritorio.
Variantes: `devices['iPhone 13']` para simular un teléfono. Los corchetes permiten usar un nombre con espacios.
Si falta: Sin `defineConfig` también funciona, pero pierdes la ayuda del editor.

### Los tres puntos `...`
Qué es: Copian aquí todo el contenido de otro objeto. Se llama *spread*.
Por qué va ahí: Dentro de `use` pone los datos de `Desktop Chrome` sin escribirlos uno por uno.
Variantes: Lo usarás mucho en la lección 7 para armar datos de prueba.
Si falta: El proyecto quedaría sin esos valores del dispositivo.

### `process.env.CI`
Qué es: `process.env` guarda las variables de entorno: valores que llegan desde fuera del código. `CI` es una que casi todos los sistemas de ejecución automática definen.
Por qué va ahí: Permite saber si las pruebas corren en tu computador o en un servidor.
Variantes: Cualquier nombre: `process.env.BASE_URL`. Siempre llega como texto.
Si falta: Si la variable no existe, vale `undefined`. No da error.

### La pregunta corta `condición ? sí : no`
Qué es: Un `if` en una línea. Si lo que está antes de `?` se cumple, usa el primer valor; si no, el segundo.
Por qué va ahí: `process.env.CI ? 1 : 0` se lee «¿estoy en ejecución automática? Entonces 1 reintento; si no, 0».
Variantes: `!!process.env.CI` convierte el valor en `true` o `false`. Lo verás en `forbidOnly`.
Si falta: Sin los dos puntos y la segunda parte, `SyntaxError`.

### Números grandes: `30_000`
Qué es: El guion bajo separa miles para leer mejor. `30_000` y `30000` son lo mismo.
Por qué va ahí: Playwright mide los tiempos en milisegundos. Un cero de más son nueve minutos menos de tu vida.
Variantes: `timeout: 30_000` es el límite de la prueba completa; `expect: { timeout: 5_000 }`, el de cada verificación de pantalla.
Si falta: Se usan los valores de fábrica: 30 segundos por prueba y 5 por verificación.

## Predice
La configuración tiene `retries: process.env.CI ? 2 : 0`. En tu computador, donde `CI` no existe, una prueba falla la primera vez. ¿Qué ocurre?

- [ ] Se reintenta dos veces :: Eso pasaría si `CI` existiera.
- [x] Queda fallida de una vez, sin reintentos :: `process.env.CI` vale `undefined`, que cuenta como «no». Se usa el valor después de `:`, que es 0.
- [ ] Da error, porque `CI` no está definida :: Leer una variable de entorno que no existe entrega `undefined`, sin error.
- [ ] Se marca como inestable :: Para eso tendría que haber un reintento que pasara.

## Ejercicio 1 | completar | El package.json del equipo
El equipo quiere que `npm test` ejecute las pruebas y que `npm run reporte` abra el reporte HTML. Además, Playwright debe quedar en la versión **exacta** 1.63.0.

archivo: package.json
```json inicial
{
  "name": "pruebas-corresponsal",
  "private": true,
  "scripts": {
    "test": "____",
    "reporte": "____"
  },
  "devDependencies": {
    "@playwright/test": "____"
  }
}
```
```json solucion
{
  "name": "pruebas-corresponsal",
  "private": true,
  "scripts": {
    "test": "playwright test",
    "reporte": "playwright show-report"
  },
  "devDependencies": {
    "@playwright/test": "1.63.0"
  }
}
```
```js comprobar
{ valor(v) { const s = v.scripts || {}; if (!/^(npx )?playwright test$/.test((s.test || '').trim())) return '`scripts.test` debe ejecutar las pruebas de Playwright.'; if (!/^(npx )?playwright show-report$/.test((s.reporte || '').trim())) return '`scripts.reporte` debe abrir el reporte: el comando es `playwright show-report`.'; const d = (v.devDependencies || {})['@playwright/test']; if (d !== '1.63.0') return /^[\^~]/.test(d || '') ? `\`${d}\` acepta versiones más nuevas. Para fijarla, quita el símbolo del comienzo.` : 'Revisa la versión de `@playwright/test`.'; return null; } }
```
- malo: `"1.63.0"` => `"^1.63.0"` :: el ^ permite versiones nuevas
- malo: `"playwright test"` => `"jest"` :: ejecuta otra herramienta
- malo: `"playwright test",` => `"playwright test"` :: falta una coma, JSON inválido
- pista: Dentro de `scripts` escribes lo mismo que en la terminal, y el `npx` sobra.
- pista: El reporte se abre con `playwright show-report`.
- pista: Una versión exacta va sin `^` ni `~`: solo los números.
explica: En `scripts`, npm ya sabe buscar en `node_modules`, por eso no hace falta `npx`. El `^` significa «esta o una compatible más nueva»; sin él, la versión queda fija.

## Ejercicio 2 | corregir | La configuración que no configura
Con este archivo, `page.goto('/recaudos')` falla y los reintentos no funcionan. La carpeta de pruebas es `./tests`, la dirección base es `http://localhost:3123` y debe haber 1 reintento. Corrígelo.

archivo: playwright.config.js
```js inicial
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './test',
  baseURL: 'http://localhost:3123',
  retries: '1',
  use: {
    screenshot: 'only-on-failure',
  },
});
```
```js solucion
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  retries: 1,
  use: {
    baseURL: 'http://localhost:3123',
    screenshot: 'only-on-failure',
  },
});
```
```js comprobar
{ valor(v) { const u = v.use || {}; if (v.baseURL) return '`baseURL` está en el primer nivel, y ahí Playwright no la lee. Va dentro de `use`.'; if (!/^http:\/\/localhost:3123\/?$/.test(u.baseURL || '')) return 'Falta `baseURL` dentro de `use`.'; if (!/^(\.\/)?tests\/?$/.test(v.testDir || '')) return 'La carpeta de pruebas es `./tests`.'; if (v.retries !== 1) return '`retries` debe ser el número 1, no un texto.'; return null; } }
```
- malo: `retries: 1` => `retries: '1'` :: texto en vez de número
- malo: `  retries: 1,\n  use: {\n    baseURL: 'http://localhost:3123',` => `  retries: 1,\n  baseURL: 'http://localhost:3123',\n  use: {` :: baseURL fuera de use
- malo: `./tests` => `./test` :: carpeta equivocada
- pista: Son tres errores: uno de nombre, uno de lugar y uno de tipo de dato.
- pista: ¿En qué nivel va `baseURL` en el ejemplo?
- pista: Un número se escribe sin comillas.
explica: Ninguno de los tres daba un mensaje claro en la configuración. Por eso, cuando algo «no hace caso», lo primero es revisar si la opción está en el nivel correcto.

## Ejercicio 3 | escribir | Una configuración desde cero
Escribe un `playwright.config.js` con:

- las pruebas en `./tests`;
- el reporte `html`;
- dentro de `use`: dirección base `http://localhost:3123`, traza `retain-on-failure` y captura `only-on-failure`.

archivo: playwright.config.js
```js inicial
// Empieza por importar defineConfig
```
```js solucion
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3123',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
});
```
```js comprobar
{ valor(v) { if (!Object.keys(v).length) return 'El archivo no exporta nada. Falta `export default`.'; const u = v.use || {}; const r = JSON.stringify(v.reporter || ''); if (!/^(\.\/)?tests\/?$/.test(v.testDir || '')) return 'Falta `testDir` con `./tests`.'; if (!r.includes('"html"')) return 'Falta el reporte `html`.'; if (!/localhost:3123/.test(u.baseURL || '')) return 'Falta `baseURL` dentro de `use`.'; if (u.trace !== 'retain-on-failure') return 'Falta `trace` dentro de `use`, con el valor `retain-on-failure`.'; if (u.screenshot !== 'only-on-failure') return 'Falta `screenshot` dentro de `use`, con el valor `only-on-failure`.'; return null; } }
```
- malo: `export default ` => `` :: no exporta la configuración
- malo: `    trace: 'retain-on-failure',\n` => `` :: falta la traza
- malo: `trace: 'retain-on-failure'` => `trace: 'on-failure'` :: valor inventado
- pista: La estructura es `import`, luego `export default defineConfig({ ... });`.
- pista: Hay dos niveles: `testDir` y `reporter` afuera; lo demás dentro de `use: { }`.
- pista: `use: { baseURL: 'http://localhost:3123', trace: 'retain-on-failure', screenshot: 'only-on-failure' }`.
explica: Con `retain-on-failure` se graba la traza de cada prueba y se conserva solo la de las que fallan. Es la evidencia que en un caso manual te tocaba armar a punta de capturas.

## Ejercicio 4 | reto | Local relajado, automático estricto
Reglas del equipo:

- En la **ejecución automática** (existe la variable `CI`): 2 reintentos y `forbidOnly` en `true`, para que un `test.only` olvidado detenga todo.
- En **local**: 0 reintentos y `forbidOnly` en `false`.
- El proveedor de recaudos es lento: cada verificación puede esperar hasta **10 segundos** y la prueba completa hasta **60**.
- La dirección base sale de la variable `BASE_URL`; si no existe, es `http://localhost:3123`.

archivo: playwright.config.js
```js inicial
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',

});
```
```js solucion
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  retries: process.env.CI ? 2 : 0,
  forbidOnly: process.env.CI ? true : false,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: process.env.BASE_URL ? process.env.BASE_URL : 'http://localhost:3123',
  },
});
```
```js comprobar
{ entornos: [{ BASE_URL: '' }, { CI: 'true', BASE_URL: 'https://pruebas.ejemplo.test' }], valor(a, b) { if (b.retries !== 2) return 'Con `CI`, deben ser 2 reintentos.'; if (a.retries !== 0) return 'En local deben ser 0 reintentos, y como número.'; if (b.forbidOnly !== true) return 'Con `CI`, `forbidOnly` debe ser `true`.'; if (a.forbidOnly !== false) return 'En local, `forbidOnly` debe ser `false`.'; if (!a.expect || a.expect.timeout !== 10000) return 'Las verificaciones deben esperar 10 segundos: `expect: { timeout: ... }`, en milisegundos.'; if (a.timeout !== 60000) return 'La prueba completa debe tener 60 segundos, en milisegundos.'; if (!a.use || a.use.baseURL !== 'http://localhost:3123') return 'Sin `BASE_URL`, la dirección debe ser `http://localhost:3123`.'; if (b.use.baseURL !== 'https://pruebas.ejemplo.test') return 'Cuando existe `BASE_URL`, hay que usarla.'; return null; } }
```
- malo: `process.env.CI ? 2 : 0` => `2` :: reintenta siempre
- malo: `10_000` => `10` :: 10 milisegundos
- malo: `process.env.BASE_URL ? process.env.BASE_URL : 'http://localhost:3123'` => `'http://localhost:3123'` :: ignora la variable
- pista: Usa `process.env.CI ? valorSi : valorNo` dos veces.
- pista: Los tiempos van en milisegundos. El de las verificaciones va en `expect: { timeout: ... }` y el de la prueba en `timeout`.
- pista: `baseURL: process.env.BASE_URL ? process.env.BASE_URL : 'http://localhost:3123'`.
explica: También sirve `!!process.env.CI` para `forbidOnly` y `process.env.BASE_URL || 'http://localhost:3123'` para la dirección. El mismo código se comporta distinto según el lugar, sin que nadie edite el archivo «solo para esta corrida».

## Computador
1. Abre la carpeta `practica` y busca cada archivo de la tabla del comienzo.
2. Abre `playwright.config.js`. Identifica `testDir`, `use`, `baseURL` y `webServer`, que enciende el servicio de práctica antes de las pruebas.
3. Abre `lecciones/03-proyecto/ejercicio.config.js`. Es una configuración incompleta: sigue los comentarios.
4. Prueba tu configuración sin ejecutar nada, solo listando las pruebas:

```bash
npx playwright test -c lecciones/03-proyecto/ejercicio.config.js --list
```

5. Comprueba:

```bash
npm run comprobar 3
```

**Resultado esperado:** la lista muestra las pruebas de la carpeta `tests` y termina en `Total: ... tests`. El segundo comando responde `Lección 3: aprobada`.

**Si falla:** `No tests found` indica que `testDir` no apunta a la carpeta correcta: la ruta se calcula desde donde está el archivo de configuración, por eso ahí es `../../tests`. Si dice `SyntaxError`, revisa comas y llaves en la línea que señala.

## Lider
Alguien pide aprobar esta configuración con el comentario «así ya no se nos cae la ejecución automática».

```js
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  retries: 5,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3123',
    trace: 'on-first-retry',
  },
});
```
lineas: 6
pista: ¿Qué pasa con una prueba que falla cuatro veces y pasa a la quinta?

Con cinco reintentos, una prueba que falla el 80 % de las veces termina en verde. La ejecución «ya no se cae» de la misma forma en que una alarma deja de sonar cuando le quitas la batería. Los defectos intermitentes de la aplicación, que suelen ser los peores, quedan escondidos.

**Regla para revisar:** 0 reintentos en local y 1 o 2 en la ejecución automática. Lo que pase solo al reintentar se investiga: Playwright lo marca como *flaky*.

## Resumen
| Sintaxis u opción | Para qué |
|---|---|
| `{ nombre: valor }` | Objeto: datos con nombre |
| `[a, b]` | Lista de valores |
| `export default defineConfig({ ... })` | Entregar la configuración |
| `use: { baseURL, trace, screenshot }` | Opciones del navegador y las peticiones |
| `process.env.CI ? 1 : 0` | Un valor en automático y otro en local |
| `timeout` / `expect: { timeout }` | Límite de la prueba / de cada verificación |
| `"@playwright/test": "1.63.0"` | Versión exacta, sin `^` |

**Para llevar:** si una opción parece no hacer nada, probablemente está en el nivel equivocado.
