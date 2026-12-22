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
  return value.length===n&&/^[A-E.]+$/.test(value)?value:null
 };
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
  const frame=box('paper'),head=box('phead'),grid=box('grid'),foot=box('pager'),status=box('status');
  const input=h('input',{type:'text',maxlength:'4500',autocomplete:'off',autocapitalize:'characters',spellcheck:'false'});
  const message=box('msg');message.setAttribute('role','alert');
  const paste=h('details',{class:'dx-paste'},[text('Toplu giriş','summary'),box('inline',input,btn('secondary',apply,'Uygula')),message]);
  const buffer=new Map(),page=()=>mode+part;
  input.oninput=()=>{if(input.value.trim())buffer.set(page(),input.value);else buffer.delete(page());message.textContent=''};
  function reveal(){
   const key=buffer.keys().next().value;
   if(key){mode=key[0];part=+key.slice(1);start=0;draw();paste.open=true}
   return input
  }
  const offset=()=>p.slice(0,part).reduce((s,x)=>s+x[1],0);
  const paper=()=>({p,a:pad(columns.a,n),k:pad(columns.k,n)});
  const get=()=>pad(columns[mode],Math.max(n,columns[mode].length));
  const replace=(i,value)=>{const s=get();columns[mode]=s.slice(0,i)+value+s.slice(i+value.length)};
  function apply(){
   const size=p[part][1],value=parse(input.value,size);
   if(!value){message.textContent='Bu bölüme '+size+' cevap gir. A–E kullan, boşlar için nokta koy.';return}
   replace(offset(),value);buffer.delete(page());input.value='';paste.open=false;draw();changed()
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
   const {a,k}=paper(),answered=count(a),keys=count(k);
   status.textContent=answered+' / '+n+' işaretli · '+(keys?keys+' / '+n+' anahtar':'Cevap anahtarı isteğe bağlı');
   const first=(mode==='k'?k:a).indexOf('.');
   if(first!==-1)status.append(btn('jump',()=>jump(first),mode==='k'?'İlk eksik anahtar':'İlk boş soru',icon('right')));
   for(const line of grid.children){
    const idx=Number(line.dataset.question),value=columns[mode][idx];
    for(const b of line.querySelectorAll('button'))toggle(b,b.textContent===value);
    line.dataset.result=mode==='a'&&a[idx]!=='.'&&k[idx]!=='.'?(a[idx]===k[idx]?'right':'wrong'):'';
    const hint=line.lastElementChild;
    hint.textContent=line.dataset.result==='wrong'?k[idx]:line.dataset.result==='right'?'✓':'';
    hint.title=line.dataset.result==='wrong'?'Doğru cevap '+k[idx]:line.dataset.result==='right'?'Doğru':'';
    hint.setAttribute('aria-label',hint.title)
   }
  }
  function draw(){
   const [,size,name]=p[part];
   message.textContent='';input.value=buffer.get(page())||'';
   const tabs=box('methods',...['a','k'].map(key=>toggle(btn('method',()=>{
    if(key!==mode){mode=key;draw()}
   },key==='a'?'Cevaplarım':'Cevap anahtarı'),key===mode)));
   const heading=p.length>1?select('Optik bölümü',p.map((x,i)=>[i,x[2]+' · '+x[1]]),part,v=>{part=+v;start=0;draw()}):text(name+' · '+size+' soru','b');
   head.replaceChildren(heading,tabs);
   const help=size+' cevap · Boş için nokta';
   input.placeholder=help;input.setAttribute('aria-label',name+' '+(mode==='k'?'anahtar':'cevaplar')+' · '+help);
   const end=Math.min(start+10,size);
   grid.replaceChildren();
   for(let j=start;j<end;j++){
    const index=offset()+j;
    const row=box('q',text(String(j+1),'b'));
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
   foot.replaceChildren(back,text((start+1)+'–'+end+' / '+size),next);
   paint()
  }
  frame.append(head,status,paste,grid,foot);draw();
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
 return {parts,grade,parse,mistakes,keepReasons,distribution,savePaper,methods,makeEditor,strip,detail,analysis,shareCard,library}
})();
