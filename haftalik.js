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
const pad=n=>String(n).padStart(2,'0'),hh=x=>endT(x,0);
const ft=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' sa'):r+' dk'};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const hp=()=>{if(!S.hp||S.hp.v!==2||!Array.isArray(S.hp.c))S.hp={v:2,a:8,b:23,c:[]};return S.hp};
const AB={'Matematik':'Mat','Geometri':'Geo','Türkçe':'Türk','Biyoloji':'Biyo','Coğrafya':'Coğ','Felsefe':'Fels','Din Kültürü':'Din','Edebiyat':'Edb','Tarih':'Tarih','Fizik':'Fizik','Kimya':'Kimya','Paragraf':'Prgf','İngilizce':'İng'};
const short=n=>{if(AB[n])return AB[n];const m=n.match(/^(.*?)[-\s]*(\d)$/);if(m&&AB[m[1]])return AB[m[1]]+m[2];const w=n.trim();return w.length<=5?w:w.slice(0,4)};
const info=s=>{if(String(s).startsWith('x:')){const e=EX.find(x=>x[0]===s)||EX[3];return{n:e[1],k:e[2],c:e[3],x:1}}
  const o=(typeof SUBJ!=='undefined'?SUBJ:[]).find(x=>x.id===s);const n=o?o.n:'Ders';return{n,k:short(n),g:o?o.g:'',c:typeof col==='function'?col(s):'#7048e8'}};
/* bloğun görünen adı: Diğer bloklarına verilen ad (isteğe bağlı) */
const DSX=['x:soru','x:tekrar'];
const dsName=b=>{if(!b.ds||!DSX.includes(b.s))return '';const o=(typeof SUBJ!=='undefined'?SUBJ:[]).find(x=>x.id===b.ds);return o?o.n:''};
const binfo=b=>{const f=info(b.s);if(b.s==='x:diger'&&b.nm){const n=String(b.nm);return{...f,n,k:n.length<=5?n:n.slice(0,4)}}const dn=dsName(b);if(dn)return{...f,n:f.n+' · '+dn,dn,dk:short(dn)};return f};
const week=()=>{const dow=(new Date().getDay()+6)%7,mon=addD(today(),-dow);return DS.map((_,i)=>addD(mon,i))};
const dLabel=k=>{const d=new Date(k+'T12:00');return d.getDate()+' '+AY[d.getMonth()]};
const doneOn=(k,s)=>(S.log||[]).filter(e=>e.d===k&&(s==null||e.s===s)).reduce((a,e)=>a+(+e.m||0),0)+(k===today()&&S.run?Math.floor(timerSegments().reduce((sum,x)=>sum+(s==null||x.s===s?x.ms:0),0)/60000):0);
const commit=()=>{try{save()}catch(e){}render()};
/* h kesirli saat olabilir. Çakışmalar tam dakika üzerinden hesaplanır. */
const counts=b=>b.s!=='x:mola'&&(b.s!=='x:diger'||b.count!==false);
let countOther=true,otherName='';
function askOther(next){
  openSheet(close=>{
    const nm=h('input',{type:'text',class:'hp-nm',maxlength:'24',placeholder:'Ad ver (isteğe bağlı) · ör. Okul ödevi','aria-label':'Ad (isteğe bağlı)',autocomplete:'off'});
    const choose=value=>{const n=nm.value.trim().slice(0,24);close();next(value,n)};
    return [h('div',{class:'ag'},[h('div',{class:'at hp-oh'},[h('b',{text:'Diğer'}),nm,h('span',{text:'Planlanan çalışma süresine dahil edilsin mi?'})]),
        h('button',{class:'ab b',text:'Evet, süreye dahil et',onclick:()=>choose(true)}),
        h('button',{class:'ab',text:'Hayır, sadece takvimde göster',onclick:()=>choose(false)})]),
      h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))];
  },'act')
}
const mn=b=>b.u||b.n*60;
const setU=(b,u)=>{if(u%60===0){b.n=u/60;delete b.u}else{b.n=Math.ceil(u/60);b.u=u}};
const endT=(h0,u)=>{const t=Math.round(h0*60)+u;return pad(Math.floor(t/60))+':'+pad(t%60)};
const hs=m=>{const x=Math.round(m/6)/10;return (m<60?m+' dk':String(x).replace('.',',')+' sa')};
const shortT=m=>m<60?m+' dk':Math.floor(m/60)+':'+pad(m%60);
const startMin=b=>Math.round(b.h*60), endMin=b=>startMin(b)+mn(b);
function free(d,h,u,skip){
  const t=Math.round(h*60);
  return t>=0&&u>0&&t+u<=1440&&!hp().c.some(b=>b!==skip&&b.d===d&&t<endMin(b)&&t+u>startMin(b))
}
// Saat hücresinde dokunulan boşluğun başına hizala.
function slot(c,y){
  const d=+c.dataset.d,base=+c.dataset.h*60,r=c.getBoundingClientRect();
  const hit=base+Math.max(0,Math.min(59,Math.floor((y-r.top)*60/r.height)));
  let t=base;
  for(const b of hp().c)if(b.d===d&&b!==D?.b&&endMin(b)<=hit)t=Math.max(t,endMin(b));
  return {d,h:t/60}
}
/* Bırakılan yerdeki boşluk kadar: saatin ortasında başlıyorsa o saatin sonuna (ya da sonraki bloğa) kadar, boş saatte 1 saat */
function available(d,h){
  const t=Math.round(h*60),cap=t%60?60-t%60:60;
  return Math.min(cap,hp().b*60-t,...hp().c.filter(b=>b.d===d&&startMin(b)>=t).map(b=>startMin(b)-t))
}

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

function render(){if(!S)return;const P=hp(),W=week(),t=today(),ti=W.indexOf(t),sy=page.scrollTop,pcw=grid&&grid.style.getPropertyValue('--cw');
  /* özet */
  const plan=P.c.filter(b=>counts(b)).reduce((a,b)=>a+mn(b),0),soFar=W.map((k,i)=>[k,i]).filter(([k])=>k<=t);
  const planSoFar=soFar.reduce((a,[k,i])=>a+P.c.filter(b=>b.d===i&&counts(b)).reduce((x,b)=>x+mn(b),0),0),done=soFar.reduce((a,[k])=>a+doneOn(k),0);
  const pc=planSoFar?Math.min(100,Math.round(done/planSoFar*100)):0;
  const more=h('button',{type:'button',class:'hp-more','aria-label':'Program seçenekleri',onclick:weekMenu});more.innerHTML=DOTS;
  const rng=h('button',{type:'button',class:'hp-rng',onclick:rangeSheet,'aria-label':'Gün içindeki saatleri ayarla'});rng.innerHTML=CLK+'<span>'+hh(P.a)+' – '+hh(P.b)+'</span>';
  const sum=h('section',{class:'hp-sum'},[
    h('div',{class:'hp-sh'},[h('div',{},[h('small',{text:'Bu hafta'}),h('b',{text:P.c.length?ft(plan)+' çalışma':'Program boş'})]),rng,more]),
    h('div',{class:'hp-bar'},h('i',{style:'width:'+pc+'%'})),
    h('div',{class:'hp-st'},[h('span',{text:'Bugüne kadar çalışılan '+ft(done)}),h('span',{text:planSoFar?'%'+pc:''})])]);
  /* ızgara */
  const rows=Math.max(1,P.b-P.a);
  grid=h('div',{class:'hp-g'+(SEL?' pick':'')+(FIRST&&!RMo?' enter':''),style:'--rows:'+rows+(pcw?';--cw:'+pcw:'')});
  grid.append(h('div',{class:'hp-cn'}));
  DS.forEach((d,i)=>{const tot=P.c.filter(b=>b.d===i&&counts(b)).reduce((a,b)=>a+mn(b),0);
    grid.append(h('button',{type:'button',class:'hp-dh'+(i===ti?' now':'')+(W[i]<t?' past':''),style:'grid-column:'+(i+2),onclick:()=>dayMenu(i),'aria-label':DN[i]+' seçenekleri'},
      [h('b',{text:d}),h('small',{text:i===ti?'Bugün':dLabel(W[i])}),h('em',{text:tot?hs(tot):'·'})]))});
  for(let r=0;r<rows;r++){const H=P.a+r;
    grid.append(h('div',{class:'hp-hl',style:'grid-row:'+(r+2),text:pad(H)}));
    for(let i=0;i<7;i++){
      /* saatin bir kısmı doluysa kalan boşluk kendi küçük karesi olarak çizilir (blokla arasında şerit kalır) */
      const t0=H*60,t1=t0+60,occ=P.c.filter(b=>b.d===i&&startMin(b)<t1&&endMin(b)>t0).map(b=>[Math.max(t0,startMin(b)),Math.min(t1,endMin(b))]).sort((a,b)=>a[0]-b[0]);
      const fr=[];let c=t0;occ.forEach(([a,b])=>{if(a>c)fr.push([c,a]);c=Math.max(c,b)});if(c<t1)fr.push([c,t1]);
      const part=occ.length&&fr.length;
      grid.append(h('div',{class:'hpc'+(i===ti?' now':'')+(part?' part':''),'data-d':i,'data-h':H,style:'grid-column:'+(i+2)+';grid-row:'+(r+2)+';--k:'+(r+i)}));
      if(part)fr.forEach(([a,b])=>{if(b-a<5)return;grid.append(h('i',{class:'hp-fr'+(i===ti?' now':''),style:'grid-column:'+(i+2)+';grid-row:'+(r+2)+';top:calc((var(--cw) + 3px)*'+((a-t0)/60).toFixed(4)+(a>t0?' + 0px':'')+');height:calc((var(--cw) + 3px)*'+((b-a)/60).toFixed(4)+' - 3px)'}))})}}
  P.c.forEach(b=>{if(endMin(b)/60<=P.a||b.h>=P.b)return;const h0=Math.max(b.h,P.a),h1=Math.min(endMin(b)/60,P.b);grid.append(blockEl(b,h0,h1,W))});
  /* şu an çizgisi */
  if(ti>=0){const n=new Date(),x=n.getHours()+n.getMinutes()/60;if(x>=P.a&&x<P.b)grid.append(h('i',{class:'hp-now',style:'grid-column:'+(ti+2)+';grid-row:'+(Math.floor(x-P.a)+2)+';--fv:'+(x%1).toFixed(3)}))}
  const hidden=P.c.filter(b=>endMin(b)/60<=P.a||b.h>=P.b).length;
  const wrap=h('section',{class:'hp-gw'},[grid,...(hidden?[h('p',{class:'hp-note',text:hidden+' blok seçili saat aralığının dışında kaldı. Saatleri genişletince görünür.'})]:[])]);
  /* tepsi */
  const vs=(typeof visible==='function'?visible():[]),gs=[...new Set(vs.map(s=>s.g))];const tabs=[...gs,'Ekstra'];if(!TAB||!tabs.includes(TAB))TAB=tabs[0];
  const items=TAB==='Ekstra'?EX.map(e=>e[0]):vs.filter(s=>s.g===TAB).map(s=>s.id);
  const mini=h('button',{type:'button',class:'hp-min','aria-label':TMIN?'Tepsiyi aç':'Tepsiyi küçült',onclick:()=>{TMIN=!TMIN;try{localStorage.setItem('hp.tmin',TMIN?'1':'0')}catch(e){}render()}});
  mini.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const tray=h('section',{class:'hp-tray'+(SEL?' sel':'')+(TMIN?' min':'')},[
    h('div',{class:'hp-tt'},[...tabs.map(g=>h('button',{type:'button',class:g===TAB?'on':'',text:g,onclick:()=>{
      if(TAB===g&&!TMIN)return;
      const dir=tabs.indexOf(g)-tabs.indexOf(TAB);
      TAB=g;TMIN=false;render();studoraMotion.reveal(body.querySelector('.hp-ch'),dir)
    }})),
      h('span',{class:'hp-hint',text:SEL?info(SEL).n+' seçili · bir kareye dokun':'Sürükle ya da dokun'}),mini]),
    h('div',{class:'hp-ch'},items.map(s=>{const f=info(s);const c=h('button',{type:'button',class:'hp-c'+(SEL===s?' on':''),style:'--c:'+f.c,'data-s':s},[h('i'),h('span',{text:f.n})]);
      c.addEventListener('pointerdown',e=>down(e,{src:'tray',s}));c.addEventListener('click',()=>{if(Date.now()-justDragged<350)return;if(s==='x:diger'&&SEL!==s)return askOther((v,n)=>{countOther=v;otherName=n;SEL=s;render()});SEL=SEL===s?null:s;render()});return c}))]);
  const tip=P.c.length?null:h('p',{class:'hp-tip',text:'Programın boş. Alttan bir dersi istediğin gün ve saatin karesine sürükle ya da derse dokunup kareye dokun. Bloğa dokunarak süresini değiştirirsin.'});
  body.replaceChildren(sum,...(tip?[tip]:[]),wrap,tray);
  grid.addEventListener('click',e=>{const c=e.target.closest('.hpc');if(!c||!SEL)return;const t=slot(c,e.clientY);place(t.d,t.h,SEL)});
  sizeGrid();FIRST=false;
  /* yeniden çizimde sayfa en üste atlamasın (Safari'de kaydırma çapası yok) */
  if(page.scrollTop!==sy)page.scrollTop=sy}

function blockEl(b,h0,h1,W){const f=binfo(b),k=W[b.d],track=k<=today()&&!f.x;const dn=track?doneOn(k,b.s):0,p=Math.min(100,Math.round(dn/mn(b)*100)),mb=mn(b),row=Math.floor(h0),span=Math.ceil(h1)-row,
    pst=';align-self:start;top:calc((var(--cw) + 3px)*'+(h0-row)+');height:max(2px,calc((var(--cw) + 3px)*'+(h1-h0)+' - 3px));min-height:0;padding:0';
  const el=h('button',{type:'button',class:'hp-k'+(b.s==='x:diger'&&!counts(b)?' hp-off':'')+(b.i===NEW?' new':'')+(p>=100?' ok':'')+(h1-h0<=1?' one':''),style:'grid-column:'+(b.d+2)+';grid-row:'+(row-hp().a+2)+' / span '+span+';--c:'+f.c+';--p:'+p+'%'+pst,'data-i':b.i,
    title:f.n+(b.tp?' · '+b.tp:'')+(b.s==='x:diger'&&!counts(b)?' (süreye dahil değil)':'')+' · '+DN[b.d]+' '+hh(b.h)+'–'+endT(b.h,mb),'aria-label':f.n+(b.tp?', '+b.tp:'')+', '+DN[b.d]+' '+hh(b.h)+' – '+endT(b.h,mb)},[h('b',{text:f.k}),f.dk&&mb>=45?h('em',{class:'hp-kt',text:f.dk}):'',b.tp&&mb>=90?h('em',{class:'hp-kt',text:b.tp}):'',b.u&&mb>=45?h('small',{text:shortT(mb)}):b.n>1?h('small',{text:shortT(mb)}):'']);
  if(b.tp)el.classList.add('has-tp');
  el.addEventListener('click',e=>{e.stopPropagation();if(Date.now()-justDragged<350)return;if(SEL&&b.s!=='x:diger'){toast('Bu saat dolu');return}SEL=null;edit(b)});
  el.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')down(e,{src:'blk',b})});
  el.addEventListener('touchstart',e=>tStart(e,{src:'blk',b}),{passive:true});
  return el}

/* kareler gerçekten kare olsun: satır yüksekliği = sütun genişliği */
function sizeGrid(){if(!grid||!grid.isConnected)return;const w=grid.clientWidth;if(!w)return;const lab=30,gap=3,cw=Math.max(30,Math.floor((w-lab-gap*7)/7));
  grid.style.setProperty('--cw',cw+'px')}
new ResizeObserver(()=>sizeGrid()).observe(body);

function place(d,h,s,count=countOther,name=otherName){const u=available(d,h);if(!free(d,h,u)){toast('Bu saat dolu');return}const b={i:uid(),d,h,n:1,s};if(s==='x:diger'){b.count=count;if(name)b.nm=name;SEL=null}setU(b,u);hp().c.push(b);NEW=b.i;setTimeout(()=>{NEW=null},800);
  try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}commit();if(s==='x:mola')setTimeout(()=>molaAsk(b),RMo?0:180)}
/* Mola eklenince süresi sorulur; sığmayan süreler kapalı. Kapatılırsa yerleştiği süre kalır. */
function molaAsk(b0){const ops=[5,10,15,20,30,45,60,90],b=hp().c.find(x=>x.i===b0.i);if(!b)return;
  openSheet(close=>[h('div',{class:'ag'},[h('div',{class:'at hp-mh'},[h('b',{text:'Mola ne kadar sürsün?'}),h('span',{text:DN[b.d]+' · '+hh(b.h)+' başlangıç'})]),
    h('div',{class:'hp-cq hp-mq'},ops.map(m=>{const ok=free(b.d,b.h,m,b);return h('button',{type:'button',class:'qc'+(m===mn(b)?' on':''),text:m<60?m+' dk':m===60?'1 saat':'1,5 saat',...(ok?{}:{disabled:true}),onclick:()=>{const x=hp().c.find(z=>z.i===b.i);if(!x||!free(x.d,x.h,m,x))return close();setU(x,m);close();commit()}})}))]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Böyle kalsın ('+ft(mn(b))+')',onclick:()=>close()}))],'act')}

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
function start(x,y){D.on=true;const s=D.src==='blk'?D.b.s:D.s,f=D.src==='blk'?binfo(D.b):info(s),n=D.src==='blk'?mn(D.b):60;
  G=h('div',{class:'hp-ghost',style:'--c:'+f.c},[h('b',{text:f.n}),h('small',{text:ft(n)})]);document.body.append(G);
  document.documentElement.classList.add('hp-dragging');if(D.src==='blk'){const src=grid.querySelector('.hp-k[data-i="'+D.b.i+'"]');if(src)src.classList.add('lift')}
  try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}move(x,y);loop()}
function target(x,y){if(G)G.style.visibility='hidden';const el=document.elementFromPoint(x,y);if(G)G.style.visibility='';if(!el)return null;
  if(el.closest('.hp-tray'))return D&&D.src==='blk'?{del:true}:null;
  const c=el.closest('.hpc');if(c&&grid.contains(c))return slot(c,y);
  const k=el.closest('.hp-k');if(k&&grid.contains(k)){const b=hp().c.find(z=>z.i===k.dataset.i);if(!b)return null;
    return{d:b.d,h:b.h}}
  return null}
function move(x,y){if(!G)return;Y=y;G.style.transform='translate('+(x-36)+'px,'+(y-24)+'px) rotate(-3deg)';const tg=target(x,y);
  grid.querySelectorAll('.hpc.over,.hpc.bad').forEach(c=>c.classList.remove('over','bad'));
  if(tg&&tg.d!=null){const u=D.src==='blk'?mn(D.b):available(tg.d,tg.h),ok=free(tg.d,tg.h,u,D.b);
    for(let q=Math.floor(tg.h);q<Math.ceil((Math.round(tg.h*60)+u)/60);q++){const c=grid.querySelector('.hpc[data-d="'+tg.d+'"][data-h="'+q+'"]');if(c)c.classList.add(ok?'over':'bad')}}
  body.querySelector('.hp-tray').classList.toggle('trash',!!(tg&&tg.del))}
function loop(){cancelAnimationFrame(raf);const step=()=>{if(!G)return;const tr=body.querySelector('.hp-tray').getBoundingClientRect(),top=130,bot=tr.top-24;
  if(Y<top)page.scrollTop-=Math.min(14,(top-Y)/5);else if(Y>bot&&Y<tr.top+4)page.scrollTop+=Math.min(14,(Y-bot)/4);raf=requestAnimationFrame(step)};raf=requestAnimationFrame(step)}
function clean(){cancelAnimationFrame(raf);if(G)G.remove();G=null;document.documentElement.classList.remove('hp-dragging');
  if(grid)grid.querySelectorAll('.over,.bad,.lift').forEach(e=>e.classList.remove('over','bad','lift'));const tr=body.querySelector('.hp-tray');if(tr)tr.classList.remove('trash')}
function drop(x,y){const tg=target(x,y),o=D;clean();justDragged=Date.now();if(!o||!tg)return;const P=hp();
  if(o.src==='tray'){SEL=null;if(o.s==='x:diger')return askOther((v,n)=>place(tg.d,tg.h,o.s,v,n));place(tg.d,tg.h,o.s);return}
  const b=o.b;if(tg.del){P.c=P.c.filter(z=>z!==b);toast(binfo(b).n+' programdan çıkarıldı');commit();return}
  if(!free(tg.d,tg.h,mn(b),b)){toast('Bu saat dolu');render();return}
  b.d=tg.d;b.h=tg.h;NEW=b.i;setTimeout(()=>{NEW=null},800);commit()}

/* ---------- blok düzenleme ---------- */
function edit(b){const f=binfo(b),W=week(),isToday=W[b.d]===today();let u=mn(b),h0=b.h,sg=1;
  /* derse bağlı konu (isteğe bağlı): konu adı saklanır, sıralama değişse de korunur */
  const sub=!f.x&&typeof SUBJ!=='undefined'?SUBJ.find(x=>x.id===b.s):null;
  const tsel=sub&&sub.t.length?h('select',{class:'hp-tsel','aria-label':'Konu'},[h('option',{value:'',text:'Konu seçilmedi'}),...sub.t.map((n,i)=>{const q=typeof qdGet==='function'&&S.exam!=='kpss'?qdGet(sub,n):null;
    return h('option',{value:n,text:(S.st[sub.id+'.'+i]==2?'✓ ':'')+n+(q==null?'':' · '+qdTxt(q.avg))})})]):null;
  if(tsel)tsel.value=b.tp&&sub.t.includes(b.tp)?b.tp:'';
  /* Soru çözümü ve Tekrar bloklarında hangi ders (isteğe bağlı) */
  const dlist=DSX.includes(b.s)?(typeof mine==='function'?mine():(typeof SUBJ!=='undefined'?SUBJ:[])):[];
  const dsel=dlist.length?h('select',{class:'hp-tsel','aria-label':'Ders'},[h('option',{value:'',text:'Ders seçilmedi'}),...dlist.map(x=>h('option',{value:x.id,text:(x.g&&x.g!=='KPSS'?x.g+' · ':'')+x.n}))]):null;
  if(dsel)dsel.value=b.ds&&dlist.some(x=>x.id===b.ds)?b.ds:'';
  const include=h('input',{type:'checkbox'});include.checked=counts(b);
  const rn=h('input',{type:'text',class:'hp-nm',maxlength:'24',placeholder:'Ad (isteğe bağlı)','aria-label':'Ad (isteğe bağlı)',autocomplete:'off',value:b.nm||''});
  const val=h('div',{class:'hp-ev'}),tm=h('div',{class:'hp-et'}),ok=h('button',{class:'tb b',text:'Kaydet'});
  const chips=[],sgs=[];
  const paint=()=>{val.textContent=ft(u);tm.textContent=DN[b.d]+' · '+hh(h0)+' – '+endT(h0,u);const bad=!free(b.d,h0,u,b);ok.disabled=bad;ok.textContent=bad?'Saat dolu':'Kaydet';
    chips.forEach(([c,l])=>{c.textContent=(sg>0?'+':'−')+l});sgs.forEach(([c,v])=>c.classList.toggle('on',v===sg))};
  const adj=x=>{u=Math.max(5,Math.min(480,u+sg*x));if(Math.round(h0*60)+u>1440)h0=(1440-u)/60;paint()};
  const row=(lab,dec,inc)=>h('div',{class:'hp-er'},[h('span',{text:lab}),h('button',{type:'button',class:'hp-st1',text:'−',onclick:dec}),h('button',{type:'button',class:'hp-st1',text:'+',onclick:inc})]);
  openSheet(close=>{
    ok.onclick=()=>{if(!free(b.d,h0,u,b))return;setU(b,u);b.h=h0;if(tsel){if(tsel.value)b.tp=tsel.value;else delete b.tp}if(dsel){if(dsel.value)b.ds=dsel.value;else delete b.ds}if(b.s==='x:diger'){b.count=include.checked;const n=rn.value.trim().slice(0,24);if(n)b.nm=n;else delete b.nm}close();commit()};
    const acts=h('div',{class:'hp-ea'},[
      ...(isToday&&!S.run&&(!f.x||dsel)?[h('button',{type:'button',class:'qc b',art:'▶ Sayaçta başlat',onclick:()=>{if(f.x){const d=dsel.value;close();startTimer(d||'');return}const tp=tsel?tsel.value:b.tp;close();startTimer(b.s,tp)}})]:[]),
      h('button',{type:'button',class:'qc red',text:'Sil',onclick:()=>{hp().c=hp().c.filter(z=>z!==b);close();commit()}})]);
    const seg=h('div',{class:'hp-er'},[h('span',{text:'Süre'}),...[[1,'Ekle'],[-1,'Çıkar']].map(([v,t])=>{const c=h('button',{type:'button',class:'qc',text:t,onclick:()=>{sg=v;paint()}});sgs.push([c,v]);return c})]);
    const cq=h('div',{class:'hp-cq hp-dq'},[[5,'5 dk'],[10,'10 dk'],[30,'30 dk'],[60,'1 saat'],[120,'2 saat']].map(([x,l])=>{const c=h('button',{type:'button',class:'qc',onclick:()=>adj(x)});chips.push([c,l]);return c}));
    const r=[h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:f.n}),ok]),
      h('div',{class:'hp-ed',style:'--c:'+f.c},[val,tm]),
      ...(tsel?[h('label',{class:'hp-er hp-tr'},[h('span',{text:'Konu'}),tsel])]:[]),
      ...(dsel?[h('label',{class:'hp-er hp-tr'},[h('span',{text:'Ders'}),dsel])]:[]),
      ...(b.s==='x:diger'?[rn,h('label',{class:'hp-er'},['Planlanan süreye dahil et',include])]:[]),seg,cq,
      ...[5,30,60].map(step=>row('Başlangıç · '+step+' dk',()=>{h0=Math.max(0,Math.round(h0*60)-step)/60;paint()},()=>{h0=Math.min(1440-u,Math.round(h0*60)+step)/60;paint()})),acts];paint();return r})}
function startTimer(sid,tp){go('calisma');setTimeout(()=>{const ts=$('#tsub'),sb=typeof SUBJ!=='undefined'?SUBJ.find(x=>x.id===sid):null,ti=tp&&sb?sb.t.indexOf(tp):-1;
  if(ts&&[...ts.options].some(o=>o.value===sid)){if(ti>=0)try{tkNext=sid+'.'+ti}catch(e){}ts.value=sid;ts.dispatchEvent(new Event('change',{bubbles:true}))}
  if(ti>=0){const tk=$('#tkon');if(tk&&tk.value!==sid+'.'+ti&&[...tk.options].some(o=>o.value===sid+'.'+ti)){tk.value=sid+'.'+ti;tk.dispatchEvent(new Event('change',{bubbles:true}))}}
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
      const src=P.c.filter(b=>b.d===i);pick.forEach(j=>{P.c=P.c.filter(b=>b.d!==j).concat(src.map(b=>({...b,i:uid(),d:j})))});close();if(pick.size)toast(pick.size+' güne kopyalandı');commit()}})]),
      h('p',{class:'hp-cdt',text:'Seçtiğin günlerin programı bu günün programıyla değişir.'}),row,quick]})}
function weekMenu(){const P=hp(),W=week(),ti=W.indexOf(today()),tt=ti>=0?Math.round(P.c.filter(b=>b.d===ti&&counts(b)).reduce((a,b)=>a+mn(b),0)/6)/10:0;
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:'Haftalık program'}),
    h('button',{class:'ab',text:'Gün içindeki saatleri ayarla',onclick:()=>{c();setTimeout(rangeSheet,260)}}),
    h('button',{class:'ab',text:tt?'Günlük hedefi bugünün programı yap ('+tt+' saat)':'Günlük hedefi bugünün programı yap',...(tt?{}:{disabled:true}),onclick:()=>{S.dg=tt;c();toast('Günlük hedef '+tt+' saat oldu');commit();try{window.render()}catch(e){}}}),
    h('button',{class:'ab red',text:'Haftayı temizle',onclick:()=>{c();setTimeout(()=>ask('Haftanın tüm programı silinsin mi?','Temizle',()=>{P.c=[];commit()}),260)}})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}

/* ---------- "Bugün senin için"e sıradaki program bloğu ---------- */
(window.fyExtra=window.fyExtra||[]).push(()=>{if(!S||!S.hp||S.hp.v!==2)return null;const W=week(),i=W.indexOf(today());if(i<0)return null;
  const nowDate=new Date(),H=nowDate.getHours()+nowDate.getMinutes()/60,L=S.hp.c.filter(b=>b.d===i&&b.s!=='x:mola'&&endMin(b)/60>H).sort((a,b)=>a.h-b.h);if(!L.length)return null;
  const nx=L[0],f=binfo(nx),now=nx.h<=H,run=now&&!S.run&&!f.x,later=L[1]&&hh(L[1].h)+' '+binfo(L[1]).n;
  /* bilgisayar: kısa metin; şu anki dersin sayacı doğrudan başlar */
  if(window.KIS)return{ic:'target',c:'#4c6ef5',w:7.2,t:(now?'Şimdi ':hh(nx.h)+' ')+f.n,s:later?'Sonra '+later:now?'Son blok, '+endT(nx.h,mn(nx))+' bitiyor':'Bugünün son bloğu',a:run?'Başlat':'Programı aç',go:run?()=>startTimer(nx.s,nx.tp):()=>go('hafta')};
  return{ic:'target',c:'#1c7ed6',w:7.2,t:now?'Şimdi programında: '+f.n:hh(nx.h)+' · '+f.n,s:L.length>1?'Sonra: '+L.slice(1,3).map(b=>hh(b.h)+' '+binfo(b).n).join(', '):'Bugünün son program bloğu',go:()=>go('hafta')}});

addEventListener('hashchange',()=>{if(location.hash==='#hafta'){SEL=null;FIRST=true;render()}});
/* şu an çizgisi ve "çalışılan" dakikada bir güncellensin */
setInterval(()=>{if(location.hash==='#hafta'&&S&&!D&&!T&&!document.querySelector('.sheet.in'))render()},60000);
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);if(location.hash==='#hafta')render()}},300);
})();
