// Pone una versión nueva a los archivos de estilos y de código que carga index.html.
//
// Por qué hace falta: GitHub Pages sirve todo con Cache-Control: max-age=600, así
// que durante diez minutos el navegador sigue usando la copia vieja. Eso tiene dos
// consecuencias molestas: los cambios no se ven al momento, y —lo peor— puede
// mezclarse el index.html nuevo con un JavaScript viejo, que fue justo lo que dejó
// el sitio en blanco cuando se partió el archivo en módulos.
//
// Añadiendo ?v=<marca> a cada archivo, un index.html nuevo pide direcciones nuevas
// y arrastra consigo sus estilos y su código. Van siempre en el mismo juego.
//
// Los archivos de datos grandes (*-data.js y equipos.js) llevan la huella de su
// contenido en vez de la fecha: si no cambiaron, el celular no los baja otra vez.
// El resto sigue con la fecha porque almacen.js y maestro-almacen.js usan su
// propia marca para cargar otros archivos.
//
// Uso:  node scripts/bump-assets.mjs        (antes de confirmar cambios en assets/)

import { readFileSync, writeFileSync } from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const archivos = ["index.html", "reporte.html"].map((f) => join(raiz, f));

const ahora = new Date();
const p = (n, d = 2) => String(n).padStart(d, "0");
const version = `${ahora.getUTCFullYear()}${p(ahora.getUTCMonth() + 1)}${p(ahora.getUTCDate())}${p(ahora.getUTCHours())}${p(ahora.getUTCMinutes())}`;

// La app abre con los reportes sin el mensaje ni las novedades (pesan seis veces
// más que el resto); reportes-data.js sigue siendo la fuente y se carga después.
const ctx = { window: {} };
vm.runInNewContext(readFileSync(join(raiz, "assets/js/reportes-data.js"), "utf8"), ctx);
const ligeros = ctx.window.REPORTES_TURNO.map(({ texto, novedades, ...r }) => ({ ...r, nNov: (novedades || []).length }));
writeFileSync(join(raiz, "assets/js/reportes-ligero-data.js"),
  `// Generado por scripts/bump-assets.mjs desde reportes-data.js: no editar a mano.\nwindow.REPORTES_TURNO = ${JSON.stringify(ligeros)};\n`, "utf8");

const esDatos = (ruta) => /^assets\/(js\/[\w-]+-data|equipos)\.js$/.test(ruta);
const marca = (ruta) => esDatos(ruta)
  ? createHash("sha256").update(readFileSync(join(raiz, ruta))).digest("hex").slice(0, 12)
  : version;

let tocados = 0;
for (const archivo of archivos) {
  let html = readFileSync(archivo, "utf8");
  // Solo los archivos propios: lo de fuera (Firebase) no se toca.
  html = html.replace(
    /((?:src|href)=")(assets\/[^"?]+)(?:\?v=\w+)?(")/g,
    (_, antes, ruta, despues) => {
      tocados++;
      return `${antes}${ruta}?v=${marca(ruta)}${despues}`;
    }
  );
  writeFileSync(archivo, html);
}
console.log(`Versión ${version} aplicada a ${tocados} archivos de assets/ en index.html y reporte.html`);
