// Código que corre DENTRO del Worker aislado: ejecuta lo que escribe la persona
// y le ofrece una versión reducida de test, expect, page y request.
// Se convierte en texto con toString(), por eso no puede usar nada de afuera.
window.TRABAJADOR = function () {
  'use strict';
  const enviar = self.postMessage.bind(self);
  const alCerrar = self.setTimeout.bind(self);
  const evaluar = self.eval;
  const FechaReal = Date;
  for (const n of ['fetch', 'XMLHttpRequest', 'WebSocket', 'EventSource', 'WebTransport', 'importScripts', 'indexedDB', 'caches', 'BroadcastChannel', 'Worker', 'SharedWorker', 'postMessage', 'close']) {
    try { Object.defineProperty(self, n, { value: undefined, configurable: false, writable: false }); } catch { /* no existe aquí */ }
  }

  // ---------- Comunicación con la página ----------
  let puerto; let ficha = 0; let ahora = 0; let abortado = false;
  const pendientes = new Map();
  const canal = new MessageChannel();
  const colaQuieto = [];
  canal.port1.onmessage = () => { colaQuieto.shift(); mandar({ t: 'quieto' }); };
  const mandar = (m) => puerto.postMessage(m);
  function llamar(op, args, donde) {
    return new Promise((si, no) => {
      const id = ++ficha;
      pendientes.set(id, { si, no, donde });
      mandar({ t: 'op', id, op, args, linea: donde && donde.linea, archivo: donde && donde.archivo, prueba: numeroPrueba });
    });
  }
  let numeroPrueba = 0;

  class DateVirtual extends FechaReal {
    constructor(...a) { if (a.length) super(...a); else super(base + ahora); }
    static now() { return base + ahora; }
  }
  const base = FechaReal.now();
  self.Date = DateVirtual;
  let temporizador = 0; const cancelados = new Set();
  self.setTimeout = (fn, ms = 0, ...a) => { const n = ++temporizador; llamar('dormir', { ms: Number(ms) || 0 }).then(() => { if (!cancelados.has(n)) fn(...a); }, () => {}); return n; };
  self.clearTimeout = (n) => { cancelados.add(n); };

  // ---------- Ubicar la línea de la persona ----------
  let nombres = [];
  function ubicar(error) {
    const pila = String((error && error.stack) || '');
    for (const renglon of pila.split('\n')) {
      const m = /([\w./-]+\.(?:js|mjs|cjs)):(\d+)(?::(\d+))?/.exec(renglon);
      if (m) { const a = nombres.find((n) => m[1].endsWith(n)); if (a) return { archivo: a, linea: +m[2], columna: +m[3] || 0 }; }
    }
    return null;
  }
  const aqui = () => ubicar(new Error('x'));

  // ---------- Dar formato a valores ----------
  const esObjeto = (v) => v !== null && typeof v === 'object';
  const asimetrico = (v) => esObjeto(v) && typeof v.asymmetricMatch === 'function';
  function corto(v) {
    if (typeof v === 'string') return JSON.stringify(v);
    if (typeof v === 'function') return `[Function ${v.name || 'anonymous'}]`;
    if (typeof v === 'bigint') return v + 'n';
    if (!esObjeto(v)) return Object.is(v, -0) ? '-0' : String(v);
    if (asimetrico(v)) return v.toString();
    if (v instanceof Promise) return 'Promise {}';
    if (v instanceof RegExp) return String(v);
    if (v instanceof FechaReal) return v.toISOString();
    if (v instanceof Error) return `[${v.name}: ${v.message}]`;
    if (v instanceof Localizador) return String(v);
    if (Array.isArray(v)) return '[' + v.map(corto).join(', ') + ']';
    const n = v.constructor && v.constructor.name;
    return (n && n !== 'Object' ? n + ' ' : '') + '{' + Object.keys(v).map((k) => JSON.stringify(k) + ': ' + corto(v[k])).join(', ') + '}';
  }
  function largo(v, s = '') {
    if (!esObjeto(v) || asimetrico(v) || v instanceof Promise || v instanceof RegExp || v instanceof FechaReal || v instanceof Error || v instanceof Localizador) return corto(v);
    const d = s + '  ';
    if (Array.isArray(v)) return v.length ? 'Array [\n' + v.map((x) => d + largo(x, d) + ',\n').join('') + s + ']' : 'Array []';
    const k = Object.keys(v).sort();
    const n = (v.constructor && v.constructor.name) || 'Object';
    return k.length ? n + ' {\n' + k.map((x) => d + JSON.stringify(x) + ': ' + largo(v[x], d) + ',\n').join('') + s + '}' : n + ' {}';
  }
  function diferencia(esperado, recibido) {
    const a = largo(esperado).split('\n'); const b = largo(recibido).split('\n');
    const t = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
    for (let i = a.length - 1; i >= 0; i--) for (let j = b.length - 1; j >= 0; j--) t[i][j] = a[i] === b[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    const r = []; let i = 0; let j = 0; let menos = 0; let mas = 0;
    while (i < a.length || j < b.length) {
      if (i < a.length && j < b.length && a[i] === b[j]) { r.push('  ' + a[i]); i++; j++; }
      else if (i < a.length && (j >= b.length || t[i + 1][j] >= t[i][j + 1])) { r.push('- ' + a[i++]); menos++; }
      else { r.push('+ ' + b[j++]); mas++; }
    }
    return `- Expected  - ${menos}\n+ Received  + ${mas}\n\n${r.join('\n')}`;
  }

  // ---------- Comparar valores ----------
  function igual(a, b, estricto) {
    if (asimetrico(b)) return b.asymmetricMatch(a);
    if (asimetrico(a)) return a.asymmetricMatch(b);
    if (Object.is(a, b)) return true;
    if (!esObjeto(a) || !esObjeto(b)) return false;
    if (a instanceof FechaReal && b instanceof FechaReal) return a.getTime() === b.getTime();
    if (a instanceof RegExp && b instanceof RegExp) return String(a) === String(b);
    if (a instanceof Error && b instanceof Error) return a.message === b.message;
    if (Array.isArray(a) !== Array.isArray(b)) return false;
    if (estricto && a.constructor !== b.constructor) return false;
    if (Array.isArray(a) && a.length !== b.length) return false;
    const ks = (o) => Object.keys(o).filter((k) => estricto || o[k] !== undefined);
    const ka = ks(a); const kb = ks(b);
    return ka.length === kb.length && kb.every((k) => Object.prototype.hasOwnProperty.call(a, k) && igual(a[k], b[k], estricto));
  }
  function contiene(real, parte) {
    if (asimetrico(parte)) return parte.asymmetricMatch(real);
    if (!esObjeto(parte) || !esObjeto(real)) return igual(real, parte);
    if (Array.isArray(parte)) return Array.isArray(real) && real.length === parte.length && parte.every((x, i) => contiene(real[i], x));
    if (Object.getPrototypeOf(parte) !== Object.prototype && !(parte.constructor && parte.constructor.name === 'Object')) return igual(real, parte);
    return Object.keys(parte).every((k) => k in real && contiene(real[k], parte[k]));
  }
  // Para que el diff de toMatchObject solo muestre lo pedido.
  function recorte(real, parte) {
    if (!esObjeto(parte) || !esObjeto(real) || Array.isArray(parte) || asimetrico(parte)) return real;
    const r = {}; for (const k of Object.keys(parte)) if (k in real) r[k] = recorte(real[k], parte[k]); return r;
  }
  const comodin = (nombre, prueba) => ({ asymmetricMatch: prueba, toString: () => nombre });

  // ---------- expect ----------
  let verificaciones = 0; let suaves = [];
  class ErrorExpect extends Error { constructor(m) { super(m); this.name = 'Error'; } }
  const numerico = (r) => { if (typeof r !== 'number' && typeof r !== 'bigint') throw new ErrorExpect(`expect(received).${numerico.n}(expected)\n\nMatcher error: received value must be a number or bigint\n\nReceived has type:  ${r === null ? 'null' : typeof r}${r == null ? '' : '\nReceived has value: ' + corto(r)}`); };
  const compara = (nombre, signo, f) => (r, e) => { numerico.n = nombre; numerico(r); return { ok: f(r, e), arg: 'expected', texto: (no) => `Expected: ${no ? 'not ' : ''}${signo} ${corto(e)}\nReceived: ${no ? '    ' : ''}${' '.repeat(signo.length)} ${corto(r)}` }; };
  const simple = (f) => (r) => ({ ok: f(r), arg: '', texto: () => `Received: ${corto(r)}` });
  const GENERALES = {
    toBe: (r, e) => ({ ok: Object.is(r, e), nota: ' // Object.is equality', texto: (no) => {
      if (no) return `Expected: not ${corto(e)}`;
      if (esObjeto(r) && esObjeto(e) && !(r instanceof Promise) && igual(r, e)) return `If it should pass with deep equality, replace "toBe" with "toEqual"\n\nExpected: ${corto(e)}\nReceived: serializes to the same string`;
      return `Expected: ${corto(e)}\nReceived: ${corto(r)}`; } }),
    toEqual: (r, e) => ({ ok: igual(r, e), nota: ' // deep equality', texto: (no) => no ? `Expected: not ${corto(e)}` : esObjeto(r) && esObjeto(e) && !(r instanceof Promise) ? diferencia(e, r) : `Expected: ${corto(e)}\nReceived: ${corto(r)}` }),
    toStrictEqual: (r, e) => ({ ok: igual(r, e, true), nota: ' // deep equality', texto: (no) => no ? `Expected: not ${corto(e)}` : diferencia(e, r) }),
    toMatchObject: (r, e) => ({ ok: esObjeto(r) && contiene(r, e), texto: (no) => no ? `Expected: not ${corto(e)}` : esObjeto(r) ? diferencia(e, recorte(r, e)) : `Matcher error: received value must be a non-null object\n\nReceived has value: ${corto(r)}` }),
    toBeTruthy: simple((r) => !!r), toBeFalsy: simple((r) => !r), toBeNull: simple((r) => r === null),
    toBeUndefined: simple((r) => r === undefined), toBeDefined: simple((r) => r !== undefined), toBeNaN: simple((r) => Number.isNaN(r)),
    toBeGreaterThan: compara('toBeGreaterThan', '>', (a, b) => a > b), toBeGreaterThanOrEqual: compara('toBeGreaterThanOrEqual', '>=', (a, b) => a >= b),
    toBeLessThan: compara('toBeLessThan', '<', (a, b) => a < b), toBeLessThanOrEqual: compara('toBeLessThanOrEqual', '<=', (a, b) => a <= b),
    toBeCloseTo: (r, e, p = 2) => ({ ok: Math.abs(r - e) < Math.pow(10, -p) / 2, texto: () => `Expected: ${corto(e)}\nReceived: ${corto(r)}\n\nExpected precision:    ${p}\nReceived difference:   ${Math.abs(r - e)}` }),
    toContain: (r, e) => {
      if (r == null || (typeof r !== 'string' && !r[Symbol.iterator])) throw new ErrorExpect(`expect(received).toContain(expected) // indexOf\n\nMatcher error: received value must not be null nor undefined\n\nReceived has value: ${corto(r)}`);
      const texto = typeof r === 'string';
      return { ok: texto ? r.includes(e) : [...r].includes(e), nota: ' // indexOf', texto: (no) => `Expected ${texto ? 'substring' : 'value'}: ${no ? 'not ' : ''}${corto(e)}\nReceived ${texto ? 'string' : 'array'}: ${texto ? '   ' : ''}${corto(r)}` };
    },
    toContainEqual: (r, e) => ({ ok: [...r].some((x) => igual(x, e)), nota: ' // deep equality', texto: () => `Expected value: ${corto(e)}\nReceived array: ${corto(r)}` }),
    toHaveLength: (r, e) => {
      if (r == null || typeof r.length !== 'number') throw new ErrorExpect(`expect(received).toHaveLength(expected)\n\nMatcher error: received value must have a length property whose value must be a number\n\nReceived has value: ${corto(r)}`);
      return { ok: r.length === e, texto: () => `Expected length: ${corto(e)}\nReceived length: ${r.length}\nReceived ${typeof r === 'string' ? 'string' : 'array'}:  ${corto(r)}` };
    },
    toMatch: (r, e) => {
      if (typeof r !== 'string') throw new ErrorExpect(`expect(received).toMatch(expected)\n\nMatcher error: received value must be a string\n\nReceived has type:  ${r === null ? 'null' : typeof r}\nReceived has value: ${corto(r)}`);
      return { ok: e instanceof RegExp ? new RegExp(e.source, e.flags.replace(/[gy]/g, '')).test(r) : r.includes(e), texto: (no) => `Expected ${e instanceof RegExp ? 'pattern' : 'substring'}: ${no ? 'not ' : ''}${corto(e)}\nReceived string:  ${corto(r)}` };
    },
    toHaveProperty: (r, ruta, ...v) => {
      const partes = Array.isArray(ruta) ? ruta : String(ruta).replace(/\[(\w+)\]/g, '.$1').split('.');
      let x = r; let hay = true; const vistas = [];
      for (const p of partes) { if (x != null && p in Object(x)) { x = x[p]; vistas.push(p); } else { hay = false; break; } }
      const ok = hay && (!v.length || igual(x, v[0]));
      return { ok, arg: v.length ? 'path, value' : 'path', texto: () => hay && v.length ? `Expected path: ${corto(ruta)}\n\nExpected value: ${corto(v[0])}\nReceived value: ${corto(x)}` : `Expected path: ${corto(ruta)}\nReceived path: ${vistas.length ? corto(vistas.join('.')) : '[]'}\n\n${v.length ? 'Expected value: ' + corto(v[0]) + '\n' : ''}Received value: ${corto(vistas.length ? x : r)}` };
    },
    toBeInstanceOf: (r, e) => ({ ok: r instanceof e, texto: () => `Expected constructor: ${e.name}\nReceived value: ${corto(r)}` }),
    toThrow: (r, e) => {
      let err = null; try { r(); } catch (x) { err = x || new Error(); }
      const ok = !!err && (e === undefined || (typeof e === 'string' ? err.message.includes(e) : e instanceof RegExp ? e.test(err.message) : typeof e === 'function' ? err instanceof e : err.message === e.message));
      return { ok, arg: e === undefined ? '' : 'expected', texto: () => (e === undefined ? '' : `Expected: ${corto(e)}\n`) + (err ? `Received message: ${corto(err.message)}` : 'Received function did not throw') };
    },
  };
  GENERALES.toThrowError = GENERALES.toThrow;
  const DE_LOCATOR = ['toBeVisible', 'toBeHidden', 'toBeEnabled', 'toBeDisabled', 'toBeEditable', 'toBeChecked', 'toBeEmpty', 'toBeFocused', 'toBeAttached', 'toHaveText', 'toContainText', 'toHaveValue', 'toHaveCount', 'toHaveAttribute', 'toHaveClass', 'toHaveId', 'toHaveAccessibleName', 'toHaveRole', 'toBeInViewport'];
  const DE_PAGINA = ['toHaveTitle', 'toHaveURL'];

  function crearExpect(tiempo) {
    const E = (valor, mensaje) => construir(valor, mensaje && (mensaje.message || mensaje), { tiempo: tiempo || 5000 });
    E.soft = (valor, mensaje) => construir(valor, mensaje, { tiempo: tiempo || 5000, suave: true });
    E.poll = (fn, op = {}) => construir(fn, op.message, { tiempo: op.timeout || tiempo || 5000, sondeo: true });
    E.configure = (op) => crearExpect(op.timeout);
    E.extend = () => { throw new Error('[simulador] expect.extend existe en Playwright, pero este simulador no lo incluye.'); };
    E.any = (T) => comodin(`Any<${T.name}>`, (v) => (T === String ? typeof v === 'string' : T === Number ? typeof v === 'number' : T === Boolean ? typeof v === 'boolean' : T === Function ? typeof v === 'function' : T === Object ? typeof v === 'object' : v instanceof T));
    E.anything = () => comodin('Anything', (v) => v != null);
    E.objectContaining = (p) => comodin(`ObjectContaining ${corto(p)}`, (v) => esObjeto(v) && Object.keys(p).every((k) => igual(v[k], p[k])));
    E.arrayContaining = (p) => comodin(`ArrayContaining ${corto(p)}`, (v) => Array.isArray(v) && p.every((x) => v.some((y) => igual(y, x))));
    E.stringContaining = (p) => comodin(`StringContaining ${corto(p)}`, (v) => typeof v === 'string' && v.includes(p));
    E.stringMatching = (p) => comodin(`StringMatching ${corto(p)}`, (v) => typeof v === 'string' && new RegExp(p).test(v));
    E.closeTo = (n, p = 2) => comodin(`NumberCloseTo ${n}`, (v) => Math.abs(v - n) < Math.pow(10, -p) / 2);
    return E;
  }

  function construir(valor, mensaje, op) {
    const cabeza = mensaje ? mensaje + '\n\n' : '';
    function conNo(no) {
      const o = {};
      const entregar = (error, donde, nombre) => {
        mandar({ t: 'verificacion', nombre: `expect.${no ? 'not.' : ''}${nombre}`, ok: !error, linea: donde && donde.linea, archivo: donde && donde.archivo, prueba: numeroPrueba });
        if (!error) return;
        error.donde = donde;
        if (op.suave) suaves.push(error); else throw error;
      };
      const generar = (nombre, r, args) => {
        const x = GENERALES[nombre](r, ...args);
        if (x.ok !== no) return null;
        const arg = x.arg !== undefined ? x.arg : 'expected';
        return new ErrorExpect(`${cabeza}expect(received).${no ? 'not.' : ''}${nombre}(${arg})${x.nota || ''}\n\n${x.texto(no)}`);
      };
      for (const nombre of Object.keys(GENERALES)) {
        o[nombre] = (...args) => {
          const donde = aqui(); verificaciones++;
          if (op.sondeo) return (async () => {
            const fin = ahora + op.tiempo; const pausas = [100, 250, 500, 1000]; let error;
            for (;;) {
              try { error = generar(nombre, await valor(), args); } catch (e) { error = e; }
              if (!error || ahora >= fin) break;
              await llamar('dormir', { ms: Math.max(1, Math.min(pausas.length > 1 ? pausas.shift() : pausas[0], fin - ahora)) });
            }
            if (error && error instanceof ErrorExpect) error.message += `\n\nCall Log:\n- Timeout ${op.tiempo}ms exceeded while waiting on the predicate`;
            entregar(error, donde, nombre);
          })();
          let error; try { error = generar(nombre, valor, args); } catch (e) { error = e; if (cabeza) error.message = cabeza + error.message; }
          entregar(error, donde, nombre);
        };
      }
      for (const nombre of [...DE_LOCATOR, ...DE_PAGINA]) {
        o[nombre] = async (...args) => {
          const donde = aqui(); verificaciones++;
          const paraPagina = DE_PAGINA.includes(nombre);
          if (paraPagina ? !(valor && valor.__pagina) : !(valor instanceof Localizador)) return entregar(new ErrorExpect(`${nombre} can be only used with ${paraPagina ? 'Page' : 'Locator'} object, was called with ${corto(valor)}`), donde, nombre);
          const sinEsperado = /^toBe/.test(nombre);
          const opciones = sinEsperado ? args[0] : nombre === 'toHaveAttribute' ? args[2] : args[1];
          try {
            await llamar('esperar', { matcher: nombre, no, pasos: paraPagina ? null : valor.pasos, texto: paraPagina ? 'page' : String(valor), args: args.map((a) => (typeof a === 'function' ? String(a) : a)), timeout: (opciones && opciones.timeout) || op.tiempo }, donde);
          } catch (e) { if (e.interrumpida) throw e; const error = new ErrorExpect(cabeza + e.message); return entregar(error, donde, nombre); }
        };
      }
      o.toBeOK = async () => {
        const donde = aqui(); verificaciones++;
        if (!(valor && valor.__respuesta)) return entregar(new ErrorExpect(`toBeOK can be only used with APIResponse object, was called with ${corto(valor)}`), donde, 'toBeOK');
        entregar(valor.ok() !== no ? null : new ErrorExpect(`${cabeza}expect(response).${no ? 'not.' : ''}toBeOK() failed\n\nCall log:\n  - → ${valor.__metodo} ${valor.url()}\n  - ← ${valor.status()} ${valor.statusText()}`), donde, 'toBeOK');
      };
      o.toPass = async (o2 = {}) => {
        const donde = aqui(); const fin = ahora + (o2.timeout || 30000); const pausas = [100, 250, 500, 1000]; let error;
        for (;;) { try { await valor(); error = null; break; } catch (e) { error = e; } if (ahora >= fin) break; await llamar('dormir', { ms: pausas.length > 1 ? pausas.shift() : pausas[0] }); }
        entregar(error, donde, 'toPass');
      };
      const futuro = (rechazo) => new Proxy({}, { get: (_, n) => async (...a) => { let v; try { v = await valor; if (rechazo) throw new ErrorExpect('expect(received).rejects\n\nReceived promise resolved instead of rejected'); } catch (e) { if (!rechazo || e instanceof ErrorExpect) throw e; v = /^toThrow/.test(n) ? () => { throw e; } : e; } const x = construir(v, mensaje, op); return (no ? x.not : x)[n](...a); } });
      o.resolves = futuro(false); o.rejects = futuro(true);
      return o;
    }
    const x = conNo(false); x.not = conNo(true); return x;
  }
  const expect = crearExpect();

  // ---------- Localizadores ----------
  const cita = (v) => (v instanceof RegExp ? String(v) : typeof v === 'string' ? "'" + v.replace(/'/g, "\\'") + "'" : String(v));
  const verOpciones = (o) => { const k = Object.keys(o || {}).filter((x) => o[x] !== undefined); return k.length ? '{ ' + k.map((x) => `${x}: ${o[x] instanceof Localizador ? String(o[x]) : cita(o[x])}`).join(', ') + ' }' : ''; };
  class Localizador {
    constructor(pasos, texto) { this.pasos = pasos; this.texto = texto; }
    toString() { return this.texto; }
    _con(paso, texto) { return new Localizador([...this.pasos, paso], (this.texto ? this.texto + '.' : '') + texto); }
    getByRole(rol, o = {}) { if (typeof rol !== 'string') throw new TypeError('getByRole: el rol debe ser un texto'); return this._con({ t: 'rol', rol, o }, `getByRole('${rol}'${verOpciones(o) ? ', ' + verOpciones(o) : ''})`); }
    locator(sel, o) {
      const l = sel instanceof Localizador ? this._con({ t: 'dentro', pasos: sel.pasos }, `locator(${sel})`) : this._con({ t: 'css', sel: String(sel) }, `locator('${sel}')`);
      return o ? l.filter(o) : l;
    }
    filter(o = {}) {
      const p = { t: 'filtro', hasText: o.hasText, hasNotText: o.hasNotText, visible: o.visible, has: o.has && o.has.pasos, hasNot: o.hasNot && o.hasNot.pasos };
      return this._con(p, `filter(${verOpciones(o)})`);
    }
    nth(n) { return this._con({ t: 'nth', n }, `nth(${n})`); }
    first() { return this._con({ t: 'nth', n: 0 }, 'first()'); }
    last() { return this._con({ t: 'nth', n: -1 }, 'last()'); }
    and(l) { return this._con({ t: 'y', pasos: l.pasos }, `and(${l})`); }
    or(l) { return this._con({ t: 'o', pasos: l.pasos }, `or(${l})`); }
    describe() { return this; }
    async all() { const n = await this.count(); return Array.from({ length: n }, (_, i) => this.nth(i)); }
    page() { return pagina; }
  }
  for (const [n, t] of [['getByText', 'texto'], ['getByLabel', 'etiqueta'], ['getByPlaceholder', 'placeholder'], ['getByAltText', 'alt'], ['getByTitle', 'title']]) {
    Localizador.prototype[n] = function (v, o = {}) { return this._con({ t, v, exact: !!o.exact }, `${n}(${cita(v)}${verOpciones(o) ? ', ' + verOpciones(o) : ''})`); };
  }
  Localizador.prototype.getByTestId = function (v) { return this._con({ t: 'testid', v }, `getByTestId(${cita(v)})`); };
  const hacer = (accion, arma) => function (...a) { const { args = {}, op = {} } = arma(a); return llamar('accion', { accion, pasos: this.pasos, texto: this.texto, args, timeout: op.timeout }, aqui()); };
  Object.assign(Localizador.prototype, {
    click: hacer('click', ([op]) => ({ op })), dblclick: hacer('dblclick', ([op]) => ({ op })), hover: hacer('hover', ([op]) => ({ op })), focus: hacer('focus', ([op]) => ({ op })), blur: hacer('blur', ([op]) => ({ op })),
    fill: hacer('fill', ([valor, op]) => { if (typeof valor !== 'string') throw new Error(`locator.fill: value: expected string, got ${valor === null ? 'null' : typeof valor}`); return { args: { valor }, op }; }),
    clear: hacer('clear', ([op]) => ({ op })), check: hacer('check', ([op]) => ({ op })), uncheck: hacer('uncheck', ([op]) => ({ op })),
    setChecked: hacer('setChecked', ([valor, op]) => ({ args: { valor }, op })), press: hacer('press', ([tecla, op]) => ({ args: { tecla }, op })), pressSequentially: hacer('pressSequentially', ([valor, op]) => ({ args: { valor: String(valor) }, op })),
    selectOption: hacer('selectOption', ([valor, op]) => ({ args: { valor }, op })), scrollIntoViewIfNeeded: hacer('hover', ([op]) => ({ op })), waitFor: hacer('waitFor', ([op]) => ({ args: { estado: (op && op.state) || 'visible' }, op })),
    screenshot: hacer('screenshot', ([op]) => ({ op })), highlight: hacer('hover', ([op]) => ({ op })),
  });
  const leer = (que) => function (...a) { return llamar('leer', { que, pasos: this.pasos, texto: this.texto, args: a }, aqui()); };
  for (const n of ['count', 'isVisible', 'isHidden', 'isEnabled', 'isDisabled', 'isChecked', 'textContent', 'innerText', 'inputValue', 'getAttribute', 'allTextContents', 'allInnerTexts']) Localizador.prototype[n] = leer(n);

  // ---------- request ----------
  const ESTADOS = { 200: 'OK', 201: 'Created', 204: 'No Content', 400: 'Bad Request', 401: 'Unauthorized', 404: 'Not Found', 409: 'Conflict', 410: 'Gone', 422: 'Unprocessable Entity', 423: 'Locked', 500: 'Internal Server Error', 502: 'Bad Gateway', 503: 'Service Unavailable', 504: 'Gateway Timeout' };
  function crearRespuesta(r, metodo) {
    return { __respuesta: true, __metodo: metodo, status: () => r.status, statusText: () => ESTADOS[r.status] || '', ok: () => r.status >= 200 && r.status < 300, url: () => r.url, headers: () => ({ ...r.encabezados }),
      json: async () => { try { return JSON.parse(r.texto); } catch (e) { throw new SyntaxError(`apiResponse.json: ${e.message}`); } }, text: async () => r.texto, body: async () => r.texto, dispose: async () => {}, request: () => ({ method: () => metodo, url: () => r.url }) };
  }
  function crearRequest(uso) {
    const pedir = (metodo, nombre) => async (url, o = {}) => {
      const donde = aqui();
      if (typeof url !== 'string') { const e = new TypeError(`apiRequestContext.${nombre}: url: expected string, got ${typeof url}`); e.donde = donde; throw e; }
      const m = o.method && nombre === 'fetch' ? o.method : metodo;
      const enc = { ...(uso.extraHTTPHeaders || {}), ...(o.headers || {}) };
      let cuerpo = o.data !== undefined ? o.data : o.form;
      if (cuerpo !== undefined && typeof cuerpo !== 'string') cuerpo = JSON.stringify(cuerpo);
      const params = o.params instanceof URLSearchParams ? Object.fromEntries(o.params) : o.params;
      const r = await llamar('request', { metodo: m, nombre, url, params: params && JSON.parse(JSON.stringify(params)), encabezados: enc, cuerpo, timeout: o.timeout, base: uso.baseURL }, donde);
      if (o.failOnStatusCode && r.status >= 400) throw new Error(`apiRequestContext.${nombre}: ${r.status} ${ESTADOS[r.status] || ''}`);
      return crearRespuesta(r, m);
    };
    return { get: pedir('GET', 'get'), post: pedir('POST', 'post'), put: pedir('PUT', 'put'), patch: pedir('PATCH', 'patch'), delete: pedir('DELETE', 'delete'), head: pedir('HEAD', 'head'), fetch: pedir('GET', 'fetch'), dispose: async () => {} };
  }

  // ---------- page ----------
  let pagina = null; const manejadores = new Map(); let esperasRespuesta = []; let nRuta = 0;
  const NO_INCLUIDOS = ['evaluate', 'setContent', 'on', 'once', 'frameLocator', 'pdf', 'mouse', 'touchscreen', 'addInitScript', 'exposeFunction', 'pause', 'waitForEvent', 'context', 'setViewportSize', 'waitForFunction', '$', '$$', 'emulateMedia', 'consoleMessages', 'waitForRequest'];
  function vistaPeticion(p) { return { method: () => p.metodo, url: () => p.url, headers: () => p.encabezados || {}, postData: () => p.cuerpo || null, postDataJSON: () => (p.cuerpo ? JSON.parse(p.cuerpo) : null) }; }
  function crearPagina(uso) {
    const raiz = new Localizador([], '');
    let url = 'about:blank';
    const p = { __pagina: true };
    for (const n of ['getByRole', 'getByText', 'getByLabel', 'getByPlaceholder', 'getByAltText', 'getByTitle', 'getByTestId', 'locator']) p[n] = (...a) => raiz[n](...a);
    for (const n of ['click', 'fill', 'check', 'uncheck', 'press', 'hover', 'selectOption']) p[n] = function (sel, ...a) { return raiz.locator(sel)[n](...a); };
    Object.assign(p, {
      goto: (u, o = {}) => { const d = aqui(); return llamar('goto', { url: u, base: uso.baseURL, timeout: o.timeout }, d).then((r) => crearRespuesta(r, 'GET')); },
      reload: () => llamar('reload', {}, aqui()), goBack: () => llamar('goBack', {}, aqui()),
      url: () => url, title: () => llamar('titulo', {}, aqui()), content: () => llamar('contenido', {}, aqui()), close: async () => {}, isClosed: () => false, bringToFront: async () => {},
      waitForTimeout: (ms) => llamar('pausa', { ms }, aqui()), waitForLoadState: (e) => llamar('estadoCarga', { estado: e }, aqui()),
      waitForURL: (u, o = {}) => llamar('esperarUrl', { url: u, base: uso.baseURL, timeout: o.timeout || 30000 }, aqui()),
      screenshot: async () => { await llamar('captura', {}, aqui()); return new Uint8Array(); },
      keyboard: { press: (tecla) => llamar('teclado', { tecla }, aqui()) },
      waitForResponse: (filtro, o = {}) => { const id = ++nRuta; const d = aqui(); return new Promise((si, no) => { esperasRespuesta.push({ id, filtro, si }); llamar('esperarRespuesta', { id, timeout: o.timeout || 30000, filtro: typeof filtro === 'function' ? 'predicate' : String(filtro) }, d).then(() => {}, no); }); },
      route: async (patron, fn, o = {}) => { const id = ++nRuta; manejadores.set(id, { fn, patron, veces: o.times || Infinity }); await llamar('ruta', { id, patron, base: uso.baseURL }, aqui()); },
      unroute: async (patron) => { for (const [id, m] of manejadores) if (String(m.patron) === String(patron)) { manejadores.delete(id); await llamar('quitarRuta', { id }, aqui()); } },
      unrouteAll: async () => { for (const id of [...manejadores.keys()]) { manejadores.delete(id); await llamar('quitarRuta', { id }, aqui()); } },
      __url: (u) => { url = u; },
    });
    p.request = crearRequest(uso);
    for (const n of NO_INCLUIDOS) Object.defineProperty(p, n, { get() { throw new Error(`[simulador] page.${n} existe en Playwright, pero este simulador no lo incluye. Pruébalo en tu computador.`); } });
    return p;
  }
  function coincide(patron, url) { if (patron instanceof RegExp) return patron.test(url); return comodinUrl(patron).test(url); }
  function comodinUrl(g) { if (!/^(\*|https?:)/.test(g)) g = 'http://localhost:3123' + (g[0] === '/' ? '' : '/') + g; return new RegExp('^' + g.replace(/[.+^$()|[\]\\?]/g, '\\$&').replace(/\{([^}]*)\}/g, (_, x) => '(' + x.split(',').join('|') + ')').replace(/\*\*\/?|\*/g, (m) => (m[1] ? '.*' : '[^/]*')) + '$'); }
  async function atenderRuta({ id, pet, n }) {
    const m = manejadores.get(id); let lista = false;
    const cerrar = async (accion, datos) => { if (lista) throw new Error('route.' + accion + ': Route is already handled!'); lista = true; await llamar('resolverRuta', { n, accion, datos }); };
    if (!m || m.veces <= 0) return cerrar('fallback', {});
    m.veces--;
    const route = {
      request: () => vistaPeticion(pet),
      fulfill: (o = {}) => { const enc = { ...(o.headers || {}) }; let texto = o.body; if (o.json !== undefined) { texto = JSON.stringify(o.json); enc['content-type'] = 'application/json'; } if (o.contentType) enc['content-type'] = o.contentType; const b = o.response && o.response.__cruda; return cerrar('fulfill', { status: o.status || (b && b.status) || 200, encabezados: enc, texto: texto !== undefined ? String(texto) : b ? b.texto : '' }); },
      abort: (motivo = 'failed') => cerrar('abort', { motivo }), continue: (o = {}) => cerrar('continue', { cuerpo: o.postData !== undefined ? (typeof o.postData === 'string' ? o.postData : JSON.stringify(o.postData)) : undefined, encabezados: o.headers }), fallback: () => cerrar('fallback', {}),
      fetch: async () => { const r = await llamar('servicio', { pet }); const x = crearRespuesta(r, pet.metodo); x.__cruda = r; return x; },
    };
    await m.fn(route, route.request());
  }

  // ---------- test ----------
  const pruebas = []; let grupo = { titulo: '', hooks: { beforeEach: [], afterEach: [], beforeAll: [], afterAll: [] }, uso: {}, modo: '', padre: null, etiquetas: [] }; let hayOnly = false; let archivoActual = ''; let infoActual = null;
  const CORTE = Symbol('corte');
  function parametros(fn) { const m = /^\s*(?:async\s*)?(?:function\s*\w*\s*)?\(?\s*([^)=]*)/.exec(String(fn)); const t = (m ? m[1] : '').trim(); if (!t) return []; if (t[0] !== '{') return { malo: t.split(',')[0].trim() }; return t.replace(/[{}]/g, '').split(',').map((x) => x.split(':')[0].trim()).filter(Boolean); }
  function crearTest(accesorios) {
    const conocidos = ['page', 'request', 'context', 'browser', 'browserName', 'baseURL', 'isMobile', ...Object.keys(accesorios)];
    const revisar = (fn, donde) => {
      const p = parametros(fn); let m;
      if (p.malo) m = `First argument must use the object destructuring pattern: ${p.malo}`;
      else { const x = p.find((n) => !conocidos.includes(n)); if (x) m = `Test has unknown parameter "${x}".`; }
      if (m) { const e = new Error(m); e.donde = donde; throw e; }
    };
    const agregar = (modo) => (titulo, a, b) => {
      const donde = aqui(); const fn = typeof a === 'function' ? a : b; const det = typeof a === 'function' ? {} : a || {};
      if (typeof titulo !== 'string' || typeof fn !== 'function') { const e = new Error(typeof titulo !== 'string' ? 'test: el primer dato debe ser el título (texto)' : 'test() expects a function as the last argument'); e.donde = donde; throw e; }
      if (corriendo) { const e = new Error('Playwright Test did not expect test() to be called here.'); e.donde = donde; throw e; }
      revisar(fn, donde);
      const ruta = []; for (let g = grupo; g; g = g.padre) if (g.titulo) ruta.unshift(g.titulo);
      const completo = [...ruta, titulo].join(' › ');
      if (pruebas.some((x) => x.completo === completo && x.archivo === archivoActual)) { const e = new Error(`duplicate test title "${completo}", first declared in ${archivoActual}:${pruebas.find((x) => x.completo === completo).linea}`); e.donde = donde; throw e; }
      let m = modo; for (let g = grupo; g; g = g.padre) if (g.modo === 'skip') m = 'skip'; else if (g.modo === 'only' && !m) m = 'only';
      if (m === 'only') hayOnly = true;
      const etq = [].concat(det.tag || []); for (let g = grupo; g; g = g.padre) etq.push(...g.etiquetas);
      for (const t of etq) if (t[0] !== '@') { const e = new Error('Tag must start with "@" symbol, got "' + t + '" instead.'); e.donde = donde; throw e; }
      etq.push(...(completo.match(/@[\w-]+/g) || []));
      pruebas.push({ titulo, completo, fn, grupo, modo: m, archivo: archivoActual, linea: donde ? donde.linea : 0, etiquetas: etq, anotaciones: [].concat(det.annotation || []), accesorios });
    };
    const T = agregar('');
    T.only = agregar('only'); T.fail = agregar('fail');
    const saltar = (modo) => (a, b, c) => {
      if (typeof a === 'string' && (typeof b === 'function' || typeof c === 'function')) return agregar('skip')(a, b, c);
      if (corriendo) { if (a === undefined || a) { infoActual.saltada = typeof a === 'string' ? a : b || ''; throw CORTE; } return; }
      if (a === undefined || a === true) grupo.modo = 'skip';
    };
    T.skip = saltar('skip'); T.fixme = saltar('fixme'); T.slow = () => { if (infoActual) infoActual.limite *= 3; };
    T.setTimeout = (ms) => { if (infoActual) infoActual.limite = ms; };
    const describir = (modo) => (titulo, a, b) => {
      const fn = [titulo, a, b].find((x) => typeof x === 'function'); const det = esObjeto(a) ? a : {};
      const previo = grupo; grupo = { titulo: typeof titulo === 'string' ? titulo : '', hooks: { beforeEach: [], afterEach: [], beforeAll: [], afterAll: [] }, uso: {}, modo, padre: previo, etiquetas: [].concat(det.tag || []) };
      try { const r = fn(); if (r instanceof Promise) { const e = new Error('describe() should not return a Promise'); throw e; } } finally { grupo = previo; }
    };
    T.describe = describir(''); T.describe.only = describir('only'); T.describe.skip = describir('skip'); T.describe.fixme = describir('skip'); T.describe.serial = describir(''); T.describe.parallel = describir('');
    T.describe.configure = (o) => { if (o.retries !== undefined) grupo.reintentos = o.retries; if (o.timeout) grupo.limite = o.timeout; };
    for (const h of ['beforeEach', 'afterEach', 'beforeAll', 'afterAll']) T[h] = (a, b) => { const fn = b || a; const d = aqui(); revisar(fn, d); if (/All$/.test(h) && !parametros(fn).malo && parametros(fn).some((x) => x === 'page' || x === 'context')) { const e = new Error(`"context" and "page" fixtures are not supported in "${h}" since they are created on a per-test basis.\nIf you would like to reuse a single page between tests, create context manually with browser.newContext().`); e.donde = d; throw e; } grupo.hooks[h].push({ fn, donde: d }); };
    T.use = (o) => { Object.assign(grupo.uso, o); };
    T.step = async (titulo, fn) => { mandar({ t: 'paso', texto: titulo, prueba: numeroPrueba }); return fn({}); };
    T.info = () => ({ title: infoActual.titulo, retry: infoActual.intento, annotations: [], attach: async () => {}, setTimeout: T.setTimeout, project: { name: 'chromium' }, status: 'passed' });
    T.extend = (mas) => crearTest({ ...accesorios, ...mas });
    T.expect = expect;
    return T;
  }
  const test = crearTest({});
  let corriendo = false;

  // ---------- Módulos ----------
  const cargados = {}; let archivos = {};
  function normalizar(desde, nombre) { const p = desde.split('/').slice(0, -1); for (const x of nombre.split('/')) { if (x === '..') p.pop(); else if (x !== '.') p.push(x); } return p.join('/'); }
  function requerir(desde) {
    return (nombre) => {
      if (nombre === '@playwright/test') return { test, expect, defineConfig: (c) => c, devices: new Proxy({}, { get: (_, n) => ({ dispositivo: String(n) }) }), default: test, __esModule: true };
      if (nombre[0] === '.') {
        const ruta = normalizar(desde, nombre); const hallado = [ruta, ruta + '.js', ruta + '/index.js'].find((r) => r in archivos);
        if (hallado) return cargar(hallado);
      }
      const e = new Error(`Cannot find module '${nombre}'\nRequire stack:\n- ${desde}`); e.code = 'MODULE_NOT_FOUND'; e.donde = aqui(); throw e;
    };
  }
  function cargar(ruta) {
    if (cargados[ruta]) return cargados[ruta].exports;
    const mod = { exports: {} }; cargados[ruta] = mod;
    if (/\.json$/.test(ruta)) { mod.exports = JSON.parse(archivos[ruta]); return mod.exports; }
    evaluar(`(function (require, module, exports, process, console) {${archivos[ruta]}\n})\n//# sourceURL=${ruta}`)(requerir(ruta), mod, mod.exports, proceso, consola);
    return mod.exports;
  }
  let proceso = {};
  const consola = {}; for (const n of ['log', 'info', 'warn', 'error', 'table', 'debug']) consola[n] = (...a) => mandar({ t: 'consola', texto: a.map((x) => (typeof x === 'string' ? x : corto(x))).join(' '), prueba: numeroPrueba });

  // ---------- Correr ----------
  function serializar(e) {
    if (!esObjeto(e)) return { mensaje: 'Error: ' + corto(e) };
    const nombre = e instanceof ErrorExpect || !e.name ? 'Error' : e.name;
    return { mensaje: (e.sinPrefijo ? '' : nombre + ': ') + e.message, ...(e.donde || ubicar(e) || {}) };
  }
  async function correrUna(p, intento) {
    infoActual = { titulo: p.titulo, intento, limite: 30000, saltada: null };
    suaves = []; manejadores.clear(); esperasRespuesta = [];
    const cadena = []; for (let g = p.grupo; g; g = g.padre) cadena.unshift(g);
    const uso = { baseURL: 'http://localhost:3123' };
    for (const g of cadena) { Object.assign(uso, g.uso); if (g.limite) infoActual.limite = g.limite; }
    pagina = crearPagina(uso);
    const datos = { page: pagina, request: crearRequest(uso), browserName: 'chromium', baseURL: uso.baseURL, isMobile: false };
    const errores = []; infoActual.errores = errores; const antes = verificaciones;
    mandar({ t: 'inicio', prueba: numeroPrueba, limite: infoActual.limite });
    const intentar = async (fn) => { try { await fn(); return true; } catch (e) { if (e !== CORTE && !(e && e.interrumpida && errores.length)) errores.push(serializar(e)); return false; } };
    const cuerpo = async () => {
      let sigue = true;
      for (const g of cadena) for (const h of g.hooks.beforeEach) if (sigue) sigue = await intentar(() => h.fn(datos, T_INFO));
      if (sigue) await intentar(() => p.fn(datos, T_INFO));
      for (const g of [...cadena].reverse()) for (const h of g.hooks.afterEach) await intentar(() => h.fn(datos, T_INFO));
    };
    const T_INFO = test.info();
    const nombres2 = Object.keys(p.accesorios);
    const montar = async (i) => {
      if (i >= nombres2.length) return cuerpo();
      const v = p.accesorios[nombres2[i]]; const f = Array.isArray(v) ? v[0] : v;
      if (typeof f !== 'function') { datos[nombres2[i]] = f; return montar(i + 1); }
      await intentar(() => f(datos, async (x) => { datos[nombres2[i]] = x; await montar(i + 1); }, T_INFO));
    };
    await montar(0);
    await llamar('finPrueba', { prueba: numeroPrueba, fallo: errores.length > 0 }).catch(() => {});
    for (let i = 0; i < 2; i++) await new Promise((si) => alCerrar(si, 0)); // deja salir los rechazos que nadie esperó
    for (const e of suaves) errores.push(serializar(e));
    if (p.modo === 'fail') { if (errores.length) errores.length = 0; else errores.push({ mensaje: 'Expected to fail, but passed.' }); }
    return { estado: infoActual.saltada !== null ? 'saltada' : errores.length ? 'fallo' : 'paso', errores, verificaciones: verificaciones - antes };
  }
  async function correr(m) {
    archivos = m.archivos; nombres = Object.keys(archivos); proceso = { env: { ...m.entorno }, platform: 'navegador' };
    for (const r of m.principales) {
      archivoActual = r;
      try { cargar(r); } catch (e) { return mandar({ t: 'fin', error: serializar(e), pruebas: [] }); }
    }
    if (m.exportar) { let v = cargados[m.exportar].exports; v = v.default || v; mandar({ t: 'exportado', valor: JSON.parse(JSON.stringify(v, (k, x) => (x instanceof RegExp ? String(x) : x))) }); }
    if (!pruebas.length && !m.sinPruebas) return mandar({ t: 'fin', error: { mensaje: 'Error: No tests found' }, pruebas: [] });
    corriendo = true;
    let lista = pruebas.filter((p) => !hayOnly || p.modo === 'only');
    if (m.solo !== undefined) lista = lista.filter((_, i) => i === m.solo);
    if (m.invertir) lista.reverse();
    if (m.grep) lista = lista.filter((p) => new RegExp(m.grep).test([p.completo, ...p.etiquetas].join(' ')));
    const resultados = []; const hechos = new Set();
    const deTodos = async (g, tipo, errores) => { for (const h of g.hooks[tipo]) { try { await h.fn({ request: crearRequest({ baseURL: 'http://localhost:3123', ...g.uso }) }, {}); } catch (e) { errores.push(serializar(e)); } } };
    for (const p of lista) {
      numeroPrueba = pruebas.indexOf(p) + 1;
      const ficha2 = { titulo: p.completo, archivo: p.archivo, linea: p.linea, etiquetas: p.etiquetas, anotaciones: p.anotaciones, prueba: numeroPrueba, soloModo: p.modo === 'only' };
      if (p.modo === 'skip') { resultados.push({ ...ficha2, estado: 'saltada', errores: [], verificaciones: 0 }); mandar({ t: 'resultado', r: resultados[resultados.length - 1] }); continue; }
      mandar({ t: 'comienza', r: ficha2 });
      const previos = []; const cadena = []; for (let g = p.grupo; g; g = g.padre) cadena.unshift(g);
      for (const g of cadena) if (!hechos.has(g)) { hechos.add(g); await deTodos(g, 'beforeAll', previos); }
      let r; let reintentos = m.reintentos || 0; for (const g of cadena) if (g.reintentos !== undefined) reintentos = g.reintentos;
      for (let i = 0; i <= reintentos; i++) {
        r = previos.length ? { estado: 'fallo', errores: previos, verificaciones: 0 } : await correrUna(p, i);
        if (r.estado !== 'fallo') { if (i > 0) r.inestable = true; break; }
      }
      resultados.push({ ...ficha2, ...r }); mandar({ t: 'resultado', r: resultados[resultados.length - 1] });
    }
    for (const g of [...hechos].reverse()) await deTodos(g, 'afterAll', []);
    mandar({ t: 'fin', pruebas: resultados });
  }

  self.onmessage = (ev) => {
    puerto = ev.ports[0];
    puerto.onmessage = (m) => {
      const d = m.data; if (d.ahora !== undefined) ahora = d.ahora; if (d.url && pagina) pagina.__url(d.url);
      if (d.t === 'listo') { const p = pendientes.get(d.id); pendientes.delete(d.id); if (p) { if (d.error) { const E = { TimeoutError: Error, TypeError }[d.error.nombre] || Error; const e = new E(d.error.mensaje); e.name = d.error.nombre || 'Error'; e.donde = p.donde; e.interrumpida = d.error.interrumpida; e.sinPrefijo = d.error.sinPrefijo; p.no(e); } else p.si(d.valor); } }
      else if (d.t === 'correr') correr(d).catch((e) => mandar({ t: 'fin', error: serializar(e), pruebas: [] }));
      else if (d.t === 'ruta') atenderRuta(d).catch((e) => { if (e && e.interrumpida) return; if (infoActual && infoActual.errores) infoActual.errores.push(serializar(e)); llamar('resolverRuta', { n: d.n, accion: 'abort', datos: {} }).catch(() => {}); });
      else if (d.t === 'respuesta') { for (const x of [...esperasRespuesta]) { const r = crearRespuesta(d.r, d.r.metodo); if (typeof x.filtro === 'function' ? x.filtro(r) : coincide(x.filtro, r.url())) { esperasRespuesta = esperasRespuesta.filter((y) => y !== x); llamar('soltarRespuesta', { id: x.id }).then(() => {}, () => {}); x.si(r); } } }
      colaQuieto.push(1); canal.port2.postMessage(0);
    };
    puerto.postMessage({ t: 'vivo' });
  };
  self.addEventListener('unhandledrejection', (ev) => { ev.preventDefault(); if (ev.reason && ev.reason.interrumpida) return; if (infoActual && infoActual.errores) infoActual.errores.push(serializar(ev.reason)); });
};
