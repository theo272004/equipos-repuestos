// Manuales PDF del repositorio y el equipo al que pertenece cada uno.
//
// El vínculo va por código de equipo y se decidió con la portada del documento
// (modelo y matrícula), no con el nombre del archivo: varios PDF de la raíz
// comparten la numeración «001_90_01…» y son de máquinas distintas.
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const CARPETAS = {
  blister3: ["17332003"],
  controlsa: ["114RL"],
  fx30: ["16336008"],
  gkf2600: ["17333005"],
  hdgc400: ["130378001"],
  integra320: ["17332004"],
  ml642: ["125334003"],
  ms235: ["17334017"],
  njp1200: ["17333006", "17333007"],
  njp3500: ["17333009"],
  // MT1100, matrícula S3240005. La ficha web lo asocia a 17334008 y el listado
  // llama «Stick Pack MT-1100» a 17334018: falta confirmarlo en la placa.
  stickpack: ["17334008", "17334018"]
};

// Solo los PDF de la raíz que no tienen copia en manuales/.
const RAIZ_PDF = {
  // Portada: MA50-N, matrícula M1230014.
  "4a-Cambio de formato Optimización de los dispositivos_001_90_01051_ITA_SPA.pdf": ["17332010"],
  "P & I C0-08-17309-V-05.pdf": []
};

export function listarManuales(raiz) {
  const lista = [];
  const base = join(raiz, "manuales");
  for (const [carpeta, equipos] of Object.entries(CARPETAS)) {
    const dir = join(base, carpeta);
    if (!existsSync(dir)) continue;
    readdirSync(dir).filter((f) => /\.pdf$/i.test(f)).sort()
      .forEach((f) => lista.push({ ruta: `manuales/${carpeta}/${f}`, nombre: f, equipos }));
  }
  for (const [f, equipos] of Object.entries(RAIZ_PDF)) {
    if (existsSync(join(raiz, f))) lista.push({ ruta: f, nombre: f, equipos });
  }
  return lista;
}
