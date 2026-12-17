/* Studora: Ortam sesleri
   Gerçek kayıtlar (snd/*.mp3): yağmur, deniz, şömine, doğa, kahverengi gürültü. Her biri en uygun yerden kesildi,
   sonu başına 4 sn eşit güçte geçişle kaynaştırıldı ve ses seviyeleri eşitlendi; döngü noktası duyulmaz.
   Çalarken her ses iki kopyayla çalınır: biri biterken diğeri 1 sn'lik geçişle devreye girer (MP3'ün başındaki ve
   sonundaki minik sessizlik de böylece duyulmaz). Sesler akışla çalındığı için telefonun belleğini doldurmaz.
   Pembe gürültü tarayıcıda üretilir. Karışım bu cihazda hatırlanır. Kapak görselleri snd/art/.
   Erişim: Sayaç sayfasındaki şerit ve kulaklık düğmesi, çalışma odası, odak sahnesi, yüzen sayaçta tek çal/durdur düğmesi.
   Kullanım: window.amb.open() · window.amb.toggle() · window.ambBtn(class) */
(()=>{
const KEY='studora_amb2',ART='snd/art/';
const T={
  yagmur:{n:'Yağmur',f:'snd/yagmur.mp3?v=2'},deniz:{n:'Deniz',f:'snd/deniz.mp3'},ates:{n:'Şömine',f:'snd/ates.mp3'},
  doga:{n:'Orman',f:'snd/doga.mp3'},brown:{n:'Kahverengi gürültü',s:'Kahverengi',f:'snd/brown.mp3'},pembe:{n:'Pembe gürültü',s:'Pembe',g:1}};
const PRE=[['m1','Yağmurlu Orman',{yagmur:.55,doga:.5}],['m2','Şömine ve Yağmur',{ates:.62,yagmur:.4}],['m3','Sahil Ateşi',{deniz:.6,ates:.42}],
  ['m4','Derin Odak',{brown:.6,yagmur:.16}],['m5','Fırtınalı Deniz',{deniz:.66,yagmur:.55,brown:.14}],['m6','Orman Kampı',{doga:.55,ates:.48}],
  ['m8','Sahil Ormanı',{deniz:.55,doga:.4}]];
let ctx=null,master=null;const V={};   /* çalan sesler */
let mix={};try{mix=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){mix={}}
['kafe','piyano'].forEach(k=>{delete mix[k];delete mix['_l'+k]});if(mix._p&&!PRE.some(p=>p[0]===mix._p))mix._p='';
const vol=()=>mix._m==null?.8:mix._m;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mix))}catch(e){}};
const ensure=()=>{if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Tarayıcın ses çalmayı desteklemiyor');ctx=new AC();master=ctx.createGain();master.gain.value=vol();master.connect(ctx.destination)};

/* ---------- gerçek kayıt: iki kopyalı, geçişli döngü ---------- */
const XF=1.0;
function fileVoice(k){const bus=ctx.createGain();bus.gain.value=0;
  // İki döngü kopyasını aynı filtreden geçir. Diğer seslerin karışımı değişmez.
  if(k==='yagmur'){
    const rumble=ctx.createBiquadFilter(),bass=ctx.createBiquadFilter();
    rumble.type='highpass';rumble.frequency.value=70;rumble.Q.value=-3;
    bass.type='lowshelf';bass.frequency.value=300;bass.gain.value=-16;
    bus.connect(rumble).connect(bass).connect(master)
  }else bus.connect(master);
  const mk=()=>{const el=new Audio(T[k].f);el.preload='auto';el.loop=false;const src=ctx.createMediaElementSource(el),g=ctx.createGain();g.gain.value=0;src.connect(g);g.connect(bus);return {el,g}};
  const A=[mk(),mk()];let cur=0,xf=false,dead=false;
  const curve=(g,up)=>{const n=32,c=new Float32Array(n);for(let i=0;i<n;i++){const t=i/(n-1);c[i]=up?Math.sin(t*Math.PI/2):Math.cos(t*Math.PI/2)}try{g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setValueCurveAtTime(c,ctx.currentTime,XF)}catch(e){g.gain.value=up?1:0}};
  const start=()=>{const a=A[cur];a.g.gain.value=1;const go=()=>{if(dead)return;try{a.el.currentTime=Math.random()*Math.max(0,(a.el.duration||30)-12)}catch(e){}a.el.play().catch(()=>{})};a.el.readyState>=1?go():a.el.addEventListener('loadedmetadata',go,{once:true})};
  const tick=()=>{const a=A[cur];if(dead||xf||!a.el.duration||a.el.paused)return;if(a.el.currentTime>=a.el.duration-XF-.15){xf=true;const b=A[1-cur];b.el.currentTime=0;
    b.el.play().then(()=>{curve(b.g,true);curve(a.g,false);setTimeout(()=>{a.el.pause();cur=1-cur;xf=false},XF*1000+120)}).catch(()=>{xf=false})}};
  /* yedek: zamanlayıcı yavaşlasa da kopya biterse diğeri hemen devralır */
  A.forEach((a,i)=>a.el.addEventListener('ended',()=>{if(!dead&&i===cur&&!xf){const b=A[1-i];b.g.gain.value=1;b.el.currentTime=0;b.el.play().catch(()=>{});cur=1-i}}));
  const it=setInterval(tick,200);
  return {bus,start,kick(){const a=A[cur];if(a.el.paused&&!dead)a.el.play().catch(()=>{})},stop(){dead=true;clearInterval(it);A.forEach(a=>{try{a.el.pause();a.el.removeAttribute('src');a.el.load()}catch(e){}})}}}

/* ---------- üretilen ses: pembe gürültü ---------- */
const SR=22050;
function rnd(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)/4294967296)}}
function pinkN(n,r){const a=new Float32Array(n);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<n;i++){const w=r()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;a[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}return a}
function norm(a,p){let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]));const g=m?p/m:1;for(let i=0;i<a.length;i++)a[i]*=g;return a}
function loopify(a,f){const n=a.length-f,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i];for(let i=0;i<f;i++){const t=i/f;o[i]=a[n+i]*Math.cos(t*Math.PI/2)+a[i]*Math.sin(t*Math.PI/2)}return o}
const GEN={pembe:r=>norm(pinkN(SR*12,r),.4)};
function genVoice(k){const bus=ctx.createGain();bus.gain.value=0;bus.connect(master);
  const r=rnd(k.split('').reduce((s,c)=>s*31+c.charCodeAt(0),7));const a=loopify(GEN[k](r),Math.floor(SR*.6));const b=ctx.createBuffer(1,a.length,SR);b.copyToChannel(a,0);
  const src=ctx.createBufferSource();src.buffer=b;src.loop=true;src.connect(bus);
  return {bus,start(){src.start(0,Math.random()*b.duration)},stop(){try{src.stop()}catch(e){}}}}

/* ---------- karıştırıcı ---------- */
function on(k){ensure();if(ctx.state==='suspended')ctx.resume();if(V[k])return;const v=T[k].g?genVoice(k):fileVoice(k);V[k]=v;v.start();v.bus.gain.setTargetAtTime(mix[k]||.5,ctx.currentTime,.5)}
function off(k){const v=V[k];if(!v)return;v.bus.gain.setTargetAtTime(0,ctx.currentTime,.35);delete V[k];setTimeout(()=>v.stop(),1600)}
function setVol(k,x){mix[k]=x;mix._p='';keep();if(x<=.001)off(k);else if(!V[k])on(k);else V[k].bus.gain.setTargetAtTime(x,ctx.currentTime,.12);paint()}
function stopAll(){Object.keys(V).forEach(off);paint()}
function playMix(){const ks=Object.keys(T).filter(k=>(mix[k]||0)>.001);if(!ks.length)return preset(PRE[0]);ks.forEach(on);paint()}
function preset(p){Object.keys(T).forEach(k=>{mix[k]=p[2][k]||0});mix._p=p[0];keep();ensure();Object.keys(T).forEach(k=>{if(mix[k]>.001){if(!V[k])on(k);else V[k].bus.gain.setTargetAtTime(mix[k],ctx.currentTime,.3)}else off(k)});paint()}
const playing=()=>Object.keys(V).length>0;
const setMaster=x=>{mix._m=x;keep();if(master)master.gain.setTargetAtTime(x,ctx.currentTime,.1);paint()};
const label=()=>{const p=PRE.find(x=>x[0]===mix._p);if(p)return p[1];const ks=Object.keys(V);return ks.length===1?T[ks[0]].n:ks.length?ks.length+' ses':'Ortam sesleri'};
const thumbs=()=>{const p=PRE.find(x=>x[0]===mix._p);return p?[p[0]]:Object.keys(V).slice(0,3)};
const img=(id,cls)=>h('i',{class:cls||'amb-img',style:'background-image:url('+ART+id+'.jpg)'});

/* ---------- çalıyor çipi ---------- */
const chip=h('button',{type:'button',class:'amb-chip',hidden:'',onclick:()=>open()},[h('span',{class:'amb-ct'}),h('span',{class:'amb-eq'},[h('i'),h('i'),h('i')]),h('b',{class:'amb-t'}),h('span',{class:'amb-x',title:'Durdur',onclick:e=>{e.stopPropagation();if(pending){pending=false;off_();mix._on=0;keep()}stopAll();paint()}},'×')]);
document.body.append(chip);
const painters=new Set();
/* sayfa yenilenince kaldığı yerden: çalıyor muydu bilgisi saklanır; tarayıcı sesi kendiliğinden başlatmaya izin vermezse ilk dokunuşta devam eder */
let pending=false;
function paint(){const p=playing();if(!pending){const v=p?1:0;if((mix._on||0)!==v){mix._on=v;keep()}}
  chip.hidden=!(p||pending);chip.classList.toggle('wait',pending);
  if(p||pending){chip.querySelector('.amb-t').textContent=pending?((PRE.find(x=>x[0]===mix._p)||[])[1]||subText())+' · devam için dokun':label();chip.querySelector('.amb-ct').replaceChildren(...thumbs().map(t=>img(t)))}
  document.querySelectorAll('[data-amb-btn]').forEach(b=>b.classList.toggle('on',p&&!pending));painters.forEach(f=>{try{f()}catch(e){}})}

/* ---------- kaydırıcı: dolu kısmı renkli, sürüklerken panel yeniden çizilmez ---------- */
function slider(v,fn,label){const r=h('input',{type:'range',class:'amb-r',min:0,max:1,step:.01,'aria-label':label});r.value=String(v);
  const fill=()=>r.style.setProperty('--v',(+r.value*100)+'%');fill();
  r.addEventListener('input',()=>{fill();fn(+r.value)});r.set=x=>{if(document.activeElement!==r||!r.matches(':active')){r.value=String(x);fill()}};return r}
const PLAY='<svg viewBox="0 0 24 24" fill="currentColor"><path d="M8 5.5v13a1 1 0 001.5.86l10.5-6.5a1 1 0 000-1.72L9.5 4.64A1 1 0 008 5.5z"/></svg>';
const PAUSE='<svg viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="5" width="4.2" height="14" rx="1.3"/><rect x="13.8" y="5" width="4.2" height="14" rx="1.3"/></svg>';
const VOL='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4 4 0 010 6M18 6.5a7.5 7.5 0 010 11"/></svg>';
const setPP=(b,p)=>{b.innerHTML=p?PAUSE:PLAY;b.setAttribute('aria-label',p?'Sesleri durdur':'Sesleri çal');b.classList.toggle('on',p)};
const toggle=()=>{try{playing()?stopAll():playMix()}catch(e){toast(e.message)}};
const curCover=()=>{const p=PRE.find(x=>x[0]===mix._p);return p?p[0]:(Object.keys(V)[0]||Object.keys(T).find(k=>(mix[k]||0)>.001)||'m1')};
const subText=()=>{const ks=playing()?Object.keys(V):Object.keys(T).filter(k=>(mix[k]||0)>.001);return ks.length?ks.map(k=>T[k].n).join(' · '):'Bir ortam seç'};

/* Ortamlar şeridinin altındaki kaydırma çubuğu: şeritle birlikte akar, tutup sürüklenebilir, boşluğa dokununca oraya gider */
function presScroller(pres){const box=h('div',{class:'amb-pres'},pres),th=h('i',{class:'amb-sth'}),tr=h('div',{class:'amb-str',role:'scrollbar','aria-orientation':'horizontal','aria-label':'Ortamları kaydır'},[th]);
  const m=()=>{const sw=box.scrollWidth,cw=box.clientWidth,max=Math.max(1,sw-cw),w=Math.min(1,cw/Math.max(1,sw)),f=box.scrollLeft/max;return{max,w,f}};
  let raf=0;const upd=()=>{raf=0;const{w,f}=m();tr.hidden=w>=.995;th.style.width=(w*100)+'%';th.style.transform='translateX('+(f*(1/w-1)*100)+'%)'};
  const q=()=>{if(!raf)raf=requestAnimationFrame(upd)};
  box.addEventListener('scroll',q,{passive:true});try{new ResizeObserver(q).observe(box)}catch(e){}setTimeout(q,60);
  let drag=null;
  tr.addEventListener('pointerdown',e=>{const r=tr.getBoundingClientRect(),{max,w}=m(),tw=r.width*w,tl=r.left+(box.scrollLeft/max)*(r.width-tw);
    if(e.target!==th){box.scrollTo({left:((e.clientX-r.left-tw/2)/(r.width-tw))*max,behavior:'smooth'});return}
    drag={x:e.clientX,s:box.scrollLeft,k:max/Math.max(1,r.width-tw)};tr.classList.add('drag');box.style.scrollSnapType='none';th.setPointerCapture(e.pointerId);e.preventDefault()});
  th.addEventListener('pointermove',e=>{if(!drag)return;box.scrollLeft=drag.s+(e.clientX-drag.x)*drag.k});
  const end=()=>{if(!drag)return;drag=null;tr.classList.remove('drag');box.style.scrollSnapType=''};th.addEventListener('pointerup',end);th.addEventListener('pointercancel',end);
  return [box,tr]}

/* ---------- ana panel ---------- */
let sheetDraw=null;
function open(){document.body.classList.add('amb-open');openSheet(close=>{
  /* şimdi çalan */
  const cov=h('i',{class:'amb-hc'}),ttl=h('b',{class:'amb-ht'}),sub=h('small',{class:'amb-hs'}),pp=h('button',{type:'button',class:'amb-pp',onclick:toggle});
  const mv=slider(vol(),setMaster,'Ana ses düzeyi');
  const hero=h('div',{class:'amb-hero'},[cov,h('div',{class:'amb-hx'},[h('small',{class:'amb-hk'}),ttl,sub]),pp]);
  const vrow=h('label',{class:'amb-vrow'},[h('span',{class:'amb-vi'}),mv]);vrow.firstChild.innerHTML=VOL;
  /* ortamlar */
  const pres=PRE.map(p=>h('button',{type:'button',class:'amb-pre',onclick:()=>{try{mix._p===p[0]&&playing()?stopAll():preset(p)}catch(e){toast(e.message)}}},[img(p[0],'amb-cov'),h('span',{class:'amb-eq'},[h('i'),h('i'),h('i')]),h('span',{class:'amb-pn'},[h('b',{text:p[1]}),h('small',{text:Object.keys(p[2]).map(k=>T[k].n.split(' ')[0]).join(' · ')})])]));
  /* tek tek sesler */
  const rows=Object.entries(T).map(([k,t])=>{const r=slider(mix[k]||0,x=>{try{setVol(k,x)}catch(e){toast(e.message)}},t.n+' düzeyi');
    const tg=h('button',{type:'button',class:'amb-st',onclick:()=>{try{if(V[k]){mix['_l'+k]=mix[k]||.5;setVol(k,0)}else setVol(k,Math.max(.15,mix['_l'+k]||.5))}catch(e){toast(e.message)}}},[img(k),h('span',{class:'amb-sn'},[h('b',{text:t.s||t.n}),h('small',{class:'amb-sv'})])]);
    const row=h('div',{class:'amb-snd'},[tg,r]);row.k=k;row.r=r;return row});
  const tmr=h('div',{class:'amb-tmr'},[h('span',{text:'Kapanma'}),...[0,15,30,60,90].map(m=>h('button',{type:'button',class:(mix._sl||0)===m?'on':'',text:m?m+' dk':'Kapalı',onclick:e=>{mix._sl=m;keep();sleepSet(m);e.currentTarget.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.currentTarget))}}))]);
  const draw=()=>{const p=playing(),cp=PRE.find(x=>x[0]===mix._p);
    cov.style.backgroundImage='url('+ART+curCover()+'.jpg)';hero.style.setProperty('--hbg','url('+ART+curCover()+'.jpg)');hero.classList.toggle('on',p);
    hero.querySelector('.amb-hk').textContent=p?'Şimdi çalıyor':'Duraklatıldı';ttl.textContent=cp?cp[1]:(playing()?label():'Ortam sesleri');sub.textContent=subText();setPP(pp,p);mv.set(vol());
    pres.forEach((b,i)=>b.classList.toggle('on',p&&mix._p===PRE[i][0]));
    rows.forEach(r=>{const on=!!V[r.k];r.classList.toggle('on',on);r.r.set(mix[r.k]||0);r.querySelector('.amb-sv').textContent=(T[r.k].s?'gürültü · ':'')+(on?'%'+Math.round((mix[r.k]||0)*100):'Kapalı')})};
  painters.add(draw);sheetDraw=draw;draw();
  return [h('div',{class:'amb'},[h('div',{class:'amb-hd'},[h('b',{text:'Ortam sesleri'}),h('small',{text:'Kesintisiz döngü · kulaklıkla daha güzel'})]),hero,vrow,
    h('div',{class:'amb-gl',text:'Ortamlar'}),...presScroller(pres),
    h('div',{class:'amb-gl',text:'Kendi karışımın'}),h('div',{class:'amb-list'},rows),tmr]),
    h('button',{class:'ab b mt',text:'Kapat',onclick:()=>close()})]})}
/* panel kapanınca (kaydırarak ya da dışarı dokunarak) çip geri gelsin */
new MutationObserver(()=>{if(document.body.classList.contains('amb-open')&&!document.querySelector('#sheets .amb')){document.body.classList.remove('amb-open');if(sheetDraw){painters.delete(sheetDraw);sheetDraw=null}paint()}}).observe(document.body,{childList:true,subtree:true});
let slT=0;function sleepSet(m){clearTimeout(slT);if(m)slT=setTimeout(()=>{stopAll();toast('Ortam sesleri kapandı')},m*60000)}

/* ---------- Sayaç sayfasındaki ortam sesleri şeridi ---------- */
function bar(){const cov=h('i',{class:'amb-bc'}),nm=h('b'),sb=h('small'),pp=h('button',{type:'button',class:'amb-bpp',onclick:e=>{e.stopPropagation();toggle()}});
  const b=h('div',{class:'amb-bar',role:'button',tabindex:'0','aria-label':'Ortam sesleri',onclick:()=>open(),onkeydown:e=>{if(e.key==='Enter'&&e.target===e.currentTarget)open()}},[cov,h('span',{class:'amb-bx'},[nm,sb]),pp]);
  const draw=()=>{const p=playing()&&!pending;cov.style.backgroundImage='url('+ART+curCover()+'.jpg)';b.classList.toggle('on',p);b.classList.toggle('wait',pending);nm.textContent=p?label():pending?'Kaldığın yerden devam et':'Ortam sesleri';sb.textContent=p?subText():pending?subText()+' · sayfaya dokun':'Yağmur, deniz, şömine, orman…';setPP(pp,p)};
  painters.add(draw);draw();return b}
function placeBar(){const c=document.querySelector('#p-calisma #clock');if(!c||document.querySelector('#p-calisma .amb-bar'))return;const card=c.closest('.card');if(card)card.after(bar())}

/* ---------- düğmeler ---------- */
const HP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0118 0v2"/><rect x="2.5" y="14" width="4.5" height="7" rx="2"/><rect x="17" y="14" width="4.5" height="7" rx="2"/></svg>';
function btn(extra){const b=h('button',{type:'button',class:'amb-btn '+(extra||''),'data-amb-btn':'',title:'Ortam sesleri','aria-label':'Ortam sesleri',onclick:()=>open()});b.innerHTML=HP;if(playing())b.classList.add('on');return b}
window.amb={open,stopAll,play:()=>{try{playMix()}catch(e){}},toggle,get playing(){return playing()},T,PRE};window.ambBtn=btn;
/* Sayaç sayfasının sağ üstünde kulaklık: ortam sesleri panelini açar (çalarken yeşil) */
const tm=document.querySelector('#p-calisma .nb');if(tm&&!tm.querySelector('.amb-btn'))tm.append(btn('tb'));
/* yüzen sayaç penceresi: tek düğme, basınca durur, basınca devam eder */
function floatBtn(){const tools=document.querySelector('.tf .tf-tools');if(!tools||tools.querySelector('.tf-amb'))return;
  const b=h('button',{type:'button',class:'tf-amb',title:'Ortam sesleri'});
  const draw=()=>{const p=playing();if(!b.firstChild)b.innerHTML=HP;b.classList.toggle('on',p);b.setAttribute('aria-label',p?'Ortam seslerini durdur':'Ortam seslerini başlat');b.title=p?'Sesi durdur':'Sesi başlat'};
  b.onclick=e=>{e.stopPropagation();toggle()};['pointerdown','touchstart','mousedown'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));
  painters.add(draw);draw();tools.prepend(b)}
/* tam ekran odak: çarpının hemen solunda kulaklık (bas: durdur, bas: devam) */
function fzBtn(){const x=document.querySelector('.fz>.fz-x');if(!x||x.parentNode.querySelector('.fz-amb'))return;
  const b=h('button',{type:'button',class:'fz-amb'});
  const draw=()=>{const p=playing()&&!pending;b.innerHTML=HP;b.classList.toggle('on',p);b.setAttribute('aria-label',p?'Ortam seslerini durdur':'Ortam seslerini başlat');b.title=p?'Sesi durdur':'Sesi başlat'};
  b.onclick=e=>{e.stopPropagation();if(pending){resume()}else toggle()};painters.add(draw);draw();
  /* yanında ayar düğmesi: karışımı, ortamları ve ses düzeyini tam ekrandan çıkmadan ayarla */
  const st=h('button',{type:'button',class:'fz-amb fz-amb-s','aria-label':'Ortam seslerini ayarla',title:'Ortam seslerini ayarla',onclick:e=>{e.stopPropagation();open()}});
  st.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/></svg>';
  x.before(st,b)}
/* yalnızca öğe eklenip çıkınca ve karede bir kez (saniyelik yazı güncellemelerinde çalışmaz) */
{let q=0;new MutationObserver(recs=>{if(q||!recs.some(r=>[...r.addedNodes,...r.removedNodes].some(n=>n.nodeType===1)))return;q=requestAnimationFrame(()=>{q=0;floatBtn();placeBar();fzBtn()})}).observe(document.body,{childList:true,subtree:true})}floatBtn();placeBar();
/* Sayfa yenilenince: tarayıcılar sesin kendi kendine başlamasına çoğu zaman izin vermez.
   Önce hemen başlatmayı dener; olmazsa ilk tıklama / dokunuş / tuşta devam eder. Dinleyiciler ancak ses gerçekten çalınca kalkar. */
const evs=['click','touchend','pointerup','mousedown','keydown'];
const off_=()=>evs.forEach(ev=>document.removeEventListener(ev,resume,true));
function started(){return ctx&&ctx.state==='running'&&playing()}
function resume(){if(!pending)return;try{if(!playing())playMix();else if(ctx&&ctx.state!=='running')ctx.resume();
    Object.values(V).forEach(v=>v.kick&&v.kick())}catch(e){}
  setTimeout(()=>{if(pending&&started()){pending=false;off_();paint()}},250)}
if(mix._on&&Object.keys(T).some(k=>(mix[k]||0)>.001)){pending=true;evs.forEach(ev=>document.addEventListener(ev,resume,true));
  setTimeout(()=>{try{playMix()}catch(e){}setTimeout(()=>{if(pending&&started()){pending=false;off_()}paint()},400)},300)}
paint();
})();
