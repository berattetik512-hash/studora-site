/* Studora: gönderi görüntülenme sayısı.
   - Başkasının gönderisi ekranda en az %60 görünür halde ~1 sn kalınca bir kez "görüldü" yazılır:
     posts/{id}/views/{ben} = {t} ve posts/{id}/meta/vc.n +1 (aynı toplu yazımda; kurallar kişi başına bir kez izin verir).
   - Sayıyı ve kimlerin gördüğünü YALNIZCA gönderinin sahibi okuyabilir (firestore.rules). Sahibine kendi gönderisinin
     altında "👁 N" görünür; dokununca görenlerin listesi açılır. */
(()=>{
const SEEN_KEY='studora_seen_posts';
let seen;try{seen=new Set(JSON.parse(localStorage.getItem(SEEN_KEY)||'[]'))}catch(e){seen=new Set()}
const keep=()=>{try{localStorage.setItem(SEEN_KEY,JSON.stringify([...seen].slice(-600)))}catch(e){}};
const postOf=id=>(typeof feedItems!=='undefined'&&feedItems||[]).find(p=>p.id===id);
const ready=()=>typeof auth!=='undefined'&&auth&&auth.currentUser&&typeof db!=='undefined'&&db&&typeof me==='function';

/* ---- görüntülenmeyi kaydet ---- */
const timers=new Map(),tried=new Set();
function record(id){
  if(seen.has(id)||tried.has(id)||!ready())return;const p=postOf(id);if(!p||p.uid===me())return;
  tried.add(id);
  const ref=db.collection('posts').doc(id),b=db.batch();
  b.set(ref.collection('views').doc(me()),{t:firebase.firestore.FieldValue.serverTimestamp()});
  b.set(ref.collection('meta').doc('vc'),{n:firebase.firestore.FieldValue.increment(1)},{merge:true});
  b.commit().then(()=>{seen.add(id);keep()}).catch(()=>{});   /* daha önce (başka cihazda) görüldüyse kurallar reddeder: sorun değil */
}
const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{const id=e.target.dataset.pid;if(!id)return;
  if(e.isIntersecting&&e.intersectionRatio>=0.6){if(!timers.has(id))timers.set(id,setTimeout(()=>{timers.delete(id);record(id)},1000))}
  else{clearTimeout(timers.get(id));timers.delete(id)}}),{threshold:[0,0.6,1]}):null;

/* ---- sahibine sayıyı göster ---- */
const cache=new Map();   /* id -> {n, at} */
async function count(id){const c=cache.get(id);if(c&&Date.now()-c.at<60000)return c.n;
  try{const s=await db.collection('posts').doc(id).collection('meta').doc('vc').get();const n=s.exists?(s.data().n||0):0;cache.set(id,{n,at:Date.now()});return n}
  catch(e){return null}}
function viewers(id){
  openSheet(close=>{const list=h('div',{class:'grp'},h('div',{class:'empty',text:'Yükleniyor…'}));
    db.collection('posts').doc(id).collection('views').orderBy('t','desc').limit(100).get().then(q=>{
      if(q.empty){list.replaceChildren(h('div',{class:'empty',text:'Henüz kimse görmedi.'}));return}
      list.replaceChildren(...q.docs.map(d=>{const u=d.id,t=d.data().t;
        return h('button',{class:'row',type:'button',onclick:()=>{close();if(typeof openPublicProfile==='function')openPublicProfile(u)}},[
          typeof avatar==='function'?avatar(u,34,false):'',h('span',{class:'n'},[h('b',{text:typeof nameOf==='function'?nameOf(u):u}),h('small',{class:'mut',text:'@'+u+(t&&t.toDate?' · '+t.toDate().toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):'')})])])}))
    }).catch(()=>list.replaceChildren(h('div',{class:'empty',text:'Liste yüklenemedi.'})));
    return [h('div',{class:'sh'},[h('span',{style:'width:48px'}),h('b',{text:'Görenler'}),h('button',{class:'tb',text:'Kapat',onclick:close})]),
      h('div',{class:'mut sm',style:'padding:0 6px 10px',text:'Bu bilgiyi yalnızca sen görüyorsun.'}),list]})}
async function badge(art,id){
  if(art.querySelector('.pv-badge'))return;
  const acts=art.querySelector('.acts')||art;
  const b=h('button',{type:'button',class:'pv-badge',title:'Gönderini gören kişi sayısı (yalnızca sen görüyorsun)','aria-label':'Görüntülenme',
    style:'display:inline-flex;align-items:center;gap:6px;font-weight:600;color:var(--mut);padding:6px 10px;border-radius:99px',onclick:e=>{e.stopPropagation();viewers(id)}},[
    h('span',{text:'👁'}),h('span',{class:'pv-n',text:'…'})]);
  const send=acts.querySelector('button[aria-label="Arkadaşa gönder"]');
  if(send)send.before(b);else acts.append(b);
  const n=await count(id);b.querySelector('.pv-n').textContent=n===null?'–':String(n);
  b.setAttribute('aria-label',(n||0)+' görüntülenme')}

/* ---- akıştaki kartları izle ---- */
function scan(){if(!ready())return;
  document.querySelectorAll('article[data-pid]').forEach(a=>{const id=a.dataset.pid,p=postOf(id);if(!p)return;
    if(p.uid===me())badge(a,id);
    else if(io&&!seen.has(id)&&!a._pv){a._pv=1;io.observe(a)}})}
let t=0;const kick=()=>{clearTimeout(t);t=setTimeout(scan,150)};
const fl=document.querySelector('#feed-list');
if(fl)new MutationObserver(kick).observe(fl,{childList:true,subtree:true});
addEventListener('hashchange',kick);
const boot=()=>{if(typeof auth!=='undefined'&&auth)auth.onAuthStateChanged(()=>kick());else setTimeout(boot,400)};boot();
})();
