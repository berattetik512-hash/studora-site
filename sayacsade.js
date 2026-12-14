/* Studora: sade Sayaç sayfası
   İlk bakışta yalnızca süre, halka ve Başlat görünür; gerisi bir dokunuş uzakta:
   - Tema şeridi, tam ekran, yüzen pencere, site dışına çıkar ve geri sayım ayarları sayacın sağ üstündeki tek "⋯" menüsünde.
   - "Hedef koy" düğmesi yok (beyaz tutamaç geri sayımı kurar; ayrıntılı ayar menüde).
   - Mola düğmeleri yalnızca sayaç çalışırken ya da moladayken görünür.
   - "Ne çalışıyorsun?" tek satır; dokununca ders listesi açılır, ders seçilince kapanır.
   Firestore okuma/yazma YOK; yalnızca var olan düğmeleri yeniden düzenler. */
(()=>{
const clk=document.getElementById('clock');if(!clk)return;
const card=clk.closest('.card'),pg=document.getElementById('p-calisma');if(!card||!pg)return;
pg.classList.add('sade');

/* ---------- ⋯ menüsü ---------- */
const more=h('button',{type:'button',class:'ss-more','aria-label':'Sayaç seçenekleri',title:'Seçenekler'});
more.innerHTML='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2.1"/><circle cx="12" cy="12" r="2.1"/><circle cx="19" cy="12" r="2.1"/></svg>';
card.append(more);
const q=s=>card.querySelector(s);
function menu(){
  const it=[];
  const fs=q('.tr-fs'),fl=q('.tf-open:not(.tf-out)'),out=q('.tf-out'),goal=q('.tr-goal');
  if(fs)it.push(['Tam ekran odak','Ekranı yalnızca sayaç kaplar',()=>fs.click()]);
  if(fl)it.push(['Yüzen pencere','Sayaç sayfanın üstünde taşınabilir kalır',()=>fl.click()]);
  if(out&&!out.hidden&&window.tPipOK!==false)it.push(['Site dışına çıkar','Diğer pencerelerin üstünde küçük sayaç',()=>out.click()]);
  it.push(['Kronometre teması',themeName(),()=>setTimeout(themeSheet,320)]);
  if(goal&&!($('#pomo')||{}).checked)it.push(['Geri sayım',+S.tgt?'Şu an: '+fmt(+S.tgt)+(S.tgA?' · süre dolunca biter':''):'Süre seç; dolunca haber verir',()=>setTimeout(()=>goal.click(),320)]);
  openSheet(close=>[h('div',{class:'ag ss-ag'},it.map(([t,d,f])=>h('button',{type:'button',class:'ab ss-it',onclick:()=>{close();f()}},[h('b',{text:t}),h('small',{text:d})]))),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))],'act')}
more.onclick=e=>{e.stopPropagation();menu()};
const fmt=m=>{const x=Math.floor(m/60),r=m%60;return x?(r?x+' sa '+r+' dk':x+' saat'):r+' dk'};

/* ---------- tema: şerit sayfadan kalkar, seçim bir pencerede ---------- */
/* şerit, temalar yüklenince oluşur: hazır olunca gizlenir */
const CH=()=>document.getElementById('sw-chips');
const hideStrip=()=>{const c=CH();if(!c||c.classList.contains('ss-h'))return!!c;c.classList.add('ss-h');const l=c.previousElementSibling;if(l&&l.classList.contains('ey'))l.classList.add('ss-h');return true};
if(!hideStrip()){const t=setInterval(()=>{if(hideStrip())clearInterval(t)},200)}
const themeName=()=>{const chips=CH(),b=chips&&chips.querySelector('button.on');return b?'Şu an: '+b.textContent.replace(/^\S+\s/,''):'Sayacın görünümü'};
function themeSheet(){const chips=CH();if(!chips)return;
  openSheet(close=>{const list=h('div',{class:'ss-th'},[...chips.querySelectorAll('button')].map(b=>{
      const pv=getComputedStyle(b).getPropertyValue('--pv').trim();
      const x=h('button',{type:'button',class:'ss-tb'+(b.classList.contains('on')?' on':''),onclick:()=>{b.click();list.querySelectorAll('.ss-tb').forEach(y=>y.classList.toggle('on',y===x));setTimeout(close,260)}},[h('span',{class:'ss-sw',style:pv?'background:'+pv:''}),h('b',{text:b.textContent.replace(/^\S+\s/,'')})]);
      return x}));
    return [h('div',{class:'sh'},[h('span'),h('b',{text:'Kronometre teması'}),h('button',{class:'tb b',text:'Kapat',onclick:close})]),list]})}

/* ---------- mola düğmeleri: yalnızca çalışırken / moladayken ---------- */
const sync=()=>{if(typeof S==='undefined'||!S)return;card.classList.toggle('ss-run',!!(S.run||S.brk))};
{const c0=clock;clock=function(){c0();try{sync()}catch(e){}}}
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#tgo,#tpz,.brk-row'))setTimeout(sync,60)});
const w=setInterval(()=>{if(S){clearInterval(w);sync()}},200);setInterval(sync,1500);

/* ---------- "Ne çalışıyorsun?": tek satır, dokununca açılır ---------- */
const wait=setInterval(()=>{const box=pg.querySelector('.dsel-box');if(!box)return;clearInterval(wait);
  const cur=box.querySelector('.dsel-cur');box.classList.add('ss-col');cur.setAttribute('role','button');cur.tabIndex=0;cur.setAttribute('aria-expanded','false');
  const chev=h('i',{class:'ss-chev'});chev.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';cur.append(chev);
  const set=o=>{box.classList.toggle('ss-col',!o);cur.setAttribute('aria-expanded',String(o))};
  cur.addEventListener('click',()=>set(box.classList.contains('ss-col')));
  cur.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cur.click()}});
  /* ders seçilince liste kapanır */
  box.addEventListener('click',e=>{if(e.target.closest('.dsel-t:not([disabled])'))setTimeout(()=>set(false),380)})},200);
})();
