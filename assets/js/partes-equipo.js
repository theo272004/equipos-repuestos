// «Me está molestando tal parte»: reúne lo que se sabe de una parte de un equipo.
// Qué ha pasado, qué se hace normalmente, qué repuesto lleva y si hay en almacén.
// Lo usan las guías 3D, la consola (npm run mtto -- parte …) y el MCP. No usa nada del navegador.
(function () {
  "use strict";
  const plano = (v) => String(v ?? "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

  // Cada parte: id, nombre, palabras con las que la nombran, lugar en el 3D y guías que ya existen.
  // `r` son palabras que, en los repuestos del plan, señalan esta parte.
  const ELEC = /\bsensor|\bplc\b|pantalla|\bhmi\b|variador|tablero|\bcables?\b|contactor|\bfusible|fusilera|comunicaci|electric|tension en|\bcorto|tomacorriente|\brele|interfaz|no accedia/;
  const EQUIPOS = {
    blister3: { c: "17332003", n: "Blister 3", guia: "manuales/blister3/guia/index.html", partes: [
      { id: "pvc", n: "Rollo y película de PVC", kw: /desbobin|rollo de pvc|pendulo|estira\w* (?:de |el )?pvc|empalme|bobina de pvc|tension del pvc/, r: /desen?bobin|pvc/, foco: "rollo", g: [["El PVC se estira o pierde el paso", "estira/1"], ["Sale un pliegue", "pliegue/1"]] },
      { id: "tunel", n: "Túnel de calefacción", kw: /tunel|precalent|resistencia|termocupla|calefacc/, r: /tunel|resistencia|termocupla/, foco: "tunel", g: [["El PVC se pega o se parte", "pega/1"]] },
      { id: "formado", n: "Estación de formado", kw: /formad|formaci|malform|mal form|alveol|albeol|plancha de form|soplado|preestirad/, r: /formad|estaciones|arandela de presion/, foco: "formado", g: [["Alvéolos mal formados", "alveolo/1"], ["Suena duro", "ruido/1"], ["Se escapa aire o agua", "fuga/1"], ["Revisar las arandelas", "arandelas/1"]] },
      { id: "avance", n: "Avance y correas", kw: /avance|indexad|pinza|traccion|arrastre|\bpaso\b|correa|banda de transmision/, r: /correa|motriz/, foco: "avance" },
      { id: "tolva", n: "Tolva y llenado", kw: /tolva|llenad|cepillo|alimentad|alimentaci|resbaladera|vibrador|cuadre de \w+ caps/, r: /tolva|cepillo/, foco: "llenado" },
      { id: "vision", n: "Cámara y rechazo", kw: /camara|vision|rechaz|descarte|seavision/, r: /camara/, foco: "revisa" },
      { id: "sellado", n: "Estación de sellado", kw: /sellad|filtraci|plancha de enfri|aluminio|\bfoil|refrigeraci|enfriando|no sella/, r: /sellad/, foco: "sello", g: [["El blíster filtra", "filtra/1"], ["El sellado se calienta o se apaga", "caliente2/1"], ["El blíster se pega en la plancha", "pegaSello/1"], ["Suena duro", "ruidoSello/1"], ["Revisar las arandelas", "arandelasSello/1"]] },
      { id: "impresion", n: "Impresión del aluminio", kw: /impres|hapa|\blote\b|grabad|codific/, r: /impres|tinta/, foco: "impresion" },
      { id: "troquel", n: "Perforado y troquel", kw: /troquel|\bcorte\b|cuchilla|punzon|perforac|matriz|gacheta/, r: /troquel|corte|gacheta|cuchilla/, foco: "troquel" },
      { id: "salida", n: "Salida de blísteres", kw: /banda de salida|banda transport|salida de blister|ventosa|\bpala\b|separa los blister|entrega/, r: /banda|ventosa/, foco: "separa" },
      { id: "electrico", n: "Eléctrico, sensores y pantalla", kw: new RegExp(ELEC.source + "|palpador|fotocelda|foto recep"), r: /valvula|solenoide|sensor|rele/, foco: "maquina" }
    ] },
    integra320: { c: "17332004", n: "Integra320", guia: "manuales/integra320/guia/index.html", fuera: /^\W*e?s?t?uchadora|^se cambian palitos de la estuch/, fueraN: "estuchadora", partes: [
      { id: "rollos", n: "Rollos de PVC y empalme", kw: /rollo de pvc|desbobin|empalme|bobina de pvc/, r: /desbobin/, foco: "rollos" },
      { id: "precalienta", n: "Precalentado", kw: /precalent|resistencia|termocupla|baquelita/, r: /resistencia|termocupla|estado solido|est solido/, foco: "precalienta" },
      { id: "forma", n: "Formado", kw: /formad|formaci|mal form|malform|alveol|albeol|molde/, r: /formad/, foco: "forma" },
      { id: "avance", n: "Avance y arrastre", kw: /avance|arrastre|traccion|perdida de tiempo|rodillo/, r: /arrastre|rodillo/, foco: "avance" },
      { id: "alimenta", n: "Alimentación y cargadores", kw: /cargador|tolva|alimentaci|alimentador|vibrador|diafragma|diagrama|escobilla|cepillo/, r: /tolva|cargador|diafragma/, foco: "alimenta" },
      { id: "camara", n: "Cámaras", kw: /camara|telecamara|vision|seavision|lente/, r: /camara/, foco: "camara" },
      { id: "aluminio", n: "Rollo de aluminio", kw: /aluminio|\bfoil/, r: /aluminio|foil/, foco: "aluminio" },
      { id: "sella", n: "Sellado", kw: /sellad|soldadura|grafilad|mordaza|no sella/, r: /sellad|resorte compr/, foco: "sella" },
      { id: "corta", n: "Perfora, marca y corta", kw: /troquel|\bcorte\b|cuchilla|punzon|perforac|matriz/, r: /troquel|corte|cuchilla/, foco: "corta" },
      { id: "ventosas", n: "Ventosas y vacío", kw: /ventosa|vacio|maltrato en (?:el )?blister|blister maltratad|cayendo los blister|entrega de los blister|tambor|mala? salida/, r: /vacio|grafito|ventosa/, foco: "ventosas" },
      { id: "cinta", n: "Cinta de salida y rechazo", kw: /banda|cinta|separadores|rechaz/, r: /banda|cinta/, foco: "cinta" },
      { id: "electrico", n: "Armario, pantalla y sensores", kw: new RegExp(ELEC.source + "|reinicia"), r: /sensor|relay|rele|prox/, foco: "armario" }
    ] },
    gkf2600: { c: "17333005", n: "Encapsuladora Bosch GKF 2600", guia: "manuales/gkf2600/guia/index.html", partes: [
      { id: "entrada", n: "Entrada de cápsulas", kw: /magazin|trinche|capsulas? vacia|entrega de capsula|ingresando|bajante|horquilla|microgran|tolva de capsula|reguero/, r: /bajante/, foco: 1, g: [["No entran cápsulas", "entrada/1"]] },
      { id: "separa", n: "Separación por vacío", kw: /vacio|separac|succion|sin abrir|sin separar|captador/, r: /separacion|anillo rascador/, foco: 1, g: [["Las cápsulas no abren", "vacio/1"]] },
      { id: "dosifica", n: "Dosificación y disco", kw: /dosific|\bdisco|raspador|slitget|\bpolvo|\bpeso|tamping|microgranilo|punzon/, r: /dosific|disco/, foco: 5, g: [["El polvo no llega", "polvo/1"], ["Montar y cuadrar el disco", "cuadrar/1"], ["Desmontar el dosificador", "desmontar/1"], ["Se perdieron los tiempos", "tiempos/1"]] },
      { id: "rechazo", n: "Rechazo", kw: /rechaz|no conforme|botador/, r: /rechazo/, foco: 7, g: [["Bota cápsulas buenas", "rechazo/1"]] },
      { id: "cierre", n: "Cierre", kw: /\bcierre|capsulas? (?:larga|abierta)|longitud de capsula|\bdomos?\b/, r: /cierre|sellado/, foco: 9, g: [["Cierran mal o se aplastan", "cierre/1"]] },
      { id: "salida", n: "Expulsores y salida", kw: /expuls|expusor|paloap|estacion 1[01]\b|sobrecarga|manifol|pin de|pines de soplad/, r: /expulsion|manifold|cilindros/, foco: 10, g: [["Un expulsor se trabó", "expulsor/1"], ["Se atascó la salida", "atasco/1"]] },
      { id: "torreta", n: "Torreta y segmentos", kw: /torreta|segmento|\bbloques?\b|porta ?tapa|porta ?cuerpo|\bleva\b|\bsline|slaider|parte superior/, r: /torreta|porta cuerpo|porta tapa|segmento/, foco: 6, g: [["Montar los segmentos", "torreta/1"]] },
      { id: "motriz", n: "Correas y transmisión", kw: /correa|tiempos? (?:mecanic|perdid|rotativ)|reductor|transmision|motor principal/, r: /motriz|correa/, foco: 0, g: [["Se perdieron los tiempos", "tiempos/1"]] },
      { id: "elevador", n: "Elevador de producto", kw: /elevador|columna/, r: /elevador|columna/, foco: 0, fuera3d: "El elevador es un equipo aparte y no está en el 3D." },
      { id: "electrico", n: "Eléctrico, sensores y pantalla", kw: new RegExp(ELEC.source + "|circuito no cerrado|alarmas? en el equipo"), r: /sensor/, foco: 0, g: [["No arranca o la pantalla falla", "arranque/1"]] }
    ] },
    ms235: { c: "17334017", n: "Encelofanadora Marchesini MS235", guia: "manuales/ms235/guia/index.html", partes: [
      { id: "bobina", n: "Rollo de laminado y empalme", kw: /bobina|empalme|desbobin|rollo del? lamin|soporte del rollo/, r: /foil/, foco: "bobina" },
      { id: "fotocelula", n: "Centrado y fotocelda", kw: /fotoc|muesca|descentr|centrado|arruga/, r: /fotoc/, foco: "fotocelula" },
      { id: "arrastre", n: "Arrastre del laminado", kw: /arrastre|rodillo|rulo/, r: /arrastre/, foco: "arrastre" },
      { id: "soldadura", n: "Sellado y mordazas", kw: /mordaz|plancha|sellad|soldad|resistenc|termocupla|\bbrazos?\b|\blote\b|codific|impresora/, r: /sellado/, foco: "soldadura" },
      { id: "corte", n: "Corte", kw: /cuchill|\bcort(?:e|ar)\b/, r: /corte/, foco: "corte" },
      { id: "dosificacion", n: "Dosificación y OGA", kw: /dosific|\boga\b|tolva|tornillo sin fin|\bpolvo|agitador|extracci|vibrador/, r: /dosificacion/, foco: "dosificacion" },
      { id: "pinzas", n: "Pinzas y toma de sobres", kw: /pinza|toma de sobre|\bcarro\b/, r: /pinza/, foco: "pinzas" },
      { id: "salida", n: "Banda de salida", kw: /\bbanda|cinta|transportador|caida de|correa|pi[nñ]on/, r: /banda/, foco: "salida" },
      { id: "motor", n: "Motor, levas y lubricación", kw: /cadena|aceite|volant|motor principal|\bruido|seguidor|\blevas?\b/, r: /motor|leva/, foco: "motor" },
      { id: "armario", n: "Eléctrico, sensores y pantalla", kw: new RegExp(ELEC.source + "|taca"), r: /sensor|rele/, foco: "armario" }
    ] }
  };
  const HACE = [["Ajuste", "Ajustar"], ["Cambio de pieza", "Cambiar pieza"], ["Limpieza", "Limpiar"], ["Lubricacion", "Lubricar"], ["Reinicio", "Reiniciar"], ["Reparacion", "Reparar"]];
  // Piezas que los reportes nombran cuando hubo cambio.
  const COSAS = [["espárrago", /esparrago/], ["arandela", /arandela/], ["resorte", /resorte|muelle/], ["rodamiento", /rodamiento|balinera/], ["correa", /correa/], ["racor", /\bracor/], ["manguera", /manguera/], ["diafragma", /diafragma|diagrama/], ["ventosa", /ventosa/], ["sensor", /sensor|palpador|fotocelda/], ["cable", /\bcables?\b/], ["cuchilla", /cuchilla/], ["pin", /\bpin(?:es)?\b/], ["termocupla", /termocupla/], ["seguidor", /seguidor/], ["tornillo", /tornillo/], ["empaque", /empaque|sello\b|retenedor/], ["piñón", /pi[nñ]on/], ["motor", /\bmotor\b/], ["eje", /\bejes?\b/], ["buje", /\bbujes?\b/], ["baquelita", /baquelita/], ["guía", /\bguias?\b/]];

  const APODOS = { blister3: /^(?:blister|blisteadora) ?#? ?3$|b ?1240/, integra320: /integra|blister ?#? ?4$/, gkf2600: /bosch|gkf/, ms235: /ms ?-?235|schm?u?c?k|smu[ck]|encelofanadora/ };
  const de = (q) => { const t = plano(q); return EQUIPOS[t] ? { id: t, ...EQUIPOS[t] } : Object.entries(EQUIPOS).filter(([, e]) => e.c === t || plano(e.n) === t).map(([id, e]) => ({ id, ...e }))[0] || Object.entries(APODOS).filter(([, re]) => re.test(t)).map(([id]) => ({ id, ...EQUIPOS[id] }))[0] || null; };

  // Encuentra la parte por como la nombra la gente: «suena duro el formado», «la cuchilla», «no sella».
  const VACIAS = new Set("el la los las de del un una en y que se me no esta estan con por para molestando molesta falla fallando problema parte maquina equipo pieza tiene muy".split(" "));
  function buscar(equipo, texto) {
    const e = de(equipo), t = plano(texto); if (!e || !t) return [];
    const P = t.split(/[^a-z0-9ñ]+/).filter((w) => w.length > 2 && !VACIAS.has(w)).map((w) => w.replace(/(?:es|s)$/, ""));
    return e.partes.map((p) => {
      let n = 0; const nom = plano(p.n + " " + (p.g || []).map((g) => g[0]).join(" "));
      const todos = t.match(new RegExp(p.kw.source, "g")); if (todos) n += 6 * todos.length;
      for (const w of P) { if (nom.includes(w)) n += 4; else if (w.length > 3 && p.kw.source.includes(w)) n += 3; }
      return { parte: p, n };
    }).filter((x) => x.n > 0).sort((a, b) => b.n - a.n);
  }

  // Nombres de personas: no salen en la página. Se toman de quien firma los reportes.
  let personas = null;
  const sinNombres = (t) => { t = t.replace(/\b(?:al?|con|del?|por|la ayuda del?) (?:el )?(?:ing|ingeniero|t[eé]cnico|sr|señor)\.? [A-ZÁÉÍÓÚ][a-zá-ú]+/g, (m) => (/^la ayuda/.test(m) ? "la ayuda de un compañero" : /^de/.test(m) ? "de un compañero" : `${m.split(" ")[0]} un compañero`)); return personas ? t.replace(personas, "un compañero") : t; };
  // Quita encabezados de chat, teléfonos y el nombre repetido del equipo.
  function limpio(s, max = 230) {
    let t = sinNombres(String(s || "")).replace(/\[[^\]]{4,40}\]\s*[^:]{0,60}:/g, " ").replace(/\+?\d[\d\s]{8,}\d/g, " ").replace(/^[\s>•\-*]+/, "").replace(/^(?:estuchadora |blisteadora |mb )?(?:bl[uiíy]s?ter ?#? ?\d|integra(?: ?320)?(?: b4)?|bos?c?h[sc]?c?|schm?u+c?k+e?r|sch?mu+[ck]+e?r|sc?mu+[ck]*k?e?r|ms-?235)\s*(?:encapsuladora)?\s*[:.,\-]*\s*/i, "").replace(/\s+/g, " ").trim();
    t = t ? t[0].toUpperCase() + t.slice(1) : "";
    if (t.length <= max) return t; const c = t.slice(0, max), i = Math.max(c.lastIndexOf(". "), c.lastIndexOf(", ")); return (i > max * .6 ? c.slice(0, i) : c.slice(0, c.lastIndexOf(" "))) + "…";
  }
  const partesDe = (e, txt) => { const t = plano(txt); const L = e.partes.filter((p) => p.kw.test(t)); return L.length > 1 && /electrico|armario/.test(L.at(-1).id) && !/alarma de|sensor|cable/.test(t) ? L.slice(0, -1) : L; };
  const dias = (a, b) => Math.round((Date.parse(b + "T12:00:00Z") - Date.parse(a + "T12:00:00Z")) / 864e5);

  /* datos: { registros, inspecciones, plan (equipo de EQUIPOS_PLAN), corte, coincide(codigo, registro), stock(cod) → {exist, ub, actualizado} } */
  function expedientes(equipo, datos) {
    const e = de(equipo); if (!e) return null;
    const firmas = [...new Set((datos.registros || []).flatMap((r) => String(r.tec || "").match(/[A-Za-zÁ-ú]{4,}/g) || []).map((x) => x.toLowerCase()))].filter((x) => !/^(mec[aá]nico|t[eé]cnico|el[eé]ctric|turno|noche|operari|planta)/.test(x));
    personas = firmas.length ? new RegExp(`(?<![A-Za-zÁ-ú])(?:${firmas.join("|")})(?![A-Za-zÁ-ú])`, "gi") : null;
    const todos = (datos.registros || []).filter((r) => datos.coincide(e.c, r)), ajenos = e.fuera ? todos.filter((r) => e.fuera.test(plano(r.de))) : [];
    const regs = todos.filter((r) => !ajenos.includes(r)).sort((a, b) => String(b.f).localeCompare(String(a.f)));
    const fechas = (datos.registros || []).map((r) => r.f).filter(Boolean).sort(), desde = fechas[0] || "", hasta = fechas.at(-1) || "";
    const insp = (datos.inspecciones || []).filter((i) => String(i.eq) === e.c).sort((a, b) => String(b.fecha).localeCompare(String(a.fecha)));
    const plan = (datos.plan?.r || []).filter((x) => x.cod && x.d);
    const partes = e.partes.map((p) => {
      const R = regs.filter((r) => partesDe(e, r.de).includes(p)), I = insp.filter((i) => p.kw.test(plano(`${i.revisado} ${i.hallazgos}`)));
      const hace = HACE.map(([k, t]) => [t, R.filter((r) => plano(r.ac).includes(plano(k))).length]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]);
      const cam = R.filter((r) => plano(r.ac).includes("cambio de pieza") || /\bcambi[ao]|reemplaz|remplaz/.test(plano(r.de)));
      const cosas = COSAS.map(([n, re]) => [n, cam.filter((r) => re.test(plano(r.de))).length, re]).filter((x) => x[1]).sort((a, b) => b[1] - a[1]).slice(0, 5);
      const mes = R.filter((r) => hasta && dias(r.f, hasta) <= 30).length;
      const sirve = new Map(); for (const x of plan) { const t = plano(`${x.s} ${x.d}`), propia = p.r?.test(t), cosa = !x.s && cosas.some((c) => c[1] > 1 && c[2].test(plano(x.d))); if (propia || cosa) { const v = sirve.get(x.cod); if (!v || (propia && !v.propia)) sirve.set(x.cod, { cod: x.cod, d: x.d, e: Number(x.e) || 0, ub: x.ub || "", propia: !!propia }); } }
      const pend = [...R.filter((r) => /pendiente/i.test(r.ef || "")).slice(0, 4).map((r) => ({ f: r.f, t: limpio(r.de, 170), id: r.id })), ...I.filter((i) => (i.estado || "abierta") !== "cerrada").flatMap((i) => (i.piezas || []).filter((x) => p.kw.test(plano(x.d)) || (i.piezas || []).length === 1).map((x) => ({ f: i.fecha, t: limpio(x.d, 170), id: i.id })))].sort((a, b) => b.f.localeCompare(a.f)).slice(0, 4);
      const ult = [...R.map((r) => ({ f: r.f, t: limpio(r.de), id: r.id })), ...I.map((i) => ({ f: i.fecha, t: limpio(i.hallazgos || i.revisado), id: i.id }))].sort((a, b) => b.f.localeCompare(a.f)).slice(0, 6);
      return { id: p.id, n: p.n, foco: p.foco, guias: p.g || [], ...(p.fuera3d ? { fuera3d: p.fuera3d } : {}), veces: R.length, mes, hace, cambio: cam[0]?.f || "", cosas: cosas.map((c) => [c[0], c[1]]), consejo: consejo({ veces: R.length, mes, hace, cambio: cam[0]?.f, hasta }), pend, ult, rep: [...sirve.values()].sort((a, b) => b.propia - a.propia || b.e - a.e) };
    });
    return { id: e.id, c: e.c, n: e.n, desde, hasta, corte: datos.corte || "", total: regs.length, sinParte: regs.filter((r) => !partesDe(e, r.de).length).length, ajenos: ajenos.length ? [e.fueraN, ajenos.length] : null, partes };
  }
  // Regla sencilla y a la vista: no adivina, cuenta lo que dicen los reportes.
  function consejo({ veces, mes, hace, cambio, hasta }) {
    if (!veces) return "No hay reportes de esta parte. Empieza por mirarla y limpiarla, y deja anotado lo que encuentres.";
    const a = hace[0], dCam = cambio ? dias(cambio, hasta) : null;
    if (mes >= 3) return `Va ${mes} veces en el último mes de reportes. ${a?.[0] === "Cambiar pieza" ? "Se cambia y vuelve a fallar: busca qué la está dañando antes de montar otra." : `${a ? a[0] : "Lo que se hace"} no está bastando: desmonta, mide la pieza y decide si ya toca cambiarla.`}`;
    if (!a) return "Los reportes no dicen qué se hizo. Revísala primero y anota la solución.";
    const pri = a[0] === "Cambiar pieza" ? "Casi siempre termina en cambio de pieza. Ten el repuesto a la mano antes de desarmar." : `Lo normal aquí es ${a[0].toLowerCase()}. Empieza por eso antes de cambiar nada.`;
    return pri + (a[0] !== "Cambiar pieza" && dCam !== null && dCam <= 30 ? " Se cambió algo hace poco: revisa que haya quedado bien asentado." : "");
  }
  // Con qué nombre sale cada equipo en los reportes de turno.
  const EN_REPORTES = { 17332004: "Integra 320", 17333005: "Bosch", 17334017: "MS235 Schmucker" };
  const coincide = (c, r) => { const v = window.IDENTIDAD_MTTO?.coincide(c, r); return v === undefined ? r.eq === EN_REPORTES[c] : v; };
  window.PARTES_EQUIPO = { EQUIPOS, de, buscar, expedientes, limpio, coincide };
})();
