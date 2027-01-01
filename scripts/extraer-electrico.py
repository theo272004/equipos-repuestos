#!/usr/bin/env python3
"""Lee un plano eléctrico Marchesini (PDF vectorial) y saca lo que usa manuales/electrico/.

Uso: python3 scripts/extraer-electrico.py ms235 [--imagenes]
Salida: manuales/electrico/datos/<id>.json y, con --imagenes, manuales/electrico/hojas/<id>/<pag>.webp

Todo sale del PDF del fabricante: posiciones, siglas, bornes, hilos, entradas y salidas del PLC y
lista de materiales. No se escribe a mano ningún dato. Necesita PyMuPDF y Pillow.
"""
import collections, io, json, re, sys
from pathlib import Path
import pymupdf

RAIZ = Path(__file__).resolve().parent.parent
PLANOS = {
    'ms235': ('MS235 · Schmucker', 'ES4220003', 'manuales/ms235/MS235-esquema-electrico-ES4220003.pdf'),
    'ml642': ('ML642 · Marchesini', 'EM6210005', 'manuales/ml642/ML642-esquema-electrico-EM6210005.pdf'),
    'stickpack': ('Stick Pack · Schmucker', 'ES3240005', 'manuales/stickpack/StickPack-S3240005-esquema-electrico-ES3240005.pdf'),
}
MARCO = (54.8, 50.3, 778.8, 580.5)          # marco de la hoja, en puntos
TAG = re.compile(r'^(?!PE)[A-Z]{1,3}\d{1,3}[A-Z]?(\.\d+[A-Z]?)*$')
CON_PUNTO = re.compile(r'\.\d')
HILO = re.compile(r'^(\d{1,3}[A-Z]?L\d[A-Z]?|\d{3,5}[A-Z]?|\d{2,3}[A-Z]\d{1,3}|PE\d+[A-Z]?\d*)$')
COLOR = re.compile(r'^(Black|Blue|Orange|Yellow|Brown|White|Grey|Red|Green|Violet|Pink)\b', re.I)
REF = re.compile(r'^(\d{1,3}[A-Z]?)\.(\d{1,2})$')


def palabras(p):
    """Palabras con su caja. El PDF trae algunos textos repetidos y estirados encima: se queda el más corto."""
    tramos = {}
    for b in p.get_text('rawdict')['blocks']:
        for l in b.get('lines', ()):
            for t in l['spans']:
                txt = ''.join(ch['c'] for ch in t['chars'])
                if not txt.strip(): continue
                k = (round(t['bbox'][0]), round(t['bbox'][1]), txt.replace(' ', ''))
                ancho = t['bbox'][2] - t['bbox'][0]
                if k not in tramos or ancho < tramos[k][0]: tramos[k] = (ancho, t['chars'])
    out = []
    for _, chars in tramos.values():
        act = None
        for ch in [*chars, {'c': ' '}]:
            if ch['c'].isspace():
                if act: out.append(tuple(act))
                act = None; continue
            x0, y0, x1, y1 = ch['bbox']
            act = [min(act[0], x0), min(act[1], y0), max(act[2], x1), max(act[3], y1), act[4] + ch['c']] if act else [x0, y0, x1, y1, ch['c']]
    return list(dict.fromkeys(out))


def linea(ws):
    """Une palabras en orden de lectura. El PDF pinta algunos textos dos veces, entera y letra por letra: se queda la entera."""
    out = []
    for w in sorted(ws, key=lambda w: (-len(w[4]), w[0])):
        if any(min(w[2], o[2]) - max(w[0], o[0]) > .45 * (w[2] - w[0]) and abs(w[1] - o[1]) < 5 for o in out): continue
        out.append(w)
    out.sort(key=lambda w: w[0])
    return ' '.join(w[4] for w in out).strip()


def segmentos(p, minimo=2.6):
    H, V = set(), set()
    for g in p.get_drawings():
        for it in g['items']:
            if it[0] != 'l': continue
            a, b = it[1], it[2]
            if abs(a.y - b.y) < .15 and abs(a.x - b.x) >= minimo:
                H.add((round(min(a.x, b.x), 1), round(a.y, 1), round(max(a.x, b.x), 1)))
            elif abs(a.x - b.x) < .15 and abs(a.y - b.y) >= minimo:
                V.add((round(a.x, 1), round(min(a.y, b.y), 1), round(max(a.y, b.y), 1)))
    return H, V


def puntos_de_union(p):
    """Los puntos negros del plano: trazos muy cortos amontonados alrededor de un mismo centro."""
    celda = collections.defaultdict(list)
    for g in p.get_drawings():
        for it in g['items']:
            if it[0] != 'l': continue
            a, b = it[1], it[2]
            if abs(a.x - b.x) + abs(a.y - b.y) < 2.6:
                x, y = (a.x + b.x) / 2, (a.y + b.y) / 2
                celda[(round(x / 3), round(y / 3))].append((x, y))
    return celda


def redes(p, ws, conectores):
    H, V = segmentos(p)
    dentro = lambda x, y: MARCO[0] + 1 < x < MARCO[2] - 1 and 62 < y < 535
    segs = [('h', x0, y, x1, y) for x0, y, x1 in H if dentro(x0, y)] + [('v', x, y0, x, y1) for x, y0, y1 in V if dentro(x, y0)]
    largo = lambda s: (s[3] - s[1]) + (s[4] - s[2])
    padre = list(range(len(segs)))
    def raiz(i):
        while padre[i] != i: padre[i] = padre[padre[i]]; i = padre[i]
        return i
    def une(i, j): padre[raiz(i)] = raiz(j)
    # Tramos cortos y alineados con huecos parejos: línea punteada (tierra o contorno de un grupo).
    filas = collections.defaultdict(list)
    for s in segs: filas[(s[0], s[2] if s[0] == 'h' else s[1])].append((s[1], s[3]) if s[0] == 'h' else (s[2], s[4]))
    raya = [largo(s) < 9.5 and any(.8 < q < 3.6 for a, b in filas[(s[0], s[2] if s[0] == 'h' else s[1])] if b - a < 9.5
            for q in ((a - s[3], s[1] - b) if s[0] == 'h' else (a - s[4], s[2] - b))) for s in segs]
    # 1. Extremo con extremo (esquinas) y tramos seguidos separados por un borne o por la raya discontinua.
    puntas = collections.defaultdict(list)
    for i, s in enumerate(segs):
        for x, y in ((s[1], s[2]), (s[3], s[4])): puntas[(round(x), round(y))].append((x, y, i))
    def cerca(x, y, r=.5):
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                for px, py, j in puntas.get((round(x) + dx, round(y) + dy), ()):
                    if abs(px - x) <= r and abs(py - y) <= r: yield j
    for i, s in enumerate(segs):
        for x, y in ((s[1], s[2]), (s[3], s[4])):
            for j in cerca(x, y):
                if raya[i] == raya[j]: une(i, j)   # una caja punteada que toca un cable no es parte del cable
    for eje in 'hv':
        filas = collections.defaultdict(list)
        for i, s in enumerate(segs):
            if s[0] == eje: filas[s[2] if eje == 'h' else s[1]].append((s[1] if eje == 'h' else s[2], s[3] if eje == 'h' else s[4], i))
        for f in filas.values():
            f.sort(); fin, ult = f[0][1], f[0][2]
            for a, b, i in f[1:]:
                if a - fin <= 5.6 and max(largo(segs[i]), largo(segs[ult])) > 5.4: une(i, ult)
                if b > fin: fin, ult = b, i
    # 2. Derivaciones: solo donde el plano pinta el punto negro.
    manchas = puntos_de_union(p)
    def mancha(x, y):
        n = 0
        for dx in (-1, 0, 1):
            for dy in (-1, 0, 1):
                n += sum(1 for a, b in manchas.get((round(x / 3) + dx, round(y / 3) + dy), ()) if abs(a - x) < 1.3 and abs(b - y) < 1.3)
        return n >= 6
    hs = [(i, s) for i, s in enumerate(segs) if s[0] == 'h']; vs = [(i, s) for i, s in enumerate(segs) if s[0] == 'v']
    for i, h in hs:
        if largo(h) < 5.4: continue
        for j, v in vs:
            if largo(v) < 5.4: continue
            x, y = v[1], h[2]
            if h[1] - .6 <= x <= h[3] + .6 and v[2] - .6 <= y <= v[4] + .6 and raiz(i) != raiz(j) and mancha(x, y): une(i, j)
    grupos = collections.defaultdict(list)
    for i, s in enumerate(segs): grupos[raiz(i)].append(s)
    utiles = [g for g in grupos.values() if sum(map(largo, g)) > 12]
    bajo = lambda w: min(w[2] - w[0], w[3] - w[1]) < 5.6     # los hilos van en letra pequeña; los bytes del PLC, en grande
    def dist(w, s):
        cx0, cy0, cx1, cy1 = w[:4]
        return max(s[1] - cx1, cx0 - s[3], 0) + max(s[2] - cy1, cy0 - s[4], 0)
    # 3. Nombre de cada red: el número escrito junto al cable o el del borne que atraviesa.
    bornes = []
    for w in ws:
        if re.match(r'^X\d+$', w[4]):
            for n in ws:
                if abs(n[0] - w[0]) < 1.2 and 9 < n[1] - w[1] < 15 and re.match(r'^[\dA-Z]+$', n[4]) and not TAG.match(n[4]): bornes.append((w, n))
    out = []
    for g in utiles:
        nombres = set()
        for w in ws:
            if HILO.match(w[4]) and bajo(w):
                for s in g:
                    if largo(s) > 8 and dist(w, s) < 2.9: nombres.add(w[4]); break
            elif re.match(r'^\d{1,2}$', w[4]):
                if any(s[0] == 'h' and largo(s) > 90 and 0 <= s[2] - w[3] < 2.6 and s[1] < w[0] < s[3] for s in g): nombres.add(w[4])
        regleta = []
        for a, n in bornes:
            cx, cy = a[0] - 1.6, (a[1] + n[3]) / 2
            for s in g:
                if s[0] == 'v' and abs(s[1] - cx) < 2.4 and s[2] - 3.4 <= cy <= s[4] + 3.4 or s[0] == 'h' and s[1] - 3.4 <= cx + 2.5 <= s[3] + 3.4 and abs(s[2] - cy) < 3:
                    regleta.append([a[4], n[4]])
                    if a[4] not in conectores: nombres.add(n[4])   # en un conector el número es el pin, no el hilo
                    break
        if not nombres: continue
        ext = {(x, y) for s in g for x, y in ((s[1], s[2]), (s[3], s[4]))}
        refs = []
        for w in ws:
            if REF.match(w[4]) and any(abs((w[1] + w[3]) / 2 - y) < 2.6 and min(abs(w[0] - x), abs(w[2] - x)) < 20 for x, y in ext): refs.append(w[4])
        color = next((w[4] for w in ws if COLOR.match(w[4]) and any(s[0] == 'h' and largo(s) > 15 and -.5 <= s[2] - w[3] < 2.6 and s[1] - 2 < (w[0] + w[2]) / 2 < s[3] + 2 for s in g)), '')
        out.append({'g': g, 'n': sorted(nombres), 'b': regleta, 'r': refs, 'ext': ext, 'k': color})
    return out, bornes


def rect(w, m=0):
    return [round(w[0] - m - MARCO[0], 1), round(w[1] - m - MARCO[1], 1), round(w[2] - w[0] + 2 * m, 1), round(w[3] - w[1] + 2 * m, 1)]


def caja(w, H, V, tope=95):
    """Rectángulo del aparato en el dibujo del tablero. Solo vale si la sigla está centrada en él;
    si no, es el hueco entre canaletas o una lista con flecha y se marca la sigla."""
    cx, cy = (w[0] + w[2]) / 2, (w[1] + w[3]) / 2
    izq = [x for x, a, b in V if x < cx - 1.5 and a <= cy <= b]; der = [x for x, a, b in V if x > cx + 1.5 and a <= cy <= b]
    arr = [y for a, y, b in H if y < cy - 1.5 and a <= cx <= b]; aba = [y for a, y, b in H if y > cy + 1.5 and a <= cx <= b]
    if not (izq and der and arr and aba): return None
    c = (max(izq), max(arr), min(der), min(aba))
    an, al = c[2] - c[0], c[3] - c[1]
    return c if an < tope and al < tope and abs((c[0] + c[2]) / 2 - cx) < 2 + an * .06 and abs((c[1] + c[3]) / 2 - cy) < 2 + al * .06 else None


def letras(p):
    """Trazos pequeños de la hoja por renglón: el texto está dibujado a mano alzada y la palabra invisible queda corrida."""
    out = collections.defaultdict(list)
    for g in p.get_drawings():
        for it in g['items']:
            if it[0] != 'l': continue
            a, b = it[1], it[2]; c = (min(a.x, b.x), min(a.y, b.y), max(a.x, b.x), max(a.y, b.y))
            if c[2] - c[0] < 5.5 and c[3] - c[1] < 7.5: out[round(c[1] / 10)].append(c)
    return out


def ajusta(w, L, aire=.8):
    """Caja de la palabra tal como se ve. Si no hay un renglón claro de trazos, se deja la del texto."""
    an, al = w[2] - w[0], w[3] - w[1]
    if al > an * 1.2 or len(w[4]) < 3: return w
    T = sorted(c for k in range(round(w[1] / 10) - 1, round(w[3] / 10) + 2) for c in L.get(k, ()) if c[1] > w[1] - aire and c[3] < w[3] + aire and c[0] > w[0] - 15 and c[2] < w[2] + 50)
    G = []
    for c in T:
        if G and c[0] - G[-1][2] < 2.4: g = G[-1]; G[-1] = [g[0], min(g[1], c[1]), max(g[2], c[2]), max(g[3], c[3]), g[4] + 1]
        else: G.append([*c, 1])
    G = [g for g in G if .7 * an < g[2] - g[0] < 2 * an and g[3] - g[1] > .55 * al and g[4] >= len(w[4])]
    if not G: return ajusta(w, L, 4) if aire < 4 else w
    g = min(G, key=lambda g: abs((g[0] + g[2]) / 2 - (w[0] + w[2]) / 2))
    return (*g[:4], w[4]) if abs((g[0] + g[2]) / 2 - (w[0] + w[2]) / 2) < 28 else w


def hoja(p):
    ws = palabras(p)
    pag = linea([w for w in ws if 703 < w[0] < 778 and 552 < (w[1] + w[3]) / 2 < 567 and w[4] != 'PAGE'])
    tit = linea([w for w in ws if 270 < w[0] < 570 and 572 < (w[1] + w[3]) / 2 < 581])
    return pag, tit, ws


def tipo_hoja(pag, tit):
    t = tit.upper()
    if re.match(r'^\d+[A-Z]?$', pag): return 'circuito'
    if pag.startswith('A'): return 'libres'
    if pag.startswith('B'): return 'tablero' if re.search(r'ARMARIO|CAJITA', t) else 'mando' if re.search(r'DISPLAY|TECLADO', t) else 'maquina'
    if pag.startswith('P'): return 'plc'
    if pag.startswith('X'): return 'bornes'
    if pag.startswith('Z'): return 'lista'
    return 'otro'


def frase(t):
    t = re.sub(r'\s+', ' ', t).strip(' -')
    t = t[:1].upper() + t[1:].lower()
    return re.sub(r'\b(plc|hmi|pt100|dc|ac|cat6|pwm)\b', lambda m: m.group(0).upper(), t).replace('24v ', '24 V ')


def main(mid, imagenes):
    nombre, ref, ruta = PLANOS[mid]
    d = pymupdf.open(RAIZ / ruta)
    hojas, comps, plc, hilos = [], {}, [], collections.defaultdict(list)
    C = lambda s: comps.setdefault(s, {'p': []})
    leidas = [hoja(p) for p in d]
    for i, (pag, tit, ws) in enumerate(leidas): hojas.append({'p': i + 1, 'n': pag, 't': frase(tit), 'k': tipo_hoja(pag, tit)})
    # Lista de materiales
    for i, h in enumerate(hojas):
        if h['k'] != 'lista': continue
        ws = [w for w in leidas[i][2] if 76 < w[1] < 536]
        for s in [w for w in ws if w[0] < 96 and re.match(r'^[A-Z]{1,3}\d', w[4])]:
            f = [w for w in ws if -8.6 < (w[1] + w[3]) / 2 - (s[1] + s[3]) / 2 < 9.4]
            col = lambda a, b, lo=-20, hi=20: linea([w for w in f if a <= w[0] < b and lo < (w[1] + w[3]) / 2 - (s[1] + s[3]) / 2 < hi])
            fila = {'d': frase(col(96, 297, 1.5)), 'm': col(297, 362), 't': col(362, 592), 'c': col(592, 651), 'q': col(757, 779)}
            c = C(s[4])
            if 'd' not in c: c.update({k: v for k, v in fila.items() if v}); c['l'] = i
            elif fila['c'] or fila['t']: c.setdefault('mas', []).append({k: v for k, v in fila.items() if v})
            if col(733, 757): c['seg'] = 1
    en_lista = set(comps)
    # Entradas y salidas del PLC
    for i, h in enumerate(hojas):
        if h['k'] != 'plc': continue
        ws = [w for w in leidas[i][2] if 62 < w[1] < 535]
        cab = sorted([w for w in ws if w[4] == 'Pin' and w[0] < 300], key=lambda w: w[1])
        for k, pin in enumerate(cab):
            y0, y1 = pin[1] - 8, cab[k + 1][1] - 8 if k + 1 < len(cab) else 536
            b = [w for w in ws if y0 <= w[1] < y1]
            x = {n: next(((w[0] + w[2]) / 2 for w in b if w[4] == n and abs(w[1] - pin[1]) < 8), None) for n in ('Pin', 'Led', 'Byte', 'Bit')}
            mod = [w for w in b if w[0] < pin[0] - 8 and TAG.match(w[4]) and w[4][0] in 'AX']
            if not mod: continue
            enc = linea([w for w in b if w[0] < pin[0] - 8 and w[4] in ('INPUTS', 'OUTPUTS', 'INPUT', 'OUTPUT', 'IN', 'OUT')])
            compx = [w for w in b if w[4].startswith('Comp') and abs(w[1] - pin[1]) < 8]; denx = [w for w in b if w[4].startswith('Denom') and abs(w[1] - pin[1]) < 8]
            if not compx: continue
            for s in [w for w in b if TAG.match(w[4]) and CON_PUNTO.search(w[4]) and w[1] > pin[1] + 6 and min(c[0] for c in compx) - 14 < w[0] < max(c[2] for c in compx) + 14]:
                cy = (s[1] + s[3]) / 2; f = [w for w in b if abs((w[1] + w[3]) / 2 - cy) < 6.3]
                num = lambda n: next((w[4] for w in f if x[n] and abs((w[0] + w[2]) / 2 - x[n]) < 7 and re.match(r'^[\d.]+$', w[4])), '')
                hilo = next((w[4] for w in f if s[2] < w[0] < s[2] + 45 and HILO.match(w[4])), '')
                izq = s[2] + 48 if hilo else s[2] + 30
                den = linea([w for w in f if w[0] > (next((w2[2] for w2 in f if w2[4] == hilo), s[2])) + 4 and w[0] < 668 and 1.4 < (w[1] + w[3]) / 2 - cy < 7.5])
                e = {'c': s[4], 'mod': mod[0][4], 'pin': num('Pin'), 'led': num('Led'), 'byte': num('Byte'), 'bit': num('Bit'), 'w': hilo, 'd': frase(den), 'io': 'S' if 'OUT' in enc else 'E' if 'IN' in enc else '', 'h': i}
                plc.append(e); C(s[4])
    conectores = {h['n'].split('-')[0] for h in hojas if h['k'] == 'bornes' and h['t'].startswith('Conector')}
    # Hojas dibujadas
    for i, h in enumerate(hojas):
        ws = [w for w in leidas[i][2] if 62 < w[1] < 536]
        if h['k'] not in ('circuito', 'libres', 'tablero', 'maquina', 'mando', 'bornes'): continue
        L = letras(d[i]); aj = lambda w: ajusta(w, L)
        H, V = segmentos(d[i], 5.2) if h['k'] == 'tablero' else ((), ())
        for w in ws:
            if not TAG.match(w[4]) or not (w[4] in en_lista or CON_PUNTO.search(w[4]) and w[4][0] in 'ABEFGHKLMPQRSTUXYZ' or re.match(r'^X\d\d+$', w[4])): continue
            c = caja(w, H, V) if h['k'] == 'tablero' else None
            pos = [i] + (rect((*c, ''), 0) if c else rect(aj(w), 1.5))
            C(w[4])['p'].append(pos)
        if h['k'] == 'circuito':
            rs, bornes = redes(d[i], ws, conectores); h['w'] = []
            for r in rs:
                tags = [w for w in ws if w[4] in comps and not re.match(r'^X\d+$', w[4])]
                toca = set()
                for x, y in r['ext']:
                    m = [(max(w[0] - x, x - w[2], 0) + max(w[1] - y, y - w[3], 0), w[4], max(w[1] - y, y - w[3], 0)) for w in tags]
                    if m:
                        q = min(m)
                        if q[0] < 17 or q[0] < 27 and q[2] < 9: toca.add(q[1])   # los 3 polos de un contactor llevan la sigla a un lado
                h['w'].append({'n': r['n'], 's': [[round(s[1] - MARCO[0], 1), round(s[2] - MARCO[1], 1), round(s[3] - MARCO[0], 1), round(s[4] - MARCO[1], 1)] for s in r['g']], 'b': [list(t) for t in sorted({tuple(t) for t in r['b']})], 'r': sorted(set(r['r'])), 'c': sorted(toca), **({'k': r['k']} if r['k'] else {}), **({'x': 1} if len([n for n in r['n'] if not n.startswith('PE')]) > 1 else {})})
            nums = {o['n'] for o in hojas}
            h['r'] = [[w[4], *rect(aj(w), 2)] for w in ws if REF.match(w[4]) and REF.match(w[4]).group(1) in nums]
        for w in ws:
            if HILO.match(w[4]) and (h['k'] == 'bornes' or h['k'] == 'circuito' and min(w[2] - w[0], w[3] - w[1]) < 5.6): hilos[w[4]].append([i, *rect(aj(w), 1)])
    comps = {k: v for k, v in comps.items() if v['p'] or 'd' in v}
    for v in comps.values(): v['p'] = [list(t) for t in sorted({tuple(t) for t in v['p']})]
    datos = {'id': mid, 'nombre': nombre, 'ref': ref, 'pdf': ruta, 'ancho': round(MARCO[2] - MARCO[0], 1), 'alto': round(MARCO[3] - MARCO[1], 1), 'hojas': hojas, 'comps': dict(sorted(comps.items())), 'plc': plc, 'hilos': dict(sorted(hilos.items()))}
    sal = RAIZ / 'manuales/electrico/datos' / f'{mid}.json'
    sal.write_text(json.dumps(datos, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
    print(mid, collections.Counter(h['k'] for h in hojas), 'comps', len(comps), 'sin lista', len([c for c in comps.values() if 'd' not in c]), 'plc', len(plc), 'hilos', len(hilos), 'redes', sum(len(h.get('w', ())) for h in hojas), f'{sal.stat().st_size // 1024} KB')
    if imagenes:
        from PIL import Image
        carpeta = RAIZ / 'manuales/electrico/hojas' / mid; carpeta.mkdir(parents=True, exist_ok=True)
        for i, h in enumerate(hojas):
            if h['k'] in ('lista', 'otro'): continue
            px = d[i].get_pixmap(dpi=230, clip=pymupdf.Rect(*MARCO), colorspace=pymupdf.csGRAY)
            im = Image.open(io.BytesIO(px.tobytes('png'))).convert('L').quantize(8)
            im.convert('RGB').save(carpeta / f'{i + 1}.webp', lossless=True, quality=70, method=4)


if __name__ == '__main__': main(sys.argv[1], '--imagenes' in sys.argv)
