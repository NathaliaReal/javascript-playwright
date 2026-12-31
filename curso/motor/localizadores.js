// Busca elementos con las mismas reglas generales que los localizadores de Playwright.
window.Localizadores = (function () {
  const norma = (t) => String(t || '').replace(/\u200b/g, '').replace(/\s+/g, ' ').trim();
  const OMITIR = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'HEAD', 'TITLE', 'META']);
  function texto(el) {
    if (OMITIR.has(el.nodeName)) return '';
    if (el.nodeName === 'INPUT' && /^(submit|button|reset)$/.test(el.type)) return el.value;
    let t = ''; for (const n of el.childNodes) t += n.nodeType === 3 ? n.nodeValue : n.nodeType === 1 ? texto(n) : ''; return t;
  }
  const cumple = (t, v, exact) => { t = norma(t); if (v instanceof RegExp) return new RegExp(v.source, v.flags.replace(/[gy]/g, '')).test(t); return exact ? t === norma(v) : t.toLowerCase().includes(norma(v).toLowerCase()); };
  function visible(el) {
    if (!el.isConnected) return false;
    const e = el.ownerDocument.defaultView.getComputedStyle(el); if (e.visibility !== 'visible') return false;
    const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0;
  }
  function oculto(el) { for (let x = el; x && x.nodeType === 1; x = x.parentElement) { if (x.getAttribute('aria-hidden') === 'true') return true; const e = x.ownerDocument.defaultView.getComputedStyle(x); if (e.display === 'none') return true; if (x === el && e.visibility !== 'visible') return true; } return false; }
  function rol(el) {
    const r = el.getAttribute('role'); if (r) return r.trim().split(/\s+/)[0];
    const n = el.nodeName;
    if (n === 'INPUT') { const t = el.type; return { checkbox: 'checkbox', radio: 'radio', button: 'button', submit: 'button', reset: 'button', image: 'button', number: 'spinbutton', range: 'slider', search: 'searchbox', hidden: null, password: null, date: null, file: null, color: null }[t] !== undefined ? { checkbox: 'checkbox', radio: 'radio', button: 'button', submit: 'button', reset: 'button', image: 'button', number: 'spinbutton', range: 'slider', search: 'searchbox' }[t] || null : 'textbox'; }
    if (n === 'A') return el.hasAttribute('href') ? 'link' : null;
    if (n === 'IMG') return el.getAttribute('alt') === '' ? 'presentation' : 'img';
    if (n === 'SELECT') return el.multiple || el.size > 1 ? 'listbox' : 'combobox';
    if (n === 'SECTION') return el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') ? 'region' : null;
    if (n === 'FORM') return el.getAttribute('aria-label') ? 'form' : null;
    if (n === 'TH') return el.closest('thead') || el.scope === 'col' ? 'columnheader' : el.scope === 'row' ? 'rowheader' : 'columnheader';
    if (n === 'HEADER') return el.closest('main,article,section') ? null : 'banner';
    return { BUTTON: 'button', H1: 'heading', H2: 'heading', H3: 'heading', H4: 'heading', H5: 'heading', H6: 'heading', UL: 'list', OL: 'list', LI: 'listitem', TABLE: 'table', TR: 'row', TD: 'cell', TBODY: 'rowgroup', THEAD: 'rowgroup', NAV: 'navigation', MAIN: 'main', ARTICLE: 'article', TEXTAREA: 'textbox', OPTION: 'option', DIALOG: 'dialog', P: 'paragraph', STRONG: 'strong', EM: 'emphasis', DT: 'term', DD: 'definition', FOOTER: 'contentinfo', OUTPUT: 'status', HR: 'separator', PROGRESS: 'progressbar' }[n] || null;
  }
  const DE_CONTENIDO = new Set(['button', 'link', 'heading', 'cell', 'row', 'columnheader', 'rowheader', 'option', 'checkbox', 'radio', 'tab', 'menuitem', 'switch', 'tooltip', 'treeitem', 'gridcell']);
  function deEtiquetas(el) { return el.labels && el.labels.length ? [...el.labels].map((l) => textoNombre(l, el)).join(' ') : ''; }
  function textoNombre(el, menos) { let t = ''; for (const n of el.childNodes) { if (n.nodeType === 3) t += n.nodeValue; else if (n.nodeType === 1 && n !== menos && !OMITIR.has(n.nodeName)) t += n.nodeName === 'IMG' ? n.alt : n.getAttribute('aria-label') || (/^(TD|TH|P|DIV|LI)$/.test(n.nodeName) ? ' ' + textoNombre(n, menos) + ' ' : textoNombre(n, menos)); } return t; }
  function nombre(el) {
    const por = el.getAttribute('aria-labelledby'); if (por) return norma(por.split(/\s+/).map((i) => { const x = el.ownerDocument.getElementById(i); return x ? texto(x) : ''; }).join(' '));
    const a = el.getAttribute('aria-label'); if (a) return norma(a);
    const et = deEtiquetas(el); if (et) return norma(et);
    if (el.nodeName === 'IMG' && el.alt) return norma(el.alt);
    if (el.nodeName === 'INPUT' && /^(submit|button|reset)$/.test(el.type)) return norma(el.value);
    if (DE_CONTENIDO.has(rol(el))) { const t = norma(textoNombre(el)); if (t) return t; }
    if (el.title) return norma(el.title);
    if (el.placeholder) return norma(el.placeholder);
    return '';
  }
  const deshabilitado = (el) => el.matches('button:disabled,input:disabled,select:disabled,textarea:disabled,option:disabled') || !!el.closest('[aria-disabled=true]');
  const orden = (l) => [...new Set(l)].sort((a, b) => (a === b ? 0 : a.compareDocumentPosition(b) & 4 ? -1 : 1));
  function buscar(raices, pasos, doc) {
    let actual = raices;
    for (const p of pasos) {
      if (p.t === 'filtro') {
        actual = actual.filter((el) => el.nodeType === 1 && (p.hasText === undefined || cumple(texto(el), p.hasText)) && (p.hasNotText === undefined || !cumple(texto(el), p.hasNotText)) && (p.visible === undefined || visible(el) === p.visible) && (!p.has || buscar([el], p.has, doc).length > 0) && (!p.hasNot || buscar([el], p.hasNot, doc).length === 0));
      } else if (p.t === 'nth') { const n = p.n < 0 ? actual.length + p.n : p.n; actual = actual[n] ? [actual[n]] : [];
      } else if (p.t === 'y') { const o = buscar([doc], p.pasos, doc); actual = actual.filter((x) => o.includes(x));
      } else if (p.t === 'o') { actual = orden([...actual, ...buscar([doc], p.pasos, doc)]);
      } else if (p.t === 'dentro') { actual = orden(buscar(actual, p.pasos, doc));
      } else {
        const r = [];
        for (const raiz of actual) {
          let l;
          if (p.t === 'css') {
            const m = /^(?:xpath=|(?=\.?\/\/))(.*)$/s.exec(p.sel);
            if (m) { l = []; const x = doc.evaluate(m[1], raiz, null, 7, null); for (let i = 0; i < x.snapshotLength; i++) l.push(x.snapshotItem(i)); }
            else if (/^text=/.test(p.sel)) l = porTexto(raiz, p.sel.slice(5).replace(/^["']|["']$/g, ''), /^text=["']/.test(p.sel));
            else { try { l = [...raiz.querySelectorAll(p.sel.replace(/^css=/, ''))]; } catch { const e = new Error(`Unexpected token while parsing css selector "${p.sel}". Did you mean to CSS.escape it?`); e.selector = true; throw e; } }
          } else {
            const todos = [...raiz.querySelectorAll('*')].filter((e) => !OMITIR.has(e.nodeName));
            if (p.t === 'texto') l = porTexto(raiz, p.v, p.exact);
            else if (p.t === 'rol') l = todos.filter((e) => rol(e) === p.rol && (p.o.name === undefined || cumple(nombre(e), p.o.name, p.o.exact)) && (p.o.includeHidden || !oculto(e)) && (p.o.level === undefined || e.nodeName === 'H' + p.o.level) && (p.o.checked === undefined || !!e.checked === p.o.checked) && (p.o.disabled === undefined || deshabilitado(e) === p.o.disabled) && (p.o.selected === undefined || !!e.selected === p.o.selected));
            else if (p.t === 'etiqueta') l = todos.filter((e) => [e.labels && [...e.labels].map((x) => texto(x)), e.getAttribute('aria-label'), e.getAttribute('aria-labelledby') && e.getAttribute('aria-labelledby').split(/\s+/).map((i) => (doc.getElementById(i) ? texto(doc.getElementById(i)) : ''))].flat().some((t) => t && cumple(t, p.v, p.exact)));
            else { const atr = { placeholder: 'placeholder', alt: 'alt', title: 'title', testid: 'data-testid' }[p.t]; l = todos.filter((e) => e.hasAttribute(atr) && cumple(e.getAttribute(atr), p.v, p.exact || p.t === 'testid')); }
          }
          r.push(...l);
        }
        actual = orden(r);
      }
    }
    return actual.filter((e) => e.nodeType === 1);
  }
  function porTexto(raiz, v, exact) {
    return [...raiz.querySelectorAll('*')].filter((e) => { if (OMITIR.has(e.nodeName) || !cumple(texto(e), v, exact)) return false; return ![...e.children].some((h) => !OMITIR.has(h.nodeName) && cumple(texto(h), v, exact)); });
  }
  function resumen(el) { const c = el.cloneNode(false); c.style && c.style.outline && (c.style.outline = ''); if (!c.getAttribute('style')) c.removeAttribute('style'); let h = c.outerHTML.replace(/=""/g, ''); const m = /^(<[^>]*>)(<\/.*)?$/.exec(h); if (!m) return h; const t = norma(el.textContent); if (!m[2]) return m[1].replace(/>$/, '/>'); return m[1] + (el.children.length ? '…' : t.length > 50 ? t.slice(0, 50) + '…' : t) + m[2]; }
  function sugerir(el, doc) {
    const q = (s) => "'" + s.replace(/'/g, "\\'") + "'";
    const id = el.getAttribute('data-testid'); if (id && buscar([doc], [{ t: 'testid', v: id }], doc).length === 1) return `getByTestId(${q(id)})`;
    const r = rol(el); const n = nombre(el);
    if (r && n) { for (const exact of [false, true]) if (buscar([doc], [{ t: 'rol', rol: r, o: { name: n, exact } }], doc).length === 1) return `getByRole(${q(r)}, { name: ${q(n)}${exact ? ', exact: true' : ''} })`; const l = buscar([doc], [{ t: 'rol', rol: r, o: { name: n } }], doc); return `getByRole(${q(r)}, { name: ${q(n)} })` + (l[0] === el ? '.first()' : `.nth(${l.indexOf(el)})`); }
    const t = norma(texto(el)); if (t && t.length < 60) { const l = porTexto(doc, t, false); if (l.length === 1) return `getByText(${q(t)})`; if (l.includes(el)) return `getByText(${q(t)})` + (l[0] === el ? '.first()' : `.nth(${l.indexOf(el)})`); }
    return `locator(${q(el.nodeName.toLowerCase())})` + (doc.querySelectorAll(el.nodeName).length > 1 ? `.nth(${[...doc.querySelectorAll(el.nodeName)].indexOf(el)})` : '');
  }
  return { buscar, visible, texto, norma, cumple, rol, nombre, deshabilitado, resumen, sugerir };
})();
