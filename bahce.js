/* Studora: Odak Bahçesi
   10 dakikadan fazla çalıştığın her gün ENVANTERİNE bir bitki düşer; o günkü süre ne kadar uzunsa bitki o kadar büyüktür
   (filiz, çalı, fidan, ağaç, ulu ağaç). Bitkiyi sen seçip bahçede istediğin kareye dikersin; otomatik dikilmez.
   Bugünün bitkisi de dikilebilir, sen çalıştıkça yerinde büyür. Başarılarla süs eşyaları açılır (taş, çiçek tarhı, bank,
   fener, çeşme, gölet). Bahçe büyüdükçe genişler (6×6 → 8×8 → 10×10).
   Tohumlar: x1 (normal), x2 (2 kat süre), x3 (3 kat süre) kategorilerinde üçer tür; her gün yalnızca seçili türden bir bitki kazanılır.
   Veri: S.bh = {p: {"satır,sütun": "d:2026-12-10" | "o:taş:1"}, sel: seçili tür, d: {gün: tür}} */
(()=>{
const ST=[[0,'Boş toprak'],[10,'Filiz'],[45,'Çalı'],[90,'Fidan'],[180,'Ağaç'],[300,'Ulu ağaç']];
const stage=m=>{let s=0;ST.forEach(([t],i)=>{if(m>=t&&t>0)s=i});return s};
/* tohum kategorileri: x1 normal hızda, x2 iki kat, x3 üç kat sürede büyür; her günün tek bir bitkisi olur, o günün seçili türünden */
const CATS=[
  {id:'x1',n:'x1',t:'Bahçe',th:[10,45,90,180,300],d:'Normal hızda büyür',sp:[
    {id:'mese',n:'Meşe',sh:'round',g:['#2f9e44','#51cf66','#8ce99a'],f:null,nf:1},
    {id:'cam',n:'Çam',sh:'pine',g:['#1b6e3a','#2f9e44','#69db7c'],f:'#a0673a'},
    {id:'elma',n:'Elma ağacı',sh:'round',g:['#2b8a3e','#40c057','#8ce99a'],f:'#e03131'}]},
  {id:'x2',n:'x2',t:'Nadir',th:[20,90,180,300,420],d:'Daha uzun sürede büyür, daha gösterişli',sp:[
    {id:'sakura',n:'Sakura',sh:'round',g:['#e64980','#f783ac','#ffdeeb'],f:'#fff0f6',tr:'#5c3b2e'},
    {id:'akcaagac',n:'Akçaağaç',sh:'round',g:['#d9480f','#fd7e14','#ffc078'],f:'#c92a2a'},
    {id:'sogut',n:'Söğüt',sh:'droop',g:['#5c940d','#94d82d','#d8f5a2'],f:null}]},
  {id:'x3',n:'x3',t:'Efsane',th:[30,120,240,360,540],d:'En uzun sürede büyür, en nadir',sp:[
    {id:'altin',n:'Altın ağaç',sh:'round',g:['#e67700','#fcc419','#fff3bf'],f:'#fff',fx:1,tr:'#8d5a2b'},
    {id:'kristal',n:'Kristal ağaç',sh:'pine',g:['#0c8599','#3bc9db','#c5f6fa'],f:'#fff',fx:1,tr:'#868e96'},
    {id:'gece',n:'Gece ağacı',sh:'round',g:['#4c2a9e','#7950f2','#b197fc'],f:'#ffe066',fx:1,tr:'#3b2a5c'}]}];
const SPC={};CATS.forEach(c=>c.sp.forEach(x=>{SPC[x.id]=Object.assign({c},x)}));
const hash=s=>{let x=7;for(const c of s)x=(x*31+c.charCodeAt(0))>>>0;return x};
const B=()=>{S.bh=S.bh||{p:{}};S.bh.p=S.bh.p||{};S.bh.d=S.bh.d||{};return S.bh};
/* bir günün türü: kayıtlıysa o; bugün kayıt yoksa seçili tohum; eski günler eski görünüm (x1) */
const spOf=k=>{const b=B(),id=b.d[k]||(k===today()?(b.sel||'mese'):null);return id&&SPC[id]?SPC[id]:null};
/* günün eşikleri: türün kategorisinden (eski günler x1) */
const thOf=k=>{const x=spOf(k);return x?x.c.th:CATS[0].th};
const stT=(m,th)=>{let s=0;th.forEach((t,i)=>{if(m>=t)s=i+1});return s};
const stOf=(k,m)=>stT(m==null?minOf(k):m,thOf(k));
const firstT=k=>thOf(k)[0];
const spName=k=>{const x=spOf(k);return x?x.n:(hash(k)%3===0?'Çam':'Meşe')};   /* eski günler: görünüşüne göre */
const days=()=>S.days||{};
function dayTop(k){const o={};(S.log||[]).forEach(e=>{if(e.d===k&&e.s&&e.m>0)o[e.s]=(o[e.s]||0)+e.m});const b=Object.entries(o).sort((a,b)=>b[1]-a[1])[0];return b?b[0]:null}
const colOf=sid=>{try{return sid?col(sid):'#f06595'}catch(e){return '#f06595'}};
const subName=sid=>{try{const s=SUBJ.find(x=>x.id===sid);return s?s.n:''}catch(e){return ''}};
const dl=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
const streakBest=()=>{let best=0,cur=0;Object.keys(days()).filter(k=>days()[k]>=10).sort().forEach((k,i,a)=>{cur=i&&addD(a[i-1],1)===k?cur+1:1;best=Math.max(best,cur)});return best};

/* ---------- çizimler (yer noktası 0,0) ---------- */
function plant(st,c,v,grow,sp){let tr='#7a4b2a',g1='#2f9e44',g2='#51cf66',g3='#8ce99a',pine=v%3===0,a=grow?' class="bh-grow"':'';
  if(sp){[g1,g2,g3]=sp.g;if(sp.tr)tr=sp.tr;if(sp.f)c=sp.f;if(sp.nf)c=null;pine=sp.sh==='pine';
    const base=plant0(st,c,pine,tr,g1,g2,g3,a,sp.id==='elma');
    const drip=sp.sh==='droop'&&st>=3?`<g stroke="${g2}" stroke-width="1.3" stroke-linecap="round" fill="none" opacity=".9">${[-14,-9,-4,2,7,12].map((x,i)=>`<path d="M${x} ${st>=5?-40:st>=4?-30:-20}q${i%2?2:-2} ${st*3} ${i%2?-1:1} ${st*4+4}"/>`).join('')}</g>`:'';
    const fx=sp.fx&&st>=2?`<g class="bh-spark">${[[-10,-st*7-4],[9,-st*6-8],[2,-st*8-6]].map(([x,y])=>`<path d="M${x} ${y-3}l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#fff"/>`).join('')}</g>`:'';
    return base.replace(/<\/g>$/,drip+fx+'</g>')}
  /* eski günler (tür kaydı yok): çamda kozalak kalır, meşe benzerinde meyve yok */
  return plant0(st,pine?'#a0673a':null,pine,tr,g1,g2,g3,a)}
function plant0(st,c,pine,tr,g1,g2,g3,a,few){
  const F=(x,y,r)=>c?`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`:'';
  if(st===0)return `<g${a}><ellipse cx="0" cy="-1" rx="9" ry="4" fill="#8d6e53" opacity=".55"/></g>`;
  if(st===1)return `<g${a}><path d="M0 0v-9" stroke="${g1}" stroke-width="1.8" stroke-linecap="round"/><path d="M0-8c-6-1-8-5-7-8 4 0 7 3 7 8z" fill="${g2}"/><path d="M0-6c5-1 7-4 6-7-4 0-6 3-6 7z" fill="${g3}"/></g>`;
  if(st===2)return `<g${a}><circle cx="-6" cy="-6" r="6" fill="${g1}"/><circle cx="6" cy="-6" r="6" fill="${g1}"/><circle cx="0" cy="-10" r="7.5" fill="${g2}"/>${F(-3,-13,2.2)}${F(4,-9,1.8)}</g>`;
  if(st===3)return pine?`<g${a}><rect x="-1.6" y="-8" width="3.2" height="8" rx="1" fill="${tr}"/><path d="M0-30l10 16H-10z" fill="${g1}"/><path d="M0-22l12 16H-12z" fill="${g2}"/>${F(3,-14,1.8)}</g>`
    :`<g${a}><rect x="-1.8" y="-12" width="3.6" height="12" rx="1.2" fill="${tr}"/><circle cx="0" cy="-20" r="10" fill="${g2}"/><circle cx="-4" cy="-23" r="5" fill="${g3}" opacity=".7"/>${F(4,-18,2)}${F(-3,-16,1.7)}</g>`;
  if(st===4)return pine?`<g${a}><rect x="-2" y="-10" width="4" height="10" rx="1" fill="${tr}"/><path d="M0-44l13 18H-13z" fill="${g1}"/><path d="M0-34l15 19H-15z" fill="${g2}"/><path d="M0-24l17 18H-17z" fill="${g1}"/>${F(-5,-16,2)}${F(6,-26,2)}</g>`
    :`<g${a}><path d="M-2.4 0h4.8l-.8-18h-3.2z" fill="${tr}"/><circle cx="-8" cy="-24" r="10" fill="${g1}"/><circle cx="8" cy="-24" r="10" fill="${g1}"/><circle cx="0" cy="-32" r="12" fill="${g2}"/><circle cx="-5" cy="-36" r="5" fill="${g3}" opacity=".7"/>${F(-8,-22,2.4)}${F(7,-28,2.4)}${F(1,-38,2.2)}${F(10,-20,2)}</g>`;
  if(st>=5&&pine)return `<g${a}><rect x="-2.4" y="-12" width="4.8" height="12" rx="1.2" fill="${tr}"/><path d="M0-56l11 16H-11z" fill="${g1}"/><path d="M0-46l14 17H-14z" fill="${g2}"/><path d="M0-36l17 18H-17z" fill="${g1}"/><path d="M0-25l20 19H-20z" fill="${g2}"/>${F(-9,-12,2)}${F(10,-14,2)}${F(8,-26,2)}${F(-5,-36,1.8)}</g>`;
  return `<g${a}><path d="M-3.2 0h6.4l-1-24h-4.4z" fill="${tr}"/><path d="M0-14l-8-6M0-18l7-7" stroke="${tr}" stroke-width="2.2" stroke-linecap="round"/><circle cx="-11" cy="-30" r="12" fill="${g1}"/><circle cx="11" cy="-30" r="12" fill="${g1}"/><circle cx="0" cy="-42" r="15" fill="${g2}"/><circle cx="-6" cy="-47" r="6" fill="${g3}" opacity=".7"/>${(few?[[-14,-26],[12,-27],[4,-41]]:[[-12,-28],[9,-34],[0,-48],[13,-24],[-5,-38],[6,-44]]).map(([x,y])=>F(x,y,few?2.8:2.7)).join('')}<path d="M14-50l1.4 3 3 1.4-3 1.4-1.4 3-1.4-3-3-1.4 3-1.4z" fill="#ffd43b" class="bh-tw"/></g>`}
const DEC={
  tas:{n:'Taş',d:'Her zaman',svg:'<ellipse cx="0" cy="-3" rx="9" ry="5.5" fill="#868e96"/><ellipse cx="-2" cy="-5" rx="5" ry="2.6" fill="#adb5bd"/><ellipse cx="7" cy="-1" rx="4" ry="2.6" fill="#6c757d"/>'},
  cicek:{n:'Çiçek tarhı',d:'Her 5 bitkiye bir',svg:'<ellipse cx="0" cy="-1" rx="12" ry="5" fill="#6b4f3a" opacity=".7"/>'+[[-7,-4,'#f783ac'],[-2,-7,'#ffd43b'],[4,-5,'#b197fc'],[8,-2,'#ff8787'],[0,-2,'#74c0fc']].map(([x,y,c])=>`<path d="M${x} ${y+3}v-4" stroke="#2f9e44" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="2.4" fill="${c}"/>`).join('')},
  bank:{n:'Bank',d:'30 çalışma günü',svg:'<path d="M-11-6h22v3h-22z" fill="#a0673a"/><path d="M-11-11h22v2.5h-22z" fill="#c17f4a"/><path d="M-9-3v4M9-3v4M-9-9v3M9-9v3" stroke="#5c3b1e" stroke-width="1.6"/>'},
  fener:{n:'Fener',d:'50 saat çalışma',svg:'<path d="M0 0v-26" stroke="#343a40" stroke-width="2"/><rect x="-4" y="-34" width="8" height="9" rx="2" fill="#ffd43b" stroke="#343a40" stroke-width="1.3"/><circle cx="0" cy="-29.5" r="9" fill="#ffe066" opacity=".25" class="bh-glow"/>'},
  cesme:{n:'Çeşme',d:'7 günlük seri',svg:'<ellipse cx="0" cy="-2" rx="12" ry="5" fill="#adb5bd"/><ellipse cx="0" cy="-4" rx="10" ry="3.6" fill="#74c0fc"/><rect x="-1.6" y="-14" width="3.2" height="10" fill="#ced4da"/><ellipse cx="0" cy="-14" rx="5" ry="2" fill="#adb5bd"/><path d="M0-15c-3-5-6-4-7 0M0-15c3-5 6-4 7 0" stroke="#a5d8ff" stroke-width="1.3" fill="none" class="bh-water"/>'},
  golet:{n:'Gölet',d:'30 günlük seri',svg:'<ellipse cx="0" cy="-2" rx="16" ry="7" fill="#1c7ed6" opacity=".85"/><ellipse cx="-3" cy="-3" rx="10" ry="4" fill="#4dabf7"/><ellipse cx="6" cy="-3" rx="3" ry="1.4" fill="#69db7c"/><circle cx="6" cy="-3.6" r="1" fill="#f783ac"/>'}};
function decAvail(){const pl=Object.keys(days()).filter(k=>days()[k]>=firstT(k)).length,tot=Object.values(days()).reduce((a,b)=>a+b,0),bs=streakBest();
  return {tas:12,cicek:Math.floor(pl/5),bank:pl>=30?1:0,fener:tot>=3000?1:0,cesme:bs>=7?1:0,golet:bs>=30?1:0}}

/* ---------- envanter ---------- */
function inventory(){const P=new Set(Object.values(B().p)),t=today();
  const pl=Object.keys(days()).filter(k=>days()[k]>=firstT(k)||(k===t&&liveMin()>=firstT(t))).sort().reverse().filter(k=>!P.has('d:'+k)).map(k=>({id:'d:'+k,k}));
  const av=decAvail(),used={};[...P].forEach(id=>{if(id.startsWith('o:')){const ty=id.split(':')[1];used[ty]=(used[ty]||0)+1}});
  const dec=Object.keys(DEC).map(ty=>({ty,left:Math.max(0,av[ty]-(used[ty]||0)),tot:av[ty]}));
  return {pl,dec}}
const liveMin=()=>Math.floor(liveSec()/60);   /* çalışan (ya da duraklatılmış) oturum dahil */
const minOf=k=>k===today()?liveMin():(days()[k]||0);
const size=()=>{const n=Object.keys(days()).filter(k=>days()[k]>=firstT(k)).length;return n>=80?10:n>=40?8:6};
let sel=null;   /* seçili envanter öğesi ya da taşınan dikili öğe: {id, from?} */

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk','data-g':'home'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa';
const page=h('div',{class:'pg hide',id:'p-bahce'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Odak Bahçesi'}),h('span')]),h('div',{class:'in'},[
  h('h1',{class:'lt',text:'Odak Bahçesi'}),h('section',{class:'bh-hero',id:'bh-hero'}),
  h('div',{class:'gl',text:'Tohum seç'}),h('section',{class:'bh-seed',id:'bh-seed'}),
  h('div',{class:'bh-bar2',id:'bh-hint'}),
  h('section',{class:'bh-land',id:'bh-land'}),
  h('div',{class:'gl bh-glr'},[h('span',{id:'bh-invt',text:'Envanter'}),h('span',{class:'bh-seg',id:'bh-seg'})]),h('section',{class:'bh-inv',id:'bh-inv'}),
  h('div',{class:'gl',text:'Bahçe istatistiklerin'}),h('section',{class:'bh-st',id:'bh-st'}),
  h('div',{class:'gl',text:'Nasıl büyür?'}),h('section',{class:'grp bh-leg',id:'bh-leg'})])]);
$('#app .nav').before(page);PG.push('bahce');DEEP.push('bahce');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c0-4.5-3-7-7.5-7 0 4.5 3 7 7.5 7z"/><path d="M12 11c0-4 2.5-6.5 7.5-6.5 0 4-2.5 6.5-7.5 6.5z"/><path d="M6 21h12"/></svg>';
const list=document.querySelector('#p-home .grp.ic:not(#resume)');
if(list&&!list.querySelector('[data-g="bahce"]')){const ic=h('i',{class:'ib',style:'--c:#2b8a3e'});ic.innerHTML=ICON;const ch=h('i',{class:'ch'});ch.innerHTML=svg('chev');
  const row=h('button',{class:'row','data-g':'bahce'},[ic,h('span',{class:'n'},['Odak Bahçesi',h('small',{text:'Bitki yetiştir, bahçeni kur'})]),ch]);
  const after=list.querySelector('.row[data-g="rozet"]');after?after.after(row):list.append(row)}
let tab='pl';

function draw(){if(!S||page.classList.contains('hide'))return;
  const t=today(),N=size(),W=64,H=32,ox=N*W/2+6,oy=60,P=B().p;
  /* bahçe */
  let s='';const cells=[];for(let r=0;r<N;r++)for(let c=0;c<N;c++)cells.push({r,c});
  cells.sort((a,b)=>(a.r+a.c)-(b.r+b.c)||a.c-b.c);
  cells.forEach(({r,c})=>{const cx=ox+(c-r)*W/2,cy=oy+(c+r)*H/2,key=r+','+c,it=P[key],v=hash(key);
    const shade=(r+c)%2?'#a9e34b':'#94d82d',tile=it?'#8ce99a':shade;
    let obj='';if(it&&it.startsWith('d:')){const k=it.slice(2),m=minOf(k);obj=`<g transform="translate(${cx} ${cy+2}) scale(${.92+((hash(k)%7)/40)})">${plant(stOf(k,m),colOf(dayTop(k)),hash(k),k===t,spOf(k))}</g>`}
    else if(it&&it.startsWith('o:')){const d=DEC[it.split(':')[1]];if(d)obj=`<g transform="translate(${cx} ${cy+2})">${d.svg}</g>`}
    else if(v%11===0)obj=`<g transform="translate(${cx+((v%5)-2)*4} ${cy+((v%3)-1)*3})"><path d="M-2 0l-1-4M0 0v-5M2 0l1-4" stroke="#5c940d" stroke-width="1.1" stroke-linecap="round"/></g>`;
    s+=`<g class="bh-c${it?' has':''}${sel&&sel.from===key?' mv':''}" data-k="${key}"><path class="bh-t" d="M${cx} ${cy-H/2}l${W/2} ${H/2}-${W/2} ${H/2}-${W/2}-${H/2}z" fill="${tile}"/>
      <path d="M${cx-W/2} ${cy}l${W/2} ${H/2}v7l-${W/2}-${H/2}z" fill="#8b6b47"/><path d="M${cx+W/2} ${cy}l-${W/2} ${H/2}v7l${W/2}-${H/2}z" fill="#6f5335"/>${obj}</g>`});
  const land=$('#bh-land');land.classList.toggle('pick',!!sel);
  land.innerHTML=`<svg viewBox="0 0 ${Math.round(ox*2)} ${Math.round(oy+N*H+24)}" role="img" aria-label="Odak bahçesi">${s}</svg>`;
  land.querySelectorAll('.bh-c').forEach(g=>g.addEventListener('click',()=>tap(g.dataset.k)));
  /* ipucu */
  const hint=$('#bh-hint');
  if(sel){const lab=sel.id.startsWith('d:')?spName(sel.id.slice(2))+' · '+ST[stOf(sel.id.slice(2))][1]+' · '+dl(sel.id.slice(2)):DEC[sel.id.split(':')[1]].n;
    hint.replaceChildren(h('span',{text:(sel.from?'Taşı: ':'Dik: ')+lab+' · boş bir kareye dokun'}),...(sel.from?[h('button',{type:'button',text:'Envantere al',onclick:()=>{delete P[sel.from];sel=null;save();draw()}})]:[]),h('button',{type:'button',text:'Vazgeç',onclick:()=>{sel=null;draw()}}));hint.classList.add('on')}
  else{hint.replaceChildren(h('span',{text:'Envanterden bir bitki seç, sonra bahçede istediğin kareye dokun. Dikili bir bitkiye dokunarak taşıyabilirsin.'}));hint.classList.remove('on')}
  /* bugünün bitkisi */
  const m=liveMin(),st=stOf(t,m),sp=spOf(t);heroSt=st;
  if(m>=firstT(t)&&!B().d[t]){B().d[t]=B().sel||'mese';save()}   /* filizlenince günün türü kilitlenir */
  const pv=h('div',{class:'bh-pv'});pv.innerHTML=`<svg viewBox="-40 -70 80 80">${plant(st,colOf(dayTop(t)),hash(t),true,sp)}</svg>`;
  const live=h('em',{class:'bh-live'},[h('i'),'Canlı · sayaç çalışıyor']);
  $('#bh-hero').replaceChildren(pv,h('div',{class:'bh-hx'},[h('small',{},['Bugünün bitkisi · '+sp.n+' '+sp.c.n,live]),h('b',{text:ST[st][1]}),
    h('span',{class:'bh-lt'}),h('div',{class:'bh-bar'},h('i')),h('div',{class:'bh-nx'}),
    h('button',{type:'button',class:'bh-go',text:S.run?'Sayaca dön':'Çalışmaya başla',onclick:()=>go('calisma')})]));
  heroTick();
  seedDraw();
  /* envanter */
  const inv=inventory();$('#bh-invt').textContent='Envanter · '+inv.pl.length+' bitki';
  $('#bh-seg').replaceChildren(...[['pl','Bitkiler'],['dec','Süsler']].map(([k,l])=>h('button',{type:'button',class:tab===k?'on':'',text:l,onclick:()=>{tab=k;draw()}})));
  const box=$('#bh-inv');
  if(tab==='pl'){box.replaceChildren(...(inv.pl.length?inv.pl.map(x=>{const m2=minOf(x.k),st2=stOf(x.k,m2),d=h('button',{type:'button',class:'bh-it'+(sel&&sel.id===x.id?' on':''),onclick:()=>{sel=sel&&sel.id===x.id?null:{id:x.id};draw();if(sel)$('#bh-land').scrollIntoView({behavior:'smooth',block:'center'})}});
      d.innerHTML=`<svg viewBox="-30 -58 60 62">${plant(st2,colOf(dayTop(x.k)),hash(x.k),false,spOf(x.k))}</svg>`;d.append(h('b',{text:spName(x.k)}),h('small',{class:'bh-st2',text:ST[st2][1]}),h('small',{text:x.k===today()?'Bugün · büyüyor':dl(x.k)}));return d})
      :[h('div',{class:'empty',text:Object.keys(B().p).length?'Tüm bitkilerin dikili. Yarın yeni bir bitki gelecek.':'10 dakika çalıştığında ilk bitkin burada belirecek.'})]))}
  else box.replaceChildren(...inv.dec.map(x=>{const d=h('button',{type:'button',class:'bh-it dec'+(x.left?'':' lock')+(sel&&sel.id.startsWith('o:'+x.ty+':')?' on':''),onclick:()=>{if(!x.left)return toast(x.tot?'Hepsi dikili':DEC[x.ty].n+': '+DEC[x.ty].d+' ile açılır');let i=1;while(Object.values(P).includes('o:'+x.ty+':'+i))i++;sel={id:'o:'+x.ty+':'+i};draw();$('#bh-land').scrollIntoView({behavior:'smooth',block:'center'})}});
    d.innerHTML=`<svg viewBox="-20 -36 40 40">${DEC[x.ty].svg}</svg>`;d.append(h('b',{text:DEC[x.ty].n}),h('small',{text:x.tot?x.left+' / '+x.tot:'🔒 '+DEC[x.ty].d}));return d}));
  /* istatistik */
  const all=Object.entries(days()).filter(([,v])=>v>0),cnt=[0,0,0,0,0,0];all.forEach(([k,v])=>cnt[stOf(k,v)]++);
  const placed=Object.values(P).filter(x=>x.startsWith('d:')).length;
  $('#bh-st').replaceChildren(...[[all.filter(([k,v])=>v>=firstT(k)).length,'bitki'],[cnt[4]+cnt[5],'ağaç'],[cnt[5],'ulu ağaç'],[streakBest(),'gün en uzun seri'],[placed,'dikili'],[inv.pl.length,'envanterde'],[N+'×'+N,'bahçe'],[Object.values(P).filter(x=>x.startsWith('o:')).length,'süs']].map(([v,l])=>h('div',{},[h('b',{text:String(v)}),h('small',{text:l})])));
  legDraw()}
function tap(key){const P=B().p,it=P[key];
  if(sel){if(sel.from===key){sel=null;return draw()}
    if(it&&!sel.from)return toast('Bu kare dolu; dikili bitkiye dokunup taşıyabilirsin');
    if(sel.from){const mv=P[sel.from];delete P[sel.from];if(it)P[sel.from]=it;P[key]=mv}else P[key]=sel.id;
    sel=null;save();draw();try{navigator.vibrate&&navigator.vibrate(10)}catch(e){}return}
  if(it){sel={id:it,from:key};draw()}}
addEventListener('hashchange',()=>{if(location.hash==='#bahce'){sel=null;setTimeout(draw,30)}});
/* bugünün bitkisi canlı: sayaç çalışırken süre, sonraki aşamaya kalan ve çubuk her saniye güncellenir; aşama değişince bitki büyür */
let heroSt=-1;
function liveSec(){return (days()[today()]||0)*60+(S.run?Math.floor(((S.pa||Date.now())-S.run)/1000):0)}
function heroTick(){const hero=$('#bh-hero');if(!hero||!S)return;const t=today(),th=thOf(t),T=[0,...th],sec=liveSec(),m=sec/60,st=stT(Math.floor(m),th),nx=st<5?[T[st+1],ST[st+1][1]]:null,run=!!(S.run&&!S.pa);
  if(st!==heroSt&&heroSt>=0){heroSt=st;draw();const pv=$('#bh-hero .bh-pv');if(pv)pv.classList.add('grow');toast(spName(t)+' büyüdü: '+ST[st][1]+' 🌱');return}
  hero.classList.toggle('live',run);hero.classList.toggle('paused',!!(S.run&&S.pa));
  const lt=hero.querySelector('.bh-lt'),bar=hero.querySelector('.bh-bar i'),nxe=hero.querySelector('.bh-nx');if(!lt)return;
  const fs=x=>{x=Math.max(0,Math.round(x));const H=Math.floor(x/3600),M=Math.floor(x%3600/60),X=x%60;return (H?H+' sa ':'')+(H||M?M+' dk ':'')+(run||!H?X+' sn':'').trim()};
  lt.textContent=sec?'Bugün '+fs(sec)+' çalıştın':'Henüz çalışmadın';
  if(nx){const left=nx[0]*60-sec;nxe.textContent=st?fs(left)+' sonra '+nx[1].toLocaleLowerCase('tr')+' olacak':'İlk filize '+fs(left)+' kaldı';
    bar.style.width=Math.max(0,Math.min(100,(m-T[st])/(nx[0]-T[st])*100)).toFixed(2)+'%'}
  else{nxe.textContent='Bugün ulu ağaç yetiştirdin! 🌳';bar.style.width='100%'}}
setInterval(()=>{if(location.hash==='#bahce'&&S&&S.run&&!document.hidden&&!sel)heroTick()},1000);
window.bahceStage=m=>ST[stT(m,thOf(today()))][1];
/* ---------- tohum seçimi: x1 / x2 / x3 kategorileri yana kaydırılır ---------- */
let seedTab=null;
function seedDraw(){const box=$('#bh-seed');if(!box||!S)return;const b=B(),t=today(),cur=spOf(t),locked=!!b.d[t]&&liveMin()>=firstT(t);
  if(!seedTab)seedTab=cur.c.id;
  const tabs=h('div',{class:'bh-tabs',role:'tablist'}),track=h('div',{class:'bh-track'});
  const pages=CATS.map(c=>{const pg=h('div',{class:'bh-page'},[h('div',{class:'bh-ch'},[h('b',{text:c.n+' · '+c.t}),h('small',{text:c.d+' · ilk filiz '+fmtT(c.th[0])+', ulu ağaç '+fmtT(c.th[4])})]),
      h('div',{class:'bh-sps'},c.sp.map(x=>{const on=cur.id===x.id,el=h('button',{type:'button',class:'bh-sp'+(on?' on':'')+(viewSp===x.id&&!on?' view':''),'data-sp':x.id,'aria-pressed':String(on),onclick:()=>pick(x)});
        el.innerHTML=`<svg viewBox="-30 -58 60 62">${plant(4,'#f06595',4,false,SPC[x.id])}</svg>`;el.append(h('b',{text:x.n}),h('small',{text:on?(locked?'Bugünün bitkisi':'Seçili'):c.n}));return el}))]);
    track.append(pg);return pg});
  CATS.forEach((c,i)=>tabs.append(h('button',{type:'button',role:'tab',class:'bh-tab'+(seedTab===c.id?' on':''),'data-c':c.id,onclick:()=>track.scrollTo({left:pages[i].offsetLeft-track.offsetLeft,behavior:'smooth'})},[h('b',{text:c.n}),h('small',{text:c.t})])));
  const mark=()=>{const i=Math.max(0,Math.min(CATS.length-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));const ch=seedTab!==CATS[i].id;seedTab=CATS[i].id;tabs.querySelectorAll('.bh-tab').forEach((x,j)=>x.classList.toggle('on',j===i));
    /* sekme değişince aşağıdaki "Nasıl büyür?" o kategorinin türünü gösterir */
    if(ch||!viewSp||SPC[viewSp].c.id!==seedTab){const c=CATS[i];viewSp=(c.sp.find(x=>x.id===cur.id)||c.sp[0]).id;markView();legDraw()}};
  track.addEventListener('scroll',()=>requestAnimationFrame(mark),{passive:true});
  box.replaceChildren(tabs,track,h('div',{class:'bh-sn',text:locked?'Bugünün tohumu filizlendi; yarın başka tür seçebilirsin. Her gün yalnızca seçtiğin türden bir bitki kazanırsın.':'Seçtiğin tür bugünün bitkisi olur. Her gün yalnızca o türden bir bitki kazanırsın; x2 ve x3 daha uzun sürer ama daha nadirdir.'}));
  requestAnimationFrame(()=>{const i=CATS.findIndex(c=>c.id===seedTab);track.scrollLeft=pages[i].offsetLeft-track.offsetLeft;mark()})}
let viewSp=null;
function markView(){document.querySelectorAll('#bh-seed .bh-sp').forEach(e=>e.classList.toggle('view',e.dataset.sp===viewSp&&!e.classList.contains('on')))}
/* "Nasıl büyür?": incelenen türün kategorisine göre süreler; sayılar o kategorideki günler */
function legDraw(){const leg=$('#bh-leg');if(!leg||!S)return;const ls=SPC[viewSp]||spOf(today()),th=ls.c.th,cnt=[0,0,0,0,0,0];
  Object.entries(days()).forEach(([k,v])=>{if(v>0&&((spOf(k)||SPC.mese).c.id===ls.c.id))cnt[stOf(k,v)]++});
  const gr=h('div',{class:'row bh-gr'},[h('span',{class:'n'},['Bahçe genişler',h('small',{text:'40 bitkide 8×8, 80 bitkide 10×10'})])]);
  leg.replaceChildren(h('div',{class:'row bh-lh'},[h('span',{class:'n'},[ls.n+' · '+ls.c.n+' '+ls.c.t,h('small',{text:ls.c.d})])]),...ST.slice(1).map(([,n],i)=>{const d=h('div',{class:'bh-li'});d.innerHTML=`<svg viewBox="-30 -58 60 62">${plant(i+1,'#f06595',4,false,ls)}</svg>`;return h('div',{class:'row'},[d,h('span',{class:'n'},[n,h('small',{text:fmtT(th[i])+' ve üstü çalışılan gün'})]),h('b',{class:'mut',text:String(cnt[i+1])})])}),gr)}
function pick(x){const b=B(),t=today();
  viewSp=x.id;
  if(b.d[t]&&liveMin()>=firstT(t)&&b.d[t]!==x.id){markView();legDraw();$('#bh-leg').scrollIntoView({behavior:'smooth',block:'center'});return}
  b.sel=x.id;b.d[t]=x.id;save();toast('Bugünün tohumu: '+x.n+' ('+SPC[x.id].c.n+')');heroSt=-1;draw()}
})();
