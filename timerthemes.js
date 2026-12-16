/* Studora • sayaç sahneleri. Konumlar arka planın 1672 × 941 çizim alanında. */
(()=>{
const THEMES=[['k','Klasik'],['w','Kar'],['g','Gece'],['s','Sakura'],['l','Kütüphane'],['a','Kuzey Işıkları']];
const still=matchMedia('(prefers-reduced-motion: reduce)');
const TAU=Math.PI*2, sin=Math.sin, pulse=t=>.5+.5*sin(t);
const noise=i=>Math.abs(sin(i*132.74+72.91)*9375.38)%1;
const base={k:'#180b29',g:'#101433',w:'#102c52',l:'#28150e',s:'#503352',a:'#032337'};

// Kart, odak ekranı ve pencere içinde bağımsız çalışır. Sadece görünen sahneyi çiz.
class StudyScape extends HTMLElement{
 connectedCallback(){
  this.kind=this.dataset.kind;
  const doc=this.ownerDocument,win=doc.defaultView;
  this.style.background=base[this.kind];
  this.art=doc.createElement('div');
  this.art.style.cssText='background:url("themes/focus/'+this.kind+'.webp") center/100% 100% no-repeat;bottom:0';
  this.canvas=doc.createElement('canvas');
  this.canvas.style.cssText='inset:0;width:100%;height:100%';
  this.sky=doc.createElement('div');
  this.sky.style.cssText='inset:0;mask-image:linear-gradient(#000 11%,transparent 35%)';
  this.replaceChildren(this.sky,this.art,this.canvas);
  this.ctx=this.canvas.getContext('2d');
  this.visible=false;
  this.sync=()=>{
   win.cancelAnimationFrame(this.frame);
   if(!this.ctx)return;
   if(still.matches){this.ctx.resetTransform();this.ctx.clearRect(0,0,this.canvas.width,this.canvas.height);return}
   if(this.visible&&!doc.hidden&&this.isConnected&&!(doc.documentElement.classList.contains('fz-open')&&!this.closest('.fz-scene')))
    this.frame=win.requestAnimationFrame(loop)
  };
  let last=-100;
  const loop=now=>{
   if(now-last>=40){last=now;this.draw(now/1000)}
   this.frame=win.requestAnimationFrame(loop)
  };
  this.stop=()=>win.cancelAnimationFrame(this.frame);
  this.resize=new win.ResizeObserver(()=>this.layout());
  this.resize.observe(this);
  this.view=new win.IntersectionObserver(entries=>{this.visible=entries[entries.length-1].isIntersecting;this.sync()});
  this.view.observe(this);
  this.focusObserver=new win.MutationObserver(this.sync);
  this.focusObserver.observe(doc.documentElement,{attributes:true,attributeFilter:['class']});
  doc.addEventListener('visibilitychange',this.sync);
  this.doc=doc;
  still.addEventListener('change',this.sync);
  this.layout()
 }
 disconnectedCallback(){
  this.stop();this.resize.disconnect();this.view.disconnect();this.focusObserver.disconnect();
  this.doc.removeEventListener('visibilitychange',this.sync);still.removeEventListener('change',this.sync)
 }
 layout(){
  const w=this.clientWidth,h=this.clientHeight,k=this.kind;
  if(!w||!h)return;
  // Dikeyde manzarayı aşağıda tut, gökyüzünü yukarı doğru uzat.
  const narrow=w/h<1.36,extra={s:.12,l:.17,k:0,g:.51,w:.52,a:.4};
  const width=narrow?w*(1+extra[k]):w;
  const height=k==='k'?h:Math.min(h,width*.79);
  const left=(w-width)*({g:.29,w:.59,l:.55,s:.5}[k]??.5);
  const fade=height<h-1;
  Object.assign(this.art.style,{width:width+'px',height:height+'px',left:left+'px',
   maskImage:fade?(['g','w'].includes(k)?'linear-gradient(transparent 18%,#000 44%)':'linear-gradient(transparent,#000 32%)'):''});
  this.sky.style.background=fade&&['w','g'].includes(k)?
   'url("themes/focus/'+k+'.webp") center top/100% 55% no-repeat':'none';
  const scale=Math.min(1.5,1280/w,960/h);
  this.canvas.width=Math.round(w*scale);this.canvas.height=Math.round(h*scale);
  this.box={w,h,width,height,left,scale,fade}
 }
 draw(t){
  if(!this.box)return;
  const c=this.ctx,{w,h,width,height,left,scale,fade}=this.box,k=this.kind;
  c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,w,h);
  const dot=(x,y,r,color,alpha)=>{
   c.globalAlpha=alpha;c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()
  };
  const glow=(x,y,r,color,alpha)=>{
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,color);g.addColorStop(1,color+'00');
   c.globalAlpha=alpha;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  };
  if(k==='w'||k==='g'||k==='a'){
   for(let i=0;i<35;i++){
    const x=noise(i)*w,y=noise(i+65)*h*.46;
    dot(x,y,.4+noise(i+11)*.75,'#effaff',.12+.57*pulse(t*(.5+noise(i))+i*5))
   }
  }
  if(k==='w'||k==='s'){
   const snow=k==='w';
   for(let i=0;i<(snow?65:15);i++){
    const u=(noise(i)+t/(12+18*noise(i+5)))%1;
    const x=(noise(i+76)+(snow?.034:.15)*u+.032*sin(t*.62+i*7))*w,y=u*h;
    const a=Math.min(1,u*10,(1-u)*9)*(Math.abs(x-w/2)<w*.18?.24:.72);
    const r=(.6+noise(i+27)*1.6)*Math.min(1.2,.65+w/2900);
    if(snow){
     if(i%6===0)glow(x,y,r*3,'#eaffff',a*.45);
     dot(x,y,r,'#f2faff',a*.8)
    }else{
     c.save();c.translate(x,y);c.rotate(t*.72+i);c.scale(.3+Math.abs(sin(i+t)),1);
     c.globalAlpha=a;c.fillStyle=i%2?'#ffc4d9':'#ff9dbb';c.beginPath();
     c.moveTo(-3*r,0);c.bezierCurveTo(0,-2*r,2*r,-r,3*r,0);c.quadraticCurveTo(0,3*r,-3*r,0);c.fill();c.restore()
    }
   }
  }
  if(k==='w'){
   glow(w*(.22+.11*sin(t*.12)),h*.084,w*.14,'#58ffce',.08+.08*pulse(t*.39))
  }
  c.save();c.translate(left,h-height);c.scale(width/1672,height/941);
  const smoke=(x,y)=>{
   for(let i=0;i<14;i++){
    const u=(t/8+i/14)%1;
    glow(x+u*(sin(t*.7-u*7)*11-18),y-u*72,5+u*16,'#fff2e6',.11*(1-u))
   }
  };
  if(k==='g'||k==='w'){
   const winter=k==='w';
   smoke(winter?1123:477,winter?769:681);
   for(const x of winter?[1053,1137]:[441,509,542])
    glow(x,winter?843:775,42,'#ffbd58',.12+.17*pulse(t*.87+x));
   if(winter){
    for(let i=0;i<15;i++){
     const x=1020+i*9;
     glow(x,829-Math.min(i,14-i)*6.4,8,'#ffe8a2',.13+.46*pulse(t*1.5+i*1.8))
    }
   }else{
    for(let i=0;i<13;i++){
     const x=noise(i)*371+sin(i+t*.37)*27,y=787+sin(i*12+t*.55)*23;
     const a=.8*pulse(i+t*.96);glow(x,y,9,'#ffca36',a);dot(x,y,1.6,'#ffef95',a)
    }
   }
  }
  if(k==='l'){
   // Işık kaynakları, pencere damlaları ve masa üstünde süzülen toz.
   glow(1190,746,75,'#ffb762',.035+.05*pulse(t*1.52));
   glow(552,758,183,'#ffbc55',.07+.08*pulse(t*.75));
   const flame=.6+.21*sin(5*t)+.12*sin(8*t+.8);
   glow(985,782,65,'#ff962f',flame*.52);
   glow(986,863,46,'#ff9832',flame*.26);
   c.fillStyle='#fff5bc';c.globalAlpha=.9;c.beginPath();
   c.ellipse(985+sin(4*t),781,2.4,10+flame*5,.12*sin(t*3),0,TAU);c.fill();
   for(let i=0;i<35;i++){
    const x=1353+noise(i)*174,u=(t/(5+11*noise(i+28))+noise(i+56))%1,y=161+391*u;
    if(Math.abs(x-1441)<6||Math.abs(y-284)<13||Math.abs(y-412)<13)continue;
    c.globalAlpha=.26*sin(u*Math.PI);c.fillStyle='#c0e3ff';c.fillRect(x,y,1.4,10);dot(x,y+10,1.6,'#cfe7ff',c.globalAlpha)
   }
   for(let i=0;i<22;i++){
    const u=(t/17+noise(i))%1;
    dot(380+noise(i+40)*700+sin(t*.35+i)*27,860-u*295,1.6,'#ffdc9b',.43*sin(u*Math.PI))
   }
  }
  if(k==='a'||k==='k'||k==='w'){
   const silk=k==='k',snow=k==='w';
   // Değişken ışık perdesi. Kar temasında yalnızca ince bir parıltı.
   if(!snow||!fade){
    for(let j=0;j<(silk?2:1);j++){
     const color=silk?'#cc98ff':snow?'#67ffcb':'#44ffcb';
     const band=silk?92:snow?45:150;
     const gradient=c.createLinearGradient(0,-band,0,band*.4);
     gradient.addColorStop(0,color+'00');gradient.addColorStop(.7,color);gradient.addColorStop(1,color+'00');
     c.fillStyle=gradient;
     for(let x=0;x<1672;x+=5){
      const v=x/1672,phase=t*.25+v*8;
      const y=silk?(j?70+240*v:762-112*sin(v*5+1))+36*sin(phase):
       snow?86-22*sin(v*12)+10*sin(phase):84+290*sin(v*3.5)+46*sin(v*14+t*.17);
      c.globalAlpha=(snow?.09:silk?.15:.24)*pulse(phase+sin(v*19-t*.2))*(silk?1:.75+.25*sin(v*148+t*.43));
      c.translate(0,y);c.fillRect(x,-band,5,band*1.4);c.translate(0,-y)
     }
    }
   }
  }
  if(k==='s'){
   for(const y of [454,500,544,590])glow(1480,y,32,'#ffd386',.23*pulse(y+t*.83))
  }
  if(['s','a','g'].includes(k)){
   const lake=k==='g'?[440,517,535,622,670,724,1278]:k==='s'?[605,749,822,951,1158,1280,1452,1492]:[454,704,839,1057,1200];
   const start=k==='g'?850:k==='s'?747:681;
   c.fillStyle=k==='a'?'#8fffe2':'#ffd8a5';
   for(const x of lake){
    for(let i=0;i<14;i++){
     const phase=x+i*3+t*1.45,y=start+noise(x+i)*(925-start);
     c.globalAlpha=.07+.25*pulse(phase);
     c.fillRect(x+sin(phase)*8-10,y+sin(phase*.7)*2,5+noise(x-i)*18,1.6)
    }
   }
  }
  c.restore()
 }
}
customElements.define('study-scape',StudyScape);
let card=null,mounted=null;
function setup(){
  if(card)return true;
  const c=document.getElementById('clock');if(!c||!c.parentNode)return false;
  card=c.closest('.card')||c.parentNode;
  const chips=h('div',{class:'cdt-chips',id:'sw-chips'},THEMES.map(([id,n])=>h('button',{type:'button','data-t':id,text:n,onclick:()=>{if(!S)return;S.swt=id;save();swt()}})));
  card.before(h('div',{class:'ey',style:'text-align:center;margin:2px 0 0',text:'🎨 Kronometre teması'}),chips);
  return true;
}
function swt(){
  if(!S||!setup())return;
  const t=THEMES.some(x=>x[0]===S.swt)?S.swt:'k';   /* eski "gökyüzü" seçimi Klasik'e döner */
  document.querySelectorAll('#sw-chips button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  if(mounted!==t){
    const old=card.querySelector(':scope>.sw-bg');if(old)old.remove();
    card.classList.add('swc');
    card.dataset.t=t;
    card.prepend(h('study-scape',{class:'sw-bg','data-kind':t,'aria-hidden':'true'}));
    mounted=t;
  }
  card.classList.toggle('run',!!S.run&&!S.pa);

}
{const c0=clock;clock=function(){c0();try{swt()}catch(e){}}}
try{swt()}catch(e){}
})();
