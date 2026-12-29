/* Studora: mesajlar eklentileri
   1) Sohbeti tek taraflı silme: S.chClr = {kişi ya da 'g:grup': zaman}. O ana kadarki mesajlar YALNIZCA bende gizlenir
      (karşı tarafta durur); sohbet listeden kalkar, yeni mesaj gelince yeniden görünür. Sunucuda hiçbir şey silinmez.
   2) Notlar (Instagram gibi): profiles/{ben}.nt = {t: en çok 60 karakter, g: GIF adresi, at: zaman}. 24 saat görünür,
      arkadaşlar Mesajlar'ın üstündeki şeritte görür; dokununca yanıt mesajı olarak sohbete gider. */
(()=>{
if(typeof FR==='undefined')return;
/* ---------- 1) tek taraflı silme ---------- */
const clr=k=>(S&&S.chClr&&S.chClr[k])||0;
const wrap=(obj,pre)=>new Proxy(obj||{},{get(t,k){const a=t[k],c=typeof k==='string'?clr(pre+k):0;return c&&Array.isArray(a)?a.filter(m=>!m.t||ms(m.t)>c):a}});
['msgs','groupMsgs'].forEach(key=>{let v=wrap(FR[key],key==='groupMsgs'?'g:':'');
  Object.defineProperty(FR,key,{configurable:true,get:()=>v,set:x=>{v=wrap(x,key==='groupMsgs'?'g:':'')}})});
let gArr=FR.groups||[];
/* gizlenen grup yalnızca LİSTE çizilirken atlanır; abonelikler (yeni mesajın gelmesi) için tam liste kullanılır */
let inList=false;
Object.defineProperty(FR,'groups',{configurable:true,get:()=>inList?gArr.filter(g=>!clr('g:'+g.id)||(FR.groupMsgs[g.id]||[]).length||FR.groupWith===g.id):gArr,set:x=>{gArr=x||[]}});
if(typeof drawList==='function'){const dl=drawList;drawList=function(fs){fs=(fs||[]).filter(o=>!clr(o)||(FR.msgs[o]||[]).length||FR.with===o);inList=true;let r;try{r=dl.call(this,fs)}finally{inList=false}try{notesStrip()}catch(e){console.warn(e)}return r}}
window.chatClear=k=>{const g=k.startsWith('g:');const n=g?((gArr.find(x=>'g:'+x.id===k)||{}).name||'Grup'):nameOf(k);
  ask('“'+n+'” sohbeti yalnızca senden silinsin mi? Mesajlar karşı tarafta durur; yeni mesaj gelirse sohbet yeniden görünür.','Sohbeti sil',()=>{
    S.chClr=Object.assign({},S.chClr||{},{[k]:Date.now()});save();
    try{if(g){FR.groupWith=null}else{FR.with=null}}catch(e){}
    go('mesajlar');setTimeout(()=>{try{frDraw()}catch(e){}},60);toast('Sohbet silindi')})};

/* ---------- 2) notlar ---------- */
const DAY=864e5,live=n=>!!n&&!!(n.t||n.g||n.at)&&Date.now()-(+n.at||0)<DAY;
/* Notun metni profiles/{kişi}/notes/{zaman} belgesinde; profilde yalnızca zamanı durur. Eski sürümün yazdığı metin de okunur. */
/* Profiller zaten frStart ve subscribe ile dinleniyor. Oturum açılmadan zamanlayıcıyla
   profil sorgulama. Not metnini yalnızca geçerli arkadaşlık sürerken yükle. */
const NTC=new Map();
const noteFriend=o=>!!o&&akisGorunur(o)&&FR.links.some(l=>l.ok&&!l.ending&&other(l)===o);
function full(o,n){
  const viewer=me(),session=FR.un;
  if(!viewer||!o||!live(n)||!Number.isSafeInteger(+n.at)||o!==viewer&&!noteFriend(o))return null;
  if(n.t||n.g)return n;
  const k=viewer+':'+o+':'+n.at;
  if(!NTC.has(k)){
    NTC.set(k,null);
    db.collection('profiles').doc(o).collection('notes').doc(String(n.at)).get().then(s=>{
      if(session!==FR.un||viewer!==me()||o!==viewer&&!noteFriend(o)){NTC.delete(k);return}
      NTC.set(k,s.exists?s.data():{at:n.at,t:'',g:''});notesStrip()
    }).catch(()=>NTC.delete(k))
  }
  return NTC.get(k)||{...n,t:'',g:''}
}
const myNote=()=>{const p=FR.prof[me()]||{};return live(p.nt)?full(me(),p.nt):null};
function bubble(n){const b=h('span',{class:'nt-b'+(n.g?' g':'')});if(n.g){const img=h('img',{src:n.g,alt:'GIF',loading:'lazy'});img.onerror=()=>{img.remove();b.classList.remove('g');if(!n.t)b.textContent='GIF yüklenemedi'};b.append(img)};if(n.t)b.append(h('span',{text:n.t}));return b}
const noteTime=n=>new Date(+n.at).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
function noteReactions(owner,n){
  const user=me(),mine=owner===user;
  const bar=h('div',{class:'nt-reactions','aria-live':'polite'});
  if(!user||!owner||!mine&&!noteFriend(owner))return bar;
  const likes=db.collection('profiles').doc(owner).collection('notes').doc(String(n.at)).collection('likes');
  const failed=()=>{bar.textContent=live(n)?'Beğeniler yüklenemedi. Notu yeniden açmayı dene.':'Notun süresi doldu.'};
  if(mine){
    bar.textContent='Beğeniler yükleniyor…';
    likes.get({source:'server'}).then(snap=>{
      bar.replaceChildren(h('b',{text:noteTime(n)+' · '+snap.size+' beğeni'}));
      if(snap.size)bar.append(h('div',{class:'mut sm',text:snap.docs.map(d=>nameOf(d.id)).join(', ')}))
    }).catch(failed);
    return bar
  }
  const ref=likes.doc(user),button=h('button',{type:'button',class:'nt-like',disabled:'',text:'Yükleniyor…'});
  bar.append(button);
  let liked=false;
  function paint(active){
    liked=active;button.disabled=false;
    button.setAttribute('aria-pressed',String(liked));
    button.setAttribute('aria-label',liked?'Beğeniyi geri al':'Notu beğen');
    button.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="'+(liked?'currentColor':'none')+'" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M12 21 3.5 12.3C-2 6.5 6-1 12 5.9 18-1 26 6.5 20.5 12.3Z"/></svg>';
    button.append(liked?'Beğendin':'Beğen')
  }
  ref.get({source:'server'}).then(snap=>paint(snap.exists)).catch(failed);
  button.onclick=async()=>{
    if(button.disabled||me()!==user)return;
    if(!live(n)||FR.prof[owner]?.nt?.at!==n.at){bar.textContent='Bu not artık güncel değil.';return}
    button.disabled=true;
    try{
      if(liked)await ref.delete();
      else await ref.set({createdAt:firebase.firestore.FieldValue.serverTimestamp()});
      paint(!liked)
    }catch(e){button.disabled=false;toast('Beğeni kaydedilemedi. Notu yeniden açmayı dene.')}
  };
  return bar
}
function notesStrip(){const L=$('#ms-list');if(!L)return;const old=$('#p-mesajlar .ms-strip');let st=$('#nt-strip');
  if(!me()){st?.remove();return}
  if(!st){st=h('div',{id:'nt-strip',class:'nt-strip',role:'list'})}const anchor=$('#p-mesajlar .ms-search-row')||old||$('#ms-q')||L;if(st.nextSibling!==anchor&&st!==anchor.previousSibling)anchor.before(st);
  const mine=myNote(),all=(typeof friends==='function'?friends():[]);
  const hasN=o=>live((FR.prof[o]||{}).nt)&&noteFriend(o);
  const fs=all.filter(hasN).sort((a,b)=>(+FR.prof[b].nt.at)-(+FR.prof[a].nt.at));
  function entry(o,n,self){
    const holder=h('span',{class:'nt-av'});
    if(n?.g){
      const media=h('img',{class:'nt-media',alt:'Not görseli',loading:'lazy'});
      media.onerror=()=>holder.replaceChildren(avatar(o,60,!self));
      media.src=n.g;holder.append(media)
    }else holder.append(avatar(o,60,!self));
    if(self)holder.append(h('i',{class:'nt-plus',text:'+'}));
    const caption=n?.t?bubble({t:n.t}):self&&!n?h('span',{class:'nt-b add',text:'Not bırak'}):h('span',{class:'nt-b none'});
    return h('button',{type:'button',class:'nt-it'+(self?' me':typeof unread==='function'&&unread(o)?' un':''),role:'listitem',onclick:()=>self?noteSheet():n?openNote(o):openChat(o)},
      [caption,holder,h('small',{text:self?'Notun':nameOf(o)}),h('time',{text:n?noteTime(n):'',class:'nt-time'})])
  }
  st.replaceChildren(entry(me(),mine,true),...fs.map(o=>entry(o,full(o,FR.prof[o].nt),false)))
}
function noteSheet(){const user=me();if(!user)return;const cur=myNote()||{};let g=cur.g||'';
  openSheet(close=>{const t=h('input',{class:'fin nt-in',maxlength:60,placeholder:'Aklındakini paylaş… (ör. 3 saattir Türev)',value:cur.t||''});
    const cnt=h('small',{class:'mut'});const pv=h('div',{class:'nt-pv'});
    const paint=()=>{cnt.textContent=t.value.length+' / 60';pv.replaceChildren(bubble({t:t.value.trim(),g}),...(g?[]:[avatar(me(),70,false)]))};t.oninput=paint;paint();
    const sug=['Kütüphanedeyim','Seriyi bozmuyorum','Mola veriyorum','Bugün 100 soru','Gece mesaisi','Birlikte çalışalım mı?'];
    const ok=async()=>{const v=t.value.trim();if(!v&&!g)return toast('Bir şey yaz ya da GIF seç');const nt={t:v.slice(0,60),g,at:Date.now()};
      if(user!==me())return;
      try{const b=db.batch(),pr=db.collection('profiles').doc(user);b.set(pr.collection('notes').doc(String(nt.at)),nt);b.set(pr,{nt:{at:nt.at}},{merge:true});await b.commit();if(user!==me())return;NTC.set(user+':'+user+':'+nt.at,nt);FR.prof[user]=Object.assign(FR.prof[user]||{},{nt:{at:nt.at}});close();notesStrip();toast('Notun 24 saat görünecek')}catch(e){toast('Not paylaşılamadı')}};
    setTimeout(()=>t.focus(),300);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Not bırak'}),h('button',{class:'tb b',text:'Paylaş',onclick:ok})]),
      pv,...(cur.at?[noteReactions(me(),cur)]:[]),t,h('div',{class:'nt-row'},[cnt,h('button',{type:'button',class:'tb',text:g?'GIF’i kaldır':'＋ GIF ekle',onclick:()=>{if(g){g='';paint()}else if(typeof gifPicker==='function')gifPicker(u=>{g=String(u||'');paint()});else toast('GIF seçici kullanılamıyor')}})]),
      h('div',{class:'nt-sug'},sug.map(x=>h('button',{type:'button',class:'qc',text:x,onclick:()=>{t.value=x;paint()}}))),
      h('div',{class:'mut sm',style:'padding:10px 4px 0',text:'Notunu yalnızca arkadaşların görür, 24 saat sonra kendiliğinden kalkar.'}),
      ...(myNote()?[h('button',{type:'button',class:'btn fx-del',text:'Notu kaldır',onclick:async()=>{if(user!==me())return;try{const at=FR.prof[user]?.nt?.at,pr=db.collection('profiles').doc(user);await pr.set({nt:null},{merge:true});if(user!==me())return;if(at)pr.collection('notes').doc(String(at)).delete().catch(()=>{});FR.prof[user].nt=null;close();notesStrip()}catch(e){toast('Kaldırılamadı')}}})]:[])]})}
function openNote(o){const n=full(o,FR.prof[o]?.nt);if(!live(n)){notesStrip();return toast('Notun süresi doldu.')}
  openSheet(close=>{const r=h('input',{class:'fin',maxlength:200,placeholder:nameOf(o)+' adlı kişiye yanıt yaz…'});
    const send=()=>{const v=r.value.trim();if(!v)return;close();openChat(o);setTimeout(()=>{const i=$('#chat-in');if(!i)return;i.value='Notuna yanıt (“'+(n.t||'GIF')+'”): '+v;i.dispatchEvent(new Event('input',{bubbles:true}));const b=$('#chat-go');b?b.click():toast('Gönder’e bas')},450)};
    r.addEventListener('keydown',e=>{if(e.key==='Enter')send()});setTimeout(()=>r.focus(),300);
    return [h('div',{class:'nt-view'},[...(n.g?[]:[avatar(o,84,true)]),h('b',{text:nameOf(o)}),h('small',{class:'mut',text:'Paylaşım saati · '+noteTime(n)}),bubble(n),noteReactions(o,n)]),
      h('div',{class:'nt-reply'},[r,h('button',{type:'button',class:'btn',text:'Gönder',onclick:send})])]})}
window.notesStrip=notesStrip;
})();

/* ---------- sohbet listesi: basılı tut (ya da sağ tık) → sil / sabitle / engelle ---------- */
(()=>{let t=0,sx=0,sy=0,row=null,fired=false;
  function menu(k){const g=k.startsWith('g:');const nm=g?((FR.groups.find(x=>'g:'+x.id===k)||{}).name||'Grup'):nameOf(k);
    try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}
    openSheet(close=>{const it=(tx,f,red)=>h('button',{class:'ab'+(red?' red':''),text:tx,onclick:()=>{close();setTimeout(f,250)}});
      return [h('div',{class:'ag'},[h('div',{class:'at',text:nm}),
        it(pinned(k)?'Sabitlemeyi kaldır':'Sohbeti sabitle',()=>togglePin(k)),
        it('Sohbeti sil (yalnızca benden)',()=>chatClear(k),true),
        ...(g?[]:[it(FR.blk[k]?'Engeli kaldır':'Kullanıcıyı engelle',()=>toggleBlock(k),true)])]),
        h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))]},'act')}
  const cancel=()=>{clearTimeout(t);if(row)row.classList.remove('lp');row=null};
  document.addEventListener('pointerdown',e=>{const r=e.target.closest&&e.target.closest('#p-mesajlar [data-ck]');if(!r||e.button>0)return;
    fired=false;row=r;sx=e.clientX;sy=e.clientY;r.classList.add('lp');t=setTimeout(()=>{fired=true;r.classList.remove('lp');menu(r.dataset.ck)},480)},true);
  document.addEventListener('pointermove',e=>{if(row&&Math.hypot(e.clientX-sx,e.clientY-sy)>10)cancel()},true);
  ['pointerup','pointercancel'].forEach(ev=>document.addEventListener(ev,()=>{clearTimeout(t);if(row)row.classList.remove('lp');row=null},true));
  /* uzun basış bir sohbet açmasın */
  document.addEventListener('click',e=>{if(fired&&e.target.closest&&e.target.closest('#p-mesajlar [data-ck]')){e.preventDefault();e.stopPropagation();fired=false}},true);
  document.addEventListener('contextmenu',e=>{const r=e.target.closest&&e.target.closest('#p-mesajlar [data-ck]');if(!r)return;e.preventDefault();menu(r.dataset.ck)});
})();
