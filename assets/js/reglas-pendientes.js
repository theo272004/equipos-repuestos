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
  const cacheNormEq = new Map();
  function resolverEqReporte(textoReporte, sede) {
    const key = `${sede || ""}|${textoReporte || ""}`;
    if (cacheNormEq.has(key)) return cacheNormEq.get(key);
    const L = (typeof window !== "undefined" && window.MTTO_LECTOR) || null;
    let res = "";
    if (L) {
      const h = L.buscarEquipos(L.norm(textoReporte));
      if (h.length) res = L.porSede ? L.porSede(h[0][2], sede) : h[0][2];
    }
    const val = res || soloLetras(textoReporte);
    cacheNormEq.set(key, val);
    return val;
  }
  function esElEquipo(textoReporte, eq, sede) {
    const L = (typeof window !== "undefined" && window.MTTO_LECTOR) || null;
    if (L) {
      const h = L.buscarEquipos(L.norm(textoReporte));
      if (h.length) return (L.porSede ? L.porSede(h[0][2], sede) : h[0][2]) === eq;
    }
    return soloLetras(textoReporte) === soloLetras(eq);
  }
  // Índice precomputado de REPORTES_TURNO: "sede|eq" -> [{ m, fecha, hora, producto, id, autor }]
  let idxRepRef = null;
  let idxRepLen = -1;
  let idxProd = null;
  function indiceProduccion() {
    const reps = (typeof window !== "undefined" && Array.isArray(window.REPORTES_TURNO)) ? window.REPORTES_TURNO : [];
    if (idxProd && idxRepRef === reps && idxRepLen === reps.length) return idxProd;
    const mapa = new Map();
    const mapaSinSede = new Map();
    for (let i = 0; i < reps.length; i++) {
      const rt = reps[i];
      if (!rt || !rt.equipos || !rt.equipos.length) continue;
      const m = `${rt.fecha || ""} ${rt.hora || ""}`;
      const sede = rt.sede || "";
      for (let j = 0; j < rt.equipos.length; j++) {
        const e = rt.equipos[j];
        if (!e || !e.equipo) continue;
        const prod = String(e.producto || "").trim();
        if (RE_NO_PRODUCE.test(prod)) continue;
        const eqNorm = resolverEqReporte(e.equipo, sede);
        if (!eqNorm) continue;
        const hit = { m, fecha: rt.fecha, hora: rt.hora, producto: e.producto, id: rt.id, autor: rt.autor || "" };
        const k = `${sede}|${eqNorm}`;
        let arr = mapa.get(k);
        if (!arr) { arr = []; mapa.set(k, arr); }
        arr.push(hit);
        const k2 = eqNorm;
        let arr2 = mapaSinSede.get(k2);
        if (!arr2) { arr2 = []; mapaSinSede.set(k2, arr2); }
        arr2.push(hit);
      }
    }
    idxRepRef = reps;
    idxRepLen = reps.length;
    idxProd = { mapa, mapaSinSede };
    return idxProd;
  }
  // Primer reporte de turno posterior en el que esa máquina figura con producto
  function produceDespues(eq, sede, desde) {
    if (!eq || sinFicha.test(eq)) return null;
    const { mapa, mapaSinSede } = indiceProduccion();
    const lista = sede
      ? (mapa.get(`${sede}|${eq}`) || mapa.get(`${sede}|${soloLetras(eq)}`))
      : (mapaSinSede.get(eq) || mapaSinSede.get(soloLetras(eq)));
    if (!lista || !lista.length) return null;
    for (let i = 0; i < lista.length; i++) {
      if (lista[i].m > desde) return lista[i];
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
    // Precomputar momento y texto plano una sola vez por registro
    const meta = new Map();
    const porEquipo = new Map();
    const veces = new Map();
    for (let i = 0; i < regs.length; i++) {
      const r = regs[i];
      const mom = momento(r);
      const dePlano = plano(r.de);
      meta.set(r.id, { mom, dePlano, hecho: RE_HECHO.test(r.de || ""), pend: RE_PEND.test(r.de || "") });
      raices(r.de).forEach((w) => veces.set(w, (veces.get(w) || 0) + 1));
      if (r.eq && !sinFicha.test(r.eq)) {
        const k = `${r.s}|${r.eq}`;
        let arr = porEquipo.get(k);
        if (!arr) { arr = []; porEquipo.set(k, arr); }
        arr.push(r);
      }
    }
    const cmpMom = (a, b) => meta.get(a.id).mom.localeCompare(meta.get(b.id).mom);
    porEquipo.forEach((l) => l.sort(cmpMom));

    const out = [];
    for (let i = 0; i < regs.length; i++) {
      const r = regs[i];
      const rm = meta.get(r.id);
      const marcado = r.ef === "Pendiente" || r.ef === "Operativo con pendiente";
      const porTexto = !marcado && r.ef !== "Operativo" && rm.pend;
      if (!marcado && !r.frep && !porTexto) continue;
      // Mensajes sueltos del chat sin equipo ni trabajo concreto ("estamos pendientes…")
      if (/^no identificado$/i.test(r.eq || "") && String(r.de || "").length < 45 && !RE_REP.test(r.de || "") && !/requiere|necesita|falta|cambiar|reparar|instalar|montar|entregar/i.test(r.de || "")) continue;
      const esp = !!r.frep || (/repuesto|material|pieza/i.test(r.de || "") && /espera|falta|sin |pedir|solicit|requiere|necesita/i.test(r.de || ""));
      let posibleCierre = null;
      const clase = claseDe(r);
      const k = `${r.s}|${r.eq}`;
      const rMom = rm.mom;
      if (clase === "maquina") {
        // La máquina volvió: una novedad posterior la deja operativa…
        const listaEq = porEquipo.get(k) || [];
        let despues = null;
        for (let j = 0; j < listaEq.length; j++) {
          const x = listaEq[j];
          if (x.id === r.id) continue;
          const xm = meta.get(x.id);
          if (xm.mom <= rMom) continue;
          if ((x.ef === "Operativo" || RE_OK.test(x.de || "")) && !xm.pend) { despues = x; break; }
        }
        if (despues) posibleCierre = { fecha: despues.f, texto: tituloDe(despues.de, despues.eq), id: despues.id, por: despues.tec || despues.por || "", seguro: true };
        // …o un reporte de turno posterior la trae produciendo
        const prod = produceDespues(r.eq, r.s, rMom);
        if (prod && (!posibleCierre || prod.fecha < posibleCierre.fecha)) posibleCierre = { fecha: prod.fecha, texto: `Produciendo ${prod.producto}`, id: prod.id, por: prod.autor, seguro: true };
      } else {
        // Trabajo concreto: buscar solo en los equipos nombrados (O(E_nombrados) en vez de toda la sede)
        const claves = clavesDe(r.de).filter((c) => (veces.get(c) || 0) <= MAX_APARICIONES);
        const nombrados = new Set([r.eq, ...equiposEn(r.de, r.s)].filter((e) => e && !sinFicha.test(e)));
        if (claves.length && nombrados.size) {
          const tope = momento({ f: new Date(Date.parse(r.f + "T12:00:00Z") + DIAS_BUSQUEDA * 864e5).toISOString().slice(0, 10), hr: "23:59" });
          let mejor = null;
          let mejorScore = 0;
          let mejorMom = "";
          for (const eqNom of nombrados) {
            const listaEq = porEquipo.get(`${r.s}|${eqNom}`);
            if (!listaEq) continue;
            for (let j = 0; j < listaEq.length; j++) {
              const x = listaEq[j];
              if (x.id === r.id || x.rid === r.rid) continue;
              const xm = meta.get(x.id);
              if (xm.mom <= rMom) continue;
              if (xm.mom > tope) break;
              if (!xm.hecho || xm.pend) continue;
              let sc = 0;
              for (let cIdx = 0; cIdx < claves.length; cIdx++) {
                const c = claves[cIdx];
                if (xm.dePlano.includes(c)) {
                  const w = 1 / (veces.get(c) || 1);
                  if (w > sc) sc = w;
                }
              }
              if (sc > 0 && (!mejor || sc > mejorScore || (sc === mejorScore && xm.mom < mejorMom))) {
                mejor = x;
                mejorScore = sc;
                mejorMom = xm.mom;
              }
            }
          }
          if (mejor) posibleCierre = { fecha: mejor.f, texto: tituloDe(mejor.de, mejor.eq), id: mejor.id, por: mejor.tec || mejor.por || "", seguro: false };
        }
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
    }
    return out;
  }


  raiz.REGLAS_PEND = { RE_PARADA, RE_PEND, RE_REP, RE_OK, RE_TRABAJO, RE_MAQUINA, tituloDe, desdeRegistros, genericos, sinFicha, claseDe, produceDespues, esElEquipo, momento };
})(typeof window !== "undefined" ? window : globalThis);
