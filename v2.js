/* Studora 2.0: "Bugün" kartı, komut paleti (Ctrl/⌘+K veya "/"), saate göre selamlama.
   Mevcut kodun genel yardımcılarını (h, svg, ib, go, S, toast) kullanır; veriye dokunmaz. */
(()=>{
const PAGES=[
 ['home','Ana Sayfa','Özet ve bölümler','home','#5a3cf4'],
 ['konu','Konu Takibi','Konuları işaretle','book','#5a3cf4'],
 ['sayac','YKS','Geri sayım ve kalan konular','hour','#c76a00'],
 ['calisma','Sayaç','Kronometre ve kayıtlar','timer','#14935f'],
 ['soru','Soru Takibi','Çözdüğün sorular ve doğruluk','note','#e8590c'],
 ['plan','Hedef ve Plan','Günlük hedef, hafta ve görevler','target','#d9432b'],
 ['tekrar','Tekrar','1-3-7-14-30 gün takvimi','rep','#0b7285'],
 ['flashcard','Kartlık','Klasörler ve kart setleri','note','#7048e8'],
 ['analiz','Performans','Deneme netleri','chart','#0e8f86'],
 ['bahce','Odak Bahçesi','Çalıştıkça büyüyen bahçen','star','#2b8a3e'],
 ['notlar','Notlar','Not, özet, formül kartı','note','#8a6a3d'],
 ['isi','Isı Haritası','Son 17 hafta','grid','#3b5bdb'],
 ['rozet','Rozetler','Başarıların','star','#9c36b5'],
 ['sp','SP Mağazası','Puan, görev, mağaza','star','#b7791f'],
 ['envanter','Envanter','Çerçeve, tema, rozet','grid','#3b5bdb'],
 ['siralama','Sıralama','Günlük liderlik tablosu','chart','#d6336c'],
 ['odalar','Çalışma Odaları','Birlikte çalış','users','#14935f'],
 ['arkadas','Arkadaşlar','Süreleri karşılaştır','users','#d6336c'],
 ['mesajlar','Mesajlar','Sohbet ve gruplar','msg','#3b5bdb'],
 ['akis','Akış','Öğrenci gönderileri','grid','#0b7285'],
 ['profil','Profil','Profilin ve vitrinin','user','#5a3cf4'],
 ['ayar','Ayarlar','Görünüm, sınav tarihi, gizlilik','set','#67637f']];
const click=s=>{const e=document.querySelector(s);if(e)e.click()};
const ACTS=[
 ['Kronometreyi başlat / bitir','Sayaç','timer','#14935f',()=>{go('calisma');setTimeout(()=>click('#tgo'),120)},'calisma sayac kronometre baslat durdur'],
 ['Süre ekle','Elle çalışma kaydı','timer','#14935f',()=>{go('calisma');setTimeout(()=>click('#addlink'),120)},'ekle sure kayit'],
 ['Deneme ekle','Performans','chart','#0e8f86',()=>{go('analiz');setTimeout(()=>click('#denadd'),120)},'deneme net ekle'],
 ['Not ekle','Notlar','note','#8a6a3d',()=>{go('notlar');setTimeout(()=>click('#ntadd'),120)},'not yaz ekle'],
 ['Kartlarla çalış','Kartlık','note','#7048e8',()=>go('flashcard'),'kartlık kart flashcard ezber set pekistir'],
 ['Ortam seslerini aç','Yağmur, deniz, şömine, orman…','timer','#4dabf7',()=>{if(window.amb)amb.open()},'ses muzik yagmur deniz somine orman doga kafe odak gurultu ambiyans ortam']];
const fold=s=>s.toLocaleLowerCase('tr').replace(/[ıİ]/g,'i').replace(/ğ/g,'g').replace(/ü/g,'u').replace(/ş/g,'s').replace(/ö/g,'o').replace(/ç/g,'c');
const score=(q,t)=>{if(!q)return 1;t=fold(t);if(t.startsWith(q))return 3;if(t.includes(' '+q))return 2.5;if(t.includes(q))return 2;let i=0;for(const c of t){if(c===q[i])i++;if(i===q.length)return 1}return 0};
const on=()=>typeof S!=='undefined'&&S&&!document.querySelector('#app.hide');
let el=null,sel=0,items=[],prev=null;
function build(q){
 q=fold(q.trim());
 const pg=PAGES.filter(p=>typeof PG==='undefined'||PG.includes(p[0])).map(p=>({k:'p',s:score(q,p[1]+' '+p[2]+' '+p[0]),t:p[1],d:p[2],i:p[3],c:p[4],run:()=>go(p[0])}));
 const ac=ACTS.map(a=>({k:'a',s:score(q,a[0]+' '+a[5]),t:a[0],d:a[1],i:a[2],c:a[3],run:a[4]}));
 const sort=a=>a.filter(x=>x.s>0).sort((a,b)=>b.s-a.s);
 const P=sort(pg),A=sort(ac);items=q&&A.length&&(!P.length||A[0].s>P[0].s)?[...A,...P]:[...P,...A];
 const L=el.querySelector('.cmdk-ls');L.replaceChildren();sel=Math.min(sel,Math.max(0,items.length-1));
 if(!items.length){L.append(h('div',{class:'cmdk-no',text:'Sonuç yok'}));return}
 let last='';items.forEach((x,n)=>{if(x.k!==last){last=x.k;L.append(h('div',{class:'cmdk-h',text:x.k==='p'?'Sayfalar':'Hızlı işlemler'}))}
  const b=h('button',{type:'button',class:'cmdk-it'+(n===sel?' on':''),onclick:()=>pick(n),onmousemove:()=>{if(sel!==n){sel=n;mark()}}},[ib(x.i,x.c),h('span',{},[document.createTextNode(x.t),h('small',{text:x.d})]),h('em',{text:x.k==='p'?'Git':'Çalıştır'})]);
  L.append(b)})}
function mark(){el.querySelectorAll('.cmdk-it').forEach((b,n)=>b.classList.toggle('on',n===sel));const b=el.querySelectorAll('.cmdk-it')[sel];if(b)b.scrollIntoView({block:'nearest'})}
function pick(n){const x=items[n];if(!x)return;close();x.run()}
function open(){
 if(el||!on())return;prev=document.activeElement;sel=0;
 const inp=h('input',{type:'text',placeholder:'Sayfa ya da işlem ara…','aria-label':'Komut ara',autocomplete:'off',spellcheck:'false'});
 const s=h('span');s.innerHTML=svg('search');
 el=h('div',{class:'cmdk',role:'dialog','aria-modal':'true','aria-label':'Komut paleti',onclick:e=>{if(e.target===el)close()}},
  h('div',{class:'cmdk-box'},[h('div',{class:'cmdk-in'},[s.firstChild,inp,h('kbd',{text:'Esc'})]),h('div',{class:'cmdk-ls'})]));
 inp.addEventListener('input',()=>{sel=0;build(inp.value)});
 inp.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();sel=(sel+1)%Math.max(1,items.length);mark()}
  else if(e.key==='ArrowUp'){e.preventDefault();sel=(sel-1+items.length)%Math.max(1,items.length);mark()}
  else if(e.key==='Enter'){e.preventDefault();pick(sel)}
  else if(e.key==='Escape'){e.preventDefault();close()}});
 document.body.append(el);build('');requestAnimationFrame(()=>{el.classList.add('on');inp.focus()});
 addEventListener('hashchange',close,{once:true});
}
function close(){if(!el)return;const e=el;el=null;e.classList.remove('on');setTimeout(()=>e.remove(),200);if(prev&&prev.focus)try{prev.focus({preventScroll:true})}catch(x){}}
window.cmdkOpen=open;

/* Eski #hedef bağlantıları artık birleşik Hedef ve Plan sayfasına gider (Hedef sayfası boş kalıyordu) */
addEventListener('hashchange',()=>{if(location.hash==='#hedef')go('plan')});
/* Kısayollar: Ctrl/⌘+K ve "/" palet; yazı alanında değilken */
const typing=t=>t&&(t.isContentEditable||/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
addEventListener('keydown',e=>{
 if((e.ctrlKey||e.metaKey)&&!e.altKey&&(e.key==='k'||e.key==='K')){if(!on())return;e.preventDefault();el?close():open();return}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!typing(e.target)&&!el&&on()&&location.hash!=='#sohbet'&&location.hash!=='#oda'){e.preventDefault();open()}
});

/* Yan menüde arama düğmesi (bilgisayar) + ana sayfa başlığında arama ikonu (telefon) */
const nav=document.querySelector('#app .nav'),brand=nav&&nav.querySelector('.brand');
if(brand){const mac=/Mac|iPhone|iPad/.test(navigator.platform||'');const b=h('button',{type:'button',class:'cmdk-btn','aria-label':'Ara',onclick:open},[h('i'),document.createTextNode('Ara'),h('kbd',{text:mac?'⌘K':'Ctrl K'})]);b.querySelector('i').innerHTML=svg('search');brand.after(b)}
const hnb=document.querySelector('#p-home .nb');
if(hnb){const b=h('button',{type:'button',class:'cmdk-nb','aria-label':'Ara',onclick:open});b.innerHTML=svg('search');hnb.append(b)}

/* Saate göre selamlama (Günaydın / İyi günler / İyi akşamlar) */
const lt=document.querySelector('#p-home .lt');
if(lt){
 const upd=()=>{const hr=new Date().getHours(),g=hr<5?'İyi geceler':hr<12?'Günaydın':hr<18?'İyi günler':hr<22?'İyi akşamlar':'İyi geceler';
  const t=lt.firstChild;if(t&&t.nodeType===3)t.textContent=g+', '};
 upd();setInterval(upd,60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)upd()});
}
/* ---------- "Bugün" kartı, bilgisayar: bugünkü süre, günlük hedef, son 7 gün (manzarayı ve ağaçları kis.js çizer) ---------- */
if(lt&&window.KIS){
 const val=h('div',{class:'kv-n td-v'}),sub=h('div',{class:'kv-c td-s'}),bars=h('div',{class:'td-bars',role:'img'});
 const pr=h('span',{class:'td-pr'}),pb=h('b'),ps=h('small');
 const pg=h('button',{type:'button',class:'kv-chip td-pg',onclick:e=>{e.stopPropagation();go('konu')}},[pr,pb,ps]);
 const card=h('section',{class:'td kv pr',tabindex:'0','aria-label':'Bugün'},[h('div',{class:'kv-t',text:'Bugün'}),pg,val,sub,bars]);
 const open=()=>go('calisma');   /* sayaç ekranına götürür; ders orada seçilip başlatılır */
 card.addEventListener('click',e=>{if(!e.target.closest('.td-pg'))open()});
 card.addEventListener('keydown',e=>{if(e.target===card&&(e.key==='Enter'||e.key===' ')){e.preventDefault();open()}});
 let peek=-1;
 for(let i=0;i<7;i++){const c=h('i',{class:i===6?'now':''});c.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){peek=i;paint()}});c.addEventListener('pointerleave',()=>{if(peek===i){peek=-1;paint()}});bars.append(c)}
 lt.after(card);
 const parts=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?[x,'sa',r,'dk']:[x,'saat']):[r,'dk']},ft=m=>parts(m).join(' ');
 const tx=(e,t)=>{if(e.textContent!==t)e.textContent=t},at=(e,k,v)=>{if(e.getAttribute(k)!==v)e.setAttribute(k,v)};
 const DN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'],DK=['Pz','Pt','Sa','Ça','Pe','Cu','Ct'],DL=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];let shown='',wkey='';
 function paint(){
  if(!S)return;const t=today(),live=window.runLiveMin?runLiveMin():0,m=(S.days[t]||0)+live,goal=Math.round((S.dg||4)*60);
  const big=ft(m);if(shown!==big){shown=big;const P=parts(m);val.replaceChildren(...P.map((v,i)=>h(i%2?'small':'b',{text:String(v)})));
   val.style.setProperty('--em',(P.filter(v=>v>=0).join('').length*.58+(P[2]!=null?1.5:P[1]==='dk'?.68:1.07)).toFixed(2))}   /* yazının genişliği (harf boyuna oranla): kis.css uzun süreyi buna göre küçültür */
  const ds=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);ds.push(d)}
  const vs=ds.map((d,i)=>Math.round((S.days[d.toLocaleDateString('sv')]||0)+(i===6?live:0))),day=i=>DL[ds[i].getDay()];
  /* [yalnızca geniş ekranda görünen kısım, asıl metin] */
  const [w,c]=peek>=0?['',vs[peek]?day(peek)+(peek===6?', bugün ':' günü ')+ft(vs[peek]):day(peek)+' günü çalışma yok']:m>=goal?[ft(goal).replace(/ saat$/,' saatlik').replace(/ dk$/,' dakikalık')+' ','hedef tamam']:m>=1?['Hedefe ',ft(goal-m)+' kaldı']:['','Hedefin '+ft(goal)];
  if(sub.dataset.t!==w+c){sub.dataset.t=w+c;sub.replaceChildren(...(w?[h('span',{class:'kv-w',text:w})]:[]),c)}
  try{const L=visible();let tot=0,dn=0;L.forEach(s=>s.t.forEach((_,i)=>{tot++;if(S.st[s.id+'.'+i]==2)dn++}));
   const ov=L.length?Math.round(L.reduce((a,s)=>a+pct(s)*s.t.length,0)/Math.max(tot,1)):0,left=tot-dn?(tot-dn)+' konu kaldı':'konular bitti';
   pr.style.setProperty('--kp',ov);tx(pb,'%'+ov);tx(ps,left);at(pg,'aria-label','Konu ilerlemesi yüzde '+ov+', '+left)}catch(e){}
  const k=goal+'|'+t+'|'+vs.join();if(k!==wkey){wkey=k;[...bars.children].forEach((c,i)=>{const w=ds[i].getDay();c.dataset.d=i===6?'Bugün':DN[w];c.dataset.k=i===6?'Bugün':DK[w]});at(bars,'aria-label','Son 7 gün: '+vs.map((v,i)=>day(i)+' '+ft(v)).join(', '));at(card,'aria-label','Bugün '+big+'. Sayacı aç');
   window.tdWeek={goal,v:vs};dispatchEvent(new Event('tdweek'))}
 }
 const vis=()=>S&&!document.hidden&&!document.querySelector('#p-home').classList.contains('hide');
 setInterval(()=>{if(vis())paint()},1000);
 addEventListener('hashchange',()=>setTimeout(()=>{if(vis())paint()},40));   /* yalnızca Ana sayfaya gelince (başka sayfa geçişlerinin hemen ardından gizli kartı yeniden yazmasın) */
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tgo,#tpz'))setTimeout(()=>{if(S)paint()},30)});
 const wait=setInterval(()=>{if(S){clearInterval(wait);paint()}},150);
}
/* ---------- "Bugün" kartı, telefon ve tablet: bugünkü süre, hedef halkası, son 7 gün, tek dokunuşla başlat ---------- */
if(lt&&!window.KIS){
 const ring=h('div',{class:'td-ring'},h('b')),bars=h('div',{class:'td-bars','aria-hidden':'true'});
 const val=h('div',{class:'td-v'}),sub=h('div',{class:'td-s'}),btn=h('button',{type:'button',class:'td-go'}),str=h('div',{class:'td-str'});
 /* telefonda kart ikiye bölünür: solda genel ilerleme, sağda bugün + son 7 gün (bilgisayarda bu parça gizli, kart aynen kalır) */
 const pgR=h('div',{class:'td-pr'},h('b')),pgS=h('small');
 const pg=h('button',{type:'button',class:'td-pg','aria-label':'Genel ilerleme',onclick:e=>{e.stopPropagation();go('konu')}},[pgR,h('span',{},[h('em',{text:'İlerleme'}),pgS])]);
 const card=h('section',{class:'td','aria-label':'Bugün'},[pg,
  h('div',{class:'td-top'},[h('div',{},[h('div',{class:'td-ey',text:'Bugün'}),val,sub]),ring]),
  bars,h('div',{class:'td-bot'},[btn,str])]);
 card.addEventListener('click',e=>{if(!e.target.closest('.td-go,.td-pg'))go('calisma')});
 for(let i=0;i<7;i++)bars.append(h('i',{},h('span')));
 lt.after(card);
 btn.onclick=()=>go('calisma');   /* sayaç ekranına götürür; ders orada seçilip başlatılır */
 const play='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.86l11-6.5a1 1 0 000-1.72l-11-6.5A1 1 0 008 5.5z"/></svg>';
 const ft=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' saat'):r+' dk'};
 const DN=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];let lastKey='';
 function paint(){
  if(!S)return;const t=today(),live=window.runLiveMin?runLiveMin():0;
  const m=(S.days[t]||0)+live,goal=Math.round((S.dg||4)*60),p=Math.min(100,Math.round(m/goal*100));
  val.textContent=ft(m);
  sub.textContent=m>=goal?'Günlük hedef tamam ✓ ('+ft(goal)+')':'Hedef '+ft(goal)+' · '+ft(goal-m)+' kaldı';
  ring.style.setProperty('--kp',p);ring.firstChild.textContent='%'+p;
  const run=!!S.run,key=run+'|'+(S.pa?1:0)+'|'+(run?S.rs:'');
  if(run){const sec=Math.floor(((S.pa||Date.now())-S.run)/1000),hh=Math.floor(sec/3600),mm=String(Math.floor(sec/60)%60).padStart(2,'0'),ss=String(sec%60).padStart(2,'0');
   if(key!==lastKey)btn.innerHTML='<i class="td-dot"></i><span></span>';btn.lastChild.textContent=(hh?hh+':':'')+mm+':'+ss+(S.pa?' · duraklatıldı':' · çalışıyorsun');btn.classList.add('on')}
  else if(key!==lastKey){btn.innerHTML=play+'<span>Çalışmaya başla</span>';btn.classList.remove('on')}
  lastKey=key;
  const st=streak(),sk=String(st);if(str.dataset.k!==sk){str.dataset.k=sk;str.innerHTML='<svg class="flm" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.6 2.2c.4 3-1.4 4.6-2.9 6.2C8.2 10 7 11.6 7 14.2A5 5 0 0012 19.5a5 5 0 005-5.1c0-1.9-.8-3.3-1.7-4.4-.2 1.3-.9 2.2-1.9 2.6.6-3.6-.2-7.4-.8-10.4z"/></svg><span></span>';str.lastChild.textContent=st?st+' gün seri':'Seri başlat'}
  try{const vs_=visible();let tot=0,dn=0;vs_.forEach(s=>s.t.forEach((_,i)=>{tot++;if(S.st[s.id+'.'+i]==2)dn++}));
   const ov=vs_.length?Math.round(vs_.reduce((a,s)=>a+pct(s)*s.t.length,0)/Math.max(tot,1)):0;
   pgR.style.setProperty('--kp',ov);pgR.firstChild.textContent='%'+ov;pgS.textContent=(tot-dn)+' konu kaldı'}catch(e){}
  const ds=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);ds.push(d)}
  const vs=ds.map((d,i)=>(S.days[d.toLocaleDateString('sv')]||0)+(i===6?live:0)),mx=Math.max(goal,...vs,1);
  [...bars.children].forEach((b,i)=>{b.firstChild.style.height=Math.max(6,Math.round(vs[i]/mx*100))+'%';b.dataset.d=DN[ds[i].getDay()];b.classList.toggle('now',i===6);b.title=DN[ds[i].getDay()]+': '+ft(vs[i])});
 }
 const vis=()=>S&&!document.hidden&&!document.querySelector('#p-home').classList.contains('hide');
 setInterval(()=>{if(vis())paint()},1000);
 addEventListener('hashchange',()=>setTimeout(()=>{if(vis())paint()},40));   /* yalnızca Ana sayfaya gelince (başka sayfa geçişlerinin hemen ardından gizli kartı yeniden yazmasın) */
 document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tgo,#tpz'))setTimeout(()=>{if(S)paint()},30)});
 const wait=setInterval(()=>{if(S){clearInterval(wait);paint()}},150);
}

/* ---------- Sayaç ekranı: ders seçici (asıl değer yine gizli #tsub'da; oda ve yüzen pencere onu okur) ---------- */
(()=>{
 const ts=document.querySelector('#tsub');if(!ts)return;
 const oldRow=ts.closest('.row');if(oldRow)oldRow.classList.add('hide');
 const clockCard=document.querySelector('#clock').closest('.card');
 const cur_=h('div',{class:'dsel-cur'},[h('i',{class:'dsel-dot'}),h('div',{},[h('small',{text:'Ne çalışıyorsun?'}),h('b')]),h('em')]);
 const tabs=h('div',{class:'dsel-tabs',role:'tablist'}),grid=h('div',{class:'dsel-grid',role:'listbox','aria-label':'Ders seç'});
 const box=h('section',{class:'card dsel-box mt','aria-label':'Ders seçimi'},[cur_,tabs,grid]);
 clockCard.after(box);
 const OTHER='Diğer';let tab=null,lastKey='',lastTabKey='';
 const ft=m=>{const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' sa'):r+' dk'};
 const groupOf=v=>{if(v===''||v==='tekrar'||v.startsWith('x:'))return OTHER;const x=SUBJ.find(q=>q.id===v);return x?x.g:OTHER};
 const short=n=>{const w=n.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9 -]/g,'').split(/[\s-]+/).filter(Boolean);return w.length>1&&/^\d$/.test(w[1])?w[0].slice(0,2)+w[1]:w[0].slice(0,2)};
 function items(){const all=[...ts.options].map(o=>{const s=SUBJ.find(q=>q.id===o.value),extra=o.value.startsWith('x:');return{v:o.value,n:s?s.n:(extra?o.text.replace(/^Diğer · /,''):o.text),g:groupOf(o.value),c:o.value===''?'#8e8e93':({'x:paragraf':'#e879a5','x:kitap':'#36b98a','x:soru':'#579bea','x:deneme':'#ed9b45','x:diger':'#a78bfa'}[o.value]||col(o.value)),ab:o.value===''?'✦':o.value==='tekrar'?'↻':short(s?s.n:(extra?o.text.replace(/^Diğer · /,''):o.text))}});return all}
 function select(v){if(ts.disabled||ts.value===v)return;ts.value=v;ts.dispatchEvent(new Event('change',{bubbles:true}));paint(true)}
 function paint(anim){
  if(!S)return;const its=items(),v=ts.value,me=its.find(x=>x.v===v)||its[0];if(!me)return;
  const groups=[...new Set(its.map(x=>x.g))];if(!tab||!groups.includes(tab))tab=me.g;
  const run=!!S.run,ds=(S.ds&&S.ds[today()])||{};
  /* üst satır: seçili ders */
  box.style.setProperty('--sc',me.c);box.classList.toggle('run',run);box.classList.toggle('lock',ts.disabled);
  const b=cur_.querySelector('b'),label=(me.g===OTHER?'':me.g+' · ')+me.n;
  if(b.textContent!==label){b.textContent=label;if(anim)studoraMotion.reveal(b)}
  {const em=cur_.querySelector('em');em.textContent=run?'Ders değiştir':(ds[v]?'Bugün '+ft(ds[v]):'');em.classList.toggle('sw',run)}
  /* sekmeler */
  const tk=groups.join('|')+'#'+tab;
  if(tk!==lastTabKey){
    const labels=groups.join('|');
    if(tabs.dataset.groups!==labels){
      tabs.dataset.groups=labels;
      tabs.replaceChildren(...groups.map(g=>h('button',{type:'button',role:'tab',text:g,
        onclick:()=>{if(tab!==g){tab=g;paint(true)}}})),h('i',{class:'dsel-th'}));
    }
    tabs.querySelectorAll('button').forEach((b,i)=>{
      const on=groups[i]===tab;
      b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));
    });
    requestAnimationFrame(()=>{
      const on=tabs.querySelector('.on'),th=tabs.querySelector('.dsel-th');
      if(on&&th&&on.offsetWidth){th.style.width=on.offsetWidth+'px';th.style.transform='translateX('+on.offsetLeft+'px)'}
    });
  }
  /* karolar */
  const list=its.filter(x=>x.g===tab),key=tab+'|'+v+'|'+run+'|'+ts.disabled+'|'+list.map(x=>x.v+':'+(ds[x.v]||0)).join(',');
  if(key===lastKey)return;const newTab=tk!==lastTabKey;lastKey=key;lastTabKey=tk;
  grid.replaceChildren(...list.map((x,i)=>{
   const on=x.v===v,m=ds[x.v]||0;
   const t=h('button',{type:'button',role:'option','aria-selected':String(on),class:'dsel-t'+(on?' on':''),style:'--c:'+x.c+';--i:'+i,onclick:e=>{ripple(t,e);select(x.v)}},
    [h('span',{class:'dsel-ab',text:x.ab}),h('span',{class:'dsel-n',text:x.n}),h('small',{text:m?ft(m):'bugün —'}),h('i',{class:'dsel-ck'})]);
   if(ts.disabled&&!on)t.disabled=true;return t}));
  if(newTab&&anim)studoraMotion.reveal(grid);
 }
 function ripple(t,e){if(RM)return;const r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,o=h('span',{class:'dsel-rp'});
  o.style.cssText='width:'+d+'px;height:'+d+'px;left:'+((e.clientX||r.left+r.width/2)-r.left-d/2)+'px;top:'+((e.clientY||r.top+r.height/2)-r.top-d/2)+'px';t.append(o);setTimeout(()=>o.remove(),600)}
 new MutationObserver(()=>paint(false)).observe(ts,{childList:true,attributes:true,attributeFilter:['disabled']});
 ts.addEventListener('change',()=>paint(true));
 const vis=()=>S&&!document.hidden&&!document.querySelector('#p-calisma').classList.contains('hide');
 setInterval(()=>{if(vis())paint(false)},1000);
 addEventListener('hashchange',()=>{if(location.hash==='#calisma')setTimeout(()=>{if(S){lastKey='';lastTabKey='';tab=null;paint(true)}},30)});
 const w=setInterval(()=>{if(S&&ts.options.length){clearInterval(w);paint(false)}},200);
})();

/* ---------- YKS sayacı: "hazırlık yolculuğu" çubuğu (hesap açılışından sınav gününe) ---------- */
(()=>{const cdEl=document.querySelector('#p-sayac .cd');if(!cdEl)return;
 const tr=h('div',{class:'cd-trip'},[h('div',{class:'ln'},[h('i'),h('b')]),h('div',{class:'tx'},[h('span'),h('span')])]);cdEl.append(tr);
 const up=()=>{if(!S||!S.goal){tr.hidden=true;return}tr.hidden=false;const c0=S.created||(S.log||[]).reduce((m,e)=>e.d&&e.d<m?e.d:m,today()),a=new Date(c0+'T00:00').getTime(),b=examAt().getTime(),n=Date.now();
  const p=Math.max(0,Math.min(1,(n-a)/Math.max(1,b-a)));tr.querySelector('i').style.width=(p*100)+'%';tr.querySelector('b').style.left=(p*100)+'%';
  tr.querySelector('.tx').firstChild.textContent='Yolun %'+Math.round(p*100)+"'i geride";tr.querySelector('.tx').lastChild.textContent=Math.max(0,Math.ceil((b-n)/864e5))+' gün kaldı'};
 addEventListener('hashchange',()=>{if(location.hash==='#sayac')up()});const w=setInterval(()=>{if(S){clearInterval(w);up()}},300);setInterval(()=>{if(location.hash==='#sayac')up()},60000)})();

/* ---------- Ana ekran bölümleri: kaydırmalı kategoriler ----------
   Satırlar tek listede kalır (sürükle-bırak düzenleme bozulmasın diye); her kategori ızgarada kendi "sayfasına" (iki sütun) yerleşir.
   Telefonda sayfalar arasında parmakla kayılır, üstteki sekmelerin göstergesi kaydırmayı canlı izler. Bilgisayarda üç kategori yan yana durur. */
(()=>{const grp=document.querySelector('#p-home .grp.ic:not(#resume)');if(!grp)return;
 const CI={d:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5A2.5 2.5 0 014 20.5zM9 7.5h7M9 11h5"/></svg>',
  s:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.6-3.6 3.1-5.6 6.2-5.6s5.6 2 6.2 5.6"/><circle cx="17.2" cy="9.2" r="2.6"/><path d="M16.6 14.5c2.6.2 4.3 2 4.7 4.8"/></svg>',
  k:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4.5 21c.8-4 3.9-6.3 7.5-6.3s6.7 2.3 7.5 6.3"/><path d="M17.5 3.2l.7 1.5 1.6.2-1.2 1.1.3 1.6-1.4-.8-1.4.8.3-1.6-1.2-1.1 1.6-.2z" fill="currentColor" stroke="none"/></svg>'};
 const CATS=[['d','Ders'],['s','Sosyal'],['k','Kişisel']];
 /* ısı haritası çalışma verisi olduğu için "Ders" grubunda */
 const MAP={bahce:2,konu:0,flashcard:0,soru:0,calisma:0,sayac:0,plan:0,tekrar:0,notlar:0,analiz:0,isi:0,odalar:1,arkadas:1,siralama:1,mesajlar:1,akis:1,sp:2,envanter:2,rozet:2,profil:2};
 const ind=h('i',{class:'hc-ind'});
 const tabs=h('div',{class:'hc-tabs',role:'tablist'},[ind,...CATS.map(([e,t],i)=>{const ic=h('span',{class:'hc-ic'});ic.innerHTML=CI[e];return h('button',{type:'button',role:'tab','data-c':i,onclick:()=>go_(i)},[ic,h('b',{text:t}),h('small')])})]);
 const dots=h('div',{class:'hc-dots','aria-hidden':'true'},CATS.map(()=>h('i')));
 grp.classList.add('hcat');grp.before(tabs);grp.after(dots);
 /* sade düzen: sekmeler yok, tüm bölümler satırda 3 kart olarak tek ızgarada */
 const FLAT3=true;if(FLAT3){grp.classList.add('flat','g3');tabs.hidden=dots.hidden=true;
  grp.prepend(h('div',{class:'hc-sec',style:'order:0',text:'Çalışma'}),h('div',{class:'hc-sec',style:'order:2',text:'Sosyal'}))}
 const keyOf=r=>r.dataset.g||(/Çalışma Odası/.test(r.textContent)?'odalar':'');
 const wide=()=>false,dk=()=>document.documentElement.dataset.dv==='p'&&innerWidth>=700,PC=()=>dk()?3:2;
 const paint=()=>{
   // Normal görünümde sütunları ve sekme konumunu anasayfa.js yönetir.
   if(grp.classList.contains('ap-paged'))return;
   const rows=[...grp.querySelectorAll(':scope>.row')],k=[0,0,0];
   rows.forEach(r=>{const c=MAP[keyOf(r)],ci=c==null?2:c,vis=!r.classList.contains('hm-off');r.style.gridColumn=String(ci*PC()+1+(k[ci]%PC()));r.style.order=FLAT3?(ci===0?'1':'3'):'';r.classList.toggle('hc-snap',k[ci]%PC()===0);if(vis)k[ci]++;else k[ci]+=0});
   tabs.querySelectorAll('button').forEach((b,i)=>{b.querySelector('small').textContent=k[i]||''});sync()};
 let cur=0,raf=0;
 const pageW=()=>grp.clientWidth+10;   /* sayfa = iki sütun + sayfalar arası boşluk */
 function go_(i){cur=i;if(wide())return mark(i);grp.scrollTo({left:i*pageW(),behavior:RM?'auto':'smooth'});mark(i)}
 function mark(i){tabs.querySelectorAll('button').forEach((b,n)=>{b.classList.toggle('on',n===i);b.setAttribute('aria-selected',String(n===i))});[...dots.children].forEach((d,n)=>d.classList.toggle('on',n===i))}
 function sync(){if(wide()||grp.classList.contains('flat')){ind.style.opacity=0;return}ind.style.opacity=1;
   const bs=tabs.querySelectorAll('button'),f=Math.max(0,Math.min(CATS.length-1,grp.scrollLeft/Math.max(1,pageW()))),a=Math.floor(f),b2=Math.min(CATS.length-1,a+1),t=f-a;
   const A=bs[a],B=bs[b2],x=A.offsetLeft+(B.offsetLeft-A.offsetLeft)*t,w=A.offsetWidth+(B.offsetWidth-A.offsetWidth)*t;
   ind.style.transform='translateX('+x+'px)';ind.style.width=w+'px';const n=Math.round(f);if(n!==cur){cur=n;mark(n)}}
 grp.addEventListener('scroll',()=>{if(!raf)raf=requestAnimationFrame(()=>{raf=0;sync()})},{passive:true});
 addEventListener('resize',()=>{if(grp.classList.contains('ap-paged'))return;paint();if(!wide())grp.scrollLeft=cur*pageW()});
 new MutationObserver(paint).observe(grp,{childList:true,attributes:true,subtree:false,attributeFilter:['class']});
 const inn=document.querySelector('#p-home .in');
 new MutationObserver(()=>{if(FLAT3)return;const f=inn.classList.contains('hm-editing');grp.classList.toggle('flat',f);tabs.hidden=dots.hidden=f;if(!f){paint();grp.scrollLeft=cur*pageW()}}).observe(inn,{attributes:true,attributeFilter:['class']});
 addEventListener('hashchange',()=>{if(location.hash===''||location.hash==='#home')requestAnimationFrame(sync)});
 mark(0);const w=setInterval(()=>{if(S){clearInterval(w);paint()}},300);paint();
})();

/* Sayfa girişini route() yönetir. Gösterge hareket tercihi değişince de konumunu korur. */
(()=>{
 const nav=document.querySelector('#app .nav');if(!nav)return;
 const pill=h('i',{class:'nav-pill','aria-hidden':'true'});nav.prepend(pill);nav.classList.add('has-pill');
 let first=true;
 const place=()=>{const b=nav.querySelector('button.on[data-g]');if(!b||!nav.getClientRects().length){pill.style.opacity=0;return}
   const side=getComputedStyle(nav).flexDirection==='column',t=side?b:(b.querySelector('i')||b),nr=nav.getBoundingClientRect(),r=t.getBoundingClientRect();
   pill.classList.toggle('side',side);if(first){pill.style.transition='none'}
   pill.style.width=r.width+'px';pill.style.height=r.height+'px';pill.style.transform='translate('+(r.left-nr.left)+'px,'+(r.top-nr.top)+'px)';pill.style.opacity=1;
   if(first){pill.offsetWidth;pill.style.transition='';first=false}};
 let pending=false;
 const schedule=()=>{if(pending)return;pending=true;requestAnimationFrame(()=>{pending=false;place()})};
 new MutationObserver(records=>{
   if(records.some(r=>r.target!==pill&&(r.type==='childList'||r.target.matches('button[data-g]'))))schedule()
 }).observe(nav,{subtree:true,attributes:true,attributeFilter:['class'],childList:true});
 new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-dv']});
 if(window.ResizeObserver)new ResizeObserver(schedule).observe(nav);
 addEventListener('resize',schedule);
 const w1=setInterval(()=>{if(S){clearInterval(w1);setTimeout(place,300)}},200);
})();
})();

/* ---------- Sınav geri sayımı kartında, sağda karlı günlük seri (Bugün kartındaki seri kaldırıldı) ---------- */
(()=>{const card=document.querySelector('#p-home button.card[data-g="sayac"]');if(!card)return;
 const fl='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/><path d="M9.5 3.5L12 6l2.5-2.5M9.5 20.5L12 18l2.5 2.5M3 10l3.4-.9L5.5 5.7M21 14l-3.4.9.9 3.4M3 14l3.4.9-.9 3.4M21 10l-3.4-.9.9-3.4"/></svg>';
 const b=h(window.KIS?'span':'div',{class:window.KIS?'cd-str kv-chip':'cd-str','aria-label':'Günlük seri'},[h('i',{class:'cd-fl'}),h('b'),h('small',{text:'gün seri'})]);b.firstChild.innerHTML=fl;card.append(b);
 const up=()=>{if(!S)return;let n=0;try{n=streak()}catch(e){}b.children[1].textContent=String(n);b.classList.toggle('zero',!n);b.children[2].textContent=n?'gün seri':'seri başlat'};
 const w=setInterval(()=>{if(S){clearInterval(w);up()}},300);setInterval(up,60000);addEventListener('hashchange',()=>{if(location.hash===''||location.hash==='#home')up()})})();
