/* Studora: ana ekran düzenleme, haftalık özet kartı, tahmini puan hesaplayıcı */
(()=>{
const home=$('#p-home .in'),notes=$('#an-notes'),apk=$('#apk-card'),DAY=864e5;
if(window.KIS){const css=document.createElement('style');   /* telefonda: anasayfa-mobil.css */
css.textContent='.hm-off{display:none!important}.hm-dim{opacity:.55}.hm-editing .hm-edit{display:none}.hm-editing .hm-it{position:relative;outline:2px dashed var(--ring);outline-offset:2px;user-select:none;-webkit-user-select:none}.hm-ctl{position:absolute;top:6px;right:6px;z-index:6;display:flex;gap:6px}.hm-ctl>span{min-width:34px;height:30px;padding:0 10px;border-radius:99px;display:flex;align-items:center;justify-content:center;background:var(--bg);color:var(--ink);border:1px solid var(--sep);font:700 13px/1 var(--f-ui);box-shadow:0 2px 8px rgba(10,8,30,.2);cursor:pointer}.hm-grab{touch-action:none;cursor:grab;font-size:17px!important}.hm-drag{z-index:20!important;transition:none!important;box-shadow:0 14px 34px rgba(10,8,30,.4)!important}.hm-bar{position:sticky;top:8px;z-index:30;display:flex;align-items:center;gap:8px;margin:8px 0;padding:10px 12px;border-radius:16px;background:var(--card);border:var(--edge);box-shadow:0 8px 24px rgba(10,8,30,.25)}.hm-bar .hm-t{flex:1;font-size:13px}.hm-edit{display:block;margin:16px auto 4px}.hm-r{display:flex;align-items:center;gap:8px}.hm-r .n{flex:1;min-width:0}.hm-r .qc{min-width:38px}.hm-r.x .n{opacity:.45}.wk{position:relative;overflow:hidden;padding:18px;color:#fff;background:linear-gradient(135deg,#1a0b3d,#5b21b6 55%,#be185d);isolation:isolate}.wk>*{position:relative;z-index:2}.wk .wk-b1,.wk .wk-b2{position:absolute;z-index:0;border-radius:50%;filter:blur(36px);opacity:.8;animation:wkDr 7s ease-in-out infinite alternate}.wk .wk-b1{width:180px;height:180px;left:-50px;top:-60px;background:#ff4ecd}.wk .wk-b2{width:200px;height:200px;right:-70px;bottom:-90px;background:#22d3ee;animation-delay:-3s}@keyframes wkDr{to{transform:translate(40px,30px) scale(1.2)}}.wk .wk-mq{position:absolute;z-index:1;left:0;top:50%;white-space:nowrap;font:800 64px/1 var(--f-dsp);letter-spacing:-.04em;color:transparent;-webkit-text-stroke:1.5px #ffffff26;transform:translateY(-50%) rotate(-8deg);animation:wkMq 18s linear infinite;pointer-events:none}@keyframes wkMq{to{transform:translate(-50%,-50%) rotate(-8deg)}}.wk-t small{display:block;font:700 11.5px var(--f-ui);letter-spacing:.14em;text-transform:uppercase;opacity:.8}.wk-t b{display:block;font:800 22px/1.15 var(--f-dsp);letter-spacing:-.02em;margin-top:4px}.wk .g{display:flex;gap:8px;margin:14px 0}.wk .g div{flex:1;background:#ffffff1f;border:1px solid #ffffff26;border-radius:14px;padding:10px 6px;text-align:center;backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px)}.wk .g b{display:block;font-size:17px}.wk .g small{font-size:11.5px;opacity:.85}.wk .wk-play{width:100%;display:flex;align-items:center;justify-content:center;gap:8px;padding:13px;border-radius:14px;background:#fff;color:#2d1170;font:800 15px var(--f-ui);box-shadow:0 8px 24px #0005;animation:wkPl 2.4s ease-in-out infinite}.wk .wk-play svg{width:20px!important;height:20px!important;flex:none}.wk .wk-play span{white-space:nowrap}@keyframes wkPl{50%{transform:scale(1.025);box-shadow:0 10px 34px #ff4ecd66}}.wk-soon{background:linear-gradient(135deg,#140f2e,#2a1b5c)}.wk-soon .wk-t b{font-size:19px}.wk-pr{height:8px;border-radius:9px;background:#ffffff1f;margin:12px 0 10px;overflow:hidden}.wk-pr i{display:block;height:100%;border-radius:9px;background:linear-gradient(90deg,#a78bfa,#ff4ecd,#ffd166);background-size:200% 100%;animation:wkSh 3s linear infinite}@keyframes wkSh{to{background-position:-200% 0}}.wk-ready{color:var(--blue)}.wk-ready b,.wk-ready>span>span{font-weight:700}.wk-ready small{color:var(--blue)!important;font-weight:700}.wk-lk{display:flex;justify-content:space-between;gap:10px;font:600 12px var(--f-ui);opacity:.8;flex-wrap:wrap}@media (prefers-reduced-motion:reduce){.wk *{animation:none!important}}';
css.textContent+='.wk.wk-new-year{background:#123cfc}.wk-new-year .wk-b1,.wk-new-year .wk-b2{display:none}.wk-new-year .wk-mq{animation:none}.wk-new-year .wk-play{animation:none;box-shadow:none;color:#0a0c14;background:#c0ff36}.wk-new-year .g div{backdrop-filter:none;-webkit-backdrop-filter:none}';
document.head.append(css)}

/* Telefon ve tablette üstteki manzara sabittir: geri sayım ve "Sırada" yalnızca gizlenir, araç satırları hem taşınır hem gizlenir. */
/* ---------- Ana ekran düzeni (S.home = {b:[bölüm sırası], r:[satır sırası], off:[gizlenenler]}) ---------- */
/* "Toplam çalışma" ve "Gün serisi" kartları kaldırıldı (bilgileri Sayaç sayfasında ve geri sayım kartının seri rozetinde var) */
const BLOCKS=window.KIS?[['bugun','Bugün kartı',()=>home.querySelector(':scope>.td')],['sayac','Hedefe geri sayım',()=>home.querySelector(':scope>button.card[data-g="sayac"]')],['ozet','İstatistik kutuları',()=>$('#stats')]]
 :[['sayac','Hedefe geri sayım',()=>home.querySelector('.an-cd')],['sirada','Sırada',()=>$('#an-next')]];
/* davet kartı gelince #apk-card, #hm-duo kutusunun içine alınır; bilgisayarda kartlar kutunun içine değil önüne konur */
const tail=()=>window.KIS&&$('#hm-duo')||apk;
const list=()=>$('#home-list')||home.querySelector('.row[data-g="konu"]').parentNode;
const rows=()=>[...list().querySelectorAll(window.KIS?':scope>.row':'.row')];
/* Çalışma Odası satırında data-g yok; anahtar olarak adı kullanılır */
const key=r=>r.dataset.g||r.querySelector('.n').firstChild.textContent.trim();
const rank=(saved,k)=>{const i=(saved||[]).indexOf(k);return i<0?(k==='bugun'?-2:k==='toplam'?-1:999):i};   /* yeni kartlar eski kayıtlı düzende de en üstte başlar */
/* hiç düzenlenmemiş ana ekranda "Toplam çalışma" kapalı başlar (Sayaç sayfasında zaten var) */
/* sadeleştirme: "Gün serisi" kartı Bugün kartında zaten var → bir kez kapalıya alınır (Ana ekranı düzenle'den geri açılabilir) */
const cfg=()=>{if(S&&S.home&&!S.home.m2){S.home.off=[...new Set([...(S.home.off||[]),'b:seri'])];S.home.m2=1}return (S&&S.home)||{off:['b:toplam','b:seri'],m2:1}};
let baseRows=window.KIS?null:['konu','Çalışma Odası','calisma','soru','isi','analiz','plan','tekrar','flashcard','notlar','harita','sozluk','arkadas','siralama','sp','envanter','bahce','Studora Airlines','sayac'];
const orderedBlocks=()=>[...BLOCKS].sort((a,b)=>rank(cfg().b,a[0])-rank(cfg().b,b[0]));
const orderedRows=()=>{if(!baseRows)baseRows=rows().map(key);const all=rows();return all.sort((a,b)=>rank(cfg().r,key(a))-rank(cfg().r,key(b))||rank(baseRows,key(a))-rank(baseRows,key(b)))};
let ED=false,chg=0,D=null;
/* telefonda alt menüde Defter olmadığı için ana sayfadaki satırı hep görünür; gizlenirse Defter'e girilecek yer kalmaz */
const hep=r=>!window.KIS&&key(r)==='konu'&&!$('.nav button[data-g="konu"]');
const mark=(e,o)=>{e.classList.toggle('hm-off',o&&!ED);e.classList.toggle('hm-dim',o&&ED)};
function applyHome(){
  const off=cfg().off||[];
  if(!window.KIS){
    BLOCKS.forEach(([k,,get])=>{const e=get();if(e)mark(e,off.includes('b:'+k))});
    if(window.homeLay)homeLay();   /* her satır kendi sekmesinde olsun */
    const want=orderedRows();want.forEach(r=>mark(r,off.includes(key(r))&&!hep(r)));
    for(const p of list().querySelectorAll('.an-pan')){const a=want.filter(r=>r.parentNode===p),b=[...p.children];
      if(a.some((r,i)=>r!==b[i]))p.append(...a)}   /* sıra aynıysa ağaca dokunma */
    if(ED)decorate();return}
  const anchor=$('#wk-card')||tail();
  orderedBlocks().forEach(([k,,get])=>{const e=get();if(!e)return;mark(e,off.includes('b:'+k));anchor.before(e)});
  const L=list();orderedRows().forEach(r=>{mark(r,off.includes(key(r)));L.append(r)});
  if(window.fyPlace)fyPlace();   /* bilgisayar: "Bugün senin için" yine Bugün kartının altına */
  if(ED)decorate();
}

/* ---------- Ana ekranda sürükle-bırak düzenleme: kartlar kendi aralarında, satırlar kendi aralarında yer değiştirir ---------- */
const blocks=()=>BLOCKS.map(b=>b[2]()).filter(Boolean).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1);
const itemsOf=el=>el.matches('.row')?rows():blocks();
const offKey=el=>el.matches('.row')?key(el):'b:'+BLOCKS.find(b=>b[2]()===el)[0];
const GRIP='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>';
function decorate(){
  [...blocks(),...rows()].forEach(el=>{
    el.classList.add('hm-it');
    let c=el.querySelector(':scope>.hm-ctl');
    if(!c){const g=h('span',{class:'hm-grab',role:'button','aria-label':'Sürükle',title:'Sürükleyerek taşı',text:'⠿'}),e=h('span',{class:'hm-hide',role:'button'});if(!window.KIS)g.innerHTML=GRIP;
      c=h('span',{class:'hm-ctl'},window.KIS?[g,e]:el.matches('.row')?(hep(el)?[g]:[e,g]):[e]);el.append(c)}
    const hd=el.classList.contains('hm-dim'),hb=c.querySelector('.hm-hide');if(!hb)return;hb.innerHTML=hd?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A9.7 9.7 0 0112 5c6.4 0 10 7 10 7a17.6 17.6 0 01-3.2 4.1M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7a9.6 9.6 0 005.4-1.6"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';hb.setAttribute('aria-label',hd?'Göster':'Gizle');hb.title=hd?'Göster':'Gizle';
  });
}
const bar=h('div',{class:'hm-bar'},[h('span',{class:'hm-t'},[h('b',{text:'Ana ekranı düzenle'}),h('small',{text:window.KIS?'⠿ ile sürükle · göz ile gizle / göster':'Sürükleyip taşı, gözle gizle'})]),
  h('button',{type:'button',class:'qc',text:'Varsayılan',onclick:()=>{delete S.home;chg=1;applyHome()}}),
  h('button',{type:'button',class:'qc',text:'Tamam',onclick:()=>stopEdit()})]);
function startEdit(){if(!S||ED)return;ED=true;home.classList.add('hm-editing');window.KIS?home.prepend(bar):home.append(bar);applyHome()}
window.homeEdit=startEdit;
function stopEdit(){
  if(!ED)return;finish();ED=false;home.classList.remove('hm-editing');bar.remove();
  home.querySelectorAll('.hm-ctl').forEach(x=>x.remove());home.querySelectorAll('.hm-it').forEach(x=>x.classList.remove('hm-it'));
  applyHome();if(chg){chg=0;save();toast('Ana ekran kaydedildi')}
}
function move(){
  if(!D)return;const el=D.el;el.style.transform='';
  const sec=el.dataset.sec,all=itemsOf(el).filter(x=>x!==el&&x.dataset.sec===sec&&x.offsetParent!==null);   /* telefonda satır kendi sekmesinde yer değiştirir */
  if(all.length){
    const rs=all.map(x=>x.getBoundingClientRect()),grid=rs.some(r=>Math.abs(r.left-rs[0].left)>6);
    const at=rs.findIndex(r=>grid?(D.y<r.top||(D.y<=r.bottom&&D.x<r.left+r.width/2)):D.y<r.top+r.height/2);
    if(at>=0){if(el.nextElementSibling!==all[at])all[at].before(el)}else{const l=all[all.length-1];if(l.nextElementSibling!==el)l.after(el)}
  }
  if(window.homeLay)homeLay();   /* yeni sıranın yerleşimi ölçümden önce uygulansın: kart parmaktan kopmaz */
  const r=el.getBoundingClientRect();
  el.style.transform='translate('+Math.round(D.x-D.ox-r.left)+'px,'+Math.round(D.y-D.oy-r.top)+'px)';
}
function finish(){
  if(!D)return;const d=D;D=null;clearInterval(d.t);
  d.el.style.transform='';d.el.classList.remove('hm-drag');
  try{home.releasePointerCapture(d.id)}catch(e){}
  const p=d.el.matches('.row')?{r:rows().map(key)}:{b:blocks().map(x=>BLOCKS.find(b=>b[2]()===x)[0])};
  S.home=Object.assign({},cfg(),p);chg=1;applyHome();
}
home.addEventListener('pointerdown',e=>{
  if(!ED||D||e.button>0)return;const g=e.target.closest&&e.target.closest('.hm-grab');if(!g)return;
  e.preventDefault();e.stopPropagation();
  const el=g.closest('.hm-it'),r=el.getBoundingClientRect();
  D={el,id:e.pointerId,ox:e.clientX-r.left,oy:e.clientY-r.top,x:e.clientX,y:e.clientY};
  try{home.setPointerCapture(e.pointerId)}catch(x){}
  el.classList.add('hm-drag');
  D.t=setInterval(()=>{if(!D)return;const sc=$('#p-home');if(D.y<90)sc.scrollTop-=14;else if(D.y>innerHeight-90)sc.scrollTop+=14;else return;move()},16);   /* kenara yaklaşınca sayfa kayar */
  move();
},true);
home.addEventListener('pointermove',e=>{if(D&&e.pointerId===D.id){D.x=e.clientX;D.y=e.clientY;move()}});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>home.addEventListener(t,e=>{if(D&&e.pointerId===D.id)finish()}));
/* Düzenleme açıkken kartlara/satırlara basmak sayfa açmaz; yalnızca Gizle/Göster ve üstteki çubuk çalışır */
home.addEventListener('click',e=>{
  if(!ED)return;const t=e.target,hd=t.closest&&t.closest('.hm-hide');
  if(hd){e.preventDefault();e.stopPropagation();const el=hd.closest('.hm-it'),k=offKey(el),o=cfg().off||[];S.home=Object.assign({},cfg(),{off:o.includes(k)?o.filter(x=>x!==k):[...o,k]});chg=1;applyHome();return}
  if(t.closest&&t.closest('.hm-bar'))return;
  e.preventDefault();e.stopPropagation();
},true);
setInterval(()=>{if(ED&&(!S||$('#p-home').classList.contains('hide')))stopEdit()},1000);   /* başka sayfaya geçilirse düzenleme kapanır ve kaydedilir */
if(window.KIS)list().after(h('button',{type:'button',class:'qc hm-edit',onclick:startEdit},[h('span',{art:'✏️'}),document.createTextNode('Ana ekranı düzenle')]));

/* ---------- Haftalık özet: 7 günde bir çıkar, 24 saat kalır (S.wk = {a:başlangıç, s:son gösterim}) ---------- */
function weekData(s){const base=new Date(s).toLocaleDateString('sv');let min=0,top=0;
  for(let i=1;i<=7;i++){const k=addD(base,-i);min+=S.days[k]||0;top+=((S.tdn||{})[k]||[]).length}
  return {min,top,seri:streak(),from:addD(base,-7),to:addD(base,-1)}}
const dm=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
function shareWeek(d){
  const c=document.createElement('canvas');c.width=1080;c.height=1080;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1080,1080);
  g.addColorStop(0,'#5e5ce6');g.addColorStop(1,'#bf5af2');x.fillStyle=g;x.fillRect(0,0,1080,1080);x.fillStyle='#fff';x.textAlign='center';
  const t=(s,y,size,w)=>{x.font=(w||700)+' '+size+'px system-ui,sans-serif';x.fillText(s,540,y,1000)};
  t('Haftalık özetim',150,72,800);t(dm(d.from)+' – '+dm(d.to),220,38,500);
  [[fmtT(d.min),'çalışma süresi'],[String(d.top),'biten konu'],[String(d.seri),'günlük seri']].forEach(([v,l],i)=>{const y=360+i*200;t(v,y,100,800);t(l,y+56,36,500)});
  t('studora.com.tr',1020,36,600);
  c.toBlob(async b=>{if(!b)return toast('Görsel oluşturulamadı');const f=new File([b],'studora-hafta.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
    if(/; wv\)/.test(navigator.userAgent))return toast('Paylaşmak için ekran görüntüsü alabilirsin');
    const a=h('a',{href:URL.createObjectURL(b),download:f.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Görsel indirildi')},'image/png')}
window.shareWeek=shareWeek;
/* ---------- Haftalık özet takvimi: herkes için aynı gün yayınlanır ----------
   İlk yayın 16 Aralık 2026 (Çarşamba), sonra her 7 günde bir. Özet yayın gününü de kapsar (son 7 gün, bugün dahil)
   ve 2 gün açık kalır. Geri sayım isteğe bağlıdır (S.wkOn); Ayarlar'dan her zaman açılır. */
const WK0='2026-12-16',WKOPEN=2;
// Yılbaşı yayını tüm saat dilimlerinde aynı anda başlar ve sona erer.
const WK_YEAR_END='2026-12-30';
function wkToday(){
  const t=today();
  return t>='2026-12-29'&&t<='2027-01-01'?new Date(Date.now()+3*3600000).toISOString().slice(0,10):t}
const wkTitle=w=>w.yearEnd?'Yılbaşı özel özetin hazır':'Haftalık özetin hazır';
const wkNextAt=next=>Date.parse(next+'T00:00:00'+(next===WK_YEAR_END?'+03:00':''));
function wkInfo(){
  if(/[?&]hafta=test(&|$)/.test(location.search))return{live:today(),from:addD(today(),-6),to:today(),next:addD(today(),7)};
  const t=wkToday(),diff=Math.round((Date.parse(t+'T12:00:00')-Date.parse(WK0+'T12:00:00'))/DAY);
  if(diff<0)return{live:null,next:WK0};
  const k=Math.floor(diff/7),cur=addD(WK0,7*k),off=diff-7*k;
  if(off>=WKOPEN)return{live:null,next:addD(cur,7)};
  const w={live:cur,from:addD(cur,-6),to:cur,next:addD(cur,7)};
  if(cur===WK_YEAR_END){w.yearEnd=true;w.lastDay=off===1}
  return w}
window.wkInfo=wkInfo;
const wkSeri=to=>{try{return to>=today()?streak():streakCalc(S.days,S.fzd,new Date(to+'T12:00:00'))}catch(e){return streak()}};
function wkOpen(){const w=wkInfo();if(w.live)openWrapped(w);else toast('Haftalık özetin '+dm(w.next)+' günü hazır olacak')}
window.wkOpen=wkOpen;
function weekly(){weekDay=wkToday();
  let el=$('#wk-card');const w=wkInfo();
  /* yayın günü bir kez haber ver (kart kapalı olsa da) */
  if(w.live&&S.wkT!==w.live&&S.log&&S.log.length){S.wkT=w.live;save();setTimeout(()=>{toast(wkTitle(w)+'!');try{if(typeof notify==='function')notify(wkTitle(w),'Bu haftanın hikâyesini izle','studora-week')}catch(e){}},1200)}
  wkSet();
  if(w.live?S.wkDismissed===w.live:!S.wkOn){if(el)el.remove();return}
  if(!w.live){teaser(el,w.next);return}
  if(!window.KIS){weekRow(el,w);return}
  let min=0,top=0;for(let k=w.from;k<=w.to;k=addD(k,1)){min+=S.days[k]||0;top+=((S.tdn||{})[k]||[]).length}
  const box=(v,l)=>h('div',{},[h('b',{text:v}),h('small',{text:l})]);
  const play=h('button',{type:'button',class:'wk-play'});play.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.9l10.4-6.5a1 1 0 000-1.8L9.5 4.6A1 1 0 008 5.5z"/></svg><span>Özetini aç</span>';
  play.onclick=wkOpen;
  const card=h('div',{class:'card wk wk-on mt'+(w.yearEnd?' wk-new-year':''),id:'wk-card'},[h('i',{class:'wk-b1'}),h('i',{class:'wk-b2'}),h('div',{class:'wk-mq','aria-hidden':'true',text:w.yearEnd?'2027 · 2027 · 2027 · 2027 · ':'BU HAFTA · BU HAFTA · BU HAFTA · BU HAFTA · '}),
    h('div',{class:'wk-t'},[h('small',{text:wkTitle(w)}),h('b',{text:dm(w.from)+' – '+dm(w.to)})]),
    h('div',{class:'g'},[box(fmtT(min),'çalışma'),box(String(top),'biten konu'),box(wkSeri(w.to)+' gün','seri')]),play,
    h('button',{type:'button',class:'wk-close','aria-label':'Bu haftanın özetini ana ekrandan kaldır',text:'×',onclick:()=>{S.wkDismissed=w.live;save();card.remove();applyHome()}})]);
  if(el)el.replaceWith(card);else tail().before(card);
}
/* özet hazır değilken: geri sayım ve bu haftanın gidişatı (merak uyandırır, veri göstermez) */
function teaser(el,next){
  if(!S.log||!S.log.length){if(el)el.remove();return}
  if(!window.KIS){teaserRow(el,next);return}
  const at=wkNextAt(next),left=Math.max(0,at-Date.now()),dd=Math.floor(left/DAY),hh=Math.floor(left%DAY/36e5);
  let wm=0;for(let i=0;i<7;i++)wm+=S.days[addD(today(),-i)]||0;
  const pct=Math.round((1-left/(7*DAY))*100);
  const card=h('div',{class:'card wk wk-soon mt',id:'wk-card'},[
    h('div',{class:'wk-t'},[h('small',{text:'Sonraki haftalık özetin'}),h('b',{text:dd?dd+' gün '+hh+' saat sonra':hh?hh+' saat sonra':'Çok yakında'})]),
    h('div',{class:'wk-pr'},h('i',{style:'width:'+Math.min(100,Math.max(4,pct))+'%'})),
    h('div',{class:'wk-lk'},[h('span',{text:'Son 7 gün: '+fmtT(wm)}),h('span',{text:'Kişiliğin, zirve günün ve daha fazlası kilitli'})])]);
  if(el)el.replaceWith(card);else tail().before(card);
}
/* telefon ve tablet: aynı bilgiler manzaranın altında tek satır */
const XI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
function weekRow(el,w){
  let min=0;for(let k=w.from;k<=w.to;k=addD(k,1))min+=S.days[k]||0;
  const x=h('span',{class:'an-x',role:'button',tabindex:'0','aria-label':'Bu haftanın özetini ana ekrandan kaldır'});x.innerHTML=XI;
  const off=e=>{e.preventDefault();e.stopPropagation();S.wkDismissed=w.live;save();card.remove()};
  x.onclick=off;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')off(e)};
  const ic=h('i',{class:'ib an-play'});if(w.yearEnd)ic.style.cssText='background:#123cfc;color:#c0ff36';ic.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 001.5.9l10.4-6.5a1 1 0 000-1.8L9.5 4.6A1 1 0 008 5.5z"/></svg>';
  const card=h('div',{class:'an-panel',id:'wk-card'},[h('button',{type:'button',class:'row',onclick:wkOpen},[ic,h('span',{class:'n'},[wkTitle(w),h('small',{text:dm(w.from)+' – '+dm(w.to)+(min?', '+fmtT(min)+' çalıştın':'')})]),x])]);
  if(el)el.replaceWith(card);else notes.append(card);
}
function teaserRow(el,next){
  const left=Math.max(0,wkNextAt(next)-Date.now()),dd=Math.floor(left/DAY),hh=Math.floor(left%DAY/36e5);
  let wm=0;for(let i=0;i<7;i++)wm+=S.days[addD(today(),-i)]||0;
  const ic=h('i',{class:'ib'});ic.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10M7 21h10M8 3v3.500c0 3 8 4.500 8 8V21M16 3v3.500c0 3-8 4.500-8 8V21"/></svg>';
  const card=h('div',{class:'an-panel',id:'wk-card'},[h('div',{class:'row'},[ic,h('span',{class:'n'},['Haftalık özetine '+(dd?dd+' gün '+hh+' saat':hh?hh+' saat':'az')+' kaldı',h('small',{text:'Son 7 gün: '+fmtT(wm)})])])]);
  if(el)el.replaceWith(card);else notes.append(card);
}
/* Ayarlar › Haftalık özet: ana ekran kartı anahtarı ve özeti açma satırı */
const wkGrp=(()=>{const pg=$('#p-ayar .in');if(!pg)return null;
  const cb=h('input',{type:'checkbox',id:'wkon'});
  const st=h('small',{class:'mut',style:'display:block;font-size:13px'});
  const open=h('button',{type:'button',class:'row',style:'justify-content:space-between',onclick:()=>wkOpen()},[h('span',{},['Haftalık özetim',st]),(()=>{const s=h('i',{class:'ch'});s.innerHTML=svg('chev');return s})()]);
  const tg=h('label',{class:'row fr'},[h('span',{},['Ana ekranda göster',h('small',{class:'mut',style:'display:block;font-size:13px',text:'Geri sayımı gösterir. Hazır olan özet bu ayar kapalıyken de görünür.'})]),h('span',{class:'sw'},[cb,h('i')])]);
  cb.onchange=()=>{S.wkOn=cb.checked?1:0;if(cb.checked)delete S.wkDismissed;save();weekly();applyHome();toast(cb.checked?'Haftalık özet kartı ana ekranda':'Geri sayım gizlendi. Yeni özet hazır olunca görünür.')};
    const gl=h('div',{class:'gl',text:'Haftalık özet'}),grp=h('div',{class:'grp'},[open,tg]);
  const anchor=[...pg.querySelectorAll(':scope>.gl')].find(x=>x.textContent.trim()==='Görünüm');
  if(anchor){anchor.before(gl);gl.after(grp)}else pg.append(gl,grp);
  return {cb,st,open}})();
function wkSet(){if(!wkGrp)return;const w=wkInfo();wkGrp.cb.checked=!!S.wkOn;
  wkGrp.st.textContent=w.live?(w.yearEnd?'Yılbaşı özel (':'Hazır! İzlemek için dokun (')+dm(w.from)+' – '+dm(w.to)+')':'Sonraki özet: '+dm(w.next)+' '+new Date(w.next+'T12:00').toLocaleDateString('tr-TR',{weekday:'long'});
  wkGrp.open.classList.toggle('wk-ready',!!w.live)}
/* ---------- Tahmini puan ---------- */
/* Yaklaşık katsayılar: ÖSYM her yıl standart puana göre hesaplar. [anahtar, ad, soru, dersler] */
const TYT=[['tr','Türkçe',40,['tr']],['sos','Sosyal',20,['tar','cog','fel','din']],['mat','Matematik',40,['mat','geo']],['fen','Fen',20,['fiz','kim','biy']]];
const AYT={amt:['Matematik',40,['amt','age']],afz:['Fizik',14,['afz']],akm:['Kimya',13,['akm']],aby:['Biyoloji',13,['aby']],aed:['Edebiyat',24,['aed']],at1:['Tarih-1',10,['at1']],ac1:['Coğrafya-1',6,['ac1']],at2:['Tarih-2',11,['at2']],ac2:['Coğrafya-2',11,['ac2']],fel:['Felsefe Grubu',12,['afe','amn','aps','aso']],adi:['Din Kültürü',6,['adi']],ydt:['Yabancı Dil',80,['ydt']]};
/* Puan = sabit + Σ(katsayı × net). TYT katsayıları ve SAY'ın AYT katsayıları 2024 ÖSYM sonuçlarından çıkarılmış yaygın değerler;
   sabitler ile EA/SÖZ sözel katsayıları gerçek bir 2026 sonuç belgesine göre ayarlandı (TYT 237,64 · EA 201,47 · SÖZ 217,41 birebir tutar). */
const K_TYT={tr:2.91,sos:2.94,mat:2.93,fen:3.15},T0=147.83,A0=133.28,TW={tr:1.11,sos:1.12,mat:1.11,fen:1.2},
  K={y:['SAY',{amt:3.19,afz:2.43,akm:3.07,aby:2.51}],e:['EA',{amt:3.19,aed:2.45,at1:2.29,ac1:2.73}],s:['SÖZ',{aed:2.16,at1:2.02,ac1:2.4,at2:2.1,ac2:2.1,fel:2.16,adi:2.4}],d:['DİL',{ydt:2.6}]};
/* 2026-YKS yerleştirme puanlarının yığınsal dağılımı (ÖSYM sayısal bilgiler): eşik ve üstü aday sayısı */
const RK_P=[550,530,510,490,470,450,430,410,390,370,350,330,310,290,270,250,230,210,190,170,150,130,115];
const RK={TYT:[112,2045,8638,22600,45313,76021,115071,163211,225038,305570,412011,553526,735519,961261,1219171,1499060,1782951,2033331,2166477,2186977,2187734,2187742,2187743],
  EA:[12,98,394,1118,2482,5299,12363,29700,58772,97839,148570,215631,307918,429479,585271,775922,990764,1196809,1347025,1412649,1421093,1421289,1421290],
  SAY:[154,3500,12887,27402,44919,63669,83511,105112,129485,157778,191247,232317,282213,344726,425443,533920,681176,858167,1019046,1117304,1135198,1135713,1135718],
  'SÖZ':[4,14,69,221,606,1566,4058,10184,22750,45237,82479,140496,223004,333238,474443,642816,814264,953036,1040347,1078859,1085505,1085697,1085698],
  'DİL':[14,231,942,2252,4241,7472,12254,18566,26352,34585,43129,51784,60948,70670,81109,92274,104127,116152,125789,131233,132714,132825,132826]};
/* puanı iki eşik arasında logaritmik ara değerle sıralamaya çevirir */
function rankOf(tp,p){const c=RK[tp];if(!c)return null;
  if(p>=RK_P[0])return Math.max(1,Math.round(c[0]*Math.pow(.85,(p-RK_P[0])/5)));
  for(let i=1;i<RK_P.length;i++)if(p>=RK_P[i]){const f=(RK_P[i-1]-p)/(RK_P[i-1]-RK_P[i]);return Math.round(Math.exp(Math.log(c[i-1])+(Math.log(c[i])-Math.log(c[i-1]))*f))}
  return c[c.length-1]}
const fmR=r=>r>=1e6?(r/1e6).toLocaleString('tr-TR',{maximumFractionDigits:2})+' milyon':r<1000?r.toLocaleString('tr-TR'):r<100000?(Math.round(r/100)*100).toLocaleString('tr-TR'):(Math.round(r/1000)).toLocaleString('tr-TR')+' bin';
/* Son denemeden bu derslerin toplam doğru/yanlış sayısı */
function lastDY(subs){const d=[...S.den].sort((a,b)=>b.d.localeCompare(a.d)||b.t-a.t).find(e=>!e.kind&&(e.r[denGroupId(subs.join(' '))]||subs.some(s=>e.r[s])));
  if(!d)return null;return d.r[denGroupId(subs.join(' '))]||subs.reduce((a,s)=>{const r=d.r[s];if(r){a.d+=r.d||0;a.y+=r.y||0}return a},{d:0,y:0})}
const fmN=v=>v.toLocaleString('tr-TR',{minimumFractionDigits:0,maximumFractionDigits:2});
/* ÖSYM sonuç belgesindeki sırayla AYT testleri */
const AYT_SEC=[['Türk Dili ve Edebiyatı – Sosyal Bilimler-1',['aed','at1','ac1']],['Sosyal Bilimler-2',['at2','ac2','fel','adi']],['Matematik',['amt']],['Fen Bilimleri',['afz','akm','aby']]];
function puan(){openSheet(close=>{
  const p=S.parts||[],hasY=p.includes('ydt'),my=hasY?'d':S.track,rows={};
  const numIn=(ph,max,lbl)=>h('input',{type:'number',inputmode:'numeric',min:0,max,step:1,placeholder:ph,class:'pz-in','aria-label':lbl});
  function row(key,name,max,subs){
    const D=numIn('D',max,name+' doğru'),Y=numIn('Y',max,name+' yanlış'),nt=h('b',{class:'pz-net'}),info=h('small');
    const r=h('div',{class:'pz-row'},[h('div',{class:'pz-n'},[h('span',{text:name}),info]),h('div',{class:'pz-dy'},[D,Y]),nt]);
    rows[key]={D,Y,max,nt,info,r,subs};
    [D,Y].forEach(i=>{i.oninput=calc;i.onfocus=()=>i.select()});
    return r}
  function fill(){for(const k in rows){const x=rows[k],v=lastDY(x.subs);x.D.value=v&&v.d?Math.min(x.max,v.d):'';x.Y.value=v&&v.y?Math.min(x.max,v.y):''}calc()}
  function clear(){for(const k in rows){rows[k].D.value='';rows[k].Y.value=''}calc()}
  const val=i=>Math.max(0,Math.floor(+i.value||0));
  /* her test: net = D − Y/4; D+Y soru sayısını geçerse o test hesaba katılmaz */
  function net(k){const x=rows[k],d=val(x.D),y=val(x.Y),bad=d+y>x.max,n=bad?0:Math.max(0,d-y/4);
    x.r.classList.toggle('bad',bad);x.nt.textContent=bad||!(d+y)?'–':fmN(n);
    x.info.textContent=bad?'D+Y en fazla '+x.max+' olabilir':d+y?(x.max-d-y)+' boş · '+x.max+' soru':x.max+' soru';
    return n}
  const cols=()=>h('div',{class:'pz-cols','aria-hidden':'true'},[h('span',{text:'Doğru'}),h('span',{text:'Yanlış'}),h('span',{text:'Net'})]);
  const tots=[];
  const sec=(title,keys,mk,big)=>{const s=h('span',{class:'pz-tot'});tots.push([s,keys]);
    return [h('div',{class:'pz-h'+(big?'':' sub')},[h('span',{text:title}),s]),h('div',{class:'grp pz-g'},[cols(),...keys.map(mk)])]};
  const parts=[];
  parts.push(h('div',{class:'pz-sec',text:'TYT'}));
  parts.push(...sec('Temel Yeterlilik Testi',TYT.map(x=>'t_'+x[0]),k=>{const x=TYT.find(y=>'t_'+y[0]===k);return row(k,x[1],x[2],x[3])},1));
  parts.push(h('div',{class:'pz-sec',text:'AYT'}));
  AYT_SEC.forEach(([t,ks])=>parts.push(...sec(t,ks,k=>row(k,AYT[k][0],AYT[k][1],AYT[k][2]))));
  if(hasY){parts.push(h('div',{class:'pz-sec',text:'YDT'}));parts.push(...sec('Yabancı Dil Testi',['ydt'],k=>row(k,AYT[k][0],AYT[k][1],AYT[k][2])))}
  const dip=h('input',{type:'number',inputmode:'decimal',min:50,max:100,step:.01,class:'pz-in pz-dip',placeholder:'85','aria-label':'Diploma notu'});dip.value=S.dip||'';dip.oninput=calc;
  const obpI=h('small');
  const box=(l,on)=>{const v=h('div',{class:'pz-v'}),s=h('small'),r=h('div',{class:'pz-r'});return{el:h('div',{class:'pz-b'+(on?' on':'')},[h('div',{class:'ey',text:l}),v,s,r]),v,s,r}};
  /* puan türleri: kendi alanın TYT'nin hemen yanında */
  const types=['y','e','s',...(hasY?['d']:[])].sort((a,b)=>(b===my)-(a===my));
  const bT=box('TYT',my==null),bx=types.map(k=>[k,box(K[k][0],k===my)]);
  const res=h('div',{class:'pz-res'},[bT.el,...bx.map(x=>x[1].el)]);
  function calc(){let t=0;const N={};
    let ta=0;TYT.forEach(([k])=>{N['t_'+k]=net('t_'+k);t+=K_TYT[k]*N['t_'+k];ta+=TW[k]*N['t_'+k]});
    for(const k in rows)if(!(k in N))N[k]=net(k);
    tots.forEach(([s,ks])=>{const v=ks.reduce((a,k)=>a+N[k],0);s.textContent=fmN(v)+' net'});
    const n=+dip.value,ok=n>=50&&n<=100,obp=ok?n*.6:0;
    if(ok&&S.dip!==n){S.dip=n;save()}
    obpI.textContent=ok?'OBP +'+fmN(obp):'50–100 arası';
    const put=(b,ham,tp,why)=>{if(why){b.v.textContent='–';b.s.textContent=why;b.r.replaceChildren();return}
      const rk=rankOf(tp,ham+obp);
      b.v.textContent=(ham+obp).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1});
      b.s.textContent=obp?'ham '+fmN(Math.round(ham*10)/10)+' + OBP':'ham puan';
      b.r.replaceChildren(h('span',{text:'Tahmini sıralama'}),h('b',{text:rk?'≈ '+fmR(rk):'–'}))};
    const tp=T0+t;put(bT,tp,'TYT');
    bx.forEach(([k,b])=>{const c=K[k][1],a=Object.entries(c).reduce((x,[s,v])=>x+v*N[s],0),any=Object.keys(c).some(s=>N[s]>0);
      put(b,A0+ta+a,K[k][0],tp<150?'TYT 150 altında':!any?'Bu türün testlerinde net yok':'')})}
  fill();
  return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:close}),h('b',{text:'Puan Hesapla'}),h('button',{class:'tb',text:'Temizle',onclick:clear})]),
    res,
    h('div',{class:'pz-tip'},[h('span',{text:'Sonuç belgendeki gibi doğru ve yanlışları gir, neti biz hesaplayalım.'}),h('button',{class:'tb',text:'Son denemeden doldur',onclick:()=>{fill();toast(S.den.some(e=>!e.kind)?'Son denemen dolduruldu':'Henüz genel deneme yok')}})]),
    ...parts,
    h('div',{class:'pz-sec',text:'Diploma'}),
    h('div',{class:'grp pz-g'},h('div',{class:'pz-row'},[h('div',{class:'pz-n'},[h('span',{text:'Diploma notu'}),obpI]),dip])),
    h('div',{class:'mut sm',style:'padding:12px 4px 4px;line-height:1.4',text:'Net = Doğru − Yanlış ÷ 4. Puanlar yaklaşık katsayılarla hesaplanan bir tahmindir. Sıralama, ÖSYM’nin 2026 YKS yerleştirme puanı dağılımına göre çıkarılır; sınavın zorluğu ve aday sayısı her yıl değiştiği için gerçek sıralaman farklı olabilir. Diploma notunu girmezsen sıralama olduğundan kötü görünür.'})]})}
const pb=h('button',{type:'button',class:'btn mt',art:'🧮 Puan hesapla',onclick:puan});$('#anl').after(pb);

let weekDay='';
function checkWeek(){if(S&&weekDay!==wkToday()){weekly();applyHome()}}
addEventListener('focus',checkWeek);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkWeek()});
setInterval(checkWeek,60000);
/* oturum betiklerden önce açılırsa ilk çizimi kaçırma */
{const t=setInterval(()=>{if(typeof S==='undefined'||!S)return;clearInterval(t);try{checkWeek()}catch(e){}},200)}
const rd=render;render=function(){rd();if(!S)return;try{weekly();applyHome();pb.classList.toggle('hm-off',S.exam==='kpss')}catch(e){console.warn('Ana ekran',e)}};
})();
