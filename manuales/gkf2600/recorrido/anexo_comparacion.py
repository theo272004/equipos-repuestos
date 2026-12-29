"""Añade las vistas de cierre y expulsión a un informe previo.
Uso: python anexo_comparacion.py informe_anterior carpeta_capturas informe_final
Las capturas modelo-{9,10,11}.png se obtienen del visor en las estaciones indicadas.
"""
import sys
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops
from pypdf import PdfReader, PdfWriter
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader, simpleSplit
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

for style in ('Regular','Bold'):
    font = f'/usr/share/fonts/truetype/liberation/LiberationSans-{style}.ttf'
    pdfmetrics.registerFont(TTFont(style,font))
source_crops = {
    'C107':(.16,.02,.62,.98),'C109':(.035,.07,.91,.88),
    'C113':(.17,.04,.59,.95),'C115':(.02,.12,.97,.85),
    'C117':(.20,.17,.53,.82),'C159':(.61,.12,.87,.67),
}
original, shots, output = map(Path, sys.argv[1:])
items = [
    (9, 'Cierre y detección', ['C107','C109'],
     'La placa, el soporte y el cabezal proceden del catálogo de esta máquina. El perfil de los empujadores se tomó de C111, que corresponde a un modelo anterior.',
     'Comprobar la cara oculta del poste, la unión en Y del conducto, la manguera y las carreras de cierre.'),
    (10, 'Expulsión básica y variante individual', ['C113','C115'],
     'Cada estación tiene nueve árboles. En el montaje reconstruido, la placa guía queda por debajo del segmento inferior. La cota provisional de la cara alta es 30,9 unidades del modelo.',
     'El modelo separa la variante individual de la expulsión básica. Verificar en planta la altura mesa–torreta, los casquillos y la dotación de cilindros, sensores y muelles.'),
    (11, 'Una canaleta para las dos líneas', ['C117','C159'],
     'Las dos hileras confluyen en una canaleta en V. El borde trasero forma dos alas, una frente a cada estación. El desvío curvo tiene un canal por cápsula y la guía baja en rampa.',
     'El radio del desvío se leyó del corte de la página 81 y depende del formato. Los espesores y las alturas interiores de la canaleta requieren una vista acotada o medición.'),
]
root = 'https://theo272004.github.io/equipos-repuestos/manuales/gkf2600/recorrido/'
buffer = BytesIO()
pdf = canvas.Canvas(buffer, pagesize=(1000, 704))
ink = HexColor('#242825')
accent = HexColor('#824611')

def print_at(x,y,content,size=12,bold=False,color=ink):
    pdf.setFont('Bold' if bold else 'Regular',size)
    pdf.setFillColor(color)
    pdf.drawString(x,704-y,content)

def photo(filename,x,y,w,h,trim=False):
    with Image.open(filename) as source:
        img=source.convert('RGB')
    if filename.stem in source_crops:
        l,t,r,b=source_crops[filename.stem]
        img=img.crop((int(l*img.width),int(t*img.height),int(r*img.width),int(b*img.height)))
    if trim:
        img=img.crop((12,52,img.width-12,img.height-54))
        bounds=ImageChops.difference(img,Image.new('RGB',img.size,'white')).getbbox()
        if bounds:
            img=img.crop(bounds)
    img.thumbnail((1400,1400))
    scale=min(w/img.width,h/img.height)
    pdf.drawImage(ImageReader(img),x+(w-img.width*scale)/2,704-y-(h+img.height*scale)/2,
                  img.width*scale,img.height*scale)

for index,(station,title,pages,description,pending) in enumerate(items,1):
    print_at(35,32,'BOSCH   /   GKF 2600',13,True)
    print_at(704,32,f'ANEXO DE GEOMETRÍA     /     {index} DE {len(items)}',12,True,accent)
    pdf.setStrokeColor(HexColor('#d5d3ca'))
    pdf.line(35,654,965,654)
    print_at(35,92,title,28,True)
    print_at(35,128,'Modelo 3D actual    /    Posición '+str(station),14,True)
    photo(shots/f'modelo-{station}.png',35,142,530,353,True)
    for j,page in enumerate(pages):
        y=134+j*181
        print_at(600,y,'Catálogo Bosch    /    PDF '+page[1:],13,True,accent)
        photo(Path('recursos')/(page+'.png'),600,y+9,365,159)
        pdf.linkURL(root+'recursos/'+page+'.png',(600,704-y-168,965,704-y+12))
    y=527
    for block in (description,pending):
        for line in simpleSplit(block,'Regular',14,910):
            print_at(38,y,line,14)
            y+=19
        y+=11
    pdf.line(35,60,965,60)
    print_at(35,673,'Abrir estación en el visor',12,True,accent)
    pdf.linkURL(root+'#'+str(station),(32,20,196,49))
    print_at(638,673,'Comparación en paralelo · Geometría pendiente de verificar',11)
    pdf.showPage()
pdf.save()
writer=PdfWriter()
writer.append(original)
writer.append(PdfReader(buffer),outline_item='Anexo · Cierre y expulsión')
with output.open('wb') as stream:
    writer.write(stream)
