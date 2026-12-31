# Práctica

Proyecto real de Playwright, versión 1.63.0, con una API y una pantalla locales inventadas. Acompaña el [curso](https://nathaliareal.github.io/javascript-playwright/).

## Preparar

Necesitas Node.js 20.12 o superior. Dentro de esta carpeta:

```bash
npm install
```

```bash
npx playwright install chromium
```

```bash
npx playwright test tests/listo.spec.js
```

Debe terminar en `2 passed`. Si no, mira [Problemas frecuentes](../README.md#12-problemas-frecuentes).

## Trabajar en una lección

1. Abre su carpeta en `lecciones` y lee los comentarios del archivo.
2. Cambia `test.fixme` por `test` y resuélvelo.
3. Ejecútalo y compruébalo:

```bash
npx playwright test lecciones/05
```

```bash
npm run comprobar 5
```

La comprobación ejecuta tus pruebas contra el servicio correcto y contra versiones con defectos. Para aprobar deben pasar con el primero y fallar con las otras.

La lección 2 no tiene carpeta: `npm run comprobar 2` revisa la instalación. Las respuestas están en `soluciones`.

## Comandos

| Comando | Qué hace |
|---|---|
| `npx playwright test` | Ejecuta todo. Los ejercicios sin resolver salen `skipped` |
| `npm run comprobar 5` | Revisa tu ejercicio de la lección 5 |
| `npm run comprobar todo` | Revisa las 19 lecciones. Tarda varios minutos |
| `npm run servidor` | Enciende la aplicación en `http://localhost:3123` |
| `npm run reiniciar` | Devuelve los datos al inicio. Necesita el servidor encendido |
| `npm run proyecto` | Evalúa el proyecto final: `lecciones/proyecto/HISTORIA.md` |
| `npm run proyecto candidata` | Ejecuta tus pruebas contra la versión con los ocho defectos |

Los archivos `comprobar/defectos*.js` contienen las respuestas de lo que hay que detectar. Abrirlos es legal y poco útil.

**Creado por Nathalia Real · QA Tech Leader**
