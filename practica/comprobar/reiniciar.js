// npm run reiniciar: devuelve los datos del servicio local a su estado inicial.
const base = process.env.BASE_URL || `http://localhost:${process.env.PUERTO || 3123}`;
fetch(`${base}/api/reinicio`, { method: 'POST' }).then(async (r) => {
  if (!r.ok) throw new Error(`respondió ${r.status}`);
  console.log(`✓ Datos reiniciados en ${base}`);
}).catch((e) => {
  if (e.cause) console.log(`El servicio no está encendido en ${base}, así que no hay nada que reiniciar:\nlos datos viven en memoria y empiezan limpios cada vez que arranca.\nPara encenderlo: npm run servidor`);
  else { console.error(`No se pudo reiniciar: ${e.message}`); process.exit(1); }
});
