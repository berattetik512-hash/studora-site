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
const stamps=asset('air/stamps.js?v=4','StudoraAirStamps');
async function catalog(){
  const [result]=await Promise.all([data(),stamps()]);
  return result
}
function load(){
  if(loading)return loading;
  const sheet=document.createElement('link');
  sheet.rel='stylesheet';sheet.href='air/air.css?v=13';document.head.append(sheet);
  loading=catalog().then(()=>Promise.all(['vector','terrain','globe','arrival','flight'].map(file=>new Promise((ok,no)=>{
    const script=document.createElement('script');
    script.src='air/'+file+'.js?v='+({flight:18,globe:13,arrival:1,terrain:1,vector:2}[file]);script.async=false;script.onload=ok;script.onerror=file==='terrain'?ok:no;
    document.head.append(script);
  })))).catch(e=>{loading=null;throw e});
  return loading;
}
const ref=id=>db.collection('rooms').doc(id).collection('air').doc('current');
const receipt=()=>db.collection('airTimers').doc(me());
const stamp=()=>firebase.firestore.FieldValue.serverTimestamp();
const state=s=>s.exists?s.data():null;
const ownsTimer=f=>S.run&&S.t0===(f.timerStart||f.at);
const bridge={
  catalog,
  get user(){return me()},get name(){return dec(me())||S.u},label:dec,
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
    const previous=state(await tx.get(doc)),before=previous?.crew?.[me()];
    const value=fn(previous),after=value?.crew?.[me()];
    if(after&&(!before||(!before.joinedAt&&after.joinedAt)))estimateAfter=Date.now();
    if(value===null)tx.delete(doc);else tx.set(doc,value)
  })},
  proof(f){return receipt().set({id:f.id,route:f.route,at:stamp()})},
  cancelProof(id){const doc=receipt();return db.runTransaction(async tx=>{
    if(state(await tx.get(doc))?.id===id)tx.delete(doc)
  })},
  async reward(f){
    const c={k:'flight:'+f.id,y:'flight',a:25},paid=await spClaim(c);
    SPX.CL.add(c.k);spCache();
    if(paid&&!SPX.tx.some(t=>t.k===c.k))SPX.tx.unshift({...c,d:today()});
    spDraw();return true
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
  finish(f,at,completed){
    if(!ownsTimer(f))return 0;
    window.dispatchEvent(new Event('studora-air-stop'));
    S.pa=at;S.rbrk=0;S.pillOff=false;
    const minutes=Math.max(0,Math.round((at-f.at-(f.pausedMs||0))/60000));
    if(f.room)room.end(f.room,f.sameRoomTimer?Math.min(1440,Math.round(runMs()/60000)):minutes);
    else if(S.room){
      if(completed)room.presence(S.room);
      else room.end(S.room,Math.min(1440,Math.round(runMs()/60000)))
    }
    if(completed){
      S.airPause=at;
      rollDay();render();
      if(document.hidden&&typeof notify==='function')notify('Sayaç durduruldu','Uçuş tamamlandı. Aynı derste kaldığın yerden devam edebilirsin.','studora-air-'+f.id)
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
const homeList=$('#p-home .grp.ic:not(#resume)');
if(homeList&&!$('#air-home')){
  const card=h('button',{type:'button',class:'row',id:'air-home',onclick:()=>open()});
  card.innerHTML='<i class="ib" style="--c:#258eea">'+icon+'</i><span class="n">Studora Airlines<small>Tek başına veya arkadaşlarınla uç</small></span>';
  homeList.prepend(card)
}
const launch=h('button',{type:'button',id:'air-open',onclick:()=>open()});
launch.innerHTML=icon+'<span>Studora Airlines</span><span style="margin-left:auto;font-size:21px">›</span>';
launch.style.cssText='display:flex;align-items:center;gap:11px;width:100%;margin-top:12px;padding:13px 17px;border-radius:18px;color:var(--ink,inherit);background:var(--card);border:1px solid var(--sep);font-size:16px;font-weight:650';
launch.firstChild.style.color='var(--blue)';
$('#clock').closest('.card').after(launch);
// Keep the room chooser accessible when its home shortcut is hidden.
const rooms=h('button',{type:'button',class:'row',id:'air-rooms',onclick:()=>$('#rm-home').click()});
rooms.innerHTML='<span>Çalışma Odası</span><span style="margin-left:auto" aria-hidden="true">›</span>';
$('#tsub').closest('.grp')?.append(rooms);
const group=h('button',{type:'button',id:'air-join',class:'bk',title:'Ortak uçuş','aria-label':'Ortak uçuş',onclick:()=>open(true)});
group.innerHTML=icon;$('#rm-mini').before(group);
document.addEventListener('change',e=>{
  const f=S?.airLive;
  if(e.target.id!=='tsub'||!f?.started||!ownsTimer(f)||S.rs===f.lesson)return;
  f.lesson=S.rs;f.title=$('#tsub').selectedOptions[0]?.textContent||lgName(S.rs);
  window.StudoraAir?.syncLesson(f);
  bridge.save(true)
});
// A reload can leave the stopwatch available before the lazy flight bundle is ready.
async function controlTimer(e){
  const f=S?.airLive,button=e.target.closest?.('#tgo,#tpz');
  if(!f||!button)return;
  e.preventDefault();e.stopImmediatePropagation();
  if(!f.started||!ownsTimer(f))return toast('Kalkış hazırlanıyor.');
  const user=me(),end=button.id==='tgo',paused=!!f.pauseAt;
  try{
    if(!window.StudoraAir)await load();
    if(user!==me()||S?.airLive?.id!==f.id||!ownsTimer(f))return;
    window.StudoraAir.control(f.id,end,paused)
  }catch(err){console.error(err);toast('Uçuş sayacı güncellenemedi. Tekrar dene.')}
}
window.addEventListener('click',controlTimer,true);
// The floating timer can be moved to a separate Document Picture-in-Picture window.
for(const id of ['#tgo','#tpz'])$(id).addEventListener('click',controlTimer,true);
setInterval(()=>{
  const f=S?.airLive||S?.airWait;
  if(!f){prev=null;return}
  if(window.StudoraAir?.background)return;
  if(me()&&f.id!==prev&&!opening){
    prev=f.id;
    if(!window.StudoraAir?.visible)open(!!f.room,true).then(()=>{
      if(!window.StudoraAir?.visible&&!window.StudoraAir?.background)prev=null
    })
  }
},750);
})();
