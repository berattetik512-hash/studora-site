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
function state(){
  const run=!!S.run,el=run?((S.pa||Date.now())-S.run)/1000:0,goal=Math.round((S.dg||4)*60),today_=(S.days[today()]||0)+el/60;
  if(pomoOn()){const k=Math.floor(el/60/POMO),inS=el-k*POMO*60,left=POMO*60-inS;
    return{mode:'p',k,frac:Math.min(SEG,k+inS/(POMO*60))/SEG,txt:run?(k+1)+'. pomodoro · molaya '+mmss(left):'Pomodoro · '+POMO+' dk çalış, 5 dk mola'}}
  const p=Math.min(1,today_/goal);
  return{mode:'g',frac:p,txt:(today_>=goal?'Günlük hedef tamam 🎉':'Bugün '+ft(today_)+' · hedefin %'+Math.round(p*100))}}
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
  if(!S)return;const st=state();paintRing(svgA,st);trackSegs(svgA,st.mode==='p');sub.textContent=st.txt;
  wrap.classList.toggle('run',!!S.run&&!S.pa);wrap.classList.toggle('long',clockEl.textContent.length>5);
  if(FZ)fzTick(st);
}
{const c0=clock;clock=function(){c0();try{tick()}catch(e){}}}
$('#pomo')&&$('#pomo').addEventListener('change',()=>tick());

/* ---------- Tam ekran odak modu ---------- */
let FZ=null,lock=null;
const subjName=()=>{const ts=$('#tsub'),o=ts&&ts.selectedOptions[0],n=o?o.textContent:'Genel',k=S&&S.run?S.rt:(($('#tkon')||{}).value||''),tn=typeof tpName==='function'?tpName(k):'';return tn?n+' · '+tn:n};
const subjCol=()=>{const v=S.run?(S.rs||''):(($('#tsub')||{}).value||'');try{return v?col(v):'#8b5cf6'}catch(e){return '#8b5cf6'}};
async function wake(on){try{if(on&&'wakeLock' in navigator){lock=await navigator.wakeLock.request('screen')}else if(lock){await lock.release();lock=null}}catch(e){}}
function fzOpen(){
  if(FZ||!S)return;
  const t=card.dataset.t||'k',bg=card.querySelector(':scope>.sw-bg');
  const scene=h('div',{class:'fz-scene'+(t!=='k'?' swc':''),'data-t':t});if(bg)scene.append(bg.cloneNode(true));
  const svg=ringSvg(),time=h('div',{class:'fz-time'}),st=h('div',{class:'fz-sub'}),nm=h('div',{class:'fz-nm'});
  const bP=h('button',{type:'button',class:'fz-b'}),bS=h('button',{type:'button',class:'fz-b main'}),bX=h('button',{type:'button',class:'fz-x','aria-label':'Odak modundan çık'});
  bX.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  bP.onclick=()=>{$('#tpz').click();tick()};
  bS.onclick=()=>{$('#tgo').click();tick()};
  bX.onclick=fzClose;
  FZ=h('div',{class:'fz','data-t':t,role:'dialog','aria-label':'Odak modu'},[scene,h('div',{class:'fz-glow'}),bX,
    h('div',{class:'fz-c'},[nm,h('div',{class:'fz-ring'},[svg,h('div',{class:'fz-in'},[time,st])]),h('div',{class:'fz-act'},[bP,bS])]),
    h('div',{class:'fz-hint',text:'Ekran açık kalır · Esc ile çık'})]);
  FZ._svg=svg;FZ._time=time;FZ._st=st;FZ._nm=nm;FZ._bP=bP;FZ._bS=bS;
  document.body.append(FZ);requestAnimationFrame(()=>FZ.classList.add('on'));
  document.documentElement.classList.add('fz-open');wake(true);tick();
  addEventListener('keydown',fzKey);
}
function fzKey(e){if(e.key==='Escape')fzClose();else if(e.key===' '&&FZ&&!/INPUT|TEXTAREA/.test((e.target||{}).tagName||'')){e.preventDefault();(S.run?$('#tpz'):$('#tgo')).click();tick()}}
function fzClose(){if(!FZ)return;const f=FZ;FZ=null;f.classList.remove('on');setTimeout(()=>f.remove(),350);document.documentElement.classList.remove('fz-open');wake(false);removeEventListener('keydown',fzKey)}
function fzTick(st){
  paintRing(FZ._svg,st);FZ._svg.classList.toggle('pm',st.mode==='p');
  FZ._time.textContent=clockEl.textContent;FZ._st.textContent=st.txt;FZ._nm.textContent=subjName();
  FZ.style.setProperty('--fc',subjCol());FZ.classList.toggle('run',!!S.run&&!S.pa);FZ.classList.toggle('long',clockEl.textContent.length>5);
  FZ._bS.textContent=S.run?'Bitir ve kaydet':'Başlat';FZ._bS.classList.toggle('red',!!S.run);
  FZ._bP.hidden=!S.run;FZ._bP.textContent=S.pa?'Devam et':'Duraklat';
}
fsBtn.onclick=fzOpen;
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&FZ)wake(true)});
addEventListener('hashchange',()=>{if(FZ&&location.hash!=='#calisma')fzClose()});
const w0=setInterval(()=>{if(S){clearInterval(w0);tick()}},200);
})();
