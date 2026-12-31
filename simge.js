/* Studora: ana ekran simgeleri ve bilgisayar kenar menüsü.
   - Ana ekran kartlarında Studora'ya özel çizgi simgeler.
   - Bilgisayarda sol menü: panelsiz, mor ışıklı görünüm, "MENÜ" etiketi ve altta profil kartı. */
(()=>{
/* Ana ekrana özel 24 birimlik çizgi simgeleri. */
const paths={
 konu:'M12 6Q8.5 3.2 2 4.6v14Q8.5 17 12 20q3.5-3 10-1.4v-14Q15.5 3.2 12 6v14',
 oda:'M9.6 5.8a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0ZM19.6 5.8a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0ZM2 13.5c.3-2.1 2.4-3.1 5-3.1s4.6 1 5 3.1c.4-2.1 2.4-3.1 5-3.1s4.7 1 5 3.1M2 13.5q5-.4 10 2.1 5-2.5 10-2.1v5.7q-5-.4-10 2-5-2.4-10-2zm10 2.1v5.6',
 calisma:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0M10 2h4M12 2v3.8M18 8l2-2M12 14l3-4',
 isi:'M3 20.5h18M5 16v-4M12 16V8M19 16V3.5',
 plan:'M3 8h18M7 2v4M17 2v4M5.5 4h13A2.5 2.5 0 0 1 21 6.5v12a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-12A2.5 2.5 0 0 1 5.5 4M8.5 14.5l2.2 2.1 4.7-4.8',
 tekrar:'M17 2.8 21 7l-4 4.2M21 7H8a5 5 0 0 0-5 5M7 21.2 3 17l4-4.2M3 17h13a5 5 0 0 0 5-5',
 flashcard:'M10 6.5h9.5a2 2 0 0 1 2 2V19a2 2 0 0 1-2 2H10a2 2 0 0 1-2-2V8.5a2 2 0 0 1 2-2ZM4.8 17.5 2.5 6.7a2 2 0 0 1 1.6-2.4l9-1.9a2 2 0 0 1 2.4 1.3',
 notlar:'M14 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10ZM14 21v-4a2 2 0 0 1 2-2h4M8 8h8M8 12h5',
 sozluk:'M5 5.5A2.5 2.5 0 0 1 7.5 3H19v15H7.5A2.5 2.5 0 0 0 5 20.5ZM5 20.5A.5.5 0 0 0 5.5 21H19M9.5 13.5 12 7l2.5 6.5M10.3 11.5h3.4',
 harita:'M9 4 3 6.5v13L9 17l6 3 6-2.5v-13L15 7ZM9 4v13M15 7v13',
 sp:'M5 7h14l1.5 12a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2ZM8 9V6a4 4 0 0 1 8 0v3',
 siralama:'M6 3h12v5a6 6 0 1 1-12 0ZM6 5H2v2a5 5 0 0 0 5 5M18 5h4v2a5 5 0 0 1-5 5M12 14v6M8 21h8',
 arkadas:'M13 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M2 20a7 5 0 0 1 14 0M16 4.5a3.8 3.8 0 0 1 0 7.2M18 15a5 5 0 0 1 4 5',
 bahce:'M12 21v-7C5 14 2 10 2 5q10 0 10 9c0-7 2-11 10-11 0 6-2 10-10 11M6 21h12',
 rozet:'M19 9a7 7 0 1 1-14 0 7 7 0 1 1 14 0M8 15l-1 7 5-3 5 3-1-7',
 soru:'M9 9a3 3 0 1 1 5 2.2q-2 1.5-2 3M12 17h.01M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0'
};
const k4svg=k=>'<svg class="k4" viewBox="0 0 24 24" aria-hidden="true" data-c="1" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>';
const MAP=[['.row[data-g="sayac"]','sayac'],['.row[data-g="konu"]','konu'],['.row[data-g="calisma"]','calisma'],
 ['.row[data-g="isi"]','isi'],['.row[data-g="analiz"]','isi'],['.row[data-g="plan"]','plan'],['.row[data-g="hedef"]','plan'],
 ['.row[data-g="tekrar"]','tekrar'],['.row[data-g="flashcard"]','flashcard'],['.row[data-g="notlar"]','notlar'],['.row[data-g="harita"]','harita'],['.row[data-g="sozluk"]','sozluk'],['#rm-home','oda'],
 ['.row[data-g="sp"]','sp'],['.row[data-g="envanter"]','envanter'],['.row[data-g="siralama"]','siralama'],['.row[data-g="arkadas"]','arkadas'],
 ['.row[data-g="bahce"]','bahce'],['.row[data-g="rozet"]','rozet'],['.row[data-g="soru"]','soru']];
function icons(){const home=document.getElementById('p-home');if(!home)return;
  for(const [sel,k] of MAP)home.querySelectorAll(sel).forEach(r=>{const ib=r.querySelector(':scope>.ib');if(ib&&paths[k]&&ib.dataset.sym!=='k4'+k){ib.dataset.sym='k4'+k;ib.classList.add('kb');ib.innerHTML=k4svg(k)}})}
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

/* ---------- telefon: menüdeki Profil düğmesinde kullanıcının kendi fotoğrafı ---------- */
let last='';
function photo(){const i=document.querySelector('.nav-cap>[data-g="profil"] i');if(!i)return;
  let u='';try{u=me()}catch(e){}
  const src=u&&typeof FR!=='undefined'&&FR.prof&&(FR.prof[u]||{}).photo||'';if(src===last)return;last=src;
  let av=null;if(src)try{av=avatar(u,28,false)}catch(e){}
  if(av&&av.querySelector('img'))i.replaceChildren(av);else i.innerHTML=svg('user')}

const menu=window.KIS?side:photo;
function tick(){try{icons()}catch(e){}try{menu()}catch(e){}}
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);tick();
  const home=document.getElementById('p-home');if(home)new MutationObserver(()=>{clearTimeout(tick.t);tick.t=setTimeout(icons,60)}).observe(home,{childList:true,subtree:true});
  setInterval(menu,4000)}},300);
})();
