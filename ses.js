/* Studora: Ortam sesleri. Sesler seçilince iner, cihazda saklanır (Cache Storage), döngüyü Web Audio yürütür.
   Erişim: window.amb.open() · window.amb.toggle() · window.ambBtn(class)
   Kural: tek doğru "acik" (kullanıcı ses istiyor mu) ile "mix"tir (hangi ses, ne kadar). esitle() çalan sesleri buna uydurur.
   Düğmeler durumu hal()'den okur: kapali · yukleniyor · caliyor · bekliyor (tarayıcı ya da telefon sesi tuttu, dokununca sürer). */
(()=>{
const KEY='studora_amb2';
const coverUrl=id=>'url(snd/art/'+id+'.webp?v=1)';
const T={
  yagmur:{n:'Yağmur',f:'snd/yagmur.mp3?v=2'},deniz:{n:'Deniz',f:'snd/deniz.mp3'},ates:{n:'Şömine',f:'snd/ates.mp3'},
  doga:{n:'Orman',f:'snd/doga.mp3'},kutuphane:{n:'Kütüphane',f:'snd/kutuphane-dongu.mp3',from:.5,period:4746962/44100},
  kisevi:{n:'Kış Evi',f:'snd/kisevi-dongu.mp3',from:.5,period:5429870/44100},
  tren:{n:'Tren',f:'snd/tren.mp3',from:1,period:3059187/44100},
  brown:{n:'Kahverengi gürültü',s:'Kahverengi',f:'snd/brown.mp3'},pembe:{n:'Pembe gürültü',s:'Pembe',g:1}};
const PRE=[['m9','Gece Kütüphanesi',{kutuphane:.72,yagmur:.22}],['kisevi','Kış Evi',{kisevi:.65}],['tren','Tren Yolculuğu',{tren:.65}],['m11','Şömineli Kütüphane',{kutuphane:.68,ates:.4}],['m12','Orman Kütüphanesi',{kutuphane:.66,doga:.38}],['m1','Yağmurlu Orman',{yagmur:.55,doga:.5}],['m2','Şömine ve Yağmur',{ates:.62,yagmur:.4}],['m3','Sahil Ateşi',{deniz:.6,ates:.42}],
  ['m4','Derin Odak',{brown:.6,yagmur:.16}],['m5','Fırtınalı Deniz',{deniz:.66,yagmur:.55,brown:.14}],['m6','Orman Kampı',{doga:.55,ates:.48}],
  ['m8','Sahil Ormanı',{deniz:.55,doga:.4}]];
let ctx=null,master=null;const V={};   /* kurulmuş sesler: duraklatınca yerinde bekler, devam edince baştan inmez */
let mix={};try{mix=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){mix={}}
['kafe','piyano'].forEach(k=>{delete mix[k];delete mix['_l'+k]});if(mix._p&&!PRE.some(p=>p[0]===mix._p))mix._p='';
const vol=()=>mix._m==null?.8:mix._m;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mix))}catch(e){}};
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
/* iPhone sessiz moddayken Web Audio'yu susturur; "playback" oturumu bunu ve arka planda kesilmeyi önler. Ses kapanınca bırakılır. */
const oturum=t=>{try{if(navigator.audioSession&&navigator.audioSession.type!==t)navigator.audioSession.type=t}catch(e){}};
function ensure(){if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Tarayıcın ses çalmayı desteklemiyor');
  try{ctx=new AC({latencyHint:'playback'})}catch(e){ctx=new AC()}
  const c=ctx;master=c.createGain();master.gain.value=0;master.connect(c.destination);
  /* arama, başka uygulama, kulaklık değişimi: tarayıcı sesi keser ve bunu yalnızca buradan haber verir */
  c.onstatechange=()=>{if(c===ctx&&acik&&c.state!=='running'&&!document.hidden)setTimeout(()=>{if(c===ctx)uyandir()},250)}}

/* Uzun kayıtlarda ölçülen tekrar süresi kullanılır, benzer iki bölüm 8 saniye kaynaştırılır. Diğerlerinde MP3 kenarları
   atlanır ve kısa bir geçiş yapılır. Kaynaştırma çözülen kaydın kendi üstünde yapılır: ikinci bir kopya bellekte yer tutmaz. */
function blendLoop(buf,track){
  const rate=buf.sampleRate,skip=Math.round((track.from||.15)*rate);
  const fade=Math.round((track.period?8:2)*rate);
  const n=track.period?Math.round(track.period*rate):buf.length-2*skip-fade;
  if(n<=fade||skip+n+fade>buf.length)throw new Error('Ses uzunluğu geçersiz');
  // Aynı ses iki uçta da varsa klasik eşit güçlü geçiş seviyeyi yükseltir.
  // İki kanala aynı düzeltmeyi uygula, stereo dengeyi koru.
  let aa=0,bb=0,ab=0;
  for(let ch=0;ch<buf.numberOfChannels;ch++){
    const x=buf.getChannelData(ch);
    for(let i=0;i<fade;i+=4){
      const a=x[skip+n+i],b=x[skip+i];
      aa+=a*a;bb+=b*b;ab+=a*b
    }
  }
  const corr=Math.max(0,Math.min(1,ab/(Math.sqrt(aa*bb)||1))),kanal=[];
  for(let ch=0;ch<buf.numberOfChannels;ch++)kanal.push(buf.getChannelData(ch));
  for(let i=0;i<fade;i++){
    const u=i/(fade-1),angle=u*u*(3-2*u)*Math.PI/2;
    const a=Math.cos(angle),b=Math.sin(angle),g=1/Math.sqrt(1+2*corr*a*b);
    for(const x of kanal)x[skip+n+i]=(x[skip+n+i]*a+x[skip+i]*b)*g
  }
  return {buf,bas:(skip+fade)/rate,son:(skip+fade+n)/rate}
}

/* ---------- indirme: bir kez iner, sonra cihazdan açılır ---------- */
const DEPO='studora-ses-v1',HAZIR=new Map(),YUK=new Map();   /* HAZIR: çalmaya hazır döngüler · YUK: inmekte olanlar */
const adres=f=>new URL(f,document.baseURI).href;
async function indir(f){
  const u=adres(f);let depo=null;
  try{depo=await caches.open(DEPO);const v=await depo.match(u);if(v)return await v.arrayBuffer()}catch(e){}
  for(let i=0;;i++){
    try{
      const res=await fetch(u);if(!res.ok)throw new Error('HTTP '+res.status);
      const b=await res.arrayBuffer();
      if(depo){const gerek=new Set(Object.values(T).filter(t=>t.f).map(t=>adres(t.f)));
        depo.put(u,new Response(b.slice(0),{headers:{'content-type':'audio/mpeg'}})).then(()=>depo.keys()).then(l=>Promise.all(l.filter(q=>!gerek.has(q.url)).map(q=>depo.delete(q)))).catch(()=>{})}
      return b
    }catch(e){if(i>1||navigator.onLine===false)throw e;await bekle(700*2**i)}
  }
}
let decoder;
function yukle(k){
  if(HAZIR.has(k)||YUK.has(k))return;
  const p=(async()=>{
    const b=await indir(T[k].f);
    // Uzun kayıtlarda belleği sınırlamak için 32 kHz stereo çöz.
    const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
    if(!decoder)decoder=Offline?new Offline(2,1,32000):ctx;
    HAZIR.set(k,blendLoop(await decoder.decodeAudioData(b),T[k]))
  })();
  YUK.set(k,p);p.then(()=>{YUK.delete(k);esitle()},e=>{YUK.delete(k);console.warn('Ortam sesi',k,e&&e.message);olmadi(k)});
}
/* Kullanılmayan en eski döngüler bellekten atılır (biri yaklaşık 30 MB); dosyaları cihazda kaldığı için yeniden inmez */
function buda(){const fazla=matchMedia('(pointer:fine)').matches?3:1,l=[...HAZIR.keys()].filter(k=>!V[k]&&!(mix[k]>.001));while(l.length>fazla)HAZIR.delete(l.shift())}

/* ---------- üretilen ses: pembe gürültü ---------- */
const SR=22050;
function rnd(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)/4294967296)}}
function pinkN(n,r){const a=new Float32Array(n);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<n;i++){const w=r()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;a[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}return a}
function norm(a,p){let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]));const g=m?p/m:1;for(let i=0;i<a.length;i++)a[i]*=g;return a}
function loopify(a,f){const n=a.length-f,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i];for(let i=0;i<f;i++){const t=i/f;o[i]=a[n+i]*Math.cos(t*Math.PI/2)+a[i]*Math.sin(t*Math.PI/2)}return o}
const GEN={pembe:r=>norm(pinkN(SR*12,r),.4)};
function uret(k){const r=rnd(k.split('').reduce((s,c)=>s*31+c.charCodeAt(0),7)),a=loopify(GEN[k](r),Math.floor(SR*.6)),b=ctx.createBuffer(1,a.length,SR);b.copyToChannel(a,0);return {buf:b,bas:0,son:b.duration}}

/* ---------- karıştırıcı ---------- */
let acik=false,takili=false,dokunus=-1e9,deneme=0,bosT=0,askT=0;   /* takili: ses isteniyor ama tarayıcı ya da telefon tutuyor */
const secili=()=>Object.keys(T).filter(k=>(mix[k]||0)>.001);
const hal=()=>!acik?'kapali':takili?'bekliyor':secili().some(k=>V[k])?'caliyor':'yukleniyor';
const playing=()=>acik&&!takili;
function calgi(k){
  if(T[k].g&&!HAZIR.has(k))HAZIR.set(k,uret(k));
  const {buf,bas,son}=HAZIR.get(k),bus=ctx.createGain(),src=ctx.createBufferSource();
  HAZIR.delete(k);HAZIR.set(k,{buf,bas,son});   /* en son kullanılan sona geçer */
  bus.gain.value=0;
  if(k==='yagmur'){
    const rumble=ctx.createBiquadFilter(),bass=ctx.createBiquadFilter();
    rumble.type='highpass';rumble.frequency.value=70;rumble.Q.value=-3;
    bass.type='lowshelf';bass.frequency.value=300;bass.gain.value=-16;
    bus.connect(rumble).connect(bass).connect(master)
  }else if(T[k].period){
    const low=ctx.createBiquadFilter();
    low.type='highpass';low.frequency.value=24;low.Q.value=-3;
    bus.connect(low).connect(master)
  }else bus.connect(master);
  src.buffer=buf;src.loop=true;src.loopStart=bas;src.loopEnd=son;src.connect(bus);
  src.start(0,bas+Math.random()*(son-bas));
  bus.gain.setTargetAtTime(mix[k]||.5,ctx.currentTime,.3);
  return V[k]={bus,src}
}
const birak=v=>{try{v.src.stop()}catch(e){}v.src.disconnect();v.bus.disconnect()};
function off(k){const v=V[k];if(!v)return;delete V[k];v.bus.gain.setTargetAtTime(0,ctx.currentTime,.3);setTimeout(()=>birak(v),1500)}
/* Çalan sesleri karışıma uydurur. Yeni ortam inerken eskisi sürer: arada sessizlik kalmaz. */
function esitle(){
  if(!acik||!ctx)return paint();
  const ist=secili();let hazir=!ist.length;
  for(const k of ist){
    if(V[k])V[k].bus.gain.setTargetAtTime(mix[k],ctx.currentTime,.12);
    else if(T[k].g||HAZIR.has(k))calgi(k);
    else{yukle(k);continue}
    hazir=true
  }
  if(hazir)Object.keys(V).forEach(k=>{if(!ist.includes(k))off(k)});
  buda();paint()
}
/* İnmeyen ses karışımdan silinmez: bir daha basınca aynı ortam yeniden denenir */
const inmeyen=new Set();
function olmadi(k){
  inmeyen.add(k);if(secili().some(q=>YUK.has(q)))return;   /* diğerleri de bitsin, tek uyarı çıksın */
  const ad=[...inmeyen].filter(q=>secili().includes(q)).map(q=>T[q].n).join(' ve ');inmeyen.clear();
  if(!acik||!ad)return paint();
  if(!secili().some(q=>V[q]))stopAll();
  toast(navigator.onLine===false?ad+' için internet gerekiyor':ad+' yüklenemedi. Tekrar deneyebilirsin.')
}
const ses_=(x,t)=>{if(master)master.gain.setTargetAtTime(x,ctx.currentTime,t)};
/* Saat gerçekten ilerliyor mu? iPhone arka plandan dönünce "çalışıyor" deyip susabiliyor. */
const akiyor=async c=>{const t=c.currentTime;for(let i=0;i<14&&c.state==='running';i++){await bekle(50);if(c.currentTime>t)return true}return false};
async function uyandir(){
  if(!acik||!ctx)return;
  const n=++deneme,c=ctx,gecti=()=>n!==deneme||!acik||c!==ctx,ac_=()=>Promise.race([c.resume().catch(()=>{}),bekle(600)]);   /* resume() hiç sonuçlanmayabiliyor */
  if(c.state!=='running'){await ac_();if(gecti())return}
  let tamam=await akiyor(c);if(gecti())return;
  if(!tamam&&!document.hidden){try{await Promise.race([c.suspend(),bekle(300)])}catch(e){}if(gecti())return;await ac_();if(gecti())return;tamam=await akiyor(c);if(gecti())return}
  if(tamam){ses_(vol(),.18);takili=false}else takili=true;
  paint()
}
/* Dokunuş sesi açabilir. Bir önceki dokunuş da açamadıysa ses bağlamı bozulmuştur: yenisi kurulur, döngüler hazır olduğu için hemen başlar.
   Bir dokunuş birkaç olay üretir ve hangisinin sayılacağı tarayıcıya göre değişir: resume() hepsinde çağrılır. */
function dokun(){
  if(!acik||!takili&&ctx&&ctx.state==='running')return;
  const now=performance.now(),ayni=now-dokunus<600;
  if(!ctx){dokunus=now;try{playMix()}catch(e){toast(e.message);stopAll()}return}
  if(!ayni){
    if(takili&&now-dokunus<20000){const e=ctx;ctx=null;Object.keys(V).forEach(k=>delete V[k]);try{e.close().catch(()=>{})}catch(x){}ensure();esitle()}
    dokunus=now
  }
  if(ctx.state!=='running')ctx.resume().catch(()=>{});
  uyandir()
}
['click','touchend','pointerup','keydown'].forEach(ev=>document.addEventListener(ev,dokun,{capture:true,passive:true}));
const canlan=()=>{if(!acik||document.hidden)return;uykuBak();uyandir()};
document.addEventListener('visibilitychange',canlan);addEventListener('pageshow',canlan);addEventListener('focus',canlan);addEventListener('online',()=>esitle());
setInterval(()=>{if(acik&&!takili&&!document.hidden&&ctx)akiyor(ctx).then(x=>{if(!x&&acik&&!takili)uyandir()})},6000);

function playMix(){
  ensure();oturum('playback');clearTimeout(bosT);clearTimeout(askT);
  if(!secili().length){const p=PRE[0];Object.keys(T).forEach(k=>{mix[k]=p[2][k]||0});mix._p=p[0]}
  const yeni=!acik;acik=true;mix._on=1;keep();uykuKur(yeni&&!(mix._se>Date.now()));
  uyandir();esitle()
}
/* Durdurunca sesler yerinde bekler (devam edince anında gelir); 5 dakika dönülmezse bellek boşaltılır */
function stopAll(sure){
  if(!acik)return paint();
  acik=false;takili=false;deneme++;mix._on=0;delete mix._se;keep();clearTimeout(slT);
  const t=typeof sure==='number'?sure:.12;ses_(0,t);
  clearTimeout(askT);askT=setTimeout(()=>{if(!acik&&ctx&&ctx.state==='running')ctx.suspend().catch(()=>{});if(!acik)oturum('auto')},t*5000+120);
  clearTimeout(bosT);bosT=setTimeout(()=>{if(acik)return;Object.keys(V).forEach(k=>{birak(V[k]);delete V[k]});HAZIR.clear()},300000);
  paint()
}
function setVol(k,x){mix[k]=x<=.001?0:x;mix._p='';keep();if(acik){if(secili().length)esitle();else stopAll()}else if(x>.001)playMix();else paint()}
function preset(p){Object.keys(T).forEach(k=>{mix[k]=p[2][k]||0});mix._p=p[0];keep();playMix()}
const setMaster=x=>{mix._m=x;keep();if(acik&&!takili)ses_(x,.1);paint()};
const label=()=>{const p=PRE.find(x=>x[0]===mix._p);if(p)return p[1];const ks=secili();return ks.length===1?T[ks[0]].n:ks.length?ks.length+' ses':'Ortam sesleri'};
const thumbs=()=>{const p=PRE.find(x=>x[0]===mix._p);return p?[p[0]]:secili().slice(0,3)};
const img=(id,cls)=>h('i',{class:cls||'amb-img',style:'background-image:'+coverUrl(id)});

/* ---------- çalıyor çipi ---------- */
const chip=h('button',{type:'button',class:'amb-chip',hidden:'',onclick:()=>{if(!uyanan())open()}},[h('span',{class:'amb-ct'}),h('span',{class:'amb-eq'},[h('i'),h('i'),h('i')]),h('b',{class:'amb-t'}),h('span',{class:'amb-x',title:'Durdur',onclick:e=>{e.stopPropagation();stopAll()}},'×')]);
document.body.append(chip);
const painters=new Set();
/* bu dokunuş bekleyen sesi açmak içindi: düğme ayrıca durdurmasın, pencere de açılmasın */
const uyanan=()=>takili||performance.now()-dokunus<600;
function paint(){const d=hal();
  chip.hidden=!acik;document.documentElement.classList.toggle('amb-cip',acik);chip.classList.toggle('wait',takili);chip.classList.toggle('yuk',d==='yukleniyor');   /* amb-cip: çalışan sayaç balonu bu kutunun üstüne çekilir (ui.css) */
  if(acik){chip.querySelector('.amb-t').textContent=label()+(takili?' · devam için dokun':d==='yukleniyor'?' · yükleniyor':'');chip.querySelector('.amb-ct').replaceChildren(...thumbs().map(t=>img(t)))}
  document.querySelectorAll('[data-amb-btn]').forEach(b=>b.classList.toggle('on',playing()));painters.forEach(f=>{try{f()}catch(e){}})}

/* ---------- kaydırıcı: dolu kısmı renkli, sürüklerken panel yeniden çizilmez ---------- */
function slider(v,fn,label){const r=h('input',{type:'range',class:'amb-r',min:0,max:1,step:.01,'aria-label':label});r.value=String(v);
  const fill=()=>r.style.setProperty('--v',(+r.value*100)+'%');fill();
  r.addEventListener('input',()=>{fill();fn(+r.value)});r.set=x=>{if(document.activeElement!==r||!r.matches(':active')){r.value=String(x);fill()}};return r}
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z"/></svg>';
const PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.3"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.3"/></svg>';
const VOL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>';
const setPP=(b,p)=>{const x=p?PAUSE:PLAY;if(b._i!==x){b._i=x;b.innerHTML=x}b.setAttribute('aria-label',p?'Sesleri durdur':'Sesleri çal');b.classList.toggle('on',p);b.classList.toggle('yuk',p&&hal()==='yukleniyor')};
const toggle=()=>{try{acik&&!uyanan()?stopAll():playMix()}catch(e){toast(e.message)}};
const curCover=()=>{const p=PRE.find(x=>x[0]===mix._p);return p?p[0]:secili()[0]||'m1'};
const subText=()=>secili().map(k=>T[k].n).join(' · ')||'Bir ortam seç';
/* alt satır: adla aynıysa tekrar yazma */
const altYazi=()=>({yukleniyor:'Yükleniyor…',bekliyor:'Devam etmek için dokun'})[hal()]||(subText()===label()?'Çalıyor':subText());

/* ---------- ana panel ---------- */
let sheetDraw=null;
function open(){document.body.classList.add('amb-open');openSheet(close=>{
  /* şimdi çalan */
  const cov=h('i',{class:'amb-hc'}),ttl=h('b',{class:'amb-ht'}),sub=h('small',{class:'amb-hs'}),pp=h('button',{type:'button',class:'amb-pp',onclick:toggle});
  const mv=slider(vol(),setMaster,'Ana ses düzeyi');
  const hero=h('div',{class:'amb-hero'},[cov,h('div',{class:'amb-hx'},[h('small',{class:'amb-hk'}),ttl,sub]),pp]);
  const vrow=h('label',{class:'amb-vrow'},[h('span',{class:'amb-vi'}),mv]);vrow.firstChild.innerHTML=VOL;
  /* ortamlar */
  const pres=PRE.map(p=>h('button',{type:'button',class:'amb-pre',onclick:()=>{try{mix._p===p[0]&&acik&&!uyanan()?stopAll():preset(p)}catch(e){toast(e.message)}}},[img(p[0],'amb-cov'),h('span',{class:'amb-eq'},[h('i'),h('i'),h('i')]),h('span',{class:'amb-pn'},[h('b',{text:p[1]}),h('small',{text:p[0]==='kisevi'?'Kar · Şömine':p[0]==='tren'?'İsviçre Alpleri':Object.keys(p[2]).map(k=>T[k].n.split(' ')[0]).join(' · ')})])]));
  /* tek tek sesler */
  const rows=Object.entries(T).map(([k,t])=>{const r=slider(mix[k]||0,x=>{try{setVol(k,x)}catch(e){toast(e.message)}},t.n+' düzeyi');
    const tg=h('button',{type:'button',class:'amb-st',onclick:()=>{try{if(mix[k]>.001){mix['_l'+k]=mix[k];setVol(k,0)}else setVol(k,Math.max(.15,mix['_l'+k]||.5))}catch(e){toast(e.message)}}},[img(k),h('span',{class:'amb-sn'},[h('b',{text:t.s||t.n}),h('small',{class:'amb-sv'})])]);
    const row=h('div',{class:'amb-snd'},[tg,r]);row.k=k;row.r=r;return row});
  const tmr=h('div',{class:'amb-tmr'},[h('span',{text:'Kapanma'}),...[0,15,30,60,90].map(m=>h('button',{type:'button',class:(mix._sl||0)===m?'on':'',text:m?m+' dk':'Kapalı',onclick:e=>{mix._sl=m;keep();uykuKur(true);paint();e.currentTarget.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.currentTarget))}}))]);
  const draw=()=>{const d=hal(),p=acik&&!takili,kal=acik&&mix._se?Math.max(1,Math.ceil((mix._se-Date.now())/6e4)):0;tmr.firstChild.textContent=kal?'Kapanma · '+kal+' dk kaldı':'Kapanma';
    const cover=coverUrl(curCover());cov.style.backgroundImage=cover;hero.style.setProperty('--hbg',cover);hero.classList.toggle('on',p);
    hero.querySelector('.amb-hk').textContent={caliyor:'Şimdi çalıyor',yukleniyor:'Yükleniyor',bekliyor:'Devam için dokun',kapali:'Duraklatıldı'}[d];ttl.textContent=label();sub.textContent=subText();setPP(pp,p);mv.set(vol());
    pres.forEach((b,i)=>b.classList.toggle('on',p&&mix._p===PRE[i][0]));
    rows.forEach(r=>{const on=mix[r.k]>.001;r.classList.toggle('on',on);r.r.set(mix[r.k]||0);r.querySelector('.amb-sv').textContent=(T[r.k].s?'gürültü · ':'')+(on?'%'+Math.round((mix[r.k]||0)*100):'Kapalı')})};
  painters.add(draw);sheetDraw=draw;draw();const dk=setInterval(()=>{if(sheetDraw!==draw)return clearInterval(dk);if(mix._se)draw()},20000);
  return [h('div',{class:'amb'},[h('div',{class:'amb-hd'},[h('b',{text:'Ortam sesleri'}),h('small',{text:'Kesintisiz döngü · kulaklıkla daha güzel'})]),hero,vrow,
    h('div',{class:'amb-gl',text:'Ortamlar'}),h('div',{class:'amb-pres'},pres),
    h('div',{class:'amb-gl',text:'Kendi karışımın'}),h('div',{class:'amb-list'},rows),tmr]),
    h('button',{class:'ab b mt',text:'Kapat',onclick:()=>close()})]})}
/* panel kapanınca (kaydırarak ya da dışarı dokunarak) çip geri gelsin */
new MutationObserver(()=>{if(document.body.classList.contains('amb-open')&&!document.querySelector('#sheets .amb')){document.body.classList.remove('amb-open');if(sheetDraw){painters.delete(sheetDraw);sheetDraw=null}paint()}}).observe(document.body,{childList:true,subtree:true});
/* Kapanma: bitiş saati saklanır. Sayfa yenilense de, telefon zamanlayıcıyı geciktirse de o saatte susar; her yeni başlatışta baştan sayar. */
let slT=0;
function uykuKur(bastan){clearTimeout(slT);const m=mix._sl||0;
  if(!m||!acik){if(mix._se){delete mix._se;keep()}return}
  if(bastan||!mix._se){mix._se=Date.now()+m*60000;keep()}
  slT=setTimeout(uykuBak,Math.max(0,mix._se-Date.now())+40)}
function uykuBak(){if(!acik||!mix._se)return;if(Date.now()<mix._se)return uykuKur();stopAll(1.2);toast('Ortam sesleri kapandı')}

/* ---------- Sayaç sayfasındaki ortam sesleri şeridi ---------- */
function bar(){const cov=h('i',{class:'amb-bc'}),nm=h('b'),sb=h('small'),pp=h('button',{type:'button',class:'amb-bpp',onclick:e=>{e.stopPropagation();toggle()}});
  const b=h('div',{class:'amb-bar',role:'button',tabindex:'0','aria-label':'Ortam sesleri',onclick:()=>{if(!uyanan())open()},onkeydown:e=>{if(e.key==='Enter'&&e.target===e.currentTarget)open()}},[cov,h('span',{class:'amb-bx'},[nm,sb]),pp]);
  const draw=()=>{const d=hal(),p=d==='caliyor'||d==='yukleniyor';cov.style.backgroundImage=coverUrl(curCover());b.classList.toggle('on',p);b.classList.toggle('yuk',d==='yukleniyor');b.classList.toggle('wait',takili);
    nm.textContent=acik?label():'Ortam sesleri';nm.dataset.k=!acik?'Sesler':takili?'Devam et':label();sb.textContent=acik?altYazi():'Kütüphane, Kış Evi, yağmur, deniz…';setPP(pp,p)};
  painters.add(draw);draw();return b}
function placeBar(){const c=document.querySelector('#p-calisma #clock');if(!c||document.querySelector('#p-calisma .amb-bar'))return;const card=c.closest('.card');if(card)card.after(bar())}

/* ---------- düğmeler ---------- */
const HP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0118 0v2"/><rect x="2.5" y="14" width="4.5" height="7" rx="2"/><rect x="17" y="14" width="4.5" height="7" rx="2"/></svg>';
function btn(extra){const b=h('button',{type:'button',class:'amb-btn '+(extra||''),'data-amb-btn':'',title:'Ortam sesleri','aria-label':'Ortam sesleri',onclick:()=>open()});b.innerHTML=HP;if(playing())b.classList.add('on');return b}
window.amb={open,stopAll:()=>stopAll(),setVol,preset,level:k=>playing()?mix[k]||0:0,play:()=>{try{playMix()}catch(e){}},toggle,get playing(){return playing()},T,PRE};window.ambBtn=btn;
/* yüzen sayaç penceresi: tek düğme, basınca durur, basınca devam eder */
function floatBtn(){const tools=document.querySelector('.tf .tf-tools');if(!tools||tools.querySelector('.tf-amb'))return;
  const b=h('button',{type:'button',class:'tf-amb',title:'Ortam sesleri'});
  const draw=()=>{const p=playing();if(!b.firstChild)b.innerHTML=HP;b.classList.toggle('on',p);b.classList.toggle('yuk',hal()==='yukleniyor');b.setAttribute('aria-label',p?'Ortam seslerini durdur':'Ortam seslerini başlat');b.title=p?'Sesi durdur':'Sesi başlat'};
  b.onclick=e=>{e.stopPropagation();toggle()};['pointerdown','touchstart','mousedown'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));
  painters.add(draw);draw();tools.prepend(b)}
/* tam ekran odak: çarpının hemen solunda kulaklık (bas: durdur, bas: devam) */
function fzBtn(){const x=document.querySelector('.fz>.fz-x');if(!x||x.parentNode.querySelector('.fz-amb'))return;
  const b=h('button',{type:'button',class:'fz-amb'});
  const draw=()=>{const p=playing();if(!b.firstChild)b.innerHTML=HP;b.classList.toggle('on',p);b.classList.toggle('yuk',hal()==='yukleniyor');b.setAttribute('aria-label',p?'Ortam seslerini durdur':'Ortam seslerini başlat');b.title=p?'Sesi durdur':'Sesi başlat'};
  b.onclick=e=>{e.stopPropagation();toggle()};painters.add(draw);draw();
  /* yanında ayar düğmesi: karışımı, ortamları ve ses düzeyini tam ekrandan çıkmadan ayarla */
  const st=h('button',{type:'button',class:'fz-amb fz-amb-s','aria-label':'Ortam seslerini ayarla',title:'Ortam seslerini ayarla',onclick:e=>{e.stopPropagation();open()}});
  st.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>';
  x.before(st,b)}
/* yalnızca öğe eklenip çıkınca ve karede bir kez (saniyelik yazı güncellemelerinde çalışmaz) */
{let q=0;new MutationObserver(recs=>{if(q||!recs.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))return;q=requestAnimationFrame(()=>{q=0;floatBtn();placeBar();fzBtn()})}).observe(document.body,{childList:true,subtree:true})}floatBtn();placeBar();
/* Sayfa yenilenince kaldığı yerden: tarayıcılar sesin kendiliğinden başlamasına çoğu zaman izin vermez. Sayfa yerleşince denenir; olmazsa ilk dokunuşta sürer. */
if(mix._on&&secili().length&&!(mix._se&&mix._se<Date.now())){acik=takili=true;setTimeout(()=>{const f=()=>{if(acik&&!ctx)try{playMix()}catch(e){stopAll()}};window.requestIdleCallback?requestIdleCallback(f,{timeout:2500}):f()},1200)}
else if(mix._on||mix._se){mix._on=0;delete mix._se;keep()}
paint();
})();
