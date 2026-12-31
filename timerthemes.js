/* Studora • sayaç sahneleri. Konumlar arka planın 1672 × 941 çizim alanında. */
(()=>{
// g ve w anahtarlarını koru. Kayıtlı Gece seçimi Kamp, Kar seçimi yeni Kar olur.
const desktop=matchMedia('(hover:hover) and (pointer:fine)').matches
 && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)
 && !(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const videos={
 w:{file:'kar',name:'Kar',caption:'Dağ evi ve şömine',position:'85% 75%',
    tel:'50% 79%',tablet:['96% 79%','96% 50%'],wide:['96% 77%','96% 50%']},
 g:{file:'kamp',name:'Kamp',caption:'Göl kıyısında kamp ateşi',position:'72% 88%',
    tel:'50% 86%',tablet:['80% 86%','80% 50%'],wide:['77% 84%','77% 50%']},
 s:{file:'sakura',name:'Sakura',caption:'Fuji Dağı ve kiraz çiçekleri',position:'50% 92%',
    tel:'50% 90%',tablet:['27% 92%','27% 50%'],wide:['0% 92%','0% 50%']},
 p:{file:'paris',name:'Paris',caption:'Eyfel Kulesi ve şehir ışıkları',position:'43% 0%',
    tel:'50% 0%',tablet:['56% 0%','56% 50%'],wide:['100% 0%','100% 50%']},
 /* Kütüphane: her ekran için ayrı kadraj çekilmiş videolar. Görünen alanın en/boy oranına en yakın olan seçilir. */
 l:{file:'kutuphane',name:'Kütüphane',caption:'Kitaplar ve uyuyan kedi',position:'30% 82%',
    set:{telefon:852/1846,'tablet-dikey':852/1136,'tablet-yatay':1364/1024,pc:1536/864},   /* yakın plan videosu ikiye bölünmüş göründüğü için kullanılmıyor */
    tel:'50% 100%',tablet:['28% 76%','50% 50%'],wide:['30% 80%','50% 50%']}
};
/* tel: telefonda her temanın dik ve yan ekran için kadrajı önceden kesilmiş küçük bir videosu var (video/mobile/<ad>-dikey, -yatay);
   buradaki konum yalnızca ekran oranı videodan farklıysa hangi kenarın korunacağını söyler. */
const THEMES=[['k','Klasik'],['w',videos.w.name],['g',videos.g.name],['p',videos.p.name],['s',videos.s.name],['l',videos.l.name],['a','Kuzey Işıkları']];
const preview=id=>'themes/focus/kucuk/'+id+'.webp?v=1';   /* tema penceresi ve kayıt ekranı: 480 piksellik küçük resimler */
/* Resim inene kadar aynı karenin 12 piksellik hâli görünür: sahne hiç boş kalmaz (d: dik, y: yan) */
const MINI={'wd':'UklGRnwAAABXRUJQVlA4IHAAAAAQBACdASoMABYAPu1yrU+pp6QiMAgBMB2JYgCw7GlaLaeYAU+2aDoLAAD+95d63hK7Sg+8AhnHQWGxPv6/dKVOtaiefQPelUS0HQ7IgpMUbvlSDFb+wlfgLybvKPwqvtanmkqJMtsnAFrFzx26BJgA','wy':'UklGRnIAAABXRUJQVlA4IGYAAACQAwCdASoWAAwAPu1iqU2ppaOiMAgBMB2JYl2AUI8Tjcpaf/bQAP7ut+TIk5oE5gOdH+00bp2paKPdp6HcImnfwsWG8eE4WLnPIg7M9njx/4oZ7xXKyAYYq+ksLctE7ymVCOdWgAA=','gd':'UklGRnIAAABXRUJQVlA4IGYAAADQAwCdASoMABYAPu1kqU2ppaQiMAgBMB2JZQC/OCPtcGnBrqdfdwAA/u7Y1r2oc0FD49Y0rSHLHg9WddBZciwgp7osS6f0jHO/5FbBud/NC1XoClpe2H/Uwkd88eHCOnwICFwAAAA=','gy':'UklGRmYAAABXRUJQVlA4IFoAAACQAwCdASoWAAwAPu1iqk2ppaQiMAgBMB2JZwAATvtuUg64bCmAAP70nUmChsf5jC+P8+bBEO3xDSab3fJY88BxtmtsDU9cpnUiaoDkGkfbiqwAfvtTd7NAAAA=','pd':'UklGRmQAAABXRUJQVlA4IFgAAADQAwCdASoMABYAPu1oqk6ppiQiMAgBMB2JYgCdAB6QP2Up62XSI4AA/u0I16PQhEB99t0HdlW1hDmApZIaNx8VbpUKhcNCaCfk+ngBExiygtC8I2bvk4AA','py':'UklGRlgAAABXRUJQVlA4IEwAAABQAwCdASoWAAwAPu1iqU2ppaQiMAgBMB2JYwC7ADKKvjyngAD+8Fyyjr9wXUYQKuR4Iu5vGg+uLbaohvvFHWeslPXuoRmZP64RIAAA','sd':'UklGRnIAAABXRUJQVlA4IGYAAAAQBACdASoMABYAPu1mqk4ppaOiMAgBMB2JaACdAGLvmYuYLg7qjxc0aAD+3wBbObWe8yP7w7zywPVFgkxyy0ec5PD2PkW2enqqIwmtsJnOTkS4iDO3kkmF2k3pLwZqCkJDK5PSgAA=','sy':'UklGRmwAAABXRUJQVlA4IGAAAADwAwCdASoWAAwAPu1iqk2ppaQiMAgBMB2JQBOgBA/8LesiWOYkcVLAAP5USx48Zbo7pECBPvvZDq+gIw2racptYZUU1VLzUc3xg7K84RUe+Jz7DRNu+JhRYjn5GHgAAAA=','ld':'UklGRqYAAABXRUJQVlA4IJoAAADwAwCdASoMABYAPu1iqU2ppaOiMAgBMB2JR3CHBPCBr9BuNkcP4GGAAP7pm9gP3HnhR28b435k+8rnF4MH5t4uStzNLJZzzqVbCkd6CR8OG/UhW/EKOcTvGK/J5HWpa2xVxwWlibnaCpaaTtRYI/OTfz0zwcE+C19EvWMOJ2Asm0R+7MRORQl1MgHfIORebOvkNh9wmfE0AAAA','ly':'UklGRooAAABXRUJQVlA4IH4AAADwAwCdASoWAAwAPu1iqU2ppaOiMAgBMB2JYwCdMoACYhF5KwL57ygAAP2tzTIVRV6LpznRJMYj9gLQOJrGHM6D5JP1/+sZcRG0WSnvZt70aGAaQ7ig/Shvl3hTSPQ69w2qcKttmBb26f+cWXf+PU4vuHCan8P7LAdDMkQAAAA=','ay':'UklGRpoAAABXRUJQVlA4II4AAABQBACdASoWAAwAPu1iqU2ppaQiMAgBMB2JbACdMoADf2ft/z5nFNXCwzcAAP7qKECaEVQd2LUz3M0KKHj7fVCd8sOcucXJUl9s2CCs6Es3ZYPn11mZQELYMsMNVeivvgsd4RQHu8q5pqUrYMttpw032ibAnO5YQy/DZhb/R+veH69M0LRqOtwqPDfsAAAA','ad':'UklGRoYAAABXRUJQVlA4IHoAAAAQBACdASoMABYAPu1iqU2ppaOiMAgBMB2JbACxGwAB0TV6re4GmyEC4AD+8NNYLjnAUECZc+K+gkgX+PyPxos9fA8CELU9Z/8AZKI7x0ywCLiPNRh1v9LuhDEQ/FjVRj+WSeZUh8196Na7URZ6nBl+kQMFw6LKhCIAAA=='};
const mini=(kind,dik)=>MINI[kind+(dik?'d':'y')]?' url(data:image/webp;base64,'+MINI[kind+(dik?'d':'y')]+') center/cover no-repeat':'';

/* Cihazda saklanan videolar: ikinci açılışta beklemeden başlar, internet harcamaz. En son dört dosya kalır.
   Windows uygulamasında dosyalar zaten yerelde. */
const DEPO='studora-tema-v1',saklar=()=>!!window.caches&&!window.studoraPC;
async function sakliVideo(u){if(!saklar())return null;try{const c=await caches.open(DEPO),r=await c.match(u);return r?await r.blob():null}catch(e){return null}}
async function sakla(u,blob){
 if(!saklar()||navigator.connection?.saveData)return;
 try{const c=await caches.open(DEPO);
  if(!blob){if(await c.match(u))return;const r=await fetch(u);if(r.status!==200)return;blob=await r.blob()}
  await c.put(u,new Response(blob,{headers:{'content-type':'video/mp4'}}));
  const l=await c.keys();await Promise.all(l.slice(0,-4).map(q=>c.delete(q)))
 }catch(e){}
}

// Kayıttaki ilk tema seçimi ile sayaç menüsü aynı kareleri gösterir.
const choices=document.getElementById('su-scn');
if(choices){
 const camp=choices.querySelector('input[value="g"]').closest('label');
 const paris=camp.cloneNode(true);
 paris.querySelector('input').value='p';
 camp.after(paris);
 for(const [id,video] of Object.entries(videos)){
  const label=choices.querySelector('input[value="'+id+'"]').closest('label');
  label.style.setProperty('--im','url('+preview(id)+')');
  label.style.setProperty('--ip',video.position);
  label.querySelector('b').textContent=video.name;
  label.querySelector('small').textContent=video.caption;
 }
 choices.querySelector('input[value="a"]')?.closest('label').style.setProperty('--im','url('+preview('a')+')')
}
const still=matchMedia('(prefers-reduced-motion: reduce)');
/* Zayıf cihaz: az bellek/çekirdek ya da veri tasarrufu açık. Sahne ~15 kare/sn ve daha düşük çözünürlükte çizilir. */
const LOW=(()=>{try{const n=navigator,c=n.connection;return (n.deviceMemory&&n.deviceMemory<=4)||(n.hardwareConcurrency&&n.hardwareConcurrency<=4)||(c&&c.saveData)}catch(e){return false}})();
const FRAME=LOW?66:40;
const TAU=Math.PI*2, sin=Math.sin, pulse=t=>.5+.5*sin(t);
const noise=i=>Math.abs(sin(i*132.74+72.91)*9375.38)%1;
const base={k:'#0b071b',g:'#101433',w:'#102c52',l:'#28150e',s:'#503352',a:'#032337'};

// Sahne yüzeyi: köklerde ve kıyıda sabit, gökyüzü ve göl için ayrı hareket.
// Koordinatlar çizimin sol üstünden ölçülür. Z hareketi derinliğe göre yansıtılır.
const sceneVertex=`#version 300 es
precision highp float;
uniform float t;
uniform highp int mode;
in vec2 pos;
out vec2 uv;
out float light;
const vec2 size=vec2(1672.,941.);
float box(vec2 p,vec2 lo,vec2 hi,float r){
 vec2 f=smoothstep(lo-r,lo,p)*(1.-smoothstep(hi,hi+r,p));
 return f.x*f.y;
}
float wind(float x,float y){
 return sin(t*.91+x*.008-y*.002)+.32*sin(t*1.71+x*.017)+.19*sin(t*.52+y*.009);
}
float pine(vec2 p,float trunk,float root,float height,float radius,float strength){
 float h=clamp((root-p.y)/height,0.,1.);
 float r=radius*(1.-.74*h);
 float weight=(1.-smoothstep(r,r+18.,abs(p.x-trunk)))*smoothstep(root-height-25.,root-height,p.y);
 float gust=wind(trunk,p.y)+.14*sin(2.1*t+p.y*.075);
 return strength*weight*h*h*gust;
}
void main(){
 uv=pos;
 vec2 p=pos*size;
 float x=p.x,y=p.y;
 vec3 d=vec3(0.);
 light=1.;
 if(mode==1||mode==2||mode==5){
  bool night=mode==2;
  bool snow=mode==1;
  if(night){
   float reach=clamp((806.-y)/210.,0.,1.);
   float pine=box(p,vec2(10,585),vec2(366,800),25.)+box(p,vec2(538,646),vec2(595,729),13.);
   float bend=pine*reach*reach*wind(x,y);
   d.x+=bend*4.7;
   d.z+=bend*3.;
  }else if(snow){
   // Her çam kendi gövdesi etrafında, kar tabakası sabit.
   d.x+=pine(p,300.,879.,145.,62.,6.5)+pine(p,579.,882.,115.,52.,5.8)
      +pine(p,1353.,878.,116.,52.,6.1)+pine(p,1404.,873.,64.,30.,3.1)
      +pine(p,997.,870.,75.,32.,3.1)+pine(p,146.,868.,51.,21.,2.6);
   float smoke=box(p,vec2(1092,710),vec2(1149,759),14.)*(1.-smoothstep(744.,769.,y));
   d.x+=smoke*8.*sin(.94*t+y*.085);
  }else{
   d.x+=pine(p,54.,777.,389.,92.,10.)+pine(p,1626.,890.,502.,135.,11.)
      +pine(p,119.,760.,223.,47.,5.)+pine(p,194.,797.,123.,38.,4.)
      +pine(p,245.,808.,105.,31.,3.);
  }
  if(night){
   float grass=smoothstep(1440.,1580.,x)*smoothstep(770.,842.,y)*clamp((942.-y)/90.,0.,1.);
   d.x+=grass*(6.2*wind(x,y)+1.8*sin(x*.08+t*2.));
   d.y+=grass*sin(x*.03+t*1.8);
   float cloud=box(p,vec2(0,538),vec2(1672,570),25.);
   d.x+=cloud*18.*sin(t*.16+y*.012);
   light+=.06*sin(x*.009+t*.36)*(1.-smoothstep(180.,540.,y));
  }
 }
 if(mode==3){
  // Çiçekli dalın gövdeye yakın ucu sabit.
  float edge=1.-smoothstep(210.,340.,x);
  float limb=1.-smoothstep(305.-x*.16,365.-x*.16,y);
  float bough=max(edge,limb)*(1.-smoothstep(925.,1030.,x));
  float flex=bough*smoothstep(0.,930.,x);
  d.y+=flex*(10.*sin(t*.76-x*.002)+2.*sin(t*1.6+x*.009));
  d.x+=edge*wind(x,y)*4.+flex*3.*sin(t*.92);
  d.z+=flex*sin(.75*t)*6.;
  float grove=box(p,vec2(1010,641),vec2(1640,697),18.)*clamp((718.-y)/74.,0.,1.);
  d.x+=grove*wind(x,y)*2.6;
  float sky=box(p,vec2(445,95),vec2(1300,510),75.);
  d.x+=sky*23.*sin(t*.13+y*.004);
  light+=sky*.065*sin(t*.32+x*.005);
 }
 if(mode==5){
  // Kuzey ışıkları perde gibi dalgalanır; dağlar ve göl sabit.
  float sky=1.-smoothstep(380.,560.,y);
  d.x+=sky*(7.*sin(t*.21+x*.0042+y*.006)+2.5*sin(t*.47-x*.009));
  d.y+=sky*(3.5*sin(t*.27+x*.0065));
  light+=sky*.03*sin(t*.33+x*.007);
 }
 if(mode==4){
  // Uyuyan kedinin kaburgaları: baş, ön patiler ve kitap sabit.
  vec2 q=(p-vec2(1207,738))/vec2(74,72);
  float rib=1.-smoothstep(.41,1.05,length(q));
  float breath=pow(.5-.5*cos(t*.92+.14*sin(t*.92)),1.2);
  d.y-=rib*breath*5.6;
  d.x+=rib*q.x*breath*1.6;
  d.z+=rib*breath*4.;
  light+=rib*breath*.045;
  float lamp=1.-smoothstep(0.,260.,length(p-vec2(548,792)));
  light+=lamp*(.065*sin(t*1.21)+.025*sin(t*2.77));
  d.x+=box(p,vec2(136,130),vec2(224,390),18.)*smoothstep(110.,390.,y)*sin(t*.86)*3.;
 }
 vec2 edgeFade=smoothstep(vec2(0.),vec2(48.),min(p,size-p));
 vec2 projected=p+(d.xy+(p-.5*size)*(d.z/1800.))*edgeFade;
 gl_Position=vec4(projected/size*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
}`;
const sceneFragment=`#version 300 es
precision highp float;
uniform sampler2D art;
uniform highp int mode;
uniform float t;
in vec2 uv;
in float light;
out vec4 color;
void main(){
 vec2 q=uv;
 float value=light;
 if(mode==2&&uv.y>.84){
  // Sabit kıyı ve iskele. Uzakta küçük, yakında daha geniş dalgalar.
  float x=uv.x,y=uv.y;
  float lake=smoothstep(.844,.869,y)*smoothstep(.201,.251,x)*(1.-smoothstep(.84,.955,x));
  lake*=mix(smoothstep(.909,.937,y),1.,smoothstep(.438,.458,x));
  float z=(y-.84)*6.25;
  float depth=log(1.+z*1.4);
  float slow=sin(x*32.+t*.32+depth*5.);
  float a=sin(depth*51.+x*12.-t*.95+slow*1.4);
  float b=sin(depth*83.-x*18.+t*1.24+1.2*sin(x*43.+depth*7.));
  float c=sin(depth*128.+x*26.-t*1.46+2.*sin(x*32.-t*.45));
  float amp=lake*(.2+.8*z);
  q.x+=amp*(1.28*a+.71*b+.36*c)/1672.;
  q.y+=amp*(.37*b+.23*a+.1*c)/941.;
  value+=amp*(.028*a+.018*b+.012*c);
 }
 if(mode==3||mode==5){
  float x=uv.x,y=uv.y;
  float shore=mode==3?.785:.70;
  float lake=smoothstep(shore,shore+.04,y);
  if(mode==3)lake*=smoothstep(.12,.22,x);
  if(mode==5)lake*=smoothstep(.16,.24,x)*(1.-smoothstep(.80,.90,x));
  if(lake>0.){
   // Birbirini kesen küçük dalgalar yansımaları kırar.
   float z=log(1.+(y-shore)*4.);
   float a=sin(158.*z+10.*x-1.75*t+sin(x*31.+t*.46));
   float b=sin(261.*z-19.*x+2.25*t);
   float c=sin(74.*z+37.*x-1.29*t);
   q+=lake*vec2(.0026*a+.0012*b,.0017*c+.0011*b);
   value+=lake*(.052*a+.042*b+.035*c);
  }
 }
 vec3 rgb=texture(art,q).rgb;
 // Işık yalnızca fotoğraftaki mevcut renkli şeritlerin içinden akar.
 if((mode==5||mode==1)&&uv.y<(mode==1?.19:.56)){
  float glow=smoothstep(.025,.41,rgb.g-rgb.r)*smoothstep(.0,.16,rgb.g-rgb.b*.78);
  float v=uv.x+.08*uv.y;
  float speed=mode==5?.6:.49;
  float sweep=.5+.5*cos(16.*v-speed*t);
  float ray=sin(84.*v-1.6*speed*t+1.5*sin(26.*v-.57*speed*t));
  float shimmer=mode==5?.85+.15*sin(t*.45+v*11.):1.;
  float power=(mode==1?.10:.20)*shimmer*(sweep*1.55-.76+.27*ray);
  rgb+=glow*power*vec3(.37,1.,.81);
 }
 color=vec4(rgb*value,1.);
}`;

/* ızgara bir kez hesaplanır (her sahne açılışında 100 bin sayılık dizi yeniden kurulmasın) */
let MESH=null;
function meshOnce(){if(MESH)return MESH;const nx=168,ny=96,p=new Float32Array((nx+1)*(ny+1)*2),ix=new Uint16Array(nx*ny*6);let a=0,b=0;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){p[a++]=i/nx;p[a++]=j/ny;
  if(i<nx&&j<ny){const q=j*(nx+1)+i,r=q+nx+1;ix[b++]=q;ix[b++]=r;ix[b++]=q+1;ix[b++]=r;ix[b++]=r+1;ix[b++]=q+1}}
 return MESH={points:p,indices:ix}}
// WebGL yoksa arka plan ve 2B parçacıklar çalışmaya devam eder.
function motionSurface(host,img){
 const canvas=host.ownerDocument.createElement('canvas');
 const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl)return null;
 const program=gl.createProgram();
 function shader(type,src){
  const sh=gl.createShader(type);
  gl.shaderSource(sh,src);gl.compileShader(sh);
  if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
  gl.attachShader(program,sh);gl.deleteShader(sh)
 }
 shader(gl.VERTEX_SHADER,sceneVertex);shader(gl.FRAGMENT_SHADER,sceneFragment);
 gl.linkProgram(program);
 if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
 gl.useProgram(program);
 const {points,indices}=meshOnce();
 const vertices=gl.createBuffer(),triangles=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
 gl.bufferData(gl.ARRAY_BUFFER,points,gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,'pos');
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,triangles);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
 const tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.uniform1i(gl.getUniformLocation(program,'mode'),'kwgsla'.indexOf(host.kind));
 const time=gl.getUniformLocation(program,'t');
 canvas.style.cssText='position:absolute;display:block';
 host.art.append(canvas);
 let olcu='';
 canvas.addEventListener('webglcontextlost',()=>canvas.remove());
 return {
  draw(t,box){
   /* Yalnızca ekranda görünen parça çizilir: dik telefonda resmin dörtte üçü yanlarda, ekranın dışında kalır.
      Izgara bütün resminkiyle aynı tutulur, görüntü değişmez. */
   const {width,height,left,top}=box,ratio=Math.min(1,box.scale,1672/width,941/height);
   const W=Math.round(width*ratio),H=Math.round(height*ratio),rx=W/width,ry=H/height;
   const x=Math.max(0,Math.floor(-left*rx)),y=Math.max(0,Math.floor(-top*ry)),x2=Math.min(W,Math.ceil((box.w-left)*rx)),y2=Math.min(H,Math.ceil((box.h-top)*ry));
   const yeni=[W,H,x,y,x2,y2].join();
   if(olcu!==yeni){
    olcu=yeni;
    canvas.width=Math.max(1,x2-x);canvas.height=Math.max(1,y2-y);
    Object.assign(canvas.style,{left:x/rx+'px',top:y/ry+'px',width:(x2-x)/rx+'px',height:(y2-y)/ry+'px'});
    gl.viewport(-x,y2-H,W,H)
   }
   gl.uniform1f(time,t);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  },
  close(){
   canvas.remove();gl.deleteTexture(tex);gl.deleteBuffer(vertices);gl.deleteBuffer(triangles);
   gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
 }
}

// Kamp ve Kar'ın iki parçası aynı MP4'ün baytlarıdır. Kart ve tam ekran
// aynı bağlantıyı kullanır. Son görünüm kapanınca indirme ve bellek bırakılır.
const clips=new Map();
function openClip(name,mobile){
 const url='themes/focus/video/'+(mobile?'mobile/':'')+name+'.mp4';
 if(name!=='kamp'&&name!=='kar')return {ready:Promise.resolve(url),close(){}};
 let item=clips.get(url);
 if(!item){
  const request=new AbortController();
  item={users:0,request,src:null};
  item.ready=Promise.all([0,1].map(async index=>{
   const adres=url+'.part'+index,eldeki=await sakliVideo(adres);
   if(eldeki)return eldeki;
   const res=await fetch(adres,{signal:request.signal});
   if(!res.ok)throw new Error('HTTP '+res.status);
   const blob=await res.blob();sakla(adres,blob);
   return blob
  })).then(parts=>{
   if(!item.users)return null;
   item.src=URL.createObjectURL(new Blob(parts,{type:'video/mp4'}));
   return item.src
  });
  clips.set(url,item)
 }
 item.users++;
 return {ready:item.ready,close(){
  if(--item.users)return;
  clips.delete(url);
  item.request.abort();
  if(item.src)URL.revokeObjectURL(item.src)
 }}
}

// Kart, odak ekranı ve pencere içinde bağımsız çalışır. Sadece görünen sahneyi çiz.
class StudyScape extends HTMLElement{
 connectedCallback(){
  this.kind=this.dataset.kind;
  const doc=this.ownerDocument,win=doc.defaultView;
  this.style.background=(base[this.kind]||'#120f0a')+mini(this.kind,win.innerHeight>=win.innerWidth);
  this.visible=false;this.hazir=null;   /* hazir: ilk kare gösterilebilir olunca çözülür (tema değişirken eskisi o ana kadar kalır) */
  const video=videos[this.kind];
  if(this.kind==='k')this.mountClassic(doc);
  else if(video&&!desktop&&Math.min(win.innerWidth,win.innerHeight)<600)this.mountPhone(doc,win,video);
  else if(video)this.mountVideo(doc,video);
  else this.mountArt(doc,win);
  this.sync=()=>{
   const focused=doc.documentElement.classList.contains('fz-open');
   const active=this.visible&&!doc.hidden&&this.isConnected&&focused===!!this.closest('.fz-scene');
   /* videolu temalar "Hareketi azalt" açık olsa da oynar (sakin arka plan döngüsü); çizim sahneleri durur */
   this.animateScene(active&&(!still.matches||!!videos[this.kind]))
  };
  this.view=new win.IntersectionObserver(entries=>{const v=entries[entries.length-1].isIntersecting;if(v&&!this.visible)this.vt=win.performance.now();this.visible=v;this.sync()});
  this.view.observe(this);
  this.focusObserver=new win.MutationObserver(this.sync);
  this.focusObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['class']});
  doc.addEventListener('visibilitychange',this.sync);
  this.doc=doc;
  still.addEventListener('change',this.sync)
 }
 disconnectedCallback(){
  this.view.disconnect();this.focusObserver.disconnect();
  this.doc.removeEventListener('visibilitychange',this.sync);still.removeEventListener('change',this.sync);
  this.disposeScene()
 }
 mountClassic(doc){
  const field=doc.createElement('div'),light=doc.createElement('div');
  field.className='classic-field';
  light.className='classic-light';
  this.replaceChildren(field,light);
  this.animateScene=active=>this.classList.toggle('in-view',active);
  this.disposeScene=()=>this.classList.remove('in-view')
 }
 /* sessiz, döngülü, sayfanın içinde oynayan video */
 sessizVideo(doc){
  const video=doc.createElement('video');
  video.defaultMuted=true;
  video.muted=true;
  video.loop=true;
  video.playsInline=true;video.setAttribute('playsinline','');video.setAttribute('webkit-playsinline','');video.setAttribute('muted','');
  video.disablePictureInPicture=true;
  video.preload='none';
  return video
 }
 kapakHazir(win,src){const im=new win.Image();im.src=src;return im.decode?im.decode().catch(()=>{}):new Promise(r=>{im.onload=im.onerror=r})}
 /* Telefon: ilk kare (20-150 KB) sayaç açılmadan iner, video inerken oynar. 12 saniye izlenen video cihazda saklanır.
    Telefon çevrilince öbür kadraj hazır olana dek eskisi görünür. */
 mountPhone(doc,win,scene){
  const yon=()=>win.innerHeight>=win.innerWidth?'dikey':'yatay',ad=y=>'themes/focus/video/mobile/'+scene.file+'-'+y;
  const kapak=y=>ad(y)+'.webp?v=2',film=y=>ad(y)+'.mp4?v=2';
  let video=null,simdi='',active=false,wait=null,zaman=0;
  const kur=y=>{const v=this.sessizVideo(doc);v._yon=y;v.poster=kapak(y);
   v.style.cssText='inset:0;width:100%;height:100%;object-fit:cover;object-position:'+(y==='dikey'?(this.kind==='l'?scene.tel:'50% 50%'):scene.tel);return v};
  const birak=v=>{if(!v)return;v.pause();v.removeAttribute('src');v.load();if(v._blob)URL.revokeObjectURL(v._blob);v.remove()};
  /* iOS Düşük Güç Modu kendiliğinden oynatmayı engeller: ilk dokunuşta yeniden dene */
  const retry=()=>{if(wait)return;wait=()=>{doc.removeEventListener('touchend',wait,true);doc.removeEventListener('pointerup',wait,true);wait=null;oynat()};
   doc.addEventListener('touchend',wait,true);doc.addEventListener('pointerup',wait,true)};
  const oynat=()=>{const v=video;if(active&&v.src&&v.paused&&!v.error)v.play().catch(()=>{if(active&&v===video)retry()})};
  const yukle=async v=>{
   if(v._istek)return oynat();v._istek=true;
   const u=film(v._yon),blob=await sakliVideo(u);
   if(v!==video||!this.isConnected)return;
   if(blob)v._blob=URL.createObjectURL(blob);
   else{const izle=()=>{if(v.currentTime<12)return;v.removeEventListener('timeupdate',izle);sakla(u)};v.addEventListener('timeupdate',izle);
    /* bağlantı koptuysa ilk kare kalır, internet gelince yeniden denenir */
    v.addEventListener('error',()=>{if(v===video)win.addEventListener('online',()=>{if(v===video){v._istek=false;v.removeAttribute('src');if(active)yukle(v)}},{once:true})},{once:true})}
   v.src=v._blob||u;oynat()
  };
  const cevir=()=>{const y=yon();if(y===simdi)return;simdi=y;
   const eski=video,v=video=kur(y);this.style.background=(base[this.kind]||'#120f0a')+mini(this.kind,y==='dikey');
   if(!eski){this.replaceChildren(v);
    /* uygulama ana ekranda açılırken sayaç gizlidir: ilk kare açılışı yavaşlatmadan, boş anda iner */
    const al=()=>this.kapakHazir(win,kapak(y));
    this.hazir=this.offsetWidth||!win.requestIdleCallback?al():new Promise(z=>win.requestIdleCallback(()=>z(al()),{timeout:4000}));return}
   v.style.opacity='0';this.append(v);
   this.kapakHazir(win,kapak(y)).then(()=>{if(v===video){v.style.transition='opacity .3s';v.style.opacity='1'}win.setTimeout(()=>birak(eski),320)});
   if(active)yukle(v)
  };
  const don=()=>{win.clearTimeout(zaman);zaman=win.setTimeout(cevir,120)};
  cevir();win.addEventListener('resize',don);
  this.animateScene=a=>{active=a;if(!a){video.pause();return}yukle(video);
   if(!this._es){this._es=1;win.setTimeout(()=>{if(this.isConnected)new win.Image().src=kapak(simdi==='dikey'?'yatay':'dikey')},4000)}};
  this.disposeScene=()=>{win.removeEventListener('resize',don);win.clearTimeout(zaman);active=false;
   if(wait){doc.removeEventListener('touchend',wait,true);doc.removeEventListener('pointerup',wait,true)}
   this.querySelectorAll('video').forEach(birak);video=null}
 }
 mountVideo(doc,scene){
  // Orijinal MP4 doğrudan oynatılır. Sayaç görünmeden video isteği gönderilmez.
  const video=this.sessizVideo(doc);
  const win=doc.defaultView,full=!!this.closest('.fz-scene');
  // Sakura tablet ve bilgisayarda aynı 16:9 kaynaktır.
  const mobile=scene.file!=='sakura'&&!desktop;
  video.poster='themes/focus/video/'+scene.file+'.webp?v=1';
  /* çoklu kadraj (Kütüphane): görünen alanın oranına en yakın video */
  let variant=null;
  const pick=()=>{if(!scene.set)return null;const r=this.getBoundingClientRect(),a=r.width>8&&r.height>8?r.width/r.height:(full?win.innerWidth/win.innerHeight:Math.min(2.4,win.innerWidth/Math.max(1,win.innerHeight*.45)));
   let best=null,bd=1e9;for(const [n,ar] of Object.entries(scene.set)){const d=Math.abs(Math.log(a/ar));if(d<bd){bd=d;best=n}}return best};
  if(scene.set){variant=pick();video.poster='themes/focus/video/'+scene.file+'/'+variant+'.webp?v=1'}
  this.hazir=this.kapakHazir(win,video.poster);
  video.style.cssText='inset:0;width:100%;height:100%;object-fit:cover;object-position:'+scene.position;
  this.replaceChildren(video);
  // Kart ve tam ekran için ayrı kadrajlar. Cihaz çevrilirken videoyu yeniden yükleme.
  const frame=()=>{
   const layout=win.innerWidth>win.innerHeight?'wide':'tablet';
   video.style.objectPosition=scene[layout][full?1:0]
  };
  if(!desktop){frame();win.addEventListener('resize',frame)}
  let clip=null,playing=false;
  /* iOS Düşük Güç Modu kendiliğinden oynatmayı engeller: ilk dokunuşta yeniden dene */
  let wait=null;
  const retry=()=>{if(wait)return;wait=()=>{doc.removeEventListener('touchend',wait,true);doc.removeEventListener('pointerup',wait,true);wait=null;if(playing&&video.paused&&!video.error)video.play().catch(()=>{})};
   doc.addEventListener('touchend',wait,true);doc.addEventListener('pointerup',wait,true)};
  const play=()=>{if(playing&&video.paused&&!video.error)video.play().catch(retry)};
  this.animateScene=active=>{
   playing=active;
   if(!active){video.pause();return}
   if(video.src){play();return}
   if(clip)return;
   if(scene.set){const v=pick();if(v&&v!==variant){variant=v;video.poster='themes/focus/video/'+scene.file+'/'+v+'.webp?v=1'}}
   clip=openClip(scene.set?scene.file+'/'+variant:scene.file,scene.set?false:mobile);
   clip.ready.then(url=>{
    if(!clip||!url)return;
    video.src=url;play()
   }).catch(()=>{
    clip?.close();clip=null // Sunucuya ulaşılamazsa kapak kalsın.
   })
  };
  this.disposeScene=()=>{
   win.removeEventListener('resize',frame);
   playing=false;
   clip?.close();clip=null;
   video.pause();
   video.removeAttribute('src');
   video.load()
  }
 }
 mountArt(doc,win){
  this.art=doc.createElement('div');
  const resim='themes/focus/'+this.kind+'.webp?v=1';
  this.art.style.cssText='background:url("'+resim+'") center/100% 100% no-repeat;bottom:0';
  this.canvas=doc.createElement('canvas');
  this.canvas.style.cssText='inset:0;width:100%;height:100%';
  this.sky=doc.createElement('div');
  this.sky.style.cssText='inset:0;mask-image:linear-gradient(#000 11%,transparent 35%)';
  this.replaceChildren(this.sky,this.art,this.canvas);
  this.ctx=this.canvas.getContext('2d');
  this.photo=new win.Image();
  this.photo.src=resim;this.hazir=this.photo.decode?this.photo.decode().catch(()=>{}):null;
  this.failed=false;
  this.release=()=>{this.surface?.close();this.surface=null};
  this.animateScene=active=>{
   win.cancelAnimationFrame(this.frame);
   if(!this.ctx)return;
   if(still.matches){this.release();this.ctx.resetTransform();this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);return}
   if(active)this.frame=win.requestAnimationFrame(loop)
  };
  let last=-100;
  const loop=now=>{
   if(now-last>=FRAME){last=now;this.draw(now/1000)}
   this.frame=win.requestAnimationFrame(loop)
  };
  this.resize=new win.ResizeObserver(()=>this.layout());
  this.resize.observe(this);
  this.disposeScene=()=>{win.cancelAnimationFrame(this.frame);this.release();this.resize.disconnect()};
  this.layout()
 }
 layout(){
  const w=this.clientWidth,h=this.clientHeight,k=this.kind;
  if(!w||!h)return;
  // Dikeyde manzarayı aşağıda tut, gökyüzünü yukarı doğru uzat.
  const narrow=w/h<1.36,extra={s:.12,l:.17,k:0,g:.51,w:.34,a:.018};
  const width0=narrow?w*(1+extra[k]):w;
  /* Geniş kartta resim oranı korunur (1672 × 941); taşan kısım kırpılır, yana uzama olmaz.
     Taşan kısım üstten kırpılır. */
  let width=width0;
  const natural=width*941/1672;
  let height=natural>h?natural:Math.min(h,width*.79);
  /* kırpma gerekirse üstten: sahnenin alt kısmı görünür. Kuzey ışıklarında hem göl hem gökyüzü kalsın diye az fark ikiye bölünür. */
  let top=k==='a'&&height>h?-(height-h)*.55:h-height;
  let left=(w-width)*({g:.29,w:.48,l:.55,s:.5}[k]??.5);
  /* Odak modu (tam ekran) ve çok uzun dikey alanlar: manzara ekranı tamamen kaplar, boş üst kalmaz.
     Yatayda sahnenin önemli yeri ortada tutulur (kulübe, lamba ve kedi, dağlar). */
  if((this.closest('.fz-scene')||h>w*1.6)&&height<h){
   height=h;width=h*1672/941;top=0;
   const cx={g:.3,w:.64,l:.68,s:.55,a:.5,k:.5}[k]??.5;
   left=Math.max(w-width,Math.min(0,w/2-width*cx))
  }
  const fade=height<h-1;
  Object.assign(this.art.style,{width:width+'px',height:height+'px',left:left+'px',top:top+'px',bottom:'auto',
   maskImage:fade?(['g','w'].includes(k)?'linear-gradient(transparent 18%,#000 44%)':'linear-gradient(transparent,#000 32%)'):''});
  this.sky.style.background=fade&&['w','g'].includes(k)?
   'url("themes/focus/'+k+'.webp?v=1") center top/100% 55% no-repeat':'none';
  const scale=Math.min(LOW?.85:1.5,1280/w,960/h);
  this.canvas.width=Math.round(w*scale);this.canvas.height=Math.round(h*scale);
  this.box={w,h,width,height,left,top,scale,fade}
 }
 draw(t){
  if(!this.box)return;
  /* WebGL sahnesi sayfa geçişi bittikten sonra kurulur (shader derlemesi kaymayı takıltmasın); o zamana kadar aynı fotoğraf durağan görünür */
  if(!this.surface&&!this.failed&&this.photo.complete&&this.photo.naturalWidth&&this.ownerDocument.defaultView.performance.now()-(this.vt||0)>650){
   /* boşta kalınan ilk anda kur (kullanıcı dokunurken/kaydırırken ana iş parçacığını kilitlemesin) */
   if(!this.mk){this.mk=1;const win=this.ownerDocument.defaultView,go=()=>{this.mk=0;if(this.surface||this.failed||!this.isConnected)return;
     try{this.surface=motionSurface(this,this.photo)}catch(e){console.warn('Sahne',e)}this.failed=!this.surface};
     win.requestIdleCallback?win.requestIdleCallback(go,{timeout:900}):win.setTimeout(go,120)}
  }
  this.surface?.draw(t,this.box);
  const c=this.ctx,{w,h,width,height,left,top,scale,fade}=this.box,k=this.kind;
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);
  const dot=(x,y,r,color,alpha)=>{
   c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
  };
  const glow=(x,y,r,color,alpha)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  };
  if(k==='w'||k==='g'||k==='a'){
   for(let i=0;i<(k==='w'?35:85);i++){
    const x=noise(i)*w,y=noise(i+65)*h*.46;
    dot(x,y,.4+noise(i+11)*.75,'#effaff',.12+.57*pulse(t*(.5+noise(i))+i*5))
   }
  }
  if(k==='g'||k==='a'){
   // Bir geçiş yaklaşık bir saniye sürer. Her seferinde farklı bir yörünge.
   const cycle=k==='a'?31:47,clock=t+cycle-6,id=Math.floor(clock/cycle),u=(clock%cycle)/1.24;
   if(u<1){
    const dir=noise(id+24)>.5?1:-1;
    const x=w*((dir===1?.12:.88)+dir*(noise(id+19)*.32+u*.28));
    const y=h*(.035+.10*noise(id+7)+u*.13);
    const dx=dir*w*.105,dy=h*.049,alpha=sin(Math.PI*u);
    const trail=c.createLinearGradient(x-dx,y-dy,x,y);
    trail.addColorStop(0,'#d4eaff00');trail.addColorStop(1,'#eefaff');
    c.globalAlpha=.82*alpha;c.lineWidth=1.35;c.strokeStyle=trail;
    c.beginPath();c.moveTo(x-dx,y-dy);c.lineTo(x,y);c.stroke();
    glow(x,y,6,'#beeaff',alpha);dot(x,y,1.55,'#ffffff',alpha)
   }
   if(k==='g'){
    // Gökyüzü canlı: samanyolunun üstünden yavaşça geçen ince bulut tülü ve parlayıp sönen yıldızlar.
    for(let i=0;i<4;i++){
     const x=((noise(i+90)+t/(140+60*noise(i+3)))%1.3-.15)*w,y=h*(.08+.16*noise(i+44));
     glow(x,y,w*(.12+.06*noise(i+7)),'#b9a4ff',.05+.035*pulse(t*.3+i))
    }
    for(let i=0;i<14;i++){
     const x=noise(i+300)*w,y=noise(i+340)*h*.42,p=Math.max(0,sin(t*(.35+.3*noise(i+5))+i*4.1));
     if(p>.6){const a=(p-.6)*2.4;glow(x,y,7,'#e7ddff',a*.5);dot(x,y,1.3,'#ffffff',a)}
    }
    const sat=(t%48)/48;if(sat<.42){const u=sat/.42;dot(w*(.08+.84*u),h*(.06+.05*u),1.1,'#ffffff',.55*sin(Math.PI*u))}
   }
   if(k==='g')for(let i=0;i<7;i++){
    const x=(i*.109+.045+.029*sin(t*.19+i))*w;
    glow(x,(.31-i*.048)*h,.085*w,'#9872ee',.042+.076*pulse(t*.5+i))
   }
  }
  if(k==='w'||k==='s'){
   const snow=k==='w';
   for(let i=0;i<(snow?81:15);i++){
    const u=(noise(i)+t/(12+18*noise(i+5)))%1;
    const x=(noise(i+76)+(snow?.034:.15)*u+.032*sin(t*.62+i*7))*w,y=u*h;
    const a=Math.min(1,u*10,(1-u)*9)*(Math.abs(x-w/2)<w*.18?.24:.72);
    const r=(.6+noise(i+27)*1.6)*Math.min(1.2,.65+w/2900);
    if(snow){
     if(i%6===0)glow(x,y,r*3,'#eaffff',a*.45);
     dot(x,y,r,'#f2faff',a*.8)
    }else{
     c.save();c.translate(x,y);c.rotate(t*.72+i);c.scale(.3+Math.abs(sin(i+t)),1);
     c.globalAlpha=a;c.fillStyle=i%2?'#ffc4d9':'#ff9dbb';c.beginPath();
     c.moveTo(-3*r,0);c.bezierCurveTo(0,-2*r,2*r,-r,3*r,0);c.quadraticCurveTo(0,3*r,-3*r,0);c.fill();c.restore()
    }
   }
  }
  if(k==='w'&&fade){
   glow(w*(.31+.21*sin(t*.23)),h*.049,w*.16,'#58ffce',.08+.10*pulse(t*.44))
  }
  c.save();c.translate(left,top);c.scale(width/1672,height/941);
  const smoke=(x,y)=>{
   if(k==='w'){
    // Bacanın ağzından yükselen, rüzgârla dağılan yumuşak duman.
    for(let i=0;i<48;i++){
     const u=(t/5.9+i/48)%1;
     const drift=u*(20*sin(t*.88-u*8)-27)+3*sin(u*13-t*1.36)*u;
     const r=3.5+u*14;
     glow(x+drift,y-u*91,r,'#fff5ed',.22*(1-u)*(.74+.26*sin(14*u-t*2.37)))
    }
    return
   }
   for(let i=0;i<25;i++){
    const u=(t/6.8+i/25)%1;
    glow(x+u*(sin(t*1.05-u*8)*16-20),y-u*83,5+u*15,'#fff2e6',.14*(1-u))
   }
  };
  if(k==='g'||k==='w'){
   const winter=k==='w';
   smoke(winter?1125:477,winter?768:681);
   for(const x of winter?[1053,1137]:[441,509,542])
    glow(x,winter?843:775,42,'#ffbd58',.12+.17*pulse(t*.87+x));
   if(winter){
    for(let i=0;i<15;i++){
     const x=1020+i*9;
     glow(x,829-Math.min(i,14-i)*6.4,8,'#ffe8a2',.13+.46*pulse(t*1.5+i*1.8))
    }
   }else{
    for(let i=0;i<13;i++){
     const x=noise(i)*371+sin(i+t*.37)*27,y=787+sin(i*12+t*.55)*23;
     const a=.8*pulse(i+t*.96);glow(x,y,9,'#ffca36',a);dot(x,y,1.6,'#ffef95',a)
    }
   }
  }
  if(k==='l'){
   // Işık kaynakları, pencere damlaları ve masa üstünde süzülen toz.
   glow(1190,746,75,'#ffb762',.035+.05*pulse(t*1.52));
   glow(552,758,183,'#ffbc55',.09+.14*pulse(t*1.21));
   const flame=.6+.21*sin(5*t)+.12*sin(8*t+.8);
   glow(985,782,65,'#ff962f',flame*.72);
   glow(986,863,46,'#ff9832',flame*.26);
   c.fillStyle='#fff5bc';c.globalAlpha=.9;c.beginPath();
   c.ellipse(985+sin(4*t),781,2.4,10+flame*5,.12*sin(t*3),0,TAU);c.fill();
   for(let i=0;i<35;i++){
    const x=1353+noise(i)*174,u=(t/(5+11*noise(i+28))+noise(i+56))%1,y=161+391*u;
    if(Math.abs(x-1441)<6||Math.abs(y-284)<13||Math.abs(y-412)<13)continue;
    c.globalAlpha=.26*sin(u*Math.PI);c.fillStyle='#c0e3ff';c.fillRect(x,y,1.4,10);dot(x,y+10,1.6,'#cfe7ff',c.globalAlpha)
   }
   for(let i=0;i<22;i++){
    const u=(t/17+noise(i))%1;
    dot(380+noise(i+40)*700+sin(t*.35+i)*27,860-u*295,1.6,'#ffdc9b',.43*sin(u*Math.PI))
   }
  }
  if(k==='s'){
   glow(1190+sin(t*.19)*108,408,330,'#ff9e84',.05+.07*pulse(t*.39));
   for(const x of [599,774,961,1142,1284,1478,1585])
    glow(x,701,26,'#ffc372',.08+.27*pulse(x+t*.95));
   for(const y of [454,500,544,590])glow(1480,y,32,'#ffd386',.23*pulse(y+t*.83))
  }
  if(k==='s'||k==='a'){
   const lake=k==='s'?[605,749,822,951,1158,1280,1452,1492]:[454,704,839,1057,1200];
   const start=k==='s'?747:681;
   c.fillStyle=k==='a'?'#8fffe2':'#ffd8a5';
   for(const x of lake){
    for(let i=0;i<14;i++){
     const phase=x+i*3+t*1.45,y=start+noise(x+i)*(925-start);
     c.globalAlpha=.07+.25*pulse(phase);
     c.fillRect(x+sin(phase)*8-10,y+sin(phase*.7)*2,5+noise(x-i)*18,1.6)
    }
   }
  }
  c.restore()
 }
}
customElements.define('study-scape',StudyScape);
let card=null,mounted=null;
function setup(){
  if(card)return true;
  const c=document.getElementById('clock');if(!c||!c.parentNode)return false;
  card=c.closest('.card')||c.parentNode;
  const chips=h('div',{class:'cdt-chips',id:'sw-chips'},THEMES.map(([id,n])=>h('button',{type:'button','data-t':id,'data-preview':preview(id),text:n,onclick:()=>{if(!S)return;S.swt=id;save();swt()}})));
  card.before(h('div',{class:'ey',style:'text-align:center;margin:2px 0 0'},[roomIcon('grid'),' Kronometre teması']),chips);
  return true;
}
function swt(){
  if(!S||!setup())return;
  const t=THEMES.some(x=>x[0]===S.swt)?S.swt:'k';   /* eski "gökyüzü" seçimi Klasik'e döner */
  document.querySelectorAll('#sw-chips button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  if(mounted!==t){
    const eski=[...card.querySelectorAll(':scope>.sw-bg')],yeni=h('study-scape',{class:'sw-bg','data-kind':t,'aria-hidden':'true'});
    card.classList.add('swc');
    card.dataset.t=t;
    mounted=t;
    if(!eski.length)card.prepend(yeni);
    else{
      /* Yeni tema gösterilebilir olana dek eskisi durur, sonra yumuşakça yerini alır */
      yeni.style.opacity='0';eski[eski.length-1].after(yeni);
      Promise.race([yeni.hazir,new Promise(z=>setTimeout(z,900))]).then(()=>{
        if(!yeni.isConnected)return;
        yeni.style.transition='opacity .32s';yeni.style.opacity='';
        setTimeout(()=>eski.forEach(x=>x.remove()),340)
      })
    }
  }
  card.classList.toggle('run',!!S.run&&!S.pa);

}
{const c0=clock;clock=function(){c0();try{swt()}catch(e){}}}
try{swt()}catch(e){}
})();
