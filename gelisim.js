/* Analiz ve Deneme. Mevcut #isi ve #analiz yolları, duo.js geçişleri ve kayıt biçimleri korunur. */
(()=>{
'use strict';
const overview=$('#p-isi .in'), exams=$('#p-analiz .in');
if(!overview||!exams)return;
const dayNames=['Paz','Pzt','Sal','Çar','Per','Cum','Cmt'];
const weekdays=['Pazar','Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi'];
const colors=['#aa82ff','#43e0ca','#ff9b5d','#65abff','#f67ed1'];
const paths={
 edit:'m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM14 5l5 5M14 21h7',
 plus:'M5 12h14M12 5v14',left:'m14 5-7 7 7 7',next:'m9 6 6 6-6 6',down:'m6 9 6 6 6-6',
 calendar:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M7 14h1m3 0h1m3 0h1m-9 3h1m3 0h1',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 up:'M2 17l7-7 4 4 8-8m-6 0h6v6',
 pie:'M10 2.5A9.7 9.7 0 1 0 21.5 14H10ZM14 2v8h8a10 10 0 0 0-8-8Z',
 target:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM18 12a6 6 0 1 1-12 0 6 6 0 1 1 12 0ZM14 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
 graph:'M2 3v18h20M6 14l5-5 4 3 7-8',bars:'M4 20v-6m8 6V9m8 11V4',
 clip:'M8 5H6q-2 0-2 2v13q0 2 2 2h12q2 0 2-2V7q0-2-2-2h-2M9 2h6v5H9ZM8 11h8m-8 4h5',
 file:'M6 2h8l5 5v15H5V2ZM13 2v6h6M9 12h6m-6 4h4'
};
function icon(key){
 const el=h('span',{class:'gx-icon','aria-hidden':'true'});
 if(key==='heat'){el.classList.add('gx-mosaic');for(let i=0;i<9;i++)el.append(h('i'));return el}
 el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(key==='bars'?2.5:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
 return el
}
const block=(cls,...children)=>h('div',{class:'gx-'+cls},children);
const label=(s,tag='span')=>h(tag,{text:s});
const btn=(cls,onclick,...children)=>h('button',{type:'button',class:'gx-'+cls,onclick},children);
const link=(s,f)=>btn('link',f,s,icon('next'));
const header=(ic,text,other)=>block('head',h('h2',{},[icon(ic),text]),...(other?[other]:[]));
const card=(cls,...kids)=>h('section',{class:'gx-card gx-'+cls},kids);
const sum=a=>a.reduce((s,v)=>s+v,0);
const date=k=>new Date(k+'T12:00');
const shortDate=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'short'});
const longDate=new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric'});
const shortMonth=new Intl.DateTimeFormat('tr',{month:'short'});
const fmt=(k,long=false)=>{
 const d=date(k);
 return Number.isFinite(d.getTime())?(long?longDate:shortDate).format(d):'—'
};
const time=m=>{m=Math.max(0,Math.round(m));return [m>=60?Math.floor(m/60)+' sa':'',m%60||!m?(m%60)+' dk':''].filter(Boolean).join(' ')};
const minutes=k=>Math.max(0,Number(S.days?.[k])||0);
const average=a=>sum(a)/Math.max(1,a.length);
const range=n=>Array.from({length:n},(_,i)=>i);
const amount=(n,u)=>[label(fn(n),'strong'),label(u,'small')];
function choice(title,options,current,onchange,calendar=false){
 const select=h('select',{'aria-label':title},options.map(([v,t])=>h('option',{value:v,text:t})));
 select.value=String(current);
 const caption=label(options.find(([v])=>v===current)[1]);
 select.onchange=()=>{caption.textContent=select.options[select.selectedIndex].text;onchange(Number(select.value))};
 return h('label',{class:'gx-select'+(calendar?' gx-period':'')},[...(calendar?[icon('calendar')]:[]),caption,icon('down'),select])
}
const duration=block('board'),results=block('board'),legacy=$('#anl'),originalAnalysis=pgAn;
let days=7,weeks=17,limit=8,mode=1,active='',lastExam='',owner=null;
const more=(s,...content)=>h('details',{class:'gx-more'},[h('summary',{},[s,icon('down')]),...content]);
const puan=legacy.nextElementSibling;
const oldStats=more('Ek analizler',legacy);
if(puan?.classList.contains('btn'))oldStats.append(puan);
oldStats.ontoggle=()=>{if(oldStats.open&&S)originalAnalysis(entryDetail)};
const hours=$('#hr-box')||h('div',{id:'hr-box'});
if(hours.previousElementSibling?.classList.contains('gl'))hours.previousElementSibling.remove();
$('#heat').closest('.card').remove();
const both='Hem TYT hem AYT',sessions=denSessions(denPair);
function addExam(){openDen(curP==='analiz'?(active===both?denPair:active):null)}
function editGoal(tp){
 setTarget(tp);
 const help=$('#sheets .sheet:last-child > .mut.sm');
 if(help)help.textContent=(active===both?'Hedefin yalnızca '+tp+' için geçerli.':'Hedefin grafikte kesikli çizgiyle gösterilir.')+' Hedefi kaldırmak için alanı boş bırakıp kaydet.'
}
for(const [root,board,isExams] of [[overview,duration,false],[exams,results,true]]){
 root.classList.add('gx');
 root.querySelector('h1').textContent='Analiz ve Deneme';
 const period=isExams?btn('period gx-select gx-records',()=>openRecords(),icon('clip'),'Kayıtlar'):
 choice('Çalışma dönemi',[7,14,30,60,120,180,360,0].map(v=>[v,v?'Son '+v+' gün':'Tüm zamanlar']),days,n=>{days=n;drawStudy()},true);
 if(isExams)period.setAttribute('aria-haspopup','dialog');
 const back=btn('back',()=>go('home'),icon('left'));back.setAttribute('aria-label','Ana sayfaya dön');
 root.prepend(back);
 root.append(period,btn('add',addExam,icon('plus'),'Deneme ekle'),board,isExams?oldStats:more('En verimli saatlerin',hours));
}
function pill(value,percent=false){
 const pos=value>=0,delta=percent?(pos?'%':'−%')+fn(Math.round(Math.abs(value)*10)/10):(value>0?'+':'')+fn(value);
 return block('change'+(value<0?' gx-neg':''),icon('up'),delta)
}
/* Yatay teğetli Bézier parçaları örnekler arasındaki aralığın dışına taşmaz. */
function curve(points){
 return points.map(([x,y],i)=>{
   if(!i)return 'M'+x+' '+y;
   const [a,b]=points[i-1],m=(x+a)/2;
   return 'C'+m+' '+b+' '+m+' '+y+' '+x+' '+y
 }).join(' ')
}
function chart(keys,values,prior,goal,ayt,ends){
 const exam=!prior,all=[...values,...(ayt||[]),...(prior||[]),...(goal?[goal]:[])].filter(Number.isFinite);
 const min=exam?Math.min(...all):0,max=Math.max(...all);
 const step=exam?([1,2,5,10,15,20,25,40,50].find(s=>s>=(max-min)/5)||Math.ceil((max-min)/5)):
 [15,30,60,120,180,240,300,360,480,720].find(s=>s>=max/3)||Math.ceil(max/180)*60;
 const low=exam?Math.floor(min/step)*step-(min%step===0?step:0):0;
 const high=exam?Math.max(low+step*3,Math.ceil(max/step)*step+(max%step===0?step:0)):step*3;
 const x=i=>values.length===1?50:i/(values.length-1)*100,y=v=>(high-v)*100/(high-low);
 const area=block('plot'),frame=block('chart',area),id=exam?'gxe':'gxs';
 // Karşılaştırmada eksik oturumlar sıfır net olarak çizilmez.
 const coords=series=>series.flatMap((v,i)=>v==null?[]:[[x(i)*10,y(v)*2]]);
 const points=coords(values),second=ayt?coords(ayt):[];
 const path=curve(points);
 const svg=h('div',{class:'gx-lines','aria-hidden':'true'});
 svg.innerHTML='<svg viewBox="0 0 1000 200" preserveAspectRatio="none"><defs><linearGradient id="'+id+'" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#ad63ff" stop-opacity=".42"/><stop offset="1" stop-color="#8033ff" stop-opacity=".02"/></linearGradient></defs>'+
  (prior?.length?'<path class="gx-prev" vector-effect="non-scaling-stroke" d="'+curve(prior.map((v,i)=>[x(i)*10,y(v)*2]))+'"/>':'')+
  (!ayt&&points.length>1?'<path d="'+path+'L1000 200 L0 200Z" fill="url(#'+id+')"/>':'')+
  (points.length>1?'<path class="gx-main" vector-effect="non-scaling-stroke" d="'+path+'"/>':'')+
  (second.length>1?'<path class="gx-main gx-ayt" vector-effect="non-scaling-stroke" d="'+curve(second)+'"/>':'')+'</svg>';
 const ticks=Math.round((high-low)/step);
 for(let i=0;i<=ticks;i++){
   const v=low+i*step;
   area.append(h('div',{class:'gx-guide',style:'top:'+y(v)+'%'},[label(exam?fn(v):v>=60?fn(v/60)+' sa':v?time(v):'0')]))
 }
 area.append(svg);
 if(goal)area.append(h('div',{class:'gx-goal-line',style:'top:'+y(goal)+'%'},[label('Hedef '+fn(goal))]));
 const cursor=block('cursor'),tip=label('','b');cursor.append(tip);area.append(cursor);
 function pretty(i){
   if(!ayt)return exam?fn(values[i])+' net':time(values[i]);
   const scores=[];
   if(values[i]!=null)scores.push('TYT '+fn(values[i]));
   if(ayt[i]!=null)scores.push('AYT '+fn(ayt[i]));
   return scores.join(' · ')+' net'
 }
 const period=(i,long)=>ends&&ends[i]!==keys[i]?fmt(keys[i],long)+' – '+fmt(ends[i],long):fmt(keys[i],long);
 const markers=[];
 let selected=-1;
 function focus(i){
   if(selected===i)return;
   if(selected>=0)markers[selected].classList.remove('on');
   selected=i;
   markers[i].classList.add('on');
   const top=ayt?Math.max(values[i]??-Infinity,ayt[i]??-Infinity):values[i];
   cursor.style.left=x(i)+'%';cursor.style.top=y(top)+'%';
   tip.textContent=(values.length>8||ayt||ends?period(i,!!ends&&!days)+' · ':'')+pretty(i);
   tip.style.setProperty('--shift','clamp(calc(50% - '+x(i)+'cqi), 0px, calc('+(100-x(i))+'cqi - 50%))')
 }
 values.forEach((v,i)=>{
   const name=exam||days!==7?fmt(keys[i]):dayNames[date(keys[i]).getDay()];
   const mark=btn('point',()=>focus(i),label(name));
   if(v!=null)mark.append(h('i',{style:'--gy:'+y(v)+'%'}));
   if(ayt?.[i]!=null)mark.append(h('i',{class:'gx-ayt',style:'--gy:'+y(ayt[i])+'%'}));
   mark.style.left=x(i)+'%';mark.style.width=100/(values.length-1||1)+'%';
   mark.title=period(i,true)+' · '+pretty(i);mark.setAttribute('aria-label',mark.title);
   if(i!==values.length-1&&(values.length-1-i)%Math.ceil(values.length/8))mark.classList.add('gx-skip');
   if((exam||values.length>7)&&i!==values.length-1&&(values.length-1-i)%Math.ceil(values.length/4))mark.classList.add('gx-skip-small');
   if(values.length>14&&!ayt)mark.classList.add('gx-dense');
   mark.onpointerenter=()=>focus(i);mark.onfocus=()=>focus(i);
   mark.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();markers[Math.min(values.length-1,Math.max(0,i+(e.key==='ArrowLeft'?-1:1)))].focus()}};
   markers.push(mark);area.append(mark)
 });
 focus(exam||!max?values.length-1:values.lastIndexOf(Math.max(...values)));
 return frame
}
function splitBySubject(keys){
 const data=new Map();
 for(const k of keys){
   let total=0;
   for(const [id,v] of Object.entries(S.ds?.[k]||{})){
     if(!(v>0))continue;
     const name=lgName(id)||'Diğer';
     data.set(name,(data.get(name)||0)+Number(v));total+=Number(v)
   }
   if(minutes(k)>total)data.set('Diğer',(data.get('Diğer')||0)+minutes(k)-total)
 }
 return [...data].sort((a,b)=>b[1]-a[1])
}
function sheet(title,nodes){
 openSheet(close=>[block('dialog',h('h2',{text:title}),...nodes.map(n=>typeof n==='function'?n(close):n))],'gx-sheet')
}
function breakdown(keys,title){
 const rows=splitBySubject(keys);
 sheet(title,[block('detail-row',label('Toplam'),label(time(sum(keys.map(minutes))),'b')),
 ...rows.map(([name,m])=>block('detail-row',label(name),label(time(m),'b'))),
 ...(!rows.length?[label('Bu dönemde henüz çalışma kaydı yok.','p')]:[])])
}
function distribution(keys,total){
 const all=splitBySubject(keys),rows=all.length>5?[...all.filter(a=>a[0]!=='Diğer').slice(0,4)]:[...all];
 if(all.length>5)rows.push(['Diğer',sum(all.map(r=>r[1]))-sum(rows.map(r=>r[1]))]);
 const ring=block('donut'),n=sum(rows.map(r=>r[1]));
 let angle=0;
 const arcs=rows.map(([name,v],i)=>{
   const start=angle;angle+=v/n*360;const gap=rows.length===1?0:Math.min((angle-start)*.14,2.2);
   return colors[i]+' '+(start+gap)+'deg '+(angle-gap)+'deg, transparent '+(angle-gap)+'deg '+(angle+gap)+'deg'
 });
 if(n)ring.style.setProperty('--arc','conic-gradient(from -2deg,transparent 0deg,'+arcs.join(',')+')');
 ring.append(block('donut-center',label(all.length,'strong'),'ders'));
 const list=block('subjects',...rows.map(([s,v],i)=>block('subject',h('i',{style:'background:'+colors[i]}),label(s),label(time(v),'b'))));
 if(!rows.length)list.append(label('Çalışma kaydettiğinde derslerin burada görünecek.','p'));
 return card('dist',header('pie','Ders dağılımı',link('Detaylar',()=>breakdown(keys,'Ders dağılımı'))),
 block('mix',ring,list),block('avg',label(days?'Son '+days+' günün ortalaması':'Günlük ortalama'),label(time(total/keys.length),'b')))
}
function heatmap(){
 const end=today(),start=addD(end,-(date(end).getDay()+6)%7-(weeks-1)*7);
 const grid=h('div',{class:'gx-cells',id:'heat',style:'--weeks:'+weeks});
 const byDay=range(7).map(()=>0);let count=0,total=0,month=-1,lastCol=-3;
 ['Pzt','','Çar','','Cum','','Paz'].forEach((t,i)=>grid.append(h('span',{style:'grid-column:1;grid-row:'+(i+2),text:t})));
 range(weeks*7).forEach(i=>{
   const k=addD(start,i),d=date(k),m=minutes(k),col=Math.floor(i/7),row=i%7;
   if(!row&&d.getMonth()!==month){
     month=d.getMonth();
     if(col-lastCol>=Math.ceil(weeks/11)||!col){
       grid.append(h('span',{class:'gx-month',style:'grid-row:1;grid-column:'+(col+2),text:shortMonth.format(d)}));lastCol=col
     }
   }
   const lv=m<=0?0:m<30?1:m<90?2:m<180?3:4;
   if(k<=end&&m){total+=m;count++;byDay[d.getDay()]+=m}
   const cell=btn('cell',()=>breakdown([k],fmt(k,true)));
   cell.classList.add(k>end?'gx-future':'gx-l'+lv);
   cell.style.gridColumn=String(col+2);cell.style.gridRow=String(row+2);
   cell.disabled=k>end;cell.title=fmt(k,true)+(cell.disabled?'':' · '+time(m));
   cell.setAttribute('aria-label',cell.title);
   if(k===end)cell.setAttribute('aria-current','date');
   grid.append(cell)
 });
 const key=block('key','Az',...range(5).map(i=>h('i',{class:'gx-l'+i})),'Çok');
 const stats=[[count+' gün','Aktif günler'],[time(count?total/count:0),'Aktif gün ortalaması'],[count?weekdays[byDay.indexOf(Math.max(...byDay))]:'—','En verimli gün']];
 const filter=choice('Isı haritası dönemi',[8,12,17,24].map(v=>[v,'Son '+v+' hafta']),weeks,v=>{weeks=v;drawStudy()});
 return card('heat',header('heat','Isı haritası',filter),grid,
 block('scale',label(fmt(start)+' – '+fmt(end)+' '+end.slice(0,4)),key),
 block('stats',...stats.map(([a,b])=>block('stat',label(a,'b'),label(b)))))
}
// Gün sınırlarını yerel takvimden al. Yaz saati farkı gün sayısını değiştirmesin.
function studyPeriod(end,days){
 const first=days?addD(end,1-days):Object.keys(S.days||{}).reduce((start,k)=>
   k<start&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&Number.isFinite(Date.parse(k))&&minutes(k)>0?k:start,end);
 const length=days||1+(Date.parse(end)-Date.parse(first))/86400000;
 const keys=range(length).map(i=>addD(first,i));
 const now=keys.map(minutes),past=days?keys.map(k=>minutes(addD(k,-days))):[];
 // Her noktada bir aralığın toplamını göster. Ders dağılımı ve ortalama günlük veriyi kullanır.
 const size=Math.ceil(length/30);
 const starts=range(Math.ceil(length/size)).map(i=>i*size);
 const group=values=>values.length?starts.map(i=>sum(values.slice(i,i+size))):[];
 return {keys,total:sum(now),was:sum(past),current:group(now),previous:group(past),
   labels:starts.map(i=>keys[i]),ends:size>1?starts.map(i=>keys[Math.min(i+size,length)-1]):null}
}
function drawStudy(){
 if(!S)return;
 const {keys,total,was,current,previous,labels,ends}=studyPeriod(today(),days);
 const number=block('amount',...(total>=60?amount(Math.floor(total/60),'sa'):[]),...amount(total%60,'dk'),...(was?[pill((total/was-1)*100,true)]:[]));
 const legend=days?block('legend',label('Son '+days+' gün'),label('Önceki '+days+' gün')):block('legend',label('Tüm zamanlar'));
 duration.replaceChildren(card('duration',header('clock','Çalışma süresi'),number,chart(labels,current,previous,null,null,ends),legend),heatmap(),distribution(keys,total))
}

/* Denemeler için ders kimlikleri puan hesaplayıcısındaki testlerle aynı gruplara ayrılır. */
const typeOf=e=>e.tp||'Deneme';
const examOrder=(a,b)=>a.d.localeCompare(b.d)||(a.t||0)-(b.t||0);
const examEntries=()=> (S.den||[]).filter(e=>e&&e.r&&e.d&&!e.pending).sort(examOrder);
const testSize=e=>e.q||denSize[typeOf(e)];
const totals=e=>{
 const list=Object.values(e.r||{}),d=sum(list.map(a=>Number(a.d)||0)),y=sum(list.map(a=>Number(a.y)||0));
 const full=testSize(e);
 return [d,y,full&&d+y<=full?full-d-y:'—',fn(nets(e))]
};
function gauge(tp,latest,goal){
 const net=latest?nets(latest):0,percent=goal?net/goal:0,progress=Math.min(1,Math.max(0,percent));
 const dial=block('dial');
 const point=(f,r=86)=>{const rad=(150+f*240)*Math.PI/180;return [110+r*Math.cos(rad),110+r*Math.sin(rad)]};
 const arc=f=>'M'+point(0).join(' ')+' A86 86 0 '+(f>.75?1:0)+' 1 '+point(f).join(' ');
 const [x,y]=point(progress);
 const ticks=range(65).map(i=>{const [x1,y1]=point(i/64,96),[x2,y2]=point(i/64,i%4?100:104);
 return '<path stroke="'+(progress>0&&i/64<=progress?'#ffab6d':'currentColor')+'" d="M'+x1+' '+y1+'L'+x2+' '+y2+'"/>'}).join('');
 dial.innerHTML='<svg viewBox="0 0 220 168" aria-hidden="true"><defs><linearGradient id="gxGold"><stop stop-color="#ff8d54"/><stop offset="1" stop-color="#ffd17b"/></linearGradient></defs>'+
 ticks+'<g fill="none" stroke-width="12" stroke-linecap="round"><path d="'+arc(1)+'" stroke="currentColor"/>'+
 (progress?'<path d="'+arc(progress)+'" stroke="url(#gxGold)"/>':'')+'</g>'+
 (goal&&latest?'<circle cx="'+x+'" cy="'+y+'" r="4.5" fill="#35283b" stroke="#ffca7d" stroke-width="2"/>':'')+'</svg>';
 dial.append(block('ratio',label(goal&&latest?'%'+Math.round(percent*100):'—','strong'),label(goal?fn(net)+' / '+fn(goal)+' net':'Hedef belirle')));
 const foot=!goal?['Bir net hedefi belirle.']:!latest?['İlk '+tp+' denemeni ekle.']:net>=goal?['Hedefine ulaştın!']:['Hedefine ',label(fn(goal-net)+' net','b'),' kaldı.'];
 return card('target',header('target','Net hedefi',link(goal?'Düzenle':'Hedef koy',()=>editGoal(tp))),dial,block('remaining',...foot))
}
function selectUpdated(e){
 if(active!==both||!sessions.includes(typeOf(e)))active=typeOf(e)
}
function entryDetail(e){
 const [d,y,b,n]=totals(e);
 sheet(e.ad||typeOf(e),[
   close=>block('entry-tools',label(fmt(e.d,true)+' · '+n+' net'),btn('edit-entry',()=>{
     close();
     openDen(e.tp,e,selectUpdated)
   },icon('edit'),'Düzenle')),
   block('detail-row',d+' doğru',y+' yanlış',b+' boş'),
   ...(b==='—'?[]:[label(typeOf(e)+' · '+testSize(e)+' soru','p')]),
   close=>denTools.detail(e,close),
   ...Object.entries(e.r).map(([id,a])=>block('detail-row',label(id==='custom'?e.label:denSubjectName(id)),label(a.d+' D · '+a.y+' Y'),label(fn(a.d-a.y/4)+' net','b'))),
   close=>btn('delete',()=>{close();setTimeout(()=>ask('Bu denemeyi silmek istiyor musun?','Denemeyi sil',()=>{
     S.den=S.den.filter(x=>x!==e);save();render()
   }),300)},'Denemeyi sil')
 ])
}
const historyTitles=()=>block('row gx-titles',...['Deneme','Doğru','Yanlış','Boş','Net'].map(v=>label(v)));
function historyRow(e,showType){
 const meta=(showType?typeOf(e)+' · ':'')+fmt(e.d,true)+(e.kind?' · '+e.q+' soru':'');
 return btn('row',()=>entryDetail(e),block('name',label(e.ad||typeOf(e),'b'),label(meta,'small')),
   ...totals(e).map((v,i)=>label(v,i===3?'b':'span')),icon('next'))
}
const pageSize=10,allTypes='Tüm türler',recordViews=new WeakMap();
function openRecords(filter=allTypes){
 const account=S.u;
 openSheet(close=>{
   const count=h('span',{class:'gx-count',role:'status'});
   const bar=block('record-bar'),table=block('history');
   const next=btn('load',()=>appendPage(true),'Daha fazla göster');
   const scroll=block('record-scroll',table,next);
   scroll.setAttribute('role','region');scroll.setAttribute('aria-label','Deneme kayıtları');
   const view=block('dialog gx-archive',h('h2',{text:'Kayıtlar'}),bar,scroll);
   let entries=[],list=[],shown=0;
   function appendPage(focus=false,size=pageSize){
     const stop=Math.min(shown+size,list.length);
     if(stop<=shown)return;
     const rows=list.slice(shown,stop).map(e=>historyRow(e,filter===allTypes||filter===both));
     shown=stop;
     table.append(...rows);
     next.hidden=shown===list.length;
     count.textContent=shown+' / '+list.length+' deneme';
     if(focus)rows[0].focus()
   }
   function display(keep=pageSize){
     list=filter===allTypes?entries:entries.filter(e=>filter===both?sessions.includes(typeOf(e)):typeOf(e)===filter);
     shown=0;
     if(!list.length){
       table.replaceChildren(block('empty','Henüz deneme kaydı yok.'));
       next.hidden=true;count.textContent='0 deneme';return
     }
     table.replaceChildren(historyTitles());
     appendPage(false,keep)
   }
   function refresh(sorted){
     if(account!==S.u){close();return}
     if(entries.length===sorted.length&&sorted.every((e,i)=>entries[entries.length-1-i]===e)&&bar.childElementCount)return;
     const top=scroll.scrollTop;
     entries=sorted.slice().reverse();
     const types=[allTypes,...new Set(entries.map(typeOf))];
     if(sessions.every(tp=>types.includes(tp))||filter===both&&sessions.some(tp=>types.includes(tp)))types.push(both);
     if(!types.includes(filter))filter=allTypes;
     bar.replaceChildren(denPicker(types,filter,t=>{filter=t;scroll.scrollTop=0;display()}),count);
     display(shown||pageSize);
     scroll.scrollTop=top
   }
   scroll.addEventListener('scroll',()=>{
     if(shown<list.length&&scroll.scrollTop>0&&scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<=96)appendPage()
   },{passive:true});
   recordViews.set(view,refresh);
   refresh(examEntries());
   return [view]
 },'gx-sheet gx-record-sheet')
}
function historyCard(list){
 return card('past',header('clip','Deneme geçmişi',list.length?link('Tümünü gör',()=>openRecords(active)):null),
   list.length?block('history',historyTitles(),...list.slice(-4).reverse().map(e=>historyRow(e,active===both))):block('empty','Eklediğin denemeler burada listelenecek.'))
}
function byTest(groups){
 const sub=choice('Ders neti dönemi',[[1,'Son deneme'],[3,'Son 3 ort.'],[5,'Son 5 ort.']],mode,v=>{mode=v;drawExams()});
 const out=card('bars',header('bars','Derslere göre net',sub));
 for(const {tp,list} of groups){
   if(!list.length)continue;
   if(groups.length>1)out.append(examLabel(tp));
   out.append(subjectBars(tp,list))
 }
 if(groups.every(g=>!g.list.length))out.append(block('empty','Henüz deneme eklenmedi.'));
 return out
}
function subjectBars(tp,list){
 const chosen=list.slice(-mode),seen=new Set(chosen.flatMap(e=>Object.keys(e.r)));
 const sections=denGroups[tp]||[],blockList=block('barlist');
 const latest=chosen.at(-1);
 const visible=new Set((latest.track?SUBJ.filter(x=>!x.k||x.k.includes(latest.track)):mine()).filter(x=>x.g===tp).map(s=>s.id));
 const groups=sections.filter(([,max,ids])=>tp!=='AYT'||ids.split(' ').some(id=>seen.has(id)||visible.has(id))||seen.has(denGroupId(ids)))
   .map(([n,m,ids])=>[n,m,ids+' '+denGroupId(ids)]);
 for(const [,,keys] of groups)for(const k of keys.split(' '))seen.delete(k);
 for(const k of seen)groups.push([latest.kind?latest.topic||latest.label:denSubjectName(k),latest.kind&&chosen.every(e=>e.q===latest.q)?latest.q:null,k]);
 groups.forEach(([name,max,keys],i)=>{
   const score=average(chosen.map(e=>sum(keys.split(' ').map(k=>{const v=e.r[k];return v?v.d-v.y/4:0}))));
   const line=block('barcap',label(name),h('span',{},[label(fn(score),'b'),max?' / '+max:' net']));
   const row=block('barrow',line);
   if(max)row.append(block('track',h('i',{style:'background:'+[colors[1],colors[0],...colors.slice(2)][i%5]+';width:'+Math.max(0,Math.min(100,score/max*100))+'%'})));
   blockList.append(row)
 });
 return blockList
}
function examLabel(tp){
 return block('exam-label'+(tp==='AYT'?' gx-ayt':''),tp)
}
function comparison(main,groups){
 const scores=block('scores');
 for(const {tp,latest} of groups){
   scores.append(block('score',examLabel(tp),latest?block('amount',...amount(nets(latest),'net')):label('Henüz deneme yok')));
 }
 // Aynı gün girilen sonuçlar sütunu paylaşabilir. Birlikte kaydedilen oturumları ayırma.
 const slots=[];
 for(const e of groups.flatMap(g=>g.list.slice(-limit)).sort(examOrder)){
   const last=slots.at(-1);
   if(!last||last.key!==e.d||last.pair!==e.pair||last[e.tp]!=null)slots.push({key:e.d,pair:e.pair});
   slots.at(-1)[e.tp]=nets(e)
 }
 main.classList.add('gx-compare');
 main.append(scores,chart(slots.map(s=>s.key),slots.map(s=>s.TYT),null,null,slots.map(s=>s.AYT)))
}
function compareGoals(groups){
 const out=card('target gx-goals',header('target','Net hedefi'));
 for(const {tp,latest,goal} of groups){
   const net=latest?nets(latest):null;
   const edit=link(goal?'Düzenle':'Hedef koy',()=>editGoal(tp));
   edit.setAttribute('aria-label',tp+' hedefini '+(goal?'düzenle':'belirle'));
   const row=block('goal',block('head',examLabel(tp),edit));
   const progress=net!=null&&goal?Math.max(0,Math.min(100,net/goal*100)):0;
   const note=!goal?'Hedef yok':net==null?'Henüz deneme yok':net>=goal?'Hedefine ulaştın!':fn(goal-net)+' net kaldı';
   row.append(block('barcap',label((net==null?'—':fn(net))+' / '+(goal?fn(goal):'—')+' net','b'),label(note)),
     block('track',h('i',{style:'width:'+progress+'%'})));
   out.append(row)
 }
 return out
}
function drawExams(){
 if(!S)return;
 const entries=examEntries();
 for(const view of document.querySelectorAll('#sheets .gx-archive'))recordViews.get(view)?.(entries);
 const options=denTypes();
 if(sessions.every(tp=>options.includes(tp)))options.push(both);
 const types=[...new Set([...options,...entries.map(typeOf),...Object.keys(S.ht||{})])];
 const last=entries.at(-1),added=S.den?.at(-1);
 if(owner!==S.u){active='';owner=S.u;lastExam=''}
 if(!types.includes(active))active=last?typeOf(last):types[0];
 if(added?.i&&lastExam!==added.i&&S.anTp===typeOf(added)&&!(active===both&&sessions.includes(S.anTp)))active=S.anTp;
 lastExam=added?.i||'';
 if(!active)return;
 const combined=active===both,selected=combined?sessions:[active];
 const list=entries.filter(e=>selected.includes(typeOf(e)));
 const groups=selected.map(tp=>{
   const items=combined?list.filter(e=>typeOf(e)===tp):list;
   return {tp,list:items,latest:items.at(-1),goal:Number(S.ht?.[tp])||0}
 });
 const tabs=types.length>3||types.some(t=>t!==both&&t.length>6)?denPicker(types,active,t=>{active=t;drawExams()}):block('types',...types.map(t=>{
   const el=btn('type',()=>{active=t;drawExams()},t);el.setAttribute('aria-pressed',String(t===active));return el
 }));
 const main=card('nets',header('graph','Net değişimi',tabs));
 const {latest,goal}=groups[0];
 if(!list.length){
   const msg=combined?'İlk TYT veya AYT denemeni eklediğinde netlerin burada görünecek.':'İlk '+active+' denemeni eklediğinde netlerin burada görünecek.';
   main.append(block('empty',msg,btn('add',addExam,icon('plus'),'Deneme ekle')))
 }else if(combined)comparison(main,groups);
 else{
   const segment=list.slice(-limit),nums=segment.map(nets);
   main.append(block('amount',...amount(nums.at(-1),'net'),...(nums.length>=2?[pill(nums.at(-1)-nums.at(-2)),label('önceki denemeye göre','em')]:[])),chart(segment.map(e=>e.d),nums,null,goal))
 }
 if(list.length)main.append(choice('Grafikteki deneme sayısı',[4,8,12,20].map(v=>[v,v+' deneme']),limit,n=>{limit=n;drawExams()}));
 const tools=denTools.strip(list,combined?denPair:active,selectUpdated);
 results.replaceChildren(tools,main,combined?compareGoals(groups):gauge(active,latest,goal),historyCard(list),byTest(groups))
}
// Ana uygulama görünür sayfaları render() ile günceller. Mevcut analizler talep üzerine açılır.
heat=drawStudy;
pgAn=()=>{drawExams();if(oldStats.open)originalAnalysis(entryDetail)};
if(typeof S!=='undefined'&&S){drawStudy();drawExams()}
})();
