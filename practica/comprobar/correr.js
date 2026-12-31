// Ejecuta Playwright y devuelve los resultados como datos. Funciona igual en Mac, Windows y Linux.
const { spawn } = require('node:child_process');
const net = require('node:net');
const path = require('node:path');

const raiz = path.join(__dirname, '..');
const cli = path.join(raiz, 'node_modules', '@playwright', 'test', 'cli.js');

const puertoLibre = () => new Promise((si, no) => {
  const s = net.createServer();
  s.on('error', no);
  s.listen(0, () => { const { port } = s.address(); s.close(() => si(port)); });
});

async function correr(filtros, { defecto, opciones = [], entorno = {} } = {}) {
  const puerto = await puertoLibre();
  const env = { ...process.env, FORCE_COLOR: '0', ...entorno, PUERTO: String(puerto), VERSION_CON_DEFECTO: defecto || '' };
  delete env.BASE_URL;
  delete env.CI;
  const args = [cli, 'test', ...filtros, '--reporter=json', '--trace=off', '--retries=0', `--output=test-results/comprobar-${puerto}`, ...opciones];
  const { salida, error } = await new Promise((si) => {
    const p = spawn(process.execPath, args, { cwd: raiz, env });
    let s = ''; let e = '';
    p.stdout.on('data', (d) => { s += d; });
    p.stderr.on('data', (d) => { e += d; });
    p.on('close', () => si({ salida: s, error: e }));
  });
  require('node:fs').rmSync(path.join(raiz, 'test-results', `comprobar-${puerto}`), { recursive: true, force: true });
  let datos;
  try { datos = JSON.parse(salida.slice(salida.indexOf('{'))); } catch { return { pruebas: [], error: (error || salida).trim() }; }
  const pruebas = [];
  const recorrer = (s, antes) => {
    for (const x of s.suites || []) recorrer(x, s.file || s.line ? [...antes, x.title] : antes);
    for (const x of s.specs || []) {
      const t = x.tests[0]; const r = t.results.at(-1);
      pruebas.push({ titulo: [...antes, x.title].join(' › '), estado: r ? r.status : t.status, etiquetas: x.tags || [], archivo: x.file, linea: x.line, mensaje: limpio(r && r.errors && r.errors[0] && r.errors[0].message) });
    }
  };
  for (const s of datos.suites) recorrer(s, []);
  return { pruebas, error: (datos.errors || []).map((e) => limpio(e.message)).join('\n') };
}
const limpio = (t) => (t || '').replace(/\u001b\[[0-9;]*m/g, '');
module.exports = { correr, raiz, cli };
