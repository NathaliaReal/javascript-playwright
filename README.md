# Primeros pasos en automatización con Playwright

Curso interactivo y gratuito, en español, para gente de QA que ya sabe probar y quiere que la prueba se ejecute sola.

**[Abrir el curso](https://nathaliareal.github.io/javascript-playwright/)** · sin instalar nada, sin registro

[![Una lección del curso: el código de una prueba, la pantalla simulada donde se ejecuta y la lista de pasos](docs/captura.png)](https://nathaliareal.github.io/javascript-playwright/)

**En esta página:** [Qué es](#1-qué-es-para-quién-y-qué-logras) · [El curso](#2-el-curso-en-el-navegador) · [Automatizar y Playwright](#3-qué-es-automatizar-y-qué-es-playwright) · [Contenido](#4-conocimientos-previos-y-contenido) · [Ruta](#5-ruta-sugerida) · [Instalación](#6-instalación-paso-a-paso) · [Primera prueba](#7-tu-primera-prueba-en-10-minutos) · [Carpetas](#8-mapa-de-carpetas) · [Comandos](#9-comandos) · [Localizadores](#10-localizadores) · [Leer un fallo](#11-cómo-leer-un-fallo) · [Problemas](#12-problemas-frecuentes) · [Buenas prácticas](#13-buenas-prácticas-y-lista-de-revisión) · [Seguridad](#14-seguridad) · [Glosario](#15-glosario-documentación-y-siguientes-pasos) · [Autoría](#16-autoría)

## 1. Qué es, para quién y qué logras

Son 19 lecciones, 76 ejercicios y un proyecto final. Los casos ocurren en un corresponsal bancario **inventado**: pagos, recargas duplicadas, reversos, retiros con código y proveedores que no responden.

**Es para ti si** tienes experiencia en QA, usas Postman, lees JSON y entiendes la idea de variables, condiciones y listas, pero todavía no escribes código con soltura.

**Al terminar puedes, sin ayuda:**

- leer una prueba de Playwright y decir qué verifica;
- escribir pruebas de API y de pantalla;
- ejecutarlas en tu computador y entender por qué fallan;
- revisar con criterio una prueba hecha por una IA, o por alguien con afán.

## 2. El curso en el navegador

Está en **<https://nathaliareal.github.io/javascript-playwright/>**. Funciona en teléfono y computador.

- Escribes código y se ejecuta de verdad, aislado y con límite de tiempo.
- **El servicio, la pantalla y Playwright son una simulación reducida**, y el curso lo indica. El Playwright real está en la carpeta [`practica`](practica).
- Cada ejercicio prueba tu código contra un servicio correcto y contra versiones con errores. Pasar en verde no basta: también debe fallar cuando corresponde.
- El avance se guarda solo en tu navegador. Puedes exportarlo, importarlo y reiniciarlo.
- En **Certificado y reporte** descargas dos documentos, en PDF o como imagen. Se generan en tu navegador y no se envía nada a ningún servidor:
  - **Reporte de avance:** disponible en cualquier momento.
  - **Certificado de finalización:** al completar las 19 lecciones y detectar al menos 6 de los 8 defectos del proyecto final. Si falta algo, la página dice qué. Es una constancia de este curso, no una certificación oficial de Playwright.

También puedes descargar el repositorio y abrir `index.html` con doble clic.

## 3. Qué es automatizar y qué es Playwright

**Automatizar una prueba** es escribir en código los pasos y el resultado esperado, para que un programa los ejecute y compare. No reemplaza el diseño de casos: una prueba mal pensada, automatizada, es una prueba mal pensada que corre más rápido.

**[Playwright](https://playwright.dev)** es una herramienta de código abierto que maneja navegadores reales y hace peticiones de API. Espera sola a que los elementos estén listos y, cuando algo falla, deja captura, traza y reporte. Este curso usa la versión **1.63.0**, fijada, con JavaScript.

| Conviene automatizar | No conviene, o todavía no |
|---|---|
| Lo que se repite en cada versión | Lo que se va a probar una sola vez |
| Resultados exactos: un código, un saldo, un mensaje | Lo que necesita juicio: si algo se entiende o confunde |
| Reglas con muchos datos | Historias que cambian cada dos días |
| Riesgo alto: dinero, datos, operaciones sin reversa | Exploración para encontrar lo que nadie escribió |

## 4. Conocimientos previos y contenido

Necesitas saber qué es una petición HTTP, leer un JSON y haber escrito casos de prueba. **No** necesitas saber JavaScript: cada elemento nuevo se explica cuando una prueba lo necesita.

### Módulo 1. Tu primera prueba

| # | Lección | Objetivo | Sintaxis | Práctica |
|---|---|---|---|---|
| 1 | Anatomía de una prueba | Leer una prueba completa de Playwright y decir qué hace cada pieza. | import, `{ }`, test, título, async, =>, page, request, await, const, expect, toBe | Escribir dos pruebas: una de API y una de pantalla |
| 2 | Preparar el computador | Dejar listo el computador y comprobar cada instalación antes de seguir. | Comandos de terminal: node, npm, npx, cd | Instalar el proyecto de práctica y ver sus pruebas en verde |
| 3 | Un proyecto por dentro | Reconocer cada archivo de un proyecto de Playwright y ajustar su configuración. | objetos { nombre: valor }, listas [ ], export default, defineConfig, process.env, ? : | Escribir un playwright.config.js que se comporte distinto en local y en la ejecución automática |
| 4 | Ejecutar y leer resultados | Ejecutar justo las pruebas que necesitas y entender lo que dice el resultado. | Etiquetas con { tag }, filtros de terminal, --headed, --ui, show-report | Correr una sola prueba, un grupo por etiqueta y abrir el reporte HTML |

### Módulo 2. Pruebas de API

| # | Lección | Objetivo | Sintaxis | Práctica |
|---|---|---|---|---|
| 5 | GET y código de respuesta | Consultar un servicio con distintos datos y verificar cómo responde. | const y let, plantillas de texto con `${ }`, llamadas con opciones, params, ok, toBeOK | Verificar respuestas 200, 400, 404 y 422 de un servicio de recaudos |
| 6 | Validar el cuerpo | Leer una respuesta JSON y verificar sus datos, incluidos los que faltan. | json(), objetos anidados, desestructuración, ?., null, undefined, 0 y '', toEqual, toMatchObject | Verificar un recaudo completo y sus campos opcionales |
| 7 | POST, encabezados y datos | Crear operaciones por API sin dejar claves en el código. | objetos, spread ..., data, headers, process.env, propiedades abreviadas | Recargas, pagos y control de duplicados |
| 8 | Listas de respuestas | Buscar, filtrar y verificar datos dentro de una lista. | listas [ ], funciones flecha cortas, find, filter, map, some, every, === y && | Revisar convenios y movimientos del día |
| 9 | Una prueba, muchos datos | Convertir particiones, valores límite y tablas de decisión en pruebas. | for...of, listas de objetos, pruebas dentro de un ciclo, if | Comisiones, límites y reglas de retiro con datos en tabla |

### Módulo 3. Pruebas de pantalla

| # | Lección | Objetivo | Sintaxis | Práctica |
|---|---|---|---|---|
| 10 | Grabar un recorrido | Grabar pasos con codegen, entender cada línea y convertirlos en una prueba. | codegen, page.goto, getByRole con name, fill, click, selectOption, check, toBeVisible, toContainText | Consultar y pagar un recaudo desde la pantalla |
| 11 | Localizadores, uno por uno | Escoger el localizador correcto para cada elemento y resolver los que encuentran de más. | getByRole, getByLabel, getByPlaceholder, getByText, getByAltText, getByTitle, getByTestId, locator, filter, first, nth | Encontrar elementos en una vitrina y reversar el movimiento correcto |
| 12 | Acciones y esperas | Actuar y verificar sin pausas fijas, aunque la aplicación tarde. | espera automática, toBeEnabled, toBeDisabled, toBeHidden, toHaveValue, toHaveCount, press, { timeout } | Un pago lento, un botón que se habilita y un proveedor que no responde |
| 13 | Diagnosticar fallos | Averiguar por qué falló una prueba y distinguir defecto, prueba mala y prueba inestable. | Lectura del mensaje, test.step, captura, trace, show-trace, --repeat-each, --debug | Tres fallos distintos y una prueba inestable |

### Módulo 4. Pruebas que se mantienen

| # | Lección | Objetivo | Sintaxis | Práctica |
|---|---|---|---|---|
| 14 | Organizar y no depender | Agrupar pruebas, escribir la preparación en un solo lugar y lograr que cada una funcione sola. | test.describe, test.beforeEach, test.afterEach, etiquetas de grupo, test.skip con motivo | Suite de reversos y límite diario |
| 15 | Funciones, módulos y Page Object | Reutilizar pasos sin esconder lo que la prueba verifica. | function, return, valores por defecto, export e import, class, constructor, this, new | Ayudas de API y un Page Object de recargas |
| 16 | Simular un proveedor | Comprobar qué hace la pantalla cuando el proveedor falla, tarda o desaparece. | page.route, patrones `**/`, route.fulfill, route.abort, route.continue, contar peticiones | Un 504, una red caída y un pago lento |
| 17 | Llevarlo a un equipo | Compartir pruebas con Git, pedir revisión y ejecutarlas de forma automática. | git switch, add, commit, push; archivo YAML con on, jobs, steps, uses, run, env | Una rama con tu prueba y un flujo de ejecución automática |

### Módulo 5. Automatizar con criterio

| # | Lección | Objetivo | Sintaxis | Práctica |
|---|---|---|---|---|
| 18 | Qué automatizar y qué no | Decidir con criterio qué se automatiza y conservar el vínculo entre criterio, caso y prueba. | annotation, test.step, etiquetas por riesgo y mensajes que explican el fallo | Del caso de prueba al código, con trazabilidad |
| 19 | Pedirle una prueba a la IA y revisarla | Pedir pruebas con el contexto necesario y revisarlas sin creerles por lo bien que suenan. | Reconocer métodos inventados, if y try/catch que esconden fallos y verificaciones débiles | Lista de verificación aplicada a pruebas generadas |

### Proyecto final

Una historia de usuario con 6 criterios de aceptación y un servicio con 8 defectos ocultos. Diseñas los casos, justificas cuáles se automatizan, escribes las pruebas y reportas lo que encuentres. El evaluador dice cuántos defectos detectaste y cuáles pruebas dieron falsa alarma. Los que faltan no los cuenta.

## 5. Ruta sugerida

Una lección por sesión, de 40 a 60 minutos. Dos o tres sesiones por semana funcionan mejor que un sábado heroico.

1. Si ya sabes algo, haz el **diagnóstico** del curso: son 10 preguntas y recomienda dónde empezar.
2. Haz la lección en el **navegador**: explicación, predicción y cuatro ejercicios.
3. Pasa al **computador** y resuelve el ejercicio de `practica/lecciones`. La lección 2 explica la instalación.
4. Compruébalo con `npm run comprobar` y el número de la lección.

| Usa el navegador para | Usa el computador para |
|---|---|
| Entender sintaxis y practicar rápido | Trabajar como en un proyecto real |
| Estudiar desde el teléfono | Usar el modo UI, codegen, trazas y reportes |
| Repasar con el glosario y la hoja de consulta | Hacer el proyecto final con tu editor |

## 6. Instalación paso a paso

Cada paso termina con una comprobación. Si no da lo esperado, no sigas: el siguiente tampoco va a funcionar.

### Paso 1. Node.js

| Mac | Windows |
|---|---|
| Descarga el instalador **LTS** (`.pkg`) de [nodejs.org](https://nodejs.org) y ábrelo | Descarga el instalador **LTS** (`.msi`) de [nodejs.org](https://nodejs.org) y ábrelo |
| Abre la aplicación **Terminal** | Abre **PowerShell** o **Símbolo del sistema** |

Comprueba, en una terminal **nueva**:

```bash
node --version
```

```bash
npm --version
```

Deben responder dos números. El de Node.js debe ser 20.12 o superior.

### Paso 2. Visual Studio Code

Descárgalo de [code.visualstudio.com](https://code.visualstudio.com). En Mac, arrástralo a Aplicaciones. En Windows, usa el instalador. **Comprueba** que abra y que el menú *Terminal → New Terminal* muestre una terminal.

### Paso 3. El proyecto

Con Git:

```bash
git clone https://github.com/NathaliaReal/javascript-playwright.git
```

Sin Git: botón **Code → Download ZIP** en esta página, y descomprime el archivo.

En Visual Studio Code, abre la carpeta **`practica`** (*File → Open Folder*) y luego una terminal. **Comprueba** que estés en el lugar correcto:

```bash
npm run
```

Debe listar `test`, `servidor`, `comprobar`, `reiniciar` y `proyecto`.

### Paso 4. Los paquetes

```bash
npm install
```

Comprueba:

```bash
npx playwright --version
```

Debe responder `Version 1.63.0`.

### Paso 5. El navegador

```bash
npx playwright install chromium
```

### Paso 6. La comprobación final

```bash
npx playwright test tests/listo.spec.js
```

Debe terminar en `2 passed`. No tienes que encender ningún servidor: Playwright levanta la aplicación inventada y la apaga al final.

## 7. Tu primera prueba en 10 minutos

Dentro de `practica/tests`, crea el archivo `mi-primera.spec.js` con este contenido:

```js
import { test, expect } from '@playwright/test';

test('muestra un recaudo pendiente', async ({ page }) => {
  await page.goto('/recaudos');
  await page.getByLabel('Número de referencia').fill('REF-1002');
  await page.getByRole('button', { name: 'Consultar' }).click();
  await expect(page.getByTestId('estado')).toHaveText('PENDIENTE');
});
```

| Línea | Qué hace |
|---|---|
| 1 | Trae del paquete de Playwright las dos herramientas que vas a usar: `test`, para declarar la prueba, y `expect`, para verificar |
| 3 | Declara la prueba con un título. `async` permite usar esperas adentro. `{ page }` pide una pestaña de navegador nueva. `=>` separa lo que recibe la función de lo que hace |
| 4 | Abre la pantalla. `await` espera a que cargue antes de seguir. La dirección completa sale de `baseURL`, en `playwright.config.js` |
| 5 | Busca el campo por su etiqueta y escribe la referencia |
| 6 | Busca el botón por su papel y su nombre, y le hace clic |
| 7 | Verifica que el estado diga exactamente `PENDIENTE`. Reintenta hasta 5 segundos, porque la respuesta tarda |
| 8 | Cierra la función `}` y la llamada a `test` `)` |

Ejecútala:

```bash
npx playwright test tests/mi-primera.spec.js
```

Resultado esperado (los tiempos cambian):

```text
Running 1 test using 1 worker

  ✓  1 [chromium] › tests/mi-primera.spec.js:3:5 › muestra un recaudo pendiente (514ms)

  1 passed (1.3s)
```

Ahora cambia `'PENDIENTE'` por `'PAGADO'` y ejecútala otra vez. Debe fallar. Una prueba que nunca has visto fallar todavía no demuestra nada.

Para verla en pantalla, agrega `--headed`:

```bash
npx playwright test tests/mi-primera.spec.js --headed
```

## 8. Mapa de carpetas

```text
├── index.html              El curso. Se abre en el navegador
├── curso/                  Código del curso: interfaz, editor y Playwright simulado
├── contenido/              Textos y ejercicios de las lecciones, en Markdown
├── practica/               Proyecto real de Playwright, para tu computador
│   ├── lecciones/          Un ejercicio inicial por lección y el proyecto final
│   ├── soluciones/         Las respuestas. Mejor después de intentarlo
│   ├── tests/              La comprobación de instalación y tus propias pruebas
│   ├── servidor/           La API y la pantalla inventadas
│   ├── comprobar/          Los comandos que revisan tus ejercicios
│   ├── playwright.config.js   Configuración de Playwright
│   └── package.json        Paquetes y comandos del proyecto
├── herramientas/           Construyen y verifican el curso
├── docs/                   La captura de esta página
└── .github/workflows/      Ejecución automática de las pruebas
```

La lección 2 no tiene carpeta: su práctica es la instalación. `node_modules`, `test-results` y `playwright-report` aparecen al instalar y ejecutar. No se suben al repositorio.

## 9. Comandos

Todos se ejecutan dentro de `practica`.

| Comando | Qué hace | Cuándo usarlo |
|---|---|---|
| `npx playwright test` | Ejecuta todas las pruebas, soluciones incluidas | Antes de entregar un cambio |
| `npx playwright test lecciones/05` | Solo los archivos cuya ruta coincide | Mientras trabajas en una lección |
| `npx playwright test tests/listo.spec.js:9` | La prueba que está en esa línea | Para concentrarte en una |
| `npx playwright test --grep "@humo"` | Las que tienen ese texto en el título o la etiqueta | Para correr un grupo |
| `npx playwright test tests/listo.spec.js --headed` | Con el navegador a la vista | Para ver qué hace |
| `npx playwright test --ui` | Abre el modo UI, con línea de tiempo | Al escribir o investigar |
| `npx playwright test tests/listo.spec.js --debug` | Avanza paso a paso | Cuando un localizador no aparece |
| `npx playwright test --last-failed` | Repite las que fallaron | Después de corregir |
| `npx playwright test --list` | Muestra qué correría, sin ejecutarlo | Para revisar un filtro |
| `npx playwright show-report` | Abre el último reporte HTML | Después de ejecutar |
| `npx playwright codegen http://localhost:3123` | Graba tus clics y escribe código | Para arrancar un recorrido. Necesita `npm run servidor` en otra terminal |
| `npm run servidor` | Enciende la aplicación en `http://localhost:3123` | Para explorarla o grabar |
| `npm run comprobar 5` | Revisa tu ejercicio de la lección 5 | Al terminar un ejercicio |
| `npm run comprobar todo` | Revisa todas las lecciones. Tarda varios minutos | Al cerrar un módulo |
| `npm run reiniciar` | Devuelve los datos al inicio | Si pagaste algo a mano con el servidor encendido |
| `npm run proyecto` | Evalúa el proyecto final | Al trabajar en el proyecto |

Las pruebas que dicen `skipped` son ejercicios sin resolver, marcados con `test.fixme`. No es un error: es tu lista de pendientes.

## 10. Localizadores

Un localizador describe cómo encontrar un elemento. Prefiere los primeros de la tabla: buscan como busca una persona y resisten mejor los cambios de diseño.

| Localizador | Qué busca | Cuándo usarlo |
|---|---|---|
| `page.getByRole('button', { name: 'Pagar' })` | Papel del elemento y nombre visible | Botones, enlaces, títulos, casillas. Casi siempre, el primero que se intenta |
| `page.getByLabel('Celular')` | Campo por su etiqueta | Formularios |
| `page.getByPlaceholder('Buscar convenio')` | Campo por su texto de ejemplo | Cuando no hay etiqueta |
| `page.getByText('Procesando pago…')` | Texto visible | Mensajes y textos que no son interactivos |
| `page.getByAltText('Fachada de la tienda')` | Imagen por su texto alternativo | Imágenes |
| `page.getByTitle('Limpiar búsqueda')` | Atributo `title` | Botones de solo ícono |
| `page.getByTestId('estado')` | Atributo `data-testid` | Cuando nada visible lo identifica y el equipo acordó un id |
| `page.locator('tbody tr')` | Selector CSS | Último recurso |

**Si encuentra varios**, Playwright no escoge por ti: falla con `strict mode violation`. Reduce la búsqueda con `filter({ hasText: 'REF-1001' })` o buscando dentro de otro localizador. `first()` y `nth()` solo sirven si la posición importa de verdad.

## 11. Cómo leer un fallo

Este es el resultado real de cambiar `PENDIENTE` por `PAGADO` en la prueba de la sección 7:

```text
  1) [chromium] › tests/mi-primera.spec.js:3:5 › muestra un recaudo pendiente ──────

    Error: expect(locator).toHaveText(expected) failed

    Locator:  getByTestId('estado')
    Expected: "PAGADO"
    Received: "PENDIENTE"
    Timeout:  5000ms

    Call log:
      - Expect "toHaveText" getByTestId('estado') with timeout 5000ms
      - waiting for getByTestId('estado')
        10 × locator resolved to <dd data-testid="estado">PENDIENTE</dd>
           - unexpected value "PENDIENTE"

    > 7 |   await expect(page.getByTestId('estado')).toHaveText('PAGADO');
        |                                            ^
```

Léelo en este orden:

1. **Qué prueba y en qué línea:** `mi-primera.spec.js`, línea 7.
2. **Qué se esperaba y qué llegó:** `Expected` contra `Received`.
3. **Si encontró el elemento:** `locator resolved to` dice que sí, y 10 veces. El localizador está bien; el valor no. Si dijera `element(s) not found`, el problema sería otro.
4. **La evidencia:** debajo aparecen las rutas de la captura y la traza. Ábrelas desde el reporte:

```bash
npx playwright show-report
```

Con eso decides: **defecto** (la aplicación incumple la regla), **prueba mala** (la expectativa o los datos están mal, como aquí) o **inestable** (a veces pasa). La lección 13 trata solo de esto.

## 12. Problemas frecuentes

| Síntoma | Causa probable | Solución |
|---|---|---|
| `npm` no se reconoce · `command not found: npm` | Node.js no está instalado o la terminal es anterior a la instalación | Abre una terminal nueva. Si sigue, reinstala Node.js LTS |
| PowerShell: «la ejecución de scripts está deshabilitada» | Política de seguridad de Windows | Usa *Símbolo del sistema*, o escribe `npm.cmd` y `npx.cmd` |
| `EACCES` o `EPERM` al instalar | El proyecto está en una carpeta protegida, o un programa bloquea archivos | Muévelo a tu carpeta de usuario, cierra editores y repite. No uses `sudo` |
| `Could not read package.json` | La terminal no está en `practica` | Entra con `cd practica` |
| La descarga falla: `ETIMEDOUT`, `ECONNRESET`, `self-signed certificate` | Red o proxy corporativo | Pide a tu área de tecnología la dirección del proxy y el certificado. Mira los comandos debajo de la tabla. **No desactives la validación de certificados** |
| `Executable doesn't exist at ...` | Falta el navegador de esta versión | `npx playwright install chromium` |
| `El puerto 3123 ya está ocupado` | Otro programa usa ese puerto | Cierra la otra terminal con <kbd>Ctrl</kbd> + <kbd>C</kbd>, o usa otro puerto con la variable `PUERTO` |
| `Test timeout of 30000ms exceeded` · `Timeout: 5000ms` | Lo que se espera no ocurrió | Mira la captura antes de subir el tiempo. Casi siempre es el localizador o los datos |
| `No tests found` | El filtro no coincide o el archivo no termina en `.spec.js` | Revisa con `npx playwright test --list` |
| Todo sale `skipped` | Los ejercicios empiezan con `test.fixme` | Cámbialo por `test` cuando lo resuelvas |

Proxy, con la dirección que te den. En Mac:

```bash
export HTTPS_PROXY=http://proxy.ejemplo.test:8080
```

En PowerShell:

```powershell
$env:HTTPS_PROXY = 'http://proxy.ejemplo.test:8080'
```

Otro puerto, en Mac:

```bash
PUERTO=3200 npx playwright test
```

En PowerShell:

```powershell
$env:PUERTO = '3200'; npx playwright test
```

## 13. Buenas prácticas y lista de revisión

- Una prueba, un comportamiento. El título dice qué debe pasar.
- Cada prueba prepara sus datos y corre sola.
- Verifica valores exactos, y también lo que **no** debía cambiar, como el saldo después de un rechazo.
- Localizadores por papel o etiqueta antes que CSS.
- Sin pausas fijas: `expect` ya espera.
- Los `expect` se quedan en la prueba, no escondidos en una función.
- Un reintento que pasa no arregla nada: avisa que hay algo inestable.

**Antes de aprobar una prueba**, la haya escrito una persona o una IA:

- [ ] ¿El título coincide con lo que verifica?
- [ ] ¿Cada parte de la regla tiene un `expect` exacto? `toBeTruthy()` no cuenta.
- [ ] ¿Existen los métodos, rutas y textos que usa?
- [ ] ¿Prepara sus datos y corre sola?
- [ ] ¿Hay `if`, `try/catch` o pausas que escondan un fallo?
- [ ] ¿Hay claves o datos reales?
- [ ] ¿Alguien la vio fallar por la razón correcta?

## 14. Seguridad

**Nunca se sube a un repositorio**, ni siquiera a uno privado:

- claves, tokens, contraseñas y certificados;
- archivos `.env` con valores reales;
- datos de clientes: documentos, celulares, cuentas, correos;
- direcciones internas y datos de ambientes no públicos;
- reportes, capturas y trazas de sistemas reales: pueden contener todo lo anterior.

Las claves llegan por variables de entorno (`process.env.TOKEN_COMERCIO`) y, en la ejecución automática, desde los secretos de la plataforma. Tampoco se pegan en una IA.

**Si ya se subió una clave,** borrarla en un commit nuevo no alcanza: queda en el historial. Primero reemplázala en el sistema donde se usa y después avisa a tu equipo.

Todo lo que hay aquí es inventado. La clave `solo-para-practicar` de `practica` solo abre el servicio local del ejercicio.

## 15. Glosario, documentación y siguientes pasos

| Término | Qué es |
|---|---|
| Aserción | Verificación escrita con `expect` |
| `await` | Espera a que termine una operación antes de seguir |
| CI | Máquina que ejecuta las pruebas con cada cambio |
| Falsa alarma | Prueba que falla sin que haya defecto |
| *Fixture* | Lo que Playwright entrega a la prueba: `page`, `request` |
| *Flaky* | Prueba que a veces pasa y a veces falla, sin cambios |
| *Headless* | Navegador sin ventana visible |
| Localizador | Descripción de cómo encontrar un elemento |
| *Mock* | Respuesta inventada que reemplaza a la real |
| Page Object | Clase que reúne localizadores y acciones de una pantalla |
| Traza | Grabación de los pasos, la pantalla y la red de una prueba |

El glosario completo, con buscador, está en el curso.

**Documentación oficial (en inglés):** [Introducción](https://playwright.dev/docs/intro) · [Localizadores](https://playwright.dev/docs/locators) · [Verificaciones](https://playwright.dev/docs/test-assertions) · [Pruebas de API](https://playwright.dev/docs/api-testing) · [Trazas](https://playwright.dev/docs/trace-viewer) · [Buenas prácticas](https://playwright.dev/docs/best-practices) · [Integración continua](https://playwright.dev/docs/ci-intro)

**Después del curso:** automatiza un caso real y pequeño de tu trabajo, haz que corra solo con cada cambio y pide que alguien lo revise. Luego sigue con autenticación compartida, ejecución en varios navegadores, pruebas de accesibilidad y TypeScript.

**Para cambiar el curso:** edita los archivos de `contenido` y, desde la raíz, con `practica` ya instalada:

```bash
node herramientas/construir.js
```

```bash
node herramientas/verificar-ejercicios.js
```

## 16. Autoría

**Creado por Nathalia Real · QA Tech Leader**

Material educativo independiente. No está afiliado ni respaldado por el proyecto Playwright ni por ninguna otra marca. El corresponsal, sus datos y sus proveedores son inventados. El curso incluye [@babel/parser](curso/terceros/LICENSE-babel-parser.txt), con licencia MIT, y las letras [Inter](curso/terceros/LICENSE-inter.txt), [Source Serif 4](curso/terceros/LICENSE-source-serif.txt) y [JetBrains Mono](curso/terceros/LICENSE-jetbrains-mono.txt), con licencia OFL.
