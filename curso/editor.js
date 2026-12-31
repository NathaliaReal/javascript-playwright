// Editor sencillo: números de línea, colores, sangría y Ctrl/Cmd + Enter.
window.crearEditor = function ({ codigo, lenguaje, alCambiar, alEjecutar, etiqueta }) {
  const raiz = document.createElement('div'); raiz.className = 'editor';
  raiz.innerHTML = '<div class="numeros" aria-hidden="true"></div><div class="lienzo"><pre aria-hidden="true"></pre><textarea spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off"></textarea></div>';
  const numeros = raiz.querySelector('.numeros'); const pre = raiz.querySelector('pre'); const t = raiz.querySelector('textarea');
  t.setAttribute('aria-label', etiqueta || 'Editor de código'); let marcada = 0; let soltar = false;
  function pintar() {
    const n = t.value.split('\n').length;
    pre.innerHTML = Resaltar.html(t.value, lenguaje) + '\n';
    numeros.innerHTML = Array.from({ length: n }, (_, i) => `<span${i + 1 === marcada ? ' class="mal"' : ''}>${i + 1}</span>`).join('');
    t.style.height = pre.style.minHeight = `${n * 1.6 + 1.6}em`; t.style.width = 'auto'; t.style.width = Math.max(t.parentElement.clientWidth, t.scrollWidth) + 'px';
  }
  function poner(texto, desde, hasta, cursor, fin) { t.focus(); t.setSelectionRange(desde, hasta); if (!document.execCommand('insertText', false, texto)) t.setRangeText(texto, desde, hasta, 'end'); if (cursor !== undefined) t.setSelectionRange(cursor, fin === undefined ? cursor : fin); cambio(); }
  function cambio() { marcada = 0; pintar(); if (alCambiar) alCambiar(t.value); }
  t.addEventListener('input', cambio);
  t.addEventListener('keydown', (ev) => {
    if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') { ev.preventDefault(); alEjecutar(); return; }
    if (ev.key === 'Escape') { soltar = true; return; }
    const a = t.selectionStart; const b = t.selectionEnd; const v = t.value;
    if (ev.key === 'Tab' && !soltar) {
      ev.preventDefault(); const ini = v.lastIndexOf('\n', a - 1) + 1;
      if (!ev.shiftKey && a === b) return poner('  ', a, b);
      const bloque = v.slice(ini, b); const nuevo = ev.shiftKey ? bloque.replace(/^ {1,2}/gm, '') : bloque.replace(/^/gm, '  ');
      if (nuevo !== bloque) poner(nuevo, ini, b, a === b ? Math.max(ini, a - (bloque.length - nuevo.length)) : ini, a === b ? undefined : ini + nuevo.length);
    } else if (ev.key === 'Enter' && !ev.isComposing) {
      ev.preventDefault(); const ini = v.lastIndexOf('\n', a - 1) + 1; const sangria = /^ */.exec(v.slice(ini, a))[0]; const abre = /[{([]\s*$/.test(v.slice(ini, a)) && lenguaje !== 'bash'; const cierra = /^\s*[})\]]/.test(v.slice(b).split('\n')[0]);
      if (abre && cierra) poner('\n' + sangria + '  \n' + sangria, a, b, a + 1 + sangria.length + 2); else poner('\n' + sangria + (abre ? '  ' : ''), a, b);
    }
    if (ev.key !== 'Shift') soltar = false;
  });
  t.value = codigo; requestAnimationFrame(pintar); addEventListener('resize', () => raiz.isConnected && pintar());
  return { raiz, area: t, get valor() { return t.value; }, set valor(v) { t.value = v; cambio(); }, marcar(n) { marcada = n || 0; pintar(); }, irA(n) { const l = t.value.split('\n'); const p = l.slice(0, n - 1).join('\n').length + (n > 1 ? 1 : 0); t.focus(); t.setSelectionRange(p, p + (l[n - 1] || '').length); } };
};
