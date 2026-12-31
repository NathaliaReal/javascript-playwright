// Califica un ejercicio: la prueba debe pasar contra el servicio correcto y
// fallar contra versiones con defectos. Así se acepta cualquier solución válida.
window.Calificador = (function () {
  // Ayudas para fabricar versiones con defectos.
  const M = {
    respuesta: (nombre, ruta, fn) => ({ nombre, respuesta: (r, p, e) => (p.ruta === ruta ? fn(r, p, e) || r : r) }),
    status: (nombre, ruta, status, si) => ({ nombre, respuesta: (r, p) => (p.ruta === ruta && (!si || si(p, r)) ? { ...r, status } : r) }),
    cuerpo: (nombre, ruta, fn) => ({ nombre, respuesta: (r, p, e) => { if (p.ruta !== ruta) return r; const c = JSON.parse(JSON.stringify(r.cuerpo)); const n = fn(c, p, r, e); return { ...r, cuerpo: n === undefined ? c : n }; } }),
    regla: (nombre, reglas) => ({ nombre, reglas }),
    pantalla: (nombre, dom) => ({ nombre, dom }),
    // Cambia un texto de la pantalla cada vez que aparece.
    texto: (nombre, sel, de, a) => ({ nombre, dom: (d) => d.querySelectorAll(sel).forEach((x) => { if (x.textContent.trim() === de) x.textContent = a; }) }),
    titulo: (nombre, ruta, titulo) => ({ nombre, dom: (d, r) => { if (r === ruta && d.title !== titulo) d.title = titulo; } }),
    quitar: (nombre, sel) => ({ nombre, dom: (d) => d.querySelectorAll(sel).forEach((x) => x.remove()) }),
  };

  // ---------- Terminal: interpreta comandos en vez de comparar textos ----------
  function partir(l) { return (l.match(/"[^"]*"|'[^']*'|[^\s"']+(?:"[^"]*"|'[^']*')?/g) || []).map((x) => x.replace(/["']/g, '')); }
  const EJEMPLO = [
    { archivo: 'tests/api/recaudos.spec.js', linea: 5, titulo: 'consulta un recaudo pendiente', etiquetas: ['@humo'] },
    { archivo: 'tests/api/recaudos.spec.js', linea: 12, titulo: 'responde 404 si la referencia no existe', etiquetas: [] },
    { archivo: 'tests/api/recargas.spec.js', linea: 6, titulo: 'rechaza una recarga duplicada', etiquetas: ['@regresion'] },
    { archivo: 'tests/pantalla/pago.spec.js', linea: 8, titulo: 'paga un recaudo pendiente', etiquetas: ['@humo'] },
    { archivo: 'tests/pantalla/pago.spec.js', linea: 21, titulo: 'cancela el pago antes de confirmar', etiquetas: ['@regresion'] },
  ];
  function playwright(l) {
    let p = partir(l); if (p[0] === 'npx') { p = p.slice(1); if (p[0] === '--no-install') p = p.slice(1); } else if (p[0] === 'npm' && p[1] === 'exec') { p = p.slice(2); if (p[0] === '--') p = p.slice(1); } else return { error: 'Empieza con `npx`: así se usa el Playwright instalado en el proyecto.' };
    if (p[0] !== 'playwright') return { error: 'Después de `npx` va `playwright`.' };
    const orden = p[1]; const r = { orden, filtros: [], op: {} };
    const conValor = { '-g': 'grep', '--grep': 'grep', '-G': 'grepInvert', '--grep-invert': 'grepInvert', '--project': 'project', '--reporter': 'reporter', '--workers': 'workers', '-j': 'workers', '--retries': 'retries', '--trace': 'trace', '--timeout': 'timeout', '--repeat-each': 'repeatEach', '--max-failures': 'maxFailures', '-c': 'config', '--config': 'config', '-o': 'output', '--output': 'output', '--target': 'target', '--shard': 'shard' };
    const sin = { '--headed': 'headed', '--ui': 'ui', '--debug': 'debug', '--list': 'list', '--last-failed': 'lastFailed', '-x': 'x', '--with-deps': 'withDeps', '--forbid-only': 'forbidOnly', '--dry-run': 'dryRun' };
    for (let i = 2; i < p.length; i++) {
      const [k, ...v] = p[i].split('='); if (k in conValor) { r.op[conValor[k]] = v.length ? v.join('=') : p[++i]; if (r.op[conValor[k]] === undefined) return { ...r, error: `A la opción \`${k}\` le falta su valor.` }; } else if (k in sin) r.op[sin[k]] = true;
      else if (k[0] === '-') return { ...r, error: `error: unknown option '${k}'` }; else r.filtros.push(p[i]);
    }
    if (orden === 'test') {
      r.pruebas = EJEMPLO.filter((t) => { const f = r.filtros; const okF = !f.length || f.some((x) => { const m = /^(.*?)(?::(\d+))?(?::\d+)?$/.exec(x); return new RegExp(m[1].replace(/\\/g, '/').replace(/\./g, '\\.')).test('/proyecto/' + t.archivo) && (!m[2] || +m[2] === t.linea); }); const s = `chromium ${t.archivo} ${t.titulo} ${t.etiquetas.join(' ')}`; return okF && (!r.op.grep || new RegExp(r.op.grep).test(s)) && (!r.op.grepInvert || !new RegExp(r.op.grepInvert).test(s)); });
    }
    return r;
  }
  function git(lineas) {
    const e = { rama: 'main', ramas: ['main'], preparados: [], confirmados: {}, subidas: [], error: null, principalTocada: false, cambios: [...(git.cambios || ['tests/reverso.spec.js', '.env'])], ignorados: ['node_modules'] };
    for (const l of lineas) {
      const p = partir(l); if (p[0] !== 'git') { e.error = `\`${l}\`: aquí se esperan comandos de git.`; return e; } const a = p.slice(1);
      if (a[0] === 'switch' || a[0] === 'checkout') { const crear = ['-c', '-b', '--create'].includes(a[1]); const n = crear ? a[2] : a[1]; if (!n) { e.error = `A \`${l}\` le falta el nombre de la rama.`; return e; } if (crear) { if (e.ramas.includes(n)) { e.error = `fatal: a branch named '${n}' already exists`; return e; } e.ramas.push(n); } else if (!e.ramas.includes(n)) { e.error = `fatal: invalid reference: ${n}`; return e; } e.rama = n; }
      else if (a[0] === 'branch') { if (a[1] && a[1][0] !== '-') e.ramas.push(a[1]); }
      else if (a[0] === 'add') { const f = a.slice(1); if (!f.length) { e.error = 'Nothing specified, nothing added.'; return e; } for (const x of f) { if (['.', '-A', '--all'].includes(x)) e.preparados.push(...e.cambios); else { const h = e.cambios.filter((c) => c === x || c.startsWith(x.replace(/\/?$/, '/'))); if (!h.length) { e.error = `fatal: pathspec '${x}' did not match any files`; return e; } e.preparados.push(...h); } } }
      else if (a[0] === 'commit') { const i = a.findIndex((x) => /^-a?m$|^--message/.test(x)); if (i < 0) { e.error = 'Falta el mensaje: usa `-m "mensaje"`.'; return e; } const msj = a[i].includes('=') ? a[i].split('=')[1] : a[i + 1]; if (!msj) { e.error = 'error: switch `m\' requires a value'; return e; } if (a[i] === '-am') e.preparados.push(...e.cambios.filter((c) => c !== 'tests/reverso.spec.js' && c !== '.env')); if (!e.preparados.length) { e.error = 'nothing added to commit but untracked files present (use "git add" to track)'; return e; } (e.confirmados[e.rama] = e.confirmados[e.rama] || []).push({ archivos: [...new Set(e.preparados)], mensaje: msj }); e.preparados = []; if (e.rama === 'main') e.principalTocada = true; }
      else if (a[0] === 'push') { const r = a.filter((x) => x[0] !== '-').slice(1); const conU = a.some((x) => x === '-u' || x === '--set-upstream'); if (!r.length && !conU) { e.error = `fatal: The current branch ${e.rama} has no upstream branch.`; return e; } const n = r[1] === 'HEAD' ? e.rama : r[1]; if (r[0] !== 'origin') { e.error = `fatal: '${r[0]}' does not appear to be a git repository`; return e; } if (n && !e.ramas.includes(n)) { e.error = `error: src refspec ${n} does not match any`; return e; } if (!n) { e.error = 'Dile a git qué rama subir después de `origin`.'; return e; } e.subidas.push(n); }
      else if (!['status', 'diff', 'log', 'pull', 'fetch', 'init', 'clone', 'restore'].includes(a[0])) { e.error = `git: '${a[0]}' is not a git command. See 'git --help'.`; return e; }
    }
    return e;
  }
  const A = { partir, equipo, playwright, git, EJEMPLO, lineas: (t) => t.split('\n').map((x) => x.replace(/^\s*(\$|>)\s+/, '').trim()).filter((x) => x && !x.startsWith('#')), mismas: (r, lineas) => r.pruebas && r.pruebas.length === lineas.length && r.pruebas.every((t) => lineas.includes(EJEMPLO.indexOf(t))) };

  // Un computador de mentira: sabe en qué carpeta estás y qué has instalado.
  function equipo(lineas, inicio, proyecto) {
    const e = { carpeta: inicio, carpetas: new Set([inicio, proyecto].filter(Boolean)), paquetes: false, exacto: false, navegador: false, corrio: false, creado: false, versiones: [], error: null };
    const unir = (b, d) => { d = d.replace(/\\/g, '/').replace(/\/+$/, ''); if (d === '' || d === '~') return '~'; const p = /^(~|\/)/.test(d) ? [] : b.split('/'); for (const x of d.split('/')) { if (x === '..') p.pop(); else if (x !== '.') p.push(x); } return p.join('/'); };
    for (const l of lineas.flatMap((x) => x.split(/\s*&&\s*/))) {
      const p = partir(l); const mal = (t) => { e.error = `\`${l}\`: ${t}`; return e; };
      if (p[0] === 'cd') { const d = unir(e.carpeta, p.slice(1).join(' ')); if (![...e.carpetas].some((c) => c === d || c.startsWith(d + '/'))) return mal('no existe esa carpeta desde donde estás. Con `pwd` ves dónde te encuentras.'); e.carpeta = d; }
      else if (p[0] === 'mkdir') { if (!p[1]) return mal('falta el nombre de la carpeta.'); e.carpetas.add(unir(e.carpeta, p[p.length - 1])); }
      else if (['pwd', 'ls', 'dir', 'code', 'clear'].includes(p[0])) continue;
      else if (p[0] === 'node' && /^(-v|--version)$/.test(p[1])) e.versiones.push('node'); else if (p[0] === 'npm' && /^(-v|--version|version)$/.test(p[1] || '')) e.versiones.push('npm');
      else if (p[0] === 'npm' && (p[1] === 'init' || p[1] === 'create') && /^playwright(@|$)/.test(p[2] || '')) { const d = p.slice(3).find((x) => x[0] !== '-'); if (d && d !== '.') { e.carpetas.add(unir(e.carpeta, d)); e.creadoEn = unir(e.carpeta, d); } else e.creadoEn = e.carpeta; e.creado = e.paquetes = e.navegador = true; proyecto = e.creadoEn; }
      else if (p[0] === 'npm' && p[1] === 'init') { proyecto = e.carpeta; e.creadoEn = e.carpeta; }
      else if (p[0] === 'npm' && /^(install|i|ci|add)$/.test(p[1] || '')) { if (p.includes('-g') || p.includes('--global')) return mal('instala en todo el computador, no en el proyecto. Cada proyecto debe traer su propia versión.'); if (e.carpeta !== proyecto) return mal('aquí no hay `package.json`: primero entra a la carpeta del proyecto.'); const q = p.slice(2).filter((x) => x[0] !== '-'); if (q.length && !q.every((x) => /^@playwright\/test(@[\w.]+)?$/.test(x))) return mal('ese no es el paquete de pruebas. Se llama `@playwright/test`.'); if (e.creadoEn === proyecto && !e.creado && !q.length) return mal('el proyecto nuevo todavía no tiene Playwright: hay que nombrarlo.'); e.paquetes = true; if (e.creadoEn && !e.creado) e.creado = true; e.exacto = p[1] === 'ci'; e.instalo = p[1]; e.conVersion = q.some((x) => /.@/.test(x.slice(1))); }
      else if (p[0] === 'npx') { const r = playwright(l); if (p[1] === 'playwright' && p[2] === 'install') { if (e.carpeta !== proyecto) return mal('hazlo dentro del proyecto, para descargar el navegador de su versión.'); if (!e.paquetes) return mal('primero instala los paquetes con `npm install`.'); e.navegador = true; e.navegadores = r.filtros || []; } else if (p[1] === 'playwright' && /^(--version|-V)$/.test(p[2] || '')) e.versiones.push('playwright'); else if (r.error) return mal(r.error); else if (r.orden === 'test') { if (e.carpeta !== proyecto) return mal('desde aquí Playwright no encuentra el proyecto.'); if (!e.paquetes) return mal('todavía no están instalados los paquetes.'); if (!e.navegador) return mal('todavía no está instalado el navegador: `Executable doesn\'t exist`.'); e.corrio = true; e.ultimo = r; } }
      else return mal(p[0] === 'node' ? 'revisa la opción: para ver la versión lleva dos guiones.' : p[0] === 'npm' ? `npm no conoce \`${p[1] || ''}\`. Revisa cómo está escrito.` : `la terminal no reconoce \`${p[0]}\`.`);
    }
    return e;
  }
  const sinComentarios = (c) => c.replace(/\/\*[^]*?\*\/|(^|[^:'"`])\/\/.*$/gm, '$1');

  /* Devuelve { ok, titulo, detalle, resultado } */
  async function calificar(ej, codigo) {
    const no = (titulo, detalle, mas) => ({ ok: false, titulo, detalle: detalle || '', ...mas });
    const k = ej.comprobar(M);
    if (!codigo.trim()) return no('Todavía no hay nada que revisar.', 'Escribe tu respuesta en el editor.');
    if (/^(bash|texto)$/.test(ej.lenguaje)) { const l = A.lineas(codigo); if (!l.length) return no('Todavía no hay comandos.', 'Las líneas que empiezan por # son comentarios.'); const e = k.comandos(l, A); return e ? no('Aún no.', e) : { ok: true }; }
    if (ej.lenguaje === 'yaml') { const e = k.texto(codigo); return e ? no('Aún no.', e) : { ok: true }; }
    if (ej.lenguaje === 'json') { let v; try { v = JSON.parse(codigo); } catch (e) { return no('Ese JSON no se puede leer.', 'Revisa comas, comillas dobles y llaves.', { resultado: { pruebas: [], pasos: [], consola: [], error: { mensaje: 'SyntaxError: ' + e.message, linea: lineaJson(codigo, e) } } }); } const e = k.valor(v); return e ? no('El JSON es válido, pero falta algo.', e) : { ok: true }; }
    const limpio = sinComentarios(codigo);
    if (/___+/.test(limpio)) return no('Quedan espacios por completar.', 'Reemplaza cada ____ por el código que corresponde.');
    for (const [re, msj] of k.exige || []) if (!re.test(limpio)) return no('Falta algo que pide el enunciado.', msj);
    for (const [re, msj] of k.prohibe || []) if (re.test(limpio)) return no('Hay algo que aquí no va.', msj);
    if (/\btest\.only\b/.test(limpio) && !k.permiteOnly) return no('Quedó un `test.only`.', 'Con `only` el resto de las pruebas no corre. Quítalo antes de entregar.');

    const archivos = { [ej.archivo]: codigo }; for (const a of ej.archivos) archivos[a.ruta] = a.codigo;
    const base = { archivos, entorno: k.entorno, reintentos: k.reintentos };
    if (k.entornos) { const vs = []; for (const entorno of k.entornos) { const r = await Ejecutor.ejecutar({ ...base, entorno, principales: [ej.archivo], exportar: ej.archivo, sinPruebas: true }); if (r.error) return no('El archivo no se pudo leer.', '', { resultado: r }); vs.push(r.exportado || {}); } const e = k.valor(...vs); return e ? no('Se lee bien, pero falta algo.', e) : { ok: true }; }
    if (k.valor) { const r = await Ejecutor.ejecutar({ ...base, principales: [ej.archivo], exportar: ej.archivo, sinPruebas: true }); if (r.error) return no('El archivo no se pudo leer.', '', { resultado: r }); const e = k.valor(r.exportado || {}); return e ? no('Se lee bien, pero falta algo.', e) : { ok: true }; }
    if (ej.oculta) {
      archivos['tests/comprobacion.spec.js'] = ej.oculta;
      const r = await Ejecutor.ejecutar({ ...base, principales: ['tests/comprobacion.spec.js'] });
      if (r.error) return no('Tu código no se pudo ejecutar.', '', { resultado: r });
      const malo = r.pruebas.find((p) => p.estado === 'fallo');
      if (malo) { const m = malo.errores[0].mensaje.replace(/^\w*Error: /, ''); return no('No funciona con todos los datos.', m.split('\n\n')[0], { resultado: { ...r, pruebas: [malo], oculta: true } }); }
      if (!k.mutantes) return { ok: true, casos: r.pruebas.length };
      delete archivos['tests/comprobacion.spec.js'];
    }
    const principal = await Ejecutor.ejecutar(base);
    if (principal.error || !principal.pasoTodo) return no(principal.error ? 'Tu código no se pudo ejecutar.' : 'Tu prueba falla contra un servicio que está bien.', principal.error ? '' : 'Lee el mensaje: el problema está en la prueba, no en la aplicación.', { resultado: principal });
    const corrieron = principal.pruebas.filter((p) => p.estado === 'paso');
    if (corrieron.length < principal.pruebas.length && !k.permiteSaltadas) return no('Hay pruebas saltadas.', 'Una prueba con `skip` o `fixme` no cuenta: no se ejecutó.', { resultado: principal });
    if (corrieron.length < (k.minimo || 1)) return no(`Se esperan al menos ${k.minimo} pruebas.`, `Encontré ${corrieron.length}.`, { resultado: principal });
    const vacia = corrieron.find((p) => !p.verificaciones);
    if (vacia && !k.permiteVacias) return no('Está en verde, pero no verifica nada.', `La prueba «${vacia.titulo}» no tiene ningún \`expect\`.`, { resultado: principal });
    if (k.revisa) { const e = k.revisa(principal, codigo); if (e) return no('Casi.', e, { resultado: principal }); }
    for (const v of k.variantes || []) { const r = await Ejecutor.ejecutar({ ...base, reglas: v.reglas, respuesta: v.respuesta, dom: v.dom }); if (r.error || !r.pasoTodo) return no('Falla con otros datos que también son correctos.', v.nombre, { resultado: r }); }
    if (k.independientes) {
      const inv = await Ejecutor.ejecutar({ ...base, invertir: true }); if (!inv.pasoTodo) return no('Si cambia el orden, falla.', 'Corrí tus pruebas al revés. Alguna depende de lo que dejó otra.', { resultado: inv });
      for (let i = 0; i < principal.pruebas.length; i++) { const r = await Ejecutor.ejecutar({ ...base, solo: i }); if (!r.pasoTodo) return no('Sola, falla.', `Corrí únicamente «${principal.pruebas[i].titulo}» y falló: necesita que otra corra antes.`, { resultado: r }); }
    }
    const vivos = [];
    for (const m of k.mutantes || []) { const r = await Ejecutor.ejecutar({ ...base, reglas: m.reglas, respuesta: m.respuesta, dom: m.dom }); if (!r.error && r.pasoTodo) vivos.push(m.nombre); }
    if (vivos.length) return no('Pasa en verde, pero se le escapa un error.', `Tu prueba sigue pasando aunque ${vivos[0]}.`, { vivos, total: k.mutantes.length, resultado: principal });
    return { ok: true, resultado: principal, defectos: (k.mutantes || []).length };
  }
  function lineaJson(c, e) { const m = /line (\d+)/.exec(e.message); if (m) return +m[1]; const p = /position (\d+)/.exec(e.message); return p ? c.slice(0, +p[1]).split('\n').length : undefined; }
  return { calificar, M, A };
})();
