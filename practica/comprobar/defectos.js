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
};

function buscar(id) {
  const [tipo, n] = id.split(':');
  if (tipo === 'proyecto') return proyecto.find((d) => d.id === n);
  return lecciones[tipo][Number(n)];
}
module.exports = { lecciones, proyecto, buscar, status, cuerpo };
