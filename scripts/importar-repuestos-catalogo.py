#!/usr/bin/env python3
"""Carga repuestos de un catálogo de piezas (CSV) como repuestos de la ficha de un equipo.

  python3 scripts/importar-repuestos-catalogo.py repuestos_ML642.csv --ficha eq-125334003 \\
      --fuente "Catálogo de piezas de recambio ML642 (manuales/ml642/ML642-piezas-de-recambio-….pdf)"

Entrada (CSV): Tipo, Codigo Marchesini, Referencia comercial probable, Subconjunto, Pagina PDF, Cantidad en el
plano, Montado en, Nota, Zona de la maquina.

Salida
  - assets/js/repuestos-catalogo.js  (window.REPUESTOS_CATALOGO; lo une a la ficha assets/js/repuestos-catalogo-integrar.js)
  - assets/data/repuestos-ML642-reporte.json (por defecto: <ficha>-reporte): cargados, ya existían, con y sin código de almacén.

Reglas
  - NO repite lo que ya está en la ficha: una fila cuyo código del fabricante ya aparece en algún repuesto de la ficha se omite.
  - La referencia comercial es «probable, por confirmar». La cantidad es «por plano de subconjunto», no el total de la máquina.
  - Código de almacén (assets/data/maestro-almacen.json): 1) por código del fabricante dentro de la descripción del maestro;
    2) por la referencia comercial, solo si hay UN único candidato (se marca como probable). Con varios candidatos no se
    escoge: quedan listados. Sin candidato: «sin código de almacén» (para crearlo con el DMM-225).
  - No incluye números de serie/matrícula, software ni PDF.
"""
import argparse
import csv
import json
import re
import unicodedata
from collections import Counter
from datetime import date
from pathlib import Path

AQUI = Path(__file__).resolve().parent
RAIZ = AQUI.parent
FICHAS = RAIZ / "assets" / "js" / "machines-data.js"
MAESTRO = RAIZ / "assets" / "data" / "maestro-almacen.json"
SALIDA_JS = RAIZ / "assets" / "js" / "repuestos-catalogo.js"
ARTICULO = re.compile(r"RODAM|CHUMAC|SEGUID|LEVA|COJINETE|BALINERA", re.I)


def plano(t):
    t = unicodedata.normalize("NFD", str(t or "").lower()).encode("ascii", "ignore").decode()
    return re.sub(r"[^a-z0-9]", "", t)


def contiene_codigo(texto, codigo):
    """El código del fabricante aparece como palabra completa en el texto (no como parte de otro código)."""
    return bool(codigo) and re.search(r"(?<![A-Za-z0-9])" + re.escape(codigo.strip()) + r"(?![A-Za-z0-9])", str(texto or ""), re.I) is not None


def existentes_en_ficha(ruta_js, ficha_id):
    """Líneas del spareParts de la ficha: [{name, cod, reference}]. La ficha es JS, una pieza por línea."""
    lineas = Path(ruta_js).read_text(encoding="utf-8").split("\n")
    ini = next((i for i, l in enumerate(lineas) if f'id: "{ficha_id}"' in l or f'"id": "{ficha_id}"' in l), None)
    if ini is None:
        raise SystemExit(f"No encontré la ficha {ficha_id} en {ruta_js}")
    sp = next(i for i in range(ini, len(lineas)) if re.search(r"\bspareParts\s*:\s*\[", lineas[i]))
    out = []
    for l in lineas[sp + 1:]:
        if re.match(r"^\s*\]\s*,?\s*$", l):
            break
        g = lambda k: (re.search(r'\b%s:\s*"((?:[^"\\]|\\.)*)"' % k, l) or [None, ""])[1]
        if g("name"):
            out.append({"name": g("name"), "cod": g("cod"), "reference": g("reference")})
    return out


def leer_csv(ruta):
    with open(ruta, encoding="utf-8-sig", newline="") as f:
        return [{k.strip(): (v or "").strip() for k, v in fila.items()} for fila in csv.DictReader(f)]


def candidatos_almacen(fila, maestro):
    """-> (por_codigo, por_referencia). Cada uno es una lista de [cod, descripcion]."""
    cm = fila["Codigo Marchesini"]
    por_codigo = [[i[0], i[1]] for i in maestro if contiene_codigo(i[1], cm)]
    ref = fila["Referencia comercial probable"]
    tipo = fila["Tipo"].lower()
    fichas = []
    if "rodamiento" in tipo:
        fichas = re.findall(r"\b\d{3,5}\b", ref)
    elif "leva" in tipo:
        m = re.match(r"\s*(KR)\s*(\d+)", ref, re.I)
        fichas = [m.group(1) + m.group(2)] if m else []
    por_ref = []
    for tk in fichas:
        pat = re.compile(r"(?<![0-9A-Za-z])" + re.escape(tk[:2]) + r"\s*" + re.escape(tk[2:]) + r"(?![0-9])" if tk[:2].upper() == "KR" else r"(?<![0-9A-Za-z])" + re.escape(tk) + r"(?![0-9])", re.I)
        for i in maestro:
            if pat.search(i[1]) and ARTICULO.search(i[1]) and [i[0], i[1]] not in por_ref:
                por_ref.append([i[0], i[1]])
    return por_codigo, por_ref


def construir(filas, existentes, maestro):
    partes, ya, sin_cod, con_cod, ambiguos = [], [], [], [], []
    texto_existente = " ".join((e["reference"] + " " + e["name"]) for e in existentes)
    vistos = set()
    for n, f in enumerate(filas, start=2):
        cm, sub, pag = f["Codigo Marchesini"], f["Subconjunto"], int(f["Pagina PDF"] or 0)
        if contiene_codigo(texto_existente, cm):
            ya.append({"fila": n, "codigoMarchesini": cm, "subconjunto": sub, "pagina": pag})
            continue
        clave = (cm, sub, pag)
        if clave in vistos:
            ya.append({"fila": n, "codigoMarchesini": cm, "subconjunto": sub, "pagina": pag, "motivo": "repetida en el CSV"})
            continue
        vistos.add(clave)
        zona = re.sub(r"^\s*Subgrupo de:\s*", "", f["Zona de la maquina"])
        tipo, ref = f["Tipo"], f["Referencia comercial probable"]
        por_cod, por_ref = candidatos_almacen(f, maestro)
        cod, origen, cand = "", "", []
        if len(por_cod) == 1:
            cod, origen = por_cod[0][0], "código del fabricante"
        elif len(por_ref) == 1:
            cod, origen = por_ref[0][0], "referencia comercial (probable)"
        elif len(por_ref) > 1:
            cand = por_ref
        cant = int(f["Cantidad en el plano"] or 0)
        partes_txt = [f"Marchesini {cm}", f"ref. comercial probable {ref} (por confirmar)", f"subconjunto {sub}", f"pág. {pag}",
                      f"{cant} por plano de subconjunto (no es el total de la máquina)"]
        if f["Montado en"]:
            partes_txt.append(f"montado en {f['Montado en']}")
        if origen.startswith("referencia"):
            partes_txt.append(f"código de almacén por referencia comercial probable (confirmar)")
        if f["Nota"]:
            partes_txt.append(f["Nota"])
        p = {
            "id": f"{plano(cm)}-{plano(sub)}-p{pag}", "name": f"{tipo} {ref}".strip(), "system": zona, "type": tipo,
            "reference": " · ".join(partes_txt), "function": f"Catálogo de piezas · {zona}" + (f" · {f['Nota']}" if f["Nota"] else ""),
            "marchesini": cm, "refComercialProbable": ref, "refComercialConfirmada": False, "subconjunto": sub,
            "pagina": pag, "cantidadPorPlano": cant, "cantidadEs": "por plano de subconjunto",
        }
        if f["Montado en"]:
            p["montadoEn"] = f["Montado en"]
        if f["Nota"]:
            p["nota"] = f["Nota"]
        if cod:
            p["cod"] = cod
            p["codAlmacenOrigen"] = origen
            con_cod.append({"id": p["id"], "marchesini": cm, "cod": cod, "origen": origen, "descripcion": (por_cod or por_ref)[0][1]})
        else:
            fila_rep = {"id": p["id"], "tipo": tipo, "marchesini": cm, "refComercialProbable": ref, "subconjunto": sub, "pagina": pag}
            (ambiguos if cand else sin_cod).append({**fila_rep, **({"candidatos": cand} if cand else {})})
        partes.append(p)
    return partes, ya, con_cod, ambiguos, sin_cod


def main(argv=None):
    ap = argparse.ArgumentParser(description="Carga repuestos de catálogo a una ficha.")
    ap.add_argument("csv")
    ap.add_argument("--ficha", required=True, help="id de la ficha, p. ej. eq-125334003")
    ap.add_argument("--fuente", required=True)
    ap.add_argument("--fichas-js", default=str(FICHAS))
    ap.add_argument("--maestro", default=str(MAESTRO))
    ap.add_argument("--salida", default=str(SALIDA_JS))
    ap.add_argument("--reporte")
    ap.add_argument("--probar", action="store_true")
    a = ap.parse_args(argv)

    filas = leer_csv(a.csv)
    existentes = existentes_en_ficha(a.fichas_js, a.ficha)
    maestro = json.loads(Path(a.maestro).read_text(encoding="utf-8"))["items"]
    partes, ya, con_cod, ambiguos, sin_cod = construir(filas, existentes, maestro)
    resumen = {"filasDelCsv": len(filas), "cargados": len(partes), "yaExistian": len(ya),
               "conCodigoDeAlmacen": len(con_cod), "conVariosCandidatos": len(ambiguos), "sinCodigoDeAlmacen": len(sin_cod),
               "porTipo": dict(Counter(p["type"] for p in partes)), "zonas": len({p["system"] for p in partes}),
               "repuestosPrevios": len(existentes)}
    reporte = {"generado": date.today().isoformat(), "ficha": a.ficha, "resumen": resumen, "yaExistian": ya, "conCodigoDeAlmacen": con_cod,
               "conVariosCandidatos": ambiguos, "sinCodigoDeAlmacen": sin_cod,
               "nota": "Los «sin código de almacén» se crean con el DMM-225. Los de varios candidatos no se escogieron: elegir con el catálogo en la mano."}
    print(json.dumps(resumen, ensure_ascii=False, indent=1))
    if a.probar:
        return print("(--probar: no se escribió nada)")
    salida = Path(a.salida)
    previo = {}
    if salida.exists():
        m = re.search(r"window\.REPUESTOS_CATALOGO = ", salida.read_text(encoding="utf-8"))
        if m:
            cu = salida.read_text(encoding="utf-8")[m.end():]
            previo = json.loads(cu[: cu.rstrip().rfind(";")])
    previo[a.ficha] = {"fuente": a.fuente, "generado": date.today().isoformat(),
                       "nota": "La referencia comercial es probable, por confirmar. La cantidad es por plano de subconjunto, no el total de la máquina.",
                       "partes": partes}
    salida.write_text("// Repuestos de catálogos de piezas por ficha — lo genera scripts/importar-repuestos-catalogo.py; no editar a mano.\n"
                      "// Los une a la ficha assets/js/repuestos-catalogo-integrar.js.\n"
                      "window.REPUESTOS_CATALOGO = " + json.dumps(previo, ensure_ascii=False, indent=1) + ";\n", encoding="utf-8")
    rep = Path(a.reporte or RAIZ / "assets" / "data" / f"repuestos-{a.ficha.replace('eq-', '')}-reporte.json")
    rep.write_text(json.dumps(reporte, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"Escrito: {salida} y {rep}")


if __name__ == "__main__":
    main()
