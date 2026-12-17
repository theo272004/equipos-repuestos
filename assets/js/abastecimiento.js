// ============================================================================
//  ABASTECIMIENTO UNIFICADO: ALERTAS DE STOCK BAJO + CONSUMO REGULAR
// ============================================================================
//  Unifica:
//    - Repuestos del plan (EQUIPOS_PLAN): existencias, frecuencias, códigos
//    - Inventario de almacén (INVENTARIO): exist, min, consumo, plazo, ubicación
//    - Compras y requisiciones (COMPRAS + COMPRAS_DATA): histórico de pedidos
//    - Maestro de almacén (MAESTRO): mínimos y plazos cuando no hay RE356
//
//  Responde en Inicio, Indicadores y Equipos:
//    - ¿De qué repuestos estamos en 0 o bajos y sin pedido abierto?
//    - ¿Cuál es nuestro consumo regular (rotación mensual, familias, cobertura)?
//    - ¿Qué repuestos críticos le faltan a un equipo específico?
// ============================================================================

(function () {
  const N = window.NUCLEO;
  const esc = N ? N.esc : (v) => String(v ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const ic = (n, c) => (window.IC ? window.IC(n, c) : "");
  const plano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const norm = (c) => {
    if (window.INVENTARIO && typeof window.INVENTARIO.norm === "function") return window.INVENTARIO.norm(c);
    if (c === null || c === undefined) return "";
    const s = String(c).trim().toUpperCase().replace(/\s+/g, "").replace(/\.0+$/, "");
    return s === "N/A" || s === "NA" || s === "-" ? "" : s;
  };
  const diasEntre = (a, b) => {
    if (!a || !b) return 0;
    const t1 = Date.parse(a + "T12:00:00Z"), t2 = Date.parse(b + "T12:00:00Z");
    return Number.isFinite(t1) && Number.isFinite(t2) ? Math.round((t2 - t1) / 864e5) : 0;
  };
  const fmtNum = (n, d = 1) => Number(n || 0).toLocaleString("es-CO", { maximumFractionDigits: d });

  const FAMILIAS = [
    ["Rodamientos", /\brodamiento|ruliman|balero|chumacera\b/],
    ["Correas y bandas", /\bcorrea|banda|lona|cadena|pinon|piñon\b/],
    ["Sellos y O-rings", /\bo-?ring|sello|empaque|junta|reten\b/],
    ["Sensores y eléctrico", /\bsensor|fotocelda|switch|contactor|cable|fusible|breaker|variador|rele|pulsador\b/],
    ["Neumática y vacío", /\bcilindro|valvula|electrovalvula|racor|manguera|vacio|ventosa\b/],
    ["Resistencias y térmico", /\bresistencia|termocupla|pt100|cartucho\b/],
    ["Cuchillas y troqueles", /\bcuchilla|troquel|punzon|matriz\b/],
    ["Filtros", /\bfiltro|malla|tamiz|manga\b/],
    ["Ejes, levas y resortes", /\beje|leva|resorte|muelle|buje|seguidor\b/],
    ["Tornillería y varios", /\btornillo|esparrago|arandela|tuerca|perno|chaveta|anillo\b/]
  ];

  function familiaRepuesto(desc) {
    const t = plano(desc);
    const hit = FAMILIAS.find(([, re]) => re.test(t));
    return hit ? hit[0] : "Otros";
  }

  function existDe(cod, planExist = null) {
    const k = norm(cod);
    const inv = window.INVENTARIO;
    if (k && inv && inv.cargado && typeof inv.de === "function") {
      const a = inv.de(k);
      if (a && a.exist !== null && a.exist !== undefined) return Number(a.exist) || 0;
    }
    if (planExist !== null && planExist !== undefined && planExist !== "") {
      return Number(planExist) || 0;
    }
    return null;
  }

  // Caché de resumen (30s o cambia inventario)
  let cacheRes = null;
  let cacheAt = 0;
  let cacheInvStamp = "";

  function resumen(force = false) {
    const inv = window.INVENTARIO;
    const invSt = inv && inv.estado;
    const invStamp = invSt ? `${invSt.articulos || 0}:${invSt.actualizado || ""}` : "0:";
    if (!force && cacheRes && invStamp === cacheInvStamp && (Date.now() - cacheAt) < 120000) {
      return cacheRes;
    }

    const plan = (window.EQUIPOS_PLAN && window.EQUIPOS_PLAN.equipos) || [];
    const C = window.COMPRAS;
    const CD = window.COMPRAS_DATA || { lineas: [] };
    const M = window.MAESTRO && window.MAESTRO.listo ? window.MAESTRO : null;

    // 1. Índice de repuestos del plan agrupados por código
    const porPlanCod = new Map();
    plan.forEach((eq) => {
      (eq.r || []).forEach((r) => {
        const cod = norm(typeof repCodigo === "function" ? repCodigo(eq, r) : r.cod);
        if (!cod) return;
        let it = porPlanCod.get(cod);
        if (!it) {
          it = {
            cod,
            desc: r.d || r.n || "",
            planExist: r.e ?? null,
            ub: r.ub || "",
            qTotal: 0,
            equipos: [],
            estaciones: new Set()
          };
          porPlanCod.set(cod, it);
        }
        if (!it.equipos.some((e) => e.c === eq.c)) {
          it.equipos.push({ c: eq.c, n: eq.n, id: eq.id });
        }
        if (r.s) it.estaciones.add(r.s);
        it.qTotal += Number(r.q) || 1;
        if (it.planExist === null && r.e !== undefined && r.e !== null) it.planExist = r.e;
      });
    });

    // Agotados en el plan
    const agotadosPlan = [];
    porPlanCod.forEach((it) => {
      const ex = existDe(it.cod, it.planExist);
      if (ex === 0) {
        const compra = C ? C.estadoDe(it.cod) : null;
        agotadosPlan.push({
          ...it,
          estaciones: [...it.estaciones],
          exist: 0,
          compra,
          sinPedido: !(compra && compra.abierta)
        });
      }
    });
    agotadosPlan.sort((a, b) => (b.sinPedido ? 1 : 0) - (a.sinPedido ? 1 : 0) || b.equipos.length - a.equipos.length || b.qTotal - a.qTotal);

    const sinPedidoUrgente = agotadosPlan.filter((x) => x.sinPedido);
    const porPedirPlan = C && typeof C.porPedir === "function" ? C.porPedir().filter((x) => !x.viejo) : [];
    const comprasResumen = C && typeof C.resumen === "function"
      ? C.resumen()
      : { abiertas: 0, atrasadas: 0, sinAvance: 0, cumple: 0 };

    // 2. Bajo mínimo (si hay RE356 cargado)
    const bajoMinimo = [];
    if (inv && inv.cargado && inv.todo) {
      Object.values(inv.todo).forEach((a) => {
        if (!a || !a.cod) return;
        const m = M ? M.de(a.cod) : null;
        if (m && m.grupo === "otro") return;
        const exist = Number(a.exist) || 0;
        const min = Number(a.min) || Number(m && m.min) || 0;
        const cons = Number(a.consumo) || 0;
        const diasPlazo = Number(a.dias) || Number(m && m.dias) || 30;
        const diasCob = cons > 0 ? Math.round((exist / cons) * 30) : null;
        if ((min > 0 && exist < min) || (diasCob !== null && diasCob < Math.max(diasPlazo, 30))) {
          bajoMinimo.push({
            cod: a.cod,
            desc: a.desc || (m && m.desc) || "",
            exist,
            min,
            consumo: cons,
            diasCob,
            compra: C ? C.estadoDe(a.cod) : null
          });
        }
      });
      bajoMinimo.sort((a, b) => (a.exist === 0 ? -1 : 1) - (b.exist === 0 ? -1 : 1) || (a.diasCob ?? 999) - (b.diasCob ?? 999));
    }

    // 3. Consumo regular (COMPRAS_DATA + INVENTARIO.consumo)
    const lineas = Array.isArray(CD.lineas) ? CD.lineas : [];
    const meses = Math.max(1, diasEntre(CD.desde, CD.hasta) / 30.44 || 10.5);
    const mapaCons = new Map();

    lineas.forEach((l) => {
      if (!l || l.el === "ANULADA" || l.eo === "ANULADA") return;
      const cod = norm(l.c);
      if (!cod) return;
      let cur = mapaCons.get(cod);
      if (!cur) {
        cur = {
          cod,
          desc: l.d || "",
          um: l.u || "UN",
          totalQ: 0,
          fechas: new Set(),
          ccs: new Set(),
          ultimaFecha: ""
        };
        mapaCons.set(cod, cur);
      }
      cur.totalQ += Number(l.o || l.q || 0);
      if (l.fp || l.rq) cur.fechas.add(`${l.fp || ""}|${l.rq || ""}`);
      if (l.cc) {
        const ccClean = String(l.cc).replace(/^[A-Z0-9-]+\s-\s/, "").trim();
        if (ccClean) cur.ccs.add(ccClean);
      }
      if (l.fp && l.fp > cur.ultimaFecha) cur.ultimaFecha = l.fp;
      if (!cur.desc && l.d) cur.desc = l.d;
    });

    if (inv && inv.cargado && inv.todo) {
      Object.values(inv.todo).forEach((a) => {
        if (!a || !a.cod || !(Number(a.consumo) > 0)) return;
        const m = M ? M.de(a.cod) : null;
        if (m && m.grupo === "otro") return;
        const cod = norm(a.cod);
        let cur = mapaCons.get(cod);
        if (!cur) {
          cur = { cod, desc: a.desc || (m && m.desc) || "", um: a.um || "UN", totalQ: 0, fechas: new Set(), ccs: new Set(), ultimaFecha: "" };
          mapaCons.set(cod, cur);
        }
        cur.invConsumo = Number(a.consumo);
        cur.invMin = Number(a.min) || Number(m && m.min) || 0;
      });
    }

    const PRIO_ORD = { critico: 0, pedir: 1, camino: 2, ok: 3 };
    const consumoRegular = [];
    mapaCons.forEach((cur) => {
      const veces = cur.fechas.size;
      const planInfo = porPlanCod.get(cur.cod);
      const invIt = inv && inv.cargado ? inv.de(cur.cod) : null;
      const invConsumo = cur.invConsumo ?? (invIt ? Number(invIt.consumo) || 0 : 0);
      const esRecurrente = invConsumo > 0 || veces >= 2 || (cur.totalQ >= 4 && planInfo);
      if (!esRecurrente) return;

      const m = M ? M.de(cur.cod) : null;
      const desc = cur.desc || (invIt && invIt.desc) || (planInfo && planInfo.desc) || (m && m.desc) || cur.cod;
      const promMes = invConsumo > 0 ? invConsumo : Number((cur.totalQ / meses).toFixed(1));
      const exist = existDe(cur.cod, planInfo ? planInfo.planExist : null);
      const min = Number(invIt?.min) || cur.invMin || Number(m?.min) || 0;
      const diasCobertura = exist !== null && promMes > 0 ? Math.round((exist / promMes) * 30) : null;
      const compra = C ? C.estadoDe(cur.cod) : null;
      const abierta = !!(compra && compra.abierta);
      const bajoMin = exist !== null && min > 0 && exist < min;

      let estado = "ok";
      if ((exist === 0 || (diasCobertura !== null && diasCobertura <= 15)) && !abierta) estado = "critico";
      else if (((diasCobertura !== null && diasCobertura <= 40) || bajoMin) && !abierta) estado = "pedir";
      else if (abierta) estado = "camino";

      consumoRegular.push({
        cod: cur.cod,
        desc,
        um: cur.um || (invIt && invIt.um) || "UN",
        familia: familiaRepuesto(desc),
        veces,
        totalQ: Math.round(cur.totalQ * 10) / 10,
        promMes,
        exist,
        min,
        diasCobertura,
        compra,
        estado,
        ultimaFecha: cur.ultimaFecha,
        equipos: planInfo ? planInfo.equipos : [],
        ccs: [...cur.ccs].slice(0, 3)
      });
    });

    consumoRegular.sort((a, b) =>
      (PRIO_ORD[a.estado] - PRIO_ORD[b.estado])
      || (b.veces - a.veces)
      || (b.promMes - a.promMes)
    );

    // Agrupación por familia
    const famMap = new Map();
    consumoRegular.forEach((it) => {
      const f = famMap.get(it.familia) || { familia: it.familia, items: 0, vecesTotal: 0, criticos: 0, unidadesTotal: 0 };
      f.items++;
      f.vecesTotal += it.veces || 1;
      f.unidadesTotal += it.totalQ || it.promMes;
      if (it.estado === "critico" || it.estado === "pedir") f.criticos++;
      famMap.set(it.familia, f);
    });
    const consumoPorFamilia = [...famMap.values()].sort((a, b) => b.vecesTotal - a.vecesTotal || b.items - a.items);
    const consumoCriticos = consumoRegular.filter((x) => x.estado === "critico" || x.estado === "pedir");

    // 4. Alertas accionables
    const alertas = [];
    if (sinPedidoUrgente.length > 0) {
      alertas.push({
        id: "sin-stock-plan",
        tono: "bad",
        titulo: `Estamos en 0 de ${sinPedidoUrgente.length} repuesto${sinPedidoUrgente.length === 1 ? "" : "s"} del plan sin pedido abierto`,
        detalle: sinPedidoUrgente.slice(0, 3).map((x) => `${x.desc.slice(0, 36)} (${x.equipos[0]?.n || x.cod})`).join(" · "),
        accionLabel: "Ver sin stock",
        go: "plan-sinstock",
        topItems: sinPedidoUrgente.slice(0, 4).map((x) => ({ cod: x.cod, desc: x.desc, meta: `${x.equipos.length} eq. · stock 0` }))
      });
    }
    if (porPedirPlan.length > 0) {
      alertas.push({
        id: "por-pedir-plan",
        tono: "warn",
        titulo: `${porPedirPlan.length} repuesto${porPedirPlan.length === 1 ? "" : "s"} del plan toca pedir ya`,
        detalle: porPedirPlan.slice(0, 2).map((x) => `${x.d.slice(0, 34)} (${x.eq})`).join(" · "),
        accionLabel: "Ir a Por pedir",
        go: "almacen-pedir",
        topItems: porPedirPlan.slice(0, 4).map((x) => ({ cod: x.cod, desc: x.d, meta: `${x.eq} · pedir ${x.pedir}` }))
      });
    }
    if (comprasResumen.atrasadas > 0) {
      alertas.push({
        id: "compras-atrasadas",
        tono: "bad",
        titulo: `${comprasResumen.atrasadas} compra${comprasResumen.atrasadas === 1 ? "" : "s"} atrasada${comprasResumen.atrasadas === 1 ? "" : "s"} con proveedor`,
        detalle: `Atraso mediano de ${comprasResumen.atrasoMed} días · ${comprasResumen.abiertas} líneas abiertas en total`,
        accionLabel: "Ver Compras",
        go: "compras",
        topItems: []
      });
    }
    if (consumoCriticos.length > 0) {
      alertas.push({
        id: "consumo-bajo",
        tono: "warn",
        titulo: `${consumoCriticos.length} ítem${consumoCriticos.length === 1 ? "" : "s"} de consumo regular bajos o por agotar`,
        detalle: consumoCriticos.slice(0, 3).map((x) => `${x.desc.slice(0, 32)} (${fmtNum(x.promMes)}/mes)`).join(" · "),
        accionLabel: "Ver en Almacén",
        go: "almacen-pedir",
        topItems: consumoCriticos.slice(0, 4).map((x) => ({
          cod: x.cod,
          desc: x.desc,
          meta: `${x.exist === null ? "sin dato stock" : "stock " + fmtNum(x.exist, 0)} · ${fmtNum(x.promMes)}/mes`
        }))
      });
    }

    cacheRes = {
      agotadosPlan,
      sinPedidoUrgente,
      porPedirPlan,
      bajoMinimo,
      comprasResumen,
      consumoRegular,
      consumoCriticos,
      consumoPorFamilia,
      alertas,
      mesesAnalizados: Math.round(meses * 10) / 10
    };
    cacheAt = Date.now();
    cacheInvStamp = invStamp;
    return cacheRes;
  }

  function deEquipo(machine) {
    if (!machine) return { totalPlan: 0, agotados: [], sinPedido: [], porPedir: [] };
    const ePlan = typeof equipoDeMachine === "function" ? equipoDeMachine(machine) : null;
    const cod = (ePlan && ePlan.c) || machine.equipoCod || "";
    const planEq = ((window.EQUIPOS_PLAN && window.EQUIPOS_PLAN.equipos) || []).find((e) => e.c === cod || e.id === machine.id);
    if (!planEq || !Array.isArray(planEq.r)) return { totalPlan: 0, agotados: [], sinPedido: [], porPedir: [] };

    const C = window.COMPRAS;
    const agotados = [];
    const vistos = new Set();
    planEq.r.forEach((r) => {
      const rCod = norm(typeof repCodigo === "function" ? repCodigo(planEq, r) : r.cod);
      if (!rCod || vistos.has(rCod)) return;
      vistos.add(rCod);
      const ex = existDe(rCod, r.e);
      if (ex === 0) {
        const compra = C ? C.estadoDe(rCod) : null;
        agotados.push({
          cod: rCod,
          desc: r.d || r.n || rCod,
          estacion: r.s || "",
          q: r.q || 1,
          compra,
          sinPedido: !(compra && compra.abierta)
        });
      }
    });
    const sinPedido = agotados.filter((x) => x.sinPedido);
    const porPedir = (resumen().porPedirPlan || []).filter((x) => x.eqCod === planEq.c);
    return { totalPlan: planEq.r.length, agotados, sinPedido, porPedir };
  }

  // ------------------------------------------------ UI: Banner de Alertas
  function renderBannerAlertas({ compacto = false } = {}) {
    const r = resumen();
    if (!r.alertas.length) {
      return `<section class="ab-banner ab-banner--ok">
        <div class="ab-banner__head">
          <div>
            <strong>${ic("check", "ic--sm")} Abastecimiento al día</strong>
            <span class="zm-mute">No hay alertas críticas de stock sin pedido en este momento.</span>
          </div>
          <button type="button" class="ux-btn ux-btn--sm" data-ab-go="almacen-pedir">Ir a Almacén</button>
        </div>
      </section>`;
    }

    const tarjetas = compacto ? r.alertas.slice(0, 3) : r.alertas;
    const topCriticos = r.sinPedidoUrgente.slice(0, compacto ? 4 : 6);

    return `<section class="ab-banner" aria-label="Alertas de stock y pedidos">
      <div class="ab-banner__head">
        <div>
          <p class="zm-eyebrow">Radar de Abastecimiento · Alertas de Stock</p>
          <h3 class="ab-banner__title">¿De qué estamos bajos y qué toca pedir?</h3>
        </div>
        <div class="ab-banner__acts">
          <button type="button" class="ux-btn ux-btn--sm" data-ab-go="almacen-pedir">${ic("almacen")}Por pedir en Almacén</button>
          <button type="button" class="ux-btn ux-btn--sm" data-ab-go="compras">${ic("caja")}Compras (${r.comprasResumen.abiertas})</button>
        </div>
      </div>

      <div class="ab-alert-list">
        ${tarjetas.map((a) => `
          <article class="ab-alert-card ab-alert-card--${a.tono}">
            <div class="ab-alert-card__top">
              <span class="ab-dot ab-dot--${a.tono}"></span>
              <strong>${esc(a.titulo)}</strong>
            </div>
            <p class="ab-alert-card__desc">${esc(a.detalle)}</p>
            <div class="ab-alert-card__foot">
              <button type="button" class="zm-link" data-ab-go="${esc(a.go)}">${esc(a.accionLabel)} →</button>
            </div>
          </article>
        `).join("")}
      </div>

      ${topCriticos.length ? `
        <div class="ab-top-items">
          <span class="ab-top-items__lbl">En 0 sin pedido:</span>
          ${topCriticos.map((it) => `
            <div class="ab-chip-item">
              <span class="ab-chip-item__txt" title="${esc(it.desc)} · ${esc(it.equipos.map((e) => e.n).join(", "))}">
                <b>${esc(it.desc.slice(0, 34))}${it.desc.length > 34 ? "…" : ""}</b>
                <small>${esc(it.cod)} · ${esc(it.equipos[0]?.n || "")}</small>
              </span>
              <button type="button" class="ux-btn ux-btn--sm" data-ab-pedir="${esc(it.cod)}">Pedir</button>
            </div>
          `).join("")}
        </div>
      ` : ""}
    </section>`;
  }

  // ----------------------------------------- UI: Panel de Consumo Regular
  const tabPorContenedor = new Map();

  function renderPanelConsumoInner({ limite = 10, containerId = "abConsumoPanel" } = {}) {
    const r = resumen();
    const tab = tabPorContenedor.get(containerId) || "criticos";
    const criticos = r.consumoCriticos;
    const rotacion = r.consumoRegular.slice().sort((a, b) => b.veces - a.veces || b.promMes - a.promMes);
    const familias = r.consumoPorFamilia;

    const lista = tab === "rotacion" ? rotacion.slice(0, limite) : criticos.slice(0, limite);
    const badgeEstado = (it) => {
      if (it.estado === "critico") return `<span class="ab-status ab-status--critico">Pedir urgente</span>`;
      if (it.estado === "pedir") return `<span class="ab-status ab-status--pedir">Stock bajo</span>`;
      if (it.estado === "camino") return `<span class="ab-status ab-status--camino">${esc(it.compra?.corto || "En pedido")}</span>`;
      return `<span class="ab-status ab-status--ok">Cubierto</span>`;
    };

    const maxFam = Math.max(1, ...familias.map((f) => f.vecesTotal));

    return `
      <div class="ux-head__txt" style="display:flex;justify-content:space-between;align-items:flex-start;gap:12px;flex-wrap:wrap;margin-bottom:12px">
        <div>
          <p class="zm-eyebrow">Consumo regular de repuestos (${r.mesesAnalizados} meses analizados)</p>
          <h3 class="zm-title" style="font-size:16.5px">Rotación y cobertura de stock</h3>
        </div>
        <div class="ab-tabs" role="tablist">
          <button type="button" class="zm-chip ${tab === "criticos" ? "is-on" : ""}" data-ab-tab="criticos" data-ab-cid="${esc(containerId)}" data-ab-lim="${limite}">Críticos / Pedir (${criticos.length})</button>
          <button type="button" class="zm-chip ${tab === "rotacion" ? "is-on" : ""}" data-ab-tab="rotacion" data-ab-cid="${esc(containerId)}" data-ab-lim="${limite}">Mayor rotación (${r.consumoRegular.length})</button>
          <button type="button" class="zm-chip ${tab === "familia" ? "is-on" : ""}" data-ab-tab="familia" data-ab-cid="${esc(containerId)}" data-ab-lim="${limite}">Por familia (${familias.length})</button>
        </div>
      </div>

      ${tab === "familia" ? `
        <div class="ab-fam-grid">
          ${familias.map((f) => `
            <div class="ab-fam-row">
              <div class="ab-fam-row__head">
                <strong>${esc(f.familia)}</strong>
                <span>${f.vecesTotal} pedidos · ${f.items} referencias${f.criticos ? ` · <b class="ab-warn-txt">${f.criticos} bajos</b>` : ""}</span>
              </div>
              <div class="ab-fam-bar"><i style="width:${Math.max(5, Math.round((f.vecesTotal / maxFam) * 100))}%"></i></div>
            </div>
          `).join("") || `<p class="zm-mute">Sin datos suficientes de consumo por familia.</p>`}
        </div>
      ` : (lista.length ? `
        <div class="ux-tablewrap">
          <table class="ux-table ab-table">
            <thead>
              <tr>
                <th>Repuesto</th>
                <th>Equipos / Área</th>
                <th class="r">Consumo</th>
                <th class="r">Stock · Cob.</th>
                <th>Estado</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              ${lista.map((it) => `
                <tr>
                  <td>
                    <div class="ux-strong">${esc(it.desc.slice(0, 56))}${it.desc.length > 56 ? "…" : ""}</div>
                    <div class="ux-small ux-mute"><code>${esc(it.cod)}</code> · ${esc(it.familia)}</div>
                  </td>
                  <td class="ux-small">${esc(it.equipos.slice(0, 2).map((e) => e.n).join(", ") || it.ccs.join(", ") || "Planta general")}</td>
                  <td class="r"><b>${fmtNum(it.promMes)}</b>/mes<div class="ux-small ux-mute">${it.veces} ped. (${fmtNum(it.totalQ, 0)} ${esc(it.um)})</div></td>
                  <td class="r">
                    <b>${it.exist === null ? "—" : fmtNum(it.exist, 0)}</b>
                    <div class="ux-small ux-mute">${it.diasCobertura !== null ? `~${it.diasCobertura} d` : (it.min ? `mín ${it.min}` : "sin inv.")}</div>
                  </td>
                  <td>${badgeEstado(it)}</td>
                  <td class="r"><button type="button" class="ux-btn ux-btn--sm" data-ab-pedir="${esc(it.cod)}">Pedir</button></td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
      ` : `<div class="ux-empty" style="padding:18px"><p>${tab === "criticos" ? "No hay ítems de consumo regular críticos sin pedido." : "Sin datos de rotación cargados."}</p></div>`)}
    `;
  }

  function renderPanelConsumo({ limite = 10, containerId = "abConsumoPanel" } = {}) {
    return `<section class="ux-card ab-consumo" id="${esc(containerId)}">${renderPanelConsumoInner({ limite, containerId })}</section>`;
  }

  // --------------------------------------------------- Delegación de eventos
  document.addEventListener("click", (e) => {
    const tabBtn = e.target.closest("[data-ab-tab]");
    if (tabBtn) {
      e.stopPropagation();
      const cid = tabBtn.dataset.abCid || "abConsumoPanel";
      const lim = Number(tabBtn.dataset.abLim) || 10;
      tabPorContenedor.set(cid, tabBtn.dataset.abTab);
      const box = document.getElementById(cid);
      if (box) box.innerHTML = renderPanelConsumoInner({ limite: lim, containerId: cid });
      return;
    }
    const pedirBtn = e.target.closest("[data-ab-pedir]");
    if (pedirBtn) {
      e.stopPropagation();
      const cod = pedirBtn.dataset.abPedir;
      window.goAlmacen?.({ q: cod });
      window.scrollTo({ top: 0, behavior: "auto" });
      return;
    }
    const goBtn = e.target.closest("[data-ab-go]");
    if (goBtn) {
      e.stopPropagation();
      const dst = goBtn.dataset.abGo;
      if (dst === "compras") window.goCompras?.();
      else if (dst === "almacen-pedir") window.goAlmacen?.({ filtro: "pedir" });
      else if (dst === "plan-sinstock") { window.planSetFilter?.("sinStock", true); window.goPlan?.(); }
      else if (dst === "zonas") window.goZonas?.();
      window.scrollTo({ top: 0, behavior: "auto" });
    }
  });

  window.ABASTECIMIENTO = {
    resumen,
    deEquipo,
    familiaRepuesto,
    renderBannerAlertas,
    renderPanelConsumo,
    limpiarCache: () => { cacheRes = null; }
  };
})();
