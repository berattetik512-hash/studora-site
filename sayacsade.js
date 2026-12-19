/* Studora: sade Sayaç sayfası
   İlk bakışta yalnızca süre, halka ve Başlat görünür; gerisi bir dokunuş uzakta:
   - Tema şeridi, tam ekran, yüzen pencere, site dışına çıkar ve geri sayım ayarları sayacın sağ üstündeki tek "⋯" menüsünde.
   - "Hedef koy" düğmesi yok (beyaz tutamaç geri sayımı kurar; ayrıntılı ayar menüde).
   - Mola düğmeleri yalnızca sayaç çalışırken ya da moladayken görünür.
   - "Ne çalışıyorsun?" tek satır; dokununca ders listesi açılır, ders seçilince kapanır.
   - Sayaç çalışırken derse dokununca "Önce sayacı kapat" uyarısı çıkar.
   - Pomodoro, odak ve sabitleme modu tek "Çalışma modları" grubunda; açık olanlar başlıkta yazar.
   - Kayıtlar gün gün gruplanır: her günün başlığında toplam süre ve kayıt sayısı; en yeni gün açık, diğerleri dokununca açılır.
   Firestore okuma/yazma YOK; yalnızca var olan düğmeleri yeniden düzenler. */
(()=>{
const clk=document.getElementById('clock');if(!clk)return;
const card=clk.closest('.card'),pg=document.getElementById('p-calisma');if(!card||!pg)return;
pg.classList.add('sade');

/* ---------- ⋯ menüsü ---------- */
const more=h('button',{type:'button',class:'ss-more','aria-label':'Sayaç seçenekleri',title:'Seçenekler'});
more.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></svg>';
card.append(more);
const q=s=>card.querySelector(s);
const DESK=matchMedia('(hover:hover) and (pointer:fine)').matches;   /* bilgisayarda "Ekranı açık tut" gösterilmez */
const wake=DESK?null:window.timerWake;
function menu(){
  const it=[];
  const fs=q('.tr-fs'),fl=q('.tf-open:not(.tf-out)'),out=q('.tf-out'),goal=q('.tr-goal');
  if(fs)it.push(['Tam ekran odak','Ekranı yalnızca sayaç kaplar',()=>fs.click()]);
  if(wake)it.push(['Ekranı açık tut · '+(wake.on?'Açık':'Kapalı'),wake.status(),()=>{
    wake.set(!wake.on);
    if(wake.supported)toast(wake.on?'Ekranı açık tutma açıldı':'Ekranı açık tutma kapatıldı')
  }]);
  if(fl)it.push(['Yüzen pencere','Sayaç sayfanın üstünde taşınabilir kalır',()=>fl.click()]);
  if(out&&!out.hidden&&window.tPipOK!==false)it.push(['Site dışına çıkar','Diğer pencerelerin üstünde küçük sayaç',()=>out.click()]);
  it.push(['Kronometre teması',themeName(),()=>setTimeout(themeSheet,320)]);
  openSheet(close=>[h('div',{class:'ag ss-ag'},it.map(([t,d,f])=>h('button',{type:'button',class:'ab ss-it',onclick:()=>{close();f()}},[h('b',{text:t}),h('small',{text:d})]))),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))],'act')}
more.onclick=e=>{e.stopPropagation();menu()};
/* ⋯'nın hemen altında tam ekran düğmesi */
const fsb=h('button',{type:'button',class:'ss-fsb','aria-label':'Tam ekran sayaç',title:'Tam ekran'});
fsb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5a1 1 0 011-1h4M20 9V5a1 1 0 00-1-1h-4M4 15v4a1 1 0 001 1h4M20 15v4a1 1 0 01-1 1h-4"/></svg>';
fsb.onclick=e=>{e.stopPropagation();const f=q('.tr-fs');if(f)f.click()};card.append(fsb);
/* Sayaç tipi yalnızca bu cihazdaki görünümü değiştirir. */
function typeButtons(){
  const key='studora.timerType';
  const group=h('div',{class:'ss-types',role:'group','aria-label':'Sayaç tipi'});
  // Yalnızca saat ve alt satırı hareket ettir. Arka plan ve düğmeler sabit kalır.
  const display=[clk,q('.tr-sub')].filter(Boolean);
  let transitions=[];
  function switchType(type){
    const motion=!!clk.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!document.documentElement.classList.contains('calm');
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
      transitions.push(node.animate([
        {transform:'translateY('+y+'px) scale('+scale+')',opacity:i?0:.52},
        {transform:'none'}
      ],{duration:420,easing:'cubic-bezier(.22,.75,.2,1)'}))
    })
  }
  function choose(type){
    card.classList.toggle('tr-wide',type===2);
    [...group.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(type===i+1)));
  }
  const icons=[
    '<circle cx="12" cy="12" r="9" opacity=".45"/><path d="M12 3a9 9 0 0 1 7.8 13.5"/>',
    '<rect x="2" y="5" width="20" height="14" rx="3"/><path d="M6 10v4m3-4v4m6-4v4m3-4v4M12 10h.01M12 14h.01"/>'
  ];
  ['Daireli sayaç','Yatay sayaç'].forEach((title,i)=>{
    const b=h('button',{type:'button',title,onclick:()=>{
      if(b.getAttribute('aria-pressed')==='true')return;
      switchType(i+1);
      try{localStorage.setItem(key,String(i+1))}catch(e){}
    }});
    b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true">'+icons[i]+'</svg>';
    b.append('Tip '+(i+1));group.append(b)
  });
  let type=1;
  try{if(localStorage.getItem(key)==='2')type=2}catch(e){}
  choose(type);
  return group
}
const types=typeButtons();
/* "Toplam çalışma" satırının en solunda tema düğmesi */
{const tw=setInterval(()=>{const tc=pg.querySelector('.in>button.card.cv .tot-h');if(!tc)return;clearInterval(tw);const tcard=tc.closest('button.card');if(tcard.parentElement.classList.contains('ss-toprow'))return;
  const row=h('div',{class:'ss-toprow'}),tb=h('button',{type:'button',class:'ss-thb','aria-label':'Kronometre teması',title:'Kronometre teması',onclick:e=>{e.stopPropagation();themeSheet()}});
  tb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 100 18c1.1 0 1.7-.9 1.4-1.9-.3-1 .2-2.1 1.3-2.1H17a4 4 0 004-4c0-5-4-10-9-10z"/><circle cx="7.5" cy="11" r="1.3" fill="currentColor"/><circle cx="10.5" cy="7.2" r="1.3" fill="currentColor"/><circle cx="15" cy="7.5" r="1.3" fill="currentColor"/></svg><span>Tema</span>';
  tcard.before(row);row.append(tb,tcard,types)},300)}
const fmt=m=>{const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' saat'):r+' dk'};

/* ---------- tema: şerit sayfadan kalkar, seçim bir pencerede ---------- */
/* şerit, temalar yüklenince oluşur: hazır olunca gizlenir */
const CH=()=>document.getElementById('sw-chips');
const hideStrip=()=>{const c=CH();if(!c||c.classList.contains('ss-h'))return!!c;c.classList.add('ss-h');const l=c.previousElementSibling;if(l&&l.classList.contains('ey'))l.classList.add('ss-h');return true};
if(!hideStrip()){const t=setInterval(()=>{if(hideStrip())clearInterval(t)},200)}
const themeName=()=>{const chips=CH(),b=chips&&chips.querySelector('button.on');return b?'Şu an: '+b.textContent:'Sayacın görünümü'};
function themeSheet(){const chips=CH();if(!chips)return;
  openSheet(close=>{const list=h('div',{class:'ss-th'},[...chips.querySelectorAll('button')].map(b=>{
      const pv='url('+b.dataset.preview+') center/cover';
      const x=h('button',{type:'button',class:'ss-tb'+(b.classList.contains('on')?' on':''),onclick:()=>{b.click();list.querySelectorAll('.ss-tb').forEach(y=>y.classList.toggle('on',y===x));setTimeout(close,260)}},[h('span',{class:'ss-sw',style:'background:'+pv}),h('b',{text:b.textContent})]);
      return x}));
    return [h('div',{class:'sh'},[h('span'),h('b',{text:'Kronometre teması'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),list]})}

/* ---------- mola düğmeleri: yalnızca çalışırken / moladayken ---------- */
const sync=()=>{if(typeof S==='undefined'||!S)return;card.classList.toggle('ss-run',!!(S.run||S.brk))};
{const c0=clock;clock=function(){c0();try{sync()}catch(e){}}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tgo,#tpz,.brk-row'))setTimeout(sync,60)});
const w=setInterval(()=>{if(S){clearInterval(w);sync()}},200);setInterval(sync,1500);

/* ---------- "Ne çalışıyorsun?": tek satır, dokununca açılır ---------- */
const wait=setInterval(()=>{const box=pg.querySelector('.dsel-box');if(!box)return;clearInterval(wait);
  const cur=box.querySelector('.dsel-cur');box.classList.add('ss-col');cur.setAttribute('role','button');cur.tabIndex=0;cur.setAttribute('aria-expanded','false');
  const chev=h('i',{class:'ss-chev'});chev.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';cur.append(chev);
  cur.title='Ders seçimini aç veya kapat';
  /* açılış / kapanış yumuşak: kart yüksekliği kayar, içerik birlikte solar (kapanırken içerik sonuna kadar görünür) */
  let anim=null;
  const set=o=>{const was=!box.classList.contains('ss-col');cur.setAttribute('aria-expanded',String(o));if(was===o&&!anim)return;
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(anim){anim.cancel();anim=null}
    const h0=box.getBoundingClientRect().height;
    box.classList.toggle('ss-col',!o);const h1=box.getBoundingClientRect().height;
    if(still||!box.animate||Math.abs(h1-h0)<2)return;
    const parts=[...box.querySelectorAll(':scope>.dsel-tabs,:scope>.dsel-grid')];
    if(!o)box.classList.remove('ss-col');   /* kapanırken içerik animasyon bitene kadar kalır */
    box.style.overflow='hidden';const E='cubic-bezier(.32,.72,0,1)',D=420;
    anim=box.animate([{height:h0+'px'},{height:h1+'px'}],{duration:D,easing:E});
    parts.forEach(x=>x.animate(o?[{opacity:0,transform:'translateY(-6px)'},{opacity:1,transform:'none'}]:[{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-6px)'}],{duration:D,easing:E,fill:o?'none':'forwards'}));
    const a=anim;a.onfinish=a.oncancel=()=>{if(anim===a)anim=null;box.style.overflow='';if(!o)box.classList.add('ss-col');parts.forEach(x=>x.getAnimations().forEach(k=>k.cancel()))}};
  cur.addEventListener('click',()=>set(box.classList.contains('ss-col')));
  cur.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cur.click()}});
  /* ders seçilince liste kapanır */
  box.addEventListener('click',e=>{if(e.target.closest('.dsel-t:not([disabled])'))setTimeout(()=>set(false),380)})},200);

/* ---------- Bitir / Duraklat: tek satırda, küçük hap düğmeler (sahne görünür kalsın) ---------- */
{const g=document.getElementById('tgo'),z=document.getElementById('tpz');if(g&&z&&!g.parentNode.classList.contains('tc-acts')){const w=h('div',{class:'tc-acts'});g.before(w);w.append(g,z)}}
/* ---------- soru çözümü / tekrar: hangi ders? ----------
   "Ne çalışıyorsun?" kartında Soru çözümü ya da Tekrar seçiliyse altında ders çipleri çıkar.
   Seçilen ders kayda konu yerine "c:<ders>" olarak yazılır (Soru çözümü · Matematik). Sayaç çalışırken değiştirilebilir. */
const TCS={'x:soru':'Hangi dersin sorusu?','tekrar':'Hangi dersi tekrar ediyorsun?'};let tcSel={};
window.tcPick=()=>{const v=document.getElementById('tsub').value;return TCS[v]&&tcSel[v]?'c:'+tcSel[v]:''};
const tcRow=h('div',{class:'dsel-crs',hidden:''});let tcKey='';
function tcSync(){if(typeof S==='undefined'||!S)return;const box=pg.querySelector('.dsel-box');if(!box)return;
  const cur=box.querySelector('.dsel-cur');if(cur&&tcRow.previousElementSibling!==cur)cur.after(tcRow);
  const v=S.run?S.rs:document.getElementById('tsub').value,q=TCS[v];
  if(!q){if(!tcRow.hidden)tcRow.hidden=true;tcKey='';return}
  const on=S.run?((S.rt||'').startsWith('c:')?S.rt.slice(2):''):(tcSel[v]||'');
  const list=visible(),dup=n=>list.filter(x=>x.n===n).length>1,k=v+'|'+on+'|'+list.map(x=>x.id).join(',');
  tcRow.hidden=false;if(k===tcKey)return;tcKey=k;
  const chip=(id,n,c)=>h('button',{type:'button',class:'crs-c'+(on===id?' on':''),style:c?'--cc:'+c:'',onclick:e=>{e.stopPropagation();tcSet(v,id)}},[c?h('i'):null,n].filter(Boolean));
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
function hintSync(){if(hintOff||!S)return;const box=pg.querySelector('.dsel-box'),x=pg.querySelector('.sw-hint');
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
{const c1=clock;clock=function(){c1();try{lockSync();segLine()}catch(e){}}}
/* saatin altında küçük satır: o anki dersin bu oturumdaki süresi. Yalnızca ders değiştirildiyse görünür. */
const seg=h('div',{class:'ss-seg',hidden:''});clk.after(seg);
function segLine(){const ms=window.curSegMs?curSegMs():-1;if(ms<0){if(!seg.hidden)seg.hidden=true;return}
  const s=Math.floor(ms/1000),p=n=>String(n).padStart(2,'0'),H=Math.floor(s/3600),o=$('#tsub').selectedOptions[0];
  const t=(o?o.textContent.replace(/^.*· /,''):'')+' · '+(H?H+':':'')+p(Math.floor(s%3600/60))+':'+p(s%60);
  if(seg.textContent!==t)seg.textContent=t;seg.hidden=false}

/* ---------- çalışma modları: tek grup ---------- */
const modesWait=setInterval(()=>{const rows=[...pg.querySelectorAll('.grp>label.row')].filter(r=>/Pomodoro|Odak modu|Sabitleme modu/.test(r.textContent));
  if(rows.length<2)return;clearInterval(modesWait);setTimeout(()=>buildModes(),400)},300);
function buildModes(){const rows=[...pg.querySelectorAll('.grp>label.row')].filter(r=>/Pomodoro|Odak modu|Sabitleme modu/.test(r.textContent));if(!rows.length||pg.querySelector('.ss-modes'))return;
  const src=rows[0].closest('.grp');
  const sum=h('small'),hd=h('button',{type:'button',class:'row ss-mh','aria-expanded':'false'},[h('span',{class:'n'},['Çalışma modları',sum]),h('i',{class:'ss-chev'})]);
  hd.lastChild.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const body=h('div',{class:'ss-mb'}),grp=h('div',{class:'grp mt ss-modes ss-col'},[hd,body]);
  src.after(grp);setTimeout(()=>{if([...src.children].every(x=>x.classList.contains('hide')))src.classList.add('hide')});rows.forEach(r=>{r.querySelectorAll('span').forEach(x=>{if(x.firstChild&&x.firstChild.nodeType===3)x.firstChild.textContent=x.firstChild.textContent.replace(/^[^\wÇĞİÖŞÜçğıöşü]+\s*/,'')});body.append(r)});
  if(wake){
    const cb=h('input',{type:'checkbox',id:'keep-screen','aria-describedby':'wake-status'});
    cb.checked=wake.on;cb.disabled=!wake.supported;
    cb.onchange=()=>wake.set(cb.checked);
    body.append(h('label',{class:'row fr'},[
      h('span',{style:'min-width:0'},['Ekranı açık tut',h('small',{id:'wake-status',class:'mut',style:'display:block;font-size:13px;white-space:normal',text:wake.status()})]),
      h('span',{class:'sw'},[cb,h('i')])
    ]))
  }
  const paintSum=()=>{const on=rows.filter(r=>getComputedStyle(r).display!=='none'&&r.querySelector('input[type=checkbox]')&&r.querySelector('input[type=checkbox]').checked).map(r=>r.textContent.match(/Pomodoro|Odak modu|Sabitleme modu/)[0].replace(' modu',''));
    if(wake?.on)on.push('Ekranı açık tut');
    const x=on.length?'Açık: '+on.join(' · '):(wake?'Pomodoro, odak ve ekran':'Pomodoro ve odak');if(sum.textContent!==x)sum.textContent=x;sum.classList.toggle('on',!!on.length)};
  hd.onclick=()=>{const o=grp.classList.toggle('ss-col');hd.setAttribute('aria-expanded',String(!o))};
  body.addEventListener('change',()=>setTimeout(paintSum,50));paintSum();setInterval(paintSum,3000)}

/* ---------- kayıtlar: gün gün katlanır gruplar ---------- */
const openDays=new Set();let firstDay=null;
function groupLogs(){const L=$('#logs');if(!L||!S)return;const kids=[...L.children];if(!kids.length||!kids[0].classList.contains('gl'))return;
  const ft=m=>{m=Math.round(m);const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' sa'):r+' dk'};
  const dates=new Map(S.log.map(e=>['lg-'+e.i,e.d]));
  const out=[];let first=true;
  const tots=kids.filter(k=>k.classList.contains('gl')).map((k,i)=>{const g=kids[kids.indexOf(k)+1],r=g&&g.querySelector('.row.lg');return S.days[(r&&dates.get(r.id))||k.textContent]||0}),mx=Math.max(1,...tots,S.dg?S.dg*60:0);
  for(let i=0;i<kids.length;i++){const k=kids[i];if(!k.classList.contains('gl'))continue;const g=kids[i+1];if(!g)continue;
    const rows=[...g.querySelectorAll('.row.lg')],d=(rows[0]&&dates.get(rows[0].id))||k.textContent;
    const tot=S.days[d]||0;
    if(first&&firstDay!==d){firstDay=d;openDays.add(d)}first=false;
    const open=openDays.has(d)||rows.some(r=>r.classList.contains('new'));if(open)openDays.add(d);
    const hd=h('button',{type:'button',class:'ss-dh','aria-expanded':String(open)},[h('b',{text:k.textContent}),h('span',{text:rows.length+' kayıt'}),h('i',{class:'ss-bar'+(tot>=(S.dg||4)*60?' ok':''),style:'--w:'+Math.max(3,Math.round(tot/mx*100))+'%'}),h('em',{text:ft(tot)}),h('i',{class:'ss-chev'})]);
    hd.lastChild.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
    const sec=h('section',{class:'ss-day'+(open?'':' ss-col')},[hd,g]);
    hd.onclick=()=>{const c=sec.classList.toggle('ss-col');hd.setAttribute('aria-expanded',String(!c));c?openDays.delete(d):openDays.add(d)};
    out.push(sec)}
  /* sade: yalnızca son 7 gün; gerisi "Tümünü gör" ile açılır */
  let allBtn=null;
  if(out.length>7&&!showAll){out.slice(7).forEach(x=>x.classList.add('ss-old'));
    allBtn=h('button',{type:'button',class:'ss-all',text:'Tümünü gör ('+out.length+' gün)',onclick:()=>{showAll=true;L.querySelectorAll('.ss-old').forEach(x=>x.classList.remove('ss-old'));allBtn.remove()}})}
  if(out.length)L.replaceChildren(...out,...(allBtn?[allBtn]:[]))}
let showAll=false;
addEventListener('hashchange',()=>{if(location.hash!=='#calisma')showAll=false});
{const l0=logs;logs=function(){l0();try{groupLogs()}catch(e){console.warn(e)}}}
const lw=setInterval(()=>{if(S&&$('#logs')&&$('#logs').children.length){clearInterval(lw);groupLogs()}},300);

/* ---------- düzen: "Ne çalışıyorsun?" kronometrenin hemen altında; altında aynı satırda iki düğme:
   Ortam sesleri ve Çalışma modu (modlar bir pencerede açılır, satırlar orada çalışır, kapanınca yerine döner) ---------- */
const MODE_IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9.5 2.5h5"/></svg>';
let duo=null,mtile=null;
function layout2(){const box=pg.querySelector('.dsel-box'),bar=pg.querySelector('.amb-bar'),modes=pg.querySelector('.ss-modes');
  if(!box||!bar||!modes)return false;
  if(box.previousElementSibling!==card&&card.parentElement===box.parentElement)card.after(box);
  if(!duo||!duo.isConnected){duo=h('div',{class:'ss-duo'});box.after(duo)}
  if(bar.parentElement!==duo)duo.prepend(bar);
  if(!mtile){const sum=modes.querySelector('.ss-mh small');
    mtile=h('button',{type:'button',class:'ss-mt','aria-haspopup':'dialog',onclick:openModes},[h('i',{class:'ss-mt-ic'}),h('span',{class:'ss-mt-tx'},[h('b',{text:'Çalışma modu'}),h('small',{class:'ss-mt-s'})]),h('i',{class:'ss-mt-go'})]);
    mtile.querySelector('.ss-mt-go').innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/></svg>';
    mtile.querySelector('.ss-mt-ic').innerHTML=MODE_IC;
    const paint=()=>{const t=sum?sum.textContent:'';mtile.querySelector('.ss-mt-s').textContent=t.replace(/^Açık: /,'');mtile.classList.toggle('on',/^Açık:/.test(t))};
    paint();if(sum)new MutationObserver(paint).observe(sum,{childList:true,characterData:true,subtree:true})}
  if(mtile.parentElement!==duo)duo.append(mtile);
  modes.classList.add('ss-hid');return true}
function openModes(){const modes=pg.querySelector('.ss-modes'),body=modes&&modes.querySelector('.ss-mb');if(!body)return;
  const home=modes;
  openSheet(close=>[h('div',{class:'sh'},[h('span'),h('b',{text:'Çalışma modu'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),h('div',{class:'grp ss-mgrp'},[body])]);
  /* pencere kapanınca satırlar sayfadaki yerine döner (zamanlayıcı #pomo gibi kutuları sayfada arar) */
  const back=()=>{if(body.closest('.ss-modes')!==home)home.append(body)};
  const t=setInterval(()=>{const sh=body.closest('.sheet');if(!sh||!sh.isConnected||!sh.classList.contains('in')){if(!sh||!sh.isConnected||!sh.classList.contains('in')){clearInterval(t);setTimeout(back,sh&&sh.isConnected?300:0)}}},200)}
{const lw2=setInterval(()=>{if(layout2())clearInterval(lw2)},300)}
new MutationObserver(()=>{if(duo&&duo.isConnected&&pg.querySelector('.amb-bar')&&pg.querySelector('.amb-bar').parentElement!==duo)layout2()}).observe(pg,{childList:true,subtree:true});
})();

/* Kayıtlar bölümü: başlığa ("Kayıtlar") dokunana kadar kapalı; Süre Ekle düğmesi ayrı çalışır */
function logFold(gl,box){if(!gl||!box||gl.dataset.fold)return;gl.dataset.fold='1';
  gl.classList.add('lf-h');box.classList.add('lf-b','lf-col');gl.setAttribute('role','button');gl.tabIndex=0;gl.setAttribute('aria-expanded','false');
  const ch=document.createElement('i');ch.className='lf-chev';ch.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const btn=gl.querySelector('button');btn?gl.insertBefore(ch,btn):gl.append(ch);
  const t=()=>{const c=box.classList.toggle('lf-col');gl.setAttribute('aria-expanded',String(!c))};
  gl.addEventListener('click',e=>{if(e.target.closest('button'))return;t()});gl.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target===gl){e.preventDefault();t()}})}
{const lf=()=>{logFold($('#addlink')&&$('#addlink').closest('.gl'),$('#logs'));const q=$('#sq-log');if(q){const g=q.previousElementSibling;if(g&&g.classList.contains('gl'))logFold(g,q)}};
 lf();setInterval(lf,1500)}
