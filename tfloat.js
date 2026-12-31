/* Studora: yüzen sayaç. Kronometre kartının KENDİSİ (tema, süre, butonlar) sayfanın üstünde taşınabilir
   bir pencereye alınır; kopya değildir. Konum ve boyut bu cihazda tutulur. Firestore okuma/yazma YOK. */
(()=>{
const clk=document.getElementById('clock');if(!clk)return;
const card=clk.parentNode;
const MIN=.55,MAX=1.8,SIDE=400;   /* SIDE: pencerenin kare kenarı (px) */

const css=document.createElement('style');
css.textContent=`
.tf-card{position:relative}
.tf-open{position:absolute;top:10px;right:10px;z-index:3;width:34px;height:34px;border-radius:11px;display:flex;align-items:center;justify-content:center;background:var(--fill);color:inherit;padding:0}
.swc .tf-open{background:rgba(10,30,45,.42);color:#fff}
.tf-open svg{width:18px;height:18px}
.tf{position:fixed;left:0;top:0;z-index:14;touch-action:none;user-select:none;-webkit-user-select:none;filter:drop-shadow(0 14px 30px rgba(10,8,30,.35))}
.tf-tools{position:absolute;top:8px;right:8px;z-index:5;display:flex;gap:6px}
.tf-tools button{width:30px;height:30px;border-radius:50%;background:rgba(10,20,40,.45);color:#fff;font-size:14px;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0}
.tf-tools button.on{background:rgba(10,20,40,.75)}
.tf-tools button svg{width:16px;height:16px;display:block}
.tf-menu{position:absolute;left:8px;right:8px;top:44px;z-index:6;max-height:calc(100% - 56px);overflow:auto;border-radius:14px;background:var(--bg);color:var(--ink);box-shadow:0 8px 24px rgba(10,8,30,.35)}
.tf-menu .row{min-height:44px!important;padding:6px 12px!important;font-size:13.5px!important;gap:8px}
.tf-menu .row small{font-size:11px!important;line-height:1.25}
.tf-menu .sw{zoom:.8}
.tf-pip .tf-menu{top:40px;left:6px;right:6px;max-height:calc(100% - 48px)}
.tf-pip .tf-chips{top:40px;left:6px;right:6px}
.tf-chips{position:absolute;left:8px;right:8px;top:44px;z-index:6;padding:6px;border-radius:14px;background:var(--bg);color:var(--ink);box-shadow:0 8px 24px rgba(10,8,30,.35)}
.tf-chips .cdt-chips{flex-wrap:wrap!important;overflow:visible!important;margin:0!important;padding:0!important;justify-content:center!important}
.tf-view{position:relative}
.tf-scale{position:absolute;left:0;top:0;transform-origin:0 0}
.tf-scale>.tf-card{margin:0!important;cursor:grab;min-height:var(--tf-side);display:flex;flex-direction:column;justify-content:center;padding-top:44px}
.tf-scale>.tf-card.swc{justify-content:flex-start;padding-top:48px;padding-bottom:64px}
.tf-scale>.tf-card:not(.swc){border:.5px solid var(--sep)}
.tf-size{position:absolute;right:6px;bottom:6px;z-index:4;width:24px;height:24px;border-radius:50%;background:rgba(255,255,255,.12);color:rgba(255,255,255,.8);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;font-size:12px;cursor:nwse-resize;touch-action:none;opacity:.7;transition:opacity .2s}
.tf-size:hover{opacity:1}
/* yüzen pencerede mola: Mola · süre ayarı (⋯) */
.tf-brk{position:absolute;left:10px;top:10px;z-index:5;display:flex;flex-direction:column;align-items:center;gap:0;padding:3px;border-radius:99px;background:rgba(10,14,30,.42);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 0 0 .5px rgba(255,255,255,.14) inset}
.tf-brk[hidden]{display:none}
.tf-brk button{width:30px;height:30px;padding:0;border-radius:50%;display:grid;place-items:center;background:transparent;color:#fff;transition:background .2s,color .2s}
.tf-brk button:hover{background:rgba(255,255,255,.14)}
.tf-brk button svg{width:17px;height:17px}
.tf-brk .tf-bm{height:22px;opacity:.75}
.tf-brk .tf-bm svg{width:15px;height:15px}
.tf-brk.on{background:rgba(255,193,69,.28)}
.tf-brk.on .tf-bmain{color:#ffd166}
.tf-bp{position:absolute;left:52px;top:10px;flex-wrap:wrap;max-width:calc(100% - 62px);z-index:6;display:flex;gap:4px;padding:5px;border-radius:14px;background:rgba(10,14,30,.72);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}
.tf-bp[hidden]{display:none}
.tf-bp button{height:26px;padding:0 9px;white-space:nowrap;border-radius:99px;color:#fff;font-size:11.5px;font-weight:700;background:transparent}
.tf-bp button.on{background:#fff;color:#16122e}
.tf-hold{text-align:center;padding:26px 16px}
html.tf-on #pill{visibility:hidden}
.tf-pip{filter:none}
/* sade görünüm: pencerede yalnızca süre, halka ve başlat düğmesi; tema, mola ve hedef satırları sayfada kalır */
.tf .tf-card .tr-fs,.tf .tf-card .tf-open,.tf .tf-card .tr-goal,.tf .tf-card .tr-sub,.tf .tf-card .brk-row{display:none!important}
.tf-scale>.tf-card.swc{padding-bottom:28px!important}
.tf .tf-card #tgo,.tf .tf-card #tpz{max-width:240px;margin-left:auto;margin-right:auto}
.tf-tools{top:10px;right:10px;gap:4px;padding:4px;border-radius:99px;background:rgba(10,14,30,.38);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}
.tf-tools button{width:32px;height:32px;background:transparent}
.tf-tools button:hover{background:rgba(255,255,255,.14)}
.tf-pip .tf-size{display:none}
.tf-pip .tf-scale>.tf-card{cursor:default}
`;
document.head.append(css);
card.classList.add('tf-card');

const openBtn=h('button',{type:'button',class:'tf-open','aria-label':'Sayacı yüzen pencereye al',title:'Sayacı taşınabilir yap'});
openBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-8 8M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4"/></svg>';
card.append(openBtn);

let F=null,st={x:null,y:null,s:1};
try{Object.assign(st,JSON.parse(localStorage.getItem('tf.pos2')||'{}'))}catch(e){}
const keep=()=>{try{localStorage.setItem('tf.pos2',JSON.stringify(st))}catch(e){}};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));

function layout(){
  if(!F)return;
  if(F.pw){   /* site dışı pencere: kart pencereye sığacak şekilde ortalanır */
    const W=F.pw.innerWidth||340,H=F.pw.innerHeight||340,ch=card.offsetHeight||F.base;
    const s=Math.max(.2,Math.min(W/F.base,H/ch)),vw=Math.round(F.base*s),vh=Math.round(ch*s);
    F.scale.style.width=F.base+'px';F.scale.style.transform='scale('+s+')';
    F.view.style.width=vw+'px';F.view.style.height=vh+'px';F.root.style.width=vw+'px';
    F.root.style.transform='translate('+Math.round((W-vw)/2)+'px,'+Math.round((H-vh)/2)+'px)';
    return;
  }
  st.s=clamp(+st.s||1,MIN,MAX);
  /* ekrana sığmayan pencere küçülür (telefon yan çevrilince alttaki düğme ekranın dışında kalıyordu); seçilen boy değişmez */
  const z=Math.min(st.s,Math.max(MIN,Math.min((innerWidth-16)/F.base,(innerHeight-16)/(card.offsetHeight||F.base)))),w=Math.round(F.base*z);
  F.scale.style.width=F.base+'px';F.scale.style.transform='scale('+z+')';
  F.view.style.width=w+'px';F.view.style.height=Math.round(card.offsetHeight*z)+'px';
  F.root.style.width=w+'px';
  /* pencere yatayda hep ekranda kalır; dikeyde üst kısmı her zaman görünür */
  const rw=F.root.offsetWidth,rh=F.root.offsetHeight;
  st.x=clamp(st.x,Math.min(0,innerWidth-rw),Math.max(0,innerWidth-rw));
  st.y=clamp(st.y,0,Math.max(0,rh+12<=innerHeight?innerHeight-rh-12:innerHeight-90));   /* sığıyorsa tamamı görünür */
  F.root.style.transform='translate('+Math.round(st.x)+'px,'+Math.round(st.y)+'px)';
}

function drag(e,move){
  e.preventDefault();
  const el=e.currentTarget,sx=e.clientX,sy=e.clientY,id=e.pointerId;
  try{el.setPointerCapture(id)}catch(x){}
  const on=ev=>{if(ev.pointerId===id){move(ev.clientX-sx,ev.clientY-sy);layout()}};
  const off=ev=>{if(ev.pointerId!==id)return;el.removeEventListener('pointermove',on);el.removeEventListener('pointerup',off);el.removeEventListener('pointercancel',off);keep()};
  el.addEventListener('pointermove',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);
}
function startMove(e){
  if(!F||F.pw||e.button>0||e.target.closest('button,input,select,a,.tf-size'))return;
  const x=st.x,y=st.y;drag(e,(dx,dy)=>{st.x=x+dx;st.y=y+dy});
}

function open(){
  if(F||!S)return;try{localStorage.setItem('tf.on','1')}catch(e){}
  const r=card.getBoundingClientRect(),base=Math.min(SIDE,card.offsetWidth||SIDE,innerWidth-32),ilk=st.x==null,tel=innerWidth<600||innerHeight<500;
  if(ilk){if(tel)st.s=innerHeight<500?.6:.68;   /* telefonda ilk açılışta küçük ve köşede */
    const w0=base*(+st.s||1);st.x=tel?innerWidth-w0-12:(r.width?r.left+(r.width-base)/2:(innerWidth-base)/2);st.y=tel?Math.max(10,r.top):(r.width?Math.max(10,r.top-50):70)}
  const hold=h('div',{class:'card mt tf-hold'},[h('div',{class:'mut',text:'Sayaç taşınabilir pencerede'}),h('button',{type:'button',class:'btn mt',text:'Buraya geri al',onclick:close})]);
  const chips=null,chipsHome=chips&&h('i',{hidden:''});
  const chipBox=h('div',{class:'tf-chips',hidden:''});
  if(chips){chips.before(chipsHome);chipBox.append(chips)}
  const btn=(t,label,fn)=>h('button',{type:'button',text:t,'aria-label':label,title:label,onclick:fn});
  const pomoRow=null,extra=[];   /* tema ve ayar satırları sayfada kalır */
  for(let n=pomoRow&&pomoRow.nextElementSibling;n&&/Odak modu|Sabitleme modu/.test(n.textContent);n=n.nextElementSibling)extra.push(n);   /* odak ve sabitleme satırları */
  const rowsHome=pomoRow&&h('i',{hidden:''}),menuBox=h('div',{class:'tf-menu',hidden:''});
  if(pomoRow){pomoRow.before(rowsHome);menuBox.append(pomoRow,...extra)}
  const pipBtn=btn('','Sayacı site dışına çıkar',()=>window.tPip&&window.tPip());
  pipBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="11" width="6" height="5" rx="1" fill="currentColor"/></svg>';
  if(window.tPipOK===false)pipBtn.style.display='none';   /* Android uygulamasında site dışı pencere yok */
  const xBtn=btn('','Sayfaya geri al',close);xBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  /* sade araç çubuğu: (ortam sesi) · site dışına çıkar (yalnızca bilgisayarda) · kapat. Tema ve pomodoro ayarları sayfada. */
  const pinB=btn('','Sabitleme modu: sayaç diğer pencerelerin üstünde kalır',()=>{if(!window.tPipPin)return;const v=!window.tPipPinned();window.tPipPin(v);pinB.classList.toggle('on',v);try{toast(v?'Sabitleme açık: sayaç diğer pencerelerin üstünde':'Sabitleme kapalı')}catch(e){}});
  pinB.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 5 3 3v2H7v-2l3-3-1-5zM12 14v6"/></svg>';
  pinB.classList.add('tf-pin');pinB.classList.toggle('on',!!(window.tPipPinned&&window.tPipPinned()));if(!window.tPipPinOK||window.tPipOK===false)pinB.style.display='none';
  const tools=h('div',{class:'tf-tools'},[pinB,xBtn]);   /* site dışına çıkarma yüzen pencereden kaldırıldı */
  /* mola: "Mola" düğmesi seçili süreyle başlatır, ⋯ ile süre seçilir; moladayken "Molayı bitir" */
  const BK='studora_tfbrk',bmin=()=>{try{const v=localStorage.getItem(BK);return v==null?5:+v}catch(e){return 5}};
  const bl=m=>m?m+' dk':'Süresiz';
  const bMain=h('button',{type:'button',class:'tf-bmain'}),bMore=h('button',{type:'button',class:'tf-bm','aria-label':'Mola süresi',title:'Mola süresi'});
  bMore.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 8h12M6 12h12M6 16h12"/></svg>';
  const CUP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 010 5H16"/><path d="M8 3.5c-.6.8.6 1.4 0 2.5M12 3.5c-.6.8.6 1.4 0 2.5"/></svg>';
  const pop=h('div',{class:'tf-bp',hidden:''});
  const paintPop=()=>pop.replaceChildren(...[5,10,15,20,0].map(m=>h('button',{type:'button',class:bmin()===m?'on':'',text:bl(m),onclick:e=>{e.stopPropagation();try{localStorage.setItem(BK,String(m))}catch(x){}pop.hidden=true;paintBrk()}})));
  const brk=h('div',{class:'tf-brk',hidden:''},[bMain,bMore]);
  const paintBrk=()=>{if(!S)return;const on=!!S.brk;brk.hidden=!(S.run||on);bMore.hidden=on;brk.classList.toggle('on',on);
    const k=on?'on':'off';if(bMain.dataset.k!==k){bMain.dataset.k=k;bMain.innerHTML=on?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>':CUP}
    bMain.title=bMain.ariaLabel=on?'Molayı bitir':'Mola ver · '+bl(bmin());if(on)pop.hidden=true};
  bMain.onclick=e=>{e.stopPropagation();if(S.brk){window.molaEnd&&molaEnd()}else{window.molaStart&&molaStart(bmin())}setTimeout(paintBrk,60)};
  bMore.onclick=e=>{e.stopPropagation();paintPop();pop.hidden=!pop.hidden};
  [brk,pop].forEach(x=>['pointerdown','touchstart','mousedown'].forEach(ev=>x.addEventListener(ev,e=>e.stopPropagation())));
  const brkT=setInterval(paintBrk,1000);paintBrk();
  const scale=h('div',{class:'tf-scale'}),size=h('div',{class:'tf-size',text:'⤡','aria-label':'Boyutlandır',title:'Sürükle: boyutlandır · Çift tıkla: asıl boyut'}),view=h('div',{class:'tf-view'},[scale,tools,brk,pop,size]);
  const root=h('div',{class:'tf',role:'group','aria-label':'Taşınabilir sayaç'},[view]);
  root.style.setProperty('--tf-side',base+'px');
  F={root,view,scale,base,hold,chips,chipsHome,pomoRow,extra,rowsHome,brkT};
  card.before(hold);scale.append(card);openBtn.hidden=true;
  document.body.append(root);document.documentElement.classList.add('tf-on');
  /* üstteki üç satırın arasına bir şey girmemeli: Windows uygulamasının paketleyicisi onları birlikte arar */
  if(ilk&&tel){   /* telefonda "Buraya geri al" düğmesinin altında, alttaki kısa yolların üstünde açılır */
    st.y=Math.max(10,hold.lastChild.getBoundingClientRect().bottom+24);
    const alt=innerHeight<500?0:document.querySelector('.say-ls')?.getBoundingClientRect().top||0;
    if(alt>st.y){st.s=clamp((alt-14-st.y)/card.offsetHeight,MIN,st.s);st.x=innerWidth-base*st.s-12}
  }
  card.addEventListener('pointerdown',startMove);
  size.addEventListener('pointerdown',e=>{e.stopPropagation();const s=st.s;drag(e,(dx,dy)=>{st.s=Math.round(clamp(s+(Math.abs(dx)>Math.abs(dy)?dx:dy)/F.base,MIN,MAX)*100)/100})});
  size.addEventListener('dblclick',()=>{st.s=1;layout();keep()});
  if(window.ResizeObserver){F.ro=new ResizeObserver(()=>layout());F.ro.observe(card)}   /* mola satırı, tema vb. yüksekliği değiştirir */
  layout();
}
function close(){
  if(!F)return;if(S)try{localStorage.removeItem('tf.on')}catch(e){}
  if(F.pw){const w=F.pw;pipBack();try{w.close()}catch(e){}}
  const f=F;F=null;clearInterval(f.brkT);
  if(f.ro)f.ro.disconnect();
  card.removeEventListener('pointerdown',startMove);
  f.hold.replaceWith(card);
  if(f.chips){f.chipsHome.replaceWith(f.chips)}
  if(f.rowsHome){f.rowsHome.replaceWith(f.pomoRow);let a=f.pomoRow;f.extra.forEach(x=>{a.after(x);a=x})}   /* ayar satırları sayfadaki yerine döner */
  f.root.remove();openBtn.hidden=false;document.documentElement.classList.remove('tf-on');
}

/* ---- Site dışı pencere (Document Picture-in-Picture): AYNI yüzen pencere, diğer pencerelerin üstünde kalır ---- */
const dOrig={};
function patchDoc(pd){   /* kart başka bir belgeye taşınınca #clock, #tgo vb. aramaları orada da bulunsun */
  const gi=document.getElementById.bind(document),q=document.querySelector.bind(document),qa=document.querySelectorAll.bind(document);
  dOrig.on=true;
  document.getElementById=id=>gi(id)||pd.getElementById(id);
  document.querySelector=s=>q(s)||pd.querySelector(s);
  document.querySelectorAll=s=>{const a=qa(s);return a.length?a:pd.querySelectorAll(s)};
}
function unpatchDoc(){if(!dOrig.on)return;dOrig.on=false;delete document.getElementById;delete document.querySelector;delete document.querySelectorAll}
function syncPip(){
  if(!F||!F.pw)return;const d=F.pw.document,r=document.documentElement;
  d.documentElement.className=r.className;
  ['data-theme','data-dv','lang'].forEach(a=>{const v=r.getAttribute(a);v==null?d.documentElement.removeAttribute(a):d.documentElement.setAttribute(a,v)});
  try{clock()}catch(e){}   /* ana sekme arka plandayken süre yavaşlamasın */
  layout();
}
function pipBack(){
  const f=F;if(!f||!f.pw)return;const w=f.pw;
  clearInterval(f.piv);f.piv=0;F.pw=null;
  unpatchDoc();
  f.root.classList.remove('tf-pip');
  document.body.append(f.root);   /* pencere, sayfadaki yüzen haline döner */
  f.hold.firstChild.textContent='Sayaç taşınabilir pencerede';
  layout();
}
window.tfPip=async function(){
  if(!window.documentPictureInPicture)throw new Error('no-docpip');
  if(!F)open();                       /* önce yüzen pencere (kullanıcı hareketi bu sırada kaybolmaz) */
  if(!F)throw new Error('no-timer');
  if(F.pw)return F.pw;
  const f=F,side=340,ch=card.offsetHeight||F.base;
  const w=await documentPictureInPicture.requestWindow({width:side,height:Math.max(200,Math.round(ch*side/F.base))});
  if(F!==f||w.closed){w.close();throw new DOMException('closed','AbortError')}
  const d=w.document;
  d.title='Studora sayaç';
  const base=d.createElement('base');base.href=location.href;d.head.append(base);
  const m=d.createElement('meta');m.setAttribute('charset','utf-8');d.head.prepend(m);
  document.querySelectorAll('link[rel="stylesheet"],style').forEach(n=>d.head.append(n.cloneNode(true)));
  const ex=d.createElement('style');ex.textContent='html,body{margin:0;height:100%;overflow:hidden;background:var(--bg)}';d.head.append(ex);
  F.pw=w;patchDoc(d);
  F.root.classList.add('tf-pip');
  d.body.append(F.root);              /* gerçek pencere (tema, butonlar, menüler) PiP'e taşınır */
  F.hold.firstChild.textContent='Sayaç ayrı pencerede (diğer pencerelerin üstünde)';
  syncPip();
  F.piv=w.setInterval(syncPip,250);
  w.addEventListener('resize',layout);
  w.addEventListener('pagehide',()=>{if(F&&F.pw===w)pipBack()});
  return w;
};
openBtn.onclick=open;
addEventListener('resize',()=>{if(F){if(F.base>innerWidth-16)F.base=innerWidth-16;layout()}});
/* çıkış yapılınca pencere kapanır (açılışta S kısa süre boş olabilir: yalnızca oturum gerçekten kapandıysa) */
setInterval(()=>{if(F&&!S&&!(window.auth&&auth.currentUser))close()},1000);
/* sayfa yenilenince açık olan yüzen sayaç geri gelir; açılıştaki ilk 90 sn bir şey kapatırsa yeniden açılır */
{const t0=Date.now();const rt=setInterval(()=>{if(Date.now()-t0>90000){clearInterval(rt);return}if(F)return;
  let on=null;try{on=localStorage.getItem('tf.on')}catch(e){}if(on!=='1')return;
  if(typeof S!=='undefined'&&S&&window.auth&&auth.currentUser&&card.isConnected)open()},700)}
})();
