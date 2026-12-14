/* Studora: kronometre temaları (Orman, Kar). Seçim S.swt içinde saklanır. */
(()=>{
const THEMES=[['k','✨ Klasik'],['w','❄️ Kar'],['g','🌙 Gece'],['s','🌸 Sakura'],['l','📚 Kütüphane'],['a','🌌 Kuzey Işıkları']];
/* sabit tohumlu rastgele: sahne her açılışta aynı görünür */
let seed=7;const R=(a,b)=>a+(seed=seed*16807%2147483647)/2147483647*(b-a);
const n1=v=>v.toFixed(1);
const svg=(vb,body,cls,par)=>'<svg class="'+cls+'" viewBox="'+vb+'" preserveAspectRatio="'+(par||'xMidYMax slice')+'" aria-hidden="true">'+body+'</svg>';
const pine=(x,y,s,c,snow)=>{const tier=(t,w,b)=>'M'+n1(x)+' '+n1(y-s*t)+'L'+n1(x+s*w)+' '+n1(y-s*b)+'Q'+n1(x)+' '+n1(y-s*(b+.09))+' '+n1(x-s*w)+' '+n1(y-s*b)+'Z';
  return '<path fill="'+c+'" d="'+tier(1,.2,.62)+tier(.8,.27,.36)+tier(.58,.34,.08)+'M'+n1(x-s*.035)+' '+n1(y-s*.12)+'h'+n1(s*.07)+'V'+n1(y+2)+'h'+n1(-s*.07)+'Z"/>'+(snow?'<path fill="'+snow+'" d="'+tier(1,.11,.8)+tier(.8,.13,.6)+tier(.58,.15,.37)+'"/>':'')};
const row=(y,a,b,step,c,snow)=>{let o='';for(let x=-10;x<920;x+=step*R(.7,1.3))o+=pine(x,y+R(-6,6),R(a,b),c,snow);return o};
const hill=(y,c)=>'<path fill="'+c+'" d="M0 '+y+'Q150 '+(y-34)+' 320 '+(y-6)+'T620 '+(y-10)+'T900 '+(y-14)+'V360H0Z"/>';
const dots=(n,cls,sz,dur)=>Array.from({length:n},()=>'<i class="'+cls+'" style="left:'+n1(R(1,98))+'%;--s:'+n1(R(...sz))+'px;--y:'+n1(R(30,88))+'%;--x:'+n1(R(-40,40))+'px;animation-duration:'+n1(R(...dur))+'s;animation-delay:-'+n1(R(0,dur[1]))+'s"></i>').join('');

function forest(){seed=7;
  return svg('0 0 900 360',
    '<path fill="#6fa596" opacity=".75" d="M0 270L120 170L210 232L330 150L450 240L590 165L700 228L800 160L900 225V360H0Z"/>'+
    row(272,40,66,19,'#4c8a72')+hill(278,'#4c8a72')+'<rect y="246" width="900" height="34" fill="url(#mist)"/>'+
    row(306,54,90,30,'#2c6b4c')+hill(310,'#2c6b4c')+hill(330,'#1d5136')+
    pine(286,348,128,'#143d2a')+pine(322,352,76,'#1a4a31')+pine(586,352,92,'#1a4a31')+pine(622,348,142,'#143d2a')+
    row(372,60,120,120,'#0f3022')+hill(350,'#123826')+
    '<defs><linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#eafff0" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>','sw-land')+
    '<div class="sw-rays"></div><div class="sw-grow" id="sw-grow">'+svg('-45 0 90 104',pine(0,100,100,'#55c46f'),'','xMidYMax meet')+'</div>'+
    dots(9,'sw-leaf',[7,12],[9,16])+dots(14,'sw-fly',[3,5],[4,9]);
}
function winter(){seed=11;
  const fir=(x,y,s,c,sn)=>{let o='<path fill="#2a1d24" d="M'+n1(x-s*.03)+' '+n1(y-s*.12)+'h'+n1(s*.06)+'V'+y+'h'+n1(-s*.06)+'Z"/>';
    [[1,.17,.66],[.8,.24,.42],[.6,.31,.08]].forEach(([top,hw,bot])=>{const ty=y-s*top,by=y-s*bot,W=s*hw,H=by-ty;
      o+='<path fill="'+c+'" d="M'+x+' '+n1(ty)+'Q'+n1(x+W*.3)+' '+n1(ty+H*.65)+' '+n1(x+W)+' '+n1(by)+'Q'+x+' '+n1(by-s*.06)+' '+n1(x-W)+' '+n1(by)+'Q'+n1(x-W*.3)+' '+n1(ty+H*.65)+' '+x+' '+n1(ty)+'Z"/>'+
         '<path fill="'+sn+'" d="M'+x+' '+n1(ty)+'Q'+n1(x+W*.24)+' '+n1(ty+H*.5)+' '+n1(x+W*.66)+' '+n1(ty+H*.76)+'Q'+n1(x+W*.3)+' '+n1(ty+H*.56)+' '+n1(x+W*.1)+' '+n1(ty+H*.72)+'Q'+n1(x-W*.14)+' '+n1(ty+H*.5)+' '+n1(x-W*.66)+' '+n1(ty+H*.76)+'Q'+n1(x-W*.24)+' '+n1(ty+H*.5)+' '+x+' '+n1(ty)+'Z"/>'});return o};
  const line=(a,b,y,c,sn)=>{let o='';for(let x=a;x<b;x+=R(11,18))o+=fir(Math.round(x),Math.round(y+R(-3,3)),R(22,38),c,sn);return o};
  const peak=(x,y,wd)=>'<path fill="#7d9cca" d="M'+(x-wd)+' 150L'+x+' '+y+'L'+(x+wd)+' 150Z"/><path fill="#5f80b4" d="M'+x+' '+y+'L'+(x+wd)+' 150H'+(x+wd*.2)+'Z"/>'+
    '<path fill="#f7fbff" d="M'+x+' '+y+'L'+n1(x+wd*.34)+' '+n1(y+(150-y)*.34)+'l'+n1(-wd*.1)+' -5l'+n1(-wd*.08)+' 12l'+n1(-wd*.14)+' -10l'+n1(-wd*.12)+' 11l'+n1(-wd*.1)+' -12l'+n1(-wd*.14)+' 4Z"/><path fill="#c5d8f2" d="M'+x+' '+y+'L'+n1(x+wd*.34)+' '+n1(y+(150-y)*.34)+'l'+n1(-wd*.1)+' -5l'+n1(-wd*.08)+' 12l'+n1(-wd*.1)+' -8Z"/>';
  const cabin='<g transform="translate(532 112)"><ellipse cx="34" cy="52" rx="60" ry="9" fill="#ffcf6e" opacity=".35"/><path fill="#7a4a35" d="M4 24h60v30H4z"/><path stroke="#5c3526" stroke-width="1.500" d="M4 32h60M4 40h60M4 48h60"/><path fill="#5c3526" d="M46 2h9v18h-9z"/><path fill="#fff" d="M44 0h13v4H44z"/><path fill="#8a553d" d="M2 27L34 5L66 27Z"/><path fill="#fff" d="M-6 28Q14 16 34 0Q54 16 74 28Q68 33 62 28L34 9L6 28Q0 33-6 28Z"/>'+
    '<path class="sw-lit" fill="#ffd36b" d="M11 32h13v12H11zM44 32h13v12H44z"/><path stroke="#7a4a35" stroke-width="1.500" d="M17.500 32v12M11 38h13M50.500 32v12M44 38h13"/><path fill="#3f241b" d="M29 36h10v18H29z"/><circle cx="34" cy="31" r="4" fill="none" stroke="#2f7a55" stroke-width="2.500"/><circle cx="34" cy="35" r="1.500" fill="#e0485a"/></g>';
  const man='<g transform="translate(372 166)"><ellipse cy="17" rx="22" ry="4" fill="#8fa9d2" opacity=".5"/><g fill="#fff"><circle cy="4" r="14"/><circle cy="-16" r="9.500"/></g><path stroke="#d93a52" stroke-width="5" stroke-linecap="round" fill="none" d="M-8-8Q0-5 8-8M5-7l4 11"/><path fill="#1f2b47" d="M-9-25h18v3H-9zM-6-36h12v11H-6z"/><path fill="#d93a52" d="M-6-28h12v3H-6z"/><g fill="#1f2b47"><circle cx="-3.500" cy="-18" r="1.300"/><circle cx="3" cy="-18" r="1.300"/><circle cy="0" r="1.500"/><circle cy="7" r="1.500"/></g><path fill="#ff9436" d="M0-15l11 2.500l-11 1.500Z"/><path stroke="#5b3a29" stroke-width="2" stroke-linecap="round" fill="none" d="M-13 0L-26-10m6 4l-1-7M13 0l13-10m-6 4l7 0"/></g>';
  const lights=[[500,146],[508,143],[516,146]].map(([x,y],i)=>'<circle class="sw-wink" cx="'+x+'" cy="'+y+'" r="2" fill="'+['#ff6b6b','#ffd36b','#6ee7b7'][i]+'" style="animation-delay:-'+i+'s"/>').join('');
  return '<div class="sw-aur"></div><div class="sw-wmoon"></div>'+scatter(30,'sw-star',2,46,[1,2.4],[2.5,6])+'<i class="sw-shoot"></i>'+
   base(peak(230,70,120)+peak(690,58,150)+peak(350,84,95)+peak(450,46,125)+peak(575,88,90)+
   '<path fill="#b9cdea" d="M0 140Q120 118 250 138T470 134T700 130T900 136V190H0Z"/>'+line(-5,910,144,'#3d6391','#dceafa')+
   '<path fill="#d9e8fb" d="M0 150Q130 132 290 152T560 148T900 146V190H0Z"/>'+
   fir(150,170,78,'#1f4a6b','#fff')+fir(188,174,52,'#285a7e','#f2f8ff')+fir(726,172,86,'#1f4a6b','#fff')+fir(768,170,54,'#285a7e','#f2f8ff')+
   fir(306,172,108,'#17395a','#fff')+fir(336,166,62,'#24527a','#f2f8ff')+cabin+fir(520,158,44,'#1f4a6b','#fff')+lights+fir(628,178,96,'#17395a','#fff')+
   '<path fill="#eef6ff" d="M0 172Q150 156 330 174T640 172T900 168V190H0Z"/>'+
   '<ellipse cx="452" cy="176" rx="50" ry="8" fill="#9fc3ea"/><path stroke="#fff" stroke-width="1.500" stroke-linecap="round" opacity=".85" d="M420 175h22M456 179h28M470 173h10"/>'+man+
   '<g fill="#8fa9d2" opacity=".55"><ellipse cx="540" cy="172" rx="3" ry="1.500"/><ellipse cx="531" cy="177" rx="3" ry="1.500"/><ellipse cx="520" cy="175" rx="3" ry="1.500"/><ellipse cx="511" cy="181" rx="3" ry="1.500"/></g>')+
   '<i class="sw-puff" style="animation-delay:0s"></i><i class="sw-puff" style="animation-delay:-1.6s"></i><i class="sw-puff" style="animation-delay:-3.2s"></i>'+
   dots(26,'sw-sn',[2,3.5],[11,18])+dots(16,'sw-sn',[4,6],[8,12])+dots(8,'sw-flake',[9,16],[9,15])+dots(3,'sw-sn near',[8,11],[6,8]);
}
/* ---- yeni sahneler ---- */
/* alt manzara: sabit yükseklik, ortası her ekran genişliğinde görünür (telefonda x≈285-615) */
const base=body=>svg('0 0 900 190',body,'sw-base');
const scatter=(n,cls,ya,yb,sz,dur,k)=>Array.from({length:n},(_,i)=>'<i class="'+cls+(k?' v'+(i%k):'')+'" style="left:'+n1(R(1,98))+'%;--y:'+n1(R(ya,yb))+'%;--s:'+n1(R(...sz))+'px;--x:'+n1(R(-30,30))+'px;animation-duration:'+n1(R(...dur))+'s;animation-delay:-'+n1(R(0,dur[1]))+'s"></i>').join('');
const wave=(Y,amp,len,c,cls)=>{const top=4;let d='M0 '+(top+amp)+' Q'+len/4+' '+top+' '+len/2+' '+(top+amp);for(let k=2;k<=1800/(len/2);k++)d+=' T'+(len/2*k)+' '+(top+amp);
  return '<svg class="sw-wave '+cls+'" style="top:'+Y+'px" viewBox="0 0 1800 300" preserveAspectRatio="none" aria-hidden="true"><path fill="'+c+'" d="'+d+'V300H0Z"/></svg>'};
function night(){seed=31;
  const stars=scatter(46,'sw-star',2,60,[1,2.4],[2.5,6])+scatter(7,'sw-star big',4,40,[7,11],[3,7]);
  const ripple=Array.from({length:11},(_,i)=>{const w=R(10,46)*(1-i/18),y=150+i*3.7;return '<rect class="sw-rip" x="'+n1(522-w/2+R(-7,7))+'" y="'+n1(y)+'" width="'+n1(w)+'" height="1.6" rx=".8" fill="#ffefc2" style="animation-delay:-'+n1(R(0,4))+'s"/>'}).join('');
  const forestline=(a,b,c)=>{let o='';for(let x=a;x<b;x+=R(9,15))o+=pine(x,150,R(16,34),c);return o};
  return '<div class="sw-milky"></div><div class="sw-moon"></div>'+stars+'<i class="sw-shoot"></i><i class="sw-shoot s2"></i>'+
   base('<defs><linearGradient id="gLake" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#3b3f8f"/><stop offset="1" stop-color="#0a0e2c"/></linearGradient></defs>'+
   '<path fill="#3a3687" d="M0 120L90 78L170 116L285 52L365 112L430 86L505 122L590 58L680 114L770 70L900 118V190H0Z"/>'+
   '<path fill="none" stroke="#b9b4ff" stroke-opacity=".55" stroke-width="1.4" d="M90 78l26 12M285 52l30 22M590 58l28 18M770 70l30 16"/>'+
   '<path fill="#252769" d="M0 136Q110 96 220 128T440 134T660 122T900 130V190H0Z"/>'+
   '<rect y="146" width="900" height="44" fill="url(#gLake)"/>'+ripple+
   forestline(-5,392,'#121848')+forestline(588,910,'#121848')+
   '<path fill="#0c1138" d="M0 146H380Q404 148 418 156Q330 168 260 190H0ZM900 146H590Q560 150 548 160Q610 170 650 190H900Z"/>'+
   '<g transform="translate(316 128)"><path fill="#171b4a" d="M0 16h40v22H0z"/><path fill="#090c28" d="M-5 18L20 0L45 18Z"/><path class="sw-lit" fill="#ffc94d" d="M7 22h9v9H7zM24 22h9v9h-9z"/></g>'+
   pine(294,176,82,'#080b24')+pine(372,170,44,'#080b24')+pine(600,180,96,'#080b24')+pine(578,184,52,'#0a0e2c'))+
   scatter(9,'sw-fly',68,92,[2,3.5],[4,8]);
}
function rain(){seed=41;
  return scatter(16,'sw-bk',40,92,[22,60],[5,10],4)+scatter(46,'sw-rain',-10,60,[1,2],[0.7,1.5])+
   svg('0 0 900 360','<path fill="#0a0e1a" fill-rule="evenodd" d="M0 0h900v360H0zM16 16v300h868V16z"/><path fill="#0a0e1a" d="M447 16h6v300h-6zM16 160h868v6H16z"/><path fill="#1a1410" d="M0 316h900v44H0z"/><path fill="#2a2018" d="M0 316h900v5H0z"/>','sw-land')+
   scatter(22,'sw-drop',14,80,[5,10],[8,16])+
   '<div class="sw-mug"><svg viewBox="0 0 60 50" aria-hidden="true"><path fill="#e8e1d6" d="M6 14h38v20a12 12 0 0 1-12 12H18A12 12 0 0 1 6 34Z"/><path fill="none" stroke="#e8e1d6" stroke-width="5" d="M44 20h5a6 6 0 0 1 0 14h-5"/><path fill="#6b3f26" d="M8 16h34v4H8z"/></svg><i class="sw-steam"></i><i class="sw-steam b"></i></div>';
}
function ocean(){seed=51;
  return '<div class="sw-sun"></div>'+scatter(26,'sw-glint',56,84,[3,7],[2,5])+
   wave(206,8,300,'#46c3cc','w1')+wave(232,11,360,'#1fa0c4','w2')+wave(262,14,450,'#1478ad','w3')+wave(296,16,600,'#0c5a8e','w4');
}
function space(){seed=61;
  return '<div class="sw-neb"></div>'+scatter(60,'sw-star',2,92,[1.2,3],[2.5,7])+
   '<div class="sw-planet"></div><div class="sw-moon2"></div><i class="sw-shoot"></i>'+
   '<div class="sw-grow" id="sw-grow">'+svg('-30 0 60 100','<path class="sw-flame" fill="#fbbf24" d="M-7 66Q0 98 7 66Z"/><path fill="#ef4444" d="M-12 52L-25 74L-12 66ZM12 52L25 74L12 66Z"/><path fill="#f1f5f9" d="M0 4C12 20 14 44 12 66H-12C-14 44 -12 20 0 4Z"/><path fill="#ef4444" d="M0 4C5 11 8 17 9 24H-9C-8 17 -5 11 0 4Z"/><circle cy="42" r="6" fill="#38bdf8" stroke="#94a3b8" stroke-width="2"/>','','xMidYMax meet')+'</div>';
}
function sakura(){seed=71;
  /* katmanlı tepeler + sis, tepelerde yuvarlak taçlı kiraz ağaçları, ön planda çiçekli dal, döne döne düşen yapraklar */
  const pinks=['#f8c8d8','#f4b3c8','#efa1bb','#fbd9e4','#e98fae'];
  const tree=(x,y,s,dark)=>{let o='<path fill="'+(dark?'#6b4352':'#8a5a68')+'" d="M'+n1(x-s*.05)+' '+y+'L'+n1(x-s*.02)+' '+n1(y-s*.5)+'L'+n1(x-s*.18)+' '+n1(y-s*.72)+'L'+n1(x-s*.15)+' '+n1(y-s*.74)+'L'+n1(x)+' '+n1(y-s*.58)+'L'+n1(x+s*.16)+' '+n1(y-s*.76)+'L'+n1(x+s*.19)+' '+n1(y-s*.73)+'L'+n1(x+s*.03)+' '+n1(y-s*.5)+'L'+n1(x+s*.06)+' '+y+'Z"/>';
    for(let k=0;k<9;k++){const a=R(0,Math.PI*2),d=R(0,s*.32),cx=x+Math.cos(a)*d*1.25,cy=y-s*.82+Math.sin(a)*d*.75,r=R(s*.14,s*.24);o+='<circle cx="'+n1(cx)+'" cy="'+n1(cy)+'" r="'+n1(r)+'" fill="'+pinks[Math.floor(R(0,pinks.length))]+'" opacity="'+(dark?.85:.95)+'"/>'}
    return o};
  const ridge=(y,amp,c,op)=>{let d='M0 '+y;for(let x=0;x<=900;x+=50)d+=' L'+x+' '+n1(y-amp*(0.5+0.5*Math.sin(x/97+seed%7))-R(0,amp*.4));return '<path fill="'+c+'" opacity="'+(op||1)+'" d="'+d+' V360 H0Z"/>'};
  let trees='';for(let x=-10;x<930;x+=R(38,64))trees+=tree(x,318+R(-4,6),R(34,52),1);
  let near='';[[60,372,120],[840,374,136],[250,368,70],[650,370,80]].forEach(([x,y,z])=>near+=tree(x,y,z));
  const branch='<svg class="sw-sb" viewBox="0 0 300 220" aria-hidden="true"><path d="M300 10C250 30 200 34 150 60C110 80 80 110 30 120M190 48C180 80 170 100 140 130M240 26C250 60 240 90 225 110" fill="none" stroke="#5a3340" stroke-width="7" stroke-linecap="round"/><path d="M150 60C125 66 100 62 80 70" fill="none" stroke="#5a3340" stroke-width="4" stroke-linecap="round"/>'+
    Array.from({length:30},()=>{const t=R(0,1),x=n1(300-t*270+R(-14,14)),y=n1(10+t*112+R(-16,18)),r=R(5,9),rot=n1(R(0,72));return '<g transform="translate('+x+' '+y+') rotate('+rot+')">'+[0,72,144,216,288].map(d=>'<ellipse rx="'+n1(r*.55)+'" ry="'+n1(r)+'" transform="rotate('+d+') translate(0 '+n1(-r*.8)+')" fill="'+pinks[Math.floor(R(0,4))]+'"/>').join('')+'<circle r="'+n1(r*.32)+'" fill="#d9577f"/></g>'}).join('')+'</svg>';
  const pet=Array.from({length:22},()=>'<i class="sw-pt" style="left:'+n1(R(-5,100))+'%;--s:'+n1(R(7,13))+'px;--x:'+n1(R(-120,60))+'px;animation-duration:'+n1(R(9,17))+'s;animation-delay:-'+n1(R(0,17))+'s"><b style="animation-duration:'+n1(R(1.6,3.2))+'s"></b></i>').join('');
  return '<div class="sw-skglow"></div>'+svg('0 0 900 360',
    ridge(272,34,'#d9b3d6',.75)+'<rect y="250" width="900" height="50" fill="url(#skMist)"/>'+ridge(296,26,'#c79cc7',.85)+trees+
    '<rect y="300" width="900" height="30" fill="url(#skMist)"/>'+ridge(334,14,'#b98aa9')+'<path fill="#a77796" d="M0 352Q220 340 460 348T900 344V360H0Z"/>'+near+
    '<defs><linearGradient id="skMist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#fff4f8" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>','sw-land')+branch+pet;
}
function library(){seed=81;
  const pal=['#8e2f2c','#2e5c4c','#b98534','#31527d','#653564','#9c522a','#cdb98c','#414056','#752338'];
  const books=(x0,x1,y,hmin,hmax)=>{let o='',x=x0;while(x<x1-5){const w=Math.min(R(6,12),x1-x),h=R(hmin,hmax),c=pal[Math.floor(R(0,pal.length))],g='<rect x="'+n1(x)+'" y="'+n1(y-h)+'" width="'+n1(w)+'" height="'+n1(h)+'" rx="1.2" fill="'+c+'"/><path stroke="#f3d488" stroke-opacity=".75" d="M'+n1(x+1.5)+' '+n1(y-h+6)+'h'+n1(w-3)+'M'+n1(x+1.5)+' '+n1(y-8)+'h'+n1(w-3)+'"/><rect x="'+n1(x)+'" y="'+n1(y-h)+'" width="1.6" height="'+n1(h)+'" fill="#fff" opacity=".16"/>';
    o+=g;x+=w+.6}return o};
  const stack=(cls)=>{let o='<rect width="50" height="600" fill="#26140a"/>';for(let y=56;y<=600;y+=54)o+=books(3,47,y,30,45)+'<rect y="'+y+'" width="50" height="7" fill="#7a4c27"/><rect y="'+(y+5)+'" width="50" height="3" fill="#1b0d05"/>';
    return '<svg class="sw-shelf '+cls+'" viewBox="0 0 50 600" preserveAspectRatio="xMidYMax slice" aria-hidden="true">'+o+'<rect x="'+(cls==='l'?46:0)+'" width="4" height="600" fill="#8a5a30"/></svg>'};
  const pile=(x,y,n)=>{let o='';for(let i=0;i<n;i++){const w=R(30,42),dx=R(-4,4);y-=8;o+='<rect x="'+n1(x-w/2+dx)+'" y="'+n1(y)+'" width="'+n1(w)+'" height="8" rx="1.5" fill="'+pal[Math.floor(R(0,pal.length))]+'"/><rect x="'+n1(x-w/2+dx+3)+'" y="'+n1(y+2)+'" width="'+n1(w-6)+'" height="4" fill="#f4e6c4"/>'}return o};
  const sky=Array.from({length:18},()=>'<circle class="sw-wink" cx="'+n1(R(402,498))+'" cy="'+n1(R(40,120))+'" r="'+n1(R(.5,1.3))+'" fill="#fff" style="animation-delay:-'+n1(R(0,4))+'s"/>').join('');
  return stack('l')+stack('r')+
   base('<defs><radialGradient id="lGlow"><stop stop-color="#ffd98a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb347" stop-opacity="0"/></radialGradient>'+
   '<linearGradient id="lSky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#0d1438"/><stop offset="1" stop-color="#34508c"/></linearGradient></defs>'+
   '<path fill="url(#lSky)" stroke="#8a5a30" stroke-width="7" d="M394 152V76a56 56 0 0 1 112 0v76Z"/>'+sky+
   '<circle cx="476" cy="60" r="13" fill="#fff1c4"/><circle cx="482" cy="55" r="11" fill="#1a2650"/>'+
   '<path fill="#101a3c" d="M397 152v-30l14-10v8h12v-16l10-9l10 9v18h18v-10h14v12h28v28Z"/>'+
   '<path fill="none" stroke="#8a5a30" stroke-width="3" d="M450 22v130M396 86h108"/>'+
   '<g transform="translate(0 0)">'+books(120,240,152,34,52)+books(662,790,152,34,52)+'</g>'+
   '<ellipse cx="348" cy="142" rx="86" ry="62" fill="url(#lGlow)"/>'+
   '<rect y="152" width="900" height="38" fill="#5a3218"/><rect y="152" width="900" height="4" fill="#a9713f"/><path stroke="#3f210e" stroke-width="1.5" fill="none" d="M0 168Q200 164 420 170T900 167M60 182Q300 177 520 184T900 180"/>'+
   '<g transform="translate(346 152)"><path fill="#c9a04e" d="M-14 0h28l-4-5h-20zM-2-5h4v-32h-4z"/><path fill="#1f7a57" d="M-24-34Q-22-52 0-52T24-34Z"/><path fill="#4fc292" opacity=".5" d="M-18-38Q-14-48 0-49Q-9-44-11-38Z"/><path class="sw-lit" fill="#ffe9ae" d="M-23-34h46v3h-46z"/></g>'+
   '<g transform="translate(436 164)"><path fill="#6e2b25" d="M-46 8Q-22 0 0 8Q22 0 46 8V2H-46Z"/><path fill="#fbf1d6" d="M0 5Q-20-7-43 1L-38-12Q-18-18 0-7Z"/><path fill="#f0e0ba" d="M0 5Q20-7 43 1L38-12Q18-18 0-7Z"/><path stroke="#9b8662" stroke-width=".9" fill="none" d="M-34-9q14-3 27 3M-35-5q14-3 28 3M8-7q13-6 26-2M8-3q13-6 27-2"/></g>'+
   '<g transform="translate(503 152)"><circle cy="-30" r="24" fill="url(#lGlow)"/><path fill="#c9a04e" d="M-10 0h20l-3-4H-7z"/><path fill="#f6ead0" d="M-4-4h8v-18h-8z"/><path class="sw-wick" fill="#ffb627" d="M0-36Q7-27 0-23Q-7-27 0-36Z"/></g>'+
   pile(550,152,3)+
   '<g transform="translate(550 128)"><g class="sw-breathe"><ellipse cx="1" cy="-9" rx="22" ry="11" fill="#d98b3f"/></g><circle cx="-16" cy="-10" r="9" fill="#e39a4c"/><path fill="#e39a4c" d="M-24-13l1-10l8 6zM-14-18l7-5l1 10z"/><path stroke="#5a3218" stroke-width="1.3" stroke-linecap="round" fill="none" d="M-21-10q2.500 2 5 0M-13-10q2 2 4 0"/><path stroke="#c4762f" stroke-width="6" stroke-linecap="round" fill="none" d="M20-6Q28 2 8 0"/><path stroke="#b86a27" stroke-width="2" fill="none" d="M-1-19q3 4 1 8M8-18q3 4 1 8"/></g>'+
   '<text class="sw-zz" x="530" y="102" fill="#ffe7b8" font-size="11" font-weight="700">z</text><text class="sw-zz b" x="538" y="94" fill="#ffe7b8" font-size="8" font-weight="700">z</text>'+
   pile(250,152,4)+pile(650,152,5))+
   '<div class="sw-cone"></div>'+dots(20,'sw-mote',[1.5,3.5],[8,15]);
}

/* Gün Batımı: oturum ilerledikçe güneş denize batar (--g, sw-grow) */
function sunset(){seed=23;
  const wave=(y,c,amp,cls)=>{let d='M0 '+y;for(let x=0;x<=1800;x+=60)d+='Q'+(x+30)+' '+(y-amp)+' '+(x+60)+' '+y;return '<path class="'+cls+'" fill="'+c+'" d="'+d+'V360H0Z"/>'};
  const birds=Array.from({length:4},(_,i)=>'<i class="sw-bird" style="top:'+n1(R(14,34))+'%;--s:'+n1(R(.6,1.1))+';animation-duration:'+n1(R(18,30))+'s;animation-delay:-'+n1(R(0,25))+'s"><svg viewBox="0 0 24 10"><path d="M1 8Q6 1 12 7Q18 1 23 8" fill="none" stroke="#3b1838" stroke-width="2" stroke-linecap="round"/></svg></i>').join('');
  return '<div class="sw-sunwrap"><div class="sw-sun" id="sw-grow"></div></div>'+
   svg('0 0 900 360','<path fill="#5b2a6e" opacity=".55" d="M0 214L90 196L170 206L260 184L340 200L420 190L520 204L610 186L700 200L800 188L900 204V220H0Z"/>','sw-land')+
   '<div class="sw-sea">'+svg('0 0 1800 360',
     '<rect y="0" width="1800" height="360" fill="url(#seaG)"/>'+wave(40,'#3a3478',6,'')+
     '<defs><linearGradient id="seaG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7c4a8c"/><stop offset=".5" stop-color="#2d2a6a"/><stop offset="1" stop-color="#151640"/></linearGradient></defs>','sw-sea-a','none')+
   '<div class="sw-glint"></div>'+svg('0 0 1800 360',wave(110,'#262560',8,'')+wave(190,'#1d1c4e',10,''),'sw-sea-b','none')+'</div>'+
   '<div class="sw-boat"><svg viewBox="0 0 60 50"><path fill="#2a1230" d="M6 38h48l-7 8H13z"/><path fill="#fff3e6" d="M29 4v32H10z"/><path fill="#ffd6b0" d="M31 8v28h17z"/><path stroke="#2a1230" stroke-width="2" d="M30 2v36"/></svg></div>'+birds;
}
/* Kuzey Işıkları: yumuşak, dalgalı ışık perdeleri (üst üste 3 katman), keskin parlak alt kenar, ince ışın dokusu,
   yıldızlar, karlı sırtlar, çam silüeti ve ışığı yansıtan durgun göl. Perdeler yalnızca bir kez çizilir; hareket CSS transform/opacity ile (hafif). */
function aurora(){seed=31;
  const W=900,H=300,TAU=Math.PI*2;
  const stops=(c)=>c.map(([o,col,a])=>'<stop offset="'+o+'" stop-color="'+col+'" stop-opacity="'+a+'"/>').join('');
  /* tek perde: alt kenar dalgalı bir eğri; üstünde, kenarlara doğru sönen yükseklikle ince dikey ışınlar + yumuşak gövde */
  const curtain=(id,o)=>{
    const yb=x=>o.y+o.a1*Math.sin(x/W*TAU*o.f1+o.p1)+o.a2*Math.sin(x/W*TAU*o.f2+o.p2);
    const env=x=>{const t=Math.min(1,Math.max(0,(x/W-o.s)/(o.e-o.s)));return Math.pow(Math.sin(Math.PI*t),.75)};
    const hh=x=>o.h*env(x)*(.62+.38*Math.sin(x/W*TAU*o.f3+o.p3));
    let top='',bot='';const pts=[];for(let x=0;x<=W;x+=15)pts.push(x);
    pts.forEach(x=>{top+=(top?'L':'M')+x+' '+n1(yb(x)-hh(x)*.82)});
    pts.slice().reverse().forEach(x=>{bot+='L'+x+' '+n1(yb(x))});
    const g=['','',''];
    for(let x=o.s*W;x<=o.e*W;x+=R(3.2,5.2)){const h1=hh(x)*R(.5,1.08);if(h1<10)continue;g[Math.floor(R(0,3))]+='M'+n1(x)+' '+n1(yb(x)+2)+'V'+n1(yb(x)-h1)}
    return '<div class="au-cur '+o.cls+'"><svg viewBox="0 0 '+W+' '+H+'" preserveAspectRatio="none" aria-hidden="true"><defs>'+
      '<linearGradient id="'+id+'b" x1="0" y1="0" x2="0" y2="1">'+stops(o.body)+'</linearGradient>'+
      '<linearGradient id="'+id+'r" x1="0" y1="0" x2="0" y2="1">'+stops(o.ray)+'</linearGradient>'+
      '<filter id="'+id+'f" x="-5%" y="-25%" width="110%" height="150%"><feGaussianBlur stdDeviation="7 4"/></filter>'+
      '<filter id="'+id+'s" x="-2%" y="-5%" width="104%" height="110%"><feGaussianBlur stdDeviation="1.4 .8"/></filter></defs>'+
      '<path fill="url(#'+id+'b)" filter="url(#'+id+'f)" d="'+top+bot+'Z"/>'+
      '<g filter="url(#'+id+'s)" fill="none" stroke="url(#'+id+'r)" stroke-linecap="round">'+
        '<path stroke-width="3.4" opacity=".55" d="'+g[0]+'"/><path stroke-width="2.2" opacity=".8" d="'+g[1]+'"/><path stroke-width="1.4" opacity=".95" d="'+g[2]+'"/></g></svg></div>'};
  const c1=curtain('au1',{cls:'c1',y:200,a1:16,f1:1.4,p1:.5,a2:7,f2:3.1,p2:1.7,h:175,f3:2.3,p3:.4,s:-.02,e:1.02,
    body:[[0,'#9a63ff',0],[.22,'#5aa8ff',.18],[.6,'#2ef2a0',.62],[1,'#9affc8',.95]],
    ray:[[0,'#b78cff',0],[.3,'#56f0c0',.5],[.75,'#4dffae',1],[1,'#d6ffe9',1]]});
  const c2=curtain('au2',{cls:'c2',y:186,a1:12,f1:1.9,p1:2.4,a2:5,f2:4.2,p2:.3,h:130,f3:3.1,p3:2.2,s:.08,e:.78,
    body:[[0,'#d27bff',0],[.28,'#8a6bff',.28],[.7,'#35e0c8',.5],[1,'#86ffd4',.75]],
    ray:[[0,'#e09bff',0],[.35,'#a08cff',.45],[.85,'#46f2c4',.9],[1,'#c8ffec',1]]});
  const c3=curtain('au3',{cls:'c3',y:228,a1:10,f1:1.1,p1:3.6,a2:6,f2:2.6,p2:2.9,h:105,f3:1.8,p3:1.3,s:.46,e:1.04,
    body:[[0,'#ff7ad9',0],[.32,'#b070ff',.26],[.72,'#3fe0b8',.42],[1,'#7affc8',.62]],
    ray:[[0,'#ff9de6',0],[.35,'#c088ff',.4],[.85,'#5cf5c0',.8],[1,'#dcffee',1]]});
  const stars=Array.from({length:52},()=>'<i class="sw-st" style="left:'+n1(R(0,100))+'%;top:'+n1(R(0,50))+'%;--s:'+n1(R(.8,2.2))+'px;animation-delay:-'+n1(R(0,4))+'s;opacity:'+n1(R(.4,1))+'"></i>').join('');
  let far='',near='';
  for(let x=-10;x<930;x+=R(10,20))far+=pine(x,246+R(-2,2),R(16,30),'#07182b');
  for(let x=-10;x<930;x+=R(11,24))near+=pine(x,256+R(-2,3),R(26,62),'#040c17');
  const ridge='<path fill="#0c2340" d="M0 214L70 190L140 206L230 164L300 198L390 176L470 204L560 156L640 196L730 174L810 198L900 184V262H0Z"/>'+
    '<path fill="none" stroke="#6fe8c0" stroke-opacity=".22" stroke-width="1.2" d="M0 214L70 190L140 206L230 164L300 198L390 176L470 204L560 156L640 196L730 174L810 198L900 184"/>'+
    '<path fill="#e4eefa" opacity=".55" d="M230 164L254.5 175.9L247 174L241 181L233 173L226 180L219 173L198.5 178.7Z"/><path fill="#e4eefa" opacity=".55" d="M560 156L588 170L580 169L573 177L565 169L557 176L550 169L542 175L528.5 172.8Z"/>'+
    '<path fill="#081a30" d="M0 232L110 214L200 228L310 206L420 226L520 212L630 230L740 210L840 226L900 218V262H0Z"/>';
  const ripples=[[74,6,38],[78,26,30],[82,44,46],[86,12,34],[90,52,28],[94,30,40]].map(([y,x,w],k)=>'<i class="au-rp" style="top:'+y+'%;left:'+x+'%;width:'+w+'%;animation-delay:-'+k*1.3+'s"></i>').join('');
  return stars+'<i class="sw-shoot"></i><div class="au-glow"></div>'+c2+c1+c3+
   svg('0 0 900 360',ridge+far+near+'<rect y="258" width="900" height="102" fill="url(#auLake)"/><path fill="none" stroke="#7dffd0" stroke-opacity=".35" stroke-width="1.2" d="M0 259H900"/>'+
     '<defs><linearGradient id="auLake" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f3c4c" stop-opacity=".95"/><stop offset=".45" stop-color="#091f31"/><stop offset="1" stop-color="#030910"/></linearGradient></defs>','sw-land')+
   '<div class="au-refl"></div>'+ripples;
}
/* 2.0: eski temalara ek atmosfer katmanları (yalnızca transform/opacity animasyonu → hafif) */

const FX={
 w:()=>'<div class="fx-vig"></div><div class="fx-mist"></div>'+dots(10,'fx-bokeh',[10,22],[14,24]),
 g:()=>'<div class="fx-vig"></div><div class="fx-halo"></div>'+dots(16,'fx-fly',[3,5],[6,12])+dots(22,'fx-tw',[1.2,2.6],[2,5]),
 s:()=>'<div class="fx-vig s"></div>'+dots(6,'fx-pbok',[10,18],[14,24])+'<i class="fx-bf" style="top:34%;--d:18s"></i>',
 l:()=>'<div class="fx-vig l"></div><div class="fx-warm"></div>'+dots(12,'fx-spark',[2,4],[5,10]),
 a:()=>'<div class="fx-vig"></div>'};
const SCENES={w:winter,g:night,s:sakura,l:library,a:aurora};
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
    card.classList.toggle('swc',t!=='k');
    if(t==='k')card.removeAttribute('data-t');else{card.dataset.t=t;seed=99;card.insertAdjacentHTML('afterbegin','<div class="sw-bg">'+SCENES[t]()+(FX[t]?FX[t]():'')+'</div>')}
    mounted=t;
  }
  card.classList.toggle('run',!!S.run&&!S.pa);
  const gr=document.getElementById('sw-grow');
  if(gr){const min=S.run?((S.pa||Date.now())-S.run)/60000:0;gr.style.setProperty('--g',(0.3+0.7*Math.min(1,min/25)).toFixed(3))}
}
{const c0=clock;clock=function(){c0();try{swt()}catch(e){}}}
try{swt()}catch(e){}
})();
