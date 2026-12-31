/* Studora · Bilgi haritası. Tek tuval; yalnızca bir şey değişince çizer, dururken işlemci kullanmaz.
   Deniz, kıyı ve komşu ülkeler bir kez hazırlanıp resim olarak saklanır (zemin); kamera, panel ve renkler aynı eğriyi kullanır (egri). */
window.BilgiHarita=(R0,sayfa)=>{
const V=window.BILGI_VERI,$=s=>R0.querySelector(s),kok=$('#bilgi'),tuval=$('#tv'),x=tuval.getContext('2d'),pan=$('#pan');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const AZ=matchMedia('(prefers-reduced-motion:reduce)'),sure=t=>AZ.matches?1:t;
const I={bol:'<path d="M9 4 3 6.5v13L9 17l6 3 6-2.5V4.5L15 7z"/><path d="M9 4v13M15 7v13"/>',ikl:'<circle cx="8.5" cy="8.5" r="3.5"/><path d="M8.5 1.800v1M1.800 8.5h1M3.800 3.800l.7.7M13.200 3.800l-.7.7"/><path d="M9.5 20h8a3.700 3.700 0 0 0 .5-7.400 5 5 0 0 0-9.5 1.200A3.200 3.200 0 0 0 9.5 20z"/>',dag:'<path d="m2 19 7-12 4.5 7.5L16 11l6 8z"/><path d="m7 10.5 2 1.5 2-1.5"/>',ova:'<path d="M3 9h5l2-3h5l2 3h4M3 14c3-2 6-2 9 0s6 2 9 0M3 19c3-2 6-2 9 0s6 2 9 0"/>',aka:'<path d="M8 3c-4 4 5 6 1 10s1 5-1 8M16 3c-4 4 5 6 1 10s1 5-1 8"/>',gol:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',mad:'<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M9 9l3 11 3-11"/>',ene:'<path d="M13 2 5 13.5h6L10 22l9-12h-6.5z"/>',tar:'<path d="M12 21V9M12 13c-5 0-7-2.5-7-7 4.5 0 7 2.5 7 7zM12 10c0-4 2-6 6.5-6 0 4-2 6-6.5 6z"/>',fay:'<path d="M3 12h4l2-7 4 14 2.5-9 1.5 2h4"/>'};
const ikon=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${I[k]}</svg>`;
const R={mar:'#4f86cf',ege:'#2fa7a3',akd:'#ec9440',ica:'#e3b93c',kar:'#43a96f',dog:'#cf7f9d',gdo:'#d9644c'},IR={kdz:'#4a9d68',akz:'#d98a3a',mrm:'#4f86cf',ksl:'#e3b93c',srt:'#8a9fd6'};
const kume=(f,c)=>V.il.flatMap((q,i)=>q[f]===c?[i]:[]);
const alan=(g,a,c,i,n)=>({g,a,c,i,n,alan:1});
const KT={
bol:{ad:'Bölgeler',m:'Bir ile dokun, o ilde ne var gör. Renkler il sınırlarına göre yaklaşıktır.',o:[
 ['mar',"Nüfus yoğunluğunda ve sanayide ilk sıradadır. Ortalama yükseltisi en az bölgedir."],['ege',"Dağlar kıyıya dik uzanır. Bu yüzden deniz etkisi içeri girer, kıyı çok girintilidir."],['akd',"Toroslar kıyıya paraleldir. Karstik şekiller, turunçgil ve seracılık öne çıkar."],['ica',"Karasal iklim ve bozkır görülür. Tahıl ve şeker pancarı yetişir, kapalı havzalar yaygındır."],['kar',"Dağlar kıyıya paralel uzanır. Yağış fazla, heyelan sıktır. Kırsal yerleşme dağınıktır."],['dog',"Ortalama yükseltisi en fazla bölgedir. Büyükbaş hayvancılık önemlidir, nüfus yoğunluğu azdır."],['gdo',"Yaz sıcaklığı ve buharlaşma en fazladır. GAP, petrol ve kırmızı mercimekle öne çıkar."]].map(([k,n])=>alan(k,V.B[k],R[k],kume(1,k),n))},
ikl:{ad:'İklim',m:'İller tek iklime konduğu için sınırlar yaklaşıktır. Geçişler gerçekte yavaş yavaş olur.',o:[
 ['kdz','Karadeniz iklimi','Her mevsim yağışlıdır, en çok yağış sonbaharda düşer. Yıllık sıcaklık farkı azdır, doğal bitki örtüsü ormandır.'],['akz','Akdeniz iklimi','Yazlar sıcak ve kurak, kışlar ılık ve yağışlıdır. Bitki örtüsü makidir, yağış cephesel oluşur.'],['mrm','Marmara (geçiş) iklimi','Akdeniz, Karadeniz ve karasal iklim arasında geçiş özelliği taşır.'],['ksl','Karasal iklim','Yazlar sıcak ve kurak, kışlar soğuktur. İç Anadolu’da en çok yağış ilkbaharda düşer (kırkikindi). Bitki örtüsü bozkırdır.'],['srt','Sert karasal (Erzurum-Kars)','Kışlar çok soğuk ve uzundur. En çok yağış yazın düşer, bu yüzden çayırlar gürdür.']].map(([k,a,n])=>alan(k,a,IR[k],kume(2,k),n))},
dag:{ad:'Dağlar',m:"Kıvrım dağları kuzeyde ve güneyde kıyıya paralel, Ege'nin kırık dağları kıyıya diktir."},
ova:{ad:'Ova ve plato',m:'Delta ovaları kıyıda, karstik ovalar Batı Toroslar’da toplanır.'},
aka:{ad:'Akarsular',m:'Renkler döküldüğü denizi gösterir. Akarsularımızın çoğunun rejimi düzensizdir.'},
gol:{ad:'Göller',m:'Renkler oluşumu gösterir. Göller en çok Göller Yöresi, Güney Marmara ve Van çevresindedir.'},
mad:{ad:'Madenler',m:'Bir maden seç, çıkarıldığı yerler haritada kalsın.'},
ene:{ad:'Enerji',m:'Santraller enerji kaynağının yakınına kurulur.'},
tar:{ad:'Tarım',m:'Bir ürün seç, öne çıkan iller renklensin.',o:Object.entries(V.U).map(([k,u])=>alan(k,u[0],u[1],u[2],u[3]))},
fay:{ad:'Fay hatları',m:'Türkiye’deki depremler tektonik kökenlidir.'}};
for(const k in V.K){const g=V.G[k];KT[k].o=V.K[k].map(o=>({...o,c:g[o.g][1]}))}
for(const k in KT)for(const o of KT[k].o){o.k=k;if(o.l){o.y=o.l.map(l=>{const p=new Path2D();let u=0;p.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2){p.lineTo(l[i],l[i+1]);u+=Math.hypot(l[i]-l[i-2],l[i+1]-l[i-1])}return[p,u]});
 const b=o.l.reduce((a,c)=>c.length>a.length?c:a),m=(b.length>>2)*2;o.e=[b[m],b[m+1]]}else if(o.p)o.e=o.p;else if(o.i.length)o.e=[0,1].map(j=>o.i.reduce((t,i)=>t+V.il[i][3][j],0)/o.i.length)}
/* iller arasındaki sınırlar: komşu iki ilin ortak kenarı bir kez çizilir, kıyı çizilmez */
function icSinir(){const H=[],say=new Map(),an=(a,b,c,e)=>a<c||a===c&&b<e?a+','+b+','+c+','+e:c+','+e+','+a+','+b;for(const q of V.il){let X=0,Y=0;for(const[,k,g]of q[4].matchAll(/([Mmlz])([^Mmlz]*)/g)){const n=(g.match(/-?\d+/g)||[]).map(Number);if(k==='M'||k==='m'){if(k==='M'){X=n[0];Y=n[1]}else{X+=n[0];Y+=n[1]}H.push([X,Y]);n.splice(0,2)}const r=H.at(-1);if(k==='z'){X=r[0];Y=r[1];if(r.at(-2)!==X||r.at(-1)!==Y)r.push(X,Y)}else for(let i=0;i<n.length;i+=2){X+=n[i];Y+=n[i+1];r.push(X,Y)}}}
 for(const r of H)for(let i=2;i<r.length;i+=2){const k=an(r[i-2],r[i-1],r[i],r[i+1]);say.set(k,(say.get(k)||0)+1)}const p=new Path2D();for(const r of H){let u=0;for(let i=2;i<r.length;i+=2){const k=an(r[i-2],r[i-1],r[i],r[i+1]);if(say.get(k)>1){say.set(k,0);if(!u)p.moveTo(r[i-2]/10,r[i-1]/10);p.lineTo(r[i]/10,r[i+1]/10);u=1}else u=0}}return p}
const yol=s=>{const p=new Path2D();p.addPath(new Path2D(s),new DOMMatrix([.1,0,0,.1,0,0]));return p},iller=V.il.map(q=>yol(q[4])),sinir=icSinir(),dis=yol(V.dis),kom=yol(V.kom),su=yol(V.su);
const kol=new Path2D();V.kol.forEach(l=>{kol.moveTo(l[0],l[1]);for(let i=2;i<l.length;i+=2)kol.lineTo(l[i],l[i+1])});
/* rozetler: harf ya da 24'lük simge */
const GL={del:'M12 5v5M12 10 5 19h14zM12 10v9',tek:'M3 8h6l3 8h9M9 8V5M12 16v3',krs:'M3 8h4c1 9 9 9 10 0h4M8 19h8',pla:'M3 18 7 8h10l4 10z',ter:'M12 3s6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2.5-6.5C10 9 11 10 11 10s1.5-3 1-7z',hid:'M3 8c3-3 6 3 9 0s6 3 9 0M3 13c3-3 6 3 9 0s6 3 9 0M3 18c3-3 6 3 9 0s6 3 9 0',jeo:'M8 14c-3-3 2-5 0-10M13 14c-3-3 2-5 0-10M18 14c-3-3 2-5 0-10M4 19h16',ruz:'M12 12V3c4 1 4 6 0 9zM12 12l8 4c-3 4-7 1-8-4zM12 12l-8 4c-1-4 4-6 8-4z',gun:'M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600 7 7M17 17l1.400 1.400M18.400 5.600 17 7M7 17l-1.400 1.400',nuk:'M13.5 12a1.5 1.5 0 1 1-3 0 1.5 1.5 0 1 1 3 0M12 4a8 8 0 0 1 7 4l-4.5 2.5M19 16a8 8 0 0 1-14 0l4.5-2.5M5 8a8 8 0 0 1 7-4v5',damla:'M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z',alev:'M12 3s6 5 6 11a6 6 0 0 1-12 0c0-3 2-4 2.5-6.5C10 9 11 10 11 10s1.5-3 1-7z',kal:'M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6z'};
const HARF={bor:'B',dem:'Fe',bak:'Cu',kro:'Cr',bok:'Al',tas:'Tk',lin:'Ln',fos:'P',mrr:'Mr'},SIM={pet:'damla',dgz:'alev',dus:'kal'};
const sim=o=>GL[SIM[o.g]||(o.k==='gol'?'damla':o.g)],acikMi=c=>{const[a,b,e]=hex(c);return a*.3+b*.59+e*.11>178};
const Y2=Object.fromEntries(Object.entries(GL).map(([k,v])=>[v,new Path2D(v)]));
const rz=(k,g,c)=>k==='dag'?`<i class="rz uc" style="--c:${c}"></i>`:k==='aka'||k==='fay'&&g!=='dus'?`<i class="rz ct" style="--c:${c}"></i>`:KT[k].o[0].alan?`<i class="rz" style="--c:${c}"></i>`:`<i class="rz dl${acikMi(c)?' ak':''}" style="--c:${c}">${k==='mad'&&HARF[g]?HARF[g]:`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${sim({k,g})}"/></svg>`}</i>`;
const grupYol={bol:Object.fromEntries(Object.entries(V.S.b).map(([k,v])=>[k,yol(v)])),ikl:Object.fromEntries(Object.entries(V.S.k).map(([k,v])=>[k,yol(v)]))};
const hx=document.createElement('canvas').getContext('2d');
/* ---- renkler ---- */
const T={light:{d0:'#b5dbe8',d1:'#7fb6d2',sig:'#e4f5f7',siga:.95,izo:'rgba(28,104,142,',ag:'rgba(16,70,104,.13)',agy:'rgba(18,66,96,.62)',dy:'rgba(20,82,118,.62)',kom:'#dbe5e8',koma:.95,kara:'#fdfdfb',yan0:'#c9ced1',yan1:'#8b969d',golge:'rgba(14,58,88,.5)',cz:'rgba(52,64,80,.24)',su:'#5fa9d8',suc:'rgba(26,96,150,.45)',yazi:'#171d26',hale:'rgba(255,255,255,.9)',suy:'#1c5f93',notr:'#56606c',isik:'rgba(255,255,255,'},
dark:{d0:'#164a66',d1:'#0a2036',sig:'#3d9ab4',siga:.62,izo:'rgba(160,222,240,',ag:'rgba(180,222,240,.085)',agy:'rgba(190,224,240,.5)',dy:'rgba(168,212,232,.46)',kom:'#234860',koma:.8,kara:'#f7f8f7',yan0:'#aab4ba',yan1:'#5b6872',golge:'rgba(1,8,18,.72)',cz:'rgba(52,64,80,.26)',su:'#559fd0',suc:'rgba(26,96,150,.5)',yazi:'#171d26',hale:'rgba(255,255,255,.92)',suy:'#1c5f93',notr:'#56606c',isik:'rgba(255,255,255,'}};
let C=T.light;const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),kar=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t),rgb=a=>`rgb(${a.map(Math.round)})`,ton=(c,b,t)=>rgb(kar(hex(c),hex(b),t));
const YZ='"Instrument Sans Variable",system-ui',YB='"Bricolage Grotesque Variable",system-ui';

/* ---- hareket: bütün sayfa tek eğri kullanır (bilgi.css'teki --akis ile aynı) ---- */
const SURE=720,egri=(()=>{const[a,b,c,e]=[.32,.06,.12,1],f=(p,q,t)=>3*p*t*(1-t)**2+3*q*t*t*(1-t)+t**3;return x=>{if(x<=0)return 0;if(x>=1)return 1;let l=0,r=1,t=x;for(let i=0;i<16;i++){const v=f(a,c,t);if(Math.abs(v-x)<1e-4)break;v<x?l=t:r=t;t=(l+r)/2}return f(b,e,t)}})();
const yum=t=>t*t*(3-2*t),sik=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),yay=t=>t>=1?1:1-Math.exp(-6.2*t)*Math.cos(5.4*t);

/* ---- durum ---- */
let w=0,h=0,d=1,k0=1,cam={x:490,y:270,k:1},kt='bol',eski=null,sec=null,suz=null,test=null,urun=null,ilSec=-1,uzer=-1,uzerO=null;
let yuk=null,yukA=0,yukH=0,istek=0,son=0,ucus=null,akis=null,teker=null,kf=null,sabit=false,vuru=null;
let gir=null,girS=1500,giris=0,renk=V.il.map(()=>hex(C.kara)),bas0=renk,hedef=renk,gz=1,gec=null,gecS=SURE,dal=null,bantlar={},bant0={},bant1={};
let blok=[];                                          /* yukarı kalkan parçalar; bırakılan parça inerken yenisi kalkar */
const tb=document.createElement('canvas'),tbx=tb.getContext('2d');
const iste=()=>{if(!istek)istek=requestAnimationFrame(kare)},ciz=()=>{sabit=false;iste()};
const D={x0:0,x1:930,y0:30,y1:440};
{const b=V.il.map(q=>q[3]);D.x0=Math.min(...b.map(p=>p[0]))-32;D.x1=Math.max(...b.map(p=>p[0]))+26;D.y0=Math.min(...b.map(p=>p[1]))-26;D.y1=Math.max(...b.map(p=>p[1]))+34}
const OX=(D.x0+D.x1)/2,OY=(D.y0+D.y1)/2,OR=(D.x1-D.x0)/2+20;
/* üstteki düğmeler, alttaki ya da yandaki panel haritanın üstünde durur; harita kalan boşluğa ortalanır */
const GEN=matchMedia('(min-width:900px),(min-width:560px) and (max-height:500px)'),FARE=matchMedia('(hover:hover) and (pointer:fine)'),ic={u:0,a:0,s:0};let mx=0,my=0,uz=0,E=1;
let ustG=null;function pay(hemen){const g=GEN.matches,p=$('.pan');const u=test?($('#sr').offsetHeight||118)+($('.ust').offsetTop||0)+18:$('.ust').offsetHeight+4;if(hemen||AZ.matches||!ic.uh){ic.u=u;ustG=null}else if(u!==ic.uh)ustG={a:ic.u,b:u,t0:null};ic.uh=u;ic.s=g?w-p.offsetLeft+10:0;ic.a=g?0:uz;olcu()}
function olcu(){mx=(w-ic.s)/2;my=ic.u+(h-ic.u-ic.a)/2;k0=Math.max(.12,Math.min((w-ic.s)/(D.x1-D.x0+14),(h-ic.u-ic.a)/(D.y1-D.y0+24)))}
const evi=()=>({x:OX,y:OY,k:k0,ev:1}),evde=()=>cam.k<=k0*1.02;
function boy(){const r=tuval.getBoundingClientRect();if(!r.width)return;const h0=h,ev=!w||evde(),e=k0;w=r.width;h=r.height;d=Math.min(devicePixelRatio||1,2);tuval.width=tb.width=Math.round(w*d);tuval.height=tb.height=Math.round(h*d);if(!GEN.matches&&(Math.abs(h-h0)>1||!uz))panAyar(hal,1);pay(1);cam=ev?evi():{...cam,k:cam.k*k0/e};hapAyar(1);ciz()}
const kelep=c=>{const k=sik(c.k,k0,k0*11),pa=60*sik((k/k0-1)*2),px=Math.max(0,(D.x1-D.x0)/2-(w-ic.s)/k/2+pa),py=Math.max(0,(D.y1-D.y0)/2-(h-ic.u-ic.a)/k/2+pa);return{k,x:sik(c.x,OX-px,OX+px),y:sik(c.y,OY-py,OY+py)}};
/* sınırın dışına çekilince lastik gibi direnir, bırakınca geri döner */
const lastik=c=>{const k=c.k<k0?k0*Math.pow(c.k/k0,.35):c.k>k0*11?k0*11*Math.pow(c.k/k0/11,.3):c.k,q=kelep({...c,k}),y=v=>{const p=Math.abs(v)*k;return Math.sign(v)*(p*.5/(1+p/260))/k};return{k,x:q.x+y(c.x-q.x),y:q.y+y(c.y-q.y)}};
const ek=(X,Y)=>[(X-cam.x)*cam.k+mx,(Y-cam.y)*cam.k*E+my],dn=(X,Y)=>[(X-mx)/cam.k+cam.x,(Y-my)/cam.k+cam.y];
/* kamera uçuşu: uzak hedefe giderken önce hafifçe geri çekilir, sonra iner (van Wijk ve Nuij yolu) */
function uc(b,t){akis=teker=null;const ev=b.ev;b=kelep(b);const a={...cam},W=Math.min(w-ic.s,h-ic.u-ic.a)||1,r=1.25,w0=W/a.k,w1=W/b.k,X=b.x-a.x,Y=b.y-a.y,u1=Math.hypot(X,Y);let S,f;
 /* bütün haritaya dönüş: panel aynı anda açılıp kapanabilir, hedef her karede yeniden bulunur */
 if(ev){S=1;f=e=>{const k=Math.exp(Math.log(a.k)*(1-e)+Math.log(k0)*e),q=Math.abs(a.k-k0)<1e-3*k0?e:(1/a.k-1/k)/(1/a.k-1/k0);return{k,x:a.x+(OX-a.x)*q,y:a.y+(OY-a.y)*q}}}else
 if(u1*Math.max(a.k,b.k)<1){S=Math.abs(Math.log(w1/w0))/r;f=s=>({x:a.x+X*(S?s/S:1),y:a.y+Y*(S?s/S:1),k:a.k*Math.pow(b.k/a.k,S?s/S:1)})}
 else{const q0=(w1*w1-w0*w0+r**4*u1*u1)/(2*w0*r*r*u1),q1=(w1*w1-w0*w0-r**4*u1*u1)/(2*w1*r*r*u1),g=q=>Math.log(Math.sqrt(q*q+1)-q),r0=g(q0),r1=g(q1);S=(r1-r0)/r;
  f=s=>{const c=Math.cosh(r0),u=w0/(r*r*u1)*(c*Math.tanh(r*s+r0)-Math.sinh(r0));return{x:a.x+X*u,y:a.y+Y*u,k:W/(w0*c/Math.cosh(r*s+r0))}}}
 ucus={f,S,b,ev,t0:0,t:sure(t||(ev?860:sik(560+S*330,SURE,1250)))};ciz()}
const kutula=(q,g=110,z=3.2)=>{const X=q.map(p=>p[0]),Y=q.map(p=>p[1]),a=Math.min(...X),b=Math.max(...X),c=Math.min(...Y),e=Math.max(...Y);return{x:(a+b)/2,y:(c+e)/2,k:Math.min((w-ic.s)/(b-a+g),(h-ic.u-ic.a)/(e-c+g*.9),k0*z)}};
function sigdir(o){let q=[];if(o.alan)q=o.i.map(i=>V.il[i][3]);else if(o.l)o.l.forEach(l=>{for(let i=0;i<l.length;i+=2)q.push([l[i],l[i+1]])});else return uc({x:o.p[0],y:o.p[1],k:Math.max(cam.k,k0*2.6)});uc(kutula(q))}

/* ---- bir kez hazırlanan resimler ---- */
const tuv=(W,H)=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d',{willReadFrequently:false})]};
const PAY=150,ZO=1.5,ZW=V.W+PAY*2,ZH=V.H+PAY*2;let zemin=null,golge=null,kabart=null,hazir=0;
/* bulanık şekil: yalnızca gölgesi görünür (Safari'de ctx.filter yok) */
const bulanik=(q,p,o,m,r,c)=>{q.save();q.setTransform(o,0,0,o,m*o-9000,m*o);q.shadowColor=c;q.shadowBlur=r*o*2;q.shadowOffsetX=9000;q.fillStyle='#000';q.fill(p);q.restore()};
function hazirla(){
 {const[c,q]=tuv(ZW*ZO,ZH*ZO),S=hex(C.sig);q.lineJoin='round';
  /* sığ su: kıyıya yaklaştıkça açılır */
  for(const[r,a]of[[58,.34],[26,.3],[10,.34]])bulanik(q,dis,ZO,PAY,r,`rgba(${S},${a*C.siga})`);
  /* eş derinlik çizgileri: kıyıyı izleyen ince halkalar */
  const[c2,z]=tuv(ZW*ZO,ZH*ZO);z.setTransform(ZO,0,0,ZO,PAY*ZO,PAY*ZO);z.lineJoin='round';
  for(const[g,a]of[[70,.1],[50,.15],[33,.21],[19,.29],[8,.4]]){z.globalCompositeOperation='source-over';z.strokeStyle=C.izo+a+')';z.lineWidth=g+1.5;z.stroke(dis);z.globalCompositeOperation='destination-out';z.strokeStyle='#000';z.lineWidth=g;z.stroke(dis)}
  /* komşu ülkeler: kenarlara doğru denize karışır */
  const[c3,k]=tuv(ZW*ZO,ZH*ZO);k.setTransform(ZO,0,0,ZO,PAY*ZO,PAY*ZO);k.fillStyle=C.kom;k.fill(kom);if(kf){k.globalAlpha=C===T.dark?.3:.42;k.drawImage(isikGolge(kom,.9),0,0,V.W,V.H);k.globalAlpha=1}
  k.globalCompositeOperation='destination-in';for(const[a,b,e,f]of[[0,0,0,64],[0,V.H,0,V.H-64],[0,0,86,0],[V.W,0,V.W-86,0]]){const g=k.createLinearGradient(a,b,e,f);for(let i=0;i<=8;i++)g.addColorStop(i/8,`rgba(0,0,0,${yum(i/8)})`);k.fillStyle=g;k.fillRect(-PAY,-PAY,ZW,ZH)}
  q.drawImage(c2,0,0);q.globalAlpha=C.koma;q.drawImage(c3,0,0);c2.width=c3.width=0;zemin=c}
 {const o=.5,[c,q]=tuv(ZW*o,ZH*o);bulanik(q,dis,o,PAY,9,C.golge);golge=c}
 if(kf)kabart=isikGolge(dis,1);bantlar={};hazir=1}
/* kabartma: küçük pürüzler süzülür, gölgeler soğuk tonda; kâğıt gibi buruşuk durmaz */
function isikGolge(yol,g){const W=kf.naturalWidth,H=kf.naturalHeight,[c,q]=tuv(W,H);q.drawImage(kf,0,0);const im=q.getImageData(0,0,W,H),a=im.data,L=new Uint8ClampedArray(256);for(let i=0;i<256;i++){const v=Math.abs(i-128)/128;L[i]=255*g*(i>128?.9:.74)*Math.pow(v,1.22)*sik((v-.015)/.07)}
 for(let i=0;i<a.length;i+=4){const v=a[i],b=v>128;a[i]=b?255:34;a[i+1]=b?255:50;a[i+2]=b?255:78;a[i+3]=L[v]}q.putImageData(im,0,0);q.globalCompositeOperation='destination-in';q.scale(W/V.W,H/V.H);q.fill(yol);return c}
/* atlaslardaki gibi: her bölgenin rengi sınırına doğru koyulaşır */
function bantYap(k){if(!grupYol[k])return null;if(bantlar[k])return bantlar[k];const o=1.5,[c,q]=tuv(V.W*o,V.H*o);q.scale(o,o);q.lineJoin='round';for(const g of KT[k].o){const p=grupYol[k][g.g];if(!p)continue;q.save();q.clip(p);q.strokeStyle=ton(g.c,'#10182a',.12);for(const[u,a]of[[34,.1],[25,.11],[17,.13],[10,.16],[5,.2]]){q.globalAlpha=a;q.lineWidth=u;q.stroke(p)}q.restore()}return bantlar[k]=c}

/* ---- il renkleri: katman değişince renk haritanın ortasından tek dalga hâlinde yayılır ---- */
function renkle(dalga){const b=hex(C.kara),h2=V.il.map(()=>b),koy=(i,c,t)=>h2[i]=kar(b,hex(c),t);
 if(!test){if(kt==='bol'||kt==='ikl')KT[kt].o.forEach(o=>o.i.forEach(i=>koy(i,o.c,suz&&suz!==o.g||sec&&sec.alan&&sec!==o?.13:.6)));
 else if(ilSec>=0)koy(ilSec,R[V.il[ilSec][1]],.42);
 if(kt==='tar'&&urun)urun.i.forEach(i=>koy(i,urun.c,.72))}
 else if(test.cev){const t=test.s[test.n],alanlar=t.h[0].alan?t.h.flatMap(o=>o.i):t.il!=null?[t.il]:[];alanlar.forEach(i=>koy(i,'#2fa372',.7));if(!test.cev.d&&test.cev.il!=null)koy(test.cev.il,'#d9534f',.7)}
 bas0=renk;hedef=h2;const e=bantW();bant0=e;bant1=test||!grupYol[kt]?{}:{[kt]:sec&&sec.alan?.12:1};gz=0;gec=null;dal=dalga?{x:OX,y:OY,r:OR}:null;gecS=dalga?1050:SURE;ciz()}
const bantW=()=>{const e=yum(gz),o={};for(const k of new Set([...Object.keys(bant0),...Object.keys(bant1)])){const v=(bant0[k]||0)*(1-e)+(bant1[k]||0)*e;if(v>.004)o[k]=v}return o};
/* dalganın (X,Y) noktasındaki ilerlemesi, 0-1 */
const DG=.85,cep=(X,Y)=>{if(gz>=1)return 1;if(!dal)return egri(gz);return yum(sik((yum(gz)*(1+DG)-Math.hypot(X-dal.x,(Y-dal.y)*1.5)/dal.r)/DG))};
const ILM=V.il.map(q=>q[3]);
/* yukarı kalkan parça */
function kaldir(yeni){for(const b of blok)if(b.hd){b.hd=0;b.a0=b.a;b.t0=null}if(yeni){const X=yeni.l.map(i=>ILM[i][0]),v=blok.find(b=>b.y===yeni.y);if(v){v.hd=1;v.a0=v.a;v.t0=null;v.isi=null}else blok.push({...yeni,k:kt,x0:Math.min(...X)-45,x1:Math.max(...X)+45,a:0,a0:0,hd:1,t0:null,isi:null})}ciz()}

/* ---- çizim ---- */
const sonuk=o=>(suz&&o.g!==suz)||(sec&&!sec.alan&&sec!==o&&sec.k===o.k);
/* akarsu parçaları kaynaktan ağza sıralanır: suyun yürümesi ve kalınlaşması parçalar arasında kesilmez */
for(const o of KT.aka.o){const n=o.l.map((l,i)=>({i,u:o.y[i][1],a:[l[0],l[1]],b:[l.at(-2),l.at(-1)],s:0})),ard=p=>{let e=null,m=13;for(const q of n)if(q!==p){const u=Math.hypot(q.a[0]-p.b[0],q.a[1]-p.b[1]);if(u<m){m=u;e=q}}return e};for(let t=0;t<n.length;t++)for(const p of n){const q=ard(p);if(q&&q.s<p.s+p.u&&p.s+p.u<2000)q.s=p.s+p.u}o.akS=n.map(p=>p.s);o.akL=Math.max(...n.map(p=>p.s+p.u))}
const KAL=[[0,.5],[.2,.7],[.45,.9],[.7,1.12]];
function nehir(o,g,p,renk){x.strokeStyle=renk;o.y.forEach(([y,u],i)=>{const L=o.akL,s=o.akS[i];KAL.forEach(([f,q],j)=>{const a=Math.max(0,f*L-s),b=Math.min(u,(KAL[j+1]?KAL[j+1][0]:1.01)*L-s,p*L-s);if(b-a<=.05)return;x.lineWidth=g(q);if(a<=0&&b>=u-.01)x.setLineDash([]);else{x.setLineDash([b-a,u*3]);x.lineDashOffset=-a}x.stroke(y)})});x.setLineDash([]);x.lineDashOffset=0}
function cizgi(o,a,p,t){const c=test?tc(o):o.c,s=sec===o,fay=o.k==='fay',on=uzerO===o;if(o.k==='dag')return dagSira(o,a,c,s||on,p);if(a<=.01)return;
 x.lineCap=x.lineJoin='round';const bz=Math.min(1.7,Math.pow(cam.k/k0,.3)*(k0>.9?1.1:.9))/cam.k,g=(s?4.8:on?4:fay?3.2:3)*bz;
 if(o.k==='aka'){x.globalAlpha=a*.75;nehir(o,q=>g*q+2.2/cam.k,p,C.hale);x.globalAlpha=a;nehir(o,q=>g*q,p,c);
  if(s&&!AZ.matches){x.setLineDash([7/cam.k,30/cam.k]);x.lineDashOffset=-(t/26%37)/cam.k;x.strokeStyle='#fff';x.globalAlpha=a*.8;x.lineWidth=g*.36;for(const[y]of o.y)x.stroke(y);x.setLineDash([]);x.lineDashOffset=0}return}
 const cek=(k,al,r)=>{x.globalAlpha=al;x.strokeStyle=r;x.lineWidth=k;for(const[y,u]of o.y){x.setLineDash(p<1?[u*p,u*2]:[]);x.stroke(y)}};
 if(o.g==='ana'){cek(g*5.5,a*.1,c);cek(g*3.1,a*.17,c)}
 if(s&&!AZ.matches)for(let i=0;i<2;i++){const f=(t/2100+i/2)%1;cek(g+f*50/cam.k,a*yum(1-f)*.3,c)}
 cek(g+2.4/cam.k,a*.75,C.hale);cek(g,a,c);x.setLineDash([])}

/* dağ: ışık alan ve gölgede kalan iki yüz, karlı doruk. Bir kez çizilir, sonra kopyalanır */
const kalip=new Map();
function dagResmi(c){let q=kalip.get(c);if(q)return q;const S=2,[t,z]=tuv(112*S,92*S);z.scale(S,S);z.translate(6,6);z.lineJoin='round';const P=(...n)=>{z.beginPath();for(let i=0;i<n.length;i+=2)z.lineTo(n[i],n[i+1]);z.closePath()},[A,B]=[ton(c,'#ffffff',.2),ton(c,'#141233',.36)];
 const sv=[1,78,15,56,24,52,37,24,43,21,50,3,57,18,64,24,71,43,81,51,99,78];P(...sv);z.strokeStyle='rgba(255,255,255,.95)';z.lineWidth=5;z.stroke();
 const g=z.createLinearGradient(0,0,0,78);g.addColorStop(0,A);g.addColorStop(1,c);z.fillStyle=g;z.fill();P(50,3,57,18,64,24,71,43,81,51,99,78,58,78,49,62,55,47,46,31);z.fillStyle=B;z.fill();
 P(50,3,57,18,63,23,60,31,54,25,50,36,45,27,38,33,37,24,43,21);z.fillStyle='#fff';z.fill();P(50,3,57,18,63,23,60,31,54,25,50,30,46,20);z.fillStyle='rgba(120,140,185,.34)';z.fill();kalip.set(c,t);return t}
function tepe(X,Y,r,c,s,a){if(s<=.01)return;const G=r*2.24,H=r*1.84*s;x.globalAlpha=a*.2*s;x.fillStyle='#0a1626';x.beginPath();x.ellipse(X+r*.12,Y+r*.68,r*1.02,r*.24,0,0,7);x.fill();x.globalAlpha=a*Math.min(1,s*1.6);x.drawImage(dagResmi(c),X-G/2,Y+r*.78-H,G,H)}
const DGB=[.92,1.12,.86,1.04,.8,1.1,.95];
function dagSira(o,a,c,s,p){x.save();x.setTransform(d,0,0,d,0,0);const l=o.l[0],r=(s?9:7.1)*Math.min(1.7,Math.pow(cam.k/k0,.36))*(k0>.8?1.12:1),n=[];let kal=0;for(let i=2;i<l.length;i+=2){const A=ek(l[i-2],l[i-1]),B=ek(l[i],l[i+1]),u=Math.hypot(B[0]-A[0],B[1]-A[1]);while(kal<=u){const f=kal/u||0;n.push([A[0]+(B[0]-A[0])*f,A[1]+(B[1]-A[1])*f,l[i-2]+(l[i]-l[i-2])*f,l[i-1]+(l[i+1]-l[i-1])*f]);kal+=r*1.62}kal-=u}
 n.map((q,i)=>[...q,r*DGB[i%7]]).sort((A,B)=>A[1]-B[1]).forEach(([X,Y,mX,mY,q])=>tepe(X,Y,q,c,p<0?1-cep(mX,mY):p>1?1:yay(cep(mX,mY)),a));x.restore()}
const tc=o=>{if(!test)return o.c;const q=test.cev;if(!q)return C.notr;if(test.s[test.n].h.includes(o))return'#2fa372';return q.o===o?'#d9534f':C.notr};

/* işaretler: gölgesi ve simgesiyle bir kez çizilir, sonra kopyalanır */
const RR=26;
function rozet(o,c,yalin){const m=o.k+o.g+c+yalin;let t=kalip.get(m);if(t)return t;const S=RR*2+20,o2=S/2,q=tuv(S,S);t=q[0];const z=q[1];z.shadowColor='rgba(8,24,40,.42)';z.shadowBlur=9;z.shadowOffsetY=3.5;z.beginPath();z.arc(o2,o2,RR,0,7);z.fillStyle='#fff';z.fill();z.shadowColor='transparent';z.beginPath();z.arc(o2,o2,RR-4.6,0,7);const g=z.createLinearGradient(0,o2-RR,0,o2+RR);g.addColorStop(0,ton(c,'#ffffff',.13));g.addColorStop(1,ton(c,'#141233',.1));z.fillStyle=g;z.fill();
 if(!yalin){const mk=acikMi(c)?'#1b2026':'#fff',hf=o.k==='mad'&&HARF[o.g];if(hf){z.fillStyle=mk;z.font=`700 ${hf.length>1?22:25}px ${YZ}`;z.textAlign='center';z.textBaseline='middle';z.fillText(hf,o2,o2+1.5)}else{const y=Y2[sim(o)];if(y){const e=28/24;z.translate(o2-12*e,o2-12*e);z.scale(e,e);z.strokeStyle=mk;z.lineWidth=2.3;z.lineCap=z.lineJoin='round';z.stroke(y)}}}
 kalip.set(m,t);return t}
function isaret(o,a,t,s){if(s<=.02||a<=.02)return;let[X,Y]=ek(...o.p);if(X<-40||Y<-40||X>w+40||Y>h+40)return;const cv=test&&test.cev,buy=sec===o||cv&&(cv.o===o||test.s[test.n].h.includes(o)),c=tc(o),b=Math.min(1.5,Math.pow(cam.k/k0,.3));
 o.bz=(o.bz||1)+((buy?1.42:uzerO===o?1.2:1)-(o.bz||1))*(AZ.matches?1:1-Math.exp(-dt/85));if(Math.abs((buy?1.42:uzerO===o?1.2:1)-o.bz)>.004)bitmedi=1;else o.bz=buy?1.42:uzerO===o?1.2:1;
 if(sec===o&&!AZ.matches)for(let i=0;i<2;i++){const f=(t/2100+i/2)%1;x.globalAlpha=a*yum(1-f)*.45;x.strokeStyle=c;x.lineWidth=2.2*(1-f*.5);x.beginPath();x.arc(X,Y,10+f*30,0,7);x.stroke()}
 if(cv&&cv.o===o&&!cv.d)X+=titre(t);if(o.k==='dag')return tepe(X,Y,9.4*b*o.bz,c,s,a);
 const nt=test&&c===C.notr,r=(w<700?8.6:10.6)*b*o.bz*s,q=rozet(o,c,nt||r<7),G=r*q.width/RR/2;x.globalAlpha=a*Math.min(1,s*1.5);x.drawImage(q,X-G,Y-G,G*2,G*2)}
/* yanlış cevapta kısa, sönen bir titreme */
const titre=t=>{if(!vuru||AZ.matches)return 0;const p=(t-(vuru.t||t))/460;return p<1?Math.sin(p*Math.PI*5)*6*(1-p):0};

/* ---- yazılar: çakışan yazı aniden kaybolmaz, solar ---- */
const olc=new Map(),gen=(s,f)=>{const q=f+s;let v=olc.get(q);if(v==null){x.font=f;v=x.measureText(s).width;olc.set(q,v)}return v};
const yz=new Map();
const YER=[[0,-1],[0,1],[1,0],[-1,0],[0,-1.6],[0,1.6],[.8,-1],[-.8,-1],[.8,1],[-.8,1]],SIFIR=[[0,0]];
function yazilar(a){const kutu=[],carp=b=>kutu.some(q=>b[0]<q[2]&&b[2]>q[0]&&b[1]<q[3]&&b[3]>q[1]);for(const q of yz.values())q.v=0;
 const yaz=(s,m,f,o={})=>{const n=(o.n||'')+s,g=gen(s,f)/2,[X,Y0]=ek(...m),Y=Y0-(o.kalk||0),es=yz.get(n),l=o.yer||SIFIR,yr=es&&es.a>.05&&l.includes(es.y)?[es.y,...l]:l;
  for(const y of yr){const cx=X+y[0]*(g+15),cy=Y+y[1]*19,b=[cx-g-3,cy-8,cx+g+3,cy+8];if(b[0]<2||b[2]>w-ic.s-2||b[1]<ic.u-14||b[3]>h-ic.a-2)continue;if(carp(b)&&!o.zor)continue;kutu.push(b);yz.set(n,{s,m,f,y,g,r:o.r||C.yazi,k:o.kalk||0,a:es?es.a:0,so:yaklas(es?es.so:null,o.so||1),v:1});return 1}};
 const F=`600 12.5px ${YZ}`,FK=`600 11.5px ${YZ}`,FS=`italic 600 12.5px ${YZ}`,FB=`700 15px ${YZ}`,FD=`700 ${w>800?18:14.5}px ${YB}`,z=cam.k/k0,l=KT[kt].o,sut=o=>o.k==='aka'||o.k==='gol',rn=o=>sut(o)?C.suy:C.yazi;
 if(!l[0].alan&&!test)for(const o of l)if(o.p&&!sonuk(o)){const[X,Y]=ek(...o.p);kutu.push([X-8,Y-8,X+8,Y+8])}else if(o.k==='dag'&&!sonuk(o)){const c=o.l[0];for(let i=2;i<c.length;i+=2)for(let j=0;j<=4;j++){const[X,Y]=ek(c[i-2]+(c[i]-c[i-2])*j/4,c[i-1]+(c[i+1]-c[i-1])*j/4);kutu.push([X-4,Y-6,X+4,Y+4])}}
 const kb=b=>blok.reduce((m,q)=>q.hd&&q.l.includes(b)?Math.max(m,q.a*q.q||0):m,0);
 if(ilSec>=0)yaz(V.il[ilSec][0],ILM[ilSec],FB,{zor:1,kalk:kb(ilSec)});
 if(test){const q=test.cev;if(q){const t=test.s[test.n];if(t.il!=null)yaz(V.il[t.il][0],ILM[t.il],FB,{zor:1,kalk:kb(t.il)});if(q.il!=null&&!q.d)yaz(V.il[q.il][0],ILM[q.il],FB,{zor:1});[...(t.h[0].alan?[]:t.h),q.o].forEach((o,i)=>o&&!o.alan&&yaz(o.a,o.e,FB,{zor:!i||o===q.o,yer:YER}))}}
 else{
 if(sec&&!sec.alan)yaz(sec.k==='mad'?ma(sec):sec.a,sec.e,FB,{zor:1,yer:YER,r:rn(sec)});
 if((kt==='bol'||kt==='ikl'&&sec)&&z<1.7&&ilSec<0)l.forEach(o=>(kt==='bol'||o===sec)&&yaz(o.a,o.e,FD,{n:'b',kalk:sec===o?kb(o.i[0]):0,r:ton(o.c,'#0b1020',.72),so:sec&&sec!==o?.42:1}));
 if(uzer>=0&&uzer!==ilSec&&l[0].alan&&z>1.2)yaz(V.il[uzer][0],ILM[uzer],F,{zor:1});
 if(!l[0].alan)for(const o of l){if(o===sec||sonuk(o))continue;const e=w>800||o.k==='fay'?1:o.l?(o.l[0].length>20?1:1.25):o.k==='mad'?1:1.4;if(z>=e||suz||o===uzerO)yaz(o.k==='mad'?z<1.8&&!suz?V.G.mad[o.g][0]:ma(o):o.a,o.e,sut(o)?FS:F,{n:o.k+o.e,yer:YER,r:rn(o),zor:o===uzerO})}
 if(z>1.5||l[0].alan&&w>800&&kt!=='bol'||kt==='tar'&&z>=1)V.il.forEach((q,i)=>{if(i===ilSec)return;const u=kt==='tar'&&urun&&urun.i.includes(i);if(kt==='tar'&&z<1.6&&!u)return;if(!l[0].alan&&z<2.6)return;yaz(q[0],q[3],u?`700 12.5px ${YZ}`:FK,{n:'i',kalk:kb(i),r:u?C.yazi:'#3a4450'})})}
 x.textBaseline='middle';x.textAlign='center';x.lineJoin='round';x.strokeStyle=C.hale;
 const ad=AZ.matches?1:dt/230;for(const[n,q]of yz){q.a=sik(q.a+(q.v?ad:-ad*1.3));if(!q.v&&q.a<=0){yz.delete(n);continue}if(q.v?q.a<1:1)bitmedi=1;const[X,Y]=ek(...q.m),cx=X+q.y[0]*(q.g+15),cy=Y-q.k+q.y[1]*19;x.globalAlpha=a*q.so*yum(q.a);x.font=q.f;x.lineWidth=q.f.includes('Bricolage')?4:3.2;x.strokeText(q.s,cx,cy);x.fillStyle=q.r;x.fillText(q.s,cx,cy)}x.globalAlpha=1}
const ma=o=>V.G.mad[o.g][0]+(V.G.mad[o.g][0]===o.a?'':' · '+o.a);

/* paralel ve meridyenler, deniz adları, ölçek */
const BX=60*Math.cos(39*Math.PI/180),DENIZ=[['KARADENİZ',34.6,42.5,17],['AKDENİZ',31.2,35.3,17],['EGE DENİZİ',25.75,38.9,12],['MARMARA DENİZİ',28.05,40.72,9]];
function ag(K,ox,oy,a){x.setTransform(d,0,0,d,0,0);const kE=K*E,ad=cam.k>k0*3?1:2,yl=[];x.strokeStyle=C.ag;x.lineWidth=1;x.beginPath();x.font=`600 10.5px ${YZ}`;x.fillStyle=C.agy;x.textBaseline='middle';
 for(let b=20;b<52;b+=ad){const X=Math.round((b-25)*BX*K+ox)+.5;if(X>0&&X<w){x.moveTo(X,0);x.lineTo(X,h);if(X>40&&X<w-ic.s-30)yl.push([b+'° D',X,ic.u+9,'center'])}}
 for(let e=30;e<48;e+=ad){const Y=Math.round((43-e)*60*kE+oy)+.5;if(Y>0&&Y<h){x.moveTo(0,Y);x.lineTo(w,Y);if(Y>ic.u+30&&Y<h-ic.a-40)yl.push([e+'° K',10,Y-9,'left'])}}
 x.globalAlpha=a;x.stroke();for(const[s,X,Y,q]of yl){x.textAlign=q;x.fillText(s,X,Y)}
 x.textAlign='center';x.fillStyle=C.dy;for(const[s,b,e,p]of DENIZ){const q=p*Math.sqrt(K);if(q<10.5||q>54)continue;x.font=`italic 500 ${q}px ${YB}`;if('letterSpacing'in x)x.letterSpacing=q*.3+'px';const X=(b-25)*BX*K+ox;if(X-x.measureText(s).width/2<4)continue;x.fillText(s,X,(43-e)*60*kE+oy)}
 if('letterSpacing'in x)x.letterSpacing='0px';x.globalAlpha=1}
function olcek(a){const km=[5,10,25,50,100,200,400].filter(q=>q/1.853*cam.k<=96).pop()||5,g=km/1.853*cam.k,X=16,Y=h-ic.a-20;x.globalAlpha=a;const yr=C===T.dark?'#e2f1f8':'#174159';x.lineCap='round';x.beginPath();x.moveTo(X,Y-3);x.lineTo(X,Y);x.lineTo(X+g,Y);x.lineTo(X+g,Y-3);x.strokeStyle=C===T.dark?'rgba(8,32,52,.6)':'rgba(255,255,255,.7)';x.lineWidth=5;x.stroke();x.strokeStyle=yr;x.lineWidth=2;x.stroke();x.font=`600 11px ${YZ}`;x.textAlign='left';x.textBaseline='middle';x.lineJoin='round';x.lineWidth=3;x.strokeStyle=C===T.dark?'rgba(8,32,52,.7)':'rgba(255,255,255,.75)';x.strokeText(km+' km',X+1,Y-11);x.fillStyle=yr;x.fillText(km+' km',X+1,Y-11);x.globalAlpha=1}
let denG=null,dt=16,bitmedi=0;
function kare(t){istek=0;let surer=false;bitmedi=0;dt=sik(t-son,1,50);if(t-son>400)dt=16;son=t;
 if(!hazir)hazirla();
 if(giris<1){if(gir==null)gir=t;const p=sik((t-gir)/sure(girS));giris=p;surer=surer||p<1}
 const g0=egri(giris);
 if(panG){if(panG.t0==null)panG.t0=t;const p=sik((t-panG.t0)/panG.t),ev=evde()&&!ucus&&!pt.size;panKoy(panG.a+(panG.b-panG.a)*egri(p));if(ev)cam=evi();if(p>=1)panG=null;surer=true}
 if(ustG){if(ustG.t0==null)ustG.t0=t;const p=sik((t-ustG.t0)/SURE),ev=evde()&&!ucus&&!pt.size;ic.u=ustG.a+(ustG.b-ustG.a)*egri(p);olcu();if(ev)cam=evi();if(p>=1)ustG=null;surer=true}
 if(gz<1){if(gec==null)gec=t;gz=sik((t-gec)/sure(gecS));renk=hedef.map((c,i)=>{const e=cep(...ILM[i]);return e<=0?bas0[i]:e>=1?c:kar(bas0[i],c,e)});surer=true;if(gz>=1)eski=null}
 if(ucus){if(!ucus.t0)ucus.t0=t;const p=sik((t-ucus.t0)/ucus.t);if(p>=1){cam=ucus.ev?evi():{...ucus.b};ucus=null}else{cam=ucus.f(egri(p)*ucus.S);surer=true}}
 if(teker){const f=AZ.matches?1:1-Math.exp(-dt/75),k=cam.k*Math.pow(teker.k/cam.k,f),q=dn(teker.X,teker.Y);cam=kelep({k,x:q[0]-(teker.X-mx)/k,y:q[1]-(teker.Y-my)/k});if(Math.abs(Math.log(teker.k/k))<.002)teker=null;surer=true}
 if(akis){const f=Math.exp(-dt/325);cam=kelep({k:cam.k,x:cam.x-akis.x*dt/cam.k,y:cam.y-akis.y*dt/cam.k});akis.x*=f;akis.y*=f;if(Math.hypot(akis.x,akis.y)<.012)akis=null;surer=true}
 if(yukA!==yukH&&(yuk||!yukH)){yukA=AZ.matches?yukH:sik(yukA+Math.sign(yukH-yukA)*dt/560);if(Math.abs(yukA-yukH)<.001)yukA=yukH;surer=true}
 for(const b of blok){if(b.isi==null)b.isi=t;if(b.a!==b.hd){if(b.t0==null)b.t0=t;const p=sik((t-b.t0)/sure(b.hd?SURE:520));b.a=b.a0+(b.hd-b.a0)*egri(p);if(p>=1)b.a=b.hd;surer=true}if(!AZ.matches&&b.hd&&t-b.isi<1250)surer=true}
 if(blok.some(b=>!b.hd&&!b.a))blok=blok.filter(b=>b.hd||b.a);
 if(vuru){if(!vuru.t)vuru.t=t;if(t-vuru.t<1300)surer=true}
 if(surer)sabit=false;
 /* giriş: model denizin içinden, yatık duruştan doğrulur */
 E=1-.4*(1-g0);const K=cam.k*(.86+.14*g0),ox=mx-cam.x*K,oy=my-cam.y*K*E+(1-g0)*h*.05,dunya=(dy=0,q=x)=>q.setTransform(d*K,0,0,d*K*E,d*ox,d*(oy+dy)),z=cam.k/k0;
 const ustu=sec&&!sec.alan&&!test;
 if(sabit){x.setTransform(1,0,0,1,0,0);x.globalAlpha=1;x.drawImage(tb,0,0)}
 else{
 x.setTransform(d,0,0,d,0,0);x.globalAlpha=1;
 if(!denG||denG.w!==w||denG.h!==h||denG.c!==C||denG.m!==my){const g=x.createRadialGradient(mx,my,Math.min(w,h)*.12,mx,my,Math.hypot(w,h)*.56);g.addColorStop(0,C.d0);g.addColorStop(1,C.d1);denG={g,w,h,c:C,m:my}}
 x.fillStyle=denG.g;x.fillRect(0,0,w,h);
 dunya();x.globalAlpha=yum(sik(giris*1.5));x.drawImage(zemin,-PAY,-PAY,ZW,ZH);ag(K,ox,oy,g0);
 const kal=(2.4+Math.min(9.5,K*4.6))*(1+1.5*(1-g0)),dog=yum(sik(giris*3));
 x.globalAlpha=dog;dunya(kal*1.5+4);x.drawImage(golge,-PAY,-PAY,ZW,ZH);
 const [Y0,Y1]=[hex(C.yan0),hex(C.yan1)];for(let i=kal;i>0;i-=1.4){x.fillStyle=rgb(kar(Y0,Y1,i/kal));dunya(i);x.fill(dis)}
 dunya();x.fillStyle=C.kara;x.fill(dis);const duz=rgb(hex(C.kara));renk.forEach((c,i)=>{const s=rgb(c);if(s!==duz){x.fillStyle=s;x.fill(iller[i])}});
 const bw=bantW();for(const k in bw){x.globalAlpha=dog*bw[k]*.85;x.drawImage(bantYap(k),0,0,V.W,V.H)}
 if(yukA>.01&&yuk){x.globalAlpha=yum(yukA)*dog*(KT[kt].o[0].alan?0:1);x.drawImage(yuk,0,0,V.W,V.H)}
 if(kabart){x.globalAlpha=dog*sik(.55+K*.55,0,1);x.drawImage(kabart,0,0,V.W,V.H)}
 x.globalAlpha=dog;x.lineJoin='round';x.strokeStyle=C.cz;x.lineWidth=.85/K;x.stroke(sinir);x.strokeStyle='#fff';x.lineWidth=(z<1.7?1.8:2.4)/K;for(const k in bw){x.globalAlpha=dog*Math.min(1,bw[k]*1.4)*.95;for(const g in grupYol[k])x.stroke(grupYol[k][g])}
 /* kıyı: ışık alan ince kenar */
 x.globalAlpha=dog*.9;x.strokeStyle='#fff';x.lineWidth=1.3/K;x.stroke(dis);
 x.globalAlpha=dog;x.fillStyle=C.su;x.fill(su);x.strokeStyle=C.suc;x.lineWidth=.7/K;x.stroke(su);
 const e=yum(gz),sk=q=>q==='aka'||q==='gol'||q==='ova'?1:0,susl=sk(kt)*(eski?e:1)+(eski?sk(eski)*(1-e):0);if(susl>.01){x.globalAlpha=susl*.55*dog;x.strokeStyle=C.su;x.lineWidth=1.2/K;x.stroke(kol);if(kt!=='aka'&&eski!=='aka')KT.aka.o.forEach(o=>o.y.forEach(([y])=>x.stroke(y)))}
 if(uzer>=0&&!blok.some(b=>b.hd&&b.l.includes(uzer))){x.globalAlpha=1;x.fillStyle='rgba(20,30,60,.09)';x.fill(iller[uzer]);x.strokeStyle='rgba(20,30,50,.62)';x.lineWidth=1.5/K;x.stroke(iller[uzer])}
 /* kalkan parçalar */
 for(const b of[...blok].sort((p,q)=>p.a-q.a)){const a=b.a;if(a<=.002)continue;const{l,y}=b,q=b.q=Math.min(13,4.5+K*5),u=q*a,sx=b.sars?titre(t):0,dn2=dy=>x.setTransform(d*K,0,0,d*K*E,d*(ox+sx),d*(oy+dy));
  dn2(-u);x.save();x.shadowColor=C===T.dark?`rgba(2,8,20,${.55*a})`:`rgba(12,34,58,${.42*a})`;x.shadowBlur=(6+q*1.3)*a*d;x.shadowOffsetY=u*1.7*d;x.fillStyle=rgb(renk[l[0]]);x.globalAlpha=1;x.fill(y);x.restore();
  const k1=kar(renk[l[0]],[16,22,44],.3),k2=kar(renk[l[0]],[16,22,44],.52);for(let i=0;i<u;i+=1.4){x.fillStyle=rgb(kar(k2,k1,i/u));dn2(-i);x.fill(y)}
  dn2(-u);for(const i of l){x.fillStyle=rgb(renk[i]);x.fill(iller[i])}
  x.save();x.clip(y);const bk=l.length>1&&grupYol[b.k];if(bk){x.globalAlpha=a*.85;x.drawImage(bantYap(b.k),0,0,V.W,V.H)}x.globalAlpha=1;if(kabart)x.drawImage(kabart,0,0,V.W,V.H);x.fillStyle=C.su;x.fill(su);
  if(l.length>1){x.strokeStyle=C.cz;x.lineWidth=.85/K;for(const i of l)x.stroke(iller[i])}
  /* seçilince üstünden bir kez ışık geçer */
  const p=(t-b.isi-120)/1050;if(b.hd&&p>0&&p<1&&!AZ.matches){const G=(b.x1-b.x0)*.5+30,X=b.x0-G+(b.x1-b.x0+G*2)*yum(p),g=x.createLinearGradient(X-G/2,0,X+G/2,G*.35);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,`rgba(255,255,255,${.5*Math.sin(p*Math.PI)})`);g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(b.x0-60,-20,b.x1-b.x0+120,V.H+40)}
  x.restore();x.globalAlpha=Math.min(1,a*1.3);x.strokeStyle='#fff';x.lineWidth=2.2/K;x.stroke(y);x.globalAlpha=1}
 /* katman değişirken haritayı süpüren ışık */
 if(dal&&gz<1&&!AZ.matches&&giris>=1){dunya();const r=Math.max(1,(yum(gz)*(1+DG)-DG*.3)*dal.r),G=90,al=.34*Math.sin(gz*Math.PI);x.save();x.clip(dis);x.translate(dal.x,dal.y);x.scale(1,1/1.5);const g=x.createRadialGradient(0,0,Math.max(0,r-G),0,0,r+G);g.addColorStop(0,C.isik+'0)');g.addColorStop(.5,C.isik+al+')');g.addColorStop(1,C.isik+'0)');x.fillStyle=g;x.fillRect(-V.W,-V.H*2,V.W*2,V.H*4);x.restore()}
 const kat=(q,cik)=>{if(KT[q].o[0].alan)return;const l=KT[q].o,al=cik?1-yum(sik(gz*1.8)):1,gs=yum(sik((giris-.45)/.55));
  for(const o of l)if(o.l&&o!==sec){dunya();cizgi(o,al*gs*(o.sn=yaklas(o.sn,sonuk(o)?.14:1)),cik?o.k==='dag'?-1:1:o.k==='dag'?dal?1:2:dal?yum(sik(gz*1.25-.08)):1,t)}
  x.setTransform(d,0,0,d,0,0);for(const o of l)if(o.p&&(o!==sec||cik))isaret(o,gs*(o.sn=yaklas(o.sn,sonuk(o)?.16:1)),t,cik?al*(1-cep(...o.p)):dal?yay(cep(...o.p)):1)};
 if(eski&&gz<1)kat(eski,1);kat(kt);
 if(ustu&&!surer&&!bitmedi){tbx.setTransform(1,0,0,1,0,0);tbx.drawImage(tuval,0,0);sabit=true}}
 if(sec&&!sec.alan){sec.sn=1;if(sec.l){dunya();cizgi(sec,1,2,t)}else{x.setTransform(d,0,0,d,0,0);isaret(sec,1,t,1)}}
 x.setTransform(d,0,0,d,0,0);
 if(vuru&&!AZ.matches){const p=(t-vuru.t)/1300;if(p<1)for(const[X0,Y0]of vuru.p){const[X,Y]=ek(X0,Y0);for(let i=0;i<3;i++){const f=sik(p*1.5-i*.16);if(f<=0||f>=1)continue;x.globalAlpha=yum(1-f)*.75;x.strokeStyle='#fff';x.lineWidth=5*(1-f)+1.5;x.beginPath();x.arc(X,Y,10+egri(f)*66,0,7);x.stroke();x.strokeStyle=vuru.c;x.lineWidth=3*(1-f)+1;x.stroke()}}}
 yazilar(yum(sik((giris-.5)/.5)));olcek(g0);
 const evdeMi=evde();if(evdeMi!==kare.ev){kare.ev=evdeMi;$('[data-z="0"]').classList.toggle('yok',evdeMi)}
 if(vuru&&t-vuru.t>1300)vuru=null;
 if(ustu&&!AZ.matches&&!document.hidden&&!sayfa.classList.contains('hide')&&(sec.p||sec.k==='aka'||sec.k==='fay'))iste();if(surer||bitmedi){if(bitmedi&&!ustu)sabit=false;iste()}}
/* sönükleşme: değere yumuşakça yaklaşır */
const yaklas=(v,hd)=>{if(v==null||AZ.matches)return hd;const y=v+(hd-v)*(1-Math.exp(-dt/110));if(Math.abs(y-hd)<.01)return hd;bitmedi=1;return y};

/* ---- dokunma ---- */
const mes=(X,Y,l)=>{let m=1e9;for(let i=2;i<l.length;i+=2){const a=l[i-2],b=l[i-1],c=l[i]-a,e=l[i+1]-b,t=Math.max(0,Math.min(1,((X-a)*c+(Y-b)*e)/(c*c+e*e||1)));m=Math.min(m,Math.hypot(X-a-t*c,Y-b-t*e))}return m};
function bul(X,Y,m=24){const[a,b]=dn(X,Y);let en=null;for(const o of KT[kt].o){if(o.alan||(suz&&o.g!==suz&&!test))continue;const u=o.p?Math.hypot(a-o.p[0],b-o.p[1])*cam.k-5:Math.min(...o.l.map(l=>mes(a,b,l)))*cam.k;if(u<m){m=u;en=o}}return en}
const ilBul=(X,Y)=>{const p=dn(X,Y);return iller.findIndex(y=>hx.isPointInPath(y,...p))};
let sonD=0,sonP=null;
function dokun(X,Y,e){if(test)return cevapla(X,Y);
 /* iki kez dokununca o noktaya yaklaş */
 if(e&&e.timeStamp-sonD<290&&Math.hypot(X-sonP[0],Y-sonP[1])<26){sonD=0;const q=dn(X,Y),k=Math.min(k0*11,cam.k*2);return uc({k,x:q[0]-(X-mx)/k,y:q[1]-(Y-my)/k},620)}if(e){sonD=e.timeStamp;sonP=[X,Y]}
 const o=bul(X,Y);if(o)return secOge(o);const i=ilBul(X,Y);if(i>=0){if(i!==ilSec)secIl(i)}else if(sec||ilSec>=0)birak()}
const pt=new Map();let oy=null,cok=false,ham=null;
tuval.addEventListener('pointerdown',e=>{tuval.setPointerCapture(e.pointerId);const r=tuval.getBoundingClientRect();pt.set(e.pointerId,[e.clientX-r.left,e.clientY-r.top]);ucus=akis=teker=null;ham={...cam};uzeri(-1);if(pt.size===1){oy={x:e.clientX,y:e.clientY,git:0,iz:[]};cok=false}else cok=true;tuval.classList.add('tut')});
tuval.addEventListener('pointermove',e=>{const o=pt.get(e.pointerId),r=tuval.getBoundingClientRect(),n=[e.clientX-r.left,e.clientY-r.top];if(!o){if(FARE.matches&&e.pointerType==='mouse')uzeri(...n);return}
 if(pt.size===1){oy.git=Math.max(oy.git,Math.hypot(e.clientX-oy.x,e.clientY-oy.y));if(oy.git>6||cok){ham.x-=(n[0]-o[0])/ham.k;ham.y-=(n[1]-o[1])/ham.k;oy.iz.push([e.timeStamp,...n]);while(oy.iz.length>2&&e.timeStamp-oy.iz[0][0]>90)oy.iz.shift();pt.set(e.pointerId,n)}}
 else{const b=[...pt].find(q=>q[0]!==e.pointerId)[1],u0=Math.hypot(o[0]-b[0],o[1]-b[1]),u1=Math.hypot(n[0]-b[0],n[1]-b[1]),c=[(o[0]+b[0])/2,(o[1]+b[1])/2],q=[(c[0]-mx)/ham.k+ham.x,(c[1]-my)/ham.k+ham.y];ham.k=sik(ham.k*u1/(u0||1),k0*.35,k0*22);ham.x=q[0]-((n[0]+b[0])/2-mx)/ham.k;ham.y=q[1]-((n[1]+b[1])/2-my)/ham.k;oy.iz=[];pt.set(e.pointerId,n)}
 cam=lastik(ham);ciz()});
const birakP=e=>{const p=pt.get(e.pointerId);if(!p)return;pt.delete(e.pointerId);if(pt.size){ham={...cam};oy.iz=[];return}tuval.classList.remove('tut');if(e.type==='pointerup'&&oy.git<=6&&!cok)return dokun(...p,e);
 const q=kelep(cam);if(Math.abs(q.k/cam.k-1)>.002||Math.hypot(q.x-cam.x,q.y-cam.y)*cam.k>1.5)return uc(q,520);const z=oy.iz,a=z[0],b=z.at(-1);if(a&&b[0]-a[0]>8&&e.timeStamp-b[0]<60&&!AZ.matches){akis={x:(b[1]-a[1])/(b[0]-a[0]),y:(b[2]-a[2])/(b[0]-a[0])};ciz()}};
tuval.addEventListener('pointerup',birakP);tuval.addEventListener('pointercancel',birakP);tuval.addEventListener('pointerleave',()=>uzeri(-1));
/* fare: üstüne gelinen il ya da işaret belirginleşir */
function uzeri(X,Y){let i=-1,o=null;if(Y!=null&&!ucus&&giris>=1&&!(test&&test.cev)){if(!KT[kt].o[0].alan)o=bul(X,Y,9);if(!o&&(!test||KT[kt].o[0].alan))i=ilBul(X,Y)}if(i===uzer&&o===uzerO)return;uzer=i;uzerO=o;tuval.style.cursor=i>=0||o?'pointer':'';ciz()}
tuval.addEventListener('wheel',e=>{e.preventDefault();ucus=akis=null;const r=tuval.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;teker={X,Y,k:sik((teker?teker.k:cam.k)*Math.exp(-e.deltaY*(e.ctrlKey?.01:.0017)*(e.deltaMode?18:1)),k0,k0*11)};ciz()},{passive:false});
$('.yak').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const z=b.dataset.z;if(z==='y')return yukAc();if(z==='0')return uc(evi());const t=ucus?ucus.b.k:cam.k;uc({...cam,k:t*(z==='+'?1.8:1/1.8)},560)});

/* ---- panel ---- */
/* yon: 1 ayrıntıya girerken, -1 listeye dönerken, 0 aynı yerde. Eski içerik çıkarken yenisi aynı anda girer. */
function koy(html,yon=0,ayni){const e=ayni?null:pan.lastElementChild,n=document.createElement('div');n.className='pic'+(ayni?'':' gir');n.innerHTML=html;if(yon)n.style.setProperty('--yon',yon);
 if(ayni){pan.replaceChildren(n)}else{const y=pan.scrollTop;for(const c of[...pan.children])if(c!==e)c.remove();if(e&&!AZ.matches&&w){e.className='pic cik';e.inert=true;e.style.setProperty('--yon',yon);e.style.top=-y+'px';e.style.height=pan.clientHeight+y+'px';setTimeout(()=>e.remove(),260)}else if(e)e.remove();pan.append(n);pan.scrollTop=0}
 n.querySelectorAll('.sil').forEach(s=>{try{const b=s.firstElementChild.getBBox(),p=Math.max(b.width,b.height)*.03;if(b.width)s.setAttribute('viewBox',[b.x-p,b.y-p,b.width+p*2,b.height+p*2].join(' '))}catch(_){}});return n}
const no=o=>o.k+':'+KT[o.k].o.indexOf(o),sat=(o,a)=>`<button data-o="${no(o)}"${o===urun&&!sec?' class="on"':''}>${rz(o.k,o.g,o.c)}<span>${esc(a||o.a)}</span></button>`;
const sil=(y,c)=>`<svg class="sil" viewBox="0 0 10 10" style="--c:${c}" aria-hidden="true"><path d="${y}"/></svg>`,YS={bol:V.S.b,ikl:V.S.k};
const kart=o=>`<button class="blg" data-o="${no(o)}" style="--c:${o.c}">${sil(YS[o.k][o.g],o.c)}<span>${esc(o.a)}</span></button>`;
const KAY='<p class="kay">İl sınırları: © OpenStreetMap katkıcıları (ODbL). Akarsu ve göller: Natural Earth. Kabartma: NASA.</p>';
function liste(yon=0,ayni){const q=KT[kt],a=q.o[0].alan,g=V.G[kt],l=q.o.filter(o=>!suz||o.g===suz);return koy(`<div class="pbas"><div><h2>${q.ad}</h2></div><button class="bir" data-test>Kendini dene</button></div><p>${q.m}</p>`+(a?'':`<div class="lej${suz?' tek':''}">${Object.entries(g).map(([i,[n,c]])=>`<button data-g="${i}" aria-pressed="${suz===i}">${rz(kt,i,c)}${n}</button>`).join('')}</div>`)+(YS[kt]?`<div class="blgler">${l.map(kart).join('')}</div>`:`<div class="lis">${l.map(o=>sat(o,kt==='mad'&&!suz?ma(o):o.a)).join('')}</div>`)+KAY,yon,ayni)}
const GERI='<button class="ik kap" data-geri aria-label="Listeye dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button>';
const ilad=l=>l.map(i=>V.il[i][0]).join(', '),ilc=l=>`<div class="ilc">${l.map(i=>`<button data-il="${i}">${V.il[i][0]}</button>`).join('')}</div>`;
const basTas=(o,ic)=>`<div class="tas" style="--c:${o.c}">${ic}</div>`;
function secOge(o,gel){if(test)return;const once=sec||ilSec>=0;ilSec=-1;const ks=kt!==o.k;if(ks)katman(o.k,1);if(suz&&suz!==o.g)suz=null;sec=o;if(o.k==='tar')urun=o;if(o.alan){let y=grupYol[o.k]&&grupYol[o.k][o.g]||o.by;if(!y){y=o.by=new Path2D();o.i.forEach(i=>y.addPath(iller[i]))}kaldir({l:o.i,y})}else kaldir();renkle(ks);if(hal==='tam')panAyar('orta');if(gel||ks||cam.k>k0*1.05||o.alan)sigdir(o);
 const g=V.G[o.k];koy(`<div class="pbas">${basTas(o,YS[o.k]?sil(YS[o.k][o.g],o.c):o.k==='tar'?ikon('tar'):rz(o.k,o.g,o.c))}<div><h2>${esc(o.a)}</h2><div class="tip">${g?g[o.g][0]+(o.k==='aka'&&o.g!=='haz'?' dökülür':''):KT[o.k].ad}${o.i.length&&!o.alan?' · '+ilad(o.i):''}</div></div>${GERI}</div><p class="not">${esc(o.n)}</p>`+(o.alan?`<div class="ilde"><h3>${o.k==='tar'?'Öne çıkan iller':'İller'}</h3>${ilc(o.i)}</div>`:'')+(g?`<div class="ilde"><h3>Aynı gruptakiler</h3><div class="lis">${KT[o.k].o.filter(q=>q.g===o.g&&q!==o).map(q=>sat(q)).join('')||'<p>Haritada başka örneği yok.</p>'}</div></div>`:''),once?0:1)}
function secIl(i,git){const once=sec||ilSec>=0;sec=null;ilSec=i;kaldir({l:[i],y:iller[i]});const[X,Y]=ILM[i];if(git||w<700&&cam.k<k0*2)uc({x:X,y:Y,k:Math.max(cam.k,k0*2.3)});if(hal==='tam')panAyar('orta');renkle();const q=V.il[i],ic=KT.ikl.o.find(o=>o.g===q[2]),c=R[q[1]];
 const b=['dag','ova','aka','gol','mad','ene','fay','tar'].map(k=>[KT[k].ad,KT[k].o.filter(o=>o.i.includes(i)),k]).filter(z=>z[1].length);
 koy(`<div class="pbas">${basTas({c},sil(q[4],c))}<div><h2>${q[0]}</h2><div class="tip">${V.B[q[1]]} · ${ic.a}</div></div>${GERI}</div>`+b.map(([a,l,k])=>`<div class="ilde"><h3>${ikon(k)}${a}</h3><div class="lis">${l.map(o=>sat(o,o.k==='mad'?ma(o):o.a)).join('')}</div></div>`).join('')+(b.length?'':'<p class="not">Bu il için katmanlarda işaretli bir yer yok.</p>'),once?0:1)}
function birak(){sec=null;ilSec=-1;kaldir();renkle();liste(-1)}
/* katman şeridi: seçili olanın altındaki hap yeni yerine kayar */
function hapAyar(s){const b=R0.querySelector('.kat [aria-pressed=true]'),p=$('.hap');if(!b||!b.offsetWidth)return;if(s){p.style.transition='none'}p.style.transform=`translate(${b.offsetLeft}px,${b.offsetTop}px)`;p.style.width=b.offsetWidth+'px';p.style.height=b.offsetHeight+'px';if(s){p.offsetWidth;p.style.transition=''}}
function katman(k,sessiz){const ayni=kt===k,yon=Math.sign(SIRA.indexOf(k)-SIRA.indexOf(kt));if(!ayni){eski=kt;for(const o of KT[k].o)o.bz=o.sn=1}kt=k;sec=null;suz=null;ilSec=-1;uzer=-1;uzerO=null;kaldir();$('.yks').hidden=!!KT[k].o[0].alan;urun=k==='tar'?KT.tar.o[0]:null;R0.querySelectorAll('.kat button').forEach(b=>{const s=b.dataset.k===k;b.setAttribute('aria-pressed',s);if(s){const c=$('.kat');kaydir(c,b.offsetLeft-(c.clientWidth-b.offsetWidth)/2)}});hapAyar();renkle(!ayni);if(!sessiz){liste(yon);uc(evi())}}
/* şerit de aynı eğriyle kayar */
let kyd=0;function kaydir(c,x1){x1=sik(x1,0,c.scrollWidth-c.clientWidth);const x0=c.scrollLeft,n=++kyd;if(AZ.matches||Math.abs(x1-x0)<2){c.scrollLeft=x1;return}let t0=0;const f=t=>{if(n!==kyd)return;t0=t0||t;const p=sik((t-t0)/SURE);c.scrollLeft=x0+(x1-x0)*egri(p);if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
const AYT=['tar','mad','ene'],SIRA=['bol','ikl','dag','ova','aka','gol','fay',...AYT];
$('.kat').innerHTML='<i class="hap"></i>'+[['TYT',SIRA.slice(0,7)],['AYT',AYT]].map(([a,l])=>`<div class="grp" role="group" aria-label="${a} katmanları"><span>${a}</span>${l.map(k=>`<button data-k="${k}" aria-pressed="${k===kt}">${ikon(k)}${KT[k].ad}</button>`).join('')}</div>`).join('');
$('.kat').addEventListener('click',e=>{const b=e.target.closest('button');if(b&&(b.dataset.k!==kt||sec||ilSec>=0||suz))katman(b.dataset.k)});for(const q of['pointerdown','wheel'])$('.kat').addEventListener(q,()=>kyd++,{passive:true});
pan.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const s=b.dataset;if(s.o){const[k,i]=s.o.split(':');secOge(KT[k].o[i],1)}else if(s.il)secIl(+s.il,1);else if(s.g){suz=suz===s.g?null:s.g;sec=null;kaldir();renkle();const y=pan.scrollTop;liste(0,1);pan.scrollTop=y}else if('geri'in s){birak();uc(evi())}else if('test'in s)basla();else if('yan'in s)basla(test.y);else if('ileri'in s)sonraki();else if('atla'in s)atla();else if('bit'in s)bitir()});

/* ---- kendini dene ---- */
const kar2=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const GS={dag:{kiv:'Bir kıvrım dağı göster',kir:'Kırılmayla oluşmuş bir dağ göster',vol:'Volkanik bir dağ göster'},ova:{del:'Bir delta ovası göster',krs:'Karstik bir ova göster',pla:'Bir plato göster'},aka:{kdz:"Karadeniz'e dökülen bir akarsu göster",ege:"Ege'ye dökülen bir akarsu göster",akd:"Akdeniz'e dökülen bir akarsu göster",bas:"Basra Körfezi'ne ulaşan bir akarsu göster",haz:"Hazar'a ulaşan bir akarsu göster"},gol:{tek:'Tektonik bir göl göster',krs:'Karstik bir göl göster',vse:'Volkanik set gölü göster',hey:'Heyelan set gölü göster',alu:'Alüvyal set gölü göster',kiy:'Kıyı set gölü göster'},ene:{ter:'Bir termik santral göster',hid:'Bir hidroelektrik santral göster',jeo:'Bir jeotermal santral göster',ruz:'Rüzgâr santraliyle bilinen bir yer göster'},fay:{gra:'Bir graben göster',dus:'Deprem riski düşük bir yer göster'}};
function sorular(){const l=KT[kt].o;if(kt==='bol')return kar2(V.il.map((q,i)=>i)).slice(0,10).map(i=>({s:V.il[i][0]+' nerede?',il:i,h:[l.find(o=>o.i.includes(i))],n:V.B[V.il[i][1]]+' Bölgesi’nde.'}));
 if(kt==='ikl')return kar2(l).map(o=>({s:o.a+' görülen bir il göster',h:[o],n:o.n}));if(kt==='tar')return kar2(l).slice(0,10).map(o=>({s:o.a+' üretiminde öne çıkan bir il göster',h:[o],n:o.n}));
 if(kt==='mad')return kar2(Object.keys(V.G.mad)).slice(0,10).map(g=>{const h=l.filter(o=>o.g===g);return{s:V.G.mad[g][0]+' nerede çıkarılır?',h,n:h.map(o=>o.a).join(', ')}});
 const a=kar2(l).slice(0,8).map(o=>({s:o.a+' nerede?',h:[o],n:o.n})),g=kar2(Object.entries(GS[kt])).slice(0,10-a.length).map(([g,s])=>{const h=l.filter(o=>o.g===g);return{s,h,n:h.slice(0,6).map(o=>o.a).join(', ')}});return kar2([...a,...g])}
function basla(s){test={s:Array.isArray(s)?kar2(s):sorular(),n:0,c:[],y:[],cev:null};sec=null;suz=null;ilSec=-1;uzer=-1;kaldir();kok.classList.add('test');panAyar('az');renkle();sor();pay();uc(evi())}
function sor(){const q=test.s[test.n];test.cev=null;$('#sr').hidden=false;$('#sr').classList.add('yeni');$('#sr').innerHTML=`<div class="iler">${test.s.map((_,i)=>`<i class="${i<test.c.length?(test.c[i]?'d':'y'):i===test.n?'s':''}"></i>`).join('')}</div><b>${esc(q.s)}</b><small>${KT[kt].o[0].alan?'Haritada bir ile dokun':'Haritada bir işarete dokun'}</small>`;
 koy(`<div class="pbas"><div><h2>Soru ${test.n+1} / ${test.s.length}</h2><p>Zorlanırsan haritayı yakınlaştır.</p></div></div><div class="dug"><button class="iki" data-atla>Bilmiyorum</button><button class="iki" data-bit>Testi bitir</button></div>`);ciz()}
function cevapla(X,Y){if(test.cev)return;const q=test.s[test.n];if(KT[kt].o[0].alan){const i=ilBul(X,Y);if(i<0)return;const dg=q.il!=null?i===q.il:q.h[0].i.includes(i);sonuc({il:i,d:dg})}else{const o=bul(X,Y);if(o)sonuc({o,d:q.h.includes(o)})}}
const atla=()=>{if(!test.cev)sonuc({d:false,bos:1})};
function sonuc(c){test.cev=c;test.c.push(c.d);const q=test.s[test.n];if(!c.d)test.y.push(q);renkle();uzer=-1;{const l=q.il!=null?[q.il]:q.h[0].alan?c.d&&!c.bos?[c.il]:[]:null;if(l&&l.length)kaldir({l,y:iller[l[0]]});if(!c.d&&c.il!=null)blok.push({l:[c.il],y:iller[c.il],x0:0,x1:0,a:.02,a0:.02,hd:.45,t0:null,isi:-1e9,sars:1});vuru={c:'#2fa372',p:l?l.map(i=>ILM[i]):q.h.map(o=>o.e),t:0}}const el=$('#sr').querySelectorAll('.iler i')[test.n];el.className=(c.d?'d':'y')+' dol';$('#sr small').textContent=c.d?'Doğru':c.bos?'Yeşil olan doğru yer':'Yanlış, yeşil olan doğru yer';
 if(!c.d){const p=q.il!=null?V.il[q.il][3]:q.h[0].alan?null:q.h[0].e;if(p){const e=ek(...p);if(e[0]<30||e[0]>w-ic.s-30||e[1]<ic.u||e[1]>h-ic.a-20)uc(evi())}else uc(evi())}
 koy(`<div class="pbas"><div><h2 class="${c.d?'dogru':'yanlis'}">${c.d?'Doğru':c.bos?'Cevap haritada':'Bu '+esc(c.o?c.o.a:V.il[c.il][0])}</h2></div><button class="bir" data-ileri>${test.n+1<test.s.length?'Sıradaki':'Sonucu gör'}</button></div><p class="not">${esc(q.n)}</p>`)}
function sonraki(){kaldir();if(++test.n<test.s.length){renkle();return sor()}const t=test,d2=t.c.filter(Boolean).length,n=t.c.length;$('#sr').hidden=true;kok.classList.remove('test');test=null;panAyar('orta');renkle();uc(evi());
 koy(`<div class="son"><div class="hal"><svg viewBox="0 0 92 92" aria-hidden="true"><circle class="z" cx="46" cy="46" r="38"/><circle class="o" cx="46" cy="46" r="38" stroke-dashoffset="${239*(1-d2/n)}"/></svg><b>${d2}/${n}</b></div><div><h2>${d2===n?'Hepsi doğru':d2>=n*.7?'İyi gidiyorsun':'Biraz daha tekrar'}</h2><p>${KT[kt].ad} testi bitti.</p></div></div><div class="dug">${t.y.length?'<button class="bir" data-tekrar>Yanlışları tekrar çöz</button>':''}<button class="iki" data-test>Yeni test</button><button class="iki" data-geri>Haritaya dön</button></div>`+(t.y.length?`<div class="ilde"><h3>Tekrar etmen gerekenler</h3>${t.y.map(q=>`<p class="not">${esc(q.s)}<br><span class="kay">${esc(q.n)}</span></p>`).join('')}</div>`:''));const b=pan.querySelector('[data-tekrar]');if(b)b.onclick=e=>{e.stopPropagation();basla(t.y)}}
function bitir(){vuru=null;test=null;$('#sr').hidden=true;kok.classList.remove('test');panAyar('orta');birak();uc(evi())}

/* ---- alttan kayan panel (telefon): boyu sabit, yalnızca yukarı aşağı kayar; harita kalan boşluğa onunla birlikte ortalanır ---- */
const PB=$('.pan');function panBoy(q){const H=h||tuval.clientHeight;return q==='az'?Math.min(H*.42,276):q==='tam'?H*.82:H*.48}
let hal='orta',panG=null,gor=0;
function panKoy(v){gor=v;PB.style.transform=`translate3d(0,${(panBoy('tam')-v).toFixed(2)}px,0)`;uz=Math.min(v,panBoy('orta'));$('.yak').style.transform=`translate3d(0,${-uz.toFixed(2)}px,0)`;ic.a=uz;olcu()}
function panAyar(q,s){hal=q;if(GEN.matches){panG=null;PB.style.transform=PB.style.height=$('.yak').style.transform='';return}const b=panBoy(q);PB.style.height=panBoy('tam')+'px';kok.style.setProperty('--ort',panBoy('tam')-b+'px');if(s||!w||AZ.matches){panG=null;panKoy(b);if(w)ciz();return}panG={a:gor,b,t:SURE,t0:null};ciz()}
{const t=$('.tut-k');let b=null;t.addEventListener('pointerdown',e=>{t.setPointerCapture(e.pointerId);panG=null;b={y:e.clientY,h:gor,g:0,iz:[]}});
 t.addEventListener('pointermove',e=>{if(!b)return;const f=b.y-e.clientY,U=panBoy('tam'),A=Math.min(150,panBoy('az'));let v=b.h+f;v=v>U?U+(v-U)*.18:v<A?A+(v-A)*.3:v;b.g=Math.max(b.g,Math.abs(f));b.iz.push([e.timeStamp,f]);while(b.iz.length>2&&e.timeStamp-b.iz[0][0]>90)b.iz.shift();const ev=evde();panKoy(Math.min(v,U));if(ev)cam=evi();ciz()});
 const bit=e=>{if(!b)return;const g=b.g,z=b.iz,v=z.length>1?(z.at(-1)[1]-z[0][1])/(z.at(-1)[0]-z[0][0]||1):0;b=null;if(g<6)return panAyar(hal==='tam'?'orta':'tam');const y=gor+v*170;panAyar(['az','orta','tam'].reduce((a,q)=>Math.abs(panBoy(q)-y)<Math.abs(panBoy(a)-y)?q:a))};t.addEventListener('pointerup',bit);t.addEventListener('pointercancel',bit);
 t.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();panAyar(hal==='tam'?'orta':'tam')}})}
/* yükselti renkleri: düğmeye ilk basışta iner */
function yukAc(){yukH=yukH?0:1;$('.yks').setAttribute('aria-pressed',!!yukH);$('.yre').hidden=!yukH;if(yuk||!yukH)return ciz();const m=new Image();m.onload=()=>{const W=m.naturalWidth,H=m.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(m,0,0);const im=q.getImageData(0,0,W,H),a=im.data,R=[[0,'#7fb98a'],[.13,'#b3d08f'],[.27,'#ecdf9f'],[.45,'#dfb273'],[.65,'#bd8156'],[1,'#8c5a44']].map(([p,c])=>[p*255,hex(c)]),L=[];for(let v=0;v<256;v++){let i=1;while(i<R.length-1&&R[i][0]<v)i++;L.push(kar(R[i-1][1],R[i][1],Math.max(0,Math.min(1,(v-R[i-1][0])/(R[i][0]-R[i-1][0])))))}for(let i=0;i<a.length;i+=4){const c=L[a[i]];a[i]=c[0];a[i+1]=c[1];a[i+2]=c[2]}q.putImageData(im,0,0);q.globalCompositeOperation='destination-in';q.scale(W/V.W,H/V.H);q.fill(dis);yuk=c;ciz()};m.src='bilgi/yukselti.webp?v=1'}/* ---- dış arayüz ---- */
function tema(){C=T[document.documentElement.dataset.theme==='dark'?'dark':'light'];hazir=0;denG=null;renkle();renk=hedef;gz=1;eski=null;bant0=bant1;ciz()}
/* sayfaya her girişte model yeniden doğrulur; ilk giriş biraz daha uzun */
function ac(kisa){girS=kisa?1000:1600;giris=0;gir=null;kok.classList.remove('acil');void kok.offsetWidth;kok.classList.add('acil');if(!sec&&ilSec<0&&!test&&KT[kt].o[0].alan){renk=V.il.map(()=>hex(C.kara));bant0=bant1={};renkle(1);gecS=girS}hapAyar(1);ciz()}
new ResizeObserver(boy).observe(tuval);document.addEventListener('visibilitychange',ciz);
const im=new Image();im.onload=()=>{kf=im;hazir=0;ciz()};im.src='bilgi/kabartma.webp?v=1';
document.fonts&&document.fonts.ready.then(()=>{olc.clear();kalip.clear();hapAyar(1);ciz()});
const arayuz={tema,ciz,katman,ac,_:()=>({cam,k0,kt,sec,test,ek,V,KT,istek,gz,giris,sabit,blok,secOge,secIl})};new MutationObserver(tema).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
/* parmak haritadayken sayfanın kendi kaydırma hareketleri karışmasın */
for(const q of['touchstart','touchmove'])tuval.addEventListener(q,e=>e.stopPropagation(),{passive:true});
tema();liste();h=tuval.clientHeight;panAyar('orta',1);boy();ac();GEN.addEventListener('change',()=>{uz=0;PB.style.transform=PB.style.height=$('.yak').style.transform='';panAyar('orta',1);boy()});return arayuz;
};
