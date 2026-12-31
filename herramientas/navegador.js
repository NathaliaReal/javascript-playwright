// Abre el curso en Chromium. Usa el Playwright instalado en practica/.
const path = require('node:path');
const { chromium } = require(path.join(__dirname, '..', 'practica', 'node_modules', '@playwright', 'test'));
const curso = 'file://' + path.join(__dirname, '..', 'index.html').replace(/\\/g, '/');
exports.curso = curso;
exports.abrir = async (opciones = {}) => {
  const navegador = await chromium.launch(); const contexto = await navegador.newContext(opciones); const errores = [];
  const nueva = async () => { const p = await contexto.newPage(); p.on('pageerror', (e) => errores.push('pageerror: ' + e.message)); p.on('console', (m) => { if (m.type() === 'error') errores.push('consola: ' + m.text()); }); await p.goto(curso); return p; };
  return { navegador, contexto, nueva, errores };
};
