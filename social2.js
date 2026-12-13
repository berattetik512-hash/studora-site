/* Studora 2.0: Mesajlar, Akış ve Çalışma Odaları için arayüz katmanı
   + bilgisayarda sohbet/oda duvar kağıdının büyüyüp bulanıklaşmasını önleyen düzen.
   Veriye dokunmaz; mevcut listeleri okuyup kısayollar ekler. */
(()=>{
/* ---------- Mesajlar: üstte hızlı sohbet şeridi ---------- */
const ms=$('#ms-list');
if(ms){
  const strip=h('div',{class:'ms-strip',role:'list','aria-label':'Hızlı sohbet'});ms.before(strip);
  let last='';
  const build=()=>{const rows=[...ms.querySelectorAll('.grp .row')].filter(r=>r.querySelector('.av')&&r.querySelector('.n b'));
    const key=rows.map(r=>r.querySelector('.n b').textContent+(r.querySelector('.cnt')?'*':'')).join('|');if(key===last)return;last=key;
    strip.replaceChildren(...rows.slice(0,14).map(r=>{const av=r.querySelector('.av').cloneNode(true),nm=r.querySelector('.n b').textContent,un=!!r.querySelector('.cnt');
      av.removeAttribute('data-sp');av.style.width=av.style.height='56px';av.style.fontSize='22px';
      return h('button',{type:'button',class:'ms-q'+(un?' un':''),role:'listitem','aria-label':nm+' ile sohbet',onclick:()=>r.click()},[h('span',{class:'ms-qa'},av),h('small',{text:nm.split(' ')[0]})])}));
    strip.hidden=!rows.length;
    rows.forEach(r=>r.classList.toggle('un',!!r.querySelector('.cnt')))};
  new MutationObserver(build).observe(ms,{childList:true,subtree:true});build();
}

/* ---------- Akış: yazarın avatarı oluşturucunun yanında, gönderi türü etiketi ---------- */
const comp=$('#p-akis .composer');
if(comp){
  const ta=$('#post-text'),me_=h('div',{class:'cp-me'}),row=h('div',{class:'cp-row'});ta.before(row);row.append(me_,ta);
  const paint=()=>{if(!S||me_.firstChild)return;try{const a=avatar(me(),42);me_.append(a)}catch(e){}};
  const w=setInterval(()=>{if(S){paint();if(me_.firstChild)clearInterval(w)}},400);
  const KN={soru:['❓','Soru'],yazi:['✍️','Paylaşım'],deneme:['📝','Deneme'],motivasyon:['🔥','Motivasyon'],kaynak:['📚','Kaynak']};
  const fl=$('#feed-list');
  if(fl)new MutationObserver(()=>{fl.querySelectorAll('article.card:not([data-v2])').forEach(a=>{a.dataset.v2=1;a.classList.add('fp');
    const like=a.querySelector('.acts button[aria-label="Beğen"]');if(like)like.classList.add('fp-like');
    const cm=a.querySelector('.acts button[aria-label="Yorumlar"]');if(cm)cm.classList.add('fp-cm')})}).observe(fl,{childList:true});
}

/* ---------- Çalışma odaları: tanıtım kartı + oda kur kısayolu ---------- */
const rl=$('#rl');
if(rl){
  const nbBtn=[...document.querySelectorAll('#p-odalar .nb button')].find(b=>/Oda/.test(b.textContent));
  const intro=rl.parentNode.querySelector(':scope>.mut.sm');
  const hero=h('section',{class:'rm-hero'},[
    h('div',{class:'rm-hi'},[h('b',{text:'Birlikte çalış, birlikte kazan'}),h('small',{text:'Odaya katıl: herkesin kronometresi canlı görünür, mola ve bitişler sohbete düşer.'})]),
    h('div',{class:'rm-avs','aria-hidden':'true'},['📚','⏱️','🔥','🎯'].map((e,i)=>h('i',{style:'--i:'+i,text:e}))),
    h('button',{type:'button',class:'rm-new',onclick:()=>nbBtn&&nbBtn.click()},[h('span',{text:'＋'}),document.createTextNode('Oda kur')])]);
  if(intro)intro.replaceWith(hero);else rl.before(hero);
}

/* ---------- Bilgisayarda sohbet ve oda duvar kağıdı: ortada net, kenarlarda bulanık ---------- */
['#p-sohbet','#p-oda'].forEach(q=>{const p=$(q);if(!p)return;
  p.prepend(h('div',{class:'cw-blur','aria-hidden':'true'}),h('div',{class:'cw-img','aria-hidden':'true'}));
  const sync=()=>{const v=p.style.backgroundImage||'none';if(p.style.getPropertyValue('--cwp')!==v)p.style.setProperty('--cwp',v)};
  new MutationObserver(sync).observe(p,{attributes:true,attributeFilter:['style']});sync()});
})();
