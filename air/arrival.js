/* Studora Airlines · varış: şehir manzarası, kabin penceresi ve damga sahnesi.
   Yalnızca görünüm. Uçuş defteri ve ödüller flight.js'te kalır. */
(()=>{
'use strict';
const S='?v=4';
/* Şehir: yerel saat dilimi ve fotoğrafta görünen yer. */
const YER={
 IST:['Europe/Istanbul','Boğaziçi'],ADB:['Europe/Istanbul','Konak Saat Kulesi'],ESB:['Europe/Istanbul','Anıtkabir'],AYT:['Europe/Istanbul','Kaleiçi Yat Limanı'],
 EZS:['Europe/Istanbul','Harput Kalesi'],KYA:['Europe/Istanbul','Mevlana Türbesi'],NAV:['Europe/Istanbul','Kapadokya'],BJV:['Europe/Istanbul','Bodrum Kalesi'],
 ATH:['Europe/Athens','Akropolis'],SKG:['Europe/Athens','Beyaz Kule'],JMK:['Europe/Athens','Kato Mili yel değirmenleri'],JTR:['Europe/Athens','Oia'],
 SOF:['Europe/Sofia','Aleksandr Nevski Katedrali'],VAR:['Europe/Sofia','Varna Katedrali'],OTP:['Europe/Bucharest','Parlamento Sarayı'],FCO:['Europe/Rome','Kolezyum'],
 VIE:['Europe/Vienna','Aziz Stephan Katedrali'],BUD:['Europe/Budapest','Parlamento Binası ve Tuna'],CDG:['Europe/Paris','Eyfel Kulesi'],LHR:['Europe/London','Big Ben ve Westminster Sarayı'],
 EDI:['Europe/London','Edinburgh Kalesi'],AMS:['Europe/Amsterdam','Westerkerk ve Prinsengracht'],DXB:['Asia/Dubai','Burç Halife'],CAI:['Africa/Cairo','Gize Piramitleri'],
 JFK:['America/New_York','Brooklyn Köprüsü'],BOS:['America/New_York','Boston Limanı'],LAX:['America/Los_Angeles','Los Angeles silueti'],YYZ:['America/Toronto','CN Kulesi'],YUL:['America/Toronto','Eski Liman'],
 HND:['Asia/Tokyo','Tokyo Kulesi ve Fuji Dağı'],CTS:['Asia/Tokyo','Sapporo TV Kulesi'],ITM:['Asia/Tokyo','Osaka Kalesi'],FUK:['Asia/Tokyo','Fukuoka Kulesi'],GMP:['Asia/Seoul','Namsan ve N Seoul Kulesi'],
 BCN:['Europe/Madrid','Sagrada Família'],CPH:['Europe/Copenhagen','Nyhavn'],PRG:['Europe/Prague','Karlov Köprüsü ve Prag Kalesi'],MUC:['Europe/Berlin','Frauenkirche ve Alpler'],
 TBS:['Asia/Tbilisi','Barış Köprüsü ve Narikala Kalesi'],RIX:['Europe/Riga','Aziz Petrus Kilisesi'],KEF:['Atlantic/Reykjavik','Hallgrímskirkja'],KSC:['Europe/Bratislava','Azize Elizabeth Katedrali'],
 LJU:['Europe/Ljubljana','Ljubljana Kalesi'],ZAG:['Europe/Zagreb','Zagreb Katedrali'],SIN:['Asia/Singapore','Marina Bay Sands'],KUL:['Asia/Kuala_Lumpur','Petronas Kuleleri'],
 SYD:['Australia/Sydney','Sidney Opera Binası'],MEL:['Australia/Melbourne','Flinders Street ve Yarra Nehri'],GRU:['America/Sao_Paulo','Octávio Frias Köprüsü'],GIG:['America/Sao_Paulo','Kurtarıcı İsa ve Guanabara Körfezi'],
 CPT:['Africa/Johannesburg','Masa Dağı'],JNB:['Africa/Johannesburg','Hillbrow Kulesi'],HEL:['Europe/Helsinki','Helsinki Katedrali'],TLL:['Europe/Tallinn','Eski Şehir'],BKK:['Asia/Bangkok','Wat Arun']
};
/* İstanbul ve Roma yalnızca dikey çekildi. */
const DIK=new Set(['IST','FCO']);
const yatay=()=>innerWidth>innerHeight*1.05;
const ad=(c,y)=>'air/varis/'+c+(y&&!DIK.has(c)?'-y':'');
const image=(c,y=false)=>ad(c,y)+'.webp'+S;
const veri=(c,y=false)=>ad(c,y)+'.v.webp'+S;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const bekle=new Map();
function yukle(src){
 if(!bekle.has(src))bekle.set(src,new Promise((ok,no)=>{
  const i=new Image();i.decoding='async';
  i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>ok(i));
  i.onerror=()=>{bekle.delete(src);no(Error(src))};
  i.src=src
 }));
 return bekle.get(src)
}
const KABIN=['delik','acik','kapali','perde'].map(a=>'air/kabin/'+a+'.webp?v=1');
/* Uçuş sürerken çağrılır: iniş anında resimler cihazda hazır olur. */
function prefetch(c){
 if(!YER[c])return;
 const y=yatay();
 yukle(image(c,y)).then(()=>yukle(veri(c,y))).then(()=>Promise.all([...KABIN,'air/kagit.webp?v=1','air/muhur.webp?v=1'].map(yukle))).catch(()=>{})
}
function saat(c){
 try{return new Date().toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone:YER[c][0]})}catch{return ''}
}

/* ---------- canlı manzara: derinliğe göre yaklaşma, akan bulut, kıpırdayan su, titreşen ışıklar */
const VS='attribute vec2 a;varying vec2 u;void main(){u=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
const FS=`precision highp float;varying vec2 u;uniform sampler2D R,V;uniform vec2 ol,ka,el;uniform float t,k,z;
float L(vec2 p){vec3 c=texture2D(R,p).rgb;return max(c.r,max(c.g,c.b));}
float h(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
void main(){
 vec2 p=(u-.5)*ol*z+ka,c=vec2(.5,.41),q=p;
 for(int i=0;i<4;i++){float d=texture2D(V,q).r;d*=d;q=c+(p-c)*(1.-k*d)+el*d;}
 vec3 v=texture2D(V,q).rgb;
 float su=v.g*step(.16,v.r);
 vec2 w=q;
 w.x+=(n(vec2(q.x*46.,q.y*300.-t*1.1))-.5)*.0052*su;
 w.y+=(n(vec2(q.x*30.+t*.3,q.y*380.+t*.8))-.5)*.0034*su;
 vec3 r=texture2D(R,w).rgb;
 r*=1.+(n(vec2(q.x*70.,q.y*620.+t*1.7))-.5)*.34*su;
 if(v.b>.02){
  float e=clamp((.45-q.y)*2.4,0.,1.),a=fract(t/16.);
  vec2 f=vec2(.007+.017*e,.0016*e),A=q-f*(a-.5),B=q-f*(fract(a+.5)-.5);
  if(texture2D(V,A).b<.6)A=q;if(texture2D(V,B).b<.6)B=q;
  vec3 s=mix(texture2D(R,A).rgb,texture2D(R,B).rgb,abs(2.*a-1.));
  r=mix(r,s,smoothstep(.02,.9,v.b));
 }
 float l=max(r.r,max(r.g,r.b)),m=smoothstep(.55,.95,l)*(1.-v.b)*(1.-su);
 if(m>.01){ // yalnız küçük ışıklar titreşir; aydınlık geniş duvarlar sabit kalır
  m*=1.-smoothstep(.20,.42,(L(q+vec2(.010,0.))+L(q-vec2(.010,0.))+L(q+vec2(0.,.006))+L(q-vec2(0.,.006)))*.25);
  float s=h(floor(q*vec2(300.,520.)));
  r*=1.-m*.34*step(.45,s)*(.5+.5*sin(t*(1.2+4.*s)+s*50.));
 }
 gl_FragColor=vec4(r,1.);
}`;
function manzara(cv,resim,data){
 const gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
 if(!gl)throw Error('webgl');
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(o));return o};
 const pr=gl.createProgram();
 gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error('program');
 gl.useProgram(pr);
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 const a=gl.getAttribLocation(pr,'a');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
 gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
 [resim,data].forEach((im,i)=>{
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  for(const [p,x] of [[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,p,x);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,im)
 });
 const U=n=>gl.getUniformLocation(pr,n),un={ol:U('ol'),ka:U('ka'),el:U('el'),t:U('t'),k:U('k'),z:U('z')};
 gl.uniform1i(U('R'),0);gl.uniform1i(U('V'),1);
 let raf=0,ilk=0,son=0,dur=false,ex=0,ey=0,hx=0,hy=0,yak=0,hedef=0;
 function boy(){
  const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return false;
  const d=Math.min(devicePixelRatio||1,2,2000/Math.max(w,h)),W=Math.round(w*d),H=Math.round(h*d);
  if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H;gl.viewport(0,0,W,H)}
  const ir=resim.naturalWidth/resim.naturalHeight,vr=w/h,x=Math.min(1,vr/ir),y=Math.min(1,ir/vr);
  gl.uniform2f(un.ol,x,y);gl.uniform2f(un.ka,.5,.5-(1-y)*.10);
  return true
 }
 function ciz(now){
  raf=0;if(dur||document.hidden||!cv.isConnected||gl.isContextLost())return;
  raf=requestAnimationFrame(ciz);
  if(!ilk)ilk=now;
  const s=(now-ilk)/1000;
  if(s>9&&now-son<30)return;          // ilk saniyelerden sonra saniyede 30 kare yeter
  const dt=Math.min(.05,(now-son)/1000);son=now;
  if(!boy())return;
  yak+=(hedef-yak)*(1-Math.exp(-dt*.85));
  hx+=(ex-hx)*(1-Math.exp(-dt*3));hy+=(ey-hy)*(1-Math.exp(-dt*3));
  gl.uniform1f(un.t,s);gl.uniform1f(un.k,.02+yak*.13);gl.uniform1f(un.z,1-.035*yak);gl.uniform2f(un.el,hx*.010,hy*.006);
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 const bak=()=>{if(!raf&&!dur&&!document.hidden)raf=requestAnimationFrame(ciz)};
 const el=e=>{if(e.pointerType==='mouse'){ex=e.clientX/innerWidth*2-1;ey=e.clientY/innerHeight*2-1}};
 document.addEventListener('visibilitychange',bak);addEventListener('pointermove',el,{passive:true});
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();kapat();cv.hidden=true});
 function kapat(){dur=true;cancelAnimationFrame(raf);raf=0;document.removeEventListener('visibilitychange',bak);removeEventListener('pointermove',el)}
 return {basla(){bak()},yaklas(x=1){hedef=x},don(){dur=true;cancelAnimationFrame(raf);raf=0},
  sil(){kapat();gl.getExtension('WEBGL_lose_context')?.loseContext()}}
}

/* ---------- damga sesi */
let context,clip,loading,source,audible=true;
function prepare(){
 loading??=fetch('air/stamp.wav?v=1').then(r=>{if(r.ok)return r.arrayBuffer()}).catch(()=>null)
}
function prime(){
 try{
  const A=window.AudioContext||window.webkitAudioContext;if(!A)return;
  context??=new A({latencyHint:'interactive'});
  if(context.state!=='running')context.resume().catch(()=>{});
  if(!clip)loading?.then(b=>{if(b&&!clip)context.decodeAudioData(b.slice(0),x=>clip=x,()=>{})})
 }catch{}
}
function silence(){if(source){try{source.stop()}catch{}source.disconnect();source=null}}
function sound(on){audible=on;if(!on)silence();else if(sahne)prime()}
/* Damga sesi temas anına, cihaz gecikmesi düşülerek kurulur. */
function vur(kalan){
 if(source||!audible||context?.state!=='running'||kalan<0||kalan>440)return;
 if(!clip&&kalan>180)return;
 const at=context.currentTime+Math.max(0,kalan/1000-(context.baseLatency||0)-(context.outputLatency||0));
 if(clip){source=context.createBufferSource();source.buffer=clip;source.connect(context.destination);source.start(at)}
 else{
  const g=context.createGain();g.gain.setValueAtTime(.44,at);g.gain.exponentialRampToValueAtTime(.001,at+.12);
  source=context.createOscillator();source.type='triangle';source.frequency.setValueAtTime(210,at);source.frequency.exponentialRampToValueAtTime(49,at+.075);
  source.connect(g).connect(context.destination);source.start(at);source.stop(at+.13)
 }
}

/* ---------- sahne */
let gor=null,sahne=null,kare=0,saatci=[];
const sonra=(ms,f)=>saatci.push(setTimeout(f,ms));
function stop(){
 saatci.forEach(clearTimeout);saatci=[];cancelAnimationFrame(kare);kare=0;
 document.removeEventListener('visibilitychange',gorunur);
 silence();sahne=null;gor?.sil();gor=null;
 if(context?.state==='running')context.suspend().catch(()=>{})
}
/* Kabin penceresi: perde kalkar, camdan geçilir, şehir açılır. */
function show(root,c){
 const va=root.querySelector('.va'),im=va.querySelector('.va-im'),cv=va.querySelector('.va-cv'),y=yatay(),sade=reduced.matches;
 const yazi=va.querySelector('.va-yazi'),cubuk=root.querySelector('.va-cubuk');
 let gecti=false;
 // Yazıyı açar, kapatır: göz düğmesi ya da resme dokunmak yalnız manzarayı bırakır.
 const yaz=on=>{va.classList.toggle('yazi',on);yazi.inert=cubuk.inert=!on};
 va.onclick=e=>{if(va.classList.contains('acik')&&!va.classList.contains('defterli')&&!e.target.closest('button,a'))yaz(!va.classList.contains('yazi'))};
 cubuk.querySelector('.va-goz').onclick=()=>yaz(false);
 // Kabin resimleri çok gecikirse beklenmez; şehir doğrudan açılır.
 const kabin=sade?Promise.resolve():Promise.race([Promise.all(KABIN.map(yukle)),new Promise(r=>setTimeout(r,2500))]).catch(()=>{});
 const ac=()=>{
  if(gecti||!va.isConnected)return;gecti=true;
  if(sade){va.className='va acik yazi';return}
  va.classList.add('perde');
  sonra(1250,()=>{va.classList.add('acik');gor?.yaklas(1)});
  sonra(4300,()=>yaz(true));           // önce şehir, sonra yazı
  sonra(2900,()=>va.querySelector('.va-kabin')?.remove())
 };
 im.onload=()=>{im.onload=null;Promise.all([im.decode?im.decode().catch(()=>{}):0,kabin]).then(()=>{va.classList.add('hazir');sonra(sade?0:460,ac)})};
 im.onerror=()=>{if(y&&!im.dataset.dik){im.dataset.dik=1;im.src=image(c);return}im.onerror=im.onload=null;im.hidden=true;va.classList.add('hazir','resimsiz');ac()};
 im.src=image(c,y);
 sonra(5000,ac);                       // bağlantı yavaşsa kabinde bekletme
 if(!sade)Promise.all([yukle(image(c,y)),yukle(veri(c,y))]).then(([r,v])=>{
  if(!va.isConnected||gor)return;
  gor=manzara(cv,r,v);cv.hidden=false;gor.basla();if(gecti)gor.yaklas(1);
  requestAnimationFrame(()=>requestAnimationFrame(()=>va.classList.add('canli')))
 }).catch(()=>{cv.hidden=true})
}
const clamp=n=>Math.min(1,Math.max(0,n)),yum=x=>x*x*(3-2*x);
function gorunur(){
 if(!sahne)return;
 if(document.hidden){cancelAnimationFrame(kare);silence()}
 else{if(audible&&!sahne.vurdu)prime();sahne.son=performance.now();kare=requestAnimationFrame(oyna)}
}
/* Defter gelir, kapak açılır, sayfaya yaklaşılır, mühür iner. */
function oyna(now){
 const s=sahne;if(!s||document.hidden)return;
 if(!s.kitap.isConnected)return stop();
 s.t+=Math.max(0,Math.min(120,now-s.son));s.son=now;
 const t=s.t,d=t-s.an,K=s.kitap.style;
 if(!s.vurdu)vur(-d);
 if(!s.sade){
  K.setProperty('--gel',1-Math.pow(1-clamp(t/760),3));
  K.setProperty('--ac',yum(clamp((t-520)/1050)));
  K.setProperty('--yak',yum(clamp((t-1500)/620))*(1-yum(clamp((d-620)/900))));
  const in_=clamp((d+340)/340),cik=clamp((d-110)/430),h=1-in_*in_+cik*(2-cik);
  const m=s.muhur.style;
  m.opacity=clamp((d+430)/160)*(1-yum(clamp((d-300)/260)));
  m.setProperty('--h',h);m.setProperty('--b',Math.sin(Math.PI*clamp((d+10)/130)));
  s.kitap.style.setProperty('--sar',d>0&&d<260?Math.sin(d/16)*Math.exp(-d/70):0)
 }
 if(d>=0&&!s.vurdu){
  s.vurdu=true;s.kutu.classList.add('basildi');
  s.kutu.querySelector('.vp-yeni').inert=false;
  try{navigator.vibrate?.(28)}catch{}
 }
 if(d>=(s.sade?0:520)&&!s.odul){
  s.odul=true;s.kutu.classList.add('bitti');
  if(document.activeElement===s.root)s.kutu.querySelector('h2').focus({preventScroll:true})
 }
 if(d<(s.sade?60:1700)){kare=requestAnimationFrame(oyna);return}
 s.muhur.hidden=true;kare=0;
 const r=sahne;sahne=null;silence();document.removeEventListener('visibilitychange',gorunur);
 if(r&&context?.state==='running')sonra(900,()=>context.suspend().catch(()=>{}))
}
function open(root,on){
 const kutu=root.querySelector('.vp');if(!kutu?.hidden)return;
 const va=root.querySelector('.va'),yazi=va.querySelector('.va-yazi'),sade=reduced.matches;
 if(yazi.contains(document.activeElement))root.focus({preventScroll:true});
 yazi.inert=true;kutu.hidden=false;va.classList.add('defterli');gor?.don();
 root.scrollTop=0;
 sahne={root,kutu,sade,t:0,son:performance.now(),an:sade?160:2350,vurdu:false,odul:false,kitap:kutu.querySelector('.vp-defter'),muhur:kutu.querySelector('.vp-muhur')};
 if(sade){sahne.kitap.style.cssText='--gel:1;--ac:1;--yak:0;--sar:0';sahne.muhur.hidden=true}
 sound(on);
 document.addEventListener('visibilitychange',gorunur);
 kare=requestAnimationFrame(oyna)
}
window.StudoraArrival={image,prefetch,saat,yer:c=>YER[c]?.[1]||'',show,open,prepare,sound,stop};
})();
