/* Çalışma odaları
   - Oda kur (herkese açık / gizli), listeden katıl, arkadaşı davet et
   - Her üyenin kronometre durumu (çalışıyor / mola / hazırlık) üstte küçük bir şeritte görünür
   - Kronometre başlat / duraklat / bitir ve 30 dk, 1-12 saat eşikleri odanın sohbetine otomatik yazılır
   - Kurucu üyeleri çıkarabilir (çıkarılan kişi tekrar katılamaz), temayı değiştirebilir, odayı silebilir
   Veri: rooms/{oda}, rooms/{oda}/pres/{kişi}, rooms/{oda}/msgs/{mesaj}, roomInv/{oda~kişi}
   Oda kodu: rooms/{oda}.code (5 hane) + roomCodes/{kod}={rid}; koda katılırken joinReq/{ben}={code,t} yazılır (hız sınırlı, 10 dk geçerli)
   Kronometre, uygulamadaki ana sayaçla aynıdır (S.run / S.pa); oda yalnızca S.room ile ona bağlanır. */
(()=>{
const el=s=>{const t=document.createElement('template');t.innerHTML=s.trim();return t.content.firstChild};
const roomIcon=window.roomIcon=name=>{
  const shapes={
    play:'<path d="M7 5.6a1.3 1.3 0 0 1 2-1.1l10 6.4a1.3 1.3 0 0 1 0 2.2L9 19.5a1.3 1.3 0 0 1-2-1.1Z" fill="currentColor"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
    break:'<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h1.5a3 3 0 0 1 0 6H17M7 3v2M12 3v2"/>',
    goal:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    done:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12 2.7 2.7L16.5 9"/>',
    pomo:'<path d="M12 2.5a9.5 9.5 0 1 1-9.5 9.5M12 6v6l4 2M3.2 8.4l.1-.2M5.3 5.3l.2-.2M8.4 3.2l.2-.1"/>',
    watch:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4M12 2v4M18 8l2-2M12 14l3-3"/>'
  };
  return el('<svg class="room-icon ri-'+name+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+shapes[name]+'</svg>');
};
const RM={mine:[],pub:[],inv:[],ready:false,pubAt:0,liveAt:0,cur:null,sub:null,room:null,pres:{},msgs:[],older:[],cursor:null,ocur:null,more:false,moreSet:false,lo:false,un:[],gun:[],lun:[],live:{},want:'',invFirst:true,n:0,sheetDraw:null,stick:true,loading:{},listOn:false,reply:null,edit:null};
const rooms=()=>db.collection('rooms'),rdoc=id=>rooms().doc(id),rcol=(id,c)=>rdoc(id).collection(c);
const FV=()=>firebase.firestore.FieldValue;
/* katılma: üyelik + katılma zamanı (jt). Sonradan katılan, o andan önceki mesajları göremez (kurallar da bunu zorlar) */
const JOIN=()=>({members:FV().arrayUnion(me()),['jt.'+me()]:FV().serverTimestamp()});
/* oda kodu: 5 haneli (10000-99999) ve benzersiz; çakışırsa kurallar yazıyı reddeder, yeni kodla yeniden denenir */
const codeNew=()=>String(10000+Math.floor(Math.random()*90000));
/* mesaj sorgusu: katılma zamanı varsa yalnızca ondan sonrası */
const msgQ=id=>{const q=rcol(id,'msgs');return RM.jt?q.where('t','>=',RM.jt):q};
/* HB: çalışırken durum tazeleme sinyali (sn). Üyenin durumu sinyale değil SAYACINA göre gösterilir: sayacı çalışıyorsa
   telefonu kilitli ya da uygulama arkada olsa da "çalışıyor" görünür (süre başlangıç anından hesaplanır); duraklattıysa "durdu",
   bitirdiyse "hazırlık". GONE: bu kadar süre hiç sinyal gelmezse (unutulmuş sayaç) 'hazırlık' sayılır.
   HB'yi küçültmek Firestore okuma/yazmasını artırır. */
const HB=60,GONE=16*3600000,MLIM=60;
const MSL=[30,60,120,180,240,300,360,420,480,540,600,660,720];
const p2=n=>String(n).padStart(2,'0');
const clk=s=>{s=Math.max(0,Math.floor(s));const hh=Math.floor(s/3600),m=Math.floor(s/60)%60,x=s%60;return hh?hh+':'+p2(m)+':'+p2(x):p2(m)+':'+p2(x)};
const msTxt=m=>m<60?m+' dakika':(m/60)+' saat';
const clip=(s,n)=>{s=String(s||'');return s.length>n?s.slice(0,n-1)+'…':s};
const subName=sid=>{try{return sid?lgName(sid):''}catch(e){return ''}};
const hm=t=>{const d=new Date(t);return p2(d.getHours())+':'+p2(d.getMinutes())};
const isOwner=r=>!!r&&r.owner===me();
/* yönetici: kurucu tarafından atanan üyeler (rooms/{oda}.admins). Üye çıkarma, kodu açıp kapatma, davet, başkalarının mesajını silme yetkileri vardır. */
const isAd=(r,u)=>!!r&&(r.admins||[]).includes(u)&&(r.members||[]).includes(u)&&u!==r.owner;
const isAdmin=r=>!!r&&(r.owner===me()||isAd(r,me()));
const toTs=d=>d.data?d.data({serverTimestamps:'estimate'}):{};
const pageEl=()=>$('#p-oda');
const LK=()=>'stu.'+me()+'.lastRoom';
const lastGet=()=>{try{return localStorage.getItem(LK())||''}catch(e){return''}};
const lastSet=id=>{try{id?localStorage.setItem(LK(),id):localStorage.removeItem(LK())}catch(e){}};
const EMOJ=['❤️','👍','😂','😮','😢','🔥'];
const rbrief=m=>String(m.text||(m.image?'📷 Fotoğraf':'')).slice(0,80);

/* ---------- Sayfalar ---------- */
const listPg=el(`<div class="pg hide" id="p-odalar"><div class="nb"><button class="bk" data-g="home"><i data-i="back" style="width:20px;height:20px;display:block"></i>Ana Sayfa</button><span class="nt">Çalışma Odaları</span><button class="tb" id="rl-new">＋ Oda Kur</button></div><div class="in">
  <h1 class="lt">Çalışma Odaları</h1>
  <div class="mut sm" style="padding:0 2px 6px">Arkadaşlarınla birlikte çalış: herkesin kronometresi ve çalışma durumu odada görünür.</div>
  <div id="rl"></div></div></div>`);
const roomPg=el(`<div class="pg hide" id="p-oda"><div class="nb"><button class="bk" data-g="odalar" aria-label="Odalara dön"><i data-i="back" style="width:24px;height:24px;display:block"></i></button><button type="button" id="rm-title" aria-label="Oda bilgisi"></button><button class="bk" id="rm-mini" aria-label="Mini pencere" title="Mini pencere: küçült ve sabitle"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:24px;height:24px"><rect x="3" y="5" width="18" height="14" rx="2.5"/><rect x="12" y="11" width="6.5" height="5.5" rx="1.2" fill="currentColor"/></svg></button><button class="bk" id="rm-menu" aria-label="Oda menüsü"><svg viewBox="0 0 24 24" width="25" height="25" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true" style="width:25px;height:25px"><circle cx="12" cy="12" r="9"/><path d="M12 11v5.5M12 7.6v.1"/></svg></button></div>
  <div class="rm-top"><div id="rm-strip" class="rm-strip"></div><div id="rm-me" class="rm-me"></div></div>
  <div class="in"><div id="rm-chat"></div>
  <div class="cbar"><div class="rm-typ" id="rm-typ"></div><div class="rm-quick" id="rm-quick"></div><div class="cpill"><input id="rm-in" class="fin" maxlength="500" placeholder="Mesaj yaz…" autocomplete="off" aria-label="Mesaj"><button class="qc" id="rm-go" type="button">Gönder</button></div></div></div></div>`);
$('#app .nav').before(listPg,roomPg);
$$('#p-odalar [data-i],#p-oda [data-i]').forEach(e=>e.innerHTML=svg(e.dataset.i));
PG.push('odalar','oda');DEEP.push('odalar','oda');

/* ---------- Ana ekran satırı ---------- */
{const grp=$('#p-home .in .grp.ic:not(#resume)'),row=el(`<button class="row" id="rm-home" type="button"><i class="ib" style="--c:#0d9488"></i><span class="n">Çalışma Odası<small>Birlikte çalış, kronometreler görünsün</small></span><b class="rm-bd" hidden></b><i class="ch"></i></button>`);
  row.querySelector('.ib').innerHTML=svg('users');row.querySelector('.ch').innerHTML=svg('chev');
  if(grp)grp.prepend(row);
  /* Son açık oda varsa seçim sorulmadan doğrudan o odaya girilir (odalar listesine odanın geri okuyla gidilir) */
  row.onclick=()=>{const id=RM.cur||lastGet();if(id){if(!RM.ready||RM.mine.some(r=>r.id===id))return openRoom(id);lastSet('')}
    openSheet(close=>[h('div',{class:'gl',text:'Çalışma Odası'}),
    h('div',{class:'rm-two'},[
      h('button',{type:'button',class:'rm-big',onclick:()=>{close();setTimeout(createSheet,250)}},[h('span',{class:'e',text:'＋'}),h('b',{text:'Oda Kur'}),h('small',{text:'Herkese açık ya da gizli'})]),
      h('button',{type:'button',class:'rm-big',onclick:()=>{close();setTimeout(()=>go('odalar'),200)}},[h('span',{class:'e',text:'🚪'}),h('b',{text:'Odalar'}),h('small',{text:'Katıl, davetlerin'})])]),
    h('button',{class:'ab b mt',text:'Kapat',onclick:close})])}}
function homeBadge(){const b=$('#rm-home .rm-bd');if(!b)return;b.textContent=RM.inv.length;b.hidden=!RM.inv.length}

/* ---------- Profil bilgisi ---------- */
let rdT=0;
window.refreshRoomProfiles=()=>{if(RM.sub&&location.hash==="#oda")redraw()};
function redraw(){clearTimeout(rdT);rdT=setTimeout(()=>{if(RM.listOn)drawList();if(RM.sub&&location.hash==='#oda'){renderTop();renderChat()}},80)}
function loadProf(u){if(!u||FR.prof[u]||RM.loading[u])return;RM.loading[u]=1;
  getC(db.collection('profiles').doc(u),'p.'+u).then(s=>{FR.prof[u]=s.exists?s.data():{}}).catch(()=>{}).finally(()=>{delete RM.loading[u];redraw()})}

document.head.append(h('style',{text:'.rm-p.lost{opacity:.55}'}));

/* ---------- Mesaj ve durum yazma ---------- */
function post(rid,d){if(!rid||!auth.currentUser)return Promise.resolve();return rcol(rid,'msgs').add({from:me(),text:'',t:stamp(),exp:EXP(),...d}).catch(()=>{})}
function pushPres(rid,idle){if(!rid||!S||!auth.currentUser)return;
  RM.hbAt=Date.now();
  const on=!idle&&!!S.run&&S.room===rid,el0=on?Math.max(0,Math.floor(((S.pa||Date.now())-S.run)/1000)):0;
  rcol(rid,'pres').doc(me()).set({st:on?(S.pa?'pause':'run'):'idle',run:on?S.run:0,el:Math.min(90000,el0),sub:on?(S.pa&&S.rbrk?'~brk':String(S.rs||'').slice(0,24)):(idle==='away'?'~away':''),td:Math.min(1440,tMin(today())),tn:Math.min(500,tNum(today())),at:stamp()}).catch(()=>{})}

/* ---------- Kronometre köprüsü ---------- */
/* Ana sayacın Başlat/Bitir/Duraklat düğmelerine yapılan her dokunuş (ana sayfadan ya da odadan) odaya yansır. */
document.addEventListener('click',e=>{
  if(!S||!e.target.closest)return;
  const g=e.target.closest('#tgo'),z=e.target.closest('#tpz');if(!g&&!z)return;
  const pre={run:S.run,pa:S.pa,room:S.room||'',want:RM.want,nb:RM.nextBrk};RM.want='';RM.nextBrk=0;
  setTimeout(()=>{
    if(g){
      if(pre.run&&!S.run&&pre.room){const m=Math.round(((pre.pa||Date.now())-pre.run)/60000);
        post(pre.room,{k:'stop',m:Math.min(1440,Math.max(0,m))});S.room='';S.rmil=0;S.rbrk=0;save();pushPres(pre.room,true)}
      else if(!pre.run&&S.run&&pre.want){S.room=pre.want;S.rmil=0;save();post(pre.want,{k:'start',sub:String(S.rs||'').slice(0,24)});pushPres(pre.want)}
    }else if(pre.run&&S.run&&pre.room){const brk=!!(S.pa&&(pre.nb||S.brk));S.rbrk=brk?1:0;save();post(pre.room,{k:S.pa?'pause':'resume',...(brk?{text:'brk'}:{})});pushPres(pre.room)}   /* Duraklat = yalnızca duraklatma; mola için ayrı düğme */
    renderMe(true);renderTop()},0)},true);
/* sayaç zaten duraklatılmışken mola seçilirse düğme tıklaması olmaz; mola.js burayı çağırır */
document.addEventListener('change',e=>{
  if(e.target.id==='tsub'&&S&&S.run&&S.room){
    pushPres(S.room);renderMe(false);renderTop();
  }
});
window.rmBreak=()=>{if(!S||!S.run||!S.room)return;S.rbrk=1;save();post(S.room,{k:'pause',text:'brk'});pushPres(S.room);renderMe(true);renderTop()};
function attach(){const id=RM.cur;if(!S||!S.run||!id)return;
  const old=S.room;if(old&&old!==id)pushPres(old,true);
  S.room=id;const mins=Math.floor(((S.pa||Date.now())-S.run)/60000);S.rmil=MSL.filter(x=>x<=mins).pop()||0;save();
  post(id,{k:'start',sub:String(S.rs||'').slice(0,24)});pushPres(id);renderMe(true);renderTop()}

/* ---------- Saniyelik döngü: eşik mesajları, kalp atışı ---------- */
function tick(){
  if(!S||!auth||!auth.currentUser)return;
  RM.n++;
  if(S.room&&RM.ready&&!RM.mine.some(r=>r.id===S.room)){S.room='';S.rmil=0;save()}
  if(S.rbrk&&(!S.pa||!S.run)){S.rbrk=0;save()}
  if(S.room&&!S.run){const r=S.room;S.room='';S.rmil=0;save();pushPres(r,true)}
  if(S.room&&S.run&&!S.pa){
    const mins=Math.floor((Date.now()-S.run)/60000),last=+S.rmil||0,next=MSL.filter(x=>x>last&&x<=mins).pop();
    if(next){S.rmil=next;save();post(S.room,{k:'ms',m:next,sub:String(S.rs||'').slice(0,24)});pushPres(S.room)}}
  beat();
  if(RM.listOn&&location.hash==='#odalar')liveSubs();
  if(RM.sub&&location.hash==='#oda'&&!document.hidden)tickUI()}
setInterval(tick,1000);
/* Kalp atışı saat farkına bakar, sayaç tikine değil: arka plan sekmesinde tarayıcı zamanlayıcıyı dakikada bire düşürür. */
function beat(){if(!S||!auth||!auth.currentUser||!S.room||!S.run||Date.now()-(RM.hbAt||0)<HB*1000)return;
  const r=(RM.mine||[]).find(x=>x.id===S.room);if(r&&(r.members||[]).length<2)return;   /* odada başka kimse yoksa yazmaya gerek yok */
  pushPres(S.room)}
/* arka plan sekmesinde sayfa zamanlayıcıları yavaşlar; Worker zamanlayıcısı yavaşlamaz */
try{new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),5000)'],{type:'text/javascript'}))).onmessage=beat}catch(e){}
/* sayfa / uygulama kapanınca odadakiler seni "çalışıyor" görmez ("ayrıldı"); telefon kilitlenince ya da ekran kapanınca durum değişmez.
   Geri gelinince durum hemen tazelenir. */
addEventListener('pagehide',()=>{RM.unloading=true});
addEventListener('pageshow',()=>{RM.unloading=false});
addEventListener('pagehide',()=>{if(S&&auth&&auth.currentUser&&S.room&&S.run)pushPres(S.room,'away')});
addEventListener('pageshow',e=>{if(e.persisted){RM.hbAt=0;beat()}});
/* sunucu saatine göre "şimdi": cihaz saati yanlış olsa da durumlar doğru görünür */
const srvNow=()=>Date.now()-(RM.off||0);
/* uygulamaya geri dönülünce durum hemen tazelenir (en fazla dakikada bir yazı) */
document.addEventListener('visibilitychange',()=>{if(document.hidden||!S||!auth||!auth.currentUser)return;
  if(S.room&&S.run&&Date.now()-(RM.hbAt||0)>=10000)pushPres(S.room);
  if(RM.sub&&location.hash==='#oda')renderTop()});

/* ---------- Üye durumu ---------- */
function presOf(u){
  if(u===me()){const on=!!S.run&&S.room===RM.cur;return{brk:on&&!!S.pa&&!!S.rbrk,st:on?(S.pa?'pause':'run'):'idle',sec:on?Math.max(0,((S.pa||Date.now())-S.run)/1000):0,td:tMin(today()),tn:tNum(today()),sub:on?S.rs:'',base:on?Math.floor(Math.max(0,((S.pa||Date.now())-S.run)/1000)/60):0}}
  const p=RM.pres[u];if(!p)return{st:'idle',sec:0,td:0,sub:'',base:0};
  const at=ms(p.at),fresh=new Date(at).toDateString()===new Date().toDateString(),td=fresh?(p.td||0):0,tn=fresh?(p.tn||0):0;
  const age=Math.max(0,srvNow()-at);
  if(p.st!=='idle'&&age>GONE)return{st:'idle',sec:0,td,tn,sub:'',base:0};
  /* çalışıyorsa süre = son yazıdaki süre + o yazıdan beri geçen (sunucu saatiyle); sinyal eski olsa da doğru kalır */
  const sec=p.st==='run'?(p.el||0)+age/1000:(p.el||0),brk=p.st==='pause'&&p.sub==='~brk';
  if(p.st==='idle'&&p.sub==='~away')return{st:'idle',away:1,sec:0,td,tn,sub:'',base:0};
  return{brk,st:p.st,sec,td,tn,sub:brk?'':(p.sub||''),base:p.st==='idle'?0:Math.floor((p.el||0)/60)}}
/* bugün toplam dakika: yayınlanan değerden, o andan beri geçen çalışma süresi ayarlanır */
function todayMin(u,p){if(u===me())return p.td;if(p.st==='run')return Math.max(0,p.td-p.base+Math.floor(p.sec/60));return p.td}
const stText=p=>p.st==='run'?clk(p.sec):p.st==='pause'?(p.brk?'mola ':'durdu ')+clk(p.sec):p.away?'uygulamada değil':'hazırlık';
const members=r=>[...new Set([r.owner,...(r.members||[])])];

/* ---------- Oda sayfası ---------- */
function applyTheme(){const p=pageEl(),r=RM.room;if(!p||!r)return;
  p.style.backgroundColor='#101014';p.style.backgroundImage='linear-gradient(rgba(0,0,0,.28),rgba(0,0,0,.38)),url("'+groupThemeUrl(r.theme)+'")';
  p.style.backgroundPosition='center';p.style.backgroundSize='cover';p.style.backgroundRepeat='no-repeat';p.style.backgroundAttachment='fixed'}
function render(){applyTheme();renderTop();renderMe(true);renderChat();renderQuick()}
function renderTop(){const r=RM.room;if(!r)return;
  const mem=members(r);mem.forEach(loadProf);
  const rows=mem.map(u=>({u,p:presOf(u)})),ord={run:0,pause:1,lost:2,idle:3};
  rows.sort((a,b)=>(ord[a.p.st]-ord[b.p.st])||(a.u===me()?-1:b.u===me()?1:0)||nameOf(a.u).localeCompare(nameOf(b.u),'tr'));
  const strip=$('#rm-strip');
  strip.replaceChildren(...rows.map(({u,p})=>{
    const b=h('button',{type:'button',class:'rm-p '+p.st,'aria-label':nameOf(u)+', '+stText(p),onclick:()=>profileSheet(u)},[
      h('span',{class:'rm-av'},[avatar(u,34,false)]),h('b',{class:'rm-pn',text:u===me()?'Sen':clip(nameOf(u),9)}),h('small',{class:'rm-pt',text:stText(p)})]);
    b._u=u;return b}));
  const sh=r.vis==='priv'?'🔒':'🌐';
  $('#rm-title').replaceChildren(h('b',{text:sh+' '+clip(r.name,26)}),h('small',{id:'rm-sum',text:''}));
  sum()}
function sum(){const r=RM.room,e=$('#rm-sum');if(!r||!e)return;let run=0,tot=0;
  members(r).forEach(u=>{const p=presOf(u);if(p.st==='run')run++;tot+=todayMin(u,p)});
  e.textContent=(run?'● '+run+' çalışıyor · ':'')+members(r).length+' üye'+(tot?' · bugün '+fmtT(tot):'');e.classList.toggle('on',!!run)}
function tickUI(){
  $$('#rm-strip .rm-p').forEach(b=>{const p=presOf(b._u),t=b.querySelector('.rm-pt'),x=stText(p);if(t&&t.textContent!==x)t.textContent=x;if(!b.classList.contains(p.st)){b.className='rm-p '+p.st}});
  sum();renderMe(false);typUpd()}

/* kendi kronometre paneli */
function renderMe(force){
  const box=$('#rm-me');if(!box||!RM.room||!S)return;
  const on=!!S.run,here=S.room===RM.cur,key=(on?(S.pa?(S.rbrk?'b':'p'):'r'):'i')+(on&&!here?'x':'');
  if(box._k!==key||force){
    box._k=key;
    const clock=h('b',{class:'rm-c',id:'rm-c',text:'00:00'}),st=h('small',{class:'rm-cs',id:'rm-cs'});
    let ctl=[];
    let sel;
    if(!on||here){
      sel=h('select',{class:'rm-sel','aria-label':'Ders'},[...$('#tsub').options].map(o=>h('option',{value:o.value,text:o.text})));sel.value=$('#tsub').value;
      sel.onchange=()=>{
        const ts=$('#tsub');ts.value=sel.value;ts.dispatchEvent(new Event('change',{bubbles:true}));
      };
    }
    if(!on){   /* odada seçilen ders, ana sayaç (yüzen pencere dahil) nereden başlatılırsa başlatılsın geçerli olur */
      ctl=[sel,h('button',{type:'button',class:'rm-b go',text:'Başlat',onclick:()=>{$('#tsub').value=sel.value;RM.want=RM.cur;$('#tgo').click()}})];
    }else if(!here){
      ctl=[h('button',{type:'button',class:'rm-b go',text:'Bu odaya bağla',onclick:attach}),h('button',{type:'button',class:'rm-b stop',text:'Bitir',onclick:()=>$('#tgo').click()})];
    }else{
      ctl=[h('button',{type:'button',class:'rm-b '+(S.pa?'go':'pz'),text:S.pa?'Devam':'Duraklat',onclick:()=>$('#tpz').click()}),
        ...(S.pa&&S.rbrk?[]:[h('button',{type:'button',class:'rm-b br',text:'Mola',onclick:goBreak})]),
        h('button',{type:'button',class:'rm-b stop',text:'Bitir',onclick:()=>$('#tgo').click()})];
    }
    for(const btn of ctl)if(btn.tagName==='BUTTON'){
      const icon=btn.classList.contains('go')?(here||!on?'play':null):btn.classList.contains('br')?'break':btn.classList.contains('pz')?'pause':'stop';
      if(icon)btn.prepend(roomIcon(icon));
    }
    box.replaceChildren(h('div',{class:'rm-cl'},on&&here?[clock,st,sel]:[clock,st]),h('div',{class:'rm-ct'},ctl));
  }
  if(!on||here){const x=box.querySelector('.rm-sel'),v=$('#tsub').value;if(x&&x.value!==v&&document.activeElement!==x)x.value=v}   /* Çalışma sayfasında ders değişirse oda seçicisi de uyar */
  const c=$('#rm-c'),s=$('#rm-cs');if(!c)return;
  if(!on){c.textContent='00:00';s.textContent='Hazırlık'}
  else{const sec=Math.max(0,((S.pa||Date.now())-S.run)/1000);c.textContent=clk(sec);
    s.textContent=!here?'Sayacın odaya bağlı değil':S.pa?(S.rbrk?'Moladasın':'Duraklatıldı'):'Çalışıyorsun'}
  box.classList.toggle('run',on&&!S.pa);box.classList.toggle('pause',on&&!!S.pa)}
/* Mola düğmesi: sayacı duraklatır ve odaya "mola verdi" yazar (düz Duraklat yalnızca "duraklattı" yazar) */
function goBreak(){if(!S||!S.run||S.room!==RM.cur)return;
  if(!S.pa){RM.nextBrk=1;$('#tpz').click()}
  else{S.rbrk=1;save();post(RM.cur,{k:'pause',text:'brk'});pushPres(RM.cur);renderMe(true);renderTop()}}

/* hızlı mesajlar */
const QUICK=[['🔥','Odaklanalım!','Odaklan'],['💪','Hadi, devam!','Hadi'],['☕','Mola veriyorum','Mola'],['👏','Aferin size','Aferin']];
function renderQuick(){const q=$('#rm-quick');if(!q||q._d)return;q._d=1;
  q.replaceChildren(...QUICK.map(([e,t,l])=>h('button',{type:'button',class:'rm-q',text:e+' '+l,'aria-label':t,onclick:()=>sendText(e+' '+t,true)})))}
/* q: hızlı mesaj (yanıt/düzenleme durumuna dokunmaz). Başarılıysa true döner. */
async function sendText(text,q,image){text=String(text||'').trim().slice(0,500);if((!text&&!image)||!RM.cur)return false;
  const e=q?null:RM.edit,r=q?null:RM.reply;
  try{
    if(e){if(e.text!==text)await T(rcol(RM.cur,'msgs').doc(e.id).update({text,edited:true}))}
    else await T(rcol(RM.cur,'msgs').add({from:me(),text,t:stamp(),exp:EXP(),...(image?{image}:{}),...(r?{reply:{from:r.from,text:rbrief(r)}}:{})}));
      if(image)RM.stick=true;
    if(!q){RM.edit=RM.reply=null;rbar()}return true}
  catch(err){toast('Gönderilemedi');return false}}
$('#rm-go').onclick=async()=>{const i=$('#rm-in'),t=i.value.trim(),pill=$('#p-oda .cpill'),key='r:'+RM.cur,image=RM.edit?'':stagedImg(pill,key);if(!t&&!image)return;i.value='';i.dispatchEvent(new Event('input'));if(image)unstageImg(pill);
  if(!(await sendText(t,false,image))){i.value=t;if(image)stageImg(pill,key,image)}};
/* galeri ve GIF düğmeleri */
{const sendImg=async image=>{if(!RM.cur||!image)return;try{await T(rcol(RM.cur,'msgs').add({from:me(),text:'',image,t:stamp(),exp:EXP()}));RM.stick=true}catch(e){toast('Gönderilemedi ('+(e.code||e.message)+')')}};
 const gal=h('input',{type:'file',accept:'image/*',class:'hide',id:'rm-gallery'});
 const gb=h('button',{class:'qc',id:'rm-gal-btn',type:'button','aria-label':'Galeriden fotoğraf seç',style:'display:flex;align-items:center;justify-content:center'});
 gb.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;width:20px;height:20px;flex:none"><rect x="3" y="4" width="18" height="16" rx="4"/><circle cx="8.5" cy="9.5" r="1.6"/><path d="M4 18l5-5 3.5 3.5L16 13l5 5"/></svg>';
 gb.onclick=()=>gal.click();
 gal.onchange=async()=>{const f=gal.files[0];gal.value='';if(!f||!RM.cur)return;const id=RM.cur;try{const image=await uploadImage(f);if(id!==RM.cur)return;stageImg($('#p-oda .cpill'),'r:'+id,image);$('#rm-in').focus()}catch(e){toast('Fotoğraf hazırlanamadı: '+(e.message||e.code))}};
 const gif=h('button',{class:'qc gf-btn',id:'rm-gif-btn',type:'button','aria-label':'GIF veya sticker gönder',text:'GIF'});
 gif.onclick=()=>{if(RM.cur)gifPicker(sendImg)};
 const pill=$('#p-oda .cpill');pill.prepend(gb);$('#rm-go').before(gif);pill.after(gal)}
/* yanıt / düzenleme çubuğu */
function rbar(){let b=$('#rm-rbar');if(!b){b=h('div',{id:'rm-rbar',class:'q'});$('#p-oda .cbar').prepend(b)}
  const m=RM.edit||RM.reply;b.hidden=!m;
  if(m)b.replaceChildren(h('span',{text:(RM.edit?'Düzenleniyor: ':'Yanıt: ')+rbrief(m)+' '}),h('button',{class:'qc',text:'✕',onclick:()=>{if(RM.edit)$('#rm-in').value='';RM.edit=RM.reply=null;rbar()}}))}
function setReply(m){if(!m||m.k)return;RM.edit=null;RM.reply=m;rbar();$('#rm-in').focus()}
function setEdit(m){RM.reply=null;RM.edit=m;$('#rm-in').value=m.text;rbar();$('#rm-in').focus()}
$('#rm-in').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();$('#rm-go').click()}});
$('#rm-title').onclick=()=>infoSheet();$('#rm-menu').onclick=()=>infoSheet();
$('#rm-mini').onclick=()=>{mnOpen();if(MN.root)go('odalar')};
/* telefon ve tablette yüzen oda penceresi yok */
const RM_PH=/Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)||(navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent));
if(RM_PH){$('#rm-mini').hidden=true;$('#rm-mini').style.display='none'}

/* sohbet */
function sysLine(x){
  const who=u=>h('button',{type:'button',class:'rm-nm',text:u===me()?'Sen':nameOf(u),onclick:()=>profileSheet(u)}),sub=x.sub?subName(x.sub):'';
  const mk=(ic,parts,cls)=>h('div',{class:'rm-sys '+(cls||'')},[h('span',{class:'ic',text:ic}),h('span',{class:'tx'},parts)]);
  switch(x.k){
    case 'start':return mk('▶️',[who(x.from),' çalışmaya başladı'+(sub?' · '+sub:'')]);
    case 'pause':return x.text==='brk'?mk('☕',[who(x.from),' mola verdi']):mk('⏸',[who(x.from),' sayacı duraklattı']);
    case 'resume':return mk('▶️',[who(x.from),' çalışmaya devam ediyor']);
    case 'stop':return x.m>0?mk('🏁',[who(x.from),' ',h('b',{text:fmtT(x.m)}),' çalıştı'],'stop'):mk('🏁',[who(x.from),' çalışmayı bitirdi'],'stop');
    case 'ms':return mk('🔥',[who(x.from),' ',h('b',{text:msTxt(x.m)}),' çalıştı'],'ms');
    case 'join':return mk('👋',[who(x.from),x.text==='new'?' odayı kurdu':' odaya katıldı']);
    case 'leave':return mk('🚪',x.text?[who(x.from),' odadan ayrıldı · yeni kurucu: ',who(x.text)]:[who(x.from),' odadan ayrıldı']);
    case 'owner':return mk('👑',[who(x.text),' artık odanın kurucusu']);
    case 'kick':return mk('⛔',[who(x.text),' odadan çıkarıldı']);
  }return null}
async function olderRoom(){const id=RM.cur,cur=RM.ocur||RM.cursor;if(RM.lo||!id||!cur)return;RM.lo=true;renderChat(true);
  try{const q=await msgQ(id).orderBy('t','desc').startAfter(cur).limit(MLIM).get();if(RM.sub!==id)return;
    RM.older=[...RM.older,...q.docs.map(d=>({id:d.id,...toTs(d)}))];if(q.docs.length)RM.ocur=q.docs[q.docs.length-1];RM.more=q.docs.length>=MLIM;
    const pg=pageEl(),h0=pg.scrollHeight,t0=pg.scrollTop;RM.stick=false;RM.lo=false;renderChat(true);pg.scrollTop=t0+(pg.scrollHeight-h0)}
  catch(e){toast('Eski mesajlar yüklenemedi')}finally{RM.lo=false;renderChat(true)}}
function allMsgs(){if(!RM.older.length)return RM.msgs;const mp=new Map();[...RM.older,...RM.msgs].forEach(x=>mp.set(x.id,x));return [...mp.values()].sort((a,b)=>ms(a.t)-ms(b.t))}
function renderChat(keep){
  const box=$('#rm-chat'),pg=pageEl();if(!box||!pg||!RM.room)return;
  const m=allMsgs().filter(x=>!(x.hide||[]).includes(me())),down=!keep&&(RM.stick||pg.scrollHeight-pg.scrollTop-pg.clientHeight<160),nodes=[],used=new Set();if(RM.mk!==RM.cur||!RM.mc){RM.mk=RM.cur;RM.mc=new Map()}
  if(RM.more)nodes.push(h('button',{type:'button',class:'ab',style:'display:block;margin:10px auto;padding:8px 16px;font-size:13px',text:RM.lo?'Yükleniyor…':'Daha eski mesajlar',onclick:olderRoom}));
  if(!m.length)nodes.push(h('div',{class:'rm-intro'},[h('b',{text:'👋 '+RM.room.name}),h('small',{text:RM.room.topic||'Kronometreni başlat, odadakiler görsün. Başlama, bitirme ve her saat başı sohbete yazılır.'})]));
  let prev=null;
  m.forEach((x,i)=>{
    const gap=prev&&ms(x.t)-ms(prev.t)>20*60000;
    if(!prev||gap)nodes.push(h('div',{class:'ts',text:hm(ms(x.t)||Date.now())}));
    if(x.k){const l=sysLine(x);if(l)nodes.push(l);prev=x;return}
    const own=x.from===me(),pv=m[i-1],nx=m[i+1],first=!pv||pv.k||pv.from!==x.from||gap,nxGap=nx&&ms(nx.t)-ms(x.t)>20*60000,last=!nx||nx.k||nx.from!==x.from||nxGap;
    if(!own&&first)nodes.push(h('button',{type:'button',class:'sn rm-sn',text:nameOf(x.from),onclick:()=>profileSheet(x.from)}));
    const key=(x.id||ms(x.t))+'|'+JSON.stringify([x.text,x.edited||0,x.rx||0,x.reply||0,(x.image||'').length])+'|'+own+first+last+(!own&&last?JSON.stringify([spEqOf(x.from),((FR.prof[x.from]||{}).photo||'').length]):'');
    let c=RM.mc.get(key);
    if(!c){c=buildRM(x,own,first,last);RM.mc.set(key,c)}
    used.add(key);nodes.push(c);prev=x});
  for(const k of [...RM.mc.keys()])if(!used.has(k))RM.mc.delete(k);
  patchBox(box,nodes);
  if(down||Date.now()<(RM.pinUntil||0))requestAnimationFrame(()=>{pg.scrollTop=pg.scrollHeight})}
/* mesaj balonu: yana kaydır = yanıtla, çift dokun = ❤️, uzun bas / sağ tık = menü */
function buildRM(x,own,first,last){
  const c=h('div',{class:'msg'+(own?' my':'')+(first?' first':'')+(last?' last':''),'data-u':x.from,'data-id':x.id});let timer;const stop=()=>clearTimeout(timer);
  c.addEventListener('pointerdown',()=>{timer=setTimeout(()=>{c._lp=true;msgSheet(x)},450)});
  swipeBind(c,x,stop,setReply);
  c.addEventListener('mousedown',e=>{if(e.detail>1)e.preventDefault()});
  c.addEventListener('click',()=>tapRM(x,c));
  ['pointerup','pointerleave','pointercancel'].forEach(e=>c.addEventListener(e,stop));
  c.addEventListener('contextmenu',e=>{e.preventDefault();stop();msgSheet(x)});
  if(x.reply)c.append(h('div',{class:'q',text:nameOf(x.reply.from)+': '+x.reply.text}));
  if(x.image){const u=safeImg(x.image);if(u)c.append(h('img',{src:u,alt:'Gönderilen görsel',loading:'lazy',draggable:'false',style:'cursor:zoom-in',onclick:e=>{e.stopPropagation();viewImage(x.image)}}))}
  if(x.text)c.append(h('span',{text:x.text}));
  if(x.edited)c.append(h('small',{text:'düzenlendi'}));
  const r=Object.values(x.rx||{});if(r.length){c.classList.add('has-rx');c.append(window.reactionListButton(x.rx))}
  if(!own&&last)c.append(h('span',{class:'mav',onpointerdown:e=>e.stopPropagation(),onclick:e=>{e.stopPropagation();profileSheet(x.from)}},avatar(x.from,28,false)));
  return c}
const mref=x=>rcol(RM.cur,'msgs').doc(x.id);
function tapRM(x,c){const now=Date.now();if(now-(c._swAt||0)<500)return;
  if(c._lp){c._lp=false;return}
  if(c._tap&&now-c._tap<320){c._tap=0;heartRM(x,c);return}c._tap=now}
function heartRM(x,c){const pop=h('span',{class:'hpop',text:'❤️'});c.append(pop);setTimeout(()=>pop.remove(),900);
  if((x.rx||{})[me()]==='❤️')return;
  mref(x).update(new firebase.firestore.FieldPath('rx',me()),'❤️').catch(()=>toast('Yapılamadı'))}
function msgSheet(x){if(!x||!x.id||x.k||!RM.cur)return;const mine=x.from===me(),own=isAdmin(RM.room),fail=()=>toast('Yapılamadı');
  openSheet(close=>{const item=(t,f,red)=>h('button',{class:'ab'+(red?' red':''),text:t,onclick:()=>{close();f()}});
    return [h('div',{class:'at',style:'border:0;color:#fff;text-shadow:0 1px 4px #000',text:when(ms(x.t))}),
      h('div',{class:'tools',style:'justify-content:center'},EMOJ.map(e=>h('button',{style:'font-size:30px',text:e,onclick:()=>{close();mref(x).update(new firebase.firestore.FieldPath('rx',me()),(x.rx||{})[me()]===e?FV().delete():e).catch(fail)}}))),
      h('div',{class:'ag mt'},[item('Yanıtla',()=>setReply(x)),...(x.text?[item('Kopyala',()=>{try{navigator.clipboard.writeText(x.text)}catch(e){}})]:[]),
        ...(mine&&!x.image?[item('Düzenle',()=>setEdit(x))]:[]),
        item('Benden sil',()=>mref(x).update({hide:FV().arrayUnion(me())}).catch(fail),true),
        ...(mine?[item('Herkesten sil',()=>mref(x).delete().catch(fail),true)]:own?[item('Yönetici olarak herkesten sil',()=>mref(x).delete().catch(fail),true)]:[]),
        item('Vazgeç',()=>{})])]},'act')}
pageEl().addEventListener('scroll',()=>{const p=pageEl();if(p.classList.contains('hide')||!p.clientHeight||Date.now()<(RM.pinUntil||0))return;RM.stick=p.scrollHeight-p.scrollTop-p.clientHeight<160},{passive:true});
/* odaya her girişte sohbet en alttan (son mesajdan) başlar; resimler sonradan yüklenip yükseklik değişse de altta kalır.
   Kullanıcı kaydırırsa (tekerlek / dokunma / tuş) bırakılır. */
function rmBottom(){const pg=pageEl();RM.stick=true;RM.pinUntil=Date.now()+2500;
  const go_=()=>{if(Date.now()<RM.pinUntil&&location.hash==='#oda')pg.scrollTop=pg.scrollHeight};
  [0,60,180,400,800,1400,2200].forEach(t=>setTimeout(()=>requestAnimationFrame(go_),t));
  pg.querySelectorAll('img').forEach(im=>{if(!im.complete)im.addEventListener('load',go_,{once:true})})}
['wheel','touchstart','keydown'].forEach(ev=>pageEl().addEventListener(ev,e=>{if(ev==='keydown'&&!/^(Arrow|Page|Home|End)/.test(e.key))return;RM.pinUntil=0},{passive:true}));

/* ---------- Oda girişi / çıkışı ---------- */
function enter(){
  const id=RM.cur;if(!id)return go('odalar');
  rmBottom();
  if(RM.sub===id){render();return}
  closeRoom(true);RM.sub=id;RM.pres={};RM.typ={};RM.msgs=[];RM.older=[];RM.cursor=null;RM.ocur=null;RM.more=false;RM.moreSet=false;RM.stick=true;RM.room=RM.mine.find(r=>r.id===id)||null;RM.jt=null;let msgsOn=false;
  $('#rm-in').value='';const bad=()=>{if(RM.sub!==id)return;toast('Bu odaya erişimin kalmadı (oda silinmiş ya da çıkarılmış olabilirsin)');lastSet('');closeRoom();go('odalar')};
  RM.un.push(rdoc(id).onSnapshot(s=>{if(RM.sub!==id)return;if(!s.exists)return bad();const r={id:s.id,...s.data()};if(!(r.members||[]).includes(me()))return bad();const jm=(r.jt||{}),jv=jm[me()];if(!msgsOn){if(me() in jm&&!jv)return;   /* katılma zamanı sunucudan henüz gelmedi: bir sonraki anlık görüntüyü bekle */
      msgsOn=true;RM.jt=jv||null;startMsgs()}
      const th=RM.room&&RM.room.theme;RM.room=r;if(th!==r.theme)applyTheme();renderTop();renderMe(true);renderChat()},bad));
  RM.un.push(rcol(id,'typ').onSnapshot(q=>{if(RM.sub!==id)return;const o={};q.docs.forEach(d=>{o[d.id]=ms(toTs(d).at)});RM.typ=o;typUpd()},()=>{}));   /* "yazıyor" bilgisi */
  RM.un.push(rcol(id,'pres').onSnapshot(q=>{if(RM.sub!==id)return;const o={};q.docs.forEach(d=>{o[d.id]=toTs(d)});RM.pres=o;
    /* kendi yazımız sunucudan dönünce cihaz saati ile sunucu saati arasındaki farkı öğren */
    const own=q.docs.find(d=>d.id===me());
    if(own&&!(own.metadata&&own.metadata.hasPendingWrites)&&Date.now()-(RM.hbAt||0)<8000){const at=ms(toTs(own).at);if(at)RM.off=Date.now()-at}
    renderTop()},()=>{}));
  const startMsgs=()=>RM.un.push(msgQ(id).orderBy('t','desc').limit(MLIM).onSnapshot(q=>{if(RM.sub!==id)return;rmNotify(id,q);RM.msgs=q.docs.map(d=>({id:d.id,...toTs(d)})).reverse();RM.cursor=q.docs[q.docs.length-1]||null;if(!RM.moreSet){RM.moreSet=true;RM.more=q.docs.length>=MLIM}renderChat()},()=>{}));
  /* sayaç zaten çalışıyor ve hiçbir odaya bağlı değilse, girilen odaya kendiliğinden bağlanır */
  if(S&&S.run&&!S.room)attach();else pushPres(id);
  render()}
/* çalışma odası bildirimleri: yeni mesaj, katılan, süre hedefine ulaşan. Sekme arkadaysa sistem bildirimi, başka sayfadaysan kısa uyarı. Odak modunda hiçbiri gelmez. */
function rmNotify(id,q){if(RM.nSeen!==id){RM.nSeen=id;RM.nIds=new Set(q.docs.map(d=>d.id));return}
  q.docChanges().forEach(ch=>{const d=ch.doc;if(ch.type!=='added'||RM.nIds.has(d.id))return;RM.nIds.add(d.id);
    const x=d.data()||{};if(x.from===me()||(d.metadata&&d.metadata.hasPendingWrites)||window.ODAK)return;
    let who=x.from;try{who=nameOf(x.from)}catch(e){}
    const body=x.k==='join'?who+' odaya katıldı':x.k==='ms'?who+' '+(x.m>=60?Math.floor(x.m/60)+' saate':x.m+' dakikaya')+' ulaştı 🎉':!x.k?who+': '+(x.text||(x.image?'📷 Fotoğraf':'')):'';
    if(!body)return;const room=(RM.room&&RM.room.name)||'Çalışma odası';
    if(document.hidden){try{notify(room,body,'studora-room-'+id)}catch(e){}}
    else if(location.hash!=='#oda')toast(room+' · '+body)})}
function closeRoom(keep){if(!keep)mnClose(true);RM.un.forEach(u=>u());RM.un=[];RM.sub=null;if(RM.edit){const i=$('#rm-in');if(i)i.value=''}RM.edit=RM.reply=null;if($('#rm-rbar'))rbar();if(!keep){RM.cur=null;RM.room=null}}
function openRoom(id){RM.cur=id;lastSet(id);try{if(window.Notification&&Notification.permission==='default')Notification.requestPermission()}catch(e){}go('oda')}

/* ---------- Oda listesi ---------- */
function listEnter(){RM.listOn=true;drawList();
  if(Date.now()-RM.pubAt>60000){RM.pubAt=Date.now();rooms().where('vis','==','pub').limit(60).get().then(q=>{RM.pub=q.docs.map(d=>({id:d.id,...d.data()}));drawList()}).catch(()=>{RM.pub=[];drawList()})}
  liveSubs()}
function listLeave(){RM.listOn=false;}
function liveSubs(){if(document.hidden||Date.now()-RM.liveAt<55000)return;RM.liveAt=Date.now();
  RM.mine.slice(0,8).forEach(r=>rcol(r.id,'pres').get().then(q=>{let n=0;q.docs.forEach(d=>{const p=d.data();if(p.st==='run'&&srvNow()-ms(p.at)<GONE)n++});if(RM.live[r.id]!==n){RM.live[r.id]=n;if(RM.listOn)drawList()}}).catch(()=>{}))}
function roomCard(r,btns){
  const n=(r.members||[]).length,live=RM.live[r.id];
  return h('div',{class:'row rm-card'},[h('span',{class:'rm-th',style:'background-image:url("'+groupThemeUrl(r.theme)+'")'}),
    h('span',{class:'n'},[h('b',{text:(r.vis==='priv'?'🔒 ':'')+r.name}),h('small',{text:[live?'🟢 '+live+' çalışıyor':'',n+' üye',r.topic].filter(Boolean).join(' · ')})]),...btns])}
function drawList(){
  const box=$('#rl');if(!box)return;
  const mineIds=new Set(RM.mine.map(r=>r.id)),sec=(t,items)=>[h('div',{class:'gl',text:t}),h('div',{class:'grp'},items)],emp=t=>h('div',{class:'empty',text:t}),out=[];
  if(RM.inv.length)out.push(...sec('Davetler',RM.inv.map(i=>h('div',{class:'row rm-card'},[h('span',{class:'rm-th inv',text:'💌'}),h('span',{class:'n'},[h('b',{text:i.name||'Çalışma odası'}),h('small',{text:nameOf(i.from)+' seni davet etti'})]),
    h('button',{class:'qc',text:'Reddet',onclick:()=>declineInv(i)}),h('button',{class:'qc rm-join',text:'Katıl',onclick:e=>acceptInv(i,e.currentTarget)})]))));
  out.push(...sec('Odalarım',RM.mine.length?RM.mine.map(r=>{const c=roomCard(r,[h('button',{class:'qc',text:'Aç',onclick:()=>openRoom(r.id)})]);c.addEventListener('click',e=>{if(!e.target.closest('button'))openRoom(r.id)});return c}):[emp('Henüz bir odada değilsin. Bir oda kur ya da aşağıdan katıl.')]));
  const pub=RM.pub.filter(r=>!mineIds.has(r.id)&&!(r.banned||[]).includes(me())).sort((a,b)=>(b.members||[]).length-(a.members||[]).length);
  out.push(...sec('Herkese açık odalar',pub.length?pub.map(r=>roomCard(r,[h('button',{class:'qc rm-join',text:'Katıl',onclick:e=>joinPub(r,e.currentTarget)})])):[emp(RM.pubAt?'Şu an katılabileceğin açık oda yok. İlk odayı sen kur!':'Yükleniyor…')]));
  out.push(h('button',{class:'ab b mt',text:'Listeyi yenile',onclick:()=>{RM.pubAt=0;listEnter()}}));
  box.replaceChildren(h('button',{class:'btn',style:'margin-bottom:6px',text:'🔑 Kodla katıl',onclick:codeSheet}),...out)}
/* ---------- Oda koduyla katılma ---------- */
function codeSheet(){
  openSheet(close=>{
    const inp=h('input',{class:'fin',inputmode:'numeric',maxlength:'5',placeholder:'_ _ _ _ _',autocomplete:'off','aria-label':'5 haneli oda kodu',style:'text-align:center;font-size:26px;letter-spacing:8px;font-weight:700'});
    inp.addEventListener('input',()=>{inp.value=inp.value.replace(/\D/g,'').slice(0,5)});
    const go1=h('button',{class:'btn mt',text:'Katıl',onclick:()=>joinCode(inp.value.trim(),go1,close)});
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')go1.click()});
    setTimeout(()=>{try{inp.focus()}catch(e){}},300);
    return [h('div',{class:'gl',text:'Oda koduyla katıl'}),h('div',{class:'mut sm',style:'padding:2px 2px 10px',text:'Odanın kurucusundan ya da bir üyesinden 5 haneli kodu iste. Herkese açık ve gizli odalara bu kodla girebilirsin.'}),inp,go1,h('button',{class:'ab b mt',text:'Vazgeç',onclick:close})]})}
async function joinCode(code,btn,close){
  if(!/^\d{5}$/.test(code))return toast('Kod 5 haneli olmalı');
  btn.disabled=true;
  try{const b=db.batch();b.set(db.collection('joinReq').doc(me()),{code,t:stamp()});b.set(db.collection('rl').doc(me()),{jn:stamp()},{merge:true});await T(b.commit())}
  catch(e){btn.disabled=false;return toast(e&&e.code==='permission-denied'?'Bu kodla oda bulunamadı (ya da çok hızlı denedin, birkaç saniye bekle)':'Bağlanılamadı')}
  let rid='';
  try{const sn=await T(db.collection('roomCodes').doc(code).get());rid=sn.exists?String(sn.data().rid||''):''}catch(e){}
  const drop=()=>db.collection('joinReq').doc(me()).delete().catch(()=>{});
  if(!rid){btn.disabled=false;drop();return toast('Oda bulunamadı')}
  if(RM.mine.some(r=>r.id===rid)){drop();close();return openRoom(rid)}
  try{await T(rdoc(rid).update(JOIN()));post(rid,{k:'join'});drop();close();openRoom(rid)}
  catch(e){btn.disabled=false;drop();toast(e&&e.code==='permission-denied'?'Bu odaya katılamazsın (oda kodu kapatılmış, odadan çıkarılmış ya da oda dolu olabilir)':'Katılınamadı')}}
/* kodu olmayan eski oda: kurucu kod oluşturabilir */
async function codeMake(close){const r=RM.room;if(!r||r.code||!isOwner(r))return;
  for(let k=0;k<6;k++){const code=codeNew(),b=db.batch();b.set(db.collection('roomCodes').doc(code),{rid:r.id});b.update(rdoc(r.id),{code});
    try{await T(b.commit());if(close)close();toast('Oda kodu: '+code);return}catch(e){}}
  toast('Kod oluşturulamadı, tekrar dene')}
async function joinPub(r,b){if((r.members||[]).length>=30)return toast('Oda dolu (en fazla 30 kişi)');b.disabled=true;
  try{await T(rdoc(r.id).update(JOIN()));post(r.id,{k:'join'});openRoom(r.id)}
  catch(e){b.disabled=false;toast(e&&e.code==='permission-denied'?'Bu odaya katılamazsın (odadan çıkarılmış ya da oda dolu olabilir)':'Katılınamadı')}}
async function acceptInv(i,b){b.disabled=true;
  try{await T(rdoc(i.rid).update(JOIN()));post(i.rid,{k:'join'});db.collection('roomInv').doc(i.id).delete().catch(()=>{});openRoom(i.rid)}
  catch(e){b.disabled=false;toast('Davet geçersiz ya da oda dolu')}}
async function joinFromMsg(rid,b){if(RM.mine.some(r=>r.id===rid))return openRoom(rid);b.disabled=true;
  try{await T(rdoc(rid).update(JOIN()));post(rid,{k:'join'});db.collection('roomInv').doc(rid+'~'+me()).delete().catch(()=>{});openRoom(rid)}
  catch(e){toast('Katılınamadı: davet geçersiz, oda dolu ya da silinmiş')}
  b.disabled=false}
window.joinFromMsg=joinFromMsg;   /* sohbetteki "Odaya katıl" düğmesi (extra.js) bunu çağırır */
function declineInv(i){db.collection('roomInv').doc(i.id).delete().catch(()=>toast('Silinemedi'))}

/* ---------- Davet ---------- */
async function inviteUsers(rid,name,users){let ok=0,sent=0;
  for(const u of users){try{
    await db.collection('roomInv').doc(rid+'~'+u).set({rid,to:u,from:me(),name:String(name).slice(0,40),t:stamp()});ok++;
    await T(link(u).collection('msgs').add({from:me(),text:clip((FR.prof[me()]||{}).name||dec(me()),20)+' seni «'+clip(name,30)+'» çalışma odasına davet etti. [oda:'+rid+']',t:stamp(),exp:EXP()}));sent++
  }catch(e){}}
  if(sent)setTimeout(()=>toast('✉️ Davet mesajı '+sent+' kişiye atıldı'),2500);
  else if(ok)setTimeout(()=>toast('Davet gitti ama mesaj atılamadı'),2500);
  return ok}
function inviteSheet(){const r=RM.room;if(!r)return;
  const av=friends().filter(o=>!(r.members||[]).includes(o)&&!FR.blk[o]);
  if(!av.length)return toast('Davet edilecek uygun arkadaş yok');
  openSheet(close=>{const checks=av.map(o=>{const cb=h('input',{type:'checkbox',value:o});return h('label',{class:'row',style:'gap:10px'},[cb,avatar(o,34),h('span',{class:'n',text:nameOf(o)})])});
    return [h('div',{class:'gl',text:'Arkadaşını davet et'}),h('div',{class:'grp',style:'max-height:46vh;overflow:auto'},checks),
      h('button',{class:'btn mt',text:'Davet gönder',onclick:async e=>{const sel=checks.map(c=>c.querySelector('input')).filter(i=>i.checked).map(i=>i.value);if(!sel.length)return toast('Önce birini seç');
        e.currentTarget.disabled=true;const n=await inviteUsers(r.id,r.name,sel);close();toast(n?n+' davet gönderildi':'Davet gönderilemedi')}}),h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})}

/* ---------- Oda kur ---------- */
function themeGrid(initial,onPick){const g=h('div',{class:'themes'},Array.from({length:17},(_,i)=>h('button',{type:'button',class:i+1===initial?'sel':'',onclick:e=>{g.querySelectorAll('button').forEach(b=>b.classList.remove('sel'));e.currentTarget.classList.add('sel');onPick(i+1)}},[h('img',{class:'theme-preview',src:groupThemeUrl(i+1),alt:'Tema '+(i+1)}),h('span',{class:'theme-caption',text:'Tema '+(i+1)})])));return g}
function visPicker(initial,onPick){
  const defs=[['pub','🌐 Herkese açık','Odalar listesinde görünür, herkes katılabilir; oda koduyla da girilebilir.'],['priv','🔒 Gizli','Listede görünmez; yalnızca davet ettiğin arkadaşlar ya da oda koduyla gelenler katılır.']],note=h('div',{class:'mut sm',style:'padding:6px 2px 0'});
  const wrap=h('div',{class:'rm-vis'},defs.map(([v,t])=>h('button',{type:'button',class:v===initial?'on':'','data-v':v,text:t,onclick:()=>{wrap.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));note.textContent=defs.find(d=>d[0]===v)[2];onPick(v)}})));
  note.textContent=defs.find(d=>d[0]===initial)[2];return [wrap,note]}
function createSheet(){
  openSheet(close=>{
    let vis='pub',theme=1;
    const name=h('input',{class:'fin',placeholder:'Oda adı (ör. Sabah Matematik)',maxlength:'40'}),topic=h('input',{class:'fin',style:'margin-top:8px',placeholder:'Ne çalışıyorsunuz? (isteğe bağlı)',maxlength:'60'});
    const fr=friends().filter(o=>!FR.blk[o]),checks=fr.map(o=>{const cb=h('input',{type:'checkbox',value:o});return h('label',{class:'row',style:'gap:10px'},[cb,avatar(o,34),h('span',{class:'n',text:nameOf(o)})])});
    const go1=h('button',{class:'btn mt',text:'Odayı kur',onclick:async()=>{
      const n=name.value.trim();if(n.length<2)return toast('Oda adı en az 2 karakter olmalı');
      go1.disabled=true;let ref=null,err=null;
      for(let k=0;k<6&&!ref;k++){const code=codeNew(),r0=rooms().doc(),b=db.batch();
        b.set(r0,{name:n,topic:topic.value.trim().slice(0,60),owner:me(),vis,members:[me()],banned:[],theme,code,createdAt:stamp()});
        b.set(db.collection('roomCodes').doc(code),{rid:r0.id});
        try{await T(b.commit());ref=r0}catch(e){err=e}}
      if(!ref){go1.disabled=false;return toast('Oda kurulamadı: '+((err&&(err.code||err.message))||'')+'. Firestore kurallarını yayınladın mı?')}
      post(ref.id,{k:'join',text:'new'});
      const sel=checks.map(c=>c.querySelector('input')).filter(i=>i.checked).map(i=>i.value);let inv=0;if(sel.length)inv=await inviteUsers(ref.id,n,sel);
      close();toast(inv?'Oda kuruldu, '+inv+' davet gönderildi':'Oda kuruldu');setTimeout(()=>openRoom(ref.id),300)}});
    return [h('div',{class:'gl',text:'Yeni çalışma odası'}),name,topic,h('div',{class:'gl',text:'Kimler katılabilsin?'}),...visPicker('pub',v=>{vis=v}),
      h('div',{class:'gl',text:'Arkadaşlarını davet et (isteğe bağlı)'}),fr.length?h('div',{class:'grp',style:'max-height:30vh;overflow:auto'},checks):h('div',{class:'empty',text:'Henüz arkadaşın yok; odayı yine de kurabilirsin.'}),
      h('div',{class:'gl',text:'Oda teması'}),themeGrid(1,t=>{theme=t}),go1,h('button',{class:'ab b mt',text:'Vazgeç',onclick:close})]})}
$('#rl-new').onclick=createSheet;

/* ---------- Oda bilgisi, sıralama, üye yönetimi ---------- */
function infoSheet(){
  const r=RM.room;if(!r)return;const own=isOwner(r),adm=isAdmin(r);
  openSheet(close=>{
    const lb=h('div',{class:'grp'}),mem=h('div',{class:'grp',style:'max-height:36vh;overflow:auto'});
    const draw=()=>{const rr=RM.room||r,all=members(rr),rows=all.map(u=>({u,p:presOf(u)})).map(x=>({...x,t:todayMin(x.u,x.p)})).sort((a,b)=>b.t-a.t||(b.p.tn||0)-(a.p.tn||0));
      lb.replaceChildren(...rows.map((x,i)=>h('button',{type:'button',class:'row rm-lb',onclick:()=>{close();setTimeout(()=>profileSheet(x.u),250)}},[h('span',{class:'rk',text:x.t>0&&i<3?['🥇','🥈','🥉'][i]:String(i+1)}),avatar(x.u,32,false),
        h('span',{class:'n'},[h('b',{text:x.u===me()?'Sen':nameOf(x.u)}),h('small',{text:stText(x.p)+(x.p.st==='run'&&x.p.sub?' · '+subName(x.p.sub):'')})]),h('span',{class:'tm',text:(x.t?fmtT(x.t):'—')+(x.p.tn?' · +'+x.p.tn+' konu':'')})])));
      mem.replaceChildren(...all.map(u=>h('div',{class:'row'},[h('button',{type:'button',class:'rm-mrow',onclick:()=>{close();setTimeout(()=>profileSheet(u),250)}},[avatar(u,34,false),h('span',{class:'n',text:nameOf(u)+(u===rr.owner?' · Kurucu':isAd(rr,u)?' · Yönetici':'')})]),
        ...(own&&u!==rr.owner?[h('button',{class:'qc',text:'Yönet',onclick:()=>manageSheet(u,close,draw)})]:adm&&u!==rr.owner&&!isAd(rr,u)?[h('button',{class:'qc',style:'color:var(--red)',text:'Çıkar',onclick:()=>ask(nameOf(u)+' odadan çıkarılsın mı? Tekrar katılamaz.','Çıkar',()=>kick(u,draw))})]:[])])))};
    draw();
    const acts=[];
    if(adm||r.vis==='pub')acts.push(h('button',{class:'ab',text:'Arkadaşını davet et',onclick:()=>{close();setTimeout(inviteSheet,250)}}));
    if(adm&&(r.banned||[]).length)acts.push(h('button',{class:'ab',text:'Çıkarılanlar ('+r.banned.length+')',onclick:()=>{close();setTimeout(bannedSheet,250)}}));
    if(own){acts.push(h('button',{class:'ab',text:'Oda ayarları ve tema',onclick:()=>{close();setTimeout(editSheet,250)}}));
      acts.push(h('button',{class:'ab red',text:'Odadan ayrıl',onclick:()=>{close();ask(members(r).length>1?'Ayrılırsan kurucu rastgele bir üyeye devredilir. Ayrılmak istiyor musun?':'Odada başka kimse yok; ayrılırsan oda silinir. Devam edilsin mi?','Ayrıl',leaveRoom)}}));
      acts.push(h('button',{class:'ab red',text:'Odayı sil',onclick:()=>{close();ask('Oda ve tüm mesajları silinsin mi?','Sil',deleteRoom)}}))}
    else acts.push(h('button',{class:'ab red',text:'Odadan ayrıl',onclick:()=>{close();ask('Bu odadan ayrılmak istiyor musun?','Ayrıl',leaveRoom)}}));
    const rc=RM.room||r,off=!!rc.coff,codeRow=rc.code?h('div',{class:'row rm-code'},[h('span',{class:'n'},[h('small',{text:off?'Oda kodu · kapalı, bu kodla kimse katılamaz':'Oda kodu · arkadaşların bu kodla katılabilir'}),h('b',{text:rc.code,style:'font-size:24px;letter-spacing:5px'+(off?';opacity:.4;text-decoration:line-through':'')})]),
      ...(off?[]:[h('button',{class:'qc',text:'Kopyala',onclick:()=>{try{navigator.clipboard.writeText(rc.code).then(()=>toast('Kod kopyalandı'),()=>toast('Kod: '+rc.code))}catch(x){toast('Kod: '+rc.code)}}})]),
      ...(adm?[h('button',{class:'qc',text:off?'Kodu aç':'Kodu kapat',onclick:()=>codeToggle(!off,close)})]:[])]):(own?h('button',{class:'ab',text:'🔑 Oda kodu oluştur',onclick:()=>codeMake(close)}):null);
    return [h('div',{class:'rm-info'},[h('b',{text:r.name}),h('small',{text:(r.vis==='priv'?'🔒 Gizli oda':'🌐 Herkese açık oda')+(r.topic?' · '+r.topic:'')+' · Kurucu: '+nameOf(r.owner)})]),...(codeRow?[codeRow]:[]),
      h('div',{class:'gl',text:'Bugünün sıralaması'}),lb,h('div',{class:'gl',text:'Üyeler ('+members(r).length+')'}),mem,h('div',{class:'ag mt'},acts),h('div',{class:'ag'},h('button',{class:'ab b',text:'Kapat',onclick:close}))]})}
async function kick(u,after){const id=RM.cur;
  try{await T(rdoc(id).update({members:FV().arrayRemove(u),banned:FV().arrayUnion(u),...(isOwner(RM.room)&&isAd(RM.room,u)?{admins:FV().arrayRemove(u)}:{})}));post(id,{k:'kick',text:u});toast(nameOf(u)+' odadan çıkarıldı');setTimeout(()=>after&&after(),400)}
  catch(e){toast('Çıkarılamadı: '+(e.code||e.message))}}
/* Kurucu ayrılırsa kurucu rastgele bir üyeye devredilir (tek yazıda: yeni kurucu + üyelikten çıkış). Odada yalnız kurucu varsa oda silinir. */
async function leaveRoom(){const id=RM.cur,r=RM.room;if(!id||!r)return;let nxt='';
  if(isOwner(r)){const c=members(r).filter(u=>u!==me());if(!c.length)return deleteRoom();nxt=c[Math.floor(Math.random()*c.length)]}
  try{await post(id,{k:'leave',...(nxt?{text:nxt}:{})});if(S.room===id){S.room='';S.rmil=0;save()}
    await T(rdoc(id).update(nxt?{owner:nxt,members:FV().arrayRemove(me())}:{members:FV().arrayRemove(me()),...(isAd(r,me())?{admins:FV().arrayRemove(me())}:{})}));
    rcol(id,'pres').doc(me()).delete().catch(()=>{});lastSet('');closeRoom();go('odalar');toast('Odadan ayrıldın')}
  catch(e){toast('Ayrılınamadı')}}
/* Kurucu: üyeyi yönetici yapar / yöneticiliğini alır */
async function setAdmin(u,on,close){const id=RM.cur;if(!id)return;
  try{await T(rdoc(id).update({admins:on?FV().arrayUnion(u):FV().arrayRemove(u)}));toast(on?nameOf(u)+' artık yönetici':nameOf(u)+' artık yönetici değil');if(close)close()}
  catch(e){toast('Yapılamadı: '+(e.code||e.message))}}
/* Yönetici ya da kurucu: oda kodunu kapatır / açar (kod değişmez, kapalıyken kimse bu kodla katılamaz) */
async function codeToggle(off,close){const id=RM.cur;if(!id)return;
  try{await T(rdoc(id).update({coff:!!off}));toast(off?'Oda kodu kapatıldı':'Oda kodu açıldı');if(close)close()}
  catch(e){toast('Yapılamadı: '+(e.code||e.message))}}
/* Kurucu: üye için yönetim sayfası */
function manageSheet(u,closeInfo,after){const r=RM.room;if(!r)return;const ad=isAd(r,u);
  openSheet(close=>[h('div',{class:'at',text:nameOf(u)+(ad?' · Yönetici':'')}),
    h('div',{class:'ag'},[
      h('button',{class:'ab',text:ad?'Yöneticiliği al':'Yönetici yap',onclick:()=>{close();setAdmin(u,!ad,closeInfo)}}),
      h('button',{class:'ab',text:'Kurucu yap',onclick:()=>{close();ask(nameOf(u)+' odanın yeni kurucusu olsun mu? Oda ayarlarını ve üye yönetimini artık o yapar.','Devret',()=>transfer(u,closeInfo))}}),
      h('button',{class:'ab red',text:'Odadan çıkar',onclick:()=>{close();ask(nameOf(u)+' odadan çıkarılsın mı? Tekrar katılamaz.','Çıkar',()=>kick(u,after))}})]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))],'act')}
/* Kurucu, odadaki başka bir üyeyi kurucu yapar */
async function transfer(u,close){const id=RM.cur;if(!id)return;
  try{await T(rdoc(id).update({owner:u}));post(id,{k:'owner',text:u});toast(nameOf(u)+' artık odanın kurucusu');if(close)close()}
  catch(e){toast('Devredilemedi: '+(e.code||e.message))}}
async function deleteRoom(){const id=RM.cur;if(!id)return;
  try{for(const c of ['msgs','pres']){const snap=await rcol(id,c).get();for(let i=0;i<snap.docs.length;i+=450){const b=db.batch();snap.docs.slice(i,i+450).forEach(d=>b.delete(d.ref));await b.commit()}}
    const iv=await db.collection('roomInv').where('from','==',me()).get();await Promise.all(iv.docs.filter(d=>d.data().rid===id).map(d=>d.ref.delete()));
    if(S.room===id){S.room='';S.rmil=0;save()}{const rc=RM.room&&RM.room.code;if(rc)await db.collection('roomCodes').doc(rc).delete().catch(()=>{})}await rdoc(id).delete();lastSet('');closeRoom();go('odalar');toast('Oda silindi')}
  catch(e){toast('Oda silinemedi')}}
function editSheet(){const r=RM.room;if(!r)return;
  openSheet(close=>{let vis=r.vis,theme=Number(r.theme)||1;
    const name=h('input',{class:'fin',maxlength:'40',value:r.name}),topic=h('input',{class:'fin',style:'margin-top:8px',maxlength:'60',placeholder:'Ne çalışıyorsunuz? (isteğe bağlı)',value:r.topic||''});
    return [h('div',{class:'gl',text:'Oda ayarları'}),name,topic,h('div',{class:'gl',text:'Kimler katılabilsin?'}),...visPicker(vis,v=>{vis=v}),h('div',{class:'gl',text:'Oda teması'}),themeGrid(theme,t=>{theme=t}),
      h('button',{class:'btn mt',text:'Kaydet',onclick:async()=>{const n=name.value.trim();if(n.length<2)return toast('Oda adı en az 2 karakter olmalı');
        try{await T(rdoc(r.id).update({name:n,topic:topic.value.trim().slice(0,60),vis,theme}));close();toast('Oda güncellendi')}catch(e){toast('Kaydedilemedi: '+(e.code||e.message))}}}),h('button',{class:'ab b mt',text:'Vazgeç',onclick:close})]})}
function bannedSheet(){const r=RM.room;if(!r)return;
  openSheet(close=>{const list=h('div',{class:'grp'},(r.banned||[]).map(u=>{loadProf(u);return h('div',{class:'row'},[avatar(u,34,false),h('span',{class:'n',text:nameOf(u)}),h('button',{class:'qc',text:'Engeli kaldır',onclick:async e=>{e.currentTarget.disabled=true;try{await rdoc(r.id).update({banned:FV().arrayRemove(u)});e.currentTarget.closest('.row').remove();toast('Engel kaldırıldı')}catch(x){toast('Kaldırılamadı')}}})])}));
    return [h('div',{class:'gl',text:'Odadan çıkarılanlar'}),list,h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})}


/* ---------- "Yazıyor…" bilgisi (görüldü bilgisi yok) ---------- */
/* rooms/{oda}/typ/{kişi} = {at: sunucu zamanı}. Yazarken en fazla 3 saniyede bir güncellenir; 6 sn sonra kendiliğinden görünmez olur. */
function typPing(){const id=RM.sub;if(!id||!RM.room||Date.now()-(RM.tyAt||0)<3000||members(RM.room).length<2)return;
  RM.tyAt=Date.now();rcol(id,'typ').doc(me()).set({at:stamp()}).catch(()=>{})}
function typNames(){const now=srvNow(),out=[],all=allMsgs();
  for(const u in (RM.typ||{})){if(u===me())continue;const t=RM.typ[u];if(!t||now-t>6000||t-now>60000)continue;
    if(all.some(x=>x.from===u&&!x.k&&ms(x.t)>=t))continue;out.push(u)}
  return out}
function typTxt(){const n=typNames();return !n.length?'':n.length===1?nameOf(n[0])+' yazıyor…':n.length===2?nameOf(n[0])+' ve '+nameOf(n[1])+' yazıyor…':n.length+' kişi yazıyor…'}
function typUpd(){const e=$('#rm-typ'),t=typTxt();if(e&&e.textContent!==t)e.textContent=t}
$('#rm-in').addEventListener('input',()=>{if($('#rm-in').value)typPing()});

/* ---------- Mini oda penceresi: küçük, taşınabilir, site dışına sabitlenebilir ---------- */
/* Odanın kendi dinleyicilerini kullanır (ek okuma yok). Açıkken oda sayfasından çıkınca da dinleyiciler açık kalır. */
const MN={root:null,pw:null,seen:0,col:false,pos:{x:null,y:null},sig:'',csig:'',iv:0,piv:0,stick:true,pin:false,prog:false,busy:false};
try{MN.pin=localStorage.getItem('rmini.pin')==='1'}catch(e){}
try{Object.assign(MN.pos,JSON.parse(localStorage.getItem('rmini.pos')||'{}'))}catch(e){}
const mnKeep=()=>{try{localStorage.setItem('rmini.pos',JSON.stringify(MN.pos))}catch(e){}};
const mpres=u=>{const c=RM.cur;RM.cur=RM.sub;try{return presOf(u)}finally{RM.cur=c}};
function sysTxt(x){const n=u=>u===me()?'Sen':nameOf(u);
  switch(x.k){
    case 'start':return n(x.from)+' çalışmaya başladı'+(x.sub?' · '+subName(x.sub):'');
    case 'pause':return n(x.from)+(x.text==='brk'?' mola verdi':' sayacı duraklattı');
    case 'resume':return n(x.from)+' çalışmaya devam ediyor';
    case 'stop':return n(x.from)+(x.m>0?' '+fmtT(x.m)+' çalıştı':' çalışmayı bitirdi');
    case 'ms':return n(x.from)+' '+msTxt(x.m)+' çalıştı';
    case 'join':return n(x.from)+(x.text==='new'?' odayı kurdu':' odaya katıldı');
    case 'leave':return n(x.from)+' odadan ayrıldı';
    case 'owner':return n(x.text)+' artık odanın kurucusu';
    case 'kick':return n(x.text)+' odadan çıkarıldı'}
  return ''}
function mnOpen(){
  if(MN.root||RM_PH)return;
  if(!RM.sub||!RM.room)return toast('Önce bir odaya gir');
  RM.mini=true;try{localStorage.setItem('rm.mini',RM.sub)}catch(e){}
  const title=h('b'),badge=h('span',{class:'mn-badge',hidden:''});
  const ib=(t,l,f,c)=>h('button',{type:'button',class:c||'','aria-label':l,title:l,text:t,onclick:f});
  const pipB=h('button',{type:'button','aria-label':'Site dışına çıkar: diğer pencerelerin üstünde sabit kalır',title:'Site dışına çıkar ve sabitle',onclick:mnPip});
  pipB.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="width:16px;height:16px"><rect x="3" y="5" width="18" height="14" rx="2"/><rect x="12" y="11" width="6" height="5" rx="1" fill="currentColor"/></svg>';
  const pinB=h('button',{type:'button',class:'mn-pin','aria-label':'Sabitleme modu',title:'Sabitleme modu: pencere diğer pencerelerin üstünde sabit kalır',text:'📌',onclick:()=>mnSetPin(!MN.pin)});
  if(!window.documentPictureInPicture||window.tPipOK===false){pipB.style.display='none';pinB.style.display='none'}   /* site dışı pencere yoksa (Android uygulaması vb.) yalnızca site içi mini pencere */
  const colB=ib('–','Küçült / aç',()=>{MN.col=!MN.col;MN.root.classList.toggle('col',MN.col);mnLayout();mnDraw()},'mn-col');
  const hd=h('div',{class:'mn-hd'},[title,badge,pinB,pipB,colB,ib('✕','Mini pencereyi kapat',()=>{if(MN.pin)mnSetPin(false);mnClose()})]);
  const strip=h('div',{class:'mn-strip'}),chat=h('div',{class:'mn-chat'}),typ=h('div',{class:'mn-typ'});
  const inp=h('input',{class:'fin',maxlength:'500',placeholder:'Mesaj yaz…',autocomplete:'off','aria-label':'Mesaj'});
  const sendB=h('button',{type:'button',class:'qc',text:'Gönder'});
  const send=async()=>{const t=inp.value.trim().slice(0,500),id=RM.sub;if(!t||!id)return;inp.value='';
    try{await T(rcol(id,'msgs').add({from:me(),text:t,t:stamp(),exp:EXP()}));MN.stick=true}catch(e){inp.value=t;toast('Gönderilemedi')}};
  sendB.onclick=send;inp.addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();send()}});
  inp.addEventListener('input',()=>{if(inp.value)typPing()});
  const bar=h('div',{class:'mn-bar'},[inp,sendB]);
  /* kendi sayacın: site dışı pencere tek olabildiği için yüzen sayaç yerine burada; süre, başlat / duraklat / bitir */
  const myC=h('b',{class:'mn-myc',text:'00:00'}),myS=h('small',{class:'mn-mys'}),myB=h('div',{class:'mn-myb'});
  const me_=h('div',{class:'mn-me'},[h('div',{class:'mn-myt'},[myC,myS]),myB]);
  const root=h('div',{class:'mn',role:'dialog','aria-label':'Mini oda penceresi'},[hd,me_,strip,chat,typ,bar]);
  Object.assign(MN,{root,title,badge,pinB,strip,chat,typ,myC,myS,myB,mk:'',sig:'',csig:'',stick:true,col:false});
  const all=allMsgs().filter(x=>!x.k);MN.seen=all.reduce((a,x)=>Math.max(a,ms(x.t)),0);
  if(MN.pos.x==null){MN.pos.x=innerWidth-340;MN.pos.y=innerHeight-470}
  document.body.append(root);
  chat.addEventListener('scroll',()=>{MN.stick=chat.scrollHeight-chat.scrollTop-chat.clientHeight<40},{passive:true});
  /* sürükle (yalnızca site içinde) */
  hd.addEventListener('pointerdown',e=>{if(MN.pw||e.button>0||e.target.closest('button'))return;e.preventDefault();
    const sx=e.clientX,sy=e.clientY,x0=MN.pos.x,y0=MN.pos.y,id=e.pointerId;try{hd.setPointerCapture(id)}catch(x){}
    const mv=ev=>{if(ev.pointerId!==id)return;MN.pos.x=x0+ev.clientX-sx;MN.pos.y=y0+ev.clientY-sy;mnLayout()};
    const up=ev=>{if(ev.pointerId!==id)return;hd.removeEventListener('pointermove',mv);hd.removeEventListener('pointerup',up);hd.removeEventListener('pointercancel',up);mnKeep()};
    hd.addEventListener('pointermove',mv);hd.addEventListener('pointerup',up);hd.addEventListener('pointercancel',up)});
  MN.iv=setInterval(mnDraw,1000);
  mnLayout();mnDraw();
}
function mnLayout(){const r=MN.root;if(!r||MN.pw)return;
  const w=r.offsetWidth||320,hh=r.offsetHeight||440;
  MN.pos.x=Math.max(0,Math.min(MN.pos.x,innerWidth-w));MN.pos.y=Math.max(0,Math.min(MN.pos.y,innerHeight-Math.min(hh,innerHeight)));
  r.style.transform='translate('+Math.round(MN.pos.x)+'px,'+Math.round(MN.pos.y)+'px)'}
addEventListener('resize',()=>mnLayout());
/* sayfa yenilenince açık olan mini oda geri gelir. Açılıştaki ilk 90 sn boyunca bir şey kapatırsa yeniden açılır.
   Site dışı penceredeyse tarayıcı izin vermediği için ilk dokunuşta yeniden dışarı alınır. */
const T0=Date.now();
function mnRestore(){if(RM_PH||MN.root||Date.now()-T0>90000||!RM.ready)return;let id=null;try{id=localStorage.getItem('rm.mini')}catch(e){}
  if(!id||!RM.mine.some(r=>r.id===id))return;
  clearTimeout(RM.mrT);RM.mrT=setTimeout(()=>{if(MN.root)return;
    if(RM.sub!==id){const c=RM.cur;RM.cur=id;enter();if(location.hash!=='#oda')RM.cur=c}
    mnOpen();
    let pp=null;try{pp=localStorage.getItem('rm.pip')}catch(e){}
    if(MN.root&&pp==='1'&&window.documentPictureInPicture&&!RM.pipArm){RM.pipArm=1;
      const go1=e=>{removeEventListener('pointerdown',go1,true);removeEventListener('keydown',go1,true);RM.pipArm=0;if(MN.root&&!MN.pw)mnPip()};
      addEventListener('pointerdown',go1,true);addEventListener('keydown',go1,true)}},500)}
setInterval(mnRestore,2000);
function mnClose(skip){
  const r=MN.root;RM.mini=false;if(r&&!skip&&!RM.unloading)try{localStorage.removeItem('rm.mini');localStorage.removeItem('rm.pip')}catch(e){}
  clearInterval(MN.iv);clearInterval(MN.piv);MN.iv=MN.piv=0;
  const w=MN.pw;MN.pw=null;if(w){MN.prog=true;try{w.close()}catch(e){}}
  if(r)r.remove();MN.root=null;
  if(!skip&&RM.sub&&location.hash!=='#oda')closeRoom(true)}   /* sayfa açık değilse oda dinleyicileri de kapanır */
function mnDraw(){
  const root=MN.root;if(!root)return;
  if(!RM.sub||!RM.room)return mnClose(true);
  const r=RM.room,pip=!!MN.pw,doc=pip?MN.pw.document:document;
  root.hidden=!pip&&location.hash==='#oda';   /* oda sayfası açıkken zaten ortada */
  if(pip){const d=doc.documentElement,m=document.documentElement;d.className=m.className;['data-theme','data-dv'].forEach(a=>{const v=m.getAttribute(a);v==null?d.removeAttribute(a):d.setAttribute(a,v)})}
  MN.title.textContent=(r.vis==='priv'?'🔒 ':'🌐 ')+clip(r.name,22);MN.pinB.classList.toggle('on',MN.pin);
  /* kendi sayacın */
  {const ck=$('#clock'),on=!!S.run,rid=RM.sub,here=!!rid&&S.room===rid,inBrk=!!(S.brk||(S.pa&&S.rbrk)),k=(on?(S.pa?'p':'r'):'i')+(inBrk?'b':'')+(on&&!here?'x':'');
    MN.myC.textContent=ck?ck.textContent:'00:00';MN.myS.textContent=!on?'Hazırlık':inBrk?'Moladasın':S.pa?'Duraklatıldı':!here?'Çalışıyorsun · bu odaya bağlı değil':'Çalışıyorsun';
    MN.root.classList.toggle('me-run',on&&!S.pa);
    if(k!==MN.mk){MN.mk=k;const b=(t,c,f)=>h('button',{type:'button',class:'mn-b '+c,text:t,onclick:e=>{e.stopPropagation();f();setTimeout(mnDraw,80)}});
      /* mola: sayacı duraklatır ve odaya "mola verdi" yazar; durdur: yalnızca duraklatır */
      const brk=()=>{if(S.pa)return;if(here){const c=RM.cur;RM.cur=rid;try{goBreak()}finally{RM.cur=c}}else $('#tpz').click()};
      const att=()=>{const c=RM.cur;RM.cur=rid;try{attach()}finally{RM.cur=c}};
      const stop=b('','stop',()=>$('#tgo').click());stop.setAttribute('aria-label','Bitir');stop.append(roomIcon('stop'));
      MN.myB.replaceChildren(...(!on?[b('Başlat','go',()=>{RM.want=rid;$('#tgo').click()})]
        :(S.pa||S.brk)?[b(inBrk?'Molayı bitir':'Devam','go',()=>{if(S.brk&&window.molaEnd)molaEnd();else $('#tpz').click()}),stop]
        :[b('Mola','pz',brk),b('Durdur','pz',()=>$('#tpz').click()),...(here?[]:[b('Bağla','go',att)]),stop]))}}
  /* üyeler */
  const mem=members(r);mem.forEach(loadProf);
  const ord={run:0,pause:1,lost:2,idle:3},rows=mem.map(u=>({u,p:mpres(u)})).sort((a,b)=>(ord[a.p.st]-ord[b.p.st])||(a.u===me()?-1:b.u===me()?1:0)||nameOf(a.u).localeCompare(nameOf(b.u),'tr'));
  const sig=rows.map(x=>x.u+':'+x.p.st+JSON.stringify(spEqOf(x.u))+((FR.prof[x.u]||{}).photo||'').length).join('|');
  if(sig!==MN.sig){MN.sig=sig;MN.strip.replaceChildren(...rows.map(({u,p})=>{const n=h('div',{class:'mn-m '+p.st},[avatar(u,26,false),h('span',{},[h('b',{text:u===me()?'Sen':clip(nameOf(u),9)}),h('small',{class:'t',text:stText(p)})])]);n._u=u;return n}))}
  else[...MN.strip.children].forEach(n=>{const t=n.querySelector('.t'),x=stText(mpres(n._u));if(t&&t.textContent!==x)t.textContent=x})
  /* sohbet */
  const m=allMsgs().filter(x=>!(x.hide||[]).includes(me())).slice(-30);
  const csig=m.map(x=>x.id+(x.edited?'e':'')+(x.text||'').length).join(',');
  if(csig!==MN.csig){MN.csig=csig;
    MN.chat.replaceChildren(...(m.length?m.map(x=>{
      if(x.k){const t=sysTxt(x);return t?h('div',{class:'mn-sys',text:t}):h('i',{hidden:''})}
      const own=x.from===me(),c=h('div',{class:'mn-msg'+(own?' my':'')});
      if(!own)c.append(h('span',{class:'mn-nm',text:nameOf(x.from)}));
      if(x.image){const u=safeImg(x.image);if(u)c.append(h('img',{src:u,alt:'Görsel',loading:'lazy'}))}
      if(x.text)c.append(document.createTextNode(x.text));return c}):[h('div',{class:'mn-sys',text:'Henüz mesaj yok'})]));
    if(MN.stick)MN.chat.scrollTop=MN.chat.scrollHeight}
  /* bildirim: pencere odakta değilken gelen mesajlar sayılır */
  const incoming=m.filter(x=>!x.k&&x.from!==me()&&ms(x.t)>MN.seen).length;
  const foc=pip?doc.hasFocus():(!MN.col&&!document.hidden);
  if(foc||!incoming){if(foc)MN.seen=m.reduce((a,x)=>x.k?a:Math.max(a,ms(x.t)),MN.seen)}
  MN.badge.hidden=!incoming;MN.badge.textContent=incoming>9?'9+':incoming;
  root.classList.toggle('unread',!!incoming);
  const t=typTxt();if(MN.typ.textContent!==t)MN.typ.textContent=t;
  if(!pip)mnLayout()}
/* Sabitleme modu: açıkken pencere hemen site dışına çıkar; elle kapatılırsa mod kapanır.
   Tarayıcı site dışı pencereyi yalnızca bir tıklamayla açtırır; sayfa yenilenince / oda yeniden açılınca ilk tıklamada kendiliğinden geri gelir. */
function mnSetPin(v){MN.pin=v;try{localStorage.setItem('rmini.pin',v?'1':'0')}catch(e){}
  if(MN.pinB)MN.pinB.classList.toggle('on',v);
  if(v){if(!MN.root)mnOpen();if(MN.root&&!MN.pw)mnPip()}
  else if(MN.pw){MN.prog=true;try{MN.pw.close()}catch(e){}}}
document.addEventListener('click',e=>{
  if(!MN.pin||MN.pw||MN.busy||!RM.sub||!RM.room)return;
  if(e.target.closest&&e.target.closest('#rm-mini,.mn,.sheet'))return;
  if(!MN.root)mnOpen();if(MN.root)mnPip()},true);
/* site dışına çıkar: aynı pencere, diğer pencerelerin üstünde sabit kalır (Document Picture-in-Picture) */
async function mnPip(){
  if(!MN.root)return;
  if(MN.pw){MN.prog=true;try{MN.pw.close()}catch(e){}return}
  if(MN.busy)return;
  if(!window.documentPictureInPicture)return toast('Bu tarayıcı site dışı pencereyi desteklemiyor. Chrome veya Edge dene');
  MN.busy=true;
  try{
    const w=await documentPictureInPicture.requestWindow({width:340,height:480});
    MN.busy=false;
    if(!MN.root){w.close();return}
    const d=w.document;d.title='Studora oda';
    d.head.append(h('meta',{charset:'utf-8'}),h('base',{href:location.href}));
    document.querySelectorAll('link[rel="stylesheet"],style').forEach(n=>d.head.append(n.cloneNode(true)));
    d.head.append(h('style',{text:'html,body{margin:0;height:100%;overflow:hidden;background:var(--bg)}'}));
    MN.pw=w;try{localStorage.setItem('rm.pip','1')}catch(e){}MN.root.classList.add('pip');MN.root.classList.remove('col');MN.col=false;MN.root.style.transform='none';MN.root.hidden=false;
    d.body.append(MN.root);
    MN.piv=w.setInterval(mnDraw,500);mnDraw();
    w.addEventListener('pagehide',()=>{if(MN.pw!==w)return;clearInterval(MN.piv);MN.pw=null;if(!RM.unloading)try{localStorage.removeItem('rm.pip')}catch(e){}
      if(!MN.prog&&MN.pin&&!(window.unl))mnSetPin(false);MN.prog=false;   /* sabitliyken pencereyi elle kapatmak sabitlemeyi kapatır */
      if(MN.root){MN.root.classList.remove('pip');document.body.append(MN.root);mnLayout();mnDraw()}})
  }catch(e){MN.busy=false;console.warn('Mini PiP',e);toast('Pencere açılamadı. Chrome veya Edge’i güncel tut')}}

/* ---------- Dinleyiciler (giriş / çıkış) ---------- */
function start(){
  stop();RM.ready=false;RM.invFirst=true;
  RM.gun.push(rooms().where('members','array-contains',me()).onSnapshot(q=>{RM.mine=q.docs.map(d=>({id:d.id,...d.data()}));RM.ready=true;
    RM.mine.forEach(r=>(r.members||[]).forEach(loadProf));
    if(RM.cur&&RM.sub===RM.cur&&!RM.room)RM.room=RM.mine.find(r=>r.id===RM.cur)||null;
    /* sayfa yenilenince açık olan mini oda geri gelir (site içi; site dışı pencere tarayıcı gereği bir dokunuş ister) */
    mnRestore();
    if(RM.listOn){drawList();liveSubs()}},e=>{console.error('Odalar yüklenemedi',e);RM.ready=false}));
  RM.gun.push(db.collection('roomInv').where('to','==',me()).onSnapshot(q=>{
    const old=new Set(RM.inv.map(i=>i.id));RM.inv=q.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>ms(b.t)-ms(a.t));
    RM.inv.forEach(i=>loadProf(i.from));
    if(!RM.invFirst)RM.inv.filter(i=>!old.has(i.id)).forEach(i=>toast(nameOf(i.from)+' seni «'+clip(i.name,24)+'» odasına davet etti'));
    RM.invFirst=false;homeBadge();if(RM.listOn)drawList()},()=>{}))}
function stop(){RM.gun.forEach(u=>u());RM.gun=[];closeRoom();listLeave();Object.assign(RM,{mine:[],pub:[],inv:[],ready:false,pubAt:0,liveAt:0,live:{}});homeBadge()}
{const fs=frStart;frStart=function(){fs.apply(this,arguments);try{start()}catch(e){console.error(e)}}}
{const fo=frStop;frStop=function(){try{stop()}catch(e){}return fo.apply(this,arguments)}}
{const rt=route;route=function(first){rt(first);
  const p=location.hash.slice(1);
  document.documentElement.classList.toggle('in-chat',p==='sohbet'||p==='oda');
  if(p==='oda')enter();else if(p!=='profil'&&RM.sub&&!RM.mini)closeRoom(true);
  if(p==='odalar'){lastSet('');RM.cur=null;listEnter()}else if(RM.listOn)listLeave()}}
})();
