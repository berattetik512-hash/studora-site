/* SP (Study Points): kazanma, cüzdan, görevler, mağaza, sıralama. Firestore: sp/{ad}, sp/{ad}/tx, sp/{ad}/inv, spEq/{ad} */
const SP_CAP=2000,SP_DAY=()=>Math.floor((Date.now()+10800000)/864e5),SP_SV=()=>firebase.firestore.FieldValue.serverTimestamp();
const SP_LV=[[0,'Çaylak'],[500,'Çalışkan'],[1500,'Bilgin'],[4000,'Usta'],[10000,'Efsane']];
const SP_CAT=[
{id:'th1',k:'theme',n:'Gün Batımı',e:'🌅',p:100,d:'SP sayfası ve kartın turuncu-pembe olur',v:'linear-gradient(118deg,rgba(255,255,255,.16),transparent 42%),radial-gradient(110% 80% at 80% 105%,#ffb347,transparent 58%),radial-gradient(90% 70% at 8% 0%,#ff4d8d,transparent 62%),linear-gradient(160deg,#6d28d9,#e0457b 58%,#ff9f5a)',ov:.36},
{id:'th2',k:'theme',n:'Okyanus',e:'🌊',p:250,d:'Mavi-turkuaz kart teması',v:'linear-gradient(118deg,rgba(255,255,255,.16),transparent 42%),radial-gradient(100% 70% at 12% 108%,#5eead4,transparent 60%),radial-gradient(75% 60% at 92% 0%,#7dd3fc,transparent 62%),linear-gradient(165deg,#0ea5e9,#0369a1 55%,#0a3d6b)',ov:.36},
{id:'th3',k:'theme',n:'Orman',e:'🌲',p:500,d:'Yeşil kart teması',v:'linear-gradient(118deg,rgba(255,255,255,.16),transparent 42%),radial-gradient(80% 65% at 88% 0%,#bef264,transparent 58%),radial-gradient(95% 75% at 4% 104%,#2dd4bf,transparent 62%),linear-gradient(160deg,#10b981,#047857 56%,#064e3b)',ov:.36},
{id:'fr1',k:'frame',n:'Papatya Çerçeve',e:'',p:200,d:'Yaprak dokulu halkada bir papatya',v:'#fde68a',cf:'c1'},
{id:'fr2',k:'frame',n:'Neon Çerçeve',e:'',p:400,d:'Avatarın etrafında neon halka',v:'#bf5af2',cf:'c2',hide:1},
{id:'fr3',k:'frame',n:'Gezegen Çerçeve',e:'',p:800,d:'Yıldızlı yörüngede üç küçük gezegen döner',v:'#8b5cf6',cf:'c3'},
{id:'bd1',k:'badge',n:'Baykuş',e:'',p:150,d:'Adının yanında görünür',v:''},
{id:'bd2',k:'badge',n:'Roket',e:'',p:300,d:'Adının yanında görünür',v:''},
{id:'bd3',k:'badge',n:'Taç',e:'',p:600,d:'Adının yanında görünür',v:''},
{id:'bd4',k:'badge',n:'Şimşek',e:'',p:450,d:'Adının yanında görünür',v:''},
{id:'bd5',k:'badge',n:'Tek Boynuz',e:'',p:900,d:'Adının yanında görünür',v:''},
{id:'bd6',k:'badge',n:'Ejderha',e:'',p:1200,d:'Adının yanında görünür',v:''},
{id:'ti1',k:'title',n:'Gece Kuşu',e:'🌙',p:200,d:'Sıralamada unvan olarak görünür',v:'Gece Kuşu'},
{id:'ti2',k:'title',n:'Odak Ustası',e:'🎯',p:350,d:'Sıralamada unvan olarak görünür',v:'Odak Ustası'},
{id:'ti3',k:'title',n:'Kitap Kurdu',e:'📖',p:500,d:'Sıralamada unvan olarak görünür',v:'Kitap Kurdu'},
{id:'ti4',k:'title',n:'Net Canavarı',e:'🔥',p:650,d:'Sıralamada unvan olarak görünür',v:'Net Canavarı'},
{id:'ti5',k:'title',n:'Derece Adayı',e:'🏅',p:900,d:'Sıralamada unvan olarak görünür',v:'Derece Adayı'},
{id:'ti6',k:'title',n:'YKS Fatihi',e:'🏆',p:1500,d:'Sıralamada unvan olarak görünür',v:'YKS Fatihi'},
{id:'ch1',k:'chat',n:'Pembe Balon',e:'',p:250,d:'Pudra pembesi',v:''},
{id:'ch2',k:'chat',n:'Gün Batımı Balon',e:'',p:700,d:'Mürdümden kiremit tonuna geçiş',v:''},
{id:'th4',k:'theme',n:'Lavanta',e:'💜',p:300,d:'Pastel mor-pembe kart teması',v:'linear-gradient(118deg,rgba(255,255,255,.16),transparent 42%),radial-gradient(80% 65% at 92% 8%,#f9a8d4,transparent 60%),radial-gradient(95% 75% at 2% 100%,#93c5fd,transparent 62%),linear-gradient(160deg,#c4b5fd,#8b5cf6 58%,#6d28d9)',ov:.36},
{id:'th5',k:'theme',n:'Kiraz',e:'🍒',p:400,d:'Canlı kırmızı kart teması',v:'linear-gradient(118deg,rgba(255,255,255,.16),transparent 42%),radial-gradient(80% 65% at 90% 0%,#fda4af,transparent 56%),radial-gradient(95% 75% at 0% 102%,#9f1239,transparent 66%),linear-gradient(160deg,#fb4b6b,#be123c 56%,#7f1034)',ov:.36},
{id:'th6',k:'theme',n:'Gece Mavisi',e:'🌌',p:700,d:'Derin mavi-mor kart teması',v:'linear-gradient(135deg,#4776e6,#8e54e9)'},
{id:'th7',k:'theme',n:'Aurora',e:'🌠',p:1200,d:'Kuzey ışıkları: yeşil-turkuaz-mor',v:'linear-gradient(135deg,#00f5a0,#00d9f5,#7b61ff)'},
{id:'fr4',k:'frame',n:'Dalga Çerçeve',e:'',p:300,d:'Akıp giden okyanus halkası',v:'#22b8cf',cf:'c4'},
{id:'fr5',k:'frame',n:'Gül Çerçeve',e:'',p:350,d:'Avatarın etrafında pembe halka',v:'#ff6ec7',cf:'c5'},
{id:'fr6',k:'frame',n:'Alev Çerçeve',e:'',p:600,d:'Avatarın etrafında turuncu alev halkası',v:'#ff6a00',cf:'c6'},
{id:'fr7',k:'frame',n:'Aurora Çerçeve',e:'',p:2500,d:'Nadir: renkleri sürekli akan, parlayan animasyonlu halka',v:'#64d2ff',an:'aurora'},
{id:'ch3',k:'chat',n:'Okyanus Balon',e:'',p:300,d:'Derin deniz mavisi',v:''},
{id:'ch4',k:'chat',n:'Mor Balon',e:'',p:350,d:'Mat mor',v:''},
{id:'ch5',k:'chat',n:'Yeşil Balon',e:'',p:350,d:'Koyu orman yeşili',v:''},
{id:'ch6',k:'chat',n:'Kalpli Balon',e:'',p:450,d:'Vişne çürüğü',v:''},
{id:'ch7',k:'chat',n:'Yıldızlı Balon',e:'',p:500,d:'Gece laciverti',v:''},
{id:'ch8',k:'chat',n:'Çiçekli Balon',e:'',p:550,d:'Gül kurusu',v:''},
{id:'ch9',k:'chat',n:'Karlı Balon',e:'',p:600,d:'Buz mavisi',v:''},
{id:'ch10',k:'chat',n:'Ateşli Balon',e:'',p:800,d:'Bakır kızılı',v:''},
{id:'ch11',k:'chat',n:'Galaksi Balon',e:'',p:3000,d:'Gece morundan eriğe geçiş',v:''}];
/* Premium ürünler: her türde biri yarı fiyatlı, biri en pahalı. Fiyatlar firestore.rules priceOf ile aynı olmalı. */
const spG=(id,k,n,e,p,d,v,o)=>SP_CAT.push(Object.assign({id,k,n,e,p,d,v,hot:1},o));
// A scene shares its palette across covers, cards, chat and the shop.
function spScene(id,n,p,d,file,y,shade,ov,colors){
 const [base,deep,accent,light,end]=colors;
 const rim='linear-gradient(120deg,'+accent+','+light+' 42%,'+end+' 78%,'+accent+')';
 const v='linear-gradient(110deg,'+base+shade+',transparent 65%,'+base+'26),url(img/'+file+'.webp?v=2) center '+y+'%/cover no-repeat,'+base;
 const bubble='linear-gradient(125deg,'+base+','+deep+')';
 const vars='--scene-accent:'+accent+';--scene-light:'+light+';--scene-end:'+end+';--scene-rim:'+rim+';--scene-bg:'+bubble+';';
 spG(id,'theme',n,'',p,d,v,{ov,leg:p>=20000?1:0,scene:{rim,accent,bubble,vars}})
}
spScene('th8','Sisli Orman',3000,'Sisli çam vadisi, yeşim ve nane tonlarında mesajlar.','sisli-orman',43,'66',.49,['#062c30','#19524e','#37b49a','#b6f6da','#5daeaf']);
spScene('th9','Vargas',10000,'Siyah zeminde altın ışıklar ve ince sarı mesaj kenarı.','vargas',48,'69',.54,['#14100b','#37301b','#efb51a','#fff498','#ffda27']);
spG('fr8','frame','Ay Yörüngesi','',5000,'Dönen gümüş hilaller ve yıldız ışıltıları','#cbd5e1',{ring:'px1'});
spG('fr9','frame','Takımyıldız','✨',10000,'En özel: obsidyen halka, altın taşlar ve takımyıldız','#d4af6a',{ring:'px2'});
spG('bd7','badge','Pusula','',2500,'Adının yanında görünür','');
spG('bd8','badge','Zirve','',5000,'En özel rozet: zirve arması','');
/* Davet rozeti: satılmaz; arkadaş davetiyle (davet eden ve davet edilen) kazanılır */
spG('bd9','badge','Elçi','',0,'Arkadaş davetiyle kazanılır','',{hide:1,ref:1});
spG('ti7','title','İstikrar','✦',3500,'Sade unvan','✦ İstikrar');
spG('ti8','title','Zirve Yolcusu','✧',7000,'En özel unvan','✦ Zirve Yolcusu ✦');
spG('ch12','chat','Duman Balon','',4000,'Füme mavi','');
spG('ch13','chat','Obsidyen Balon','',8000,'İnce altın kenarlı antrasit','');
/* Efsanevi seri (20k / 35k / 50k): firestore.rules priceMap ile aynı fiyatlar */
spG('fr10','frame','Güneş Tacı','☀️',20000,'Mitik: dönen altın ışınlar, yörüngede üç küçük güneş','#ffb000',{ring:'px3',leg:1});
spG('ch14','chat','Kuzey Işıkları Balon','',35000,'Gece mavisinden kuzey yeşiline geçiş','',{leg:1});
spScene('th11','Bluecraft',28000,'Mavi vadi, hareketli kuzey ışığı çerçevesi ve sade mavi balon.','bluecraft',56,'49',.36,['#071d46','#143f79','#468bff','#85fff0','#73baff']);
spG('th10','theme','Nebula','',50000,'Mitik: pembe ve mavi gaz bulutları, parlayan yıldız çekirdeği ve halkalı altın gezegen. Mesajlarına ince bir Nebula çerçevesi ekler.','url(img/nebula.webp) 68% center/cover no-repeat,#120829',{ov:.32,leg:1});
spG('ti9','title','Efsane','♛',50000,'Mitik unvan: adının yanında taçlı altın yazı','♛ Efsane ♛',{leg:1});
/* Seviye çerçeveleri: satın alınmaz, XP seviyesi yeterliyse açılır (Envanter > Seviye). Kuşanılınca profil çerçevesi olur. */
const SP_LVF=[[5,'Bronz','','#d08a4a'],[10,'Gümüş','','#c7d0da'],[20,'Altın','','#ffd34d'],[30,'Zümrüt','','#34d399'],[40,'Safir','','#38bdf8'],[50,'Ametist','','#c084fc'],[60,'Yakut','','#fb7185'],[70,'Elmas','','#a5f3fc'],[80,'Alev','','#fb923c'],[90,'Aurora','','#a78bfa'],[100,'Efsane','','#fde047']].map(([l,n,e,v])=>({id:'lv'+l,k:'frame',lv:l,n:n+' · Sv '+l,e,d:'Seviye '+l+' ödülü',p:0,v}));
const SPK={theme:'Profil temaları',frame:'Profil çerçeveleri',badge:'Özel rozetler',title:'Özel unvanlar',chat:'Sohbet özelleştirmeleri'};
const SPX={sp:{earned:0,bal:0,spent:0},tx:[],inv:{},eq:{},tab:'q',lbf:'fr',lb:null,eqAll:{},CL:new Set(),busy:false,capDay:0,on:false,ready:false,pn:0};
const spLevel=e=>{let i=0;SP_LV.forEach((l,j)=>{if(e>=l[0])i=j});const n=SP_LV[i+1];return{i,name:SP_LV[i][1],next:n?n[0]:0,from:SP_LV[i][0]}};
const spCat=id=>{if(/^sf\d+$/.test(id||''))return{id,k:'frz',n:'Seri dondurucu',e:'🧊',p:SP_FZ,d:'Seriyi korur'};const x=SP_CAT.find(x=>x.id===id)||SP_LVF.find(x=>x.id===id);if(x&&id==='ti6'&&typeof S!=='undefined'&&S){const n=S.exam==='kpss'?'KPSS Fatihi':(S.parts||[]).includes('ydt')?'YDT Fatihi':'YKS Fatihi';return Object.assign({},x,{n,v:n})}return x};
const spFmt=n=>(n||0).toLocaleString('tr-TR');
(()=>{const s=document.createElement('style');s.textContent='.sp-tabs{display:flex;gap:4px;padding:4px;background:var(--card);border-radius:14px;margin:14px 0}.sp-tabs button{flex:1;text-align:center;padding:9px 2px;border-radius:10px;font-weight:600;font-size:13px;position:relative;transition:background .2s}.sp-tabs button.on{background:var(--blue);color:#fff;box-shadow:0 2px 10px #0a84ff55}.sp-dot{position:absolute;top:2px;right:4px;min-width:16px;height:16px;border-radius:8px;background:var(--red);color:#fff;font-size:10px;line-height:16px;text-align:center}.sp-hero{position:relative;overflow:hidden;border-radius:24px;padding:20px;color:#fff;background:linear-gradient(135deg,#5e5ce6,#bf5af2);box-shadow:0 12px 32px #5e5ce655}.sp-hero:after{content:"";position:absolute;right:-40px;top:-40px;width:170px;height:170px;border-radius:50%;background:#ffffff22}.sp-big{font-size:42px;font-weight:800;line-height:1.1;margin-top:10px}.sp-chips{display:flex;gap:8px;margin-top:12px}.sp-chip{flex:1;background:#ffffff26;border-radius:12px;padding:8px 10px}.sp-chip small{display:block;opacity:.85;font-size:11px}.sp-it{position:relative;background:var(--card);border-radius:18px;padding:14px 12px;text-align:center;display:flex;flex-direction:column;gap:6px;align-items:center;transition:transform .25s}.sp-it:active{transform:scale(.97)}.sp-it.own{outline:2px solid var(--grn)}.sp-pv{width:68px;height:68px;border-radius:20px;display:flex;align-items:center;justify-content:center;font-size:34px;margin-bottom:2px}.sp-pr{background:var(--fill);border-radius:20px;padding:3px 12px;font-weight:700;font-size:13px}.sp-it small{color:var(--mut);font-size:12px;min-height:30px}.sp-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px}.sp-b{background:var(--blue);color:#fff;border-radius:12px;padding:9px 12px;font-weight:700;width:100%;text-align:center}.sp-b.g{background:var(--off);color:var(--ink)}.sp-claim{background:linear-gradient(135deg,#30d158,#0a9e3c);color:#fff;border-radius:12px;padding:9px 14px;font-weight:800;white-space:nowrap;animation:spglow 1.8s infinite}@keyframes spglow{50%{box-shadow:0 0 0 6px #30d15833}}.sp-row{display:flex;align-items:center;gap:10px;padding:12px 14px;background:var(--card);border-radius:16px;margin-bottom:8px}.sp-row .g{flex:1;min-width:0}.sp-sec{display:flex;justify-content:space-between;align-items:center;margin:16px 0 8px}.sp-av{border-radius:50%;padding:2px;display:inline-flex}.sp-pod{display:flex;align-items:flex-end;gap:8px;margin-bottom:14px}.sp-pc{flex:1;min-width:0;text-align:center;border-radius:20px;padding:12px 6px;display:flex;flex-direction:column;align-items:center;gap:4px;background:var(--card)}.sp-pc b.sm{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.sp-pc.p0{padding-bottom:28px;background:linear-gradient(180deg,#ffd60a55,var(--card))}.sp-pc.p1{background:linear-gradient(180deg,#c7c7cc55,var(--card))}.sp-pc.p2{background:linear-gradient(180deg,#cd7f3255,var(--card))}.sp-pop{position:fixed;left:50%;top:38%;transform:translateX(-50%);font-size:34px;font-weight:800;color:#ffcc00;text-shadow:0 2px 12px #000a;z-index:99;pointer-events:none;animation:sppop 1.6s ease-out forwards}@keyframes spgal{0%{background-position:0% 50%}50%{background-position:100% 50%}100%{background-position:0% 50%}}.spf-aurora{animation:spfa 5s linear infinite}@keyframes spfa{0%,100%{box-shadow:0 0 0 2px var(--bg),0 0 0 var(--rw) #64d2ff,0 0 14px 2px #64d2ff99}33%{box-shadow:0 0 0 2px var(--bg),0 0 0 var(--rw) #bf5af2,0 0 14px 2px #bf5af299}66%{box-shadow:0 0 0 2px var(--bg),0 0 0 var(--rw) #ff6ec7,0 0 14px 2px #ff6ec799}}@media(prefers-reduced-motion:reduce){.spf-aurora{animation:none}}@keyframes sppop{0%{opacity:0;transform:translate(-50%,20px) scale(.6)}20%{opacity:1;transform:translate(-50%,0) scale(1.15)}100%{opacity:0;transform:translate(-50%,-70px) scale(1)}}@media(prefers-reduced-motion:reduce){.sp-pop,.sp-claim{animation-duration:.01s}}';document.head.append(s)})();
function spPop(a){const e=h('div',{class:'sp-pop',text:(a>0?'+':'')+a+' SP'});document.body.append(e);setTimeout(()=>e.remove(),1700)}
const spKey=()=>'spc.'+me();
/* hesap değişince eskisinin SP'si, eşyaları ve kuşandıkları bırakılır */
let spDinle=[];
function spSifirla(){spDinle.forEach(f=>{try{f()}catch(e){}});spDinle=[];Object.assign(SPX,{sp:{earned:0,bal:0,spent:0},tx:[],inv:{},invOk:0,eq:{},eqAll:{},lb:null,CL:new Set(),busy:false,capDay:0,ready:false,pn:0})}
/* 25 Aralık 2026'dan önce çıkış yapılıp yeni hesap açılınca eski hesabın ödül kaydı yenisine karışabiliyordu: o hesaplarda kayıt bir kez sunucudan alınır */
function spArindir(){const k='spc.ok.'+me();try{if(S.created>='2026-12-01'&&!localStorage.getItem(k)){localStorage.removeItem(spKey());localStorage.setItem(k,'1')}}catch(e){}}
function spCached(){spArindir();try{JSON.parse(localStorage.getItem(spKey())||'[]').forEach(k=>SPX.CL.add(k))}catch(e){}}
function spCache(){try{localStorage.setItem(spKey(),JSON.stringify([...SPX.CL].slice(-1500)))}catch(e){}}
function spInit(){const u=auth.currentUser&&S&&me();if(!u||SPX.on===u)return;if(SPX.on)spSifirla();SPX.on=u;spBase();spCached();const r=db.collection('sp').doc(u);
 spDinle.push(r.onSnapshot(s=>{if(s.exists)SPX.sp=s.data();spDraw()},()=>{}));
 r.collection('tx').orderBy('t','desc').limit(SPX.CL.size?40:300).get().then(q=>{if(SPX.on!==u)return;SPX.tx=q.docs.map(d=>({k:d.id,...d.data()}));SPX.tx.forEach(x=>SPX.CL.add(x.k));SPX.ready=true;spCache();spDraw()}).catch(()=>{if(SPX.on!==u)return;SPX.ready=true;spDraw()});
 spDinle.push(r.collection('inv').onSnapshot(q=>{SPX.inv={};q.docs.forEach(d=>SPX.inv[d.id]=1);SPX.invOk=1;spDraw();fzAuto()},()=>{}),
  db.collection('spEq').doc(u).onSnapshot(s=>{SPX.eq=s.exists?s.data():{};SPX.eqAll[u]=SPX.eq;spDraw();spRefresh()},()=>{}))}
/* Kazanılabilecek ödüller: yalnızca sayaçla (kronometre) kaydedilen çalışma süresi sayılır */
function spBase(){if(S.spb)return;S.spb={d:today(),tp:Object.keys(S.st||{}).filter(i=>S.st[i]===2),cr:visible().filter(x=>pct(x)===100).map(x=>x.id)};save()}
function spCandidates(){if(!S.spb)return[];const B=S.spb,d=today(),out=[],L=S.log||[],tm=L.filter(e=>e.d===d&&e.k==='t').reduce((a,e)=>a+e.m,0);
 Object.keys(S.st||{}).forEach(id=>{if(S.st[id]===2&&!B.tp.includes(id))out.push({k:'topic:'+id,y:'topic',a:30})});
 visible().forEach(s=>{if(pct(s)===100&&!B.cr.includes(s.id))out.push({k:'course:'+s.id,y:'course',a:100})});
 if(tm>=20)out.push({k:'m20:'+d,y:'m20',a:15});if(tm>=30)out.push({k:'m30:'+d,y:'m30',a:25});

 const st=streak(),sd=n=>{const x=new Date();x.setDate(x.getDate()-n+1);return x.toLocaleDateString('sv')};
 if(st>=3&&sd(st)>=B.d)out.push({k:'s3:'+sd(st),y:'s3',a:30});if(st>=7&&sd(st)>=B.d)out.push({k:'s7:'+sd(st),y:'s7',a:100});
 spQuests().forEach(q=>{if(q.done)out.push({k:spQK(q),y:spQY(q.a),a:q.a,n:q.n,q:1})});
 spMilestones().forEach(m=>{if(m.done)out.push({k:m.y+':once',y:m.y,a:m.a,n:m.n,ms:1})});return out}
/* Büyük hedefler: tek seferlik, SP sistemi kurulduktan sonraki ilerleme sayılır */
function spMilestones(){const B=S.spb||{d:today(),tp:[]},L=(S.log||[]).filter(e=>e.k==='t'&&e.d>=B.d),mins=L.reduce((a,e)=>a+e.m,0),tp=Object.keys(S.st||{}).filter(i=>S.st[i]===2&&!(B.tp||[]).includes(i)).length,lg=(S.lg||[]).length;
 return[{y:'ms1',a:300,n:'7 farklı gün siteye giriş yap',now:Math.min(lg,7),max:7,done:lg>=7,u:''},{y:'ms2',a:350,n:'Toplam 24 saat ders çalış',now:Math.min(mins,1440),max:1440,done:mins>=1440,u:'dk'},{y:'ms3',a:400,n:'Toplam 30 konu tamamla',now:Math.min(tp,30),max:30,done:tp>=30,u:''}]}
function spLogin(){if(!S)return;const d=today();S.lg=S.lg||[];if(!S.lg.includes(d)){S.lg.push(d);S.lg=S.lg.slice(-400);save()}}
const spPending=()=>S&&S.spb?spCandidates().filter(c=>!SPX.CL.has(c.k)):[];
function spQuests(){const d=today(),L=S.log||[],tl=L.filter(e=>e.k==='t'),tm=tl.filter(e=>e.d===d).reduce((a,e)=>a+e.m,0),tt=SPX.tx.filter(x=>x.y==='topic'&&x.d===d).length;
 const mo=new Date();mo.setDate(mo.getDate()-((mo.getDay()+6)%7));const w=mo.toLocaleDateString('sv'),wd=new Set(tl.filter(e=>e.d>=w).map(e=>e.d)).size,wm=tl.filter(e=>e.d>=w).reduce((a,e)=>a+e.m,0),wt=SPX.tx.filter(x=>x.y==='topic'&&(x.d||'')>=w).length;
 const day=t=>t?new Date(ms(t)).toLocaleDateString('sv'):'',
  plan=S.plan&&S.plan.d===d?S.plan.it||[]:[],
  nt=(S.nt||[]).filter(n=>day(n.t)===d).length,
  chats=[...Object.values(FR.msgs||{}),...Object.values(FR.groupMsgs||{})],
  sent=chats.some(a=>(a||[]).some(m=>m.from===me()&&day(m.t)===d)),
  posted=(typeof feedItems!=='undefined'?feedItems:[]).some(p=>p.uid===me()&&p.createdAt&&p.createdAt.toDate&&day(p.createdAt.toDate())===d),
  dn=(S.den||[]).filter(x=>x.d>=w).length,gm=(S.dg||4)*60,
  q=(key,n,now,max,wk,a)=>({key,n,now:Math.min(now,max),max,done:now>=max,w:wk?1:0,a:a||20});
 return[q(d+':q20','20 dakika ders çalış',tm,20),
  q(d+':qt','1 konu tamamla',tt,1),
  q(d+':qpl','Günlük planını oluştur',plan.length?1:0,1),
  q(d+':qpd','Planından 1 görevi tamamla',plan.filter(x=>x.x).length>0?1:0,1),
  q(d+':q60','60 dakika ders çalış',tm,60),
  q(d+':qnt','1 not ekle',nt>0?1:0,1),
  q(d+':qms','Arkadaşına ya da gruba mesaj gönder',sent?1:0,1),
  q(d+':qpo','Akışta bir gönderi paylaş',posted?1:0,1),
  q(d+':qg','Günlük çalışma hedefini tamamla',tm,gm,0,70),
  q('W'+w+':qw5','5 farklı gün çalış',wd,5,1,200),
  q('W'+w+':qwh','7 saat ders çalış',wm,420,1,50),
  q('W'+w+':qwt','3 konu tamamla',wt,3,1,75),
  q('W'+w+':qwd','1 deneme yap',dn,1,1,50)]}
const spQY=a=>a===50?'q50':a===75?'q75':'quest',spQK=q=>spQY(q.a)+':'+q.key;
// Stable transaction IDs keep awards unique across devices and level changes.
let progressQueue=Promise.resolve();
function spProgress(owner,stats){
 const rewards=[];
 for(let i=2;i<=stats.level;i++)rewards.push({k:'level:'+i,y:'level',a:300,ms:true});
 for(const b of XP_RULES)if(stats.earnedBadges.includes(b.id))rewards.push({k:'badge:'+b.id,y:'badge',a:b.sp,ms:true});
 progressQueue=progressQueue.then(async()=>{
   let total=0;
   for(const c of rewards){
     if(!auth.currentUser||owner!==me())return;
     if(SPX.CL.has(c.k))continue;
     const paid=await spClaim(c);
     if(!auth.currentUser||owner!==me())return;
     SPX.CL.add(c.k);
     if(paid){
       total+=c.a;
       if(!SPX.tx.some(t=>t.k===c.k))SPX.tx.unshift({...c,d:today()});
     }
   }
   if(total){spCache();spPop(total);toast('Seviye ve başarım ödülleri · +'+total+' SP');spDraw()}
 }).catch(e=>{FR.pubK='';FR.progressKey='';console.warn('SP ödülleri tekrar denenecek',e.code)});
 return progressQueue;
}
async function spClaim(c){const r=db.collection('sp').doc(me());
 return db.runTransaction(async t=>{const s=await t.get(r),o=s.exists?s.data():{},dn=SP_DAY(),ms=!!c.ms,de=(o.day===dn?o.dayEarn||0:0)+c.a;if(!ms&&de>SP_CAP)throw Error('cap');
  const receipt=r.collection('tx').doc(c.k),gun=r.collection('gun').doc(String(dn));
  if((ms||c.y==='flight')&&(await t.get(receipt)).exists)return false;
  /* rozet, seviye ve büyük hedeflerin toplamı günde en çok 3000 SP; kalanı ertesi gün alınır */
  if(ms){const g=await t.get(gun),top=(g.exists?g.data().a:0)+c.a;if(top>3000)throw Error('cap');t.set(gun,{a:top})}
  t.set(receipt,{y:c.y,a:c.a,d:today(),t:SP_SV(),...(c.y==='flight'&&c.studySec!=null?{studySec:c.studySec}:{})});
  t.set(r,ms?{earned:(o.earned||0)+c.a,bal:(o.bal||0)+c.a,spent:o.spent||0,day:o.day||0,dayEarn:o.dayEarn||0,last:c.k}:{earned:(o.earned||0)+c.a,bal:(o.bal||0)+c.a,spent:o.spent||0,day:dn,dayEarn:de,last:c.k});return true})}
function spTick(){if(!S||!auth||!auth.currentUser||typeof me!=='function')return;spLogin();spInit();if(!SPX.ready)return;fzAuto();const n=spPending().length;if(n>SPX.pn)toast('🎁 '+n+' ödülün hazır: SP › Görevler');if(n!==SPX.pn){SPX.pn=n;spDraw()}}
async function spTake(c){if(SPX.busy)return false;SPX.busy=true;let ok=false;try{const paid=await spClaim(c);SPX.CL.add(c.k);if(!paid)return true;spCache();spPop(c.a);toast('+'+c.a+' SP kazandın ⭐');ok=true}catch(e){if(e.message==='cap')toast('Günlük SP sınırına ulaştın ('+SP_CAP+')');else if(e.code==='permission-denied')toast('Alınamadı: izin yok. Firebase kuralları yayınlandı mı?');else toast('Alınamadı ('+(e.code||e.message)+')')}finally{SPX.busy=false;spDraw()}return ok}
async function spTakeAll(){for(const c of spPending()){if(!(await spTake(c)))break}}
async function spBuy(it){if(SPX.inv[it.id])return toast('Bu ürüne zaten sahipsin');const r=db.collection('sp').doc(me());
 try{await db.runTransaction(async t=>{const s=await t.get(r),o=s.exists?s.data():{};if((o.bal||0)<it.p)throw Error('yetersiz');const k='buy:'+it.id+':'+Date.now().toString(36);
  t.set(r.collection('tx').doc(k),{y:'buy',a:-it.p,d:today(),t:SP_SV(),i:it.id});t.set(r.collection('inv').doc(it.id),{n:it.n,t:SP_SV()});
  t.set(r,{earned:o.earned||0,bal:o.bal-it.p,spent:(o.spent||0)+it.p,day:o.day||0,dayEarn:o.dayEarn||0,last:k})});spPop(-it.p);toast('Satın alındı: '+it.n+' ')}
 catch(e){toast(e.message==='yetersiz'?'Yetersiz SP ':'Satın alma başarısız ('+(e.code||e.message)+')')}}
/* ---- Seri dondurucu: SP ile alınır, serini bozacak boş günü kendiliğinden kurtarır ----
   Her satın alma ayrı bir envanter kaydıdır (sf1, sf2, ...); kullanılanlar S.fzd içinde tarihle tutulur. Fiyat firestore.rules'taki sf* fiyatıyla aynı olmalı. */
const SP_FZ=500,SP_FZMAX=3;
const fzOwned=()=>Object.keys(SPX.inv||{}).filter(k=>/^sf\d+$/.test(k)).length;
const fzAvail=()=>Math.max(0,fzOwned()-Object.keys((S&&S.fzd)||{}).length);
const fzNext=()=>{for(let i=1;i<=500;i++)if(!SPX.inv['sf'+i])return 'sf'+i;return null};
async function spBuyFz(){if(fzAvail()>=SP_FZMAX)return toast('En fazla '+SP_FZMAX+' dondurucu biriktirebilirsin');const id=fzNext();if(!id)return;await spBuy({id,n:'Seri dondurucu',p:SP_FZ})}
function fzAuto(){if(!S||!SPX.invOk)return;let av=fzAvail();if(av<=0)return;S.fzd=S.fzd||{};const used=[];
 for(let i=6;i>=1&&av>0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=d.toLocaleDateString('sv');if(S.days[k]!=null||S.fzd[k])continue;
  const now=new Date(),a=streakCalc(S.days,S.fzd,now),b=streakCalc(S.days,Object.assign({},S.fzd,{[k]:1}),now);
  if(b-a>=2){S.fzd[k]=1;av--;used.push(k)}}
 if(used.length){save();render();toast('Seri dondurucu kullanıldı, serin korundu')}}
function spFzCard(){const av=fzAvail(),bal=SPX.sp.bal||0,full=av>=SP_FZMAX,can=!full&&bal>=SP_FZ&&!!fzNext();
 const btn=h('button',{type:'button',class:'sh-btn '+(can?'buy':'no'),onclick:spBuyFz},full?[h('b',{text:'Dolu'}),h('span',{text:SP_FZMAX+' adet'})]:[h('b',{text:SP_FZ+' SP'}),h('span',{text:can?'Satın al':spFmt(SP_FZ-bal)+' SP eksik'})]);
 if(!can&&!full)btn.style.setProperty('--pc',Math.round(bal/SP_FZ*100)+'%');
 return h('div',{class:'fz-card'},[h('span',{class:'fz-i',art:'🧊'}),h('div',{class:'g'},[h('b',{text:'Seri dondurucu'}),h('small',{text:'Bir günü kaçırıp serin bozulacaksa otomatik kullanılır. Elinde: '+av})]),btn])}
async function spEquip(it){const cur=SPX.eq[it.k]===it.id;try{await db.collection('spEq').doc(me()).set({[it.k]:cur?'':it.id},{merge:true});toast(cur?'Çıkarıldı':'Kuşanıldı ')}catch(e){toast('Yapılamadı ('+(e.code||e.message)+')')}}
const spAv=(u,sz)=>avatar(u,sz,false);
const spName=u=>nameOf(u);
async function spLoadLb(force){if(!force&&SPX.lb&&Date.now()-(SPX.lbT||0)<300000){spDraw();return}SPX.lbT=Date.now();try{const q=await T(db.collection('sp').orderBy('earned','desc').limit(21).get(),12000);SPX.lb=q.docs.filter(d=>!lbHide(d.id)).slice(0,20).map(d=>({...d.data(),u:d.id}));}catch(e){SPX.lb=[]}spDraw()}
const SPL={flight:'Uçuş tamamlandı',refi:'Davetle katıldın',refb:'Arkadaşın davetinle katıldı',topic:'Konu tamamlandı',course:'Ders bitirildi',m20:'20 dk çalışma',m30:'30 dk çalışma',dg:'Günlük hedef tamamlandı',s3:'3 gün seri bonusu',s7:'7 gün seri bonusu',quest:'Görev ödülü',q50:'Görev ödülü',q75:'Görev ödülü',ms1:'Büyük hedef: 7 gün giriş',ms2:'Büyük hedef: 24 saat çalışma',ms3:'Büyük hedef: 30 konu'};
function spLabel(c){if(c.n)return c.n;
 if(c.y==='level')return 'Seviye '+c.k.split(':')[1];
 if(c.y==='badge')return 'Başarım · '+(XP_RULES.find(b=>b.id===c.k.split(':')[1])?.name||'Rozet');
 if(c.k?.endsWith(':qg'))return 'Günlük çalışma hedefi';
 if(c.k?.endsWith(':qw5'))return '5 farklı gün çalış';
 if(c.k==='course:tour')return 'Hoş geldin hediyesi';const id=(c.k||'').split(':')[1]||'';if(c.y==='topic'){const p=id.split('.'),sb=SUBJ.find(x=>x.id===p[0]);return 'Konu: '+(sb?sb.n+' · '+sb.t[+p[1]]:id)}if(c.y==='course'){const sb=SUBJ.find(x=>x.id===id);return 'Ders bitti: '+(sb?sb.n:id)}return SPL[c.y]||c.y}
/* Mağaza: her ürün, kullanıldığı haliyle önizlenir; nadirlik fiyattan gelir */
const spRar=p=>p>=20000?['m','Mitik']:p>=4000?['l','Efsanevi']:p>=1500?['e','Epik']:p>=500?['n','Nadir']:['s','Sıradan'];
function spShopPv(it){const nm=String(dec(me())||'Sen'),ini=([...nm][0]||'A').toLocaleUpperCase('tr'),box=h('div',{class:'sh-stage k-'+it.k});
 const dot=cls=>h('span',{class:cls,text:ini});
 if(it.scene){
  box.classList.add('scene-preview');
  box.style.cssText=it.scene.vars+'--scene-art:'+it.v;
  box.append(dot('sh-dot'+(it.id==='th11'?' polar-ring':'')),h('span',{class:'scene-sample',text:'Selam!'}))
 }
 else if(it.k==='theme')box.append(h('div',{class:'sh-mini',style:'background:'+it.v},[dot('sh-dot'),h('div',{},[h('i'),h('i')])]));
 else if(it.k==='frame'){const a=h('span',{class:'sh-av',text:ini});spFrame(a,it,56);box.append(a)}
 else if(it.k==='badge'){const m=h('span',{class:'sh-md'});m.innerHTML=shopArt.medal(it,58);box.append(m,h('span',{class:'sh-name',text:nm}))}
 else if(it.k==='title')box.append(dot('sh-dot'),h('span',{class:'sh-title',text:it.v}));
 else box.append(h('span',{class:'sh-bub '+it.id,text:'Selam!'}));
 return box}
function spShopCard(it){const own=SPX.inv[it.id],on=SPX.eq[it.k]===it.id,bal=SPX.sp.bal||0,can=bal>=it.p,[rk,rn]=spRar(it.p);
 const foot=own?h('button',{type:'button',class:'sh-btn '+(on?'on':'own'),text:on?'Kuşanıldı':'Kuşan',onclick:()=>spEquip(it)})
  :h('button',{type:'button',class:'sh-btn '+(can?'buy':'no'),'aria-label':it.n+', '+it.p+' SP'+(can?', satın al':', yetersiz'),onclick:()=>spBuy(it)},[h('b',{text:spFmt(it.p)+' SP'}),h('span',{text:can?'Satın al':spFmt(it.p-bal)+' SP eksik'})]);
 if(!own&&!can)foot.style.setProperty('--pc',Math.round(bal/it.p*100)+'%');
 return h('div',{style:it.scene?.vars||'',class:'sh-it r-'+rk+(on?' on':'')},[h('span',{class:'sh-rar',text:rn}),spShopPv(it),h('b',{class:'sh-n',text:it.n}),h('small',{text:it.d}),foot])}
/* Görevler sekmesi: düz liste */
async function spTakeList(l){for(const c of l){if(!(await spTake(c)))break}}
function spTasks(R,pend){const sec=(t,btn)=>h('div',{class:'sp-sec'},[h('b',{art:t})].concat(btn?[btn]:[])),all=(t,l)=>h('button',{type:'button',class:'sp-claim',text:t+' +'+spFmt(l.reduce((a,c)=>a+c.a,0)),onclick:()=>spTakeList(l)});
 const rest=pend.filter(c=>!c.q);
 if(rest.length){R.append(sec('🎁 Alınmayı bekleyen ödüller',rest.length>1?all('Hepsini al',rest):null));
  rest.forEach(c=>R.append(h('div',{class:'sp-row'},[h('div',{class:'g'},[h('b',{text:spLabel(c)})]),h('button',{type:'button',class:'sp-claim',text:'Al +'+c.a,onclick:()=>spTake(c)})])))}
 const task=(name,now,max,unit,a,k)=>{const got=SPX.CL.has(k),c=pend.find(x=>x.k===k),p=Math.min(100,Math.round(now/max*100));
  return h('div',{class:'sp-row'},[h('div',{class:'g'},[h('b',{text:name}),h('div',{class:'bar'},h('i',{style:'width:'+p+'%'})),h('div',{class:'mut sm',style:'margin-top:4px',text:now+' / '+max+(unit?' '+unit:'')})]),got?h('b',{style:'color:var(--grn)',text:'✓ Alındı'}):c?h('button',{type:'button',class:'sp-claim',text:'Al +'+a,onclick:()=>spTake(c)}):h('span',{class:'sp-pr',text:'+'+a+' SP'})])};
 const Q=spQuests(),qp=pend.filter(c=>c.q);
 [['📅 Bugünün görevleri',Q.filter(q=>!q.w)],['🗓️ Haftalık görevler',Q.filter(q=>q.w)]].forEach(([t,l],i)=>{R.append(sec(t,!i&&qp.length>1?all('Görevleri al',qp):null));l.forEach(q=>R.append(task(q.n,q.now,q.max,'',q.a,spQK(q))))});
 R.append(sec('🏆 Büyük hedefler (tek seferlik)'));spMilestones().forEach(m=>R.append(task(m.n,m.now,m.max,m.u,m.a,m.y+':once')));
}
function spDraw(){let R=$('#sp-root');if(!R||!S)return;R.replaceChildren();const sp=SPX.sp,lv=spLevel(sp.earned||0),th=(spCat(SPX.eq.theme)||{}).v,pend=spPending(),pc=lv.next?Math.min(100,Math.round(((sp.earned||0)-lv.from)/(lv.next-lv.from)*100)):100;
 const chip=(a,b)=>h('div',{class:'sp-chip'},[h('small',{text:a}),h('b',{text:String(b)})]);
 if(SPX.tab==='s')R.append(h('div',{class:'sp-hero sh-wallet'},[spAv(me(),44,SPX.eq),h('div',{class:'g'},[h('small',{text:'Bakiyen'}),h('b',{text:''+spFmt(sp.bal)+' SP'})]),h('button',{type:'button',text:pend.length?''+pend.length+' ödül al':'SP kazan',onclick:()=>{SPX.tab='q';spDraw()}})]));
 else{const toNext=lv.next?lv.next-(sp.earned||0):0,stat=(a,b,i)=>h('div',{},[h('span',{class:'sh-si',text:i}),h('b',{text:String(b)}),h('small',{text:a})]);
  R.append(h('div',{class:'sp-hero sh-hero',style:spTheme(me())},[
   h('div',{class:'sh-top'},[spAv(me(),52,SPX.eq),h('div',{class:'g'},[h('b',{text:spName(me(),SPX.eq)}),h('small',{text:'Seviye '+(lv.i+1)+' · '+lv.name})]),h('button',{type:'button',class:'sh-rank',text:'Sıralama',onclick:()=>{SPX.tab='l';SPX.lbf='fr';spLoadLb();spDraw()}})]),
   h('div',{class:'sh-bal'},[h('b',{text:spFmt(sp.bal)}),h('span',{text:'SP'})]),h('div',{class:'sh-cap',text:'harcanabilir puan'}),
   h('div',{class:'sh-lv'},[h('div',{class:'bar'},h('i',{style:'width:'+pc+'%'})),h('small',{text:lv.next?SP_LV[lv.i+1][1]+' seviyesine '+spFmt(toNext)+' SP':'En üst seviye'})]),
   h('div',{class:'sh-stats'},[stat('Toplam kazanılan',spFmt(sp.earned),''),stat('Harcanan',spFmt(sp.spent),''),stat('Alınacak ödül',pend.length,'')])]))}
 const tabs=h('div',{class:'sp-tabs'});[['q','Görevler'],['s','Mağaza'],['l','Sıralama'],['w','Geçmiş']].forEach(([k,t])=>tabs.append(h('button',{class:SPX.tab===k?'on':'',onclick:()=>{const dir='qslw'.indexOf(k)-'qslw'.indexOf(SPX.tab);
   SPX.tab=k;if(k==='l')spLoadLb();spDraw();
   if(dir)studoraMotion.reveal($('#sp-root .sp-content'),dir)}},[t].concat(k==='q'&&pend.length?[h('span',{class:'sp-dot',text:String(pend.length)})]:[]))));R.append(tabs);
 const panel=h('div',{class:'sp-content'});
 R.append(panel);R=panel;
 if(SPX.tab==='q')spTasks(R,pend);
 if(SPX.tab==='s'){R.append(spFzCard());const ks=Object.keys(SPK),ico={theme:'',frame:'',badge:'',title:'',chat:''},sn={theme:'Tema',frame:'Çerçeve',badge:'Rozet',title:'Unvan',chat:'Balon'};if(!ks.includes(SPX.cat))SPX.cat=ks[0];
  const tabs=h('div',{class:'iv-tabs'},h('i',{class:'iv-pill'})),pager=h('div',{class:'iv-pager'}),btns=[],panes=[];
  ks.forEach((k,ki)=>{const b=h('button',{type:'button',text:sn[k],onclick:()=>pager.scrollTo({left:ki*pager.clientWidth,behavior:RM?'instant':'smooth'})});tabs.append(b);btns.push(b);const g=h('div',{class:'sh-grid'});SP_CAT.filter(x=>x.k===k&&(!x.hide||SPX.inv[x.id])).sort((x,y)=>x.p-y.p).forEach(item=>g.append(spShopCard(spCat(item.id)||item)));const pn=h('div',{class:'iv-pane'},g);panes.push(pn);pager.append(pn)});
  R.append(tabs,pager);spPager(tabs,pager,btns,panes,ks.indexOf(SPX.cat),i=>{SPX.cat=ks[i]})}
 if(SPX.tab==='l'){if(!SPX.lb){spLoadLb();R.append(h('div',{class:'empty',text:'Yükleniyor…'}));return}if(!SPX.lb.length){R.append(h('div',{class:'empty',text:'Sıralama boş.'}));return}
  const fl=SPX.lbf==='fr'?SPX.lb.filter(x=>x.u===me()||(typeof friends==='function'&&friends().includes(x.u))):SPX.lb;R.append(h('div',{class:'sp-tabs',style:'margin:0 0 12px'},[['fr','Arkadaşlar'],['all','Herkes']].map(([k,t])=>h('button',{class:SPX.lbf===k?'on':'',text:t,onclick:()=>{if(SPX.lbf!==k){SPX.lbf=k;spDraw();studoraMotion.reveal($('#sp-root .sp-content'),k==='fr'?-1:1)}}}))));if(!fl.length){R.append(h('div',{class:'empty',text:'Henüz sıralamada kimse yok.'}));return}const top=fl.slice(0,3);R.append(h('div',{class:'sp-pod'},[1,0,2].filter(i=>top[i]).map(i=>{const x=top[i],e=SPX.eqAll[x.u]||{};return h('div',{class:'sp-pc p'+i,style:spTheme(x.u)+';cursor:pointer',onclick:()=>profileSheet(x.u)},[h('div',{class:'sp-medal',text:String(i+1)}),spAv(x.u,i?44:60,e),h('b',{class:'sm',text:spName(x.u,e)}),h('small',{class:'mut',text:spLevel(x.earned||0).name}),h('b',{class:'sp-pts',text:spFmt(x.earned)+' SP'})])})));
  fl.slice(3).forEach((x,i)=>{const e=spEqOf(x.u);R.append(h('div',{class:'sp-row sp-lbr'+(x.u===me()?' me':''),style:spTheme(x.u)+';cursor:pointer',onclick:()=>profileSheet(x.u)},[h('b',{class:'sp-rk',text:String(i+4)}),spAv(x.u,36,e),h('div',{class:'g'},[h('b',{text:spName(x.u,e)}),h('div',{class:'mut sm',text:spLevel(x.earned||0).name})]),h('b',{class:'sp-pts',text:spFmt(x.earned)+' SP'})]))})}
 if(SPX.tab==='w'){if(!SPX.tx.length)R.append(h('div',{class:'empty',text:'Henüz SP işlemin yok.'}));SPX.tx.slice(0,60).forEach(x=>{R.append(h('div',{class:'sp-row'},[h('div',{class:'g'},[h('b',{text:x.y==='buy'?'Satın alma: '+((spCat(x.i)||{}).n||''):spLabel({y:x.y,k:x.k})}),h('div',{class:'mut sm',text:x.d||''})]),h('b',{style:'color:'+(x.a>0?'var(--grn)':'var(--red)'),text:(x.a>0?'+':'')+x.a+' SP'})]))})}}
addEventListener('hashchange',()=>{if(location.hash==='#sp'){spInit();spDraw()}});setInterval(()=>{if(S)spTick()},20000);

/* Her yerde görünen kozmetikler: çerçeve, rozet, unvan, balon rengi, profil teması */

/* Yana kaydırmalı kategori çubuğu (Envanter ile aynı davranış): hap göstergesi akar, komşu sayfalar solar */
function spPager(tabs,pager,btns,panes,start,onAct){
 const pill=tabs.querySelector('.iv-pill'),n=btns.length;let act=-1;
 const fit=()=>{if(act>=0&&panes[act])pager.style.height=panes[act].offsetHeight+'px'};
 const sync=()=>{const w=pager.clientWidth;if(!w)return;
  const p=Math.max(0,Math.min(n-1,pager.scrollLeft/w)),i0=Math.floor(p),i1=Math.min(n-1,i0+1),f=p-i0,b0=btns[i0],b1=btns[i1];
  pill.style.width=(b0.offsetWidth+(b1.offsetWidth-b0.offsetWidth)*f)+'px';
  pill.style.transform='translateX('+(b0.offsetLeft+(b1.offsetLeft-b0.offsetLeft)*f)+'px)';
  panes.forEach((pn,i)=>{const d=Math.min(1,Math.abs(i-p));pn.style.opacity=RM?'':String(1-d*.32)});
  const a=Math.round(p);
  if(a!==act){act=a;btns.forEach((b,i)=>b.classList.toggle('on',i===a));fit();onAct(a);tabs.scrollTo({left:Math.max(0,btns[a].offsetLeft-(tabs.clientWidth-btns[a].offsetWidth)/2),behavior:RM?'instant':'smooth'})}};
 pager.addEventListener('scroll',sync,{passive:true});
 if(window.ResizeObserver){const ro=new ResizeObserver(()=>{fit();sync()});panes.forEach(x=>ro.observe(x));ro.observe(pager)}
 let tries=0;const init=()=>{if(!pager.clientWidth&&tries++<20)return requestAnimationFrame(init);
  pager.style.transition='none';pager.style.scrollSnapType='none';pager.scrollLeft=start*pager.clientWidth;act=-1;sync();
  requestAnimationFrame(()=>{pager.style.scrollSnapType='';pager.style.transition=''})};
 requestAnimationFrame(init)}
let spEqT=0;
function scheduleProfileRefresh(){
 if(spEqT)return;
 spEqT=setTimeout(()=>{spEqT=0;if(auth?.currentUser&&S)spRefresh()},50)
}
const spEqAsk={};
const spEqOf=u=>{if(u&&!FR.subs[u]&&!SPX.eqAll[u]&&!spEqAsk[u]&&u!==me()&&typeof db!=='undefined'&&auth.currentUser){spEqAsk[u]=1;getC(db.collection('spEq').doc(u),'e.'+u).then(s=>{if(FR.subs[u])return;SPX.eqAll[u]=s.exists?s.data():{};scheduleProfileRefresh()}).catch(()=>{})}return SPX.eqAll[u]||(u===me()?SPX.eq:{})||{}};
function spDeco(u,base){const e=spEqOf(u),b=window.shopMark?.(e.badge),t=(spCat(e.title)||{}).v;return(b?b+' ':'')+base+(t?' · '+t:'')}
{const _n=nameOf;nameOf=o=>spDeco(o,_n(o))}
function spTheme(u){const t=spCat(spEqOf(u||'').theme);return t?(t.scene?.vars||'')+'background:linear-gradient(rgba(0,0,0,'+(t.ov||.52)+'),rgba(0,0,0,'+(t.ov||.52)+')),'+t.v+';color:#fff;--mut:#ffffffb8;--ink:#fff':''}

const shopArt=(()=>{
 const path=(d,c,extra='')=>`<path d="${d}" fill="${c}" ${extra}/>`, ring=(r,c,w,extra='')=>`<circle r="${r}" fill="none" stroke="${c}" stroke-width="${w}" ${extra}/>`,
 dot=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,
 group=(t,v)=>`<g transform="${t}">${v}</g>`, repeat=(n,v)=>Array.from({length:n},(_,i)=>group(`rotate(${i*360/n})`,v)).join(''),
 shine=path('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10','#fff'),
 grad=(id,...colors)=>`<linearGradient id="${id}" x2=".5" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`,
 svg=(r,defs,v)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${-r} ${-r} ${2*r} ${2*r}"><defs>${defs}</defs>${v}</svg>`,
 url=s=>`url("data:image/svg+xml,${encodeURIComponent(s)}")`, gold='url(#metal)',ink='url(#ink)',white='#fff8db',
 cut=path('M0-11 8 0 0 11-8 0Z',ink,'stroke="#fff6cf" stroke-width="1.2"')+path('M0-10V0H-7Z',white)+path('M7 0H0V10Z','#17062888'),
 mirror=v=>v+group('scale(-1 1)',v);
 function frame(f){
 const i=+f.id.slice(2),[a,b]=f.lv?[f.v,['#7e3417','#455874','#a0480b','#026353','#1735ac','#6421a2','#a60939','#267dd2','#c42115','#0ee6cf','#be3b12'][SP_LVF.indexOf(f)]]:[
 [],['#bef481','#127657'],['#45ecff','#c428ff'],['#cdb5ff','#682ee5'],['#9afaff','#0063c5'],['#ffb6d5','#af154b'],['#ffda48','#e82617'],['#3affe7','#b04dff'],['#eafcff','#6274c5']][i];
 const defs=grad('metal',white,a,b,a,white,b)+grad('ink','#fff',a,b),gem=group('translate(0 -52)',cut);
 let v=ring(51,'#17102d',10)+ring(51,gold,7)+ring(48,white,1);
 if(f.lv){
 v=ring(50,'#121022',5)+ring(50,a,3)+ring(51,white,.65);
 if(f.lv>=50)v+=ring(54,a,1.3,'stroke-dasharray="16 154" transform="rotate(-98)"');
 }else if(i===1||i===5){
 const blossom=i===1?repeat(9,`<ellipse cy="-7" rx="3" ry="6" fill="#fffdf3" stroke="#dacea3"/>`)+dot(0,0,5,'#f1a015')+dot(-1,-1,3,'#ffe77c'):
 repeat(5,`<ellipse cy="-6" rx="8" ry="7" fill="${ink}" stroke="#ffb1d4"/>`)+dot(0,0,8,'#bc104b')+path('M-7 1C-6-9 8-7 5 1Q-1 9-3 0Q0 4 2 0Q2-5-7 1','#ff9bbb');
 v+=repeat(12,group('translate(0 -51)',path('M-10 1Q-4-9 9-6Q6 3-10 1','#45bc85','stroke="#155146"')))+group('translate(-35 -36)',blossom)+group('translate(32 39) scale(.87)',blossom)+group('translate(46 20) scale(.55)',blossom);
 }else if(i===3){
 v+=ring(51,'#33236e',4)+repeat(12,dot(0,-51,1.4,white))+repeat(3,group('translate(0 51) scale(.78)',shine));
 const saturn=dot(0,0,6,ink)+'<ellipse rx="9" ry="2.6" fill="none" stroke="#ffdea1" stroke-width="1.5"/>'+path('M-5.7-1A5.8 5.8 0 0 1 5.7-1Z',ink);
 v+=group('translate(35 -37) rotate(-26)',saturn)
 +group('translate(-50 -9)',dot(0,0,5.5,'#5fb5e9')+dot(-1.4,-1.5,3.2,'#a5f2f9')+dot(-2,-2,1.4,'#fff'))
 +group('translate(13 49)',dot(0,0,5,'#d66c55')+dot(-1,-1,3.6,'#ffa56c')+dot(-2,-2,1.6,'#ffedb4'));
 }else if(i===4||i===6){
 v+=repeat(i===4?8:12,i===4?path('M-21-43Q-4-63 11-56Q18-53 13-48Q10-56 2-50Q-9-44-21-43',ink)+dot(-8,-57,2,white):path('M-9-47Q-14-56-2-64Q-4-56 1-56L6-61Q12-46-9-47',ink)+path('M-6-48 -2-56 3-48',white));
 }else{
 v+=repeat(i===7?3:6,path('M-44-24Q-24-65 15-51Q-20-54-44-24',i===7?'#83ffe0':'#ff61ed')+group('translate(0 -52)',shine))+ring(57,a,1.4,'stroke-dasharray="21 9"');
 }
 return svg(65,defs,v)
 }
 const badges=[
 path('M-16-15-5-10Q0-13 5-10L16-15 13 4Q11 13 0 17Q-11 13-13 4Z',gold)+mirror(dot(6,-2,6,'#2b1542')+dot(6,-2,3,'#fff')+dot(7,-3,2,'#30154c'))+path('M-3 4H3L0 10Z','#ed831a'),
 group('rotate(38)',path('M-6 0-14 7V14L0 9 14 14V7L6 0','#ff8454')+path('M-7 8Q-10-10 0-18Q10-10 7 8Z',gold)+dot(0,-4,4,'#118ce3')+path('M-4 10H4L0 19Z','#ffc555')),
 path('M-16-10-7-3 0-15 7-3 16-10 12 7H-12ZM-12 9H12V13H-12Z',gold)+path('M0-5 4 0 0 5-4 0Z','#a5124a'),
 path('M-1-17H13L3-4H13L-9 19-4 4H-14Z',gold)+path('M-1-17H6L-6 0H-14Z','#fff'),
 path('M-14 14Q-19-7 1-11L-6 15Z','#fe84cc')+path('M2-9 17-19 8-5Z','#ffe180')+path('M-13 14Q-4 4-5-4L-7-15 0-9Q7-10 9-2L16 5 11 10 1 5 3 14Z','#fff6ff')+dot(5,-2,2,'#511080'),
 path('M-16 12Q-12 0-6-1L-17-4-9-7-15-15-2-10 6-17 5-9 16 1 13 9 4 5 0 8 9 15H-9L-4 5Z',gold)+path('M0-6 8-2 3 0Z','#05292b'),
 ring(13,white,1.5)+group('rotate(30)',path('M0-19 6 0 0 19-6 0Z',gold)+path('M-6 0H6L0 19Z','#eb4661')+dot(0,0,3,'#241445')),
 path('M-18 11-9-5-6 0 1-14 8 0 11-5 18 11Z',gold)+path('M1-14 6-4 1-7-4-3Z','#fff')+path('M-10 6 1-3 11 6 1 2Z','#643314'),
 /* bd9 Elçi: kâğıt uçak */
 path('M-17-1 16-14 6 15 0 5Z',gold)+path('M-17-1 0 5 16-14Z','#fff8db')+path('M0 5 2 14 6 15Z','#7a3d0c')
 ];
 /* bd9 Elçi: davetle kazanılan özel madalya (defne dalları, kurdele, kâğıt uçak) */
 function elci(){
  const defs='<radialGradient id="eb" cx="0" cy="-7" r="24" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#d8ccff"/><stop offset=".45" stop-color="#8b5cf6"/><stop offset="1" stop-color="#3b0a72"/></radialGradient>'
   +grad('eg','#fff7d6','#ffd56a','#c7860f','#ffe7a0')+grad('ep','#ffffff','#e6dcff')+grad('er','#f472b6','#9d174d');
  let leaves='';
  for(let side of[-1,1])for(let k=0;k<7;k++){const ang=(side<0?248-k*19:-68+k*19)*Math.PI/180,r=22.6,x=r*Math.cos(ang),y=r*Math.sin(ang),rot=ang*180/Math.PI+(side<0?-90+52:90-52);
   leaves+=`<ellipse cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" rx="1.9" ry="3.9" fill="url(#eg)" stroke="#8a5a08" stroke-width=".35" transform="rotate(${rot.toFixed(1)} ${x.toFixed(2)} ${y.toFixed(2)})"/>`}
  const tail=side=>group(`scale(${side} 1)`,path('M5 13 9 27 11.5 22.5 16 25 11.5 12Z','url(#er)')+path('M9 27 11.5 22.5 16 25Z','#701a43'));
  const body=tail(1)+tail(-1)
   +'<path d="M-21.5 8A23 23 0 0 0 21.5 8" fill="none" stroke="#7a4b06" stroke-width=".6" opacity=".55"/>'+leaves
   +dot(0,0,18.5,'#2a0a52')+'<circle r="18" fill="url(#eb)" stroke="url(#eg)" stroke-width="2.6"/>'
   +ring(14.8,'#ffffff',.7,'opacity=".28"')
   +'<path d="M-12.5 7.5Q-7 13 -1.5 8.5" fill="none" stroke="#fff" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="1.2 2.2" opacity=".75"/>'
   +group('rotate(-12)',path('M-10 1.5 11-8.5 3.5 10.5 0.5 3.5Z','url(#ep)','stroke="#4c1d95" stroke-width=".6" stroke-linejoin="round"')+path('M0.5 3.5 11-8.5 2.5 5.4 1.6 10Z','#c4b5fd')+'<path d="M0.5 3.5 11-8.5" stroke="#7c3aed" stroke-width=".6"/>')
   +group('translate(0 -23.6) scale(.42)',path('M0-10Q1-1 8 0Q1 1 0 10Q-1 1-8 0Q-1-1 0-10','url(#eg)','stroke="#8a5a08" stroke-width=".8"'))
   +group('translate(-8.5 -9) scale(.32)',shine)+group('translate(10 6) scale(.2)',shine);
  return svg(28,defs,body)}
 function badge(it){
 if(it.id==='bd9')return elci();
 const i=+it.id.slice(2)-1,[a,b,c]=['b497ff 332173 ffc775','69edff 104698 e0fbff','ff616b 6f002a ffc02e','cb78ff 40189b ffe332','ffbae7 8434bb ffe8fa','51f7ad 005145 8bffb3','64d3ff 16326d ffe492','ffe59b 412154 ffbc30','7ef3d2 0b4f63 ffd27a'][i].split(' ').map(x=>'#'+x);
 const d=['M0-25 22-13V13L0 25-22 13V-13Z','M0-25A25 25 0 1 0 .01-25Z','M0-25 22-17V0Q21 17 0 25Q-21 17-22 0V-17Z','M0-25 17-18 25 0 17 18 0 25-17 18-25 0-17-18Z'][i%4];
 return svg(28,grad('metal',white,c,white,c)+grad('ink',a,b,b),path(d,ink,`stroke="${gold}" stroke-width="3.2" stroke-linejoin="round"`)+group('scale(.86)',path(d,'none',`stroke="${a}" opacity=".55"`))+badges[i]+group('translate(-15 -15) scale(.48)',shine))
 }
 const cache=new Map();
 function art(it){if(!cache.has(it.id))cache.set(it.id,url(it.k==='badge'?badge(it):frame(it)));return cache.get(it.id)}
 function medal(it,sz){return it?.k==='badge'?`<span class="md" aria-hidden="true" style='display:inline-block;vertical-align:middle;width:${sz}px;height:${sz}px;background:${art(it)} center/contain no-repeat'></span>`:''}
 return {frame,badge,art,medal,url,svg,path,group,shine,repeat,dot,grad}
})();


function spFrame(a,f,sz){
 if(f.ring){a.classList.add('orb','orb-'+f.ring);return}
 if(f.k!=='frame')return;
 a.classList.add('jewel');a.style.setProperty('--j-art',shopArt.art(f));
 if(f.id==='fr3'||(f.id==='fr7'&&sz>=40))a.classList.add('j-orbit')
}


const silk=new Map();
function spBubCss(){
 let s=document.getElementById('sp-bub');if(!s){s=document.createElement('style');s.id='sp-bub';document.head.append(s)}
 const groups=new Map();
 for(const [u,e] of Object.entries(SPX.eqAll)){
  const chat=silk.has(e?.chat)?e.chat:'',theme=(e?.theme==='th10'||spCat(e?.theme)?.scene)?e.theme:'';
  if(!chat&&!theme)continue;
  const key=chat+'-'+theme;
  if(!groups.has(key))groups.set(key,{chat,theme,list:[]});
  groups.get(key).list.push(`[data-u="${CSS.escape(u)}"]`)
 }
 const rules=Array.from(groups.values(),({chat,theme,list})=>{
  const q=`${theme?':is(#p-sohbet,#rm-chat)':'#p-sohbet'} .msg:is(${list.join(',')}):not(.stk):not(.pic)`;
  if(theme==='th10'){
   const bg=silk.get(chat)?.bg||'linear-gradient(115deg,#211c38,#33264b)';
   return `${q}{background:${bg} padding-box,linear-gradient(110deg,#8882eb,#c483c9 28%,#ffd195 52%,#ae6de0 73%,#7fa4ec) border-box!important;border:2px solid transparent!important;color:#fff!important;--mut:#e2ddf4;box-shadow:none!important}`;
  }
  if(theme){
   const {bubble,rim}=spCat(theme).scene;
   const bg=silk.get(chat)?.bg||bubble;
   return `${q}{background:${bg} padding-box,${rim} border-box!important;border:1.5px solid transparent!important;color:#fff!important;--mut:#e1ebff;box-shadow:none!important}`
  }
  return `${q}{${silk.get(chat).style}}`
 }).join('');
 if(s.textContent!==rules)s.textContent=rules
}
(()=>{
 const palette=[
 ['743d59','864c65','d69aad'],['563957','9b503d','f5b383'],['194762','236474','7dc5cd'],
 ['443775','5c468b','b6a1df'],['16493f','286350','85c6a4'],['6a283f','883b50','df8c9e'],
 ['19274d','293d66','adbae2'],['694054','865569','e5aec7'],['304e70','476882','b9e2fa'],
 ['682d29','894329','e9996a'],['2a234e','513363','c297dd'],['303644','454f61','aeb7c6'],
 ['15151b','25252d','d2ae70'],['1a3644','315758','86c8bf']
 ];
 let css=`.jewel{position:relative;overflow:visible!important}
 .jewel::after{content:"";position:absolute;inset:-20%;z-index:3;pointer-events:none;background:var(--j-art) center/contain no-repeat;filter:drop-shadow(0 1px 2px #10063066)}
 @media(prefers-reduced-motion:no-preference){.jewel.j-orbit::after{animation:shopOrbit 28s linear infinite}@keyframes shopOrbit{to{transform:rotate(360deg)}}}
 .sh-stage.k-chat{background:#171629}
 .sh-stage .sh-bub{padding:11px 17px;margin-top:4px;font-size:14px;font-weight:500}
 `;
 palette.forEach(([a,b,rim],i)=>{
  const id='ch'+(i+1),bg=`linear-gradient(115deg,#${a},#${b})`;
  const style=`background:${bg}!important;border:1px solid #${rim}${id==='ch13'?'a6':'55'}!important;color:#fff!important;box-shadow:none!important;--mut:#ecebf4`;
  silk.set(id,{bg,style});css+=`.sh-stage .sh-bub.${id}{${style}}`;
 });
 const style=document.createElement('style');style.id='shop-palette';
 style.textContent=css;document.head.append(style)
})();

{const _a=window.avatar;window.avatar=function(o,sz,dot,zoom){const a=_a(o,sz,dot,zoom),e=spEqOf(o),f=spCat(e.frame);if(f)spFrame(a,f,sz);else if(e.theme==='th11')a.classList.add('polar-ring');if(Object.keys(e).some(k=>spCat(e[k]))){a.dataset.sp=o;a.title=['frame','badge','title','chat','theme'].map(k=>spCat(e[k])?spCat(e[k]).n:'').filter(Boolean).join(' · ')}return a}}
document.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('[data-sp]');if(!a)return;const q=spEqOf(a.dataset.sp),p=[['frame','Çerçeve'],['badge','Rozet'],['title','Unvan'],['chat','Balon'],['theme','Tema']].map(([k,l])=>spCat(q[k])?l+': '+spCat(q[k]).n:'').filter(Boolean);if(p.length)toast(p.join(' · '))},true);
function spRefresh(){window.refreshRoomProfiles?.();window.refreshQuestionRanks?.();spBubCss();try{if(window.prTheme)prTheme()}catch(e){}try{frDraw()}catch(e){}try{if(typeof drawChat==='function'&&(FR.with||FR.groupWith))drawChat()}catch(e){}try{if($('#feed-list')&&typeof drawFeed==='function')drawFeed()}catch(e){}spDraw()}
