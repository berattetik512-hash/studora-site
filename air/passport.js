/* Studora Airlines • profil pasaportu */
(()=>{
'use strict';
const ref=user=>db.collection('passports').doc(user);
const integer=n=>Number.isSafeInteger(n)&&n>0?n:0;
const number=n=>n.toLocaleString('tr-TR');
const date=at=>new Date(at).toLocaleDateString('tr-TR',{day:'2-digit',month:'short',year:'numeric'});
const duration=sec=>{
  const min=Math.floor(sec/60);
  if(!min)return sec?sec+' sn':'0 dk';
  return [min>=60?number(Math.floor(min/60))+' sa':'',min%60?min%60+' dk':''].filter(Boolean).join(' ')
};
const records=b=>Array.isArray(b.records)?b.records:[];

// Sadece toplamlar ve alfabetik ülke kodları paylaşılır. İlk inişler ve kayıtlar özeldir.
function summary(b={}){
  const done=records(b).filter(r=>r.ok);
  return {
    count:integer(b.count),km:integer(b.km),
    sec:done.reduce((n,r)=>n+integer(r.sec),integer(b.archivedSec)),
    partial:integer(b.count)>integer(b.archivedCount)+done.length,
    countries:Object.keys(b.stamps||{}).filter(c=>/^[A-Z]{2}$/.test(c)).sort()
  }
}
let lastSync='';
function sync(){
  const owner=me();
  if(!owner||!S?.airBook)return;
  const data=summary(S.airBook),key=JSON.stringify([owner,data]);
  if(key===lastSync)return;
  lastSync=key;
  ref(owner).set(data).catch(e=>{
    if(lastSync===key)lastSync='';
    console.warn('Pasaport özeti kaydedilemedi',e.code)
  })
}

const plane='M21.5 2.5c-1-1-2.8-.4-4 1l-5.1 5.1-8.8-1.5-1.5 1.6 7.1 3.4-4.1 4.5-2.6-.2-1 1 3.7 1.6 1.6 3.7 1-1-.2-2.6 4.5-4.1 3.4 7.1 1.6-1.5-1.5-8.8 5.1-5.1c1.2-1.2 1.9-3 1-4Z';
const jet='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="'+plane+'"/></svg>';
const brand='<svg viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M2 30 16 10h9L11 30zm12 0L31 5h7L22 30zm11 0 9-13-2 13z"/></svg> Studora Airlines';
const globe=`<svg class="pp-sky" viewBox="0 0 218 172" fill="none" aria-hidden="true">
<defs><pattern id="pp-dots" width="4.3" height="4.3" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.35" fill="#91d3ff"/></pattern>
<clipPath id="pp-disc"><circle r="81"/></clipPath></defs>
<g transform="translate(139 92) rotate(-19)">
<g stroke="#85beff" stroke-width=".7" opacity=".46">
<circle r="81"/><ellipse rx="35" ry="81"/><ellipse rx="63" ry="81"/>
<path d="M0-81V81M-81 0H81M-74-33Q0-21 74-33M-74 33Q0 21 74 33M-54-60Q0-48 54-60M-54 60Q0 48 54 60"/></g>
<g clip-path="url(#pp-disc)" fill="url(#pp-dots)" opacity=".68">
<path d="M-81-70L-37-83-27-62-47-59-45-48-64-34-69-22-79-35Z
M-70 1L-54 7-44 22-55 35-63 54-79 55-83 18Z
M-40-12L-32-24-19-26-10-18 4-19 14-5 25 2 18 13 9 19 11 28 5 39-8 53-15 51-20 32-19 21-27 13-40 12-47 3Z
M-21-60L-5-76 0-63-9-43-16-39-17-51Z M-38-54L-31-49-30-37-37-38Z
M-36-33L-27-35-17-41-9-36 0-50 6-61 22-58 32-70 74-64 86-18 66-20 54-12 57 4 49 1 43-8 36 6 27-5 19-12 14-1 2-12 2-25-8-28-6-20-14-28-26-24-35-24Z
M14 32L19 24 16 40 11 42Z M44 16L57 8 60 17 74 20 68 26 52 23Z M45 43L66 27 80 43 65 67 41 57Z"/></g></g>
<path d="M21 128C-6 96 63 31 152 40S239 95 182 133" stroke="#ffe396" stroke-width="1.9" stroke-dasharray="4 6" stroke-linecap="round"/>
<circle cx="21" cy="128" r="4" fill="#ffdb87"/><circle cx="21" cy="128" r="8" stroke="#ffdb87" opacity=".5"/>
<g transform="translate(112 40) rotate(39) scale(1.75) translate(-12 -12)"><path d="${plane}" fill="#ffdc88"/></g>
</svg>`;

// 60 × 40 damga çizimleri. Her ülke için farklı bir siluet.
const marks={
 FR:'M12 37Q26 24 28 6H32Q34 24 48 37H40Q30 24 20 37ZM30 1V6M19 26H41M24 17H36M24 23L36 27M36 23L24 27M5 37H55',
 IT:'M5 36V16Q14 6 36 4V12Q49 13 55 18V36ZM6 19Q32 10 54 21M6 28Q32 21 54 29M11 36V32Q14 27 17 32V36M24 36V30Q27 25 30 30V36M37 36V31Q40 26 43 31V36M49 36V32M12 21V24M20 19V22M28 18V21M36 18V21M44 20V23M50 22V25',
 JP:'M6 6Q30 12 54 6L51 11Q30 15 9 11ZM13 12L10 37H15L18 13M42 13L45 37H50L47 12M7 19H53M7 22H53M28 14V18M32 14V18M7 37H19M41 37H53',
 TR:'M3 36H57M8 36V13L11 3L14 13V36M46 36V13L49 3L52 13V36M6 17H16M44 17H54M14 30Q14 24 19 23V20H41V23Q46 24 46 30ZM19 20Q19 11 30 8Q41 11 41 20M30 8V3M25 36V32Q30 25 35 32V36',
 GB:'M19 36V13H41V36M17 13H43L35 7 30 1 25 7ZM16 30H44M23 36V30M30 36V30M37 36V30M30 16A6 6 0 1 0 30.1 16M30 18V22L33 24M9 36H51',
 GR:'M4 15L30 3 56 15ZM10 19H50M8 32H52M4 36H56M14 19V32M18 19V32M28 19V32M32 19V32M42 19V32M46 19V32M28 10H32',
 EG:'M1 34L21 5 41 34ZM21 5L28 34M33 21L42 12 59 34H42M42 12L48 34M4 38H55M45 4A3 3 0 1 0 45.1 4',
 AE:'M5 37H55M12 37L14 25H19V19H23V12H27L30 1 32 14H36V22H40V28H45L48 37M27 13V33M33 16V33M38 24V33M21 23V33',
 NL:'M18 37L22 20H38L42 37ZM30 18L13 4 10 9 27 19 15 31 10 27 29 18 47 4 50 9 32 19 45 31 50 27ZM27 37V31Q30 27 33 31V37M5 37H55',
 US:'M4 36H56M13 36V10L16 5 19 10V36M41 36V10L44 5 47 10V36M2 28H58M3 22Q11 18 13 12M19 12Q30 33 41 12M47 12Q49 18 57 22M24 19V28M30 23V28M36 19V28',
 AU:'M3 29H57L50 35H10ZM13 28L4 10Q22 10 29 28M27 23L20 4Q43 6 41 28M37 27Q44 15 56 16L48 28M4 38H56',
 CA:'M30 38V28L14 31 17 26 5 16 12 15 11 9 19 12 21 7 25 11 30 1 35 11 39 7 41 12 49 9 48 15 55 16 43 26 46 31 30 28',
 BR:'M8 37L22 32H38L52 37ZM23 32L26 16 7 12 5 8 26 10Q23 2 30 2Q37 2 34 10L55 8 53 12 34 16 38 32M30 18V28',
 ES:'M5 37H55M9 37V21L13 8 17 21V27L21 15 24 3 27 16 30 1 33 16 36 3 39 15 43 27V21L47 8 51 21V37M25 37V30L30 24 35 30V37M13 31V27M47 31V27',
 DE:'M4 37H56M10 35V17H50V35M6 17H54V13H6ZM15 13V9H45V13M16 18V34M23 18V34M37 18V34M44 18V34M25 9L21 3 30 6 39 3 35 9',
 IS:'M2 34L23 6 32 17 39 9 58 34ZM14 18L23 15 26 20 32 17 47 34M38 20L42 17 47 21M48 3L50 6 54 7 50 9 48 13 46 9 43 7 46 6Z',
 ZA:'M2 32L12 23 17 10H39L45 21 50 17 58 32ZM7 37Q15 33 23 37T39 37T55 37M18 16H36M22 22H39M48 3A4 4 0 1 0 48.1 3',
 TH:'M4 36H56M9 36V24H51V36M5 24Q24 18 30 5Q36 18 55 24ZM12 16Q24 13 30 5Q36 13 48 16M30 6V1M23 36V30L30 26 37 30V36M15 28V35M45 28V35',
 MY:'M8 37H52M14 37V18H17V11L21 3 25 11V18H28V37M32 37V18H35V11L39 3 43 11V18H46V37M14 26H46M14 23H46M16 31H25M35 31H44M21 4V1M39 4V1',
 SG:'M4 12Q30 11 55 2L50 10Q29 18 9 16ZM12 16L8 32H16L19 16M26 15V32H34V14M41 12L44 32H52L48 11M5 37Q12 33 20 37T36 37T52 37',
 KR:'M6 36H54M12 36V24H48V36M4 21Q22 22 30 12Q38 22 56 21L50 25H10ZM16 16V11H44V16M10 9Q23 10 30 3Q37 10 50 9L46 12H14ZM25 36V31Q30 24 35 31V36',
 DK:'M7 36Q18 32 28 36T50 36M4 26H55L46 32H13ZM29 25V3L48 21H29M25 8L11 22H25ZM30 3L39 4 30 7',
 FI:'M4 37H56M10 37V24L19 19H41L50 24V37M18 19V16H42V19M21 16Q21 8 30 6Q39 8 39 16M30 6V1M16 28V35M23 28V35M30 28V35M37 28V35M44 28V35M9 25H51',
 AT:'M6 37L20 12 25 20 34 3 54 37ZM28 15L34 19 40 14M17 37L22 29M6 6H12M8 3V9M49 6V12M46 9H52',
 GE:'M3 36L14 23 21 30M39 29L46 21 57 36ZM21 36V21L25 19V13L30 6 35 13V19L39 21V36ZM30 6V1M27 3H33M21 22H39M29 26V32',
 CZ:'M5 37H55M11 37V17L17 3 23 17V27M37 27V17L43 3 49 17V37M9 17H25M35 17H51M23 22L30 15 37 22V37H23ZM17 23V29M43 23V29M28 36V29H32V36',
 HU:'M3 36H57M6 34V24L11 17 16 24H44L49 17 54 24V34M18 24Q18 14 24 13L30 4 36 13Q42 14 42 24M30 4V1M20 28V32M40 28V32M26 36V30Q30 24 34 30V36',
 HR:'M6 35V14H10V18H15V14H20V35M40 35V14H45V18H50V14H54V35M20 22H40M26 35V29Q30 24 34 29V35M4 35H56M30 21V4L41 7 30 11',
 EE:'M4 37H56M9 36V20L17 8 25 20V36M6 20H28M26 36V25L33 18 40 25V36M36 21V13L44 2 52 13V36M34 13H54M15 25V29M44 18V25M32 29V35',
 LV:'M2 36H58M8 35V23L16 17 24 23V35M24 35V17H36V35M22 17L30 2 38 17ZM36 35V23L44 15 52 23V35M29 34V26M15 28V32M45 28V32',
 SK:'M5 36H55M10 36V10L13 4 16 10V16H44V10L47 4 50 10V36ZM21 24V29M39 24V29M27 36V29Q30 23 33 29V36M11 21H49',
 SI:'M2 36Q10 32 18 36T34 36T50 36M2 28L14 11 24 24M36 23L46 7 58 28M17 32Q29 22 43 32M25 28V16H35V29M22 16L30 4 38 16ZM30 20V24',
 BG:'M4 37H56M8 36V26Q16 14 24 26M36 26Q44 14 52 26V36M18 20Q18 9 30 6Q42 9 42 20ZM30 6V1M24 36V26Q30 20 36 26V36M15 29V33M45 29V33',
 RO:'M4 36H56M10 36V18H22V36M7 18L16 4 25 18ZM37 36V12H49V36M34 12L43 2 52 12ZM22 25L29 16 37 25M16 24V29M43 18V24M27 36V29H32V36'
};
const palette=['#2e50a6','#b23641','#067366','#7540a3','#ad5019','#196585'];
const frames=[
 '<circle cx="80" cy="69" r="65"/><circle cx="80" cy="69" r="60" stroke-width="1.4"/>',
 '<rect x="6" y="12" width="148" height="114" rx="16"/><rect x="11" y="17" width="138" height="104" rx="12" stroke-width="1.4"/>',
 '<path d="M27 10H133L154 31V107L133 128H27L6 107V31Z"/><path d="M29 15H131L149 33V105L131 123H29L11 105V33Z" stroke-width="1.4"/>',
 '<ellipse cx="80" cy="69" rx="76" ry="63"/><ellipse cx="80" cy="69" rx="71" ry="58" stroke-dasharray="2 3" stroke-width="1.5"/>'
];
function stamp(iso,name,entry){
  const k=Math.max(0,Object.keys(marks).indexOf(iso)),frame=k%frames.length;
  const width=[108,128,126,126][frame];
  const size=Math.min(18,(width-4)/(.72*name.length));
  const art=h('span',{class:'pp-ink','aria-hidden':'true',style:'color:'+palette[k%palette.length]+';--tilt:'+[-7,5,-4,6,-5,4][k%6]+'deg'});
  art.innerHTML=`<svg viewBox="0 0 160 138">
    <g fill="none" stroke="currentColor" stroke-width="3">${frames[frame]}</g>
    <g stroke="currentColor" fill="none" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" transform="translate(54 35) scale(.86)">
      <path d="${marks[iso]||plane}"/></g>
    <g fill="currentColor" text-anchor="middle" font-weight="800">
      <text x="80" y="32" font-size="13" letter-spacing="2">${entry?.code||iso}</text>
      <path d="M40 48l2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z M120 48l2 4 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1Z"/>
      <text x="80" y="88" font-size="${size}"></text>
      <path stroke="currentColor" stroke-width="1.5" d="M39 94H121"/>
      <text x="80" y="110" font-size="12.5" letter-spacing=".5"></text>
    </g></svg>`;
  const labels=art.querySelectorAll('text');
  labels[1].textContent=name.toLocaleUpperCase('tr');
  labels[2].textContent=entry?.at?date(entry.at).toLocaleUpperCase('tr'):'STUDORA';
  return art
}
function details(iso,name,entry,airports,book){
  const flight=records(book).find(r=>r.ok&&r.at===entry.at&&r.route?.endsWith('-'+entry.code));
  const row=(label,text)=>h('div',{class:'pp-detail'},[h('span',{text:label}),h('b',{text})]);
  openSheet(close=>[
    h('div',{class:'sh'},[h('b',{text:name+' damgası'}),h('button',{type:'button',class:'tb b',text:'Kapat',onclick:close})]),
    h('div',{class:'pp-print'},stamp(iso,name,entry)),
    row('İlk iniş',airports[entry.code].name+' · '+entry.code),
    ...(entry.at?[row('Tarih',date(entry.at))]:[]),
    ...(flight?[row('Rota',flight.route.replace('-',' → ')),row('Uçuş süresi',duration(flight.sec))]:[])
  ])
}
function cover(data,own){
  const metric=(value,label)=>h('div',{},[h('b',{text:value}),h('span',{text:label})]);
  const node=h('div',{class:'pp-cover'});
  node.innerHTML=globe+'<div class="pp-brand">'+brand+'</div>';
  const time=h('strong',{class:'pp-time'});
  duration(data.sec).split(' ').forEach((v,i)=>time.append(i%2?h('small',{text:v}):v));
  node.append(h('div',{class:'pp-caption',text:'Uçuş süresi'+(data.partial?' · en az':'')}),time,
    h('div',{class:'pp-stats'},[
      metric(number(data.count),'Uçuş'),
      metric(number(data.countries.length),'Gezilen ülke'),
      metric(number(data.km)+' km','Mesafe')
    ]));
  if(data.partial)node.append(h('div',{class:'pp-foot',text:'Bazı eski uçuşların süresi kayıtlı değil.'}));
  if(own){
    const launch=h('button',{class:'pp-plan',type:'button',onclick:()=>$('#air-open').click()});
    launch.innerHTML=jet;
    launch.append(S.airLive||S.airWait||window.StudoraAir?.background?'Uçuşa dön':'Uçuş planla');
    node.append(launch)
  }
  return node
}
function album(data,total,book,catalog,own,fit){
  const names=new Intl.DisplayNames(['tr'],{type:'region'});
  const entries=data.countries.map(iso=>{
    const raw=book?.stamps?.[iso];
    const entry=own&&/^[A-Z]{3}$/.test(raw?.code)&&catalog.airports[raw.code]?.iso===iso
      ?{code:raw.code,at:integer(raw.at)}:null;
    const name=({US:'ABD',AE:'BAE'})[iso]||names.of(iso);
    return {iso,name,entry}
  }).sort((a,b)=>(b.entry?.at||0)-(a.entry?.at||0)||a.name.localeCompare(b.name,'tr'));
  const paper=h('section',{class:'pp-paper'},[
    h('div',{class:'pp-heading'},[h('h3',{text:'Ülke damgaları'}),
      h('span',{text:entries.length+' / '+total,'aria-label':total+' ülkeden '+entries.length+' tanesi gezildi'})])
  ]);
  if(!entries.length){
    const ghost=h('div',{class:'pp-ghost','aria-hidden':'true'});
    for(const iso of ['FR','IT','JP'])ghost.append(stamp(iso,names.of(iso)));
    paper.append(h('div',{class:'pp-blank'},[
      ghost,h('b',{text:own?'İlk damganı kazan':'Henüz damga yok'}),
      h('p',{text:own?'Bir ülkeye ilk kez iniş yaptığında o ülkenin damgası buraya eklenir.':'İlk uçuş tamamlandığında ülke damgası burada görünür.'})
    ]));
    return paper
  }
  const grid=h('div',{class:'pp-stamps'});
  for(const {iso,name,entry} of entries){
    const art=stamp(iso,name,entry);
    grid.append(entry?h('button',{type:'button',class:'pp-stamp','aria-label':name+' damgasını aç',onclick:()=>details(iso,name,entry,catalog.airports,book)},art)
      :h('div',{class:'pp-stamp',role:'img','aria-label':name+' damgası'},art))
  }
  paper.append(grid);
  if(entries.length>6){
    const prev=h('button',{type:'button',text:'Önceki'}),next=h('button',{type:'button',text:'Sonraki'});
    const count=h('span',{'aria-live':'polite'});
    let page=0;
    const turn=n=>{
      page=n;
      [...grid.children].forEach((item,i)=>item.hidden=Math.floor(i/6)!==n);
      prev.disabled=!n;next.disabled=(n+1)*6>=entries.length;
      count.textContent=(n+1)+' / '+Math.ceil(entries.length/6);
      fit()
    };
    prev.onclick=()=>turn(page-1);next.onclick=()=>turn(page+1);
    paper.append(h('div',{class:'pp-pages'},[prev,count,next]));turn(0)
  }
  return paper
}
function expand(list,limit,fit,label){
  const btn=h('button',{type:'button',class:'pp-more'});
  function set(open){
    btn.setAttribute('aria-expanded',String(open));
    btn.textContent=open?'Daha az göster':label+' ('+list.children.length+')';
    [...list.children].forEach((row,i)=>row.hidden=!open&&i>=limit)
  }
  btn.onclick=()=>{set(btn.getAttribute('aria-expanded')!=='true');fit()};
  set(false);
  return btn
}
function historyPanel(book,airports,fit){
  const panel=h('section',{class:'pp-recent'},h('h3',{text:'Son uçuşlar'}));
  const list=h('div');
  for(const r of records(book)){
    const [a,b]=String(r.route).split('-');
    if(!airports[a]||!airports[b])continue;
    const icon=h('span',{class:'pp-jet','aria-hidden':'true'});icon.innerHTML=jet;
    list.append(h('div',{class:'pp-row'},[
      icon,h('div',{},[h('b',{text:airports[a].name+' → '+airports[b].name}),h('small',{text:date(r.at)})]),
      h('div',{},[h('b',{text:duration(integer(r.sec))}),h('small',{text:r.ok?'Tamamlandı':'Yarım kaldı'})])
    ]))
  }
  panel.append(list);
  if(list.children.length>3)panel.append(expand(list,3,fit,'Tüm kayıtlar'));
  return panel
}
async function show(box,user,current,fit){
  const own=user===me();
  box.replaceChildren(h('div',{class:'empty',text:'Pasaport yükleniyor…'}));fit();
  const [catalog,snap]=await Promise.all([T(window.StudoraAirHost.catalog()),
    own?null:ref(user).get({source:'server'})]);
  if(!current())return;
  const book=own?S.airBook||{}:null;
  const data=own?summary(book):snap.exists?snap.data():summary();
  const available=new Set(Object.values(catalog.airports).map(a=>a.iso));
  data.countries=[...new Set(data.countries.filter(iso=>available.has(iso)))];
  const spread=h('div',{class:'pp-spread'},[
    cover(data,own),album(data,available.size,book,catalog,own,fit)
  ]);
  box.replaceChildren(spread);
  if(own&&records(book).length)box.append(historyPanel(book,catalog.airports,fit));
  fit()
}
window.StudoraPassport={show,sync};
})();
