#!/usr/bin/env python3
"""Arma los datos y las láminas del buscador de repuestos (manuales/repuestos/).

Parte de docs/transcripcion/repuestos-{integra320,stickpack}.json (código y posición de cada rótulo)
y del PDF del catálogo. Para cada rótulo busca en el dibujo vectorial la línea de llamada y guarda
hasta dónde llega: ahí está la pieza. Si no la encuentra, el rótulo queda sin línea; no se adivina.

Uso:  python3 scripts/despiece-repuestos.py [integra320|stickpack]     (pymupdf, pillow, numpy, scipy)
"""
import collections, json, math, os, re, sys
from multiprocessing import Pool
import numpy as np
import pymupdf
from PIL import Image

SAL = 'manuales/repuestos'
H = math.hypot
CAT = {'integra320': 'manuales/integra320/Integra320-calibrado-y-regulaciones.pdf',
       'stickpack': 'manuales/stickpack/StickPack-S3240005-calibrado-regulaciones.pdf'}
# Nombre de los grupos, tomado de los títulos en español del manual de Calibrado.
# Tercer dato: el código con el que sale allí, cuando es otra versión del mismo grupo.
NOMBRES = {
    'integra320': {
        'M4M18200910': ['Tambor cicloide y expulsor de blísteres'], 'M4M25100940': ['Desenrollado de la película de formado', 'M4M25100930'],
        'M4M25200550': ['Reenvío de la película de formado', 'M4M25200540'], 'M4M30101640': ['Estación de precalentamiento'],
        'M4M35101810': ['Estación de formado'], 'M4M50102820': ['Rodillo enrasador'], 'M4M60101840': ['Estación de sellado'],
        'M4M62101220': ['Transporte con embrague'], 'M4M65100380': ['Codificado y troquel'], 'M4A15401010': ['Pre-punción'],
        'M4A22300630': ['Empalme de la película de formado'], 'M4A22300720': ['Empalme de la película de tapa'],
        'M4A25402830': ['Rodillos de desvío de la película', 'M4A25402820'], 'M4A52302040': ['Cámara de visión', 'M4A52302020'],
        'M4A55102620': ['Rodillos de desvío de la película'], 'M4A65400160': ['Caja de perforación'], 'M4G06204E10': ['Taza vibratoria'],
        'M4G12107720': ['Alimentación de comprimidos'], 'M4G18104820': ['Escobillas giratorias'], 'M4G75102320': ['Banda de salida'],
    },
    'stickpack': {
        'S3M12200610': ['Tornillo de bolas'], 'S3A19100330': ['Arrastre por orugas'], 'S3A19101410': ['Grupo con correa'],
        'S3A26101910': ['Corte de la película'], 'S3A92100310': ['Aplastasobres'], 'S3A92300310': ['Enfriamiento del stick'],
        'S3A92301220': ['Cabezales de silicona'], 'S3A92400910': ['Sensores de presencia del stick'], 'S3A95100310': ['PC de la máquina y juntas'],
    },
}
# Piezas de uso común que la lista de recambios recomendados de la MS235 sí nombra (página del PDF).
MS235 = {'C85997005019': ['Kit de junta KG5.019 Varvel', 1], 'V703008030': ['Pasador cilíndrico 8 × 30', 2],
         'E332870001': ['Soporte de contactos 3SU1550-0AA10-0AA0 Siemens', 5], 'E332970011': ['Contacto 1NC 3SU1400-1AA10-1CA0 Siemens', 5],
         'E332970021': ['Contacto 1NA 3SU1400-1AA10-1BA0 Siemens', 5], 'P258E05006': ['Electroválvula 5/2 SY5120-5Y0-C6F-Q 24 V SMC', 5]}
OTRAS = {'MS235': 'manuales/ms235/MS235-5-Piezas-de-Recambio-S4220003-ITA-SPA.pdf', 'ML642': 'manuales/ml642/ML642-piezas-de-recambio-M6210005.pdf'}


def dist(r, x, y):
    return H(max(r[0] - x, x - r[2], 0), max(r[1] - y, y - r[3], 0))


def imagen(pg, dpi):
    q = pg.get_pixmap(dpi=dpi)
    return Image.frombytes('RGB', (q.width, q.height), q.samples)


def lineas(pg):
    """Trazos rectos o quebrados que pueden ser una línea de llamada, y la prueba de punta libre."""
    segs, ext = [], collections.defaultdict(list)
    for n, g in enumerate(pg.get_drawings()):
        ch, C = [], []
        for i in g['items']:
            if i[0] not in 'lc':
                ch = []
                continue
            p, q = i[1], i[-1]
            if i[0] == 'c':
                C.append([(p.x, p.y), (q.x, q.y)])
                ch = []
                continue
            if H(p.x - q.x, p.y - q.y) < .05:
                continue
            if ch and H(ch[-1][0] - p.x, ch[-1][1] - p.y) < .05:
                ch.append((q.x, q.y))
            else:
                ch = [(p.x, p.y), (q.x, q.y)]
                C.append(ch)
        for k, c in enumerate(C):
            for e in (c[0], c[-1]):
                ext[int(e[0] // 4), int(e[1] // 4)].append((*e, n, k))
            if g['type'] != 'f' and 2 <= len(c) <= 4 and H(c[0][0] - c[-1][0], c[0][1] - c[-1][1]) >= 12:
                segs.append((c, n, k))

    def libre(x, y, n, k):
        for u in (-1, 0, 1):
            for v in (-1, 0, 1):
                for e in ext.get((int(x // 4) + u, int(y // 4) + v), ()):
                    if (e[2], e[3]) != (n, k) and H(e[0] - x, e[1] - y) < .7:
                        return False
        return True
    return segs, libre


def lamina(a):
    m, l, pdf = a
    pg = pymupdf.open(pdf)[l['p'] - 1]
    im = imagen(pg, 160)
    z = 160 / 72
    osc = np.array(im.convert('L')) < 130
    W, R = pg.get_text('words'), []
    for p in l['piezas']:
        x, y = p['x'], p['y']
        w = [w for w in W if p['c'] in w[4] and abs((w[0] + w[2]) / 2 - x) < 14 and abs((w[1] + w[3]) / 2 - y) < 14]
        if w:
            R.append(list(min(w, key=lambda w: H((w[0] + w[2]) / 2 - x, (w[1] + w[3]) / 2 - y))[:4]))
            continue
        ind = 'ndice' in l['t']
        n = len(p['c']) * (7 if ind else 5.1) / 2
        tinta = lambda r: osc[int(max(0, r[1]) * z):int(r[3] * z), int(max(0, r[0]) * z):int(r[2] * z)].mean()
        ho, ve = [x - n, y - 5, x + n, y + 5], [x - 5, y - n, x + 5, y + n]
        R.append(ve if not ind and tinta(ve) > tinta(ho) else ho)
    segs, libre = lineas(pg)
    F, us = [None] * len(R), set()
    for estricto in (True, False):  # en la segunda vuelta la punta puede tocar otro trazo si está pegada al rótulo
        K = []
        for s, (c0, n, k) in enumerate(segs):
            if s in us or not R:
                continue
            for c in (c0, c0[::-1]):
                (x, y), (X, Y) = c[0], c[-1]
                E = [dist(r, x, y) for r in R]
                i = min(range(len(R)), key=E.__getitem__)
                if F[i] or E[i] > (32 if estricto else 11) or dist(R[i], X, Y) < E[i] + 8:
                    continue
                if min(dist(r, X, Y) for r in R) < 2 and E[i] > 2 or estricto and not libre(x, y, n, k):
                    continue
                x1, y1 = c[1]
                L, t = H(x1 - x, y1 - y), E[i] + 4  # prolongada hacia atrás debe pasar por el rótulo
                if E[i] > (7 if estricto else 0) and dist(R[i], x - (x1 - x) / L * t, y - (y1 - y) / L * t) > (9 if estricto else 3):
                    continue
                K.append((E[i] + (0 if len(c) == 2 else 1), i, s, c[::-1]))
        for e, i, s, c in sorted(K):
            if not F[i] and s not in us:
                F[i] = c
                us.add(s)
    for _ in range(12):  # rótulos apilados: una sola línea para todos
        for i, r in enumerate(R):
            for j, q in enumerate(R):
                if not F[i] and F[j] and i != j and r[2] - r[0] > r[3] - r[1] and abs(r[0] - q[0]) < 9 and min(abs(r[1] - q[3]), abs(q[1] - r[3])) < 4.5:
                    F[i] = F[j]
    an, al = pg.rect.width, pg.rect.height
    # Muchas láminas vienen acostadas: se giran a la derecha para que los códigos se lean derechos.
    gira = 'ndice' not in l['t'] and sum(r[3] - r[1] > r[2] - r[0] for r in R) * 2 > len(R)
    if 'ndice' not in l['t']:
        g = im.convert('L')
        zona = mini(m, l['p'], g, R, F, z, gira, l['prim'])
        if gira:
            g = g.transpose(Image.ROTATE_270)
        g.quantize(8).convert('RGB').save(f"{SAL}/hojas/{m}/{l['p']}.webp", lossless=True, method=6)
    if gira:
        R = [[al - r[3], r[0], al - r[1], r[2]] for r in R]
        F = [f and [(al - y, x) for x, y in f] for f in F]
        zona = [al - zona[3], zona[0], al - zona[1], zona[2]]
        an, al = al, an
    u = lambda v: round(float(v), 1)
    return [l['p'], l['conjunto'], l['hoja'], u(an), u(al),
            [[p['c'], *map(u, r), *(u(v) for q in (f or []) for v in q)] for p, r, f in zip(l['piezas'], R, F)], [] if 'ndice' in l['t'] else [round(v) for v in zona]]


def mini(m, p, g, R, F, z, gira, guarda):
    """Miniatura del dibujo, sin códigos, líneas de llamada, marco ni cajetín. Devuelve lo que ocupa el dibujo, en puntos."""
    from PIL import ImageDraw
    from scipy import ndimage
    g = g.copy()
    lapiz = ImageDraw.Draw(g)
    for f in F:
        if f:
            lapiz.line([(x * z, y * z) for x, y in f], fill=255, width=4)
    a = np.array(g)
    for r in R:
        a[max(0, int(r[1] * z) - 2):int(r[3] * z) + 3, max(0, int(r[0] * z) - 2):int(r[2] * z) + 3] = 255
    osc = a < 130
    h, w = osc.shape
    col, fil = np.where(osc.mean(0) > .6)[0], np.where(osc.mean(1) > .6)[0]
    x0, x1 = max([c for c in col if c < w * .2], default=int(w * .09)) + 12, min([c for c in col if c > w * .8], default=int(w * .93)) - 12
    y0, y1 = max([f for f in fil if f < h * .2], default=int(h * .05)) + 12, min([f for f in fil if f > h * .7], default=int(h * .86)) - 12
    a = a[y0:y1, x0:x1]
    # El encuadre lo mandan las piezas grandes; un tornillo suelto no encoge todo lo demás
    Z, _ = ndimage.label(ndimage.binary_dilation(a < 225, iterations=2))
    C = [(max(s[0].stop - s[0].start, s[1].stop - s[1].start), s) for s in ndimage.find_objects(Z)]
    if C:
        tope = max(c[0] for c in C)
        C = [s for t, s in C if t >= min(60, tope * .35)]
        u0, u1 = max(0, min(s[0].start for s in C) - 6), max(s[0].stop for s in C) + 6
        v0, v1 = max(0, min(s[1].start for s in C) - 6), max(s[1].stop for s in C) + 6
        a = a[u0:u1, v0:v1]
        x0, y0 = x0 + v0, y0 + u0
    zona = [x0 / z, y0 / z, (x0 + a.shape[1]) / z, (y0 + a.shape[0]) / z]
    if not guarda:
        return zona
    a = Image.fromarray(a)
    if gira:
        a = a.transpose(Image.ROTATE_270)
    a.thumbnail((280, 210), Image.LANCZOS)
    a = a.point(lambda v: max(0, int(255 - (255 - v) * 2.3)))  # el trazo fino se aclara al reducir
    a.save(f'{SAL}/mini/{m}/{p}.webp', quality=45, method=6)
    return zona


def puntos_azules(im, z):
    from scipy import ndimage
    a = np.array(im).astype(int)
    b = (a[..., 2] > 180) & (a[..., 0] < 60) & (a[..., 1] < 60)
    L, n = ndimage.label(b)
    s = ndimage.sum(b, L, range(1, n + 1))
    return [(x / z, y / z) for (y, x), k in zip(ndimage.center_of_mass(b, L, range(1, n + 1)), s) if k > 60]


def portada(m, pdf, hojas):
    """La máquina sola: donde una vista general tiene línea de llamada se toma el dibujo de la otra."""
    z = 4
    G = {p: pdf[p - 1].get_pixmap(matrix=pymupdf.Matrix(z, z)) for p in ((18, 19, 20) if m == 'integra320' else (19, 20))}
    G = {p: Image.frombytes('RGB', (q.width, q.height), q.samples) for p, q in G.items()}
    P = collections.OrderedDict()
    if m == 'integra320':
        az = {p: puntos_azules(G[p], z) for p in G}
        # Punto al que llega cada pila de rótulos, leído en las páginas 18 a 20; se ajusta al punto azul más cercano.
        lee = {18: {(137, 462): 'M4M25200550', (192, 460): 'M4M30101640 M4M35101810', (221, 461): 'M4M25100940', (242, 458): 'M4M11106140', (290, 456): 'M4M96101420 M4M95101430',
                    (295, 474): 'M4M92100920 M4M90101710', (317, 485): 'M4M18200910', (177, 520): 'M4M50102820', (266, 519): 'M4M60101840', (300, 521): 'M4M62101220', (332, 519): 'M4M65100380'},
               19: {(145, 445): 'M4A22300630 4A60303220', (218, 444): 'M4A15401010 M4A15401310 M4A15202810', (226, 443): 'M4A20200310', (255, 495): 'M4A52302040', (324, 458): 'M4A60800610',
                    (369, 454): 'M4A92101520', (152, 487): 'M4A60202410', (210, 500): 'M4A90101130', (257, 513): 'M3A95105210', (275, 498): 'M4A55102620', (296, 492): 'M4A25402830 M4A22300720', (360, 484): 'M4A65400160 M4A65400510'},
               20: {(124, 478): 'M4G06204E10', (376, 475): 'M4G75203020', (126, 478): 'M4G06204E10', (124, 499): 'M4G06209D10 M4G12107720 M4G18104820', (439, 499): 'M4G75102320'}}
        for h in hojas:
            if h[0] not in lee:
                continue
            for q in h[5]:
                for (x, y), cs in lee[h[0]].items():
                    if q[0] in cs.split():
                        X, Y = min(az[h[0]], key=lambda a: H(a[0] - x, a[1] - y))
                        assert H(X - x, Y - y) < 4
                        q[5:] = [round(X, 1), round(Y, 1), round((q[1] + q[3]) / 2, 1), round(q[4] + 3 if q[2] < 400 else q[2] - 3, 1)]
        base, otra = 19, 20
    else:
        base, otra = 20, 19
    # Alinear la otra vista con la base
    from scipy import ndimage
    A, B = (np.array(G[p].convert('L')).astype(float) for p in (base, otra))
    h, w = min(A.shape[0], B.shape[0]), min(A.shape[1], B.shape[1])
    fa, fb = np.fft.rfft2(255 - A[:h, :w]), np.fft.rfft2(255 - B[:h, :w])
    c = np.fft.irfft2(fa * np.conj(fb), s=(h, w))
    dy, dx = np.unravel_index(c.argmax(), c.shape)
    dy, dx = dy - h if dy > h / 2 else dy, dx - w if dx > w / 2 else dx
    B = np.roll(B, (dy, dx), (0, 1))
    def azul(p, n):
        a = np.array(G[p]).astype(int)
        return ndimage.binary_dilation((a[..., 2] - a[..., 0] > 40) & (a[..., 2] > 90), iterations=n)[:h, :w]
    if m == 'integra320':
        na, nb = azul(base, 9), np.roll(azul(otra, 9), (dy, dx), (0, 1))
        M = np.where(na, np.where(nb, np.maximum(A[:h, :w], B[:h, :w]), B[:h, :w]), A[:h, :w])
    else:  # las dos vistas no calzan punto a punto: solo se borran las líneas finas y los rótulos
        M = np.where(azul(base, 2), 255, A[:h, :w])
        for q in next(j for j in hojas if j[0] == base)[5]:
            M[int((q[2] - 2) * z):int((q[4] + 2) * z), int((q[1] - 4) * z):int((q[3] + 4) * z)] = 255
    # En la zona de la máquina solo; lo demás son rótulos
    caja = (118, 424, 512, 522) if m == 'integra320' else (100, 262, 541, 566)
    X0, Y0, X1, Y1 = caja
    im = Image.fromarray(M.astype('uint8')).crop([v * z for v in caja])
    im = im.resize((1400, round(1400 * im.height / im.width)), Image.LANCZOS)
    im.save(f'{SAL}/hojas/{m}/maquina.webp', quality=62, method=6)
    tr = {base: (1, 0, 0), otra: (1, dx / z, dy / z)}
    if m == 'integra320':  # la página 18 está a otra escala: se ajusta con dos bordes de la máquina
        a = np.array(G[18].convert('L')) < 110
        b = A < 110
        cols = lambda u: np.where(u[int(430 * z):int(530 * z), :].sum(0) > 30 * z)[0]
        ca, cb = cols(a), cols(b)
        k = (cb[-1] - cb[0]) / (ca[-1] - ca[0])
        fil = lambda u, q0, q1: np.where(u[:, q0:q1].sum(1) > (q1 - q0) * .2)[0]
        ya, yb = fil(a, ca[0], ca[-1]), fil(b, cb[0], cb[-1])
        ya, yb = ya[ya > 400 * z], yb[yb > 400 * z]
        tr[18] = (k, (cb[0] - ca[0] * k) / z, (yb[0] - ya[0] * k) / z)
        print('página 18: escala %.3f, filas %.1f→%.1f y %.1f→%.1f' % (k, ya[0] / z, yb[0] / z, ya[-1] / z, yb[-1] / z))
    for hj in hojas:
        if hj[0] not in tr:
            continue
        k, tx, ty = tr[hj[0]]
        for q in hj[5]:
            if len(q) > 5:
                x, y = (q[5] * k + tx - X0) / (X1 - X0), (q[6] * k + ty - Y0) / (Y1 - Y0)
                clave = next((t for t in P if H((t[0] - x) * (X1 - X0), (t[1] - y) * (Y1 - Y0)) < 1.5), (round(x, 4), round(y, 4)))
                if q[0] not in P.setdefault(clave, []):
                    P[clave].append(q[0])
    return {'ancho': im.width, 'alto': im.height, 'puntos': [[*k, v] for k, v in P.items()]}


def pasos(m, G):
    """Procedimientos del manual de Calibrado para cada grupo del catálogo: [página, título]."""
    pdf, alias = pymupdf.open(CAT[m]), {v[1]: k for k, v in NOMBRES[m].items() if len(v) > 1}
    S, top, es = {}, None, False
    for n, t, p in pdf.get_toc():
        if n == 1:
            es = t.strip().upper() == 'ES'
        x = re.match(r'([A-Z0-9]{9,12})-\d', t)
        if x:
            top = alias.get(x[1], x[1])
        elif n <= 2:
            top = None
        elif es and top in G and not t.strip().startswith('('):
            t = re.sub(r'\s+', ' ', t).strip().capitalize().replace('Verification correa', 'Verificación de la correa')
            L = S.setdefault(top, [])
            if (p, t) not in [tuple(v) for v in L]:
                L.append([p, t])
    os.makedirs(f'{SAL}/pasos/{m}', exist_ok=True)
    for p in sorted({v[0] for L in S.values() for v in L}):
        f = f'{SAL}/pasos/{m}/{p}.webp'
        if not os.path.exists(f):
            imagen(pdf[p - 1], 130).save(f, quality=50, method=6)
    return S


def main(m):
    d, ya = json.load(open(f'docs/transcripcion/repuestos-{m}.json')), set()
    for l in d['laminas']:
        l['prim'] = l['conjunto'] not in ya and 'ndice' not in l['t']
        ya.add(l['conjunto'])
    for c in ('hojas', 'mini'):
        os.makedirs(f'{SAL}/{c}/{m}', exist_ok=True)
    os.makedirs(f'{SAL}/datos', exist_ok=True)
    with Pool(4) as P:
        hojas = P.map(lamina, [(m, l, d['pdf']) for l in d['laminas']], chunksize=6)
    port = portada(m, pymupdf.open(d['pdf']), hojas)
    hojas = [h for h in hojas if os.path.exists(f'{SAL}/hojas/{m}/{h[0]}.webp')]  # las vistas generales ya están en la portada
    G = {c for p in port['puntos'] for c in p[2]}
    usados = {q[0] for h in hojas for q in h[5]} | G
    alm = {}
    for a in json.load(open('assets/data/maestro-almacen.json'))['items']:
        for c in set(re.findall(r'[A-Z0-9]{6,}', a[1].upper())) & usados:
            alm.setdefault(c, []).append([a[0], a[1]])
    otras = {}
    for n, f in OTRAS.items():
        for pg in pymupdf.open(f):
            for c in set(re.findall(r'[A-Z0-9]{7,12}', pg.get_text())) & usados:
                otras.setdefault(c, {}).setdefault(n, []).append(pg.number + 1)
    o = 'stickpack' if m == 'integra320' else 'integra320'
    for l in json.load(open(f'docs/transcripcion/repuestos-{o}.json'))['laminas']:
        for c in {p['c'] for p in l['piezas']} & usados:
            otras.setdefault(c, {}).setdefault(o, []).append(l['p'])
    sal = {'id': m, 'pdf': d['pdf'], 'portada': port, 'hojas': hojas, 'grupos': {k: v for k, v in NOMBRES[m].items()}, 'pasos': pasos(m, G),
           'almacen': alm, 'nombres': {k: v for k, v in MS235.items() if k in usados}, 'otras': otras}
    json.dump(sal, open(f'{SAL}/datos/{m}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    tot = sum(len(h[5]) for h in hojas)
    print(m, len(hojas), 'láminas;', tot, 'rótulos;', sum(len(q) > 5 for h in hojas for q in h[5]), 'con línea; sin línea en', [(h[0], n) for h in hojas if (n := sum(len(q) == 5 for q in h[5]))],
          '; grupos', len(G), '; almacén', len(alm), '; otras', len(otras), '; pasos', sum(map(len, sal['pasos'].values())))


if __name__ == '__main__':
    for m in sys.argv[1:] or CAT:
        main(m)
