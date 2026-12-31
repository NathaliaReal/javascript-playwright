// Guarda el avance en este navegador y sabe exportarlo, importarlo y reiniciarlo.
window.Progreso = (function () {
  const LLAVE = 'curso-playwright-v1';
  const vacio = () => ({ version: 1, resueltos: {}, visitadas: {}, codigo: {}, intentos: {}, ultima: null, hitos: [], tema: '', diagnostico: null });
  let e = vacio(); let guarda = true;
  try { const g = JSON.parse(localStorage.getItem(LLAVE)); if (g) e = { ...vacio(), ...g }; } catch { guarda = false; }
  function guardar() { try { localStorage.setItem(LLAVE, JSON.stringify(e)); guarda = true; } catch { guarda = false; } }
  const deLeccion = (n) => [`L${n}.P`, `L${n}.E1`, `L${n}.E2`, `L${n}.E3`, `L${n}.E4`, `L${n}.R`];
  const PROYECTO = ['PF.1', 'PF.2', 'PF.3'];
  const todas = () => [...CONTENIDO.lecciones.flatMap((l) => deLeccion(l.n)), ...(CONTENIDO.proyecto ? PROYECTO : [])];
  const hechas = (ids) => ids.filter((i) => e.resueltos[i]).length;
  const porcentaje = () => { const t = todas(); return Math.floor((hechas(t) / t.length) * 100); };
  const estadoDe = (ids, clave) => { const h = hechas(ids); return h === ids.length ? 'terminada' : h || e.visitadas[clave] ? 'en-curso' : 'sin-empezar'; };
  function resolver(id) { if (!todas().includes(id) || e.resueltos[id]) return null; e.resueltos[id] = new Date().toISOString(); const p = porcentaje(); const h = [100, 75, 50, 25].find((x) => p >= x && !e.hitos.includes(x)); if (h) e.hitos = [25, 50, 75, 100].filter((x) => x <= h); guardar(); return { porcentaje: p, hito: h }; }
  function importar(texto) {
    const n = JSON.parse(texto);
    if (!n || n.version !== 1 || typeof n.resueltos !== 'object' || Array.isArray(n.resueltos)) throw new Error('formato');
    const v = vacio(); const ids = new Set(todas());
    for (const [k, x] of Object.entries(n.resueltos || {})) if (ids.has(k) && typeof x === 'string') v.resueltos[k] = x.slice(0, 40);
    for (const [k, x] of Object.entries(n.codigo || {})) if (ids.has(k) && typeof x === 'string') v.codigo[k] = x.slice(0, 50000);
    for (const [k, x] of Object.entries(n.intentos || {})) if (ids.has(k) && Number.isInteger(x)) v.intentos[k] = x;
    for (const [k, x] of Object.entries(n.visitadas || {})) if (/^[\w-]{1,12}$/.test(k) && x) v.visitadas[k] = true;
    if (typeof n.ultima === 'string' && /^#\/[\w/-]*$/.test(n.ultima)) v.ultima = n.ultima;
    v.hitos = (Array.isArray(n.hitos) ? n.hitos : []).filter((h) => [25, 50, 75, 100].includes(h)); v.tema = e.tema; e = v; guardar();
  }
  return { get e() { return e; }, get guarda() { return guarda; }, guardar, deLeccion, PROYECTO, todas, hechas, porcentaje, estadoDe, resolver, importar, exportar: () => JSON.stringify(e, null, 2), reiniciar: () => { const t = e.tema; e = vacio(); e.tema = t; guardar(); } };
})();
