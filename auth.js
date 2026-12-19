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

const captions=[
  ['Kendi hızın.','Kendi ritmin.'],['İlk adım','senin.'],['Biraz da','senden.'],
  ['Hedefini','seç.'],['Ritmini','belirle.'],['Kendi alanını','yarat.'],['Son rötuş.','Hazırsın.']
];
const lines=A.querySelectorAll('.rh-copy span');
let transitions=[];
function stopTransitions(){
  transitions.forEach(a=>a.cancel());
  transitions=[];
}
window.authTransition=dir=>{
  stopTransitions();
  const s=A.dataset.m==='r'?Number(A.dataset.s):0;
  const copy=s===5&&window.QS?['Sana uygun','bir düzen.']:captions[s];
  lines.forEach((line,i)=>line.textContent=copy[i]);
  if(A.classList.contains('hide'))return;
  $('#au-title').focus({preventScroll:true});
  if(quiet()||!A.animate)return;
  const play=(el,frames,duration,delay=0)=>{
    transitions.push(studoraMotion.play(el,frames,{duration,delay,easing:'cubic-bezier(.2,.8,.18,1)',fill:'backwards'}));
  };
  lines.forEach((line,i)=>play(line,[
    {clipPath:'inset(0 0 100% 0)',transform:'translateY(25%)'},
    {clipPath:'inset(0 0 -10% 0)',transform:'translateY(0)'}
  ],490,55*i));
  play(A.querySelector('.rh-seal svg'),[
    {transform:'rotate('+(-dir*42)+'deg) scale(.74)'},
    {transform:'rotate('+(dir*8)+'deg) scale(1.04)',offset:.55},
    {transform:'none'}
  ],660);
  const panels=[$('#au-title'),$('#au-sub'),A.querySelector('.ax-st:not(.hide)'),A.querySelector('.ax-act'),$('#seg-a')];
  panels.forEach((el,i)=>play(el,[
    {opacity:0,transform:'translate3d('+dir*22+'px,6px,0)'},
    {opacity:1,transform:'translate3d(0,0,0)'}
  ],360,34*i));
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
window.authGoalPrep=ex=>{if(goalTouched)return;goal.value=ex==='kpss'?'':'2027-06-19';
  $('#su-goal-note').textContent=ex==='kpss'?'KPSS tarihini biliyorsan seç; boş bırakırsan sonra Ayarlar\'dan ekleyebilirsin.':'Geri sayım bu tarihe göre çalışır. Sonra Ayarlar\'dan değiştirebilirsin.'};


/* ---------- Kişisel akış: ada ve duruma göre başlıklar, sınav seçenekleri ve öneriler ---------- */
const STG={l9:['Erken başlamak en büyük avantaj','Lise'],l12:['Son düzlüktesin, birlikte planlayalım','12. sınıf'],mezun:['Bu yıl senin yılın, odaklanalım','Mezun'],uni:['Yeni bir hedef mi? Harika','Üniversiteli'],is:['Çalışırken hazırlanmak zor ama mümkün','Çalışan']};
const DGS={l9:2,l12:4,mezun:6,uni:3,is:2};
const nm=()=>(($('#su-name')||{}).value||'').trim().split(/\s+/)[0];
const stg=()=>(document.querySelector('input[name=stage]:checked')||{}).value||'';
const exv=()=>(document.querySelector('input[name=ex]:checked')||{}).value||'';
window.authTitle=k=>{const n=nm(),g=stg();
  if(k===2)return [n?'Memnun oldum, '+n:'Seni tanıyalım','Önerilerini hazırlamak için birkaç bilgiye ihtiyacımız var.'];
  if(k===3)return[n?n+', nasıl çalışmak istersin?':'Nasıl çalışmak istersin?',g&&STG[g]?STG[g][0]:'Konu listeni buna göre hazırlayacağız.'];
  if(k===4){const e=exv();return[n?n+', planını kuralım':'Planını kuralım',e==='genel'?'Günlük çalışma hedefini seç; istersen bir hedef tarihi de ekle.':'Önerimiz '+(DGS[g]||4)+' saat; sana uyanı seç. Sonra değiştirebilirsin.']}
  if(k===5)return window.QS?['Son iki soru','İsteğe bağlı. İpuçlarını buna göre seçeceğiz.']:['Çalışma ortamın','İsteğe bağlı. İlk sayaç temanı buna göre seçeceğiz.'];
  if(k===6)return['Son dokunuşlar'+(n?', '+n:''),'Hepsi isteğe bağlı. Arkadaşların profilinde bunları görür.'];
  return null};
/* ad yazıldıkça başlık canlı güncellenir */
$('#su-name').addEventListener('input',()=>{const t=authTitle(2);if(t&&A.dataset.s==='2'){$('#au-title').textContent=t[0];$('#au-sub').textContent=t[1]}});
/* duruma göre sınav kartları: lisede KPSS yok, açıklamalar kişisel */
const exUpd=()=>{const g=stg(),k=document.querySelector('#su-exam [data-ex="kpss"]'),showK=!(g==='l9'||g==='l12');
  k.hidden=!showK;if(!showK&&exv()==='kpss'){k.querySelector('input').checked=false;$('#st2').dispatchEvent(new Event('change'))}
  $('#ex-yks-d').textContent=g==='uni'?'Yeniden girmek ya da bölüm değiştirmek için':g==='is'?'İşle birlikte üniversite hedefi':g==='l9'?'Erken hazırlık: TYT ile başla':'TYT · AYT · YDT — üniversite sınavı';
  const ord={l9:['yks','genel','kpss'],l12:['yks','genel','kpss'],mezun:['yks','kpss','genel'],uni:['kpss','yks','genel'],is:['kpss','yks','genel']}[g]||['yks','kpss','genel'];
  ['genel',...ord.filter(x=>x!=='genel')].forEach((x,i)=>{const c=document.querySelector('#su-exam [data-ex="'+x+'"]');if(c)c.style.order=i});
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
