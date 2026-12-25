// Studora Airlines · ülke damgaları. Oyma çizimler air/damga içinde, 160 × 100 oranında.
// Yalnızca görünüm. Uçuş defteri, tarihler ve ödüller flight.js tarafından yönetilir.
(()=>{
'use strict';
const p=d=>'<path fill="currentColor" fill-rule="evenodd" d="'+d+'"/>',
 line=(d,w=2.5,dash='')=>'<path fill="none" stroke="currentColor" stroke-width="'+w+'" '+(dash?'stroke-dasharray="'+dash+'" ':'')+'d="'+d+'"/>',
 dot=(x,y,r)=>'<circle fill="currentColor" cx="'+x+'" cy="'+y+'" r="'+r+'"/>',
 ring=(x,y,r,w,dash='')=>'<circle fill="none" stroke="currentColor" cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="'+w+'" stroke-dasharray="'+dash+'"/>',
 at=(x,y,s,svg)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+svg+'</g>';
// Çerçeve, renk ve açı çizime göre seçilir. ISO sabit, şehir ve kod inişe bağlıdır.
const inks={blue:'#17477e',red:'#ad2935',pine:'#146050',teal:'#0b626c',plum:'#70385c',ochre:'#99502c',purple:'#533a81',navy:'#253e69'};
const catalog={
 FR:['Eyfel Kulesi','round','blue',-8], JP:['Pagoda ve Fuji Dağı','cut','red',6],
 IT:['Kolezyum','oval','pine',5], TR:['Galata Kulesi','arch','plum',-5],
 US:['Özgürlük Heykeli','cut','navy',-6,'ABD'], EG:['Gize Piramitleri','round','ochre',8],
 GB:['Big Ben','arch','purple',5], NL:['Yel değirmeni','oval','teal',-7],
 GR:['Partenon','oval','blue',-5], BR:['Kurtarıcı İsa Heykeli','arch','pine',6],
 AU:['Sidney Opera Binası','cut','plum',-5], CA:['CN Kulesi','round','red',7],
 DE:['Brandenburg Kapısı','cut','purple',6], AE:['Burç Halife','arch','teal',-6,'BAE'],
 ES:['Sagrada Família','round','ochre',-7], DK:['Nyhavn','oval','blue',4],
 AT:['Prater dönme dolabı','round','red',-6], KR:['Gyeongbokgung Sarayı','cut','navy',5],
 IS:['Hallgrímskirkja','arch','blue',-5], HU:['Macaristan Parlamento Binası','oval','plum',6],
 MY:['Petronas İkiz Kuleleri','arch','purple',7], BG:['Aleksandr Nevski Katedrali','oval','pine',-5],
 CZ:['Karlov Köprüsü','round','ochre',7], SG:['Marina Bay Sands','cut','red',-6],
 EE:['Tallinn Belediye Binası','round','blue',-5], GE:['Barış Köprüsü','oval','teal',7],
 HR:['Aziz Mark Kilisesi','cut','red',5], FI:['Helsinki Katedrali','arch','navy',-5],
 LV:['Aziz Petrus Kilisesi','arch','plum',-6], RO:['Parlamento Sarayı','round','purple',6],
 SI:['Ljubljana Kalesi','oval','pine',7], SK:['Azize Elizabeth Katedrali','cut','blue',-6],
 TH:['Wat Arun','arch','ochre',-5], ZA:['Masa Dağı','oval','teal',6]
};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const upper=t=>t.toLocaleUpperCase('tr-TR');
const star=(x,y,s=1)=>at(x,y,s,p('M0-9L2.4-3 9-3 4 1 5.6 8 0 4-5.6 8-4 1-9-3-2.4-3Z'));
const caption=(value,size,gap,y,id,font='')=>'<text '+(id?'':'x="120" y="'+y+'" ')+'font-size="'+size+'" letter-spacing="'+gap+'" '+font+'>'+
 (id?'<textPath href="#'+id+'" startOffset="50%">'+esc(value)+'</textPath>':esc(value))+'</text>';
const arc=(id,d)=>'<path id="'+id+'" fill="none" d="'+d+'"/>';
const twin=svg=>svg+at(240,0,'-1 1',svg);

// A public passport carries a country code only. Keep native spelling and script
// independent of the Turkish uppercase rules used for country and city names.
const entryLabels={
 TR:['tr','GİRİŞ'],GR:['el','ΕΙΣΟΔΟΣ'],BG:['bg','ВЛИЗАНЕ'],RO:['ro','INTRARE'],
 IT:['it','INGRESSO'],AT:['de','EINREISE'],HU:['hu','BELÉPÉS'],FR:['fr','ENTRÉE'],
 GB:['en','ENTRY'],NL:['nl','INREIS'],AE:['ar','دخول'],US:['en','ENTRY'],
 JP:['ja','入国'],EG:['ar','دخول'],ES:['es','ENTRADA'],DK:['da','INDREJSE'],
 CZ:['cs','VSTUP'],DE:['de','EINREISE'],GE:['ka','შემოსვლა'],CA:['en-CA','ENTRY / ENTRÉE'],
 KR:['ko','입국'],LV:['lv','IECEĻOŠANA'],IS:['is','KOMA'],SK:['sk','VSTUP'],
 SI:['sl','VSTOP'],HR:['hr','ULAZAK'],SG:['ms','MASUK'],MY:['ms','MASUK'],
 AU:['en','ENTRY'],BR:['pt','ENTRADA'],ZA:['en','ENTRY'],FI:['fi','MAAHANTULO'],
 EE:['et','SISENEMINE'],TH:['th','ขาเข้า']
};
const fontDate='font-family="Courier New, Liberation Mono, monospace" font-weight="bold"';
function entryLine(iso,day,y){
 if(day)return caption(day,20,.8,y,'',fontDate);
 const [lang,text]=entryLabels[iso]||['tr','GİRİŞ'];
 const connected=lang==='ar'||lang==='th';
 const fit=text.length>=10?' textLength="125" lengthAdjust="spacingAndGlyphs"':'';
 const attrs='lang="'+lang+'" direction="'+(lang==='ar'?'rtl':'ltr')+'" font-family="Arial, system-ui, sans-serif" font-weight="bold"'+fit;
 return caption(text,iso==='CA'?16:lang==='ka'?17:19,connected?0:1,y,'',attrs)
}
/* Oyma çizim: siyah beyaz resim maske olur, mürekkep rengi damgadan gelir. */
const kok='air/damga/',surum='?v=1';
const cizim=(iso,id,x,y,k)=>'<mask id="'+id+'" maskUnits="userSpaceOnUse" x="0" y="0" width="160" height="100"><image href="'+kok+iso+'.webp'+surum+'" width="160" height="100"/></mask>'+
 '<g transform="translate('+x+' '+y+') scale('+k+')"><rect width="160" height="100" mask="url(#'+id+')"/></g>';
const tirtik=(cx,cy,r,n,h,w)=>line(Array.from({length:n},(_,i)=>{const a=i*2*Math.PI/n,c=Math.cos(a),s=Math.sin(a);return 'M'+(cx+c*r).toFixed(1)+' '+(cy+s*r).toFixed(1)+'L'+(cx+c*(r+h)).toFixed(1)+' '+(cy+s*(r+h)).toFixed(1)}).join(''),w);
const ucak=(x,y,s,a=0)=>'<path fill="currentColor" transform="translate('+x+' '+y+') rotate('+a+') scale('+s+') translate(-12 -12)" d="M21.5 2.5c-1-1-2.8-.4-4 1l-5.1 5.1-8.8-1.5-1.5 1.6 7.1 3.4-4.1 4.5-2.6-.2-1 1 3.7 1.6 1.6 3.7 1-1-.2-2.6 4.5-4.1 3.4 7.1 1.6-1.5-1.5-8.8 5.1-5.1c1.2-1.2 1.9-3 1-4Z"/>';
const MIKRO='STUDORA AIRLINES • ';
function face(kind,id,name,place,day,accent,iso,yalin){
 const width=Array.from(place).reduce((a,c)=>a+('İI1 .·'.includes(c) ? .34 : 'WM'.includes(c) ? .94 : .705),0);
 const bottom=Math.min(15.4,128/(width+place.length*.065));
 const top=Math.min(24,206/(.84*name.length));
 const header=id+'h',footer=id+'f',mikro=id+'k',scene=(x,y,k)=>yalin?'':cizim(iso,id+'c',x,y,k);
 const [lang,word]=entryLabels[iso]||['tr','GİRİŞ'],bitisik=lang==='ar'||lang==='th';
 // Tarih varsa yerel dildeki giriş sözcüğü üstünde küçük durur; yoksa onun yerine geçer.
 const giris=(x,y,size,anchor='middle')=>'<text x="'+x+'" y="'+y+'" text-anchor="'+anchor+'" font-size="'+size+'" lang="'+lang+'" direction="'+(lang==='ar'?'rtl':'ltr')+'" letter-spacing="'+(bitisik?0:size*.11)+'" font-family="Arial, system-ui, sans-serif" font-weight="bold">'+esc(word)+'</text>';
 const date=(y,genis=0)=>'<g fill="'+accent+'" color="'+accent+'">'+(day?giris(120,y-15.5,word.length>10?8.2:9.4)+'<text x="120" y="'+y+'" font-size="18.5" letter-spacing=".6" '+fontDate+'>'+esc(day)+'</text>'+(genis?ucak(genis,y-6,.5,45)+ucak(240-genis,y-6,.5,45):''):giris(120,y-5,word.length>=10?13:18))+'</g>';
 const mikroYazi=(d,n,size=4.1)=>arc(mikro,d)+'<text font-size="'+size+'" font-weight="700" letter-spacing=".55"><textPath href="#'+mikro+'" startOffset="0" text-anchor="start">'+MIKRO.repeat(n)+'</textPath></text>';
 if(kind==='round'||kind==='oval'){
   const oval=kind==='oval';
   return (oval?'<g transform="translate(-13.2 12.1) scale(1.11 .89)">':'<g>')+
    ring(120,110,104,3.1)+ring(120,110,100.4,.8)+(oval?tirtik(120,110,95.4,120,3,.75):mikroYazi('M120 14.2A95.8 95.8 0 1 1 119.9 14.2',11))+ring(120,110,93.6,.8)+
    arc(header,'M42.5 110A77.5 77.5 0 0 1 197.5 110')+caption(name,Math.min(22,top),2.8,0,header)+
    arc(footer,'M31 110A89 89 0 0 0 209 110')+caption(place,bottom,1.1,0,footer)+
    twin(star(35.6,109,.62)+dot(38.6,88,1.5)+dot(38.6,130,1.5))+
    scene(44,40,.95)+line('M58 141.5h124M67 171.5h106',1.3)+date(167.4,47)+'</g>';
 }
 if(kind==='arch'){
   return line('M17 172V82C17-12 223-12 223 82V172Q223 203 120 212Q17 203 17 172Z',3.2)+
    line('M21.4 171V82C21.4-6 218.6-6 218.6 82V171Q218.6 199 120 207.6Q21.4 199 21.4 171Z',.8)+
    mikroYazi('M26.4 176V84C26.4 0 213.6 0 213.6 84V176',10)+line('M31.4 168V84C31.4 7 208.6 7 208.6 84V168',.8)+
    arc(header,'M37 104C37 27 203 27 203 104')+caption(name,Math.min(19.5,top),2.2,0,header)+
    scene(45.6,47,.93)+line('M40 143.5H200M40 173.5H200',1.4)+twin(star(35,158.5,.55))+date(169.4,43)+
    arc(footer,'M29 187Q120 206 211 187')+caption(place,Math.min(15.6,146/(width+place.length*.065)),1.1,0,footer);
 }
 return line('M30 13H210L231 34V186L210 206H30L9 186V34Z',3.2)+line('M32 17.4H208L226.6 36V184L208 201.6H32L13.4 184V36Z',.8)+
  line('M24 52.5h192M24 144h192M24 174.5h192',1.3)+line('M24 55h192M24 177h192',.6)+
  caption(name,Math.min(top,164/(name.length*.86)),2.6,43.4)+twin(star(30,36,.62))+
  scene(44,55.4,.95*.93)+twin(line('M27 66v66',2.2,'.8 2.6')+line('M31 66v66',.6))+date(170,38)+caption(place,Math.min(16,184/(width+place.length*.1)),1.7,194.4)
}
/* Mürekkep dokusu hazır resimden gelir: her damgada süzgeç çalıştırmak telefonda sayfayı yoruyordu. */
function impression(id,seed){
 const a=(seed*47)%360,x=(seed*13)%40-20,y=(seed*29)%40-20;
 return '<mask id="'+id+'" maskUnits="userSpaceOnUse" x="-20" y="-20" width="280" height="260"><image href="'+kok+'doku.webp'+surum+'" x="-80" y="-90" width="400" height="400" preserveAspectRatio="none" transform="rotate('+(Math.round(a/90)*90)+' 120 110) translate('+x+' '+y+')"/></mask>'
}
let serial=0;
function render({iso,code,city,country,at:time,yalin}){
 const [label,kind,color,angle,shortName]=catalog[iso]||['Studora Airlines','cut','blue',-3];
 const id='sd-imprint-'+(++serial),seed=iso.charCodeAt(0)*13+iso.charCodeAt(1);
 const known=Boolean(city&&code),date=new Date(time);
 const day=known&&time&&Number.isFinite(date.getTime())?date.toLocaleDateString('tr-TR',{day:'2-digit',month:'2-digit',year:'numeric'}):'';
 const name=upper(shortName||country),place=known?upper(city)+' · '+code:'•  '+iso+'  •';
 const title=country+' · '+label+(known?' · '+city+' ('+code+')':'')+' · '+(day||entryLabels[iso]?.[1]||'GİRİŞ');
 const accent=['red','plum','ochre'].includes(color)?'currentColor':'#b1303a';
 return '<svg class="sa-imprint" viewBox="0 0 240 220" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+esc(title)+'" style="--tilt:'+angle+'deg;color:'+inks[color]+'">'+
  '<title>'+esc(title)+'</title>'+(yalin?'':'<defs>'+impression(id,seed)+'</defs>')+
  '<g fill="currentColor" text-anchor="middle" font-family="AirSans, Instrument Sans Variable, Arial, sans-serif" font-weight="800" stroke-linejoin="round" stroke-linecap="butt"'+(yalin?'':' mask="url(#'+id+')"')+'>'+
  face(kind,id,name,place,day,accent,iso,yalin)+'</g></svg>';
}
/* Hatıra kartı için tuvale basılmış damga. Safari, SVG içindeki resimleri tuvale çizerken atlayabildiğinden
   yazı ve çerçeve ayrı, oyma çizim ve mürekkep dokusu ayrı basılır. */
async function print(opts,en=960){
 const [,kind,color]=catalog[opts.iso]||['','cut','blue'],k=en/240,boy=Math.round(en*220/240);
 const yukle=src=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=src});
 const tuval=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 // siyah beyaz resmi tek renkli saydam baskıya çevirir
 const baski=(im,w,h,renk)=>{
  const c=tuval(w,h),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0,w,h);
  const v=g.getImageData(0,0,w,h),[r,y,b]=[1,3,5].map(i=>parseInt(renk.slice(i,i+2),16));
  for(let i=0;i<v.data.length;i+=4){v.data[i+3]=v.data[i];v.data[i]=r;v.data[i+1]=y;v.data[i+2]=b}
  g.putImageData(v,0,0);return c
 };
 const svg=render({...opts,yalin:true}).replace('<svg ','<svg width="'+en+'" height="'+boy+'" ');
 const [yazi,oyma,doku]=await Promise.all([yukle('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)),yukle(kok+opts.iso+'.webp'+surum),yukle(kok+'doku.webp'+surum)]);
 const c=tuval(en,boy),g=c.getContext('2d');
 g.drawImage(yazi,0,0,en,boy);
 g.save();g.scale(k,k);if(kind==='oval')g.transform(1.11,0,0,.89,-13.2,12.1);
 const [x,y,f]=kind==='arch'?[45.6,47,.93]:kind==='cut'?[44,55.4,.95*.93]:[44,40,.95];
 g.drawImage(baski(oyma,640,400,inks[color]),x,y,160*f,100*f);g.restore();
 g.save();g.globalCompositeOperation='destination-in';g.scale(k,k);g.drawImage(baski(doku,480,480,'#000000'),-80,-90,400,400);g.restore();
 return c
}
// Sayfalar aynı cilt çizgisinde buluşur. Gerçek düğümleri taşıyarak SVG kimliklerini tekil tut.
const StudoraPages=(()=>{
  const pending=new WeakMap();
  const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finish=host=>pending.get(host)?.();
  const clamp=t=>Math.max(0,Math.min(1,t));
  function replace(host,pages,direction=0){
    finish(host);
    const old=Array.from(host.children);
    const spread=pages.length===2,forward=direction>0;
    const flip=direction&&old.length===pages.length&&host.isConnected&&host.clientWidth>0&&host.animate&&!reduce();
    pages.forEach((p,i)=>{p.style.gridArea='1 / '+(i+1)});
    if(!flip){host.replaceChildren(...pages);return}
    // Öne giderken eski sağ yüz kalkar, yeni sol yüz açılır. Geri giderken sıralama tersine döner.
    const right=spread?1:0;
    const front=forward?old[right]:old[0],back=forward?pages[0]:pages[right];
    const laid=forward?pages[right]:old[right],under=forward?old[0]:pages[0];
    const duration=spread?790:610;
    const width=front.offsetWidth,depth=Math.max(800,Math.round(width*7.2));
    const animations=[],veils=[];
    let done=false;
    const clean=()=>{
      if(done)return;
      done=true;
      pending.delete(host);
      animations.forEach(a=>a.cancel());
      veils.forEach(v=>v.remove());
      old.forEach(p=>p.remove());
      for(const p of [...old,...pages]){
        p.inert=false;
        for(const key of ['transformOrigin','zIndex','willChange'])p.style[key]='';
      }
      host.classList.remove('sd-turning');
    };
    pending.set(host,clean);
    const play=(node,frames)=>animations.push(node.animate(frames,{duration,fill:'both',easing:'linear'}));
    function shade(node,left,surface){
      const v=document.createElement('span');
      v.className='sd-page-light';
      v.setAttribute('aria-hidden','true');
      const dir=left?'to left':'to right';
      v.style.background=surface?
        'linear-gradient('+dir+',#412f2160,#3e2e2224 22%,#fff9 57%,#fffc 65%,#7e68471c 79%,#38211168)':
        'linear-gradient('+dir+',#21180fd1,#36291785 29%,#4d38281f 93%,transparent)';
      v.style.transformOrigin=left?'100% 50%':'0% 50%';
      node.append(v);veils.push(v);return v
    }
    // Yüzeydeki ışık ve alttaki kâğıda düşen gölge birbirinden bağımsız hareket eder.
    function surface(node,left,rising){
      node.style.zIndex='4';
      node.style.willChange='transform';
      node.style.transformOrigin=left?'100% 50%':'0% 50%';
      const light=shade(node,left,true),frames=[],lights=[];
      for(let i=0;i<=32;i++){
        const t=i/32;
        const travel=t*t*(3-2*t);
        const open=spread?clamp(rising?2*travel:2-2*travel):rising?travel:1-travel;
        const angle=open*89.97,sign=left?1:-1;
        const curl=Math.sin(open*Math.PI);
        frames.push({
          transform:'perspective('+depth+'px) rotateY('+(sign*angle)+'deg) skewY('+(sign*curl*1.65)+'deg)',
          opacity:open>=1?0:1
        });
        lights.push({opacity:Math.sin(open*Math.PI*.73)*.73,transform:'translateX('+(sign*(open-.48)*32)+'%) scaleX(1.5)'});
      }
      play(node,frames);play(light,lights)
    }
    function shadow(node,left,reveal){
      node.style.zIndex='1';
      const v=shade(node,left,false);
      const frames=[{opacity:0,transform:'scaleX(1)'},{opacity:.62,transform:'scaleX(.9)',offset:.28},
        {opacity:.4,transform:'scaleX(.36)',offset:.52},{opacity:0,transform:'scaleX(.06)'}];
      if(!reveal){frames.reverse();for(const k of frames)if(k.offset!=null)k.offset=1-k.offset}
      play(v,frames)
    }
    try{
      host.classList.add('sd-turning');
      old.forEach(p=>p.inert=true);
      host.append(...pages);
      if(spread){
        shadow(laid,false,forward);shadow(under,true,!forward);
        surface(front,!forward,true);surface(back,forward,false)
      }else{
        shadow(laid,false,forward);
        surface(forward?front:back,false,forward)
      }
      Promise.all(animations.map(a=>a.finished)).then(clean,clean)
    }catch{clean()}
  }
  function swipe(node,change){
    let start=null,block=false;
    node.classList.add('sd-swipe');
    node.addEventListener('pointerdown',e=>{
      block=false;
      start=node.classList.contains('sd-swipe')&&e.isPrimary&&e.button===0?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
    });
    node.addEventListener('pointermove',e=>{
      if(!start||start.id!==e.pointerId)return;
      const dx=Math.abs(start.x-e.clientX),dy=Math.abs(start.y-e.clientY);
      if(dy>12&&dy>dx){start=null;return}
      if(dx>14&&dx>dy*1.4&&!block){
        block=true;
        try{node.setPointerCapture(e.pointerId)}catch{}
      }
    });
    node.addEventListener('pointercancel',()=>{start=null;block=false});
    node.addEventListener('pointerup',e=>{
      if(!start||e.pointerId!==start.id)return;
      const dx=start.x-e.clientX,dy=start.y-e.clientY;
      start=null;
      if(Math.abs(dx)>=Math.min(58,node.clientWidth*.15)&&Math.abs(dx)>Math.abs(dy)*1.45){
        block=true;change(dx>0?1:-1)
      }
    });
    node.addEventListener('click',e=>{
      if(block&&e.detail){e.preventDefault();e.stopImmediatePropagation()}
      block=false
    },true);
    node.addEventListener('dragstart',e=>e.preventDefault())
  }
  // Profilde ilk sol yüz özet kartıdır. Dar alanda kart kitabın üzerinde kalır.
  function volume(box,{summary=null,length,render,fit=()=>{},compactAt=450}){
    function make(tag,cls,text){
      const node=document.createElement(tag);
      node.className=cls;
      if(text)node.textContent=text;
      return node
    }
    const root=make('div','pp-volume'),host=make('div','pp-fold'),nav=make('div','pp-pages');
    const prev=make('button','pp-prev','Önceki'),next=make('button','pp-next','Sonraki');
    for(const b of [prev,next]){
      b.type='button';b.setAttribute('aria-label',b.textContent+' sayfa')
    }
    const count=make('span','pp-count');
    count.setAttribute('aria-live','polite');count.setAttribute('aria-atomic','true');
    nav.append(prev,count,next);root.append(host,nav);
    // Profilde iki yaprak için en az 304'er px ayır. Dar yaprakta iki sütun kullan.
    const spread=()=>Boolean(summary)&&box.clientWidth>=608;
    const capacity=()=>{
      const threshold=spread()?2*380:compactAt;
      return box.clientWidth<threshold?4:6
    };
    let wide=spread(),per=capacity(),page=0;
    const leaves=()=>Math.max(1,Math.ceil(length/per));
    const max=()=>wide?Math.ceil((leaves()+1)/2):leaves();
    const paper=(i,left=false)=>render(i,left,per,max()>1,i>=leaves());
    function show(n,dir=0){
      const faces=wide?[n?paper(n*2-1,true):summary,paper(n*2)]:[paper(n)];
      page=n;
      replace(host,faces,dir);
      nav.hidden=max()<=1;
      root.classList.toggle('pp-paged',!nav.hidden);
      host.classList.toggle('sd-swipe',!nav.hidden);
      const focus=nav.contains(document.activeElement);
      prev.disabled=!n;next.disabled=n===max()-1;
      const range=wide&&n>0?(2*n+(2*n<leaves()?'–'+(2*n+1):'')):String(n+1);
      count.textContent=range+' / '+leaves();
      if(focus&&(prev.disabled||next.disabled)&&!nav.hidden)(prev.disabled?next:prev).focus({preventScroll:true});
      fit()
    }
    function move(n){
      if(n>=0&&n<max()&&n!==page)show(n,Math.sign(n-page))
    }
    function align(){
      const first=(wide?Math.max(0,page*2-1):page)*per;
      finish(host);
      per=capacity();wide=spread();
      root.classList.toggle('pp-wide',wide);
      if(!wide&&summary){summary.style.gridArea='';root.prepend(summary)}
      const leaf=Math.floor(first/per);
      show(Math.min(max()-1,wide?Math.ceil(leaf/2):leaf))
    }
    root.addEventListener('keydown',e=>{
      if(max()===1||e.altKey||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();e.stopPropagation();
      const keep=host.contains(document.activeElement);
      move(page+(e.key==='ArrowLeft'?-1:1));
      if(keep)(next.disabled?prev:next).focus({preventScroll:true})
    });
    prev.onclick=()=>move(page-1);
    next.onclick=()=>move(page+1);
    swipe(host,d=>move(page+d));
    box.replaceChildren(root);align();
    if(window.ResizeObserver){
      const observer=new ResizeObserver(()=>{
        if(!root.isConnected){observer.disconnect();return}
        if(box.clientWidth&&(per!==capacity()||wide!==spread()))align()
      });
      observer.observe(root)
    }
  }
  return {replace,swipe,finish,volume}
})();

window.StudoraAirStamps=Object.freeze({pages:StudoraPages,render,print,landmark:iso=>catalog[iso]?.[0]||'Studora Airlines'});
})();
