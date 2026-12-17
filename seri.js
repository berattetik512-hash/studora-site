/* Studora: sohbet serisi uyarısı ve seri kurtarma.
   - Seri bitmek üzereyken (bugün ikiniz de henüz yazmadıysanız, saat 18:00'den sonra) her arkadaş için günde bir kez haber verir.
   - Kaçırılan tek günü kurtarma: her kullanıcının ayda 3 hakkı vardır. Kurtarılan gün arkadaşlık kaydına (links/{a~b}.kept) yazılır,
     böylece seri iki tarafta da aynı görünür. Firestore kuralı listenin yalnızca birer gün büyümesine izin verir. */
(()=>{
const RIGHTS=3,WARN_HOUR=18;
const dstr=d=>d.toLocaleDateString('sv');
const dayOff=n=>{const x=new Date();x.setHours(12,0,0,0);x.setDate(x.getDate()+n);return dstr(x)};
const linkOf=o=>{try{return (FR.links||[]).find(l=>l&&l.users&&l.users.includes(o)&&l.users.includes(me()))||null}catch(e){return null}};
const keptOf=o=>{const l=linkOf(o);return Array.isArray(l&&l.kept)?l.kept.filter(x=>typeof x==='string'):[]};

/* İkinizin de yazdığı günler: mesajlardan, bu cihazda saklanan geçmişten ve kurtarılan günlerden */
function daysOf(o){const by={};
  (FR.msgs[o]||[]).forEach(m=>{const t=ms(m.t);if(!t)return;const d=dstr(new Date(t));(by[d]=by[d]||new Set()).add(m.from)});
  let saved=[];try{saved=JSON.parse(cget('days',o)||'[]')}catch(e){}
  const both=Object.keys(by).filter(d=>by[d].size>1);
  const days=new Set([...saved,...both]);if(days.size>saved.length)cset('days',o,JSON.stringify([...days].sort().slice(-1000)));
  keptOf(o).forEach(d=>days.add(d));
  const todayBy=by[dayOff(0)]||new Set();
  return {days,iWrote:todayBy.has(me()),theyWrote:todayBy.has(o)}}
function runFrom(days,start){const x=new Date(start+'T12:00:00');let n=0;while(days.has(dstr(x))){n++;x.setDate(x.getDate()-1)}return n}

/* Serinin durumu: n gün, bugün tamam mı, tehlikede mi, dün kaçtıysa kurtarılabilir mi */
function info(o){const {days,iWrote,theyWrote}=daysOf(o),t0=dayOff(0),t1=dayOff(-1),t2=dayOff(-2);
  const doneToday=days.has(t0),aliveYday=days.has(t1);
  const n=doneToday?runFrom(days,t0):aliveYday?runFrom(days,t1):0;
  const broken=!aliveYday&&days.has(t2)?runFrom(days,t2):0;   /* yalnızca dün kaçtıysa, bugün kurtarılabilir */
  return {n,doneToday,atRisk:n>0&&!doneToday,broken,iWrote,theyWrote}}
window.streakInfo=info;
streakFor=function(o){return info(o).n};

/* Kurtarma hakkı: ayda 3, kullanıcı verisinde tutulur (S.srk = {m:'2026-12', u:kullanılan}) */
const month=()=>dayOff(0).slice(0,7);
function rightsLeft(){const r=(S&&S.srk)||{};return r.m===month()?Math.max(0,RIGHTS-(+r.u||0)):RIGHTS}
window.streakRightsLeft=rightsLeft;
let busy=false;
async function rescue(o){if(busy)return;const st=info(o);if(!st.broken)return toast('Kurtarılacak bir seri yok');
  if(rightsLeft()<=0)return toast('Bu ayki 3 kurtarma hakkını kullandın. Haklar ayın 1\'inde yenilenir.');
  busy=true;const day=dayOff(-1),kept=keptOf(o);
  try{
    if(!kept.includes(day))await db.collection('links').doc(lid(o)).update({kept:[...kept,day].sort().slice(-120)});
    const r=S.srk&&S.srk.m===month()?S.srk:{m:month(),u:0};S.srk={m:r.m,u:(+r.u||0)+1};save();
    const l=linkOf(o);if(l)l.kept=[...new Set([...kept,day])];
    toast(nameOf(o)+' ile '+(st.broken+1)+' günlük serin kurtarıldı · '+rightsLeft()+' hakkın kaldı');
    try{navigator.vibrate&&navigator.vibrate([15,40,25])}catch(e){}
    paint()
  }catch(e){toast('Seri kurtarılamadı. İnternetini kontrol edip tekrar dene.')}
  busy=false}
function askRescue(o){const st=info(o),left=rightsLeft();
  openSheet(close=>[h('div',{class:'sr-sheet'},[
    h('div',{class:'sr-ic','aria-hidden':'true'}),
    h('b',{class:'sr-t',text:nameOf(o)+' ile '+st.broken+' günlük serin dün bozuldu'}),
    h('p',{class:'mut',text:'Bir kurtarma hakkı kullanırsan dünkü gün sayılır ve seri iki taraf için de devam eder. Bugün ikiniz de yazınca seri büyümeye devam eder.'}),
    h('div',{class:'sr-left'},[...Array(RIGHTS)].map((_,i)=>h('i',{class:i<left?'on':''}))),
    h('small',{class:'mut',text:left?'Bu ay '+left+' hakkın var. Haklar her ayın 1\'inde 3\'e yenilenir.':'Bu ayki hakların bitti. Ayın 1\'inde yenilenir.'}),
    h('button',Object.assign({type:'button',class:'btn',text:'Seriyi kurtar',onclick:()=>{close();rescue(o)}},left?{}:{disabled:''})),
    h('button',{type:'button',class:'tb',text:'Vazgeç',onclick:close})])])}

/* Sohbet başlığı: seri tehlikedeyse veya kurtarılabilirse küçük bir uyarı */
function chip(o){const st=info(o);
  if(st.broken&&!st.n)return h('button',{type:'button',class:'sr-chip save',onclick:e=>{e.stopPropagation();askRescue(o)}},[h('i',{'aria-hidden':'true'}),'Seriyi kurtar · '+rightsLeft()+' hak']);
  if(st.atRisk&&new Date().getHours()>=WARN_HOUR)return h('span',{class:'sr-chip risk',title:'Gece yarısına kadar ikiniz de yazmazsanız seri biter'},[h('i',{'aria-hidden':'true'}),hoursLeft()+' sa içinde bitiyor']);
  return null}
const hoursLeft=()=>{const x=new Date(),m=new Date(x);m.setHours(24,0,0,0);return Math.max(1,Math.ceil((m-x)/3600000))};
function paint(){
  try{const o=FR.with,t=$('#chat-t');if(o&&!FR.groupWith&&t&&location.hash==='#sohbet'){t.querySelectorAll('.sr-chip').forEach(e=>e.remove());const c=chip(o);if(c)(t.querySelector('.chd .n')||t).append(c)}}catch(e){}
  try{document.querySelectorAll('#ms-list .row[data-ck]').forEach(r=>{const o=r.dataset.ck;if(!o||o.startsWith('g:'))return;r.querySelectorAll('.sr-mark').forEach(e=>e.remove());
    const st=info(o);let m=null;
    if(st.broken&&!st.n)m=h('span',{class:'sr-mark save',text:'Kurtar'});
    else if(st.atRisk&&new Date().getHours()>=WARN_HOUR)m=h('span',{class:'sr-mark risk',text:st.n+' gün · bitiyor'});
    if(m){const n=r.querySelector('.n b');(n||r).append(m)}})}catch(e){}}

/* Günde bir kez, arkadaş başına: uygulama içi haber + (izin varsa) sistem bildirimi */
function warn(){if(typeof FR==='undefined'||!FR.links||!S)return;
  const now=new Date();if(now.getHours()<WARN_HOUR)return;const key='stu.srw.'+me()+'.'+dayOff(0);
  let done={};try{done=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
  const list=(typeof friends==='function'?friends():[]).map(o=>[o,info(o)]).filter(([o,st])=>st.atRisk&&st.n>=2&&!done[o]);
  if(!list.length)return;
  list.forEach(([o])=>done[o]=1);try{localStorage.setItem(key,JSON.stringify(done))}catch(e){}
  const [o,st]=list.sort((a,b)=>b[1].n-a[1].n)[0],left=hoursLeft();
  const who=st.iWrote?nameOf(o)+' henüz yazmadı':st.theyWrote?nameOf(o)+' yazdı, sıra sende':'ikiniz de henüz yazmadınız';
  const more=list.length>1?' ('+(list.length-1)+' seri daha)':'';
  toast(nameOf(o)+' ile '+st.n+' günlük serin '+left+' saat içinde bitiyor: '+who+more);
  try{if(typeof notify==='function')notify('Sohbet serin bitmek üzere',nameOf(o)+' ile '+st.n+' günlük seri, gece yarısına '+left+' saat kaldı. '+who+'.','studora-seri')}catch(e){}}

/* Kurtarılabilir seri varsa Mesajlar açılınca bir kez hatırlat */
function remind(){if(location.hash!=='#mesajlar'||typeof friends!=='function')return;const key='stu.srr.'+me()+'.'+dayOff(0);
  try{if(localStorage.getItem(key))return}catch(e){}
  const b=friends().map(o=>[o,info(o)]).filter(([o,st])=>st.broken&&!st.n).sort((a,b)=>b[1].broken-a[1].broken)[0];
  if(!b)return;try{localStorage.setItem(key,'1')}catch(e){}
  toast(nameOf(b[0])+' ile '+b[1].broken+' günlük serin dün bozuldu. Sohbete girip kurtarabilirsin ('+rightsLeft()+' hak).')}

const w=setInterval(()=>{if(typeof S==='undefined'||!S||typeof FR==='undefined')return;clearInterval(w);
  if(typeof drawList==='function'){const d=drawList;drawList=function(){const r=d.apply(this,arguments);try{paint()}catch(e){}return r}}
  if(typeof chatHead==='function'){const c=chatHead;chatHead=function(){const r=c.apply(this,arguments);try{paint()}catch(e){}return r}}
  addEventListener('hashchange',()=>setTimeout(()=>{paint();remind()},300));
  setInterval(()=>{warn();paint()},60000);setTimeout(()=>{warn();paint();remind()},8000)},500);
})();
