/* Studora: sayaç halkalarındaki beyaz tutamaç ile geri sayım
   Tutamacı saat yönünde çevir: geri sayım süresi (hedef) ayarlanır; tam tur = 60 dk, 6° = 1 dk, birden çok tur olur (en fazla 10 saat).
   Bırakınca: sayaç kapalıysa o süreden geriye saymaya başlar; çalışıyorsa kalan süre bu olur. Hedef zaten varsa çevirmek kalan
   süreye ekler ya da (ters yöne) çıkarır; sıfıra inerse geri sayım kalkar. Büyük saat kalan süreyi gösterir (timer.js).
   Klavye: tutamaç odaktayken →/↑ 1 dk ekler, ←/↓ 1 dk çıkarır.
   Bağlandığı halkalar: Sayaç sayfası (.tr), tam ekran odak (.fz-ring), çalışma odası odak sahnesi (.rmf-ring). */
(()=>{
const RATIO={tr:104/120,'fz-ring':104/120,'rmf-ring':.985};
const fmt=m=>{const a=Math.abs(Math.round(m)),hh=Math.floor(a/60),mm=a%60;return hh?hh+' sa'+(mm?' '+mm+' dk':''):mm+' dk'};
const elapsedMin=()=>S&&S.run?((S.pa||Date.now())-S.run)/60000:0;
const pomoOn=()=>{const p=$('#pomo');return !!(p&&p.checked)};
/* şu anki kalan geri sayım (dk); hedef yoksa 0 */
const leftMin=()=>{const tg=+S.tgt||0;if(!tg)return 0;return Math.max(0,tg-elapsedMin())};
function apply(R){if(!S)return;
  if(pomoOn())return toast('Pomodoro açıkken geri sayım kurulamaz; önce pomodoroyu kapat');
  R=Math.max(0,Math.min(600,Math.round(R)));
  if(!R){if(+S.tgt){window.tgSet?tgSet(0):(S.tgt=0,save());toast('Geri sayım kaldırıldı')}return}
  if(!S.run){const g=$('#tgo');if(!g)return;window.tgSet?tgSet(R):(S.tgt=R,save());g.click();if(!S.run)return;try{clock()}catch(e){}return toast(fmt(R)+' geri sayım başladı')}
  const T=Math.round(elapsedMin()+R);window.tgSet?tgSet(T):(S.tgt=T,save());toast('Kalan süre: '+fmt(R))}
function attach(ring,kind){if(!ring||ring._dial)return;ring._dial=1;
  if(getComputedStyle(ring).position==='static')ring.style.position='relative';
  const knob=h('button',{type:'button',class:'td-knob','aria-label':'Geri sayım süresini ayarla: saat yönünde çevir',title:'Çevir: geri sayım süresi'});
  const tip=h('div',{class:'td-tip'});const arc=document.createElementNS('http://www.w3.org/2000/svg','svg');arc.setAttribute('class','td-arc');arc.setAttribute('viewBox','-1 -1 2 2');arc.innerHTML='<circle cx="0" cy="0" r="'+(RATIO[kind]||.9)+'" pathLength="360" transform="rotate(-90)"/>';
  ring.append(arc,knob,tip);
  const geo=()=>{const r=ring.getBoundingClientRect();return{cx:r.left+r.width/2,cy:r.top+r.height/2,R:r.width/2*(RATIO[kind]||.9)}};
  /* yerleşim, ölçeklenmemiş boyutla hesaplanır: yüzen pencere sayacı transform:scale ile küçültse de tutamaç halkanın üstünde kalır */
  const place=deg=>{const W=ring.offsetWidth,H=ring.offsetHeight,R=W/2*(RATIO[kind]||.9),a=(deg-90)*Math.PI/180;knob.style.transform=`translate(${W/2+R*Math.cos(a)}px,${H/2+R*Math.sin(a)}px) translate(-50%,-50%)`;
    const ab=Math.min(Math.abs(deg),360);arc.firstChild.setAttribute('stroke-dasharray',ab+' 400');arc.classList.toggle('neg',deg<0)};
  const ang=(e,g)=>{let a=Math.atan2(e.clientX-g.cx,-(e.clientY-g.cy))*180/Math.PI;return a};
  let on=false,last=0,tot=0,base=0;
  const R=()=>Math.max(0,Math.min(600,Math.round(base+tot/6)));
  const show=()=>{const r=R();tip.textContent=r?'Geri sayım '+fmt(r):(base?'Kaldır':'Çevir');tip.classList.toggle('neg',!r&&!!base);tip.classList.add('on')};
  knob.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();on=true;tot=0;base=Math.round(leftMin());last=ang(e,geo());knob.setPointerCapture(e.pointerId);knob.classList.add('drag');ring.classList.add('td-on');show()});
  knob.addEventListener('pointermove',e=>{if(!on)return;const a=ang(e,geo());let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;
    const before=R();tot=Math.max(-6*base,Math.min(tot+d,6*(600-base)));
    place(tot);show();if(R()!==before)try{navigator.vibrate&&navigator.vibrate(4)}catch(x){}});
  const end=()=>{if(!on)return;on=false;knob.classList.remove('drag');ring.classList.remove('td-on');const changed=Math.round(tot/6)!==0,r=R();
    knob.classList.add('back');place(0);setTimeout(()=>knob.classList.remove('back'),420);setTimeout(()=>tip.classList.remove('on'),changed?900:200);if(changed)apply(r)};
  knob.addEventListener('pointerup',end);knob.addEventListener('pointercancel',end);
  let kt=0,km=0;knob.addEventListener('keydown',e=>{const k=e.key;const d=k==='ArrowRight'||k==='ArrowUp'?1:k==='ArrowLeft'||k==='ArrowDown'?-1:0;if(!d)return;e.preventDefault();
    if(!km)base=Math.round(leftMin());km+=d;tot=km*6;place(Math.max(-359,Math.min(359,tot)));show();clearTimeout(kt);kt=setTimeout(()=>{const r=R();km=0;tot=0;place(0);apply(r);setTimeout(()=>tip.classList.remove('on'),900)},700)});
  knob.addEventListener('click',e=>e.stopPropagation());
  place(0);new ResizeObserver(()=>{if(!on)place(0)}).observe(ring)}
const scan=()=>{document.querySelectorAll('.tr').forEach(r=>attach(r,'tr'));document.querySelectorAll('.fz-ring').forEach(r=>attach(r,'fz-ring'));document.querySelectorAll('.rmf-ring').forEach(r=>attach(r,'rmf-ring'))};
let t=0;new MutationObserver(recs=>{if(!(recs=>recs.some(r=>{for(const n of r.addedNodes)if(n.nodeType===1)return true;return false}))(recs))return;clearTimeout(t);t=setTimeout(scan,120)}).observe(document.body,{childList:true,subtree:true});
setTimeout(scan,600);
})();
