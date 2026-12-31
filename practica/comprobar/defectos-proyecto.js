// ⚠ Contiene las respuestas del proyecto final. Si vas a hacerlo, no sigas leyendo.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.DEFECTOS_PROYECTO = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  return [
    { id: 'P1', descripcion: 'Acepta generar un código por encima del máximo permitido.', reglas: { maximoRetiro: 610000 } },
    { id: 'P2', descripcion: 'Aprueba el retiro, pero no actualiza el saldo del comercio.', reglas: { retiroSumaSaldo: false } },
    { id: 'P3', descripcion: 'Permite usar el mismo código más de una vez.', reglas: { unSoloUso: false } },
    { id: 'P4', descripcion: 'Rechaza el código usado, pero de todas formas mueve el saldo.', reglas: { saldoCambiaEnReuso: true } },
    { id: 'P5', descripcion: 'El código sigue sirviendo después de vencido.', reglas: { vigenciaCodigo: 3600 } },
    { id: 'P6', descripcion: 'No bloquea el código después de tres intentos fallidos.', reglas: { intentosMaximos: 999 } },
    { id: 'P7', descripcion: 'No aplica el límite diario de retiros por cliente.', reglas: { maximoRetiroDiario: 99000000 } },
    { id: 'P8', descripcion: 'La conciliación no incluye los retiros.', reglas: { conciliaRetiros: false } },
  ];
});
