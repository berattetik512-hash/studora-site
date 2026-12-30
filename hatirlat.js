/* Tekrar ve haftalık program için tek seferlik, yerel saatli hatırlatmalar.
   Saat hesaptaki kayda aittir. Yalnızca bildirimin okunması cihaza özeldir. */
window.StudoraReminder=(()=>{
  'use strict';
  const clock=ms=>new Date(ms).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
  function label(ms){
    const d=ymd(new Date(ms));
    return (d===today()?'Bugün':d===addD(today(),1)?'Yarın':dlabel(d))+' · '+clock(ms)
  }
  const shapes={
    bell:'<path d="M5 10a7 7 0 1 1 14 0c0 4 2 5 2 7H3c0-2 2-3 2-7ZM10 20q2 2 4 0"/>',
    moon:'<path d="M20 14a9 9 0 0 1-10-11 9 9 0 1 0 10 11Z"/>',
    sun:'<path d="M2 18h20M5 21h14M6 15a6 6 0 1 1 12 0M12 2v3M3 6l2 2m16-2-2 2"/>',
    clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    x:'<path d="m6 6 12 12m0-12L6 18"/>',
    calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5h3"/>'
  };
  function icon(name='bell'){
    const span=h('span',{class:'sr-icon','aria-hidden':'true'});
    span.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+shapes[name]+'</svg>';
    return span
  }
  const button=(cls,kids,onclick,aria)=>h('button',{type:'button',class:'sr-'+cls,onclick,...(aria?{'aria-label':aria}:{})},kids);
  let picker;
  function pick({title,subtitle,at=0,lessonStart=0,apply}){
    if(picker?.open)return;
    const user=S,now=Date.now(),before=lessonStart-10*60000;
    const evening=+new Date(today()+'T19:00'),tomorrow=+new Date(addD(today(),1)+'T09:00');
    const picks=[
      ['15 dk sonra',now+900000,'clock'],['1 saat sonra',now+3600000,'clock'],
      evening>now+3600000?['Bu akşam',evening,'moon']:['3 saat sonra',now+10800000,'moon'],
      ['Yarın sabah',tomorrow,'sun']
    ];
    if(before>now)picks[2]=['Dersten 10 dk önce',before,'calendar'];
    const init=new Date(at>now?at:Math.ceil((now+3600000)/60000)*60000);
    const dialog=picker=h('dialog',{class:'sr-picker','aria-labelledby':'sr-title'});
    const date=h('input',{type:'date',min:today(),value:ymd(init),'aria-label':'Tarih',required:''});
    const time=h('input',{type:'time',value:clock(init),'aria-label':'Saat',required:''});
    const error=h('p',{class:'sr-error',role:'alert'});
    function choose(ms){
      if(ms!==0&&(!Number.isFinite(ms)||ms<=Date.now())){
        error.textContent='Gelecekte bir tarih ve saat seç.';return
      }
      dialog.close();
      if(user!==S){toast('Kayıt değişti. Yeniden dene.');return}
      apply(ms)
    }
    const custom=h('form',{onsubmit:e=>{
      e.preventDefault();
      const local=date.value+'T'+time.value,d=new Date(local);
      if(ymd(d)!==date.value||clock(d)!==time.value){error.textContent='Geçerli bir saat seç.';return}
      choose(+d)
    }},[
      h('div',{class:'sr-label'},[icon('calendar'),'Tarih ve saat seç']),
      h('div',{class:'sr-inputs'},[date,time]),error,
      h('button',{type:'submit',class:'sr-submit',text:at?'Saati güncelle':'Hatırlat'})
    ]);
    dialog.append(
      h('div',{class:'sr-head'},[icon(),h('h2',{id:'sr-title',text:at?'Hatırlatmayı düzenle':'Daha sonra hatırlat'}),button('close',icon('x'),()=>dialog.close(),'Kapat')]),
      h('div',{class:'sr-title'},[h('small',{text:subtitle}),h('strong',{text:title})]),
      h('div',{class:'sr-options'},picks.map(([name,ms,symbol])=>button('choice',[
        icon(symbol),h('span',{},[name,h('small',{text:ymd(new Date(ms))===today()||name==='Yarın sabah'?clock(ms):label(ms)})])
      ],()=>choose(ms)))),
      custom,
      h('p',{class:'sr-info',text:'Studora açıksa seçtiğin saatte, kapalıysa ilk açılışta hatırlatırız.'})
    );
    if(at)dialog.append(button('remove',lessonStart?'Hatırlatmayı kaldır':'Ertelemeyi kaldır',()=>choose(0)));
    dialog.addEventListener('click',e=>{
      if(e.target!==dialog)return;
      const r=dialog.getBoundingClientRect();
      if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()
    });
    dialog.addEventListener('close',()=>{dialog.remove();if(picker===dialog)picker=null},{once:true});
    document.body.append(dialog);dialog.showModal()
  }

  // Tek sayaç. Uzun süre arka planda kalınca saati yeniden doğrula.
  let timer,scheduled=false,active=null,lastDay=today(),nextAt=Infinity,lessons=()=>[],visitLesson;
  const read=new Set();
  const key=x=>'studora.reminder.'+JSON.stringify([S.u,x.kind,x.id,x.at]);
  function seen(k){try{return read.has(k)||localStorage.getItem(k)==='1'}catch{return read.has(k)}}
  function closeAlert(remember){
    if(!active)return;
    const {node,k,notification}=active;
    if(remember){read.add(k);try{localStorage.setItem(k,'1')}catch{}}
    notification?.close();node.remove();active=null
  }
  function visit(item){
    if(item.kind==='lesson')return visitLesson(item.id);
    const list=$('#rplist');
    list.dataset.tab='due';delete list.dataset.subject;
    function focusTopic(){
      if(!S||location.hash!=='#tekrar')return;
      pgTekrar();
      requestAnimationFrame(()=>{
        const row=[...list.querySelectorAll('.rt-item')].find(e=>e.dataset.rid===item.id);
        row?.scrollIntoView({block:'center'});row?.querySelector('.rt-topic')?.focus({preventScroll:true})
      })
    }
    if(location.hash==='#tekrar')focusTopic();
    else{addEventListener('hashchange',focusTopic,{once:true});go('tekrar')}
  }
  function show(item){
    const k=key(item),title=item.kind==='lesson'?'Ders hatırlatması':'Tekrar zamanı';
    const finish=open=>{
      if(active?.k!==k)return;
      closeAlert(true);
      if(open&&S&&key(item)===k)visit(item);
      sync()
    };
    const node=h('aside',{class:'sr-alert',role:'status'},[
      icon(),h('div',{},[h('small',{text:title+' · '+clock(item.at)}),h('strong',{text:item.name})]),
      ...(item.kind==='review'?[button('again',icon('clock'),()=>rpLater(item.id),'Daha sonra hatırlat')]:[]),
      button('go','Aç',()=>finish(true)),button('close',icon('x'),()=>finish(false),'Bildirimi kapat')
    ]);
    $('#app').append(node);active={node,k};
    if(document.hidden&&window.Notification?.permission==='granted'){
      try{
        const n=active.notification=new Notification('Studora · '+title,{body:item.name,tag:k,icon:'logo.png'});
        n.onclick=()=>{window.focus();finish(true)}
      }catch{}
    }
  }
  function update(){
    scheduled=false;clearTimeout(timer);
    if(!S){closeAlert(false);return}
    const now=Date.now(),day=today(),events=lessons();
    if(!S.rpOff)for(const [id,r] of Object.entries(S.rp)){
      if(r?.remindAt&&r.d<=day&&S.st[id]==2&&sname(id)&&tname(id))
        events.push({kind:'review',at:r.remindAt,id,name:sname(id)+' · '+tname(id)})
    }
    let first=null,wake=+new Date(addD(day,1)+'T00:00');
    for(const item of events){
      if(!Number.isFinite(item.at))continue;
      if(item.at>now){wake=Math.min(wake,item.at);continue}
      if(!seen(key(item))&&(!first||item.at<first.at))first=item
    }
    if(active&&(!first||key(first)!==active.k||window.ODAK))closeAlert(false);
    if(first&&!active&&!window.ODAK)show(first);
    const changed=lastDay!==day||now>=nextAt;lastDay=day;
    nextAt=wake;timer=setTimeout(tick,Math.max(30,Math.min(wake-now+25,60000)));
    if(changed)refresh()
  }
  function refresh(){
    if(!S)return;
    // Kayıt yazmadan, açık formu değiştirmeden yalnız ilgili sayfaları tazele.
    if(['home','tekrar','konu'].includes(curP))render();
    else {DIRTY.add('home');DIRTY.add('tekrar');DIRTY.add('konu')}
    document.dispatchEvent(new Event('studora:reminder'))
  }
  function tick(){update()}
  function sync(){
    if(!scheduled){scheduled=true;queueMicrotask(update)}
  }
  addEventListener('pageshow',tick);
  addEventListener('focus',tick);
  addEventListener('storage',e=>{if(e.key?.startsWith('studora.reminder.'))sync()});
  document.addEventListener('visibilitychange',tick);
  document.addEventListener('change',e=>{if(e.target.type==='checkbox')sync()});
  addEventListener('hashchange',()=>{picker?.close();sync()});
  return {pick,label,icon,sync,weekly:(get,visit)=>{lessons=get;visitLesson=visit;sync()}}
})();
