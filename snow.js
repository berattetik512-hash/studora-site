/* Studora: ana ekrandaki manzara için kar. Üç derinlik katmanı (uzak soluk/yavaş, yakın iri/hızlı),
   hafif rüzgâr, yan salınım ve yakın katmanda yavaş dönen altı kollu kar kristalleri.
   Kart görünmezken, sekme arka plandayken ya da "hareketi azalt" açıkken durur. */
(()=>{
const cv=document.getElementById('cd-snow');
if(!cv||!cv.getContext)return;
const ctx=cv.getContext('2d');
const still=matchMedia('(prefers-reduced-motion: reduce)');
let dt_=0,W=0,H=0,dpr=1,flakes=[],raf=0,last=0,visible=true,covered=false,t0=0;

/* Titremeyi önlemek için tanecikler çizim boyutunda (cihaz pikseli) önceden üretilir; büyük bir resmi
   her karede küçültüp kesirli konuma çizmek parıltı/titreme yapar. */
const cache=new Map();
function spr(d,crystal){
  const px=Math.max(4,Math.round(d*dpr)),key=(crystal?'c':'s')+px;let c=cache.get(key);if(c)return c;
  c=document.createElement('canvas');c.width=c.height=px;const g=c.getContext('2d'),m=px/2;
  if(crystal){g.translate(m,m);g.strokeStyle='#fff';g.lineCap='round';g.lineWidth=Math.max(1,px/22);const L=m*.9;
    for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3);g.beginPath();g.moveTo(0,0);g.lineTo(0,-L);g.moveTo(0,-L*.62);g.lineTo(-L*.26,-L*.9);g.moveTo(0,-L*.62);g.lineTo(L*.26,-L*.9);g.moveTo(0,-L*.33);g.lineTo(-L*.18,-L*.52);g.moveTo(0,-L*.33);g.lineTo(L*.18,-L*.52);g.stroke();g.restore()}}
  else{const r=g.createRadialGradient(m,m,0,m,m,m);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.4,'rgba(255,255,255,.82)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,px,px)}
  cache.set(key,c);return c}

function make(layer,crystal){
  const z=[.35,.62,1][layer],R=Math.random;
  return {x:R()*W,y:R()*H,
    r:crystal?5.5+R()*2.5:[1.2,2,3.4][layer]*(.8+R()*.4),
    a:crystal?.78:[.45,.68,.88][layer]*(.8+R()*.4),
    v:[10,18,30][layer]*(.8+R()*.4),
    sw:[5,9,14][layer]*(.6+R()*.8),sf:.25+R()*.45,ph:R()*6.283,z,c:crystal,
    rot:R()*6.283,rv:(R()-.5)*.7};
}
function resize(){
  const b=cv.getBoundingClientRect();if(!b.width||!b.height)return;
  dpr=Math.min(2,window.devicePixelRatio||1);
  const nd=Math.min(2,window.devicePixelRatio||1);
  if(flakes.length&&Math.abs(b.width-W)<1.5&&Math.abs(b.height-H)<1.5&&nd===dpr)return;   /* aynı boyut: tanecikleri yerinde bırak */
  if(flakes.length&&nd===dpr){const sx=b.width/W,sy=b.height/H;flakes.forEach(f=>{f.x*=sx;f.y*=sy})}
  dpr=nd;W=b.width;H=b.height;cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cache.clear();
  if(flakes.length&&flakes._k===1){draw(0);return}
  const n=Math.max(14,Math.min(32,Math.round(W*H/5200)));
  flakes=[];flakes._k=1;for(let i=0;i<n;i++)flakes.push(make(i%7<3?0:i%7<6?1:2,false));
  for(let i=0;i<1;i++)flakes.push(make(2,true));
  draw(0);
}
function draw(dt){
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,W,H);
  const t=(performance.now()-t0)/1000,wind=Math.sin(t*.13)*3.5+5;
  for(const f of flakes){
    f.y+=f.v*dt;f.x+=(wind*f.z)*dt;f.rot+=f.rv*dt;
    if(f.y-f.r>H){f.y=-f.r*2;f.x=Math.random()*W}
    if(f.x-f.r>W)f.x=-f.r;else if(f.x+f.r<0)f.x=W+f.r;
    const x=f.x+Math.sin(t*f.sf+f.ph)*f.sw,e=Math.min(1,Math.max(0,Math.min(f.y,H-f.y)/18));
    ctx.globalAlpha=f.a*e;
    if(f.c){const sp=spr(f.r*2,true),d=sp.width/dpr;ctx.save();ctx.translate(x,f.y);ctx.rotate(f.rot);ctx.drawImage(sp,-d/2,-d/2,d,d);ctx.restore()}
    else{const sp=spr(f.r*2.4,false),d=sp.width/dpr;ctx.drawImage(sp,x-d/2,f.y-d/2,d,d)}
  }
  ctx.globalAlpha=1;
}
function frame(ts){
  raf=0;if(!visible||covered||document.hidden||still.matches)return;
  const raw=last?Math.min(.05,(ts-last)/1000):0;last=ts;dt_=dt_?dt_*.8+raw*.2:raw;draw(dt_);raf=requestAnimationFrame(frame);
}
function start(){if(raf||!visible||covered||document.hidden||still.matches)return;last=0;dt_=0;raf=requestAnimationFrame(frame)}
function stop(){if(raf)cancelAnimationFrame(raf);raf=0}

t0=performance.now();
resize();
if(window.ResizeObserver)new ResizeObserver(()=>{resize();start()}).observe(cv.parentNode);else addEventListener('resize',resize);
if(window.IntersectionObserver)new IntersectionObserver(e=>{visible=e[0].isIntersecting;visible?start():stop()}).observe(cv);
document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
/* kaydırınca araçlar manzaranın üstünü örter: görünmeyen kar çizilmez (anasayfa.js haber verir) */
window.snowCover=c=>{covered=c;c?stop():start()};
still.addEventListener&&still.addEventListener('change',()=>{still.matches?(stop(),draw(0)):start()});
addEventListener('hashchange',()=>{const h=location.hash;if(h&&h!=='#home'&&h!=='#')return;setTimeout(()=>{resize();start()},60)});   /* kar yalnızca ana sayfadaki kartta: başka sayfaya geçerken ölçüm yapılmaz */
start();
})();
