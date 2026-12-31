/* Studora: ana ekran
   1) Bölümler iki sayfa: "Çalışma" ve "Sosyal". Sekmelere dokun, parmakla ya da fareyle yana kaydır.
      Satırlar aynı listede kalır (Ana ekranı düzenle bozulmasın diye); düzenleme açıkken tek ızgaraya döner.
   2) Sağ üstte bildirim zili ve yanında ana ekranı düzenleme kalemi. Bildirimler: arkadaşlık istekleri, okunmamış mesajlar,
      oda davetleri, tekrar zamanı gelen konular, bitmek üzere ya da kurtarılabilir sohbet serileri. */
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
const WORK=new Set(['konu','soru','sayac','calisma','isi','analiz','plan','hafta','hedef','tekrar','flashcard','notlar','harita','sozluk','odalar']);
const keyOf=r=>r.dataset.g||(r.id==='rm-home'||/Çalışma Odası/.test(r.textContent)?'odalar':'');
let compact=false;
try{compact=localStorage.getItem('studora_home_layout')==='list'}catch(e){}
const SVG=(d,w)=>'<svg viewBox="0 0 24 24" width="'+(w||20)+'" height="'+(w||20)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';

/* ---------- 1) iki sayfalı bölümler ---------- */
let grp=null,tabs=null,ind=null,cur=0,raf=0,snapT=0;
const PAGES=['Çalışma','Sosyal'];
// Sadece sabit açıklamalar. Konu ve arkadaş metinleri kullanıcıya göre değişir.
const captions=new Map([
  ['odalar','Birlikte ders çalış'],['calisma','Oturumlar ve kayıtlar'],
  ['isi','Isı haritası ve denemeler'],['plan','Günlük ve haftalık plan'],
  ['tekrar','Aralıklı tekrar takvimi'],['flashcard','Klasörler ve kart setleri'],
  ['notlar','Not, özet ve formül kartları'],['harita','TYT ve AYT coğrafya haritası'],['sozluk','TDK, yazım ve deyim testi'],['sp','Puan, görev ve ödüller'],
  ['siralama','Süre ve soru · Bugün']
]);
const GONE=new Set(['sayac','envanter']);   /* YKS kartı kaldırıldı; Envanter SP Mağazası'nın içinde */
function makeToolbar(){
  const shapes=[
    '<rect x="3" y="3" width="7" height="7" rx="1.6"/><rect x="14" y="3" width="7" height="7" rx="1.6"/><rect x="3" y="14" width="7" height="7" rx="1.6"/><rect x="14" y="14" width="7" height="7" rx="1.6"/>',
    '<path d="M8.5 5.5H21M8.5 12H21M8.5 18.5H21M3 5.5h.5M3 12h.5M3 18.5h.5"/>'
  ];
  const buttons=['Kart görünümü','Liste görünümü'].map((label,i)=>{
    const b=h('button',{type:'button',title:label,'aria-label':label,onclick:()=>{
      if(compact===!!i)return;
      compact=!!i;
      try{localStorage.setItem('studora_home_layout',compact?'list':'grid')}catch(e){}
      update();reflow();studoraMotion.reveal(grp);
    }});
    b.innerHTML=SVG(shapes[i],17);
    return b;
  });
  function update(){
    grp.classList.toggle('ap-list',compact);
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(compact===!!i)));
  }
  update();
  return h('div',{class:'ap-bar'},[tabs,h('div',{class:'ap-layout',role:'group','aria-label':'Bölüm görünümü'},buttons)]);
}
function reflow(){
  const page=cur;
  paint();
  if(grp.classList.contains('ap-paged')&&grp.clientWidth){
    grp.scrollLeft=page*pageW();sync();
  }
}
function setupPager(){
  grp=document.querySelector('#p-home .grp.ic.hcat:not(#resume)');if(!grp||grp.dataset.ap)return!!grp;grp.dataset.ap='1';
  ind=h('i',{class:'ap-ind','aria-hidden':'true'});
  tabs=h('div',{class:'ap-tabs',role:'tablist','aria-label':'Ana ekran bölümleri'},[ind,...PAGES.map((t,i)=>
    h('button',{type:'button',role:'tab','aria-selected':String(i===0),class:i===0?'on':'',onclick:()=>goPage(i)},[h('span',{text:t}),h('small',{class:'ap-cnt'})]))]);
  tabs.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return;
    e.preventDefault();
    const page=e.key==='Home'?0:e.key==='End'?1:1-cur;
    tabs.querySelectorAll('button')[page].focus();goPage(page);
  });
  grp.before(makeToolbar());grp.classList.add('ap-paged');
  grp.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync()});
    /* kaydırma iki sekmenin arasında kalırsa en yakın sekmeye otur (bazı telefonlarda yarıda kalıyordu) */
    clearTimeout(snapT);snapT=setTimeout(()=>{if(grp.classList.contains('ap-drag')||!grp.classList.contains('ap-paged'))return;const f=grp.scrollLeft/Math.max(1,pageW()),n=Math.round(f);if(Math.abs(f-n)>.06)goPage(n)},220)},{passive:true});
  grp.addEventListener('touchend',()=>{clearTimeout(snapT);snapT=setTimeout(()=>{const f=grp.scrollLeft/Math.max(1,pageW()),n=Math.round(f);if(Math.abs(f-n)>.06)goPage(n)},450)},{passive:true});
  /* fareyle sürükleyerek kaydırma (dokunmatikte tarayıcının kendi kaydırması çalışır) */
  let drag=null;
  grp.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse'||e.button!==0||!grp.classList.contains('ap-paged'))return;drag={x:e.clientX,s:grp.scrollLeft,moved:0,id:e.pointerId}});
  grp.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x;
    if(!drag.moved&&Math.abs(dx)<6)return;if(!drag.moved){drag.moved=1;grp.classList.add('ap-drag');try{grp.setPointerCapture(e.pointerId)}catch(_){}}
    grp.scrollLeft=drag.s-dx});
  const up=e=>{if(!drag)return;const d=drag;drag=null;if(!d.moved)return;grp.classList.remove('ap-drag');
    const dx=e.clientX-d.x,from=Math.round(d.s/pageW());goPage(dx<-50?Math.min(1,from+1):dx>50?Math.max(0,from-1):from);
    const stop=ev=>{ev.preventDefault();ev.stopPropagation()};grp.addEventListener('click',stop,{capture:true,once:true});setTimeout(()=>grp.removeEventListener('click',stop,true),60)};
  grp.addEventListener('pointerup',up);grp.addEventListener('pointercancel',up);
  /* satır eklenince/gizlenince (Ana ekranı düzenle) yeniden yerleştir; kendi sınıf değişikliklerimiz döngü yaratmasın */
  let busy=false;new MutationObserver(()=>{if(busy)return;busy=true;try{paint()}finally{Promise.resolve().then(()=>busy=false)}}).observe(grp,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
  const inn=document.querySelector('#p-home .in');
  if(inn)new MutationObserver(()=>{const ed=inn.classList.contains('hm-editing');grp.classList.toggle('ap-paged',!ed);tabs.hidden=ed;reflow()}).observe(inn,{attributes:true,attributeFilter:['class']});
  addEventListener('resize',reflow);
  addEventListener('hashchange',()=>{if(!location.hash||location.hash==='#home')requestAnimationFrame(()=>{paint();sync()})});
  try{new ResizeObserver(reflow).observe(tabs.parentElement)}catch(e){}
  try{document.fonts&&document.fonts.ready.then(()=>{paint();sync()})}catch(e){}
  paint();return true}
const portraitTablet=matchMedia('(min-width:700px) and (max-width:1099px) and (orientation:portrait)');
const cols=()=>{
  const width=grp.clientWidth-20;
  return compact?(width>=640?2:1):(width>=740&&!portraitTablet.matches?4:2);
};
const pageW=()=>grp.clientWidth-20+10;   /* iç boşluk (2 × 10px) hariç sayfa genişliği + sütun aralığı */
function paint(){if(!grp)return;const paged=grp.classList.contains('ap-paged'),c=cols();grp.style.setProperty('--apc',c);
  const k=[0,0];
  let socialCol=0;
  [...grp.querySelectorAll(':scope>.row')].sort((x,y)=>(keyOf(x)==='konu'?0:1)-(keyOf(y)==='konu'?0:1)).forEach(r=>{
    if(!paged){r.style.removeProperty('grid-column');r.style.removeProperty('order');r.classList.remove('ap-snap');r.classList.toggle('ap-gone',GONE.has(keyOf(r)));return}
    const key=keyOf(r);r.classList.toggle('ap-gone',GONE.has(key));
    r.style.setProperty('order',key==='konu'?'0':'1','important');   /* Ders Defteri her zaman ilk kart */
    const label=captions.get(key),sub=label&&r.querySelector('.n small');
    if(sub&&sub.textContent!==label)sub.textContent=label;
    if(key==='siralama'){const b=r.querySelector('.n>b,.n');if(b&&b.firstChild&&b.firstChild.nodeType===3&&b.firstChild.textContent.trim()==='Günlük Sıralama')b.firstChild.textContent='Sıralama'}
    const p=WORK.has(key)?0:1,vis=!GONE.has(key)&&!r.classList.contains('hm-off')&&!r.classList.contains('duo-hide');
    // A full row at a row boundary. Keep a normal tile when manually reordered mid-row.
    const wideFlight=r.id==='air-home'&&!compact&&socialCol===0;
    r.classList.toggle('ap-wide-flight',wideFlight);
    const start=p?c+1+socialCol:1+k[0]%c;
    r.style.setProperty('grid-column',wideFlight?start+' / span '+c:String(start),'important');
    if(p&&vis&&!wideFlight)socialCol=(socialCol+1)%c;
    if(r.classList.contains('hc-snap'))r.classList.remove('hc-snap');
    r.classList.toggle('ap-snap',vis&&k[p]===0);if(vis)k[p]++});
  if(tabs)tabs.querySelectorAll('.ap-cnt').forEach((c,i)=>{
    const n=paged&&k[i]?String(k[i]):'';
    if(c.textContent!==n)c.textContent=n;
  });
  sync()}
function goPage(i){cur=i;grp.scrollTo({left:i*pageW(),behavior:RM?'instant':'smooth'});mark(i)}
function mark(i){tabs.querySelectorAll('button').forEach((b,n)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-selected',String(n===i))})}
function sync(){if(!grp||!tabs||tabs.hidden)return;const bs=tabs.querySelectorAll('button');if(!bs.length)return;
  if(!bs[0].offsetWidth||!grp.clientWidth){tabs.classList.remove('ap-ready');return}
  const f=Math.max(0,Math.min(1,grp.scrollLeft/Math.max(1,pageW()))),A=bs[0],B=bs[1];
  ind.style.transform='translateX('+(A.offsetLeft+(B.offsetLeft-A.offsetLeft)*f)+'px)';
  ind.style.width=(A.offsetWidth+(B.offsetWidth-A.offsetWidth)*f)+'px';
  const n=Math.round(f);if(n!==cur){cur=n;mark(n)}
  if(!tabs.classList.contains('ap-ready'))requestAnimationFrame(()=>tabs.classList.add('ap-ready'))}

/* ---------- Uygulama kısayolu: her zaman selamlama alanında ---------- */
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
function setupDownload(head){
  const ua=navigator.userAgent,hints=navigator.userAgentData;
  if(navigator.standalone||/; wv\)|Studora|Windows Phone|IEMobile/i.test(ua)||/^android-app:/i.test(document.referrer)||
    window.Android||window.Studora||window.studoraPC||
    matchMedia('(display-mode: standalone), (display-mode: fullscreen), (display-mode: window-controls-overlay)').matches)return;

  // iPadOS masaüstü görünümünde Safari kendini Mac olarak tanıtabilir.
  const ipad=/iPad/i.test(ua)||((navigator.platform==='MacIntel'||/Macintosh/i.test(ua))&&navigator.maxTouchPoints>1);
  if(ipad||/iPhone|iPod/i.test(ua)){
    const guide=h('button',{type:'button',class:'ap-install ap-ios','aria-haspopup':'dialog',onclick:()=>openIOSGuide(ipad)});
    guide.innerHTML=SVG(addIcon,18)+'<span>Ana Ekrana Ekle</span>'+SVG('<path d="m9 6 6 6-6 6"/>',15);
    head.classList.add('ap-with-install');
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
  head.classList.add('ap-with-install');
  head.append(wrap);
  function remove(){
    wrap.remove();
    head.classList.remove('ap-with-install');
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

/* ---------- 2) sağ üst: bildirim zili ve düzenleme kalemi ---------- */
let bell=null,badge=null;
function setupHead(){const inn=document.querySelector('#p-home .in'),lt=inn&&inn.querySelector(':scope>h1.lt');if(!lt||document.querySelector('.ap-head'))return!!document.querySelector('.ap-head');
  const head=h('div',{class:'ap-head'});lt.before(head);head.append(lt);
  badge=h('b',{class:'ap-badge',hidden:''});
  bell=h('button',{type:'button',class:'ap-btn','aria-label':'Bildirimler',title:'Bildirimler',onclick:openList},[]);bell.innerHTML=SVG('<path d="M6 8a6 6 0 1 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',17);bell.append(badge);
  const pen=h('button',{type:'button',class:'ap-btn','aria-label':'Ana ekranı düzenle',title:'Ana ekranı düzenle',onclick:()=>{const b=document.querySelector('#p-home .hm-edit');if(b)b.click()}});
  pen.innerHTML=SVG('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',16);
  setupDownload(head);
  head.append(h('div',{class:'ap-acts'},[pen,bell]));
  refresh();return true}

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

/* Düzen sayfa açılır açılmaz kurulur: kartlar önce tek ızgarada görünüp sonra yer değiştirmesin */
try{setupPager();setupHead()}catch(e){}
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
const w=setInterval(()=>{const a=setupPager(),b=setupHead();if(a&&b&&typeof S!=='undefined'&&S){clearInterval(w);refresh();setInterval(refresh,15000);addEventListener('hashchange',()=>setTimeout(refresh,400));setTimeout(refresh,4000)}},150);
})();
