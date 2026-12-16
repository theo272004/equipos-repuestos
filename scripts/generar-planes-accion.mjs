#!/usr/bin/env node
// ============================================================================
//  GENERADOR DE PLANES DE ACCIÓN EJECUTIVOS (generar-planes-accion.mjs)
// ============================================================================
//  Genera automáticamente con los datos vivos del repositorio:
//    1. export-fracttal/pedidos-urgentes-compartidos.csv
//    2. ../Mantenimiento/cerebro/PEDIDOS_URGENTES_COMPARTIDOS.md
//    3. ../Mantenimiento/cerebro/PLAN_ATAQUE_PLANTA.md
// ============================================================================

import { readFileSync, writeFileSync, existsSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const FRACTTAL_DIR = join(RAIZ, "export-fracttal");
const CEREBRO_PRIV = join(RAIZ, "..", "Mantenimiento", "cerebro");

function load(rel) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  vm.runInContext(readFileSync(join(RAIZ, rel), "utf8"), ctx);
  return ctx.window;
}

const plano = (t) => String(t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const csvCell = (v) => {
  const s = String(v ?? "").replace(/\r?\n/g, " ").trim();
  return /[",;\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};
const writeCSV = (file, headers, rows) => {
  writeFileSync(file, "\uFEFF" + [headers.map(csvCell).join(","), ...rows.map((r) => r.map(csvCell).join(","))].join("\n"), "utf8");
};

const eqs = load("assets/equipos.js").EQUIPOS_PLAN?.equipos || [];
const mtto = load("assets/js/mtto-data.js").MTTO || {};
const compras = load("assets/js/compras-data.js").COMPRAS_DATA || { lineas: [] };
const insps = load("assets/js/inspecciones-registro.js").INSPECCIONES_REGISTRO || [];

const hoy = new Date().toISOString().slice(0, 10);
const regs = mtto.hist?.registros || [];
const hasta = mtto.hasta || hoy;
const d14 = new Date(Date.parse(hasta + "T12:00:00Z") - 14 * 864e5).toISOString().slice(0, 10);
const rec = regs.filter((r) => r.f >= d14);
const fallasRec = rec.filter((r) => r.cat === "Máquina" && r.tp === "Correctivo");

// 1. Compras abiertas y atrasadas
const abiertasCod = new Set();
const atrasadas = [];
const CERRADAS = new Set(["CERRADA", "CERRADA POR COSTEAR"]);
for (const l of compras.lineas || []) {
  if (!l || l.el === "ANULADA" || l.eo === "ANULADA") continue;
  const ord = Number(l.o || 0), recQ = Number(l.r || 0);
  if (CERRADAS.has(l.el) || (l.oc && ord > 0 && recQ >= ord)) continue;
  if (l.c) abiertasCod.add(String(l.c).trim().toUpperCase());
  const prom = l.ve || l.fe || "";
  if (l.oc && prom && prom < hoy && !/pend/i.test(l.es || "")) {
    const diasAtr = Math.round((Date.parse(hoy + "T12:00:00Z") - Date.parse(prom + "T12:00:00Z")) / 864e5);
    atrasadas.push({ ...l, prom, diasAtr });
  }
}
atrasadas.sort((a, b) => b.diasAtr - a.diasAtr);

// 2. Top equipos con más fallas en 14 días
const porEq = new Map();
for (const r of fallasRec) {
  const k = `${r.eq}|${r.s}`;
  const cur = porEq.get(k) || { eq: r.eq, sede: r.s, fallas: 0, pend: 0, modos: new Map(), ultimas: [] };
  cur.fallas++;
  if (r.ef === "Pendiente" || r.ef === "Operativo con pendiente") cur.pend++;
  const modo = r.fa || "Sin clasificar";
  cur.modos.set(modo, (cur.modos.get(modo) || 0) + 1);
  cur.ultimas.push(r);
  porEq.set(k, cur);
}
const topEq14 = [...porEq.values()]
  .filter((x) => !/no identificado/i.test(x.eq))
  .sort((a, b) => b.fallas - a.fallas)
  .slice(0, 10);

const normEq = (s) => plano(s).replace(/blisteadora/g, "blister").replace(/[^a-z0-9]/g, "");
const topEqNorms = new Set(topEq14.map((x) => normEq(x.eq)));

// 3. Repuestos en stock 0 sin pedido abierto
const repMap = new Map();
for (const eq of eqs) {
  for (const r of eq.r || []) {
    const cod = String(r.cod || "").trim().toUpperCase();
    if (!cod || Number(r.e) !== 0) continue;
    let cur = repMap.get(cod);
    if (!cur) {
      cur = { cod, desc: r.d || cod, ub: r.ub || "", qSug: 0, equipos: new Map(), estaciones: new Set(), pedido: abiertasCod.has(cod), esTopEq: false };
      repMap.set(cod, cur);
    }
    cur.equipos.set(eq.c, eq.n);
    if (r.s) cur.estaciones.add(r.s);
    cur.qSug += Number(r.q) || 1;
    const eqNorm = normEq(eq.n);
    if ([...topEqNorms].some((t) => eqNorm.includes(t) || t.includes(eqNorm))) cur.esTopEq = true;
  }
}

const sinPedido = [...repMap.values()].filter((x) => !x.pedido);
const nivel1Compartidos = sinPedido.filter((x) => x.equipos.size >= 2).sort((a, b) => b.equipos.size - a.equipos.size || b.qSug - a.qSug);
const nivel2TopMaquinas = sinPedido.filter((x) => x.equipos.size === 1 && x.esTopEq).sort((a, b) => b.qSug - a.qSug).slice(0, 30);

// Exportar CSV de pedidos urgentes
mkdirSync(FRACTTAL_DIR, { recursive: true });
const csvRows = [
  ...nivel1Compartidos.map((x) => ["P1 - Compartido", x.cod, x.desc, x.equipos.size, [...x.equipos.values()].join(" | "), [...x.estaciones].join(" | "), x.qSug, x.ub]),
  ...nivel2TopMaquinas.map((x) => ["P2 - Equipo critico 14d", x.cod, x.desc, x.equipos.size, [...x.equipos.values()].join(" | "), [...x.estaciones].join(" | "), x.qSug, x.ub])
];
writeCSV(
  join(FRACTTAL_DIR, "pedidos-urgentes-compartidos.csv"),
  ["Prioridad", "Codigo_Almacen", "Descripcion", "Num_Equipos", "Equipos_Afectados", "Estaciones", "Cantidad_Sugerida", "Ubicacion_Almacen"],
  csvRows
);

// 4. Escribir PEDIDOS_URGENTES_COMPARTIDOS.md y PLAN_ATAQUE_PLANTA.md en la bóveda privada
if (existsSync(CEREBRO_PRIV)) {
  const mdPedidos = `---
tags:
  - pedidos
  - repuestos
  - stock-cero
  - compras
  - mantenimiento
updated: ${hoy}
tipo: plan-pedidos
---

# Paquete de Pedidos Urgentes — Repuestos en Stock 0 sin Pedido

> Generado automáticamente el **${hoy}** cruzando \`equipos.js\` (plan DMM-179) contra \`compras-data.js\` (corte ${compras.hasta || "—"}) y fallas recientes (${d14} a ${hasta}).
> CSV listo para enviar a Almacén/Compras: \`equipos-repuestos/export-fracttal/pedidos-urgentes-compartidos.csv\` (${csvRows.length} ítems).
> [[00_INDICE_CEREBRO|← Volver al Índice del Cerebro]]

## 1. Prioridad P1 — Repuestos Compartidos en Cero sin Pedido (${nivel1Compartidos.length} referencias)

Si falla cualquiera de estas piezas, puede detener **múltiples máquinas a la vez**:

| Código | Descripción | Equipos | Cantidad sug. | Ubicación | Equipos afectados |
| :--- | :--- | :---: | :---: | :--- | :--- |
${nivel1Compartidos.map((x) => `| \`${x.cod}\` | ${x.desc.replace(/\|/g, "/")} | **${x.equipos.size}** | ${x.qSug} | ${x.ub || "—"} | ${[...x.equipos.values()].slice(0, 4).join(", ")}${x.equipos.size > 4 ? ` (+${x.equipos.size - 4})` : ""} |`).join("\n")}

## 2. Prioridad P2 — Repuestos en Cero de Equipos con Más Fallas (últimos 14 días)

| Código | Descripción | Equipo | Estación | Cant. sug. | Ubicación |
| :--- | :--- | :--- | :--- | :---: | :--- |
${nivel2TopMaquinas.map((x) => `| \`${x.cod}\` | ${x.desc.replace(/\|/g, "/")} | ${[...x.equipos.values()].join(", ")} | ${[...x.estaciones].slice(0, 2).join(", ") || "—"} | ${x.qSug} | ${x.ub || "—"} |`).join("\n")}

## 3. Escalamiento a Compras — Top Compras Atrasadas (${atrasadas.length} líneas vencidas)

| OC | Código | Descripción | Proveedor | Prometida | Atraso (d) | Centro de Costo |
| :--- | :--- | :--- | :--- | :---: | :---: | :--- |
${atrasadas.slice(0, 20).map((l) => `| ${l.oc || "—"} | \`${l.c || "—"}\` | ${String(l.d || "").slice(0, 48).replace(/\|/g, "/")} | ${String(l.pv || "—").slice(0, 28)} | ${l.prom} | **${l.diasAtr}** | ${String(l.cc || "—").slice(0, 26)} |`).join("\n")}
`;
  writeFileSync(join(CEREBRO_PRIV, "PEDIDOS_URGENTES_COMPARTIDOS.md"), mdPedidos, "utf8");

  const inspsAbiertas = insps.filter((i) => (i.estado || "abierta") !== "cerrada");
  const pendChatRec = rec.filter((r) => r.ef === "Pendiente").slice(-12).reverse();
  const pendFracttal = insps.filter((i) => (i.fracttal?.estado || "pendiente") !== "legalizado");

  const mdAtaque = `---
tags:
  - plan-ataque
  - pendientes
  - fracttal
  - auditoria
updated: ${hoy}
tipo: plan-operativo
---

# Plan de Ataque Semanal de Planta y Legalización Fracttal

> Corte del historial del chat: **${hasta}** (ventana de análisis: ${d14} a ${hasta} · **${fallasRec.length} fallas de máquina** en ${rec.length} novedades).
> [[00_INDICE_CEREBRO|← Índice del Cerebro]] · [[PEDIDOS_URGENTES_COMPARTIDOS|Pedidos Urgentes]] · [[TAREAS_Y_BACKLOG|Backlog Fracttal]]

## 1. Ranking de Equipos a Atacar Primero (últimos 14 días)

| # | Equipo | Sede | Fallas | Pendientes | Modo de falla dominante |
| :---: | :--- | :--- | :---: | :---: | :--- |
${topEq14.map((x, i) => {
  const topModo = [...x.modos.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "—";
  return `| ${i + 1} | **${x.eq}** | ${x.sede} | **${x.fallas}** | ${x.pend} | ${topModo} |`;
}).join("\n")}

## 2. Pendientes Calientes de Inspecciones Abiertas (${inspsAbiertas.length})

${inspsAbiertas.map((i) => `- [ ] **${i.eq}** (${i.fecha} · ${i.quien || "Taller"}): ${(i.piezas || []).map((p) => `${p.d}${p.cod ? ` [\`${p.cod}\`]` : ""}`).join(" · ")}
  - *Antecedente:* ${(i.hallazgos || "").slice(0, 180)}`).join("\n")}

## 3. Últimos Pendientes Reportados en Chat (${d14} a ${hasta})

${pendChatRec.map((r) => `- [ ] **${r.f} · ${r.eq} (${r.s})**: ${String(r.de || "").replace(/\s+/g, " ").slice(0, 170)}`).join("\n")}

## 4. Cola de Legalización en Fracttal One (${pendFracttal.length} OTs listas para registrar)

Cada bloque está redactado en formato técnico auditable para cargar en **Fracttal One** (\`DMM-IO-P047\`). Una vez creada la OT en Fracttal, ciérrala en el CLI con \`npm run mtto -- legalizar --id <ID> --ot <OT>\`:

${pendFracttal.map((i, idx) => `### ${idx + 1}. ${i.fecha} · ${i.eq} (\`${i.id}\`)
- **Tipo:** ${i.tipo === "correctiva" ? "Correctivo (CM)" : "Preventivo / Parada (PM)"} · **Responsable:** ${i.quien || "Mantenimiento"}
- **Sub-equipo / Zona revisada:** ${i.revisado || "General"}
- **Actividad ejecutada (copiar en OT Fracttal):** ${i.hallazgos || "—"}
- **Pendientes / Seguimiento:** ${(i.piezas || []).length ? i.piezas.map((p) => p.d).join(" | ") : "Ninguno — equipo entregado operativo."}
`).join("\n")}
`;
  writeFileSync(join(CEREBRO_PRIV, "PLAN_ATAQUE_PLANTA.md"), mdAtaque, "utf8");
  console.log(`✅ Generados en bóveda privada: PEDIDOS_URGENTES_COMPARTIDOS.md y PLAN_ATAQUE_PLANTA.md`);
}

console.log(`✅ CSV pedidos urgentes generado: export-fracttal/pedidos-urgentes-compartidos.csv (${nivel1Compartidos.length} P1 compartidos + ${nivel2TopMaquinas.length} P2 equipos críticos)`);
