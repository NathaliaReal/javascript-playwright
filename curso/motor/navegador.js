// Navegador simulado: muestra la pantalla inventada en un iframe y ejecuta sobre
// ella las órdenes que llegan desde la prueba, con espera automática.
window.NavegadorSimulado = class {
  constructor({ marco, reloj, servicio, alRuta, alRespuesta, alCambiarUrl, dom, pausaVisual }) {
    Object.assign(this, { marco, reloj, servicio, alRuta, alRespuesta, alCambiarUrl, dom });
    this.pausaVisual = pausaVisual || 0; this.base = 'http://localhost:3123'; this.nueva();
  }
  nueva() { this.terminada = false; this.url = 'about:blank'; this.historia = []; this.rutas = []; this.enRuta = new Map(); this.nRuta = 0; this.generacion = (this.generacion || 0) + 1; this.vaciar(); }
  vaciar() { if (this.observa) this.observa.disconnect(); const d = this.marco.contentDocument; d.open(); d.write('<!doctype html><html lang="es"><head></head><body></body></html>'); d.close(); }
  get doc() { return this.marco.contentDocument; }
  absoluta(u, base) { try { return new URL(u, base || undefined).href; } catch { return null; } }
  cargar(url, historia = true) {
    if (historia && this.url !== 'about:blank') this.historia.push(this.url);
    this.url = url; this.vaciar(); this.generacion++; this.alCambiarUrl(url);
    const u = new URL(url); const g = this.generacion;
    montarPantalla({ doc: this.doc, ruta: u.pathname, navegar: (r) => this.cargar(new URL(r, this.base).href), pedir: (m, r, c) => this.pedir(m, r, c, g) });
    const inerte = this.doc.createElement('style'); this.doc.head.appendChild(inerte);
    if (this.dom) { const f = () => this.dom(this.doc, u.pathname); f(); this.observa = new MutationObserver(f); this.observa.observe(this.doc.body, { childList: true, subtree: true, attributes: true, characterData: true }); }
  }
  // La pantalla pide algo al servicio: primero pasa por los route de la prueba.
  async pedir(metodo, ruta, cuerpo, generacion) {
    const pet = { metodo, url: new URL(ruta, this.base).href, encabezados: { 'content-type': 'application/json' }, cuerpo: cuerpo === undefined ? null : JSON.stringify(cuerpo) };
    for (const r of [...this.rutas].reverse()) {
      if (!NavegadorSimulado.coincide(r.patron, pet.url, r.base)) continue;
      const n = ++this.nRuta;
      const res = await new Promise((si) => { this.enRuta.set(n, si); this.alRuta({ id: r.id, n, pet }); });
      if (generacion !== this.generacion) return new Promise(() => {});
      if (res.accion === 'fallback') continue;
      if (res.accion === 'abort') throw new TypeError('Failed to fetch');
      if (res.accion === 'fulfill') { const x = { status: res.datos.status, url: pet.url, metodo, texto: res.datos.texto, encabezados: res.datos.encabezados }; this.alRespuesta(x); return this.leer(x); }
      if (res.datos.cuerpo !== undefined) pet.cuerpo = res.datos.cuerpo; if (res.datos.encabezados) pet.encabezados = res.datos.encabezados; break;
    }
    const x = await this.servicioReal(pet);
    if (generacion !== undefined && generacion !== this.generacion) return new Promise(() => {});
    this.alRespuesta(x); return this.leer(x);
  }
  leer(x) { let c = {}; try { c = JSON.parse(x.texto); } catch { throw new TypeError('Failed to fetch'); } return { status: x.status, cuerpo: c }; }
  servicioReal(pet) {
    const u = new URL(pet.url);
    const r = this.servicio.atender({ metodo: pet.metodo, url: u.pathname + u.search, encabezados: { ...pet.encabezados, authorization: 'Bearer ' + this.token }, cuerpo: pet.cuerpo });
    return new Promise((si) => this.reloj.poner(() => si({ status: r.status, url: pet.url, metodo: pet.metodo, texto: r.texto !== undefined ? r.texto : JSON.stringify(r.cuerpo), encabezados: r.encabezados }), r.demora));
  }
  static coincide(p, url, base) {
    if (p instanceof RegExp) return p.test(url);
    if (!/^(\*|https?:)/.test(p)) p = new URL(p.replace(/\*/g, '__A__'), base || 'http://localhost:3123').href.replace(/__A__/g, '*');
    return new RegExp('^' + p.replace(/[.+^$()|[\]\\?]/g, '\\$&').replace(/\{([^}]*)\}/g, (_, x) => '(' + x.split(',').join('|') + ')').replace(/\*\*\/?|\*/g, (m) => (m[1] ? '.*' : '[^/]*')) + '$').test(url);
  }
  error(nombre, mensaje, mas) { return Object.assign(new Error(mensaje), { nombre }, mas); }
  estricto(l, texto) { return `strict mode violation: ${texto} resolved to ${l.length} elements:\n${l.slice(0, 10).map((e, i) => `    ${i + 1}) ${Localizadores.resumen(e)} aka ${Localizadores.sugerir(e, this.doc)}`).join('\n')}${l.length > 10 ? '\n    ...' : ''}\n`; }
  buscar(pasos) { return Localizadores.buscar([this.doc], pasos, this.doc); }
  async destacar(el) { if (!this.pausaVisual || !el.style) return; const v = el.style.outline; const o = el.style.outlineOffset; el.scrollIntoView({ block: 'nearest' }); el.style.outline = '3px solid #e3087e'; el.style.outlineOffset = '2px'; await new Promise((r) => setTimeout(r, this.pausaVisual)); el.style.outline = v; el.style.outlineOffset = o; if (!el.getAttribute('style')) el.removeAttribute('style'); }

  async accion({ accion, pasos, texto, args, timeout }) {
    const nombre = 'locator.' + accion; const limite = timeout === undefined ? 5000 : timeout || 1e9; const fin = this.reloj.ahora + limite; const diario = [`  - waiting for ${texto}`]; let ultimo = '';
    const caer = () => this.error('TimeoutError', `${nombre}: Timeout ${limite}ms exceeded.\nCall log:\n${diario.concat(ultimo || []).join('\n')}`);
    const T = Localizadores;
    for (;;) {
      let l; try { l = this.buscar(pasos); } catch (e) { throw this.error('Error', `${nombre}: ${e.message}`); }
      if (accion === 'waitFor') {
        const e = args.estado; const v = l.length && T.visible(l[0]);
        if (l.length > 1) throw this.error('Error', `${nombre}: Error: ${this.estricto(l, texto)}`);
        if ({ visible: v, hidden: !v, attached: l.length > 0, detached: !l.length }[e]) return;
      } else if (l.length > 1) throw this.error('Error', `${nombre}: Error: ${this.estricto(l, texto)}\nCall log:\n${diario[0]}`);
      else if (l.length === 1) {
        const el = l[0]; const problema = this.revisar(accion, el, args);
        const vista = [`    - locator resolved to ${T.resumen(el)}`, `  - attempting ${accion} action`];
        if (problema && problema.ya) throw this.error('Error', `${nombre}: Error: ${problema.ya}\nCall log:\n${diario.concat(vista).join('\n')}`);
        if (!problema) { await this.destacar(el); const r = this.actuar(accion, el, args); return r; }
        ultimo = vista.concat(`    - ${problema.espera}`, `    - retrying ${accion} action`).join('\n');
      }
      if (this.terminada) throw this.error('Error', `${nombre}: Test ended.`);
      if (this.reloj.ahora >= fin) throw caer();
      await this.reloj.esperar(Math.min(100, fin - this.reloj.ahora));
    }
  }
  revisar(accion, el, args) {
    const T = Localizadores; const n = el.nodeName;
    if (['fill', 'clear'].includes(accion)) {
      if (!/^(INPUT|TEXTAREA)$/.test(n) && !el.isContentEditable) return { ya: 'Element is not an <input>, <textarea>, <select> or [contenteditable] and does not have a role allowing [aria-readonly]' };
      if (n === 'INPUT' && /^(checkbox|radio|submit|button|file)$/.test(el.type)) return { ya: `Input of type "${el.type}" cannot be filled` };
      if (n === 'INPUT' && el.type === 'number' && accion === 'fill' && args.valor !== '' && isNaN(Number(args.valor))) return { ya: 'Cannot type text into input[type=number]' };
    }
    if (['check', 'uncheck', 'setChecked'].includes(accion) && !(n === 'INPUT' && /^(checkbox|radio)$/.test(el.type))) return { ya: 'Not a checkbox or radio button' };
    if (accion === 'selectOption' && n !== 'SELECT') return { ya: 'Element is not a <select> element' };
    if (['focus', 'blur', 'screenshot', 'press', 'pressSequentially'].includes(accion)) return null;
    if (!T.visible(el)) return { espera: 'element is not visible' };
    if (accion !== 'hover' && T.deshabilitado(el)) return { espera: 'element is not enabled' };
    if (accion === 'selectOption' && !this.opciones(el, args.valor)) return { espera: 'did not find some options' };
    return null;
  }
  opciones(el, v) { if (v === undefined || v === null) return []; const ps = [].concat(v); const r = ps.map((p) => [...el.options].find((o, i) => (typeof p === 'string' ? o.value === p || Localizadores.norma(o.textContent) === p : (p.value === undefined || o.value === p.value) && (p.label === undefined || Localizadores.norma(o.textContent) === p.label) && (p.index === undefined || i === p.index)))); return r.every(Boolean) ? r : null; }
  escribir(el, v) { const V = this.marco.contentWindow; const P = el.nodeName === 'TEXTAREA' ? V.HTMLTextAreaElement : V.HTMLInputElement; el.focus(); Object.getOwnPropertyDescriptor(P.prototype, 'value').set.call(el, v); el.dispatchEvent(new V.Event('input', { bubbles: true })); el.dispatchEvent(new V.Event('change', { bubbles: true })); }
  tecla(el, t) { const V = this.marco.contentWindow; if (t === 'Enter') { if (el.form) { const b = el.form.querySelector('button:not([type=button]),input[type=submit]'); if (b ? !b.disabled : true) b ? b.click() : el.form.requestSubmit(); } else if (el.click) el.click(); } else if (t.length === 1 && 'value' in el) this.escribir(el, el.value + t); else if (t === 'Backspace' && 'value' in el) this.escribir(el, el.value.slice(0, -1)); el.dispatchEvent(new V.KeyboardEvent('keydown', { key: t, bubbles: true })); }
  actuar(accion, el, args) {
    const V = this.marco.contentWindow;
    if (accion === 'click') { el.focus && el.focus(); el.click(); }
    else if (accion === 'dblclick') { el.click(); el.click(); el.dispatchEvent(new V.MouseEvent('dblclick', { bubbles: true })); }
    else if (accion === 'fill') this.escribir(el, args.valor); else if (accion === 'clear') this.escribir(el, '');
    else if (accion === 'pressSequentially') for (const c of args.valor) this.tecla(el, c); else if (accion === 'press') this.tecla(el, args.tecla);
    else if (accion === 'check' && !el.checked) el.click(); else if (accion === 'uncheck' && el.checked) el.click(); else if (accion === 'setChecked' && el.checked !== !!args.valor) el.click();
    else if (accion === 'selectOption') { const o = this.opciones(el, args.valor); for (const x of el.options) x.selected = o.includes(x); el.dispatchEvent(new V.Event('input', { bubbles: true })); el.dispatchEvent(new V.Event('change', { bubbles: true })); return o.map((x) => x.value); }
    else if (accion === 'focus') el.focus(); else if (accion === 'blur') el.blur();
  }

  async leerDato({ que, pasos, texto, args }) {
    const T = Localizadores; let l = this.buscar(pasos);
    if (que === 'count') return l.length;
    if (que === 'allTextContents') return l.map((e) => e.textContent); if (que === 'allInnerTexts') return l.map((e) => T.norma(e.innerText));
    const nombre = 'locator.' + que;
    if (que === 'isVisible' || que === 'isHidden') { if (l.length > 1) throw this.error('Error', `${nombre}: Error: ${this.estricto(l, texto)}`); const v = !!l.length && T.visible(l[0]); return que === 'isVisible' ? v : !v; }
    const fin = this.reloj.ahora + 5000;
    while (!l.length) { if (this.reloj.ahora >= fin) throw this.error('TimeoutError', `${nombre}: Timeout 5000ms exceeded.\nCall log:\n  - waiting for ${texto}`); await this.reloj.esperar(100); l = this.buscar(pasos); }
    if (l.length > 1) throw this.error('Error', `${nombre}: Error: ${this.estricto(l, texto)}`);
    const el = l[0]; await this.destacar(el);
    return { textContent: () => el.textContent, innerText: () => el.innerText, inputValue: () => el.value, getAttribute: () => el.getAttribute(args[0]), isEnabled: () => !T.deshabilitado(el), isDisabled: () => T.deshabilitado(el), isChecked: () => !!el.checked }[que]();
  }

  async esperarQue({ matcher, no, pasos, texto, args, timeout }) {
    const T = Localizadores; const fin = this.reloj.ahora + timeout; const esPagina = !pasos; let veces = 0;
    const titulo = `expect(${esPagina ? 'page' : 'locator'}).${no ? 'not.' : ''}${matcher}(${/^toBe/.test(matcher) ? '' : 'expected'}) failed`;
    const ESTADO = { toBeVisible: ['visible', 'hidden', (e) => T.visible(e)], toBeHidden: ['hidden', 'visible', (e) => !T.visible(e)], toBeEnabled: ['enabled', 'disabled', (e) => !T.deshabilitado(e)], toBeDisabled: ['disabled', 'enabled', (e) => T.deshabilitado(e)], toBeEditable: ['editable', 'readOnly', (e) => !T.deshabilitado(e) && !e.readOnly], toBeChecked: args[0] && args[0].checked === false ? ['unchecked', 'checked', (e) => !e.checked] : ['checked', 'unchecked', (e) => !!e.checked], toBeEmpty: ['empty', 'notEmpty', (e) => ('value' in e && e.nodeName !== 'BUTTON' ? !e.value : !T.norma(e.textContent))], toBeFocused: ['focused', 'inactive', (e) => e.ownerDocument.activeElement === e], toBeAttached: ['attached', 'detached', () => true], toBeInViewport: ['in viewport', 'outside viewport', () => true] };
    const v = (x) => (x instanceof RegExp ? String(x) : typeof x === 'string' ? JSON.stringify(x) : x === undefined ? 'undefined' : JSON.stringify(x));
    const comparar = (real, esp, parcial) => { if (esp instanceof RegExp) return new RegExp(esp.source, esp.flags.replace(/[gy]/g, '')).test(real); const a = T.norma(real); const b = T.norma(esp); const ic = args[1] && args[1].ignoreCase; const [x, y] = ic ? [a.toLowerCase(), b.toLowerCase()] : [a, b]; return parcial ? x.includes(y) : x === y; };
    let vista;
    const mirar = () => {
      if (matcher === 'toHaveTitle') { const r = this.doc.title; return { ok: comparar(r, args[0]), recibido: v(T.norma(r)), nodo: '<html lang="es">…</html>' }; }
      if (matcher === 'toHaveURL') { const e = args[0] instanceof RegExp ? args[0] : this.absoluta(args[0], this.base) || args[0]; return { ok: e instanceof RegExp ? e.test(this.url) : /\*/.test(e) ? NavegadorSimulado.coincide(e, this.url) : e === this.url, recibido: v(this.url), esperado: v(e), nodo: '<html lang="es">…</html>' }; }
      const l = this.buscar(pasos);
      if (matcher === 'toHaveCount') return { ok: l.length === args[0], recibido: String(l.length), nodo: `${l.length} element${l.length === 1 ? '' : 's'}` };
      if (/^to(HaveText|ContainText)$/.test(matcher) && Array.isArray(args[0])) { const t = l.map((e) => T.norma(T.texto(e))); const p = matcher === 'toContainText'; let ok; if (p) { let i = 0; for (const x of t) if (i < args[0].length && comparar(x, args[0][i], true)) i++; ok = i === args[0].length; } else ok = t.length === args[0].length && t.every((x, i) => comparar(x, args[0][i])); return { ok, recibido: v(t), nodo: `${l.length} elements`, el: l[0] }; }
      if (l.length > 1) return { estricto: l };
      const el = l[0];
      if (!el) return { ok: matcher === 'toBeHidden' ? true : no && /^(toBeVisible|toBeAttached|toBeInViewport)$/.test(matcher) ? false : null, falta: true, recibido: matcher === 'toBeHidden' ? 'hidden' : null };
      const nodo = T.resumen(el); const e = ESTADO[matcher];
      if (e) { const ok = e[2](el); return { ok, recibido: ok ? e[0] : e[1], nodo, el }; }
      let r; let ok;
      if (matcher === 'toHaveText' || matcher === 'toContainText') { r = T.norma(T.texto(el)); ok = comparar(r, args[0], matcher === 'toContainText'); }
      else if (matcher === 'toHaveValue') { r = el.value; ok = args[0] instanceof RegExp ? args[0].test(r) : r === args[0]; if (!('value' in el)) return { duro: 'Not an input element' }; }
      else if (matcher === 'toHaveAttribute') { r = el.getAttribute(args[0]); ok = args.length < 2 || args[1] === undefined ? r !== null : args[1] instanceof RegExp ? args[1].test(r || '') : r === args[1]; }
      else if (matcher === 'toHaveClass') { r = el.className; ok = comparar(r, args[0]); } else if (matcher === 'toHaveId') { r = el.id; ok = r === args[0]; }
      else if (matcher === 'toHaveRole') { r = T.rol(el); ok = r === args[0]; } else if (matcher === 'toHaveAccessibleName') { r = T.nombre(el); ok = comparar(r, args[0]); }
      return { ok, recibido: v(r), nodo, el };
    };
    for (;;) {
      try { vista = mirar(); } catch (e) { throw this.error('Error', `${titulo}\n\n${e.message}`); }
      veces++;
      if (vista.ok !== null && !vista.estricto && !vista.duro && vista.ok !== no) { if (vista.el) await this.destacar(vista.el); return; }
      if (vista.estricto || vista.duro || this.terminada || this.reloj.ahora >= fin) break;
      await this.reloj.esperar(Math.min(100, fin - this.reloj.ahora));
    }
    const e = ESTADO[matcher]; const esperado = e ? `${no ? 'not ' : ''}${e[0]}` : `${no ? 'not ' : ''}${matcher === 'toContainText' && !(args[0] instanceof RegExp) && !Array.isArray(args[0]) ? 'substring ' : args[0] instanceof RegExp ? 'pattern: ' : ''}${matcher === 'toHaveAttribute' ? v(args[1]) : vista.esperado || v(args[0])}`;
    const cab = [titulo, '', ...(esPagina ? [] : [`Locator:  ${texto}`]), `Expected${args[0] instanceof RegExp ? ' pattern' : matcher === 'toContainText' && !Array.isArray(args[0]) ? ' substring' : ''}: ${esperado.replace(/^(not )?(substring |pattern: )/, '$1')}`];
    if (vista.recibido && !vista.estricto) cab.push(`Received${args[0] instanceof RegExp || (matcher === 'toContainText' && !Array.isArray(args[0])) ? ' string' : ''}: ${vista.recibido}`);
    if (!vista.estricto && !this.terminada) cab.push(`Timeout:  ${timeout}ms`);
    if (!vista.recibido || vista.estricto) for (const i in cab) cab[i] = cab[i].replace(/^(Locator|Timeout):  /, '$1: ');
    if (vista.falta) cab.push('Error: element(s) not found'); if (vista.estricto) cab.push(`Error: ${this.estricto(vista.estricto, texto)}`); if (vista.duro) cab.push('Error: ' + vista.duro);
    cab.push('', 'Call log:', `  - Expect "${no ? 'not ' : ''}${matcher}"${esPagina ? '' : ' ' + texto} with timeout ${timeout}ms`);
    if (!esPagina) cab.push(`  - waiting for ${texto}`);
    if (vista.nodo) cab.push(`    ${veces} × locator resolved to ${vista.nodo}`, `      - unexpected value ${vista.recibido && vista.recibido[0] === '"' ? vista.recibido : `"${vista.recibido}"`}`);
    if (this.terminada && !vista.estricto) cab.push('  - Test ended.');
    throw this.error('Error', cab.join('\n'));
  }
};
