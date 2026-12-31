// Pantalla inventada del corresponsal. La usan el proyecto de práctica y el curso.
(function (raiz) {
  const $ = (n) => '$ ' + String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  const limpio = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

  const ESTILOS = `
  *{box-sizing:border-box}body{margin:0;font:16px/1.5 system-ui,sans-serif;color:#1d1f27;background:#f5f5f7}
  header{background:#1d1f27;color:#fff;padding:12px 20px}header strong{display:block}
  nav a{color:#fff;margin-right:14px}main{max-width:720px;margin:0 auto;padding:20px}
  h1{font-size:1.4rem;margin:.2em 0 .8em}h2{font-size:1.1rem}label{display:block;margin:10px 0 4px;font-weight:600}
  label.enlinea{font-weight:400}input,select{font:inherit;padding:8px;border:1px solid #777;border-radius:6px;max-width:100%}
  input[type=checkbox]{width:18px;height:18px;vertical-align:middle}
  button{font:inherit;font-weight:600;padding:8px 14px;border:1px solid #1d1f27;border-radius:6px;background:#fff;color:#1d1f27;margin:10px 8px 0 0;cursor:pointer}
  button.principal{background:#1d1f27;color:#fff}button:disabled{opacity:.45}
  article,section.caja,[role=dialog]{background:#fff;border:1px solid #ccc;border-radius:8px;padding:14px;margin:14px 0}
  [role=dialog]{border:2px solid #1d1f27}[role=alert]{background:#fdeaea;border-left:4px solid #b3261e;padding:10px}
  [role=status]{background:#e7f5ea;border-left:4px solid #1e7a34;padding:10px}table{border-collapse:collapse;width:100%;background:#fff}
  th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}td button{margin:0}dl{display:grid;grid-template-columns:auto 1fr;gap:4px 14px}dt{font-weight:600}dd{margin:0}
  ul.tarjetas{list-style:none;padding:0}ul.tarjetas li{background:#fff;border:1px solid #ccc;border-radius:8px;padding:10px 14px;margin:8px 0}
  ul.tarjetas h3{margin:0;font-size:1rem}`;

  const PAGINAS = {
    '/': ['Corresponsal Punto Ceiba', inicio],
    '/recaudos': ['Recaudos | Punto Ceiba', recaudos],
    '/recargas': ['Recargas | Punto Ceiba', recargas],
    '/retiros': ['Retiros | Punto Ceiba', retiros],
    '/movimientos': ['Movimientos | Punto Ceiba', movimientos],
    '/vitrina': ['Vitrina de localizadores | Punto Ceiba', vitrina],
  };

  // a: { doc, ruta, pedir(metodo, url, cuerpo) -> Promise<{status, cuerpo}>, navegar(ruta) }
  function montarPantalla(a) {
    const { doc } = a;
    const [titulo, pagina] = PAGINAS[a.ruta] || ['Página no encontrada', () => { doc.querySelector('main').innerHTML = '<h1>Página no encontrada</h1>'; }];
    doc.title = titulo;
    doc.documentElement.lang = 'es';
    const estilo = doc.createElement('style');
    estilo.textContent = ESTILOS;
    doc.head.appendChild(estilo);
    doc.body.innerHTML = `<header><strong>Corresponsal Punto Ceiba</strong><nav aria-label="Principal">
      <a href="/">Inicio</a><a href="/recaudos">Recaudos</a><a href="/recargas">Recargas</a><a href="/retiros">Retiros</a><a href="/movimientos">Movimientos</a></nav></header><main></main>`;
    doc.body.addEventListener('click', (ev) => {
      const enlace = ev.target.closest('a[href^="/"]');
      if (enlace && a.navegar) { ev.preventDefault(); a.navegar(enlace.getAttribute('href')); }
    });
    const ayuda = {
      ...a,
      main: doc.querySelector('main'),
      $: (s) => doc.querySelector(s),
      aviso(donde, rol, texto) { donde.innerHTML = `<p role="${rol}">${texto}</p>`; },
      async llamar(metodo, url, cuerpo) {
        try { return await a.pedir(metodo, url, cuerpo); } catch { return { status: 0, cuerpo: { mensaje: 'Sin conexión con el servicio. No repitas la operación: revisa primero Movimientos.' } }; }
      },
    };
    pagina(ayuda);
  }

  function inicio({ main, llamar }) {
    main.innerHTML = `<h1>Bienvenida al corresponsal</h1><section class="caja" aria-label="Saldo del comercio"><h2>Saldo del comercio</h2><p data-testid="saldo">Consultando…</p></section>
      <p>Elige una operación en el menú. Todos los datos son inventados.</p>`;
    llamar('GET', '/api/comercio').then((r) => { main.querySelector('[data-testid=saldo]').textContent = r.status === 200 ? $(r.cuerpo.saldo) : 'No disponible'; });
  }

  function recaudos({ main, llamar, aviso, doc }) {
    main.innerHTML = `<h1>Consulta y pago de recaudos</h1><form><label for="ref">Número de referencia</label>
      <input id="ref" placeholder="Ej.: REF-1001" autocomplete="off"> <button class="principal">Consultar</button></form><div id="resultado"></div><div id="mensaje"></div>`;
    const resultado = main.querySelector('#resultado');
    const mensaje = main.querySelector('#mensaje');
    main.querySelector('form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const ref = main.querySelector('#ref').value.trim();
      resultado.innerHTML = '';
      if (!ref) return aviso(mensaje, 'alert', 'Escribe el número de referencia.');
      mensaje.innerHTML = '<p>Consultando…</p>';
      const r = await llamar('GET', '/api/recaudos/' + encodeURIComponent(ref));
      mensaje.innerHTML = '';
      if (r.status !== 200) return aviso(mensaje, 'alert', limpio(r.cuerpo.mensaje));
      ver(r.cuerpo);
    });
    function ver(d) {
      const pagar = d.valor - (d.descuento || 0);
      resultado.innerHTML = `<article aria-label="Detalle del recaudo"><h2>${limpio(d.convenio.nombre)}</h2><dl>
        <dt>Cliente</dt><dd>${limpio(d.cliente.nombre)}</dd><dt>Valor</dt><dd data-testid="valor">${$(pagar)}</dd><dt>Estado</dt><dd data-testid="estado">${limpio(d.estado)}</dd></dl>
        <button class="principal" id="pagar" ${d.estado === 'PENDIENTE' ? '' : 'disabled'}>Pagar</button></article>`;
      resultado.querySelector('#pagar').addEventListener('click', () => {
        mensaje.innerHTML = `<div role="dialog" aria-label="Confirmar pago"><p>Vas a pagar ${$(pagar)} de ${limpio(d.convenio.nombre)}.</p>
          <button class="principal" id="si">Confirmar</button><button id="no">Cancelar</button></div>`;
        mensaje.querySelector('#no').addEventListener('click', () => { mensaje.innerHTML = ''; });
        mensaje.querySelector('#si').addEventListener('click', async () => {
          resultado.querySelector('#pagar').disabled = true;
          mensaje.innerHTML = '<p>Procesando pago…</p>';
          const r = await llamar('POST', '/api/pagos', { referencia: d.referencia, valor: pagar });
          if (r.status !== 201) return aviso(mensaje, 'alert', limpio(r.cuerpo.mensaje));
          resultado.querySelector('[data-testid=estado]').textContent = 'PAGADO';
          mensaje.innerHTML = `<div role="status"><strong>Pago aprobado</strong><br>Transacción <span data-testid="transaccion">${limpio(r.cuerpo.id)}</span> · Comisión <span data-testid="comision">${$(r.cuerpo.comision)}</span></div>`;
        });
      });
    }
  }

  function recargas({ main, llamar, aviso }) {
    main.innerHTML = `<h1>Recargas de celular</h1><form><label for="cel">Celular</label><input id="cel" inputmode="numeric" placeholder="10 dígitos">
      <label for="op">Operador</label><select id="op"><option value="">Selecciona…</option><option value="andes">Móvil Andes</option><option value="costa">Red Costa</option></select>
      <label for="val">Valor de la recarga</label><input id="val" inputmode="numeric">
      <p><label class="enlinea"><input type="checkbox" id="ok"> El cliente confirmó el número</label></p>
      <button class="principal" id="ir" disabled>Recargar</button></form><div id="mensaje"></div>`;
    const m = main.querySelector('#mensaje');
    const ir = main.querySelector('#ir');
    main.querySelector('#ok').addEventListener('change', (ev) => { ir.disabled = !ev.target.checked; });
    main.querySelector('form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      const celular = main.querySelector('#cel').value.trim();
      const valor = Number(main.querySelector('#val').value);
      if (!main.querySelector('#op').value) return aviso(m, 'alert', 'Selecciona el operador.');
      ir.disabled = true;
      m.innerHTML = '<p>Enviando recarga…</p>';
      const r = await llamar('POST', '/api/recargas', { celular, valor });
      ir.disabled = false;
      if (r.status !== 201) return aviso(m, 'alert', limpio(r.cuerpo.mensaje));
      aviso(m, 'status', `Recarga exitosa de ${$(valor)} al ${limpio(celular)}`);
    });
  }

  function retiros({ main, llamar, aviso }) {
    main.innerHTML = `<h1>Retiro con código</h1><form><label for="cod">Código de un solo uso</label><input id="cod" inputmode="numeric" placeholder="6 dígitos">
      <label for="val">Valor a retirar</label><input id="val" inputmode="numeric"><p><button class="principal" id="ir">Entregar efectivo</button></p></form><div id="mensaje"></div>`;
    const m = main.querySelector('#mensaje');
    main.querySelector('form').addEventListener('submit', async (ev) => {
      ev.preventDefault();
      m.innerHTML = '<p>Validando código…</p>';
      const r = await llamar('POST', '/api/retiros', { codigo: main.querySelector('#cod').value.trim(), valor: Number(main.querySelector('#val').value) });
      if (r.status !== 201) return aviso(m, 'alert', limpio(r.cuerpo.mensaje));
      aviso(m, 'status', `Entrega ${$(r.cuerpo.valor)} al cliente`);
    });
  }

  function movimientos({ main, llamar, aviso }) {
    main.innerHTML = `<h1>Movimientos del día</h1><label for="tipo">Tipo de movimiento</label><select id="tipo"><option value="">Todos</option><option value="PAGO">Pagos</option><option value="RECARGA">Recargas</option><option value="RETIRO">Retiros</option></select>
      <div id="tabla"><p>Cargando movimientos…</p></div><div id="mensaje"></div>`;
    const tabla = main.querySelector('#tabla');
    const m = main.querySelector('#mensaje');
    async function cargar() {
      const tipo = main.querySelector('#tipo').value;
      const r = await llamar('GET', '/api/transacciones' + (tipo ? '?tipo=' + tipo : ''));
      if (r.status !== 200) { tabla.innerHTML = ''; return aviso(m, 'alert', limpio(r.cuerpo.mensaje)); }
      if (!r.cuerpo.length) { tabla.innerHTML = '<p>No hay movimientos.</p>'; return; }
      tabla.innerHTML = `<table><thead><tr><th>Transacción</th><th>Tipo</th><th>Valor</th><th>Estado</th><th>Acción</th></tr></thead><tbody>${r.cuerpo.map((t) => `<tr><td>${limpio(t.id)}</td><td>${limpio(t.tipo)}</td><td>${$(t.valor)}</td><td>${limpio(t.estado)}</td><td><button data-id="${limpio(t.id)}" ${t.estado === 'APROBADA' && t.tipo !== 'RETIRO' ? '' : 'disabled'}>Reversar</button></td></tr>`).join('')}</tbody></table>`;
      tabla.querySelectorAll('button').forEach((b) => b.addEventListener('click', async () => {
        b.disabled = true;
        const x = await llamar('POST', '/api/reversos', { transaccion: b.dataset.id });
        if (x.status !== 201) return aviso(m, 'alert', limpio(x.cuerpo.mensaje));
        await cargar();
        aviso(m, 'status', `Reverso aplicado a ${limpio(b.dataset.id)}`);
      }));
    }
    main.querySelector('#tipo').addEventListener('change', cargar);
    cargar();
  }

  const DIBUJO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="50"><rect width="120" height="50" rx="8" fill="#ddd"/><path d="M15 35h90M25 35V18h70v17" stroke="#1d1f27" stroke-width="3" fill="none"/></svg>');
  function vitrina({ main }) {
    const fila = (nombre, valor, estado) => `<li><h3>${nombre}</h3><p>${valor} · <span class="estado">${estado}</span></p><button>Pagar</button><button>Ver detalle</button></li>`;
    main.innerHTML = `<h1>Vitrina de localizadores</h1><img src="${DIBUJO}" alt="Fachada de la tienda Punto Ceiba" width="120" height="50">
      <p>Hoy atiende <strong>Nubia</strong>. Turno de la mañana.</p>
      <p><input placeholder="Buscar convenio" id="buscar"> <button title="Limpiar búsqueda" aria-label="Limpiar">✕</button></p>
      <label for="correo">Correo para el comprobante</label><input id="correo" type="email">
      <p><label class="enlinea"><input type="checkbox"> Enviar copia</label></p>
      <h2>Recaudos de hoy</h2><ul class="tarjetas">${fila('Acueducto Río Claro', '$ 85.000', 'Pendiente')}${fila('Energía del Valle Alto', '$ 137.500', 'Pendiente')}${fila('Colegio Los Guayacanes', '$ 320.000', 'Pagado')}</ul>
      <h2>Cierre</h2><p>Total del turno: <span data-testid="total-turno" class="x9f3a">$ 542.500</span></p>
      <p><span title="Diferencia entre lo esperado y lo contado">Descuadre: $ 0</span></p><button class="principal">Cerrar turno</button><p id="aviso"></p>`;
    main.addEventListener('click', (ev) => {
      if (ev.target.closest('button')?.textContent === 'Cerrar turno') main.querySelector('#aviso').innerHTML = '<span role="status">Turno cerrado</span>';
    });
  }

  raiz.montarPantalla = montarPantalla;
})(self);
