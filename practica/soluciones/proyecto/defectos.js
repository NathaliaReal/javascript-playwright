// ⚠ Este archivo cuenta algunos de los defectos del proyecto final.
export const defectos = [
  {
    titulo: 'Un código ya usado permite un segundo retiro',
    criterio: 'CA3',
    severidad: 'crítica',
    pasos: ['Generar un código por 50000 para 3000000001', 'Retirar 50000 con ese código', 'Repetir el retiro con el mismo código'],
    esperado: '409 CODIGO_USADO y el saldo queda en 6050000',
    obtenido: '201: entrega el dinero por segunda vez',
  },
  {
    titulo: 'El retiro aprobado no aumenta el saldo del comercio',
    criterio: 'CA2',
    severidad: 'crítica',
    pasos: ['Generar un código por 50000', 'Retirar 50000 con ese código', 'Consultar GET /api/comercio'],
    esperado: 'Saldo en 6050000',
    obtenido: 'Saldo en 6000000: el comercio entregó efectivo y no se le reconoció',
  },
  {
    titulo: 'El código sigue activo después de tres intentos fallidos',
    criterio: 'CA5',
    severidad: 'alta',
    pasos: ['Generar un código por 50000', 'Intentar el retiro con 10000, 20000 y 30000', 'Intentar con 50000'],
    esperado: '423 CODIGO_BLOQUEADO',
    obtenido: '201: aprueba el retiro después de tres fallos',
  },
  {
    titulo: 'La conciliación deja los retiros por fuera',
    criterio: 'CA6',
    severidad: 'alta',
    pasos: ['Generar un código por 50000 y retirarlo', 'Consultar GET /api/conciliacion'],
    esperado: 'totalRetiros en 50000 y diferencia en 0',
    obtenido: 'totalRetiros en 0 y diferencia en 50000',
  },
];
