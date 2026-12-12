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
/* Resmi hesap: 'studora' her zaman Seviye 100 (toplam 133.650 XP) */
const XP_FLOOR={studora:133650};
function xpTotal(s=S){const real=Math.floor(xpMinutes(s)/5)+xpTopics(s)*10;let f=0;try{f=XP_FLOOR[me()]||0}catch(e){}return Math.max(real,f)}
function xpLevel(xp){let level=1,used=0;while(level<100){const need=100+level*25;if(xp<used+need)break;used+=need;level++}return {level,used,next:level===100?0:100+level*25,into:xp-used}}
function xpAchievements(s=S){return XP_RULES.map(b=>({...b,earned:!!b.ok(s)}))}
function xpSummary(s=S){const xp=xpTotal(s),lv=xpLevel(xp),a=xpAchievements(s);return {xp,...lv,earned:a.filter(x=>x.earned).length,total:a.length,achievements:a}}
function xpCard(s=S,compact=false){const x=xpSummary(s),pct=x.level===100?100:Math.min(100,Math.round(x.into/x.next*100));return h('div',{class:'card mt xp-card'},[
 h('div',{style:'display:flex;align-items:center;justify-content:space-between;gap:10px'},[h('div',{},[h('div',{class:'ey',text:'Başarı seviyesi'}),h('div',{style:'font-size:30px;font-weight:800',text:'Seviye '+x.level})]),h('div',{style:'font-size:34px',text:'🏅'})]),
 h('div',{style:'display:flex;justify-content:space-between;margin-top:10px'},[h('b',{text:x.xp.toLocaleString('tr-TR')+' XP'}),h('span',{class:'mut sm',text:x.level===100?'Maksimum seviye':(x.next-x.into)+' XP sonraki seviyeye'})]),h('div',{class:'bar'},h('i',{style:'width:'+pct+'%'})),
 h('div',{class:'mut sm',style:'margin-top:10px',text:'🔥 '+streak()+' gün seri  ·  🏆 '+x.earned+'/'+x.total+' rozet'})
 ])}
function xpLevelUp(x){try{const k='xp.lv.'+me(),fk='xp.fr.'+me(),old=Number(localStorage.getItem(k)||0),seen=Number(localStorage.getItem(fk)||old||x.level);
 const f=typeof SP_LVF==='undefined'?null:SP_LVF.filter(f=>f.lv>seen&&f.lv<=x.level).pop();
 if(old&&x.level>old&&typeof toast==='function')toast('🎉 Seviye atladın: Seviye '+x.level);localStorage.setItem(k,String(x.level));
 /* odak modunda ertelenir: fk güncellenmediği için sonraki çizimde gösterilir */
 if(f&&window.ODAK)return;localStorage.setItem(fk,String(Math.max(seen,f?f.lv:0)));if(f)setTimeout(()=>xpFrameNews(f),700)}catch(e){}}
function xpFrameNews(f){notify('Yeni çerçeve açıldı 🎉',f.n+' çerçevesini kazandın','studora-frame');
 openSheet(close=>[h('div',{class:'ag'},[h('div',{class:'at',text:f.e+' Yeni çerçeve açıldı: '+f.n}),h('button',{class:'ab',text:'Hemen kuşan',onclick:()=>{close();spEquip(f)}})]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Sonra',onclick:close}))],'act')}
function xpRender(){if(!S)return;try{const x=xpSummary(S);xpLevelUp(x);
 const home=$('#xp-home');if(home){const c=xpCard(S,true);c.style.cursor='pointer';c.onclick=()=>go('rozet');home.replaceChildren(c)}
 const e=$('#xp-showcase');if(!e)return;e.replaceChildren(xpCard(S));
 const list=h('div',{class:'xp-grid'});x.achievements.forEach(b=>list.append(h('div',{class:'xp-badge'+(b.earned?' earned':'')},[h('div',{class:'xp-ico',text:b.icon}),h('b',{text:b.name}),h('small',{text:b.desc}),h('span',{text:b.earned?'Kazanıldı':'Kilitli'})])));
 e.append(h('div',{class:'gl',text:'Rozet koleksiyonu'}),list)}catch(err){console.warn('XP çizilemedi',err)}}
function xpPublish(){frPub()}
