/* Studora 2.1 eklentileri
   - Kendi derslerin (üniversiteli, çalışan ve herkes için): ders ekle / düzenle / sil; sayaç, süre ekle, soru ve konu takibinde görünür
   - Öğrenci türüne göre arayüz: YKS / KPSS / YDT / Serbest çalışma için renk, ana ekran şeridi ve hızlı işlemler
   - "Bugün senin için": aralıklı tekrar, zayıf konu, ihmal edilen ders, günlük hedef ve deneme önerileri
   - Emojisiz görseller: SP rozetleri ve unvanları için çizilmiş madalyonlar, kayıt ekranı kartları için simgeler
   Mevcut kodun genel yardımcılarını (h, S, SUBJ, save, render, openSheet, go, toast …) kullanır. Ek Firestore okuması yoktur. */
(()=>{
const P=(d,x)=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"'+(x||'')+'>'+d+'</svg>';
const I={
 bag:P('<path d="M9 6.5V5.2a3 3 0 016 0v1.3"/><path d="M5.5 11a4.5 4.5 0 014.5-4.5h4a4.5 4.5 0 014.5 4.5v8.5a1.5 1.5 0 01-1.5 1.5H7a1.5 1.5 0 01-1.5-1.5z"/><path d="M8.5 21v-4.5a1.5 1.5 0 011.5-1.5h4a1.5 1.5 0 011.5 1.5V21M9.5 11h5"/>'),
 pen:P('<path d="M14.5 4.5l5 5L9 20H4v-5z"/><path d="M12.5 6.5l5 5"/>'),
 cap:P('<path d="M2.5 9.5L12 5l9.5 4.5L12 14z"/><path d="M6.5 11.6V16c1.6 1.4 3.5 2 5.5 2s3.9-.6 5.5-2v-4.4M21.5 9.5v5"/>'),
 uni:P('<path d="M3 9l9-5 9 5M4.5 9.5h15M6 10v7.5M10 10v7.5M14 10v7.5M18 10v7.5M3.5 20.5h17"/>'),
 work:P('<rect x="3" y="7.5" width="18" height="12.5" rx="2.5"/><path d="M8.5 7.5V6a2 2 0 012-2h3a2 2 0 012 2v1.5M3 12.5h18"/>'),
 target:P('<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>'),
 sprout:P('<path d="M12 20.5v-8"/><path d="M12 12.5c0-4.4 2.9-7.3 7.8-7.8-.3 4.9-3.3 7.8-7.8 7.8zM12 14.5c0-3.3-2.2-5.6-6.3-6 .2 3.8 2.5 6 6.3 6z"/>'),
 ruler:P('<path d="M4 20L20 4M7 17l2 2M10 14l1.5 1.5M13 11l2 2M16 8l1.5 1.5"/><path d="M4 20l-.5-3.5L16.5 3.5 20.5 7.5 7.5 20.5z"/>'),
 scale:P('<path d="M12 4v16M7.5 20.5h9M5 7h14M12 4.5l-.01 0"/><path d="M5 7l-2.5 6a3 3 0 005 0zM19 7l-2.5 6a3 3 0 005 0z"/>'),
 book:P('<path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13"/>'),
 globe:P('<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z"/>'),
 rep:P('<path d="M4 12a8 8 0 0113.7-5.6L20 8.5M20 4v4.5h-4.5M20 12a8 8 0 01-13.7 5.6L4 15.5M4 20v-4.5h4.5"/>'),
 bulb:P('<path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/>'),
 clock:P('<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.8 1.8M9.5 2.5h5"/>'),
 moon:P('<path d="M20 14.5A8.5 8.5 0 119.5 4a6.6 6.6 0 0010.5 10.5z"/>'),
 chart:P('<path d="M4 20h16M7 20v-6M12 20V8M17 20v-9"/>'),
 qs:P('<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8.5l1.5 1.5L12 7.5M8 14.5l1.5 1.5L12 13.5M14.5 9h2M14.5 15h2"/>'),
 plus:P('<path d="M12 5v14M5 12h14"/>'),
 edit:P('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>'),
 spark:P('<path d="M12 3l1.9 5.6L19.5 10l-5.6 1.9L12 17.5l-1.9-5.6L4.5 10l5.6-1.4z" fill="currentColor" stroke="none"/><path d="M19 16l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z" fill="currentColor" stroke="none"/>'),
 word:P('<path d="M4 6h9M8.5 6v12M13.5 18l3.5-9 3.5 9M14.7 15h4.6"/>'),
 para:P('<path d="M4 6h16M4 10h16M4 14h11M4 18h8"/>')};
window.SICO=I;
const ic=(n,c)=>{const s=h('span',{class:c||'pi'});s.innerHTML=I[n]||'';return s};
const ready=f=>{const w=setInterval(()=>{if(typeof S!=='undefined'&&S){clearInterval(w);try{f()}catch(e){console.warn(e)}}},250)};

/* ---------- 1) Kayıt ekranı: emoji yerine simgeler ---------- */
{const M={l9:'bag',l12:'pen',mezun:'cap',uni:'uni',is:'work',yks:'target',kpss:'uni',genel:'sprout',y:'ruler',e:'scale',s:'book',d:'globe'};
 document.querySelectorAll('#auth .ax-c').forEach(c=>{const i=c.querySelector('input'),em=c.querySelector('.ax-em');if(!i||!em||!M[i.value])return;em.innerHTML=I[M[i.value]];em.classList.add('ax-svg')});
 const fl=document.querySelector('#auth .ax-fl');if(fl)fl.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22"><path fill="#ff8a3d" d="M12.6 2.2c.4 3-1.4 4.6-2.9 6.2C8.2 10 7 11.6 7 14.2A5 5 0 0012 19.5a5 5 0 005-5.1c0-1.9-.8-3.3-1.7-4.4-.2 1.3-.9 2.2-1.9 2.6.6-3.6-.2-7.4-.8-10.4z"/></svg>';}

/* ---------- 2) Kendi derslerin ---------- */
const SUGS={uni:['Anatomi','İstatistik','Programlama','Muhasebe','Hukuk','İktisat','Kalkülüs','Fizyoloji'],is:['İngilizce','Excel','Kodlama','Sertifika','Mesleki eğitim','Ehliyet'],mezun:['Paragraf','Problemler','Deneme analizi'],l9:['Okul dersleri','Ödev','Proje'],l12:['Okul dersleri','Paragraf','Problemler']};
const sugFor=()=>{const st=S.stage||'',own=new Set(mine().map(s=>norm(s.n)));return(SUGS[st]||(S.exam==='genel'?SUGS.uni:['Paragraf','Problemler','Okul dersleri'])).filter(n=>!own.has(norm(n))).slice(0,6)};
window.csAdd=function(cb){if(!S)return;openSheet(close=>{
 const t=h('input',{type:'text',placeholder:'Ders adı (ör. Anatomi, Muhasebe)',class:'ti',style:'border:0',maxlength:'30','aria-label':'Ders adı'});
 const ok=()=>{const v=t.value.trim().replace(/\s+/g,' ').slice(0,30);if(!v)return toast('Ders adını yaz');const cs=S.cs=S.cs||[];
  if(mine().some(s=>norm(s.n)===norm(v)))return toast('Bu ders zaten var');if(cs.length>=30)return toast('En fazla 30 ders ekleyebilirsin');
  const id='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,4);cs.push({id,n:v});csSync(S);applyCt(S);touch();save();close();
  setTimeout(()=>{render();if(cb)cb(id)},280);toast('“'+v+'” dersin eklendi')};
 t.onkeydown=e=>{if(e.key==='Enter')ok()};setTimeout(()=>t.focus(),550);
 const sg=sugFor();
 return [shd(close,'Ders Ekle',ok,'Ekle'),h('div',{class:'grp'},t),
  ...(sg.length?[h('div',{class:'cs-sug'},sg.map(n=>h('button',{type:'button',text:n,onclick:()=>{t.value=n;t.focus()}})))]:[]),
  h('div',{class:'mut sm',style:'padding:10px 4px',text:'Eklediğin ders sayaçta, “Süre ekle”de, soru takibinde ve konu takibinde görünür. İçine kendi konularını da ekleyebilirsin.'})]})};
function csEdit(id){const x=(S.cs||[]).find(c=>c.id===id);if(!x)return;openSheet(close=>{
 const t=h('input',{type:'text',value:x.n,class:'ti',style:'border:0',maxlength:'30','aria-label':'Ders adı'});
 const ok=()=>{const v=t.value.trim().replace(/\s+/g,' ').slice(0,30);if(!v)return;if(norm(v)!==norm(x.n)&&mine().some(s=>norm(s.n)===norm(v)))return toast('Bu ders zaten var');x.n=v;csSync(S);applyCt(S);save();close();setTimeout(render,280)};
 const del=()=>{close();setTimeout(()=>ask('“'+x.n+'” dersi ve konuları silinsin mi? Çalışma süresi kayıtların silinmez.','Dersi Sil',()=>{
   S.cs=(S.cs||[]).filter(c=>c.id!==id);if(S.ct)delete S.ct[id];['st','rp','rv','fg','sb'].forEach(k=>{const o=S[k];if(o)Object.keys(o).forEach(q=>{if(q.startsWith(id+'.'))delete o[q]})});
   csSync(S);applyCt(S);if(cur===id)cur=null;save();render();toast('Ders silindi')}),360)};
 return [shd(close,'Dersi Düzenle',ok),h('div',{class:'grp'},t),h('div',{class:'ag'},h('button',{class:'ab red',text:'Dersi Sil',onclick:del}))]})}
window.csEdit=csEdit;
/* Konu Takibi kartında kendi derslerin için "Düzenle" */
{const kh=ktHero;ktHero=function(sub){kh(sub);const H=$('#kt-hero'),own=sub&&sub.g===CSG;let b=H.querySelector('.kt-cs');
  if(own&&!b){b=h('button',{type:'button',class:'kt-hide kt-cs'});b.append(ic('edit','pi'),'Düzenle');H.querySelector('.kt-nums').append(b)}
  if(b){b.hidden=!own;b.onclick=()=>csEdit(sub.id)}}}
/* Sayaçtaki ders seçicide "Ders ekle" karosu */
{const grid=document.querySelector('.dsel-grid');if(grid){const put=()=>{if(grid.querySelector('.dsel-add'))return;const lock=typeof S!=='undefined'&&S&&S.run;
  const t=h('button',{type:'button',class:'dsel-t dsel-add',title:'Kendi dersini ekle',onclick:()=>csAdd(id=>{const ts=$('#tsub');if(!S.run&&ts){ts.value=id;ts.dispatchEvent(new Event('change',{bubbles:true}))}})},[h('span',{class:'dsel-ab',text:'+'}),h('span',{class:'dsel-n',text:'Ders ekle'}),h('small',{text:'kendi dersin'})]);
  if(lock)t.disabled=true;grid.append(t)};new MutationObserver(put).observe(grid,{childList:true});put()}}

/* ---------- 3) Öğrenci türüne göre arayüz ---------- */
const exKind=()=>S.exam==='kpss'?'kpss':S.exam==='genel'?'genel':((S.parts||[]).includes('ydt')&&!(S.parts||[]).includes('ayt'))?'ydt':'yks';
const EXT={
 yks:{t:'YKS hazırlığı',ic:'target',q:[['qs','Soru ekle',()=>go('soru')],['chart','Deneme ekle',()=>{go('analiz');setTimeout(()=>{const b=$('#denadd');b&&b.click()},150)}]]},
 kpss:{t:'KPSS hazırlığı',ic:'uni',q:[['qs','Soru ekle',()=>go('soru')],['chart','Deneme ekle',()=>{go('analiz');setTimeout(()=>{const b=$('#denadd');b&&b.click()},150)}],['book','Not al',()=>{go('notlar');setTimeout(()=>{const b=$('#ntadd');b&&b.click()},150)}]]},
 ydt:{t:'YDT hazırlığı',ic:'globe',q:[['word','Kelime çalış',()=>go('calisma')],['qs','Soru ekle',()=>go('soru')],['chart','Deneme ekle',()=>{go('analiz');setTimeout(()=>{const b=$('#denadd');b&&b.click()},150)}]]},
 genel:{t:'Serbest çalışma',ic:'sprout',q:[['plus','Ders ekle',()=>csAdd()],['clock','Süre ekle',()=>{go('calisma');setTimeout(()=>{const b=$('#addlink');b&&b.click()},150)}],['book','Not al',()=>{go('notlar');setTimeout(()=>{const b=$('#ntadd');b&&b.click()},150)}]]}};
function exApply(){const k=exKind(),R=document.documentElement;if(R.dataset.ex!==k)R.dataset.ex=k;
 /* hedef tarihi olmayan serbest çalışmada geri sayım kartı gizlenir */
 const cd=document.querySelector('#p-home .in>button.card[data-g="sayac"]');if(cd)cd.hidden=k==='genel'&&!S.goal;
 const fire=document.querySelector('#p-home .fire');if(fire&&cd)fire.classList.toggle('solo',cd.hidden)}

/* ---------- 4) "Bugün senin için": kişisel öneriler ----------
   Her öneri: {ic simge, c renk, w öncelik, t başlık, s kısa neden, go ne yapar}. En önemli üçü gösterilir.
   Bilgisayarda (window.KIS) metinler kısadır ve a düğme yazısı vardır: KT(telefondaki hâli, bilgisayarda değişenler). */
const KT=(o,n)=>window.KIS?{...o,...n}:o;
const box=h('section',{class:'fy','aria-label':'Bugün senin için',...(window.KIS?{hidden:''}:{})});
const lt=document.querySelector('#p-home .lt');
function place(){const td=document.querySelector('#p-home .td');const a=td||lt;if(a&&box.previousElementSibling!==a)a.after(box)}
const daysAgo=d=>Math.round((new Date(today()+'T12:00')-new Date(d+'T12:00'))/864e5);
const hm=m=>{const x=Math.floor(m/60),r=Math.round(m%60);return x?(r?x+' sa '+r+' dk':x+' saat'):r+' dakika'};
function tips(){const out=[],t=today(),k=exKind();
 /* aralıklı tekrar */
 const due=dueList();if(due.length)out.push(KT({ic:'rep',c:'#0b7285',w:9,t:due.length+' konunun tekrar zamanı',s:'Aralıklı tekrar unutmayı en çok azaltan yöntemdir. 10 dakika yeter.',go:()=>go('tekrar')},
  {c:'#1098ad',t:due.length+' konuyu tekrarla',s:'10 dakikalık bir tur yeter',a:'Başla'}));
 /* günlük hedef */
 const m=(S.days[t]||0)+(window.runLiveMin?runLiveMin():0),goal=Math.round((S.dg||4)*60),left=window.KIS?Math.round(goal-m):goal-m,hr=new Date().getHours(),blk=Math.max(1,Math.ceil(left/30));
 if(!S.run&&left>0)out.push(KT({ic:'clock',c:'#14935f',w:m?6:7,t:m?'Hedefe '+fmtT(left)+' kaldı':'Bugün '+fmtT(goal)+' hedefin var',s:'≈ '+blk+' odak bloğu (25 dk çalışma + 5 dk mola).',go:()=>go('calisma')},
  /* kalan süreyi Bugün kartı zaten söylüyor; bilgisayarda küçük bir ilk adım önerilir */
  {c:'#12b886',t:left<=25?'Son '+left+' dakika':m?'Bir 25 dakika daha':'İlk 25 dakikayla başla',s:left<=25?'Günlük hedefin tamamlanıyor':m?'Hedefe '+blk+' odak bloğu kaldı':hm(goal)+', '+blk+' odak bloğu eder',a:'Başla'}));
 /* soru doğruluğu: son 14 gün en zayıf konu / ders */
 const from=(()=>{const d=new Date();d.setDate(d.getDate()-13);return d.toLocaleDateString('sv')})(),qs=(S.qs||[]).filter(e=>e.d>=from);
 const agg=key=>{const o={};qs.forEach(e=>{const kk=key(e);if(!kk)return;const x=(o[kk]=o[kk]||{c:0,n:0,s:e.s});x.c+=e.c;x.n+=e.c+e.w+e.b});return Object.entries(o).filter(([,x])=>x.n>=10).map(([kk,x])=>({k:kk,a:x.c/x.n,n:x.n,s:x.s})).sort((a,b)=>a.a-b.a)[0]};
 const wt=agg(e=>e.tp),ws=agg(e=>e.s||'');
 if(wt&&wt.a<.7){const n=tname(wt.k);out.push(KT({ic:'bulb',c:'#e8590c',w:8,t:n+': %'+Math.round(wt.a*100)+' doğru',s:'Zayıf konuya hedefli çalışmak en hızlı net artışını getirir. Önce konu özeti, sonra 15 soru.',go:()=>{if(window.soruAc)soruAc(wt.s)}},
  {c:'#fd7e14',s:'Özeti oku, 15 soru çöz',a:'Çöz'}))}
 else if(ws&&ws.a<.65&&ws.k){out.push(KT({ic:'bulb',c:'#e8590c',w:7,t:lgName(ws.k)+' dersinde %'+Math.round(ws.a*100)+' doğru',s:'Soru girerken konuyu da seç; hangi konuda takıldığını gösterelim.',go:()=>{if(window.soruAc)soruAc(ws.k)}},
  {c:'#fd7e14',t:lgName(ws.k)+': %'+Math.round(ws.a*100)+' doğru',s:'Soru girerken konuyu da seç',a:'Çöz'}))}
 /* ihmal edilen ders: bitmemiş derslerden en uzun süredir çalışılmayan */
 const last={};(S.log||[]).forEach(e=>{if(e.s&&(!last[e.s]||e.d>last[e.s]))last[e.s]=e.d});
 const cand=visible().filter(s=>s.t.length&&pct(s)<100&&last[s.id]).map(s=>({s,d:daysAgo(last[s.id])})).filter(x=>x.d>=5).sort((a,b)=>b.d-a.d)[0];
 if(cand)out.push(KT({ic:'book',c:col(cand.s.id),w:5,t:cand.s.n+': '+cand.d+' gündür çalışmadın',s:'Dersleri karıştırarak çalışmak (aralıklı karma) kalıcılığı artırır. Bugün 30 dk ayır.',go:()=>{const ts=$('#tsub');go('calisma');setTimeout(()=>{if(ts&&!S.run&&[...ts.options].some(o=>o.value===cand.s.id)){ts.value=cand.s.id;ts.dispatchEvent(new Event('change',{bubbles:true}))}},200)}},
  {t:cand.s.n+' '+cand.d+' gündür bekliyor',s:'Bugün 30 dakika ayır',a:'Çalış'}));
 /* deneme */
 if(k!=='genel'){const ld=(S.den||[]).reduce((a,e)=>!a||e.d>a?e.d:a,'');const ago=ld?daysAgo(ld):999;
  if(ago>=10)out.push(KT({ic:'chart',c:'#0e8f86',w:4,t:ld?'Son denemen '+ago+' gün önce':'İlk denemeni ekle',s:'Düzenli deneme, sınav temposunu ve zayıf dersleri gösterir. Haftada bir hedefle.',go:()=>go('analiz')},
   {c:'#20c997',s:ld?'Haftada bir deneme yeter':'Netlerin yolu gösterir',a:'Ekle'}))}
 /* soru çözme */
 if(k!=='genel'&&hr>=17&&!(S.qs||[]).some(e=>e.d===t))out.push(KT({ic:'qs',c:'#d6336c',w:3,t:'Bugün henüz soru girmedin',s:'Kendini sınamak (geri getirme) okumaktan daha kalıcıdır. Çözdüklerini kaydet.',go:()=>go('soru')},{c:'#e64980',s:'Çözdüklerini kaydet',a:'Ekle'}));
 /* gece uyarısı */
 if(hr>=0&&hr<5)out.push(KT({ic:'moon',c:'#5a3cf4',w:2,t:'Uyku da çalışmanın parçası',s:'Öğrendiklerin uykuda pekişir. Yarın taze bir zihinle devam et.',go:null},{c:'#748ffc',s:'Öğrendiklerin uykuda pekişir'}));
 /* diğer modüllerin önerileri (akilli.js, flashcard.js): window.fyExtra=[()=>öneri|öneri[]|null] */
 try{(window.fyExtra||[]).forEach(f=>{try{const x=f();if(x)[].concat(x).forEach(y=>y&&out.push(y))}catch(e){}})}catch(e){}
 if(!out.length)out.push(KT({ic:'spark',c:'#5a3cf4',w:1,t:'Bugün harika gidiyorsun',s:'Hedefin tamam ve tekrarın yok. Yeni bir konuya başlamak için iyi bir an.',go:()=>go('konu')},{c:'#9775fa',s:'Yeni bir konuya geçebilirsin',a:'Konular'}));
 const hid=fyHid();
 return out.filter(x=>!hid.includes(fyId(x))).sort((a,b)=>b.w-a.w).slice(0,3)}
/* tek tek öneri kaldırma: kaldırılan öneri o gün görünmez, yerine sıradaki gelir */
const fyId=x=>String(x.t||'').replace(/[\d.,]+/g,'#').trim();
const fyHidK=()=>'studora_fy_hid_'+(typeof me==='function'?me():'');
const fyHid=()=>{try{const o=JSON.parse(localStorage.getItem(fyHidK())||'{}');return o.d===today()?(o.k||[]):[]}catch(e){return[]}};
const fyHide=x=>{try{const k=fyHid();k.push(fyId(x));localStorage.setItem(fyHidK(),JSON.stringify({d:today(),k}))}catch(e){}};
let fyKey='',fyHead='';
/* kart kapatılabilir; kapatıldığı gün gizli kalır, ertesi gün yeniden görünür */
const fyOffK=()=>'studora_fy_off_'+(typeof me==='function'?me():'');
const fyOff=()=>{try{return localStorage.getItem(fyOffK())===today()}catch(e){return false}};
/* bilgisayar: üç öneri birden görünür (kis.css) */
const XI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
/* üstteki kısa yollar: "Soru ekle" → "+ Soru" */
const quick=([n,t,f])=>{const w=t.replace(/ (ekle|al)$/,''),b=h('button',{type:'button',onclick:f,title:t,'aria-label':t});b.innerHTML=I[w===t?n:'plus'];b.append(w);return b};
function fyRow(x,i){
 const go_=h(x.go?'button':'div',{class:'fy-go',...(x.go?{type:'button',onclick:x.go}:{})},[ic(x.ic,'fy-i'),h('span',{class:'fy-tx'},[h('b',{text:x.t}),h('small',{text:x.s||''})]),...(x.go&&x.a?[h('span',{class:'fy-do',text:x.a})]:[])]);
 const del=h('button',{type:'button',class:'fy-del',title:'Bugünlük kaldır','aria-label':'“'+x.t+'” önerisini bugünlük kaldır'});del.innerHTML=XI;
 const row=h('div',{class:'fy-it'+(i?'':' on'),style:'--c:'+x.c},[go_,del]);
 del.onclick=()=>{fyHide(x);row.classList.add('fy-gone');setTimeout(()=>drawKis(true),200)};
 return row}
function drawKis(force){if(!S||!lt)return;place();const off=fyOff(),L=off?[]:tips();box.hidden=off||!L.length;if(box.hidden){fyKey='';return}
 const k=exKind(),key=L.map(x=>x.t+x.s).join('|');if(!force&&key===fyKey&&k===fyHead)return;fyKey=key;fyHead=k;
 const x_=h('button',{type:'button',class:'fy-x','aria-label':'Bugünlük kapat',title:'Bugünlük kapat',onclick:()=>{try{localStorage.setItem(fyOffK(),today())}catch(e){}box.classList.add('fy-bye');setTimeout(()=>{box.hidden=true;box.classList.remove('fy-bye')},290);toast('Yarın yeniden açılacak')}});x_.innerHTML=XI;
 const list=h('div',{class:'fy-list'},L.map(fyRow));
 box.replaceChildren(h('div',{class:'fy-h'},[h('h2',{text:'Bugün senin için'}),h('div',{class:'fy-q'},EXT[k].q.map(quick)),x_]),list)}
/* telefon ve tablet */
function drawFy(force){if(window.KIS)return drawKis(force);if(!S||!lt)return;place();box.hidden=fyOff();if(box.hidden)return;const k=exKind(),E=EXT[k],L=tips();
 const key=k+'|'+L.map(x=>x.t).join('|');if(!force&&key===fyKey)return;fyKey=key;
 const lab=typeof examLabel==='function'?examLabel():E.t;
 const x_=h('button',{type:'button',class:'fy-x','aria-label':'Bugünlük kapat',title:'Bugünlük kapat (yarın yeniden açılır)',onclick:()=>{try{localStorage.setItem(fyOffK(),today())}catch(e){}box.classList.add('fy-bye');setTimeout(()=>{box.hidden=true;box.classList.remove('fy-bye')},320);toast('Yarın yeniden açılacak')}});x_.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
 const head=h('div',{class:'fy-h'},[h('div',{},[h('b',{text:'Bugün senin için'}),h('small',{text:lab})]),h('div',{class:'fy-hr'},[ic(E.ic,'fy-ex'),x_])]);
 const list=h('div',{class:'fy-list'},L.map((x,i)=>{
   const del=h('span',{class:'fy-del',role:'button',tabindex:'0','aria-label':'Bu öneriyi kaldır',title:'Kaldır (bugünlük)'});
   del.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
   const b=h(x.go?'button':'div',{class:'fy-it',style:'--c:'+x.c+';--i:'+i,...(x.go?{type:'button'}:{})},[ic(x.ic,'fy-i'),h('span',{},[h('b',{text:x.t}),h('small',{text:x.s})]),del]);
   const kill=e=>{e.preventDefault();e.stopPropagation();fyHide(x);b.classList.add('fy-gone');setTimeout(()=>drawFy(true),260)};
   del.addEventListener('click',kill);del.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')kill(e)});
   if(x.go)b.onclick=x.go;return b}));
 const q=h('div',{class:'fy-q'},E.q.map(([n,t,f])=>{const b=h('button',{type:'button',onclick:f,title:t,'aria-label':t},[ic(n,'pi'),h('span',{class:'fy-qt',text:t})]);return b}));
 /* sade: ilk öneri görünür, diğerleri "N öneri daha" ile açılır */
 list.classList.toggle('all',fyAll);
 const more=L.length>1?h('button',{type:'button',class:'fy-more',text:fyAll?'Daha az göster':(L.length-1)+' öneri daha',onclick:()=>{fyAll=!fyAll;list.classList.toggle('all',fyAll);more.textContent=fyAll?'Daha az göster':(L.length-1)+' öneri daha'}}):null;
 /* sade: başlık satırında hızlı düğmeler ve "+N"; altında tek satırlık öneri */
 const mlab=()=>fyAll?'Az':'+'+(L.length-1);
 const mm=L.length>1?h('button',{type:'button',class:'fy-more',text:mlab(),'aria-label':(L.length-1)+' öneri daha',onclick:()=>{fyAll=!fyAll;list.classList.toggle('all',fyAll);mm.textContent=mlab()}}):null;
 const hr=head.querySelector('.fy-hr');if(hr){hr.prepend(q);if(mm)hr.prepend(mm)}
 box.classList.add('fy-mini');box.replaceChildren(head,list)}
let fyAll=false;
ready(()=>{exApply();drawFy(true)});
window.fyRefresh=()=>drawFy(true);if(window.KIS)window.fyPlace=()=>{if(box.isConnected)place()};
{const r=render;render=function(){r.apply(this,arguments);try{exApply();if(!document.querySelector('#p-home').classList.contains('hide'))drawFy()}catch(e){console.warn(e)}}}
addEventListener('hashchange',()=>{if((location.hash===''||location.hash==='#home')&&S)setTimeout(()=>drawFy(),60)});
setInterval(()=>{if(S&&!document.hidden&&!document.querySelector('#p-home').classList.contains('hide'))drawFy()},60000);

/* ---------- 5) SP: emojisiz rozet ve unvanlar ---------- */
if(typeof SP_CAT!=='undefined'){
 const medal=shopArt.medal;window.spMedal=medal;
 const lf='<path d="M10 21C5.5 18.5 4 14 5 8" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"/><g fill="currentColor"><ellipse cx="8.6" cy="18.2" rx="1.25" ry="2.5" transform="rotate(-62 8.6 18.2)"/><ellipse cx="5.6" cy="16.6" rx="1.2" ry="2.4" transform="rotate(25 5.6 16.6)"/><ellipse cx="6.9" cy="14" rx="1.2" ry="2.4" transform="rotate(-48 6.9 14)"/><ellipse cx="4" cy="12.6" rx="1.15" ry="2.3" transform="rotate(12 4 12.6)"/><ellipse cx="5.9" cy="10.2" rx="1.1" ry="2.2" transform="rotate(-30 5.9 10.2)"/><ellipse cx="4.6" cy="6.8" rx="1" ry="2" transform="rotate(-8 4.6 6.8)"/></g>';
 const lau='<svg class="lau" viewBox="0 0 12 24" aria-hidden="true">'+lf+'</svg>',lauR='<svg class="lau r" viewBox="0 0 12 24" aria-hidden="true">'+lf+'</svg>';
 const shopPv=spShopPv;
 spShopPv=function(it){
  if(it.k==='badge'){const nm=String(dec(me())||'Sen'),box=h('div',{class:'sh-stage k-badge'});const m=h('span',{class:'sh-md'});m.innerHTML=medal(it,58);box.append(m,h('span',{class:'sh-name',text:nm}));return box}
  if(it.k==='title'){const box=h('div',{class:'sh-stage k-title'}),t=h('span',{class:'sh-plq'});t.innerHTML=lau;t.append(h('b',{text:String(it.v).replace(/✦|✧/g,'').trim()}));t.insertAdjacentHTML('beforeend',lauR);box.append(t);return box}
  const b=shopPv(it);b.querySelectorAll('.sh-bub').forEach(x=>{if(x.firstChild&&x.firstChild.nodeType===3)x.firstChild.textContent='Selam!'});return b};
 /* isim satırı (akış, arkadaşlar): rozet küçük madalyon, unvan zarif etiket */
 if(typeof nameLine==='function'){nameLine=function(u){const e=spEqOf(u),b=spCat(e.badge),t=spCat(e.title);const m=b?h('span',{class:'nl-md',title:b.n}):null;if(m)m.innerHTML=medal(b,16);
  return h('span',{class:'nl'},[h('b',{class:'sm',text:((FR.prof[u]||{}).name||dec(u))+vMark(u)}),...(m?[m]:[]),...(t?[h('span',{class:'nl-t',text:String(t.v).replace(/✦|✧/g,'').trim()})]:[])])}}
}

/* ---------- 6) Başarımlar (profil): kutucuklar renkli; ana ekran kartında emoji yok ---------- */
if(typeof XP_RULES!=='undefined'){
 const HUE=['#f59f00','#e8590c','#d6336c','#ae3ec9','#7048e8','#4263eb','#1c7ed6','#0ca678','#37b24d','#f76707'];
 XP_RULES.forEach((r,i)=>{r.hue=HUE[i%HUE.length]});
 const xr=xpRender;
 xpRender=function(){xr();try{
  $$('#xp-showcase .xp-badge').forEach((b,i)=>{const r=XP_RULES[i];if(!r)return;b.style.setProperty('--hu',r.hue);b.style.setProperty('--i',i)});
  const home=$('#xp-home .xp-card');if(home){
   const big=[...home.querySelectorAll('div')].find(d=>d.querySelector(':scope > .ri-medal'));if(big){big.className='xp-md';big.textContent='';big.innerHTML='<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><defs><linearGradient id="xpm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe27a"/><stop offset="1" stop-color="#d97706"/></linearGradient></defs><path d="M16 3h7l-4 14h-7zM32 3h-7l4 14h7z" fill="#8b5cf6"/><circle cx="24" cy="29" r="15" fill="url(#xpm)"/><circle cx="24" cy="29" r="11" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.4"/><path d="M24 21.5l2.3 4.7 5.2.8-3.8 3.6.9 5.1-4.6-2.4-4.6 2.4.9-5.1-3.8-3.6 5.2-.8z" fill="#fff"/></svg>'}
   const ln=[...home.querySelectorAll('.mut.sm')].pop();if(ln&&/🔥|🏆/.test(ln.textContent)){const x=xpSummary(S);ln.textContent=streak()+' gün seri  ·  '+x.earned+'/'+x.total+' başarım'}}
 }catch(e){}};
}
})();
