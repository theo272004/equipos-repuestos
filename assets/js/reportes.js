// ============================================================================
//  REPORTES DE TURNO: los reportes completos del chat "Mtto Medicamentos"
// ============================================================================
//  Vienen de assets/js/reportes-data.js (window.REPORTES_TURNO), que genera
//  scripts/importar-reportes-whatsapp.mjs con el export del chat de WhatsApp.
//  Aquí solo se listan, se filtran y se abren a pantalla completa. El Diario
//  toma de la misma lista el resumen de cada día.
// ============================================================================

(function () {
  const MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  const esc = (v) => planEsc(v);

  const vista = { mes: "", sede: "", q: "", abierto: "" };

  function todos() {
    return Array.isArray(window.REPORTES_TURNO) ? window.REPORTES_TURNO : [];
  }


  // La app abre con los reportes sin mensaje ni novedades. Los completos se
  // piden al entrar aquí o, si no, solos cuando la app ya abrió.
  let completos = "no"; // no | cargando | si | error
  function cargarCompletos() {
    const ref = document.getElementById("reportesCompletos");
    if (!ref || completos === "cargando" || completos === "si") return;
    completos = "cargando";
    const s = document.createElement("script");
    s.src = ref.href;
    s.onload = () => {
      completos = "si";
      if (window.reportesFusionarExtras) window.reportesFusionarExtras(); // vuelve a pintar si está abierto
      else window.reportesRenderSiVisible();
    };
    s.onerror = () => { s.remove(); completos = "error"; if (esVisible()) render(); };
    document.head.appendChild(s);
  }
  window.addEventListener("load", () => setTimeout(cargarCompletos, 2500));
  const falta = (r) => r.texto === undefined && completos !== "si";
  const avisoFalta = () => completos === "error"
    ? `<p class="pl-soft">No se pudo cargar el detalle. Revisa la señal. <button type="button" class="button button--light" data-rp="reintentar">Reintentar</button></p>`
    : `<p class="pl-soft" role="status">Cargando el detalle…</p>`;

  // Cortes cotejados del 27/12. Los reportes que carga la app
  // se ordenan con ellos por hora de publicación.
  const cortesRevisados = [
    { sede: "Sede 4", fecha: "2026-12-27", hora: "21:55", turno: "Turno de día declarado" },
    { sede: "Sede 4", fecha: "2026-12-27", hora: "09:44", turno: "Turno nocturno del 26/12" },
    { sede: "Sede 2", fecha: "2026-12-27", hora: "20:45", turno: "Turno nocturno declarado · fecha del turno por confirmar" },
    { sede: "Sede 2", fecha: "2026-12-27", hora: "09:12", turno: "Turno sin indicar" },
  ];
  const sedesComparadas = [["Sede 4", "Sede 4"], ["Sede 2", "Planta 2"]];

  function partesRecientes(sede) {
    const porHora = new Map();
    for (const parte of [...cortesRevisados, ...todos()]) {
      if (parte?.sede !== sede || !/^\d{4}-\d{2}-\d{2}$/.test(parte.fecha) || !/^\d{2}:\d{2}/.test(parte.hora)) continue;
      const clave = parte.fecha + " " + parte.hora.slice(0, 5);
      // Mantiene la precisión sobre el turno cuando se importa el parte completo.
      const revisado = porHora.get(clave);
      porHora.set(clave, revisado?.revisado ? { ...parte, turno: revisado.turno, revisado: true } :
        { ...parte, revisado: !parte.id });
    }
    return [...porHora.keys()].sort().reverse().slice(0, 2).map((clave) => porHora.get(clave));
  }

  function comparativoReciente() {
    const celda = (r) => {
      if (!r) return "Sin parte anterior disponible";
      const fecha = esc(`${r.fecha.slice(8)}/${r.fecha.slice(5, 7)}/${r.fecha.slice(0, 4)} ${r.hora.slice(0, 5)}`);
      const sello = r.id
        ? `<button class="ux-btn ux-btn--sm" type="button" data-rp="abrir" data-id="${esc(r.id)}">${fecha}</button>`
        : `<strong>${fecha}</strong>`;
      return sello + (r.revisado && r.turno ? `<br><small>${esc(r.turno)}</small>` : "");
    };
    return `<section class="ux-card" aria-labelledby="rp-ultimos">
      <h3 id="rp-ultimos">Reportes recientes por sede</h3>
      <table class="rp-table">
        <thead><tr><th scope="col">Sede</th><th scope="col">Último envío</th><th scope="col">Envío anterior</th></tr></thead>
        <tbody>${sedesComparadas.map(([sede, etiqueta]) => {
          const [ultimo, previo] = partesRecientes(sede);
          return `<tr><th scope="row">${etiqueta}</th><td>${celda(ultimo)}</td><td>${celda(previo)}</td></tr>`;
        }).join("")}</tbody>
      </table>
    </section>`;
  }

  function fechaLarga(iso) {
    const [a, m, d] = String(iso).split("-").map(Number);
    if (!a) return iso || "";
    const f = new Date(Date.UTC(a, m - 1, d));
    const dow = ["domingo", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado"][f.getUTCDay()];
    return `${dow} ${d} de ${MESES[m - 1]} de ${a}`;
  }

  function filtrados() {
    const q = vista.q.trim().toLowerCase();
    return todos()
      .filter((r) => {
        if (vista.mes && !r.fecha.startsWith(vista.mes)) return false;
        if (vista.sede && r.sede !== vista.sede) return false;
        if (!q) return true;
        const heno = [
          r.fecha, r.sede, r.turno, r.texto,
          ...(r.equipos || []).map((e) => `${e.equipo} ${e.producto}`),
          ...(r.novedades || []),
        ].join(" ").toLowerCase();
        return heno.includes(q);
      })
      .sort((a, b) => (b.fecha + b.hora).localeCompare(a.fecha + a.hora));
  }

  function mesesDisponibles() {
    const set = new Set(todos().map((r) => r.fecha.slice(0, 7)));
    return [...set].sort().reverse();
  }

  function badge(r) {
    const sede = `<span class="rp-badge rp-badge--sede">${esc(r.sede)}</span>`;
    const turno = r.turno ? `<span class="rp-badge rp-badge--turno">${esc(r.turno)}</span>` : "";
    return sede + turno;
  }

  function resumenFila(r) {
    const eq = (r.equipos || []).length;
    const nov = r.novedades ? r.novedades.length : r.nNov || 0;
    const partes = [];
    if (eq) partes.push(`${eq} ${eq === 1 ? "equipo" : "equipos"}`);
    if (nov) partes.push(`${nov} ${nov === 1 ? "novedad" : "novedades"}`);
    return partes.join(" · ") || "sin detalle";
  }

  // La primera novedad, para que la lista diga algo del turno y no solo cuántas hubo
  function primeraNovedad(r) {
    const n = (r.novedades || []).find((x) => String(x).replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ]/g, "").length > 12) || "";
    return String(n).replace(/\s+/g, " ").slice(0, 110);
  }

  function htmlDetalle(r) {
    if (!r) return `<p class="pl-soft">Elige un reporte de la lista.</p>`;
    const eqs = (r.equipos || []).length
      ? `<table class="rp-table">
          <thead><tr><th>Equipo</th><th>Producto / estado</th></tr></thead>
          <tbody>${r.equipos.map((e) => `<tr><td><strong>${esc(e.equipo)}</strong></td><td>${esc(e.producto || "—")}</td></tr>`).join("")}</tbody>
        </table>`
      : `<p class="pl-soft">Este reporte no trae lista de equipos operando; va centrado en las novedades.</p>`;
    const novs = falta(r) ? avisoFalta() : (r.novedades || []).length
      ? `<ul class="rp-nov">${r.novedades.map((n) => `<li>${esc(n)}</li>`).join("")}</ul>`
      : `<p class="pl-soft">Sin novedades registradas en el mensaje.</p>`;
    return `
      <div class="rp-det__head">
        <div>
          <p class="eyebrow">Reporte de turno</p>
          <h3>${esc(fechaLarga(r.fecha))}${r.hora ? ` · ${esc(r.hora)}` : ""}</h3>
          <p class="rp-det__meta">${badge(r)}</p>
        </div>
        <button type="button" class="button button--light" data-rp="cerrar">Cerrar</button>
      </div>
      <section class="rp-block">
        <h4>Equipos operando <span class="rp-count">${(r.equipos || []).length}</span></h4>
        ${eqs}
      </section>
      <section class="rp-block">
        <h4>Novedades <span class="rp-count">${r.novedades ? r.novedades.length : r.nNov || 0}</span></h4>
        ${novs}
      </section>
      <section class="rp-block">
        <h4>Mensaje original</h4>
        ${falta(r) ? "" : `<pre class="rp-original">${esc(r.texto)}</pre>`}
      </section>`;
  }

  function render() {
    const raiz = document.getElementById("reportesRoot");
    if (!raiz) return;
    if (completos === "no") cargarCompletos();
    if (!vista.mes) {
      const ms = mesesDisponibles();
      vista.mes = ms[0] || "";
    }
    if (!vista.abierto && window.__rpFoco) {
      vista.abierto = window.__rpFoco;
      window.__rpFoco = "";
    }

    const lista = filtrados();
    const sel = lista.find((r) => r.id === vista.abierto) || todos().find((r) => r.id === vista.abierto) || null;

    const optsMes = mesesDisponibles()
      .map((m) => {
        const [a, n] = m.split("-").map(Number);
        const label = `${MESES[n - 1]} ${a}`;
        return `<option value="${m}" ${m === vista.mes ? "selected" : ""}>${label}</option>`;
      })
      .join("");

    const filas = lista.length
      ? lista
          .map(
            (r) => `
        <button type="button" class="rp-item ${r.id === vista.abierto ? "is-sel" : ""}" data-rp="abrir" data-id="${esc(r.id)}">
          <span class="rp-item__fecha">${esc(r.fecha.slice(8))}/${esc(r.fecha.slice(5, 7))}</span>
          <span class="rp-item__cuerpo">
            <span class="rp-item__tit">${badge(r)} <strong>${esc(resumenFila(r))}</strong></span>
            <span class="rp-item__res">${esc(primeraNovedad(r))}</span>
          </span>
        </button>`
          )
          .join("")
      : `<li class="pl-soft dy-nada">No hay reportes con esos filtros.</li>`;

    raiz.innerHTML = `
      <div class="section-bar">
        <div>
          <p class="eyebrow">Turnos</p>
          <h2>Reportes de turno</h2>
        </div>
        <div class="section-actions">
          <span class="counter">${lista.length} reportes</span>
          <button type="button" class="ux-btn ux-btn--primary ux-btn--sm" data-rp="subir-chat">${window.IC ? window.IC("subir", "ic--sm") : ""}Subir chat (.zip)</button>
        </div>
      </div>
      ${comparativoReciente()}
      <div class="rp-filtros">
        <label class="rp-filtro">Mes
          <select data-rp-campo="mes">${optsMes}</select>
        </label>
        <label class="rp-filtro">Sede
          <select data-rp-campo="sede">
            <option value="" ${!vista.sede ? "selected" : ""}>Todas</option>
            <option value="Sede 4" ${vista.sede === "Sede 4" ? "selected" : ""}>Sede 4</option>
            <option value="Sede 2" ${vista.sede === "Sede 2" ? "selected" : ""}>Sede 2</option>
          </select>
        </label>
        <label class="rp-filtro rp-filtro--buscar">Buscar
          <input type="search" data-rp-campo="q" value="${esc(vista.q)}" placeholder="Equipo, producto o novedad…" />
        </label>
      </div>
      <div class="rp-grid">
        <ul class="rp-lista">${filas}</ul>
        <aside class="rp-det" id="rpDet">${htmlDetalle(sel)}</aside>
      </div>`;
  }

  function enlazar() {
    const raiz = document.getElementById("reportesRoot");
    if (!raiz || raiz.dataset.enlazado) return;
    raiz.dataset.enlazado = "1";
    raiz.addEventListener("click", (e) => {
      const b = e.target.closest("[data-rp]");
      if (!b) return;
      if (b.dataset.rp === "abrir") {
        vista.abierto = b.dataset.id;
        render();
        if (window.innerWidth < 1000) document.getElementById("rpDet")?.scrollIntoView({ behavior: "smooth", block: "start" });
      } else if (b.dataset.rp === "cerrar") {
        vista.abierto = "";
        render();
      } else if (b.dataset.rp === "reintentar") {
        cargarCompletos();
        render();
      } else if (b.dataset.rp === "subir-chat") {
        window.CHAT_IMPORTER?.abrir();
      }
    });
    raiz.addEventListener("change", (e) => {
      const t = e.target;
      if (!t.dataset.rpCampo) return;
      vista[t.dataset.rpCampo] = t.value;
      if (t.dataset.rpCampo !== "q") vista.abierto = "";
      render();
    });
    let t = null;
    raiz.addEventListener("input", (e) => {
      if (e.target.dataset.rpCampo !== "q") return;
      clearTimeout(t);
      const val = e.target.value;
      t = setTimeout(() => {
        vista.q = val;
        render();
        const inp = raiz.querySelector('[data-rp-campo="q"]');
        if (inp) { inp.focus(); inp.setSelectionRange(val.length, val.length); }
      }, 200);
    });
  }

  function esVisible() { return document.getElementById("reportesView")?.classList.contains("is-active"); }

  function goReportes(foco) {
    views.reportes = views.reportes || document.getElementById("reportesView");
    if (foco) { vista.abierto = foco; vista.mes = String(foco).slice(0, 7) || vista.mes; vista.sede = ""; vista.q = ""; }
    setView("reportes");
    render();
    enlazar();
    saveUiState({ activeView: "reportes" });
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  window.goReportes = goReportes;
  window.reportesEventos = function () {
    // Resumen para el Diario: un evento por reporte, sin el texto completo.
    return todos().map((r) => ({
      clase: "reporte",
      dia: r.fecha,
      hora: r.hora || "",
      quien: "",
      id: r.id,
      titulo: `Reporte de turno · ${r.sede}${r.turno ? " · " + r.turno : ""}`,
      detalle: resumenFila(r),
    }));
  };
  window.reportesRenderSiVisible = () => {
    if (!esVisible()) return;
    // Si alguien está escribiendo en el buscador, no se le quita el cursor.
    const antes = document.activeElement?.dataset?.rpCampo === "q" ? document.activeElement : null;
    if (antes) vista.q = antes.value;
    const pos = antes ? antes.selectionStart : 0;
    render();
    const ahora = antes && document.querySelector('#reportesRoot [data-rp-campo="q"]');
    if (ahora) { ahora.focus(); ahora.setSelectionRange(pos, pos); }
  };

  views.reportes = document.getElementById("reportesView");
  document.querySelector('[data-nav-view="reportes"]')?.addEventListener("click", () => goReportes());
})();
