# Proyecto final
Llegó el pase del viernes. La historia viene con criterios, que ya es motivo de celebración, y el servicio viene con **ocho defectos**, que nadie va a mencionar.

> **HU-27. Retiro con código de un solo uso**
> Como comercio corresponsal, quiero entregar efectivo a un cliente que presenta un código, para que retire sin tarjeta.

| Criterio | Regla |
|---|---|
| **CA1** | El cliente genera un código para retirar entre $ 10.000 y $ 600.000, en múltiplos de $ 10.000. Los límites están incluidos. Fuera del rango: 422 `VALOR_FUERA_DE_LIMITE`. Si no es múltiplo: 422 `VALOR_NO_MULTIPLO`. |
| **CA2** | Con el código y el valor correctos, el retiro se aprueba (201) y el saldo del comercio **aumenta** en ese valor. |
| **CA3** | Un código sirve una sola vez. El segundo intento responde 409 `CODIGO_USADO` y **no mueve el saldo**. |
| **CA4** | El código vence 30 minutos después de generarse. Un código vencido responde 410 `CODIGO_VENCIDO`. |
| **CA5** | Si el valor no coincide, responde 422 `VALOR_NO_COINCIDE`. Después de **3** intentos fallidos el código queda bloqueado: 423 `CODIGO_BLOQUEADO`, aunque el valor ya sea correcto. |
| **CA6** | Un mismo celular puede retirar hasta $ 1.200.000 por día, incluido ese valor. Si lo supera: 422 `LIMITE_DIARIO`. La conciliación incluye los retiros en `totalRetiros` y cierra con `diferencia` en 0. |

### El servicio
| Petición | Datos | Respuesta exitosa |
|---|---|---|
| `POST /api/retiros/codigos` | `{ celular, valor }` | 201 `{ codigo, celular, valor, venceEnSegundos }` |
| `POST /api/retiros` | `{ codigo, valor }` | 201 `{ id, valor, saldoComercio, ... }` |
| `GET /api/comercio` | | 200 `{ saldo, ... }` |
| `GET /api/conciliacion` | | 200 `{ totalRetiros, diferencia, ... }` |
| `POST /api/reinicio` | | Devuelve los datos al inicio |
| `POST /api/reloj` | `{ avanzarSegundos }` | Adelanta el reloj del servicio |

Las peticiones llevan `Authorization: Bearer` con `process.env.TOKEN_COMERCIO`, menos el reinicio y el reloj. El saldo inicial es 6000000. Los celulares tienen 10 dígitos y empiezan por 3: usa inventados, como `3000000001`.

## Cómo se trabaja

1. **`casos.js`**: diseña al menos 10 casos, decide cuáles se automatizan y explica por qué.
2. **`retiros.spec.js`**: escribe las pruebas y ejecútalas contra el servicio correcto.
3. **`defectos.js`**: reporta al menos 4 defectos.

| Comando | Qué hace |
|---|---|
| `npx playwright test lecciones/proyecto` | Ejecuta tus pruebas contra el servicio correcto. Todas deben pasar. |
| `npm run proyecto candidata` | Las ejecuta contra una versión que trae los ocho defectos juntos. |
| `npm run proyecto` | Revisa las tres partes y dice cuántos defectos detecta tu suite, sin contar cuáles faltan. |

Los defectos están en `comprobar/defectos-proyecto.js`. Abrir ese archivo es leer las respuestas: aprendes más si no lo haces. Una solución posible está en `soluciones/proyecto`.
