/* Studora: sayaç halkalarındaki beyaz tutamaç ile süre ayarı
   Tutamaç halkanın tepesinde durur. Saat yönüne çevir: süre eklenir, ters yöne: çıkarılır (tam tur = 60 dk, 6° = 1 dk).
   Bırakınca uygulanır ve tutamaç tepeye döner. Sayaç kapalıyken çevirmek sayacı o süreden başlatır ("başlatmayı unuttum").
   Klavye: tutamaç odaktayken ←/↓ 1 dk çıkarır, →/↑ 1 dk ekler.
   Bağlandığı halkalar: Sayaç sayfası (.tr), tam ekran odak (.fz-ring), çalışma odası odak sahnesi (.rmf-ring). */
(()=>{
const RATIO={tr:104/120,'fz-ring':104/120,'rmf-ring':.985};
const fmt=m=>{const a=Math.abs(m),hh=Math.floor(a/60),mm=a%60;return (m<0?'−':'+')+(hh?hh+' sa '+(mm?mm+' dk':''):mm+' dk')};
const elapsedMin=()=>S&&S.run?((S.pa||Date.now())-S.run)/60000:0;
function apply(m){if(!m||!S)return;
  if(!S.run){if(m<0)return toast('Sayaç çalışmıyor; süre eklemek için saat yönünde çevir');
    const g=$('#tgo');if(!g)return;g.click();if(!S.run)return;S.run-=m*60000;save();try{clock()}catch(e){}return toast(fmt(m)+' ile başlatıldı')}
  const el=elapsedMin(),nm=Math.max(-el,Math.min(m,1440-el));if(Math.round(nm)===0)return toast(m<0?'Süre zaten 0':'En fazla 24 saat');
  S.run-=Math.round(nm)*60000;save();try{clock()}catch(e){}toast(fmt(Math.round(nm))+(nm>0?' eklendi':' çıkarıldı'))}
function attach(ring,kind){if(!ring||ring._dial)return;ring._dial=1;
  if(getComputedStyle(ring).position==='static')ring.style.position='relative';
  const knob=h('button',{type:'button',class:'td-knob','aria-label':'Süreyi ayarla: çevirerek ekle ya da çıkar',title:'Çevir: süre ekle / çıkar'});
  const tip=h('div',{class:'td-tip'});const arc=document.createElementNS('http://www.w3.org/2000/svg','svg');arc.setAttribute('class','td-arc');arc.setAttribute('viewBox','-1 -1 2 2');arc.innerHTML='<circle cx="0" cy="0" r="'+(RATIO[kind]||.9)+'" pathLength="360" transform="rotate(-90)"/>';
  ring.append(arc,knob,tip);
  const geo=()=>{const r=ring.getBoundingClientRect();return{cx:r.left+r.width/2,cy:r.top+r.height/2,R:r.width/2*(RATIO[kind]||.9)}};
  const place=deg=>{const {R}=geo(),r=ring.getBoundingClientRect(),a=(deg-90)*Math.PI/180;knob.style.transform=`translate(${r.width/2+R*Math.cos(a)}px,${r.height/2+R*Math.sin(a)}px) translate(-50%,-50%)`;
    const ab=Math.min(Math.abs(deg),360);arc.firstChild.setAttribute('stroke-dasharray',ab+' 400');arc.classList.toggle('neg',deg<0)};
  const ang=(e,g)=>{let a=Math.atan2(e.clientX-g.cx,-(e.clientY-g.cy))*180/Math.PI;return a};
  let on=false,last=0,tot=0;
  const show=()=>{const m=Math.round(tot/6);tip.textContent=m?fmt(m):'Çevir';tip.classList.toggle('neg',m<0);tip.classList.add('on')};
  knob.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();on=true;tot=0;last=ang(e,geo());knob.setPointerCapture(e.pointerId);knob.classList.add('drag');ring.classList.add('td-on');show()});
  knob.addEventListener('pointermove',e=>{if(!on)return;const a=ang(e,geo());let d=a-last;if(d>180)d-=360;if(d<-180)d+=360;last=a;
    const before=Math.round(tot/6);tot=Math.max(-6*Math.ceil(elapsedMin())-0,Math.min(tot+d,6*600));if(!S.run)tot=Math.max(0,tot);
    place(tot);show();if(Math.round(tot/6)!==before)try{navigator.vibrate&&navigator.vibrate(4)}catch(x){}});
  const end=()=>{if(!on)return;on=false;knob.classList.remove('drag');ring.classList.remove('td-on');const m=Math.round(tot/6);
    knob.classList.add('back');place(0);setTimeout(()=>knob.classList.remove('back'),420);setTimeout(()=>tip.classList.remove('on'),m?900:200);apply(m)};
  knob.addEventListener('pointerup',end);knob.addEventListener('pointercancel',end);
  let kt=0,km=0;knob.addEventListener('keydown',e=>{const k=e.key;const d=k==='ArrowRight'||k==='ArrowUp'?1:k==='ArrowLeft'||k==='ArrowDown'?-1:0;if(!d)return;e.preventDefault();
    km+=d;tot=km*6;place(Math.max(-359,Math.min(359,tot)));show();clearTimeout(kt);kt=setTimeout(()=>{apply(km);km=0;tot=0;place(0);setTimeout(()=>tip.classList.remove('on'),900)},700)});
  knob.addEventListener('click',e=>e.stopPropagation());
  place(0);new ResizeObserver(()=>{if(!on)place(0)}).observe(ring)}
const scan=()=>{document.querySelectorAll('.tr').forEach(r=>attach(r,'tr'));document.querySelectorAll('.fz-ring').forEach(r=>attach(r,'fz-ring'));document.querySelectorAll('.rmf-ring').forEach(r=>attach(r,'rmf-ring'))};
let t=0;new MutationObserver(()=>{clearTimeout(t);t=setTimeout(scan,120)}).observe(document.body,{childList:true,subtree:true});
setTimeout(scan,600);
})();
