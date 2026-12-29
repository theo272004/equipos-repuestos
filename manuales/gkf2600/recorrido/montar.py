from pathlib import Path
import re
html=Path('index.html').read_text()
html=re.sub('<!-- GUIA -->.*?<!-- /GUIA -->','',html,flags=re.S)
html=re.sub('/\\* CURSO \\*/.*?/\\* FINCURSO \\*/','',html,flags=re.S)
html=html.replace('</style>','/* CURSO */'+Path('recorrido.css').read_text()+'/* FINCURSO */</style>').replace('<body>','<body><!-- GUIA -->'+Path('recorrido.html').read_text()+'<!-- /GUIA -->')
if 'id="guidedBack"' not in html:html=html.replace('<header><button id="brand">','<header><div class="row"><button id="guidedBack">Recorridos</button><button id="brand">').replace('</i></button><div class="row" id="actions">','</i></button></div><div class="row" id="actions">').replace('Manual de mantenimiento','Recorrido de la cápsula')
Path('index.html').write_text(html)
Path('visor.js').write_text(''.join(Path(n+'.js').read_text() for n in ('guion','app','historia','tiempos','contacto_salida','cortes','dinamica','dinamica7','lote','seguimiento','recorrido','cad')))
