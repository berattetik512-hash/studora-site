/* Studora: akıcılık yardımcıları
   - Veri değişip ekran yeniden çizilince açık sayfanın kaydırma konumu korunur (Safari'de içerik yenilenince en üste atlıyordu).
     Geri yükleme bir sonraki karede yapılır: render sırasında zorunlu yerleşim hesabı (layout) tetiklenmez.
   - render() yalnızca açık sayfayı çizer (app.js PV/DIRTY); gizli kalıp "kirli" olan sayfa açılınca burada çizilir. */
(()=>{
/* cihaz sınıfı: Android'de ve zayıf cihazlarda pahalı bulanıklık efektleri hafifletilir (akici.css kuralları tasarim.css sonunda) */
try{const R=document.documentElement,ua=navigator.userAgent;if(/Android/i.test(ua))R.classList.add('is-and');
  if((navigator.deviceMemory&&navigator.deviceMemory<=4)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4&&/Android/i.test(ua)))R.classList.add('lite')}catch(e){}
if(typeof render!=='function')return;
const r=render;let pend=null;
render=function(){const pg=typeof curP==='string'&&curP?document.getElementById('p-'+curP):null,y=pg?pg.scrollTop:0;
  const out=r.apply(this,arguments);
  if(pg&&y){if(!pend)requestAnimationFrame(()=>{const p=pend;pend=null;if(p&&p.pg.scrollTop!==p.y&&Math.abs(p.pg.scrollTop-p.y)>2)p.pg.scrollTop=p.y});pend={pg,y}}
  return out};
const fresh=()=>{if(typeof S==='undefined'||!S||typeof DIRTY==='undefined'||!DIRTY.size||typeof curP!=='string')return;
  const g=(typeof PGRP!=='undefined'&&PGRP.find(x=>x.includes(curP)))||[curP];if(g.some(p=>DIRTY.has(p)))render()};
addEventListener('hashchange',fresh);
})();
