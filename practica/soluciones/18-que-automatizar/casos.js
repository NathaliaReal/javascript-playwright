// Lección 18. Solución: las decisiones y su motivo.
export const casos = [
  {
    id: 'CP-01',
    criterio: 'CA1',
    titulo: 'Un pago de $ 85.000 se aprueba, cobra $ 1.500 de comisión y descuenta el saldo',
    automatizar: true,
    motivo: 'Mueve dinero, se repite en cada versión y el resultado es exacto.',
  },
  {
    id: 'CP-02',
    criterio: 'CA2',
    titulo: 'Un pago por encima de $ 2.000.000 se rechaza con LIMITE_TRANSACCION',
    automatizar: true,
    motivo: 'Es un límite de dinero y el dato que lo prueba no cambia.',
  },
  {
    id: 'CP-03',
    criterio: 'CA3',
    titulo: 'Una persona nueva entiende el mensaje de error sin ayuda',
    automatizar: false,
    motivo: 'Decidir si un mensaje se entiende necesita el juicio de una persona.',
  },
  {
    id: 'CP-04',
    criterio: 'CA4',
    titulo: 'Un recaudo vencido no se puede pagar y responde RECAUDO_VENCIDO',
    automatizar: true,
    motivo: 'Regla exacta, repetible y con impacto directo en dinero.',
  },
  {
    id: 'CP-05',
    criterio: 'CA5',
    titulo: 'Recorrer la pantalla en un teléfono viejo, al sol y con afán',
    automatizar: false,
    motivo: 'Es exploración: se busca lo que nadie escribió en los criterios.',
  },
  {
    id: 'CP-06',
    criterio: 'CA6',
    titulo: 'El texto de la campaña del mes, que todavía cambia cada dos días',
    automatizar: false,
    motivo: 'El texto cambia cada dos días y la prueba costaría más que revisarlo.',
  },
];
