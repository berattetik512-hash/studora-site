/* Studora: bilgisayarda yatay kayan şeritler fareyle tutup sürüklenerek de kaydırılır (sürükleme sonrası tıklama sayılmaz) */
(()=>{if(!matchMedia('(hover:hover) and (pointer:fine)').matches)return;
const SEL='.ax-scn,.amb-pres,.stg-row,#sq-sub .sq-list,.cdt-chips,.gf-chips,.sq-chips,.fx-cts,.ep-tabs,.crs-l,.rm-quick,.ms-strip,.nt-strip,#sw-chips,.fy-q,.ms-f,.nt2-f,.hscroll';
let el=null,x0=0,s0=0,moved=false;
addEventListener('pointerover',e=>{const s=e.target.closest&&e.target.closest(SEL);if(s)s.classList.toggle('ds-on',s.scrollWidth>s.clientWidth+2)},{passive:true});
addEventListener('pointerdown',e=>{if(e.button!==0||e.pointerType!=='mouse')return;const s=e.target.closest&&e.target.closest(SEL);if(!s||s.scrollWidth<=s.clientWidth+2||e.target.closest('input[type=text],textarea,select'))return;
  /* kaydırma çubuğunun üstüne basıldıysa tarayıcıya bırak */
  const r=s.getBoundingClientRect();if(e.clientY>r.bottom-12)return;
  el=s;x0=e.clientX;s0=s.scrollLeft;moved=false},true);
addEventListener('pointermove',e=>{if(!el)return;const d=e.clientX-x0;if(!moved&&Math.abs(d)<5)return;if(!moved){moved=true;el.classList.add('ds-drag')}el.scrollLeft=s0-d;e.preventDefault()},{passive:false});
const up=()=>{if(!el)return;const s=el;el=null;s.classList.remove('ds-drag');s.style.scrollSnapType='';
  if(moved){const kill=ev=>{ev.stopPropagation();ev.preventDefault()};addEventListener('click',kill,{capture:true,once:true});setTimeout(()=>removeEventListener('click',kill,true),60)}};
addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
/* altta kaydırma çubuğu: kaydırılabilir şeritlerin hemen altına eklenir */
const bars=new WeakMap();
function bar(s){let b=bars.get(s);
  if(!b){const t=document.createElement('i');b=document.createElement('div');b.className='ds-bar';b.append(t);b.t=t;bars.set(s,b);
    s.addEventListener('scroll',()=>pos(s),{passive:true});
    b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();const r=b.getBoundingClientRect(),tw=t.offsetWidth,max=s.scrollWidth-s.clientWidth;
      let off=e.target===t?e.clientX-t.getBoundingClientRect().left:tw/2;
      const mv=ev=>{const p=Math.min(1,Math.max(0,(ev.clientX-r.left-off)/(r.width-tw)));s.style.scrollSnapType='none';s.scrollLeft=p*max};
      b.classList.add('ds-act');mv(e);
      const fin=()=>{b.classList.remove('ds-act');s.style.scrollSnapType='';removeEventListener('pointermove',mv);removeEventListener('pointerup',fin);removeEventListener('pointercancel',fin)};
      addEventListener('pointermove',mv);addEventListener('pointerup',fin);addEventListener('pointercancel',fin)})}
  if(b.previousElementSibling!==s)s.after(b);
  const need=s.scrollWidth>s.clientWidth+2&&s.offsetParent!==null;if(b.hidden===need)b.hidden=!need;s.classList.toggle('ds-on',need);if(need)pos(s)}
function pos(s){const b=bars.get(s);if(!b||b.hidden)return;const w=b.clientWidth,f=s.clientWidth/s.scrollWidth,tw=Math.max(36,w*f),max=s.scrollWidth-s.clientWidth;
  b.t.style.width=tw+'px';b.t.style.transform='translateX('+((max?s.scrollLeft/max:0)*(w-tw))+'px)'}
const scan=()=>{document.querySelectorAll(SEL).forEach(s=>{try{bar(s)}catch(e){}})};
let q=0;const later=()=>{if(q)return;q=requestAnimationFrame(()=>{q=0;scan()})};
// Bir sayaç metninin değişmesi bütün sayfadaki kaydırma çubuklarını yeniden ölçmemeli.
new MutationObserver(changes=>{
  if(q)return;
  for(const r of changes){
    if(r.target.closest?.(SEL))return later();
    for(const n of r.addedNodes){
      if(n.nodeType===1&&(n.matches(SEL)||n.querySelector(SEL)))return later()
    }
  }
}).observe(document.body,{childList:true,subtree:true});
addEventListener('resize',later);
addEventListener('hashchange',()=>setTimeout(later,350));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)later()});
document.fonts?.ready.then(later);
setInterval(()=>{if(!document.hidden)later()},3000);scan();
})();
