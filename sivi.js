/* Studora: sıvı geçiş. Menüde ve sekmelerde aynı hareket kullanılır.
   Hap parmağı (bilgisayarda fareyi) izler, basınca büyür, bırakınca en yakın düğmeye yaylanarak oturur.
   İçinde düğmelerin parlak bir kopyası durur: hap nereden geçerse orası aydınlanır ve hafifçe büyür, mercek gibi.

   Akıcılığın kuralları:
   - Yalnızca transform ve opacity değişir. Hareket sürerken yerleşim okunmaz, ölçüler önceden alınır.
   - Bırakınca oynayan yay önceden hesaplanıp tarayıcının kendi animasyonuna verilir. O animasyon ekran kartında yürür,
     bu yüzden yeni sayfa çizilirken bile takılmaz. Yarıda dokunulursa o anki konum ve hızdan devam eder.
   - Hareket bitince hiçbir şey çalışmaz: boşta işlemci ve pil harcanmaz. */
(()=>{
const DT=1/240,FR=1000/60;
/* yay: tepki süresi (sn) ve sönüm */
const K=(t,z)=>{const w=2*Math.PI/t;return {k:w*w,c:2*z*w}};
const FOLLOW=K(.15,.9),LAND=K(.4,.74),RISE=K(.28,.62),DROP=K(.4,.82);
/* sınırın dışına çekince giderek sertleşen lastik */
const rub=(d,m)=>d?Math.sign(d)*m*(1-1/(Math.abs(d)/(m*6)+1)):0;
function step(s,x,l,p,q){const r=l>s.l?RISE:DROP;
  s.v+=(q.k*(x-s.x)-q.c*s.v)*DT;s.x+=s.v*DT;
  s.w+=(r.k*(l-s.l)-r.c*s.w)*DT;s.l+=s.w*DT;
  s.u+=(LAND.k*(p-s.p)-LAND.c*s.u)*DT;s.p+=s.u*DT}
const still=(s,x,l,p)=>Math.abs(x-s.x)<.08&&Math.abs(s.v)<4&&Math.abs(l-s.l)<.004&&Math.abs(s.w)<.05&&Math.abs(p-s.p)<.05;
const px=v=>v.toFixed(2)+'px',no=v=>v.toFixed(4);

/* cap: kapsül. o.items: düğme seçicisi, o.cur(): seçili sıra, o.pick(i): seçilince,
   o.hover: fareyi izle, o.tip: yanında ad balonu, o.parts: hapla birlikte yürüyen başka parçalar [{el,css(s,g)}] */
window.sivi=(cap,o)=>{
  const items=()=>[...cap.querySelectorAll(o.items)];
  const glow=h('div',{class:'lq-glow'}),lens=h('div',{class:'lq-in'}),pill=h('div',{class:'lq-pill','aria-hidden':'true'},[glow,lens]);
  cap.classList.add('lq-cap');cap.append(pill);
  const tip=o.tip?h('span',{class:'lq-tip','aria-hidden':'true'},h('b')):null;if(tip)cap.append(tip);
  const g={c:[],size:0,y:false,w:0,n:0};           /* düğme merkezleri, hap boyu, dikey mi, kapsül boyu */
  let s={x:0,v:0,l:0,w:0,p:0,u:0},tx=0,tl=0,tp=0;   /* konum, hız, kalkma, kapsülün çekilmesi ve hedefleri */
  let cur=-1,at=-1,mode='',raf=0,last=0,run=null,ready=false;

  /* ---------- çizim ---------- */
  const shape=(a,b)=>g.y?'scale('+no(b)+','+no(a)+')':'scale('+no(a)+','+no(b)+')';
  const slide=d=>g.y?'translate3d(0,'+px(d)+',0)':'translate3d('+px(d)+',0,0)';
  const parts=[
    {el:pill,css:s=>{const e=Math.min(.2,Math.abs(s.v)/9000),z=1+g.grow*s.l;return {transform:slide(s.x-g.size/2)+' '+shape(z*(1+e),z*(1-e*.6))}}},
    {el:lens,css:s=>({transform:slide(g.size/2-s.x)})},
    {el:glow,css:s=>({opacity:no(Math.max(0,Math.min(1,s.l)))})},
    {el:cap,css:s=>({transform:slide(s.p)+' scale('+no(1+g.hold*s.l)+')'})},
    ...(tip?[{el:tip,css:s=>({transform:slide(s.x)})}]:[]),
    ...(o.parts||[]).map(p=>({el:p.el,css:s=>p.css(s,g)}))];
  function paint(s){for(const p of parts){const c=p.css(s);for(const k in c)p.el.style[k]=c[k]}}

  /* ---------- ölçü ve kopya (hareket dışında) ---------- */
  const box=(e,x,y,w,h)=>{const t=e.style;t.left=x+'px';t.top=y+'px';t.width=w+'px';t.height=h+'px'};
  function measure(){
    const L=items();if(!L.length||!cap.offsetWidth)return false;
    const cs=getComputedStyle(cap),v=(k,d)=>{const n=parseFloat(cs.getPropertyValue(k));return isNaN(n)?d:n};
    g.y=cs.flexDirection==='column';g.grow=v('--lq-grow',.11);g.hold=v('--lq-hold',.03);
    const A=g.y?['offsetTop','offsetHeight','offsetLeft','offsetWidth']:['offsetLeft','offsetWidth','offsetTop','offsetHeight'],gap=v('--lq-gap',0),off=v('--lq-off',0);
    g.c=L.map(e=>e[A[0]]+e[A[1]]/2);g.size=L[0][A[1]]-2*gap;g.w=cap.offsetWidth;g.n=cap.offsetHeight;
    const cross=L[0][A[3]]-2*off,co=L[0][A[2]]+off;
    box(pill,g.y?co:0,g.y?0:co,g.y?cross:g.size,g.y?g.size:cross);
    box(lens,g.y?-co:0,g.y?0:-co,cap.clientWidth,cap.clientHeight);
    [...lens.children].forEach((e,i)=>{const b=L[i];if(b)box(e,b.offsetLeft,b.offsetTop,b.offsetWidth,b.offsetHeight)});
    return true}
  function copy(){
    lens.replaceChildren(...items().map((b,i)=>{const d=h('div',{class:'lq-i'+(i===cur?' on':'')});if(b.dataset.g)d.dataset.k=b.dataset.g;
      d.append(...[...b.childNodes].map(n=>n.cloneNode(true)));d.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));return d}))}
  const jump=i=>{halt();s={x:g.c[i]||0,v:0,l:0,w:0,p:0,u:0};at=i;mode='';paint(s)};
  function setup(){if(!measure()){ready=false;return}
    copy();measure();cur=o.cur();pill.classList.toggle('lq-off',cur<0);mark();
    if(!ready||mode!=='izle')jump(Math.max(0,cur));ready=true}
  const mark=()=>[...lens.children].forEach((e,i)=>e.classList.toggle('on',i===cur));

  /* ---------- hareket ---------- */
  function halt(){                                   /* çalışan yayı durdur, o anki konumu ve hızı al */
    if(raf){cancelAnimationFrame(raf);raf=0}
    if(!run)return;
    const k=Math.max(0,(run.an[0].currentTime||0)/FR),F=run.F,i=Math.min(F.length-1,Math.floor(k)),j=Math.min(F.length-1,i+1),f=k-Math.floor(k),n={};
    for(const q in F[i])n[q]=F[i][q]+(F[j][q]-F[i][q])*f;
    const old=run.an;run=null;s=n;paint(s);old.forEach(a=>a.cancel())}
  function wake(){if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}}
  function frame(t){raf=0;if(mode!=='izle')return;
    let n=Math.max(1,Math.min(12,Math.round((t-last)/1000/DT)));last=t;
    while(n--)step(s,tx,tl,tp,FOLLOW);
    paint(s);near();if(!still(s,tx,tl,tp))raf=requestAnimationFrame(frame)}
  /* düğmeye otur: yayı baştan sona hesapla, tarayıcıya ver */
  function land(i,rest){
    if(!ready&&!(setup(),ready)){at=i;return}
    halt();at=i;begin('otur');const L=rest||0,x=g.c[i];
    if(RM){s={x,v:0,l:L,w:0,p:0,u:0};paint(s);over();return}
    const F=[],far=Math.abs(x-s.x);let up=far>g.size*.5;            /* uzak düğmeye giderken havada kalır, yaklaşınca iner */
    for(let n=0;n<110;n++){F.push({...s});if(n>2&&still(s,x,L,0))break;
      for(let q=0;q<4;q++){if(up&&Math.abs(x-s.x)<far*.45)up=false;step(s,x,up?1:L,0,LAND)}}
    s={x,v:0,l:L,w:0,p:0,u:0};F.push({...s});paint(s);
    const me=run={F,an:parts.map(p=>p.el.animate(F.map(p.css),{duration:(F.length-1)*FR,easing:'linear'}))};
    me.an[0].finished.then(()=>{if(run===me){run=null;over()}},()=>{})}
  function over(){if(mode==='otur')mode='';if(o.rest)o.rest(at)}
  let seen=-1;
  function near(){let b=0;g.c.forEach((c,i)=>{if(Math.abs(c-s.x)<Math.abs(g.c[b]-s.x))b=i});
    if(b!==seen){seen=b;if(tip)tip.firstChild.textContent=(items()[b].textContent||'').replace(/[\d+]+$/,'').trim();return true}}

  /* ---------- parmak ve fare ---------- */
  let id=null,over_=false,org=0,cro=0,x0=0,y0=0,m0=0,grip=0,moved=false,skip=0,own=false,touch=false;
  function origin(){const r=cap.getBoundingClientRect();        /* büyümüş hali değil, durduğu yer */
    org=g.y?r.top+r.height/2-g.n/2+cap.clientTop:r.left+r.width/2-g.w/2+cap.clientLeft;cro=g.y?r.left+r.width/2:r.top+r.height/2}
  const main=e=>(g.y?e.clientY:e.clientX)-org;
  const nearest=x=>g.c.reduce((b,c,i)=>Math.abs(c-x)<Math.abs(g.c[b]-x)?i:b,0);
  /* çekim: düğmelerin üstünde oyalanır, aradan hızla geçer (m: ne kadar) */
  function aim(x,m){const a=g.c[0],b=g.c[g.c.length-1],q=Math.max(a,Math.min(b,x)),c=g.c[nearest(q)],P=g.c.length>1?(b-a)/(g.c.length-1):1,d=(q-c)/P;
    tx=q+(c+2*d*Math.abs(d)*P-q)*m+rub(x-q,g.size*.24);tp=rub(x-q,8)}
  function begin(m){if(!mode&&o.start)o.start();mode=m}
  function follow(){if(mode!=='izle'){halt();begin('izle')}wake()}
  cap.addEventListener('pointerdown',e=>{
    if(e.button>0||id!==null||!ready)return;
    id=e.pointerId;touch=e.pointerType!=='mouse';moved=false;x0=e.clientX;y0=e.clientY;
    if(!over_)origin();try{cap.setPointerCapture(id)}catch(x){}
    m0=main(e);if(run)halt();
    const mine=nearest(m0)===cur;grip=mine&&!over_?m0-s.x:0;   /* seçili düğmeden tutulursa hap parmağın altına sıçramaz */
    if(o.hold&&!mine){tx=s.x;tp=0;tl=.35}else{aim(m0-grip,over_?.9:.3);tl=1}
    if(!RM)follow()});
  cap.addEventListener('pointermove',e=>{
    if(id===null){if(o.hover&&e.pointerType==='mouse'&&ready&&!RM){
        if(!over_){over_=true;origin();if(tip)tip.classList.add('on')}
        if(mode==='otur'&&run&&run.F.length&&performance.now()<skip)return;   /* tıklamanın yayı bitsin */
        aim(main(e),.9);tl=.62;follow()}return}
    if(e.pointerId!==id)return;
    if(!moved&&Math.hypot(e.clientX-x0,e.clientY-y0)>7)moved=true;
    if(RM||(!moved&&o.hold))return;
    aim(main(e)-grip,o.hold?0:.3);tl=1;const c=seen;follow();
    if(touch&&moved&&seen!==c&&c>=0)try{navigator.vibrate&&navigator.vibrate(4)}catch(x){}});
  function up(e,cancel){
    if(e.pointerId!==id)return;id=null;skip=performance.now()+380;
    const out=Math.abs((g.y?e.clientX:e.clientY)-cro)>(g.y?g.w:g.n)*.5+64,i=cancel||out?-1:nearest(moved?main(e)-grip:m0);
    const rest=over_&&!cancel?.62:0;
    if(i<0||(moved&&i===cur)){land(Math.max(0,cur),rest);return}
    if(o.pick){o.pick(i);land(i,rest);return}
    land(i,rest);const go=()=>{const b=items()[i];if(b){own=true;b.click();own=false}};
    /* önce hareket ekrana gelsin, ağır iş (yeni sayfa) bir kare sonra başlasın */
    if(RM)go();else requestAnimationFrame(()=>setTimeout(go,0))}
  cap.addEventListener('pointerup',e=>up(e));
  cap.addEventListener('pointercancel',e=>up(e,true));
  if(o.hover)cap.addEventListener('pointerleave',e=>{if(!over_||e.pointerType!=='mouse')return;over_=false;if(tip)tip.classList.remove('on');if(id===null)land(Math.max(0,cur))});
  /* parmakla ya da fareyle yapılan seçim yukarıda işlendi; tarayıcının kendi tıklaması ikinci kez çalışmasın. Klavye ve ekran okuyucu tıklaması geçer. */
  cap.addEventListener('click',e=>{if(own||!e.isTrusted||performance.now()>skip)return;e.stopImmediatePropagation();e.preventDefault()},true);
  cap.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});
  cap.addEventListener('dragstart',e=>e.preventDefault());

  /* ---------- değişiklikleri izle ---------- */
  function sync(){const i=o.cur();if(i===cur)return;cur=i;mark();pill.classList.toggle('lq-off',i<0);
    if(i>=0&&at!==i&&mode!=='izle'){if(cap.offsetWidth&&ready)land(i);else at=i}}
  new MutationObserver(sync).observe(cap,{subtree:true,attributes:true,attributeFilter:['class','aria-selected']});
  let due=0;const redo=()=>{if(!due)due=setTimeout(()=>{due=0;if(mode)return redo();if(measure()){copy();measure();if(at>=0)jump(at)}},60)};
  const eye=new MutationObserver(redo),opt={subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['hidden','src']};
  const look=()=>{eye.disconnect();items().forEach(b=>eye.observe(b,opt))};look();
  new MutationObserver(r=>{if(r.some(x=>[...x.addedNodes,...x.removedNodes].some(n=>n!==pill))){look();setup()}}).observe(cap,{childList:true});
  let size='';new ResizeObserver(()=>{const k=cap.offsetWidth+'x'+cap.offsetHeight;if(k===size)return;size=k;setup()}).observe(cap);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{if(ready&&mode==='')setup()});
  setup();

  /* dışarıdan sürme: sayfa içeriği parmakla kaydırılırken hap da onunla aynı anda yürür */
  return {g,land,sync,setup,get at(){return at},get busy(){return mode!==''},
    grab(){halt();return s.x},
    drag(x,v){if(mode!=='izle'){halt();begin('izle')}if(raf){cancelAnimationFrame(raf);raf=0}
      const a=g.c[0],b=g.c[g.c.length-1],q=Math.max(a,Math.min(b,x));s.x=q+rub(x-q,g.size*.24);s.v=v||0;s.l+=(.5-s.l)*.18;paint(s)},
    drop(i,v){s.v=v||0;land(i)}}};
})();
