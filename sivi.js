/* Menü ve Çalışma / Sosyal sekmeleri aynı yayı kullanır. Simgeler gerçek
   düğmelerdir. Hareket eden tek yüzey, düğmelerin arkasındaki seçimdir. */
(()=>{
const DT=1/240,FR=1000/60;
const K=(t,z)=>{const w=2*Math.PI/t;return {k:w*w,c:2*z*w}};
const FOLLOW=K(.145,.92),LAND=K(.345,.78),RISE=K(.255,.69),DROP=K(.34,.8);
const rub=(d,m)=>d?Math.sign(d)*m*(1-1/(Math.abs(d)/(m*5)+1)):0;
const pose=(x,l=0)=>({x,v:0,l,w:0,p:0,u:0});
function step(s,x,l,p,q){
  const r=l>s.l?RISE:DROP;
  s.v+=(q.k*(x-s.x)-q.c*s.v)*DT;s.x+=s.v*DT;
  s.w+=(r.k*(l-s.l)-r.c*s.w)*DT;s.l+=s.w*DT;
  s.u+=(LAND.k*(p-s.p)-LAND.c*s.u)*DT;s.p+=s.u*DT
}
const still=(s,x,l,p)=>Math.abs(x-s.x)<.07&&Math.abs(s.v)<3&&Math.abs(l-s.l)<.003&&Math.abs(s.w)<.05&&Math.abs(p-s.p)<.05&&Math.abs(s.u)<2;
const px=v=>v.toFixed(2)+'px',no=v=>v.toFixed(4);

window.sivi=(cap,o)=>{
  const buttons=[...cap.querySelectorAll(o.items)];
  const glow=h('div',{class:'lq-glow'}),pill=h('div',{class:'lq-pill','aria-hidden':'true'},glow);
  cap.classList.add('lq-cap');cap.append(pill);
  const g={c:[],size:0,y:false,w:0,n:0};
  let s=pose(0),tx=0,tl=0,tp=0,cur=-1,at=-1,mode='',raf=0,last=0,run=null,ready=false;
  let id=null,hover=false,org=0,cro=0,x0=0,y0=0,m0=0,grip=0,moved=false,skip=0,touch=false;

  const slide=d=>g.y?'translate3d(0,'+px(d)+',0)':'translate3d('+px(d)+',0,0)';
  function shape(s){
    // Hareket doğrultusunda uzat, enine hafifçe daralt. Uzak atlayışlar da sınırlı kalır.
    const e=Math.min(.24,Math.abs(s.v)/(g.size*80)),z=1+g.grow*s.l;
    const along=no(z*(1+e)),cross=no(z*(1-e*.46));
    return {transform:slide(s.x-g.size/2)+' scale('+(g.y?cross+','+along:along+','+cross)+')'}
  }
  const parts=[
    {el:pill,css:shape},
    {el:glow,css:s=>({opacity:no(Math.max(0,Math.min(1,s.l)))})},
    {el:cap,css:s=>({transform:slide(s.p)+' scale('+no(1+g.hold*s.l)+')'})},
    ...(o.parts||[]).map(p=>({el:p.el,css:s=>p.css(s,g)}))];
  const paint=s=>{for(const p of parts)Object.assign(p.el.style,p.css(s))};

  // Yalnızca yerleşim değiştiğinde ölç. İki grubun arasındaki gerçek boşluk da hesaba girer.
  function setup(){
    const b=buttons[0];
    if(!b||!cap.offsetWidth){ready=false;return}
    const cs=getComputedStyle(cap),v=(k,d)=>parseFloat(cs.getPropertyValue(k))||d;
    g.y=cs.flexDirection==='column';g.grow=v('--lq-grow',.09);g.hold=v('--lq-hold',.02);
    g.w=cap.offsetWidth;g.n=cap.offsetHeight;
    const [along,len,across,width]=g.y?['offsetTop','offsetHeight','offsetLeft','offsetWidth']:['offsetLeft','offsetWidth','offsetTop','offsetHeight'];
    const gap=v('--lq-gap',0),off=v('--lq-off',0),co=b[across]+off,cross=b[width]-2*off;
    g.c=buttons.map(el=>el[along]+el[len]/2);g.size=b[len]-2*gap;
    halt();id=null;hover=false;
    Object.assign(pill.style,{left:px(g.y?co:0),top:px(g.y?0:co),width:px(g.y?cross:g.size),height:px(g.y?g.size:cross)});
    cur=o.cur();at=Math.max(0,cur);pill.hidden=cur<0;
    s=pose(g.c[at]);paint(s);ready=true;
    if(mode)over()
  }

  // İkinci bir hareket gelirse yay bulunduğu konumdan, aynı hızla devam eder.
  function halt(){
    if(raf){cancelAnimationFrame(raf);raf=0}
    if(!run)return;
    const {an,F}=run;run=null;
    const k=Math.min(F.length-1,Math.max(0,(an[0].currentTime||0)/FR)),i=Math.floor(k),j=Math.min(F.length-1,i+1);
    for(const q in s)s[q]=F[i][q]+(F[j][q]-F[i][q])*(k-i);
    paint(s);an.forEach(a=>a.cancel())
  }
  function begin(m){if(!mode&&o.start)o.start();mode=m}
  function over(){mode='';if(o.rest)o.rest(at)}
  function follow(){
    if(mode!=='izle'){halt();begin('izle')}
    if(!raf){last=performance.now();raf=requestAnimationFrame(frame)}
  }
  function frame(t){
    raf=0;if(mode!=='izle')return;
    if(RM){land(Math.max(0,cur));return}
    // 60/90/120 Hz ekranlarda aynı tepki. Yavaş bir kareden sonra biriken süreyi sınırla.
    const n=Math.min(12,Math.max(0,Math.floor((t-last)/(DT*1000))));
    last=n===12?t:last+n*DT*1000;
    for(let i=0;i<n;i++)step(s,tx,tl,tp,FOLLOW);
    const done=still(s,tx,tl,tp);
    if(done)s={...pose(tx,tl),p:tp};
    paint(s);if(!done)raf=requestAnimationFrame(frame)
  }
  // Sayfa değişirken ana iş parçacığı meşgul olsa da tarayıcı hareketi sürdürebilir.
  function land(i,rest=0){
    if(!ready){setup();if(!ready)return}
    const x=g.c[i];if(x===undefined)return;
    halt();at=i;begin('otur');
    const L=RM?0:rest;
    if(RM||still(s,x,L,0)){s=pose(x,L);paint(s);over();return}
    const F=[],far=Math.abs(x-s.x);let up=far>g.size*.5;
    for(let n=0;n<65;n++){
      F.push({...s});if(n>2&&still(s,x,L,0))break;
      for(let q=0;q<4;q++){if(up&&Math.abs(x-s.x)<far*.45)up=false;step(s,x,up?1:L,0,LAND)}
    }
    s=pose(x,L);F.push({...s});paint(s);
    const options={duration:(F.length-1)*FR,easing:'linear'};
    const me=run={F,an:parts.map(p=>studoraMotion.play(p.el,F.map(p.css),options))};
    me.an[0].finished.then(()=>{if(run===me){run=null;over()}},()=>{})
  }
  function origin(){
    const r=cap.getBoundingClientRect();
    org=(g.y?r.top+(r.height-g.n)/2+cap.clientTop:r.left+(r.width-g.w)/2+cap.clientLeft)-s.p;
    cro=g.y?r.left+r.width/2:r.top+r.height/2
  }
  const main=e=>(g.y?e.clientY:e.clientX)-org;
  const nearest=x=>g.c.reduce((b,c,i)=>Math.abs(c-x)<Math.abs(g.c[b]-x)?i:b,0);
  function aim(x,m){
    const a=g.c[0],b=g.c[g.c.length-1],q=Math.max(a,Math.min(b,x)),i=nearest(q),c=g.c[i];
    const pitch=Math.abs((g.c[i+(q>c?1:-1)]??c)-c)||g.size,d=(q-c)/pitch;
    tx=q+(c+2*d*Math.abs(d)*pitch-q)*m+rub(x-q,g.size*.22);tp=rub(x-q,7)
  }
  cap.addEventListener('pointerdown',e=>{
    if(e.button!==0||id!==null||!ready||!e.isPrimary)return;
    // Gruplar arasındaki boşluktan geçilebilir, boşluğa basmak sayfayı değiştirmez.
    if(g.y&&e.target===cap)return;
    id=e.pointerId;touch=e.pointerType!=='mouse';moved=false;x0=e.clientX;y0=e.clientY;
    halt();origin();m0=main(e);
    try{cap.setPointerCapture(id)}catch(_){}
    const mine=nearest(m0)===cur;
    grip=mine&&!hover&&Math.abs(m0-s.x)<g.size/2?m0-s.x:0;
    if(o.hold&&!mine){tx=s.x;tp=0;tl=.35}else{aim(m0-grip,hover?.85:.28);tl=1}
    if(!RM)follow()
  });
  cap.addEventListener('pointermove',e=>{
    if(id===null){
      if(!o.hover||e.pointerType!=='mouse'||!ready||RM||e.buttons)return;
      if(!hover){hover=true;origin()}
      aim(main(e),.88);tl=.65;follow();return
    }
    if(e.pointerId!==id)return;
    if(!moved&&Math.hypot(e.clientX-x0,e.clientY-y0)>6)moved=true;
    if(RM||(!moved&&o.hold))return;
    aim(main(e)-grip,o.hold?0:.22);tl=1;follow()
  });
  function up(e,cancel){
    if(e.pointerId!==id)return;
    id=null;skip=performance.now()+400;
    const out=Math.abs((g.y?e.clientX:e.clientY)-cro)>(g.y?g.w:g.n)*.5+60;
    const i=cancel||out?-1:nearest(moved?main(e)-grip:m0);
    if(i<0||(moved&&i===cur)){land(Math.max(0,cur));return}
    if(o.pick){o.pick(i);land(i);return}
    land(i);
    const go=()=>buttons[i].click();
    if(RM)go();else requestAnimationFrame(()=>setTimeout(go,0))
  }
  cap.addEventListener('pointerup',e=>up(e,false));
  for(const event of ['pointercancel','lostpointercapture'])cap.addEventListener(event,e=>up(e,true));
  if(o.hover)cap.addEventListener('pointerleave',e=>{
    if(!hover||e.pointerType!=='mouse')return;
    hover=false;if(id===null&&mode==='izle')land(Math.max(0,cur))
  });
  // Yalnızca yukarıda işlenen fiziksel tıklamayı yut. Klavye ve ekran okuyucu geçer.
  cap.addEventListener('click',e=>{
    if(!e.isTrusted||!e.detail||performance.now()>skip)return;
    e.stopImmediatePropagation();e.preventDefault()
  },true);
  cap.addEventListener('contextmenu',e=>{if(touch)e.preventDefault()});
  cap.addEventListener('dragstart',e=>e.preventDefault());

  function sync(){
    const i=o.cur();if(i===cur)return;
    cur=i;pill.hidden=i<0;
    if(i>=0&&id===null&&(at!==i||mode==='izle'))land(i)
  }
  const state=new MutationObserver(sync);
  for(const b of buttons)state.observe(b,{attributes:true,attributeFilter:['class','aria-selected']});
  new ResizeObserver(setup).observe(cap);
  setup();
  return {g,land,sync,setup,get at(){return at},get busy(){return mode!==''},
    grab(){halt();return s.x},
    drag(x,v){
      if(!ready||RM)return;
      if(mode!=='izle'){halt();begin('izle')}
      if(raf){cancelAnimationFrame(raf);raf=0}
      const a=g.c[0],b=g.c[g.c.length-1],q=Math.max(a,Math.min(b,x));
      s.x=q+rub(x-q,g.size*.24);s.v=v||0;s.l+=(.5-s.l)*.18;paint(s)
    },
    drop(i,v){s.v=v||0;land(i)}}
};
})();
