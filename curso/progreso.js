// Guarda el avance en este navegador y sabe exportarlo, importarlo y reiniciarlo.
window.Progreso = (function () {
  const LLAVE = 'curso-playwright-v1';
  const vacio = () => ({ version: 1, resueltos: {}, visitadas: {}, codigo: {}, intentos: {}, ultima: null, hitos: [], tema: '', diagnostico: null, pistas: {}, proyecto: null, finalizado: null, nombre: '' }); const MINIMO_DEFECTOS = 6;
  const fechaLocal = (x) => { const d = new Date(x); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; }; const hoy = () => fechaLocal(Date.now());
  let e = vacio(); let guarda = true;
  try { const g = JSON.parse(localStorage.getItem(LLAVE)); if (g) e = { ...vacio(), ...g }; } catch { guarda = false; }
  function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(e)); guarda = true; } catch { guarda = false; } }
  const deLeccion = (n) => [`L${n}.P`, `L${n}.E1`, `L${n}.E2`, `L${n}.E3`, `L${n}.E4`, `L${n}.R`];
  const PROYECTO = ['PF.1', 'PF.2', 'PF.3'];
  const todas = () => [...CONTENIDO.lecciones.flatMap((l) => deLeccion(l.n)), ...(CONTENIDO.proyecto ? PROYECTO : [])];
  const hechas = (ids) => ids.filter((i) => e.resueltos[i]).length;
  const porcentaje = () => { const t = todas(); return Math.floor((hechas(t) / t.length) * 100); };
  const estadoDe = (ids, clave) => { const h = hechas(ids); return h === ids.length ? 'terminada' : h || e.visitadas[clave] ? 'en-curso' : 'sin-empezar'; };
  // El certificado exige todas las lecciones y al menos 6 defectos detectados en el proyecto.
  const cumple = () => { const ids = CONTENIDO.lecciones.flatMap((l) => deLeccion(l.n)); return hechas(ids) === ids.length && !!e.proyecto && e.proyecto.detectados >= MINIMO_DEFECTOS; };
  function codigoNuevo() { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; const b = crypto.getRandomValues(new Uint32Array(8)); const t = [...b].map((x) => L[x % L.length]).join(''); return `CPW-${t.slice(0, 4)}-${t.slice(4)}`; }
  // La fecha y el código se fijan una sola vez: descargarlo otro día no los cambia.
  function revisarFinal() {
    if (!e.proyecto && e.resueltos['PF.2']) e.proyecto = { detectados: 8, total: 8, alarmas: 0, fecha: e.resueltos['PF.2'] };
    if (!cumple()) { e.finalizado = null; return false; } if (e.finalizado) return false;
    const momentos = [...CONTENIDO.lecciones.flatMap((l) => deLeccion(l.n)).map((i) => e.resueltos[i]), e.proyecto.fecha].map((x) => Date.parse(x)).filter(Number.isFinite); e.finalizado = { fecha: fechaLocal(momentos.length ? Math.max(...momentos) : Date.now()), codigo: codigoNuevo() }; return true;
  }
  function registrarProyecto(detectados, alarmas, total) { const m = e.proyecto; if (!m || detectados > m.detectados || (detectados === m.detectados && alarmas < m.alarmas)) e.proyecto = { detectados, alarmas, total, fecha: new Date().toISOString() }; const final = revisarFinal(); guardar(); return final; }
  function usarPista(id, n) { if (n > (e.pistas[id] || 0)) { e.pistas[id] = n; guardar(); } }
  function resolver(id) { if (!todas().includes(id) || e.resueltos[id]) return null; e.resueltos[id] = new Date().toISOString(); const p = porcentaje(); const h = [100, 75, 50, 25].find((x) => p >= x && !e.hitos.includes(x)); if (h) e.hitos = [25, 50, 75, 100].filter((x) => x <= h); const final = revisarFinal(); guardar(); return { porcentaje: p, hito: h, final }; }
  function importar(texto) {
    const n = JSON.parse(texto);
    if (!n || n.version !== 1 || typeof n.resueltos !== 'object' || Array.isArray(n.resueltos)) throw new Error('formato');
    const v = vacio(); const ids = new Set(todas());
    for (const [k, x] of Object.entries(n.resueltos || {})) if (ids.has(k) && typeof x === 'string') v.resueltos[k] = x.slice(0, 40);
    for (const [k, x] of Object.entries(n.codigo || {})) if (ids.has(k) && typeof x === 'string') v.codigo[k] = x.slice(0, 50000);
    for (const [k, x] of Object.entries(n.intentos || {})) if (ids.has(k) && Number.isInteger(x)) v.intentos[k] = x;
    for (const [k, x] of Object.entries(n.visitadas || {})) if (/^[\w-]{1,12}$/.test(k) && x) v.visitadas[k] = true;
    if (typeof n.ultima === 'string' && /^#\/[\w/-]*$/.test(n.ultima)) v.ultima = n.ultima;
    v.hitos = (Array.isArray(n.hitos) ? n.hitos : []).filter((h) => [25, 50, 75, 100].includes(h)); v.tema = e.tema;
    const fecha = (x) => typeof x === 'string' && Number.isFinite(Date.parse(x)); for (const [k, x] of Object.entries(n.pistas || {})) if (ids.has(k) && [1, 2, 3].includes(x)) v.pistas[k] = x;
    const p = n.proyecto; if (p && [p.detectados, p.alarmas].every((x) => Number.isInteger(x) && x >= 0) && p.detectados <= 8 && p.alarmas < 1000 && fecha(p.fecha)) v.proyecto = { detectados: p.detectados, alarmas: p.alarmas, total: 8, fecha: p.fecha };
    const f = n.finalizado; if (f && /^\d{4}-\d\d-\d\d$/.test(f.fecha) && fecha(f.fecha) && new Date(f.fecha).toISOString().startsWith(f.fecha) && /^CPW-[A-Z2-9]{4}-[A-Z2-9]{4}$/.test(f.codigo)) v.finalizado = { fecha: f.fecha, codigo: f.codigo };
    if (typeof n.nombre === 'string') v.nombre = n.nombre.slice(0, 80); e = v; revisarFinal(); guardar();
  }
  if (window.CONTENIDO && revisarFinal()) guardar();
  return { MINIMO_DEFECTOS, cumple, registrarProyecto, usarPista, hoy, fechaLocal, get e() { return e; }, get guarda() { return guarda; }, guardar, deLeccion, PROYECTO, todas, hechas, porcentaje, estadoDe, resolver, importar, exportar: () => JSON.stringify(e, null, 2), reiniciar: () => { const t = e.tema; e = vacio(); e.tema = t; guardar(); } };
})();
