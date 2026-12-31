// Corre en Playwright real cada solución del curso, y compara si pasa o falla igual
// que en el simulador. Con "errores" también compara los errores comunes.
// Uso: node herramientas/comparar.js [errores] [lección...]
const fs = require('node:fs');
const path = require('node:path');
const { correr, raiz } = require('../practica/comprobar/correr.js');
const { abrir } = require('./navegador.js');
global.window = {};
require('../curso/contenido.js');
const args = process.argv.slice(2);
const conErrores = args.includes('errores');
const pedidas = args.map(Number).filter(Boolean);
const temporal = path.join(raiz, '.comparar', String(process.pid));

const texto = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');

(async () => {
  const { navegador, nueva } = await abrir();
  const paginas = await Promise.all([1, 2, 3, 4].map(nueva));
  const cola = [];
  for (const L of window.CONTENIDO.lecciones) {
    if (pedidas.length && !pedidas.includes(L.n)) continue;
    for (const ej of L.ejercicios) {
      if (ej.lenguaje !== 'js' || !/\.spec\.js$|tests|paginas|ayudas/.test(ej.archivo) || /config/.test(ej.archivo) || !ej.solucion) continue;
      cola.push({ id: ej.id, que: 'solución', ej, codigo: ej.solucion });
      if (conErrores) ej.malos.forEach((m) => cola.push({ id: ej.id, que: 'error: ' + m.razon, ej, codigo: m.codigo }));
    }
    const pre = /data-info="correr[^"]*"><pre>([^]*?)<\/pre>/.exec(L.predice.html);
    if (pre) cola.push({ id: `L${L.n}.predice`, que: 'error: predice', ej: { archivo: 'tests/predice.spec.js', archivos: [] }, codigo: texto(pre[1]) });
    const ejemplo = /data-info="ejemplo archivo=([^" ]+)[^"]*"><pre>([^]*?)<\/pre>/.exec(L.ejemplo);
    if (ejemplo && /spec\.js$/.test(ejemplo[1])) {
      const archivos = [...L.ejemplo.matchAll(/data-info="[^"]*archivo=([^" ]+)[^"]*"><pre>([^]*?)<\/pre>/g)].map((m) => ({ ruta: m[1], codigo: texto(m[2]) })).filter((a) => a.ruta !== ejemplo[1]);
      cola.push({ id: `L${L.n}.ejemplo`, que: 'ejemplo', ej: { archivo: ejemplo[1], archivos }, codigo: texto(ejemplo[2]) });
    }
  }
  const total = cola.length; let mal = 0; let n = 0;
  await Promise.all(paginas.map(async (p) => {
    while (cola.length) {
      const t = cola.shift(); if (t.codigo.includes('localhost:3123')) continue; const dir = path.join(temporal, 'c' + (++n));
      const archivos = { [t.ej.archivo]: t.codigo }; for (const a of t.ej.archivos) archivos[a.ruta] = a.codigo;
      if (t.ej.oculta) archivos['tests/comprobacion.spec.js'] = t.ej.oculta;
      for (const [r, c] of Object.entries(archivos)) { const f = path.join(dir, r); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, c); }
      const real = await correr([path.relative(raiz, dir).replace(/\\/g, '/') + '/'], { opciones: ['--pass-with-no-tests'], entorno: { TOKEN_COMERCIO: 'token-simulado-731' } });
      const sim = await p.evaluate(async ({ archivos, oculta }) => { const r = await Ejecutor.ejecutar({ archivos, ...(oculta ? { principales: ['tests/comprobacion.spec.js'] } : {}) }); return { error: r.error && r.error.mensaje, pruebas: r.pruebas.map((x) => ({ titulo: x.completo || x.titulo, estado: x.estado, mensaje: x.errores[0] && x.errores[0].mensaje })) }; }, { archivos, oculta: !!t.ej.oculta });
      const r = real.error ? 'no carga' : real.pruebas.map((x) => (x.estado === 'passed' ? 'paso' : x.estado === 'skipped' ? 'salto' : 'fallo')).join(',');
      const s = sim.error ? 'no carga' : sim.pruebas.map((x) => (x.estado === 'paso' ? 'paso' : x.estado === 'fallo' ? 'fallo' : 'salto')).join(',');
      const bien = r === s && (t.que.startsWith('error') || /^(paso,?)+$/.test(r));
      if (!bien) { mal++; console.log(`✗ ${t.id} ${t.que}\n   real: ${r} ${(real.error || (real.pruebas.find((x) => x.mensaje) || {}).mensaje || '').slice(0, 300)}\n   simulado: ${s} ${(sim.error || (sim.pruebas.find((x) => x.mensaje) || {}).mensaje || '').slice(0, 300)}`); }
      if (process.env.DETALLE) console.log(t.id, t.que, r);
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }));
  fs.rmSync(temporal, { recursive: true, force: true });
  await navegador.close();
  console.log(`${mal ? '✗' : '✓'} ${total} archivos comparados con Playwright real. ${mal} diferencias.`);
  process.exit(mal ? 1 : 0);
})();
