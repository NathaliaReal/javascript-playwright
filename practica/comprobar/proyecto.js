// npm run proyecto              revisa las tres partes de lecciones/proyecto
// npm run proyecto candidata    corre tus pruebas contra la versión con los ocho defectos
// npm run proyecto soluciones   revisa la solución
const path = require('node:path');
const fs = require('node:fs');
const { correr, raiz } = require('./correr.js');
const { proyecto } = require('./defectos.js');
const { leerModulo } = require('./lecciones.js').ayudas;
const { revisarCasos, revisarReporte } = require('./revisar-proyecto.js');

const args = process.argv.slice(2);
const base = args.includes('soluciones') ? 'soluciones' : 'lecciones';
const dir = path.join(raiz, base, 'proyecto');
const filtros = [`${base}/proyecto/`];
const sangria = (t) => t.replace(/\n/g, '\n    ');

async function lista(archivo, revisar) {
  try { return revisar(await leerModulo(path.join(dir, archivo))); } catch (e) { return [`${archivo} no se puede leer: ${e.message}`]; }
}
function parte(titulo, fallas) {
  console.log(`${fallas.length ? '✗' : '✓'} ${titulo}${fallas.length ? ': todavía no.' : ': completa.'}`);
  for (const f of fallas) console.log('  - ' + sangria(f));
  return fallas.length === 0;
}

async function candidata() {
  const r = await correr(filtros, { defecto: 'proyecto:candidata' });
  if (r.error) { console.log(r.error); return 1; }
  console.log('Tus pruebas contra la versión candidata, que trae varios defectos a la vez:\n');
  for (const p of r.pruebas) console.log(`${p.estado === 'passed' ? '✓' : '✗'} ${p.titulo}${p.estado === 'passed' ? '' : '\n    ' + sangria(p.mensaje.split('\n').slice(0, 7).join('\n'))}`);
  return 0;
}

async function evaluar() {
  console.log('Revisando... Son nueve ejecuciones: puede tardar un minuto.\n');
  const casos = parte('Parte 1. Casos', await lista('casos.js', revisarCasos));
  const codigo = fs.readFileSync(path.join(dir, 'retiros.spec.js'), 'utf8').replace(/^\s*\/\/.*$/gm, '');
  if (/\b(test|describe)\.only\b/.test(codigo)) { console.log('✗ Parte 2. Quedó un only: quítalo para que corran todas las pruebas.'); return 1; }
  const r = await correr(filtros);
  if (r.error) { console.log('✗ Parte 2. Playwright no pudo ejecutar el archivo:\n' + r.error.slice(0, 1200)); return 1; }
  const buenas = new Set(r.pruebas.filter((p) => p.estado === 'passed').map((p) => p.titulo));
  const alarmas = r.pruebas.filter((p) => p.estado !== 'passed' && p.estado !== 'skipped');
  const detectados = [];
  const cola = [...proyecto];
  const trabajar = async () => {
    while (cola.length) {
      const d = cola.shift();
      const x = await correr(filtros, { defecto: `proyecto:${d.id}` });
      const con = x.pruebas.filter((p) => p.estado !== 'passed' && buenas.has(p.titulo)).map((p) => p.titulo);
      if (con.length) detectados.push({ ...d, con });
    }
  };
  await Promise.all([trabajar(), trabajar(), trabajar()]);
  const pruebas = detectados.length === proyecto.length && !alarmas.length;
  console.log(`${pruebas ? '✓' : '✗'} Parte 2. Pruebas: detectaste ${detectados.length} de ${proyecto.length} defectos, con ${alarmas.length} falsas alarmas.`);
  for (const p of alarmas) console.log(`  - Falsa alarma: «${p.titulo}» falla contra el servicio correcto.\n    ${sangria(p.mensaje.split('\n').slice(0, 6).join('\n'))}`);
  for (const d of detectados.sort((a, b) => a.id.localeCompare(b.id))) console.log(`  ✓ ${d.descripcion} Lo detectó: ${d.con.map((t) => `«${t}»`).join(', ')}`);
  if (detectados.length < proyecto.length) console.log('  Los que faltan no se dicen. Vuelve a los criterios: límites, repeticiones, tiempo y saldo.');
  const reporte = parte('Parte 3. Reporte', await lista('defectos.js', revisarReporte));
  return casos && pruebas && reporte ? 0 : 1;
}

(args.includes('candidata') ? candidata() : evaluar()).then((c) => process.exit(c));
