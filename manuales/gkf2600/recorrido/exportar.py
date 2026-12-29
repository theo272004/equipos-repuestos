import csv,json
from pathlib import Path
d=json.load(open("datos.json"))
def export(name,head,items):
 with open(name+'.csv','w',encoding='utf-8-sig') as f:
  a=csv.writer(f,delimiter=';');a.writerow(head)
  a.writerows(items)
export('Plan_17333005',['Código interno','Nombre del registro','Sistema del plan','Área','Cantidad del plan','Saldo histórico 08/10/2026','Ubicación','Frecuencia','Última ejecución','Próxima prevista','Estado histórico','OEM por coincidencia de referencia'],[[x['cod'],x['d'],x['s'],x['a'],x['q'],x['e'],x['ub'],x['xls']['f'],x['xls']['ej'],x['xls']['px'],x['xls']['st'],', '.join(k for k,v in d['codes'].items() if x['cod'] in [i[0] for i in v])] for x in d['local']])
export('Clasificacion',['Sistema','Nombre de planta','Tipo','Criticidad','Referencia de planta','Función','OEM literal en catálogo'],[[x['system'],x['name'],x['type'],x['criticality'],x['reference'],x['function'],', '.join(sorted({r[2] for r in d['rows'] if r[2] in x['reference']}))] for x in d['clas']])
export('Zonas',['Zona de planta','Estado según ficha','Última fecha'],d['zonas'])
export('Grupos',['Sección','Grupo OEM','Nombre','Páginas de lista PDF','Láminas PDF del grupo'],[[k,g['id'],g['name'],', '.join(map(str,g['pages'])),', '.join(map(str,g['plans']))] for k,g in d['groups'].items()])
