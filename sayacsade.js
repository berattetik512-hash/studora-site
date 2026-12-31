/* Studora: Sayaç sayfasının düzeni (görünümü sayac.css'te)
   - Seçilen tema sayfanın üstünü kenardan kenara kaplar; üstünde yalnızca süre, halka ve düğmeler durur.
     Temaların kendisi timerthemes.js'dedir: burada hiçbir temanın resmine, videosuna ya da rengine dokunulmaz.
   - Sahnenin üstünde üç düğme: Tema (7 tema ve sayacın iki tipi), tam ekran ve ⋯ (yüzen pencere, site dışı pencere, ekranı açık tut).
   - Bitir, Duraklat ve Mola tek satırda: sayaç başlayınca altındaki sayfa kaymaz. Mola yalnızca sayaç çalışırken görünür.
   - Altta sırayla: "Ne çalışıyorsun?", ortam sesleri, çalışma modu, çalışma odası, Studora Airlines ve kayıtlar.
   - Kayıtlar başlığa dokununca açılır; gün gün gruplanır.
   - Telefonda alt panel yoktur (.tel): sahne bütün ekranı kaplar, altta dört kısa yol durur, gerisi "Daha" penceresindedir.
   Firestore okuma/yazma YOK; yalnızca var olan düğmeleri yerleştirir. */
(()=>{
const clk=document.getElementById('clock');if(!clk)return;
const card=clk.closest('.card'),pg=document.getElementById('p-calisma');if(!card||!pg)return;
const alt=pg.querySelector('.say-alt'),liste=pg.querySelector('.say-ls');if(!alt||!liste)return;
pg.classList.add('sade');
const q=s=>card.querySelector(s);
const durgun=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('calm')||!card.animate;
const cizgi=(d,w)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(w||1.8)+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const ALT=cizgi('<path d="M6 9l6 6 6-6"/>',2.4),SAG=cizgi('<path d="M9 6l6 6-6 6"/>',2);
/* Kart başka pencereye taşınırsa yarım kalan hareket orada donar ve düğme görünmez kalır: her hareket süresi dolunca elle kaldırılır */
const oynat=(e,kareler,ms)=>{const a=e.animate(kareler,{duration:ms,easing:'cubic-bezier(.22,.75,.2,1)'});setTimeout(()=>a.cancel(),ms+80);return a};
/* parça hazırsa hemen, değilse oluşunca çalışır */
const bekle=(bul,yap)=>{const x=bul();if(x)return yap(x);const t=setInterval(()=>{const y=bul();if(y){clearInterval(t);yap(y)}},200)};

/* ---------- sahnenin üstü: Tema · tam ekran · ⋯ ---------- */
const dugme=(cls,ad,ic,fn)=>{const b=h('button',{type:'button',class:cls,'aria-label':ad,title:ad,onclick:e=>{e.stopPropagation();fn()}});b.innerHTML=ic;return b};
const PALET=cizgi('<path d="M12 3a9 9 0 100 18c1.1 0 1.7-.9 1.4-1.9-.3-1 .2-2.1 1.3-2.1H17a4 4 0 004-4c0-5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.1" fill="currentColor"/><circle cx="10.5" cy="7.2" r="1.1" fill="currentColor"/><circle cx="15" cy="7.5" r="1.1" fill="currentColor"/>');
const TAM=cizgi('<path d="M4 9V5a1 1 0 011-1h4M20 9V5a1 1 0 00-1-1h-4M4 15v4a1 1 0 001 1h4M20 15v4a1 1 0 01-1 1h-4"/>',2);
const COK='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';
q('.tr').before(h('div',{class:'say-ust'},[
  dugme('ss-thb','Sayaç görünümü',PALET+'<span>Tema</span>',()=>themeSheet()),
  dugme('ss-fsb','Tam ekran sayaç',TAM,()=>{const f=q('.tr-fs');if(f)f.click()}),
  dugme('ss-more','Sayaç seçenekleri',COK,()=>menu())]));
/* ---------- telefon ----------
   .tel: sahne bütün ekranı kaplar; altta yalnızca sesler, oda, uçuş ve "Daha" durur. .yan: telefon yan tutuluyor (halka solda, düğmeler sağda).
   .cal: sayaç çalışıyor ya da mola var; oda ve uçuş kısa yolları da "Daha"ya geçer. İçindeysen (odada, ucusta) düğmesi altta kalır. */
const MQ=['(max-width:699px)','(min-width:560px) and (max-height:500px)'].map(q=>matchMedia(q)),KOK=document.documentElement;
const tel=()=>pg.classList.contains('tel');
const telSync=()=>{const y=MQ[1].matches&&KOK.dataset.dv!=='p';pg.classList.toggle('tel',y||MQ[0].matches);pg.classList.toggle('yan',y)};
MQ.forEach(m=>m.addEventListener?m.addEventListener('change',telSync):m.addListener(telSync));
new MutationObserver(telSync).observe(KOK,{attributes:true,attributeFilter:['data-dv']});telSync();
{const b=h('button',{type:'button',class:'say-r say-dh','aria-haspopup':'dialog',onclick:()=>dahaSheet()},[h('i',{class:'say-ic'}),h('span',{class:'say-n'},[h('b',{text:'Daha fazla','data-k':'Daha'})])]);
 b.firstChild.innerHTML=COK;liste.append(b)}
/* kısa yolların altındaki kısa adlar (satırları air/connect.js ekler) */
const kisalt=()=>{for(const [id,k] of [['air-rooms','Oda'],['air-open','Uçuş']]){const b=document.querySelector('#'+id+' b');if(b)b.dataset.k=k}};
addEventListener('load',()=>{kisalt();liste.append(liste.querySelector('.say-dh'))});kisalt();   /* "Daha" sırada da en sonda */
const DESK=matchMedia('(hover:hover) and (pointer:fine)').matches;   /* bilgisayarda "Ekranı açık tut" gösterilmez */
const wake=DESK?null:window.timerWake;
function menu(){
  const it=[],fl=q('.tf-open:not(.tf-out)'),out=q('.tf-out');
  if(fl)it.push(['Yüzen pencere','Sayaç sayfanın üstünde taşınabilir kalır',()=>fl.click()]);
  if(out&&!out.hidden&&window.tPipOK!==false)it.push(['Site dışına çıkar','Diğer pencerelerin üstünde küçük sayaç',()=>out.click()]);
  if(wake)it.push(['Ekranı açık tut · '+(wake.on?'Açık':'Kapalı'),wake.status(),()=>{
    wake.set(!wake.on);
    if(wake.supported)toast(wake.on?'Ekranı açık tutma açıldı':'Ekranı açık tutma kapatıldı')
  }]);
  openSheet(close=>[h('div',{class:'ag ss-ag'},it.map(([t,d,f])=>h('button',{type:'button',class:'ab ss-it',onclick:()=>{close();f()}},[h('b',{text:t}),h('small',{text:d})]))),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))],'act')}

/* ---------- sayacın iki tipi: daireli ve yatay. Yalnızca bu cihazdaki görünümü değiştirir ---------- */
let kapat=null;   /* açık olan görünüm penceresini kapatır */
const types=(()=>{
  const key='studora.timerType';
  const group=h('div',{class:'ss-types',role:'group','aria-label':'Sayaç tipi'});
  /* yalnızca saat ve alt satırı hareket eder; arka plan ve düğmeler sabit kalır */
  const display=[clk,q('.tr-sub')].filter(Boolean);
  let transitions=[];
  const mark=type=>[...group.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(type===i+1)));
  /* Windows uygulamasının paketleyicisi ilk iki satırı aynen arar, değiştirme */
  function choose(type){
    card.classList.toggle('tr-wide',type===2);
    mark(type);pg.classList.toggle('genis',type===2)
  }
  function switchType(type){
    const motion=!durgun();
    const from=motion?display.map(n=>n.getBoundingClientRect()):[];
    transitions.forEach(a=>a.cancel());transitions=[];
    choose(type);
    if(S)clock();
    if(!motion)return;
    display.forEach((node,i)=>{
      const a=from[i],b=node.getBoundingClientRect();
      if(!a.height||!b.height)return;
      const y=(a.top+a.height/2)-(b.top+b.height/2);
      const scale=i?1:a.height/b.height;
      transitions.push(oynat(node,[
        {transform:'translateY('+y+'px) scale('+scale+')',opacity:i?0:.52},
        {transform:'none'}
      ],420))
    })
  }
  const icons=[
    '<circle cx="12" cy="12" r="9" opacity=".45"/><path d="M12 3a9 9 0 0 1 7.8 13.5"/>',
    '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 10v4m3-4v4m6-4v4m3-4v4M12 10h.01M12 14h.01"/>'
  ];
  ['Daireli','Yatay'].forEach((ad,i)=>{
    const b=h('button',{type:'button',onclick:()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      mark(i+1);
      try{localStorage.setItem(key,String(i+1))}catch(e){}
      /* önce pencere kapanır, sonra saat yerinde dönüşür: değişim görünsün */
      if(kapat){kapat();setTimeout(()=>switchType(i+1),durgun()?0:300)}else switchType(i+1)
    }});
    b.innerHTML=cizgi(icons[i],1.9);b.append(ad);group.append(b)
  });
  let type=1;
  try{if(localStorage.getItem(key)==='2')type=2}catch(e){}
  choose(type);
  return group
})();
/* pencereye taşınan parça, pencere kalktığı anda sayfadaki yerine döner: arada hiçbir kod onu sayfada aramaz (#pomo, #logs) */
const geri=(parca,yer,sonra)=>{const n=parca._n=(parca._n||0)+1,g=new MutationObserver(()=>{
  if(parca._n!==n)return g.disconnect();
  const sh=parca.closest('.sheet');if(sh&&sh.isConnected)return;
  g.disconnect();yer.append(parca);if(sonra)sonra()});
  g.observe(document.getElementById('sheets'),{childList:true})};
/* tip düğmeleri pencere kapalıyken sayfada gizli bekler (Windows uygulaması onlara buradan ulaşır) */
const tipYeri=h('div',{hidden:''},[types]);alt.append(tipYeri);

/* ---------- Tema penceresi: üstte sayaç tipi, altında temalar ---------- */
/* şerit temalarla birlikte oluşur (timerthemes.js); sayfada gösterilmez, seçim pencereden onun düğmelerine gider */
const CH=()=>document.getElementById('sw-chips');
const hideStrip=()=>{const c=CH();if(!c||c.classList.contains('ss-h'))return!!c;c.classList.add('ss-h');const l=c.previousElementSibling;if(l&&l.classList.contains('ey'))l.classList.add('ss-h');return true};
if(!hideStrip()){const t=setInterval(()=>{if(hideStrip())clearInterval(t)},200)}
function themeSheet(){const chips=CH();if(!chips)return;
  openSheet(close=>{kapat=()=>{kapat=null;close()};const list=h('div',{class:'ss-th'},[...chips.querySelectorAll('button')].map(b=>{
      const pv='url('+b.dataset.preview+') center/cover';
      const x=h('button',{type:'button',class:'ss-tb'+(b.classList.contains('on')?' on':''),onclick:()=>{b.click();list.querySelectorAll('.ss-tb').forEach(y=>y.classList.toggle('on',y===x));setTimeout(close,260)}},[h('span',{class:'ss-sw',style:'background:'+pv}),h('b',{text:b.textContent})]);
      return x}));
    return [h('div',{class:'sh'},[h('span'),h('b',{text:'Sayaç görünümü'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),types,list]});
  geri(types,tipYeri)}

/* ---------- düğme satırı: Bitir ve Kaydet · Duraklat · Mola (tam ekran ve yüzen pencere bu düğmeleri buradan okur) ---------- */
const tgo=document.getElementById('tgo'),tpz=document.getElementById('tpz'),acts=h('div',{class:'tc-acts'});
{const brk=q('.brk-row');tgo.before(acts);acts.append(tgo,tpz);if(brk)acts.append(brk)}
/* moladayken dersin yerinde "Moladasın" yazar; satırda Bitir ve Molayı bitir kalır */
const molaY=h('div',{class:'say-mola'});q('.tr-in').append(molaY);
let hal='';
const panelState=()=>((window.molaActive?molaActive():!!S.brk)?'b':S.run?'r':'i');
const sync=once=>{if(typeof S==='undefined'||!S)return;
  const run=!!S.run,mola=window.molaActive?molaActive():!!S.brk,sp=mola&&card.querySelector('.brk-row>span'),yeni=mola?'b':run?'r':'i';
  card.classList.toggle('ss-run',run||mola);card.classList.toggle('ss-brk',mola);
  pg.classList.toggle('cal',run||mola);pg.classList.toggle('odada',!!S.room);pg.classList.toggle('ucusta',!!S.airLive);
  if(sp&&molaY.textContent!==sp.textContent.trim())molaY.textContent=sp.textContent.trim();
  if(yeni!==hal){const eski=hal;hal=yeni;if(eski)gecis(eski,once)}};
/* durum değişince satır yerinde dönüşür: Başlat kayıp Bitir olur, diğerleri onun yanından çıkar; hepsi birlikte başlar, birlikte durur */
const olc=()=>pg.classList.contains('hide')||document.hidden||durgun()||!acts.getClientRects().length?null:new Map([...acts.children].map(e=>[e,e.getBoundingClientRect()]));
function gecis(eski,once){if(durgun()||document.hidden||!pg.contains(acts)||!acts.getClientRects().length)return;   /* yalnızca sayfadayken */
  const R={i:'#ffffff',r:'#e5484d',b:'#e5484d'};
  for(const e of acts.children){const r=e.getBoundingClientRect(),o=once&&once.get(e);if(!r.width)continue;
    if(o&&o.width>30&&(e===tgo||e===tpz)){
      const ilk={transform:'translateX('+(o.left+o.width/2-r.left-r.width/2).toFixed(1)+'px) scale('+(o.width/r.width).toFixed(3)+','+(o.height/r.height).toFixed(3)+')'},son={transform:'none'};
      if(e===tgo&&R[eski]!==R[hal]){ilk.backgroundColor=R[eski];son.backgroundColor=R[hal]}
      oynat(e,[ilk,son],360)
    }else oynat(e,[{opacity:0,transform:'translateX('+(e===tgo?0:-20)+'px) scale(.94)'},{opacity:1,transform:'none'}],360)}}
{const c0=clock;clock=function(){const once=S&&hal&&panelState()!==hal?olc():null;c0();try{sync(once)}catch(e){}}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tgo,#tpz,.brk-row'))setTimeout(()=>sync(),60)});
const w=setInterval(()=>{if(S){clearInterval(w);sync()}},200);setInterval(()=>sync(),1500);

/* ---------- "Ne çalışıyorsun?": tek satır, dokununca açılır ---------- */
let dersKutu=null,dersKapat=null,dersAc=null;
bekle(()=>pg.querySelector('.dsel-box'),box=>{dersKutu=box;
  const cur=box.querySelector('.dsel-cur');box.classList.add('ss-col');cur.setAttribute('role','button');cur.tabIndex=0;cur.setAttribute('aria-expanded','false');
  const chev=h('i',{class:'ss-chev'});chev.innerHTML=ALT;cur.append(chev);
  cur.title='Ders seçimini aç veya kapat';
  /* açılış / kapanış yumuşak: kart yüksekliği kayar, içerik birlikte solar (kapanırken içerik sonuna kadar görünür) */
  let anim=null;
  const set=o=>{const was=!box.classList.contains('ss-col');cur.setAttribute('aria-expanded',String(o));pick.setAttribute('aria-expanded',String(o));if(was===o&&!anim)return;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(anim){anim.cancel();anim=null;box.style.overflow='';box.querySelectorAll(':scope>.dsel-tabs,:scope>.dsel-grid').forEach(x=>x.getAnimations().forEach(k=>k.cancel()))}
    const h0=box.getBoundingClientRect().height;
    box.classList.toggle('ss-col',!o);const h1=box.getBoundingClientRect().height;
    if(still||!box.animate||Math.abs(h1-h0)<2)return;
    const parts=[...box.querySelectorAll(':scope>.dsel-tabs,:scope>.dsel-grid')];
    if(!o)box.classList.remove('ss-col');   /* kapanırken içerik animasyon bitene kadar kalır */
    box.style.overflow='hidden';const E='cubic-bezier(.32,.72,0,1)',D=420;
    anim=box.animate([{height:h0+'px'},{height:h1+'px'}],{duration:D,easing:E});
    parts.forEach(x=>x.animate(o?[{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:D,easing:E,fill:o?'none':'forwards'}));
    const a=anim;a.onfinish=a.oncancel=()=>{if(anim!==a)return;anim=null;box.style.overflow='';if(!o)box.classList.add('ss-col');parts.forEach(x=>x.getAnimations().forEach(k=>k.cancel()))}};
  // Halkadaki ders adı mevcut seçiciyi açar (telefonda pencerede). Oda ve yüzen sayaç kendi düzenini korur.
  dersAc=set;
  const label=q('.tr-sub');
  const pick=h('button',{type:'button',class:'td-lesson','aria-expanded':'false',title:'Ders seç'});
  label.before(pick);pick.append(label);
  pick.onclick=()=>{
    if(tel()&&(pg.contains(box)||dersKapat))return dersSheet();   /* odadaki "Sayacım" penceresinde kutu zaten halkanın altındadır */
    const open=cur.getAttribute('aria-expanded')!=='true';
    set(open);
    if(open){
      cur.focus({preventScroll:true});
      requestAnimationFrame(()=>cur.scrollIntoView({block:'center',behavior:durgun()?'instant':'smooth'}))
    }
  };
  cur.addEventListener('click',()=>set(cur.getAttribute('aria-expanded')!=='true'));
  cur.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cur.click()}});
  /* ders seçilince liste kapanır */
  box.addEventListener('click',e=>{if(e.target.closest('.dsel-t:not([disabled])'))setTimeout(()=>{
    /* telefonda: soru çözümü ve tekrarda altındaki "hangi ders" sorusu için pencere açık kalır */
    if(dersKapat){if(TCS[document.getElementById('tsub').value]){tcSync();tcRow.scrollIntoView({block:'nearest',behavior:durgun()?'instant':'smooth'})}else dersKapat();return}
    set(false);
    if(pg.contains(pick)&&pick.offsetWidth){pick.focus({preventScroll:true});pg.scrollTo({top:0,behavior:durgun()?'instant':'smooth'})}
  },380)})});

function dersSheet(){const box=dersKutu;if(!box)return;
  box.classList.remove('ss-col');
  dersKapat=openSheet(close=>[h('div',{class:'sh'},[h('span'),h('b',{text:'Ne çalışıyorsun?'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),box],'say-sh');
  tcKey='';tcSync();
  /* sekme göstergesi kutu kapalıyken ölçülemez */
  requestAnimationFrame(()=>{const on=box.querySelector('.dsel-tabs .on'),th=box.querySelector('.dsel-th');if(on&&th){th.style.width=on.offsetWidth+'px';th.style.transform='translateX('+on.offsetLeft+'px)'}});
  geri(box,{append:x=>alt.prepend(x)},()=>{dersKapat=null;dersAc(false)})}

/* ---------- soru çözümü / tekrar: hangi ders? ----------
   "Ne çalışıyorsun?" kartında Soru çözümü ya da Tekrar seçiliyse altında ders çipleri çıkar.
   Seçilen ders kayda konu yerine "c:<ders>" olarak yazılır (Soru çözümü · Matematik). Sayaç çalışırken değiştirilebilir. */
const TCS={'x:soru':'Hangi dersin sorusu?','tekrar':'Hangi dersi tekrar ediyorsun?'};let tcSel={};
window.tcPick=()=>{const v=document.getElementById('tsub').value;return TCS[v]&&tcSel[v]?'c:'+tcSel[v]:''};
const tcRow=h('div',{class:'dsel-crs',hidden:''});let tcKey='';
function tcSync(){if(typeof S==='undefined'||!S)return;const box=dersKutu||pg.querySelector('.dsel-box');if(!box)return;
  const cur=box.querySelector('.dsel-cur');if(cur&&tcRow.previousElementSibling!==cur)cur.after(tcRow);
  const v=S.run?S.rs:document.getElementById('tsub').value,q=TCS[v];
  if(!q){if(!tcRow.hidden)tcRow.hidden=true;tcKey='';return}
  const on=S.run?((S.rt||'').startsWith('c:')?S.rt.slice(2):''):(tcSel[v]||'');
  const list=visible(),dup=n=>list.filter(x=>x.n===n).length>1,k=v+'|'+on+'|'+list.map(x=>x.id).join(',');
  tcRow.hidden=false;if(k===tcKey)return;tcKey=k;
  const chip=(id,n,c)=>h('button',{type:'button',class:'crs-c'+(on===id?' on':''),style:c?'--cc:'+c:'',onclick:e=>{e.stopPropagation();tcSet(v,id);if(dersKapat)setTimeout(()=>dersKapat&&dersKapat(),260)}},[c?h('i'):null,n].filter(Boolean));
  tcRow.replaceChildren(h('small',{text:q}),h('div',{class:'crs-l'},[chip('','Karışık',''),...list.map(x=>chip(x.id,dup(x.n)?x.g+' '+x.n:x.n,col(x.id)))]));
  const o=tcRow.querySelector('.crs-c.on');if(o)o.scrollIntoView({block:'nearest',inline:'nearest'})}
function tcSet(v,id){tcSel[v]=id;
  if(S.run&&S.rs===v){const tp=id?'c:'+id:'';if((S.rt||'')===tp)return;
    /* ders yeni seçildiyse (1 dk'dan kısa) ayrı parça açılmaz, doğrudan düzeltilir */
    const el=(S.pa||Date.now())-S.run,done=(S.timerParts||[]).reduce((a,x)=>a+x.ms,0);
    if(el-done<60000){S.rt=tp;save()}else changeRoomLesson(v,tp);
    if(S.room&&window.rmPushPres)try{rmPushPres()}catch(e){}}
  tcKey='';tcSync()}
document.getElementById('tsub').addEventListener('change',()=>setTimeout(tcSync,0));
{const c3=clock;clock=function(){c3();try{tcSync()}catch(e){}}}
setTimeout(tcSync,600);
/* ---------- bir kerelik ipucu: sayaç çalışırken ders değiştirilebilir ---------- */
const HK='stu.swhint';let hintOff=false;try{hintOff=localStorage.getItem(HK)==='1'}catch(e){}
const hintDone=()=>{hintOff=true;try{localStorage.setItem(HK,'1')}catch(e){}const x=pg.querySelector('.sw-hint');if(x){x.classList.add('bye');setTimeout(()=>x.remove(),300)}};
function hintSync(){if(hintOff||!S||tel())return;const box=pg.querySelector('.dsel-box'),x=pg.querySelector('.sw-hint');
  if(!S.run||!box){if(x)x.remove();return}
  if(x)return;
  const t=h('div',{class:'sw-hint',role:'note'},[h('span',{text:'Yeni: Sayacı durdurmadan ders değiştirebilirsin.'}),h('button',{type:'button',text:'Anladım',onclick:e=>{e.stopPropagation();hintDone()}})]);
  box.after(t)}
document.getElementById('tsub').addEventListener('change',()=>{if(S&&S.run&&!hintOff)hintDone()});
{const c2=clock;clock=function(){c2();try{hintSync()}catch(e){}}}
/* ---------- sayaç açıkken ders değiştirilebilir (süre parçalara bölünür); kilit yok ---------- */
const lockSync=()=>{const l=false;
  const ts=document.getElementById('tsub');
  if(S&&ts&&ts.disabled!==l){ts.disabled=l;tkFill()}
  pg.classList.toggle('ss-locked',l);document.body.classList.toggle('ss-locked',l)};
{const c1=clock;clock=function(){c1();try{lockSync()}catch(e){}}}

let modlar=null;   /* [satırlar, sayfadaki evi] */
/* ---------- çalışma modları: satırlar tek grupta durur, "Çalışma modu" satırına dokununca pencerede açılır ----------
   Oda penceresi (odaplus.js) aynı grubu katlanır liste olarak kullanır. */
const modRows=()=>[...pg.querySelectorAll('.grp>label.row')].filter(r=>/Pomodoro|Odak modu|Sabitleme modu/.test(r.textContent));
bekle(()=>{const r=modRows();return r.length>1?r:null},rows=>{
  const src=rows[0].closest('.grp');
  const sum=h('small'),hd=h('button',{type:'button',class:'row ss-mh','aria-expanded':'false'},[h('span',{class:'n'},['Çalışma modları',sum]),h('i',{class:'ss-chev'})]);
  hd.lastChild.innerHTML=ALT;
  const body=h('div',{class:'ss-mb'}),grp=h('div',{class:'grp mt ss-modes ss-col ss-hid'},[hd,body]);
  modlar=[body,grp];src.after(grp);src.classList.add('hide');   /* geriye yalnızca gizli ders listesi (#tsub) kalır */
  rows.forEach(r=>{r.querySelectorAll('span').forEach(x=>{if(x.firstChild&&x.firstChild.nodeType===3)x.firstChild.textContent=x.firstChild.textContent.replace(/^[^\wÇĞİÖŞÜçğıöşü]+\s*/,'')});r.querySelector('span>svg,span>.ri')?.remove();body.append(r)});
  if(wake){
    const cb=h('input',{type:'checkbox',id:'keep-screen','aria-describedby':'wake-status'});
    cb.checked=wake.on;cb.disabled=!wake.supported;
    cb.onchange=()=>wake.set(cb.checked);
    body.append(h('label',{class:'row fr'},[
      h('span',{style:'min-width:0'},['Ekranı açık tut',h('small',{id:'wake-status',class:'mut',style:'display:block;font-size:13px;white-space:normal',text:wake.status()})]),
      h('span',{class:'sw'},[cb,h('i')])
    ]))
  }
  const satir=h('button',{type:'button',class:'say-r ss-mt','aria-haspopup':'dialog',onclick:()=>openModes(grp,body)},[h('i',{class:'say-ic'}),h('span',{class:'say-n'},[h('b',{text:'Çalışma modu'}),h('small')]),h('i',{class:'say-ok'})]);
  satir.querySelector('.say-ic').innerHTML=cizgi('<path d="M4 7h9M19 7h1M4 17h1M11 17h9"/><circle cx="16" cy="7" r="2.6"/><circle cx="8" cy="17" r="2.6"/>',1.7);
  satir.querySelector('.say-ok').innerHTML=SAG;
  const bar=liste.querySelector('.amb-bar');bar?bar.after(satir):liste.prepend(satir);
  const yaz=satir.querySelector('small');
  const paintSum=()=>{const on=rows.filter(r=>r.style.display!=='none'&&r.querySelector('input[type=checkbox]')&&r.querySelector('input[type=checkbox]').checked).map(r=>r.textContent.match(/Pomodoro|Odak modu|Sabitleme modu/)[0].replace(' modu',''));
    if(wake?.on)on.push('Ekran açık');
    const x=on.length?'Açık: '+on.join(', '):(wake?'Pomodoro, odak ve ekran':'Pomodoro ve odak');
    if(sum.textContent!==x)sum.textContent=yaz.textContent=x;sum.classList.toggle('on',!!on.length);satir.classList.toggle('on',!!on.length)};
  hd.onclick=()=>{const o=grp.classList.toggle('ss-col');hd.setAttribute('aria-expanded',String(!o))};
  body.addEventListener('change',()=>setTimeout(paintSum,50));paintSum();setInterval(paintSum,3000)});
function openModes(home,body){
  openSheet(close=>[h('div',{class:'sh'},[h('span'),h('b',{text:'Çalışma modu'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),h('div',{class:'grp ss-mgrp'},[body])]);
  geri(body,home)}   /* zamanlayıcı #pomo gibi kutuları sayfada arar */

/* ---------- telefonda "Daha" ve kayıtlar ---------- */
const CIZ={
  ders:'<path d="M5 5.500A2.500 2.500 0 0 1 7.500 3H19v14.500H7.500A2.500 2.500 0 0 0 5 20z"/><path d="M5 20a2.500 2.500 0 0 1 2.500-2.500H19V21H7.500A2.500 2.500 0 0 1 5 20z"/>',
  saat:'<circle cx="12" cy="13.500" r="7.500"/><path d="M12 9.500v4l2.600 1.700M9.500 2.500h5"/>',
  kayit:'<path d="M9 6h11M9 12h11M9 18h11"/><path d="M4.500 6h.01M4.500 12h.01M4.500 18h.01" stroke-width="2.600"/>',
  ekle:'<circle cx="12" cy="12" r="8.500"/><path d="M12 8.300v7.400M8.300 12h7.400"/>',
  yuzen:'<rect x="3" y="4.500" width="18" height="15" rx="3"/><rect x="11.500" y="11" width="6.500" height="5.500" rx="1.300" fill="currentColor" stroke="none"/>',
  dis:'<path d="M14 4h6v6M20 4l-8.500 8.500M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/>'};
function dahaSheet(){if(!S)return;
  const it=[],kisa=(id,ad)=>{const b=document.getElementById(id);if(b&&!b.getClientRects().length)it.push([b.querySelector('.say-ic').innerHTML,ad,()=>b.click()])};
  const cal=pg.classList.contains('cal'),fl=q('.tf-open:not(.tf-out)'),out=q('.tf-out'),mod=q('.td-mode'),ders=q('.td-lesson');
  /* halkadaki ders adı molada ve yüzen pencerede görünmez */
  if(!ders||!ders.getClientRects().length)it.push([cizgi(CIZ.ders),'Ders değiştir',dersSheet]);
  if(cal&&mod&&!mod.hidden&&!mod.getClientRects().length)it.push([cizgi(CIZ.saat),'Geri sayım',()=>mod.click()]);
  it.push([cizgi(CIZ.kayit),'Kayıtlar',kayitSheet],[cizgi(CIZ.ekle),'Süre ekle',()=>document.getElementById('addlink').click()]);
  kisa('air-rooms','Çalışma Odası');kisa('air-open','Uçuş');
  if(fl&&!fl.hidden)it.push([cizgi(CIZ.yuzen),'Yüzen pencere',()=>fl.click()]);
  if(out&&!out.hidden&&window.tPipOK!==false)it.push([cizgi(CIZ.dis),'Site dışına çıkar',()=>out.click()]);
  openSheet(close=>[h('div',{class:'sh'},[h('span'),h('b',{text:'Sayaç'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),
    h('div',{class:'dh-l'},it.map(([ic,ad,f])=>{const b=h('button',{type:'button',onclick:()=>{close();setTimeout(f,durgun()?0:260)}},[h('i'),h('b',{text:ad})]);b.firstChild.innerHTML=ic;return b})),
    ...(modlar?[h('div',{class:'grp ss-mgrp'},[modlar[0]])]:[])],'say-sh');
  if(modlar)geri(...modlar)}
function kayitSheet(){const L=document.getElementById('logs'),sh=L&&L.closest('.sheet');if(!L||!S||(sh&&!sh.inert))return;
  openSheet(close=>[h('div',{class:'sh'},[h('button',{class:'tb',text:'Süre ekle',onclick:()=>{close();setTimeout(()=>document.getElementById('addlink').click(),durgun()?0:260)}}),h('b',{text:'Kayıtlar'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),L],'say-sh');
  L.classList.remove('lf-col');logs();
  geri(L,alt,()=>{L.classList.add('lf-col');L.replaceChildren()})}

/* ---------- yerleşim: ders seçici panelin başına, ortam sesleri listenin başına geçer ----------
   (v2.js ve ses.js parçalarını sayacın hemen ardına koyar) */
const yerles=()=>{for(const e of [...alt.parentNode.children]){if(e.classList.contains('dsel-box'))alt.prepend(e);else if(e.classList.contains('amb-bar'))liste.prepend(e)}};
yerles();new MutationObserver(yerles).observe(alt.parentNode,{childList:true});
/* sayfa kaydırılınca panel sahnenin üstüne çıkar. Tümüyle örtünce sahne durur, telefonda saatin ve pilin altı düz zemin olur */
{const nb=pg.querySelector('.nb');let esik=1e9,ort=false;
  const bak=()=>{const c=pg.scrollTop>esik;if(c===ort)return;ort=c;nb.classList.toggle('on',c);card.classList.toggle('say-ort',c)};
  new ResizeObserver(()=>{esik=alt.offsetTop-nb.offsetHeight-8;bak()}).observe(alt.parentNode);pg.addEventListener('scroll',bak,{passive:true})}
/* başka sayfadan gelince sayaç hep görünür başlar */
addEventListener('hashchange',()=>{if(location.hash==='#calisma')pg.scrollTop=0});

/* ---------- kayıtlar: gün gün katlanır gruplar ---------- */
const openDays=new Set();let firstDay=null,showAll=false;
window.drawLogDays=(L,entries,highlight)=>{
  // Her satırın düğmesini baştan üretmek yerine yalnız açılan günün kayıtlarını hazırla.
  const ft=m=>{m=Math.round(m);const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' sa'):r+' dk'};
  const groups=new Map();
  for(const e of entries){
    if(!groups.has(e.d))groups.set(e.d,[]);
    groups.get(e.d).push(e)
  }
  const days=[...groups.keys()].sort((a,b)=>b.localeCompare(a));
  const mx=days.reduce((m,d)=>Math.max(m,S.days[d]||0),Math.max(1,(S.dg||0)*60));
  if(firstDay!==days[0]){firstDay=days[0];openDays.add(firstDay)}
  function section(d){
    const rows=groups.get(d),tot=S.days[d]||0;
    if(highlight&&rows.some(r=>r.i===highlight))openDays.add(d);
    const open=openDays.has(d),g=h('div',{class:'grp'});
    const hd=h('button',{type:'button',class:'ss-dh','aria-expanded':String(open)},[
      h('b',{text:dlabel(d)}),h('span',{text:rows.length+' kayıt'}),
      h('i',{class:'ss-bar'+(tot>=(S.dg||4)*60?' ok':''),style:'--w:'+Math.max(3,Math.round(tot/mx*100))+'%'}),
      h('em',{text:ft(tot)}),h('i',{class:'ss-chev'})]);
    hd.lastChild.innerHTML=ALT;
    const sec=h('section',{class:'ss-day'+(open?'':' ss-col')},[hd,g]);
    const fill=()=>{if(!g.childElementCount)g.append(...rows.sort((a,b)=>(b.t||0)-(a.t||0)).map(e=>logRow(e,highlight)))};
    if(open)fill();
    hd.onclick=()=>{
      const closed=sec.classList.toggle('ss-col');
      hd.setAttribute('aria-expanded',String(!closed));
      if(closed)openDays.delete(d);else{openDays.add(d);fill()}
    };
    return sec
  }
  const out=(showAll?days:days.slice(0,7)).map(section);
  if(days.length>7&&!showAll){
    const more=h('button',{type:'button',class:'ss-all',text:'Tümünü gör ('+days.length+' gün)',
      onclick:()=>{showAll=true;more.replaceWith(...days.slice(7).map(section))}});
    out.push(more)
  }
  L.replaceChildren(...out)
};
addEventListener('hashchange',()=>{if(location.hash!=='#calisma')showAll=false});
if(typeof S!=='undefined'&&S&&curP==='calisma')logs();

})();

/* Sayaç sayfasının sonundaki liste açılınca sayfa da onunla birlikte yukarı kayar: kayıtlar menünün altında kalmaz */
function acil(gl,box){const pg=gl.closest('.pg'),az=matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('calm');if(!pg)return;
  const r=gl.getBoundingClientRect(),ust=pg.getBoundingClientRect().top+Math.max(72,pg.clientHeight*.16),y=Math.max(0,r.top-ust),k=box.getBoundingClientRect().bottom-pg.getBoundingClientRect().bottom+130;
  if(!az&&box.animate)box.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:340,easing:'cubic-bezier(.22,.75,.2,1)'});
  if(k>0&&y>0)pg.scrollBy({top:Math.min(y,k),behavior:az?'auto':'smooth'})}
/* Kayıtlar bölümü: başlığa ("Kayıtlar") dokunana kadar kapalı; Süre ekle düğmesi ayrı çalışır */
function logFold(gl,box){if(!gl||!box||gl.dataset.fold)return;gl.dataset.fold='1';
  gl.classList.add('lf-h');box.classList.add('lf-b','lf-col');gl.setAttribute('role','button');gl.tabIndex=0;gl.setAttribute('aria-expanded','false');
  const ch=document.createElement('i');ch.className='lf-chev';ch.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const btn=gl.querySelector('button');btn?gl.insertBefore(ch,btn):gl.append(ch);
  const t=()=>{const c=box.classList.toggle('lf-col');gl.setAttribute('aria-expanded',String(!c));if(box.id==='logs'){if(c)box.replaceChildren();else{if(S)logs();acil(gl,box)}}};
  gl.addEventListener('click',e=>{if(e.target.closest('button'))return;t()});gl.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===gl){e.preventDefault();t()}})}
{const lf=()=>{logFold($('#addlink')&&$('#addlink').closest('.gl'),$('#logs'));const q=$('#sq-log');if(q){const g=q.previousElementSibling;if(g&&g.classList.contains('gl'))logFold(g,q)}};
 lf();setInterval(lf,1500)}
