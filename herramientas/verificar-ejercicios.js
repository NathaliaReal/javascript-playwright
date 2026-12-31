// Comprueba cada ejercicio: la solución pasa, el código inicial no, y al menos
// dos errores comunes se rechazan. Uso: node herramientas/verificar-ejercicios.js [lección...]
const { abrir } = require('./navegador.js');
(async () => {
  const pedidas = process.argv.slice(2).map(Number); const { navegador, nueva, errores } = await abrir(); const p0 = await nueva();
  const ids = await p0.evaluate((l) => CONTENIDO.lecciones.filter((x) => !l.length || l.includes(x.n)).flatMap((x) => x.ejercicios.map((e) => e.id)), pedidas);
  const cola = [...ids]; const res = []; const paginas = [p0, await nueva(), await nueva(), await nueva()];
  await Promise.all(paginas.map(async (p) => { while (cola.length) { const id = cola.shift(); res.push(await p.evaluate(async (id) => {
    const ej = CONTENIDO.lecciones.flatMap((l) => l.ejercicios).find((e) => e.id === id); const f = [];
    if (ej.objetivos) { const d = Piezas.abrirPagina(document.body.appendChild(document.createElement('iframe')), '/vitrina'); for (const o of ej.objetivos) { const b = o.opciones.filter((x) => Piezas.verificarObjetivo(d, o, x).ok); if (b.length !== 1) f.push(`«${o.pide}» acepta ${b.length} opciones: ${b.join(' ; ')}`); if (!Piezas.verificarObjetivo(d, o, o.meta).ok) f.push(`«${o.pide}» no acepta su meta`); } return { id, f, malos: ej.objetivos.reduce((s, o) => s + o.opciones.length - 1, 0), ms: 0 }; }
    const t = performance.now(); const cal = (c) => Calificador.calificar(ej, c); const s = await cal(ej.solucion); if (!s.ok) f.push('LA SOLUCIÓN NO PASA: ' + s.titulo + ' ' + s.detalle + ' ' + JSON.stringify(s.resultado && (s.resultado.error || s.resultado.pruebas.flatMap((x) => x.errores.map((e) => e.mensaje))) || ''));
    const i = await cal(ej.inicial); if (i.ok) f.push('EL INICIAL PASA'); const det = []; for (const m of ej.malos) { const r = await cal(m.codigo); det.push(`${m.razon} -> ${r.ok ? 'PASA' : r.titulo + ' ' + r.detalle}`); if (r.ok) f.push('SE ACEPTA UN ERROR: ' + m.razon); }
    if (ej.malos.length < 2) f.push('tiene menos de dos errores comunes'); return { id, f, malos: ej.malos.length, det, ms: Math.round(performance.now() - t) };
  }, id)); } }));
  res.sort((a, b) => a.id.localeCompare(b.id, 'es', { numeric: true })); let mal = 0; for (const r of res) { if (r.f.length) { mal++; console.log('✗', r.id, r.f.join('\n     ')); } if (process.env.DETALLE) console.log(r.id, r.ms + 'ms', (r.det || []).join('\n     ')); }
  if (errores.length) { mal++; console.log('Errores de la página:\n' + [...new Set(errores)].join('\n')); }
  console.log(`${mal ? '✗' : '✓'} ${res.length} ejercicios: ${res.length} soluciones y ${res.length} códigos iniciales revisados, ${res.reduce((s, r) => s + r.malos, 0)} errores comunes probados. ${mal} con problemas.`); await navegador.close(); process.exit(mal ? 1 : 0);
})();
