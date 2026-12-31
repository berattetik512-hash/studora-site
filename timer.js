/* Studora 2.0: kronometre halkası (günlük hedef / pomodoro dilimleri) ve tam ekran odak modu.
   Sayaç temalarının (timerthemes.js) sahnesinin üstüne oturur; sayaç mantığı app.js'de (clock, #tgo, #tpz). */
(()=>{
const clockEl=$('#clock');if(!clockEl)return;
const card=clockEl.parentNode;card.classList.add('tcard');
const NS='http://www.w3.org/2000/svg',R=104,C=2*Math.PI*R,POMO=25,SEG=4;
function ringSvg(){
  const s=document.createElementNS(NS,'svg');s.setAttribute('viewBox','0 0 240 240');s.setAttribute('class','tr-svg');s.setAttribute('aria-hidden','true');
  s.innerHTML='<defs><linearGradient id="trg'+(ringSvg.n=(ringSvg.n||0)+1)+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="tr-s1"/><stop offset="1" class="tr-s2"/></linearGradient></defs>'+
    '<g transform="rotate(-90 120 120)"><circle class="tr-track" cx="120" cy="120" r="'+R+'"/><g class="tr-segs"></g><circle class="tr-prog" cx="120" cy="120" r="'+R+'" stroke="url(#trg'+ringSvg.n+')"/></g><circle class="tr-dot" cx="120" cy="16" r="7"/>';
  return s}
/* halka + saat + alt yazı */
const wrap=h('div',{class:'tr'}),sub=h('span',{class:'tr-sub'}),svgA=ringSvg();
clockEl.before(wrap);wrap.append(svgA,h('div',{class:'tr-in'},[clockEl,sub]));
/* Tip 2 aynı saat metnini kullanır. Eksik saat hanesi yalnızca görsel olarak eklenir. */
function wideClock(el){
  const value=el.textContent;
  const prefix=value.startsWith('+')?'':value.length===5?'00:':value.length===7?'0':'';
  if(el.dataset.prefix!==prefix)el.dataset.prefix=prefix;
}
/* tam ekran düğmesi */
const fsBtn=h('button',{type:'button',class:'tr-fs','aria-label':'Tam ekran odak modu',title:'Tam ekran odak'});
fsBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
card.append(fsBtn);

const pomoOn=()=>{const p=$('#pomo');return !!(p&&p.checked)};
const ft=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' saat'):r+' dk'};
function state(){
  const el=runMs()/1000;
  if(pomoOn())return {mode:'p',frac:Math.min(1,el/(POMO*60*SEG))};
  const goal=Math.round((S.dg||4)*60);
  const total=(S.days[today()]||0)+Math.max(0,el/60-runSvMin());
  return {mode:'g',frac:Math.min(1,total/goal)}
}
/* Geri sayım • Saat ve bitiş bildirimi aynı çalışma süresini kullanır. */
function tgCheer(tg){
  try{navigator.vibrate&&navigator.vibrate([90,60,90,60,180])}catch(e){}
  try{const A=window.AudioContext||window.webkitAudioContext;if(A){const a=new A(),t0=a.currentTime;[523.25,659.25,783.99,1046.5].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t0+i*.13);g.gain.linearRampToValueAtTime(.18,t0+i*.13+.02);g.gain.exponentialRampToValueAtTime(.001,t0+i*.13+.5);o.connect(g).connect(a.destination);o.start(t0+i*.13);o.stop(t0+i*.13+.55)});setTimeout(()=>a.close(),1500)}}catch(e){}
  const msg=ft(tg)+' doldu. Ek süre başladı.';
  try{if(typeof notify==='function'&&document.hidden)notify('Geri sayım bitti',msg,'studora-goal')}catch(e){}
}
const dial=StudoraDial.attach(wrap,wrap.querySelector('.tr-in'));
const lastRing=new WeakMap();
function paintRing(svg,st){
  const last=lastRing.get(svg);
  if(last&&last.mode===st.mode&&last.frac===st.frac)return;
  const prog=svg.querySelector('.tr-prog'),segs=svg.querySelector('.tr-segs'),dot=svg.querySelector('.tr-dot');
  /* saniyelik adım gözle seçilmeyecek kadar kısa: geçişi yalnızca büyük değişimde (başlangıç, yeni hedef) aç.
     Hep açık kalınca halka, sayaç çalıştığı sürece her karede yeniden boyanıyordu. */
  const now=performance.now();if(!last||last.mode!==st.mode||C*Math.abs(st.frac-last.frac)>=.8)svg._mv=now;
  const still=now-svg._mv>1000;if(svg._still!==still){svg._still=still;svg.classList.toggle('still',still)}
  if(svg.dataset.m!==st.mode){svg.dataset.m=st.mode;segs.innerHTML='';
    if(st.mode==='p'){const gap=10,len=C/SEG-gap;for(let i=0;i<SEG;i++){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',120);c.setAttribute('cy',120);c.setAttribute('r',R);c.setAttribute('class','tr-seg');c.setAttribute('stroke-dasharray',len+' '+(C-len));c.setAttribute('stroke-dashoffset',-(i*C/SEG+gap/2));segs.append(c)}
      prog.style.display='none'}else prog.style.display=''}
  if(st.mode==='p'){[...segs.children].forEach((c,i)=>{const f=Math.max(0,Math.min(1,st.frac*SEG-i)),len=C/SEG-10;c.style.setProperty('--f',f);c.setAttribute('stroke-dasharray',(len*f)+' '+(C-len*f));c.classList.toggle('done',f>=1);c.classList.toggle('cur',f>0&&f<1)})}
  else{prog.setAttribute('stroke-dasharray',C);prog.setAttribute('stroke-dashoffset',C*(1-st.frac))}
  const a=st.frac*2*Math.PI-Math.PI/2;dot.setAttribute('cx',(120+R*Math.cos(a)).toFixed(2));dot.setAttribute('cy',(120+R*Math.sin(a)).toFixed(2));dot.style.opacity=st.frac>0.004?1:0;
  lastRing.set(svg,st);
}
/* pomodoro dilimlerinin taban halkaları (soluk) */
function trackSegs(svg,on){svg.classList.toggle('pm',on)}
function tick(){
  syncWake();
  if(!S)return;const st=state();paintRing(svgA,st);trackSegs(svgA,st.mode==='p');paintLesson();dial();
  wrap.classList.toggle('run',!!S.run&&!S.pa);wrap.classList.toggle('long',clockEl.textContent.replace(/^\+/,'').length>5);
  if(card.classList.contains('tr-wide'))wideClock(clockEl);
  if(FZ)fzTick(st);
}
/* oturum hedefi varken büyük saat geri sayar: kalan süre (hedef dolunca +fazla süre). Mola ve pomodoro sırasında normal saat. */
const hms=s=>{s=Math.max(0,Math.round(s));const H=Math.floor(s/3600),M=Math.floor(s%3600/60),X=s%60,p=n=>String(n).padStart(2,'0');return H?H+':'+p(M)+':'+p(X):p(M)+':'+p(X)};
{const c0=clock;clock=function(){
  c0();
  if(S)StudoraDial.tick(clockEl,tgCheer);
  tick()
}}
$('#pomo')?.addEventListener('change',()=>{if(S)clock()});
document.addEventListener('visibilitychange',()=>{if(S&&!document.hidden)clock()});

/* ---------- Tam ekran odak modu ---------- */
let FZ=null,lock=null;
// Aynı dersin konu değişikliklerini ve gece yarısı kaydını ders geçişi sayma.
// Tekrar ve soru çözümünde c: seçimi hangi dersin çalışıldığını belirtir.
function lessonKey(s,tp){
  return (s==='tekrar'||s==='x:soru')&&tp?.startsWith('c:')?tp.slice(2):s
}
function lessonLabel(){
  const s=S.run?S.rs:$('#tsub').value;
  const id=lessonKey(s,S.run?S.rt:window.tcPick?.());
  const name=id?lgName(id):'';
  if(!name||!S.run||!S.timerParts?.length)return [name,''];
  let changed=false,ms=0;
  for(const part of timerSegments()){
    if(lessonKey(part.s,part.tp)===id)ms+=part.ms;
    else if(part.ms>0)changed=true
  }
  return [name,changed?': '+hms(Math.floor(ms/1000)):'']
}
function paintLesson(){
  const [name,duration]=lessonLabel();
  for(const el of FZ?[sub,FZ._nm]:[sub]){
    if(!el.firstChild)el.append(h('span'),h('span'));
    stx(el.firstChild,name);stx(el.lastChild,duration)
  }
}
$('#tsub').addEventListener('change',()=>queueMicrotask(()=>{if(S)paintLesson()}));
// Ekran kilidi, tam ekran ve normal sayaç tarafından ortak kullanılır.
const wakeKey='studora.keepScreenOn';
let keepScreen=false,requesting=false,blocked=false,leaving=false;
try{keepScreen=localStorage.getItem(wakeKey)==='1'}catch(e){}
const wakeSupported=!!navigator.wakeLock?.request;
const wantWake=()=>!!(S&&!leaving&&!document.hidden&&(FZ||(keepScreen&&S.run&&!S.pa&&!S.brk)));
function wakeStatus(){
  if(!wakeSupported)return 'Bu tarayıcı ekranı açık tutmayı desteklemiyor.';
  if(blocked&&wantWake())return 'Ekran açık tutulamadı. Pil tasarrufunu kontrol et.';
  if(keepScreen&&lock&&!lock.released)return 'Ekran açık tutuluyor.';
  return 'Sayaç çalışırken bu sekme görünürse ekran kapanmaz.'
}
function paintWake(){
  const hint=$('#wake-status'),fz=FZ?.querySelector('.fz-hint');
  if(hint&&hint.textContent!==wakeStatus())hint.textContent=wakeStatus();
  if(fz)fz.textContent=lock&&!lock.released?'Ekran açık kalır · Esc ile çık':'Esc ile çık'
}
async function syncWake(){
  if(!wantWake()){
    blocked=false;
    if(lock){const old=lock;lock=null;old.release().catch(()=>{});paintWake()}
    return
  }
  if(!wakeSupported||requesting||lock||blocked)return;
  requesting=true;
  try{
    const next=await navigator.wakeLock.request('screen');
    if(!wantWake()){next.release().catch(()=>{});return}
    lock=next;
    next.addEventListener('release',()=>{
      if(lock!==next)return;
      lock=null;blocked=wantWake();paintWake()
    },{once:true})
  }catch(e){blocked=wantWake();if(blocked&&keepScreen)toast(wakeStatus())}
  finally{requesting=false;paintWake()}
}
function toggleWake(value){
  if(!wakeSupported)return toast(wakeStatus());
  keepScreen=value;blocked=false;
  try{localStorage.setItem(wakeKey,value?'1':'0')}catch(e){}
  const cb=$('#keep-screen');if(cb)cb.checked=value;
  syncWake();paintWake()
}
window.timerWake={get on(){return keepScreen&&wakeSupported},supported:wakeSupported,status:wakeStatus,set:toggleWake};
function refreshWake(){blocked=false;syncWake();paintWake()}
document.addEventListener('visibilitychange',refreshWake);
addEventListener('pagehide',()=>{leaving=true;refreshWake()});
addEventListener('pageshow',()=>{leaving=false;refreshWake()});
addEventListener('focus',()=>{if(blocked)refreshWake()});
function fzOpen(){
  if(FZ||!S)return;
  const t=card.dataset.t||'k',bg=[...card.querySelectorAll(':scope>.sw-bg')].pop();
  const scene=h('div',{class:'fz-scene swc','data-t':t});if(bg)scene.append(bg.cloneNode(false));
  const svg=ringSvg(),time=h('div',{class:'fz-time'}),nm=h('div',{class:'fz-subject'});
  const bP=h('button',{type:'button',class:'fz-b'}),bS=h('button',{type:'button',class:'fz-b main'}),bX=h('button',{type:'button',class:'fz-x','aria-label':'Odak modundan çık'});
  bX.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  bP.onclick=()=>{$('#tpz').click();tick()};
  bS.onclick=()=>{$('#tgo').click();tick()};
  bX.onclick=fzClose;
  /* Aynı mola panelini taşı. Seçilen dakika ve süren mola tam ekranda da korunur. */
  const brk=card.querySelector('.brk-row'),anchor=document.createComment('mola');
  if(brk)brk.before(anchor);
  const controls=h('div',{class:'fz-controls'},[h('div',{class:'fz-act'},[bS,bP])]);
  if(brk)controls.append(brk);
  FZ=h('div',{class:'fz','data-t':t,role:'dialog',tabindex:'-1','aria-label':'Odak modu'},[scene,bX,
    h('div',{class:'fz-c'},[h('div',{class:'fz-ring'},[svg,h('div',{class:'fz-in'},[time,nm])]),controls]),
    h('div',{class:'fz-hint',text:'Ekran açık kalır · Esc ile çık'})]);
  FZ._brk=brk;FZ._anchor=anchor;FZ._returnFocus=document.activeElement;
  FZ.classList.toggle('tr-wide',card.classList.contains('tr-wide'));
  FZ._dial=StudoraDial.attach(FZ.querySelector('.fz-ring'),FZ.querySelector('.fz-in'));
  FZ._svg=svg;FZ._time=time;FZ._nm=nm;FZ._bP=bP;FZ._bS=bS;
  document.body.append(FZ);FZ.focus({preventScroll:true});requestAnimationFrame(()=>FZ?.classList.add('on'));
  document.documentElement.classList.add('fz-open');refreshWake();tick();
  addEventListener('keydown',fzKey);
}
function fzKey(e){
  if(!FZ||document.querySelector('.sheet'))return;
  if(e.key==='Escape'){
    const toggle=FZ.querySelector('.mb.open .mb-t');
    if(toggle)toggle.click();else fzClose()
  }else if(e.key===' '&&!/INPUT|TEXTAREA|BUTTON|SELECT/.test(e.target.tagName||'')){
    e.preventDefault();(S.run?$('#tpz'):$('#tgo')).click();tick()
  }
}
function fzClose(){
  if(!FZ)return;
  const f=FZ;FZ=null;
  if(f._brk){f._brk.hidden=false;f._anchor.replaceWith(f._brk)}
  f.classList.remove('on');f.inert=true;
  if(f._returnFocus?.isConnected)f._returnFocus.focus({preventScroll:true});
  setTimeout(()=>f.remove(),350);
  document.documentElement.classList.remove('fz-open');syncWake();removeEventListener('keydown',fzKey)
}
function fzTick(st){
  paintRing(FZ._svg,st);FZ._svg.classList.toggle('pm',st.mode==='p');
  stx(FZ._time,clockEl.textContent);FZ._dial();
  if(FZ.classList.contains('tr-wide'))wideClock(FZ._time);
  FZ.classList.toggle('run',!!S.run&&!S.pa);FZ.classList.toggle('long',FZ._time.textContent.replace(/^\+/,'').length>5);
  stx(FZ._bS,S.run?'Bitir ve Kaydet':'Başlat');FZ._bS.classList.toggle('red',!!S.run);
  FZ._bP.hidden=!S.run||!!S.brk;   /* moladayken iki ayrı devam düğmesi olmasın: "Molayı bitir" zaten var */
  FZ._bP.classList.toggle('resume',!!S.pa);stx(FZ._bP,S.pa?'Devam Et':'Duraklat');
  if(FZ._brk)FZ._brk.hidden=!(S.run||S.brk);
}
fsBtn.onclick=fzOpen;

addEventListener('hashchange',()=>{if(FZ&&location.hash!=='#calisma')fzClose()});
const w0=setInterval(()=>{if(S){clearInterval(w0);tick()}},200);
})();
