leccion: 2
titulo: Preparar el computador
minutos: 40
objetivo: Dejar listo el computador y comprobar cada instalación antes de seguir.
sintaxis: Comandos de terminal: node, npm, npx, cd
practica: Instalar el proyecto de práctica y ver sus pruebas en verde

## Lograr
Vas a instalar lo necesario, en orden, y a comprobar cada paso antes del siguiente.

**En qué situación real sirve.** Entras a un proyecto, clonas el repositorio y el instructivo dice «instale las dependencias y ejecute». Eso es todo el instructivo. Aquí aprendes qué significa.

| Herramienta | Qué es | Para qué la usas |
|---|---|---|
| **Node.js** | El programa que ejecuta JavaScript fuera del navegador | Correr las pruebas |
| **npm** | El instalador de paquetes; llega con Node.js | Descargar Playwright |
| **Visual Studio Code** | Un editor de código gratuito | Escribir las pruebas |
| **Terminal** | Una ventana donde escribes órdenes | Instalar y ejecutar |
| **Navegador de Playwright** | Una copia propia de Chromium | Abrir pantallas sin tocar tu navegador de siempre |

## Ejemplo
Cuando todo está instalado, esta prueba corre en tu computador. Aquí corre simulada: es la misma que está en `practica/tests/listo.spec.js`.

```js ejemplo archivo=tests/listo.spec.js
import { test, expect } from '@playwright/test';

test('el servicio de práctica responde', async ({ request }) => {
  const respuesta = await request.get('/api/salud');
  expect(respuesta.status()).toBe(200);
});

test('el navegador abre la página de inicio', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveTitle('Corresponsal Punto Ceiba');
});
```

La primera comprueba Node.js, los paquetes y el servicio local. La segunda, además, que el navegador de Playwright quedó instalado. Si solo pasa la primera, ya sabes qué falta.

## Sintaxis
Esta lección no trae JavaScript nuevo. La sintaxis es la de la terminal: `programa orden opciones`.

### Abrir la terminal
Qué es: Una ventana de texto que ejecuta lo que escribes cuando presionas <kbd>Enter</kbd>.
Por qué va ahí: Todo Playwright se maneja con comandos. El editor ayuda; la terminal manda.
Variantes: **Mac:** <kbd>Cmd</kbd> + <kbd>Espacio</kbd>, escribe `Terminal`. **Windows:** menú Inicio, escribe `PowerShell`. **En Visual Studio Code:** menú *Terminal → New Terminal*, que ya abre en la carpeta del proyecto.
Si falta: Si ves un cursor parpadeando y nada más, está bien: te está esperando.

### `node --version`
Qué es: `node` es el programa y `--version` una opción que le pide su versión.
Por qué va ahí: Es la primera comprobación. Si responde, Node.js está instalado y la terminal lo encuentra.
Variantes: `node -v` es lo mismo, más corto. Este proyecto necesita la versión 20.12 o una superior.
Si falta: **Mac:** `command not found: node`. **Windows:** `El término 'node' no se reconoce`. Instala Node.js y **abre una terminal nueva**: la vieja no se entera de lo recién instalado.

### `cd carpeta`
Qué es: Cambia la carpeta donde está parada la terminal (*change directory*).
Por qué va ahí: `npm` y `npx` trabajan sobre la carpeta actual. En la carpeta equivocada, todo falla con mucha convicción.
Variantes: `cd ..` sube un nivel. `cd "Mis pruebas"` lleva comillas si hay espacios. `pwd` muestra dónde estás.
Si falta: `npm error enoent Could not read package.json`: estás fuera del proyecto.

### `npm install`
Qué es: Lee `package.json` y descarga los paquetes en la carpeta `node_modules`.
Por qué va ahí: El repositorio trae la lista de lo que necesita, no los paquetes. Esta orden los trae.
Variantes: `npm i` es la forma corta. `npm ci` instala exactamente lo que dice `package-lock.json`, sin cambiarlo; se usa en la ejecución automática.
Si falta: `npx playwright test` no encuentra Playwright, o `Cannot find module '@playwright/test'`.

### `npx playwright install chromium`
Qué es: `npx` ejecuta un programa instalado en el proyecto. Aquí ejecuta `playwright` y le pide instalar el navegador `chromium`.
Por qué va ahí: Playwright usa una copia propia del navegador, de una versión exacta. Así no depende de cuál tengas tú.
Variantes: `npx playwright install` descarga todos. `chrome` instala el navegador comercial, que es otro.
Si falta: `Executable doesn't exist at ...` y un recuadro que te dice justo este comando. Es de los errores más amables que vas a ver.

### `npx playwright test`
Qué es: Ejecuta las pruebas del proyecto.
Por qué va ahí: Va de último: necesita paquetes, navegador y estar en la carpeta correcta.
Variantes: Las ves todas en la lección 4.
Si falta: Sin `npx`, la terminal responde que no reconoce `playwright`: está instalado en el proyecto, no en todo el computador.

## Predice
Clonaste el proyecto, entraste a la carpeta y ejecutaste `npm install` sin errores. Ahora corres `npx playwright test`. La prueba de API pasa y la de pantalla falla con este mensaje:

```texto
browserType.launch: Executable doesn't exist at .../chromium_headless_shell-1243/...
```

¿Qué faltó?

- [ ] Volver a correr `npm install` :: Los paquetes ya están: por eso pasó la prueba de API.
- [x] `npx playwright install chromium` :: Los paquetes y el navegador se instalan por separado. `npm install` trae el código de Playwright, no el navegador.
- [ ] Encender el servicio :: Si estuviera apagado también fallaría la prueba de API.
- [ ] Instalar otro navegador desde su página oficial :: Playwright no usa tu navegador: usa su propia copia.

## Ejercicio 1 | completar | ¿Está todo instalado?
Completa los tres comandos que muestran la versión de Node.js, de npm y del Playwright del proyecto.

```bash inicial
# Versión de Node.js
node ____
# Versión de npm
npm ____
# Versión del Playwright instalado en este proyecto
____ playwright --version
```
```bash solucion
# Versión de Node.js
node --version
# Versión de npm
npm --version
# Versión del Playwright instalado en este proyecto
npx playwright --version
```
```js comprobar
{ comandos(l, A) { if (l.some((x) => x.includes('____'))) return 'Quedan espacios `____` por completar.'; const e = A.equipo(l, '~/practica', '~/practica'); if (e.error) return e.error; for (const [k, n] of [['node', 'Node.js'], ['npm', 'npm'], ['playwright', 'Playwright']]) if (!e.versiones.includes(k)) return `Falta consultar la versión de ${n}.`; return null; } }
```
- malo: `node --version` => `node version` :: sin guiones, node busca un archivo llamado version
- malo: `npx playwright` => `playwright` :: sin npx
- pista: Las opciones de la terminal suelen empezar con dos guiones.
- pista: `--version` sirve para casi cualquier programa.
- pista: Playwright vive dentro del proyecto, y para llamarlo se usa `npx`.
explica: `node --version` y `npm --version` preguntan por programas del computador. `npx playwright --version` pregunta por el que trae el proyecto, que es el que cuenta.

## Ejercicio 2 | corregir | El instructivo que alguien escribió de memoria
Estas son las instrucciones del equipo para preparar el proyecto desde la carpeta que contiene `practica`. Están en desorden y hay un comando mal escrito. Déjalas funcionando.

```bash inicial
npx playwright test
npm instal
cd practica
npx playwright install chromium
```
```bash solucion
cd practica
npm install
npx playwright install chromium
npx playwright test
```
```js comprobar
{ comandos(l, A) { const e = A.equipo(l, '~/javascript-playwright', '~/javascript-playwright/practica'); if (e.error) return e.error; if (!e.paquetes) return 'Falta instalar los paquetes.'; if (!e.navegador) return 'Falta instalar el navegador.'; if (!e.corrio) return 'Falta ejecutar las pruebas al final.'; return null; } }
```
- malo: `cd practica\n` => `` :: nunca entra a la carpeta
- malo: `npm install\n` => `` :: no instala los paquetes
- malo: `npx playwright install chromium\n` => `` :: olvida el navegador
- pista: Primero hay que estar en la carpeta correcta.
- pista: ¿Qué necesita `npx playwright test` para poder correr? Eso va antes.
- pista: Orden: entrar, paquetes, navegador, pruebas. Y es `install`, con doble ele.
explica: Cada paso depende del anterior: la carpeta tiene el `package.json`, el `package.json` trae Playwright y Playwright instala su navegador.

## Ejercicio 3 | escribir | Un proyecto nuevo, desde cero
Estás en tu carpeta personal. Escribe los comandos para crear una carpeta `mis-pruebas`, entrar en ella y crear un proyecto nuevo de Playwright con su asistente oficial.

```bash inicial
# Un comando por línea
```
```bash solucion
mkdir mis-pruebas
cd mis-pruebas
npm init playwright@latest
```
```js comprobar
{ comandos(l, A) { const e = A.equipo(l, '~'); if (e.error) return e.error; if (!e.creado) return 'Falta crear el proyecto de Playwright.'; if (e.creadoEn !== '~/mis-pruebas') return `El proyecto quedó en \`${e.creadoEn}\` y debía quedar en \`mis-pruebas\`.`; return null; } }
```
- malo: `cd mis-pruebas\n` => `` :: crea el proyecto en la carpeta personal
- malo: `npm init playwright@latest` => `npm init` :: crea un proyecto vacío, sin Playwright
- malo: `mkdir mis-pruebas\n` => `` :: entra a una carpeta que no existe
- pista: Crear una carpeta es `mkdir nombre`.
- pista: Después de crearla hay que entrar con `cd`.
- pista: El asistente se llama con `npm init playwright@latest`.
explica: `npm init playwright@latest` hace unas preguntas (elige JavaScript) y deja listos la configuración, una prueba de ejemplo y el navegador. Aquí `@latest` tiene sentido: el proyecto apenas nace.

## Ejercicio 4 | reto | El computador nuevo de la analista
Reglas del equipo: *antes de instalar se comprueba la versión de Node.js; los paquetes se instalan **exactamente** como dice `package-lock.json`, sin modificarlo; se descarga solo Chromium; y se termina ejecutando las pruebas.*

La terminal está en `~` y el proyecto en `~/proyectos/corresponsal/practica`. Escribe los comandos.

```bash inicial
# Estás en ~
```
```bash solucion
node --version
cd proyectos/corresponsal/practica
npm ci
npx playwright install chromium
npx playwright test
```
```js comprobar
{ comandos(l, A) { const e = A.equipo(l, '~', '~/proyectos/corresponsal/practica'); if (e.error) return e.error; if (!e.versiones.includes('node')) return 'Falta comprobar la versión de Node.js.'; const n = l.findIndex((x) => /node\s+(-v|--version)/.test(x)); const i = l.findIndex((x) => /npm\s+(ci|i|install)\b/.test(x)); if (n > i) return 'La versión se comprueba antes de instalar.'; if (!e.exacto) return '`npm install` puede modificar `package-lock.json`. Hay otra orden que instala exactamente lo que dice.'; if (!e.navegadores || e.navegadores.join() !== 'chromium') return 'La regla dice que solo se descarga Chromium.'; if (!e.corrio) return 'Falta ejecutar las pruebas.'; return null; } }
```
- malo: `npm ci` => `npm install` :: puede cambiar el package-lock
- malo: `install chromium` => `install` :: descarga todos los navegadores
- malo: `node --version\n` => `` :: no comprueba la versión
- pista: Para entrar a una carpeta dentro de otra: `cd una/otra/mas`.
- pista: La lección menciona una variante de `npm install` que respeta `package-lock.json` al pie de la letra.
- pista: Es `npm ci`. Y a `npx playwright install` agrégale el nombre del navegador.
explica: Con `npm ci` todo el equipo corre la misma versión. Es la vacuna oficial contra «en mi máquina funciona».

## Computador
**1. Node.js.** Descarga la versión **LTS** desde [nodejs.org](https://nodejs.org) e instálala con las opciones por defecto. En Mac es un `.pkg` y en Windows un `.msi`. Abre una terminal **nueva** y comprueba:

```bash
node --version
```
```bash
npm --version
```

Deben responder dos números de versión. El de Node.js debe ser 20.12 o superior.

**2. Visual Studio Code.** Descárgalo de [code.visualstudio.com](https://code.visualstudio.com). Al abrirlo puedes instalar la extensión *Playwright Test for VS Code*: es útil, pero opcional.

**3. El proyecto.** En la página del repositorio, usa *Code → Download ZIP* y descomprímelo. Si ya usas Git:

```bash
git clone https://github.com/NathaliaReal/javascript-playwright.git
```

**4. Paquetes y navegador.** Abre la carpeta `practica` en Visual Studio Code, abre su terminal y ejecuta uno por uno:

```bash
npm install
```
```bash
npx playwright install chromium
```

**5. La comprobación final:**

```bash
npx playwright test tests/listo.spec.js
```

**Resultado esperado:** `2 passed`. Luego corre `npm run comprobar 2`, que revisa versiones, paquetes y navegador.

**Si falla:**

- **«npm no se reconoce»:** cierra la terminal y abre otra. Si sigue igual, reinstala Node.js.
- **PowerShell dice que la ejecución de scripts está deshabilitada:** usa `npm.cmd` y `npx.cmd`, o abre una terminal *Símbolo del sistema* (cmd).
- **La descarga se queda pegada:** suele ser la red corporativa. Mira la tabla de problemas del README y habla con tu área de tecnología antes de saltarte un control.

## Lider
Este es el instructivo de preparación que alguien propone para todo el equipo. El proyecto ya tiene Playwright en su `package.json`, con versión fija.

```bash
cd practica
npm ci
npm install @playwright/test@latest
npx playwright install chromium
npx playwright test
```
lineas: 3
pista: ¿Qué pasa si una persona lo ejecuta hoy y otra dentro de tres meses?

`npm install @playwright/test@latest` reemplaza la versión fija por la más nueva que exista ese día. Cada persona termina con una distinta y las pruebas empiezan a fallar en unos computadores y en otros no. La línea anterior ya instaló la versión correcta: esa sobra.

**Regla para revisar:** la versión se actualiza a propósito, en un cambio aparte y para todo el equipo.

## Resumen
| Comando | Para qué |
|---|---|
| `node --version` | Comprobar Node.js (20.12 o superior) |
| `cd carpeta` · `cd ..` · `pwd` | Entrar, subir, saber dónde estás |
| `npm install` | Instalar lo que pide `package.json` |
| `npm ci` | Instalar exactamente lo de `package-lock.json` |
| `npx playwright install chromium` | Descargar el navegador |
| `npx playwright test` | Ejecutar las pruebas |
| `npm init playwright@latest` | Crear un proyecto nuevo |

**Para llevar:** carpeta, paquetes, navegador, pruebas. En ese orden.
