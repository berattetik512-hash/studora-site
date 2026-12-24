/* Studora: Asistan'ın bağlantı katmanı
   Her öğrenci kendi yapay zekâ hesabını bağlar. Studora arada durmaz: istek doğrudan öğrencinin tarayıcısından seçtiği servise gider,
   ücreti o hesaptan düşer. Anahtar yalnızca bu cihazda, şifrelenmiş olarak tutulur; Firestore'a yazılmaz, çıkış yapınca silinir.
   gq: Groq (hızlı, ücretsiz; model başına günlük sınırı var, biri dolunca sıradakine geçilir).
   or: OpenRouter (tek tıkla, PKCE; uygulama kaydı gerekmez). oa: OpenAI, an: Anthropic (API anahtarı). dg: OpenAI uyumlu herhangi bir adres.
   Gemini API doğrudan sunulmaz: şartları, 18 yaşından küçüklerin girebildiği sitelerde kullanıma izin vermiyor.
   ChatGPT hesabıyla giriş ("Sign in with ChatGPT") sitelere başvuruyla açılıyor; onay gelirse 'oa' için anahtarın yerini alabilir. */
window.AsistanBag=(()=>{
const SAG={
 or:{ad:'OpenRouter',kok:'https://openrouter.ai/api/v1',anahtar:'https://openrouter.ai/settings/keys',para:'https://openrouter.ai/settings/credits'},
 oa:{ad:'ChatGPT',firma:'OpenAI',kok:'https://api.openai.com/v1',anahtar:'https://platform.openai.com/api-keys',sinir:'https://platform.openai.com/settings/organization/limits',on:/^sk-/},
 an:{ad:'Claude',firma:'Anthropic',kok:'https://api.anthropic.com/v1',anahtar:'https://console.anthropic.com/settings/keys',sinir:'https://console.anthropic.com/settings/limits',on:/^sk-ant-/},
 gq:{ad:'Groq',firma:'Groq',kok:'https://api.groq.com/openai/v1',anahtar:'https://console.groq.com/keys',on:/^gsk_/},
 dg:{ad:'Başka bir AI'}};
const kim=()=>{try{return me()||'x'}catch(e){return 'x'}};

/* ---------- cihazdaki kasa ----------
   IndexedDB: anahtar, dışarı verilemeyen bir AES anahtarıyla şifrelenir (yedeklerde ve depolama dökümlerinde düz yazı görünmez). */
let vt=null;const bellek={};
const db_=()=>vt||(vt=new Promise((ok,ol)=>{const r=indexedDB.open('studora-asistan',1);r.onupgradeneeded=()=>r.result.createObjectStore('k');r.onsuccess=()=>ok(r.result);r.onerror=()=>ol(r.error)}));
const is=(mod,f)=>db_().then(d=>new Promise((ok,ol)=>{const t=d.transaction('k',mod),r=f(t.objectStore('k'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>ol(t.error)}));
const al=k=>is('readonly',s=>s.get(k)).catch(()=>bellek[k]),koy=(k,v)=>is('readwrite',s=>s.put(v,k)).catch(()=>{bellek[k]=v}),at=k=>{delete bellek[k];return is('readwrite',s=>s.delete(k)).catch(()=>{})};
async function kilit(){let k=await al('kilit');if(!k){k=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);await koy('kilit',k)}return k}
let B=undefined,BK=null;
async function oku(){if(B!==undefined&&BK===kim())return B;BK=kim();B=null;try{const v=await al('bag:'+BK);if(v){const m=await crypto.subtle.decrypt({name:'AES-GCM',iv:v.iv},await kilit(),v.v);B=JSON.parse(new TextDecoder().decode(m))}}catch(e){B=null}return B}
async function yaz(b){B=b;BK=kim();const iv=crypto.getRandomValues(new Uint8Array(12)),v=await crypto.subtle.encrypt({name:'AES-GCM',iv},await kilit(),new TextEncoder().encode(JSON.stringify(b)));await koy('bag:'+BK,{iv,v});return b}
async function sil(){B=null;await at('bag:'+kim())}

/* ---------- OpenRouter: tek tıkla bağlanma (OAuth PKCE) ---------- */
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,''),rast=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
const PK='st_as_pk';
async function orBasla(marka){const dogru=rast(48),durum=rast(12),ozet=b64(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(dogru)));
  localStorage.setItem(PK,JSON.stringify({dogru,durum,marka:marka||'',kim:kim(),t:Date.now()}));
  location.assign('https://openrouter.ai/auth?'+new URLSearchParams({callback_url:location.origin+location.pathname,code_challenge:ozet,code_challenge_method:'S256',state:durum,key_label:'Studora'}))}
/* dönüş: adres çubuğundaki kod hemen temizlenir, anahtara çevrilir */
const donus=(()=>{const q=new URLSearchParams(location.search),kod=q.get('code'),durum=q.get('state');let p=null;try{p=JSON.parse(localStorage.getItem(PK)||'null')}catch(e){}
  if(!kod||!p)return null;localStorage.removeItem(PK);q.delete('code');q.delete('state');const s=q.toString();history.replaceState(null,'',location.pathname+(s?'?'+s:'')+'#asistan');
  return{kod,durum,p}})();
async function orBitir(){const {kod,durum,p}=donus;if(p.durum!==durum||Date.now()-p.t>9e5||p.kim!==kim())throw Object.assign(Error('eski'),{ne:'Bağlantı yarıda kaldı. Yeniden dene.'});
  const r=await fetch(SAG.or.kok+'/auth/keys',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:kod,code_verifier:p.dogru,code_challenge_method:'S256'})}),j=await r.json().catch(()=>({}));
  if(!r.ok||!j.key)throw Object.assign(Error('or'),{ne:'OpenRouter bağlantıyı onaylamadı. Yeniden dene.'});return kur('or',{anahtar:j.key,marka:p.marka})}

/* ---------- ortak istek ---------- */
const kok=b=>(b.tur==='dg'?String(b.url||'').replace(/\/+$/,''):SAG[b.tur].kok);
const bas=b=>b.tur==='an'?{'x-api-key':b.anahtar,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}:{...(b.anahtar?{Authorization:'Bearer '+b.anahtar}:{}),...(b.tur==='or'?{'HTTP-Referer':'https://studora.com.tr','X-Title':'Studora'}:{})};
const DURUM={400:'Seçtiğin model bu isteği kabul etmedi. Başka bir model dene.',401:'Bağlantı artık geçerli değil. Hesabını yeniden bağla.',402:'Hesabında bakiye kalmamış. Bakiye yükle ya da ücretsiz bir model seç.',403:'Hesabının bu modele izni yok. Başka bir model dene.',404:'Bu model artık yok. Listeden başka bir tane seç.',413:'Gönderdiğin fotoğraf ya da yazı çok büyük.',429:'Sınıra takıldın. Biraz bekle ya da başka bir model seç.',529:'Seçtiğin AI şu an çok yoğun. Birazdan yeniden dene.'};
const hataYap=(k,m)=>Object.assign(Error(m||String(k)),{kod:k,ayrinti:String(m||'').slice(0,300),ne:DURUM[k]||(k>=500?'Seçtiğin AI şu an yanıt vermiyor. Birazdan yeniden dene.':'Bir sorun çıktı. Yeniden dene.')});
async function iste(b,yol,o={}){let r;try{r=await fetch(kok(b)+yol,{...o,headers:{...bas(b),...(o.body?{'Content-Type':'application/json'}:{})}})}catch(e){if(e.name==='AbortError')throw e;throw Object.assign(Error('ag'),{ne:navigator.onLine===false?'İnternet yok.':b.tur==='dg'?'Bu adrese ulaşılamadı. Adresi ve sunucunun tarayıcıdan erişime izin verdiğini kontrol et.':'Bağlanılamadı. İnternetini kontrol edip yeniden dene.'})}
  if(!r.ok){let m='';try{const j=await r.json();m=(j.error&&(j.error.message||j.error))||j.message||''}catch(e){}
    if(r.status===400&&/credit balance|billing/i.test(m))throw hataYap(402,m);if(r.status===429&&b.tur!=='gq'&&/quota|billing|insufficient/i.test(m))throw hataYap(402,m);throw hataYap(r.status,m)}return r}

/* ---------- modeller ---------- */
/* Ücretsiz seçenek: OpenRouter'ın kendi "free" seçeneği her mesajda rastgele model seçiyor, bazen çok yavaş ya da zayıf. Önce düzenli yanıt verenler denenir, o en sonda */
const UCR=['nvidia/nemotron-3.5-super-vl:free','nvidia/nemotron-3-nano-omni-30b-a3b-reasoning:free','openrouter/free'],GQ=['qwen/qwen3.8-27b','openai/gpt-oss-120b','openai/gpt-oss-20b'];
const gqAd=id=>id.split('/').pop().replace(/^gpt-oss-/i,'GPT-OSS ').replace(/^qwen-?/i,'Qwen ').replace(/-/g,' ').replace(/(\d)b\b/gi,'$1B'),gqGoz=id=>/qwen3\.[6-9]|qwen[4-9]|llama-4|vl/i.test(id);
const MARKA={openai:'ChatGPT',anthropic:'Claude',google:'Gemini','x-ai':'Grok',deepseek:'DeepSeek','meta-llama':'Llama',qwen:'Qwen',mistralai:'Mistral',moonshotai:'Kimi','z-ai':'GLM',nvidia:'Nemotron',minimax:'MiniMax',openrouter:'OpenRouter'};
const seviye=id=>/luna|nano|haiku|flash-?lite/i.test(id)?'En ucuz':/terra|mini|flash|sonnet/i.test(id)?'Dengeli':/astra|fable|opus|pro\b/i.test(id)?'En güçlü, en pahalı':/sol|gpt-\d/i.test(id)?'Güçlü':'';
async function modeller(b){
  if(b.tur==='or'){const j=await (await iste(b,'/models')).json();return(j.data||[]).filter(m=>{const a=m.architecture||{},c=a.output_modalities||['text'];return c.includes('text')&&!c.includes('image')&&!c.includes('audio')}).map(m=>{const f=+((m.pricing||{}).prompt)||0,c=+((m.pricing||{}).completion)||0,mk=m.id.split('/')[0].replace(/^~/,'');
      return{id:m.id,ad:String(m.name||m.id).replace(/^[^:]+:\s*/,'').replace(/\s*\(free\)/i,''),marka:MARKA[mk]||mk,ucretsiz:/:free$/.test(m.id)||m.id==='openrouter/free'||(f===0&&c===0&&!/auto/.test(m.id)),gorsel:((m.architecture||{}).input_modalities||[]).includes('image'),fiyat:c*1e6,t:m.created||0}})}
  if(b.tur==='an'){const j=await (await iste(b,'/models?limit=100')).json();return(j.data||[]).map(m=>({id:m.id,ad:m.display_name||m.id,marka:'Claude',gorsel:true,not:seviye(m.id),t:Date.parse(m.created_at)||0}))}
  if(b.tur==='gq'){const j=await (await iste(b,'/models')).json();return(j.data||[]).filter(m=>/gpt-oss|qwen|llama/i.test(m.id)&&!/safeguard|guard|whisper|tts/i.test(m.id)&&m.active!==false).map(m=>({id:m.id,ad:gqAd(m.id),marka:'',ucretsiz:true,gorsel:gqGoz(m.id),t:m.created||0}))}
  const j=await (await iste(b,'/models')).json(),L=(j.data||j.models||[]).map(m=>({id:m.id||m.name,ad:m.id||m.name,marka:b.tur==='oa'?'ChatGPT':'',gorsel:true,not:b.tur==='oa'?seviye(m.id||''):'',t:m.created||0})).filter(m=>m.id);
  if(b.tur!=='oa')return L;
  return L.filter(m=>/^gpt-\d/.test(m.id)&&!/(audio|realtime|transcribe|tts|image|search|codex|cyber|instruct|oss|health|live|-\d{4}-\d{2}-\d{2}$)/.test(m.id)).sort((x,y)=>y.t-x.t)}
/* ilk bağlanışta seçilecek model: OpenRouter'da ücretsiz ya da seçilen markanın orta fiyatlı en yenisi, ötekilerde orta boy ve en yeni */
const ilk=(b,L,marka)=>{const y=[...L].sort((a,z)=>z.t-a.t);if(b.tur==='or'&&marka){const m=y.filter(x=>x.marka===marka&&!x.ucretsiz);return m.find(x=>x.fiyat>=1&&x.fiyat<=16)||m[0]||y[0]}if(b.tur==='or')return L.find(m=>m.id==='openrouter/free')||y.find(m=>m.ucretsiz&&m.gorsel)||y.find(m=>m.ucretsiz)||y[0];if(b.tur==='gq')return GQ.map(i=>L.find(m=>m.id===i)).find(Boolean)||y.find(m=>m.gorsel)||y[0];if(b.tur==='an')return y.find(m=>/sonnet/.test(m.id))||y[0];if(b.tur==='oa')return y.find(m=>/terra|mini/.test(m.id))||y[0];return y[0]};
async function kur(tur,o){const b={tur,anahtar:(o.anahtar||'').trim(),url:o.url};const L=await modeller(b),m=o.model?{id:o.model,ad:o.model}:ilk(b,L,o.marka);if(!m)throw Object.assign(Error('bos'),{ne:'Bu hesapta kullanılabilir bir model bulunamadı.'});
  b.model=m.id;b.modelAd=m.id==='openrouter/free'?'Ücretsiz':m.ad;b.marka=m.marka||'';b.t=Date.now();return yaz(b)}

/* ---------- akan yanıt (SSE) ---------- */
async function* satirlar(r){const o=r.body.getReader(),d=new TextDecoder();let k='';for(;;){const {done,value}=await o.read();if(done)break;k+=d.decode(value,{stream:true});let i;while((i=k.search(/\r?\n/))>=0){const s=k.slice(0,i);k=k.slice(i+(k[i]==='\r'?2:1));if(s.startsWith('data:'))yield s.slice(5).trim()}}if(k.startsWith('data:'))yield k.slice(5).trim()}
/* ücretsiz modeller dolu, kapalı ya da çok yavaşsa sıradakine geçilir. Ekrana yazı gelmeye başladıysa geçilmez. ek: isteğe eklenen ayarlar (kısa düşünme) */
function denemeler(b,foto){
  if(b.tur==='gq'){const L=[...new Set([b.model,...GQ])].filter((m,i)=>!foto||gqGoz(m)||(!i&&!GQ.some(gqGoz)));return(L.length?L:[b.model]).map(m=>({model:m,goz:gqGoz(m),ek:{max_completion_tokens:3000,...(/gpt-oss/.test(m)?{reasoning_effort:'low',include_reasoning:false}:/qwen3/.test(m)?{reasoning_effort:'low',reasoning_format:'hidden'}:{})}}))}
  const R={reasoning:{effort:'low'}};
  if(b.tur==='or'&&b.model==='openrouter/free')return[{model:UCR[0],ek:{models:UCR,...R}},{model:UCR[1],ek:{models:UCR.slice(1),...R}},{model:UCR[2],ek:{}}];
  if(b.tur==='or'&&/:free$/.test(b.model))return[{model:b.model,ek:R},{model:b.model,ek:{},yalniz400:1}];
  return[{model:b.model,ek:{}}]}
async function sor(b,o){const D=denemeler(b,!!((o.mesajlar[o.mesajlar.length-1]||{}).g||[]).length);let son;
  for(let i=0;i<D.length;i++){const d=D[i];if(d.yalniz400&&!(son&&son.kod===400))break;
    const c=new AbortController(),dur=()=>c.abort();if(o.sinyal){if(o.sinyal.aborted)dur();else o.sinyal.addEventListener('abort',dur)}
    let ses=false,gec=false,yazi=false;const sus=()=>{ses=true;clearTimeout(z)},z=setTimeout(()=>{if(!ses&&i<D.length-1&&!D[i+1].yalniz400){gec=true;c.abort()}},12000);
    try{return await tek({...b,model:d.model},{...o,sinyal:c.signal,canli:sus,goz:d.goz!==false,ek:d.ek,parca:p=>{yazi=true;o.parca(p)}})}
    catch(e){if(yazi||(e.name==='AbortError'&&!gec)||(!gec&&e.kod===undefined)||[401,402].includes(e.kod))throw e;son=gec?hataYap(529,'zaman aşımı'):e}
    finally{clearTimeout(z);if(o.sinyal)o.sinyal.removeEventListener('abort',dur)}}
  throw son}
/* mesajlar: [{r:'u'|'a', t:yazı, g:[veri adresi]}]; parca(yazı) her yeni parçada çağrılır. Döner: {metin, kesildi} */
async function tek(b,{sistem,mesajlar,sinyal,parca,dusun,canli,goz,ek:EK}){
  if(!goz)mesajlar=mesajlar.map(m=>m.g?{r:m.r,t:m.t||'(fotoğraf)'}:m);
  let yol,g;const G=u=>{const m=/^data:([^;]+);base64,(.*)$/.exec(u);return m&&{tip:m[1],v:m[2]}};
  if(b.tur==='an'){yol='/messages';g={model:b.model,max_tokens:8000,system:sistem,stream:true,messages:mesajlar.map(m=>({role:m.r==='u'?'user':'assistant',content:[...(m.g||[]).map(G).filter(Boolean).map(x=>({type:'image',source:{type:'base64',media_type:x.tip,data:x.v}})),{type:'text',text:m.t||'Fotoğrafa bak.'}]}))}}
  else if(b.tur==='oa'){yol='/responses';g={model:b.model,instructions:sistem,stream:true,store:false,input:mesajlar.map(m=>m.r==='u'?{role:'user',content:[...(m.g||[]).map(u=>({type:'input_image',image_url:u})),{type:'input_text',text:m.t||'Fotoğrafa bak.'}]}:{role:'assistant',content:[{type:'output_text',text:m.t}]})}}
  else{yol='/chat/completions';g={model:b.model,stream:true,...EK,messages:[{role:'system',content:sistem},...mesajlar.map(m=>m.r==='u'?{role:'user',content:(m.g||[]).length?[{type:'text',text:m.t||'Fotoğrafa bak.'},...m.g.map(u=>({type:'image_url',image_url:{url:u}}))]:m.t}:{role:'assistant',content:m.t})]}}
  const r=await iste(b,yol,{method:'POST',body:JSON.stringify(g),signal:sinyal});let metin='',kesildi=false;const ek=t=>{if(t){metin+=t;parca(t)}};
  for await(const s of satirlar(r)){if(!s||s==='[DONE]')continue;let j;try{j=JSON.parse(s)}catch(e){continue}canli();
    if(b.tur==='an'){if(j.type==='error')throw hataYap(j.error&&j.error.type==='overloaded_error'?529:500,j.error&&j.error.message);if(j.type==='content_block_delta'){if(j.delta.type==='text_delta')ek(j.delta.text);else dusun&&dusun()}if(j.type==='message_delta'&&j.delta)kesildi=j.delta.stop_reason==='max_tokens'}
    else if(b.tur==='oa'){if(j.type==='response.output_text.delta')ek(j.delta);else if(j.type==='response.refusal.delta')ek(j.delta);else if(j.type==='response.failed'||j.type==='error'){const e=(j.response&&j.response.error)||j.error||j;throw hataYap(/rate|quota/.test(e.code||'')?429:500,e.message)}else if(j.type==='response.incomplete')kesildi=true;else if(/reasoning/.test(j.type||''))dusun&&dusun()}
    else{if(j.error)throw hataYap(+j.error.code||500,j.error.message);const c=j.choices&&j.choices[0];if(!c)continue;if(c.delta){if(c.delta.content)ek(c.delta.content);else if(c.delta.reasoning||c.delta.reasoning_content)dusun&&dusun()}if(c.finish_reason==='length')kesildi=true}}
  if(!metin)throw hataYap(500,'boş yanıt');return{metin,kesildi}}
/* çıkışta bu cihazdaki bağlantı silinir (ortak bilgisayarlar için) */
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#out'))sil()},true);
return{SAG,oku,yaz,sil,orBasla,orBitir,donus:!!donus,modeller,kur,sor,seviye,al,koy,at,kim}
})();
