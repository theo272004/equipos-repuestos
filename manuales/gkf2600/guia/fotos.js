// Fotos reales de la máquina en planta. Cada punto: [parada, x %, y %] sobre la foto.
// Las paradas se ubicaron contando los doce pares de rodillos contra el plano del manual (pág. 67).
const base='../../../assets/gkf2600/fotos/'
export const fotos={
 general:{src:base+'general.jpg',w:2212,h:1666,t:'El recinto completo',p:[['1',22,37],['2',32,32.5],['3',44,35],['4',55.5,42.5],['5',72,20],['6',69,53.5],['7',78,67],['8',59.5,77.5],['9',36.5,80],['10 y 11',11,72],['12',12.5,52]]},
 entrada:{src:base+'entrada.jpg',w:1666,h:2212,t:'Donde entran las cápsulas',p:[['1',44,59],['2',57.5,56.5],['3',73,59],['9',53,88],['10 y 11',19,82],['12',30,70]]},
 dosificacion:{src:base+'dosificacion.jpg',w:1666,h:2212,t:'La estación de polvo',p:[['Tolva',50,14],['3',8,60],['4',24,66.5],['5',40,48],['7',53,85]]},
 rechazo:{src:base+'rechazo.jpg',w:1666,h:2212,t:'El rechazo, de cerca',p:[['3',20,41.5],['5',57,25],['7',73,62],['8',43,77],['9',13,62]]}
}
export const paradas={1:'Entrada y apertura, 1.ª línea',2:'Entrada y apertura, 2.ª línea',3:'Revisa que haya tapa',4:'Libre (es opcional)',5:'Llenado de polvo',6:'Libre (es opcional)',7:'Rechazo',8:'Libre (es opcional)',9:'Cierre',10:'Salida, 1.ª línea',11:'Salida, 2.ª línea',12:'Limpieza'}
const cual={0:'general',1:'entrada',2:'entrada',3:'entrada',5:'dosificacion',7:'rechazo',9:'general',10:'entrada',10.5:'entrada',11:'entrada',12:'entrada'}
// Qué foto acompaña a un paso; nada en los que muestran lo de adentro o la pantalla.
export function fotoDe(p){
 if(p.opciones||p.hoja||p.seguro||p.fin==='caso'||['motor','motor5','panel','inicio','entera'].includes(p.vista))return null
 const e=p.cam?.[0];return cual[e]&&{f:cual[e],e}
}
