// Servicio inventado de un corresponsal bancario. Todos los datos son ficticios.
// Este mismo archivo lo usan el proyecto de práctica (Node) y el curso (navegador).
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.crearServicio = fabrica().crearServicio;
})(typeof self !== 'undefined' ? self : this, function () {
  const CONVENIOS = [
    { codigo: '501', nombre: 'Acueducto Río Claro', categoria: 'servicios', activo: true },
    { codigo: '502', nombre: 'Energía del Valle Alto', categoria: 'servicios', activo: true },
    { codigo: '503', nombre: 'Gas Loma Fría', categoria: 'servicios', activo: true },
    { codigo: '601', nombre: 'Colegio Los Guayacanes', categoria: 'educacion', activo: true },
    { codigo: '602', nombre: 'Instituto Nocturno Central', categoria: 'educacion', activo: false },
    { codigo: '701', nombre: 'Cooperativa La Semilla', categoria: 'creditos', activo: true },
  ];

  const recaudosIniciales = () => [
    { referencia: 'REF-1001', convenio: '501', cliente: { nombre: 'Marta Rincón', contacto: { correo: 'marta@ejemplo.test' } }, valor: 85000, descuento: 0, observacion: '', estado: 'PENDIENTE', vencimiento: '2030-05-15' },
    { referencia: 'REF-1002', convenio: '502', cliente: { nombre: 'Julián Mesa', contacto: null }, valor: 142500, descuento: 5000, observacion: 'Segunda factura', estado: 'PENDIENTE', vencimiento: '2030-05-20' },
    { referencia: 'REF-1003', convenio: '601', cliente: { nombre: 'Olga Pardo', contacto: { correo: 'olga@ejemplo.test' } }, valor: 320000, descuento: 0, observacion: '', estado: 'PAGADO', vencimiento: '2030-04-30' },
    { referencia: 'REF-1004', convenio: '501', cliente: { nombre: 'Saúl Vega', contacto: null }, valor: 61000, descuento: 0, observacion: '', estado: 'VENCIDO', vencimiento: '2020-01-31' },
    { referencia: 'REF-1005', convenio: '701', cliente: { nombre: 'Inés Cano', contacto: { correo: 'ines@ejemplo.test' } }, valor: 2000000, descuento: 0, observacion: '', estado: 'PENDIENTE', vencimiento: '2030-06-01' },
    { referencia: 'REF-1006', convenio: '701', cliente: { nombre: 'Raúl Ortiz', contacto: null }, valor: 2000001, descuento: 0, observacion: '', estado: 'PENDIENTE', vencimiento: '2030-06-01' },
    { referencia: 'REF-1007', convenio: '503', cliente: { nombre: 'Lucía Bernal', contacto: null }, valor: 47800, descuento: 0, observacion: '', estado: 'PENDIENTE', vencimiento: '2030-05-28' },
    { referencia: 'REF-2000', convenio: '701', cliente: { nombre: 'Tomás Gil', contacto: null }, valor: 0, descuento: 0, observacion: 'Abono libre', estado: 'PENDIENTE', vencimiento: '2030-12-31', valorAbierto: true },
  ];

  // Reglas del negocio. El curso cambia alguna para fabricar versiones con defectos.
  const REGLAS = {
    saldoInicial: 6000000,
    minimoPago: 1000,
    maximoPago: 2000000,
    maximoDiario: 5000000,
    comision(valor) {
      if (valor <= 200000) return 1500;
      if (valor <= 1000000) return 3000;
      return 4500;
    },
    minimoRecarga: 1000,
    maximoRecarga: 100000,
    ventanaDuplicado: 300,
    bloqueaDuplicado: true,
    minimoRetiro: 10000,
    maximoRetiro: 600000,
    multiploRetiro: 10000,
    vigenciaCodigo: 1800,
    unSoloUso: true,
    saldoCambiaEnReuso: false,
    retiroSumaSaldo: true,
    intentosMaximos: 3,
    maximoRetiroDiario: 1200000,
    conciliaRetiros: true,
    proveedorCaido: '503',
    demora: 300,
    demoraPago: 800,
    demoraProveedor: 3000,
  };

  function crearServicio(opciones = {}) {
    const reglas = { ...REGLAS, ...(opciones.reglas || {}) };
    const token = opciones.token || 'solo-para-practicar';
    const reloj = opciones.ahora || Date.now;
    let e;

    function reiniciar() {
      e = { saldo: reglas.saldoInicial, acumulado: 0, consecutivo: 0, desfase: 0, recaudos: recaudosIniciales(), transacciones: [], codigos: [], llaves: {} };
    }
    reiniciar();

    const ahora = () => reloj() + e.desfase * 1000;
    const fallo = (status, codigo, mensaje, extra) => ({ status, cuerpo: { codigo, mensaje, ...extra } });
    const esEntero = (n) => typeof n === 'number' && Number.isInteger(n);

    function registrar(datos) {
      e.consecutivo += 1;
      const t = { id: 'TRX-' + String(e.consecutivo).padStart(4, '0'), estado: 'APROBADA', fecha: new Date(ahora()).toISOString(), ...datos };
      e.transacciones.push(t);
      return t;
    }
    function verRecaudo(r) {
      const c = CONVENIOS.find((x) => x.codigo === r.convenio);
      return { referencia: r.referencia, convenio: { codigo: c.codigo, nombre: c.nombre }, cliente: r.cliente, valor: r.valor, descuento: r.descuento, observacion: r.observacion, estado: r.estado, vencimiento: r.vencimiento };
    }
    function limites(valor) {
      if (valor < reglas.minimoPago) return fallo(422, 'VALOR_MINIMO', 'El valor mínimo es $ 1.000.');
      if (valor > reglas.maximoPago) return fallo(422, 'LIMITE_TRANSACCION', 'El valor supera el límite por transacción.');
      return null;
    }

    const rutas = {
      'GET /api/salud': () => ({ status: 200, cuerpo: { estado: 'ok', servicio: 'corresponsal' }, demora: 50 }),
      'GET /api/comercio': () => ({ status: 200, cuerpo: { codigo: 'C-001', nombre: 'Tienda Punto Ceiba', saldo: e.saldo, limiteTransaccion: reglas.maximoPago, limiteDiario: reglas.maximoDiario, acumuladoHoy: e.acumulado } }),
      'GET /api/convenios': () => ({ status: 200, cuerpo: CONVENIOS.map((c) => ({ ...c })) }),
      'GET /api/comisiones': (p) => {
        const valor = Number(p.consulta.valor);
        if (!p.consulta.valor || !Number.isInteger(valor)) return fallo(400, 'DATOS_INVALIDOS', 'El valor debe ser un número entero.');
        const malo = limites(valor);
        if (malo) return malo;
        const comision = reglas.comision(valor);
        return { status: 200, cuerpo: { valor, comision, total: valor + comision } };
      },
      'GET /api/recaudos/:id': (p) => {
        const r = e.recaudos.find((x) => x.referencia === p.id);
        if (!r) return fallo(404, 'RECAUDO_NO_EXISTE', 'No encontramos esa referencia.');
        return { status: 200, cuerpo: verRecaudo(r) };
      },
      'POST /api/pagos': (p) => {
        const { referencia, valor } = p.cuerpo;
        const llave = p.encabezados['idempotency-key'];
        if (llave && e.llaves[llave]) return { status: 200, cuerpo: { ...e.llaves[llave], repetida: true } };
        if (typeof referencia !== 'string' || !esEntero(valor)) return fallo(400, 'DATOS_INVALIDOS', 'Envía referencia (texto) y valor (número entero).');
        const r = e.recaudos.find((x) => x.referencia === referencia);
        if (!r) return fallo(404, 'RECAUDO_NO_EXISTE', 'No encontramos esa referencia.');
        if (r.estado === 'PAGADO') return fallo(409, 'RECAUDO_YA_PAGADO', 'Este recaudo ya fue pagado.');
        if (r.estado === 'VENCIDO') return fallo(422, 'RECAUDO_VENCIDO', 'Este recaudo está vencido.');
        const malo = limites(valor);
        if (malo) return malo;
        if (!r.valorAbierto && valor !== r.valor - r.descuento) return fallo(422, 'VALOR_NO_COINCIDE', 'El valor no coincide con el recaudo.');
        if (e.acumulado + valor > reglas.maximoDiario) return fallo(422, 'LIMITE_DIARIO', 'El comercio superó el límite diario.');
        if (valor > e.saldo) return fallo(422, 'SALDO_INSUFICIENTE', 'El comercio no tiene saldo suficiente.');
        if (r.convenio === reglas.proveedorCaido) return { ...fallo(504, 'PROVEEDOR_SIN_RESPUESTA', 'El proveedor no respondió. Consulta Movimientos antes de repetir el pago.'), demora: reglas.demoraProveedor };
        const comision = reglas.comision(valor);
        e.saldo -= valor;
        e.acumulado += valor;
        if (!r.valorAbierto) r.estado = 'PAGADO';
        const t = registrar({ tipo: 'PAGO', referencia, valor, comision, total: valor + comision });
        const cuerpo = { ...t, saldoComercio: e.saldo };
        if (llave) e.llaves[llave] = cuerpo;
        return { status: 201, cuerpo, demora: reglas.demoraPago };
      },
      'POST /api/recargas': (p) => {
        const { celular, valor } = p.cuerpo;
        if (!/^3\d{9}$/.test(String(celular || '')) || !esEntero(valor)) return fallo(400, 'DATOS_INVALIDOS', 'Envía un celular de 10 dígitos que empiece por 3 y un valor entero.');
        if (valor < reglas.minimoRecarga || valor > reglas.maximoRecarga) return fallo(422, 'VALOR_FUERA_DE_LIMITE', 'La recarga debe estar entre $ 1.000 y $ 100.000.');
        if (valor > e.saldo) return fallo(422, 'SALDO_INSUFICIENTE', 'El comercio no tiene saldo suficiente.');
        const previa = e.transacciones.find((t) => t.tipo === 'RECARGA' && t.estado === 'APROBADA' && t.celular === celular && t.valor === valor && ahora() - Date.parse(t.fecha) < reglas.ventanaDuplicado * 1000);
        if (previa && reglas.bloqueaDuplicado) return fallo(409, 'RECARGA_DUPLICADA', 'Ya hiciste esta recarga hace menos de 5 minutos.', { original: previa.id });
        e.saldo -= valor;
        const t = registrar({ tipo: 'RECARGA', celular, valor, comision: 0, total: valor });
        return { status: 201, cuerpo: { ...t, saldoComercio: e.saldo }, demora: reglas.demoraPago };
      },
      'POST /api/reversos': (p) => {
        const t = e.transacciones.find((x) => x.id === p.cuerpo.transaccion);
        if (!t) return fallo(404, 'TRANSACCION_NO_EXISTE', 'No encontramos esa transacción.');
        if (t.estado === 'REVERSADA') return fallo(409, 'YA_REVERSADA', 'Esta transacción ya fue reversada.');
        if (t.tipo === 'RETIRO') return fallo(422, 'NO_REVERSABLE', 'Un retiro no se puede reversar.');
        t.estado = 'REVERSADA';
        e.saldo += t.valor;
        if (t.tipo === 'PAGO') {
          e.acumulado -= t.valor;
          const r = e.recaudos.find((x) => x.referencia === t.referencia);
          r.estado = 'PENDIENTE';
        }
        return { status: 201, cuerpo: { transaccion: t.id, estado: t.estado, valorDevuelto: t.valor, saldoComercio: e.saldo } };
      },
      'GET /api/transacciones': (p) => {
        const { tipo, estado } = p.consulta;
        return { status: 200, cuerpo: e.transacciones.filter((t) => (!tipo || t.tipo === tipo) && (!estado || t.estado === estado)).map((t) => ({ ...t })) };
      },
      'GET /api/transacciones/:id': (p) => {
        const t = e.transacciones.find((x) => x.id === p.id);
        return t ? { status: 200, cuerpo: { ...t } } : fallo(404, 'TRANSACCION_NO_EXISTE', 'No encontramos esa transacción.');
      },
      'POST /api/retiros/codigos': (p) => {
        const { celular, valor } = p.cuerpo;
        if (!/^3\d{9}$/.test(String(celular || '')) || !esEntero(valor)) return fallo(400, 'DATOS_INVALIDOS', 'Envía un celular de 10 dígitos que empiece por 3 y un valor entero.');
        if (valor < reglas.minimoRetiro || valor > reglas.maximoRetiro) return fallo(422, 'VALOR_FUERA_DE_LIMITE', 'El retiro debe estar entre $ 10.000 y $ 600.000.');
        if (valor % reglas.multiploRetiro !== 0) return fallo(422, 'VALOR_NO_MULTIPLO', 'El retiro debe ser múltiplo de $ 10.000.');
        const codigo = String(100000 + ((e.codigos.length + 1) * 73939) % 900000);
        e.codigos.push({ codigo, celular, valor, creado: ahora(), usado: false, fallidos: 0 });
        return { status: 201, cuerpo: { codigo, celular, valor, venceEnSegundos: REGLAS.vigenciaCodigo } };
      },
      'POST /api/retiros': (p) => {
        const { codigo, valor } = p.cuerpo;
        if (typeof codigo !== 'string' || !esEntero(valor)) return fallo(400, 'DATOS_INVALIDOS', 'Envía codigo (texto) y valor (número entero).');
        const c = e.codigos.find((x) => x.codigo === codigo);
        if (!c) return fallo(404, 'CODIGO_NO_EXISTE', 'No encontramos ese código.');
        if (c.usado && reglas.unSoloUso) {
          if (reglas.saldoCambiaEnReuso) e.saldo += c.valor;
          return fallo(409, 'CODIGO_USADO', 'Este código ya se usó.');
        }
        if (c.fallidos >= reglas.intentosMaximos) return fallo(423, 'CODIGO_BLOQUEADO', 'El código está bloqueado por intentos fallidos.');
        if (ahora() - c.creado > reglas.vigenciaCodigo * 1000) return fallo(410, 'CODIGO_VENCIDO', 'El código venció. Genera uno nuevo.');
        if (valor !== c.valor) {
          c.fallidos += 1;
          return fallo(422, 'VALOR_NO_COINCIDE', 'El valor no coincide con el código.', { intentosRestantes: Math.max(0, REGLAS.intentosMaximos - c.fallidos) });
        }
        const retirado = e.transacciones.filter((t) => t.tipo === 'RETIRO' && t.celular === c.celular).reduce((s, t) => s + t.valor, 0);
        if (retirado + valor > reglas.maximoRetiroDiario) return fallo(422, 'LIMITE_DIARIO', 'El cliente superó el límite diario de retiros.');
        c.usado = true;
        if (reglas.retiroSumaSaldo) e.saldo += valor;
        const t = registrar({ tipo: 'RETIRO', celular: c.celular, valor, comision: 0, total: valor });
        return { status: 201, cuerpo: { ...t, saldoComercio: e.saldo } };
      },
      'GET /api/conciliacion': () => {
        const vivas = e.transacciones.filter((t) => t.estado === 'APROBADA');
        const suma = (tipo, campo = 'valor') => vivas.filter((t) => !tipo || t.tipo === tipo).reduce((s, t) => s + t[campo], 0);
        const retiros = reglas.conciliaRetiros ? suma('RETIRO') : 0;
        const saldoEsperado = reglas.saldoInicial - suma('PAGO') - suma('RECARGA') + retiros;
        return { status: 200, cuerpo: { aprobadas: vivas.length, reversadas: e.transacciones.length - vivas.length, totalPagos: suma('PAGO'), totalRecargas: suma('RECARGA'), totalRetiros: retiros, totalComisiones: suma(null, 'comision'), saldoInicial: reglas.saldoInicial, saldoEsperado, saldoReal: e.saldo, diferencia: e.saldo - saldoEsperado } };
      },
      // Ayudas para pruebas: en un servicio real solo existirían en ambientes de prueba.
      'POST /api/reinicio': () => { reiniciar(); return { status: 200, cuerpo: { reiniciado: true }, demora: 20 }; },
      'POST /api/reloj': (p) => {
        if (!esEntero(p.cuerpo.avanzarSegundos)) return fallo(400, 'DATOS_INVALIDOS', 'Envía avanzarSegundos (número entero).');
        e.desfase += p.cuerpo.avanzarSegundos;
        return { status: 200, cuerpo: { avanzado: e.desfase }, demora: 20 };
      },
    };
    const SIN_TOKEN = ['POST /api/reinicio', 'POST /api/reloj'];

    // peticion: { metodo, url: '/api/...?a=b', encabezados: {}, cuerpo: objeto | texto }
    function atender(peticion) {
      const url = new URL(peticion.url, 'http://localhost');
      const encabezados = {};
      for (const k of Object.keys(peticion.encabezados || {})) encabezados[k.toLowerCase()] = String(peticion.encabezados[k]);
      const metodo = peticion.metodo.toUpperCase();
      let id;
      let nombre = metodo + ' ' + url.pathname;
      if (!rutas[nombre]) {
        const partes = url.pathname.split('/');
        id = decodeURIComponent(partes.pop());
        nombre = metodo + ' ' + partes.join('/') + '/:id';
      }
      const p = { metodo, ruta: nombre, id, camino: url.pathname, consulta: Object.fromEntries(url.searchParams), encabezados, cuerpo: peticion.cuerpo };
      let r;
      if (typeof p.cuerpo === 'string' && p.cuerpo !== '') {
        try { p.cuerpo = JSON.parse(p.cuerpo); } catch { r = fallo(400, 'JSON_INVALIDO', 'El cuerpo no es un JSON válido.'); }
      }
      if (!p.cuerpo || typeof p.cuerpo !== 'object') p.cuerpo = {};
      if (!r && !rutas[nombre]) r = fallo(404, 'RUTA_NO_EXISTE', 'Esa ruta no existe en el servicio.');
      if (!r && metodo === 'POST' && !SIN_TOKEN.includes(nombre) && encabezados.authorization !== 'Bearer ' + token) r = fallo(401, 'NO_AUTORIZADO', 'Falta un token válido en el encabezado Authorization.');
      if (!r) r = rutas[nombre](p);
      r = { demora: reglas.demora, encabezados: { 'content-type': 'application/json; charset=utf-8' }, ...r };
      if (opciones.respuesta) r = opciones.respuesta(r, p, e) || r;
      return r;
    }
    return { atender, reiniciar, estado: () => e };
  }
  return { crearServicio, REGLAS };
});
