/* XP, seviyeler ve başarı vitrini. XP: her 5 dakikalık kayıtlı çalışma = 1 XP, her tamamlanan konu = +10 XP. */
const XP_RULES=[
 {id:'first',sp:50,tier:'Kolay',name:'İlk Adım',icon:'🌱',desc:'İlk çalışma kaydını oluştur',ok:s=>s.log.length>=1},
 {id:'hour1',sp:75,tier:'Kolay',name:'Isınma Turu',icon:'⏱️',desc:'Toplam 1 saat çalış',ok:s=>xpMinutes(s)>=60},
 {id:'hour10',sp:175,tier:'Orta',name:'Disiplin',icon:'📚',desc:'Toplam 10 saat çalış',ok:s=>xpMinutes(s)>=600},
 {id:'hour50',sp:350,tier:'Zor',name:'Azim',icon:'🔥',desc:'Toplam 50 saat çalış',ok:s=>xpMinutes(s)>=3000},
 {id:'hour100',sp:500,tier:'Zor',name:'Çalışma Ustası',icon:'🏆',desc:'Toplam 100 saat çalış',ok:s=>xpMinutes(s)>=6000},
 {id:'streak3',sp:100,tier:'Kolay',name:'Üçleme',icon:'⚡',desc:'3 günlük çalışma serisi yap',ok:s=>streak()>=3},
 {id:'streak7',sp:200,tier:'Orta',name:'7 Gün Serisi',icon:'🔥',desc:'7 günlük çalışma serisi yap',ok:s=>streak()>=7},
 {id:'streak30',sp:600,tier:'Çok zor',name:'Alışkanlık',icon:'💎',desc:'30 günlük çalışma serisi yap',ok:s=>streak()>=30},
 {id:'topic1',sp:50,tier:'Kolay',name:'İlk Konu',icon:'✏️',desc:'Bir konuyu tamamla',ok:s=>Object.values(s.st||{}).some(v=>v===2)},
 {id:'topic10',sp:125,tier:'Orta',name:'Konu Avcısı',icon:'🎯',desc:'10 konuyu tamamla',ok:s=>Object.values(s.st||{}).filter(v=>v===2).length>=10},
 /* --- emek isteyenler: süre şartları yalnızca kronometreyle tutulan süreyi sayar --- */
 {id:'deep50',sp:100,tier:'Kolay',name:'Derin Odak',icon:'🧠',desc:'Kronometreyle tek seferde 50 dakika çalış',ok:s=>xpTimer(s).some(e=>e.m>=50)},
 {id:'iron120',sp:225,tier:'Orta',name:'Demir İrade',icon:'🛡️',desc:'Kronometreyle tek seferde 2 saat çalış',ok:s=>xpTimer(s).some(e=>e.m>=120)},
 {id:'early10',sp:400,tier:'Zor',name:'Erken Kuş',icon:'🌅',desc:'10 farklı günde sabah 05:00–07:00 arasında kronometre başlat',ok:s=>new Set(xpTimer(s).filter(e=>{if(!e.t)return false;const k=new Date(e.t-e.m*60000).getHours();return k>=5&&k<7}).map(e=>e.d)).size>=10},
 {id:'day6',sp:300,tier:'Orta',name:'Maraton Günü',icon:'🏃',desc:'Bir günde kronometreyle 6 saat çalış',ok:s=>Object.values(xpByDay(s)).some(m=>m>=360)},
 {id:'day8',sp:425,tier:'Zor',name:'Sınır Tanımaz',icon:'🚀',desc:'Bir günde kronometreyle 8 saat çalış',ok:s=>Object.values(xpByDay(s)).some(m=>m>=480)},
 {id:'week2h',sp:450,tier:'Zor',name:'Çelik Hafta',icon:'⚙️',desc:'7 gün üst üste her gün en az 2 saat (kronometre)',ok:s=>xpRun(xpByDay(s),120)>=7},
 {id:'week35',sp:475,tier:'Zor',name:'Dev Hafta',icon:'🦾',desc:'7 gün içinde kronometreyle 35 saat çalış',ok:s=>xpBest7(xpByDay(s))>=2100},
 {id:'run60',sp:700,tier:'Çok zor',name:'Kesintisiz 60',icon:'⛓️',desc:'60 gün hiç ara vermeden çalış (kronometre, günde en az 30 dk)',ok:s=>xpRun(xpByDay(s),30)>=60},
 {id:'days100',sp:650,tier:'Çok zor',name:'Yüz Gün',icon:'📅',desc:'100 farklı günde kronometreyle çalış',ok:s=>Object.keys(xpByDay(s)).length>=100},
 {id:'t250',sp:600,tier:'Çok zor',name:'Çeyrek Bin',icon:'🥉',desc:'Kronometreyle toplam 250 saat çalış',ok:s=>xpTimerMin(s)>=15000},
 {id:'t500',sp:725,tier:'Çok zor',name:'Yarım Bin',icon:'🥈',desc:'Kronometreyle toplam 500 saat çalış',ok:s=>xpTimerMin(s)>=30000},
 {id:'t1000',sp:800,tier:'Çok zor',name:'Bin Saat Efsanesi',icon:'👑',desc:'Kronometreyle toplam 1000 saat çalış',ok:s=>xpTimerMin(s)>=60000},
 {id:'topic50',sp:275,tier:'Orta',name:'Yarı Yol',icon:'🧭',desc:'50 konuyu tamamla',ok:s=>xpTopics(s)>=50},
 {id:'topic150',sp:500,tier:'Zor',name:'Müfredat Canavarı',icon:'🐉',desc:'150 konuyu tamamla',ok:s=>xpTopics(s)>=150},
 {id:'course1',sp:250,tier:'Orta',name:'Ders Bitirici',icon:'🎓',desc:'Bir dersin tüm konularını tamamla',ok:s=>xpCourses()>=1},
 {id:'course5',sp:550,tier:'Çok zor',name:'Beşte Beş',icon:'🌟',desc:'5 dersin tüm konularını tamamla',ok:s=>xpCourses()>=5},
 {id:'den10',sp:150,tier:'Orta',name:'Deneme Tahtası',icon:'📝',desc:'10 deneme sonucu kaydet',ok:s=>(s.den||[]).length>=10},
 {id:'den50',sp:350,tier:'Zor',name:'Sınav Kurdu',icon:'🐺',desc:'50 deneme sonucu kaydet',ok:s=>(s.den||[]).length>=50}
];
/* Not: stats kuralı earnedBadges için en fazla 30 öğeye izin verir; 30'u geçecekse kuralı da güncelle. */
function xpTimer(s){return (s.log||[]).filter(e=>e.k==='t')}
function xpTimerMin(s){return xpTimer(s).reduce((a,e)=>a+(Number(e.m)||0),0)}
function xpByDay(s){const o={};xpTimer(s).forEach(e=>{o[e.d]=(o[e.d]||0)+(Number(e.m)||0)});return o}
function xpGap(a,b){return Math.round((Date.parse(b)-Date.parse(a))/864e5)}
/* en az 'min' dakika çalışılan en uzun ardışık gün sayısı */
function xpRun(o,min){let best=0,n=0,prev='';Object.keys(o).filter(k=>o[k]>=min).sort().forEach(k=>{n=prev&&xpGap(prev,k)===1?n+1:1;prev=k;if(n>best)best=n});return best}
/* herhangi 7 günlük penceredeki en yüksek toplam dakika */
function xpBest7(o){const k=Object.keys(o).sort();let best=0,sum=0,i=0;for(let j=0;j<k.length;j++){sum+=o[k[j]];while(xpGap(k[i],k[j])>6)sum-=o[k[i++]];if(sum>best)best=sum}return best}
/* Kişisel rekorlar: S.days ve S.log'dan hesaplanır, Firestore okuması yok */
function recCalc(s=S){const d=s.days||{},ks=Object.keys(d).sort();let bd=0,bdd='';ks.forEach(k=>{if(d[k]>bd){bd=d[k];bdd=k}});
 let ls=0;(s.log||[]).forEach(e=>{if(e.k==='t'&&(+e.m||0)>ls)ls=+e.m});
 /* en uzun seri: seri() ile aynı kural, her çalışılan günde biten seriyi dizi üzerinden hesaplar */
 let bs=0;if(ks.length){const arr=[],dk=t=>new Date(t).toISOString().slice(0,10);for(let t=Date.parse(ks[0]+'T00:00:00Z'),e=Date.parse(ks[ks.length-1]+'T00:00:00Z');t<=e;t+=864e5)arr.push(dk(t));
  const fz=s.fzd||{};arr.forEach((k,x)=>{if(d[k]==null)return;let c=0,miss=-99;for(let i=0;i<500&&x-i>=0;i++){const q=arr[x-i];if(d[q]!=null)c++;else if(fz[q])continue;else if(i===0)continue;else if(i-miss>7)miss=i;else break}if(c>bs)bs=c})}
 return {tot:xpMinutes(s),bw:xpBest7(d),bd,bdd,ls,bs,tp:xpTopics(s)}}
function recCard(r,flat){const n=x=>Number.isFinite(+x)?Math.max(0,Math.round(+x)):0,f=m=>n(m)>0?fmtT(n(m)):'—',dd=/^\d{4}-\d{2}-\d{2}$/.test(r.bdd||'')?new Date(r.bdd+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'}):'';
 const T=[['⏱️','Toplam süre',f(r.tot),''],['🗓️','En iyi hafta',f(r.bw),'7 gün içinde'],['☀️','En iyi gün',f(r.bd),dd],['🎯','En uzun oturum',f(r.ls),'tek seferde'],['🔥','En uzun seri',n(r.bs)?n(r.bs)+' gün':'—',''],['📘','Biten konu',n(r.tp)?String(n(r.tp)):'—','']];
 return h('div',{class:'rk-card'+(flat?'':' card mt')},[].concat(flat?[]:[h('div',{class:'ey',text:'Kişisel rekorlar'})],[h('div',{class:'rk-grid'},T.map(([i,l,v,x])=>h('div',{class:'rk'},[h('span',{class:'rk-i',art:i}),h('b',{text:v}),h('small',{text:l})].concat(x?[h('em',{text:x})]:[]))))]))}
function xpCourses(){try{return visible().filter(x=>pct(x)===100).length}catch(e){return 0}}
function xpMinutes(s){return (s.log||[]).reduce((a,e)=>a+(Number(e.m)||0),0)}
function xpTopics(s){return Object.values(s.st||{}).filter(v=>v===2).length}
/* XP: her 5 dk kayıtlı çalışma = 1 XP, tamamlanan her konu = +10 XP */
/* Resmi hesap: 'studora' her zaman Seviye 100 (toplam 133.650 XP) */
const XP_FLOOR={studora:133650};
function xpTotal(s=S){const real=Math.floor(xpMinutes(s)/5)+xpTopics(s)*10;let f=0;try{f=XP_FLOOR[me()]||0}catch(e){}return Math.max(real,f)}
function xpLevel(xp){let level=1,used=0;while(level<100){const need=100+level*25;if(xp<used+need)break;used+=need;level++}return {level,used,next:level===100?0:100+level*25,into:xp-used}}
function xpAchievements(s=S){return XP_RULES.map(b=>({...b,earned:!!b.ok(s)}))}
function xpSummary(s=S){const xp=xpTotal(s),lv=xpLevel(xp),a=xpAchievements(s);return {xp,...lv,earned:a.filter(x=>x.earned).length,total:a.length,achievements:a}}
function xpCard(s=S,compact=false){const x=xpSummary(s),pct=x.level===100?100:Math.min(100,Math.round(x.into/x.next*100));return h('div',{class:'card mt xp-card'},[
 h('div',{style:'display:flex;align-items:center;justify-content:space-between;gap:10px'},[h('div',{},[h('div',{class:'ey',text:'Başarı seviyesi'}),h('div',{style:'font-size:30px;font-weight:800',text:'Seviye '+x.level})]),h('div',{style:'font-size:34px',art:'🏅'})]),
 h('div',{style:'display:flex;justify-content:space-between;margin-top:10px'},[h('b',{text:x.xp.toLocaleString('tr-TR')+' XP'}),h('span',{class:'mut sm',text:x.level===100?'Maksimum seviye':(x.next-x.into)+' XP sonraki seviyeye'})]),h('div',{class:'bar'},h('i',{style:'width:'+pct+'%'})),
 h('div',{class:'mut sm',style:'margin-top:10px',},[roomIcon('flame'),' '+streak()+' gün seri  ·  ',roomIcon('trophy'),' '+x.earned+'/'+x.total+' rozet'])
 ])}
function xpLevelUp(x){try{const k='xp.lv.'+me(),fk='xp.fr.'+me(),old=Number(localStorage.getItem(k)||0),seen=Number(localStorage.getItem(fk)||old||x.level);
 const f=typeof SP_LVF==='undefined'?null:SP_LVF.filter(f=>f.lv>seen&&f.lv<=x.level).pop();
 if(old&&x.level>old&&typeof toast==='function')toast('Seviye atladın: Seviye '+x.level);localStorage.setItem(k,String(x.level));
 /* odak modunda ertelenir: fk güncellenmediği için sonraki çizimde gösterilir */
 if(f&&window.ODAK)return;localStorage.setItem(fk,String(Math.max(seen,f?f.lv:0)));if(f)setTimeout(()=>xpFrameNews(f),700)}catch(e){}}
function xpFrameNews(f){notify('Yeni çerçeve açıldı',f.n+' çerçevesini kazandın','studora-frame');
 openSheet(close=>[h('div',{class:'ag'},[h('div',{class:'at',text:'Yeni çerçeve açıldı: '+f.n}),h('button',{class:'ab',text:'Hemen kuşan',onclick:()=>{close();spEquip(f)}})]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Sonra',onclick:close}))],'act')}
function xpRender(){if(!S)return;try{const x=xpSummary(S);xpLevelUp(x);
 const home=$('#xp-home');if(home){const c=xpCard(S,true);c.style.cursor='pointer';c.onclick=()=>go('rozet');home.replaceChildren(c)}
 const e=$('#xp-showcase');if(!e)return;e.replaceChildren(xpCard(S),recCard(recCalc(S)));
 const list=h('div',{class:'xp-grid'});x.achievements.forEach(b=>list.append(h('div',{class:'xp-badge'+(b.earned?' earned':'')},[h('div',{class:'xp-ico',art:b.icon}),h('b',{text:b.name}),h('small',{text:b.desc}),h('small',{class:'xp-prize',text:b.tier+' · +'+b.sp+' SP'}),h('span',{text:b.earned?'Kazanıldı':'Kilitli'})])));
 e.append(h('div',{class:'gl',text:'Rozet koleksiyonu'}),h('p',{class:'mut sm',text:'Her yeni seviye +300 SP. Rozet ve seviye ödüllerin otomatik eklenir.'}),list)}catch(err){console.warn('XP çizilemedi',err)}}
function xpPublish(){frPub()}
