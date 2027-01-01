# Plano vivo: cómo agregar un plano

Un plano es un archivo `datos/<id>.json` y las hojas dibujadas en `hojas/<id>/<página del PDF>.webp`.

- Planos con letra de verdad (Marchesini y Schmucker): `python3 scripts/extraer-electrico.py <id> --imagenes`. Hoy: MS235, ML642 y Stick Pack.
- Planos escaneados (Blister 3) o sin texto (FX30): se transcriben a mano con el mismo formato.

## Formato

Las medidas son puntos del PDF contados desde la esquina superior izquierda del marco de la hoja. `ancho` y `alto` son el tamaño de ese marco y la imagen recorta exactamente lo mismo.

```json
{
  "id": "blister3", "nombre": "Blister 3 · Uhlmann", "ref": "0591812", "pdf": "manuales/…pdf", "ancho": 724, "alto": 530.2,
  "hojas": [{ "p": 12, "n": "12", "t": "Calefacción", "k": "circuito",
              "w": [{ "n": ["1204"], "s": [[x0, y0, x1, y1]], "b": [["X1", "14"]], "r": ["15.2"], "c": ["K12.1"], "k": "Blue/24Vdc" }],
              "r": [["15.2", x, y, ancho, alto]] }],
  "comps": { "K12.1": { "p": [[11, x, y, ancho, alto]], "d": "Contactor", "m": "Siemens", "t": "3RT…", "c": "código" } },
  "plc": [{ "c": "K12.1", "mod": "A3", "pin": "4", "led": "4", "byte": "2", "bit": "3", "w": "1204", "d": "Calefacción activada", "io": "S", "h": 40 }],
  "hilos": { "1204": [[11, x, y, ancho, alto]] }
}
```

- `hojas`: todas las páginas, en orden. `p` página del PDF, `n` nombre impreso de la hoja, `t` título. `k` es `circuito`, `tablero` (aparatos dentro del tablero), `maquina`, `mando`, `plc`, `bornes`, `lista` u `otro`.
- `w`: cables de la hoja. `n` número, `s` tramos dibujados, `b` bornes, `r` hojas donde sigue, `c` aparatos que toca, `x: 1` si no se distingue bien un cable de otro.
- `comps[…].p` y `hilos`: el primer número es la posición de la hoja en `hojas`, empezando en 0.
- `plc`: `io` es `E` (entrada) o `S` (salida).
- Lo que no se lea bien no se adivina: se agrega `"duda": "qué no se lee"` y no se llena el dato.

## Planos transcritos a mano (Blister 3 y FX30)

La fuente es `docs/transcripcion/<id>.json`. Nunca se edita `datos/blister3.json` ni `datos/fx30.json`: se corrige la fuente y se corre

```bash
python3 scripts/hojas-electrico.py blister3
```

Con `--imagenes` también saca las hojas del PDF. Además de lo anterior, estos archivos usan:

- `cl`: qué es el aparato (`sensor`, `valvula`, `motor`, `variador`, `rele`, `proteccion`, `fusible`, `resistencia`, `temperatura`, `seguridad`, `boton` u `otro`). Lo pone el script y decide qué revisión se ofrece.
- `simbolo`: nombre de la señal en el programa (DO06277). Sirve para buscar.
- `ubic`: segunda sigla del mismo aparato en el plano (+2003-K1.18).
- `ayuda`: hoja con la tabla de luces o de errores.
- `duda`: se muestra como «Por confirmar».
- `k: "ayuda"`: hojas de diagnóstico del fabricante.
- Sin número de LED se habla de la entrada o la salida; sin número de cable, de la línea en su hoja.

## Enlaces directos

Sirven para un QR pegado en el tablero: `index.html#ms235/KM44.4` (aparato), `#ms235/hilo/4407` (cable), `#ms235/hoja/44` (hoja), `#ms235/hoja/B00` (tablero), `#ms235/falla/calor` (falla). Si la sigla o la hoja llevan `+` o `/`, se escriben `%2B` y `%2F`: `#blister3/%2B062-Q11`.
