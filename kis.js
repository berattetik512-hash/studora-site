/* Studora: kış vadisi (yalnızca bilgisayarda yüklenir: index.html, window.KIS).
   "Bugün" ve geri sayım kartları aynı karlı vadiye bakan iki pencere gibidir. Vadi önceden 3B çizildi; img/kis.webp içinde
   güneşin 7 konumu, gökyüzü ve kulübe lambası ayrı ayrı ışık katmanları olarak durur. Burada günün saatine göre karıştırılırlar:
   Güneş'in ve Ay'ın o anki gerçek yüksekliği hesaplanır, renkler ve gölgeler ona göre oluşur (güneş kışın 17.30'da, yazın 20.20'de batar).
   Bu hesap dakikada bir yapılır. Sürekli çalışan tek şey kar, yıldız ve baca dumanıdır; kart görünmezken onlar da durur.
   Haftanın günleri vadideki 7 ladindir: boy = o günkü süre, soluk ladin = bugünün hedefi, yıldız = hedefi tutan gün. */
(()=>{
const still=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>still.matches||document.documentElement.classList.contains('calm');
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const seeded=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---------- 1) Güneş ve Ay ---------- */
const RAD=Math.PI/180;
/* konum izni istenmez: Türkiye saatinde ülkenin ortası, başka saat diliminde o dilimin ortası alınır */
const PLACE=(()=>{let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  return z==='Europe/Istanbul'||z==='Turkey'?{lat:39.3,lon:32.6}:{lat:39,lon:-new Date().getTimezoneOffset()/4}})();
function sky_(d,ra,dec){
  let H=((280.46061837+360.98564736629*d+PLACE.lon)*RAD-ra)%(2*Math.PI);if(H>Math.PI)H-=2*Math.PI;if(H<-Math.PI)H+=2*Math.PI;
  const f=PLACE.lat*RAD,H0=Math.acos(clamp(-Math.tan(f)*Math.tan(dec),-1,1));
  return {alt:Math.asin(Math.sin(f)*Math.sin(dec)+Math.cos(f)*Math.cos(dec)*Math.cos(H))/RAD,s:clamp((H+H0)/(2*H0||1),0,1),am:H<0};
}
function bodies(t){
  const d=t/864e5-10957.5,e=23.439*RAD,g=(357.529+.98560028*d)*RAD,L=(280.459+.98564736*d+1.915*Math.sin(g)+.02*Math.sin(2*g))*RAD;
  const sun=sky_(d,Math.atan2(Math.cos(e)*Math.sin(L),Math.cos(L)),Math.asin(Math.sin(e)*Math.sin(L)));
  const M=(134.963+13.064993*d)*RAD,F=(93.272+13.22935*d)*RAD,D=(297.85+12.190749*d)*RAD;
  const l=(218.316+13.176396*d+6.289*Math.sin(M)+1.274*Math.sin(2*D-M)+.658*Math.sin(2*D))*RAD,b=5.128*Math.sin(F)*RAD;
  const moon=sky_(d,Math.atan2(Math.sin(l)*Math.cos(e)-Math.tan(b)*Math.sin(e),Math.cos(l)),Math.asin(Math.sin(b)*Math.cos(e)+Math.cos(b)*Math.sin(e)*Math.sin(l)));
  moon.ph=((l-L)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);moon.lit=(1-Math.cos(moon.ph))/2;   /* 0 yeni ay, π dolunay */
  return {sun,moon};
}

/* ---------- 2) Renkler: güneş yüksekliğine göre ---------- */
/* derece | gökyüzü: tepe, orta, alt, ufuk, güneş tarafındaki ufuk | güneş ışığı (r,g,b) | ortam gücü | pozlama | sis */
const KEYS=[
  [-18,'080d29','101841','1b2759','26346e','26346e',0,0,0,1,1,.9],
  [-12,'0b1133','19204f','2e336c','484684','5e4f8e',0,0,0,1,1,1],
  [-8,'131947','2a2d6b','524889','7f5f9b','b0708f',0,0,0,.95,1.05,1],
  [-4,'1d2863','40448a','80629f','c1829a','f29a76',.05,.016,.016,.85,1.08,1],
  [-1,'293a7e','575a9f','a076a5','df9591','ffab66',1.15,.34,.2,.7,1.08,1],
  [1.5,'324c98','6671b3','b58cb0','eda794','ffc071',2.9,1.12,.48,.62,1.02,1],
  [5,'375cab','6c89c6','b4a5c2','edc1a6','ffd593',3.9,2.05,1.05,.6,.96,.95],
  [11,'3264b5','6295d4','a3bbdc','dbd2cf','fae0ba',4,2.85,1.95,.6,.88,.85],
  [20,'2c63ba','5690d8','91bce8','c6dbed','e2e4e2',3.9,3.25,2.6,.62,.82,.8],
  [30,'2860b8','508dd6','8dbbe9','c1daf0','d8e4ee',3.9,3.4,2.85,.62,.8,.78]
];
const lin=c=>c<=.04045?c/12.92:Math.pow((c+.055)/1.055,2.4),enc=c=>c<=0?0:c>=1?1:c<=.0031308?c*12.92:1.055*Math.pow(c,1/2.4)-.055;
const toLab=h=>{const [r,g,b]=[0,2,4].map(i=>lin(parseInt(h.substr(i,2),16)/255)),l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  return [.2104542553*l+.793617785*m-.0040720468*s,1.9779984951*l-2.428592205*m+.4505937099*s,.0259040371*l+.7827717662*m-.808675766*s]};
const fromLab=([L,a,b])=>{const l=(L+.3963377774*a+.2158037573*b)**3,m=(L-.1055613458*a-.0638541728*b)**3,s=(L-.0894841775*a-1.291485548*b)**3;
  return [enc(4.0767416621*l-3.3077115913*m+.2309699292*s),enc(-1.2684380046*l+2.6097574011*m-.3413193965*s),enc(-.0041960863*l-.7034186147*m+1.707614701*s)]};
KEYS.forEach(k=>{for(let i=1;i<6;i++)k[i]=toLab(k[i])});
function palette(h){
  h=clamp(h,-18,30);let i=0;while(i<KEYS.length-2&&KEYS[i+1][0]<h)i++;
  const a=KEYS[i],b=KEYS[i+1],t=clamp((h-a[0])/(b[0]-a[0]),0,1),L=n=>a[n].map((v,j)=>mix(v,b[n][j],t)),N=n=>mix(a[n],b[n],t);
  const lab=[1,2,3,4,5].map(L);
  return {lab,sky:lab.map(fromLab),sun:[N(6),N(7),N(8)],amb:N(9),ex:N(10),fog:N(11)};
}
/* o anın bütün ışıkları */
function scene(now){
  const {sun,moon}=bodies(+now),h=sun.alt,p=palette(h),hour=now.getHours()+now.getMinutes()/60,L=p.sky.map(c=>c.map(lin)),s=sun.s;
  const rnd=seeded(now.getFullYear()*372+now.getMonth()*31+now.getDate()),cloud=.35+.6*rnd(),fogd=.12+.4*rnd(),flake=.75+.6*rnd();   /* her günün havası biraz farklı */
  const awake=hour<6.3?1-sm(.2,.7,hour):sm(6.3,6.7,hour);                    /* kulübede 00.30–06.30 arası ışıklar kapalı */
  const lamp=sm(3.5,-3,h)*awake,mist=sun.am?fogd*sm(-9,-3,h)*(1-sm(5,16,h)):0;
  const night=sm(-4,-12,h),mv=sm(-3,-9,h)*sm(-1,8,moon.alt),ml=mv*(.3+.7*moon.lit);
  const zen=[0,1,2].map(i=>L[0][i]*.45+L[1][i]*.55),half=(k,i)=>mix(L[3][i],L[4][i],.55*k);
  const A=p.amb*1.35,fill=sm(-6,-14,h);
  return {now,h,s,moon,p,lamp,mist,night,cloud,flake,hour,mv,
    sunC:p.sun.map(v=>v*.31),moonC:[.135*ml,.19*ml,.33*ml],
    top:zen.map((v,i)=>v*2*A+[.01,.015,.032][i]*fill),left:[0,1,2].map(i=>half(1-s,i)*.5*A+[.005,.0075,.016][i]*fill),right:[0,1,2].map(i=>half(s,i)*.5*A+[.005,.0075,.016][i]*fill),
    fogC:[0,1,2].map(i=>lin(p.sky[3][i]*.55+p.sky[2][i]*.45)),line:20-22*clamp((h+1.6)/3.8,0,1)};
}
/* gökyüzündeki yol: sayının sağından doğar, öğlen zirvenin solunda en tepededir, öğleden sonra dağın sağ sırtından aşağı iner */
const sunX=s=>.5+.47*Math.pow(s,2.2),sunY=s=>120-72*Math.sin(Math.PI*s);    /* x: kart genişliğine oran, y: 200 px'lik karta göre */

/* ---------- 3) Işık katmanları ---------- */
/*KARO*/const ATLAS={src:'img/kis.webp?v=1',tw:261.12,th:104.64,t:{Aa:[4,1180,457,183,1.75015],Ael:[1108,1877,366,146,1.40165],Aer:[1478,1877,366,146,1.40165],Aet:[465,1180,457,183,1.75015],Ag0:[1387,1180,366,146,1.40165],Ag1:[1108,1367,366,146,1.40165],Ag2:[1478,1367,366,146,1.40165],Ag3:[1108,1537,366,146,1.40165],Ag4:[1478,1537,366,146,1.40165],Ag5:[1108,1707,366,146,1.40165],Ag6:[1478,1707,366,146,1.40165],Alam:[926,1180,457,183,1.75015],Aton:[1108,2047,366,146,1.40165],a:[4,4,1925,290,1.75],bulut:[4,3237,1024,112,1],el:[4,2557,1100,166,1],er:[4,2727,1100,166,1],et:[4,298,1925,290,1.75],g0:[4,1367,1100,166,1],g1:[4,1537,1100,166,1],g2:[4,1707,1100,166,1],g3:[4,1877,1100,166,1],g4:[4,2047,1100,166,1],g5:[4,2217,1100,166,1],g6:[4,2387,1100,166,1],lam:[4,886,1925,290,1.75],olcu:[1757,1180,24,8,8],sis:[4,592,1925,290,1.75],ton:[4,3067,1100,166,1],yuk:[4,2897,1100,166,1]}};/*KARO-SON*/
const PANO_W=1100,PANO_TOP=37,PANO_H=166,HERO=959;       /* vadinin 200 px'lik karttaki ölçüleri (css px) */
let atlas=null,cloudT=null,failed=false;
const nap=()=>new Promise(r=>setTimeout(r,0));
function load(){if(load.p)return load.p;
  return load.p=new Promise((ok,no)=>{const im=new Image();im.decoding='async';im.onload=()=>(im.decode?im.decode():Promise.resolve()).then(()=>ok(im),()=>ok(im));im.onerror=no;im.src=window.KIS_GORSEL||ATLAS.src})}
/* karonun bir bölümünü istenen boyutta okur: gri değerler (ya da renk tonu için 3 kanal) */
let rc=null;
function read(name,x,y,w,h,cw,ch,rgb){
  const t=ATLAS.t[name];if(!rc){rc=document.createElement('canvas').getContext('2d',{willReadFrequently:true})}
  if(rc.canvas.width!==cw||rc.canvas.height!==ch){rc.canvas.width=cw;rc.canvas.height=ch}
  rc.imageSmoothingEnabled=true;rc.imageSmoothingQuality=cw<w*t[4]*.8?'medium':'low';rc.globalCompositeOperation='copy';   /* yalnızca belirgin küçültmede pahalı süzme */
  rc.drawImage(atlas,t[0]+x*t[4],t[1]+y*t[4],w*t[4],h*t[4],0,0,cw,ch);
  const d=rc.getImageData(0,0,cw,ch).data,n=cw*ch,o=new Uint8Array(rgb?n*3:n);
  if(rgb)for(let i=0,j=0;i<n*4;i+=4){o[j++]=d[i];o[j++]=d[i+1];o[j++]=d[i+2]}else for(let i=0;i<n;i++)o[i]=d[i*4];
  return o}
const PARTS=['a','g0','g1','g2','g3','g4','g5','g6','et','el','er','lam','sis','yuk'];

const SQ=new Float32Array(256),SQG=new Float32Array(256);for(let i=0;i<256;i++){SQ[i]=(i/255)**2;SQG[i]=1.25*SQ[i]}
const TONE=new Float32Array(2049);for(let i=0;i<2049;i++)TONE[i]=1-Math.exp(-1.18*i/256);         /* 0..8 ışık → ekran */
const ENC=new Float32Array(1025);for(let i=0;i<1025;i++)ENC[i]=enc(i/1024)*255;
const NOISE=new Float32Array(4096);{const r=seeded(7);for(let i=0;i<4096;i++)NOISE[i]=r()}      /* renk basamaklarını gizleyen kumlama */
const weights=s=>{const q=clamp(s,0,1)*6,i=Math.min(5,q|0),t=q-i;return [i,t*t*(3-2*t)]};
/* katmanları o anın ışığıyla birleştirir */
function relight(T,out,q,sprite){
  const n=T.a.length,ex=q.p.ex*256,[i0,w]=weights(q.s),[j0,v]=weights(q.moon.s),A=T.a,ga=T['g'+i0],gb=T['g'+(i0+1)],ma=T['g'+j0],mb=T['g'+(j0+1)];
  const S=q.sunC,M=q.moonC,hasS=S[0]>.0005,hasM=M[2]>.0005,U=q.top,Lf=q.left,Rt=q.right,lp=q.lamp,F=q.fogC,fa=.62*q.p.fog,tint=T.ton,et=T.et,el=T.el,er=T.er,lam=T.lam,sis=T.sis,yuk=T.yuk;
  const alp=new Float32Array(256),mz=new Float32Array(256);
  for(let i=0;i<256;i++){const z=22*SQ[i];alp[i]=sprite?sm(-1,2.2,q.h):sm(q.line-2.2,q.line+2.2,z);mz[i]=q.mist*Math.exp(-z/2.2)}
  const g1=1-w,m1=1-v;
  for(let i=0,k=0,c=0;i<n;i++,k+=4,c+=3){
    const a=A[i];if(!a){out[k+3]=0;continue}
    const t=SQ[et[i]],l=SQ[el[i]],r=SQ[er[i]],z=yuk?yuk[i]:255;let R=t*U[0]+l*Lf[0]+r*Rt[0],G=t*U[1]+l*Lf[1]+r*Rt[1],B=t*U[2]+l*Lf[2]+r*Rt[2];
    if(hasS){const g=(SQG[ga[i]]*g1+SQG[gb[i]]*w)*alp[z];R+=g*S[0];G+=g*S[1];B+=g*S[2]}
    if(hasM){const g=SQG[ma[i]]*m1+SQG[mb[i]]*v;R+=g*M[0];G+=g*M[1];B+=g*M[2]}
    R*=tint[c]*.01;G*=tint[c+1]*.01;B*=tint[c+2]*.01;
    if(lp&&lam[i]){const g=SQ[lam[i]]*lp;R+=g*1.9;G+=g*.99;B+=g*.33}
    R=TONE[R*ex>2048?2048:R*ex|0];G=TONE[G*ex>2048?2048:G*ex|0];B=TONE[B*ex>2048?2048:B*ex|0];
    if(sis){const d=sis[i]*.00392157;if(d){const m=1-(1-d*fa)*(1-(d>.2?1:d*5)*mz[z]);R+=(F[0]-R)*m;G+=(F[1]-G)*m;B+=(F[2]-B)*m}}
    const e=NOISE[i*7&4095]-.5;out[k]=ENC[R*1024|0]+e+.5;out[k+1]=ENC[G*1024|0]+e+.5;out[k+2]=ENC[B*1024|0]+e+.5;out[k+3]=a}
}

/* ---------- 4) Pencere: bir kartın manzarası ---------- */
class Win{
  constructor(set,card,o){
    this.set=set;this.card=card;this.o=o;this.T=null;this.key='';this.on=false;
    const kutu=()=>{const e=document.createElement('span');e.className='ks';e.setAttribute('aria-hidden','true');return e};
    const box=kutu(),on=o.genis?kutu():box;card.prepend(box);this.box=box;
    /* geniş manzara: gökyüzü gün sayısının arkasında, dağlar önünde */
    if(o.genis){box.classList.add('ks-arka');on.classList.add('ks-ondeki');card.querySelector('.an-cd').after(on)}
    const cv=c=>{const e=document.createElement('canvas');e.className=c;(/land|snow/.test(c)?on:box).append(e);return e.getContext('2d')};
    this.sky=cv('ks-sky');this.fx=cv('ks-fx');this.land=cv('ks-land');if(o.trees)this.tr=cv('ks-tree');
    box.insertAdjacentHTML('beforeend','<i class="ks-shade"></i>');this.sn=cv('ks-snow');
    set.wins.push(this)}
  /* kartın vadide baktığı yer: yan yana iki kart kesintisiz tek manzara oluşturur */
  view(){   /* offset* ölçüleri: sayfa geçişindeki büyüme/küçülme animasyonundan etkilenmez */
    const c=this.card,W=c.offsetWidth,H=c.offsetHeight;if(!W||!H)return null;
    if(this.o.genis){this.disc=true;const g=clamp(H*.14,40,90),h=H-28,k=Math.max((h-g)/201,W/(PANO_W-2)),w=W/k;return {W,H,k,x:PANO_W-w-1,w,o:h-201*k}}   /* o: vadinin üstünde kalan fazladan gökyüzü */
    const zoom=(w,h)=>Math.max(h/200,w/(PANO_W-2)),at=w=>Math.min(PANO_W-w,HERO-mix(.645,.69,clamp((w-407)/43,0,1))*w),k=zoom(W,H),w=W/k;let x=at(w);
    const m=this.o.trees&&(this.set.wins.find(q=>q!==this)||{}).card;this.disc=!this.o.trees||!m||!m.offsetWidth;   /* güneş ve ay tek pencerede görünür */
    if(m&&m.offsetWidth)x=Math.abs(m.offsetTop-c.offsetTop)<4?at(m.offsetWidth/zoom(m.offsetWidth,m.offsetHeight))+(c.offsetLeft-m.offsetLeft)/k:44;
    return {W,H,k,x:clamp(x,0,PANO_W-w),w}}
  async fit(){
    const v=this.view();if(!v)return false;const dpr=Math.min(this.o.genis?1.4:2,devicePixelRatio||1),key=[v.W,v.H,v.x.toFixed(1),dpr,!!atlas,this.disc].join();
    if(key===this.key)return true;this.key=key;this.v=v;this.dpr=dpr;const my=this.job=(this.job||0)+1;
    const W=Math.round(v.W*dpr),H=Math.round(v.H*dpr);
    for(const c of [this.sky,this.fx,this.land,this.tr,this.sn])if(c&&(c.canvas.width!==W||c.canvas.height!==H)){c.canvas.width=W;c.canvas.height=H}
    this.W=W;this.H=H;this.y0=Math.round((PANO_TOP*v.k+(v.o||0))*dpr);this.ust=(v.o||0)*dpr;this.f=dpr*v.k;this.stars=null;this.flakes=null;this.drawn='';
    if(!atlas){this.T=null;return true}
    const T={},h=Math.min(PANO_H,(H-this.y0)/this.f),ch=Math.round(h*this.f);this.lh=ch;
    for(const n of PARTS){T[n]=read(n,v.x,0,v.w,h,W,ch);if(!document.hidden)await nap();if(my!==this.job)return false}
    T.ton=read('ton',v.x,0,v.w,h,W,ch,true);this.T=T;
    /* yıldızlar ve ay dağların arkasında kalsın diye ufuk çizgisi */
    this.edge=new Float32Array(W);for(let x=0;x<W;x++){let y=0;while(y<ch&&T.a[y*W+x]<128)y++;this.edge[x]=y+this.y0}
    /* sayının önüne düşen sırtın en yüksek yeri: sayı yalnızca dibinden dağa batar, okunur kalır */
    if(this.o.genis){const L=this.card.querySelector('.an-lb'),a=Math.max(0,Math.round((L.offsetLeft-12)*dpr)),b=Math.min(W,Math.round((L.offsetLeft+Math.min(430,v.W*.3))*dpr));let y=H;for(let x=a;x<b;x++)if(this.edge[x]<y)y=this.edge[x];this.card.style.setProperty('--sirt',Math.round(y/dpr))}
    if(this.o.trees)await this.fitTrees(my);
    return my===this.job}
  async fitTrees(my){
    const b=this.bars();if(!b)return;const s=b.max/96,cw=Math.round(ATLAS.tw*s*this.dpr),ch=Math.round(ATLAS.th*s*this.dpr),T={};
    for(const n of PARTS){if(n==='sis'||n==='yuk')continue;T[n]=read('A'+n,0,0,ATLAS.tw,ATLAS.th,cw,ch);await nap();if(my!==this.job)return}
    T.ton=read('Aton',0,0,ATLAS.tw,ATLAS.th,cw,ch,true);this.S=T;this.sw=cw;this.sh=ch;
    if(!this.spr)this.spr=document.createElement('canvas').getContext('2d');if(!this.sil)this.sil=document.createElement('canvas').getContext('2d');
    for(const c of [this.spr,this.sil]){c.canvas.width=cw;c.canvas.height=ch}}
  async draw(q){   /* üç kısa adım; aralarında tarayıcı kendi işini yapabilir */
    if(!this.v)return;const key=Math.floor(+q.now/6e4)+'|'+this.key+'|'+!!this.T;if(key===this.drawn)return;
    this.paintSky(q);await nap();this.paintLand(q);this.q=q;this.drawn=key;this.ink();if(this.o.trees){await nap();if(this.grown)this.paintTrees()}this.fxAt=0;this.fxClean=false}

  /* gökyüzü: renk geçişi, güneş/ay ve parıltısı, ışık alan bulutlar */
  paintSky(q){
    const {W,H,f}=this,hh=Math.min(H,Math.round(152*f+this.ust)),n=W*hh,im=this.sky.createImageData(W,hh),d=im.data,P=q.p,row=new Float32Array(hh*3),side=P.sky[4],st=[0,.4,.74,1.0001],yh=150*f+this.ust;
    for(let y=0;y<hh;y++){const t=clamp(y/yh,0,1);let k=0;while(k<2&&t>=st[k+1])k++;const u=(t-st[k])/(st[k+1]-st[k]),a=P.lab[k],b=P.lab[k+1],c=fromLab([mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)]);row.set(c,y*3)}
    const one=this.disc,sx=(one?sunX(q.s):q.s*1.25-.05)*W,sy=sunY(q.s)*f+this.ust,mx=sunX(q.moon.s)*W,my=sunY(q.moon.s)*f+this.ust,kx=new Float32Array(W);
    for(let x=0;x<W;x++){const u=(x-sx)/(W*.62);kx[x]=Math.exp(-u*u*2.2)*.95}
    const sun=one?sm(-3,.5,q.h):0,wc=sm(-1,12,q.h),sc=[1,mix(.77,.98,wc),mix(.56,.95,wc)],mv=one?q.mv:0;this.moonAt=one&&mv>.02?[mx/this.dpr,my/this.dpr]:null;
    const cl=cloudT,cw=ATLAS.bw,chh=ATLAS.bh,cy0=-8*f,cs=1/(f*1.15),off=(+q.now/9e4)%cw,ca=q.cloud*mix(.55,.95,sm(-6,3,q.h)),lit=fromLab(P.lab[4].map((v,i)=>{const u=mix(P.lab[3][i],v,mix(.25,1,wc));return i?u*mix(1.05,.7,wc):Math.min(1,u+.07+.10*wc)})),dark=fromLab(P.lab[2].map((v,i)=>i?v:v-.02)),toR=sx>W*.5?1:-1;
    const R1=16*f,R2=62*f,m1=13*f,m2=52*f;
    /* güneş ve ay parıltısı uzaklığa göre tablodan okunur (piksel başına üs alma yok) */
    const lut=(r1,r2,a,b)=>{const t=new Float32Array(513);for(let i=0;i<512;i++){const e=i/128*r2;t[i]=(a*Math.exp(-Math.pow(e/r1,1.1))+b*Math.exp(-e/r2))*(1-i/512)}return t},gs=sun>.01?lut(R1,R2,.5*sun,.32*sun):null,mo=mv*(.35+.65*q.moon.lit),gm=mv>.02?lut(m1,m2,.24*mo,.16*mo):null,is=128/R2,im_=128/m2,rs=(R2*4)**2,rm=(m2*4)**2;
    for(let y=0,i=0,k=0;y<hh;y++){
      const br=row[y*3],bg=row[y*3+1],bb=row[y*3+2],hy=Math.pow(clamp(y/yh,0,1),2.2),dy=y-sy,dm=y-my,cy=(y-cy0)*cs,cr=cl&&cy>=1&&cy<chh-2,ci=cr?(cy|0)*cw:0;
      for(let x=0;x<W;x++,i++,k+=4){
        const w=kx[x]*hy;let r=br+(side[0]-br)*w,g=bg+(side[1]-bg)*w,b=bb+(side[2]-bb)*w;
        if(gs){const u=x-sx,e=u*u+dy*dy;if(e<rs){const o=gs[Math.sqrt(e)*is|0];r+=(sc[0]-r)*o;g+=(sc[1]-g)*o;b+=(sc[2]-b)*o}}
        if(gm){const u=x-mx,e=u*u+dm*dm;if(e<rm){const o=gm[Math.sqrt(e)*im_|0];r+=(.8-r)*o;g+=(.88-g)*o;b+=(1-b)*o}}
        if(cr){const cx=(x*cs+off)%cw|0,v=cl[ci+cx];if(v>3){const v2=cl[ci-cw+(cx+toR*2+cw)%cw],o=v*.00392157*ca,t=clamp(.42+(v-v2)*.012+w*.45,0,1);r+=(mix(dark[0],lit[0],t)-r)*o;g+=(mix(dark[1],lit[1],t)-g)*o;b+=(mix(dark[2],lit[2],t)-b)*o}}
        const e=NOISE[(i*5+y)&4095];d[k]=r*255+e;d[k+1]=g*255+e;d[k+2]=b*255+e;d[k+3]=255}}
    const c=this.sky;c.putImageData(im,0,0);if(hh<H){c.fillStyle=css(P.sky[3]);c.fillRect(0,hh,W,H-hh)}
    if(one){if(sun>.02&&q.h>-1.2)disc(c,sx,sy,9.5*f,sc,sun);if(mv>.02)moonDisc(c,mx,my,8.6*f,q.moon,mv)}}

  paintLand(q){
    const c=this.land;c.clearRect(0,0,this.W,this.H);
    if(!this.T){if(failed)ridges(c,this,q);return}
    const im=c.createImageData(this.W,this.lh);relight(this.T,im.data,q);this.im=im;this.cloudShade(im);c.putImageData(im,0,this.y0);this.box.classList.add('ks-on');this.card.classList.add('ks-var')}

  /* büyük sayının arkasına düşen bulut gölgesi: gündüz parlak karlı tepeler mavimsi koyulaşır, sayı okunur kalır; ayrıntı kaybolmaz */
  cloudShade(im){
    const n=this.card.querySelector('.kv-n');if(!n||!n.offsetWidth)return;const dp=this.dpr,W=this.W,d=im.data,xr=(n.offsetLeft+n.offsetWidth)*dp,yb=(n.offsetTop+n.offsetHeight)*dp-this.y0,x1=Math.min(W,Math.round(xr+95*dp)),y1=Math.min(this.lh,Math.round(yb+36*dp));
    let s=0,k=0;for(let y=0;y<yb;y+=4)for(let x=0;x<xr;x+=6){const i=(y*W+x)*4;if(d[i+3]>128){s+=.2126*lin(d[i]/255)+.7152*lin(d[i+1]/255)+.0722*lin(d[i+2]/255);k++}}
    const S=k?sm(.12,.40,s/k):0;
    if(S>.01){const gx=new Float32Array(x1);for(let x=0;x<x1;x++)gx[x]=1-sm(xr-6*dp,xr+95*dp,x);
      for(let y=0;y<y1;y++){const g=S*(1-sm(yb-4*dp,yb+36*dp,y));for(let x=0;x<x1;x++){const i=(y*W+x)*4,m=g*gx[x];d[i]*=1-.55*m;d[i+1]*=1-.45*m;d[i+2]*=1-.20*m}}}
    /* gökyüzünün sol üstü de aynı bulutla biraz koyulaşır */
    const c=this.sky,g=c.createRadialGradient(0,yb*.5,0,0,yb*.5,xr*1.7);g.addColorStop(0,'rgba(150,170,214,1)');g.addColorStop(.55,'rgba(176,194,228,1)');g.addColorStop(1,'rgba(255,255,255,1)');c.save();c.globalCompositeOperation='multiply';c.globalAlpha=.25+.55*S;c.fillStyle=g;c.fillRect(0,0,W,this.H);c.restore()}

  /* karın üstündeki yazı: kar aydınlıksa koyu, değilse açık mürekkep; ara tonlarda alt kenar hafifçe koyulaşır ki okunur kalsın */
  ink(){
    if(this.o.genis){if(!this.card.classList.contains('vadi')){this.set.home.style.removeProperty('--s1');return}const l=this.lum(.06,.94,-120,-34),s=this.card.style,p=this.q.p.sky;if(l==null)return;const g=l>.3;this.card.classList.toggle('ks-gunduz',g);
      s.setProperty('--ks-alt',(g||l<.09?0:Math.min(.62,1-Math.pow(.09/l,.4545))).toFixed(3));s.setProperty('--ks-tepe',css(p[0]));{const g=this.ground(this.v.W*.08,this.v.H-34),n=this.ground(this.v.W*.92,this.v.H-34);s.setProperty('--ks-ufuk','rgb('+g.map((v,i)=>Math.round((v+n[i])/2)).join(',')+')')}this.set.home.style.setProperty('--s1',css(p[0]));return}
    const l=this.lum(0,.52,-32,-6),r=this.o.trees?this.lum(.52,1,-26,-6):l;if(l==null)return;const s=this.card.style,p=this.q.p.sky,day=Math.min(l,r)>.36,m=Math.max(l,r);
    s.setProperty('--kar-ink',day?'#14204a':'#f6f8ff');s.setProperty('--ks-alt',(day||m<.11?0:Math.min(.5,1-Math.pow(.11/m,.4545))).toFixed(3));
    s.setProperty('--ks-tepe',css(p[0]));s.setProperty('--ks-orta',css(p[1]));
    if(!this.o.trees)this.set.home.style.setProperty('--ks-isik',css(p[4]))}   /* öneri bölümünün üst kenarına düşen pencere ışığı */
  lum(x0,x1,y0,y1){const im=this.im;if(!im)return this.flat?this.flat.reduce((s,v,i)=>s+[.2126,.7152,.0722][i]*lin(v/255),0):null;const W=this.W,a=Math.round(x0*W),b=Math.round(x1*W),u=this.H-this.y0;let s=0,n=0;
    for(let y=Math.round(u+y0*this.dpr);y<u+y1*this.dpr;y+=3)for(let x=a;x<b;x+=9){const i=(y*W+x)*4;if(y<0||i+2>=im.data.length)continue;s+=.2126*lin(im.data[i]/255)+.7152*lin(im.data[i+1]/255)+.0722*lin(im.data[i+2]/255);n++}
    return n?s/n:null}
  ground(x,y){const im=this.im;if(!im)return this.flat||[200,210,235];const W=this.W,yy=clamp(Math.round(y*this.dpr)-this.y0,0,this.lh-1);let r=0,g=0,b=0,n=0;
    for(let q=-6;q<=6;q+=2){const i=(yy*W+clamp(Math.round(x*this.dpr)+q*2,0,W-1))*4;r+=im.data[i];g+=im.data[i+1];b+=im.data[i+2];n++}return [r/n,g/n,b/n]}

  /* ---------- haftanın ağaçları ---------- */
  bars(){const el=this.card.querySelector('.td-bars');if(!el||!el.offsetWidth)return null;const r=this.card.getBoundingClientRect(),sx=r.width?this.card.offsetWidth/r.width:1,cells=[...el.children].map(i=>{const q=i.getBoundingClientRect();return {x:(q.left+q.width/2-r.left)*sx}}),b0=el.getBoundingClientRect();
    return {cells,base:(b0.bottom-r.top)*sx,max:Math.max(20,b0.height*sx)}}
  paintTrees(t,b=this.bars()){
    const c=this.tr;c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,this.W,this.H);const q=this.q,wk=window.tdWeek;if(!q||!wk||!b||!(this.S||this.flat))return;
    if(this.S&&this.relit!==this.drawn){this.relit=this.drawn;const im=this.spr.createImageData(this.sw,this.sh);relight(this.S,im.data,{...q,lamp:0},true);this.spr.putImageData(im,0,0);
      const L=this.spr.createImageData(this.sw,this.sh),lit=Math.max(q.lamp,sm(2,-5,q.h));if(!this.sprL)this.sprL=document.createElement('canvas').getContext('2d');this.sprL.canvas.width=this.sw;this.sprL.canvas.height=this.sh;relight(this.S,L.data,{...q,lamp:lit*1.15},true);this.sprL.putImageData(L,0,0);
      const s=this.sil;s.globalCompositeOperation='copy';s.drawImage(this.spr.canvas,0,0);s.globalCompositeOperation='source-in';s.fillStyle='#fff';s.fillRect(0,0,this.sw,this.sh)}
    const dp=this.dpr,fw=(this.sw||0)/4,ORD=[0,1,2,3,1,0,2],grow=t==null?1:t,mx=Math.max(wk.goal,...wk.v,1),min=.16,ht=m=>b.max*(min+(1-min)*m/mx);
    c.scale(dp,dp);c.imageSmoothingQuality='high';
    const day=sm(-1,4,q.h),moonS=q.mv*q.moon.lit*(1-day),s=day>0?q.s:q.moon.s,up=.13+.8*Math.sin(Math.PI*s),kx=clamp((1-2*s)/up,-2.4,2.4),sh=.42*day+.24*moonS;
    const BASE=.95,place=(i,h,al,src)=>{const g=b.cells[i];if(!src){c.globalAlpha=al;pine(c,g.x,b.base+1,h,al<1?'#fff':css(q.p.sky[0].map(v=>v*.55)),al<1?null:rgba(this.flat,1));c.globalAlpha=1;return}const k=h/(b.max*.985),w=fw/dp*k,hh=this.sh/dp*k*BASE;c.globalAlpha=al;c.drawImage(src,ORD[i]*fw,0,fw,this.sh*BASE,g.x-w/2,b.base-hh+1,w,hh);c.globalAlpha=1};
    /* gölgeler: ışığın tersine uzar, sabah sağa akşam sola; diplerinde yumuşak temas gölgesi */
    const dark=q.top.map(v=>enc(v*.42)*255);
    b.cells.forEach((g,i)=>{const m=wk.v[i];if(!m&&i<6)return;const h=ht(m)*grow,k=h/b.max,w=fw/dp*k,hh=this.sh/dp*k*BASE;
      if(sh>.02&&this.S){c.save();c.translate(g.x,b.base-1);c.transform(.34,.17,-kx,-.13,0,0);c.globalAlpha=sh;c.drawImage(this.sha(),ORD[i]*fw,0,fw,this.sh*BASE,-w/2,-hh,w,hh);c.restore()}
      const r=h*.33,o=c.createRadialGradient(0,0,0,0,0,r);o.addColorStop(0,rgba(dark,.62));o.addColorStop(.5,rgba(dark,.30));o.addColorStop(1,rgba(dark,0));c.save();c.translate(g.x+kx*h*.05,b.base+.5);c.scale(1,.15);c.fillStyle=o;c.beginPath();c.arc(0,0,r,0,7);c.fill();c.restore()});
    b.cells.forEach((g,i)=>{
      const m=wk.v[i],now=i===6,h=ht(m)*grow,gr=this.ground(g.x,b.base+5),met=m>=wk.goal;
      if(now&&!met)place(i,ht(wk.goal),mix(.22,.36,sm(-4,8,q.h)),this.S&&this.sil.canvas);                /* bugünün hedefi: soluk ladin */
      if(m||now)place(i,h,1,this.S&&(met?this.sprL:this.spr).canvas);
      if(!m&&!now){c.fillStyle=rgba(gr.map(v=>Math.min(255,v*1.07+5)),1);c.beginPath();c.ellipse(g.x,b.base+1,8,2.6,0,Math.PI,0);c.fill()}   /* çalışılmayan gün: yalnızca kar yığını */
      if(met)star(c,g.x,b.base-h*1.015,Math.max(3.6,b.max*.052),q)})}
  sha(){if(this.shaAt!==this.drawn){this.shaAt=this.drawn;if(!this.shc)this.shc=document.createElement('canvas').getContext('2d');const c=this.shc,q=this.q;c.canvas.width=this.sw;c.canvas.height=this.sh;const lg=c.createLinearGradient(0,0,0,this.sh),d=q.top.map((v,i)=>enc(v*.55)*255);
      lg.addColorStop(0,rgba(d,.05));lg.addColorStop(.45,rgba(d,.55));lg.addColorStop(1,rgba(d,1));c.fillStyle=lg;c.fillRect(0,0,this.sw,this.sh);c.globalCompositeOperation='destination-in';c.drawImage(this.sil.canvas,0,0)}
    return this.shc.canvas}
  growTrees(){if(!this.o.trees||!(this.S||this.flat))return;if(calm()||this.grown){this.grown=1;return this.paintTrees()}
    this.grown=1;const b=this.bars(),t0=performance.now(),step=t=>{const u=clamp((t-t0)/1100,0,1);this.paintTrees(1-Math.pow(1-u,4),b);if(u<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
}
const css=c=>'rgb('+c.map(v=>Math.round(v*255)).join()+')',rgba=(c,a)=>'rgba('+c.map(Math.round).join()+','+a+')';
function disc(c,x,y,r,col,a){c.save();c.globalAlpha=a;const g=c.createRadialGradient(x,y,0,x,y,r*1.12);g.addColorStop(0,'#fffdf4');g.addColorStop(.84,css(col.map((v,i)=>mix(v,1,.45))));g.addColorStop(1,'rgba(255,240,210,0)');c.fillStyle=g;c.beginPath();c.arc(x,y,r*1.12,0,7);c.fill();c.restore()}
/* Ay: gerçek evresi ve denizleriyle */
function moonDisc(c,x,y,r,m,a){const n=Math.max(8,Math.ceil(r*2.4)),im=c.createImageData(n,n),d=im.data,sx=Math.sin(m.ph),cx=-Math.cos(m.ph);
  const sea=[[-.35,-.28,.34],[.12,-.42,.24],[.42,-.12,.22],[-.45,.18,.26],[.02,.05,.2],[.5,.25,.14]];
  for(let j=0,k=0;j<n;j++)for(let i=0;i<n;i++,k+=4){const u=(i+.5-n/2)/r,v=(j+.5-n/2)/r,q=u*u+v*v,e=clamp((1-Math.sqrt(q))*r+.5,0,1);if(!e)continue;const z=Math.sqrt(Math.max(0,1-q));
    let s=0;for(const [p,w,R] of sea)s+=Math.exp(-((u-p)**2+(v-w)**2)/(R*R));const L=sm(-.06,.2,u*sx+z*cx),b=(1-.17*Math.min(1,s))*(.9+.1*z);d[k]=246*b;d[k+1]=248*b;d[k+2]=255*b;d[k+3]=255*e*a*(.05+.95*L)}
  const t=document.createElement('canvas');t.width=t.height=n;t.getContext('2d').putImageData(im,0,0);c.save();c.translate(x,y);c.rotate(-.35);c.drawImage(t,-n/2,-n/2);c.restore()}
function star(c,x,y,r,q){c.save();c.translate(x,y);const n=1-sm(-2,6,q.h),g=c.createRadialGradient(0,0,0,0,0,r*(2.6+2*n));g.addColorStop(0,'rgba(255,214,120,'+(.55+.3*n)+')');g.addColorStop(1,'rgba(255,196,90,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,r*(2.6+2*n),0,7);c.fill();
  c.fillStyle='#ffe08a';c.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,R=i%2?r*.46:r;c.lineTo(Math.cos(a)*R,Math.sin(a)*R)}c.closePath();c.fill();c.restore()}
/* görsel yüklenemezse: sade tepeler */
function ridges(c,w,q){const {W,H,f}=w,P=q.p.sky;[[98,20,.7,.013],[128,13,.45,.021],[156,7,.2,.017]].forEach(([y,a,t,s],i)=>{c.fillStyle=css(P[3].map((v,j)=>mix([.80,.86,.96][j]*mix(.35,1,sm(-10,8,q.h)),v,t)));c.beginPath();c.moveTo(0,H);for(let x=0;x<=W;x+=4){const u=x/f;c.lineTo(x,(y-a*(Math.sin(u*s+i*2)+.6*Math.sin(u*s*2.3+i)))*f)}c.lineTo(W,H);c.fill()});
  w.flat=[.80,.86,.96].map((v,j)=>255*mix(v*mix(.35,1,sm(-10,8,q.h)),P[3][j],.2));w.box.classList.add('ks-on')}
function pine(c,x,y,h,col,snow){const w=h*.23;for(let i=0;i<4;i++){const t=y-h*(.08+.23*i),r=w*(1-i*.2);c.fillStyle=col;c.beginPath();c.moveTo(x-r,t);c.lineTo(x,t-h*.31);c.lineTo(x+r,t);c.quadraticCurveTo(x,t-h*.05,x-r,t);c.fill();if(snow){c.fillStyle=snow;c.beginPath();c.moveTo(x-r*.52,t-h*.15);c.lineTo(x,t-h*.31);c.lineTo(x+r*.52,t-h*.15);c.quadraticCurveTo(x,t-h*.19,x-r*.52,t-h*.15);c.fill()}}}

/* ---------- 5) Hareket: kar, yıldız, kuzey ışığı, duman, kuşlar ---------- */
const CHIM=[917,121],WIND=[[898,145.5],[915,145.5]];                          /* bacanın ve pencerelerin vadideki yeri */
const spr=new Map();
function dot(px){px=Math.max(3,Math.round(px));let c=spr.get(px);if(c)return c;c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),m=px/2,r=g.createRadialGradient(m,m,0,m,m,m);
  r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.8)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,px,px);spr.set(px,c);return c}
function flakes(w){const {W,H}=w.v,R=Math.random,n=Math.round(clamp(W*H/4600,14,34)*(w.q?w.q.flake:1));w.flakes=[];
  for(let i=0;i<n;i++){const L=i%8<4?0:i%8<7?1:2;w.flakes.push({x:R()*W,y:R()*H,r:[1,1.7,2.9][L]*(.8+R()*.4),a:[.5,.7,.62][L]*(.8+R()*.4),v:[9,17,28][L]*(.8+R()*.4),sw:[5,9,14][L]*(.6+R()*.8),sf:.25+R()*.45,ph:R()*6.283,z:[.35,.62,1][L]})}   /* uzak, orta, yakın */
  w.puffs=[];w.puffT=0}
function snow(w,dt,t){
  const c=w.sn,{W,H}=w.v,dp=w.dpr;if(!w.flakes)flakes(w);c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);const wind=Math.sin(t*.13)*3.5+5,q=w.q;
  /* baca dumanı ve pencere ışığı */
  if(q&&w.T&&!w.o.trees){const k=w.v.k,X=x=>(x-w.v.x)*k,x=X(CHIM[0]),o=w.v.o||0,y=CHIM[1]*k+o;
    if(q.lamp>.03){const fl=.5+.5*Math.sin(t*2.1)*Math.sin(t*1.3+1);WIND.forEach(([a,b],i)=>{const r=(15+2*fl)*k;c.globalAlpha=q.lamp*(.10+.05*(i?fl:1-fl));c.globalCompositeOperation='lighter';c.drawImage(glow(),X(a)-r,b*k+o-r,r*2,r*2)});c.globalCompositeOperation='source-over'}
    const life=q.hour<6.3?0:q.hour<10||q.hour>16.5?1:.45;w.puffT-=dt;if(w.puffT<=0&&life){w.puffT=.55;w.puffs.push({x:0,y:0,a:0,r:1.6,s:Math.random()*6})}
    const col=q.p.sky[1].map((v,i)=>Math.round(255*mix(v,.93,mix(.34,.72,sm(-8,6,q.h)))));
    for(const p of w.puffs){p.a+=dt;const u=p.a/6;p.y-=dt*(6.5-u*2);p.x+=dt*(wind*.42+Math.sin(p.a*1.3+p.s)*1.1);const r=(1.5+u*7)*k;c.globalAlpha=life*.30*Math.sin(Math.PI*Math.min(1,u*.96+.04))*(1-u*.4);c.drawImage(smoke(col),x+p.x*k-r,y+p.y*k-r,r*2,r*2)}
    w.puffs=w.puffs.filter(p=>p.a<6)}
  for(const f of w.flakes){f.y+=f.v*dt;f.x+=wind*f.z*dt;if(f.y-f.r>H){f.y=-f.r*2;f.x=Math.random()*W}if(f.x-f.r>W)f.x=-f.r;
    const x=f.x+Math.sin(t*f.sf+f.ph)*f.sw,e=clamp(Math.min(f.y,H-f.y)/18,0,1);c.globalAlpha=f.a*e;
    const s=dot(f.r*2.4*dp),d=s.width/dp;c.drawImage(s,x-d/2,f.y-d/2,d,d)}
  c.globalAlpha=1}
let gl_=null;const glow=()=>{if(gl_)return gl_;gl_=document.createElement('canvas');gl_.width=gl_.height=64;const g=gl_.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,190,96,1)');r.addColorStop(.35,'rgba(255,168,72,.42)');r.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=r;g.fillRect(0,0,64,64);return gl_};
let sm_=null,smK='';const smoke=c=>{const k=c.join();if(sm_&&smK===k)return sm_;smK=k;sm_=sm_||document.createElement('canvas');sm_.width=sm_.height=32;const g=sm_.getContext('2d'),r=g.createRadialGradient(16,16,0,16,16,16);r.addColorStop(0,rgba(c,1));r.addColorStop(.5,rgba(c,.5));r.addColorStop(1,rgba(c,0));g.fillStyle=r;g.fillRect(0,0,32,32);return sm_};
/* gökyüzündeki yavaş şeyler: saniyede 12 kez çizilir */
function fx(w,t,dt){
  const c=w.fx,q=w.q;if(!q)return;const {W,H,k}=w.v,dp=w.dpr,n=q.night,busy=n>.02||w.shoot||w.birds||w.disc;
  if(!busy){if(!w.fxClean){c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,w.W,w.H);w.fxClean=true}return}
  c.setTransform(dp,0,0,dp,0,0);c.clearRect(0,0,W,H);
  if(n>.02){
    if(!w.stars){const r=seeded(w.o.trees?21:33),N=Math.round(W*H/1150);w.stars=[];for(let i=0;i<N;i++){const x=r()*W,y=Math.pow(r(),1.25)*(122*k+(w.v.o||0)),b=r();w.stars.push({x,y,r:b>.93?1.25:b>.7?.85:.55,a:.35+.65*r(),p:r()*6.28,f:.5+r()*1.6})}}
    /* kuzey ışığı: gece yarısına doğru belirir */
    const au=n*sm(-14,-22,q.h)*(q.cloud<.9?1:.6)*(w.o.trees?.55:1);if(au>.02)aurora(c,w,t,au);
    c.fillStyle='#fff';for(const s of w.stars){if(w.edge&&s.y*dp>w.edge[clamp(Math.round(s.x*dp),0,w.W-1)]-3*dp)continue;if(w.moonAt&&Math.hypot(s.x-w.moonAt[0],s.y-w.moonAt[1])<17*k)continue;
      c.globalAlpha=n*s.a*(.72+.28*Math.sin(t*s.f+s.p));c.beginPath();c.arc(s.x,s.y,s.r,0,7);c.fill()}
    c.globalAlpha=1}
  if(w.disc){
    w.next=(w.next==null?9+Math.random()*14:w.next)-dt;
    if(w.next<0){if(n>.6){w.shoot={x:W*(.42+Math.random()*.4),y:(10+Math.random()*22)*k,t:0};w.next=45+Math.random()*50}else if(q.h>2){w.birds={t:0,y:(46+Math.random()*22)*k+(w.v.o||0),n:4+(Math.random()*3|0),v:9+Math.random()*4};w.next=60+Math.random()*50}else w.next=20}
    const s=w.shoot;if(s){s.t+=dt;const u=s.t/.9;if(u>=1)w.shoot=null;else{const L=46*k,x=s.x+u*70*k,y=s.y+u*26*k,g=c.createLinearGradient(x-L,y-L*.37,x,y);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,'+.9*Math.sin(Math.PI*u)+')');c.strokeStyle=g;c.lineWidth=1.3;c.lineCap='round';c.beginPath();c.moveTo(x-L,y-L*.37);c.lineTo(x,y);c.stroke()}}
    const b=w.birds;if(b){b.t+=dt;const x0=W*.36+b.t*b.v,al=sm(0,3,b.t)*(1-sm(W*.93,W*1.02,x0));if(x0>W*1.05)w.birds=null;else{c.strokeStyle='rgba(24,34,72,'+.62*al+')';c.lineWidth=1.05;c.lineCap='round';for(let i=0;i<b.n;i++){const j=(i+1>>1),x=x0-j*7.5*k,y=b.y+(i%2?1:-.7)*j*4.2*k+Math.sin(b.t*.7+i)*1.2,f=Math.sin(b.t*7.5+i*1.1)*1.7*k,s=3.1*k;c.beginPath();c.moveTo(x-s,y-f);c.quadraticCurveTo(x-s*.4,y-f*.3-.5,x,y);c.quadraticCurveTo(x+s*.4,y-f*.3-.5,x+s,y-f);c.stroke()}}}}
}
/* kuzey ışığı: küçük bir tuvalde perde perde hesaplanır, büyütülünce yumuşar */
let auC=null;function aurora(c,w,t,a){
  const aw=180,ah=48;if(!auC){auC=document.createElement('canvas').getContext('2d');auC.canvas.width=aw;auC.canvas.height=ah}
  const im=auC.createImageData(aw,ah),d=im.data,o=w.o.trees?-1.4:0;
  for(let x=0;x<aw;x++){
    const u=x/aw*1.25+o,wv=Math.sin(u*4.3+t*.045)*.10+Math.sin(u*9.1-t*.07+1.3)*.045,b1=.80+wv,b2=.60+wv*.7+.05*Math.sin(u*6.2+t*.05),
      r1=.74+.17*Math.sin(u*38+Math.sin(u*7+t*.09)*2.6+t*.16)+.09*Math.sin(u*83-t*.22),env=sm(-.05,.55,Math.sin(u*2.5+t*.03+.4)*.5+.5),e2=sm(.2,.9,Math.sin(u*3.1-t*.025+2.2)*.5+.5);
    for(let y=0;y<ah;y++){
      const v=y/ah,p=b1-v,s=b2-v,i=(p>0?(1-Math.exp(-p*30))*Math.exp(-p*(3.1+1.2*(1-r1))):0)*r1*env,j=(s>0?(1-Math.exp(-s*22))*Math.exp(-s*4.4):0)*e2*.55,h=clamp(p*1.9,0,1),q=(y*aw+x)*4,f=sm(0,.16,v);   /* altta yeşil, yukarı doğru mora döner */
      d[q]=mix(54,142,h)*i+118*j;d[q+1]=mix(230,104,h)*i+92*j;d[q+2]=mix(168,214,h)*i+206*j;d[q+3]=255*f*Math.min(1,i+j)}}
  auC.putImageData(im,0,0);c.save();c.globalCompositeOperation='screen';c.globalAlpha=a*.8;c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high';c.drawImage(auC.canvas,0,2*w.v.k,w.v.W,104*w.v.k+(w.v.o||0));c.restore()}

/* ---------- 6) Kurulum: iki kart, tek döngü, dakikada bir ışık hesabı ---------- */
const sets=[];
let fixed=null;                                                               /* önizleme için belirli bir an */
function setup(home,cd,td,ek){
  const set={home,wins:[]},wins=set.wins,t0=performance.now();let raf=0,last=0,busy=false,again=false,mv=0;sets.push(set);
  const live=()=>!document.hidden&&!calm()&&wins.some(w=>w.on&&w.v);
  const frame=ts=>{raf=0;if(!live())return;const dt=last?Math.min(.05,(ts-last)/1000):0,t=(ts-t0)/1000;last=ts;
    for(const w of wins){if(!w.on||!w.v)continue;snow(w,dt,t);w.fxAt=(w.fxAt||0)-dt;if(w.fxAt<=0){fx(w,t,.083);w.fxAt=.083}}   /* gökyüzü saniyede 12 kare */
    raf=requestAnimationFrame(frame)};
  const start=()=>{if(!raf&&live()){last=0;raf=requestAnimationFrame(frame)}};
  const update=set.update=async()=>{
    if(!ready)return;if(busy){again=true;return}busy=true;
    try{do{again=false;const q=scene(fixed||new Date());
      for(const w of wins){if(!w.card.offsetWidth||!await w.fit())continue;await w.draw(q);await nap();if(w.o.trees&&!w.grown)w.growTrees();if(calm()){snow(w,0,8);fx(w,8,0)}}}while(again)}
    catch(e){console.warn('Kış vadisi',e)}
    busy=false;start()};
  const io=window.IntersectionObserver&&new IntersectionObserver(es=>{es.forEach(e=>{const w=wins.find(w=>w.card===e.target);if(w)w.on=e.isIntersecting});start()});
  const fine=matchMedia('(hover:hover) and (pointer:fine)'),lean=(x,y)=>{cancelAnimationFrame(mv);mv=requestAnimationFrame(()=>wins.forEach(w=>{w.box.style.setProperty('--mx',x);w.box.style.setProperty('--my',y)}))};
  for(const [card,o] of [[cd,ek||{}],[td,{trees:true}]]){if(!card)continue;const w=new Win(set,card,o);if(o.genis){const m=matchMedia('(min-width:1100px)'),f=()=>{card.classList.toggle('vadi',m.matches);w.drawn=''};f();m.addEventListener('change',f)}else card.classList.add('kv');
    if(io)io.observe(card);else w.on=true;if(window.ResizeObserver)new ResizeObserver(update).observe(card);
    card.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!fine.matches||calm())return;const r=card.getBoundingClientRect();lean(((e.clientX-r.left)/r.width-.5).toFixed(3),((e.clientY-r.top)/r.height-.5).toFixed(3))},{passive:true});
    card.addEventListener('pointerleave',()=>lean(0,0))}
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){update();start()}});
  still.addEventListener&&still.addEventListener('change',update);
  /* süreler değişince (v2.js) yalnızca ağaçlar yeniden çizilir */
  addEventListener('tdweek',()=>wins.forEach(w=>{if(w.o.trees&&w.q)w.grown?w.paintTrees():w.growTrees()}));
  {const p=scene(fixed||new Date()).p.sky;home.style.setProperty('--ks-tepe',css(p[0]));home.style.setProperty('--ks-orta',css(p[1]));home.style.setProperty('--ks-isik',css(p[4]))}   /* görsel gelene kadar doğru gökyüzü rengi */
  if(ready)update()}
let ready=false;const refresh=()=>{ready=true;sets.forEach(s=>s.update())};
const yukle=()=>{setTimeout(()=>{if(!ready)refresh()},700);                                       /* görsel gecikirse gökyüzü ve kar yine de başlar */
load().then(im=>{atlas=im;const t=ATLAS.t.bulut;ATLAS.bw=Math.round(t[2]);ATLAS.bh=Math.round(t[3]);cloudT=read('bulut',0,0,t[2]/t[4],t[3]/t[4],ATLAS.bw,ATLAS.bh);
  /* bazı gizlilik tarayıcıları tuval okumasını bozar: ölçü karesi tutmuyorsa sade tepeler çizilir */
  const k=read('olcu',0,0,3,1,3,1);if(k[0]>16||Math.abs(k[1]-128)>16||k[2]<239)throw new Error('tuval okunamıyor');
}).catch(e=>{atlas=null;cloudT=null;failed=true;console.warn('Kış görseli',e)}).then(()=>{sets.forEach(s=>s.wins.forEach(w=>{w.key=w.drawn=''}));refresh()});
setInterval(()=>{if(!document.hidden&&!fixed)refresh()},60000);
addEventListener('hashchange',()=>{const h=location.hash;if(!h||h==='#'||h==='#home')setTimeout(refresh,60)})};
window.kisVadi={setup,scene,sets,lab:fromLab,saat(d){fixed=d||null;return refresh()}};
{const home=document.getElementById('p-home');if(home){const g=document.getElementById('an-hero');if(g)kisVadi.geri=()=>{kisVadi.geri=null;yukle();setup(home,g,null,{genis:true})};   /* geniş manzarayı vadi.js çizer; o çalışamazsa buraya dönülür */
  else{yukle();setup(home,home.querySelector('.in>button.card[data-g="sayac"]'),home.querySelector('.td'))}}}
})();
