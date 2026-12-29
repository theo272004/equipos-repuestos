"""Render de la misma descarga de dinamica.js con el GLB y cámara de detalle.
python filmar_lote.py /tmp/tomas [prueba] · numpy, scipy, moderngl, Pillow, ffmpeg.
"""
import base64,json,struct,sys,subprocess,time
from pathlib import Path
import numpy as np
from PIL import Image,ImageFont,ImageDraw,ImageFilter
from scipy.spatial.transform import Rotation,Slerp
import moderngl as gl

out=Path(sys.argv[1])
out.mkdir(exist_ok=True,parents=True)
W,H=1440,810
fps=30
ctx=gl.create_standalone_context(backend='egl')
ctx.enable(gl.DEPTH_TEST)
prog=ctx.program(vertex_shader="""#version 330
uniform mat3 axes,model;
uniform vec3 center,origin;
uniform float size;
in vec3 point,normal;
out vec3 P,N;
void main(){
 P=origin+model*point; N=model*normal;
 vec3 p=axes*(P-center);
 gl_Position=vec4(p.xy*vec2(1.125,2.)/size,-p.z/290.,1.);
}
""",fragment_shader="""#version 330
uniform vec3 eye;
uniform int mat,section;
uniform sampler2D shade;
in vec3 P,N;
out vec4 color;
float fondo(vec2 p){ // misma forma que modelo.py
 float r=.9659258*-p.y+.2588190*abs(p.x)-108.;
 return 55.2-max(.321594*(-p.y-111.8099),.315273*r);
}
float box(vec3 r,vec3 l,float a,float b){
 vec3 t=normalize(cross(l,vec3(0,1,0)));
 vec2 p=abs(vec2(dot(t,r),dot(cross(l,t),r)));
 return max(0.,dot(l,r))*(1.-smoothstep(a*.52,a,p.x))*(1.-smoothstep(b*.4,b,p.y));
}
void main(){
 // Corte axial del conjunto metálico. La envolvente y el expulsor permanecen enteros.
 if(section==2 && mat<4 && dot(P.xz,vec2(.965926,-.258819))>(mat==3?1.4:0.))discard;
 if(section==3 && mat<3 && P.z<-102.76)discard; // estación 7, frente
 if(section==4 && mat<4 && P.x>(mat==3?.66:0.))discard; // estación 7, perfil
 if(section==1 && mat<3 && dot(P.xz,vec2(-.258819,-.965926))>102.76)discard;
 vec3 n=normalize(N); if(dot(n,eye)<0.)n=-n;
 vec3 r=reflect(-eye,n);
 float key=box(r,normalize(vec3(-.55,.94,.55)),.60,.17);
 float rim=box(r,normalize(vec3(.35,.43,-.89)),.31,.66);
 float strip=box(r,normalize(vec3(-.9,.18,-.3)),.15,.88);
 float f=1.-max(0.,dot(n,eye));f=f*f*f;
 float diffuse=.5+.30*dot(n,normalize(vec3(-.6,1.,.5)))+.18*n.y;
 vec3 rgb;
 if(mat<4){
  float v=.42+.17*r.y+.12*sin(5.*r.x+2.*r.z)+.14*diffuse+.05*sin(P.z*.13+P.x*.1);
  float brush=fract(sin(dot(floor(P.xz*vec2(24.,.48)),vec2(1.78,7.1)))*422.1);
  v+=.42*key+.4*rim+.24*strip+.035*(brush-.5);
  if(mat==1)v*=.73;
  if(mat==2)v=.49+.40*v;
  if(mat==3)v=.8*v+.09;
  rgb=vec3(.975,1.,1.02)*v;
 }else{
  vec3 pigment=mat==4?vec3(.24,.27,.27):mat==5?vec3(1.,.55,.114):vec3(.995,.969,.90);
  rgb=pigment*(.55+.47*diffuse)+vec3(.35*key+.22*rim+.34*strip+.23*f);
 }
 if(mat==2 && abs(P.y-fondo(P.xz)+.9)<1.1){
   rgb*=1.-.48*texture(shade,(P.xz+vec2(64.,220.))/128.).r;
 }
 color=vec4(rgb,1.);
}
""")
post=ctx.program(vertex_shader="""#version 330
out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0.,1.);}
""",fragment_shader="""#version 330
in vec2 uv;
uniform sampler2D frame,depth;
uniform float size;
out vec4 color;
void main(){
 float d=texture(depth,uv).r;
 vec2 v=uv-.5;
 vec3 c=texture(frame,uv).rgb;
 if(d>.999){c=vec3(.935,.94,.935)-.052*uv.y;}
 else {
  float occ=0.;
  vec2 a=vec2(.8,.6);
  for(int i=0;i<16;i++){
   float radius=.22+.21*float(i);
   vec2 dir=a*vec2(.5625,1.)*radius/size;
   float delta=(d-texture(depth,uv+dir).r)*580.;
   occ+=smoothstep(.15,1.5,delta/radius)*(1.-smoothstep(1.,7.,delta));
   a=mat2(-.737,.676,-.676,-.737)*a;
  }
  c*=1.-.034*occ;
 }
 color=vec4(c*(1.-.22*dot(v,v)),1.);
}
""")
quad=ctx.vertex_array(post,[])
tex=ctx.texture((W,H),4);depth=ctx.depth_texture((W,H));depth.compare_func=''
depth.repeat_x=depth.repeat_y=False
raw=ctx.framebuffer([tex],depth)
final=ctx.simple_framebuffer((W,H))
post['frame']=0;post['depth']=1
def vao(p,n,idx):
    buf=ctx.buffer(np.column_stack((p,n)).astype('f4',order='C'))
    return ctx.vertex_array(prog,[(buf,'3f 3f','point','normal')],ctx.buffer(np.array(idx,dtype='u4')))
def modelo():
    buf=Path('GKF2600.glb').read_bytes()
    size=struct.unpack_from('<I',buf,12)[0]
    g=json.loads(buf[20:size+20])
    def vals(i):
        a=g['accessors'][i];v=g['bufferViews'][a['bufferView']]
        return np.frombuffer(buf,{5126:'<f4',5123:'<u2',5125:'<u4'}[a['componentType']],
          a['count']*(3 if a['type']=='VEC3' else 1),size+28+v.get('byteOffset',0)+a.get('byteOffset',0))
    rot=Rotation.from_euler('y',-105,degrees=True)
    for n in g['nodes']:
        u=n.get('extras',{})
        if u.get('est') not in (10,11) or 'mesh' not in n or u.get('mov')=='opcional':continue
        if u['label'] in ('Vástago sin identificar','Tapa ranurada de canaleta'):continue
        move=u.get('mov')
        mat=3 if move=='lift' else 2 if move=='salidaComun' else 1 if move in ('upper','lower') else 0
        for p in g['meshes'][n['mesh']]['primitives']:
            yield u['est'],mat,vao(*(rot.apply(vals(p['attributes'][k]).reshape(-1,3)) for k in ('POSITION','NORMAL')),vals(p['indices']))
def shell(sign,r,h):
    vertices=[];normals=[];idx=[]
    profile=[(r*np.cos(a),h+r*np.sin(a),np.cos(a),np.sin(a)) for a in np.linspace(np.pi/2,0,17)]
    profile+=[(r,-.25,1,0),(r-.025,-.31,.71,-.71),(r-.08,-.33,0,-1),(r-.26,-.33,0,-1)]
    for j,(rad,y,nx,ny) in enumerate(profile):
        for i in range(48):
            a=i*np.pi/24
            vertices.append([np.cos(a)*rad,1.235+sign*y,np.sin(a)*rad])
            normals.append([np.cos(a)*nx,sign*ny,np.sin(a)*nx])
            if j:
                u=j*48+i;v=j*48+(i+1)%48
                idx.extend([u,v,u-48,v,u-48,v-48])
    return vao(vertices,normals,idx)
shade=ctx.texture((512,512),1)
prog['shade']=2
shade.use(2)
def shadow(points,rotation):
    mask=Image.new('L',(512,512))
    brush=ImageDraw.Draw(mask)
    for p,r in zip(points,rotation):
        for h in np.linspace(-4,3.8,6):
            x,y,z=p+h*r[:,1]
            ala=np.cos(np.pi/12)*-z+np.sin(np.pi/12)*abs(x)-108
            dist=max(0,y-(55.2-max(.321594*(-z-111.8099),.315273*ala))-1.6)
            if ala<-3 or z< -210 or dist>10:continue
            x=4*(x+64+.6+dist*.38);z=4*(z+220-.45-dist*.27)
            rad=7.4+dist*.45
            brush.ellipse((x-rad,z-rad,x+rad,z+rad),int(255*np.exp(-.30*dist)))
    shade.write(mask.filter(ImageFilter.GaussianBlur(3.8)).tobytes())
parts=list(modelo())
cap=shell(1,1.78,2.56);body=shell(-1,1.56,5.25)
text=Path('dinamica.js').read_text()
data=np.frombuffer(base64.b64decode(text.split('atob("')[1].split('"')[0]),'<f4').reshape(-1,127)
poses=data[:,1:].reshape(-1,18,7)
hits=json.loads(text.split('choques:')[1].split(',datos:')[0])
impact=next(h for h in hits if h[1]<9<=h[2] and h[5]>-190)
rots=[Slerp(np.arange(len(data)),Rotation.from_quat(p[:,3:])) for p in poses.transpose(1,0,2)]
unit=lambda a:np.array(a)/np.linalg.norm(a)
def render(t,line):
    mark=impact[line+1]
    # Los cambios de plano conservan la fase de los dos juegos de expulsores.
    c0=impact[0]
    f=np.interp(t,[0,2.8,8.2,13,17.5],[8,74,165,400,588]) if not line else np.interp(t,[0,1,5,6.2,8.8,10,14.92],[60,74,168,c0-55,c0+12,c0+45,600])
    k=int(f);d=f-k
    row=data[k]*(1-d)+data[min(k+1,len(data)-1)]*d
    points=row[1:].reshape(18,7)[:,:3]
    a=points[mark]
    section=0 if line or t>=8.2 else 1 if t<2.6 else 2
    if section==1:
        center=a*.7+poses[0,mark,:3]*.3+[0,-3,0]
        eye=[-.26+.09*t,.16,-1]
        size=42-t*2.0
    elif section==2:
        # Corte por el eje de la cápsula, en la misma orientación que la página 81.
        sigue=np.clip((t-6)/2.2,0,1)
        center=np.array([-.2588*105.5,54.5,-.9659*105.5])+sigue*np.array([-1.5,-1.5,-5.5])
        eye=[.9659,.13,-.2588]
        size=33-1.2*(t-2.6)*(t<6)-4.08*(t>=6)
    elif not line and t<13:
        u=(t-8.2)/4.8
        center=[a[0]*(1-u),50-14*u,-128-38*u]
        eye=[-.35,1.7,-.75+.35*u]
        size=88-24*u
    elif not line:
        center=[0,31,-193-.95*(t-13)]
        eye=[-1,1.2,.2-(t-13)*.13]
        size=42+t-12
    elif t<5.4:
        center=[a[0]*.8,57,-103-.6*t]
        eye=[.35,.62,-1]
        size=44-2*t
    elif t<9.6:
        center=.5*(a+points[impact[1]])
        eye=[.07*(t-7),1.25,.36]
        size=34-5*np.sin((t-5.4)*np.pi/4.2)
    else:
        center=[0,max(26,a[1]-2),max(-200,a[2]-2)]
        eye=[1,1.5,.52-.085*(t-10)]
        size=38+(t-10)*1.4
    eye=unit(eye);right=unit(np.cross([0,1,0],eye))
    axes=np.stack([right,np.cross(eye,right),eye])
    rotation=[r(f).as_matrix() for r in rots]
    shadow(points,rotation)
    raw.use();raw.clear(1,1,1,1)
    prog['axes'].write(axes.T.astype('f4',order='C'));prog['eye'].value=tuple(eye)
    prog['center'].value=tuple(center);prog['size'].value=size;prog['section'].value=section
    prog['model'].write(np.eye(3,dtype='f4'))
    for station,mat,mesh in parts:
        if section and station!=10:continue
        prog['origin'].value=(0,float(row[0]) if mat==3 else 0,0)
        prog['mat'].value=mat;mesh.render()
    for i,p in enumerate(points):
        if section and i>=9 or section==2 and 4<i<9:continue
        prog['model'].write(rotation[i].T.astype('f4',order='C'));prog['origin'].value=tuple(p)
        prog['mat'].value=5 if i==mark else 4;cap.render()
        prog['mat'].value=6;body.render()
    final.use();final.clear();tex.use(0);depth.use(1);post['size'].value=size;quad.render(vertices=3)
    return Image.frombytes('RGB',(W,H),final.read(components=3),'raw','RGB',0,-1)
fonts=[ImageFont.truetype('/usr/share/fonts/truetype/liberation/LiberationSans-'+n+'.ttf',sz) for n,sz in [('Bold',24),('Bold',30),('Regular',23)]]
def labeled(t,line):
    img=render(t,line)
    d=ImageDraw.Draw(img)
    if line==0:
        title='Línea 1'
        cue='Contacto del pasador con el cuerpo' if t<2.6 else 'El desvío curvo gira la cápsula' if t<8.2 else 'Convergencia de las dos hileras' if t<13 else 'Salida de cápsulas conformes'
    else:
        title='Línea 2'
        cue='Otra cápsula en la misma descarga' if t<5.4 else 'Contacto entre cápsulas' if t<9.6 else 'Deslizamiento y caída libre'
    d.rectangle((0,H-72,W,H),fill='#f9f9f6')
    d.rectangle((0,H-72,12,H),fill='#b3620c')
    d.text((36,H-34),title,fill='#914b0c',font=fonts[0],anchor='lm')
    d.text((171,H-34),cue,fill='#242827',font=fonts[1],anchor='lm')
    d.text((W-32,H-34),'Simulación 3D   /   Manual 81   ·   Catálogo 113, 117 y 159',fill='#595e5b',font=fonts[2],anchor='rm')
    return img
if __name__=='__main__':
    start=time.time()
    if len(sys.argv)>2:
        for l in range(2):
            for t in [0,2,3.5,4.5,5.5,6.5,7.5,8.5,10,12,14,17][:12-l]:
                im=labeled(t,l);im.resize((480,270)).save(out/f'{l}-{t:04.1f}.jpg',quality=93)
        print('s/f',(time.time()-start)/23)
    else:
        with subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',str(fps),'-i','-','-an','-c:v','libx264','-threads','2','-pix_fmt','yuv420p','-preset','veryfast','-crf','15',str(out/'lote.mp4')],stdin=subprocess.PIPE) as proc:
            for j in range(973):
                line=int(j>=525)
                im=labeled(j/fps-17.5*line,line)
                proc.stdin.write(im.tobytes())
                if j%90==0:print(j,round(time.time()-start,1),flush=True)
        assert proc.returncode==0
