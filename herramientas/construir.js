// Convierte contenido/*.md en curso/contenido.js (lo que lee la página).
// Uso: node herramientas/construir.js [--revisar]
const fs = require('node:fs');
const path = require('node:path');
const raiz = path.join(__dirname, '..');
const dir = path.join(raiz, 'contenido');

const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function linea(t) {
  const guardado = [];
  t = t.replace(/(`+)(.+?)\1/g, (_, q, c) => { guardado.push(`<code>${esc(c.trim() ? c.replace(/^ (.*) $/, '$1') : c)}</code>`); return `\u0001${guardado.length - 1}\u0001`; });
  t = esc(t).replace(/&lt;(\/?kbd|br)&gt;/g, '<$1>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, a, b) => `<a href="${b}"${/^https?:/.test(b) ? ' target="_blank" rel="noopener"' : ''}>${a}</a>`)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/(^|[^\w*])\*([^*\s][^*]*)\*(?!\w)/g, '$1<em>$2</em>');
  return t.replace(/\u0001(\d+)\u0001/g, (_, i) => guardado[i]);
}
function md(texto) {
  const l = texto.replace(/\s+$/, '').split('\n'); let r = ''; let i = 0;
  while (i < l.length) {
    const x = l[i];
    if (!x.trim()) { i++; continue; }
    let m = /^```(\w*)\s*(.*)$/.exec(x);
    if (m) { const c = []; i++; while (i < l.length && !/^```\s*$/.test(l[i])) c.push(l[i++]); i++; r += `<div class="codigo" data-lenguaje="${m[1] || 'texto'}" data-info="${esc(m[2])}"><pre>${esc(c.join('\n'))}</pre></div>`; continue; }
    if ((m = /^(#{3,4}) (.*)$/.exec(x))) { r += `<h${m[1].length}>${linea(m[2])}</h${m[1].length}>`; i++; continue; }
    if (/^\|/.test(x)) { const f = []; while (i < l.length && /^\|/.test(l[i])) f.push(l[i++]); const cel = (s) => s.replace(/^\||\|\s*$/g, '').split(/(?<!\\)\|/).map((c) => linea(c.trim().replace(/\\\|/g, '|'))); const h = cel(f[0]); r += `<div class="tabla"><table><thead><tr>${h.map((c) => `<th>${c}</th>`).join('')}</tr></thead><tbody>${f.slice(2).map((s) => `<tr>${cel(s).map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`; continue; }
    if (/^> /.test(x)) { const c = []; while (i < l.length && /^>/.test(l[i])) c.push(l[i++].replace(/^> ?/, '')); r += `<aside class="nota">${md(c.join('\n'))}</aside>`; continue; }
    if (/^(- |\d+\. )/.test(x)) { const o = /^\d/.test(x); const items = []; while (i < l.length && (/^(- |\d+\. )/.test(l[i]) || /^ {2,}\S/.test(l[i]) || (!l[i].trim() && /^ {2,}\S/.test(l[i + 1] || '')))) { if (/^(- |\d+\. )/.test(l[i])) items.push([l[i].replace(/^(- |\d+\. )/, '')]); else items[items.length - 1].push(l[i].replace(/^ {2,3}/, '')); i++; } const t = o ? 'ol' : 'ul'; r += `<${t}>${items.map((it) => `<li>${it.length > 1 ? md(it.join('\n')).replace(/^<p>([^]*?)<\/p>/, '$1') : linea(it[0])}</li>`).join('')}</${t}>`; continue; }
    if (/^<!--/.test(x)) { i++; continue; }
    if ((m = /^\[\[(\w[\w-]*)\]\]$/.exec(x))) { r += `<div data-pieza="${m[1]}"></div>`; i++; continue; }
    const p = []; while (i < l.length && l[i].trim() && !/^(```|#{3,4} |\||> |- |\d+\. |\[\[)/.test(l[i])) p.push(l[i++]); if (!p.length) { p.push(l[i++]); }
    r += `<p>${linea(p.join(' '))}</p>`;
  }
  return r;
}
// Corta un texto en secciones "## Nombre | dato | dato", sin confundirse con el código.
function secciones(t) {
  const r = []; let codigo = false; let actual = { nombre: '', datos: [], lineas: [] }; const cabeza = actual;
  for (const x of t.split('\n')) { if (/^```/.test(x)) codigo = !codigo; const m = !codigo && /^## (.*)$/.exec(x); if (m) { const [n, ...d] = m[1].split(' | '); actual = { nombre: n.trim(), datos: d.map((y) => y.trim()), lineas: [] }; r.push(actual); } else actual.lineas.push(x); }
  return { cabeza: cabeza.lineas.join('\n'), partes: r.map((s) => ({ ...s, texto: s.lineas.join('\n').trim() })) };
}
function campos(t) { const o = {}; for (const x of t.split('\n')) { const m = /^(\w+): (.*)$/.exec(x); if (m) o[m[1]] = m[2]; } return o; }
function bloques(t) { const b = []; const resto = t.replace(/^```(\w*) (inicial|solucion|malo|comprobar|oculta|archivo:\S+|objetivos)(.*)\n([^]*?)^```\s*$/gm, (_, l, tipo, info, c) => { b.push({ lenguaje: l, tipo, info: info.trim(), codigo: c.replace(/\n$/, '') }); return ''; }); return { b, resto }; }
function opciones(t) { const o = []; const resto = t.replace(/^- \[(x| )\] (.*?) :: (.*)$/gm, (_, x, a, b) => { o.push({ bien: x === 'x', texto: linea(a), respuesta: linea(b) }); return ''; }); return { o, resto }; }

function ejercicio(s, id) {
  const { b, resto } = bloques(s.texto); const uno = (t) => (b.find((x) => x.tipo === t) || {});
  const pistas = []; const malos = b.filter((x) => x.tipo === 'malo').map((x) => ({ codigo: x.codigo, razon: x.info })); let explica = ''; let archivo = '';
  let cuerpo = resto.replace(/^- pista: (.*)$/gm, (_, x) => { pistas.push(linea(x)); return ''; })
    .replace(/^- malo: `(.*?)` => `(.*?)` :: (.*)$/gm, (_, x, y, z) => { malos.push({ busca: x.replace(/\\n/g, '\n'), pone: y.replace(/\\n/g, '\n'), razon: z }); return ''; })
    .replace(/^explica: (.*)$/gm, (_, x) => { explica += `<p>${linea(x)}</p>`; return ''; }).replace(/^archivo: (.*)$/gm, (_, x) => { archivo = x.trim(); return ''; });
  const sol = uno('solucion');
  if (!sol.codigo && !uno('objetivos').codigo) throw new Error(`${id}: falta la solución`);
  for (const m of malos) if (m.busca !== undefined) { if (!sol.codigo.includes(m.busca)) throw new Error(`${id}: el reemplazo no existe en la solución: ${m.busca}`); m.codigo = sol.codigo.replace(m.busca, () => m.pone); delete m.busca; delete m.pone; }
  if (pistas.length !== 3) throw new Error(`${id}: debe tener 3 pistas y tiene ${pistas.length}`);
  return { id, clase: s.datos[0], titulo: linea(s.datos[1] || ''), html: md(cuerpo.trim()), lenguaje: sol.lenguaje || 'js', archivo: archivo || 'tests/ejercicio.spec.js', inicial: uno('inicial').codigo || '', solucion: sol.codigo, malos, pistas, explica, archivos: b.filter((x) => /^archivo:/.test(x.tipo)).map((x) => ({ ruta: x.tipo.slice(8), codigo: x.codigo })), oculta: uno('oculta').codigo, objetivos: uno('objetivos').codigo ? JSON.parse(uno('objetivos').codigo) : undefined, comprobar: { $js: uno('comprobar').codigo || '({})' } };
}
function sintaxis(t) {
  return t.split(/^### /m).slice(1).map((x) => { const [tit, ...r] = x.split('\n'); const filas = []; let extra = ''; let codigo = false; for (const l of r) { if (/^```/.test(l)) codigo = !codigo; const m = !codigo && /^(Qué es|Por qué va ahí|Variantes|Si falta): (.*)$/.exec(l); if (m) filas.push([m[1], linea(m[2])]); else extra += l + '\n'; } return { titulo: linea(tit), filas, extra: md(extra.trim()) }; });
}
function leccion(texto) {
  const { cabeza, partes } = secciones(texto); const c = campos(cabeza); const n = Number(c.leccion); const L = { n, titulo: c.titulo, minutos: Number(c.minutos), objetivo: c.objetivo, nueva: c.sintaxis, practica: c.practica, ejercicios: [] };
  for (const s of partes) {
    if (s.nombre === 'Lograr') L.lograr = md(s.texto);
    else if (s.nombre === 'Ejemplo') L.ejemplo = md(s.texto);
    else if (s.nombre === 'Sintaxis') { const [antes] = s.texto.split(/^### /m); L.antes = md(antes.trim()); L.sintaxis = sintaxis(s.texto); }
    else if (s.nombre === 'Predice') { const { o, resto } = opciones(s.texto); if (o.filter((x) => x.bien).length !== 1) throw new Error(`L${n}: Predice necesita una respuesta correcta`); L.predice = { html: md(resto.trim()), opciones: o }; }
    else if (s.nombre.startsWith('Ejercicio')) L.ejercicios.push(ejercicio(s, `L${n}.E${s.nombre.split(' ')[1]}`));
    else if (s.nombre === 'Computador') L.computador = md(s.texto);
    else if (s.nombre === 'Lider') {
      const m = /^```(\w+)\n([^]*?)^```\s*$/m.exec(s.texto); const f = campos(s.texto.replace(m[0], '')); const [a, d] = s.texto.split(m[0]);
      const tras = d.replace(/^lineas: .*$/m, '').replace(/^pista: .*$/m, '');
      L.lider = { antes: md(a.trim()), lenguaje: m[1], codigo: m[2].replace(/\n$/, ''), lineas: f.lineas.split(',').map(Number), pista: linea(f.pista), explica: md(tras.trim()) };
    } else if (s.nombre === 'Resumen') L.resumen = md(s.texto);
    else throw new Error(`L${n}: sección desconocida ${s.nombre}`);
  }
  for (const k of ['lograr', 'ejemplo', 'sintaxis', 'predice', 'computador', 'lider', 'resumen']) if (!L[k]) throw new Error(`L${n}: falta ${k}`);
  if (L.ejercicios.length !== 4) throw new Error(`L${n}: tiene ${L.ejercicios.length} ejercicios`);
  return L;
}
function aJs(v) { if (v && v.$js !== undefined) return `(M) => (${v.$js.trim().replace(/;$/, '')})`; if (Array.isArray(v)) return '[' + v.map(aJs).join(',\n') + ']'; if (v && typeof v === 'object') return '{' + Object.keys(v).filter((k) => v[k] !== undefined).map((k) => JSON.stringify(k) + ': ' + aJs(v[k])).join(',\n') + '}'; return JSON.stringify(v).replace(/<\/script/gi, '<\\/script').replace(/\u2028/g, '\\u2028'); }

const leer = (f) => fs.readFileSync(path.join(dir, f), 'utf8').replace(/\r\n/g, '\n');
const archivos = fs.readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort();
const C = { lecciones: archivos.map((f) => { try { return leccion(leer(f)); } catch (e) { e.message = f + ': ' + e.message; throw e; } }) };
if (fs.existsSync(path.join(dir, 'modulos.json'))) C.modulos = JSON.parse(leer('modulos.json'));
if (fs.existsSync(path.join(dir, 'diagnostico.md'))) C.diagnostico = secciones(leer('diagnostico.md')).partes.map((s) => { const { o, resto } = opciones(s.texto); return { titulo: linea(s.nombre), leccion: Number(s.datos[0]), html: md(resto.trim()), opciones: o }; });
if (fs.existsSync(path.join(dir, 'glosario.md'))) C.glosario = leer('glosario.md').split('\n').filter((l) => / :: /.test(l)).map((l) => { const [a, b] = l.split(' :: '); return { termino: a.replace(/^- /, '').replace(/`/g, ''), html: linea(b) }; });
if (fs.existsSync(path.join(dir, 'consulta.md'))) C.consulta = secciones(leer('consulta.md')).partes.map((s) => ({ titulo: s.nombre, html: md(s.texto) }));
if (fs.existsSync(path.join(dir, 'proyecto.md'))) { const p = {}; for (const s of secciones(leer('proyecto.md')).partes) { const { b, resto } = bloques(s.texto); p[s.nombre.toLowerCase()] = { html: md(resto.trim()), ...Object.fromEntries(b.map((x) => [x.tipo, x.codigo])) }; } C.proyecto = p; }
const salida = '// Archivo generado por herramientas/construir.js. No lo edites: cambia contenido/ y vuelve a construir.\nwindow.CONTENIDO = ' + aJs(C) + ';\n';
const destino = path.join(raiz, 'curso', 'contenido.js');
if (process.argv.includes('--revisar')) { if (fs.readFileSync(destino, 'utf8') !== salida) { console.error('curso/contenido.js no está al día. Corre: node herramientas/construir.js'); process.exit(1); } console.log('contenido.js al día'); }
else { fs.writeFileSync(destino, salida); console.log(`Listo: ${C.lecciones.length} lecciones, ${C.lecciones.length * 4} ejercicios.`); }
