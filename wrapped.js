/* Studora: Haftalık özet 4.0 — "Kuyruğu izle".
   Logodaki kızıl pandanın çizgili kuyruğu sayfadan sayfaya uzanır, grafiklere dönüşür; kamera onu izler.
   · Tek dünya: her sayfa bir durak. Yazılar, çizimler ve kuyruk aynı kameraya bağlıdır; birlikte gelir, birlikte durur.
   · Oran: bütün ölçüler --u biriminden gelir. Telefon, tablet ve bilgisayar için yerleşim ekranın o anki oranına göre kurulur (sayfaların ol işlevi).
   · Tek saat: çizim, yazılar ve müzik aynı saatten okur. Basılı tutunca hepsi birlikte durur.
   · Tüm veri zaten yüklü olan S nesnesinden hesaplanır: Firestore okuma/yazma YOK.
   Açmak için: openWrapped({from:'2026-12-17',to:'2026-12-23'})
   Dokun: ileri (sol kenar: geri) · basılı tut: durdur · aşağı kaydır: kapat · klavye: ← → boşluk M Esc
   Çizim: WebGL (yoksa düz zemin ve aynı yazılar). Sınıf adlarının hepsi wr- ile başlar; siteyle çakışmaz. */
(()=>{
'use strict';

/* ---------- küçük yardımcılar ---------- */
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,seg=(t,a,d)=>clamp((t-a)/d);
const yum=t=>{t=clamp(t);return t*t*t*(t*(t*6-15)+10)};                 /* yumuşak kalkış, yumuşak duruş */
const son=t=>1-Math.pow(1-clamp(t),4);                                   /* hızlı gelir, uzun yerleşir */
const rast=n=>()=>{n|=0;n=n+0x6D2B79F5|0;let t=Math.imul(n^n>>>15,1|n);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const TAU=Math.PI*2,F32=Float32Array;
const hex=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
const css3=a=>'rgb('+a.map(v=>Math.round(clamp(v)*255)).join(',')+')';
const el=(html,cls)=>{const d=document.createElement('div');if(cls)d.className=cls;d.innerHTML=html;return d};
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sakin=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('calm');
const LS=(k,v)=>{try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch(e){}return null};

/* ---------- Türkçe: süre, tarih, ekler ---------- */
const saDk=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return[x?x+' sa':'',r||!x?r+' dk':''].filter(Boolean).join(' ')};
const uzunSure=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return[x?x+' saat':'',r||!x?r+' dakika':''].filter(Boolean).join(' ')};
const sayi=(n,d=0)=>n.toLocaleString('tr-TR',{maximumFractionDigits:d});
const gunD=k=>new Date(k+'T12:00');
const tarih=(k,o)=>gunD(k).toLocaleDateString('tr-TR',o||{day:'numeric',month:'long'});
const aralik=(a,b)=>{const x=gunD(a),y=gunD(b);return x.getMonth()===y.getMonth()?x.getDate()+' – '+tarih(b):tarih(a)+' – '+tarih(b)};
const GUNDU=['pazardı','pazartesiydi','salıydı','çarşambaydı','perşembeydi','cumaydı','cumartesiydi'];
const GUN3=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
/* sayının okunuşuna göre iyelik eki: 72'si, 50'si, 3'ü */
const iyelik=n=>{n=Math.abs(Math.round(n));const b=n%10,o=Math.floor(n/10)%10;
  if(b)return['','i','si','ü','ü','i','sı','si','i','u'][b];
  if(o)return['','u','si','u','ı','si','ı','i','i','ı'][o];
  return n===0?'ı':n%1000===0?'i':'ü'};
const icinde=n=>{const e=iyelik(n);return e+(/[iü]$/.test(e)?'nde':'nda')};
const yuzde=n=>'%'+n+'’'+iyelik(n);
const SIRA=['','birinci','ikinci','üçüncü','dördüncü','beşinci','altıncı','yedinci','sekizinci','dokuzuncu','onuncu'];
const liste=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' ve '+a[a.length-1];

/* ---------- veri ---------- */
const net=e=>Object.values(e.r||{}).filter(Boolean).reduce((a,x)=>a+((+x.d||0)-(+x.y||0)/4),0);
function wkCalc(from,to,withFriends=true){
  const rows=x=>Array.isArray(x)?x:[];
  const days=[];for(let k=from;k<=to&&days.length<7;k=addD(k,1))days.push(k);
  const per=days.map(k=>({k,m:Math.max(0,Math.round((S.days&&S.days[k])||0))}));
  const min=per.reduce((a,x)=>a+x.m,0);let best=null;per.forEach(x=>{if(x.m>0&&(!best||x.m>best.m))best=x});
  const inW=e=>e&&e.d>=from&&e.d<=to,L=rows(S.log).filter(e=>inW(e)&&e.m>0);
  /* dersler: aynı adda iki ders varsa (TYT/AYT Matematik) bölümü de yazılır */
  const sub={};L.forEach(e=>{if(e.s)sub[e.s]=(sub[e.s]||0)+e.m});
  const rank=Object.keys(sub).map(id=>{const sb=SUBJ.find(x=>x.id===id);return sb?{id,n:sb.n,g:sb.g,m:Math.round(sub[id])}:id==='x:paragraf'?{id,n:'Paragraf',g:'',m:Math.round(sub[id])}:null}).filter(Boolean).sort((a,b)=>b.m-a.m);
  rank.forEach(r=>{r.ad=rank.some(x=>x!==r&&x.n===r.n)&&r.g?r.g+' '+r.n:r.n});
  let bos=[];try{bos=visible().filter(s=>!sub[s.id])}catch(e){}
  const topics=[];days.forEach(k=>rows(S.tdn?.[k]).forEach(id=>{try{const t=tname(id);if(t&&t!=='?')topics.push(t)}catch(e){}}));
  let q=null;try{if(typeof window.qsWeek==='function')q=qsWeek(from,to)}catch(e){console.warn('Özet soru verisi',e)}
  /* saatler: sayacın dakika dakika yazdığı S.hb; yoksa (eski günler) bitiş anından geriye doğru */
  const hrs=new Array(24).fill(0),T=L.filter(e=>e.k==='t'&&e.t);
  days.forEach(k=>{const o=(S.hb||{})[k];if(o){for(const x in o)hrs[+x]+=+o[x]||0;return}
    T.filter(e=>e.d===k).forEach(e=>{for(let x=0;x<e.m;x+=5)hrs[new Date(e.t-(e.m-x)*60000).getHours()]+=Math.min(5,e.m-x)})});
  const ht=hrs.reduce((a,b)=>a+b,0);let pv=0,pb=0;
  for(let i=0;i<24;i++){const v=hrs[i]+hrs[(i+1)%24]+hrs[(i+2)%24];if(v>pv){pv=v;pb=i}}
  let pl=3;while(pl>1&&hrs[pb%24]<.5){pb++;pl--}while(pl>1&&hrs[(pb+pl-1)%24]<.5)pl--;pb%=24;
  const sess=T.length,avg=sess?T.reduce((a,e)=>a+e.m,0)/sess:0,longest=T.reduce((a,e)=>Math.max(a,e.m),0);
  const act=per.filter(x=>x.m>0).length,wkend=per.filter(x=>[0,6].includes(gunD(x.k).getDay())).reduce((a,x)=>a+x.m,0);
  let prev=0;for(let i=1;i<=7;i++)prev+=(S.days&&S.days[addD(from,-i)])||0;
  const den=rows(S.den).filter(e=>inW(e)&&e.r).map(e=>({e,n:net(e)})).sort((a,b)=>b.n-a.n);
  let denF=null;if(den.length){const p=rows(S.den).filter(x=>x&&x.r&&x.d<from&&(x.tp||'')===(den[0].e.tp||''));if(p.length)denF=den[0].n-p.reduce((a,x)=>a+net(x),0)/p.length}
  const rp=rows(S.rpl).filter(inW),fk=rows(S.fkl).filter(inW),kart=fk.reduce((a,e)=>a+(+e.ok||0)+(+e.ng||0)+(+e.bl||0),0);
  const t0=gunD(from).setHours(0,0,0,0),t1=gunD(to).setHours(24,0,0,0);
  const uc=rows(S.airBook?.records).filter(r=>r&&r.ok&&r.at>=t0&&r.at<t1&&/^[A-Z]{3}-[A-Z]{3}$/.test(r.route||'')).sort((a,b)=>a.at-b.at);
  const seri=(()=>{try{return to>=today()?streak():streakCalc(S.days,S.fzd,gunD(to))}catch(e){return 0}})();
  return{from,to,days,per,min,best,rank,bos,topics,untouched:bos.length,q,hrs,ht,peak:ht>=30?{a:pb,b:(pb+pl)%24,p:Math.round(pv/ht*100),n:pl}:null,sess,avg,longest,act,wkend,prev,
    den,denF,rp:rp.length,rpz:rp.filter(e=>e.g==='z').map(e=>e.id),kart,kartOk:kart?Math.round(fk.reduce((a,e)=>a+(+e.ok||0),0)/kart*100):0,uc,seri,goal:Math.round((S.dg||0)*60*7),fr:withFriends?arkadas(days,min):null}}
/* arkadaş sırası: yalnızca zaten dinlenen istatistikler (FR.stats) */
function arkadas(days,min){try{
  if(typeof FR==='undefined'||!FR.stats)return null;const u0=me(),list=(typeof friends==='function'?friends():Object.keys(FR.stats)).filter(u=>u&&u!==u0&&!(window.lbHide&&lbHide(u)));
  const L=list.map(u=>({u,m:days.reduce((a,k)=>a+(+(((FR.stats[u]||{}).days||{})[k])||0),0)})).filter(x=>x.m>0);
  if(!L.length||!min)return null;L.push({u:u0,m:min,ben:1});L.sort((a,b)=>b.m-a.m);
  L.forEach((x,i)=>{x.s=i+1;const p=FR.prof[x.u]||{};x.ad=x.ben?'Sen':String(p.name||(typeof dec==='function'?dec(x.u):x.u)).trim().split(/\s+/)[0].slice(0,12);x.foto=typeof p.photo==='string'&&/^(data:image\/|https:)/.test(p.photo)?p.photo:''});
  return{L,s:L.find(x=>x.ben).s,n:L.length}}catch(e){return null}}
const adim=()=>{try{const n=(FR.prof[me()]||{}).name||(typeof dec==='function'?dec(me()):me());return String(n||'').trim().split(/\s+/)[0].slice(0,14)}catch(e){return''}};

/* ---------- çalışma kişiliği ---------- */
const PS={
  gece:{n:'Gece Kuşu',d:'Şehir uyurken sen çalışıyorsun. En sessiz saatler senin.'},
  sabah:{n:'Erken Kuş',d:'Güne herkesten önce başlıyorsun. Zihnin en tazeyken masadasın.'},
  soru:{n:'Soru Avcısı',d:'Okumak yetmiyor, denemek istiyorsun. Öğrenmeyi sahada yapıyorsun.'},
  derin:{n:'Derin Odakçı',d:'Oturunca kalkmıyorsun. Uzun ve kesintisiz çalışmak senin tarzın.'},
  istikrar:{n:'İstikrar Abidesi',d:'Neredeyse her gün masadasın. Taş üstüne taş koyarak ilerliyorsun.'},
  hsonu:{n:'Hafta Sonu Savaşçısı',d:'Hafta içi yetişmeyeni cumartesi ve pazar topluyorsun.'},
  sprint:{n:'Sprinter',d:'Kısa, hızlı ve sık. Az oturuyorsun ama sık sık geri dönüyorsun.'},
  isinma:{n:'Isınma Turunda',d:'Ateşi yaktın. Yeni haftada üstüne birer odun daha atman yeter.'}};
Object.keys(PS).forEach(k=>PS[k].k=k);
function persona(d){if(window.WR_ONIZLEME&&window.WR_KISI)return PS[WR_KISI];   /* yalnızca önizleme */
  const sh=(a,b)=>{let s=0;for(let x=a;x!==b;x=(x+1)%24)s+=d.hrs[x];return d.ht?s/d.ht:0};
  if(d.min<120)return PS.isinma;
  if(sh(22,5)>=.33)return PS.gece;
  if(sh(5,10)>=.35)return PS.sabah;
  if(d.q&&d.q.n>=300)return PS.soru;
  if(d.avg>=50)return PS.derin;
  if(d.act>=6)return PS.istikrar;
  if(d.min&&d.wkend/d.min>=.5)return PS.hsonu;
  if(d.sess>=8&&d.avg<35)return PS.sprint;
  return d.act>=4?PS.istikrar:PS.derin}

/* ---------- yeni hafta önerileri: en fazla üç, en faydalı olandan başlar ---------- */
function oneriler(d){const o=[];
  if(d.rpz.length){let n='';try{n=tname(d.rpz[d.rpz.length-1])}catch(e){}if(n&&n!=='?')o.push([n+' konusuna geri dön','Tekrarda zorlandığını işaretledin. Kısa bir özet ve 10 soru yeter.'])}
  if(d.bos.length&&d.rank.length)o.push([d.bos[0].n+' için bir oturum ayır',d.bos.length>1?'Bu hafta '+d.bos.length+' derse sıra gelmedi. Birinden başla.':'Bu hafta sıra gelmeyen tek ders bu.']);
  if(d.peak&&d.ht>=60)o.push(['Zor konuları '+String(d.peak.a).padStart(2,'0')+'.00 civarına koy','En çok o saatlerde çalışıyorsun.']);
  try{const w=typeof window.flashWrong==='function'?flashWrong():0;if(w)o.push(['Kartlıkta '+w+' kart seni bekliyor','Yanlış yaptıkların, bir tur daha dön.'])}catch(e){}
  if(d.q&&d.q.n&&d.q.n<100)o.push(['Günde 20 soru çöz','Haftada 140 eder. Bu hafta '+d.q.n+' soru çözdün.']);
  if(d.act<5)o.push(['Haftada 5 gün masada ol',d.act?d.act+' gün çalıştın. Kısa da olsa her gün oturmak seriyi korur.':'20 dakikayla başla, gerisi gelir.']);
  if(!d.rank.length)o.push(['İlk oturumun için bir ders seç','Sayacı başlat, 25 dakika yeter.']);
  if(o.length<2)o.push(['Bu tempoyu koru','Haftalık planını yaparsan daha da kolaylaşır.']);
  return o.slice(0,3)}
/* ====================================================================
   KIZIL PANDA — logodaki pandanın önden görünüşü. Ölçü: göz çizgisi y=0, gözler x=±78, kafa yaklaşık 470 birim
   ==================================================================== */
const RG={gece:'#2d0146',murdum:'#4a0b41',turuncu:'#e86a35',koyuT:'#c9501f',krem:'#f9efe3',kayisi:'#ffb784',lila:'#c5b1ec',mor:'#7a5cc0',gul:'#e58a86',goz:'#3b1508'};
const YL=s=>new Path2D(s);
const PD={
  kafa:'M0-189C36-189 66-178 92-150C122-124 148-101 170-77C188-58 210-43 233-29C243-22 240-13 230-11C223-9 215-8 209-5C220 6 225 20 223 36C221 60 206 88 178 104C130 130 62 138 0 138C-62 138-130 130-178 104C-206 88-221 60-223 36C-225 20-220 6-209-5C-215-8-223-9-230-11C-240-13-243-22-233-29C-210-43-188-58-170-77C-148-101-122-124-92-150C-66-178-36-189 0-189Z',
  kulak:'M58-168C54-179 60-185 69-189C84-201 92-205 101-209C128-221 150-229 171-229C194-229 208-219 213-204C220-191 223-181 222-168C220-136 212-98 190-52L150-60L90-130Z',
  kulakIc:'M90-142C104-170 130-190 154-190C176-191 189-184 189-171C193-148 189-112 165-70L130-96Z',
  yanak:'M109-21C152-25 197-1 207 32C214 54 209 76 193 80C172 84 149 76 131 66C145 44 143 8 109-21Z',
  kas:'M95-49C89-50 88-58 90-66C86-90 66-106 56-104C44-104 38-94 42-84C45-74 54-70 66-71C78-70 86-62 90-54C91-51 93-49 95-49Z',
  burunluk:'M0 1C38 1 66 28 72 58C75 88 44 104 0 104C-44 104-75 88-72 58C-66 28-38 1 0 1Z',
  burun:'M-18 24C-12 20 12 20 18 24C22 28 19 35 12 40C5 46-5 46-12 40C-19 35-22 28-18 24Z',
  agiz:'M0 44V55M0 55C-3 67-20 69-26 59M0 55C3 67 20 69 26 59',
  govde:'M0 96C96 96 158 150 176 250C184 300 186 360 186 420H-186C-186 360-184 300-176 250C-158 150-96 96 0 96Z',
  gogus:'M0 120C52 120 88 170 98 250C104 300 106 360 106 420H-106C-106 360-104 300-98 250C-88 170-52 120 0 120Z',
  pati:'M-36-6C-36-28-20-36 0-36C20-36 36-28 36-6V14C36 34 22 42 0 42C-22 42-36 34-36 14Z'};
const pandaP={};const pY=k=>pandaP[k]||(pandaP[k]=YL(PD[k]));
const cizg=(g,p,r,w)=>{g.strokeStyle=r;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.stroke(typeof p==='string'?YL(p):p)},dol=(g,p,r)=>{g.fillStyle=r;g.fill(typeof p==='string'?YL(p):p)},yuv=(g,x,y,k,r)=>{g.fillStyle=r;g.beginPath();g.arc(x,y,k,0,7);g.fill()};
/* parçalar: her biri ayrı bir doku olur, sahnede ayrı ayrı kımıldar */
const PARCA={
  kulak:{k:[40,-240,190,200],c(g){dol(g,pY('kulak'),RG.krem);dol(g,pY('kulakIc'),RG.murdum)}},
  kafa:{k:[-250,-200,500,350],c(g){dol(g,pY('kafa'),RG.turuncu);for(const s of[1,-1]){g.save();g.scale(s,1);dol(g,pY('yanak'),RG.krem);dol(g,pY('kas'),RG.krem);g.restore()}dol(g,pY('burunluk'),RG.krem);dol(g,pY('burun'),RG.murdum);cizg(g,pY('agiz'),RG.murdum,5)}},
  goz:{k:[-36,-36,72,72],c(g){yuv(g,0,0,30.5,RG.goz);yuv(g,12,-12,8.2,'#fff')}},
  kapali:{k:[-40,-30,80,60],c(g){cizg(g,'M-27-3C-18 13 18 13 27-3',RG.goz,8)}},
  govde:{k:[-200,90,400,330],c(g){dol(g,pY('govde'),RG.koyuT);dol(g,pY('gogus'),RG.murdum)}},
  pati:{k:[-40,-40,80,86],c(g){dol(g,pY('pati'),RG.murdum);cizg(g,'M-12 20V34M12 20V34','#2d0146',5)}},
  atki:{k:[-190,84,380,230],c(g){dol(g,'M62 150C96 150 112 160 116 182L128 290C128 302 118 306 108 304L60 298C50 296 46 290 48 280L52 190Z',RG.mor);g.save();g.clip(YL('M62 150C96 150 112 160 116 182L128 290C128 302 118 306 108 304L60 298C50 296 46 290 48 280L52 190Z'));cizg(g,'M40 252L140 262',RG.krem,14);cizg(g,'M40 278L140 288',RG.krem,8);g.restore();
      const p=YL('M-172 98C-110 140 110 140 172 98C188 116 186 152 168 166C96 204-96 204-168 166C-186 152-188 116-172 98Z');dol(g,p,RG.mor);g.save();g.clip(p);for(const x of[-118,-40,40,118])cizg(g,'M'+x+' 90C'+(x*1.06)+' 130 '+(x*1.06)+' 160 '+(x*.98)+' 210',RG.lila,20);g.restore()}}};
/* kişilik aksesuarları: [arka katman, ön katman, kapalı göz mü] */
const AKS={
  gece:{on(g){dol(g,'M-96-152C-92-226-34-286 44-288C116-288 170-250 186-196C158-226 122-238 92-228C104-204 104-176 98-152C52-190-52-190-96-152Z',RG.mor);dol(g,'M-60-206C-52-222-42-236-28-248L-8-226C-22-214-32-200-38-186ZM22-262C38-268 52-270 68-268L70-238C56-240 46-238 34-232Z',RG.lila);cizg(g,'M-98-150C-52-184 52-184 98-150',RG.krem,40);yuv(g,196,-178,26,RG.kayisi)}},
  sabah:{on(g){dol(g,'M44-244C70-252 88-258 104-272C104-244 90-222 60-212Z','#d98a3a');dol(g,'M-46-236C-46-270-18-286 6-282C44-278 66-250 62-222C58-196 30-182 2-184C-28-186-46-206-46-236Z','#ffc27a');dol(g,'M10-248C34-246 50-232 50-214C36-200 12-200 0-212C-4-226 0-240 10-248Z','#f0a04c');dol(g,'M-44-250L-72-240L-45-230Z',RG.turuncu);yuv(g,-22,-252,6.5,RG.goz);cizg(g,'M-6-186V-176M14-186V-176',RG.turuncu,6)}},
  soru:{on(g){dol(g,'M-62-196C-92-226-112-268-116-318C-80-296-54-262-46-214Z',RG.kayisi);cizg(g,'M-104-300C-92-262-74-230-52-200',RG.turuncu,5);dol(g,'M-96-164C-96-232-40-268 18-264C66-260 98-222 110-176Z',RG.mor);cizg(g,'M-92-180C-40-208 50-212 104-186','#4c3590',20);dol(g,'M-140-176C-84-196 72-214 186-190C152-160 78-140 0-142C-60-142-116-152-140-176Z','#5f45a6')}},
  derin:{kapali:1,on(g){cizg(g,'M-214-14C-226-130-128-216 0-216C128-216 226-130 214-14','#3a1d6e',30);cizg(g,'M-150-164C-110-200-56-216 0-216C56-216 110-200 150-164',RG.mor,30);for(const s of[1,-1]){g.save();g.scale(s,1);dol(g,'M188-50C188-62 196-68 208-68C240-68 254-44 254 4C254 52 240 76 208 76C196 76 188 70 188 58Z',RG.mor);dol(g,'M176-46C176-56 182-60 190-60C200-60 204-54 204-44V52C204 62 200 68 190 68C182 68 176 64 176 54Z',RG.krem);g.restore()}}},
  istikrar:{on(g){dol(g,'M-86-168L-104-264L-48-224L0-290L48-224L104-264L86-168C44-188-44-188-86-168Z','#ffc56e');cizg(g,'M-82-178C-42-198 42-198 82-178','#e8983c',16);for(const[x,y]of[[-104,-266],[0,-292],[104,-266]])yuv(g,x,y,12,RG.krem);yuv(g,0,-226,11,RG.murdum);yuv(g,-52,-214,8,RG.turuncu);yuv(g,52,-214,8,RG.turuncu)}},
  hsonu:{on(g){dol(g,'M176-104C216-136 252-140 290-128C268-116 262-104 268-88C240-96 214-92 186-80Z',RG.krem);dol(g,'M178-92C214-92 246-74 262-42C240-48 226-42 220-28C206-52 192-66 172-74Z','#e6d5c4');cizg(g,'M-176-92C-92-134 92-134 176-92',RG.krem,42);yuv(g,0,-123,15,RG.turuncu)}},
  sprint:{gozsuz:1,on(g){cizg(g,'M-206-24C-180-28-150-30-120-30M206-24C180-28 150-30 120-30','#3a1d6e',38);const p=YL('M0-72C76-72 134-70 138-30C142 16 120 46 74 48C40 48 28 24 0 24C-28 24-40 48-74 48C-120 46-142 16-138-30C-134-70-76-72 0-72Z'),z=g.createLinearGradient(-120,-70,110,60);z.addColorStop(0,'#ffcf9a');z.addColorStop(.45,'#e8708a');z.addColorStop(1,'#5b3fc0');g.fillStyle=z;g.fill(p);g.save();g.clip(p);g.globalAlpha=.42;dol(g,'M-104-90L-60-90L-108 70L-152 70ZM-40-90L-24-90L-72 70L-88 70Z','#fff');g.restore();g.globalAlpha=1;cizg(g,p,RG.krem,15)}},
  isinma:{on(g){dol(g,'M-108-148C-112-234-58-276 0-276C58-276 112-234 108-150C56-192-56-192-108-150Z',RG.mor);for(const x of[-62,-21,21,62])cizg(g,'M'+x+'-178C'+x*1.02+'-214 '+x*.72+'-248 '+x*.42+'-268',RG.lila,9);cizg(g,'M-104-150C-56-186 56-186 104-150',RG.krem,46);yuv(g,0,-284,32,RG.krem)}}};
/* düz tuvale tek seferde çizim (paylaşım kartı için) */
function pandaCiz(g,o={}){const a=AKS[o.aks]||{},t=o.kulak||0;if(o.govde){PARCA.govde.c(g)}for(const s of[1,-1]){g.save();g.scale(s,1);g.translate(130,-120);g.rotate(t);g.translate(-130,120);PARCA.kulak.c(g);g.restore()}PARCA.kafa.c(g);
  if(!a.gozsuz)for(const s of[1,-1]){g.save();g.translate(78*s,0);PARCA[o.kapali||a.kapali?'kapali':'goz'].c(g);g.restore()}if(o.atki||o.aks==='isinma')PARCA.atki.c(g);if(a.on)a.on(g)}
/* ====================================================================
   ÇİZİM — tek tuval, tek kamera. Dünya birimi = ekran pikseli, y aşağı doğru artar.
   Her sayfa dünyada bir durak; kamera, pandanın kuyruğunu izleyerek duraktan durağa gider.
   ==================================================================== */
const rk=c=>typeof c==='string'?(rk[c]||(rk[c]=hex(c))):c;
const KAM='uniform vec4 uC;uniform vec2 uR;uniform vec4 uA;uniform vec2 uO;vec2 dun(vec2 p){return vec2(uA.x*p.x+uA.z*p.y,uA.y*p.x+uA.w*p.y)+uO;}vec4 ekr(vec2 w){vec2 q=(w-uC.xy)*uC.z;float c=cos(uC.w),s=sin(uC.w);return vec4((q.x*c-q.y*s)/uR.x,-(q.x*s+q.y*c)/uR.y,0.,1.);}';
/* iki durağın renk alanı arasındaki dalgalı sınır; her durağın süsü kendi alanında kalır */
const ALAN='uniform vec4 uF;uniform vec4 uG;uniform vec2 uKe;float alan(vec2 w){vec2 q=w-uF.xy;float t=dot(q,uF.zw),y=dot(q,vec2(-uF.w,uF.z))*uG.x;return t+uG.y*(sin(y*6.1+uG.z)+.42*sin(y*14.7+uG.z*1.7));}float kes(vec2 w){float t=alan(w);return smoothstep(uKe.x-uG.w,uKe.x+uG.w,t)*smoothstep(uKe.y+uG.w,uKe.y-uG.w,t);}';
const GL_={
zemin:['attribute vec2 p;uniform vec4 uC;uniform vec2 uR;varying vec2 w;void main(){gl_Position=vec4(p,0.,1.);vec2 q=vec2(p.x*uR.x,-p.y*uR.y)/uC.z;float c=cos(uC.w),s=sin(uC.w);w=vec2(q.x*c+q.y*s,-q.x*s+q.y*c)+uC.xy;}',
 'precision highp float;varying vec2 w;'+ALAN+'uniform vec3 uS[4];void main(){float t=alan(w),e=uG.w;vec3 c=mix(uS[0],uS[1],smoothstep(.44-e,.44+e,t));c=mix(c,uS[2],smoothstep(.485-e,.485+e,t));c=mix(c,uS[3],smoothstep(.53-e,.53+e,t));gl_FragColor=vec4(c,1.);}'],
duz:['attribute vec2 p;'+KAM+'varying vec2 w;void main(){w=dun(p);gl_Position=ekr(w);}','precision highp float;varying vec2 w;'+ALAN+'uniform vec4 uK;void main(){float a=uK.a*kes(w);gl_FragColor=vec4(uK.rgb*a,a);}'],
/* daire ve çevresinde genişleyen halkalar */
disk:['attribute vec2 p;'+KAM+'varying vec2 w,v;uniform float uD;void main(){v=p*uD;w=dun(v);gl_Position=ekr(w);}','precision highp float;varying vec2 w,v;'+ALAN+'uniform vec4 uK,uH;uniform vec3 uH2;uniform float uD,uE;void main(){float d=length(v),a=uK.a*smoothstep(uH.x+uE,uH.x-uE,d);vec3 c=uK.rgb;if(uH.w>.001){float x=(d-uH.x)/uH.y-uH.z,f=abs(fract(x)-.5),e=uE/uH.y;float h=smoothstep(.25+e,.25-e,f)*smoothstep(uD,uH.x,d)*step(uH.x,d)*uH.w;c=mix(uH2,c,a/max(a+h*(1.-a),.0001));a=a+h*(1.-a);}a*=kes(w);gl_FragColor=vec4(c*a,a);}'],
doku:['attribute vec2 p;'+KAM+'uniform vec4 uU;varying vec2 w,u;void main(){u=uU.xy+p*uU.zw;w=dun(p);gl_Position=ekr(w);}','precision highp float;varying vec2 w,u;'+ALAN+'uniform sampler2D uX;uniform float uL;void main(){gl_FragColor=texture2D(uX,u)*uL*kes(w);}'],
/* kuyruk: dolgun ve tüylü. Halkalar uca doğru tutam tutam biner, kenarda küçük tüyler, bir yanı gölgede, ucu koyu.
   İnce çizildiği yerde (dt→0) ayrıntılar kaybolur, yalnızca halkalar kalır */
kuyruk:['attribute vec4 a,b;attribute vec3 c,d;uniform vec4 uC;uniform vec2 uR;uniform vec2 uO;uniform float uT;uniform vec4 uSa;uniform vec4 uB;varying vec4 q;varying vec3 r,k;varying vec2 m_;vec4 ekr(vec2 w){vec2 q=(w-uC.xy)*uC.z;float c=cos(uC.w),s=sin(uC.w);return vec4((q.x*c-q.y*s)/uR.x,-(q.x*s+q.y*c)/uR.y,0.,1.);}void main(){float g=1.+uB.w/b.w;vec2 n=a.zw/b.w;float e=uSa.z>0.?pow(clamp((b.y-uSa.y)/uSa.z,0.,1.),1.6):1.;vec2 P=a.xy+uO+a.zw*b.x*g+n*uSa.x*e*sin(b.y*uSa.w-uT*1.7);q=vec4(b.x*g,b.yzw);r=c;k=d;m_=n;gl_Position=ekr(P);}',
 'precision highp float;varying vec4 q;varying vec3 r,k;varying vec2 m_;uniform vec4 uB;uniform vec3 uBa;uniform float uZ;float uc(float x){return abs(fract(x)-.5)*2.;}void main(){float v=q.x,e=abs(v),h=q.w,x=uBa.z>1.3&&uBa.z<1.5?q.y/h:q.z*1.28,o=v>0.?0.:.41,dt=smoothstep(12.,44.,h*uZ);float t=fract(x*1.05+o),tu=t*t*(1.-smoothstep(.78,1.,t));float fx=x*5.3+o*3.,f1=fract(fx),fu=f1*(1.-smoothstep(.66,1.,f1))*1.45*(.40+.75*fract(sin(floor(fx)*12.9898+o*7.)*43758.5453));float w=.885+dt*(.080*tu+.095*fu-.030)+.024*sin(x*.83+o*7.),R=h*uBa.z,ds=uBa.x-q.y,d0=uBa.y>0.?1e5:(q.y+uBa.y)*uBa.z/1.15;ds=min(ds,d0);if(ds<0.)discard;if(ds<R){float m=1.-ds/R;w*=sqrt(max(0.,1.-m*m));}float aa=1.15/(h*uZ),a=smoothstep(w+aa,w-aa,e);float z=.62*uc(v*2.45+.18)+.38*uc(v*5.2+.55),b=q.z-.25*(1.-v*v)-dt*.24*z,tr=abs(fract(b*.5)*2.-1.),ab=.75/(h*uZ)*sqrt(.62+2.2*dt);vec3 c=mix(k,r,smoothstep(.43-ab,.43+ab,tr));float uz=(uBa.x-q.y)/h;if(uBa.z>1.5)c=mix(k,c,smoothstep(1.02-aa*1.6,1.02+aa*1.6,uz+.30*(1.-v*v)-dt*.34*(1.-z)));vec2 n=normalize(m_);float li=v*dot(n,vec2(-.47,-.88)),g=smoothstep(-.26-aa,-.26+aa,li+dt*(.06*sin(x*2.7)+.13*(uc(x*5.3+.3)-.5)));c*=mix(vec3(.84,.79,.88),vec3(1.),g);if(uB.w>0.){float p=smoothstep(w+uB.w/h+aa,w+uB.w/h-aa,e);c=mix(uB.rgb,c,a);a=max(a,p);}gl_FragColor=vec4(c*a,a);}'],
kar:['attribute vec4 a;uniform vec2 uR,uOf,uV;uniform float uPx,uT;varying float s_;varying vec2 d_;varying float o_;void main(){float d=mix(.35,1.25,a.z);vec2 m=vec2(60.),B=2.*uR+2.*m,s=fract(a.xy+uOf*d/B+vec2(.02*sin(uT*(.35+a.w*.5)+a.w*40.),0.));vec2 P=(s*B-m-uR)/uR,v=uV*d;float L=length(v)*.016;d_=L>.4?normalize(v):vec2(1.,0.);float r=1.6+4.4*a.z*a.z;gl_PointSize=uPx*(r+L);s_=r/(r+L);o_=(.45+.55*a.z)/(1.+L*.06);gl_Position=vec4(P.x,-P.y,0.,1.);}',
 'precision mediump float;uniform vec4 uK;varying float s_,o_;varying vec2 d_;void main(){vec2 q=(gl_PointCoord-.5)*2.;vec2 r=vec2(dot(q,d_),dot(q,vec2(-d_.y,d_.x))/max(s_,.05));float a=uK.a*o_*smoothstep(1.,.72,length(r));gl_FragColor=vec4(uK.rgb*a,a);}'],
/* optik form: x,y, durum (0 doğru, 1 yanlış, 2 boş), sıra */
optik:['attribute vec4 a;'+KAM+'uniform float uPx,uB,uI;varying vec2 w;varying float h,g;void main(){w=dun(a.xy);gl_Position=ekr(w);h=a.z;g=clamp((uI-a.w)*9.,0.,1.);gl_PointSize=uB*uC.z*uPx;}','precision highp float;varying vec2 w;varying float h,g;'+ALAN+'uniform vec3 uK,uK2;uniform float uB;void main(){float d=length(gl_PointCoord-.5)*uB,R=uB*.5-.6,ic=R*.82;float cz=smoothstep(R,R-.9,d)*smoothstep(ic-.9,ic,d),b=g*g*(3.-2.*g),dl=smoothstep(R*b+.4,R*b-.6,d)*step(.02,b);float a;vec3 c=uK;if(h<.5)a=max(cz*.55,dl);else if(h<1.5){a=max(cz*.55,dl);c=mix(uK,uK2,dl);}else a=cz*.55;a*=kes(w);gl_FragColor=vec4(c*a,a);}'],
kure:['attribute vec4 a;'+KAM+'uniform mat3 uM;uniform float uPx,uB;varying vec2 w;varying float g,o;void main(){vec3 q=uM*a.xyz;w=dun(q.xy*vec2(1.,-1.));gl_Position=ekr(w);g=a.w;o=smoothstep(-.05,.35,q.z);gl_PointSize=uPx*uB*uC.z*(a.w>.5?1.25*a.w:1.)*(.72+.28*q.z);}','precision highp float;varying vec2 w;varying float g,o;'+ALAN+'uniform vec3 uK,uK2;void main(){float a=smoothstep(1.,.75,length(gl_PointCoord-.5)*2.)*o*kes(w);gl_FragColor=vec4(mix(uK,uK2,step(.5,g))*a,a);}']};

/* ---------- 2 boyutlu dönüşüm: [a,b,c,d,e,f] ---------- */
const mK=(m,n)=>[m[0]*n[0]+m[2]*n[1],m[1]*n[0]+m[3]*n[1],m[0]*n[2]+m[2]*n[3],m[1]*n[2]+m[3]*n[3],m[0]*n[4]+m[2]*n[5]+m[4],m[1]*n[4]+m[3]*n[5]+m[5]];
const mT=(x,y)=>[1,0,0,1,x,y],mS=(x,y=x)=>[x,0,0,y,0,0],mR=a=>[Math.cos(a),Math.sin(a),-Math.sin(a),Math.cos(a),0,0],mC=(...L)=>L.reduce(mK);

/* ---------- yol: noktalardan geçen yumuşak eğri. Düğüm = [x,y,yarı kalınlık,renk1,renk2] ---------- */
function Yol(){const N=[],im={};const ek=(x,y,w,c,d)=>{const l=N[N.length-1];if(l&&Math.hypot(l[0]-x,l[1]-y)<.4)return;N.push([x,y,w,c,d])};
  const o={N,im,isaret(k){im[k]=Math.max(0,N.length-1);return o},
    /* Catmull-Rom (merkezcil) */
    S(P){if(N.length){const l=N[N.length-1];P=[[l[0],l[1],l[2]],...P]}else if(P.length===1){ek(...P[0]);return o}const n=P.length;for(let i=0;i<n-1;i++){if(P[i][3])im[P[i][3]]=Math.max(0,N.length-1);const p0=P[Math.max(0,i-1)],p1=P[i],p2=P[i+1],p3=P[Math.min(n-1,i+2)],q=(a,b)=>Math.max(.001,Math.pow(Math.hypot(a[0]-b[0],a[1]-b[1]),.5)),t1=q(p0,p1),t2=q(p1,p2),t3=q(p2,p3),m=j=>{const a=i?(p1[j]-p0[j])/t1-(p2[j]-p0[j])/(t1+t2)+(p2[j]-p1[j])/t2:(p2[j]-p1[j])/t2,b=i<n-2?(p2[j]-p1[j])/t2-(p3[j]-p1[j])/(t2+t3)+(p3[j]-p2[j])/t3:(p2[j]-p1[j])/t2;return[a*t2,b*t2]},X=m(0),Y=m(1),k=Math.max(6,Math.ceil(Math.hypot(p2[0]-p1[0],p2[1]-p1[1])/6));
        for(let s=i||N.length?1:0;s<=k;s++){const t=s/k,a=t*t,b=a*t,h0=2*b-3*a+1,h1=b-2*a+t,h2=-2*b+3*a,h3=b-a;ek(h0*p1[0]+h1*X[0]+h2*p2[0]+h3*X[1],h0*p1[1]+h1*Y[0]+h2*p2[1]+h3*Y[1],mix(p1[2],p2[2],t*t*(3-2*t)))}}return o},
    L(x,y,w){const l=N[N.length-1],n=Math.max(1,Math.ceil(Math.hypot(x-l[0],y-l[1])/14));for(let i=1;i<=n;i++)ek(mix(l[0],x,i/n),mix(l[1],y,i/n),mix(l[2],w==null?l[2]:w,i/n));return o},
    C(a,b,c,e,x,y,w){const l=N[N.length-1],L=Math.hypot(a-l[0],b-l[1])+Math.hypot(c-a,e-b)+Math.hypot(x-c,y-e),n=Math.max(8,Math.ceil(L/6)),x0=l[0],y0=l[1],w0=l[2];for(let i=1;i<=n;i++){const t=i/n,q=1-t;ek(q*q*q*x0+3*q*q*t*a+3*q*t*t*c+t*t*t*x,q*q*q*y0+3*q*q*t*b+3*q*t*t*e+t*t*t*y,mix(w0,w==null?w0:w,t*t*(3-2*t)))}return o},
    /* bir gövdeye dolanan yol. r(y): o yükseklikte yarı en; y0'dan y1'e n yarım tur; çift turlar önde. Dönüş noktaları im['h1'],im['h2']… */
    sar(cx,r,y0,y1,n,w0,w1,ilk){const P=[];let y=y0;const top=Array.from({length:n},(_,k)=>r(mix(y0,y1,(k+.5)/n))+1).reduce((a,b)=>a+b,0);for(let k=0;k<n;k++){const s=k%2?-1:1,w=mix(w0,w1,k/n),R=r(y),dy=(y1-y0)*(r(mix(y0,y1,(k+.5)/n))+1)/top,e=k%2?-.05:.13;if(k||!ilk)P.push([cx-s*R*.80,y+R*e*.45,w]);P.push([cx,y+R*e,w],[cx+s*R*.80,y+R*e*.45+dy*.10,w]);const y2=y+dy,Rt=r(y+dy*.5);P.push([cx+s*(Rt+w*.55),y+dy*.5,w,'h'+(k+1)]);y=y2}return P},
    /* yay: açı saat yönünde artar, 0 = sağ. w sayı ya da işlev (açı) → [w,c1,c2] */
    A(cx,cy,r,a0,a1,w){const n=Math.max(8,Math.ceil(Math.abs(a1-a0)*r/5));for(let i=0;i<=n;i++){const a=mix(a0,a1,i/n),q=typeof w==='function'?w(a):[w];ek(cx+r*Math.cos(a),cy+r*Math.sin(a),q[0],q[1],q[2])}return o}};return o}
/* düğümlerden şerit: her köşe x,y,nx,ny | v,s,bant,w | renk1 | renk2 */
function serit(N,c1,c2,bant,s0=0,f0=0){const n=N.length,o=new F32(n*28);let s=s0,f=f0;const S=new F32(n);
  for(let i=0;i<n;i++){const p=N[i],a=N[Math.max(0,i-1)],b=N[Math.min(n-1,i+1)];if(i){const ds=Math.hypot(p[0]-a[0],p[1]-a[1]);s+=ds;f+=ds/(bant||1.28*(p[2]+a[2])*.5+1)}S[i]=s;
    let x1=p[0]-a[0],y1=p[1]-a[1],x2=b[0]-p[0],y2=b[1]-p[1];const l1=Math.hypot(x1,y1)||1,l2=Math.hypot(x2,y2)||1;x1/=l1;y1/=l1;x2/=l2;y2/=l2;let nx=-(y1+y2),ny=x1+x2;const l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;const k=p[2]/Math.max(.55,Math.abs(nx*-y1+ny*x1)||1);
    const A=rk(p[3]||c1),B=rk(p[4]||c2);for(const v of[-1,1]){const j=i*28+(v>0?14:0);o[j]=p[0];o[j+1]=p[1];o[j+2]=nx*k;o[j+3]=ny*k;o[j+4]=v;o[j+5]=s;o[j+6]=f;o[j+7]=p[2];o.set(A,j+8);o.set(B,j+11)}}
  return{o,S,n,s,f}}
/* basit çokgen → üçgenler (kulak kesme) */
function ucgen(P){const I=P.map((_,i)=>i),o=[],al=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);let y=0;P.forEach((p,i)=>{const q=P[(i+1)%P.length];y+=p[0]*q[1]-q[0]*p[1]});if(y<0)I.reverse();let g=0;
  while(I.length>2&&g++<900){let ok=0;for(let i=0;i<I.length;i++){const a=P[I[(i+I.length-1)%I.length]],b=P[I[i]],c=P[I[(i+1)%I.length]];if(al(a,b,c)<=1e-6)continue;let ic=0;for(const j of I){const p=P[j];if(p===a||p===b||p===c)continue;if(al(a,b,p)>=0&&al(b,c,p)>=0&&al(c,a,p)>=0){ic=1;break}}if(ic)continue;o.push(...a.slice(0,2),...b.slice(0,2),...c.slice(0,2));I.splice(i,1);ok=1;break}if(!ok)break}return new F32(o)}

function sahneKur(cv){
  const gl=cv.getContext('webgl',{alpha:false,antialias:true,stencil:false,depth:false,powerPreference:'high-performance',preserveDrawingBuffer:!!window.WR_TEST});if(!gl)return null;
  const pr={};let ok=true;for(const k in GL_){const p=gl.createProgram();[gl.VERTEX_SHADER,gl.FRAGMENT_SHADER].forEach((t,i)=>{const s=gl.createShader(t);gl.shaderSource(s,GL_[k][i]);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS)&&!gl.isContextLost()){ok=false;console.warn('Özet çizimi',k,gl.getShaderInfoLog(s))}gl.attachShader(p,s)});
    gl.linkProgram(p);const u={},a={};if(gl.getProgramParameter(p,gl.LINK_STATUS)){for(let i=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(p,i).name;u[n.replace('[0]','')]=gl.getUniformLocation(p,n)}for(let i=gl.getProgramParameter(p,gl.ACTIVE_ATTRIBUTES);i--;){const n=gl.getActiveAttrib(p,i).name;a[n]=gl.getAttribLocation(p,n)}}else ok=false;pr[k]={p,u,a}}
  if(!ok)return null;
  const buf=(d,dyn)=>{const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,d,dyn?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);return b};
  const r=rast(7),K=new F32(260*4);for(let i=0;i<260;i++)K.set([r(),r(),Math.pow(r(),1.6),r()],i*4);
  const kare=buf(new F32([0,0,1,0,0,1,1,1])),tam=buf(new F32([-1,-1,1,-1,-1,1,1,1])),kar=buf(K);
  gl.disable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  /* 2 boyutlu tuvalde çizilen parça → doku */
  const doku=(w,h,k,f)=>{const c=document.createElement('canvas'),q=Math.min(k,2000/w,2000/h);c.width=Math.max(1,Math.ceil(w*q));c.height=Math.max(1,Math.ceil(h*q));const g=c.getContext('2d');g.setTransform(c.width/w,0,0,c.height/h,0,0);f(g);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);
    [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(a=>gl.texParameteri(gl.TEXTURE_2D,...a));return{t,w,h}};
  return{gl,pr,buf,kare,tam,kar,doku}}

/* ---------- uçuş küresi: karalar eşit aralıklı noktalar, rotalar sıcak renkte. x,y,z, 0/1 ---------- */
const KARA='AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAB8AAAAAAAAAAAAAAAAAAPz///8DAAAAAGAAAAAAAAAACP77//8A4AMAAMAAAAAAAAAAl/3w//8AAAAAAaAfgAEAAADAAfcA/v8AAABAAP9/BgEAAAfAf/cP/H8AAAwg+P////8A/v//////////PwAfKAAAAAAA+P//////////H8ABAAAAAAAAwP///+84+IAD+P//////////wP///wcOcAAAfP7///////8fgAf+/wd+AAAAfP7//////wEBAAH4/x/+AABAOP//////f8ABAADw/3//AQDw/P///////8EAAADg////AwDA/////////wMAAADA//8/BwCA/////////wAAAADA////AACA///v////fwAAAADA//8PAACg34fn////PwMAAADA//8PAADw6f/v////DwEAAACA//8DAADwQP/v////BAEAAACA//8DAABgD/j/////zAAAAAAA//8BAADgH8D/////cAAAAAAA/v8AAADwf///////AQAAAAAA/IMAAAD4////////AQAAAAAA8IEAAAD8///P////AAAAAAAA4AEAAAD8/79/+P9/AQAAAAAAwBEDAAD+/3//8OcfAAAAAAAAwBsIAAD+/39/4OMHAAAAAAAAAB8AAAD+//8e4MEHAQAAAAAAAHAAAAD+//8HwIAPAQAAAAAAAGAcAAD8//8LwIAGAgAAAAAAAMD/AAD4//8PgIEABgAAAAAAAAD+AwD4//8PAABBAAAAAAAAAAD+DwAA8P8HAMBhAAAAAAAAAAD/DwAA8P8DAIBzAAAAAAAAAAD/PwAA8P8BAABzIQAAAAAAAAD//wEA8P8AAAAi4QMAAAAAAAD//wMA4P8AAAAEgAcAAAAAAAD//wMA4P8AAAAAAA0AAAAAAAD+/wEA4P8AAAAAAAAAAAAAAAD+/wEA4P8IAAAAcAIAAAAAAAD8/wEA8P8MAAAAfgMAAAAAAADw/wAA4H8MAAAA/gcAAAAAAADw/wAA4D8GAADA/w8AAAAAAADwPwAAwD8GAADg/x8AAAAAAADwHwAAwB8AAADg/x8AAAAAAAD4DwAAwB8AAADA/z8AAAAAAAD4DwAAgA8AAADA/x8AAAAAAAD4BwAAgAcAAADAwx8AAAAAAAD4AQAAAAAAAAAAAA8AAAAAAAD8AAAAAAAAAAAAAAZAAAAAAAB8AAAAAAAAAAAAAAQgAAAAAAA8AAAAAAAAAAAAAAAQAAAAAAAcAAAAAAAAAAAAAAAIAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAcAAAAAAAAAAAAAAAAAAAAAAAYAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABgAAAAAABwAAAycAAAAAAAAAAgAAAAACD/j////z8AAAAAAAB8AADg////7/////8PAACAgf//AAD8//////////8PAOD///8fAOD///////////8DgP7///8BMPz///////////8DAPj/////OP////////////8BAPj///////////////////8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA'; /* 144×72 bit (Natural Earth) */
let karaV=null;const kara=(la,lo)=>{if(!karaV)karaV=Uint8Array.from(atob(KARA),c=>c.charCodeAt(0));const x=((Math.floor((lo+180)/2.5)%144)+144)%144,y=clamp(Math.floor((90-la)/2.5),0,71),i=y*144+x;return karaV[i>>3]>>(i&7)&1};
const yer=(la,lo)=>{const a=la*Math.PI/180,b=lo*Math.PI/180;return[Math.cos(a)*Math.sin(b),Math.sin(a),Math.cos(a)*Math.cos(b)]};
function kure(Y){const o=[];for(let i=0;i<15000;i++){const y=1-2*(i+.5)/15000,q=i*2.399963,s=Math.sqrt(1-y*y),x=s*Math.cos(q),z=s*Math.sin(q);if(kara(Math.asin(y)*180/Math.PI,Math.atan2(x,z)*180/Math.PI))o.push(x,y,z,0)}
  Y.slice(0,6).forEach(({a,b})=>{const w=Math.acos(clamp(a[0]*b[0]+a[1]*b[1]+a[2]*b[2],-1,1))||.001,n=Math.max(40,Math.round(w*230));for(let i=0;i<=n;i++){const t=i/n,s0=Math.sin((1-t)*w)/Math.sin(w),s1=Math.sin(t*w)/Math.sin(w),k=1.015+Math.sin(t*Math.PI)*Math.min(.34,w*.32),e=i===0||i===n;o.push(...[0,1,2].map(j=>k*(a[j]*s0+b[j]*s1)),e?3:1)}});return new F32(o)}

/* ====================================================================
   GÖRÜNÜM — bütün ölçüler --u birimine bağlı: telefon, tablet ve bilgisayarda oran aynı kalır
   ==================================================================== */
const CSS=`
.wr{--sat:env(safe-area-inset-top,0px);--sab:env(safe-area-inset-bottom,0px);--u:1;--pad:24px;--ust:74px;--dip:28px;--uc:#f9efe3;--ut:#2d0146;position:fixed;inset:0;z-index:99990;background:#2d0146;color:#f9efe3;font-family:var(--f-ui,system-ui,sans-serif);overflow:hidden;overflow:clip;touch-action:none;-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;line-height:1.3;text-align:left;outline:0}
.wr.wr-a{--uc:#2d0146;--ut:#f9efe3}
.wr *{box-sizing:border-box}
.wr>canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.wr button{font:inherit;color:inherit;border:0;background:none;cursor:pointer;margin:0;-webkit-tap-highlight-color:transparent}
.wr button:focus-visible{outline:3px solid var(--uc);outline-offset:3px}
.wr-olcu{position:absolute;width:0;height:var(--sab);visibility:hidden}
/* sayfalar dünyaya bağlıdır: yerlerini kamera (JS) belirler */
.wr-pg{position:absolute;inset:0;visibility:hidden;will-change:transform;pointer-events:none}
.wr-pg.wr-on{visibility:visible}
.wr-pg.wr-on button{pointer-events:auto}
.wr-bl{position:absolute;left:var(--pad);top:var(--ust)}
.wr-bl.wr-us{right:var(--pad)}
.wr-dp{position:absolute;left:var(--pad);right:var(--pad);bottom:var(--dip)}
.wr-ko{color:#2d0146}
.wr-sl{overflow:hidden;padding:calc(var(--u)*9px) calc(var(--u)*8px) calc(var(--u)*7px);margin:calc(var(--u)*-9px) calc(var(--u)*-8px) calc(var(--u)*-7px)}
.wr-sl>.wr-si{will-change:transform}
.wr h2{margin:0;font:750 calc(var(--u)*27px)/1.12 var(--f-dsp,inherit);letter-spacing:-.022em;text-wrap:balance}
.wr .wr-dv{display:block;width:max-content;font:800 100px/.92 var(--f-dsp,inherit);letter-spacing:-.052em;white-space:nowrap;margin-left:-.03em}
.wr .wr-dv small{font-size:.36em;letter-spacing:-.03em;margin-left:.2em}
.wr h2+*,.wr-sl+.wr-sl .wr-dv{margin-top:0}
.wr-bl .wr-sl+.wr-sl{margin-top:calc(var(--u)*-3px)}
.wr p{margin:0;font:600 max(14px,calc(var(--u)*16.5px))/1.38 var(--f-ui,inherit);max-width:30em;text-wrap:pretty}
.wr p b{font-weight:750}
.wr p.wr-by{font:700 max(16px,calc(var(--u)*21px))/1.25 var(--f-dsp,inherit);letter-spacing:-.015em;max-width:24em}
.wr-dp .wr-sl+.wr-sl{margin-top:calc(var(--u)*-6px)}
.wr .wr-tr{display:block;font:800 calc(var(--u)*30px)/1.1 var(--f-dsp,inherit);letter-spacing:-.03em;margin-bottom:calc(var(--u)*3px)}
.wr-gor{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
.wr.wr-d .wr-gor{position:absolute;inset:auto;left:var(--pad);top:40%;width:auto;height:auto;clip-path:none;font:800 calc(var(--u)*44px)/1 var(--f-dsp,inherit)}
.wr.wr-d{--uc:#f9efe3;--ut:#2d0146}
.wr.wr-d .wr-pg{background:#2d0146;color:#f9efe3!important}
.wr.wr-d :is(.wr-ko,.wr-kat){color:#f9efe3!important}
.wr.wr-d .wr-brm{display:none}
/* üst çubuk */
.wr-bar{position:absolute;top:calc(var(--sat) + 10px);left:max(14px,calc(50% - 380px));right:max(14px,calc(50% - 380px));display:flex;gap:4px;z-index:9;pointer-events:none}
.wr-bar i{flex:1;height:3px;border-radius:3px;overflow:hidden;position:relative}
.wr-bar i::before{content:"";position:absolute;inset:0;background:var(--uc);opacity:.26;transition:background .6s}
.wr-bar b{position:relative;display:block;height:100%;background:var(--uc);border-radius:3px;transform:scaleX(0);transform-origin:0 50%;transition:background .6s}
.wr-top{position:absolute;top:calc(var(--sat) + 20px);left:var(--pad);right:calc(var(--pad) - 11px);height:44px;z-index:9;display:flex;align-items:center;pointer-events:none;color:var(--uc);transition:color .6s,opacity .25s}
.wr-top span{flex:1;min-width:0;font:700 14px/1 var(--f-ui,inherit);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wr-top button{pointer-events:auto;width:44px;height:44px;flex:none;display:grid;place-items:center;border-radius:50%;padding:0}
.wr-top svg{width:22px;height:22px;display:block}
.wr-bar{transition:opacity .25s}
.wr.wr-t :is(.wr-bar,.wr-top,.wr-ok){opacity:0}
.wr-ses .wr-sd{transition:opacity .2s}.wr-ses[aria-pressed="false"] .wr-sd{opacity:0}.wr-ses .wr-sc{opacity:0;transition:opacity .2s}.wr-ses[aria-pressed="false"] .wr-sc{opacity:1}
.wr-ok{display:none;position:absolute;z-index:8;top:50%;width:48px;height:48px;margin-top:-24px;border-radius:50%;place-items:center;color:var(--uc);pointer-events:none;opacity:.55;transition:opacity .2s,color .6s}
.wr-ok svg{width:26px;height:26px}.wr-ok.wr-oki{right:6px}.wr-ok.wr-okg{left:6px;transform:scaleX(-1)}
@media (hover:hover) and (pointer:fine) and (min-width:900px){.wr-ok{display:grid}.wr-ok.wr-yok{opacity:0}}
/* toplam */
.wr-brm{position:absolute;font:750 calc(var(--u)*27px)/1.1 var(--f-dsp,inherit);letter-spacing:-.02em}
/* gün adları, kadran */
.wr-et{position:absolute;transform:translateX(-50%);text-align:center;font:700 max(13px,calc(var(--u)*13.5px))/1.2 var(--f-ui,inherit);white-space:nowrap}
.wr-et.wr-vur{font-weight:800}
.wr-et.wr-kd{transform:translate(-50%,-50%);opacity:.8}
.wr-hal{position:absolute;transform:translate(-50%,-52%);text-align:center}
.wr-hal b{display:block;font:800 80px/.95 var(--f-dsp,inherit);letter-spacing:-.055em}
.wr-hal .wr-sl+.wr-sl{margin-top:calc(var(--u)*-6px)}.wr-hal p{margin:0 auto}
/* ilk beş */
.wr-kat{position:absolute;left:var(--pad);right:var(--pad);top:0;display:flex;align-items:baseline;gap:.42em;font:800 40px/1 var(--f-dsp,inherit);transform:translateY(-50%);will-change:transform}
.wr-kat i{font-style:normal;opacity:.6;letter-spacing:-.04em;flex:none;width:.62em}
.wr-kat b{flex:1;min-width:0;letter-spacing:-.045em;white-space:nowrap;overflow:hidden;padding:.1em 0 .18em}
.wr-kat span{flex:none;font:750 max(15px,calc(var(--u)*17px))/1 var(--f-ui,inherit);white-space:nowrap}
/* konu etiketleri */
.wr-cip{position:absolute;display:flex;flex-wrap:wrap;gap:calc(var(--u)*9px) calc(var(--u)*8px)}
.wr-cip span{display:block;max-width:100%;padding:.5em .85em .56em;border-radius:2em;font:750 1em/1.15 var(--f-dsp,inherit);letter-spacing:-.02em;will-change:transform}
/* arkadaşlar */
.wr-yrs{position:absolute;transform:translateY(-100%);font:600 max(14px,calc(var(--u)*15.5px))/1.1 var(--f-ui,inherit);white-space:nowrap}
.wr-yrs b{font:750 1.24em/1 var(--f-dsp,inherit);letter-spacing:-.02em;margin-right:.3em}
.wr-yuz{position:absolute;border-radius:50%;overflow:hidden;background:#d9caf5;color:#2d0146;display:grid;place-items:center;font:800 18px/1 var(--f-dsp,inherit);box-shadow:0 0 0 calc(var(--u)*3px) #f9efe3;will-change:transform}
.wr-yuz.wr-ben{background:#2d0146;color:#f9efe3;box-shadow:0 0 0 calc(var(--u)*3px) #e86a35}
.wr-yuz img{width:100%;height:100%;object-fit:cover;display:block}
/* öneriler */
.wr-krtl{position:absolute;display:grid;gap:calc(var(--u)*10px)}
.wr-onr{position:relative;padding:calc(var(--u)*17px) calc(var(--u)*19px) calc(var(--u)*18px);border-radius:calc(var(--u)*20px);will-change:transform}
.wr-onr b{display:block;font:750 calc(var(--u)*var(--ku,1)*20px)/1.16 var(--f-dsp,inherit);letter-spacing:-.02em;text-wrap:balance}
.wr-onr p{margin-top:calc(var(--u)*5px);font-weight:550;font-size:max(13.5px,calc(var(--u)*var(--ku,1)*15.5px))}
.wr-pt{position:absolute;display:block;z-index:2;pointer-events:none}.wr-pt svg{display:block;width:100%;height:100%}
.wr.wr-y .wr-krtl{grid-template-columns:repeat(3,minmax(0,1fr));gap:calc(var(--u)*16px)}
.wr.wr-y .wr-onr{padding:calc(var(--u)*22px);min-height:calc(var(--u)*170px)}
/* son: kart */
.wr-son{position:absolute;inset:0}
.wr-krt{position:absolute;border-radius:calc(var(--u)*20px);overflow:hidden;background:#2d0146;box-shadow:0 calc(var(--u)*18px) calc(var(--u)*44px) calc(var(--u)*-10px) #4a0b4199;will-change:transform}
.wr-krt canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
.wr-yan{position:absolute;display:flex;flex-direction:column;align-items:center;gap:calc(var(--u)*8px)}
.wr-yan .wr-sn{display:none}
.wr.wr-y .wr-yan{align-items:flex-start;gap:calc(var(--u)*16px)}.wr.wr-y .wr-yan .wr-sn{display:block}
.wr-hv{display:flex;gap:4px;min-height:44px}
.wr-hv button{width:44px;height:44px;display:grid;place-items:center;border-radius:50%;padding:0}
.wr-hv button::before{content:"";width:26px;height:26px;border-radius:50%;background:var(--c);box-shadow:0 0 0 2px #f9efe3}
.wr-hv button[aria-pressed="true"]::before{box-shadow:0 0 0 3px #e86a35,0 0 0 6px #f9efe3}
.wr.wr-y .wr-hv{margin-left:-9px}
.wr-dg{display:flex;gap:10px;width:100%;max-width:calc(var(--u)*400px)}
.wr-dg button{flex:1;min-height:max(50px,calc(var(--u)*50px));border-radius:40px;padding:0 18px;font:750 max(16px,calc(var(--u)*17px))/1 var(--f-ui,inherit);letter-spacing:-.01em;white-space:nowrap;transition:transform .16s}
.wr-dg button:active{transform:scale(.97)}
.wr-dg .wr-p{background:#2d0146;color:#f9efe3}.wr-dg .wr-s{background:#f9efe3;color:#2d0146}
.wr-dg button[disabled]{opacity:.6}
.wr-orta{position:absolute;left:var(--pad);right:var(--pad);top:26%}.wr-orta p{margin-top:calc(var(--u)*14px)}
/* yan tutulan telefon */
.wr.wr-b p{font-size:13.5px}.wr.wr-b .wr-top{top:calc(var(--sat) + 8px)}.wr.wr-b .wr-onr{min-height:0}.wr.wr-b [data-g="0.9"]{display:none}
/* paylaşım penceresi */
.wr-sh{position:fixed;inset:0;z-index:99995;background:#2d0146f2;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:16px;padding:20px;color:#f9efe3;text-align:center;font:550 15px/1.4 var(--f-ui,system-ui)}
.wr-sh img{max-height:70vh;max-width:100%;border-radius:20px}
.wr-sh .wr-r{display:flex;gap:10px}
.wr-sh :is(a,button){min-height:48px;display:grid;place-items:center;padding:0 24px;border-radius:24px;border:0;font:700 16px/1 var(--f-ui,inherit);background:#f9efe3;color:#2d0146;text-decoration:none;cursor:pointer}
.wr-sh button{background:#ffffff26;color:#f9efe3}
`;

/* ====================================================================
   MÜZİK — iki katman aynı anda döner: "temel" hep çalar, "doruk" sayfaya göre yükselir.
   Ses açık başlar; düğmeyle susturulur ve seçim bu cihazda hatırlanır. iPhone sessizdeyse müzik de çalmaz.
   ==================================================================== */
/* Vivaldi, Kış, 2. bölüm (1725, telif süresi dolmuş); CC0 enstrüman kayıtlarıyla bizim düzenlememiz. */
/* birim: sayfa geçişlerinin oturduğu zaman aralığı (yarım ölçü) · nota: çanın çaldığı, müziğe hep uyan sesler */
const MUZIK={temel:'snd/ozet-kis-temel.mp3?v=1',doruk:'snd/ozet-kis-doruk.mp3?v=1',birim:15/7,bas:.5,sure:540/7,nota:[82,87,82,94]};
const SES=(()=>{const K='studora_ozet_ses';let ctx=null,ana=null,gT=null,gD=null,src=[],t0=0,iz=null,en=.05,sz=LS(K)==='0',acik=false,durdu=false,amb_=false,gur=null,sira=0;const DZ=.82;
  const uyan=()=>{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return false;
    if(!ctx){ctx=window.studoraOzetAC||new AC();window.studoraOzetAC=null;ana=ctx.createGain();ana.gain.value=0;ana.connect(ctx.destination)}
    if(ctx.state!=='running'&&!durdu)ctx.resume().catch(()=>{});return true};
  const say=(g,v,t)=>{const n=ctx.currentTime;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(v,n,t)};
  const coz=async u=>{const r=await fetch(u);if(!r.ok)throw new Error('HTTP '+r.status);const b=await r.arrayBuffer();return new Promise((ok,no)=>{const p=ctx.decodeAudioData(b,ok,no);if(p&&p.catch)p.catch(no)})};
  async function yukle(m){const s=++sira;src.forEach(x=>{try{x.stop()}catch(e){}x.disconnect()});src=[];iz=null;if(!uyan())return;
    try{const[a,b]=await Promise.all([coz(m.temel),m.doruk?coz(m.doruk):null]);if(s!==sira||!ctx||!acik)return;
      gT=ctx.createGain();gD=ctx.createGain();gT.connect(ana);gD.connect(ana);gT.gain.value=1;gD.gain.value=en;t0=ctx.currentTime+.06;
      src=[[a,gT],[b,gD]].filter(x=>x[0]).map(([buf,g])=>{const n=ctx.createBufferSource();n.buffer=buf;n.loop=true;n.loopStart=m.bas;n.loopEnd=m.bas+m.sure;n.connect(g);n.start(t0,m.bas);return n});iz=m;if(!sz)say(ana,DZ,.5)
    }catch(e){console.warn('Özet müziği',e&&e.message)}}
  const calar=()=>ctx&&!sz&&!durdu&&ctx.state==='running';
  return{uyan,
    ac(m){acik=true;durdu=false;try{if(!sz&&window.amb&&amb.playing){amb_=true;amb.stopAll()}}catch(e){}if(!sz)yukle(m||window.WR_MUZIK||MUZIK)},
    kapat(){acik=false;sira++;if(ctx){const c=ctx;try{say(ana,0,.16)}catch(e){}setTimeout(()=>c.close().catch(()=>{}),700);ctx=null;iz=null;src=[]}if(amb_){amb_=false;setTimeout(()=>{try{amb.play()}catch(e){}},500)}},
    degis(m){window.WR_MUZIK=m;if(acik&&!sz)yukle(m)},
    enerji(e){en=e;if(ctx&&gD)say(gD,Math.pow(clamp(e),1.25),e>.8?.55:1.1)},
    sessiz:()=>sz,
    sustur(v){sz=v;LS(K,v?'0':'1');if(v){if(ctx&&ana)say(ana,0,.08)}else{uyan();if(!iz)yukle(window.WR_MUZIK||MUZIK);else say(ana,DZ,.18)}},
    dur(){durdu=true;if(ctx&&ana){say(ana,0,.05);const c=ctx;setTimeout(()=>{if(durdu&&ctx===c&&c.state==='running')c.suspend().catch(()=>{})},220)}},
    surdur(){if(!durdu)return;durdu=false;if(ctx){ctx.resume().catch(()=>{});if(!sz&&iz)say(ana,DZ,.12)}},
    /* sayfanın süresini müziğin en yakın yarım ölçüsüne oturtur */
    vurusa(s){if(!calar()||!iz)return s;const y=iz.birim,p=ctx.currentTime-t0,h_=Math.round((p+s)/y)*y-p;return h_<s-1.2?h_+y:h_},
    /* geçişte esen rüzgâr */
    ruzgar(g,sn){if(!calar())return;const n=ctx.currentTime;if(!gur){const u=ctx.sampleRate*2|0;gur=ctx.createBuffer(1,u,ctx.sampleRate);const x=gur.getChannelData(0);let b=0;for(let i=0;i<u;i++){b=.97*b+.03*(Math.random()*2-1);x[i]=b*5.5}}
      if(gur.sampleRate!==ctx.sampleRate)return;const a=ctx.createBufferSource(),f=ctx.createBiquadFilter(),v=ctx.createGain();a.buffer=gur;a.loop=true;f.type='bandpass';f.Q.value=.7;f.frequency.setValueAtTime(320,n);f.frequency.exponentialRampToValueAtTime(1150,n+sn*.5);f.frequency.exponentialRampToValueAtTime(300,n+sn);
      v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(.10*g,n+sn*.48);v.gain.exponentialRampToValueAtTime(.0001,n+sn);a.connect(f).connect(v).connect(ana);a.start(n);a.stop(n+sn+.05)},
    /* müziğin tonunda küçük bir çan */
    can(k){if(!calar()||!iz||!iz.nota)return;const n=ctx.currentTime+.02,f0=440*Math.pow(2,(iz.nota[k%iz.nota.length]-69)/12);[[1,.050,1.7],[2.76,.016,.8],[5.4,.006,.35]].forEach(([r,g,t])=>{const o=ctx.createOscillator(),v=ctx.createGain();o.frequency.value=f0*r;v.gain.setValueAtTime(.0001,n);v.gain.exponentialRampToValueAtTime(g,n+.006);v.gain.exponentialRampToValueAtTime(.0001,n+t);o.connect(v).connect(ana);o.start(n);o.stop(n+t+.05)})}}})();
/* ====================================================================
   OYNATICI
   ==================================================================== */
const SM={
  ses:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11 5L6.500 9H3.500v6h3L11 19z" fill="currentColor"/><g class="wr-sd"><path d="M15 9.200a4 4 0 010 5.600M17.800 6.500a8 8 0 010 11"/></g><g class="wr-sc"><path d="M16 9.500l5 5M21 9.500l-5 5"/></g></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  ok:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>'};
const GIR={sol:[1,0],sag:[-1,0],ust:[0,1],alt:[0,-1]},CIK={sag:[1,0],sol:[-1,0],alt:[0,1],ust:[0,-1]};
/* yazıyı verilen en ve boya sığdıran punto */
const sigdir=(e,en,boy)=>{if(!e)return 0;e.style.fontSize='100px';const F=Math.min(boy,en/(e.offsetWidth||1)*100);e.style.fontSize=F.toFixed(2)+'px';return F};
const koy=(e,o)=>{for(const k in o)e.style[k]=typeof o[k]==='number'?o[k].toFixed(1)+'px':o[k];return e};

function oynat(d,root,kapat){
  const cv=document.createElement('canvas');cv.setAttribute('aria-hidden','true');root.append(cv);
  let sah=null;try{sah=sahneKur(cv)}catch(e){console.warn('Özet sahnesi',e)}
  if(!sah){root.classList.add('wr-d');cv.remove()}
  const SK=SAKIN=sakin();let W=1,H=1,u=1,px=1,kal=1,g=null;
  const st={T:0,i:-1,pt:0,p:1,pd:1.8,off:[0,0],vel:[0,0],bas:0,b0:0,b1:0,bt:9,bd:1};
  const cam={x:0,y:0,z:1,r:0};let cA=null,onceki=-1;
  const sayfa=kurSayfalar(d),n=sayfa.length,katman=document.createElement('div');root.append(katman);
  sayfa.forEach((s,i)=>{s.i=i;s.c={};s.t=0;s.el.classList.add('wr-pg');s.el.style.color=s.koyu?RG.gece:RG.krem;katman.append(s.el);s.si=[...s.el.querySelectorAll('.wr-si')].map(e=>({e,g:+e.dataset.g||0,d:+e.dataset.d||.85,o:-1}));s.sy=[...s.el.querySelectorAll('[data-n]')].map(e=>({e,n:+e.dataset.n,b:+e.dataset.b||0,g:+e.dataset.g||0,v:null}))});

  /* ---------- üst çubuk ---------- */
  const bar=el(sayfa.map(()=>'<i><b></b></i>').join(''),'wr-bar'),dolu=[...bar.querySelectorAll('b')];
  const ust=el('<span>'+esc(aralik(d.from,d.to))+'</span><button type="button" class="wr-ses" aria-label="Müzik">'+SM.ses+'</button><button type="button" class="wr-x" aria-label="Haftalık özeti kapat">'+SM.x+'</button>','wr-top');
  const okG=el(SM.ok,'wr-ok wr-okg'),okI=el(SM.ok,'wr-ok wr-oki');root.append(bar,ust,okG,okI);
  const sesB=ust.querySelector('.wr-ses'),sesY=()=>sesB.setAttribute('aria-pressed',String(!SES.sessiz()));
  sesB.onclick=e=>{e.stopPropagation();SES.sustur(!SES.sessiz());sesY()};sesY();
  ust.querySelector('.wr-x').onclick=e=>{e.stopPropagation();kapat()};

  /* ---------- ölçü: bütün duraklar ve kuyruğun tamamı ekranın o anki oranına göre kurulur ---------- */
  let ana=null,anaS=null,BO=[];
  function olc(){
    const once=W+'x'+H;W=root.clientWidth||innerWidth;H=root.clientHeight||innerHeight;const yan=W/H>1.05;u=yan?Math.min(W/1000,H/630):Math.min(W/390,H/800);u=clamp(u,.56,2.6);
    const sat=(parseFloat(getComputedStyle(bar).top)||10)-10;
    const pad=yan?Math.max(28,Math.min(W*.06,120)):Math.round(24*Math.min(u,2));
    root.style.setProperty('--u',u.toFixed(4));root.style.setProperty('--pad',pad+'px');root.classList.toggle('wr-y',yan);root.classList.toggle('wr-b',yan&&H<520);
    const altB=parseFloat(getComputedStyle(olcu).height)||0;
    if(sah){px=Math.min(window.devicePixelRatio||1,W*H>1.6e6?1.35:2)*kal;cv.width=Math.round(W*px);cv.height=Math.round(H*px);
      sayfa.forEach(s=>{for(const k in s.c){const q=s.c[k];if(q&&q.t)sah.gl.deleteTexture(q.t);if(q&&q.b)sah.gl.deleteBuffer(q.b)}s.c={};s.hz=0})}
    g={W,H,u,yan,pad,sat,sab:altB,ust:sat+(yan&&H<520?52:64+10*Math.min(u,1.6)),alt:H-altB-Math.max(18,28*Math.min(u,1.6)),kare:Math.min(W,H)};
    root.style.setProperty('--ust',g.ust+'px');root.style.setProperty('--dip',(H-g.alt)+'px');
    sayfa.forEach(s=>{s.y=Yol();s.g=g;s.ol(g,s.y)});
    /* durakların yeri */
    let x=0,y=0;sayfa.forEach((s,i)=>{if(i){const o=CIK[sayfa[i-1].cik],q=GIR[s.gir];if(o[0]===q[0]&&o[1]===q[1]){const A=sayfa[i-1].y.N,z=A[A.length-1],b=s.y.N[0];if(o[0]){x+=o[0]*W*1.5;y+=clamp((z[1]-b[1])*.9,-H*.8,H*.8)}else{y+=o[1]*H*1.5;x+=clamp((z[0]-b[0])*.9,-W*.8,W*.8)}}else{x+=(o[0]+q[0])*W*1.25;y+=(o[1]+q[1])*H*1.25}}s.S=[x,y]});
    /* kuyruk */
    const N=[];BO=[];sayfa.forEach((s,i)=>{const P=s.y.N,ox=s.S[0]-W/2,oy=s.S[1]-H/2;if(i){const a=N[N.length-1],a0=N[N.length-2],b=P[0],b1=P[1],bx=b[0]+ox,by=b[1]+oy,t1=[a[0]-a0[0],a[1]-a0[1]],t2=[b1[0]-b[0],b1[1]-b[1]],l1=Math.hypot(...t1)||1,l2=Math.hypot(...t2)||1,ds=Math.hypot(bx-a[0],by-a[1]),tut_=(t,l)=>Math.max(50*u,Math.min(ds*.42,.80*((bx-a[0])*t[0]+(by-a[1])*t[1])/l)),La=tut_(t1,l1),Lb=tut_(t2,l2),k=Yol(),pr=sayfa[i-1],A=pr.kr.map(rk),B=s.kr.map(rk),i0=N.length-1;
        k.N.push([a[0],a[1],a[2]]);k.C(a[0]+t1[0]/l1*La,a[1]+t1[1]/l1*La,bx-t2[0]/l2*Lb,by-t2[1]/l2*Lb,bx,by,b[2]);k.N.slice(1,-1).forEach((p,j,Q)=>{const t=yum(seg(j/Q.length,.47,.07));N.push([p[0],p[1],p[2],A[0].map((v,m)=>mix(v,B[0][m],t)),A[1].map((v,m)=>mix(v,B[1][m],t))])});BO.push([i0,N.length])}
      s.n0=N.length;P.forEach(p=>N.push([p[0]+ox,p[1]+oy,p[2],p[3]||s.kr[0],p[4]||s.kr[1]]));s.n1=N.length-1});
    const q=serit(N);anaS=q.S;sayfa.forEach((s,i)=>{s.sA=q.S[s.n0];s.sB=q.S[s.n1]});sayfa.forEach((s,i)=>{const z=sayfa[i+1];s.hd=z?mix(s.sB,z.sA,.42):s.sB});
    if(sah){if(ana)sah.gl.deleteBuffer(ana);ana=sah.buf(q.o)}
    if(st.i>=0){const s=sayfa[st.i];st.p=1;cam.x=s.S[0];cam.y=s.S[1];cam.z=1;cam.r=0;st.bas=st.b0=st.b1=s.hd;if(onceki>=0){sayfa[onceki].el.classList.remove('wr-on');onceki=-1}s.el.style.transform='none'}}
  const olcu=el('','wr-olcu');root.append(olcu);

  /* ---------- geçiş ---------- */
  let ark=null;
  function git(k,o={}){
    if(k<0)k=0;if(k>=n||k===st.i)return;const ilk=st.i<0,s=sayfa[k],es=ilk?null:sayfa[st.i];
    /* geçiş bitmeden yeniden dokunulursa kamera bulunduğu durağın çevresinden devam eder */
    if(!ilk&&st.p<1){const dx=cam.x-es.S[0],dy=cam.y-es.S[1],l=Math.hypot(dx,dy),m=.30*Math.hypot(W,H);if(l>m){cam.x=es.S[0]+dx*m/l;cam.y=es.S[1]+dy*m/l}}
    cA=ilk?{x:s.S[0],y:s.S[1]+H*.05,z:1.12,r:0}:{...cam};
    if(onceki>=0&&onceki!==k)sayfa[onceki].el.classList.remove('wr-on');
    onceki=st.i;st.i=k;st.pt=0;s.t=0;s.si.forEach(x=>x.o=-1);
    const L=ilk?0:Math.hypot(s.S[0]-cA.x,s.S[1]-cA.y);st.pd=SK?.5:ilk?1.5:Math.abs(k-onceki)>1?2.2:1.75;st.p=0;
    st.b0=ilk?s.sA:st.bas;st.b1=s.hd;st.bt=0;st.bd=SK?.01:st.pd+(s.ciz==null?.7:s.ciz);
    sayfa.forEach((x,i)=>{x.el.classList.toggle('wr-on',i===k||i===onceki);x.el.toggleAttribute('inert',i!==k)});
    dolu.forEach((b,i)=>b.style.transform='scaleX('+(i<k?1:0)+')');root.classList.toggle('wr-a',!!s.koyu);root.dataset.s=s.k;okG.classList.toggle('wr-yok',k===0);okI.classList.toggle('wr-yok',k===n-1);
    if(s.gir_)s.gir_();
    s.bit=SES.vurusa(s.sure+(ilk?0:st.pd*.5));SES.enerji(s.en==null?.4:s.en);if(!ilk){SES.ruzgar(clamp(L/1400,.35,.9),st.pd);SES.can(k)}
    if(o.dokun)try{navigator.vibrate&&navigator.vibrate(7)}catch(e){}}

  /* ---------- her kare ---------- */
  function yazilar(s,t){for(const x of s.si){const e=SK?1:son(seg(t,x.g,x.d));if(e!==x.o){x.o=e;x.e.style.transform=e>=1?'none':'translate3d(0,'+((1-e)*118).toFixed(2)+'%,0)'}}
    for(const x of s.sy){const v=Math.round(x.n*(SK?1:son(seg(t,x.g,1.25)))*Math.pow(10,x.b))/Math.pow(10,x.b);if(v!==x.v){x.v=v;x.e.textContent=v.toLocaleString('tr-TR',{minimumFractionDigits:t>x.g+1.3?0:x.b,maximumFractionDigits:x.b})}}
    if(s.yaz)s.yaz(t)}
  function ilerlet(dt){
    st.T+=dt;st.pt+=dt;st.bt+=dt;if(st.p<1)st.p=Math.min(1,st.p+dt/st.pd);const s=sayfa[st.i],es=onceki>=0?sayfa[onceki]:null,e=SK?(st.p<.5?0:1):yum(st.p),x0=cam.x,y0=cam.y;
    s.t+=dt;if(es)es.t+=dt;const kv=SK?0:4*e*(1-e),dx=s.S[0]-cA.x,yon=onceki<0?0:(dx>1?1:dx<-1?-1:.6);
    cam.x=mix(cA.x,s.S[0],e);cam.y=mix(cA.y,s.S[1],e);cam.z=mix(cA.z,1,e)*(1-.17*kv*(onceki<0?0:1));cam.r=mix(cA.r,0,e)+yon*.035*kv;
    st.bas=mix(st.b0,st.b1,SK?1:yum(seg(st.bt,0,st.bd)));
    const vx=(x0-cam.x)/Math.max(dt,.001),vy=(y0-cam.y)/Math.max(dt,.001),k=1-Math.exp(-dt*9);
    if(!SK){st.vel[0]+=((-14+8*Math.sin(st.T*.19))+vx*.6-st.vel[0])*k;st.vel[1]+=(38+vy*.6-st.vel[1])*k;st.off[0]+=st.vel[0]*dt;st.off[1]+=st.vel[1]*dt}
    /* yazılar dünyaya bağlıdır: kamerayla birlikte gelir, birlikte durur */
    const tas=x=>{const a=(x.S[0]-cam.x)*cam.z,b=(x.S[1]-cam.y)*cam.z,c=Math.cos(cam.r),q=Math.sin(cam.r);x.el.style.transform=st.p>=1&&x===s?'none':'translate3d('+(a*c-b*q).toFixed(2)+'px,'+(a*q+b*c).toFixed(2)+'px,0) rotate('+cam.r.toFixed(5)+'rad) scale('+cam.z.toFixed(5)+')'};
    if(SK&&es){es.el.style.opacity=clamp(1-st.p*2);s.el.style.opacity=clamp(st.p*2-1)}
    tas(s);yazilar(s,s.t);if(es){tas(es);yazilar(es,Math.max(es.t,9));if(st.p>=1){es.el.classList.remove('wr-on');es.el.style.opacity='';onceki=-1}}
    if(!s.fin){const q=clamp(st.pt/s.bit);dolu[st.i].style.transform='scaleX('+q.toFixed(4)+')';if(q>=1)git(st.i+1)}else dolu[st.i].style.transform='scaleX(1)'}

  /* ---------- çizim ---------- */
  const G={sah:null,d};
  function ciz(){
    if(!sah)return;const{gl,pr}=sah;if(gl.isContextLost())return;const s=sayfa[st.i],es=onceki>=0?sayfa[onceki]:null;gl.viewport(0,0,cv.width,cv.height);
    /* iki alan arasındaki sınır */
    let F=[s.S[0],s.S[1],0,0],Gq=[1,0,0,.001],ka=[-9,9],kb=[-9,9];const r1=rk(s.zemin);let R=[r1,r1,r1,r1];
    if(es){const D=[s.S[0]-es.S[0],s.S[1]-es.S[1]],L=Math.hypot(...D)||1,pe=Math.abs(D[0]/L)*H+Math.abs(D[1]/L)*W;F=[es.S[0],es.S[1],D[0]/L/L,D[1]/L/L];Gq=[L/pe*1.15,26*u/L,s.i*1.7+es.i*.6,.9/(L*cam.z*px)];R=[rk(es.zemin),rk(s.gecis?s.gecis[0]:RG.kayisi),rk(s.gecis?s.gecis[1]:RG.turuncu),r1];ka=[-9,.44];kb=[.53,9]}
    const bag=(b,a,n_,sr,of)=>{gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,n_,gl.FLOAT,false,sr||0,of||0)};
    const kul=k=>{const o=pr[k];gl.useProgram(o.p);const V=Object.values(o.a);for(let i=0;i<5;i++)if(!V.includes(i))gl.disableVertexAttribArray(i);const x=o.u;if(x.uC)gl.uniform4f(x.uC,cam.x,cam.y,cam.z,cam.r);if(x.uR)gl.uniform2f(x.uR,W/2,H/2);if(x.uF)gl.uniform4f(x.uF,...F);if(x.uG)gl.uniform4f(x.uG,...Gq);if(x.uKe)gl.uniform2f(x.uKe,...G.ke);return o};
    G.ke=[-9,9];let o=kul('zemin');gl.uniform3fv(o.u.uS,new F32([...R[0],...R[1],...R[2],...R[3]]));bag(sah.tam,o.a.p,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    /* sayfaların kullandığı fırçalar: koordinat ekranın sol üstünden, renk "#rrggbb" */
    const mat=(o,m,p)=>{const X=G.s,q=p==null?1:p;gl.uniform4f(o.u.uA,m[0],m[1],m[2],m[3]);gl.uniform2f(o.u.uO,m[4]+X.S[0]-W/2+(cam.x-X.S[0])*(1-q),m[5]+X.S[1]-H/2+(cam.y-X.S[1])*(1-q))},BIR=[1,0,0,1,0,0];
    const seritCiz=(b,i0,i1,bas,uc,sal,br,dx,dy,cb)=>{const o=kul('kuyruk'),z=56;gl.uniform2f(o.u.uO,dx,dy);gl.uniform1f(o.u.uT,st.T);gl.uniform4f(o.u.uSa,...(SK?[0,0,0,0]:sal||[0,0,0,0]));gl.uniform4f(o.u.uB,...(br?[...rk(br[0]),br[1]]:[0,0,0,0]));gl.uniform3f(o.u.uBa,bas,uc==null?1:uc,uc<=0?1.15:cb?1.45:2.1);gl.uniform1f(o.u.uZ,cam.z*px);bag(b,o.a.a,4,z,0);bag(b,o.a.b,4,z,16);bag(b,o.a.c,3,z,32);bag(b,o.a.d,3,z,44);gl.drawArrays(gl.TRIANGLE_STRIP,i0*2,(i1-i0+1)*2)};
    Object.assign(G,{sah,gl,W,H,u,px,yan:g.yan,g,T:st.T,cam,SK,mat,kul,bag,
      poli(b,adet,tip,renk,al,m,p){const o=kul('duz');mat(o,m||BIR,p);gl.uniform4f(o.u.uK,...rk(renk),al==null?1:al);bag(b,o.a.p,2);gl.drawArrays(tip,0,adet)},
      /* tepe: y=f(x) altını doldurur */
      tepe(k,f,renk,o={}){const X=G.s;let q=X.c[k];if(!q){const v=[];for(let i=0;i<=150;i++){const x=mix(-2.4*W,3.4*W,i/150);v.push(x,f(x),x,f(x)+4*H)}q=X.c[k]={b:sah.buf(new F32(v)),n:302}}G.poli(q.b,q.n,gl.TRIANGLE_STRIP,renk,o.al,o.m,o.p)},
      cokgen(k,P,renk,o={}){const X=G.s;let q=X.c[k];if(!q){const v=ucgen(P);q=X.c[k]={b:sah.buf(v),n:v.length/2}}G.poli(q.b,q.n,gl.TRIANGLES,renk,o.al,o.m,o.p)},
      disk(x,y,r,renk,o={}){const q=kul('disk'),D=o.R||r+2;mat(q,mT(x,y),o.p);gl.uniform1f(q.u.uD,D);gl.uniform1f(q.u.uE,.8/(cam.z*px));gl.uniform4f(q.u.uK,...rk(renk),o.al==null?1:o.al);gl.uniform4f(q.u.uH,r,o.ara||1,(o.faz||0)%1,o.hal||0);gl.uniform3f(q.u.uH2,...rk(o.hr||renk));bag(sah.tam,q.a.p,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
      dok(t,m,al,uv,p){if(al!=null&&al<.004)return;const q=kul('doku'),U=uv||[0,0,1,1];mat(q,mC(m,mT(U[0]*t.w,U[1]*t.h),mS(U[2]*t.w,U[3]*t.h)),p);gl.bindTexture(gl.TEXTURE_2D,t.t);gl.uniform1i(q.u.uX,0);gl.uniform4f(q.u.uU,...U);gl.uniform1f(q.u.uL,al==null?1:al);bag(sah.kare,q.a.p,2);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)},
      /* doku önbelleği (sayfa başına) */
      d_(k,w,h,q,f){return G.s.c[k]||(G.s.c[k]=sah.doku(w,h,q,f))},
      /* ana kuyruğun bu sayfadaki parçası: işaret adları ya da boş */
      ana(a,b,br){const X=G.s,i0=X.n0+(a?X.y.im[a]:0),i1=b?X.n0+X.y.im[b]:X.n1;seritCiz(ana,i0,i1,st.bas,1,[2.2*u,0,0,.011],br,0,0)},
      /* bağımsız kuyruk */
      kuy(k,yap,o){const X=G.s;let q=X.c[k];if(!q){const z=serit(yap(),o.r[0],o.r[1],o.bant);q=X.c[k]={b:sah.buf(z.o),n:z.n,s:z.s}}seritCiz(q.b,0,q.n-1,q.s*(o.b==null?1:o.b),o.uc,o.sal?[o.sal,0,q.s,o.fr||.012]:null,o.br,X.S[0]-W/2+(o.dx||0),X.S[1]-H/2+(o.dy||0),1)}});
    const sr=es?[[es,ka],[s,kb]]:[[s,kb]];
    sr.forEach(([X,k])=>{G.s=X;G.ke=k;if(X.arka)X.arka(G,X.t)});
    /* kuyruğun sayfa dışındaki bölümleri ve özel sıra istemeyen sayfalar */
    G.ke=[-9,9];const sal=[2.2*u,0,0,.011];sayfa.forEach((X,i)=>{if(i&&BO[i-1])seritCiz(ana,BO[i-1][0],Math.min(X.n0,BO[i-1][1]),st.bas,1,sal,null,0,0);if(!X.kendi||(X!==s&&X!==es))seritCiz(ana,X.n0,X.n1,st.bas,1,sal,null,0,0)});
    sr.forEach(([X,k])=>{G.s=X;G.ke=k;if(X.on)X.on(G,X.t)});
    /* sıradaki sayfanın dokuları, ekran dururken hazırlanır: geçiş takılmaz */
    if(!es&&st.pt>st.pd+.6){const X=sayfa[st.i+1],a=X&&(X.hz||0);if(X&&a<2){X.hz=a+1;G.s=X;G.ke=[-9,9];G.hazir=1;gl.enable(gl.SCISSOR_TEST);gl.scissor(0,0,0,0);const f=a?X.on:X.arka;if(f)f.call(X,G,99);gl.disable(gl.SCISSOR_TEST);G.hazir=0}}
    /* kar */
    o=kul('kar');bag(sah.kar,o.a.a,4);gl.uniform2f(o.u.uOf,...st.off);gl.uniform2f(o.u.uV,...(SK?[0,0]:st.vel));gl.uniform1f(o.u.uPx,px*Math.min(1.6,Math.max(1,u)));gl.uniform1f(o.u.uT,st.T);const ks=es?mix(es.kar==null?.8:es.kar,s.kar==null?.8:s.kar,yum(st.p)):s.kar==null?.8:s.kar;gl.uniform4f(o.u.uK,1,1,1,ks);gl.drawArrays(gl.POINTS,0,SK?0:Math.round(clamp(W*H/5200,60,260)))}

  /* ---------- döngü ---------- */
  let raf=0,son_=0,tut=false,gizli=false,donuk=false,bitti=false,yav=0,say=0;const duruk=()=>tut||gizli||donuk;
  function dongu(t){raf=requestAnimationFrame(dongu);const dt=Math.min(.05,Math.max(0,(t-son_)/1000)),gercek=t-son_;son_=t;if(duruk())return;ilerlet(dt);ciz();
    if(sah&&gercek<200){yav=yav*.96+gercek*.04;if(++say>90&&yav>24&&kal>.55){kal*=.78;say=0;yav=16;const x=px;px=Math.min(window.devicePixelRatio||1,W*H>1.6e6?1.35:2)*kal;if(px<x){cv.width=Math.round(W*px);cv.height=Math.round(H*px)}}}}
  const dur=v=>{tut=v;root.classList.toggle('wr-t',v);v?SES.dur():SES.surdur()};
  const R={git,st,sayfa,dur,ilerlet,ciz,olc,n,cam,okG,okI,
    basla(){olc();git(0);son_=performance.now();if(!window.WR_TEST)raf=requestAnimationFrame(dongu)},
    dondur(v){donuk=v;son_=performance.now()},gizle(v){gizli=v;son_=performance.now();v?SES.dur():tut||SES.surdur()},
    son(){bitti=true;cancelAnimationFrame(raf);if(sah){const x=sah.gl.getExtension('WEBGL_lose_context');if(x)x.loseContext()}}};
  cv.addEventListener('webglcontextlost',e=>e.preventDefault());
  cv.addEventListener('webglcontextrestored',()=>{if(bitti)return;try{sah=sahneKur(cv);ana=null;sayfa.forEach(s=>s.c={});olc()}catch(e){sah=null;root.classList.add('wr-d')}});
  return R}
/* ====================================================================
   SAYFALAR — her biri bir durak: ol (ölçü: yazıların yeri ve kuyruğun yolu), arka/on (çizim).
   Koordinatlar ekranın sol üstünden, telefon/tablet/bilgisayar için aynı işlevden çıkar.
   ==================================================================== */
const satir=(h,g,c,d)=>'<div class="wr-sl'+(c?' '+c:'')+'"><div class="wr-si" data-g="'+g+'"'+(d?' data-d="'+d+'"':'')+'>'+h+'</div></div>';
const sek=t=>t<=0?0:t>=1?1:1-Math.pow(1-t,3)*Math.cos(t*5.2);
/* dev rakamların harf dokuları */
function harfler(G,F,renk){const X=G.s;return h=>{const k='h'+h+Math.round(F);if(X.c[k])return X.c[k];const x=document.createElement('canvas').getContext('2d'),f='800 '+F+'px '+yazF();x.font=f;const a=x.measureText(h).width;return X.c[k]=Object.assign(G.sah.doku(a+F*.16,F*1.02,G.px,g=>{g.font=f;g.textBaseline='alphabetic';g.fillStyle=renk;g.fillText(h,F*.08,F*.86)}),{a})}}
const yazF=()=>getComputedStyle(document.documentElement).getPropertyValue('--f-dsp').trim()||'system-ui,sans-serif';
const enler=(()=>{let x=null;const c={};return h=>{const f=yazF();if(!x)x=document.createElement('canvas').getContext('2d');const k=h+f;if(c[k]&&c[k][1])return c[k][0];x.font='800 100px '+f;const w=x.measureText(h).width;c[k]=[w,document.fonts?document.fonts.check('800 100px '+f):1];return w}})();

/* ---------- panda: parçaları ayrı ayrı kımıldar ---------- */
function panda(G,o){const k=o.k,q=k*G.px,T=G.SK?1:G.T+(o.faz||0),X=G.s,a=AKS[o.aks]||{};
  const nefes=G.SK?0:Math.sin(T*1.9),M=mC(mT(o.x,o.y),mR(o.don||0),mS(k*(o.kx||1),k*(o.ky||1)));
  const par=(ad,P,m,al)=>{const t=G.d_('p'+ad+Math.round(k*100),P.k[2],P.k[3],q,g=>{g.translate(-P.k[0],-P.k[1]);P.c(g)});G.dok(t,mC(m,mT(P.k[0],P.k[1])),al)};
  if(o.govde)par('govde',PARCA.govde,mC(M,mS(1,1+.006*nefes)));
  const B=mC(M,mT(0,120),mR((G.SK?0:.028*Math.sin(T*.8)+.012*Math.sin(T*2.1))+(o.kafa||0)),mT(0,-120+1.6*nefes));
  const oy=(s,f)=>{const z=(T+f)%5.3;return z<.42?Math.sin(z/.42*Math.PI*2)*.13*(1-z/.42)*s:0};
  for(const s of[1,-1])par('kulak',PARCA.kulak,mC(B,mS(s,1),mT(125,-110),mR(G.SK?0:oy(1,s>0?0:1.7)+.012*nefes),mT(-125,110)));
  par('kafa',PARCA.kafa,B);
  if(!a.gozsuz){const z=T%3.7,kr=o.kapali||a.kapali?1:G.SK?0:z<.17?Math.sin(z/.17*Math.PI):z>.34&&z<.48&&(T/3.7|0)%3===1?Math.sin((z-.34)/.14*Math.PI):0;
    for(const s of[1,-1])if(kr>.72)par('kapali',PARCA.kapali,mC(B,mT(78*s,2)));else par('goz',PARCA.goz,mC(B,mT(78*s+(o.bx||0),(o.by||0)),mS(1,1-kr*.9)))}
  if(o.atki||o.aks==='isinma')par('atki',PARCA.atki,M);
  if(a.on)par('aks'+o.aks,{k:[-262,-326,560,422],c:a.on},mC(B,mT(0,o.ay||0)),o.aa)}
/* elle tutunan patiler: kartların üst kenarında (yazı katmanı) */
const patiSvg='<svg viewBox="-40 -40 80 86" aria-hidden="true"><path fill="'+RG.murdum+'" d="'+PD.pati+'"/><path fill="none" stroke="#2d0146" stroke-width="5" stroke-linecap="round" d="M-12 20V34M12 20V34"/></svg>';

function kurSayfalar(d){
  const L=[],ad=adim(),P=persona(d),hafta=Math.floor(gunD(d.to)/6048e5),sec=a=>a[hafta%a.length],T0=1.05;   /* T0: kamera yerleşirken yazılar gelmeye başlar */
  const ekle=(k,html,o)=>L.push(Object.assign({k,el:el(html),sure:6.2,en:.3,gir:'sol',cik:'sag',zemin:RG.gece,kr:[RG.turuncu,RG.krem],ol(){}},o));
  const $=(s,q)=>s.el.querySelector(q),$$=(s,q)=>[...s.el.querySelectorAll(q)];

  /* ---- kapak: panda karın arkasından bakıyor, kuyruğu yola çıkıyor ---- */
  ekle('kapak','<div class="wr-bl">'+(ad?satir('<b class="wr-dv wr-ad">'+esc(ad)+',</b>',.25):'')+satir('<b class="wr-dv wr-an">haftan</b>',.36)+satir('<b class="wr-dv wr-an">hazır</b>',.47)+'</div><div class="wr-dp wr-ko">'+satir('<b class="wr-tr">'+esc(aralik(d.from,d.to).replace(' – ','–'))+'</b>',.75)+satir('<p style="max-width:13.5em">İlerlemek için dokun, durdurmak için basılı tut</p>',.9)+'</div>',{sure:5,en:.05,ciz:1.1,cik:'alt',kr:[RG.turuncu,'#6d1f63'],kendi:1,kar:.95,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl'),A=$$(this,'.wr-an'),wm=Math.max(...A.map(e=>{e.style.fontSize='100px';return e.offsetWidth}))||300,n=$(this,'.wr-ad'),F=yan?Math.min(W*.45/wm*100,(H*.71-g.ust)/(3*.92)):Math.min((W-2*pad)/wm*100,H*.36/(3*.92));A.forEach(e=>e.style.fontSize=F+'px');if(n)sigdir(n,yan?W*.46:W-2*pad,F);
      koy(b,{left:pad-F*.04,top:yan?Math.max(g.ust-F*.05,(H*.76-b.offsetHeight)/2):g.ust+4*u});
      const X=yan?W*.75:W*.5,tb=b.offsetTop+b.offsetHeight,sr=H*.795,k=yan?Math.min(W*.42,H*.70)/470:Math.min(W*.78/470,(sr-tb-4*u)/323),Y=yan?H*.60:sr-94*k;this.p={X,Y,k,r:yan?Math.min(H*.40,W*.25):Math.min(W*.47,Y-tb+4*u)};
      this.f1=x=>H*(yan?.772:.795)+u*(11*Math.sin(x/W*4.6+.5)+5*Math.sin(x/W*9.5));this.f2=x=>H*(yan?.712:.74)+u*(16*Math.sin(x/W*3.7+2.6)+6*Math.sin(x/W*8+1));
      const w=(yan?21:19)*u;y.S(yan?[[X+k*90,H*.93,w],[X+k*210,H*.86,w],[X+k*285,H*.70,w],[Math.min(W-w-10,X+k*365),H*.63,w,'on'],[Math.min(W-w-6,X+k*410),H*.76,w],[X+k*270,H*.90,w*1.1],[W*.60,H*.955,w*1.2],[W*.52,H+70*u,w*1.3]]:[[X+k*70,H*.93,w],[X+k*190,H*.845,w],[W*.875,H*.725,w],[W*.945,H*.735,w,'on'],[W*.935,H*.83,w],[W*.80,H*.895,w*1.1],[W*.74,H*.955,w*1.15],[W*.76,H+60*u,w*1.25]])},
    arka(G,t){const p=this.p,u=G.u;G.disk(p.X,p.Y,p.r,RG.kayisi,{R:p.r*2.3,ara:p.r*.24,faz:G.SK?0:-G.T*.10,hal:.9,hr:'#43105f'});G.tepe('f2',this.f2,RG.mor)},
    on(G,t){const p=this.p,e=G.SK?1:sek(seg(t,.30,1.25));G.ana(null,'on');panda(G,{x:p.X,y:p.Y+(1-e)*p.k*420,k:p.k,govde:1,atki:1,by:-3});G.tepe('f1',this.f1,RG.krem);
      /* kuyruğun kara değen bölümü önde */
      G.ana('on',null)}});

  /* ---- toplam: kuyruk rakamların arasından geçer ---- */
  if(d.min>0){const x=Math.floor(d.min/60),r=d.min%60,sat=[...(x?[[String(x),'saat']]:[]),...(r||!x?[[String(r),'dakika']]:[])],fark=d.min-d.prev,not=[];
   if(d.prev>0&&Math.abs(fark)>=10)not.push(fark>0?'Geçen haftadan <b>'+saDk(fark)+'</b> fazla.':'Geçen hafta <b>'+saDk(d.prev)+'</b> çalışmıştın.');else if(!d.prev)not.push('Bu, özetteki ilk dolu haftan.');
   if(d.goal>0){const y=Math.round(d.min/d.goal*100);if(y>=25)not.push(y>=100?'Haftalık hedefini tamamladın.':'Haftalık hedefinin '+yuzde(y)+' tamam.')}
   ekle('toplam','<div class="wr-bl wr-us">'+satir('<h2>Bu hafta çalıştığın süre</h2>',T0)+'</div>'+sat.map(q=>'<div class="wr-brm">'+satir(q[1],T0+.25)+'</div>').join('')+'<b class="wr-gor">'+uzunSure(d.min)+'</b><div class="wr-dp">'+not.map((t,i)=>satir('<p>'+t+'</p>',T0+.45+i*.08)).join('')+'</div>',{sure:6.6,en:.15,ciz:1.3,zemin:RG.krem,koyu:1,kendi:1,kr:[RG.turuncu,RG.murdum],kar:.0,
    ol(g,y){this.gir=g.yan?'sol':'sag';this.cik=g.yan?'sag':'alt';const{W,H,u,yan,pad}=g,E=$$(this,'.wr-brm'),dip=$(this,'.wr-dp'),yB=H-parseFloat(getComputedStyle(dip).bottom)-dip.offsetHeight-14*u,yT=g.ust+$(this,'.wr-bl').offsetHeight+(yan?0:16*u),R=sat.map(q=>[...q[0]]),en=q=>q.reduce((a,h)=>a+enler(h)-5,5)/100;let F,Q=[];
      if(yan&&R.length){const top=R.reduce((a,q)=>a+en(q),0)+(R.length-1)*.26;F=Math.min((W-2*pad)/top,(yB-yT-50*u)/.76);const bas=(yT+yB-40*u)/2+F*.355;let X=(W-top*F)/2;R.forEach((q,i)=>{Q.push({x:X,y:bas,q});koy(E[i],{left:X+F*.03,top:bas+10*u});X+=(en(q)+.26)*F})}
      else{const nR=R.length,bir=46*u,ara=14*u;F=Math.min(...R.map(q=>(W-2*pad+6)/en(q)),(yB-yT-nR*bir-(nR-1)*ara)/(nR*.715));const h=nR*(F*.715+bir)+(nR-1)*ara;let Y=yT+(yB-yT-h)/2;R.forEach((q,i)=>{const b=Y+F*.715;Q.push({x:pad-F*.035,y:b,q});koy(E[i],{left:pad,top:b+7*u});Y=b+bir+ara})}
      this.F=F;this.Q=Q.map(z=>{let X=z.x;return{...z,h:z.q.map((h,j)=>{const w=enler(h)/100*F,o={h,x:X,w,m:X+w/2};X+=w-.05*F;return o})}});
      const w=Math.min(F*.092,34*u);
      if(yan){const c=Q[0].y-F*.357,N=[[-70,c+F*.13,w]];this.Q.forEach(z=>z.h.forEach((o,j)=>{if(o.h==='0')N.push([o.m-F*.17,c+F*.045,w],[o.m,c,w],[o.m+F*.17,c-F*.045,w]);else N.push([o.m,c+(j%2?-.13:.10)*F,w])}));N.push([W+70,c-F*.10,w]);y.S(N)}
      else this.Q.forEach((z,i)=>{const c=z.y-F*.357,N=[],H_=i%2?z.h:[...z.h].reverse(),s=i%2?1:-1;H_.forEach((o,j)=>{if(o.h==='0')N.push([o.m-s*F*.17,c+F*.05,w],[o.m,c,w],[o.m+s*F*.17,c-F*.05,w]);else N.push([o.m,c+(j%2?.12:-.08)*F,w])});if(!i)N.unshift([W+70,c+F*.12,w]);if(i===this.Q.length-1)N.push(...(s>0?[[W-w-4,c+F*.16,w],[W-w-2,(c+F*.30+H)/2,w],[W-w-18*u,H+70,w]]:[[-90*u,c+F*.05,w],[-150*u,c+F*.55,w],[-60*u,c+F*1.02,w],[W*.45,c+F*1.06,w],[W-w-10*u,c+F*1.25,w],[W-w-14*u,H+70,w]]));else N.push([-90*u,c+F*.05,w],[-150*u,c+F*.55,w],[-90*u,c+F*.98,w]);y.S(N)})},
    rakam(G,t,on){const F=this.F,H_=harfler(G,F,RG.murdum);if(G.hazir)[...'0123456789'].forEach(H_);let n=0;this.Q.forEach((z,i)=>z.h.forEach((o,j)=>{const g=.55+n*.09,k=n++;let h=o.h;if(!G.SK&&t<g+1.05){const s=Math.floor(Math.pow(seg(t,g,1.05),.55)*13);h=String((+o.h+13-s+10*13)%10)}const T=H_(h),x=o.m-T.a/2-F*.08,y=z.y-F*.86,b=G.SK?1:sek(seg(t,g+.98,.5)),m=mT(x,y+(1-b)*0);
        const sifir=o.h==='0'&&h==='0';if(on){if(sifir)G.dok(T,m,1,[0,0,.5,1]);else G.dok(T,m)}else if(sifir)G.dok(T,m,1,[.5,0,.5,1])}))},
    arka(G,t){this.rakam(G,t,0)},on(G,t){G.ana(null,null,[RG.krem,Math.max(3,this.F*.014)]);this.rakam(G,t,1)}})}
  else ekle('toplam','<div class="wr-orta">'+satir('<b class="wr-dv">Bu hafta</b>',T0)+satir('<b class="wr-dv">dinlendin</b>',T0+.1)+satir('<p>Sayaç hiç çalışmadı, olur. Kar her şeyin üstünü örttü, yeni hafta tertemiz bir sayfa.</p>',T0+.4)+'</div>',{sure:6,en:.15,zemin:RG.krem,koyu:1,kar:0,ol(g,y){const F=Math.min(...$$(this,'.wr-dv').map(e=>{e.style.fontSize='100px';return(g.W-2*g.pad)/e.offsetWidth*100}),g.H*.2);$$(this,'.wr-dv').forEach(e=>e.style.fontSize=F+'px');y.S([[-60,g.H*.82,24*g.u],[g.W*.3,g.H*.88,24*g.u],[g.W*.7,g.H*.80,24*g.u],[g.W+60,g.H*.86,24*g.u]])}});

  /* ---- günler: her gün bir kuyruk, her çizgi bir saat ---- */
  if(d.best&&d.act>1){const mx=d.best.m,bi=d.per.indexOf(d.best),bir=mx>=240?60:mx>=100?30:mx>=40?15:5;
   ekle('gunler','<div class="wr-bl">'+satir('<h2>En uzun günün</h2>',T0)+satir('<b class="wr-dv">'+esc(tarih(d.best.k,{weekday:'long'}))+'</b>',T0+.08)+satir('<p class="wr-by">'+uzunSure(mx)+'</p>',T0+.2)+'</div>'+d.per.map((x,i)=>'<span class="wr-et wr-ko'+(i===bi?' wr-vur':'')+'">'+GUN3[gunD(x.k).getDay()]+'</span>').join('')+'<div class="wr-dp wr-ko">'+satir('<p>'+(d.act===7?'Yedi günün yedisinde de çalıştın.':'7 günün '+d.act+'’'+icinde(d.act)+' çalıştın.')+' Her çizgi '+({60:'bir saat',30:'yarım saat',15:'15 dakika',5:'5 dakika'})[bir]+'.</p>',T0+.5)+'</div>',{sure:7.6,en:.35,zemin:RG.lila,koyu:1,kr:[RG.turuncu,RG.murdum],gecis:[RG.kayisi,RG.mor],kar:.9,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl');sigdir($(this,'.wr-dv'),yan?W*.33:W-2*pad,yan?H*.24:H*.17);koy(b,{left:pad,top:yan?H*.24:g.ust+4*u});const E=$$(this,'.wr-et'),dip=$(this,'.wr-dp');
      const yr=yan?H*.83:H-(H-g.alt)-dip.offsetHeight-52*u,f=this.f=x=>yr+u*(9*Math.sin(x/W*4.4+1)+4*Math.sin(x/W*10));const x0=yan?W*.40:pad*.45,x1=yan?W-pad*.7:W-pad*.45,ar=(x1-x0)/7,ustY=yan?g.ust+30*u:b.offsetTop+b.offsetHeight+22*u,Hm=yr-ustY;
      this.B=d.per.map((x,i)=>{const X=x0+(i+.5)*ar,Y=f(X);koy(E[i],{left:X,top:Y+(yan?14:13)*u});E[i].style.opacity=x.m?'':'.5';return{X,Y,h:x.m?Math.max(ar*.5,Hm*x.m/mx):0}});this.w=Math.min(ar*.36,64*u);this.bant=Hm*bir/mx;
      const w=20*u;y.S([[-60,yr+60*u,w],[W*.3,yr+90*u,w],[W*.7,yr+90*u,w],[W+60,yr+60*u,w]])},
    on(G,t){this.B.forEach((b,i)=>{if(!b.h)return;const e=G.SK?1:sek(seg(t,.85+i*.055,1.35));if(e<=0)return;const v=i===bi;G.kuy('k'+i,()=>{const y=Yol();y.S([[b.X,b.Y+30*G.u,this.w]]).L(b.X,b.Y-b.h,this.w);return y.N},{r:v?[RG.turuncu,RG.murdum]:['#8f74d2','#a58de0'],bant:this.bant,b:clamp(e,0,1.0)*1,uc:1,sal:(v?5:7)*G.u,fr:.006,dx:0,dy:0})});G.tepe('f',this.f,RG.krem)}})}

  /* ---- saatler: 24 saatlik halka, çalışılan saatlerde kabarır ---- */
  if(d.peak){const p2=n=>String(n).padStart(2,'0'),mxh=Math.max(...d.hrs);
   ekle('saat','<div class="wr-bl">'+satir('<h2>En verimli saatlerin</h2>',T0)+satir('<b class="wr-dv">'+p2(d.peak.a)+'–'+p2(d.peak.b)+'</b>',T0+.08)+(d.longest>=20?satir('<p>En uzun oturumun '+uzunSure(d.longest)+' sürdü.</p>',T0+.25):'')+'</div><div class="wr-hal">'+satir('<b>%<span data-n="'+d.peak.p+'" data-g="'+(T0+.3)+'">0</span></b>',T0+.3)+satir('<p>bu aralıkta geçti</p>',T0+.4)+'</div>'+[0,6,12,18].map(x=>'<span class="wr-et wr-kd">'+p2(x)+'</span>').join(''),{sure:6.8,en:.2,ciz:1.4,zemin:RG.murdum,kr:['#7a2c6c','#651f5a'],gecis:[RG.turuncu,RG.mor],kar:.5,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl');sigdir($(this,'.wr-dv'),yan?W*.37:W-2*pad,yan?H*.30:H*.17);
      const wm=(yan?34:27)*u,w0=(yan?9:7)*u;let cx,cy,R;if(yan){cx=W*.735;R=Math.min(H*.33,W*.19);cy=H*.545;koy(b,{left:pad,top:(H-b.offsetHeight)/2+16*u})}else{koy(b,{left:pad,top:g.ust+4*u});const a=b.offsetTop+b.offsetHeight+46*u,z=g.alt-30*u;R=Math.min(W*.5-pad*.6-wm-20*u,(z-a)/2-6*u);cx=W/2;cy=(a+z)/2}
      this.c_={cx,cy,R};const ha=a=>{const h=((a+Math.PI/2)/TAU*24%24+24)%24-.5,i=Math.floor(h),f=h-i,k=mix(d.hrs[(i+24)%24],d.hrs[(i+25)%24],f*f*(3-2*f))/mxh,q=Math.pow(k,.75),m=yum(seg(q,.30,.05));return[w0+(wm-w0)*q,rk('#7a2c6c').map((v,j)=>mix(v,rk(RG.turuncu)[j],m)),rk('#651f5a').map((v,j)=>mix(v,rk(RG.krem)[j],m))]};
      const ust=ha(-Math.PI/2);y.S([[-60,cy-R,w0]]).L(cx-R*.2,cy-R,w0);y.L(cx,cy-R,ust[0]);y.A(cx,cy,R,-Math.PI/2,Math.PI*1.5,ha);y.L(cx+R*.2,cy-R,w0);y.L(W+60,cy-R,w0);
      $$(this,'.wr-kd').forEach((e,i)=>{const a=i*Math.PI/2,k=R+wm+15*u;koy(e,{left:cx+k*Math.sin(a),top:cy-k*Math.cos(a)})});const h=$(this,'.wr-hal');koy(h,{left:cx,top:cy,width:R*1.5});$(h.parentNode?{el:h}:this,'b').style.fontSize=R*.62+'px'},
    arka(G){const c=this.c_;G.disk(c.cx,c.cy,c.R*.99,'#3d0836',{al:.55})}})}

  /* ---- bir numara: kuyruk "1" olur ---- */
  if(d.rank.length){const b=d.rank[0],BU=b.ad.toLocaleUpperCase('tr');
   ekle('birnumara','<div class="wr-bl wr-us">'+satir('<h2>'+sec(['Bu haftanın bir numarası','En çok vakit verdiğin ders','Bu hafta en çok onunlaydın'])+'</h2>',T0)+'</div><div class="wr-dp">'+satir('<b class="wr-dv">'+esc(b.ad)+'</b>',T0+.75,'',1)+satir('<p class="wr-by">'+uzunSure(b.m)+(d.min?', haftanın '+yuzde(Math.max(1,Math.round(b.m/d.min*100))):'')+'</p>',T0+.95)+'</div>',{sure:7,en:.42,ciz:1.5,zemin:RG.turuncu,kr:[RG.krem,RG.murdum],gecis:[RG.lila,RG.krem],kar:.7,
    ol(g,y){const{W,H,u,yan,pad}=g,dv=$(this,'.wr-dv');sigdir(dv,yan?W*.60:W-2*pad,yan?H*.30:H*.19);const dip=$(this,'.wr-dp'),ty=H-(H-g.alt)-dip.offsetHeight,b_=yan?Math.min(H*.072,W*.05):Math.min(W*.115,H*.056),yt=yan?g.ust+24*u:g.ust+$(this,'.wr-bl').offsetHeight+26*u,yb=yan?H*.80:ty-34*u-b_*2.4,xs=yan?W*.80:W*.61,r=b_*1.42,a0=-Math.PI*.735,ac=a0+Math.PI/2;
      const cx=xs-r,cy=yt+b_+r,sx=cx+r*Math.cos(a0),sy=cy+r*Math.sin(a0),L=(yan?Math.min(W*.16,H*.26):W*.30);
      const ax=sx-Math.cos(ac)*L,ay=sy-Math.sin(ac)*L;y.S([[-70,ay+(yan?H*.10:H*.06),b_]]).C(W*.10,ay+(yan?H*.10:H*.06),ax-Math.cos(ac)*L*.35,ay-Math.sin(ac)*L*.35,ax,ay,b_).L(sx,sy,b_).A(cx,cy,r,a0,0,b_).L(xs,yb,b_);const r2=b_*2.1;y.A(xs+r2,yb,r2,Math.PI,Math.PI/2,b_).L(W+70,yb+r2,b_);
      this.F=yan?H*.24:H*.13},
    arka(G,t){/* arkada iki yöne akan ders adı */const F=this.F,X=G.s,f='800 '+F+'px '+yazF(),k='akan';let q=X.c[k];if(!q){const c=document.createElement('canvas').getContext('2d');c.font=f;const w=c.measureText(BU).width+F*.35;q=X.c[k]=Object.assign(G.sah.doku(w,F*1.1,Math.min(G.px,1.5),g=>{g.font=f;g.fillStyle='#dc5b28';g.fillText(BU,0,F*.86)}),{w})}
      const n=Math.ceil(G.H*1.3/(F*.98));for(let i=-1;i<n;i++){const v=(G.T*(i%2?22:-22)*G.u+i*q.w*.37)%q.w;for(let x=-q.w*2+v;x<G.W*1.4;x+=q.w)G.dok(q,mT(x,i*F*.98-F*.2))}}})}

  /* ---- ilk beş: gün batımı katmanları ---- */
  if(d.rank.length>2){const T5=d.rank.slice(0,5),top=T5.reduce((a,r)=>a+r.m,0),RK=[[RG.kayisi,RG.gece],[RG.turuncu,RG.krem],['#a33a63',RG.krem],[RG.mor,RG.krem],[RG.gece,RG.krem]],R5=T5.map((_,i)=>RK[T5.length<5&&i===T5.length-1?4:i]);
   ekle('ilkbes','<div class="wr-bl wr-us">'+satir('<b class="wr-dv">'+(T5.length===5?'İlk beşin':'İlk '+['','','iki','üç','dört'][T5.length]+'ün')+'</b>',T0-.1)+'</div>'+T5.map((r,i)=>'<div class="wr-kat" style="color:'+R5[i][1]+'"><i>'+(i+1)+'</i><b>'+esc(r.ad)+'</b><span>'+saDk(r.m)+'</span></div>').join(''),{sure:6.8,en:.45,zemin:RG.krem,koyu:1,kr:[RG.turuncu,RG.murdum],gecis:[RG.kayisi,RG.gece],kar:0,
    ol(g,y){const{W,H,u,yan,pad}=g,bl=$(this,'.wr-bl');sigdir($(this,'.wr-dv'),yan?W*.4:(W-2*pad)*.74,yan?H*.15:H*.085);const y0=bl.offsetTop+bl.offsetHeight+(yan?26:34)*u,al=H-y0,mn=al/T5.length*.70,ek=al-mn*T5.length,K=$$(this,'.wr-kat');let Y=y0,oF=1e3;this.f=[];
      this.K=T5.map((r,i)=>{const h=mn+ek*r.m/top,b=K[i].querySelector('b'),no=K[i].querySelector('i'),sp=K[i].querySelector('span'),y1=Y;let F=Math.min(oF,clamp(h*.50,20*u,(yan?92:58)*u));const son5=i===T5.length-1?(H-g.alt)*.5:0;K[i].style.fontSize=F+'px';for(let q=0;q<20&&b.scrollWidth>b.clientWidth+1&&F>17;q++){F*=.93;K[i].style.fontSize=F+'px'}oF=F;koy(K[i],{top:y1+(h-son5)/2+(i?2:0)*u});const am=Math.min(15*u,h*.10);this.f.push(x=>y1+am*(Math.sin(x/W*(3.4+i*.7)+i*2.1)+.45*Math.sin(x/W*(8+i)+i)));Y+=h;return{y:y1,e:K[i]}});
      const w=(yan?22:19)*u;y.S([[-60,y0+80*u,w],[W*(yan?.44:.50),y0+88*u,w],[W*(yan?.56:.68),y0-(yan?34:30)*u,w],[W*(yan?.66:.83),y0-(yan?40:34)*u,w],[W*(yan?.76:.95),y0+60*u,w],[W+60,y0+90*u,w]])},
    e(t,i){return son(seg(t,.55+i*.05,1.25))},
    on(G,t){R5.forEach((r,i)=>{const e=G.SK?1:this.e(t,i);G.tepe('t'+i,this.f[i],r[0],{m:mT(0,(1-e)*(G.H-this.K[i].y+60*G.u))})})},
    yaz(t){this.K.forEach((k,i)=>{const e=SK_()?1:this.e(t,i);k.e.style.transform='translate3d(0,'+((1-e)*(this.g.H-k.y+60*this.g.u)).toFixed(1)+'px,0) translateY(-50%)'})}})}

  /* ---- sorular: optik form, her yuvarlak bir soru ---- */
  if(d.q&&d.q.n){const q=d.q,yz=Math.round(q.c/q.n*100),N=Math.min(q.n,3000);
   ekle('soru','<div class="wr-bl">'+satir('<h2>Bu hafta çözdüğün soru</h2>',T0)+satir('<b class="wr-dv" data-n="'+q.n+'" data-g="'+(T0+.05)+'">'+sayi(q.n)+'</b>',T0+.05)+'</div><div class="wr-dp">'+satir('<p class="wr-by">%'+yz+' isabet</p>',T0+.6)+satir('<p>'+[q.c+' doğru',q.w+' yanlış',...(q.b?[q.b+' boş']:[])].join(', ')+(q.n<=N?'. Her yuvarlak bir soru.':'.')+'</p>',T0+.7)+'</div>',{sure:7.2,en:.25,zemin:RG.lila,koyu:1,kr:[RG.turuncu,RG.murdum],gecis:[RG.turuncu,RG.murdum],kar:.0,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl'),dv=$(this,'.wr-dv'),dip=$(this,'.wr-dp');dv.textContent=sayi(q.n);sigdir(dv,yan?W*.36:W-2*pad,yan?H*.34:H*.19);let A;const w=(yan?15:12)*u;
      if(yan){koy(b,{left:pad,top:(H-b.offsetHeight-dip.offsetHeight-60*u)/2});koy(dip,{bottom:'auto',top:b.offsetTop+b.offsetHeight+14*u});A=[W*.47,g.ust+10*u,W-pad,H-70*u];y.S([[-60,H*.955,w],[W*.3,H*.945,w],[W*.7,H*.955,w],[W+60,H*.945,w]])}
      else{koy(b,{left:pad,top:g.ust+4*u});const yl=b.offsetTop+b.offsetHeight+18*u;A=[pad,yl+30*u,W-pad,H-(H-g.alt)-dip.offsetHeight-18*u];y.S([[-60,yl+4*u,w],[W*.3,yl-3*u,w],[W*.7,yl+5*u,w],[W+60,yl-2*u,w]])}
      const aw=A[2]-A[0],ah=A[3]-A[1];let c=Math.max(1,Math.round(Math.sqrt(N*aw/ah)));while(Math.ceil(N/c)*(aw/c)>ah&&c<400)c++;const s=Math.min(aw/c,ah/Math.ceil(N/c),(yan?64:52)*u),rw=Math.ceil(N/c),ox=yan?A[2]-c*s:A[0]+(aw-c*s)/2,oy=A[1]+(ah-rw*s)/2,v=new F32(N*4),r=rast(hafta+5);
      /* doğru, yanlış ve boşlar forma dağılır; oranlar tam olarak korunur */
      const D=[];for(let i=0;i<N;i++)D.push(i<Math.round(N*q.c/q.n)?0:i<Math.round(N*(q.c+q.w)/q.n)?1:2);for(let i=N-1;i>0;i--){const j=r()*(i+1)|0,t=D[i];D[i]=D[j];D[j]=t}
      for(let i=0;i<N;i++){const x=i%c,yy=Math.floor(i/c);v.set([ox+(x+.5)*s,oy+(yy+.5)*s,D[i],(yy/rw*.75+x/c*.25)],i*4)}this.v=v;this.s_=s;this.N=N},
    on(G,t){const X=G.s,gl=G.gl;if(!X.c.o)X.c.o={b:G.sah.buf(this.v)};const o=G.kul('optik');G.mat(o,[1,0,0,1,0,0]);gl.uniform1f(o.u.uPx,G.px);gl.uniform1f(o.u.uB,this.s_*.80);gl.uniform1f(o.u.uI,G.SK?2:seg(t,1.0,2.3)*1.15);gl.uniform3f(o.u.uK,...rk(RG.gece));gl.uniform3f(o.u.uK2,...rk(RG.turuncu));G.bag(X.c.o.b,o.a.a,4);gl.drawArrays(gl.POINTS,0,this.N)}})}

  /* ---- biten konular: onay işareti ve etiketler ---- */
  if(d.topics.length||d.rp+d.kart>0){const nT=d.topics.length,pek=[...(d.rp?[d.rp+' tekrar']:[]),...(d.kart?[d.kart+' kart']:[])],RN=[[RG.krem,RG.gece],[RG.kayisi,RG.gece],[RG.turuncu,RG.krem],[RG.lila,RG.gece],[RG.mor,RG.krem]];
   const G8=(nT?d.topics:[...pek,...(d.kart?['%'+d.kartOk+' doğru']:[])]).slice(0,10);
   ekle('konu','<div class="wr-bl">'+satir('<h2>'+(nT===1?'Bitirdiğin konu':nT?'Bu hafta bitirdiğin konu':'Bu hafta hatırladıkların')+'</h2>',T0)+satir('<b class="wr-dv" data-n="'+(nT||d.rp+d.kart)+'" data-g="'+T0+'">'+(nT||d.rp+d.kart)+'</b>',T0+.05)+'</div><div class="wr-cip">'+G8.map((t,i)=>'<span style="background:'+RN[i%5][0]+';color:'+RN[i%5][1]+'">'+esc(t)+'</span>').join('')+(nT>10?'<span style="background:none;color:'+RG.krem+'">ve '+(nT-10)+' konu daha</span>':'')+'</div>'+(nT&&pek.length?'<div class="wr-dp">'+satir('<p>'+pek.join(' ve ')+(d.kart?'la':'la')+' da pekiştirdin.</p>',T0+.9)+'</div>':''),{sure:6.8,en:.28,ciz:1.1,zemin:RG.murdum,kr:['#74245f','#651a52'],gecis:[RG.turuncu,RG.kayisi],kar:.6,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl'),dv=$(this,'.wr-dv'),c=$(this,'.wr-cip');sigdir(dv,yan?W*.32:W*.6,yan?H*.42:H*.21);const w=(yan?52:38)*u;
      if(yan){koy(b,{left:pad,top:(H-b.offsetHeight)/2-10*u});koy(c,{left:W*.46,right:pad,top:0});c.style.top=Math.max(g.ust+10*u,(H-c.offsetHeight)/2+6*u)+'px';y.S([[-70,H*.62,w],[W*.18,H*.66,w],[W*.36,H*.86,w],[W*.52,H*.62,w],[W*.80,H*.24,w],[W+70,H*.02,w]])}
      else{koy(b,{left:pad,top:g.ust+4*u});c.style.left=pad+'px';c.style.right=pad+'px';const a=b.offsetTop+b.offsetHeight+16*u,z=($(this,'.wr-dp')?$(this,'.wr-dp').offsetTop:g.alt)-16*u;c.style.top=a+Math.max(0,(z-a-c.offsetHeight)*.42)+'px';y.S([[-70,H*.56,w],[W*.14,H*.60,w],[W*.38,H*.76,w],[W*.60,H*.58,w],[W*.90,H*.34,w],[W+80,H*.20,w]])}
      {const bos=yan?H*.70:(($(this,'.wr-dp')?$(this,'.wr-dp').offsetTop:g.alt)-b.offsetTop-b.offsetHeight-40*u)*.94;for(let f=(yan?36:27)*u;f>13;f*=.95){c.style.fontSize=f+'px';if(c.offsetHeight<=bos)break}if(yan)c.style.top=Math.max(g.ust+10*u,(H-c.offsetHeight)/2+6*u)+'px';else{const a=b.offsetTop+b.offsetHeight+18*u,z=($(this,'.wr-dp')?$(this,'.wr-dp').offsetTop:g.alt)-16*u;c.style.top=a+Math.max(0,(z-a-c.offsetHeight)*.45)+'px'}}this.E=[...c.children]},
    yaz(t){this.E.forEach((e,i)=>{const k=SK_()?1:sek(seg(t,T0+.35+i*.07,.75)),a=(i%2?1:-1)*(1.4+i%3*.7);e.style.transform='scale('+k.toFixed(3)+') rotate('+(a*(2-k)).toFixed(2)+'deg)';e.style.opacity=clamp(k*3)})}})}

  /* ---- deneme: kuyruk dağa dolanarak zirveye çıkar ---- */
  if(d.den.length){const e=d.den[0],f=d.denF,nt=Math.round(e.n*100)/100,bs=(String(nt).split('.')[1]||'').length;
   ekle('deneme','<div class="wr-bl">'+satir('<h2>'+(d.den.length>1?d.den.length+' denemenin en iyisi':'Denemede çıktığın zirve')+'</h2>',T0)+satir('<b class="wr-dv"><span data-n="'+nt+'" data-b="'+bs+'" data-g="'+T0+'">'+sayi(nt,2)+'</span><small>net</small></b>',T0+.05)+satir('<p class="wr-by">'+esc([e.e.tp,e.e.ad].filter((x,i,a)=>x&&!(i&&String(x).includes(a[0]))).join(', ')||'Deneme')+', '+tarih(e.e.d)+'</p>',T0+.25)+(f!=null&&Math.abs(f)>=.5?satir('<p>'+(f>0?'Önceki denemelerinin ortalamasından '+sayi(f,1)+' net yukarıda.':'Önceki ortalaman '+sayi(e.n-f,1)+' netti. Zirveye giden yol düz çıkmaz.')+'</p>',T0+.35):'')+'</div>',{sure:6.8,en:.5,ciz:1.5,zemin:RG.kayisi,koyu:1,kendi:1,kr:[RG.turuncu,RG.krem],gecis:[RG.krem,RG.turuncu],kar:1,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl');$$(this,'[data-n]').forEach(x=>x.textContent=sayi(nt,2));sigdir($(this,'.wr-dv'),yan?W*.40:W-2*pad,yan?H*.26:H*.16);koy(b,yan?{left:pad,top:H*.22}:{left:pad,top:g.ust+4*u});b.style.maxWidth=yan?W*.42+'px':'';
      const ax=yan?W*.72:W*.56,ay=yan?H*.23:Math.max(H*.47,b.offsetTop+b.offsetHeight+62*u),yb=H*1.02,B=yan?Math.min(W*.30,H*.62):W*.66,s=(x,t)=>[ax+x*B,mix(ay,yb,t)];this.a={ax,ay,B};
      this.dag=[s(0,0),s(.30,.27),s(.40,.40),s(.72,.68),s(1.06,1),s(-1.06,1),s(-.66,.66),s(-.42,.36),s(-.24,.22)];this.gol=[s(0,0),s(.30,.27),s(.40,.40),s(.72,.68),s(1.06,1),s(.10,1),s(.22,.74),s(.02,.52),s(.12,.30)];
      this.kar1=[s(0,0),s(.30,.27),s(.33,.31),s(.20,.27),s(.13,.35),s(.02,.27),s(-.10,.36),s(-.17,.26),s(-.30,.32),s(-.24,.22)];this.kar2=[s(0,0),s(.30,.27),s(.33,.31),s(.20,.27),s(.13,.35),s(.09,.31),s(.10,.17)];
      this.f=x=>H*(yan?.90:.905)+u*(12*Math.sin(x/W*4.1)+5*Math.sin(x/W*9+1));this.f2=x=>H*(yan?.82:.80)+u*(20*Math.sin(x/W*3.3+4)+8*Math.sin(x/W*7.1));
      /* dağa dolanan yol: ön yarım turlar önde, arka yarım turlar arkada */
      const tur=5,w0=(yan?21:17)*u,w1=(yan?10:8)*u,rr=Y=>Math.max(0,(Y-ay)/(yb-ay))*B*.93+4*u,yA=mix(ay,yb,.90),P=y.sar(ax,rr,yA,mix(ay,yb,.27),tur,w0,w1,1);y.S([[-70,H*.955,w0],[Math.min(ax-rr(yA)-20*u,W*.10),yA+rr(yA)*.10,w0],...P,[ax+B*.03,ay+(yb-ay)*.12,w1],[ax-B*.02,ay-12*u,w1*1.1],[ax+B*.30,ay-48*u,w1*1.4],[W+70,ay-66*u,w1*2]]);this.tur=tur},
    arka(G){const a=this.a;G.disk(yanX(G)?G.W*.72:G.W*.5,a.ay+G.H*.12,Math.min(G.W*.36,G.H*.30),'#ffcba3',{});G.tepe('f2',this.f2,'#e58a62')},
    on(G,t){const u=G.u,a=this.a;for(let k=1;k<this.tur;k+=2)G.ana('h'+k,'h'+(k+1));G.cokgen('d',this.dag,RG.mor);G.cokgen('g',this.gol,'#5a3f9c');G.cokgen('k',this.kar1,'#fffaf3');G.cokgen('k2',this.kar2,RG.lila);
      G.ana(null,'h1');for(let k=2;k<this.tur;k+=2)G.ana('h'+k,'h'+(k+1));G.ana('h'+this.tur,null);G.tepe('f',this.f,RG.krem)}})}

  /* ---- uçuşlar: küre ve çevresinden dolanan kuyruk ---- */
  if(d.uc.length){const A=(window.StudoraAirData||{}).airports||{},U=d.uc.map(r=>{const[a,b]=r.route.split('-');return A[a]&&A[b]?{a:yer(A[a].lat,A[a].lon),b:yer(A[b].lat,A[b].lon),ad:A[b].name,r}:null}).filter(Boolean);
   if(U.length){const km=U.reduce((s,x)=>s+6371*Math.acos(clamp(x.a[0]*x.b[0]+x.a[1]*x.b[1]+x.a[2]*x.b[2],-1,1)),0),S_=[...new Set(U.map(x=>x.ad))],sn=d.uc.reduce((a,r)=>a+(+r.sec||0),0)/60,o=U.reduce((a,x)=>[a[0]+x.a[0]+x.b[0],a[1]+x.a[1]+x.b[1],a[2]+x.a[2]+x.b[2]],[0,0,0]),yw=Math.atan2(o[0],o[2]),pt=Math.atan2(o[1],Math.hypot(o[0],o[2]));
   ekle('ucus','<div class="wr-bl">'+satir('<h2>'+(U.length===1?'Bir uçuşta aldığın yol':U.length+' uçuşta aldığın yol')+'</h2>',T0)+satir('<b class="wr-dv"><span data-n="'+Math.round(km)+'" data-g="'+T0+'">'+sayi(Math.round(km))+'</span><small>km</small></b>',T0+.05)+'</div><div class="wr-dp">'+satir('<p class="wr-by">'+esc(liste(S_.slice(0,4)))+(S_.length>4?' ve '+(S_.length-4)+' şehir daha':'')+'</p>',T0+.4)+satir('<p>Havada '+uzunSure(sn)+' çalıştın.</p>',T0+.5)+'</div>',{sure:6.8,en:.35,ciz:1.3,zemin:RG.mor,kendi:1,kr:[RG.turuncu,RG.krem],gecis:[RG.krem,RG.lila],kar:.4,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl'),dip=$(this,'.wr-dp');$$(this,'[data-n]').forEach(x=>x.textContent=sayi(Math.round(km)));sigdir($(this,'.wr-dv'),yan?W*.40:W-2*pad,yan?H*.26:H*.16);koy(b,yan?{left:pad,top:H*.22}:{left:pad,top:g.ust+4*u});const a=b.offsetTop+b.offsetHeight,z=dip.offsetTop,cx=yan?W*.72:W/2,cy=yan?H*.53:(a+z)/2,R=yan?Math.min(H*.34,W*.21):Math.min(W*.40,(z-a)/2-20*u);this.ko={cx,cy,R};
      const w=(yan?17:14)*u;const P=y.sar(cx,()=>R*1.04,cy+R*.40,cy-R*.52,3,w,w,1);y.S([[-70,cy+R*.52,w],[cx-R*.72,cy+R*.47,w],...P.slice(0,-1),[W+70,cy-R*.62,w]])},
    on(G,t){const k=this.ko,gl=G.gl,X=G.s;G.ana('h1','h2');G.disk(k.cx,k.cy,k.R*.985,'#6a4db4');if(!X.c.n)X.c.n=(v=>({b:G.sah.buf(v),n:v.length/4}))(kure(U));const o=G.kul('kure');G.mat(o,mC(mT(k.cx,k.cy),mS(k.R)));const a=-yw+(G.SK?0:.25*Math.sin(G.T*.25)),b=pt*.9,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b);
      gl.uniformMatrix3fv(o.u.uM,false,[ca,sb*sa,-cb*sa,0,cb,sb,sa,-sb*ca,cb*ca]);gl.uniform1f(o.u.uPx,G.px);gl.uniform1f(o.u.uB,k.R/52);gl.uniform3f(o.u.uK,...rk(RG.krem));gl.uniform3f(o.u.uK2,...rk(RG.kayisi));G.bag(X.c.n.b,o.a.a,4);gl.drawArrays(gl.POINTS,0,X.c.n.n);G.ana(null,'h1');G.ana('h2',null)}})}}

  /* ---- arkadaşlar: aynı pistte yarışan kuyruklar ---- */
  if(d.fr){const en_=5;let A=d.fr.L.slice(0,en_);if(!A.some(x=>x.ben))A=[...d.fr.L.slice(0,en_-1),d.fr.L.find(x=>x.ben)];const mx=A[0].m,s=d.fr.s;
   ekle('arkadas','<div class="wr-bl">'+satir('<h2>Arkadaşlarının arasında</h2>',T0)+satir('<b class="wr-dv">'+s+'. sıra</b>',T0+.05)+satir('<p class="wr-by">'+(s===1?'Bu hafta kimse seni geçemedi.':'Önündeki '+esc(d.fr.L[s-2].ad)+' ile aranda '+saDk(d.fr.L[s-2].m-d.min)+' var.')+'</p>',T0+.25)+'</div>'+A.map(x=>'<div class="wr-yrs'+(x.ben?' wr-ben':'')+'"><b>'+esc(x.ad)+'</b> <span>'+saDk(x.m)+'</span></div><span class="wr-yuz'+(x.ben?' wr-ben':'')+'">'+(x.foto?'<img alt="" src="'+esc(x.foto)+'">':esc((x.ben?(ad||'S'):x.ad).charAt(0).toLocaleUpperCase('tr')))+'</span>').join(''),{sure:7,en:.4,zemin:RG.krem,koyu:1,kr:[RG.turuncu,RG.murdum],gecis:[RG.lila,RG.turuncu],kar:0,
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl');sigdir($(this,'.wr-dv'),yan?W*.34:W-2*pad,yan?H*.28:H*.16);koy(b,yan?{left:pad,top:(H-b.offsetHeight)/2+10*u}:{left:pad,top:g.ust+4*u});b.style.maxWidth=yan?W*.34+'px':'';const x0=yan?W*.43:pad,x1=W-pad,yT=yan?g.ust+16*u:b.offsetTop+b.offsetHeight+22*u,yB=g.alt,h=Math.min((yB-yT)/A.length,(yan?150:118)*u),y0=yT+((yB-yT)-h*A.length)/2,F=$$(this,'.wr-yuz'),E=$$(this,'.wr-yrs'),r=Math.min(h*.29,34*u);this.r=r;
      this.A=A.map((a,i)=>{const Y=y0+h*i+h*.64,en=x1-x0-r,l=Math.max(r*2.2,en*Math.pow(a.m/mx,.9));koy(E[i],{left:x0,top:Y-r-8*u});koy(F[i],{width:2*r,height:2*r,fontSize:r*.86,left:-r,top:-r});return{x0,Y,l,e:F[i],ben:a.ben}});const w=18*u;y.S([[-60,H+90*u,w],[W/2,H+120*u,w],[W+60,H+90*u,w]])},
    p(t,i){return SK_()?1:yum(seg(t,.9+i*.05,1.7))},
    on(G,t){this.A.forEach((a,i)=>{const p=this.p(t,i),w=this.r*.60;G.kuy('y'+i,()=>{const y=Yol();y.S([[a.x0-(G.yan?0:0),a.Y,w]]).L(a.x0+a.l,a.Y,w);return y.N},{r:a.ben?[RG.turuncu,RG.murdum]:['#c9b7ee','#b49ee4'],b:Math.max(.02,p),uc:-.01,sal:a.ben?2.5*G.u:2.5*G.u})})},
    yaz(t){this.A.forEach((a,i)=>{const p=this.p(t,i);a.e.style.transform='translate3d('+(a.x0+a.l*p).toFixed(1)+'px,'+a.Y.toFixed(1)+'px,0)'})}})}

  /* ---- kişilik: doruk ---- */
  const KR={gece:[RG.gece,RG.kayisi,'#43105f'],sabah:[RG.lila,'#fff1d6','#b8a1e6'],soru:[RG.kayisi,RG.krem,'#ffa76c'],derin:[RG.gece,RG.lila,'#43105f'],istikrar:[RG.murdum,RG.turuncu,'#651a52'],hsonu:[RG.mor,RG.kayisi,'#6a4db4'],sprint:[RG.lila,RG.krem,'#b8a1e6'],isinma:[RG.kayisi,RG.krem,'#ffa76c']}[P.k],acik=['sabah','soru','sprint','isinma'].includes(P.k);
  ekle('kisilik','<div class="wr-bl wr-us">'+satir('<h2>Bu haftaki çalışma kişiliğin</h2>',T0)+'</div><div class="wr-dp'+'">'+satir('<b class="wr-dv">'+P.n.split(' ').join(' ')+'</b>',T0+.95,'',1)+satir('<p class="wr-by">'+P.d+'</p>',T0+1.15)+'</div>',{sure:9.6,en:1,ciz:1.2,zemin:KR[0],koyu:acik,kr:[RG.turuncu,RG.murdum],gecis:[RG.turuncu,RG.krem],kar:.8,
    ol(g,y){const{W,H,u,yan,pad}=g,dip=$(this,'.wr-dp'),dv=$(this,'.wr-dv'),h2=$(this,'.wr-bl');dv.textContent='';const kel=P.n.split(' ');dv.innerHTML=esc(P.n);{const mw=yan?W*.46:W-2*pad;if(sigdir(dv,mw,H*.22)<(yan?H*.115:H*.062)&&kel.length>1)dv.innerHTML=esc(kel.slice(0,-1).join(' '))+'<br>'+esc(kel[kel.length-1])}
      if(yan){dip.classList.remove('wr-ko');sigdir(dv,W*.46,H*.22);dip.style.maxWidth=W*.46+'px';dip.style.bottom=H*.27+'px';koy(h2,{top:dip.offsetTop-h2.offsetHeight-6*u});const X=W*.745,k=Math.min(W*.40,H*.62)/470;this.p={X,Y:H*.58,k,r:Math.min(H*.39,W*.24)};this.f=x=>H*.90+u*(10*Math.sin(x/W*4+1)+4*Math.sin(x/W*9));y.S([[-70,H*.97,24*u],[X-k*300,H*.90,26*u],[X-k*60,H*.93,30*u],[X+k*230,H*.80,30*u],[Math.min(W-34*u,X+k*330),H*.56,30*u],[W+70,H*.44,28*u]])}
      else{dip.classList.add('wr-ko');sigdir(dv,W-2*pad,H*.13);const yr=dip.offsetTop-40*u,ty=h2.offsetTop+h2.offsetHeight,bos=yr-ty,k=Math.min(W*.86/470,bos*.86/ (330+110));this.p={X:W/2,Y:yr-k*150,k,r:Math.min(W*.44,bos*.44)};this.f=x=>yr+u*(10*Math.sin(x/W*4.4+.6)+4*Math.sin(x/W*10));y.S([[-70,yr-10*u,20*u],[W*.18,yr+20*u,22*u],[W*.5,yr+30*u,24*u],[W*.84,yr-22*u,25*u],[W*.955,yr-bos*.30,24*u],[W+70,yr-bos*.52,24*u]])}},
    arka(G,t){const p=this.p,e=G.SK?1:sek(seg(t,.75,1.3)),q=1+(G.SK?0:.012*Math.sin(G.T*2.9));G.disk(p.X,p.Y,Math.max(1,p.r*e*q),KR[1],{R:p.r*2.7,ara:p.r*.26,faz:G.SK?0:-G.T*.16,hal:.95*clamp(e),hr:KR[2]})},
    on(G,t){const p=this.p,e=G.SK?1:sek(seg(t,1.05,1.35)),a=G.SK?1:clamp(seg(t,1.95,.5)),d1=G.SK?0:(1-son(seg(t,1.95,.55)))*-190;panda(G,{x:p.X,y:p.Y+(1-e)*p.k*620,k:p.k,govde:1,aks:P.k,ay:d1,aa:a,ky:1+.05*(1-seg(t,2.1,.5))*(t>2.05?1:0)});G.tepe('f',this.f,RG.krem)}});

  /* ---- yeni hafta ---- */
  {const O=oneriler(d),KB=[[RG.krem,RG.gece],[RG.kayisi,RG.gece],[RG.lila,RG.gece]];ekle('oneri','<div class="wr-bl">'+satir('<b class="wr-dv">Yeni hafta</b>',T0-.1)+satir('<b class="wr-dv">için</b>',T0)+'</div><div class="wr-krtl">'+O.map((o,i)=>'<div class="wr-onr" style="background:'+KB[i][0]+';color:'+KB[i][1]+'">'+((innerWidth/innerHeight>1.05?i===O.length-1:i===0)?'<i class="wr-pt">'+patiSvg+'</i><i class="wr-pt">'+patiSvg+'</i>':'')+'<b>'+esc(o[0])+'</b><p>'+esc(o[1])+'</p></div>').join('')+'</div>',{sure:8.6,en:.4,zemin:RG.mor,kr:[RG.turuncu,RG.murdum],gecis:[RG.kayisi,RG.krem],kar:.7,cik:'sag',
    ol(g,y){const{W,H,u,yan,pad}=g,b=$(this,'.wr-bl'),c=$(this,'.wr-krtl'),D=$$(this,'.wr-dv');const F=Math.min(...D.map(e=>{e.style.fontSize='100px';return(yan?W*.42:W*.62)/e.offsetWidth*100}),yan?H*.17:H*.10);D.forEach(e=>e.style.fontSize=F+'px');koy(b,{left:pad,top:g.ust+(yan?H*.03:4*u)});
      c.style.left=pad+'px';c.style.right=pad+'px';c.style.top='0px';const bos=(g.alt-b.offsetTop-b.offsetHeight-60*u)*(yan?.9:.84);for(let q=yan?1.15:1.32;q>.8;q-=.06){c.style.setProperty('--ku',q);if(c.offsetHeight<=bos)break}const a=b.offsetTop+b.offsetHeight+(yan?34:30)*u,z=g.alt;c.style.top=(yan?Math.max(a,(a+z-c.offsetHeight)/2+10*u):Math.max(a,Math.min(z-c.offsetHeight,a+(z-a-c.offsetHeight)*.45)))+'px';this.E=[...c.children];const k1=yan?this.E[this.E.length-1]:this.E[0],kx=c.offsetLeft+k1.offsetLeft+k1.offsetWidth,ky=c.offsetTop+k1.offsetTop,k=(yan?.44:.33)*u;this.p={X:(yan?c.offsetLeft+k1.offsetLeft+k1.offsetWidth*.72:kx-92*u),Y:ky-k*66,k};
      $$(this,'.wr-pt').forEach((e,i)=>koy(e,{width:80*k,height:86*k,left:this.p.X-c.offsetLeft-k1.offsetLeft+(i?1:-1)*k*150-40*k,top:-k*26}));const w=22*u;y.S([[-70,H-26*u,w],[W*.3,H-6*u,w],[W*.7,H-20*u,w],[W+70,H-4*u,w]])},
    e(t,i){return SK_()?1:sek(seg(t,.95+i*.08,1.15))},
    on(G,t){const p=this.p,e=this.e(t,0),q=G.SK?1:sek(seg(t,1.75,.9));panda(G,{x:p.X,y:p.Y+(1-e)*300*G.u+(1-q)*p.k*320,k:p.k,by:3})},
    yaz(t){this.E.forEach((x,i)=>{const e=this.e(t,i);x.style.transform='translate3d(0,'+((1-e)*300*this.g.u).toFixed(1)+'px,0)';x.style.opacity=clamp(e*4)});const q=SK_()?1:son(seg(t,1.9,.55));$$(this,'.wr-pt').forEach(x=>x.style.transform='scale('+q.toFixed(3)+')')}})}

  /* ---- son: panda kartını uzatıyor ---- */
  ekle('son','<div class="wr-son"><div class="wr-krt"></div><i class="wr-pt">'+patiSvg+'</i><i class="wr-pt">'+patiSvg+'</i><div class="wr-yan"><div class="wr-sn">'+satir('<b class="wr-dv">Kartın</b>',T0+.3)+satir('<b class="wr-dv">hazır</b>',T0+.4)+'</div><div class="wr-hv" role="group" aria-label="Kartın rengi"></div><div class="wr-dg"><button type="button" class="wr-p" data-is="pay">Paylaş</button><button type="button" class="wr-s" data-is="bas">Baştan izle</button></div></div></div>',{sure:9,fin:1,en:.7,ciz:1.2,zemin:RG.turuncu,kr:[RG.krem,RG.murdum],gecis:[RG.murdum,RG.kayisi],kar:.9,
    ol(g,y){const{W,H,u,yan,pad}=g,k=$(this,'.wr-krt'),s=$(this,'.wr-son'),yn=$(this,'.wr-yan'),D=$$(this,'.wr-dv');let kh,kw,X,Y;
      if(yan){const F=Math.min(...D.map(e=>{e.style.fontSize='100px';return W*.34/e.offsetWidth*100}),H*.20);D.forEach(e=>e.style.fontSize=F+'px');kh=Math.min(H-g.ust-g.sab-H*.20,W*.62);kw=kh*9/16;X=W*.70-kw/2;Y=H-g.sab-Math.max(24*u,H*.055)-kh;koy(yn,{left:pad,top:0,width:Math.min(W*.42,460*u)});yn.style.top=(H-yn.offsetHeight)/2+10*u+'px'}
      else{koy(yn,{left:pad,width:W-2*pad,top:0});const yh=yn.offsetHeight,ust=g.ust+Math.min(H*.10,80*u);kh=Math.min(g.alt-yh-14*u-ust,(W-2*pad)*.86*16/9);kw=kh*9/16;X=(W-kw)/2;Y=ust+(g.alt-yh-14*u-ust-kh)*.5;yn.style.top=(Y+kh+14*u)+'px'}
      koy(k,{left:X,top:Y,width:kw,height:kh});const q=kw*.56/470;this.p={X:X+kw/2,Y:Y-q*62,k:q};this.k_=k;this.kY=H-Y;$$(this,'.wr-pt').forEach((e,i)=>koy(e,{width:80*q,height:86*q,left:X+kw/2+(i?1:-1)*q*160-40*q,top:Y-q*24}));this.pt=$$(this,'.wr-pt');
      const w=(yan?24:19)*u,r=X+kw;y.S([...(yan?[[-70,H*.965,w],[W*.30,H*.955,w],[X-70*u,H*.90,w]]:[[-70,Y+kh*.80,w],[X-10*u,Y+kh*.76,w]]),[X+kw*.4,Y+kh*.70,w],[r-10*u,Y+kh*.56,w],[Math.min(W-w*1.4-6,r+(yan?120:14)*u),Y+kh*.36,w*1.3],[Math.min(W-w*1.55-4,r+(yan?150:16)*u),Y+kh*.17,w*1.55],[Math.min(W-w*1.5-4,r+(yan?138:12)*u),Y+kh*.04,w*1.5]])},
    e(t){return SK_()?1:sek(seg(t,.9,1.3))},
    arka(G,t){const p=this.p;G.disk(p.X,p.Y+this.kY*.36,1,RG.turuncu,{R:Math.hypot(G.W,G.H)*.8,ara:70*G.u,faz:G.SK?0:-G.T*.12,hal:.75,hr:'#dd5d2a'})},
    on(G,t){const p=this.p,e=this.e(t),q=G.SK?1:sek(seg(t,1.7,.95));panda(G,{x:p.X,y:p.Y+(1-e)*this.kY+(1-q)*p.k*330,k:p.k,aks:P.k,by:3})},
    yaz(t){const e=this.e(t),y='translate3d(0,'+((1-e)*this.kY).toFixed(1)+'px,0)';this.k_.style.transform=y;const q=SK_()?1:son(seg(t,1.85,.6));this.pt.forEach(x=>{x.style.transform=y+' scale('+q.toFixed(3)+')'})}});
  return L}
let SAKIN=false;const SK_=()=>SAKIN,yanX=G=>G.yan;

/* ====================================================================
   PAYLAŞIM KARTI — 1080×1920, filmdeki panda ve kuyrukla aynı çizimler
   ==================================================================== */
const HAVA={gece:{ad:'Gece',c:RG.gece,z:RG.gece,y:RG.krem,d:RG.kayisi,t:RG.krem,ky:RG.gece,k:[RG.turuncu,'#7a2c6c']},lila:{ad:'Lila',c:RG.lila,z:RG.lila,y:RG.gece,d:'#fff1d6',t:RG.krem,ky:RG.gece,k:[RG.turuncu,RG.murdum]},kayisi:{ad:'Kayısı',c:RG.kayisi,z:RG.kayisi,y:RG.gece,d:'#ffe3c4',t:RG.gece,ky:RG.krem,k:[RG.turuncu,RG.murdum]}};
/* kuyruğun düz tuvaldeki hali: sahnedeki gölgelendiriciyle aynı hesap (tüylü kenar, tutamlı halka, gölge) */
function kuyrukCiz(g,N,c1,c2,br){const z=serit(N,c1,c2),o=z.o,n=z.n,F=z.f,ph=i=>o[i*28+6],kr=x=>x-Math.floor(x),uc=x=>Math.abs(kr(x)-.5)*2,ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
  const yer2=q=>{let a=0,b=n-1;q=clamp(q,0,F);while(b-a>1){const m=(a+b)>>1;ph(m)<=q?a=m:b=m}const t=clamp((q-ph(a))/((ph(b)-ph(a))||1)),j=a*28+14,k=b*28+14;return[mix(o[j],o[k],t),mix(o[j+1],o[k+1],t),mix(o[j+2],o[k+2],t),mix(o[j+3],o[k+3],t)]},P=(q,v)=>{const p=yer2(q);return[p[0]+p[2]*v,p[1]+p[3]*v]},
    en=(q,v)=>{const x=q*1.28,e=v>0?0:.41,t=kr(x*1.05+e),X=x*5.3+e*3,f=kr(X);return .885+.08*t*t*(1-ss(.78,1,t))+.095*f*(1-ss(.66,1,f))*1.45*(.40+.75*kr(Math.sin(Math.floor(X)*12.9898+e*7)*43758.5453))-.03+.024*Math.sin(x*.83+e*7)},zi=v=>.62*uc(v*2.45+.18)+.38*uc(v*5.2+.55),dol_=(L,r)=>{g.beginPath();L.forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();g.fillStyle=r;g.fill()};
  const K=[];for(let q=0;q<=F;q+=.022)K.push(P(q,en(q,1)));for(let q=F;q>=0;q-=.022)K.push(P(q,-en(q,-1)));
  if(br){g.beginPath();K.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.lineJoin='round';g.strokeStyle=br[0];g.lineWidth=br[1]*2;g.stroke()}
  dol_(K,c1);g.save();g.beginPath();K.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.closePath();g.clip();
  for(let b=.57-2;b<F+1;b+=2){const L=[];for(let v=-1.05;v<=1.051;v+=.035)L.push(P(b+.25*(1-v*v)+.24*zi(v),v));for(let v=1.05;v>=-1.051;v-=.035)L.push(P(b+.86+.25*(1-v*v)+.24*zi(v),v));dol_(L,c2)}
  /* gölge: ışığın gelmediği yan */
  let A=[],B=[],yn=0;const bit=()=>{if(A.length>1)dol_([...A,...B.reverse()],'rgba(45,1,70,.17)');A=[];B=[]};for(let q=0;q<=F;q+=.05){const p=yer2(q),l=Math.hypot(p[2],p[3])||1,d=(p[2]*-.47+p[3]*-.88)/l,s=d>0?-1:1,x=q*1.28,v=(-.26-.06*Math.sin(x*2.7)-.13*(uc(x*5.3+.3)-.5))/d;if(Math.abs(v)>=1.05||s!==yn){bit();yn=s;if(Math.abs(v)>=1.05)continue}A.push(P(q,v));B.push(P(q,s*1.06))}bit();g.restore()}
function kartCiz(cv,d,hv,E){const W=1080,H=1920,g=cv.getContext('2d'),V=HAVA[hv],P=persona(d);if(cv.width!==W){cv.width=W;cv.height=H}g.setTransform(1,0,0,1,0,0);g.fillStyle=V.z;g.fillRect(0,0,W,H);
  const F=(w,px,f)=>{g.font=w+' '+px+'px '+(f||E.dsp)},yaz=(s,x,y,w,px,col,al,f,mx)=>{F(w,px,f);while(mx&&g.measureText(s).width>mx&&px>18){px-=2;F(w,px,f)}g.fillStyle=col;g.textAlign=al||'left';g.fillText(s,x,y);return g.measureText(s).width},dar=(s,x,y,px,col)=>{F(800,px);g.fillStyle=col;g.textAlign='left';for(const h of s){g.fillText(h,x,y);x+=g.measureText(h).width-px*.05}return x},f1=x=>1412+16*Math.sin(x/1080*4.6+.4)+8*Math.sin(x/1080*10),tepe=(f,r)=>{g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=12)g.lineTo(x,f(x));g.lineTo(W,H);g.closePath();g.fillStyle=r;g.fill()};
  g.textBaseline='alphabetic';const px=690,py=1204,k=1.14;
  yuv(g,px,py-10,346,V.d);
  /* süre: kuyruk rakamların arasından geçer */
  {const x=Math.floor(d.min/60),m=d.min%60,S=[...(x?[[String(x),'saat']]:[]),...(m||!x?[[String(m),'dakika']]:[])],pf=S.length>1?352:420,sat=pf*.80,y0=292+pf*.72,w=30;
    const G2=S.map((q,i)=>{F(800,pf);let X=60;const y=y0+i*sat;return{y,b:q[1],h:[...q[0]].map(h=>{const a=g.measureText(h).width,o={h,x:X,m:X+a/2,a};X+=a-pf*.05;return o}),s:X}}),y=Yol(),c=i=>G2[i].y-pf*.36;
    const N=[[W+60,c(0)-pf*.10,w]];[...G2[0].h].reverse().forEach((o,j)=>N.push([o.m,c(0)+(j%2?.12:-.05)*pf,w]));if(G2[1]){N.push([-90,c(0)+20,w],[-150,(c(0)+c(1))/2,w],[-90,c(1)+10,w]);G2[1].h.forEach((o,j)=>N.push([o.m,c(1)+(j%2?.10:-.10)*pf,w]));N.push([W*.72,c(1)+pf*.05,w],[W+70,c(1)-pf*.05,w])}else N.push([-80,c(0)+40,w]);y.S(N);
    kuyrukCiz(g,y.N,V.k[0],V.k[1],[V.z,7]);G2.forEach(z=>{const e=dar(z.h.map(o=>o.h).join(''),60,z.y,pf,V.y);
      /* birim yazısı: kuyruğun üstünde kalsın diye zemin renginde ince kenar */F(800,62);g.lineJoin='round';g.strokeStyle=V.z;g.lineWidth=16;g.textAlign='left';g.strokeText(z.b,e+26,z.y);g.fillStyle=V.y;g.fillText(z.b,e+26,z.y)})}
  g.save();g.translate(px,py);g.scale(k,k);pandaCiz(g,{aks:P.k,govde:1});g.restore();tepe(f1,V.t);
  /* üst bilgi */
  if(E.logo){g.save();g.beginPath();if(g.roundRect)g.roundRect(64,64,88,88,24);else g.rect(64,64,88,88);g.clip();g.drawImage(E.logo,64,64,88,88);g.restore()}
  yaz('Studora',E.logo?176:64,124,800,46,V.y);yaz(aralik(d.from,d.to),W-64,122,700,34,V.y,'right',E.ui);yaz((E.ad?E.ad+', ':'')+'bu hafta',64,246,750,44,V.y,'left',E.dsp);
  yaz(P.n,60,1578,800,112,V.ky,'left',E.dsp,W-120);
  const B=[];if(d.rank[0])B.push([d.rank[0].ad,'bir numaram']);if(d.q&&d.q.n)B.push([sayi(d.q.n),'soru']);if(d.topics.length)B.push([String(d.topics.length),'biten konu']);if(d.seri>1)B.push([d.seri+' gün','seri']);if(!B.length)B.push([d.act+' gün','masa başında']);
  const S3=B.slice(0,3),gen=S3.length===3?[.46,.27,.27]:S3.length===2?[.6,.4]:[1];let x=64;S3.forEach((b,i)=>{const w=(W-128)*gen[i];yaz(b[0],x,1700,800,60,V.ky,'left',E.dsp,w-30);yaz(b[1],x,1746,650,31,V.ky,'left',E.ui,w-26);x+=w});
  yaz(E.host,64,1850,750,38,V.ky,'left',E.dsp);yaz('YKS ve KPSS çalışma günlüğün',W-64,1850,600,28,V.ky,'right',E.ui);
  if(hv==='gece'){const r=rast(41);for(let i=0;i<90;i++){const z=r();g.fillStyle='rgba(255,255,255,'+(.5+.5*r()).toFixed(2)+')';g.beginPath();g.arc(r()*W,r()*1380,1.6+4.4*z*z,0,7);g.fill()}}}
const kartE=async()=>{const st=getComputedStyle(document.documentElement);const E={dsp:yazF(),ui:st.getPropertyValue('--f-ui').trim()||'system-ui,sans-serif',ad:adim(),host:location.host&&/studora/.test(location.host)?location.host.replace(/^www\./,''):'studora.com.tr',logo:null};
  E.logo=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=window.WR_LOGO||'logo.png?v=3';setTimeout(()=>r(null),2500)});return E};
async function shareWeek(d,hv,hazir){try{   /* hazir: son sayfada önceden üretilmiş görsel */
    let b=hazir&&await hazir;if(!b){if(!d||!d.per)d=wkCalc(d.from,d.to);
      const c=document.createElement('canvas');c.width=1080;c.height=1920;kartCiz(c,d,hv||'gece',await kartE());b=await new Promise(r=>c.toBlob(r,'image/png'))}if(!b)return toast('Görsel oluşturulamadı');
    const f=new File([b],'studora-haftam.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Haftalık özetim'});return}catch(e){if(e&&e.name==='AbortError')return}}
    const url=URL.createObjectURL(b),ov=el('<img alt="Haftalık özet kartın" src="'+url+'"><span>Görsele basılı tutarak da kaydedebilirsin</span><div class="wr-r"><a href="'+url+'" download="studora-haftam.png">İndir</a><button type="button">Kapat</button></div>','wr-sh');
    ov.setAttribute('role','dialog');ov.setAttribute('aria-label','Paylaşım görseli');ov.querySelector('button').onclick=()=>{ov.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)};['pointerdown','pointerup','keydown'].forEach(t=>ov.addEventListener(t,e=>e.stopPropagation()));
    (document.querySelector('.wr')||document.body).append(ov);ov.querySelector('a').focus()
  }catch(e){console.warn('Özet kartı',e);toast('Görsel oluşturulamadı')}}

/* Sadece oturum sahibinin özet değerlerini aktar. Ham kayıtlar ve arkadaş verileri
   ana uygulamada kalır. İsim, dilek ve sayılar adres çubuğuna yazılmaz. */
function yearEndData(range){
  const w=wkCalc(range.from,range.to,false);
  const minutes=k=>Math.max(0,Math.round(Number(S.days[k])||0));
  const active=Object.keys(S.days||{}).filter(k=>/^2026-\d\d-\d\d$/.test(k)&&k<=range.to&&minutes(k)>0).sort();
  const first=active[0],q=w.q;
  const name=adim()||String(S.u||'').trim().split(/\s+/)[0].slice(0,20)||'Dostum';
  return {name,lastDay:range.lastDay,first,initial:first?minutes(first):0,N:active.length,
    full:active.reduce((sum,k)=>sum+minutes(k),0),
    d:{per:w.per,min:w.min,best:w.best,act:w.act,prev:w.prev,peak:w.peak,sess:w.sess,longest:w.longest,
      rank:w.rank.slice(0,5).map(({ad,m})=>({ad,m})),topicCount:w.topics.length,topic:w.topics[0],
      q:q&&q.n>0?{n:q.n,c:q.c,w:q.w,b:q.b}:null,
      exam:w.den.length?{type:w.den[0].e.tp,net:w.den[0].n}:null,kart:w.kart,rp:w.rp,
      flights:w.uc.length,flightMinutes:Math.round(w.uc.reduce((a,b)=>a+(+b.sec||0),0)/60),seri:w.seri}};
}
function openYearEnd(range,reuseHistory=false){
  const uid=auth?.currentUser?.uid;
  if(!uid||!S)return;
  const root=document.createElement('dialog'),frame=document.createElement('iframe');
  const focus=document.activeElement,overflow=document.body.style.overflow;
  const title='Yılbaşı özel haftalık özeti';
  root.className='wr';root.setAttribute('aria-label',title);
  root.style.cssText='position:fixed;inset:0;z-index:2147483646;width:100%;height:100%;max-width:none;max-height:none;overflow:hidden;margin:0;padding:0;border:0;border-radius:0;background:#123cfc;color:white';
  root.innerHTML='<div style="display:grid;place-items:center;height:100%"><span role="status">Özetin hazırlanıyor…</span><button type="button" aria-label="Özeti kapat" style="position:absolute;top:max(18px,env(safe-area-inset-top));right:18px;background:transparent;color:white;font-size:30px;width:48px;height:48px">×</button></div>';
  let closed=false,watchUser,timer,pushed=false;
  function close(){
    if(closed)return;
    closed=true;clearTimeout(timer);watchUser?.();
    window.removeEventListener('popstate',close);
    frame.remove();root.close?.();root.remove();document.body.style.overflow=overflow;
    if(pushed&&history.state?.wrYear)history.back();
    focus?.focus?.({preventScroll:true});
  }
  let settled=false;
  function failed(){
    if(closed||settled)return;
    if(!S||auth.currentUser?.uid!==uid)return close();
    settled=true;clearTimeout(timer);frame.remove();
    const panel=root.querySelector('[role=status]');
    let total=0,count=0;
    for(let i=0;i<7;i++){
      const m=Math.max(0,Math.round(Number(S.days?.[addD(range.from,i)])||0));
      total+=m;if(m)count++;
    }
    panel.style.cssText='text-align:center;padding:24px;line-height:1.6;color:white';
    panel.innerHTML='<div>'+aralik(range.from,range.to)+'</div><strong style="font-size:clamp(28px,6vw,64px);color:inherit">'+uzunSure(total)+'</strong><div>'+count+' gün çalıştın</div><p>Yılbaşı hikâyesi açılamadı.</p>';
    const retry=document.createElement('button');
    retry.type='button';retry.textContent='Hikâyeyi yeniden dene';
    retry.style.cssText='margin-top:16px;padding:12px 24px;border-radius:30px;background:#c0ff36;color:#101322';
    retry.onclick=()=>{if(closed||auth.currentUser?.uid!==uid)return;
      const reuse=pushed;pushed=false;close();openYearEnd(range,reuse)};
    panel.append(retry);
  }
  root.querySelector('button').onclick=close;
  root.oncancel=e=>{e.preventDefault();close()};
  frame.title=title;frame.allowFullscreen=true;
  frame.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;visibility:hidden';
  frame.onerror=failed;
  frame.addEventListener('studora-year-ready',ready);
  frame.onload=ready;
  function ready(){
    if(closed||settled)return;
    if(!S||auth.currentUser?.uid!==uid)return close();
    try{
      const start=frame.contentWindow.startStudoraYear;
      if(typeof start!=='function')return failed();
      start(yearEndData(range),close,sakin());
      clearTimeout(timer);root.firstElementChild.remove();frame.style.visibility='visible';settled=true;frame.focus();
    }catch(e){console.warn('Yılbaşı özeti',e);failed()}
  };
  frame.src='yilbasi-2027/index.html?v=2';
  document.body.append(root);document.body.style.overflow='hidden';
  if(root.showModal)root.showModal();else root.setAttribute('open','');
  try{if(!reuseHistory)history.pushState({wrYear:1},'');pushed=true}catch(e){}
  window.addEventListener('popstate',close);
  watchUser=auth.onAuthStateChanged(user=>{if(user?.uid!==uid)close()});
  timer=setTimeout(failed,12000);
  root.append(frame);
}

/* ---------- açılış ---------- */
const dosya=(u,ok)=>new Promise(r=>{if(ok())return r();const s=document.createElement('script');s.src=u;s.onload=s.onerror=()=>r();document.head.append(s)});
function openWrapped(range){
  if(document.querySelector('.wr'))return;
  if(range.yearEnd&&range.to==='2026-12-30')return openYearEnd(range);
  SES.uyan();   /* dokunuşun içinde: tarayıcılar sesi ancak böyle açar */
  if(!document.getElementById('wr-css')){const s=document.createElement('style');s.id='wr-css';s.textContent=CSS;document.head.append(s)}
  const d=wkCalc(range.from,range.to),root=el('','wr');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label','Haftalık özet');root.tabIndex=-1;
  const odak=document.activeElement,ov=document.body.style.overflow;document.body.style.overflow='hidden';document.body.append(root);root.focus({preventScroll:true});
  let R=null,kapali=false,E=null;
  const SK=sakin();if(root.animate)root.animate(SK?[{opacity:0},{opacity:1}]:[{opacity:0,transform:'scale(1.04)'},{opacity:1,transform:'none'}],{duration:SK?200:520,easing:'cubic-bezier(.22,.72,.18,1)'});
  const kapat=()=>{if(kapali)return;kapali=true;document.removeEventListener('keydown',tus,true);document.removeEventListener('visibilitychange',gor);removeEventListener('popstate',geri);removeEventListener('resize',boy);SES.kapat();
    if(history.state&&history.state.wr)history.back();document.body.style.overflow=ov;const bit=()=>{if(R)R.son();root.remove();try{odak&&odak.focus&&odak.focus({preventScroll:true})}catch(e){}};
    const ty=root.style.transform||'none';if(root.animate){const a=root.animate(SK?[{opacity:1},{opacity:0}]:[{opacity:1,transform:ty},{opacity:0,transform:'translateY(9%) scale(.95)'}],{duration:SK?160:340,easing:'cubic-bezier(.4,0,.6,1)',fill:'forwards'});a.onfinish=bit;setTimeout(bit,600)}else bit()};
  const gor=()=>R&&R.gizle(document.hidden),geri=()=>{if(!kapali)kapat()};let bt=0;const boy=()=>{clearTimeout(bt);bt=setTimeout(()=>R&&R.olc(),120)};
  function tus(e){if(e.target.closest&&e.target.closest('.wr-sh')){if(e.key==='Escape')e.target.closest('.wr-sh').remove();e.stopPropagation();return}const b=e.target.closest&&e.target.closest('.wr button');
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();kapat()}else if(!R)return;else if(e.key==='ArrowRight'){e.preventDefault();R.git(R.st.i+1)}else if(e.key==='ArrowLeft'){e.preventDefault();R.git(R.st.i-1)}
    else if((e.key===' '||e.key==='k')&&!b){e.preventDefault();R.dur(!root.classList.contains('wr-t'))}else if(e.key==='m'||e.key==='M')root.querySelector('.wr-ses').click()
    else if(e.key==='Tab'){const F=[...root.querySelectorAll('.wr-top button,.wr-pg.wr-on button')].filter(x=>!x.closest('[inert]')),i=F.indexOf(document.activeElement);if(!F.length)return;e.preventDefault();F[(i+(e.shiftKey?-1:1)+F.length)%F.length].focus()}}
  /* dokunma: kısa = ileri/geri · basılı tut = durdur · yana kaydır · aşağı kaydır = kapat */
  let px=0,py=0,at=0,hT=0,bas=false,sur=false;
  root.addEventListener('pointerdown',e=>{SES.uyan();if(e.target.closest('button,a,.wr-sh')||e.button>0)return;px=e.clientX;py=e.clientY;at=e.timeStamp||1;bas=false;sur=false;clearTimeout(hT);hT=setTimeout(()=>{if(!sur){bas=true;R&&R.dur(true)}},230);try{root.setPointerCapture(e.pointerId)}catch(x){}});
  root.addEventListener('pointermove',e=>{if(!at||bas)return;const dx=e.clientX-px,dy=e.clientY-py;if(!sur&&Math.hypot(dx,dy)>10){sur=true;clearTimeout(hT)}if(sur&&dy>0&&Math.abs(dx)<dy){const y=dy*.55;root.style.transform='translate3d(0,'+y+'px,0) scale('+(1-Math.min(.10,y/2600))+')';root.style.borderRadius='28px'}});
  const birak=()=>{if(root.style.transform&&root.animate&&!kapali){const a=root.style.transform;root.style.transform='';root.animate([{transform:a},{transform:'none'}],{duration:320,easing:'cubic-bezier(.22,.72,.18,1)'}).onfinish=()=>{root.style.borderRadius=''}}};
  root.addEventListener('pointerup',e=>{if(!at)return;clearTimeout(hT);const dx=e.clientX-px,dy=e.clientY-py;at=0;if(bas){bas=false;R&&R.dur(false);return}
    if(sur){if(dy>90&&Math.abs(dx)<dy)return kapat();birak();if(Math.abs(dx)>46&&Math.abs(dx)>Math.abs(dy)&&R)R.git(R.st.i+(dx<0?1:-1),{dokun:1});return}
    if(!R)return;if(root.classList.contains('wr-t'))return R.dur(false);const s=R.sayfa[R.st.i],sol=e.clientX<Math.min(root.clientWidth*.28,360);if(s.fin&&!sol)return;R.git(R.st.i+(sol?-1:1),{dokun:1})});
  root.addEventListener('pointercancel',()=>{clearTimeout(hT);at=0;if(bas){bas=false;R&&R.dur(false)}birak()});
  root.addEventListener('contextmenu',e=>{if(!e.target.closest('.wr-sh'))e.preventDefault()});
  document.addEventListener('keydown',tus,true);document.addEventListener('visibilitychange',gor);addEventListener('resize',boy);
  if(!window.WR_ONIZLEME)try{history.pushState({wr:1},'');addEventListener('popstate',geri)}catch(e){}
  SES.ac();
  const f=yazF(),yazi=document.fonts&&document.fonts.load?Promise.all([document.fonts.load('800 100px '+f,'0123456789ğşİ'),document.fonts.load('750 30px '+f,'Haftağşıöü')]).catch(()=>{}):null;
  Promise.race([Promise.all([yazi,d.uc.length?dosya('air/data.js?v=2',()=>window.StudoraAirData):null]),new Promise(r=>setTimeout(r,2600))]).then(async()=>{if(kapali)return;
    R=oynat(d,root,kapat);if(window.WR_TEST)window.WR=R;R.basla();
    /* son sayfadaki kart */
    const son=R.sayfa[R.n-1],kt=son.el.querySelector('.wr-krt'),hvK=son.el.querySelector('.wr-hv'),cv=document.createElement('canvas');cv.width=1080;cv.height=1920;cv.setAttribute('role','img');cv.setAttribute('aria-label','Paylaşım kartın');kt.append(cv);let hv='gece',cizili='',png=null;
    /* kart, bir önceki sayfa durulunca çizilir; paylaşılacak görsel de son sayfada beklerken hazırlanır: ne film takılır ne düğme bekletir */
    const ciz=()=>{if(!E||kapali||cizili===hv)return;try{kartCiz(cv,d,hv,E);cizili=hv;png=null}catch(e){console.warn('Özet kartı',e)}},hazirla=()=>{ciz();return png=png||new Promise(r=>cv.toBlob(r,'image/png'))};let zz=0;
    R.sayfa[R.n-2].gir_=()=>setTimeout(ciz,2200);son.gir_=()=>{ciz();clearTimeout(zz);zz=setTimeout(()=>{if(!kapali&&R.st.i===R.n-1&&cizili)hazirla()},2600)};
    E=await kartE();if(kapali)return;if(R.st.i>=R.n-2)ciz();
    Object.keys(HAVA).forEach(k=>{const b=document.createElement('button');b.type='button';b.style.setProperty('--c',HAVA[k].c);b.setAttribute('aria-label',HAVA[k].ad+' rengi');b.setAttribute('aria-pressed',String(k===hv));b.onclick=()=>{hv=k;[...hvK.children].forEach(x=>x.setAttribute('aria-pressed',String(x===b)));ciz();clearTimeout(zz);zz=setTimeout(()=>!kapali&&hazirla(),500)};hvK.append(b)});
    son.el.querySelector('[data-is=pay]').onclick=async e=>{const b=e.currentTarget;b.disabled=true;R.dondur(true);try{await shareWeek(d,hv,hazirla())}finally{R.dondur(false);b.disabled=false}};
    son.el.querySelector('[data-is=bas]').onclick=()=>R.git(0)}).catch(e=>{console.warn('Haftalık özet',e);kapat();toast('Haftalık özet açılamadı')})}

window.openWrapped=openWrapped;window.shareWeek=shareWeek;if(window.WR_ONIZLEME)window.wrMuzik=m=>SES.degis(m);window.wkPreview=(a,b)=>wkCalc(a,b);
})();
