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
    if(RMo||curP!==from||!$('#p-'+from)||!$('#p-'+to)){go(to);return}
    /* Önce iki sayfa yan yana kayar, adres ancak kayma bitince değişir.
       Böylece sayfanın yeniden çizilmesi animasyonun ortasına denk gelmez. */
    if(slide?.settling&&slide.b.id==='p-'+to)return;
    if(!slide||slide.settling||slide.a.id!=='p-'+from||slide.b.id!=='p-'+to)startSlide(from,to);
    bookPending=to;moveLine(from,to,slide?Math.min(1,Math.abs(slide.x)/Math.max(1,slide.w)):0);
    try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}
    const p0=slide;
    finishSlide(true).then(ok=>{if(ok&&slide===p0)go(to)});
    return
  }
  const a=idx(d,from),b=idx(d,to);window.__duoDir=b>a?1:-1;window.__duoFrom=a;
  const sg=document.querySelector('#p-'+from+' .duo');if(sg)sg.style.setProperty('--i',b);
  try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}
  go(to)}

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
    el.style.removeProperty('transform');el.style.removeProperty('clip-path');el.inert=false;
    el.classList.toggle('hide',el.id!=='p-'+curP);el.classList.remove('bk-on')
  }
  ['konu','soru'].forEach(k=>{const l=document.querySelector('#p-'+k+' .duo .duo-ind');if(l&&!l.getAnimations().length)l.style.transform=''});
  prePlace()
}
/* Defterin görünmeyen yarısı (Konular'dayken Sorular, ya da tersi) kapatılmaz: yan tarafta hazır bekler.
   Böylece kayma başladığında tarayıcı sayfayı sıfırdan yerleştirmek zorunda kalmaz; ilk kareler kaçmaz. */
function prePlace(){const k=typeof curP==='string'?curP:'';
  ['konu','soru'].forEach(x=>{const el=$('#p-'+x);if(!el)return;
    const pre=(k==='konu'||k==='soru')&&x!==k&&!slide;
    el.classList.toggle('bk-pre',pre);
    if(pre){el.style.setProperty('--bk-x',(x==='soru'?100:-100)+'%');el.inert=true;
      /* bilgisayarda sol taraf menünün altı: bekleyen yarı orada görünmesin */
      el.style.clipPath=x==='konu'&&$('#p-'+k).getBoundingClientRect().left>1?'inset(0 0 0 100%)':''}
    else{el.style.removeProperty('--bk-x');if(!slide){el.inert=false;el.style.removeProperty('clip-path')}}})}
let bookPending=null;
/* Balon su damlası gibi akar: yolun ortasında uzayıp incelir, varınca jöle gibi oturur */
const dropAt=(a,b,f)=>{const e=f<.5?2*f*f:1-Math.pow(-2*f+2,2)/2,m=Math.sin(Math.PI*f);
  return 'translateX('+((a+(b-a)*e)*100).toFixed(2)+'%) scale('+(1+.32*m).toFixed(3)+','+(1-.16*m).toFixed(3)+')'};
function lineSet(a,b,f){['konu','soru'].forEach(k=>{const line=document.querySelector('#p-'+k+' .duo .duo-ind');if(!line)return;line.getAnimations().forEach(x=>x.cancel());line.style.transform=f==null?'':dropAt(a,b,f)})}
function moveLine(from,to,f0){const a=idx(DUOS[0],from),b=idx(DUOS[0],to),st=f0||0;
  ['konu','soru'].forEach(k=>{const line=document.querySelector('#p-'+k+' .duo .duo-ind');if(!line)return;
    line.getAnimations().forEach(x=>x.cancel());line.style.transform='';
    const fr=[];for(let i=0;i<=12;i++){const f=st+(1-st)*i/12;fr.push({transform:dropAt(a,b,f)})}
    fr.push({transform:'translateX('+b*100+'%) scale(1.04,.96)'},{transform:'translateX('+b*100+'%) scale(.99,1.02)'},{transform:'translateX('+b*100+'%) scale(1,1)'});
    fr.forEach((x,i)=>x.offset=i<=12?.78*i/12:[.86,.93,1][i-13]);
    line.animate(fr,{duration:460,easing:'cubic-bezier(.25,.8,.25,1)'})})}
function startSlide(from,to){
  resetSlide();
  const a=$('#p-'+from),b=$('#p-'+to);
  for(const pg of [a,b])for(const x of pg.getAnimations())if(x.id==='studora-route')x.cancel();
  decorate(to);
  if(to==='soru'&&!b.querySelector('#sq-hero > *'))b.dispatchEvent(new Event('bookprepare'));
  slide={a,b,dir:to==='soru'?1:-1,x:0,w:a.clientWidth,clip:a.getBoundingClientRect().left>1};
  a.classList.add('bk-on');b.classList.add('bk-on');
  a.classList.remove('hide','bk-pre');b.classList.remove('hide','bk-pre');b.scrollTop=0;
  b.inert=true;
  moveSlide(0)
}
function moveSlide(x){
  const p=slide;
  p.x=Math.max(0,Math.min(p.w,-p.dir*x))*(-p.dir);
  p.a.style.transform='translate3d('+p.x+'px,0,0)';
  p.b.style.transform='translate3d('+(p.x+p.w*p.dir)+'px,0,0)';
  if(p.clip){p.a.style.clipPath=clipAt(p.x);p.b.style.clipPath=clipAt(p.x+p.w*p.dir)}
  /* parmakla kaydırırken balon parmağı izler */
  const fr=Math.min(1,Math.abs(p.x)/Math.max(1,p.w)),A=p.a.id.slice(2),B=p.b.id.slice(2);lineSet(idx(DUOS[0],A),idx(DUOS[0],B),fr);
}
/* Bilgisayarda sayfa sol menünün yanında başlar: kayarken menünün üstüne taşan kısmı gizlenir */
const clipAt=v=>'inset(0 0 0 '+Math.max(0,-v)+'px)';
function finishSlide(commit){
  const p=slide;if(!p)return Promise.resolve(false);
  const dest=commit?-p.w*p.dir:0;
  p.a.inert=commit;p.b.inert=!commit;p.settling=true;
  const left=Math.abs(dest-p.x)/Math.max(p.w,1);
  const options={id:'book-slide',duration:Math.round(Math.max(200,460*Math.sqrt(left))),easing:'cubic-bezier(.25,.8,.25,1)',fill:'forwards'};   /* sayfa geçişleriyle aynı tempo */
  const moves=[p.a,p.b].map((el,i)=>el.animate([p.x,dest].map(v=>{const t=v+i*p.dir*p.w,f={transform:'translate3d('+t+'px,0,0)'};if(p.clip)f.clipPath=clipAt(t);return f}),options));
  return Promise.all(moves.map(a=>a.finished)).then(()=>{
    if(slide!==p)return false;
    if(!commit){resetSlide();return false}
    return true   /* kayma bitti: iki sayfa son konumunda kalır, adres değişince bırakılır */
  }).catch(()=>false)
}
function swipe(pg,d,k){const inn=pg.querySelector(':scope>.in');let x0=0,y0=0,lock=0,dx=0,on=false,vx=0,lx=0,lt=0;
  pg.addEventListener('touchstart',e=>{if(slide?.settling||e.touches.length!==1||scrollsX(e.target)){if(slide?.a===pg&&!slide.settling)resetSlide();on=false;return}on=true;lock=0;dx=0;vx=0;x0=lx=e.touches[0].clientX;y0=e.touches[0].clientY;lt=performance.now()},{passive:true});
  pg.addEventListener('touchmove',e=>{if(!on)return;const t=e.touches[0],ax=t.clientX-x0,ay=t.clientY-y0;
    /* yön kararı daha erken ve daha hoşgörülü: hafif çapraz hareket de yatay sayılır */
    if(!lock){if(Math.abs(ax)>8&&Math.abs(ax)>Math.abs(ay)*1.15)lock=1;else if(Math.abs(ay)>10){on=false;return}else return}
    e.preventDefault();
    /* parmağın hızı (px/ms): kısa ama hızlı bir fiske de sayfayı geçirir */
    const now=performance.now(),dt=now-lt;if(dt>0){const v=(t.clientX-lx)/dt;vx=vx*.4+v*.6}lx=t.clientX;lt=now;
    const i=idx(d,k),can=(ax<0&&i<d.p.length-1)||(ax>0&&i>0);dx=can?ax:ax*.25;
    if(d===DUOS[0]){
      if(!RMo&&curP===k){
        if(!slide||slide.settling||slide.a!==pg)startSlide(k,d.p[1-i][0]);
        moveSlide(dx)
      }
      return
    }
    inn.style.transition='none';inn.style.transform='translateX('+(dx*.45)+'px)';inn.style.opacity=String(1-Math.min(.35,Math.abs(dx)/900))},{passive:false});
  const end=e=>{if(!on)return;on=false;const i=idx(d,k),W=Math.max(1,pg.clientWidth);
    /* parmak bir süredir durduysa hız sıfırlanır (yavaşça bırakınca fiske sayılmaz) */
    if(performance.now()-lt>90)vx=0;
    /* geçiş: ekranın %22'si kadar kaydırmak ya da 0,25 px/ms üstü bir fiske (en az 24 px) yeter; ters yöne fiske iptal eder */
    const far=Math.abs(dx)>Math.min(110,W*.22),fling=Math.abs(vx)>.25&&Math.abs(dx)>24&&Math.sign(vx)===Math.sign(dx),back=Math.abs(vx)>.25&&Math.sign(vx)!==Math.sign(dx);
    const go_=lock&&(fling||(far&&!back)),j=go_?(dx<0?i+1:i-1):i;
    if(d===DUOS[0]){
      if(lock&&j!==i&&j>=0&&j<d.p.length)sw(d,k,d.p[j][0]);
      else if(slide?.a===pg&&!slide.settling)finishSlide(false);
      return
    }
    inn.style.transition='transform .32s cubic-bezier(.2,.9,.25,1),opacity .32s';inn.style.transform='';inn.style.opacity='';
    setTimeout(()=>{inn.style.transition=''},340);
    if(lock&&j!==i&&j>=0&&j<d.p.length)sw(d,k,d.p[j][0])};
  pg.addEventListener('touchend',end,{passive:true});
  /* tarayıcı hareketi kendine alırsa (touchcancel) sayfa yarıda kalmasın: o ana kadarki harekete göre karar ver */
  pg.addEventListener('touchcancel',end,{passive:true})}

/* --- her geçişte anahtarı ve alt menüyü güncelle; göstergeyi önceki sekmeden kaydırarak getir --- */
function onRoute(){const k=location.hash.slice(1)||'home',d=duoOf(k);if(!d)return;
  const sg=decorate(k);if(!sg)return;const i=idx(d,k),from=window.__duoFrom;
  if(d===DUOS[0])return;
  if(from!=null&&from!==i&&!RMo){sg.classList.add('nt');sg.style.setProperty('--i',from);void sg.offsetWidth;sg.classList.remove('nt')}
  requestAnimationFrame(()=>{sg.style.setProperty('--i',i);sg.querySelectorAll('button').forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-selected',String(j===i))})});
  window.__duoFrom=null;
  /* Sorular sayfasında alt menüde Defter seçili görünsün */
  if(k==='soru')$$('.nav button').forEach(b=>b.classList.toggle('on',b.dataset.g==='konu'))}
addEventListener('hashchange',()=>requestAnimationFrame(prePlace));
addEventListener('hashchange',e=>{
  const k=location.hash.slice(1);
  if(duoOf(k)!==DUOS[0]){bookPending=null;resetSlide();requestAnimationFrame(onRoute);return}
  if(bookPending===k){bookPending=null;resetSlide();return}
  bookPending=null;
  const sg=decorate(k),from=new URL(e.oldURL).hash.slice(1),prev=idx(DUOS[0],from),next=idx(DUOS[0],k);
  if(!sg||prev<0||prev===next||RMo||curP!==k){resetSlide();return}
  /* Adres dışarıdan değişti (geri tuşu, alt menü): sayfa çizildikten sonraki ilk karede kaydır */
  if(!slide||slide.settling||slide.b.id!=='p-'+k)startSlide(from,k);
  slide.a.classList.remove('hide');
  const p=slide;moveLine(from,k);
  requestAnimationFrame(()=>{if(slide===p)finishSlide(true).then(ok=>{if(ok&&slide===p)resetSlide()})});
});

/* --- ana ekran: iki kısayol yerine tek kısayol; alt menüde "Defter" --- */
function homeRows(){DUOS.forEach(d=>{const [a,b]=d.p.map(x=>x[0]);
    const ra=document.querySelector('#p-home .row[data-g="'+a+'"]'),rb=document.querySelector('#p-home .row[data-g="'+b+'"]');
    if(rb)rb.classList.add('duo-hide');
    if(ra){const n=ra.querySelector('.n');if(n&&n.firstChild&&n.firstChild.nodeType===3){if(n.firstChild.textContent!==d.n)n.firstChild.textContent=d.n;const sm=n.querySelector('small');if(sm&&sm.textContent!==d.s)sm.textContent=d.s}}});
  const nb=document.querySelector('.nav button[data-g="konu"]');if(nb){const t=[...nb.childNodes].find(x=>x.nodeType===3&&x.textContent.trim());if(t&&t.textContent!=='Defter')t.textContent='Defter'}}
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);homeRows();DUOS.forEach(d=>d.p.forEach(([k])=>decorate(k)));onRoute();
  /* Sorular sayfasını boşta önceden hazırla: ilk kaydırmada çizim beklenmesin */
  const pre=()=>{const b=$('#p-soru');if(b&&!b.querySelector('#sq-hero > *'))b.dispatchEvent(new Event('bookprepare'))};
  (window.requestIdleCallback||(f=>setTimeout(f,1200)))(pre,{timeout:2500});prePlace()}},300);
/* başka modüller başlığı yeniden yazarsa (sınav türü değişimi vb.) geri al */
new MutationObserver(()=>{DUOS.forEach(d=>d.p.forEach(([k])=>{const lt=document.querySelector('#p-'+k+'>.in>h1.lt');if(lt&&lt.textContent!==d.n)lt.textContent=d.n}))}).observe(document.body,{subtree:true,characterData:true,childList:true});
})();
