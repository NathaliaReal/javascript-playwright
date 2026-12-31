## Historia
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

El proyecto tiene tres partes. Tu avance se guarda mientras escribes.

## Casos
Diseña **al menos 10 casos** y cubre los seis criterios. Usa particiones, valores límite, tabla de decisión o la técnica que corresponda. Decide cuáles se automatizan y por qué: al menos uno debería quedar manual.

```js inicial
// Un ejemplo para arrancar. Agrega los demás.
export const casos = [
  {
    id: 'CP-01',
    criterio: 'CA1',
    titulo: 'Genera un código por el valor mínimo, 10.000',
    tecnica: 'Valores límite',
    automatizar: true,
    motivo: 'Límite de dinero, exacto y se repite en cada versión.',
  },
];
```

## Pruebas
Escribe las pruebas de los casos que decidiste automatizar. Tienes tres botones:

- **Contra el servicio correcto:** todas deben pasar. Si una falla aquí, es una falsa alarma.
- **Contra la versión candidata:** trae los ocho defectos juntos. Sirve para investigar.
- **Evaluar:** ejecuta tu suite contra el servicio correcto y contra ocho versiones, cada una con un solo defecto. Te dice cuántos detectaste, no cuáles faltan.

La parte se resuelve con **8 de 8 y cero falsas alarmas**.

```js inicial
import { test, expect } from '@playwright/test';

const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

test.beforeEach(async ({ request }) => {
  await request.post('/api/reinicio');
});

test('CP-01 genera un código por el valor mínimo', {
  annotation: { type: 'criterio', description: 'CA1' },
}, async ({ request }) => {
  const respuesta = await request.post('/api/retiros/codigos', { headers, data: { celular: '3000000001', valor: 10000 } });
  expect(respuesta.status()).toBe(201);
});
```

## Reporte
Reporta **al menos 4** de los defectos que encontraste. Un buen reporte permite que otra persona lo reproduzca sin escribirte. Severidad: `crítica`, `alta`, `media` o `baja`.

El ejemplo es de otra historia; reemplázalo por los tuyos.

```js inicial
export const defectos = [
  {
    titulo: 'La recarga de $ 100.000 se rechaza, aunque está dentro del límite',
    criterio: '',
    severidad: '',
    pasos: [
      'Reiniciar los datos',
      'Enviar POST /api/recargas con celular 3000000001 y valor 100000',
    ],
    esperado: '201, porque el máximo está incluido',
    obtenido: '422 VALOR_FUERA_DE_LIMITE',
  },
];
```
