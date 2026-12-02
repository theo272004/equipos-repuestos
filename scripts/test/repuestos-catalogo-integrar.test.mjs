import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const integrar = readFileSync(join(RAIZ, "assets", "js", "repuestos-catalogo-integrar.js"), "utf8");
const catalogo = readFileSync(join(RAIZ, "assets", "js", "repuestos-catalogo.js"), "utf8");

function correr(fichas, cat = catalogo) {
  const ctx = { window: { machines: fichas } };
  vm.createContext(ctx);
  vm.runInContext(cat, ctx);
  vm.runInContext(integrar, ctx);
  vm.runInContext(integrar, ctx);   // dos veces: no debe repetir
  return ctx.window;
}

test("une los repuestos del catálogo a la ficha, sin tocar los que ya tenía y sin repetir", () => {
  const previo = { name: "Válvula", cod: "724004053", system: "Dosificación" };
  const ficha = { id: "eq-125334003", spareParts: [previo] };
  const otra = { id: "otra", spareParts: [{ name: "x" }] };
  const w = correr([ficha, otra]);
  assert.equal(ficha.spareParts[0], previo);
  assert.equal(ficha.spareParts.length, 1 + 40);
  assert.equal(otra.spareParts.length, 1);
  assert.ok(ficha.spareParts.slice(1).every((p) => p.id && p.marchesini && p.fuenteCatalogo));
  assert.equal(new Set(ficha.spareParts.map((p) => p.id).filter(Boolean)).size, 40);
});

test("una ficha sin spareParts recibe la lista; un catálogo ausente no rompe nada", () => {
  const ficha = { id: "eq-125334003" };
  correr([ficha]);
  assert.equal(ficha.spareParts.length, 40);
  const sin = { id: "eq-125334003" };
  const ctx = { window: { machines: [sin] } };
  vm.createContext(ctx);
  vm.runInContext(integrar, ctx);
  assert.equal(sin.spareParts, undefined);
});

test("las piezas nuevas llevan zona, tipo, página y cantidad por plano, y la referencia queda como probable", () => {
  const ficha = { id: "eq-125334003", spareParts: [] };
  correr([ficha]);
  for (const p of ficha.spareParts) {
    assert.ok(p.system && p.type && Number.isInteger(p.pagina) && Number.isInteger(p.cantidadPorPlano), p.id);
    assert.equal(p.refComercialConfirmada, false);
    assert.equal(p.cantidadEs, "por plano de subconjunto");
    assert.equal(p.qty, undefined);
  }
});
