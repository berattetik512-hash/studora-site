/* Studora: Ortam sesleri
   Gerçek kayıtlar (snd/*.mp3): yağmur, deniz, şömine, doğa, kahverengi gürültü. Her biri en uygun yerden kesildi,
   sonu başına 4 sn eşit güçte geçişle kaynaştırıldı ve ses seviyeleri eşitlendi; döngü noktası duyulmaz.
   Çalarken her ses iki kopyayla çalınır: biri biterken diğeri 1 sn'lik geçişle devreye girer (MP3'ün başındaki ve
   sonundaki minik sessizlik de böylece duyulmaz). Sesler akışla çalındığı için telefonun belleğini doldurmaz.
   Kafe, piyano ve pembe gürültü tarayıcıda üretilir. Karışım bu cihazda hatırlanır. Kapak görselleri snd/art/.
   Kullanım: window.amb.open() · window.ambBtn(class) · window.ambMini(kutu)  (yüzen pencere ve dış pencere için) */
(()=>{
const KEY='studora_amb2',ART='snd/art/';
const T={
  yagmur:{n:'Yağmur',f:'snd/yagmur.mp3'},deniz:{n:'Deniz',f:'snd/deniz.mp3'},ates:{n:'Şömine',f:'snd/ates.mp3'},
  doga:{n:'Doğa',f:'snd/doga.mp3'},brown:{n:'Kahverengi gürültü',f:'snd/brown.mp3'},
  kafe:{n:'Kafe',g:1},piyano:{n:'Sakin piyano',g:1},pembe:{n:'Pembe gürültü',g:1}};
const PRE=[['m1','Yağmurlu Orman',{yagmur:.55,doga:.5}],['m2','Şömine ve Yağmur',{ates:.62,yagmur:.4}],['m3','Sahil Ateşi',{deniz:.6,ates:.42}],
  ['m4','Derin Odak',{brown:.6,yagmur:.16}],['m5','Fırtınalı Deniz',{deniz:.66,yagmur:.55,brown:.14}],['m6','Orman Kampı',{doga:.55,ates:.48}],
  ['m7','Yağmurlu Kafe',{yagmur:.45,kafe:.34,piyano:.16}],['m8','Sahil Ormanı',{deniz:.55,doga:.4}],['m9','Gece Çalışması',{brown:.42,piyano:.24}]];
let ctx=null,master=null;const V={};   /* çalan sesler */
let mix={};try{mix=JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){mix={}}
const vol=()=>mix._m==null?.8:mix._m;
const keep=()=>{try{localStorage.setItem(KEY,JSON.stringify(mix))}catch(e){}};
const ensure=()=>{if(ctx)return;const AC=window.AudioContext||window.webkitAudioContext;if(!AC)throw new Error('Tarayıcın ses çalmayı desteklemiyor');ctx=new AC();master=ctx.createGain();master.gain.value=vol();master.connect(ctx.destination)};

/* ---------- gerçek kayıt: iki kopyalı, geçişli döngü ---------- */
const XF=1.0;
function fileVoice(k){const bus=ctx.createGain();bus.gain.value=0;bus.connect(master);
  const mk=()=>{const el=new Audio(T[k].f);el.preload='auto';el.loop=false;const src=ctx.createMediaElementSource(el),g=ctx.createGain();g.gain.value=0;src.connect(g);g.connect(bus);return {el,g}};
  const A=[mk(),mk()];let cur=0,xf=false,dead=false;
  const curve=(g,up)=>{const n=32,c=new Float32Array(n);for(let i=0;i<n;i++){const t=i/(n-1);c[i]=up?Math.sin(t*Math.PI/2):Math.cos(t*Math.PI/2)}try{g.gain.cancelScheduledValues(ctx.currentTime);g.gain.setValueCurveAtTime(c,ctx.currentTime,XF)}catch(e){g.gain.value=up?1:0}};
  const start=()=>{const a=A[cur];a.g.gain.value=1;const go=()=>{if(dead)return;try{a.el.currentTime=Math.random()*Math.max(0,(a.el.duration||30)-12)}catch(e){}a.el.play().catch(()=>{})};a.el.readyState>=1?go():a.el.addEventListener('loadedmetadata',go,{once:true})};
  const tick=()=>{const a=A[cur];if(dead||xf||!a.el.duration||a.el.paused)return;if(a.el.currentTime>=a.el.duration-XF-.15){xf=true;const b=A[1-cur];b.el.currentTime=0;
    b.el.play().then(()=>{curve(b.g,true);curve(a.g,false);setTimeout(()=>{a.el.pause();cur=1-cur;xf=false},XF*1000+120)}).catch(()=>{xf=false})}};
  /* yedek: zamanlayıcı yavaşlasa da kopya biterse diğeri hemen devralır */
  A.forEach((a,i)=>a.el.addEventListener('ended',()=>{if(!dead&&i===cur&&!xf){const b=A[1-i];b.g.gain.value=1;b.el.currentTime=0;b.el.play().catch(()=>{});cur=1-i}}));
  const it=setInterval(tick,200);
  return {bus,start,stop(){dead=true;clearInterval(it);A.forEach(a=>{try{a.el.pause();a.el.removeAttribute('src');a.el.load()}catch(e){}})}}}

/* ---------- üretilen sesler (kafe, piyano, pembe gürültü) ---------- */
const SR=22050;
function rnd(seed){let s=seed>>>0||1;return()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return((s>>>0)/4294967296)}}
function brownN(n,r){const a=new Float32Array(n);let l=0;for(let i=0;i<n;i++){l=(l+.02*(r()*2-1))/1.02;a[i]=l*3.5}return a}
function pinkN(n,r){const a=new Float32Array(n);let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;for(let i=0;i<n;i++){const w=r()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;a[i]=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.11;b6=w*.115926}return a}
function lp(a,f){const k=Math.exp(-2*Math.PI*f/SR);let y=0;for(let i=0;i<a.length;i++){y=(1-k)*a[i]+k*y;a[i]=y}return a}
function hp(a,f){const k=Math.exp(-2*Math.PI*f/SR);let y=0,x0=0;for(let i=0;i<a.length;i++){const x=a[i];y=k*(y+x-x0);x0=x;a[i]=y}return a}
function norm(a,p){let m=0;for(let i=0;i<a.length;i++)m=Math.max(m,Math.abs(a[i]));const g=m?p/m:1;for(let i=0;i<a.length;i++)a[i]*=g;return a}
function loopify(a,f){const n=a.length-f,o=new Float32Array(n);for(let i=0;i<n;i++)o[i]=a[i];for(let i=0;i<f;i++){const t=i/f;o[i]=a[n+i]*Math.cos(t*Math.PI/2)+a[i]*Math.sin(t*Math.PI/2)}return o}
const GEN={
  pembe:r=>norm(pinkN(SR*12,r),.4),
  kafe:r=>{const n=SR*16,a=lp(brownN(n,r),900);norm(a,.25);const m=hp(lp(new Float32Array(n).map(()=>r()*2-1),900),250);norm(m,1);let env=0;
    for(let i=0;i<n;i++){if(i%400===0)env=.5+.5*Math.sin(i/SR*(1.3+r()*.4)+r());a[i]+=m[i]*.12*(.4+.6*env)}
    for(let k=0;k<9;k++){const at=Math.floor(r()*(n-SR)),f=2200+r()*2200,L=Math.floor(SR*.25);for(let i=0;i<L;i++)a[at+i]+=Math.sin(2*Math.PI*f*i/SR)*Math.exp(-i/(SR*.035))*.12*(r()*.5+.5)}
    return norm(a,.5)},
  piyano:r=>{const beat=60/66,n=Math.floor(SR*beat*16),a=new Float32Array(n),N=m=>440*Math.pow(2,(m-69)/12),ch=[[57,60,64,69],[53,57,60,65],[48,55,60,64],[55,59,62,67]];
    const tone=(at,f,amp,len)=>{const L=Math.min(Math.floor(SR*len),n-at);for(let i=0;i<L;i++){const t=i/SR,e=Math.exp(-t*1.6)*Math.min(1,t*60);a[at+i]+=(Math.sin(2*Math.PI*f*t)+.25*Math.sin(4*Math.PI*f*t)*Math.exp(-t*4))*e*amp}};
    ch.forEach((c,ci)=>{const t0=Math.floor(ci*4*beat*SR);c.forEach((m,j)=>tone(t0+Math.floor(j*.04*SR),N(m),.16,4*beat+1.2));[0,1.5,2,3].forEach((b,bi)=>tone(t0+Math.floor(b*beat*SR),N(c[(bi+1)%4]+12),.07,1.4));tone(t0,N(c[0]-12),.12,4*beat)});
    lp(a,2600);return norm(a,.45)}};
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
const chip=h('button',{type:'button',class:'amb-chip',hidden:'',onclick:()=>open()},[h('span',{class:'amb-ct'}),h('span',{class:'amb-eq'},[h('i'),h('i'),h('i')]),h('b',{class:'amb-t'}),h('span',{class:'amb-x',title:'Durdur',onclick:e=>{e.stopPropagation();stopAll()}},'×')]);
document.body.append(chip);
const painters=new Set();
function paint(){const p=playing();chip.hidden=!p;if(p){chip.querySelector('.amb-t').textContent=label();chip.querySelector('.amb-ct').replaceChildren(...thumbs().map(t=>img(t)))}
  document.querySelectorAll('[data-amb-btn]').forEach(b=>b.classList.toggle('on',p));painters.forEach(f=>{try{f()}catch(e){}})}

/* ---------- ana panel ---------- */
let sheetDraw=null;
function open(){document.body.classList.add('amb-open');openSheet(close=>{
  const pres=h('div',{class:'amb-pres'}),grid=h('div',{class:'amb-grid'});
  const tg=h('button',{type:'button',class:'amb-play'});tg.onclick=()=>{try{playing()?stopAll():playMix()}catch(e){toast(e.message)}};
  const mv=h('input',{type:'range',min:0,max:1,step:.01,value:String(vol()),'aria-label':'Ana ses'});mv.oninput=()=>setMaster(+mv.value);
  const tmr=h('div',{class:'amb-tmr'},[h('span',{text:'Kapanma'}),...[0,15,30,60,90].map(m=>h('button',{type:'button',class:(mix._sl||0)===m?'on':'',text:m?m+' dk':'Kapalı',onclick:e=>{mix._sl=m;keep();sleepSet(m);e.currentTarget.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.currentTarget))}}))]);
  const draw=()=>{
    pres.replaceChildren(...PRE.map(p=>{const act=mix._p===p[0]&&playing();return h('button',{type:'button',class:'amb-pre'+(act?' on':''),onclick:()=>{try{act?stopAll():preset(p)}catch(e){toast(e.message)}}},[img(p[0],'amb-cov'),act?h('span',{class:'amb-eq'},[h('i'),h('i'),h('i')]):'',h('span',{class:'amb-pn'},[h('b',{text:p[1]}),h('small',{text:Object.keys(p[2]).map(k=>T[k].n.split(' ')[0]).join(' · ')})])])}));
    grid.replaceChildren(...Object.entries(T).map(([k,t])=>{const act=!!V[k];const r=h('input',{type:'range',min:0,max:1,step:.01,value:String(mix[k]||0),'aria-label':t.n+' ses düzeyi'});
      r.oninput=()=>{try{setVol(k,+r.value)}catch(e){toast(e.message)}};
      return h('div',{class:'amb-snd'+(act?' on':'')},[h('button',{type:'button',class:'amb-st','aria-pressed':String(act),onclick:()=>{try{if(act){mix['_l'+k]=+r.value||.5;setVol(k,0)}else setVol(k,mix['_l'+k]||.5)}catch(e){toast(e.message)}}},[img(k),h('b',{text:t.n}),h('i',{class:'amb-dot'})]),r])}));
    tg.replaceChildren(h('span',{class:'amb-pi',text:playing()?'❚❚':'▶'}),playing()?'Durdur':'Çal');mv.value=String(vol())};
  painters.add(draw);sheetDraw=draw;draw();
  return [h('div',{class:'amb'},[h('div',{class:'amb-hd'},[h('b',{text:'Ortam sesleri'}),h('small',{class:'mut',text:'Kesintisiz döngüler · kulaklıkla daha güzel'})]),
    h('div',{class:'amb-gl',text:'Ortamlar'}),pres,h('div',{class:'amb-gl',text:'Sesler'}),grid,
    h('div',{class:'amb-foot'},[tg,h('label',{class:'amb-mv'},[h('span',{text:'Ses'}),mv])]),tmr]),
    h('button',{class:'ab b mt',text:'Kapat',onclick:()=>close()})]})}
/* panel kapanınca (kaydırarak ya da dışarı dokunarak) çip geri gelsin */
new MutationObserver(()=>{if(document.body.classList.contains('amb-open')&&!document.querySelector('#sheets .amb')){document.body.classList.remove('amb-open');if(sheetDraw){painters.delete(sheetDraw);sheetDraw=null}paint()}}).observe(document.body,{childList:true,subtree:true});
let slT=0;function sleepSet(m){clearTimeout(slT);if(m)slT=setTimeout(()=>{stopAll();toast('Ortam sesleri kapandı')},m*60000)}

/* ---------- mini karıştırıcı: yüzen pencerede ve dış pencerede açılır ---------- */
function ambMini(box){const row=h('div',{class:'amb-mrow'}),pp=h('button',{type:'button',class:'amb-mpp','aria-label':'Çal / durdur'}),mv=h('input',{type:'range',min:0,max:1,step:.01,value:String(vol()),'aria-label':'Ses'}),nm=h('b',{class:'amb-mn'});
  mv.oninput=e=>{e.stopPropagation();setMaster(+mv.value)};pp.onclick=e=>{e.stopPropagation();try{playing()?stopAll():playMix()}catch(x){}};
  ['pointerdown','touchstart','mousedown'].forEach(ev=>box.addEventListener(ev,e=>e.stopPropagation()));
  const draw=()=>{row.replaceChildren(...PRE.map(p=>{const act=mix._p===p[0]&&playing();return h('button',{type:'button',class:'amb-mp'+(act?' on':''),title:p[1],'aria-label':p[1],onclick:e=>{e.stopPropagation();try{act?stopAll():preset(p)}catch(x){}}},[img(p[0],'amb-mi'),h('small',{text:p[1]})])}));
    pp.textContent=playing()?'❚❚':'▶';nm.textContent=playing()?label():'Bir ortam seç'};
  painters.add(draw);draw();box.replaceChildren(h('div',{class:'amb-mini'},[row,h('div',{class:'amb-mbar'},[pp,nm,mv])]));return ()=>painters.delete(draw)}

/* ---------- düğmeler ---------- */
const HP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0118 0v2"/><rect x="2.5" y="14" width="4.5" height="7" rx="2"/><rect x="17" y="14" width="4.5" height="7" rx="2"/></svg>';
function btn(extra){const b=h('button',{type:'button',class:'amb-btn '+(extra||''),'data-amb-btn':'',title:'Ortam sesleri','aria-label':'Ortam sesleri',onclick:()=>open()});b.innerHTML=HP;if(playing())b.classList.add('on');return b}
window.amb={open,stopAll,play:()=>{try{playMix()}catch(e){}},get playing(){return playing()},T,PRE};window.ambBtn=btn;window.ambMini=ambMini;
const tm=document.querySelector('#p-calisma .nb');if(tm&&!tm.querySelector('.amb-btn'))tm.append(btn('tb'));
/* yüzen sayaç penceresinin araç çubuğu: mini karıştırıcı (pencere dışarı çıkarılınca orada da çalışır) */
function floatBtn(){const tools=document.querySelector('.tf .tf-tools');if(!tools||tools.querySelector('.amb-btn'))return;
  const b=h('button',{type:'button',class:'amb-btn tf-amb','data-amb-btn':'',title:'Ortam sesleri','aria-label':'Ortam sesleri'});b.innerHTML=HP;if(playing())b.classList.add('on');
  const view=tools.parentNode;let box=null,unhook=null;
  b.onclick=e=>{e.stopPropagation();if(box){box.remove();box=null;unhook&&unhook();b.classList.remove('open');return}box=h('div',{class:'amb-float'});view.append(box);unhook=ambMini(box);b.classList.add('open')};
  ['pointerdown','touchstart','mousedown'].forEach(ev=>b.addEventListener(ev,e=>e.stopPropagation()));tools.prepend(b)}
new MutationObserver(()=>floatBtn()).observe(document.body,{childList:true});floatBtn();
paint();
})();
