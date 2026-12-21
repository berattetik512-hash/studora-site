(()=>{
'use strict';
const H=window.StudoraAirHost,M=window.StudoraAirMap,{airports:A,minutes:D}=window.StudoraAirData;
const root=document.createElement('section');
root.id='sdAir';root.hidden=true;root.lang='tr';root.setAttribute('aria-label','Studora Airlines');document.body.append(root);
const $=s=>root.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
const icons={
 cup:'M3 9h14v6a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5zM17 10h1.5a3 3 0 0 1 0 6H17M6 6c1-1-1-2 0-3M10 6c1-1-1-2 0-3M14 6c1-1-1-2 0-3',
 chat:'M8.5 18.5 3 22V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3v9.5a3 3 0 0 1-3 3zM7.5 8.5h9m-9 5h5',
 send:'M12 20V4m-7 7 7-7 7 7',
 plane:'M21.5 2.5c-1-1-2.8-.4-4 1l-5.1 5.1-8.8-1.5-1.5 1.6 7.1 3.4-4.1 4.5-2.6-.2-1 1 3.7 1.6 1.6 3.7 1-1-.2-2.6 4.5-4.1 3.4 7.1 1.6-1.5-1.5-8.8 5.1-5.1c1.2-1.2 1.9-3 1-4Z',
 sound:'M3 15v-3a9 9 0 0 1 18 0v3M3 13h4v8H5a2 2 0 0 1-2-2zM21 13h-4v8h2a2 2 0 0 0 2-2z',
 pass:'M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 18h8M8 10a4 4 0 1 0 8 0 4 4 0 1 0-8 0m4-4q-4 4 0 8 4-4 0-8M8 10h8',
 close:'M6 6l12 12M6 18 18 6',next:'M5 12h14m-6-6 6 6-6 6',back:'M19 12H5m6 6-6-6 6-6',down:'M6 9l6 6 6-6',
 clock:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2',
 pin:'M19 10q0 4-7 12-7-8-7-12a7 7 0 0 1 14 0ZM10 10a2 2 0 1 0 4 0 2 2 0 1 0-4 0',
 group:'M7.5 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9ZM1 21v-1a6.5 5 0 0 1 13 0v1M16 4a4 4 0 0 1 0 8M18 15q5 .5 5 6',
 done:'M4 12l5 5L20 6',plus:'M5 12h14M12 5v14',minus:'M5 12h14',target:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 9v6M9 12h6',
 seat:'M6 16V6q0-3 3-3h6q3 0 3 3v10M3 13v5a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-5M4 16h16M7 20v2M17 20v2',
 cut:'M9 6a3 3 0 1 0-6 0 3 3 0 1 0 6 0Zm0 12a3 3 0 1 0-6 0 3 3 0 1 0 6 0ZM8 8l13 12M8 16 21 4',
 globe:'M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M12 2q-8 10 0 20 8-10 0-20M2 12h20',
 pause:'M8 5v14M16 5v14', play:'M6 4l13 8-13 8Z',
 follow:'M3 10l18-7-7 18-2-9z',
 route:'M5 5h10a4 4 0 1 1 0 8H9a3 3 0 0 0 0 6h10M3 5a2 2 0 1 1 4 0 2 2 0 1 1-4 0M17 19a2 2 0 1 1 4 0 2 2 0 1 1-4 0',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 save:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
 book:'M12 6Q6 3 2 5v14q4-2 10 1 6-3 10-1V5q-4-2-10 1v14',
 search:'M16 16l6 6M3 10a7 7 0 1 0 14 0 7 7 0 1 0-14 0',
 info:'M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 11v5M12 8h.01'
};
const ic=(name,w=19)=>'<svg style="width:'+w+'px;height:'+w+'px" width="'+w+'" height="'+w+'" viewBox="0 0 24 24" fill="'+(name==='plane'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(name==='plane'?'.7':'1.7')+'" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[name]+'"/></svg>';
const btn=(id,html,cls='',title='')=>'<button type="button" data-do="'+esc(id)+'" class="'+cls+'" '+(title?'aria-label="'+esc(title)+'" title="'+esc(title)+'"':'')+'>'+html+'</button>';
const ico=(id,key,title)=>btn(id,ic(key),'sa-icon',title);
const logo='<svg class="sa-logo" width="34" height="34" viewBox="0 0 40 40" fill="currentColor" aria-hidden="true"><path d="M2 30 16 10h9L11 30zm12 0L31 5h7L22 30zm11 0 9-13-2 13z"/></svg>';
const nf=new Intl.NumberFormat('tr-TR'),rf=new Intl.DisplayNames(['tr'],{type:'region'});
const country=c=>rf.of(A[c].iso),km=n=>nf.format(n)+' km',city=c=>A[c].name;
const hours=n=>[n>=60?Math.floor(n/60)+' sa':'',n%60?n%60+' dk':''].filter(Boolean).join(' ');
const pad=n=>String(n).padStart(2,'0'),clock=n=>[Math.floor(n/3600),Math.floor(n/60)%60,n%60].map(pad).join(':');
const date=t=>new Date(t).toLocaleDateString('tr-TR',{day:'2-digit',month:'short',year:'numeric'});
const time=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
const code=()=>Array.from(crypto.getRandomValues(new Uint8Array(12)),n=>n.toString(16).padStart(2,'0')).join('');
const num=r=>'ST '+(Object.keys(D).indexOf(r)+201);
const dist=r=>M.arc(...r.split('-')).km;
const rare=c=>['KEF','HND','CPT','GRU','CTS','JTR','SYD','TLL','FUK'].includes(c);
const seats=Array.from({length:180},(_,i)=>(1+Math.floor(i/6))+'ABCDEF'[i%6]);
const ts=x=>x?.toMillis?.()??x;
const state=()=>H.store;
function book(){
  return state().airBook??={count:0,km:0,last:'',stamps:{},records:[],group:0,rare:0}
}
let from='IST',to='FCO',goal=165,lesson,seat,screen,profile,map,cut=false,flight,shared=null,crew=null,stopWatching,locked=false,modal,focusBack,watchdog,owner,flashTimer,originFocus,lastBeat,prevStep;
const route=()=>from+'-'+to;
const duration=()=>D[route()];
const course=()=>H.lessons().find(x=>x[0]===lesson)?.[1]||'Çalışma';
const my=()=>crew?.crew?.[H.user];
const host=()=>shared?.owner===H.user;
const fast=()=>H.demo&&(shared?crew?.demo:H.quick);
const popover=()=>$('.sa-modal');

function flash(msg){
 const e=$('.sa-flash');if(!e)return;
 e.textContent=msg;e.hidden=false;clearTimeout(flashTimer);flashTimer=setTimeout(()=>e.hidden=true,4000)
}
function error(e){
 console.warn(e);
 flash(e.code==='permission-denied'?'Bu işlem için izin yok. Oda üyeliğini ve uçuş kurallarını kontrol et.':e.message?.startsWith('!')?e.message.slice(1):'Bağlantı kurulamadı. Tekrar dene.')
}
function ensure(test,message){if(!test)throw Error('!'+message)}
async function once(fn){
 if(locked)return;locked=true;root.setAttribute('aria-busy','true');
 try{await fn()}catch(e){error(e)}finally{locked=false;root.removeAttribute('aria-busy')}
}
function header(){
 const inFlight=screen==='live';
 return '<header class="sa-top"><div class="sa-brand">'+logo+'<span>Studora <b>Airlines</b></span></div><nav>'+
 (inFlight?'<div class="sa-num">'+num(route())+'<i></i>'+from+' → '+to+'</div>':
 btn('plan',ic('plane')+'Uçuş','sa-tab '+(screen!=='passport'?'sel':''))+
 btn('passport',ic('pass')+'Pasaport','sa-tab '+(screen==='passport'?'sel':'')))+
 '</nav><div class="sa-tools">'+(H.demo&&!inFlight&&!shared?btn('speed',fast()?'20 sn demo':'Hızlı dene','sa-demo '+(fast()?'sel':''),'Önizlemede 20 saniyelik uçuşu aç veya kapat'):'')+
 (inFlight?btn('minimize',ic('minus')+'<span>Arka plana al</span>','sa-icon sa-minimize','Arka plana al'):'')+
 ico('sound','sound','Ortam sesleri')+ico('close','close',inFlight?'Uçuşu sonlandır':'Kapat')+'</div></header>'
}
function layout(page,html){
 stopCabin();
 // Keep the same composer and draft as the passengers move from the lobby to the flight.
 const previous=chat?.box;
 root.classList.remove('sa-paused','sa-resting');
 map?.stop();map=null;modal=null;screen=page;
 root.dataset.screen=page;root.innerHTML=header()+'<main>'+html+'</main><div class="sa-modal" hidden></div><div class="sa-flash" role="status" hidden></div>';
 const slot=$('.sa-chat');
 if(slot){
   if(previous){slot.replaceWith(previous);chat.seatsChanged()}
   else chat=mountChat(shared.id);
   if(page!=='live')chat.connect()
 }else chat?.suspend();
 root.scrollTop=0;root.tabIndex=-1;if(!root.hidden)root.focus({preventScroll:true});
 soundDot()
}
const controls=()=>'<div class="sa-controls">'+ico('plus','plus','Yaklaş')+ico('minus','minus','Uzaklaş')+'<i></i>'+ico('world','globe','Dünyayı göster')+ico('reset','route','Tüm rotayı göster')+'</div>'+btn('credits',ic('info',14)+'<span>© OpenStreetMap</span>','sa-credit','Harita bilgileri');
function credits(){
 sheet('credits','Harita bilgileri','<div class="sa-sources"><p>Yer adları <a href="https://www.geonames.org/" target="_blank" rel="noopener noreferrer">GeoNames</a> verilerinden Türkçe adlar ve ölçek düzeyleri eklenerek hazırlandı. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a></p><p>Kıyılar, sınırlar ve ana yollar · Natural Earth</p><p>Yakın plandaki ek yollar · <a href="https://openfreemap.org/" target="_blank" rel="noopener noreferrer">OpenFreeMap</a> © <a href="https://openmaptiles.org/" target="_blank" rel="noopener noreferrer">OpenMapTiles</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap katkıcıları</a></p><p>Konum, hız ve irtifa çalışma sürene göre simüle edilir.</p></div>')
}

function side(){
 return '<div class="sa-earth"><div class="sa-world" role="img" aria-label="'+city(from)+' ile '+city(to)+' arasındaki uçuş rotası"></div>'+controls()+'<div class="sa-path"><span>'+from+'</span><i></i>'+ic('plane',21)+'<i></i><span>'+to+'</span><em>'+km(dist(route()))+'</em></div></div>'
}
function field(action,key,label,value){
 return btn(action,ic(key,20)+'<span><small>'+label+'</small><strong>'+esc(value)+'</strong></span>'+ic('down',16),'sa-field')
}
const routes=()=>Object.keys(D).filter(k=>k.startsWith(from+'-')).sort((a,b)=>Math.abs(D[a]-goal)-Math.abs(D[b]-goal)||D[a]-D[b]).map(k=>k.slice(4));
function option(c){
 const selected=to===c;
 return btn('pick:'+c,'<span class="sa-code">'+c+'</span><span class="sa-city">'+city(c)+'<small>'+country(c)+'</small></span>'+(rare(c)?ic('star',15):'')+'<span class="sa-min">'+hours(D[from+'-'+c])+'</span><span class="sa-radio">'+(selected?ic('done',13):'')+'</span>','sa-option '+(selected?'sel':''))
}
function plan(){
 // Re-rendering for a new route keeps the page position and the map camera.
 const again=screen==='plan'&&root.dataset.screen==='plan',scroll=again?root.scrollTop:0,view=again?map?.view?.():null;
 const list=routes();if(!list.includes(to))to=list[0];
 if(crew&&!expired(crew))return lobby();
 if(shared&&!host())return waiting();
 const sorted=list.slice(0,3);if(!sorted.includes(to))sorted[2]=to;
 layout('plan','<div class="sa-panel">'+(shared?'<div class="sa-kicker">'+ic('group',16)+'ORTAK UÇUŞ</div>':'')+
 '<h1>Uçuşunu planla</h1>'+
 '<div class="sa-fields">'+field('origin','pin','Kalkış',city(from))+
 field('goal','clock','Çalışma süresi',hours(goal))+'</div>'+
 '<div class="sa-label"><b>Önerilen rotalar</b>'+btn('all','Tümü ('+list.length+') '+ic('next',15),'sa-link')+'</div>'+
 '<div class="sa-options">'+sorted.map(option).join('')+'</div>'+

 btn('ticket',(shared?'Ortak uçuş oluştur':'Bilet oluştur')+' '+ic('next',20),'sa-primary')+
 (shared?btn('solo','Tek başıma uç','sa-plain'):btn('shared',ic('group',18)+'Arkadaşlarla uç','sa-plain'))+
 '</div>'+side());
 map=M.make($('.sa-world'),from,to,undefined,false,view);
 if(scroll)root.scrollTop=scroll
}
function sheet(key,title,content){
 if(key!=='cabin')stopCabin();
 if(!modal)focusBack=document.activeElement;
 modal=key;const shell=popover();shell.hidden=false;
 shell.innerHTML='<div role="dialog" aria-modal="true" aria-label="'+esc(title)+'" class="sa-sheet"><div class="sa-heading"><h2>'+title+'</h2>'+ico('dismiss','close','Kapat')+'</div>'+content+'</div>';
 (shell.querySelector('input[type=search]')||shell.querySelector('button')).focus({preventScroll:true})
}
function dismiss(){
 stopCabin();
 if(!modal)return;modal=null;popover().hidden=true;popover().replaceChildren();focusBack?.focus({preventScroll:true})
}
function choose(all){
 let items=all?routes():Object.keys(A).sort((a,b)=>city(a).localeCompare(city(b),'tr'));
 sheet(all?'all':'origin',all?'Tüm rotalar':'Kalkış havalimanı','<label class="sa-find">'+ic('search')+'<input type="search" placeholder="Şehir, ülke veya kod ara" aria-label="Şehir, ülke veya kod ara"></label><div class="sa-scroll"></div>');
 const normalize=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
 const show=v=>{
   const shown=items.filter(c=>normalize([c,city(c),country(c)].join(' ')).includes(normalize(v.trim())));
   $('.sa-scroll').innerHTML=shown.map(c=>all?option(c):btn('from:'+c,'<span class="sa-code">'+c+'</span><b>'+city(c)+'</b><span class="sa-min">'+country(c)+'</span>','sa-option '+(from===c?'sel':''))).join('')||'<p>Eşleşen havalimanı bulunamadı.</p>'
 };show('');$('.sa-find input').oninput=e=>show(e.target.value)
}
function goals(){
 sheet('goal','Ne kadar çalışacaksın?','<div class="sa-chips">'+[25,45,60,75,90,120,165,180,240,360,480,660].map(n=>btn('minutes:'+n,hours(n),goal===n?'sel':'')).join('')+'</div><label class="sa-find">'+ic('clock')+'<input type="number" inputmode="numeric" aria-label="Dakika" min="1" max="900" value="'+goal+'"> dk</label><p>En yakın tarifeleri göstereceğiz. Uçuş süresi sabit kalır.</p>'+btn('applyGoal','Rotaları göster','sa-primary'))
}
function seatGrid(){
 let html='<div class="sa-aisle"><div class="sa-seat-map"><div class="sa-cockpit"><svg viewBox="0 0 126 38" aria-hidden="true"><path d="M4 29 26 10l10 13-28 12zM31 8Q46 2 61 2v16l-20 4zM65 2Q80 2 95 8L85 22l-20-4zM100 10l22 19-4 6-28-12z"/></svg></div><div class="sa-service"><span>WC</span><span>ÖN</span><span>Mutfak</span></div><div class="sa-doors">ÇIKIŞ</div>';
 for(let n=1;n<=30;n++){
   if(n===12||n===13)html+='<div class="sa-doors">ACİL ÇIKIŞ</div>';
   html+='<div class="sa-row" id="sa-row-'+n+'">';
   for(const letter of 'ABCDEF'){
     const s=n+letter,user=crew?.seats?.[s],p=crew?.crew?.[user],me=user===H.user;
     if(letter==='D')html+='<small>'+pad(n)+'</small>';
     const desc='AF'.includes(letter)?'Cam kenarı':'CD'.includes(letter)?'Koridor':'Orta';
     const label=s+' · '+desc+(user?' · '+H.label(user)+' · '+status(p):'');
     html+=btn('seat:'+s,'<span>'+esc(s)+'</span>',(seat===s?'sel ':'')+(user&&!me?'taken ':'')+(p?statusClass(p):''),label)
   }
   html+='</div>'
 }
 return html+'<div class="sa-doors">ÇIKIŞ</div><div class="sa-service"><span>WC</span><span>Mutfak</span><span>WC</span></div></div></div>'
}
function seatBody(){
 return '<div class="sa-seat-hint"><b>Airbus A320</b> · 180 koltuk <span>'+(seat||'')+'</span></div><div class="sa-zones">'+[[1,'Ön'],[12,'Kanat'],[22,'Arka']].map(([n,name])=>btn('row:'+n,name)).join('')+'</div>'+seatGrid()+'<div class="sa-legend"><span>Boş</span><span>Sen</span><span>Dolu</span><small>A ve F cam kenarı</small></div>'
}
function chooseSeat(){
 sheet('seats','Koltuk seç',seatBody());
 if(parseInt(seat)>5)jumpRow(parseInt(seat))
}
function jumpRow(n){
 const area=$('.sa-aisle'),row=$('#sa-row-'+n);
 if(row&&area)area.scrollTop=n===1?0:row.getBoundingClientRect().top-area.getBoundingClientRect().top+area.scrollTop-49
}
function lessons(){
 sheet('lessons',flight?'Ders değiştir':'Ne çalışıyorsun?',(flight?'<p>Sayaç sıfırlanmaz. Her dersin süresi ayrı kaydedilir.</p>':'')+
   '<div class="sa-scroll">'+H.lessons().map(([s,n])=>btn('lesson:'+s,esc(n)+(s===lesson?ic('done'):'') ,'sa-option '+(s===lesson?'sel':''))).join('')+'</div>');
 $('.sa-scroll .sel')?.scrollIntoView({block:'nearest'})
}
function barcode(){
 let k=0;for(const c of route()+seat+String(H.user))k=(k*107+c.charCodeAt(0))>>>0;
 let x=0,bars='';while(x<310){k=(Math.imul(k,1664525)+1013904223)>>>0;const w=(k%4)+1;bars+='<rect x="'+x+'" width="'+w+'" height="34"/>';x+=w+((k>>>4)%3)+1}
 return '<svg class="sa-barcode" viewBox="0 0 310 34" preserveAspectRatio="none" aria-hidden="true">'+bars+'</svg>'
}
function ticket(){
 const fixed=!!shared;
 if(!seat||crew?.seats[seat])seat=seats.find(x=>!crew?.seats[x]);
 if(!seat){flash('Bu uçak dolu.');return}
 const pair=(key,val,cmd)=>'<div><small>'+key+'</small>'+(cmd?btn(cmd,esc(val)+' '+ic('down',15)):('<b>'+esc(val)+'</b>'))+'</div>';
 layout('ticket','<div class="sa-panel sa-ticket-panel">'+btn('back',ic('back',17)+(fixed?'Kabine dön':'Rotalara dön'),'sa-link')+
 '<div class="sa-ticket '+(cut?'cut':'')+'"><div class="sa-paper"><div class="sa-thead">'+logo+' Studora Airlines <small>BİNİŞ KARTI</small></div>'+
 '<div class="sa-airports"><div>'+from+'<small>'+city(from)+'</small></div><span><i></i>'+ic('plane',25)+'<i></i></span><div>'+to+'<small>'+city(to)+'</small></div></div>'+
 '<div class="sa-meta">'+pair('Yolcu',H.name)+pair('Uçuş',num(route()))+pair('Tarih',date(Date.now()))+pair('Süre',hours(duration()))+pair('Ders',course(),'lessons')+pair('Koltuk',seat,'seats')+'</div></div>'+
 '<div class="sa-stub">'+barcode()+'<small>'+from+' '+to+'　 '+num(route())+'　 '+seat+'</small></div>'+
 '<div class="sa-rip"><button type="button" class="sa-scissors" aria-label="Bileti kes">'+ic('cut',22)+'</button></div></div>'+
 '<div class="sa-board">'+(cut?btn('start',fixed?'Hazırım':'Başlat '+ic('next'),'sa-primary'):'<p>'+ic('cut',18)+' Makası sağa sürükleyerek bileti kes.</p>')+'</div>'+
 '</div>'+side());
 map=M.make($('.sa-world'),from,to);
 if(!cut)tear()
}
function tear(){
 const bar=$('.sa-rip'),sc=$('.sa-scissors'),stub=$('.sa-stub');
 let pos=0,dragging=false;
 const paint=x=>{
   pos=Math.min(1,Math.max(0,x));
   sc.style.left=(pos*100)+'%';bar.style.setProperty('--cut',pos*100+'%');
   stub.style.transform='rotate('+(-5*pos)+'deg) translateY('+(4*pos)+'px)'
 };
 function finish(){
   if(cut)return;
   cut=true;dragging=false;paint(1);
   $('.sa-ticket').classList.add('cut');stub.style.transform='';sc.disabled=true;
   $('.sa-board').innerHTML=btn('start',shared?'Hazırım':'Başlat '+ic('next'),'sa-primary');
   if(navigator.vibrate)navigator.vibrate(25);
   $('[data-do="start"]').focus({preventScroll:true})
 }
 sc.onpointerdown=e=>{dragging=true;sc.setPointerCapture(e.pointerId)};
 sc.onpointermove=e=>{
   if(!dragging)return;
   const r=bar.getBoundingClientRect();paint((e.clientX-r.left)/r.width);
   if(pos>.94)finish()
 };
 sc.onlostpointercapture=()=>{if(dragging){paint(0);dragging=false}};
 sc.onclick=e=>{if(e.detail===0)finish()};
 sc.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();paint(pos+.25);if(pos>=1)finish()}}
}
function soundDot(){
 const button=$('[data-do="sound"]');
 button.setAttribute('data-amb-btn','');
 button.classList.toggle('on',!!H.audio.playing)
}
function sounds(){
 const sheets=document.getElementById('sheets');
 H.audio.open();
 const panel=sheets.querySelector('.amb')?.closest('.sheet');
 if(!panel)return;
 // The shared panel owns Escape and browser Back while open.
 root.inert=true;
 panel.querySelector('button')?.focus({preventScroll:true});
 const observer=new MutationObserver(()=>{
   if(panel.isConnected)return;
   observer.disconnect();root.inert=false;
   if(!root.hidden)$('[data-do="sound"]')?.focus({preventScroll:true})
 });
 observer.observe(sheets,{childList:true})
}
const expired=d=>!!d&&(d.start?ts(d.start)+3000+(H.demo&&d.demo?20000:D[d.route]*60000):ts(d.opened)+3600000)<=H.now();
const statusClass=p=>p.state==='active'&&H.now()-ts(p.at)>100000?'silent':p.state;
const status=p=>({ready:'Hazır',active:'Çalışıyor',silent:'Bağlantı bekleniyor',left:'Ayrıldı',done:'İndi',paused:'Molada'})[statusClass(p)];
// The ticket's subject stays fixed. Room presence carries the current lesson.
let offCabin,cabinSubjects;
function stopCabin(){offCabin?.();offCabin=null;cabinSubjects=null}
const currentSubject=(n,p)=>flight&&n===H.user?flight.title:
 ['active','paused'].includes(p.state)&&cabinSubjects?.get(n)||p.sub;
const roll=()=>Object.entries(crew?.crew||{}).map(([n,p])=>'<div><strong>'+esc(p.seat)+'</strong><span>'+esc(H.label(n))+'</span><small>'+esc(currentSubject(n,p))+'</small><em class="'+statusClass(p)+'">'+status(p)+'</em></div>').join('');
function cabin(){
 const scroll=$('.sa-aisle')?.scrollTop||0;
 sheet('cabin','Kabin durumu','<div class="sa-roll">'+roll()+'</div>'+seatBody());
 $('.sa-aisle').scrollTop=scroll;
 if(!offCabin&&flight?.room&&H.watchLessons)offCabin=H.watchLessons(flight.room,subjects=>{
   if(modal!=='cabin')return;
   cabinSubjects=subjects;
   $('.sa-roll').innerHTML=roll()
 })
}
function waitingRoom(page,info){
 // Seat changes must not interrupt typing, scroll the page or reset the globe.
 if(page==='lobby'&&screen===page&&$('.sa-wait')?.dataset.flight===crew.id){
   const scroll=$('.sa-roll').scrollTop;
   $('.sa-panel').innerHTML=info;
   $('.sa-roll').scrollTop=scroll;
   chat?.seatsChanged();
   return
 }
 layout(page,'<div class="sa-wait" data-flight="'+esc(crew?.id)+'"><div class="sa-panel">'+info+'</div>'+
   (H.watchChat?chatPanel():'')+'</div>'+side());
 map=M.make($('.sa-world'),from,to)
}
function waiting(){
 waitingRoom('waiting','<div class="sa-kicker">'+ic('group')+esc(shared.name)+'</div><h1>Kalkış bekleniyor</h1><p>Oda kurucusu rotayı seçtiğinde burada göreceksin.</p>'+btn('solo','Tek başıma uç','sa-primary'))
}
function lobby(){
 if(!crew)return;
 [from,to]=crew.route.split('-');
 const count=Object.keys(crew.crew).length;
 waitingRoom('lobby','<div class="sa-kicker">'+ic('group')+esc(shared.name)+'</div><h1>'+from+' → '+to+'</h1>'+
 '<p>'+city(from)+' → '+city(to)+' · '+hours(duration())+'</p><div class="sa-label"><b>Kabin</b><span>'+count+' / 180</span></div>'+
 '<div class="sa-roll">'+(roll()||'<p>İlk koltuğu sen seç.</p>')+'</div>'+
 (crew.start?'<p>Bu uçak havalandı. Yeni yolcu alınmıyor.</p>':!my()?btn('ticket','Bilet oluştur '+ic('next'),'sa-primary'):
 (host()?(count>1?btn('launch','Başlat '+ic('next'),'sa-primary'):'<p>En az bir arkadaşının hazır olması gerekiyor.</p>'):'<p>Hazırsın. Uçuş sahibinin başlatması bekleniyor.</p>')+btn('unboard','Koltuğu bırak','sa-link'))+
 (host()&&!crew.start?'<div class="sa-wait-actions">'+btn('invite',ic('group',16)+'Arkadaş davet et','sa-plain')+btn('cancelRoom','Uçuşu iptal et','sa-link')+'</div>':''))
}
function disconnect(){
 chat?.destroy();chat=null;
 stopWatching?.();stopWatching=null;crew=null;shared=null
}
function listen(room){
 disconnect();shared=room;
 const id=room.id;
 stopWatching=H.watch(id,d=>{
   if(!shared||shared.id!==id||!state()||H.user!==owner)return;
   if(d&&(!Object.hasOwn(D,d.route)||!d.crew||!d.seats))return;
   if(flight&&flight.id!==d?.id){crew=null;chat?.failed();return}
   crew=d;
   if(flight){
     if(d?.id===flight.id){
       if(modal==='cabin')cabin();
       if(!my()||my().state==='done')chat?.failed();else chat?.connect();
       if(my()?.state==='left')finish(false)
     }
     return
   }
   let wait=state().airWait;
   if(d&&!d.start&&my()&&!wait){
      const lastChoice=H.lessons().find(([,s])=>s===my().sub)?.[0]||lesson;
      wait=state().airWait={id:d.id,room:id,lesson:lastChoice,name:shared.name,owner:shared.owner};
      H.save(true)
   }
   if(wait&&d?.id===wait.id&&my()&&d.start&&my().state==='ready'){
     if(H.now()-ts(d.start)>30000){
       delete state().airWait;H.save(true);lobby();flash('Kalkışa yetişemedin. Süre kaydedilmedi.');return
     }
     [from,to]=d.route.split('-');lesson=wait.lesson;seat=my().seat;
     begin(d.id,Date.now()+ts(d.start)-H.now()+3000);return
   }
   if(wait&&(!d||d.id!==wait.id||(!my()&&!locked))){delete state().airWait;H.save(true)}
   if(!d||expired(d)){
     if(state().airWait){delete state().airWait;H.save(true)}
     crew=null;
     if(host())plan();else waiting();
     return
   }
   if(screen==='ticket'&&!my()&&!d.start){
     if(d.seats[seat]){cut=false;seat=null;ticket();flash('Koltuk doldu. Yeni koltuğunu kontrol et.')}
     else if(modal==='seats'){const scroll=$('.sa-aisle').scrollTop;chooseSeat();$('.sa-aisle').scrollTop=scroll}
     return
   }
   if(screen!=='passport')lobby()
 },e=>{
   if(flight){crew=null;chat?.failed(e);return flash('Oda bağlantısı kesildi. Kendi sayacın devam ediyor.')}
   disconnect();delete state().airWait;H.save(true);plan();if(e.code==='permission-denied')flash('Ortak uçuşa şu an erişilemiyor. Tek başına uçabilirsin.');else error(e)
 })
}
function startRoom(r=H.room()){
 if(shared)return;
 if(!r&&H.demo)return sheet('rooms','Ortak uçuşu dene','<p>Önizleme iki sekmede çalışır. Odaya girip uçuşu oluştur. “Arkadaş davet et” ikinci yolcuyu aynı tarayıcıda açar. İki bileti de kestikten sonra ilk sekmeden başlat.</p>'+btn('rooms','Önizleme odasına gir','sa-primary'));
 if(!r)return inviteFriends();
 layout('waiting','<div class="sa-panel"><h2>Odaya bağlanılıyor…</h2></div>');listen(r)
}
async function createRoom(target=shared){
 ensure(target?.owner===H.user,'Yalnızca oda kurucusu uçuş oluşturabilir.');
 const routeCode=route(),user=H.user,id=code();
 await H.change(target.id,old=>{
   ensure(!old||expired(old),'Odada zaten bir uçuş var.');
   return {id,route:routeCode,host:user,crew:{},seats:{},opened:H.stamp(),start:null,...(H.demo?{demo:!!H.quick}:{})}
 });
 H.announce('✈ '+city(from)+' → '+city(to)+' · '+hours(duration())+'. Katılmak için odanın üstündeki uçak simgesine dokun.',target.id);
 return id
}
function inviteFriends(){
 const rooms=H.flightRooms(),people=H.flightFriends().sort((a,b)=>a.name.localeCompare(b.name,'tr'));
 const roomSelect=!shared&&rooms.length?
   '<select class="sa-room-choice" aria-label="Uçuş odası"><option value="">Yeni gizli oda</option>'+
   rooms.map(r=>'<option value="'+esc(r.id)+'">'+esc(r.name)+(r.vis==='pub'?' · Herkese açık':' · Gizli')+'</option>').join('')+'</select>':'';
 const friend=({id,name})=>'<label class="sa-friend"><input type="checkbox" value="'+esc(id)+'"><i aria-hidden="true">'+
   esc(Array.from(name)[0]?.toLocaleUpperCase('tr'))+'</i><b>'+esc(name)+'</b><span>'+ic('done',15)+'</span></label>';
 sheet('invite','Arkadaş davet et','<div class="sa-invite">'+
   '<div class="sa-itinerary">'+ic('plane',18)+'<b>'+esc(city(from))+' → '+esc(city(to))+'</b><small>'+hours(duration())+'</small></div>'+
   (people.length?roomSelect+'<p class="sa-room-note"></p>'+
    (people.length>5?'<label class="sa-find">'+ic('search',17)+'<input type="search" placeholder="Arkadaş ara" aria-label="Arkadaş ara"></label>':'')+
    '<div class="sa-scroll">'+people.map(friend).join('')+'<p hidden>Uygun arkadaş bulunamadı.</p></div>'+
    btn('send-invites','','sa-primary'):'<p>Davet edebileceğin bir arkadaşın yok. Arkadaş ekledikten sonra buradan ortak uçuş oluşturabilirsin.</p>')+'</div>');
 if(!people.length)return;
 const select=$('.sa-room-choice'),search=$('.sa-invite input[type=search]'),send=$('[data-do=send-invites]');
 const rows=[...root.querySelectorAll('.sa-friend')];
 function refresh(){
   const r=rooms.find(x=>x.id===(shared?.id||select?.value))||shared;
   $('.sa-room-note').textContent=shared?'Kabin · '+shared.name:r?'Bu odanın tüm üyeleri uçuşa katılabilir.':'Davet gönderince sizin için gizli bir çalışma odası açılır.';
   const q=search?.value.trim().toLocaleLowerCase('tr')||'';
   let count=0,shown=0,newMembers=0;
   for(const row of rows){
     const input=row.querySelector('input');
     input.disabled=!!r&&(r.banned?.includes(input.value)||r.members?.length>=30&&!r.members.includes(input.value)||!!crew?.crew?.[input.value]);
     if(input.disabled)input.checked=false;
     row.hidden=input.disabled||!row.querySelector('b').textContent.toLocaleLowerCase('tr').includes(q);
     if(!row.hidden)shown++;
     if(input.checked){count++;if(!r?.members?.includes(input.value))newMembers++}
   }
   $('.sa-invite .sa-scroll p').hidden=!!shown;
   const places=Math.max(0,30-(r?.members?.length||1));
   send.disabled=!count||newMembers>places;
   send.textContent=newMembers>places?'En fazla '+places+' yeni kişi seçebilirsin':(shared?'Davet gönder':'Uçuş oluştur ve davet et')+(count?' ('+count+')':'')
 }
 $('.sa-invite').oninput=refresh;refresh()
}
async function sendInvites(){
 if(modal!=='invite')return;
 const users=[...root.querySelectorAll('.sa-friend input:checked')].map(x=>x.value);
 ensure(users.length&&users.length<30,'En fazla 29 arkadaş seçebilirsin.');
 const rid=$('.sa-room-choice')?.value,button=$('[data-do=send-invites]'),label=button.textContent;
 const panel=$('.sa-invite');
 panel.inert=true;
 button.disabled=true;button.textContent='Gönderiliyor…';
 const routeCode=route();
 try{
   const room=shared||(rid?H.flightRooms().find(r=>r.id===rid):await H.privateRoom(routeCode));
   ensure(room&&room.owner===owner&&owner===H.user,'Oda bilgisi değişti.');
   const id=shared?crew?.id:await createRoom(room);
   ensure(id&&!crew?.start,'Uçuş artık davet kabul etmiyor.');
   dismiss();
   if(!shared)startRoom(room);
   const sent=await H.inviteFlight(room.id,id,routeCode,users);
   flash(sent===users.length?sent+' davet gönderildi':sent?sent+' davet gönderildi, '+(users.length-sent)+' davet gönderilemedi.':'Davet gönderilemedi. Kabinden tekrar dene.')
 }finally{panel.inert=false;button.disabled=false;button.textContent=label}
}
async function changeRoom(action){
 const u=H.user,id=crew.id,picked=seat,title=course().slice(0,60),rid=shared.id;
 if(action==='ready'){
   state().airWait={id,room:rid,lesson,name:shared.name,owner:shared.owner};
   H.save(true)
 }
 try{
  await H.change(rid,d=>{
   ensure(d?.id===id&&!d.start&&!expired(d),'Uçuş değişti. Kabini tekrar aç.');
   if(action==='cancelRoom'){ensure(u===d.host,'Sadece uçuş sahibi iptal edebilir.');return null}
   if(action==='launch'){
     ensure(u===d.host&&d.crew[u]&&Object.keys(d.crew).length>1,'Önce yolcular hazır olmalı.');
     d.start=H.stamp()
   }else if(action==='unboard'){
     if(d.crew[u]){delete d.seats[d.crew[u].seat];delete d.crew[u]}
   }else{
     ensure(!d.seats[picked]&&!d.crew[u],'Koltuk alınmış. Başka bir koltuk seç.');
     d.crew[u]={seat:picked,sub:title,state:'ready',at:H.stamp()};d.seats[picked]=u
   }
   return d
  })
 }catch(e){
   if(action==='ready'){delete state().airWait;H.save(true)}
   throw e
 }
 if(['unboard','cancelRoom'].includes(action)){delete state().airWait;H.save(true)}
}
function heartbeat(f,status){
 if(!f.room)return;
 lastBeat=Date.now();const u=H.user;
 H.change(f.room,d=>{
   const p=d?.crew?.[u];ensure(d?.id===f.id&&p&&['ready','active','paused'].includes(p.state),'Uçuş kapandı.');
   p.state=status;p.at=H.stamp();return d
 }).catch(()=>{})
}
function begin(id,at){
 if(flight||state().airLive)return;
 const f={id,at,end:at+(fast()?20000:duration()*60000),lesson,title:course(),seat,route:route(),room:shared?.id||'',quick:!!fast(),
   people:Object.entries(crew?.crew||{}).map(([u,p])=>[u,p.seat])};
 delete state().airWait;state().airLive=f;flight=f;
 rememberView('open');
 H.save(true);H.proof(f).catch(e=>{
   if(flight?.id!==id)return;
   if(e.code==='permission-denied'){
     f.noProof=true;H.save(true);
     flash('Uçuş puanları şu anda kapalı. Çalışma süren ve pasaportun kaydedilecek.')
   }else flash('SP için bağlantını kontrol et. Sayaç çalışmaya devam ediyor.')
 });
 live()
}
// Piecewise speed and altitude simulation. Integrating each segment also drives
// the position on the geodesic, so the aircraft slows down with the instruments.
function model(minutes,distance,demo){
 const mean=distance*60/minutes,peak=Math.min(38500,Math.round(Math.min(37000,8500+distance*33)/1000)*1000);
 const roll=demo?.065:Math.min(.04,.78/minutes),climb=demo?.27:Math.min(.36,Math.min(24,peak/1550+2)/minutes);
 const approach=demo?.32:Math.min(.39,Math.min(28,peak/1380+3)/minutes);
 const stop=demo?.055:Math.min(.045,.68/minutes);
 const take=269,land=254;
 function path(speed){
  return [[0,0,0,'Kalkış'],[roll,take,0,'Kalkış'],[roll+(climb-roll)*.17,Math.min(350,speed),Math.min(5000,peak*.28),'Tırmanış'],
   [climb,speed,peak,'Seyir'],[1-approach,speed,peak,'Alçalma'],
   [1-stop-(approach-stop)*.27,Math.min(435,speed),Math.min(6500,peak*.33),'Yaklaşma'],
   [1-stop-(approach-stop)*.07,290,1250,'İniş'],[1-stop,land,0,'İniş'],[1,0,0,'İniş']]
 }
 const integral=(arr,i,x=1)=>{
  const [t,v]=arr[i],[t1,v1]=arr[i+1];
  return (t1-t)*x*(v+(v1-v)*x/2)
 };
 const area=arr=>arr.slice(1).reduce((sum,_,i)=>sum+integral(arr,i),0);
 let lo=360,hi=935;
 for(let i=0;i<16;i++){const v=(lo+hi)/2;if(area(path(v))<mean)lo=v;else hi=v}
 const arr=path((lo+hi)/2),total=area(arr);
 // A phase average is computed over elapsed simulated time, including the runway roll.
 const start=arr.map((row,i)=>arr.findIndex(item=>item[3]===row[3]));
 const before=arr.map((_,i)=>arr.slice(0,i).reduce((sum,_,j)=>sum+integral(arr,j),0));
 return u=>{
   let i=0;
   while(i<arr.length-2&&arr[i+1][0]<u)i++;
   const [t,v,h,phase]=arr[i],[t1,v1,h1]=arr[i+1],x=(u-t)/(t1-t);
   const travelled=before[i]+integral(arr,i,x),pos=Math.min(1,travelled/total);
   const dt=u-arr[start[i]][0],avg=dt>0?Math.round((travelled-before[start[i]])/dt):v;
   return {pos,avg,speed:Math.round(v+(v1-v)*x),alt:Math.round(h+(h1-h)*x),km:Math.ceil(distance*(1-pos)),phase}
 }
}
// Minimize the view only. The existing flight, timer and room subscription stay alive.
let background=false,savedView=null;
// Screen choice is local to this tab. The flight itself is synced across devices.
const viewKey=()=>'studora.air.view.'+owner;
function rememberView(mode){
 try{sessionStorage.setItem(viewKey(),flight.id+':'+mode)}catch(e){}
}
function wasMinimized(f){
 try{
   const view=sessionStorage.getItem(viewKey());
   if(view===f.id+':open')return false;
   if(view===f.id+':mini')return true
 }catch(e){}
 return !location.hash||location.hash==='#home'
}
const mini=document.createElement('div');
mini.id='sdAirMini';mini.hidden=true;mini.setAttribute('role','group');mini.setAttribute('aria-label','Studora Airlines');
mini.innerHTML=btn('restore',ic('plane',18)+'<span><b></b><small></small></span><strong></strong>'+ic('next',16),'sa-return')+
  btn('hide-result',ic('close',16),'sa-hide-result','İniş bildirimini kapat');
document.body.append(mini);
const back=mini.querySelector('.sa-return'),miniClock=mini.querySelector('strong');
const miniDismiss=mini.querySelector('.sa-hide-result');
mini.querySelector('b').setAttribute('aria-live','polite');
back.onclick=()=>open();
miniDismiss.onclick=()=>{if(background&&!flight)close()};
function mountMap(view){
 const scene=$('.sa-scene');
 map=M.make(scene,from,to,()=>profile(progress()).pos,true,view);
 if(view?.mode==='follow'||view?.mode==='world')map.change(view.mode)
}
function minimize(){
 if(!flight||background||modal)return;
 chat?.suspend();
 savedView=map?.view?.();map?.stop();map=null;
 $('.sa-scene').replaceChildren();
 background=true;root.hidden=true;document.body.classList.remove('air-open');
 rememberView('mini');
 showMini();
 H.home();tick();
 if(background)back.focus({preventScroll:true})
}
function showMini(){
 mini.querySelector('b').textContent=from+' → '+to;
 mini.querySelector('small').textContent=flight.pauseAt?'Duraklatıldı · Uçuşa dön':'Uçuşa dön';
 miniDismiss.hidden=true;mini.hidden=false;prevStep=null
}
function restore(){
 if(!state()||owner!==H.user)return close();
 tick();
 if(!background)return;
 background=false;mini.hidden=true;root.hidden=false;document.body.classList.add('air-open');
 if(flight){
   rememberView('open');
   prevStep=null;tick();
   if(flight){mountMap(savedView);chat?.connect()}
 }
 savedView=null;root.focus({preventScroll:true})
}
// One room conversation, available before and after takeoff.
let chat;
function chatPanel(){
 return '<section class="sa-chat" aria-label="Oda sohbeti">'+
 '<button type="button" class="sa-chat-toggle" aria-controls="sa-messages" aria-expanded="false" aria-label="Oda sohbetini aç">'+ic('chat',19)+'<b>Oda sohbeti</b><span hidden></span></button>'+
 '<div id="sa-messages" hidden><div class="sa-chat-head">'+ic('chat',18)+'<div><b>Oda sohbeti</b><small>Tüm oda üyeleri görebilir</small></div>'+
 '<button type="button" aria-label="Sohbeti küçült">'+ic('down',18)+'</button></div>'+
 '<div class="sa-chat-feed" role="log" aria-label="Mesajlar" aria-relevant="additions"></div>'+
 '<div class="sa-chat-note" role="status" hidden></div>'+
 '<form class="sa-compose"><input aria-label="Odaya mesaj yaz" placeholder="Mesaj yaz…" maxlength="500" autocomplete="off" enterkeyhint="send" disabled>'+
 '<button type="submit" aria-label="Gönder" disabled>'+ic('send',18)+'</button></form></div></section>'
}
function mountChat(roomId){
 const box=$('.sa-chat'),toggle=$('.sa-chat-toggle'),badge=toggle.querySelector('span'),panel=$('#sa-messages'),
  shrink=$('.sa-chat-head button'),feed=$('.sa-chat-feed'),note=$('.sa-chat-note'),
  form=$('.sa-compose'),input=form.querySelector('input'),send=form.querySelector('button');
 const user=H.user,small=matchMedia('(max-width:800px), (max-height:580px)');
 let off,ids,lastRows,unread=0,writing=false,ready=false,disposed=false;
 const current=()=>!disposed&&shared?.id===roomId&&user===H.user;
 const allowed=()=>flight?flight.room===roomId&&flight.started&&crew?.id===flight.id&&crew.start&&
   ['ready','active','paused'].includes(my()?.state):screen==='waiting'||screen==='lobby';
 const bottom=()=>{feed.scrollTop=feed.scrollHeight};
 function count(n){
   unread=n;badge.hidden=!n;badge.textContent=n>99?'99+':String(n);
   toggle.setAttribute('aria-label','Oda sohbetini aç'+(n?', '+n+' yeni mesaj':''))
 }
 function expand(open,focus=false){
   if(!open)input.blur();
   toggle.hidden=open;panel.hidden=!open;
   toggle.setAttribute('aria-expanded',String(open));
   if(open){count(0);bottom()}
   if(focus)(open?(small.matches||!ready?shrink:input):toggle).focus({preventScroll:true})
 }
 const adapt=()=>expand(!small.matches);
 toggle.onclick=()=>expand(true,true);
 shrink.onclick=()=>expand(false,true);
 small.addEventListener('change',adapt);adapt();
 // Keep the composer inside the visible area when the phone keyboard opens.
 const vp=window.visualViewport;
 function position(){
   const typing=document.activeElement===input&&vp&&vp.height<innerHeight-80;
   box.classList.toggle('sa-typing',!!typing);
   if(typing){
     box.style.setProperty('--chat-bottom',(innerHeight-vp.offsetTop-vp.height+8)+'px');
     box.style.setProperty('--chat-height',Math.max(110,vp.height-16)+'px')
   }
 }
 input.onfocus=input.onblur=position;
 // Keep keyboard-driven layout stable through a tap on the send or close button.
 send.onmousedown=shrink.onmousedown=e=>e.preventDefault();
 vp?.addEventListener('resize',position);vp?.addEventListener('scroll',position);
 function status(text){note.hidden=!text;note.textContent=text}
 function enable(){input.disabled=!ready;input.readOnly=writing;send.disabled=writing||!ready||!input.value.trim()}
 function display(rows){
   if(!current())return;
   if(!ready){ready=true;status('');enable()}
   const stick=!ids||feed.scrollHeight-feed.scrollTop-feed.clientHeight<36;
   lastRows=rows;
   const nodes=[];
   for(const row of rows){
     const mine=row.from===user,seat=crew?.crew?.[row.from]?.seat;
     if(!mine&&panel.hidden&&ids&&!ids.has(row.id))count(unread+1);
     const line=document.createElement('div');
     line.className='sa-line'+(mine?' mine':'');
     line.innerHTML='<div><bdi>'+esc(mine?'Sen':row.name)+'</bdi>'+(seat?'<em>'+esc(seat)+'</em>':'')+
       '<time>'+(row.pending?'Gönderiliyor…':time(row.at))+'</time></div><span dir="auto">'+esc(row.text)+'</span>';
     nodes.push(line)
   }
   ids=new Set(rows.map(x=>x.id));
   feed.replaceChildren(...nodes);
   if(!rows.length)feed.innerHTML='<div class="sa-chat-empty">'+ic('plane',21)+'<span>İlk mesajı sen gönder</span></div>';
   if(stick)bottom()
 }
 function failed(e){
   if(!current())return;
   off?.();off=null;ready=false;enable();feed.replaceChildren();ids=lastRows=null;count(0);
   status(e?.code==='permission-denied'?'Odaya erişimin yok.':'Sohbet bağlanamadı.');
   const retry=document.createElement('button');
   retry.type='button';retry.textContent='Tekrar dene';retry.onclick=connect;note.append(' ',retry)
 }
 function connect(){
   if(!current()||off||background||!box.isConnected)return;
   if(!allowed()){
     status('Kabin bağlantısı bekleniyor…');return
   }
   status('Bağlanıyor…');
   off=H.watchChat(roomId,display,failed)
 }
 input.oninput=()=>{if(ready)status('');enable()};
 form.onsubmit=async e=>{
   e.preventDefault();
   const text=input.value.trim();
   if(!current()||!allowed()||!ready||writing||!text||background||!box.isConnected)return;
   if(!navigator.onLine)return status('Çevrimdışısın. Bağlanınca tekrar dene.');
   writing=true;enable();status('');bottom();
   try{
     await H.sendChat(roomId,text);
     if(current()){input.value='';bottom()}
   }catch(e){
     if(current()&&ready)status('Gönderilemedi. Tekrar dene.')
   }finally{writing=false;if(current())enable()}
 };
 function suspend(){off?.();off=null;ready=false;enable();input.blur()}
 return {box,connect,failed,suspend,seatsChanged(){
   if(ready&&lastRows)display(lastRows)
 },collapse(){
   if(!box.isConnected||panel.hidden)return false;
   expand(false,true);return true
 },destroy(){
   disposed=true;suspend();small.removeEventListener('change',adapt);
   vp?.removeEventListener('resize',position);vp?.removeEventListener('scroll',position)
 }}
}
function live(){
 profile=model(duration(),dist(route()),flight.quick);
 const withChat=flight.room&&H.watchChat;
 const metric=(id,label,unit)=>'<div><small>'+label+'</small><b class="sa-'+id+'">0</b> <em>'+unit+'</em></div>';
 layout('live','<div class="sa-scene globe-view" aria-label="Etkileşimli uçuş haritası"></div>'+
 (withChat?'<div class="sa-flight-side">':'')+
 '<div class="sa-timer '+(H.wide?'wide':'')+'"><div class="sa-display">'+
 '<div class="sa-subject">'+ic('book',16)+ic('cup',17)+
 btn('lessons','<b>'+esc(flight.title)+'</b>'+ic('down',14),'sa-change-lesson','Ders değiştir · '+flight.title)+
 '<span>'+ic('seat',14)+esc(flight.seat)+'</span></div>'+
 '<div class="sa-readout"><strong role="timer" aria-label="Kalan süre">00:00:00</strong><small class="sa-eta"></small></div>'+
 '<button type="button" class="sa-details-toggle" data-do="details" aria-expanded="false" aria-controls="sa-flight-details" aria-label="Uçuş ayrıntıları">'+ic('down',18)+'</button>'+
 '<div class="sa-journey"><span>'+esc(city(from))+'</span><div class="sa-track" aria-hidden="true">'+ic('plane',17)+'</div><span>'+esc(city(to))+'</span></div></div>'+
 '<div class="sa-instruments" id="sa-flight-details"><div class="sa-values">'+metric('altitude','İrtifa','ft')+metric('speed','Hız','km/sa')+metric('remaining','Kalan','km')+'</div>'+
 '<div class="sa-phase"></div></div></div>'+(withChat?chatPanel()+'</div>':'')+controls()+
 '<div class="sa-dock">'+btn('follow',ic('follow',18)+'<span>Takip et</span>','','Uçağı takip et')+
 (flight.room?ico('cabin','group','Kabin'):'')+btn('break',ic('cup',19)+'<span>Mola</span>','sa-break','Mola')+
 btn('pause',ic('pause',19)+'<span>Duraklat</span>','sa-pause','Duraklat')+btn('end','Bitir','sa-stop')+'</div>'+
 '<div class="sa-count" hidden aria-live="polite"></div>');
 if(background)showMini();else mountMap();
 prevStep=null;lastBeat=0;tick()
}
// The room flies on its original schedule. Only a solo flight can stop in mid-air.
const flightTime=(f,now)=>f.room?now:(f.pauseAt||now);
function progress(){
 const f=flight;if(!f)return 0;
 const start=f.at+(f.room?0:(f.pausedMs||0));
 return Math.max(0,Math.min(1,(flightTime(f,Date.now())-start)/(f.end-start)))
}
// A break uses the same pause interval as the flight. Its clock lives on airLive
// so refreshes and the mini player share one deadline and one resume operation.
function breakSheet(){
 if(!flight?.started||flight.rest)return;
 let minutes=5;
 try{
   const last=Number(localStorage.getItem('studora_brkmin'));
   if(last>=5&&last<=60&&last%5===0)minutes=last
 }catch(e){}
 sheet('break','Mola süresi','<div class="sa-rest-options">'+
  '<div class="sa-rest-length"><button type="button" aria-label="5 dakika azalt" data-shift="-5">'+ic('minus',20)+'</button>'+
  '<strong aria-live="polite" tabindex="-1"></strong><button type="button" aria-label="5 dakika artır" data-shift="5">'+ic('plus',20)+'</button></div>'+
  '<div class="sa-rest-picks">'+[5,10,15,0].map(n=>'<button type="button" data-length="'+n+'">'+(n?n+' dk':'Süresiz')+'</button>').join('')+'</div>'+
  '<label class="sa-rest-auto">Mola bitince otomatik devam et<input type="checkbox" role="switch" checked></label>'+
  '<p>'+(flight.room?'Yalnızca ders sayacın durur. Arkadaşlarınla aynı anda inersin. İnişte molan da biter.':'Molada uçuşun ve ders sayacın durur.')+'</p>'+
  '<button type="button" class="sa-primary">'+ic('cup',20)+'Molayı başlat</button></div>');
 const options=$('.sa-rest-options'),auto=options.querySelector('input');
 function chooseLength(n){
   minutes=n;
   options.querySelector('strong').textContent=n?n+' dk':'Süresiz';
   for(const el of options.querySelectorAll('[data-length]'))el.setAttribute('aria-pressed',String(+el.dataset.length===n));
   for(const el of options.querySelectorAll('[data-shift]'))el.disabled=!n||n+Number(el.dataset.shift)<5||n+Number(el.dataset.shift)>60;
   auto.disabled=!n;
   auto.parentElement.hidden=!n
 }
 chooseLength(minutes);
 options.onclick=e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   if(b.hasAttribute('data-length'))return chooseLength(+b.dataset.length);
   if(b.hasAttribute('data-shift')){
     chooseLength(minutes+Number(b.dataset.shift));
     if(b.disabled)options.querySelector('strong').focus({preventScroll:true});
     return
   }
   if(!b.classList.contains('sa-primary')||modal!=='break')return;
   if(minutes)try{localStorage.setItem('studora_brkmin',String(minutes))}catch(e){}
   const resume=auto.checked;
   dismiss();startBreak(minutes,resume);
   $('.sa-pause')?.focus({preventScroll:true})
 }
}
function startBreak(minutes,auto=true){
 const f=flight,now=Date.now();
 if(!f?.started||f.rest||state()?.airLive?.id!==f.id||H.user!==owner)return;
 if(!Number.isInteger(minutes)||minutes<0||minutes>60)return;
 if(flightTime(f,now)>=f.end)return tick();
 if(!f.pauseAt)f.pauseAt=now;
 const until=minutes?now+minutes*60000:0;
 f.rest={at:now,until:f.room?Math.min(until,f.end):until,auto:!!(auto&&minutes)};
 syncPause(f,0);tick()
}
function syncPause(f,delta){
 state().airLive=f;H.pause(f,delta);H.save(true);
 heartbeat(f,f.pauseAt?'paused':'active');
 prevStep=null
}
function resumeFlight(f,now){
 const delta=Math.max(0,now-f.pauseAt);
 f.pausedMs=(f.pausedMs||0)+delta;
 if(!f.room)f.end+=delta;
 delete f.pauseAt;delete f.rest;
 syncPause(f,delta)
}
function pauseFlight(){
 const f=flight,now=Date.now();
 if(!f?.started||flightTime(f,now)>=f.end)return tick();
 if(f.pauseAt)resumeFlight(f,now);
 else{f.pauseAt=now;syncPause(f,0)}
 tick()
}
function syncLesson(f){
 if(!flight||flight.id!==f.id||H.user!==owner)return;
 lesson=flight.lesson=f.lesson;flight.title=f.title;
 const button=$('.sa-change-lesson');
 if(button){
   button.title='Ders değiştir · '+f.title;button.setAttribute('aria-label',button.title);
   if(!flight.rest)updateText('.sa-subject b',f.title)
 }
 if(modal==='cabin')$('.sa-roll').innerHTML=roll()
}
function control(id,end,paused){
 if(state()?.airLive?.id!==id)return;
 if(!flight&&root.hidden)open(false,true,true);
 if(flight?.id!==id||owner!==H.user||!flight.started)return;
 if(flightTime(flight,Date.now())>=flight.end)return tick();
 if(end)return finish(false);
 if(paused===!!flight.pauseAt)pauseFlight()
}
function checkBreak(f,now){
 const r=f.rest;
 if(!r?.until||r.done||now<r.until)return;
 // Match the normal timer's grace period after a suspended tab wakes.
 const resume=r.auto&&now-r.until<120000;
 if(resume)resumeFlight(f,f.room?r.until:now);
 else{r.done=true;prevStep=null;H.save(true)}
 const note=resume?'Mola bitti. Ders sayacın devam ediyor.':'Mola bitti. Hazır olduğunda devam et.';
 if(!background)flash(note);
 if(document.hidden||background)H.breakNotice?.(f,note)
}
function restClock(r,now){
 const seconds=r.until?Math.max(0,Math.ceil((r.until-now)/1000)):Math.max(0,Math.floor((now-r.at)/1000));
 return seconds>=3600?clock(seconds):clock(seconds).slice(3)
}
function updateText(selector,value){const el=$(selector);if(el.textContent!==value)el.textContent=value}
function tick(){
 if(!state()||owner!==H.user)return close();
 if(!flight){
   if(screen==='lobby'&&expired(crew)){crew=null;delete state().airWait;H.save(true);plan()}
   return
 }
 const f=flight,now=Date.now();
 if(state().airLive?.id!==f.id){flight=null;close();return}
 // Landing takes priority over a break expiring on the same tick or a late tab wake.
 if(!f.room||now<f.end)checkBreak(f,now);
 const n=flightTime(f,now);
 const pre=Math.ceil((f.at-n)/1000),el=$('.sa-count');
 if(!el)return;
 if(pre>0){
   if(background){if(pre!==prevStep){prevStep=pre;miniClock.textContent=clock(pre)}return}
   if(pre!==prevStep){
     prevStep=pre;el.hidden=false;el.innerHTML='<b>'+Math.min(3,pre)+'</b>';
     $('.sa-timer').hidden=true;$('.sa-dock').hidden=true
   }
   return
 }
 if(!el.hidden){el.hidden=true;$('.sa-timer').hidden=false;$('.sa-dock').hidden=false}
 if(!f.started){
   prevStep=null;f.started=true;state().airLive=f;
   if(H.begin(f)===false){
     delete state().airLive;flight=null;H.save(true);H.cancelProof(f.id).catch(()=>{});
     heartbeat(f,'left');disconnect();close();
     return toast('Mola açık olduğu için uçuş başlatılamadı.')
   }
   H.save(true);heartbeat(f,'active')
 }
 if(n>=f.end){finish(true);return}
 if(f.room&&Date.now()-lastBeat>40000)heartbeat(f,f.pauseAt?'paused':'active');
 const remaining=Math.ceil((f.end-n)/1000),r=f.rest;
 const restTime=r?restClock(r,now):'';
 const step=r?remaining+'/'+restTime:remaining;
 if(step===prevStep&&!f.quick)return;
 const label=r?.done?'Mola bitti':r?.until?'Mola':'Süresiz mola';
 if(background){
   miniClock.textContent=r&&!f.room?restTime:clock(remaining);
   if(prevStep===null)mini.querySelector('small').textContent=r?label+' · Uçuşa dön':f.pauseAt?'Duraklatıldı · Uçuşa dön':'Uçuşa dön';
   prevStep=step;return
 }
 if(r&&!f.room&&prevStep!==null){
   prevStep=step;
   updateText('.sa-readout strong',restTime);
   return
 }
 if(f.room&&prevStep===null)chat?.connect();
 const u=progress(),m=profile(u);
 if(step!==prevStep){
   prevStep=step;
   const readout=$('.sa-readout strong');
   const showBreak=r&&(!f.room||!r.done);
   readout.textContent=showBreak?restTime:clock(remaining);
   readout.setAttribute('aria-label',showBreak?(r.until?'Kalan mola süresi':'Geçen mola süresi'):'Kalan uçuş süresi');
   updateText('.sa-subject b',r?label:f.title);
   root.classList.toggle('sa-resting',!!r);
   $('.sa-break').hidden=!!r;
   $('.sa-track').style.setProperty('--progress',(u*100).toFixed(3)+'%');
   updateText('.sa-eta',showBreak?'Uçuş · '+clock(remaining):f.pauseAt&&!r?(f.room?'Sayaç durdu':'Duraklatıldı'):'İniş '+time(f.end));
   const button=$('.sa-pause'),title=r&&!r.done?'Molayı bitir':f.pauseAt?'Devam et':'Duraklat';
   if(button.title!==title){
    button.title=title;button.setAttribute('aria-label',title);
    button.innerHTML=ic(f.pauseAt?'play':'pause',19)+'<span>'+title+'</span>'
   }
   root.classList.toggle('sa-paused',!!f.pauseAt);
 }
 updateText('.sa-altitude',nf.format(m.alt));
 updateText('.sa-speed',nf.format(m.speed));
 updateText('.sa-remaining',nf.format(m.km));
 updateText('.sa-phase',r?(r.done?'Devam etmen bekleniyor':f.room&&r.until>=f.end?'Mola inişte biter':r.auto?'Otomatik dönüş · '+time(r.until):'Hazır olduğunda devam et'):
   f.pauseAt?(f.room?'Ortak uçuş devam ediyor':'Duraklatıldı'):m.phase+(m.phase==='Seyir'?'':' · Ort. '+m.avg+' km/sa'));
}
function confirmEnd(){
 sheet('end','Uçuşu bitir?','<p>Çalıştığın süre kaydedilecek. Bu uçuş için damga ve uçuş puanı alamayacaksın.</p>'+btn('dismiss',flight.pauseAt?'Uçuşa dön':'Uçuşa devam et','sa-primary')+btn('abandon','Bitir ve kaydet','sa-plain'))
}
function finish(ok){
 const f=flight;if(!f)return;
 const at=Math.max(f.at,Math.min(flightTime(f,Date.now()),f.end));
 // The passport records arrival. The stopwatch stops at the last instant studied,
 // even if the passenger is still on a break when the plane lands.
 const studyEnd=Math.min(f.pauseAt||at,at);
 const sec=Math.max(0,Math.floor((studyEnd-f.at-(f.pausedMs||0))/1000));
 ok=at>=f.end&&(ok||!!f.room);
 const minutes=H.finish(f,studyEnd,ok),b=book();
 flight=null;delete state().airLive;
 try{sessionStorage.removeItem(viewKey())}catch(e){}
 const rec={id:f.id,route:f.route,at,sec,title:f.title,seat:f.seat,ok,people:f.people,sp:ok?'pending':'none',quick:f.quick};
 if(ok){
   b.count++;b.km+=dist(f.route);b.last=to;b.group+=f.room?1:0;b.rare+=rare(to)?1:0;
   b.stamps[A[to].iso]??={code:to,at};
   if(f.noProof)rec.sp='none';
   else H.reward(f).then(()=>{
     rec.sp='paid';if(owner===H.user){H.save(true);if(screen==='result'&&$('.sa-award'))$('.sa-award').textContent='+25 SP'}
   }).catch(e=>{
     rec.sp=e.message==='cap'?'cap':'retry';
     if(owner===H.user){H.save(true);if(screen==='result'&&$('.sa-award'))$('.sa-award').textContent=rec.sp==='cap'?'Günlük SP sınırı':'SP için tekrar dene'}
   })
 }else H.cancelProof(f.id).catch(()=>{});
 b.records.unshift(rec);
 // Geçmişten çıkan başarılı inişlerin süresi ve sayısı pasaportta kalır.
 for(const old of b.records.splice(60)){
   if(!old.ok)continue;
   b.archivedSec=(b.archivedSec||0)+old.sec;
   b.archivedCount=(b.archivedCount||0)+1
 }
 H.save(true);
 window.dispatchEvent(new Event('studora-air-book'));
 heartbeat(f,ok?'done':'left');disconnect();result(rec,minutes);
 if(background){
   mini.querySelector('b').textContent=ok?'İniş tamamlandı':'Uçuş sona erdi';
   mini.querySelector('small').textContent='Sonucu gör';
   miniClock.textContent=to;miniDismiss.hidden=false
 }
}
function stamp({at,code:c},large=false){
 if(!Object.hasOwn(A,c))return '';
 const iso=A[c].iso,stamps=window.StudoraAirStamps;
 const img=stamps.render({iso,code:c,city:city(c),country:country(c),at:ts(at)});
 if(large)return '<div class="sa-stamp-page sa-stamp-zoom">'+img+'</div>';
 const name=country(c)+' · '+stamps.landmark(iso)+' · '+city(c)+' ('+c+') · '+date(ts(at));
 return btn('stamp:'+c,img,'sa-stamp',name+' · Büyüt')
}
function showStamp(c){
 if(!Object.hasOwn(A,c))return;
 const iso=A[c].iso,b=book(),first=screen==='passport';
 const entry=first?b.stamps[iso]:{code:c,at:b.records[0]?.at};
 if(entry?.code!==c||!entry.at)return;
 sheet('stamp',esc(country(c)),stamp(entry,true)+
  '<div class="sa-stamp-caption"><b>'+esc(window.StudoraAirStamps.landmark(iso))+'</b><small>'+
  esc(city(c))+' ('+esc(c)+') · '+iso+'</small><small>'+(first?'İlk iniş':'İniş')+' · '+date(ts(entry.at))+'</small></div>')
}
function result(rec,minutes){
 const [a,b]=rec.route.split('-');
 layout('result','<div class="sa-result"><div class="sa-kicker">'+num(rec.route)+'　 '+a+' → '+b+'</div><h1>'+(rec.ok?city(b)+' · İniş tamamlandı':'Uçuş sonlandırıldı')+'</h1>'+
 (rec.ok?stamp({at:rec.at,code:b}):'<p>Bu uçuşa damga ve uçuş puanı verilmedi.</p>')+
 '<div class="sa-facts"><b>'+clock(rec.sec)+'<small>Çalışma süresi</small></b>'+
 (rec.ok?'<b>'+km(dist(rec.route))+'<small>Mesafe</small></b>'+(rec.sp==='none'?'<b>✓<small>Kaydedildi</small></b>':btn('retry','SP bekleniyor','sa-award')):'<b>'+minutes+' dk<small>Sayaç kaydı</small></b>')+'</div>'+
 (rec.ok?btn('memory:0',ic('save')+(rec.people.length?'Ortak hatıra bileti':'Hatıra bileti'),'sa-plain'):'')+
 btn(rec.ok?'passport':'plan',rec.ok?'Pasaporta bak':'Yeni uçuş','sa-primary')+'</div>')
}
function memory(rec){
 if(!rec?.ok)return;
 const [a,b]=rec.route.split('-'),names=rec.people.length?rec.people:[[H.user,rec.seat]];
 const c=document.createElement('canvas');c.width=1240;c.height=790+Math.ceil(names.length/2)*72;
 const g=c.getContext('2d'),gradient=g.createLinearGradient(0,0,1100,c.height);
 gradient.addColorStop(0,'#11122d');gradient.addColorStop(1,'#433578');g.fillStyle=gradient;g.fillRect(0,0,c.width,c.height);
 g.fillStyle='#f6f4ff';g.beginPath();g.roundRect(60,60,1120,c.height-120,34);g.fill();
 const write=(t,x,y,size,w,color='#17172b',weight=600)=>{g.fillStyle=color;g.font=weight+' '+size+'px system-ui';g.fillText(t,x,y,w)};
 write('STUDORA    /    AIRLINES',115,155,37,660,'#674ec5',800);write(num(rec.route),920,155,36,200);
 write(a,115,342,138,350);write('→',555,330,96,110,'#785fc7');write(b,815,342,138,320);
 write(city(a),118,407,41,430);write(city(b),820,407,41,310);
 write(date(rec.at)+'     ·     '+hours(D[rec.route])+'     ·     '+km(dist(rec.route)),118,509,39,980);
 g.setLineDash([10,12]);g.strokeStyle='#aeadbf';g.lineWidth=3;g.beginPath();g.moveTo(65,564);g.lineTo(1175,564);g.stroke();
 write(names.length>1?'ORTAK UÇUŞ  /  YOLCU LİSTESİ':'HATIRA BİLETİ',115,644,29,1000,'#674ec5',750);
 names.forEach(([u,s],i)=>write(s+'    '+H.label(u),115+i%2*515,721+Math.floor(i/2)*72,35,490));
 const aEl=document.createElement('a');aEl.href=c.toDataURL('image/png');aEl.download='Studora-'+a+'-'+b+'-'+rec.id.slice(0,6)+'.png';aEl.click()
}
function stampAlbum(stamps){
 const box=$('.sa-stamp-album');
 if(!stamps.length){box.innerHTML='<p>İlk inişinde ülke damgan burada görünecek.</p>';return}
 window.StudoraAirStamps.pages.volume(box,{
   length:stamps.length,compactAt:418,
   render(n,left,per,paged){
     const leaf=document.createElement('div');
     leaf.className='sa-stamps sa-stamp-page';
     const slice=stamps.slice(n*per,(n+1)*per);
     leaf.style.gridTemplateColumns='repeat('+Math.min(per/2,paged?per:slice.length)+',minmax(0,1fr))';
     leaf.innerHTML=slice.map(entry=>stamp(entry)).join('');
     if(paged)while(leaf.childElementCount<per){
       const gap=document.createElement('div');gap.className='sa-stamp-space';
       gap.setAttribute('aria-hidden','true');leaf.append(gap)
     }
     return leaf
   }
 })
}

function passport(){
 const b=book(),stamps=Object.values(b.stamps).filter(x=>x&&Object.hasOwn(A,x.code)),earned=[['İlk iniş',b.count],['Dünya gezgini',stamps.length>=5],['Nadir rota',b.rare],['Birlikte',b.group],['10.000 km',b.km>=10000]];
 layout('passport','<div class="sa-pass"><div class="sa-kicker">'+ic('pass')+' STUDORA AIRLINES</div><h1>Pasaportum</h1>'+
 '<div class="sa-facts">'+[[b.count,'Uçuş'],[km(b.km),'Mesafe'],[stamps.length,'Ülke'],[b.last||'—','Son iniş']].map(([v,n])=>'<b>'+v+'<small>'+n+'</small></b>').join('')+'</div>'+
 '<div class="sa-pass-grid"><div><canvas aria-label="Ziyaret edilen ülkeler"></canvas><div class="sa-label"><b>Rozetler</b></div><div class="sa-badges">'+earned.map(([n,v])=>'<span class="'+(v?'earned':'')+'">'+ic('star',14)+n+'</span>').join('')+'</div><p>Yıldızlı rotalar nadir varış noktalarıdır. Beş farklı ülkede Dünya gezgini rozetini kazanırsın.</p></div>'+
 '<div><div class="sa-label"><b>Ülke damgaları</b></div><div class="sa-stamp-album"></div><div class="sa-label"><b>Son uçuşlar</b></div><div class="sa-history">'+
 (b.records.map((r,i)=>'<div><span><b>'+r.route.replace('-',' → ')+'</b><small>'+date(r.at)+' · '+esc(r.title)+'</small></span><strong>'+clock(r.sec)+'<small>'+(r.ok?(r.sp==='paid'?'+25 SP':'İndi'):'Yarım kaldı')+'</small></strong>'+(r.ok?ico('memory:'+i,'save','Hatıra bileti indir'):'')+'</div>').join('')||btn('plan','İlk uçuşunu planla '+ic('next'),'sa-primary'))+
 '</div></div></div></div>');
 stampAlbum(stamps);
 const c=$('.sa-pass canvas');M.load().then(()=>M.passport(c,new Set(Object.keys(b.stamps))))
}
function next(){
 from=book().last||'IST';to=from==='IST'?'FCO':routes()[0];seat='2A';cut=false;plan()
}
function close(){
 stopCabin();
 clearInterval(watchdog);disconnect();map?.stop();map=null;
 if(background)originFocus=null;
 background=false;mini.hidden=true;savedView=null;
 root.hidden=true;root.replaceChildren();document.body.classList.remove('air-open');originFocus?.focus?.({preventScroll:true});modal=null;flight=null;screen=null
}
function open(group,automatic=false,minimized=false){
 if(background&&!flight&&group)close();
 if(background)return restore();
 if(!root.hidden)return;
 const f=state().airLive,w=state().airWait;
 originFocus=document.activeElement;owner=H.user;
 background=!!(automatic&&f&&Object.hasOwn(D,f.route)&&(minimized||wasMinimized(f)));
 root.hidden=background;document.body.classList.toggle('air-open',!background);
 cut=false;seat='2A';lesson=H.lesson||H.lessons()[0]?.[0];goal=165;
 watchdog=setInterval(tick,200);
 if(f&&Object.hasOwn(D,f.route)){
   flight=f;[from,to]=f.route.split('-');lesson=f.lesson;seat=f.seat;
   // Earlier versions added completed breaks to a shared flight's arrival time.
   if(f.room&&f.pausedMs){
     const scheduled=f.at+(f.quick?20000:duration()*60000);
     if(f.end>scheduled){f.end=scheduled;H.save(true)}
   }
   rememberView(background?'mini':'open');
   if(f.room)listen({id:f.room,name:'Çalışma odası'});live()
 }else if(w){
   layout('waiting','<div class="sa-panel"><p>Kabin yükleniyor…</p></div>');
   listen(H.room()?.id===w.room?H.room():{id:w.room,name:w.name,owner:w.owner})
 }else if(group)startRoom(group===true?H.room():group);
 else next()
}
async function leave(){
 if(flight)return confirmEnd();
 if(crew&&!crew.start&&my())await changeRoom('unboard');
 close();H.closed?.()
}
async function act(key,v){
 if(key==='dismiss')return dismiss();
 if(key==='sound')return sounds();
 if(key==='minimize')return minimize();
 if(key==='close')return leave();
 if(key==='row')return jumpRow(+v);
 if(key==='credits')return credits();
 if(['plus','minus','reset','world','follow'].includes(key)){
   map?.change(({plus:1.7,minus:1/1.7,reset:0})[key]??key);
   return
 }
 if(key==='speed'){H.quick=!fast();$('[data-do="speed"]').textContent=fast()?'20 sn demo':'Hızlı dene';$('[data-do="speed"]').classList.toggle('sel',fast());return flash(fast()?'Demo açık. Uçuş 20 saniyede tamamlanacak.':'Tarife süresi kullanılacak.')}
 if(flight){
   if(key==='lessons'&&flight.started)return lessons();
   if(key==='lesson'&&modal==='lessons'){
     if(flightTime(flight,Date.now())>=flight.end)return tick();
     if(v!==lesson){
       ensure(H.selectLesson(flight,v),'Ders değiştirilemedi. Tekrar dene.');
       flash('Yeni ders · '+flight.title)
     }
     return dismiss()
   }
   if(key==='seat'){const u=crew?.seats[v];return flash(u?H.label(u)+' · '+status(crew.crew[u]):v+' · Boş')}
   if(key==='details'){
     const button=$('.sa-details-toggle');
     button.setAttribute('aria-expanded',button.getAttribute('aria-expanded')!=='true'?'true':'false');
     return
   }
   if(key==='break')return breakSheet();
   if(key==='pause')return pauseFlight();
   if(key==='end')confirmEnd();
   if(key==='abandon')finish(false);
   if(key==='cabin')cabin();
   return
 }
 if(key==='stamp')return showStamp(v);
 if(key==='passport')return passport();
 if(key==='plan'){if(screen==='result'||screen==='passport')return next();return plan()}
 if(key==='origin')return choose(false);
 if(key==='all')return choose(true);
 if(key==='goal')return goals();
 if(key==='minutes'||key==='applyGoal'){
   const n=Number(v||$('.sa-find input').value);ensure(Number.isInteger(n)&&n>=1&&n<=900,'1 ile 900 arasında tam dakika seç.');
   goal=n;to=routes()[0];cut=false;return plan()
 }
 if(key==='from'){from=v;to=routes()[0];cut=false;return plan()}
 if(key==='pick'){to=v;cut=false;return plan()}
 if(key==='back'){cut=false;return shared?lobby():plan()}
 if(key==='ticket'){cut=false;if(shared&&!crew)return createRoom();return ticket()}
 if(key==='seats')return chooseSeat();
 if(key==='lessons')return lessons();
 if(key==='seat'||key==='lesson'){
   if(key==='seat'){ensure(!crew?.seats[v],'Bu koltuk dolu.');seat=v}else lesson=v;
   cut=false;return ticket()
 }
 if(key==='start'&&cut){
   ensure(!H.busy,'Uçuştan önce molanı bitir.');
   if(shared)return changeRoom('ready');
   return begin(code(),Date.now()+3000)
 }
 if(key==='shared')return H.flightFriends?inviteFriends():startRoom();
 if(key==='rooms'){close();return H.openRooms()}
 if(key==='solo'){disconnect();return plan()}
 if(['launch','unboard','cancelRoom'].includes(key))return changeRoom(key);
 if(key==='invite')return H.flightFriends?inviteFriends():H.invite();
 if(key==='send-invites')return sendInvites();
 if(key==='memory')return memory(book().records[+v]);
 if(key==='retry'){
   const r=book().records[0];if(r?.sp!=='retry')return;
   await H.reward(r);r.sp='paid';H.save(true);$('.sa-award').textContent='+25 SP'
 }
}
root.addEventListener('click',e=>{
 const b=e.target.closest('[data-do]');
 if(locked&&modal==='invite')return;
 if(e.target===popover())return dismiss();if(!b)return;
 const [key,...rest]=b.dataset.do.split(':');once(()=>act(key,rest.join(':')))
});
root.addEventListener('keydown',e=>{
 if(!modal&&map&&!e.target.closest('input,textarea,[contenteditable]')&&['+','=','-','0'].includes(e.key)){e.preventDefault();map.change(e.key==='0'?0:e.key==='-'?1/1.7:1.7)}
 if(e.key==='Escape'){e.preventDefault();e.stopPropagation();if(locked&&modal==='invite')return;if(modal)dismiss();else if(!chat?.collapse())once(leave)}
 if(e.key==='Enter'&&modal==='goal'&&e.target.matches('input'))once(()=>act('applyGoal'));
 if(e.key==='Tab'){
   const list=[...(modal?popover():root).querySelectorAll('button:not([disabled]),input:not([disabled]),select,a[href]')].filter(el=>el.getClientRects().length);
   const first=list[0],last=list.at(-1);
   if(e.shiftKey&&(e.target===first||e.target===root)){e.preventDefault();last?.focus()}
   else if(!e.shiftKey&&e.target===last){e.preventDefault();first?.focus()}
 }
});
window.StudoraAir={open,startBreak,control,syncLesson,get background(){return background},get visible(){return !root.hidden}};
})();
