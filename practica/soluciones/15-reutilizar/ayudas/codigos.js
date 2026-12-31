const headers = { Authorization: `Bearer ${process.env.TOKEN_COMERCIO}` };

export async function crearCodigo(request, { celular = '3000000001', valor = 20000 } = {}) {
  const respuesta = await request.post('/api/retiros/codigos', { headers, data: { celular, valor } });
  const { codigo } = await respuesta.json();
  return codigo;
}
