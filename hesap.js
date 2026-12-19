/* Studora: hesap güvenliği.
   - Ayarlar > Hesap güvenliği: şifre değiştirme, Google hesabı bağlama / bağlantıyı kaldırma.
   - Giriş ekranı > "Şifremi unuttum": bağlı Google hesabıyla doğrulayıp yeni şifre belirleme.
   Hesapların gerçek e-postası yok (kullanıcıadı@users.yks.invalid), bu yüzden e-postayla sıfırlama çalışmaz;
   kimliği Google hesabı kanıtlar. Google girişi Firebase konsolunda (Authentication > Sign-in method) açık olmalı. */
(()=>{
const FAKE=/@users\.yks\.invalid$/;
const nameOf=u=>u.email.split('@')[0].replace(/-(e7|11f|131|f6|15f|fc)/g,(m,x)=>String.fromCharCode(parseInt(x,16)));
const gProv=()=>{const p=new firebase.auth.GoogleAuthProvider();p.setCustomParameters({prompt:'select_account'});return p};
const gOf=u=>(u&&u.providerData||[]).find(p=>p.providerId==='google.com');
const ERR={
  'auth/wrong-password':'Mevcut şifre hatalı.','auth/invalid-credential':'Mevcut şifre hatalı.','auth/invalid-login-credentials':'Mevcut şifre hatalı.',
  'auth/weak-password':'Yeni şifre en az 6 karakter olmalı.','auth/too-many-requests':'Çok fazla deneme yapıldı. Birkaç dakika bekleyip tekrar dene.',
  'auth/network-request-failed':'İnternet bağlantısı yok gibi görünüyor.','auth/requires-recent-login':'Güvenlik için çıkış yapıp tekrar giriş yap, sonra yeniden dene.',
  'auth/popup-blocked':'Tarayıcı Google penceresini engelledi. Açılır pencerelere izin verip tekrar dene.',
  'auth/popup-closed-by-user':'Google penceresi kapatıldı.','auth/cancelled-popup-request':'Google penceresi kapatıldı.',
  'auth/credential-already-in-use':'Bu Google hesabı başka bir Studora hesabına bağlı.','auth/provider-already-linked':'Hesabına zaten bir Google hesabı bağlı.',
  'auth/operation-not-allowed':'Google ile giriş henüz açılmamış. Biraz sonra tekrar dene.','auth/unauthorized-domain':'Google ile giriş bu adreste kullanılamıyor.',
  'auth/operation-not-supported-in-this-environment':'Bu uygulama içinde Google penceresi açılamıyor. Siteyi tarayıcıdan aç.',
  'auth/web-storage-unsupported':'Bu uygulama içinde Google penceresi açılamıyor. Siteyi tarayıcıdan aç.'};
const em=e=>ERR[e&&e.code]||('Bir sorun oldu ('+((e&&(e.code||e.message))||'bilinmiyor')+')');
const pwIn=ph=>h('input',{type:'password',placeholder:ph,autocomplete:'new-password',maxlength:128,style:'flex:1;min-width:0;border:0;outline:0;background:none;padding:14px 0;font-size:16px;color:inherit'});
const field=(lbl,inp)=>h('label',{class:'row fr'},[h('span',{text:lbl,style:'flex:none;min-width:96px'}),inp]);
const busy=(b,on,t)=>{b.disabled=on;if(t)b.textContent=t};

/* ---------- Şifre değiştir (giriş yapmışken) ---------- */
function changePw(){
  const u=auth.currentUser;if(!u)return;
  openSheet(close=>{
    const cur=pwIn('Mevcut şifren'),n1=pwIn('En az 6 karakter'),n2=pwIn('Yeni şifre tekrar'),er=h('div',{class:'err'});
    cur.autocomplete='current-password';
    const ok=h('button',{class:'tb b',text:'Kaydet'});
    const go=async()=>{er.textContent='';
      if(!cur.value)return er.textContent='Mevcut şifreni yaz.';
      if(n1.value.length<6)return er.textContent='Yeni şifre en az 6 karakter olmalı.';
      if(n1.value!==n2.value)return er.textContent='Yeni şifreler aynı değil.';
      if(n1.value===cur.value)return er.textContent='Yeni şifre eskisinden farklı olmalı.';
      busy(ok,true,'…');
      try{await u.reauthenticateWithCredential(firebase.auth.EmailAuthProvider.credential(u.email,cur.value));
        await u.updatePassword(n1.value);close();toast('Şifren değiştirildi')}
      catch(e){er.textContent=em(e)}finally{busy(ok,false,'Kaydet')}};
    ok.onclick=go;[cur,n1,n2].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')go()}));
    setTimeout(()=>cur.focus(),350);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:'Şifreyi Değiştir'}),ok]),
      h('div',{class:'grp'},[field('Mevcut',cur),field('Yeni',n1),field('Tekrar',n2)]),er,
      h('div',{class:'mut sm',style:'padding:0 6px 6px',text:'Şifreni unuttuysan çıkış yap, giriş ekranında “Şifremi unuttum”u kullan (Google hesabın bağlı olmalı).'})]})}

/* ---------- Google bağla / kaldır ---------- */
async function linkG(){const u=auth.currentUser;if(!u)return;
  try{await u.linkWithPopup(gProv());await u.reload();draw();toast('Google hesabın bağlandı')}catch(e){toast(em(e))}}
function unlinkG(){const u=auth.currentUser,g=gOf(u);if(!g)return;
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:(g.email||'Google hesabı')+' bağlantısı kaldırılsın mı? Kaldırırsan şifreni unuttuğunda hesabını kurtaramazsın.'}),
    h('button',{class:'ab red',text:'Bağlantıyı Kaldır',onclick:async()=>{c();try{await u.unlink('google.com');await u.reload();draw();toast('Google bağlantısı kaldırıldı')}catch(e){toast(em(e))}}})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}

/* ---------- Ayarlar bölümü ---------- */
let box=null;
function draw(){if(!box)return;const u=auth&&auth.currentUser,g=gOf(u);
  const chev='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5l7 7-7 7"/></svg>';
  const r1=h('button',{class:'row',type:'button',style:'justify-content:space-between',onclick:changePw},[h('span',{text:'Şifreyi değiştir'}),h('span',{class:'mut'})]);r1.lastChild.innerHTML=chev;
  const r2=g?h('button',{class:'row',type:'button',style:'justify-content:space-between',onclick:unlinkG},[h('span',{},[document.createTextNode('Google hesabı'),h('small',{class:'mut',style:'display:block;font-size:13px',text:(g.email||'Bağlı')+' · şifreni unutursan bununla kurtarırsın'})]),h('span',{style:'color:var(--red);font-size:14px;font-weight:600',text:'Kaldır'})])
    :h('button',{class:'row',type:'button',style:'justify-content:space-between',onclick:linkG},[h('span',{},[document.createTextNode('Google hesabı bağla'),h('small',{class:'mut',style:'display:block;font-size:13px',text:'Şifreni unutursan hesabını Google ile kurtarabilirsin'})]),h('span',{style:'color:var(--blue);font-size:14px;font-weight:600',text:'Bağla'})]);
  box.replaceChildren(r1,r2)}
function mountSettings(){const out=$('#out');if(!out||box)return;
  const gl=h('div',{class:'gl',text:'Hesap güvenliği'});box=h('div',{class:'grp'});
  const anchor=out.closest('.grp');anchor.before(gl,box);draw()}

/* ---------- Giriş ekranı: Şifremi unuttum ---------- */
function forgot(){
  openSheet(close=>{
    const er=h('div',{class:'err'}),body=h('div');
    const gBtn=h('button',{class:'btn',type:'button',text:'Google ile doğrula'});
    const step1=()=>body.replaceChildren(
      h('div',{class:'mut',style:'font-size:15px;line-height:1.45;padding:0 4px 14px',text:'Studora hesabına bağladığın Google hesabıyla kimliğini doğrula, ardından yeni şifreni belirle. Hesabına daha önce Google bağlamadıysan bu yöntem çalışmaz.'}),gBtn);
    gBtn.onclick=async()=>{er.textContent='';busy(gBtn,true,'Google bekleniyor…');
      try{const r=await auth.signInWithPopup(gProv());const u=r.user;
        if((r.additionalUserInfo&&r.additionalUserInfo.isNewUser)||!u.email||!FAKE.test(u.email)){
          try{await u.delete()}catch(x){await auth.signOut()}
          er.textContent='Bu Google hesabı hiçbir Studora hesabına bağlı değil. Doğru Google hesabını seçtiğinden emin ol.';return}
        step2(u)}
      catch(e){er.textContent=em(e)}finally{busy(gBtn,false,'Google ile doğrula')}};
    const step2=u=>{const nm=nameOf(u),n1=pwIn('En az 6 karakter'),n2=pwIn('Yeni şifre tekrar'),sv=h('button',{class:'btn',type:'button',text:'Şifreyi Kaydet'});
      const go=async()=>{er.textContent='';
        if(n1.value.length<6)return er.textContent='Yeni şifre en az 6 karakter olmalı.';
        if(n1.value!==n2.value)return er.textContent='Şifreler aynı değil.';
        busy(sv,true,'Kaydediliyor…');
        try{await u.updatePassword(n1.value);try{localStorage.setItem('studora_last_u',nm);localStorage.setItem('studora_sess','1')}catch(x){}
          toast('Şifren yenilendi, giriş yapılıyor…');close();setTimeout(()=>location.reload(),700)}
        catch(e){er.textContent=em(e)}finally{busy(sv,false,'Şifreyi Kaydet')}};
      sv.onclick=go;[n1,n2].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')go()}));
      body.replaceChildren(h('div',{style:'font-size:15px;padding:0 4px 12px'},[document.createTextNode('Doğrulandı. Hesap: '),h('b',{text:'@'+nm})]),
        h('div',{class:'grp',style:'margin-bottom:12px'},[field('Yeni şifre',n1),field('Tekrar',n2)]),sv);setTimeout(()=>n1.focus(),200)};
    step1();
    /* doğrulamadan sonra yarıda kapatılırsa oturum açık kalmasın */
    const cl=()=>{if(auth.currentUser&&!body.dataset.done)auth.signOut().catch(()=>{});close()};
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:cl}),h('b',{text:'Şifremi Unuttum'}),h('span',{style:'width:48px'})]),body,er]})}
function mountForgot(){const A=$('#auth'),go=$('#go');if(!A||!go||$('#ax-forgot'))return;
  const b=h('button',{type:'button',class:'ax-skip',id:'ax-forgot',text:'Şifremi unuttum',onclick:forgot});
  A.querySelector('.rh-password').append(b);
  const sync=()=>b.classList.toggle('hide',A.dataset.m!=='l');sync();
  new MutationObserver(sync).observe(A,{attributes:true,attributeFilter:['data-m']})}

const boot=()=>{mountForgot();mountSettings();auth.onAuthStateChanged(()=>draw())};
const wait=()=>{if(typeof auth!=='undefined'&&auth)boot();else setTimeout(wait,300)};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',wait);else wait();
window.hesapDraw=draw;
})();
