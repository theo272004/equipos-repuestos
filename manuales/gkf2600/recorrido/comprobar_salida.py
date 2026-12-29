"""Comprueba las envolventes de la expulsión en el corte y en el GLB.
Ejecutar con Python, NumPy y Node desde manuales/gkf2600/recorrido.
Los umbrales son de discretización gráfica, en las unidades del archivo.
"""
import json
import math
import struct
import subprocess
from pathlib import Path

import numpy as np

motion=Path('contacto_salida.js').read_text()

def solve(formula,count):
    code=f'console.log(JSON.stringify(Array.from({{length:{count}}},(_,i)=>{{const t=i/{count-1};return {formula}}})))'
    return json.loads(subprocess.check_output(['node','-e',motion+'\n'+code]))

def check_section():
    for t,pose in zip(np.linspace(0,1,1001),solve('poseCorteSalida(t)',1001)):
        x,y,angle,tip=map(pose.get,('x','y','angulo','punta'))
        assert t<=.43 or y<=pose['apoyo']+1e-8, ('canaleta',t)
        assert not .16<=t<=.43 or abs(y+89-tip)<1e-8, ('empuje',t)
        for z,r in [(60,29),(-45,36)]:
            cx,cy=x-z*math.sin(angle),y+z*math.cos(angle)
            gap=math.hypot(max(abs(cx)-9.5,0),max(tip-cy,0))
            assert gap>=r-1e-8, ('expulsor',t)
            for left,right,top,bottom in [(-135,-38,171,273),(38,135,171,273),
                                          (-135,-30,284,471),(30,135,284,471)]:
                gap=math.hypot(max(left-cx,cx-right,0),max(top-cy,cy-bottom,0))
                assert gap>=r-1e-8, ('segmento',t)
    print('Corte: 1001 poses, contacto de empuje y holgura en segmento y canaleta')

def station_axis(n):
    a=(2-n)*math.pi/6
    return np.array([-math.sin(a),0,-math.cos(a)])

def triangles_of_exit():
    data=Path('GKF2600.glb').read_bytes()
    size=struct.unpack_from('<I',data,12)[0]
    glb=json.loads(data[20:20+size])
    binary=size+28
    def accessor(i):
        a=glb['accessors'][i]
        v=glb['bufferViews'][a['bufferView']]
        dtype={5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']]
        components=3 if a['type']=='VEC3' else 1
        return np.frombuffer(data,dtype,count=a['count']*components,
                             offset=binary+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(-1,components)
    for n in glb['nodes']:
        u=n.get('extras',{})
        if 'mesh' not in n or u.get('est') not in (10,11):
            continue
        move=u.get('mov','')
        label=u['label']
        if move not in ('upper','lower','salidaComun') and not any(
            name in label for name in ('de cápsulas','de expulsión')):
            continue
        if move in ('lift','opcional'):
            continue
        # Blender exporta las mallas del conjunto en el mismo sistema de la torreta.
        assert not any(key in n for key in ('matrix','translation','rotation','scale')),label
        for p in glb['meshes'][n['mesh']]['primitives']:
            mesh=accessor(p['attributes']['POSITION'])[accessor(p['indices']).reshape(-1,3)].astype(float)
            yield u['est'],label,move,mesh

def distance_to_faces(point,faces):
    a,b,c=faces.transpose(1,0,2)
    normal=np.cross(b-a,c-a)
    area=np.linalg.norm(normal,axis=1)
    normal/=np.maximum(area[:,None],1e-12)
    plane=np.sum((point-a)*normal,axis=1)
    projection=point-normal*plane[:,None]
    in_face=area>1e-10
    distance=np.full(len(faces),np.inf)
    for start,end in ((a,b),(b,c),(c,a)):
        edge=end-start
        in_face&=np.sum(np.cross(edge,projection-start)*normal,axis=1)>=-1e-10
        along=np.clip(np.sum((point-start)*edge,axis=1)/np.maximum(np.sum(edge*edge,axis=1),1e-18),0,1)
        distance=np.minimum(distance,np.linalg.norm(point-start-edge*along[:,None],axis=1))
    distance[in_face]=np.abs(plane[in_face])
    return distance

def check_model():
    meshes=list(triangles_of_exit())
    out=station_axis(10.5)
    right=-np.cross(out,[0,1,0])
    spheres=[(k,1.56) for k in np.linspace(-5.25,.33,13)]
    spheres += [(k,1.78) for k in np.linspace(-.33,2.56,7)]
    for station,radius in ((10,102.75),(11,97.25)):
        seat=station_axis(station)*radius
        slices=[(name,faces) for e,name,move,faces in meshes if e==station or move=='salidaComun']
        faces=np.concatenate([part for _,part in slices])
        labels=np.repeat([name for name,_ in slices],[len(part) for _,part in slices])
        low,high=faces.min(1),faces.max(1)
        poses=solve(f'superficiesSalidaModelo(t*0.96,{seat@right},{seat@out})',241)
        for t,pose in zip(np.linspace(0,.96,241),poses):
            pos=out*pose['oral']+right*pose['lateral']+[0,pose['y'],0]
            axis=out*math.sin(pose['angle'])+[0,math.cos(pose['angle']),0]
            if t>=.66:
                assert abs(pose['y']-pose['onFloor'])<1e-8
            for z,r in spheres:
                point=pos+z*axis
                nearby=np.flatnonzero(np.all((low<=point+r)&(high>=point-r),axis=1))
                if not len(nearby):
                    continue
                gaps=distance_to_faces(point,faces[nearby])
                closest=np.argmin(gaps)
                assert gaps[closest]>=r-.06, (station,round(t,3),labels[nearby[closest]],r-gaps[closest])
        print(f'GLB, posición {station}: 241 poses sin cruces detectados con las piezas de salida')

if __name__=='__main__':
    check_section()
    check_model()
