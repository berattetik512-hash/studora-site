/* Studora: Haftalık özet (Spotify Wrapped tarzı hikâye).
   Tüm veri zaten yüklü olan S nesnesinden hesaplanır: Firestore okuma/yazma YOK.
   Açmak için: openWrapped({from:'2026-12-06', to:'2026-12-12'}) */
(()=>{
const TEST_BTN=false;   /* yayına alırken false yap: test butonu kaybolur */

const css=document.createElement('style');
css.textContent=`
.wr{position:fixed;inset:0;z-index:99990;background:#0d0a1f;color:#fff;font-family:inherit;overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:manipulation;animation:wrIn .45s ease both}
.wr.bye{animation:wrOut .35s ease both}
@keyframes wrIn{from{opacity:0;transform:scale(1.04)}to{opacity:1;transform:none}}
@keyframes wrOut{to{opacity:0;transform:scale(.97)}}
.wr-bar{position:absolute;top:max(10px,env(safe-area-inset-top));left:12px;right:12px;display:flex;gap:4px;z-index:5}
.wr-bar i{flex:1;height:3px;border-radius:3px;background:#ffffff30;overflow:hidden}
.wr-bar i::after{content:"";display:block;height:100%;width:0;background:#fff;transition:width .45s ease}
.wr-bar i.d::after{width:100%}
.wr-x{position:absolute;top:max(22px,calc(env(safe-area-inset-top) + 12px));right:10px;z-index:6;width:40px;height:40px;border:0;border-radius:50%;background:#ffffff1f;color:#fff;font-size:20px;line-height:1;cursor:pointer}
.wr-pg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:84px 28px 70px;opacity:0;visibility:hidden;transform:translateY(26px) scale(.98);transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1),visibility 0s .6s}
.wr-pg.on{opacity:1;visibility:visible;transform:none;transition:opacity .5s ease,transform .6s cubic-bezier(.2,.8,.2,1),visibility 0s}
.wr-pg.out{transform:translateY(-26px) scale(.98)}
.wr-pg::before,.wr-pg::after{content:"";position:absolute;border-radius:50%;filter:blur(60px);opacity:.55;pointer-events:none;animation:wrDrift 9s ease-in-out infinite alternate}
.wr-pg::before{width:340px;height:340px;left:-90px;top:-60px;background:var(--c1)}
.wr-pg::after{width:380px;height:380px;right:-120px;bottom:-80px;background:var(--c2);animation-delay:-4s}
@keyframes wrDrift{to{transform:translate(50px,40px) scale(1.18)}}
.wr-pg>*{position:relative;z-index:1}
.wr-pg{background:linear-gradient(160deg,var(--b1),var(--b2))}
.wr-big{font-size:clamp(30px,8.5vw,46px);font-weight:800;line-height:1.15;letter-spacing:-.02em;max-width:520px}
.wr-num{font-size:clamp(54px,17vw,96px);font-weight:800;line-height:1;letter-spacing:-.03em;font-variant-numeric:tabular-nums}
.wr-sub{margin-top:14px;font-size:clamp(15px,4.2vw,19px);opacity:.82;max-width:440px;line-height:1.45}
.wr-tag{font-size:13px;letter-spacing:.14em;text-transform:uppercase;opacity:.75;font-weight:600;margin-bottom:14px}
.wr-hint{position:absolute!important;bottom:max(24px,env(safe-area-inset-bottom));left:0;right:0;font-size:13px;opacity:.6;animation:wrPulse 1.8s ease-in-out infinite}
@keyframes wrPulse{50%{opacity:.25}}
.wr-pg .a{opacity:0;transform:translateY(22px)}
.wr-pg.on .a{animation:wrUp .8s cubic-bezier(.2,.8,.2,1) both;animation-delay:var(--d,.15s)}
@keyframes wrUp{to{opacity:1;transform:none}}
.wr-pg.on .z{animation:wrZoom .9s cubic-bezier(.2,1.2,.3,1) both;animation-delay:var(--d,.15s)}
.wr-pg .z{opacity:0}
@keyframes wrZoom{from{opacity:0;transform:scale(.5)}to{opacity:1;transform:none}}
.wr-dots span{display:inline-block;width:10px;height:10px;margin:0 5px;border-radius:50%;background:#fff;animation:wrDot 1.2s ease-in-out infinite}
.wr-dots span:nth-child(2){animation-delay:.2s}.wr-dots span:nth-child(3){animation-delay:.4s}
@keyframes wrDot{0%,80%,100%{transform:scale(.4);opacity:.4}40%{transform:scale(1);opacity:1}}
.wr-orb{width:132px;height:132px;border-radius:50%;margin-bottom:30px;background:radial-gradient(circle at 30% 30%,#fff,#ffffff40 40%,#ffffff10 70%);box-shadow:0 0 80px #ffffff50;animation:wrBeat 2.2s ease-in-out infinite;display:flex;align-items:center;justify-content:center;font-size:54px}
@keyframes wrBeat{50%{transform:scale(1.1)}}
.wr-days{display:flex;align-items:flex-end;gap:9px;height:170px;margin-top:28px;width:min(100%,380px)}
.wr-days div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font-size:12px;opacity:.95}
.wr-days b{display:block;width:100%;border-radius:8px 8px 4px 4px;background:#ffffff40;height:0;margin-bottom:6px;min-height:4px}
.wr-pg.on .wr-days b{animation:wrGrow .9s cubic-bezier(.2,.9,.3,1) both;animation-delay:var(--d)}
@keyframes wrGrow{from{height:0}to{height:var(--h)}}
.wr-days .top b{background:#fff;box-shadow:0 0 26px #fff9}
.wr-days .top{font-weight:800}
.wr-card{width:min(100%,400px);background:#ffffff1c;border:1px solid #ffffff2e;border-radius:20px;padding:14px 16px;text-align:left;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.wr-card+.wr-card{margin-top:10px}
.wr-card small{display:block;font-size:11.5px;letter-spacing:.1em;text-transform:uppercase;opacity:.7;font-weight:600}
.wr-card b{display:block;font-size:20px;margin-top:3px;line-height:1.25}
.wr-card span{display:block;font-size:13px;opacity:.8;margin-top:3px}
.wr-btns{display:flex;flex-direction:column;gap:10px;margin-top:30px;width:min(100%,300px)}
.wr-btns button{border:0;border-radius:14px;padding:14px;font-size:16px;font-weight:700;cursor:pointer;font-family:inherit}
.wr-btns .p{background:#fff;color:#2d1b69}.wr-btns .s{background:#ffffff26;color:#fff}
.wr-test{display:block;margin:6px auto 0}
@media (prefers-reduced-motion:reduce){.wr,.wr *{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}}
`;
document.head.append(css);

const PAL=[['#1a1040','#3a1c71','#7b2ff7','#f107a3'],['#0b1f3a','#0f4c81','#00c6ff','#7b2ff7'],['#2b0f3a','#8e2de2','#ff6a88','#ff99ac'],['#10243a','#134e5e','#71b280','#00c6ff'],
  ['#2a1038','#6a1b9a','#ff7e5f','#feb47b'],['#0f2027','#2c5364','#43e97b','#38f9d7'],['#1f1147','#5b247a','#f857a6','#ff5858'],['#0d0a1f','#3a1c71','#d76d77','#ffaf7b']];

/* ---- veri: from..to arasındaki 7 gün ---- */
function wkCalc(from,to){
  const days=[];for(let k=from;k<=to&&days.length<7;k=addD(k,1))days.push(k);
  const per=days.map(k=>({k,m:(S.days&&S.days[k])||0}));
  const min=per.reduce((a,x)=>a+x.m,0);
  let best=null;per.forEach(x=>{if(x.m>0&&(!best||x.m>best.m))best=x});
  const sub={};(S.log||[]).forEach(e=>{if(e.d>=from&&e.d<=to&&e.s&&e.m>0)sub[e.s]=(sub[e.s]||0)+e.m});
  const rank=Object.keys(sub).map(id=>{const sb=SUBJ.find(x=>x.id===id);return sb?{n:sb.n,m:sub[id]}:null}).filter(Boolean).sort((a,b)=>b.m-a.m);
  const topics=[];days.forEach(k=>((S.tdn||{})[k]||[]).forEach(id=>topics.push(tname(id))));
  const untouched=visible().filter(s=>!sub[s.id]).length;
  const q=typeof window.qsWeek==='function'?qsWeek(from,to):null,qAny=!!(S.qs&&S.qs.length);
  return {days,per,min,best,rank,topics,untouched,seri:streak(),from,to,q,qAny}}

const dName=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{weekday:'long'});
const dShort=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{weekday:'short'});
const dLong=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;

function count(el,to,fmt,ms){
  if(reduce()||to<=0){el.textContent=fmt(to);return}
  const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,3);el.textContent=fmt(Math.round(to*e));if(p<1)requestAnimationFrame(f)})(t0)}

function build(d,onShare){
  const A=(cls,txt,delay,tag)=>h(tag||'div',{class:cls+' a',style:'--d:'+delay+'s',text:txt});
  const pg=[];
  const add=(node,show)=>pg.push({node,show});
  const page=(inner,extra)=>h('section',{class:'wr-pg'},[...inner,...(extra?[extra]:[])]);
  const hint=txt=>h('div',{class:'wr-hint',text:txt||'Devam etmek için dokun'});

  /* 0 giriş */
  add(page([h('div',{class:'wr-orb z',text:'✨'}),A('wr-tag','Haftalık özet',.35),A('wr-big','Bu haftanın hikâyesi hazır',.5),A('wr-sub','Rakamlar, günler, dersler… hepsi sırada.',.75)],hint('Başlamak için dokun')));
  /* 1-3 merak uyandıran sözler */
  add(page([A('wr-tag','7 gün geride kaldı',.1),A('wr-big','Büyük işler, sessiz günlerin birikimidir.',.35),A('wr-sub','Kimse alkışlamadı belki. Ama biz her dakikayı saydık.',1)],hint()));
  add(page([A('wr-big','Kimse görmese de çalıştığın her dakika bir yere yazılıyor.',.2),A('wr-sub','Bu hafta o defteri birlikte açıyoruz.',1.1)],hint()));
  add(page([A('wr-big','Bu hafta sende ne değişti?',.2),A('wr-sub','Cevap, birkaç dokunuş sonra…',.9),h('div',{class:'wr-dots a',style:'--d:1.3s;margin-top:26px'},[h('span'),h('span'),h('span')])],hint()));

  /* 4 toplam süre */
  const cm=d.min<60?'Küçük başlangıçlar da başlangıçtır.':d.min<600?'Sağlam bir tempo tutturdun.':d.min<1200?'Ciddi bir hafta geçirdin!':'Efsane bir hafta. Gerçekten.';
  const num=h('div',{class:'wr-num z',style:'--d:.5s',text:'0 dk'});
  add(page([A('wr-tag','Bu hafta toplam',.1),num,A('wr-big','çalıştın',1,'div'),A('wr-sub',cm,1.5)],hint()),()=>setTimeout(()=>count(num,d.min,fmtT,1700),500));

  /* 5 en yoğun gün */
  if(d.best){
    const mx=d.best.m,bars=d.per.map((x,i)=>h('div',{class:x===d.best?'top':''},[h('b',{style:'--h:'+Math.max(3,Math.round(x.m/mx*120))+'px;--d:'+(.5+i*.09)+'s'}),h('span',{text:dShort(x.k)})]));
    add(page([A('wr-tag','En yoğun günün',.1),A('wr-big',dName(d.best.k),.35),A('wr-sub',fmtT(d.best.m)+' ile haftanın zirvesi 🏔️',.8),h('div',{class:'wr-days'},bars)],hint()));
  }

  /* 5b soru çözümü (Soru Takibi kullanılıyorsa) */
  if(d.q&&(d.q.n||d.qAny)){
    const qn=h('div',{class:'wr-num z',style:'--d:.5s',text:'0'}),acc=d.q.n?Math.round(d.q.c/d.q.n*100):0,nt=(d.q.c-d.q.w/4).toLocaleString('tr',{maximumFractionDigits:2});
    const ps=Object.entries(d.q.per).map(([k,x])=>({k,n:x.c+x.w+x.b,a:(x.c+x.w+x.b)?x.c/(x.c+x.w+x.b):0})).filter(x=>x.n);
    const most=ps.slice().sort((a,b)=>b.n-a.n)[0],best=ps.filter(x=>x.n>=10).sort((a,b)=>b.a-a.a)[0];
    const nmq=k=>k?lgName(k):'Genel';
    const cards=d.q.n?[h('div',{class:'wr-card a',style:'--d:1.3s'},[h('small',{text:'🎯 İsabet'}),h('b',{text:'%'+acc+' doğru'}),h('span',{text:d.q.c+' doğru · '+d.q.w+' yanlış · '+d.q.b+' boş · net '+nt})]),
      ...(most?[h('div',{class:'wr-card a',style:'--d:1.55s'},[h('small',{text:'📚 En çok soru çözülen'}),h('b',{text:nmq(most.k)}),h('span',{text:most.n+' soru'+(best&&best.k!==most.k?' · en isabetli: '+nmq(best.k)+' %'+Math.round(best.a*100):'')})])]:[])]:[];
    add(page([A('wr-tag','Bu hafta çözdüğün soru',.1),qn,A('wr-big',d.q.n?'soru 📝':'Bu hafta soru girilmedi',1,'div'),A('wr-sub',d.q.n?(d.q.n<100?'Her soru bir adım.':d.q.n<500?'Güzel bir soru temposu!':'Soru makinesi gibisin! 🚀'):'Soru Takibi’ne çözdüklerini girersen burada görünür.',1.1),...cards],hint()),()=>setTimeout(()=>count(qn,d.q.n,x=>String(x),1500),500));
  }

  /* 6 biten konu + en çok + en az (aynı sayfa) */
  const cards=[];
  const nT=d.topics.length;
  cards.push(h('div',{class:'wr-card a',style:'--d:.3s'},[h('small',{text:'✅ Bitirilen konu'}),h('b',{text:nT?nT+' konu':'Bu hafta konu bitmedi'}),
    h('span',{text:nT?d.topics.slice(0,3).join(' · ')+(nT>3?' · +'+(nT-3)+' daha':''):'Yeni haftada ilk konu seni bekliyor.'})]));
  if(d.rank.length){
    const top=d.rank[0],low=d.rank[d.rank.length-1];
    cards.push(h('div',{class:'wr-card a',style:'--d:.55s'},[h('small',{text:'🔥 En çok çalışılan ders'}),h('b',{text:top.n}),h('span',{text:fmtT(top.m)})]));
    cards.push(h('div',{class:'wr-card a',style:'--d:.8s'},[h('small',{text:'🌱 En az çalışılan ders'}),
      h('b',{text:d.rank.length>1?low.n:'Sadece '+top.n+' çalıştın'}),
      h('span',{text:d.rank.length>1?fmtT(low.m)+(d.untouched?' · '+d.untouched+' derse hiç uğramadın':''):(d.untouched?d.untouched+' ders yeni haftada bekliyor':'')})]));
  }else cards.push(h('div',{class:'wr-card a',style:'--d:.55s'},[h('small',{text:'📚 Dersler'}),h('b',{text:'Bu hafta ders süresi girilmedi'}),h('span',{text:'Sayacı bir derse bağlayınca burada görünür.'})]));
  add(page([A('wr-tag','Haftanın özeti',.05),...cards],hint()));

  /* 7 veda */
  const btns=h('div',{class:'wr-btns a',style:'--d:1.4s'},[h('button',{class:'p',type:'button',text:'Paylaş',onclick:e=>{e.stopPropagation();onShare()}}),h('button',{class:'s',type:'button',text:'Kapat',onclick:e=>{e.stopPropagation();onShare.close()}})]);
  add(page([h('div',{class:'wr-orb z',style:'--d:.1s',text:'👋'}),A('wr-big','Haftaya görüşmek üzere!',.5),A('wr-sub','🔥 '+d.seri+' günlük serin seni bekliyor. Yeni hafta, temiz sayfa.',1),btns]));
  return pg}

function openWrapped(range){
  if(document.querySelector('.wr'))return;
  const d=wkCalc(range.from,range.to);
  const root=h('div',{class:'wr',role:'dialog','aria-modal':'true','aria-label':'Haftalık özet'});
  const share=()=>{if(typeof window.shareWeek==='function')window.shareWeek({min:d.min,top:d.topics.length,seri:d.seri,from:d.from,to:d.to,best:d.best?{k:d.best.k,m:d.best.m}:null,course:d.rank.length?{n:d.rank[0].n,m:d.rank[0].m}:null});else toast('Paylaşmak için ekran görüntüsü alabilirsin')};
  let i=-1,closed=false;
  const close=()=>{if(closed)return;closed=true;root.classList.add('bye');document.removeEventListener('keydown',key);document.body.style.overflow=prev;setTimeout(()=>root.remove(),350)};
  share.close=close;
  const pages=build(d,share),bar=h('div',{class:'wr-bar'},pages.map(()=>h('i')));
  const prev=document.body.style.overflow;document.body.style.overflow='hidden';
  const x=h('button',{class:'wr-x',type:'button','aria-label':'Kapat',text:'✕',onclick:e=>{e.stopPropagation();close()}});
  pages.forEach((p,n)=>{const c=PAL[n%PAL.length];p.node.style.cssText+=`--b1:${c[0]};--b2:${c[1]};--c1:${c[2]};--c2:${c[3]}`;root.append(p.node)});
  root.append(bar,x);
  function go(n){
    if(n<0||n>=pages.length||n===i)return;
    pages.forEach((p,k)=>{p.node.classList.toggle('on',k===n);p.node.classList.toggle('out',k<n)});
    [...bar.children].forEach((b,k)=>b.classList.toggle('d',k<=n));
    i=n;if(pages[n].show)pages[n].show()}
  root.addEventListener('click',e=>{if(e.target.closest('button'))return;const r=root.getBoundingClientRect();(e.clientX-r.left)<r.width*.33?go(i-1):go(i+1)});
  function key(e){if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){e.preventDefault();go(i+1)}else if(e.key==='ArrowLeft')go(i-1);else if(e.key==='Escape')close()}
  document.addEventListener('keydown',key);
  document.body.append(root);go(0)}
/* ---- paylaşım görseli: 1080x1920 (hikâye boyutu) PNG; Firestore yok ---- */
function wrRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrDraw(g,W,H,o,E){
  const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#1a1048');bg.addColorStop(.5,'#4c1d95');bg.addColorStop(1,'#0e7490');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const orb=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
  orb(880,240,560,'rgba(255,196,87,.38)');orb(140,1560,640,'rgba(94,234,212,.30)');orb(560,1000,760,'rgba(236,72,153,.16)');
  g.fillStyle='rgba(255,255,255,.55)';[[120,300,3],[940,520,2.5],[220,860,2],[980,1180,3],[90,1240,2.5],[700,180,2],[420,1690,2.5],[900,1640,3]].forEach(([x,y,r])=>{g.beginPath();g.arc(x,y,r,0,7);g.fill()});
  const T=(s,x,y,sz,wt,col,al)=>{g.font=wt+' '+sz+'px '+E.font;g.fillStyle=col;g.textAlign=al||'left';g.fillText(s,x,y)};
  const fit=(s,max,sz,wt)=>{let z=sz;g.font=wt+' '+z+'px '+E.font;while(g.measureText(s).width>max&&z>22){z-=2;g.font=wt+' '+z+'px '+E.font}return z};
  g.textBaseline='alphabetic';
  if(E.logo){g.save();wrRR(g,90,110,104,104,26);g.clip();g.drawImage(E.logo,90,110,104,104);g.restore()}
  T('Studora',E.logo?222:90,184,56,'800','#fff');
  {const z=fit(E.name,420,34,'600');T(E.name,W-90,180,z,'600','rgba(255,255,255,.75)','right')}
  T('HAFTALIK ÖZET',W/2,420,38,'700','rgba(255,255,255,.7)','center');
  T(E.range,W/2,484,42,'600','rgba(255,255,255,.92)','center');
  T('Bu hafta toplam',W/2,720,46,'600','rgba(255,255,255,.85)','center');
  const big=E.fmtT(o.min),z=fit(big,W-180,190,'800');T(big,W/2,900,z,'800','#fff','center');
  T('çalıştım',W/2,992,54,'700','#ffd166','center');
  const tiles=[['✅','Bitirilen konu',o.top?o.top+' konu':'—',''],['🔥','Gün serisi',(o.seri||0)+' gün',''],
    ['🌟','En yoğun gün',o.best?E.dName(o.best.k):'—',o.best?E.fmtT(o.best.m):''],['📚','En çok çalıştığım ders',o.course?o.course.n:'—',o.course?E.fmtT(o.course.m):'']];
  tiles.forEach((t,i)=>{const x=90+(i%2)*460,y=1100+Math.floor(i/2)*270;
    g.fillStyle='rgba(255,255,255,.12)';wrRR(g,x,y,440,250,34);g.fill();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;g.stroke();
    T(t[0],x+34,y+78,50,'400','#fff');
    {const lz=fit(t[1],370,28,'600');T(t[1],x+34,y+124,lz,'600','rgba(255,255,255,.72)')}
    {const vz=fit(t[2],372,54,'800');T(t[2],x+34,y+186,vz,'800','#fff')}
    if(t[3])T(t[3],x+34,y+228,28,'600','rgba(255,255,255,.7)')});
  T('Sen de çalışmaya başla',W/2,1770,40,'600','rgba(255,255,255,.8)','center');
  T(E.host,W/2,1836,46,'800','#ffd166','center')}
async function shareWeek(o){
  try{
    const E={font:(getComputedStyle(document.documentElement).getPropertyValue('--f-dsp')||'').trim()||'system-ui,-apple-system,"Segoe UI",sans-serif',fmtT,dName,host:location.host||'studora',
      range:dLong(o.from)+' – '+dLong(o.to),name:'',logo:null};
    try{E.name=(FR.prof[me()]&&FR.prof[me()].name)||dec(me())}catch(e){}
    try{await Promise.race([document.fonts&&document.fonts.ready,new Promise(r=>setTimeout(r,1500))])}catch(e){}
    E.logo=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='logo.png'});
    const c=document.createElement('canvas');c.width=1080;c.height=1920;wrDraw(c.getContext('2d'),1080,1920,o,E);
    const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return toast('Görsel oluşturulamadı');
    const f=new File([blob],'studora-haftalik-ozet.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],title:'Haftalık özetim'});return}catch(e){if(e&&e.name==='AbortError')return}}
    const url=URL.createObjectURL(blob);
    if(!document.getElementById('wr-sh-css')){const s=document.createElement('style');s.id='wr-sh-css';s.textContent='.wr-sh{position:fixed;inset:0;z-index:99995;background:rgba(8,6,20,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:16px;color:#fff;text-align:center}.wr-sh img{max-height:70vh;max-width:100%;border-radius:18px;box-shadow:0 14px 40px #0008}.wr-sh .r{display:flex;gap:10px}.wr-sh a,.wr-sh button{padding:12px 22px;border-radius:14px;border:0;font:700 15px inherit;background:#fff;color:#1a1048;text-decoration:none;cursor:pointer}.wr-sh button{background:#ffffff26;color:#fff}.wr-sh small{opacity:.75}';document.head.append(s)}
    const ov=h('div',{class:'wr-sh',role:'dialog','aria-label':'Paylaşım görseli'},[h('img',{src:url,alt:'Haftalık özet görseli'}),h('small',{text:'Görsele basılı tutarak da kaydedebilirsin'}),
      h('div',{class:'r'},[h('a',{href:url,download:'studora-haftalik-ozet.png',text:'İndir'}),h('button',{type:'button',text:'Kapat',onclick:()=>{ov.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}})])]);
    document.body.append(ov);
  }catch(e){toast('Görsel oluşturulamadı')}}
window.shareWeek=shareWeek;
window.openWrapped=openWrapped;

/* ---- test butonu: son 7 günü (bugün dahil) hemen oynatır ---- */
if(TEST_BTN){
  const anchor=document.querySelector('.hm-edit');
  const b=h('button',{type:'button',class:'qc hm-edit wr-test',text:'🧪 Haftalık özeti test et',onclick:()=>openWrapped({from:addD(today(),-6),to:today()})});
  if(anchor)anchor.after(b);
}
})();
