// ============================================================================
//  REGLAS PARA DETECTAR PENDIENTES EN EL REGISTRO DIARIO
// ============================================================================
//  Las usa la vista Pendientes (assets/js/pendientes.js) y el bot de Telegram
//  (scripts/lib/datos-app.mjs), para que los dos cuenten exactamente lo mismo.
//  No toca la página: recibe registros y devuelve pendientes.
// ============================================================================
(function (raiz) {
  // ----------------------------------------------------- reglas de texto
  // Frases del chat que dejan algo abierto. Se buscan solo en novedades que el
  // registro no cerró; las marcadas "Pendiente" ya vienen clasificadas.
  const RE_PEND = /(queda(?:ndo)?|qued[oó]) pendiente|pendiente (?:por|la|el|de|entregar|conexi|reparaci|montar|instalar|cambiar)|\bse requiere\b|\bse necesita(?:n)?\b|no se pudo|falta(?:n)? (?:montar|instalar|cambiar|conectar|repuesto|el|la|guarda|fijaci)|en espera de|esperando (?:repuesto|material|el|la)|fuera de servicio|sin repuesto|por conseguir|se debe (?:cambiar|reemplazar|reparar)/i;
  const RE_REP = /repuesto|rodamiento|correa|resorte|sensor|v[aá]lvula|motor|bobina|cilindro|empaque|mordaza|driver|balastro|breaker|contactor|rel[eé]\b|fusible|manguera|pieza/i;
  const RE_OK = /(queda|quedando|equipo) (?:ok|operativo|funcionando|habilitad[oa]|en funcionamiento)|se entrega (?:a|al) producci[oó]n|queda en producci[oó]n|opera normal/i;

  // Título corto y legible a partir del texto del chat:
  //   "Marzio se atiende llamado por problemas de sellado … no se pudo …"
  //     -> "Problemas de sellado · no se pudo"
  //   "Queda pendiente conexión en gabinete de control PLC." -> "Conexión en gabinete de control PLC"
  const cap = (x) => (x ? x.charAt(0).toUpperCase() + x.slice(1) : x);
  const corta = (x, n) => (x.length > n ? x.slice(0, n - 1).replace(/\s+\S*$/, "") + "…" : x);
  function tituloDe(texto, eq) {
    let t = String(texto || "").replace(/\s+/g, " ").trim();
    const eqRe = String(eq || "").replace(/\s*\(sin especificar\)/i, "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (eqRe) t = t.replace(new RegExp("^[-•*\\s]*" + eqRe + "\\s*[:#.-]?\\s*", "i"), "");
    t = t.replace(/^[-•*\s]+/, "").replace(/^[A-ZÁÉÍÓÚÑ0-9 #]{3,30}:\s*/, "");
    // El problema: "se atiende llamado por X"
    const prob = t.match(/(?:(?:se )?(?:atiende|recibe|entiende|atendi[oó])\s+(?:un\s+)?)?llamado\s+(?:por\s+qu[eé]|porque|por|debido a)\s+(?:(?:el|le) equipo\s+(?:estaba\s+)?|la m[aá]quina\s+)?(.{6,90}?)(?=[.,;]| se | y se |$)/i);
    // Lo que queda abierto: la cláusula que empieza en la señal
    const m = t.match(RE_PEND);
    let abierto = "";
    if (m) {
      abierto = t.slice(m.index).split(/[.;\n]/)[0]
        .replace(/^(?:queda(?:ndo)?|qued[oó])\s+pendiente\s*(?:por\s+|la\s+|el\s+|de\s+)?/i, "")
        .replace(/^pendiente\s*(?:por\s+|la\s+|el\s+|de\s+)?/i, "")
        .trim();
    }
    let titulo;
    if (prob) titulo = cap(prob[1].trim()) + (abierto && !prob[1].includes(abierto.slice(0, 15)) ? " · " + corta(abierto.toLowerCase(), 50) : "");
    else if (abierto && abierto.split(/\s+/).length > 6) titulo = cap(abierto);
    else if (abierto) {
      // Muy corta ("seguir", "el reemplazo", "entregar"): se toma la frase entera donde aparece
      const corte = Math.max(t.lastIndexOf(". ", m.index), t.lastIndexOf("; ", m.index));
      const ini = corte < 0 ? 0 : corte + 2;
      const fin = t.slice(m.index).search(/[.;]/);
      titulo = cap(t.slice(ini, fin < 0 ? t.length : m.index + fin).trim());
    }
    else titulo = cap(t.split(/(?<=[.;])\s+/)[0] || t);
    return corta(titulo.replace(/\s*[,.;:]\s*$/, ""), 96);
  }

  // Cuándo se escribió de verdad una novedad. Las del chat llevan en "f" el día
  // en que EMPEZÓ el turno y en "hr" la hora del mensaje: el reporte de la noche
  // del 28 llega el 29 a las 9:18 y queda como f=28, hr=09:18. Ordenando por
  // f+hr quedaba ANTES que el reporte del día 28 (19:30) y una máquina que ya
  // se había reparado volvía a salir parada. El id del mensaje trae la fecha real.
  function momento(r) {
    const m = /^rt-(\d{4})(\d{2})(\d{2})-(\d{2})(\d{2})/.exec((r && r.rid) || "");
    if (m) return `${m[1]}-${m[2]}-${m[3]} ${m[4]}:${m[5]}`;
    return `${(r && r.f) || ""} ${(r && (r.hr || r.hi)) || "00:00"}`;
  }

  const genericos = /^(no identificado|general.*)$/i;
  const sinFicha = /no identificado|sin especificar|general/i;

  // ------------------------------------------------ qué quedó abierto
  // Hay dos clases de pendiente y no se cierran igual:
  //   "maquina": la máquina quedó parada o se entregó sin resolver al turno
  //              entrante. Se cierra sola cuando vuelve a aparecer operativa
  //              o produciendo en un reporte posterior.
  //   "trabajo": falta hacer algo concreto (un repuesto, montar, cambiar,
  //              revisar, entregar). La máquina puede estar produciendo y el
  //              trabajo seguir sin hacer, así que NO se cierra solo: si más
  //              tarde una novedad del mismo equipo habla de esa misma pieza,
  //              se pregunta "¿Ya se resolvió?" y lo cierra una persona.
  const RE_TRABAJO = /\bse requiere|\bse necesita|sin repuesto|\bno hay\b|no tenemos|no se encuentra la referencia|no s[eé] encontraron repuestos|por conseguir|se recomienda|se debe (?:cambiar|reemplazar|reparar)|\bhay que\b|falta(?:n)? (?:montar|instalar|cambiar|conectar|repuesto|guarda|fijaci)|en espera de|esperando (?:repuesto|material)|pendiente\s*:?\s+(?:(?:por|de|el|la|a|para|realizar?|hacer)\s+)*(?:cambi|mont|instal|conect|conexi|reempla|rempla|revis|prob|desarm|calibr|entreg|sacar|fabric|afil|sold|pint|limpi|repar|coloc|seguimiento|compra|pedir|solicit)|hacer(?:le)? seguimiento|toca mandar/i;
  const RE_MAQUINA = /turno (?:entrante|siguiente)|(?:queda(?:ndo)?|qued[oó]|se deja|sigue|contin[uú]a)\s+(?:la\s+|el\s+)?(?:m[aá]quina\s+|equipo\s+)?(?:detenid|parad[ao]\b|desmontad)|persiste|no se logr|no se pudo|fuera de servicio|sin soluci[oó]n|para continuar/i;
  const RE_PARADA = /(?:queda(?:ndo)?|qued[oó]|se deja|dej[oó]|sigue|contin[uú]a|permanece)\s+(?:la\s+|el\s+)?(?:m[aá]quina\s+|equipo\s+)?(?:detenid|parad[ao]\b|fuera de servicio|sin funcionar|inoperativ|bloquead)|fuera de servicio|(?:m[aá]quina|equipo)\s+(?:queda\s+)?(?:detenid[ao]|parad[ao]|averiad[ao])\s+(?:se entrega|para que|por falta|hasta)/i;
  function claseDe(r) {
    const t = r.de || "";
    if (RE_TRABAJO.test(t) || r.frep) return "trabajo";
    return "maquina";
  }

  // Lo que un reporte pone al lado de la máquina cuando NO está produciendo
  const RE_NO_PRODUCE = /^$|^[\d\s#.-]+$|dispon|libre|limp|stand|stam?b|montaje|mtto|mantenim|parad|averiad|no opera|inspec|detenid|sin dato|fuera de/i;
  const plano = (x) => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const soloLetras = (x) => plano(x).replace(/[^a-z0-9]/g, "");
  // ¿El renglón "FETTE 2020-1: acetaminofén" de un reporte es este equipo del registro ("Fette 2020 #1")?
  // Con el lector de la app se comparan los nombres ya normalizados; sin él, solo si se escriben igual.
  function esElEquipo(textoReporte, eq, sede) {
    const L = (typeof window !== "undefined" && window.MTTO_LECTOR) || null;
    if (L) {
      const h = L.buscarEquipos(L.norm(textoReporte));
      if (h.length) return (L.porSede ? L.porSede(h[0][2], sede) : h[0][2]) === eq;
    }
    return soloLetras(textoReporte) === soloLetras(eq);
  }
  // Primer reporte de turno posterior en el que esa máquina figura con producto
  function produceDespues(eq, sede, desde) {
    const reps = (typeof window !== "undefined" && Array.isArray(window.REPORTES_TURNO)) ? window.REPORTES_TURNO : [];
    if (!eq || sinFicha.test(eq)) return null;
    for (const rt of reps) {
      if (rt.fecha + " " + (rt.hora || "") <= desde || (sede && rt.sede !== sede)) continue;
      const linea = (rt.equipos || []).find((e) => esElEquipo(e.equipo, eq, sede) && !RE_NO_PRODUCE.test(String(e.producto || "").trim()));
      if (linea) return { fecha: rt.fecha, hora: rt.hora, producto: linea.producto, id: rt.id, autor: rt.autor || "" };
    }
    return null;
  }

  // Palabras que nombran la pieza o el trabajo ("válvula", "termocupla", "cilindro"…)
  const VACIAS = new Set("requiere necesita necesitan pendiente queda quedo quedando equipo maquina turno entrante siguiente cambiar cambio cambia montar montaje instalar revisar realizar realiza presenta mismo mismos misma mismas porque debido nuevo nueva nuevos estado operativo taller repuesto repuestos adjunta imagenes seguimiento hacer para area existencia reemplazo entregar entrega seguir probar pruebas tiene desde hasta donde cuando estaba estaban encuentra encontro sobre entre recomienda llamado atiende problema problemas varias ocasiones debe deben poder puede todos todas otro otra".split(" "));
  const raices = (texto) => [...new Set((plano(texto).match(/[a-z]{5,}/g) || []).filter((w) => !VACIAS.has(w)).map((w) => w.slice(0, 6)))];
  function clavesDe(texto) {
    const t = plano(texto);
    const m = t.match(RE_PEND) || t.match(RE_TRABAJO);
    return raices(m ? t.slice(Math.max(0, m.index - 110), m.index + 160) : t.slice(0, 220));
  }
  // Equipos que nombra un texto ("…se toma la de la blíster 2 y se coloca en la blíster 8")
  function equiposEn(texto, sede) {
    const L = (typeof window !== "undefined" && window.MTTO_LECTOR) || null;
    if (!L) return [];
    return [...new Set(L.buscarEquipos(L.norm(texto)).map((h) => (L.porSede ? L.porSede(h[2], sede) : h[2])))];
  }
  // Una palabra sirve de pista solo si es rara: "termocupla" o "aspiradora" dicen
  // de qué pieza se habla; "sellado" o "estación" salen en media planta.
  const MAX_APARICIONES = 40;
  const DIAS_BUSQUEDA = 30;
  const RE_HECHO = /se (?:cambi|instal|mont|reempla|rempla|conect|entreg|repar|afil|calibr|fabric|coloc|sold|prueb|prob|revis|destap|limpi)/i;

  function desdeRegistros(todos) {
    const regs = (todos || []).filter((r) => r && !r.borrado && r.f);
    // Para sugerir cierres: novedades posteriores del mismo equipo que lo dejan operativo
    const porEquipo = new Map();
    regs.forEach((r) => {
      if (!r.eq || sinFicha.test(r.eq)) return;
      const k = `${r.s}|${r.eq}`;
      if (!porEquipo.has(k)) porEquipo.set(k, []);
      porEquipo.get(k).push(r);
    });
    porEquipo.forEach((l) => l.sort((a, b) => momento(a).localeCompare(momento(b))));
    // En cuántas novedades aparece cada palabra, y las novedades de cada sede en orden
    const veces = new Map();
    const porSede = new Map();
    regs.forEach((r) => {
      raices(r.de).forEach((w) => veces.set(w, (veces.get(w) || 0) + 1));
      if (!porSede.has(r.s)) porSede.set(r.s, []);
      porSede.get(r.s).push(r);
    });
    porSede.forEach((l) => l.sort((a, b) => momento(a).localeCompare(momento(b))));

    const out = [];
    regs.forEach((r) => {
      const marcado = r.ef === "Pendiente" || r.ef === "Operativo con pendiente";
      const porTexto = !marcado && r.ef !== "Operativo" && RE_PEND.test(r.de || "");
      if (!marcado && !r.frep && !porTexto) return;
      // Mensajes sueltos del chat sin equipo ni trabajo concreto ("estamos pendientes…")
      if (/^no identificado$/i.test(r.eq || "") && String(r.de || "").length < 45 && !RE_REP.test(r.de || "") && !/requiere|necesita|falta|cambiar|reparar|instalar|montar|entregar/i.test(r.de || "")) return;
      const esp = !!r.frep || (/repuesto|material|pieza/i.test(r.de || "") && /espera|falta|sin |pedir|solicit|requiere|necesita/i.test(r.de || ""));
      let posibleCierre = null;
      const clase = claseDe(r);
      const k = `${r.s}|${r.eq}`;
      const posteriores = porEquipo.has(k) ? porEquipo.get(k).filter((x) => x.id !== r.id && momento(x) > momento(r)) : [];
      if (clase === "maquina") {
        // La máquina volvió: una novedad posterior la deja operativa…
        const despues = posteriores.find((x) => (x.ef === "Operativo" || RE_OK.test(x.de || "")) && !RE_PEND.test(x.de || ""));
        if (despues) posibleCierre = { fecha: despues.f, texto: tituloDe(despues.de, despues.eq), id: despues.id, por: despues.tec || despues.por || "", seguro: true };
        // …o un reporte de turno posterior la trae produciendo
        const prod = produceDespues(r.eq, r.s, momento(r));
        if (prod && (!posibleCierre || prod.fecha < posibleCierre.fecha)) posibleCierre = { fecha: prod.fecha, texto: `Produciendo ${prod.producto}`, id: prod.id, por: prod.autor, seguro: true };
      } else {
        // Trabajo concreto: solo se sugiere el cierre si una novedad posterior del
        // mismo equipo nombra la misma pieza y dice que se hizo algo con ella
        // (la pieza puede haberse montado en otra máquina que el texto nombra:
        // "termocupla… pendiente montar en blíster 2" se cierra con una novedad de la Blíster 2)
        const claves = clavesDe(r.de).filter((c) => (veces.get(c) || 0) <= MAX_APARICIONES);
        const nombrados = new Set([r.eq, ...equiposEn(r.de, r.s)].filter((e) => e && !sinFicha.test(e)));
        const tope = momento({ f: new Date(Date.parse(r.f + "T12:00:00Z") + DIAS_BUSQUEDA * 864e5).toISOString().slice(0, 10), hr: "23:59" });
        // cada pista pesa más cuanto más rara es la palabra ("termocupla" pesa más que "extrae")
        const pistas = (x) => { const t = plano(x.de); return claves.filter((c) => t.includes(c)).reduce((n, c) => Math.max(n, 1 / (veces.get(c) || 1)), 0); };
        const despues = claves.length && nombrados.size ? (porSede.get(r.s) || [])
          .filter((x) => x.id !== r.id && momento(x) > momento(r) && momento(x) <= tope && x.rid !== r.rid && nombrados.has(x.eq) && RE_HECHO.test(x.de || "") && !RE_PEND.test(x.de || "") && pistas(x) > 0)
          .sort((a, b) => pistas(b) - pistas(a) || momento(a).localeCompare(momento(b)))[0] : null;
        if (despues) posibleCierre = { fecha: despues.f, texto: tituloDe(despues.de, despues.eq), id: despues.id, por: despues.tec || despues.por || "", seguro: false };
      }
      out.push({
        id: `reg:${r.id}`,
        origen: "registro",
        ref: r.id,
        titulo: tituloDe(r.de, r.eq) || "Novedad pendiente",
        detalle: r.de || "",
        eq: genericos.test(r.eq || "") ? "" : r.eq || "",
        eqTxt: r.eq || "",
        sede: r.s || "",
        area: r.ar || "",
        fecha: r.f,
        hora: r.hr || r.hi || "",
        por: r.tec || r.por || "",
        prioridad: (r.ef === "Pendiente" && (r.det || r.cat === "Máquina")) || r.frep ? "alta" : r.ef === "Operativo con pendiente" || porTexto ? "media" : "media",
        estadoBase: esp ? "espera" : "abierto",
        confianza: marcado || r.frep ? "alta" : "media",
        repuesto: r.rep || (RE_REP.test(r.de || "") && esp ? "Revisar el texto" : ""),
        posibleCierre,
        clase,
        // Solo se cierra solo lo que es seguro: la máquina volvió a operar
        cierreAuto: !!(posibleCierre && posibleCierre.seguro),
        rid: r.rid || "",
      });
    });
    return out;
  }


  raiz.REGLAS_PEND = { RE_PARADA, RE_PEND, RE_REP, RE_OK, RE_TRABAJO, RE_MAQUINA, tituloDe, desdeRegistros, genericos, sinFicha, claseDe, produceDespues, esElEquipo, momento };
})(typeof window !== "undefined" ? window : globalThis);
