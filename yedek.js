/* Studora: veri yedeği.
   Ayarlar > Verilerim: kullanıcının tüm çalışma verisini (S) JSON dosyası olarak indirir ya da bir yedekten geri yükler.
   Geri yükleme yalnızca kendi users/{uid} belgesini değiştirir (save/write ile, sürüm kontrolüyle); profil, arkadaşlar ve
   mesajlar etkilenmez. */
(()=>{
const dl=document.getElementById('bk-dl'),up=document.getElementById('bk-up'),file=document.getElementById('bk-file');
if(!dl||!up||!file)return;
const KEYS=['st','days','ds','log','den','rp'];

dl.onclick=()=>{
  if(typeof S==='undefined'||!S)return toast('Önce giriş yap');
  const data={app:'studora',v:1,u:S.u||'',at:new Date().toISOString(),S};
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='studora-yedek-'+(S.u||'hesap')+'-'+today()+'.json';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000);
  toast('Yedek indirildi')};

up.onclick=()=>{if(typeof S==='undefined'||!S)return toast('Önce giriş yap');file.value='';file.click()};

file.onchange=async()=>{
  const f=file.files&&file.files[0];if(!f)return;
  if(f.size>5e6)return toast('Bu dosya bir Studora yedeği olamayacak kadar büyük');
  let d;try{d=JSON.parse(await f.text())}catch(e){return toast('Dosya okunamadı: geçerli bir yedek değil')}
  const B=d&&d.app==='studora'&&d.S&&typeof d.S==='object'?d.S:null;
  if(!B||!KEYS.some(k=>k in B))return toast('Bu dosya bir Studora yedeği değil');
  const when=d.at?new Date(d.at).toLocaleString('tr-TR',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}):'bilinmeyen tarih';
  const other=d.u&&S.u&&d.u!==S.u;
  const days=Object.keys(B.days||{}).length,den=(B.den||[]).length;
  openSheet(c=>[h('div',{class:'ag'},[
      h('div',{class:'at',text:'Yedek: '+when+(other?' · başka bir hesaba ait (@'+d.u+')':'')+' · '+days+' çalışma günü, '+den+' deneme. Şu anki verilerin bu yedekle DEĞİŞTİRİLECEK. Emin misin?'}),
      h('button',{class:'ab red',text:'Yedeği geri yükle',onclick:()=>{c();restore(B)}})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')};

function restore(B){
  try{
    const keepU=S.u;   /* kullanıcı adı hesaba bağlı: yedekteki ad yazılmaz */
    S=full(JSON.parse(JSON.stringify(B)));S.u=keepU;
    delete S.airLive;delete S.airWait;
    if(S.run){S.run=0;S.pa=0}   /* yedek alınırken çalışan kronometre yeniden başlamasın */
    save();render();toast('Yedek geri yüklendi')
  }catch(e){toast('Geri yükleme başarısız: '+(e.message||e))}}
})();
