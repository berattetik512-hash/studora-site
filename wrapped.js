/* Studora: Haftalık özet 2.0 (hikâye).
   Tüm veri zaten yüklü olan S nesnesinden hesaplanır: Firestore okuma/yazma YOK.
   Açmak için: openWrapped({from:'2026-12-06', to:'2026-12-12'})
   Hikâye kendiliğinden ilerler; basılı tut = durdur, sağa dokun = ileri, sola dokun = geri, aşağı kaydır = kapat. */
(()=>{
const TEST_BTN=false;   /* yayına alırken false yap: test butonu kaybolur */

const css=document.createElement('style');
css.textContent=`
.wr{position:fixed;inset:0;z-index:99990;background:#07051a;color:#fff;font-family:var(--f-dsp,inherit);overflow:hidden;-webkit-user-select:none;user-select:none;touch-action:none;animation:wrIn .55s cubic-bezier(.2,.9,.2,1) both;-webkit-tap-highlight-color:transparent}
.wr.bye{animation:wrOut .4s ease both}
@keyframes wrIn{from{opacity:0;transform:scale(1.06);filter:blur(10px)}to{opacity:1;transform:none;filter:none}}
@keyframes wrOut{to{opacity:0;transform:translateY(8%) scale(.94)}}
.wr-st{position:absolute;inset:0;max-width:560px;margin:0 auto;overflow:hidden}
@media (min-width:600px){.wr-st{inset:18px auto;left:0;right:0;border-radius:28px;box-shadow:0 30px 80px #000a}}
.wr-bar{position:absolute;top:max(10px,env(safe-area-inset-top));left:12px;right:12px;display:flex;gap:4px;z-index:9}
.wr-bar i{flex:1;height:3px;border-radius:3px;background:#ffffff38;overflow:hidden}
.wr-bar b{display:block;height:100%;width:0;background:#fff;border-radius:3px}
.wr-bar i.d b{width:100%}
.wr-bar i.cur b{animation:wrFill var(--t,6s) linear forwards}
.wr.hold .wr-bar i.cur b,.wr.hold .wr-pg.on *,.wr.hold .wr-pg.on::before,.wr.hold .wr-pg.on::after{animation-play-state:paused!important}
@keyframes wrFill{to{width:100%}}
.wr-top{position:absolute;top:max(22px,calc(env(safe-area-inset-top) + 14px));left:14px;right:8px;z-index:9;display:flex;align-items:center;gap:9px;pointer-events:none}
.wr-top img{width:26px;height:26px;border-radius:8px}
.wr-top span{font:700 13.5px/1.1 var(--f-ui,inherit);letter-spacing:.01em;flex:1;text-shadow:0 1px 8px #0006}
.wr-top small{display:block;font-weight:500;opacity:.7;font-size:11.5px;margin-top:2px}
.wr-x,.wr-pz{pointer-events:auto;width:40px;height:40px;border:0;border-radius:50%;background:#ffffff1f;color:#fff;display:grid;place-items:center;cursor:pointer;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.wr-x svg,.wr-pz svg{width:18px;height:18px}
.wr-pz{opacity:0;transform:scale(.6);transition:.25s}.wr.hold .wr-pz{opacity:1;transform:none}

/* sayfalar: dokunulan noktadan açılan daire ile geçiş */
.wr-pg{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:96px 26px 84px;visibility:hidden;background:radial-gradient(120% 90% at 50% 0%,var(--b2),var(--b1));overflow:hidden;--x:50%;--y:50%}
.wr-pg.on{visibility:visible;z-index:2;animation:wrReveal .85s cubic-bezier(.7,0,.15,1) both}
.wr-pg.first.on{animation:none}
.wr-pg.lv{visibility:visible;z-index:1;animation:wrLeave .85s cubic-bezier(.7,0,.15,1) both}
@keyframes wrReveal{from{clip-path:circle(0% at var(--x) var(--y))}to{clip-path:circle(150% at var(--x) var(--y))}}
@keyframes wrLeave{to{transform:scale(.9);filter:brightness(.35) blur(2px)}}
.wr-pg::before,.wr-pg::after{content:"";position:absolute;border-radius:50%;filter:blur(64px);opacity:.75;pointer-events:none;animation:wrDrift 10s ease-in-out infinite alternate}
.wr-pg::before{width:360px;height:360px;left:-120px;top:-80px;background:var(--c1)}
.wr-pg::after{width:420px;height:420px;right:-150px;bottom:-120px;background:var(--c2);animation-delay:-5s}
@keyframes wrDrift{to{transform:translate(70px,60px) scale(1.25)}}
.wr-grain{position:absolute;inset:-50%;opacity:.13;pointer-events:none;z-index:1;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E");animation:wrGrain 1s steps(4) infinite}
@keyframes wrGrain{0%{transform:translate(0,0)}25%{transform:translate(-4%,3%)}50%{transform:translate(3%,-5%)}75%{transform:translate(-2%,-3%)}}
.wr-pg>*{position:relative;z-index:2}
.wr-pg .wr-grain{position:absolute}

/* tipografi */
.wr-tag{font:700 12.5px/1 var(--f-ui,inherit);letter-spacing:.18em;text-transform:uppercase;color:var(--c3);margin-bottom:16px}
.wr-big{font-size:clamp(30px,8.6vw,48px);font-weight:800;line-height:1.06;letter-spacing:-.035em;max-width:520px}
.wr-mega{font-size:clamp(64px,21vw,128px);font-weight:800;line-height:.92;letter-spacing:-.05em;font-variant-numeric:tabular-nums}
.wr-mega small{font-size:.38em;letter-spacing:-.02em;margin-left:.08em;opacity:.9}
.wr-sub{margin-top:16px;font:500 clamp(15px,4.2vw,18px)/1.45 var(--f-ui,inherit);opacity:.86;max-width:420px}
.wr-acc{color:var(--c3)}
.wr .w{display:inline-block;overflow:hidden;vertical-align:top;padding:0 .02em .1em;margin-bottom:-.1em}
.wr .w>span{display:inline-block;transform:translateY(110%) rotate(6deg);transform-origin:0 100%}
.wr-pg.on .w>span{animation:wrWord .8s cubic-bezier(.2,.9,.2,1) both;animation-delay:calc(var(--d,0s) + var(--k,0) * 70ms)}
@keyframes wrWord{to{transform:none}}
.wr .a{opacity:0}
.wr-pg.on .a{animation:wrUp .9s cubic-bezier(.2,.9,.2,1) both;animation-delay:var(--d,.2s)}
@keyframes wrUp{from{opacity:0;transform:translateY(26px)}to{opacity:1;transform:none}}
.wr .z{opacity:0}
.wr-pg.on .z{animation:wrZoom 1s cubic-bezier(.2,1.4,.3,1) both;animation-delay:var(--d,.2s)}
@keyframes wrZoom{from{opacity:0;transform:scale(.3) rotate(-8deg)}to{opacity:1;transform:none}}
.wr-hint{position:absolute!important;bottom:max(26px,env(safe-area-inset-bottom));left:0;right:0;font:600 12.5px var(--f-ui,inherit);opacity:.55;letter-spacing:.04em;animation:wrPulse 2s ease-in-out infinite}
@keyframes wrPulse{50%{opacity:.2}}

/* giriş: kayan dev yazılar */
.wr-mq{position:absolute!important;inset:-20% -40%;display:flex;flex-direction:column;justify-content:center;gap:4px;transform:rotate(-12deg);z-index:1!important;opacity:.9}
.wr-mq div{white-space:nowrap;font-size:clamp(54px,17vw,110px);font-weight:800;letter-spacing:-.04em;line-height:1;animation:wrMq 16s linear infinite}
.wr-mq div:nth-child(even){animation-direction:reverse;-webkit-text-stroke:2px #fff;color:transparent}
.wr-mq div:nth-child(3n){color:var(--c3)}
@keyframes wrMq{from{transform:translateX(-25%)}to{transform:translateX(0)}}
.wr-in-c{background:#0008;backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border-radius:28px;padding:26px 22px;border:1px solid #ffffff22;max-width:400px}

/* karşılaştırma ve küçük kartlar */
.wr-chip{display:inline-flex;align-items:center;gap:6px;margin-top:18px;padding:9px 14px;border-radius:99px;background:#ffffff1f;border:1px solid #ffffff2e;font:700 14px var(--f-ui,inherit)}
.wr-chip svg{width:16px;height:16px}
.wr-chip.up{background:#22c55e33;border-color:#4ade8066;color:#bbf7d0}.wr-chip.dn{background:#f9731633;border-color:#fb923c66;color:#fed7aa}
.wr-eq{display:flex;gap:10px;margin-top:22px;flex-wrap:wrap;justify-content:center}
.wr-eq div{background:#ffffff17;border:1px solid #ffffff26;border-radius:18px;padding:12px 14px;min-width:96px}
.wr-eq b{display:block;font-size:26px;letter-spacing:-.03em}
.wr-eq small{font:600 12px var(--f-ui,inherit);opacity:.75}

/* günler */
.wr-days{display:flex;align-items:flex-end;gap:8px;height:190px;margin-top:30px;width:min(100%,390px)}
.wr-days div{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;height:100%;font:600 12px var(--f-ui,inherit);opacity:.8}
.wr-days b{display:block;width:100%;border-radius:10px 10px 5px 5px;background:#ffffff3a;height:var(--h);margin-bottom:7px;min-height:5px;transform-origin:bottom;transform:scaleY(0)}
.wr-pg.on .wr-days b{animation:wrGrow 1s cubic-bezier(.2,1.3,.3,1) both;animation-delay:var(--d)}
@keyframes wrGrow{to{transform:none}}
.wr-days .top{opacity:1;font-weight:800}
.wr-days .top b{background:linear-gradient(var(--c3),var(--c1));box-shadow:0 0 30px var(--c3)}
.wr-days em{font-style:normal;font-size:11px;opacity:.9;margin-bottom:5px;white-space:nowrap}
.wr-dots{display:flex;gap:8px;margin-top:20px}
.wr-dots i{width:14px;height:14px;border-radius:50%;background:#ffffff26;border:1.5px solid #ffffff40}
.wr-dots i.on{background:var(--c3);border-color:var(--c3);box-shadow:0 0 14px var(--c3)}
.wr-pg.on .wr-dots i{animation:wrZoom .6s cubic-bezier(.2,1.4,.3,1) both;animation-delay:var(--d)}

/* saat kadranı */
.wr-clock{width:min(78vw,300px);margin:6px 0 4px}
.wr-clock line.h{stroke:var(--c3);stroke-width:7;stroke-linecap:round;stroke-dasharray:1;stroke-dashoffset:1}
.wr-pg.on .wr-clock line.h{animation:wrDash .9s cubic-bezier(.2,.9,.2,1) both;animation-delay:var(--d)}
@keyframes wrDash{to{stroke-dashoffset:0}}
.wr-clock text{fill:#fff;opacity:.6;font:700 11px var(--f-ui,sans-serif)}

/* top 5 ders */
.wr-top5{width:min(100%,400px);display:flex;flex-direction:column;gap:10px;margin-top:24px;text-align:left}
.wr-top5>div{display:flex;align-items:center;gap:14px;padding:12px 14px;border-radius:18px;background:#ffffff14;border:1px solid #ffffff1f;position:relative;overflow:hidden}
.wr-top5>div::before{content:"";position:absolute;inset:0;width:var(--w);background:linear-gradient(90deg,var(--sc),transparent);opacity:.35;transform-origin:left;transform:scaleX(0)}
.wr-pg.on .wr-top5>div::before{animation:wrGrowX 1.1s cubic-bezier(.2,.9,.2,1) both;animation-delay:calc(var(--d) + .3s)}
@keyframes wrGrowX{to{transform:none}}
.wr-top5 .n{font-size:30px;font-weight:800;width:28px;text-align:center;letter-spacing:-.04em;position:relative}
.wr-top5 .t{flex:1;min-width:0;position:relative}
.wr-top5 .t b{display:block;font-size:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wr-top5 .t small{font:600 12.5px var(--f-ui,inherit);opacity:.75}
.wr-top5>div:first-child{background:#ffffff26;transform-origin:center}
.wr-top5>div:first-child .n{color:var(--c3);font-size:40px}
.wr-pg.on .wr-top5>div{animation:wrSlide .8s cubic-bezier(.2,1.2,.3,1) both;animation-delay:var(--d)}
@keyframes wrSlide{from{opacity:0;transform:translateX(60px) scale(.95)}to{opacity:1;transform:none}}

/* soru halkası */
.wr-donut{width:150px;height:150px;margin:22px 0 4px;position:relative}
.wr-donut svg{width:100%;height:100%;transform:rotate(-90deg)}
.wr-donut circle{fill:none;stroke-width:4.2}
.wr-donut .bg{stroke:#ffffff22}
.wr-donut .fg{stroke:var(--c3);stroke-linecap:round;stroke-dasharray:var(--v) 100;stroke-dashoffset:var(--v)}
.wr-pg.on .wr-donut .fg{animation:wrDon 1.6s cubic-bezier(.2,.9,.2,1) both;animation-delay:.9s}
@keyframes wrDon{to{stroke-dashoffset:0}}
.wr-donut b{position:absolute;inset:0;display:grid;place-items:center;font-size:34px;letter-spacing:-.04em}
.wr-card{width:min(100%,400px);background:#ffffff17;border:1px solid #ffffff26;border-radius:20px;padding:13px 16px;text-align:left;backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px)}
.wr-card+.wr-card{margin-top:10px}
.wr-card small{display:block;font:700 11.5px var(--f-ui,inherit);letter-spacing:.12em;text-transform:uppercase;opacity:.7}
.wr-card b{display:block;font-size:20px;margin-top:3px;line-height:1.2}
.wr-card span{display:block;font:500 13px var(--f-ui,inherit);opacity:.8;margin-top:3px}

/* konu kağıtları */
.wr-chips{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:24px;max-width:420px}
.wr-chips span{padding:9px 14px;border-radius:14px;background:#fff;color:#1a1040;font:700 14px var(--f-ui,inherit);box-shadow:0 8px 20px #0004;transform:rotate(var(--r))}
.wr-pg.on .wr-chips span{animation:wrDrop .7s cubic-bezier(.2,1.5,.3,1) both;animation-delay:var(--d)}
@keyframes wrDrop{from{opacity:0;transform:translateY(-120px) rotate(calc(var(--r) * -4)) scale(.7)}to{opacity:1;transform:rotate(var(--r))}}

/* seri alevi */
.wr-flame{width:130px;height:160px;margin-bottom:6px;filter:drop-shadow(0 0 30px #ff7a18aa)}
.wr-flame path{transform-origin:50% 100%;animation:wrFlick 1.4s ease-in-out infinite alternate}
.wr-flame path:nth-child(2){animation-duration:1.1s;animation-delay:-.4s}
.wr-flame path:nth-child(3){animation-duration:.9s;animation-delay:-.2s}
@keyframes wrFlick{to{transform:scaleY(1.08) scaleX(.94) skewX(3deg)}}

/* podyum */
.wr-pod{display:flex;align-items:flex-end;gap:10px;margin-top:26px;height:210px}
.wr-pod>div{display:flex;flex-direction:column;align-items:center;gap:8px;width:96px}
.wr-pod .p{width:100%;border-radius:16px 16px 6px 6px;background:#ffffff26;display:grid;place-items:start center;padding-top:10px;font-size:28px;font-weight:800;transform-origin:bottom;transform:scaleY(0)}
.wr-pod .me .p{background:linear-gradient(var(--c3),var(--c1));box-shadow:0 0 40px var(--c3)}
.wr-pod small{font:600 12px var(--f-ui,inherit);max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;opacity:.85}
.wr-pg.on .wr-pod .p{animation:wrGrow 1s cubic-bezier(.2,1.3,.3,1) both;animation-delay:var(--d)}
.wr-pod .av{width:46px;height:46px;border-radius:50%;overflow:hidden;opacity:0}
.wr-pg.on .wr-pod .av{animation:wrZoom .7s cubic-bezier(.2,1.4,.3,1) both;animation-delay:calc(var(--d) + .6s)}

/* kişilik */
.wr-ps{width:220px;height:220px;position:relative;margin-bottom:22px}
.wr-ps svg{position:absolute;inset:0;width:100%;height:100%;animation:wrSpin 22s linear infinite}
.wr-ps svg.b{animation-direction:reverse;animation-duration:30s;opacity:.5}
@keyframes wrSpin{to{transform:rotate(360deg)}}
.wr-ps i{position:absolute;inset:0;display:grid;place-items:center}
.wr-ps i svg{position:static;width:86px;height:86px;animation:none;color:#1a1040}

/* final kart */
.wr-fin{width:min(100%,380px);border-radius:28px;padding:20px 18px 16px;background:linear-gradient(150deg,#ffffff2e,#ffffff0d);border:1px solid #ffffff38;backdrop-filter:blur(16px);-webkit-backdrop-filter:blur(16px);text-align:left;box-shadow:0 24px 60px #0007}
.wr-fin h3{margin:0;font-size:22px;letter-spacing:-.02em}
.wr-fin .r{font:600 12.5px var(--f-ui,inherit);opacity:.7;margin-top:2px}
.wr-fin .ps{display:inline-block;margin-top:10px;padding:6px 12px;border-radius:99px;background:var(--c3);color:#1a1040;font:800 13px var(--f-ui,inherit)}
.wr-fin .g{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:14px}
.wr-fin .g div{background:#00000026;border-radius:14px;padding:10px 12px}
.wr-fin .g small{display:block;font:700 10.5px var(--f-ui,inherit);letter-spacing:.1em;text-transform:uppercase;opacity:.65}
.wr-fin .g b{display:block;font-size:17px;margin-top:2px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wr-btns{display:flex;gap:10px;margin-top:18px;width:min(100%,380px)}
.wr-btns button{flex:1;border:0;border-radius:16px;padding:14px 10px;font:800 15px var(--f-ui,inherit);cursor:pointer}
.wr-btns .p{background:#fff;color:#1a1040}.wr-btns .s{background:#ffffff26;color:#fff}
.wr-next{margin-top:14px;font:600 13px var(--f-ui,inherit);opacity:.75}
.wr-next b{color:var(--c3)}
.wr-conf{position:absolute!important;inset:0;pointer-events:none;z-index:3!important}
.wr-conf i{position:absolute;top:-20px;left:var(--l);width:9px;height:14px;background:var(--c);border-radius:2px;opacity:0}
.wr-pg.on .wr-conf i{animation:wrConf var(--t) cubic-bezier(.3,.6,.5,1) both;animation-delay:var(--d)}
@keyframes wrConf{0%{opacity:1;transform:translateY(0) rotate(0)}100%{opacity:.9;transform:translateY(110vh) rotate(var(--r))}}
.wr-test{display:block;margin:6px auto 0}
@media (prefers-reduced-motion:reduce){.wr,.wr *,.wr *::before,.wr *::after{animation-duration:.01s!important;animation-delay:0s!important;transition-duration:.01s!important}.wr-mq div{animation:none!important}}

.wr-stk{display:flex;width:min(100%,400px);height:22px;border-radius:99px;overflow:hidden;margin:18px 0 10px;gap:3px}
.wr-stk i{display:block;height:100%;border-radius:4px;transform-origin:left;animation:wrStk .9s cubic-bezier(.2,.9,.2,1) both;animation-delay:inherit}
@keyframes wrStk{from{transform:scaleX(0)}}
.wr-leg{display:flex;gap:14px;font:600 13.5px var(--f-ui,inherit);margin-bottom:14px}
.wr-leg i{display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px}
.wr-tip{display:flex;gap:12px;align-items:flex-start}
.wr-tip em{font-style:normal;font-size:26px;line-height:1}
.wr-tip b{font-size:17px}
.wr-cu{margin-top:14px;background:none;border:0;color:#fff;opacity:.85;font:700 14px var(--f-ui,inherit);padding:8px 14px;border-radius:99px;cursor:pointer;text-decoration:underline;text-underline-offset:3px}
`;
document.head.append(css);

/* ---------- veri ---------- */
function wkCalc(from,to){
  const days=[];for(let k=from;k<=to&&days.length<7;k=addD(k,1))days.push(k);
  const per=days.map(k=>({k,m:(S.days&&S.days[k])||0}));
  const min=per.reduce((a,x)=>a+x.m,0);
  let best=null;per.forEach(x=>{if(x.m>0&&(!best||x.m>best.m))best=x});
  const L=(S.log||[]).filter(e=>e.d>=from&&e.d<=to&&e.m>0);
  const sub={};L.forEach(e=>{if(e.s)sub[e.s]=(sub[e.s]||0)+e.m});
  const rank=Object.keys(sub).map(id=>{const sb=SUBJ.find(x=>x.id===id);return sb?{id,n:sb.n,m:sub[id]}:null}).filter(Boolean).sort((a,b)=>b.m-a.m);
  const topics=[];days.forEach(k=>((S.tdn||{})[k]||[]).forEach(id=>{try{topics.push(tname(id))}catch(e){}}));
  let untouched=0;try{untouched=visible().filter(s=>!sub[s.id]).length}catch(e){}
  const q=typeof window.qsWeek==='function'?qsWeek(from,to):null,qAny=!!(S.qs&&S.qs.length);
  /* saat dağılımı: yalnızca kronometre kayıtları (gerçek çalışma saati) */
  const hrs=new Array(24).fill(0),T=L.filter(e=>e.k==='t'&&e.t);
  T.forEach(e=>{const st=e.t-e.m*60000;for(let x=0;x<e.m;x+=5){hrs[new Date(st+x*60000).getHours()]+=Math.min(5,e.m-x)}});
  const sess=T.length,avg=sess?Math.round(T.reduce((a,e)=>a+e.m,0)/sess):0,longest=T.reduce((a,e)=>Math.max(a,e.m),0);
  const act=per.filter(x=>x.m>0).length;
  const wkend=per.filter(x=>{const g=new Date(x.k+'T12:00').getDay();return g===0||g===6}).reduce((a,x)=>a+x.m,0);
  let rp=0;Object.keys(S.rpc||{}).forEach(k=>{if(k>=from&&k<=to)rp+=+S.rpc[k]||0});
  return {days,per,min,best,rank,topics,untouched,seri:(()=>{try{return to>=today()?streak():streakCalc(S.days,S.fzd,new Date(to+'T12:00:00'))}catch(e){return streak()}})(),from,to,q,qAny,hrs,sess,avg,longest,act,wkend,rp}}
const prevMin=(from)=>{let m=0;for(let i=1;i<=7;i++)m+=(S.days&&S.days[addD(from,-i)])||0;return m};

const dName=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{weekday:'long'});
const dShort=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{weekday:'short'});
const dLong=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
const reduce=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches;
const myName=()=>{try{return (FR.prof[me()]&&FR.prof[me()].name)||dec(me())}catch(e){return ''}};
const hm=m=>{m=Math.max(0,Math.round(m));const h=Math.floor(m/60),r=m%60;return h?{v:h,u:'sa',r}:{v:r,u:'dk',r:0}};

function count(el,to,fmt,ms){
  if(reduce()||to<=0){el.textContent=fmt(to);return}
  const t0=performance.now();(function f(t){const p=Math.min(1,(t-t0)/ms),e=1-Math.pow(1-p,4);el.textContent=fmt(Math.round(to*e));if(p<1&&el.isConnected)requestAnimationFrame(f)})(t0)}

/* kelime kelime gelen yazı */
function K(cls,txt,d,tag){const e=h(tag||'div',{class:cls});let k=0;String(txt).split(/(\s+)/).forEach(p=>{if(/^\s+$/.test(p)){e.append(p);return}if(!p)return;const w=h('span',{class:'w',style:'--k:'+(k++)+';--d:'+d+'s'},h('span',{text:p}));e.append(w)});return e}
const A=(cls,txt,d,tag)=>h(tag||'div',{class:cls+' a',style:'--d:'+d+'s',text:txt});
const IC={
  up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M5 12l7-7 7 7"/></svg>',
  dn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M5 12l7 7 7-7"/></svg>',
  x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>',
  pz:'<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4" height="14" rx="1.2"/><rect x="14" y="5" width="4" height="14" rx="1.2"/></svg>'};
const html=(tag,cls,s)=>{const e=h(tag,{class:cls});e.innerHTML=s;return e};

/* çalışma kişiliği */
const PS={
  gece:{n:'Gece Kuşu',d:'Şehir uyurken sen çalışıyorsun. Gecenin sessizliği senin süper gücün.',c:['#0b1033','#27306e','#7c9cff','#c084fc','#e0e7ff'],g:'<path d="M15.5 3.5A8.5 8.5 0 1020.5 15 7 7 0 0115.5 3.5z" fill="currentColor"/>'},
  sabah:{n:'Erken Kuş',d:'Gün doğmadan başlıyorsun. Sabah zihni en taze zihin; tam isabet.',c:['#3a1500','#a34a00','#ffb703','#ff7b54','#fff1c1'],g:'<circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'},
  soru:{n:'Soru Avcısı',d:'Konu anlatımı güzel ama sen sahada öğreniyorsun. Soru soru, net net.',c:['#2a1600','#7a3e00','#ffd166','#ef476f','#fff3c4'],g:'<circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4.5" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/>'},
  derin:{n:'Derin Odakçı',d:'Oturduğunda kalkmıyorsun. Uzun ve kesintisiz oturumlar senin imzan.',c:['#00201a','#00594a','#2dd4bf','#a7f3d0','#ccfbf1'],g:'<path d="M12 3a9 9 0 100 18 9 9 0 000-18zm0 4v5l3.5 2" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'},
  istikrar:{n:'İstikrar Abidesi',d:'Neredeyse her gün masadasın. Başarının sırrı bu: her gün biraz.',c:['#1a0b2e','#4c1d95','#a78bfa','#f472b6','#ede9fe'],g:'<path d="M4 18h16M6 18V10M10 18V7M14 18V9M18 18V5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>'},
  hsonu:{n:'Hafta Sonu Savaşçısı',d:'Hafta içi hayat, hafta sonu savaş. Cumartesi-pazar senin sahnen.',c:['#2b0010','#7f1d3a','#fb7185','#fbbf24','#ffe4e6'],g:'<path d="M12 2.5l2.6 6.2 6.7.5-5.1 4.4 1.6 6.5L12 16.6l-5.8 3.5 1.6-6.5-5.1-4.4 6.7-.5z" fill="currentColor"/>'},
  sprint:{n:'Sprinter',d:'Kısa, hızlı, sık. Pomodoro ruhu sende var; bir de serileri uzat.',c:['#001a2e','#004e7c','#38bdf8','#a3e635','#e0f2fe'],g:'<path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/>'},
  isinma:{n:'Isınma Turunda',d:'Motor ısınıyor. Asıl yarış yeni hafta başlıyor ve sen hazırsın.',c:['#10161f','#1f3b57','#60a5fa','#f9a8d4','#dbeafe'],g:'<path d="M5 19c0-6 3-10 7-14 4 4 7 8 7 14" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M9 19c0-3 1.3-5 3-7 1.7 2 3 4 3 7" fill="currentColor"/>'}};
function persona(d){
  const tot=d.hrs.reduce((a,b)=>a+b,0),sh=(a,b)=>{let s=0;for(let x=a;x!==b;x=(x+1)%24)s+=d.hrs[x];return tot?s/tot:0};
  if(d.min<120)return PS.isinma;
  if(sh(22,5)>=.33)return PS.gece;
  if(sh(5,10)>=.35)return PS.sabah;
  if(d.q&&d.q.n>=300)return PS.soru;
  if(d.avg>=50)return PS.derin;
  if(d.act>=6)return PS.istikrar;
  if(d.min&&d.wkend/d.min>=.5)return PS.hsonu;
  if(d.sess>=8&&d.avg<35)return PS.sprint;
  return d.act>=4?PS.istikrar:PS.derin}

/* ---------- kişiselleştirme (S.wro) ----------
   off: gizlenen sayfalar · tone: m(motive) e(esprili) s(sade) · pal: renk teması · spd: hız çarpanı · goal: haftalık hedef (dk) */
/* Özetin tonu, renk teması, hızı ve hedefi kullanıcının haftasına bakılarak OTOMATİK seçilir (ayar yok).
   Ton: m motive edici · e esprili · s sade · k koç (net, stratejik). Aynı kullanıcı her hafta aynı şeyi görmesin diye hafta numarası da karışır. */
let AUTO=null;
function autoWO(d){const wk=Math.floor(new Date(d.to+'T12:00')/6048e5),seed=(wk*7+String(typeof me==='function'?me():'').length)%97;
  const hrs=d.hrs||[],tot=hrs.reduce((a,b)=>a+b,0),pk=tot?hrs.indexOf(Math.max(...hrs)):-1,night=pk>=21||(pk>=0&&pk<4),morning=pk>=5&&pk<11;
  const prevMin=(()=>{let m=0;for(let i=7;i<14;i++)m+=((S.days||{})[addD(d.to,-i)]||0);return m})(),up=d.min>prevMin*1.15,down=prevMin>0&&d.min<prevMin*.7;
  /* ton */
  let tone;if(d.min<60)tone='m';else if(down)tone=seed%2?'k':'m';else if(d.seri>=7&&up)tone='e';else if(d.min>=1500)tone=seed%3===0?'s':'k';else tone=['m','e','k','s'][seed%4];
  /* renk: gece çalışana derin tonlar, sabahçıya sıcak tonlar; bahçe sevene orman; aksi halde haftaya göre dönüşüm */
  const P=['auto','okyanus','gunbatimi','orman','lavanta','pastel'];
  let pal=night?(seed%2?'lavanta':'okyanus'):morning?(seed%2?'gunbatimi':'pastel'):d.min>=1200?'auto':P[seed%P.length];
  /* hız: dolu haftada biraz daha akıcı, az sayfalı haftada sakin */
  const spd=d.min>=1200?.9:d.min<120?1.15:1;
  /* hedef: kullanıcının günlük hedefinden */
  const goal=Math.round((S.dg||0)*60*7);
  return {off:[],tone,pal,spd,goal}}
const WO=()=>AUTO||{off:[],tone:'m',pal:'auto',spd:1,goal:0};
const tn=(m,e,s_,k)=>{const t=WO().tone;return t==='e'?e:t==='s'?s_:t==='k'?(k||m):m};
const SLIDES=[['toplam','Toplam süre','⏱️'],['gunler','Günlerin','📅'],['saat','Çalışma saatin','🕐'],['dersler','En çok çalıştığın dersler','📚'],['soru','Soru istatistikleri','🎯'],
  ['deneme','Denemeler','📝'],['konular','Bitirilen konular','✅'],['tekrar','Tekrar zorluk haritası','🔁'],['pekistir','Kartlık','🃏'],['seri','Seri','🔥'],
  ['arkadas','Arkadaş sıralaması','🏆'],['hedef','Haftalık hedef','🏁'],['kisilik','Çalışma kişiliğin','✨'],['oneri','Yeni hafta önerileri','💡']];
const PAL={auto:{n:'Her sayfa farklı',c:null},okyanus:{n:'Okyanus',c:['#021b2e','#05506b','#22d3ee','#38bdf8','#a5f3fc']},gunbatimi:{n:'Gün batımı',c:['#2a0a1e','#8a1f4a','#ff8a5b','#ffb86b','#ffe1a8']},
  orman:{n:'Orman',c:['#04190f','#0f5132','#34d399','#a3e635','#d9f99d']},lavanta:{n:'Lavanta',c:['#140b2e','#4a2a8a','#c4b5fd','#f0abfc','#ede9fe']},mono:{n:'Siyah beyaz',c:['#0a0a0a','#2b2b2b','#ffffff','#bdbdbd','#f5f5f5']},
  pastel:{n:'Pastel',c:'pastel'}};
const mixW=(hex,a)=>{const n=parseInt(hex.slice(1),16),r=n>>16,g=n>>8&255,b=n&255,f=x=>Math.round(x+(255-x)*a).toString(16).padStart(2,'0');return '#'+f(r)+f(g)+f(b)};
function palOf(theme){const p=PAL[WO().pal]||PAL.auto;if(!p.c)return theme;if(p.c==='pastel')return [theme[0],theme[1],mixW(theme[2],.45),mixW(theme[3],.45),mixW(theme[4],.3)];return p.c}
let KEY='';

/* ---------- sayfalar ---------- */
function build(d,ctl){
  const pg=[];
  AUTO=autoWO(d);const W=WO();
  const add=(theme,inner,opt)=>{opt=opt||{};if(KEY&&W.off.includes(KEY)){KEY='';return}KEY='';theme=palOf(theme);const s=h('section',{class:'wr-pg'},[h('i',{class:'wr-grain'}),...inner]);
    s.style.cssText+=`--b1:${theme[0]};--b2:${theme[1]};--c1:${theme[2]};--c2:${theme[3]};--c3:${theme[4]}`;pg.push({node:s,dur:(opt.dur||6.5)*(W.spd||1),show:opt.show,fin:opt.fin})};
  const name=myName();
  const P=persona(d);

  /* 0 giriş */
  const mq=h('div',{class:'wr-mq','aria-hidden':'true'},Array.from({length:7},(_,i)=>h('div',{text:(i%2?'HAFTAN · ':'BU HAFTA · ').repeat(6)})));
  add(['#120b2e','#3b0f7a','#ff4ecd','#7c3aed','#ffd166'],[mq,h('div',{class:'wr-in-c'},[A('wr-tag',dLong(d.from)+' – '+dLong(d.to),.3),K('wr-big',(name?'Selam '+name+'.':'Selam.')+' '+tn('Haftan paketlendi.','Haftanın dedikodusu geldi.','Haftalık özetin.','Hafta bitti, şimdi analiz zamanı.'),.45),A('wr-sub',tn('Rakamlar, günler, dersler ve sana özel bir sürpriz… Hazırsan başlayalım.','Kahveni al, rakamlar bu hafta biraz konuşkan.','Bu haftanın sayıları, kısaca.','Ne iyi gitti, ne aksadı, gelecek hafta neye odaklanmalısın: hepsi burada.'),1.3)]),h('div',{class:'wr-hint',text:'Dokun, ilerle · basılı tut, dur'})],{dur:5});

  KEY='toplam';/* 1 toplam süre + geçen haftayla kıyas + eşdeğerler */
  {const t=hm(d.min),num=h('span',{text:'0'}),mega=h('div',{class:'wr-mega z',style:'--d:.55s'},[num,h('small',{text:t.u})]);
   const pm=prevMin(d.from),diff=pm?Math.round((d.min-pm)/pm*100):null;
   const chip=diff==null?(d.min?h('div',{class:'wr-chip a',style:'--d:1.7s',text:'İlk haftanı kayda geçirdin'}):null)
     :html('div','wr-chip a '+(diff>=0?'up':'dn'),IC[diff>=0?'up':'dn']+'<span>Geçen haftaya göre %'+Math.abs(diff)+(diff>=0?' fazla':' az')+'</span>');
   if(chip)chip.style.setProperty('--d','1.7s');
   const eq=d.min>=25?h('div',{class:'wr-eq'},[[Math.floor(d.min/25),'pomodoro'],[(d.min/90).toLocaleString('tr',{maximumFractionDigits:1}),'futbol maçı'],[Math.round(d.min/3.5),'şarkı boyu']].map(([v,l],i)=>h('div',{class:'a',style:'--d:'+(2.1+i*.15)+'s'},[h('b',{text:String(v)}),h('small',{text:l})]))):null;
   const cm=W.goal?(d.min>=W.goal?tn('Hedefini aştın. Helal olsun.','Hedef mi? Onu çoktan geçtik','Haftalık hedef tamamlandı.'):tn('Hedefine %'+Math.round(d.min/W.goal*100)+' yaklaştın.','Hedef seni bekliyor, ayıp oluyor','Hedefin %'+Math.round(d.min/W.goal*100)+'i tamam.'))
     :d.min<60?tn('Küçük başlangıçlar da başlangıçtır.','Isınma turu da sayılır, kimse görmedi','Kısa bir hafta.','Az ama başladın. Gelecek hafta her gün 30 dakika hedefle.'):d.min<600?tn('Sağlam bir tempo tutturdun.','Masa seni özlemedi bu hafta.','Düzenli bir hafta.','Temel kuruldu. Şimdi süreyi %20 artırma zamanı.'):d.min<1200?tn('Ciddi bir hafta geçirdin.','Sandalyen artık senin şeklini aldı.','Yoğun bir hafta.','Bu tempo sınavı kazandırır. Kalite: soru ve tekrarla destekle.'):tn('Efsane bir hafta. Gerçekten.','Kitaplar senden korkmaya başladı.','Çok yoğun bir hafta.','Üst düzey tempo. Uykunu ve molalarını ihmal etme.');
   add(['#04203a','#0b5a7a','#22d3ee','#6366f1','#a3e635'],[A('wr-tag','Bu hafta toplam',.2),mega,K('wr-big',t.r?'ve '+t.r+' dakika çalıştın':'çalıştın',1.1),A('wr-sub',cm,1.5),...(chip?[chip]:[]),...(eq?[eq]:[])],
     {dur:7.5,show:()=>setTimeout(()=>count(num,t.v,x=>String(x),1600),550)})}

  KEY='gunler';/* 2 günler */
  if(d.best){const mx=d.best.m;
    const bars=d.per.map((x,i)=>h('div',{class:x===d.best?'top':''},[...(x===d.best?[h('em',{text:fmtT(x.m)})]:[]),h('b',{style:'--h:'+Math.max(4,Math.round(x.m/mx*150))+'px;--d:'+(.9+i*.1)+'s'}),h('span',{text:dShort(x.k)})]));
    add(['#2a0b16','#82123b','#ff6b6b','#f97316','#ffd166'],[A('wr-tag','Haftanın zirvesi',.15),K('wr-big',dName(d.best.k)+' senin günündü',.3),h('div',{class:'wr-days'},bars),
      h('div',{class:'wr-dots'},d.per.map((x,i)=>h('i',{class:x.m?'on':'',style:'--d:'+(2+i*.08)+'s'}))),A('wr-sub','7 günün '+d.act+' tanesinde masadaydın.',2.4)],{dur:7})}

  KEY='saat';/* 3 saat kadranı */
  {const tot=d.hrs.reduce((a,b)=>a+b,0);if(tot>=30){
    const mx=Math.max(...d.hrs),pk=d.hrs.indexOf(mx);let s='';
    d.hrs.forEach((m,i)=>{const a=(i/24)*Math.PI*2-Math.PI/2,r1=62,r2=62+Math.max(4,m/mx*58),c=Math.cos(a),n=Math.sin(a);
      s+='<line class="h" pathLength="1" style="--d:'+(.8+i*.04).toFixed(2)+'s;opacity:'+(m?1:.18)+'" x1="'+(150+r1*c).toFixed(1)+'" y1="'+(150+r1*n).toFixed(1)+'" x2="'+(150+r2*c).toFixed(1)+'" y2="'+(150+r2*n).toFixed(1)+'"/>'});
    const lab=[['00',150,118],['06',190,154],['12',150,192],['18',110,154]].map(([t,x,y])=>'<text x="'+x+'" y="'+y+'" text-anchor="middle">'+t+'</text>').join('');
    const ck=html('div','wr-clock z','<svg viewBox="0 0 300 300"><circle cx="150" cy="150" r="54" fill="#ffffff12"/>'+s+lab+'</svg>');ck.style.setProperty('--d','.5s');
    const slot=pk<5?'gece yarısından sonra':pk<12?'sabah':pk<17?'öğleden sonra':pk<22?'akşam':'gece';
    add(['#060b24','#1d2a74','#7c9cff','#c084fc','#f0abfc'],[A('wr-tag','Çalışma saatin',.15),ck,K('wr-big','En verimli saatin '+String(pk).padStart(2,'0')+':00',1.4),A('wr-sub','Sen bir '+slot+' insanısın. En çok o saatlerde odaklandın'+(d.longest?'; en uzun oturumun '+fmtT(d.longest)+'.':'.'),2)],{dur:7})}}

  KEY='dersler';/* 4 top dersler */
  if(d.rank.length){const top=d.rank.slice(0,5),mx=top[0].m;
    const rows=top.map((r,i)=>{let c='#a78bfa';try{c=col(r.id)}catch(e){}return h('div',{style:'--d:'+(.7+i*.22)+'s;--w:'+Math.round(r.m/mx*100)+'%;--sc:'+c},[h('span',{class:'n',text:String(i+1)}),h('span',{class:'t'},[h('b',{text:r.n}),h('small',{text:fmtT(r.m)})])])});
    add(['#062414','#14632f','#4ade80','#16a34a','#d9f99d'],[A('wr-tag','Haftanın listesi',.15),K('wr-big',top.length>1?'En çok çalıştığın '+top.length+' ders':'Bu haftanın yıldızı',.3),h('div',{class:'wr-top5'},rows),
      ...(d.untouched?[A('wr-sub',d.untouched+' derse bu hafta hiç uğramadın. Yeni haftada bir şans ver.',2)]:[])],{dur:7.5})}

  KEY='soru';/* 5 soru */
  if(d.q&&d.q.n){const acc=Math.round(d.q.c/d.q.n*100),num=h('span',{text:'0'}),nt=(d.q.c-d.q.w/4).toLocaleString('tr',{maximumFractionDigits:2});
    const ps=Object.entries(d.q.per).map(([k,x])=>({k,n:x.c+x.w+x.b,a:(x.c+x.w+x.b)?x.c/(x.c+x.w+x.b):0})).filter(x=>x.n);
    const most=ps.slice().sort((a,b)=>b.n-a.n)[0],nmq=k=>typeof window.qName==='function'?qName(k):k==='paragraf'?'Paragraf':k?lgName(k):'Genel';
    const don=html('div','wr-donut z','<svg viewBox="0 0 42 42"><circle class="bg" cx="21" cy="21" r="15.9155"/><circle class="fg" cx="21" cy="21" r="15.9155" pathLength="100" style="--v:'+acc+'"/></svg><b>%'+acc+'</b>');don.style.setProperty('--d','.8s');
    add(['#2a1600','#8a4b00','#ffb703','#fb8500','#ffe8a3'],[A('wr-tag','Bu hafta çözdüğün soru',.15),h('div',{class:'wr-mega z',style:'--d:.35s'},[num]),don,
      h('div',{class:'wr-card a',style:'--d:1.8s'},[h('small',{text:'İsabet ve net'}),h('b',{text:d.q.c+' doğru · '+d.q.w+' yanlış'}),h('span',{text:'Net '+nt+(most?' · en çok '+nmq(most.k)+' ('+most.n+')':'')})])],
      {dur:7.5,show:()=>setTimeout(()=>count(num,d.q.n,x=>x.toLocaleString('tr'),1500),350)})}

  KEY='konular';/* 6 konular ve tekrar */
  {const nT=d.topics.length;if(nT||d.rp){
    const chips=d.topics.slice(0,8).map((t,i)=>h('span',{style:'--d:'+(1+i*.12)+'s;--r:'+((i%2?1:-1)*(2+i%3))+'deg',text:t}));
    add(['#1e0b2e','#5b1a8a','#e879f9','#a78bfa','#f5d0fe'],[A('wr-tag','Bitirilenler',.15),h('div',{class:'wr-mega z',style:'--d:.35s',text:String(nT)}),K('wr-big',nT===1?'konuyu bitirdin':'konu bitirdin',.8),
      ...(chips.length?[h('div',{class:'wr-chips'},chips)]:[]),...(nT>8?[A('wr-sub','ve '+(nT-8)+' konu daha',2.2)]:[]),...(d.rp?[A('wr-sub',d.rp+' tekrar yaptın; unutma eğrisini yendin.',2.4)]:[])],{dur:7})}}

  /* yeni: denemeler */
  KEY='deneme';{const D=(S.den||[]).filter(e=>e.d>=d.from&&e.d<=d.to);if(D.length){
    const net=e=>Object.values(e.r||{}).reduce((a,x)=>a+((+x.d||0)-(+x.y||0)/4),0);
    const rows=D.slice().sort((a,b)=>net(b)-net(a)).slice(0,3).map((e,i)=>{const prev=(S.den||[]).filter(x=>x.tp===e.tp&&x.d<d.from);const avg=prev.length?prev.reduce((a,x)=>a+net(x),0)/prev.length:null;const df=avg==null?null:net(e)-avg;
      return h('div',{class:'wr-card a',style:'--d:'+(1.1+i*.25)+'s'},[h('small',{text:e.tp+' · '+dLong(e.d)}),h('b',{text:(e.ad||'Deneme')}),h('span',{text:'Net '+net(e).toLocaleString('tr',{maximumFractionDigits:2})+(df==null?'':' · ortalamana göre '+(df>=0?'+':'−')+Math.abs(df).toLocaleString('tr',{maximumFractionDigits:1}))})])});
    add(['#1b1030','#3f2a7a','#ffd43b','#f783ac','#fff3bf'],[A('wr-tag','Denemeler',.15),h('div',{class:'wr-mega z',style:'--d:.35s',text:String(D.length)}),K('wr-big',D.length===1?'deneme çözdün':'deneme çözdün',.8),...rows],{dur:7})}}
  /* yeni: tekrar zorluk haritası */
  KEY='tekrar';{const R=(S.rpl||[]).filter(e=>e&&e.d>=d.from&&e.d<=d.to);if(R.length>=3){
    const c={k:0,n:0,z:0};R.forEach(e=>{if(c[e.g]!=null)c[e.g]++});const tot=c.k+c.n+c.z||1;
    const tnm=e=>{try{const t=tname(e.id);if(t&&t!=='?')return t}catch(x){}return typeof e.n==='string'?e.n:null};const zz={};R.filter(e=>e.g==='z').forEach(e=>{const n=tnm(e);if(n)zz[n]=(zz[n]||0)+1});const hard=Object.entries(zz).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
    const bar=h('div',{class:'wr-stk a',style:'--d:.9s'},[['k','#4ade80','Kolay'],['n','#fbbf24','Normal'],['z','#f87171','Zor']].map(([k,cl,l])=>h('i',{style:'flex:'+(c[k]||0.0001)+';background:'+cl,title:l})));
    const leg=h('div',{class:'wr-leg a',style:'--d:1.2s'},[['k','#4ade80','Kolay'],['n','#fbbf24','Normal'],['z','#f87171','Zor']].map(([k,cl,l])=>h('span',{},[h('i',{style:'background:'+cl}),l+' '+Math.round(c[k]/tot*100)+'%'])));
    add(['#0c1a1a','#11524f','#5eead4','#fbbf24','#ccfbf1'],[A('wr-tag','Tekrar zorluk haritası',.15),K('wr-big',R.length+' tekrarın %'+Math.round(c.k/tot*100)+'’i kolay geçti',.3),bar,leg,
      ...(hard.length?[h('div',{class:'wr-card a',style:'--d:1.7s'},[h('small',{text:'En çok zorlandıkların'}),h('b',{text:hard.join(' · ')}),h('span',{text:tn('Bunları yeni haftada bir kez daha tekrar et.','Bunlar seni özlemiş, bir uğra','Önerilen tekrar listesi.')})])]:[])],{dur:7})}}
  /* yeni: pekiştir */
  KEY='pekistir';{const P2=(S.fkl||[]).filter(e=>e&&e.d>=d.from&&e.d<=d.to);
    if(P2.length){const ok=P2.reduce((a,e)=>a+e.ok,0),ng=P2.reduce((a,e)=>a+e.ng,0),bl=P2.reduce((a,e)=>a+e.bl,0),tot=ok+ng+bl,acc=Math.round(ok/Math.max(1,tot)*100);
      const num=h('span',{text:'0'});
      add(['#20103a','#6d28d9','#a78bfa','#f0abfc','#ede9fe'],[A('wr-tag','Kartlık',.15),h('div',{class:'wr-mega z',style:'--d:.35s'},[num]),K('wr-big','kart çalıştın',.8),
        h('div',{class:'wr-eq'},[['%'+acc,'doğru'],[String(P2.length),'tur'],[String(ng+bl),'yanlış / boş']].map(([v,l],i)=>h('div',{class:'a',style:'--d:'+(1.4+i*.15)+'s'},[h('b',{text:v}),h('small',{text:l})]))),
        A('wr-sub',tn('Kendini sınamak, tekrar okumaktan çok daha kalıcı öğretir.','Kartlar seni tanıyor artık, selam söylediler.','Kartlık istatistiği.','Yanlış kartları ertesi gün tekrar çalış; kalıcılık orada kazanılır.'),2)],
        {dur:7,show:()=>setTimeout(()=>count(num,tot,x=>String(x),1300),350)})}}
  /* yeni: haftalık hedef */
  KEY='hedef';if(W.goal>0){const pc=Math.min(100,Math.round(d.min/W.goal*100));
    const don=html('div','wr-donut z','<svg viewBox="0 0 42 42"><circle class="bg" cx="21" cy="21" r="15.9155"/><circle class="fg" cx="21" cy="21" r="15.9155" pathLength="100" style="--v:'+pc+'"/></svg><b>%'+pc+'</b>');don.style.setProperty('--d','.6s');
    add(['#0b2014','#166534','#86efac','#facc15','#dcfce7'],[A('wr-tag','Haftalık hedefin',.15),don,K('wr-big',d.min>=W.goal?'Hedef tamam!':fmtT(Math.max(0,W.goal-d.min))+' kaldı',1.2),
      A('wr-sub','Hedef '+fmtT(W.goal)+' · yaptığın '+fmtT(d.min)+(d.min>=W.goal?' · '+tn('Gelecek hafta çıtayı biraz yükseltmeye ne dersin?','Çıtayı yükselt, sıkılırsın yoksa.','Hedef karşılandı.'):''),1.8)],{dur:6.5})}
  KEY='kisilik';/* 9 kişilik */
  {const shp=(n,ro,ri)=>{let p='';for(let i=0;i<n*2;i++){const r=i%2?ri:ro,a=(i*Math.PI/n)-Math.PI/2;p+=(i?'L':'M')+(110+r*Math.cos(a)).toFixed(1)+' '+(110+r*Math.sin(a)).toFixed(1)}return p+'Z'};
    const ps=html('div','wr-ps z','<svg viewBox="0 0 220 220"><path d="'+shp(14,108,92)+'" fill="'+P.c[4]+'"/></svg><svg class="b" viewBox="0 0 220 220"><path d="'+shp(9,104,70)+'" fill="'+P.c[2]+'"/></svg><i><svg viewBox="0 0 24 24">'+P.g+'</svg></i>');ps.style.setProperty('--d','1.1s');
    add([P.c[0],P.c[1],P.c[2],P.c[3],P.c[4]],[A('wr-tag','Bu haftaki çalışma kişiliğin',.2),K('wr-big','Sen bir…',.5),ps,K('wr-big wr-acc',P.n,1.9),A('wr-sub',P.d,2.5)],{dur:8})}

  /* yeni: yeni hafta önerileri */
  KEY='oneri';{const tips=[];
    try{const vis=visible(),sub={};d.rank.forEach(r=>sub[r.id]=1);const un=vis.filter(x=>!sub[x.id]);if(un.length)tips.push(['📌',un[0].n+' dersine bir oturum ayır',un.length>1?'Bu hafta '+un.length+' derse hiç uğramadın; en azından birine 45 dakika ver.':'Bu hafta hiç uğramadığın tek ders bu.'])}catch(e){}
    {const tot=d.hrs.reduce((a,b)=>a+b,0);if(tot>=60){const pk=d.hrs.indexOf(Math.max(...d.hrs));tips.push(['🕐','Zor konuları '+String(pk).padStart(2,'0')+':00 civarına koy','En verimli saatin bu; ağır konuları bu saate planla.'])}}
    try{const due=typeof window.flashWrong==='function'?window.flashWrong():0;if(due)tips.push(['🃏','Kartlık’ta '+due+' kartı tekrar et','Yanlış kartları bir tur daha çalış; kendini sınamak en kalıcı öğrenme yolu.'])}catch(e){}
    try{const R=(S.rpl||[]).filter(e=>e&&e.d>=d.from&&e.d<=d.to&&e.g==='z');if(R.length){let n=null;try{n=tname(R[R.length-1].id)}catch(e){}if(n&&n!=='?')tips.push(['🔁',n+' konusunu yeniden tekrar et','Bu hafta tekrarda zorlandığını işaretledin; kısa bir özet + 10 soru iyi gelir.'])}}catch(e){}
    if(d.rank.length>=3){const tot=d.rank.reduce((a,r)=>a+r.m,0),lo=d.rank[d.rank.length-1];if(lo.m/tot<.08)tips.push(['⚖️',lo.n+' biraz geride kaldı','Bu hafta toplam sürenin sadece %'+Math.max(1,Math.round(lo.m/tot*100))+'’i; dengeyi kur.'])}
    if(d.q&&d.q.n&&d.q.n<100)tips.push(['🎯','Soru sayını artır','Bu hafta '+d.q.n+' soru çözdün; her gün 20 soru haftada 140 eder.']);
    if(!W.goal)tips.push(['🏁','Kendine günlük hedef koy','Ana ekrandaki Bugün kartından günlük hedef seçersen özetin de ona göre hazırlanır.']);
    if(d.act<5)tips.push(['📆','Haftada 5 gün masada ol',d.act+' gün çalıştın; kısa da olsa her gün oturmak seriyi korur.']);
    if(tips.length)add(['#0d1b2a','#1b4965','#62b6cb','#bee9e8','#cae9ff'],[A('wr-tag','Yeni hafta için',.15),K('wr-big',tn('Sana özel '+Math.min(3,tips.length)+' öneri','Ufak tavsiyeler, büyük farklar','Öneriler'),.3),
      ...tips.slice(0,3).map((t,i)=>h('div',{class:'wr-card wr-tip a',style:'--d:'+(1+i*.3)+'s'},[h('em',{art:t[0]}),h('div',{},[h('b',{text:t[1]}),h('span',{text:t[2]})])]))],{dur:8})}
  /* 10 final */
  {const conf=h('div',{class:'wr-conf','aria-hidden':'true'},Array.from({length:36},(_,i)=>h('i',{style:'--l:'+(Math.random()*100).toFixed(1)+'%;--c:'+['#ffd166','#ff6b6b','#4ade80','#38bdf8','#c084fc','#fff'][i%6]+';--d:'+(Math.random()*.9).toFixed(2)+'s;--t:'+(2.2+Math.random()*1.6).toFixed(2)+'s;--r:'+(Math.random()*720-360).toFixed(0)+'deg'})));
    const g=[['Toplam',fmtT(d.min)],['En iyi gün',d.best?dName(d.best.k):'—'],['Bir numara',d.rank[0]?d.rank[0].n:'—'],['Soru',d.q&&d.q.n?d.q.n.toLocaleString('tr'):'—'],['Biten konu',String(d.topics.length)],['Seri',d.seri+' gün']];
    const fin=h('div',{class:'wr-fin a',style:'--d:.5s'},[h('h3',{text:(name?name+' · ':'')+'Haftam'}),h('div',{class:'r',text:dLong(d.from)+' – '+dLong(d.to)}),h('span',{class:'ps',text:P.n}),
      h('div',{class:'g'},g.map(([l,v])=>h('div',{},[h('small',{text:l}),h('b',{text:v})])))]);
    const btns=h('div',{class:'wr-btns a',style:'--d:1.1s'},[h('button',{class:'p',type:'button',text:'Paylaş',onclick:e=>{e.stopPropagation();ctl.share(P)}}),h('button',{class:'s',type:'button',text:'Baştan izle',onclick:e=>{e.stopPropagation();ctl.go(0)}}),h('button',{class:'s',type:'button',text:'Kapat',onclick:e=>{e.stopPropagation();ctl.close()}})]);
    const nx=h('div',{class:'wr-next a',style:'--d:1.5s'},['Sonraki özetin ',h('b',{text:dLong(addD(d.to,7))}),' günü hazır. Şimdiden başla.']);
    
    add(['#0d0a1f','#3a1c71','#d76d77','#7c3aed','#ffd166'],[conf,A('wr-tag','Haftanın özeti',.15),fin,btns,nx],{fin:true})}
  return pg}

/* ---------- oynatıcı ---------- */
function openWrapped(range){
  if(document.querySelector('.wr'))return;
  const d=wkCalc(range.from,range.to);
  const root=h('div',{class:'wr',role:'dialog','aria-modal':'true','aria-label':'Haftalık özet'}),stage=h('div',{class:'wr-st'});root.append(stage);
  let i=-1,closed=false,holdT=0,held=false,px=0,py=0,downAt=0;
  const prevOv=document.body.style.overflow;document.body.style.overflow='hidden';
  const ctl={};
  const close=()=>{if(closed)return;closed=true;root.classList.add('bye');document.removeEventListener('keydown',key);document.removeEventListener('visibilitychange',vis);removeEventListener('popstate',pop);document.body.style.overflow=prevOv;
    if(history.state&&history.state.wr)history.back();setTimeout(()=>root.remove(),400)};
  ctl.close=close;
  ctl.share=P=>{if(typeof window.shareWeek==='function')window.shareWeek({min:d.min,top:d.topics.length,seri:d.seri,from:d.from,to:d.to,best:d.best?{k:d.best.k,m:d.best.m}:null,course:d.rank.length?{n:d.rank[0].n,m:d.rank[0].m}:null,q:d.q&&d.q.n||0,ps:P&&P.n});else toast('Paylaşmak için ekran görüntüsü alabilirsin')};
  const pages=build(d,ctl);
  const bar=h('div',{class:'wr-bar'},pages.map(()=>h('i',{},h('b'))));
  const x=html('button','wr-x',IC.x);x.type='button';x.setAttribute('aria-label','Kapat');x.onclick=e=>{e.stopPropagation();close()};
  const pz=html('span','wr-pz',IC.pz);
  const logo=h('img',{src:'logo.png?v=2',alt:''});
  const top=h('div',{class:'wr-top'},[logo,h('span',{},['Studora',h('small',{text:'Haftalık özet'})]),pz,x]);
  pages.forEach(p=>stage.append(p.node));stage.append(bar,top);
  function go(n,fromX,fromY){
    if(n<0)n=0;if(n>=pages.length||n===i)return;
    const old=pages[i],nw=pages[n];
    pages.forEach(p=>p.node.classList.remove('lv'));
    if(old){old.node.classList.remove('on','first');old.node.classList.add('lv');setTimeout(()=>old.node.classList.remove('lv'),900)}
    nw.node.style.setProperty('--x',(fromX!=null?fromX:50)+'%');nw.node.style.setProperty('--y',(fromY!=null?fromY:50)+'%');
    nw.node.classList.toggle('first',i<0);
    void nw.node.offsetWidth;nw.node.classList.add('on');
    [...bar.children].forEach((b,k)=>{b.classList.toggle('d',k<n);b.classList.remove('cur');if(k===n&&!nw.fin){b.style.setProperty('--t',nw.dur+'s');void b.offsetWidth;b.classList.add('cur')}else if(k===n)b.classList.add('d')});
    i=n;if(nw.show)nw.show();
    try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
  ctl.go=n=>{root.classList.remove('hold');go(n,50,50)};
  bar.addEventListener('animationend',e=>{if(e.target.parentNode&&e.target.parentNode.classList.contains('cur')&&!closed)go(i+1,80,50)});
  /* dokunma: kısa dokunuş = ileri/geri, basılı tutma = durdur, aşağı kaydırma = kapat */
  root.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;px=e.clientX;py=e.clientY;downAt=Date.now();held=false;clearTimeout(holdT);holdT=setTimeout(()=>{held=true;root.classList.add('hold')},220)});
  root.addEventListener('pointermove',e=>{if(!downAt)return;const dy=e.clientY-py;if(dy>0&&Math.abs(e.clientX-px)<dy)stage.style.transform='translateY('+Math.min(dy,240)*.6+'px) scale('+(1-Math.min(dy,240)/2400)+')'});
  root.addEventListener('pointerup',e=>{if(!downAt)return;clearTimeout(holdT);const dy=e.clientY-py,dx=e.clientX-px;downAt=0;stage.style.transform='';
    if(held){held=false;root.classList.remove('hold');return}
    if(dy>110&&Math.abs(dx)<dy){close();return}
    if(e.target.closest('button'))return;
    const r=stage.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width*100,fy=(e.clientY-r.top)/r.height*100;
    if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)){dx<0?go(i+1,100,50):go(i-1,0,50);return}
    fx<30?go(i-1,fx,fy):go(i+1,fx,fy)});
  root.addEventListener('pointercancel',()=>{clearTimeout(holdT);downAt=0;held=false;root.classList.remove('hold');stage.style.transform=''});
  root.addEventListener('contextmenu',e=>e.preventDefault());
  function key(e){if(e.key==='ArrowRight'||e.key===' '||e.key==='Enter'){e.preventDefault();go(i+1,80,50)}else if(e.key==='ArrowLeft')go(i-1,20,50);else if(e.key==='Escape')close()}
  function vis(){root.classList.toggle('hold',document.hidden)}
  function pop(){if(!closed)close()}
  document.addEventListener('keydown',key);document.addEventListener('visibilitychange',vis);
  try{history.pushState({wr:1},'');addEventListener('popstate',pop)}catch(e){}
  document.body.append(root);go(0)}

/* ---------- paylaşım görseli: 1080x1920 (hikâye boyutu) PNG; Firestore yok ---------- */
function wrRR(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrDraw(g,W,H,o,E){
  const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#120b2e');bg.addColorStop(.55,'#4c1d95');bg.addColorStop(1,'#be185d');g.fillStyle=bg;g.fillRect(0,0,W,H);
  const orb=(x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(x-r,y-r,2*r,2*r)};
  orb(900,260,600,'rgba(255,209,102,.40)');orb(120,1580,680,'rgba(34,211,238,.30)');orb(560,980,760,'rgba(255,78,205,.18)');
  g.save();g.translate(W/2,560);g.rotate(-0.21);g.font='800 150px '+E.font;g.textAlign='center';g.strokeStyle='rgba(255,255,255,.10)';g.lineWidth=3;
  for(let r=-2;r<=2;r++)g.strokeText('BU HAFTA · BU HAFTA · BU HAFTA',r%2?80:-80,r*150);g.restore();
  const T=(s,x,y,sz,wt,col,al)=>{g.font=wt+' '+sz+'px '+E.font;g.fillStyle=col;g.textAlign=al||'left';g.fillText(s,x,y)};
  const fit=(s,max,sz,wt)=>{let z=sz;g.font=wt+' '+z+'px '+E.font;while(g.measureText(s).width>max&&z>22){z-=2;g.font=wt+' '+z+'px '+E.font}return z};
  g.textBaseline='alphabetic';
  if(E.logo){g.save();wrRR(g,90,110,104,104,26);g.clip();g.drawImage(E.logo,90,110,104,104);g.restore()}
  T('Studora',E.logo?222:90,184,56,'800','#fff');
  {const z=fit(E.name,420,34,'600');T(E.name,W-90,180,z,'600','rgba(255,255,255,.75)','right')}
  T('HAFTALIK ÖZET',W/2,420,38,'700','rgba(255,255,255,.7)','center');
  T(E.range,W/2,484,42,'600','rgba(255,255,255,.92)','center');
  T('Bu hafta toplam',W/2,700,46,'600','rgba(255,255,255,.85)','center');
  const big=E.fmtT(o.min),z=fit(big,W-180,190,'800');T(big,W/2,880,z,'800','#fff','center');
  T('çalıştım',W/2,968,54,'700','#ffd166','center');
  if(o.ps){g.font='800 40px '+E.font;const tw=g.measureText(o.ps).width+64;g.fillStyle='#ffd166';wrRR(g,(W-tw)/2,1010,tw,72,36);g.fill();T(o.ps,W/2,1060,40,'800','#1a1040','center')}
  const tiles=[['Bitirilen konu',o.top?o.top+' konu':'—','','#c084fc'],['Gün serisi',(o.seri||0)+' gün','','#ff7a18'],
    ['En yoğun gün',o.best?E.dName(o.best.k):'—',o.best?E.fmtT(o.best.m):'','#22d3ee'],[o.q?'Çözülen soru':'En çok çalışılan',o.q?o.q.toLocaleString('tr'):(o.course?o.course.n:'—'),o.q?'':(o.course?E.fmtT(o.course.m):''),'#4ade80']];
  tiles.forEach((t,i)=>{const x=90+(i%2)*460,y=1130+Math.floor(i/2)*270;
    g.fillStyle='rgba(255,255,255,.12)';wrRR(g,x,y,440,250,34);g.fill();g.strokeStyle='rgba(255,255,255,.18)';g.lineWidth=2;g.stroke();
    g.fillStyle=t[3];g.beginPath();g.arc(x+52,y+62,18,0,7);g.fill();
    {const lz=fit(t[0],370,28,'600');T(t[0],x+34,y+130,lz,'600','rgba(255,255,255,.72)')}
    {const vz=fit(t[1],372,54,'800');T(t[1],x+34,y+192,vz,'800','#fff')}
    if(t[2])T(t[2],x+34,y+232,28,'600','rgba(255,255,255,.7)')});
  T('Sen de çalışmaya başla',W/2,1770,40,'600','rgba(255,255,255,.8)','center');
  T(E.host,W/2,1836,46,'800','#ffd166','center')}
async function shareWeek(o){
  try{
    const E={font:(getComputedStyle(document.documentElement).getPropertyValue('--f-dsp')||'').trim()||'system-ui,-apple-system,"Segoe UI",sans-serif',fmtT,dName,host:location.host||'studora',
      range:dLong(o.from)+' – '+dLong(o.to),name:myName()||'',logo:null};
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
    ov.addEventListener('pointerdown',e=>e.stopPropagation());ov.addEventListener('pointerup',e=>e.stopPropagation());
    document.body.append(ov);
  }catch(e){toast('Görsel oluşturulamadı')}}


window.shareWeek=shareWeek;
window.openWrapped=openWrapped;
window.wkPreview=(from,to)=>wkCalc(from,to);

/* ---- test butonu: son 7 günü (bugün dahil) hemen oynatır ---- */
if(TEST_BTN){
  const anchor=document.querySelector('.hm-edit');
  const b=h('button',{type:'button',class:'qc hm-edit wr-test',text:'Haftalık özeti test et',onclick:()=>openWrapped({from:addD(today(),-6),to:today()})});
  if(anchor)anchor.after(b);
}
})();
