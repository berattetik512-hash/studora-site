/* Studora: sıvı cam (yalnızca bilgisayar menüsü). Yuvarlak kenarlı bir merceğin ışığı nasıl büktüğü küçük bir haritaya çizilir;
   tarayıcı arkadaki görüntüyü bu haritaya göre kaydırır. backdrop-filter:url() yalnızca Chrome ve Edge'de çalışır, ötekilerde sivi.css bulanıklık kullanır. */
(()=>{
const R=document.documentElement;if(!/Chrome\/\d+/.test(navigator.userAgent)||/Android|Mobile/.test(navigator.userAgent))return;
const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('aria-hidden','true');svg.style.cssText='position:absolute;width:0;height:0;overflow:hidden';document.body.append(svg);
/* kenar: merceğin kalın kısmının eni; içeride görüntü yerinde kalır */
function harita(w,h,r,kenar){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d'),I=x.createImageData(w,h),D=I.data;r=Math.min(r,w/2,h/2);
  for(let j=0,o=0;j<h;j++)for(let i=0;i<w;i++,o+=4){const px=i+.5-w/2,py=j+.5-h/2,ax=Math.abs(px)-(w/2-r),ay=Math.abs(py)-(h/2-r);let d,nx=0,ny=0;
    if(ax>0&&ay>0){const l=Math.hypot(ax,ay)||1;d=r-l;nx=ax/l*Math.sign(px);ny=ay/l*Math.sign(py)}else if(ax>ay){d=r-ax;nx=Math.sign(px)}else{d=r-ay;ny=Math.sign(py)}
    const t=Math.max(0,Math.min(1,1-d/kenar)),m=1-Math.sqrt(1-t*t);D[o]=127.5-nx*m*127.5;D[o+1]=127.5-ny*m*127.5;D[o+2]=128;D[o+3]=255}
  x.putImageData(I,0,0);return c.toDataURL()}
function suz(id,w,h,r,kenar,guc,bul){let f=svg.querySelector('#'+id);if(!f){f=document.createElementNS(NS,'filter');f.id=id;svg.append(f)}
  for(const[k,v]of Object.entries({x:0,y:0,width:w,height:h,filterUnits:'userSpaceOnUse',primitiveUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'}))f.setAttribute(k,v);
  f.innerHTML='<feGaussianBlur in="SourceGraphic" stdDeviation="'+bul+'" edgeMode="duplicate" result="b"/><feImage href="'+harita(w,h,r,kenar)+'" x="0" y="0" width="'+w+'" height="'+h+'" preserveAspectRatio="none" result="m"/><feDisplacementMap in="b" in2="m" scale="'+guc+'" xChannelSelector="R" yChannelSelector="G" result="d"/><feColorMatrix in="d" type="saturate" values="1.7"/>'}
let son='';
function kur(){const c=document.querySelector('.nav-cap'),y=document.querySelector('.nav .cmdk-btn'),on=R.dataset.dv==='p'&&innerWidth>=1100&&c&&c.offsetWidth>0&&!R.classList.contains('lite');R.classList.toggle('cam',!!on);if(!on)return;
  const w=c.offsetWidth,h=c.offsetHeight,yw=y?y.offsetWidth:0,k=w+'x'+h+'x'+yw;if(k===son)return;son=k;suz('cam',w,h,parseFloat(getComputedStyle(c).borderTopLeftRadius)||34,20,46,2.6);if(yw)suz('cam-y',yw,yw,yw/2,16,34,2.2)}
const c=document.querySelector('.nav-cap');if(c)new ResizeObserver(kur).observe(c);new MutationObserver(kur).observe(R,{attributes:true,attributeFilter:['data-dv','class']});addEventListener('resize',kur);kur();
})();
