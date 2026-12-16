/* Studora • sayaç sahneleri. Konumlar arka planın 1672 × 941 çizim alanında. */
(()=>{
const THEMES=[['k','Klasik'],['w','Kar'],['g','Gece'],['s','Sakura'],['l','Kütüphane'],['a','Kuzey Işıkları']];
const still=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2, sin=Math.sin, pulse=t=>.5+.5*sin(t);
const noise=i=>Math.abs(sin(i*132.74+72.91)*9375.38)%1;
const base={k:'#180b29',g:'#101433',w:'#102c52',l:'#28150e',s:'#503352',a:'#032337'};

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
void main(){
 uv=pos;
 vec2 p=pos*size;
 float x=p.x,y=p.y;
 vec3 d=vec3(0.);
 light=1.;
 if(mode==0){
  // İpek şeritler, uzun ve farklı periyotlu dalgalar.
  float low=smoothstep(410.,820.,y);
  float wave=sin(.119*t+x*.004)+.46*sin(.17*t-x*.006+y*.003);
  d.y=(low*33.-(1.-low)*22.)*wave;
  d.x=22.*sin(y*.007+t*.115);
  d.z=9.*wave;
  light+=.07*sin(.23*t+x*.006+y*.002);
 }
 if(mode==1||mode==2||mode==5){
  bool night=mode==2;
  bool snow=mode==1;
  float root=night?806.:(snow?878.:821.);
  float reach=clamp((root-y)/(night?210.:(snow?150.:400.)),0.,1.);
  float pine=night?box(p,vec2(10,585),vec2(366,800),25.)
   +box(p,vec2(538,646),vec2(595,729),13.):
   snow?box(p,vec2(200,705),vec2(676,868),25.)+box(p,vec2(1306,729),vec2(1393,864),24.):
   box(p,vec2(0,383),vec2(130,828),45.)+box(p,vec2(1570,371),vec2(1672,825),48.);
  float bend=pine*reach*reach*wind(x,y);
  d.x+=bend*(snow?2.8:4.7);
  d.z+=bend*3.;
  if(night){
   float grass=smoothstep(1440.,1580.,x)*smoothstep(770.,842.,y)*clamp((942.-y)/90.,0.,1.);
   d.x+=grass*(6.2*wind(x,y)+1.8*sin(x*.08+t*2.));
   d.y+=grass*sin(x*.03+t*1.8);
   float cloud=box(p,vec2(0,538),vec2(1672,570),25.);
   d.x+=cloud*18.*sin(t*.16+y*.012);
   light+=.06*sin(x*.009+t*.36)*(1.-smoothstep(180.,540.,y));
  }
  if(!snow&&!night){
   // Kuzey ışıkları: iki dalga, dağ çizgisinden önce sönümlenir.
   float curtain=(1.-smoothstep(357.,482.,y))*smoothstep(0.,110.,y);
   float wave=sin(x*.008+t*.36)+.52*sin(x*.017-t*.46);
   d.y+=curtain*wave*24.;
   d.x+=curtain*(26.*sin(x*.005+t*.28+y*.003)+7.*sin(t*.36+x*.019));
   light+=curtain*(.14*sin(t*.62+x*.014)+.07*sin(t*.93-x*.03));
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
 if(mode==4){
  // Uyuyan kedinin kaburgaları: baş, ön patiler ve kitap sabit.
  vec2 q=(p-vec2(1207,738))/vec2(74,72);
  float rib=1.-smoothstep(.41,1.05,length(q));
  float breath=pow(.5-.5*cos(t*1.65+.24*sin(t*1.65)),1.35);
  d.y-=rib*breath*5.2;
  d.x+=rib*q.x*breath*3.5;
  d.z+=rib*breath*5.;
  light+=rib*breath*.07;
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
 if(mode==2||mode==3||mode==5){
  float x=uv.x,y=uv.y;
  float shore=mode==2?.85:(mode==3?.785:.70);
  if(mode==2)shore+=.062*(1.-smoothstep(.425,.48,x));
  float lake=smoothstep(shore,shore+.04,y);
  if(mode==2)lake*=smoothstep(.20,.27,x)*(1.-smoothstep(.84,.94,x));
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
 if(mode==5&&uv.y<.53){
  float green=max(0.,rgb.g-rgb.r);
  rgb+=green*vec3(.025,.12,.092)*sin(t*.72+uv.x*44.+uv.y*6.);
 }
 color=vec4(rgb*value,1.);
}`;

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
 const nx=168,ny=96,points=[],indices=[];
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  points.push(i/nx,j/ny);
  const a=j*(nx+1)+i,b=a+nx+1;
  if(i<nx&&j<ny)indices.push(a,b,a+1,b,b+1,a+1)
 }
 const vertices=gl.createBuffer(),triangles=gl.createBuffer();
 gl.bindBuffer(gl.ARRAY_BUFFER,vertices);
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points),gl.STATIC_DRAW);
 const loc=gl.getAttribLocation(program,'pos');
 gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,triangles);
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
 const tex=gl.createTexture();
 gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
 gl.uniform1i(gl.getUniformLocation(program,'mode'),'kwgsla'.indexOf(host.kind));
 const time=gl.getUniformLocation(program,'t');
 canvas.style.cssText='display:block;width:100%;height:100%';
 host.art.append(canvas);
 canvas.addEventListener('webglcontextlost',()=>canvas.remove());
 return {
  draw(t,box){
   const ratio=Math.min(1,box.scale,1672/box.width,941/box.height);
   const w=Math.round(box.width*ratio),h=Math.round(box.height*ratio);
   if(canvas.width!==w||canvas.height!==h){
    canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h)
   }
   gl.uniform1f(time,t);gl.drawElements(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0)
  },
  close(){
   canvas.remove();gl.deleteTexture(tex);gl.deleteBuffer(vertices);gl.deleteBuffer(triangles);
   gl.deleteProgram(program);gl.getExtension('WEBGL_lose_context')?.loseContext()
  }
 }
}

// Kart, odak ekranı ve pencere içinde bağımsız çalışır. Sadece görünen sahneyi çiz.
class StudyScape extends HTMLElement{
 connectedCallback(){
  this.kind=this.dataset.kind;
  const doc=this.ownerDocument,win=doc.defaultView;
  this.style.background=base[this.kind];
  this.art=doc.createElement('div');
  this.art.style.cssText='background:url("themes/focus/'+this.kind+'.webp") center/100% 100% no-repeat;bottom:0';
  this.canvas=doc.createElement('canvas');
  this.canvas.style.cssText='inset:0;width:100%;height:100%';
  this.sky=doc.createElement('div');
  this.sky.style.cssText='inset:0;mask-image:linear-gradient(#000 11%,transparent 35%)';
  this.replaceChildren(this.sky,this.art,this.canvas);
  this.ctx=this.canvas.getContext('2d');
  this.photo=new win.Image();
  this.photo.src='themes/focus/'+this.kind+'.webp';
  this.failed=false;
  this.release=()=>{this.surface?.close();this.surface=null};
  this.visible=false;
  this.sync=()=>{
   win.cancelAnimationFrame(this.frame);
   if(!this.ctx)return;
   if(still.matches){this.release();this.ctx.resetTransform();this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);return}
   if(this.visible&&!doc.hidden&&this.isConnected&&!(doc.documentElement.classList.contains('fz-open')&&!this.closest('.fz-scene')))
    this.frame=win.requestAnimationFrame(loop)
  };
  let last=-100;
  const loop=now=>{
   if(now-last>=40){last=now;this.draw(now/1000)}
   this.frame=win.requestAnimationFrame(loop)
  };
  this.stop=()=>win.cancelAnimationFrame(this.frame);
  this.resize=new win.ResizeObserver(()=>this.layout());
  this.resize.observe(this);
  this.view=new win.IntersectionObserver(entries=>{this.visible=entries[entries.length-1].isIntersecting;this.sync()});
  this.view.observe(this);
  this.focusObserver=new win.MutationObserver(this.sync);
  this.focusObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['class']});
  doc.addEventListener('visibilitychange',this.sync);
  this.doc=doc;
  still.addEventListener('change',this.sync);
  this.layout()
 }
 disconnectedCallback(){
  this.stop();this.release();this.resize.disconnect();this.view.disconnect();this.focusObserver.disconnect();
  this.doc.removeEventListener('visibilitychange',this.sync);still.removeEventListener('change',this.sync)
 }
 layout(){
  const w=this.clientWidth,h=this.clientHeight,k=this.kind;
  if(!w||!h)return;
  // Dikeyde manzarayı aşağıda tut, gökyüzünü yukarı doğru uzat.
  const narrow=w/h<1.36,extra={s:.12,l:.17,k:0,g:.51,w:.52,a:.4};
  const width=narrow?w*(1+extra[k]):w;
  const height=k==='k'?h:Math.min(h,width*.79);
  const left=(w-width)*({g:.29,w:.59,l:.55,s:.5}[k]??.5);
  const fade=height<h-1;
  Object.assign(this.art.style,{width:width+'px',height:height+'px',left:left+'px',
   maskImage:fade?(['g','w'].includes(k)?'linear-gradient(transparent 18%,#000 44%)':'linear-gradient(transparent,#000 32%)'):''});
  this.sky.style.background=fade&&['w','g'].includes(k)?
   'url("themes/focus/'+k+'.webp") center top/100% 55% no-repeat':'none';
  const scale=Math.min(1.5,1280/w,960/h);
  this.canvas.width=Math.round(w*scale);this.canvas.height=Math.round(h*scale);
  this.box={w,h,width,height,left,scale,fade}
 }
 draw(t){
  if(!this.box)return;
  if(!this.surface&&!this.failed&&this.photo.complete&&this.photo.naturalWidth){
   try{this.surface=motionSurface(this,this.photo)}catch(e){console.warn('Sahne',e)}
   this.failed=!this.surface
  }
  this.surface?.draw(t,this.box);
  const c=this.ctx,{w,h,width,height,left,scale,fade}=this.box,k=this.kind;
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
   if(k==='g')for(let i=0;i<7;i++){
    const x=(i*.109+.045+.029*sin(t*.19+i))*w;
    glow(x,(.31-i*.048)*h,.085*w,'#9872ee',.042+.076*pulse(t*.5+i))
   }
  }
  if(k==='w'||k==='s'){
   const snow=k==='w';
   for(let i=0;i<(snow?65:15);i++){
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
  if(k==='w'){
   glow(w*(.22+.11*sin(t*.12)),h*.084,w*.14,'#58ffce',.08+.08*pulse(t*.39))
  }
  c.save();c.translate(left,h-height);c.scale(width/1672,height/941);
  const smoke=(x,y)=>{
   for(let i=0;i<25;i++){
    const u=(t/6.8+i/25)%1;
    glow(x+u*(sin(t*1.05-u*8)*16-20),y-u*83,5+u*15,'#fff2e6',.14*(1-u))
   }
  };
  if(k==='g'||k==='w'){
   const winter=k==='w';
   smoke(winter?1123:477,winter?769:681);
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
  if(k==='a'||k==='k'||k==='w'){
   const silk=k==='k',snow=k==='w';
   // Değişken ışık perdesi. Kar temasında yalnızca ince bir parıltı.
   if(!snow||!fade){
    for(let j=0;j<(silk?2:1);j++){
     const color=silk?'#cc98ff':snow?'#67ffcb':'#44ffcb';
     const band=silk?92:snow?45:150;
     const gradient=c.createLinearGradient(0,-band,0,band*.4);
     gradient.addColorStop(0,color+'00');gradient.addColorStop(.7,color);gradient.addColorStop(1,color+'00');
     c.fillStyle=gradient;
     for(let x=0;x<1672;x+=5){
      const v=x/1672,phase=t*(silk?.105:.32)+v*8;
      const y=silk?(j?70+240*v:762-112*sin(v*5+1))+36*sin(phase):
       snow?86-22*sin(v*12)+10*sin(phase):84+290*sin(v*3.5)+46*sin(v*14+t*.17);
      c.globalAlpha=(snow?.09:silk?.11:.29)*pulse(phase+sin(v*19-t*.2))*(silk?1:.75+.25*sin(v*148+t*.43));
      c.translate(0,y);c.fillRect(x,-band,5,band*1.4);c.translate(0,-y)
     }
    }
   }
  }
  if(k==='s'){
   glow(1190+sin(t*.19)*108,408,330,'#ff9e84',.05+.07*pulse(t*.39));
   for(const x of [599,774,961,1142,1284,1478,1585])
    glow(x,701,26,'#ffc372',.08+.27*pulse(x+t*.95));
   for(const y of [454,500,544,590])glow(1480,y,32,'#ffd386',.23*pulse(y+t*.83))
  }
  if(['s','a','g'].includes(k)){
   const lake=k==='g'?[440,517,535,622,670,724,1278]:k==='s'?[605,749,822,951,1158,1280,1452,1492]:[454,704,839,1057,1200];
   const start=k==='g'?850:k==='s'?747:681;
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
  const chips=h('div',{class:'cdt-chips',id:'sw-chips'},THEMES.map(([id,n])=>h('button',{type:'button','data-t':id,text:n,onclick:()=>{if(!S)return;S.swt=id;save();swt()}})));
  card.before(h('div',{class:'ey',style:'text-align:center;margin:2px 0 0',text:'🎨 Kronometre teması'}),chips);
  return true;
}
function swt(){
  if(!S||!setup())return;
  const t=THEMES.some(x=>x[0]===S.swt)?S.swt:'k';   /* eski "gökyüzü" seçimi Klasik'e döner */
  document.querySelectorAll('#sw-chips button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  if(mounted!==t){
    const old=card.querySelector(':scope>.sw-bg');if(old)old.remove();
    card.classList.add('swc');
    card.dataset.t=t;
    card.prepend(h('study-scape',{class:'sw-bg','data-kind':t,'aria-hidden':'true'}));
    mounted=t;
  }
  card.classList.toggle('run',!!S.run&&!S.pa);

}
{const c0=clock;clock=function(){c0();try{swt()}catch(e){}}}
try{swt()}catch(e){}
})();
