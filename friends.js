/* Arkadaşlar, profil, çevrimiçi durumu ve mesajlar. index.html içindeki yardımcıları kullanır. */
const FR={blk:Object.create(null),blkBy:Object.create(null),blkReady:false,blkErr:false,links:[],stats:{},prof:{},msgs:{},merr:{},subs:{},reads:null,un:[],with:null,groups:[],groupMsgs:{},groupUn:{},groupProfileLoading:{},groupWith:null,bound:false,err:'',beat:0,tick:0,pending:null,newPhoto:''};
const me=()=>(auth&&auth.currentUser&&auth.currentUser.email||'').split('@')[0];   /* oturum kapalıyken (çıkış, düşen oturum) çökmesin */
const dec=StudoraNames.display;
const enc=n=>mail(n).split('@')[0];
const lid=o=>[me(),o].sort().join('~');
const link=o=>db.collection('links').doc(lid(o));
const other=l=>l.users.find(u=>u!==me());
const stamp=()=>firebase.firestore.FieldValue.serverTimestamp();
const ms=t=>t&&t.toMillis?t.toMillis():+t||0;
const EXP=()=>firebase.firestore.Timestamp.fromMillis(Date.now()+365*864e5); // mesajlar 365 gün sonra Firestore TTL ile silinir
const MLIM=60,LIVE=15; // MLIM: 'daha eski' sayfa boyu, LIVE: canlı dinlenen son mesaj sayısı
/* Önbellek-öncelikli get(): kaynak 24 saat içinde alındıysa Firestore önbelleğinden okur (okuma ücreti yok), yoksa sunucudan alıp zamanı kaydeder */
async function getC(ref,key,ttl){const k='ct.'+key;let t=0;try{t=+localStorage.getItem(k)||0}catch(e){}
  if(t&&Date.now()-t<(ttl||864e5)){try{const s=await ref.get({source:'cache'});if(s.exists)return s}catch(e){}}
  const s=await ref.get();try{localStorage.setItem(k,String(Date.now()))}catch(e){}return s}
/* Cihaz deposu: son görülen profil, bahçe, pasaport ve akış. Sayfa açılınca anında çizilir, sunucudan gelince yenilenir.
   Firestore'un önbelleği açılışta yoğunken sıraya giriyor; bu ayrı ve küçüktür. Hesaba özeldir, çıkışta silinir. */
const DEPO={
  ad:t=>'dp.'+t+'.'+me(),
  al(t){try{return JSON.parse(localStorage.getItem(DEPO.ad(t))||'null')}catch(e){return null}},
  koy(t,v){const k=DEPO.ad(t);try{localStorage.setItem(k,JSON.stringify(v))}catch(e){try{localStorage.removeItem(k)}catch(x){}}},
  /* kişi başına kayıt: en son bakılan n kişi tutulur */
  kisi(t,u,v,n=24){const o=DEPO.al(t)||{};delete o[u];o[u]=v;const a=Object.keys(o);for(const k of a.slice(0,Math.max(0,a.length-n)))delete o[k];DEPO.koy(t,o)},
  sil(){try{Object.keys(localStorage).filter(k=>k.startsWith('dp.')).forEach(k=>localStorage.removeItem(k))}catch(e){}}};
/* kullanıcının açtığı sayfanın yüklemesi sürerken arka plan yüklemeleri (sıradaki mesaj dinleyicileri) bekler */
let ondeN=0;const onde=p=>{ondeN++;const b=()=>{ondeN=Math.max(0,ondeN-1)};p.then(b,b);return p};
/* veri gelene kadar sayfanın yerini tutan boş kartlar */
const iskelet=(n=2,c='')=>h('div',{class:'isk '+c,'aria-label':'Yükleniyor',role:'status'},Array.from({length:n},()=>h('i',{'aria-hidden':'true'})));
/* canlı pencere (son 60) + "daha eski" ile yüklenen sayfaları birleştirir */
function mergeOld(st,k,live,n){FR.more=FR.more||{};if(FR.more[k]===undefined)FR.more[k]=n>=LIVE;
  const prev=st[k]||[];if(!live.length||!prev.length)return live;const t0=ms(live[0].t);if(!t0)return live;
  const ids=new Set(live.map(x=>x.id));return prev.filter(x=>!ids.has(x.id)&&ms(x.t)&&ms(x.t)<t0).concat(live)}
let nameOf=o=>(FR.prof[o]||{}).name||dec(o);
const friends=()=>FR.links.filter(l=>l.ok).map(other);
/* sistem bildirimi: görünmez bir önekle başlayan normal mesaj (kural değişikliği gerekmez); sohbette ortada küçük yazı olarak görünür */
const SYS='\u200b\u2063\u200b';
const isSys=m=>!!m&&typeof m.text==='string'&&m.text.startsWith(SYS);
const sysText=m=>m.text.slice(SYS.length);
const shareId=t=>{const r=typeof t==='string'&&/^\[\[post:([A-Za-z0-9]{8,40})\]\]$/.exec(t);return r?r[1]:''};
/* oda daveti mesajı: metnin sonunda [oda:ID] */
const roomInvite=t=>{const r=typeof t==='string'&&/^([\s\S]*?)\s*(?:\[ucus:([a-z0-9]{16,40})\]\s*)?\[oda:([A-Za-z0-9_-]{1,80})\]$/.exec(t);return r?{text:r[1],rid:r[3],flight:r[1].startsWith('✈ '),flightId:r[2]||''}:null};
/* site arka plandayken bildirim; Android Chrome yalnızca service worker üzerinden gösterir */
function notify(title,body,tag){try{if(window.ODAK||!document.hidden||!window.Notification||Notification.permission!=='granted')return;const o={body,icon:'logo.png',tag};
  const plain=()=>{try{new Notification(title,o)}catch(e){}};
  if(navigator.serviceWorker)navigator.serviceWorker.getRegistration().then(r=>r?r.showNotification(title,o):plain()).catch(plain);else plain()}catch(e){}}
function mprev(m){
  if(!m)return '';
  const inv=roomInvite(m.text);
  if(inv)return inv.flight?'Uçuş daveti':'Çalışma odası daveti';
  return isSys(m)?sysText(m):m.poll?'Anket · '+m.poll.q:m.image?'Fotoğraf':shareId(m.text)?'Gönderi paylaştı':m.text
}
const sysSend=(col,text)=>col.add({from:me(),text:SYS+text,t:stamp(),exp:EXP()}).catch(()=>{});
const grpMsgs=id=>db.collection('groups').doc(id).collection('msgs');


/* arkadaşlıktan çıkarma: önce mesajlar silinir, sonra arkadaşlık belgesi (tekrar arkadaş olunca eski mesajlar gelmez) */
async function unfriend(o){const r=link(o);
  await r.update({ending:true});
  for(;;){const q=await r.collection('msgs').limit(400).get();if(q.empty)break;
    try{const b=db.batch();q.docs.forEach(d=>b.delete(d.ref));await b.commit()}
    catch(e){await Promise.all(q.docs.map(d=>d.ref.delete()))}}
  try{const sn=await r.collection('seen').get();await Promise.all(sn.docs.map(d=>d.ref.delete().catch(()=>{})))}catch(e){}
  await r.delete();
  if(S&&(S.pins||[]).includes(o)){S.pins=S.pins.filter(x=>x!==o);save()}}

/* sabitlenmiş sohbetler (hesaba kaydedilir, cihazlar arasında senkron): arkadaş için kullanıcı adı, grup için 'g:'+id */
const pins=()=>(S&&S.pins)||[];
const pinned=k=>pins().includes(k);
function togglePin(k){const on=pinned(k);S.pins=on?pins().filter(x=>x!==k):[...pins(),k];save();frDraw();toast(on?'Sabitleme kaldırıldı':'Sohbet sabitlendi')}

/* sohbet içi arama (yüklenen son 500 mesaj içinde) */
function jumpMsg(id){const e=document.querySelector('#chat .msg[data-id="'+id+'"]');if(!e)return toast('Mesaj bulunamadı');
  e.scrollIntoView({block:'center'});const old=e.style.outline;e.style.outline='2px solid var(--blue)';e.style.outlineOffset='2px';setTimeout(()=>{e.style.outline=old;e.style.outlineOffset=''},1800)}
function chatSearch(){const g=FR.groupWith,list=()=>(g?FR.groupMsgs[g]:FR.msgs[FR.with])||[];
  openSheet(close=>{
    const q=h('input',{class:'fin',placeholder:'Mesajlarda ara…',style:'width:100%;box-sizing:border-box'}),res=h('div',{class:'grp',style:'max-height:50vh;overflow:auto;margin-top:8px'});
    const run=()=>{const t=q.value.trim().toLocaleLowerCase('tr');
      if(t.length<2){res.replaceChildren(h('div',{class:'empty',text:'En az 2 harf yaz'}));return}
      const hits=list().filter(m=>m.text&&!shareId(m.text)&&!(m.hide||[]).includes(me())&&m.text.toLocaleLowerCase('tr').includes(t)).slice(-50).reverse();
      res.replaceChildren(...(hits.length?hits.map(m=>h('button',{class:'row',onclick:()=>{close();setTimeout(()=>jumpMsg(m.id),300)}},[h('span',{class:'n'},[h('b',{text:m.from===me()?'Sen':nameOf(m.from)}),h('small',{class:'one',text:m.text})]),h('span',{class:'mend'},[h('small',{text:when(ms(m.t))})])])):[h('div',{class:'empty',text:'Sonuç bulunamadı'})]))};
    q.oninput=run;run();setTimeout(()=>q.focus(),150);
    return [h('div',{class:'gl',text:'Sohbette ara'}),q,res,h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})}

/* site arka plandayken tarayıcı bildirimi (telefon kilitliyken gerçek push için sunucu tarafı gerekir) */
function msgAlert(o,m){const inv=roomInvite(m.text),body=(inv?.flight?'Seni ortak uçuşa davet etti':inv?'Seni çalışma odasına davet etti':shareId(m.text)?'Gönderi paylaştı':(m.text||'Fotoğraf')).slice(0,80);window.ODAK||toast(nameOf(o)+': '+body.slice(0,30));
  notify(nameOf(o),body,'studora-'+o)}

/* profil */
const CC='TR AZ DE NL FR AT BE GB US CA CH SE NO DK FI IT ES PT GR BG RO PL CZ HU UA RU GE KZ UZ KG TM IR IQ SY SA AE QA KW JO LB EG LY TN DZ MA PK IN CN JP KR ID MY AU NZ BR AR MX ZA CY AL BA MK RS XK'.split(' ');
const cname=c=>{if(!c)return'';try{return new Intl.DisplayNames(['tr'],{type:'region'}).of(c)}catch(e){return c}};
function fillCountries(){const list=CC.map(c=>[c,cname(c)]).sort((a,b)=>a[0]==='TR'?-1:b[0]==='TR'?1:a[1].localeCompare(b[1],'tr'));
  ['#su-cc','#pf-cc'].forEach(id=>$(id).replaceChildren(h('option',{value:'',text:'Seçilmedi'}),...list.map(([v,t])=>h('option',{value:v,text:t}))))}
const safePhoto=p=>typeof p==='string'&&p.startsWith('data:image/jpeg;base64,')?p:'';
function avatar(o,size,dot,zoom){const ph=safePhoto((FR.prof[o]||{}).photo),a=h('span',{class:'av'+(zoom&&ph?' avz':''),style:'width:'+size+'px;height:'+size+'px;font-size:'+Math.round(size*.42)+'px'},ph?h('img',{src:ph,alt:'',decoding:'async'}):h('b',{text:([...((FR.prof[o]||{}).name||dec(o))][0]||'?').toLocaleUpperCase('tr')}));
  if(zoom&&ph)a.addEventListener('click',e=>{e.stopPropagation();viewAvatar(ph,nameOf(o))});
  return a}
function pickPhoto(input,done){const f=input.files[0];input.value='';if(!f)return;const im=new Image(),url=URL.createObjectURL(f);
  im.onload=()=>{const n=Math.min(im.width,im.height),c=document.createElement('canvas');c.width=c.height=256;c.getContext('2d').drawImage(im,(im.width-n)/2,(im.height-n)/2,n,n,0,0,256,256);URL.revokeObjectURL(url);done(c.toDataURL('image/jpeg',.82))};
  im.onerror=()=>{URL.revokeObjectURL(url);toast('Bu dosya açılamadı')};im.src=url}
const preview=(id,ph)=>{const e=$(id);e.replaceChildren(ph?h('img',{src:ph,alt:''}):h('b',{text:'＋'}))};
const profData=(p,photo)=>({name:(($(p+'-name')||{}).value||'').trim().slice(0,30),bio:$(p+'-bio').value.trim().slice(0,160),country:$(p+'-cc').value,photo:safePhoto(photo)});
function frSignup(){const d=profData('#su',FR.newPhoto);d.city=d.country==='TR'?$('#su-city').value:'';if(SU){d.exam=SU.exam==='kpss'?'kpss':SU.exam==='genel'?'genel':SU.parts.includes('ydt')?'ydt':'yks';d.parts=SU.parts}FR.pending=d}
function frReset(){FR.pending=null;FR.newPhoto='';['#su-bio','#su-cc'].forEach(i=>$(i).value='');preview('#su-av','');if(typeof authReset==='function')authReset()}
async function loadOwnProfile(){
  const owner=me(),user=auth.currentUser,ref=db.collection('profiles').doc(owner);
  try{
    if(FR.pending){
      const data=FR.pending;await ref.set(data,{merge:true});
      if(auth.currentUser!==user)return;
      FR.pending=null
    }
    FR.un.push(ref.onSnapshot({includeMetadataChanges:true},s=>{
      if(auth.currentUser!==user||s.metadata.hasPendingWrites)return;
      const prev=FR.prof[owner],data=s.data()||{};
      FR.prof[owner]=data;
      StudoraNames.sync(owner);
      if(!prev||prev.handleKey!==data.handleKey||prev.name!==data.name||prev.photo!==data.photo||prev.bio!==data.bio||prev.nt?.at!==data.nt?.at)scheduleProfileRefresh();
    },()=>toast('Profil yüklenemedi. Bağlantını kontrol et.')))
  }catch(e){toast('Profil kaydedilemedi. Bağlantını kontrol et.')}}

/* durum ve istatistik */
function myStats(){
  const days={};for(let i=0;i<7;i++){const k=addD(today(),-i);if(S.days[k])days[k]=S.days[k]}
  let tot=0,done=0,sum=0;visible().forEach(s=>{sum+=pct(s)*s.t.length;s.t.forEach((_,i)=>{tot++;if(S.st[s.id+'.'+i]==2)done++})});
  const td={},tn={};for(let i=0;i<7;i++){const k=addD(today(),-i),m=tMin(k),n=tNum(k);if(m)td[k]=m;if(n)tn[k]=n}
  /* soru sıralaması: son 7 günün günlük soru sayıları (Soru Takibi) */
  const qd={},q0=addD(today(),-6);(S.qs||[]).forEach(e=>{if(e&&e.d>=q0){const n=(+e.c||0)+(+e.w||0)+(+e.b||0);if(n>0)qd[e.d]=Math.min(5000,(qd[e.d]||0)+n)}});
  return {days,td,tn,qd,total:S.log.reduce((a,e)=>a+e.m,0),streak:streak(),d:today(),left:tot-done,pct:tot?Math.round(sum/tot):0}}
/* günlük sıralama için: yalnızca sayaçla (kronometre) tutulan süre; çalışan sayaç da dahil. Elle eklenen süre sayılmaz. */
function tMin(k){let m=(S.log||[]).reduce((a,e)=>a+(e.d===k&&e.k==='t'?e.m:0),0);if(k===today()&&S.run)m+=window.runLiveMin?runLiveMin():0;return m}
/* o gün bitirilen konu sayısı (S.tdn, daily.js tarafından tutulur) */
function tNum(k){return ((S.tdn||{})[k]||[]).length}
/* Sıralama ve gizli hesap alanları (firestore.rules strictStats): gk/gm/gn bugünün sayaç dakikası ve konusu, sk/sn soru,
   priv gizli hesap, cs ders ilerlemesi, rec rekorlar, b ilk kayıttaki başlangıç. */
function sirAlan(data){const o=FR.own,gk=today();
  const r={priv:!!(FR.prof[me()]||{}).priv,gk,gm:Math.min(1440,Math.floor(tMin(gk))),gn:Math.min(300,tNum(gk)),sk:gk,sn:Math.min(2000,(data.qd||{})[gk]||0),at:stamp()};
  try{if(window.myCs)r.cs=window.myCs();if(typeof recCalc==='function')r.rec=recCalc()}catch(e){}
  if(!o||!o.b)r.b={x:o?+o.xp||0:0,m:o?+o.total||0:0,at:stamp()};return r}
function frPub(now){if(!S||!auth.currentUser||window.__siliniyor)return Promise.resolve();if(!FR.ownOk){clearTimeout(FR.pubW);FR.pubW=setTimeout(()=>frPub(now),1500);return Promise.resolve()}window.syncGarden?.().catch(e=>console.warn(e));window.StudoraPassport?.sync();const x=typeof xpSummary==='function'?xpSummary():{xp:0,level:1,achievements:[]};const data={...myStats(),track:S.track||'',xp:x.xp,level:x.level,earnedBadges:x.achievements.filter(a=>a.earned).map(a=>a.id)};Object.assign(data,sirAlan(data));const owner=me(),progressKey=JSON.stringify([owner,data.level,data.earnedBadges]);const rankKey=JSON.stringify([owner,data.d,data.td,data.tn,data.qd]);
  if(FR.progressKey!==progressKey||FR.rankKey!==rankKey)now=true;
  const _k=JSON.stringify({...data,at:0,b:0});const _w=180000-(Date.now()-(FR.pubT||0));if(FR.pubK===_k&&_w>0&&FR.progressKey===progressKey)return Promise.resolve();
  /* Sıralama değişince bekleme. Diğer profil güncellemelerini birleştir. */
  if(!now&&_w>0){clearTimeout(FR.pubW);FR.pubW=setTimeout(()=>frPub(),_w+500);return Promise.resolve()}
  clearTimeout(FR.pubW);FR.pubK=_k;FR.rankKey=rankKey;FR.pubT=Date.now();if(FR.noQd)delete data.qd;
  const ref=db.collection('stats').doc(owner);
  return ref.set(data,{mergeFields:Object.keys(data)}).catch(e=>{
    /* Sunucu, son kayıttan beri geçen süreden hızlı artan değeri kabul etmez (başka cihazda çevrimdışı çalışma gibi): sunucudaki değerle tekrar dene */
    const o=FR.own;if(!(e&&e.code==='permission-denied'&&o))throw e;
    Object.assign(data,{gm:o.gk===data.gk?+o.gm||0:0,xp:+o.xp||0,level:+o.level||1,total:+o.total||0});return ref.set(data,{mergeFields:Object.keys(data)})}).then(()=>{
    if(!auth.currentUser||me()!==owner)return;
    FR.progressKey=progressKey;
    if(typeof spProgress==='function')return spProgress(owner,data);
  }).catch(e=>{FR.pubK='';FR.rankKey='';console.warn('Stats yayınlanamadı',e.code||e.message)})}
const online=o=>{const s=FR.stats[o];return !!(s&&s.on&&Date.now()-ms(s.seen)<150000)};
function status(o){if(online(o))return'çevrimiçi';const t=ms((FR.stats[o]||{}).seen);if(!t)return'çevrimdışı';
  const d=new Date(t),hm=d.toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'});return'son görülme '+(d.toLocaleDateString('sv')===today()?hm:d.toLocaleDateString('tr',{day:'numeric',month:'short'}))}

/* Engeller arkadaşlıktan bağımsızdır. İlk eşitleme bitmeden boş Firestore önbelleğini
   "engel yok" sayma. Çevrimdışıyken yalnız bu hesabın son doğrulanan listesini kullan. */
const akisGorunur=u=>FR.blkReady&&!FR.blk[u]&&!FR.blkBy[u];
function engelleriDinle(){
  const user=me(),session=FR.un,ready=new Set(),stored=DEPO.al('engeller');
  const active=()=>session===FR.un&&user===me();
  const update=()=>{
    FR.blkReady=ready.size===2;
    if(FR.blkReady)DEPO.koy('engeller',{blk:Object.keys(FR.blk),blkBy:Object.keys(FR.blkBy)});
    dispatchEvent(new Event('blocks-changed'));
    if(FR.with)drawBar();
    frDraw();
  };
  const offline=()=>{
    if(!active()||FR.blkReady)return;
    if(stored)for(const k of ['blk','blkBy']){
      if(ready.has(k)||!Array.isArray(stored[k]))continue;
      for(const u of stored[k])FR[k][u]=true;
      ready.add(k);
    }
    FR.blkErr=ready.size<2;
    update();
  };
  const timer=setTimeout(offline,10000);
  session.push(()=>clearTimeout(timer));
  for(const [field,key,otherKey] of [['from','blk','to'],['to','blkBy','from']]){
    session.push(db.collection('blocks').where(field,'==',user).onSnapshot({includeMetadataChanges:true},q=>{
      if(!active())return;
      const map=Object.create(null);
      for(const doc of q.docs)map[doc.data()[otherKey]]=true;
      if(q.metadata.fromCache){
        // Bağlantı kesildiğinde eksik önbellek mevcut bir engeli kaldırmasın.
        Object.assign(FR[key],map);
        if(!navigator.onLine&&!FR.blkReady)return offline();
      }else{
        FR[key]=map;ready.add(key);
      }
      update();
    },offline));
  }
}
/* dinleyiciler */
function frStart(){
  frStop();frBind();
  try{if(localStorage.getItem('nm.'+me())!=='1')db.collection('names').doc(me()).set({ok:true}).then(()=>{try{localStorage.setItem('nm.'+me(),'1')}catch(e){}}).catch(()=>{})}catch(e){}frPub();loadOwnProfile();
  FR.tick=setInterval(()=>{if(!document.hidden)frDraw()},30000);
  const fail=e=>{FR.err=e&&e.code==='permission-denied'?'Firebase kuralları güncellenmeli.':'Arkadaş bilgileri alınamadı.';frDraw()};
  FR.ownOk=false;FR.own=null;
  FR.un.push(db.collection('stats').doc(me()).onSnapshot(s=>{FR.own=s.exists?s.data():null;FR.ownOk=true},()=>{FR.ownOk=true}));
  engelleriDinle();
  FR.un.push(db.collection('reads').doc(me()).onSnapshot(s=>{FR.reads=Object.assign({},FR.reads,s.exists?s.data():{});frDraw()},fail));
  let first=true;
  // Üyelik listesinde yanlışlıkla kurucu eksik olsa bile kurucu kendi grubunu görebilsin.
  const groupSnapshots={members:[],owner:[]};
  const mergeGroups=()=>{const all=new Map();[...groupSnapshots.members,...groupSnapshots.owner].forEach(d=>all.set(d.id,{id:d.id,...d.data()}));FR.groups=[...all.values()];
    // Grup üyeleri sohbeti görüntüleyen kişinin bireysel arkadaş listesinde olmasa da profil fotoğrafları yüklenir.
    FR.groups.forEach(g=>[...new Set([g.owner,...(g.members||[])])].forEach(u=>{
      if(!u||FR.prof[u]||FR.groupProfileLoading[u])return;
      FR.groupProfileLoading[u]=true;
      getC(db.collection('profiles').doc(u),'p.'+u).then(doc=>{
        if(doc.exists&&!FR.subs[u])FR.prof[u]=doc.data();
        if(FR.groupWith===g.id&&location.hash==='#sohbet')drawChat();
        frDraw();
      }).catch(()=>{}).finally(()=>{delete FR.groupProfileLoading[u]});
    }));
    FR.groups.forEach(subscribeGroup);if(FR.groupWith&&location.hash==='#sohbet'){applyGroupTheme();chatHead();drawChat()}Object.keys(FR.groupUn).forEach(id=>{if(!FR.groups.some(g=>g.id===id))dropGroup(id)});frDraw()};
  const groupFail=e=>{console.error('Grup listesi yüklenemedi',e);FR.err=e&&e.code==='permission-denied'?'Grup erişimi için güncel firestore.rules dosyasını yayımla.':'Gruplar yüklenemedi.';frDraw()};
  FR.un.push(db.collection('groups').where('members','array-contains',me()).onSnapshot(q=>{groupSnapshots.members=q.docs;mergeGroups()},groupFail));
  FR.un.push(db.collection('links').where('users','array-contains',me()).onSnapshot(q=>{
    const owner=me();if(!owner)return;
    const old=FR.links;FR.links=q.docs.map(d=>d.data()).filter(l=>{
      if(!Array.isArray(l.users)||l.users.length!==2||!l.users.includes(owner))return false;
      const id=other(l);return typeof id==='string'&&/^[a-z0-9_-]+$/.test(id)
    });FR.err='';FR.hazir=true;
    FR.links.forEach(l=>{const o=other(l);
      if(l.ok)subscribe(o);
      else{if(!FR.prof[o])db.collection('profiles').doc(o).get().then(s=>{if(s.exists){FR.prof[o]=s.data();frDraw()}}).catch(()=>{});
        if(!first&&l.from!==me()&&!old.find(x=>other(x)===o))toast(dec(o)+' arkadaşlık isteği gönderdi')}});
    Object.keys(FR.subs).forEach(o=>{if(!friends().includes(o))drop(o)});
    first=false;if(FR.with&&location.hash==='#sohbet')applyTheme();frDraw()},fail));
}
function subscribe(o){
  if(FR.subs[o])return;let first=true;
  /* Profil ve donanım dinleyicileri de drop ile kapatılır. */
  const watchStats=()=>db.collection('stats').doc(o).onSnapshot(s=>{if(s.exists){FR.stats[o]=s.data();frDraw()}},()=>{});
  const watch=(collection,cache)=>db.collection(collection).doc(o).onSnapshot(s=>{
    cache[o]=s.exists?s.data():{};
    scheduleProfileRefresh()
  },()=>{});
  FR.subs[o]=[watchStats(),watch('profiles',FR.prof),watch('spEq',SPX.eqAll)];
  msgSira(o,()=>FR.subs[o].push(
    link(o).collection('msgs').orderBy('t','desc').limit(LIVE).onSnapshot(q=>{msgGeldi(o);
      const old=FR.msgs[o]||[],m=q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})).reverse();FR.msgs[o]=mergeOld(FR.msgs,o,m,q.size);delete FR.merr[o];
      const last=m[m.length-1];if(!first&&last&&last.from!==me()&&!isSys(last)&&FR.with!==o&&!muted(o)&&ms(last.t)>ms((old[old.length-1]||{}).t))msgAlert(o,last);
      first=false;if(FR.with===o)drawChat();frDraw()},e=>{
      /* Hata artık sessiz kalmıyor: sohbet ekranında gösterilir ve birkaç saniye sonra dinleyici yeniden kurulur. */
      msgGeldi(o);FR.merr[o]=(e&&e.code)||'baglanti';console.error('Mesaj dinleyicisi hatası ('+o+'):',e);
      if(FR.with===o)drawChat();
      setTimeout(()=>{if(FR.merr[o]&&friends().includes(o)&&FR.subs[o]){drop(o);subscribe(o)}},FR.merr[o]==='permission-denied'?15000:4000)})));
}
/* Mesajlar açılışta ekrandaki sayfayı bekletmesin: arkadaşlar tek tek, biri gelince öteki, biraz sonra dinlenir. Mesajlar ya da sohbet açılınca hepsi hemen. */
const msgBek=new Map();let msgT=0,msgSimdi='';
const msgAc=o=>{const f=msgBek.get(o);if(f){msgBek.delete(o);if(FR.subs[o])f()}},msgAcik=()=>location.hash==='#mesajlar'||location.hash==='#sohbet';
function msgSonraki(ara){clearTimeout(msgT);if(msgBek.size)msgT=setTimeout(()=>{if(ondeN)return msgSonraki(250);msgSimdi=msgBek.keys().next().value;msgAc(msgSimdi);msgSonraki(2500)},ara)}
function msgGeldi(o){if(o===msgSimdi){msgSimdi='';msgSonraki(60)}}
function msgSira(o,f){msgBek.set(o,f);if(msgAcik())msgAc(o);else if(!msgSimdi)msgSonraki(1600)}
addEventListener('hashchange',()=>{if(msgAcik()){for(const o of [...msgBek.keys()])msgAc(o);if(FR.kirli)frDraw()}});
function drop(o){msgBek.delete(o);(FR.subs[o]||[]).forEach(u=>u());delete FR.subs[o];delete FR.msgs[o];if(FR.more)delete FR.more[o];delete FR.merr[o];delete FR.stats[o]}
function dropGroup(id){if(FR.groupUn[id])FR.groupUn[id]();delete FR.groupUn[id];delete FR.groupMsgs[id];if(FR.more)delete FR.more[id]}
function subscribeGroup(g){if(FR.groupUn[g.id])return;let gfirst=true;FR.groupUn[g.id]=db.collection('groups').doc(g.id).collection('msgs').orderBy('t','desc').limit(LIVE).onSnapshot(q=>{const old=FR.groupMsgs[g.id]||[];FR.groupMsgs[g.id]=mergeOld(FR.groupMsgs,g.id,q.docs.map(d=>({id:d.id,...d.data({serverTimestamps:'estimate'})})).reverse(),q.size);const lm=FR.groupMsgs[g.id].slice(-1)[0];if(!gfirst&&lm&&lm.from!==me()&&!isSys(lm)&&FR.groupWith!==g.id&&!muted('g:'+g.id)&&ms(lm.t)>ms((old.slice(-1)[0]||{}).t)){const b=mprev(lm);window.ODAK||toast((g.name||'Grup')+' · '+nameOf(lm.from)+': '+b.slice(0,28));try{if(!window.ODAK&&document.hidden&&window.Notification&&Notification.permission==='granted')new Notification(g.name||'Grup',{body:nameOf(lm.from)+': '+b.slice(0,80),icon:'logo.png',tag:'studora-g-'+g.id})}catch(e){}}gfirst=false;if(FR.groupWith===g.id&&location.hash==='#sohbet')drawChat();frDraw()},e=>{console.error('Grup mesajları yüklenemedi',e);if(FR.groupWith===g.id)$('#chat').replaceChildren(h('div',{class:'empty',text:'Grup mesajları yüklenemedi. Firestore kurallarını kontrol et.'}))})}
function frStop(){StudoraNames.close();FR.un.forEach(u=>u());Object.keys(FR.subs).forEach(drop);clearInterval(FR.beat);clearInterval(FR.tick);
  Object.keys(FR.groupUn).forEach(dropGroup);Object.assign(FR,{un:[],blk:Object.create(null),blkBy:Object.create(null),blkReady:false,blkErr:false,hazir:false,links:[],stats:{},prof:{},msgs:{},merr:{},reads:null,with:null,groups:[],groupMsgs:{},more:{},groupUn:{},groupProfileLoading:{},groupWith:null});badge(0)}
const frBye=()=>T(frPub(true),3000).catch(()=>{});

/* okunmamış */
const unread=o=>FR.reads===null?0:(FR.msgs[o]||[]).filter(m=>m.from!==me()&&!isSys(m)&&ms(m.t)>(FR.reads[o]||0)).length;
/* grup okunmamışları: reads belgesinde 'g:<id>' anahtarı; ilk görüldüğünde mevcut mesajlar okunmuş sayılır */
const unreadG=id=>FR.reads===null?0:(FR.groupMsgs[id]||[]).filter(m=>m.from!==me()&&!isSys(m)&&ms(m.t)>(FR.reads['g:'+id]||0)).length;
function markReadG(id){const m=FR.groupMsgs[id];if(document.hidden||FR.reads===null||!m||!unreadG(id))return;
  FR.reads['g:'+id]=Math.max(...m.map(x=>ms(x.t)));db.collection('reads').doc(me()).set(FR.reads).catch(()=>{})}
function baseG(){if(FR.reads===null)return;let ch=false;FR.groups.forEach(g=>{const k='g:'+g.id,m=FR.groupMsgs[g.id];if(m&&FR.reads[k]==null){FR.reads[k]=m.length?Math.max(...m.map(x=>ms(x.t))):1;ch=true}});
  if(ch)db.collection('reads').doc(me()).set(FR.reads).catch(()=>{})}
function badge(n){const b=$('#mbadge');b.textContent=n>99?'99+':n;b.hidden=!n;document.title=(n&&!window.ODAK?'('+n+') ':'')+'Studora';
  try{n?navigator.setAppBadge&&navigator.setAppBadge(n):navigator.clearAppBadge&&navigator.clearAppBadge()}catch(e){}}
function markRead(o){if(document.hidden||FR.reads===null||!unread(o))return;
  FR.reads[o]=Math.max(...FR.msgs[o].map(m=>ms(m.t)));db.collection('reads').doc(me()).set(FR.reads).catch(()=>{})}

/* arkadaş işlemleri */
async function frAdd(ad){   /* istek gerçekten gönderildiyse true döner (arkadas.js) */
  const n=norm(String(ad||'').trim().replace(/^@/,'')),hayir=t=>{toast(t);return false};
  if(!valid(n))return hayir('Geçerli bir kullanıcı adı yaz');
  const owner=me();
  try{
    const key=enc(n),o=await StudoraNames.resolve(key);
    if(owner!==me())return false;
    if(o===owner)return hayir('Kendini ekleyemezsin');
    const l=FR.links.find(x=>other(x)===o);
    if(l)return hayir(l.ok?'Zaten arkadaşsınız':l.from===owner?'İstek zaten gönderildi':'Bu kişi sana istek göndermiş, kabul et');
    const s=await T(db.collection('names').doc(o).get({source:'server'}));
    if(!s.exists)return hayir('Kullanıcı bulunamadı');
    if(owner!==me())return false;
    await T(blockRef(o).delete()).catch(()=>{});
    if(owner!==me())return false;
    await T(link(o).set({users:[owner,o].sort(),from:owner,ok:false}));toast('İstek gönderildi');return true;
  }catch(e){return hayir('İstek gönderilemedi')}}
/* gönderilen isteği geri çek (karşı taraf bu arada kabul ettiyse arkadaşlığı silmez) */
async function frCancel(u){
  const l=FR.links.find(x=>other(x)===u);
  if(l&&l.ok){toast('İsteğin zaten kabul edilmiş');return false}
  try{await T(link(u).delete());toast('İstek geri çekildi');return true}
  catch(e){toast('İstek geri çekilemedi');return false}}
const openChat=o=>{FR.with=o;go('sohbet')};
function frDraw(){
  if(!S||!auth.currentUser)return;
  if(FR.with&&location.hash==='#sohbet'){markRead(FR.with);chatHead()}else if(FR.groupWith&&location.hash==='#sohbet')markReadG(FR.groupWith);baseG();
  const fs=friends(),total=fs.reduce((a,o)=>a+(muted(o)?0:unread(o)),0)+FR.groups.reduce((a,g)=>a+(muted('g:'+g.id)?0:unreadG(g.id)),0),inc=FR.links.filter(l=>!l.ok&&l.from!==me());
  badge(total);$('#fr-sub').textContent=inc.length?inc.length+' yeni arkadaşlık isteği':fs.length?fs.length+' arkadaş':'Arkadaş ekle';
  if(typeof dailyDraw==='function')dailyDraw(fs);
  try{window.arkCiz?.()}catch(e){console.warn('Arkadaşlar çizilemedi',e)}   /* Arkadaşlar sayfası: arkadas.js */
  /* gizli mesaj listesi her güncellemede yeniden çizilmez; sayfa açılınca çizilir */
  if(curP&&!msgAcik()&&curP!=='mesajlar'){FR.kirli=1;return}
  FR.kirli=0;drawList(fs);
}
const MS_FL='<svg viewBox="0 0 24 26" width="11" height="13" aria-hidden="true"><defs><linearGradient id="msbf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs><path fill="url(#msbf)" stroke="#93c5fd" stroke-width="1.3" d="M12 1C13 7 4 9 3 15a9 9 0 1 0 18-1c-.4-3-1.8-5-3.5-6.5 0 2-.5 3.5-1.8 4.5C17 7 15 3 12 1Z"/><path fill="#7dd3fc" d="M11 10c0 4-5 5-4 10a5.2 5.2 0 0 0 10-1c.4-2-1-4-1.5-4.5-.3 1.3-1 2-1.8 2.4.4-3-1-5.6-2.7-6.9Z"/></svg>';
function msStreak(n){const e=h('span',{class:'ms-stk'},[h('i'),String(n)]);e.firstChild.innerHTML=MS_FL;return e}
function msFilters(fs,gs){let bar=$('#ms-f');const L=$('#ms-list');if(!L)return;
  if(!bar){bar=h('div',{id:'ms-f',class:'ms-f',role:'tablist'});L.before(bar)}
  const un=fs.filter(o=>unread(o)>0).length+gs.filter(g=>unreadG(g.id)>0&&!muted('g:'+g.id)).length,cur=FR.mf||'all';
  bar.replaceChildren(...[['all','Tümü'],['un','Okunmamış'+(un?' · '+un:'')],['grp','Gruplar']].map(([k,t])=>h('button',{type:'button',role:'tab','aria-selected':String(cur===k),class:cur===k?'on':'',text:t,onclick:()=>{if(cur===k)return;
    const order=['all','un','grp'];
    FR.mf=k;drawList(friends());studoraMotion.reveal(L,order.indexOf(k)-order.indexOf(cur))}})))}
function drawList(fs){
  const L=$('#ms-list');L.replaceChildren();
  const q=(FR.q||'').trim().toLocaleLowerCase('tr'),has=t=>String(t||'').toLocaleLowerCase('tr').includes(q);
  const found=ms=>[...(ms||[])].reverse().find(x=>x.text&&has(x.text));
  fs=fs.filter(o=>!q||has(nameOf(o))||has('@'+dec(o))||found(FR.msgs[o]));
  const gs=FR.groups.filter(g=>!q||has(g.name)||found(FR.groupMsgs[g.id]));
  if(!fs.length&&!gs.length)L.append(h('div',{class:'grp'},[h('div',{class:'empty',text:FR.err||(q?'Sonuç bulunamadı.':'Henüz sohbet yok. Arkadaş ekleyebilir veya grup oluşturabilirsin.')}),h('button',{class:'row',style:'justify-content:center;color:var(--blue)',text:'Arkadaş ekle',onclick:()=>go('arkadas')})]));
  if(!fs.length&&!gs.length)return;
  const directRow=o=>{const last=(FR.msgs[o]||[]).slice(-1)[0],n=unread(o);return h('button',{class:'row','data-ck':o,onclick:()=>openChat(o)},[avatar(o,46,true),h('span',{class:'n'},[h('b',{},[pinned(o)?roomIcon('pin'):'',nameOf(o),muted(o)?roomIcon('mute'):'',...(()=>{const k=typeof streakFor==='function'?streakFor(o):0;return k?[msStreak(k)]:[]})()]),h('small',{class:'one',text:(q&&found(FR.msgs[o]))?''+found(FR.msgs[o]).text:last?(last.from===me()?'Sen: ':'')+mprev(last):'Mesajlaşmaya başla'})]),h('span',{class:'mend'},[h('small',{text:last?when(ms(last.t),true):''}),...(n?[h('i',{class:'cnt',text:String(n)})]:[])])])};
  const groupRow=g=>{const m=(FR.groupMsgs[g.id]||[]).slice(-1)[0],count=(g.members||[]).length;return h('button',{class:'row','data-ck':'g:'+g.id,onclick:()=>openGroup(g.id)},[h('span',{class:'av',style:'width:46px;height:46px;border-radius:15px;background-image:url("themes/ka'+(Number(g.theme)||1)+'.jpg");background-size:cover',art:'👥'}),h('span',{class:'n'},[h('b',{},[pinned('g:'+g.id)?roomIcon('pin'):'',g.name||'Grup',muted('g:'+g.id)?roomIcon('mute'):'']),h('small',{class:'one',text:(q&&found(FR.groupMsgs[g.id]))?''+found(FR.groupMsgs[g.id]).text:count+' üye · '+(m?(isSys(m)?mprev(m):nameOf(m.from)+': '+mprev(m)):'Henüz mesaj yok')})]),h('span',{class:'mend'},[h('small',{text:m?when(ms(m.t),true):''}),...(unreadG(g.id)&&!muted('g:'+g.id)?[h('i',{class:'cnt',text:String(unreadG(g.id))})]:[])])])};
  const entry=(key,messages,render)=>({
    pin:pinned(key), time:ms(messages?.[messages.length-1]?.t), render
  });
  /* süzgeç: Tümü / Okunmamış / Gruplar */
  const mf=FR.mf||'all';
  const chats=[
    ...(mf==='grp'?[]:fs.filter(o=>mf!=='un'||unread(o)>0).map(o=>entry(o,FR.msgs[o],()=>directRow(o)))),
    ...gs.filter(g=>mf!=='un'||(unreadG(g.id)>0&&!muted('g:'+g.id))).map(g=>entry('g:'+g.id,FR.groupMsgs[g.id],()=>groupRow(g)))
  ];
  msFilters(fs,gs);
  if(!chats.length){L.append(h('div',{class:'grp'},h('div',{class:'empty',text:mf==='un'?'Okunmamış mesaj yok.':'Henüz grup yok.'})));return}
  chats.sort((a,b)=>b.pin-a.pin||b.time-a.time);
  L.append(h('div',{class:'grp'},chats.map(chat=>chat.render())));
}
function openGroup(id){if(!FR.groups.some(g=>g.id===id))return;FR.groupWith=id;FR.with=null;go('sohbet')}
function groupThemeUrl(id){return 'themes/ka'+Math.min(17,Math.max(1,Number(id)||1))+'.jpg'}
function applyGroupTheme(){const g=FR.groups.find(x=>x.id===FR.groupWith),p=$('#p-sohbet');if(!g||!p)return;p.classList.add('group-chat');p.style.backgroundColor='#101014';p.style.backgroundImage='linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.38)),url("'+groupThemeUrl(g.theme)+'")';p.style.backgroundPosition='center';p.style.backgroundSize='cover';p.style.backgroundRepeat='no-repeat';p.style.setProperty('--mine','rgba(24,52,92,.94)')}
function createGroupSheet(){if(!friends().length)return toast('Grup oluşturmak için önce arkadaş eklemelisin.');openSheet(close=>{const name=h('input',{class:'fin',placeholder:'Grup adı',maxlength:'40'}),checks=friends().map(o=>{const cb=h('input',{type:'checkbox',value:o});return h('label',{class:'row',style:'gap:10px'},[cb,avatar(o,34),h('span',{class:'n',text:nameOf(o)})])}),wrap=h('div',{class:'grp',style:'max-height:42vh;overflow:auto'},checks),theme=h('div',{class:'themes'},Array.from({length:17},(_,i)=>h('button',{type:'button',class:i===0?'sel':'',onclick:e=>{theme.querySelectorAll('button').forEach(b=>b.classList.remove('sel'));e.currentTarget.classList.add('sel');theme.dataset.theme=String(i+1)}},[h('img',{class:'theme-preview',src:groupThemeUrl(i+1),alt:'Tema '+(i+1)}),h('span',{class:'theme-caption',text:'Tema '+(i+1)})])));theme.dataset.theme='1';return [h('div',{class:'gl',text:'Yeni grup oluştur'}),name,h('div',{class:'gl',text:'Arkadaşlarını seç'}),wrap,h('div',{class:'gl',text:'Grup arka planı'}),theme,h('button',{class:'btn mt',text:'Grubu oluştur',onclick:async()=>{const members=[me(),...checks.filter(c=>c.querySelector('input').checked).map(c=>c.querySelector('input').value)],n=name.value.trim();if(n.length<2)return toast('Grup adı en az 2 karakter olmalı');if(members.length<2)return toast('En az bir arkadaş seçmelisin');if(members.length>30)return toast('Bir grupta en fazla 30 üye olabilir');const uniq=[...new Set(members)].filter(x=>x!==me());let ref;try{ref=await T(db.collection('groups').add({name:n,owner:me(),members:[me(),uniq[0]].sort(),theme:Number(theme.dataset.theme)||1,createdAt:stamp()}))}catch(e){return toast('Grup oluşturulamadı: '+(e.code||e.message))}
          /* kurallar gereği üyeler tek tek eklenir */
          let cur=[me(),uniq[0]].sort(),failed=0;for(const u of uniq.slice(1)){try{cur=[...cur,u];await ref.update({members:cur})}catch(e){cur=cur.filter(x=>x!==u);failed++}}
          await sysSend(ref.collection('msgs'),nameOf(me())+' grubu oluşturdu');if(cur.length>1)await sysSend(ref.collection('msgs'),cur.filter(x=>x!==me()).map(nameOf).join(', ')+' gruba eklendi');close();toast(failed?'Grup oluşturuldu, '+failed+' kişi eklenemedi':'Grup oluşturuldu')}})]})}
function groupThemeSheet(g){openSheet(close=>[h('div',{class:'gl',text:'Grup arka planını seç'}),h('div',{class:'themes'},Array.from({length:17},(_,i)=>h('button',{type:'button',class:Number(g.theme)===i+1?'sel':'',onclick:async()=>{try{await db.collection('groups').doc(g.id).update({theme:i+1});g.theme=i+1;sysSend(grpMsgs(g.id),nameOf(me())+' grup arka planını değiştirdi');close();applyGroupTheme();chatHead()}catch(e){toast('Tema değiştirilemedi')}}},[h('img',{class:'theme-preview',src:groupThemeUrl(i+1),alt:'Tema '+(i+1)}),h('span',{class:'theme-caption',text:'Tema '+(i+1)})])))])}
async function deleteGroup(g){const ref=db.collection('groups').doc(g.id),snap=await ref.collection('msgs').get();for(let i=0;i<snap.docs.length;i+=450){const batch=db.batch();snap.docs.slice(i,i+450).forEach(d=>batch.delete(d.ref));await batch.commit()}await ref.delete()}
function groupMembersSheet(g){
  const available=friends().filter(o=>!(g.members||[]).includes(o));
  openSheet(close=>{
    const list=h('div',{class:'grp',style:'max-height:34vh;overflow:auto'});
    const draw=()=>{
      const members=[...new Set([g.owner,...(g.members||[])])];
      const rows=members.map(o=>{
        const parts=[avatar(o,34),h('span',{class:'n',text:nameOf(o)+(o===g.owner?' · Kurucu':'')})];
        if(o!==g.owner)parts.push(h('button',{class:'qc',style:'color:var(--red)',text:'Çıkar',onclick:()=>ask(nameOf(o)+' gruptan çıkarılsın mı?','Çıkar',async()=>{
          try{const next=[...new Set([g.owner,...(g.members||[]).filter(x=>x!==o)])];await db.collection('groups').doc(g.id).update({members:next});g.members=next;sysSend(grpMsgs(g.id),nameOf(o)+' gruptan çıkarıldı');draw();toast('Üye çıkarıldı')}
          catch(e){toast('Üye çıkarılamadı: '+(e.code||e.message))}
        })}));
        return h('div',{class:'row'},parts);
      });
      list.replaceChildren(...rows);
    };
    const choices=h('div',{class:'grp',style:'max-height:30vh;overflow:auto'});
    const checks=available.map(o=>{const cb=h('input',{type:'checkbox',value:o});return h('label',{class:'row',style:'gap:10px'},[cb,avatar(o,32),h('span',{class:'n',text:nameOf(o)})])});
    choices.replaceChildren(...(checks.length?checks:[h('div',{class:'empty',text:'Eklenecek uygun arkadaş bulunamadı.'})]));
    draw();
    return [h('div',{class:'gl',text:'Mevcut üyeler'}),list,h('div',{class:'gl',text:'Arkadaş ekle'}),choices,
      h('button',{class:'btn mt',text:'Seçilenleri ekle',onclick:async()=>{
        const add=checks.filter(c=>c.querySelector('input').checked).map(c=>c.querySelector('input').value);
        if(!add.length)return toast('Önce eklenecek kişileri seç');
        if(new Set([g.owner,...(g.members||[]),...add]).size>30)return toast('Bir grupta en fazla 30 üye olabilir');
        /* kurallar gereği üyeler tek tek eklenir */
        let cur=[...new Set([g.owner,...(g.members||[])])],failed=0,ok=[];
        for(const u of add){try{const next=[...cur,u];await db.collection('groups').doc(g.id).update({members:next});cur=next;g.members=next;ok.push(nameOf(u))}catch(e){failed++}}
        if(ok.length)sysSend(grpMsgs(g.id),ok.join(', ')+' gruba eklendi');
        close();chatHead();toast(failed?(add.length-failed)+' üye eklendi, '+failed+' kişi eklenemedi':'Üyeler eklendi')
      }}),h('button',{class:'ab b mt',text:'Kapat',onclick:close})];
  });
}
function groupMenu(){const g=FR.groups.find(x=>x.id===FR.groupWith);if(!g)return;openSheet(close=>[h('div',{class:'ag'},[h('div',{class:'at',text:(g.name||'Grup')+' · '+(g.members||[]).length+' üye'}),h('button',{class:'ab',text:'Sohbette ara',onclick:()=>{close();setTimeout(chatSearch,250)}}),h('button',{class:'ab',art:'📊 Anket oluştur',onclick:()=>{close();setTimeout(pollSheet,250)}}),h('button',{class:'ab',text:muted('g:'+g.id)?'Bildirimleri aç':'Sessize al',onclick:()=>{close();const mm=muted('g:'+g.id);cset('mute','g:'+g.id,mm?'':'1');frDraw();toast(mm?'Bildirimler açıldı':'Grup sessize alındı')}}),...(g.owner===me()?[h('button',{class:'ab',text:'Üyeleri yönet',onclick:()=>{close();setTimeout(()=>groupMembersSheet(g),180)}}),h('button',{class:'ab',text:'Grup arka planını değiştir',onclick:()=>{close();setTimeout(()=>groupThemeSheet(g),180)}}),h('button',{class:'ab red',text:'Grubu sil',onclick:()=>{close();ask('Bu grup ve mesajları silinsin mi?','Sil',async()=>{try{await deleteGroup(g);FR.groupWith=null;go('mesajlar');toast('Grup silindi')}catch(e){toast('Grup silinemedi')}})}})]:[h('button',{class:'ab',text:'Grup arka planını değiştir',onclick:()=>{close();setTimeout(()=>groupThemeSheet(g),180)}}),h('button',{class:'ab red',text:'Gruptan ayrıl',onclick:()=>{close();ask('Bu gruptan ayrılmak istiyor musun?','Ayrıl',async()=>{try{await sysSend(grpMsgs(g.id),nameOf(me())+' gruptan ayrıldı');await db.collection('groups').doc(g.id).update({members:(g.members||[]).filter(x=>x!==me())});FR.groupWith=null;go('mesajlar');toast('Gruptan ayrıldın')}catch(e){toast('Ayrılınamadı')}})}})])]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))],'act')}

const when=(t,short)=>{const d=new Date(t),hm=d.toLocaleTimeString('tr',{hour:'2-digit',minute:'2-digit'}),same=d.toLocaleDateString('sv')===today();
  return same?hm:d.toLocaleDateString('tr',{day:'numeric',month:'short'})+(short?'':' '+hm)};


/* görsel görüntüleyici: fotoğrafa dokununca tam ekran açılır; dokun, ✕ veya Esc ile kapanır */
const safeImg=p=>typeof p==='string'&&(/^data:image\/(jpeg|png|webp);base64,/.test(p)||/^https:\/\/media\.giphy\.com\/media\/[A-Za-z0-9_-]+\/200\.gif(\?ct=s)?$/.test(p))?p:'';
function viewImage(src){const u=safeImg(src);if(!u)return;
  const ov=h('div',{style:'position:fixed;inset:0;z-index:99999;background:rgba(0,0,0,.94);display:flex;align-items:center;justify-content:center;padding:env(safe-area-inset-top,0) 0 env(safe-area-inset-bottom,0);touch-action:pinch-zoom'},[
    h('img',{src:u,alt:'Fotoğraf',style:'max-width:100vw;max-height:100vh;max-height:100dvh;object-fit:contain;border-radius:0;margin:0'}),
    h('button',{'aria-label':'Kapat',text:'✕',style:'position:absolute;top:calc(env(safe-area-inset-top,0px) + 12px);right:14px;width:40px;height:40px;border:0;border-radius:20px;background:#ffffff26;color:#fff;font-size:20px;cursor:pointer'})]);
  const close=()=>{ov.remove();document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape')close()};
  ov.addEventListener('click',close);document.addEventListener('keydown',key);document.body.append(ov)}

/* profil fotoğrafı büyütücü: dokun, ✕ veya Esc ile kapanır; act verilirse alta "Fotoğrafı değiştir" düğmesi gelir */
function viewAvatar(src,name,act){if(!safePhoto(src))return;
  const close=()=>{ov.classList.remove('in');setTimeout(()=>ov.remove(),180);document.removeEventListener('keydown',key)},key=e=>{if(e.key==='Escape')close()};
  const ov=h('div',{class:'avov',role:'dialog','aria-label':name||'Profil fotoğrafı'},[
    h('img',{src,alt:name||'',decoding:'async'}),
    ...(name?[h('b',{text:name})]:[]),
    ...(act?[h('button',{type:'button',class:'avch',text:'Fotoğrafı değiştir',onclick:e=>{e.stopPropagation();close();act()}})]:[]),
    h('button',{type:'button','aria-label':'Kapat',class:'avx',text:'✕',onclick:e=>{e.stopPropagation();close()}})]);
  ov.addEventListener('click',close);document.addEventListener('keydown',key);document.body.append(ov);requestAnimationFrame(()=>ov.classList.add('in'))}

/* sohbet */
function streakChip(n,compact=false){
  const flame=h('i',{'aria-hidden':'true'});
  flame.innerHTML='<svg viewBox="0 0 24 26" width="18" height="20"><path fill="#ff754a" stroke="#ffbb61" stroke-width="1.15" d="M12 1C13 7 4 9 3 15a9 9 0 1 0 18-1c-.4-3-1.8-5-3.5-6.5 0 2-.5 3.5-1.8 4.5C17 7 15 3 12 1Z"/><path fill="#ffdf70" d="M11 10c0 4-5 5-4 10a5.2 5.2 0 0 0 10-1c.4-2-1-4-1.5-4.5-.3 1.3-1 2-1.8 2.4.4-3-1-5.6-2.7-6.9Z"/><path fill="#fff7cc" d="M12 18q-4.6 5 0 5.8 4.1-.9 0-5.8Z"/></svg>';
  return h('span',{class:'chat-streak'+(compact?' compact':'')+(n?'':' idle'),title:'İkinizin de mesajlaştığı art arda günler'},[flame,n?n+(compact?' gün':' günlük sohbet serisi'):'Sohbet serisini başlat']);
}
function chatHead(){const t=$('#chat-t'),head=(pic,title,sub,f)=>t.replaceChildren(h('button',{class:'chd',type:'button',onclick:f},[pic,h('span',{class:'n'},[h('b',{class:'one',text:title}),h('small',{class:'one',text:sub})])]));
  if(FR.groupWith){const g=FR.groups.find(x=>x.id===FR.groupWith);if(g)head(groupPic(g,36),g.name||'Grup',(g.members||[]).length+' üye',groupMenu);return}
  const o=FR.with;if(!o)return;const n=streakFor(o);head(avatar(o,36,false),nameOf(o),'@'+dec(o),()=>profileSheet(o));if(n)t.firstChild.append(streakChip(n,true))}
const groupPic=(g,n)=>h('span',{class:'av',style:'width:'+n+'px;height:'+n+'px;font-size:'+Math.round(n*.4)+'px;background-image:url("'+groupThemeUrl(g.theme)+'");background-size:cover',art:'👥'});
function drawChat(){const box=$('#chat'),isGroup=!!FR.groupWith,m=isGroup?(FR.groupMsgs[FR.groupWith]||[]):(FR.msgs[FR.with]||[]);box.replaceChildren(...(m.length?m.map(x=>{const c=h('div',{class:'msg'+(x.from===me()?' my':''),'data-u':x.from});if(isGroup&&x.from!==me())c.append(h('div',{class:'sender-profile',style:'display:flex;align-items:center;gap:7px;margin:0 0 5px;cursor:pointer;width:max-content;max-width:100%;',title:'Profili görüntüle',onclick:()=>profileSheet(x.from)},[avatar(x.from,27,false),h('b',{class:'sender',style:'font-size:12px;font-weight:700',text:nameOf(x.from)})]));if(x.image)c.append(h('img',{src:safeImg(x.image),alt:'Gönderilen fotoğraf',loading:'lazy',style:'cursor:zoom-in',onclick:()=>viewImage(x.image)}));if(x.text)c.append(h('span',{text:x.text}));c.append(h('small',{text:when(ms(x.t))}));return c}):[h('div',{class:'empty',text:'Henüz mesaj yok. İlk mesajı sen yaz.'})]));if(!isGroup){const streak=streakFor(FR.with);box.prepend(h('div',{class:'streak-wrap'},streakChip(streak)))}$('#p-sohbet').scrollTop=$('#p-sohbet').scrollHeight}
async function chatSend(){const i=$('#chat-in'),text=i.value.trim().slice(0,500);if(!text)return;i.value='';try{if(FR.groupWith)await T(db.collection('groups').doc(FR.groupWith).collection('msgs').add({from:me(),text,t:stamp(),exp:EXP()}));else if(FR.with)await T(link(FR.with).collection('msgs').add({from:me(),text,t:stamp(),exp:EXP()}));else i.value=text}catch(e){i.value=text;toast('Mesaj gönderilemedi ('+(e.code||e.message)+')')}}
function frRoute(){if(!S)return;const p=location.hash.slice(1);if(p==='sohbet'){if(!FR.with&&!FR.groupWith)return go('mesajlar');if(FR.groupWith){applyGroupTheme();chatHead();drawChat()}else{$('#p-sohbet').classList.remove('group-chat');$('#p-sohbet').style.backgroundImage='';applyTheme();drawBar();chatHead();drawChat()}frDraw()}else{FR.with=null;FR.groupWith=null;$('#p-sohbet').classList.remove('group-chat');$('#p-sohbet').style.backgroundImage='';if(p==='arkadas'||p==='mesajlar')frDraw()}}

function frBind(){if(FR.bound)return;FR.bound=true;
  if(!$('#ms-q')){const i=h('input',{class:'fin',id:'ms-q',type:'search',placeholder:'Sohbet veya mesaj ara…',style:'width:100%;box-sizing:border-box;margin-bottom:8px'});i.oninput=()=>{FR.q=i.value;drawList(friends())};const group=$('#group-create');
    group.className='ms-new-group';group.type='button';group.title='Yeni grup oluştur';group.setAttribute('aria-label',group.title);
    group.innerHTML='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round" stroke-linecap="round"><path d="M4 20l4.3-1L20 7.3a2.35 2.35 0 0 0-3.3-3.3L5 15.7 4 20Z M14.7 6l3.3 3.3"/></svg>';
    i.style.marginBottom='0';i.setAttribute('aria-label','Sohbet veya mesaj ara');
    $('#ms-list').before(h('div',{class:'ms-search-row'},[i,group]));
    if(window.Notification&&Notification.permission==='default'){const b=h('button',{class:'qc',art:'🔔 Bildirimleri aç',style:'margin-bottom:8px'});b.onclick=()=>Notification.requestPermission().then(p=>{if(p==='granted')b.remove();toast(p==='granted'?'Bildirimler açıldı':'Bildirim izni verilmedi')});$('#ms-list').before(b)}}
  $('#chat-menu').onclick=()=>FR.groupWith?groupMenu():chatMenu();$('#group-create').onclick=createGroupSheet;$('#chat-go').onclick=chatSend;$('#chat-in').onkeydown=e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing){e.preventDefault();chatSend()}};   /* Shift+Enter: yeni satır */
  StudoraNames.bind();
  addEventListener('hashchange',frRoute);
  document.addEventListener('visibilitychange',()=>{if(S&&!document.hidden)frDraw()});
  addEventListener('pagehide',()=>{frPub(true)})}
function frInit(){fillCountries();$('#su-av').onclick=()=>$('#su-file').click();$('#su-file').onchange=e=>pickPhoto(e.target,d=>{FR.newPhoto=d;preview('#su-av',d)})}
