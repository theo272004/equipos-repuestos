"""Prepara para el Plano vivo las máquinas transcritas a mano (docs/transcripcion).

Los planos Marchesini y Schmucker se leen con extraer-electrico.py. Los de Uhlmann y
Tecnomaco son escaneos o dibujos sin ese formato: la transcripción revisada es la fuente
y aquí solo se compacta y se sacan las imágenes de las hojas.

Uso: python3 scripts/hojas-electrico.py [blister3|fx30] [--imagenes]
"""
import io, json, pathlib, re, sys
import pymupdf
from PIL import Image

RAIZ = pathlib.Path(__file__).resolve().parent.parent
# giro en grados, recorte en puntos (None = página completa), ancho de la imagen y grises
MAQ = {'blister3': (90, None, 1900, 16), 'fx30': (0, (23.3, 34.3, 1168.1, 807), 2313, 16)}
SIN_FICHA = ('Sin ficha de materiales', 'Bornera indicada en los circuitos')
# Hojas que en la app van con los circuitos, y hojas de diagnóstico que se ofrecen como ayuda (página del PDF)
CIRCUITO = {'blister3': range(20, 27), 'fx30': range(9, 15)}
AYUDA = {'blister3': (95, 96, 97), 'fx30': ()}


def clase(mid, s, c, io):
    """Qué es el aparato, para elegir la revisión paso a paso. Sale de la ficha o del símbolo; si no es claro, 'otro'."""
    d = c.get('d', '')
    if mid == 'fx30':
        for r, k in ((r'K[ASE]', 'rele'), (r'QU', 'fusible'), (r'M\d', 'motor'), (r'SERV', 'variador'), (r'S[QB]\d', 'seguridad'), (r'SH', 'boton'), (r'X0$', 'sensor')):
            if re.match(r, s): return k
        return 'otro'
    x = re.sub(r'^\+\w+-', '', s).split('-')[-1][0]
    if d == 'Electroválvula': return 'valvula'
    if x == 'E' and d.startswith('Resistencia'): return 'resistencia'
    if d.startswith('Sonda') or d.startswith('Placa de calentamiento'): return 'temperatura'
    if x == 'B': return 'seguridad' if 'protección' in d else 'sensor' if 'E' in io else 'otro'
    if x == 'S': return 'seguridad' if 'emergencia' in d else 'boton' if 'E' in io else 'otro'
    if x == 'Q': return 'variador' if re.match('Controlador|Convertidor', d) else 'rele' if re.match('Contactor|Conmutación', d) else 'otro'
    if x == 'K': return 'rele' if re.match('Relé|Interconexión', d) else 'otro'
    if x == 'F': return 'fusible' if 'térmica' in d else 'proteccion' if re.match('Protección|Guardamotor|Distribución', d) else 'otro'
    if x == 'M': return 'motor' if re.search('[Mm]otor|servoaccionamiento', d) else 'otro'
    return 'otro'


def main(mid, imagenes):
    d = json.loads((RAIZ / f'docs/transcripcion/{mid}.json').read_text())
    io = {}
    for e in d['plc']: io.setdefault(e['c'], set()).add(e['io'])
    for h in d['hojas']:
        if h['p'] in CIRCUITO[mid]: h['k'] = 'circuito'
        if h['p'] in AYUDA[mid]: h['k'] = 'ayuda'
    for s, c in d['comps'].items():
        c['cl'] = clase(mid, s, c, io.get(s, ()))
        for k in [k for k, v in c.items() if k != 'p' and not v]: del c[k]
        if c.get('t') == 'MZM100': c['ayuda'] = '+994/1'  # tabla de luces y de errores del fabricante
        if 'PLUTO' in c.get('t', ''): c['ayuda'] = '+994/2'
        c.pop('fuente', None)
        if c.get('duda', '').startswith(SIN_FICHA): del c['duda']  # lo dice la propia ficha vacía
        if 'accesorios' in c: c['mas'] = c.pop('accesorios')
    for e in d['plc']:
        for k in [k for k, v in e.items() if v == '' and k not in ('c', 'w', 'led')]: del e[k]
    if mid == 'fx30':  # U, V y W se repiten en cada motor y no son el mismo cable
        fase = lambda n, h: f'{n} (hoja {h})' if n in 'UVW' else n
        for h in d['hojas']:
            for w in h.get('w') or []: w['n'] = [fase(n, h['n']) for n in w['n']]
        hilos = {}
        for n, L in d['hilos'].items():
            for p in L: hilos.setdefault(fase(n, d['hojas'][p[0]]['n']), []).append(p)
        d['hilos'] = hilos
    if mid == 'blister3':  # el número de borne solo es único dentro de su regleta: X1.2a 021.21 → «X1.2:021.21»
        for h in d['hojas']:
            for w in h.get('w') or []: w['b'] = [[re.sub(r'(?<=\d)[a-d]$', '', r), n] for r, n in w['b']]; w['n'] = list(dict.fromkeys(f'{r}:{n}' for r, n in w['b'])) or w['n']
    sal = RAIZ / f'manuales/electrico/datos/{mid}.json'
    sal.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')))
    print(mid, len(d['hojas']), 'hojas', len(d['comps']), 'siglas', sal.stat().st_size // 1024, 'KB')
    if not imagenes: return
    giro, rec, ancho, tonos = MAQ[mid]
    dest = RAIZ / f'manuales/electrico/hojas/{mid}'; dest.mkdir(parents=True, exist_ok=True)
    pdf = pymupdf.open(RAIZ / d['pdf']); total = 0
    for h in d['hojas']:
        if h['k'] == 'lista' and mid == 'blister3' or not h['n']: continue  # índices: la app no los muestra
        p = pdf[h['p'] - 1]; p.set_rotation((p.rotation + giro) % 360)
        z = ancho / (rec[2] - rec[0] if rec else p.rect.width)
        px = p.get_pixmap(matrix=pymupdf.Matrix(z, z), clip=pymupdf.Rect(rec) if rec else None, colorspace='gray')
        im = Image.open(io.BytesIO(px.tobytes('png')))
        im = im.point(lambda v: 255 if v > 225 else v).quantize(tonos).convert('L')
        f = dest / f"{h['p']}.webp"; im.save(f, 'WEBP', quality=45, method=6); total += f.stat().st_size
    print('imágenes', total // 1024, 'KB')


if __name__ == '__main__':
    ids = [a for a in sys.argv[1:] if a in MAQ] or list(MAQ)
    for m in ids: main(m, '--imagenes' in sys.argv)
