#!/usr/bin/env node
// Arma assets/data/partes/<equipo>.json: lo que se sabe de cada parte de los equipos con guía 3D.
// Sin nombres de personas ni precios. Corre dentro de `npm run sync`.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cargarPartes, RAIZ } from "./lib/partes.mjs";

const { P, expediente } = cargarPartes(), dir = join(RAIZ, "assets/data/partes");
mkdirSync(dir, { recursive: true });
for (const id of Object.keys(P.EQUIPOS)) {
  const x = expediente(id); writeFileSync(join(dir, `${id}.json`), JSON.stringify(x) + "\n");
  console.log(`🔎 Partes de ${x.n}: ${x.partes.length} partes · ${x.total} reportes · ${x.sinParte} sin parte clara`);
}
