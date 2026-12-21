/* Included in the site's tfloat.js closure by bundle.py. Keep the real timer
   card, its controls and event handlers when switching WebView2 documents. */
// Kart taşındığında gözlemciyi de görünür pencereye taşı.
function watchSize(f,win){
  f.ro?.disconnect();
  if(win.ResizeObserver){
    f.ro=new win.ResizeObserver(()=>{if(F===f&&card.ownerDocument===win.document)layout()});
    f.ro.observe(card);
  }
}
function moveCard(parent,before=null){
  window.studoraTimerType?.apply();
  if(parent.moveBefore&&parent.isConnected&&card.isConnected&&parent.ownerDocument===card.ownerDocument)
    parent.moveBefore(card,before);
  else parent.insertBefore(card,before);
}
function layout(){
  if(!F)return;
  if(F.pw){   /* site dışı pencere: kart pencereye sığacak şekilde ortalanır */
    if(F.pw.closed)return;
    const W=F.pw.innerWidth,H=F.pw.innerHeight,ch=card.offsetHeight;
    if(!W||!H||!ch||!F.base)return;
    const key=[W,H,ch,F.base].join('/');
    if(F.geometry===key)return;
    F.geometry=key;
    const ratio=Math.round(1000*ch/F.base);
    if(F.winRatio!==ratio){F.winRatio=ratio;window.chrome?.webview?.postMessage('timer-ratio:'+ratio)}
    const s=Math.max(.2,Math.min(W/F.base,H/ch)),vw=Math.round(F.base*s),vh=Math.round(ch*s);
    F.scale.style.width=F.base+'px';F.scale.style.transform='scale('+s+')';
    F.view.style.width=vw+'px';F.view.style.height=vh+'px';F.root.style.width=vw+'px';
    F.root.style.transform='translate('+Math.round((W-vw)/2)+'px,'+Math.round((H-vh)/2)+'px)';
    return;
  }
  st.s=clamp(+st.s||1,MIN,MAX);
  F.scale.style.width=F.base+'px';
  const w=Math.round(F.base*st.s),height=Math.round(card.offsetHeight*st.s);
  F.scale.style.transform='scale('+st.s+')';
  F.view.style.width=w+'px';F.view.style.height=height+'px';
  F.root.style.width=w+'px';
  /* pencere yatayda hep ekranda kalır; dikeyde üst kısmı her zaman görünür */
  const rw=w,rh=height;
  st.x=clamp(st.x,Math.min(0,innerWidth-rw),Math.max(0,innerWidth-rw));
  st.y=clamp(st.y,0,Math.max(0,rh+12<=innerHeight?innerHeight-rh-12:innerHeight-90));   /* sığıyorsa tamamı görünür */
  F.root.style.transform='translate('+Math.round(st.x)+'px,'+Math.round(st.y)+'px)';
}

function drag(e,move){
  e.preventDefault();
  const el=e.currentTarget,sx=e.clientX,sy=e.clientY,id=e.pointerId;
  try{el.setPointerCapture(id)}catch(x){}
  const f=F;let frame=0;
  const flush=()=>{frame=0;if(F===f&&!f.pw)layout()};
  const on=ev=>{
    if(ev.pointerId!==id||F!==f||f.pw)return;
    move(ev.clientX-sx,ev.clientY-sy);
    if(!frame)frame=requestAnimationFrame(flush);
  };
  const off=ev=>{
    if(ev.pointerId!==id)return;
    el.removeEventListener('pointermove',on);el.removeEventListener('pointerup',off);
    el.removeEventListener('pointercancel',off);el.removeEventListener('lostpointercapture',off);
    if(frame){cancelAnimationFrame(frame);flush()}
    keep()
  };
  el.addEventListener('pointermove',on);el.addEventListener('pointerup',off);el.addEventListener('pointercancel',off);el.addEventListener('lostpointercapture',off);
}
// Saat, mola ve duraklatma düğmeleri aynı çizimde güncellenir.
{const prev=clock;clock=function(){prev();F?.paintBrk()}}
window.tfOwnsClock=()=>!!(F?.pw&&!F.pw.closed&&!F.pw.document.hidden);

function startPanel(f,w){
  const d=w.document,r=document.documentElement;
  const attrs=['class','data-theme','data-dv','lang'];
  function syncTheme(){
    for(const name of attrs){
      const value=r.getAttribute(name);
      if(value===d.documentElement.getAttribute(name))continue;
      if(value==null)d.documentElement.removeAttribute(name);
      else d.documentElement.setAttribute(name,value);
    }
  }
  const theme=new MutationObserver(syncTheme);
  theme.observe(r,{attributes:true,attributeFilter:attrs});
  syncTheme();
  let tickId=0,frame=0;
  function tick(){
    if(F!==f||f.pw!==w||!window.tfOwnsClock())return;
    try{
      if(S&&(S.brk||(S.run&&!S.pa)))clock();
    }finally{
      // Geciken kareleri tek tek oynatma. Görünen saniyeyi gerçek zamandan al.
      if(F===f&&f.pw===w&&!w.closed){
        const origin=S&&(S.brkS||S.brk||(!S.pa&&S.run));
        const delay=origin?1000-((Date.now()-origin)%1000+1000)%1000:1000;
        tickId=w.setTimeout(tick,delay+4);
      }
    }
  }
  function resize(){
    if(frame)return;
    frame=w.requestAnimationFrame(()=>{frame=0;if(F===f&&f.pw===w)layout()});
  }
  function visibility(){
    w.clearTimeout(tickId);
    if(!d.hidden){tick();resize()}
  }
  w.addEventListener('resize',resize);
  d.addEventListener('visibilitychange',visibility);
  f.stopPanel=()=>{
    theme.disconnect();f.ro?.disconnect();
    w.removeEventListener('resize',resize);
    d.removeEventListener('visibilitychange',visibility);
    w.clearTimeout(tickId);
    if(frame)w.cancelAnimationFrame(frame);
  };
  watchSize(f,w);
  layout();tick();
}
function pipBack(){
  const f=F;if(!f||!f.pw)return;
  f.stopPanel?.();f.stopPanel=null;f.pw=null;
  unpatchDoc();
  f.root.classList.remove('tf-pip');
  const back=f.root.querySelector('[aria-label="Uygulamaya geri al"]');
  if(back){back.title='Ayrı pencereye çıkar';back.setAttribute('aria-label','Sayacı ayrı pencereye çıkar')}
  window.studoraTimerType?.apply();
  document.body.append(f.root);
  f.hold.firstChild.textContent='Sayaç taşınabilir pencerede';
  watchSize(f,window);layout();
}
async function panelStyles(w){
  const d=w.document;
  d.title='Studora sayaç';
  const base=d.createElement('base');base.href=location.href;d.head.append(base);
  const m=d.createElement('meta');m.setAttribute('charset','utf-8');d.head.prepend(m);
  // Windows'a ilk ölçüyü ancak CSS hazır olduğunda gönder.
  const ready=[];
  for(const n of document.querySelectorAll('link[rel="stylesheet"],style')){
    const copy=n.cloneNode(true);
    if(n.tagName==='LINK')ready.push(new Promise((resolve,reject)=>{
      copy.onload=resolve;
      copy.onerror=()=>reject(Error('Panel CSS: '+n.getAttribute('href')));
    }));
    d.head.append(copy);
  }
  const ex=d.createElement('style');
  ex.textContent='html,body{margin:0;height:100%;overflow:hidden;background:var(--bg)}.tf-pip .tf-scale>.tf-card{cursor:move!important}.tf-pip .tf-view::after{content:"";position:absolute;right:0;bottom:0;width:24px;height:24px;z-index:8;cursor:nwse-resize}';
  d.head.append(ex);
  let timeout;
  try{
    await Promise.race([Promise.all(ready),new Promise((_,reject)=>{
      timeout=setTimeout(()=>reject(Error('Panel CSS timeout')),6000);
    })]);
  }finally{clearTimeout(timeout)}
}
window.tfPip=async function(){
  if(!window.studoraWindowsPanels)throw new Error('no-docpip');
  if(!F)open();
  if(!F)throw new Error('no-timer');
  if(F.pw)return F.pw;
  const f=F,side=400,ch=card.offsetHeight||f.base;
  const w=await studoraWindowsPanels.requestWindow({kind:'timer',width:side,height:Math.max(200,Math.round(ch*side/f.base))});
  try{
    await panelStyles(w);
    if(F!==f||w.closed||studoraWindowsPanels.get('timer')!==w)throw new DOMException('closed','AbortError');
    const d=w.document;
    f.ro?.disconnect();
    f.winRatio=0;f.geometry=null;f.pw=w;patchDoc(d);
    w.addEventListener('pagehide',()=>{if(F===f&&f.pw===w)pipBack()},{once:true});
    const back=f.root.querySelector('[aria-label="Sayacı ayrı pencereye çıkar"]');
    if(back){back.title='Uygulamaya geri al';back.setAttribute('aria-label',back.title)}
    window.studoraTimerType?.apply();
    f.root.classList.add('tf-pip');
    d.body.append(f.root);
    f.hold.firstChild.textContent='Sayaç ayrı pencerede (diğer pencerelerin üstünde)';
    startPanel(f,w);
    window.chrome?.webview?.postMessage('min');
    return w;
  }catch(error){
    if(F===f&&f.pw===w)pipBack();
    if(!w.closed)w.close();
    throw error;
  }
};
