// Resuelve las 117 actividades en la interfaz, como lo haría una persona, y revisa
// que la barra llegue a 100 % solo al final, que el avance sobreviva a una recarga,
// y que exportar, importar y reiniciar funcionen.
// Uso: node herramientas/verificar-avance.js
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { abrir } = require('./navegador.js');
const sol = path.join(__dirname, '..', 'practica', 'soluciones', 'proyecto');
const fallas = []; const debe = (x, t) => { if (!x) fallas.push(t); };
const pct = async (p) => parseInt(await p.locator('#porcentaje').textContent(), 10);
const irA = async (p, h, titulo) => { await p.evaluate((x) => { location.hash = x; }, h); await p.locator('main h1', { hasText: titulo }).waitFor(); };

async function resolver(p, l, n) {
  const s = p.locator('main');
  if (n === 'P') { await s.locator('#predice label').nth(l.predice).click(); await s.locator('#predice button.principal').last().click(); return s.locator('#predice p.salida .bien').waitFor(); }
  if (n === 'R') { await s.locator('#lider .lineas button').nth(l.linea - 1).click(); return s.locator('#lider .salida .bien').waitFor(); }
  const e = l.ejercicios[n - 1]; const x = s.locator(`[id="${e.id}"]`);
  if (e.objetivos) for (const m of e.objetivos) { await x.locator('.objetivo input').fill(m); await x.locator('[data-probar]').click(); await x.locator('.cuenta button').click(); }
  else { await x.locator('textarea').first().fill(e.solucion); await x.getByRole('button', { name: 'Comprobar' }).click(); }
  await x.locator('.veredicto .titular.bien').waitFor({ timeout: 40000 });
}

(async () => {
  const a0 = await abrir(); const p0 = await a0.nueva();
  const lecciones = await p0.evaluate(() => CONTENIDO.lecciones.map((l) => ({ n: l.n, titulo: l.titulo, predice: l.predice.opciones.findIndex((o) => o.bien), linea: l.lider.lineas[0], ejercicios: l.ejercicios.map((e) => ({ id: e.id, solucion: e.solucion, objetivos: e.objetivos && e.objetivos.map((o) => o.meta) })) })));
  const total = await p0.evaluate(() => Progreso.todas().length); debe(total === lecciones.length * 6 + 3, `Hay ${total} actividades`);

  // 1. Abrir todas las páginas no suma.
  for (const l of lecciones) await irA(p0, `#/leccion/${l.n}`, l.titulo);
  await irA(p0, '#/proyecto', 'Proyecto final'); debe(await pct(p0) === 0, 'Abrir páginas subió la barra'); await a0.navegador.close();

  // 2. Seis personas resuelven partes distintas; cada paso debe sumar.
  const partes = [[], [], [], [], [], []]; lecciones.forEach((l, i) => partes[i % 5].push(l)); const juntas = {}; const errores = [];
  await Promise.all(partes.map(async (ls, k) => {
    const a = await abrir(); const p = await a.nueva(); let hechas = 0;
    for (const l of ls) {
      await irA(p, `#/leccion/${l.n}`, l.titulo);
      for (const n of ['P', 1, 2, 3, 4, 'R']) {
        try { await resolver(p, l, n); } catch (e) { fallas.push(`L${l.n}.${n}: ${e.message.split('\n')[0]}`); continue; }
        hechas++; const v = await pct(p); debe(v === Math.floor((hechas / total) * 100), `L${l.n}.${n}: la barra marca ${v} con ${hechas} resueltas`);
      }
    }
    if (k === 5) {
      await irA(p, '#/proyecto', 'Proyecto final');
      for (const [n, f, b] of [[1, 'casos.js', 'Revisar mi diseño'], [2, 'retiros.spec.js', 'Evaluar'], [3, 'defectos.js', 'Revisar mi reporte']]) { const x = p.locator(`#PF${n}`); await x.locator('textarea').fill(fs.readFileSync(path.join(sol, f), 'utf8')); await x.getByRole('button', { name: b, exact: true }).click(); await x.locator('h2 .hecho').waitFor({ timeout: 40000 }); }
    }
    Object.assign(juntas, (await p.evaluate(() => JSON.parse(Progreso.exportar()))).resueltos); errores.push(...a.errores); await a.navegador.close();
  }));
  debe(Object.keys(juntas).length === total, `Se resolvieron ${Object.keys(juntas).length} de ${total}`);

  // 3. Con todo menos una: no llega a 100. Al resolver la última, sí. Y sobrevive a recargar.
  const ultima = 'L19.R'; const casi = { ...juntas }; delete casi[ultima];
  const ruta = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'avance-')), 'avance.json'); fs.writeFileSync(ruta, JSON.stringify({ version: 1, resueltos: casi, codigo: {}, intentos: {}, visitadas: {}, hitos: [25, 50, 75], ultima: '#/leccion/19' }));
  const a = await abrir(); const p = await a.nueva();
  await p.locator('#importar').setInputFiles(ruta); await p.locator('#dialogo').getByRole('button', { name: 'Importar' }).click(); debe(await pct(p) === 99, `Con una pendiente marca ${await pct(p)} %`);
  await p.getByRole('link', { name: 'Continuar donde quedé' }).click(); await p.locator('main h1', { hasText: lecciones[18].titulo }).waitFor(); await resolver(p, lecciones[18], 'R');
  debe(await pct(p) === 100, 'No llegó a 100 % al resolver todo'); debe(await p.locator('.aviso.hito').count() === 1 && /^100 %/.test(await p.locator('.aviso.hito').innerText()), 'No salió la frase del 100 %');
  await p.reload(); debe(await pct(p) === 100, 'El avance se perdió al recargar'); debe(await p.locator('#indice .est.terminada').count() >= 19, 'El índice no marca las lecciones terminadas');
  await irA(p, '#/', 'Primeros pasos'); const [d] = await Promise.all([p.waitForEvent('download'), p.locator('#exportar').click()]); const texto = fs.readFileSync(await d.path(), 'utf8'); debe(Object.keys(JSON.parse(texto).resueltos).length === total, 'La exportación está incompleta');
  await p.locator('#reiniciar').click(); await p.locator('#dialogo').getByRole('button', { name: 'Cancelar' }).click(); debe(await pct(p) === 100, 'Cancelar borró el avance');
  await p.locator('#reiniciar').click(); await p.locator('#dialogo').getByRole('button', { name: 'Sí, borrar todo' }).click(); await p.reload(); debe(await pct(p) === 0, 'Reiniciar no borró el avance');
  fs.writeFileSync(ruta, '{"hola":1}'); await p.locator('#importar').setInputFiles(ruta); await p.locator('#dialogo[open]').getByRole('button', { name: 'Importar' }).click().catch(() => {}); debe(await pct(p) === 0, 'Un archivo ajeno cambió el avance');
  errores.push(...a.errores); await a.navegador.close(); debe(!errores.length, 'Errores de la página: ' + [...new Set(errores)].join(' | '));
  if (fallas.length) console.log(fallas.map((f) => '✗ ' + f).join('\n')); console.log(`${fallas.length ? '✗' : '✓'} Avance: ${total} actividades resueltas en la interfaz. ${fallas.length} problemas.`); process.exit(fallas.length ? 1 : 0);
})();
