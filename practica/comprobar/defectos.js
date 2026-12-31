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
};

function buscar(id) {
  const [tipo, n] = id.split(':');
  if (tipo === 'proyecto') return proyecto.find((d) => d.id === n);
  return lecciones[tipo][Number(n)];
}
module.exports = { lecciones, proyecto, buscar, status, cuerpo };
