// Revisa que el diseño de casos y el reporte de defectos estén completos.
// Lo usan el curso del navegador y "npm run proyecto". Aquí no hay respuestas.
(function (raiz, fabrica) {
  if (typeof module === 'object' && module.exports) module.exports = fabrica();
  else raiz.RevisarProyecto = fabrica();
})(typeof self !== 'undefined' ? self : this, function () {
  return {
    revisarCasos(l) {
      const f = []; if (!Array.isArray(l) && l && Array.isArray(l.casos)) l = l.casos; if (!Array.isArray(l)) return ['El archivo debe exportar una lista: `export const casos = [ ... ];`']; if (l.length < 10) f.push(`${l.length === 1 ? 'Hay 1 caso' : `Hay ${l.length} casos`}. Con seis criterios, límites y repeticiones se necesitan al menos 10.`);
      const t = (x) => (typeof x === 'string' ? x.trim() : ''); const ids = l.map((c) => c && c.id); if (new Set(ids).size !== ids.length) f.push('Hay `id` repetidos: sin identificador único no hay trazabilidad.'); for (let i = 1; i <= 6; i++) if (!l.some((c) => t(c && c.criterio) === 'CA' + i)) f.push(`El criterio CA${i} no tiene ningún caso.`);
      l.forEach((c, i) => { const n = `Caso ${i + 1}${c && c.id ? ` (${c.id})` : ''}`; if (!c || typeof c !== 'object') return f.push(`${n}: debe ser un objeto.`); if (!/^CP-\d+/.test(t(c.id))) f.push(`${n}: el \`id\` va como \`CP-01\`.`); if (!/^CA[1-6]$/.test(t(c.criterio))) f.push(`${n}: \`criterio\` debe ser de CA1 a CA6.`); if (t(c.titulo).length < 12) f.push(`${n}: el \`titulo\` debe describir el comportamiento esperado.`); if (t(c.tecnica).length < 4) f.push(`${n}: indica la \`tecnica\` de diseño.`); if (typeof c.automatizar !== 'boolean') f.push(`${n}: \`automatizar\` va con \`true\` o \`false\`, sin comillas.`); if (t(c.motivo).length < 20) f.push(`${n}: explica el \`motivo\` de la decisión en una frase.`); });
      if (l.length && l.every((c) => c && c.automatizar === true)) f.push('Todo quedó para automatizar. Busca al menos un caso que convenga dejar manual y explica por qué.'); if (l.length && !l.some((c) => c && c.automatizar === true)) f.push('Ningún caso quedó para automatizar.'); return f.slice(0, 8);
    },
    revisarReporte(l) {
      const f = []; if (!Array.isArray(l) && l && Array.isArray(l.defectos)) l = l.defectos; if (!Array.isArray(l)) return ['El archivo debe exportar una lista: `export const defectos = [ ... ];`']; if (l.length < 4) f.push(`${l.length === 1 ? 'Hay 1 defecto reportado' : `Hay ${l.length} defectos reportados`}. Reporta al menos 4 de los que encontraste.`); const t = (x) => (typeof x === 'string' ? x.trim() : ''); if (new Set(l.map((d) => t(d && d.titulo).toLowerCase())).size !== l.length) f.push('Hay títulos repetidos.');
      l.forEach((d, i) => { const n = `Defecto ${i + 1}`; if (!d || typeof d !== 'object') return f.push(`${n}: debe ser un objeto.`); if (t(d.titulo).length < 15) f.push(`${n}: el \`titulo\` debe decir qué falla y dónde.`); if (!/^CA[1-6]$/.test(t(d.criterio))) f.push(`${n}: \`criterio\` debe ser de CA1 a CA6.`); if (!/^(crítica|alta|media|baja)$/i.test(t(d.severidad))) f.push(`${n}: \`severidad\` debe ser crítica, alta, media o baja.`); if (!Array.isArray(d.pasos) || d.pasos.length < 2 || d.pasos.some((p) => t(p).length < 5)) f.push(`${n}: escribe al menos dos \`pasos\` para reproducirlo.`); if (t(d.esperado).length < 8 || t(d.obtenido).length < 8) f.push(`${n}: faltan \`esperado\` y \`obtenido\` concretos.`); else if (t(d.esperado) === t(d.obtenido)) f.push(`${n}: \`esperado\` y \`obtenido\` son iguales. Si coinciden, no hay defecto.`); }); return f.slice(0, 8);
    },
  };
});
