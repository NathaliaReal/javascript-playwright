// ⚠ Versiones con defectos que usan "npm run comprobar" y "npm run proyecto".
// Mirar aquí es leer las respuestas del examen. Allá tú.
const proyecto = require('./defectos-proyecto.js');

// Cambia la respuesta de una ruta del servicio.
const status = (ruta, valor, si) => (r, p) => (p.ruta === ruta && (!si || si(r, p)) ? { ...r, status: valor } : r);
const cuerpo = (ruta, fn, si) => (r, p, estado) => {
  if (p.ruta !== ruta || (si && !si(r, p))) return r;
  const copia = JSON.parse(JSON.stringify(r.cuerpo));
  return { ...r, cuerpo: fn(copia, p, estado) ?? copia };
};

const lecciones = {
  1: [
    { que: 'los convenios respondan 500', respuesta: status('GET /api/convenios', 500) },
    { que: 'la página de recargas tenga otro título', pantalla: [["'Recargas | Punto Ceiba'", "'Error interno'"]] },
  ],
  4: [
    { que: 'consultar un recaudo responda 500', respuesta: status('GET /api/recaudos/:id', 500) },
  ],
  5: [
    { que: 'REF-1003 responda 404', respuesta: status('GET /api/recaudos/:id', 404, (r, p) => p.id === 'REF-1003') },
    { que: 'una referencia inexistente responda 500', respuesta: status('GET /api/recaudos/:id', 500, (r) => r.status === 404) },
    { que: 'el máximo suba un peso', reglas: { maximoPago: 2000001 } },
  ],
  6: [
    { que: 'el convenio llegue con otro nombre', respuesta: cuerpo('GET /api/recaudos/:id', (c) => { c.convenio.nombre = 'Otro'; }) },
    { que: 'el descuento llegue en null', respuesta: cuerpo('GET /api/recaudos/:id', (c) => { c.descuento = null; }) },
    { que: 'el valor llegue como texto', respuesta: cuerpo('GET /api/recaudos/:id', (c) => { c.valor = String(c.valor); }) },
    { que: 'el campo contacto desaparezca', respuesta: cuerpo('GET /api/recaudos/:id', (c) => { delete c.cliente.contacto; }) },
    { que: 'la respuesta incluya el documento del cliente', respuesta: cuerpo('GET /api/recaudos/:id', (c) => { c.documento = '0000000'; }) },
  ],
  7: [
    { que: 'la recarga responda 500', respuesta: status('POST /api/recargas', 500) },
    { que: 'la recarga quede PENDIENTE', respuesta: cuerpo('POST /api/recargas', (c) => { c.estado = 'PENDIENTE'; }) },
    { que: 'la recarga repetida se cobre dos veces', reglas: { bloqueaDuplicado: false } },
    { que: 'el rechazo llegue con otra razón', respuesta: cuerpo('POST /api/recargas', (c) => { c.codigo = 'ERROR'; }, (r) => r.status === 409) },
    { que: 'se rechace una recarga de otro valor', respuesta: status('POST /api/recargas', 409, (r, p) => p.cuerpo.valor === 30000) },
  ],
  8: [
    { que: 'un convenio de servicios esté inactivo', respuesta: cuerpo('GET /api/convenios', (c) => { c[1].activo = false; }) },
    { que: 'falte un convenio de servicios', respuesta: cuerpo('GET /api/convenios', (c) => c.slice(1)) },
    { que: 'el 602 aparezca activo', respuesta: cuerpo('GET /api/convenios', (c) => { c[4].activo = true; }) },
    { que: 'el filtro por tipo no filtre', respuesta: cuerpo('GET /api/transacciones', (c, p, estado) => estado.transacciones) },
    { que: 'la recarga aparezca con otro valor', respuesta: cuerpo('GET /api/transacciones', (c) => { if (c[0]) c[0].valor = 1; }) },
  ],
  9: [
    { que: 'el mínimo suba un peso', reglas: { minimoPago: 1001 } },
    { que: 'el máximo baje un peso', reglas: { maximoPago: 1999999 } },
    { que: 'la primera franja termine un peso antes', reglas: { comision: (v) => (v < 200000 ? 1500 : v <= 1000000 ? 3000 : 4500) } },
    { que: 'la primera franja termine un peso después', reglas: { comision: (v) => (v <= 200001 ? 1500 : v <= 1000000 ? 3000 : 4500) } },
    { que: 'la segunda franja termine un peso antes', reglas: { comision: (v) => (v <= 200000 ? 1500 : v < 1000000 ? 3000 : 4500) } },
    { que: 'la segunda franja termine un peso después', reglas: { comision: (v) => (v <= 200000 ? 1500 : v <= 1000001 ? 3000 : 4500) } },
  ],
  10: [
    { que: 'el pago falle', respuesta: status('POST /api/pagos', 500) },
    { que: 'el proveedor no responda', respuesta: (r, p) => (p.ruta === 'POST /api/pagos' ? { ...r, status: 504, cuerpo: { mensaje: 'El proveedor no respondió.' } } : r) },
  ],
  11: [
    { que: 'el acueducto aparezca como Pagado', pantalla: [["fila('Acueducto Río Claro', '$ 85.000', 'Pendiente')", "fila('Acueducto Río Claro', '$ 85.000', 'Pagado')"]] },
    { que: 'cerrar turno no haga nada', pantalla: [["=== 'Cerrar turno'", "=== 'Otro'"]] },
    { que: 'el reverso marque otra fila', respuesta: cuerpo('GET /api/transacciones', (c) => { if (c.some((x) => x.estado === 'REVERSADA')) c.forEach((x) => { x.estado = x.valor === 9000 ? 'REVERSADA' : 'APROBADA'; }); }) },
    { que: 'el reverso marque todas las filas', respuesta: cuerpo('GET /api/transacciones', (c) => { if (c.some((x) => x.estado === 'REVERSADA')) c.forEach((x) => { x.estado = 'REVERSADA'; }); }) },
  ],
  12: [
    { que: 'el botón Recargar empiece habilitado', pantalla: [['id="ir" disabled>Recargar', 'id="ir">Recargar']] },
    { que: 'la recarga falle', respuesta: status('POST /api/recargas', 500) },
    { que: 'el error del proveedor muestre otro mensaje', respuesta: cuerpo('POST /api/pagos', (c) => { c.mensaje = 'Error interno'; }) },
    { que: 'el recaudo quede PAGADO sin respuesta del proveedor', pantalla: [["if (r.status !== 201) return aviso(mensaje", "resultado.querySelector('[data-testid=estado]').textContent = 'PAGADO'; if (r.status !== 201) return aviso(mensaje"]] },
  ],
  13: [
    { que: 'se pueda pagar un recaudo pagado', pantalla: [["d.estado === 'PENDIENTE' ? '' : 'disabled'", "''"]] },
    { que: 'el estado pagado aparezca como PENDIENTE', respuesta: cuerpo('GET /api/recaudos/:id', (c) => { c.estado = 'PENDIENTE'; }) },
    { que: 'falte una recarga en Movimientos', respuesta: cuerpo('GET /api/transacciones', (c) => c.slice(1)) },
  ],
  14: [
    { que: 'el pago falle', respuesta: status('POST /api/pagos', 500) },
    { que: 'el recaudo siga PENDIENTE después de pagar', respuesta: cuerpo('GET /api/recaudos/:id', (c) => { c.estado = 'PENDIENTE'; }) },
    { que: 'el reverso no devuelva el saldo', respuesta: cuerpo('POST /api/reversos', (c) => { c.saldoComercio = 5915000; }) },
  ],
  15: [
    { que: 'el código usado se vuelva a aceptar', reglas: { unSoloUso: false } },
    { que: 'el retiro falle', respuesta: status('POST /api/retiros', 500) },
  ],
  16: [
    { que: 'la pantalla no muestre el error de Movimientos', pantalla: [["tabla.innerHTML = ''; return aviso(m, 'alert', limpio(r.cuerpo.mensaje));", "tabla.innerHTML = ''; return;"]] },
    { que: 'no aparezca «Enviando recarga…»', pantalla: [['<p>Enviando recarga…</p>', '']] },
    { que: 'el botón Recargar siga habilitado mientras se envía', pantalla: [['ir.disabled = true;', '']] },
    { que: 'la pantalla envíe la recarga dos veces', pantalla: [["const r = await llamar('POST', '/api/recargas', { celular, valor });", "llamar('POST', '/api/recargas', { celular, valor }); const r = await llamar('POST', '/api/recargas', { celular, valor: valor }); if (r.status === 409) r.status = 201;"]] },
  ],
  18: [
    { que: 'la comisión llegue en 0', respuesta: cuerpo('POST /api/pagos', (c) => { if (c.id) c.comision = 0; }) },
    { que: 'el pago aprobado no descuente el saldo', respuesta: cuerpo('POST /api/pagos', (c) => { if (c.id) c.saldoComercio = 6000000; }) },
    { que: 'se acepte un pago de $ 2.000.001', reglas: { maximoPago: 2000001 } },
    { que: 'se pueda pagar un recaudo vencido', respuesta: status('POST /api/pagos', 201, (r) => r.cuerpo.codigo === 'RECAUDO_VENCIDO') },
  ],
  19: [
    { que: 'el pago falle con 500', respuesta: status('POST /api/pagos', 500, (r) => r.status === 201) },
    { que: 'la comisión llegue en 0', respuesta: cuerpo('POST /api/pagos', (c) => { if (c.id) c.comision = 0; }) },
    { que: 'se pueda pagar dos veces el mismo recaudo', respuesta: status('POST /api/pagos', 201, (r) => r.cuerpo.codigo === 'RECAUDO_YA_PAGADO') },
    { que: 'el segundo pago se rechace por otra razón', respuesta: cuerpo('POST /api/pagos', (c) => { if (c.codigo === 'RECAUDO_YA_PAGADO') c.codigo = 'ERROR'; }) },
    { que: 'la pantalla no muestre la confirmación del pago', pantalla: [['<strong>Pago aprobado</strong>', '<strong>Listo</strong>']] },
  ],
};

// Versiones correctas, pero incómodas: las pruebas también deben pasar aquí.
const variantes = {
  12: [
    { que: 'el servicio está más lento', reglas: { demora: 1500, demoraPago: 3500, demoraProveedor: 7000 } },
  ],
  13: [
    { que: 'el servicio está más lento', reglas: { demora: 2000, demoraPago: 2000 } },
  ],
};

function buscar(id) {
  const [tipo, n] = id.split(':');
  if (tipo[0] === 'v') return variantes[tipo.slice(1)][Number(n)];
  if (tipo === 'proyecto' && n === 'candidata') return { reglas: Object.assign({}, ...proyecto.map((d) => d.reglas)) };
  if (tipo === 'proyecto') return proyecto.find((d) => d.id === n);
  return lecciones[tipo][Number(n)];
}
module.exports = { lecciones, variantes, proyecto, buscar, status, cuerpo };
