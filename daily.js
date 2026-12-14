/* Studora: günlük çalışma sıralaması.
   Sıralama ölçütü: bugün SAYAÇLA (kronometre) tutulan süre. Elle eklenen süre sayılmaz.
   Her satırda o gün bitirilen konu sayısı "+N konu" olarak görünür. Satıra tıklanınca profil açılır. */
(()=>{
const DAILY={mode:'fr',all:null,ts:0,busy:false};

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

/* sayaç çalışırken süre başkalarına da yansısın (3 dakikada bir yayınlanır) */
setInterval(()=>{if(S&&S.run&&auth&&auth.currentUser&&typeof frPub==='function')frPub()},180000);

/* ---- sıralama verisi ---- */
const num=v=>Number.isFinite(+v)?+v:0;
function entryOf(u,s){const d=today();return{u,m:num(((s||{}).td||{})[d]),n:num(((s||{}).tn||{})[d])}}
const byRank=(a,b)=>b.m-a.m||b.n-a.n;

async function loadAll(){
  if(DAILY.busy||document.hidden)return;DAILY.busy=true;
  try{
    const q=await db.collection('stats').orderBy(new firebase.firestore.FieldPath('td',today()),'desc').limit(40).get();
    let list=q.docs.map(x=>entryOf(x.id,x.data())).filter(e=>(e.m>0||e.n>0)&&e.u!==me()&&!FR.blk[e.u]&&!lbHide(e.u)).sort(byRank).slice(0,40);
    /* gizli hesaplar "Herkes" listesinde görünmez (arkadaşlar hariç); adlar için profiller alınır */
    const fs=friends();
    await Promise.all(list.map(async e=>{if(FR.prof[e.u])return;try{const p=await getC(db.collection('profiles').doc(e.u),'p.'+e.u);if(p.exists)FR.prof[e.u]=p.data()}catch(x){}}));
    list=list.filter(e=>fs.includes(e.u)||!(FR.prof[e.u]||{}).priv).slice(0,20);
    DAILY.all=list;DAILY.ts=Date.now();
  }catch(e){DAILY.all=DAILY.all||[];DAILY.err=true;DAILY.ts=Date.now()}
  DAILY.busy=false;if(typeof frDraw==='function')frDraw();
}

/* ---- çizim ---- */
function rowEl(rank,e,own){
  const medal=['🥇','🥈','🥉'][rank-1],active=e.m>0||e.n>0;
  return h('button',{type:'button',class:'row dl-row'+(own?' me':''),onclick:()=>profileSheet(e.u),'aria-label':nameOf(e.u)+' profilini aç'},[
    h('span',{class:'dl-rk',text:active?(medal||String(rank)):'–'}),
    avatar(e.u,38,false),
    h('span',{class:'n'},[h('b',{text:own?nameOf(e.u)+' (sen)':nameOf(e.u)}),]),
    h('b',{class:'dl-t'+(e.m?'':' z'),text:(e.m?fmtT(e.m):'—')+(e.n?' · +'+e.n+' konu':'')})]);
}
window.dailyBoard=function(L,fs){
  const mine=entryOf(me(),myStats());
  let rows;
  if(DAILY.mode==='all'){
    if(!DAILY.all||Date.now()-DAILY.ts>600000)loadAll();
    rows=[...(DAILY.all||[]),...(mine.m||mine.n?[mine]:[])].sort(byRank);
  }else rows=[mine,...fs.filter(o=>!lbHide(o)).map(o=>entryOf(o,FR.stats[o]))].sort(byRank);
  const tabs=h('div',{class:'sp-tabs',style:'margin:0 0 10px'},[['fr','👥 Arkadaşlar'],['all','🌍 Herkes']].map(([k,t])=>h('button',{type:'button',class:DAILY.mode===k?'on':'',text:t,onclick:()=>{DAILY.mode=k;if(k==='all'&&Date.now()-DAILY.ts>30000)loadAll();else frDraw()}})));
  L.append(h('div',{class:'gl',text:'Günlük sıralama'}),tabs);
  if(DAILY.mode==='all'&&!DAILY.all){L.append(h('div',{class:'empty',text:'Yükleniyor…'}));return}
  if(!rows.length){L.append(h('div',{class:'empty',text:'Bugün henüz sayaçla çalışan yok. İlk sen ol!'}));return}
  let rank=0;
  L.append(h('div',{class:'grp'},rows.map(e=>{const act=e.m>0||e.n>0;if(act)rank++;return rowEl(rank,e,e.u===me())})),
    h('div',{class:'mut sm',style:'padding:8px 4px 4px',text:'Sıralama bugün sayaçla tutulan süreye göre yapılır; elle eklenen süreler sayılmaz. Sayaç gece yarısı sıfırlanır. Bir satıra dokunarak profili açabilirsin.'}));
};
/* ---- ana ekranda SP Mağazası'nın hemen altında "Günlük Sıralama" düğmesi ve kendi sayfası ---- */
const pg=document.createElement('template');
pg.innerHTML='<div class="pg hide" id="p-siralama"><div class="nb"><button class="bk" data-g="home"><i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa</button><span class="nt">Günlük Sıralama</span></div><div class="in"><h1 class="lt">Günlük Sıralama</h1><div id="dl-list"></div></div></div>';
$('#app .nav').before(pg.content.firstChild);PG.push('siralama');DEEP.push('siralama');
const rw=document.createElement('template');
rw.innerHTML='<button class="row" data-g="siralama"><i class="ib" style="--c:#e0662a">'+svg('chart')+'</i><span class="n">Günlük Sıralama<small>Bugün en çok çalışanlar</small></span><i class="ch">'+svg('chev')+'</i></button>';
const sp=$('#p-home .in .row[data-g="sp"]');if(sp)sp.after(rw.content.firstChild);
window.dailyDraw=fs=>{const L=$('#dl-list');if(!L)return;L.replaceChildren();window.dailyBoard(L,fs)};
addEventListener('hashchange',()=>{if(location.hash==='#siralama'&&typeof frDraw==='function')frDraw()});
})();
