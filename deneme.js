/* Deneme girişi ve analizlerde ortak kullanılan testler. Toplu girilen sonuçlar
   tek bir derse yazılmaz. Alt dersler ile grup toplamı birbirini dışlar. */
const denGroups={
 TYT:[['Türkçe',40,'tr'],['Matematik',40,'mat geo'],['Sosyal Bilimler',20,'tar cog fel din'],['Fen Bilimleri',20,'fiz kim biy']],
 AYT:[['Matematik',40,'amt age'],['Fen Bilimleri',40,'afz akm aby'],['Edebiyat ve Sosyal-1',40,'aed at1 ac1'],['Sosyal Bilimler-2',40,'at2 ac2 afe amn aps aso adi']],
 YDT:[['Yabancı Dil',80,'ydt']],
 KPSS:[['Genel Yetenek',60,'kptr kpmat'],['Genel Kültür',60,'kptar kpcog kphuk kpgun']]
};
const denSize={TYT:120,AYT:80,YDT:80,KPSS:120};
const denGroupId=keys=>'test:'+keys.split(' ')[0];
const denSubjectName=id=>Object.values(denGroups).flat().find(([, ,keys])=>denGroupId(keys)===id)?.[0]||
 (id==='custom'?'Özel deneme':lgName(id));
const denLimits={tr:40,mat:40,geo:40,tar:5,cog:5,fel:5,din:5,fiz:7,kim:7,biy:6,amt:40,age:40,
  aed:24,at1:10,ac1:6,at2:11,ac2:11,afe:12,amn:12,aps:12,aso:12,adi:6,afz:14,akm:13,aby:13,ydt:80,
  kptr:30,kpmat:30,kptar:27,kpcog:18,kphuk:9,kpgun:6};
const denPair='TYT + AYT';
const denSessions=selection=>selection===denPair?['TYT','AYT']:[selection];
const denDraft=(drafts,key,make)=>{
 if(!drafts.has(key))drafts.set(key,make());
 return drafts.get(key)
};
function denSections(base,track,subjects){
 return denGroups[base].map(([name,max,keys],i)=>({name,max,keys,i}))
  .filter(({keys})=>base!=='AYT'||subjects.some(s=>keys.split(' ').includes(s.id)&&s.k?.includes(track)))
}
function denCounts({d,y},max){
 const valid=Number.isInteger(d)&&Number.isInteger(y)&&d>=0&&y>=0&&d+y<=max;
 return {valid,net:d-y/4,blank:max-d-y}
}
function denGroupError(base,r){
 const groups=base==='AYT'?[...denGroups.AYT,['Felsefe grubu',12,'afe amn aps aso']]:denGroups[base];
 for(const [name,max,keys] of groups){
  const ids=keys.split(' ').filter(id=>r[id]);
  if(ids.reduce((n,id)=>n+r[id].d+r[id].y,0)>max)return {id:ids[0],message:name+' toplamı '+max+' soruyu geçemez.'}
 }
}
function denRecords(stats,{kind,track,name,date,now}){
 const full=kind==='full',paired=stats.length===2;
 if(!stats.length||stats.some(s=>s.invalid.length||(!s.pending&&s.d+s.y===0)||!denCounts(s,s.q).valid))return [];
 return stats.map(({q,r,base,label,topic,paper,pending},i)=>{
  const tp=full?base:kind==='custom'?'Özel · '+label:[base,label,topic].filter(Boolean).join(' · ');
  return {i:'d'+now.toString(36)+'-'+i,d:date,t:now+i,tp,r,q,
   ad:name?(paired?name+' · '+base:name):tp+' denemesi',
   ...(full?base==='AYT'?{track}:{}:{kind,base,label,...(topic?{topic}:{})}),
   ...(paper?{paper}:{}),...(pending?{pending:true}:{}),
   ...(paired?{pair:now.toString(36)}:{})}
 })
}
// Eski genel denemelerde alan bilgisi yok. Kayıttaki derslere uygun alanı aç.
function denEditSetup(entry,subjects,preference){
 const ids=entry.paper?entry.paper.p.map(x=>x[0]):Object.keys(entry.r);
 const source=entry.base??entry.tp;
 const base=Object.hasOwn(denSize,source)?source:subjects.find(s=>ids.includes(s.id)&&Object.hasOwn(denSize,s.g))?.g;
 const tracks=[entry.track,preference,'e','y','s'].filter(t=>['e','y','s'].includes(t));
 const track=base==='AYT'&&!entry.kind?tracks.find(t=>{
  const keys=denSections(base,t,subjects).flatMap(g=>[...g.keys.split(' '),denGroupId(g.keys)]);
  return ids.every(id=>keys.includes(id))
 }):tracks[0];
 return {base,track:track||tracks[0]}
}
// İlk açılışta yalnızca seçilen kaydı forma aktar. Sekme değişiminde taslağı koru.
function denPrefill(rows,values){
 for(const row of rows){
  const value=values[row.id];
  if(value){row.d.value=value.d??0;row.y.value=value.y??0}
  if(row.children.some(child=>values[child.id])){
   denPrefill(row.children,values);
   row.detail.hidden=false;
   row.toggle.setAttribute('aria-expanded','true')
  }
 }
}
// Aynı anda başka cihazda değişen ya da silinen kaydın üzerine yazma.
function denReplace(entries,original,changes){
 if(changes.length!==1)return null;
 const index=original.i?entries.findIndex(e=>e.i===original.i):entries.indexOf(original);
 if(index<0||JSON.stringify(entries[index])!==JSON.stringify(original))return null;
 const next=changes[0];
 if(original.pair&&original.tp!==next.tp)return null;
 const updated={...entries[index]};
 // Kimlik, oluşturulma sırası, eş oturum bağlantısı ve diğer ek bilgiler korunur.
 for(const key of ['ad','d','tp','q','r','kind','track','base','label','topic','paper','pending']){
  if(key in next)updated[key]=next[key];else delete updated[key]
 }
 if(original.why){
  const kept=denTools.keepReasons(original,updated);
  if(Object.keys(kept).length)updated.why=kept;else delete updated.why
 }
 entries[index]=updated;
 return updated
}
function denPicker(types,active,onchange){
 const pick=h('select',{'aria-label':'Deneme türü'},types.map(t=>h('option',{value:t,text:t})));
 pick.value=active;
 pick.onchange=()=>onchange(pick.value);
 return h('label',{class:'de-picker'},pick)
}

function openDen(initial,editing=null,onUpdated,optical=false){
 if(!S||document.querySelector('.de-sheet:not([inert])'))return;
 const owner=S.u,origin=document.activeElement;
 const setup=editing&&denEditSetup(editing,SUBJ,S.track);
 const paired=!!editing?.pair;
 const kpss=setup?.base?setup.base==='KPSS':S.exam==='kpss';
 let types=denTypes();
 if(paired)types=[setup.base];
 else if(kpss)types=['KPSS'];
 else if(setup?.base&&!types.includes(setup.base))types=['TYT','AYT','YDT'];
 optical=!!(optical||editing?.paper);
 const heading=editing?.pending?'Optik form':editing?'Denemeyi düzenle':'Deneme ekle';
 const kinds=[
  ['full','Genel','file'],['branch','Branş','layers'],['para','Paragraf','lines'],['problem','Problemler','root'],
  ['grammar','Dil bilgisi','pen'],['geo','Geometri','triangle'],['topic','Konu','book'],['custom','Özel','sliders']
 ];
 const special={para:['tr','kptr'],problem:['mat','kpmat'],grammar:['tr','kptr'],geo:['geo','kpmat']};
 const symbols={
  file:'M8 3h8v4H8zM8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M8 12h8M8 16h5',
  layers:'m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5',
  lines:'M4 5h16M4 10h12M4 15h16M4 20h9',
  root:'m2 12 3-1 4 9 5-16h8M15 12l6 6m0-6-6 6',
  pen:'m4 15 12-12a2 2 0 0 1 3 0l2 2a2 2 0 0 1 0 3L9 20l-6 1zM14 5l5 5M14 21h7',
  triangle:'M3 20h18L3 3zM3 15h5v5',
  book:'M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5Q16 3 12 6v15',
  sliders:'M3 6h5m4 0h9M3 18h9m4 0h5M8 3v6m8 6v6M3 12h11m4 0h3M14 10v4',
  globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M2 12h20M12 2q-8 10 0 20 8-10 0-20',
  flask:'M9 3h6m-5 0v7l-6 9q-1 2 2 2h12q3 0 2-2l-6-9V3M7 15h10',
  check:'m5 12 4.5 4.5L19 7',down:'m6 9 6 6 6-6',close:'m6 6 12 12M18 6 6 18',
  date:'M5 5h14q2 0 2 2v12q0 2-2 2H5q-2 0-2-2V7q0-2 2-2ZM7 3v4m10-4v4M3 10h18M8 15h2m4 0h2'
 };
 const glyph=key=>{
  const el=h('i',{class:'de-icon','aria-hidden':'true'});
  el.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+symbols[key]+'"/></svg>';
  return el
 };
 const box=(cls,...kids)=>h('div',{class:'de-'+cls},kids);
 const txt=(str,tag='span')=>h(tag,{text:str});
 const button=(cls,click,...kids)=>h('button',{type:'button',class:'de-'+cls,onclick:click},kids);
 const field=(label,control)=>h('label',{class:'de-field'},[txt(label),control]);
 const num=(label,max)=>h('input',{type:'number',inputmode:'numeric',min:0,max,step:1,placeholder:'0',
  autocomplete:'off','aria-label':label,onfocus:e=>e.target.select(),oninput:update});
 const pick=(label,options,selected,change)=>{
  const select=h('select',{'aria-label':label},options.map(([v,n])=>h('option',{value:v,text:n})));
  select.value=selected;
  select.onchange=()=>change(select.value);
  return h('span',{class:'de-select'},[select,glyph('down')])
 };
 const previous=editing||(typeof initial==='string'?S.den.slice().reverse().find(e=>e.tp===initial):null);
 const start=setup?.base||(types.includes(initial)?initial:types.includes(previous?.base)?previous.base:types[0]);
 let kind=kinds.some(([k])=>k===previous?.kind)?previous.kind:'full';
 const startBoth=!editing&&initial===denPair&&denSessions(denPair).every(tp=>types.includes(tp));
 let session=startBoth?denPair:start,track=setup?.track||(['s','e','y'].includes(previous?.track)?previous.track:['s','e','y'].includes(S.track)?S.track:'e');
 const drafts=new Map(),bases=new Map(),subjects=new Map(),topics=new Map();
 if(previous?.kind){
  const key=kind+'/'+start,subject=previous.paper?.p[0][0]||Object.keys(previous.r)[0];
  bases.set(kind,start);subjects.set(key,subject);topics.set(key+'/'+subject,previous.topic)
 }
 const date=h('input',{type:'date','aria-label':'Deneme tarihi',value:editing?.d||today(),max:today(),required:''});
 const dayText=txt('');
 date.onchange=()=>{
  dayText.textContent=date.value?new Date(date.value+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short',year:'numeric'}):'Tarih seç';
  update()
 };
 const title=h('input',{type:'text',maxlength:Math.max(40,editing?.ad?.length||0),value:editing?.ad||'',placeholder:'Örn. Türkiye geneli 3','aria-label':'Deneme adı',autocomplete:'off'});
 const error=box('error'),body=box('body'),top=box('options'),tables=box('tables'),summary=box('summary');
 const saveBtn=button('save',commit,glyph('check'),txt('Kaydet'));
 const helper=box('help'),nav=box('kinds'),right=box('right',top,box('name',field('Deneme adı',title)),tables);
 let visible=[],sheet,closeSheet,saving=false;
 const editors=new Map();
 let inputMode;
 if(!editing){
  inputMode=denTools.methods(optical,mode=>{
   if(optical===mode)return;
   optical=mode;
   [...inputMode.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(i===Number(mode))));
   draw(false)
  });
  tables.before(inputMode)
 }
 error.setAttribute('role','alert');
 summary.setAttribute('aria-live','polite');
 nav.setAttribute('role','group');nav.setAttribute('aria-label','Deneme türü');
 const menu=kinds.map(([key,label,ic])=>{
  const b=button('kind',()=>{kind=key;draw()},glyph(ic),txt(label),glyph('check'));
  nav.append(b);return b
 });
 const caption=()=>kinds.find(([k])=>k===kind)[1];
 const baseOptions=()=>kind==='custom'?[]:kind==='geo'?types.filter(t=>t!=='YDT'):
  special[kind]?[kpss?'KPSS':'TYT']:types;
 const activeBase=()=>{const options=baseOptions(),preferred=bases.get(kind)||session;return options.includes(preferred)?preferred:options[0]||''};
 const pair=denPair;
 const fullKey=tp=>'full/'+tp;
 function scoreRow(base,id,name,max,ic,children=[]){
  const prefix=(base?base+' ':'')+(ic?'':'Alt ders ')+name;
  const d=num(prefix+' doğru',max),y=num(prefix+' yanlış',max);
  const net=txt('—','b'),blank=txt(max),info=txt(max+' soru','small');
  const cap=box('subject',...(ic?[box('badge',glyph(ic))]:[]),box('label',txt(name),info));
  const line=box('row',cap,d,y,blank,net),part=box('part',line);
  const row={id,name,max,d,y,net,blank,info,line,part,children};
  if(children.length){
   const detail=box('children',txt('Dersleri ayrı girersen üstteki toplam otomatik hesaplanır.','small'),...children.map(x=>x.part));detail.hidden=true;
   const toggle=button('expand',()=>{
    detail.hidden=!detail.hidden;toggle.setAttribute('aria-expanded',String(!detail.hidden));
    update()
   },...cap.childNodes);
   toggle.append(glyph('down'));toggle.setAttribute('aria-label',name+' ders ayrıntıları');
   toggle.setAttribute('aria-expanded','false');cap.replaceWith(toggle);part.append(detail);
   row.toggle=toggle;row.detail=detail
  }
  return row
 }
 function individual(base,id,icon){
  return scoreRow(base,id,lgName(id),denLimits[id],icon)
 }
 function groupRow(base,group,icon){
  const {name,max,keys}=group,ids=keys.split(' ');
  return ids.length===1?scoreRow(base,keys,name,max,icon):
   scoreRow(base,denGroupId(keys),name,max,icon,ids.map(id=>individual(base,id)))
 }
 function general(base){
  const key=fullKey(base);
  const data=denDraft(drafts,key,()=>({rows:new Map()}));
  const rows=[];
  denSections(base,track,SUBJ).forEach(group=>{
   const i=group.i,keys=group.keys.split(' ');
   const icons={TYT:['book','root','globe','flask'],AYT:['root','flask','book','globe'],KPSS:['book','globe'],YDT:['globe']};
   if(base==='AYT'&&i>0){
    for(const id of keys){
     if(!data.rows.has(id))data.rows.set(id,individual(base,id,icons[base][i]));
     rows.push(data.rows.get(id))
    }
   }else{
    if(!data.rows.has(i))data.rows.set(i,groupRow(base,group,icons[base][i]));
    rows.push(data.rows.get(i))
   }
  });
  if(editing&&!editing.kind&&base===start&&track===setup.track){
   // Karışık alanlı eski kayıtlardaki ek dersleri de görünür ve düzenlenebilir tut.
   const ids=new Set(rows.flatMap(row=>[row.id,...row.children.map(c=>c.id)]));
   for(const id of Object.keys(editing.r)){
    if(ids.has(id))continue;
    if(!data.rows.has(id))data.rows.set(id,scoreRow(base,id,denSubjectName(id),denLimits[id]||denSize[base],'book'));
    rows.push(data.rows.get(id))
   }
  }
  return {base,rows,q:denSize[base]}
 }
 function practice(base,controls){
  const key=kind+'/'+base,options=SUBJ.filter(s=>s.g===base);
  if(kind==='branch')for(const [n,max,keys] of denGroups[base]){
   if(keys.includes(' ')&&!options.some(s=>s.n===n))options.push({id:denGroupId(keys),n,max})
  }
  let id=special[kind]?.[kpss?1:0]||'custom',label=caption(),topic='';
  if(kind==='geo'&&base==='AYT')id='age';
  if(kind==='branch'||kind==='topic'){
   const sub=options.find(s=>s.id===subjects.get(key))||options[0];
   id=sub.id;label=sub.n;
   controls.append(field('Ders',pick('Ders',options.map(s=>[s.id,s.n]),id,v=>{subjects.set(key,v);draw()})));
   if(kind==='topic'){
    const k=key+'/'+id,opts=sub.t.filter(Boolean);
    if(editing?.topic&&editing.base===base&&(editing.r[id]||editing.paper?.p[0][0]===id)&&!opts.includes(editing.topic))opts.unshift(editing.topic);
    if(!opts.length)opts.push('Genel tekrar');
    topic=opts.includes(topics.get(k))?topics.get(k):opts[0];
    controls.append(field('Konu',pick('Konu',opts.map(t=>[t,t]),topic,v=>{topics.set(k,v);draw()})))
   }
  }
  const draftKey=JSON.stringify([key,id,topic]);
  const data=denDraft(drafts,draftKey,()=>{
   const size=num('Soru sayısı',999);size.min=1;size.required=true;
   const match=previous?.kind===kind&&previous.base===base&&(previous.r[id]||previous.paper?.p[0][0]===id)&&(previous.topic||'')===topic;
   size.value=match?previous.q:kind==='branch'?(denLimits[id]||options.find(s=>s.id===id)?.max||20):kind==='geo'?10:20;
   const custom=h('input',{type:'text',maxlength:32,placeholder:'Örn. Mantık',oninput:update});
   if(match&&kind==='custom')custom.value=previous.label||'';
   const row=scoreRow(base,id,label,+size.value,kinds.find(([k])=>k===kind)[2]);
   const last=visible[0];
   if(editing&&last?.size){
    size.value=last.size.value;
    row.d.value=last.rows[0].d.value;row.y.value=last.rows[0].y.value
   }
   return {base,rows:[row],size,topic,custom,label}
  });
  if(kind==='custom')controls.append(field('Özel tür adı',data.custom));
  controls.append(field('Soru sayısı',data.size));
  return data
 }
 function section(data){
  const head=box('section',txt(data.base||'Özel','strong'));
  if(data.base==='AYT'&&kind==='full')head.append(pick('AYT alanı',[['e','Eşit ağırlık'],['y','Sayısal'],['s','Sözel']],track,v=>{track=v;draw(false)}));
  if(kind==='full')head.append(txt(data.q+' soru','small'));
  if(visible.length===2&&data.base==='TYT'){
   head.append(button('jump',()=>tables.lastElementChild.scrollIntoView({block:'start',behavior:RM?'instant':'smooth'}),'AYT’ye geç',glyph('down')))
  }
  if(optical){
   const row=data.rows[0],single=data.size?[row.id,Math.max(1,Math.min(999,Math.floor(+data.size.value||1))),data.label]:null;
   const key=JSON.stringify([kind,data.base,single?.[0],data.topic,data.base==='AYT'?track:'']);
   data.editorKey=key;
   data.editor=denDraft(editors,key,()=>{
    const saved=editing?.paper&&!editors.size?editing.paper:null;
    return denTools.makeEditor(saved?.p||denTools.parts(data.base,track,single),saved,update)
   });
   return box('table',...(kind==='full'?[head]:[]),data.editor.frame)
  }
  const cols=box('row de-cols',...[kind==='full'||kind==='branch'||kind==='topic'?'Ders':'Deneme','Doğru','Yanlış','Boş','Net'].map(v=>txt(v)));
  return box('table',...(kind==='full'?[head]:[]),cols,...data.rows.map(r=>r.part))
 }
 function draw(reset=true,prefill=null){
  const scroll=body.scrollTop,focused=right.contains(document.activeElement)?document.activeElement:null;
  menu.forEach((b,i)=>b.setAttribute('aria-pressed',String(kinds[i][0]===kind)));
  const options=[...baseOptions()],full=kind==='full',base=full?session:activeBase();
  if(!editing&&full&&options.includes('TYT')&&options.includes('AYT'))options.push(pair);
  const controls=box('controls');
  top.replaceChildren();
  if(options.length>1){
   const tabs=box('tabs',...options.map(t=>{
    const b=button('tab',()=>{if(full)session=t;else bases.set(kind,t);draw()},t);
    b.setAttribute('aria-pressed',String(base===t));return b
   }));
   tabs.setAttribute('role','group');tabs.setAttribute('aria-label','Oturum');top.append(tabs)
  }
  visible=full?denSessions(base).map(general):[practice(base,controls)];
  if(prefill&&!optical)denPrefill(visible[0].rows,prefill);
  if(!full&&options.length<2){
   const description=kind==='custom'?'Özel deneme':caption()+' denemesi';
   top.prepend(box('intro',txt(description,'strong'),...(base?[txt(base,'small')]:[])))
  }
  if(controls.childElementCount)top.append(controls);
  if(!full){
   const data=visible[0];
   const sizes=kind==='geo'?[5,10,15,20,25,30]:[10,15,20,25,30,40];
   const shortcuts=box('sizes',...sizes.map(n=>button('size',()=>{
    data.size.value=n;update()
   },String(n))));
   shortcuts.setAttribute('role','group');
   shortcuts.setAttribute('aria-label','Hazır soru sayıları');
   top.append(shortcuts)
  }
  tables.replaceChildren(...visible.map(section));
  right.classList.toggle('de-short',!full);
  body.classList.toggle('de-optical',optical);
  title.placeholder=optical?'Deneme adı (isteğe bağlı)':'Örn. Türkiye geneli 3';
  if(focused?.matches('.de-tab'))top.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  if(focused?.tagName==='SELECT'&&!focused.isConnected){
   right.querySelector('select[aria-label="'+focused.getAttribute('aria-label')+'"]')?.focus({preventScroll:true})
  }
  body.scrollTop=reset?0:scroll;
  update()
 }
 const hasEntry=row=>row.d.value!==''||row.y.value!==''||row.d.validity.badInput||row.y.validity.badInput;
 function read(data){
  const r={},invalid=[];
  let d=0,y=0,q=data.q;
  const fail=(node,message)=>invalid.push({node,message});
  if(data.size){
   q=Number(data.size.value);
   top.querySelectorAll('.de-size').forEach(el=>el.setAttribute('aria-pressed',String(Number(el.textContent)===q)));
   data.size.setAttribute('aria-invalid',String(!data.size.validity.valid));
   if(!data.size.validity.valid){fail(data.size,'Soru sayısını 1 ile 999 arasında tam sayı olarak gir.');q=0}
   data.rows[0].max=q;
   if(kind==='custom'&&!data.custom.value.trim())fail(data.custom,'Özel denemenin türünü yaz.')
  }
  if(optical){
   const result=data.editor.read(q);
   if(result.clipped)fail(data.size,'Yeni soru sayısının dışında işaretler var. Önce bu işaretleri temizle.');
   if(editing?.paper&&!editing.pending&&result.pending)fail(data.editor.frame,'Puanlanmış denemede anahtarı tamamla ve en az bir cevap gir.');
   return {...result,invalid,base:data.base,label:kind==='custom'?data.custom.value.trim():data.label,topic:data.topic}
  }
  const paint=(row,a,b,bad,used)=>{
   row.line.classList.toggle('de-bad',bad);
   row.d.setAttribute('aria-invalid',String(bad));row.y.setAttribute('aria-invalid',String(bad));
   const counts=denCounts({d:a,y:b},row.max);
   row.net.textContent=bad||!used?'—':fn(counts.net);
   const shared=kind==='full'&&['mat','geo','amt','age','afe','amn','aps','aso'].includes(row.id);
   row.blank.textContent=bad||shared?'—':counts.blank;
   row.info.textContent=shared?(row.max===12?'Grup toplamı 12':'Toplam 40 soru'):row.max+' soru'
  };
  function one(row){
   const a=+row.d.value,b=+row.y.value;
   row.d.max=row.y.max=row.max;
   const bad=!row.d.validity.valid||!row.y.validity.valid||!denCounts({d:a,y:b},row.max).valid;
   if(bad)fail(!row.d.validity.valid?row.d:row.y,row.name+' için 0 ile '+row.max+' arasında tam sayı gir. Doğru ve yanlış toplamı '+row.max+' soruyu geçemez.');
   paint(row,a,b,bad,hasEntry(row));
   if(a+b>0)r[row.id]={d:a,y:b};
   d+=a;y+=b
  }
  for(const row of data.rows){
   const split=row.children.some(hasEntry);
   if(row.children.length){
    if(split&&!row.d.readOnly)row.original=[row.d.value,row.y.value];
    if(!split&&row.d.readOnly)[row.d.value,row.y.value]=row.original;
    row.d.readOnly=row.y.readOnly=split;
    row.line.classList.toggle('de-linked',split);
    row.d.title=row.y.title=split?'Ders ayrıntılarından hesaplanır':'';
    if(split){
     const x=d,z=y,before=invalid.length;
     row.children.forEach(one);
     const bad=d-x+y-z>row.max;
     row.d.value=d-x;row.y.value=y-z;
     if(bad)fail(row.toggle,row.name+' toplamı '+row.max+' soruyu geçemez.');
     paint(row,d-x,y-z,bad||invalid.length!==before,true);
     continue
    }
    row.children.forEach(child=>paint(child,0,0,false,false))
   }
   one(row)
  }
  if(d+y>q&&!invalid.length)fail(data.rows[0].d,data.base+' toplamı '+q+' soruyu geçemez.');
  if(!invalid.length&&kind==='full'){
   const issue=denGroupError(data.base,r);
   if(issue)fail(data.rows.find(row=>row.id===issue.id)?.d||data.rows[0].d,issue.message)
  }
  return {q,d,y,r,invalid,base:data.base,label:kind==='custom'?data.custom.value.trim():data.label,topic:data.topic}
 }
 function update(){
  if(!visible.length)return;
  const stats=visible.map(read);
  const bad=stats.flatMap(s=>s.invalid).find(x=>x.node!==visible[0]?.custom);
  error.textContent=bad?.message||'';
  if(optical&&stats.some(s=>s.pending)){
   const filled=stats.reduce((n,s)=>n+s.answered,0),q=stats.reduce((n,s)=>n+s.q,0);
   summary.replaceChildren(box('score',txt(filled,'strong'),txt('/ '+q+' işaretli')),
    box('totals',box('total',txt(q-filled,'b'),txt('Boş'))));
   const other=!editing&&kind==='full'&&['TYT','AYT'].includes(session)&&pendingOther();
   helper.replaceChildren(other?button('both',()=>{session=pair;draw()},other+' de dolu · İkisini seç'):
    stats.some(s=>!s.pending)?'Puanlanan oturum geçmişe eklenir.':'Net hesaplanmadan Optiklerim’e kaydedilir.');
   saveBtn.lastChild.textContent=stats.length===2?'İkisini kaydet':'Optiği kaydet';
   return stats
  }
  summary.replaceChildren(...stats.map(s=>{
   const value=s.invalid.some(x=>x.node!==visible[0]?.custom)?'—':fn(s.d-s.y/4);
   return box('score',...(stats.length>1?[txt(s.base)]:[]),txt(value,'strong'),txt('net'))
  }));
  const sum=key=>stats.reduce((a,s)=>a+s[key],0);
  summary.append(box('totals',...['Doğru','Yanlış','Boş'].map((v,i)=>box('total',txt(bad?'—':[sum('d'),sum('y'),sum('q')-sum('d')-sum('y')][i],'b'),txt(v)))));
  if(editing?.pending){
   helper.textContent='Cevap anahtarı tamamlandı.';
   saveBtn.lastChild.textContent='Sonucu kaydet';return stats
  }
  if(editing){
   helper.textContent=paired?'Yalnızca '+start+' güncellenir.':'Önceki net · '+fn(nets(editing));
   saveBtn.lastChild.textContent='Güncelle';
   return stats
  }
  const dual=kind==='full'&&session===pair;
  const other=kind==='full'&&['TYT','AYT'].includes(session)&&pendingOther();
  helper.replaceChildren(dual?'TYT ve AYT ayrı kaydedilir.':other?button('both',()=>{session=pair;draw()},other+' de dolu · İkisini seç'):'4 yanlış 1 doğruyu götürür.');
  saveBtn.lastChild.textContent=dual?'İkisini kaydet':kind==='full'?session+' kaydet':'Denemeyi kaydet';
  return stats
 }
 function pendingOther(){
  const other=session==='TYT'?'AYT':'TYT';
  if(optical){
   const key=JSON.stringify(['full',other,undefined,undefined,other==='AYT'?track:'']);
   const form=editors.get(key)?.read();
   return form&&(form.answered||form.keyed||form.unapplied)?other:''
  }
  if(!drafts.has(fullKey(other)))return '';
  return general(other).rows.some(r=>hasEntry(r)||r.children.some(hasEntry))?other:''
 }
 function commit(){
  if(saving||!S||S.u!==owner||sheet.inert)return;
  const stats=update();
  const warn=(node,msg)=>{
   error.textContent=msg;
   const detail=node.closest('.de-children');
   if(detail?.hidden)detail.previousElementSibling.querySelector('.de-expand').click();
   node.focus({preventScroll:true});node.scrollIntoView({block:'nearest'})
  };
  if(!date.validity.valid)return warn(date,'Bugünü veya geçmiş bir tarihi seç.');
  for(const s of stats){
   if(s.invalid.length)return warn(s.invalid[0].node,s.invalid[0].message);
   if(optical){
    const current=visible[stats.indexOf(s)].editor,editor=current.frame;
    if(s.unapplied)return warn(current.reveal(),'Toplu girişi uygula veya alanı temizle.');
    if(!s.answered&&!s.keyed)return warn(editor,'Optik forma en az bir işaret ekle.');
    continue
   }
   if(!(s.d+s.y))return warn(visible[stats.indexOf(s)].rows[0].d,(kind==='full'?s.base:caption())+' için en az bir doğru veya yanlış gir.')
  }
  let name=title.value.trim();
  if(editing&&name===editing.tp+' denemesi')name='';
  const records=denRecords(stats,{kind,track,name,date:date.value,now:Date.now()});
  if(!records.length)return;
  if(optical){
   if(!denTools.savePaper(S,editing,records)){
    error.textContent='Form değişmiş veya silinmiş. Yeniden açıp kontrol et.';return
   }
   const scored=records.filter(e=>!e.pending);
   saving=true;save();
   const other=!editing&&kind==='full'&&['TYT','AYT'].includes(session)&&pendingOther();
   if(other){
    editors.delete(visible[0].editorKey);session=other;draw();saving=false
   }else closeSheet();
   if(scored.length)onUpdated?.(scored.at(-1));
   render();
   toast(!scored.length?'Optiklerim’e kaydedildi':scored.length<records.length?'Sonuç ve taslak kaydedildi':editing&&!editing.pending?'Sonuç güncellendi':'Deneme geçmişine eklendi');
   return
  }
  if(editing){
   const updated=denReplace(S.den,editing,records);
   if(!updated){
    error.textContent='Bu kayıt değişmiş veya silinmiş. Geçmişi yeniden açıp kontrol et.';
    return
   }
   saving=true;S.anTp=updated.tp;
   save();closeSheet();onUpdated?.(updated);render();toast('Deneme güncellendi');
   return
  }
  saving=true;
  S.den.push(...records);S.anTp=records.at(-1).tp;
  save();
  const other=kind==='full'&&['TYT','AYT'].includes(session)&&pendingOther();
  if(other){
   drafts.delete(fullKey(session));session=other;draw();saving=false
  }else closeSheet();
  render();
  toast(records.length===2?'TYT ve AYT kaydedildi':other?records[0].tp+' kaydedildi. '+other+' girişin duruyor.':'Deneme eklendi')
 }
 openSheet(close=>{
  closeSheet=close;
  const x=button('close',()=>close(),glyph('close'));x.setAttribute('aria-label','Kapat');
  const calendar=h('label',{class:'de-date'},[glyph('date'),dayText,date]);
  const head=box('head sh',box('mark',glyph(editing?'pen':'file')),txt(heading,'h2'),calendar,x);
  const aside=box('aside',txt('Deneme türü','h3'),nav);
  if(!paired)body.append(aside);
  body.append(right);
  const waves=box('wave');
  waves.innerHTML='<svg viewBox="0 0 300 100" preserveAspectRatio="none" aria-hidden="true" fill="none" stroke="currentColor" stroke-width=".75">'+
   Array.from({length:24},(_,i)=>'<path d="M0 '+(25+i*4)+' C95 '+(155-i*3)+' 171 '+(-68+i*7)+' 310 '+(65+i*2)+'"/>').join('')+'</svg>';
  const foot=box('foot',helper,button('cancel',()=>close(),'İptal'),saveBtn);
  date.onchange();draw(true,editing?.r);
  return [head,body,box('bottom',error,box('band',waves,summary),foot)]
 },'de-sheet'+(editing?' de-editing':'')+(paired?' de-paired':''));
 sheet=body.parentElement;
 sheet.setAttribute('aria-label',heading);
 sheet.tabIndex=-1;sheet.focus({preventScroll:true});
 sheet.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&e.target.closest('.dx-paste')){
   const paste=e.target.closest('.dx-paste');
   if(e.target.tagName==='INPUT'){e.preventDefault();paste.querySelector('textarea').focus()}
   if(e.target.tagName==='TEXTAREA'&&(e.ctrlKey||e.metaKey)){e.preventDefault();paste.querySelector('.dx-apply').click()}
   return
  }
  if(e.key!=='Tab'&&e.key!=='Enter')return;
  const fields=[...sheet.querySelectorAll('button,input,select,textarea')].filter(x=>x.getClientRects().length&&!x.disabled&&!x.readOnly);
  if(e.key==='Enter'&&e.target.matches('input:not([type=date])')){
   e.preventDefault();const nums=fields.filter(x=>x.type==='number');
   (nums[nums.indexOf(e.target)+1]||saveBtn).focus()
  }
  if(e.key==='Tab'&&(e.target===sheet||e.target===(e.shiftKey?fields.at(0):fields.at(-1)))){
   e.preventDefault();(e.shiftKey?fields.at(-1):fields[0]).focus()
  }
 });
 const observer=new MutationObserver(()=>{if(sheet.inert){observer.disconnect();origin?.focus({preventScroll:true})}});
 observer.observe(sheet,{attributes:true,attributeFilter:['inert']})
}
