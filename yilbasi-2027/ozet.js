'use strict';
window.startStudoraYear=function(data,onClose,calm){
const A={"candy": "candy.webp?v=1", "tree": "tree.webp?v=1", "disco": "disco.webp?v=1", "star": "star.webp?v=1", "phone": "phone.webp?v=1", "heart": "heart.webp?v=1", "peony": "peony.webp?v=1", "ball": "ball.webp?v=1"};
const $=id=>document.getElementById(id),app=$('app'),stage=$('stage'),music=$('music'),motion=matchMedia('(prefers-reduced-motion: reduce)');
const icon=n=>'<svg class="ico" aria-hidden="true"><use href="#'+n+'"/></svg>';
const esc=s=>String(s).replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const fmt=n=>Math.round(n).toLocaleString('tr-TR'),pad=n=>String(n).padStart(2,'0');
const pi=Math.PI,sin=Math.sin,cos=Math.cos,seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
const pic=(k,cls='',s='')=>'<img alt="" draggable="false" class="prop '+cls+'" style="'+s+'" src="'+A[k]+'">';
const svg=(box,html,c='',s='',more='')=>'<svg viewBox="'+box+'" class="'+c+'" aria-hidden="true" style="'+s+'" '+more+'>'+html+'</svg>';
const spiky=(n,r=.73)=>'<polygon points="'+seq(n*2,i=>{let t=pi*i/n,d=i%2?r:1;return (50+50*sin(t)*d).toFixed(2)+','+(50+50*cos(t)*d).toFixed(2)+' '})+'"/>';
const glint='<path d="M50 0Q53 47 100 50Q53 53 50 100Q47 53 0 50Q47 47 50 0"/>';
const flake=seq(6,i=>'<path transform="rotate('+i*60+' 50 50)" d="M46 51V32L33 19L38 14L46 22V2H54V22L62 14L67 19L54 32V51Z"/>');
const asterisk=seq(6,i=>'<path transform="rotate('+i*30+' 50 50)" d="M44 1h12v98H44z"/>');
const mark=(shape,x,y,w,c='white',r=0,run=false)=>svg('0 0 100 100',shape,run?'spark':'shape','width:'+w+'%;left:'+x+'%;top:'+y+'%;rotate:'+r+'deg;color:'+c+';animation-delay:-'+x%5+'s');
const tag=(text,shape=flake)=>'<div class="tag">'+svg('0 0 100 100',shape)+text+'</div>';
const sticker=(s='2027')=>'<div class="sticker" aria-hidden="true">'+svg('0 0 100 100',spiky(15,.835),'','','preserveAspectRatio="none"')+'<b>'+s+'</b></div>';
function sweep(mobile=false,color='var(--pink)'){
 let paths=seq(14,i=>{
  const d=mobile?
   'M-60 '+(346+i*12)+' C 96 '+(396+i*10)+' 265 '+(810-i*19)+' 510 '+(280+i*9):
   'M '+(-170+i*5)+' '+(703+i*19)+' C 575 '+(1110-i*16)+' 882 '+(702-i*31)+' 1070 '+(416-i*10)+' S '+(1408+i*21)+' '+(150-i*19)+' 1610 '+(314-i*22);
  return '<path d="'+d+'"/>';
 });
 return svg(mobile?'0 0 400 820':'0 0 1440 850','<g fill="none" stroke="'+color+'" stroke-width="'+(mobile?4:7)+'">'+paths+'</g>','ribbon '+(mobile?'phoneOnly':'desktopOnly'),'','preserveAspectRatio="none"');
}
const coverSprinkles=()=>mark(glint,26,26,8,'white',-5,true)+mark(glint,32,19,3)+mark(flake,83,32,11,'var(--lime)',12)+mark(glint,93,46,6,'white',4,true)+mark(glint,10,52,4)+mark(asterisk,12,73,7,'var(--white)',-10)+mark(glint,40,90,6.8,'white',-3,true)+mark(glint,82,60,5.8)+mark(glint,45,37,5);
$('return').hidden=true;
app.hidden=false;
document.documentElement.classList.toggle('calm',calm);
try{music.muted=localStorage.getItem('studora_ozet_ses')==='0'}catch{}
let person=data.name,caller='',wish='',theme=0,mode='cover',paused=true,idx=-1;
function btn(id,i,title){
 const b=$(id);b.innerHTML=icon(i);b.title=title;b.setAttribute('aria-label',title);
}
function sync(){
 const on=mode==='play';
 $('track').hidden=$('arrows').hidden=$('pausePlay').hidden=!on;
 $('exit').hidden=false;$('end').hidden=mode!=='end';stage.hidden=mode==='end';
 app.dataset.mode=mode;
 $('full').hidden=!document.fullscreenEnabled;
 btn('full',document.fullscreenElement?'shrink':'expand',document.fullscreenElement?'Tam ekrandan çık':'Tam ekran');
 btn('sound',music.muted?'mute':'vol',music.muted?'Sesi aç':'Sesi kapat');
 btn('pausePlay',paused?'play':'pause',paused?'Devam et':'Duraklat');
 btn('exit','x','Özeti kapat');btn('prevBtn','prev','Önceki bölüm');btn('nextBtn','next','Sonraki bölüm');
 app.classList.toggle('frozen',on&&paused||document.hidden||$('sheet').open)
}
function cover(){
 mode='cover';idx=-1;paused=true;$('episode').textContent='';
 app.removeAttribute('style');
 stage.innerHTML=`<section class="page home">
  ${sweep()}${sweep(true)}
  <div class="intro">${tag('YILBAŞI ÖZEL')}<h1>Yılın son<br>haftası<span>.</span></h1></div>
  <div class="half" aria-hidden="true"><div class="grove">${pic('tree')}</div>${coverSprinkles()}${sticker()}</div>
  <div class="actions"><button class="primary" id="start">${icon('play')}Özetimi izle<small>1:36</small></button>
  <button class="link" id="personalize" aria-label="Özeti kişiselleştir">${icon('pencil')}<span>${esc(person)}</span></button></div>
  <div class="coverDate">${svg('0 0 24 24','<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4m8-4v4"/>','ico')}24 – 30 Aralık 2026</div></section>`;
 $('start').onclick=play;$('personalize').onclick=edit;sync();
}
const sec=['Bir dilek tut','İlk gün','Çalışma süren','Gün gün','Ritmin','Derslerin','Soruların','Haftanın bileti','Gece yarısı','İlk arama','İki kelime','Cevap','O gün','Bugün','Yeni yıl','Dileğin'];
const blue='var(--blue)',lime='var(--lime)',pink='var(--pink)',ink='var(--ink)',white='var(--white)',ice='var(--ice)',red='var(--red)';
const themes=[
 [ink,white,lime],[ice,ink,blue],[lime,ink,blue],['#e71936',white,'#ffdfeb'],
 [ink,white,lime],[pink,ink,blue],[ice,ink,blue],[blue,white,lime],
 ['#101560',white,lime],['#80f3df','#061832','#173bea'],['#ffe0eb',ink,'#dc1438'],['#460e32','#fff8f3','#ff99c8'],
 [ice,ink,blue],[ink,white,lime],[blue,white,lime],['#ffc4e4',ink,blue]];
const date=(v,options)=>new Date(v+'T12:00:00').toLocaleDateString('tr-TR',options);
const day=v=>date(v,{weekday:'long'}),dm=v=>date(v,{day:'numeric',month:'long'});
const time=(n,full=false)=>[Math.floor(n/60)?Math.floor(n/60)+(full?' saat':' sa'):'',n%60||n<60?n%60+(full?' dakika':' dk'):''].filter(Boolean).join(' ');
function comparison(d){
 if(!d.prev)return 'İlk dakikadan önce en zorunu yaptın. Başladın.';
 if(d.min>d.prev)return 'Geçen haftadan '+time(d.min-d.prev,true)+' daha fazla.';
 if(d.min===d.prev)return 'Geçen haftayla aynı süreyi kendine ayırdın.';
 return 'Geçen hafta '+time(d.prev,true)+' çalıştın. Bu hafta da devam ettin.';
}
const art=(html,cls='')=>'<div class="art '+cls+'"><div class="piece">'+html+'</div></div>';
const long=s=>'<span class="fit">'+s+'</span>';
function title(lines,base=.1,step=.13){
 return '<h2>'+lines.map((s,i)=>'<span class="ln" style="--delay:'+(base+i*step)+'s">'+long(s)+'</span>').join('')+'</h2>';
}
const text=(label,lines,body,c='',step=.13)=>'<div class="copy '+c+'">'+(label?tag(label):'')+title(lines,.09,step)+(body?'<p>'+body+'</p>':'')+'</div>';
const spr=(a,b,c)=>mark(glint,12,33,9,a,0,true)+mark(glint,18,23,4.2,a)+mark(flake,85,21,12,b,18)+mark(glint,91,65,7,c,0,true)+mark(glint,28,90,6.5,b,0,true);
function ripples(col,kind='orb'){
 let s=seq(12,i=>{
  let r=16+i*4.65;
  return kind==='orb'?'<circle cx="50" cy="50" r="'+r+'"/>':'<g transform="translate(50 50) scale('+r/50+') rotate('+(i*3-15)+') translate(-50 -50)">'+spiky(5,.5)+'</g>'
 });
 return svg('0 0 100 100','<g fill="none" stroke="'+col+'" stroke-width=".7">'+s+'</g>','rings');
}
function calendar(k,m,back=false){
 return art(`<div class="cal tilt"><div class="leaf">
 <div class="month">${date(k,{month:'long'}).toLocaleUpperCase('tr')} <span>${k.slice(0,4)}</span></div>
 <div class="holes"><i></i><i></i></div>
 <div class="day">${+k.slice(-2)}</div><div class="weekday">${day(k)}</div>
 </div>${sticker(m?m+' dk':'2027')}</div>
 ${pic(back?'heart':'candy','calTop')}${mark(glint,11,71,10,blue,8,true)}${mark(asterisk,88,27,10,blue)}`,'calArt')
}
function totals(m){
 const hours=Math.floor(m/60),mins=m%60;
 let h=hours?String(hours):String(mins),mid=h.endsWith('0')?h.slice(0,-1)+'<span class="mirror" role="img" aria-label="0">'+pic('disco')+'</span>':h;
 return art('<div class="digits"><div class="hr' + (h.length>2?' wide':'') + '">'+mid+'<small>'+(hours?'saat':'dakika')+'</small></div>'+(hours&&mins?'<div class="min">'+mins+'<small>dakika</small></div>':'<div class="min single">'+pic('candy')+'</div>')+'</div>'+mark(glint,17,54,9,blue,0,true)+mark(glint,86,12,10,blue,-6,true)+mark(glint,93,21,4,blue)+mark(asterisk,92,62,11,'#ff3565',15),'clockNum')
}
function bars(d){
 return art('<div class="bars">'+d.per.map(({k,m},i)=>`<div class="bar${m===d.best.m?' peak':''}" aria-label="${day(k)}, ${time(m,true)}"><i style="height:${m?m/d.best.m*100:1.5}%;--delay:${.09*i}s"></i><span>${['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'][new Date(k+'T12:00').getDay()]}</span></div>`).join('')+'</div>'+pic('star','barStar','left:'+((d.per.findIndex(k=>k.m===d.best.m)+.5)*98/7+1)+'%')+mark(glint,18,18,9,lime,3,true)+mark(glint,26,12,4),'barArt')
}
function dial(d){
 const {a,b,n}=d.peak;
 const end=b*pi/12;
 const hand='left:'+(36.5+41*sin(end))+'%;top:'+(36.5-41*cos(end))+'%';
 let g=seq(96,i=>'<path transform="rotate('+i*3.75+' 100 100)" stroke="'+((i-a*4+96)%96<=n*4?lime:'#f5f3ff')+'" stroke-width="'+(i%4?.66:1.25)+'" d="M100 9v'+(i%4?3:7)+'"/>');
 return art(svg('0 0 200 200',g+'<circle cx="100" cy="100" r="76" stroke-width="8" stroke="#30333c" fill="none"/><circle class="trace" cx="100" cy="100" r="76" stroke="'+lime+'" stroke-width="9" fill="none" pathLength="24" stroke-dasharray="'+n+' 24" transform="rotate('+(a*15-90)+' 100 100)"/>','dial')+
  '<div class="face"><small>'+(d.longest?'En uzun oturumun':'Bu saatlerin payı')+'</small><b>'+(d.longest?time(d.longest):'%'+d.peak.p)+'</b></div>'+pic('star','hand',hand)+mark(glint,17,28,7,'white',0,true)+mark(glint,82,84,7,lime,0,true),'dialArt')
}
function courses(d){
 const colors=[[blue,white],[lime,ink],[white,ink],[ink,white],[ice,ink]];
 return art('<div class="presents">'+d.rank.slice(0,5).map((row,i)=>`<div style="--b:${colors[i][0]};--f:${colors[i][1]};--delay:${.08*i}s;--turn:${[-4,1,-2,3,-2][i]}deg"><i>0${i+1}</i><b>${esc(row.ad)}</b><small>${time(row.m)}</small></div>`).join('')+'</div>'+pic('peony','baub')+mark(glint,12,10,10,'white',0,true)+mark(glint,89,94,7,blue,0,true),'courses');
}
const lightsLimit=3600;
function questions(q){
 const colors=[blue,'#f6275c','#fff'];
 const count=Math.min(q.n,lightsLimit);
 const good=Math.round(count*q.c/q.n),wrong=Math.round(count*(q.c+q.w)/q.n)-good;
 let n=count,r=0,k=0,points='',rows=[];
 while(n>0){let take=Math.min(n,2*r+1);if(n<2*r+1&&r>2){for(let j=0;j<n;j++)rows[rows.length-1-j%rows.length]++;break}rows.push(take);n-=take;r++}
 const w=Math.max(...rows),x=Math.min(24,372/w),h=Math.min(24,288/rows.length);
 const list=Array(good).fill(0).concat(Array(wrong).fill(1),Array(count-good-wrong).fill(2));
 let seed=2027;for(let i=count-1;i>0;i--){seed=(Math.imul(seed,1664525)+1013904223)>>>0;const j=seed%(i+1);[list[i],list[j]]=[list[j],list[i]]}
 const groups=['','',''];
 rows.forEach((count,i)=>{for(let j=0;j<count;j++){
  let cx=(200+(j-(count-1)/2)*x).toFixed(1),cy=(88+i*h).toFixed(1);
  groups[list[k++]]+='M'+cx+' '+cy+'h.01';
 }});
 points=groups.map((p,i)=>'<path d="'+p+'" fill="none" stroke-linecap="round" stroke-width="'+(x*.84)+'" stroke="'+colors[i]+'"/>').join('');
 return art(svg('0 0 400 400',points,'treeDots')+pic('star','dotStar')+mark(glint,21,29,10,'white',0,true)+mark(glint,78,44,7,blue,0,true)+mark(flake,82,21,9,blue,-18)+mark(glint,14,57,5,blue),'qArt');
}
function ticket(d){
 const rows=[];
 if(d.exam)rows.push([d.exam.type?d.exam.type+' denemesi':'Deneme',d.exam.net.toLocaleString('tr-TR')+' net']);
 if(d.topicCount)rows.push(['Biten konu',d.topicCount]);
 if(d.kart||d.rp)rows.push(['Tekrar',[d.kart?d.kart+' kart':'',d.rp?d.rp+' tur':''].filter(Boolean).join(' · ')]);
 if(d.flights)rows.push([d.flights+' uçuş',time(d.flightMinutes)]);
 if(d.seri>1)rows.push(['Çalışma serisi',d.seri+' gün']);
 if(!rows.length&&d.min)rows.push(['En uzun günün',day(d.best.k)],d.rank.length?['Öne çıkan ders',d.rank[0].ad]:['Aktif gün',d.act],['Çalışma süren',time(d.min,true)]);
 if(!rows.length&&d.q)rows.push(['Soru',fmt(d.q.n)],['Doğru',fmt(d.q.c)]);
 if(!rows.length)rows.push(['Bir sayfa','oku'],['Bir soru','seç'],['Bir şarkılık','mola ver']);
 return art(`<div class="ticket"><div class="ticketHead">Studora ${svg('0 0 100 100',flake)}</div>
 <div class="ticketSub">24 – 30 ARALIK <b>2026</b></div>
 <div class="list">${rows.map(([a,b])=>'<div><span>'+esc(a)+'</span><b>'+esc(b)+'</b></div>').join('')}</div>
 <div class="tear"></div><div class="barcode"></div></div>
 ${pic('candy','treat')}${mark(glint,12,37,9,lime,0,true)}${mark(glint,78,84,9,pink,0,true)}`,'pass')
}
const part=(k,main,second=lime)=>art(ripples(second,k==='star'?'star':'orb')+pic(k,'solo')+spr(white,main,white),'symbol');
// Midnight, the first call and the reply share the original six-second cuts.
function firework(n,name){
 const rays=seq(n,j=>{
  const angle=(360*j/n).toFixed(2),len=j%2?63:86;
  return '<g transform="rotate('+angle+')"><path d="M-1 -22L-3 -'+len+'h6L1 -22Z"/>'+(j%2?'':'<circle cy="-98" r="3.2"/>')+'</g>'
 });
 return svg('-103 -103 206 206',rays,'fire '+name)
}
function chime(){
 const times=['23:59:57','23:59:58','23:59:59','00:00:00'];
 const flick=svg('0 0 210 23','<path d="M2 17Q85 -4 194 6Q205 8 207 13 Q96 8 8 22Z"/>','penstroke');
 return `<div class="midnight">
   <div class="ticker">${times.map((s,i)=>'<b style="--delay:'+i+'s">'+s+'</b>').join('')}</div>
   <h2>202<span class="roll"><b>6</b><b>7</b></span></h2>
   <p>Beklediğin sonuç ekranda.<br><span>Bir daha bakıyorsun.</span></p>
   <strong class="itHappened">Olmuş.${flick}</strong>
  </div>
  <div class="sky" aria-hidden="true">
  ${firework(24,'burstA')}${firework(22,'burstB')}
  ${mark(glint,78,24,3.7,white,6,true)}${mark(glint,22,73,3.3,white,-7,true)}
  ${mark(glint,85,30,1.45,ice)}${mark(glint,17,68,1.4,pink)}
  </div>`;
}
function phoneCall(){
 const rays=svg('0 0 100 100','<path d="M62 52L57 9M42 61L14 35M78 62L96 30" fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round"/>','helloRays');
 const msg='<span class="call"><span>'+icon('phone')+'<span class="contact">'+esc(caller||'Çalıyor')+'…</span></span><b>“Alo?”</b></span>';
 return text('2027 · İLK ARAMA',['İlk kimi','<em>arardın?</em>'],msg,'calling')+
 art('<div class="halo"></div>'+pic('phone','receiver')+rays+mark(glint,88,42,10,white,0,true)+mark(glint,94,35,4,white)+mark(glint,11,83,7,blue,-7,true),'phoneArt');
}
function reply(){
 const bars=seq(35,i=>{
  const f=i/34,h=2.1+(5+33*Math.pow(Math.sin(f*3.3*pi),4))*(.38+.62*(.5+.5*Math.cos(i*2.56)))*Math.min(1,f*6);
  return '<path d="M'+(4+10*i)+' '+(50-h).toFixed(1)+'v'+(2*h).toFixed(1)+'" opacity="'+(.18+.82*Math.min(1,3*f)).toFixed(2)+'"/>'
 });
 const side=svg('0 0 350 100',bars,'voiceSide');
 return `<div class="voiceLine" aria-hidden="true">${side}<div class="tinyHeart">${pic('heart')}${mark(glint,13,15,26,white,0,true)}${mark(glint,87,74,16,white,0,true)}</div>${side}</div>
 ${text('',['“Seninle','<em>gurur</em>','duyuyorum.”'],'Sesinden anlıyorsun. O da gülümsüyor.','',.68)}`;
}
function scene(i){
 let {first,initial,d,N,full}=data,q=d.q,name=esc(person),best=d.best,D=d.min,course=d.rank[0];
 let html,cl='split';
 switch(i){
 case 0:
  html=text('',[name+',','bir dilek','<em>tut.</em>'],(data.lastDay?'Bugün':'Yarın')+' yılın son günü. Bu dilek şimdilik sende kalsın.','wishIntro',.36)+part('star',pink,lime);break;
 case 1:
  html=first?text('2026 · İLK ÇALIŞMAN',['O günü','hatırlıyor','<em>musun?</em>'],N>1?'O gün '+initial+' dakikayla başladın. Bu yıl '+N+' gün çalışıp '+time(full,true)+' biriktirdin.':'Her şey o '+initial+' dakikayla başladı.')+calendar(first,initial):
   text('YENİ BİR SAYFA',['İlk satıra','<em>ne yazardın?</em>'],'Belki de şunu. “Yarın bir sayfa okuyacağım.”')+calendar('2027-01-01',0);break;
 case 2:
  html=D?text('24 – 30 ARALIK',['Bu hafta','ne kadar','<em>çalıştın?</em>'],comparison(d))+totals(D):text('24 – 30 ARALIK',['Biraz da','<em>kendine</em>','zaman.'],'Bu hafta çalışma kaydın yok. Hazır olduğunda yine buradayız.')+part('disco',blue,blue);break;
 case 3:
  html=best?text(d.act>1?'EN UZUN GÜNÜN':'İLK ADIMIN',[day(best.k),'<em>'+time(best.m,true)+'</em>'],d.act===7?'Bu hafta bir gün bile atlamadın. En uzun o gün çalıştın.':'O gün kendine verdiğin sözü tuttun.','bestDay')+bars(d):text('KENDİ HIZINDA',['Bugün','<em>bir sayfa.</em>'],'Yarın kaldığın yerden devam edebilirsin.')+part('candy',white,pink);break;
 case 4:
  html=d.peak?text('EN YOĞUN SAATLERİN',['<em>'+pad(d.peak.a)+'–'+pad(d.peak.b)+'</em>','arası.'],(d.peak.a>=18?'Gün biterken sen masaya oturuyordun. ':'')+(d.sess?'Bu hafta '+d.sess+' kez sayacı başlattın.':'En çok bu saatlerde çalıştın.'),'peakText')+dial(d):text('KENDİ RİTMİN',['En iyi saat','<em>hangisi?</em>'],'Sabahın sessizliği mi, herkesin uyuduğu o son bir saat mi?')+part('star',pink,lime);break;
 case 5:
  html=d.rank.length>1?text('EN ÇOK ÇALIŞTIĞIN DERS',[esc(course.ad)+'<em>.</em>'],time(course.m,true)+' ayırdın.'+(d.topic?' Bu hafta bitirdiğin konulardan biri de '+esc(d.topic)+'.':''),'favorite')+courses(d):
   text(course?'BU HAFTANIN DERSİ':'İLK DERS',['<em>'+(course?esc(course.ad):'Merakla')+'</em>',course?'çalıştın.':'başla.'],course?time(course.m,true)+' ayırdın. Bir gün kolayca çözdüğün bir soruda bugünün de payı olacak.':'Aklında kalan o soruyu bul. Önce onunla başla.')+part('candy',blue,white);break;
 case 6:
  html=q?text('BU HAFTA ÇÖZDÜĞÜN',['<em>'+fmt(q.n)+'</em> soru.'],'<span class="counts"><b>'+q.c+' doğru</b><b>'+q.w+' yanlış</b><b>'+q.b+' boş</b></span>'+(q.n<=lightsLimit?'Her ışık bir soru. ':'')+'Doğru cevap oranın %'+Math.round(100*q.c/q.n)+'.','questions')+questions(q):
  text('SIRADAKİ ADIM',['Bir soru','<em>daha.</em>'],'Bir soruyu ikinci denemede çözmenin sevincini hatırla.')+part(course?'peony':'ball',blue,white);break;
 case 7:
  html=text('HAFTANIN BİLETİ',['Zamanı','biraz ileri','<em>saralım.</em>'],'Şimdi, beklediğin o güzel haberin geldiği günü düşün.')+ticket(d);break;
 case 8:
  cl='center future';html=chime();break;
 case 9:
  html=phoneCall();break;
 case 10:
  html=text('',['“Oldu.','<em>Başardım!”</em>'],'Söyleyecek o kadar çok şeyin vardı.<br>Hepsi iki kelimeye sığdı.','won',1.05)+art(pic('heart','love')+mark(glint,18,31,11,'white',9,true)+mark(glint,81,64,9,'white',-4,true)+mark(glint,75,74,4),'heartArt');break;
 case 11:
  cl='center answer';html=reply();break;
 case 12:
  html=text(first?dm(first).toLocaleUpperCase('tr')+' 2026':'BUGÜN',['Birini daha','<em>hatırla.</em>'],first?'Sonucu bilmeden o gün masaya oturup '+time(initial,true)+' çalışan seni.':'Bugün bu hayali kuran seni.','remember')+(first?calendar(first,initial,true):part('heart',blue,white));break;
 case 13:
  cl='center note';html=text('',['<em>'+name+',</em>','kendinle gurur','duymak için','<em>o telefonu bekleme.</em>'],'Biz seninle şimdiden gurur duyuyoruz.','',.38)+mark(glint,15,31,4,white,0,true)+mark(glint,83,61,5,white,0,true);break;
 case 14:
  cl='split happy';html=sweep()+sweep(true)+text('2027',['Mutlu','yıllar,','<em>'+name+'!</em>'],'','',.23)+art('<div class="grove">'+pic('tree')+'</div>'+coverSprinkles()+sticker(),'party')+'<div class="confetti">'+seq(20,j=>'<i style="left:'+(j*31%100)+'%;--t:'+(3+j%6*.45)+'s;--delay:'+((j*3%11)*.105)+'s;background:'+[lime,pink,white,ice][j%4]+'"></i>')+'</div>';break;
 case 15:
  cl='split finale';html=(wish?'<div class="copy">'+tag('2027 DİLEĞİN')+'<h2 class="own">“'+esc(wish)+'”</h2></div>':text('STUDORA’DAN SANA',['O güzel','haberi bu yıl','<em>sen ver.</em>'],'','',.4))+art(ripples(white,'star')+pic('heart','love')+spr(white,blue,white),'lastHeart');break;
 }
 return '<section aria-live="polite" class="page story '+cl+' s'+i+'" aria-label="'+sec[i]+'">'+html+'</section>';
}
const barsUI=sec.map((label,i)=>{
 let btn=document.createElement('button');btn.title=label;btn.setAttribute('aria-label',label);btn.innerHTML='<i></i>';btn.onclick=()=>seek(i);$('track').appendChild(btn);return btn
});
let elapsed=0,silent=false,anchor=0,timer=0,serial=0,press=null;
const cap=(n,max=96)=>Math.max(0,Math.min(n,max));
function fit(){
 const page=stage.lastElementChild;if(!page)return;
 const list=[...page.querySelectorAll('.ln .fit')];list.forEach(e=>e.style.removeProperty('font-size'));
 const widths=list.map(e=>Math.min(1,(e.parentNode.clientWidth-3)/(e.offsetWidth||1)));
 list.forEach((e,i)=>{if(widths[i]<1)e.style.fontSize=widths[i]+'em'});
 const own=page.querySelector('.own');
 if(own){
  own.style.removeProperty('--ownSize');
  const ceiling=innerHeight*(matchMedia('(max-aspect-ratio:9/8)').matches?.265:.55);
  if(own.offsetHeight>ceiling)own.style.setProperty('--ownSize',(parseFloat(getComputedStyle(own).fontSize)*Math.sqrt(ceiling/own.offsetHeight)*.92)+'px');
 }
 const personalize=page.querySelector('#personalize span');if(personalize)personalize.textContent=person;
}
function palette(i){
 const t=themes[i];['--bg','--fg','--accent'].forEach((k,j)=>app.style.setProperty(k,t[j]));
 document.querySelector('meta[name=theme-color]').content=getComputedStyle(app).backgroundColor;
}
function position(t,force=false){
 elapsed=cap(t);
 const n=Math.min(15,Math.floor(elapsed/6)),ms=(elapsed-6*n)*1000;
 if(idx!==n||force){
  const before=idx<0?blue:themes[idx][0];
  idx=n;palette(n);app.style.setProperty('--before',before);
  stage.innerHTML=scene(n);fit();
  $('episode').textContent=pad(n+1)+' / 16';$('episode').setAttribute('aria-label',sec[n]);
  barsUI.forEach((b,i)=>{b.classList.toggle('seen',i<n);b.setAttribute('aria-current',i===n?'step':'false')});
 }
 if(ms>20||force||n===0){
  const anims=stage.getAnimations({subtree:true}).concat(barsUI[n].getAnimations({subtree:true}));
  for(const a of anims)a.currentTime=ms;
 }
}
function now(){return cap(silent?(performance.now()-anchor)/1000:music.currentTime)}
function pulse(){
 clearTimeout(timer);
 if(mode!=='play'||paused)return;
 const t=now();
 if(t>=95.995)return finish();
 if(Math.floor(t/6)!==idx)position(t);
 const diff=(idx+1)*6-t;
 timer=setTimeout(pulse,Math.max(16,diff*1000+2));
}
function clockFallback(){
 silent=true;anchor=performance.now()-elapsed*1000;music.muted=true;music.pause();sync();pulse();
}
function freeze(){
 if(mode!=='play'||paused)return;
 paused=true;serial++;clearTimeout(timer);const t=now();music.pause();sync();position(t);
}
function resume(){
 if(mode!=='play')return;
 paused=false;let rev=++serial;anchor=performance.now()-elapsed*1000;
 if(!silent){
  try{
   if(Math.abs(music.currentTime-elapsed)>.09)music.currentTime=elapsed;
   music.play()?.catch(()=>{if(rev===serial&&!paused)clockFallback()});
  }catch{clockFallback()}
 }
 sync();pulse();
}
function toggle(){if(mode==='play')paused?resume():freeze()}
function play(){
 if(mode==='play')return;
 mode='play';idx=-1;silent=!!music.error;paused=true;
 try{music.currentTime=0}catch{silent=true}
 sync();position(0,true);resume();
}
function seek(n){
 if(mode!=='play')return;
 if(n>=sec.length)return finish();
 let t=Math.max(0,n)*6+(paused?3.63:0);
 position(t,true);
 anchor=performance.now()-1000*t;
 if(!silent)try{music.currentTime=t}catch{clockFallback()}
 pulse()
}
function stop(){
 serial++;music.pause();clearTimeout(timer);clearPress();paused=true;stage.replaceChildren();idx=-1;$('episode').textContent='';
}
function closeStory(){stop();onClose()}
function edit(){
 $('student').value=person;$('caller').value=caller;$('wish').value=wish;
 $('sheet').showModal();sync();$(mode==='end'?'wish':'student').focus({preventScroll:true})
}
$('edit').onsubmit=e=>{
 e.preventDefault();person=$('student').value.trim().split(/\s+/)[0]||data.name;
 caller=$('caller').value.trim();wish=$('wish').value.replace(/\s+/g,' ').trim();
 $('sheet').close();if(mode==='end')card();else fit();
};
$('sheet').onclose=sync;
$('sheet').onclick=e=>{if(e.target===$('sheet'))$('sheet').close()};
$('cancel').onclick=()=>$('sheet').close();
$('pausePlay').onclick=toggle;$('prevBtn').onclick=()=>seek(idx-1);$('nextBtn').onclick=()=>seek(idx+1);$('exit').onclick=closeStory;
$('again').onclick=play;$('editWish').onclick=edit;
$('full').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('full').hidden=true}};
document.addEventListener('fullscreenchange',sync);
$('sound').onclick=()=>{
 music.muted=!music.muted;
 try{localStorage.setItem('studora_ozet_ses',music.muted?'0':'1')}catch{}
 if(mode==='play'&&silent&&!music.muted){elapsed=paused?elapsed:now();silent=false;try{music.currentTime=elapsed}catch{silent=true}if(!paused)resume()}
 sync();
};
music.onended=()=>{if(mode==='play'&&!paused&&!silent)finish()};
music.onerror=()=>{if(mode==='play'&&!silent)clockFallback()};
music.onwaiting=()=>{if(mode==='play'&&!paused&&!silent)app.classList.add('frozen')};
music.onplaying=()=>{if(mode==='play'&&!paused&&!silent){sync();position(now())}};
music.ontimeupdate=()=>{
 if(mode==='play'&&!silent&&!paused&&!music.seeking){
  const t=music.currentTime;
  if(Math.floor(t/6)!==idx)pulse();
  else elapsed=t;
 }
};
function clearPress(){clearTimeout(press?.timer);press=null}
stage.onpointerdown=e=>{
 if(mode!=='play'||!e.isPrimary||e.button!==0)return;
 let p=press={x:e.clientX,y:e.clientY,hold:false,live:!paused};
 stage.setPointerCapture?.(e.pointerId);
 p.timer=setTimeout(()=>{if(press===p){p.hold=true;if(p.live)freeze()}},280);
};
stage.onpointermove=e=>{if(press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>14)clearTimeout(press.timer)};
stage.onpointerup=stage.onpointercancel=e=>{
 let p=press;clearPress();if(!p||mode!=='play')return;
 if(p.hold){if(p.live&&!document.hidden)resume();return}
 if(e.type==='pointercancel')return;
 let dx=e.clientX-p.x,r=p.x/innerWidth;
 if(e.clientY-p.y>Math.max(80,Math.abs(dx)))return closeStory();
 if(Math.abs(dx)>32)seek(idx+(dx<0?1:-1));
 else if(Math.abs(e.clientY-p.y)<26)r<.32?seek(idx-1):r>.68?seek(idx+1):toggle()
};
stage.oncontextmenu=e=>{if(mode==='play')e.preventDefault()};
document.addEventListener('keydown',e=>{
 if(e.defaultPrevented||$('sheet').open||e.ctrlKey||e.altKey||e.metaKey)return;
 let k=e.key.toLowerCase();
 if(k==='escape'&&!document.fullscreenElement){e.preventDefault();closeStory();return}
 if(k==='m')$('sound').click();
 if(k==='f'&&!$('full').hidden)$('full').click();
 if(mode==='play'&&(k==='arrowleft'||k==='arrowright')){e.preventDefault();seek(idx+(k==='arrowleft'?-1:1))}
 if((k===' '||k==='k')&&!e.repeat){
  if(k===' '&&mode!=='play'&&e.target.closest('button,a'))return;
  e.preventDefault();mode==='play'?toggle():play()
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearPress();freeze()}sync()});
window.addEventListener('pagehide',freeze);
window.addEventListener('resize',fit);
motion.addEventListener?.('change',()=>{if(mode==='play')position(paused?elapsed:now(),true)});
cover();
document.fonts.ready.then(fit);
// Görseller yalnızca açılan özet için yüklenir.
Object.values(A).forEach(src=>{const img=new Image();img.decoding='async';img.src=src});
let cardVersion=0,posterURL='',posterFile;
const cached=new Map();
async function graphic(key){
 if(!cached.has(key)){
  const img=new Image();img.src=A[key];cached.set(key,img.decode().then(()=>img))
 }
 return cached.get(key)
}
const colorways=[['#123cfc','#fffefb','#c0ff36','#ff82cc'],['#c0ff36','#0a0c14','#123cfc','#ff6fc1'],['#ff82cc','#0a0c14','#123cfc','#c0ff36']];
async function card(){
 const epoch=++cardVersion;
 const canvas=$('poster'),ctx=canvas.getContext('2d'),{d}=data,[bg,fg,fg2,fg3]=colorways[theme];
 $('status').textContent='';$('save').setAttribute('aria-disabled','true');$('save').removeAttribute('href');
 $('share').hidden=true;posterFile=null;
 [...$('colors').children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===theme)));
 $('editWish').querySelector('span').textContent=wish?'Dileğimi düzenle':'Dileğimi yaz';
 const [tree]=await Promise.all([graphic('tree').catch(()=>null),document.fonts.ready]);
 if(epoch!==cardVersion)return;
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 function font(n,weight,ls){ctx.font=weight+' '+n+'px DM,Arial,sans-serif';ctx.letterSpacing=n*ls+'px'}
 function word(t,x,y,n,color,max=950,weight=950,align='center',ls=-.055){
  ctx.textAlign=align;ctx.fillStyle=color;ctx.textBaseline='alphabetic';
  font(n,weight,ls);const w=ctx.measureText(t).width;
  if(w>max)font(n*max/w,weight,ls);
  ctx.fillText(t,x,y);
 }
 function burst(x,y,r,c,n=4,f=.22){
  ctx.beginPath();
  for(let a=0;a<2*n;a++){const angle=a*pi/n,k=r*(a%2?f:1);ctx.lineTo(x+k*sin(angle),y+k*cos(angle))}
  ctx.closePath();ctx.fillStyle=c;ctx.fill()
 }
 rect(0,0,1080,1920,bg);
 burst(92,100,36,fg,8,.49);word('Studora',146,124,68,fg,410,960,'left',-.072);
 word('24 – 30 ARALIK 2026',1012,113,33,fg,463,780,'right',.045);
 word('Mutlu yıllar,',540,315,158,fg,931,950,'center',-.068);
 word(person+'!',540,475,173,fg2,935,950,'center',-.07);
 ctx.strokeStyle=fg3;ctx.lineWidth=11;
 for(let i=0;i<12;i++){
  ctx.beginPath();ctx.moveTo(-30,1110-24*i);ctx.bezierCurveTo(320,1270-36*i,650,474+i*10,1130,670+i*20);ctx.stroke()
 }
 if(tree)ctx.drawImage(tree,152,461,810,810);else word('2027',540,1000,320,fg2);
 burst(151,688,49,fg);burst(219,625,22,fg);burst(847,579,46,fg2,10,.38);burst(961,948,22,fg);
 ctx.save();ctx.translate(866,1102);ctx.rotate(-.22);burst(0,0,148,fg3,15,.83);word('2027',0,26,81,'#0a0c14',209,1000);ctx.restore();
 word(d.min?time(d.min):'Yeni bir sayfa',540,1411,157,fg,946,960,'center',-.072);
 const details=[d.act?d.act+' gün':'',d.q?fmt(d.q.n)+' soru':'',d.topicCount?d.topicCount+' konu':'',d.rank[0]?d.rank[0].ad:''].filter(Boolean);
 word(details.join('   ·   ')||'İlk adım için hazırım.',540,1507,49,fg,965,720,'center',-.032);
 rect(76,1561,375,3,fg);rect(629,1561,375,3,fg);burst(540,1561,32,fg2);
 let str='“'+(wish||'O güzel haberi bu yıl ben vereceğim.')+'”',lines=[],sz=63;
 for(;sz>=34;sz-=2){
  font(sz,810,-.038);lines=[];let row='';
  for(let token of str.split(' ')){
   if(row&&ctx.measureText(row+' '+token).width>930){lines.push(row);row=''}
   if(ctx.measureText(token).width>930){
    for(const c of token){if(ctx.measureText(row+c).width>930){lines.push(row);row=''}row+=c}
   }else row+=(row?' ':'')+token
  }
  if(row)lines.push(row);
  if(lines.length<=3&&sz*lines.length*1.08<=212)break;
 }
 lines.forEach((ln,i)=>word(ln,540,1706+(i-(lines.length-1)/2)*sz*1.08,sz,fg,940,810,'center',-.038));
 word('studora.com.tr',540,1855,38,fg,820,720,'center',-.028);
 canvas.toBlob(blob=>{
  if(epoch!==cardVersion)return;
  if(posterURL){let old=posterURL;setTimeout(()=>URL.revokeObjectURL(old),60000)}
  posterURL=blob?URL.createObjectURL(blob):canvas.toDataURL('image/png');$('save').href=posterURL;$('save').setAttribute('aria-disabled','false');
  if(blob&&navigator.canShare){
   posterFile=new File([blob],'Studora-2027.png',{type:'image/png'});
   $('share').hidden=!navigator.canShare({files:[posterFile]});
  }
 },'image/png')
}
function finish(){
 stop();mode='end';app.removeAttribute('style');sync();card();document.querySelector('meta[name=theme-color]').content='#0a0c14';
}
[...$('colors').children].forEach((b,i)=>b.onclick=()=>{theme=i;card()});
$('share').onclick=async()=>{
 if(!posterFile)return;
 try{await navigator.share({files:[posterFile],title:'Studora · 2027'})}
 catch(e){if(e.name!=='AbortError')$('status').textContent='Kartını kaydedip paylaşabilirsin.'}
};

};

// Kapak için medya ve diğer kaynakların yüklenmesini bekleme.
window.frameElement?.dispatchEvent(new Event('studora-year-ready'));
