leccion: 17
titulo: Llevarlo a un equipo
minutos: 45
objetivo: Compartir pruebas con Git, pedir revisión y ejecutarlas de forma automática.
sintaxis: git switch, add, commit, push; archivo YAML con on, jobs, steps, uses, run, env
practica: Una rama con tu prueba y un flujo de ejecución automática

## Lograr
Vas a subir tus pruebas a una rama, pedir que alguien las revise y dejar que se ejecuten solas con cada cambio.

**En qué situación real sirve.** Una suite que solo corre en tu computador cuando te acuerdas no es una red de seguridad. Es un pasatiempo.

## Ejemplo
Este archivo le dice a la plataforma del repositorio qué hacer con cada cambio propuesto. Se guarda en `.github/workflows/pruebas.yml`:

```yaml archivo=.github/workflows/pruebas.yml
name: Pruebas
on:
  pull_request:
    branches: [main]

jobs:
  playwright:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: lts/*
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
        env:
          TOKEN_COMERCIO: ${{ secrets.TOKEN_COMERCIO }}
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: reporte
          path: playwright-report/
          retention-days: 7
```

El camino completo de una prueba: **rama → commit → push → solicitud de cambio → pruebas automáticas y revisión → unión a `main`**.

En esta plataforma la solicitud se llama *pull request*. En otras se llama *merge request*. Es lo mismo: «propongo esto, revísenlo antes de unirlo».

## Sintaxis
### `git switch -c nombre-rama`
Qué es: Crea una rama (una copia de trabajo con nombre propio) y te pasa a ella.
Por qué va ahí: Va primero, antes de cambiar nada. En `main` vive lo que ya se aprobó.
Variantes: `git switch main` vuelve. En proyectos y tutoriales antiguos verás `git checkout -b`, que hace lo mismo.
Si falta: Tus cambios quedan en `main`, directamente o listos para discutirlos con quien la protege.

### `git status` y `git add archivo`
Qué es: `status` muestra qué cambió. `add` escoge qué entra en el próximo commit.
Por qué va ahí: Agregar por nombre obliga a mirar qué estás subiendo.
Variantes: `git add tests/` agrega una carpeta. `git add .` agrega **todo**, incluido lo que no viste.
Si falta: Sin `add`, `nothing added to commit`. Con `git add .` a ciegas, un día se va el archivo de claves.

### `git commit -m "mensaje"`
Qué es: Guarda lo escogido como un punto en la historia, con un mensaje.
Por qué va ahí: `-m` va seguido del mensaje entre comillas. Describe el cambio: «Agrega pruebas de reversos».
Variantes: Sin `-m` abre un editor de texto. Si quedaste atrapado en uno llamado Vim, se sale con `:q!`.
Si falta: Nada llega al repositorio. Con mensajes como «cambios» llega, pero nadie sabrá qué.

### `git push -u origin nombre-rama`
Qué es: Sube la rama. `origin` es el repositorio remoto.
Por qué va ahí: `-u` deja conectada tu rama con la remota. Solo hace falta la primera vez.
Variantes: Después basta `git push`.
Si falta: `The current branch has no upstream branch`. El mensaje incluye el comando que necesitas.

### `.gitignore`
Qué es: La lista de lo que Git debe ignorar.
Por qué va ahí: Está en la raíz del proyecto. Incluye `node_modules`, `test-results`, `playwright-report` y `.env`.
Variantes: Si un archivo ya se subió, agregarlo aquí no lo quita.
Si falta: Subes 200 MB de dependencias y las capturas de tus fallos. Con suerte, sin datos sensibles.

### YAML: `on`, `jobs` y `steps`
Qué es: Un formato de configuración donde los **espacios** indican qué va dentro de qué. `on`: cuándo corre. `jobs`: los trabajos. `steps`: sus pasos, en orden.
Por qué va ahí: Cada guion (`-`) es un elemento de una lista. Dos espacios por nivel.
Variantes: `on: push` corre con cada subida. `schedule` lo programa a una hora.
Si falta: Un espacio de menos cambia el significado. No admite tabulaciones; las rechaza con mensajes poco cariñosos.

### `uses` y `run`
Qué es: `uses` ejecuta una acción que alguien ya publicó. `run` ejecuta un comando de terminal.
Por qué va ahí: Traer el código e instalar Node.js ya está resuelto. Lo demás son los comandos que usas a diario.
Variantes: `with` le pasa opciones a una acción. El número tras `@` es su versión.
Si falta: Sin `checkout`, la máquina empieza vacía: no hay proyecto que probar.

### `npm ci` y `install --with-deps`
Qué es: `npm ci` instala exactamente lo que dice `package-lock.json`. `--with-deps` instala también lo que el navegador necesita en Linux.
Por qué va ahí: La máquina es nueva en cada ejecución. Nada de «pero si yo lo tenía instalado».
Variantes: Con `chromium` al final descarga solo ese navegador.
Si falta: Sin el navegador, `Executable doesn't exist`. Con `npm install` podrían entrar versiones distintas a las tuyas.

### `secrets` y `env`
Qué es: `secrets` son claves guardadas en la configuración del repositorio. `env` las entrega como variables de entorno.
Por qué va ahí: Es la contraparte de `process.env.TOKEN_COMERCIO`: la prueba no cambia y la clave no aparece en ningún archivo.
Variantes: Se crean en la configuración del repositorio, no en el YAML.
Si falta: La variable llega vacía y verás 401.

### `if: ${{ !cancelled() }}`
Qué es: «Haz este paso aunque el anterior haya fallado, salvo que cancelen la ejecución».
Por qué va ahí: El reporte se necesita justamente cuando algo falla.
Variantes: `if: failure()` lo sube solo cuando hay fallos.
Si falta: Al fallar las pruebas, el trabajo se detiene y el reporte se pierde.

## Predice
Las pruebas fallan. En el flujo, el paso que sube el reporte **no** tiene `if`. ¿Qué pasa?

```yaml
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        with:
          name: reporte
          path: playwright-report/
```

- [ ] Se sube el reporte y el trabajo queda en rojo :: Eso es lo que quieres, pero hay que pedirlo.
- [x] El trabajo queda en rojo y no hay reporte :: Un paso que falla detiene los siguientes. El reporte solo se guardaría cuando todo pasa, que es cuando nadie lo abre.
- [ ] El trabajo queda en verde :: Playwright termina con error si algo falla, y el trabajo lo respeta.
- [ ] Se repiten las pruebas :: Los reintentos se configuran en Playwright.

## Ejercicio 1 | completar | Tu prueba sale de casa
Tienes dos archivos nuevos: `tests/reverso.spec.js` y `.env`, que contiene una clave. Completa los comandos para subir **solo** la prueba en una rama nueva.

```bash inicial
git switch ____ pruebas-reverso
git add ____
git commit ____ "Agrega pruebas de reversos"
git push -u ____ pruebas-reverso
```
```bash solucion
git switch -c pruebas-reverso
git add tests/reverso.spec.js
git commit -m "Agrega pruebas de reversos"
git push -u origin pruebas-reverso
```
```js comprobar
{ comandos(l, A) { if (l.some((x) => x.includes('____'))) return 'Quedan espacios `____` por completar.'; const e = A.git(l); if (e.error) return e.error; const c = e.confirmados['pruebas-reverso'] || []; if (!c.length) return 'La rama `pruebas-reverso` no tiene ningún commit.'; const f = c.flatMap((x) => x.archivos); if (f.includes('.env')) return 'Subiste `.env`, que contiene una clave.'; if (!f.includes('tests/reverso.spec.js')) return 'La prueba no quedó en el commit.'; if (!e.subidas.includes('pruebas-reverso')) return 'Falta subir la rama.'; return null; } }
```
- malo: `add tests/reverso.spec.js` => `add .` :: sube también la clave
- malo: `switch -c` => `switch` :: la rama todavía no existe
- malo: `push -u origin` => `push -u main` :: main no es el repositorio remoto
- pista: Crear una rama nueva necesita una opción de una letra.
- pista: Nombra el archivo que quieres subir. El punto agrega todo, incluida la clave.
- pista: `-c`, `tests/reverso.spec.js`, `-m` y `origin`.
explica: `.env` debería estar además en `.gitignore`. Agregar por nombre es la primera barrera; `.gitignore`, la que funciona cuando hay afán.

## Ejercicio 2 | corregir | Verde por decreto
Este flujo nunca ha fallado, y ese es el síntoma. Tiene cuatro problemas:

1. no instala el navegador;
2. usa `npm install` y puede traer versiones distintas;
3. esconde los fallos;
4. pierde el reporte cuando algo falla.

```yaml inicial
name: Pruebas
on:
  pull_request:
    branches: [main]

jobs:
  playwright:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: lts/*
      - run: npm install
      - run: npx playwright test || true
      - uses: actions/upload-artifact@v4
        with:
          name: reporte
          path: playwright-report/
```
```yaml solucion
name: Pruebas
on:
  pull_request:
    branches: [main]

jobs:
  playwright:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: lts/*
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: reporte
          path: playwright-report/
```
```js comprobar
{ texto(t) { const c = t.replace(/(^|\s)#.*$/gm, ''); if (/\t/.test(c)) return 'YAML no admite tabulaciones: usa espacios.'; if (/npm (install|i)\s*$/m.test(c) || !/npm ci\b/.test(c)) return 'Usa `npm ci`, para instalar exactamente las versiones del proyecto.'; const ins = c.search(/npx playwright install/); const cor = c.search(/npx playwright test/); if (ins < 0) return 'Falta instalar el navegador: `npx playwright install --with-deps chromium`.'; if (!/playwright install[^\n]*--with-deps/.test(c)) return 'En una máquina Linux nueva falta `--with-deps`.'; if (cor < 0) return 'Falta el paso que corre las pruebas.'; if (ins > cor) return 'El navegador se instala antes de correr las pruebas.'; if (c.search(/npm ci/) > ins) return '`npm ci` va antes de instalar el navegador.'; if (/\|\|\s*(true|exit 0)|continue-on-error:\s*true/.test(c)) return 'Todavía hay algo que esconde los fallos.'; const sub = c.slice(c.search(/actions\/upload-artifact/)); if (!/actions\/upload-artifact/.test(c)) return 'Falta el paso que guarda el reporte.'; if (!/\n {8}if:\s*(\$\{\{\s*)?(!\s*cancelled\(\)|always\(\)|failure\(\))/.test(sub)) return 'El reporte se pierde cuando algo falla. Agrega `if: ${{ !cancelled() }}`, alineado con `uses` y `with`.'; if (/^ {0,5}- (uses|run)/m.test(c)) return 'Los pasos deben quedar dentro de `steps`, con la misma sangría.'; return null; } }
```
- malo: `playwright test\n` => `playwright test || true\n` :: esconde los fallos
- malo: `        if: ${{ !cancelled() }}\n` => `` :: pierde el reporte
- malo: `      - run: npx playwright install --with-deps chromium\n` => `` :: sin navegador
- malo: `npm ci` => `npm install` :: versiones sin fijar
- pista: Compara línea por línea con el ejemplo de la lección.
- pista: `|| true` convierte cualquier fallo en éxito. ¿Qué debe quedar en ese paso?
- pista: Agrega `- run: npx playwright install --with-deps chromium` antes de las pruebas, y el `if` en el último paso.
explica: Con `|| true`, el flujo informaba que los comandos se escribieron, no que las pruebas pasaron. Y sin navegador, ni siquiera corrían.

## Ejercicio 3 | escribir | De la rama a la revisión
Escribe los comandos completos. Tienes los mismos archivos: `tests/reverso.spec.js` y `.env`.

1. Crea la rama `limites-recarga`.
2. Mira qué archivos cambiaron.
3. Agrega solo la prueba.
4. Guarda con un mensaje de **al menos tres palabras** que diga qué hiciste.
5. Sube la rama.

```bash inicial
# Un comando por línea

```
```bash solucion
git switch -c limites-recarga
git status
git add tests/reverso.spec.js
git commit -m "Agrega pruebas de límites de recarga"
git push -u origin limites-recarga
```
```js comprobar
{ comandos(l, A) { const e = A.git(l); if (e.error) return e.error; if (e.principalTocada) return 'Hiciste el commit en `main`. Primero crea la rama.'; const c = e.confirmados['limites-recarga'] || []; if (!e.ramas.includes('limites-recarga')) return 'Falta crear la rama `limites-recarga`.'; if (!c.length) return 'La rama no tiene ningún commit.'; const f = c.flatMap((x) => x.archivos); if (f.includes('.env')) return 'El commit incluye `.env`, que tiene una clave.'; if (!f.includes('tests/reverso.spec.js')) return 'La prueba no quedó en el commit.'; if (!l.some((x) => /^git (status|diff)/.test(x))) return 'Falta mirar qué cambió antes de agregar.'; if (c.some((x) => x.mensaje.trim().split(/\s+/).length < 3)) return 'El mensaje es muy corto para explicar el cambio.'; if (!e.subidas.includes('limites-recarga')) return 'Falta subir la rama.'; return null; } }
```
- malo: `git add tests/reverso.spec.js` => `git add -A` :: sube la clave
- malo: `git switch -c limites-recarga\n` => `` :: trabaja en main
- malo: `"Agrega pruebas de límites de recarga"` => `"cambios"` :: mensaje que no dice nada
- pista: Los cinco pasos son cinco comandos, en ese orden.
- pista: Para mirar los cambios: `git status`.
- pista: Termina con `git push -u origin limites-recarga`.
explica: Después del `push`, la plataforma muestra un enlace para crear la solicitud de cambio. En su descripción cuenta qué prueba, cómo se ejecuta y qué quedó por fuera.

## Ejercicio 4 | reto | El flujo del equipo
Escribe el flujo completo con estas reglas:

1. Corre con cada solicitud de cambio hacia `main` **y** con cada subida a `main`.
2. Primero ejecuta solo las pruebas `@humo`. Si fallan, no sigue.
3. Después ejecuta todas.
4. La clave llega en la variable `TOKEN_COMERCIO` desde los secretos del repositorio, en **los dos** pasos.
5. El reporte se guarda **7 días**, incluso si algo falla.
6. El trabajo se cancela si pasa de **20 minutos**.

```yaml inicial
name: Pruebas
on:

jobs:
  playwright:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: lts/*
```
```yaml solucion
name: Pruebas
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  playwright:
    runs-on: ubuntu-latest
    timeout-minutes: 20
    env:
      TOKEN_COMERCIO: ${{ secrets.TOKEN_COMERCIO }}
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: lts/*
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test --grep "@humo"
      - run: npx playwright test
      - uses: actions/upload-artifact@v4
        if: ${{ !cancelled() }}
        with:
          name: reporte
          path: playwright-report/
          retention-days: 7
```
```js comprobar
{ texto(t) { const c = t.replace(/(^|\s)#.*$/gm, ''); if (/\t/.test(c)) return 'YAML no admite tabulaciones: usa espacios.'; const on = (/^on:([^]*?)^\S/m.exec(c.replace(/^on:/m, 'on:').concat('\nfin')) || [])[1] || ''; if (!/pull_request/.test(on)) return 'Falta correr con cada solicitud de cambio: `pull_request`.'; if (!/push/.test(on)) return 'Falta correr con cada subida a `main`: `push`.'; if ((on.match(/main/g) || []).length < 2) return 'Los dos eventos deben limitarse a la rama `main`.'; if (!/npm ci\b/.test(c)) return 'Falta instalar los paquetes con `npm ci`.'; if (!/playwright install[^\n]*--with-deps/.test(c)) return 'Falta instalar el navegador con `--with-deps`.'; const corridas = [...c.matchAll(/npx playwright test([^\n]*)/g)]; if (corridas.length < 2) return 'Deben ser dos ejecuciones: primero humo y después todas.'; if (!/(--grep|-g)[ =]["']?@humo/.test(corridas[0][1])) return 'La primera ejecución debe ser solo la de `@humo`.'; if (/--grep|-g /.test(corridas[1][1])) return 'La segunda ejecución debe correr todas, sin filtro.'; if (/\|\|\s*true|continue-on-error:\s*true/.test(c)) return 'Hay algo que esconde los fallos: si humo falla, no debe seguir.'; const sec = (c.match(/TOKEN_COMERCIO:\s*\$\{\{\s*secrets\.TOKEN_COMERCIO\s*\}\}/g) || []).length; if (!sec) return 'La clave debe llegar con `TOKEN_COMERCIO: ${{ secrets.TOKEN_COMERCIO }}`.'; const general = /^( {4}|)env:\s*\n\s+TOKEN_COMERCIO/m.test(c); if (!general && sec < 2) return 'La clave llega a un solo paso. Ponla en los dos, o en el `env` de todo el trabajo.'; const sub = c.slice(Math.max(0, c.search(/actions\/upload-artifact/))); if (!/actions\/upload-artifact/.test(c)) return 'Falta guardar el reporte.'; if (!/if:\s*(\$\{\{\s*)?(!\s*cancelled\(\)|always\(\))/.test(sub)) return 'El reporte debe guardarse aunque algo falle.'; if (!/retention-days:\s*7\b/.test(sub)) return 'El reporte se guarda 7 días: `retention-days`.'; if (!/timeout-minutes:\s*20\b/.test(c)) return 'Falta el tope de 20 minutos: `timeout-minutes`.'; return null; } }
```
- malo: `      - run: npx playwright test --grep "@humo"\n` => `` :: no corre humo primero
- malo: `${{ secrets.TOKEN_COMERCIO }}` => `clave-del-equipo` :: clave escrita en el archivo
- malo: `\n          retention-days: 7` => `` :: no define cuánto se guarda
- malo: `  push:\n    branches: [main]\n` => `` :: no corre al llegar a main
- pista: `on` lleva dos eventos, `push` y `pull_request`, cada uno con `branches: [main]`.
- pista: Si un paso falla, los siguientes no corren. Por eso basta con poner humo primero.
- pista: `env` puede ir a la altura de `steps`, y así sirve para todos los pasos del trabajo.
explica: Humo primero da una respuesta en un minuto cuando algo grave está roto. Poner la clave en el `env` del trabajo evita repetirla; ponerla en cada paso limita quién la ve. Las dos son válidas.

## Computador
1. Completa `lecciones/17-equipo/pruebas.yml` con las reglas que trae en los comentarios y compruébalo:

```bash
npm run comprobar 17
```

2. Practica Git en este mismo repositorio. Crea una rama y mira el estado:

```bash
git switch -c mi-practica
```
```bash
git status
```

3. Agrega y guarda uno de tus ejercicios:

```bash
git add practica/lecciones/01-anatomia/ejercicio.spec.js
```
```bash
git commit -m "Resuelve el ejercicio de la lección 1"
```

**Resultado esperado:** `Lección 17: aprobada` y un commit en la rama `mi-practica`. Si estás dentro de `practica`, la ruta del paso 3 empieza en `lecciones/`.

**Si falla:** `not a git repository` indica que descargaste el proyecto como ZIP: clónalo o ejecuta `git init`. Si Git pide tu nombre y correo, configúralos con `git config user.name` y `git config user.email`. Para subir la rama necesitas permiso en el repositorio: haz primero tu propia copia (*fork*).

## Lider
Solicitud de cambio: «Agrego la clave para que las pruebas corran en automático». Dos aprobaciones. Falta la tuya.

```yaml
jobs:
  playwright:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - run: npm ci
      - run: npx playwright install --with-deps chromium
      - run: npx playwright test
        env:
          TOKEN_COMERCIO: 8f2c91aa-4d10-prueba
```
lineas: 10
pista: ¿Qué información queda visible para cualquiera que abra este archivo?

La clave quedó escrita en el repositorio y en su historial. Que diga «prueba» no la hace inofensiva, y que tenga dos aprobaciones no la hace secreta.

```yaml
TOKEN_COMERCIO: ${{ secrets.TOKEN_COMERCIO }}
```

Además hay que reemplazar esa clave en el servicio: ya la vio más gente de la cuenta.

**Regla para revisar:** en un cambio de configuración, lee los valores, no solo los nombres.

## Resumen
| Comando | Para qué |
|---|---|
| `git switch -c rama` | Crear una rama y pasar a ella |
| `git status` | Ver qué cambió |
| `git add archivo` | Escoger qué entra |
| `git commit -m "mensaje"` | Guardar un punto en la historia |
| `git push -u origin rama` | Subir la rama |

| En el YAML | Para qué |
|---|---|
| `on` | Cuándo corre |
| `uses` / `run` | Acción publicada / comando |
| `secrets.NOMBRE` | Clave guardada fuera del código |
| `if: ${{ !cancelled() }}` | Correr aunque lo anterior falle |

**Para llevar:** si las pruebas no corren solas, tarde o temprano no corren.
