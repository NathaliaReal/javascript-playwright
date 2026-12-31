export const defectos = [
  {
    titulo: 'La recarga de $ 100.000 se rechaza, aunque está dentro del límite',
    criterio: '',
    severidad: '',
    pasos: [
      'Reiniciar los datos',
      'Enviar POST /api/recargas con celular 3000000001 y valor 100000',
    ],
    esperado: '201, porque el máximo está incluido',
    obtenido: '422 VALOR_FUERA_DE_LIMITE',
  },
];
