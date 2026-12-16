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
const wrap=h('div',{class:'tr'}),sub=h('div',{class:'tr-sub'}),svgA=ringSvg();
clockEl.before(wrap);wrap.append(svgA,h('div',{class:'tr-in'},[clockEl,sub]));
/* tam ekran düğmesi */
const fsBtn=h('button',{type:'button',class:'tr-fs','aria-label':'Tam ekran odak modu',title:'Tam ekran odak'});
fsBtn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>';
card.append(fsBtn);

const pomoOn=()=>{const p=$('#pomo');return !!(p&&p.checked)};
const ft=m=>{m=Math.max(0,Math.round(m));const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' saat'):r+' dk'};
const mmss=s=>{s=Math.max(0,Math.ceil(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
const loti=()=>h('span',{class:'loti','aria-hidden':'true'},[h('i'),h('i')]);
for(const title of document.querySelectorAll('#p-home .lt,#p-calisma .lt'))title.append(loti());
function state(){
  const run=!!S.run,el=run?((S.pa||Date.now())-S.run)/1000:0,goal=Math.round((S.dg||4)*60),today_=(S.days[today()]||0)+el/60;
  /* oturum hedefi (S.tgt dakika): halka hedefe doğru dolar, süre dolunca kutlama */
  const tg=+S.tgt||0;
  const won=today_>=goal || (run && tg>0 && !pomoOn() && el>=tg*60);
  const pose=S.brk?'sleep':won?'win':run&&S.pa?'sleep':'read';
  const root=document.documentElement;
  if(root.dataset.loti!==pose)root.dataset.loti=pose;
  if(tg>0&&!pomoOn()){const T=tg*60,left=T-el,done=left<=0;
    if(run&&done&&S.tgtHit!==S.run){S.tgtHit=S.run;try{save()}catch(e){}setTimeout(()=>tgCheer(tg),0)}
    return{mode:'g',frac:Math.min(1,el/T),goal:1,done:run&&done,
      txt:!run?'Hedef '+ft(tg)+' · başlatınca geri sayar':done?'Hedef tamam · fazladan çalışıyorsun':'Geri sayım · hedef '+ft(tg)}}
  if(pomoOn()){const k=Math.floor(el/60/POMO),inS=el-k*POMO*60,left=POMO*60-inS;
    return{mode:'p',k,frac:Math.min(SEG,k+inS/(POMO*60))/SEG,txt:run?(k+1)+'. pomodoro · molaya '+mmss(left):'Pomodoro · '+POMO+' dk çalış, 5 dk mola'}}
  const p=Math.min(1,today_/goal);
  return{mode:'g',frac:p,txt:(today_>=goal?'Günlük hedef tamam ✓':'Bugün '+ft(today_)+' · hedefin %'+Math.round(p*100))}}
/* ---------- oturum hedefi seçimi ---------- */
function tgCheer(tg){
  try{navigator.vibrate&&navigator.vibrate([90,60,90,60,180])}catch(e){}
  try{const A=window.AudioContext||window.webkitAudioContext;if(A){const a=new A(),t0=a.currentTime;[523.25,659.25,783.99,1046.5].forEach((f,i)=>{const o=a.createOscillator(),g=a.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(0,t0+i*.13);g.gain.linearRampToValueAtTime(.18,t0+i*.13+.02);g.gain.exponentialRampToValueAtTime(.001,t0+i*.13+.5);o.connect(g).connect(a.destination);o.start(t0+i*.13);o.stop(t0+i*.13+.55)});setTimeout(()=>a.close(),1500)}}catch(e){}
  try{if(typeof notify==='function'&&document.hidden)notify('Hedefe ulaştın','Bu oturumda '+ft(tg)+' çalıştın. İstersen devam et ya da kaydet.','studora-goal')}catch(e){}
  toast('Hedefe ulaştın: '+ft(tg)+'! İstersen devam et, istersen kaydet.');
  const burst=h('div',{class:'tg-burst','aria-hidden':'true'});for(let i=0;i<22;i++)burst.append(h('i',{style:'--a:'+(i*360/22)+'deg;--d:'+(60+Math.random()*60)+'px;--c:'+['#ffd43b','#ff6b6b','#69db7c','#74c0fc','#da77f2'][i%5]}));
  wrap.append(burst);setTimeout(()=>burst.remove(),1400);
  if(S.tgA&&S.run){setTimeout(()=>{if(S.run&&!S.pa)$('#tgo').click()},900)}
}
const goalBtn=h('button',{type:'button',class:'tr-goal'});
wrap.querySelector('.tr-in').append(goalBtn);
const GI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r=".9" fill="currentColor"/></svg>';
function goalPaint(){const tg=+S.tgt||0;goalBtn.innerHTML=GI+'<span>'+(tg?ft(tg)+(S.tgA?' · oto':''):'Hedef koy')+'</span>';goalBtn.classList.toggle('on',!!tg);goalBtn.hidden=pomoOn()}
function goalSheet(){
  const opts=[15,25,30,45,60,90,120];let sel=+S.tgt||0,auto=!!S.tgA;
  openSheet(close=>{
    const chips=h('div',{class:'tg-chips'}),inp=h('input',{type:'number',min:'1',max:'600',inputmode:'numeric',placeholder:'Özel (dk)',class:'tg-in'});
    const cb=h('input',{type:'checkbox',onchange:e=>{auto=e.target.checked}});cb.checked=auto;
    const sw=h('label',{class:'row fr tg-auto'},[h('span',{},['Süre dolunca otomatik bitir',h('small',{class:'mut',style:'display:block;font-size:12.5px',text:'Kapalıysa kutlar, sen devam edersin'})]),h('span',{class:'sw'},[cb,h('i')])]);
    const ic=h('div',{class:'tg-ic'});ic.innerHTML=GI;
    const paint=()=>{chips.replaceChildren(...opts.map(m=>h('button',{type:'button',class:sel===m?'on':'',text:ft(m),onclick:()=>{sel=m;inp.value='';paint()}})))};paint();
    inp.oninput=()=>{const v=Math.round(+inp.value);if(v>0){sel=Math.min(600,v);paint()}};
    if(sel&&!opts.includes(sel))inp.value=sel;
    const ok=()=>{S.tgt=sel||0;S.tgA=auto&&sel?1:0;if(S.run&&S.tgtHit===S.run&&sel*60>((S.pa||Date.now())-S.run)/1000)S.tgtHit=0;save();close();goalPaint();try{clock()}catch(e){}tick();toast(sel?'Hedef: '+ft(sel):'Hedef kaldırıldı')};
    return [shd(close,'Oturum hedefi',ok,'Kaydet'),
      h('div',{class:'tg-hero'},[ic,h('b',{text:'Bu oturumda ne kadar çalışacaksın?'}),h('small',{class:'mut',text:'Halka hedefe doğru dolar; süre dolunca titreşim ve sesle haber veririz.'})]),
      chips,inp,h('div',{class:'grp mt'},[sw]),
      ...(S.tgt?[h('button',{type:'button',class:'btn ghost mt',text:'Hedefi kaldır',onclick:()=>{sel=0;ok()}})]:[])]})}
goalBtn.onclick=e=>{e.stopPropagation();goalSheet()};
function paintRing(svg,st){
  const prog=svg.querySelector('.tr-prog'),segs=svg.querySelector('.tr-segs'),dot=svg.querySelector('.tr-dot');
  if(svg.dataset.m!==st.mode){svg.dataset.m=st.mode;segs.innerHTML='';
    if(st.mode==='p'){const gap=10,len=C/SEG-gap;for(let i=0;i<SEG;i++){const c=document.createElementNS(NS,'circle');c.setAttribute('cx',120);c.setAttribute('cy',120);c.setAttribute('r',R);c.setAttribute('class','tr-seg');c.setAttribute('stroke-dasharray',len+' '+(C-len));c.setAttribute('stroke-dashoffset',-(i*C/SEG+gap/2));segs.append(c)}
      prog.style.display='none'}else prog.style.display=''}
  if(st.mode==='p'){[...segs.children].forEach((c,i)=>{const f=Math.max(0,Math.min(1,st.frac*SEG-i)),len=C/SEG-10;c.style.setProperty('--f',f);c.setAttribute('stroke-dasharray',(len*f)+' '+(C-len*f));c.classList.toggle('done',f>=1);c.classList.toggle('cur',f>0&&f<1)})}
  else{prog.setAttribute('stroke-dasharray',C);prog.setAttribute('stroke-dashoffset',C*(1-st.frac))}
  const a=st.frac*2*Math.PI-Math.PI/2;dot.setAttribute('cx',(120+R*Math.cos(a)).toFixed(2));dot.setAttribute('cy',(120+R*Math.sin(a)).toFixed(2));dot.style.opacity=st.frac>0.004?1:0;
}
/* pomodoro dilimlerinin taban halkaları (soluk) */
function trackSegs(svg,on){svg.classList.toggle('pm',on)}
function tick(){
  syncWake();
  if(!S)return;const st=state();paintRing(svgA,st);trackSegs(svgA,st.mode==='p');sub.textContent=st.txt;goalPaint();wrap.classList.toggle('tg-done',!!st.done);
  wrap.classList.toggle('run',!!S.run&&!S.pa);wrap.classList.toggle('long',clockEl.textContent.length>5);
  if(FZ)fzTick(st);
}
/* oturum hedefi varken büyük saat geri sayar: kalan süre (hedef dolunca +fazla süre). Mola ve pomodoro sırasında normal saat. */
const hms=s=>{s=Math.max(0,Math.round(s));const H=Math.floor(s/3600),M=Math.floor(s%3600/60),X=s%60,p=n=>String(n).padStart(2,'0');return H?H+':'+p(M)+':'+p(X):p(M)+':'+p(X)};
function countdown(){const tg=+S.tgt||0;clockEl.classList.toggle('tcd',false);clockEl.classList.toggle('tcd-over',false);if(!tg||pomoOn()||S.brk)return;
  const el=S.run?((S.pa||Date.now())-S.run)/1000:0,left=tg*60-el;
  clockEl.textContent=left>=0?hms(Math.ceil(left)):'+'+hms(-left);clockEl.classList.add(left>=0?'tcd':'tcd-over')}
{const c0=clock;clock=function(){c0();try{countdown()}catch(e){}try{tick()}catch(e){}}}
window.tgSet=m=>{S.tgt=m;if(S.run&&S.tgtHit===S.run&&m*60>((S.pa||Date.now())-S.run)/1000)S.tgtHit=0;save();try{clock()}catch(e){}};
$('#pomo')&&$('#pomo').addEventListener('change',()=>tick());

/* ---------- Tam ekran odak modu ---------- */
let FZ=null,lock=null;
const subjName=()=>{const ts=$('#tsub'),o=ts&&ts.selectedOptions[0],n=o?o.textContent:'Diğer',k=S&&S.run?S.rt:(($('#tkon')||{}).value||''),tn=typeof tpName==='function'?tpName(k):'';return tn?n+' · '+tn:n};
const subjCol=()=>{const v=S.run?(S.rs||''):(($('#tsub')||{}).value||'');try{return v?col(v):'#8b5cf6'}catch(e){return '#8b5cf6'}};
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
  const t=card.dataset.t||'k',bg=card.querySelector(':scope>.sw-bg');
  const scene=h('div',{class:'fz-scene swc','data-t':t});if(bg)scene.append(bg.cloneNode(true));
  const svg=ringSvg(),time=h('div',{class:'fz-time'}),st=h('div',{class:'fz-sub'}),nm=h('div',{class:'fz-nm'});
  const bP=h('button',{type:'button',class:'fz-b'}),bS=h('button',{type:'button',class:'fz-b main'}),bX=h('button',{type:'button',class:'fz-x','aria-label':'Odak modundan çık'});
  bX.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  bP.onclick=()=>{$('#tpz').click();tick()};
  bS.onclick=()=>{$('#tgo').click();tick()};
  bX.onclick=fzClose;
  /* mola: "Mola" düğmesi seçili süreyle başlatır, ⋯ ile süre seçilir; moladayken "Molayı bitir" (yüzen pencereyle aynı ayar) */
  const BK='studora_tfbrk',bmin=()=>{try{const v=localStorage.getItem(BK);return v==null?5:+v}catch(e){return 5}},bl=m=>m?m+' dk':'Süresiz';
  const CUP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9h12v5a5 5 0 01-5 5H9a5 5 0 01-5-5z"/><path d="M16 10h1.5a2.5 2.5 0 010 5H16"/><path d="M8 3.5c-.6.8.6 1.4 0 2.5M12 3.5c-.6.8.6 1.4 0 2.5"/></svg>';
  const bMain=h('button',{type:'button',class:'fz-bmain'}),bMore=h('button',{type:'button',class:'fz-bm','aria-label':'Mola süresi',title:'Mola süresi'}),pop=h('div',{class:'fz-bp',hidden:''});
  bMore.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 8h12M6 12h12M6 16h12"/></svg>';
  const brk=h('div',{class:'fz-brk',hidden:''},[bMain,bMore]);
  const paintPop=()=>pop.replaceChildren(...[5,10,15,20,0].map(m=>h('button',{type:'button',class:bmin()===m?'on':'',text:bl(m),onclick:e=>{e.stopPropagation();try{localStorage.setItem(BK,String(m))}catch(x){}pop.hidden=true;paintBrk()}})));
  const paintBrk=()=>{if(!S)return;const on=!!S.brk;brk.hidden=!(S.run||on);bMore.hidden=on;brk.classList.toggle('on',on);
    const k=on?'on':'off';if(bMain.dataset.k!==k){bMain.dataset.k=k;bMain.innerHTML=on?'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>':CUP}
    bMain.title=bMain.ariaLabel=on?'Molayı bitir':'Mola ver · '+bl(bmin());if(on)pop.hidden=true};
  bMain.onclick=()=>{if(S.brk){window.molaEnd&&molaEnd()}else{window.molaStart&&molaStart(bmin())}setTimeout(()=>{paintBrk();tick()},60)};
  bMore.onclick=()=>{paintPop();pop.hidden=!pop.hidden};
  FZ=h('div',{class:'fz','data-t':t,role:'dialog','aria-label':'Odak modu'},[scene,loti(),h('div',{class:'fz-glow'}),bX,brk,pop,
    h('div',{class:'fz-c'},[nm,h('div',{class:'fz-ring'},[svg,h('div',{class:'fz-in'},[time,st])]),h('div',{class:'fz-act'},[bP,bS])]),
    h('div',{class:'fz-hint',text:'Ekran açık kalır · Esc ile çık'})]);
  FZ._paintBrk=paintBrk;FZ._svg=svg;FZ._time=time;FZ._st=st;FZ._nm=nm;FZ._bP=bP;FZ._bS=bS;
  document.body.append(FZ);requestAnimationFrame(()=>FZ.classList.add('on'));
  document.documentElement.classList.add('fz-open');refreshWake();tick();
  addEventListener('keydown',fzKey);
}
function fzKey(e){if(e.key==='Escape')fzClose();else if(e.key===' '&&FZ&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){e.preventDefault();(S.run?$('#tpz'):$('#tgo')).click();tick()}}
function fzClose(){if(!FZ)return;const f=FZ;FZ=null;f.classList.remove('on');setTimeout(()=>f.remove(),350);document.documentElement.classList.remove('fz-open');syncWake();removeEventListener('keydown',fzKey)}
function fzTick(st){
  paintRing(FZ._svg,st);FZ._svg.classList.toggle('pm',st.mode==='p');
  FZ._time.textContent=clockEl.textContent;FZ._st.textContent=st.txt;FZ._nm.textContent=subjName();
  FZ.style.setProperty('--fc',subjCol());FZ.classList.toggle('run',!!S.run&&!S.pa);FZ.classList.toggle('long',clockEl.textContent.length>5);
  FZ._bS.textContent=S.run?'Bitir ve kaydet':'Başlat';FZ._bS.classList.toggle('red',!!S.run);
  FZ._bP.hidden=!S.run;FZ._bP.classList.toggle('resume',!!S.pa);FZ._bP.textContent=S.pa?'Devam et':'Duraklat';
  if(FZ._paintBrk)FZ._paintBrk();
}
fsBtn.onclick=fzOpen;

addEventListener('hashchange',()=>{if(FZ&&location.hash!=='#calisma')fzClose()});
const w0=setInterval(()=>{if(S){clearInterval(w0);tick()}},200);
})();
