// Servidor local de práctica: node servidor/index.js
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { crearServicio } = require('./servicio.js');

const puerto = Number(process.env.PUERTO || 3123);
const token = process.env.TOKEN_COMERCIO || 'solo-para-practicar';

// "npm run comprobar" y "npm run proyecto" levantan versiones con defectos a propósito.
let cambios = {};
if (process.env.VERSION_CON_DEFECTO) cambios = require('../comprobar/defectos.js').buscar(process.env.VERSION_CON_DEFECTO);
const servicio = crearServicio({ token, reglas: cambios.reglas, respuesta: cambios.respuesta });

const paginas = ['/', '/recaudos', '/recargas', '/retiros', '/movimientos', '/vitrina'];
const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Corresponsal</title><link rel="icon" href="data:,"></head><body>
<script src="/pantalla.js"></script><script>
montarPantalla({ doc: document, ruta: location.pathname, pedir: async (metodo, url, cuerpo) => {
  const r = await fetch(url, { method: metodo, headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + ${JSON.stringify(token)} }, body: cuerpo ? JSON.stringify(cuerpo) : undefined });
  return { status: r.status, cuerpo: await r.json() };
} });
</script></body></html>`;

const esperar = (ms) => new Promise((si) => setTimeout(si, ms));

const servidor = http.createServer(async (pet, res) => {
  const ruta = pet.url.split('?')[0];
  if (ruta.startsWith('/api/')) {
    let cuerpo = '';
    for await (const parte of pet) cuerpo += parte;
    const r = servicio.atender({ metodo: pet.method, url: pet.url, encabezados: pet.headers, cuerpo });
    await esperar(r.demora);
    res.writeHead(r.status, r.encabezados);
    return res.end(r.texto !== undefined ? r.texto : JSON.stringify(r.cuerpo));
  }
  if (ruta === '/pantalla.js') {
    res.writeHead(200, { 'content-type': 'text/javascript; charset=utf-8' });
    let codigo = fs.readFileSync(path.join(__dirname, 'pantalla.js'), 'utf8');
    for (const [de, a] of cambios.pantalla || []) codigo = codigo.replaceAll(de, a);
    return res.end(codigo);
  }
  res.writeHead(paginas.includes(ruta) ? 200 : 404, { 'content-type': 'text/html; charset=utf-8' });
  res.end(html);
});

servidor.on('error', (e) => {
  if (e.code === 'EADDRINUSE') console.error(`El puerto ${puerto} ya está ocupado. Cierra el otro programa o usa otro puerto con la variable PUERTO.`);
  else console.error(e.message);
  process.exit(1);
});
servidor.listen(puerto, () => console.log(`Corresponsal de práctica en http://localhost:${puerto} (Ctrl + C para detenerlo)`));
