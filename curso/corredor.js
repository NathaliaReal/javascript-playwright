// Muestra una ejecución: pasos en vivo, pantalla simulada, resultados y errores.
window.Corredor = (function () {
  const esc = Resaltar.esc;
  const enLinea = (t) => esc(t).replace(/`` (.+?) ``/g, '<code>$1</code>').replace(/`([^`]+)`/g, '<code>$1</code>');
  const ICONO = { paso: ['✓', 'Pasó'], fallo: ['✗', 'Falló'], saltada: ['–', 'Saltada'], corre: ['…', 'Corriendo'] };
  let activo = null;

  function errorHtml(e, archivos, propio) {
    const codigo = archivos && archivos[e.archivo]; const oculto = /comprobacion\.spec/.test(e.archivo || '');
    return `<div class="error"><p class="error-donde">${e.linea && !oculto ? `<button type="button" class="enlace" data-linea="${e.linea}" data-archivo="${esc(e.archivo || '')}">Línea ${e.linea}${e.archivo && e.archivo !== propio ? ' de ' + esc(e.archivo) : ''}</button> · ` : ''}Mensaje original:</p><pre lang="en" translate="no">${esc(e.mensaje)}</pre><p class="error-es"><strong>En español:</strong> ${enLinea(explicarError(e.mensaje, codigo, e.linea))}</p></div>`;
  }
  function resultadoHtml(r, archivos, propio) {
    if (r.error) return `<p class="titular ${r.error.cancelada ? '' : 'mal'}"><span aria-hidden="true">✗</span> ${r.error.cancelada ? 'Ejecución detenida.' : r.error.sintaxis ? 'El código no alcanzó a correr.' : 'La ejecución se detuvo.'}</p>${r.error.cancelada ? '' : errorHtml(r.error, archivos, propio)}${consola(r)}`;
    const n = (s) => r.pruebas.filter((p) => p.estado === s).length; const p = [n('paso') && `${n('paso')} ${n('paso') === 1 ? 'pasó' : 'pasaron'}`, n('fallo') && `${n('fallo')} ${n('fallo') === 1 ? 'falló' : 'fallaron'}`, n('saltada') && `${n('saltada')} ${n('saltada') === 1 ? 'saltada' : 'saltadas'}`].filter(Boolean).join(' · ');
    return `<p class="titular ${n('fallo') ? 'mal' : 'bien'}"><span aria-hidden="true">${n('fallo') ? '✗' : '✓'}</span> ${p}</p><ul class="pruebas">${r.pruebas.map((x) => `<li class="${x.estado}"><p><span class="estado"><span aria-hidden="true">${ICONO[x.estado][0]}</span> ${ICONO[x.estado][1]}</span> ${esc(x.titulo)}${x.inestable ? ' <em>(inestable: falló y luego pasó)</em>' : ''}</p>${x.errores.map((e) => errorHtml(e, archivos, propio)).join('')}</li>`).join('')}</ul>${consola(r)}`;
  }
  const consola = (r) => (r.consola && r.consola.length ? `<details open><summary>Consola</summary><pre>${esc(r.consola.join('\n'))}</pre></details>` : '');

  /* c: { archivos(), propio, marcar(n), irA(n), opciones } */
  function crear(c) {
    const raiz = document.createElement('div'); raiz.className = 'corredor'; raiz.hidden = true;
    raiz.innerHTML = '<div class="dos"><figure class="pantalla" hidden><figcaption><span class="chip">Pantalla simulada</span> <span class="url">about:blank</span></figcaption><iframe title="Pantalla inventada del corresponsal"></iframe></figure><ol class="pasos" aria-label="Pasos de la prueba"></ol></div><div class="salida" aria-live="polite"></div>';
    const pasosEl = raiz.querySelector('.pasos'); const salida = raiz.querySelector('.salida'); const fig = raiz.querySelector('figure'); const url = raiz.querySelector('.url');
    raiz.addEventListener('click', (ev) => { const b = ev.target.closest('[data-linea]'); if (b && c.irA && (!b.dataset.archivo || b.dataset.archivo === c.propio)) c.irA(+b.dataset.linea); });
    async function correr() {
      if (activo) activo.fn && activo.fn(); const archivos = c.archivos(); const cancelar = {}; activo = cancelar;
      raiz.hidden = false; raiz.querySelector('.dos').hidden = false; pasosEl.innerHTML = ''; salida.innerHTML = '<p class="titular">Ejecutando… <button type="button" class="chico" data-parar>Detener</button></p>';
      salida.querySelector('[data-parar]').onclick = () => cancelar.fn && cancelar.fn();
      const conPantalla = Object.values(archivos).some((x) => /\bpage\b/.test(x)); fig.hidden = !conPantalla; raiz.querySelector('.dos').classList.toggle('solo', !conPantalla); c.marcar && c.marcar(0);
      const vistos = new Map();
      const r = await Ejecutor.ejecutar({ archivos, ...(c.opciones || {}), marco: conPantalla ? raiz.querySelector('iframe') : undefined, ritmo: conPantalla ? 0.35 : 0.15, pausaVisual: conPantalla ? 380 : 120, cancelar, alUrl: (u) => { url.textContent = u; },
        alPaso: (x) => {
          if (x.consola !== undefined || x.resultado) return;
          if (x.comienza) { const li = document.createElement('li'); li.className = 'nombre'; li.textContent = x.comienza.titulo; pasosEl.append(li); return; }
          let li = vistos.get(x); if (!li) { li = document.createElement('li'); vistos.set(x, li); pasosEl.append(li); }
          const i = { corre: '…', bien: '✓', mal: '✗', suelto: '?' }[x.estado]; li.className = x.estado; li.innerHTML = `<span aria-hidden="true">${i}</span> <code>${esc(x.texto)}</code>${x.nota ? ` <small>${esc(x.nota)}</small>` : ''}${x.estado === 'mal' ? '<span class="oculto"> falló</span>' : ''}`; pasosEl.scrollTop = pasosEl.scrollHeight;
        } });
      if (activo !== cancelar) return r; activo = null;
      salida.innerHTML = resultadoHtml(r, archivos, c.propio); raiz.querySelector('.dos').hidden = !pasosEl.children.length; salida.scrollIntoView({ block: 'nearest' });
      const e = r.error || r.pruebas.flatMap((p) => p.errores)[0]; if (e && e.linea && (!e.archivo || e.archivo === c.propio)) c.marcar && c.marcar(e.linea);
      return r;
    }
    return { raiz, correr, mostrar(html) { raiz.hidden = false; salida.innerHTML = html; }, ocultarPasos(si) { raiz.querySelector('.dos').hidden = si; } };
  }
  return { crear, resultadoHtml, enLinea };
})();
