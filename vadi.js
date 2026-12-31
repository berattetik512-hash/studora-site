/* Studora: tüm ekranlarda ana sayfadaki karlı vadi (WebGL2). Görsel Blender'da çizildi: img/vadi/*.webp, her ışık ayrı bir katman
   (g0–g6 güneşin 7 yeri, et/el/er gökyüzünün üstten, soldan, sağdan ışığı, lam kulübe, yan suda yansıyan gök, su, z uzaklık, a dağ sınırı, ton renk).
   Güneş, ay ve renk hesabı kis.js'ten gelir (kisVadi.scene). İlk kareye kadar o saatin gökyüzü rengi görünür (gokRengi, index.html). Hazır resim ve snow.js yalnızca WebGL yoksa ya da görseller inemediyse çalışır (ks-yok). */
(()=>{
const hero=document.getElementById('an-hero'),V=window.kisVadi;if(!hero||!V||window.KIS)return;
// Boyut değiştiğinde yalnızca kadraj ve dokular değişir. Aynı iki WebGL bağlamını koru.
const genis=matchMedia('(min-width:700px), (min-width:450px) and (max-height:500px)');
function kaynak(TEL){
const YER=window.VADI_YER||(TEL?'img/vadi-tel/':'img/vadi/'),TG=TEL?.72:1.56,TX=TEL?.20:0,ES=TEL?/*OLCUT*/{"koyb":[[0.0322,0.3052],[0.3234,0.3418],[0.4025,0.3708],[0.1394,0.3665]],"oran":0.75581,"ufuk":0.4044,"zirve":0.089,"baca":[0.7143,0.183],"k":{"et":0.8929,"el":0.5808,"er":0.4566,"lam":13.1332,"koy":7.7968,"nol":1.4328,"yan":0.3361},"sirt":[0.291,0.29,0.295,0.296,0.304,0.305,0.305,0.307,0.32,0.319,0.317,0.316,0.316,0.316,0.315,0.318,0.324,0.331,0.337,0.344,0.325,0.326,0.316,0.314,0.29,0.288,0.298,0.295,0.293,0.322,0.311,0.304,0.316,0.301,0.269,0.241,0.195,0.189,0.232,0.264,0.29,0.31,0.356,0.353,0.353,0.356,0.352,0.353,0.359,0.361,0.347,0.337,0.321,0.321,0.328,0.342,0.342,0.324,0.322,0.285,0.288,0.295,0.276,0.265,0.275,0.271,0.272,0.289,0.29,0.316,0.31,0.305,0.304,0.326,0.33,0.341,0.325,0.339,0.343,0.344,0.337,0.339,0.333,0.327,0.333,0.318,0.306,0.309,0.32,0.323,0.333,0.333,0.327,0.312,0.307,0.311,0.328,0.322,0.311,0.305,0.309,0.298,0.288,0.28,0.271,0.262,0.252,0.243,0.233,0.224,0.215,0.206,0.203,0.203,0.204,0.208,0.21,0.211,0.213,0.215,0.215,0.216,0.218,0.218,0.218,0.217,0.218,0.225,0.224,0.225,0.229,0.229,0.231,0.188,0.187,0.185,0.184,0.183,0.184,0.185,0.187,0.252,0.258,0.271,0.283,0.252,0.249,0.23,0.228,0.216,0.19,0.189,0.173,0.164,0.171,0.179,0.202,0.2,0.214,0.206,0.214,0.222,0.237,0.253,0.276,0.264,0.187,0.187,0.184,0.178,0.136,0.136,0.11,0.102,0.089,0.098,0.101,0.11,0.136,0.144,0.149,0.188,0.201,0.209,0.262,0.258,0.261,0.273,0.272,0.255,0.252,0.238]}/*OLCUT-SON*/:/*OLCU*/{"koyb":[[0.4123,0.4502],[0.5467,0.5096],[0.5832,0.5569],[0.4618,0.5499]],"oran":0.21438,"ufuk":0.6115,"zirve":0.112,"baca":[0.7271,0.2513],"k":{"et":0.8251,"el":0.4969,"er":0.5799,"lam":13.2525,"koy":6.05,"nol":0.3127,"yan":0.4921},"sirt":[0.141,0.181,0.204,0.28,0.289,0.359,0.366,0.322,0.305,0.331,0.376,0.413,0.402,0.407,0.446,0.535,0.564,0.561,0.56,0.569,0.563,0.548,0.554,0.558,0.55,0.551,0.552,0.551,0.554,0.569,0.557,0.558,0.555,0.563,0.564,0.551,0.566,0.564,0.563,0.564,0.554,0.563,0.563,0.561,0.564,0.563,0.558,0.564,0.563,0.566,0.563,0.561,0.56,0.566,0.558,0.563,0.561,0.564,0.566,0.564,0.566,0.564,0.551,0.566,0.567,0.558,0.558,0.566,0.567,0.532,0.459,0.423,0.423,0.407,0.413,0.385,0.426,0.431,0.44,0.449,0.472,0.468,0.466,0.466,0.49,0.491,0.478,0.427,0.426,0.426,0.446,0.442,0.331,0.261,0.345,0.449,0.526,0.523,0.528,0.504,0.472,0.477,0.509,0.417,0.418,0.392,0.395,0.399,0.439,0.443,0.461,0.483,0.507,0.499,0.487,0.471,0.455,0.484,0.496,0.455,0.453,0.459,0.452,0.418,0.386,0.351,0.321,0.289,0.284,0.289,0.296,0.303,0.305,0.308,0.308,0.318,0.322,0.259,0.257,0.251,0.252,0.258,0.379,0.36,0.325,0.262,0.235,0.219,0.245,0.281,0.297,0.329,0.38,0.257,0.176,0.133,0.118,0.112,0.134,0.188,0.259,0.296,0.373,0.395,0.341,0.245,0.203,0.137,0.112,0.112,0.112,0.114,0.152,0.203,0.241,0.3,0.261,0.206,0.169,0.153,0.171,0.192,0.176,0.191,0.227,0.259,0.239,0.267,0.3,0.321,0.354,0.414]}/*OLCU-SON*/;
return {YER,TG,TX,ES}}
let TEL=!genis.matches,{YER,TG,TX,ES}=kaynak(TEL),surum=0;
const home=document.getElementById('p-home');let yok=false,kilit=false;
function hazirMi(hazir){
  hero.classList.add('vadi');
  hero.classList.toggle('vg',hazir);
  hero.classList.toggle('ks-var',hazir);
  hero.classList.toggle('ks-yok',!hazir&&(yok||kilit));
  if(!hazir){
    for(const k of ['--ks-alt','--ks-tepe','--ks-ufuk','--sirt'])hero.style.removeProperty(k);
    if(window.gokRengi)gokRengi();
    if(yok||kilit)hero.classList.remove('ks-gunduz');   /* hazır resmin üstünde yazı hep açık renk */
  }
  hero.dispatchEvent(new Event('vadi'));
}

const geri=()=>{yok=true;if(!kilit)hazirMi(false)};
const clamp=(x,a,b)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},calm=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('calm');
const kutu=c=>{const e=document.createElement('span');e.className='ks '+c;e.setAttribute('aria-hidden','true');return e},cv=(k,c)=>{const e=document.createElement('canvas');e.className=c;k.append(e);return e};
const arka=kutu('ks-arka'),on=kutu('ks-ondeki'),cG=cv(arka,'ks-sky'),cY=cv(on,'ks-land');on.insertAdjacentHTML('beforeend','<i class="ks-shade"></i>');const cK=cv(on,'ks-snow'),kx=cK.getContext('2d');
/* gün sayısı dağların önünde, ormanın arkasındadır: dağlar durağan olduğu için dakikada bir arkadaki tuvale çizilir */
const cD=cv(arka,'ks-dag'),dx=cD.getContext('2d');
const opt={antialias:false,alpha:true,premultipliedAlpha:true,powerPreference:'low-power'},A=cG.getContext('webgl2',{...opt,alpha:false}),B=cY.getContext('webgl2',opt);if(!A||!B)return geri();

const BAS='#version 300 es\nprecision highp float;in vec2 p;out vec4 o;',KOSE='#version 300 es\nin vec2 q;out vec2 p;void main(){p=vec2(q.x*.5+.5,.5-q.y*.5);gl_Position=vec4(q,0,1);}';
const GUR=`float h1(vec2 v){v=fract(v*vec2(123.34,456.21));v+=dot(v,v+45.32);return fract(v.x*v.y);}
float gu(vec2 v){vec2 i=floor(v),f=fract(v);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 v){float a=.5,s=0.;for(int i=0;i<6;i++){s+=a*gu(v);v=mat2(1.6,1.2,-1.2,1.6)*v+7.3;a*=.5;}return s;}`;
const GOK=BAS+GUR+`uniform sampler2D ren;uniform vec2 bo;uniform float t,bt,kay,yb,pr,yc,uf,gece,kap,ay_g,gn_g,ak,kuz;uniform vec2 gn,ay,ev;uniform vec3 yan,gr,isik,golge;
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
void main(){float en=bo.x/bo.y;vec2 s=vec2(p.x*en,p.y);float y=clamp(p.y/uf,0.,1.);vec3 c=texture(ren,vec2(y,.5)).rgb;
 vec2 G=vec2(gn.x*en,gn.y),M=vec2(ay.x*en,ay.y);float dg=distance(s,G),da=distance(s,M);
 c=mix(c,yan,clamp(exp(-pow((p.x-gn.x)/.42,2.))*pow(y,1.7)*ak,0.,1.)*.95);
 c+=gr*(.42*exp(-dg*5.)+.30*exp(-dg*16.)+.10*exp(-dg*1.8))*gn_g*pr;
 c+=vec3(.55,.66,.95)*(.20*exp(-da*6.)+.22*exp(-da*22.))*ay_g;
 // yildizlar ve samanyolu
 float gk=gece*(1.-smoothstep(.55,1.,y))*(1.-yc*(1.-smoothstep(.30,.44,p.y)));if(gk>.01){vec2 yp=(s*bo.y+vec2(0.,kay))/yb,d=yp/5.;vec2 i=floor(d),f=fract(d)-.5;float r=h1(i+3.1),b=smoothstep(.965,1.,r);vec2 o2=(vec2(h1(i+9.),h1(i+17.))-.5)*.6;float n=exp(-dot(f-o2,f-o2)*26.)*b*(.65+.35*sin(t*(1.+3.*h1(i+5.))+r*90.));
  vec2 e=vec2(s.x*.55+s.y*1.25,s.y*.8-s.x*.33+.10);float mw=exp(-pow((e.y+.02)/.13,2.))*(.35+.9*fb(e*vec2(3.,6.)));vec2 d2=yp/2.6;float r2=h1(floor(d2));float n2=exp(-dot(fract(d2)-.5,fract(d2)-.5)*14.)*smoothstep(.985-.05*mw,1.,r2)*.5;
  c+=(vec3(.9,.95,1.)*(n*1.25+n2)+vec3(.075,.085,.16)*mw)*gk*(1.-.75*exp(-da*7.)*ay_g);}
 // kuzey isigi
 if(kuz>.01){vec3 k=vec3(0.);float gn2=clamp(kuz-1.,0.,1.);for(int j=0;j<2;j++){float J=float(j);float dal=.60-.13*J+.09*sin(s.x*1.7+t*.045+J*2.1)+.05*sin(s.x*4.1-t*.06+J);float yk=dal*uf-p.y;float pe=.55+.45*gu(vec2(s.x*(13.+9.*J)+sin(s.x*3.+t*.1)*1.4,t*.22+J*9.));float v=smoothstep(-.012,.02,yk)*exp(-max(yk,0.)*(7.+3.*pe-3.4*gn2))*pe*smoothstep(.15-.75*gn2,.75-.2*gn2,gu(vec2(s.x*1.3+J*4.,t*.025)));k+=mix(vec3(.10,.85,.52),vec3(.42,.22,.85),clamp(yk*4.2,0.,1.))*v*(1.-.45*J);}c+=k*kuz*.62;}
 // bulutlar: ince tul ve alcak kume
 float py=1./(1.12-min(y,1.02));vec2 u=vec2((p.x-.5)*en*py*.55,py*1.25)+vec2(bt*.0035,0.);float w=fb(u*1.3+3.);float b1=smoothstep(.62-.26*kap,.98-.15*kap,fb(u*vec2(1.6,4.2)+w*1.7+1.7));float b2=smoothstep(.66-.22*kap,.95-.12*kap,fb(u*vec2(1.15,2.5)+vec2(bt*.002,5.)+w*.9));
 vec2 sg=normalize(G-s+1e-4)*.05;float b3=smoothstep(.66-.22*kap,.95-.12*kap,fb((u+sg)*vec2(1.15,2.5)+vec2(bt*.002,5.)+w*.9));float yk=exp(-dg*1.5);
 vec3 bc=mix(golge,isik,clamp(.50+(b2-b3)*1.5+.45*yk,0.,1.))*(1.+.35*yk*gn_g);float ko=(b1*.42+b2*.80)*smoothstep(.0,.16,p.y+.10)*(1.-smoothstep(.86,1.06,y));c=mix(c,bc,clamp(ko,0.,.86)*mix(1.,.5,gece));
 // gunes ve ay
 float px=1./bo.y;float gd=smoothstep(.043+px*1.5,.043-px*1.5,dg);c=mix(c,vec3(1.35,1.28,1.1)*mix(gr,vec3(1.),.55),gd*gn_g*(1.-.55*ko));
 float R=.040;if(da<R*1.1&&ay_g>.01){vec2 m=(s-M)/R;float r=length(m),z=sqrt(max(0.,1.-r*r));float L=smoothstep(-.08,.22,m.x*ev.x+z*ev.y);float dn=1.-.24*smoothstep(.45,.72,fb(m*1.7+4.))-.10*fb(m*6.);c=mix(c,vec3(.98,.98,1.)*dn*(.04+1.02*L),smoothstep(1.,1.-2.*px/R,r)*ay_g*(1.-.6*ko));}
 c=clamp(c,0.,1.);c+=(h1(p*bo+.37)-.5)/255.*1.4;o=vec4(c,1.);}`;
const YERF=BAS+GUR+`uniform sampler2D a_,g0,g1,m0,m1,et,el,er,lam,koy,nol,yan_,su,z_,ton,say_;uniform vec4 sy;uniform vec3 syg;uniform float sya,syp;uniform vec4 kes;uniform vec3 kamera;uniform vec2 bo,fa;uniform float t,gw,mw,ex,lp,kp,np,sg,mi,al,gx,yakin,uf,yay;uniform vec3 hlk[4];uniform vec3 S,M,U,L,R,F,gy,gya;uniform float ol[7],oe[7];
float LB=0.;float q(sampler2D s,vec2 u,float k){float v=texture(s,u,-.8+LB).r;v=max(v+clamp((v-texture(s,u,1.3+LB).r)*.55,-.09,.09),0.);return v*v*k;}
float hale(sampler2D s,vec2 u){float a=textureLod(s,u,4.).r,b=textureLod(s,u,5.6).r;return a*a*.7+b*b;}
void main(){vec2 u=vec2(mix(kes.x,kes.z,p.x),mix(kes.y,kes.w,p.y));vec4 N=vec4(0.);
 if(sya>.001){vec2 n=(p-sy.xy)/sy.zw;if(n.x>0.&&n.y>0.&&n.x<1.&&n.y<1.){float k=texture(say_,n).r*(1.-.15*smoothstep(.62,1.,(n.y-syp)/(1.-2.*syp))),g=(textureLod(say_,n,3.4).r+textureLod(say_,n,4.6).r)*.27;N=vec4(syg*g*(1.-k)+k,k+g*(1.-k))*sya;}}
 if(u.y<.004){o=N;return;}if(kamera.z>0.){LB=yay*clamp((u.y-.90)*32.,0.,5.);u.y=min(u.y,.925);}else u.y=min(u.y,1.996-u.y);
 float zz=texture(z_,u).r;
 /* tanıtımda kamera öne gider: yakındaki ağaçlar ufuk noktasından dışa açılır, dağlar yerinde kalır */
 if(fa.y>.0005){vec2 c0=vec2(mix(kes.x,kes.z,.5),uf),u0=u;for(int i=0;i<4;i++){float d=1.-zz;u=c0+(u0-c0)*(1.-fa.y*d*d);zz=texture(z_,u).r;}}
 u.x+=fa.x*(1.-zz)*(1.-zz);float w=texture(su,u).r;
 float hr=0.;if(w>.02&&u.y>uf+.01){float dz=5.2/((u.y-uf)*kamera.x);vec2 yr=vec2(((u.x-.5)*kamera.y+kamera.z)*dz,dz);   /* tıklanan yerden yayılan halkalar: suyun üstünde gerçek ölçüde */
  for(int i=0;i<4;i++){float s=hlk[i].z;if(s<0.)continue;vec2 d=yr-hlk[i].xy;float r=length(d),R=s*3.4,e=(r-R*.72)/(.5+R*.28),g=exp(-e*e)*exp(-s*.62)*smoothstep(0.,.12,s);hr+=sin((r-R)*4.2)*g;}
  u.y+=hr*.0065*w;}
 if(w>.02){float yk=smoothstep(.62,.95,u.y);float d=(gu(vec2(u.x*150.,u.y*520.-t*.55))-.5)+(gu(vec2(u.x*70.+t*.12,u.y*240.+t*.3))-.5);vec2 v=u+vec2(d*.0016,d*.0022)*(.5+yk)*w;if(texture(su,v).r>.3)u=v;}
 float a=texture(a_,u,-.6).r*smoothstep(.006,.016,u.y);float yk_=1.-smoothstep(.50,.56,zz);if(yakin>.5)a*=yk_;N*=1.-a*yk_;if(a<.004){o=N;return;}
 vec3 c=q(et,u,oe[0])*U+q(el,u,oe[1])*L+q(er,u,oe[2])*R;
 float gu_=mix(q(g0,u,1.),q(g1,u,1.),gw);c+=gu_*S*al;c+=mix(q(m0,u,1.),q(m1,u,1.),mw)*M;
 c*=texture(ton,u,LB).rgb*2.;
 float y=q(yan_,u,oe[4]);vec3 yg=mix(gy,gya,exp(-pow((p.x-gx)/.2,2.)));c+=y*yg;
 vec3 sr=vec3(1.9,1.0,.36);float pr=.86+.14*sin(t*2.1+6.283*h1(floor(u*vec2(700.,150.))));
 vec3 tk=mix(vec3(1.),texture(ton,u).rgb*2.,.75);c+=(q(lam,u,oe[3])*lp*.82*tk+q(koy,u,oe[5])*kp*.9*tk+q(nol,u,oe[6])*np*pr)*sr*(1.-.30*w);
 float hl=hale(lam,u)*oe[3]*lp+hale(koy,u)*oe[5]*kp+hale(nol,u)*oe[6]*np;c+=hl*sr*.10;
 c*=1.+clamp(hr,-1.,1.)*.42;c+=max(hr,0.)*(yg*.34+vec3(.02,.03,.05));
 c=1.-exp(-1.22*c*ex);
 float f=1.-exp(-pow(zz*2.3,1.6)*sg);float al2=mi*smoothstep(.30,.52,u.y)*(1.-smoothstep(.66,.90,u.y))*(.45+.9*fb(vec2(u.x*7.+t*.012,u.y*16.)))*smoothstep(.03,.16,zz+.10);f=1.-(1.-f)*(1.-clamp(al2,0.,.85));
 c=mix(c,F,f);c=pow(clamp(c,0.,1.),vec3(1./2.2));c+=(h1(p*bo+.7)-.5)/255.*1.4;o=N+vec4(c*a,a)*(1.-N.a);}`;
function prog(g,f){const P=g.createProgram();for(const[t,k]of[[g.VERTEX_SHADER,KOSE],[g.FRAGMENT_SHADER,f]]){const s=g.createShader(t);g.shaderSource(s,k);g.compileShader(s);if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s));g.attachShader(P,s)}g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw Error(g.getProgramInfoLog(P));g.useProgram(P);
  const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const l=g.getAttribLocation(P,'q');g.enableVertexAttribArray(l);g.vertexAttribPointer(l,2,g.FLOAT,false,0,0);
  const U={};for(let i=0,n=g.getProgramParameter(P,g.ACTIVE_UNIFORMS);i<n;i++){const a=g.getActiveUniform(P,i),ad=a.name.replace('[0]','');U[ad]=g.getUniformLocation(P,a.name)}
  return(ad,v)=>{const u=U[ad];if(!u)return;if(ad==='ol'||ad==='oe')g.uniform1fv(u,v);else if(ad==='hlk')g.uniform3fv(u,v);else if(typeof v==='number')g.uniform1f(u,v);else g['uniform'+v.length+'f'](u,...v)};}
let UA,UB,ren;
const TEX=['a_','g0','g1','m0','m1','et','el','er','lam','koy','nol','yan_','su','z_','ton','say_'];
function programlar(gl){
 if(!gl||gl===B){
  UB=prog(B,YERF);
  const P=B.getParameter(B.CURRENT_PROGRAM);TEX.forEach((n,i)=>{const l=B.getUniformLocation(P,n);l&&B.uniform1i(l,i)});}
 if(!gl||gl===A){
  UA=prog(A,GOK);
  A.uniform1i(A.getUniformLocation(A.getParameter(A.CURRENT_PROGRAM),'ren'),0);
  ren=A.createTexture();A.bindTexture(A.TEXTURE_2D,ren);for(const[k,v]of[[A.TEXTURE_MIN_FILTER,A.LINEAR],[A.TEXTURE_MAG_FILTER,A.LINEAR],[A.TEXTURE_WRAP_S,A.CLAMP_TO_EDGE],[A.TEXTURE_WRAP_T,A.CLAMP_TO_EDGE]])A.texParameteri(A.TEXTURE_2D,k,v);
 }
}
try{programlar()}catch(e){console.warn('Vadi',e);return geri()}

/* ---------- görseller: yalnızca o saatin gerektirdiği katmanlar iner ---------- */
const KT=new Map(),HZ={},hz=ad=>{if(HZ[ad]||ad[0]!=='g')return HZ[ad];const i=+ad[1];for(let u=1;u<7;u++){const t=HZ['g'+(i-u)]||HZ['g'+(i+u)];if(t)return t}};   /* HZ: inenler; hz: inmemiş ışık katmanının yerine en yakını */
const katman=ad=>{if(KT.has(ad))return KT.get(ad);const tur=surum,p=new Promise((ok,no)=>{const im=new Image();im.decoding='async';let timer;
    const fail=err=>{
      clearTimeout(timer);im.onload=im.onerror=null;
      if(tur!==surum)return ok(null);
      KT.delete(ad);no(err)
    };
    timer=setTimeout(()=>fail(Error('Katman zaman aşımı: '+ad)),15000);
    im.onerror=()=>fail(Error('Katman yüklenemedi: '+ad));
    im.onload=()=>{clearTimeout(timer);if(tur!==surum)return ok(null);
    try{const T=B.createTexture(),renk=ad==='ton';B.activeTexture(B.TEXTURE15);B.bindTexture(B.TEXTURE_2D,T);B.pixelStorei(B.UNPACK_ALIGNMENT,1);B.pixelStorei(B.UNPACK_COLORSPACE_CONVERSION_WEBGL,B.NONE);
    B.texImage2D(B.TEXTURE_2D,0,renk?B.RGB8:B.R8,renk?B.RGB:B.RED,B.UNSIGNED_BYTE,im);B.generateMipmap(B.TEXTURE_2D);B.texParameteri(B.TEXTURE_2D,B.TEXTURE_MIN_FILTER,B.LINEAR_MIPMAP_LINEAR);B.texParameteri(B.TEXTURE_2D,B.TEXTURE_MAG_FILTER,B.LINEAR);B.texParameteri(B.TEXTURE_2D,B.TEXTURE_WRAP_S,B.CLAMP_TO_EDGE);B.texParameteri(B.TEXTURE_2D,B.TEXTURE_WRAP_T,B.CLAMP_TO_EDGE);T.im=im;HZ[ad]=T;bag.say_=null;ok(T)}catch(e){fail(e)}};im.src=typeof YER==='object'?YER[ad]:YER+ad+'.webp?v=4'});KT.set(ad,p);return p};
const agir=s=>{const q=clamp(s,0,1)*6,i=Math.min(5,q|0),t=q-i;return[i,t*t*(3-2*t)]};
let bag={};const tak=(n,t)=>{if(bag[n]!==t){bag[n]=t;B.activeTexture(B.TEXTURE0+TEX.indexOf(n));B.bindTexture(B.TEXTURE_2D,t)}};
async function bagla(L){const T=await Promise.all(L.map(([n,ad])=>katman(ad).then(t=>[n,t])));return()=>T.forEach(([n,t])=>tak(n,t))}

/* ---------- yerleşim ---------- */
let G=null;
/* n: görselin yüksekliğine göre görünen pay. Görsel alta dayanır, artan yükseklik gökyüzüne kalır; çok geniş ekranda alttan da biraz kırpılır */
const kadraj=(W,H)=>{
  const h=H-26;
  // Orta genişlikte ev ve göl küçülmesin. Boş kalan yüksekliği gökyüzü doldurur.
  const pay=TEL?1:clamp(W/((H-26)*3.75),.62,1);
  const n=h*pay/W/ES.oran,y0=Math.min(1-n,TEL?.06:.14),x0=(1-pay)*.56;
  return [y0,y0+n*H/h,x0,x0+pay]
};
function olc(){const W=hero.offsetWidth,H=hero.offsetHeight;if(!W||!H)return null;const dp=Math.min(devicePixelRatio||1,TEL?2.5:1.75,Math.sqrt(3.4e6/(W*H))),[y0,y1,x0,x1]=kadraj(W,H);
  const g={W,H,dp,x0,x1,y0,y1,uf:clamp((ES.ufuk-y0)/(y1-y0),.35,1)};if(!G||G.W!==W||G.H!==H||G.dp!==dp){for(const c of[cG,cY,cK]){const k=TEL&&c===cG?dp*.6:dp;c.width=Math.round(W*k);c.height=Math.round(H*k)}A.viewport(0,0,cG.width,cG.height);B.viewport(0,0,cY.width,cY.height)}
  /* sayı yalnızca dibinden dağa batar */
  const S_=ES.sirt,a=x0+hero.querySelector('.an-now').offsetLeft/W*(x1-x0),b=Math.min(1,a+220/W*(x1-x0));let m=1;for(let i=Math.floor(a*S_.length);i<=Math.min(S_.length-1,b*S_.length);i++)m=Math.min(m,S_[i]);hero.style.setProperty('--sirt',Math.round((m-y0)/(y1-y0)*H));return G=g}

/* ---------- ışık ---------- */
let Q=null,sabit=null,is_=0,oto=0,film=null;const l3=c=>c.map(v=>v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)),kar3=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),carp=(a,k)=>a.map(v=>v*k);
const gx=s=>.36+.60*Math.pow(s,1.25),gy=(s,h,g)=>{const u=g.uf*.80;return u-(u-(g.tepe||.17))*Math.pow(Math.sin(Math.PI*clamp(s,0,1)),g.dik||.8)};
/* tanıtım finalinde güneş ya da ay gün sayısının etiketine denk gelirse yanına kayar */
const kac=(y,k)=>k&&k.g&&Math.abs(y-k.y)<k.r?y+(k.h-y)*k.g:y;
/* k: güneş ya da ay ne kadar sağdan yürür (tanıtımda soldaki yazının üstüne binmesin) */
const yana=(s,k)=>gx(s)+(k?(.62+.32*clamp(s,0,1)-gx(s))*k:0);
/* o anın (q) ışığını ve kadrajı (g) gölgelendiricilere yazar */
const RAMPA=new Uint8Array(256*3),KOYU=[.055,.15,.46];
function isik(q,g){const P=q.p;for(let i=0;i<256;i++){const y=i/255,st=[0,.42,.76,1.001];let k=0;while(k<2&&y>=st[k+1])k++;const u=(y-st[k])/(st[k+1]-st[k]),c=V.lab(P.lab[k].map((v,j)=>v+(P.lab[k+1][j]-v)*u));const ko=(g.koyu||0)*(1-sm(.12,g.koyuD||.72,y));for(let j=0;j<3;j++)RAMPA[i*3+j]=clamp(c[j]+(KOYU[j]-c[j])*ko,0,1)*255}
  A.bindTexture(A.TEXTURE_2D,ren);A.pixelStorei(A.UNPACK_ALIGNMENT,1);A.texImage2D(A.TEXTURE_2D,0,A.RGB8,256,1,0,A.RGB,A.UNSIGNED_BYTE,RAMPA);
  const h=q.h,gun=sm(-3.2,.6,h),wc=sm(2,22,h),ka=cG.width/g.W,kb=cY.width/g.W,ba=g.film?Math.round(g.H*ka):cG.height,bb=g.film?Math.round(g.H*kb):cY.height,SX=yana(q.s,g.gunX),SY=kac(gy(q.s,h,g)+(h<2?(2-h)*.012:0),g.kac),MX=yana(q.moon.s,g.ayX),MY=kac(gy(q.moon.s,q.moon.alt,g),g.kac),ph=q.moon.ph;
  A.viewport(0,cG.height-ba,cG.width,ba);B.viewport(0,cY.height-bb,cY.width,bb);
  UA('bo',[cG.width,ba]);UA('kay',(g.kay||0)*ka);UA('yb',g.yb||1);UA('uf',g.uf);UA('gece',q.night);UA('kap',q.cloud*(g.bulut||1));UA('gn',[SX,SY]);UA('gn_g',gun);UA('ay',[MX,MY]);UA('ay_g',q.mv);UA('ev',[Math.sin(ph),-Math.cos(ph)]);UA('yan',P.sky[4]);UA('ak',sm(-9,-2,h)*(1-.55*wc));UA('gr',kar3([1,.62,.34],[1,.96,.86],wc));UA('pr',g.parla||1);UA('yc',g.yc||0);UA('kuz',q.night*sm(-14,-22,h)*(q.cloud<.9?1:.6)*(g.kuz||1));
  UA('isik',kar3(P.sky[4],[1,1,1],.18+.62*wc+.05*q.night));UA('golge',kar3(P.sky[2],P.sky[1],.35));
  const T=q.top,sis=l3(kar3(P.sky[3],P.sky[2],.42));
  UB('bo',[cY.width,bb]);UB('kamera',[ES.oran*TG,TG,TX]);UB('kes',[g.x0||0,g.y0,g.x1||1,g.y1]);UB('ex',P.ex*(1+.28*sm(14,6,h)*sm(-1,4,h)));UB('oe',[ES.k.et,ES.k.el,ES.k.er,ES.k.lam,ES.k.yan,ES.k.koy,ES.k.nol]);UB('S',carp(q.sunC,1.75));UB('al',sm(-1.6,2.2,h));UB('M',carp(q.moonC,1.5));UB('U',carp(T,.86));UB('L',carp(q.left,1.5));UB('R',carp(q.right,1.5));
  UB('uf',ES.ufuk);UB('yay',g.yay||0);UB('F',sis);UB('sg',.17*P.fog*(1+.4*(1-wc)));UB('mi',q.mist*.85);UB('gy',carp(l3(kar3(P.sky[1],P.sky[2],.5)),1.25));UB('gya',carp(l3(kar3(P.sky[3],P.sky[4],.7)),1.3));UB('gx',SX)}
/* uzak dağları gün sayısının arkasındaki tuvale çizer, ön tuvalde yalnızca yakın manzara kalır */
function daglar(){if(cD.width!==cY.width||cD.height!==cY.height){cD.width=cY.width;cD.height=cY.height}UB('yakin',0);B.drawArrays(B.TRIANGLES,0,3);dx.globalCompositeOperation='copy';dx.drawImage(cY,0,0);UB('yakin',1)}
const katmanlar=(i0,j0)=>[['a_','a'],['g0','g'+i0],['g1','g'+(i0+1)],['m0','g'+j0],['m1','g'+(j0+1)],...['et','el','er','lam','koy','nol','yan','su','z'].map(n=>[n==='yan'||n==='z'?n+'_':n,n]),['ton','ton']];
const goster=()=>{yok=false;if(!hero.classList.contains('vg'))hazirMi(true)};
function sifirla(){
  ++surum;++is_;deneme=0;
  cancelAnimationFrame(raf);raf=0;
  KT.clear();
  for(const key of Object.keys(HZ)){B.deleteTexture(HZ[key]);delete HZ[key]}
  bag={};G=Q=YR=TN=null;DU=[];PR.length=KU.length=YZ.length=0;HL.fill(-1);
  hazirMi(false);
}
function kadrajSec(){
  if(TEL===!genis.matches)return;
  sifirla();
  TEL=!genis.matches;
  ({YER,TG,TX,ES}=kaynak(TEL));
  yerYukle();
}
/* açılış ekranı dururken ana ekranın katmanları önden iner: vadi, sayfa göründüğünde hazır olur */
function onden(){if(!document.documentElement.classList.contains('boot')||!/^#?(home)?$/.test(location.hash))return;kadrajSec();
  const q=V.scene(sabit||new Date()),i=agir(q.s)[0];for(const[,ad]of katmanlar(i,q.mv>.02?agir(q.moon.s)[0]:i))katman(ad).catch(()=>{})}
/* yakin: tanıtımdan dönüş; o saatin ışık katmanı daha inmediyse en yakınıyla hemen çizilir, inince yenilenir */
async function guncelle(yakin){
  if(film||kilit||A.isContextLost()||B.isContextLost())return;
  if(!hero.offsetWidth)return onden();
  kadrajSec();
  const b=++is_,q=V.scene(sabit||new Date()),[i0,gw]=agir(q.s),[j0,mw]=agir(q.moon.s),L=katmanlar(i0,q.mv>.02?j0:i0);
  if((yakin||Q)&&L.every(k=>hz(k[1]))){L.forEach(([n,ad])=>tak(n,hz(ad)));if(!L.every(k=>HZ[k[1]]))bagla(L).then(yenile,()=>{})}
  else{
    let kur;
    try{kur=await bagla(L)}catch(e){if(b===is_&&!film&&!kilit)throw e;return}
    if(b!==is_||film||kilit||TEL===genis.matches)return;
    kur()
  }
  const g=olc();if(!g)return;
  isik(q,g);UB('gw',gw);UB('mw',mw);UB('fa',[0,0]);
  {const o=q.lamp*1.5;if((o>.5)!==(oto>.5))for(const k in ISK)ISK[k].h=null;oto=o}   /* gün dönünce ışıklar yine saate uyar */
  if(!Q||calm())for(const k in ISK)if(ISK[k].h==null)ISK[k].v=oto;
  Q=q;UB('t',40);isikYaz();daglar();
  goster();murekkep();ciz(performance.now()/1000)}
/* karın üstündeki yazı: kar aydınlıksa koyu, değilse açık */
const O=document.createElement('canvas').getContext('2d',{willReadFrequently:true});O.canvas.width=64;O.canvas.height=16;
function murekkep(){const g=G;ciz(0,true);O.clearRect(0,0,64,16);const y=cY.height-120*g.dp;try{O.drawImage(cY,cY.width*(TEL?.05:.13),y,cY.width*(TEL?.45:.24),88*g.dp,0,0,64,16)}catch(e){return}const d=O.getImageData(0,0,64,16).data;let s=0,r=[0,0,0];const L=[];for(let i=0;i<d.length;i+=4){const v=l3([d[i]/255,d[i+1]/255,d[i+2]/255]);L.push(.2126*v[0]+.7152*v[1]+.0722*v[2]);for(let j=0;j<3;j++)r[j]+=d[i+j]}
  s=L.sort((a,b)=>a-b)[L.length*.6|0];const gu=s>(TEL?.30:.21),st=hero.style,px='rgb('+r.map(v=>Math.round(v/L.length)).join(',')+')',c=Q.p.sky[0].map(v=>Math.round(v*255)).join(',');hero.classList.toggle('ks-gunduz',gu);st.setProperty('--ks-alt',(gu||s<.09?0:Math.min(.62,1-Math.pow(.09/s,.4545))).toFixed(3));st.setProperty('--ks-tepe','rgb('+c+')');st.setProperty('--ks-ufuk',px);
  const home=document.getElementById('p-home');home.style.setProperty('--s1','rgb('+c+')')}
function ciz(t,yalniz){if(!Q||!G)return;isikYaz();UB('t',t);B.drawArrays(B.TRIANGLES,0,3);if(!yalniz){UA('t',t);UA('bt',film?film.bt:t);A.drawArrays(A.TRIANGLES,0,3)}}

/* ---------- kar ve baca dumanı ---------- */
let TN=null,DU=[],dt_=0,sira_=0;const nokta=(()=>{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),r=x.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.75)');r.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=r;x.fillRect(0,0,32,32);return c})();
function kar(dt,t,bos){const{W,dp}=G,H=G.kh||G.H,R=Math.random;kx.setTransform(dp,0,0,dp,0,0);kx.clearRect(0,0,W,H);if(!TN||TN.W!==W){TN=Array.from({length:Math.round(clamp(W*H/9000,40,110)*Q.flake)},(_,i)=>{const z=i%10<5?0:i%10<9?1:2;return{x:R()*W,y:R()*H,r:[1.1,1.9,3.4][z]*(.8+R()*.4),a:[.45,.62,.5][z],v:[13,24,42][z]*(.8+R()*.4),s:6+R()*12,f:.25+R()*.45,p:R()*6.3,z:[.4,.7,1][z]}});TN.W=W;for(let i=0;i<180;i++)kar(.04,i*.04,1)}   /* ilk karede duman hazır */
  const rz=Math.sin(t*.13)*5+8;
  {const x0=G.x0||0,zm=1/((G.x1||1)-x0),XB=v=>(v-x0)*zm*W,YB=v=>(v-G.y0)/(G.y1-G.y0)*G.H,k=(TEL?W/690:W/1500)*zm,c=Q.hour<10||Q.hour>16.5?1:.5;dt_-=dt;
   if(dt_<=0&&c){dt_=.42;DU.push({a:0,x:0,y:0,s:R()*6,b:ES.baca,o:1});sira_=(sira_+1)%4;const K=ES.koyb||[];K[sira_]&&DU.push({a:0,x:0,y:0,s:R()*6,b:K[sira_],o:.5})}
   const ac=Q.h>-4;for(const d of DU){d.a+=dt;if(d.a<0)continue;const b=d.b||ES.baca,q=d.o||1,u=d.a/7;d.y-=dt*(11-u*4)*k*q;d.x+=dt*(rz*.55+Math.sin(d.a*1.2+d.s)*2)*k*q;const r=(2.6+u*15)*k*q;kx.globalAlpha=c*(ac?.20:.10)*(q<1?1.5:1)*Math.sin(Math.PI*Math.min(1,u*.95+.05));kx.drawImage(nokta,XB(b[0])+d.x-r,YB(b[1])+d.y-r,r*2,r*2)}DU=DU.filter(d=>d.a<7)}if(bos)return;
  for(const f of TN){f.y+=f.v*dt;f.x+=rz*f.z*dt;if(f.y>H+4){f.y=-4;f.x=R()*W}if(f.x>W+4)f.x=-4;const x=f.x+Math.sin(t*f.f+f.p)*f.s,e=clamp(Math.min(f.y,H-f.y)/22,0,1),r=f.r*1.25;kx.globalAlpha=f.a*e;kx.drawImage(nokta,x-r,f.y-r,r*2,r*2)}kx.globalAlpha=1}

/* ---------- dokununca: ev ve köyün ışıkları yanıp söner, suda halka yayılır, çamdan kar dökülür, gökte yıldız kayar ya da kuşlar geçer ---------- */
const ISK={lam:{v:0,h:null},koy:{v:0,h:null},nol:{v:0,h:null}},HL=new Float32Array(12).fill(-1),PR=[],KU=[],YZ=[];let hn=0,YR=null;
const isikYaz=()=>{UB('lp',ISK.lam.v);UB('kp',ISK.koy.v);UB('np',ISK.nol.v);UB('hlk',HL)};
const isikYuru=dt=>{for(const k in ISK){const e=ISK[k],h=e.h==null?oto:e.h;e.v+=(h-e.v)*Math.min(1,dt*3.4);if(Math.abs(h-e.v)<.004)e.v=h}for(let i=2;i<12;i+=3)if(HL[i]>=0){HL[i]+=dt;if(HL[i]>6)HL[i]=-1}};
function yerYukle(){const tur=surum,im=new Image();im.onload=()=>{if(tur!==surum)return;const c=document.createElement('canvas'),x=c.getContext('2d',{willReadFrequently:true});c.width=im.width;c.height=im.height;x.drawImage(im,0,0);try{YR={w:im.width,h:im.height,d:x.getImageData(0,0,im.width,im.height).data}}catch(e){}};im.src=typeof YER==='object'?YER.yer:YER+'yer.png?v=4'}
yerYukle();
const konum=(x,y)=>[(G.x0||0)+x/G.W*((G.x1||1)-(G.x0||0)),G.y0+y/G.H*(G.y1-G.y0)],ne=(x,y)=>{if(!YR||!G)return 0;const[u,v]=konum(x,y);if(v<0)return 0;const X=clamp(u*YR.w|0,0,YR.w-1),Y=clamp(v*YR.h|0,0,YR.h-1);return Math.round(YR.d[(Y*YR.w+X)*4]/28)};
const AD={5:'lam',6:'koy',7:'nol'},yerel=e=>{const b=hero.getBoundingClientRect();return[e.clientX-b.left,e.clientY-b.top]},bosmu=e=>!e.target.closest('button,a,input,[role=button]');
hero.addEventListener('click',e=>{if(!Q||!G||!hero.classList.contains('vadi')||!bosmu(e))return;const[x,y]=yerel(e),n=ne(x,y),R=Math.random;
  if(AD[n]){const i=ISK[AD[n]];i.h=(i.h==null?oto:i.h)>.5?0:1.6;if(calm()){i.v=i.h;ciz(40)}return}if(calm())return;
  if(n===4){const[u,v]=konum(x,y),d=5.2/((v-ES.ufuk)*ES.oran*TG);HL.set([((u-.5)*TG+TX)*d,d,0],hn*3);hn=(hn+1)%4}
  else if(n===8)for(let i=0;i<5;i++)DU.push({a:-i*.16,x:0,y:0,s:R()*6});
  else if(n===2)for(let i=0;i<34;i++)PR.push({x:x+(R()-.5)*34,y:y+(R()-.5)*22,vx:(R()-.5)*10,vy:4+R()*16,r:.8+R()*1.7,a:0,o:1.1+R()*.8,g:46});
  else if(n===3)for(let i=0;i<20;i++)PR.push({x:x+(R()-.5)*12,y,vx:(R()-.5)*52,vy:-14-R()*34,r:.8+R()*1.6,a:0,o:.6+R()*.5,g:95});
  else if(Q.night>.45){if(YZ.length<3)YZ.push({x,y,a:0,v:330+R()*120,e:.30+R()*.16})}
  else if(KU.length<16){const m=5+(R()*3|0);for(let i=0;i<m;i++)KU.push({x:x-(i+1>>1)*15-R()*4,y:y+(i%2?1:-1)*(i+1>>1)*6+R()*3,a:0,v:44,f:R()*6,s:3.6+R()*1.1})}});
hero.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!G||!hero.classList.contains('vadi'))return;const n=bosmu(e)?ne(...yerel(e)):0,c=n>=4?'pointer':'';if(hero.style.cursor!==c)hero.style.cursor=c},{passive:true});
function etki(dt,t){if(!PR.length&&!YZ.length&&!KU.length)return;const{H,W}=G,gun=Q.h>-4;
  for(const p of PR){p.a+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=1-dt*1.2;kx.globalAlpha=(gun?.95:.6)*clamp(1-p.a/p.o,0,1);kx.drawImage(nokta,p.x-p.r*1.4,p.y-p.r*1.4,p.r*2.8,p.r*2.8)}
  for(const y of YZ){y.a+=dt;y.x+=y.v*dt;y.y+=y.v*y.e*dt;if(ne(y.x,y.y)!==0)y.a=Math.max(y.a,.95);const g=Math.sin(Math.PI*clamp(y.a/1.15,0,1)),L=88*g,x0=y.x-L,y0=y.y-L*y.e,l=kx.createLinearGradient(y.x,y.y,x0,y0);l.addColorStop(0,'rgba(255,255,255,.95)');l.addColorStop(1,'rgba(190,210,255,0)');kx.globalAlpha=g;kx.strokeStyle=l;kx.lineWidth=1.5;kx.lineCap='round';kx.beginPath();kx.moveTo(y.x,y.y);kx.lineTo(x0,y0);kx.stroke();kx.drawImage(nokta,y.x-3,y.y-3,6,6)}
  kx.strokeStyle=gun?'#1d2748':'#c9d4f5';kx.lineWidth=1.25;for(const k of KU){k.a+=dt;k.x+=k.v*dt;k.y+=(Math.sin(k.a*.9+k.f)*3-5)*dt;const f=Math.sin(k.a*8+k.f)*k.s*.55,s=k.s;kx.globalAlpha=.8*clamp(k.a/.5,0,1)*clamp((9-k.a)/1.5,0,1);kx.beginPath();kx.moveTo(k.x-s,k.y-f);kx.quadraticCurveTo(k.x-s*.4,k.y-f*.5-1,k.x,k.y);kx.quadraticCurveTo(k.x+s*.4,k.y-f*.5-1,k.x+s,k.y-f);kx.stroke()}
  kx.globalAlpha=1;for(const L of[PR,YZ,KU])for(let i=L.length;i--;){const o=L[i];if(o.a>(L===PR?o.o:L===YZ?1.15:9)||o.x>W+30||o.y>H+20)L.splice(i,1)}}

/* ---------- döngü: görünürken, saniyede en çok 30 kare ---------- */
let raf=0,son=0,gor=true,fx=0,hx=0,say=0,ort=33,yavas=false;
/* telefonda su ve bulutlar saniyede 15, kar 30 kare; cihaz yetişemiyorsa manzara durur, yalnızca kar yağar */
const hareket=()=>{for(const k in ISK)if(ISK[k].v!==(ISK[k].h==null?oto:ISK[k].h))return true;for(let i=2;i<12;i+=3)if(HL[i]>=0)return true;return false};const t0=performance.now();
function kare(n){raf=0;if(film||document.hidden||!gor||calm()||!Q||!hero.offsetWidth)return;raf=requestAnimationFrame(kare);if(n-son<30)return;const dt=Math.min(.06,(n-son)/1000);if(n-son<400)ort+=(n-son-ort)*.04;son=n;if(++say>60&&ort>62)yavas=true;const canli=hareket();fx+=(hx-fx)*.05;UB('fa',[fx*.0035,0]);const t=(n-t0)/1000;isikYuru(dt);if(canli||!yavas&&(!TEL||say%2))ciz(t+40);kar(dt,t);etki(dt,t)}
let tekrar=0,deneme=0;
const basla=()=>{if(!raf&&Q&&!film&&!calm())raf=requestAnimationFrame(kare)};
function yenile(){
  clearTimeout(tekrar);
  return guncelle().then(()=>{if(Q)deneme=0;basla()},e=>{
    if(!Q&&(deneme>=3||navigator.onLine===false))geri();   /* yeniden denenirken resim araya girmez */
    if(document.hidden||navigator.onLine===false)return;
    if(deneme<3)tekrar=setTimeout(yenile,1200*2**deneme++);
    else console.warn('Vadi',e);
  });
}
addEventListener('online',()=>{deneme=0;yenile()});
addEventListener('pageshow',e=>{if(e.persisted)yenile()});
new IntersectionObserver(e=>{gor=e[e.length-1].isIntersecting;gor&&basla()}).observe(hero);
hero.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')hx=e.clientX/innerWidth-.5},{passive:true});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)yenile()});addEventListener('hashchange',()=>{const h=location.hash;if(!h||h==='#'||h==='#home')setTimeout(()=>{if(!G||G.W!==hero.offsetWidth||G.H!==hero.offsetHeight||TEL===genis.matches)yenile();else basla()},60)});
setInterval(()=>{if(!document.hidden&&!sabit)yenile()},60000);
hero.prepend(arka);hero.querySelector('.an-cd').after(on);
// Tanıtımın kamerası ekran değiştirirken kadrajı yarıda değiştirme.
const filmUygun=()=>!yok&&TEL!==genis.matches&&TEL===!window.PC;
/* ---------- film: ilk açılıştaki tanıtım (tanitim.js) aynı manzarayı tam ekran, istediği saatte ve kadrajda çizer ---------- */
const TEMEL=['a','ton','et','el','er','lam','koy','nol','yan','su','z'];
V.film={
  /* olur: bu pencerede 3B vadi gösterilir mi; var: manzaranın kendisi ve en az bir ışık katmanı indi mi */
  olur:filmUygun,var:()=>filmUygun()&&hero.offsetWidth>0&&TEMEL.every(n=>HZ[n])&&!!hz('g3'),
  /* güneşin yedi yeri de iner (ana ekran yalnızca o saatin iki katmanını indirir). Söz, açılışın gerektirdiği manzara ve şafak ayı inince tutulur; kalanlar arkadan iner */
  yukle(){const al=L=>Promise.all(L.map(ad=>katman(ad))),b=al([...TEMEL,'g5','g6']),son=()=>{al(['g0','g1','g2','g3','g4']).catch(()=>{})};b.then(son,son);return b},
  /* ana ekran ilk karesini daha çizmediyse manzarayı açar */
  goster(){if(!G)olc();goster()},
  /* görseller yetişmediyse tanıtım hazır resimle sürer: manzara araya girmesin, bitince gelsin */
  tut(){kilit=true;hazirMi(false)},
  birak(){if(!kilit)return;kilit=false;hazirMi(false);yenile()},
  /* H: pencere boyu, kal: çizim niteliği (yavaş cihazda düşer) */
  ac(H,kal=1){const W=hero.offsetWidth,ev=(G||{}).dp||1,dp=Math.min(devicePixelRatio||1,TEL?2.2:1.5,Math.sqrt(3e6/(W*H)))*kal,kg=dp*(TEL?.6:.85);
    cancelAnimationFrame(raf);raf=0;const e=film;film={W,H,dp,yb:kg/(e?e.ev:ev*(TEL?.6:1)),ev:e?e.ev:ev*(TEL?.6:1),bt:e?e.bt:(performance.now()-t0)/1000+40,t:e?e.t:0,say:e&&e.say,kl:e?e.kl:{}};UB('yakin',0);dx.clearRect(0,0,cD.width,cD.height);
    for(const x of[arka,on])x.style.height=H+'px';for(const c of[cG,cY,cK]){const k=c===cG?kg:dp;c.width=Math.round(W*k);c.height=Math.round(H*k)}},
  /* q: kisVadi.scene sonucu, k: kadraj ve ışıklar. tam 2: her şey yeniden, 1: su ve gök, 0: yalnızca kar */
  kare(q,k,dt,tam){if(!film)return;const f=film;f.t+=dt;f.bt+=dt+(k&&k.bt||0);
    if(tam===2){const n=k.H/(f.W*k.z*ES.oran),x0=clamp(k.cx-.5/k.z,0,1-1/k.z),[i0,gw]=agir(q.s),[j0,mw]=agir(q.moon.s);
      Q=q;G={W:f.W,H:k.H,kh:f.H,dp:f.dp,film:1,x0,x1:x0+1/k.z,y0:k.alt-n,y1:k.alt,uf:(ES.ufuk-k.alt+n)/n,tepe:k.tepe,parla:k.parla,kuz:k.kuz,kay:k.kay,yb:f.yb,yc:k.yc,yay:k.yay,koyu:k.koyu,koyuD:k.koyuD,dik:k.dik,kac:k.kac,bulut:k.bulut,gunX:k.gunX,ayX:k.ayX};
      for(const a in ISK){ISK[a].h=null;ISK[a].v=k.isk[a]}
      /* geç inen ışık katmanı, payı sıfıra yakınken yerine geçer: ışık sıçramaz */
      const al=sm(-1.6,2.2,q.h),pay={g0:(1-gw)*al,g1:gw*al,m0:(1-mw)*q.mv,m1:mw*q.mv},kl={};
      katmanlar(i0,q.mv>.02?j0:i0).forEach(([a,ad])=>{let t=hz(ad);if(a in pay){const n=a[0]+ad;if(f.kl[n]&&pay[a]>.02)t=f.kl[n];kl[n]=t}tak(a,t)});f.kl=kl;isik(q,G);UB('gw',gw);UB('mw',mw);UB('fa',[k.fa||0,k.dol||0]);
      const y=f.say&&k.sayi;UB('sya',y?y.a:0);if(y){tak('say_',f.say);UB('sy',[y.x/f.W,y.y/k.H,y.w/f.W,y.h/k.H]);UB('syp',y.pay);UB('syg',q.p.sky[0])}}
    if(tam)ciz(f.t+40);kar(dt,f.t);etki(dt,f.t)},
  /* gün sayısının çizimi (siyah üstüne beyaz): doku olur, her karede manzarayla birlikte çizilir */
  sayi(c){if(!film)return;if(film.say)B.deleteTexture(film.say);const T=B.createTexture();B.activeTexture(B.TEXTURE15);B.bindTexture(B.TEXTURE_2D,T);B.pixelStorei(B.UNPACK_ALIGNMENT,1);B.texImage2D(B.TEXTURE_2D,0,B.R8,B.RED,B.UNSIGNED_BYTE,c);B.generateMipmap(B.TEXTURE_2D);for(const[a,b]of[[B.TEXTURE_MIN_FILTER,B.LINEAR_MIPMAP_LINEAR],[B.TEXTURE_MAG_FILTER,B.LINEAR],[B.TEXTURE_WRAP_S,B.CLAMP_TO_EDGE],[B.TEXTURE_WRAP_T,B.CLAMP_TO_EDGE]])B.texParameteri(B.TEXTURE_2D,a,b);film.say=T;bag.say_=T},
  dp:()=>film?film.dp:1,
  yildiz(x,y){YZ.length<3&&YZ.push({x,y,a:0,v:330+Math.random()*120,e:.34})},
  oran:()=>ES.oran,
  /* köyün dört evinin ve dağ evinin bacası, soldan sağa (görselin payı olarak) */
  evler:()=>[...ES.koyb].sort((a,b)=>a[0]-b[0]).concat([ES.baca]),
  /* ana ekranın kendi kadrajı: tanıtım sonunda buraya iner */
  ev(){const H=hero.offsetHeight;return{H,alt:kadraj(hero.offsetWidth,H)[1]}},
  kapat(){if(!film)return Promise.resolve();if(film.say){B.deleteTexture(film.say);bag.say_=null}UB('sya',0);film=null;G=null;for(const x of[arka,on])x.style.height='';for(const k in ISK)ISK[k].h=null;
    if(TN){const H=hero.offsetHeight,ek=TN.length;TN=TN.filter(k=>k.y<H);const W=hero.offsetWidth;for(let i=TN.length;i<ek;i++){const z=i%10<5?0:i%10<9?1:2;TN.push({x:Math.random()*W,y:-4-Math.random()*H,r:[1.1,1.9,3.4][z],a:[.45,.62,.5][z],v:[13,24,42][z],s:6+Math.random()*12,f:.25+Math.random()*.45,p:Math.random()*6.3,z:[.4,.7,1][z]})}TN.W=W}
    return guncelle(true).then(()=>{for(const k in ISK)ISK[k].v=oto;basla()},yenile)}
};
let rz_=0;
const boyut=()=>{
  clearTimeout(rz_);
  rz_=setTimeout(()=>{
    if(hero.offsetWidth&&(!G||TEL===genis.matches||G.W!==hero.offsetWidth||G.H!==hero.offsetHeight))yenile();
  },G?90:0);
};
new ResizeObserver(boyut).observe(hero);
genis.addEventListener('change',boyut);
for(const [canvas,gl] of [[cG,A],[cY,B]]){
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();sifirla();yok=true;setTimeout(()=>{if(A.isContextLost()||B.isContextLost())geri()},2500)});
  canvas.addEventListener('webglcontextrestored',()=>{
    try{programlar(gl)}catch(e){console.warn('Vadi',e);return geri()}
    if(!A.isContextLost()&&!B.isContextLost()){yerYukle();yenile()}
  });
}
yenile();V.saat=d=>{sabit=d||null;return yenile()};V.sets=[{update:yenile}];
})();
