// Revisa que ninguna lección use sintaxis que todavía no se ha explicado, y que
// cada palabra de los ejemplos tenga explicación propia.
const vm = require('node:vm');
const fs = require('node:fs');
const path = require('node:path');
const c = { window: {}, console }; c.self = c.window; c.globalThis = c;
vm.createContext(c);
const cargar = (f) => vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'curso', f), 'utf8'), c);
cargar('terceros/babel-parser.js'); if (c.window.BabelParser) c.BabelParser = c.window.BabelParser;
cargar('resaltar.js'); c.Resaltar = c.window.Resaltar; cargar('explicaciones.js'); cargar('contenido.js');

// Lección donde se explica cada cosa.
const DESDE = {
  ImportDeclaration: 1, ArrowFunctionExpression: 1, AwaitExpression: 1, ObjectPattern: 1, MemberExpression: 1,
  ConditionalExpression: 3, SpreadElement: 3, indice: 3, ExportDefaultDeclaration: 3,
  TemplateLiteral: 5, let: 5, AssignmentExpression: 5,
  OptionalMemberExpression: 6, UnaryExpression: 8, BinaryExpression: 6,
  LogicalExpression: 8,
  ForOfStatement: 9, IfStatement: 9,
  RegExpLiteral: 11,
  FunctionDeclaration: 15, ReturnStatement: 8, ClassDeclaration: 15, NewExpression: 15, TryStatement: 19, ThisExpression: 15, ExportNamedDeclaration: 15,
};
const texto = (t) => t.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&');
const fallas = [];
function revisar(n, donde, codigo) {
  if (/____/.test(codigo)) return;
  let ast; try { ast = c.BabelParser.parse(codigo, { sourceType: 'module', errorRecovery: true, allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true }); } catch { return; }
  (function ver(x) {
    if (!x || typeof x.type !== 'string') return;
    const nombres = [x.type]; if (x.type === 'VariableDeclaration') nombres.push(x.kind); if (/Member/.test(x.type) && x.computed) nombres.push('indice');
    for (const t of nombres) if (DESDE[t] > n) fallas.push(`L${n} ${donde}: usa ${t}, que se explica en la lección ${DESDE[t]}`);
    if (/Statement$|Declaration$|Expression$/.test(x.type) && !(x.type in DESDE) && !['ExpressionStatement', 'BlockStatement', 'CallExpression', 'ObjectExpression', 'ArrayExpression', 'VariableDeclaration', 'ArrayPattern'].includes(x.type)) fallas.push(`L${n} ${donde}: ${x.type} no está en la lista de sintaxis explicada`);
    for (const k of Object.keys(x)) { if (/^(loc|extra|errors|tokens|leadingComments|trailingComments|innerComments|comments)$/.test(k)) continue; const v = x[k]; if (Array.isArray(v)) v.forEach(ver); else ver(v); }
  })(ast.program);
}
let ejemplos = 0;
for (const L of c.window.CONTENIDO.lecciones) {
  for (const campo of ['ejemplo', 'antes']) for (const m of (L[campo] || '').matchAll(/data-lenguaje="js" data-info="([^"]*)"><pre>([^]*?)<\/pre>/g)) {
    const codigo = texto(m[2]); revisar(L.n, 'ejemplo', codigo); ejemplos++;
    const declarados = new Set([...codigo.matchAll(/(?:const|let|class|function)\s+(\w+)|(\w+)\s*(?:,|\}|\)\s*=>|\)\s*\{)/g)].map((x) => x[1] || x[2]));
    for (const p of c.window.Explicar.explicar(codigo)) {
      if (p.t === 'esp') continue;
      if (!p.e || p.e === 'Símbolo.' || (/creado en este mismo código/.test(p.e) && !declarados.has(p.v)) || /^Función `\w+` del objeto/.test(p.e)) fallas.push(`L${L.n} ejemplo: «${p.v}» no tiene explicación propia (${p.e})`);
    }
  }
  if (L.predice) for (const m of L.predice.html.matchAll(/data-lenguaje="js"[^>]*><pre>([^]*?)<\/pre>/g)) revisar(L.n, 'predice', texto(m[1]));
  if (L.lider.lenguaje === 'js') revisar(L.n, 'líder', L.lider.codigo);
  for (const e of L.ejercicios) if (e.lenguaje === 'js' && e.solucion) { revisar(L.n, e.id, e.solucion); revisar(L.n, e.id + ' inicial', e.inicial); }
}
const unicas = [...new Set(fallas)];
if (unicas.length) console.log(unicas.join('\n'));
console.log(`${unicas.length ? '✗' : '✓'} Sintaxis revisada en orden, con ${ejemplos} ejemplos explicados palabra por palabra. ${unicas.length} problemas.`);
process.exit(unicas.length ? 1 : 0);
