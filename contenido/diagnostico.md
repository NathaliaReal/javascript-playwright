## ¿Qué hace `await` en esta línea? | 1
```js
await page.goto('/recaudos');
```
- [x] Espera a que la página cargue antes de seguir :: Sin `await`, la línea siguiente arranca sin esperar.
- [ ] Repite la acción si falla :: Los reintentos se configuran aparte.
- [ ] Le da 30 segundos extra a la prueba :: El límite de tiempo no cambia.

## ¿Cómo corres solo las pruebas etiquetadas con `@humo`? | 4
- [ ] `npx playwright test humo` :: Eso filtra por nombre de archivo.
- [x] `npx playwright test --grep "@humo"` :: `--grep` busca en títulos y etiquetas.
- [ ] `npx playwright test --tag humo` :: Esa opción no existe.

## La respuesta trae `{ "cliente": { "contacto": null } }`. ¿Qué entrega esta línea? | 6
```js
const correo = cuerpo.cliente.contacto?.correo;
```
- [ ] `null` :: `?.` entrega `undefined` cuando lo anterior no existe o es `null`.
- [x] `undefined` :: Y no se rompe, que era la idea.
- [ ] Un error: no se puede leer `correo` de `null` :: Eso pasaría sin el `?.`.

## ¿Qué queda en `data`? | 7
```js
const base = { celular: '3000000001', valor: 20000 };
const data = { ...base, valor: 500 };
```
- [ ] `{ celular: '3000000001', valor: 20000 }` :: Lo que va después reemplaza lo copiado.
- [x] `{ celular: '3000000001', valor: 500 }` :: Copia todo y cambia un campo.
- [ ] Un error, porque `valor` está dos veces :: Se puede: gana el último.

## La lista está **vacía**. ¿Qué pasa con esta verificación? | 8
```js
expect(lista.every((x) => x.estado === 'APROBADA')).toBe(true);
```
- [x] Pasa :: `every` en una lista vacía da `true`. Por eso se verifica antes que la lista tenga datos.
- [ ] Falla :: Ojalá. En una lista vacía no hay ninguno que incumpla.
- [ ] Da error :: `every` funciona sin problema con listas vacías.

## El límite de recarga va de 1.000 a 100.000, incluidos. ¿Qué datos prueban los límites? | 9
- [ ] 1.000, 50.000 y 100.000 :: Faltan los que deben rechazarse.
- [x] 999, 1.000, 100.000 y 100.001 :: Los dos lados de cada límite.
- [ ] 0, 100.000 y 999.999 :: Están lejos de los bordes, donde suelen estar los errores.

## Un botón dice **Pagar**. ¿Cuál es la mejor primera opción para encontrarlo? | 11
- [ ] `page.locator('.btn-2:nth-child(3)')` :: Se rompe con cualquier cambio de estilo.
- [x] `page.getByRole('button', { name: 'Pagar' })` :: Lo busca como lo encuentra una persona.
- [ ] `page.getByText('Pagar').first()` :: `first` esconde que hay varios.

## El mensaje tarda entre 1 y 4 segundos en aparecer. ¿Qué escribes? | 12
- [ ] `await page.waitForTimeout(5000);` :: Espera cinco segundos aunque aparezca en uno, y falla si tarda seis.
- [x] `await expect(mensaje).toBeVisible();` :: Reintenta hasta que aparece o se acaba el tiempo.
- [ ] `expect(await mensaje.isVisible()).toBe(true);` :: Mira una sola vez, en ese instante.

## Una prueba pasa con la suite completa y falla sola. ¿Qué sospechas primero? | 14
- [ ] Un problema de red :: Podría ser, pero no coincide con el patrón.
- [x] Depende de datos que dejó otra prueba :: Cada una debe preparar lo suyo.
- [ ] Falta aumentar el tiempo límite :: Más tiempo no crea los datos que faltan.

## ¿Qué comprueba esta prueba si el proveedor real está caído? | 16
```js
await page.route('**/api/pagos', async (route) => {
  await route.fulfill({ status: 504, json: { mensaje: 'Sin respuesta' } });
});
```
- [ ] Que el proveedor responde 504 :: La petición nunca le llega.
- [x] Cómo reacciona la pantalla ante un 504 :: La respuesta es inventada; la reacción, real.
- [ ] Que el pago se reversa :: Nada de esto toca los pagos.
