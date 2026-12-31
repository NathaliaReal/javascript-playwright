// Certificado de finalización y reporte de avance. Todo se genera en este navegador.
window.Certificado = (function () {
  const P = Progreso; const C = CONTENIDO; const AUTORIA = 'Creado por Nathalia Real · QA Tech Leader'; const CURSO = 'Primeros pasos en automatización con Playwright';
  const FRASE = 'Certifica que esta persona ya sabe que verde no siempre significa que funciona.'; const ACLARA = 'Constancia de este curso independiente. No es una certificación oficial de Playwright.';
  const TINTA = '#1d1f27'; const TENUE = '#5a5d69'; const ACENTO = '#e3087e'; const LINEA = '#d3d4da'; const FONDO = '#f5f5f7'; const BIEN = '#1a7431';
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const fechaLarga = (f) => { const [a, m, d] = f.split('-').map(Number); return `${d} de ${MESES[m - 1]} de ${a}`; };
  const PARTES = [['P', 'Predice'], ['E1', 'Ejercicio 1'], ['E2', 'Ejercicio 2'], ['E3', 'Ejercicio 3'], ['E4', 'Ejercicio 4'], ['R', 'Revisa como líder']];
  const limpiarNombre = (t) => t.normalize('NFC').replace(/[\p{Cc}\p{Cf}]/gu, ' ').replace(/\s+/g, ' ').trim();
  function revisarNombre(t) { const n = limpiarNombre(t); if (!/\p{L}/u.test(n)) return { nombre: n, error: 'Escribe tu nombre para generar el documento.' }; if (n.length > 80) return { nombre: n, error: 'El nombre admite hasta 80 caracteres.' }; const f = [...new Set([...Pdf.faltantes(n), ...Pdf.faltantes(n, 'cursiva')])]; return { nombre: n, error: f.length ? `La letra del documento no incluye: ${f.join(' ')}. Escríbelo con el alfabeto latino.` : '' }; }

  function requisitos() {
    const pendientes = C.lecciones.map((l) => ({ n: l.n, titulo: l.titulo, faltan: PARTES.filter(([k]) => !P.e.resueltos[`L${l.n}.${k}`]).map(([, t]) => t) })).filter((l) => l.faltan.length);
    return { pendientes, actividades: pendientes.reduce((s, l) => s + l.faltan.length, 0), detectados: P.e.proyecto ? P.e.proyecto.detectados : null, minimo: P.MINIMO_DEFECTOS, cumple: P.cumple() && !!P.e.finalizado };
  }

  // ---------- Certificado: carta horizontal ----------
  const NOCHE = '#0b0a0d'; const BLANCO = '#ffffff'; const GRIS = '#b4b0bb'; const GRISES = '#8f8a98'; const ROSA = '#ff4fae'; const HILO = '#2b2630'; const VINO = '#2a0f1f';
  function paginasCertificado(nombre) {
    if (!requisitos().cumple) throw new Error('El certificado todavía no está habilitado.'); const r = revisarNombre(nombre); if (r.error) throw new Error(r.error);
    const W = 792; const H = 612; const X = W / 2; const p = Pdf.pagina(W, H); const f = P.e.finalizado; const x = P.e.proyecto; const centro = (s, y, op) => p.texto(s, X, y, { alinear: 'centro', ...op });
    // Fondo: noche, dos resplandores y una trama de puntos que se apaga hacia los lados.
    p.rect(0, 0, W, H, NOCHE).brillo(W, 0, 430, ['#4d1131', '#2a0f1f', '#150c14', NOCHE]).brillo(0, H, 400, ['#450f2c', '#260e1c', '#140b13', NOCHE]);
    const mezcla = (t) => '#' + [[0x0b, 0x6a], [0x0a, 0x3a], [0x0d, 0x55]].map(([a, b]) => Math.round(a + (b - a) * t).toString(16).padStart(2, '0')).join('');
    for (let dx = -16; dx <= 16; dx++) for (let dy = 0; dy < 9; dy++) { const t = 1 - Math.hypot(dx / 16, dy / 9); if (t > 0.08) p.circulo(X + dx * 14, 26 + dy * 14, 0.75, { relleno: mezcla(t * 0.6) }); }
    // Dos ventanas del navegador asoman por los bordes, con un elemento localizado.
    const ventana = (vx, vy, w, h, elegido) => {
      p.caja(vx, vy, w, h, 9, { relleno: '#130a11', linea: '#4a1c35', grosor: 1 }).trazo([['M', vx, vy + 20], ['L', vx + w, vy + 20]], { linea: '#4a1c35' }); [0, 1, 2].forEach((i) => p.circulo(vx + 13 + i * 9, vy + 10, 2.2, { relleno: '#5e2243' }));
      for (let i = 0; i < 5; i++) { const y = vy + 34 + i * 20; if (i === elegido) p.caja(vx + 12, y - 5, w - 24, 18, 3, { linea: '#a8226b', grosor: 1, guion: [3, 2.5] }); p.caja(vx + 18, y, (w - 36) * [0.9, 0.62, 0.78, 0.5, 0.7][i], 7, 3.5, { relleno: i === elegido ? '#6b1a47' : '#2f1524' }); }
    };
    // Marco y pestaña
    p.caja(18, 18, W - 36, H - 36, 14, { linea: '#3a2230', grosor: 1 }).rect(X - 42, 16.5, 84, 3, ROSA);
    ventana(-78, 226, 150, 142, 2); ventana(W - 74, 196, 150, 142, 1);
    // Encabezado
    centro('CURSO INTERACTIVO · AUTOMATIZACIÓN DE PRUEBAS', 58, { tam: 9.5, negrita: true, color: GRIS, aire: 0.9 }); centro('CERTIFICADO DE FINALIZACIÓN', 88, { tam: 16, letra: 'codigo', color: ROSA, aire: 1.5 }); centro('Se otorga a', 119, { tam: 11, color: GRIS });
    // El nombre va dentro de un recuadro de localizador. Se reduce hasta caber; si es muy largo, usa dos renglones.
    const ancho = 540; let tam = 44; let filas; while (tam > 24 && Pdf.medir(r.nombre, tam, 'cursiva') > ancho) tam -= 1; filas = Pdf.renglones(r.nombre, ancho, tam, 'cursiva'); if (filas.length > 1) { tam = 25; while (tam > 9 && (filas = Pdf.renglones(r.nombre, ancho, tam, 'cursiva')).length > 2) tam -= 1; }
    const mitad = Math.max(130, Math.max(...filas.map((s) => Pdf.medir(s, tam, 'cursiva'))) / 2 + 26); const y1 = 136; const y2 = 206; p.caja(X - mitad, y1, mitad * 2, y2 - y1, 3, { relleno: '#1c0d17', linea: ROSA, grosor: 1.1, guion: [5, 3.5] });
    for (const a of [X - mitad, X + mitad]) for (const b of [y1, y2]) p.rect(a - 3, b - 3, 6, 6, ROSA);
    const paso = tam * 1.12; filas.forEach((s, i) => centro(s, 171 + tam * 0.27 + (i - (filas.length - 1) / 2) * paso, { tam, letra: 'cursiva', color: BLANCO }));
    // Qué logró
    centro('Completó satisfactoriamente el curso', 236, { tam: 12, color: GRIS }); centro(CURSO, 260, { tam: 18, negrita: true, color: BLANCO }); centro(`${C.lecciones.length} lecciones y un proyecto final con pruebas de API y de pantalla.`, 281, { tam: 12, color: GRIS });
    // Los módulos, como los pasos de una prueba que pasó
    const px = (i) => X + (i - (C.modulos.length - 1) / 2) * 118; const ly = 318; p.trazo([['M', px(0), ly], ['L', px(C.modulos.length - 1), ly]], { linea: '#8f1d5b', grosor: 1.4 });
    C.modulos.forEach((m, i) => { p.circulo(px(i), ly, 10, { relleno: VINO, linea: ROSA, grosor: 1.3 }).trazo([['M', px(i) - 4, ly + 0.3], ['L', px(i) - 1.2, ly + 3.2], ['L', px(i) + 4.2, ly - 3.2]], { linea: BLANCO, grosor: 1.6, redondo: true }); Pdf.renglones(m.titulo, 102, 9.5, false).forEach((s, k) => p.texto(s, px(i), ly + 26 + k * 12, { tam: 9.5, color: '#d9d6de', alinear: 'centro' })); });
    // Defectos detectados
    p.caja(X - 158, 382, 316, 34, 10, { relleno: '#1f0e19', linea: '#8f1d5b' }).texto('DEFECTOS DETECTADOS', X - 142, 402.5, { tam: 9, letra: 'codigo', color: GRIS, aire: 0.4 });
    for (let i = 0; i < x.total; i++) p.circulo(X + 3 + i * 11.5, 399, 3.6, i < x.detectados ? { relleno: ROSA } : { linea: '#7d4a65', grosor: 1 }); p.texto(`${x.detectados} de ${x.total}`, X + 143, 403.5, { tam: 13, negrita: true, color: BLANCO, alinear: 'der' });
    centro(FRASE, 445, { tam: 13.5, letra: 'cursiva', color: '#f3b6d6' });
    // Pie
    p.rect(76, 468, W - 152, 0.75, HILO); const dato = (t, v, dx, op) => { p.texto(t, dx, 490, { tam: 8, letra: 'codigo', color: GRISES, aire: 0.8, alinear: 'centro' }); p.texto(v, dx, 511, { tam: 12, letra: 'codigo', color: BLANCO, alinear: 'centro', ...op }); };
    dato('CREADO POR', 'Nathalia Real', 186, { letra: 'cursiva', tam: 16 }); p.texto('QA Tech Leader', 186, 526, { tam: 9.5, color: GRIS, alinear: 'centro' }); dato('FECHA', fechaLarga(f.fecha), 384); dato('IDENTIFICADOR', f.codigo, 566); for (const a of [283, 482]) p.rect(a, 480, 0.75, 48, HILO);
    p.texto(ACLARA, X - 40, 560, { tam: 8.5, color: GRISES, alinear: 'centro' });
    // Sello: una marca alrededor por cada lección
    const sx = 700; const sy = 524; for (let i = 0; i < C.lecciones.length; i++) { const a = (i / C.lecciones.length) * Math.PI * 2 - Math.PI / 2; p.trazo([['M', sx + Math.cos(a) * 38, sy + Math.sin(a) * 38], ['L', sx + Math.cos(a) * 44, sy + Math.sin(a) * 44]], { linea: ROSA, grosor: 2, redondo: true }); }
    p.brillo(sx, sy, 30, ['#ff5cb5', '#f22a93', '#d50a76', '#a00658']).circulo(sx, sy, 30, { linea: '#ff9fd2', grosor: 0.8 }).trazo([['M', sx - 12, sy + 1], ['L', sx - 3.5, sy + 9.5], ['L', sx + 13, sy - 9.5]], { linea: BLANCO, grosor: 4.4, redondo: true });
    return [p];
  }

  // ---------- Reporte: carta vertical ----------
  function datosReporte() {
    const hecha = (id) => (P.e.resueltos[id] ? 1 : 0); const suma = (l, f) => l.reduce((s, x) => s + f(x), 0);
    const lecciones = C.lecciones.map((l) => { const ids = P.deLeccion(l.n); return { n: l.n, titulo: l.titulo, actividades: P.hechas(ids), totalActividades: ids.length, ejercicios: suma(l.ejercicios, (e) => hecha(e.id)), totalEjercicios: l.ejercicios.length, pistas: suma(l.ejercicios, (e) => P.e.pistas[e.id] || 0), estado: { 'sin-empezar': 'Sin empezar', 'en-curso': 'En curso', terminada: 'Terminada' }[P.estadoDe(ids, 'L' + l.n)] }; });
    const modulos = C.modulos.map((m) => { const ls = lecciones.filter((l) => m.lecciones.includes(l.n)); const t = (k) => suma(ls, (l) => l[k]); return { titulo: `${m.n}. ${m.titulo}`, terminadas: ls.filter((l) => l.actividades === l.totalActividades).length, lecciones: ls.length, actividades: t('actividades'), totalActividades: t('totalActividades'), ejercicios: t('ejercicios'), totalEjercicios: t('totalEjercicios'), pistas: t('pistas') }; });
    const t = (k) => suma(lecciones, (l) => l[k]); return { lecciones, modulos, ejercicios: t('ejercicios'), totalEjercicios: t('totalEjercicios'), pistas: t('pistas'), actividades: P.hechas(P.todas()), totalActividades: P.todas().length, porcentaje: P.porcentaje(), proyecto: P.e.proyecto, partes: ['Diseño de casos', 'Pruebas', 'Reporte de defectos'].map((x, i) => [x, !!hecha('PF.' + (i + 1))]) };
  }
  function paginasReporte(nombre, hoy = P.hoy()) {
    const r = revisarNombre(nombre); if (r.error) throw new Error(r.error); const d = datosReporte(); const W = 612; const H = 792; const M = 48; const ancho = W - M * 2; const FIN = H - 72; const ps = []; let p; let y;
    const hoja = () => { p = Pdf.pagina(W, H); ps.push(p); p.rect(0, 0, W, 8, TINTA).rect(0, 8, W, 3, ACENTO); y = 44; if (ps.length > 1) { p.texto(`Reporte de avance · ${CURSO}`, M, 34, { tam: 9, color: TENUE }); y = 62; } };
    const cabe = (h) => { if (y + h > FIN) { hoja(); return false; } return true; };
    const titulo = (t, sigue) => { cabe(38 + sigue); y += 26; p.texto(t, M, y, { tam: 13, negrita: true }); y += 10; };
    const tabla = (cols, filas) => {
      const fila = (celdas, op) => { let x = M; cols.forEach(([, w, der], i) => { p.texto(String(celdas[i]), der ? x + w - 6 : x + 6, y + 12, { tam: 9, alinear: der ? 'der' : 'izq', ...op, color: celdas[i] === 'Terminada' || celdas[i] === 'Resuelta' ? BIEN : (op && op.color) || TINTA }); x += w; }); y += 17; p.rect(M, y - 0.5, ancho, 0.5, LINEA); };
      const cab = () => { p.rect(M, y, ancho, 17, FONDO); fila(cols.map((c) => c[0]), { negrita: true, color: TENUE }); }; cab(); for (const f of filas) { if (!cabe(18)) cab(); fila(f); }
    };
    hoja(); p.texto('Reporte de avance', M, 50, { tam: 22, negrita: true }); p.texto(CURSO, M, 68, { tam: 11, color: TENUE }); y = 94;
    const filas = Pdf.renglones(r.nombre, ancho, 14, true); for (const s of filas) { p.texto(s, M, y, { tam: 14, negrita: true }); y += 17; } p.texto(`Fecha del reporte: ${fechaLarga(hoy)}`, M, y, { tam: 10, color: TENUE }); y += 14;
    p.rect(M, y, ancho, 62, FONDO); const q = (ancho - 24) / 4; [['Avance total', `${d.porcentaje} %`], ['Actividades', `${d.actividades} de ${d.totalActividades}`], ['Ejercicios resueltos', `${d.ejercicios} de ${d.totalEjercicios}`], ['Pistas usadas', String(d.pistas)]].forEach(([a, b], i) => { p.texto(a, M + 12 + i * q, y + 18, { tam: 9, color: TENUE }); p.texto(b, M + 12 + i * q, y + 37, { tam: 15, negrita: true }); });
    p.rect(M + 12, y + 47, ancho - 24, 5, LINEA); if (d.actividades) p.rect(M + 12, y + 47, ((ancho - 24) * d.actividades) / d.totalActividades, 5, ACENTO); y += 66;
    titulo('Progreso por módulo', 17 * (d.modulos.length + 1)); tabla([['Módulo', 176], ['Lecciones', 76, 1], ['Actividades', 88, 1], ['Ejercicios', 88, 1], ['Pistas', 88, 1]], d.modulos.map((m) => [m.titulo, `${m.terminadas} de ${m.lecciones}`, `${m.actividades} de ${m.totalActividades}`, `${m.ejercicios} de ${m.totalEjercicios}`, m.pistas]));
    titulo('Proyecto final', 92); tabla([['Parte', 340], ['Estado', 176, 1]], d.partes.map(([a, b]) => [a, b ? 'Resuelta' : 'Pendiente']));
    const x = d.proyecto; y += 15; p.texto(x ? `Mejor resultado: ${x.detectados} de ${x.total} defectos detectados y ${x.alarmas === 1 ? '1 falsa alarma' : `${x.alarmas} falsas alarmas`} (${fechaLarga(P.fechaLocal(x.fecha))}).` : 'Las pruebas del proyecto todavía no se han evaluado.', M, y, { tam: 10 }); y += 4;
    titulo('Detalle por lección', 17 * (d.lecciones.length + 1) + 40); tabla([['Lección', 244], ['Estado', 80], ['Ejercicios', 96, 1], ['Pistas', 96, 1]], d.lecciones.map((l) => [`${l.n}. ${l.titulo}`, l.estado, `${l.ejercicios} de ${l.totalEjercicios}`, l.pistas]));
    const notas = [...Pdf.renglones('Cada lección tiene 6 actividades: una predicción, cuatro ejercicios y una revisión. Los datos salen del avance guardado en el navegador de esta persona y nadie los verificó de forma externa.', ancho, 9, false)]; cabe(12 + notas.length * 12); y += 16; for (const s of notas) { p.texto(s, M, y, { tam: 9, color: TENUE }); y += 12; }
    ps.forEach((z, i) => { z.rect(M, H - 52, ancho, 0.5, LINEA); z.texto(AUTORIA, M, H - 36, { tam: 9, negrita: true }); z.texto('Constancia de avance de este curso. No es una certificación oficial de Playwright.', M, H - 23, { tam: 8, color: TENUE }); z.texto(`Página ${i + 1} de ${ps.length}`, W - M, H - 36, { tam: 9, color: TENUE, alinear: 'der' }); });
    return ps;
  }
  const documento = (tipo, nombre) => { const cert = tipo === 'certificado'; const paginas = cert ? paginasCertificado(nombre) : paginasReporte(nombre); return { paginas, archivo: `${tipo}-playwright-${cert ? P.e.finalizado.fecha : P.hoy()}`, titulo: `${cert ? 'Certificado de finalización' : 'Reporte de avance'}: ${CURSO}` }; };
  async function generar(tipo, nombre, formato) { const d = documento(tipo, nombre); return { nombre: `${d.archivo}.${formato}`, blob: formato === 'pdf' ? await Pdf.pdf(d.paginas, { titulo: d.titulo, autor: 'Nathalia Real' }) : await Pdf.imagen(d.paginas) }; }

  // ---------- Página ----------
  function pantalla(raiz, { esc, avisar }) {
    const r = requisitos(); const okL = !r.actividades; const okP = r.detectados !== null && r.detectados >= r.minimo; const marca = (ok) => `<span class="${ok ? 'bien' : 'mal'}">${ok ? '✓ Cumplido' : '✗ Falta'}</span>`; const total = DEFECTOS_PROYECTO.length;
    raiz.innerHTML = `<h1>Certificado y reporte</h1><p>Se generan en este navegador. Tu nombre y tu avance no se envían a ningún servidor.</p>
      <section class="ejercicio" id="nombre-doc"><h2>Tu nombre</h2><label for="nombre">Como debe aparecer en los documentos</label><input id="nombre" type="text" maxlength="80" autocomplete="name" aria-describedby="error-nombre"><p id="error-nombre" aria-live="polite"></p><p class="tenue">Puedes corregirlo cuando quieras: la fecha y el código del certificado no cambian. Se guarda aquí y también va en el archivo de «Exportar avance».</p></section>
      <section class="ejercicio" id="certificado"><h2>Certificado de finalización</h2><p>Se habilita al completar todas las lecciones y detectar al menos ${r.minimo} de los ${total} defectos del proyecto final. Es una constancia de este curso, no una certificación oficial de Playwright.</p>
        <ul class="requisitos"><li data-req="lecciones">${marca(okL)} <strong>Lecciones:</strong> ${okL ? `las ${C.lecciones.length} están completas.` : `${r.actividades === 1 ? 'falta 1 actividad' : `faltan ${r.actividades} actividades`} en ${r.pendientes.length === 1 ? '1 lección' : `${r.pendientes.length} lecciones`}.`}${okL ? '' : `<details${r.pendientes.length < 5 ? ' open' : ''}><summary>Ver qué falta</summary><ul>${r.pendientes.map((l) => `<li><a href="#/leccion/${l.n}">${l.n}. ${esc(l.titulo)}</a>: ${l.faltan.length === 6 ? 'todo' : l.faltan.join(', ')}</li>`).join('')}</ul></details>`}</li>
        <li data-req="proyecto">${marca(okP)} <strong>Proyecto final:</strong> ${r.detectados === null ? `todavía no has evaluado tus pruebas. Debes detectar al menos ${r.minimo} de ${total} defectos.` : okP ? `detectaste ${r.detectados} de ${total} defectos.` : `tu mejor resultado es ${r.detectados} de ${total} defectos. ${r.minimo - r.detectados === 1 ? 'Falta detectar al menos 1 más' : `Faltan al menos ${r.minimo - r.detectados} más`}.`}${okP ? '' : ' <a href="#/proyecto">Ir al proyecto</a>'}</li></ul><div class="doc" data-doc="certificado"></div></section>
      <section class="ejercicio" id="reporte"><h2>Reporte de avance</h2><p>Disponible en cualquier momento, para guardarlo o compartirlo. Incluye las pistas que has abierto en cada lección.</p><div class="doc" data-doc="reporte"></div></section>`;
    const campo = raiz.querySelector('#nombre'); const error = raiz.querySelector('#error-nombre'); campo.value = P.e.nombre; const docs = [...raiz.querySelectorAll('.doc')].filter((d) => d.dataset.doc === 'reporte' || r.cumple); if (!r.cumple) raiz.querySelector('[data-doc=certificado]').remove();
    for (const d of docs) {
      const tipo = d.dataset.doc; d.innerHTML = `<div class="vista" hidden><p class="tenue">Vista previa</p><canvas role="img"></canvas></div><p class="espera">Escribe tu nombre para ver la vista previa.</p><div class="botones"><button type="button" class="principal" data-f="pdf">Descargar PDF</button><button type="button" data-f="png">Guardar imagen</button></div>`;
      d.querySelectorAll('[data-f]').forEach((b) => { b.onclick = async () => { b.disabled = true; try { const x = await generar(tipo, campo.value, b.dataset.f); const a = document.createElement('a'); a.href = URL.createObjectURL(x.blob); a.download = x.nombre; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); avisar(`Listo: ${x.nombre}`); } catch (e) { avisar('No se pudo generar: ' + e.message, 'mal'); } pintar(); }; });
    }
    let turno = 0;
    async function pintar() {
      const yo = ++turno; const v = revisarNombre(campo.value); error.textContent = v.nombre && v.error ? v.error : ''; campo.setAttribute('aria-invalid', String(!!(v.nombre && v.error)));
      for (const d of docs) {
        d.querySelectorAll('[data-f]').forEach((b) => { b.disabled = !!v.error; }); d.querySelector('.vista').hidden = !!v.error; d.querySelector('.espera').hidden = !v.error; if (v.error) continue;
        const c = d.querySelector('canvas'); const x = documento(d.dataset.doc, v.nombre); const nuevo = await Pdf.dibujar(x.paginas, 2, undefined, 12); if (yo !== turno || !c.isConnected) return;
        c.width = nuevo.width; c.height = nuevo.height; c.getContext('2d').drawImage(nuevo, 0, 0); c.setAttribute('aria-label', `${x.titulo}. ${x.paginas.flatMap((p) => p.ops.filter((o) => o.t === 'texto').map((o) => o.s)).join('. ')}`);
      }
    }
    campo.oninput = () => { P.e.nombre = limpiarNombre(campo.value).slice(0, 80); P.guardar(); pintar(); }; return pintar();
  }
  return { requisitos, revisarNombre, paginasCertificado, paginasReporte, datosReporte, generar, pantalla, fechaLarga };
})();
