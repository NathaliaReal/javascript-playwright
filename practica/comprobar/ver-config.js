// Muestra como JSON lo que exporta un archivo de configuración.
const path = require('node:path');
const fs = require('node:fs');
const Module = require('node:module');

const ruta = path.resolve(process.argv[2]);
const codigo = fs.readFileSync(ruta, 'utf8')
  .replace(/import\s*\{([^}]*)\}\s*from\s*(['"][^'"]+['"]);?/g, (_, n, m) => `const {${n.replace(/ as /g, ': ')}} = require(${m});`)
  .replace(/export default/, 'module.exports =');
const m = new Module(ruta);
m.filename = ruta;
m.paths = Module._nodeModulePaths(path.dirname(ruta));
m._compile(codigo, ruta);
const { retries, use, testDir } = m.exports;
console.log(JSON.stringify({ retries, use: use || {}, testDir }));
