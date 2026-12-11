/* SP (Study Points): kazanma, cüzdan, görevler, mağaza, sıralama. Firestore: sp/{ad}, sp/{ad}/tx, sp/{ad}/inv, spEq/{ad} */
const SP_CAP=400,SP_DAY=()=>Math.floor((Date.now()+10800000)/864e5),SP_SV=()=>firebase.firestore.FieldValue.serverTimestamp();
const SP_LV=[[0,'Çaylak'],[500,'Çalışkan'],[1500,'Bilgin'],[4000,'Usta'],[10000,'Efsane']];
const SP_CAT=[
{id:'th1',k:'theme',n:'Gün Batımı',e:'🌅',p:100,d:'SP sayfası ve kartın turuncu-pembe olur',v:'linear-gradient(135deg,#ff7e5f,#feb47b)'},
{id:'th2',k:'theme',n:'Okyanus',e:'🌊',p:250,d:'Mavi-turkuaz kart teması',v:'linear-gradient(135deg,#2193b0,#6dd5ed)'},
{id:'th3',k:'theme',n:'Orman',e:'🌲',p:500,d:'Yeşil kart teması',v:'linear-gradient(135deg,#11998e,#38ef7d)'},
{id:'fr1',k:'frame',n:'Altın Çerçeve',e:'🟡',p:200,d:'Avatarın etrafında altın halka',v:'#ffcc00'},
{id:'fr2',k:'frame',n:'Neon Çerçeve',e:'🟣',p:400,d:'Avatarın etrafında neon halka',v:'#bf5af2'},
{id:'fr3',k:'frame',n:'Elmas Çerçeve',e:'💎',p:800,d:'Avatarın etrafında elmas mavisi halka',v:'#64d2ff'},
{id:'bd1',k:'badge',n:'Baykuş',e:'🦉',p:150,d:'Adının yanında görünür',v:'🦉'},
{id:'bd2',k:'badge',n:'Roket',e:'🚀',p:300,d:'Adının yanında görünür',v:'🚀'},
{id:'bd3',k:'badge',n:'Taç',e:'👑',p:600,d:'Adının yanında görünür',v:'👑'},
{id:'ti1',k:'title',n:'Gece Kuşu',e:'🌙',p:200,d:'Sıralamada unvan olarak görünür',v:'Gece Kuşu'},
{id:'ti2',k:'title',n:'Odak Ustası',e:'🎯',p:350,d:'Sıralamada unvan olarak görünür',v:'Odak Ustası'},
{id:'ti3',k:'title',n:'Kitap Kurdu',e:'📖',p:500,d:'Sıralamada unvan olarak görünür',v:'Kitap Kurdu'},
{id:'ch1',k:'chat',n:'Pembe Balon',e:'💬',p:250,d:'Sohbetteki mesaj balonların pembe olur',v:'rgba(214,51,132,.94)'},
{id:'ch2',k:'chat',n:'Altın Balon',e:'✨',p:700,d:'Sohbetteki mesaj balonların altın olur',v:'rgba(170,120,10,.94)'}];
const SPK={theme:'Profil temaları',frame:'Profil çerçeveleri',badge:'Özel rozetler',title:'Özel unvanlar',chat:'Sohbet özelleştirmeleri'};
const SPX={sp:{earned:0,bal:0,spent:0},tx:[],inv:{},eq:{},tab:'w',lb:null,eqAll:{},CL:new Set(),busy:false,capDay:0,on:false};
const spLevel=e=>{let i=0;SP_LV.forEach((l,j)=>{if(e>=l[0])i=j});const n=SP_LV[i+1];return{i,name:SP_LV[i][1],next:n?n[0]:0,from:SP_LV[i][0]}};
const spCat=id=>SP_CAT.find(x=>x.id===id);
const spFmt=n=>(n||0).toLocaleString('tr-TR');
(()=>{const s=document.createElement('style');s.textContent='.sp-tabs{display:flex;gap:6px;margin:6px 0 14px}.sp-tabs button{flex:1;text-align:center;padding:9px 4px;border-radius:12px;background:var(--card);font-weight:600;font-size:14px}.sp-tabs button.on{background:var(--blue);color:#fff}.sp-hero{border-radius:20px;padding:20px;color:#fff;background:linear-gradient(135deg,#5e5ce6,#bf5af2);box-shadow:0 8px 24px #0003}.sp-big{font-size:38px;font-weight:800}.sp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sp-it{background:var(--card);border-radius:16px;padding:14px;text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center}.sp-it .e{font-size:38px}.sp-it small{color:var(--mut);font-size:12px;min-height:30px}.sp-b{background:var(--blue);color:#fff;border-radius:10px;padding:8px 12px;font-weight:700;width:100%;text-align:center}.sp-b.g{background:var(--off);color:var(--ink)}.sp-row{display:flex;align-items:center;gap:10px;padding:11px 14px;background:var(--card);border-radius:14px;margin-bottom:8px}.sp-row .g{flex:1;min-width:0}.sp-av{border-radius:50%;padding:2px;display:inline-flex}.sp-pop{position:fixed;left:50%;top:38%;transform:translateX(-50%);font-size:34px;font-weight:800;color:#ffcc00;text-shadow:0 2px 12px #000a;z-index:99;pointer-events:none;animation:sppop 1.6s ease-out forwards}@keyframes sppop{0%{opacity:0;transform:translate(-50%,20px) scale(.6)}20%{opacity:1;transform:translate(-50%,0) scale(1.15)}100%{opacity:0;transform:translate(-50%,-70px) scale(1)}}@media(prefers-reduced-motion:reduce){.sp-pop{animation-duration:.01s}}';document.head.append(s)})();
function spPop(a){const e=h('div',{class:'sp-pop',text:(a>0?'+':'')+a+' SP ⭐'});document.body.append(e);setTimeout(()=>e.remove(),1700)}
const spKey=()=>'spc.'+me();
function spCached(){try{JSON.parse(localStorage.getItem(spKey())||'[]').forEach(k=>SPX.CL.add(k))}catch(e){}}
function spCache(){try{localStorage.setItem(spKey(),JSON.stringify([...SPX.CL].slice(-1500)))}catch(e){}}
function spInit(){if(SPX.on||!auth.currentUser||!S)return;SPX.on=true;spCached();const r=db.collection('sp').doc(me());
 r.onSnapshot(s=>{if(s.exists)SPX.sp=s.data();spDraw()},()=>{});
 r.collection('tx').orderBy('t','desc').limit(300).onSnapshot(q=>{SPX.tx=q.docs.map(d=>({k:d.id,...d.data()}));SPX.tx.forEach(x=>SPX.CL.add(x.k));spCache();spDraw()},()=>{});
 r.collection('inv').onSnapshot(q=>{SPX.inv={};q.docs.forEach(d=>SPX.inv[d.id]=1);spDraw()},()=>{});
 db.collection('spEq').doc(me()).onSnapshot(s=>{SPX.eq=s.exists?s.data():{};document.documentElement.style.setProperty('--spmine',(spCat(SPX.eq.chat)||{}).v||'');spDraw()},()=>{})}
/* Kazanılabilecek ödüller: yalnızca sayaçla (kronometre) kaydedilen çalışma süresi sayılır */
function spCandidates(){const d=today(),out=[],L=S.log||[],tm=L.filter(e=>e.d===d&&e.k==='t').reduce((a,e)=>a+e.m,0);
 Object.keys(S.st||{}).forEach(id=>{if(S.st[id]===2)out.push({k:'topic:'+id,y:'topic',a:30})});
 visible().forEach(s=>{if(pct(s)===100)out.push({k:'course:'+s.id,y:'course',a:100})});
 if(tm>=20)out.push({k:'m20:'+d,y:'m20',a:15});if(tm>=30)out.push({k:'m30:'+d,y:'m30',a:25});
 const dg=tm>=(S.dg||4)*60;if(dg)out.push({k:'dg:'+d,y:'dg',a:40});
 const st=streak(),sd=n=>{const x=new Date();x.setDate(x.getDate()-n+1);return x.toLocaleDateString('sv')};
 if(st>=3)out.push({k:'s3:'+sd(st),y:'s3',a:30});if(st>=7)out.push({k:'s7:'+sd(st),y:'s7',a:100});
 spQuests().forEach(q=>{if(q.done)out.push({k:'quest:'+q.key,y:'quest',a:20})});return out}
function spQuests(){const d=today(),L=S.log||[],tm=L.filter(e=>e.d===d&&e.k==='t').reduce((a,e)=>a+e.m,0),tt=SPX.tx.filter(x=>x.y==='topic'&&x.d===d).length;
 const mo=new Date();mo.setDate(mo.getDate()-((mo.getDay()+6)%7));const w=mo.toLocaleDateString('sv'),wd=new Set(L.filter(e=>e.k==='t'&&e.d>=w).map(e=>e.d)).size;
 return[{key:d+':q20',n:'20 dakika ders çalış (sayaçla)',now:Math.min(tm,20),max:20,done:tm>=20,w:0},{key:d+':qt',n:'1 konu tamamla',now:Math.min(tt,1),max:1,done:tt>=1,w:0},{key:d+':qg',n:'Günlük çalışma hedefini tamamla',now:Math.min(tm,(S.dg||4)*60),max:(S.dg||4)*60,done:tm>=(S.dg||4)*60,w:0},{key:'W'+w+':qw5',n:'Haftalık: 5 farklı gün çalış',now:Math.min(wd,5),max:5,done:wd>=5,w:1}]}
async function spClaim(c){const r=db.collection('sp').doc(me());
 await db.runTransaction(async t=>{const s=await t.get(r),o=s.exists?s.data():{},dn=SP_DAY(),de=(o.day===dn?o.dayEarn||0:0)+c.a;if(de>SP_CAP)throw Error('cap');
  t.set(r.collection('tx').doc(c.k),{y:c.y,a:c.a,d:today(),t:SP_SV()});
  t.set(r,{earned:(o.earned||0)+c.a,bal:(o.bal||0)+c.a,spent:o.spent||0,day:dn,dayEarn:de,last:c.k})})}
async function spTick(){if(!S||!auth||!auth.currentUser||typeof me!=='function')return;spInit();if(SPX.busy||SPX.capDay===SP_DAY())return;SPX.busy=true;
 try{for(const c of spCandidates()){if(SPX.CL.has(c.k))continue;try{await spClaim(c);SPX.CL.add(c.k);spPop(c.a)}catch(e){if(e.message==='cap'){SPX.capDay=SP_DAY();toast('Günlük SP sınırına ulaştın');break}if(e.code==='permission-denied'||e.code==='already-exists'){SPX.CL.add(c.k)}else break}}}finally{SPX.busy=false;spCache()}}
async function spBuy(it){if(SPX.inv[it.id])return toast('Bu ürüne zaten sahipsin');const r=db.collection('sp').doc(me());
 try{await db.runTransaction(async t=>{const s=await t.get(r),o=s.exists?s.data():{};if((o.bal||0)<it.p)throw Error('yetersiz');const k='buy:'+it.id+':'+Date.now().toString(36);
  t.set(r.collection('tx').doc(k),{y:'buy',a:-it.p,d:today(),t:SP_SV(),i:it.id});t.set(r.collection('inv').doc(it.id),{n:it.n,t:SP_SV()});
  t.set(r,{earned:o.earned||0,bal:o.bal-it.p,spent:(o.spent||0)+it.p,day:o.day||0,dayEarn:o.dayEarn||0,last:k})});spPop(-it.p);toast('Satın alındı: '+it.n+' ✅')}
 catch(e){toast(e.message==='yetersiz'?'Yetersiz SP ❌':'Satın alma başarısız ❌ ('+(e.code||e.message)+')')}}
async function spEquip(it){const cur=SPX.eq[it.k]===it.id;try{await db.collection('spEq').doc(me()).set({[it.k]:cur?'':it.id},{merge:true});toast(cur?'Çıkarıldı':'Kuşanıldı ✅')}catch(e){toast('Yapılamadı ('+(e.code||e.message)+')')}}
function spAv(u,sz,eq){const f=(spCat((eq||{}).frame)||{}).v;const w=h('span',{class:'sp-av',style:f?'background:'+f:''});w.append(avatar(u,sz,false));return w}
function spName(u,eq){const e=eq||{};return[(spCat(e.badge)||{}).v||'',' ',(FR.prof[u]||{}).name||dec(u),(spCat(e.title)?'  · '+spCat(e.title).v:'')].join('')}
async function spLoadLb(){try{const q=await db.collection('sp').orderBy('earned','desc').limit(20).get();SPX.lb=q.docs.map(d=>({u:d.id,...d.data()}));const e=await db.collection('spEq').get();SPX.eqAll={};e.docs.forEach(d=>SPX.eqAll[d.id]=d.data())}catch(e){SPX.lb=[]}spDraw()}
function spDraw(){const R=$('#sp-root');if(!R||!S)return;R.replaceChildren();const sp=SPX.sp,lv=spLevel(sp.earned||0),th=(spCat(SPX.eq.theme)||{}).v;
 const pc=lv.next?Math.min(100,Math.round(((sp.earned||0)-lv.from)/(lv.next-lv.from)*100)):100;
 R.append(h('div',{class:'sp-hero',style:th?'background:'+th:''},[h('div',{style:'display:flex;align-items:center;gap:12px'},[spAv(me(),52,SPX.eq),h('div',{},[h('b',{text:spName(me(),SPX.eq)}),h('div',{text:lv.name+' · Seviye '+(lv.i+1)})])]),h('div',{class:'sp-big',text:'⭐ '+spFmt(sp.bal)+' SP'}),h('div',{text:'Toplam kazanılan: '+spFmt(sp.earned)+' · Harcanan: '+spFmt(sp.spent)}),h('div',{class:'bar',style:'margin-top:10px'},h('i',{style:'width:'+pc+'%'})),h('small',{text:lv.next?(lv.next-(sp.earned||0))+' SP sonra '+SP_LV[lv.i+1][1]:'En üst seviye 🏆'})]));
 const tabs=h('div',{class:'sp-tabs'});[['w','Geçmiş'],['q','Görevler'],['s','Mağaza'],['l','Sıralama']].forEach(([k,t])=>tabs.append(h('button',{class:SPX.tab===k?'on':'',text:t,onclick:()=>{SPX.tab=k;if(k==='l')spLoadLb();spDraw()}})));R.append(h('div',{style:'height:12px'}),tabs);
 if(SPX.tab==='w'){if(!SPX.tx.length)R.append(h('div',{class:'empty',text:'Henüz SP işlemin yok. Sayaçla çalışmaya başla!'}));SPX.tx.slice(0,60).forEach(x=>{const nm={topic:'Konu tamamlandı',course:'Ders bitirildi',m20:'20 dk çalışma',m30:'30 dk çalışma',dg:'Günlük hedef',s3:'3 gün seri',s7:'7 gün seri',quest:'Görev ödülü',buy:'Satın alma: '+((spCat(x.i)||{}).n||'')}[x.y]||x.y;R.append(h('div',{class:'sp-row'},[h('div',{class:'g'},[h('b',{text:nm}),h('div',{class:'mut sm',text:x.d||''})]),h('b',{style:'color:'+(x.a>0?'var(--grn)':'var(--red)'),text:(x.a>0?'+':'')+x.a+' SP'})]))})}
 if(SPX.tab==='q'){const qs=spQuests();R.append(h('div',{class:'gl',text:'Günlük görevler (her gün yenilenir) · günlük SP sınırı '+SP_CAP}));qs.forEach(q=>{const got=SPX.CL.has('quest:'+q.key);R.append(h('div',{class:'sp-row'},[h('div',{class:'g'},[h('b',{text:(q.w?'📅 ':'')+q.n}),h('div',{class:'bar',style:'margin-top:6px'},h('i',{style:'width:'+Math.round(q.now/q.max*100)+'%'})),h('small',{class:'mut',text:q.now+'/'+q.max})]),h('b',{text:got?'✅ +20':q.done?'…':'+20 SP'})]))});R.append(h('div',{class:'mut sm',style:'margin-top:8px',text:'Konu +30 · 20 dk +15 · 30 dk +25 · günlük hedef +40 · ders bitirme +100 · 3 gün seri +30 · 7 gün seri +100. Süre ödülleri yalnızca sayaçla kaydedilen çalışmadan gelir.'}))}
 if(SPX.tab==='s'){Object.keys(SPK).forEach(k=>{R.append(h('div',{class:'gl',text:SPK[k]}));const g=h('div',{class:'sp-grid'});SP_CAT.filter(x=>x.k===k).forEach(it=>{const own=SPX.inv[it.id],on=SPX.eq[it.k]===it.id;g.append(h('div',{class:'sp-it'},[h('div',{class:'e',text:it.e}),h('b',{text:it.n}),h('small',{text:it.d}),h('b',{text:own?'Sahipsin':it.p+' SP'}),h('button',{class:'sp-b'+(own&&!on?' g':''),text:own?(on?'Çıkar':'Kuşan'):'Satın al',onclick:()=>own?spEquip(it):spBuy(it)})]))});R.append(g)})}
 if(SPX.tab==='l'){if(!SPX.lb){spLoadLb();R.append(h('div',{class:'empty',text:'Yükleniyor…'}));return}SPX.lb.forEach((x,i)=>{const e=SPX.eqAll[x.u]||{},l=spLevel(x.earned||0);R.append(h('div',{class:'sp-row',style:i<3?'background:linear-gradient(90deg,'+['#ffd60a55','#c7c7cc55','#cd7f3255'][i]+',var(--card))':''},[h('b',{text:i<3?['🥇','🥈','🥉'][i]:(i+1)+'.',style:'width:30px'}),spAv(x.u,i<3?44:36,e),h('div',{class:'g'},[h('b',{text:spName(x.u,e)}),h('div',{class:'mut sm',text:l.name})]),h('b',{text:spFmt(x.earned)+' SP'})]))});if(!SPX.lb.length)R.append(h('div',{class:'empty',text:'Sıralama boş.'}))}}
addEventListener('hashchange',()=>{if(location.hash==='#sp'){spInit();spDraw()}});setInterval(()=>{if(S)spTick()},20000);
