// Qué revisa cada lección. La clave es el número de la lección.
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { raiz, cli } = require('./correr.js');

const pw = (...args) => execFileSync(process.execPath, [cli, ...args], { cwd: raiz, encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '0', CI: '' } });
const leer = (dir, archivo) => fs.readFileSync(path.join(dir, archivo), 'utf8');
const sinComentarios = (t) => t.replace(/^\s*(\/\/|#).*$/gm, '');

// Rechaza el código que contenga ciertas expresiones.
const prohibir = (lista) => (dir) => lista.filter(([patron]) => patron.test(sinComentarios(leer(dir, 'ejercicio.spec.js')))).map(([, mensaje]) => mensaje);

// Lee un archivo con export sin importar cómo esté configurado el proyecto.
const leerModulo = (ruta) => import('data:text/javascript;charset=utf-8,' + encodeURIComponent(fs.readFileSync(ruta, 'utf8')));

module.exports = {
  1: { minimo: 2 },
  2: {
    sinArchivos: true,
    revisar() {
      const fallas = [];
      const [mayor, menor] = process.versions.node.split('.').map(Number);
      console.log(`  Node.js ${process.versions.node}`);
      if (mayor < 20 || (mayor === 20 && menor < 12)) fallas.push('Node.js debe ser 20.12 o superior. Descarga la versión LTS de nodejs.org.');
      if (!fs.existsSync(cli)) return [...fallas, 'Faltan los paquetes. Ejecuta: npm install'];
      const version = pw('--version').trim();
      console.log(`  Playwright: ${version}`);
      if (!version.includes(require(path.join(raiz, 'package.json')).devDependencies['@playwright/test'])) fallas.push('La versión de Playwright no es la del proyecto. Ejecuta: npm ci');
      const { chromium } = require('@playwright/test');
      const navegador = chromium.executablePath();
      console.log(`  Navegador: ${fs.existsSync(navegador) ? 'instalado' : 'no encontrado'}`);
      if (!fs.existsSync(navegador)) fallas.push('Falta el navegador. Ejecuta: npx playwright install chromium');
      return fallas;
    },
    pruebas: ['tests/listo.spec.js'],
  },
  3: {
    revisar(dir) {
      const ruta = path.join(dir, 'ejercicio.config.js');
      let lista;
      try { lista = pw('test', '-c', ruta, '--list'); } catch (e) { return ['Playwright no puede usar tu configuración:\n' + String(e.stdout || e.message).trim().slice(0, 600)]; }
      const fallas = [];
      if (!lista.includes('listo.spec.js')) fallas.push('testDir no apunta a la carpeta tests del proyecto.');
      const ver = (CI) => JSON.parse(execFileSync(process.execPath, [path.join(__dirname, 'ver-config.js'), ruta], { cwd: raiz, encoding: 'utf8', env: { ...process.env, CI } }));
      const local = ver(''); const auto = ver('true');
      if (local.retries !== 0) fallas.push('En local, retries debe ser 0.');
      if (auto.retries !== 1) fallas.push('Con la variable CI, retries debe ser 1.');
      if (!/^http:\/\/localhost:3123\/?$/.test(local.use.baseURL || '')) fallas.push('Falta baseURL dentro de use, con http://localhost:3123');
      if (local.use.trace !== 'retain-on-failure') fallas.push("Falta trace: 'retain-on-failure' dentro de use.");
      return fallas;
    },
  },
  4: {
    minimo: 3,
    revisarPruebas(pruebas) {
      const humo = pruebas.filter((p) => p.etiquetas.includes('humo') || p.etiquetas.includes('@humo'));
      if (humo.length !== 2) return [`Hay ${humo.length} pruebas con la etiqueta @humo y deben ser 2.`];
      if (humo.some((p) => /detalle/.test(p.titulo))) return ['La prueba del detalle no es de humo: quítale la etiqueta.'];
      return [];
    },
  },
  5: { minimo: 3 },
  6: { minimo: 2 },
  7: {
    minimo: 2,
    revisarCodigo(dir, { leer, sinComentarios }) {
      const codigo = sinComentarios(leer(dir, 'ejercicio.spec.js'));
      return /process\.env\.TOKEN_COMERCIO/.test(codigo) ? [] : ['La clave debe leerse de process.env.TOKEN_COMERCIO.'];
    },
  },
  8: { minimo: 2 },
  9: { minimo: 6 },
  10: { revisarCodigo: prohibir([[/https?:\/\//, 'Usa la ruta corta, sin http://localhost.']]) },
  11: { minimo: 2, revisarCodigo: prohibir([[/\.(first|last|nth)\(/, 'Quita las posiciones (first, last, nth): identifica cada elemento por su texto.']]) },
  12: { minimo: 2, revisarCodigo: prohibir([[/waitForTimeout/, 'Quita las pausas fijas (waitForTimeout).']]) },
  13: { minimo: 2, revisarCodigo: prohibir([[/waitForTimeout/, 'Quita las pausas fijas (waitForTimeout).'], [/\.catch\(/, 'Un .catch esconde el fallo.']]) },
  14: {
    minimo: 3,
    independientes: true,
    revisarPruebas(pruebas) {
      if (!pruebas.every((p) => p.titulo.startsWith('Pagos › '))) return ['Las pruebas deben estar en un grupo llamado Pagos.'];
      return pruebas.every((p) => p.etiquetas.includes('pagos') || p.etiquetas.includes('@pagos')) ? [] : ['El grupo debe tener la etiqueta @pagos.'];
    },
  },
  15: { minimo: 2 },
  16: { minimo: 2, revisarCodigo: prohibir([[/waitForTimeout/, 'La demora va dentro de page.route, no en la prueba.']]) },
  17: {
    revisar(dir) {
      const y = leer(dir, 'pruebas.yml').replace(/^\s*#.*$/gm, '');
      const fallas = [];
      const exigir = (patron, mensaje) => { if (!patron.test(y)) fallas.push(mensaje); };
      if (/\t/.test(y)) fallas.push('YAML no admite tabulaciones: usa espacios.');
      exigir(/^on:\s*\n\s+pull_request:\s*\n\s+branches:\s*(\[\s*main\s*\]|\n\s+- main)/m, 'Falta correr con cada pull_request hacia main.');
      exigir(/^ {6}- run: npm ci\s*$/m, 'Falta el paso npm ci, alineado con los demás.');
      exigir(/^ {6}- run: npx playwright install --with-deps chromium\s*$/m, 'Falta instalar chromium con --with-deps.');
      exigir(/^ {6}- run: npx playwright test\s*$/m, 'Falta ejecutar todas las pruebas, sin nada que esconda el resultado.');
      exigir(/TOKEN_COMERCIO: \$\{\{ *secrets\.TOKEN_COMERCIO *\}\}/, 'TOKEN_COMERCIO debe venir de los secretos.');
      exigir(/actions\/upload-artifact@/, 'Falta el paso que guarda el reporte.');
      exigir(/^ {8}if: *(\$\{\{ *)?(!cancelled\(\)|always\(\))/m, 'El reporte debe guardarse aunque algo falle.');
      exigir(/retention-days: 14\b/, 'El reporte se guarda 14 días.');
      return fallas;
    },
  },
  18: {
    minimo: 3,
    async revisar(dir) {
      const { casos } = await leerModulo(path.join(dir, 'casos.js'));
      if (!Array.isArray(casos) || casos.length < 6) return ['casos.js debe exportar la lista casos con los seis casos.'];
      const fallas = [];
      const debe = { 'CP-01': true, 'CP-02': true, 'CP-03': false, 'CP-04': true, 'CP-05': false, 'CP-06': false };
      for (const c of casos) {
        if (typeof c.automatizar !== 'boolean') fallas.push(`${c.id}: decide si se automatiza, con true o false.`);
        else if (c.id in debe && c.automatizar !== debe[c.id]) fallas.push(`${c.id}: vuelve a pensarlo. ${debe[c.id] ? 'El resultado es exacto, se repite y mueve dinero.' : 'Necesita juicio humano o la regla todavía cambia.'}`);
        if (String(c.motivo || '').trim().length < 20) fallas.push(`${c.id}: explica el motivo en una frase.`);
      }
      return fallas;
    },
    async revisarPruebas(pruebas, dir) {
      const { casos } = await leerModulo(path.join(dir, 'casos.js'));
      const ids = new Set(pruebas.flatMap((p) => p.titulo.match(/CP-\d+/g) || ['']));
      const fallas = casos.filter((c) => c.automatizar && !ids.has(c.id)).map((c) => `${c.id} está marcado para automatizar y no tiene prueba.`);
      for (const id of ids) if (!casos.some((c) => c.automatizar && c.id === id)) fallas.push(id ? `La prueba de ${id} no corresponde a un caso marcado para automatizar.` : 'Hay una prueba sin id de caso en el título.');
      return fallas;
    },
  },
  19: {
    minimo: 3,
    independientes: true,
    revisarCodigo: (dir) => [
      [/waitForTimeout/, 'Hay una pausa fija.'],
      [/\bcatch\b/, 'Hay un catch que esconde los fallos.'],
      [/\bif\s*\(/, 'Hay un if que decide si se verifica o no.'],
      [/Bearer (?!\$\{)/, 'Hay una clave escrita en el código.'],
    ].filter(([patron]) => patron.test(sinComentarios(leer(dir, 'generada.spec.js')))).map(([, mensaje]) => mensaje),
  },
};
Object.assign(module.exports, { ayudas: { leer, sinComentarios, leerModulo } });
