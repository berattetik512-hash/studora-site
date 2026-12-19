/* =====================================================================
   Studora · Flashcard çalışma kipleri
   Bir sete dokununca kip seçici açılır: Flashcard (kaydırarak) · Öğren · Test · Eşleştir.
   Öğren: kartlar turlar hâlinde, önce tanıma (çoktan seçmeli) sonra hatırlama (yazarak) ile ezberlenir.
          Kart ilerlemesi c.lv (0 yeni · 1 öğreniyor · 2 öğrenildi) olarak kartta saklanır.
   Test:  soru sayısı, soru tipleri ve yön seçilir; sonunda ayrıntılı değerlendirme. s.tr = son testler.
   Eşleştir: kartlar ikişer kutuya ayrılır, süreye karşı eşlenir. s.mb = en iyi süre (ms).
   ===================================================================== */
(()=>{
const A=()=>window.FXA;
/* küçük yardımcılar */
const E=(t,p={},k=[])=>{const e=document.createElement(t);for(const a in p){const v=p[a];if(v==null||v===false)continue;
  if(a==='class')e.className=v;else if(a==='text')e.textContent=v;else if(a==='html')e.innerHTML=v;else if(a.startsWith('on'))e.addEventListener(a.slice(2),v);else e.setAttribute(a,v)}
  [].concat(k).forEach(c=>{if(c!=null&&c!==false)e.append(c)});return e};
const str=t=>String(t==null?'':t).trim();
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('calm');
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const sv=(d,w)=>'<svg viewBox="0 0 24 24" width="'+(w||20)+'" height="'+(w||20)+'" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const IC={
  cards:'<rect x="3.5" y="7" width="12" height="13.5" rx="2.6"/><path d="M8 3.5h9.4A2.6 2.6 0 0 1 20 6.1V16.5"/>',
  learn:'<path d="M2.8 9.4 12 5.2l9.2 4.2L12 13.6z"/><path d="M6.6 11.3v4.4c0 1.5 2.4 3.1 5.4 3.1s5.4-1.6 5.4-3.1v-4.4"/><path d="M21.2 9.4v5.2"/>',
  test:'<rect x="5" y="3.5" width="14" height="17" rx="2.6"/><path d="m8.6 9.1 1.6 1.6 3.3-3.3M8.6 15.4h6.8"/>',
  match:'<rect x="3.5" y="3.5" width="7.2" height="7.2" rx="2"/><rect x="13.3" y="13.3" width="7.2" height="7.2" rx="2"/><path d="M10.7 7.1h3.6a2.6 2.6 0 0 1 2.6 2.6v3.6"/>',
  x:'<path d="M7 7l10 10M17 7 7 17"/>',chev:'<path d="m9 6 6 6-6 6"/>',back:'<path d="m15 6-6 6 6 6"/>',
  ok:'<path d="m5 12.5 4.4 4.4L19 7.4"/>',no:'<path d="M7.5 7.5l9 9M16.5 7.5l-9 9"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',redo:'<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/><path d="M4.5 4.5v3.7h3.7"/>'};
const icon=(k,w)=>E('i',{class:'fm-ic',html:sv(IC[k],w)});
/* metin karşılaştırma: büyük/küçük harf, noktalama, Türkçe karakter ve ufak yazım hataları affedilir */
const norm=t=>str(t).toLocaleLowerCase('tr').replace(/[.,;:!?'"’“”()\[\]{}\-–—_/\\]+/g,' ').replace(/\s+/g,' ').trim();
const flat=t=>norm(t).replace(/ç/g,'c').replace(/ğ/g,'g').replace(/ı/g,'i').replace(/i̇/g,'i').replace(/ö/g,'o').replace(/ş/g,'s').replace(/ü/g,'u').replace(/â/g,'a').replace(/î/g,'i').replace(/û/g,'u');
function lev(a,b){if(a===b)return 0;const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=Array.from({length:n+1},(_,j)=>j);
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
/* 'ok' tam doğru · 'near' ufak fark (doğru sayılır) · 'no' yanlış */
function check(given,want){const g=norm(given),w=norm(want);if(!g)return 'no';if(g===w)return 'ok';
  const fg=flat(given),fw=flat(want);if(fg===fw)return 'near';
  /* birden çok kabul edilebilir cevap: "a / b", "a, b", "a veya b" */
  const alts=str(want).split(/\s*(?:\/|;|,|\bveya\b|\bya da\b)\s*/i).map(flat).filter(x=>x.length>1);
  if(alts.length>1&&alts.includes(fg))return 'ok';
  const tol=fw.length<=4?0:fw.length<=8?1:fw.length<=16?2:3;
  return lev(fg,fw)<=tol?'near':'no'}
const fmtS=ms=>(ms/1000).toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1});
const fsz=(t,base)=>{const n=str(t).length;return n<24?base:n<60?base*.82:n<120?base*.7:n<220?base*.6:base*.54};

/* ---------- ortak ekran kabuğu ---------- */
function shell(s,title){
  const ov=E('div',{class:'fm-ov',role:'dialog','aria-modal':'true','aria-label':title});
  const x=E('button',{type:'button',class:'fm-x','aria-label':'Kapat'},icon('x',18));
  const tt=E('div',{class:'fm-tt'},[E('small',{text:s.n}),E('b',{text:title})]);
  const right=E('div',{class:'fm-tr'});
  const bar=E('div',{class:'fm-bar'},E('i'));
  const body=E('div',{class:'fm-body'});
  ov.append(E('div',{class:'fm-top'},[x,tt,right]),bar,body);
  document.body.append(ov);document.body.classList.add('fx-lock');
  requestAnimationFrame(()=>requestAnimationFrame(()=>ov.classList.add('fm--in')));
  let cur=null;
  const api={ov,body,right,bar,dirty:false,
    prog(p){bar.firstChild.style.transform='scaleX('+Math.max(0,Math.min(1,p))+')'},
    hideBar(on){bar.classList.toggle('fm--off',!!on)},
    /* ekran geçişi: eski ekran sola kayarak çıkar, yenisi sağdan gelir ('up': aşağıdan) */
    show(el,how){el.classList.add('fm-scr');const old=cur;cur=el;
      if(old&&!calm()){old.classList.add(how==='back'?'leave-back':'leave');old.addEventListener('animationend',()=>old.remove(),{once:true});setTimeout(()=>old.remove(),400)}else if(old)old.remove();
      if(!calm())el.classList.add(how==='up'?'enter-up':how==='back'?'enter-back':'enter');body.append(el);body.scrollTop=0;return el},
    close(fromPop){if(!ov.isConnected)return;removeEventListener('keydown',kd,true);removeEventListener('popstate',pop);
      if(fromPop!==true&&history.state&&history.state.fm===hid)try{history.back()}catch(e){}
      ov.classList.remove('fm--in');document.body.classList.remove('fx-lock');
      setTimeout(()=>ov.remove(),360);try{A().draw()}catch(e){}try{window.fyRefresh&&fyRefresh()}catch(e){}},
    tryClose(){if(!api.dirty)return api.close();confirmBox(ov,'Çıkmak istiyor musun?','İlerlemen kaydedildi, kaldığın yerden devam edebilirsin.','Çık',()=>api.close())},
    keys:null};
  x.onclick=()=>api.tryClose();
  /* telefonun geri tuşu: ekranı kapatır (ilerleme varsa önce sorar) */
  const hid='fm'+Date.now().toString(36);try{history.pushState({fm:hid},'')}catch(e){}
  const pop=e=>{if(!ov.isConnected||(e.state&&e.state.fm===hid))return;
    if(api.dirty){try{history.pushState({fm:hid},'')}catch(_){}confirmBox(ov,'Çıkmak istiyor musun?','İlerlemen kaydedildi, kaldığın yerden devam edebilirsin.','Çık',()=>api.close())}else api.close(true)};
  addEventListener('popstate',pop);
  const kd=e=>{if(!ov.isConnected)return;if(ov.querySelector('.fm-cf')){if(e.key==='Escape'){e.preventDefault();ov.querySelector('.fm-cf').remove()}return}
    if(e.key==='Escape'){e.preventDefault();return api.tryClose()}if(api.keys)api.keys(e)};
  addEventListener('keydown',kd,true);
  return api}
function confirmBox(ov,t,d,yes,fn){if(ov.querySelector('.fm-cf'))return;
  const cf=E('div',{class:'fm-cf',role:'alertdialog'},E('div',{class:'fm-cfb'},[E('b',{text:t}),E('small',{text:d}),
    E('div',{class:'fm-cfa'},[E('button',{type:'button',class:'fm-btn fm-soft',text:'Vazgeç',onclick:()=>cf.remove()}),E('button',{type:'button',class:'fm-btn',text:yes,onclick:()=>{cf.remove();fn()}})])]));
  cf.addEventListener('click',e=>{if(e.target===cf)cf.remove()});ov.append(cf);try{document.activeElement&&document.activeElement.blur()}catch(e){}
  cf.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();cf.remove();fn()}})}
/* doğru cevapta kısa onay rozeti */
function flash(ov,text,kind){const o=ov.querySelector('.fm-flash');if(o)o.remove();
  const f=E('div',{class:'fm-flash fm--'+(kind||'ok')},[icon(kind==='no'?'no':'ok',15),E('span',{text})]);ov.append(f);
  setTimeout(()=>{f.classList.add('bye');setTimeout(()=>f.remove(),300)},900)}
/* sonuç halkası */
function ring(p,label,big){const R=44,C=2*Math.PI*R,el=E('div',{class:'fm-ring'+(big?' fm--big':''),style:'--rc:'+(p>=70?'var(--ok)':p>=40?'var(--amb)':'var(--ac)')});
  el.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="'+R+'" class="fm--tr"/><circle cx="50" cy="50" r="'+R+'" class="fm--fg" stroke-dasharray="0 '+C+'"/></svg>';
  const num=E('b',{text:'%0'}),fg=el.querySelector('.fm--fg');el.append(E('div',{class:'fm-rin'},[num,label?E('small',{text:label}):null]));
  const go=()=>{if(calm()){fg.setAttribute('stroke-dasharray',C*p/100+' '+C);num.textContent='%'+p;return}
    const t0=performance.now()+150,D=1100,st=t=>{const k=Math.max(0,Math.min(1,(t-t0)/D)),e=1-Math.pow(1-k,3);fg.setAttribute('stroke-dasharray',C*p/100*e+' '+C);num.textContent='%'+Math.round(p*e);if(k<1&&el.isConnected)requestAnimationFrame(st)};requestAnimationFrame(st)};
  el.start=go;return el}

/* ---------- soru bileşenleri ---------- */
const cardsOf=s=>(s.k||[]).filter(c=>str(c.q)&&str(c.a));
/* çoktan seçmeli şıklar: aynı yüzden, birbirinden farklı metinler */
function options(all,c,side,n){const want=str(c[side]),seen=new Set([norm(want)]),pool=[];
  for(const o of shuf(all)){if(o===c)continue;const t=str(o[side]),k=norm(t);if(!t||seen.has(k))continue;seen.add(k);pool.push(t);if(pool.length>=n-1)break}
  return shuf([want,...pool])}
const canMC=(all,side)=>new Set(all.map(c=>norm(c[side]))).size>=2;
const prompt=(lab,text)=>E('div',{class:'fm-pa'},[E('span',{class:'fm-lab',text:lab}),E('div',{class:'fm-pr',style:'font-size:'+fsz(text,30).toFixed(1)+'px',text})]);

/* ---------- kip seçici ---------- */
const learnStat=s=>{const k=cardsOf(s),m=k.filter(c=>(c.lv||0)>=2).length,ip=k.filter(c=>(c.lv||0)===1).length;return{n:k.length,m,ip,nw:k.length-m-ip}};
window.fxPick=function(s){const n=cardsOf(s).length,ls=learnStat(s),lt=(s.tr||[])[0];
  openSheet(close=>{
    const go=fn=>{if(!n){toast('Önce sete kart ekle');return}close();setTimeout(fn,300)};
    const mo=(cls,ic,t,d,meta,fn)=>E('button',{type:'button',class:'fm-mo '+cls+(n?'':' fm--off'),onclick:()=>go(fn)},[E('span',{class:'fm-moi'},icon(ic,21)),E('b',{text:t}),E('small',{text:d}),meta?E('em',{text:meta}):null]);
    const th=(()=>{try{const id=A().thList(s)[0];return A().thumb(id,'fm-pth')}catch(e){return E('i',{class:'fm-pth'})}})();
    const pct=(()=>{try{return A().mastery(s)}catch(e){return 0}})();
    return [E('div',{class:'fm-ph'},[th,E('div',{class:'fm-pht'},[E('b',{text:s.n}),E('small',{text:(s.k||[]).length+' kart · %'+pct+' öğrenildi'})])]),
      E('div',{class:'fm-mos'},[
        mo('m1','cards','Flashcard','Kaydırarak çalış',null,()=>A().study(s,'all')),
        mo('m2','learn','Öğren','Adım adım ezberle',ls.m||ls.ip?ls.m+' / '+ls.n+' öğrenildi':null,()=>learn(s)),
        mo('m3','test','Test','Kendini sına',lt?'Son test %'+Math.round(lt.ok/Math.max(1,lt.n)*100):null,()=>test(s)),
        mo('m4','match','Eşleştir','Süreye karşı eşle',s.mb?'Rekor '+fmtS(s.mb)+' sn':null,()=>match(s))]),
      E('button',{type:'button',class:'fm-open',onclick:()=>{close();setTimeout(()=>A().open(s.i),250)}},[E('span',{text:n?'Kartları görüntüle ve düzenle':'Seti aç ve kart ekle'}),icon('chev',16)])]},'fm-pk')};

/* =====================================================================
   ÖĞREN
   ===================================================================== */
const RIGHT=['Doğru','Aynen öyle','Çok iyi','Bildin','Harika'];
const WRONG=['Sorun değil, birazdan tekrar soracağım.','Yanlış yapmak da öğrenmenin bir parçası.','Doğrusunu gördün, bir dahakine aklında kalacak.','Zorlandığın kartlar genelde en iyi öğrendiklerin olur.','Acele yok, bu karta tekrar döneceğiz.','Takılman normal, bu biraz zor bir kart.'];
const IDK=['Bilmemek sorun değil, şimdi öğrendin.','Tamam, doğrusu bu. Birazdan yine soracağım.','Şimdi öğrenmek için en iyi an.'];
let wi=Math.random()*WRONG.length|0,ii=0,ri=0;
const nextOf=(a,k)=>a[(k==='w'?wi++:k==='i'?ii++:ri++)%a.length];
const RSIZE=7;
function learn(s){const all=cardsOf(s);if(!all.length)return toast('Önce sete kart ekle');
  const sh=shell(s,'Öğren');sh.dirty=true;
  const t0=Date.now();let round=0,streak=0,tot=0,good=0;
  /* yazarak sorulacak yön: kısa olan yüz yazılır, diğeri gösterilir */
  const wDir=c=>{const q=str(c.q),a=str(c.a);return q.length<=a.length?{show:'a',want:'q'}:{show:'q',want:'a'}};
  const LO=s.lo=s.lo||{w:1};
  const writable=c=>LO.w!==0&&str(c[wDir(c).want]).length<=40;
  const mcOK=canMC(all,'a');
  const lvl=c=>Math.min(2,c.lv||0);
  const pill=E('span',{class:'fm-pill'});
  /* ayarlar: yazarak cevaplama · ilerlemeyi sıfırla */
  const gear=E('button',{type:'button',class:'fm-gear','aria-label':'Öğrenme ayarları',onclick:e=>{e.stopPropagation();menu()}},E('i',{class:'fm-ic',html:sv('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',18)}));
  sh.right.append(gear,pill);
  function menu(){const old=sh.ov.querySelector('.fm-pop');if(old){old.remove();return}
    const cb=E('input',{type:'checkbox'});cb.checked=LO.w!==0;
    const pop=E('div',{class:'fm-pop',role:'menu'},[
      E('label',{class:'fm-popr'},[E('span',{},[E('b',{text:'Yazarak cevapla'}),E('small',{text:'Kapalıysa yalnızca şıklardan sorulur'})]),E('span',{class:'fm-sw'},[cb,E('i')])]),
      E('button',{type:'button',class:'fm-popr fm-popd',onclick:()=>{pop.remove();confirmBox(sh.ov,'İlerleme sıfırlansın mı?','Bu setteki öğrenme ilerlemen silinir, kartlar baştan sorulur.','Sıfırla',()=>{all.forEach(c=>{c.lv=0});try{save()}catch(e){}round=0;sh.dirty=true;begin()})}},E('b',{text:'İlerlemeyi sıfırla'}))]);
    cb.onchange=()=>{LO.w=cb.checked?1:0;try{save()}catch(e){}};
    sh.ov.append(pop);requestAnimationFrame(()=>pop.classList.add('fm--on'));
    const off=e=>{if(!pop.contains(e.target)&&e.target!==gear&&!gear.contains(e.target)){pop.remove();document.removeEventListener('pointerdown',off,true)}};
    setTimeout(()=>document.addEventListener('pointerdown',off,true),0)}
  const paintTop=()=>{const m=all.filter(c=>lvl(c)>=2).length;pill.textContent=m+' / '+all.length;pill.title=m+' kart öğrenildi';
    sh.prog(all.reduce((a,c)=>a+lvl(c),0)/(all.length*2))};
  const stat=()=>{const m=all.filter(c=>lvl(c)>=2).length,ip=all.filter(c=>lvl(c)===1).length;return{m,ip,nw:all.length-m-ip}};

  function begin(){paintTop();const left=all.filter(c=>lvl(c)<2);if(!left.length)return done(true);
    round++;
    /* önce öğrenmekte olduklarını, sonra yenileri al */
    const pickd=[...shuf(left.filter(c=>lvl(c)===1)),...shuf(left.filter(c=>lvl(c)===0))].slice(0,RSIZE);
    const q=shuf(pickd).map(c=>({c,tries:0}));const R={q,list:pickd,ok:0,n:0,seen:new Set()};
    if(round===1&&all.every(c=>!c.lv))intro(()=>ask(R));else ask(R)}
  function intro(next){const el=E('div',{class:'fm-intro'},[E('span',{class:'fm-introi'},icon('learn',26)),E('b',{text:'Adım adım öğrenelim'}),
      E('p',{text:'Kartları küçük gruplar hâlinde soracağım. Önce şıklardan tanıyacaksın, sonra kendin yazacaksın. Yanlış yaptığın kartlar aynı turda tekrar gelir.'}),
      E('div',{class:'fm-steps'},[step('1','Tanı','Doğru şıkkı seç'),step('2','Hatırla','Cevabı kendin yaz'),step('✓','Öğrendin','İkisini de bildiğinde')]),
      E('button',{type:'button',class:'fm-btn wide',text:'Başla',onclick:next})]);
    sh.show(el,'up');sh.keys=e=>{if(e.key==='Enter'){e.preventDefault();next()}}}
  const step=(n,t,d)=>E('div',{class:'fm-step'},[E('i',{text:n}),E('div',{},[E('b',{text:t}),E('small',{text:d})])]);

  function ask(R){paintTop();if(!R.q.length)return summary(R);
    const it=R.q[0],c=it.c,L=lvl(c);
    /* soru tipi: yeni kart → çoktan seçmeli; öğreniyor → yazarak; uygun değilse kartı çevirip kendini değerlendir */
    let type=L===0?(mcOK?'mc':'flip'):(writable(c)?'write':(mcOK?'mc2':'flip'));
    if(type==='mc')mc(R,it,'q','a');else if(type==='mc2')mc(R,it,'a','q');else if(type==='write')write(R,it);else flip(R,it)}

  function mc(R,it,showSide,ansSide){const c=it.c,opts=options(all,c,ansSide,4),want=str(c[ansSide]);let locked=false;
    const ops=E('div',{class:'fm-ops'},opts.map((t,i)=>E('button',{type:'button',class:'fm-op','data-k':i+1,onclick:e=>choose(e.currentTarget,t)},[E('kbd',{text:String(i+1)}),E('span',{text:t})])));
    const el=E('div',{class:'fm-q'},[prompt(showSide==='q'?'Soru':'Cevap',c[showSide]),E('div',{class:'fm-qh',text:'Doğru '+(ansSide==='a'?'cevabı':'soruyu')+' seç'}),ops,
      E('button',{type:'button',class:'fm-idk',text:'Bilmiyorum',onclick:()=>choose(null,null)})]);
    sh.show(el);
    function choose(btn,t){if(locked)return;locked=true;const right=t!=null&&norm(t)===norm(want);
      [...ops.children].forEach(b=>{const bt=b.lastChild.textContent;if(norm(bt)===norm(want)){b.classList.add('fm--ok');b.firstChild.innerHTML=sv(IC.ok,14)}else if(b===btn){b.classList.add('fm--no');b.firstChild.innerHTML=sv(IC.no,14)}else b.classList.add('fm--dim')});
      el.querySelector('.fm-idk').classList.add('fm-gone');
      result(R,it,right,t==null?'idk':'',want)}
    sh.keys=e=>{const n=+e.key;if(n>=1&&n<=opts.length){e.preventDefault();ops.children[n-1].click()}}}

  function write(R,it){const c=it.c,d=wDir(c),want=str(c[d.want]);let locked=false;
    const inp=E('input',{class:'fm-in',type:'text',autocomplete:'off',autocapitalize:'off',autocorrect:'off',spellcheck:'false',enterkeyhint:'done',placeholder:'Cevabını yaz','aria-label':'Cevabın'});
    const chk=E('button',{type:'button',class:'fm-btn',text:'Kontrol et',onclick:()=>go()});
    const el=E('div',{class:'fm-q'},[prompt(d.show==='q'?'Soru':'Cevap',c[d.show]),E('div',{class:'fm-qh',text:(d.want==='a'?'Cevabı':'Soruyu')+' yaz'}),
      E('div',{class:'fm-wr'},[inp,E('div',{class:'fm-wra'},[E('button',{type:'button',class:'fm-idk',text:'Bilmiyorum',onclick:()=>go(true)}),chk])])]);
    sh.show(el);setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},calm()?0:380);
    inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go()}});
    const syncB=()=>chk.disabled=!inp.value.trim();inp.addEventListener('input',syncB);syncB();
    function go(idk){if(locked)return;if(!idk&&!inp.value.trim()){inp.focus();return}locked=true;inp.disabled=true;
      const r=idk?'no':check(inp.value,want);
      inp.classList.add(r==='no'?'fm--no':'fm--ok');el.querySelector('.fm-wra').classList.add('fm-gone');
      result(R,it,r!=='no',idk?'idk':r==='near'?'near':'',want,idk?'':inp.value)}
    sh.keys=null}

  function flip(R,it){const c=it.c;let shown=false;
    const ans=E('div',{class:'fm-rev'},[E('span',{class:'fm-lab',text:'Cevap'}),E('div',{class:'fm-revt',text:str(c.a)})]);
    const acts=E('div',{class:'fm-fl'},[E('button',{type:'button',class:'fm-btn wide',text:'Cevabı göster',onclick:()=>reveal()})]);
    const el=E('div',{class:'fm-q'},[prompt('Soru',c.q),ans,E('div',{class:'fm-qh',text:'Önce aklından cevapla, sonra kontrol et'}),acts]);
    sh.show(el);
    function reveal(){if(shown)return;shown=true;ans.classList.add('fm--on');el.querySelector('.fm-qh').textContent='Hatırladın mı?';
      acts.replaceChildren(E('button',{type:'button',class:'fm-btn fm-soft',text:'Hatırlamadım',onclick:()=>fin(false)}),E('button',{type:'button',class:'fm-btn',text:'Hatırladım',onclick:()=>fin(true)}));acts.classList.add('fm--two')}
    let fd=false;function fin(ok){if(fd)return;fd=true;acts.classList.add('fm-gone');result(R,it,ok,ok?'':'self',str(c.a),'',true)}
    sh.keys=e=>{if(e.key===' '||e.key==='Enter'){e.preventDefault();shown?fin(true):reveal()}else if(shown&&e.key==='1')fin(false);else if(shown&&e.key==='2')fin(true)}}

  /* cevap sonucu: doğruysa kısa onay ve otomatik geçiş, yanlışsa doğrusu ve moral cümlesiyle alt panel */
  function result(R,it,right,how,want,given,self){const c=it.c;tot++;R.n++;
    if(right){good++;streak++;if(!it.tries)R.ok++;R.q.shift();
      c.lv=Math.min(2,lvl(c)+1);if(c.lv>=2)c.l='d';try{save()}catch(e){}paintTop();buzz(10);
      if(how==='near'){panel(R,it,{kind:'near',title:'Doğru sayıldı',msg:'Küçük bir yazım farkı vardı, sorun değil.',ans:want,given})}
      else{flash(sh.ov,streak>=3&&streak%3===0?streak+' doğru üst üste':nextOf(RIGHT,'r'));setTimeout(()=>ask(R),self?450:850)}
      return}
    streak=0;it.tries++;c.l='y';c.lw=(c.lw||0)+1;
    /* kart aynı turda, birkaç soru sonra yeniden gelir */
    R.q.shift();R.q.splice(Math.min(R.q.length,2+(Math.random()*2|0)),0,it);
    try{save()}catch(e){}buzz([8,40,8]);
    panel(R,it,{kind:how==='idk'||how==='self'?'idk':'no',title:how==='idk'||how==='self'?'Doğrusu bu':'Bu sefer olmadı',msg:how==='idk'||how==='self'?nextOf(IDK,'i'):nextOf(WRONG,'w'),ans:want,given,
      override:!!given&&how!=='idk'})}
  function panel(R,it,o){const ov=sh.ov,cur=it.c;const old=ov.querySelector('.fm-fb');if(old)old.remove();
    const cont=E('button',{type:'button',class:'fm-btn',text:'Devam',onclick:()=>next()});
    const fb=E('div',{class:'fm-fb fm--'+o.kind},E('div',{class:'fm-fbi'},[
      E('div',{class:'fm-fbh'},[E('span',{class:'fm-fbic'},icon(o.kind==='near'?'ok':o.kind==='no'?'no':'learn',16)),E('b',{text:o.title})]),
      E('p',{class:'fm-fbm',text:o.msg}),
      o.given&&o.kind!=='near'?E('div',{class:'fm-fbg'},[E('small',{text:'Senin cevabın'}),E('s',{text:o.given})]):null,
      E('div',{class:'fm-fba'},[E('small',{text:o.kind==='near'?'Doğru yazılışı':'Doğru cevap'}),E('b',{text:o.ans})]),
      E('div',{class:'fm-fbb'},[o.override?E('button',{type:'button',class:'fm-link',text:'Aslında doğruydu',onclick:()=>{
          /* kullanıcı haklıysa: kart doğru sayılır, tekrar listesinden çıkar */
          const i=R.q.indexOf(it);if(i>=0){R.q.splice(i,1);if(it.tries<=1)R.ok++}
          cur.lv=Math.min(2,lvl(cur)+1);if(cur.lv>=2)cur.l='d';cur.lw=Math.max(0,(cur.lw||1)-1);good++;try{save()}catch(e){}paintTop();next()}}):E('span'),cont])]));
    ov.append(fb);requestAnimationFrame(()=>requestAnimationFrame(()=>fb.classList.add('fm--on')));try{document.activeElement&&document.activeElement.blur()}catch(e){}
    let gone=false;function next(){if(gone)return;gone=true;fb.classList.remove('fm--on');setTimeout(()=>fb.remove(),380);ask(R)}
    sh.keys=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();next()}}}

  function summary(R){paintTop();const st=stat(),acc=Math.round(R.ok/Math.max(1,R.list.length)*100);
    if(!all.some(c=>lvl(c)<2))return done(false);
    const msg=acc>=90?'Çok iyi gidiyorsun.':acc>=60?'Güzel ilerliyorsun.':'Zorlandığın kartlar sonraki turda yine gelecek. Acele yok.';
    const seg=(cls,v,l)=>E('div',{class:'fm-seg fm--'+cls},[E('b',{text:String(v)}),E('small',{text:l})]);
    const bar=E('div',{class:'fm-sbar'},[E('i',{class:'fm--m',style:'flex:'+st.m}),E('i',{class:'fm--ip',style:'flex:'+st.ip}),E('i',{class:'fm--nw',style:'flex:'+st.nw})]);
    const rows=R.list.map(c=>E('div',{class:'fm-row'},[E('i',{class:'fm-dot fm--'+(lvl(c)>=2?'m':lvl(c)===1?'ip':'nw')}),E('div',{},[E('b',{text:str(c.q)}),E('small',{text:str(c.a)})])]));
    const el=E('div',{class:'fm-sum'},[E('span',{class:'fm-lab',text:'Tur '+round}),E('h2',{text:msg}),
      E('div',{class:'fm-segs'},[seg('m',st.m,'öğrenildi'),seg('ip',st.ip,'öğreniyorsun'),seg('nw',st.nw,'yeni')]),bar,
      E('div',{class:'fm-rows'},rows),
      E('div',{class:'fm-acts'},[E('button',{type:'button',class:'fm-btn wide',text:'Devam et',onclick:()=>begin()}),E('button',{type:'button',class:'fm-btn fm-ghost wide',text:'Şimdilik bu kadar',onclick:()=>sh.close()})])]);
    sh.show(el,'up');requestAnimationFrame(()=>bar.classList.add('fm--on'));
    sh.keys=e=>{if(e.key==='Enter'){e.preventDefault();begin()}}}

  function done(already){sh.dirty=false;paintTop();const sec=Math.round((Date.now()-t0)/1000),acc=tot?Math.round(good/tot*100):100;
    const rg=ring(100,'öğrenildi',true);
    const el=E('div',{class:'fm-done'},[rg,E('h2',{text:already?'Bu seti zaten öğrendin':'Tüm kartları öğrendin'}),
      E('p',{text:already?'Hepsini daha önce doğru hatırlamıştın. İstersen baştan alabilir ya da kendini test edebilirsin.':all.length+' kartın hepsini hem tanıdın hem kendin hatırladın. Kalıcı olması için yarın kısa bir test yap.'}),
      already?null:E('div',{class:'fm-mini'},[mini(String(round),'tur'),mini(sec<60?sec+' sn':Math.round(sec/60)+' dk','süre'),mini('%'+acc,'doğruluk')]),
      E('div',{class:'fm-acts'},[E('button',{type:'button',class:'fm-btn wide',text:'Test yap',onclick:()=>{sh.close();setTimeout(()=>test(s),380)}}),
        E('div',{class:'fm-acts2'},[E('button',{type:'button',class:'fm-btn fm-soft',text:'Baştan öğren',onclick:()=>{all.forEach(c=>{c.lv=0});try{save()}catch(e){}round=0;sh.dirty=true;begin()}}),
          E('button',{type:'button',class:'fm-btn fm-soft',text:'Bitir',onclick:()=>sh.close()})])])]);
    sh.show(el,'up');rg.start();sh.keys=null}
  begin()}
const mini=(v,l)=>E('div',{class:'fm-mn'},[E('b',{text:v}),E('small',{text:l})]);

/* =====================================================================
   TEST
   ===================================================================== */
const TT={mc:'Çoktan seçmeli',tf:'Doğru / Yanlış',wr:'Yazılı'};
function test(s,only){const all0=cardsOf(s);if(!all0.length)return toast('Önce sete kart ekle');
  const sh=shell(s,'Test');sh.hideBar(true);
  const P=s.tp=s.tp||{};const cfg={n:P.n||10,t:new Set(P.t||['mc','tf','wr']),dir:P.dir||'qa'};
  setup();
  function setup(){sh.dirty=false;sh.hideBar(true);sh.right.replaceChildren();
    const pool=only&&only.length?only:all0,N=pool.length;
    const ns=[5,10,20].filter(x=>x<N);
    if(!ns.includes(cfg.n))cfg.n=0;
    const mcOk=canMC(pool,'a')&&canMC(pool,'q')&&N>=3,tfOk=N>=2;
    if(!mcOk)cfg.t.delete('mc');if(!tfOk)cfg.t.delete('tf');if(!cfg.t.size)cfg.t.add('wr');
    const chip=(on,t,fn,dis)=>E('button',{type:'button',class:'fm-chip'+(on?' fm--on':''),'aria-pressed':String(on),disabled:dis?'':null,onclick:fn},t);
    const nRow=E('div',{class:'fm-chips'}),tRow=E('div',{class:'fm-chips fm--col'}),dRow=E('div',{class:'fm-segc'});
    const paint=()=>{
      nRow.replaceChildren(...ns.map(x=>chip(cfg.n===x,String(x),()=>{cfg.n=x;paint()})),chip(cfg.n===0||!ns.length,'Tümü ('+N+')',()=>{cfg.n=0;paint()}));
      tRow.replaceChildren(...Object.entries(TT).map(([k,l])=>{const dis=k==='mc'&&!mcOk||k==='tf'&&!tfOk;
        return chip(cfg.t.has(k),[E('span',{class:'fm-cb'},icon('ok',13)),E('span',{text:l}),dis?E('small',{text:k==='mc'?'En az 3 kart':'En az 2 kart'}):null],()=>{if(cfg.t.has(k)){if(cfg.t.size===1)return toast('En az bir soru tipi seçili kalmalı');cfg.t.delete(k)}else cfg.t.add(k);paint()},dis)}));
      dRow.replaceChildren(...[['qa','Soru → Cevap'],['aq','Cevap → Soru']].map(([k,l])=>E('button',{type:'button',class:cfg.dir===k?'fm--on':'',onclick:()=>{cfg.dir=k;paint()}},l)));
      dRow.style.setProperty('--x',cfg.dir==='qa'?0:1)};
    paint();
    const go=()=>{P.n=cfg.n;P.t=[...cfg.t];P.dir=cfg.dir;try{save()}catch(e){}run(pool)};
    const el=E('div',{class:'fm-setup'},[E('span',{class:'fm-setupi'},icon('test',24)),E('h2',{text:only?'Yanlışlarla test':'Testini hazırla'}),E('p',{class:'fm-sub',text:N+' kart arasından sorular hazırlanacak.'}),
      E('div',{class:'fm-fld'},[E('label',{text:'Soru sayısı'}),nRow]),
      E('div',{class:'fm-fld'},[E('label',{text:'Soru tipleri'}),tRow]),
      E('div',{class:'fm-fld'},[E('label',{text:'Ne sorulsun?'}),dRow]),
      E('button',{type:'button',class:'fm-btn wide',text:'Testi başlat',onclick:go})]);
    sh.show(el,'up');sh.keys=e=>{if(e.key==='Enter'){e.preventDefault();go()}}}

  function run(pool){const n=cfg.n&&cfg.n<pool.length?cfg.n:pool.length,picked=shuf(pool).slice(0,n);
    const show=cfg.dir==='qa'?'q':'a',want=cfg.dir==='qa'?'a':'q';
    const types=[...cfg.t];let tk=shuf(types);
    const Q=picked.map((c,i)=>{let t=tk[i%tk.length];if(i%tk.length===tk.length-1)tk=shuf(types);
      /* uzun cevaplar yazılı sorulmaz */
      if(t==='wr'&&str(c[want]).length>40)t=cfg.t.has('mc')?'mc':cfg.t.has('tf')?'tf':'wr';
      const q={c,t,show,want,ans:null};
      if(t==='mc')q.opts=options(pool.length>=4?pool:all0,c,want,4);
      if(t==='tf'){const truth=Math.random()<.5,other=shuf(all0.filter(o=>o!==c&&norm(o[want])!==norm(c[want])))[0];q.truth=truth||!other;q.prop=q.truth?str(c[want]):str(other[want])}
      return q});
    sh.dirty=true;sh.hideBar(false);const cnt=E('span',{class:'fm-pill'});sh.right.replaceChildren(cnt);
    const t0=Date.now();let i=0;
    const nav=()=>{cnt.textContent=(i+1)+' / '+Q.length;sh.prog(Q.filter(q=>q.ans!=null).length/Q.length)};
    function ask(dir){nav();const q=Q[i];let el;
      const foot=E('div',{class:'fm-tfoot'},[E('button',{type:'button',class:'fm-link',disabled:i?null:'',onclick:()=>{if(i){i--;ask('back')}}},[icon('back',15),E('span',{text:'Önceki'})]),
        E('button',{type:'button',class:'fm-link',onclick:()=>adv()},E('span',{text:i===Q.length-1?'Testi bitir':'Atla'}))]);
      const lab=q.show==='q'?'Soru':'Cevap';
      if(q.t==='mc'){const ops=E('div',{class:'fm-ops'},q.opts.map((t,j)=>E('button',{type:'button',class:'fm-op'+(q.ans===t?' fm--sel':''),onclick:e=>{q.ans=t;[...ops.children].forEach(b=>b.classList.toggle('fm--sel',b===e.currentTarget));nav();setTimeout(adv,260)}},[E('kbd',{text:String(j+1)}),E('span',{text:t})])));
        el=E('div',{class:'fm-q'},[prompt(lab,q.c[q.show]),E('div',{class:'fm-qh',text:TT.mc}),ops,foot]);
        sh.keys=e=>{const n=+e.key;if(n>=1&&n<=q.opts.length){e.preventDefault();ops.children[n-1].click()}}}
      else if(q.t==='tf'){const b=(v,l,k)=>E('button',{type:'button',class:'fm-tfb '+(v?'t':'f')+(q.ans===v?' fm--sel':''),onclick:e=>{q.ans=v;e.currentTarget.parentNode.querySelectorAll('.fm-tfb').forEach(x=>x.classList.toggle('fm--sel',x===e.currentTarget));nav();setTimeout(adv,260)}},[icon(v?'ok':'no',20),E('span',{text:l}),E('kbd',{text:k})]);
        el=E('div',{class:'fm-q'},[E('div',{class:'fm-pa'},[E('span',{class:'fm-lab',text:lab}),E('div',{class:'fm-pr',style:'font-size:'+fsz(q.c[q.show],28).toFixed(1)+'px',text:str(q.c[q.show])}),
            E('div',{class:'fm-prop'},[E('span',{class:'fm-lab',text:q.want==='a'?'Cevap':'Soru'}),E('div',{style:'font-size:'+fsz(q.prop,21).toFixed(1)+'px',text:q.prop})])]),
          E('div',{class:'fm-qh',text:'Bu eşleşme doğru mu?'}),E('div',{class:'fm-tf'},[b(true,'Doğru','D'),b(false,'Yanlış','Y')]),foot]);
        sh.keys=e=>{const k=e.key.toLocaleLowerCase('tr');if(k==='d'||k==='1'){e.preventDefault();el.querySelector('.fm-tfb.t').click()}else if(k==='y'||k==='2'){e.preventDefault();el.querySelector('.fm-tfb.f').click()}}}
      else{const inp=E('input',{class:'fm-in',type:'text',autocomplete:'off',autocapitalize:'off',autocorrect:'off',spellcheck:'false',enterkeyhint:'next',placeholder:'Cevabını yaz','aria-label':'Cevabın',value:q.ans||''});
        const nx=E('button',{type:'button',class:'fm-btn',text:i===Q.length-1?'Bitir':'Sonraki',onclick:()=>{q.ans=inp.value.trim()||null;adv()}});
        inp.addEventListener('input',()=>{q.ans=inp.value.trim()||null;nav()});
        inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();nx.click()}});
        el=E('div',{class:'fm-q'},[prompt(lab,q.c[q.show]),E('div',{class:'fm-qh',text:TT.wr+' · '+(q.want==='a'?'cevabı':'soruyu')+' yaz'}),E('div',{class:'fm-wr'},[inp,E('div',{class:'fm-wra fm--one'},[nx])]),foot]);
        setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},calm()?0:380);sh.keys=null}
      sh.show(el,dir==='back'?'back':'')}
    function adv(){if(i<Q.length-1){i++;ask()}else finish()}
    function finish(){const blank=Q.filter(q=>q.ans==null).length;
      if(blank&&!sh.ov.querySelector('.fm-cf')){confirmBox(sh.ov,blank+' soru boş','Boş sorular yanlış sayılır. Yine de testi bitirmek istiyor musun?','Bitir',grade);return}
      grade()}
    function grade(){Q.forEach(q=>{if(q.ans==null){q.ok=false;return}
        if(q.t==='tf')q.ok=q.ans===q.truth;else if(q.t==='mc')q.ok=norm(q.ans)===norm(q.c[q.want]);else{const r=check(q.ans,q.c[q.want]);q.ok=r!=='no';q.near=r==='near'}});
      results(Q,Math.round((Date.now()-t0)/1000),pool)}
    ask()}

  function results(Q,sec,pool){sh.dirty=false;sh.prog(1);sh.right.replaceChildren();
    const calc=()=>{const ok=Q.filter(q=>q.ok).length;return{ok,p:Math.round(ok/Q.length*100)}};
    let {ok,p}=calc();
    /* kaydet: son testler + kart durumları (yanlışlar "Yanlışları çalış"a düşer) */
    const rec=Date.now(),save_=()=>{s.tr=[{ts:rec,n:Q.length,ok,t:sec},...(s.tr||[]).filter(x=>x.ts!==rec)].slice(0,10);Q.forEach(q=>{q.c.l=q.ok?'d':'y'});try{save()}catch(e){}};
    save_();
    const msg=p=>p===100?'Hepsi doğru. Bu konu sende.':p>=80?'Çok iyi. Birkaç kartı tekrar etmen yeter.':p>=60?'Güzel. Yanlışlarına bir göz at, sonra tekrar dene.':p>=40?'Fena değil. Öğren modu eksiklerini kapatmana yardım eder.':'Başlangıç için normal. Öğren moduyla adım adım ilerleyebilirsin.';
    const rg=ring(p,'doğru',true),h2=E('h2',{text:msg(p)}),sub=E('p',{class:'fm-sub'});
    const paintHead=()=>{sub.textContent=ok+' / '+Q.length+' doğru · '+(sec<60?sec+' sn':Math.floor(sec/60)+' dk '+(sec%60)+' sn')};paintHead();
    const filt=E('div',{class:'fm-segc fm--sm'});let fw=Q.some(q=>!q.ok)?'w':'a';
    const list=E('div',{class:'fm-rev-l'});
    const item=(q,j)=>{const your=q.ans==null?'Boş bıraktın':q.t==='tf'?(q.ans?'Doğru':'Yanlış'):q.ans;
      const corr=q.t==='tf'?(q.truth?'Doğru':'Yanlış'):str(q.c[q.want]);
      const it=E('div',{class:'fm-ri fm--'+(q.ok?'ok':'no')},[E('div',{class:'fm-rih'},[E('span',{class:'fm-rno'},String(j+1)),E('small',{text:TT[q.t]}),E('span',{class:'fm-ris'},icon(q.ok?'ok':'no',14))]),
        E('div',{class:'fm-riq',text:str(q.c[q.show])+(q.t==='tf'?' — '+q.prop:'')}),
        q.ok&&!q.near?E('div',{class:'fm-ria fm--ok'},[E('small',{text:'Cevabın'}),E('b',{text:your})]):null,
        !q.ok||q.near?E('div',{class:'fm-ria'+(q.near?' fm--ok':' fm--no')},[E('small',{text:q.near?'Cevabın (küçük yazım farkı)':'Cevabın'}),q.ans==null?E('i',{text:your}):E(q.near?'b':'s',{text:your})]):null,
        !q.ok||q.near?E('div',{class:'fm-ria fm--ok'},[E('small',{text:'Doğru cevap'}),E('b',{text:corr})]):null,
        !q.ok&&q.t==='wr'&&q.ans!=null?E('button',{type:'button',class:'fm-link fm--sm',text:'Doğru say',onclick:()=>{q.ok=true;({ok,p}=calc());save_();paintHead();h2.textContent=msg(p);rgCur.replaceWith(rg2());paint()}}):null]);
      return it};
    let rgCur=rg;const rg2=()=>{const r=ring(p,'doğru',true);rgCur=r;setTimeout(()=>r.start(),20);return r};
    const paint=()=>{const wn=Q.filter(q=>!q.ok).length;if(!wn)fw='a';
      filt.replaceChildren(...[['a','Tümü ('+Q.length+')'],['w','Yanlışlar ('+wn+')']].map(([k,l])=>E('button',{type:'button',class:fw===k?'fm--on':'',disabled:k==='w'&&!wn?'':null,onclick:()=>{fw=k;paint()}},l)));
      filt.style.setProperty('--x',fw==='a'?0:1);
      list.replaceChildren(...Q.map((q,j)=>[q,j]).filter(([q])=>fw==='a'||!q.ok).map(([q,j])=>item(q,j)));
      acts.replaceChildren(...(wn?[E('button',{type:'button',class:'fm-btn wide',text:'Yanlışlarla yeni test',onclick:()=>{only=Q.filter(q=>!q.ok).map(q=>q.c);setup()}})]:[]),
        E('div',{class:'fm-acts2'},[E('button',{type:'button',class:'fm-btn fm-soft',text:'Yeni test',onclick:()=>{only=null;setup()}}),E('button',{type:'button',class:'fm-btn fm-soft',text:'Bitir',onclick:()=>sh.close()})]))};
    const acts=E('div',{class:'fm-acts'});
    const el=E('div',{class:'fm-res'},[E('div',{class:'fm-resh'},[rg,h2,sub]),acts,E('div',{class:'fm-revh'},[E('b',{text:'Cevaplar'}),filt]),list]);
    paint();sh.show(el,'up');rg.start();sh.keys=null}
}

/* =====================================================================
   EŞLEŞTİR
   ===================================================================== */
function match(s){const all=cardsOf(s);if(all.length<2)return toast('Eşleştirmek için en az 2 kart gerekli');
  const sh=shell(s,'Eşleştir');sh.hideBar(true);
  const tmB=E('b',{text:'0,0'}),tm=E('span',{class:'fm-pill fm-time'},[icon('clock',14),tmB]);
  intro();
  function intro(){sh.right.replaceChildren();sh.dirty=false;const n=Math.min(6,all.length);
    const el=E('div',{class:'fm-intro'},[E('span',{class:'fm-introi fm--m'},icon('match',26)),E('b',{text:'Eşleştir'}),
      E('p',{text:'Her soruyu kendi cevabıyla eşle. Önce birine, sonra eşine dokun. Yanlış eşleşme süreye 1 saniye ekler.'}),
      E('div',{class:'fm-mini'},[mini(String(n),'çift'),mini(s.mb?fmtS(s.mb)+' sn':'—','en iyi süre')]),
      E('button',{type:'button',class:'fm-btn wide',text:'Başla',onclick:()=>play()})]);
    sh.show(el,'up');sh.keys=e=>{if(e.key==='Enter'){e.preventDefault();play()}}}
  function play(){sh.right.replaceChildren(tm);sh.dirty=true;
    const pairs=shuf(all).slice(0,6);
    const tiles=shuf(pairs.flatMap((c,i)=>[{p:i,t:str(c.q),k:'q'},{p:i,t:str(c.a),k:'a'}]));
    const grid=E('div',{class:'fm-mg n'+tiles.length});let sel=null,left=pairs.length,pen=0,lock=false;
    tiles.forEach((t,i)=>{const b=E('button',{type:'button',class:'fm-mt fm-t'+t.k,style:'--d:'+(i*28)+'ms'},E('span',{style:'font-size:'+(t.t.length<14?16:t.t.length<32?14:t.t.length<64?12.5:11.5)+'px',text:t.t}));b.t=t;b.onclick=()=>tap(b);grid.append(b)});
    const el=E('div',{class:'fm-match'},[grid]);sh.show(el,'up');
    /* uzun kelimeler kutuya sığana dek yazı küçülür */
    requestAnimationFrame(()=>grid.querySelectorAll('.fm-mt span').forEach(sp=>{let f=parseFloat(sp.style.fontSize),n=0;while(n++<8&&f>10&&(sp.scrollWidth>sp.clientWidth+1||sp.scrollHeight>sp.parentNode.clientHeight-14)){f-=.75;sp.style.fontSize=f+'px'}}));
    const t0=performance.now();let raf=0;const tick=()=>{if(!el.isConnected)return;tmB.textContent=fmtS(performance.now()-t0+pen*1000);raf=requestAnimationFrame(tick)};raf=requestAnimationFrame(tick);
    function tap(b){if(lock||b.classList.contains('fm--ok'))return;
      if(!sel){sel=b;b.classList.add('fm--sel');buzz(6);return}
      if(sel===b){b.classList.remove('fm--sel');sel=null;return}
      const a=sel;sel=null;
      if(a.t.p===b.t.p&&a.t.k!==b.t.k){[a,b].forEach(x=>{x.classList.remove('fm--sel');x.classList.add('fm--ok')});buzz(12);left--;
        setTimeout(()=>{[a,b].forEach(x=>x.classList.add('fm-gone'))},460);
        if(!left){cancelAnimationFrame(raf);const ms=performance.now()-t0+pen*1000;setTimeout(()=>end(ms),520)}}
      else{lock=true;a.classList.remove('fm--sel');[a,b].forEach(x=>x.classList.add('fm--no'));pen++;buzz([8,40,8]);
        const f=E('span',{class:'fm-pen',text:'+1 sn'});sh.right.append(f);setTimeout(()=>f.remove(),900);
        setTimeout(()=>{[a,b].forEach(x=>x.classList.remove('fm--no'));lock=false},420)}}
    sh.keys=null}
  function end(ms){sh.dirty=false;const best=s.mb||0,rec=!best||ms<best;if(rec){s.mb=Math.round(ms);try{save()}catch(e){}}
    sh.right.replaceChildren();
    const el=E('div',{class:'fm-done'},[E('div',{class:'fm-big'+(rec?' fm--rec':'')},[E('b',{text:fmtS(ms)}),E('small',{text:'saniye'})]),
      E('h2',{text:rec?(best?'Yeni rekor!':'İlk süren kaydedildi'):'Güzel tur'}),
      E('p',{text:rec?(best?'Önceki en iyi süren '+fmtS(best)+' sn idi.':'Şimdi bu süreyi geçmeye çalış.'):'En iyi süren '+fmtS(best)+' sn. '+fmtS(ms-best)+' sn yaklaştın.'}),
      E('div',{class:'fm-acts'},[E('button',{type:'button',class:'fm-btn wide',text:'Tekrar oyna',onclick:()=>play()}),E('button',{type:'button',class:'fm-btn fm-soft wide',text:'Bitir',onclick:()=>sh.close()})])]);
    sh.show(el,'up');sh.keys=e=>{if(e.key==='Enter'){e.preventDefault();play()}}}
}
/* set ekranında "Çalış"ın altındaki kip kısayolları */
window.fxModeRow=s=>E('div',{class:'fm-sv'},[['m2','learn','Öğren',()=>learn(s)],['m3','test','Test',()=>test(s)],['m4','match','Eşleştir',()=>match(s)]].map(([c,ic,t,fn])=>
  E('button',{type:'button',class:c,onclick:()=>cardsOf(s).length?fn():toast('Önce sete kart ekle')},[icon(ic,17),E('span',{text:t})])));
window.fxLearn=learn;window.fxTest=s=>test(s);window.fxMatch=match;
})();
