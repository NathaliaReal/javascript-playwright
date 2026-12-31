// npm run comprobar 5              revisa tu ejercicio de la lección 5
// npm run comprobar 5 soluciones   revisa la solución de la lección 5
// npm run comprobar todo           revisa las 19 lecciones
const fs = require('node:fs');
const path = require('node:path');
const { correr, raiz } = require('./correr.js');
const { lecciones: defectos, variantes } = require('./defectos.js');
const { ayudas, ...lecciones } = require('./lecciones.js');

const args = process.argv.slice(2);
const base = args.includes('soluciones') ? 'soluciones' : 'lecciones';
const pedidas = args.includes('todo') ? Object.keys(lecciones).map(Number) : args.map(Number).filter((n) => n in lecciones);
if (!pedidas.length) {
  console.log('Dime qué lección revisar. Ejemplo: npm run comprobar 5');
  process.exit(1);
}

async function comprobar(n) {
  const L = lecciones[n];
  const carpeta = fs.readdirSync(path.join(raiz, base)).find((c) => c.startsWith(String(n).padStart(2, '0') + '-'));
  const dir = path.join(raiz, base, carpeta || '');
  const fallas = [];
  if (!carpeta && !L.sinArchivos) return [`No encuentro la carpeta de la lección ${n} en ${base}.`];
  if (L.revisar) fallas.push(...await L.revisar(dir));
  if (fallas.length || (L.revisar && !L.pruebas && !L.minimo)) return fallas;

  const filtros = L.pruebas || [`${base}/${carpeta}/`];
  const r = await correr(filtros);
  if (r.error) return ['Playwright no pudo ejecutar el archivo:\n' + r.error.slice(0, 1200)];
  const saltadas = r.pruebas.filter((p) => p.estado === 'skipped');
  if (saltadas.length) return [`Hay ${saltadas.length} sin ejecutar. Cambia test.fixme por test: ${saltadas.map((p) => `«${p.titulo}»`).join(', ')}`];
  for (const p of r.pruebas.filter((x) => x.estado !== 'passed')) fallas.push(`Falla «${p.titulo}» contra el servicio correcto:\n${p.mensaje.split('\n').slice(0, 8).join('\n')}`);
  if (fallas.length) return fallas;
  if (r.pruebas.length < (L.minimo || 1)) return [`Hay ${r.pruebas.length} pruebas y se esperan al menos ${L.minimo}.`];
  if (L.revisarPruebas) fallas.push(...await L.revisarPruebas(r.pruebas, dir, ayudas));
  if (L.revisarCodigo) fallas.push(...L.revisarCodigo(dir, ayudas));
  if (fallas.length) return fallas;

  if (L.independientes) {
    for (const p of r.pruebas) {
      const x = await correr([`${base}/${carpeta}/.*:${p.linea}`]);
      if (x.error || !x.pruebas.length || x.pruebas.some((q) => q.estado !== 'passed')) return [`«${p.titulo}» falla cuando corre sola: depende de otra prueba.`];
    }
  }
  for (const [i, v] of (variantes[n] || []).entries()) {
    const x = await correr(filtros, { defecto: `v${n}:${i}` });
    const falla = x.pruebas.find((p) => p.estado !== 'passed');
    if (x.error || falla) return [`Tus pruebas fallan cuando ${v.que}, y eso no es un defecto.${falla ? `\n«${falla.titulo}»:\n${falla.mensaje.split('\n').slice(0, 6).join('\n')}` : ''}`];
  }

  // La prueba también debe fallar cuando el servicio está mal.
  const cola = (defectos[n] || []).map((d, i) => ({ ...d, i }));
  const trabajar = async () => {
    while (cola.length) {
      const d = cola.shift();
      const x = await correr(filtros, { defecto: `${n}:${d.i}` });
      if (!x.error && x.pruebas.every((p) => p.estado === 'passed')) fallas.push(`Tus pruebas siguen en verde aunque ${d.que}.`);
    }
  };
  await Promise.all([trabajar(), trabajar(), trabajar()]);
  return fallas;
}

(async () => {
  let mal = 0;
  for (const n of pedidas) {
    console.log(`Lección ${n}: revisando...`);
    let fallas;
    try { fallas = await comprobar(n); } catch (e) { fallas = [e.message]; }
    if (fallas.length) { mal++; console.log(`✗ Lección ${n}: todavía no.\n` + fallas.map((f) => '  - ' + f.replace(/\n/g, '\n    ')).join('\n')); } else console.log(`✓ Lección ${n}: aprobada`);
  }
  if (pedidas.length > 1) console.log(`\n${pedidas.length - mal} de ${pedidas.length} lecciones aprobadas.`);
  process.exit(mal ? 1 : 0);
})();
