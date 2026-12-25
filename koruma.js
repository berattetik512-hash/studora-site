/* Studora: güvenlik yardımcıları (firestore.rules ile birlikte çalışır).
   - Hız sınırı: mesaj, arkadaşlık isteği, grup, kart seti ve hata kaydı rl/{ben} kaydıyla aynı toplu yazıda gider.
   - Şikâyet: gönderi, yorum ve hesap bildirme; resmî hesapta şikâyet listesi ve kaldırma.
   - Hesabı sil: Ayarlar'da, şifreyle onaylanır; yarıda kalırsa bir sonraki girişte tamamlanır. */
(()=>{
const SURE={msg:60,fr:3600,oda:3600,grp:3600,set:3600,rep:3600,err:3600};
const ad=()=>{try{return (auth&&auth.currentUser&&auth.currentUser.email||'').split('@')[0]}catch(e){return ''}};
const msOf=t=>t&&t.toMillis?t.toMillis():+t||0;
let RL=null,RLu='',RLun=null,RLp=null;
function rlHazir(){const u=ad();if(!u)return Promise.resolve();if(RLu===u&&RLp)return RLp;
  RLu=u;RL=null;if(RLun)RLun();const ref=db.collection('rl').doc(u);
  RLun=ref.onSnapshot(s=>{RL=s.exists?s.data({serverTimestamps:'estimate'}):{}},()=>{});
  return RLp=ref.get().then(s=>{if(RL===null)RL=s.exists?s.data({serverTimestamps:'estimate'}):{}}).catch(()=>{RL=RL||{}})}
/* f kovası için hız kaydı + asıl yazı tek toplu yazıda. Pencerenin bitip bitmediği tahmin edilir; tutmazsa öteki yol denenir. */
async function rlYaz(f,id,uygula){await rlHazir();const u=ad(),o=(RL||{})[f],yeni=!o||!o.t||Date.now()-msOf(o.t)>SURE[f]*1000+1500;
  const dene=y=>{const b=db.batch();b.set(db.collection('rl').doc(u),{[f]:y?{t:firebase.firestore.FieldValue.serverTimestamp(),n:1,i:id}:{n:firebase.firestore.FieldValue.increment(1),i:id}},{merge:true});uygula(b);return b.commit()};
  let y=yeni;try{await dene(y)}catch(e){if(e&&e.code==='permission-denied'&&o){y=!y;await dene(y)}else throw e}
  /* sunucunun yanıtı gelmeden art arda yazılar doğru tahmin edilsin */
  RL=RL||{};RL[f]=y?{t:Date.now(),n:1,i:id}:{...o,n:(+(o&&o.n)||0)+1,i:id}}
window.rlYaz=rlYaz;
function yamala(){const FS=firebase.firestore,C=FS.CollectionReference&&FS.CollectionReference.prototype,D=FS.DocumentReference&&FS.DocumentReference.prototype;
  if(!C||C.__rl)return;C.__rl=1;
  const tur=p=>/^(links|groups|rooms)\/[^/]+\/msgs$/.test(p)?'msg':p==='groups'?'grp':p==='fsets'?'set':p==='errs'?'err':'';
  const add=C.add;C.add=function(d){const f=tur(this.path);if(!f||!ad())return add.call(this,d);const r=this.doc();return rlYaz(f,r.id,b=>b.set(r,d)).then(()=>r)};
  const set=D.set;D.set=function(d,o){const u=ad();
    if(!o&&u&&d&&d.ok===false&&d.from===u&&/^links\/[^/]+$/.test(this.path))return rlYaz('fr',this.id,b=>b.set(this,d));
    if(!o&&u&&d&&d.owner===u&&d.createdAt&&/^rooms\/[^/]+$/.test(this.path))return rlYaz('oda',this.id,b=>b.set(this,d));
    return set.call(this,d,o)}}
const bekle=()=>{if(window.firebase&&firebase.firestore)yamala();else setTimeout(bekle,50)};bekle();

/* ---------- gönderiyi altındakilerle birlikte sil ---------- */
async function gonderiSil(id){const p=db.collection('posts').doc(id);await p.delete();
  const sil=async q=>{const s=await q.get().catch(()=>null);if(s)await Promise.all(s.docs.map(d=>d.ref.delete().catch(()=>{})))};
  const cs=await p.collection('comments').get().catch(()=>null);
  if(cs)await Promise.all(cs.docs.map(async c=>{await sil(c.ref.collection('likes'));await c.ref.delete().catch(()=>{})}));
  await Promise.all(['likes','votes','views','meta'].map(k=>sil(p.collection(k))))}
window.gonderiSil=gonderiSil;

/* ---------- şikâyet ---------- */
const NEDEN=[['spam','Spam ya da reklam'],['hakaret','Hakaret ya da nefret söylemi'],['taciz','Taciz ya da zorbalık'],['uygunsuz','Uygunsuz ya da müstehcen içerik'],['sahte','Sahte hesap ya da kimlik taklidi'],['diger','Başka bir sebep']];
window.sikayet=function(k,u,p,c,x){const me_=ad();if(!me_||u===me_)return;
  openSheet(close=>{let r='';const n=h('textarea',{class:'fin',rows:'3',maxlength:'300',placeholder:'Açıklama (isteğe bağlı)',style:'width:100%;box-sizing:border-box;margin-top:8px'});
    const go=h('button',{class:'btn mt',text:'Gönder',disabled:'',onclick:async()=>{go.disabled=true;
      const id=me_+(k==='user'?'~u~'+u:k==='post'?'~p~'+p:'~c~'+p+'~'+c),d={by:me_,k,u,r,n:n.value.trim().slice(0,300),x:String(x||'').slice(0,300),t:firebase.firestore.FieldValue.serverTimestamp()};
      if(k!=='user')d.p=p;if(k==='com')d.c=c;
      try{await rlYaz('rep',id,b=>b.set(db.collection('reports').doc(id),d));close();toast('Bildirimin alındı. Teşekkürler.')}
      catch(e){go.disabled=false;toast(e&&e.code==='permission-denied'?'Bunu zaten bildirdin ya da çok fazla bildirim gönderdin.':'Gönderilemedi')}}});
    const ls=h('div',{class:'grp'},NEDEN.map(([v,t])=>h('label',{class:'row fr'},[h('span',{text:t}),h('input',{type:'radio',name:'skn',onchange:()=>{r=v;go.disabled=false}})])));
    return [h('div',{class:'gl',text:k==='user'?'Hesabı bildir':k==='post'?'Gönderiyi bildir':'Yorumu bildir'}),ls,n,go,h('div',{class:'mut sm',style:'padding:8px 4px',text:'Bildirimler gizlidir; kimin bildirdiğini bildirilen kişi görmez.'}),h('button',{class:'ab b mt',text:'Vazgeç',onclick:close})]})};

/* ---------- resmî hesap: şikâyetler ---------- */
async function sikayetler(){openSheet(close=>{const box=h('div',{},h('div',{class:'mut sm',style:'padding:14px',text:'Yükleniyor…'}));
  (async()=>{try{const q=await db.collection('reports').orderBy('t','desc').limit(150).get();
    if(q.empty){box.replaceChildren(h('div',{class:'empty',text:'Açık şikâyet yok.'}));return}
    const ad_=NEDEN.reduce((o,[v,t])=>(o[v]=t,o),{});
    box.replaceChildren(...q.docs.map(s=>{const d=s.data(),kapat=()=>s.ref.delete().then(()=>row.remove()).catch(()=>toast('Kapatılamadı'));
      const kaldir=async()=>{try{if(d.k==='post')await gonderiSil(d.p);else if(d.k==='com')await db.collection('posts').doc(d.p).collection('comments').doc(d.c).delete();
          else await db.collection('profiles').doc(d.u).update({name:'',bio:'',photo:'',nt:null});await kapat();toast('Kaldırıldı')}catch(e){toast('Kaldırılamadı: '+(e.code||e.message))}};
      const row=h('div',{class:'card mt'},[h('b',{text:(d.k==='post'?'Gönderi':d.k==='com'?'Yorum':'Hesap')+' · @'+dec(d.u)}),h('div',{class:'mut sm',text:(ad_[d.r]||d.r)+' · bildiren @'+dec(d.by)+(d.t&&d.t.toDate?' · '+d.t.toDate().toLocaleString('tr-TR'):'')}),
        d.x?h('div',{style:'white-space:pre-wrap;margin-top:6px;overflow-wrap:anywhere',text:d.x}):'',d.n?h('div',{class:'sm',style:'margin-top:6px',text:'Not: '+d.n}):'',
        h('div',{class:'acts'},[h('button',{class:'qc',style:'color:var(--red)',text:d.k==='user'?'Profili temizle':'İçeriği kaldır',onclick:()=>ask('Kaldırılsın mı? Geri alınamaz.','Kaldır',kaldir)}),h('button',{class:'qc',text:'Profili aç',onclick:()=>{close();profileSheet(d.u)}}),h('button',{class:'qc',text:'Kapat',onclick:kapat})])]);return row}))}
    catch(e){box.replaceChildren(h('div',{class:'empty',text:'Okunamadı: '+(e.code||e.message)}))}})();
  return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:close}),h('b',{text:'Şikâyetler'}),h('span')]),box]})}

/* ---------- hesabı sil ---------- */
async function hepsiniSil(adim){const u=ad(),uid=auth.currentUser.uid,FV=firebase.firestore.FieldValue,q=(r)=>r.get().then(s=>s.docs).catch(()=>[]),sil=async docs=>{for(let i=0;i<docs.length;i+=400){const b=db.batch();docs.slice(i,i+400).forEach(d=>b.delete(d.ref||d));await b.commit().catch(async()=>{await Promise.all(docs.slice(i,i+400).map(d=>(d.ref||d).delete().catch(()=>{})))})}};
  const g=db.collection('gone').doc(u);if(!(await g.get()).exists)await g.set({t:FV.serverTimestamp()});
  adim('Arkadaşlıklar ve mesajlar');for(const l of await q(db.collection('links').where('users','array-contains',u))){const d=l.data();try{if(d.ok){await l.ref.update({ending:true}).catch(()=>{});await sil(await q(l.ref.collection('msgs')));await sil(await q(l.ref.collection('seen')))}await l.ref.delete()}catch(e){}}
  adim('Gruplar');for(const x of await q(db.collection('groups').where('members','array-contains',u))){const d=x.data();try{if(d.owner===u){await sil(await q(x.ref.collection('msgs')));await x.ref.delete()}else await x.ref.update({members:FV.arrayRemove(u)})}catch(e){}}
  adim('Çalışma odaları');for(const x of await q(db.collection('rooms').where('members','array-contains',u))){const d=x.data();try{if(d.owner===u){for(const c of ['msgs','pres','typ'])await sil(await q(x.ref.collection(c)));if(d.code)await db.collection('roomCodes').doc(d.code).delete().catch(()=>{});await x.ref.collection('air').doc('current').delete().catch(()=>{});await x.ref.delete()}else{await x.ref.collection('pres').doc(u).delete().catch(()=>{});await x.ref.update({members:FV.arrayRemove(u),admins:FV.arrayRemove(u)})}}catch(e){}}
  for(const f of ['from','to'])await sil(await q(db.collection('roomInv').where(f,'==',u)));
  adim('Gönderiler');for(const p of await q(db.collection('posts').where('uid','==',u)))await gonderiSil(p.id).catch(()=>{});
  await sil(await q(db.collection('fsets').where('uid','==',u)));await sil(await q(db.collection('blocks').where('from','==',u)));
  adim('Puanlar ve kayıtlar');const sp=db.collection('sp').doc(u);for(const c of ['tx','inv','gun'])await sil(await q(sp.collection(c)));
  for(const r of [sp,db.collection('spEq').doc(u),db.collection('refs').doc(u),db.collection('stats').doc(u),db.collection('passports').doc(u),db.collection('gardens').doc(u),db.collection('reads').doc(u),db.collection('joinReq').doc(u)])await r.delete().catch(()=>{});
  const at=db.collection('airTimers').doc(u);await sil(await q(at.collection('late')));await at.delete().catch(()=>{});
  adim('Profil');const pr=db.collection('profiles').doc(u);await sil(await q(pr.collection('notes')));
  const ps=await pr.get().catch(()=>null),hk=ps&&ps.exists&&ps.data().handleKey;
  if(hk){const b=db.batch();b.set(pr,{handleKey:null},{merge:true});b.delete(db.collection('handles').doc(hk));await b.commit().catch(()=>{})}
  await pr.delete().catch(()=>{});await db.collection('users').doc(uid).delete();
  adim('Hesap');await auth.currentUser.delete()}
function silPenceresi(devam){const u=auth&&auth.currentUser;if(!u)return;
  openSheet(close=>{const pw=h('input',{type:'password',class:'fin',placeholder:'Şifren',autocomplete:'current-password',style:'width:100%;box-sizing:border-box'}),er=h('div',{class:'err'}),dur=h('div',{class:'mut sm',style:'padding:6px 4px'});
    const go=h('button',{class:'btn mt',style:'background:var(--red)',text:devam?'Silmeyi tamamla':'Hesabımı kalıcı olarak sil',onclick:async()=>{er.textContent='';if(!pw.value)return er.textContent='Şifreni yaz.';go.disabled=true;
      try{await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,pw.value))}catch(e){go.disabled=false;er.textContent=e&&/wrong|invalid/.test(e.code||'')?'Şifre hatalı.':'Doğrulanamadı ('+(e.code||e.message)+')';return}
      try{window.__siliniyor=1;clearTimeout(saveT);dirty=false;if(unsub)unsub();try{frStop()}catch(e){}
        await hepsiniSil(t=>{dur.textContent='Siliniyor: '+t+'…'});try{localStorage.clear()}catch(e){}dur.textContent='Hesabın silindi.';setTimeout(()=>location.replace(location.pathname),1200)}
      catch(e){go.disabled=false;er.textContent='Silme yarıda kaldı ('+(e.code||e.message)+'). Tekrar dene; kaldığı yerden devam eder.'}}});
    return [h('div',{class:'gl',text:devam?'Hesap silme yarıda kalmış':'Hesabı sil'}),h('div',{class:'at',style:'padding:0 4px 12px;line-height:1.45',text:(devam?'Daha önce hesabını silmeyi başlattın. Tamamlamak için şifreni gir. ':'')+'Çalışma kayıtların, mesajların, gönderilerin, arkadaşlıkların, SP ve eşyaların kalıcı olarak silinir. Geri alınamaz. İstersen önce Verilerim > Yedeği indir ile yedek al. Kullanıcı adın başkasına verilmez.'}),pw,er,go,dur,h('button',{class:'ab b mt',text:'Vazgeç',onclick:close})]})}
window.silPenceresi=silPenceresi;

/* ---------- Ayarlar'a ekle; yarıda kalan silme ---------- */
let bakildi='';
setInterval(()=>{try{if(typeof S==='undefined'||!S||!auth||!auth.currentUser)return;const pg=document.querySelector('#p-ayar .in'),out=document.getElementById('out');
  if(pg&&out&&!document.getElementById('kr-sil')){const g=out.closest('.grp');g.after(h('div',{class:'grp mt'},h('button',{class:'row',id:'kr-sil',type:'button',style:'justify-content:center;color:var(--red)',text:'Hesabı Sil',onclick:()=>silPenceresi(false)})))}
  if(pg&&ad()==='studora'&&!document.getElementById('kr-rep')){const el=document.getElementById('el-open');if(el)el.closest('.grp').append(h('button',{class:'row',id:'kr-rep',type:'button',onclick:sikayetler},[h('span',{class:'n'},['Şikâyetler',h('small',{text:'Bildirilen gönderi, yorum ve hesaplar'})])]))}
  const u=ad();if(u&&bakildi!==u){bakildi=u;db.collection('gone').doc(u).get().then(s=>{if(s.exists)silPenceresi(true)}).catch(()=>{})}}catch(e){}},1500);
})();
