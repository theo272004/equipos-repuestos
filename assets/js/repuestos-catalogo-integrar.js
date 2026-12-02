// Une los repuestos de assets/js/repuestos-catalogo.js (window.REPUESTOS_CATALOGO, generado por
// scripts/importar-repuestos-catalogo.py) a la lista de repuestos (spareParts) de su ficha.
// Se carga después de machines-data.js. No repite: una pieza con el mismo "id" no se vuelve a añadir.
(function () {
  const C = window.REPUESTOS_CATALOGO;
  const fichas = window.machines;
  if (!C || !Array.isArray(fichas)) return;
  Object.keys(C).forEach((fichaId) => {
    const lote = C[fichaId];
    const ficha = fichas.find((m) => m.id === fichaId);
    if (!ficha || !lote || !Array.isArray(lote.partes)) return;
    if (!Array.isArray(ficha.spareParts)) ficha.spareParts = [];
    const ya = new Set(ficha.spareParts.map((p) => p.id).filter(Boolean));
    lote.partes.forEach((p) => {
      if (ya.has(p.id)) return;
      ficha.spareParts.push({ ...p, fuenteCatalogo: lote.fuente });
      ya.add(p.id);
    });
  });
})();
