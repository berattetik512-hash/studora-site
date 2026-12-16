/* Studora: birleşik sayfalar.
   "Ders Defteri" = Konular + Sorular, "Gelişim" = Isı Haritası + Denemeler.
   Sayfalar aynı kalır; üstte kayan bir anahtar, sağa/sola parmak hareketi ve yanlara kayan geçiş animasyonu ile tek sayfa gibi davranır. */
(()=>{
const DUOS=[
  {n:'Ders Defteri',s:'Konular · Sorular',p:[['konu','Konular'],['soru','Sorular']]},
  {n:'Gelişim',s:'Isı haritası · Denemeler',p:[['isi','Isı Haritası'],['analiz','Denemeler']]},
  {n:'Hedef ve Plan',s:'Günlük · Haftalık plan',p:[['plan','Günlük'],['hafta','Haftalık']]}
];
const RMo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const duoOf=k=>DUOS.find(d=>d.p.some(x=>x[0]===k));
const idx=(d,k)=>d.p.findIndex(x=>x[0]===k);

/* --- geçiş: app.js route() bu yönü bir kez okur ve sayfaları yana kaydırır --- */
function sw(d,from,to){if(from===to)return;
  if(d===DUOS[0]){
    window.__duoFrom=null;window.__duoDir=0;
    go(to);return
  }
  const a=idx(d,from),b=idx(d,to);window.__duoDir=b>a?1:-1;window.__duoFrom=a;
  const sg=document.querySelector('#p-'+from+' .duo');if(sg)sg.style.setProperty('--i',b);
  try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}
  setTimeout(()=>go(to),RMo?0:90)}

function seg(d,k){const i=idx(d,k);
  const bs=d.p.map(([pk,t],j)=>h('button',{type:'button',role:'tab','aria-selected':String(j===i),class:j===i?'on':'',onclick:()=>sw(d,k,pk)},[h('span',{text:t})]));
  return h('div',{class:'duo',role:'tablist','aria-label':d.n,style:'--i:'+i+';--n:'+d.p.length},[h('i',{class:'duo-ind','aria-hidden':'true'}),...bs])}

function decorate(k){const d=duoOf(k),pg=$('#p-'+k);if(!d||!pg)return;
  const inn=pg.querySelector(':scope>.in');if(!inn)return;
  const lt=inn.querySelector(':scope>h1.lt'),nt=pg.querySelector(':scope>.nb .nt');
  if(lt&&lt.textContent!==d.n)lt.textContent=d.n;if(nt&&nt.textContent!==d.n)nt.textContent=d.n;
  let sg=inn.querySelector(':scope>.duo');
  if(!sg){sg=seg(d,k);if(lt)lt.after(sg);else inn.prepend(sg);swipe(pg,d,k)}
  return sg}

/* --- parmakla kaydırma: yatay hareket kilitlenince sayfa parmağı izler; yeterince kayarsa diğer sekmeye geçer --- */
const scrollsX=el=>{for(let e=el;e&&e!==document.body;e=e.parentElement){if(e.matches('#p-konu,#p-soru'))break;if(e.scrollWidth>e.clientWidth+4){const o=getComputedStyle(e).overflowX;if(o==='auto'||o==='scroll')return true}
  if(e.matches&&e.matches('input,textarea,select,[contenteditable],.td-knob,.heat,.hp-tray,.hp-b'))return true}return false};
// İki sayfayı tek bir konumdan sürükle ve bırakılan noktadan devam et.
let slide=null;
function resetSlide(){
  if(!slide)return;
  const pair=slide;slide=null;
  for(const el of [pair.a,pair.b]){
    el.getAnimations().filter(x=>x.id==='book-slide').forEach(x=>x.cancel());
    el.style.removeProperty('translate');el.inert=false;
    el.classList.toggle('hide',el.id!=='p-'+curP)
  }
}
function startSlide(from,to){
  resetSlide();
  const a=$('#p-'+from),b=$('#p-'+to);
  decorate(to);
  if(to==='soru'&&!b.querySelector('#sq-hero > *'))b.dispatchEvent(new Event('bookprepare'));
  a.classList.remove('hide');b.classList.remove('hide');b.scrollTop=0;
  slide={a,b,dir:to==='soru'?1:-1,x:0,w:a.clientWidth};
  b.inert=true;
  moveSlide(0)
}
function moveSlide(x){
  const p=slide;
  p.x=Math.max(0,Math.min(p.w,-p.dir*x))*(-p.dir);
  p.a.style.translate=p.x+'px 0';
  p.b.style.translate=(p.x+p.w*p.dir)+'px 0'
}
function finishSlide(commit){
  const p=slide;if(!p)return;
  const dest=commit?-p.w*p.dir:0;
  p.a.inert=commit;p.b.inert=!commit;p.settling=true;
  const options={id:'book-slide',duration:Math.max(110,305*Math.abs(dest-p.x)/Math.max(p.w,1)),easing:'cubic-bezier(.22,.7,.26,1)',fill:'forwards'};
  const moves=[p.a,p.b].map((el,i)=>el.animate([p.x,dest].map(v=>({translate:(v+i*p.dir*p.w)+'px 0'})),options));
  Promise.all(moves.map(a=>a.finished)).then(()=>{if(slide===p)resetSlide()}).catch(()=>{})
}
function swipe(pg,d,k){const inn=pg.querySelector(':scope>.in');let x0=0,y0=0,lock=0,dx=0,on=false;
  pg.addEventListener('touchstart',e=>{if(e.touches.length!==1||scrollsX(e.target)){if(slide?.a===pg&&!slide.settling)resetSlide();on=false;return}on=true;lock=0;dx=0;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  pg.addEventListener('touchmove',e=>{if(!on)return;const t=e.touches[0],ax=t.clientX-x0,ay=t.clientY-y0;
    if(!lock){if(Math.abs(ax)>12&&Math.abs(ax)>Math.abs(ay)*1.4)lock=1;else if(Math.abs(ay)>12){on=false;return}else return}
    e.preventDefault();const i=idx(d,k),can=(ax<0&&i<d.p.length-1)||(ax>0&&i>0);dx=can?ax:ax*.25;
    if(d===DUOS[0]){
      if(!RMo&&curP===k){
        if(!slide||slide.settling||slide.a!==pg)startSlide(k,d.p[1-i][0]);
        moveSlide(dx)
      }
      return
    }
    inn.style.transition='none';inn.style.transform='translateX('+(dx*.45)+'px)';inn.style.opacity=String(1-Math.min(.35,Math.abs(dx)/900))},{passive:false});
  const end=e=>{if(!on)return;on=false;const i=idx(d,k),j=dx<-70?i+1:dx>70?i-1:i;
    if(d===DUOS[0]){
      if(e.type==='touchend'&&lock&&j!==i&&j>=0&&j<d.p.length)sw(d,k,d.p[j][0]);
      else if(slide?.a===pg&&!slide.settling)finishSlide(false);
      return
    }
    inn.style.transition='transform .32s cubic-bezier(.2,.9,.25,1),opacity .32s';inn.style.transform='';inn.style.opacity='';
    setTimeout(()=>{inn.style.transition=''},340);
    if(lock&&j!==i&&j>=0&&j<d.p.length)sw(d,k,d.p[j][0])};
  pg.addEventListener('touchend',end,{passive:true});pg.addEventListener('touchcancel',end,{passive:true})}

/* --- her geçişte anahtarı ve alt menüyü güncelle; göstergeyi önceki sekmeden kaydırarak getir --- */
function onRoute(){const k=location.hash.slice(1)||'home',d=duoOf(k);if(!d)return;
  const sg=decorate(k);if(!sg)return;const i=idx(d,k),from=window.__duoFrom;
  if(d===DUOS[0])return;
  if(from!=null&&from!==i&&!RMo){sg.classList.add('nt');sg.style.setProperty('--i',from);void sg.offsetWidth;sg.classList.remove('nt')}
  requestAnimationFrame(()=>{sg.style.setProperty('--i',i);sg.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-selected',String(j===i))})});
  window.__duoFrom=null;
  /* Sorular sayfasında alt menüde Defter seçili görünsün */
  if(k==='soru')$$('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.g==='konu'))}
addEventListener('hashchange',e=>{
  const k=location.hash.slice(1);
  if(duoOf(k)!==DUOS[0]){resetSlide();requestAnimationFrame(onRoute);return}
  const sg=decorate(k),from=new URL(e.oldURL).hash.slice(1),prev=idx(DUOS[0],from),next=idx(DUOS[0],k);
  if(!sg||prev<0||prev===next||RMo||curP!==k){resetSlide();return}
  if(!slide||slide.settling||slide.b.id!=='p-'+k)startSlide(from,k);
  // route() eski sayfayı gizledi, çıkış tamamlanana kadar görünür tut.
  slide.a.classList.remove('hide');
  finishSlide(true);
  const line=sg.querySelector('.duo-ind');
  line.getAnimations().forEach(a=>a.cancel());
  line.animate([prev,next].map(i=>({transform:'translateX('+i*100+'%)'})),
    {duration:180,easing:'cubic-bezier(.2,.8,.25,1)'});
});

/* --- ana ekran: iki kısayol yerine tek kısayol; alt menüde "Defter" --- */
function homeRows(){DUOS.forEach(d=>{const [a,b]=d.p.map(x=>x[0]);
    const ra=document.querySelector('#p-home .row[data-g="'+a+'"]'),rb=document.querySelector('#p-home .row[data-g="'+b+'"]');
    if(rb)rb.classList.add('duo-hide');
    if(ra){const n=ra.querySelector('.n');if(n&&n.firstChild&&n.firstChild.nodeType===3){if(n.firstChild.textContent!==d.n)n.firstChild.textContent=d.n;const sm=n.querySelector('small');if(sm&&sm.textContent!==d.s)sm.textContent=d.s}}});
  const nb=document.querySelector('.nav button[data-g="konu"]');if(nb){const t=[...nb.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(t&&t.textContent!=='Defter')t.textContent='Defter'}}
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);homeRows();DUOS.forEach(d=>d.p.forEach(([k])=>decorate(k)));onRoute()}},300);
/* başka modüller başlığı yeniden yazarsa (sınav türü değişimi vb.) geri al */
new MutationObserver(()=>{DUOS.forEach(d=>d.p.forEach(([k])=>{const lt=document.querySelector('#p-'+k+'>.in>h1.lt');if(lt&&lt.textContent!==d.n)lt.textContent=d.n}))}).observe(document.body,{subtree:true,characterData:true,childList:true});
})();
