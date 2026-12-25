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
<defs><pattern id="pp-dots" width="4.3" height="4.3" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.35" fill="currentColor"/></pattern>
<clipPath id="pp-disc"><circle r="81"/></clipPath></defs>
<g transform="translate(139 92) rotate(-19)">
<g stroke="currentColor" stroke-width=".7" opacity=".4">
<circle r="81"/><ellipse rx="35" ry="81"/><ellipse rx="63" ry="81"/>
<path d="M0-81V81M-81 0H81M-74-33Q0-21 74-33M-74 33Q0 21 74 33M-54-60Q0-48 54-60M-54 60Q0 48 54 60"/></g>
<g clip-path="url(#pp-disc)" fill="url(#pp-dots)" opacity=".68">
<path d="M-81-70L-37-83-27-62-47-59-45-48-64-34-69-22-79-35Z
M-70 1L-54 7-44 22-55 35-63 54-79 55-83 18Z
M-40-12L-32-24-19-26-10-18 4-19 14-5 25 2 18 13 9 19 11 28 5 39-8 53-15 51-20 32-19 21-27 13-40 12-47 3Z
M-21-60L-5-76 0-63-9-43-16-39-17-51Z M-38-54L-31-49-30-37-37-38Z
M-36-33L-27-35-17-41-9-36 0-50 6-61 22-58 32-70 74-64 86-18 66-20 54-12 57 4 49 1 43-8 36 6 27-5 19-12 14-1 2-12 2-25-8-28-6-20-14-28-26-24-35-24Z
M14 32L19 24 16 40 11 42Z M44 16L57 8 60 17 74 20 68 26 52 23Z M45 43L66 27 80 43 65 67 41 57Z"/></g></g>
<path d="M21 128C-6 96 63 31 152 40S239 95 182 133" stroke="currentColor" stroke-width="1.9" stroke-dasharray="4 6" stroke-linecap="round"/>
<circle cx="21" cy="128" r="4" fill="currentColor"/><circle cx="21" cy="128" r="8" stroke="currentColor" opacity=".5"/>
<path class="pp-stars" display="none" fill="currentColor" d="M50 22q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M71 11q.5 4 4 5-3.5 1-4 5-.5-4-4-5 3.5-1 4-5M168 105q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9M183 92q1 4 5 5-4 1-5 5-1-4-5-5 4-1 5-5"/>
<g transform="translate(112 40) rotate(39) scale(1.75) translate(-12 -12)"><path class="pp-plane" d="${plane}" fill="currentColor"/></g>
</svg>`;

// Kapak rengi üyelik seviyesinden gelir (eşikler flight.js ile aynı). Arkadaşta varsayılan lacivert.
const KAPAK=[['#1b2140','#f0c06c'],['#3a3f47','#e4e8ec'],['#5b1220','#f3c56a'],['#1b1d22','#e8eaee'],['#0f2454','#c4e8ff'],['#0c0c0e','#f2bd52']];
function kapakRengi(book){
  const seviye=[10000,40000,100000,240000,500000].filter(n=>n<=integer(book?.miles)).length;
  return KAPAK[Math.min(Math.max(0,book?.skin|0),seviye)]
}
// Herkese açık albümde yalnızca ülke kodu kullanılır.
function stamp(iso,name,entry,airports){
  const art=h('span',{class:'pp-ink','aria-hidden':'true'});
  const arrival=entry?{code:entry.code,city:airports[entry.code].name,at:entry.at}:{};
  art.innerHTML=window.StudoraAirStamps.render({iso,country:name,...arrival});
  return art
}
function details(iso,name,entry,airports,book){
  const flight=records(book).find(r=>r.ok&&r.at===entry.at&&r.route?.endsWith('-'+entry.code));
  const row=(label,text)=>h('div',{class:'pp-detail'},[h('span',{text:label}),h('b',{text})]);
  openSheet(close=>[
    h('div',{class:'sh'},[h('b',{text:name+' damgası'}),h('button',{type:'button',class:'tb b',text:'Kapat',onclick:close})]),
    h('div',{class:'pp-print'},stamp(iso,name,entry,airports)),
    row('Simge',window.StudoraAirStamps.landmark(iso)),
    row('İlk iniş',airports[entry.code].name+' · '+entry.code),
    ...(entry.at?[row('Tarih',date(entry.at))]:[]),
    ...(flight?[row('Rota',flight.route.replace('-',' → ')),row('Uçuş süresi',duration(flight.sec))]:[])
  ])
}
function cover(data,own,book){
  const metric=(value,label)=>h('div',{},[h('b',{text:value}),h('span',{text:label})]);
  const node=h('div',{class:'pp-cover'}),[deri,folyo]=kapakRengi(own?book:null);
  node.style.setProperty('--deri',deri);node.style.setProperty('--folyo',folyo);
  node.innerHTML=globe+'<div class="pp-brand">'+brand+'</div>';
  const time=h('strong',{class:'pp-time'});
  const parts=duration(data.sec).split(' ');
  if(parts.length>2&&parts[0].length>2)node.classList.add('pp-long');
  if(data.km>=1000000||data.count>=10000)node.classList.add('pp-large-stats');
  time.setAttribute('aria-label',parts.join(' '));
  for(let i=0;i<parts.length;i+=2){
    time.append(h('span',{},[parts[i],h('small',{text:parts[i+1]})]))
  }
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
function album(data,total,book,catalog,own,fit,box){
  const names=new Intl.DisplayNames(['tr'],{type:'region'});
  const entries=data.countries.map(iso=>{
    const raw=book?.stamps?.[iso];
    const entry=own&&/^[A-Z]{3}$/.test(raw?.code)&&catalog.airports[raw.code]?.iso===iso
      ?{code:raw.code,at:integer(raw.at)}:null;
    const name=({US:'ABD',AE:'BAE'})[iso]||names.of(iso);
    return {iso,name,entry}
  }).sort((a,b)=>(b.entry?.at||0)-(a.entry?.at||0)||a.name.localeCompare(b.name,'tr'));
  const summary=cover(data,own,book);
  function paper(n,left,per,paged,blank){
    const sheet=h('section',{class:'pp-paper '+(left?'pp-left':'pp-right')});
    if(blank){
      const seal=h('div',{class:'pp-watermark','aria-hidden':'true'});
      seal.innerHTML=brand;sheet.append(seal);return sheet
    }
    const folio=h('div',{class:'pp-folio','aria-hidden':'true'});
    folio.innerHTML='<span>STUDORA AIRLINES</span><i></i>'+jet+'<i></i><b>'+String(n+1).padStart(2,'0')+'</b>';
    const heading=h('div',{class:'pp-heading'},[
      h('h3',{text:'Ülke damgaları'}),
      h('span',{'aria-label':total+' ülkeden '+entries.length+' tanesi gezildi'},[
        h('b',{text:String(entries.length).padStart(2,'0')}),' / '+total
      ])
    ]);
    heading.style.setProperty('--pp-progress',(total?entries.length/total*100:0)+'%');
    sheet.append(heading);
    if(!entries.length){
      const ghost=h('div',{class:'pp-ghost','aria-hidden':'true'});
      for(const iso of ['FR','IT','JP'])ghost.append(stamp(iso,names.of(iso)));
      sheet.append(h('div',{class:'pp-blank'},[
        ghost,h('b',{text:own?'İlk damganı kazan':'Henüz damga yok'}),
        h('p',{text:own?'Bir ülkeye ilk kez iniş yaptığında o ülkenin damgası buraya eklenir.':'İlk uçuş tamamlandığında ülke damgası burada görünür.'})
      ]),folio);
      return sheet
    }
    const grid=h('div',{class:'pp-stamps'});
    for(const {iso,name,entry} of entries.slice(n*per,(n+1)*per)){
      const art=stamp(iso,name,entry,catalog.airports);
      const title=name+' · '+window.StudoraAirStamps.landmark(iso);
      grid.append(entry?h('button',{type:'button',class:'pp-stamp','aria-label':title+' damgasını aç',onclick:()=>details(iso,name,entry,catalog.airports,book)},art)
        :h('div',{class:'pp-stamp',role:'img','aria-label':title+' damgası'},art))
    }
    grid.dataset.filled=grid.childElementCount;
    if(paged)while(grid.childElementCount<per)grid.append(h('div',{class:'pp-space','aria-hidden':'true'}));
    grid.dataset.size=grid.childElementCount;
    sheet.append(grid,folio);
    return sheet
  }
  window.StudoraAirStamps.pages.volume(box,{summary,length:entries.length,render:paper,fit})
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
      h('div',{},[h('b',{text:duration(integer(r.sec))}),h('small',{class:r.ok?'pp-done':'pp-partial',text:r.ok?'Tamamlandı':'Yarım kaldı'})])
    ]))
  }
  panel.append(list);
  if(list.children.length>3)panel.append(expand(list,3,fit,'Tüm kayıtlar'));
  return panel
}
async function show(box,user,current,fit){
  const own=user===me();
  box.replaceChildren(iskelet(1,'isk-ps'));fit();
  /* arkadaşın pasaportu önce cihazdaki son hâliyle çizilir */
  const onb=own?null:(DEPO.al('pas')||{})[user],taze=own?null:T(onde(ref(user).get()),9000).then(s=>{const d=s.exists?s.data():null;if(d)DEPO.kisi('pas',user,d);return d});
  if(taze)taze.catch(()=>{});
  const catalog=await T(window.StudoraAirHost.catalog());if(!current())return;
  if(onb){ciz(JSON.parse(JSON.stringify(onb)));const d=await taze.catch(()=>null);if(!d||!current()||JSON.stringify(d)===JSON.stringify(onb))return;return ciz(d)}
  const gelen=own?null:await taze;if(!current())return;
  return ciz(gelen);
  function ciz(gelen){
  box.replaceChildren();
  const book=own?S.airBook||{}:null;
  const data=own?summary(book):gelen||summary();
  const available=new Set(Object.values(catalog.airports).map(a=>a.iso));
  data.countries=[...new Set(data.countries.filter(iso=>available.has(iso)))];
  album(data,available.size,book,catalog,own,fit,box);
  if(own&&records(book).length)box.append(historyPanel(book,catalog.airports,fit));
  fit()
  }
}
window.StudoraPassport={show,sync};
})();
