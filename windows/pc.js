// Windows integration only. Keep timer ownership and all study records in the app.
(() => {
'use strict';
const send = msg => window.chrome?.webview?.postMessage(msg);
const prefix = 'studora.pc.active.v1.';
const identity = () => window.studoraLocal ? 'offline' : auth?.currentUser?.uid && 'user.'+auth.currentUser.uid;
let key='', lastWrite=0, lastProgress='', previousDay='', previousTotal=null, reachedSession='';
const fields=['run','t0','pa','rs','rt','rd','timerParts','brk','brkS','brkR','tgt','tgA'];
function forget(){
  if(key)try{localStorage.removeItem(key)}catch{}
  lastWrite=0;
}
function cleanExit(){
  forget();
  key='';previousDay='';previousTotal=null;lastProgress='';reachedSession='';
  send('goal:-1:0');
}
function checkpoint(force=false){
  if(!key || !S || key!==prefix+identity())return;
  if(!S.run || S.airLive){if(lastWrite)forget();return}
  const at=Date.now();
  if(!force && at>=lastWrite && at-lastWrite<10000)return;
  const s={at,version:ver};
  for(const name of fields)if(S[name]!=null)s[name]=S[name];
  try{localStorage.setItem(key,JSON.stringify(s));lastWrite=at}catch{}
}
function recover(){
  const id=identity();if(!id || !S)return;
  key=prefix+id;
  let s;
  try{s=JSON.parse(localStorage.getItem(key))}catch{}
  // A newer server revision, a different session or a flight always takes precedence.
  if(s && !S.airLive && s.version===ver && Number.isSafeInteger(s.run) && s.run>0 &&
     Number.isSafeInteger(s.at) && s.at>=s.run && s.at<=Date.now() &&
     (!s.pa || (s.pa>=s.run && s.pa<=s.at)) &&
     ((S.run && (S.t0||S.run)===(s.t0||s.run)) || (!S.run && !window.studoraLocal && s.t0))){
    for(const name of fields){
      if(name in s) S[name]=s[name];
      else delete S[name];
    }
    S.pa=s.pa||s.at;
    if(S.brk && S.brk<=Date.now()) S.brk=S.brkS=S.brkR=0;
    save();
    setTimeout(()=>toast('Çalışman kurtarıldı. Devam Et ile sürdürebilirsin.'),600);
  }else if(s)forget();
  checkpoint(true);
  sync();
}
function notify(event){ if(!window.ODAK) send(event) }
function sync(){
  if(!key || !S)return;
  checkpoint();
  const day=today(), target=Math.max(1,Math.round((S.dg||4)*60));
  const live=S.run && (!S.rd || S.rd===day) ? Math.max(0,runMs()/60000-runSvMin()) : 0;
  const total=(Number(S.days[day])||0)+live;
  // Half-percent steps are finer than the icon can display. Avoid redundant shell work.
  const amount=total>0 ? Math.min(10000,Math.max(1,Math.floor(total*200/target)*50)) : 0;
  const status='goal:'+amount+':'+(S.run && S.pa ? 1 : 0);
  if(status!==lastProgress){send(status);lastProgress=status}
  if(previousDay===day && previousTotal<target && total>=target){
    const done=key+'.day';
    try{if(localStorage.getItem(done)!==day){notify('day-complete');localStorage.setItem(done,day)}}
    catch{notify('day-complete')}
  }
  previousDay=day;previousTotal=total;
  if(S.run && S.tgt && !S.airLive && runMs()>=S.tgt*60000){
    const session=(S.t0||S.run)+'/'+S.tgt;
    if(reachedSession!==session){reachedSession=session;notify('session-complete')}
  }
}
function command(name){
  if(!key || !S || key!==prefix+identity())return;
  if(name==='audio')return window.amb?.toggle();
  if(name==='panel')return window.tPip?.();
  if(S.airLive)return;
  if(name==='play'){
    if(S.brk)window.molaEnd?.();
    else document.getElementById(S.run?'tpz':'tgo')?.click();
  }else if(name==='break'){
    if(S.brk)return window.molaEnd?.();
    if(!S.run)return;
    let m=5;
    try{m=Number(localStorage.getItem('studora_tfbrk')??5)}catch{}
    window.molaStart?.([0,5,10,15,20].includes(m)?m:5);
  }
}
function controls(enabled){
  document.documentElement.classList.toggle('pc-auto-hide',enabled);
  lastProgress='';sync();
}
function visibility(){
  document.body?.classList.toggle('pc-sleep',document.hidden);
  if(document.hidden)checkpoint(true);
  else if(key && S){clock();cd()}
}
document.addEventListener('visibilitychange',visibility);
window.studoraPC={command,controls,checkpoint,recover,cleanExit,sync,notify};
// A local interrupted session belongs to the local profile, including on relaunch.
if(!window.studoraLocal)try{
  const active=JSON.parse(localStorage.getItem(prefix+'offline'));
  const saved=JSON.parse(localStorage.getItem('studora.windows.local.v1'));
  if(active?.run && saved?.run && (active.t0||active.run)===(saved.t0||saved.run))
    location.replace('local.html#calisma');
}catch{}
})();
