// Dibuja páginas y las entrega como PDF o como imagen, sin servidor ni librerías.
// Las medidas van en puntos (1/72 de pulgada) y el origen está arriba a la izquierda.
window.Pdf = (function () {
  const aBytes = (b64) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  function leerFuente(datos) {
    const v = new DataView(datos.buffer); const tabla = {};
    for (let i = 0; i < v.getUint16(4); i++) { const p = 12 + i * 16; tabla[String.fromCharCode(...datos.subarray(p, p + 4))] = v.getUint32(p + 8); }
    const em = v.getUint16(tabla.head + 18); const k = 1000 / em; const n = v.getUint16(tabla.hhea + 34); const total = v.getUint16(tabla.maxp + 4);
    const anchos = Array.from({ length: total }, (_, g) => v.getUint16(tabla.hmtx + Math.min(g, n - 1) * 4) * k);
    const mapa = new Map(); let s4 = 0;
    for (let i = 0; i < v.getUint16(tabla.cmap + 2); i++) { const s = tabla.cmap + v.getUint32(tabla.cmap + 8 + i * 8); if (v.getUint16(s) === 4) s4 = s; }
    const seg = v.getUint16(s4 + 6) / 2;
    for (let i = 0; i < seg; i++) {
      const fin = v.getUint16(s4 + 14 + i * 2); const ini = v.getUint16(s4 + 16 + (seg + i) * 2); const delta = v.getUint16(s4 + 16 + (2 * seg + i) * 2); const pr = s4 + 16 + (3 * seg + i) * 2; const r = v.getUint16(pr);
      for (let c = ini; c <= fin && c < 0xffff; c++) { let g = r ? v.getUint16(pr + r + (c - ini) * 2) : c; if (g || !r) g = (g + delta) & 0xffff; if (g) mapa.set(c, g); }
    }
    const h = (o) => Math.round(v.getInt16(tabla.head + o) * k);
    return { datos, anchos, mapa, caja: [36, 38, 40, 42].map(h), sube: Math.round(v.getInt16(tabla.hhea + 4) * k), baja: Math.round(v.getInt16(tabla.hhea + 6) * k) };
  }
  let F; const fuentes = () => F || (F = { normal: leerFuente(aBytes(FUENTES_PDF.normal)), negrita: leerFuente(aBytes(FUENTES_PDF.negrita)) });
  const fuente = (negrita) => fuentes()[negrita ? 'negrita' : 'normal'];
  const medir = (s, tam, negrita) => { const f = fuente(negrita); let w = 0; for (const c of s) w += f.anchos[f.mapa.get(c.codePointAt(0)) || 0]; return (w * tam) / 1000; };
  const faltantes = (s) => [...new Set([...s].filter((c) => !fuente(true).mapa.has(c.codePointAt(0))))];
  // Reparte un texto en renglones. Una palabra más ancha que el espacio se corta.
  function renglones(s, ancho, tam, negrita) {
    const r = ['']; const cabe = (x) => medir(x, tam, negrita) <= ancho;
    for (const p of s.split(' ')) {
      const junto = r[r.length - 1] ? r[r.length - 1] + ' ' + p : p; if (cabe(junto)) { r[r.length - 1] = junto; continue; }
      if (r[r.length - 1]) r.push(''); for (const c of p) { if (!cabe(r[r.length - 1] + c)) r.push(''); r[r.length - 1] += c; }
    }
    return r;
  }
  function pagina(ancho, alto) {
    const ops = []; const p = { ancho, alto, ops,
      rect: (x, y, w, h, color) => { ops.push({ t: 'rect', x, y, w, h, color }); return p; },
      texto: (s, x, y, { tam = 10, negrita = false, color = '#1d1f27', alinear = 'izq' } = {}) => { const w = medir(s, tam, negrita); ops.push({ t: 'texto', s, x: alinear === 'centro' ? x - w / 2 : alinear === 'der' ? x - w : x, y, tam, negrita, color, w }); return p; } };
    return p;
  }

  // ---------- PDF ----------
  const n2 = (x) => String(Math.round(x * 100) / 100);
  const rgb = (c) => [1, 3, 5].map((i) => n2(parseInt(c.slice(i, i + 2), 16) / 255)).join(' ');
  const utf16 = (s) => '<FEFF' + Array.from({ length: s.length }, (_, i) => s.charCodeAt(i).toString(16).padStart(4, '0')).join('') + '>';
  const hex4 = (x) => x.toString(16).padStart(4, '0');
  async function comprimir(b) { if (typeof CompressionStream === 'undefined') return null; const r = new Response(new Blob([b]).stream().pipeThrough(new CompressionStream('deflate'))); return new Uint8Array(await r.arrayBuffer()); }
  async function pdf(paginas, { titulo, autor }) {
    const enc = new TextEncoder(); const partes = []; let largo = 0; const pos = []; const poner = (x) => { const b = typeof x === 'string' ? enc.encode(x) : x; partes.push(b); largo += b.length; };
    const objetos = []; const nuevo = (x) => { objetos.push(x); return objetos.length; };
    const flujo = async (d, extra = '') => { const b = typeof d === 'string' ? enc.encode(d) : d; const c = await comprimir(b); return nuevo({ dic: `<< ${extra}/Length ${(c || b).length}${c ? ' /Filter /FlateDecode' : ''} >>`, datos: c || b }); };
    const catalogo = nuevo(''); const raiz = nuevo(''); const refs = {};
    for (const [k, nombre] of [['normal', 'CRSNOR+Inter-Regular'], ['negrita', 'CRSNEG+Inter-Bold']]) {
      const f = fuentes()[k]; const archivo = await flujo(f.datos, `/Length1 ${f.datos.length} `);
      const desc = nuevo(`<< /Type /FontDescriptor /FontName /${nombre} /Flags 32 /FontBBox [${f.caja.join(' ')}] /ItalicAngle 0 /Ascent ${f.sube} /Descent ${f.baja} /CapHeight 727 /StemV ${k === 'negrita' ? 140 : 90} /FontFile2 ${archivo} 0 R >>`);
      const cid = nuevo(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${nombre} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${desc} 0 R /CIDToGIDMap /Identity /DW 600 /W [0 [${f.anchos.map(n2).join(' ')}]] >>`);
      const pares = [...new Map([...f.mapa].map(([c, g]) => [g, c]).reverse())]; const grupos = []; for (let i = 0; i < pares.length; i += 100) grupos.push(pares.slice(i, i + 100));
      const uni = await flujo(`/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def /CMapName /Adobe-Identity-UCS def /CMapType 2 def 1 begincodespacerange <0000> <ffff> endcodespacerange\n${grupos.map((g) => `${g.length} beginbfchar\n${g.map(([a, b]) => `<${hex4(a)}> <${hex4(b)}>`).join('\n')}\nendbfchar`).join('\n')}\nendcmap CMapName currentdict /CMap defineresource pop end end`);
      refs[k] = nuevo(`<< /Type /Font /Subtype /Type0 /BaseFont /${nombre} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${uni} 0 R >>`);
    }
    const hijos = [];
    for (const p of paginas) {
      const c = p.ops.map((o) => (o.t === 'rect' ? `${rgb(o.color)} rg ${n2(o.x)} ${n2(p.alto - o.y - o.h)} ${n2(o.w)} ${n2(o.h)} re f` : `BT ${rgb(o.color)} rg /${o.negrita ? 'N' : 'R'} ${n2(o.tam)} Tf 1 0 0 1 ${n2(o.x)} ${n2(p.alto - o.y)} Tm <${[...o.s].map((x) => hex4(fuente(o.negrita).mapa.get(x.codePointAt(0)) || 0)).join('')}> Tj ET`)).join('\n');
      const cont = await flujo(c); hijos.push(nuevo(`<< /Type /Page /Parent ${raiz} 0 R /MediaBox [0 0 ${p.ancho} ${p.alto}] /Contents ${cont} 0 R /Resources << /Font << /R ${refs.normal} 0 R /N ${refs.negrita} 0 R >> >> >>`));
    }
    const info = nuevo(`<< /Title ${utf16(titulo)} /Author ${utf16(autor)} >>`);
    objetos[raiz - 1] = `<< /Type /Pages /Kids [${hijos.map((h) => h + ' 0 R').join(' ')}] /Count ${hijos.length} >>`;
    objetos[catalogo - 1] = `<< /Type /Catalog /Pages ${raiz} 0 R /Lang (es-CO) /ViewerPreferences << /DisplayDocTitle true >> >>`;
    poner('%PDF-1.5\n'); poner(new Uint8Array([37, 226, 227, 207, 211, 10]));
    objetos.forEach((o, i) => { pos.push(largo); poner(`${i + 1} 0 obj\n`); if (o.dic) { poner(o.dic + '\nstream\n'); poner(o.datos); poner('\nendstream'); } else poner(o); poner('\nendobj\n'); });
    const xref = largo; poner(`xref\n0 ${objetos.length + 1}\n0000000000 65535 f \n${pos.map((x) => String(x).padStart(10, '0') + ' 00000 n \n').join('')}trailer\n<< /Size ${objetos.length + 1} /Root ${catalogo} 0 R /Info ${info} 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
    return new Blob(partes, { type: 'application/pdf' });
  }

  // ---------- Imagen y vista previa ----------
  let lista; const cargar = () => lista || (lista = Promise.all(['normal', 'negrita'].map(async (k) => { const f = new FontFace('CursoPDF', fuentes()[k].datos.buffer.slice(0), { weight: k === 'negrita' ? '700' : '400' }); document.fonts.add(await f.load()); })));
  async function dibujar(paginas, escala = 2, canvas = document.createElement('canvas'), espacio = 0) {
    await cargar(); canvas.width = Math.max(...paginas.map((p) => p.ancho)) * escala; canvas.height = (paginas.reduce((s, p) => s + p.alto, 0) + espacio * (paginas.length - 1)) * escala;
    const c = canvas.getContext('2d'); c.fontKerning = 'none'; let y0 = 0; if (espacio) { c.fillStyle = '#d3d4da'; c.fillRect(0, 0, canvas.width, canvas.height); }
    for (const p of paginas) {
      c.setTransform(escala, 0, 0, escala, 0, y0 * escala); c.fillStyle = '#ffffff'; c.fillRect(0, 0, p.ancho, p.alto);
      for (const o of p.ops) { c.fillStyle = o.color; if (o.t === 'rect') c.fillRect(o.x, o.y, o.w, o.h); else { c.font = `${o.negrita ? 700 : 400} ${o.tam}px CursoPDF`; c.fillText(o.s, o.x, o.y); } }
      y0 += p.alto + espacio;
    }
    return canvas;
  }
  const imagen = async (paginas) => { const c = await dibujar(paginas, 2, undefined, paginas.length > 1 ? 12 : 0); return new Promise((si, no) => c.toBlob((b) => (b ? si(b) : no(new Error('No se pudo crear la imagen'))), 'image/png')); };
  return { pagina, medir, renglones, faltantes, pdf, dibujar, imagen };
})();
