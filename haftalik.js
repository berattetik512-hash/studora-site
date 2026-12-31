/* Studora • Haftalık Program. Hesabın hp.v2 kayıtları üzerinde çalışır. */
(()=>{
'use strict';
const host=h('div',{id:'hafta-pano'});
const page=h('div',{class:'pg hide',id:'p-hafta'},[
 h('div',{class:'nb',hidden:''},h('span',{class:'nt',text:'Hedef ve Plan'})),
 h('div',{class:'in'},host)
]);
document.querySelector('#app .nav').before(page);PG.push('hafta');DEEP.push('hafta');
const openPage=()=>location.hash==='#hafta';
const root=host.attachShadow({mode:'open'});
root.innerHTML=`<link rel="stylesheet" href="haftalik-pano.css?v=3">

<main>
  <header>
    <button class="brand" data-action="home" aria-label="Ana sayfa"><img alt="" width="39" height="39" src="logo.png?v=3">Studora</button>
    <span class="bar"></span><h1>Haftalık Program</h1><button class="day-switch" data-action="daily" aria-label="Günlük plana geç" title="Günlük plana geç"><i data-ico="calendar"></i>Günlük plan</button>
    <div class="actions">
      <button class="btn" data-action="notes" aria-label="Ders notları"><i data-ico="notes"></i><span>Notlarım</span><b id="ncount"></b></button>
      <button class="btn alarms" data-action="alarms" aria-label="Ders hatırlatmaları" title="Ders hatırlatmaları"><i data-ico="bell"></i><b id="alarmCount"></b></button>
      <button class="btn primary" data-action="add"><i data-ico="plus"></i>Ders ekle</button>
    </div>
    <button class="icon-btn telmore" data-action="more" aria-label="Hafta seçenekleri"><i data-ico="dots"></i></button>
  </header>
  <section class="hero" aria-label="Haftalık özet">
    <canvas id="panorama" width="1600" height="240" aria-hidden="true"></canvas>
    <div class="veil"></div><div class="snow"></div>
    <div class="summary">
      <button class="ring" data-action="stats" aria-label="İlerleme nasıl hesaplanıyor?">
        <svg viewBox="-70 -70 140 140" width="100%" height="100%" id="meter" aria-hidden="true"></svg>
        <span id="percent"></span>
      </button>
      <div class="numbers">
        <button class="progress-title" data-action="stats">Haftalık ilerleme <i data-ico="info"></i></button>
        <div id="score" aria-live="polite"></div>
        <div class="planned"><i data-ico="clock"></i><span id="hours"></span></div>
      </div>
    </div>
    <div id="next"></div>
  </section>
  <section id="tools" aria-label="Hafta ve görünüm seçenekleri">
    <div class="dates">
      <button class="icon-btn" data-action="prev" aria-label="Önceki hafta"><i data-ico="left"></i></button>
      <button class="icon-btn" data-action="next" aria-label="Sonraki hafta"><i data-ico="right"></i></button>
      <h2 id="range"></h2>
      <button class="btn mini" data-action="today">Bugün</button>
    </div>
    <div class="views">
      <button class="btn filter" data-action="filter" aria-label="Dersleri filtrele"><i data-ico="filter"></i><span id="filtertext">Filtrele</span></button>
      <div class="switch" role="group" aria-label="Program görünümü">
        <button data-action="board"><i data-ico="board"></i>Pano</button>
        <button data-action="agenda"><i data-ico="agenda"></i>Ajanda</button>
        <button data-action="time"><i data-ico="calendar"></i>Saatler</button>
      </div>
      <button class="icon-btn" data-action="more" aria-label="Hafta seçenekleri"><i data-ico="dots"></i></button>
    </div>
  </section>
  <section id="telbar" aria-label="Hafta" hidden></section>
  <div id="filterline"></div>
  <nav id="days" aria-label="Günü seç"></nav>
  <div id="plan"></div>
  <button class="btn primary telfab" data-action="add"><i data-ico="plus"></i>Ders ekle</button>
</main>
<dialog id="popup" aria-labelledby="dialogTitle"></dialog>
<div id="toast" role="status" aria-live="polite" hidden></div>
`;
const $=s=>root.querySelector(s),$$=s=>[...root.querySelectorAll(s)];

/* The entire landscape is drawn once, at high resolution. The only moving layer is snow. */
function drawWinter(){
 const canvas=$('#panorama'), c=canvas.getContext('2d',{alpha:false});
 const W=1600,H=240;canvas.width=W*2;canvas.height=H*2;c.scale(2,2);
 let seed=731;
 function r(){seed=(seed*16807)%2147483647;return seed/2147483647}
 function fade(x,y,z,w,...colors){let g=c.createLinearGradient(x,y,z,w);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function glow(x,y,r,a,b,ys=1){c.save();c.translate(x,y);c.scale(1,ys);let g=c.createRadialGradient(0,0,0,0,0,r);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()}
 function dot(x,y,s,col){c.fillStyle=col;c.beginPath();c.arc(x,y,s,0,Math.PI*2);c.fill()}
 function poly(col,pts){c.fillStyle=col;c.beginPath();pts.forEach(([x,y])=>c.lineTo(x,y));c.closePath();c.fill()}
 function path(col,d){c.fillStyle=col;c.fill(new Path2D(d))}
 function line(col,x,y,x2,y2,w=1){c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 const mx=993,my=57;
 c.fillStyle=fade(0,0,0,170,'#382875','#7558c2','#af82df','#ffc0ca');c.fillRect(0,0,W,H);
 glow(mx,154,375,'#ffbfa6','#ff94ca00',.41);glow(mx,my,120,'#fff4cb55','#ffd8fd00');
 glow(1400,27,320,'#322273af','#331d7100');glow(500,28,430,'#251856bb','#27185400');
 for(let i=0;i<400;i++){
   const x=r()*W,y=r()*145,s=.24+Math.pow(r(),4)*1.15;
   dot(x,y,s,'rgba(255,248,255,'+(.15+r()*.8)+')');
 }
 for(const [x,y,s] of [[721,42,3.7],[920,26,2.9],[882,80,2.4],[1060,77,2.2],[1138,35,4.4],[1325,54,2.8],[520,66,4.2],[802,91,2.8],[1523,29,4.2]]){
   glow(x,y,s*3,'#fff3ff80','#fff0ff00');
   poly('#fffbea',[[x,y-s*1.35],[x+s*.22,y-s*.2],[x+s,y],[x+s*.22,y+s*.2],[x,y+s*1.35],[x-s*.22,y+s*.2],[x-s,y],[x-s*.22,y-s*.2]]);
 }
 for(let i=0;i<33;i++){
   let x=440+1220*r(),y=65+65*r(),a=r()*48+20;
   poly('#ffe1eb24',[[x-a,y],[x-16,y-2],[x+4,y-2-r()*3],[x+a,y-1],[x+14,y]]);
 }
 line(fade(902,14,832,47,'#ffebff00','#fff7ffcc'),902,14,832,47,1.25);dot(832,47,1.25,'#fff');
 glow(mx,my,58,'#fff0c9a1','#fff0c900');c.save();c.translate(mx,my);c.rotate(-.48);
 path('#fff4d8','M6 -26 A27 27 0 1 0 26 8 A23 23 0 0 1 6 -26');c.restore();
 function rough(points,range,stop=4){
   function split(a,b,k){
    if(b[0]-a[0]<stop)return [a];
    let w=.35+r()*.3,m=[a[0]+(b[0]-a[0])*w,a[1]+(b[1]-a[1])*w+(r()-.5)*k];
    return split(a,m,k*.62).concat(split(m,b,k*.62))
   }
   return points.slice(1).flatMap((b,i)=>split(points[i],b,range)).concat([points.at(-1)])
 }
 function ridge(p,base,light,snow,amp=12){
   let q=rough(p,amp,3);poly(base,[[0,H],...q,[W,H]]);
   if(!light)return;
   for(let i=1;i<p.length-1;i++){
    let [x,y]=p[i],a=p[i-1],b=p[i+1];
    if(y>=Math.min(a[1],b[1]))continue;
    let left=x<mx,o=left?b:a,dx=o[0]-x,dy=o[1]-y;
    let edge=q.filter(pt=>pt[0]>=Math.min(x,o[0])&&pt[0]<=Math.max(x,o[0]));if(!left)edge.reverse();
    poly(light,[...edge,[x+dx*.55,y+dy*.9],[x+dx*.64,y+dy*1.15],[x+dx*.25,y+dy*.76],[x+dx*.2,y+dy*.92],[x-dx*.05,y+dy*.37],[x+dx*.11,y+dy*.36]]);
    let n=left?a:b,f=(n[0]-x);
    let face=q.filter(pt=>pt[0]>=Math.min(x+f*.36,x+dx*.61)&&pt[0]<=Math.max(x+f*.36,x+dx*.61));if(!left)face.reverse();
    poly(snow,[...face,[x+dx*.39,y+dy*.46],[x+dx*.42,y+dy*.59],[x+dx*.16,y+dy*.28],[x+dx*.15,y+dy*.4],[x,y+3],[x+f*.21,y+(n[1]-y)*.36],[x+f*.16,y+(n[1]-y)*.22]]);
   }
 }
 ridge([[0,80],[620,111],[710,62],[800,125],[854,101],[895,123],[931,98],[991,139],[1023,119],[1040,125],[1111,82],[1241,131],[1410,65],[1600,92]],'#aa79c4','#f9b6d7','#ffd6dc',14);
 ridge([[0,110],[504,88],[627,137],[684,106],[730,117],[804,69],[895,142],[919,128],[976,158],[1037,141],[1063,132],[1082,135],[1190,65],[1245,102],[1295,86],[1440,123],[1600,95]],fade(0,60,0,165,'#63469f','#8f67bf','#b381cc'),'#b991e1','#f2c8ed',12);
 glow(999,142,180,'#ffc2cbab','#ffe9e100',.21);
 function pine(x,y,h,a,b){
   c.save();c.translate(x,y);c.scale(h/100,h/100);
   poly(a,[[-1.6,0],[0,-100],[1.6,0]]);
   for(let j=0;j<9;j++){
    let w=(j+2)*1.95*(.8+r()*.35),t=-100+9*j;
    for(let side of [-1,1]){
     let s=w*side,z=t+(j<2?20:24)+r()*4;
     poly(a,[[0,t],[s*.48,z-12],[s*.44,z-9],[s,z-2],[s*.76,z-3],[s*.83,z+1],[s*.44,z-2],[s*.58,z+1],[0,z-3]]);
     if(b&&r()<.81)poly(b,[[0,t+1],[s*.47,z-11],[s*.44,z-9],[s,z-2],[s*.48,z-5],[s*.53,z-3],[0,z-9]]);
    }
   }c.restore()
 }
 function forest(points,col,k,b=null){
   let q=rough(points,7,5);poly(col,[[0,H],...q,[W,H]]);
   for(let i=1;i<q.length;i++){
    let [x,y]=q[i-1],[u,v]=q[i];
    if(x<270)continue;
    let size=k*Math.min(1,.19+Math.abs(x-mx)/310);
    for(let t=0;t<u-x;t+=Math.max(1,r()*size*.29))pine(x+t,y+(v-y)*t/(u-x)+2,size*(.32+r()*.7),col,b)
   }
 }
 forest([[0,110],[545,125],[771,120],[920,159],[990,166],[1055,163],[1220,115],[1520,87],[1600,90]],'#6750a2',21);
 forest([[0,134],[660,124],[798,145],[949,175],[1007,177],[1150,151],[1410,90],[1600,115]],'#42367e',33);
 c.fillStyle=fade(0,176,0,H,'#d097d0','#926dca','#5d51a0');c.fillRect(0,176,W,64);
 glow(mx,186,129,'#ffc7bebf','#ffc4bd00',.5);
 for(let i=0;i<360;i++){
   let x=620+r()*670, y=176+r()*70;line(r()>.5?'#38296957':'#ffdcef69',x,y,x+r()*27,y,.35+r()*.85)
 }
 for(let i=0;i<85;i++){
   let y=176+r()*72,k=7+(y-176)*.7,x=mx+(r()-.5)*k*2;
   line('#ffe7ceaa',x,y,x+k*r()*.75,y,.3+r())
 }
 forest([[0,175],[558,161],[780,158],[880,181],[946,190],[1001,259],[1053,210],[1111,176],[1310,142],[1600,143]],'#302959',36,'#6b56a0');
 path('#b79de4','M0 170Q612 110 886 180Q900 186 957 192Q861 195 928 206Q929 238 1080 198Q1109 189 1040 187Q1050 181 1100 177Q1200 163 1600 145V250H0Z');
 path('#7967b6','M0 195Q560 120 914 193Q860 196 923 205L880 225H1080Q1140 193 1060 187Q1162 182 1250 140L1600 160V250H0Z');
 path('#4a4084','M0 172Q680 142 909 210L949 240H0ZM1020 240Q1145 195 1310 160L1600 134V240Z');
 for(let i=0;i<84;i++){
  let x=r()>.46?1180+r()*450:827-r()*460;
  pine(x,198+r()*25,32+r()*75,'#282253','#57488b')
 }
 // A lamp-lit cabin on the right shore.
 function cottage(x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  glow(2,-3,70,'#ffb284d1','#ffb58100',.25);
  path('#302141','M-44 0V-26L-24-49H30L44-24V-1L-10 3Z');
  path('#67344f','M-44 0V-25L-26-46L-7-23V3Z');
  for(let a=0;a<6;a++) line('#391b3788',-44,-22+4*a,-7,-20+4*a,.85);
  path('#392248','M-49 -24L-27-52L31-50L51-22L-6-20L-27-43Z');
  path('#bba4e5','M-51 -24L-29-53Q-20-55 6-52L32-52L52-24Q39-22 12-23L-4-22L-27-49L-48-23Z');
  path('#fed4e2','M-51 -24L-29-54L31-52L-26-50L-48-23Z');
  path('#44294e','M15 -42L15-59L24-59V-41Z');line('#e6cfff',13,-59,26,-59,3);
  c.save();c.translate(19,-62);
  path('#fce0ef4f','M0 0C12-18 -32-17 -24-36C-47-15 3-15 0 0');c.restore();
  for(let [a,b,w,h] of [[-32,-30,9,8],[-34,-17,14,15],[2,-15,9,11],[23,-16,10,11]]){
    glow(a+w/2,b+h/2,16,'#ff8226cc','#ff812600');c.fillStyle='#ffda89';c.fillRect(a,b,w,h);
    line('#a4432f',a,b+h/2,a+w,b+h/2,1);line('#a4432f',a+w/2,b,a+w/2,b+h,1)
  }
  for(let i=0;i<11;i++)dot(-4+i*5,-20+Math.sin(i*.66)*1.4,1.05,'#ffd795');
  c.restore()
 }
 cottage(1141,182,.86);
 path('#9e87cf','M1031 218Q1194 142 1320 203V221Q1166 180 1031 218');
 path('#30265e','M0 178Q639 140 940 240H0ZM1019 240Q1391 139 1600 190V240Z');
 for(let i=0;i<53;i++){let x=r()<.5?867-r()*435:1193+r()*420;pine(x,222+r()*25,26+r()*80,'#1e1947','#473978')}
 for(let [x,h] of [[620,219],[745,165],[772,133],[705,121],[860,93],[884,65],[1211,116],[1244,189],[1299,146],[1508,250],[1543,174],[1598,196]])pine(x,228,h,'#1b1642','#423575');
 path('#231c4b','M0 203Q564 166 942 240H0ZM1114 241Q1450 159 1600 174V240Z');
 // Fine stationery grain.
 let pixels=c.getImageData(0,0,W*2,H*2),a=pixels.data;
 for(let i=0;i<a.length;i+=4){let noise=(r()-.5)*11;a[i]+=noise;a[i+1]+=noise;a[i+2]+=noise}
 c.putImageData(pixels,0,0);
}

const paths={
 bell:'<path d="M5 10a7 7 0 1 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7ZM10 20q2 2 4 0"/>',
 agenda:'<path d="M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1"/>',
 notes:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8l6-6V5a2 2 0 0 0-2-2Z"/><path d="M14 21v-4a2 2 0 0 1 2-2h4M8 8h8M8 12h5"/>',
 plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
 info:'<circle cx="12" cy="12" r="9.2"/><path d="M12 11v5m0-9v.3"/>',
 clock:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6.8V12l3.6 2"/>',
 left:'<path d="m14.8 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',
 arr:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
 filter:'<path d="M3 7h8m4 0h6M3 17h3m4 0h11"/><circle cx="13" cy="7" r="2.3"/><circle cx="8" cy="17" r="2.3"/>',
 calendar:'<rect x="3" y="4.75" width="18" height="16.25" rx="3"/><path d="M7.5 3v4m9-4v4M3 10h18M8 14h.1m3.9 0h.1m3.9 0h.1M8 17.3h.1m4 0h.1"/>',
 board:'<rect x="2.5" y="4" width="19" height="16" rx="2.5"/><path d="M9 4v16m6-16v16"/>',
 dots:'<g fill="currentColor" stroke="none"><circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/></g>',
 device:'<rect x="2.5" y="4" width="19" height="13" rx="2.5"/><path d="M8 21h8m-4-4v4"/>',
 math:'<path d="M2 12h3.5l3 7.5L13 4h9M14 10l6.5 7m0-7-6.5 7"/>',
 book:'<path d="M12 6c-3-2.2-7-2.4-10-1v14c3-1.4 7-1.2 10 1 3-2.2 7-2.4 10-1V5c-3-1.4-7-1.2-10 1Zm0 0v14"/>',
 geo:'<path d="M3 20h18L3 3v17Z"/><path d="M3 15h5v5M8 8l-2 2m6 2-2 2m6 2-2 2"/>',
 phys:'<ellipse cx="12" cy="12" rx="11.2" ry="4.2" transform="rotate(45 12 12)"/><ellipse cx="12" cy="12" rx="11.2" ry="4.2" transform="rotate(-45 12 12)"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
 world:'<circle cx="12" cy="12" r="9.5"/><path d="M2.5 12h19M12 2.5c-5.5 5-5.5 14 0 19 5.5-5 5.5-14 0-19Z"/>',
 his:'<path d="m2 9 10-6 10 6H2Zm3 3v5m4.6-5v5m4.8-5v5m4.6-5v5M3 20h18"/>',
 chem:'<path d="M8.5 3h7M10 3v6L3.6 19A1.5 1.5 0 0 0 5 21h14a1.5 1.5 0 0 0 1.4-2L14 9V3m-7 11h10"/>',
 bio:'<path d="M20 3c-2 2-8 .5-13 5-5 4.5-1 12 4 12 8 0 11-9 9-17ZM3 22l12-12"/>',
 mug:'<path d="M4 9h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5Zm13 1h2a3 3 0 0 1 0 6h-2M7 3v2m4-2v2m4-2v2"/>',
 edit:'<path d="m4 16 12-12a2.83 2.83 0 0 1 4 4L8 20l-5 1 1-5Zm10-10 4 4"/>',
 test:'<rect x="5" y="4" width="14" height="17" rx="2"/><rect x="9" y="2" width="6" height="4" rx="1"/><path d="m8.5 13 2.5 2.5 4.5-5"/>',
 repeat:'<path d="M20 9a8 8 0 0 0-14-2L4 9m0-5v5h5m-5 6a8 8 0 0 0 14 2l2-2m0 5v-5h-5"/>',
 lit:'<path d="M5 19v-6L14 4a4.24 4.24 0 0 1 6 6l-9 9H5ZM3 21 15 9m-5 5h6"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="3"/><path d="M15 5a2 2 0 0 0-2-2H6a3 3 0 0 0-3 3v7a2 2 0 0 0 2 2"/>',
 trash:'<path d="M3 6h18m-12 0V3h6v3M5 6l1 13a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-13m-10 4 1 7m4-7-.5 7"/>',
 check:'<path d="m4.5 12.5 5 5L20 6.5"/>',x:'<path d="m6 6 12 12m0-12L6 18"/>',
 undo:'<path d="M9 4 4 9l5 5M4 9h10a6 6 0 0 1 0 12h-2"/>',
 down:'<path d="m5 9 7 7 7-7"/>', print:'<path d="M6 9V3h12v6M6 17H3V9h18v8h-3M6 14h12v7H6Z"/>'
};
const ico=(k,cls='')=>'<svg class="ico '+cls+'" viewBox="0 0 24 24" aria-hidden="true">'+(paths[k]||paths.book)+'</svg>';
$$('[data-ico]').forEach(el=>el.outerHTML=ico(el.dataset.ico));
const esc=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const days=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'],short=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
const months=['Ocak','Şubat','Mart','Nisan','Mayıs','Haziran','Temmuz','Ağustos','Eylül','Ekim','Kasım','Aralık'];
const pad=x=>('0'+x).slice(-2), time=m=>pad(Math.floor(m/60))+':'+pad(m%60), minutes=x=>x?+x.slice(0,2)*60+(+x.slice(3,5)):NaN;
const duration=m=>(m>=60?Math.floor(m/60)+' sa':'')+(m%60||m===0?((m>=60?' ':'')+(m%60)+' dk'):'');
function dateKey(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
function add(key,i){const d=new Date(key+'T12:00');d.setDate(d.getDate()+i);return dateKey(d)}
function dayOf(k){return (new Date(k+'T12:00').getDay()+6)%7}
function monday(k){return add(k,-dayOf(k))}
function dateName(k,full=true){const d=new Date(k+'T12:00');return d.getDate()+(full?' '+months[d.getMonth()]:'')}
function rangeOf(k,year=false){
 let a=new Date(k+'T12:00'),b=new Date(add(k,6)+'T12:00');
 return dateName(k,a.getMonth()!==b.getMonth())+' – '+dateName(add(k,6))+(year?' '+b.getFullYear():'')
}
const types={
 'Türkçe':['book','#66dfc5'],'Matematik':['math','#bc9aff'],'Geometri':['geo','#7bc3ff'],'Edebiyat':['lit','#ff9cc9'],'Tarih':['his','#ffbe86'],'Coğrafya':['world','#95dc99'],'Fizik':['phys','#7dbeff'],'Kimya':['chem','#6bdbeb'],'Biyoloji':['bio','#87dfa7'],'Felsefe':['book','#e5a3ff'],'İngilizce':['world','#8ac5ff'],'Deneme':['test','#ffca75'],'Tekrar':['repeat','#f3a2c9'],'Soru çözümü':['edit','#8ed3f9'],'Kitap okuma':['book','#f6a880'],'Diğer':['edit','#b8acee'],'Mola':['mug','#a9a3c1']
};
/* S.hp.c her zaman gerçek haftayı gösterir. Asistan ve ana sayfa aynı kayıtları kullanır.
   Diğer haftalara bakmak aktif programın tarihini veya içeriğini değiştirmez. */
const extras=[
 ['x:paragraf','Paragraf'],['x:soru','Soru çözümü'],['x:deneme','Deneme'],['x:tekrar','Tekrar'],
 ['x:kitap','Kitap okuma'],['x:genel','Genel'],['x:diger','Diğer'],['x:mola','Mola']
].map(([id,n])=>({id,n,g:'Ekstra',t:[]}));
const lookup=id=>SUBJ.find(x=>x.id===id)||extras.find(x=>x.id===id);
const related=s=>s==='x:soru'||s==='x:tekrar';
const isBreak=b=>b.sid==='x:mola';
const counts=b=>!isBreak(b)&&!(b.sid==='x:diger'&&b.count===false);
const subjectName=b=>(['Derslerim','Ekstra','Genel',''].includes(b.group)?'':b.group+' ')+b.subject;
function shade(b){
 const n=b.subject.replace(/[- ]?[12]$/,'');
 return Object.hasOwn(types,n)?types[n]:types['Diğer']
}
const color=b=>shade(b)[1],icon=b=>shade(b)[0];
const when=b=>time(b.start)+' – '+time(b.end);
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,10)}
const validMonday=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&k===monday(k);
function activeCalendar(h,current){
 if(!h||h.v!==2||!Array.isArray(h.c))return {v:2,a:8,b:23,c:[],weekOf:current,otherWeeks:{}};
 if(!validMonday(h.weekOf)||h.weekOf===current)return {...h,weekOf:current};
 const others={...h.otherWeeks,[h.weekOf]:h.c};
 // Eski programın haftalık tekrarını koru. Kullanıcı yeni haftayı planladıysa o plan öncelikli.
 const c=Array.isArray(others[current])?others[current]:h.c.map(old=>{
  if(!old)return old;const next={...old,i:uid()};delete next.result;delete next.note;delete next.remindAt;return next
 });
 delete others[current];
 return {...h,weekOf:current,c,otherWeeks:others}
}
function decode(b,w,used){
 const obj=lookup(b.s),label=b.s==='x:diger'&&b.nm?b.nm:obj?.n||b.nm||'Diğer';
 const start=Math.round(+b.h*60),span=Number(b.u||b.n*60);
 let id=String(b.i||'');if(!/^[\w-]+$/.test(id)||used.has(id))id=uid();used.add(id);
 return {id,date:add(w,b.d),start,end:start+span,sid:b.s,subject:String(label),group:obj?.g||'Ekstra',
   topic:String(b.tp||''),ds:b.ds||'',q:Math.max(0,Math.floor(+b.q||0)),count:b.count!==false,
   remindAt:!b.result&&Number.isFinite(b.remindAt)?b.remindAt:0,
   status:['done','skipped'].includes(b.result)?b.result:'',note:String(b.note||''),raw:b}
}
function decodeAll(h){
 const list=[],ids=new Set();
 for(const [w,batch] of Object.entries({...h.otherWeeks,[h.weekOf]:h.c})){
  if(!validMonday(w)||!Array.isArray(batch))continue;
  for(const b of batch)if(b&&Number.isInteger(b.d)&&b.d>=0&&b.d<=6)list.push(decode(b,w,ids))
 }
 return list
}
function encode(b){
 const span=b.end-b.start;
 const row={...b.raw,i:b.id,s:b.sid,d:dayOf(b.date),h:b.start/60,n:Math.ceil(span/60)};
 for(const k of ['u','tp','q','note','result','nm','ds','count'])delete row[k];
 delete row.remindAt;
 if(b.remindAt&&!b.status&&counts(b))row.remindAt=b.remindAt;
 if(span%60)row.u=span;
 if(b.sid==='x:diger'){row.nm=b.subject;row.count=b.count!==false}
 if(b.ds&&related(b.sid))row.ds=b.ds;
 if(b.topic)row.tp=b.topic;
 if(b.q)row.q=b.q;
 if(b.note)row.note=b.note;
 if(b.status&&counts(b))row.result=b.status;
 return row
}
function encodeAll(h,rows){
 const otherWeeks={},c=[];
 for(const w of Object.keys(h.otherWeeks||{}))if(validMonday(w)&&w!==h.weekOf)otherWeeks[w]=[];
 for(const [w,batch] of Object.entries({...h.otherWeeks,[h.weekOf]:h.c})){
  if(!validMonday(w)||!Array.isArray(batch))continue;
  for(const b of batch)if(!b||!Number.isInteger(b.d)||b.d<0||b.d>6)(w===h.weekOf?c:otherWeeks[w]).push(b)
 }
 for(const b of rows){
  const w=monday(b.date);
  (w===h.weekOf?c:(otherWeeks[w]??=[])).push(encode(b))
 }
 return {...h,c,otherWeeks}
}
function topicOf(b){return [b.ds?lookup(b.ds)?.n:'',b.topic,!counts(b)&&!isBreak(b)?'Süre dışı':''].filter(Boolean).join(' · ')}
function timerSubject(b){
 const s=related(b.sid)&&b.ds?b.ds:b.sid==='x:tekrar'?'tekrar':b.sid;
 return counts(b)&&(s==='tekrar'||visible().some(x=>x.id===s)||TIMER_EXTRA.some(x=>x[0]===s))?s:''
}
let now=new Date(),today=dateKey(now),week=monday(today),selected=dayOf(today),view='board',filter='',course='',all=[];
try{const v=localStorage.getItem('studora.hp.layout');if(['time','agenda'].includes(v))view=v}catch{}
let calendar=null,signature='',owner=null,art=false;
const stamp=()=>JSON.stringify(S?.hp||null);
function refresh(enter=false){
 if(!S)return;
 const day=dateKey(new Date()),w=monday(day);
 const before=S.hp,h=activeCalendar(before,w);
 if(before?.v===2&&Array.isArray(before.c)&&before.weekOf!==w){S.hp=h;if(validMonday(before.weekOf))save()}
 if(!openPage())return;
 const changed=owner!==S||signature!==stamp()||!calendar||day!==today;
 if(enter||changed){
  if(modal.open)closeBox();
  bubble.hidden=true;backup=null;
  if(enter||owner?.u!==S.u||today!==day){week=w;selected=dayOf(day);filter=course=''}
  owner=S;calendar=h;now=new Date();today=day;all=decodeAll(h);signature=stamp();
  small.phone=(host.clientWidth||innerWidth)<676;
  if(!art&&!small.phone){art=true;try{drawWinter()}catch(e){console.warn('Haftalık program görseli',e)}}
  small.matches=(host.clientWidth||page.clientWidth||innerWidth)<960;
  paint()
 }
}
function persist(){
 if(!S||S!==owner||signature!==stamp()||dateKey(new Date())!==today){
  refresh();notice('Program değişti. Son işlemi tekrar dene.');return false
 }
 calendar=encodeAll(calendar,all);
 S.hp=calendar;signature=stamp();save();StudoraReminder.sync();return true
}
const small={matches:false,phone:false};
const order=(a,b)=>a.date.localeCompare(b.date)||a.start-b.start;
const inWeek=(start=week)=>all.filter(b=>b.date>=start&&b.date<=add(start,6)).sort(order);
const onDay=d=>all.filter(b=>b.date===d).sort(order);
const lessonTime=list=>list.filter(counts).reduce((sum,b)=>sum+b.end-b.start,0);
const find=id=>all.find(b=>b.id===id);
function summary(){
 const list=inWeek().filter(counts),n=list.length,d=list.filter(b=>b.status==='done').length,m=list.filter(b=>b.status==='skipped').length;
 const percent=n?(d===n?100:Math.min(99,Math.round(100*d/n))):0;
 return {list,n,d,m,percent}
}
function paintHero(){
 if(small.phone)return;
 const {list,n,d,percent}=summary();
 let ticks='',lit=n?Math.round(d/n*72):0;if(d&&d<n)lit=Math.min(71,Math.max(1,lit));
 for(let i=0;i<72;i++){
  const t=i/Math.max(1,lit-1),col=i<lit?'hsl('+(263+t*124)+' 100% '+(77+t*4)+'%)':'#afa0da54';
  ticks+='<path d="M0 -54V-65" stroke-linecap="round" stroke-width="3.25" stroke="'+col+'" transform="rotate('+i*5+')"/>';
 }
 if(lit>0)ticks+='<g transform="rotate('+((lit-1)*5)+')"><circle cy="-59" r="6" fill="#372050"/><circle cy="-59" r="4.4" fill="#ffbc81" stroke="#ffe0ca" stroke-width=".8"/></g>';
 $('#meter').innerHTML=ticks;
 let num=$('#percent'),prev=num.textContent;
 num.innerHTML=n?'<small>%</small>'+percent:'–';num.className=percent===100?'full':'';
 if(prev&&prev!==num.textContent){void num.offsetWidth;num.classList.add('pop')}
 $('#score').innerHTML=n?d+' <span class="slash">/</span> '+n+' ders tamamlandı':'Henüz ders yok';
 $('#hours').textContent=n?duration(lessonTime(list))+' planlandı':'İlk dersini ekleyebilirsin';
 let count=inWeek().filter(b=>b.note).length;$('#ncount').textContent=count||'';
 const alarmCount=all.filter(b=>b.remindAt&&!b.status).length;
 $('#alarmCount').textContent=alarmCount||'';
 let cur=now.getHours()*60+now.getMinutes();
 const next=list.find(b=>!b.status&&!(b.remindAt>Date.now()&&b.date===today&&b.start<=cur)&&(b.date>today||(b.date===today&&b.end>cur)));
 const near=next?.date===today&&next.start<=cur;
 const cue=near?'Şimdi · '+duration(next.end-cur)+' kaldı':next?.date===today&&next.start-cur<=60?duration(next.start-cur)+' sonra':'Sıradaki ders';
 const nextHTML=next?'<button data-action="open" data-id="'+next.id+'" class="next"><span>'+cue+'</span><b>'+esc(subjectName(next))+'</b><small>'+(next.date===today?'Bugün':next.date===add(today,1)?'Yarın':days[dayOf(next.date)])+' · '+when(next)+'</small>'+ico('right')+'</button>':'';
 if($('#next').innerHTML!==nextHTML)$('#next').innerHTML=nextHTML;
 $('.hero').classList.toggle('with-next',!!next);
}
function entry(b,extra=''){
 const title=subjectName(b),state=b.status==='done'?'Yaptım':b.status==='skipped'?'Yapmadım':'Bekliyor',pause=isBreak(b);
 let label=[title,topicOf(b),when(b),b.q?b.q+' soru':'',pause?'':state,b.note?'Not var':'',b.remindAt?StudoraReminder.label(b.remindAt):''].filter(Boolean).join(', ');
 let start='<button data-action="open" data-id="'+b.id+'" title="'+esc(label)+'" aria-label="'+esc(label)+'" ';
 if(pause)return start+'class="break" '+extra+'>'+ico('mug')+duration(b.end-b.start)+' mola'+(b.note?ico('notes'):'')+'</button>';
 return start+'class="lesson '+b.status+'" style="--tone:'+color(b)+'" '+extra+'>'+
 '<span class="subject">'+ico(icon(b))+'<span class="sname">'+esc(title)+'</span><span class="extras">'+
 (b.remindAt?ico('bell','alarm-mark'):'')+(b.note?ico('notes'):'')+(b.status==='done'&&view!=='board'?ico('check','checked'):b.status==='skipped'?ico('x','miss'):'')+'</span></span>'+
 (topicOf(b)?'<span class="topic">'+esc(topicOf(b))+'</span>':'')+
 '<span class="timing"><span>'+time(b.start)+' – '+time(b.end)+'</span>'+(b.q?'<span class="quantity">'+b.q+' soru</span>':'')+'</span>'+
 '</button>';
}
function completeButton(b){
 const done=b.status==='done',title=done?'İşareti kaldır':'Tamamla';
 return '<button data-action="complete" data-id="'+b.id+'" class="agenda-done" title="'+title+'" aria-pressed="'+done+'" aria-label="'+esc(subjectName(b)+' · '+(topicOf(b)||when(b)))+' · '+title+'">'+ico('check')+'</button>'
}
function boardEntry(b){
 if(!counts(b))return entry(b);
 return '<div class="board-task"'+(small.matches?'':' draggable="true" data-drag="'+b.id+'"')+'>'+entry(b)+completeButton(b)+'</div>'
}
function daytitle(i){
 const date=add(week,i),entries=onDay(date),m=lessonTime(entries);
 const blocks=entries.filter(counts),finished=blocks.filter(b=>b.status==='done').length;
 const meter=blocks.length?'<span class="day-meter" aria-hidden="true"><i style="width:'+Math.round(100*finished/blocks.length)+'%"></i></span>':'';
 return '<button class="daytitle" data-action="day" data-day="'+i+'" aria-label="'+days[i]+', '+dateName(date)+', gün seçenekleri"><span class="datechip">'+dateName(date,false)+'</span><span><strong>'+days[i]+'</strong><small>'+(date===today?'Bugün · ':'')+(m?duration(m):entries.length?'Mola':'Boş')+'</small></span>'+ico('dots')+meter+'</button>';
}
const filters={'':'Tümü',pending:'Bekleyenler',done:'Yaptım',skipped:'Yapmadım',note:'Notu olanlar',alarm:'Hatırlatmalı dersler'};
const matches=b=>(!filter||(filter==='alarm'?!!b.remindAt:filter==='note'?!!b.note:counts(b)&&(filter==='pending'?!b.status:b.status===filter)))&&(!course||subjectName(b)===course);
// Tarihe göre sıralı tüm hafta. İşlemler pano ile aynı kayıtları günceller.
function agenda(items){
 let content='';
 for(let i=0;i<7;i++){
  const date=add(week,i),rows=items.filter(b=>b.date===date);
  if(!rows.length)continue;
  const work=rows.filter(counts),done=work.filter(b=>b.status==='done').length;
  const stats=work.length?done+' / '+work.length+' ders · '+duration(lessonTime(work)):'Mola';
  content+='<section class="agenda-day '+(date===today?'is-today':'')+'" data-col="'+i+'">'+
   '<div class="agenda-head"><button data-action="day" data-day="'+i+'"><b>'+days[i]+'</b><span>'+dateName(date)+'</span>'+(date===today?'<em>Bugün</em>':'')+'</button>'+
   '<span>'+stats+'</span><button data-action="add" data-day="'+i+'" aria-label="'+days[i]+' gününe ders ekle">'+ico('plus')+'</button></div>';
  for(const b of rows){
   const label=esc(subjectName(b)),caption=esc(topicOf(b)),id=b.id,done=b.status==='done';
   const status=done?'Tamamlandı':b.status?'Yapılmadı':b.remindAt?StudoraReminder.label(b.remindAt):'';
   content+='<div class="agenda-row '+b.status+'" style="--tone:'+color(b)+'">'+
    '<button class="agenda-lesson" data-action="open" data-id="'+id+'">'+
    '<span class="agenda-time"><b>'+time(b.start)+'</b><small>'+time(b.end)+'</small></span>'+
    '<span class="tint">'+ico(icon(b))+'</span>'+
    '<span class="agenda-info"><span>'+label+(b.note?ico('notes'):'')+'</span><b>'+(caption||duration(b.end-b.start))+'</b>'+
    (status?'<small>'+status+'</small>':'')+'</span>'+
    '<span class="agenda-span">'+duration(b.end-b.start)+(b.q?' · '+b.q+' soru':'')+'</span></button>'+
    (counts(b)?(!b.status?'<button class="agenda-alarm '+(b.remindAt?'armed':'')+'" data-action="remind" data-id="'+id+'" aria-label="'+label+' · Daha sonra hatırlat" title="Hatırlatmayı ayarla">'+ico('bell')+'</button>':'')+
    completeButton(b):'')+'</div>'
  }
  content+='</section>'
 }
 return '<div class="agenda">'+content+'</div>'
}
/* ---------- Telefon ---------- Gün: saat sıralı liste. Hafta: yedi gün tek ekranda. */
let telView='day';
try{if(localStorage.getItem('studora.hp.tel')==='week')telView='week'}catch{}
const put=(sel,html)=>{const el=$(sel);if(el._html!==html||!el.childNodes.length){el._html=html;el.innerHTML=html}};
const shortDate=k=>{const d=new Date(k+'T12:00');return d.getDate()+' '+months[d.getMonth()].slice(0,3)};
const nowMin=()=>now.getHours()*60+now.getMinutes();
function telRow(b,cue,start){
 const id=b.id;
 if(isBreak(b))return '<div class="tel-row pause"><span class="tel-time">'+time(b.start)+'</span><button class="tel-break" data-action="open" data-id="'+id+'">'+ico('mug')+duration(b.end-b.start)+' mola</button></div>';
 const topic=topicOf(b),state=b.status==='skipped'?'Yapılmadı':'';
 const info=[topic?subjectName(b):'',duration(b.end-b.start),b.q?b.q+' soru':'',state].filter(Boolean).map(esc).join(' · ');
 return '<div class="tel-row '+b.status+(cue?' next-up':'')+'" style="--tone:'+color(b)+'"><span class="tel-time">'+time(b.start)+'<small>'+time(b.end)+'</small></span>'+
  '<div class="tel-card"><button class="tel-open" data-action="open" data-id="'+id+'">'+(cue?'<em>'+cue+'</em>':'')+
  '<b>'+esc(topic||subjectName(b))+'</b><span>'+info+(b.note?ico('notes'):'')+(b.remindAt&&!b.status?ico('bell'):'')+'</span></button>'+
  (counts(b)?completeButton(b):'')+(start?'<button class="tel-start" data-action="start" data-id="'+id+'">'+ico('clock')+'Sayaçta başlat</button>':'')+'</div></div>'
}
function telDay(){
 const date=add(week,selected),rows=onDay(date),shown=rows.filter(matches),filtered=!!(filter||course),work=rows.filter(counts);
 const done=work.filter(b=>b.status==='done').length,mins=nowMin();
 let out='<div class="tel-head"><h2>'+days[selected]+'</h2><span>'+(work.length?done+' / '+work.length+' ders · '+duration(lessonTime(work)):'')+'</span>'+
  '<button class="icon-btn" data-action="day" data-day="'+selected+'" aria-label="'+days[selected]+' seçenekleri">'+ico('dots')+'</button></div>';
 if(!shown.length){
  const before=onDay(add(date,-1));
  return out+'<div class="tel-empty"><p>'+(filtered?'Bu günde filtreye uyan ders yok.':'Bu gün boş.')+'</p>'+
   (!filtered&&before.length?'<button class="btn" data-action="yesterday">'+ico('copy')+days[(selected+6)%7]+' gününü buraya kopyala</button>':'')+'</div>'
 }
 const next=date===today?work.find(b=>!b.status&&!(b.remindAt>Date.now())&&b.end>mins):null;
 let edge=null;
 for(const b of shown){
  const from=date===today?Math.max(edge??0,Math.ceil(mins/15)*15):edge;
  if(edge!==null&&!filtered&&date>=today&&b.start-from>=30)out+='<div class="tel-row gap"><span class="tel-time"></span><button data-action="fill" data-at="'+from+'" aria-label="'+time(from)+' – '+time(b.start)+' boş, ders ekle">'+ico('plus')+duration(b.start-from)+' boş</button></div>';
  const cue=b!==next?'':b.start<=mins?'Şimdi · '+duration(b.end-mins)+' kaldı':b.start-mins<=60?duration(b.start-mins)+' sonra':'Sıradaki';
  out+=telRow(b,cue,cue&&!S.run&&timerSubject(b));
  edge=Math.max(edge??0,b.end)
 }
 return out
}
function telWeek(){
 const list=inWeek().filter(matches),all7=inWeek();
 const first=Math.min(calendar.a??8,...all7.map(b=>Math.floor(b.start/60))),last=Math.max(calendar.b??23,...all7.map(b=>Math.ceil(b.end/60)));
 const unit=Math.max(27,Math.min(46,Math.floor((innerHeight-330)/(last-first)))),px=m=>(m-first*60)*unit/60;
 let out='<div class="tel-week" style="height:'+(last-first)*unit+'px;--unit:'+unit+'px"><div class="tel-axis" aria-hidden="true">';
 for(let i=first+1;i<last;i++)if((i-first)%2===0)out+='<span style="top:'+px(i*60)+'px">'+pad(i)+'</span>';
 out+='</div>';
 for(let i=0;i<7;i++){
  const date=add(week,i);
  out+='<div class="tel-col'+(date===today?' now':'')+'" data-action="goday" data-day="'+i+'">';
  for(const b of list.filter(x=>x.date===date)){
   const tall=Math.max(7,px(b.end)-px(b.start)-2),label=subjectName(b)+(topicOf(b)?', '+topicOf(b):'')+', '+days[i]+' '+when(b);
   out+='<button class="tel-block '+(isBreak(b)?'pause':b.status)+'" data-action="open" data-id="'+b.id+'" aria-label="'+esc(label)+'" style="--tone:'+color(b)+';top:'+px(b.start)+'px;height:'+tall+'px">'+(tall>=17&&!isBreak(b)?esc(b.subject.slice(0,3)):'')+'</button>'
  }
  if(date===today&&nowMin()>=first*60&&nowMin()<last*60)out+='<i style="top:'+px(nowMin())+'px"></i>';
  out+='</div>'
 }
 return out+'</div>'
}
function paintTel(){
 const {n,d,percent,list}=summary(),current=week===monday(today)&&(telView==='week'||selected===dayOf(today));
 put('#telbar','<div class="tel-weekline"><button class="icon-btn" data-action="prev" aria-label="Önceki hafta">'+ico('left')+'</button><b>'+shortDate(week)+' – '+shortDate(add(week,6))+'</b><button class="icon-btn" data-action="next" aria-label="Sonraki hafta">'+ico('right')+'</button>'+
  (current?'':'<button class="tel-today" data-action="today">Bugün</button>')+
  '<div class="switch" role="group" aria-label="Görünüm"><button data-action="telday" aria-pressed="'+(telView==='day')+'">Gün</button><button data-action="telweek" aria-pressed="'+(telView==='week')+'">Hafta</button></div></div>'+
  (n?'<button class="tel-progress" data-action="stats" aria-label="Haftalık ilerleme yüzde '+percent+'"><span><b>'+d+' / '+n+'</b> ders bitti<small>'+duration(lessonTime(list))+' plan</small><strong>%'+percent+'</strong></span><i><u style="width:'+percent+'%"></u></i></button>':''));
 let nav='';
 for(let i=0;i<7;i++){
  const date=add(week,i),work=onDay(date).filter(counts),fin=work.filter(b=>b.status==='done').length,on=telView==='day'&&selected===i;
  nav+='<button data-day="'+i+'" data-action="goday" aria-pressed="'+on+'" aria-label="'+days[i]+', '+dateName(date)+(work.length?', '+fin+' / '+work.length+' ders bitti':', boş')+'" class="miniDay '+(date===today?'thisday ':'')+(on?'picked':'')+'"><span>'+short[i]+'</span><strong>'+dateName(date,false)+'</strong><span class="tel-meter'+(work.length?'':' none')+'"><i style="width:'+(work.length?100*fin/work.length:0)+'%"></i></span></button>'
 }
 put('#days',nav);$('#days').hidden=false;$('#days').classList.toggle('in-week',telView==='week');
 const f=filter||course;
 put('#filterline',f?'<button data-action="clear">'+esc([filter?filters[filter]:'',course].filter(Boolean).join(' · '))+ico('x')+'</button>':'');
 let body;
 if(!inWeek().length)body='<div class="tel-empty"><h2>Bu hafta boş</h2><p>İlk dersini ekle ya da hazır bir programla başla.</p><button class="btn primary" data-action="add">'+ico('plus')+'Ders ekle</button>'+
  (inWeek(add(week,-7)).length?'<button class="btn" data-action="pull">'+ico('copy')+'Önceki haftayı kopyala</button>':'')+
  (week===monday(today)&&window.asistanSor?'<button class="btn" data-action="askai">'+ico('edit')+'Studora Asistan hazırlasın</button>':'')+'</div>';
 else body=telView==='week'?telWeek():telDay();
 put('#plan',body);$('.telfab').hidden=!inWeek().length
}
function setTel(v){telView=v;try{localStorage.setItem('studora.hp.tel',v)}catch{}paint(true)}
function moveDay(dir){
 if(telView==='week'){switchWeek(add(week,7*dir),selected);return}
 const i=selected+dir;if(i<0||i>6)switchWeek(add(week,7*dir),i<0?6:0);else{selected=i;paint(true)}
}
function copyYesterday(){
 const date=add(week,selected),fresh=onDay(add(date,-1)).map(b=>({...b,id:uid(),date,remindAt:0,note:'',status:''}));
 if(fresh.length)commit(all.concat(fresh),fresh.length+' kayıt kopyalandı.',date)
}
function moveTo(b,date){
 if(!b||date===b.date)return;
 const span=b.end-b.start,start=firstFree([date],b.start,span);
 if(start===null){notice('O günde boş yer yok.');return}
 change(b,{date,start,end:start+span,status:date>today?'':b.status},'Ders '+days[dayOf(date)]+' gününe taşındı · '+time(start)+'.')
}
/* Kaçan dersi bugüne, bugünküsünü yarına alır. Saat doluysa ilk boşluğa koyar. */
function moveTarget(b){
 const date=b.date<today?today:add(b.date,1);
 // Boş bir sonraki haftaya tek ders koymak, programın o hafta tekrar etmesini engeller.
 return monday(date)===monday(b.date)||inWeek(monday(date)).length?date:''
}
function postpone(b){
 const date=moveTarget(b),span=b.end-b.start,start=date?firstFree([date],b.start,span):null;
 if(start===null){notice('O günde boş yer yok.');return}
 change(b,{date,start,end:start+span,status:''},'Ders '+(date===today?'bugüne':days[dayOf(date)]+' gününe')+' alındı · '+time(start)+'.')
}
function telDetail(b){
 const sid=!S.run&&b.date===today?timerSubject(b):'',to=isBreak(b)?'':moveTarget(b);
 return (sid&&!b.status?action('timer','Sayaçta başlat','clock','btn primary wide tel-main'):'')+
  '<div class="tel-actions">'+(counts(b)&&!b.status?action('remind',b.remindAt?'Hatırlatma':'Hatırlat','bell',b.remindAt?'on':''):'')+
  (to&&b.status!=='done'?action('later',to===today?'Bugüne al':'Ertesi güne','arr',''):'')+action('edit','Düzenle','edit','')+action('copy','Kopyala','copy','')+action('delete','Sil','trash','danger')+'</div>'
}
/* Ders formu: açılır listeler yerine dokunmalık seçenekler. Kayıt mantığı aynı alanları okur. */
function telForm(){
 const group=$('#group'),kind=$('#kind'),topic=$('#topic'),fire=(el,k)=>el.dispatchEvent(new Event(k));
 const pickBox=h('div',{class:'tel-pick'}),topics=h('div',{class:'tel-topics','aria-label':'Konu önerileri'}),spans=h('div',{class:'tel-spans'});
 $('.typepair').before(pickBox);$('.typepair').hidden=true;
 $('.topicpair').after(topics);$('.pair:has(#start)').after(spans);
 const more=h('details',{class:'tel-more'},[h('summary',{text:'Soru sayısı ve not'}),$('#question').closest('.field'),$('#newnote').closest('.field')]);
 $('#popup .dialog-bottom').before(more);
 more.open=!!($('#question').value>0||$('#newnote').value);
 function drawTopics(){
  const q=topic.value.trim().toLocaleLowerCase('tr'),list=[...$('#topics').options].map(o=>o.value);
  const hit=list.filter(t=>!q||t.toLocaleLowerCase('tr').includes(q)),exact=list.some(t=>t===topic.value);
  topics.replaceChildren(...(exact?[]:hit).map(t=>h('button',{type:'button',text:t,onclick:()=>{topic.value=t;drawTopics()}})));
  topics.hidden=exact||!hit.length||$('#chapter').hidden
 }
 function draw(){
  const groups=h('div',{class:'switch'},[...group.options].map(o=>h('button',{type:'button','aria-pressed':String(o.value===group.value),text:o.textContent,onclick:()=>{group.value=o.value;fire(group,'change');topic.value='';draw()}})));
  const items=h('div',{class:'tel-kinds'},[...kind.options].map(o=>{
   const el=h('button',{type:'button','aria-pressed':String(o.value===kind.value),style:'--tone:'+color({subject:o.textContent}),onclick:()=>{if(kind.value!==o.value)topic.value='';kind.value=o.value;fire(kind,'change');draw()}});
   el.innerHTML=ico(icon({subject:o.textContent}))+esc(o.textContent);return el}));
  pickBox.replaceChildren(...(group.options.length>1?[groups]:[]),items);
  drawTopics();drawSpans();more.hidden=kind.value==='x:mola'
 }
 function drawSpans(){
  const now=readTimes().span,list=kind.value==='x:mola'?[5,10,15,20,30]:[30,45,60,90,120];
  spans.replaceChildren(...list.map(m=>h('button',{type:'button','aria-pressed':String(now===m),text:duration(m),onclick:()=>{
   const a=minutes($('#start').value);if(!Number.isFinite(a))return;
   $('#end').value=time(Math.min(1440,a+m)%1440);fire($('#end'),'input');drawSpans()}})))
 }
 topic.addEventListener('input',drawTopics);$('#subkind').addEventListener('change',drawTopics);
 for(const id of ['#start','#end'])$(id).addEventListener('input',drawSpans);
 draw()
}
function updateClock(){
 if(small.phone){paintTel();return}
 const mins=now.getHours()*60+now.getMinutes(),slots=$('.current .slots');
 if(slots){
  const top=(mins-Number(slots.dataset.first)*60)*Number(slots.dataset.step);
  slots.classList.toggle('has-now',top>=0&&top<slots.clientHeight);
  slots.style.setProperty('--at',top+'px')
 }
 const live=onDay(today).find(b=>counts(b)&&!b.status&&!(b.remindAt>Date.now())&&b.start<=mins&&b.end>mins);
 for(const el of $$('.is-live'))el.classList.remove('is-live');
 if(live)$('#plan [data-action="open"][data-id="'+live.id+'"]')?.classList.add('is-live')
}
function paint(animate=false){
 endDrag(true);
 $('main').classList.toggle('phone',small.phone);$('#telbar').hidden=!small.phone;
 if(small.phone){
  if(course&&!inWeek().some(b=>subjectName(b)===course))course='';
  paintTel();
  if(animate){const el=$('#plan');el.classList.remove('changed');void el.offsetWidth;el.classList.add('changed')}
  return
 }
 paintHero();

 $('#range').textContent=rangeOf(week,new Date(week+'T12:00').getFullYear()!==now.getFullYear()&&new Date(add(week,6)+'T12:00').getFullYear()!==now.getFullYear());
 $('#range').title=rangeOf(week,true);
 for(let name of ['time','board','agenda'])$('[data-action="'+name+'"]').setAttribute('aria-pressed',view===name);
 if(course&&!inWeek().some(b=>subjectName(b)===course))course='';
 const f=filter||course;
 $('.filter').classList.toggle('on',!!f);
 $('#filtertext').textContent=f?'Filtre ('+(Number(!!filter)+Number(!!course))+')':'Filtrele';
 const list=inWeek(),visible=list.filter(matches);
 $('#filterline').innerHTML=f?'<button data-action="clear">'+esc([filter?filters[filter]:'',course].filter(Boolean).join(' · '))+ico('x')+'</button> '+visible.length+' sonuç · İlerleme tüm haftayı kapsar.':'';
 let nav='',cols='',grid=view==='time',scale;
 let first=Math.min(calendar.a??8,...list.map(b=>Math.floor(b.start/60))),last=Math.max(calendar.b??23,...list.map(b=>Math.ceil(b.end/60)));
 // Bilgisayarda bütün gün ekrana sığar.
 scale=small.matches?1.6:Math.max(.72,Math.min(1.6,(innerHeight-338)/((last-first)*60)));
 let height=(last-first)*60*scale;
 if(grid){
   let labels='';
   for(let j=first;j<=last;j++)labels+='<span style="top:'+((j-first)*60*scale)+'px">'+pad(j)+':00</span>';
   cols='<div class="axis"><div>'+labels+'</div></div>';
 }
 for(let i=0;i<7;i++){
  let date=add(week,i),here=date===today,items=visible.filter(b=>b.date===date);
  const dots=items.filter(counts).slice(0,3).map(b=>'<i style="background:'+color(b)+'"></i>').join('');
  nav+='<button data-day="'+i+'" data-action="select" aria-pressed="'+(selected===i)+'" class="miniDay '+(here?'thisday ':'')+(selected===i?'picked':'')+'"><span>'+short[i]+'</span><strong>'+dateName(date,false)+'</strong><span class="day-dots" aria-hidden="true">'+dots+'</span></button>';
  if(view==='agenda'||(small.matches&&selected!==i))continue;
  cols+='<section class="daycol '+(here?'current':'')+'" data-col="'+i+'">'+daytitle(i);
  if(grid){
   cols+='<div class="slots" data-day="'+i+'" data-first="'+first+'" data-step="'+scale+'" style="height:'+height+'px;--unit:'+(60*scale)+'px">';
   for(let b of items){
    let len=(b.end-b.start)*scale,h=Math.max(9,len-3);
    cols+='<div style="top:'+((b.start-first*60)*scale)+'px;height:'+h+'px" class="slot '+(h<36?'tiny':h<60?'short':h<80?'medium':'')+'">'+entry(b)+'</div>';
   }
   cols+='</div>'
  }else{
   cols+='<div class="lessons">'+items.map(boardEntry).join('')+'</div>';
   if(!items.length&&(small.matches||!f))cols+='<div class="day-empty">'+(f?'Bu gün için sonuç yok.':'Henüz ders yok.')+'</div>';
  }
  cols+='<button data-action="add" data-day="'+i+'" class="addsmall" aria-label="'+days[i]+' gününe ders ekle">'+ico('plus')+'Ders ekle</button></section>';
 }
 $('#days').innerHTML=nav;$('#days').hidden=view==='agenda';
 let output=view==='agenda'?agenda(visible):'<div class="'+(grid?'gridweek':'board')+'">'+cols+'</div>';
 if((!list.length||!visible.length)&&(!grid||f))output='<div class="zero">'+ico(f?'filter':'calendar')+'<h3>'+(f?'Filtreye uygun ders yok':'Bu hafta henüz boş')+'</h3><p>'+(f?'Diğer derslerini görmek için filtreyi kaldır.':'İlk dersini ekleyerek programını oluştur.')+'</p>'+(f?'<button class="btn" data-action="clear">Filtreyi temizle</button>':'<div class="empties"><button class="btn primary" data-action="add">'+ico('plus')+'Ders ekle</button>'+(inWeek(add(week,-7)).length?'<button class="btn" data-action="pull">'+ico('copy')+'Önceki haftayı kopyala</button>':'')+'</div>')+'</div>';
 const plan=$('#plan');plan.innerHTML=output;updateClock();
 if(animate){plan.classList.remove('changed');void plan.offsetWidth;plan.classList.add('changed')}
}

const modal=$('#popup'),bubble=$('#toast');
let bounce=null,backup=null,handle=null,origin='',returnFocus=null;
function notice(msg,undo=false){
 clearTimeout(bounce);bubble.hidden=false;bubble.innerHTML=ico('check')+'<span>'+esc(msg)+'</span>'+(undo?'<button data-action="undo">Geri al</button>':'');
 bounce=setTimeout(()=>{bubble.hidden=true},undo?6000:3000);
}
function commit(next,msg,jump='',clear=false){
 backup={all,week,selected,filter,course,calendar};
 all=next;
 if(jump){week=monday(jump);selected=dayOf(jump)}
 if(clear)filter=course='';
 if(!persist())return;closeBox();paint();notice(msg,true);
 if(origin){const el=$('#plan [data-id="'+origin+'"]');el?.focus({preventScroll:true})}
}
function change(b,patch,msg){
 if(b.remindAt&&((patch.date&&patch.date!==b.date)||(patch.start!=null&&patch.start!==b.start))){
  patch.remindAt=0;msg+=' Önceki hatırlatma kaldırıldı.'
 }
 if(patch.status)patch.remindAt=0;
 commit(all.map(x=>x.id===b.id?{...x,...patch}:x),msg)}
function closeBox(){if(modal.open)modal.close();handle=null}
function show(title,html,action,symbol=''){
 if(!modal.open){returnFocus=root.activeElement;origin=returnFocus?.dataset?.id||''}
 bubble.hidden=true;handle=action;
 modal.innerHTML='<div class="inside"><div class="dialog-head"><h3 id="dialogTitle" tabindex="-1">'+(symbol?ico(symbol):'')+esc(title)+'</h3><button class="icon-btn close" data-action="close" aria-label="Kapat">'+ico('x')+'</button></div>'+html+'</div>';
 if(!modal.open)modal.showModal();
 modal.scrollTop=0;$('#dialogTitle').focus({preventScroll:true});
}
modal.addEventListener('click',ev=>{
 if(ev.target===modal){const q=modal.getBoundingClientRect();if(ev.clientX<q.left||ev.clientX>q.right||ev.clientY<q.top||ev.clientY>q.bottom)closeBox();return}
 const btn=ev.target.closest('button');if(!btn)return;
 if(btn.dataset.action==='close')return closeBox();
 if(btn.dataset.act&&handle)handle(btn.dataset.act,btn);
});
modal.addEventListener('close',()=>{if(returnFocus?.isConnected&&!modal.open)returnFocus.focus({preventScroll:true})});
function action(k,name,iconName='',cls='btn'){
 return '<button type="button" class="'+cls+'" data-act="'+k+'">'+(iconName?ico(iconName):'')+name+'</button>'
}
function row(k,ic,name,help='',extra=''){
 return '<button type="button" data-act="'+k+'" class="rowaction '+extra+'">'+ico(ic)+'<span>'+name+(help?'<small>'+help+'</small>':'')+'</span>'+ico('right')+'</button>';
}
const bottom=(label,back='Vazgeç',css='primary')=>'<div class="dialog-bottom">'+action('back',back)+action('save',label,'','btn '+css)+'</div>';
function brief(b){
 return '<div class="brief" style="--tone:'+color(b)+'"><span class="tint">'+ico(icon(b))+'</span><div><strong>'+esc(subjectName(b))+'</strong>'+(topicOf(b)?'<span>'+esc(topicOf(b))+'</span>':'')+'</div></div>'
}
function remind(b){
 if(!b||b.status||!counts(b))return;
 const start=+new Date(b.date+'T'+time(b.start));
 StudoraReminder.pick({
  title:topicOf(b)||subjectName(b),subtitle:[topicOf(b)?subjectName(b):'',dateName(b.date),when(b)].filter(Boolean).join(' · '),
  lessonStart:start,at:b.remindAt,apply:at=>{
   if(!openPage()||find(b.id)!==b||!calendar)return;
   change(b,{remindAt:at},at?'Hatırlatma · '+StudoraReminder.label(at):'Hatırlatma kaldırıldı.')
  }
 })
}
function alarms(){
 const items=all.filter(b=>b.remindAt&&!b.status).sort((a,b)=>a.remindAt-b.remindAt);
 show('Ders hatırlatmaları','<div class="rowlist">'+(items.length?items.map(b=>
  row('alarm-'+b.id,'clock',esc(subjectName(b)+(topicOf(b)?' · '+topicOf(b):'')),StudoraReminder.label(b.remindAt))).join(''):
  '<p class="desc">Dersine dokunup “Daha sonra hatırlat” seçeneğiyle bir saat belirle.</p>')+
  row('reviews','repeat','Tekrar takvimi','Konu tekrarlarını ve ertelediklerini gör')+'</div>',act=>{
   if(act==='reviews'){closeBox();go('tekrar');return}
   const b=find(act.slice(6));if(b){switchWeek(monday(b.date),dayOf(b.date));detail(b.id)}
  },'bell')
}
function detail(id){
 let b=find(id);if(!b)return;
 const pause=isBreak(b),sid=b.date===today&&!S.run?timerSubject(b):'';
 const line='<div class="meta">'+ico('calendar')+dateName(b.date)+' '+days[dayOf(b.date)]+'<em></em>'+ico('clock')+when(b)+(b.q?'<em></em>'+b.q+' soru':'')+'</div>';
 show(pause?'Mola':'Ders detayları',brief(b)+line+(!counts(b)?'<p class="desc">Bu etkinlik haftalık ilerlemeye dahil edilmez.</p>':
 '<div class="statusline"><button class="doneBtn" data-act="done" aria-pressed="'+(b.status==='done')+'">'+ico('check')+'Yaptım</button><button class="skipBtn" data-act="skipped" aria-pressed="'+(b.status==='skipped')+'">'+ico('x')+'Yapmadım</button></div>'+
 (b.status?'<button class="resetStatus" data-act="reset">'+ico('undo')+'İşareti kaldır</button>':''))+
 telDetail(b)+
 '<div class="notearea"><div class="fieldlabel"><label for="note">'+ico('notes')+(b.note?'Ders notu':'Not ekle')+'</label><small id="nsave" aria-live="polite">Otomatik kaydedilir</small></div><textarea id="note" rows="3" maxlength="2000" placeholder="Bu dersle ilgili notunu yaz…">'+esc(b.note)+'</textarea></div>',act=>{
   let original=find(id);
   if(act==='done'||act==='skipped'||act==='reset'){
     let state=act==='reset'||original.status===act?'':act;
     change(original,{status:state},state==='done'?'Ders tamamlandı.':state==='skipped'?'“Yapmadım” olarak işaretlendi.':'İşaret kaldırıldı.');
   }
   if(act==='remind')remind(original);
   if(act==='timer'){closeBox();launchTimer(sid,original.topic)}
   if(act==='later')postpone(original);
   if(act==='edit')editor(original);
   if(act==='copy')duplicate([original],'one');
   if(act==='delete')removeItem(original);
 });
 $('#note').oninput=e=>{
  const note=e.target.value;
  all=all.map(x=>x.id===id?{...x,note:note.trim()}:x);
  if(!persist())return;
  $('#nsave').textContent='Otomatik kayıt açık';
  paint();
 };
}
function removeItem(b){
 show(isBreak(b)?'Mola silinsin mi?':'Ders silinsin mi?',brief(b)+'<p class="desc">'+dateName(b.date)+' '+days[dayOf(b.date)]+' günü '+when(b)+' arasındaki kayıt'+(b.note?' ve notu':'')+' programdan kaldırılacak.</p>'+bottom('Sil','Vazgeç','remove'),a=>a==='save'?commit(all.filter(x=>x.id!==b.id),'Kayıt silindi.'):detail(b.id),'trash')
}
function stats(){
 const {n,d,m,percent}=summary();let sign=(n&&d*100%n)?' ≈ %':' = %';
 show('Haftalık ilerleme','<div class="statbox"><b>'+(n?d+' ÷ '+n+' × 100'+sign+percent:'Henüz ders yok')+'</b><p>“Yaptım” dediğin derslerin haftadaki tüm derslere oranını görüyorsun.</p></div>'+
 '<div class="breakdown"><div><i></i>Yaptım<b>'+d+'</b></div><div><i></i>Yapmadım<b>'+m+'</b></div><div><i></i>Bekliyor<b>'+(n-d-m)+'</b></div></div><p class="desc">Her ders bir kez sayılır. Molalar, süre dışı etkinlikler, dersin süresi ve program dışındaki çalışmalar yüzdeyi etkilemez. Tüm dersleri “Yaptım” olarak işaretlediğinde %100’e ulaşırsın.</p>'+action('ok','Tamam','','btn primary wide'),closeBox,'info');
}
function notes(){
 const items=inWeek().filter(b=>b.note);
 show('Notlarım','<p class="desc">'+rangeOf(week)+' · '+items.length+' not</p><div class="note-list">'+(items.map(b=>'<button data-act="'+b.id+'" class="notecard" style="--tone:'+color(b)+'"><span class="notehead">'+ico(icon(b))+esc(subjectName(b))+'<small>'+short[dayOf(b.date)]+' · '+time(b.start)+'</small></span>'+(topicOf(b)?'<b>'+esc(topicOf(b))+'</b>':'')+'<span class="notetext">'+esc(b.note)+'</span></button>').join('')||'<p class="desc">Bir dersin üzerine tıklayıp “Not ekle” alanına yazdığın notları burada görebilirsin.</p>')+'</div>',detail,'notes')
}
function choices(list,active){
 return list.map(([k,s])=>'<option value="'+esc(k)+'" '+(k===active?'selected':'')+'>'+esc(s)+'</option>').join('');
}
function filtersBox(){
 const subjects=[...new Set(inWeek().map(subjectName))].sort((a,b)=>a.localeCompare(b,'tr'));
 show('Dersleri filtrele','<div class="field"><label for="status">Durum</label><select id="status">'+choices(Object.entries(filters),filter)+'</select></div><div class="field"><label for="subject">Ders</label><select id="subject">'+choices([['','Tüm dersler'],...subjects.map(k=>[k,k])],course)+'</select></div>'+bottom('Uygula','Temizle'),a=>{
   filter=a==='save'?$('#status').value:'';course=a==='save'?$('#subject').value:'';
   let first=inWeek().find(matches);if(first&&small.matches&&!onDay(add(week,selected)).some(matches))selected=dayOf(first.date);
   closeBox();paint(true)
 },'filter')
}
function dayMenu(day){
 const list=onDay(add(week,day));
 show(dateName(add(week,day))+' '+days[day],'<div class="rowlist">'+row('new','plus','Ders ekle')+row('break','mug','Mola ekle')+(list.length?row('copy','copy','Günü kopyala','Dersleri ve molaları seçtiğin günlere ekle')+row('clear','trash','Günü temizle'):'')+'</div>',a=>{
   if(a==='clear')return clearItems(list,days[day]);
   if(a==='copy')duplicate(list,'day');
   else editor(null,day,null,a==='break')
 },'calendar')
}
function weeksMenu(){
 const items=inWeek(),previous=inWeek(add(week,-7)),current=week===monday(today),goal=lessonTime(onDay(today));
 show('Hafta seçenekleri','<div class="rowlist">'+(small.phone?row('notes','notes','Notlarım')+row('alarms','bell','Ders hatırlatmaları')+(items.length?row('filter','filter','Dersleri filtrele'):''):'')+(items.length?row('copy','copy','Haftayı kopyala','Programı başka bir haftaya aktar'):'')+(previous.length?row('pull','repeat','Önceki haftayı kopyala',rangeOf(add(week,-7))+' → '+rangeOf(week)):'')+row('pause','mug','Mola ekle')+
  row('daily','calendar','Günlük plan')+row('hours','clock','Görünen saatler',time(calendar.a*60)+' – '+time(calendar.b*60))+
  (current&&window.asistanSor?row('ai','edit','Boşlukları Studora Asistan doldursun'):'')+
  (current&&goal?row('goal','check','Günlük hedefi '+duration(goal)+' yap'):'')+
  (items.length?row('clear','trash','Haftayı temizle'):'')+
  row('stats','info','İlerleme nasıl hesaplanıyor?')+'</div>',a=>{
   if(a==='copy')duplicate(items,'week');
   if(a==='pull')duplicate(previous,'week',week);
   if(a==='notes')notes();
   if(a==='alarms')alarms();
   if(a==='filter')filtersBox();
   if(a==='pause')editor(null,selected,null,true);
   if(a==='stats')stats();
   if(a==='clear')clearItems(items,'Hafta');
   if(a==='hours')hoursBox();
   if(a==='daily'){closeBox();go('plan')}
   if(a==='ai'){closeBox();window.asistanSor('Bu haftanın programındaki boş saatlere, eksiklerime göre ders yerleştir.',true)}
   if(a==='goal'){closeBox();S.dg=Math.round(goal/6)/10;save();render();notice('Günlük hedef güncellendi.')}
 },'calendar')
}
function conflict(date,start,end,skip=''){
 return all.find(b=>b.id!==skip&&b.date===date&&b.start<end&&b.end>start)
}
function firstFree(dates,from,span,skip=''){
 const free=t=>t>=0&&t+span<=1440&&dates.every(d=>!conflict(d,t,t+span,skip));
 const ends=all.filter(b=>dates.includes(b.date)&&b.id!==skip).map(b=>b.end);
 const points=[from,480,0,...ends].sort((a,b)=>a-b);
 return points.find(x=>x>=from&&free(x))??points.find(x=>x>=480&&free(x))??points.find(free)??null;
}
function daySelector(many=true){
 return '<div class="weekpicker"><div class="step-line"><button type="button" data-act="previous" aria-label="Hedef haftayı geri al">'+ico('left')+'</button><b id="target"></b><button data-act="following" aria-label="Hedef haftayı ileri al">'+ico('right')+'</button></div><div id="pickDays"></div>'+(many?'<p class="hint">Birden fazla gün seçebilirsin.</p>':'')+'</div>'
}
function renderDays(w,selectedDays,whole=false){
 $('#target').textContent=rangeOf(w,true);
 $('#pickDays').innerHTML=short.map((s,i)=>'<button type="button" data-act="day" data-d="'+i+'" aria-label="'+dateName(add(w,i))+' '+days[i]+'" aria-pressed="'+(whole||selectedDays.has(i))+'" '+(whole?'disabled':'')+'>'+s+'<b>'+dateName(add(w,i),false)+'</b></button>').join('');
}
function pick(action,btn,selection,many){
 if(action==='day'){
  const d=Number(btn.dataset.d);
  if(many&&selection.has(d))selection.delete(d);else {if(!many)selection.clear();selection.add(d)}
 }
}
function times(start,end){
 return '<div class="pair"><div class="field"><label for="start">Başlangıç</label><input id="start" type="time" value="'+time(start)+'" required></div><div class="field"><label for="end">Bitiş <small id="len">'+duration(end-start)+'</small></label><input id="end" type="time" value="'+time(end===1440?0:end)+'" required></div></div>';
}
function readTimes(){
 const start=minutes($('#start').value),x=minutes($('#end').value),end=x===0?1440:x;
 return {start,end,span:end-start}
}
function watchTimes(check){
 let last=readTimes().span;
 $('#start').oninput=()=>{
  const a=minutes($('#start').value);
  if(Number.isFinite(a)&&last>=5&&last<=1440)$('#end').value=time(Math.min(1440,a+last)%1440);
  check()
 };
 $('#end').oninput=()=>{const t=readTimes().span;if(t>=5)last=t;check()}
}
function warn(message,at=null,span=0){
 $('#error').innerHTML=esc(message)+(at===null?'':'<button type="button" id="free">'+time(at)+' – '+time(at+span)+' saatine al</button>');
 if(at!==null)$('#free').onclick=()=>{$('#start').value=time(at);$('#end').value=time((at+span)%1440);$('#end').dispatchEvent(new Event('input'))};
 $('#popup [data-act=save]').disabled=!!message;
 return !message
}
function checkTimes(dates,skip=''){
 const {start,end,span}=readTimes();
 $('#len').textContent=span>=5?duration(span):'';
 if(!dates.length)return warn('En az bir gün seç.');
 if(!Number.isFinite(span)||span<5)return warn('Bitiş, başlangıçtan en az 5 dakika sonra olmalı.');
 for(let date of dates){
  const hit=conflict(date,start,end,skip);
  if(hit){
   const at=firstFree(dates,start,span,skip);
   return warn(dateName(date)+' '+days[dayOf(date)]+', '+when(hit)+' arası '+subjectName(hit)+' ile çakışıyor.'+(at===null?' Ortak boşluk yok. Başka bir gün veya daha kısa bir süre seç.':''),at,span)
  }
 }
 return warn('')
}
function editor(source=null,day=selected,at=null,pause=false){
 const isEdit=!!source;
 let date=source?.date||add(week,day),w=monday(date),sel=new Set([dayOf(date)]);
 const span=pause?15:60,after=onDay(date).at(-1)?.end??540;
 const start=source?.start??at??firstFree([date],after,span)??540;
 const nextStart=onDay(date).find(z=>z.start>start)?.start??1440;
 const available=[...visible(),...extras];
 if(source&& !available.some(s=>s.id===source.sid))available.push(lookup(source.sid)||{id:source.sid,g:'Ekstra',n:source.subject,t:[]});
 const initial=source?available.find(x=>x.id===source.sid):pause?lookup('x:mola'):available[0];
 const tags=[...new Set(available.map(x=>x.g))];
 const b=source||{sid:initial.id,subject:initial.n,group:initial.g,topic:'',start,end:Math.min(1440,start+span,Math.max(start+5,nextStart)),q:0,note:'',status:''};
 const kindOptions=g=>choices(available.filter(x=>x.g===g).map(x=>[x.id,x.n]),b.sid);
 const dates=()=>[...sel].sort().map(i=>add(w,i));
 const check=()=>checkTimes(dates(),source?.id);
 show(isEdit?(isBreak(b)?'Molayı düzenle':'Dersi düzenle'):(pause?'Mola ekle':'Ders ekle'),
  '<div class="pair typepair"><div class="field" id="groupwrap"><label for="group">Grup</label><select id="group">'+choices(tags.map(k=>[k,k]),initial.g)+'</select></div><div class="field"><label for="kind">Ders veya etkinlik</label><select id="kind">'+kindOptions(initial.g)+'</select></div></div>'+
  '<div class="field" id="subfield"><label for="subkind">İlgili ders</label><select id="subkind">'+choices([['','Ders seçilmedi'],...available.filter(x=>x.g!=='Ekstra').map(x=>[x.id,x.g+' · '+x.n])],b.ds)+'</select></div>'+
  '<div id="other"><div class="field"><label for="othername">Etkinlik adı</label><input id="othername" maxlength="60" value="'+esc(b.sid==='x:diger'?b.subject:'')+'" placeholder="Diğer"></div><label class="checkline"><input type="checkbox" id="count" '+(b.count!==false?'checked':'')+'>Planlanan süreye dahil et</label></div>'+
  '<div class="pair topicpair" id="chapter"><div class="field"><label for="topic">Konu veya başlık</label><input list="topics" id="topic" maxlength="100" placeholder="Örn. Üslü Sayılar" value="'+esc(b.topic)+'"><datalist id="topics"></datalist></div><div class="field"><label for="question">Soru sayısı</label><input type="number" id="question" min="0" max="9999" inputmode="numeric" placeholder="İsteğe bağlı" value="'+(b.q||'')+'"></div></div>'+
  daySelector(!isEdit)+times(b.start,b.end)+'<div class="error" id="error" role="alert"></div>'+
  '<div class="field"><label for="newnote">Not ekle</label><textarea rows="2" maxlength="2000" id="newnote" placeholder="İsteğe bağlı">'+esc(b.note)+'</textarea></div>'+bottom('Kaydet','Vazgeç'),(a,btn)=>{
   if(a==='back')return isEdit?detail(b.id):closeBox();
   if(a==='save'){
    if(!check())return;
    const {start,end}=readTimes(),sid=$('#kind').value,br=sid==='x:mola',group=$('#group').value;
    const subject=sid==='x:diger'?$('#othername').value.trim()||'Diğer':$('#kind').selectedOptions[0].textContent;
    const ds=related(sid)?$('#subkind').value:'',count=sid!=='x:diger'||$('#count').checked;
    const q=br?0:Number($('#question').value),topic=br?'':$('#topic').value.trim(),note=$('#newnote').value.trim();
    if(!br&&!$('#question').checkValidity())return $('#question').reportValidity();
    const keepAlarm=source?.remindAt&&sid===source.sid&&count&&dates()[0]===source.date&&start===source.start;
    const fresh=dates().map(date=>({date,remindAt:keepAlarm?source.remindAt:0,id:source?.id||uid(),group,subject,sid,ds,count,q,topic,note,status:br||!count||sid!==b.sid||monday(date)!==monday(b.date)?'':b.status,start,end,raw:b.raw}));
    commit([...all.filter(x=>x.id!==source?.id),...fresh],isEdit?(source.remindAt&&!keepAlarm?'Ders güncellendi. Önceki hatırlatma kaldırıldı.':'Değişiklikler kaydedildi.'):(br?'Mola eklendi.':fresh.length+' ders eklendi.'),fresh[0].date,true);
    return
   }
   if(a==='previous'||a==='following')w=add(w,a==='previous'?-7:7);
   pick(a,btn,sel,!isEdit);renderDays(w,sel);check()
 });
 function updateType(){
  const sid=$('#kind').value;
  $('#chapter').hidden=sid==='x:mola';$('#subfield').hidden=!related(sid);$('#other').hidden=sid!=='x:diger';
  const sub=lookup(related(sid)?$('#subkind').value:sid);
  $('#topics').innerHTML=(sub?.t||[]).map(t=>'<option value="'+esc(t)+'"></option>').join('')
 }
 $('#group').onchange=()=>{$('#kind').innerHTML=kindOptions($('#group').value);updateType()};
 $('#kind').onchange=$('#subkind').onchange=updateType;
 updateType();renderDays(w,sel);watchTimes(check);check();telForm();
}
function duplicate(items,mode,destination){
 if(!items.length)return;
 const b=items[0],one=mode==='one',whole=mode==='week',sel=new Set();
 let w=destination||(whole?add(week,7):week);
 
 const dates=()=>[...sel].sort().map(i=>add(w,i));
 function copies(){
  if(whole)return items.map(item=>({...item,date:add(w,dayOf(item.date))}));
  return dates().flatMap(date=>items.map(item=>({...item,date})))
 }
 function check(){
  if(!whole&&!sel.size){
   warn('');$('#popup [data-act=save]').disabled=true;
   if(one){const {span}=readTimes();$('#len').textContent=span>=5?duration(span):''}
   if(!one)$('#copycount').textContent='';
   return false
  }
  if(one)return checkTimes(dates());
  $('#copycount').textContent='';
  const list=copies(),hits=list.filter(x=>conflict(x.date,x.start,x.end));
  if(!list.length)return warn('Kopyalamak için en az bir gün seç.');
  if(list.length===hits.length)return warn('Bu saatler dolu. Başka bir '+(whole?'hafta':'gün')+' seç.');
  $('#copycount').textContent=(list.length-hits.length)+' kayıt eklenecek.'+(hits.length?' Çakışan '+hits.length+' kayıt atlanacak.':'');
  return warn('')
 }
 const copyTitle=one?(isBreak(b)?'Molayı kopyala':'Dersi kopyala'):whole?'Haftayı kopyala':'Günü kopyala';
 show(copyTitle,
  (one?brief(b):'<p class="desc">'+(whole?rangeOf(monday(b.date)):dateName(b.date)+' '+days[dayOf(b.date)])+' · '+items.length+' kayıt</p>')+
  daySelector(!whole).replace('Birden fazla gün seçebilirsin.','Kopyalamak istediğin günleri seç.')+(one?times(b.start,b.end):'<div class="desc" id="copycount"></div>')+
  '<div class="error" id="error" role="alert"></div>'+
  (items.some(x=>x.note)?'<label class="checkline"><input id="copynote" type="checkbox">'+(one?'Notu da kopyala':'Notları da kopyala')+'</label>':'')+
  '<p class="desc copydesc">Kopyalanan dersler “Bekliyor” durumunda başlar. Hatırlatmalar kopyalanmaz.</p>'+bottom('Kopyala'),(a,btn)=>{
   if(a==='back')return one?detail(b.id):closeBox();
   if(a==='save'){
    if(!check())return;
    let list=copies(),notes=$('#copynote')?.checked;
    if(one){
     const {start,end}=readTimes();
     list=list.map(x=>({...x,start,end}))
    }
    const fresh=list.filter(x=>!conflict(x.date,x.start,x.end)).map(x=>({...x,id:uid(),remindAt:0,note:notes?x.note:'',status:''}));
    if(fresh.length)commit(all.concat(fresh),fresh.length+' kayıt kopyalandı.',fresh[0].date,true);
    return
   }
   if(a==='previous'||a==='following')w=add(w,a==='previous'?-7:7);
   pick(a,btn,sel,true);renderDays(w,sel,whole);check()
  },'copy');
 renderDays(w,sel,whole);
 if(one)watchTimes(check);check();
}
function switchWeek(w,i=0){week=w;selected=i;course=filter='';paint(true)}
root.addEventListener('click',e=>{
 if(modal.open||modal.contains(e.target))return;
 let el=e.target.closest('[data-action]');
 if(!el){
   const slot=e.target.closest('.slots');
   if(slot&&!e.target.closest('.slot')){
    let start=+slot.dataset.first*60+Math.floor((e.clientY-slot.getBoundingClientRect().top)/Number(slot.dataset.step)/5)*5;
    editor(null,Number(slot.dataset.day),Math.min(start,1435))
   }
   return
 }
 const act=el.dataset.action,day=el.hasAttribute('data-day')?+el.dataset.day:selected;
 if(act==='home')return go('home');
 if(act==='daily')return go('plan');
 if(act==='telday'||act==='telweek')return setTel(act==='telday'?'day':'week');
 if(act==='goday'){selected=day;return setTel('day')}
 if(act==='fill')return editor(null,selected,+el.dataset.at);
 if(act==='yesterday')return copyYesterday();
 if(act==='askai')return window.asistanSor('Bu haftayı benim için planla.',true);
 if(act==='start'){const b=find(el.dataset.id);return b&&launchTimer(timerSubject(b),b.topic)}
 if(act==='open')detail(el.dataset.id);
 if(act==='day')dayMenu(day);
 if(act==='stats')stats();
 if(act==='notes')notes();
 if(act==='alarms')alarms();
 if(act==='remind')remind(find(el.dataset.id));
 if(act==='complete'){
  const b=find(el.dataset.id);
  if(b&&counts(b)){
   const done=b.status==='done';change(b,{status:done?'':'done'},done?'İşaret kaldırıldı.':'Ders tamamlandı.');
   $('#plan [data-action="complete"][data-id="'+b.id+'"]')?.focus({preventScroll:true})
  }
 }
 if(act==='add')editor(null,day);
 if(act==='more')weeksMenu();
 if(act==='pull')duplicate(inWeek(add(week,-7)),'week',week);
 if(act==='filter')filtersBox();
 if(act==='clear'){filter=course='';paint(true)}
 if(act==='select'){selected=day;paint(true)}
 if(act==='prev'||act==='next')switchWeek(add(week,act==='next'?7:-7),selected);
 if(act==='today'){
  now=new Date();today=dateKey(now);switchWeek(monday(today),dayOf(today));
  const el=$('.daycol.current .daytitle,.agenda-day.is-today .agenda-head');
  if(view==='agenda')el?.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'instant':'smooth'});
  if(el&&!matchMedia('(prefers-reduced-motion:reduce)').matches)el.animate([{background:'#b798ff30'},{background:'transparent'}],{duration:780});
 }
 if(act==='time'||act==='board'||act==='agenda'){view=act;try{localStorage.setItem('studora.hp.layout',view)}catch{}paint(true)}
 if(act==='undo'&&backup){
  ({all,week,selected,filter,course,calendar}=backup);backup=null;if(!persist())return;paint();notice('Değişiklik geri alındı.')
 }
});
let touch;
$('#plan').addEventListener('touchstart',e=>{if(small.matches)e.stopPropagation();touch=(small.phone||view!=='agenda')&&small.matches&&e.touches.length===1?e.touches[0]:null},{passive:true});
$('#plan').addEventListener('touchend',e=>{
 if(!touch)return;e.stopPropagation();
 const t=e.changedTouches[0],dx=t.clientX-touch.clientX,dy=t.clientY-touch.clientY;touch=null;
 if(Math.abs(dx)<52||Math.abs(dx)<Math.abs(dy)*1.65)return;
 if(small.phone){moveDay(-Math.sign(dx));return}
 selected=Math.max(0,Math.min(6,selected-Math.sign(dx)));paint(true)
},{passive:true});

function clearItems(rows,label){
 show(label+' temizlensin mi?','<p class="desc">'+rows.length+' kayıt, notlarıyla birlikte kaldırılacak.</p>'+bottom('Temizle','Vazgeç','remove'),
 a=>a==='save'?commit(all.filter(b=>!rows.includes(b)),'Program güncellendi.'):closeBox(),'trash')
}
function hoursBox(){
 let h=calendar;
 show('Görünen saatler','<div class="pair"><div class="field"><label for="fromH">Başlangıç</label><select id="fromH">'+choices(Array.from({length:24},(_,i)=>[i,pad(i)+':00']),h.a)+'</select></div><div class="field"><label for="toH">Bitiş</label><select id="toH">'+choices(Array.from({length:24},(_,i)=>[i+1,pad(i+1)+':00']),h.b)+'</select></div></div><p class="desc">Derslerin seçtiğin aralığın dışına taşarsa tüm derslerini görebilmen için aralık genişler.</p><div class="error" id="error"></div>'+bottom('Kaydet'),a=>{
  if(a==='back')return closeBox();
  const x=+$('#fromH').value,y=+$('#toH').value;if(x>=y){$('#error').textContent='Bitiş başlangıçtan sonra olmalı.';return}
  calendar={...calendar,a:x,b:y};if(!persist())return;closeBox();view='time';if(small.phone)setTel('week');else paint(true)
 },'clock')
}
function launchTimer(sid,tp){
 if(!sid||!S||S.run)return;
 go('calisma');
 setTimeout(()=>{
  const sel=document.getElementById('tsub'),subject=lookup(sid),ti=tp&&subject?subject.t.indexOf(tp):-1;
  if(!S||S.run||!sel||![...sel.options].some(o=>o.value===sid))return;
  sel.value=sid;sel.dispatchEvent(new Event('change',{bubbles:true}));
  document.getElementById('tgo')?.click();
  if(S.run&&S.rs===sid&&ti>=0){S.rt=sid+'.'+ti;save();clock();if(S.room&&window.rmPushPres)rmPushPres()}
 },420)
}
(window.fyExtra=window.fyExtra||[]).push(()=>{
 if(!S||S.hp?.v!==2||!Array.isArray(S.hp.c))return null;
 const d=new Date(),key=dateKey(d),w=monday(key),t=d.getHours()*60+d.getMinutes(),ids=new Set();
 const list=S.hp.c.filter(x=>x&&x.d===dayOf(key)).map(x=>decode(x,w,ids)).filter(b=>counts(b)&&!b.status&&b.end>t&&!(b.remindAt>Date.now()&&b.start<=t)).sort(order);
 const b=list[0];if(!b)return null;
 const active=b.start<=t,sid=active&&!S.run&&timerSubject(b);
 return {ic:'target',c:'#4c6ef5',w:7.2,t:(active?'Şimdi ':time(b.start)+' ')+b.subject,
  s:list[1]?'Sonra '+time(list[1].start)+' '+list[1].subject:'Bugünün son dersi',a:sid?'Başlat':'Programı aç',
  go:sid?()=>launchTimer(sid,b.topic):()=>go('hafta')}
});
// Masaüstünde yan menüyü dışarıda bırakarak gerçek kullanılabilir genişliği izle.
new ResizeObserver(()=>{
 if(!S||!openPage()||!host.clientWidth)return;
 if(!calendar){refresh(true);return}
 const next=host.clientWidth<960,phone=host.clientWidth<676;
 if(small.matches!==next||small.phone!==phone){
  for(const id of ['#telbar','#days','#filterline','#plan'])$(id)._html=null;
  small.matches=next;small.phone=phone;
  if(!phone&&!art){art=true;try{drawWinter()}catch(e){console.warn('Haftalık program görseli',e)}}
  paint()
 }
}).observe(host);
// Saatler görünümünde boşluklar beş dakikaya oturur. Dokunmada önce uzun basma beklenir.
let drag=null, suppressUntil=0;
const boardNode=$('#plan');
function endDrag(cancel){
 const d=drag;if(!d)return;
 clearTimeout(d.hold);drag=null;
 if(d.el.hasPointerCapture(d.pointer))d.el.releasePointerCapture(d.pointer);
 if(!d.active)return;
 touch=null;suppressUntil=performance.now()+350;
 d.slot.classList.remove('moving');d.ghost.remove();
 if(cancel||!d.to||!openPage())return;
 const {date,start,end}=d.to;
 if(start===d.b.start&&end===d.b.end&&date===d.b.date)return;
 if(conflict(date,start,end,d.b.id)){notice('Bu saat dolu. Dersin yeri değişmedi.');return}
 if(find(d.b.id)!==d.b)return;
 change(d.b,{date,start,end},d.size?'Ders süresi güncellendi.':'Ders taşındı.')
}
boardNode.addEventListener('pointerdown',e=>{
 const el=e.target.closest('.slot button[data-id]');
 if(!el||!e.isPrimary||e.button!==0||drag)return;
 const b=find(el.dataset.id);if(!b)return;
 const rect=el.getBoundingClientRect(),slot=el.closest('.slot');
 const d=drag={b,el,slot,pointer:e.pointerId,x:e.clientX,y:e.clientY,offset:e.clientY-rect.top,
  ready:e.pointerType!=='touch',size:rect.height>35&&rect.bottom-e.clientY<=10};
 if(!d.ready)d.hold=setTimeout(()=>{d.ready=true},350);
});
boardNode.addEventListener('pointermove',e=>{
 const d=drag;if(!d||d.pointer!==e.pointerId)return;
 if(!d.active){
  if(Math.hypot(e.clientX-d.x,e.clientY-d.y)<7)return;
  if(!d.ready){endDrag(true);return}
  d.active=true;touch=null;
  d.el.setPointerCapture(d.pointer);d.slot.classList.add('moving');
  d.ghost=document.createElement('div');d.ghost.className='move-preview';
 }
 const node=d.size?d.slot.parentNode:root.elementFromPoint(e.clientX,e.clientY)?.closest('.slots');
 if(!node){d.to=null;d.ghost.remove();return}
 const rect=node.getBoundingClientRect(),scale=+node.dataset.step,first=+node.dataset.first*60,last=first+Math.round(rect.height/scale);
 const date=add(week,+node.dataset.day),span=d.b.end-d.b.start;
 const m=first+Math.round((e.clientY-rect.top-(d.size?0:d.offset))/(5*scale))*5;
 const start=d.size?d.b.start:Math.min(last-span,Math.max(first,m));
 const end=d.size?Math.min(last,Math.max(start+5,m)):start+span;
 d.to={date,start,end};
 const z=d.ghost;
 z.style.top=(start-first)*scale+'px';z.style.height=Math.max(10,(end-start)*scale-2)+'px';
 z.textContent=when(d.to);z.classList.toggle('busy',!!conflict(date,start,end,d.b.id));
 if(z.parentNode!==node)node.append(z)
});
boardNode.addEventListener('pointerup',e=>{if(drag?.pointer===e.pointerId)endDrag(false)});
boardNode.addEventListener('pointercancel',()=>endDrag(true));
boardNode.addEventListener('pointerleave',()=>{if(drag&&!drag.active)endDrag(true)});
boardNode.addEventListener('contextmenu',e=>{if(drag)e.preventDefault()});
boardNode.addEventListener('click',e=>{if(e.detail&&performance.now()<suppressUntil){e.preventDefault();e.stopImmediatePropagation()}},true);
// Panoda dersi başka güne sürükle. Saat doluysa o günün ilk boşluğuna yerleşir.
let carried='';
const dropCol=e=>carried&&e.target.closest?.('.daycol');
const clearDrop=()=>$$('.drop-here').forEach(x=>x.classList.remove('drop-here'));
boardNode.addEventListener('dragstart',e=>{
 const el=e.target.closest?.('[data-drag]');if(!el)return;
 carried=el.dataset.drag;e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain','');requestAnimationFrame(()=>el.classList.add('carried'))
});
boardNode.addEventListener('dragover',e=>{const c=dropCol(e);if(!c)return;e.preventDefault();if(!c.classList.contains('drop-here')){clearDrop();c.classList.add('drop-here')}});
boardNode.addEventListener('drop',e=>{const c=dropCol(e);if(!c)return;e.preventDefault();const b=find(carried);carried='';clearDrop();moveTo(b,add(week,+c.dataset.col))});
boardNode.addEventListener('dragend',()=>{carried='';clearDrop();$$('.carried').forEach(x=>x.classList.remove('carried'))});
let fit;
addEventListener('resize',()=>{clearTimeout(fit);fit=setTimeout(()=>{if(S&&calendar&&openPage()&&!modal.open&&!drag)paint()},160)});
addEventListener('blur',()=>endDrag(true));
addEventListener('keydown',e=>{if(e.key==='Escape')endDrag(true)});

StudoraReminder.weekly(()=>{
 const hp=S.hp;
 if(hp?.v!==2||!Array.isArray(hp.c))return [];
 const result=[];
 for(const batch of [hp.c,...Object.values(hp.otherWeeks||{})]){
  if(!Array.isArray(batch))continue;
  for(const b of batch){
   if(!b?.remindAt||b.result||!b.i||b.s==='x:mola'||(b.s==='x:diger'&&b.count===false))continue;
   const name=[lookup(b.s)?.n||b.nm||'Ders',b.tp].filter(Boolean).join(' · ');
   result.push({kind:'lesson',id:b.i,at:b.remindAt,name})
  }
 }
 return result
},id=>{
 const visit=()=>{
  if(!openPage()||!S)return;
  refresh();const b=find(id);
  if(b){switchWeek(monday(b.date),dayOf(b.date));detail(b.id)}
 };
 if(openPage())visit();
 else{addEventListener('hashchange',visit,{once:true});go('hafta')}
});
document.addEventListener('studora:reminder',()=>{
 if(!openPage())return;
 refresh();if(!modal.open){now=new Date();paintHero();updateClock()}
});
const oldRender=render;
render=function(){try{refresh()}catch(e){console.warn('Haftalık program',e)}return oldRender.apply(this,arguments)};
addEventListener('hashchange',()=>{
 endDrag(true);if(openPage())refresh(true);
 else {closeBox();bubble.hidden=true;backup=null}
});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(()=>{if(S){refresh();if(openPage()&&!modal.open){now=new Date();paintHero();updateClock()}}},30000);
refresh(true);
})();
