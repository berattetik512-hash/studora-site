/* Studora: ana ekran, telefon ve tablet (bilgisayarda anasayfa.js ve kis.js; ayrım index.html başında: window.KIS)
   1) Manzara: saate göre değişen gökyüzü ve dağın arkasından yükselen gün sayısı. Günlük hedef dolunca zirveye bayrak dikilir.
   2) Bugün: süre, hedef, tek dokunuşla sayaç, son 7 gün (her gün bir çam, hedefe göre uzar) ve seri.
   3) Araçlar: iki sekme (Çalışma, Sosyal). Sekmeye dokununca, hapı ya da sayfayı parmakla kaydırınca diğerine akar.
      Her satırın altında genel açıklama yerine o anki durumun yazar.
   4) Sağ üstte bildirim zili: arkadaşlık istekleri, okunmamış mesajlar, oda davetleri, tekrar zamanı gelen konular, sohbet serileri. */
/* Nadiren açılan Haftalık Özet hikâyesi (wrapped.js) açılışta yüklenmez; ilk açılışta indirilir. */
if(typeof window.openWrapped!=='function'){let p=null;
  const load=()=>p||(p=new Promise((ok,no)=>{
    function request(retry){
      const s=document.createElement('script');
      s.src='wrapped.js?v=18'+(retry?'&retry=1':'');
      const failed=()=>{s.remove();if(!retry)return request(true);p=null;no()};
      s.onload=()=>window.openWrapped===stub?failed():ok();
      s.onerror=failed;document.head.append(s);
    }
    request(false);
  }));
  const stub=function(r){
    /* tarayıcılar sesi ancak dokunuşun içinde açar: dosya inene kadar ses bağlamı hazır bekler (sessize alınmışsa açılmaz) */
    try{const A=window.AudioContext||window.webkitAudioContext;if(!r?.yearEnd&&A&&!window.studoraOzetAC&&localStorage.getItem('studora_ozet_ses')!=='0'){window.studoraOzetAC=new A();window.studoraOzetAC.resume().catch(()=>{})}}catch(e){}
    load().then(()=>{if(window.openWrapped!==stub)window.openWrapped(r)}).catch(()=>{try{const c=window.studoraOzetAC;window.studoraOzetAC=null;if(c)c.close()}catch(e){}try{toast('Haftalık özet yüklenemedi, internetini kontrol et')}catch(e){}})};
  window.openWrapped=stub}
(()=>{
const home=$('#p-home'),hero=$('#an-hero'),list=$('#home-list');
const SVG=(d,w)=>'<svg viewBox="0 0 24 24" width="'+(w||20)+'" height="'+(w||20)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const shown=()=>typeof S!=='undefined'&&S&&!document.hidden&&!home.classList.contains('hide');

/* ---------- 1) Manzara ---------- */
const layers=[$('#an-back'),$('#an-front')];
if(window.STUDORA_SAHNE){layers[0].innerHTML=STUDORA_SAHNE.back;layers[1].innerHTML=STUDORA_SAHNE.front}
let fitW='',cover=1e9;
/* Çizim esnetilmez. Telefonda ortadan görünür; geniş ekranda sol kenar gün sayısına hizalanır, sağa doğru manzara açılır.
   k: ölçek, b: kar çizgisinin altında kalan pay (bilgisayarda bilgi satırı tek sıra olduğu için daha az) */
function fit(){const w=hero.clientWidth;if(!w)return;
  const sa=$('#sa'),safe=sa?sa.getBoundingClientRect().top:0;cover=hero.offsetHeight-34-safe;
  const H=hero.clientHeight,pc=document.documentElement.dataset.dv==='p',key=w+(pc?'p'+H:'');if(key===fitW)return;fitW=key;
  /* bilgisayarda manzara pencereye göre büyür: dağ, sayı ve kar aynı oranda */
  const k=pc?Math.max(1.3,(H-28)/332):w>=640?1.2:1,b=pc?(164+Math.max(0,H-460)*.16)/k:174,W=w/k,x0=w<640?-W/2:-187-hero.querySelector('.an-lb').offsetLeft/k;
  layers.forEach(s=>{s.setAttribute('viewBox',x0.toFixed(1)+' -300 '+W.toFixed(1)+' '+(300+b));s.style.height=(300+b)*k+'px'});
  hero.style.setProperty('--k',k);hero.style.setProperty('--b',b);hero.style.setProperty('--ox',(-x0*k).toFixed(1)+'px')}
new ResizeObserver(()=>{fit();num()}).observe(hero);hero.addEventListener('vadi',()=>{num();tint()});
/* tarih girilmemişse "Tarih seç" Ayarlar'ı açar; girilmişse sayı yalnızca yazıdır */
const cdB=hero.querySelector('.an-cd'),secim=()=>{const v=!!S&&!S.goal;cdB.classList.toggle('sec',v);cdB.tabIndex=v?0:-1};cdB.addEventListener('click',()=>{if(S&&!S.goal)go('ayar')});
/* Rakamların genişliği her gün değişir (179, 208…): sayı büyük dağa kadar olan boşluğa sığdırılır, tabanı hep ormanda kalır */
const cdh=$('#cdh');let numK='';
function num(){const key=cdh.textContent+'|'+cdh.className+'|'+fitW+hero.classList.contains('vadi');if(key===numK||!cdh.offsetWidth)return;numK=key;
  cdh.style.fontSize='';if(cdh.className==='txt'||hero.classList.contains('vadi'))return;
  const base=parseFloat(getComputedStyle(cdh).fontSize),st=hero.style,room=parseFloat(st.getPropertyValue('--ox'))+64*st.getPropertyValue('--k')-cdh.offsetLeft,need=cdh.offsetWidth-base*.06;
  if(need>room)cdh.style.fontSize=(base*room/need).toFixed(1)+'px'}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{numK='';num()});
function sky(){const h=new Date().getHours(),t=h<5||h>=20?'gece':h<10?'sabah':h<17?'gunduz':'aksam';if(home.dataset.t!==t){home.dataset.t=t;tint()}}
/* içerik manzaranın üstünü örtünce saatin ve pilin altı düz zemin olur */
const nb=home.querySelector('.nb');let covered=false;
home.addEventListener('scroll',()=>{const c=home.scrollTop>cover;if(c!==covered){covered=c;nb.classList.toggle('on',c);if(window.snowCover)snowCover(c);tint()}},{passive:true});
/* Android'de durum çubuğu gökyüzüyle aynı renkte başlar; başka sayfada ve kaydırınca zemin rengine döner */
const theme=document.querySelector('meta[name="theme-color"]'),plain=theme&&theme.content;
function tint(){if(!theme)return;const c=shown()&&!covered?getComputedStyle(home).getPropertyValue('--s1').trim()||plain:plain;if(theme.content!==c)theme.content=c}

sky();setInterval(sky,60000);

/* ---------- 2) Bugün ---------- */
const val=hero.querySelector('.an-v'),target=hero.querySelector('.an-goal'),start=hero.querySelector('.an-go'),week=hero.querySelector('.an-wk'),run_=hero.querySelector('.an-st');
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.86l11-6.800a1 1 0 0 0 0-1.720l-11-6.800A1 1 0 0 0 8 5.200z"/></svg>';
const PAUSE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4.200" height="14" rx="1.300"/><rect x="13.800" y="5" width="4.200" height="14" rx="1.300"/></svg>';
const SNOW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.300 7l17.400 10M3.300 17L20.700 7M9.500 3.500L12 6l2.500-2.500M9.500 20.500L12 18l2.500 2.500M3 10l3.400-.9L5.500 5.700M21 14l-3.400.9.9 3.400M3 14l3.400.9-.9 3.400M21 10l-3.400-.9.9-3.400"/></svg>';
const DAY=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
/* son 7 gün: her gün bir çam. Boyu günlük hedefe göre uzar; bugünün arkasındaki soluk çam hedefin boyudur */
const LEFT='M11.5 38V31H14.5V38ZM13 18.2L0.8 33.4L7.9 31.7L13 32.7ZM13 9.9L3.5 25.1L9 23.4L13 24.3ZM13 0L6.2 16.7L10.1 15L13 16Z',RIGHT='M13 18.2L25.1 33.4L18.1 31.7L13 32.7ZM13 9.9L22.5 25.1L17 23.4L13 24.3ZM13 0L19.8 16.7L15.9 15L13 16Z',svg=(c,p)=>'<svg class="'+c+'" viewBox="0 0 26 38">'+p+'</svg>';
const TREE=svg('an-tr','<path d="'+LEFT+'"/><path class="lit" d="'+RIGHT+'"/>');
const trees=Array.from({length:7},(_,i)=>{const e=h('i',{class:'an-p','aria-hidden':'true'});e.innerHTML=(i===6?svg('an-gh','<path d="'+LEFT+RIGHT+'"/>'):'')+TREE;return e});
week.append(...trees);run_.innerHTML=SNOW+'<span></span>';
const set=stx;
const long=m=>{const x=Math.floor(m/60),r=m%60;return [x&&x+' saat',(r||!x)&&r+' dakika'].filter(Boolean).join(' ')};
function now(){
  num();
  const t=today(),live=window.runLiveMin?runLiveMin():0,m=Math.max(0,Math.round((S.days[t]||0)+live)),goal=Math.max(1,Math.round((S.dg||4)*60)),done=m>=goal;
  const key=m+'|'+goal;
  if(val.dataset.k!==key){val.dataset.k=key;const x=Math.floor(m/60),r=m%60,part=(n,u)=>[h('b',{text:String(n)}),h('i',{text:u})];
    val.replaceChildren(...(x?part(x,'sa'):[]),...(r||!x?part(r,'dk'):[]));
    set(target,done?'hedef tamam':'hedef '+(S.dg||4).toLocaleString('tr')+' sa');hero.classList.toggle('an-done',done)}
  const run=!!S.run,pa=run&&!!S.pa,bk=run?(pa?'p':'r'):m?'c':'s';
  if(start.dataset.k!==bk){start.dataset.k=bk;start.classList.toggle('on',run);
    start.innerHTML=(run?(pa?PAUSE:'<i class="an-dot"></i>'):PLAY)+'<span></span>';
    start.setAttribute('aria-label',run?(pa?'Sayaç duraklatıldı, sayaca git':'Sayaç çalışıyor, sayaca git'):'Çalışmaya başla')}
  let label=m?'Devam et':'Başla';
  if(run){const s=Math.max(0,Math.floor((window.runMs?runMs():0)/1000)),H=Math.floor(s/3600),p=n=>String(n).padStart(2,'0');label=(H?H+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)}
  set(start.lastChild,label);
  const said=[];
  trees.forEach((e,i)=>{const d=new Date();d.setDate(d.getDate()-6+i);const v=Math.round((S.days[ymd(d)]||0)+(i===6?live:0)),w=d.getDay();
    const f=v?(.32+.68*Math.min(1,v/goal)).toFixed(3):'0';
    if(e.dataset.f!==f){e.dataset.f=f;e.style.setProperty('--h',f);e.classList.toggle('nil',!v)}
    said.push((i===6?'bugün':DAY[w])+' '+long(v))});
  const aria='Son 7 gün: '+said.join(', ')+'. Analiz ve Deneme sayfasını aç';if(week.getAttribute('aria-label')!==aria)week.setAttribute('aria-label',aria);
  let n=0;try{n=streak()}catch(e){}if(run_.hidden!==!n)run_.hidden=!n;set(run_.lastChild,n+' gün seri');
}

/* ---------- 3) Araçlar ---------- */
const WORK=new Set(['konu','soru','sayac','calisma','isi','analiz','plan','hafta','hedef','tekrar','flashcard','notlar','harita','sozluk','odalar']);
/* Sayaç üstteki düğmede ve alt menüde; YKS sayfası gün sayısında; Envanter SP Mağazası'nda */
const GONE=new Set(['calisma','sayac','envanter']);
const keyOf=r=>r.id==='rm-home'?'odalar':r.id==='air-home'?'air':r.dataset.g||'';
const rowOf=k=>k==='odalar'?$('#rm-home'):k==='air'?$('#air-home'):list.querySelector('.row[data-g="'+k+'"]');
const edit=h('button',{type:'button',text:'Düzenle',onclick:()=>window.homeEdit&&homeEdit()});
const seg=home.querySelector('.an-tabs>.lq'),tabs=[...seg.children],NAME=['Çalışma','Sosyal'];seg.after(edit);
const pans=[0,1].map(i=>h('div',{class:'an-pan',role:'tabpanel',id:'an-p'+i,'aria-labelledby':'an-t'+i}));
list.append(...pans);
let colN=0;
/* bilgisayar: Çalışma ve Sosyal yan yana durur, sekme yok */
const ikili=()=>!!window.PC&&innerWidth>=1100,cols=()=>ikili()?2:list.clientWidth>=660?4:2;
/* Satırı kendi sekmesine koyar; genişliğini ve panelin köşelerini hesaplar */
function lay(){
  const c=cols();if(c!==colN){colN=c;list.style.setProperty('--c',c)}
  const sec=[[],[]];
  for(const r of list.querySelectorAll('.row')){const k=keyOf(r),s=WORK.has(k)?0:1;
    if(r.dataset.sec!==String(s))r.dataset.sec=s;if(r.parentNode!==pans[s])pans[s].append(r);
    const gone=GONE.has(k)||r.classList.contains('duo-hide');r.classList.toggle('an-gone',gone);
    if(!gone&&!r.classList.contains('hm-off'))sec[s].push(r)}
  sec.forEach((a,s)=>{
    a.sort((x,y)=>(keyOf(x)==='konu'?-1:keyOf(x)==='air'?1:0)-(keyOf(y)==='konu'?-1:keyOf(y)==='air'?1:0));
    pans[s].classList.toggle('an-none',!a.length);
    let x=0,y=0;const cell=[];
    a.forEach((r,i)=>{const k=keyOf(r),next=a[i+1];let w=k==='konu'?2:k==='air'?c:1;
      if(k!=='air'&&(!next||keyOf(next)==='air'))w=c-x;   /* bölümün son satırı boşluk bırakmaz */
      if(x+w>c){x=0;y++}
      cell.push([r,x,y,w]);x+=w;if(x>=c){x=0;y++}});
    const last=cell.length?cell[cell.length-1][2]:0;
    cell.forEach(([r,x,y,w],i)=>{r.style.order=i;r.style.gridColumn='span '+w;
      const R=(a,b)=>a&&b?'20px':'0px',L=x===0,E=x+w===c;
      r.style.borderRadius=[R(y===0,L),R(y===0,E),R(y===last,E),R(y===last,L)].join(' ')})})}
window.homeLay=lay;
/* satır eklenince, gizlenince ya da taşınınca yeniden yerleştir */
let queued=false;const relay=()=>{if(queued)return;queued=true;queueMicrotask(()=>{queued=false;lay()})};
for(const e of [list,...pans])new MutationObserver(relay).observe(e,{childList:true});
new MutationObserver(r=>{if(r.some(x=>x.target.matches('.row')))relay()}).observe(list,{subtree:true,attributes:true,attributeFilter:['class']});

/* --- Çalışma ⇄ Sosyal: hap ve içerik tek yaya bağlı, hangisini sürüklersen diğeri de onunla gider --- */
let tab=0,W=0,wide=false;
/* telefonda paneller yan yana kayar; geniş ekranda kısa bir kayma ve erime yeter */
const pan=i=>(s,g)=>{const d=i-(s.x-g.c[0])/((g.c[1]-g.c[0])||1);
  return {transform:'translate3d('+(d*(wide?72:W)).toFixed(2)+'px,0,0)',opacity:wide?Math.max(0,1-Math.abs(d)*1.7).toFixed(3):'1'}};
/* sekmelerin boyu farklı: altındaki kart da aynı yayla yukarı aşağı gider, arada boşluk kalmaz */
let tall=[0,0],stale=false;const size=()=>{const n=pans.map(p=>p.offsetHeight),d=n[0]!==tall[0]||n[1]!==tall[1];tall=n;return d};
const below={el:home.querySelector('.an-after'),css:(s,g)=>{const q=Math.max(0,((s.x-g.c[0])/((g.c[1]-g.c[0])||1)-.35)/.65),p=q<1?q*q*(3-2*q):1;   /* giden sekme çekilince yükselir, üstüne binmez */
  return {transform:'translate3d(0,'+(tall[0]+(tall[1]-tall[0])*p-Math.max(tall[0],tall[1])).toFixed(2)+'px,0)'}}};
const flow=sivi(seg,{items:':scope>button',hold:true,cur:()=>tab,pick:setTab,parts:[...pans.map((el,i)=>({el,css:pan(i)})),below],
  start(){pans.forEach(p=>{p.classList.remove('an-off');if(p.inert)p.inert=false})},rest:settle});
function settle(){const iki=ikili();home.classList.toggle('ikili',iki);pans.forEach((p,i)=>{p.classList.toggle('an-off',!iki&&i!==tab);p.inert=!iki&&i!==tab});if(stale){stale=false;flow.setup()}}
function setTab(i){if(i===tab)return;tab=i;tabs.forEach((b,j)=>{b.setAttribute('aria-selected',String(j===i));b.tabIndex=j===i?0:-1})}
tabs.forEach((b,i)=>b.addEventListener('click',()=>setTab(i)));   /* klavye ve ekran okuyucu */
seg.addEventListener('keydown',e=>{const i=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?0:-1;if(i<0)return;e.preventDefault();setTab(i);tabs[i].focus()});
window.homeTab=i=>{setTab(i)};
const see=new ResizeObserver(()=>{const w=list.clientWidth;if(!w)return;const n=w!==W;W=w;wide=w>=700;if(cols()!==colN)lay();if(size()||n){if(flow.busy)stale=true;else flow.setup()}});[list,...pans].forEach(e=>see.observe(e));if(window.PC)addEventListener('resize',()=>{if(home.classList.contains('ikili')!==ikili())settle()});
settle();
/* sayfayı parmakla yana kaydırma: içerik parmağın altında birebir gider, hızlı bir fiske de geçirir */
let P=null,noClick=0;
list.addEventListener('pointerdown',e=>{if(P||ikili()||e.pointerType==='mouse'||home.querySelector('.hm-editing'))return;P={id:e.pointerId,x:e.clientX,y:e.clientY,on:false,lx:e.clientX,lt:e.timeStamp,v:0}});
list.addEventListener('pointermove',e=>{if(!P||e.pointerId!==P.id)return;const dx=e.clientX-P.x,c=flow.g.c,L=c[1]-c[0];
  if(!P.on){if(Math.abs(dx)<8||Math.abs(dx)<Math.abs(e.clientY-P.y)*1.15)return;P.on=true;P.x=e.clientX;P.from=(flow.grab()-c[0])/L;try{list.setPointerCapture(P.id)}catch(x){}}
  const dt=e.timeStamp-P.lt;if(dt>0){P.v=P.v*.45+(e.clientX-P.lx)/dt*.55;P.lx=e.clientX;P.lt=e.timeStamp}
  P.p=P.from-(e.clientX-P.x)/W;flow.drag(c[0]+P.p*L,-P.v*1000/W*L)});
const lift=(e,off)=>{if(!P||e.pointerId!==P.id)return;const q=P;P=null;if(!q.on)return;noClick=performance.now()+350;
  if(e.timeStamp-q.lt>90)q.v=0;const c=flow.g.c,v=-q.v*1000/W,i=off?tab:Math.max(0,Math.min(1,Math.round((q.p||0)+v*.16)));
  setTab(i);flow.drop(i,v*(c[1]-c[0]))};
list.addEventListener('pointerup',e=>lift(e));list.addEventListener('pointercancel',e=>lift(e,true));
list.addEventListener('click',e=>{if(performance.now()<noClick){e.preventDefault();e.stopPropagation()}},true);

/* satırın altındaki yazı: genel açıklama değil, o anki durum */
function put(k,t,hot){const r=rowOf(k),n=r&&r.querySelector('.n');if(!n)return;
  let e=n.querySelector(':scope>.an-s');if(!e){e=h('small',{class:'an-s'});n.append(e)}
  set(e,t);e.classList.toggle('hot',!!hot)}
function texts(){
  try{const vs=visible();let tot=0,dn=0,sum=0;vs.forEach(s=>{sum+=pct(s)*s.t.length;s.t.forEach((_,i)=>{tot++;if(S.st[s.id+'.'+i]==2)dn++})});
    const p=Math.round(sum/Math.max(tot,1)),r=rowOf('konu');put('konu',tot?(tot-dn?(tot-dn)+' konu kaldı':'Bütün konular bitti'):'Kendi derslerini ekle');
    let b=r.querySelector('.an-bar');if(!b){b=h('i',{class:'an-bar','aria-hidden':'true'});r.append(h('b',{class:'an-pc'}),b)}
    set(r.querySelector('.an-pc'),'%'+p);b.style.setProperty('--v',p);r.classList.toggle('an-nobar',!tot)}catch(e){}
  try{const n=$('#rm-home .rm-bd'),c=n&&!n.hidden?parseInt(n.textContent,10)||0:0;put('odalar',S.run&&S.room?'Odadasın':c?c+' oda daveti':'Birlikte çalış',c)}catch(e){}
  try{const ld=[...S.den].sort((a,b)=>a.d.localeCompare(b.d)||a.t-b.t).pop();put('isi',ld?'Son net '+fn(nets(ld)):S.exam==='genel'?'Isı haritan':'İlk denemeni ekle')}catch(e){}
  try{const it=S.plan&&S.plan.d===today()?S.plan.it:[],d=it.filter(x=>x.x).length,w=(new Date().getDay()+6)%7,
      b=S.hp&&S.hp.v===2&&Array.isArray(S.hp.c)?S.hp.c.filter(x=>x.d===w&&x.s!=='x:mola').length:0;
    put('plan',it.length?(d===it.length?'Bugünkü plan tamam':d+'/'+it.length+' görev bitti'):b?'Bugün '+b+' ders var':'Bugün plan yok')}catch(e){}
  try{const n=dueList().length;put('tekrar',S.rpOff?'Kapalı':n?n+' konu bekliyor':'Bekleyen yok',n)}catch(e){}
  put('harita','TYT ve AYT coğrafya');put('sozluk','TDK ve yazım testi');
  try{const n=S.fk&&Array.isArray(S.fk.s)?S.fk.s.length:0;put('flashcard',n?n+' set':'İlk setini oluştur')}catch(e){}
  try{const n=(S.nt||[]).length,t=window.notSay?notSay():0;put('notlar',t?t+' not tekrar bekliyor':n?n+' not':'İlk notunu yaz',t)}catch(e){}
  try{const q=FR.links.filter(l=>l&&!l.ok&&l.from&&l.from!==me()).length,f=friends(),o=f.filter(online).length;
    put('arkadas',q?q+' yeni istek':o?o+' çevrimiçi':f.length?f.length+' arkadaş':'Arkadaş ekle',q)}catch(e){}
  try{const r=rowOf('siralama'),t=r&&r.querySelector('.n').firstChild;if(t&&t.nodeType===3&&t.textContent!=='Sıralama')t.textContent='Sıralama';put('siralama','Bugün kim önde?')}catch(e){}
  try{put('sp',SPX.ready||SPX.sp.bal?(SPX.sp.bal||0).toLocaleString('tr')+' SP':'Puan ve ödüller')}catch(e){}
  put('bahce','Bitkini büyüt');
  put('air',S.airLive?'Uçuşun sürüyor':'Tek başına ya da arkadaşlarınla uç',S.airLive);
}

/* ---------- 4) Bildirimler ---------- */
let bell=null,badge=null;
function setupHead(){
  badge=h('b',{class:'ap-badge',hidden:''});
  bell=h('button',{type:'button',class:'an-ib','aria-label':'Bildirimler',title:'Bildirimler',onclick:openList});
  bell.innerHTML=SVG('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',22);bell.append(badge);
  hero.querySelector('.an-top').append(bell);refresh()}
/* Silinen bildirimler bu cihazda tutulur; aynı bildirim değişince (yeni mesaj, yeni gün) yeniden görünür */
const dkey=()=>{try{return 'stu.ntf.'+me()}catch(e){return 'stu.ntf'}};
const dread=()=>{try{return JSON.parse(localStorage.getItem(dkey())||'[]')}catch(e){return[]}};
const dsave=a=>{try{localStorage.setItem(dkey(),JSON.stringify(a.slice(-200)))}catch(e){}};
function dismiss(ids){const a=dread();ids.forEach(i=>{if(!a.includes(i))a.push(i)});dsave(a);refresh()}
function items(){const all=raw(),gone=new Set(dread());return all.filter(it=>!gone.has(it.id))}
function raw(){const out=[];let u='';try{u=me()}catch(e){}if(!u)return out;
  const F=typeof FR!=='undefined'?FR:null,name=o=>{try{return nameOf(o)}catch(e){return o}};
  if(F&&Array.isArray(F.links))F.links.filter(l=>l&&!l.ok&&l.from&&l.from!==u).forEach(l=>out.push({id:'fr:'+l.from,k:'fr',t:name(l.from)+' sana arkadaşlık isteği gönderdi',a:()=>go('istekler')}));
  try{if(typeof friends==='function'&&typeof unread==='function')friends().forEach(o=>{const n=unread(o);if(n>0)out.push({id:'msg:'+o+':'+((((F.msgs||{})[o]||[]).slice(-1)[0]||{}).t&&ms(F.msgs[o].slice(-1)[0].t)||n),k:'msg',t:name(o)+' · '+n+' yeni mesaj',a:()=>{try{openChat(o)}catch(e){go('mesajlar')}}})})}catch(e){}
  try{if(typeof RM!=='undefined'&&RM&&Array.isArray(RM.inv)&&RM.inv.length)out.push({id:'room:'+RM.inv.length,k:'room',t:RM.inv.length===1?'Bir çalışma odasına davet edildin':RM.inv.length+' çalışma odası daveti',a:()=>go('odalar')})}catch(e){}
  try{if(typeof window.streakInfo==='function'&&typeof friends==='function'){const late=new Date().getHours()>=22;
    friends().forEach(o=>{const st=window.streakInfo(o);
      if(st.broken&&!st.n)out.push({id:'srs:'+o+':'+new Date().toLocaleDateString('sv'),k:'srs',t:name(o)+' ile '+st.broken+' günlük serin dün bozuldu. Kurtarabilirsin',a:()=>{try{openChat(o)}catch(e){go('mesajlar')}}});
      else if(late&&st.atRisk&&st.n>=2)out.push({id:'srr:'+o+':'+new Date().toLocaleDateString('sv'),k:'srr',t:name(o)+' ile '+st.n+' günlük serin bu gece bitiyor',a:()=>{try{openChat(o)}catch(e){go('mesajlar')}}})})}}catch(e){}
  try{const c=document.querySelector('#p-home .row[data-g="tekrar"] .cnt'),d=c&&!c.hidden?parseInt(c.textContent,10)||0:0;if(d)out.push({id:'rep:'+new Date().toLocaleDateString('sv')+':'+d,k:'rep',t:d+' konunun tekrar zamanı geldi',a:()=>go('tekrar')})}catch(e){}
  return out}
const ICON={fr:'<circle cx="9" cy="8" r="4"/><path d="M3 21v-1a6 6 0 0 1 12 0v1M19 8v6M16 11h6"/>',msg:'<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20.5l1.4-4.9A8 8 0 1 1 21 12z"/>',room:'<path d="M3 21h18M5 21V8l7-5 7 5v13M9 21v-5h6v5"/>',
  srs:'<path d="M12 2C13 8 4 9 4 15a8 8 0 0 0 16 0c0-3-2-5-3.5-6.5 0 2-.5 3.5-2 4.5C15 8 14 4 12 2z"/>',srr:'<path d="M6 2h12v5l-4 5 4 5v5H6v-5l4-5-4-5z"/>',rep:'<path d="M4 12V9a3 3 0 0 1 3-3h13m-3-3 3 3-3 3M20 12v3a3 3 0 0 1-3 3H4m3 3-3-3 3-3"/>'};
const COL={fr:'#f783ac',msg:'#9775fa',room:'#20c997',srs:'#ff922b',srr:'#ffa94d',rep:'#22b8cf'};
/* yalnızca değişince yaz: her sayfa geçişinde aynı değeri yeniden yazmak tarayıcıya gereksiz stil hesabı yaptırıyordu */
function refresh(){if(!badge)return;const n=items().length,t=n>9?'9+':String(n);if(badge.textContent!==t)badge.textContent=t;if(badge.hidden!==!n)badge.hidden=!n;
  if(bell){const l=n?'Bildirimler, '+n+' yeni':'Bildirimler';if(bell.getAttribute('aria-label')!==l)bell.setAttribute('aria-label',l)}}
const NONE=()=>h('div',{class:'ap-ntf-none'},[h('b',{text:'Her şey yolunda'}),h('span',{class:'mut',text:'Yeni bildirimin yok.'})]);
function openList(){
  openSheet(close=>{const box=h('div',{class:'ap-ntf'}),body=h('div',{class:'ap-ntf-list'});
    const draw=()=>{const list=items();clear.hidden=!list.length;
      body.replaceChildren(...(list.length?list.map(it=>{const ic=h('span',{class:'ap-ntf-ic',style:'--c:'+COL[it.k]});ic.innerHTML=SVG(ICON[it.k],15);
        const x=h('button',{type:'button',class:'ap-ntf-x','aria-label':'Bildirimi sil',onclick:e=>{e.stopPropagation();row.classList.add('out');setTimeout(()=>{dismiss([it.id]);draw()},180)}});
        x.innerHTML=SVG('<path d="M6 6l12 12M18 6L6 18"/>',14);
        const row=h('div',{class:'ap-ntf-it'},[h('button',{type:'button',class:'ap-ntf-go',onclick:()=>{close();setTimeout(it.a,250)}},[ic,h('span',{text:it.t})]),x]);return row})
      :[NONE()]))};
    const clear=h('button',{type:'button',class:'ap-ntf-clr',text:'Tümünü temizle',onclick:()=>{dismiss(items().map(i=>i.id));draw()}});
    box.append(h('div',{class:'ap-ntf-hd'},[h('b',{class:'ap-ntf-t',text:'Bildirimler'}),clear]),body);draw();return [box]})}

/* ---------- 6) Uygulama kısayolu: manzaranın altındaki duyuru satırında ---------- */
const addIcon='<rect x="3" y="3" width="18" height="18" rx="4"/><path d="M7.5 12h9M12 7.5v9"/>';
function openIOSGuide(ipad){
  const step=(icon,title,hint)=>{
    const mark=h('i');
    mark.innerHTML=SVG(icon,22);
    return h('li',{},[mark,h('div',{},[h('b',{text:title}),h('p',{text:hint})])]);
  };
  const title=h('h2',{text:'Ana Ekrana Ekle',tabindex:'-1'});
  openSheet(close=>[
    h('div',{class:'ap-ios-title'},[
      h('img',{src:'apple-touch-icon.png?v=3',alt:'',width:48,height:48}),
      h('div',{},[title,h('p',{text:'Studora’yı tek dokunuşla aç.'})])
    ]),
    h('ol',{role:'list'},[
      step('<path d="M8 9H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V10a1 1 0 0 0-1-1h-3M12 14V2m-4 4 4-4 4 4"/>',
        'Studora’yı Safari’de aç',ipad?'Ekranın üstündeki Paylaş simgesine dokun.':
        'Paylaş simgesine dokun. Görünmüyorsa (…) menüsünden Paylaş’ı seç.'),
      step(addIcon,'Ana Ekrana Ekle’yi seç',ipad?'Seçenek görünmüyorsa Paylaş menüsünde Daha Fazla’ya dokun.':
        'Listeyi aşağı kaydır. Seçenek yoksa en alttaki Eylemleri Düzenle’ye dokun.'),
      step('<path d="m5 12 4.5 4.5L19 7"/>','Uygulama olarak aç',
        '“Web Uygulaması Olarak Aç” seçeneği varsa etkinleştir. Ardından Ekle’ye dokun.')
    ]),
    h('button',{type:'button',class:'btn',text:'Anladım',onclick:()=>close()})
  ],'ap-ios-guide');
  title.closest('.sheet').setAttribute('aria-label',title.textContent);
  title.focus({preventScroll:true});
}
function setupDownload(){
  const head=$('#an-notes');
  const ua=navigator.userAgent,hints=navigator.userAgentData;
  if(navigator.standalone||/; wv\)|Studora|Windows Phone|IEMobile/i.test(ua)||/^android-app:/i.test(document.referrer)||
    window.Android||window.Studora||window.studoraPC||
    matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: window-controls-overlay)').matches)return;

  // iPadOS masaüstü görünümünde Safari kendini Mac olarak tanıtabilir.
  const ipad=/iPad/i.test(ua)||((navigator.platform==='MacIntel'||/Macintosh/i.test(ua))&&navigator.maxTouchPoints>1);
  if(ipad||/iPhone|iPod/i.test(ua)){
    const guide=h('button',{type:'button',class:'ap-install ap-ios','aria-haspopup':'dialog',onclick:()=>openIOSGuide(ipad)});
    guide.innerHTML=SVG(addIcon,18)+'<span>Ana Ekrana Ekle</span>'+SVG('<path d="m9 6 6 6-6 6"/>',15);
    head.append(guide);
    return;
  }
  const android=/Android/i.test(ua)||hints?.platform==='Android';
  const windows=!hints?.mobile&&!/Mobile/i.test(ua)&&
    (/Windows NT 10\.0\b/i.test(ua)||(hints?.platform==='Windows'&&!/Windows NT/i.test(ua)));
  if(!android&&!windows)return;
  const key=android?'studora_apk_hidden':'studora_win_hidden';
  const hidden=()=>{
    try{if(localStorage.getItem(key))return true}catch{}
    // Eski sürümde yalnızca bu oturum için kapatılan düğmeyi de gizli tut.
    try{return android&&!!sessionStorage.getItem('studora_apk_x')}catch{return false}
  };
  if(hidden())return;

  const note='Studora · Windows 10/11 (64 bit) · Dijital imzasız kurulum dosyası';
  const link=h('a',android?{class:'ap-apk',href:'Studora.apk',download:'Studora.apk',rel:'noopener'}:
    {class:'ap-win',href:'https://github.com/berattetik512-hash/studora-site/releases/latest/download/Studora-Setup.exe',
      target:'_blank',rel:'noopener noreferrer',title:note,'aria-description':note});
  const icon=android?'<path d="M12 3v12m-5-5 5 5 5-5M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>':
    '<path fill="currentColor" stroke="none" d="M2 2h9v9H2zm11 0h9v9h-9zM2 13h9v9H2zm11 0h9v9h-9z"/>';
  link.innerHTML=SVG(icon,17)+(android?'Android için indir':'Windows için indir');
  const label='İndirme düğmesini bir daha gösterme';
  const x=h('button',{type:'button',title:label,'aria-label':label});
  x.innerHTML=SVG('<path d="m6 6 12 12M18 6 6 18"/>',15);
  const wrap=h('div',{class:'ap-install'},[link,x]);
  head.append(wrap);
  function remove(){
    wrap.remove();
  }
  function hide(){
    try{localStorage.setItem(key,'1')}catch{}
    remove();
  }
  x.onclick=hide;
  // Tarayıcı indirme sonucunu bildirmiyor. Bağlantının normal açılışını koru.
  const remember=e=>setTimeout(()=>{if(!e.defaultPrevented)hide()},0);
  link.addEventListener('click',remember);
  link.addEventListener('auxclick',e=>{if(e.button===1)remember(e)});
  addEventListener('storage',e=>{if(e.key===key&&e.newValue)remove()});
  addEventListener('pageshow',()=>{if(hidden())remove()});
}

/* Envanter, SP Mağazası'nın içinde: sayfanın en üstünde "Envanterim" kartı */
function invLink(){const root=document.getElementById('sp-root');if(!root||document.querySelector('#p-sp .ap-inv'))return;
  const ic=h('i',{class:'ib',style:'--c:#228be6'});ic.innerHTML=SVG('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3M12 12l8-4.5M12 12v9M12 12L4 7.5"/>',20);
  const b=h('button',{type:'button',class:'row ap-inv',onclick:()=>go('envanter')},[ic,h('span',{class:'n'},['Envanterim',h('small',{text:'Çerçeve, tema, rozet ve daha fazlası'})]),h('i',{class:'ap-chev','aria-hidden':'true'})]);
  b.lastChild.innerHTML=SVG('<path d="M9 6l6 6-6 6"/>',18);
  root.before(h('div',{class:'grp ic ap-invg'},[b]))}
setInterval(invLink,1500);addEventListener('hashchange',()=>{if(location.hash==='#sp')setTimeout(invLink,60)});
/* YKS dışındaki kullanıcılar (KPSS, serbest çalışma): Ayarlar'dan tarih eklenmedikçe geri sayım ve Bugün kartındaki İlerleme gizli */
function cdMode(){try{if(typeof S==='undefined'||!S)return;const off=S.exam!=='yks'&&!S.goal;document.documentElement.toggleAttribute('data-nocd',off)}catch(e){}}
setInterval(cdMode,1500);addEventListener('hashchange',()=>setTimeout(cdMode,50));

/* ---------- 7) Güncel tut ---------- */
setupHead();setupDownload();lay();
if(S)secim();   /* hesap bu dosyadan önce yüklendiyse */
{const r=render;render=function(){const o=r.apply(this,arguments);if(S)try{fit();secim();now();texts();lay()}catch(e){console.warn('Ana ekran',e)}return o}}
setInterval(()=>{if(shown())now()},1000);
setInterval(()=>{if(shown())texts()},5000);
addEventListener('hashchange',()=>{setTimeout(tint,60);if(location.hash&&location.hash!=='#home')return;requestAnimationFrame(()=>{if(S){fit();now();texts();lay()}})});
document.addEventListener('visibilitychange',()=>{if(shown()){sky();now();texts()}});
const w=setInterval(()=>{if(typeof S==='undefined'||!S)return;clearInterval(w);refresh();texts();tint();setInterval(refresh,15000);addEventListener('hashchange',()=>setTimeout(refresh,400));setTimeout(()=>{refresh();texts()},4000)},150);
})();
