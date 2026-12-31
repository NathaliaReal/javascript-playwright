// Proyecto final y aislamiento, en el navegador:
// - una suite completa detecta los 8 defectos sin falsas alarmas;
// - una suite sin verificaciones detecta 0;
// - una verificación equivocada se reporta como falsa alarma;
// - el resultado no revela los defectos que faltan;
// - el código no puede colgar la página, ni usar la red o el avance guardado.
const fs = require('node:fs');
const path = require('node:path');
const { abrir } = require('./navegador.js');
const suite = fs.readFileSync(path.join(__dirname, '..', 'practica', 'soluciones', 'proyecto', 'retiros.spec.js'), 'utf8');
(async () => {
  const fallas = []; const debe = (x, t) => { console.log(`${x ? '✓' : '✗'} ${t}`); if (!x) fallas.push(t); };
  const a = await abrir(); const evaluar = async (codigo) => { const p = await a.nueva(); return p.evaluate(async (c) => { const r = await Proyecto.evaluar(c); return { error: r.resultado && r.resultado.error, detectados: r.detectados && r.detectados.length, alarmas: r.alarmas && r.alarmas.map((x) => x.titulo), vacias: r.vacias }; }, codigo); };
  const sinExpect = suite.replace(/^(\s*)(?:await )?expect\([^]*?\);$/gm, '$1');
  const conAlarma = suite.replace('expect(await saldo(request)).toBe(6050000)', 'expect(await saldo(request)).toBe(6050001)');
  const [bien, nada, alarma] = await Promise.all([evaluar(suite), evaluar(sinExpect), evaluar(conAlarma)]);
  debe(bien.detectados === 8 && !bien.alarmas.length, `Suite completa: ${bien.detectados} de 8 y ${bien.alarmas && bien.alarmas.length} falsas alarmas`);
  debe(!/expect\(/.test(sinExpect.replace(/^import.*$/m, '')) && nada.detectados === 0 && !nada.alarmas.length, `Suite sin verificaciones: detecta ${nada.detectados}`);
  debe(alarma.alarmas.length === 1, `Verificación equivocada: ${alarma.alarmas.length} falsa alarma`);

  const p = await a.nueva(); await p.evaluate(() => { location.hash = '#/proyecto'; }); const x = p.locator('#PF2');
  await x.locator('textarea').fill(suite.slice(0, suite.indexOf("test('CP-06"))); await x.getByRole('button', { name: 'Evaluar', exact: true }).click(); await x.locator('#conteo').waitFor({ timeout: 60000 });
  const texto = await x.locator('.veredicto').innerText(); const faltan = await p.evaluate(() => DEFECTOS_PROYECTO.filter((d) => ['P3', 'P4', 'P5', 'P6', 'P7', 'P8'].includes(d.id)).map((d) => d.descripcion));
  debe(/2 de 8/.test(texto) && faltan.every((d) => !texto.includes(d)), `Suite parcial: «${texto.split('\n')[0]}», sin nombrar los que faltan`); debe(await p.locator('#PF2 h2 .hecho').count() === 0, 'La suite parcial no da la parte por resuelta');

  const correr = (cuerpo) => p.evaluate(async (c) => { const t = performance.now(); const r = await Ejecutor.ejecutar({ archivos: { 'tests/a.spec.js': c } }); return { ms: performance.now() - t, texto: JSON.stringify([r.error, r.pruebas.map((z) => z.errores), r.consola]) }; }, `import { test, expect } from '@playwright/test';\ntest('a', async ({ page }) => { ${cuerpo} });`);
  const bucle = await correr('while (true) {}'); debe(bucle.ms < 15000, `Un ciclo infinito se detiene en ${Math.round(bucle.ms / 1000)} s`);
  for (const [n, c] of [['fetch', "await fetch('https://example.com')"], ['localStorage', "localStorage.setItem('x', '1')"], ['document', 'document.title'], ['WebSocket', "new WebSocket('wss://example.com')"], ['importScripts', "importScripts('https://example.com/a.js')"], ['constructor de Function', "(async () => {}).constructor('return fetch(\"https://example.com\")')()"]]) {
    const pet = []; const oir = (r) => { if (/example\.com/.test(r.url())) pet.push(r.url()); }; p.on('request', oir); const r = await correr(`${c}; console.log('LLEGO')`); p.off('request', oir); debe(!pet.length && (!/LLEGO/.test(r.texto) || n.startsWith('constructor')), `El código no puede usar ${n}`);
  }
  debe(!a.errores.length, `Sin errores en la página${a.errores.length ? ': ' + a.errores[0] : ''}`);
  await a.navegador.close(); console.log(fallas.length ? `✗ ${fallas.length} problemas.` : '✓ Proyecto final y aislamiento: 0 problemas.'); process.exit(fallas.length ? 1 : 0);
})();
