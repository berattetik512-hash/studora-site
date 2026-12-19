/* Studora 2.0: giriş / kayıt ekranı davranışları ve uygulamaya geçiş animasyonları.
   Hesap açma ve giriş mantığı app.js'de (submit, signupInfo, showStep); burası yalnızca arayüz. */
(()=>{
const A=$('#auth');if(!A)return;
const motion=A.querySelector('.rh-motion');
const quiet=()=>RM||A.classList.contains('rh-still');
motion.onclick=()=>{
  const paused=A.classList.toggle('rh-still');
  motion.setAttribute('aria-label',paused?'Animasyonu oynat':'Animasyonu duraklat');
  if(paused)stopTransitions();
};

/* Aynı eğriyi giderek daralan çizgilerle kapla. Tüm şerit tek katman olarak hareket eder. */
const track=A.querySelector('.rh-track');
for(let i=1;i<=12;i++){
  const path=track.firstElementChild.cloneNode();
  path.setAttribute('stroke-width',141-i*11);
  if(i%2)path.setAttribute('stroke','var(--paper)');
  track.append(path);
}

/* Sahneye ait çizimleri bir kez hazırla. Form değerleri yalnızca metin olarak yazılır. */
const stage=A.querySelector('.rh-stage');
const find=selector=>stage.querySelector(selector);
const scenes=[...stage.querySelectorAll('.rh-scene')];
const lines=A.querySelectorAll('.rh-copy span');
const captions=[
  ['Kendi hızın.','Kendi ritmin.'],['İlk adım','senin.'],['Biraz da','senden.'],
  ['Hedefini','seç.'],['Ritmini','belirle.'],['Kendi alanını','yarat.'],
  ['Küçük bir','ipucu.'],['İşte senin','planın.']
];
function shape(parent,tag,attrs){
  const el=document.createElementNS('http://www.w3.org/2000/svg',tag);
  for(const [key,value] of Object.entries(attrs))el.setAttribute(key,value);
  parent.append(el);
  return el;
}
const poster=A.querySelector('.rh-poster'),heading=A.querySelector('.rh-heading');
const compact=matchMedia('(max-width:880px),(max-height:520px)');
function placeDial(){
  const inline=compact.matches&&A.dataset.m==='r';
  const holder=!inline?poster:A.dataset.s==='4'?A.querySelector('.ax-gv'):heading;
  if(stage.parentNode!==holder)holder.append(stage);
}
compact.addEventListener('change',placeDial);

/* Logonun hareketli çizimini her sahneye bir kez yerleştir. */
const buddy=find('template').content.querySelector('svg');
for(const holder of stage.querySelectorAll('.buddy')){
  for(const part of buddy.children)holder.append(part.cloneNode(true));
}
for(let i=0;i<12;i++)shape(find('.marks'),'path',{d:'M0 -197v52',transform:'rotate('+i*30+')'});
function dial(value){
  find('.duration').style.strokeDasharray=value+' 12';
  find('.needle').style.transform='rotate('+value*30+'deg)';
}
const transitions=new Set();
function stopTransitions(){
  for(const a of transitions)a.cancel();
  transitions.clear();
}
const spring='cubic-bezier(.18,.86,.24,1.15)';
function play(el,frames,duration,delay=0,easing='cubic-bezier(.2,.8,.18,1)'){
  if(!el||quiet()||A.classList.contains('hide'))return;
  const a=studoraMotion.play(el,frames,{duration,delay,easing,fill:'backwards'});
  transitions.add(a);
  const clear=()=>transitions.delete(a);
  a.finished.then(clear,clear);
}
function enter(page,dir){
  if(!page){
    play(A.querySelector('.rh-seal svg'),[{transform:'scale(.8)'},{}],380);
    return;
  }
  const scene=scenes[page-1];
  play(scene,[{opacity:0,transform:'translateY('+dir*20+'px) scale(.87)'},{opacity:1,transform:'none'}],420,40,spring);
  play(heading.querySelector('.rh-paw'),[{opacity:0,scale:'.65'},{opacity:1,scale:'1'}],410,160,spring);
  if(page===2)play(find('.rh-cap'),[{translate:'0 -42px',opacity:0},{translate:'0 0',opacity:1}],510,150,spring);
  if(page===3)stage.querySelectorAll('.rings circle').forEach((c,i)=>play(c,[{scale:'.35'},{}],410,i*65,spring));
  if(page===4)play(find('.hours'),[{scale:'.75'},{}],570,0,spring);
  if(page===6)play(find('.rh-phones'),[{translate:'0 -50px',opacity:0},{}],550,140,spring);
  if(page===7)celebrate();
}
function celebrate(){
  const face=find('.current .buddy');
  face?.querySelectorAll('.rh-ear').forEach((ear,i)=>{
    play(ear,[{rotate:'0deg'},{rotate:'-13deg',offset:.38},{rotate:'3deg',offset:.7},{rotate:'0deg'}],410,60*i);
  });
  if(face&&!face.closest('.rh-account'))play(face,[{translate:'0 0'},{translate:'0 -6px'},{translate:'0 0'}],490);
  stage.querySelectorAll('.rh-dust path').forEach((el,i)=>play(el,[{scale:'.6',rotate:'-16deg'},{scale:'1.22',offset:.55},{scale:'1',rotate:'0deg'}],530,i*100));
}
const choice=name=>A.querySelector('input[name="'+name+'"]:checked');
const examName=()=>({yks:'YKS',kpss:'KPSS',genel:'Kendi planım'})[exv()]||'Hedefin';
function account(){
  if(A.dataset.page!=='1')return;
  const closed=document.activeElement===pw||pw.type==='text';
  find('.rh-account').classList.toggle('private',closed);
  dial((valid(norm(un.value))&&!ok.classList.contains('n')?6:0)+(pw.value.length>=6?6:0));
}
function school(input){
  const level=choice('stage');
  find('.spine').textContent=STG[level?.value]?.[1]||'Sen';
  dial(level?12:3);
  if(input){
    play(find('.rh-cap'),[{rotate:'0deg'},{rotate:'9deg',translate:'0 -8px'},{rotate:'0deg',translate:'0 0'}],490);
    celebrate();
  }
}
function target(input){
  const label=find('.exam-label'),parts=[...A.querySelectorAll('#su-parts input:checked')];
  const yks=exv()==='yks',area=parts.some(p=>p.value==='ayt')&&choice('t');
  label.textContent=examName();
  if(yks&&parts.length)label.textContent=area?area.closest('label').querySelector('b').textContent:parts.map(p=>p.value.toUpperCase()).join(' · ');
  label.setAttribute('font-size',label.textContent.length>9?20:26);
  const dart=find('.dart');
  dart.style.opacity=exv()?1:0;
  dial(!exv()?0:yks&&!parts.length?6:12);
  if(!exv()||!input)return;
  if(input.name==='t'||input.name==='ydttyt'){
    play(label,[{transform:'translateY(12px)',opacity:0},{transform:'none',opacity:1}],370,0,spring);
    return;
  }
  if(input.closest('#su-parts')){
    const circles=[...stage.querySelectorAll('.rings circle')];
    if(input.checked)circles.reverse();
    circles.forEach((circle,i)=>play(circle,[{scale:'1'},{scale:'1.12'},{scale:'1'}],370,45*i));
    return;
  }
  play(dart,[{transform:'translate(100px,-100px)',opacity:0},{transform:'translate(-4px,4px)',opacity:1,offset:.74},{transform:'none'}],390);
  play(find('.rings'),[{scale:'1'},{scale:'.92'},{scale:'1'}],360,150,spring);
}
function hours(){
  const value=Number(dg.value);
  find('.hours').textContent=fmtH(value);
  dial(value);
}
function album(input){
  const label=(choice('scn')||A.querySelector('#su-scn input')).closest('label');
  const photo=find('.rh-view');
  const url=label.style.getPropertyValue('--im').match(/url\(["']?([^"')]+)/)?.[1];
  if(url)photo.setAttribute('href',url);
  if(input?.name==='scn')play(photo,[{opacity:.25,scale:'.84'},{opacity:1,scale:'1'}],450);
  const mood=choice('mood')?.value;
  find('.rh-place').classList.toggle('private',mood==='stres'||mood==='hazir');
  const face=find('.rh-place .buddy');
  face.style.rotate=(({hazir:-5,odak:9,stres:0,nereden:-10})[mood]||0)+'deg';
  if(input?.name==='mood')celebrate();
  dial((choice('scn')?6:0)+(mood?6:0));
}
const tips={
  telefon:'İlk turda telefonunu sessize alıp erişemeyeceğin bir yere koy.',
  erteleme:'Yalnızca beş dakika için başla. İlk sorudan sonra devam edip etmeyeceğine karar ver.',
  plan:'Bugün için bir konu seç. Bitirince listene ikinci konuyu ekle.',
  motivasyon:'Bildiğin bir konudan üç kolay soruyla ısın.',
  gurultu:'Sözsüz bir arka plan sesiyle kısa bir odak turu dene.',
  yalniz:'Bir arkadaşınla aynı saatte başlayıp turun sonunda birbirinize haber verin.'
};
function focusTip(input){
  const picked=[...A.querySelectorAll('#su-block input:checked')];
  const active=input?.checked&&input.closest('#su-block')?input:picked.at(-1);
  const tip=A.querySelector('.rh-tip');
  tip.textContent=tips[active?.value]||'Bir seçenek işaretlediğinde burada ilk çalışma turun için bir ipucu göreceksin.';
  dial(Math.min(12,2+picked.length*2));
  if(input?.closest('#su-block')){
    play(tip,[{opacity:.45,translate:'0 5px'},{}],300);
    play(find('.rh-phones'),[{rotate:'-6deg'},{rotate:'4deg'},{rotate:'0deg'}],430);
  }
}
function ticket(){
  find('.rh-total').textContent=examName()+' · '+fmtH(Number(dg.value))+' sa';
  dial(12);
}
const paint=[null,account,school,target,hours,album,focusTip,ticket];
window.authTransition=dir=>{
  stopTransitions();
  const page=Number(A.dataset.page);
  placeDial();
  scenes.forEach((scene,i)=>scene.classList.toggle('current',i+1===page));
  lines.forEach((line,i)=>line.textContent=captions[page][i]);
  paint[page]?.();
  if(A.classList.contains('hide'))return;
  $('#au-title').focus({preventScroll:true});
  if(quiet())return;
  enter(page,dir);
  lines.forEach((line,i)=>play(line,[
    {clipPath:'inset(0 0 100% 0)',transform:'translateY(25%)'},
    {clipPath:'inset(0 0 -10% 0)',transform:'translateY(0)'}
  ],460,48*i));
  const panels=[$('#au-title'),$('#au-sub'),A.querySelector('.ax-st:not(.hide)'),A.querySelector('.ax-act'),$('#seg-a')];
  panels.forEach((el,i)=>play(el,[
    {opacity:0,transform:'translate3d('+dir*22+'px,6px,0)'},
    {opacity:1,transform:'translate3d(0,0,0)'}
  ],340,30*i));
};

/* ---------- Kullanıcı adı: anlık kontrol ---------- */
const un=$('#un'),ok=$('#un-ok'),hint=$('#au-hint'),hint0=hint.textContent;
ok.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><circle class="o" cx="12" cy="12" r="10.5"/><path class="k" d="M7.2 12.4l3.1 3.1 6.6-6.8"/><path class="x" d="M8.6 8.6l6.8 6.8M15.4 8.6l-6.8 6.8"/><circle class="s" cx="12" cy="12" r="8.5"/></svg>';
let unT=0,unSeq=0;
const say=(t,c)=>{hint.textContent=t;hint.dataset.s=c||''};
const unChk=()=>{const v=norm(un.value),reg=A.dataset.m==='r';clearTimeout(unT);unSeq++;
  if(!v){ok.className='ax-ok';ok.title='';say(hint0);return}
  if(!valid(v)){ok.className='ax-ok n';ok.title='Geçersiz kullanıcı adı';say(v.length<3?'En az 3 karakter yaz.':'Sadece harf, rakam ve _ kullanabilirsin.','n');return}
  if(!reg){ok.className='ax-ok y';ok.title='';say(hint0);return}
  ok.className='ax-ok w';ok.title='Kontrol ediliyor';say('Kullanıcı adı kontrol ediliyor…');const s=unSeq;
  unT=setTimeout(async()=>{const t=window.unTaken?await unTaken(v):null;if(s!==unSeq)return;
    ok.className='ax-ok '+(t===true?'n':'y');ok.title=t===true?'Bu ad alınmış':t===false?'Kullanılabilir':'';
    if(A.dataset.page==='1'){
      account();
      if(t===false)celebrate();
    }
    say(t===true?'“'+un.value.trim()+'” alınmış, başka bir ad dene.':t===false?'Harika, bu kullanıcı adı senin olabilir.':hint0,t===true?'n':t===false?'y':'')},420)};
un.addEventListener('input',unChk);
new MutationObserver(unChk).observe(A,{attributes:true,attributeFilter:['data-m']});

/* ---------- Şifre: göster/gizle + güç göstergesi (yalnızca kayıtta) ---------- */
const pw=$('#pw'),eye=$('#pw-eye'),st=$('#pw-st');
eye.onclick=()=>{const s=pw.type==='password';pw.type=s?'text':'password';eye.classList.toggle('on',s);eye.setAttribute('aria-label',s?'Şifreyi gizle':'Şifreyi göster');pw.focus()};
const pwChk=()=>{const v=pw.value;let n=0;if(v.length>=6)n++;if(v.length>=10)n++;if(/\d/.test(v)&&/[a-zçğıöşü]/i.test(v))n++;if(/[A-ZÇĞİÖŞÜ]/.test(v)&&/[^A-Za-z0-9çğıöşüÇĞİÖŞÜ]/.test(v)||v.length>=14)n++;
  if(v&&v.length<6)n=0;st.dataset.n=v?String(Math.max(1,n)):'0';st.querySelector('span').textContent=!v?'':v.length<6?'En az 6 karakter':['','Zayıf','Orta','İyi','Güçlü'][Math.max(1,n)]};
pw.addEventListener('input',pwChk);

/* ---------- Hedef: kaydırıcı, hazır seçenekler, sınav tarihi ---------- */
const dg=$('#su-dg'),dgv=$('#dg-v'),dgw=$('#dg-w'),pre=$('#dg-pre');
const fmtH=x=>String(x).replace('.',',');
const dgUpd=()=>{const x=parseFloat(dg.value);dgv.textContent=fmtH(x);dgw.textContent='Haftada ~'+fmtH(Math.round(x*7*2)/2)+' saat';
  dg.style.setProperty('--v',((x-1)/11*100)+'%');pre.querySelectorAll('button').forEach(b=>b.classList.toggle('on',parseFloat(b.dataset.v)===x))};
dg.addEventListener('input',()=>{dgUpd();if(!quiet())studoraMotion.play(dgv,[{transform:'scale(1.12)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.22,.75,.18,1)'})});
pre.onclick=e=>{const b=e.target.closest('button');if(!b)return;dg.value=b.dataset.v;dg.dispatchEvent(new Event('input'))};
dgUpd();
const goal=$('#su-goal');let goalTouched=false;goal.addEventListener('input',()=>{goalTouched=true});
/* KPSS'de tarih seçilen düzeye göre gelir (KPSS_D, app.js). Kullanıcı kendi tarihini yazdıysa ona dokunulmaz. */
const presetGoal=()=>!goal.value||goal.value==='2027-06-19'||Object.values(typeof KPSS_D!=="undefined"?KPSS_D:{}).some(x=>x.d===goal.value);
window.authGoalPrep=ex=>{const auto=!goalTouched||presetGoal();
  if(ex==='kpss'){const k=(document.querySelector('input[name=kl]:checked')||{}).value,K=(typeof KPSS_D!=='undefined'&&KPSS_D[k])||null;
    if(auto)goal.value=K?K.d:'';
    $('#su-goal-note').textContent=K?('KPSS '+K.n+': '+new Date(K.d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric'})+', saat 10.00'+(K.e?'. ÖSYM henüz açıklamadı, tahmini tarih; açıklanınca kendiliğinden güncellenir.':'.')):'KPSS tarihini biliyorsan seç; boş bırakırsan sonra Ayarlar\'dan ekleyebilirsin.';return}
  if(auto)goal.value='2027-06-19';
  $('#su-goal-note').textContent='Geri sayım bu tarihe göre çalışır. Sonra Ayarlar\'dan değiştirebilirsin.'};


/* ---------- Kişisel akış: ada ve duruma göre başlıklar, sınav seçenekleri ve öneriler ---------- */
const STG={l9:['Erken başlamak en büyük avantaj','Lise'],l12:['Son düzlüktesin, birlikte planlayalım','12. sınıf'],mezun:['Bu yıl senin yılın, odaklanalım','Mezun'],uni:['Yeni bir hedef mi? Harika','Üniversiteli'],is:['Çalışırken hazırlanmak zor ama mümkün','Çalışan']};
const DGS={l9:2,l12:4,mezun:6,uni:3,is:2};
const nm=()=>(($('#su-name')||{}).value||'').trim().split(/\s+/)[0];
const stg=()=>(document.querySelector('input[name=stage]:checked')||{}).value||'';
const exv=()=>(document.querySelector('input[name=ex]:checked')||{}).value||'';
window.authTitle=k=>{const n=nm(),g=stg();
  if(k===1)return ['Hesabını oluştur','Bir kullanıcı adı ve şifre seç.'];
  if(k===2)return [n?'Memnun oldum, '+n:'Seni tanıyalım','Sana uygun dersleri ve süreyi birlikte seçelim.'];
  if(k===3)return ['Hedefin ne?',g==='l9'?'YKS’ye erkenden hazırlanabilir ya da kendi derslerini seçebilirsin.':'Bir sınav seç veya kendi ders listenle başla.'];
  if(k===4)return ['Günlük hedefin','Günde kaç saat çalışmak istersin? Daha sonra değiştirebilirsin.'];
  if(k===5)return window.QS?['Seni ne zorluyor?','Birden fazla seçebilirsin. Her biri için küçük bir önerimiz var.']:['Çalışma ortamın','İlk odak turunda sana hangi manzara eşlik etsin?'];
  if(k===6)return ['Profilini tamamla','Bu bilgiler isteğe bağlı. Arkadaşların bunları profilinde görür.'];
  return null};
/* ad yazıldıkça başlık canlı güncellenir */
$('#su-name').addEventListener('input',()=>{const t=authTitle(2);if(t&&A.dataset.s==='2'){$('#au-title').textContent=t[0];$('#au-sub').textContent=t[1]}});
/* duruma göre sınav kartları: lisede KPSS yok, açıklamalar kişisel */
const exUpd=()=>{const g=stg(),k=document.querySelector('#su-exam [data-ex="kpss"]'),showK=!(g==='l9'||g==='l12');
  k.hidden=!showK;if(!showK&&exv()==='kpss'){k.querySelector('input').checked=false;$('#st2').dispatchEvent(new Event('change'))}
  $('#ex-yks-d').textContent=g==='l9'?'TYT ile erkenden başla':'TYT, AYT ve YDT';
  const ord={l9:['yks','genel','kpss'],l12:['yks','genel','kpss'],mezun:['yks','kpss','genel'],uni:['kpss','yks','genel'],is:['kpss','yks','genel']}[g]||['yks','kpss','genel'];
  ord.forEach((x,i)=>{const c=document.querySelector('#su-exam [data-ex="'+x+'"]');if(c)c.style.order=i});
  if(!dgTouched&&DGS[g]){dg.value=DGS[g];dgUpd()}};
let dgTouched=false;dg.addEventListener('input',e=>{if(e.isTrusted)dgTouched=true});pre.addEventListener('click',()=>{dgTouched=true});
$('#su-stage').addEventListener('change',exUpd);
/* Hedef adımında Serbest çalışma için tarih isteğe bağlı */
const gp0=window.authGoalPrep;window.authGoalPrep=ex=>{gp0(ex);if(ex==='genel'){if(!goalTouched)goal.value='';$('#su-goal-note').textContent='İstersen bir tarih seç. Geri sayım bu tarihe göre çalışır.'}
  const lb=goal.closest('.ax-f').querySelector('.ax-lb');if(lb)lb.textContent=ex==='genel'?'Hedef tarihi':'Sınav tarihi'};
/* ---------- Bio sayacı, adım atlama, hata sallama ---------- */
const bio=$('#su-bio'),bn=$('#bio-n');bio.addEventListener('input',()=>{bn.textContent=bio.value.length+'/160'});
$('#ax-skip').onclick=()=>$('#go').click();
const err=$('#err');
['#st2','#st3','#st4'].forEach(q=>$(q).addEventListener('change',()=>{err.textContent=''}));
/* Profil adımında ülke boşsa Türkiye seçili gelsin (şehir seçimi de açılır) */
new MutationObserver(()=>{const cc=$('#su-cc');if(!$('#st4').classList.contains('hide')&&cc&&!cc.value&&[...cc.options].some(o=>o.value==='TR')){cc.value='TR';cc.dispatchEvent(new Event('change'))}}).observe($('#st4'),{attributes:true,attributeFilter:['class']});
new MutationObserver(()=>{if(err.textContent&&!quiet()){err.classList.remove('shake');void err.offsetWidth;err.classList.add('shake')}}).observe(err,{childList:true,characterData:true,subtree:true});
/* çıkışta formu temizle (kullanıcı adı alanı app.js'de boşaltılıyor) */
new MutationObserver(()=>{if(!A.classList.contains('hide')){unChk();pwChk();bn.textContent=bio.value.length+'/160'}}).observe(A,{attributes:true,attributeFilter:['class']});

/* Seçimler hem afişte hem formda yanıt verir. Geri dönüldüğünde aynı değerler yeniden çizilir. */
A.addEventListener('change',e=>{
  const input=e.target;
  if(A.dataset.m!=='r'||!input.matches('input:is([type=radio],[type=checkbox])'))return;
  paint[Number(A.dataset.page)]?.(input);
  const card=input.closest('label');
  play(card,[{scale:'.96'},{scale:'1.018',offset:.55},{scale:'1'}],310);
  if(input.checked)play(card.querySelector('.ax-em'),[{rotate:'-20deg'},{rotate:'9deg'},{rotate:'0deg'}],460);
});
un.addEventListener('input',account);
pw.addEventListener('focus',account);
pw.addEventListener('blur',account);
eye.addEventListener('click',account);
dg.addEventListener('input',hours);
pw.addEventListener('input',account);
new MutationObserver(()=>{
  if(A.dataset.page==='7')celebrate();
}).observe($('#su-av'),{childList:true});

/* ---------- Uygulamaya geçiş ---------- */
const app=$('#app');
function snapshot(){const c=A.cloneNode(true);c.classList.remove('hide');c.classList.add('ax-ghost');c.removeAttribute('id');c.querySelectorAll('[id]').forEach(e=>{e.dataset.gid=e.id;e.removeAttribute('id')});c.setAttribute('aria-hidden','true');c.inert=true;document.body.append(c);return c}
/* giriş ekranının kopyası üstte kalır, ortasında düğmeden büyüyen bir delik açılır → altındaki uygulama görünür */
function circleIn(gh,x,y,dur){const R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))+20;
  gh.classList.add('ax-hole');gh.style.setProperty('--hx',x+'px');gh.style.setProperty('--hy',y+'px');
  const a=studoraMotion.play(gh,[{'--hr':'0px'},{'--hr':R+'px'}],{duration:dur,easing:'cubic-bezier(.65,0,.25,1)',fill:'forwards'});
  return a.finished.catch(()=>{})}
function burst(host,x,y,n){const C=['#ffffff','#d6f43c','#ff8ad8','#8fd3ff','#b9a6ff','#5cf0a6'];
  for(let i=0;i<n;i++){const p=h('i',{class:'ax-pt'}),ang=Math.random()*Math.PI*2,d=110+Math.random()*260,s=5+Math.random()*9;
   p.style.cssText='left:'+x+'px;top:'+y+'px;width:'+s+'px;height:'+s+'px;background:'+C[i%C.length]+(i%3?';border-radius:50%':';border-radius:3px');host.append(p);
   studoraMotion.play(p,[{transform:'translate(-50%,-50%) scale(.2)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(ang)*d+'px),calc(-50% + '+(Math.sin(ang)*d+60)+'px)) scale(1) rotate('+(Math.random()*540)+'deg)',opacity:0}],{duration:1100+Math.random()*700,easing:'cubic-bezier(.15,.7,.3,1)',fill:'forwards',delay:Math.random()*120})}}

window.authReveal=kind=>{
  if(quiet())return;
  if(kind!=='r'){/* giriş: düğmeden açılan daire (asıl ekran gizlendiği için konum kopyadan ölçülür) */
    const gh=snapshot(),gb=gh.querySelector('[data-gid="go"]'),g=gb?gb.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};
    circleIn(gh,g.left+g.width/2,g.top+g.height/2,820).then(()=>gh.remove());return}
  /* kayıt: karşılama sahnesi, sonra uygulama açılır */
  const nm=(($('#su-name')||{}).value||'').trim()||(S&&S.u)||'';
  let topics=0,subj=0;try{visible().forEach(s=>{subj++;topics+=s.t.length})}catch(e){}
  const bubbles=h('div',{class:'ax-wb'});for(let i=0;i<5;i++)bubbles.append(h('i',{style:'--i:'+i}));
  const ov=h('div',{class:'ax-wel',role:'status'},[h('div',{class:'ax-wc'},[h('img',{src:'logo.png?v=3',alt:''}),h('h2',{text:'Hoş geldin'+(nm?', '+nm:'')+'!'}),
    h('p',{text:topics?subj+' ders, '+topics+' konu: planın hazır.':'Planın hazır.'}),bubbles])]);
  const gh=snapshot();document.body.append(ov);app.style.visibility='hidden';
  requestAnimationFrame(()=>{ov.classList.add('on');setTimeout(()=>burst(ov,innerWidth/2,innerHeight/2-40,18),380)});
  setTimeout(()=>{gh.remove();app.style.visibility='';
    const o=studoraMotion.play(ov,[{opacity:1,transform:'scale(1)'},{opacity:0,transform:'scale(1.08)'}],{duration:650,easing:'cubic-bezier(.4,0,.2,1)',fill:'forwards'});
    o.finished.then(()=>ov.remove())},2300)};
})();
