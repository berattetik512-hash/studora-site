/* Studora 2.1 "Canlı" görünüm yardımcısı (canli.css ile birlikte)
   - Düz (özel arka planı olmayan) kartları .cv ile işaretler; renk tonu yalnızca bunlara uygulanır
   - İçinde renkli ikon (.ib / .st-ic) olan satırlara o rengi --rc olarak aktarır
   Değişiklik yapmaz, yalnızca sınıf ve değişken ekler; ekran her değiştiğinde ucuz bir taramayla çalışır. */
(()=>{
const plainBg=el=>{const cs=getComputedStyle(el);if(cs.backgroundImage!=='none')return false;const c=cs.backgroundColor;
  const ref=getComputedStyle(document.documentElement).getPropertyValue('--card').trim();
  return c===toRgb(ref)||c==='rgba(0, 0, 0, 0)'||/^rgba?\(25[0-5], 25[0-5], 25[0-5]/.test(c)};
let probe=null;const cache={};
function toRgb(v){if(cache[v])return cache[v];probe=probe||document.body.appendChild(Object.assign(document.createElement('i'),{style:'display:none'}));probe.style.color=v;return cache[v]=getComputedStyle(probe).color}
function scan(){
  const cards=[],rows=[];
  /* gizli sayfalardakiler (o sayfa açılınca taranır) yerleşim ölçülmeden atlanır: offsetParent okuması tüm yerleşimi zorlar */
  document.querySelectorAll('.card:not([data-cv]),.grp:not([data-cv])').forEach(el=>{if(!el.closest('.sheet')&&(el.closest('.pg.hide:not(.bk-pre),#app.hide,#auth.hide')||el.offsetParent===null))return;cards.push([el,plainBg(el)])});
  document.querySelectorAll('.row:not([data-rc])').forEach(r=>{const i=r.querySelector(':scope>.ib,:scope>.st-ic');if(!i){rows.push([r,'']);return}
    const c=i.style.getPropertyValue('--c')||getComputedStyle(i).getPropertyValue('--c');rows.push([r,c.trim()])});
  // Ölçümler bitmeden sınıf veya stil değiştirme.
  for(const [el,plain] of cards){el.dataset.cv=plain?'1':'0';if(plain)el.classList.add('cv')}
  for(const [r,c] of rows){r.dataset.rc=c?'1':'';if(c)r.style.setProperty('--rc',c)}
}
let t=0;const kick=()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;try{scan()}catch(e){}})};
new MutationObserver(recs=>{if((recs=>recs.some(r=>{for(const n of r.addedNodes)if(n.nodeType===1)return true;return false}))(recs))kick()}).observe(document.documentElement,{childList:true,subtree:true});
addEventListener('hashchange',()=>setTimeout(kick,40));
/* tema değişince kart arka planları yeniden ölçülsün */
new MutationObserver(()=>{document.querySelectorAll('[data-cv]').forEach(e=>{e.removeAttribute('data-cv');e.classList.remove('cv')});for(const k in cache)delete cache[k];kick()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});

/* Konu Takibi: sayfanın vurgu rengi seçili dersin rengi olur (kullanıcı kendi vurgu rengini seçmediyse) */
function subjAccent(){const pg=document.getElementById('p-konu'),hero=document.getElementById('kt-hero');if(!pg||!hero)return;
  if(document.documentElement.style.getPropertyValue('--blue')){pg.style.removeProperty('--blue');pg.style.removeProperty('--acc2');return}
  const sc=hero.style.getPropertyValue('--sc').trim();if(!sc)return;const m=sc.match(/hsl\(\s*([\d.]+)/);
  pg.style.setProperty('--blue',m?`hsl(${m[1]},62%,50%)`:sc);pg.style.setProperty('--acc2',m?`hsl(${(+m[1]+38)%360},66%,55%)`:sc)}
const ho=new MutationObserver(subjAccent);
const hook=()=>{const hero=document.getElementById('kt-hero');if(hero&&!hero._ca){hero._ca=1;ho.observe(hero,{attributes:true,attributeFilter:['style']});subjAccent()}};
setInterval(hook,1500);hook();
kick();setTimeout(kick,1200);
})();
