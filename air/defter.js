/* Studora Airlines · yaprakları çevrilen pasaport.
   StudoraDefter.kur(kap,{kapak,ic,sayfalar,git}) → {git,kapat}. Dar ekranda tek sayfa, genişte çift sayfa. */
(()=>{
'use strict';
const sade=matchMedia('(prefers-reduced-motion:reduce)');
const el=(sinif,html='')=>{const e=document.createElement('div');e.className=sinif;e.innerHTML=html;return e};
const sinir=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
function kur(kap,{kapak,ic='',sayfalar,git:ilk=1,etiket=[]}){
 kap.replaceChildren();
 const kitap=el('df'),govde=el('df-ic'),yol=el('df-yol');
 yol.innerHTML='<button type="button" aria-label="Önceki sayfa"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg></button><span aria-live="polite"></span><button type="button" aria-label="Sonraki sayfa"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg></button>';
 const [geri,yazi,ileri]=yol.children;
 kitap.append(govde);kap.append(kitap,yol);
 let cift=null,yaprak=[],sira=0,kare=0,surukle=null,bitti=false;
 const sayfaEl=sayfalar.map(h=>el('df-s',h));
 const yuz=(on,icerik)=>{const f=el(on?'df-on':'df-arka');f.append(icerik,el('df-golge'));return f};
 /* p: 0 sağda duruyor, 1 sola çevrilmiş */
 function konum(y,p){
  y.p=p;
  const k=Math.sin(p*Math.PI),s=y.e.style;
  s.transform='perspective(2100px) rotateY('+(-180*p).toFixed(2)+'deg) skewY('+(-2.6*k).toFixed(2)+'deg)';
  s.zIndex=p>.5?100+y.i:300-y.i;
  s.setProperty('--k',k.toFixed(3));
  s.setProperty('--sol',cift?1:sinir(2.4-2.4*p).toFixed(3));
  y.e.classList.toggle('hareket',p>0&&p<1);
  s.visibility=(p>0&&p<1)||((cift||p<1)&&Math.abs(y.i-sira)<=1)?'visible':'hidden'
 }
 function durum(){
  yaprak.forEach(y=>konum(y,y.p));
  govde.style.setProperty('--ac',yaprak[0].p);
  geri.disabled=sira===0;ileri.disabled=sira>=enCok();
  yaprak.forEach(y=>{const gorunen=y.i===sira||(cift&&y.i===sira-1);y.e.inert=!gorunen;y.e.setAttribute('aria-hidden',String(!gorunen));
   const [on,arka]=y.e.children;on.inert=y.i!==sira;if(arka)arka.inert=y.i!==sira-1});
  const s=sira===0?'Kapak':cift?[etiket[2*sira-3],etiket[2*sira-2]].filter(Boolean).join(' · '):etiket[sira-1]||'';
  yazi.textContent=s
 }
 /* sira: çevrilmiş yaprak sayısı. Son yaprağın arkasında sayfa varsa o da çevrilebilir. */
 const enCok=()=>yaprak.length-(cift&&sayfaEl.length%2===0?0:1);
 const sirasi=n=>n<1?0:cift?Math.floor(n/2)+1:n;
 function diz(){
  const yeni=kap.clientWidth>=760;
  if(yeni===cift)return;
  // sayfa numarası: 0 kapak, 1 kimlik …
  const hedef=cift===null?ilk:!sira?0:cift?Math.min(sayfaEl.length,2*sira-1):sira;
  cift=yeni;kitap.classList.toggle('cift',cift);
  govde.replaceChildren(el('df-son'));
  yaprak=[];
  const ekle=(on,arka)=>{const e=el('df-y'),i=yaprak.length;e.append(yuz(true,on),yuz(false,arka||el('df-s df-bos')));govde.append(e);yaprak.push({e,i,p:0})};
  const kap_=el('df-kapak');kap_.style.backgroundImage='url('+kapak+')';
  ekle(kap_,el('df-ickapak',ic));
  if(cift)for(let i=0;i<sayfaEl.length;i+=2)ekle(sayfaEl[i],sayfaEl[i+1]);
  else sayfaEl.forEach(s=>ekle(s));
  sira=sinir(sirasi(hedef),0,enCok());
  yaprak.forEach(y=>y.p=y.i<sira?1:0);
  durum()
 }
 function canlandir(){
  cancelAnimationFrame(kare);
  let son=performance.now();
  const adim=now=>{
   if(bitti||!kap.isConnected)return;
   const dt=Math.min(40,now-son)/1000;son=now;let hareket=false;
   for(const y of yaprak){
    if(surukle?.y===y){hareket=true;continue}
    const h=y.i<sira?1:0;
    if(y.p===h)continue;
    y.v=(y.v||0)+((h-y.p)*46-(y.v||0)*12.6)*dt;
    let p=y.p+y.v*dt;
    if((Math.abs(h-p)<.0025&&Math.abs(y.v)<.05)||p>1&&h===1||p<0&&h===0){p=h;y.v=0}
    y.p=p;hareket=hareket||p!==h
   }
   durum();
   kare=hareket?requestAnimationFrame(adim):0
  };
  if(sade.matches){yaprak.forEach(y=>{y.p=y.i<sira?1:0;y.v=0});return durum()}
  kare=requestAnimationFrame(adim)
 }
 function cevir(n){n=sinir(n,0,enCok());if(n===sira)return;sira=n;canlandir()}
 geri.onclick=()=>cevir(sira-1);ileri.onclick=()=>cevir(sira+1);
 kitap.addEventListener('keydown',e=>{const d={ArrowLeft:-1,ArrowRight:1}[e.key];if(d){e.preventDefault();cevir(sira+d)}});
 /* parmakla çevirme */
 let bas=null;
 govde.addEventListener('pointerdown',e=>{if(e.button||!e.isPrimary)return;bas={x:e.clientX,y:e.clientY,id:e.pointerId,t:e.timeStamp}});
 govde.addEventListener('pointermove',e=>{
  if(!bas||e.pointerId!==bas.id)return;
  const dx=e.clientX-bas.x,dy=e.clientY-bas.y;
  if(!surukle){
   if(Math.abs(dx)<9)return;
   if(Math.abs(dy)>Math.abs(dx)){bas=null;return}
   const y=dx<0?yaprak[sira]:yaprak[sira-1];
   if(!y||(dx<0&&sira>=enCok())){bas=null;return}
   surukle={y,bas:y.p,yon:dx<0?1:-1,son:e.clientX,t:e.timeStamp,hiz:0};
   try{govde.setPointerCapture(e.pointerId)}catch{}
   canlandir()
  }
  const g=yaprak[0].e.clientWidth*1.15;
  surukle.y.p=sinir(surukle.bas-dx/g);
  const dt=e.timeStamp-surukle.t;if(dt>0)surukle.hiz=surukle.hiz*.5+(-(e.clientX-surukle.son)/dt)*.5;
  surukle.son=e.clientX;surukle.t=e.timeStamp
 });
 const birak=e=>{
  if(!bas||e.pointerId!==bas.id)return;bas=null;
  if(!surukle)return;
  const {y,yon,hiz}=surukle;surukle=null;y.v=sinir(hiz*4,-6,6);
  const gec=yon>0?y.p>.34||hiz>.45:y.p<.66||hiz<-.45;
  if(gec)sira=yon>0?y.i+1:y.i;
  govde.addEventListener('click',e=>{e.stopPropagation();e.preventDefault()},{capture:true,once:true});
  setTimeout(()=>govde.dispatchEvent(new MouseEvent('click',{bubbles:false})),0);
  canlandir()
 };
 govde.addEventListener('pointerup',birak);govde.addEventListener('pointercancel',birak);
 const olc=new ResizeObserver(diz);olc.observe(kap);
 diz();
 /* ilk açılış: kapak görünür, sonra istenen sayfaya kadar çevrilir */
 if(!sade.matches&&sira>0){
  const hedef=sira;yaprak.forEach(y=>y.p=0);sira=0;durum();kitap.classList.add('gelen');
  setTimeout(()=>{if(bitti||!kap.isConnected)return;let k=0;const ilerle=()=>{if(bitti||!kap.isConnected||sira>=hedef)return;sira++;canlandir();if(sira<hedef)setTimeout(ilerle,k++<1?300:130)};ilerle()},620)
 }
 return {git:n=>cevir(sirasi(n)),kapat(){bitti=true;cancelAnimationFrame(kare);olc.disconnect()}}
}
window.StudoraDefter={kur};
})();
