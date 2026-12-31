// Piezas interactivas especiales: probador de localizadores.
window.Piezas = (function () {
  const esc = Resaltar.esc;
  // Convierte page.getByRole('button', { name: 'Pagar' }).first() en pasos, sin ejecutar código.
  function leerLocalizador(texto) {
    let t = texto.trim().replace(/;$/, '').replace(/^await\s+/, '').replace(/^page\./, ''); if (!t) throw new Error('Escribe un localizador.');
    let ast; try { ast = BabelParser.parseExpression ? BabelParser.parseExpression('page.' + t) : BabelParser.parse('page.' + t, { sourceType: 'module' }).program.body[0].expression; } catch (e) { throw new Error('SyntaxError: ' + e.message); }
    const valor = (n) => { if (/^(String|Numeric|Boolean)Literal$/.test(n.type)) return n.value; if (n.type === 'RegExpLiteral') return new RegExp(n.pattern, n.flags); if (n.type === 'TemplateLiteral' && !n.expressions.length) return n.quasis[0].value.cooked; if (n.type === 'UnaryExpression' && n.operator === '-') return -valor(n.argument); if (n.type === 'ObjectExpression') return Object.fromEntries(n.properties.map((p) => [p.key.name || p.key.value, valor(p.value)])); if (n.type === 'CallExpression') return { pasos: pasos(n) }; throw new Error('Aquí solo van textos, números y opciones, sin variables.'); };
    const simple = { getByText: 'texto', getByLabel: 'etiqueta', getByPlaceholder: 'placeholder', getByAltText: 'alt', getByTitle: 'title', getByTestId: 'testid' };
    function pasos(n) {
      if (n.type === 'Identifier' && n.name === 'page') return []; if (n.type !== 'CallExpression') throw new Error(n.type === 'MemberExpression' ? 'Faltan los paréntesis al final.' : 'Eso no es un localizador.'); if (n.callee.type !== 'MemberExpression') throw new Error('Empieza por page.');
      const antes = pasos(n.callee.object); const f = n.callee.property.name; const a = n.arguments.map(valor); const o = a[1] || {}; let p;
      if (simple[f]) p = { t: simple[f], v: a[0], exact: !!o.exact }; else if (f === 'getByRole') p = { t: 'rol', rol: a[0], o }; else if (f === 'locator') p = { t: 'css', sel: a[0] }; else if (f === 'first') p = { t: 'nth', n: 0 }; else if (f === 'last') p = { t: 'nth', n: -1 }; else if (f === 'nth') p = { t: 'nth', n: a[0] };
      else if (f === 'filter') { const x = a[0] || {}; p = { t: 'filtro', ...x, has: x.has && x.has.pasos, hasNot: x.hasNot && x.hasNot.pasos }; } else if (/^(click|fill|check|press|hover|selectOption)$/.test(f)) throw new Error(`Solo el localizador, sin la acción .${f}().`); else throw new TypeError(`page.${f} is not a function`);
      if (p.t !== 'filtro' && p.t !== 'nth' && a[0] === undefined) throw new Error(`A ${f} le falta el texto que debe buscar.`); return [...antes, p];
    }
    return pasos(ast);
  }
  function abrirPagina(marco, ruta) { const d = marco.contentDocument; d.open(); d.write('<!doctype html><html lang="es"><head></head><body></body></html>'); d.close(); const s = crearServicio({ token: 'x' }); montarPantalla({ doc: d, ruta, navegar: () => {}, pedir: async (m, u, c) => { const r = s.atender({ metodo: m, url: u, encabezados: { authorization: 'Bearer x' }, cuerpo: c }); return { status: r.status, cuerpo: r.cuerpo }; } }); const e = d.createElement('style'); e.textContent = '[data-hallado]{outline:3px solid #e3087e!important;outline-offset:2px;background-color:#ffe3f2!important;color:#1d1f27!important}'; d.head.append(e); return d; }
  function resaltar(d, l) { d.querySelectorAll('[data-hallado]').forEach((x) => x.removeAttribute('data-hallado')); l.forEach((x) => x.setAttribute('data-hallado', '')); if (l[0]) l[0].scrollIntoView({ block: 'center' }); }
  const marcoHtml = '<figure class="pantalla"><figcaption><span class="chip">Pantalla simulada</span> <span class="url">http://localhost:3123/vitrina</span></figcaption><iframe title="Vitrina de localizadores"></iframe></figure>';

  function probador(el) {
    el.className = 'probador'; const ej = ["getByRole('button', { name: 'Cerrar turno' })", "getByLabel('Correo para el comprobante')", "getByPlaceholder('Buscar convenio')", "getByText('Turno de la mañana')", "getByAltText('Fachada de la tienda')", "getByTitle('Limpiar búsqueda')", "getByTestId('total-turno')", "locator('ul.tarjetas > li')", "getByRole('listitem').filter({ hasText: 'Energía' }).getByRole('button', { name: 'Pagar' })", "getByRole('button', { name: 'Pagar' })"];
    el.innerHTML = `<p><strong>Pruébalo aquí.</strong> Toca un localizador o escribe el tuyo: la pantalla resalta lo que encuentra.</p><div class="opciones-loc">${ej.map((x) => `<button type="button" class="chico"><code>${esc(x)}</code></button>`).join('')}</div><label>Tu localizador <span class="prefijo"><code>page.</code><input type="text" spellcheck="false" autocapitalize="off" value="${esc(ej[0]).replace(/"/g, '&quot;')}"></span></label><p class="cuenta" aria-live="polite"></p>${marcoHtml}`;
    const marco = el.querySelector('iframe'); const inp = el.querySelector('input'); const cuenta = el.querySelector('.cuenta'); let d;
    const ver = () => { if (!d) return; try { const l = Localizadores.buscar([d], leerLocalizador(inp.value), d); resaltar(d, l); cuenta.innerHTML = l.length === 1 ? '<span class="bien">✓ Encuentra 1 elemento.</span> Así lo quiere Playwright.' : l.length ? `<span class="aviso-t">⚠ Encuentra ${l.length} elementos.</span> Un clic fallaría con <em>strict mode violation</em>.` : '<span class="mal">✗ No encuentra nada.</span>'; } catch (e) { resaltar(d, []); cuenta.innerHTML = `<span class="mal">✗ ${esc(e.message)}</span>`; } };
    el.querySelectorAll('.opciones-loc button').forEach((b) => b.addEventListener('click', () => { inp.value = b.textContent; ver(); })); inp.addEventListener('input', ver); setTimeout(() => { d = abrirPagina(marco, '/vitrina'); ver(); }, 60);
  }

  // Ejercicio donde se escoge o escribe un localizador para cada objetivo.
  function objetivos(el, ej, alResolver, alFallar, previo) {
    let i = 0; const resp = previo || []; el.innerHTML = `${marcoHtml}<div class="objetivo" aria-live="polite"></div>`; const marco = el.querySelector('iframe'); const caja = el.querySelector('.objetivo'); let d;
    function pintar() {
      const o = ej.objetivos[i]; if (!o) { caja.innerHTML = '<p class="titular bien"><span aria-hidden="true">✓</span> Completaste los objetivos.</p>'; return alResolver(resp); }
      caja.innerHTML = `<p><strong>${i + 1} de ${ej.objetivos.length}.</strong> ${Corredor.enLinea(o.pide)}</p><div class="opciones-loc">${o.opciones.map((x) => `<button type="button"><code>${esc(x)}</code></button>`).join('')}</div><label>O escríbelo tú <span class="prefijo"><code>page.</code><input type="text" spellcheck="false" autocapitalize="off"></span></label> <button type="button" class="principal" data-probar>Probar</button><p class="cuenta" aria-live="polite"></p>`;
      const inp = caja.querySelector('input'); const cuenta = caja.querySelector('.cuenta');
      const probar = (t) => {
        const r = verificarObjetivo(d, o, t); resaltar(d, r.hallados);
        cuenta.innerHTML = `<span class="${r.ok ? 'bien' : 'mal'}">${r.ok ? '✓' : '✗'} ${Corredor.enLinea(r.mensaje)}</span>`;
        if (r.ok) { resp[i] = t; i++; const b = document.createElement('button'); b.type = 'button'; b.className = 'principal'; b.textContent = i < ej.objetivos.length ? 'Siguiente' : 'Terminar'; b.onclick = pintar; cuenta.append(' ', b); b.focus(); } else alFallar();
      };
      caja.querySelectorAll('.opciones-loc button').forEach((b) => b.addEventListener('click', () => probar(b.textContent))); caja.querySelector('[data-probar]').onclick = () => probar(inp.value); inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') probar(inp.value); });
    }
    setTimeout(() => { d = abrirPagina(marco, '/vitrina'); pintar(); }, 60);
  }
  function verificarObjetivo(d, o, t) {
    let l; try { l = Localizadores.buscar([d], leerLocalizador(t), d); } catch (e) { return { ok: false, hallados: [], mensaje: e.message }; }
    const meta = Localizadores.buscar([d], leerLocalizador(o.meta), d);
    if (!l.length) return { ok: false, hallados: l, mensaje: 'No encuentra nada en esta pantalla.' };
    if (l.length > meta.length) return { ok: false, hallados: l, mensaje: `Encuentra ${l.length} elementos y se necesita${meta.length > 1 ? 'n ' + meta.length : ' uno solo'}.` };
    if (l.length !== meta.length || l.some((x, k) => x !== meta[k])) return { ok: false, hallados: l, mensaje: 'Encuentra algo, pero no es lo que se pide.' };
    for (const [re, msj] of o.fragil || []) if (new RegExp(re).test(t)) return { ok: false, hallados: l, mensaje: msj };
    return { ok: true, hallados: l, mensaje: o.bien };
  }
  return { leerLocalizador, probador, objetivos, verificarObjetivo, abrirPagina };
})();
