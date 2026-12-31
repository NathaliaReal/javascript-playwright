// Certificado y reporte: solo se habilitan cuando corresponde, dicen qué falta, conservan
// la fecha y el código, y sus PDF son legibles. Necesita pdfinfo y pdftotext (Poppler).
// Uso: node herramientas/verificar-certificado.js [carpeta donde guardar los PDF y las imágenes]
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { abrir } = require('./navegador.js');
const salida = process.argv[2] || fs.mkdtempSync(path.join(os.tmpdir(), 'certificado-')); fs.mkdirSync(salida, { recursive: true });
const suite = fs.readFileSync(path.join(__dirname, '..', 'practica', 'soluciones', 'proyecto', 'retiros.spec.js'), 'utf8');
const fallas = []; const debe = (x, t) => { console.log(`${x ? '✓' : '✗'} ${t}`); if (!x) fallas.push(t); };
const texto = (f) => execFileSync('pdftotext', ['-layout', f, '-'], { encoding: 'utf8' }); const info = (f) => execFileSync('pdfinfo', [f], { encoding: 'utf8' });
const junto = (t) => t.replace(/\s+/g, ' ');
const LARGO = 'María Fernanda de los Ángeles Muñoz-Echeverría y Peñaranda de Güiza Ñáñez Osorio';

(async () => {
  const a = await abrir({ timezoneId: 'America/Bogota', locale: 'en-US', acceptDownloads: true }); const pedidos = []; a.contexto.on('request', (r) => { if (!/^(file|blob|data|about):/.test(r.url())) pedidos.push(r.url()); });
  // Un avance de prueba: n lecciones completas menos lo que se indique, y un resultado de proyecto.
  const avance = async (p, { sin = [], detectados = null, fecha = '2026-12-30T15:00:00Z', pistas = {} }) => { await p.evaluate(({ sin, detectados, fecha, pistas }) => { const r = {}; for (const l of CONTENIDO.lecciones) for (const i of Progreso.deLeccion(l.n)) if (!sin.includes(i)) r[i] = fecha; Progreso.reiniciar(); Progreso.importar(JSON.stringify({ version: 1, resueltos: r, pistas, proyecto: detectados === null ? null : { detectados, alarmas: 0, total: 8, fecha } })); location.hash = '#/'; }, { sin, detectados, fecha, pistas }); await p.evaluate(() => { location.hash = '#/certificado'; }); await p.locator('#certificado').waitFor(); };
  const estado = async (p) => ({ boton: await p.locator('[data-doc=certificado] [data-f=pdf]').count(), lecciones: (await p.locator('[data-req=lecciones]').innerText()).replace(/\s+/g, ' '), proyecto: (await p.locator('[data-req=proyecto]').innerText()).replace(/\s+/g, ' '), genera: await p.evaluate(() => Certificado.generar('certificado', 'Ana Peña', 'pdf').then(() => true, () => false)) });
  const p = await a.nueva(); await p.clock.setFixedTime(new Date('2026-12-31T04:50:00Z')); // En Bogotá todavía es 30 de diciembre, 11:50 p. m.

  // 1. Cuándo se habilita
  let e; await p.evaluate(() => { location.hash = '#/certificado'; }); e = await estado(p); debe(!e.boton && !e.genera && /faltan 114 actividades en 19 lecciones/.test(e.lecciones) && /todavía no has evaluado/.test(e.proyecto), 'Sin avance: cerrado, y dice que falta todo');
  await avance(p, { detectados: 8, sin: ['L5.E2', 'L5.R', 'L12.P'] }); e = await estado(p); debe(!e.boton && !e.genera && /faltan 3 actividades en 2 lecciones/.test(e.lecciones) && /5\. GET y código de respuesta: Ejercicio 2, Revisa como líder/.test(e.lecciones) && /12\. Acciones y esperas: Predice/.test(e.lecciones), 'Faltan 3 actividades y tiene 8 defectos: cerrado, y las nombra');
  await avance(p, {}); e = await estado(p); debe(!e.boton && !e.genera && /Cumplido/.test(e.lecciones) && /al menos 6 de 8/.test(e.proyecto), 'Lecciones completas sin evaluar el proyecto: cerrado');
  await avance(p, { detectados: 5 }); e = await estado(p); debe(!e.boton && !e.genera && /5 de 8 defectos\. Falta detectar al menos 1 más/.test(e.proyecto), 'Con 5 defectos: cerrado, y falta 1');
  for (const n of [6, 7, 8]) { await avance(p, { detectados: n }); e = await estado(p); debe(e.boton === 1 && e.genera, `Con ${n} defectos y todas las lecciones: habilitado`); }

  // 2. Con el evaluador real: una suite que detecta 5 y otra que detecta 6
  const sinPruebas = (ids) => ids.reduce((s, id) => { const i = s.indexOf(`test('${id} `); const f = s.indexOf('\n});', i) + 4; return s.slice(0, i) + s.slice(f); }, suite);
  await avance(p, {});
  for (const [n, quitar, abierto] of [[5, ['CP-08', 'CP-09', 'CP-11'], 0], [6, ['CP-08', 'CP-09'], 1]]) {
    await p.evaluate(() => { location.hash = '#/proyecto'; }); const x = p.locator('#PF2'); await x.locator('textarea').fill(sinPruebas(quitar)); await x.getByRole('button', { name: 'Evaluar', exact: true }).click(); await x.locator('#conteo').waitFor({ timeout: 40000 });
    const c = await x.locator('#conteo').innerText(); await p.evaluate(() => { location.hash = '#/certificado'; }); await p.locator('#certificado').waitFor(); e = await estado(p); debe(c.includes(`${n} de 8`) && e.boton === abierto, `Evaluador real con ${n} detectados: ${abierto ? 'habilitado' : 'cerrado'}`);
  }
  const antes = await p.evaluate(() => ({ ...Progreso.e.finalizado })); debe(antes.fecha === '2026-12-30', `Fecha local de finalización: ${antes.fecha}`); debe(/^CPW-\w{4}-\w{4}$/.test(antes.codigo), 'Código único creado');

  // 3. Nombre
  const campo = p.locator('#nombre'); const pdfC = p.locator('[data-doc=certificado] [data-f=pdf]'); debe(await pdfC.isDisabled() && await p.locator('[data-doc=certificado] .vista').isHidden(), 'Sin nombre no se genera');
  await campo.fill('Ana 🎉'); debe(await pdfC.isDisabled() && /no incluye: 🎉/.test(await p.locator('#error-nombre').innerText()), 'Avisa si un carácter no se puede imprimir');
  await campo.fill('Jose\u0301 Nun\u0303ez'); debe(await p.evaluate(() => Progreso.e.nombre) === 'José Nuñez', 'Une las tildes escritas en dos partes');
  await campo.fill('Ana Peña'); await p.locator('[data-doc=certificado] canvas[aria-label*="Ana Peña"]').waitFor(); await campo.fill('Ana Sofía Peña Ibáñez'); await p.locator('[data-doc=certificado] canvas[aria-label*="Ana Sofía Peña Ibáñez"]').waitFor(); debe(true, 'La vista previa sigue la corrección del nombre');

  // 4. Descargas
  const bajar = async (doc, f, como) => { const [d] = await Promise.all([p.waitForEvent('download'), p.locator(`[data-doc=${doc}] [data-f=${f}]`).click()]); const r = path.join(salida, como || d.suggestedFilename()); await d.saveAs(r); return { r, nombre: d.suggestedFilename() }; };
  const c1 = await bajar('certificado', 'pdf'); const t1 = junto(texto(c1.r)); const i1 = info(c1.r); debe(c1.nombre === 'certificado-playwright-2026-12-30.pdf', `Nombre: ${c1.nombre}`); debe(/Pages:\s+1\b/.test(i1) && /792 x 612/.test(i1), 'Certificado: 1 página, carta horizontal');
  const temas = await p.evaluate(() => CONTENIDO.modulos.map((m) => m.titulo)); for (const s of ['Ana Sofía Peña Ibáñez', 'Primeros pasos en automatización con Playwright', '30 de diciembre de 2026', '6 de 8', antes.codigo, 'Creado por Nathalia Real · QA Tech Leader', 'No es una certificación oficial de Playwright', 'verde no siempre significa que funciona']) debe(t1.includes(s), `Certificado, texto seleccionable: «${s}»`);
  debe(temas.every((m) => m.split(' ').every((w) => t1.includes(w))), 'Certificado: los cinco temas');
  await bajar('certificado', 'png'); await bajar('reporte', 'png');
  const r1 = await bajar('reporte', 'pdf'); const t2 = junto(texto(r1.r)); const i2 = info(r1.r); debe(/^reporte-playwright-2026-12-30\.pdf$/.test(r1.nombre) && /612 x 792/.test(i2), `Reporte: carta vertical, ${/Pages:\s+(\d+)/.exec(i2)[1]} páginas`);
  for (const s of ['Reporte de avance', 'Fecha del reporte: 30 de diciembre de 2026', '76 de 76', 'Pistas usadas', '6 de 8 defectos detectados y 0 falsas alarmas', 'Una prueba, muchos datos']) debe(t2.includes(s), `Reporte: «${s}»`); debe(!/verde no siempre/.test(t2), 'Reporte sin la frase satírica');

  // 5. Otro día, con el navegador recargado
  await p.clock.setFixedTime(new Date('2027-01-05T15:00:00Z')); await p.reload(); await p.locator('[data-doc=certificado] canvas[aria-label]').waitFor(); const c2 = await bajar('certificado', 'pdf', 'otro-dia.pdf'); const t3 = junto(texto(c2.r)); debe(c2.nombre === c1.nombre && t3.includes('30 de diciembre de 2026') && t3.includes(antes.codigo), 'Descargado otro día: misma fecha, código y nombre de archivo');
  await campo.fill(LARGO); await p.locator('[data-doc=certificado] canvas[aria-label*="Ñáñez"]').waitFor(); const c3 = await bajar('certificado', 'pdf', 'nombre-largo.pdf'); debe(LARGO.split(' ').every((w) => texto(c3.r).includes(w)) && texto(c3.r).includes(antes.codigo), 'Nombre de 80 letras completo, con el mismo código');
  const copia = await p.evaluate(() => { const t = Progreso.exportar(); Progreso.reiniciar(); const cerrado = !Certificado.requisitos().cumple; Progreso.importar(t); return { cerrado, f: Progreso.e.finalizado }; }); debe(copia.cerrado && copia.f.codigo === antes.codigo && copia.f.fecha === antes.fecha, 'Exportar e importar conserva fecha y código; reiniciar lo cierra');

  // 6. Diseño: nada se sale, nada se monta y ninguna fila queda cortada
  const diseno = await p.evaluate((nombres) => {
    const f = []; const revisar = (q, ps) => ps.forEach((h, k) => { const t = h.ops.filter((o) => o.t === 'texto').map((o) => ({ s: o.s, x1: o.x, x2: o.x + o.w, y1: o.y - o.tam * 0.73, y2: o.y + o.tam * 0.2 })); for (const o of t) if (o.x1 < 40 || o.x2 > h.ancho - 40 || o.y1 < 14 || o.y2 > h.alto - 16) f.push(`${q}, hoja ${k + 1}: se sale «${o.s}»`); t.forEach((a, i) => t.slice(i + 1).forEach((b) => { if (a.x1 < b.x2 && b.x1 < a.x2 && a.y1 < b.y2 && b.y1 < a.y2) f.push(`${q}, hoja ${k + 1}: «${a.s}» sobre «${b.s}»`); })); const pie = h.alto - 52; if (h.alto > h.ancho) for (const o of t) if (o.y1 < pie && o.y2 > pie) f.push(`${q}: «${o.s}» toca el pie`); });
    for (const n of nombres) { revisar(`Certificado de ${n.slice(0, 12)}`, Certificado.paginasCertificado(n)); revisar(`Reporte de ${n.slice(0, 12)}`, Certificado.paginasReporte(n)); } return f;
  }, ['Li', 'Ana Sofía Peña Ibáñez', LARGO, 'W'.repeat(80), 'Ññ '.repeat(26).trim()]); debe(!diseno.length, `Diseño sin textos fuera de la hoja ni montados${diseno.length ? ': ' + diseno.slice(0, 5).join(' | ') : ''}`);

  // 7. Reporte a mitad de camino, con pistas de verdad
  const q = await a.nueva(); await q.evaluate(() => { Progreso.reiniciar(); location.hash = '#/leccion/1'; }); await q.locator('[id="L1.E1"]').getByRole('button', { name: /^Pista/ }).click(); await q.locator('[id="L1.E1"]').getByRole('button', { name: /^Pista/ }).click(); await q.evaluate(() => { Progreso.resolver('L1.E1'); Progreso.resolver('L1.P'); location.hash = '#/certificado'; }); await q.locator('#nombre').fill('Ana Peña');
  const [d] = await Promise.all([q.waitForEvent('download'), q.locator('[data-doc=reporte] [data-f=pdf]').click()]); const rp = path.join(salida, 'reporte-parcial.pdf'); await d.saveAs(rp); const tp = junto(texto(rp)); debe(/1 de 76/.test(tp) && /1\. Anatomía de una prueba En curso 1 de 4 2/.test(tp) && /todavía no se han evaluado/.test(tp), 'Reporte parcial: ejercicios, pistas y proyecto correctos'); debe(await q.locator('[data-doc=certificado]').count() === 0, 'A mitad de camino no hay certificado');
  debe(!pedidos.length, 'Ningún dato salió del navegador'); debe(!a.errores.length, `Sin errores en la página${a.errores.length ? ': ' + a.errores[0] : ''}`);
  await a.navegador.close(); console.log(fallas.length ? `✗ ${fallas.length} problemas.` : '✓ Certificado y reporte: 0 problemas.'); process.exit(fallas.length ? 1 : 0);
})();
