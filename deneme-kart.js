/* Paylaşım görseli doğrudan cihazda çizilir. Kimlik, cevaplar ve analizler
   görsele eklenmez. Deneme adının gösterilmesi kullanıcının tercihidir. */
const denCard=(()=>{
 'use strict';
 const themes=[
  {name:'Mor',accent:'#a483ff',bg:'#1b0c37',fg:'#fff7ff',score:'#d7ff55',pop:'#ff80b5',core:'#6732fd'},
  {name:'Mercan',accent:'#ff7252',bg:'#fff0da',fg:'#241442',score:'#c83219',pop:'#96249d',core:'#f9341a'},
  {name:'Okyanus',accent:'#38d8ca',bg:'#032d37',fg:'#eafffd',score:'#a1ffee',pop:'#ffb754',core:'#1558ed'}
 ];
 function paint(canvas,e,theme=0,tall=false,showTitle=false){
  const w=1080,H=tall?1920:1350,top=tall?155:0,bottom=tall?410:0;
  canvas.width=w;canvas.height=H;
  const c=canvas.getContext('2d'),t=themes[theme],pi=Math.PI;
  const values=Object.values(e.r),sum=k=>values.reduce((s,v)=>s+(Number(v[k])||0),0);
  const d=sum('d'),y=sum('y'),q=e.q||denSize[e.tp],b=q>=d+y?q-d-y:null;
  const score=(d-y/4).toLocaleString('tr-TR',{maximumFractionDigits:2});
  const date=new Date(e.d+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'});
  const font=(size,display)=>display?'800 '+size+'px "Bricolage Grotesque Variable", "Bricolage Grotesque", sans-serif':'600 '+size+'px "Instrument Sans Variable", "Instrument Sans", sans-serif';
  const rect=(x,y,width,height,fill)=>{c.fillStyle=fill;c.fillRect(x,y,width,height)};
  function write(str,x,y,size,width,color,display=true,align='left'){
   str=String(str);c.textAlign=align;c.fillStyle=color;c.font=font(size,display);
   const ratio=Math.min(1,width/Math.max(1,c.measureText(str).width));
   c.font=font(Math.floor(size*ratio),display);c.fillText(str,x,y,width)
  }
  rect(0,0,w,H,t.bg);
  // Kıvrımlı baskılar. Öykü biçiminde yalnızca çizim uzar.
  c.save();c.translate(0,558+top);c.scale(1,tall?1.52:.91);
  const ribbon=(i,x,y,rx,ry,angle)=>{
   c.beginPath();c.ellipse(x,y,rx,ry,angle,0,2*pi);
   c.fillStyle=t.bg;c.fill();
   c.lineWidth=5;c.strokeStyle=i;c.stroke()
  };
  if(theme===0){
   for(let i=0;i<=108;i++){
    const u=i/108,x=-210+u*1500,phase=u*2*pi;
    ribbon(i<25?t.pop:i<63?t.accent:i<80?t.core:t.score,x,199+66*Math.sin(phase+.1),168,54+48*(1+Math.sin(phase*2)),phase*.82-1.1)
   }
  }else if(theme===1){
   for(let i=0;i<3;i++){
    c.save();c.translate(86+i*454,210);c.scale(1,.86);c.rotate(i*.67);
    for(let j=0;j<28;j++){
     c.rotate(pi/14);c.fillStyle=[t.fg,t.core,t.pop][i];c.beginPath();
     c.moveTo(-36,0);c.lineTo(-12,-250);c.lineTo(24,-245);c.lineTo(36,0);c.fill()
    }
    c.fillStyle=t.bg;c.beginPath();c.arc(0,0,78,0,pi*2);c.fill();
    c.restore()
   }
  }else{
   for(let i=0;i<48;i++){
    const u=i/47;
    c.beginPath();
    for(let x=-10;x<1100;x+=5){
     const y=200+145*Math.cos(x/144+u*4.7)+72*Math.sin(1.3+x/104-u*6);
     if(x===-10)c.moveTo(x,y);else c.lineTo(x,y)
    }
    c.strokeStyle=i<15?t.core:i<27?t.accent:i<40?t.score:t.pop;c.lineWidth=6;c.stroke()
   }
  }
  c.restore();
  c.save();c.translate(0,top);
  write('Studora',64,105,60,340,t.fg);
  write(date,1016,101,32,490,t.fg,false,'right');
  rect(65,148,950,2,t.fg+'55');
  const type=e.kind==='custom'?'Özel deneme':e.kind==='topic'?[e.base,e.label].filter(Boolean).join(' · '):e.tp||'Deneme';
  const caption=showTitle&&e.ad?e.ad:type;
  const name=caption.length>33?caption.slice(0,32)+'…':caption;
  write(name,65,235,52,700,t.fg);
  if(b!==null)write(q+' soru',1015,233,36,220,t.fg,false,'right');
  write(score,51,474,290,730,t.score);
  write('net',1012,467,106,205,t.score,true,'right');
  c.restore();
  c.save();c.translate(0,bottom);
  const runs=[d,y,b],colors=[t.score,t.pop,t.accent],total=d+y+(b||0);
  let x=66;
  for(let i=0;i<3;i++){
   const left=66+i*326,width=total?948*(runs[i]||0)/total:0;
   if(width)rect(x,997,Math.max(1,width-3),16,colors[i]);
   x+=width;
   write(runs[i]??'—',left,1127,100,260,t.fg);
   write(['Doğru','Yanlış','Boş'][i],left,1183,39,260,t.fg,false)
  }
  rect(65,1231,950,2,t.fg+'55');
  write('studora.com.tr',66,1290,33,425,t.fg,false);
  if(d+y)write('%'+(100*d/(d+y)).toLocaleString('tr-TR',{maximumFractionDigits:1})+' doğruluk',1014,1290,33,485,t.fg,false,'right');
  c.restore()
 }
 return {themes,paint}
})();
