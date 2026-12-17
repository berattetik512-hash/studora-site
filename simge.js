/* Studora: ana ekran simgeleri ve bilgisayar kenar menüsü.
   - Ana ekran kartlarında Studora'ya özel dolu, katmanlı simgeler (renkli kutu, beyaz simge).
   - Bilgisayarda sol menü: panelsiz, mor ışıklı görünüm, "MENÜ" etiketi ve altta profil kartı. */
(()=>{
/* Studora'ya özel simge seti (dolu, katmanlı, 24px ızgara): .p ana şekil · .s ikincil · .s2 en soluk · .a vurgu.
   Renkli kutuda beyaz simge; her bölümün kendi rengi var. Çalışma Odası: açık kapı · Arkadaşlar: iki kişi · Bahçe: filiz. */
const K4={
 konu:"<rect class=\"s\" x=\"7.2\" y=\"3.4\" width=\"12.6\" height=\"18.2\" rx=\"2.4\"/><path class=\"p\" fill-rule=\"evenodd\" d=\"M6.6 2.4h8.8a2.6 2.6 0 0 1 2.6 2.6v13.4a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 18.4V5a2.6 2.6 0 0 1 2.6-2.6Zm1.3 1.2h-.2a.6.6 0 0 0-.6.6v15a.6.6 0 0 0 .6.6h.2Zm2.6 7.9a1.05 1.05 0 0 0 0 2.1h4.4a1.05 1.05 0 0 0 0-2.1Z\"/><path class=\"a\" d=\"M12.6 2.4h2.9v6.4l-1.45-1.15-1.45 1.15Z\"/>",
 oda:"<defs><linearGradient id=\"G\" x1=\"0\" y1=\"0\" x2=\"0\" y2=\"1\"><stop offset=\"0\" style=\"stop-color:var(--k4g);stop-opacity:.75\"/><stop offset=\"1\" style=\"stop-color:var(--k4g);stop-opacity:0\"/></linearGradient></defs><rect class=\"s\" x=\"7\" y=\"4.6\" width=\"10\" height=\"16.8\"/><path fill=\"url(#G)\" d=\"M12.4 21.4H17L21.8 23.6H12.6Z\"/><path class=\"p\" fill-rule=\"evenodd\" d=\"M6.8 2.6h10.4a1.8 1.8 0 0 1 1.8 1.8v17H5v-17a1.8 1.8 0 0 1 1.8-1.8ZM7 4.6v16.8h10V4.6Z\"/><path class=\"p\" d=\"M7.9 5.5 12.4 6.6V20.2L7.9 21.4Z\"/><circle class=\"a\" cx=\"11.3\" cy=\"13.6\" r=\".85\"/>",
 calisma:"<rect class=\"p\" x=\"9.8\" y=\"1.6\" width=\"4.4\" height=\"2.4\" rx=\"1.2\"/><rect class=\"p\" x=\"11.1\" y=\"3.4\" width=\"1.8\" height=\"2.6\"/><rect class=\"p\" x=\"17\" y=\"4.7\" width=\"3\" height=\"2\" rx=\"1\" transform=\"rotate(45 18.5 5.7)\"/><circle class=\"s\" cx=\"12\" cy=\"13.5\" r=\"6.2\"/><path class=\"a\" d=\"M12 13.5V7.3a6.2 6.2 0 0 1 5.37 9.3Z\"/><path class=\"p\" fill-rule=\"evenodd\" d=\"M12 5.2a8.3 8.3 0 1 1 0 16.6 8.3 8.3 0 0 1 0-16.6Zm0 2.1a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4Z\"/><circle class=\"p\" cx=\"12\" cy=\"13.5\" r=\"1.3\"/>",
 isi:"<rect class=\"s2\" x=\"3.1\" y=\"3.1\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"s\" x=\"9.35\" y=\"3.1\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"a\" x=\"15.6\" y=\"3.1\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"s\" x=\"3.1\" y=\"9.35\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"p\" x=\"9.35\" y=\"9.35\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"s\" x=\"15.6\" y=\"9.35\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"p\" x=\"3.1\" y=\"15.6\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"s\" x=\"9.35\" y=\"15.6\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/><rect class=\"s2\" x=\"15.6\" y=\"15.6\" width=\"5.3\" height=\"5.3\" rx=\"1.5\"/>",
 plan:"<rect class=\"s\" x=\"2.8\" y=\"19.6\" width=\"8.6\" height=\"2.2\" rx=\"1.1\"/><rect class=\"p\" x=\"5\" y=\"2.6\" width=\"2.1\" height=\"18.6\" rx=\"1.05\"/><path class=\"p\" d=\"M7.1 3.6h11.1c.9 0 1.4 1 .9 1.7l-2.4 3.3 2.4 3.3c.5.7 0 1.7-.9 1.7H7.1Z\"/><circle class=\"a\" cx=\"13.2\" cy=\"17.3\" r=\"1.15\"/><circle class=\"a\" cx=\"16.6\" cy=\"18.7\" r=\"1.15\"/><circle class=\"a\" cx=\"20\" cy=\"19.7\" r=\"1.15\"/>",
 tekrar:"<path class=\"ss\" fill=\"none\" stroke-width=\"2.3\" stroke-linecap=\"round\" d=\"M15.8 5.42A7.6 7.6 0 1 1 8.2 5.42\"/><path class=\"a as\" stroke-width=\"1\" stroke-linejoin=\"round\" d=\"M10.45 4.12 8.78 7.63 6.58 3.82Z\"/><circle class=\"p\" cx=\"19.14\" cy=\"9.4\" r=\"1.85\"/><circle class=\"p\" cx=\"17.37\" cy=\"17.37\" r=\"1.85\"/><circle class=\"p\" cx=\"5.77\" cy=\"16.36\" r=\"1.85\"/>",
 flashcard:"<rect class=\"s\" x=\"3\" y=\"6.3\" width=\"12\" height=\"15.4\" rx=\"2.4\" transform=\"rotate(-11 9 14)\"/><rect class=\"p\" x=\"8.6\" y=\"2.6\" width=\"12.6\" height=\"16.2\" rx=\"2.5\"/><path class=\"a\" d=\"M15.9 5.6 12.2 11.3H14.9L13.9 15.8 17.6 10.1H14.9Z\"/>",
 notlar:"<path class=\"p\" fill-rule=\"evenodd\" d=\"M6.4 2.4h7.9l5.5 5.5v12.2a1.6 1.6 0 0 1-1.6 1.6H6.4a1.6 1.6 0 0 1-1.6-1.6V4a1.6 1.6 0 0 1 1.6-1.6Zm2.1 9.4a.85.85 0 0 0 0 1.7h7a.85.85 0 0 0 0-1.7Zm0 3.5a.85.85 0 0 0 0 1.7h7a.85.85 0 0 0 0-1.7Zm0 3.5a.85.85 0 0 0 0 1.7h4a.85.85 0 0 0 0-1.7Z\"/><path class=\"s\" d=\"M14.3 2.4v3.9a1.6 1.6 0 0 0 1.6 1.6h3.9Z\"/><rect class=\"a\" x=\"7.4\" y=\"7.4\" width=\"6.2\" height=\"2.4\" rx=\"1.2\"/>",
 sp:"<path class=\"ps\" fill=\"none\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"M8.8 10V6.6a3.2 3.2 0 0 1 6.4 0V10\"/><path class=\"p\" d=\"M5.3 8h13.4c.6 0 1 .5 1 1.1l-.9 10.6a2.2 2.2 0 0 1-2.2 2H7.4a2.2 2.2 0 0 1-2.2-2L4.3 9.1c0-.6.4-1.1 1-1.1Z\"/><path class=\"a\" d=\"M12 10.9c.4 1.9 1.3 2.9 3.2 3.3-1.9.4-2.8 1.4-3.2 3.3-.4-1.9-1.3-2.9-3.2-3.3 1.9-.4 2.8-1.4 3.2-3.3Z\"/>",
 siralama:"<rect class=\"s\" x=\"2.8\" y=\"12\" width=\"5.8\" height=\"9.6\" rx=\"1.4\"/><rect class=\"p\" x=\"9.1\" y=\"8.2\" width=\"5.8\" height=\"13.4\" rx=\"1.4\"/><rect class=\"s\" x=\"15.4\" y=\"14.6\" width=\"5.8\" height=\"7\" rx=\"1.4\"/><path class=\"a as\" stroke-width=\".8\" stroke-linejoin=\"round\" d=\"M9.4 6.4 8.9 2.6l2 1.6L12 2.2l1.1 2 2-1.6-.5 3.8Z\"/>",
 arkadas:"<circle class=\"s\" cx=\"16\" cy=\"8.6\" r=\"3\"/><path class=\"s\" d=\"M11.3 20.8c.4-3.5 2.3-5.9 4.7-5.9s4.3 2.4 4.7 5.9c.1.6-.3 1-.9 1h-7.6c-.6 0-1-.4-.9-1Z\"/><circle class=\"p\" cx=\"8.8\" cy=\"8.4\" r=\"3.7\"/><path class=\"p\" d=\"M2.3 20.4c.5-4 3.1-6.5 6.5-6.5s6 2.5 6.5 6.5c.1.7-.4 1.2-1.1 1.2H3.4c-.7 0-1.2-.5-1.1-1.2Z\"/>",
 bahce:"<path class=\"s\" d=\"M4.5 21.2c1.2-2.6 4.3-4.2 7.5-4.2s6.3 1.6 7.5 4.2c.2.5-.1 1-.7 1H5.2c-.6 0-.9-.5-.7-1Z\"/><path class=\"ps\" fill=\"none\" stroke-width=\"2\" stroke-linecap=\"round\" d=\"M12 17.6v-6.4\"/><path class=\"p\" fill-rule=\"evenodd\" d=\"M12 12.4C12 8.4 9.4 5.8 5 5.6c-.1 4.4 2.6 6.9 7 6.8ZM11.55 11.45 7.71 7.89 7.49 8.11 11.05 11.95Z\"/><path class=\"p\" fill-rule=\"evenodd\" d=\"M12 10.6c0-4.4 2.9-7.2 7.6-7.2.1 4.6-2.8 7.3-7.6 7.2ZM12.85 10.25 17.51 5.31 17.29 5.09 12.35 9.75Z\"/>",
 rozet:"<path class=\"s\" d=\"M7.2 2.6h3.6l2.5 5.6-3 1.9Z\"/><path class=\"s\" d=\"M16.8 2.6h-3.6l-2.5 5.6 3 1.9Z\"/><circle class=\"p\" cx=\"12\" cy=\"15\" r=\"6.4\"/><path class=\"a\" d=\"m12 11.4 1.1 2.2 2.4.35-1.75 1.7.42 2.4L12 16.9l-2.17 1.15.42-2.4-1.75-1.7 2.4-.35Z\"/>",
 soru:"<rect class=\"s\" x=\"4.6\" y=\"3.6\" width=\"14.8\" height=\"18.4\" rx=\"2.4\"/><rect class=\"p\" x=\"8.6\" y=\"2.2\" width=\"6.8\" height=\"3.6\" rx=\"1.2\"/><path class=\"ps\" fill=\"none\" stroke-width=\"2.3\" stroke-linecap=\"round\" stroke-linejoin=\"round\" d=\"m8.4 14.2 2.6 2.6 5-5.4\"/>",
 envanter:"<path class=\"p\" d=\"M12 2.8 20.2 7.1 12 11.4 3.8 7.1Z\"/><path class=\"s\" d=\"M3.8 8.3 11.4 12.3v9.2l-7.6-4.1Z\"/><path class=\"p\" d=\"M20.2 8.3 12.6 12.3v9.2l7.6-4.1Z\"/>",
 sayac:"<rect class=\"p\" x=\"5.4\" y=\"2.4\" width=\"13.2\" height=\"2.2\" rx=\"1.1\"/><rect class=\"p\" x=\"5.4\" y=\"19.4\" width=\"13.2\" height=\"2.2\" rx=\"1.1\"/><path class=\"s\" d=\"M7.2 4.6h9.6v2.6c0 2-1.4 3.6-3.2 4.8 1.8 1.2 3.2 2.8 3.2 4.8v2.6H7.2v-2.6c0-2 1.4-3.6 3.2-4.8-1.8-1.2-3.2-2.8-3.2-4.8Z\"/><path class=\"a\" d=\"M9.2 19.4c.3-1.9 1.4-3 2.8-3s2.5 1.1 2.8 3Z\"/><path class=\"a\" d=\"M9.6 7.2h4.8c-.4 1.1-1.3 1.9-2.4 2.5-1.1-.6-2-1.4-2.4-2.5Z\"/>"
};
const K4C={"konu": "#8b7cff", "oda": "#2dd4bf", "calisma": "#4ade80", "isi": "#60a5fa", "plan": "#f87171", "tekrar": "#22d3ee", "flashcard": "#e879f9", "notlar": "#fde047", "sp": "#f59e0b", "siralama": "#fb923c", "arkadas": "#f472b6", "bahce": "#a3e635", "rozet": "#eab308", "soru": "#34d399", "envanter": "#a78bfa", "sayac": "#fb7185"};
let k4n=0;
const k4svg=k=>{const id='k4g'+(++k4n);return '<svg class="k4" viewBox="0 0 24 24" aria-hidden="true" data-c="1">'+K4[k].replace(/"G"/g,'"'+id+'"').replace(/url\(#G\)/g,'url(#'+id+')')+'</svg>'};
const MAP=[['.row[data-g="sayac"]','sayac'],['.row[data-g="konu"]','konu'],['.row[data-g="calisma"]','calisma'],
 ['.row[data-g="isi"]','isi'],['.row[data-g="analiz"]','isi'],['.row[data-g="plan"]','plan'],['.row[data-g="hedef"]','plan'],
 ['.row[data-g="tekrar"]','tekrar'],['.row[data-g="flashcard"]','flashcard'],['.row[data-g="notlar"]','notlar'],['#rm-home','oda'],
 ['.row[data-g="sp"]','sp'],['.row[data-g="envanter"]','envanter'],['.row[data-g="siralama"]','siralama'],['.row[data-g="arkadas"]','arkadas'],
 ['.row[data-g="bahce"]','bahce'],['.row[data-g="rozet"]','rozet'],['.row[data-g="soru"]','soru']];
function icons(){const home=document.getElementById('p-home');if(!home)return;
  for(const [sel,k] of MAP)home.querySelectorAll(sel).forEach(r=>{const ib=r.querySelector(':scope>.ib');if(ib&&ib.dataset.sym!=='k4'+k){ib.dataset.sym='k4'+k;ib.classList.add('kb');ib.style.setProperty('--k',K4C[k]);ib.innerHTML=k4svg(k)}})}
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
