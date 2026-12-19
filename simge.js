/* Studora ana ekran simgeleri ve bilgisayar kenar menüsü. */
(()=>{
/* Sabit SVG çizimlerinde kontur ortak. Kart ve liste aynı simgeyi kullanır. */
const iconArt={
  konu:`
    <path fill="#6252ec" d="M2 12q11-4 22 2 11-6 22-2v27q-12-3-22 3-10-6-22-3Z"/>
    <path fill="#fffbee" d="M5 7q9-2 19 3 10-5 19-3v27q-10-1-19 4-9-5-19-4Z"/>
    <path d="M24 10v27M10 14q4 0 9 2m-9 4q4 0 9 2m-9 4 5 .6" stroke-width="2"/>
    <path fill="#ff7454" d="M30 8v14l4-3 4 2V7q-4 0-8 1Z"/>`,
  oda:`
    <path d="M28 39 39 22 28 10" stroke-width="5"/>
    <path d="M28 39 39 22 28 10" stroke="#fffbed" stroke-width="1.4"/>
    <circle cx="39" cy="22" r="3" fill="#8981ff"/>
    <path fill="#7264ff" d="M17 43v-1q0-5 6-5h10q6 0 6 5v1Z"/>
    <g transform="rotate(35 19 16)">
      <circle cx="19" cy="22" r="5" fill="#fffbed"/>
      <path fill="#ffc535" d="M5 21h28l-4-4a10 10 0 0 0-20 0Z"/>
    </g>
    <path d="m7 30-3 3m10-1-1 5m-7-14-3 1"/>`,
  calisma:`
    <g transform="rotate(10 24 26)">
      <path d="M24 8v4m12 4 3-4m-2-2 4 4" stroke-width="3"/>
      <rect x="18" y="2" width="12" height="6" rx="2.5" fill="#ff6758"/>
      <circle cx="24" cy="28" r="17" fill="#fff9e7"/>
      <path fill="#ff6855" stroke="none" d="M24 15a13 13 0 0 1 11.3 19L24 28Z"/>
      <path d="M24 15v2m13 11h-2M24 41v-2M11 28h2m11 0 6-7"/>
      <circle cx="24" cy="28" r="2.4" fill="currentColor"/>
    </g>`,
  isi:`
    <rect x="5" y="29" width="9" height="13" rx="2" fill="#fffbee"/>
    <rect x="20" y="22" width="9" height="20" rx="2" fill="#26cb97"/>
    <rect x="35" y="15" width="9" height="27" rx="2" fill="#6559ef"/>
    <path d="m5 21 12-10 7 4L38 4m-9 0h9v7" stroke-width="3"/>`,
  plan:`
    <g transform="rotate(-6 24 24)">
      <rect x="5" y="8" width="38" height="35" rx="6" fill="#fffbee"/>
      <path fill="#ff7464" d="M5 18v-4q0-6 6-6h26q6 0 6 6v4Z"/>
      <path d="M15 4v8M33 4v8" stroke-width="3.5"/>
      <path d="m16 30 5 5 11-11" stroke-width="3.7"/>
    </g>`,
  tekrar:`
    <path fill="#fffbee" d="M4 22A20 20 0 0 1 36 8l4-4 1 14-14-1 4-4A13 13 0 0 0 11 23Z"/>
    <path fill="#8566f6" d="M44 26A20 20 0 0 1 12 40l-4 4-1-14 14 1-4 4a13 13 0 0 0 20-10Z"/>
    <path d="M24 17q1 6 7 7-6 1-7 7-1-6-7-7 6-1 7-7" fill="currentColor" stroke="none"/>`,
  flashcard:`
    <rect x="6" y="5" width="27" height="34" rx="4" fill="#6b55ef" transform="rotate(-14 19 22)"/>
    <g transform="rotate(9 29 27)">
      <rect x="15" y="10" width="28" height="33" rx="4" fill="#fffbee"/>
      <path fill="#ffca36" d="m29 17 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1Z" stroke-width="2"/>
    </g>`,
  notlar:`
    <path fill="#fffbee" d="M6 40V9q0-3 3-3h23q3 0 3 3v24L25 43H9q-3 0-3-3Z"/>
    <path d="M12 14h15m-15 7h9m-9 7h4M25 43v-7q0-3 3-3h7"/>
    <g transform="rotate(36 34 20)">
      <path fill="#ff7658" d="M30 7q0-3 3-3h2q3 0 3 3v21l-4 7-4-7Z"/>
      <path d="M30 11h8m-8 17h8"/>
    </g>`,
  sp:`
    <path fill="#ff8559" d="M8 14h32l3 25q.5 4-4 4H9q-4.5 0-4-4Z"/>
    <path d="M16 18v-6a8 8 0 0 1 16 0v6" stroke-width="3"/>
    <path fill="#fff5ae" d="m24 20 3 6 7 1-5 5 1 6-6-3-6 3 1-6-5-5 7-1Z" stroke-width="2"/>`,
  siralama:`
    <path d="M12 10H3q0 15 13 15m20-15h9q0 15-13 15" fill="none" stroke-width="3"/>
    <path fill="#ffd64e" d="M11 5h26v10q0 12-10 15v7h-6v-7Q11 27 11 15Z"/>
    <rect x="13" y="37" width="22" height="6" rx="2.5" fill="#fffbee"/>
    <path d="m21 15 4-3v10m-3 0h6" stroke-width="2.6"/>`,
  arkadas:`
    <path fill="#8577ff" d="M20 23q0-6 6-6h13q6 0 6 6v10q0 6-6 6h-1l1 6-9-6h-4q-6 0-6-6Z"/>
    <path fill="#fffbee" d="M3 11q0-7 7-7h16q7 0 7 7v12q0 7-7 7h-9L7 36l1-6q-5-1-5-7Z"/>
    <path fill="#ff6084" d="M18 24C4 15 14 8 18 14 22 8 32 15 18 24Z" stroke-width="2"/>`,
  bahce:`
    <path fill="#22c992" d="M24 24Q23 4 43 4q0 20-19 20ZM24 24Q5 26 4 9q17-2 20 15Z"/>
    <path d="M24 30v-6l10-10M24 24l-10-7"/>
    <path fill="#ff9364" d="M10 29h28l-4 15H14Z"/>
    <rect x="8" y="27" width="32" height="6" rx="2" fill="#fff7e2"/>`,
  rozet:'<circle cx="24" cy="18" r="14" fill="#ffdb66"/><path d="m16 30-3 14 11-6 11 6-3-14"/>',
  soru:'<circle cx="24" cy="24" r="20" fill="#fffbee"/><path d="M17 18a7 7 0 1 1 10 6q-3 1-3 5m0 6h.01" stroke-width="3"/>'
};
const k4svg=k=>`<svg class="k4" viewBox="0 0 48 48" aria-hidden="true" data-c="1" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">${iconArt[k]}</svg>`;
const MAP=[['.row[data-g="sayac"]','sayac'],['.row[data-g="konu"]','konu'],['.row[data-g="calisma"]','calisma'],
 ['.row[data-g="isi"]','isi'],['.row[data-g="analiz"]','isi'],['.row[data-g="plan"]','plan'],['.row[data-g="hedef"]','plan'],
 ['.row[data-g="tekrar"]','tekrar'],['.row[data-g="flashcard"]','flashcard'],['.row[data-g="notlar"]','notlar'],['#rm-home','oda'],
 ['.row[data-g="sp"]','sp'],['.row[data-g="envanter"]','envanter'],['.row[data-g="siralama"]','siralama'],['.row[data-g="arkadas"]','arkadas'],
 ['.row[data-g="bahce"]','bahce'],['.row[data-g="rozet"]','rozet'],['.row[data-g="soru"]','soru']];
function icons(){const home=document.getElementById('p-home');if(!home)return;
  for(const [sel,k] of MAP)home.querySelectorAll(sel).forEach(r=>{const ib=r.querySelector(':scope>.ib');if(ib&&iconArt[k]&&ib.dataset.sym!=='k4'+k){ib.dataset.sym='k4'+k;ib.classList.add('kb');ib.innerHTML=k4svg(k)}})}
// İlk açılışta eski simgelerin kısa süreli görünmesini önle.
icons();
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

function tick(){try{icons()}catch(e){}try{side()}catch(e){}}
const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);tick();
  const home=document.getElementById('p-home');if(home)new MutationObserver(()=>{clearTimeout(tick.t);tick.t=setTimeout(icons,60)}).observe(home,{childList:true,subtree:true});
  setInterval(side,4000)}},300);
})();
