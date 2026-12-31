// Separa el código en piezas para darle color y poder tocar cada una.
window.Resaltar = (function () {
  const CLAVES = new Set('import from export default const let var async await function return if else for of in new class extends constructor super this true false null undefined try catch finally throw typeof instanceof while do break continue switch case static'.split(' '));
  const OPS = ['...', '=>', '===', '!==', '==', '!=', '<=', '>=', '&&', '||', '??=', '??', '?.', '++', '--', '+=', '-=', '**'];
  function piezas(c) {
    const r = []; let i = 0; const pila = [];
    const pon = (t, f) => { r.push({ t, v: c.slice(i, f), i }); i = f; };
    const plantilla = () => { let j = i; if (c[j] === '`') j++; while (j < c.length && c[j] !== '`' && !(c[j] === '$' && c[j + 1] === '{')) j += c[j] === '\\' ? 2 : 1; if (c[j] === '`') { pon('cad', j + 1); return; } pon('cad', Math.min(j, c.length)); if (c[i] === '$') { pon('punt', i + 2); pila.push('$'); } };
    while (i < c.length) {
      const x = c[i]; let m;
      if ((m = /^\s+/.exec(c.slice(i, i + 200)))) pon('esp', i + m[0].length);
      else if (c.startsWith('//', i)) { const f = c.indexOf('\n', i); pon('com', f < 0 ? c.length : f); }
      else if (c.startsWith('/*', i)) { const f = c.indexOf('*/', i); pon('com', f < 0 ? c.length : f + 2); }
      else if (x === "'" || x === '"') { let j = i + 1; while (j < c.length && c[j] !== x && c[j] !== '\n') j += c[j] === '\\' ? 2 : 1; pon('cad', Math.min(c.length, c[j] === x ? j + 1 : j)); }
      else if (x === '`') plantilla();
      else if (/[0-9]/.test(x)) { m = /^[\d_.]+/.exec(c.slice(i, i + 60)); pon('num', i + m[0].length); }
      else if (/[A-Za-z_$áéíóúñÁÉÍÓÚÑ]/.test(x)) { m = /^[\w$áéíóúñÁÉÍÓÚÑ]+/.exec(c.slice(i, i + 200)); pon(CLAVES.has(m[0]) ? 'clave' : 'pal', i + m[0].length); }
      else if (x === '/' && regexPosible(r) && (m = /^\/(?:\\.|\[(?:\\.|[^\]\n])*\]|[^/\n\\])+\/[a-z]*/.exec(c.slice(i, i + 300)))) pon('reg', i + m[0].length);
      else if (x === '}' && pila[pila.length - 1] === '$') { pila.pop(); pon('punt', i + 1); plantilla(); }
      else { if (x === '{') pila.push('{'); if (x === '}') pila.pop(); const o = OPS.find((q) => c.startsWith(q, i)); pon('punt', i + (o ? o.length : 1)); }
    }
    return r.filter((p) => p.v);
  }
  function regexPosible(r) { for (let k = r.length - 1; k >= 0; k--) { if (r[k].t === 'esp' || r[k].t === 'com') continue; return r[k].t === 'clave' || (r[k].t === 'punt' && !/[)\]}]/.test(r[k].v)); } return true; }
  const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  function otras(c, l) {
    return esc(c).split('\n').map((x) => {
      if (l === 'bash') { if (/^\s*#/.test(x)) return `<span class="t-com">${x}</span>`; return x.replace(/^(\s*)([\w.-]+)/, '$1<span class="t-pal">$2</span>').replace(/( --?[\w-]+)/g, '<span class="t-clave">$1</span>').replace(/("[^"]*"|'[^']*')/g, '<span class="t-cad">$1</span>'); }
      if (l === 'json') return x.replace(/("(?:\\.|[^"\\])*")(\s*:)?/g, (_, a, b) => `<span class="${b ? 't-pal' : 't-cad'}">${a}</span>${b || ''}`).replace(/: (\d+|true|false|null)/g, ': <span class="t-num">$1</span>');
      if (l === 'yaml') { if (/^\s*#/.test(x)) return `<span class="t-com">${x}</span>`; return x.replace(/^(\s*-?\s*)([\w-]+)(:)/, '$1<span class="t-pal">$2</span>$3'); }
      return x;
    }).join('\n');
  }
  function html(c, l) { if (l && l !== 'js') return otras(c, l); return piezas(c).map((p) => (p.t === 'esp' ? p.v : `<span class="t-${p.t}">${esc(p.v)}</span>`)).join(''); }
  return { piezas, html, esc };
})();
