/* Studora: Çalışma odası eklentileri
   - Odak sahnesi: oda temasıyla tam ekran, büyük sayaç, üyeler, oturum hedefi, ortam sesi, kontroller
   - Oturum hedefi: odaya "Hedefim: …" mesajı olarak paylaşılır; bitince "Tamamladım" ve konfeti
   - Pomodoro: Sayaç'ın pomodorosunu açar/kapatır (ayrı bir sayaç yok); çalışırken sıradaki molaya kalan süre görünür
   - Odak sözleri, odada geçen süre ve günün en uzun odak serisi
   Odanın kendi kodu (rooms.js) değişmez; mevcut düğmeler ve mesaj kutusu kullanılır, yeni Firestore yazısı yoktur. */
(()=>{
const page=$('#p-oda');if(!page)return;
const nb=page.querySelector('.nb'),mini=$('#rm-mini');
const p2=n=>String(n).padStart(2,'0');
const roomId=()=>{try{return localStorage.getItem('stu.'+me()+'.lastRoom')||''}catch(e){return ''}};
const GK=()=>'studora_goal_'+roomId(),PK='studora_pomo';
const goalGet=()=>{try{return JSON.parse(localStorage.getItem(GK())||'null')}catch(e){return null}};
const goalSet=g=>{try{g?localStorage.setItem(GK(),JSON.stringify(g)):localStorage.removeItem(GK())}catch(e){}};
const QUOTES=['Küçük adımlar, büyük sonuçlar.','Bugün yaptığın, yarınki seni kurar.','Bir soru daha, bir sayfa daha.','Odak bir kastır; çalıştıkça güçlenir.','Mükemmel değil, istikrarlı ol.',
  'Zor olan başlamaktı; sen başladın.','Kendi hızında, ama her gün.','Telefon bekleyebilir, hedefin bekleyemez.','Disiplin, motivasyon bittiğinde devreye girer.','Sınav bir gün; hazırlık her gün.',
  'Yorulduğunda dinlen, bırakma.','Her tekrar, unutmaya karşı bir kalkan.','Bugün dünden bir adım ileride ol.','Sessizlik de bir çalışma arkadaşıdır.'];

/* ---------------- üst çubuk düğmeleri ---------------- */
const ib=(svg_,t,f)=>{const b=h('button',{type:'button',class:'bk rmx-b',title:t,'aria-label':t,onclick:f});b.innerHTML=svg_;return b};
const FOC='<svg viewBox="0 0 24 24" width="23" height="23" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9V5.5A1.5 1.5 0 015.5 4H9M15 4h3.5A1.5 1.5 0 0120 5.5V9M20 15v3.5a1.5 1.5 0 01-1.5 1.5H15M9 20H5.5A1.5 1.5 0 014 18.5V15"/><circle cx="12" cy="12" r="3.2"/></svg>';
const amb=window.ambBtn?window.ambBtn('bk rmx-b'):null;
const foc=ib(FOC,'Odak sahnesi',()=>openFocus());
if(mini){if(amb)mini.before(amb);mini.before(foc)}

/* ---------------- hedef + pomodoro şeridi (kendi sayacının altında) ---------------- */
const bar=h('div',{class:'rmx-bar'});
const top=page.querySelector('.rm-top');if(top)top.append(bar);
/* ---------------- üst kısmı katla: sağ alttaki küçük düğme, yukarı doğru kapanır (telefon + bilgisayar) ---------------- */
if(top&&!top.querySelector('.rm-fold')){
  const fold=h('div',{class:'rm-fold'}),inner=h('div',{class:'rm-fold-in'});inner.append(...[...top.childNodes].filter(n=>n.id!=='rm-strip'));fold.append(inner);top.append(fold);   /* üyeler şeridi katlanmaz, her zaman görünür */
  const mini=h('span',{class:'rm-tog-t','aria-hidden':'true'});
  const tog=h('button',{type:'button',class:'rm-tog','aria-label':'Üst kısmı gizle','aria-expanded':'true'},[mini]);
  tog.insertAdjacentHTML('beforeend','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7.5 14l4.5-4.5 4.5 4.5"/></svg>');
  top.append(tog);
  let tick=0;
  const syncMini=()=>{const c=document.getElementById('rm-c');const t=S&&S.run&&c?c.textContent:'';if(mini.textContent!==t)mini.textContent=t;tog.classList.toggle('has-t',!!t)};
  const set=(on,anim)=>{top.classList.toggle('fold',on);tog.setAttribute('aria-expanded',String(!on));tog.setAttribute('aria-label',on?'Üst kısmı göster':'Üst kısmı gizle');
    if(!anim)top.classList.add('fold-now'),requestAnimationFrame(()=>requestAnimationFrame(()=>top.classList.remove('fold-now')));
    clearInterval(tick);if(on){syncMini();tick=setInterval(syncMini,1000)}else{mini.textContent='';tog.classList.remove('has-t')}
    try{localStorage.setItem('stu.rmfold',on?'1':'0')}catch(e){}};
  tog.onclick=()=>{set(!top.classList.contains('fold'),true);try{navigator.vibrate&&navigator.vibrate(6)}catch(e){}};
  let saved=false;try{saved=localStorage.getItem('stu.rmfold')==='1'}catch(e){}
  set(saved,false);
}
let sharing=false;
async function shareGoal(text){
  if(sharing)return false;
  const key=GK();sharing=true;
  try{
    if(!await window.rmSendGoal(text)){toast('Hedef paylaşılamadı. Tekrar dene.');return false}
    return key===GK();
  }finally{sharing=false}
}
function goalSheet(){
  const g=goalGet(),sid=S.run?S.rs:$('#tsub').value,course=SUBJ.find(x=>x.id===sid);
  const lesson=course?course.n+' ':'';
  const presets=[
    ['note','Soru çöz',[20,30,50,100],n=>n+' '+(lesson?lesson+'sorusu':'soru')+' çöz'],
    ['watch','Odaklan',[25,45,60,90],n=>n+' dakika '+lesson+'çalış'],
    ['book','Paragraf',[10,20,30,40],n=>n+' paragraf sorusu çöz'],
    ['grid','Problem',[10,15,20,30],n=>n+' problem çöz'],
    ['rep','Konu tekrarı',[15,20,30,45],n=>n+' dakika '+lesson+'konu tekrarı yap'],
    ['target','Deneme',['TYT','AYT','Branş','Analiz'],v=>v==='Analiz'?'Son denemedeki yanlışları incele':v==='Branş'?(lesson||'Bir ')+'branş denemesi çöz':'Bir '+v+' denemesi çöz']
  ];
  openSheet(close=>{
    const t=h('input',{class:'fin goal-input',maxlength:120,'aria-label':'Oturum hedefi',placeholder:'Kendi hedefini yaz veya aşağıdan seç',value:g&&!g.done?g.t:''});
    const options=h('div',{class:'goal-options',role:'group','aria-label':'Hedef seçenekleri'});
    const types=h('div',{class:'goal-types',role:'group','aria-label':'Hedef türü'});
    function mark(group,active){for(const el of group.children)el.setAttribute('aria-pressed',String(el===active))}
    function choose(i,fill){
      const [,,values,format]=presets[i];
      mark(types,types.children[i]);
      options.replaceChildren(...values.map(v=>{
        const btn=h('button',{type:'button',text:v+([1,4].includes(i)?' dk':''),onclick:()=>{mark(options,btn);t.value=format(v)}});
        return btn;
      }));
      if(fill)options.children[i===5?0:1].click();else mark(options,null);
    }
    presets.forEach(([icon,label],i)=>types.append(h('button',{type:'button',onclick:()=>choose(i,true)},[roomIcon(icon),label])));
    choose(0,false);
    t.oninput=()=>mark(options,null);
    const ok=async()=>{const v=t.value.trim();if(!v){t.focus();return toast('Bir hedef seç veya yaz')}
      if(!await shareGoal('Bu oturumdaki hedefim: '+v))return;
      goalSet({t:v,at:Date.now()});close();paintBar()};
    t.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)ok()};
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:'Oturum hedefi'}),h('button',{class:'tb b',text:'Paylaş',onclick:ok})]),
      h('div',{class:'goal-picker'},[types,options,t,h('small',{class:'mut',text:'Hedefini düzenleyebilirsin. Paylaştığında odadaki herkes görecek.'})])];
  })
}
async function goalDone(){const g=goalGet();if(!g||g.done||!await shareGoal('Hedefimi tamamladım: '+g.t))return;g.done=1;goalSet(g);burst(document.body);paintBar();toast('Tebrikler!')}

/* pomodoro: Sayaç'taki pomodoroyla aynı (25 dk çalış · 5 dk mola). Dokun: aç, bir daha dokun: kapat. */
try{localStorage.removeItem(PK)}catch(e){}   /* eski, sayaçtan bağımsız hatırlatıcı kaldırıldı */
const POMO=25;
const pomoCb=()=>$('#pomo');
const pomoOn=()=>{const c=pomoCb();return !!(c&&c.checked)};
function pomoToggle(){const c=pomoCb();if(!c)return;c.checked=!c.checked;c.dispatchEvent(new Event('change',{bubbles:true}));
  toast(c.checked?'Pomodoro açık: '+POMO+' dk çalış, 5 dk mola':'Pomodoro kapalı');try{if(c.checked&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission()}catch(e){}paintBar()}
const pomoText=()=>{if(!pomoOn())return 'Pomodoro';if(!S||!S.run)return 'Pomodoro açık';const el=((S.pa||Date.now())-S.run)/1000,k=Math.floor(el/60/POMO),left=POMO*60-(el-k*POMO*60);return (k+1)+'. blok · molaya '+fmt(left*1000)};
function notify(t,b){try{if(window.ODAK)return;if('Notification' in window&&Notification.permission==='granted'&&document.hidden)new Notification(t,{body:b,icon:'logo.png'})}catch(e){}}
const fmt=ms=>{const s=Math.max(0,Math.round(ms/1000));return p2(Math.floor(s/60))+':'+p2(s%60)};
function paintBar(){const g=goalGet();
  const gb=g&&!g.done?h('button',{type:'button',class:'rmx-chip rmx-goal'},[window.roomIcon('goal'),h('span',{class:'rmx-gt',text:g.t}),h('b',{class:'rmx-ok',text:'Tamamladım',onclick:e=>{e.stopPropagation();goalDone()}})])
    :h('button',{type:'button',class:'rmx-chip',onclick:goalSheet},[window.roomIcon(g&&g.done?'done':'goal'),h('span',{text:g&&g.done?'Hedef tamam · yenisini yaz':'Oturum hedefi koy'})]);
  if(g&&!g.done)gb.onclick=goalSheet;
  const pb=h('button',{type:'button',class:'rmx-chip rmx-pomo'+(pomoOn()?' on w':''),'aria-pressed':String(pomoOn()),onclick:pomoToggle},[window.roomIcon('pomo'),h('span',{class:'rmx-pt',text:pomoText()})]);
  const sb=h('button',{type:'button',class:'rmx-chip',onclick:timerSheet},[window.roomIcon('watch'),h('span',{text:'Sayacım'})]);
  bar.replaceChildren(gb,pb,sb);if(F)F.paint()}
/* Sayacım: Sayaç sayfasındaki asıl sayaç (tema, tutamaç, başlat), ders/konu ve çalışma modları bir pencerede; kapanınca yerlerine döner */
function timerSheet(){const clk=$('#clock'),card=clk&&clk.closest('.card');if(!card)return;
  if(card.closest('.tf'))return toast('Sayacın şu an yüzen pencerede');
  const cal=$('#p-calisma'),parts=[card,cal&&cal.querySelector('.dsel-box'),($('#tkon')||{closest:()=>null}).closest('.grp'),cal&&cal.querySelector('.ss-modes')].filter(Boolean);
  const homes=parts.map(p=>{const m=document.createComment('sayac');p.before(m);return m});
  let back=false;const restore=()=>{if(back)return;back=true;parts.forEach((p,i)=>homes[i].replaceWith(p));try{clock()}catch(e){}};
  openSheet(close=>{const box=h('div',{class:'rmx-ts'},parts);
    setTimeout(()=>{const mo=new MutationObserver(()=>{if(!box.isConnected){mo.disconnect();restore()}});mo.observe(document.body,{childList:true,subtree:true})},0);
    return [h('div',{class:'sh'},[h('span'),h('b',{text:'Sayacım'}),h('button',{class:'tb b',text:'Kapat',onclick:()=>{close()}})]),box]})}
setInterval(()=>{const pc=bar.querySelector('.rmx-pomo');if(pc){const on=pomoOn();if(pc.classList.contains('on')!==on)paintBar();else{const t=pc.querySelector('.rmx-pt'),x=t&&pomoText();if(t&&t.textContent!==x)t.textContent=x}}if(F)F.tick()},1000);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='pomo')paintBar()});

/* ---------------- odak sahnesi ---------------- */
let F=null;
function openFocus(){if(F)return;
  const bg=page.style.getPropertyValue('--rbg')||getComputedStyle(page).backgroundImage;
  const ov=h('div',{class:'rmf',style:bg&&bg!=='none'?'--rbg:'+bg:''});
  const close=h('button',{type:'button',class:'rmf-x','aria-label':'Odak sahnesinden çık',onclick:()=>exit()});close.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';
  const title=h('div',{class:'rmf-tt'}),clock=h('div',{class:'rmf-c',text:'00:00'}),st=h('div',{class:'rmf-s'}),ring=h('div',{class:'rmf-ring'},[clock,st]);
  const mem=h('div',{class:'rmf-m'}),goal=h('div',{class:'rmf-g'}),quote=h('div',{class:'rmf-q'}),ctl=h('div',{class:'rmf-ctl'});
  const ambB=window.ambBtn?window.ambBtn('rmf-i'):h('span');
  const fs=h('button',{type:'button',class:'rmf-i',title:'Tam ekran',onclick:()=>{try{document.fullscreenElement?document.exitFullscreen():ov.requestFullscreen()}catch(e){}}});fs.innerHTML=FOC;
  ov.append(h('div',{class:'rmf-top'},[close,title,h('span',{class:'rmf-sp'}),ambB,fs]),h('div',{class:'rmf-mid'},[ring,goal]),mem,h('div',{class:'rmf-bot'},[ctl,quote]));
  document.body.append(ov);document.body.classList.add('rmf-on');requestAnimationFrame(()=>ov.classList.add('in'));
  let qi=Math.floor(Math.random()*QUOTES.length),qt=0;
  const paintQ=()=>{quote.classList.remove('in');setTimeout(()=>{quote.textContent='“'+QUOTES[qi%QUOTES.length]+'”';quote.classList.add('in');qi++},300)};paintQ();
  const keys=e=>{if(e.key==='Escape')exit()};addEventListener('keydown',keys);
  function exit(){removeEventListener('keydown',keys);try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}ov.classList.remove('in');document.body.classList.remove('rmf-on');setTimeout(()=>ov.remove(),400);F=null}
  const dial=StudoraDial.attach(ring,ring,true);
  F={tick(){const c=$('#rm-c'),s=$('#rm-cs'),t=$('#rm-title b');clock.textContent=c?c.textContent:'00:00';dial();st.textContent=s?s.textContent:'';title.textContent=t?t.textContent:'Çalışma odası';
      const run=$('#rm-me')&&$('#rm-me').classList.contains('run');ov.classList.toggle('run',!!run);
      /* üyeler */
      const ps=[...document.querySelectorAll('#rm-strip .rm-p')];mem.replaceChildren(...ps.slice(0,12).map(p=>{const c2=p.cloneNode(true);c2.removeAttribute('onclick');return c2}));
      /* kontroller: odadaki düğmelerin kopyaları gerçek düğmelere tıklar */
      const bs=[...document.querySelectorAll('#rm-me .rm-ct button')],key=bs.map(b=>b.textContent).join('|');
      const sel=$('#rm-me .rm-sel');
      if(ctl._k!==key){
        ctl._k=key;
        ctl.replaceChildren(...bs.map(b=>{
          const btn=b.cloneNode(true);btn.className=b.className.replace('rm-b','rmf-b');
          btn.onclick=()=>b.click();return btn;
        }));
        if(sel){
          const pick=sel.cloneNode(true);
          pick.onchange=()=>{const current=$('#rm-me .rm-sel');if(current){current.value=pick.value;current.dispatchEvent(new Event('change'))}};
          ctl.prepend(pick);
        }
      }
      const pick=ctl.querySelector('select');if(sel&&pick&&pick.value!==sel.value)pick.value=sel.value;
      if(++qt%45===0)paintQ()},
    paint(){const g=goalGet();goal.replaceChildren(g?h('div',{class:'rmf-gi'+(g.done?' done':'')},[h('small',{text:g.done?'Tamamlandı':'Bu oturumdaki hedefin'}),h('b',{text:g.t}),g.done?'':h('button',{type:'button',class:'rmf-gd',onclick:goalDone},[window.roomIcon('done'),'Tamamladım'])])
      :h('button',{type:'button',class:'rmf-gadd',onclick:goalSheet},[window.roomIcon('goal'),'Oturum hedefi koy']))}};
  F.tick();F.paint()}

/* konfeti */
function burst(el){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;const c=['#ffd43b','#69db7c','#74c0fc','#f783ac','#b197fc','#ffa94d'];
  for(let i=0;i<60;i++){const p=h('i',{class:'rmx-cf',style:'left:'+(50+(Math.random()-.5)*20)+'%;background:'+c[i%c.length]+';--x:'+((Math.random()-.5)*700)+'px;--y:'+(-300-Math.random()*400)+'px;--r:'+(Math.random()*900-450)+'deg'});el.append(p);setTimeout(()=>p.remove(),1800)}}

/* sayfa açılınca şeridi tazele */
addEventListener('hashchange',()=>{if(location.hash==='#oda')setTimeout(paintBar,200)});
paintBar();
})();
