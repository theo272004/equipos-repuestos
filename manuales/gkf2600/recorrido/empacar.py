import base64,json,re,gzip,runpy
from pathlib import Path
def url(path,mime='text/javascript'):
 return 'data:'+mime+';base64,'+base64.b64encode(path.read_bytes()).decode()
def build():
 runpy.run_path('montar.py')
 src=Path('visor.js').read_text()
 Path('visor.js').write_text(src)
 html=Path('index.html').read_text()
 scripts=json.loads(re.search(r'<script type=importmap>(.*?)</script>',html)[1])
 html=html.replace(json.dumps(scripts,separators=(',',':')),json.dumps({'imports':{k:url(Path(v)) for k,v in scripts['imports'].items()}}))
 files={str(p):url(p,{'.png':'image/png','.webp':'image/webp','.svg':'image/svg+xml'}[p.suffix]) for p in sorted(Path('recursos').iterdir()) if p.suffix in ('.png','.svg','.webp')}
 files.update({str(p):url(p,'audio/mpeg') for p in sorted(Path('voz').glob('*.mp3'))})
 vector={}
 for k in list(files):
  if k.endswith('.svg') and not k.endswith(('M66.svg','M67.svg')):
   vector[k]=files.pop(k)
 archive=base64.b64encode(gzip.compress(json.dumps(vector).encode(),compresslevel=4)).decode()
 src="const compressed=await fetch('data:application/gzip;base64,"+archive+"'); Object.assign(window.FILES,await new Response(compressed.body.pipeThrough(new DecompressionStream('gzip'))).json());\n"+src
 files['GKF2600.glb']=url(Path('GKF2600.glb'),'model/gltf-binary')
 data=Path('datos.json').read_text()
 embed=r'<script>window.ATLAS='+data.replace('</script',r'<\/script')+';window.FILES='+json.dumps(files)+';</script>\n<script type=module>'+src.replace('</script',r'<\/script')+'</script>'
 html,replacements=re.subn(r'<script type=module src="visor\.js(?:\?[^"]*)?"></script>',lambda _:embed,html)
 if replacements!=1:raise ValueError('No se encontró el módulo del visor')
 Path('../GKF2600_Recorrido.html').write_text(html+'<!-- '+Path('lib/LICENSE').read_text()+' -->')
if __name__=='__main__':build()
