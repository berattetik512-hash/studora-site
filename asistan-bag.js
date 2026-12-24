/* Studora: Asistan'ın Groq bağlantısı
   Sorular önce Studora'nın ortak sunucusundan gider. Hak bitince, eklediyse öğrencinin kendi Groq anahtarı devreye girer (istek doğrudan
   tarayıcıdan Groq'a); hak yenilenince yine ortak sunucuya dönülür. Kendi anahtarı yalnızca bu cihazda, şifrelenmiş olarak tutulur; Firestore'a yazılmaz, çıkış yapınca silinir. Groq'un şartları 18 yaş ister. */
window.AsistanBag=(()=>{
const KOK='https://api.groq.com/openai/v1',ANAHTAR='https://console.groq.com/keys';
/* Studora'nın kendi sunucusu (Cloudflare Worker, kodu sunucu/ klasöründe). Doluysa kimse anahtar almaz; boşsa herkes kendi anahtarını ekler */
const SUNUCU=window.__SUNUCU??'https://studora-asistan.tetikberat40.workers.dev/',ON='st_as_18:';
const kim=()=>{try{return me()||'x'}catch(e){return 'x'}};

/* ---------- cihazdaki kasa ----------
   IndexedDB: anahtar, dışarı verilemeyen bir AES anahtarıyla şifrelenir (yedeklerde ve depolama dökümlerinde düz yazı görünmez). */
let vt=null;const bellek={};
const db_=()=>vt||(vt=new Promise((ok,ol)=>{const r=indexedDB.open('studora-asistan',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>ol(r.error)}));
const is=(mod,f)=>db_().then(d=>new Promise((ok,ol)=>{const t=d.transaction('k',mod),r=f(t.objectStore('k'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>ol(t.error)}));
const al=k=>is('readonly',s=>s.get(k)).catch(()=>bellek[k]),koy=(k,v)=>is('readwrite',s=>s.put(v,k)).catch(()=>{bellek[k]=v}),at=k=>{delete bellek[k];return is('readwrite',s=>s.delete(k)).catch(()=>{})};
async function kilit(){let k=await al('kilit');if(!k){k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await koy('kilit',k)}return k}
let B=undefined,BK=null;
async function oku(){if(B!==undefined&&BK===kim())return B;BK=kim();B=null;try{const v=await al('bag:'+BK);if(v){const m=await crypto.subtle.decrypt({name:'AES-GCM',iv:v.iv},await kilit(),v.v);B=JSON.parse(new TextDecoder().decode(m));if(B&&B.tur!=='gq'){await sil();B=null}   /* eskiden bağlanan öteki AI'lar */
    }}catch(e){B=null}if(SUNUCU&&(B||izinli()))B=ortak(B);return B}
const izinli=()=>{try{return localStorage.getItem(ON+kim())==='1'}catch(e){return false}},ortak=y=>({tur:'st',model:GQ[0],modelAd:gqAd(GQ[0]),...(y?{yedek:y}:{})});
function basla(){try{localStorage.setItem(ON+kim(),'1')}catch(e){}BK=kim();return B=ortak()}
async function yaz(b){B=b;BK=kim();if(b.tur==='st')return b;const iv=crypto.getRandomValues(new Uint8Array(12)),v=await crypto.subtle.encrypt({name:'AES-GCM',iv},await kilit(),new TextEncoder().encode(JSON.stringify(b)));await koy('bag:'+BK,{iv,v});return b}
async function sil(){B=undefined;await at('bag:'+kim())}

/* ---------- ortak istek ---------- */
const DURUM={400:'Seçtiğin model bu isteği kabul etmedi. Başka bir model dene.',401:'Bağlantı artık geçerli değil. Hesabını yeniden bağla.',403:'Hesabının bu modele izni yok. Başka bir model dene.',404:'Bu model artık yok. Listeden başka bir tane seç.',413:'Gönderdiğin fotoğraf ya da yazı çok büyük.',429:'Sınıra takıldın. Bir dakika bekle; geçmezse bugünkü hakkın dolmuştur, yarın yenilenir.',529:'Seçtiğin AI şu an çok yoğun. Birazdan yeniden dene.'};
const hataYap=(k,m)=>Object.assign(Error(m||String(k)),{kod:k,ayrinti:String(m||'').slice(0,300),ne:DURUM[k]||(k>=500?'Seçtiğin AI şu an yanıt vermiyor. Birazdan yeniden dene.':'Bir sorun çıktı. Yeniden dene.')});
async function iste(b,yol,o={}){let r;const st=b.tur==='st';try{const j=st?await auth.currentUser.getIdToken():b.anahtar;r=await fetch(st?SUNUCU:KOK+yol,{...o,headers:{Authorization:'Bearer '+j,...(o.body?{'Content-Type':'application/json'}:{})}})}catch(e){if(e.name==='AbortError')throw e;throw Object.assign(Error('ag'),{ne:navigator.onLine===false?'İnternet yok.':'Bağlanılamadı. İnternetini kontrol edip yeniden dene.'})}
  if(!r.ok){let m='';try{const j=await r.json();m=(j.error&&(j.error.message||j.error))||j.message||''}catch(e){}
    const x=hataYap(r.status,m);if(st){if(m==='kisi-doldu'){x.ne='Bugünkü soru hakkın doldu. Yarın yenilenir.';x.dolu=x.son=1}else if(r.status===429){x.ne='Asistan şu an çok yoğun. Bir dakika sonra dene; düzelmezse bugünkü hak bitmiştir, yarın yenilenir.';x.dolu=1}else if(r.status===401)x.ne='Oturumun yenilenemedi. Çıkış yapıp yeniden gir.';x.st=1}throw x}return r}

/* ---------- modeller ---------- */
/* Groq'ta deneme sırası: biri dolunca sıradaki */
const GQ=['qwen/qwen3.8-27b','openai/gpt-oss-120b','openai/gpt-oss-20b'];
const gqAd=id=>id.split('/').pop().replace(/^gpt-oss-/i,'GPT-OSS ').replace(/^qwen-?/i,'Qwen ').replace(/-/g,' ').replace(/(\d)b\b/gi,'$1B'),gqGoz=id=>/qwen3\.[6-9]|qwen[4-9]|llama-4|vl/i.test(id);
const modeller=async b=>b.tur==='st'?GQ.map((id,i)=>({id,ad:gqAd(id),marka:'',ucretsiz:true,gorsel:gqGoz(id),t:9-i})):((await (await iste(b,'/models')).json()).data||[]).filter(m=>/gpt-oss|qwen|llama/i.test(m.id)&&!/safeguard|guard|whisper|tts/i.test(m.id)&&m.active!==false).map(m=>({id:m.id,ad:gqAd(m.id),marka:'',ucretsiz:true,gorsel:gqGoz(m.id),t:m.created||0}));
async function kur(anahtar){const b={tur:'gq',anahtar},L=await modeller(b),m=GQ.map(i=>L.find(x=>x.id===i)).find(Boolean)||L.find(x=>x.gorsel)||L[0];if(!m)throw Object.assign(Error('bos'),{ne:'Bu hesapta kullanılabilir bir model bulunamadı.'});
  const y=await yaz({...b,model:m.id,modelAd:m.ad,t:Date.now()});if(!SUNUCU)return y;try{localStorage.setItem(ON+kim(),'1')}catch(e){}return B=ortak(y)}

/* ---------- akan yanıt (SSE) ---------- */
async function* satirlar(r){const o=r.body.getReader(),d=new TextDecoder();let k='';for(;;){const {done,value}=await o.read();if(done)break;k+=d.decode(value,{stream:true});let i;while((i=k.search(/\r?\n/))>=0){const s=k.slice(0,i);k=k.slice(i+(k[i]==='\r'?2:1));if(s.startsWith('data:'))yield s.slice(5).trim()}}if(k.startsWith('data:'))yield k.slice(5).trim()}
/* ücretsiz modeller dolu, kapalı ya da çok yavaşsa sıradakine geçilir. Ekrana yazı gelmeye başladıysa geçilmez. ek: isteğe eklenen ayarlar (kısa düşünme) */
function denemeler(b,foto){
  const L=[...new Set([b.model,...GQ])].filter((m,i)=>!foto||gqGoz(m)||(!i&&!GQ.some(gqGoz)));return(L.length?L:[b.model]).map(m=>({model:m,goz:gqGoz(m),ek:{max_completion_tokens:3000,...(/gpt-oss/.test(m)?{reasoning_effort:'low',include_reasoning:false}:/qwen3/.test(m)?{reasoning_effort:'low',reasoning_format:'hidden'}:{})}}))}
/* ortak hak doluyken her soruda boşuna denenmesin: kişinin günlük hakkı Türkiye'de gece yarısı, ortak yoğunluk 10 dakika sonra yeniden denenir */
const DL='st_as_dolu:',doluMu=()=>{try{return Date.now()<+(localStorage.getItem(DL+kim())||0)}catch(e){return false}},doluYaz=e=>{const t=e.son?(Math.floor((Date.now()+108e5)/864e5)+1)*864e5-108e5+5e3:Date.now()+6e5;try{localStorage.setItem(DL+kim(),t)}catch(x){}};
async function sor(b,o){if(b.tur!=='st'||!b.yedek)return sirayla(b,o);let yazi=false;
  if(!doluMu())try{return await sirayla(b,{...o,parca:p=>{yazi=true;o.parca(p)}})}catch(e){if(yazi||!(e.dolu||e.kod>=500))throw e;if(e.dolu)doluYaz(e)}
  try{return await sirayla(b.yedek,o)}catch(e){if(e.kod===429)e.ne='Ortak hak da kendi anahtarının hakkı da şu an dolu. Birazdan yeniden dene.';else if(e.kod===401)e.ne='Ortak hak doldu, kendi anahtarın da artık geçerli değil. Yenisini ekle.';throw e}}
async function sirayla(b,o){const D=denemeler(b,!!((o.mesajlar[o.mesajlar.length-1]||{}).g||[]).length);let son;
  for(let i=0;i<D.length;i++){const d=D[i];
    const c=new AbortController(),dur=()=>c.abort();if(o.sinyal){if(o.sinyal.aborted)dur();else o.sinyal.addEventListener('abort',dur)}
    let ses=false,gec=false,yazi=false;const sus=()=>{ses=true;clearTimeout(z)},z=setTimeout(()=>{if(!ses&&i<D.length-1){gec=true;c.abort()}},12000);
    try{return await tek({...b,model:d.model},{...o,sinyal:c.signal,canli:sus,goz:d.goz!==false,ek:d.ek,parca:p=>{yazi=true;o.parca(p)}})}
    catch(e){if(yazi||(e.name==='AbortError'&&!gec)||(!gec&&e.kod===undefined)||e.kod===401||e.son)throw e;son=gec?hataYap(529,'zaman aşımı'):e}
    finally{clearTimeout(z);if(o.sinyal)o.sinyal.removeEventListener('abort',dur)}}
  throw son}
/* mesajlar: [{r:'u'|'a', t:yazı, g:[veri adresi]}]; parca(yazı) her yeni parçada çağrılır. Döner: {metin, kesildi} */
async function tek(b,{sistem,mesajlar,sinyal,parca,dusun,canli,goz,ek:EK}){
  if(!goz)mesajlar=mesajlar.map(m=>m.g?{r:m.r,t:m.t||'(fotoğraf)'}:m);
  const g={model:b.model,stream:true,...EK,messages:[{role:'system',content:sistem},...mesajlar.map(m=>m.r==='u'?{role:'user',content:(m.g||[]).length?[{type:'text',text:m.t||'Fotoğrafa bak.'},...m.g.map(u=>({type:'image_url',image_url:{url:u}}))]:m.t}:{role:'assistant',content:m.t})]};
  const r=await iste(b,'/chat/completions',{method:'POST',body:JSON.stringify(g),signal:sinyal});let metin='',kesildi=false;const ek=t=>{if(t){metin+=t;parca(t)}};
  for await(const s of satirlar(r)){if(!s||s==='[DONE]')continue;let j;try{j=JSON.parse(s)}catch(e){continue}canli();
    if(j.error)throw hataYap(+j.error.code||500,j.error.message);const c=j.choices&&j.choices[0];if(!c)continue;if(c.delta){if(c.delta.content)ek(c.delta.content);else if(c.delta.reasoning||c.delta.reasoning_content)dusun&&dusun()}if(c.finish_reason==='length')kesildi=true}
  if(!metin)throw hataYap(500,'boş yanıt');return{metin,kesildi}}
/* çıkışta bu cihazdaki bağlantı silinir (ortak bilgisayarlar için) */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#out'))sil()},true);
return{SUNUCU,basla,izinli,ANAHTAR,oku,yaz,sil,modeller,kur,sor,al,koy,at,kim}
})();
