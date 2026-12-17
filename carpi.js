/* Studora: çarpı (kapat / kaldır) düğmeleri.
   Metin olarak yazılan × ve ✕ işaretleri yazı tipine göre kayıyor, yamuk ve taşık görünüyordu.
   Bu dosya hepsini tek tip, tam ortalanmış çizgi simgesine çevirir; yeni eklenen düğmeler de otomatik düzelir.
   Görünüm carpi düğmesinin kendi boyutunu ve rengini korur; yalnızca işaret değişir. */
(()=>{
const GLYPH=/^\s*[×✕✖]\s*$/;
const SVG='<svg class="xi-s" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
const SEL='button,[role="button"],.amb-x,[class*="-x"],[class*="close"],[class*="kapat"]';
function fix(el){
  if(el.firstElementChild||!GLYPH.test(el.textContent))return;
  el.classList.add('xi');
  if(!el.hasAttribute('aria-label'))el.setAttribute('aria-label','Kapat');
  el.innerHTML=SVG}
function scan(n){if(n.nodeType!==1)return;if(n.matches(SEL))fix(n);n.querySelectorAll(SEL).forEach(fix)}
let q=new Set(),raf=0;
const flush=()=>{raf=0;q.forEach(n=>{if(n.isConnected)scan(n)});q.clear()};
new MutationObserver(rs=>{for(const r of rs){
    if(r.type==='characterData'){const p=r.target.parentElement;if(p)q.add(p)}
    else{r.addedNodes.forEach(n=>{if(n.nodeType===1)q.add(n);else if(n.nodeType===3&&n.parentElement)q.add(n.parentElement)})}}
  if(q.size&&!raf)raf=requestAnimationFrame(flush)})
  .observe(document.body,{childList:true,subtree:true,characterData:true});
scan(document.body);
})();
