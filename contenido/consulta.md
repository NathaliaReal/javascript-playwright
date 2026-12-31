## Estructura de una prueba
```js
import { test, expect } from '@playwright/test';

test.describe('Recargas', { tag: '@recargas' }, () => {
  test.beforeEach(async ({ request }) => {
    await request.post('/api/reinicio');
  });

  test('CP-01 consulta un recaudo', async ({ page }) => {
    await page.goto('/recaudos');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  });
});
```

## API
| Sintaxis | Para qué |
|---|---|
| `await request.get('/api/x', { headers, params: { } })` | GET con opciones |
| `await request.post('/api/x', { headers, data })` | POST con cuerpo |
| `respuesta.status()` | Código. Sin `await` |
| `await respuesta.json()` | Cuerpo como objeto. Con `await` |
| `process.env.TOKEN_COMERCIO` | Clave desde el entorno |

## Verificaciones
| De un valor (miran una vez) | De la pantalla (esperan: llevan `await`) |
|---|---|
| `expect(x).toBe(200)` | `await expect(loc).toBeVisible()` |
| `expect(x).toEqual({ a: 1 })` | `await expect(loc).toBeHidden()` |
| `expect(x).toMatchObject({ a: 1 })` | `await expect(loc).toHaveText('PAGADO')` |
| `expect(lista).toHaveLength(6)` | `await expect(loc).toContainText('Pago')` |
| `expect(lista).toContain('A')` | `await expect(loc).toHaveValue('85000')` |
| `expect(x).toBeGreaterThan(0)` | `await expect(loc).toHaveCount(3)` |
| `expect(x).toBeNull()` | `await expect(loc).toBeDisabled()` |
| `expect(x, 'mensaje').toBe(1)` | `await expect(page).toHaveURL('/recaudos')` |

`.not` niega cualquiera: `expect(x).not.toBe(0)`.

## Localizadores, en orden de preferencia
| Localizador | Úsalo para |
|---|---|
| `page.getByRole('button', { name: 'Pagar' })` | Botones, enlaces, títulos, casillas |
| `page.getByLabel('Celular')` | Campos con etiqueta |
| `page.getByPlaceholder('Buscar convenio')` | Campos sin etiqueta, con texto de ejemplo |
| `page.getByText('Procesando pago…')` | Texto que no es interactivo |
| `page.getByAltText('Fachada de la tienda')` | Imágenes |
| `page.getByTitle('Limpiar búsqueda')` | Elementos con atributo `title` |
| `page.getByTestId('estado')` | Cuando el equipo puso un identificador |
| `page.locator('tbody tr')` | Último recurso: CSS |

| Si encuentra varios | |
|---|---|
| `filas.filter({ hasText: 'REF-1001' })` | Se queda con los que cumplen |
| `fila.getByRole('button')` | Busca dentro de otro |
| `.first()` · `.last()` · `.nth(1)` | Por posición. Solo si la posición importa |

## Acciones
| Acción | Para qué |
|---|---|
| `await page.goto('/recargas')` | Abrir |
| `await loc.fill('20000')` | Escribir. Siempre texto |
| `await loc.click()` | Clic |
| `await loc.check()` | Marcar casilla |
| `await loc.selectOption('Móvil Andes')` | Elegir de una lista |
| `await loc.press('Enter')` | Tecla |

## JavaScript
| Sintaxis | Para qué |
|---|---|
| `const x = 1;` · `let x = 1;` | Nombre fijo · nombre que cambia |
| `` `/api/recaudos/${ref}` `` | Texto con datos |
| `const { estado, valor } = cuerpo;` | Sacar campos |
| `cuerpo.cliente?.contacto?.correo` | Entrar sin romperse |
| `{ ...base, valor: 500 }` | Copiar y cambiar |
| `(t) => t.valor` | Función flecha |
| `lista.find(fn)` · `filter` · `map` | Uno · varios · transformar |
| `lista.some(fn)` · `every` | Alguno · todos |
| `for (const caso of casos) { }` | Repetir |
| `if (a === b) { }` | Condición |
| `export` · `import { x } from './x.js'` | Compartir · traer |

## Simular
| Sintaxis | Para qué |
|---|---|
| `await page.route('**/api/pagos', async (route) => { })` | Interceptar |
| `await route.fulfill({ status: 504, json: { } })` | Responder algo inventado |
| `await route.abort()` | Cortar la red |
| `await route.continue()` | Dejar seguir |

## Comandos
| Comando | Para qué |
|---|---|
| `npx playwright test` | Todas |
| `npx playwright test tests/listo.spec.js` | Un archivo |
| `npx playwright test tests/listo.spec.js:9` | La prueba de esa línea |
| `npx playwright test --grep "@humo"` | Por título o etiqueta |
| `npx playwright test --headed` | Con navegador visible |
| `npx playwright test --ui` | Modo UI |
| `npx playwright test --debug` | Paso a paso |
| `npx playwright test --last-failed` | Solo las que fallaron |
| `npx playwright test --trace on` | Guardar traza de todas |
| `npx playwright show-report` | Abrir el reporte |
| `npx playwright show-trace ruta/trace.zip` | Abrir una traza |
| `npx playwright codegen http://localhost:3123` | Grabar |

## Revisar una prueba
1. ¿El título coincide con lo que verifica?
2. ¿Cada parte de la regla tiene un `expect` exacto?
3. ¿Existen los métodos, rutas y textos que usa?
4. ¿Prepara sus datos y corre sola?
5. ¿Hay `if`, `try` o pausas que escondan un fallo?
6. ¿Hay claves o datos reales?
7. ¿La viste fallar por la razón correcta?
