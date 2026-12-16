#!/usr/bin/env node
// ============================================================================
//  IMPORTADOR RÁPIDO DEL ÚLTIMO CHAT DE WHATSAPP (importar-ultimo-chat.mjs)
// ============================================================================
//  Busca el .zip o .txt más reciente en chats-importados/ (o usa la ruta que
//  se pase por argumento), corre importar-reportes-whatsapp.mjs y luego
//  sync-entorno.mjs para actualizar Obsidian, Fracttal y caché web.
//
//  Uso:
//    npm run importar-chat
//    npm run importar-chat -- "/ruta/al/Chat de WhatsApp.zip"
// ============================================================================

import { existsSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const CARPETA = join(RAIZ, "chats-importados");

const argRuta = process.argv.slice(2).find((a) => !a.startsWith("--"));
let archivo = argRuta || "";

if (!archivo) {
  if (!existsSync(CARPETA)) {
    console.error("No existe la carpeta chats-importados/. Créala o pasa la ruta del .zip como argumento.");
    process.exit(1);
  }
  const candidatos = readdirSync(CARPETA)
    .filter((f) => /\.(zip|txt)$/i.test(f))
    .map((f) => {
      const ruta = join(CARPETA, f);
      return { f, ruta, mtime: statSync(ruta).mtimeMs };
    })
    .sort((a, b) => b.mtime - a.mtime);

  if (!candidatos.length) {
    console.error("No hay ningún .zip ni .txt en chats-importados/.");
    console.error('Suelta ahí el export de WhatsApp o ejecuta: npm run importar-chat -- "ruta/al/chat.zip"');
    process.exit(1);
  }
  archivo = candidatos[0].ruta;
}

console.log(`📥 Importando chat desde: ${archivo}`);
execFileSync("node", [join(RAIZ, "scripts/importar-reportes-whatsapp.mjs"), archivo], { stdio: "inherit" });
execFileSync("node", [join(RAIZ, "scripts/sync-entorno.mjs")], { stdio: "inherit" });
