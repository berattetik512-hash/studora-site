/* Studora: akıcılık yardımcıları
   - Veri değişip ekran yeniden çizilince açık sayfanın kaydırma konumu korunur (Safari'de içerik yenilenince en üste atlıyordu). */
(()=>{
if(typeof render!=='function')return;
const r=render;
render=function(){const pg=typeof curP==='string'&&curP?document.getElementById('p-'+curP):null,y=pg?pg.scrollTop:0;
  const out=r.apply(this,arguments);
  if(pg&&y&&pg.scrollTop!==y)pg.scrollTop=y;
  return out};
})();
