// Sombras de contacto: oscurece los rincones donde una pieza toca a otra. Recibe la escena ya armada y la pinta en pantalla.
// Si el equipo no alcanza, quien la usa la apaga (`activa = false`) y se dibuja directo, sin este paso.
import * as T from 'three';

export function crearSombra(ren) {
  const rt = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, samples: 4, depthTexture: new T.DepthTexture(4, 4) }); rt.depthTexture.type = T.UnsignedIntType;
  const mat = new T.ShaderMaterial({
    uniforms: { tC: { value: rt.texture }, tD: { value: rt.depthTexture }, inv: { value: new T.Matrix4() }, pro: { value: new T.Matrix4() }, res: { value: new T.Vector2() }, radio: { value: 7 }, fuerza: { value: 1 } }, depthTest: false, depthWrite: false, blending: T.NoBlending,
    vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: `varying vec2 u;uniform sampler2D tC;uniform sampler2D tD;uniform mat4 inv,pro;uniform vec2 res;uniform float radio,fuerza;
vec3 pos(vec2 q){vec4 p=inv*vec4(vec3(q,texture2D(tD,q).x)*2.-1.,1.);return p.xyz/p.w;}
void main(){
  vec4 c=texture2D(tC,u);float d=texture2D(tD,u).x,oc=0.;
  if(d<1.&&fuerza>0.){
    vec3 p=pos(u);vec2 e=1./res;
    vec3 a=pos(u+vec2(e.x,0.))-p,b=p-pos(u-vec2(e.x,0.)),f=pos(u+vec2(0.,e.y))-p,g=p-pos(u-vec2(0.,e.y));
    vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(f.z)<abs(g.z)?f:g));
    float giro=6.2831853*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    float ru=radio*pro[1][1]*.5/-p.z;
    for(int i=0;i<18;i++){
      float k=(float(i)+.5)/18.,t=giro+float(i)*2.3999632;vec2 o=vec2(cos(t),sin(t))*k*ru;o.x*=res.y/res.x;
      vec3 v=pos(u+o)-p;float l=length(v);
      oc+=max(0.,dot(v,n)/(l+.001)-.12)*smoothstep(radio*1.6,radio*.35,l);
    }
    oc=clamp(oc/18.*2.1,0.,.72)*fuerza;
  }
  float al=max(c.a,1e-4);gl_FragColor=vec4(c.rgb/al*mix(vec3(1.),vec3(.16,.2,.23),oc),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  gl_FragColor=vec4(gl_FragColor.rgb*c.a,c.a);
}` });
  const esc = new T.Scene(), cam = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1), tam = new T.Vector2(); const h = new T.Mesh(new T.PlaneGeometry(2, 2), mat); h.frustumCulled = false; esc.add(h);
  const s = {
    activa: ren.capabilities.maxSamples >= 4, mat,
    pinta(escena, camara, radio) {
      if (!s.activa) { ren.render(escena, camara); return; }
      ren.getDrawingBufferSize(tam); if (rt.width !== tam.x || rt.height !== tam.y) { rt.setSize(tam.x, tam.y); mat.uniforms.res.value.copy(tam); }
      if (radio) mat.uniforms.radio.value = radio; mat.uniforms.inv.value.copy(camara.projectionMatrixInverse); mat.uniforms.pro.value.copy(camara.projectionMatrix);
      ren.setRenderTarget(rt); ren.clear(); ren.render(escena, camara); ren.setRenderTarget(null); ren.render(esc, cam);
    },
    suelta() { s.activa = false; rt.dispose(); }
  };
  return s;
}
