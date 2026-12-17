/* Studora sosyal akış ve medya özellikleri */
let feedUn=null, feedItems=[], feedOlder=[], feedMore=null, feedLive=null, feedBusy=false;
function socialInit(){const f=$('#feed-list');if(f&&location.hash==='#akis')loadFeed()}
// Firebase Storage kullanmadan görseli küçültüp Firestore belgesine ekler.
async function uploadImage(file){if(!file||!file.type.startsWith('image/'))throw Error('Lütfen bir görsel seç');const url=URL.createObjectURL(file);try{const im=await new Promise((resolve,reject)=>{const x=new Image();x.onload=()=>resolve(x);x.onerror=()=>reject(Error('Görsel açılamadı'));x.src=url});let scale=Math.min(1,720/Math.max(im.width,im.height));for(let attempt=0;attempt<5;attempt++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.width*scale));c.height=Math.max(1,Math.round(im.height*scale));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const blob=await new Promise(resolve=>c.toBlob(resolve,'image/jpeg',Math.max(.34,.6-attempt*.06)));if(!blob)throw Error('Görsel hazırlanamadı');const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('Görsel okunamadı'));r.readAsDataURL(blob)});if(data.length<=650000)return data;scale*=.78}throw Error('Fotoğraf çok büyük. Daha küçük bir fotoğraf seç.')}finally{URL.revokeObjectURL(url)}}
/* seçilen fotoğraflar (en çok 20) yazı kutusunun üstünde sıralanır; key = hangi sohbet için seçildiği.
   Gönderince ilk fotoğraf yazıyla birlikte, diğerleri sırayla ayrı mesaj olarak gider. */
const STG_MAX=20;
const stgBar=pill=>pill.parentNode.querySelector(':scope>.stg');
function unstageImg(pill){const b=stgBar(pill);if(b)b.remove();pill.parentNode.classList.remove('has-img')}
function stageImgs(pill,key,list){unstageImg(pill);list=(list||[]).filter(Boolean).slice(0,STG_MAX);if(!list.length)return;
  const row=h('div',{class:'stg-row'}),cnt=h('span',{class:'stg-n'});
  const b=h('div',{class:'stg'},[row,cnt]);b._k=key;b._d=list;
  const draw=()=>{row.replaceChildren(...b._d.map((im,i)=>h('div',{class:'stg-t'},[h('img',{src:im,alt:'Gönderilecek fotoğraf '+(i+1)}),
      h('button',{type:'button',class:'stg-x','aria-label':'Bu fotoğrafı kaldır',onclick:()=>{b._d.splice(i,1);if(!b._d.length)unstageImg(pill);else draw()}})])));
    cnt.textContent=b._d.length>1?b._d.length+' / '+STG_MAX:'';cnt.hidden=b._d.length<2};
  draw();pill.before(b);pill.parentNode.classList.add('has-img');requestAnimationFrame(()=>{row.scrollLeft=row.scrollWidth})}
function stageImg(pill,key,image){const b=stgBar(pill),cur=b&&b._k===key?b._d.slice():[];cur.push(image);stageImgs(pill,key,cur)}
function stagedImgs(pill,key){const b=stgBar(pill);if(!b)return [];if(b._k===key)return b._d.slice();unstageImg(pill);return []}
function stagedImg(pill,key){return stagedImgs(pill,key)[0]||''}
/* galeriden birden çok fotoğraf: sırayla küçültülür, sınırı aşan kısım alınmaz. still() sohbet değişmediyse true döner */
async function pickImgs(files,pill,key,still){files=[...(files||[])].filter(f=>f&&f.type&&f.type.startsWith('image/'));if(!files.length)return;
  const have=stagedImgs(pill,key).length,room=STG_MAX-have;
  if(room<=0)return toast('En fazla '+STG_MAX+' fotoğraf seçebilirsin');
  if(files.length>room){toast('En fazla '+STG_MAX+' fotoğraf. İlk '+room+' tanesi eklendi');files=files.slice(0,room)}
  else if(files.length>2)toast(files.length+' fotoğraf hazırlanıyor…');
  let bad=0;for(const f of files){try{const image=await uploadImage(f);if(!still())return;stageImg(pill,key,image)}catch(e){bad++}}
  if(bad)toast(bad===1?'Bir fotoğraf hazırlanamadı':bad+' fotoğraf hazırlanamadı')}
/* yazılı ilk mesajdan sonra kalan fotoğrafları sırayla gönderir; gönderilemeyenleri geri koyar */
async function sendRest(add,list,pill,key){const left=[];for(let i=0;i<list.length;i++){try{await add(list[i])}catch(e){left.push(...list.slice(i));break}}
  if(left.length){stageImgs(pill,key,left.concat(stagedImgs(pill,key)));toast(left.length+' fotoğraf gönderilemedi, tekrar dene')}}
const chatKey=()=>FR.groupWith?'g:'+FR.groupWith:'f:'+FR.with;
addEventListener('hashchange',()=>document.querySelectorAll('.cpill').forEach(unstageImg));
function chatMediaBind(){const gal=$('#chat-gallery');gal.multiple=true;$('#chat-gal-btn').onclick=()=>gal.click();gal.onchange=async()=>{const fs=[...gal.files];gal.value='';if(!fs.length||(!FR.with&&!FR.groupWith))return;const key=chatKey(),pill=$('#chat-go').closest('.cpill');
  await pickImgs(fs,pill,key,()=>key===chatKey()&&location.hash==='#sohbet');if(key===chatKey())$('#chat-in').focus()}}
function streakFor(o){const msgs=FR.msgs[o]||[],days=[...new Set(msgs.map(m=>{const t=ms(m.t);return t?new Date(t).toLocaleDateString('sv'):''}).filter(Boolean))].sort().reverse();if(!days.length)return 0;let d=new Date();let today=d.toLocaleDateString('sv'),y=new Date();y.setDate(y.getDate()-1);let start=days.includes(today)?today: y.toLocaleDateString('sv');if(!days.includes(start))return 0;let n=0;for(let i=0;i<days.length;i++){let x=new Date(start+'T12:00:00');x.setDate(x.getDate()-i);if(days.includes(x.toLocaleDateString('sv')))n++;else break}return n}
async function feedMoreLoad(){if(feedBusy)return;const cur=feedOlder.length?feedOlder[feedOlder.length-1]._d:feedLive;if(!cur)return;feedBusy=true;
  try{const q=await db.collection('posts').orderBy('createdAt','desc').startAfter(cur).limit(20).get();const have=new Set(feedItems.map(x=>x.id));
    const nw=q.docs.filter(d=>!have.has(d.id)).map(d=>({id:d.id,...d.data(),_d:d}));feedOlder=feedOlder.concat(nw);feedItems=feedItems.concat(nw);if(q.size<20)feedMore=false}
  catch(e){toast('Gönderiler yüklenemedi')}feedBusy=false;drawFeed()}
function loadFeed(){if(feedUn)feedUn();feedOlder=[];feedMore=null;feedUn=db.collection('posts').orderBy('createdAt','desc').limit(20).onSnapshot(q=>{const live=q.docs.map(d=>({id:d.id,...d.data()})),ids=new Set(live.map(x=>x.id));feedLive=q.docs[q.docs.length-1]||null;if(feedMore===null)feedMore=q.size>=20;
    /* "daha fazla" ile açılmışsa canlı pencereden düşen gönderiler listede kalır */
    if(feedOlder.length){const lt=live.length?ms(live[live.length-1].createdAt):0;feedOlder=feedItems.filter(x=>!ids.has(x.id)&&ms(x.createdAt)&&ms(x.createdAt)<lt)}
    feedItems=live.concat(feedOlder);drawFeed()},()=>{$('#feed-list').replaceChildren(h('div',{class:'empty',text:'Akış yüklenemedi. Firebase güvenlik kurallarını kontrol et.'}))})}
async function publishPost(){const text=$('#post-text').value.trim(),file=$('#post-file').files[0],kind=$('#post-kind').value;const gif=window.GIFSEL||'';const pl=window.POLLSEL?window.POLLSEL():null;if(pl===false)return toast('Ankette en az 2 seçenek yaz');if(pl&&!text)return toast('Anket için yukarıya bir soru yaz');if(!text&&!file&&!gif)return toast('Bir yazı, fotoğraf veya GIF ekle');const b=$('#post-send');b.disabled=true;try{let image='';if(file)image=await uploadImage(file);else if(gif)image=gif;await rlAdd(db.collection('posts'),{uid:me(),text:text.slice(0,1500),kind,image,createdAt:stamp(),...(pl?{poll:{o:pl}}:{})},'post');if(window.POLLCLR)window.POLLCLR();$('#post-text').value='';$('#post-file').value='';window.GIFSEL='';$('#post-preview').replaceChildren();toast('Gönderin paylaşıldı')}catch(e){toast(e.code==='permission-denied'?'Dakikada en fazla 1 gönderi paylaşabilirsin, biraz bekle':'Gönderi paylaşılamadı: '+(e.code||e.message))}finally{b.disabled=false}}
/* Akış üstü: arkadaş şeridi — bugün çalışanlar yeşil halkalı, altında bugünkü süre */
function feedStrip(){const root=$('#feed-list');if(!root||typeof friends!=='function')return;let st=$('#feed-strip');
  const fs=friends().slice(0,40);if(!fs.length){st&&st.remove();return}
  if(!st){st=h('div',{id:'feed-strip',class:'fd-strip'});root.before(st)}
  const tm=o=>{const x=(FR.stats||{})[o];return x&&x.td&&x.d===today()?(+x.td[today()]||0):0};
  const ft=m=>m<60?m+' dk':Math.floor(m/60)+' sa'+(m%60?' '+(m%60)+' dk':'');
  st.replaceChildren(...fs.map(o=>({o,m:tm(o)})).sort((a,b)=>b.m-a.m).map(({o,m})=>h('button',{type:'button',class:'fd-p'+(m?' on':''),onclick:()=>typeof openPublicProfile==='function'?openPublicProfile(o):null},[h('span',{class:'fd-av'},avatar(o,54,false)),h('b',{text:nameOf(o)}),h('small',{text:m?ft(m):'—'})])))}
function drawFeed(){const root=$('#feed-list');if(!root)return;root.replaceChildren();if(!feedItems.length){root.append(h('div',{class:'empty',text:'Henüz gönderi yok. İlk paylaşımı sen yap!'}));return}feedItems.forEach(p=>{const prof=FR.prof[p.uid]||{},nm=p.uid?nameOf(p.uid):'öğrenci';const head=h('button',{class:'who',style:'width:100%;text-align:left',onclick:()=>openPublicProfile(p.uid)},[avatar(p.uid,40,false),h('span',{class:'n'},[h('b',{text:nm}),h('small',{art:p.kind==='question'?'❓ Soru':p.kind==='photo'?'📷 Fotoğraf':'✍️ Yazı'})])]);const c=h('article',{class:'card mt fd-post',style:spTheme(p.uid)},[head]);if(p.text)c.append(h('div',{style:'white-space:pre-wrap;margin-top:10px;overflow-wrap:anywhere',text:p.text}));if(p.image)c.append(h('img',{loading:'lazy',decoding:'async',src:safeImg(p.image),alt:'Gönderi fotoğrafı',style:'width:100%;max-height:420px;object-fit:contain;border-radius:12px;margin-top:10px;cursor:zoom-in',onclick:()=>viewImage(p.image)}));c.append(h('small',{class:'mut',style:'display:block;margin-top:10px',text:p.createdAt&&p.createdAt.toDate?p.createdAt.toDate().toLocaleString('tr-TR'):''}));root.append(c)})}
function openPublicProfile(uid){if(uid===me()){go('ayar');return}const p=FR.prof[uid]||{};openSheet(close=>[h('div',{class:'card',style:spTheme(uid)},[avatar(uid,64,false,true),h('h2',{text:nameOf(uid)}),h('div',{class:'mut',text:'@'+dec(uid)}),p.bio?h('p',{text:p.bio}):null,(FR.stats[uid]&&Number.isFinite(FR.stats[uid].xp))?h('div',{class:'card mt',art:'🏅 Seviye '+(FR.stats[uid].level||1)+' · '+FR.stats[uid].xp+' XP · '+((FR.stats[uid].earnedBadges||[]).length)+' rozet'}):null,pfBtn(uid,close)])])}
function feedBind(){ $('#post-send').onclick=publishPost;$('#post-file').onchange=e=>{const f=e.target.files[0];$('#post-preview').replaceChildren();if(f){const im=h('img',{src:URL.createObjectURL(f),style:'max-height:120px;border-radius:10px'});const x=h('button',{type:'button','aria-label':'Kaldır',text:'✕',style:'position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:13px;background:#000a;color:#fff',onclick:()=>{$('#post-file').value='';$('#post-preview').replaceChildren()}});$('#post-preview').append(h('div',{style:'position:relative;display:inline-block'},[im,x]))}} }

function pfBtn(uid,close){const l=FR.links.find(x=>other(x)===uid),fr=!!(l&&l.ok),theirs=!!(l&&!l.ok&&l.from!==me());let mineReq=!!(l&&!l.ok&&l.from===me());
 const b=h('button',{class:'qc',text:fr?'Mesaj gönder':mineReq?'İsteği geri çek':theirs?'İsteği kabul et':'Arkadaşlık isteği gönder'});
 b.onclick=async()=>{if(fr){close();openChat(uid);return}
  if(theirs){close();go('arkadas');return toast('Arkadaşlar sayfasından isteği kabul et')}
  b.disabled=true;
  if(mineReq){if(await frCancel(uid)){mineReq=false;b.textContent='Arkadaşlık isteği gönder'}b.disabled=false;return}
  try{await T(blockRef(uid).delete()).catch(()=>{});await T(link(uid).set({users:[me(),uid].sort(),from:me(),ok:false}));mineReq=true;b.textContent='İsteği geri çek';toast('İstek gönderildi')}catch(e){toast('İstek gönderilemedi')}b.disabled=false};
 return b}
