(function () {
  const normal = (s) => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  const traslado = "2026-08-31";
  const equipos = {
    "17332003": { eq: "Blister 3", sede: "Sede 4", aliases: ["Blíster 3", "Blisteadora 3", "BLIS-003"],
      nota: "BLIS-003 · Sede 4 desde el 31/08/2026. Su historial anterior corresponde a Planta 2." },
    "17332008": { eq: "MB432 Marchesini", sede: "Sede 4", aliases: ["MB432", "MB 432", "Blíster 6", "Blisteadora 6", "BLIS-006"],
      nota: "BLIS-006 · Sede 4. El historial se identifica como MB432 Marchesini." },
    "blister 8": { eq: "Blister 8", sede: "Sede 4", aliases: ["Blíster 8", "Blisteadora 8"],
      nota: "Sede 4 · Placa y código de activo Fracttal por confirmar." },
    "17332009": { aliases: ["EVO MB451", "BLIS-008"],
      nota: "EVO MB451 · Sede operativa según DMM: Sede 4. Fracttal registraba BLIS-008 en Planta 2 al corte del 27/12/2026. Blíster 8 tiene ficha propia." }
  };

  const provisional = { c: "Blíster 8", id: "eq-blister8", n: "Blíster 8", u: "SEDE 4", tipo: "PROCESO", r: [] };
  function de(codigo) { const key = normal(codigo); return Object.hasOwn(equipos, key) ? equipos[key] : null; }
  function codigoDeFicha(m) {
    return m.id === provisional.id ? provisional.c : m.equipoCod;
  }
  function aliasExacto(texto) {
    const q = normal(texto).replace(/\s+/g, " ");
    return Object.keys(equipos).find((c) => c === q || equipos[c].aliases.some((a) => normal(a) === q));
  }
  function coincide(codigo, r) {
    const ficha = de(codigo);
    if (!ficha?.eq) return undefined;
    if (normal(r.eq) !== normal(ficha.eq)) return false;
    if (codigo === "17332003") {
      return r.id === "H20260831-0721" ||
        (r.s === "Sede 4" && r.f >= traslado) ||
        (r.s === "Sede 2" && r.f < traslado);
    }
    return r.s === ficha.sede;
  }
  window.IDENTIDAD_MTTO = { de, provisional, codigoDeFicha, aliasExacto, coincide };
})();
