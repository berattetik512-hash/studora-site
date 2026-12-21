/* Hesabın Auth anahtarı değişmez. Yalnızca giriş ve kullanıcı araması
   güncel adı sabit anahtara çevirir. Sosyal belgeler daima me() kullanır. */
const StudoraNames=(()=>{
  // @ işaretiyle kopyalanan bir adın son harfini kesme.
  for(const input of document.querySelectorAll('#un,#pf-handle')){
    input.addEventListener('input',()=>{
      if(input.value.startsWith('@'))input.value=input.value.slice(1);
    });
  }
  const baseName=key=>key.replace(/-(e7|11f|131|f6|15f|fc)/g,(_,n)=>String.fromCharCode(parseInt(n,16)));
  const usable=name=>valid(name)&&!/^__.*__$/.test(name);
  const handle=key=>db.collection('handles').doc(key);
  const original=key=>db.collection('names').doc(key);
  const unavailable=()=>Object.assign(new Error('Bu kullanıcı adı alınmış.'),{code:'auth/email-already-in-use'});
  const fromServer=ref=>ref.get({source:'server'});
  const reserved=key=>['studora','berat','kerem'].includes(key);
  function display(owner){
    const key=FR.prof[owner]?.handleKey;
    return baseName(typeof key==='string'&&key?key:owner);
  }
  async function resolve(key){
    const snapshot=await fromServer(handle(key));
    if(!snapshot.exists)return key;
    const owner=snapshot.data().owner;
    if(typeof owner!=='string'||!usable(baseName(owner))||enc(baseName(owner))!==owner)throw Error('Geçersiz kullanıcı adı');
    return owner;
  }
  async function taken(name){
    if(!usable(name))return true;
    const key=enc(name);
    if(reserved(key))return true;
    const entries=await Promise.all([handle(key),original(key)].map(fromServer));
    return entries.some(s=>s.exists);
  }
  // Son kayıt adımı ile ilk adın ayrılması arasında başkası adı almış olabilir.
  async function register(name,pw){
    if(await taken(name))throw unavailable();
    const {user}=await T(auth.createUserWithEmailAndPassword(mail(name),pw),15000);
    const key=enc(name);
    try{
      await db.runTransaction(async tx=>{
        const [a,b]=await Promise.all([tx.get(handle(key)),tx.get(original(key))]);
        if(a.exists||b.exists)throw unavailable();
        tx.set(original(key),{ok:true});
      });
      try{localStorage.setItem('nm.'+key,'1')}catch{}
    }catch(e){
      if(auth.currentUser?.uid===user.uid)await auth.signOut();
      throw e;
    }
  }
  function sync(owner){
    if(!owner||owner!==me())return;
    const name=display(owner);
    $('#me').textContent=$('#hi').textContent=name;
    try{localStorage.setItem('studora_last_u',name)}catch{}
  }

  // Bir defada yalnızca değiştirilen alanları yaz. Aynı form başka bir
  // cihazda kaydedildiyse eski taslağın güncel adı geri almasını önle.
  async function commit(draft,name,patch){
    const {owner,uid,old}=draft, next=enc(name), profile=db.collection('profiles').doc(owner);
    const changed=next!==old;
    return db.runTransaction(async tx=>{
      if(auth.currentUser?.uid!==uid||me()!==owner)throw Error('session');
      const doc=await tx.get(profile), data=doc.data()||{};
      if((data.handleKey||owner)!==old)throw Error('stale');
      const changes={...patch};
      if(changed){
        const back=next===owner;
        if(!back){
          if(reserved(next))throw unavailable();
          const refs=[handle(next),original(next),db.collection('profiles').doc(next),db.collection('stats').doc(next)];
          const entries=await Promise.all(refs.map(ref=>tx.get(ref)));
          if(entries.some(s=>s.exists))throw unavailable();
          tx.set(original(owner),{ok:true});
          tx.set(handle(next),{owner});
        }
        if(old!==owner)tx.delete(handle(old));
        changes.handleKey=back?null:next;
      }
      if(Object.keys(changes).length)tx.set(profile,changes,{merge:true});
      return {...data,...changes};
    });
  }
  let draft=null,timer=0,seq=0;
  function cancelCheck(){clearTimeout(timer);seq++}
  function hint(message,state=''){
    const status=$('#pf-hint'),input=$('#pf-handle');
    status.textContent=message;
    status.dataset.state=state;
    input.setAttribute('aria-invalid',String(state==='bad'));
    $('#pf-count').textContent=input.value.length+'/20';
  }
  const typed=()=>norm($('#pf-handle').value.normalize('NFC'));
  const format='3–20 karakter. Harf, rakam ve alt çizgi kullanabilirsin.';
  function check(){
    cancelCheck();
    if(!draft||draft.busy)return;
    const name=typed(),key=enc(name),ticket=seq;
    const release=$('#pf-release');
    release.hidden=draft.old===draft.owner||key===draft.old||!usable(name);
    release.textContent=release.hidden?'':'Kaydedersen @'+baseName(draft.old)+' adını başkaları kullanabilir.';
    if(!usable(name))return hint(name.length<3?'En az 3 karakter yaz.':name.length>20?'En fazla 20 karakter kullanabilirsin.':
      /^__.*__$/.test(name)?'Bu biçimde bir kullanıcı adı kullanılamaz.':'Yalnızca harf, rakam ve alt çizgi kullanabilirsin.','bad');
    if(key===draft.old)return hint(format);
    if(key===draft.owner)return hint('İlk kullanıcı adına dönebilirsin.','ok');
    hint('Kullanıcı adı kontrol ediliyor…');
    timer=setTimeout(async()=>{
      const result=await taken(name).catch(()=>null);
      if(ticket!==seq)return;
      if(result===null)hint('Adı kaydederken tekrar kontrol edeceğiz.');
      else if(result)hint('Bu ad alınmış. Başka bir ad dene.','bad');
      else hint('@'+name+' kullanılabilir.','ok');
    },400);
  }
  function busy(on){
    $('#pf-editor').setAttribute('aria-busy',String(on));
    $('#pf-edit-open').disabled=on;
    $('#pf-save').textContent=on?'Kaydediliyor…':'Profili Kaydet';
    $$('#pf-editor input,#pf-editor button,#pf-editor textarea,#pf-editor select').forEach(e=>e.disabled=on);
  }
  function close(){
    cancelCheck();draft=null;busy(false);
    $('#pf-editor').classList.add('hide');
    $('#pf-edit-open').textContent='Profili Düzenle';
    $('#pf-edit-open').setAttribute('aria-expanded','false');
    $('#pf-file').value='';
  }
  function edit(){
    if(draft)return close();
    const owner=me(),p=FR.prof[owner];
    if(!owner||!p)return toast('Profil henüz yüklenmedi. Biraz sonra tekrar dene.');
    $('#pf-name').value=p.name||'';
    $('#pf-bio').value=p.bio||'';
    $('#pf-cc').value=p.country||'';
    $('#pf-handle').value=display(owner);
    $('#pf-original').textContent='@'+baseName(owner);
    const photo=safePhoto(p.photo);
    preview('#pf-av',photo);
    draft={owner,uid:auth.currentUser.uid,old:p.handleKey||owner,photo,initial:profData('#pf',photo)};
    $('#pf-editor').classList.remove('hide');
    $('#pf-edit-open').textContent='Düzenlemeyi Kapat';
    $('#pf-edit-open').setAttribute('aria-expanded','true');
    check();
    $('#pf-handle').focus({preventScroll:true});
    $('#pf-editor').scrollIntoView({block:'nearest'});
  }
  async function saveProfile(){
    const d=draft;
    if(!d||d.busy)return;
    if(!navigator.onLine){hint('Kaydetmek için internete bağlanıp tekrar dene.','error');return}
    const name=typed();
    if(!usable(name)){check();$('#pf-handle').focus();return}
    cancelCheck();d.busy=true;busy(true);
    const fields=profData('#pf',d.photo);
    const patch=Object.fromEntries(Object.entries(fields).filter(([k,v])=>d.initial[k]!==v));
    try{
      const profile=await commit(d,name,patch);
      if(draft!==d||me()!==d.owner||auth.currentUser?.uid!==d.uid)return;
      FR.prof[d.owner]=profile;
      close();sync(d.owner);
      toast(enc(name)===d.old?'Profil kaydedildi':'Kullanıcı adın @'+name+' olarak değişti.');
      scheduleProfileRefresh();
    }catch(e){
      if(draft!==d)return;
      const taken=e.code==='auth/email-already-in-use'||e.code==='already-exists';
      const msg=taken?'Bu ad alınmış. Başka bir ad dene.':e.message==='stale'?
        'Kullanıcı adın başka bir cihazda değişti. Düzenlemeyi kapatıp yeniden aç.':
        'Profil kaydedilemedi. Bağlantını kontrol edip tekrar dene.';
      busy(false);d.busy=false;hint(msg,taken?'bad':'error');
      if(taken)$('#pf-handle').focus();
      else toast(msg);
    }
  }
  function bind(){
    const input=$('#pf-handle');
    input.oninput=check;
    input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();saveProfile()}};
    $('#pf-edit-open').onclick=edit;
    $('#pf-save').onclick=saveProfile;
    $('#pf-av').onclick=()=>{
      if(!draft)return;
      const pick=()=>$('#pf-file').click();
      draft.photo?viewAvatar(draft.photo,'Profil fotoğrafın',pick):pick();
    };
    $('#pf-file').onchange=e=>{
      const d=draft;
      pickPhoto(e.target,photo=>{if(d&&draft===d&&!d.busy){d.photo=photo;preview('#pf-av',photo)}});
    };
  }
  return {baseName,display,resolve,taken,register,sync,bind,close};
})();
