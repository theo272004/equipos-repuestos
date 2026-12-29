"""Comprueba las envolventes de la expulsión en el corte.
El modelo 3D se comprueba con comprobar_lote.py.
Ejecutar con Python, NumPy y Node desde manuales/gkf2600/recorrido.
Los umbrales son de discretización gráfica, en las unidades del archivo.
"""
import json
import math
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

if __name__=='__main__':
    check_section()
