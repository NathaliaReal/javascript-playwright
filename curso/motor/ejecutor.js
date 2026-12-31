// Une todo: prepara el código, lo corre en un Worker dentro de un iframe aislado
// (sin red, sin acceso a esta página, con límite de tiempo) y recoge resultados.
window.Ejecutor = (function () {
  const LIMITE_SIN_RESPUESTA = 4000; const LIMITE_TOTAL = 120000;

  // import / export -> require / exports, sin mover las líneas.
  function transformar(ruta, codigo) {
    if (/\.json$/.test(ruta)) return codigo;
    let ast;
    try { ast = BabelParser.parse(codigo, { sourceType: 'module', allowReturnOutsideFunction: false, errorRecovery: false }); }
    catch (e) {
      const l = e.loc || { line: 1, column: 0 };
      throw { mensaje: `SyntaxError: ${ruta}: ${e.message}`, archivo: ruta, linea: l.line, columna: l.column + 1, sintaxis: true };
    }
    const cambios = []; let cola = '';
    const lineas = (a, b) => '\n'.repeat((codigo.slice(a, b).match(/\n/g) || []).length);
    const nombre = (n) => (n.name !== undefined ? n.name : n.value);
    const deduce = (d) => (d.type === 'VariableDeclaration' ? d.declarations.flatMap((x) => idents(x.id)) : [d.id.name]);
    const idents = (p) => (p.type === 'Identifier' ? [p.name] : p.type === 'ObjectPattern' ? p.properties.flatMap((x) => idents(x.value || x.argument)) : p.type === 'ArrayPattern' ? p.elements.filter(Boolean).flatMap(idents) : p.type === 'AssignmentPattern' ? idents(p.left) : []);
    let k = 0;
    for (const n of ast.program.body) {
      if (n.type === 'ImportDeclaration') {
        const m = `__m${++k}`; const partes = [];
        const req = `require(${JSON.stringify(n.source.value)})`;
        const nombrados = [];
        for (const s of n.specifiers) {
          if (s.type === 'ImportDefaultSpecifier') partes.push(`const ${s.local.name} = ${m} && ${m}.__esModule ? ${m}.default : ${m};`);
          else if (s.type === 'ImportNamespaceSpecifier') partes.push(`const ${s.local.name} = ${m};`);
          else nombrados.push(nombre(s.imported) === s.local.name ? s.local.name : `${JSON.stringify(nombre(s.imported))}: ${s.local.name}`);
        }
        if (nombrados.length) partes.push(`const { ${nombrados.join(', ')} } = ${m};`);
        cambios.push([n.start, n.end, `const ${m} = ${req}; ${partes.join(' ')}${lineas(n.start, n.end)}`]);
      } else if (n.type === 'ExportNamedDeclaration') {
        if (n.declaration) { cambios.push([n.start, n.declaration.start, lineas(n.start, n.declaration.start)]); for (const x of deduce(n.declaration)) cola += `exports.${x} = ${x};`; }
        else { cambios.push([n.start, n.end, lineas(n.start, n.end)]); for (const s of n.specifiers) cola += `exports[${JSON.stringify(nombre(s.exported))}] = ${s.local.name};`; }
        cola += 'exports.__esModule = true;';
      } else if (n.type === 'ExportDefaultDeclaration') {
        cola += 'exports.__esModule = true;';
        if (/^(Function|Class)Declaration$/.test(n.declaration.type) && n.declaration.id) { cambios.push([n.start, n.declaration.start, lineas(n.start, n.declaration.start)]); cola += `exports.default = ${n.declaration.id.name};`; }
        else cambios.push([n.start, n.declaration.start, 'exports.default = ' + lineas(n.start, n.declaration.start)]);
      }
    }
    let r = codigo;
    for (const [a, b, t] of cambios.reverse()) r = r.slice(0, a) + t + r.slice(b);
    return "'use strict';" + r + '\n;' + cola;
  }

  // ---------- Caja aislada ----------
  let caja = null;
  function abrirCaja() {
    if (caja) return caja;
    const f = document.createElement('iframe');
    f.setAttribute('sandbox', 'allow-scripts'); f.title = 'Zona aislada donde corre tu código'; f.hidden = true; f.setAttribute('aria-hidden', 'true');
    const fuente = `const u=URL.createObjectURL(new Blob([${JSON.stringify('(' + TRABAJADOR.toString().replace(/<\/script/gi, '<\\/script') + ')()')}],{type:'text/javascript'}));const w={};
      onmessage=(e)=>{const d=e.data;if(d.nuevo){const x=new Worker(u);w[d.nuevo]=x;x.postMessage(0,[e.ports[0]])}else if(d.matar&&w[d.matar]){w[d.matar].terminate();delete w[d.matar]}};parent.postMessage({cajaLista:1},'*')`;
    f.srcdoc = `<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval' blob:; worker-src blob:; connect-src 'none'"><script>${fuente.replace(/<\/script/gi, '<\\/script')}</script>`;
    caja = new Promise((si) => { const oye = (e) => { if (e.source === f.contentWindow && e.data && e.data.cajaLista) { removeEventListener('message', oye); si(f); } }; addEventListener('message', oye); });
    document.body.appendChild(f);
    return caja;
  }
  let consecutivo = 0;

  let marcoOculto = null;
  async function marcoFuera() {
    if (!marcoOculto) { marcoOculto = document.createElement('iframe'); marcoOculto.title = 'Pantalla de calificación'; marcoOculto.setAttribute('aria-hidden', 'true'); marcoOculto.tabIndex = -1; marcoOculto.style.cssText = 'position:fixed;left:-3000px;top:0;width:900px;height:1200px;border:0'; document.body.appendChild(marcoOculto); await new Promise((r) => setTimeout(r, 50)); } // algunos navegadores cargan el marco vacío un instante después
    return marcoOculto;
  }

  /* op: { archivos, principales, entorno, reglas, respuesta, dom, marco, ritmo, pausaVisual, alPaso, solo, invertir, reintentos, exportar, cancelar } */
  async function ejecutar(op) {
    const pasos = []; const consola = []; const listos = {}; let exportado;
    const salida = (x) => ({ pruebas: [], error: null, pasos, consola, exportado, ...x });
    try { for (const [r, c] of Object.entries(op.archivos)) listos[r] = transformar(r, c); } catch (e) { if (e.mensaje) return salida({ error: e }); throw e; }
    const f = await abrirCaja(); const marco = op.marco || await marcoFuera();
    const id = ++consecutivo; const canal = new MessageChannel(); const p = canal.port1;
    const reloj = new Reloj(op.ritmo || 0);
    const entorno = { TOKEN_COMERCIO: 'token-simulado-' + 731, BASE_URL: 'http://localhost:3123', ...(op.entorno || {}) };
    const servicio = crearServicio({ token: entorno.TOKEN_COMERCIO, reglas: op.reglas, respuesta: op.respuesta, ahora: () => 1893456000000 + reloj.ahora });
    let interrumpir = []; let limitePrueba = 0; let inicioPrueba = 0; let nPrueba = 0; let reportarFallo;
    const mandar = (m) => { reloj.ocupado++; vigilar(); p.postMessage({ ...m, ahora: reloj.ahora }); };
    const nav = new NavegadorSimulado({ marco, reloj, servicio, dom: op.dom, pausaVisual: op.pausaVisual, alRuta: (r) => mandar({ t: 'ruta', ...r }), alRespuesta: (r) => mandar({ t: 'respuesta', r }), alCambiarUrl: (url) => { mandar({ t: 'url', url }); if (op.alUrl) op.alUrl(url); } });
    nav.token = entorno.TOKEN_COMERCIO;
    const avisar = (x) => { if (op.alPaso) op.alPaso(x); };
    const anotar = (x) => { pasos.push(x); avisar(x); };
    const esperasResp = new Map(); const enCurso = new Set();

    const OPS = {
      dormir: ({ ms }) => reloj.esperar(ms), pausa: ({ ms }) => reloj.esperar(ms), titulo: () => nav.doc.title, contenido: () => nav.doc.documentElement.outerHTML, captura: () => {}, estadoCarga: ({ estado }) => reloj.esperar(estado === 'networkidle' ? 500 : 0),
      async goto({ url, base }) {
        const u = nav.absoluta(url, base);
        if (!u) throw nav.error('Error', `page.goto: Protocol error (Page.navigate): Cannot navigate to invalid URL\nCall log:\n  - navigating to "${url}", waiting until "load"`);
        await reloj.esperar(100);
        if (new URL(u).origin !== nav.base) throw nav.error('Error', `page.goto: net::${/localhost|127\.0/.test(u) ? 'ERR_CONNECTION_REFUSED' : 'ERR_NAME_NOT_RESOLVED'} at ${u}\nCall log:\n  - navigating to "${u}", waiting until "load"`);
        nav.cargar(u); return { status: 200, url: u, texto: '', encabezados: { 'content-type': 'text/html' } };
      },
      async reload() { await reloj.esperar(100); nav.cargar(nav.url, false); }, async goBack() { await reloj.esperar(100); const u = nav.historia.pop(); if (u) nav.cargar(u, false); },
      async esperarUrl({ url, base, timeout }) { const fin = reloj.ahora + timeout; while (!NavegadorSimulado.coincide(url, nav.url, base)) { if (reloj.ahora >= fin) throw nav.error('TimeoutError', `page.waitForURL: Timeout ${timeout}ms exceeded.\n=========================== logs ===========================\nwaiting for navigation to "${url}" until "load"`); await reloj.esperar(100); } },
      accion: (a) => nav.accion(a), leer: (a) => nav.leerDato(a), esperar: (a) => nav.esperarQue(a), teclado: ({ tecla }) => nav.tecla(nav.doc.activeElement || nav.doc.body, tecla),
      ruta: ({ id: i, patron, base }) => { nav.rutas.push({ id: i, patron, base }); }, quitarRuta: ({ id: i }) => { nav.rutas = nav.rutas.filter((r) => r.id !== i); },
      resolverRuta: ({ n, accion, datos }) => { const si = nav.enRuta.get(n); nav.enRuta.delete(n); if (si) si({ accion, datos }); }, servicio: ({ pet }) => { const e = reloj.esperar(0); return Promise.race([nav.servicioReal(pet), new Promise(() => {})]).then((r) => e.then(() => r)); },
      esperarRespuesta: ({ id: i, timeout, filtro }) => new Promise((si, no) => { const fin = reloj.ahora + timeout; esperasResp.set(i, si); (async () => { while (esperasResp.has(i)) { if (reloj.ahora >= fin) { esperasResp.delete(i); return no(nav.error('TimeoutError', `page.waitForResponse: Timeout ${timeout}ms exceeded while waiting for event "response"\n=========================== logs ===========================\nwaiting for response ${filtro}`)); } await reloj.esperar(100); } })(); }),
      soltarRespuesta: ({ id: i }) => { const si = esperasResp.get(i); esperasResp.delete(i); if (si) si(); },
      async request({ metodo, nombre, url, params, encabezados, cuerpo, timeout, base }) {
        let u; try { u = new URL(url, base || undefined); } catch { throw nav.error('TypeError', `apiRequestContext.${nombre}: Invalid URL`); }
        for (const [k, v] of Object.entries(params || {})) u.searchParams.set(k, v);
        if (u.origin !== nav.base) throw nav.error('Error', `apiRequestContext.${nombre}: ${/localhost|127\.0/.test(u.href) ? `connect ECONNREFUSED 127.0.0.1:${u.port || 80}` : `getaddrinfo ENOTFOUND ${u.hostname}`}\nCall log:\n  - → ${metodo} ${u.href}`);
        const r = servicio.atender({ metodo, url: u.pathname + u.search, encabezados: encabezados || {}, cuerpo }); const lim = timeout || 30000;
        if (r.demora > lim) { await reloj.esperar(lim); throw nav.error('TimeoutError', `apiRequestContext.${nombre}: Timeout ${lim}ms exceeded.\nCall log:\n  - → ${metodo} ${u.href}`); }
        await reloj.esperar(r.demora); return { status: r.status, url: u.href, texto: r.texto !== undefined ? r.texto : JSON.stringify(r.cuerpo), encabezados: r.encabezados };
      },
      async finPrueba() {
        limitePrueba = 0; nav.terminada = true;
        // Lo que quedó sin await: Playwright le da una última mirada y lo corta.
        const cola = [...enCurso]; interrumpir = [];
        for (const x of cola) if (!/^(accion|esperar)$/.test(x.op)) x.cortar(x.op === 'request' ? nav.error('Error', `apiRequestContext.${x.args.nombre}: Request context disposed.`) : /^(dormir|esperarRespuesta|servicio|resolverRuta)$/.test(x.op) ? nav.error('Error', 'Test ended.', { interrumpida: true }) : nav.error('Error', `page.${x.op}: Test ended.`));
        await Promise.all(cola.map((x) => x.promesa)); esperasResp.clear();
      },
    };
    const TEXTO = { goto: (a) => `page.goto('${a.url}')`, reload: () => 'page.reload()', accion: (a) => `${a.texto}.${a.accion}(${a.args.valor !== undefined ? JSON.stringify(a.args.valor) : a.args.tecla || ''})`, esperar: (a) => `expect(${a.texto}).${a.no ? 'not.' : ''}${a.matcher}(${a.args.filter((x) => typeof x !== 'object' || x instanceof RegExp || Array.isArray(x)).map((x) => (x instanceof RegExp ? String(x) : JSON.stringify(x))).join(', ')})`, request: (a) => `request.${a.nombre}('${a.url}')`, pausa: (a) => `page.waitForTimeout(${a.ms})`, ruta: (a) => `page.route('${a.patron}')`, leer: (a) => `${a.texto}.${a.que}()`, esperarUrl: (a) => `page.waitForURL('${a.url}')` };

    async function atender(m) {
      const paso = TEXTO[m.op] && { texto: TEXTO[m.op](m.args), linea: m.linea, archivo: m.archivo, prueba: m.prueba, estado: 'corre', desde: reloj.ahora };
      if (paso) anotar(paso);
      const cortable = limitePrueba && m.op !== 'finPrueba'; let cortado = false; let listo;
      let corte = null; let ficha;
      if (cortable) { ficha = { op: m.op, args: m.args, promesa: new Promise((si) => { listo = si; }) }; corte = new Promise((_, no) => { ficha.cortar = (motivo) => { cortado = true; no(motivo); }; }); corte.catch(() => {}); interrumpir.push(ficha.cortar); enCurso.add(ficha); }
      try {
        if (paso && op.pausaVisual && /goto|request|pausa/.test(m.op)) await new Promise((r) => setTimeout(r, op.pausaVisual / 2));
        const t = OPS[m.op](m.args); const valor = await (corte ? Promise.race([t, corte]) : t);
        if (paso) { paso.estado = 'bien'; paso.duracion = reloj.ahora - paso.desde; if (valor && valor.status) paso.nota = String(valor.status); avisar(paso); }
        mandar({ t: 'listo', id: m.id, valor });
      } catch (e) {
        if (paso) { paso.estado = cortado && e.interrumpida ? 'suelto' : 'mal'; paso.duracion = reloj.ahora - paso.desde; avisar(paso); }
        if (!e.nombre) console.error(e);
        mandar({ t: 'listo', id: m.id, error: { nombre: e.nombre || 'Error', mensaje: e.message, interrumpida: e.interrumpida, sinPrefijo: e.sinPrefijo } });
      } finally { if (ficha) { enCurso.delete(ficha); interrumpir = interrumpir.filter((x) => x !== ficha.cortar); listo(); } }
    }
    // Límite de cada prueba (30 s virtuales), igual que en Playwright.
    function armarLimite(ms) {
      limitePrueba = ms; const n = nPrueba;
      reloj.poner(() => { if (n !== nPrueba || !limitePrueba) return; const l = interrumpir; interrumpir = []; limitePrueba = 0; for (const x of l) x(nav.error('Error', `Test timeout of ${ms}ms exceeded.`, { sinPrefijo: true })); }, ms);
    }

    let guardia = null; let total = null; let terminar;
    function vigilar() { clearTimeout(guardia); guardia = setTimeout(() => { if (reloj.ocupado > 0) terminar(salida({ error: { mensaje: `Error: la ejecución se detuvo: tu código pasó ${LIMITE_SIN_RESPUESTA / 1000} segundos sin responder.`, limite: true } })); }, LIMITE_SIN_RESPUESTA); }
    const fin = new Promise((si) => { terminar = si; });
    const resultados = [];
    p.onmessage = (ev) => {
      const m = ev.data;
      if (m.t === 'quieto') { reloj.ocupado = Math.max(0, reloj.ocupado - 1); if (!reloj.ocupado) clearTimeout(guardia); reloj.andar(); }
      else if (m.t === 'op') atender(m);
      else if (m.t === 'vivo') mandar({ t: 'correr', archivos: listos, principales: op.principales || Object.keys(listos).filter((r) => /\.spec\.js$/.test(r)), entorno, solo: op.solo, invertir: op.invertir, grep: op.grep, reintentos: op.reintentos, exportar: op.exportar, sinPruebas: op.sinPruebas });
      else if (m.t === 'comienza') { avisar({ comienza: m.r }); }
      else if (m.t === 'inicio') { nPrueba++; inicioPrueba = reloj.ahora; nav.nueva(); if (op.alUrl) op.alUrl('about:blank'); armarLimite(m.limite); }
      else if (m.t === 'paso') anotar({ texto: 'paso: ' + m.texto, prueba: m.prueba, estado: 'bien' });
      else if (m.t === 'verificacion') anotar({ texto: m.nombre, linea: m.linea, archivo: m.archivo, prueba: m.prueba, estado: m.ok ? 'bien' : 'mal' });
      else if (m.t === 'consola') { consola.push(m.texto); avisar({ consola: m.texto }); }
      else if (m.t === 'exportado') exportado = m.valor;
      else if (m.t === 'resultado') { m.r.duracion = reloj.ahora - inicioPrueba; resultados.push(m.r); avisar({ resultado: m.r }); }
      else if (m.t === 'fin') terminar(salida({ pruebas: m.pruebas, error: m.error || null }));
    };
    total = setTimeout(() => terminar(salida({ pruebas: resultados, error: { mensaje: 'Error: la ejecución superó el límite total de 2 minutos y se detuvo.', limite: true } })), LIMITE_TOTAL);
    if (op.cancelar) op.cancelar.fn = () => terminar(salida({ pruebas: resultados, error: { mensaje: 'Ejecución detenida.', cancelada: true } }));
    reloj.ocupado = 1; vigilar(); reloj.ocupado = 0;
    f.contentWindow.postMessage({ nuevo: id }, '*', [canal.port2]);
    const r = await fin;
    clearTimeout(guardia); clearTimeout(total); reloj.detener(); f.contentWindow.postMessage({ matar: id }, '*'); p.close();
    r.pasoTodo = !r.error && r.pruebas.length > 0 && r.pruebas.every((x) => x.estado !== 'fallo') && r.pruebas.some((x) => x.estado === 'paso');
    return r;
  }
  return { ejecutar, transformar };
})();
