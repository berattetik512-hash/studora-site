// Studora adapter. Vector maps and the flight UI load on first use.
(()=>{
'use strict';
const room=window.studoraFlightRoom;
let loading,opening=false,prev,skew=0,estimateAfter=0;
// Profildeki damgalar da aynı kataloğu kullanır. Harita ve uçuş arayüzü ayrıca yüklenir.
function asset(src,key){
  let pending;
  return ()=>{
    if(window[key])return Promise.resolve(window[key]);
    if(!pending)pending=new Promise((ok,no)=>{
      const script=document.createElement('script');
      script.src=src;
      const failed=()=>{pending=null;script.remove();no(new Error('Uçuş kataloğu yüklenemedi'))};
      script.onload=()=>window[key]?ok(window[key]):failed();
      script.onerror=failed;
      document.head.append(script)
    });
    return pending
  }
}
const data=asset('air/data.js?v=2','StudoraAirData');
const stamps=asset('air/stamps.js?v=6','StudoraAirStamps');
async function catalog(){
  const [result]=await Promise.all([data(),stamps()]);
  return result
}
function load(){
  if(loading)return loading;
  for(const href of ['air/air.css?v=16','air/varis.css?v=3','air/defter.css?v=3']){
    const sheet=document.createElement('link');
    sheet.rel='stylesheet';sheet.href=href;document.head.append(sheet)
  }
  loading=catalog().then(()=>Promise.all(['vector','terrain','globe','arrival','defter','flight'].map(file=>new Promise((ok,no)=>{
    const script=document.createElement('script');
    script.src='air/'+file+'.js?v='+({flight:26,globe:14,arrival:6,defter:1,terrain:1,vector:2}[file]);script.async=false;script.onload=ok;script.onerror=file==='terrain'?ok:no;
    document.head.append(script);
  })))).catch(e=>{loading=null;throw e});
  return loading;
}
const ref=id=>db.collection('rooms').doc(id).collection('air').doc('current');
const receipt=()=>db.collection('airTimers').doc(me());
const stamp=()=>firebase.firestore.FieldValue.serverTimestamp();
const state=s=>s.exists?s.data():null;
const ownsTimer=f=>S.run&&S.t0===(f.timerStart||f.at);
const lateReceipt=id=>receipt().collection('late').doc(id);
const millis=t=>Math.floor(t.toMillis());
function restMs(proof,end){
  if(!proof.pause)return proof.lost;
  const until=proof.resume?Math.min(end,millis(proof.resume)):end;
  return proof.lost+Math.max(0,until-millis(proof.pause))
}
function lateData(room,d,p){
  return {room,route:d.route,start:d.start,joinedAt:p.joinedAt,lost:0,pause:p.state==='paused'?stamp():null,resume:null}
}
// Keep the original seat timestamp even after a new flight replaces the room document.
async function lateSeconds(rec){
  const doc=lateReceipt(rec.id),user=me();
  let proof=state(await doc.get({source:'server'}));
  if(!proof){
    // Already in the air when this version shipped.
    const d=state(await ref(rec.lateRoom).get({source:'server'})),p=d?.crew?.[user];
    if(d?.id!==rec.id||!p?.joinedAt||p.state==='left'||user!==me())throw Error('flight');
    await doc.set(lateData(rec.lateRoom,d,p));
    proof=state(await doc.get({source:'server'}))
  }
  if(!proof||proof.left||proof.route!==rec.route||user!==me())throw Error('flight');
  const start=millis(proof.start)+3000,end=start+window.StudoraAirData.minutes[proof.route]*60000;
  const elapsed=end-Math.max(start,millis(proof.joinedAt))-restMs(proof,end);
  return Math.max(0,Math.min(rec.sec,Math.floor(elapsed/1000)))
}
const bridge={
  catalog,
  get user(){return me()},get name(){return dec(me())||S.u},label:dec,
  get person(){const p=FR.prof[me()]||{};return {name:p.name||'',photo:safePhoto(p.photo)}},
  get store(){return S},get busy(){return !!S.brk},
  get wide(){return !!document.querySelector('#p-calisma .tr-wide')},
  get lesson(){return S.run&&S.rs||$('#tsub').value},
  lessons:()=>[...$('#tsub').options].filter(o=>o.value).map(o=>[o.value,o.textContent]),
  selectLesson(f,key){
    if(!ownsTimer(f)||!bridge.lessons().some(([id])=>id===key))return false;
    // Use the same segment accounting, topic reset and presence updates as the stopwatch.
    const select=$('#tsub');
    select.value=key;
    select.dispatchEvent(new Event('change',{bubbles:true}));
    return S.rs===key
  },
  watchLessons(id,receive){
    return db.collection('rooms').doc(id).collection('pres').onSnapshot(q=>{
      const subjects=new Map();
      for(const doc of q.docs){
        const {st,sub,at,el}=doc.data();
        if(st!=='idle')subjects.set(doc.id,{st,at:ms(at),el,name:sub&&sub!=='~brk'?lgName(sub):''})
      }
      receive(subjects)
    },()=>receive(new Map()))
  },
  now:()=>Date.now()-skew, save(flush){save();if(flush)write()},
  room:room.current,invite:room.invite,home:()=>go('home'),openRooms:()=>go('odalar'),
  flightRoom:room.details,flightRooms:room.owned,flightFriends:room.friends,privateRoom:room.createPrivate,
  boardingOpen(d){
    return d.start ? d.start.toMillis()+3000+(window.StudoraAirData.minutes[d.route]-10)*60000>bridge.now()
      : d.opened.toMillis()+3600000>bridge.now()
  },
  inviteFlight:room.inviteFlight,joinInvite:r=>open(r),
  announce:(text,id)=>bridge.sendChat(id,text).catch(()=>toast('Uçuş açıldı, oda duyurusu gönderilemedi.')),
  // Bind to the flight's room even when the normal room page has been closed.
  watchChat(id,receive,fail){
    const user=me(),doc=db.collection('rooms').doc(id);
    let stop,closed=false;
    const off=()=>{if(!closed){closed=true;stop?.()}};
    const error=e=>{if(!closed){off();fail(e)}};
    doc.get({source:'server'}).then(s=>{
      if(closed||me()!==user)return;
      const r=state(s);
      if(!r?.members?.includes(user))return error({code:'permission-denied'});
      // Same history and join boundary in the waiting room and on board.
      const joined=r.jt?.[user],msgs=doc.collection('msgs');
      const messages=(joined?msgs.where('t','>=',joined):msgs).orderBy('t','desc').limit(60);
      stop=messages.onSnapshot({includeMetadataChanges:true},q=>{
        if(closed||me()!==user||q.metadata.fromCache)return;
        const rows=[];
        for(const d of q.docs){
          const m=d.data({serverTimestamps:'estimate'});
          if(m.k||m.hide?.includes(user)||FR.blk[m.from]||(!m.text&&!m.image))continue;
          rows.push({id:d.id,from:m.from,name:nameOf(m.from),text:m.text||'Görsel paylaştı',
            at:ms(m.t),pending:d.metadata.hasPendingWrites})
        }
        receive(rows.reverse())
      },error)
    }).catch(error);
    return off
  },
  async sendChat(id,text){
    if(!me()||!id||!text||text.length>500)throw Error('Geçersiz oda mesajı');
    await db.collection('rooms').doc(id).collection('msgs').add({from:me(),text,t:stamp(),exp:EXP()})
  },
  stamp,
  watch(id,cb,err){return ref(id).onSnapshot({includeMetadataChanges:true},snap=>{
    if(snap.metadata.hasPendingWrites||snap.metadata.fromCache)return;
    const d=state(snap),mark=d?.crew?.[me()]?.at;
    // The room presence snapshot may be old. Calibrate only against our own new seat commit.
    if(estimateAfter&&mark&&(!d.start||d.crew[me()].joinedAt)){
      const end=Date.now(),delta=(estimateAfter+end)/2-mark.toMillis();
      skew=Math.abs(delta)>(end-estimateAfter)/2+250?Math.round(delta):0;
      estimateAfter=0
    }
    cb(d)
  },err)},
  change(id,fn){const doc=ref(id);return db.runTransaction(async tx=>{
    const previous=state(await tx.get(doc)),before=previous?.crew?.[me()],oldState=before?.state;
    const value=fn(previous),after=value?.crew?.[me()];
    if(after?.joinedAt&&!before?.joinedAt){
      tx.set(lateReceipt(value.id),lateData(id,value,after))
    }else if(after?.joinedAt&&oldState!==after.state&&after.state!=='done'){
      // Pause and resume share the same server timestamp as the cabin update.
      const proof=lateReceipt(value.id),d=state(await tx.get(proof));
      if(!d){
        if(after.state!=='left')tx.set(proof,lateData(id,value,after))
      }else if(after.state==='left')tx.update(proof,{left:true});
      else if(after.state==='paused')tx.update(proof,{pause:stamp(),resume:null,lost:restMs(d,Infinity)});
      else if(after.state==='active')tx.update(proof,{resume:stamp()})
    }
    if(after&&(!before||(!before.joinedAt&&after.joinedAt)))estimateAfter=Date.now();
    if(value===null)tx.delete(doc);else tx.set(doc,value)
  })},
  proof(f){return receipt().set({id:f.id,route:f.route,at:stamp()})},
  cancelProof(id){const doc=receipt();return db.runTransaction(async tx=>{
    if(state(await tx.get(doc))?.id===id)tx.delete(doc)
  })},
  async reward(rec){
    const user=me(),c={k:'flight:'+rec.id,y:'flight',a:25};
    if(rec.lateRoom){
      c.studySec=await lateSeconds(rec);
      if(!c.studySec)return 0;
      const total=window.StudoraAirData.minutes[rec.route]*60;
      c.a=Math.max(1,Math.round(25*c.studySec/total))
    }
    if(user!==me())throw Error('user');
    const paid=await spClaim(c);
    if(user!==me())throw Error('user');
    SPX.CL.add(c.k);spCache();
    if(paid&&!SPX.tx.some(t=>t.k===c.k))SPX.tx.unshift({...c,d:today()});
    spDraw();return c.a
  },
  segments:()=>timerSegments(),
  begin(f){
    if(bridge.busy)return false;
    if(S.run){
      // Bootstrap per-lesson time at boarding, independently of the existing stopwatch.
      f.prior=timerSegments().map(({s,ms})=>({s,ms}));
      // Boarding keeps the original stopwatch, including previously credited segments.
      // Only a paused timer needs its start shifted to exclude the time spent waiting.
      if(f.room&&f.room===S.room)f.sameRoomTimer=true;
      f.timerStart=S.t0||S.run;
      S.t0=f.timerStart;
      window.dispatchEvent(new Event('studora-air-stop'));
      rollDay();
      if(S.rs!==f.lesson)changeRoomLesson(f.lesson,'');
      if(S.pa)S.run=f.at-runMs()
    }else{
      delete S.timerParts;
      S.run=S.t0=f.at;S.rd=ymd(new Date(f.at));
      S.rs=f.lesson;S.rt='';pn=0
    }
    delete S.airPause;
    S.pa=0;S.rbrk=0;S.pillOff=true;touch();
    if(f.room&&S.room!==f.room){
      if(S.room)room.presence(S.room,true);
      room.start(f.room)
    }else if(S.room)room.presence(S.room);
    save();render();write();return true
  },
  // "Yalnızca sayacı kapat": süre kaydedilir, uçuş sayaçsız bekler. Ana ekrandaki sayaç artık uçuşa bağlı değildir.
  detach(f){
    if(!ownsTimer(f))return false;
    window.dispatchEvent(new Event('studora-air-stop'));
    if(S.room)room.end(S.room,Math.min(1440,Math.round(runMs()/60000)));
    S.rbrk=0;S.pillOff=false;delete f.timerStart;
    finishTimer(true);
    return true
  },
  // Uçuş ekranında "Devam et": sayaç çalışıyorsa uçuşa bağlanır, çalışmıyorsa şimdi başlar.
  attach(f,now){
    if(bridge.busy)return false;
    window.dispatchEvent(new Event('studora-air-stop'));
    if(S.run){
      f.prior=timerSegments().map(({s,ms})=>({s,ms}));
      rollDay();
      if(S.pa)S.run+=now-S.pa;
      if(S.rs!==f.lesson)changeRoomLesson(f.lesson,'')
    }else{
      delete S.timerParts;
      S.run=now;S.rd=ymd(new Date(now));S.rs=f.lesson;S.rt='';pn=0;f.prior=[]
    }
    f.timerStart=S.t0=S.t0||S.run;f.sameRoomTimer=true;
    delete S.airPause;
    S.pa=0;S.rbrk=0;S.pillOff=true;touch();
    if(f.room&&S.room!==f.room){
      if(S.room)room.presence(S.room,true);
      room.start(f.room)
    }else if(S.room)room.presence(S.room);
    save();render();write();return true
  },
  finish(f,at,completed){
    if(!ownsTimer(f))return 0;
    window.dispatchEvent(new Event('studora-air-stop'));
    S.rbrk=0;S.pillOff=false;
    // İnişte sayaç durmaz, aynı derste sürer. Yolcu kendi duraklattıysa duraklı kalır; inişte biten otomatik mola ise çalışmaya döner.
    if(!completed)S.pa=at;
    else if(f.pauseAt&&f.rest?.auto&&f.rest.until<=f.end){rollDay();S.run+=f.end-f.pauseAt;S.pa=0}
    else S.pa=f.pauseAt?at:0;
    const minutes=Math.max(0,Math.round((at-f.at-(f.pausedMs||0))/60000));
    if(completed){if(S.room)room.presence(S.room)}
    else if(f.room)room.end(f.room,f.sameRoomTimer?Math.min(1440,Math.round(runMs()/60000)):minutes);
    else if(S.room)room.end(S.room,Math.min(1440,Math.round(runMs()/60000)));
    if(completed){
      rollDay();render();
      if(document.hidden&&typeof notify==='function')notify('İniş tamamlandı',S.pa?'Sayacın duraklatılmış durumda bekliyor.':'Sayacın çalışmaya devam ediyor.','studora-air-'+f.id)
    }else{
      // "Bitir ve kaydet" is an explicit request to end the study session.
      return finishTimer(true)
    }
    return minutes
  },
  pause(f,delta){
    if(!ownsTimer(f))return;
    // Flush the last active interval before pausing. Reset the sampler before resuming.
    window.dispatchEvent(new Event('studora-air-stop'));
    S.rbrk=f.rest?1:0;
    if(f.pauseAt)S.pa=f.pauseAt;
    else{rollDay();S.run+=delta;S.pa=0}
    if(S.room)room.presence(S.room);
    render()
  },
  breakNotice(f,message){
    if(document.hidden&&typeof notify==='function')notify('Mola bitti',message,'studora-air-rest-'+f.id);
    else toast(message)
  },
  audio:window.amb
};
window.StudoraAirHost=bridge;
async function open(shared=false,automatic=false){
  if(!S||!me()||opening)return;
  if(shared?.autoBoard&&(S.airLive||S.airWait||bridge.busy))return toast('Önce mevcut uçuşunu veya molanı bitir.');
  if(window.StudoraAir?.background)return window.StudoraAir.open(shared);
  if(!S.airLive&&!S.airWait&&bridge.busy)return toast('Uçuşa girmek için önce molanı bitir.');
  if(shared===true&&!S.airLive&&!S.airWait&&!room.current())return toast('Oda bilgileri yükleniyor.');
  opening=true;const user=me();
  try{
    await load();
    if(S&&me()===user&&(!automatic||S.airLive||S.airWait))window.StudoraAir.open(shared,automatic)
  }catch(e){console.error(e);toast('Uçuş ekranı yüklenemedi. Tekrar dene.')}
  finally{opening=false}
}
const icon='<svg style="width:22px;height:22px" aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M22 2c-1.5-1.5-4.5.8-5.5 1.8l-4 4L3.4 6l-2.2 2.2 7.6 3.9-4 4-3-.3-1.3 1.4 4.2 2 2 4.2 1.4-1.3-.3-3 4-4 3.9 7.6 2.2-2.2-1.8-9.1 4-4C21.2 6.5 23.6 3.5 22 2Z"/></svg>';
// A plain row uses the existing home editor, without routing to a separate page.
const homeList=$('#home-list')||$('#p-home .grp.ic:not(#resume)');
if(homeList&&!$('#air-home')){
  const card=h('button',{type:'button',class:'row',id:'air-home',onclick:()=>open()});
  card.innerHTML='<i class="ib" style="--c:#258eea">'+icon+'</i><span class="n">Studora Airlines<small>Tek başına veya arkadaşlarınla uç</small></span>';
  homeList.prepend(card)
}
// Sayaç sayfasındaki iki satır: çalışma odası ve uçuş (görünümü sayac.css'te).
const kisayol=(id,ad,not,ic,fn)=>{
  const b=h('button',{type:'button',class:'say-r',id,onclick:fn});
  b.innerHTML='<i class="say-ic">'+ic+'</i><span class="say-n"><b>'+ad+'</b><small>'+not+'</small></span>';
  return b
};
const oda='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.6 5.8a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0ZM19.6 5.8a2.6 2.6 0 1 1-5.2 0 2.6 2.6 0 1 1 5.2 0ZM2 13.5c.3-2.1 2.4-3.1 5-3.1s4.6 1 5 3.1c.4-2.1 2.4-3.1 5-3.1s4.7 1 5 3.1M2 13.5q5-.4 10 2.1 5-2.5 10-2.1v5.7q-5-.4-10 2-5-2.4-10-2zm10 2.1v5.6"/></svg>';
$('#p-calisma .say-ls').append(
  // Keep the room chooser accessible when its home shortcut is hidden.
  kisayol('air-rooms','Çalışma Odası','Birlikte çalış',oda,()=>$('#rm-home').click()),
  kisayol('air-open','Studora Airlines','Uçarak çalış',icon,()=>open()));
const group=h('button',{type:'button',id:'air-join',class:'bk',title:'Ortak uçuş','aria-label':'Ortak uçuş',onclick:()=>open(true)});
group.innerHTML=icon;$('#rm-mini').before(group);
document.addEventListener('change',e=>{
  const f=S?.airLive;
  if(e.target.id!=='tsub'||!f?.started||!ownsTimer(f)||S.rs===f.lesson)return;
  f.lesson=S.rs;f.title=$('#tsub').selectedOptions[0]?.textContent||lgName(S.rs);
  window.StudoraAir?.syncLesson(f);
  bridge.save(true)
});
let closeEndPrompt;
window.addEventListener('studora-air-book',()=>{
  // The flight can land while the decision is still pending.
  closeEndPrompt?.();closeEndPrompt=null
});
function controlTimer(e){
  const f=S?.airLive,button=e.target.closest?.('#tgo,#tpz');
  // Sayacı kapatılmış uçuş, ana ekrandaki sayaca karışmaz.
  if(!f||!button||f.detached)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!f.started||!ownsTimer(f))return toast('Kalkış hazırlanıyor.');
  const user=me(),id=f.id,start=S.t0,end=button.id==='tgo',paused=!!f.pauseAt;
  const current=()=>S?.airLive?.id===id&&me()===user&&S.t0===start&&S.airLive.started&&ownsTimer(S.airLive);
  async function apply(onlyTimer){
    if(!current())return;
    try{
      // The flight bundle may still be loading after a reload.
      if(!window.StudoraAir)await load();
      if(current())onlyTimer?window.StudoraAir.detach(id):window.StudoraAir.control(id,end,paused)
    }catch(err){console.error(err);toast('Uçuş sayacı güncellenemedi. Tekrar dene.')}
  }
  if(!end)return apply();
  if($('#air-timer-end'))return;
  closeEndPrompt=openSheet(close=>[
    h('div',{class:'ag',id:'air-timer-end'},[
      h('div',{class:'at'},[
        h('b',{style:'display:block;color:var(--ink);font-size:17px;margin-bottom:6px',text:'Sayacı bitir'}),
        'İki durumda da çalışma süren kaydedilir. Uçuşu bitirirsen bu uçuş için damga ve uçuş puanı alamazsın. Yalnızca sayacı kapatırsan uçuş, uçuş ekranında Devam et diyene kadar bekler.'
      ]),
      h('button',{type:'button',class:'ab red',text:'Sayacı ve uçuşu bitir',onclick:()=>{close();apply()}}),
      h('button',{type:'button',class:'ab',text:'Yalnızca sayacı kapat',onclick:()=>{close();apply(true)}})
    ]),
    h('div',{class:'ag'},h('button',{type:'button',class:'ab b',text:'Vazgeç',onclick:close}))
  ],'act')
}
window.addEventListener('click',controlTimer,true);
// The floating timer can be moved to a separate Document Picture-in-Picture window.
for(const id of ['#tgo','#tpz'])$(id).addEventListener('click',controlTimer,true);
setInterval(()=>{
  const f=S?.airLive||S?.airWait;
  if(!f){prev=null;return}
  // Sayacı kapatılmış uçuş kendiliğinden açılmaz; kullanıcı uçuş ekranından döner.
  if(f.detached){prev=f.id;return}
  if(window.StudoraAir?.background)return;
  if(me()&&f.id!==prev&&!opening){
    prev=f.id;
    if(!window.StudoraAir?.visible)open(!!f.room,true).then(()=>{
      if(!window.StudoraAir?.visible&&!window.StudoraAir?.background)prev=null
    })
  }
},750);
})();
