"""Mide qué parte de los trazos coincide entre el modelo y la lámina.
Uso: python cobertura_registro.py [carpeta de capturas_registro.py].
Cuenta píxeles de línea a cuatro píxeles o menos del trazo contrario. La lámina
incluye llamadas, guías y piezas sueltas que el modelo no representa, así que no
puede llegar al 100 %. No mide cotas ni tolerancias.
"""
import os,sys
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt as edt
folder=Path(sys.argv[1] if len(sys.argv)>1 else os.getenv('GKF_CAPTURAS','/tmp/bosch-registro'))
linea=lambda code,n:np.array(Image.open(folder/f'{code}_{n}.png').convert('L'))<150
for code in ('M66','C155','C105','E105','M105','M103','G92','B94','B96','D191','T79','A42'):
    plano,modelo=linea(code,100),linea(code,0)
    a=np.mean(edt(~plano)[modelo]<=4);b=np.mean(edt(~modelo)[plano]<=4)
    print(f'{code}: trazos del modelo sobre el plano {a:.1%}; trazos del plano presentes en el modelo {b:.1%}')
