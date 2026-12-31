"""Genera alarmas.json y las páginas del manual que cita la guía (paginas/*.webp).
Uso: python3 preparar.py   (necesita poppler-utils y Pillow)"""
import json,re,subprocess,tempfile
from pathlib import Path
from PIL import Image
aqui=Path(__file__).parent;pdf=aqui.parent/'GKF2600-manual-instrucciones-es.pdf'
texto=subprocess.run(['pdftotext','-layout',str(pdf),'-'],capture_output=True,text=True).stdout.split('\f')
alarmas=[]
for p in range(303,363):
    lineas=texto[p-1].split('\n')
    for i,l in enumerate(lineas):
        m=re.match(r'^ {0,14}(\d{1,3}) {1,14}([A-ZÁÉÍ¡¿(].{4,})$',l)
        if not m or '/ 74' in l or re.search(r'Procedimin',l):continue
        t=re.sub(r'\s+',' ',m[2]).strip()
        # Un título largo sigue en la línea de abajo, antes de «Causa».
        for sig in lineas[i+1:i+3]:
            if 'Causa' in sig:break
            if sig.strip():t+=' '+re.sub(r'\s+',' ',sig).strip()
        tipo='f' if p<354 else 'm'
        alarmas.append([int(m[1]),t,p,tipo])
(aqui/'alarmas.json').write_text(json.dumps(alarmas,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
print(len(alarmas),'alarmas y mensajes')
citadas={29,374,377,379,381,397,401,403,404,405,406,407,408,409,410,411,412,415,418,419,421,423,424,425,426,427,428,432,435,440,441,562,67,73,74,76,78,80,81,82,102,260,261,267,268,388,389,390,393,394,395,396,417,420,458,459,461,497,498,499,546,548,549,553,558,559}|set(range(297,363))
with tempfile.TemporaryDirectory() as d:
    for p in sorted(citadas):
        subprocess.run(['pdftoppm','-r','110','-png','-singlefile','-f',str(p),'-l',str(p),str(pdf),f'{d}/p'],check=True)
        Image.open(f'{d}/p.png').convert('RGB').save(aqui/'paginas'/f'{p}.webp',quality=52,method=6)
print(len(citadas),'páginas')
