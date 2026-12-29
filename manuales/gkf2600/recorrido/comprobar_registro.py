"""Contrasta centros visibles del GLB contra el catálogo en su trama nativa.
Ejecutar en la carpeta del visor con NumPy, SciPy y Pillow. El error se refiere
a esta proyección calibrada. No mide tolerancias del fabricante.
"""
from pathlib import Path
import csv,json,math,struct
import numpy as np
from scipy import ndimage
from scipy.spatial import cKDTree
from PIL import Image

glb=Path('GKF2600.glb').read_bytes()
size=struct.unpack_from('<I',glb,12)[0]
doc=json.loads(glb[20:20+size])
def vertices(node):
    primitive=doc['meshes'][node['mesh']]['primitives'][0]
    acc=doc['accessors'][primitive['attributes']['POSITION']]
    view=doc['bufferViews'][acc['bufferView']]
    assert acc['componentType']==5126 and acc['type']=='VEC3' and not view.get('byteStride')
    offset=28+size+view.get('byteOffset',0)+acc.get('byteOffset',0)
    return np.frombuffer(glb,dtype='<f4',count=3*acc['count'],offset=offset).reshape(-1,3).astype(float)

def detectar(pg):
    x0,y0,x1,y1={105:(315,2120,1370,2490),155:(800,1170,3490,3000),79:(3300,1000,4050,1450),191:(540,1880,2100,2840)}[pg]
    pix=np.array(Image.open('recursos/C%d.png'%pg))[y0:y1,x0:x1]
    labels,_=ndimage.label(pix)
    centers=[]
    for y,x in ndimage.find_objects(labels):
        w=x.stop-x.start;h=y.stop-y.start
        if (pg==105 and 18<w<30 and h<10) or (pg==155 and 23<=w<=35 and 10<=h<=17):
            centers.append([x0+x.start+w/2,y0+y.start+h/2])
        # El borde inferior del taladro corta la abertura. El centro sale del ancho y del borde superior.
        elif (pg==79 and 13<=w<=17 and 5<=h<=12) or (pg==191 and 21<=w<=34 and 8<=h<=20):
            centers.append([x0+x.start+w/2,y0+y.start+w/2*math.sqrt(1/3)])
    return cKDTree(centers)

def contorno(pix,etiquetas,xy):
    """Centro del aro cuando un vástago ocupa el alojamiento de C155.
    Los trazos interiores parten la abertura, así que se usa su contorno exterior
    contra la cara blanca de la placa. Devuelve None si otra pieza tapa el aro."""
    a=np.linspace(0,2*np.pi,48,endpoint=False)
    borde=np.round(np.c_[xy[0]+27*np.cos(a),xy[1]+15.5*np.sin(a)]).astype(int)
    vecinos=etiquetas[borde[:,1],borde[:,0]];vecinos=vecinos[vecinos>0]
    if len(vecinos)<16:return None
    cara=np.bincount(vecinos).argmax()
    if np.sum(vecinos==cara)<16:return None
    x0,y0=np.round(xy).astype(int)-(40,28)
    hueco,_=ndimage.label(etiquetas[y0:y0+57,x0:x0+81]!=cara)
    k=hueco[28,40]
    if not k:return None
    y,x=ndimage.find_objects(hueco)[k-1]
    if not (38<=x.stop-x.start<=48 and 19<=y.stop-y.start<=28):return None
    return np.array([x0+(x.start+x.stop)/2,y0+(y.start+y.stop)/2])

def proyectar(pg,xyz):
    if pg==105:
        k=21.4852213;angle=11.99839495;e=.277391878
        o=np.array([50,21.24,100*math.sqrt(.75)])
        u,v=871.75,2239.83333
    elif pg in (79,191):
        k=4.29466 if pg==79 else 10.73665;angle=5.99839495;e=math.sqrt(.5)
        o=np.array([182.51,119 if pg==79 else 45.875,0])
        u,v=(3676.3,1136.3) if pg==79 else (1374.15,2361.5)
    else:
        k=10.72124;angle=6+.037922404*6/math.pi;e=.515439419/math.sqrt(1-.515439419**2)
        o=np.array([0,46,0])
        u,v=2182.26,2157.93419
    a=(2-angle)*math.pi/6
    right=np.array([-math.cos(a),0,math.sin(a)])
    toward=np.array([-math.sin(a),e,-math.cos(a)])/math.hypot(1,e)
    down=np.cross(right,toward)
    return np.array([u,v])+k*np.array([right,down])@(xyz-o)

def disco(pg):
    # Posición 5. Taladros de la cubierta en C79 y de las correderas en C191.
    for node in doc['nodes']:
        prop=node.get('extras',{})
        if 'mesh' not in node or prop.get('est')!=5:continue
        nombre=prop['label']
        if nombre not in (['Cubierta del disco dosificador'] if pg==79 else ['Correderas','Corredera de traspaso']):continue
        v=vertices(node);x=v[:,2];y=182.51-v[:,0]
        for g in range(6):
            a=g*math.pi/3;c,s=math.cos(a),math.sin(a)
            for i in range(-4,5):
                for j in (-1,1):
                    tx=5.5*i;r=62.35-2.75*j+(2.62 if pg==191 else 0)
                    # y crece hacia la torreta, igual que el grupo de traspaso.
                    cx=tx*c+r*s;cy=r*c-tx*s
                    ring=v[np.abs(np.hypot(x-cx,y-cy)-(2.35 if pg==79 else 1.5))<.002]
                    if len(ring)<18:continue
                    top=ring[ring[:,1]>ring[:,1].max()-.001]
                    punto=(top.min(axis=0)+top.max(axis=0))/2
                    # C191 dibuja abierta la corredera de traspaso, con sus taladros alineados.
                    if pg==191 and g==0:punto=punto+np.array([2.62,0,0])
                    yield [pg,nombre,'5.%d'%g,i+5,'A' if j<0 else 'B'],proyectar(pg,punto)
def obtener(pg):
    if pg in (79,191):yield from disco(pg);return
    for node in doc['nodes']:
        prop=node.get('extras',{})
        if 'mesh' not in node or prop.get('page')!='C%d'%pg:continue
        motion=prop.get('mov');z=prop['est']
        if pg==105 and prop.get('ref')!='8-104-308-177':continue
        if pg==155 and (motion not in ('upper','lower') or motion=='lower' and not 4<=z<=8):continue
        v=vertices(node)
        if len(v)<2000:continue
        a=(2-z)*math.pi/6
        q=np.array([math.cos(a),0,-math.sin(a)])
        r=np.array([-math.sin(a),0,-math.cos(a)])
        radius=100 if motion!='lower' else 107.48 if z==4 else 120.16
        for i in range(-4,5):
            for j in (-1,1):
                u=v@q-5.5*i;w=v@r-radius-j*2.75
                ring=v[np.abs(np.hypot(u,w)-(.65 if pg==105 else 1.86))<.001]
                if not len(ring):continue
                top=ring[ring[:,1]>ring[:,1].max()-.001]
                point=(top.min(axis=0)+top.max(axis=0))/2
                yield [pg,prop['label'],z,i+5,'A' if j<0 else 'B'],proyectar(pg,point)
with open('Registro_proyecciones.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f,delimiter=';',lineterminator='\n')
    w.writerow(['Página catálogo','Pieza','Posición en el modelo','Columna visual','Hilera visual','U modelo','V modelo','U plano','V plano','Distancia en píxeles','Estado'])
    minimos={105:(18,18),155:(306,300),79:(90,88),191:(108,70)}
    for pg in (105,155,79,191):
        tree=detectar(pg);errors=[];used=set();total=0
        pix=np.array(Image.open('recursos/C%d.png'%pg));etiquetas=ndimage.label(pix)[0]
        for info,xy in obtener(pg):
            total+=1;dd,index=tree.query(xy)
            row=info+list(np.round(xy,3))
            # Columna 9, hilera B: alojamiento con vástago en cada segmento superior.
            vastago=pg==155 and info[1]=='Segmento superior' and info[3:]==[9,'B']
            centro=contorno(pix,etiquetas,xy) if vastago else None
            if vastago and centro is not None and np.hypot(*(centro-xy))<=5:
                dd=float(np.hypot(*(centro-xy)));errors.append(dd)
                row+=[*centro,round(dd,3),'Centro cotejado por contorno exterior']
            elif not vastago and dd<=5 and index not in used:
                used.add(index);errors.append(dd)
                row+=[*tree.data[index],round(dd,3),'Centro cotejado']
            else:row+=['','','','Aro tapado o unido a otro trazo de la lámina']
            w.writerow(row)
        if not errors:continue
        print(pg,len(errors),'de',total,'RMSE',round(np.sqrt(np.mean(np.square(errors))),3),'máx.',round(max(errors),3))
        assert total==minimos[pg][0]
        assert len(errors)>=minimos[pg][1]
