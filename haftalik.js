/* Studora: Haftalık program — kare saat ızgarası.
   Üstte günler (Pzt–Paz), solda saatler. Alttaki tepsiden bir dersi istediğin güne ve saate sürükle (ya da derse dokun, sonra kareye dokun).
   Bloğa dokununca süresi (saat), başlangıcı, silme ve bugünse "Sayaçta başlat"; basılı tutup başka kareye taşınır, tepsiye bırakınca silinir.
   Gün içindeki saat aralığı ayarlanır (ör. 08:00–23:00).
   Veri: S.hp = {v:2, a:başlangıç saati, b:bitiş saati, c:[{i, d:gün 0-6, h:saat, n:kaç saat, s:ders ya da "x:…"}]} */
(()=>{
const DS=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'],DN=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'];
const AY=['Oca','Şub','Mar','Nis','May','Haz','Tem','Ağu','Eyl','Eki','Kas','Ara'];
/* ekstralar: [kimlik, ad, kısa ad, renk] */
const EX=[['x:paragraf','Paragraf','Prgf','#f08c00'],['x:mola','Mola','Mola','#12b886'],['x:genel','Genel','Genel','#7048e8'],['x:diger','Diğer','Diğer','#868e96'],
  ['x:soru','Soru çözümü','Soru','#1c7ed6'],['x:deneme','Deneme','Dnm','#e03131'],['x:tekrar','Tekrar','Tkr','#0c8599'],['x:kitap','Kitap okuma','Kitap','#ae3ec9']];
const RMo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const pad=n=>String(n).padStart(2,'0'),hh=x=>pad(x)+':00';
const ft=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' sa'):r+' dk'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const hp=()=>{if(!S.hp||S.hp.v!==2||!Array.isArray(S.hp.c))S.hp={v:2,a:8,b:23,c:[]};return S.hp};
const AB={'Matematik':'Mat','Geometri':'Geo','Türkçe':'Türk','Biyoloji':'Biyo','Coğrafya':'Coğ','Felsefe':'Fels','Din Kültürü':'Din','Edebiyat':'Edb','Tarih':'Tarih','Fizik':'Fizik','Kimya':'Kimya','Paragraf':'Prgf','İngilizce':'İng'};
const short=n=>{if(AB[n])return AB[n];const m=n.match(/^(.*?)[-\s]*(\d)$/);if(m&&AB[m[1]])return AB[m[1]]+m[2];const w=n.trim();return w.length<=5?w:w.slice(0,4)};
const info=s=>{if(String(s).startsWith('x:')){const e=EX.find(x=>x[0]===s)||EX[3];return{n:e[1],k:e[2],c:e[3],x:1}}
  const o=(typeof SUBJ!=='undefined'?SUBJ:[]).find(x=>x.id===s);const n=o?o.n:'Ders';return{n,k:short(n),g:o?o.g:'',c:typeof col==='function'?col(s):'#7048e8'}};
const week=()=>{const dow=(new Date().getDay()+6)%7,mon=addD(today(),-dow);return DS.map((_,i)=>addD(mon,i))};
const dLabel=k=>{const d=new Date(k+'T12:00');return d.getDate()+' '+AY[d.getMonth()]};
const doneOn=(k,s)=>(S.log||[]).filter(e=>e.d===k&&(s==null||e.s===s)).reduce((a,e)=>a+(+e.m||0),0)+(k===today()&&S.run&&(s==null||S.rs===s)?Math.floor(((S.pa||Date.now())-S.run)/60000):0);
const commit=()=>{try{save()}catch(e){}render()};
/* süre: b.n = kapladığı saat karesi (hep tam sayı, yerleşim/çakışma bununla), b.u = gerçek süre dakika (yalnızca tam saat değilse) */
const mn=b=>b.u||b.n*60;
const setU=(b,u)=>{if(u%60===0){b.n=u/60;delete b.u}else{b.n=Math.ceil(u/60);b.u=u}};
const endT=(h0,u)=>{const t=h0*60+u;return pad(Math.floor(t/60))+':'+pad(t%60)};
const hs=m=>{const x=Math.round(m/6)/10;return (m<60?m+' dk':String(x).replace('.',',')+' sa')};
const shortT=m=>m<60?m+' dk':Math.floor(m/60)+':'+pad(m%60);
/* elle işaret: b.m = {'2026-12-15':'y'|'n'} — tarihe bağlı, böylece her hafta temiz başlar */
const mk=(b,k)=>b.m&&b.m[k]||'';
function setMk(b,k,v){if(!b.m)b.m={};if(v)b.m[k]=v;else delete b.m[k];const lim=addD(today(),-70);Object.keys(b.m).forEach(x=>{if(x<lim)delete b.m[x]});if(!Object.keys(b.m).length)delete b.m}
const cycle=v=>v===''?'y':v==='y'?'n':'';
const at=(d,h,skip)=>hp().c.find(b=>b!==skip&&b.d===d&&h>=b.h&&h<b.h+b.n);
const free=(d,h,n,skip)=>{if(h<0||h+n>24)return false;for(let x=h;x<h+n;x++)if(at(d,x,skip))return false;return true};

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk','data-g':'home'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa';
const body=h('div',{class:'hp'});
const page=h('div',{class:'pg hide',id:'p-hafta'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Hedef ve Plan'})]),h('div',{class:'in'},[h('h1',{class:'lt',text:'Hedef ve Plan'}),body])]);
$('#app .nav').before(page);PG.push('hafta');DEEP.push('hafta');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});

let POP=null,SEL=null,TAB=null,justDragged=0,NEW=null,FIRST=true,TMIN=(()=>{try{return localStorage.getItem('hp.tmin')==='1'}catch(e){return false}})();
const DOTS='<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="5" cy="12" r="1.9"/><circle cx="12" cy="12" r="1.9"/><circle cx="19" cy="12" r="1.9"/></svg>';
const CLK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
let grid=null;

function render(){if(!S)return;const P=hp(),W=week(),t=today(),ti=W.indexOf(t);
  /* özet */
  const plan=P.c.filter(b=>b.s!=='x:mola').reduce((a,b)=>a+mn(b),0),soFar=W.map((k,i)=>[k,i]).filter(([k])=>k<=t);
  const planSoFar=soFar.reduce((a,[k,i])=>a+P.c.filter(b=>b.d===i&&b.s!=='x:mola').reduce((x,b)=>x+mn(b),0),0),done=soFar.reduce((a,[k])=>a+doneOn(k),0);
  const pc=planSoFar?Math.min(100,Math.round(done/planSoFar*100)):0;
  const more=h('button',{type:'button',class:'hp-more','aria-label':'Program seçenekleri',onclick:weekMenu});more.innerHTML=DOTS;
  const rng=h('button',{type:'button',class:'hp-rng',onclick:rangeSheet,'aria-label':'Gün içindeki saatleri ayarla'});rng.innerHTML=CLK+'<span>'+hh(P.a)+' – '+hh(P.b)+'</span>';
  const sum=h('section',{class:'hp-sum'},[
    h('div',{class:'hp-sh'},[h('div',{},[h('small',{text:'Bu hafta'}),h('b',{text:plan?ft(plan)+' program':'Program boş'})]),rng,more]),
    h('div',{class:'hp-bar'},h('i',{style:'width:'+pc+'%'})),
    h('div',{class:'hp-st'},[h('span',{text:'Bugüne kadar çalışılan '+ft(done)}),h('span',{text:planSoFar?'%'+pc:''})])]);
  /* ızgara */
  const rows=Math.max(1,P.b-P.a);
  grid=h('div',{class:'hp-g'+(SEL?' pick':'')+(FIRST&&!RMo?' enter':''),style:'--rows:'+rows});
  grid.append(h('div',{class:'hp-cn'}));
  DS.forEach((d,i)=>{const tot=P.c.filter(b=>b.d===i&&b.s!=='x:mola').reduce((a,b)=>a+mn(b),0);
    grid.append(h('button',{type:'button',class:'hp-dh'+(i===ti?' now':'')+(W[i]<t?' past':''),style:'grid-column:'+(i+2),onclick:()=>dayMenu(i),'aria-label':DN[i]+' seçenekleri'},
      [h('b',{text:d}),h('small',{text:i===ti?'Bugün':dLabel(W[i])}),h('em',{text:tot?hs(tot):'·'})]))});
  for(let r=0;r<rows;r++){const H=P.a+r;
    grid.append(h('div',{class:'hp-hl',style:'grid-row:'+(r+2),text:pad(H)}));
    for(let i=0;i<7;i++)grid.append(h('div',{class:'hpc'+(i===ti?' now':''),'data-d':i,'data-h':H,style:'grid-column:'+(i+2)+';grid-row:'+(r+2)+';--k:'+(r+i)}))}
  P.c.forEach(b=>{if(b.h+b.n<=P.a||b.h>=P.b)return;const h0=Math.max(b.h,P.a),h1=Math.min(b.h+b.n,P.b);grid.append(blockEl(b,h0,h1,W))});
  /* şu an çizgisi */
  if(ti>=0){const n=new Date(),x=n.getHours()+n.getMinutes()/60;if(x>=P.a&&x<P.b)grid.append(h('i',{class:'hp-now',style:'grid-column:'+(ti+2)+';grid-row:'+(Math.floor(x-P.a)+2)+';--fv:'+(x%1).toFixed(3)}))}
  const hidden=P.c.filter(b=>b.h+b.n<=P.a||b.h>=P.b).length;
  const wrap=h('section',{class:'hp-gw'},[grid,...(hidden?[h('p',{class:'hp-note',text:hidden+' blok seçili saat aralığının dışında kaldı. Saatleri genişletince görünür.'})]:[])]);
  /* tepsi */
  const vs=(typeof visible==='function'?visible():[]),gs=[...new Set(vs.map(s=>s.g))];const tabs=[...gs,'Ekstra'];if(!TAB||!tabs.includes(TAB))TAB=tabs[0];
  const items=TAB==='Ekstra'?EX.map(e=>e[0]):vs.filter(s=>s.g===TAB).map(s=>s.id);
  const mini=h('button',{type:'button',class:'hp-min','aria-label':TMIN?'Tepsiyi aç':'Tepsiyi küçült',onclick:()=>{TMIN=!TMIN;try{localStorage.setItem('hp.tmin',TMIN?'1':'0')}catch(e){}render()}});
  mini.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const tray=h('section',{class:'hp-tray'+(SEL?' sel':'')+(TMIN?' min':'')},[
    h('div',{class:'hp-tt'},[...tabs.map(g=>h('button',{type:'button',class:g===TAB?'on':'',text:g,onclick:()=>{TAB=g;TMIN=false;render()}})),
      h('span',{class:'hp-hint',text:SEL?info(SEL).n+' seçili · bir kareye dokun':'Sürükle ya da dokun'}),mini]),
    h('div',{class:'hp-ch'},items.map(s=>{const f=info(s);const c=h('button',{type:'button',class:'hp-c'+(SEL===s?' on':''),style:'--c:'+f.c,'data-s':s},[h('i'),h('span',{text:f.n})]);
      c.addEventListener('pointerdown',e=>down(e,{src:'tray',s}));c.addEventListener('click',()=>{if(Date.now()-justDragged<350)return;SEL=SEL===s?null:s;render()});return c}))]);
  const tip=P.c.length?null:h('p',{class:'hp-tip',text:'Programın boş. Alttan bir dersi istediğin gün ve saatin karesine sürükle ya da derse dokunup kareye dokun. Bloğa dokunarak süresini değiştirirsin.'});
  body.replaceChildren(sum,...(tip?[tip]:[]),wrap,tray);
  grid.addEventListener('click',e=>{const c=e.target.closest('.hpc');if(!c||!SEL)return;place(+c.dataset.d,+c.dataset.h,SEL)});
  sizeGrid();FIRST=false}

function blockEl(b,h0,h1,W){const f=info(b.s),k=W[b.d],track=k<=today()&&!f.x;const dn=track?doneOn(k,b.s):0,p=Math.min(100,Math.round(dn/mn(b)*100)),mb=mn(b),part=mb%60!==0&&h1===b.h+b.n,fr=(mb-(b.n-1)*60)/60,
    pst=part?';align-self:start;height:max(26px,calc((var(--cw) + 3px)*'+(h1-h0-1)+' + var(--cw)*'+fr.toFixed(3)+'))':'';
  const m=f.x&&b.s==='x:mola'?'':mk(b,k),el=h('button',{type:'button',class:'hp-k'+(b.i===NEW?' new':'')+(b.i===POP?' mkpop':'')+(m==='y'||(!m&&p>=100)?' ok':'')+(m?' mk-'+m:'')+(h1-h0===1?' one':''),style:'grid-column:'+(b.d+2)+';grid-row:'+(h0-hp().a+2)+' / span '+(h1-h0)+';--c:'+f.c+';--p:'+p+'%'+pst,'data-i':b.i,
    title:f.n+' · '+DN[b.d]+' '+hh(b.h)+'–'+endT(b.h,mb),'aria-label':f.n+', '+DN[b.d]+' '+hh(b.h)+' – '+endT(b.h,mb)},[h('b',{text:f.k}),b.u?h('small',{text:shortT(mb)}):b.n>1?h('small',{text:pad(b.h)+'–'+pad(b.h+b.n)}):'']);
  if(b.s!=='x:mola'){const ck=h('span',{class:'hp-ck',role:'button','aria-label':'Yaptım / yapmadım işareti'});ck.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="rg" cx="12" cy="12" r="10.5"/><path class="ck" d="M7.2 12.6l3.1 3.1 6.5-7"/><path class="cx" d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8"/></svg>';
    const stop=e=>e.stopPropagation();ck.addEventListener('pointerdown',stop);ck.addEventListener('touchstart',stop,{passive:true});
    ck.addEventListener('click',e=>{e.stopPropagation();if(SEL)return;setMk(b,k,cycle(mk(b,k)));POP=b.i;setTimeout(()=>{POP=null},800);try{navigator.vibrate&&navigator.vibrate(8)}catch(_){}commit()});el.append(ck)}
  el.addEventListener('click',e=>{e.stopPropagation();if(Date.now()-justDragged<350)return;if(SEL){toast('Bu saat dolu');return}edit(b)});
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')down(e,{src:'blk',b})});
  el.addEventListener('touchstart',e=>tStart(e,{src:'blk',b}),{passive:true});
  return el}

/* kareler gerçekten kare olsun: satır yüksekliği = sütun genişliği */
function sizeGrid(){if(!grid||!grid.isConnected)return;const w=grid.clientWidth;if(!w)return;const lab=30,gap=3,cw=Math.max(30,Math.floor((w-lab-gap*7)/7));
  grid.style.setProperty('--cw',cw+'px')}
new ResizeObserver(()=>sizeGrid()).observe(body);

function place(d,h,s){if(!free(d,h,1)){toast('Bu saat dolu');return}const b={i:uid(),d,h,n:1,s};hp().c.push(b);NEW=b.i;setTimeout(()=>{NEW=null},800);
  try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}commit()}

/* ---------- sürükle-bırak ---------- */
let D=null,raf=0,G=null,Y=0,T=null;
function down(e,o){if(e.button>0)return;if(e.pointerType==='mouse')e.preventDefault();D={...o,x0:e.clientX,y0:e.clientY,pid:e.pointerId,on:false};
  addEventListener('pointermove',pm,{passive:false});addEventListener('pointerup',pu);addEventListener('pointercancel',pc_)}
function pm(e){if(!D||e.pointerId!==D.pid)return;if(!D.on){if(Math.hypot(e.clientX-D.x0,e.clientY-D.y0)<7)return;start(e.clientX,e.clientY)}e.preventDefault();move(e.clientX,e.clientY)}
function pu(e){if(!D||e.pointerId!==D.pid)return;off();if(D.on)drop(e.clientX,e.clientY);D=null}
function pc_(){off();if(D&&D.on)clean();D=null}
function off(){removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pc_)}
/* dokunmatikte blok: basılı tutunca (0,26 sn) kalkar; hemen kaydırırsan sayfa kayar */
function tStart(e,o){if(e.touches.length!==1)return;const t=e.touches[0],el=e.currentTarget;T={...o,x0:t.clientX,y0:t.clientY,on:false};
  T.tm=setTimeout(()=>{if(!T)return;D=T;T.on=true;start(T.x0,T.y0)},260);
  const fin=()=>{el.removeEventListener('touchmove',tm);el.removeEventListener('touchend',te);el.removeEventListener('touchcancel',tc);T=null};
  const tm=ev=>{if(!T)return;const p=ev.touches[0];if(!T.on){if(Math.hypot(p.clientX-T.x0,p.clientY-T.y0)>8){clearTimeout(T.tm);fin()}return}ev.preventDefault();move(p.clientX,p.clientY)};
  const te=ev=>{if(!T)return;clearTimeout(T.tm);const was=T.on,p=ev.changedTouches[0];fin();if(was){drop(p.clientX,p.clientY);D=null}};
  const tc=()=>{if(!T)return;clearTimeout(T.tm);if(T.on)clean();fin();D=null};
  el.addEventListener('touchmove',tm,{passive:false});el.addEventListener('touchend',te);el.addEventListener('touchcancel',tc)}
function start(x,y){D.on=true;const s=D.src==='blk'?D.b.s:D.s,f=info(s),n=D.src==='blk'?mn(D.b):60;
  G=h('div',{class:'hp-ghost',style:'--c:'+f.c},[h('b',{text:f.n}),h('small',{text:ft(n)})]);document.body.append(G);
  document.documentElement.classList.add('hp-dragging');if(D.src==='blk'){const src=grid.querySelector('.hp-k[data-i="'+D.b.i+'"]');if(src)src.classList.add('lift')}
  try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}move(x,y);loop()}
function target(x,y){if(G)G.style.visibility='hidden';const el=document.elementFromPoint(x,y);if(G)G.style.visibility='';if(!el)return null;
  if(el.closest('.hp-tray'))return D&&D.src==='blk'?{del:true}:null;
  const c=el.closest('.hpc');if(c&&grid.contains(c))return{d:+c.dataset.d,h:+c.dataset.h};
  const k=el.closest('.hp-k');if(k&&grid.contains(k)){const b=hp().c.find(z=>z.i===k.dataset.i);if(!b)return null;
    const r=k.getBoundingClientRect(),cw=parseFloat(getComputedStyle(grid).getPropertyValue('--cw'))||r.width,span=Math.max(1,Math.round((r.height+3)/(cw+3)));
    return{d:b.d,h:Math.max(b.h,hp().a)+Math.min(span-1,Math.max(0,Math.floor((y-r.top)/(r.height/span))))}}
  return null}
function move(x,y){if(!G)return;Y=y;G.style.transform='translate('+(x-36)+'px,'+(y-24)+'px) rotate(-3deg)';const tg=target(x,y);
  grid.querySelectorAll('.hpc.over,.hpc.bad').forEach(c=>c.classList.remove('over','bad'));
  if(tg&&tg.d!=null){const n=D.src==='blk'?D.b.n:1,ok=free(tg.d,tg.h,n,D.src==='blk'?D.b:null);
    for(let q=tg.h;q<tg.h+n;q++){const c=grid.querySelector('.hpc[data-d="'+tg.d+'"][data-h="'+q+'"]');if(c)c.classList.add(ok?'over':'bad')}}
  body.querySelector('.hp-tray').classList.toggle('trash',!!(tg&&tg.del))}
function loop(){cancelAnimationFrame(raf);const step=()=>{if(!G)return;const tr=body.querySelector('.hp-tray').getBoundingClientRect(),top=130,bot=tr.top-24;
  if(Y<top)page.scrollTop-=Math.min(14,(top-Y)/5);else if(Y>bot&&Y<tr.top+4)page.scrollTop+=Math.min(14,(Y-bot)/4);raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
function clean(){cancelAnimationFrame(raf);if(G)G.remove();G=null;document.documentElement.classList.remove('hp-dragging');
  if(grid)grid.querySelectorAll('.over,.bad,.lift').forEach(e=>e.classList.remove('over','bad','lift'));const tr=body.querySelector('.hp-tray');if(tr)tr.classList.remove('trash')}
function drop(x,y){const tg=target(x,y),o=D;clean();justDragged=Date.now();if(!o||!tg)return;const P=hp();
  if(o.src==='tray'){SEL=null;place(tg.d,tg.h,o.s);return}
  const b=o.b;if(tg.del){P.c=P.c.filter(z=>z!==b);toast(info(b.s).n+' programdan çıkarıldı');commit();return}
  if(!free(tg.d,tg.h,b.n,b)){toast('Bu saat dolu');render();return}
  b.d=tg.d;b.h=tg.h;NEW=b.i;setTimeout(()=>{NEW=null},800);commit()}

/* ---------- blok düzenleme ---------- */
function edit(b){const f=info(b.s),W=week(),isToday=W[b.d]===today();let u=mn(b),h0=b.h,sg=1;
  const val=h('div',{class:'hp-ev'}),tm=h('div',{class:'hp-et'}),ok=h('button',{class:'tb b',text:'Kaydet'});
  const span=()=>Math.ceil(u/60),chips=[],sgs=[];
  const paint=()=>{val.textContent=ft(u);tm.textContent=DN[b.d]+' · '+hh(h0)+' – '+endT(h0,u);const bad=!free(b.d,h0,span(),b);ok.disabled=bad;ok.textContent=bad?'Saat dolu':'Kaydet';
    chips.forEach(([c,l])=>{c.textContent=(sg>0?'+':'−')+l});sgs.forEach(([c,v])=>c.classList.toggle('on',v===sg))};
  const adj=x=>{u=Math.max(5,Math.min(480,u+sg*x));if(h0+span()>24)h0=24-span();paint()};
  const row=(lab,dec,inc)=>h('div',{class:'hp-er'},[h('span',{text:lab}),h('button',{type:'button',class:'hp-st1',text:'−',onclick:dec}),h('button',{type:'button',class:'hp-st1',text:'+',onclick:inc})]);
  openSheet(close=>{
    ok.onclick=()=>{if(!free(b.d,h0,span(),b))return;setU(b,u);b.h=h0;close();commit()};
    const dk=W[b.d];let cur=mk(b,dk);
    const mkRow=b.s==='x:mola'?[]:[h('div',{class:'hp-mk'},[['y','✓ Yaptım'],['n','✕ Yapmadım']].map(([v,t])=>h('button',{type:'button',class:'qc'+(cur===v?' on':''),'data-v':v,text:t,onclick:e=>{
      cur=cur===v?'':v;setMk(b,dk,cur);POP=b.i;setTimeout(()=>{POP=null},800);mkRow0.querySelectorAll('button').forEach(x=>x.classList.toggle('on',x.dataset.v===cur));try{save()}catch(_){}}})))];
    const mkRow0=mkRow[0]||document.createElement('div');
    const acts=h('div',{class:'hp-ea'},[
      ...(isToday&&!f.x&&!S.run?[h('button',{type:'button',class:'qc b',text:'▶ Sayaçta başlat',onclick:()=>{close();startTimer(b.s)}})]:[]),
      h('button',{type:'button',class:'qc red',text:'Sil',onclick:()=>{hp().c=hp().c.filter(z=>z!==b);close();commit()}})]);
    const seg=h('div',{class:'hp-er'},[h('span',{text:'Süre'}),...[[1,'Ekle'],[-1,'Çıkar']].map(([v,t])=>{const c=h('button',{type:'button',class:'qc',text:t,onclick:()=>{sg=v;paint()}});sgs.push([c,v]);return c})]);
    const cq=h('div',{class:'hp-cq hp-dq'},[[5,'5 dk'],[10,'10 dk'],[30,'30 dk'],[60,'1 saat'],[120,'2 saat']].map(([x,l])=>{const c=h('button',{type:'button',class:'qc',onclick:()=>adj(x)});chips.push([c,l]);return c}));
    const r=[h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:f.n}),ok]),
      h('div',{class:'hp-ed',style:'--c:'+f.c},[val,tm]),
      seg,cq,
      row('Başlangıç',()=>{h0=Math.max(0,h0-1);paint()},()=>{h0=Math.min(24-span(),h0+1);paint()}),...mkRow,acts];paint();return r})}
function startTimer(sid){go('calisma');setTimeout(()=>{const ts=$('#tsub');if(ts&&[...ts.options].some(o=>o.value===sid)){ts.value=sid;ts.dispatchEvent(new Event('change',{bubbles:true}))}
  if(!S.run){const g=$('#tgo');if(g)g.click()}},420)}

/* ---------- gün içindeki saatler ---------- */
function rangeSheet(){const P=hp();let a=P.a,b=P.b;const va=h('b',{class:'hp-rv'}),vb=h('b',{class:'hp-rv'}),paint=()=>{va.textContent=hh(a);vb.textContent=hh(b)};
  const row=(lab,v,dec,inc)=>h('div',{class:'hp-er'},[h('span',{text:lab}),v,h('button',{type:'button',class:'hp-st1',text:'−',onclick:dec}),h('button',{type:'button',class:'hp-st1',text:'+',onclick:inc})]);
  openSheet(close=>{const r=[h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:'Gün içindeki saatler'}),h('button',{class:'tb b',text:'Kaydet',onclick:()=>{P.a=a;P.b=b;close();commit()}})]),
    h('p',{class:'hp-cdt',text:'Programda görünecek saatleri seç. Gece çalışıyorsan bitişi 24:00 yapabilirsin.'}),
    row('Başlangıç',va,()=>{a=Math.max(0,a-1);paint()},()=>{a=Math.min(b-1,a+1);paint()}),
    row('Bitiş',vb,()=>{b=Math.max(a+1,b-1);paint()},()=>{b=Math.min(24,b+1);paint()}),
    h('div',{class:'hp-cq'},[['Sabah',6,14],['Gündüz',8,20],['Akşam',14,24],['Tüm gün',7,24]].map(([t,x,y])=>h('button',{type:'button',class:'qc',text:t,onclick:()=>{a=x;b=y;paint()}})))];paint();return r})}

/* ---------- gün ve hafta menüleri ---------- */
function dayMenu(i){const P=hp(),L=P.c.filter(b=>b.d===i);
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:DN[i]+(L.length?' · '+L.length+' blok':'')}),
    h('button',{class:'ab',text:'Başka günlere kopyala…',onclick:()=>{c();setTimeout(()=>copyDay(i),260)},...(L.length?{}:{disabled:true})}),
    h('button',{class:'ab red',text:'Günü temizle',onclick:()=>{P.c=P.c.filter(b=>b.d!==i);c();commit()},...(L.length?{}:{disabled:true})})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}
function copyDay(i){const P=hp(),pick=new Set();
  openSheet(close=>{const row=h('div',{class:'hp-cd'},DS.map((d,j)=>j===i?null:h('button',{type:'button',text:d,'data-j':j,onclick:e=>{const b=e.currentTarget;pick.has(j)?pick.delete(j):pick.add(j);b.classList.toggle('on',pick.has(j))}})).filter(Boolean));
    const mark=()=>row.querySelectorAll('button').forEach(b=>b.classList.toggle('on',pick.has(+b.dataset.j)));
    const quick=h('div',{class:'hp-cq'},[h('button',{type:'button',class:'qc',text:'Hafta içi',onclick:()=>{[0,1,2,3,4].forEach(j=>j!==i&&pick.add(j));mark()}}),
      h('button',{type:'button',class:'qc',text:'Tüm günler',onclick:()=>{DS.forEach((_,j)=>j!==i&&pick.add(j));mark()}})]);
    return[h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:DS[i]+' programını kopyala'}),h('button',{class:'tb b',text:'Kopyala',onclick:()=>{
      const src=P.c.filter(b=>b.d===i);pick.forEach(j=>{P.c=P.c.filter(b=>b.d!==j).concat(src.map(b=>({i:uid(),d:j,h:b.h,n:b.n,s:b.s,...(b.u?{u:b.u}:{})})))});close();if(pick.size)toast(pick.size+' güne kopyalandı');commit()}})]),
      h('p',{class:'hp-cdt',text:'Seçtiğin günlerin programı bu günün programıyla değişir.'}),row,quick]})}
function weekMenu(){const P=hp(),W=week(),ti=W.indexOf(today()),tt=ti>=0?Math.round(P.c.filter(b=>b.d===ti&&b.s!=='x:mola').reduce((a,b)=>a+mn(b),0)/6)/10:0;
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:'Haftalık program'}),
    h('button',{class:'ab',text:'Gün içindeki saatleri ayarla',onclick:()=>{c();setTimeout(rangeSheet,260)}}),
    h('button',{class:'ab',text:tt?'Günlük hedefi bugünün programı yap ('+tt+' saat)':'Günlük hedefi bugünün programı yap',...(tt?{}:{disabled:true}),onclick:()=>{S.dg=tt;c();toast('Günlük hedef '+tt+' saat oldu');commit();try{window.render()}catch(e){}}}),
    h('button',{class:'ab red',text:'Haftayı temizle',onclick:()=>{c();setTimeout(()=>ask('Haftanın tüm programı silinsin mi?','Temizle',()=>{P.c=[];commit()}),260)}})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}

/* ---------- "Bugün senin için"e sıradaki program bloğu ---------- */
(window.fyExtra=window.fyExtra||[]).push(()=>{if(!S||!S.hp||S.hp.v!==2)return null;const W=week(),i=W.indexOf(today());if(i<0)return null;
  const H=new Date().getHours(),L=S.hp.c.filter(b=>b.d===i&&b.s!=='x:mola'&&b.h+b.n>H).sort((a,b)=>a.h-b.h);if(!L.length)return null;
  const nx=L[0],f=info(nx.s),now=nx.h<=H;
  return{ic:'target',c:'#1c7ed6',w:7.2,t:now?'Şimdi programında: '+f.n:hh(nx.h)+' · '+f.n,s:L.length>1?'Sonra: '+L.slice(1,3).map(b=>hh(b.h)+' '+info(b.s).n).join(', '):'Bugünün son program bloğu',go:()=>go('hafta')}});

addEventListener('hashchange',()=>{if(location.hash==='#hafta'){SEL=null;FIRST=true;render()}});
/* şu an çizgisi ve "çalışılan" dakikada bir güncellensin */
setInterval(()=>{if(location.hash==='#hafta'&&S&&!D&&!T&&!document.querySelector('.sheet.in'))render()},60000);
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);if(location.hash==='#hafta')render()}},300);
})();
