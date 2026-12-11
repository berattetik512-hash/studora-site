/* XP, seviyeler ve başarı vitrini. XP: her 5 dakikalık kayıtlı çalışma = 1 XP, her tamamlanan konu = +10 XP. */
const XP_RULES=[
 {id:'first',name:'İlk Adım',icon:'🌱',desc:'İlk çalışma kaydını oluştur',ok:s=>s.log.length>=1},
 {id:'hour1',name:'Isınma Turu',icon:'⏱️',desc:'Toplam 1 saat çalış',ok:s=>xpMinutes(s)>=60},
 {id:'hour10',name:'Disiplin',icon:'📚',desc:'Toplam 10 saat çalış',ok:s=>xpMinutes(s)>=600},
 {id:'hour50',name:'Azim',icon:'🔥',desc:'Toplam 50 saat çalış',ok:s=>xpMinutes(s)>=3000},
 {id:'hour100',name:'Çalışma Ustası',icon:'🏆',desc:'Toplam 100 saat çalış',ok:s=>xpMinutes(s)>=6000},
 {id:'streak3',name:'Üçleme',icon:'⚡',desc:'3 günlük çalışma serisi yap',ok:s=>streak()>=3},
 {id:'streak7',name:'7 Gün Serisi',icon:'🔥',desc:'7 günlük çalışma serisi yap',ok:s=>streak()>=7},
 {id:'streak30',name:'Alışkanlık',icon:'💎',desc:'30 günlük çalışma serisi yap',ok:s=>streak()>=30},
 {id:'topic1',name:'İlk Konu',icon:'✏️',desc:'Bir konuyu tamamla',ok:s=>Object.values(s.st||{}).some(v=>v===2)},
 {id:'topic10',name:'Konu Avcısı',icon:'🎯',desc:'10 konuyu tamamla',ok:s=>Object.values(s.st||{}).filter(v=>v===2).length>=10}
];
function xpMinutes(s){return (s.log||[]).reduce((a,e)=>a+(Number(e.m)||0),0)}
function xpTopics(s){return Object.values(s.st||{}).filter(v=>v===2).length}
/* XP: her 5 dk kayıtlı çalışma = 1 XP, tamamlanan her konu = +10 XP */
function xpTotal(s=S){return Math.floor(xpMinutes(s)/5)+xpTopics(s)*10}
function xpLevel(xp){let level=1,used=0;while(level<100){const need=100+level*25;if(xp<used+need)break;used+=need;level++}return {level,used,next:level===100?0:100+level*25,into:xp-used}}
function xpAchievements(s=S){return XP_RULES.map(b=>({...b,earned:!!b.ok(s)}))}
function xpSummary(s=S){const xp=xpTotal(s),lv=xpLevel(xp),a=xpAchievements(s);return {xp,...lv,earned:a.filter(x=>x.earned).length,total:a.length,achievements:a}}
function xpCard(s=S,compact=false){const x=xpSummary(s),pct=x.level===100?100:Math.min(100,Math.round(x.into/x.next*100));return h('div',{class:'card mt xp-card'},[
 h('div',{style:'display:flex;align-items:center;justify-content:space-between;gap:10px'},[h('div',{},[h('div',{class:'ey',text:'BAŞARI SEVİYESİ'}),h('div',{style:'font-size:30px;font-weight:800',text:'Seviye '+x.level})]),h('div',{style:'font-size:34px',text:'🏅'})]),
 h('div',{style:'display:flex;justify-content:space-between;margin-top:10px'},[h('b',{text:x.xp.toLocaleString('tr-TR')+' XP'}),h('span',{class:'mut sm',text:x.level===100?'Maksimum seviye':(x.next-x.into)+' XP sonraki seviyeye'})]),h('div',{class:'bar'},h('i',{style:'width:'+pct+'%'})),
 h('div',{class:'mut sm',style:'margin-top:10px',text:'🔥 '+streak()+' gün seri  ·  🏆 '+x.earned+'/'+x.total+' rozet'})
 ])}
function xpLevelUp(x){try{const k='xp.lv.'+me(),old=Number(localStorage.getItem(k)||0);if(old&&x.level>old&&typeof toast==='function')toast('🎉 Seviye atladın: Seviye '+x.level);localStorage.setItem(k,String(x.level))}catch(e){}}
function xpRender(){if(!S)return;try{const x=xpSummary(S);xpLevelUp(x);
 const home=$('#xp-home');if(home){const c=xpCard(S,true);c.style.cursor='pointer';c.onclick=()=>go('rozet');home.replaceChildren(c)}
 const e=$('#xp-showcase');if(!e)return;e.replaceChildren(xpCard(S));
 const list=h('div',{class:'xp-grid'});x.achievements.forEach(b=>list.append(h('div',{class:'xp-badge'+(b.earned?' earned':'')},[h('div',{class:'xp-ico',text:b.icon}),h('b',{text:b.name}),h('small',{text:b.desc}),h('span',{text:b.earned?'Kazanıldı':'Kilitli'})])));
 e.append(h('div',{class:'gl',text:'Rozet koleksiyonu'}),list)}catch(err){console.warn('XP çizilemedi',err)}}
function xpPublish(){if(!S||!auth.currentUser)return;const x=xpSummary(),stats=myStats();db.collection('stats').doc(me()).set({...stats,xp:x.xp,level:x.level,earnedBadges:x.achievements.filter(a=>a.earned).map(a=>a.id)}, {merge:true}).catch(e=>console.warn('XP yayınlanamadı',e.code||e.message))}
