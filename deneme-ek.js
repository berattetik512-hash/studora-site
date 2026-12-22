/* Optik kâğıtlar puanlanana kadar S.den dışında tutulur. Her sütun, her soru
   için A–E ya da boş anlamına gelen bir nokta içerir. */
const denTools=(()=>{
 'use strict';
 const reasons=['Bilgi eksikliği','Dikkatsizlik','Süre yetersizliği','İşlem hatası','Soruyu yanlış okuma','İki şık arasında kalma','Diğer'];
 const inks=['#a786ff','#ff9671','#55cabf','#76aaff','#eb89c0','#e5b155','#9996aa'];
 const letters='ABCDE';
 const count=s=>s.replaceAll('.','').length;
 const pad=(s,n)=>s.slice(0,n).padEnd(n,'.');
 const parse=(s,n)=>{
  const value=s.toUpperCase().replace(/[\s,;]+/g,'').replace(/-/g,'.');
  return value.length<=n&&/^[A-E.]+$/.test(value)?value:null
 };
 // Başlangıç numarası derse aittir. Uzun listeler kitapçık sırasını izler.
 function batch(p,part,first,raw){
  const answers=(raw.match(/[A-E]/gi)||[]).length,blanks=(raw.match(/[.-]/g)||[]).length;
  const result={answers,blanks},size=p[part][1];
  if(!Number.isInteger(first)||first<1||first>size)return {...result,error:'Başlangıç sorusu 1 ile '+size+' arasında olmalı.'};
  const capacity=p.slice(part).reduce((s,x)=>s+x[1],0)-first+1;
  const value=parse(raw,capacity);
  if(!value){
   const error=!raw.trim()?'':answers+blanks>capacity?'Bu sorudan itibaren '+capacity+' soru kaldı.':'A–E kullan. Boş soru için nokta veya kısa çizgi koy.';
   return {...result,error}
  }
  let last=first+value.length-1,endPart=part;
  while(last>p[endPart][1])last-=p[endPart++][1];
  const range=part!==endPart?p[part][2]+' '+first+' → '+p[endPart][2]+' '+last:
   (first===last?first:first+'–'+last)+'. soru';
  return {...result,value,endPart,last,range}
 }
 // Kitapçık sırası ile tablo sırası farklı olabilir. Her satır [ders, soru sayısı, başlık, varsa alt dersler].
 function parts(base,track,single){
  if(single)return [single];
  const order=base==='TYT'?[0,2,1,3]:base==='AYT'?({e:[2,0],y:[0,1],s:[2,3]})[track]:denGroups[base].map((_,i)=>i);
  return order.map(i=>{
   const [label,n,ids]=denGroups[base][i];
   const row=[ids.includes(' ')?denGroupId(ids):ids,n,label];
   // AYT kitapçığındaki ortak soru sırasını koru, puan hesabına dersleri ayrı ver.
   if(base==='AYT'&&i>0)row.push(ids.split(' ').filter(id=>!['amn','aps','aso'].includes(id))
    .map(id=>[id,denLimits[id]]));
   return row
  })
 }
 function grade({a,k,p}){
  const q=p.reduce((n,x)=>n+x[1],0);
  if(!q||a.length!==q||k.length!==q||/[^A-E.]/.test(a+k))throw Error('Optik form uzunluğu veya seçenekleri geçersiz.');
  const answered=count(a),keyed=count(k),pending=keyed!==q||!answered;
  const r={},wrong=[];let d=0,y=0,index=0;
  if(!pending)for(const [id,n,name,units] of p){
   const order=units?.flatMap(([sub,max])=>Array(max).fill(sub));
   for(let j=0;j<n;j++,index++){
    if(a[index]==='.')continue;
    const score=r[order?.[j]||id]??={d:0,y:0};
    if(a[index]===k[index])score.d++;
    else{
     score.y++;
     wrong.push({id:'q'+index,name,no:j+1,answer:a[index],correct:k[index]})
    }
   }
  }
  for(const value of Object.values(r)){d+=value.d;y+=value.y}
  return {q,d,y,r,answered,keyed,pending,wrong,blank:q-answered,net:pending?null:d-y/4}
 }
 function mistakes(e){
  if(e.paper)return grade(e.paper).wrong;
  return Object.entries(e.r).flatMap(([id,v])=>Array.from({length:Math.min(999,Math.max(0,v.y))},(_,j)=>({
   id:id+'/'+j,no:j+1,name:e.topic||e.label||denSubjectName(id)
  })))
 }
 function keepReasons(before,after){
  if(!before.why||before.tp!==after.tp)return {};
  const old=new Map(mistakes(before).map(x=>[x.id,x]));
  const result={};
  for(const x of mistakes(after)){
   const prior=old.get(x.id),reason=before.why[x.id];
   if(prior&&prior.name===x.name&&prior.answer===x.answer&&prior.correct===x.correct&&reasons[reason])result[x.id]=reason
  }
  return result
 }
 function distribution(entries){
  const bins=reasons.map(()=>0);
  let wrong=0,assigned=0;
  for(const e of entries){
   wrong+=Object.values(e.r).reduce((n,v)=>n+Number(v.y||0),0);
   for(const index of Object.values(e.why||{}))if(Number.isInteger(index)&&reasons[index]){bins[index]++;assigned++}
  }
  return {wrong,assigned,bins}
 }
 function savePaper(state,original,records){
  if(!records.length)return false;
  const drafts=state.denSheets||[];
  if(!original){
   for(const e of records)(e.pending?drafts:state.den).push(e)
  }else{
   if(records.length!==1||(!original.pending&&records[0].pending))return false;
   const source=original.pending?drafts:state.den;
   const updated=denReplace(source,original,records);
   if(!updated)return false;
   if(original.pending&&!updated.pending){
    source.splice(source.indexOf(updated),1);state.den.push(updated)
   }
   records[0]=updated
  }
  if(drafts.length)state.denSheets=drafts;else delete state.denSheets;
  const result=records.filter(e=>!e.pending).at(-1);
  if(result)state.anTp=result.tp;
  return true
 }
 const el=(tag,cls,...kids)=>h(tag,{class:'dx-'+cls},kids);
 const box=(cls,...kids)=>el('div',cls,...kids);
 const text=(str,tag='span')=>h(tag,{text:str});
 const btn=(cls,onclick,...kids)=>h('button',{class:'dx-'+cls,type:'button',onclick},kids);
 const icon=type=>{
  const paths={
   paper:'M5 3h14q1 0 1 1v16q0 1-1 1H5q-1 0-1-1V4q0-1 1-1ZM8 8h.1m4 0h.1m4 0h.1M8 12h.1m4 0h.1m4 0h.1M8 16h.1m4 0h.1m4 0h.1',
   layers:'m12 2 10 6-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
   down:'m6 9 6 6 6-6',
   paste:'M9 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-3M9 3h6v4H9zM8 12h8m-8 4h5',
   pencil:'m15 5 4 4M4 16 17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z',
   key:'M14 14a6 6 0 1 0-4-4L3 17v4h4v-3h3v-3l1.7-1.7M17 7h.1',
   chart:'M3 21V3M3 21h18M8 16v-5m5 5V5m5 11V8',
   card:'M3 5q0-2 2-2h14q2 0 2 2v14q0 2-2 2H5q-2 0-2-2zM3 16l5-5 5 5 3-3 5 5M16 7a1.5 1.5 0 1 1-3 0 1.5 1.5 0 0 1 3 0',
   close:'M6 6l12 12M18 6 6 18',left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',
   save:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',share:'M12 15V2m-5 5 5-5 5 5M7 10H4v11h16V10h-3'
  };
  const node=h('i',{class:'dx-icon','aria-hidden':'true'});
  node.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="'+(type==='paper'?2.2:1.85)+'" stroke-linejoin="round" stroke-linecap="round"><path d="'+paths[type]+'"/></svg>';
  return node
 };
 const fmtDate=d=>new Date(d+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'});
 function toggle(button,on){button.setAttribute('aria-pressed',String(on));return button}
 function select(title,items,value,callback){
  const field=h('select',{'aria-label':title},items.map(([v,n])=>h('option',{value:v,text:n})));
  field.value=value;field.onchange=()=>callback(field.value);return field
 }
 function panel(title,content,style=''){
  const focused=document.activeElement;
  let shell;
  openSheet(close=>{
   const x=btn('x',()=>close(),icon('close'));x.setAttribute('aria-label','Kapat');
   const head=box('header sh',text(title,'h2'),x),body=box('content'),foot=box('actions');
   shell=head;content({body,foot,close});
   return [head,body,foot]
  },'dx-panel '+style);
  const modal=shell.parentElement;
  modal.setAttribute('aria-label',title);modal.tabIndex=-1;modal.focus({preventScroll:true});
  const watcher=new MutationObserver(()=>{if(modal.inert){watcher.disconnect();if(focused?.isConnected)focused.focus({preventScroll:true})}});
  watcher.observe(modal,{attributes:true,attributeFilter:['inert']});
  modal.onkeydown=event=>{
   if(event.key!=='Tab')return;
   const fields=[...modal.querySelectorAll('input,button,select')].filter(x=>!x.disabled&&x.getClientRects().length);
   if(event.target===modal||event.target===(event.shiftKey?fields.at(0):fields.at(-1))){
    event.preventDefault();(event.shiftKey?fields.at(-1):fields[0])?.focus()
   }
  }
 }
 function methods(isPaper,change){
  const manual=btn('method',()=>change(false),'Doğru / Yanlış');
  const sheet=btn('method',()=>change(true),icon('paper'),'Optik form');
  const bar=box('methods',toggle(manual,!isPaper),toggle(sheet,isPaper));
  bar.setAttribute('role','group');bar.setAttribute('aria-label','Giriş yöntemi');return bar
 }
 function makeEditor(initial,stored,changed){
  let p=initial,n=p.reduce((s,x)=>s+x[1],0),mode='a',part=0,start=0;
  const columns={a:stored?.a||'',k:stored?.k||''};
  const frame=box('paper'),head=box('phead'),grid=box('grid'),foot=box('pager'),status=box('status'),track=box('progress');
  const buffer=new Map(),cursor=new Map(),page=()=>mode+part;
  const offset=()=>p.slice(0,part).reduce((s,x)=>s+x[1],0);
  const paper=()=>({p,a:pad(columns.a,n),k:pad(columns.k,n)});
  const get=()=>pad(columns[mode],Math.max(n,columns[mode].length));
  const replace=(i,value)=>{const s=get();columns[mode]=s.slice(0,i)+value+s.slice(i+value.length)};
  const section=()=>get().slice(offset(),offset()+p[part][1]);
  const totals={a:text('','b'),k:text('','b')};
  const tabs=box('modes',...['a','k'].map(key=>btn('mode',()=>{
   if(key!==mode){mode=key;draw()}
  },icon(key==='a'?'pencil':'key'),key==='a'?'Cevaplarım':'Cevap anahtarı',totals[key])));
  tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Optik sütunu');
  const input=h('textarea',{rows:2,autocomplete:'off',autocapitalize:'characters',spellcheck:'false',placeholder:'Örn. ABC-D EAB.C'});
  const first=h('input',{type:'number',min:1,step:1,inputmode:'numeric','aria-label':'Başlangıç sorusu'});
  const counter=box('counter');counter.setAttribute('role','status');
  const message=box('msg');message.setAttribute('role','alert');
  const range=box('range'),submit=btn('apply',apply,'Uygula');
  const paste=box('paste',box('batch-head',h('label',{},['Başlangıç',first]),counter),
   input,text('Cevaplar için A–E, boşlar için . veya - kullan.','small'),
   message,box('batch-foot',range,submit));
  const bulk=btn('bulk',()=>expand(paste.hidden),icon('paste'),'Toplu ekle',icon('down'));
  function expand(open){
   paste.hidden=!open;bulk.setAttribute('aria-expanded',String(open));
   if(open){
    input.focus({preventScroll:true});
    paste.scrollIntoView({block:'nearest'})
   }
  }
  function suggest(){
   const value=section(),next=cursor.get(page());
   // Parça parça girişte, özellikle sonda bırakılan boşları koru.
   if(value[next]==='.')return next+1;
   return Math.max(0,value.indexOf('.'))+1
  }
  function preview(){
   const from=Number(first.value),plan=batch(p,part,from,input.value);
   counter.replaceChildren(text(plan.answers+' cevap','b'),' ',text(plan.blanks+' boş'));
   message.textContent=plan.error||'';
   first.setAttribute('aria-invalid',String(!first.value||!first.validity.valid));
   input.setAttribute('aria-invalid',String(!!plan.error&&first.value!==''&&first.validity.valid));
   submit.disabled=!plan.value;
   const pos=offset()+from-1;
   const existing=plan.value?count(get().slice(pos,pos+plan.value.length)):0;
   range.textContent=plan.range||'';
   if(existing)range.append(text(existing+' işaretin üzerine yazılacak.','small'));
   submit.textContent=existing?'Güncelle':'Uygula';
   bulk.classList.toggle('dx-waiting',buffer.has(page()));
   return plan
  }
  first.oninput=input.oninput=()=>{
   if(input.value.trim())buffer.set(page(),{raw:input.value,first:first.value});
   else buffer.delete(page());
   preview()
  };
  function reveal(){
   const key=buffer.keys().next().value;
   if(key){mode=key[0];part=+key.slice(1);start=0;draw();expand(true)}
   return input
  }
  function apply(){
   const plan=preview();
   if(!plan.value)return;
   replace(offset()+Number(first.value)-1,plan.value);
   buffer.delete(page());cursor.delete(page());
   part=plan.endPart;start=Math.floor((plan.last-1)/10)*10;
   cursor.set(page(),plan.last);
   expand(false);draw();changed();bulk.focus({preventScroll:true})
  }
  function choose(index,c){
   replace(index,get()[index]===c?'.':c);
   paint();changed()
  }
  function jump(index){
   let j=0;
   while(index>=p[j][1]){index-=p[j][1];j++}
   part=j;start=Math.floor(index/10)*10;draw();
   const target=grid.children[index-start].querySelector('button');
   target.focus({preventScroll:true});target.scrollIntoView({block:'center'})
  }
  function paint(){
   const {a,k}=paper(),value=section();
   totals.a.textContent=count(a);totals.k.textContent=count(k);
   const filled=count(value),empty=value.indexOf('.');
   const firstBlank=empty<0?(mode==='k'?k:a).indexOf('.'):offset()+empty;
   status.replaceChildren(text(filled+' / '+value.length,'b'));
   if(firstBlank!==-1)status.append(btn('jump',()=>jump(firstBlank),'İlk boş',icon('right')));
   track.setAttribute('aria-valuenow',filled);
   if(value.length>80)track.firstChild.style.width=(100*filled/value.length)+'%';
   else for(const [i,tick] of Array.from(track.children).entries())tick.classList.toggle('dx-filled',value[i]!=='.');
   if(!buffer.has(page())&&document.activeElement!==first)first.value=suggest();
   preview();
   for(const line of grid.children){
    const idx=Number(line.dataset.question),mark=columns[mode][idx];
    line.dataset.result=mode==='a'&&a[idx]!=='.'&&k[idx]!=='.'?(a[idx]===k[idx]?'right':'wrong'):'';
    for(const b of line.querySelectorAll('button')){
     toggle(b,b.textContent===mark);
     b.classList.toggle('dx-correct',line.dataset.result==='wrong'&&b.textContent===k[idx])
    }
    const hint=line.lastElementChild;
    hint.textContent=line.dataset.result==='wrong'?'×':line.dataset.result==='right'?'✓':'';
    hint.title=line.dataset.result==='wrong'?'Doğru cevap '+k[idx]:line.dataset.result==='right'?'Doğru':'';
    hint.setAttribute('aria-label',hint.title)
   }
  }
  function draw(){
   const [,size,name]=p[part],draft=buffer.get(page());
   frame.dataset.mode=mode;
   input.value=draft?.raw||'';first.max=size;first.value=draft?.first??suggest();
   input.setAttribute('aria-label',name+(mode==='k'?' toplu cevap anahtarı':' toplu cevaplar'));
   toggle(tabs.firstChild,mode==='a');toggle(tabs.lastChild,mode==='k');
   const heading=box('subject',text(name,'b'));
   if(p.length>1){
    const picker=select('Optik bölümü',p.map((x,i)=>[i,x[2]+' · '+x[1]]),part,v=>{
     part=+v;start=0;draw();head.querySelector('select').focus({preventScroll:true})
    });
    heading.append(icon('down'),picker)
   }
   head.replaceChildren(heading,status);
   track.setAttribute('aria-valuemax',size);
   track.replaceChildren(...(size>80?[el('i','continuous')]:Array.from({length:size},()=>h('i'))));
   const end=Math.min(start+10,size);
   grid.replaceChildren();
   for(let j=start;j<end;j++){
    const index=offset()+j;
    const row=box('q',text(String(j+1).padStart(2,'0'),'b'));
    row.dataset.question=index;
    for(const c of letters){
     const b=btn('bubble',()=>choose(index,c),c);
     b.setAttribute('aria-label',name+' '+(j+1)+'. soru '+c);
     b.onkeydown=event=>{
      const key=event.key.toUpperCase();
      if(!/^[A-E]$/.test(key)||event.altKey||event.metaKey||event.ctrlKey)return;
      event.preventDefault();
      replace(index,key);paint();changed();
      row.nextElementSibling?.querySelector('button')?.focus()
     };
     row.append(b)
    }
    row.append(text('','small'));grid.append(row)
   }
   const move=dir=>{
    if(dir===1&&end===size){part++;start=0}
    else if(dir===-1&&!start){part--;start=Math.floor((p[part][1]-1)/10)*10}
    else start+=dir*10;
    draw();head.scrollIntoView({block:'nearest'})
   };
   const back=btn('page',()=>move(-1),icon('left'),'Önceki'),next=btn('page',()=>move(1),'Sonraki',icon('right'));
   back.disabled=!part&&!start;next.disabled=part===p.length-1&&end===size;
   const pages=Array.from({length:Math.ceil(size/10)},(_,i)=>[10*i,(10*i+1)+'–'+Math.min(size,10*i+10)+' / '+size]);
   const position=box('position',text(pages[start/10][1]));
   if(pages.length>1)position.append(icon('down'),select('Soru aralığı',pages,start,v=>{
    start=+v;draw();grid.scrollIntoView({block:'nearest'})
   }));
   foot.replaceChildren(back,position,next);
   paint()
  }
  track.setAttribute('role','progressbar');track.setAttribute('aria-label','Bu bölümde işaretlenen sorular');
  expand(false);frame.append(head,track,box('bar',tabs,bulk),paste,grid,foot);draw();
  frame.tabIndex=-1;
  return {frame,reveal,read(size){
   if(size&&p.length===1&&size!==n){
    n=size;p=[[p[0][0],n,p[0][2]]];start=Math.min(start,Math.floor((n-1)/10)*10);draw()
   }
   const data=paper(),result=grade(data);
   const clipped=count(columns.a.slice(n))+count(columns.k.slice(n))>0;
   return {...result,paper:data,clipped,unapplied:buffer.size>0}
  }}
 }
 function summaryMeter(info){
  const {wrong,assigned,bins}=info;
  const meter=box('meter');
  const desc=box('legend');
  const sorted=bins.map((v,i)=>[v,i]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]);
  for(const [num,i] of sorted){
   meter.append(h('i',{style:'background:'+inks[i]+';width:'+100*num/wrong+'%'}));
   desc.append(box('tag',h('i',{style:'background:'+inks[i]}),reasons[i],text(num,'b')))
  }
  return box('metric',text(assigned+' / '+wrong+' yanlışın nedeni işaretlendi','b'),meter,desc)
 }
 function analysis(e){
  const rows=mistakes(e),why={...e.why};
  if(!rows.length)return toast('Bu denemede yanlış yok.');
  const owner=S.u;
  panel('Yanlış analizi',({body,foot,close})=>{
   const meter=box('overview'),list=box('list'),pager=box('pager');
   const refresh=()=>meter.replaceChildren(summaryMeter(distribution([{...e,why}])));
   const selectList=[['','Neden seç'],...reasons.map((label,i)=>[String(i),label])];
   let start=0;
   const draw=()=>{
    list.replaceChildren();
    for(const x of rows.slice(start,start+10)){
     const caption=x.answer?x.no+'. soru · '+x.answer+' → '+x.correct:x.no+'. yanlış';
     const pick=select(x.name+' '+caption,selectList,why[x.id]??'',v=>{
      if(v==='')delete why[x.id];else why[x.id]=Number(v);
      refresh()
     });
     list.append(box('cause',box('who',text(x.name,'b'),text(caption,'small')),pick))
    }
    if(rows.length>10){
     const prev=btn('page',()=>{start-=10;draw()},icon('left'),'Önceki'),next=btn('page',()=>{start+=10;draw()},'Sonraki',icon('right'));
     prev.disabled=start===0;next.disabled=start+10>=rows.length;
     pager.replaceChildren(prev,text((start+1)+'–'+Math.min(start+10,rows.length)+' / '+rows.length),next)
    }
    body.scrollTop=0
   };
   refresh();draw();
   body.append(text(e.ad||e.tp,'h3'),meter,list,pager);
   foot.append(btn('secondary',()=>close(),'İptal'),btn('primary',()=>{
    if(!S||owner!==S.u)return;
    const ix=e.i?S.den.findIndex(x=>x.i===e.i):S.den.indexOf(e);
    if(ix<0||JSON.stringify(S.den[ix])!==JSON.stringify(e))return toast('Kayıt değişmiş. Geçmişi yeniden aç.');
    const updated={...e};
    if(Object.keys(why).length)updated.why=why;else delete updated.why;
    S.den[ix]=updated;save();close();render();toast('Yanlış analizi kaydedildi')
   },'Kaydet'))
  })
 }
 function overview(list){
  const rows=list.filter(e=>Object.values(e.r).some(x=>x.y>0)).reverse();
  panel('Yanlış analizi',({body,close})=>{
   if(!rows.length){body.append(text('Seçili türde analiz edilecek yanlış yok.','p'));return}
   body.append(text(rows[0].tp+' · '+rows.length+' deneme','h3'),summaryMeter(distribution(rows)));
   for(const e of rows){
    const info=distribution([e]);
    body.append(btn('entry',()=>{close();analysis(e)},box('who',text(e.ad||e.tp,'b'),text(fmtDate(e.d),'small')),
     text(info.assigned+' / '+info.wrong),icon('right')))
   }
  })
 }
 function library(onUpdated){
  const owner=S.u;
  panel('Optiklerim',({body,foot,close})=>{
   const all=[...(S.denSheets||[])].reverse(),empty='Cevap anahtarı olmadan kaydettiğin formlar burada görünür.';
   const caption=text(all.length?'Anahtarı tamamladığında netlerin deneme geçmişine eklenir.':empty,'p');
   body.append(caption);
   for(const e of all){
    const {answered,keyed,q}=grade(e.paper);
    const line=box('saved',btn('entry',()=>{close();openDen(e.tp,e,onUpdated)},box('who',text(e.ad||e.tp,'b'),text(fmtDate(e.d)+' · '+answered+'/'+q+' cevap · '+keyed+'/'+q+' anahtar','small')),icon('right')));
    const del=btn('remove',()=>{
     const confirm=box('confirm',text('Bu optik silinsin mi?'),btn('secondary',()=>confirm.remove(),'Vazgeç'),btn('remove',()=>{
      if(!S||S.u!==owner||!S.denSheets?.includes(e))return toast('Liste değişmiş. Optiklerini yeniden aç.');
      S.denSheets=S.denSheets.filter(x=>x!==e);save();render();line.remove();if(!S.denSheets.length)caption.textContent=empty;toast('Optik silindi')
     },'Sil'));
     if(!line.querySelector('.dx-confirm'))line.append(confirm)
    },'Sil');
    del.setAttribute('aria-label',e.ad+' optiğini sil');line.append(del);body.append(line)
   }
   foot.append(btn('primary',()=>{close();openDen(null,null,onUpdated,true)},'Yeni optik form'))
  })
 }
 function strip(list,active,onUpdated){
  const saved=(S.denSheets||[]).length,info=distribution(list);
  const item=(ic,label,sub,click)=>btn('tool',click,icon(ic),box('who',text(label,'b'),text(sub,'small')));
  const bar=box('strip',item('paper','Optik form','Anahtar isteğe bağlı',()=>openDen(active,null,onUpdated,true)),
   item('layers','Optiklerim',saved?saved+' kayıtlı form':'Kaydedilenler',()=>library(onUpdated)),
   item('chart','Yanlış analizi',info.wrong?info.assigned+' / '+info.wrong+' işaretli':'Hata nedenleri',()=>overview(list)));
  if(list.length)bar.append(item('card','Deneme özeti','Son deneme',()=>shareCard(list.at(-1))));
  return bar
 }
 function detail(e,close){
  const info=distribution([e]),tools=box('tools');
  if(info.wrong)tools.append(btn('secondary',()=>{close();analysis(e)},icon('chart'),'Yanlış analizi · '+info.assigned+'/'+info.wrong));
  if(e.paper)tools.append(btn('secondary',()=>{close();openDen(e.tp,e)},icon('paper'),'Optik form'));
  tools.append(btn('secondary',()=>{close();shareCard(e)},icon('card'),'Deneme özeti'));
  return box('detail',tools,...(info.assigned?[summaryMeter(info)]:[]))
 }
 function shareCard(e){
  panel('Deneme özeti',({body,foot})=>{
   const canvas=h('canvas',{'aria-label':e.tp+' · '+fn(nets(e))+' net',role:'img'});
   let theme=0,tall=false;
   const themeButtons=denCard.themes.map((t,i)=>{
    const choice=btn('theme',()=>{theme=i;draw()},t.name);
    choice.style.setProperty('--theme',t.accent);return choice
   });
   const ratio=select('Kart boyutu',[['post','Gönderi · 4:5'],['story','Hikâye · 9:16']],'post',v=>{tall=v==='story';draw()});
   const check=h('input',{type:'checkbox'});
   const option=h('label',{class:'dx-check'},[check,'Deneme adını göster']);
   check.onchange=()=>draw();
   function draw(){
    themeButtons.forEach((b,i)=>toggle(b,i===theme));
    denCard.paint(canvas,e,theme,tall,check.checked)
   }
   const error=box('msg');error.setAttribute('role','alert');
   const name='Studora-'+e.d+'.png';
   function download(blob){
    const a=h('a',{href:URL.createObjectURL(blob),download:name});
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
   }
   async function output(share){
    error.textContent='';
    try{
     const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
     if(!blob)throw Error();
     if(share){
      const file=new File([blob],name,{type:'image/png'});
      if(navigator.canShare?.({files:[file]})){await navigator.share({title:'Deneme özetim',files:[file]});return}
     }
     download(blob)
    }catch(err){if(err.name!=='AbortError')error.textContent='Görsel kaydedilemedi. PNG indirmeyi tekrar dene.'}
   }
   body.append(box('poster',canvas),box('styles',...themeButtons),box('settings',ratio,option),error);
   foot.append(btn('primary',()=>output(false),icon('save'),'PNG indir'));
   if(navigator.share&&navigator.canShare)foot.append(btn('secondary',()=>output(true),icon('share'),'Paylaş'));
   draw();
   if(document.fonts)Promise.all([document.fonts.load('800 56px "Bricolage Grotesque Variable"','İıÇçğÜŞö'),document.fonts.load('600 30px "Instrument Sans Variable"','Türkçe')]).then(draw,()=>{})
  },'dx-share')
 }
 return {parts,grade,parse,batch,mistakes,keepReasons,distribution,savePaper,methods,makeEditor,strip,detail,analysis,shareCard,library}
})();
