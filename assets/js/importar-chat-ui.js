// ============================================================================
//  IMPORTADOR DE CHAT DE WHATSAPP (.zip / .txt) EN EL NAVEGADOR
// ============================================================================
//  Permite subir el export del grupo "Mtto Medicamentos" directamente desde la
//  app web (Turno → Reportes o Ajustes → De cuándo son los datos):
//    - Descomprime el .zip en el navegador con JSZip (cargado bajo demanda)
//    - Aplica las mismas reglas que scripts/importar-reportes-whatsapp.mjs +
//      window.MTTO_LECTOR
//    - Muestra vista previa de reportes y novedades NUEVAS sin duplicar
//    - Guarda novedades en MTTO_STORE (Firebase mtto_registros) y reportes
//      extra en localStorage + Firebase datos/reportes_chat_v1 (sin tocar
//      reportes_turno para no disparar avisos repetidos del bot de Telegram)
// ============================================================================

(function () {
  const JSZIP_CDN = "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";
  const LS_KEY = "equipos-reportes-chat-v1";
  const DOC_ID = "reportes_chat_v1";
  const DESDE = "2026-08-01";
  const SUPERVISORES = /juan guilarte|fnegrete|estiven fuentes/i;

  const esc = (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ic = (n, c) => (window.IC ? window.IC(n, c) : "");
  const sinTilde = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  // --------------------------------------------------- persistencia reportes extra
  let extras = cargarLocal();
  let nubeSuscrita = false;

  function cargarLocal() {
    try {
      const a = JSON.parse(localStorage.getItem(LS_KEY) || "[]");
      return Array.isArray(a) ? a : [];
    } catch { return []; }
  }

  function fusionarReportes(lista) {
    if (!Array.isArray(window.REPORTES_TURNO)) window.REPORTES_TURNO = [];
    const map = new Map();
    window.REPORTES_TURNO.forEach((r) => { if (r && r.id) map.set(r.id, r); });
    (lista || []).forEach((r) => { if (r && r.id && !map.has(r.id)) map.set(r.id, r); });
    window.REPORTES_TURNO = [...map.values()].sort((a, b) => String(a.fecha + a.hora).localeCompare(String(b.fecha + b.hora)));
    try { window.reportesRenderSiVisible?.(); } catch {}
  }

  fusionarReportes(extras);
  // Lo llama reportes.js cuando llegan los reportes completos.
  window.reportesFusionarExtras = () => fusionarReportes(extras);

  function guardarExtras(nuevos) {
    const map = new Map();
    [...extras, ...(nuevos || [])].forEach((r) => { if (r && r.id) map.set(r.id, r); });
    extras = [...map.values()].sort((a, b) => String(a.fecha + a.hora).localeCompare(String(b.fecha + b.hora)));
    try { localStorage.setItem(LS_KEY, JSON.stringify(extras)); } catch {}
    fusionarReportes(extras);

    const C = window.CLOUD;
    if (C && C.enabled && C.db) {
      // Sin campo top-level "id" para que datosSubscribe() en profile-renderers.js lo ignore
      C.db.collection("datos").doc(DOC_ID).set({
        reportes: JSON.parse(JSON.stringify(extras)),
        updatedAt: new Date().toISOString()
      }, { merge: true }).catch((e) => console.warn("[ChatImporter] nube:", e));
    }
  }

  function suscribirNube() {
    const C = window.CLOUD;
    if (nubeSuscrita || !C || !C.enabled || !C.db) return;
    nubeSuscrita = true;
    C.db.collection("datos").doc(DOC_ID).onSnapshot((snap) => {
      if (!snap.exists) return;
      const d = snap.data() || {};
      const rem = Array.isArray(d.reportes) ? d.reportes : [];
      if (!rem.length) return;
      const map = new Map();
      [...extras, ...rem].forEach((r) => { if (r && r.id) map.set(r.id, r); });
      extras = [...map.values()];
      try { localStorage.setItem(LS_KEY, JSON.stringify(extras)); } catch {}
      fusionarReportes(extras);
    }, (e) => console.warn("[ChatImporter] snapshot:", e));
  }

  // ------------------------------------------------ lectura de ZIP / TXT
  function cargarJSZip() {
    if (window.JSZip) return Promise.resolve(window.JSZip);
    return new Promise((ok, mal) => {
      const s = document.createElement("script");
      s.src = JSZIP_CDN;
      s.onload = () => (window.JSZip ? ok(window.JSZip) : mal(new Error("No cargó JSZip")));
      s.onerror = () => mal(new Error("No se pudo descargar JSZip para abrir el .zip (revisa tu conexión)"));
      document.head.appendChild(s);
    });
  }

  function decodificarBytes(buf) {
    try {
      return new TextDecoder("utf-8", { fatal: true }).decode(buf);
    } catch {
      return new TextDecoder("windows-1252").decode(buf);
    }
  }

  async function leerArchivoChat(file) {
    const nombre = file.name || "";
    if (/\.zip$/i.test(nombre)) {
      const JSZip = await cargarJSZip();
      const zip = await JSZip.loadAsync(await file.arrayBuffer());
      const txtEntry = Object.values(zip.files).find((f) => !f.dir && /\.txt$/i.test(f.name) && !/^__MACOSX\//i.test(f.name));
      if (!txtEntry) throw new Error("El archivo ZIP no contiene ningún archivo .txt de chat.");
      const u8 = await txtEntry.async("uint8array");
      return decodificarBytes(u8).replace(/\r\n/g, "\n");
    }
    if (/\.txt$/i.test(nombre)) {
      const buf = await file.arrayBuffer();
      return decodificarBytes(buf).replace(/\r\n/g, "\n");
    }
    throw new Error("Formato no compatible. Sube el archivo .zip o .txt exportado de WhatsApp.");
  }

  // ------------------------------------------ parser (igual que script Node)
  const RE_ENCABEZADO = /^(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}),\s*(\d{1,2}):(\d{2})\s*(?:([ap])\.?\s*m\.?)?\s+-\s+([\s\S]*)$/i;
  const RE_ENCABEZADO_IOS = /^\[(\d{1,2})\/(\d{1,2})\/(\d{2}|\d{4}),\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*(?:([ap])\.?\s*m\.?)?\]\s+([\s\S]*)$/i;

  function parseMensajes(texto) {
    const msgs = [];
    let actual = null;
    for (const cruda of texto.split("\n")) {
      const linea = cruda.replace(/[\u202f\u00a0]/g, " ");
      const ios = linea.replace(/^[\u200e\u200f]+/, "").match(RE_ENCABEZADO_IOS);
      const m = ios || linea.match(RE_ENCABEZADO);
      if (m) {
        if (actual) msgs.push(actual);
        const [, a1, a2, anio, hh, mm, ap, resto] = m;
        const [d, mes] = ios && Number(a1) <= 12 ? [a2, a1] : [a1, a2];
        let h = Number(hh);
        if (ap) h = (h % 12) + (ap.toLowerCase() === "p" ? 12 : 0);
        const i = resto.indexOf(": ");
        const conAutor = i > 0 && i < 60;
        actual = {
          fecha: `${anio.length === 2 ? "20" + anio : anio}-${String(mes).padStart(2, "0")}-${String(d).padStart(2, "0")}`,
          hora: `${String(h).padStart(2, "0")}:${mm}`,
          autor: conAutor ? resto.slice(0, i).trim() : "",
          cuerpo: [conAutor ? resto.slice(i + 2) : resto]
        };
      } else if (actual) {
        actual.cuerpo.push(cruda);
      }
    }
    if (actual) msgs.push(actual);
    return msgs
      .filter((m) => m.autor)
      .map((m) => ({ ...m, cuerpo: m.cuerpo.join("\n").replace(/\n{3,}/g, "\n\n").trim() }));
  }

  function agrupar(msgs) {
    const out = [];
    for (const m of msgs) {
      const prev = out[out.length - 1];
      if (prev && prev.autor === m.autor && prev.fecha === m.fecha && prev.hora === m.hora) prev.cuerpo += "\n" + m.cuerpo;
      else out.push({ ...m });
    }
    return out;
  }

  const idDe = (m) => `rt-${m.fecha.replace(/-/g, "")}-${m.hora.replace(":", "")}`;
  const limpiarCuerpo = (c) => c
    .replace(/<Se edit[óo] este mensaje\.?>/gi, "")
    .replace(/Se elimin[oó] este mensaje\.?/gi, "")
    .replace(/<Multimedia omitido>/gi, "")
    .replace(/[\u200e\u200f]/g, "")
    .replace(/<Mensaje de [^>\n]*>/gi, "")
    .replace(/<(imagen omitida|video omitido|audio omitido|sticker omitido|GIF omitido|documento omitido)>/gi, "")
    .replace(/\[Reenviado\]\s*/gi, "")
    .replace(/\u00a0/g, " ")
    .trim();

  function cabeceraDeReporte(cuerpo) {
    const cab = cuerpo.replace(/[*_]/g, "").split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 4).join(" ").toLowerCase();
    return /\breporte\b/.test(cab) || (/\bturno\b/.test(cab) && /(sede|grupo|d[ií]a|noche|\bsd\s*\d)/.test(cab)) || /^\d{4}[-/]\d{1,2}[-/]\d{1,2}\b/.test(cab);
  }

  function detectarSede(cuerpo, autor) {
    const T = window.TURNOS || null;
    const norm = cuerpo.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
    const head = norm.split("\n").slice(0, 5).join(" ");
    if (/\b(?:SEDE|SD)\s*2\b|\bVIA\s*40\b|\bPLANTA\s*2\b/.test(head)) return "Sede 2";
    if (/\b(?:SEDE|SD)\s*4\b/.test(head)) return "Sede 4";
    const esSede4Exclusivo = /\b(?:HUTTLIN|FETTE|BOSCH|BOSHC|NJP\s*[13]|INTEGRA|MB\s*432|SCHMUCKER|MS\s*235|CB\s*550|MARZIO\s*[145]|CL\s*[34]|R200|R400)\b/.test(norm);
    const esSede2Firma = /\b(?:C(?:ENTRO)?\s*(?:DE\s*)?LIQUIDOS?\s*1|CL\s*1|ENVASAD\w*\s*1)\b/.test(norm) ||
      (/\bGB\s*100\b/.test(norm) && /\b(?:BLISTER\s*5|B5|RONCHI|CD\s*40)\b/.test(norm));
    if (esSede2Firma && !esSede4Exclusivo) return "Sede 2";
    const g = T && T.grupoDeAutor ? T.grupoDeAutor(autor) : null;
    return g ? g.sede : "Sede 4";
  }

  function pistaDe(cuerpo) {
    const head = String(cuerpo || "").replace(/\*/g, "").slice(0, 400).replace(/\bbuen[oa]s\s+d[ií]as?\b/gi, "");
    if (/\b20\s*:\s*00\s*[-a]\s*0?8\s*:\s*00\b/.test(head) || /\bnoche\b/i.test(head)) return "Noche";
    if (/\b0?8\s*:\s*00\s*[-a]\s*20\s*:\s*00\b/.test(head) || /\bd[ií]as?\b|\bma[ñn]ana\b/i.test(head)) return "Día";
    return "";
  }

  function turnoReal(msg) {
    const T = window.TURNOS || null;
    const pista = msg.pista !== undefined ? msg.pista : pistaDe(msg.cuerpo);
    if (T && T.turnoDelMensaje) return T.turnoDelMensaje(msg.fecha, msg.hora, msg.autor, pista);
    const turno = pista || (msg.hora < "14" ? "Noche" : "Día");
    return { turno, fecha: msg.fecha, grupo: "" };
  }

  function detectarTurno(msg) {
    const t = turnoReal(msg);
    const head = msg.cuerpo.replace(/\*/g, "").slice(0, 400);
    const escrito = (head.match(/grupo\s*#?\s*([1-3])\b/i) || [])[1];
    const grupo = t.grupo ? t.grupo.replace(/^Grupo Sede /, "Grupo ") : escrito ? `Grupo ${escrito}` : "";
    return [grupo, t.turno].filter(Boolean).join(" · ");
  }

  const SKIP_EQUIPO = [
    /equipos\s+operativ/i, /equipos\s+operando/i, /^[\s>*_\-=#•·]+$/,
    /^\d{4}[\/-]\d{1,2}[\/-]\d{1,2}$/, /^\d{1,2}\/\d{1,2}\/\d{4}$/,
    /sede\s*\d/i, /^\s*sd\s*\d/i, /grupo\s*#?\s*\d/i, /^turno\b/i, /^\[?\s*area\s+de/i,
    /^[\s>*_\-=#]*s[oó]lidos?[\s\]#]*$/i, /^[\s>*_\-=#]*l[ií]quidos?[\s\]#]*$/i, /^l[ií]quido\s*$/i, /^s[oó]lidos?\s*$/i,
    /tanques?\s+de\s+fabricacion/i, /tanque\s+de\s+fabricaci/i, /preparaci[oó]n\s+de\s+solucion/i,
    /<se\s+edit/i, /^buen[oa]s?\b/i, /^reporte\b/i, /^\d{1,2}:\d{2}\s*(a|-)\s*\d{1,2}:\d{2}/
  ];

  const ES_PROSA = (l) =>
    /\bse\s+(atiende|realiza|monta|limpia|cambia|encuentra|entrega|repara|ajusta|reinicia|desarma|calibra|procede|detecta|observa|presenta|recibe|solicita|necesita|coloca|quita|arma|baja|sube|pone|deja|requete|revisa)\b/i.test(l) ||
    (/\b(llamado|pendiente|qued[oó]\s|queda\s|se\s+env[ií]a|se\s+muestra|se\s+verifica)\b/i.test(l) && l.length > 40);

  const limpiarLinea = (l) => l.replace(/\u00a0/g, " ").replace(/^\s*[-•·]\s*/, "").replace(/\*/g, "").trim();

  function parseLineaEquipo(l) {
    const conColon = l.match(/^([^:]{1,48}):\s*(.*)$/);
    if (conColon) {
      const equipo = conColon[1].trim().replace(/\s*>\s*$/, "").trim();
      const producto = conColon[2].trim().replace(/\s*>\s*$/, "").trim();
      if (!equipo || /^\d+$/.test(equipo)) return null;
      return { equipo, producto };
    }
    const conNumero = l.match(/^(\D+?\s+#?\d+[A-Za-z#.\-]*)\s+(.+)$/);
    if (conNumero && conNumero[1].length <= 30) return { equipo: conNumero[1].trim(), producto: conNumero[2].trim() };
    const unaPalabraEq = l.match(/^([A-Za-zÁÉÍÓÚÑ][A-Za-zÁÉÍÓÚÑ0-9#.\-]{1,20})\s+(.+)$/);
    if (unaPalabraEq && unaPalabraEq[2].split(/\s+/).length <= 14) return { equipo: unaPalabraEq[1], producto: unaPalabraEq[2] };
    if (l.length <= 32 && !/\s\s/.test(l)) return { equipo: l, producto: "" };
    return null;
  }

  function partirNovedades(raw) {
    const t = String(raw || "").replace(/\r/g, "").replace(/\u00a0/g, " ").trim();
    if (!t) return [];
    const lineas = t.split("\n").map((l) => l.trim())
      .filter((l) => l && !/^[_=\-–—*#•·\s]+$/.test(l) && !/^noVEDADES?$/i.test(l.replace(/[^A-Za-z]/g, "")));
    if (!lineas.length) return [];
    const conEtiqueta = lineas.filter((l) => /^[-*]?[^:*\n]{1,48}\s*:\s*\S/.test(l));
    if (conEtiqueta.length >= 2 || (conEtiqueta.length >= 1 && lineas.length <= conEtiqueta.length + 2)) return lineas;
    const paras = t.split(/\n{2,}/).map((s) => s.replace(/\s*\n\s*/g, " ").trim()).filter(Boolean);
    if (paras.length >= 2) return paras;
    const trozos = [];
    let buf = "";
    for (const l of lineas) {
      const nuevo = !buf ||
        (/^[A-ZÁÉÍÓÚÑ0-9][A-Za-z0-9ÁÉÍÓÚÑ #/.\-]{1,30}\s/.test(l) && ES_PROSA(buf) && !ES_PROSA(l)) ||
        (ES_PROSA(l) && /^[A-ZÁÉÍÓÚÑ0-9]/.test(l) && buf.length > 120);
      if (nuevo && buf) { trozos.push(buf); buf = l; } else buf = buf ? `${buf} ${l}` : l;
    }
    if (buf) trozos.push(buf);
    return trozos.filter(Boolean);
  }

  function partirCuerpo(cuerpo) {
    const reNov = /(?:^|\n)[ \t]*(?:[-=_*•·\s]{0,120})\b(?:NOVEDADES?|NIVEDADES?|Novedades?|Nota)\b[ \t]*[:*]?[ \t]*/i;
    const m = reNov.exec(cuerpo);
    if (m) return { bloqueEq: cuerpo.slice(0, m.index), bloqueNov: cuerpo.slice(m.index + m[0].length) };
    const lineas = cuerpo.split("\n");
    let corte = -1;
    for (let i = 0; i < lineas.length; i++) {
      const l = limpiarLinea(lineas[i]);
      if (!l || SKIP_EQUIPO.some((re) => re.test(l)) || /^\d{1,2}:\d{2}\b/.test(l)) continue;
      const conColonCorto = /^([^:]{1,40}):\s*\S/.test(l);
      if (ES_PROSA(l) && !conColonCorto) { corte = i; break; }
      if (!parseLineaEquipo(l)) { corte = i; break; }
    }
    if (corte < 0) return { bloqueEq: cuerpo, bloqueNov: "" };
    return { bloqueEq: lineas.slice(0, corte).join("\n"), bloqueNov: lineas.slice(corte).join("\n") };
  }

  function parseEquipos(bloque) {
    const eqs = [];
    const vistos = new Set();
    for (const cruda of bloque.split("\n")) {
      const l = limpiarLinea(cruda);
      if (!l || SKIP_EQUIPO.some((re) => re.test(l)) || /^\d{1,2}:\d{2}\b/.test(l)) continue;
      const eq = parseLineaEquipo(l);
      if (!eq) continue;
      const clave = `${eq.equipo.toLowerCase()}|${eq.producto.toLowerCase()}`;
      if (vistos.has(clave)) continue;
      vistos.add(clave);
      eqs.push(eq);
    }
    return eqs;
  }

  function reporteDe(msg) {
    const cuerpo = limpiarCuerpo(msg.cuerpo);
    const { bloqueEq, bloqueNov } = partirCuerpo(cuerpo);
    return {
      id: idDe(msg),
      fecha: msg.fecha,
      hora: msg.hora,
      autor: tecnico(msg.autor), // el sitio es público: del teléfono solo quedan 4 dígitos
      sede: detectarSede(cuerpo, msg.autor),
      turno: detectarTurno({ ...msg, cuerpo }),
      fechaTurno: turnoReal({ ...msg, cuerpo }).fecha,
      equipos: parseEquipos(bloqueEq),
      novedades: partirNovedades(bloqueNov),
      texto: cuerpo
    };
  }

  const tecnico = (autor) => {
    const tel = autor.replace(/\D/g, "");
    if (/^\+?[\d\s]+$/.test(autor) && tel.length >= 7) return `Tecnico ...${tel.slice(-4)}`;
    return autor.replace(/^@/, "");
  };

  function esRuido(r) {
    const de = sinTilde(r.de);
    if (/^[^\n:]{1,40}(:|\n)\s*(montaje|limpieza|stand ?by|disponible|inspeccion|mtto|mantenimiento)\b[^\n]{0,45}$/.test(de) && !/\bse\s/.test(de)) return true;
    if (/^[^\n:]{1,40}:\s*area (limpia|disponible)\b/.test(de) && !/\bse\s/.test(de.replace(/\n[\s\S]*$/, ""))) return true;
    if (/^(lucho|don|ing)\b[^\n]{0,25}(buen[oa]s?|saludos)[^\n]{0,20}\n\s*el reporte de lo que se hizo/.test(de)) return true;
    if (/viejo querido|se nos escapan|^ya se soluciono|^gracias\b|^buen(os|as)? (dias|tardes|noches)\b[^\n]{0,30}$/.test(de)) return true;
    return /no identificado/i.test(r.eq || "") && de.length < 25;
  }

  // ------------------------------------------------ análisis de archivo
  function analizarTexto(texto) {
    const L = window.MTTO_LECTOR;
    const M = window.MTTO;
    const S = window.MTTO_STORE;
    if (!L || !M || !M.reglas) throw new Error("No cargó el lector de novedades (MTTO_LECTOR).");

    const R = M.reglas;
    const reOper = new RegExp(R.operativo);
    const rePend = new RegExp(R.pendiente);

    const msgs = agrupar(parseMensajes(texto).filter((m) => m.fecha >= DESDE));
    if (!msgs.length) throw new Error("No se encontraron mensajes con formato de WhatsApp en el archivo.");

    const entradas = [];
    for (const m of msgs) {
      if (SUPERVISORES.test(m.autor)) continue;
      const cuerpo = limpiarCuerpo(m.cuerpo);
      if (!cuerpo) continue;
      const lectura = L.leer(cuerpo);
      if (!lectura.novedades.length && lectura.estados.length < 2) continue;
      entradas.push({ msg: { ...m, cuerpo }, lectura });
    }

    // 1. Reportes nuevos
    const previosRep = Array.isArray(window.REPORTES_TURNO) ? window.REPORTES_TURNO : [];
    const idsRep = new Set(previosRep.map((r) => r.id));
    const ultimoPrevioRep = previosRep.reduce((max, r) => (r.id > max ? r.id : max), "");
    const reportesNuevos = [];
    const idsNuevosRep = new Set();

    for (const { msg, lectura } of entradas) {
      if (!cabeceraDeReporte(msg.cuerpo) && lectura.estados.length < 2) continue;
      const baseId = idDe(msg);
      if (baseId <= ultimoPrevioRep && !idsRep.has(baseId) && !cabeceraDeReporte(msg.cuerpo)) continue;
      if (idsRep.has(baseId)) continue;
      const r = reporteDe(msg);
      let id = r.id;
      let n = 2;
      while (idsRep.has(id) || idsNuevosRep.has(id)) id = `${r.id}-${n++}`;
      r.id = id;
      idsNuevosRep.add(id);
      reportesNuevos.push(r);
    }

    // 2. Novedades nuevas para Registro diario
    const regsActuales = S ? S.registros() : [];
    const ultimoLeido = regsActuales.reduce((max, r) => (r.rid && r.rid > max ? r.rid : max), "");
    const ridsRegistro = new Set(regsActuales.map((r) => r.rid).filter(Boolean));
    let seq = regsActuales.reduce((max, r) => {
      const m = /-(\d+)$/.exec(r.id || "");
      return Math.max(max, m ? Number(m[1]) : 0);
    }, 0);

    const mensajesNuevos = entradas.filter(({ msg }) => {
      const rid = idDe(msg);
      return rid > ultimoLeido || (cabeceraDeReporte(msg.cuerpo) && !ridsRegistro.has(rid) && !idsRep.has(rid));
    });

    const novedadesNuevas = [];
    for (const { msg, lectura } of mensajesNuevos) {
      const { turno: t, fecha: f } = turnoReal(msg);
      const sede = detectarSede(msg.cuerpo, msg.autor);
      const rid = idDe(msg);
      for (const n of lectura.novedades) {
        if (esRuido({ de: n.de, eq: n.eq })) continue;
        seq++;
        const eq = L.porSede ? L.porSede(n.eq, sede) : n.eq;
        const ar = eq !== n.eq && L.areaDe ? L.areaDe(eq) : n.ar;
        const oper = reOper.test(L.norm(n.de));
        const pend = rePend.test(L.norm(n.de));
        novedadesNuevas.push({
          id: `H${f.replace(/-/g, "")}-${String(seq).padStart(4, "0")}-${rid.slice(-4)}`,
          f,
          hr: msg.hora,
          rid,
          t,
          s: sede,
          eq,
          ar,
          cat: n.cat,
          tp: n.tp,
          fa: n.fa || "Sin clasificar",
          ac: n.ac,
          de: n.de,
          min: n.min,
          det: null,
          ef: pend && oper ? "Operativo con pendiente" : pend ? "Pendiente" : oper ? "Operativo" : "Sin cierre",
          frep: n.frep,
          tec: tecnico(msg.autor),
          src: "chat"
        });
      }
    }

    const fechasMsgs = msgs.map((m) => m.fecha).sort();
    return {
      totalMensajes: msgs.length,
      desdeArchivo: fechasMsgs[0] || "",
      hastaArchivo: fechasMsgs[fechasMsgs.length - 1] || "",
      reportesNuevos,
      novedadesNuevas
    };
  }

  // ------------------------------------------------------- Modal UI
  let estado = { fase: "idle", archivo: "", error: "", resultado: null };

  function ultimoReporteFecha() {
    const R = Array.isArray(window.REPORTES_TURNO) ? window.REPORTES_TURNO : [];
    if (!R.length) return "sin reportes";
    return R.map((r) => `${r.fecha}${r.hora ? " " + r.hora : ""}`).sort().pop();
  }

  function asegurarModal() {
    if (document.getElementById("ciModalBackdrop")) return;
    const div = document.createElement("div");
    div.id = "ciModalBackdrop";
    div.className = "zm-modal-backdrop";
    div.hidden = true;
    div.innerHTML = `<div class="zm-modal ci-modal" role="dialog" aria-modal="true" aria-labelledby="ciModalTitle">
      <div class="zm-modal__head">
        <div>
          <h3 id="ciModalTitle">Subir chat de WhatsApp (.zip o .txt)</h3>
          <p class="zm-mute" style="margin:2px 0 0">Importa reportes de turno y novedades nuevas sin duplicar lo anterior</p>
        </div>
        <button type="button" class="zm-modal__close" data-ci="cerrar" aria-label="Cerrar">&times;</button>
      </div>
      <div id="ciModalBody"></div>
    </div>`;
    document.body.appendChild(div);

    div.addEventListener("click", (e) => {
      if (e.target === div) { cerrar(); return; }
      const b = e.target.closest("[data-ci]");
      if (!b) return;
      const a = b.dataset.ci;
      if (a === "cerrar") cerrar();
      else if (a === "reiniciar") { estado = { fase: "idle", archivo: "", error: "", resultado: null }; pintarModal(); }
      else if (a === "elegir") document.getElementById("ciFileInput")?.click();
      else if (a === "confirmar") confirmarImportacion();
    });

    div.addEventListener("change", (e) => {
      if (e.target && e.target.id === "ciFileInput" && e.target.files && e.target.files[0]) {
        procesarArchivo(e.target.files[0]);
      }
    });

    div.addEventListener("dragover", (e) => {
      const dz = e.target.closest(".ci-dropzone");
      if (dz) { e.preventDefault(); dz.classList.add("is-drag"); }
    });
    div.addEventListener("dragleave", (e) => {
      const dz = e.target.closest(".ci-dropzone");
      if (dz) dz.classList.remove("is-drag");
    });
    div.addEventListener("drop", (e) => {
      const dz = e.target.closest(".ci-dropzone");
      if (!dz) return;
      e.preventDefault();
      dz.classList.remove("is-drag");
      const file = e.dataTransfer?.files?.[0];
      if (file) procesarArchivo(file);
    });
  }

  async function procesarArchivo(file) {
    estado = { fase: "loading", archivo: file.name, error: "", resultado: null };
    pintarModal();
    try {
      const texto = await leerArchivoChat(file);
      const resultado = analizarTexto(texto);
      estado = { fase: "preview", archivo: file.name, error: "", resultado };
    } catch (err) {
      estado = { fase: "error", archivo: file.name, error: err?.message || String(err), resultado: null };
    }
    pintarModal();
  }

  function confirmarImportacion() {
    const res = estado.resultado;
    if (!res) return;
    if (res.reportesNuevos.length) guardarExtras(res.reportesNuevos);
    if (res.novedadesNuevas.length && window.MTTO_STORE?.guardarRegistro) {
      res.novedadesNuevas.forEach((nov) => window.MTTO_STORE.guardarRegistro(nov));
    }
    window.ABASTECIMIENTO?.limpiarCache?.();
    cerrar();
    window.SHELL?.toast?.(`Importados ${res.reportesNuevos.length} reportes y ${res.novedadesNuevas.length} novedades nuevas`, { tipo: "ok" });
  }

  function pintarModal() {
    const body = document.getElementById("ciModalBody");
    if (!body) return;

    if (estado.fase === "loading") {
      body.innerHTML = `<div class="ci-state">
        <p class="ux-strong">Analizando ${esc(estado.archivo)}…</p>
        <p class="zm-mute">Descomprimiendo y comparando contra el historial ya cargado.</p>
      </div>`;
      return;
    }

    if (estado.fase === "error") {
      body.innerHTML = `<div class="ux-note ux-note--bad" style="margin-bottom:14px">
        ${ic("alerta")}<span><b>No se pudo leer ${esc(estado.archivo)}:</b> ${esc(estado.error)}</span>
      </div>
      <div class="zm-form-acts">
        <button type="button" class="ux-btn" data-ci="cerrar">Cerrar</button>
        <button type="button" class="ux-btn ux-btn--primary" data-ci="reiniciar">Probar otro archivo</button>
      </div>`;
      return;
    }

    if (estado.fase === "preview" && estado.resultado) {
      const r = estado.resultado;
      const totalNuevos = r.reportesNuevos.length + r.novedadesNuevas.length;
      const s4 = r.reportesNuevos.filter((x) => x.sede === "Sede 4").length;
      const s2 = r.reportesNuevos.length - s4;
      const muestras = [
        ...r.reportesNuevos.slice(0, 6).map((x) => ({
          badge: `Reporte · ${x.sede}`,
          fecha: `${x.fecha} ${x.hora || ""}`,
          titulo: x.turno || x.autor || "Turno",
          txt: (x.novedades && x.novedades[0]) || `${(x.equipos || []).length} equipos listados`
        })),
        ...r.novedadesNuevas.slice(0, 6).map((x) => ({
          badge: `${x.s} · ${x.tp}`,
          fecha: `${x.f} ${x.hr || ""}`,
          titulo: x.eq,
          txt: x.de
        }))
      ].slice(0, 10);

      body.innerHTML = `
        <div class="ci-preview-kpis">
          <div class="zm-kpi zm-kpi--accent"><span>Reportes nuevos</span><strong>${r.reportesNuevos.length}</strong><small>Sede 4: ${s4} · Sede 2: ${s2}</small></div>
          <div class="zm-kpi zm-kpi--ok"><span>Novedades nuevas</span><strong>${r.novedadesNuevas.length}</strong><small>para Registro e Indicadores</small></div>
          <div class="zm-kpi"><span>Rango del archivo</span><strong style="font-size:16px">${esc(r.desdeArchivo)} → ${esc(r.hastaArchivo)}</strong><small>${r.totalMensajes} mensajes leídos</small></div>
        </div>

        ${totalNuevos ? `
          <div class="ci-preview-list">
            ${muestras.map((m) => `
              <div class="ci-preview-item">
                <div class="ci-preview-item__head">
                  <span class="zm-ev__src">${esc(m.badge)}</span>
                  <span class="zm-ev__fecha">${esc(m.fecha)}</span>
                  <strong>${esc(m.titulo)}</strong>
                </div>
                <p>${esc(String(m.txt || "").slice(0, 160))}${String(m.txt || "").length > 160 ? "…" : ""}</p>
              </div>
            `).join("")}
          </div>
          <div class="zm-form-acts">
            <button type="button" class="ux-btn" data-ci="reiniciar">Cambiar archivo</button>
            <button type="button" class="ux-btn" data-ci="cerrar">Cancelar</button>
            <button type="button" class="ux-btn ux-btn--primary" data-ci="confirmar">
              ${ic("check", "ic--sm")}Importar ${r.reportesNuevos.length} reportes y ${r.novedadesNuevas.length} novedades
            </button>
          </div>
        ` : `
          <div class="ux-note ux-note--ok" style="margin:12px 0">
            ${ic("check")}<span><b>Todo al día:</b> este archivo no trae reportes ni novedades nuevas después del ${esc(ultimoReporteFecha())}.</span>
          </div>
          <div class="zm-form-acts">
            <button type="button" class="ux-btn" data-ci="reiniciar">Elegir otro</button>
            <button type="button" class="ux-btn ux-btn--primary" data-ci="cerrar">Listo</button>
          </div>
        `}
      `;
      return;
    }

    body.innerHTML = `
      <input type="file" id="ciFileInput" accept=".zip,.txt" hidden />
      <div class="ci-dropzone" data-ci="elegir" role="button" tabindex="0">
        <div class="ci-dropzone__ico">${ic("subir")}</div>
        <strong>Arrastra aquí el .zip de WhatsApp o haz clic para seleccionarlo</strong>
        <span>Grupo <em>Mtto Medicamentos</em> → Exportar chat → Sin archivos (.zip o .txt)</span>
        <span class="ux-btn ux-btn--sm" style="margin-top:6px">Elegir archivo .zip / .txt</span>
      </div>
      <div class="ci-meta">
        <p class="zm-mute">Último reporte ya cargado: <strong>${esc(ultimoReporteFecha())}</strong></p>
        <p class="zm-mute">Si prefieres dejarlo fijo en el repositorio de GitHub y Obsidian, suelta el ZIP en <code>chats-importados/</code> y corre <code>npm run importar-chat</code>.</p>
      </div>
      <div class="zm-form-acts">
        <button type="button" class="ux-btn" data-ci="cerrar">Cancelar</button>
      </div>
    `;
  }

  function abrir() {
    asegurarModal();
    estado = { fase: "idle", archivo: "", error: "", resultado: null };
    pintarModal();
    document.getElementById("ciModalBackdrop").hidden = false;
  }

  function cerrar() {
    const b = document.getElementById("ciModalBackdrop");
    if (b) b.hidden = true;
  }

  window.CHAT_IMPORTER = { abrir, cerrar, analizarTexto };
  setTimeout(suscribirNube, 400);
})();
