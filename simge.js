/* Studora: ana ekran simgeleri ve bilgisayar kenar menüsü.
   - Ana ekran kartlarının simgeleri yenilendi (renkli, parlak stil aynen kalır; yalnızca çizimler değişir).
   - Bilgisayarda sol menü: panelsiz, mor ışıklı görünüm, "MENÜ" etiketi ve altta profil kartı. */
(()=>{
const P=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">'+d+'</svg>';
const G={
 hourglass:P('<path d="M6.5 7h11M6.5 17h11"/><path d="M6 20v-2a6 6 0 1 1 12 0v2a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1z"/><path d="M6 4v2a6 6 0 1 0 12 0V4a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1z"/>'),
 notebook:P('<path d="M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zM9 4v16"/><path d="M13 8h2M13 12h2"/>'),
 clock:P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 3"/>'),
 chart:P('<path d="M3 3v18h18"/><circle cx="9" cy="9" r="2"/><circle cx="19" cy="7" r="2"/><circle cx="14" cy="15" r="2"/><path d="M10.16 10.62l2.34 2.88M15.09 13.33l2.84-4.59"/>'),
 calendar:P('<rect x="4" y="5" width="16" height="16" rx="2"/><path d="M16 3v4M8 3v4M4 11h16M11 15h1v3"/>'),
 repeat:P('<path d="M4 12V9a3 3 0 0 1 3-3h13m-3-3 3 3-3 3"/><path d="M20 12v3a3 3 0 0 1-3 3H4m3 3-3-3 3-3"/>'),
 cards:P('<path d="M3.6 7.2l7.14-3.11a.96.96 0 0 1 1.27.53l4.92 11.9a1 1 0 0 1-.51 1.3l-7.14 3.11a.96.96 0 0 1-1.27-.53L3.09 8.5a1 1 0 0 1 .51-1.3z"/><path d="M15 4h1a1 1 0 0 1 1 1v3.5M20 6c.26.11.52.22.77.32a1 1 0 0 1 .53 1.31L19 13"/>'),
 file:P('<path d="M14 3v4a1 1 0 0 0 1 1h4"/><path d="M17 21H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h7l5 5v11a2 2 0 0 1-2 2z"/><path d="M9 9h1M9 13h6M9 17h6"/>'),
 users:P('<circle cx="9" cy="7" r="4"/><path d="M3 21v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 3.13a4 4 0 0 1 0 7.75M21 21v-2a4 4 0 0 0-3-3.85"/>'),
 star:P('<path d="M12 17.75l-6.17 3.25 1.18-6.88-5-4.87 6.9-1L12 2l3.09 6.25 6.9 1-5 4.87 1.18 6.88z"/>'),
 box:P('<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3M12 12l8-4.5M12 12v9M12 12L4 7.5"/>'),
 trophy:P('<path d="M8 21h8M12 17v4M7 4h10M17 4v8a5 5 0 0 1-10 0V4"/><circle cx="5" cy="9" r="2"/><circle cx="19" cy="9" r="2"/>'),
 userHeart:P('<circle cx="10" cy="8" r="4"/><path d="M3.5 21v-1.5A5.5 5.5 0 0 1 9 14h2.5M18.5 13v8M14.5 17h8"/>'),
 plant:P('<path d="M2 9a10 10 0 1 0 20 0"/><path d="M12 19A10 10 0 0 1 22 9M2 9a10 10 0 0 1 10 10M12 4a9.7 9.7 0 0 1 2.99 7.5M9.01 11.5A9.7 9.7 0 0 1 12 4"/>'),
 medal:P('<path d="M12 4v3M8 4v6M16 4v6"/><path d="M12 18.5L9 20l.5-3.5-2-2 3-.5L12 11l1.5 3 3 .5-2 2 .5 3.5z"/>'),
 target:P('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
 list:P('<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8.5l1.5 1.5L12 7.5M8 14.5l1.5 1.5L12 13.5M14.5 9h2M14.5 15h2"/>')
};
const MAP=[['.row[data-g="sayac"]','hourglass'],['.row[data-g="konu"]','notebook'],['.row[data-g="calisma"]','clock'],
 ['.row[data-g="isi"]','chart'],['.row[data-g="analiz"]','chart'],['.row[data-g="plan"]','calendar'],['.row[data-g="hedef"]','target'],
 ['.row[data-g="tekrar"]','repeat'],['.row[data-g="flashcard"]','cards'],['.row[data-g="notlar"]','file'],['#rm-home','users'],
 ['.row[data-g="sp"]','star'],['.row[data-g="envanter"]','box'],['.row[data-g="siralama"]','trophy'],['.row[data-g="arkadas"]','userHeart'],
 ['.row[data-g="bahce"]','plant'],['.row[data-g="rozet"]','medal'],['.row[data-g="soru"]','list']];
function icons(){const home=document.getElementById('p-home');if(!home)return;
  for(const [sel,k] of MAP)home.querySelectorAll(sel).forEach(r=>{const ib=r.querySelector(':scope>.ib');if(ib&&ib.dataset.sym!==k){ib.dataset.sym=k;ib.innerHTML=G[k];requestAnimationFrame(()=>center(ib))}})}
/* sembol kutunun tam ortasında dursun: çizimin gerçek sınırlarına göre görünüm kutusu ortalanır */
function center(ib){const sv=ib.querySelector('svg');if(!sv||sv.dataset.c)return;try{const b=sv.getBBox();if(!b.width)return;const cx=b.x+b.width/2,cy=b.y+b.height/2;
  sv.setAttribute('viewBox',(cx-12).toFixed(2)+' '+(cy-12).toFixed(2)+' 24 24');sv.dataset.c='1'}catch(e){}}

/* ---------- bilgisayar kenar menüsü ---------- */
let card=null,lastTxt='';
function side(){const nav=document.querySelector('#app .nav');if(!nav)return;
  if(!nav.querySelector('.nv-lbl')){const cmd=nav.querySelector('.cmdk-btn'),brand=nav.querySelector('.brand'),lbl=document.createElement('div');
    lbl.className='nv-lbl';lbl.textContent='MENÜ';lbl.setAttribute('aria-hidden','true');(cmd||brand)?.after(lbl)}
  if(!card||!card.isConnected){card=document.createElement('button');card.type='button';card.className='nv-me';card.setAttribute('aria-label','Profilim');
    card.onclick=()=>{try{go('profil')}catch(e){location.hash='profil'}};nav.append(card);lastTxt='';
    /* menü yerine oturana kadar kart görünmez: sayfa yüklenirken üstte belirip aşağı kaymasın */
    const c=card;requestAnimationFrame(()=>requestAnimationFrame(()=>{if(c.isConnected)c.classList.add('in')}))}
  let u='';try{u=me()}catch(e){}if(!u){card.hidden=true;return}card.hidden=false;
  let name='',lv='',sp='';try{name=nameOf(u)}catch(e){}try{lv='Seviye '+xpLevel(xpTotal(S)).level}catch(e){}
  try{const b=typeof SPX!=='undefined'&&SPX.sp&&SPX.sp.bal;if(Number.isFinite(b))sp=b.toLocaleString('tr-TR')+' SP'}catch(e){}
  const txt=u+'|'+name+'|'+lv+'|'+sp+'|'+((typeof FR!=='undefined'&&FR.prof&&FR.prof[u]||{}).photo||'');if(txt===lastTxt)return;lastTxt=txt;
  let av=null;try{av=avatar(u,30,false)}catch(e){}
  const t=document.createElement('span');t.className='nv-me-t';
  const b=document.createElement('b');b.textContent=name||'Profil';const s=document.createElement('small');s.textContent=[lv,sp].filter(Boolean).join(' · ');
  t.append(b,s);card.replaceChildren(...(av?[av]:[]),t)}

function recenter(){const home=document.getElementById('p-home');if(home)home.querySelectorAll('.ib[data-sym] svg:not([data-c])').forEach(sv=>center(sv.parentElement))}
addEventListener('hashchange',()=>setTimeout(recenter,120));
function tick(){try{icons()}catch(e){}try{side()}catch(e){}try{recenter()}catch(e){}}
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);tick();
  const home=document.getElementById('p-home');if(home)new MutationObserver(()=>{clearTimeout(tick.t);tick.t=setTimeout(icons,60)}).observe(home,{childList:true,subtree:true});
  setInterval(side,4000)}},300);
})();
