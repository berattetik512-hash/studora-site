window.reactionListButton=rx=>{
 const stop=e=>e.stopPropagation();
 return h('button',{type:'button',class:'rx',text:Object.values(rx).join(''),'aria-label':'Tepki verenleri gör',
   onpointerdown:stop,ontouchstart:stop,ondblclick:stop,onclick:e=>{
    stop(e);
    openSheet(close=>[
      h('div',{class:'sh'},[h('b',{text:'Tepkiler'}),h('button',{class:'tb',text:'Kapat',onclick:close})]),
      h('div',{class:'grp'},Object.entries(rx).map(([u,icon])=>h('div',{class:'row'},[
        avatar(u,32,false),h('span',{class:'n',text:u===me()?'Sen':nameOf(u)}),h('span',{text:icon})])))
    ])
   }})
};
/* Akış (beğeni, yorum, takip, düzenleme) ve sohbet (yanıt, düzenle, sil, tepki, görüldü) */
const X={pend:{},lt:{},votes:{},wv:{},likes:{},com:{},un:[],watched:{},follow:{},fon:false,asked:{},reply:null,edit:null,seenWith:null,seenUn:null,seenT:0,mine:{},last:'',t:0};
document.head.insertAdjacentHTML('beforeend',`<style>

.q{border-left:3px solid currentColor;opacity:.75;font-size:13px;padding:2px 8px;margin-bottom:4px}.rx{font-size:14px;margin-top:3px}.msg{position:relative;touch-action:manipulation;-webkit-tap-highlight-color:transparent}.hpop{position:absolute;left:50%;top:50%;font-size:44px;line-height:1;pointer-events:none;transform:translate(-50%,-50%) scale(.3);opacity:0;animation:hpop .8s ease-out forwards;z-index:2}@keyframes hpop{0%{transform:translate(-50%,-50%) scale(.3);opacity:0}25%{transform:translate(-50%,-50%) scale(1.25);opacity:1}55%{transform:translate(-50%,-50%) scale(1);opacity:1}100%{transform:translate(-50%,-80%) scale(1);opacity:0}}
.tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}.tools select{flex:none}
.acts{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}</style>`);
const when2=p=>p.createdAt&&p.createdAt.toDate?p.createdAt.toDate().toLocaleString('tr-TR'):'';
const fail=()=>toast('Yapılamadı. Firebase kuralları yayınlandı mı?');
const redraw=()=>{clearTimeout(X.t);X.t=setTimeout(()=>{if(auth.currentUser)drawFeed()},120)};
/* hız sınırı: aynı toplu yazıda rl/{ben} zamanı yazılır, kurallar önceki yazıdan beri süre geçmesini ister (gönderi 60 sn, yorum 10 sn) */
function rlAdd(col,data,f){const b=db.batch(),r=col.doc();b.set(db.collection('rl').doc(me()),{[f]:stamp(),[f==='post'?'pid':'cid']:r.id},{merge:true});b.set(r,data);return b.commit().then(()=>r)}
function needProf(u){if(!u||FR.prof[u]||X.asked[u])return;X.asked[u]=1;getC(db.collection('profiles').doc(u),'p.'+u).then(s=>{FR.prof[u]=s.exists?s.data():{};redraw()}).catch(()=>{delete X.asked[u]})}
/* Beğeniler: dinleyici yok. Gönderi ekranda görününce bir kez okunur (5 dk içinde tekrar okunmaz); kendi beğenin yerelde hemen güncellenir. */
function loadLikes(id,force){const t=Date.now();if(!force&&X.lt[id]&&t-X.lt[id]<300000)return;X.lt[id]=t;
 db.collection('posts').doc(id).collection('likes').limit(200).get().then(q=>{X.likes[id]=q.docs.map(d=>d.id);redraw()}).catch(()=>{delete X.lt[id]})}
function loadPost(id,p){
 if(p&&p.poll&&!X.wv[id]){X.wv[id]=1;X.un.push(db.collection('posts').doc(id).collection('votes').onSnapshot(q=>{X.votes[id]=Object.fromEntries(q.docs.map(d=>[d.id,d.data().o]));redraw()},()=>{}))}
 loadLikes(id)}
const PIO='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){PIO.unobserve(e.target);const id=e.target.dataset.pid,p=X.pend[id];if(p)loadPost(id,p)}}),{rootMargin:'200px'}):null;
function watchPost(id,p){X.pend[id]=p;if(!PIO)return loadPost(id,p);clearTimeout(X.lz);X.lz=setTimeout(()=>document.querySelectorAll('[data-pid]').forEach(n=>PIO.observe(n)),0)}
/* yorumlar yalnızca yorum ekranı açıkken dinlenir (akışta gönderi başına 50 belge okunmaz) */
function watchComments(id,force){if(X.cwId===id&&!force)return;unwatchComments();X.cwId=id;X.cLim=X.cLim||{};X.cwUn=db.collection('posts').doc(id).collection('comments').orderBy('t').limit(X.cLim[id]||50).onSnapshot(q=>{X.com[id]=q.docs.map(d=>({id:d.id,...d.data()}));redraw();if(X.open===id&&X.paint)X.paint()},()=>{})}
function unwatchComments(){if(X.cwUn)X.cwUn();X.cwUn=null;X.cwId=null}
/* akış ve profil dışındaki sayfalarda gönderi dinleyicileri kapalı kalır */
function unwatchPosts(){X.un.forEach(u=>u());X.un=[];X.watched={};X.wv={};X.pend={}}
/* akıştan çıkınca dinleyici 45 saniye açık kalır: geri dönünce yeniden yüklenmez */
let akisKapat=0;
function feedGate(){const p=location.hash.slice(1);clearTimeout(akisKapat);if(p==='akis'){if(typeof feedUn!=='undefined'&&auth.currentUser){if(!feedUn)loadFeed();else drawFeed()}}else if(typeof feedUn!=='undefined'&&feedUn)akisKapat=setTimeout(()=>{if(feedUn&&location.hash!=='#akis'){feedUn();feedUn=null}},45000);if(p!=='akis'&&p!=='profil')unwatchPosts()}
addEventListener('hashchange',feedGate);
const ago=p=>p.createdAt&&p.createdAt.toDate?when(p.createdAt.toDate().getTime(),true):'';
/* arkadaşlık isteği: karşı taraf onaylamadan arkadaş olunmaz */
function reqBtn(u){const l=FR.links.find(x=>other(x)===u);if(l&&l.ok)return'';let sent=!!(l&&!l.ok&&l.from===me());
 const pill=on=>'flex:none;font-size:12px;font-weight:600;line-height:1;padding:7px 12px;border-radius:99px;border:1px solid '+(on?'var(--sep)':'var(--blue)')+';color:'+(on?'var(--mut)':'var(--blue)')+';background:none',
  b=h('button',{style:pill(sent),text:sent?'İsteği geri çek':l?'Kabul et':'İstek at',onclick:async()=>{if(b.disabled)return;b.disabled=true;
  if(sent){if(await frCancel(u)){sent=false;b.textContent='İstek at';b.style.cssText=pill(false)}b.disabled=false;return}
  try{if(l)await T(link(u).update({ok:true}));else{await T(blockRef(u).delete()).catch(()=>{});await T(link(u).set({users:[me(),u].sort(),from:me(),ok:false}));toast('İstek gönderildi');sent=true;b.textContent='İsteği geri çek';b.style.cssText=pill(true);b.disabled=false}}catch(e){b.disabled=false;toast('İstek gönderilemedi')}}});return b}
{const d=frDraw;frDraw=function(){d();redraw()}}
function comments(id){X.open=id;const r=db.collection('posts').doc(id).collection('comments'),list=h('div',{style:'flex:1;overflow:auto;padding:0 16px'}),note=h('div',{class:'sm mut',style:'padding:0 16px;min-height:18px'}),i=h('input',{class:'fin',placeholder:'Yorum ekle…',maxlength:'300'});
 const close=()=>{X.open=null;unwatchComments();ov.remove();removeEventListener('hashchange',close)};
 const send=async()=>{const text=i.value.trim();if(!text||go.disabled)return;go.disabled=true;note.textContent='Paylaşılıyor…';try{await T(rlAdd(r,{from:me(),text,t:stamp()},'com'));i.value='';note.textContent='Yorum paylaşıldı ✓'}catch(e){note.textContent='Yorum paylaşılamadı ('+(e.code||e.message)+')'}go.disabled=false};
 const go=h('button',{class:'qc',text:'Paylaş',onclick:send}),gb=h('button',{class:'qc gf-btn',type:'button',text:'GIF',onclick:()=>gifPicker(async url=>{try{await T(rlAdd(r,{from:me(),text:'',image:url,t:stamp()},'com'));note.textContent='Yorum paylaşıldı ✓'}catch(e){note.textContent='Yorum paylaşılamadı ('+(e.code||e.message)+')'}})});i.onkeydown=e=>{if(e.key==='Enter')send()};
 const ov=h('div',{class:'af-comments',style:'position:fixed;inset:0;z-index:20;background:var(--bg);display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'},[h('div',{style:'display:flex;align-items:center;gap:12px;padding:12px 16px'},[h('button',{class:'qc',text:'‹ Geri',onclick:close}),h('b',{text:'Yorumlar'})]),list,note,h('div',{class:'tools',style:'padding:8px 16px 14px;margin:0;flex-wrap:nowrap'},[i,gb,go])]);
 X.paint=()=>{const c=(X.com[id]||[]).filter(k=>!FR.blk[k.from]);list.replaceChildren(...(c.length?c.map(c=>{needProf(c.from);return h('div',{class:'who',style:'margin:12px 0'},[avatar(c.from,32),h('span',{class:'n',style:'flex:1'},[h('b',{class:'sm',text:nameOf(c.from)}),h('div',{style:'overflow-wrap:anywhere',text:c.text}),...(safeImg(c.image)?[h('img',{src:c.image,alt:'GIF',style:'display:block;max-width:180px;max-height:160px;border-radius:10px;margin-top:4px'})]:[])]),...(c.from===me()?[h('button',{class:'sm mut',text:'Sil',onclick:()=>r.doc(c.id).delete().catch(fail)})]:[])])}):[h('div',{class:'empty',text:'Henüz yorum yok.'})]))};
 watchComments(id);X.paint();document.body.append(ov);addEventListener('hashchange',close)}
const SVG=d=>'<svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const HEART='<path d="M12 20.5S3 15 3 8.8C3 6 5.1 4 7.6 4c1.9 0 3.5 1.1 4.4 2.7C12.900 5.100 14.500 4 16.400 4 18.900 4 21 6 21 8.800c0 6.200-9 11.700-9 11.700z"/>',BUBBLE='<path d="M20.5 20.500l-1.200-4.200a8.500 8.500 0 1 0-3 3z"/>';
function iconBtn(d,n,label,onclick,on){const b=h('button',{'aria-label':label,style:'display:flex;align-items:center;gap:6px;font-weight:600'+(on?';color:#ff3040':''),onclick});b.innerHTML=SVG(d);if(on)b.querySelector('path').setAttribute('fill','currentColor');b.append(String(n));return b}
function postMenu(p){const own=p.uid===me(),sil=()=>{close_();setTimeout(()=>ask('Gönderi silinsin mi?','Sil',()=>gonderiSil(p.id).catch(fail)),250)};let close_;
 openSheet(close=>{close_=close;return[h('div',{class:'ag'},[...(own?[h('button',{class:'ab',text:'Düzenle',onclick:()=>{close();setTimeout(()=>editPost(p),250)}})]:[h('button',{class:'ab red',text:'Şikâyet et',onclick:()=>{close();setTimeout(()=>sikayet('post',p.uid,p.id,'',p.text||(p.image?'[fotoğraf]':'')),250)}})]),
  ...(own||me()==='studora'?[h('button',{class:'ab red',text:own?'Sil':'Gönderiyi kaldır',onclick:sil})]:[]),h('button',{class:'ab b',text:'Vazgeç',onclick:close})])]},'act')}

/* ---- ortak gönderi bileşenleri: akıştaki ve profildeki gönderiler aynı düğmeleri kullanır ---- */
const SENDI='<path d="M21 3L10 14M21 3l-7 18-4-7-7-4z"/>';
X.sp={};
function postMore(p){return h('button',{text:'⋮','aria-label':'Gönderi seçenekleri',style:'font-size:22px;padding:0 6px',onclick:()=>postMenu(p)})}
function postActs(p){const L=X.likes[p.id]||[],liked=L.includes(me()),lr=db.collection('posts').doc(p.id).collection('likes').doc(me());
 const sh=iconBtn(SENDI,'','Arkadaşa gönder',()=>sharePost(p));sh.style.marginLeft='auto';
 return h('div',{class:'acts',style:'gap:18px;align-items:center'},[iconBtn(HEART,L.length,'Beğen',()=>{const cur=(X.likes[p.id]||[]).filter(u=>u!==me());X.likes[p.id]=liked?cur:cur.concat(me());redraw();(liked?lr.delete():lr.set({t:stamp()})).catch(er=>{loadLikes(p.id,true);fail(er)})},liked),iconBtn(BUBBLE,X.com[p.id]?X.com[p.id].length:'','Yorumlar',()=>comments(p.id)),sh])}
function sharePost(p){
 const tok='[[post:'+p.id+']]';
 openSheet(close=>{
  const row=(av,title,ref)=>{const b=h('button',{class:'qc',text:'Gönder'});
   b.onclick=async()=>{b.disabled=true;try{await T(ref().add({from:me(),text:tok,t:stamp(),exp:EXP()}));b.textContent='Gönderildi ✓'}catch(e){b.disabled=false;toast('Gönderilemedi ('+(e.code||e.message)+')')}};
   return h('div',{class:'shr-row'},[h('span',{class:'shr-av'},av),h('span',{class:'shr-n'},h('b',{text:title})),b])};
  const fs=friends().filter(o=>!FR.blk[o]),gs=(FR.groups||[]);
  const rows=[...fs.map(o=>row(avatar(o,38,false),nameOf(o),()=>link(o).collection('msgs'))),...gs.map(g=>row(h('span',{class:'shr-g',art:'👥'}),g.name||'Grup',()=>db.collection('groups').doc(g.id).collection('msgs')))];
  return[h('div',{class:'gl',text:'Gönderiyi gönder'}),rows.length?h('div',{class:'grp'},rows):h('div',{class:'empty',text:'Göndermek için önce bir arkadaş eklemelisin.'}),h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})}
function openSharedPost(p){openSheet(close=>{needProf(p.uid);
 return[h('div',{class:'card',style:postTheme(p.uid)},[h('div',{class:'who',style:'gap:10px'},[avatar(p.uid,38,false),h('span',{class:'n'},[h('b',{text:nameOf(p.uid)}),h('small',{class:'mut',text:ago(p)})])]),
  ...(p.text?[h('div',{style:'white-space:pre-wrap;margin-top:10px;overflow-wrap:anywhere',text:p.text})]:[]),
  ...(safeImg(p.image)?[h('img',{src:p.image,alt:'Gönderi fotoğrafı',style:'width:100%;max-height:360px;object-fit:contain;border-radius:12px;margin-top:10px'})]:[])]),
  h('button',{class:'btn mt',text:'Yorumları aç',onclick:()=>{close();setTimeout(()=>comments(p.id),250)}}),
  h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})}
function sharedCard(id){const card=h('button',{type:'button',class:'shc'},h('small',{class:'mut',text:'Gönderi yükleniyor…'}));
 const draw=p=>{if(!p){card.replaceChildren(h('small',{class:'mut',art:'Bu gönderi artık yok'}));card.disabled=true;return}
  needProf(p.uid);
  card.style.cssText=postTheme(p.uid);
  card.replaceChildren(h('div',{class:'who',style:'gap:8px'},[avatar(p.uid,26,false),h('b',{class:'sm',text:nameOf(p.uid)})]),
   ...(p.text?[h('div',{class:'shc-t',text:p.text.slice(0,140)+(p.text.length>140?'…':'')})]:[]),
   ...(safeImg(p.image)?[h('img',{src:p.image,alt:''})]:[]),
   h('small',{class:'mut',text:'Gönderiyi aç ›'}));
  card.onclick=e=>{e.stopPropagation();openSharedPost(p)}};
 if(id in X.sp)draw(X.sp[id]);else db.collection('posts').doc(id).get().then(s=>{X.sp[id]=s.exists?{id:s.id,...s.data()}:null;draw(X.sp[id])}).catch(()=>card.replaceChildren(h('small',{class:'mut',art:'Gönderi açılamadı'})));
 return card}
function editPost(p){openSheet(close=>{const a=h('textarea',{class:'fin',rows:'5',maxlength:'1500',style:'width:100%;box-sizing:border-box'});a.value=p.text||'';let drop=false;
 const rm=p.image?h('button',{type:'button',class:'qc mt',style:'color:var(--red)',art:'🗑 Fotoğrafı / GIF’i kaldır',onclick:()=>{drop=!drop;rm.textContent=drop?'↩ Kaldırmaktan vazgeç':'🗑 Fotoğrafı / GIF’i kaldır'}}):'';
 return[h('div',{class:'gl',text:'Gönderiyi düzenle'}),a,rm,h('button',{class:'btn mt',text:'Kaydet',onclick:()=>{const text=a.value.trim(),image=drop?'':(p.image||'');if(!text&&!image)return toast('Gönderi boş kalamaz. Tamamen kaldırmak için “Sil”i kullan.');const u={text,edited:true};if(drop)u.image='';db.collection('posts').doc(p.id).update(u).then(()=>dispatchEvent(new CustomEvent('post-edit',{detail:{id:p.id,text,image}}))).catch(fail);close()}})]})}
function postTheme(uid,feed=false){
 const t=spCat(spEqOf(uid||'').theme);
 if(!t)return '';
 const vars=t.scene?.vars||'',accent=t.scene?.accent||(t.id==='th10'?'#cb89ff':t.v.match(/#[0-9a-f]{6}/i)?.[0]||'#ab94ff');
 return vars+(feed?'--af-theme:':'background-image:')+'linear-gradient(90deg,'+accent+'1f,transparent 55%);box-shadow:inset 3px 0 0 '+accent
}
/* Akış kartları anahtarlıdır: içeriği değişmeyen kart yerinde kalır, fotoğrafı yeniden çözülmez. Sayfa gizliyken hiç çizilmez. */
const AKK=new Map();
addEventListener('blocks-changed',()=>{if(X.open)X.paint?.()});
addEventListener('post-gone',({detail:id})=>{
  AKK.delete(id);delete X.pend[id];X.sp[id]=null;
  document.querySelectorAll('#feed-list [data-pid]').forEach(a=>{if(a.dataset.pid===id)a.remove()});
});
const akAnahtar=p=>{const L=X.likes[p.id]||[],l=FR.links.find(x=>other(x)===p.uid),f=FR.prof[p.uid]||{};
 return JSON.stringify([p.text,p.kind,p.edited,p.image?p.image.length:0,p.poll,ago(p),L.length,L.includes(me()),(X.com[p.id]||[]).length,p.poll?X.votes[p.id]:0,l?[l.ok,l.from]:0,nameOf(p.uid),f.photo?f.photo.length:0,spEqOf(p.uid),SPX.eq])};
/* listenin sonu görünmeye yaklaşınca sıradaki beş gönderi iner */
let akSonu=null;
const akSon_=()=>{if(!akSonu){akSonu=iskelet(1,'isk-ak');if('IntersectionObserver' in window)new IntersectionObserver(e=>{if(e[e.length-1].isIntersecting)feedMoreLoad()},{root:$('#p-akis'),rootMargin:'0px 0px 900px 0px'}).observe(akSonu)}return akSonu};
drawFeed=function(){const root=$('#feed-list');if(!root||!auth.currentUser||location.hash!=='#akis')return;
 const kart=p=>{const own=p.uid===me(),L=X.likes[p.id]||[],liked=L.includes(me());
  const info=[ago(p),p.edited?'düzenlendi':''].filter(Boolean).join(' · ');
  const head=h('div',{class:'who',style:'gap:10px'},[h('button',{'aria-label':nameOf(p.uid)+' profilini aç',onclick:()=>openPublicProfile(p.uid)},avatar(p.uid,38,false)),h('span',{class:'n',style:'flex:1;min-width:0'},[h('span',{style:'display:flex;align-items:center;gap:8px;flex-wrap:wrap'},[nameLine(p.uid),...(own?[]:[reqBtn(p.uid)])]),h('small',{class:'mut',style:'display:block',text:info})]),...(p.poll||p.kind==='question'?[h('span',{class:'af-tag '+(p.poll?'af-poll':'af-question'),text:p.poll?'Anket':'Soru'})]:[]),postMore(p)]);
  const c=h('article',{class:'card mt fd-post',style:postTheme(p.uid,true),'data-pid':p.id},head);
  if(p.text)c.append(h('div',{class:'af-copy',style:'white-space:pre-wrap;overflow-wrap:anywhere',text:p.text}));
  if(safeImg(p.image))c.append(h('img',{class:'af-photo',src:p.image,alt:'Gönderi fotoğrafı',loading:'lazy',decoding:'async',tabindex:0,role:'button',onkeydown:e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();viewImage(p.image)}},style:'width:100%;max-height:420px;object-fit:contain;border-radius:12px;margin-top:10px',onclick:()=>viewImage(p.image)}));
  if(p.poll)c.append(pollPost(p));
  c.append(postActs(p)); return c};
 if(!FR.blkReady){
   root.replaceChildren(FR.blkErr?h('div',{class:'empty',text:'Engel listesi alınamadı. Bağlantını kontrol edip sayfayı yenile.'}):iskelet(2,'isk-ak'));return
 }
 const L=feedItems.map(p=>{watchPost(p.id,p);needProf(p.uid);const k=akAnahtar(p),e=AKK.get(p.id);if(e&&e.k===k)return e.el;const el=kart(p);AKK.set(p.id,{k,el});return el});
 for(const id of AKK.keys())if(!feedItems.some(p=>p.id===id))AKK.delete(id);
 if(akHata)L.push(h('button',{type:'button',class:'qc mt',text:'Akış yüklenemedi. Tekrar dene',onclick:loadFeed}));
 else if(feedMore!==false)L.push(akSon_());
 else if(!L.length)L.push(h('div',{class:'empty',text:'Şu anda gösterilecek gönderi yok.'}));
 let c=root.firstChild;for(const n of L){if(c===n)c=c.nextSibling;else root.insertBefore(n,c)}
 while(c){const x=c.nextSibling;c.remove();c=x}
 if(akSonu&&akSonu.isConnected&&!feedBusy&&akSon&&akSonu.getBoundingClientRect().top<innerHeight+900)feedMoreLoad()};
/* sohbet */
const msgs=()=>FR.groupWith?db.collection('groups').doc(FR.groupWith).collection('msgs'):link(FR.with).collection('msgs');
const brief=m=>(m.poll?'Anket · '+m.poll.q:(shareId(m.text)?'Gönderi':(m.text||'Fotoğraf'))).slice(0,80);
function bar(){let b=$('#rbar');if(!b){b=h('div',{id:'rbar',class:'q'});$('.cbar').prepend(b)}const m=X.edit||X.reply;b.hidden=!m;if(m)b.replaceChildren(h('span',{text:(X.edit?'Düzenleniyor: ':'Yanıt: ')+brief(m)+' '}),h('button',{class:'qc',text:'✕',onclick:()=>{if(X.edit)$('#chat-in').value='';X.edit=X.reply=null;bar()}}))}
/* Çift dokunuşla ❤️ (Instagram gibi): yalnızca ekler, zaten ❤️ ise kaldırmaz */
function heartMsg(m,c){const pop=h('span',{class:'hpop',text:'❤️'});c.append(pop);setTimeout(()=>pop.remove(),900);
 if((m.rx||{})[me()]==='❤️')return;
 msgs().doc(m.id).update(new firebase.firestore.FieldPath('rx',me()),'❤️').catch(fail)}
function tapMsg(m,c,single){const now=Date.now();if(now-(c._swAt||0)<500)return;
 if(c._lp){c._lp=false;return}
 if(c._tap&&now-c._tap<320){c._tap=0;clearTimeout(c._one);heartMsg(m,c);return}
 c._tap=now;if(single){clearTimeout(c._one);c._one=setTimeout(single,330)}}
function msgMenu(m,el){const ref=msgs().doc(m.id),mine=m.from===me(),txt=m.text&&!shareId(m.text)?((typeof roomInvite==='function'&&roomInvite(m.text))||{}).text||m.text:'';
 const react=e=>ref.update(new firebase.firestore.FieldPath('rx',me()),(m.rx||{})[me()]===e?firebase.firestore.FieldValue.delete():e).catch(fail);
 msgPop(el||document.querySelector('#chat [data-id="'+m.id+'"]'),{mine,time:when(ms(m.t)),my:(m.rx||{})[me()],react,
  reply:()=>{X.edit=null;X.reply=m;bar();$('#chat-in').focus()},
  copy:txt,
  forward:!m.poll&&(m.text||m.image)?()=>msgForward(m):null,
  edit:mine&&m.text&&!shareId(m.text)?()=>{X.reply=null;X.edit=m;$('#chat-in').value=m.text;bar();$('#chat-in').focus()}:null,
  delMe:()=>ref.update({hide:firebase.firestore.FieldValue.arrayUnion(me())}).catch(fail),
  delAll:mine?()=>ref.delete().catch(fail):null})}
function seen(){const o=FR.with;if(X.seenWith!==o){if(X.seenUn)X.seenUn();clearTimeout(X.typeT);X.seenWith=o;X.seenId='';X.typing=false;let prev=null;
  X.seenUn=o?link(o).collection('seen').doc(o).onSnapshot(s=>{const d=s.data()||{},ty=d.typing||0;X.seenId=d.id||'';if(prev!==null&&ty!==prev){X.typing=!!ty;clearTimeout(X.typeT);if(ty)X.typeT=setTimeout(()=>{X.typing=false;drawChat()},6500)}prev=ty;drawChat()},()=>{}):null}
 if(!o||document.hidden||location.hash!=='#sohbet')return;const m=(FR.msgs[o]||[]).filter(m=>m.from!==me()).pop();if(m&&X.mine[o]!==m.id){X.mine[o]=m.id;link(o).collection('seen').doc(me()).set({id:m.id},{merge:true}).catch(()=>{delete X.mine[o]})}}
function typing(on){if(!FR.with||(on&&Date.now()-(X.sent||0)<4000)||(!on&&!X.sent))return;X.sent=on?Date.now():0;link(FR.with).collection('seen').doc(me()).set({typing:on?Date.now():0},{merge:true}).catch(()=>{})}
document.addEventListener('input',e=>{if(e.target.id==='chat-in')typing(!!e.target.value)});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&auth.currentUser&&location.hash==='#sohbet')drawChat()});
/* yazı kutusunu alt menünün gerçek yüksekliğine göre yerleştir ve en altta kal */
let stick=true,fitted=false;
function fit(){const n=$('.nav'),r=n&&n.getBoundingClientRect(),gap=r&&r.height&&r.height<innerHeight/2?Math.ceil(r.height)+6:0,pg=$('#p-sohbet');$('#p-sohbet .cbar').style.bottom=gap+'px';pg.querySelector('.in').style.paddingBottom=gap+'px';
 if(!fitted){fitted=true;pg.addEventListener('scroll',()=>{stick=pg.scrollHeight-pg.scrollTop-pg.clientHeight<120},{passive:true});new ResizeObserver(()=>{if(stick)pg.scrollTop=pg.scrollHeight}).observe($('#chat'));addEventListener('resize',fit)}}
/* sohbet görünümü: zaman ayraçları, art arda mesajları gruplama, gelen mesajda küçük avatar */
const GAP=30*60000,dayOf=t=>new Date(t).toLocaleDateString('sv');
const apart=(a,b)=>!a||!b||ms(b.t)-ms(a.t)>GAP||dayOf(ms(a.t))!==dayOf(ms(b.t));
function stampText(t){const hm=new Date(t).toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'}),y=new Date();y.setDate(y.getDate()-1);
 return dayOf(t)===today()?hm:dayOf(t)===y.toLocaleDateString('sv')?'Dün '+hm:new Date(t).toLocaleDateString('tr',{day:'numeric',month:'short'})+' '+hm}
function msgAv(u){const stop=e=>e.stopPropagation();return h('span',{class:'mav',title:'Profili görüntüle',onpointerdown:stop,onclick:e=>{e.stopPropagation();profileSheet(u)}},avatar(u,28,false))}
function chatIntro(){if(FR.groupWith){const g=FR.groups.find(x=>x.id===FR.groupWith);if(!g)return'';return h('div',{class:'intro'},[groupPic(g,84),h('b',{text:g.name||'Grup'}),h('small',{text:(g.members||[]).length+' üye'})])}
 const o=FR.with;return h('div',{class:'intro'},[avatar(o,84,false,true),h('b',{text:nameOf(o)}),h('small',{text:'@'+dec(o)}),h('button',{type:'button',text:'Profili gör',onclick:()=>profileSheet(o)})])}
/* Sohbeti her seferinde sıfırdan kurmak GIF/sticker ve balon animasyonlarını baştan başlatıyordu.
   Değişmeyen mesaj öğeleri aynen kalır; yalnızca yeni/değişen öğeler eklenir. */
function patchBox(box,nodes){const keep=new Set(nodes);[...box.childNodes].forEach(n=>{if(!keep.has(n))n.remove()});let cur=box.firstChild;nodes.forEach(n=>{if(n===cur)cur=cur.nextSibling;else box.insertBefore(n,cur)})}
/* imza: büyük base64 görselin kendisini her çizimde JSON'a çevirme, yalnızca uzunluk + son 24 karakter */
const msig=x=>JSON.stringify(x,(k,v)=>k==='t'?undefined:k==='image'&&typeof v==='string'?v.length+v.slice(-24):v);
function buildMsg(x,own,end){const c=h('div',{class:'msg'+(own?' my':''),'data-u':x.from,'data-id':x.id});let timer;const stop=()=>clearTimeout(timer);
  c.addEventListener('pointerdown',()=>{timer=setTimeout(()=>{c._lp=true;msgMenu(x,c)},450)});swipeBind(c,x,stop);c.addEventListener('mousedown',e=>{if(e.detail>1)e.preventDefault()});c.addEventListener('click',e=>{if(e.target.tagName==='IMG'||e.target.closest('.shc'))return;tapMsg(x,c)});['pointerup','pointerleave','pointercancel'].forEach(e=>c.addEventListener(e,stop));c.addEventListener('contextmenu',e=>{e.preventDefault();stop();msgMenu(x,c)});
  if(x.reply)c.append(h('div',{class:'q',text:nameOf(x.reply.from)+': '+x.reply.text}));
  if(/[?]ct=s$/.test(x.image||''))c.classList.add('stk');else if(x.image&&!x.text&&!x.reply)c.classList.add('pic');
  if(x.image)c.append(h('img',{src:safeImg(x.image),alt:'Fotoğraf',decoding:'async',onload:end,onclick:()=>tapMsg(x,c,()=>viewImage(x.image))}));if(x.text){const sid=shareId(x.text);if(sid){c.classList.add('pic');c.append(sharedCard(sid))}else{const inv=roomInvite(x.text);c.append(h('span',{text:inv?inv.text:x.text}));
    if(inv&&!own)c.append(h('button',{type:'button',class:'qc rm-join',style:'display:block;width:100%;margin-top:8px',text:inv.flight?'Uçuşa katıl':'Odaya katıl',onpointerdown:e=>e.stopPropagation(),onclick:e=>{e.stopPropagation();joinFromMsg(inv.rid,e.currentTarget,inv.flight&&(inv.flightId||true),ms(x.t),x.from)}}))}}
  if(x.poll){c.classList.add('pollmsg');c.append(pollView(x))}
  if(x.edited)c.append(h('small',{text:'düzenlendi'}));
  const r=Object.values(x.rx||{});if(r.length){c.classList.add('has-rx');c.append(window.reactionListButton(x.rx))}
  return c}
async function olderMsgs(){const g=!!FR.groupWith,key=FR.groupWith||FR.with,st=g?FR.groupMsgs:FR.msgs,pg=$('#p-sohbet');if(X.lo||!key)return;
 const cur=st[key]||[],first=cur[0];if(!first){FR.more[key]=false;drawChat();return}
 X.lo=1;if(X.ob)X.ob.textContent='Yükleniyor…';const h0=pg.scrollHeight,t0=pg.scrollTop;
 try{const q=await T(msgs().orderBy('t','desc').startAfter(first.t).limit(MLIM).get());
  const old=q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})).reverse();
  if(q.size<MLIM)FR.more[key]=false;
  const have=new Set((st[key]||[]).map(x=>x.id));st[key]=old.filter(x=>!have.has(x.id)).concat(st[key]||[])}
 catch(e){fail()}
 X.lo=0;if((FR.groupWith||FR.with)===key){drawChat();const fix=()=>{pg.scrollTop=t0+(pg.scrollHeight-h0)};fix();requestAnimationFrame(fix)}}
function olderBtn(){if(!X.ob)X.ob=h('button',{class:'ab',style:'display:block;margin:10px auto;padding:8px 16px;font-size:13px',onclick:olderMsgs});X.ob.textContent=X.lo?'Yükleniyor…':'Daha eski mesajlar';return X.ob}
drawChat=function(){if(!FR.with&&!FR.groupWith)return;const box=$('#chat'),pg=$('#p-sohbet'),g=!!FR.groupWith,key=FR.groupWith||FR.with,m=((g?FR.groupMsgs[key]:FR.msgs[key])||[]).filter(x=>!(x.hide||[]).includes(me())&&!(g&&x.from!==me()&&FR.blk[x.from]));
 const down=X.last!==key+((m[m.length-1]||{}).id)||pg.scrollHeight-pg.scrollTop-pg.clientHeight<120;X.last=key+((m[m.length-1]||{}).id);fit();seen();if(down)stick=true;
 const end=()=>{if(down)pg.scrollTop=pg.scrollHeight},nodes=[FR.more&&FR.more[key]?olderBtn():chatIntro()],used=new Set();if(X.mk!==key||!X.mc){X.mk=key;X.mc=new Map()}
 m.forEach((x,i)=>{if(isSys(x)){nodes.push(h('div',{class:'sysmsg',text:sysText(x)}));return}const own=x.from===me(),prev=m[i-1],next=m[i+1],brk=apart(prev,x),first=brk||prev.from!==x.from||isSys(prev),lastOne=apart(x,next)||next.from!==x.from||isSys(next);
  if(brk)nodes.push(h('div',{class:'ts',text:stampText(ms(x.t))}));
  if(g&&!own&&first)nodes.push(h('div',{class:'sn',text:nameOf(x.from)}));
  const ck=key+':'+x.id,sig=msig(x)+'|'+own;
  let ent=X.mc.get(ck);if(!ent||ent.sig!==sig){ent={sig,el:buildMsg(x,own,end)};X.mc.set(ck,ent)}used.add(ck);
  const c=ent.el;c.classList.toggle('first',first);c.classList.toggle('last',lastOne);
  const avs=!own&&lastOne?JSON.stringify([spEqOf(x.from),(FR.prof[x.from]||{}).name||'',((FR.prof[x.from]||{}).photo||'').length]):'';
  if(c._avs!==avs){const o=c.querySelector(':scope>.mav');if(o)o.remove();if(avs)c.append(msgAv(x.from));c._avs=avs}
  nodes.push(c)});
 for(const k of [...X.mc.keys()])if(!used.has(k))X.mc.delete(k);

 const last=m[m.length-1];if(!g&&last&&last.from===me()&&X.seenId===last.id)nodes.push(h('div',{class:'seen',text:'Görüldü'}));
 if(!g&&X.typing){if(!X.tn||X.tnu!==FR.with){X.tn=h('div',{class:'msg typing first last','aria-label':'yazıyor'},[h('i'),h('i'),h('i'),msgAv(FR.with)]);X.tnu=FR.with}nodes.push(X.tn)}
 patchBox(box,nodes);end();requestAnimationFrame(end)};

/* ---- performans sarmalayıcıları (drawChat tanımından sonra) ---- */
/* 1) Aynı karede gelen birden çok drawChat() çağrısı tek çizime iner (snapshot + görüldü + yazıyor art arda gelince) */
{const run=drawChat;let q=0;drawChat=function(){if(q)return;q=requestAnimationFrame(()=>{q=0;run()})}}
/* 2) frDraw: ilk çağrı hemen çalışır, 250 ms içindeki diğerleri tek bir son çağrıya birleşir (onlarca arkadaşın stats/profil/mesaj dinleyicisi tek tek liste kurmasın) */
{const run=frDraw;let t=0,p=0;frDraw=function(){if(t){p=1;return}run();t=setTimeout(()=>{t=0;if(p){p=0;frDraw()}},250)}}
/* 3) sohbet başlığı: ad, foto, seri, grup adı/tema/üye sayısı değişmediyse yeniden kurma */
{const run=chatHead;chatHead=function(){const t=$('#chat-t');if(!t)return run();const g=FR.groupWith,o=FR.with,gr=g&&FR.groups.find(x=>x.id===g),sig=g?'g|'+g+'|'+(gr?gr.name+'|'+gr.theme+'|'+(gr.members||[]).length:''):'u|'+o+'|'+(o?nameOf(o)+'|'+((FR.prof[o]||{}).photo||'').length+'|'+streakFor(o):'');if(t._sig===sig&&t.firstChild)return;t._sig=sig;run()}}
chatSend=async function(){const i=$('#chat-in'),text=i.value.trim().slice(0,500),pill=$('#chat-go').closest('.cpill'),key=chatKey(),imgs=X.edit?[]:stagedImgs(pill,key),image=imgs[0]||'';if((!text&&!image)||(!FR.with&&!FR.groupWith))return;typing(false);const e=X.edit,r=X.reply;i.value='';X.edit=X.reply=null;bar();if(image)unstageImg(pill);
 try{if(e)await T(msgs().doc(e.id).update({text,edited:true}));else await T(msgs().add({from:me(),text,t:stamp(),exp:EXP(),...(image?{image}:{}),...(r?{reply:{from:r.from,text:brief(r)}}:{})}));if(imgs.length>1){const col=msgs();await sendRest(im=>T(col.add({from:me(),text:'',image:im,t:stamp(),exp:EXP()})),imgs.slice(1),pill,key)}}catch(err){i.value=text;X.edit=e;X.reply=r;bar();if(imgs.length)stageImgs(pill,key,imgs);fail()}};
addEventListener('hashchange',()=>{X.edit=X.reply=null;if($('#rbar'))bar();$('#chat-in').value=''});
{const stop=frStop;frStop=function(){X.un.forEach(u=>u());unwatchComments();if(X.seenUn)X.seenUn();Object.assign(X,{pend:{},lt:{},votes:{},wv:{},un:[],watched:{},likes:{},com:{},follow:{},fon:false,asked:{},mine:{},seenWith:null,seenUn:null});stop()}}
/* sade rozet, unvan ve tema: isim önde, rozet küçük, unvan etiket, tema ince vurgu */
function nameLine(u){const e=spEqOf(u),b=spCat(e.badge),t=spCat(e.title);
 return h('span',{style:'display:flex;align-items:center;gap:5px;flex-wrap:wrap'},[h('b',{class:'sm',text:((FR.prof[u]||{}).name||dec(u))+vMark(u)}),...(b?[h('span',{text:b.v,title:b.n,style:'font-size:12px'})]:[]),...(t?[h('span',{text:t.v,style:'font-size:10px;font-weight:600;padding:1px 7px;border-radius:99px;border:1px solid var(--sep);color:var(--mut)'})]:[])])}
{const full=spTheme,draw=spDraw;
 spTheme=u=>{const t=spCat(spEqOf(u||'').theme);if(!t)return'';
  if(t.scene){
   const {vars,accent,rim}=t.scene;
   const tint='color-mix(in srgb,'+accent+' 10%,var(--card))';
   return vars+'border:1.5px solid transparent;background:linear-gradient(120deg,'+tint+',var(--card) 70%) padding-box,'+rim+' border-box'
  }
  const c=t.v.match(/#[0-9a-f]{6}/i)[0];return'background-image:linear-gradient(90deg,'+c+'1f,transparent 55%);box-shadow:inset 3px 0 0 '+c};
 spDraw=function(){draw();const hero=document.querySelector('#sp-root .sp-hero');if(hero)hero.style.cssText=full(me())}}
/* sohbet serisi: iki tarafın da mesaj attığı art arda takvim günleri */
streakFor=function(o){const by={};(FR.msgs[o]||[]).forEach(m=>{const t=ms(m.t);if(!t)return;const d=new Date(t).toLocaleDateString('sv');(by[d]=by[d]||new Set()).add(m.from)});
 let saved=[];try{saved=JSON.parse(cget('days',o)||'[]')}catch(e){}
 const days=new Set([...saved,...Object.keys(by).filter(d=>by[d].size>1)]);if(days.size>saved.length)cset('days',o,JSON.stringify([...days].sort().slice(-1000)));
 const x=new Date();x.setHours(12,0,0,0);const has=()=>days.has(x.toLocaleDateString('sv'));if(!has())x.setDate(x.getDate()-1);
 let n=0;while(has()){n++;x.setDate(x.getDate()-1)}return n};
/* Tam ekran modu: destekleyen tarayıcıda gerçek tam ekran aç/kapa; iPhone Safari'de (API yok) yönlendirme gösterir. */
(()=>{const b=document.getElementById('fsbtn'),st=document.getElementById('fsst');if(!b||!st)return;
 const de=document.documentElement,req=de.requestFullscreen||de.webkitRequestFullscreen,ex=document.exitFullscreen||document.webkitExitFullscreen,
  std=()=>navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,
  isFs=()=>!!(document.fullscreenElement||document.webkitFullscreenElement),
  upd=()=>{st.textContent=std()?'Uygulama modu':isFs()?'Açık':'Kapalı';
   /* uygulamadan ya da zaten tam ekrandan girenlerde bu ayar gereksiz: gizle */
   b.hidden=std()||isFs()||matchMedia('(display-mode: fullscreen)').matches};
 b.onclick=async()=>{
  if(std())return toast('Ana ekrandan açtığın için zaten tam ekran');
  if(!req){return openSheet(close=>[h('div',{class:'gl',text:'Tam ekran (iPhone)'}),h('div',{class:'mut',style:'padding:6px 4px 12px',text:'iPhone Safari sayfaları tam ekran yapmayı desteklemez. Safari’de Paylaş düğmesine dokun, "Ana Ekrana Ekle" de. Studora ana ekran simgesinden adres çubuğu olmadan, uygulama gibi tam ekran açılır.'}),h('button',{class:'ab b mt',text:'Tamam',onclick:close})])}
  try{if(isFs())await ex.call(document);else await req.call(de,{navigationUI:'hide'})}catch(e){toast('Tam ekran açılamadı')}
  upd()};
 ['fullscreenchange','webkitfullscreenchange'].forEach(n=>document.addEventListener(n,upd));
 matchMedia('(display-mode: standalone)').addEventListener&&matchMedia('(display-mode: standalone)').addEventListener('change',upd);upd()})();
