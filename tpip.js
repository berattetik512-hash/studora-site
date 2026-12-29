/* Studora: sayacı site dışına çıkarma. Masaüstü Chrome/Edge: diğer sekme ve uygulamaların üstünde kalan küçük pencere (Document Picture-in-Picture,
   Başlat/Duraklat/Bitir düğmeleriyle). Telefon ve diğer tarayıcılar: süreyi gösteren video penceresi (Picture-in-Picture). Firestore okuma/yazma YOK. */
(()=>{
const clk=document.getElementById('clock');if(!clk)return;
const card=clk.parentNode;
/* Android uygulaması (WebView), telefonlar ve site dışı pencereyi desteklemeyen tarayıcılar: bu özellik gizlenir (site içi yüzen sayaç çalışır) */
const WV=/Android.*(; wv\)|Version\/\d)/.test(navigator.userAgent);
/* telefon ve tabletlerde de kapalı: orada uygulama içi yüzen sayaç yeterli */
const PH=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
const CAN=!WV&&!PH&&!!(window.documentPictureInPicture||document.pictureInPictureEnabled||document.createElement('video').webkitSetPresentationMode);
window.tPipOK=CAN;
const css=document.createElement('style');
css.textContent='.tf-out{right:52px}html.tf-on .tf-out{display:none!important}.tf-out[hidden]{display:none!important}';
document.head.append(css);
const outBtn=h('button',{type:'button',class:'tf-open tf-out','aria-label':'Sayacı site dışına çıkar',title:'Site dışına çıkar: diğer sekme ve uygulamaların üstünde kalır'});
outBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="11" width="6" height="5" rx="1" fill="currentColor"/></svg>';
outBtn.hidden=!CAN;card.append(outBtn);

const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
/* Gösterilecek durum: süre S'den hesaplanır (arka planda yavaşlayan sayfa zamanlayıcısına bağlı değil) */
function snap(){
  if(!S)return null;const now=Date.now(),sel=$('#tsub'),name=sel&&sel.selectedOptions[0]?sel.selectedOptions[0].textContent:'';
  if(S.brk)return{t:mmss(S.brkS?Math.max(0,Math.floor((now-S.brkS)/1000)):Math.max(0,Math.ceil((S.brk-now)/1000))),lab:S.brkS?'Süresiz mola':'Moladasın',go:S.run?'Bitir ve Kaydet':'Başlat',pz:null};
  if(!S.run)return{t:'00:00',lab:name||'Hazır',go:'Başlat',pz:null};
  return{t:(x=>{const H=Math.floor(x/3600),p=n=>String(n).padStart(2,'0');return(H?H+':':'')+p(Math.floor(x%3600/60))+':'+p(x%60)})(Math.floor(((S.pa||now)-S.run)/1000)),lab:(S.pa?'Duraklatıldı':'● Çalışıyor')+(name?' · '+name:''),go:'Bitir ve Kaydet',pz:S.pa?'Devam Et':'Duraklat',run:!S.pa};
}
let act=null,prog=false,unl=false;   /* prog: pencereyi biz kapattık; unl: sayfa yenileniyor/kapanıyor */
addEventListener('pagehide',()=>{unl=true});

/* ---- Masaüstü: gerçek pencere ---- */
async function openDoc(){
  if(window.tfPip){   /* sol taraftaki temalı yüzen pencerenin kendisi dışarı çıkar */
    const w=await window.tfPip();prog=false;
    w.addEventListener('pagehide',()=>{act=null;if(!prog&&!unl&&pin)setPin(false)});
    act=()=>{prog=true;try{w.close()}catch(e){}};
    return;
  }
  const w=await documentPictureInPicture.requestWindow({width:320,height:270}),d=w.document,cs=getComputedStyle(document.documentElement);prog=false;
  d.title='Studora sayaç';
  d.head.innerHTML='<meta charset="utf-8"><style>*{box-sizing:border-box}html,body{margin:0;height:100%}body{background:var(--bg);color:var(--ink);font-family:ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;display:flex;align-items:center;justify-content:center;-webkit-user-select:none;user-select:none}.p{width:100%;padding:14px;text-align:center}.s{font-size:13px;opacity:.75;min-height:18px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.c{font-weight:800;font-variant-numeric:tabular-nums;font-size:clamp(44px,24vw,110px);line-height:1.05;margin:6px 0 12px}.b{display:flex;gap:8px}button{flex:1;border:0;border-radius:14px;padding:12px 8px;font-weight:700;font-size:14px;font-family:inherit;background:var(--fill);color:var(--ink);cursor:pointer}button.g{background:var(--blue);color:var(--on)}button.g.r{background:var(--red)}button.a{flex:0 0 46px;display:grid;place-items:center;padding:0}button.a svg{width:20px;height:20px}button.a.on{color:var(--blue)}</style>';
  d.body.innerHTML='<div class="p"><div class="s"></div><div class="c">00:00</div><div class="b"><button type="button" class="z"></button><button type="button" class="g"></button><button type="button" class="a" title="Ortam sesleri"></button></div></div>';
  const q=s=>d.querySelector(s),lab=q('.s'),tm=q('.c'),z=q('.z'),g=q('.g'),a=q('.a');
  /* ortam sesleri: son karışımı (yoksa ilk ortamı) çalar / durdurur */
  a.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M3 14v-2a9 9 0 0118 0v2"/><rect x="2.5" y="14" width="4.5" height="7" rx="2"/><rect x="17" y="14" width="4.5" height="7" rx="2"/></svg>';
  a.hidden=!window.amb;a.onclick=()=>{const m=window.amb;if(!m)return;m.playing?m.stopAll():m.play()};
  z.onclick=()=>{const b=$('#tpz');b&&b.click()};g.onclick=()=>{const b=$('#tgo');b&&b.click()};
  const upd=()=>{
    const s=snap();if(!s){prog=true;w.close();return}
    ['--bg','--ink','--fill','--blue','--on','--red'].forEach(k=>d.documentElement.style.setProperty(k,cs.getPropertyValue(k).trim()||(k==='--red'?'#e5484d':'')));   /* açık/koyu tema ana sayfayla aynı */
    lab.replaceChildren(...(S.brk?[roomIcon('break'),' ']:[]),s.lab);tm.textContent=s.t;
    z.hidden=!s.pz;z.textContent=s.pz||'';g.textContent=s.go;g.classList.toggle('r',s.go!=='Başlat');if(window.amb)a.classList.toggle('on',window.amb.playing);
  };
  upd();const iv=w.setInterval(upd,250);
  w.addEventListener('pagehide',()=>{clearInterval(iv);act=null;if(!prog&&!unl&&pin)setPin(false)});   /* sabitliyken pencereyi elle kapatmak sabitlemeyi kapatır */
  act=()=>{prog=true;w.close()};
}

/* ---- Telefon ve diğer tarayıcılar: süreyi gösteren video penceresi ---- */
async function openVideo(){
  const cv=document.createElement('canvas');cv.width=480;cv.height=270;const x=cv.getContext('2d');
  const v=document.createElement('video');v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');
  v.style.cssText='position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
  const draw=s=>{const cs=getComputedStyle(document.documentElement),g=k=>cs.getPropertyValue(k).trim();
    x.fillStyle=g('--bg')||'#130f26';x.fillRect(0,0,480,270);x.fillStyle=g('--ink')||'#fff';x.textAlign='center';
    x.globalAlpha=.75;x.font='600 26px system-ui,sans-serif';x.fillText(s?s.lab:'Studora',240,62,450);x.globalAlpha=1;
    x.font='800 128px system-ui,sans-serif';x.fillText(s?s.t:'00:00',240,195,450)};
  draw(snap());v.srcObject=cv.captureStream(5);document.body.append(v);
  let iv=0,ended=false;
  const end=()=>{if(ended)return;ended=true;clearInterval(iv);act=null;v.remove();
    if(navigator.mediaSession){['play','pause'].forEach(a=>{try{navigator.mediaSession.setActionHandler(a,null)}catch(e){}})}};
  try{
    await v.play();
    iv=setInterval(()=>{const s=snap();if(!s){act&&act();return}draw(s)},500);
    v.addEventListener('leavepictureinpicture',end);
    v.addEventListener('webkitpresentationmodechanged',()=>{if(v.webkitPresentationMode!=='picture-in-picture')end()});
    if(navigator.mediaSession){   /* PiP penceresindeki oynat/duraklat düğmesi sayacı durdurur/sürdürür */
      navigator.mediaSession.metadata=new MediaMetadata({title:'Studora sayaç'});
      navigator.mediaSession.setActionHandler('pause',()=>{if(S&&S.run&&!S.pa)$('#tpz').click()});
      navigator.mediaSession.setActionHandler('play',()=>{if(S&&S.run&&S.pa)$('#tpz').click()});
    }
    act=()=>{try{if(document.pictureInPictureElement)document.exitPictureInPicture();else if(v.webkitSetPresentationMode)v.webkitSetPresentationMode('inline')}catch(e){}end()};
    if(v.requestPictureInPicture)await v.requestPictureInPicture();else v.webkitSetPresentationMode('picture-in-picture');
  }catch(e){end();throw e}
}

let pending=false;
async function launch(){
  if(pending)return;
  pending=true;
  try{
    if(window.documentPictureInPicture)await openDoc();
    else await openVideo()
  }finally{pending=false}
}
async function open(){
  if(act||!S||!CAN)return;
  try{
    await launch()
  }catch(e){
    if(pin)setPin(false);
    if(e.name==='AbortError')return;
    if(document.querySelector('.tf')){
      console.warn('PiP',e);
      toast('Ayrı pencere açılamadı. Sayaç burada çalışmaya devam ediyor.')
    }else{console.warn('PiP',e);toast('Pencere açılamadı. Chrome veya Edge’i güncel tut')}
  }
}
function go(){if(act){pin?setPin(false):act();return}open()}

/* ---- Sabitleme modu: açıkken pencere hemen açılır, Başlat'a basınca (ya da sayaç çalışırken sayfada ilk tıklamada) kendiliğinden yeniden açılır ---- */
let pin=false;try{pin=localStorage.getItem('tpip.pin')==='1'}catch(e){}
const pcb=h('input',{type:'checkbox'});pcb.checked=pin;
const pinRow=h('label',{class:'row fr'},[h('span',{},[roomIcon('pin'),' Sabitleme modu',h('small',{class:'mut',style:'display:block;font-size:13px',text:'Sayaç diğer pencerelerin üstünde sabit kalır'})]),h('span',{class:'sw'},[pcb,h('i')])]);
pinRow.style.display='none';   /* sabitleme yalnızca yüzen penceredeki düğmeden açılır */
window.tPipPinOK=CAN;
{const pr=$('#pomo')&&$('#pomo').closest('.row');if(pr)pr.after(pinRow)}
function setPin(v){if(!CAN)v=false;pin=v;pcb.checked=v;document.querySelector('.tf-pin')?.classList.toggle('on',v);try{localStorage.setItem('tpip.pin',v?'1':'0')}catch(e){}if(v&&!act)open();else if(!v&&act)act()}
pcb.onchange=()=>setPin(pcb.checked);
document.addEventListener('click',e=>{if(!pin||act||pending||!S||e.target.closest?.('.tf-tools,.tf-out'))return;if(S.run||(e.target.closest&&e.target.closest('#tgo')))open()},true);
window.tPip=go;outBtn.onclick=go;
window.tPipPin=v=>setPin(v);window.tPipPinned=()=>pin;
})();
