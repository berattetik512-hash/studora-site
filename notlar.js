/* Studora: Notlar
   Liste (#notlar): arama, ders süzgeci, sabitlenenler, tekrar zamanı gelen notlar.
   Not sayfası (#not): okuma, yazma ve "Kapat ve hatırla". Yazılan kendiliğinden kaydolur: önce cihazda taslak, sonra S.nt.
   Taslak, kayıt sunucuya ulaşınca silinir; sayfa kapanırsa ya da kayıt başka cihazla çakışırsa oradan geri gelir.
   Veri: S.nt = [{i, s:ders, tp:'ders.sıra', k:tür, ti:başlık, b:metin, t:son yazılış, pin?, r?:{n:aşama, d:sonraki tekrar}}]
   Metnin kuralları not-metin.js'te (testli), görünüm notlar.css'te. */
(()=>{
const kok=$('#ntlist'),M=window.notMetin,O=window.defterOrtak;if(!kok||!M||!O)return;
const {dg,qcol,duz,dersAd,cubuk}=O,EN=12000,TUR=['Not','Özet','Formül','Yanlış'];
const SAB={1:['# Ana fikir\n\n\n# Bilmem gerekenler\n• \n\n# Karıştırdıklarım\n• ',12],2:['$$\n\n# Ne zaman kullanılır\n',1],3:['# Soru\n\n\n# Doğrusu\n\n\n# Neden kaçırdım\n',7]};
const IK={
 alti:'M6 4v7a6 6 0 0 0 12 0V4M4 21h16',ustu:'M17 6C14 2 6 4 7 8c.4 1.7 2 2.4 5 3.6M4 12h16M16 14c4 5-5 9-10 4',
 renk:'M5 16l6-12h2l6 12M8 11h8',geri:'M9 5 3 11l6 6M4 11h10q6 0 6 6v2',ileri:'M15 5l6 6-6 6M20 11H10q-6 0-6 6v2',
 ara:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.300-4.300',arti:'M12 5v14M5 12h14',carpi:'M6 6l12 12M18 6 6 18',pin:'M9 4h6l-1 6 3 3v2H7v-2l3-3ZM12 15v5',cok:'M5 12h.01M12 12h.01M19 12h.01',goz:'M3 3l18 18M10.600 6.100A9.800 9.800 0 0 1 12 6c6 0 9.500 6 9.500 6a16 16 0 0 1-2.900 3.500M6.300 7.700A16 16 0 0 0 2.500 12S6 18 12 18a9.300 9.300 0 0 0 4-.900M9.900 9.900a3 3 0 0 0 4.200 4.200',
 kart:'M8 7h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM3 15V6a2 2 0 0 1 2-2h11',asistan:'M10.500 4.300c.750 4.700 3 6.950 7.700 7.700-4.700.750-6.950 3-7.700 7.700-.750-4.700-3-6.950-7.700-7.700 4.700-.750 6.950-3 7.700-7.700ZM18.700 3.300v4.200M16.600 5.400h4.200',tik:'M5 12.500l4.500 4.500L19 7.500',asagi:'M6 9l6 6 6-6',
 bas:'M6 5v14M18 5v14M6 12h12',madde:'M9 6h11M9 12h11M9 18h11M4.500 6h.01M4.500 12h.01M4.500 18h.01',kutu:'M5 4h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1ZM8 12.200l2.700 2.700L16 9.500',kalin:'M7 5h6a3.500 3.500 0 0 1 0 7H7ZM7 12h7a3.500 3.500 0 0 1 0 7H7Z',vurgu:'M9 14.500 15.500 5l4 3L13 17l-5 1.500ZM4 21h16',formul:'M3 13l3-1 3.500 7L14 5h7'};
const ik=n=>{const e=h('i',{class:'nd-i','aria-hidden':'true'});e.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(n==='cok'?3.4:2)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+IK[n]+'"/></svg>';return e};

/* ---------- veri ---------- */
const nt=()=>S.nt=S.nt||[],bul=i=>nt().find(n=>n.i===i),ders=s=>SUBJ.find(x=>x.id===s);
/* Asistan'ın eski notlarında konunun sırası değil adı yazıyor */
const konu=n=>{const d=ders(n.s),t=n.tp;if(!d||!t)return'';if(/\.\d+$/.test(t))return t.startsWith(d.id+'.')&&d.t[+t.split('.').pop()]?t:'';const i=d.t.indexOf(t);return i<0?'':d.id+'.'+i};
const renk=n=>ders(n.s)?qcol(n.s):'#9a8cff',yerAd=n=>{const k=konu(n);return[ders(n.s)?dersAd(n.s):'Genel',k?tname(k):''].filter(Boolean).join(' › ')};
/* yanlış notunda cevap listede görünmez */
const govde=n=>n.k===3?n.b.split(/^#{1,6}\s*(?:doğrusu|cevap|çözüm).*$/im)[0].replace(/^#{1,6}\s*soru\s*$/im,''):n.b;
const ilk=b=>{for(const s of b.split('\n')){const x=/^\s*#/.test(s)?'':M.duzMetin(s).replace(/^[•☐☑]\s*/,'').trim();if(x)return x}return M.ozet(b,60)};
const adOf=n=>n.ti||ilk(govde(n)).slice(0,70)||'Başlıksız';
const gun=d=>{const f=Math.round((new Date(d+'T12:00')-new Date(today()+'T12:00'))/864e5);return f<=0?'bugün':f===1?'yarın':f+' gün sonra'};
const sirada=()=>S.rpOff?[]:nt().filter(n=>n.r&&n.r.d<=today()).sort((a,b)=>a.r.d.localeCompare(b.r.d));

/* ---------- kayıt ---------- */
let W=null,MOD='oku',KUY=null,sonS=null,tT=0,kT=0,bT=0;   /* W açık notun çalışma kopyası, KUY tekrar sırası */
const TK=()=>'studora_not:'+me();
const tasOku=()=>{try{return JSON.parse(localStorage.getItem(TK()))}catch(e){return null}},tasSil=()=>{clearTimeout(tT);try{localStorage.removeItem(TK())}catch(e){}};
const tasYaz=()=>{if(W)try{localStorage.setItem(TK(),JSON.stringify({i:W.i,ti:W.ti,b:W.b,s:W.s,tp:W.tp,k:W.k,t:Date.now()}))}catch(e){}};
const bos=n=>!n.ti.trim()&&(!n.b.trim()||Object.values(SAB).some(x=>x[0].trim()===n.b.trim()));
const alan=n=>({s:n.s,tp:n.tp,k:n.k,ti:n.ti.trim().slice(0,80),b:n.b.replace(/\s+$/,'').slice(0,EN)});
function yerlestir(i,o){const n=bul(i);n?Object.assign(n,o):nt().push({i,...o})}
/* sunucu kaydı alınca taslak gider */
function bekle(){const s0=S,v0=ver;let n=0;clearInterval(bT);bT=setInterval(()=>{if(S!==s0||++n>300)return clearInterval(bT);if(!dirty&&ver>v0){clearInterval(bT);if(!W||!W.kir)tasSil()}},500)}
function degisti(){W.kir=W.deg=1;durum('');clearTimeout(tT);tT=setTimeout(tasYaz,250);clearTimeout(kT);kT=setTimeout(kaydet,2500)}
function kaydet(){clearTimeout(kT);if(!W||!W.kir||bos(W))return;W.kir=0;yerlestir(W.i,{...alan(W),t:Date.now()});clearTimeout(tT);tasYaz();save();bekle();durum(navigator.onLine===false?'Cihazda kayıtlı':'Kaydedildi');listeCiz()}
function kurtar(){const d=tasOku();if(!d)return;const n=bul(d.i);if(bos(d)||n&&(d.t<=n.t||alan(d).b===n.b&&alan(d).ti===n.ti))return tasSil();yerlestir(d.i,{...alan(d),t:d.t});save();bekle()}
function sil(i){const L=nt(),k=L.findIndex(n=>n.i===i);if(k<0)return;const n=L[k];S.nt=L.filter(x=>x!==n);tasSil();save();listeCiz();
  cubuk('Not silindi',adOf(n),'Geri al',()=>{if(bul(i))return;S.nt=[...nt().slice(0,k),n,...nt().slice(k)];save();listeCiz()})}
/* sayfa arka plana geçerken bekletmeden gönder */
document.addEventListener('visibilitychange',()=>{if(document.hidden&&W&&W.kir){kaydet();if(dirty){clearTimeout(saveT);write()}}});
addEventListener('pagehide',()=>{if(W&&W.kir)tasYaz()});

/* ---------- okuma görünümü ----------
   .gz: kapatılabilecek yer (terimin açıklaması, formülün sağ tarafı, tablo hücresi) · .gb: "Doğrusu" bölümü */
let KT=null;const kt=()=>KT||(KT=new Promise(ok=>{if(window.katex)return ok();const s=h('script',{src:'fonts/katex/katex.min.js'});s.onload=ok;s.onerror=()=>{KT=null};document.head.append(h('link',{rel:'stylesheet',href:'fonts/katex/katex.min.css'}),s)}));
function mat(t,blok){const e=h('span',{class:'nd-f',text:t}),ciz=()=>{try{katex.render(M.formul(t),e,{displayMode:!!blok,throwOnError:false,trust:false,strict:'ignore',maxSize:20,maxExpand:200})}catch(x){e.textContent=t}};window.katex?ciz():kt().then(ciz);return e}
const ic=(L,e)=>{L.forEach(p=>e.append(p.t==='m'?p.x:p.t==='r'?ic(p.c,h('span',{'data-ton':p.renk})):(p.t==='a'||p.t==='v')&&p.renk?ic(p.c,h(p.t==='a'?'u':'mark',{['data-'+(p.t==='a'?'ciz':'fon')]:p.renk})):p.t==='f'?mat(p.x,p.b):p.t==='o'?h('code',{text:p.x}):p.t==='l'?h('a',{href:p.u,target:'_blank',rel:'noopener noreferrer nofollow',text:p.x}):ic(p.c,h({a:'u',k:'strong',v:'mark',e:'em',u:'s'}[p.t]))));return e};
function esit(f,e,blok){const x=!/\\begin/.test(f)&&M.esitlik(f);x?e.append(mat(x[0]+' =',blok),' ',h('span',{class:'gz'},mat(x[1],blok))):e.append(mat(f,blok));return e}
function satir(x,e,k){const tek=/^\$\$?([^$]+)\$\$?$/.exec(x.trim()),f=tek?{on:'',f:tek[1],son:''}:k===2&&M.formulMu(x);
  if(f){if(f.on)e.append(h('b',{text:f.on}));esit(f.f,e);if(f.son)e.append(' '+f.son);return e}
  const t=M.terim(x);if(t){e.append(ic(M.soz(t.bas),h('b')),' ',ic(M.soz(t.son),h('span',{class:'gz'})));return e}return ic(M.soz(x),e)}
function kur(n){const K=h('div',{class:'nd-oku'});let cevap=false;
  const li=L=>h(L[0].no?'ol':'ul',{},L.filter(o=>o.x.trim()||o.c.length).map(o=>{const e=h('li',o.no?{value:o.no}:{});
    if(o.k){e.className='kt'+(o.k===2?' d':'');e.append(dg('nd-kt',{'data-n':o.n,'aria-pressed':String(o.k===2),'aria-label':M.duz(o.x)},ik('tik')),ic(M.soz(o.x),h('span')))}else satir(o.x,e,n.k);if(o.c.length)e.append(li(o.c));return e}));
  M.bloklar(n.b).forEach(b=>{let e;
    if(b.t==='bas'){cevap=M.CEVAP.test(M.duz(b.x));e=ic(M.soz(b.x),h(b.d===1?'h2':'h3'))}
    else if(b.t==='liste')e=li(b.m);
    else if(b.t==='tablo')e=h('div',{class:'nd-tb'},h('table',{},b.r.map((r,i)=>h('tr',{},r.map((c,j)=>h(b.bas&&!i?'th':'td',{},ic(M.soz(c),h('span',j&&!(b.bas&&!i)&&c?{class:'gz'}:{}))))))));
    else if(b.t==='mat')e=esit(b.x,h('div',{class:'nd-mb'}),true);
    else if(b.t==='kod')e=h('pre',{text:b.x});else if(b.t==='cizgi')e=h('hr');
    else{const L=b.s.filter(s=>!/^[•*-]$/.test(s.x));if(!L.length)return;e=h(b.t==='alinti'?'blockquote':'p',{},L.map(s=>satir(s.x,h('span',{class:'nd-s'}),n.k)))}
    if(cevap&&b.t!=='bas')e.classList.add('gb');K.append(e)});
  if(!K.childElementCount)K.append(h('p',{class:'nd-bos',text:'Bu sayfa boş. Yazmak için Düzenle’ye dokun.'}));return K}
/* vurguladığın yerler; yoksa açıklamalar ve cevaplar; o da yoksa başlıkların altındaki her şey kapanır */
function kapananlar(K){let L=[...K.querySelectorAll('mark')];if(L.length)return L;L=[...K.querySelectorAll('.gb,.gz')].filter(x=>x.matches('.gb')||!x.closest('.gb'));
  return L.length>1||L.length&&K.querySelectorAll('li,.nd-s').length<4?L:[...K.children].flatMap(e=>/^[UO]L$/.test(e.tagName)?[...e.children]:/^(H\d|HR)$/.test(e.tagName)||e.matches('.nd-bos')?[]:[e])}

/* listedeki kartta notun ilk satırları: renkler ve vurgular görünür, formül düz yazı kalır */
function onizle(n){const e=h('span',{class:'ntl-oz'}),son=(L,k)=>{L.forEach(p=>k.append(p.c?son(p.c,p.t==='r'?h('span',{'data-ton':p.renk}):p.t==='a'?h('u',p.renk?{'data-ciz':p.renk}:{}):p.t==='v'?h('mark',p.renk?{'data-fon':p.renk}:{}):h({k:'b',e:'em',u:'s'}[p.t]||'span')):p.x));return k};
  let atla=n.ti?'':ilk(govde(n)),say=0;
  for(const s of govde(n).split('\n')){if(/^\s*(?:#{1,6}\s|\x60\x60\x60|\|?\s*:?-{2,})/.test(s))continue;const x=s.replace(/^\s*(?:>\s?|(?:[-*+•–]\s+)?\[[ xX✓]?\]\s+|[-*+•–☐☑✓]\s+|\d{1,3}[.)]\s+)/,'').replace(/^\s*\$\$\s*$/,'').trim();if(!x)continue;
    if(atla&&M.duz(x)===atla){atla='';continue}e.append(son(M.soz(x),h('span')));if(++say>5)break}
  return say?e:null}

/* ---------- not sayfası ---------- */
const P=h('div',{class:'pg hide',id:'p-not'});$('#app .nav').before(P);PG.push('not');DEEP.push('not');
let geldi='notlar',icten=false,yer=0,govE=null,altE=null,yazE=null,MS=[];
const durum=t=>{const e=P.querySelector('.nd-dur');if(e)e.textContent=t};
const yukle=n=>{W={i:n.i,ti:n.ti||'',b:n.b||'',s:ders(n.s)?n.s:'',tp:konu(n),k:+n.k||0};try{sessionStorage.setItem('studora_not',n.i)}catch(e){}};
/* sayfa hemen açılır: iPhone klavyeyi yalnızca dokunuş sürerken odaklanan kutuda açıyor */
function goster(){const y=curP!=='not';if(y)geldi=curP||'notlar';ciz();if(y){yer=$('#p-notlar').scrollTop;icten=true;location.hash='not';route()}if(MOD==='yaz')(W.b||W.ti?yazE:P.querySelector('.nd-ad')).focus({preventScroll:true})}
/* düzenleyici (not-pm.js) açılıştan hemen sonra iner; daha inmediyse beklenir */
const pmBekle=f=>{if(window.StudoraPM)return false;pmYukle().then(f,()=>toast('Not düzenleyicisi inmedi, internetini kontrol et'));return true};
function ac(i,mod,kuy){if(mod==='yaz'&&pmBekle(()=>ac(i,mod,kuy)))return;const n=bul(i);if(!n)return toast('Bu not artık yok');cik();yukle(n);MOD=mod||'oku';KUY=kuy||null;goster()}
function yeni(o={}){if(pmBekle(()=>yeni(o)))return;cik();const r=S.run&&ders(S.rs)?{s:S.rs,tp:S.rt||''}:{s:F||'',tp:FK||''};   /* sayaç çalışıyorsa o ders, yoksa listede seçili olan */
  yukle({i:'n'+Date.now().toString(36)+Math.random().toString(36).slice(2,4),ti:'',b:'',k:0,...r,...o});MOD='yaz';KUY=null;goster();if(o.k)sablon(o.k)}
function cik(){if(!W)return;const w=W;if(bos(w)){tasSil();clearTimeout(kT);W=null;if(w.deg&&bul(w.i))sil(w.i)}else{kaydet();W=null}if(yazE){yazE.editor.kapat();yazE=null}KUY=null}
const don=()=>{icten?history.back():go('notlar')};
addEventListener('popstate',()=>{if(curP==='not'&&location.hash==='#'+geldi)window.__duoDir=-1});
{const rt=route;route=function(f){const o=curP;if(o==='not'&&location.hash!=='#not')cik();rt(f);const v=curP==='not';document.documentElement.classList.toggle('in-not',v);
  if(v&&!W&&S){let n=null;try{n=bul(sessionStorage.getItem('studora_not'))}catch(e){}if(n){yukle(n);MOD='oku';ciz()}else{history.replaceState(null,'','#notlar');rt(f)}}
  if(o==='not'&&!v){icten=false;if(curP==='notlar'){listeCiz();$('#p-notlar').scrollTop=yer}}}}
const etiket=()=>{const n=bul(W.i);return h('span',{},[yerAd(W)+(W.k?', '+TUR[W.k]:''),...(MOD!=='yaz'&&n&&n.r?[h('small',{text:'Tekrar '+gun(n.r.d)})]:[])])};
function etCiz(){P.style.setProperty('--c',renk(W));const e=P.querySelector('.nd-et');if(e)e.replaceChildren(h('i'),etiket(),ik('asagi'))}
function ciz(){const yz=MOD==='yaz',n=bul(W.i),geri=dg('bk',{onclick:()=>MOD==='sina'&&!KUY?mod('oku'):don()});geri.innerHTML='<i>'+svg('back')+'</i>'+({konu:'Konular',tekrar:'Tekrar',home:'Ana Sayfa'}[geldi]||'Notlar');if(yazE)yazE.editor.kapat();yazE=null;
  const et=dg('nd-et',{'aria-label':'Ders, konu ve tür',onclick:bilgi});govE=h('div',{class:'nd-gov'+(yz?' yz':'')});altE=h('footer',{class:'nd-alt'});
  P.replaceChildren(h('header',{class:'nd-ust'},[geri,h('span',{class:'nd-dur',role:'status',text:KUY?(KUY.top-KUY.length)+' / '+KUY.top:''}),...(yz||MOD==='sina'?[]:[dg('nd-ig'+(n&&n.pin?' on':''),{'aria-label':n&&n.pin?'Sabitlemeyi kaldır':'Sabitle',onclick:sabit},ik('pin')),dg('nd-ig',{'aria-label':'Not seçenekleri',onclick:menu},ik('cok'))]),...(MOD==='sina'?[]:[dg('tb b',{onclick:()=>mod(yz?'oku':'yaz')},yz?'Bitti':'Düzenle')])]),govE,altE);
  if(yz){const c=document.querySelector('.sq-nudge');if(c)c.remove();yazCiz(et)}else{const K=kur(W);govE.append(h('div',{class:'nd-ic'},[et,h('h1',{text:adOf(W)}),K]));govE.onclick=dokun;MOD==='sina'?sinaKur(K):okuAlt()}
  etCiz()}
function mod(m){if(m==='yaz'&&pmBekle(()=>W&&mod(m)))return;const o=govE?(yazE||govE):null,p=o?o.scrollTop/Math.max(1,o.scrollHeight-o.clientHeight):0;kaydet();if(m==='oku'&&bos(W))return don();MOD=m;ciz();const y=yazE||govE;if(m!=='sina')y.scrollTop=p*(y.scrollHeight-y.clientHeight);
  if(yazE){yazE.focus({preventScroll:true});if(!p)yazE.editor.son()}else studoraMotion.reveal(govE.firstChild)}
const alt3=(i,t,f,c)=>dg(c||'',{onclick:f},ik(i),h('span',{text:t}));
function okuAlt(){altE.className='nd-alt oku';altE.append(h('div',{class:'nd-kap'},[alt3('goz','Kapat ve hatırla',()=>mod('sina'),'ana'),alt3('kart','Karta çevir',kartSec),...(window.asistanSor?[alt3('asistan','Asistana sor',asistan)]:[])]))}
function dokun(e){const k=e.target.closest('.nd-kt');if(MOD==='sina'){const x=e.target.closest('.kp')||(e.target.closest('li,.nd-s,tr,.nd-mb')||P).querySelector(':scope .kp');if(x&&!e.target.closest('a')&&(x.contains(e.target)||e.target.closest('li,.nd-s,tr,.nd-mb')))acil(x);return}
  if(k){const n=bul(W.i);if(!n)return;W.b=n.b=M.kutuCevir(n.b,+k.dataset.n);save();const d=k.parentNode.classList.toggle('d');k.setAttribute('aria-pressed',String(d));listeCiz()}}
function sabit(){const n=bul(W.i);if(!n)return;n.pin?delete n.pin:n.pin=1;save();ciz();listeCiz();toast(n.pin?'Not başa sabitlendi':'Sabitleme kaldırıldı')}
function menu(){const n=bul(W.i);if(!n)return;openSheet(c=>{const b=(t,f,r)=>h('button',{class:'ab'+(r?' red':''),text:t,onclick:()=>{c();setTimeout(f,RM?60:300)}});
  return[h('div',{class:'ag'},[b(n.r?'Tekrardan çıkar':'Tekrar takvimine ekle',()=>{if(n.r){delete n.r;toast('Tekrardan çıkarıldı')}else{n.r={n:0,d:addD(today(),INT[0])};toast('Yarın tekrar soracağız')}save();ciz();listeCiz()}),b('Paylaş ya da kopyala',paylas),b('Notu sil',()=>{const i=W.i;W=null;don();sil(i)},true)]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))]},'act')}
async function paylas(){const t=adOf(W)+'\n\n'+M.duzMetin(W.b);try{if(navigator.share&&matchMedia('(hover:none)').matches)return await navigator.share({title:adOf(W),text:t});await navigator.clipboard.writeText(t);toast('Not kopyalandı')}catch(e){if(e.name!=='AbortError')toast('Kopyalanamadı')}}
function bilgi(){openSheet(c=>{const o=(v,t)=>h('option',{value:v,text:t}),ds=h('select',{},[o('','Genel'),...mine().map(s=>o(s.id,dersAd(s.id)))]),tp=h('select'),kd=h('select',{},TUR.map((t,i)=>o(i,t)));
  const dol=()=>{const d=ders(ds.value);tp.replaceChildren(o('','Konu seçme'),...(d?d.t.map((t,i)=>o(d.id+'.'+i,t)):[]))};if(W.s&&![...ds.options].some(x=>x.value===W.s))ds.append(o(W.s,dersAd(W.s)));ds.value=W.s;dol();tp.value=W.tp;kd.value=W.k;ds.onchange=dol;
  return[shd(c,'Ders ve konu',()=>{W.s=ds.value;W.tp=tp.value;W.k=+kd.value;c();degisti();kaydet();MOD==='yaz'?etCiz():ciz()},'Tamam'),h('div',{class:'grp'},[['Ders',ds],['Konu',tp],['Tür',kd]].map(([t,e])=>h('label',{class:'row fr'},[h('span',{text:t}),e])))]})}
const ASK=[['Kısaca özetle','Aşağıdaki notumu en önemli noktalarıyla kısaca özetle.'],['Bu nottan test yap','Aşağıdaki notumdan 5 soruluk bir test hazırla.'],['Eksiğimi ve yanlışımı bul','Aşağıdaki notumda yanlış ya da eksik bir bilgi var mı? Varsa kısaca söyle.']];
function asistan(){openSheet(c=>[h('div',{class:'ag'},ASK.map(([t,p])=>h('button',{class:'ab',text:t,onclick:()=>{const m=p+'\n\n'+adOf(W)+' ('+yerAd(W)+')\n'+W.b.slice(0,3500);c();setTimeout(()=>asistanSor(m,true),RM?60:380)}}))),h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}

/* ---------- Kapat ve hatırla ---------- */
function sinaKur(K){MS=kapananlar(K);MS.forEach(e=>{e.classList.add('kp');e.tabIndex=0;e.setAttribute('role','button');e.setAttribute('aria-label','Kapalı. Hatırla, sonra açmak için dokun')});
  if(!MS.length){MOD='oku';toast('Önce bu nota bir şeyler yaz');return ciz()}sinaAlt()}
function acil(e){if(!e)return;e.classList.remove('kp');['role','aria-label','tabindex'].forEach(a=>e.removeAttribute(a));sinaAlt()}
function sinaAlt(){const L=MS.filter(e=>e.classList.contains('kp')),n=MS.length-L.length;altE.className='nd-alt sina';altE.style.setProperty('--p',n/MS.length*100+'%');
  altE.replaceChildren(h('i',{class:'nd-iler'}),h('div',{class:'nd-dug'},L.length?[dg('nd-ig',{'aria-label':'Bitir',onclick:()=>KUY?don():mod('oku')},ik('carpi')),dg('btn',{onclick:()=>{const s=L[1];acil(L[0]);if(s)s.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'})}},'Sıradakini aç ',h('small',{text:n+' / '+MS.length})),dg('nd-hep',{onclick:()=>{L.forEach(e=>e.classList.remove('kp'));sinaAlt()}},'Hepsi')]
    :[dg('btn ghost',{onclick:()=>sonuc(false)},'Zorlandım'),dg('btn',{onclick:()=>sonuc(true)},'Hatırladım')]))}
/* aralıklar Tekrar sayfasıyla aynı: 1, 3, 7, 14, 30 gün */
function sonuc(iyi){const n=bul(W.i);if(!n)return don();const k=iyi?(n.r?n.r.n:0)+1:0;let m;if(k>=INT.length){delete n.r;m='Bu not aklında. Tekrar listesinden çıktı'}else{n.r={n:k,d:addD(today(),INT[k])};m=k?INT[k]+' gün sonra yeniden soracağız':'Yarın yeniden soracağız'}
  save();listeCiz();if(KUY){while(KUY.length){const y=bul(KUY.shift());if(y){yukle(y);ciz();studoraMotion.reveal(govE.firstChild);return}}toast('Bugünkü notların tamam');return don()}toast(m);mod('oku')}
const basla=()=>{const L=sirada().map(n=>n.i);if(!L.length)return;const i=L.shift();L.top=L.length+1;ac(i,'sina',L)};
P.addEventListener('keydown',e=>{if(MOD!=='sina'||SHX.st.length||!/^(?: |Enter|ArrowRight)$/.test(e.key))return;const x=e.target.closest('.kp');if(x||!e.target.closest('button')){e.preventDefault();acil(x||MS.find(z=>z.classList.contains('kp')))}});

/* ---------- karta çevirme ---------- */
function kartSec(){const L=M.ciftler(W.b,W.k,W.ti);if(!L.length)return openSheet(c=>[h('div',{class:'ag'},h('div',{class:'at',text:'Bu notta karta dönüşecek satır yok. “Terim: açıklaması” biçiminde yaz ya da önemli yerleri vurgula, gerisini Studora yapar.'})),h('div',{class:'ag'},h('button',{class:'ab b',text:'Anladım',onclick:c}))],'act');
  openSheet(c=>{const K=L.map(([q,a])=>{const i=h('input',{type:'checkbox'});i.checked=true;i.onchange=yaz;return h('label',{class:'ntl-kr'},[i,h('span',{},[h('b',{text:q}),h('small',{text:a})])])}),b=h('button',{type:'button',class:'btn',onclick:()=>{const s=L.filter((x,i)=>K[i].firstChild.checked);c();const r=kartKoy(s,{tid:W.tp,ad:adOf(W)});setTimeout(()=>r.n?cubuk(r.n+' kart eklendi',r.ad,'Kartlığı aç',()=>setAc(r.i)):toast('Bu kartlar zaten Kartlıkta'),RM?60:300)}});
    function yaz(){const n=K.filter(x=>x.firstChild.checked).length;b.textContent=n+' kartı Kartlığa ekle';b.disabled=!n}yaz();return[h('div',{class:'sh'},[h('span'),h('b',{text:'Karta çevir'}),h('button',{class:'tb b',text:'Kapat',onclick:c})]),h('div',{class:'ntl-krl'},K),b]})}

/* ---------- yazma ---------- */
const ARAC=[['kalin','Kalın'],['alti','Altını çiz'],['ustu','Üstünü çiz'],['renk','Yazı rengi'],['vurgu','Vurgula'],['cok','Diğer araçlar']];
const EK=[['bas','Başlık'],['madde','Madde'],['kutu','Yapılacak'],['formul','Formül'],['geri','Geri al'],['ileri','Yinele']];
const TON=[['0','Varsayılan'],['k','Kırmızı'],['t','Turuncu'],['y','Yeşil'],['m','Mavi'],['l','Mor'],['p','Pembe']];
const FON=[['s','Sarı'],['y','Yeşil'],['m','Mavi'],['p','Pembe'],['t','Turuncu'],['l','Mor'],['0','Ders rengi']];
/* çizginin ve fosforun son seçilen rengi bu cihazda hatırlanır */
const RK={alti:'studora_ciz',vurgu:'studora_fon'};
const sonRenk=k=>{let v=null;try{v=localStorage.getItem(RK[k])}catch(e){}return (k==='alti'?TON:FON).some(x=>x[0]===v)?v:k==='alti'?'0':'s'};
const renkTut=(k,v)=>{try{localStorage.setItem(RK[k],v)}catch(e){}};
function araclar(t){
  const grup=(ad,cls)=>h('div',{class:cls,role:'group','aria-label':ad});
  const kap=grup('Metin biçimi','nd-panel'),ana=grup('Biçimlendirme','nd-ar'),
    palet=grup('Yazı rengi','nd-ar nd-palet'),cizgi=grup('Çizgi rengi','nd-ar nd-palet nd-cizgi'),fosfor=grup('Vurgu rengi','nd-ar nd-palet nd-fosfor'),ek=grup('Ek araçlar','nd-ar nd-ek');
  const dugmeler=new Map();
  function goster(k){
    for(const [id,el] of [['renk',palet],['alti',cizgi],['vurgu',fosfor],['cok',ek]]){
      el.hidden=k!==id;
      dugmeler.get(id).setAttribute('aria-expanded',String(!el.hidden))
    }
  }
  function bas(k){
    if(k==='renk'||k==='cok')return goster(dugmeler.get(k).getAttribute('aria-expanded')==='true'?null:k);
    /* çizgi ve vurgu: son renkle hemen uygulanır, renkler altında açılır; başka renge dokununca aynı yer boyanır */
    if(k==='alti'||k==='vurgu'){
      if(dugmeler.get(k).getAttribute('aria-expanded')==='true')return goster(null);
      return goster(t.editor.boya(k)?k:null)
    }
    goster(null);
    t.editor.yap(k)
  }
  for(const [liste,grup] of [[ARAC,ana],[EK,ek],[TON,palet]]){
    for(const [k,ad] of liste){
      const renk=grup===palet;
      const btn=dg('nd-'+(renk?'ton':k),{'aria-label':ad,title:ad,onclick:()=>bas(k)},renk?h('i',{'data-ton':k}):ik(k));
      dugmeler.set(k,btn);grup.append(btn)
    }
  }
  const boyalar=[];
  for(const [k,liste,grup] of [['alti',TON,cizgi],['vurgu',FON,fosfor]]){
    for(const [ton,ad] of [...liste,['','Kaldır']]){
      const btn=dg('nd-boya',{'aria-label':ad,title:ad,onclick:()=>{t.editor.boya(k,ton);if(ton)renkTut(k,ton);else goster(null)}},
        ton?h('i',{[k==='alti'?'data-ciz':'data-fon']:ton,text:'a'}):ik('carpi'));
      if(ton)boyalar.push([k,ton,btn]);grup.append(btn)
    }
  }
  kap.append(palet,cizgi,fosfor,ek,ana);goster(null);
  kap.guncelle=({aktif,ton,boya})=>{
    for(const k of ['kalin','alti','ustu','vurgu'])dugmeler.get(k).setAttribute('aria-pressed',String(aktif(k)));
    for(const [k] of TON)dugmeler.get(k).setAttribute('aria-pressed',String(k===ton));
    dugmeler.get('renk').dataset.ton=ton;
    for(const [k,r,btn] of boyalar)btn.setAttribute('aria-pressed',String(boya(k)===r));
    dugmeler.get('alti').dataset.ciz=boya('alti')??sonRenk('alti');
    dugmeler.get('vurgu').dataset.fon=boya('vurgu')??sonRenk('vurgu')
  };
  t.addEventListener('pointerdown',()=>goster(null));
  t.addEventListener('input',()=>goster(null));
  return kap
}
const TUS=[['a/b','/'],['xⁿ','^'],['xₙ','_'],['√','√()',1],['( )','()',1],['×',' × '],['±',' ± '],['≤',' ≤ '],['≥',' ≥ '],['≠',' ≠ '],['→',' -> '],['π','π'],['α','α'],['β','β'],['θ','θ'],['Δ','Δ'],['∞','∞'],['°','°'],['∑','∑'],['∫','∫']];
function yazCiz(et){const ad=h('input',{class:'nd-ad',type:'text',placeholder:'Başlık',maxlength:'80',value:W.ti,'aria-label':'Başlık',autocomplete:'off',enterkeyhint:'next'}),t=yazE=h('div',{class:'nd-yaz nd-oku','data-hint':'Notunu yaz, biçimlendirmek için metni seç…'});
  const sab=h('div',{class:'nd-sab'},[1,2,3].map(k=>dg('',{onclick:()=>sablon(k)},{1:'Konu özeti',2:'Formül',3:'Yanlış sorum'}[k]))),
    on=h('div',{class:'nd-on','aria-live':'polite'}),ar=araclar(t),say=h('small'),
    ts=h('div',{class:'nd-ts hscroll'},[...TUS.map(([a,x,o])=>dg('',{onclick:()=>t.editor.simge(x,o)},a)),dg('tm',{onclick:()=>t.editor.simge('')},'Tamam')]);
  govE.append(h('div',{class:'nd-kagit'},[h('div',{class:'nd-bilgi'},[et,say]),ad,t]));
  altE.className='nd-alt yaz';altE.append(sab,on,ar,ts);
  for(const k of ['pointerdown','mousedown'])altE.addEventListener(k,e=>e.preventDefault());
  function guncelle(metin){
    if(metin!=null){W.b=metin;degisti()}
    const d=t.editor.durum();
    ar.guncelle(d);sab.hidden=!d.bos;t.classList.toggle('nd-bos-yazi',d.bos);
    if(metin!==null){
      const n=M.duzMetin(W.b).match(/\S+/g)?.length||0;
      say.textContent=W.b.length>EN-500?(EN-W.b.length)+' karakter kaldı':n+' kelime'
    }
    altE.classList.toggle('fr',d.formul!=null);
    if(d.formul!=null&&on.x!==d.formul)on.replaceChildren(d.formul.trim()?mat(d.formul):'Düz yaz, düzgün görünür: a^2 + b^2, x/2, H2SO4');
    on.x=d.formul
  }
  ad.oninput=()=>{W.ti=ad.value;degisti()};
  ad.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();t.focus()}};
  t.editor=zenginNot(t,W.b,guncelle);guncelle()
}
function sablon(k){if(!yazE||W.b)return;W.k=k;yazE.editor.sablon(k);etCiz()}
/* Kaydedilen metin ile düzenleyici arasında yalnızca açılışta ve kayıtta dönüşüm yapılır. */
function zenginNot(t,ilkMetin,guncelle){
  const {Schema,Slice,EditorState,EditorView,TextSelection,history,undo,redo,closeHistory,keymap,baseKeymap,toggleMark}=StudoraPM;
  const isaret={v:'vurgu',k:'kalin',a:'alti',u:'ustu',e:'egik',r:'renk',o:'kod',f:'formul',l:'bag'};
  const cift={vurgu:'==',kalin:'**',alti:'++',ustu:'~~',egik:'*',kod:'\x60'};
  const basit=tag=>({toDOM:()=>[tag,0]});
  const boyali=(tag,ad)=>({attrs:{ton:{default:'0'}},toDOM:m=>[tag,m.attrs.ton==='0'?{}:{[ad]:m.attrs.ton},0]});
  const schema=new Schema({
    nodes:{doc:{content:'paragraph+'},text:{group:'inline'},
      paragraph:{content:'inline*',group:'block',attrs:{prefix:{default:''}},toDOM:n=>{
        const x=n.attrs.prefix.trim(),bas=x.startsWith('#'),kutu=x.includes('[');
        const simge=bas?'':kutu?(/[xX✓]/.test(x)?'☑':'☐'):/^[-*+•–]$/.test(x)?'•':x;
        return ['div',{class:bas?'nd-baslik':simge?'nd-madde':'','data-simge':simge,
          style:'margin-inline-start:'+Math.min(100,n.attrs.prefix.match(/^\s*/)[0].length*8)+'px'},0]
      }}},
    marks:{vurgu:boyali('mark','data-fon'),kalin:basit('strong'),alti:boyali('u','data-ciz'),ustu:basit('s'),egik:basit('em'),
      renk:{attrs:{ton:{}},toDOM:m=>['span',{'data-ton':m.attrs.ton},0]},
      bag:{attrs:{url:{}},toDOM:()=>['span',{class:'nd-url'},0]},
      kod:basit('code'),formul:{attrs:{ayrac:{default:'$'}},toDOM:()=>['span',{class:'nd-math'},0]}}
  });
  const tip=schema.marks,orijinal=new WeakMap();
  function oku(metin){
    let kod=false;
    const satirlar=metin.split('\n').map(x=>{
      const dugumler=[],sinir=/^\s*\x60\x60\x60/.test(x);
      const prefix=kod||sinir?'':x.match(/^\s*(?:#{1,6}|(?:[-*+•]\s+)?\[[ xX✓]?\]|[-*+•–>]|\d{1,3}[.)])\s+/)?.[0]||'';
      function ekle(L,stiller){
        for(const p of L){
          const tur=isaret[p.t];
          let liste=stiller;
          if(tur){
            const a=p.t==='r'||p.renk?{ton:p.renk}:p.t==='l'?{url:p.u}:p.t==='f'?{ayrac:p.ham.startsWith('\\(')?'\\(':p.b?'$$':'$'}:null;
            liste=tip[tur].create(a).addToSet(stiller)
          }
          if(p.c)ekle(p.c,liste);
          else if(p.x)dugumler.push(schema.text(p.x,liste))
        }
      }
      if(kod||sinir){if(x)dugumler.push(schema.text(x))}
      else ekle(M.soz(x.slice(prefix.length)),[]);
      if(sinir)kod=!kod;
      const n=schema.nodes.paragraph.create({prefix},dugumler);
      orijinal.set(n,x);return n
    });
    return schema.nodes.doc.create(null,satirlar)
  }
  function ayrac(m,son){
    const k=m.type.name,a=m.attrs;
    if(k==='renk')return '{'+(son?'/':'')+a.ton+'}';
    if((k==='alti'||k==='vurgu')&&a.ton!=='0')return '{'+(son?'/':'')+k[0]+a.ton+'}';
    if(k==='formul')return son&&a.ayrac==='\\('? '\\)':a.ayrac;
    if(k==='bag')return son?']('+a.url+')':'[';
    return cift[k]
  }
  // Ortak stilleri açık tut. İç içe seçimler değiştiğinde boşlukları dışarıda bırak.
  function yaz(n){
    if(orijinal.has(n))return orijinal.get(n);
    let metin=n.attrs.prefix,acik=[],bos='';
    function gec(liste){
      let i=0;
      while(i<acik.length&&i<liste.length&&acik[i].eq(liste[i]))i++;
      for(let j=acik.length-1;j>=i;j--)metin+=ayrac(acik[j],true);
      metin+=bos;bos='';
      for(let j=i;j<liste.length;j++)metin+=ayrac(liste[j],false);
      acik=liste
    }
    n.forEach(d=>{
      const x=d.text;
      if(!x.trim()){bos+=x;return}
      bos+=x.match(/^\s*/)[0];gec(d.marks);metin+=x.trim();bos=x.match(/\s*$/)[0]
    });
    gec([]);orijinal.set(n,metin);return metin
  }
  const kayit=doc=>{const sat=[];doc.forEach(n=>sat.push(yaz(n)));return sat.join('\n')};
  const aktif=(s,k)=>s.selection.empty?tip[k].isInSet(s.storedMarks||s.selection.$from.marks()):
    s.doc.rangeHasMark(s.selection.from,s.selection.to,tip[k]);
  function satir(s,dispatch){
    const {$from,empty}=s.selection,p=$from.parent.attrs.prefix;
    if(!p||!empty)return baseKeymap.Enter(s,dispatch);
    const tr=s.tr;
    if(!$from.parent.content.size)tr.setNodeMarkup($from.before(),null,{prefix:''});
    else {
      const prefix=p.includes('#')?'':p.replace(/\[[xX✓]\]/,'[ ]').replace(/\d+(?=[.)])/,n=>String(+n+1));
      tr.split($from.pos,1,[{type:schema.nodes.paragraph,attrs:{prefix}}])
    }
    dispatch(tr.scrollIntoView());return true
  }
  function blok(k){
    const {state:s}=view,{from,to}=s.selection,L=[];
    s.doc.nodesBetween(from,to,(n,pos)=>{if(n.isTextblock)L.push([n,pos])});
    const tr=s.tr,y={bas:'# ',madde:'• ',kutu:'[ ] '}[k];
    const sil=L.every(([n])=>n.attrs.prefix.trim()===y?.trim());
    for(const [n,pos] of L){
      const p=n.attrs.prefix;
      if(!y&&(!p||p.includes('#')))continue;
      const prefix=y?(sil?'':y):k==='ic'?'  '+p:p.replace(/^ {1,2}/,'');
      tr.setNodeMarkup(pos,null,{prefix})
    }
    if(!tr.docChanged)return false;
    view.dispatch(closeHistory(tr));return true
  }
  function yap(k){
    view.focus();
    const {state:s,dispatch}=view;
    if(k==='geri'||k==='ileri')return (k==='geri'?undo:redo)(s,dispatch);
    if(['bas','madde','kutu','ic','dis'].includes(k))return blok(k);
    const {from,to,empty}=s.selection;
    if(k.length===1){
      const tr=closeHistory(s.tr),renk=tip.renk.create({ton:k});
      if(empty)k==='0'?tr.removeStoredMark(tip.renk):tr.addStoredMark(renk);
      else k==='0'?tr.removeMark(from,to,tip.renk):tr.addMark(from,to,renk);
      dispatch(tr);return true
    }
    return toggleMark(tip[k],RK[k]?{ton:sonRenk(k)}:null,{removeWhenPresent:false})(s,tr=>dispatch(closeHistory(tr)))
  }
  /* imlecin değdiği boyalı parçanın başı ve sonu (aynı türün yan yana renkleri ayrı parçadır) */
  function parca(s,k){
    const {$from}=s.selection,p=$from.parent,bas=$from.start(),yer=$from.parentOffset,L=[];
    p.forEach((d,i)=>{const m=tip[k].isInSet(d.marks),o=L[L.length-1];
      if(m&&o&&o.b===i&&o.m.eq(m))o.b=i+d.nodeSize;else if(m)L.push({a:i,b:i+d.nodeSize,m})});
    const r=L.find(x=>x.a<yer&&yer<=x.b)||L.find(x=>x.a===yer);
    return r&&{a:bas+r.a,b:bas+r.b,m:r.m}
  }
  /* ton yoksa araca dokunuldu: son renkle boya. '' kaldırır. Dönen değer: renkler açılsın mı */
  function boya(k,ton){
    view.focus();
    const {state:s}=view,{from,to,empty}=s.selection,tr=closeHistory(s.tr),mt=tip[k],p=empty&&parca(s,k);
    const yazilan=empty&&mt.isInSet(s.storedMarks||s.selection.$from.marks());
    if(ton===undefined){
      if(aktif(s,k)){
        if(empty&&(s.storedMarks||!p||p.b===from)){view.dispatch(tr.removeStoredMark(mt));return false}   /* yazarken: çizgiyi bitir */
        return true
      }
      ton=sonRenk(k)
    }
    if(empty){
      if(p&&(yazilan||p.a===from)&&!s.storedMarks){
        if(ton)tr.addMark(p.a,p.b,mt.create({ton}));else tr.removeMark(p.a,p.b,mt)
      }
      ton?tr.addStoredMark(mt.create({ton})):tr.removeStoredMark(mt)
    }else ton?tr.addMark(from,to,mt.create({ton})):tr.removeMark(from,to,mt);
    view.dispatch(tr);return true
  }
  const tuslar={'Mod-b':()=>yap('kalin'),'Mod-u':()=>yap('alti'),'Mod-h':()=>yap('vurgu'),
    'Mod-z':undo,'Shift-Mod-z':redo,'Mod-y':redo,'Mod-s':()=>{kaydet();return true},
    Tab:()=>blok('ic'),'Shift-Tab':()=>blok('dis'),Enter:satir,'Shift-Enter':satir,
    Escape:()=>{mod('oku');return true}};
  const view=new EditorView({mount:t},{
    state:EditorState.create({doc:oku(ilkMetin),plugins:[history(),keymap(tuslar),keymap(baseKeymap)]}),
    attributes:{role:'textbox','aria-multiline':'true','aria-label':'Not'},
    handleDOMEvents:{beforeinput(v,e){
      const k={formatBold:'kalin',formatUnderline:'alti',formatStrikeThrough:'ustu',historyUndo:'geri',historyRedo:'ileri'}[e.inputType];
      if(!k||!e.cancelable)return false;
      e.preventDefault();yap(k);return true
    }},
    handlePaste(v,e){
      if(!e.clipboardData)return false;
      const x=e.clipboardData.getData('text/plain').replace(/\r\n?/g,'\n');
      if(x.length>EN){toast('Yapıştırılan metin not sınırını aşıyor');return true}
      if(x&&!x.includes('\n')&&!M.soz(x).some(p=>p.c))v.dispatch(v.state.tr.insertText(x).scrollIntoView());
      else if(x)v.dispatch(v.state.tr.replaceSelection(new Slice(oku(x).content,1,1)).scrollIntoView());
      return true
    },
    dispatchTransaction(tr){
      const s=view.state.apply(tr),metin=tr.docChanged?kayit(s.doc):null;
      if(metin&&metin.length>EN){toast('Bu not doldu. Devamı için yeni bir not aç');view.updateState(view.state);return}
      view.updateState(s);guncelle(metin)
    }
  });
  function durum(){
    const s=view.state,{$from}=s.selection,marks=s.storedMarks||$from.marks();
    const renk=tip.renk.isInSet(marks)||tip.renk.isInSet($from.nodeAfter?.marks||[]);
    const f=tip.formul.isInSet(marks);
    let formul=null;
    if(f){
      formul='';
      $from.parent.forEach((d,i)=>{
        if(i<=$from.parentOffset&&i+d.nodeSize>=$from.parentOffset&&tip.formul.isInSet(d.marks))formul=d.text
      })
    }
    const boya=k=>{
      const m=tip[k].isInSet(marks);
      if(s.selection.empty)return m?m.attrs.ton:null;
      let r=null;s.doc.nodesBetween(s.selection.from,s.selection.to,n=>{const x=n.isText&&tip[k].isInSet(n.marks);if(x&&r===null)r=x.attrs.ton});return r
    };
    return {ton:renk?.attrs.ton||'0',boya,aktif:k=>!!aktif(s,k),bos:s.doc.childCount===1&&!s.doc.firstChild.content.size&&!s.doc.firstChild.attrs.prefix,
      formul}
  }
  function simge(x,o){
    const {state:s}=view,tr=s.tr;
    if(!x){
      const {$from}=s.selection,son=$from.nodeAfter;
      if(son&&tip.formul.isInSet(son.marks))tr.setSelection(TextSelection.create(tr.doc,$from.pos+son.nodeSize));
      tr.removeStoredMark(tip.formul)
    }
    else{tr.insertText(x);if(o)tr.setSelection(TextSelection.create(tr.doc,tr.selection.from-o))}
    view.dispatch(tr);view.focus()
  }
  function sablon(k){
    const doc=oku(k===2?SAB[k][0].slice(2):SAB[k][0]),tr=view.state.tr.replaceWith(0,view.state.doc.content.size,doc.content);
    tr.setSelection(TextSelection.create(tr.doc,k===2?1:doc.firstChild.nodeSize+1));
    if(k===2)tr.addStoredMark(tip.formul.create());
    view.dispatch(tr);view.focus()
  }
  return {yap,boya,durum,simge,sablon,kapat:()=>view.destroy(),son:()=>{
    view.dispatch(view.state.tr.setSelection(TextSelection.atEnd(view.state.doc)));view.focus()
  }}
}
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(curP!=='not')return;const k=Math.max(0,innerHeight-visualViewport.height),v=k>120;P.style.setProperty('--kb',(v?k:0)+'px');P.classList.toggle('kb',v);if(v)scrollTo(0,0)});

/* ---------- liste ---------- */
let F=null,FK='',sonIm='',kac=40;   /* F: null hepsi, '' Genel, ders kimliği · FK: tek konu */
const ustE=h('section',{class:'ntl-ust'}),araI=h('input',{type:'search',placeholder:'Notlarda ara','aria-label':'Notlarda ara',autocomplete:'off',enterkeyhint:'search'}),araL=h('label',{class:'qx-ara'},[ik('ara'),araI]),flt=h('div',{class:'ntl-flt hscroll'}),lis=h('div',{class:'ntl-lis'}),kartE=h('section',{class:'ntl-kap'},[h('div',{class:'ntl-ar'},[araL,flt]),lis]);
kok.className='qx ntl';kok.replaceChildren(ustE,kartE);araI.oninput=()=>{kac=40;listeCiz()};
const eslesen=q=>nt().filter(n=>duz([n.ti,yerAd(n),TUR[n.k]||'',M.duzMetin(n.b)].join(' ')).includes(q));
function listeCiz(){if(!S)return;const N=nt(),t=sirada().length,kul=[...new Set(N.map(n=>ders(n.s)?n.s:''))].sort((a,b)=>(a?SUBJ.findIndex(x=>x.id===a):999)-(b?SUBJ.findIndex(x=>x.id===b):999));if(F!==null&&!kul.includes(F)){F=null;FK=''}
  const q=duz(araI.value),im=JSON.stringify([S.u,today(),t,F,FK,q,kac,S.rpOff,N.map(n=>[n.i,n.t,n.pin,n.s,n.tp,n.k,n.r&&n.r.d])]);if(im===sonIm)return;sonIm=im;
  ustE.replaceChildren(...(t?[dg('ntl-tek',{onclick:basla},ik('goz'),h('span',{},[h('b',{text:t+' notun tekrar zamanı'}),h('small',{text:'Önemli yerler kapanır, sen hatırlarsın'})]),h('em',{text:'Başla'}))]:N.length?[]:[h('div',{class:'ntl-ilk'},[h('h2',{text:'İlk notunu yaz'}),h('p',{text:'Kendiliğinden kaydolur. Sonra kapatıp kendini sınarsın.'})])]),
    h('div',{class:'ntl-dug'},[dg('btn',{onclick:()=>yeni()},ik('arti'),'Yeni not'),...[[1,'Konu özeti','madde'],[2,'Formül','formul'],[3,'Yanlış sorum','carpi']].map(([k,a,i])=>dg('ntl-sb',{onclick:()=>yeni({k})},ik(i),a))]));
  kartE.hidden=!N.length;araL.hidden=N.length<4&&!q;flt.hidden=kul.length<2&&!FK;
  const cip=(a,on,f,c)=>dg(on?'on':'',{'aria-pressed':String(on),style:c?'--c:'+c:'',onclick:f},...(c?[h('i')]:[]),a);
  flt.replaceChildren(cip('Tümü',F===null,()=>{F=null;FK='';listeCiz()}),...(FK?[cip(tname(FK),true,()=>{FK='';listeCiz()},renk({s:F}))]:[]),...kul.map(s=>cip(s?dersAd(s):'Genel',F===s&&!FK,()=>{F=F===s&&!FK?null:s;FK='';listeCiz()},renk({s}))));
  const sira=n=>{const k=konu(n);return k?+k.split('.')[1]:999},grup=F&&!FK&&!q;let L=(q?eslesen(q):N).filter(n=>(F===null||(ders(n.s)?n.s:'')===F)&&(!FK||konu(n)===FK));
  L=[...L].sort((a,b)=>grup?sira(a)-sira(b)||b.t-a.t:(b.pin?1:0)-(a.pin?1:0)||b.t-a.t);const E=[];let son=null;
  L.slice(0,kac).forEach(n=>{const k=konu(n);if(grup&&son!==k){son=k;E.push(h('h3',{text:k?tname(k):'Konusuz'}))}
    const o=onizle(n),v=n.r&&!S.rpOff&&n.r.d<=today();E.push(dg('ntl-n',{style:'--c:'+renk(n),onclick:()=>ac(n.i)},h('b',{},[adOf(n),...(n.pin?[ik('pin')]:[])]),...(o?[o]:[]),h('small',{},[h('em',{text:grup?TUR[n.k]||'Not':yerAd(n)}),h('time',{class:v?'v':'',text:v?'Tekrar zamanı':dlabel(ymd(new Date(n.t))).replace(/ \p{L}+$/u,x=>/^ (?:Pzt|Sal|Çar|Per|Cum|Cmt|Paz)$/.test(x)?'':x)})])))});
  if(!L.length)E.push(h('p',{class:'ntl-yok',text:'Eşleşen not yok.'}));if(L.length>kac)E.push(dg('qx-tum',{onclick:()=>{kac+=60;listeCiz()}},'Daha fazla göster'));lis.replaceChildren(...E)}
window.notCiz=liste=>{if(!S)return;
  if(S!==sonS){sonS=S;kurtar();sonIm='';if(W&&!W.kir){const n=bul(W.i);if(n&&(n.b!==alan(W).b||n.ti!==alan(W).ti)){yukle(n);if(curP==='not')ciz()}else if(!n&&!bos(W)&&curP==='not'){W=null;toast('Bu not başka cihazda silinmiş');go('notlar')}}}
  if(liste)listeCiz()};

/* ---------- öteki sayfalar ---------- */
$('#ntadd').onclick=()=>yeni();
window.notSay=k=>k?nt().filter(n=>konu(n)===k).length:sirada().length;
/* konunun notu: yoksa yeni sayfa, bir taneyse o, çoksa liste */
window.notKonu=k=>{const L=nt().filter(n=>konu(n)===k),s=k.split('.')[0];if(!L.length)return yeni({s,tp:k});if(L.length===1)return ac(L[0].i);F=s;FK=k;araI.value='';listeCiz();go('notlar')};
window.notAra=t=>{const q=duz(t);return q.length<2?[]:eslesen(q).sort((a,b)=>b.t-a.t).slice(0,5).map(n=>({t:adOf(n),d:yerAd(n),c:renk(n),run:()=>ac(n.i)}))};
if(S)notCiz(true);
})();
