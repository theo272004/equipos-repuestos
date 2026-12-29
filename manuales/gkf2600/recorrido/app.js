const $=id=>document.getElementById(id),stage=$('stage'),layer=$('layer'),plate=$('plate'),body=$('body')
const icon=path=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
const arrow=icon('M3 12H21 M14 5L21 12 14 19'),back=icon('M21 12H3 M10 5L3 12 10 19'),chev=icon('M9 6L15 12 9 18'),cube=icon('M12 2L22 7.5V17L12 22 2 17V7.5Z M2 7.5L12 13 22 7.5 M12 13V22'),search=icon('M16.5 16.5L22 22 M18.5 10.5a8 8 0 1 1-16 0 8 8 0 1 1 16 0')
$('three').innerHTML=cube+'3D';$('index').innerHTML=search+'Piezas';$('full').innerHTML=icon('M4 9V4H9 M15 4H20V9 M4 15V20H9 M15 20H20V15');$('close').innerHTML=icon('M5 5L19 19M19 5L5 19')
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.()
const data=window.ATLAS||await (await fetch('datos.json')).json(),{groups,rows,history:events,codes,local,clas}=data
rows.push(...data.notas)
const files=window.FILES||{},asset=(p)=>files[p]||p,byPage={},byCode={},outline=[]
const groupOf=r=>groups[r[0]]
for(let [k,g] of Object.entries(groups)){g.key=k;byCode[g.id]=g;g.plans.forEach(i=>byPage['C'+i]=g)}
const ab=r=>r[9]=='A'?'A · Pieza de desgaste':r[9]=='B'?'B · Pieza de recambio':''
const getk=x=>x[0]=='T'?(x=='T2'?'Clasificación de repuestos Bosch':'Lista de repuestos Bosch'):x[0]=='M'?manual[x.slice(1)]:namesFor[x]||byPage[x]?.name||x
const toSheet=(s)=>books.findIndex((a,i)=>i&&a.includes(s))
const esc=t=>String(t??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'')
let full=false;let zone=0,page='M66',W=500,H=424,Z=1,base=1,X=0,Y=0,selected=null,seq=0,activeTab='',cad=null,solid=false,stack=[],depth=0,loaded=false,detailMode=false,filter='',scope='all'
const mapStations=()=>page=='M67'&&zone==14
function node(tag,parent,css,html){const e=document.createElement(tag);if(css)e.className=css;if(html!=null)e.innerHTML=html;parent.append(e);return e}
function button(parent,txt,fn,css){let b=node('button',parent,css,txt);b.onclick=fn;return b}
function rec(x){return rows.find(r=>r[2]==x&&groupOf(r).plans.includes(+page.slice(1)))||rows.find(r=>r[2]==x)}
function resolve(x){return rows.find(r=>r[2].endsWith(x)&&groupOf(r).plans.includes(+page.slice(1)))||rows.find(r=>r[2].endsWith(x))}
function coords(){return [stage.clientWidth,stage.clientHeight]}
function frame(spot,animated=true){
 if(solid||!loaded)return
 let [w,h]=coords(),home=page=='M66',small=w<750,margin=small?14:46
 let area=spot||(full?null:crop[page])||[0,0,W,H], [x,y,a,b]=area
 if(spot&&page[0]=='T'){x=45;y=Math.max(10,y-122);a=505;b=245}
 else if(spot){a=Math.max(a*1.56,55);b=Math.max(b*1.65,45);x-=a/2;y-=b/2}
 let usable=w-margin*(home&&!small?8:1),vh=h-(h<330?25:66)
 base=Math.max(.03,Math.min(usable/a,vh/b));Z=base;X=w/2-(x+a/2)*Z;Y=h/2-(y+b/2)*Z
 apply(animated);labels()
}
function apply(anim){
 layer.style.transition=anim?'transform .42s cubic-bezier(.22,.7,.2,1),width .42s,height .42s':'none'
 layer.style.width=W*Z+'px';layer.style.height=H*Z+'px'
 if(selected){let [a,b,c,d]=selected;Object.assign($('pick').style,{left:((a-c/2)*Z)+'px',top:((b-d/2)*Z)+'px',width:c*Z+'px',height:d*Z+'px',borderWidth:'1px'})}
 let cropNow=crop[page]
 plate.style.clipPath=cropNow&&!full&&!detailMode&&Math.abs(Z-base)<.001?'inset('+[cropNow[1],W-cropNow[0]-cropNow[2],H-cropNow[1]-cropNow[3],cropNow[0]].map(t=>Math.max(0,t*Z)+'px').join(' ')+')':'none'
 layer.style.transform='translate('+X+'px,'+Y+'px)'
 $('reset').hidden=!(detailMode||Math.abs(Z-base)>.001||Math.abs(X+Z*W/2-stage.clientWidth/2)>5||crop[page])
 if(!full&&crop[page]&&!detailMode&&Math.abs(Z-base)<.001)$('reset').textContent='Lámina completa';else $('reset').textContent='Ajustar vista'
 if(page[0]=='C'&&Z*W>2850)hires()
}
function hires(){
 const img=plate.querySelector('img');if(!img||img.dataset.full)return;img.dataset.full=1
 const src=asset('recursos/'+page+'.png'),test=new Image();test.onload=()=>{if(img.isConnected)img.src=src};test.src=src
}
function origin(){full=false;selected=null;detailMode=false;$('pick').hidden=true;frame(null)}
$('reset').onclick=()=>{if($('reset').textContent=='Lámina completa'){full=true;selected=null;detailMode=false;frame();clearLabels()}else origin()}
function clearLabels(){$('tags').replaceChildren();$('wires').replaceChildren()}
const mapNames=['Alimentación I','Alimentación II','Exploración','Libre · 04','Polvo','Libre · 06','Rechazo','Libre · 08','Cierre','Salida I','Salida II','Limpieza']
function labels(){
 clearLabels()
 if(solid||detailMode||!loaded)return
 const [w,h]=coords()
 if(w<740||h<350)return
 const add=(u,v,side,title,fn,targetY=Y+v*Z)=>{
  const x=X+u*Z,y=Y+v*Z,left=side=='l',bd=crop[page]||[0,0,W,H],a=left?X+bd[0]*Z-20:X+(bd[0]+bd[2])*Z+20
  if(a<0||a>w)return
  const b=button($('tags'),esc(title),fn,left?'left':'');b.style.left=a+'px';b.style.top=targetY+'px'
  if(b.offsetWidth>(left?a:w-a)-8){b.remove();return}
  let line=document.createElementNS('http://www.w3.org/2000/svg','path')
  line.setAttribute('d','M'+x+' '+y+' L'+(left?a+14:a-14)+' '+targetY+' H'+a)
  $('wires').append(line)
 }
 if(!full&&crop[page]&&points[page]){
 const chosen={C105:[[0,'l'],[1,'r'],[2,'r'],[3,'r'],[6,'l']],C103:[[0,'l'],[2,'r'],[5,'l'],[6,'r'],[7,'r']],C111:[[0,'r'],[1,'l'],[2,'r']],C119:[[0,'l'],[1,'r'],[3,'l'],[4,'r']],C79:[[0,'r'],[1,'l'],[2,'r'],[3,'l']],C113:[[0,'l'],[3,'l'],[4,'r']],C155:[[0,'r'],[1,'l'],[2,'r']],C42:[[0,'l'],[1,'r']],C92:[[0,'l']],C157:[[0,'r'],[1,'l']],C159:[[0,'r'],[1,'l']],C143:[[0,'l'],[2,'r']],C61:[[0,'l'],[3,'r']],C109:[[0,'l'],[2,'l'],[6,'l']]}
 for(let [j,side] of chosen[page]||[]){let h=points[page][j];add(h[0],h[1],side,h[3],()=>{let a=hit(h[0],h[1]);if(a)a[1]()})}
 }
 if(page=='M66'&&zone==0)for(let [x,y,t,z,s] of homes)add(x+(s=='l'?-11:11),y,s,t,()=>enter(z))
}
function pickStation(x,y){
 let u=x-317,v=y-215,angle=Math.atan2(u,-v)
 if(y<127&&x>156&&x<357)return x<262?1:2
 if(x<214&&y>184&&y<310)return y<249?11:10
 if(x<181||Math.hypot(u,v)<31||Math.hypot(u,v)>206)return null
 return 1+(Math.round(angle*6/Math.PI)+13)%12
}
function hit(x,y){
 if(x<0||x>W||y<0||y>H)return null
 if(page[0]=='T'){
 let r=rows.find(r=>'T'+r[6]==page&&x>50&&x<543&&y>=r[8]-2&&y<r[8]+18)
 if(r)return [r[3],()=>piece(r,null,null,false,true)]
 }
 if(page=='M66'&&zone==0){
 let near=homes.find(q=>Math.hypot(q[0]-x,q[1]-y)<24)
 let i=near?.[3]??(x>365&&y<220?17:x<141&&y>63?19:y>281?16:y<87?15:14)
 return [titles[i],()=>enter(i)]
 }
 if(page=='M67'){let i=pickStation(x,y);if(i)return [String(i).padStart(2,'0')+' · '+titles[i],()=>enter(i)]}
 if(crop[page]&&!detailMode&&!full&&Math.abs(Z-base)<.001){let [a,b,w,h]=crop[page];if(x<a||x>a+w||y<b||y>b+h)return null}
 let h=points[page]?.filter(([u,v,code,t,a,b])=>Math.abs(x-u)<a/2&&Math.abs(y-v)<b/2).sort((a,b)=>Math.hypot(a[0]-x,a[1]-y)-Math.hypot(b[0]-x,b[1]-y))[0]
 if(h)return [h[3],()=>{if(h[2][0]=='@'){let p=h[2].slice(1);if(p=='C121'){currentSet('Punzones de limpieza',rows.filter(r=>r[6]==121));return}jump(p=='M67'?14:zone,p);return}
 let r=resolve(h[2]);if(r)piece(r,h)}]
 if(page=='M76'){let p=y/H<.4?'C140':x/W<.32?'C94':'C186';return [getk(p),()=>jump(5,p)]}
 if(page=='M78')return ['Ampliar estribo',()=>jump(7,'C105')]
 if(page=='M82')return ['Portatoberas y punzones',()=>jump(12,'C119')]
 if(page=='M80')return ['Empujadores de cierre',()=>jump(9,'C111')]
 if(page=='M81')return ['Guía de salida',()=>jump(zone,'C159')]
 if(page=='M74')return ['Exploración',()=>jump(3,'C143')]
 if(page=='M73')return ['Bloque de separación',()=>jump(zone,zone==2?'C68':'C66')]
 if(page=='M70'||page=='M71')return ['Clasificación',()=>jump(zone,'C157')]
 return null
}
function enlarge(x,y,k){let q=Math.min(45,Math.max(.12,Math.min(base/2,1),Z*k))/Z;X=x-(x-X)*q;Y=y-(y-Y)*q;Z*=q;apply(false);clearLabels();$('reset').hidden=false}
function title(){
 guia.context()
 $('name').textContent=zone==0&&page=='M66'?'Encapsuladora Bosch GKF 2600':zone==14&&page=='M67'?manual[67]:getk(page)
 $('source').textContent=(zone>0&&zone<=12?'P'+String(zone).padStart(2,'0')+'   /   ':'')+(page[0]=='T'?'Catálogo · PDF '+page.slice(1):page[0]=='C'?'Catálogo · PDF '+page.slice(1)+' · lámina '+(+page.slice(1)-2):'Manual · PDF '+page.slice(1))+'   /   745632'
 $('trail').textContent=zone>0&&zone<=12?'←  Torreta':zone||page!='M66'?'←  Máquina':''
 $('prev').hidden=!stack.length;$('prev').innerHTML=back+'Volver'
 $('list').textContent=zone==0?'Láminas':'Desglose'
 const k=books[zone].indexOf(page)
 $('next').innerHTML=(page=='M66'&&zone==0?'Abrir máquina':mapStations()?'Ver segmentos':k<0||k==books[zone].length-1?'Volver al conjunto':books[zone][k+1][0]=='M'&&k==0?'Funcionamiento':'Siguiente')+arrow
 $('hint').textContent=page[0]=='T'&&page!='T2'?'Toca una fila de la lista Bosch':page=='M66'?'Toca una parte de la máquina para abrirla':mapStations()?'Toca un número o su estación':zone==4||zone==6||zone==8?'Posición sin dosificador en la configuración de fábrica':points[page]?'Toca una pieza o amplía el dibujo':'Rueda o pellizco para ampliar · Arrastra para mover'
}
async function jump(z,p=books[z][0],push=true,keep=false){
 const id=++seq,home=page=='M66'&&p=='M67'&&loaded&&!solid
 if(push&&(zone!=z||page!=p||solid))stack.push([zone,page,solid])
 if(!keep)closePanel(false)
 if(solid)leaveCAD()
 clearLabels();full=false;detailMode=false;selected=null;$('pick').hidden=true;loaded=false
 zone=z;page=p;$('three').hidden=z==20||p[0]=='T';$('loading').textContent='Abriendo el plano…';title();$('tip').hidden=true;$('reset').hidden=true
 let img=new Image();img.draggable=false;let isManual=!p.startsWith('C')
 img.src=asset('recursos/'+p+(isManual?'.svg':'.webp'))
 const wait=setTimeout(()=>{if(id==seq)$('loading').hidden=false},300)
 if(home){
 let a=plate.firstElementChild
 if(a){for(let side of [-1,1]){let q=a.cloneNode();q.className='leaf';plate.append(q);q.style.clipPath=side<0?'inset(0 50% 0 0)':'inset(0 0 0 50%)';q.animate([{transform:'none'},{transform:'translateX('+side*43+'%)',opacity:0}],{duration:510,fill:'forwards',easing:'ease-in-out'})}a.style.visibility='hidden'}
 await new Promise(r=>setTimeout(r,460))
 }
 try{await img.decode()}catch{if(id==seq){$('loading').textContent='No se pudo cargar '+p;$('loading').hidden=false}return}finally{clearTimeout(wait)}
 if(id!==seq)return
 $('loading').hidden=true;plate.replaceChildren(img);loaded=true;W=p[0]=='T'?595:isManual?500:430;H=W*img.naturalHeight/img.naturalWidth
 layer.style.width=W+'px';layer.style.height=H+'px';frame(null,false)
 plate.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:320,easing:'ease-out'})
 if(!isManual)setTimeout(()=>{if(id==seq&&Z*W>3200)hires()},370)
}
function enter(i){if(i==19){jump(19,'M69');return}jump(i,[4,6,8].includes(i)?(i==4?'M15':'M16'):books[i][0])}
function previous(){if(document.body.classList.contains('open')){closePanel();return}if(solid){leaveCAD();return}let r=stack.pop();if(!r){jump(0,'M66',false);return}jump(r[0],r[1],false).then(()=>{if(r[2])showCAD()})}
$('trail').onclick=()=>enter(zone>0&&zone<=12?14:0)
$('brand').onclick=()=>{stack=[];jump(0,'M66',false)}
$('prev').onclick=previous
$('next').onclick=()=>{if(solid){cad.reset();$('next').textContent='Restablecer';return}if(zone==0&&page=='M66'){enter(14);return}let k=books[zone].indexOf(page);if(k<0||k==books[zone].length-1){enter(zone>0&&zone<=12?14:0);return}jump(zone,books[zone][k+1])}
const fingers=new Map();let drag=null,dist=0
function position(e){let r=stage.getBoundingClientRect();return [e.clientX-r.x,e.clientY-r.y]}
function within(e){return !solid&&loaded&&!e.target.closest('button,input,#controls')}
function tip(text,e){$('tip').hidden=!text;if(!text)return;$('tip').textContent=text;$('tip').style.left=Math.max(8,Math.min(innerWidth-$('tip').offsetWidth-12,e.clientX+14))+'px';$('tip').style.top=Math.min(innerHeight-64,e.clientY+15)+'px'}
stage.onpointerdown=e=>{if(!within(e))return;stage.setPointerCapture(e.pointerId);let a=position(e);fingers.set(e.pointerId,a);drag=[...a,X,Y,false];dist=0}
stage.onpointermove=e=>{
 if(!within(e))return
 let [x,y]=position(e)
 if(fingers.has(e.pointerId)&&drag){fingers.set(e.pointerId,[x,y]);tip('',e)
 if(fingers.size>=2){let [[a,b],[c,d]]=[...fingers.values()],len=Math.hypot(a-c,b-d);if(dist)enlarge((a+c)/2,(b+d)/2,len/dist);dist=len;drag[4]=true;return}
 if(Math.hypot(x-drag[0],y-drag[1])>4){drag[4]=true;X=drag[2]+x-drag[0];Y=drag[3]+y-drag[1];apply(false);clearLabels();$('reset').hidden=false;$('reset').textContent='Ajustar vista'}return}
 let h=hit((x-X)/Z,(y-Y)/Z);tip(h?h[0]:'',e);stage.style.cursor=h?'pointer':'zoom-in'
}
stage.onpointercancel=()=>{drag=null;fingers.clear()}
stage.onpointerleave=e=>tip('',e)
stage.onpointerup=e=>{if(!fingers.has(e.pointerId))return;fingers.delete(e.pointerId);let a=drag;drag=null;tip('',e);if(!a||a[4]||fingers.size||!within(e))return
 let [x,y]=position(e),h=hit((x-X)/Z,(y-Y)/Z)
 if(h)h[1]();else enlarge(x,y,1.8)}
stage.onwheel=e=>{if(!within(e))return;e.preventDefault();enlarge(...position(e),Math.exp(-e.deltaY*.0016))}
document.onkeydown=e=>{if(guia.on()){guia.key(e);return}if(e.key=='Escape'){if(compareMode)endCompare();else if(!solid&&!stack.length&&!document.body.classList.contains('open'))$('guidedBack').click();else previous();return}if(e.target.tagName=='INPUT')return
 if(e.key=='ArrowLeft')previous();if(e.key=='ArrowRight')$('next').click()
 if(e.key=='/'){e.preventDefault();catalog('all')}
 if(e.key=='0'&&!solid)origin()}
let oldW=0
new ResizeObserver(()=>{if(solid)cad?.resize();else frame(selected,false);oldW=stage.clientWidth}).observe(stage)
let lastPanel=null
function closePanel(reset=true){
 document.body.classList.remove('open');activeTab='';lastPanel=null
 if(reset&&!solid&&selected)origin()
 if(solid)cad?.clear()
}
$('close').onclick=()=>closePanel()
function openPanel(t,tab,ret){
 if(typeof compareMode!='undefined'&&compareMode)endCompare()
 document.body.classList.add('open');activeTab=tab||'';$('headTitle').textContent=t;$('return').hidden=!ret;$('return').innerHTML=back;$('return').onclick=ret||null
 $('tabs').replaceChildren();body.replaceChildren();body.scrollTop=0
 if(tab)for(let [s,n] of [['all','Catálogo'],['reg','Equipo'],['code','Con código'],['class','Por sistema']])button($('tabs'),n,()=>catalog(s,filter),tab==s?'active':'')
 $('tabs').hidden=!tab
}
function item(par,n,t,fn){return button(par,'<span><strong>'+esc(n)+'</strong>'+(t?'<small>'+esc(t)+'</small>':'')+'</span>'+chev,fn,'item')}
function section(t,html=''){let e=node('section',body);if(t)node('small',e,'',esc(t));if(html)node('div',e,'',html);return e}
function sheets(){
 openPanel('Desglose')
 let area=section(titles[zone])
 for(let p of books[zone])item(area,getk(p),(p[0]=='C'?'Catálogo ':'Manual ')+p.slice(1)+(p==page?' · abierta':''),()=>jump(zone,p))
 if(zone==0){for(let i of [15,16,17,18,19,20,13])item(area,titles[i],'Abrir conjunto',()=>enter(i))}
 if(zone==14||zone==0){let stations=section('Torreta');for(let i=1;i<=12;i++)item(stations,String(i).padStart(2,'0')+'   '+titles[i],'',()=>enter(i))}
 let all=section('Catálogo Bosch · 78 láminas');item(all,'Clasificación de repuestos','Catálogo · PDF 2',()=>jump(0,'T2'))
 for(let p of Object.keys(byPage).sort((a,b)=>a.slice(1)-b.slice(1)))item(all,getk(p),p+' · '+byPage[p].id,()=>jump(Math.max(0,toSheet(p)),p))
}
$('list').onclick=sheets
const ordered=rows.slice().sort((a,b)=>a[3].localeCompare(b[3],'es')),localSorted=local.slice().sort((a,b)=>a.d.localeCompare(b.d,'es'))
const classByRef=k=>clas.filter(a=>a.reference.includes(k))
function rowName(a){return a[3]+' · '+a[2]}
function currentSet(name,set,ret=sheets){
 openPanel(name,'',ret);let area=section('Según catálogo Bosch');set.forEach(r=>item(area,r[3],r[2]+' · '+r[5],()=>piece(r,null,()=>currentSet(name,set,ret))))
}
function pagesOf(r){let g=groupOf(r),a=byCode[r[2]];return [...new Set([...(a?.plans||[]),...g.plans])].map(i=>'C'+i)}
function lookup(r){let p=pagesOf(r),g=classByRef(r[2]);return norm([...r.slice(0,8),ab(r),...p,groupOf(r).name,...(codes[r[2]]||[]).flat(),...g.map(k=>k.name+' '+k.system+' '+k.criticality)].join(' '))}
const terms=new Map(ordered.map(r=>[r,lookup(r)]))
function catalog(which='all',initial=''){
 filter=initial;scope=which;openPanel('Índice de piezas',which)
 let q=node('input',body);q.type='search';q.placeholder='Nombre, sistema, OEM o código';q.value=filter
 let desc=node('p',body,'note');let hits=node('div',body)
 function find(){
  filter=q.value;let words=filter.toLowerCase().split(/\s+/).map(norm).filter(Boolean);let match=s=>words.every(w=>s.includes(w));hits.replaceChildren()
  let backTo=()=>catalog(which,filter)
  if(which=='reg'){
   let arr=localSorted.filter(a=>match(norm([a.cod,a.d,a.s,a.ub].join(' '))))
   desc.textContent=arr.length+' registros · ficha 17333005 · corte 08/10/2026'
   for(let a of arr)item(hits,a.d,a.cod+' · '+(a.s||'Sin sistema asignado')+' · Saldo '+(a.e??'s/d')+(a.ub?' · '+a.ub:''),()=>showLocal(a,backTo));return
  }
  if(which=='class'){
   let arr=clas.filter(a=>match(norm(Object.values(a).join(' ')))).sort((a,b)=>a.system.localeCompare(b.system,'es'));desc.textContent=arr.length+' fichas de Equipos y Repuestos'
   let system='';for(let a of arr){if(a.system!=system)node('h3',hits,'',esc(system=a.system));item(hits,a.name,'Criticidad '+a.criticality.toLowerCase()+' · '+a.reference,()=>classDetail(a,backTo))}return
  }
  let related=(r)=>books[zone].some(p=>groupOf(r).plans.includes(+p.slice(1))&&p[0]=='C')||zone==12&&r[6]==121
  let res=ordered.filter(r=>match(terms.get(r))&&(which!='code'||r[7]))
  if(!filter&&which=='all'&&zone&&zone!=19){
   let current=res.filter(r=>related(r)),g=byPage[page]
   current.sort((a,b)=>Number(b[0]==g?.key)-Number(a[0]==g?.key))
   if(current.length){node('h3',hits,'',esc(titles[zone]));for(let r of current)item(hits,r[3],r[2]+(r[7]?' · '+r[7]:'')+' · PDF '+r[6],()=>piece(r,null,backTo));node('h3',hits,'','Catálogo completo')}
  }
  desc.textContent=new Set(res.map(r=>r[2])).size+' referencias · '+res.filter(r=>!data.leyendas[r[2]]).length+' filas OEM · '+res.filter(r=>data.leyendas[r[2]]).length+' llamadas de plano'
  if(filter&&which=='all'){
   let extra=localSorted.filter(a=>match(norm([a.cod,a.d,a.s,a.ub].join(' ')))&&!res.some(r=>r[7].split(', ').includes(a.cod)))
   if(extra.length){node('h3',hits,'','Registro del equipo');for(let a of extra)item(hits,a.d,a.cod+' · Saldo '+(a.e??'s/d')+' al 08/10/2026',()=>showLocal(a,backTo))}
   let reg=clas.filter(a=>match(norm(Object.values(a).join(' ')))&&!res.some(r=>a.reference.includes(r[2])))
   if(reg.length){node('h3',hits,'','Clasificación de planta');for(let a of reg)item(hits,a.name,a.system,()=>classDetail(a,backTo))}
   if(reg.length||extra.length){if(!res.length)return;node('h3',hits,'','Referencias Bosch')}
  }
  if(!res.length&&filter)node('p',hits,'note','Sin coincidencias OEM. Prueba también en Equipo para consultar los códigos de la ficha local.')
  let cursor=0
  function batch(){for(let r of res.slice(cursor,cursor+70))item(hits,r[3],r[2]+(r[7]?' · '+r[7]:'')+' · C'+r[6]+(r[9]?' · '+(r[9]=='A'?'Desgaste':'Recambio'):''),()=>piece(r,null,backTo));cursor+=70;if(cursor<res.length){let more=button(hits,'Cargar más piezas',()=>{more.remove();batch()})}}
  batch()
 }
 q.oninput=find;find();if(innerWidth>760)q.focus()
}
$('index').onclick=()=>catalog()
function dl(items){return '<dl>'+items.filter(a=>a[1]!==undefined&&a[1]!==null&&a[1]!=='').map(([k,v])=>'<dt>'+esc(k)+'</dt><dd>'+esc(v)+'</dd>').join('')+'</dl>'}
function date(s){return s?.split('-').reverse().join('/')}
function localInfo(a){
 section('Ficha del equipo · 17333005','<p>'+esc(a.d)+'</p>'+dl([['Código',a.cod],['Sistema',a.s||'Sin asignar'],['Cantidad del plan',a.q],['Existencia al corte',a.e??'Sin dato'],['Ubicación',a.ub||'Sin ubicación'],['Última ejecución',date(a.xls.ej)],['Frecuencia',a.xls.f],['Próxima prevista',date(a.xls.px)],['Estado al corte',a.xls.st]])+'<p class="note">Plan de mantenimiento · 08/10/2026. Confirmar el saldo actual en almacén.</p>')
}
function showLocal(a,ret){openPanel(a.cod,'',ret);localInfo(a);let rs=ordered.filter(r=>r[7].split(', ').includes(a.cod));if(rs.length){let area=section('Coincidencias OEM');for(let r of rs)item(area,r[3],r[2]+' · C'+r[6],()=>piece(r,null,()=>showLocal(a,ret)))}else section('Relación OEM','Sin referencia cruzada comprobada.')}
function classDetail(a,ret){
 openPanel('Equipos y Repuestos','',ret)
 section(a.system,'<h2>'+esc(a.name)+'</h2><p>'+esc(a.function)+'</p>'+dl([['Criticidad',a.criticality],['Referencia',a.reference]]))
 let rs=ordered.filter(r=>a.reference.includes(r[2]));let box=section('Coincidencias literales')
 for(let r of rs)item(box,r[3],r[2]+' · C'+r[6],()=>piece(r,null,()=>classDetail(a,ret)))
 if(!rs.length)node('p',box,'note','No hay correspondencia literal con la lista OEM extraída.')
}
function focusArea(a){
 selected=[a[0],a[1],a[4],a[5]];detailMode=true;clearLabels();let q=$('pick');q.hidden=false
 Object.assign(q.style,{left:(a[0]-a[4]/2)+'px',top:(a[1]-a[5]/2)+'px',width:a[4]+'px',height:a[5]+'px'})
 frame(selected);q.style.borderWidth='1px'
}
async function piece(r,spot=null,ret=null,from3=false,table=false){
 if(!r)return
 const [sec,parent,k,name,dim,qty,pg,code]=r,g=groups[sec],relevant=pagesOf(r)
 let dest=relevant.includes(page)?page:relevant[0]
 if(pg==121)dest='C119'
 if(spot&&spot[2]&&k.endsWith(spot[2])&&points[page]?.includes(spot))dest=page
 if((table||!dest)&&r[8]!=null&&!from3){
 const target='T'+pg
 if(page!=target||solid)await jump(dest?Math.max(0,toSheet(dest)):0,target,true,true)
 table=true
 focusArea([297,r[8]+8,null,null,487,20])
 }
 if(!table&&!from3&&dest&&(page!=dest||solid))await jump(Math.max(0,toSheet(dest)),dest,true,true)
 let a=spot||points[page]?.find(h=>k.endsWith(h[2]))
 if(!table&&!from3&&a)focusArea(a);else if(!table&&!from3&&selected)origin()
 openPanel('Identificación','',ret||(()=>catalog()))
 let all=classByRef(k),cls=all[0],partZone=dest?toSheet(dest):null
 if(pg==121)partZone=12
 let nz=data.solidos[k]
 if(nz!=null&&[10,11].includes(nz)&&[10,11].includes(zone))nz=zone
 section(k,'<h2>'+esc(name)+'</h2>'+dl([['Grupo',g.name],['OEM del grupo',parent],['Cantidad OEM',qty.replace(/ST$/,' ud.')],['Especificación',dim],['Clase Bosch',ab(r)||'Sin letra en la fuente'],['Fuente','Catálogo PDF '+pg],['Sección',sec],['Sistema de planta',cls?.system],['Criticidad local',cls?.criticality]])+(cls?'<p>'+esc(cls.function)+'</p>':''))
 const hasLocal=(codes[k]||[]).flatMap(([id])=>local.filter(a=>a.cod==id))
 if(code)node('p',body,'line',esc(code+' · '+(hasLocal.length?'Saldo al 08/10/2026 · '+(hasLocal[0].e??'Sin dato')+(hasLocal[0].ub?' · '+hasLocal[0].ub:''):'Saldo sin confirmar')))
 if(r[8]!=null&&(!table||dest))item(body,table?'Volver al despiece':'Ver fila original Bosch',table?'Catálogo PDF '+dest.slice(1):'Catálogo PDF '+pg,()=>piece(r,null,ret,false,!table))
 if(!cls)node('p',body,'note','Sin coincidencia de referencia en la clasificación por sistema.')
 let link=checks.findIndex(v=>v[5]==k)
 if(link<0&&partZone!=null)link=priorityFor(partZone)
 if(link>=0)item(body,'Qué revisar en esta zona',checks[link][1],()=>inspect(link,()=>piece(r,spot,ret,from3)))
 if(k=='8-108-100-311')node('p',body,'line','Referencias diferentes. La lista C112 indica 8-108-100-311. El dibujo C113 llama 8-108-139-351 en la zona de los casquillos. Confirmar la variante antes de pedir. No se ha establecido equivalencia.')
 if(k=='8-104-236-530')node('p',body,'note','La tabla de C159 distingue formatos. La lista C158 indica la referencia para el tamaño 0. Confirmar el formato en uso.')
 if(data.leyendas[k])node('p',body,'line','Llamada original · '+data.leyendas[k]+'. Identificación leída en C105. No se enumera por separado en la lista C104. Verificar aplicabilidad antes de pedir.')
 if(k=='8-104-308-177'||k=='8-104-307-336')node('p',body,'note','Discrepancia de rotulado. Dos llamadas en alemán de C105 mencionan Station 6. M67 y C104 asignan el rechazo a la posición 7. Se conserva la asignación de la máquina.')
 if(nz!=null)item(body,'Aislar pieza en 3D','Reconstrucción visual · sin escala',async()=>{if(!solid||zone!=nz){await jump(nz,dest||books[nz][0]);await showCAD()}else closePanel();if(solid){cad.isolate(k);$('next').textContent='Montar';$('name').textContent=name}})
 let matching=codes[k]||[]
 for(let [id,d] of matching){
  section('Identificación interna','<h2>'+esc(id)+'</h2><p>'+esc(d)+'</p>')
  let l=local.filter(x=>x.cod==id);l.forEach(localInfo)
  if(!l.length)node('p',body,'note','Maestro RE356R del 05/10/2026. El código figura en almacén, sin saldo en la ficha del equipo. No equivale a cero unidades.')
 }
 if(!matching.length)node('p',body,'note','Sin código interno comprobado para esta referencia.')
 if(pg==121)node('p',body,'line','La ficha lo llama pin de expulsión. Bosch lo clasifica como punzón de limpieza en el portatoberas 8-104-237-408.')
 if(k=='8-104-308-177')node('p',body,'line','El código cubre el estribo como una pieza. No se identifica qué botadores se doblaron el 3 de diciembre.')
 if(!table&&dest&&byPage[dest]&&!a&&!from3)node('p',body,'note','Se muestra el conjunto. Ubicación individual pendiente de cotejo.')
 let refs=section('Documentación');for(let p of relevant)item(refs,getk(p),'Despiece · PDF '+p.slice(1),()=>jump(Math.max(0,toSheet(p)),p))
 if(r[9])item(refs,'Clases A y B','Catálogo · PDF 2',()=>jump(0,'T2'))
 let list=rows.filter(v=>v[1]==k)
 if(list.length)item(refs,'Abrir subconjunto',list.length+' renglones',()=>currentSet(name,list,()=>piece(r,null,ret)))
 if(cls)item(refs,'Ficha de repuesto',cls.system,()=>classDetail(cls,()=>piece(r,null,ret)))
 if(!from3&&partZone!=null&&partZone>=0&&partZone<=14&&partZone!=0&&nz==null)item(refs,'Ver conjunto en 3D','Geometría estimada',async()=>{if(zone!=partZone||page[0]=='T')await jump(partZone,dest);await showCAD();cad?.highlight(k)})
}
function priorityFor(z){return checks.findIndex(c=>c[0]==({2:1,11:10,14:13,19:17,20:17}[z]||z))}
function hist(par,h){
 let item=node('details',par);node('summary',item,'',esc(date(h[0])+' · '+h[1]));node('p',item,'',esc(h[2]))
}
function inspect(i,ret=agenda){
 const [z,t,report,review,ids,ref]=checks[i]
 const focusPage=books[z][0]
 if(zone!==z||page!==focusPage||solid)jump(z,focusPage,true,true)
 else if(selected)origin()
 openPanel('Inspección','',ret)
 section(i<7?'Prioridad '+(i+1):'Revisión adicional','<h2>'+t+'</h2><small>Hecho documentado</small><p>'+report+'</p><small>Qué revisar</small><p>'+review+'</p>')
 let reg=data.zonas[[3,5,2,4,0,1,6,5,7][i]]
 node('p',body,'note',esc('Ficha 17333005 · '+reg[0]+' · '+reg[1]+' al '+date(reg[2])+'. El estado corresponde a la zona completa.'))
 if(i==0)node('p',body,'line','El registro agrupó el reporte de botadores del 03/12 en alimentación. Aquí se vincula también a rechazo por su descripción. No se ha identificado el pin afectado.')
 let box=section('Ubicación')
 item(box,'Abrir '+titles[z],books[z][0],()=>jump(z,books[z][0]))
 if(z==10)item(box,'Segunda línea','P11',()=>enter(11))
 if(ref)item(box,rec(ref)[3],ref,()=>piece(rec(ref),null,()=>inspect(i,ret)))
 let log=section('Reportes de la zona');for(let h of events.filter(h=>ids.split(' ').includes(h[1].slice(-4))).reverse())hist(log,h)
 node('p',body,'note','La asociación es por zona. El reporte por sí solo no confirma el OEM afectado ni una causa definitiva.')
}
function agenda(){
 openPanel('Inspección')
 let j=priorityFor(zone)
 if(j>=0)item(body,'Revisar esta zona',checks[j][1],()=>inspect(j))
 let group=section('Orden sugerido de inspección','<p class="note">Registrar evidencia y aplicar el aislamiento de energías de planta antes de intervenir. Mantener protecciones y sensores operativos.</p>')
 checks.forEach((a,i)=>item(group,(i<7?'0'+(i+1)+'　':'')+a[1],a[4].split(' ').length+' reportes vinculados',()=>inspect(i)))
 item(body,'Estado según el registro','2 zonas atendidas · 6 por revisar',()=>{
 openPanel('Equipo 17333005','',agenda)
 let el=section('Equipos y Repuestos','<p>Las ocho zonas conservan el estado y la fecha de la ficha de planta. La descarga y la limpieza comparten una zona.</p>')
 data.zonas.forEach(([name,status,d],n)=>item(el,name,status+' · '+date(d),()=>inspect([4,5,2,0,3,1,6,8][n])))
 })
 item(body,'Historial de la máquina','57 reportes de turno',()=>{openPanel('Historial','',agenda);for(let h of events.slice().reverse())hist(body,h)})
 item(body,'Fuentes y alcance','Serie 745632',()=>{openPanel('Fuentes','',agenda);section('Bosch · Manual y catálogo','<p>El dibujo inicial y los cortes proceden del manual. Las láminas provienen del catálogo de junio de 2018. Las páginas cuentan desde la portada. Los formatos se muestran como referencias documentales.</p><p>Las vistas 3D son aproximaciones sin escala. No representan todas las fijaciones, perfiles, tolerancias o movimientos reales. No usar para fabricación ni reglaje.</p>');section('Equipos y Repuestos','<p>Equipo 17333005 · equipos.js, ficha gkf2600 de machines-data.js, maestro RE356R y mtto-data.js. Los saldos del plan son históricos. La prioridad de revisión es una propuesta, no una orden de trabajo ni una confirmación de avería.</p>');for(let i of [15,16,17])item(body,manual[i],'Manual PDF '+i,()=>jump(0,'M'+i))})
}
$('plan').onclick=agenda
