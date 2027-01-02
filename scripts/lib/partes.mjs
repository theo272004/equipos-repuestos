// Carga los datos del repositorio y arma el expediente por parte (assets/js/partes-equipo.js).
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
export const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
export function cargarPartes() {
  const ctx = { window: {} }; vm.createContext(ctx);
  for (const f of ["assets/js/mtto-data.js", "assets/equipos.js", "assets/js/inspecciones-registro.js", "assets/js/identidad-mtto.js", "assets/js/partes-equipo.js"]) vm.runInContext(readFileSync(join(RAIZ, f), "utf8"), ctx);
  const W = ctx.window, P = W.PARTES_EQUIPO;
  const expediente = (id) => { const e = P.de(id); return e && P.expedientes(id, { registros: W.MTTO.hist.registros, inspecciones: W.INSPECCIONES_REGISTRO, plan: W.EQUIPOS_PLAN.equipos.find((x) => x.c === e.c), corte: W.EQUIPOS_PLAN.corte, coincide: P.coincide }); };
  return { P, expediente };
}
