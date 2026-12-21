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
const EYE='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const css=document.createElement('style');css.textContent=`
.pv-badge{display:inline-flex;align-items:center;gap:4px;height:28px;padding:0 4px;margin-right:2px;border-radius:8px;color:var(--mut);font:600 12.5px/1 var(--f-ui,inherit);font-variant-numeric:tabular-nums;opacity:0;transition:opacity .25s,background .2s}
.pv-badge.on{opacity:.85}.pv-badge:hover{background:var(--sep);opacity:1}.pv-badge svg{display:block;width:14px!important;height:14px!important;flex:none}
.pv-list .row{gap:12px}.pv-list .pv-t{margin-left:auto;font-size:12px;color:var(--mut);white-space:nowrap}`;
document.head.append(css);
function viewers(id,n){
  openSheet(close=>{const list=h('div',{class:'grp pv-list'},h('div',{class:'empty',text:'Yükleniyor…'}));
    db.collection('posts').doc(id).collection('views').orderBy('t','desc').limit(100).get().catch(()=>{list.replaceChildren(h('div',{class:'empty',text:'Yüklenemedi. İnternetini kontrol et.'}));return null}).then(async q=>{if(!q)return;
      if(q.empty){list.replaceChildren(h('div',{class:'empty',text:'Henüz kimse görmedi.'}));return}
      await Promise.all(q.docs.map(async d=>{
        if(FR.prof[d.id])return;
        const p=await getC(db.collection('profiles').doc(d.id),'p.'+d.id).catch(()=>null);
        if(p?.exists&&!FR.prof[d.id])FR.prof[d.id]=p.data();
      }));
      list.replaceChildren(...q.docs.map(d=>{const u=d.id,t=d.data().t;
        return h('button',{class:'row',type:'button',onclick:()=>{close();if(typeof openPublicProfile==='function')openPublicProfile(u)}},[
          typeof avatar==='function'?avatar(u,32,false):'',
          h('span',{class:'n',style:'min-width:0'},[h('b',{text:typeof nameOf==='function'?nameOf(u):u}),h('small',{class:'mut',text:'@'+dec(u)})]),
          h('span',{class:'pv-t',text:t&&t.toDate?t.toDate().toLocaleString('tr-TR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''})])}))
    }).catch(()=>list.replaceChildren(h('div',{class:'empty',text:'Liste yüklenemedi.'})));
    return [h('div',{class:'sh'},[h('span',{style:'width:48px'}),h('b',{text:(n?n+' ':'')+'görüntülenme'}),h('button',{class:'tb',text:'Kapat',onclick:close})]),
      h('div',{class:'mut sm',style:'padding:0 6px 10px',text:'Bunu yalnızca sen görüyorsun.'}),list]})}
async function badge(art,id){
  const more=art.querySelector('button[aria-label="Gönderi seçenekleri"]');if(!more)return;
  let b=art.querySelector('.pv-badge');
  if(!b){b=h('button',{type:'button',class:'pv-badge',title:'Görüntülenme (yalnızca sen görürsün)','aria-label':'Görüntülenme'});b.innerHTML=EYE;b.append(h('span',{class:'pv-n'}));
    b.onclick=e=>{e.stopPropagation();viewers(id,+(b.dataset.n||0))};more.before(b)}
  const c=cache.get(id);if(c){paint(b,c.n)}
  const n=await count(id);if(n!==null)paint(b,n)}
function paint(b,n){if(b.dataset.n===String(n)&&b.classList.contains('on'))return;b.dataset.n=n;b.querySelector('.pv-n').textContent=n>999?(n/1000).toFixed(1).replace('.0','')+'B':String(n);b.setAttribute('aria-label',n+' görüntülenme');b.classList.add('on')}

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
