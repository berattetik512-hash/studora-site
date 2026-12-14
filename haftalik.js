/* Studora: Haftalık plan.
   Boş bir hafta (Pazartesi–Pazar). Alttaki tepsiden dersleri ve ekstraları (Paragraf, Mola, Genel…) sürükleyip günlere bırakırsın,
   bloğa dokunup süresini ayarlarsın. Geçmiş günlerde ve bugün, plan ile sayaçta gerçekten çalışılan süre yan yana görünür.
   Veri: S.hp = {d:[[{i,s,m}], … 7 gün]}  (s: ders kimliği ya da "x:…" ekstra) */
(()=>{
const DS=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'],DN=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
/* ekstralar: [kimlik, ad, renk, varsayılan dk] */
const EX=[['x:paragraf','Paragraf','#f08c00',30],['x:mola','Mola','#12b886',15],['x:genel','Genel','#7048e8',60],['x:diger','Diğer','#868e96',30],
  ['x:soru','Soru çözümü','#1c7ed6',60],['x:deneme','Deneme','#e03131',135],['x:tekrar','Tekrar','#0c8599',30],['x:kitap','Kitap okuma','#ae3ec9',30]];
const RMo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const ft=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' sa'):r+' dk'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const hp=()=>{if(!S.hp||!Array.isArray(S.hp.d)||S.hp.d.length!==7)S.hp={d:[[],[],[],[],[],[],[]]};return S.hp};
const info=s=>{if(String(s).startsWith('x:')){const e=EX.find(x=>x[0]===s)||EX[3];return{n:e[1],c:e[2],d:e[3],x:1}}
  const o=(typeof SUBJ!=='undefined'?SUBJ:[]).find(x=>x.id===s);return{n:o?o.n:'Ders',g:o?o.g:'',c:typeof col==='function'?col(s):'#7048e8',d:60}};
const week=()=>{const dow=(new Date().getDay()+6)%7,mon=addD(today(),-dow);return DS.map((_,i)=>addD(mon,i))};
const dLabel=k=>{const d=new Date(k+'T12:00');return d.getDate()+' '+AY[d.getMonth()]};
const doneOn=(k,s)=>(S.log||[]).filter(e=>e.d===k&&(s==null||e.s===s)).reduce((a,e)=>a+(+e.m||0),0)+(k===today()&&S.run&&(s==null||S.rs===s)?Math.floor(((S.pa||Date.now())-S.run)/60000):0);
const commit=()=>{try{save()}catch(e){}render()};

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk','data-g':'home'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa';
const body=h('div',{class:'hp'});
const page=h('div',{class:'pg hide',id:'p-hafta'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Hedef ve Plan'})]),h('div',{class:'in'},[h('h1',{class:'lt',text:'Hedef ve Plan'}),body])]);
$('#app .nav').before(page);PG.push('hafta');DEEP.push('hafta');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});

let SEL=null,TAB=null,justDragged=0,TMIN=(()=>{try{return localStorage.getItem('hp.tmin')==='1'}catch(e){return false}})();

function render(){if(!S)return;const P=hp(),W=week(),t=today();
  /* özet */
  const plan=P.d.reduce((a,d)=>a+d.reduce((x,b)=>x+b.m,0),0),soFar=W.filter(k=>k<=t);
  const planSoFar=soFar.reduce((a,k,i)=>a+P.d[i].filter(b=>b.s!=='x:mola').reduce((x,b)=>x+b.m,0),0),done=soFar.reduce((a,k)=>a+doneOn(k),0);
  const pc=planSoFar?Math.min(100,Math.round(done/planSoFar*100)):0;
  const more=h('button',{type:'button',class:'hp-more','aria-label':'Plan seçenekleri',onclick:weekMenu});more.innerHTML=DOTS;
  const sum=h('section',{class:'hp-sum'},[
    h('div',{class:'hp-sh'},[h('div',{},[h('small',{text:'Bu hafta'}),h('b',{text:plan?ft(plan)+' plan':'Plan boş'})]),more]),
    h('div',{class:'hp-bar'},h('i',{style:'width:'+pc+'%'})),
    h('div',{class:'hp-st'},[h('span',{text:'Bugüne kadar yapılan '+ft(done)}),h('span',{text:planSoFar?'%'+pc:''})])]);
  /* günler */
  const days=P.d.map((list,i)=>{const k=W[i],now=k===t,past=k<t,tot=list.reduce((a,b)=>a+b.m,0),dn=(now||past)?doneOn(k):0;
    const dm=h('button',{type:'button',class:'hp-dm','aria-label':DN[i]+' seçenekleri',onclick:e=>{e.stopPropagation();dayMenu(i)}});dm.innerHTML=DOTS;
    const bl=h('div',{class:'hp-bl'},list.length?list.map((b,j)=>blockEl(b,i,j,k,now||past)):[h('span',{class:'hp-ph',text:SEL?'Buraya eklemek için dokun':'Buraya bırak'})]);
    return h('section',{class:'hp-day'+(now?' now':'')+(past?' past':'')+(SEL?' pick':''),'data-i':i,onclick:e=>{if(SEL&&!e.target.closest('.hp-b,.hp-dm'))addTo(i,SEL)}},[
      h('div',{class:'hp-dh'},[h('b',{text:DS[i]}),h('small',{text:now?'Bugün':dLabel(k)}),
        h('span',{class:'hp-tot'},[tot?ft(tot):'',(now||past)&&dn?h('em',{text:' · ✓ '+ft(dn)}):'']),dm]),bl])});
  /* tepsi */
  const vs=(typeof visible==='function'?visible():[]),gs=[...new Set(vs.map(s=>s.g))];const tabs=[...gs,'Ekstra'];if(!TAB||!tabs.includes(TAB))TAB=tabs[0];
  const items=TAB==='Ekstra'?EX.map(e=>e[0]):vs.filter(s=>s.g===TAB).map(s=>s.id);
  const mini=h('button',{type:'button',class:'hp-min','aria-label':TMIN?'Tepsiyi aç':'Tepsiyi küçült',onclick:()=>{TMIN=!TMIN;try{localStorage.setItem('hp.tmin',TMIN?'1':'0')}catch(e){}render()}});
  mini.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const tray=h('section',{class:'hp-tray'+(SEL?' sel':'')+(TMIN?' min':'')},[
    h('div',{class:'hp-tt'},[...tabs.map(g=>h('button',{type:'button',class:g===TAB?'on':'',text:g,onclick:()=>{TAB=g;TMIN=false;render()}})),
      h('span',{class:'hp-hint',text:SEL?info(SEL).n+' seçili · bir güne dokun':'Sürükle ya da dokun'}),mini]),
    h('div',{class:'hp-ch'},items.map(s=>{const f=info(s);const c=h('button',{type:'button',class:'hp-c'+(SEL===s?' on':''),style:'--c:'+f.c,'data-s':s},[h('i'),h('span',{text:f.n})]);
      c.addEventListener('pointerdown',e=>down(e,{src:'tray',s}));c.addEventListener('click',()=>{if(Date.now()-justDragged<350)return;SEL=SEL===s?null:s;render()});return c}))]);
  const tip=P.d.some(d=>d.length)?null:h('p',{class:'hp-tip',text:'Haftan boş. Alttaki tepsiden bir dersi bir güne sürükle ya da derse dokunup güne dokun. Bloğa dokunarak süresini değiştirebilirsin.'});
  body.replaceChildren(sum,...(tip?[tip]:[]),h('div',{class:'hp-days'},days),tray)}
const DOTS='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';

function blockEl(b,i,j,k,track){const f=info(b.s),dn=track&&!f.x?doneOn(k,b.s):0,p=b.m?Math.min(100,Math.round(dn/b.m*100)):0;
  const el=h('button',{type:'button',class:'hp-b'+(p>=100?' ok':'')+(b.i===NEW?' new':''),style:'--c:'+f.c+';--p:'+p+'%','data-j':j},[h('b',{text:f.n}),h('small',{text:ft(b.m)+(p>=100?' ✓':'')})]);
  el.addEventListener('click',()=>{if(Date.now()-justDragged<350)return;edit(i,j)});
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')down(e,{src:'blk',s:b.s,di:i,bj:j})});
  el.addEventListener('touchstart',e=>tStart(e,{src:'blk',s:b.s,di:i,bj:j}),{passive:true});
  return el}
let NEW=null;

function addTo(i,s,at){const f=info(s),b={i:uid(),s,m:f.d},L=hp().d[i];if(at==null||at>L.length)L.push(b);else L.splice(at,0,b);NEW=b.i;
  if(!RMo)setTimeout(()=>{NEW=null},700);try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}commit()}

/* ---------- sürükle-bırak ---------- */
let D=null,raf=0;
function down(e,o){if(e.button>0)return;D={...o,x0:e.clientX,y0:e.clientY,pid:e.pointerId,on:false};
  addEventListener('pointermove',pm,{passive:false});addEventListener('pointerup',pu);addEventListener('pointercancel',pc_)}
function pm(e){if(!D||e.pointerId!==D.pid)return;if(!D.on){if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)<7)return;start(e.clientX,e.clientY)}e.preventDefault();move(e.clientX,e.clientY)}
function pu(e){if(!D||e.pointerId!==D.pid)return;off();if(D.on)drop(e.clientX,e.clientY);D=null}
function pc_(){off();if(D&&D.on)clean();D=null}
function off(){removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pc_)}
/* dokunmatikte blok: basılı tutunca (0,26 sn) kalkar; hemen kaydırırsan sayfa kayar */
let T=null;
function tStart(e,o){if(e.touches.length!==1)return;const t=e.touches[0];T={...o,x0:t.clientX,y0:t.clientY,on:false,tm:setTimeout(()=>{if(!T)return;D=T;T.on=true;start(T.x0,T.y0)},260)};
  const el=e.currentTarget;
  const tm=ev=>{if(!T)return;const p=ev.touches[0];if(!T.on){if(Math.hypot(p.clientX-T.x0,p.clientY-T.y0)>8){clearTimeout(T.tm);fin()}return}ev.preventDefault();move(p.clientX,p.clientY)};
  const te=ev=>{if(!T)return;clearTimeout(T.tm);const was=T.on,p=ev.changedTouches[0];fin();if(was){drop(p.clientX,p.clientY);D=null}};
  const fin=()=>{el.removeEventListener('touchmove',tm);el.removeEventListener('touchend',te);el.removeEventListener('touchcancel',tc);if(T&&!T.on)T=null;else T=null};
  const tc=()=>{clearTimeout(T&&T.tm);if(T&&T.on)clean();fin();D=null};
  el.addEventListener('touchmove',tm,{passive:false});el.addEventListener('touchend',te);el.addEventListener('touchcancel',tc)}
let G=null,Y=0;
function start(x,y){D.on=true;const f=info(D.s);
  G=h('div',{class:'hp-ghost',style:'--c:'+f.c},[h('b',{text:f.n}),h('small',{text:D.src==='blk'?ft(hp().d[D.di][D.bj].m):ft(f.d)})]);document.body.append(G);
  document.documentElement.classList.add('hp-dragging');if(D.src==='blk'){const src=body.querySelector('.hp-day[data-i="'+D.di+'"] .hp-b[data-j="'+D.bj+'"]');if(src)src.classList.add('lift')}
  try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}move(x,y);loop()}
function move(x,y){if(!G)return;Y=y;G.style.transform='translate('+(x-40)+'px,'+(y-26)+'px) rotate(-3deg)';const tg=target(x,y);
  body.querySelectorAll('.hp-day.over').forEach(d=>{if(!tg||+d.dataset.i!==tg.di)d.classList.remove('over')});
  if(tg&&tg.di!=null)body.querySelector('.hp-day[data-i="'+tg.di+'"]').classList.add('over');
  body.querySelector('.hp-tray').classList.toggle('trash',!!(tg&&tg.del))}
function loop(){cancelAnimationFrame(raf);const step=()=>{if(!G)return;const r=body.querySelector('.hp-tray').getBoundingClientRect(),top=120,bot=r.top-30;
  if(Y<top)page.scrollTop-=Math.min(16,(top-Y)/5);else if(Y>bot&&Y<r.top+4)page.scrollTop+=Math.min(16,(Y-bot)/4);raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
function target(x,y){const el=document.elementFromPoint(x,y);if(!el)return null;if(el.closest('.hp-tray'))return D&&D.src==='blk'?{del:true}:null;
  const day=el.closest('.hp-day');if(!day||!body.contains(day))return null;const b=el.closest('.hp-b');return{di:+day.dataset.i,at:b?+b.dataset.j:null}}
function clean(){cancelAnimationFrame(raf);if(G)G.remove();G=null;document.documentElement.classList.remove('hp-dragging');body.querySelectorAll('.over,.lift').forEach(e=>e.classList.remove('over','lift'));const tr=body.querySelector('.hp-tray');if(tr)tr.classList.remove('trash')}
function drop(x,y){const tg=target(x,y),o=D;clean();justDragged=Date.now();if(!o||!tg)return;const P=hp();
  if(o.src==='tray'){SEL=null;addTo(tg.di,o.s,tg.at);return}
  const b=P.d[o.di][o.bj];if(!b)return;
  if(tg.del){P.d[o.di].splice(o.bj,1);toast(info(b.s).n+' plandan çıkarıldı');commit();return}
  P.d[o.di].splice(o.bj,1);let at=tg.at;if(tg.di===o.di&&at!=null&&at>o.bj)at--;if(at==null||at>P.d[tg.di].length)P.d[tg.di].push(b);else P.d[tg.di].splice(at,0,b);
  NEW=b.i;setTimeout(()=>{NEW=null},700);commit()}

/* ---------- blok düzenleme ---------- */
function edit(i,j){const P=hp(),b=P.d[i][j];if(!b)return;const f=info(b.s);let m=b.m;
  const W=week(),isToday=W[i]===today();
  const val=h('div',{class:'hp-ev'}),paint=()=>{val.textContent=ft(m);pres.querySelectorAll('button').forEach(x=>x.classList.toggle('on',+x.dataset.m===m))};
  const step=d=>{m=Math.max(5,Math.min(600,m+d));paint()};
  const pres=h('div',{class:'hp-pr'},[15,30,45,60,90,120,180].map(v=>h('button',{type:'button','data-m':v,text:ft(v),onclick:()=>{m=v;paint()}})));
  openSheet(close=>{
    const ok=()=>{b.m=m;close();commit()};
    const acts=h('div',{class:'hp-ea'},[
      ...(isToday&&!f.x&&!S.run?[h('button',{type:'button',class:'qc b',text:'▶ Sayaçta başlat',onclick:()=>{b.m=m;close();try{save()}catch(e){}startTimer(b.s)}})]:[]),
      h('button',{type:'button',class:'qc',text:'Çoğalt',onclick:()=>{b.m=m;P.d[i].splice(j+1,0,{i:uid(),s:b.s,m});close();commit()}}),
      h('button',{type:'button',class:'qc red',text:'Sil',onclick:()=>{P.d[i].splice(j,1);close();commit()}})]);
    const r=[h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:f.n+' · '+DN[i]}),h('button',{class:'tb b',text:'Kaydet',onclick:ok})]),
      h('div',{class:'hp-ed',style:'--c:'+f.c},[h('button',{type:'button',class:'hp-st1','aria-label':'15 dakika azalt',text:'−',onclick:()=>step(-15)}),val,h('button',{type:'button',class:'hp-st1','aria-label':'15 dakika artır',text:'+',onclick:()=>step(15)})]),
      pres,acts];paint();return r})}
function startTimer(sid){go('calisma');setTimeout(()=>{const ts=$('#tsub');if(ts&&[...ts.options].some(o=>o.value===sid)){ts.value=sid;ts.dispatchEvent(new Event('change',{bubbles:true}))}
  if(!S.run){const g=$('#tgo');if(g)g.click()}},420)}

/* ---------- gün ve hafta menüleri ---------- */
function dayMenu(i){const P=hp(),L=P.d[i];
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:DN[i]}),
    h('button',{class:'ab',text:'Başka günlere kopyala…',onclick:()=>{c();setTimeout(()=>copyDay(i),260)},...(L.length?{}:{disabled:true})}),
    h('button',{class:'ab red',text:'Günü temizle',onclick:()=>{P.d[i]=[];c();commit()},...(L.length?{}:{disabled:true})})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}
function copyDay(i){const P=hp(),pick=new Set();
  openSheet(close=>{const row=h('div',{class:'hp-cd'},DS.map((d,j)=>j===i?null:h('button',{type:'button',text:d,onclick:e=>{const b=e.currentTarget;pick.has(j)?pick.delete(j):pick.add(j);b.classList.toggle('on',pick.has(j))}})).filter(Boolean));
    const quick=h('div',{class:'hp-cq'},[h('button',{type:'button',class:'qc',text:'Hafta içi',onclick:()=>{[0,1,2,3,4].forEach(j=>j!==i&&pick.add(j));row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',pick.has(DS.indexOf(b.textContent))))}}),
      h('button',{type:'button',class:'qc',text:'Tüm günler',onclick:()=>{DS.forEach((_,j)=>j!==i&&pick.add(j));row.querySelectorAll('button').forEach(b=>b.classList.add('on'))}})]);
    return[h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:DS[i]+' planını kopyala'}),h('button',{class:'tb b',text:'Kopyala',onclick:()=>{
      pick.forEach(j=>{P.d[j]=P.d[i].map(b=>({i:uid(),s:b.s,m:b.m}))});close();if(pick.size)toast(pick.size+' güne kopyalandı');commit()}})]),
      h('p',{class:'hp-cdt',text:'Seçtiğin günlerin planı bu günün planıyla değişir.'}),row,quick]})}
function weekMenu(){const P=hp(),W=week(),ti=W.indexOf(today()),tt=ti>=0?P.d[ti].filter(b=>b.s!=='x:mola').reduce((a,b)=>a+b.m,0):0;
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:'Haftalık plan'}),
    h('button',{class:'ab',text:tt?'Günlük hedefi bugünün planı yap ('+ft(tt)+')':'Günlük hedefi bugünün planı yap',...(tt?{}:{disabled:true}),onclick:()=>{S.dg=Math.max(.5,Math.round(tt/30)/2);c();toast('Günlük hedef '+ft(S.dg*60)+' oldu');commit();try{window.render()}catch(e){}}}),
    h('button',{class:'ab red',text:'Haftayı temizle',onclick:()=>{c();setTimeout(()=>ask('Haftanın tüm planı silinsin mi?','Temizle',()=>{S.hp={d:[[],[],[],[],[],[],[]]};commit()}),260)}})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}

/* ---------- "Bugün senin için"e bugünün planı ---------- */
(window.fyExtra=window.fyExtra||[]).push(()=>{if(!S||!S.hp)return null;const W=week(),i=W.indexOf(today());if(i<0)return null;
  const L=S.hp.d[i].filter(b=>b.s!=='x:mola');if(!L.length)return null;
  const left=L.filter(b=>info(b.s).x||doneOn(today(),b.s)<b.m);if(!left.length)return null;
  const names=left.slice(0,3).map(b=>info(b.s).n).join(', ');
  return{ic:'target',c:'#1c7ed6',w:7.2,t:'Bugünün planı: '+left.length+' blok kaldı',s:names+(left.length>3?' ve diğerleri':''),go:()=>go('hafta')}});

addEventListener('hashchange',()=>{if(location.hash==='#hafta'){SEL=null;render()}});
/* sayaç çalışırken bugünün "yapılan"ı canlı güncellensin */
setInterval(()=>{if(location.hash==='#hafta'&&S&&S.run&&!D&&!T)render()},30000);
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);if(location.hash==='#hafta')render()}},300);
})();
