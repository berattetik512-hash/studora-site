/* Studora: günlük çalışma sıralaması.
   Sıralama ölçütü: bugün SAYAÇLA (kronometre) tutulan süre. Elle eklenen süre sayılmaz.
   Her satırda o gün bitirilen konu sayısı "+N konu" olarak görünür. Satıra tıklanınca profil açılır. */
(()=>{
const DAILY={mode:'fr'};

/* ---- bitirilen konuları günlere yazar: S.dsn (son bilinen bitmiş konular), S.tdn { tarih: [konu id] } ---- */
function trackTopics(){
  if(!S||!S.st)return false;
  const cur=Object.keys(S.st).filter(i=>S.st[i]===2);
  if(!Array.isArray(S.dsn)){S.dsn=cur;S.tdn=S.tdn||{};return true}   /* ilk sefer: eskiden bitenler bugüne yazılmaz */
  const prev=new Set(S.dsn),now=new Set(cur),add=cur.filter(i=>!prev.has(i)),rm=S.dsn.filter(i=>!now.has(i));
  if(!add.length&&!rm.length)return false;
  S.tdn=S.tdn||{};
  rm.forEach(i=>{for(const k of Object.keys(S.tdn)){const a=S.tdn[k],j=a.indexOf(i);if(j>=0){a.splice(j,1);if(!a.length)delete S.tdn[k];break}}});   /* işareti geri alınan konu sayıdan düşer */
  if(add.length){const a=S.tdn[today()]=S.tdn[today()]||[];add.forEach(i=>{if(!a.includes(i))a.push(i)})}
  const lim=addD(today(),-14);Object.keys(S.tdn).forEach(k=>{if(k<lim)delete S.tdn[k]});
  S.dsn=cur;return true;
}
const rd=render;
render=function(){rd();try{if(trackTopics())save()}catch(e){console.warn('Konu takibi',e)}};

// Aynı dakikayı yeniden yazmadan çalışan sayacı da sıralamaya yansıt.
function refreshRank(){
  if(!S||!auth?.currentUser||document.hidden)return;
  if(S.run||location.hash==='#siralama')frPub(true);
  if(location.hash==='#siralama')dailyDraw(friends());
}
setInterval(refreshRank,60000);
document.addEventListener('visibilitychange',refreshRank);
addEventListener('online',refreshRank);

/* ---- sıralama verisi ---- */
const num=v=>Number.isFinite(+v)&&+v>0?+v:0;
function entryOf(u,s,day,q){
  if(q)return {u,n:num(s?.qd?.[day])};
  return {u,m:num(s?.td?.[day]),n:num(s?.tn?.[day])};
}
const byRank=(a,b)=>(b.m||0)-(a.m||0)||b.n-a.n||(a.u<b.u?-1:a.u>b.u?1:0);
const visibleUser=u=>!lbHide(u)&&!(Object.hasOwn(FR.blk,u)&&FR.blk[u]);
const active=e=>e.m>0||e.n>0;
const current=ctx=>DAILY.ctx===ctx&&ctx.day===today()&&ctx.owner===me();

// Yalnızca bugünün etkin öğrencilerini oku. Sadece konu bitirenlerin td alanı yoktur.
// Aynı kişi hem td hem tn sorgusundan dönebilir. Hesap başına tek satır kullan.
async function loadAll(ctx,q){
  const board=q?ctx.questions:ctx.time;
  if(board.busy||document.hidden||location.hash!=='#siralama')return;
  board.busy=true;
  board.err=false;
  try{
    const fields=q?['qd']:['td','tn'];
    const results=await Promise.all(fields.map(k=>db.collection('stats')
      .where(new firebase.firestore.FieldPath(k,ctx.day),'>',0).get({source:'server'})));
    if(!current(ctx))return;
    const rows=new Map();
    for(const result of results)for(const doc of result.docs){
      if(doc.id===ctx.owner||!visibleUser(doc.id))continue;
      const e=entryOf(doc.id,doc.data(),ctx.day,q);
      if(active(e))rows.set(e.u,e);
    }
    // Profil sorgularını küçük gruplar halinde yap. Okunamayan gizlilik ayarını açık sayma.
    const ids=[...rows.keys()].filter(u=>!FR.prof[u]||
      (!FR.subs[u]&&Date.now()-(ctx.checked.get(u)||0)>=300000));
    const fetchProfiles=async group=>{
      const profiles=await db.collection('profiles').where(firebase.firestore.FieldPath.documentId(),'in',group)
        .get({source:'server'});
      if(!current(ctx))return;
      const found=new Set();
      for(const doc of profiles.docs){
        found.add(doc.id);
        if(!FR.subs[doc.id]||!FR.prof[doc.id])FR.prof[doc.id]=doc.data();
        ctx.checked.set(doc.id,Date.now());
      }
      for(const u of group)if(!found.has(u)){
        ctx.checked.delete(u);
        rows.delete(u);
      }
    };
    const size=25,parallel=3;
    for(let i=0;i<ids.length;i+=size*parallel){
      if(!current(ctx))return;
      const jobs=[];
      for(let j=i;j<Math.min(i+size*parallel,ids.length);j+=size)jobs.push(fetchProfiles(ids.slice(j,j+size)));
      await Promise.all(jobs);
    }
    if(!current(ctx))return;
    board.all=[...rows.values()];
  }catch(e){
    board.err=true;
    console.warn('Günlük sıralama alınamadı',e.code||e.message);
  }finally{
    board.ts=Date.now();
    board.busy=false;
    if(S&&auth.currentUser&&location.hash==='#siralama'&&DAILY.ctx===ctx)dailyDraw(friends());
  }
}

/* ---- çizim ---- */

// İki ölçüt de aynı görünümü kullanır. Satır sırası veri sağlayıcısından gelir.
window.studoraRanks=function(box,rows,scope,switchScope,loading,error,q=false){
 // Yerel olarak eklenen kendi satırını ve önbelleği de toplamdan önce filtrele.
 rows=rows.filter(e=>!lbHide(e.u));
 const user=me(),value=e=>q?e.n:e.m;
 const metric=e=>q?e.n.toLocaleString('tr')+' soru':e.m?fmtT(e.m):'0 dk';
 const ranked=rows.filter(e=>value(e)>0||(!q&&e.n>0)),idle=rows.filter(e=>!value(e)&&(q||!e.n));
 const mine=rows.find(e=>e.u===user),pos=ranked.findIndex(e=>e.u===user);
 const podium=ranked.slice(0,3),more=ranked.slice(3);
 const icon=(d)=>{const i=h('i',{class:'lb-symbol','aria-hidden':'true'});i.innerHTML=`<svg fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;return i};
 const tabs=h('div',{class:'lb-audience'},[['fr','Arkadaşlar','M9 11a4 4 0 1 0 0-8 4 4 0 1 0 0 8M2 21v-2a6 6 0 0 1 6-6h2a6 6 0 0 1 6 6v2M16 4a4 4 0 0 1 0 7M18 14q4 1 4 6'],['all','Herkes','M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20']].map(([k,t,d])=>h('button',{type:'button','aria-pressed':String(scope===k),onclick:()=>switchScope(k)},[icon(d),t])));
 const panel=h('div',{class:'lb-panel'});
 const bar=h('div',{class:'lb-toolbar'},[tabs,h('small',{text:new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',weekday:'long'})})]);
 const title=box.closest('.in')?.querySelector('.lt');
 if(title&&!title.querySelector('.lb-cup')){
 const trophy=h('i',{class:'lb-cup','aria-hidden':'true'});
 trophy.innerHTML=`<svg viewBox="0 0 64 64"><path d="M20 14H6Q6 35 25 34M44 14H58Q58 35 39 34" stroke="#ffbb49" stroke-width="5" fill="none"/><path fill="#ef902c" d="M29 36h6v10l9 6H20l9-6z"/><path fill="#ffca4b" d="M15 9h34v12a17 21 0 0 1-34 0z"/><path fill="#ffed96" d="M16 10h8q-2 18 6 29-14-5-14-29"/><path fill="#e28223" d="m32 13 3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/><rect x="13" y="6" width="38" height="5" rx="2" fill="#ffe694"/><rect x="18" y="50" width="28" height="8" rx="3" fill="#ffc547"/><path d="M24 54h16" stroke="#fff4c1" stroke-width="2"/></svg>`;
 title.prepend(trophy)
 }
 box.replaceChildren(bar,panel);
 if(loading){panel.append(h('div',{class:'lb-empty',text:'Sıralama yükleniyor…'}));return}
 if(error){
  panel.append(h('button',{type:'button',class:'lb-empty',text:'Güncel liste alınamadı. Tekrar dene',onclick:()=>switchScope(scope)}));
  return;
 }
 const score=(e)=>h('span',{class:'lb-score'},[h('b',{text:metric(e)}),...(!q&&e.n?[h('small',{text:'+'+e.n+' konu'})]:[])]);
 const person=(e,n)=>{
 const own=e.u===user,top=n&&n<=3;
 const name=h('span',{class:'lb-name'},[h('b',{text:nameOf(e.u)}),...(own?[h('em',{text:'Sen'})]:[])]);
 const tag=h('span',{class:'lb-place',text:n?String(n):'–'});
 const face=h('span',{class:'lb-face'},[avatar(e.u,top?58:38,false)]);
 const row=h('button',{type:'button',class:'lb-person '+(top?'lb-top lb-p'+n:'lb-line')+(own?' lb-self':''),onclick:()=>profileSheet(e.u)});
 if(top){
  face.append(tag);
  if(n===1)face.prepend(icon('M2 6l5 5 5-8 5 8 5-5-3 12H5ZM6 21h12'));
  row.append(face,h('span',{class:'lb-data'},[name,score(e)]));
 }else row.append(tag,face,name,n?score(e):h('span',{class:'lb-wait',text:q?'0 soru':'0 dk'}));
 return row
 };
 const summary=h('div',{class:'lb-summary'},[
 ...(!lbHide(user)?[
 h('span',{},[h('small',{text:'Sıralaman'}),h('b',{text:pos<0?'Henüz yok':(pos+1)+'. sıra'})]),
 h('span',{},[h('small',{text:q?'Çözdüğün soru':'Çalışma süren'}),h('b',{text:mine?metric(mine):q?'0 soru':'0 dk'})]),
 ]:[]),
 h('span',{},[h('small',{text:q?'Toplam soru':'Çalışan öğrenci'}),h('b',{text:String(q?rows.reduce((a,e)=>a+e.n,0):ranked.length)})])]);
 if(podium.length)panel.append(h('div',{class:'lb-podium lb-count'+podium.length},podium.map((e,i)=>person(e,i+1))));
 else panel.append(h('div',{class:'lb-empty',text:q?'Bugün henüz soru kaydı yok.':'Bugün henüz çalışma kaydı yok.'}));
 panel.append(summary);
 if(more.length)panel.append(h('div',{class:'lb-list'},more.map((e,i)=>person(e,i+4))));
 if(idle.length){
 const d=h('details',{class:'lb-rest'},[h('summary',{text:(q?'Henüz soru kaydetmeyenler':'Henüz başlamayanlar')+' · '+idle.length}),...idle.map(e=>person(e,0))]);
 d.open=window.studoraRanks.rest[q]??!ranked.length;
 d.ontoggle=()=>{if(d.isConnected)window.studoraRanks.rest[q]=d.open};panel.append(d)
 }
 panel.append(h('p',{class:'lb-note',text:q?'Bugün kaydettiğin sorular sayılır. Sıralama gece yarısı yenilenir.':'Yalnızca sayaçla çalışılan süre sayılır. Eşitlikte tamamlanan konu sayısı belirleyicidir.'}));
};
window.studoraRanks.rest={};


const rankStyles=h('style',{text:`
#p-siralama{--lb-bg:#161428;--lb-edge:#ffffff16;--lb-soft:#b6b2cc;--lb-violet:#c3b5ff}
#p-siralama .in{container-type:inline-size;max-width:970px}
#p-siralama .lt{display:flex;align-items:center;gap:14px;color:white;letter-spacing:-.04em;font-size:clamp(26px,4.4cqw,40px);margin-bottom:24px}
#p-siralama .lb-cup{width:1.2em;height:1.2em;filter:drop-shadow(0 6px 14px #ffb41844)}
#p-siralama .lb-sw{position:relative;margin:0;border:1px solid var(--lb-edge);border-bottom:none;border-radius:24px 24px 0 0;background:var(--lb-bg);display:flex;padding:12px 22px 0;gap:22px;z-index:1;width:100%}
#p-siralama .lb-sw .duo-ind{display:none!important}
#p-siralama .lb-sw button{background:none;flex:none;color:var(--lb-soft);height:48px;font:650 15px var(--f-ui);padding:0 4px;border-radius:0;border-bottom:3px solid transparent}
#p-siralama .lb-sw button.on{color:white;border-color:#ad92ff}
#p-siralama :is(#dl-list,#sq-rank){border-radius:0 0 24px 24px;background:var(--lb-bg);border:1px solid var(--lb-edge);box-shadow:0 22px 54px #09041e42;color:#faf9ff;padding:0 22px 16px}
#p-siralama .lb-toolbar,.lb-audience,.lb-audience button,.lb-person,.lb-name,.lb-summary,.lb-score{display:flex;align-items:center}
.lb-toolbar{justify-content:space-between;gap:10px;padding:18px 0}
.lb-toolbar small,.lb-summary small,.lb-score small,.lb-wait,.lb-note,.lb-rest summary{font:550 13px/1.5 var(--f-ui);color:var(--lb-soft)}
.lb-audience{gap:4px;background:#0d0c1e;border-radius:13px;padding:4px}
.lb-audience button{gap:7px;padding:9px 15px;color:var(--lb-soft);border-radius:10px;font:650 14px var(--f-ui)}
.lb-audience button[aria-pressed=true]{background:#403568;color:#edeaff;box-shadow:inset 0 0 0 1px #ffffff18}
.lb-symbol{width:17px;height:17px;display:block;flex:none}
.lb-podium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;align-items:end}
.lb-count1{grid-template-columns:1fr}
.lb-count2{grid-template-columns:1fr 1fr}
.lb-person{width:100%;min-width:0;gap:14px;color:inherit;position:relative}
.lb-top{--medal:#ffd477;--tone:#84532a;flex-direction:column;justify-content:center;border-radius:20px;isolation:isolate;overflow:hidden;min-height:183px;padding:20px 10px 17px;background:radial-gradient(ellipse at 50% 0%,color-mix(in srgb,var(--tone) 60%,transparent),transparent 85%),#211f36;border:1px solid color-mix(in srgb,var(--medal) 30%,transparent)}
.lb-top:before,.lb-top:after{content:"";position:absolute;z-index:-1;width:260px;height:260px;border:1px solid color-mix(in srgb,var(--medal) 14%,transparent);border-radius:50%;left:50%;transform:translateX(-50%);top:-130px;box-shadow:0 0 0 22px #ffffff03,0 0 0 45px #ffffff03}
.lb-top:after{width:195px;height:195px;top:-88px}
.lb-p2{--medal:#dbe8ff;--tone:#4f6789}
.lb-p3{--medal:#ffb288;--tone:#934b42}
.lb-count3 .lb-p2{grid-column:1;grid-row:1}
.lb-p1{padding-top:36px;min-height:202px}
.lb-face{position:relative;display:grid;place-items:center;flex:none}
.lb-face>.lb-symbol{position:absolute;top:-30px;width:26px;height:26px;color:var(--medal);transform:rotate(-9deg)}
.lb-face>.lb-symbol svg{fill:#ffb22e55}
.lb-top .lb-face{width:68px;height:68px;border:2px solid var(--medal);border-radius:50%;background:#151327;box-shadow:0 0 24px color-mix(in srgb,var(--medal) 19%,transparent)}
.lb-place{flex:none;display:grid;place-items:center;width:30px;font:750 16px var(--f-dsp);color:var(--lb-soft)}
.lb-top .lb-place{position:absolute;bottom:-7px;z-index:2;border-radius:50%;background:var(--medal);height:24px;width:24px;font-size:14px;color:#211930;box-shadow:0 2px 6px #0005}
.lb-data{min-width:0;width:100%;display:grid;gap:4px}
.lb-name{gap:6px;flex:1;min-width:0;font:700 16px var(--f-ui)}
.lb-name b{overflow:hidden;white-space:nowrap;text-overflow:ellipsis}
.lb-top .lb-name,.lb-top .lb-score{justify-content:center}
.lb-name em{font:700 12px var(--f-ui);color:#dfd7ff;background:#574586;padding:3px 7px;border-radius:7px}
.lb-score{gap:8px;font:750 16px var(--f-dsp);font-variant-numeric:tabular-nums}
.lb-top .lb-score{color:var(--medal);font-size:22px;flex-wrap:wrap}
.lb-count1 .lb-top{flex-direction:row;min-height:144px;gap:24px;padding:34px 28px 24px;justify-content:flex-start;background:radial-gradient(ellipse at 0 0,#634329,transparent 77%),#252038}
.lb-count1 .lb-data{display:flex;flex:1;align-items:center;justify-content:space-between;gap:15px}
.lb-count1 .lb-name{justify-content:flex-start;font-size:20px}
.lb-count1 .lb-score{align-items:flex-end;flex-direction:column;font-size:26px}
.lb-count1 .lb-top:before,.lb-count1 .lb-top:after{left:78%}
.lb-summary{padding:20px 0;margin:12px 0;gap:0;border-radius:16px;background:#27233f}
.lb-summary>span{display:grid;gap:4px;flex:1;text-align:center}
.lb-summary>span+span{border-left:1px solid var(--lb-edge)}
.lb-summary b{font:750 19px var(--f-dsp);color:#e7dfff}
.lb-line{content-visibility:auto;contain-intrinsic-size:auto 66px;padding:13px 12px;min-height:66px;border-bottom:1px solid var(--lb-edge)}
.lb-line.lb-self{background:#9c76ff1c;border-radius:14px;box-shadow:inset 3px 0 #ad91ff}
.lb-person:hover{filter:brightness(1.13)}
.lb-line:hover{background-color:#ffffff0d}
.lb-person:focus-visible,.lb-audience button:focus-visible{outline:2px solid var(--lb-violet);outline-offset:1px}
.lb-rest summary{padding:15px 10px;cursor:pointer;font-size:14px}
.lb-empty{padding:28px 8px;text-align:center}
button.lb-empty{width:100%;color:var(--lb-violet)}
.lb-note{text-align:center;padding:14px 6px 2px;margin:0}
@container(max-width:600px){
#p-siralama :is(#dl-list,#sq-rank){padding:0 10px 12px}
#p-siralama .lb-sw{padding:5px 14px 0}
.lb-toolbar{padding:12px 0}.lb-toolbar small{display:none}
.lb-audience{width:100%}.lb-audience button{flex:1;justify-content:center;padding:8px 4px}
.lb-podium{gap:5px}.lb-top{border-radius:14px;padding-inline:3px;min-height:156px;gap:10px}.lb-p1{min-height:175px}
.lb-top .lb-face{scale:.8}.lb-top .lb-name{font-size:13px;gap:2px}
.lb-top .lb-score{font-size:15px;gap:0;flex-direction:column}
.lb-top .lb-score small{font-size:11px}
.lb-count1 .lb-top{gap:8px;padding:26px 10px 15px;min-height:114px}
.lb-count1 .lb-data{display:grid;grid-template-columns:minmax(0,1fr);gap:3px}
.lb-count1 .lb-name{font-size:16px}
.lb-count1 .lb-score{align-items:center;justify-content:flex-start;flex-direction:row;font-size:19px;gap:7px}
.lb-name em{padding:2px 4px;font-size:11px}
.lb-summary{padding:14px 0}.lb-summary b{font-size:15px}.lb-summary small{font-size:12px}
.lb-line{gap:8px;padding:11px 4px}.lb-name,.lb-score{font-size:14px}.lb-line .lb-score{flex-direction:column;align-items:flex-end;gap:0}
.lb-place{width:22px}.lb-note{font-size:12px}
}
`});
document.head.append(rankStyles);

window.dailyBoard=function(L,fs,q=false){
  const day=today(),owner=me();
  if(!DAILY.ctx||!current(DAILY.ctx)){
    DAILY.ctx={day,owner,time:{ts:0},questions:{ts:0},checked:new Map()};
  }
  const ctx=DAILY.ctx,board=q?ctx.questions:ctx.time,all=DAILY.mode==='all';
  const mine=q?{u:owner,n:(S.qs||[]).reduce((sum,e)=>e.d===day?sum+num(e.c)+num(e.w)+num(e.b):sum,0)}
              :{u:owner,m:tMin(day),n:tNum(day)};
  let rows;
  if(all){
    if(!board.ts||Date.now()-board.ts>=60000)loadAll(ctx,q);
    const linked=new Set(fs);
    rows=(board.all||[]).filter(({u})=>visibleUser(u)&&(linked.has(u)||(ctx.checked.has(u)&&FR.prof[u]&&!FR.prof[u].priv)));
    if(active(mine)&&!lbHide(owner))rows.push(mine);
  }else{
    rows=[mine,...fs.filter(visibleUser).map(o=>entryOf(o,FR.stats[o],day,q))];
  }
  window.studoraRanks(L,rows.sort(byRank),DAILY.mode,k=>{
    DAILY.mode=k;
    if(k==='all'&&(board.err||Date.now()-board.ts>15000))board.ts=0;
    dailyDraw(friends());
  },all&&!board.all&&!board.err,all&&board.err,q);
  if(q)return;
  const manual=(S.log||[]).reduce((m,e)=>m+(e.d===day&&e.k!=='t'?Number(e.m)||0:0),0);
  const note=L.querySelector('.lb-note');
  if(note&&manual&&!lbHide(owner))note.textContent='Bugün sayaçla '+fmtT(mine.m)+' çalıştın. Elle eklenen '+fmtT(manual)+' sıralamaya dahil edilmez.';
};
/* ---- ana ekranda SP Mağazası'nın hemen altında "Günlük Sıralama" düğmesi ve kendi sayfası ---- */
const pg=document.createElement('template');
pg.innerHTML='<div class="pg hide" id="p-siralama"><div class="nb"><button class="bk" data-g="home"><i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa</button><span class="nt">Günlük Sıralama</span></div><div class="in"><h1 class="lt">Günlük Sıralama</h1><div id="dl-list"></div></div></div>';
$('#app .nav').before(pg.content.firstChild);PG.push('siralama');DEEP.push('siralama');
const rw=document.createElement('template');
rw.innerHTML='<button class="row" data-g="siralama"><i class="ib" style="--c:#e0662a">'+svg('chart')+'</i><span class="n">Günlük Sıralama<small>Süre ve soru · bugün</small></span><i class="ch">'+svg('chev')+'</i></button>';
const sp=$('#p-home .in .row[data-g="sp"]');if(sp)sp.after(rw.content.firstChild);
window.dailyDraw=fs=>{
  if(!S||!auth.currentUser||location.hash!=='#siralama')return;
  const q=$('#dl-list').hidden,L=$(q?'#sq-rank':'#dl-list');
  if(L)window.dailyBoard(L,fs,q);
};
addEventListener('hashchange',()=>{if(location.hash==='#siralama')refreshRank()});
})();
