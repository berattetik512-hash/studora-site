/* Studora: Haftalık program
   Pano masaüstünde haftayı, küçük ekranda seçili günün derslerini listeler.
   Saatler görünümünde boşluk seçimi, süre ayarı ve sürükle-bırak aynı kayıtlara bağlıdır.
   Veri: S.hp = {v:2, a:ilk saat, b:son saat, c:[{i, d:gün 0-6, h:başlangıç (kesirli saat), n:saat ya da u:dakika, s:ders ya da "x:…", tp:konu, ds:ders, nm:ad, count}]} */
(()=>{
const DS=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'],DN=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'],DY=['Pazartesi’yi','Salı’yı','Çarşamba’yı','Perşembe’yi','Cuma’yı','Cumartesi’yi','Pazar’ı'],AYU=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
/* ekstralar: [kimlik, ad, kısa ad, renk] */
const EX=[['x:paragraf','Paragraf','Parag\u00ADraf','#f08c00'],['x:soru','Soru çözümü','Soru','#1c7ed6'],['x:deneme','Deneme','Dene\u00ADme','#e03131'],['x:tekrar','Tekrar','Tek\u00ADrar','#0c8599'],
  ['x:kitap','Kitap okuma','Kitap','#ae3ec9'],['x:genel','Genel','Genel','#7048e8'],['x:diger','Diğer','Diğer','#868e96'],['x:mola','Mola','Mola','#868e96']];
const pad=n=>String(n).padStart(2,'0'),hh=x=>endT(x,0);
const ft=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' sa'):r+' dk'};
/* dar yerde: 1 sa · 1,5 sa · 75 dk */
const kt=u=>u>=60&&u%30===0?String(u/60).replace('.',',')+' sa':u<120?u+' dk':ft(u);
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const kis=(v,a,b)=>Math.max(a,Math.min(b,v));
const hp=()=>{if(!S.hp||S.hp.v!==2||!Array.isArray(S.hp.c))S.hp={v:2,a:8,b:23,c:[]};return S.hp};
const AB={'Matematik':'Mat','Geometri':'Geo','Biyoloji':'Biyo','Coğrafya':'Coğ','Felsefe':'Fels','Din Kültürü':'Din','Edebiyat':'Edeb','Psikoloji':'Psiko','Sosyoloji':'Sosyo','İngilizce':'İng','Vatandaşlık':'Vatan','Güncel Bilgiler':'Gün\u00ADcel'};
/* dar sütundaki ad: bilinen kısaltma, yoksa heceden bölünebilen ad (Ders-hane) */
const hece=w=>w.replace(/([aeıioöuüâîû][^aeıioöuüâîû\s]*?)(?=[^aeıioöuüâîû\s]?[aeıioöuüâîû])/gi,'$1\u00AD');
const short=n=>{n=n.trim();if(AB[n])return AB[n];const m=n.match(/^(.*?)[-\s]*(\d)$/);if(m)return (AB[m[1]]||m[1].slice(0,6))+' '+m[2];return n.length<6?n:hece(n.split(' ')[0].slice(0,14))};
const info=s=>{if(String(s).startsWith('x:')){const e=EX.find(x=>x[0]===s)||EX[6];return{n:e[1],k:e[2],c:e[3],x:1}}
  const o=(typeof SUBJ!=='undefined'?SUBJ:[]).find(x=>x.id===s);const n=o?o.n:'Ders';return{n,k:short(n),g:o?o.g:'',c:typeof col==='function'?col(s):'#7048e8'}};
/* bloğun görünen adı: Diğer bloklarına verilen ad, Soru çözümü ve Tekrar'da seçilen ders */
const DSX=['x:soru','x:tekrar'];
const dsName=b=>{if(!b.ds||!DSX.includes(b.s))return '';const o=(typeof SUBJ!=='undefined'?SUBJ:[]).find(x=>x.id===b.ds);return o?o.n:''};
const binfo=b=>{const f=info(b.s);if(b.s==='x:diger'&&b.nm){const n=String(b.nm);return{...f,n,k:short(n)}}const dn=dsName(b);if(dn)return{...f,n:f.n+' · '+dn,ad:f.n,dn,dk:short(dn)};return f};
const week=()=>{const dow=(new Date().getDay()+6)%7,mon=addD(today(),-dow);return DS.map((_,i)=>addD(mon,i))};
const suan=()=>{const n=new Date();return n.getHours()*60+n.getMinutes()};
const doneOn=(k,s)=>(S.log||[]).filter(e=>e.d===k&&(s==null||e.s===s)).reduce((a,e)=>a+(+e.m||0),0)+(k===today()&&S.run?Math.floor(timerSegments().reduce((sum,x)=>sum+(s==null||x.s===s?x.ms:0),0)/60000):0);
/* h kesirli saat olabilir. Çakışmalar tam dakika üzerinden hesaplanır. */
const counts=b=>b.s!=='x:mola'&&(b.s!=='x:diger'||b.count!==false);
const mn=b=>b.u||b.n*60;
const setU=(b,u)=>{if(u%60===0){b.n=u/60;delete b.u}else{b.n=Math.ceil(u/60);b.u=u}};
const endT=(h0,u)=>{const t=Math.round(h0*60)+u;return pad(Math.floor(t/60))+':'+pad(t%60)};
const sa=t=>endT(t/60,0),ara=(t,u)=>sa(t)+' – '+sa(t+u);
const startMin=b=>Math.round(b.h*60),endMin=b=>startMin(b)+mn(b);
const gunun=d=>hp().c.filter(b=>b.d===d),toplam=d=>gunun(d).filter(counts).reduce((a,b)=>a+mn(b),0);
function free(d,h,u,skip){
  const t=Math.round(h*60);
  return t>=0&&u>0&&t+u<=1440&&!hp().c.some(b=>b!==skip&&b.d===d&&t<endMin(b)&&t+u>startMin(b))
}
/* t anından sonraki bloğa (ya da günün sonuna) kadar kaç dakika boş */
const bosluk=(d,t,skip)=>Math.min(hp().b*60-t,...hp().c.filter(b=>b.d===d&&b!==skip&&endMin(b)>t).map(b=>Math.max(0,startMin(b)-t)));
/* dokunulan yer: saatin başı ya da o saatin içinde biten bloğun sonu */
function yuva(d,dk){const bas=Math.floor(dk/60)*60;let t=bas;for(const b of hp().c)if(b.d===d&&endMin(b)<=dk&&endMin(b)>bas)t=Math.max(t,endMin(b));return t}
/* t'den sonraki ilk kullanılabilir boşluk (en az 15 dk) */
function ilkBos(d,t){const P=hp();t=Math.max(t,P.a*60);
  for(const b of P.c.filter(b=>b.d===d&&endMin(b)>t).sort((x,y)=>x.h-y.h)){if(startMin(b)-t>=15)return t;t=Math.max(t,endMin(b))}
  return P.b*60-t>=15?t:null}
/* sürüklerken: istenen saate en yakın, u dakikanın sığdığı yer; 1,5 saatten uzaksa dolu sayılır */
function yakin(d,t,u,skip){const P=hp(),a=P.a*60,z=Math.max(a,P.b*60-u),ok=x=>x>=a&&x<=z&&free(d,x/60,u,skip);t=kis(t,a,z);if(ok(t))return t;
  let en=null;for(const b of P.c)if(b.d===d&&b!==skip)for(const x of [endMin(b),startMin(b)-u])if(ok(x)&&(en==null||Math.abs(x-t)<Math.abs(en-t)))en=x;
  return en!=null&&Math.abs(en-t)<=90?en:null}

/* Sitedeki ders renginden yalnızca renk açısı alınır (OKLCH): bütün dersler aynı parlaklıkta durur, sarı ile mor yan yana sırıtmaz */
const TON=new Map();
function ton(c){let v=TON.get(c);if(v)return v;let r=.5,g=.5,b=.5;const m=/^hsl\((-?[\d.]+)[, ]+([\d.]+)%[, ]+([\d.]+)%/.exec(c);
  if(m){const H=+m[1],s=m[2]/100,l=m[3]/100,f=n=>{const k=(n+H/30)%12;return l-s*Math.min(l,1-l)*Math.max(-1,Math.min(k-3,9-k,1))};r=f(0);g=f(8);b=f(4)}
  else{const x=parseInt(String(c).slice(1),16)||0;r=(x>>16&255)/255;g=(x>>8&255)/255;b=(x&255)/255}
  const q=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;r=q(r);g=q(g);b=q(b);
  const x=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),y=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),z=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
  const A=1.9779984951*x-2.428592205*y+.4505937099*z,B=.0259040371*x+.7827717662*y-.808675766*z;
  v='--h:'+((Math.atan2(B,A)*180/Math.PI+360)%360).toFixed(1)+';--k:'+(Math.hypot(A,B)<.04?0:1);TON.set(c,v);return v}

const sim=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const SIM={
  nokta:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>',
  esit:sim('<rect x="3.2" y="5" width="4.4" height="14" rx="1.7"/><rect x="9.8" y="5" width="4.4" height="14" rx="1.7"/><rect x="16.4" y="5" width="4.4" height="14" rx="1.7"/>'),
  tek:sim('<path d="M3.6 7v10M20.4 7v10"/><rect x="7.4" y="5" width="9.2" height="14" rx="2.4"/>'),
  saat:sim('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  cop:sim('<path d="M4 7h16M9 7V4h6v3M6.500 7l1 13h9l1-13M10 11v5M14 11v5"/>'),
  arti:sim('<path d="M12 5v14M5 12h14"/>'),eksi:sim('<path d="M5 12h14"/>'),tik:sim('<path d="m5 12.5 4.500 4.500L19 7.500"/>'),
  oynat:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.2v13.6a1 1 0 0 0 1.500.86l11-6.800a1 1 0 0 0 0-1.720l-11-6.800A1 1 0 0 0 8 5.200z"/></svg>'};
const dug=(cls,ic,ad,f)=>{const b=h('button',{type:'button',class:cls,'aria-label':ad,onclick:f});b.innerHTML=ic;return b};

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk','data-g':'home'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa';
const araD=h('button',{type:'button',class:'hp-ra','aria-label':'Görünen saatleri ayarla',onclick:()=>aralik()});
const gorD=dug('hp-ib hp-gor','','',()=>esitle(HE<.5)),menD=dug('hp-ib',SIM.nokta,'Program seçenekleri',()=>menu());
const gun=DS.map((d,i)=>h('button',{type:'button',class:'hp-gun','data-d':i},[h('span',{class:'hp-gk'},[h('small',{text:d}),h('b')]),h('span',{class:'hp-gu'},[h('b',{text:DN[i]}),h('small')])]));
/* Her sütun üst üste dört katmandır: renkli şerit, kart, uzun yazı, kısa yazı. Gün açılıp kapanırken yalnızca katmanların görünürlüğü ve sütunun eni değişir;
   blokların kendisine dokunulmaz (yavaş telefonlarda da akıcı kalsın). */
const kat=DS.map(()=>['sr','kr','uy','ky'].map(k=>h('div',{class:'hp-kt '+k}))),kol=DS.map((_,i)=>h('div',{class:'hp-kol','data-d':i},kat[i]));
const saat=h('div',{class:'hp-sa','aria-hidden':'true'}),simE=h('b'),simC=h('i',{class:'hp-simdi'}),oyD=dug('hp-oy',SIM.oynat,'Sayaçta başlat',e=>{e.stopPropagation();const b=hp().c.find(x=>x.i===oyD.dataset.i);if(b)startTimer(sayacDers(b),b.tp)});
const alan=h('div',{class:'hp-al'},[saat,...kol]),iz=h('div',{class:'hp-iz'},[h('div',{class:'hp-bs'},[h('i'),...gun]),alan]),nott=h('p',{class:'hp-not',hidden:''});
const kutu=h('section',{class:'hp-w'},[iz,nott]);
const ek=h('aside',{class:'hp-ek','aria-label':'Programa ekle'}),silC=h('div',{class:'hp-sil'});silC.innerHTML=SIM.cop+'<span>Silmek için bırak</span>';
const body=h('div',{class:'hp'},[kutu]);
const page=h('div',{class:'pg hide',id:'p-hafta'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Hedef ve Plan'})]),h('div',{class:'in'},[h('h1',{class:'lt',text:'Hedef ve Plan'}),body])]);
$('#app .nav').before(page);PG.push('hafta');DEEP.push('hafta');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});
const burada=()=>location.hash==='#hafta';

/* işaretli boş saat, taşırken ineceği yer ve farenin üstünde durduğu saat aynı kutunun üç hâli */
const imC=h('div',{class:'hp-im'},[h('b'),h('small')]),onC=h('div',{class:'hp-im on'}),uzC=h('div',{class:'hp-im uz'},[h('b'),h('small')]);
const yerles=(el,d,t,u,yer=kol[d])=>{el.style.setProperty('--t',(t-hp().a*60)/60);el.style.setProperty('--u',u/60);if(el.parentNode!==yer)yer.append(el)};

/* ---------- genişlikler: seçilen gün açılır, ötekiler aynı anda daralır (kesilebilir yay hareketi) ---------- */
let GEN=false,DAR=false,ORTA=false,YAN=false,EN=0,SH=40,PAY=10,KD=24,KG=170,KE=45;
const F=[0,0,0,0,0,0,0],V=[0,0,0,0,0,0,0],HF=[0,0,0,0,0,0,0],son=[];let E=0,VE=0,HE=0,OD=0,kare=0,tz=0;
const op=v=>v<=0?'0':v>=1?'1':v.toFixed(3);
function uygula(){
  for(let i=0;i<7;i++){const f=GEN?1:F[i]*(1-E),y=GEN?1:f+E,w=GEN?'':(KD+f*(KG-KD)+E*(KE-KD)).toFixed(2)+'px',k=w+f.toFixed(3)+y.toFixed(3);
    if(son[i]===k)continue;son[i]=k;const [sr,kr,uy,ky]=kat[i],[gk,gu]=gun[i].children,yz=op(f*2-1);
    gun[i].style.width=kol[i].style.width=w;kol[i].style.borderRadius=(8+6*y).toFixed(1)+'px';
    sr.style.opacity=op(1-y);kr.style.opacity=op(y);kr.style.left=kr.style.right=(3*f).toFixed(2)+'px';uy.style.opacity=gu.style.opacity=yz;ky.style.opacity=op(GEN?0:E*2-1);gk.style.opacity=op(1-f*2.4)}}
function yay(){if(kare)return;tz=performance.now();const W=12.5;
  const adim=z=>{const dt=kis((z-tz)/1000,.004,.034),q=Math.exp(-W*dt);tz=z;let bitti=true;
    const s=(x,v,hd)=>{const d=x-hd,t=(v+W*d)*dt;x=hd+(d+t)*q;v=(v-W*t)*q;if(Math.abs(x-hd)>.0012||Math.abs(v)>.02)bitti=false;return[x,v]};
    for(let i=0;i<7;i++)[F[i],V[i]]=s(F[i],V[i],HF[i]);[E,VE]=s(E,VE,HE);
    if(bitti){yerine();return}uygula();kare=requestAnimationFrame(adim)};
  kare=requestAnimationFrame(adim)}
function yerine(){cancelAnimationFrame(kare);kare=0;for(let i=0;i<7;i++){F[i]=HF[i];V[i]=0}E=HE;VE=0;uygula()}
function git(){if(RM||GEN||!burada())yerine();else yay();durum()}
function odak(i,hatirla=true){OD=i;for(let j=0;j<7;j++)HF[j]=j===i?1:0;HE=0;if(hatirla)LS('gun');git();
  if(IM&&IM.d!==i){const t=ilkBos(i,IM.t)??ilkBos(i,0);if(t==null){IM=null;panel(false);toast(DN[i]+' dolu')}else IM={d:i,t};imCiz();ekUst();gorun()}
  davet()}
function esitle(v){HE=v?1:0;LS(v?'hafta':'gun');if(!v)for(let j=0;j<7;j++)HF[j]=j===OD?1:0;git();davet()}
const LS=v=>{try{if(v)localStorage.setItem('hp.gor',v);else return localStorage.getItem('hp.gor')}catch(e){}return ''};
function durum(){const es=HE>.5;gorD.innerHTML=es?SIM.tek:SIM.esit;gorD.setAttribute('aria-label',es?'Tek günü büyüt':'Yedi günü eşit göster');
  gorD.hidden=!timetable||GEN;iz.classList.toggle('od',!GEN&&!es);gun.forEach((g,i)=>{const on=!GEN&&!es&&i===OD;g.classList.toggle('on',on);g.setAttribute('aria-pressed',String(on));kol[i].classList.toggle('acik',GEN||es||on)})}
const acik=d=>GEN||HE>.5||OD===d;

/* ekrana sığdır: saatlerin boyu, sütunların eni */
function olc(){const W=iz.clientWidth;if(!W)return false;const R=document.documentElement,P=hp(),rows=Math.max(1,P.b-P.a);
  const yan=R.dataset.dv==='p',gen=yan||(W-42-7*4)/7>=68,sw=gen?42:28,ic=W-sw-7*4;
  if(yan!==YAN||!ek.isConnected){YAN=yan;ek.classList.remove('ac');ACIK=false;ek.inert=!yan;(yan?body:$('#app')).append(ek);body.classList.toggle('yan',yan);ekCiz()}
  if(gen!==GEN){GEN=gen;iz.classList.toggle('gen',gen);body.classList.toggle('gen',gen);son.length=0;durum()}
  KD=ic<290?21:24;iz.classList.toggle('kucuk',KD<24);KE=ic/7;KG=ic-6*KD;iz.style.setProperty('--fw',(GEN?KE:KG).toFixed(1)+'px');iz.style.setProperty('--ke',KE.toFixed(1)+'px');
  const ust=alan.getBoundingClientRect().top-page.getBoundingClientRect().top+page.scrollTop+PAY,alt=yan?40:92,sh=kis(Math.floor((page.clientHeight-ust-alt)/rows),gen?56:52,gen?76:68),dar=gen&&ic/7<98,en=gen?Math.round(ic/7):0,deg=sh!==SH||dar!==DAR||en!==EN;EN=en;
  if(dar!==DAR){DAR=dar;iz.classList.toggle('dar',dar)}iz.classList.toggle('orta',ORTA=gen&&!dar&&ic/7<112);iz.classList.toggle('cokdar',gen&&ic/7<82);
  SH=sh;iz.style.setProperty('--hs',sh+'px');uygula();return deg}
new ResizeObserver(()=>{if(S&&burada()&&olc())ciz()}).observe(body);

/* ---------- çizim ---------- */
let IM=null,SEL=null,TAB=null,SURE=60,ACIK=false,MOLA=null,NEW=null,justDragged=0;
/* bloğun dört parçası: b kart (düğme), s şerit, u uzun yazı, k kısa yazı */
const EL=new Map(),parca=(i,f)=>{const L=EL.get(i);if(L)[L.b,L.s,L.u,L.k].forEach(f)},isaretle=(i,c,v)=>parca(i,e=>e.classList.toggle(c,v)),kart=i=>EL.get(i)?.b;
const kaydet=()=>{try{save()}catch(e){}ciz()};
/* bloğun çalışma kaydındaki karşılığı */
const kayit=b=>[...(b.ds&&DSX.includes(b.s)?[b.ds]:[]),b.s==='x:tekrar'?'tekrar':b.s];
const sayacDers=b=>b.ds&&DSX.includes(b.s)?b.ds:!String(b.s).startsWith('x:')||(counts(b)&&typeof TIMER_EXTRA!=='undefined'&&TIMER_EXTRA.some(x=>x[0]===b.s))?b.s:'';
/* gün gün: bir dersin çalışılan süresi o dersin bloklarına sırayla dağıtılır */
function dolan(W,t){const o=new Map();
  for(let d=0;d<7&&W[d]<=t;d++){const kal={};
    for(const b of gunun(d).sort((x,y)=>x.h-y.h)){if(b.s==='x:mola')continue;let g=mn(b);
      for(const id of kayit(b)){if(!(id in kal))kal[id]=doneOn(W[d],id);const x=Math.min(g,kal[id]);kal[id]-=x;g-=x}
      o.set(b.i,1-g/mn(b))}}
  return o}
function ciz(){if(!S)return;const P=hp(),W=week(),t=today(),ti=W.indexOf(t),su=suan(),rows=Math.max(1,P.b-P.a);
  /* özet */
  const plan=DS.reduce((a,_,i)=>a+toplam(i),0),done=W.filter(k=>k<=t).reduce((a,k)=>a+doneOn(k),0);
  const progress=dolan(W,t);paintSummary(W,plan,done,progress);
  if(inBoard()){paintBoard(progress);return}
  araD.innerHTML=SIM.saat+'<span>'+hh(P.a)+' – '+hh(P.b)+'</span>';
  /* saatler */
  if(saat.dataset.k!==P.a+'-'+P.b){saat.dataset.k=P.a+'-'+P.b;saat.replaceChildren(...Array.from({length:rows+1},(_,r)=>h('span',{style:'--t:'+r,text:pad(P.a+r)})),simE);iz.style.setProperty('--rows',rows)}
  olc();
  /* günler */
  const say={};(typeof visible==='function'?visible():[]).forEach(s=>{(say[s.n]=say[s.n]||new Set()).add(s.g)});
  gun.forEach((g,i)=>{const dt=new Date(W[i]+'T12:00'),tp=toplam(i),n=gunun(i).length;
    g.classList.toggle('bu',i===ti);g.classList.toggle('eski',W[i]<t);kol[i].classList.toggle('bu',i===ti);
    g.children[0].children[1].textContent=dt.getDate();
    const [gb,gs]=g.children[1].children;gb.textContent=DAR?DS[i]+' '+dt.getDate():ORTA?DN[i]+' '+dt.getDate():DN[i];
    gs.textContent=DAR||(ORTA&&i!==ti)?tp?ft(tp):n?'':'Boş':(i===ti?'Bugün':dt.getDate()+' '+(GEN?AY:AYU)[dt.getMonth()])+(tp?', '+ft(tp):n?'':', boş');
    g.setAttribute('aria-label',DN[i]+' '+dt.getDate()+' '+AYU[dt.getMonth()]+(tp?', '+ft(tp)+' planlı':''))});
  /* bloklar: değişmeyen yerinde kalır, değişenin yalnızca yeri ya da boyu kayar */
  const dl=progress,kalan=new Set(EL.keys());let oy=null;
  for(const b of P.c){const t0=startMin(b),u=mn(b),q0=Math.max(t0,P.a*60),q1=Math.min(t0+u,P.b*60);if(q1<=q0)continue;kalan.delete(b.i);
    const f=binfo(b),p=dl.get(b.i)||0,px=(q1-q0)/60*SH-2,sv=px<13?0:px<40?1:px<57?2:3,sd=b.d===ti&&t0<=su&&su<t0+u,mola=b.s==='x:mola',ad=f.ad||f.n,bs=sd&&!mola&&!S.run&&p<.995&&px>=24&&!!sayacDers(b);
    const et=!f.x&&say[f.n]&&say[f.n].size>1?f.g:'',alt=[[et,f.dn||b.tp].filter(Boolean).join(', '),DAR?kt(u):ara(t0,u)].filter(Boolean),im=[ad,f.k,et,sv,u,EN,bs,alt.join()].join('|');
    let L=EL.get(b.i);
    if(!L){L={b:h('button',{type:'button','data-i':b.i},h('i',{class:'hp-ut'})),s:h('div',{},h('i')),u:h('div'),k:h('div')};EL.set(b.i,L);const el=L.b;
      el.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;const x=hp().c.find(z=>z.i===b.i);if(x&&acik(x.d))tut(e,e.target.closest('.hp-ut')?{src:'uz',b:x}:{src:'blk',b:x})});
      el.addEventListener('touchstart',e=>{const x=hp().c.find(z=>z.i===b.i);if(x&&acik(x.d))tStart(e,{src:'blk',b:x,dok:true})},{passive:true});
      el.addEventListener('contextmenu',e=>{if(T||D)e.preventDefault()})}
    if(L.m!==im){L.m=im;
      L.k.replaceChildren(h('b',{text:f.k}),...(px>=34&&(f.dk||et)?[h('small',{text:f.dk||et})]:[]));
      L.u.replaceChildren(h('span',{class:'hp-k1'},[h('b',{text:ad}),et&&sv<2&&!DAR?h('em',{text:et}):'',h('small',{text:kt(u)})]),...(sv>1?alt.slice(0,sv-1).map(x=>h('span',{class:'hp-k2',text:x})):[]))}
    const hal=' s'+sv+(sv===2&&px<47?' sk':'')+(mola?' mola':'')+(b.s==='x:diger'&&!counts(b)?' dis':'')+(p>=.995?' tam':'')+(sd?' su':'')+(bs?' bs':'')+(b.i===NEW?' yeni':'')+(D&&D.on&&D.b===b?' tut':''),
      yer=ton(lessonColor(b.s))+';--t:'+(q0/60-P.a)+';--u:'+(q1-q0)/60+';--dl:'+p.toFixed(3);
    [['b','hp-b'],['s','hp-s'],['u','hp-ku'],['k','hp-ks'+(f.k.replace(/\u00AD/g,'').length>5?' uz':'')]].forEach(([q,c],n)=>{const e=L[q],kt_=kat[b.d][[1,0,2,3][n]];
      if(e.className!==c+hal)e.className=c+hal;if(e.dataset.y!==yer){e.dataset.y=yer;e.style.cssText=yer}if(e.parentNode!==kt_)kt_.append(e)});
    const tam=f.n+(et?' ('+et+')':'')+(b.tp?', '+b.tp:'')+', '+DN[b.d]+' '+ara(t0,u)+(b.s==='x:diger'&&!counts(b)?', süreye dahil değil':'')+(p>=.995?', tamamlandı':'');
    L.b.setAttribute('aria-label',tam);L.b.title=GEN?tam:'';
    if(bs)oy={b,t:(q0+q1)/2,px}}
  for(const i of kalan){parca(i,e=>e.remove());EL.delete(i)}
  /* şu an: çizgi, saati ve sıradaki dersin başlat düğmesi */
  const go=ti>=0&&su>=P.a*60&&su<P.b*60;simC.hidden=simE.hidden=!go;
  if(go){const y=(su-P.a*60)/60;simE.style.setProperty('--t',y);simE.textContent=sa(su);
    /* bir ders sürüyorsa çizgi yerine o blok belirginleşir (yazının üstünden çizgi geçmesin) */
    simC.style.setProperty('--t',y);simC.hidden=P.c.some(b=>b.d===ti&&startMin(b)<=su&&su<endMin(b));if(simC.parentNode!==kol[ti])kol[ti].append(simC)}
  saat.querySelectorAll('span').forEach((s,r)=>s.classList.toggle('kapa',go&&Math.abs((su-P.a*60)/60-r)*SH<13));
  if(oy){oyD.dataset.i=oy.b.i;oyD.style.cssText=ton(lessonColor(oy.b.s))+';--t:'+(oy.t/60-P.a);oyD.classList.toggle('kc',(Math.min(endMin(oy.b),P.b*60)-Math.max(startMin(oy.b),P.a*60))/60*SH<44);oyD.classList.remove('ak');if(oyD.parentNode!==kat[ti][2])kat[ti][2].append(oyD)}else oyD.remove();
  sigdir(oy);
  /* görünen saatlerin dışında kalanlar */
  const gz=P.c.filter(b=>endMin(b)<=P.a*60||startMin(b)>=P.b*60);nott.hidden=!gz.length;
  if(gz.length){const a=Math.min(...gz.map(b=>Math.floor(b.h)),P.a),z=Math.max(...gz.map(b=>Math.ceil(endMin(b)/60)),P.b);
    nott.replaceChildren(gz.length+' ders görünen saatlerin dışında. ',h('button',{type:'button',text:'Hepsini göster',onclick:()=>{P.a=a;P.b=z;kaydet()}}))}
  imCiz();durum();davet()}

/* sığmayan yazılar: başlat düğmesi adın yanına sığmıyorsa alt köşeye iner, blok bunun için kısaysa hiç çıkmaz (dokununca pencerede de var);
   dar sütunda uzun ad kısasıyla yazılır, yarım kalan saat ve konu kalkar. Önce hepsi ölçülür, sonra yazılır */
const ARL=document.createRange(),tasar=e=>{if(!e||!e.firstChild)return false;ARL.selectNodeContents(e);return ARL.getBoundingClientRect().width>e.getBoundingClientRect().width+.05};
function sigdir(oy){
  if(oy){const u=EL.get(oy.b.i).u;if(tasar(u.querySelector('.hp-k1 b'))){if(oy.px>=44){u.classList.add('ak');oyD.classList.add('ak');oyD.style.setProperty('--t',(oy.t+oy.px/SH*30)/60-hp().a)}else{u.classList.remove('bs');oyD.remove()}}}
  const yaz=[],sil=[],konu=(e,g)=>{const m=/^(TYT|AYT), ./.exec(e?.textContent||'');if(m&&g&&tasar(e))yaz.push([e,m[1]])};
  if(!GEN){if(oy)konu(EL.get(oy.b.i).u.querySelector('.hp-k2'),KG<130)}
  else{const G=gun.map(g=>g.children[1].children);if(G.some(g=>tasar(g[0])))G.forEach((g,i)=>yaz.push([g[0],DS[i]+' '+gun[i].children[0].children[1].textContent]));
    G.forEach((g,i)=>{if(tasar(g[1]))yaz.push([g[1],g[1].textContent.replace(/^.*?, /,'')])});
    for(const b of hp().c){const L=EL.get(b.i);if(!L)continue;const ad=L.u.querySelector('.hp-k1 b'),k=L.u.querySelectorAll('.hp-k2');
      if(tasar(ad))yaz.push([ad,binfo(b).k.replace(/\u00AD/g,'')]);if(k.length>1&&tasar(k[k.length-1]))sil.push(k[k.length-1]);konu(k[0],DAR);if(DAR&&b.ds&&k[0]&&tasar(k[0]))yaz.push([k[0],binfo(b).dk])}}
  yaz.forEach(([e,t])=>{e.textContent=t});sil.forEach(e=>e.remove())}

/* işaretli saat */
function imCiz(){if(!IM){if(!imC.classList.contains('dvt'))imC.remove();return}const u=Math.min(SURE,bosluk(IM.d,IM.t));imC.classList.remove('dvt','silik');yerles(imC,IM.d,IM.t,u);imC.children[0].textContent=ara(IM.t,u);imC.children[1].textContent=u<30?'':'Ders seç'}
/* açık günde nereye dokunulacağını gösteren tek satır: gün boşsa kesik çizgili kutu, doluysa sıradaki boş saatte silik "Ders ekle" */
function davet(){if(IM||!S)return;const P=hp(),ti=week().indexOf(today()),d=GEN||HE>.5?(P.c.length?-1:Math.max(0,ti)):OD,L=d<0?[]:gunun(d);let t=null;
  if(d>=0&&!SEL&&!(D&&D.on)){if(!L.length)t=kis(d===ti?Math.ceil((suan()+1)/60)*60:(P.a+1)*60,P.a*60,(P.b-1)*60);
    else{t=Math.max(P.a*60,Math.min(...L.map(endMin)),d===ti?suan():0);while((t=ilkBos(d,t))!=null&&bosluk(d,t)<60)t+=bosluk(d,t);
      if(t!=null){const y=Math.ceil(t/60)*60;if(bosluk(d,y)>=60&&free(d,y/60,60))t=y}}}
  if(t==null){if(imC.classList.contains('dvt'))imC.remove();return}
  imC.classList.add('dvt');imC.classList.toggle('silik',!!L.length);yerles(imC,d,t,60,GEN||HE>.5?kol[d]:kat[d][2]);   /* açık günle birlikte belirsin */
  imC.children[0].textContent='Ders ekle';imC.children[1].textContent=''}
/* işaretli saat, yapışkan başlıkla panel arasında görünür kalsın */
function gorun(){if(!IM||YAN)return;requestAnimationFrame(()=>{if(!IM||!imC.isConnected)return;const y=alan.getBoundingClientRect().top+PAY+(IM.t/60-hp().a)*SH,r={top:y,bottom:y+Math.max(SH*.6,Math.min(SURE,bosluk(IM.d,IM.t))/60*SH)},ust=iz.firstChild.getBoundingClientRect().bottom+14,alt=(ACIK?innerHeight-ek.offsetHeight:innerHeight-90)-18;
  const dy=r.bottom>alt?Math.min(r.bottom-alt,r.top-ust):r.top<ust?r.top-ust:0;if(Math.abs(dy)>3)page.scrollBy({top:dy,behavior:RM?'auto':'smooth'})})}
function isaret(d,t){IM={d,t};uzC.remove();imCiz();if(YAN)ekUst();else panel(true);gorun()}

/* ---------- dokunma ---------- */
const dkAt=(d,y)=>hp().a*60+kis((y-alan.getBoundingClientRect().top-PAY)/SH*60,0,(hp().b-hp().a)*60-1);
alan.addEventListener('click',e=>{const k=e.target.closest('.hp-kol');if(!k||Date.now()-justDragged<350)return;const d=+k.dataset.d;
  if(!acik(d)){odak(d);return}
  const bl=e.target.closest('.hp-b');if(bl){const b=hp().c.find(x=>x.i===bl.dataset.i);if(b)duzenle(b);return}
  const dv=e.target.closest('.hp-im.dvt'),t=dv?Math.round((+dv.style.getPropertyValue('--t')+hp().a)*60):yuva(d,dkAt(d,e.clientY)),n=bosluk(d,t);if(n<5){toast('Bu saat dolu');return}
  if(SEL){ekle(d,t,SEL.s,SEL);return}
  if(YAN&&IM&&IM.d===d&&IM.t===t){birakIsaret();return}
  isaret(d,t)});
gun.forEach((g,i)=>g.addEventListener('click',()=>{if(Date.now()-justDragged<350)return;if(GEN)dayActions(i);else if(HE>.5||OD!==i)odak(i);else esitle(true)}));
function birakIsaret(){IM=null;SEL=null;iz.classList.remove('fir');uzC.remove();imCiz();ekCiz();davet()}
addEventListener('keydown',e=>{if(e.key!=='Escape'||!burada()||document.querySelector('.sheet.in,.cmdk'))return;if(D&&D.on){birakD(true);return}if(ACIK)panel(false);else if(IM||SEL)birakIsaret()});
/* fare boş bir saatin üstündeyken nereye ekleneceği görünür */
alan.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||!GEN||D)return;const k=e.target.closest('.hp-kol');if(!k||e.target.closest('.hp-b,.hp-oy,.hp-im:not(.uz)')){uzC.remove();return}
  const d=+k.dataset.d,t=yuva(d,dkAt(d,e.clientY)),u=Math.min(SURE,bosluk(d,t));if(u<5){uzC.remove();return}
  uzC.style.cssText=SEL?ton(lessonColor(SEL.s)):'';uzC.classList.toggle('sec',!!SEL);yerles(uzC,d,t,u);uzC.children[0].textContent=SEL?info(SEL.s).n:'Ders ekle';uzC.children[1].textContent=u<30?'':ara(t,u)});
alan.addEventListener('pointerleave',()=>uzC.remove());

/* parmakla yana kaydırınca açık gün değişir: sütunlar parmağı izleyerek açılıp daralır */
let K=null;
iz.addEventListener('touchstart',e=>{K=null;if(GEN||HE>.5||E>.02||e.touches.length!==1||D)return;const q=e.touches[0];K={x:q.clientX,y:q.clientY,lx:q.clientX,lt:performance.now(),v:0,kilit:false}},{passive:true});
iz.addEventListener('touchmove',e=>{if(!K)return;if(D){K=null;return}const q=e.touches[0],dx=q.clientX-K.x,dy=q.clientY-K.y;
  if(!K.kilit){if(Math.abs(dx)>9&&Math.abs(dx)>Math.abs(dy)*1.2){K.kilit=true;K.p=F.reduce((a,f,i)=>a+f*i,0);K.x=q.clientX;cancelAnimationFrame(kare);kare=0;return}if(Math.abs(dy)>10)K=null;return}
  if(e.cancelable)e.preventDefault();const n=performance.now(),dt=n-K.lt;if(dt>0)K.v=K.v*.4+(q.clientX-K.lx)/dt*.6;K.lx=q.clientX;K.lt=n;
  let p=K.p-(q.clientX-K.x)/118;p=p<0?-Math.tanh(-p*1.2)*.16:p>6?6+Math.tanh((p-6)*1.2)*.16:p;K.s=p;const c=kis(p,0,6);
  for(let i=0;i<7;i++)F[i]=Math.max(0,1-Math.abs(i-c));uygula()},{passive:false});
const birakK=e=>{const k=K;K=null;if(!k||!k.kilit)return;justDragged=Date.now();if(performance.now()-k.lt>90)k.v=0;
  /* fiske en çok bir gün ilerletir; daha çoğu için parmağı uzağa çekmek gerekir */
  const p=k.s??k.p,i0=Math.round(k.p),l=Math.max(1,Math.round(Math.abs(p-k.p))),hd=e.type==='touchcancel'?OD:kis(kis(Math.round(p-k.v*.9),i0-l,i0+l),0,6),v=-k.v*1000/118,a=kis(Math.floor(p),0,5);
  for(let i=0;i<7;i++)V[i]=0;if(p%1){V[a]=-v;V[a+1]=v}
  if(hd!==OD)odak(hd);else git()};
iz.addEventListener('touchend',birakK,{passive:true});iz.addEventListener('touchcancel',birakK,{passive:true});

/* ---------- ekleme paneli: telefonda alttan gelir, bilgisayarda sağda durur ---------- */
const SL=[...Array.from({length:24},(_,i)=>5*i+5),135,150,165,180,195,210,225,240],EK={};
function panel(ac){if(YAN||ACIK===ac)return;ACIK=ac;
  if(ac)ekCiz();else{IM=null;MOLA=null;imCiz();setTimeout(davet,RM?0:260)}
  ek.classList.toggle('ac',ac);ek.inert=!ac;if(ac){body.style.setProperty('--ek',ek.offsetHeight+'px');body.classList.add('ekli');return}
  /* panel için açılan alttaki boşluk, sayfa yeni sınırına kaydıktan sonra kalkar; hemen kalksa sayfa bir anda sıçrıyor */
  const y0=page.scrollTop;body.classList.remove('ekli');const m=page.scrollHeight-page.clientHeight;if(RM||y0-m<2)return;
  body.classList.add('ekli');page.scrollTop=y0;page.scrollBy({top:m-y0,behavior:'smooth'});setTimeout(()=>{if(!ACIK)body.classList.remove('ekli')},600)}
function ekUst(){if(!EK.b)return;const u=IM?Math.min(SURE,bosluk(IM.d,IM.t)):SURE;
  EK.b.textContent=IM?DN[IM.d]:SEL?info(SEL.s).n:'Süre';EK.s.textContent=IM?ara(IM.t,u):SEL?'Saatlere tıkla':'Eklenecek ders için';EK.v.textContent=ft(SURE);
  EK.a.disabled=SURE<=SL[0];EK.z.disabled=SURE>=SL[SL.length-1]}
function ekCiz(yon){const vs=(typeof visible==='function'&&S?visible():[]),gs=[...new Set(vs.map(s=>s.g))],tabs=[...gs,'Ekstra'];if(!TAB||!tabs.includes(TAB))TAB=tabs[0];
  if(MOLA){const b=hp().c.find(x=>x.i===MOLA);if(b){ek.replaceChildren(molaGor(b));return}MOLA=null}
  EK.b=h('b');EK.s=h('small');EK.v=h('span',{class:'hp-sv'});
  const adim=y=>()=>{const i=SL.findIndex(x=>x>=SURE);SURE=SL[kis(i+y,0,SL.length-1)];ekUst();imCiz()};
  EK.a=dug('',SIM.eksi,'Süreyi azalt',adim(-1));EK.z=dug('',SIM.arti,'Süreyi artır',adim(1));
  const ust=h('div',{class:'hp-eu'},[h('div',{},[EK.b,EK.s]),h('div',{class:'hp-sr',role:'group','aria-label':'Süre'},[EK.a,EK.v,EK.z]),h('button',{type:'button',class:'hp-bt',text:'Bitti',onclick:()=>panel(false)})]);
  const sek=h('div',{class:'hp-se',role:'tablist'},tabs.map(g=>h('button',{type:'button',role:'tab','aria-selected':String(g===TAB),class:g===TAB?'on':'',text:g,onclick:()=>{if(TAB===g)return;const y=tabs.indexOf(g)-tabs.indexOf(TAB);TAB=g;ekCiz(y)}})));
  const ids=TAB==='Ekstra'?EX.map(e=>e[0]):[...vs.filter(s=>s.g===TAB).map(s=>s.id),'x:mola'];
  const lst=h('div',{class:'hp-dl'},ids.map(s=>{const f=info(s),c=h('button',{type:'button',class:'hp-c'+(SEL&&SEL.s===s?' on':'')+(s==='x:mola'?' mola':''),style:ton(lessonColor(s)),'data-s':s},[h('i'),h('span',{text:f.n})]);
    c.addEventListener('pointerdown',e=>tut(e,{src:'pal',s,dok:e.pointerType==='touch'}));c.addEventListener('click',()=>{if(Date.now()-justDragged>350)dersTik(s)});return c}));
  ek.replaceChildren(sek,lst,ust);ekUst();if(yon)studoraMotion.reveal(lst,yon);if(ACIK)body.style.setProperty('--ek',ek.offsetHeight+'px')}
function dersTik(s){const f=(o={})=>{
    if(IM){ekle(IM.d,IM.t,s,o);return}
    if(!YAN){const d=OD,t=ilkBos(d,0);if(t!=null)ekle(d,t,s,o);return}
    SEL={s,...o};iz.classList.add('fir');davet();ekCiz()};
  if(!IM&&SEL&&SEL.s===s){birakIsaret();return}
  if(s==='x:diger')digerSor((count,nm)=>f({count,nm}));else f()}
function ekle(d,t,s,o={}){const u=Math.min(o.u||SURE,bosluk(d,t));if(u<5||!free(d,t/60,u)){toast('Bu saat dolu');return null}
  const b={i:uid(),d,h:t/60,n:1,s};if(s==='x:diger'){b.count=o.count!==false;if(o.nm)b.nm=o.nm}setU(b,u);hp().c.push(b);yeniB(b);
  try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}
  sonraki(b);kaydet();if(s==='x:mola'){MOLA=b.i;if(YAN||ACIK)ekCiz(1);else molaSor(b)}else if(ACIK&&!IM){panel(false);toast(DN[d]+' doldu')}return b}
const yeniB=b=>{NEW=b.i;setTimeout(()=>{if(NEW===b.i){NEW=null;isaretle(b.i,'yeni',false)}},700)};
/* eklenen dersten sonra işaret sıradaki boş saate iner */
function sonraki(b){if(!IM)return;const t=ilkBos(b.d,endMin(b));IM=t==null?null:{d:b.d,t};ekUst();setTimeout(gorun,30)}
/* Mola eklenince süresi sorulur; sığmayan süreler kapalı */
const MS=[5,10,15,20,30,45,60,90];
function molaDug(b,sec){return h('div',{class:'hp-dl'},MS.map(m=>h('button',{type:'button',class:'hp-c'+(m===mn(b)?' on':''),text:m<60?m+' dk':m===60?'1 saat':'1,5 saat',...(free(b.d,b.h,m,b)?{}:{disabled:''}),onclick:()=>sec(m)})))}
const molaYaz=(b,m)=>{const x=hp().c.find(z=>z.i===b.i);if(x&&m&&free(x.d,x.h,m,x))setU(x,m);return x};
function molaGor(b){const bit=m=>{MOLA=null;const x=molaYaz(b,m);if(x&&IM)sonraki(x);if(ACIK&&!IM){panel(false);kaydet();return}ekCiz(-1);kaydet()};
  return h('div',{class:'hp-ms'},[h('div',{class:'hp-eu'},[h('div',{},[h('b',{text:'Mola ne kadar sürsün?'}),h('small',{text:DN[b.d]+' '+sa(startMin(b))})]),h('button',{type:'button',class:'hp-bt',text:'Böyle kalsın',onclick:()=>bit(0)})]),molaDug(b,bit)])}
function molaSor(b){MOLA=null;openSheet(close=>[h('div',{class:'sh'},[h('span',{class:'hp-bo'}),h('b',{text:'Mola ne kadar sürsün?'}),h('button',{class:'tb b',text:'Tamam',onclick:close})]),molaDug(b,m=>{molaYaz(b,m);close();kaydet()})],'hp-p')}
function digerSor(next){openSheet(close=>{
    const nm=h('input',{type:'text',class:'hp-nm',maxlength:'24',placeholder:'Ör. Dershane, okul, spor','aria-label':'Ad (isteğe bağlı)',autocomplete:'off'});
    const sec=v=>{const n=nm.value.trim().slice(0,24);close();setTimeout(()=>next(v,n),RM?0:60)};
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Diğer'}),h('span',{class:'hp-bo'})]),nm,
      h('div',{class:'hp-ik'},[h('button',{type:'button',onclick:()=>sec(true)},[h('b',{text:'Çalışma say'}),h('small',{text:'Planlanan süreye eklenir'})]),h('button',{type:'button',onclick:()=>sec(false)},[h('b',{text:'Yalnızca takvimde göster'}),h('small',{text:'Süreye eklenmez'})])])]},'hp-p')}

/* ---------- sürükle-bırak ---------- */
let D=null,T=null,G=null,raf=0,Y=0,X=0,HD=null;
function tut(e,o){if(e.button>0)return;if(e.pointerType==='mouse')e.preventDefault();D={...o,x0:e.clientX,y0:e.clientY,pid:e.pointerId,on:false};
  addEventListener('pointermove',pm,{passive:false});addEventListener('pointerup',pu);addEventListener('pointercancel',pc_)}
function pm(e){if(!D||e.pointerId!==D.pid)return;if(!D.on){if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)<(D.src==='uz'?3:7))return;basla(D.x0,D.y0)}e.preventDefault();oynat(e.clientX,e.clientY)}
function pu(e){if(!D||e.pointerId!==D.pid)return;cik();if(D.on)birakD();else D=null}
function pc_(){cik();if(D&&D.on)birakD(true);D=null}
function cik(){removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pc_)}
/* dokunmatikte blok: basılı tutunca (0,26 sn) kalkar; hemen kaydırırsan sayfa kayar */
function tStart(e,o){if(e.touches.length!==1)return;const t=e.touches[0],el=e.currentTarget;T={...o,x0:t.clientX,y0:t.clientY,on:false};
  T.tm=setTimeout(()=>{if(!T)return;D=T;T.on=true;basla(T.x0,T.y0);oynat(T.x0,T.y0)},260);
  const fin=()=>{el.removeEventListener('touchmove',tm);el.removeEventListener('touchend',te);el.removeEventListener('touchcancel',tc);T=null};
  const tm=ev=>{if(!T)return;const p=ev.touches[0];if(!T.on){if(Math.hypot(p.clientX-T.x0,p.clientY-T.y0)>8){clearTimeout(T.tm);fin()}return}if(ev.cancelable)ev.preventDefault();oynat(p.clientX,p.clientY)};
  const te=()=>{if(!T)return;clearTimeout(T.tm);const was=T.on;fin();if(was)birakD()};
  const tc=()=>{if(!T)return;clearTimeout(T.tm);const was=T.on;fin();if(was)birakD(true)};
  el.addEventListener('touchmove',tm,{passive:false});el.addEventListener('touchend',te);el.addEventListener('touchcancel',tc)}
function basla(x,y){D.on=true;uzC.remove();HD=null;const R=document.documentElement;R.classList.add('hp-dragging');
  if(D.src==='uz'){D.u=mn(D.b);isaretle(D.b.i,'uzat',true);R.classList.add('hp-uzat');return}
  const blk=D.src==='blk',f=blk?binfo(D.b):info(D.s);D.u=blk?mn(D.b):SURE;
  let r=null;
  if(blk){r=kart(D.b.i).getBoundingClientRect();const w=Math.max(r.width,118),g=Math.min(r.height,150);D.dx=kis(x-r.left,0,w)*(r.width<118?118/r.width:1);D.dy=Math.min(y-r.top,g-6);D.tam=y-r.top;D.w=w;D.g=Math.max(g,40);isaretle(D.b.i,'tut',true);if(ACIK)panel(false);(YAN?ek:$('#app')).append(silC);void silC.offsetWidth;silC.classList.add('in')}
  else{D.w=136;D.g=kis(D.u/60*SH-2,40,110);D.dx=68;D.dy=20}
  /* dokunmatikte kart parmağın üstüne çıkar: gün ve saat hep okunur */
  if(D.dok){D.w=Math.min(D.w,166);D.g=54;D.dx=D.w/2;D.dy=D.g+26}
  G=h('div',{class:'hp-hy',style:ton(lessonColor(blk?D.b.s:D.s))+';width:'+D.w+'px;height:'+D.g+'px'},[h('b',{text:f.ad||f.n}),h('small')]);document.body.append(G);
  const [gx,gy]=kon(x,y);if(!RM)G.animate([D.dok&&r?{transform:'translate('+(r.left+(r.width-D.w)/2-gx)+'px,'+(r.top+(Math.min(r.height,150)-D.g)/2-gy)+'px)',scale:'1',opacity:1}:{transform:'none',scale:'.96',opacity:blk?1:.4},{transform:'none',scale:'1.04',opacity:1}],{duration:D.dok?260:200,easing:'cubic-bezier(.22,.75,.18,1)',fill:'forwards'});
  try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}davet();kaydirma()}
/* taşınan kartın yeri translate ile verilir (transform olsa scale onu da büyütüp kartı imleçten uzaklaştırır); kart ekrandan taşmaz */
const kon=(x,y)=>{const a=[kis(x-D.dx,6,Math.max(6,VW-D.w-6)),Math.max(6,y-D.dy)];G.style.translate=a[0]+'px '+a[1]+'px';return a};
const icinde=(el,x,y,p=0)=>{if(!el.isConnected)return false;const r=el.getBoundingClientRect();return x>r.left-p&&x<r.right+p&&y>r.top-p&&y<r.bottom+p};
function hedef(x,y){if(D.src==='blk'&&icinde(silC,x,y,6))return{sil:true};if((YAN||ACIK)&&icinde(ek,x,y))return null;
  const a=alan.getBoundingClientRect();if(x<a.left||x>a.right+12||y<a.top-24||y>a.bottom+24)return null;
  let d=0,en=1e9;kol.forEach((k,i)=>{const r=k.getBoundingClientRect(),m=x<r.left?r.left-x:x>r.right?x-r.right:0;if(m<en){en=m;d=i}});
  const ad=D.dok?30:15,dk=Math.round((hp().a*60+(y-(D.src==='blk'?D.tam:SH*.3)-a.top-PAY)/SH*60)/ad)*ad;
  for(const u of D.src==='blk'?[D.u]:[D.u,...SL.filter(z=>z<D.u&&z>=15).reverse()]){const t=yakin(d,dk,u,D.b);if(t!=null)return{d,t,u}}
  return{d,t:dk,u:D.u,dolu:true}}
function oynat(x,y){if(!D)return;X=x;Y=y;
  if(D.src==='uz'){const b=D.b,t=startMin(b),n=bosluk(b.d,t,b),u=kis(Math.round((dkAt(b.d,y)+1-t)/15)*15,Math.min(15,n),n);if(u!==D.u){D.u=u;parca(b.i,e=>{e.style.setProperty('--u',(Math.min(t+u,hp().b*60)-Math.max(t,hp().a*60))/60);e.dataset.y=''});const s=EL.get(b.i).u.querySelector('small');if(s)s.textContent=kt(u);EL.get(b.i).m=''}return}
  if(!G)return;kon(x,y);const q=HD=hedef(x,y);
  silC.classList.toggle('ust',!!(q&&q.sil));G.classList.toggle('sil',!!(q&&q.sil));G.classList.toggle('dolu',!!(q&&q.dolu));
  G.lastChild.textContent=!q?ft(D.u):q.sil?'Silinecek':q.dolu?DN[q.d]+' dolu':DN[q.d]+' '+sa(q.t);
  if(q&&q.d!=null&&!q.dolu){onC.style.cssText=G.style.cssText.split(';').filter(z=>/--[hk]/.test(z)).join(';');yerles(onC,q.d,q.t,q.u)}else onC.remove()}
function kaydirma(){cancelAnimationFrame(raf);let hz=0;const f=()=>{if(!G)return;const ust=iz.firstChild.getBoundingClientRect().bottom+34,alt=(ACIK?ek.getBoundingClientRect().top:innerHeight-(YAN?20:92))-34,y0=page.scrollTop;
  /* kenara yaklaştıkça yavaşça hızlanır; panelin üstünden geçerken kaydırmaz */
  if(Y<ust)hz=Math.min(9,hz+.35,(ust-Y)/6);else if(Y>alt&&!(HD&&HD.sil)&&(!ACIK||Y<alt+34))hz=Math.min(9,hz+.35,(Y-alt)/6);else hz=0;
  if(hz>.4)page.scrollTop+=Y<ust?-hz:hz;if(page.scrollTop!==y0)oynat(X,Y);raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
function birakD(vazgec){const o=D,q=vazgec?null:HD;D=null;HD=null;justDragged=Date.now();cancelAnimationFrame(raf);
  const R=document.documentElement;R.classList.remove('hp-dragging','hp-uzat');silC.classList.remove('in','ust');setTimeout(()=>{if(!silC.classList.contains('in'))silC.remove()},300);onC.remove();
  if(o.src==='uz'){isaretle(o.b.i,'uzat',false);if(!vazgec&&o.u!==mn(o.b)){setU(o.b,o.u);kaydet()}else ciz();return}
  const g=G;G=null;const P=hp();
  /* tutulan kart ineceği yere uçar; inince asıl blok altında hazırdır, kart üstünden silinir (arada boşluk görünmesin) */
  const in_=(i,sonra)=>{if(!g)return;const el=kart(i),yok=RM||!el||!el.isConnected||!acik(P.c.find(z=>z.i===i)?.d),son_=()=>{g.remove();requestAnimationFrame(()=>requestAnimationFrame(()=>isaretle(i,'an',false)))},
    bit=()=>{isaretle(i,'an',true);isaretle(i,'tut',false);if(yok)son_();else g.animate([{opacity:1},{opacity:0}],{duration:170,easing:'ease-out',fill:'forwards'}).finished.then(son_,son_);sonra&&sonra()};
    if(RM||!el||!el.isConnected){bit();return}
    isaretle(i,'yeni',false);isaretle(i,'tut',true);isaretle(i,'an',true);[...g.children].forEach(c=>c.animate([{opacity:1},{opacity:0}],{duration:150,fill:'forwards'}));const r=el.getBoundingClientRect(),a=g.animate([{translate:g.style.translate,width:g.style.width,height:g.style.height,scale:'1.04'},{translate:r.left+'px '+r.top+'px',width:r.width+'px',height:r.height+'px',scale:'1',borderRadius:'10px'}],{duration:230,easing:'cubic-bezier(.22,.75,.18,1)',fill:'forwards'});a.finished.then(bit,bit)};
  if(o.src==='pal'){if(q&&q.dolu)toast('Bu saat dolu');if(!q||q.dolu){if(g)studoraMotion.play(g,[{opacity:1},{opacity:0}],{duration:160}).finished.then(()=>g.remove(),()=>g.remove());davet();return}
    const f=(x={})=>{const b=ekle(q.d,q.t,o.s,{...x,u:q.u});if(!b){g.remove();return}in_(b.i,()=>{if(!acik(b.d))odak(b.d)})};
    if(SEL)birakIsaret();if(o.s==='x:diger'){g.remove();digerSor((count,nm)=>{const b=ekle(q.d,q.t,o.s,{count,nm,u:q.u});if(b&&!acik(b.d))odak(b.d)})}else f();return}
  const b=o.b;if(q&&q.sil){P.c=P.c.filter(z=>z!==b);toast(binfo(b).n+' programdan çıkarıldı');if(RM)g.remove();else studoraMotion.play(g,[{opacity:1},{opacity:0,scale:'.6'}],{duration:200,fill:'forwards'}).finished.then(()=>g.remove(),()=>g.remove());kaydet();return}
  if(q&&q.dolu)toast('Bu saat dolu');
  if(q&&!q.dolu&&(q.d!==b.d||q.t!==startMin(b))){b.d=q.d;b.h=q.t/60;kaydet()}
  in_(b.i,()=>{if(!acik(b.d))odak(b.d);else davet()})}

/* ---------- blok düzenleme ---------- */
function duzenle(b,draft=false){const f=binfo(b),W=week(),ti=W.indexOf(today()),dt=new Date(W[b.d]+'T12:00');let t=startMin(b),u=mn(b);const G_=new Set([b.d]);
  const cev=v=>{const m=/^(\d+):(\d+)/.exec(v);return m?m[1]*60+ +m[2]:null},yaz=x=>pad(Math.floor(x/60)%24)+':'+pad(x%60);
  const sI=h('input',{type:'time','aria-label':'Başlangıç'}),bI=h('input',{type:'time','aria-label':'Bitiş'}),ok=h('button',{class:'tb b',text:draft?'Ekle':'Kaydet'}),alt=h('small');
  /* derse bağlı konu (isteğe bağlı): konu adı saklanır, sıralama değişse de korunur */
  const sub=!f.x&&typeof SUBJ!=='undefined'?SUBJ.find(x=>x.id===b.s):null;
  const tsel=sub&&sub.t.length?h('select',{class:'hp-tsel','aria-label':'Konu'},[h('option',{value:'',text:'Seçilmedi'}),...sub.t.map((n,i)=>{const q=typeof qdGet==='function'&&S.exam!=='kpss'?qdGet(sub,n):null;
    return h('option',{value:n,text:(S.st[sub.id+'.'+i]==2?'✓ ':'')+n+(q==null?'':' · '+qdTxt(q.avg))})})]):null;
  if(tsel)tsel.value=b.tp&&sub.t.includes(b.tp)?b.tp:'';
  /* Soru çözümü ve Tekrar bloklarında hangi ders (isteğe bağlı) */
  const dlist=DSX.includes(b.s)?(typeof mine==='function'?mine():(typeof SUBJ!=='undefined'?SUBJ:[])):[];
  const dsel=dlist.length?h('select',{class:'hp-tsel','aria-label':'Ders'},[h('option',{value:'',text:'Seçilmedi'}),...dlist.map(x=>h('option',{value:x.id,text:(x.g&&x.g!=='KPSS'?x.g+' · ':'')+x.n}))]):null;
  if(dsel)dsel.value=b.ds&&dlist.some(x=>x.id===b.ds)?b.ds:'';
  const include=h('input',{type:'checkbox'});include.checked=counts(b);
  const rn=h('input',{type:'text',class:'hp-nm',maxlength:'24',placeholder:'İsteğe bağlı','aria-label':'Ad (isteğe bağlı)',autocomplete:'off',value:b.nm||''});
  /* süre: çubukla 5'er dakika, - ve + ile ince ayar (basılı tutunca hızlanır); dakikası dakikasına istenirse bitiş saati yazılır */
  const EN=b.s==='x:mola'?90:240,cub=h('input',{type:'range',class:'hp-cb',min:'5',max:String(EN),step:'5','aria-label':'Süre'}),yz=h('div',{class:'hp-sy','aria-live':'polite'}),enCok=()=>1440-t;
  const git=y=>{u=kis(y>0?Math.floor(u/5)*5+5:Math.ceil(u/5)*5-5,5,enCok());boya()};
  const basili=(ic,ad,y)=>{let z1,z2,tut=false;const e=dug('',ic,ad,()=>{if(tut){tut=false;return}git(y)}),dur=()=>{clearTimeout(z1);clearInterval(z2)};e.onpointerdown=()=>{tut=false;dur();z1=setTimeout(()=>{tut=true;z2=setInterval(()=>{if(!e.isConnected||e.disabled)return dur();git(y)},80)},380)};e.onpointerup=e.onpointercancel=e.onpointerleave=dur;e.oncontextmenu=v=>v.preventDefault();return e};
  const az=basili(SIM.eksi,'5 dakika kısalt',-1),co=basili(SIM.arti,'5 dakika uzat',1);
  cub.oninput=()=>{u=Math.min(+cub.value,enCok());boya()};
  const uyar=h('div',{class:'hp-uy',role:'status'}),carp=()=>{const L=[];[...G_].sort((x,y)=>x-y).forEach(i=>hp().c.forEach(z=>{if(z!==b&&z.d===i&&startMin(z)<t+u&&endMin(z)>t)L.push(z)}));return L.sort((x,y)=>x.h-y.h)};
  const gB=DS.map((d,i)=>h('button',{type:'button',text:d,onclick:()=>{if(G_.has(i)){if(G_.size>1)G_.delete(i)}else G_.add(i);boya()}}));
  const bos=i=>free(i,t/60,u,b);
  function boya(){sI.value=yaz(t);bI.value=yaz(t+u);
    const sa_=Math.floor(Math.max(0,u)/60),dk_=Math.max(0,u)%60;yz.replaceChildren(...(sa_?[h('b',{text:String(sa_)}),h('span',{text:'sa'})]:[]),...(dk_||!sa_?[h('b',{text:String(dk_)}),h('span',{text:'dk'})]:[]));
    cub.value=kis(u,5,EN);cub.style.setProperty('--y',(kis(u,5,EN)-5)/(EN-5));cub.setAttribute('aria-valuetext',ft(u));az.disabled=u<=5;co.disabled=u>=enCok();
    gB.forEach((c,i)=>{const v=bos(i);if(!v&&G_.has(i)&&i!==b.d)G_.delete(i);c.classList.toggle('on',G_.has(i));c.setAttribute('aria-pressed',String(G_.has(i)));c.disabled=!v&&!G_.has(i)});
    const bad=u<5||[...G_].some(i=>!bos(i)),k=[...G_].filter(i=>i!==b.d).length;ok.disabled=bad;
    alt.textContent=k&&!bad?(G_.has(b.d)?k+' güne daha eklenecek.':k>1?'Seçtiğin '+k+' güne taşınacak.':DN[[...G_][0]]+' gününe taşınacak.'):'';
    /* çakışınca hangi ders olduğu yazılır; önünde boşluk varsa tek dokunuşla sığdırılır */
    const L=u<5?[]:carp(),n=L.length&&Math.min(...L.map(z=>startMin(z)-t));uyar.hidden=!bad;
    uyar.replaceChildren(...(u<5?[h('span',{text:'Bitiş, başlangıçtan sonra olmalı.'})]:L.length?[h('span',{text:(L[0].d!==b.d||G_.size>1?DN[L[0].d]+' ':'')+sa(startMin(L[0]))+' '+binfo(L[0]).n+' ile çakışıyor.'}),...(n>=5?[h('button',{type:'button',text:ft(n)+' yap',onclick:()=>{u=n;boya()}})]:[])]:bad?[h('span',{text:'Bu saat dolu.'})]:[]))}
  sI.onchange=()=>{const v=cev(sI.value);if(v!=null)t=Math.min(v,1440-5);u=Math.min(u,1440-t);boya()};
  bI.onchange=()=>{let v=cev(bI.value);if(v!=null){if(v===0)v=1440;u=v-t}boya()};
  openSheet(close=>{
    ok.onclick=()=>{const L=[...G_].sort((x,y)=>x-y);if(u<5||L.some(i=>!bos(i)))return;setU(b,u);b.h=t/60;
      if(tsel){if(tsel.value)b.tp=tsel.value;else delete b.tp}if(dsel){if(dsel.value)b.ds=dsel.value;else delete b.ds}
      if(b.s==='x:diger'){b.count=include.checked;const n=rn.value.trim().slice(0,24);if(n)b.nm=n;else delete b.nm}
      if(!G_.has(b.d))b.d=L[0];if(draft){hp().c.push(b);boardDay=b.d;yeniB(b)}for(const i of L)if(i!==b.d)hp().c.push({...b,i:uid(),d:i});
      close();if(inBoard()&&wasNarrow)boardDay=b.d;kaydet();if(timetable&&!acik(b.d))odak(b.d)};
    const bg=!draft&&b.d===ti&&!S.run&&(sayacDers(b)||dsel);
    const r=[h('div',{class:'sh hp-dh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{style:ton(lessonColor(b.s))},[h('i'),f.ad||f.n]),ok]),
      h('div',{class:'hp-su',style:ton(lessonColor(b.s))},[h('div',{class:'hp-sg'},[az,yz,co]),cub]),
      h('div',{class:'hp-gr'},[h('label',{class:'hp-dz'},[h('span',{text:'Başlangıç'}),sI]),h('label',{class:'hp-dz'},[h('span',{text:'Bitiş'}),bI]),
        ...(tsel?[h('label',{class:'hp-sl'},[h('span',{text:'Konu'}),tsel])]:[]),...(dsel?[h('label',{class:'hp-sl'},[h('span',{text:'Ders'}),dsel])]:[]),
        ...(b.s==='x:diger'?[h('label',{class:'hp-sl'},[h('span',{text:'Ad'}),rn]),h('label',{class:'hp-sl'},[h('span',{text:'Planlanan süreye ekle'}),h('span',{class:'sw'},[include,h('i')])])]:[])]),uyar,
      h('div',{class:'hp-dg hp-dy'},gB),h('p',{class:'hp-an'},alt),
      h('div',{class:'hp-ea',...(draft?{hidden:''}:{})},[...(bg?[h('button',{type:'button',class:'hp-bas',onclick:()=>{const s=dsel?dsel.value||sayacDers({...b,ds:''}):sayacDers(b),k=tsel?tsel.value:b.tp;close();startTimer(s,k)}})]:[]),
        h('button',{type:'button',class:'hp-kal',text:'Programdan çıkar',onclick:()=>{hp().c=hp().c.filter(z=>z!==b);close();kaydet()}})])];
    const bs=r[r.length-1].querySelector('.hp-bas');if(bs)bs.innerHTML=SIM.oynat+'Sayaçta başlat';
    boya();return r},'hp-p')}
/* sayacı o dersle başlatır; blokta konu seçiliyse sayaç başlar başlamaz kayda bağlanır */
function startTimer(sid,tp){go('calisma');setTimeout(()=>{const ts=$('#tsub'),sb=typeof SUBJ!=='undefined'?SUBJ.find(x=>x.id===sid):null,ti=tp&&sb?sb.t.indexOf(tp):-1;
  if(ts&&[...ts.options].some(o=>o.value===sid)){ts.value=sid;ts.dispatchEvent(new Event('change',{bubbles:true}))}
  if(!S.run){const g=$('#tgo');if(g)g.click();if(S.run&&S.rs===sid&&ti>=0){S.rt=sid+'.'+ti;save();clock();if(S.room&&window.rmPushPres)try{rmPushPres()}catch(e){}}}},420)}

/* ---------- görünen saatler ---------- */
function aralik(){const P=hp();let a=P.a,b=P.b;const va=h('b'),vb=h('b'),hz=[['Sabah',6,14],['Gündüz',8,20],['Akşam',14,24],['Tüm gün',7,24]];
  const boya=()=>{va.textContent=hh(a);vb.textContent=hh(b);hB.forEach((c,i)=>c.classList.toggle('on',hz[i][1]===a&&hz[i][2]===b))};
  const hB=hz.map(([n,x,y])=>h('button',{type:'button',text:n,onclick:()=>{a=x;b=y;boya()}}));
  const sat=(ad,v,az,cok)=>h('div',{class:'hp-as'},[h('span',{text:ad}),h('div',{class:'hp-sr'},[dug('',SIM.eksi,ad+' geri',()=>{az();boya()}),v,dug('',SIM.arti,ad+' ileri',()=>{cok();boya()})])]);
  openSheet(close=>{const r=[h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Görünen saatler'}),h('button',{class:'tb b',text:'Kaydet',onclick:()=>{P.a=a;P.b=b;close();kaydet()}})]),
    sat('Başlangıç',va,()=>{a=Math.max(0,a-1)},()=>{a=Math.min(b-1,a+1)}),sat('Bitiş',vb,()=>{b=Math.max(a+1,b-1)},()=>{b=Math.min(24,b+1)}),h('div',{class:'hp-sc'},hB)];boya();return r},'hp-p')}

/* ---------- gün ve hafta menüleri ---------- */
const sonra=f=>setTimeout(f,RM?0:260);
const gunDug=(i,c)=>[h('button',{class:'ab',text:'Başka günlere kopyala',onclick:()=>{c();sonra(()=>kopyala(i))}}),h('button',{class:'ab red',text:'Günü temizle',onclick:()=>{c();sonra(()=>ask(DN[i]+' günündeki tüm dersler silinsin mi?','Temizle',()=>{const P=hp();P.c=P.c.filter(b=>b.d!==i);kaydet()}))}})];
const vazgec=c=>h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}));
const menuAc=f=>{openSheet(f,'act');$('#sheets').lastElementChild.classList.add('hp-m')};
function kopyala(i){const P=hp(),sec=new Set(),ok=h('button',{class:'tb b',text:'Kopyala'});
  openSheet(close=>{const gB=DS.map((d,j)=>h('button',{type:'button',text:d,...(j===i?{disabled:''}:{}),onclick:()=>{sec.has(j)?sec.delete(j):sec.add(j);boya()}}));
    const boya=()=>{gB.forEach((b,j)=>b.classList.toggle('on',sec.has(j)));ok.disabled=!sec.size};
    const hep=L=>()=>{sec.clear();L.forEach(j=>j!==i&&sec.add(j));boya()};
    ok.onclick=()=>{const src=P.c.filter(b=>b.d===i);sec.forEach(j=>{P.c=P.c.filter(b=>b.d!==j).concat(src.map(b=>({...b,i:uid(),d:j})))});close();toast(sec.size+' güne kopyalandı');kaydet()};
    boya();return[h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:DY[i]+' kopyala'}),ok]),
      h('div',{class:'hp-dg'},gB),h('div',{class:'hp-sc'},[h('button',{type:'button',text:'Hafta içi',onclick:hep([0,1,2,3,4])}),h('button',{type:'button',text:'Tüm günler',onclick:hep([0,1,2,3,4,5,6])})]),h('p',{class:'hp-da',text:'Seçtiğin günlerin programı bununla değişir.'})]},'hp-p')}
function menu(){const P=hp(),ti=week().indexOf(today()),tm=ti>=0?toplam(ti):0,tt=Math.round(tm/6)/10,d=timetable&&!GEN&&HE<.5&&gunun(OD).length?OD:-1;
  menuAc(c=>[...(d>=0?[h('div',{class:'ag'},[h('div',{class:'at',text:DN[d]}),...gunDug(d,c)])]:[]),
    h('div',{class:'ag'},[h('div',{class:'at',text:'Haftalık program'}),
      ...(window.asistanSor?[h('button',{class:'ab',text:'Boşlukları Studora Asistan doldursun',onclick:()=>{c();sonra(()=>asistanSor('Bu haftanın programındaki boş saatlere, eksiklerime göre ders yerleştir.',true))}})]:[]),
      h('button',{class:'ab',text:'Görünen saatler, '+hh(P.a)+' – '+hh(P.b),onclick:()=>{c();sonra(aralik)}}),
      ...(tm?[h('button',{class:'ab',text:'Günlük hedefi '+ft(tm)+' yap',onclick:()=>{S.dg=tt;c();toast('Günlük hedefin '+ft(tm)+' oldu');kaydet();try{window.render()}catch(e){}}})]:[]),
      ...(P.c.length?[h('button',{class:'ab red',text:'Haftayı temizle',onclick:()=>{c();sonra(()=>ask('Haftanın tüm programı silinsin mi?','Temizle',()=>{P.c=[];kaydet()}))}})]:[])]),vazgec(c)])}

/* ---------- "Bugün senin için"e sıradaki program bloğu ---------- */
(window.fyExtra=window.fyExtra||[]).push(()=>{if(!S||!S.hp||S.hp.v!==2)return null;const W=week(),i=W.indexOf(today());if(i<0)return null;
  const nowDate=new Date(),H=nowDate.getHours()+nowDate.getMinutes()/60,L=S.hp.c.filter(b=>b.d===i&&b.s!=='x:mola'&&endMin(b)/60>H).sort((a,b)=>a.h-b.h);if(!L.length)return null;
  const nx=L[0],f=binfo(nx),now=nx.h<=H,run=now&&!S.run&&!f.x,later=L[1]&&hh(L[1].h)+' '+binfo(L[1]).n;
  /* bilgisayar: kısa metin; şu anki dersin sayacı doğrudan başlar */
  if(window.KIS)return{ic:'target',c:'#4c6ef5',w:7.2,t:(now?'Şimdi ':hh(nx.h)+' ')+f.n,s:later?'Sonra '+later:now?'Son blok, '+endT(nx.h,mn(nx))+' bitiyor':'Bugünün son bloğu',a:run?'Başlat':'Programı aç',go:run?()=>startTimer(nx.s,nx.tp):()=>go('hafta')};
  return{ic:'target',c:'#1c7ed6',w:7.2,t:now?'Şimdi programında: '+f.n:hh(nx.h)+' · '+f.n,s:later?'Sonra '+later:'Bugünün son programı',go:()=>go('hafta')}});

/* Haftalık görünüm. İki yerleşim de uygulamadaki aynı hp.v2 kayıtlarını kullanır. */
const outline={
  locate:'<path d="M9 4H6a2 2 0 0 0-2 2v3m11-5h3a2 2 0 0 1 2 2v3M4 15v3c0 1.1.9 2 2 2h3m6 0h3a2 2 0 0 0 2-2v-3"/><circle cx="12" cy="12" r="3"/>',
  pano:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9 4v16m6-16v16"/>',
  grid:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 0v11m6-11v11M3 15.5h18"/>',
  takvim:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.5 2.5L16 13"/>',
  kitap:'<path d="M12 6c-3-2-6.6-2-10-1v14c3.4-1 7-1 10 1 3-2 6.6-2 10-1V5c-3.4-1-7-1-10 1Zm0 0v14"/>',
  mat:'<path d="M2 13h3l3 7L13 4h9M14 10l6 7m0-7-6 7"/>',
  geo:'<path d="M3 20h18L3 3v17Zm0-5h5v5M8 8 6 10m6 2-2 2m6 2-2 2"/>',
  atom:'<ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="11" ry="4" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  dunya:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-5.5 5-5.5 14 0 19 5.5-5 5.5-14 0-19Z"/>',
  tarih:'<path d="m2 9 10-6 10 6H2Zm3 3v5m4.6-5v5m4.8-5v5m4.6-5v5M3 20h18"/>',
  kim:'<path d="M8.5 3h7M10 3v6L3.6 19A1.5 1.5 0 0 0 5 21h14a1.5 1.5 0 0 0 1.4-2L14 9V3m-7 11h10"/>',
  yaprak:'<path d="M20 3c-2 2-8 .5-13 5-5 4.5-1 12 4 12 8 0 11-9 9-17ZM3 22l12-12"/>',
  kahve:'<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm13 1h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2m4-2v2"/>',
  kalem:'<path d="m4 16 12-12a2.6 2.6 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4M4 16l4 4"/>',
  deneme:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8.5 13 2.5 2.5 4.5-5"/>',
  tekrar:'<path d="M20 9a8 8 0 0 0-14-2L4 9m0-5v5h5m-5 6a8 8 0 0 0 14 2l2-2m0 5v-5h-5"/>',
  edeb:'<path d="M5 19v-6L14 4a4.24 4.24 0 0 1 6 6l-9 9H5ZM3 21 15 9m-5 5h6"/>'
};
function glyph(key,cls='wp-icon'){
  const node=h('i',{class:cls,'aria-hidden':'true'});
  node.innerHTML=SIM[key]||sim(outline[key]||outline.kitap);
  return node
}
function styleFor(b){
  const name=info(b.s).n.toLocaleLowerCase('tr');
  if(b.s==='x:mola')return ['kahve','grey'];
  if(b.s==='x:deneme')return ['deneme','gold'];
  if(b.s==='x:tekrar')return ['tekrar','aqua'];
  if(b.s==='x:soru')return ['kalem','sky'];
  if(/matematik|mat\b/.test(name))return ['mat','lilac'];
  if(/geometri/.test(name))return ['geo','sky'];
  if(/biyoloji/.test(name))return ['yaprak','mint'];
  if(/kimya/.test(name))return ['kim','aqua'];
  if(/fizik/.test(name))return ['atom','sky'];
  if(/tarih/.test(name))return ['tarih','gold'];
  if(/coğrafya|ingilizce/.test(name))return ['dunya','mint'];
  if(/edebiyat|felsefe/.test(name))return ['edeb','rose'];
  if(/türkçe|paragraf/.test(name))return ['kitap','peach'];
  return ['kitap',counts(b)?'lilac':'grey']
}
const tint={lilac:'#a683f1',sky:'#5d9aed',rose:'#da73aa',aqua:'#4bc1d2',peach:'#f39e6a',gold:'#dfa54a',mint:'#59cba6',grey:'#9593a0'};
const lessonColor=s=>tint[styleFor({s})[1]];
const viewKey='studora.hp.layout';
let timetable=false,boardDay=0,boardStamp='',wasNarrow;
try{timetable=localStorage.getItem(viewKey)==='time'}catch{}
const banner=h('section',{class:'wp-banner','aria-label':'Haftalık özet'});
const board=h('div',{class:'wp-board'}),planHead=h('div',{class:'wp-heads'}),planCols=h('div',{class:'wp-columns'});
const mobileTitle=h('div',{class:'wp-mobiletitle'}),emptyWeek=h('div',{class:'wp-zero'});
board.append(planHead,mobileTitle,planCols,emptyWeek);
const inBoard=()=>!timetable;
const viewButtons=[['pano','Pano'],['grid','Saatler']].map(([key,title],j)=>h('button',{class:'wp-switch',type:'button',onclick:()=>changeView(j===1)},[glyph(key),h('span',{text:title})]));
const addNew=h('button',{class:'wp-add',type:'button','aria-label':'Ders ekle',onclick:()=>pickLesson(timetable?(IM?.d??OD):boardDay,timetable?IM?.t:null)},[glyph('arti'),h('span',{text:'Ders ekle'})]);
const toolsBar=h('div',{class:'wp-tools'},[h('div',{class:'wp-views',role:'group','aria-label':'Program görünümü'},viewButtons),araD,gorD,addNew,menD]);
const wrap=body.parentNode;
wrap.insertBefore(banner,body);wrap.insertBefore(toolsBar,body);wrap.insertBefore(board,body);

function setView(){
  body.hidden=!timetable;
  board.hidden=timetable;
  page.classList.toggle('wp-grid',timetable);
  araD.hidden=gorD.hidden=!timetable;
  viewButtons.forEach((x,j)=>x.setAttribute('aria-pressed',String(timetable===(j===1))));
}
function changeView(grid){
  if(timetable===grid)return;
  if(D||T)return;
  if(ACIK)panel(false);
  if(IM||SEL)birakIsaret();
  if(!grid&&!GEN&&HE<.5)boardDay=OD;
  timetable=grid;setView();
  if(grid){odak(boardDay,false);if(LS()==='hafta')HE=1;yerine();ekCiz()}
  try{localStorage.setItem(viewKey,grid?'time':'board')}catch{}
  ciz();studoraMotion.reveal(grid?body:board)
}
function dateTitle(W){
  const a=new Date(W[0]+'T12:00'),z=new Date(W[6]+'T12:00');
  return a.getDate()+(a.getMonth()===z.getMonth()?'':' '+AYU[a.getMonth()])+'–'+z.getDate()+' '+AYU[z.getMonth()]
}
/* Dersler zaman sıralıdır. Molalar, tamamlanan bloklar ve süre dışı etkinlikler atlanır. */
function upcoming(W,done,now){
  const day=W.indexOf(today());
  if(day<0)return;
  return hp().c.filter(b=>counts(b)&&(done.get(b.i)||0)<.995&&(b.d>day||b.d===day&&endMin(b)>now))
    .sort((a,b)=>a.d-b.d||a.h-b.h)[0]
}
function jumpToLesson(id){
  const b=hp().c.find(item=>item.i===id);
  if(!b)return;
  if(timetable)changeView(false);
  if(boardDay!==b.d){boardDay=b.d;paintBoard()}
  const entry=[...planCols.querySelectorAll('.wp-item')].find(el=>el.dataset.block===id);
  if(!entry)return;
  entry.querySelector('button').focus({preventScroll:true});
  entry.scrollIntoView({behavior:RM?'auto':'smooth',block:'center',inline:'nearest'});
  if(!RM)entry.animate([{outline:'2px solid transparent'},{outline:'2px solid var(--wp-accent)',offset:.42},{outline:'2px solid transparent'}],{duration:1300,easing:'ease-in-out'})
}
function nextControl(b,W,active){
  const f=binfo(b),heading=active?'Şimdi':'Sırada';
  const date=(W[b.d]===today()?'':DS[b.d]+' ')+sa(startMin(b));
  const label=heading+' · '+f.n+' · '+date;
  return h('button',{type:'button',class:'wp-jump',title:label,'aria-label':label+', panoda göster',onclick:()=>jumpToLesson(b.i)},[
     h('span',{class:'wp-jump-label'},[h('span',{text:heading}),h('span',{text:date})]),
     h('b',{text:f.n}),glyph('locate')
  ])
}
/* Aynı saat ölçeğindeki çizgiler ilerleme kadranının arkasından geçer. */
const scoreLines=()=>{
  const bands=h('div',{class:'wp-rhythm','aria-hidden':'true'});
  let paths='';
  for(let i=0;i<32;i++){
    const t=i/31;
    paths+='<path d="M-16 '+(161-74*t)+' C 165 '+(190-212*t)+' 217 '+(-124+326*t)+' 432 '+(104-45*t)+' S 693 '+(33-164*t)+' 866 '+(116-125*t)+'"/>';
  }
  bands.innerHTML='<svg viewBox="0 0 840 180" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width=".95">'+paths+'</svg>';
  return bands
};
const ribbon=scoreLines();
const snowLayer=h('div',{class:'wp-snow','aria-hidden':'true'});
function weeklyMeter(plan,done){
  const ratio=plan?Math.max(0,done/plan):0;
  const value=ratio<1?Math.min(99,Math.round(ratio*100)):Math.round(ratio*100);
  const label=plan?'Çalışılan sürenin plana oranı %'+value+'.':'Henüz çalışma süresi planlanmadı.';
  const meter=h('div',{class:'wp-dial',role:'img','aria-label':label,title:label});
  let strokes='';
  for(let i=0;i<72;i++){
    const on=i<Math.round(72*ratio);
    const color=on?'hsl('+(262+120*i/72)+' 94% '+(79+8*i/72)+'%)':'#ffffff32';
    strokes+='<path transform="rotate('+i*5+')" stroke="'+color+'" d="M0 -50V-'+(i%6?58:62)+'"/>';
  }
  const needle=ratio>0?'<g transform="rotate('+Math.min(1,ratio)*360+')"><circle cy="-55" r="6.2" fill="#2c1b49"/><circle cy="-55" r="4.3" fill="#ffba85"/></g>':'';
  const scale=h('div',{class:'wp-scale','aria-hidden':'true'});
  scale.innerHTML='<svg viewBox="-66 -66 132 132" fill="none" stroke-width="2.6" stroke-linecap="round">'+strokes+needle+'</svg>';
  const main=h('strong',{},plan?[h('span',{text:'%'}),h('b',{text:String(value)})]:[glyph('takvim')]);
  if(value>=100)main.classList.add('wp-three');
  if(value>=1000)main.classList.add('wp-long');
  meter.append(scale,main);
  return meter
}
function paintSummary(W,plan,done,progress){
  const now=suan(),next=upcoming(W,progress,now),active=next&&W[next.d]===today()&&startMin(next)<=now;
  const key=[W[0],plan,done,active,next&&next.i,next&&next.d,next&&next.h,next&&binfo(next).n].join('/');
  if(banner.dataset.week===key)return;
  banner.dataset.week=key;
  const cap=h('div',{class:'wp-period'},[glyph('takvim'),'Bu hafta']);
  const metrics=h('div',{class:'wp-metrics'},[h('span',{},[h('b',{text:ft(plan)}),' planlandı']),h('span',{},[h('b',{text:ft(done)}),' çalışıldı'])]);
  banner.replaceChildren(ribbon,snowLayer,h('div',{class:'wp-caption'},[cap,h('h2',{text:dateTitle(W)}),metrics]),...(next?[nextControl(next,W,active)]:[]),weeklyMeter(plan,done))
}
const narrow=()=>board.clientWidth<776;
function chooseDay(i){
  const old=boardDay;boardDay=i;paintBoard();
  if(board.getBoundingClientRect().top<0)board.scrollIntoView({block:'start',behavior:RM?'auto':'smooth'});
  if(old!==i)studoraMotion.reveal(planCols,i-old)
}
function dayCell(i,W,ti,small){
  const date=new Date(W[i]+'T12:00'),mins=toplam(i),count=gunun(i).length;
  const active=i===boardDay;
  const pick=h('button',{type:'button',class:'wp-day'+(i===ti?' wp-today':'')+(active?' wp-selected':''),
    'aria-label':DN[i]+' '+date.getDate()+' '+AYU[date.getMonth()]+(i===ti?', bugün':'')+', '+(count?ft(mins):'boş')+(small?'':', gün seçenekleri'),
    ...(small?{'aria-pressed':String(active)}:{}),...(i===ti?{'aria-current':'date'}:{}),
    onclick:()=>small?chooseDay(i):dayActions(i)},[
      h('span',{class:'wp-name',text:small?DS[i]:DN[i]}),h('b',{class:'wp-date',text:date.getDate()}),
      h('small',{class:'wp-hours',text:count?ft(mins):'Boş'})]);
  return pick
}
function dayActions(i){
  if(!gunun(i).length){pickLesson(i);return}
  menuAc(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:DN[i]+' · '+ft(toplam(i))}),
    h('button',{class:'ab',text:'Ders ekle',onclick:()=>{c();sonra(()=>pickLesson(i))}}),...gunDug(i,c)]),vazgec(c)])
}
function lessonRow(b,ti,now,done,small){
  const f=binfo(b),[ic,hue]=styleFor(b),start=startMin(b),mins=mn(b),end=endMin(b),pause=b.s==='x:mola',
    active=ti===b.d&&now>=start&&now<end,complete=done>=.995&&counts(b);
  const title=f.ad||f.n,desc=[f.dn||b.tp||'',!counts(b)&&!pause?'Süre dışı':''].filter(Boolean).join(' · ');
  const when=sa(start)+' – '+sa(end),dur=small?sa(end):ft(mins);
  const state=complete?'Tamamlandı':active?'Şimdi':done>0?ft(done*mins)+' çalışıldı':'';
  const label=[DN[b.d],when,f.g,f.n,b.tp,ft(mins),state].filter(Boolean).join(', ');
  const edit=()=>{const x=hp().c.find(v=>v.i===b.i);if(x)duzenle(x)};
  const top=h('span',{class:'wp-sub'},[glyph(ic),...(f.g&&f.g!=='Derslerim'?[h('span',{text:f.g})]:[])]);
  const action=h('button',{class:'wp-edit',type:'button',title:label,'aria-label':label+', düzenle',onclick:edit},[
    top,h('span',{class:'wp-about'},[h('b',{text:(small&&f.g&&f.g!=='Derslerim'?f.g+' ':'')+title}),...(desc?[h('small',{text:desc})]:[])]),
    h('span',{class:'wp-time'},[h('span',{text:small?sa(start):when}),h('small',{text:dur})])]);
  const entry=h('article',{class:'wp-item wp-'+hue+(complete?' is-done':'')+(active&&!complete?' is-now':'')+(pause?' is-pause':'')+(!desc?' simple':''),'data-block':b.i},[action]);
  if(complete)entry.append(glyph('tik','wp-check'));
  else if(active&&!S.run&&sayacDers(b))entry.append(dug('wp-play',SIM.oynat,title+' dersini sayaçta başlat',()=>startTimer(sayacDers(b),b.tp)));
  if(counts(b)&&done>0&&!complete)entry.append(h('i',{class:'wp-part',style:'width:'+100*done+'%'}));
  return entry
}
function paintBoard(progress){
  if(!S||timetable||!board.clientWidth)return;
  const W=week(),ti=W.indexOf(today()),now=suan(),small=narrow(),worked=progress||dolan(W,today()),P=hp();
  const stamp=JSON.stringify([W[0],ti,small,boardDay,!!S.run,P.c.map(b=>[b,binfo(b).n,worked.get(b.i),ti===b.d&&startMin(b)<=now&&now<endMin(b)])]);
  if(stamp===boardStamp)return;
  boardStamp=stamp;wasNarrow=small;
  const focused=document.activeElement?.closest('.wp-item')?.dataset.block;
  const focusDay=planHead.contains(document.activeElement);
  board.classList.toggle('wp-mobile',small);
  planHead.replaceChildren(...DS.map((_,i)=>dayCell(i,W,ti,small)));
  mobileTitle.hidden=!small;
  const dayCount=gunun(boardDay).length;
  mobileTitle.replaceChildren(h('h3',{text:DN[boardDay]}),h('span',{text:ft(toplam(boardDay))}),...(dayCount?[dug('wp-options',SIM.nokta,DN[boardDay]+' seçenekleri',()=>dayActions(boardDay))]:[]));
  const cols=[];
  if(P.c.length)for(let i=0;i<7;i++){
    if(small&&i!==boardDay)continue;
    const list=gunun(i).sort((a,b)=>startMin(a)-startMin(b));
    const more=h('button',{type:'button',class:'wp-more','aria-label':DN[i]+' gününe ders ekle',onclick:()=>pickLesson(i)},[glyph('arti'),...(small||!list.length?[h('span',{text:'Ders ekle'})]:[])]);
    const col=h('section',{'aria-label':DN[i],class:'wp-col'+(i===ti?' wp-today':'')},list.map(b=>lessonRow(b,ti,now,worked.get(b.i)||0,small)));
    if(small&&!list.length)col.append(h('p',{class:'wp-emptyday',text:'Bu gün için henüz ders planlamadın.'}));
    col.append(more);cols.push(col)
  }
  planCols.replaceChildren(...cols);planCols.hidden=!P.c.length;
  emptyWeek.hidden=!!P.c.length;
  if(!P.c.length)emptyWeek.replaceChildren(glyph('takvim'),h('h3',{text:'Haftan henüz boş'}),h('p',{text:'İlk dersini ekle. İstersen aynı saati birkaç güne birden kaydedebilirsin.'}),h('button',{type:'button',class:'wp-add',onclick:()=>pickLesson(boardDay)},[glyph('arti'),'İlk dersi ekle']));
  if(focusDay)planHead.children[boardDay]?.focus({preventScroll:true});
  if(focused)Array.from(planCols.querySelectorAll('.wp-item')).find(x=>x.dataset.block===focused)?.firstElementChild.focus({preventScroll:true})
}
new ResizeObserver(()=>{if(burada()&&typeof S!=='undefined'&&S&&!timetable&&wasNarrow!==narrow())ciz()}).observe(board);
let touchDay=null;
board.addEventListener('touchstart',e=>{touchDay=null;if(!wasNarrow||e.touches.length!==1)return;
  e.stopPropagation();touchDay=e.touches[0]},{passive:true});
board.addEventListener('touchend',e=>{if(!touchDay)return;const a=touchDay,b=e.changedTouches[0];touchDay=null;
  const dx=b.clientX-a.clientX;if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(b.clientY-a.clientY)*1.5)chooseDay(kis(boardDay-Math.sign(dx),0,6))
},{passive:true});
board.addEventListener('touchcancel',()=>touchDay=null,{passive:true});

/* Yeni blok henüz taslaktır. Yalnız Kaydet ile kalıcı olur. */
function pickLesson(d,at=null){
  if(ACIK)panel(false);if(IM||SEL)birakIsaret();
  const P=hp(),mins=gunun(d).map(endMin);
  const after=mins.length?Math.max(...mins):P.a*60;
  let start=at??ilkBos(d,after)??ilkBos(d,0);
  if(start==null)start=[P.a*60,0,...mins].sort((a,b)=>a-b).find(t=>free(d,t/60,5));
  if(start==null){toast(DN[d]+' dolu');return}
  const available=Math.min((start>=P.a*60&&start<=P.b*60-5?P.b*60:1440)-start,...gunun(d).filter(b=>startMin(b)>start).map(b=>startMin(b)-start));
  const vs=visible(),groups=[...new Set(vs.map(x=>x.g)),'Ekstra'];
  let tab=groups[0];
  openSheet(close=>{
    const group=h('div',{class:'wp-tabs',role:'group','aria-label':'Ders grubu'}),list=h('div',{class:'wp-select'});
    const render=()=>{
      group.replaceChildren(...groups.map(g=>h('button',{type:'button',text:g,'aria-pressed':String(tab===g),onclick:()=>{tab=g;render()}})));
      const ids=tab==='Ekstra'?EX.map(x=>x[0]):[...vs.filter(x=>x.g===tab).map(x=>x.id),'x:mola'];
      list.replaceChildren(...ids.map(s=>{
        const [ic,hue]=styleFor({s}),f=info(s);
        return h('button',{class:'wp-choice wp-'+hue,type:'button',onclick:()=>{
          const b={i:uid(),d,h:start/60,s};setU(b,Math.min(available,s==='x:mola'?15:SURE));
          close();sonra(()=>duzenle(b,true))
        }},[glyph(ic),h('span',{text:f.n})])
      }))
    };render();
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Ders ekle'}),h('span',{class:'hp-bo'})]),group,list]
  },'hp-p wp-picker')
}
setView();
back.className='wp-back';back.setAttribute('aria-label','Ana sayfa');back.replaceChildren(back.firstChild);wrap.prepend(back);

/* ---------- açılış ---------- */
function ac(){IM=SEL=MOLA=null;boardDay=Math.max(0,week().indexOf(today()));boardStamp="";iz.classList.remove('fir');OD=Math.max(0,week().indexOf(today()));for(let i=0;i<7;i++)HF[i]=i===OD?1:0;HE=LS()==='hafta'?1:0;setView();ciz();yerine();if(timetable)ekCiz()}
addEventListener('hashchange',()=>{if(burada())ac();else if(ACIK||IM||SEL){panel(false);IM=SEL=null}});
/* şu an çizgisi ve çalışılan süre dakikada bir güncellensin */
setInterval(()=>{if(burada()&&S&&!D&&!T&&!K&&!document.querySelector('.sheet.in'))ciz()},60000);
if(typeof S!=='undefined'&&S){if(burada())ac()}
else{const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);if(burada())ac()}},300)}
})();
