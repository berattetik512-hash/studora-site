/* Studora: birleşik sayfalar.
   "Ders Defteri" = Konular + Sorular, "Analiz ve Deneme" = Isı Haritası + Denemeler.
   Sayfalar aynı kalır; üstte kayan bir anahtar, sağa/sola parmak hareketi ve yanlara kayan geçiş animasyonu ile tek sayfa gibi davranır. */
(()=>{
const DUOS=[
  {n:'Ders Defteri',s:'Konular · Sorular',p:[['konu','Konular'],['soru','Sorular']]},
  {n:'Analiz ve Deneme',s:'Genel bakış · Denemeler',p:[['isi','Genel bakış'],['analiz','Denemeler']]},
  {n:'Hedef ve Plan',s:'Günlük · Haftalık plan',p:[['plan','Günlük'],['hafta','Haftalık']]}
];
const duoOf=k=>DUOS.find(d=>d.p.some(x=>x[0]===k));
const idx=(d,k)=>d.p.findIndex(x=>x[0]===k);
const BOOK=DUOS[0],inBook=k=>k==='konu'||k==='soru',pgOf=k=>document.getElementById('p-'+k);
/* telefon boşken çalıştır (Safari'de requestIdleCallback yok) */
const idle=f=>window.requestIdleCallback?requestIdleCallback(()=>f(),{timeout:700}):setTimeout(f,80);
/* sayfa geçişi (app.js route) bittikten sonra, boşta */
const afterRoute=f=>{let an=[];try{an=routeAnimations.slice()}catch(e){}Promise.all(an.map(x=>x.finished.catch(()=>{}))).then(()=>idle(f))};

/* ---------------------------------------------------------------------------------------------
   DERS DEFTERİ: Konular ⇄ Sorular
   Akıcılığın kuralları (ölçerek bulundu):
   - Kayma başlarken ve biterken sayfaların alt öğelerine dokunan hiçbir şey yapılmaz (inert, pointer-events,
     görünür/gizli geçişi, CSS değişkeni yok). Yalnızca iki sayfa kutusunun transform'u ve sınıfı değişir.
   - Yerleşim (layout) okuyan hiçbir çağrı yok: genişlik önceden, boşta ölçülür; animasyon yüzde ile kayar.
   - Bekleyen yarı ekranın yanında hazır durur (çizilmiş, yerleşmiş); Sorular yalnızca veri değiştiyse yeniden çizilir.
   - Pahalı ama gerekli işler (inert) kayma sürerken yapılır: kayma ekran kartında (compositor) yürür, takılmaz.
   --------------------------------------------------------------------------------------------- */
let slide=null,bookPending=null,G=null,lineAn=[];
/* sayfa genişliği ve bilgisayarda yan menü payı: ölçüm yerleşimi zorlar, o yüzden önbellekte */
function geom(){if(G)return G;
  for(const k of [curP,'konu','soru']){const el=inBook(k)&&pgOf(k);if(el&&el.offsetWidth){G={w:el.offsetWidth,clip:el.offsetLeft>1};return G}}
  return {w:Math.max(1,innerWidth),clip:false}}
addEventListener('resize',()=>{G=null},{passive:true});
new MutationObserver(()=>{G=null}).observe(document.documentElement,{attributes:true,attributeFilter:['data-dv']});

/* bekleyen yarı (Konular'dayken Sorular, ya da tersi) .bk-pre ile ekranın hemen yanında hazır durur */
function park(){const k=typeof curP==='string'?curP:'',on=inBook(k);
  for(const x of ['konu','soru']){const el=pgOf(x);if(!el||(slide&&(el===slide.a||el===slide.b)))continue;
    if(on&&x!==k){if(!el.classList.contains('bk-pre'))el.classList.add('bk-pre','hide');if(!el.inert)el.inert=true}
    else{if(el.classList.contains('bk-pre')){el.classList.remove('bk-pre');if(on)el.classList.remove('hide')}if(el.inert)el.inert=false}}}
const prepSoru=()=>{const b=pgOf('soru');if(b)b.dispatchEvent(new Event('bookprepare'))};   /* soru.js: veri değiştiyse yeniden çizer */

/* Gösterge, sürükleme boyunca parmakla ve bırakıldığında sayfayla aynı hızda ilerler. */
const dropAt=(a,b,f)=>'translateX('+((a+(b-a)*f)*100).toFixed(3)+'%)';
const slideTime=remaining=>Math.round(120+205*Math.min(1,remaining));
const lines=()=>{const l=[];for(const k of ['konu','soru']){const e=document.querySelector('#p-'+k+' .duo .duo-ind');if(e)l.push(e)}return l};
function lineStop(){const l=lineAn;lineAn=[];l.forEach(x=>x.cancel())}
/* parmak sürüklerken: balon parmağı izler (CSS geçişi kapalı, yoksa geriden gelir) */
function lineSet(a,b,f){lineStop();lines().forEach(l=>{l.style.transition='none';l.style.transform=dropAt(a,b,f)})}
function lineRest(){lineStop();lines().forEach(l=>{l.style.removeProperty('transition');l.style.removeProperty('transform')})}
function moveLine(from,to,f0){const a=idx(BOOK,from),b=idx(BOOK,to),st=f0||0;lineStop();
  const fr=[{transform:dropAt(a,b,st)},{transform:dropAt(a,b,1)}];
  const mine=lines().map(l=>{
    l.style.transition='none';l.style.removeProperty('transform');
    return studoraMotion.play(l,fr,{duration:slideTime(1-st)});
  });
  lineAn=mine;
  Promise.all(mine.map(x=>x.finished)).then(()=>{if(lineAn===mine){lineAn=[];lines().forEach(l=>l.style.removeProperty('transition'))}},()=>{})}

/* Bilgisayarda sayfa sol menünün yanında başlar: kayarken menünün üstüne taşan kısmı gizlenir */
const clipAt=v=>'inset(0 0 0 '+Math.max(0,-v)+'px)';
function startSlide(from,to){
  if(slide)dropSlide();
  const a=pgOf(from),b=pgOf(to);
  /* sayfaya yeni gelinmişse açılış animasyonunu bitmiş say (iptal etmek yerine: app.js temizliği normal çalışsın) */
  try{routeAnimations.forEach(x=>{const t=x.effect&&x.effect.target;if((t===a||t===b)&&x.playState!=='finished')x.finish()})}catch(e){}
  decorate(to);
  if(to==='soru')prepSoru();
  if(!b.classList.contains('bk-pre'))b.classList.add('bk-pre');   /* çok erken dokunuş: henüz yan tarafa yerleşmemişti */
  const g=geom();
  slide={a,b,from,to,dir:to==='soru'?1:-1,x:0,w:g.w,clip:g.clip,an:null,settling:false,commit:false}}
function moveSlide(x){const p=slide;
  p.x=Math.max(0,Math.min(p.w,-p.dir*x))*(-p.dir);
  p.a.style.transform='translate3d('+p.x+'px,0,0)';
  p.b.style.transform='translate3d('+(p.x+p.w*p.dir)+'px,0,0)';
  if(p.clip){p.a.style.clipPath=clipAt(p.x);p.b.style.clipPath=clipAt(p.x+p.w*p.dir)}
  lineSet(idx(BOOK,p.from),idx(BOOK,p.to),Math.min(1,Math.abs(p.x)/p.w))}
function finishSlide(commit){const p=slide;if(!p)return Promise.resolve(false);
  if(p.an)p.an.forEach(x=>x.cancel());
  p.settling=true;p.commit=commit;
  const W=p.w,dest=commit?-W*p.dir:0,left=Math.abs(dest-p.x)/W;
  /* dokunuşla başlayan kayma yüzde ile yürür: tam bir ekran, ölçüme bağlı değil */
  const pct=!p.x&&!p.clip,at=v=>pct?(v/W*100)+'%':v+'px';
  const o={duration:slideTime(left),fill:'forwards'};
  p.an=[p.a,p.b].map((el,i)=>studoraMotion.play(el,[p.x,dest].map(v=>{const t=v+i*p.dir*W,f={transform:'translate3d('+at(t)+',0,0)'};if(p.clip)f.clipPath=clipAt(t);return f}),o));
  /* gelen sayfayı etkileşime aç: alt öğelerin stilini yeniden hesaplatır. Bu yüzden kayma başladıktan sonra yapılır
     (kayma ekran kartında yürür, ana iş parçacığındaki bu iş onu takılmaz); ilk kareyi geciktirmez */
  if(commit)p.an[1].ready.then(()=>setTimeout(()=>{if(slide===p&&p.b.inert)p.b.inert=false},16),()=>{});
  return Promise.all(p.an.map(x=>x.finished)).then(()=>slide===p,()=>false)}
/* kayma bitti: son durum yalnızca iki sayfa kutusunda yazılır (yerleşim okunmaz) */
function settle(p){const {a,b}=p;
  b.classList.remove('hide','bk-pre');if(b.inert)b.inert=false;
  a.classList.add('hide','bk-pre');
  for(const el of [a,b]){el.style.removeProperty('transform');el.style.removeProperty('clip-path')}
  p.an.forEach(x=>x.cancel());
  if(slide===p)slide=null;
  a.scrollTop=0;   /* bir dahaki gelişte en üstten başlasın (ekran dışında, görünmez) */
  idle(()=>{if(a.classList.contains('bk-pre')&&!a.inert)a.inert=true})}
/* geri bırakıldı (parmakla yarım kaydırıp vazgeçince): sayfalar zaten başladıkları yerde */
function unwind(p){if(slide!==p)return;slide=null;p.an&&p.an.forEach(x=>x.cancel());
  for(const el of [p.a,p.b]){el.style.removeProperty('transform');el.style.removeProperty('clip-path')}}
/* yarıda kes (başka sayfaya gidildi vb.): her şeyi o anki sayfaya göre düzelt */
function dropSlide(){const p=slide;if(!p)return;slide=null;p.an&&p.an.forEach(x=>x.cancel());
  for(const el of [p.a,p.b]){el.style.removeProperty('transform');el.style.removeProperty('clip-path')}
  lineRest();park()}
/* kayma sürerken sayfalardaki dokunuşlar yok sayılır (inert yerine: stil hesabı gerektirmez) */
document.addEventListener('click',e=>{const p=slide;if(p&&p.settling&&(p.a.contains(e.target)||p.b.contains(e.target))){e.preventDefault();e.stopPropagation()}},true);

/* app.js route() Konular ⇄ Sorular geçişini buraya bırakır */
window.bookRoute=(from,to)=>{
  if(bookPending===to){bookPending=null;return true}   /* kendi kaymamız bitti: sayfalar zaten son yerinde */
  bookPending=null;if(!pgOf(from)||!pgOf(to))return false;
  if(RM||slide){if(slide)dropSlide();else park();return true}
  /* adres dışarıdan değişti (geri tuşu vb.): şimdi kaydır */
  startSlide(from,to);moveLine(from,to,0);
  const p=slide;finishSlide(true).then(ok=>{if(ok&&slide===p)settle(p)});
  return true};
/* Defterden başka bir sayfaya gidiliyor: yarıda kalan kayma varsa düzelt */
window.bookLeave=()=>{
  bookPending=null;if(slide)dropSlide();
  // Hızlı çıkış/dönüşte boşta çalışan park() henüz eski bekleme sınıfını kaldırmamış olabilir.
  for(const k of ['konu','soru']){
    const el=pgOf(k);
    if(el&&el.classList.contains('bk-pre')){
      el.classList.remove('bk-pre');el.inert=false;
    }
  }
};

/* --- geçiş: Defter'de iki sayfa yan yana kayar, adres ancak kayma bitince değişir --- */
function sw(d,from,to){if(from===to)return;
  if(d===BOOK){
    window.__duoFrom=null;window.__duoDir=0;
    if(RM||curP!==from||!pgOf(from)||!pgOf(to)){go(to);return}
    if(slide&&slide.settling&&slide.commit&&slide.to===to)return;
    if(!slide||slide.settling||slide.from!==from||slide.to!==to)startSlide(from,to);
    const p=slide;bookPending=to;
    moveLine(from,to,Math.min(1,Math.abs(p.x)/p.w));
    try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}
    finishSlide(true).then(ok=>{if(ok&&slide===p){settle(p);go(to)}});
    return}
  const a=idx(d,from),b=idx(d,to);window.__duoDir=b>a?1:-1;window.__duoFrom=a;
  const sg=document.querySelector('#p-'+from+' .duo');if(sg)sg.style.setProperty('--i',b);
  try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}
  go(to)}

function seg(d,k){const i=idx(d,k);
  const bs=d.p.map(([pk,t],j)=>h('button',{type:'button',role:'tab','aria-selected':String(j===i),class:j===i?'on':'',onclick:()=>sw(d,k,pk)},[h('span',{text:t})]));
  return h('div',{class:'duo',role:'tablist','aria-label':d.n,style:'--i:'+i+';--n:'+d.p.length},[h('i',{class:'duo-ind','aria-hidden':'true'}),...bs])}

function decorate(k){const d=duoOf(k),pg=$('#p-'+k);if(!d||!pg)return;
  const inn=pg.querySelector(':scope>.in');if(!inn)return;
  const lt=inn.querySelector(':scope>h1.lt'),nt=pg.querySelector(':scope>.nb .nt');
  if(lt&&lt.textContent!==d.n)lt.textContent=d.n;if(nt&&nt.textContent!==d.n)nt.textContent=d.n;
  let sg=inn.querySelector(':scope>.duo');
  if(!sg){sg=seg(d,k);if(lt)lt.after(sg);else inn.prepend(sg);swipe(pg,d,k)}
  return sg}

/* --- parmakla kaydırma: yatay hareket kilitlenince sayfa parmağı izler; yeterince kayarsa diğer sekmeye geçer --- */
const scrollsX=el=>{for(let e=el;e&&e!==document.body;e=e.parentElement){if(e.matches('#p-konu,#p-soru'))break;if(e.scrollWidth>e.clientWidth+4){const o=getComputedStyle(e).overflowX;if(o==='auto'||o==='scroll')return true}
  if(e.matches&&e.matches('input,textarea,select,[contenteditable],.td-knob,.heat,.hp-iz.od,.hp-b'))return true}return false};
function swipe(pg,d,k){const inn=pg.querySelector(':scope>.in'),book=d===BOOK;let x0=0,y0=0,lock=0,dx=0,on=false,vx=0,lx=0,lt=0,tg=null,recoil=null;
  pg.addEventListener('touchstart',e=>{
    if(book&&slide&&!slide.settling&&slide.a===pg)dropSlide();   /* önceki sürükleme yarıda kaldıysa */
    if((slide&&slide.settling)||e.touches.length!==1){on=false;return}
    if(recoil){recoil.cancel();recoil=null}
    on=true;lock=0;dx=0;vx=0;tg=e.target;x0=lx=e.touches[0].clientX;y0=e.touches[0].clientY;lt=performance.now()},{passive:true});
  pg.addEventListener('touchmove',e=>{if(!on)return;const t=e.touches[0],ax=t.clientX-x0,ay=t.clientY-y0;
    /* yön kararı erken ve hoşgörülü: hafif çapraz hareket de yatay sayılır.
       Yatay kayan bir şeyin üstündeyse (şerit, metin kutusu) hareket ona bırakılır; bu kontrol yalnızca yatay harekette yapılır */
    if(!lock){if(Math.abs(ax)>8&&Math.abs(ax)>Math.abs(ay)*1.15){if(scrollsX(tg)){on=false;return}lock=1}else if(Math.abs(ay)>10){on=false;return}else return}
    e.preventDefault();
    /* parmağın hızı (px/ms): kısa ama hızlı bir fiske de sayfayı geçirir */
    const now=performance.now(),dt=now-lt;if(dt>0){const v=(t.clientX-lx)/dt;vx=vx*.4+v*.6}lx=t.clientX;lt=now;
    const i=idx(d,k),can=(ax<0&&i<d.p.length-1)||(ax>0&&i>0);dx=can?ax:ax*.25;
    if(book){
      if(!RM&&curP===k){
        if(!slide||slide.settling||slide.a!==pg)startSlide(k,d.p[1-i][0]);
        moveSlide(dx)}
      return}
    if(RM)return;
    inn.style.transition='none';inn.style.transform='translateX('+(Math.tanh(dx/145)*35)+'px)';inn.style.opacity=String(1-Math.min(.35,Math.abs(dx)/900))},{passive:false});
  const end=e=>{if(!on)return;on=false;const i=idx(d,k),W=Math.max(1,book&&slide?slide.w:pg.clientWidth);
    /* parmak bir süredir durduysa hız sıfırlanır (yavaşça bırakınca fiske sayılmaz) */
    if(performance.now()-lt>90)vx=0;
    /* geçiş: ekranın %22'si kadar kaydırmak ya da 0,25 px/ms üstü bir fiske (en az 24 px) yeter; ters yöne fiske iptal eder */
    const far=Math.abs(dx)>Math.min(110,W*.22),fling=Math.abs(vx)>.25&&Math.abs(dx)>24&&Math.sign(vx)===Math.sign(dx),back=Math.abs(vx)>.25&&Math.sign(vx)!==Math.sign(dx);
    const go_=e.type!=='touchcancel'&&lock&&(fling||(far&&!back)),j=go_?(dx<0?i+1:i-1):i;
    if(book){
      if(lock&&j!==i&&j>=0&&j<d.p.length)sw(d,k,d.p[j][0]);
      else if(slide&&slide.a===pg&&!slide.settling){const p=slide;moveLine(p.to,p.from,1-Math.min(1,Math.abs(p.x)/p.w));finishSlide(false).then(ok=>{if(ok)unwind(p)})}
      return}
    const switching=lock&&j!==i&&j>=0&&j<d.p.length;
    const start=inn.style.transform,opacity=inn.style.opacity;
    inn.style.transition='';inn.style.transform='';inn.style.opacity='';
    if(!RM&&start){
      const target=switching?start:'none';
      recoil=studoraMotion.play(inn,[{transform:start,opacity},{transform:target,opacity:1}],{duration:200});
    }
    if(switching)sw(d,k,d.p[j][0])};
  pg.addEventListener('touchend',end,{passive:true});
  /* Tarayıcı hareketi devraldığında geçişi geri sar. */
  pg.addEventListener('touchcancel',end,{passive:true})}

/* --- her geçişte anahtarı ve alt menüyü güncelle; göstergeyi önceki sekmeden kaydırarak getir --- */
function onRoute(){const k=location.hash.slice(1)||'home',d=duoOf(k);if(!d)return;
  const sg=decorate(k);if(!sg)return;const i=idx(d,k),from=window.__duoFrom;
  if(d===BOOK)return;
  if(from!=null&&from!==i&&!RM){sg.classList.add('nt');sg.style.setProperty('--i',from);void sg.offsetWidth;sg.classList.remove('nt')}
  requestAnimationFrame(()=>{sg.style.setProperty('--i',i);sg.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-selected',String(j===i))})});
  window.__duoFrom=null}
addEventListener('hashchange',()=>{const k=location.hash.slice(1)||'home';
  /* Defter'e gelindi ya da içinde geçildi: diğer yarıyı, sayfa geçişi bittikten sonra boşta yan tarafa yerleştir */
  if(inBook(k)){afterRoute(()=>{park();if(curP==='konu')prepSoru();idle(geom)});return}
  bookPending=null;if(slide)dropSlide();afterRoute(park);requestAnimationFrame(onRoute)});

/* --- ana ekran: iki kısayol yerine tek kısayol; alt menüde "Defter" --- */
function homeRows(){DUOS.forEach(d=>{const [a,b]=d.p.map(x=>x[0]);
    const ra=document.querySelector('#p-home .row[data-g="'+a+'"]'),rb=document.querySelector('#p-home .row[data-g="'+b+'"]');
    if(rb)rb.classList.add('duo-hide');
    if(ra){const n=ra.querySelector('.n');if(n&&n.firstChild&&n.firstChild.nodeType===3){if(n.firstChild.textContent!==d.n)n.firstChild.textContent=d.n;const sm=n.querySelector('small');if(sm&&sm.textContent!==d.s)sm.textContent=d.s}}});
  const nb=document.querySelector('.nav button[data-g="konu"]');if(nb){const t=[...nb.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(t&&t.textContent!=='Defter')t.textContent='Defter'}}
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);homeRows();DUOS.forEach(d=>d.p.forEach(([k])=>decorate(k)));onRoute();
  /* Sorular sayfasını boşta önceden hazırla, Defter açıksa diğer yarıyı yan tarafa yerleştir: ilk kaydırmada çizim beklenmesin */
  afterRoute(()=>{prepSoru();park();idle(geom)})}},300);
/* başka modüller başlığı yeniden yazarsa (sınav türü değişimi vb.) geri al */
new MutationObserver(()=>{DUOS.forEach(d=>d.p.forEach(([k])=>{const lt=document.querySelector('#p-'+k+'>.in>h1.lt');if(lt&&lt.textContent!==d.n)lt.textContent=d.n}))}).observe(document.body,{subtree:true,characterData:true,childList:true});
})();
