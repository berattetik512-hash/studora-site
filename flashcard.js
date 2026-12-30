/* =====================================================================
   Studora · Flashcard
   Klasör › set › kart. Görsel ve sade temalar (bir sete birden çok tema), kaydırarak çalışma
   (sağ: doğru · sol: yanlış · yukarı: boş), yanlışları gözden geçirme, sonuç istatistikleri,
   bağlantıyla set paylaşma.
   Veri: S.fk = { f:[{i,n,e,c}], s:[{i,f,n,th:[..],k:[{i,q,a,l,ok,ng,bl}],r:[{d,ok,ng,bl,t}],o:{sh,rv},at}] }
         S.fkl = [{d,ok,ng,bl}]  (haftalık özet için, en çok 500)
   Paylaşılan setler: fsets/{id} = {uid,n,k:[{q,a}],th,at} (yalnızca kurallardaki alanlar)
   ===================================================================== */
(()=>{
/* ---------- temalar ---------- */
const TH={
  t1:{n:'Kıyı',f:'t1a',b:'t1b'},t2:{n:'Vadi',f:'t2a',b:'t2b'},t3:{n:'Aurora',f:'t3a',b:'t3b'},
  t4:{n:'Ay Denizi',f:'t4a',b:'t4b'},t5:{n:'Paris',f:'t5a',b:'t5b'},t6:{n:'Kuzey',f:'t6a',b:'t6b'},
  s7:{n:'Alacakaranlık',f:'s7'},s8:{n:'Sis',f:'s8'},s9:{n:'Işık',f:'s9'},s10:{n:'Akşam',f:'s10'},s11:{n:'Kulübe',f:'s11'},
  p1:{n:'Kağıt',p:1},p2:{n:'Gece',p:1},p3:{n:'Adaçayı',p:1}};
/* görselin ortalama parlaklığına göre yazı plakası: açık görselde açık cam, koyuda koyu cam */
const LIGHT={t1a:1,t5b:1};
const kind=id=>TH[id].p?'sade':TH[id].b?'cift':'tek';
const KLAB={cift:'Çift yüz',tek:'Tek yüz',sade:'Sade'};
const img=(id,side)=>{const t=TH[id];if(!t||t.p)return '';return t[side==='b'&&t.b?'b':'f']};
const FCOL=['#5a3cf4','#3d63d6','#14897d','#2f8a57','#c2577f','#c47a2c','#7b6be8','#56627a'];
const FEMO=['📚','🧪','📐','🌍','🏛️','🧠','✍️','💡','⭐','🎯','🔬','🗂️'];

/* ---------- veri ---------- */
const uid=p=>p+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const D=()=>{S.fk=S.fk||{f:[],s:[]};S.fk.f=S.fk.f||[];S.fk.s=S.fk.s||[];return S.fk};
const sets=fid=>D().s.filter(s=>fid==null||s.f===fid);
const folder=id=>D().f.find(f=>f.i===id);
const setOf=id=>D().s.find(s=>s.i===id);
const mastery=s=>{const k=s.k||[];if(!k.length)return 0;return Math.round(k.filter(c=>c.l==='d').length/k.length*100)};
const lastR=s=>(s.r||[])[0];
const wrongN=s=>(s.k||[]).filter(c=>c.l==='y'||c.l==='b').length;
window.flashWrong=()=>{if(!S||!S.fk)return 0;return D().s.reduce((a,s)=>a+wrongN(s),0)};
const esc=t=>String(t==null?'':t);
const fsz=t=>{const n=esc(t).length;return n<30?24:n<70?19.5:n<140?16.5:n<260?14.5:13};

/* ---------- kart yüzü ---------- */
function face(thId,side,text,label,setName){
  const t=TH[thId]||TH.p1,fn=img(thId,side),light=fn&&LIGHT[fn];
  const el=h('div',{class:'fx-face fx-'+(side==='b'?'back':'front')+(t.p?' fx-'+thId:' fx-img')});
  if(fn)el.style.backgroundImage='url(fc/'+fn+'.jpg)';
  const plate=h('div',{class:'fx-plate'+(t.p?' bare':light?' lt':' dk')},[h('span',{class:'fx-lab',text:label}),h('div',{class:'fx-txt',style:'font-size:'+fsz(text)+'px',text:esc(text)||'—'})]);
  el.append(plate);if(setName)el.append(h('span',{class:'fx-sn',text:setName}));
  return el}
/* kartın teması: tek tema · karışık (her karta setin temalarından biri, kart hep aynı temada kalır) · her karta ayrı */
const thList=s=>{const L=(s.th||[]).filter(t=>TH[t]);return L.length?L:['p1']};
const TMODE={tek:['Tek tema','Bütün kartlar aynı temada'],mix:['Karışık','Seçtiğin temalar kartlara dağılır'],kart:['Her karta ayrı','Her kartın temasını kendin seç']};
const tmOf=s=>TMODE[s.tm]?s.tm:(thList(s).length>1?'mix':'tek');
function thOf(s,c,idx){const L=thList(s),m=tmOf(s);
  if(m==='kart')return c&&c.t&&TH[c.t]?c.t:L[0];
  if(L.length===1)return L[0];
  if(m==='mix'&&c&&c.i&&s.tm){let x=7;for(const ch of String(c.i))x=(x*31+ch.charCodeAt(0))>>>0;return L[x%L.length]}
  return L[(idx||0)%L.length]}
/* çevrilebilen kart */
function card(s,c,idx,rev){const th=thOf(s,c,idx);
  const q=rev?c.a:c.q,a=rev?c.q:c.a;
  const inner=h('div',{class:'fx-inner'},[face(th,'f',q,rev?'CEVAP':'SORU',s.n),face(th,'b',a,rev?'SORU':'CEVAP',s.n)]);
  const el=h('div',{class:'fx-card'},inner);el.flip=()=>el.classList.toggle('fl');return el}

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk',type:'button'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i><span>Ana Sayfa</span>';
const addB=h('button',{class:'tb',type:'button',text:'Yeni set',onclick:()=>newSet(V.f)});
const page=h('div',{class:'pg hide',id:'p-flashcard'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Kartlık'}),addB]),h('div',{class:'in',id:'fx-in'})]);
$('#app .nav').before(page);PG.push('flashcard');DEEP.push('flashcard');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});
const V={f:null,s:null};
let fcWas=location.hash==='#flashcard';addEventListener('hashchange',()=>{const on=location.hash==='#flashcard';if(!on&&fcWas){V.f=V.s=null;page.scrollTop=0}fcWas=on});   /* yalnızca Flashcard'tan çıkarken sıfırla (her sayfa geçişinde zorunlu yerleşim hesabı olmasın) */   /* görünüm: f = açık klasör, s = açık set */
function navigateFolder(dir){draw();studoraMotion.reveal($('#fx-in'),dir)}
back.onclick=()=>{if(V.s){V.s=null;navigateFolder(-1)}else if(V.f){V.f=null;navigateFolder(-1)}else go('home')};

/* ana ekran satırı */
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="15" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0121 5.5V16"/></svg>';
(()=>{const list=document.getElementById('home-list')||document.querySelector('#p-home .grp.ic:not(#resume)');if(!list||list.querySelector('[data-g="flashcard"]'))return;
  const ic=h('i',{class:'ib',style:'--c:#7048e8'});ic.innerHTML=ICON;const ch=h('i',{class:'ch'});ch.innerHTML=svg('chev');
  const row=h('button',{class:'row','data-g':'flashcard'},[ic,h('span',{class:'n'},['Kartlık',h('small',{text:'Klasörler ve kart setleri'})]),ch]);
  const after=list.querySelector('.row[data-g="tekrar"]');after?after.after(row):list.append(row)})();

function draw(){if(!S)return;const box=$('#fx-in');if(!box)return;
  back.querySelector('span').textContent=V.s?(V.f?(folder(V.f)||{}).n||'Klasör':'Kartlık'):V.f?'Kartlık':'Ana Sayfa';
  page.querySelector('.nt').textContent=V.s?(setOf(V.s)||{}).n||'Set':V.f?(folder(V.f)||{}).n||'Klasör':'Kartlık';
  addB.style.visibility=V.s?'hidden':'visible';
  if(V.s&&setOf(V.s)){box.replaceChildren(...setView(setOf(V.s)));const vk='|'+V.s;if(vk!==lastVk){lastVk=vk;page.scrollTop=0}return}
  V.s=null;if(V.f&&!folder(V.f))V.f=null;
  box.replaceChildren(...(V.f?folderView(folder(V.f)):homeView()));
  const vk=(V.f||'')+'|'+(V.s||'');if(vk!==lastVk){lastVk=vk;page.scrollTop=0}}
let lastVk='';

function homeView(){const all=sets(),cards=all.reduce((a,s)=>a+(s.k||[]).length,0),today_=(S.fkl||[]).filter(x=>x.d===today()).reduce((a,x)=>a+x.ok+x.ng+x.bl,0);
  const m=all.length?Math.round(all.reduce((a,s)=>a+mastery(s)*(s.k||[]).length,0)/Math.max(1,cards)):0;
  const hero=h('section',{class:'fx-hero'},[h('div',{class:'fx-hstack'},['t4','t3','t1'].map((t,i)=>h('i',{style:'background-image:url(fc/'+TH[t].f+'_k.jpg);--r:'+((i-1)*9)+'deg'}))),
    h('div',{},[h('small',{text:'Kartlık'}),h('b',{text:cards?cards+' kart · %'+m+' öğrenildi':'İlk setini oluştur'}),
      h('span',{text:cards?(today_?'Bugün '+today_+' kart çalıştın':'Bugün henüz çalışmadın'):'Klasör aç, set oluştur, kartlarını yaz; kaydırarak çalış.'}),
      h('div',{class:'fx-hb'},[h('button',{type:'button',class:'fx-pri',text:'＋ Yeni set',onclick:()=>newSet(null)}),h('button',{type:'button',class:'fx-sec',text:'＋ Klasör',onclick:()=>folderSheet()})])])]);
  const fl=D().f;
  const addFolder=h('button',{type:'button',class:'fk-all fk-add-folder',onclick:()=>folderSheet()},[shelfIcon('add'),'Yeni klasör']);
  const tiles=h('div',{class:'fx-folders'},fl.map(folderTile));
  const loose=all.filter(s=>!s.f||!folder(s.f));
  const recent=all.slice().sort((a,b)=>((lastR(b)||{}).ts||b.at||0)-((lastR(a)||{}).ts||a.at||0)).slice(0,8);
  const shelf=h('div',{class:'fk-shelf'},[
    shelfTitle('Klasörler',fl.length,addFolder),tiles,
    ...(recent.length?recentRows(recent):[]),
    ...(loose.length?[shelfTitle('Klasörsüz setler',loose.length),h('div',{class:'fx-sets'},loose.map(s=>setTile(s)))]:[])
  ]);
  return [h('h1',{class:'lt',text:'Kartlık'}),hero,shelf]
}

function shelfTitle(title,count,extra){
  const label=h('h2',{text:title});
  if(count!=null)label.append(h('span',{text:String(count)}));
  return h('div',{class:'fk-title'},extra?[label,extra]:[label]);
}

function shelfIcon(type){
  const paths={
    go:'<path d="m9 5 7 7-7 7"/>',
    play:'<path d="M6 5.2c0-1.2 1.2-1.9 2.2-1.3l11 6.8a1.53 1.53 0 0 1 0 2.6l-11 6.8c-1 .6-2.2-.1-2.2-1.3z" fill="currentColor" stroke="none"/>',
    add:'<path d="M5 12h14M12 5v14"/>'
  };
  const i=h('i',{class:'fk-icon','aria-hidden':'true'});
  i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+paths[type]+'</svg>';
  return i;
}

function shelfProgress(value){
  return h('span',{class:'fk-progress',role:'progressbar','aria-label':'Öğrenilen kartlar','aria-valuenow':value},[
    h('span',{class:'fk-track'},h('i',{style:'width:'+value+'%'})),h('span',{text:'%'+value})
  ]);
}

function folderTile(f){
  const list=sets(f.i);
  let count=0,known=0;
  for(const set of list)for(const card of set.k||[]){count++;if(card.l==='d')known++}
  const pct=count?Math.round(100*known/count):0;
  const id=list.length?thList(list[0])[0]:null;
  const scene=h('span',{class:'fk-scene','aria-hidden':'true'});
  const theme=id&&TH[id];
  if(theme&&!theme.p){
    const positions={t1:68,t2:72,t3:49,t4:20,t5:99,t6:32,s7:54,s8:58,s9:48,s10:46,s11:69};
    const art=h('img',{alt:'',loading:'lazy',decoding:'async',src:'fc/'+theme.f+'.jpg'});
    art.style.objectPosition='center '+(positions[id]||50)+'%';
    art.onerror=()=>{if(!art.dataset.retry){art.dataset.retry='1';art.src='fc/'+theme.f+'_k.jpg'}else art.remove()};
    scene.append(art);
  }else{
    scene.classList.add('fk-plain');
    if(id)scene.classList.add('fk-pattern-'+id);
  }

  const tab=h('i',{class:'fk-tab','aria-hidden':'true'});
  tab.innerHTML='<svg viewBox="0 0 280 36" preserveAspectRatio="none"><path fill="currentColor" d="M0 17C0 7 7 0 18 0H88C97 0 100 1 107 7L117 15C122 19 127 21 134 21H262C273 21 280 28 280 36H0Z"/></svg>';
  const ring=h('span',{class:'fk-progress fk-ring',role:'progressbar','aria-label':'Öğrenilen kartlar','aria-valuenow':pct});
  ring.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><circle cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="'+pct+' 100" transform="rotate(-90 24 24)" /></svg>';
  ring.append(h('span',{text:'%'+pct}));
  const info=h('span',{class:'fk-caption'},[
    h('b',{text:f.n}),h('small',{text:list.length+' set · '+count+' kart'})
  ]);
  const tile=h('button',{type:'button',class:'fx-fold fk-folder',title:f.n,onclick:()=>{V.f=f.i;navigateFolder(1)}},[
    scene,h('span',{class:'fk-pocket'},[tab,info,ring])
  ]);
  tile.style.setProperty('--tint',f.c||FCOL[0]);return tile;
}
const fic=()=>{const e=h('em',{class:'fx-fic'});e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.2A2.2 2.2 0 015.2 5h4.1c.6 0 1.1.2 1.5.6L12.4 7h6.4A2.2 2.2 0 0121 9.2v8.6a2.2 2.2 0 01-2.2 2.2H5.2A2.2 2.2 0 013 17.8z" fill="currentColor"/><path d="M3 10h18" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></svg>';return e};
function folderView(f){const ss=sets(f.i);
  return [h('div',{class:'fx-fh',style:'--c:'+f.c},[fic(),h('div',{},[h('h1',{class:'lt',text:f.n}),h('small',{text:ss.length+' set · '+ss.reduce((a,s)=>a+(s.k||[]).length,0)+' kart'})]),
      h('button',{type:'button',class:'tb',text:'Düzenle',onclick:()=>folderSheet(f)})]),
    ss.length?h('div',{class:'fx-sets'},ss.map(s=>setTile(s))):h('div',{class:'empty',text:'Bu klasörde henüz set yok. Sağ üstteki “Yeni set” ile başla.'})]}

/* Son üç sete doğrudan erişim. Tam liste, mevcut sekiz setlik geçmişi gösterir. */
function recentRows(recent){
  const showAll=()=>openSheet(close=>[
    h('div',{class:'sh'},[h('b',{text:'Son çalıştıkların'}),h('button',{type:'button',class:'tb b',text:'Kapat',onclick:close})]),
    h('div',{class:'fx-sets'},recent.map(s=>setTile(s,()=>{close();openSet(s)})))
  ]);
  const all=h('button',{class:'fk-all',type:'button',onclick:showAll},['Tümünü gör',shelfIcon('go')]);
  const rows=recent.slice(0,3).map(s=>{
    const last=lastR(s),f=folder(s.f);
    const time=last?.ts&&typeof when==='function'?when(last.ts,true):'';
    const sub=[(s.k||[]).length+' kart',time||f?.n].filter(Boolean).join(' · ');
    return h('button',{type:'button',class:'fk-recent','data-set':s.i,onclick:()=>openSet(s)},[
      thumb(thList(s)[0],'fk-cover'),
      h('span',{class:'fk-copy'},[h('b',{text:s.n}),h('small',{text:sub})]),
      shelfIcon('go')
    ]);
  });
  return [shelfTitle('Son çalıştıkların',null,all),h('div',{class:'fk-recents'},rows)];
}
function setTile(s,onOpen){
  const n=(s.k||[]).length,m=mastery(s),lr=lastR(s);
  const more=h('button',{type:'button',class:'fx-dots','aria-label':s.n+' için seçenekler',title:'Seçenekler',onclick:()=>setMenu(s)});
  more.innerHTML=DOTS;
  const stats=n+' kart'+(lr?' · Son tur %'+Math.round(lr.ok/Math.max(1,lr.ok+lr.ng+lr.bl)*100):'');
  const open=h('button',{type:'button',class:'fk-open','data-set':s.i,onclick:typeof onOpen==='function'?onOpen:()=>openSet(s)},[
    thumb(thList(s)[0],'fk-cover'),
    h('span',{class:'fk-copy'},[h('b',{text:s.n}),h('small',{text:stats})]),
    shelfProgress(m),
    h('span',{class:'fk-study'},[shelfIcon(n?'play':'add'),h('span',{text:n?'Çalış':'Kart ekle'})])
  ]);
  return h('div',{class:'fx-set'},[open,more])
}
const DOTS='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>';
function delSet(s,after){ask('“'+s.n+'” seti ve '+(s.k||[]).length+' kartı silinsin mi?','Sil',()=>{D().s=D().s.filter(x=>x.i!==s.i);if(V.s===s.i)V.s=null;save();after&&after();draw();toast('Set silindi')})}
function setMenu(s){openSheet(close=>[h('div',{class:'ag'},[h('div',{class:'at',text:'“'+s.n+'” · '+(s.k||[]).length+' kart'}),
    h('button',{class:'ab',text:'Yeniden adlandır',onclick:()=>{close();setTimeout(()=>renameSheet(s),300)}}),
    h('button',{class:'ab',text:'Paylaş',onclick:()=>{close();setTimeout(()=>share(s),300)}}),
    h('button',{class:'ab red',text:'Sil',onclick:()=>{close();setTimeout(()=>delSet(s),300)}})]),
  h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))],'act')}
function renameSheet(s){openSheet(close=>{const n=h('input',{class:'fin',maxlength:60,value:s.n,'aria-label':'Set adı'});
  const ok=()=>{const v=n.value.trim();if(!v)return toast('Sete bir ad ver');s.n=v;save();close();draw()};
  n.addEventListener('keydown',e=>{if(e.key==='Enter')ok()});setTimeout(()=>{n.focus();n.select()},300);
  return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Yeniden adlandır'}),h('button',{class:'tb b',text:'Kaydet',onclick:ok})]),n]})}

function setView(s){const k=s.k||[],w=wrongN(s),R=s.r||[];
  /* kart yoksa da çevrilebilen bir örnek gösterilir: ön yüz soru, arka yüz cevap yeri */
  const big=card(s,k.length?k[0]:{q:'Kart ekleyince sorusu burada görünecek',a:'Arka yüzde de cevabı'},0,false);
  big.classList.add('fx-prev');big.onclick=()=>big.flip&&big.flip();
  const chart=R.length?h('div',{class:'fx-chart'},R.slice(0,10).reverse().map(r=>{const p=Math.round(r.ok/Math.max(1,r.ok+r.ng+r.bl)*100);return h('i',{style:'--h:'+Math.max(6,p)+'%',title:r.d+' · %'+p})})):null;
  const st=h('div',{class:'fx-stats'},[[k.length,'kart'],['%'+mastery(s),'öğrenildi'],[w,'yanlış/boş'],[R.length,'çalışma']].map(([v,l])=>h('div',{},[h('b',{text:String(v)}),h('small',{text:l})])));
  const thl=h('button',{type:'button',class:'fx-thl',onclick:()=>themeSheet(s)},[h('span',{class:'fx-ths'},thList(s).slice(0,5).map(t=>{const i=h('i',{class:TH[t].p?'fx-'+t:''});if(!TH[t].p)i.style.backgroundImage='url(fc/'+TH[t].f+'_k.jpg)';return i})),h('span',{text:TMODE[tmOf(s)][0]+(tmOf(s)==='mix'?' · '+thList(s).length+' tema':'')+' · değiştir'})]);
  const list=h('div',{class:'grp fx-list'},k.length?k.map((c,i)=>h('button',{type:'button',class:'row fx-cr',onclick:()=>cardSheet(s,c)},[h('i',{class:'fx-dot '+(c.l||'n')}),...(tmOf(s)==='kart'?[thumb(thOf(s,c,i),'fx-crt')]:[]),h('span',{class:'n'},[esc(c.q),h('small',{text:esc(c.a)})])])):[h('div',{class:'empty',text:'Henüz kart yok.'})]);
  return [h('div',{class:'fx-sv'},[big,h('small',{class:'fx-tip',text:'Önizlemeyi çevirmek için dokun'})]),
    h('div',{class:'fx-act'},[h('button',{type:'button',class:'btn',text:k.length?'Çalışma modları':'İlk kartını ekle',onclick:()=>openSet(s)}),
      ...(w?[h('button',{type:'button',class:'fx-sec',text:'Yanlışları çalış ('+w+')',onclick:()=>study(s,'wrong')})]:[])]),
    st,...(chart?[h('div',{class:'gl',text:'Son çalışmalar'}),chart]:[]),
    h('div',{class:'gl',text:'Temalar'}),thl,
    ...(()=>{   /* Kartlar: açılır/kapanır, tercih hatırlanır */
      const KO='fx.kOpen',isOpen=()=>{try{return localStorage.getItem(KO)!=='0'}catch(e){return true}};
      const chev=h('i',{class:'fx-kch','aria-hidden':'true'});chev.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
      const tg=h('button',{type:'button',class:'fx-ktg'},[h('span',{text:'Kartlar'}),h('small',{class:'fx-kn',text:String((s.k||[]).length)}),chev]);
      const paint=()=>{const o=isOpen();list.hidden=!o;tg.setAttribute('aria-expanded',String(o));tg.classList.toggle('open',o)};
      tg.onclick=()=>{try{localStorage.setItem(KO,isOpen()?'0':'1')}catch(e){}paint()};paint();
      return[h('div',{class:'gl fx-glr'},[tg,h('button',{type:'button',class:'tb b',text:'＋ Kart',onclick:()=>{try{localStorage.setItem(KO,'1')}catch(e){}paint();cardSheet(s,null)}})]),list]})(),
    h('div',{class:'fx-more'},[h('button',{type:'button',class:'fx-sec',text:'↗ Paylaş',onclick:()=>share(s)}),h('button',{type:'button',class:'fx-sec',text:'Set ayarları',onclick:()=>setSheet(s)})])]}

/* ---------- sayfalar (sheet) ---------- */
function folderSheet(f){if(!f)return newFolder();
  openSheet(close=>{const n=h('input',{class:'fin',maxlength:40,placeholder:'Klasör adı (ör. TYT Biyoloji)',value:f.n});
    const cl=h('div',{class:'fx-col'},FCOL.map(c=>h('button',{type:'button',class:f.c===c?'on':'',style:'--c:'+c,'aria-label':'Renk',onclick:ev=>{f.c=c;cl.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===ev.currentTarget))}})));
    const ok=()=>{const v=n.value.trim();if(!v)return toast('Klasöre bir ad ver');f.n=v;save();close();draw()};
    setTimeout(()=>n.focus(),300);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Klasörü düzenle'}),h('button',{class:'tb b',text:'Kaydet',onclick:ok})]),
      n,h('div',{class:'gl',text:'Renk'}),cl,
      h('button',{type:'button',class:'btn fx-del',text:'Klasörü sil',onclick:()=>ask('“'+f.n+'” klasörü silinsin mi? İçindeki setler silinmez, “Klasörsüz setler”e taşınır.','Sil',()=>{D().f=D().f.filter(x=>x.i!==f.i);D().s.forEach(s=>{if(s.f===f.i)s.f=null});V.f=null;save();close();draw()})})]})}

/* Yeni set ve klasör. Mevcut pencere geçmişini ve geri hareketini kullanır. */
function createIcon(key){
  const paths={
    set:'M7 5V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v12M5 6h10a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Zm5 5v6m-3-3h6',
    folder:'M2 8V6a2 2 0 0 1 2-2h5l3 3h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8Zm0 2h20',
    plus:'M5 12h14M12 5v14',close:'M6 6l12 12M6 18 18 6',down:'m6 9 6 6 6-6',
    check:'m4 12 5 5L20 6',flip:'M4 11a8 8 0 0 1 14-4l2 2m0-5v5h-5m5 4a8 8 0 0 1-14 4l-2-2m0 5v-5h5'
  };
  const i=h('i',{class:'fcx-icon','aria-hidden':'true'});
  i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[key]+'"/></svg>';
  return i;
}
function createSheet(type,build){
  const isSet=type==='set',label=isSet?'Set':'Klasör',title=isSet?'Yeni set':'Yeni klasör';
  const opener=document.activeElement;
  openSheet(close=>{
    const name=h('input',{type:'text',autocomplete:'off',maxlength:isSet?60:40,placeholder:isSet?'Örn. Hücre organelleri':'Örn. Biyoloji'});
    const count=h('small',{'aria-hidden':'true'}),warning=h('div',{class:'fcx-error',role:'alert'});
    const field=h('label',{class:'fcx-field'},[h('span',{text:label+' adı'}),h('span',{class:'fcx-input'},[name,count])]);
    const head=h('div',{class:'sh fcx-head'},[createIcon(type),h('h2',{text:title}),h('button',{type:'button',class:'fcx-close','aria-label':'Kapat',onclick:()=>close()},createIcon('close'))]);
    const submit=h('button',{type:'submit',class:'fcx-submit'},[createIcon('plus'),label+' oluştur']);
    const actions=h('div',{class:'fcx-actions'},[h('button',{type:'button',class:'fcx-cancel',text:'Vazgeç',onclick:()=>close()}),submit]);
    const clear=()=>{warning.textContent='';name.removeAttribute('aria-invalid')};
    const config=build(field,clear);
    const update=()=>{count.textContent=name.value.length+'/'+name.maxLength;config.rename(name.value.trim());clear()};
    name.addEventListener('input',update);update();
    const form=h('form',{class:'fcx-form'},[config.body,h('div',{class:'fcx-foot'},[warning,actions])]);
    form.onsubmit=e=>{
      e.preventDefault();
      if(submit.disabled||!head.parentElement.classList.contains('in'))return;
      const value=name.value.trim();
      if(!value){name.setAttribute('aria-invalid','true');warning.textContent=isSet?'Set adını yaz.':'Klasör adını yaz.';name.focus();return}
      const error=config.validate?.();
      if(error){warning.textContent=error;return}
      submit.disabled=true;close();config.commit(value);
    };
    queueMicrotask(()=>{
      const panel=head.parentElement;
      panel.setAttribute('aria-label',title);
      const parent=panel.previousElementSibling?.previousElementSibling;
      if(parent?.classList.contains('fcx'))parent.inert=true;
      const observer=new MutationObserver(()=>{
        if(panel.classList.contains('in')){
          if(matchMedia('(pointer:fine)').matches)name.focus({preventScroll:true});
          else head.querySelector('button').focus({preventScroll:true});
        }else{
          observer.disconnect();panel.inert=true;
          if(parent?.classList.contains('fcx'))parent.inert=false;
          if(opener?.isConnected)opener.focus({preventScroll:true});
        }
      });
      observer.observe(panel,{attributes:true,attributeFilter:['class']});
      panel.onkeydown=e=>{
        if(e.key!=='Tab')return;
        const items=panel.querySelectorAll('button:enabled,input,select'),first=items[0],last=items[items.length-1];
        if(e.shiftKey&&e.target===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&e.target===last){e.preventDefault();first.focus()}
      };
    });
    return [head,form];
  },'fcx fcx-'+type);
}

function newFolder(onCreated){
  createSheet('folder',field=>{
    const names=['Mor','Mavi','Turkuaz','Yeşil','Pembe','Turuncu','Lavanta','Gri'];
    const caption=h('b'),stage=h('div',{class:'fcx-stage','aria-hidden':'true'},[
      h('div',{class:'fcx-file'},[h('i'),h('i'),h('i'),h('i')]),caption
    ]);
    let color=FCOL[0];
    const current=h('small');
    const swatches=h('div',{class:'fcx-swatches',role:'group','aria-label':'Klasör rengi'});
    const pick=index=>{
      color=FCOL[index];current.textContent=names[index];stage.style.setProperty('--tint',color);
      Array.from(swatches.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
    };
    FCOL.forEach((c,i)=>swatches.append(h('button',{type:'button',style:'--tint:'+c,title:names[i],'aria-label':names[i],onclick:()=>pick(i)},createIcon('check'))));
    pick(0);
    const palette=h('div',{class:'fcx-field'},[h('div',{class:'fcx-label'},['Klasör rengi',current]),swatches]);
    return {body:h('div',{class:'fcx-body'},[stage,field,palette]),
      rename:n=>caption.textContent=n||'Yeni klasör',
      commit:n=>{
        const f={i:uid('f'),n,e:FEMO[D().f.length%FEMO.length],c:color};
        D().f.push(f);save();draw();onCreated?.(f);
      }};
  });
}

function newSet(fid){
  createSheet('set',(field,clear)=>{
    const select=h('select',{'aria-label':'Klasör'});
    const refresh=id=>{
      select.replaceChildren(h('option',{value:'',text:'Klasörsüz'}),...D().f.map(f=>h('option',{value:f.i,text:f.n})));
      select.value=folder(id)?id:'';
    };
    refresh(fid);
    const add=h('button',{type:'button',class:'fcx-add',onclick:()=>newFolder(f=>refresh(f.i))},[createIcon('plus'),'Yeni klasör']);
    const destination=h('div',{class:'fcx-field'},[h('div',{class:'fcx-label'},['Klasör',add]),h('div',{class:'fcx-select'},[createIcon('folder'),select,createIcon('down')])]);
    let mode='tek',active='t4',reverse=false;
    const selected=new Set([active]);
    const artwork=h('span'),caption=h('b'),themeName=h('small'),side=h('span');
    const flip=h('button',{type:'button',class:'fcx-flip',onclick:()=>{reverse=!reverse;paintCover()}},[createIcon('flip'),side]);
    const cover=h('div',{class:'fcx-cover'},[artwork,h('div',{class:'fcx-caption'},[themeName,caption]),flip]);
    function paintCover(){
      const t=TH[active],file=img(active,reverse?'b':'f');
      artwork.className='fcx-art'+(t.p?' fx-'+active:'');
      artwork.style.backgroundImage=file?'url(fc/'+file+'.jpg),url(fc/'+file+'_k.jpg)':'';
      themeName.textContent=t.n;flip.hidden=!t.b;
      side.textContent=reverse?'Arka yüz':'Ön yüz';
      flip.title=reverse?'Ön yüzü göster':'Arka yüzü göster';flip.setAttribute('aria-label',flip.title);
    }
    const hint=h('small',{'aria-live':'polite'}),modes=h('div',{class:'fcx-modes',role:'group','aria-label':'Tema kullanımı'});
    const grid=h('div',{class:'fcx-grid',role:'group','aria-label':'Kart temaları'});
    function paint(){
      clear();reverse=false;paintCover();
      for(const b of modes.children)b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
      for(const b of grid.children)b.setAttribute('aria-pressed',String(selected.has(b.dataset.id)));
      hint.textContent=mode==='mix'?selected.size+' seçili · En az 2 tema seç':mode==='kart'?'Kart eklerken değiştirebilirsin':KLAB[kind(active)];
    }
    Object.entries(TMODE).forEach(([k,[label,desc]])=>modes.append(h('button',{type:'button','data-mode':k,text:label,title:desc,onclick:()=>{
      mode=k;if(k!=='mix'){selected.clear();selected.add(active)}paint();
    }})));
    Object.entries(TH).forEach(([id,t])=>{
      const button=h('button',{type:'button','data-id':id,title:t.n+' · '+KLAB[kind(id)],'aria-label':t.n,onclick:()=>{
        if(mode==='mix'&&selected.has(id)){
          if(selected.size===1)return;
          selected.delete(id);if(active===id)active=[...selected].pop();
        }else{
          if(mode!=='mix')selected.clear();
          selected.add(id);active=id;
        }
        paint();
      }},[thumb(id,'fcx-tile'),createIcon('check')]);
      grid.append(button);
    });
    paint();
    const themes=h('div',{class:'fcx-field fcx-themes'},[h('div',{class:'fcx-label'},['Kart teması',hint]),modes,grid]);
    return {body:h('div',{class:'fcx-body'},[cover,h('div',{class:'fcx-controls'},[field,destination,themes])]),
      rename:n=>caption.textContent=n,
      validate:()=>mode==='mix'&&selected.size<2?'Karışık mod için en az iki tema seç.':'',
      commit:n=>{
        const s={i:uid('s'),f:folder(select.value)?.i||null,n,th:[...selected],tm:mode,k:[],r:[],o:{sh:1,rv:0},at:Date.now()};
        D().s.unshift(s);save();V.s=s.i;V.f=s.f;draw();
        setTimeout(()=>{if(V.s===s.i&&!page.classList.contains('hide'))cardSheet(s,null)},420);
      }};
  });
}
const thumb=(id,cls)=>{const t=TH[id]||TH.p1,i=h('i',{class:(cls||'')+(t.p?' fx-'+id:'')});if(!t.p)i.style.backgroundImage='url(fc/'+t.f+'_k.jpg)';return i};
const pickOk=st=>{if(st.tm==='mix'&&st.sel.size<2){toast('Karışık için en az iki tema seç');return false}return true};
/* tema seçici: kip (tek · karışık · her karta ayrı) + tema ızgarası */
function themePicker(st){const modes=h('div',{class:'fx-tm',role:'radiogroup','aria-label':'Tema kullanımı'}),hint=h('div',{class:'fx-tmh'}),grid=h('div',{class:'fx-tg'});
  const paint=()=>{
    modes.replaceChildren(...Object.entries(TMODE).map(([k,[l,d]])=>h('button',{type:'button',role:'radio','aria-checked':String(st.tm===k),class:st.tm===k?'on':'',onclick:()=>{st.tm=k;if(k!=='mix'&&st.sel.size>1)st.sel=new Set([[...st.sel][0]]);paint()}},[h('i',{class:'fx-tmi '+k}),h('b',{text:l}),h('small',{text:d})])));
    hint.textContent=st.tm==='mix'?st.sel.size+' tema seçili · istediğin kadar seç':st.tm==='kart'?'Yeni kartların varsayılan teması; her kartı yazarken değiştirebilirsin':'Bir tema seç';
    grid.replaceChildren(...Object.keys(TH).map(id=>{const t=TH[id],k=kind(id);
      const th=h('i',{class:'fx-tp'+(t.p?' fx-'+id:'')});if(!t.p)th.style.backgroundImage='url(fc/'+t.f+'_k.jpg)';
      if(k==='cift'){const b=h('i',{class:'fx-tb'});b.style.backgroundImage='url(fc/'+t.b+'_k.jpg)';th.append(b)}
      return h('button',{type:'button',class:'fx-to'+(st.sel.has(id)?' on':''),'aria-pressed':String(st.sel.has(id)),onclick:()=>{
          if(st.tm==='mix'){st.sel.has(id)?(st.sel.size>1?st.sel.delete(id):toast('En az bir tema seçili kalmalı')):st.sel.add(id)}else st.sel=new Set([id]);paint()}},
        [th,h('span',{class:'fx-badge '+k,title:k==='cift'?'Ön ve arka yüzü farklı görsel':k==='tek'?'İki yüzde aynı görsel':'Görselsiz, sade'},[h('i'),KLAB[k]]),h('b',{text:t.n}),h('span',{class:'fx-ck',text:'✓'})])}))};
  paint();return h('div',{class:'fx-tpk'},[modes,hint,grid])}
function folderPick(s){const w=h('div',{class:'fx-fp'});const paint=()=>w.replaceChildren(...[{i:null,n:'Klasörsüz',c:'#868e96'},...D().f].map(f=>h('button',{type:'button',class:(s.f||null)===f.i?'on':'',style:'--c:'+f.c,onclick:()=>{s.f=f.i;paint()}},[h('i',{class:'fx-fpd'}),f.n])));paint();return w}

function setSheet(s){openSheet(close=>{const n=h('input',{class:'fin',maxlength:60,value:s.n});const fsel=folderPick(s);
  const o=s.o=s.o||{sh:1,rv:0};
  const sw=(k,l,sub)=>{const cb=h('input',{type:'checkbox'});cb.checked=!!o[k];cb.onchange=()=>{if(k==='rv')invalidateRound(s);o[k]=cb.checked?1:0};return h('label',{class:'row fr'},[h('span',{},[l,h('small',{class:'mut',style:'display:block;font-size:13px',text:sub})]),h('span',{class:'sw'},[cb,h('i')])])};
  const ok=()=>{const v=n.value.trim();if(v)s.n=v;save();close();draw()};
  return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Set ayarları'}),h('button',{class:'tb b',text:'Kaydet',onclick:ok})]),
    h('div',{class:'gl',text:'Ad'}),n,h('div',{class:'gl',text:'Klasör'}),fsel,
    h('div',{class:'gl',text:'Çalışma'}),h('div',{class:'grp'},[sw('sh','Kartları karıştır','Her çalışmada farklı sırayla gelir'),sw('rv','Ters çalış','Önce cevabı görürsün, soruyu hatırlamaya çalışırsın')]),
    h('button',{type:'button',class:'btn fx-del',text:'Seti sil',onclick:()=>delSet(s,close)})]})}

function themeSheet(s){const st={tm:tmOf(s),sel:new Set(thList(s))};if(st.tm!=='mix'&&st.sel.size>1)st.sel=new Set([[...st.sel][0]]);
  openSheet(close=>[h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Temalar'}),h('button',{class:'tb b',text:'Kaydet',onclick:()=>{if(!pickOk(st))return;s.tm=st.tm;s.th=[...st.sel];save();close();draw()}})]),themePicker(st)])}

let lastT=null;
function cardSheet(s,c){const isNew=!c;c=c||{i:uid('k'),q:'',a:'',l:''};let added=0;const per=tmOf(s)==='kart';let pick=per?(c.t&&TH[c.t]?c.t:(isNew&&lastT&&TH[lastT]?lastT:thList(s)[0])):null;
  openSheet(close=>{const strip=per?h('div',{class:'fx-cts'}):null;
    const paintS=()=>{if(!strip)return;strip.replaceChildren(...Object.keys(TH).map(id=>h('button',{type:'button',class:'fx-ct'+(pick===id?' on':''),title:TH[id].n,'aria-label':TH[id].n+' teması','aria-pressed':String(pick===id),onclick:()=>{pick=id;paintS()}},[thumb(id),h('small',{text:TH[id].n})])))};paintS();const q=h('textarea',{class:'fin',rows:3,maxlength:400,placeholder:'Ön yüz: soru, kavram, formül adı…'});q.value=c.q;
    const a=h('textarea',{class:'fin',rows:3,maxlength:600,placeholder:'Arka yüz: cevap, açıklama…'});a.value=c.a;
    const put=()=>{if(!q.value.trim()||!a.value.trim()){toast('İki yüz de dolu olmalı');return false}if(isNew||c.q!==q.value.trim()||c.a!==a.value.trim()){invalidateRound(s);delete c.m;c.l=''}c.q=q.value.trim();c.a=a.value.trim();if(per){c.t=pick;lastT=pick}if(isNew){s.k=s.k||[];s.k.push(c)}added++;save();return true};
    setTimeout(()=>q.focus(),300);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:()=>{close();if(added)draw()}}),h('b',{text:isNew?'Yeni kart':'Kartı düzenle'}),h('button',{class:'tb b',text:'Kaydet',onclick:()=>{if(put()){close();draw()}}})]),
      h('div',{class:'gl',text:'Ön yüz'}),q,h('div',{class:'gl',text:'Arka yüz'}),a,...(per?[h('div',{class:'gl',text:'Bu kartın teması'}),strip]:[]),
      ...(isNew?[h('button',{type:'button',class:'btn',style:'margin-top:12px',text:'Kaydet ve yenisini yaz',onclick:()=>{if(put()){c={i:uid('k'),q:'',a:'',l:''};q.value='';a.value='';q.focus();toast('Eklendi · '+s.k.length+' kart')}}})]
        :[h('button',{type:'button',class:'btn fx-del',text:'Kartı sil',onclick:()=>{invalidateRound(s);s.k=s.k.filter(x=>x!==c);save();close();draw()}})])]})}


/* Setin çalışma biçimleri. Klasik çalışma study() kullanmaya devam eder.
   Kartın m alanı [tekrar basamağı, yerel tarih]. lr ve ar yarım kalan Öğren ve Aktif hatırlama turları. */
const sessions=new WeakMap();
const modeNames={recall:'Aktif hatırlama',flash:'Flashcard',learn:'Öğren',test:'Test',match:'Eşleştir'};
const paths={
  close:'M6 6l12 12M6 18 18 6',next:'M9 5l7 7-7 7',back:'M19 12H5m7 7-7-7 7-7',go:'M5 12h14m-7-7 7 7-7 7',
  pen:'m15 5 4 4M4 20l4.5-.9L20 7.6a2.9 2.9 0 0 0-4-4L4.9 15.1 4 20Z',add:'M5 12h14M12 5v14',
  deck:'M6 7h12q2 0 2 2v10q0 2-2 2H6q-2 0-2-2V9q0-2 2-2ZM7 3h10',
  tick:'m4.5 12.5 5 5L20 6.6',retry:'M4 4v6h6M4.5 10a8 8 0 1 1 1 7',
  hint:'M9 17h6c0-3 3.5-4.2 3.5-8.4a6.5 6.5 0 1 0-13 0C5.5 12.8 9 14 9 17Zm1 4h4',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0M12 7v5l3 2',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4m10-4v4M3 10h18M7 15l2 2 4-4'
};
function glyph(name){
  const i=h('span',{class:'fm-icon','aria-hidden':'true'});
  i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  return i;
}
/* Küçük kırtasiye çizimleri. Renk geçişleri ve hareketli parçalar her SVG içinde yereldir. */
const art={
 flash:['#92abff','#4357e6',`
 <g transform="rotate(-16 30 31)"><rect x="5" y="10" width="40" height="36" rx="6" fill="#9eacf6" stroke="#7a8ee7"/><rect x="7" y="12" width="36" height="31" rx="4" fill="#eff2ff"/></g>
 <g class="fm-piece"><g transform="rotate(8 33 32)">
 <rect x="12" y="15" width="43" height="35" rx="6.5" fill="#354cc2"/>
 <rect x="12" y="13" width="43" height="35" rx="6.5" fill="url(#G)" stroke="#5268df" stroke-width=".8"/>
 <path d="M16 17q1-1.6 4-1.6h27" stroke="#fff" stroke-opacity=".48" fill="none"/>
 <path d="M31 20Q32 30 41 30Q32 31 31 40Q30 31 21 30Q30 29 31 20" fill="#fff"/><path d="M42 20q0 4 4 4-4 0-4 4 0-4-4-4 4 0 4-4" fill="#fff"/>
 </g></g>`],
 learn:['#63d3ae','#158969',`
 <g transform="rotate(-9 31 30)">
 <rect x="9" y="9" width="39" height="45" rx="6" fill="#126c58"/>
 <rect x="11" y="41" width="36.5" height="11" rx="4.5" fill="#fcfbe8"/><path d="M15 48h30" stroke="#d7d6bd"/>
 <path d="M9 47V12q0-6 6-6h30q4 0 4 4v32q0 2-2 2H15q-4 0-6 3Z" fill="url(#G)" stroke="#258f70" stroke-width=".8"/>
 <path d="M16 6v37" stroke="#107555" stroke-opacity=".45"/><path d="M17 7v35" stroke="#fff" stroke-opacity=".25"/>
 <path d="M22 17h18m-18 5h12" stroke="white" stroke-width="2.1" stroke-linecap="round" opacity=".88"/>
 <g class="fm-piece"><path d="M32 43h8v14l-4-3-4 3z" fill="#f7b648"/><path d="M32 43h8v3h-8z" fill="#d59330"/></g></g>`],
 recall:['#ac9cff','#7250ef',`
 <circle cx="30" cy="30" r="21" fill="url(#G)" stroke="#7251ec" stroke-width="1.2"/>
 <path d="M18 17Q25 10 35 13" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-opacity=".55" fill="none"/>
 <ellipse cx="30" cy="30" rx="30" ry="10" transform="rotate(-32 30 30)" stroke="#b8b7fc" stroke-width="2.3" fill="none"/>
 <circle cx="30" cy="30" r="13.5" fill="url(#G)"/>
 <g class="fm-piece"><path d="M30 14Q31 29 44 30Q31 31 30 46Q29 31 16 30Q29 29 30 14Z" fill="#fff6bd"/>
 <path d="M49 5Q50 12 56 12Q50 13 49 20Q48 13 42 12Q48 12 49 5Z" fill="#ffd875"/>
 <circle cx="15" cy="48" r="3.2" fill="#ffb391"/></g>`],
 test:['#ffd476','#ee9732',`
 <g transform="rotate(-8 27 30)">
 <rect x="9" y="7" width="36" height="47" rx="6" fill="#d29e48"/>
 <rect x="9" y="5" width="36" height="47" rx="6" fill="#fff6df" stroke="#e5b767" stroke-width="1.3"/>
 <path d="M16 14h17" stroke="#d2a259" stroke-width="2.6" stroke-linecap="round"/>
 <path d="M24 24h13m-13 8h10m-10 8h6" stroke="#d2ab6a" stroke-width="2.2" stroke-linecap="round"/>
 <path d="M15 23l2 2 3-4m-5 10 2 2 3-4" stroke="#df921c" stroke-width="1.9" fill="none" stroke-linejoin="round" stroke-linecap="round"/>
 <circle cx="17.4" cy="40" r="2.2" fill="none" stroke="#dcac5c" stroke-width="1.5"/></g>
 <g class="fm-piece"><g transform="rotate(29 44 32)"><rect x="39" y="10" width="10" height="34" rx="2" fill="url(#G)" stroke="#d18c27"/><path d="M39 16v-5q0-3 3-3h4q3 0 3 3v5" fill="#fa9284"/><path d="M39 15h10v4H39z" fill="#b8b0ac"/><path d="M41.6 20v22" stroke="#ffe6a1" stroke-width="2"/><path d="M39 44h10l-5 10Z" fill="#e7bb84"/><path d="M42 50h4l-2 4z" fill="#474352"/></g></g>`],
 match:['#ff9a9e','#dd526d',`
 <g transform="rotate(-10 27 29)">
 <path d="M5 20q0-4 4-4h5a5 5 0 1 1 9 0h6v10c7-5 13 0 10 6q-3 5-10 1v12H9q-4 0-4-4V20Z" fill="url(#G)" stroke="#dc546e" stroke-width="1.1"/>
 <path d="M8 26v-5q0-2 2-2h5" fill="none" stroke="#fff" opacity=".55" stroke-linecap="round" stroke-width="1.6"/>
 </g>
 <g class="fm-piece"><g transform="rotate(9 43 32)">
 <path d="M32 18h19q4 0 4 4v22q0 4-4 4h-5c3 9-12 10-9 0h-5V37c9 3 12-10 3-11l-3 1Z" fill="#9672e6" stroke="#7751c9"/>
 <path d="M35 20h15q3 0 3 3" stroke="white" opacity=".45" stroke-width="1.5" fill="none"/>
 </g></g>`]
};
let artId=0;
function emblem(mode){
  const [a,b,drawing]=art[mode],id='fmPaint'+(++artId);
  const node=h('span',{class:'fm-emblem','aria-hidden':'true'});
  node.innerHTML=`<svg viewBox="0 0 60 60"><defs><linearGradient id="${id}" x1="0" y1="0" x2=".55" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>${drawing.replaceAll('#G','#'+id)}</svg>`;
  return node;
}
const block=(cls,...kids)=>h('div',{class:'fm-'+cls},kids);
const txt=(cls,text,tag='span')=>h(tag,{class:'fm-'+cls,text});
const action=(cls,fn,...kids)=>h('button',{class:'fm-'+cls,type:'button',onclick:fn},kids);
function toolButton(icon,label,fn){
  const b=action('tool',fn,glyph(icon)); b.title=label;b.setAttribute('aria-label',label);return b;
}
const shuffle=a=>{
  const arr=a.slice();
  for(let i=arr.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]]}
  return arr;
};
const keyText=t=>String(t).normalize('NFC').trim().replace(/\s+/g,' ').toLocaleLowerCase('tr-TR');
const sameText=(a,b)=>keyText(a)===keyText(b);
/* ipucu: her kelimenin ilk harfi. Noktalama yerinde kalır: "(sulamak) isim+" → "(s…) i…+" */
const clueOf=w=>w.replace(/^([^\p{L}\p{N}]*)([\p{L}\p{N}])(.*?)([^\p{L}\p{N}]*)$/u,(m,before,first,rest,after)=>before+(rest?first+'…':'_')+after);
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('calm');
function invalidateRound(s){delete s.lr;delete s.ar;sessions.delete(s)}
/* Kısa terim, simge ve tarihlerde benzer yazımı doğru kabul etme. Daha uzun
   cevaplarda mevcut Türkçe denetleyiciyi kullan. */
function recallCorrect(text,expected,prompt,others){
  const normalize=t=>t.normalize('NFC').trim().replace(/\s+/g,' ');
  const a=normalize(text),b=normalize(expected);
  if(!a||!b)return false;
  if(a===b)return true;
  if(others.includes(a))return false;
  if(sameText(a,b))return true;
  if(!b.includes(' ')||b.length<10||others.some(v=>sameText(a,v)))return false;
  const match=cevapDenetle(a,b,{soru:prompt,diger:others});
  return match==='tam'||match==='anahtar';
}
/* Bir kartı tek turda tek kez kaydet. Arada başka kartlar varsa yanlışlardan
   sonra en çok iki, doğrulardan sonra mümkün olduğunca çok kart göster. */
function advanceRecall(run,k,later){
  const row=run.queue.shift();
  if(k==='d')row.hits++;
  else{row.miss++;row.goal=3}
  if(later||row.hits===row.goal){
    run.res.push({i:row.i,k,miss:row.miss});
    return;
  }
  const n=run.queue.length;
  // Son turda komşu çiftlerin yerini değiştir. Kuyruğun sonundaki kartı bekletme.
  const swap=n>=2&&row.hits===2&&run.queue[n-1].hits===2&&run.ids.indexOf(row.i)%2===1;
  const gap=k!=='d'?Math.min(2,n):swap?n-1:n;
  run.queue.splice(gap,0,row);
}

function recallBatchSize(n){
  return n===6?3:Math.min(n,5);
}
function openSet(s){
  if(s.k?.length)return modePicker(s);
  V.s=s.i;navigateFolder(1);cardSheet(s,null);
}
function dateAfter(n){
  const d=new Date();d.setDate(d.getDate()+n);return ymd(d);
}
function dueText(date){
  if(!date||date<=today())return 'Bugün';
  if(date===dateAfter(1))return 'Yarın';
  return new Date(date+'T12:00:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
}
function modePicker(s){
  if(!s.k?.length)return cardSheet(s,null);
  if(document.querySelector('dialog.fm'))return;
  const dialog=h('dialog',{class:'fm','aria-label':'Çalışma modları'}), origin=document.activeElement;
  const pool=s.k, order=pool.map((_,i)=>i);
  const state=sessions.get(s)||{};sessions.set(s,state);
  const canChoose=new Map();
  const promptOf=i=>s.o?.rv?pool[i].a:pool[i].q, answerOf=i=>s.o?.rv?pool[i].q:pool[i].a;
  const ordered=ids=>s.o?.sh?shuffle(ids):ids.slice();
  const due=()=>order.filter(i=>!pool[i].m||pool[i].m[1]<=today());
  const nextDue=()=>pool.map(c=>c.m?.[1]).filter(Boolean).sort()[0];
  const pauseText=['Bir daha denemek için zamanın var.','Karıştırdığın kartlara tur sonunda dönebilirsin.','Acele etme. İki cevabı yan yana düşün.'];
  const reminders=['Bu kartı birazdan tekrar soracağım.','Bir kez daha denemek için zamanın var.','Kısa bir ara verelim. Bu karta geri döneceğiz.','Cevabı bir kez de kendi sözlerinle söyle.'];
  let current='',keyAction=null,dispose=()=>{},closing=false,previousFocus=null,lastProgress=null;
  const head=block('head'),main=h('main',{class:'fm-main',tabindex:-1});
  const status=h('div',{class:'fm-status',role:'status','aria-live':'polite','aria-atomic':'true'});
  const speak=t=>{status.textContent=t};
  dialog.append(head,main,status);
  function valid(){
    if(S&&setOf(s.i)===s)return true;
    exit();toast('Set başka bir yerde güncellendi. Lütfen yeniden aç.');return false;
  }
  function exit(after){
    if(closing)return;
    closing=true;dispose();keyAction=null;removeEventListener('hashchange',away);
    dialog.classList.add('fm-out');
    setTimeout(()=>{
      dialog.close();dialog.remove();
      if(!S)return;
      if(after&&setOf(s.i)===s){after();return}
      if(!page.classList.contains('hide')){
        draw();
        const dest=origin?.isConnected?origin:[...page.querySelectorAll('[data-set]')].find(el=>el.dataset.set===s.i)||page.querySelector('.fx-act button');
        dest?.focus({preventScroll:true});
      }
      window.fyRefresh?.();
    },calm()?0:155);
  }
  function away(){if(location.hash!=='#flashcard')exit()}
  function backToMenu(){if(current)menu();else exit()}
  const advance=(fn,label='Devam et')=>action('primary',fn,label,glyph('go'));
  const close=()=>exit();
  function header(mode,extra){
    if(current!==mode)lastProgress=null;
    current=mode;
    const left=mode?action('back',menu,glyph('back'),'Modlar'):block('brand',h('img',{src:'logo.png?v=3',alt:''}),'Studora',txt('slash','/'),txt('crumb','Kartlık'));
    const mid=mode?block('mid',emblem(mode),txt('mode',mode==='recall'?'Hatırla':modeNames[mode]),txt('sep','/'),txt('setname',s.n)):block('mid');
    head.replaceChildren(left,mid,block('tools',...[extra,toolButton('close','Kapat',close)].filter(Boolean)));
    dialog.setAttribute('aria-label',mode?modeNames[mode]+' · '+s.n:'Çalışma modları · '+s.n);
  }
  function scene(el,focus,keys){
    dispose();dispose=()=>{};keyAction=keys;
    main.replaceChildren(el);main.scrollTop=0;status.textContent='';
    (focus||main).focus({preventScroll:true});
    if(!calm()){
      const target=el.querySelector('.fm-paper')||el.querySelector('.fm-board')||el;
      target.animate([{opacity:.32,transform:'translateY(7px) scale(.996)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.16,.78,.24,1)'});
    }
  }
  function shortcuts(e){
    if(closing||e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return;
    if(e.key==='Escape'){e.preventDefault();backToMenu();return}
    if(e.repeat&&e.key==='Enter'){e.preventDefault();return}
    if((e.key==='Enter'||e.key===' ')&&e.target.closest('button,summary'))return;
    if(!e.repeat&&e.key==='ArrowLeft'&&!e.target.closest('textarea,input,[contenteditable]')){
      const prev=main.querySelector('.fm-prev:enabled');
      if(prev){e.preventDefault();prev.click();return}
    }
    if(keyAction?.(e.key,e))e.preventDefault();
  }
  dialog.addEventListener('keydown',e=>{e.stopPropagation();shortcuts(e)});
  dialog.addEventListener('cancel',e=>{e.preventDefault();backToMenu()});
  dialog.addEventListener('click',e=>{if(closing||!valid()){e.preventDefault();e.stopImmediatePropagation()}},true);
  addEventListener('hashchange',away);
  document.body.append(dialog);dialog.showModal();
  function edit(adding){
    exit(()=>{V.s=s.i;navigateFolder(1);if(adding)cardSheet(s,null)});
  }
  function start(mode){
    previousFocus=mode;
    if(mode==='flash')return exit(()=>study(s,'all',()=>modePicker(s)));
    if(mode==='recall')return recall();
    if(mode==='match')return matching();
    if(mode==='test')return testing();
    learning();
  }
  function menu(){
    header('');
    const th=thOf(s,pool[0],0);
    const cover=block('cover',block('caption',txt('deckName',s.n,'h2'),block('count',glyph('deck'),pool.length+' kart')));
    if(TH[th]?.p)cover.classList.add('fx-'+th);
    else cover.style.backgroundImage='url(fc/'+img(th,'f')+'.jpg)';
    const stack=block('stack',block('sheetBack'),block('sheetNear'),cover);
    cover.dataset.theme=th;
    const left=block('book',stack,block('edit',action('text',()=>edit(false),glyph('pen'),'Seti düzenle'),txt('vline',''),action('text',()=>edit(true),glyph('add'),'Kart ekle')));
    const countDue=due().length;
    const lines={
      flash:'Kartları çevir, kaydırarak çalış.',
      learn:s.lr?'Kaldığın yerden devam et · '+s.lr.done+' / '+s.lr.total+' kart':
        !countDue?'Sonraki tekrar · '+dueText(nextDue()):countDue<pool.length?countDue+' kartın tekrar zamanı geldi.':'Aralıklı tekrarla hafızanı güçlendir.',
      recall:s.ar?'Kaldığın yerden devam et · '+s.ar.res.length+' / '+s.ar.ids.length+' kart':
        countDue?'Cevabı görmeden hatırla, aralıklarla tekrarla.':'Sonraki tekrar · '+dueText(nextDue()),
      test:state.test?'Devam et · Soru '+(state.test.at+1)+' / '+state.test.ids.length:'Soruları yanıtla, sonucunu gör.',
      match:state.match?.res.length?'Eşleştirmeye devam et · '+state.match.res.length+' / '+state.match.ids.length:'Kartların iki yüzünü eşleştir.'
    };
    const list=block('modes');
    for(const mode of Object.keys(modeNames)){
      const btn=action('row',()=>start(mode),emblem(mode),block('rowText',txt('rowTitle',modeNames[mode]),txt('rowHint',lines[mode])),glyph('next'));
      btn.dataset.mode=mode;list.append(btn);
    }
    const right=block('options',txt('title','Nasıl çalışmak istersin?','h1'),list);
    scene(block('menu',left,right),null,key=>{
      if(/^Arrow(Down|Up)$/.test(key)){
        const arr=[...list.children],at=arr.indexOf(document.activeElement);
        const step=key==='ArrowDown'?1:-1;
        arr[at<0?(step>0?0:arr.length-1):(at+step+arr.length)%arr.length].focus();return true;
      }
    });
    if(previousFocus&&dialog.matches(':focus-within')&&document.activeElement.matches(':focus-visible')&&!matchMedia('(pointer:coarse)').matches){
      list.querySelector('[data-mode="'+previousFocus+'"]')?.focus({preventScroll:true});
    }
  }
  function meter(label,info,fraction){
    const bar=block('line',h('i',{style:'transform:scaleX('+fraction+')'}));
    bar.setAttribute('role','progressbar');bar.setAttribute('aria-label',label);
    bar.setAttribute('aria-valuenow',Math.round(fraction*100));
    if(lastProgress!==null&&!calm())bar.firstChild.animate([{transform:'scaleX('+lastProgress+')'},{transform:'scaleX('+fraction+')'}],{duration:380,easing:'cubic-bezier(.2,.8,.2,1)'});
    lastProgress=fraction;
    return block('progress',block('progText',txt('phase',label),txt('amount',info)),bar);
  }
  function record(mode,res,seconds){
    if(!res.length||!valid())return;
    const batch={d:today(),ok:0,ng:0,bl:0};
    for(const {i,k} of res){
      const c=pool[i],stat=k==='d'?'ok':k==='y'?'ng':'bl';
      batch[stat]++;c[stat]=(c[stat]||0)+1;c.l=k;
    }
    s.r=[{...batch,ts:Date.now(),t:Math.round(seconds),mode},...(s.r||[])].slice(0,20);
    S.fkl=[...(S.fkl||[]),batch].slice(-500);save();
  }
  function confirmReset(mode,restart){
    const info=txt('sub',mode==='learn'?'Tamamladığın kartların tekrar tarihleri korunur.':'Bu turdaki yanıtlar silinecek.','p');
    const panel=block('reset',txt('subtitle','Tura baştan başlansın mı?','h2'),info,
      block('buttons',action('secondary',()=>start(mode),'Vazgeç'),action('primary',restart,'Baştan başla')));
    scene(panel);
  }
  function roundHead(mode,reset){
    header(mode,toolButton('retry','Turu yeniden başlat',()=>confirmReset(mode,reset)));
  }
  function optionsFor(i){
    const wrong=[],seen=new Set([keyText(answerOf(i))]);
    const otherAnswers=new Set(order.filter(j=>sameText(promptOf(i),promptOf(j))).map(j=>keyText(answerOf(j))));
    for(const j of shuffle(order)){
      const key=keyText(answerOf(j));
      if(seen.has(key)||otherAnswers.has(key))continue;
      wrong.push(j);seen.add(key);if(wrong.length===3)break;
    }
    return shuffle([i,...wrong]);
  }
  function question(i){
    const q=promptOf(i);
    return txt('question'+(q.length>95?' fm-long':''),q,'h1');
  }
  function previous(progress,fn){
    const button=action('prev',fn||(()=>{}),glyph('back'),'Önceki');
    button.disabled=!fn;button.title='Önceki soru (←)';button.setAttribute('aria-label','Önceki soru');
    progress.querySelector('.fm-progText').prepend(button);
  }
  /* Öğrenme sırası yanıta göre değişir. Geçmişi gezinmek kuyruğu ve tekrar tarihlerini değiştirmez. */
  function remember(history,i,k,value){
    history.push({i,k,value});
    if(history.length>100)history.shift();
  }
  function historyNav(progress,history,resume){
    function read(at){
      const {i,k,value}=history[at],last=at===history.length-1;
      const bar=meter('Geçmiş',at+1+' / '+history.length,(at+1)/history.length);
      previous(bar,at?()=>read(at-1):null);
      const pair=block('pastAnswer');
      if(k)pair.append(txt('small','Yanıtın'),txt(k==='d'?'correct':'was',value||(k==='d'?answerOf(i):'Boş')));
      if(!k||k!=='d'||value&&value!==answerOf(i))pair.append(txt('small','Karttaki cevap'),txt('correct',answerOf(i)));
      const forward=advance(last?resume:()=>read(at+1),last?'Kaldığım yere dön':'Sonraki');
      const foot=block('foot',...(!last?[action('text',resume,'Çözüme dön')]:[]),forward);
      scene(block('task',bar,block('paper',question(i),pair,foot)),null,key=>{
        if(key==='ArrowRight'||key==='Enter'){forward.click();return true}
      });
      speak('Önceki soru. '+promptOf(i));
    }
    previous(progress,history.length?()=>read(history.length-1):null);
  }
  function entry(i,progress,learn,write,next,last,page){
    const pending=page.answer;
    const q=question(i),choices=page.choices??=(write?[]:optionsFor(i));
    const free=write||choices.length<2;
    const body=block('task',progress,block('paper',q));
    const panel=body.lastChild,answers=block('answers'),foot=block('foot'),msg=block('feedback');
    let locked=false,hinted=!!page.hinted,input,hot,finished=false,skip;
    const startAt=performance.now();
    const complete=(k,provided)=>{
      if(finished||!valid())return;
      finished=true;next(k,provided,hinted,(performance.now()-startAt)/1000);
    };
    const show=(picked,typed,blank=false)=>{
      if(locked)return;
      const before=panel.getBoundingClientRect().top;
      locked=true;
      const got=blank?'':free?typed:answerOf(picked);
      page.answer={picked,typed,blank};
      /* yazılan cevap: 'tam', 'yazim' (harf hatası), 'anahtar' (anahtar kelime yeterli) ya da '' · cevap.js */
      const match=free&&!blank?cevapDenetle(got,answerOf(i),{soru:promptOf(i),diger:order.filter(j=>!sameText(promptOf(j),promptOf(i))).map(answerOf)}):'';
      const correct=!blank&&(free?!!match:picked===i),partial=correct&&free&&match!=='tam';
      const grade=blank?'b':correct?'d':'y';
      if(!learn){
        if(!page.result){
          page.result={i,k:grade,value:got};
          testMeter(progress);
        }
      }
      const needsRepeat=learn&&hinted;
      const label=last&&!learn?'Sonucu gör':learn?'Devam et':'Sıradaki';
      hot=advance(()=>complete(page.result?.k||grade,got),label);
      const compare=free&&(blank||!correct);
      const detail=block('explain');
      if(free){
        input.readOnly=true;input.classList.add(correct?'fm-right':'fm-muted');
        if(!correct||partial)detail.append(txt('small',match==='anahtar'?'Karttaki tam cevap':'Karttaki cevap'),txt('correct',answerOf(i)));
      }else{
        [...answers.children].forEach((btn,j)=>{
          btn.disabled=true;
          if(choices[j]===i){btn.classList.add('fm-right');btn.append(glyph('tick'))}
          else if(!blank&&choices[j]===picked){btn.classList.add('fm-miss');btn.append(glyph('retry'))}
        });
        if(!blank&&!correct&&promptOf(picked).length<145&&answerOf(picked).length<70)
          detail.append(txt('contrast',promptOf(picked)+' → '+answerOf(picked)));
      }
      const support=learn
        ?needsRepeat?'İpucuyla bir adım attın. Birazdan tek başına denersin.'
          :blank?'Önce cevaba bak. Bu kartı tekrar soracağım.'
          :reminders[(state.note||0)%reminders.length]
        :blank?'Bu kartı tur sonunda tekrar görebilirsin.':pauseText[(state.note||0)%pauseText.length];
      if(!correct&&!pending)state.note=(state.note||0)+1;
      const heading=!correct?support
        :needsRepeat?'Doğru. İpucu kullandığın için birazdan bir kez daha soracağım.'
        :match==='anahtar'?'Doğru, anahtar kelimeyi yazman yeterli.'
        :match==='yazim'?'Doğru, yalnızca yazımına dikkat et.'
        :learn&&write?'İpucu olmadan hatırladın.':'Doğru cevap.';
      msg.className='fm-feedback '+(correct?'fm-positive':'fm-review');
      msg.append(block('feedbackTitle',glyph(correct?'tick':'retry'),heading),detail);
      foot.replaceChildren();
      if(compare){
        hot=action('primary',()=>complete(page.result?.k||grade,got),learn?'Tekrar sor':label,glyph('go'));
        if(!hinted&&!blank)foot.append(action('text',()=>complete('d',got),'Doğru kabul et'));
      }else if(partial&&!hinted)foot.append(action('text',()=>complete('y',got),learn?'Tekrar sor':'Yanlış say'));
      if(!learn){
        if(page.result.k!==grade){
          foot.replaceChildren();
          msg.firstChild.textContent=page.result.k==='d'?'Doğru kabul ettin.':'Yanlış saydın.';
          msg.className='fm-feedback '+(page.result.k==='d'?'fm-positive':'fm-review');
        }
        foot.prepend(changeAnswer());
      }
      foot.append(hot);
      const delta=before-panel.getBoundingClientRect().top;
      if(delta&&!calm())body.animate([{transform:'translateY('+delta+'px)'},{transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.78,.18,1)'});
      speak(msg.firstChild.textContent+' '+answerOf(i));
      if(pending)return;
      hot.focus({preventScroll:true});
      requestAnimationFrame(()=>{if(foot.isConnected&&foot.getBoundingClientRect().bottom>innerHeight)foot.scrollIntoView({block:'end',behavior:calm()?'instant':'smooth'})});
    };
    function changeAnswer(){
      return action('text',()=>{
        delete page.answer;delete page.result;testing();
      },glyph('pen'),'Yanıtı değiştir');
    }
    skip=action('text',()=>show(i,'',true),learn?'Hatırlamıyorum':'Boş bırak');
    if(free){
      const expected=answerOf(i);
      const oral=expected.length>68||expected.split(/\s+/).length>10;
      input=h('textarea',{class:'fm-input',rows:oral?3:2,maxlength:650,autocomplete:'off',autocapitalize:'off',spellcheck:'false','aria-label':'Cevabın',placeholder:oral?'Cevabı kendi cümlelerinle yaz veya içinden söyle…':'Cevabını yaz…'});
      input.value=page.draft||'';
      const tip=action('text',()=>{
        hinted=page.hinted=true;
        const parts=expected.trim().split(/\s+/);
        const clue=parts.length>1?parts.slice(0,8).map(clueOf).join(' '):expected.length>1?Array.from(expected)[0]+'… · '+Array.from(expected).length+' karakter':'Tek karakter';
        tip.replaceWith(txt('hint',clue));input.focus();
      },glyph('hint'),'İpucu');
      const check=()=>{if(input.value.trim())return show(i,input.value.trim());if(oral)return reveal();input.focus()};
      function reveal(){
        if(locked)return;
        locked=true;input.readOnly=true;page.answer={revealed:true};
        msg.classList.add('fm-review');msg.append(txt('small','Karttaki cevap'),txt('correct',expected));
        hot=action('primary',()=>complete(hinted?'b':'d',input.value),hinted?'Pekiştir':'Hatırladım',glyph('tick'));
        foot.replaceChildren(action('text',()=>complete('b',input.value),learn?'Tekrar sor':'Boş bırak'),hot);
        if(!learn)foot.prepend(changeAnswer());
        speak(expected);if(!pending)hot.focus();
      }
      const submit=advance(check,oral&&!input.value.trim()?'Cevabı göster':'Kontrol et');
      submit.disabled=!oral&&!input.value.trim();
      input.addEventListener('input',()=>{
        page.draft=input.value;
        submit.disabled=!oral&&!input.value.trim();
        if(oral)submit.firstChild.textContent=input.value.trim()?'Kontrol et':'Cevabı göster';
      });
      hot=submit;
      answers.append(input);
      if(learn)foot.append(tip);
      if(hinted&&!pending)tip.click();
      foot.append(skip,submit);
      if(oral)skip.remove();
    }else{
      choices.forEach((id,n)=>answers.append(action('choice',()=>show(id),txt('key','ABCD'[n]),txt('answer',answerOf(id)))));
      foot.append(skip,txt('shortcuts','1 – '+choices.length+' ile de seçebilirsin'));
    }
    panel.append(answers,msg,foot);
    scene(body,input&&!matchMedia('(pointer:coarse)').matches?input:null,(key,e)=>{
      if(!locked&&!free&&/^[1-4a-dA-D]$/.test(key)){
        const n=Number(key)-1;answers.children[Number.isNaN(n)?'ABCD'.indexOf(key.toUpperCase()):n]?.click();return true;
      }
      if(key==='Enter'&&!e.shiftKey&&hot){hot.click();return true}
    });
    if(pending){
      if(input)input.value=pending.typed??page.draft??'';
      if(pending.revealed)hot.click();else show(pending.picked,pending.typed,pending.blank);
    }
  }
  function testScore(run){
    const results=run.pages.filter(p=>p.result);
    return {label:results.filter(p=>p.result.k==='d').length+' doğru',fraction:results.length/run.ids.length};
  }
  function testMeter(progress){
    const {label,fraction}=testScore(state.test);
    progress.querySelector('.fm-amount').textContent=label;
    const bar=progress.querySelector('.fm-line');
    lastProgress=fraction;
    bar.firstChild.getAnimations?.().forEach(anim=>anim.cancel());
    bar.firstChild.style.transform='scaleX('+lastProgress+')';
    bar.setAttribute('aria-valuenow',Math.round(100*lastProgress));
  }
  function testing(ids){
    const run=state.test??={ids:ordered(ids||order),pages:[],at:0,time:0};
    const idx=run.at,total=run.ids.length,i=run.ids[idx];
    const page=run.pages[idx]??={};
    roundHead('test',()=>{delete state.test;testing(run.ids)});
    const {label,fraction}=testScore(run);
    const progress=meter('Soru '+(idx+1)+' / '+total,label,fraction);
    progress.classList.add('fm-testBar');
    previous(progress,idx?()=>{run.at--;testing()}:null);
    entry(i,progress,false,false,(k,value)=>{
      if(state.test!==run||run.at!==idx)return;
      page.result={i,k,value};
      if(idx+1<total){run.at++;return testing()}
      run.res=run.pages.map(p=>p.result);
      delete state.test;
      recap('test',run);
      record('test',run.res,run.time);
    },idx===total-1,page);
    const started=performance.now();
    dispose=()=>{run.time+=(performance.now()-started)/1000};
  }
  function recap(mode,run){
    const missed=run.res.filter(r=>r.k!=='d'),ok=run.res.length-missed.length;
    const isMatch=mode==='match';
    const subtitle=!missed.length?(isMatch?'Her çift ilk denemede yerini buldu.':'Tüm soruları doğru yanıtladın.'):
      isMatch?missed.length+' çifti tekrar ederek tamamladın.':'Şimdi yalnızca zorlandığın kartlara dönebilirsin.';
    const metrics=isMatch?[[run.res.length,'eşleşme'],[ok,'ilk denemede'],[run.errors,'yeniden deneme']]:
        [[ok,'doğru'],[missed.filter(r=>r.k==='y').length,'yanlış'],[missed.filter(r=>r.k==='b').length,'boş']];
    const buttons=block('buttons',action('secondary',menu,'Modlara dön'),
      advance(()=>{const ids=missed.length?missed.map(r=>r.i):order;isMatch?matching(ids):testing(ids)},missed.length?'Tekrar et ('+missed.length+')':'Yeniden başla'));
    const result=block('summary',emblem(mode),txt('title',isMatch?'Tüm çiftleri buldun.':'Test tamamlandı.','h1'),txt('sub',subtitle,'p'),
      block('stats',...metrics.map(([n,str])=>block('stat',txt('number',n),txt('small',str)))),buttons);
    if(missed.length){
      const items=block('mistakes',txt('small','Tekrar edilecekler'));
      missed.forEach(({i,value,k})=>items.append(block('correction',txt('answer',promptOf(i)),...(!isMatch&&k==='y'&&value?[txt('was','Yanıtın · '+value)]:[]),txt('correct',answerOf(i)))));
      result.append(items);
    }
    header(mode);scene(result);speak(subtitle);
  }
  function matching(ids){
    const run=state.match??={ids:ordered(ids||order),res:[],errors:0,time:0,at:0};
    roundHead('match',()=>{delete state.match;matching(run.ids)});
    const total=run.ids.length;
    if(!run.group){
      const long=run.ids.slice(run.at,run.at+4).some(i=>Math.max(promptOf(i).length,answerOf(i).length)>135);
      const size=total-run.at===5?3:long&&total-run.at!==3?2:4;
      const left=run.ids.slice(run.at,run.at+size);
      let right=shuffle(left);
      if(left.length>1&&left.every((id,n)=>right[n]===id))right.push(right.shift());
      run.group={left,right,pairs:[],bad:[]};
    }
    const g=run.group,L=block('column'),R=block('column');
    const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
    lines.setAttribute('aria-hidden','true');
    const board=block('board',L,lines,R);
    const meterEl=meter('Eşleştir',run.res.length+' / '+total+' çift',run.res.length/total);
    const note=txt('matchNote','','p'),foot=block('foot',note);
    const shell=block('task fm-pairTask',meterEl,txt('subtitle','Birbiriyle ilişkili kartları seç.','h1'),board,foot);
    let selected=null,locked=false,timer=0,started=performance.now(),hintBtn,observer;
    const sideNode=side=>side===0?L:R, tile=(side,id)=>sideNode(side).children[(side===0?g.left:g.right).indexOf(id)];
    const used=(side,id)=>g.pairs.some(p=>p[side]===id);
    function wire(animate=false){
      const box=lines.getBoundingClientRect();if(!box.width)return;
      const paths=[];
      g.pairs.forEach(([a,b],j)=>{
        const y=el=>{const r=el.getBoundingClientRect();return r.top+r.height/2-box.top};
        const y1=y(tile(0,a)),y2=y(tile(1,b)),w=box.width;
        const path=document.createElementNS(lines.namespaceURI,'path');
        path.setAttribute('d','M0 '+y1+' C'+w*.48+' '+y1+' '+w*.52+' '+y2+' '+w+' '+y2);
        path.setAttribute('pathLength','1');paths.push(path);
        if(animate&&j===g.pairs.length-1&&!calm())path.classList.add('fm-draw');
      });
      lines.replaceChildren(...paths);
    }
    function matched(a,b){
      [tile(0,a),tile(1,b)].forEach(btn=>{
        btn.classList.remove('fm-picked','fm-tip');btn.classList.add('fm-paired');
        btn.setAttribute('aria-pressed','false');btn.disabled=true;btn.append(glyph('tick'));
      });
    }
    function clear(){
      selected=null;board.querySelectorAll('.fm-picked,.fm-tip,.fm-miss').forEach(btn=>{
        btn.classList.remove('fm-picked','fm-tip','fm-miss');btn.setAttribute('aria-pressed','false');
      });
    }
    function update(){
      const done=run.res.length;lastProgress=done/total;
      meterEl.querySelector('.fm-amount').textContent=done+' / '+total+' çift';
      meterEl.querySelector('i').style.transform='scaleX('+done/total+')';
      meterEl.querySelector('.fm-line').setAttribute('aria-valuenow',Math.round(100*done/total));
      if(g.pairs.length<g.left.length)return;
      const end=done===total;
      const btn=advance(()=>{
        if(locked)return;
        locked=true;run.time+=(performance.now()-started)/1000;started=performance.now();
        run.at+=g.left.length;delete run.group;
        if(!end)return matching();
        record('match',run.res,run.time);delete state.match;recap('match',run);
      },end?'Sonucu gör':'Sonraki grup');
      foot.replaceChildren(txt('success',end?'Tüm çiftler tamam.':'Bu grubu tamamladın.'),btn);
      btn.focus({preventScroll:true});
    }
    function choose(side,id){
      if(locked||used(side,id))return;
      if(!selected||selected.side===side){
        const again=selected?.id===id;clear();note.textContent='';
        if(again)return;
        selected={side,id};const btn=tile(side,id);
        btn.classList.add('fm-picked');btn.setAttribute('aria-pressed','true');return;
      }
      const a=side===0?id:selected.id,b=side===1?id:selected.id;
      const left=tile(0,a),right=tile(1,b);
      // Aynı yazılı iki yüz varsa, kalan çiftleri de geçerli tutacak karşılığı seç.
      const index=g.links.findIndex(([u,v])=>sameText(promptOf(a),promptOf(u))&&sameText(answerOf(b),answerOf(v)));
      if(index>=0){
        const [u,v]=g.links.splice(index,1)[0];
        for(const row of g.links){if(row[0]===a)row[0]=u;if(row[1]===b)row[1]=v}
        g.pairs.push([a,b]);run.res.push({i:a,k:g.bad.includes(a)?'y':'d'});
        clear();matched(a,b);wire(true);note.textContent='';update();
        speak('Eşleşti. '+run.res.length+' / '+total);
        return;
      }
      run.errors++;if(!g.bad.includes(a))g.bad.push(a);
      locked=true;note.textContent=['Bir kez daha dene. Bildiğin çiftler yerinde duruyor.','Acele etme. İstersen ipucu alabilirsin.','Bir kelimeyi seçip karşılığını düşün.'][(run.errors-1)%3];
      speak(note.textContent);
      [left,right].forEach(btn=>{btn.classList.remove('fm-picked','fm-tip');btn.classList.add('fm-miss')});
      timer=setTimeout(()=>{clear();locked=false},calm()?80:590);
    }
    function hint(){
      if(locked||!g.links.length)return;
      const [a,b]=g.links.find(pair=>selected&&pair[selected.side]===selected.id)||g.links[0];
      clear();if(!g.bad.includes(a))g.bad.push(a);
      tile(0,a).classList.add('fm-tip');tile(1,b).classList.add('fm-tip');
      note.textContent='İşaretli iki kartı birlikte oku.';speak(promptOf(a)+' · '+answerOf(b));
    }
    hintBtn=action('text',hint,glyph('hint'),'İpucu');foot.append(hintBtn);
    if(!g.links)g.links=g.left.map(id=>[id,id]);
    [g.left,g.right].forEach((ids,side)=>ids.forEach(id=>{
      const text=side?answerOf(id):promptOf(id);
      const button=action('pair'+(text.length>84?' fm-pairLong':''),()=>choose(side,id),txt('pairText',text));
      button.setAttribute('aria-pressed','false');button.setAttribute('aria-label',(side?'Sağ · ':'Sol · ')+text);
      sideNode(side).append(button);
    }));
    g.pairs.forEach(([a,b])=>matched(a,b));
    scene(shell);update();wire();
    observer=new ResizeObserver(()=>wire());observer.observe(board);
    [...L.children,...R.children].forEach(btn=>observer.observe(btn));
    dispose=()=>{clearTimeout(timer);observer.disconnect();run.time+=(performance.now()-started)/1000};
  }

  function scheduleCard(i,miss){
    const c=pool[i],old=c.m;
    if(old&&old[1]>today()&&!miss)return;
    const n=miss?0:Math.min(4,(old?.[0]??-1)+1);
    c.m=[n,dateAfter([1,3,7,14,30][n])];
  }
  /* Aktif hatırlama. Yeni bilgi üç ayrı başarı ister. Planlı tekrarda bir doğru
     yeterlidir. Yanlış ya da açılan cevap, kartı yeniden öğrenme turuna alır. */
  function recall(ids,extra=false){
    if(s.ar&&s.ar.rev!==!!s.o?.rv)delete s.ar;
    if(!s.ar){
      const list=ids||ordered(due()).sort((a,b)=>Number(!!pool[b].m)-Number(!!pool[a].m));
      if(!list.length)return recallPlan();
      const group=list.slice(0,recallBatchSize(list.length));
      const queue=group.map(i=>({i,hits:0,miss:0,goal:extra||!pool[i].m?3:1}));
      s.ar={ids:group,rest:list.slice(group.length),queue,res:[],rev:!!s.o?.rv,extra,secs:0,
        first:group.filter(i=>!extra&&!pool[i].m&&!pool[i].l)};
      state.recallHistory=[];delete state.recallPage;
      save();
    }
    const run=s.ar;
    roundHead('recall',()=>{delete s.ar;recall([...run.ids,...run.rest],run.extra)});
    if(run.first.length){
      const list=block('arList',...run.first.map(i=>block('arPair'+(promptOf(i).length<=4&&answerOf(i).length<35?' fm-compact':''),
        txt('arFront',promptOf(i)),glyph('go'),txt('arBack',answerOf(i)))));
      const begin=advance(()=>{run.first=[];save();recall()},'Hatırlamaya başla');
      const intro=block('paper fm-arIntro',
        block('arLead',block('arHeading',txt('arDeck',s.n),txt('title','Aktif hatırlama','h1')),emblem('recall')),
        txt('sub','Önce eşleşmeleri incele. Sonra her yeni kartı üç kez ipucusuz hatırlamaya çalış.','p'),
        list,begin);
      scene(intro,null,key=>{if(key==='Enter'){begin.click();return true}});
      return;
    }
    const row=run.queue[0],i=row.i,expected=answerOf(i);
    const history=state.recallHistory??=[],page=state.recallPage??={};
    const started=performance.now();
    const fraction=(run.res.length+run.queue.reduce((a,r)=>a+r.hits/r.goal,0))/run.ids.length;
    const progress=meter(run.ids.length+' kartlık tur','%'+Math.round(fraction*100),fraction);
    historyNav(progress,history,()=>recall());
    const paper=block('paper fm-arPaper');
    const cue=question(i);
    if(Array.from(promptOf(i)).length<=6&&!promptOf(i).includes('\n')){
      cue.classList.add('fm-arShort');
      for(let n=0;n<2;n++){
        const star=h('span',{class:'fm-spark','aria-hidden':'true'});
        star.innerHTML='<svg viewBox="0 0 20 20" fill="currentColor"><path d="M10 0Q11 9 20 10Q11 11 10 20Q9 11 0 10Q9 9 10 0"/></svg>';
        cue.append(star);
      }
    }
    const count=block('arCount'),caption=txt('arCaption','');
    const top=block('arTop',txt('arDeck',s.n),block('arWins',count,caption));
    const front=block('arCue',cue),body=block('arBody');
    paper.append(top,front,body);
    const task=block('task fm-arTask',progress,paper);
    let hot,input;
    const active=()=>run===s.ar&&run.queue[0]===row&&paper.isConnected&&valid();
    function wins(ok=false){
      const n=row.hits+Number(ok);
      count.replaceChildren(...Array.from({length:row.goal},(_,j)=>{
        const dot=block('arDot'+(j<n?' fm-lit':'')+(ok&&j===n-1?' fm-just':''));
        if(j<n)dot.append(glyph('tick'));
        return dot;
      }));
      caption.textContent=n+' / '+row.goal+' doğru';
      if(ok){
        const f=Math.min(1,fraction+1/row.goal/run.ids.length);
        const line=progress.querySelector('.fm-line');
        line.firstChild.style.transform='scaleX('+f+')';
        line.setAttribute('aria-valuenow',Math.round(f*100));
        progress.querySelector('.fm-amount').textContent='%'+Math.round(f*100);
        lastProgress=f;
      }
    }
    function next(later=false,pause=false){
      if(!active()||!run.feedback)return;
      const k=run.feedback.k;
      remember(history,i,k,page.text||'');
      delete state.recallPage;delete run.feedback;
      advanceRecall(run,k,later);
      if(run.queue.length){save();return pause?menu():recall()}
      delete s.ar;
      for(const r of run.res){
        if(r.k==='d')scheduleCard(r.i,r.miss>0);
        else if(pool[r.i].m)pool[r.i].m=[0,today()];
      }
      recallPlan(run);
      record('recall',run.res,run.secs);
    }
    function feedback(){
      const {k,other}=run.feedback,ok=k==='d',oral=k==='self';
      wins(ok);
      const title=oral?'Cevabınla karşılaştır':ok?(row.hits+1===row.goal?'Bu kart tamam.':'Doğru hatırladın.'):
        other!=null?'İki kartı karıştırdın.':k==='b'?'Karttaki cevap':'Doğru cevap';
      const result=block('arResult'+(ok?' fm-yes':oral?'':' fm-no'),
        block('arVerdict',glyph(ok?'tick':oral?'deck':'retry'),title));
      if(other!=null){
        const compact=[i,other].every(j=>promptOf(j).length<=10&&answerOf(j).length<=12);
        const pair=j=>block('arContrast',txt('arClue',promptOf(j)),txt('arAnswer',answerOf(j)));
        result.append(block('arCompare'+(compact?' fm-side':''),pair(i),pair(other)));
      }else result.append(txt('arAnswer',expected));
      if(other==null&&page.text&&!sameText(page.text,expected)){
        result.append(txt('arTyped','Senin yanıtın · '+page.text));
      }
      const foot=block('foot');
      if(oral){
        const mark=right=>{
          if(!active()||run.feedback?.k!=='self')return;
          run.feedback.k=right?'d':'y';next();
        };
        hot=action('primary',()=>mark(true),glyph('tick'),'Hatırladım');
        foot.append(action('secondary',()=>mark(false),glyph('retry'),'Tekrar sor'),hot);
      }else{
        const last=run.queue.length===1&&ok&&row.hits+1===row.goal;
        if(!last&&!(ok&&row.hits+1===row.goal)){
          const msg=run.queue.length===1?'Biraz ara verip tekrar dene.':'Bu kartı birazdan tekrar soracağım.';
          result.append(txt('arTip',msg));
          if(ok&&run.queue.length===1)foot.append(action('text',()=>next(false,true),'Ara ver'));
        }
        if(!ok)foot.append(action('text',()=>next(true),'Sonraya bırak'));
        hot=advance(()=>next(),last?'Turu bitir':'Devam et');
        foot.append(hot);
      }
      body.replaceChildren(result,foot);input=null;
      speak(title+' '+expected+(other!=null?' '+promptOf(other)+' '+answerOf(other):''));
    }
    function check(k,text=''){
      if(!active()||run.feedback)return;
      page.text=text;
      const other=k==='y'?order.find(j=>j!==i&&!sameText(promptOf(j),promptOf(i))&&sameText(text,answerOf(j))):null;
      run.feedback={k,other:other??null};
      save();feedback();
      if(k!=='self')hot.focus({preventScroll:true});
      else main.focus({preventScroll:true});
      requestAnimationFrame(()=>{
        if(!body.isConnected)return;
        if(body.getBoundingClientRect().bottom>main.getBoundingClientRect().bottom)body.scrollIntoView({block:'nearest'});
      });
    }
    function askCard(){
      wins();
      const oral=!!state.oral;
      const change=()=>{state.oral=!oral;askCard();if(input)input.focus({preventScroll:true});else hot.focus({preventScroll:true})};
      const toggle=action('arToggle',change,glyph(oral?'pen':'deck'),oral?'Yazarak çalış':'İçinden yanıtla');
      const foot=block('foot',toggle);
      if(oral){
        input=null;
        hot=advance(()=>check('self'),'Cevabı göster');
        body.replaceChildren(txt('arThink','Cevabı içinden söyle, sonra kartla karşılaştır.','p'),foot);
      }else{
        input=h('textarea',{class:'fm-input fm-arInput',rows:expected.length>75?3:1,
          maxlength:Math.max(850,expected.length+100),placeholder:'Cevabı hatırlayıp yaz…','aria-label':promptOf(i)+' • Cevabın',
          enterkeyhint:'done',spellcheck:'false',autocapitalize:'off',autocomplete:'off',autocorrect:'off'});
        input.value=page.draft||'';
        hot=advance(()=>{
          const text=input.value.trim();if(!text)return;
          const right=recallCorrect(text,expected,promptOf(i),order.filter(j=>j!==i).map(answerOf));
          check(right?'d':'y',text);
        },'Kontrol et');
        hot.disabled=!input.value.trim();
        input.addEventListener('input',()=>{page.draft=input.value;hot.disabled=!page.draft.trim()});
        const skip=action('text',()=>check('b'),'Hatırlamıyorum');
        body.replaceChildren(input,foot);
        foot.append(skip);
      }
      foot.append(hot);
    }
    if(run.feedback)feedback();else askCard();
    scene(task,input&&!matchMedia('(pointer:coarse)').matches?input:null,(key,e)=>{
      if(key==='Enter'&&!e.shiftKey&&run.feedback?.k!=='self'){hot.click();return true}
    });
    if(run.feedback)speak(body.querySelector('.fm-arVerdict').textContent+' '+expected);
    else if(!input||document.activeElement!==input)speak(promptOf(i));
    dispose=()=>{run.secs+=(performance.now()-started)/1000};
  }
  function recallPlan(run){
    header('recall');
    const done=run?.res.filter(r=>r.k==='d')||[];
    const retry=run?.res.filter(r=>r.k!=='d').map(r=>r.i)||[];
    const more=run?.rest||[];
    const title=!run?'Bugünkü tekrarlar tamam.':done.length?done.length+' kartı hatırladın.':'Turu tamamladın.';
    const note=!run?'Sonraki tekrar · '+dueText(nextDue()):
      retry.length?retry.length+' kartı sonraya bıraktın.':'Sıradaki tekrar tarihlerin';
    const entries=run?run.res.map(r=>r.i):order;
    const schedule=block('arList',...entries.map(i=>block('arPair',
      txt('arFront',promptOf(i)),txt('arDate',retry.includes(i)?'Ertelendi':dueText(pool[i].m?.[1])))));
    const buttons=block('buttons',action('secondary',menu,'Modlara dön'));
    if(retry.length)buttons.append(action(more.length?'secondary':'primary',()=>recall(retry,true),'Ertelenenleri çalış'));
    if(more.length)buttons.append(advance(()=>recall(more,run.extra),'Sonraki '+recallBatchSize(more.length)+' kart'));
    else if(!retry.length)buttons.append(advance(()=>recall(ordered(order),true),'Ek pratik'));
    const panel=block('summary fm-arPlan',emblem('recall'),txt('title',title,'h1'),txt('sub',note,'p'),schedule,buttons);
    scene(panel);speak(title);
  }
  /* İncele → seç → ipucusuz hatırla. Her seferinde en çok dört etkin kart tutulur.
     İpucu ya da yanlış cevap kartı tekrar sıraya alır. Tarih sadece son adımda değişir. */
  function learning(ids){
    const allDue=due();
    if(!s.lr){
      delete state.learningPage;state.learnHistory=[];
      const target=ids||((allDue.length&&allDue)||order);
      const list=ordered(target).sort((a,b)=>Number(!!pool[b].m)-Number(!!pool[a].m));
      s.lr={pending:list,queue:[],done:0,total:list.length,weak:[],rev:!!s.o?.rv,step:0,part:0,secs:0,finished:[]};
    }
    const run=s.lr;
    if(run.rev!==!!s.o?.rv){delete s.lr;return learning()}
    if(!run.queue.length&&run.finished.length){
      const group=run.finished;
      record('learn',group.map(i=>({i,k:'d'})),run.secs);
      run.finished=[];run.secs=0;
      if(run.pending.length)run.pause=group;
      save();
    }
    if(run.pause){
      header('learn');
      const head=txt('subtitle',run.part+'. grup tamam.','h1');
      const count=run.done+' / '+run.total+' kartı ipucu olmadan hatırladın.';
      const review=block('mistakes',...run.pause.map(i=>block('brief',txt('answer',answerOf(i)),txt('small',dueText(pool[i].m[1])))));
      const proceed=advance(()=>{delete run.pause;save();learning()},'Sonraki grup');
      const panel=block('summary',emblem('learn'),head,txt('sub',count,'p'),review,
        block('buttons',action('secondary',menu,'Ara ver'),proceed));
      scene(panel,null,key=>{if(key==='Enter'){proceed.click();return true}});
      speak(count);return;
    }
    if(!run.queue.length&&run.pending.length){
      const n=run.pending.length===5?3:4;
      run.queue=run.pending.splice(0,n).map(i=>({i,level:pool[i].m?2:0}));
      run.step=run.done;run.part++;
    }
    if(!run.queue.length)return learned(run);
    roundHead('learn',()=>{delete s.lr;save();learning()});
    const {i,level}=run.queue[0],group=(run.done-run.step)+run.queue.length;
    const progress=meter('Grup '+run.part+' · '+group+' kart',run.done+' / '+run.total+' tamamlandı',
      (run.done+run.queue.reduce((n,row)=>n+row.level/3,0))/run.total);
    if(!canChoose.has(i))canChoose.set(i,optionsFor(i).length>1);
    const labels=canChoose.get(i)?['İncele','Seç','Hatırla']:['İncele','Hatırla'];
    const stage=canChoose.get(i)?level:Math.min(level,1);
    const phases=block('steps',...labels.map((t,n)=>block('step'+(n<stage?' fm-past':n===stage?' fm-now':''),
      n<stage?glyph('tick'):txt('stepNum',n+1),t)));
    progress.append(phases);
    const history=state.learnHistory??=[];
    historyNav(progress,history,()=>learning());
    function pass(k,value,hinted,seconds){
      if(!valid()||run!==s.lr)return;
      remember(history,i,level?k:null,value);
      delete state.learningPage;
      run.secs+=seconds;
      const row=run.queue.shift();
      const success=k==='d'&&!hinted;
      if(level===2&&success){
        scheduleCard(i,run.weak.includes(i));
        run.done++;run.finished.push(i);pool[i].l='d';
      }else{
        if(!success&&!run.weak.includes(i))run.weak.push(i);
        row.level=success?level+1:hinted&&level===2?2:Math.max(0,level-1);
        if(row.level===1&&!canChoose.get(i))row.level=success?2:0;
        run.queue.splice(success?run.queue.length:Math.min(run.queue.length,2),0,row);
      }
      save();learning();
    }
    if(level!==0)return entry(i,progress,true,level===2,pass,false,state.learningPage??={});
    const first=performance.now();
    const again=run.weak.includes(i);
    const prompt=question(i),pair=block('learnPair',prompt,block('divider'),txt('learnAnswer'+(answerOf(i).length>90?' fm-long':''),answerOf(i)));
    const btn=advance(()=>pass('d',null,false,(performance.now()-first)/1000),'Aklımda');
    const paper=block('paper fm-study',pair,block('foot',
      txt('hint',again?'Bu ikisini bir kez daha birlikte oku.':'Cevabı bir kez de içinden söyle.'),btn));
    scene(block('task',progress,paper),null,key=>{if(key==='Enter'||key===' '){btn.click();return true}});
  }
  function learned(run){
    delete s.lr;save();header('learn');
    const count=run.weak.length,remaining=due().length;
    const info=count?count+' kartı tekrar ederek öğrendin.':'Tüm kartları ilk denemede hatırladın.';
    const schedule={};
    for(const c of pool)if(c.m)schedule[c.m[1]]=(schedule[c.m[1]]||0)+1;
    const plan=h('details',{class:'fm-plan'},[h('summary',{},[glyph('calendar'),'Tekrar planı',glyph('next')]),
      ...Object.keys(schedule).sort().map(d=>block('brief',txt('answer',dueText(d)),txt('small',schedule[d]+' kart')))]);
    const summary=block('summary',emblem('learn'),txt('title',run.done+' kartı hatırladın.','h1'),txt('sub',info,'p'),
      block('nextDue',remaining?remaining+' kart daha çalışabilirsin.':'Sonraki tekrar · '+dueText(nextDue())),plan,
      block('buttons',action('secondary',menu,'Modlara dön'),count?advance(()=>learning(run.weak),'Zorlandıklarım ('+count+')'):advance(()=>testing(),'Kendini test et')));
    if(count)summary.append(block('mistakes',txt('small','Bir kez daha göz at'),...run.weak.map(i=>block('correction',txt('answer',promptOf(i)),txt('correct',answerOf(i))))));
    scene(summary);speak(info);
  }
  menu();
}

/* ---------- çalışma ---------- */
function study(s,mode,onExit){let list=(s.k||[]).filter(c=>mode!=='wrong'||c.l==='y'||c.l==='b');if(!list.length)return toast('Çalışılacak kart yok');
  const o=s.o||{};if(o.sh)list=list.slice().sort(()=>Math.random()-.5);
  const rev=!!o.rv,t0=Date.now();let busy=false,phase='deck',round=null;
  const ov=h('div',{class:'fx-ov'}),prog=h('div',{class:'fx-prog'}),cnt=h('b',{class:'fx-cnt'}),sub=h('small');
  const x=h('button',{type:'button',class:'fx-x','aria-label':'Kapat',onclick:()=>quit()});x.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const stage=h('div',{class:'fx-stage'});
  /* alt kısım: yalnızca yön adları; dokununca da cevaplar */
  const lg=(k,t)=>h('button',{type:'button',class:'fx-lg '+k,text:t,onclick:()=>answer(k)});
  const legend=h('div',{class:'fx-leg'},[lg('y','← Yanlış'),lg('b','↑ Boş'),lg('d','Doğru →')]);
  /* sağ üst: geri al · ortam sesi · sayaç */
  const HPs='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 14v-2a9 9 0 0118 0v2"/><rect x="2.5" y="14" width="4.5" height="7" rx="2"/><rect x="17" y="14" width="4.5" height="7" rx="2"/></svg>';
  const undoB=h('button',{type:'button',class:'fx-qb fx-undo','aria-label':'Son cevabı geri al',title:'Geri al',onclick:()=>undo()});
  undoB.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 010 11H11"/></svg>';
  const ambB=h('button',{type:'button',class:'fx-qb','aria-label':'Ortam sesi',title:'Ortam sesi: aç / kapat',onclick:()=>{try{window.amb&&amb.toggle()}catch(e){}setTimeout(paintTop,150)}});ambB.innerHTML=HPs;
  const tmT=h('span',{class:'fx-tmt'}),tmB=h('button',{type:'button',class:'fx-qb fx-tm2','aria-label':'Sayaç',title:'Sayaç: başlat / duraklat',onclick:()=>{const g=$('#tgo'),z=$('#tpz');if(!S.run)g&&g.click();else z&&z.click();setTimeout(paintTop,120)}},[tmT]);
  function paintTop(){const run=!!(S&&S.run),ck=$('#clock');tmT.textContent=run?(ck?ck.textContent:''):'Sayaç';tmB.classList.toggle('on',run&&!S.pa);tmB.classList.toggle('pa',run&&!!S.pa);
    ambB.classList.toggle('on',!!(window.amb&&amb.playing));undoB.disabled=!(round&&round.res.length&&(phase==='deck'||phase==='redo')&&!busy)}
  const topT=setInterval(()=>{if(!ov.isConnected)return clearInterval(topT);paintTop()},1000);
  ov.append(h('div',{class:'fx-top'},[x,h('div',{class:'fx-tt'},[sub,cnt]),h('div',{class:'fx-tr'},[undoB,ambB,tmB])]),prog,stage,legend);
  document.body.append(ov);document.body.classList.add('fx-lock');requestAnimationFrame(()=>ov.classList.add('fx-in'));
  let cur=null;
  const idxOf=c=>(s.k||[]).indexOf(c);
  /* çıkış: cevap verilmişse kendi içinde onay sorar (sayfa altındaki pencereler bu ekranın arkasında kalıyordu) */
  function quit(){if(phase!=='deck'&&phase!=='redo'||!round||!round.res.length)return end();
    if(ov.querySelector('.fx-qc'))return;
    const cf=h('div',{class:'fx-qc',role:'alertdialog','aria-label':'Çalışmadan çık'},[h('div',{class:'fx-qcb'},[h('b',{text:'Çalışmadan çıkılsın mı?'}),h('small',{text:'Bu turdaki cevaplar kaydedilmez.'}),
      h('div',{class:'fx-qca'},[h('button',{type:'button',class:'fx-sec',text:'Devam et',onclick:()=>cf.remove()}),h('button',{type:'button',class:'fx-pri red',text:'Çık',onclick:()=>end()})])])]);
    ov.append(cf);cf.querySelector('.fx-pri').focus()}
  /* bir tur: kartlar kaydırılarak cevaplanır */
  function run(cards,label,done){phase=label==='redo'?'redo':'deck';round={cards,i:0,res:[],done};sub.textContent=s.n+(label==='redo'?' · yeniden':mode==='wrong'?' · yanlışlar':'');
    prog.replaceChildren(...cards.map(()=>h('i')));legend.hidden=false;show()}
  function show(){const R=round,c=R.cards[R.i];stage.replaceChildren();cnt.textContent=(R.i+1)+' / '+R.cards.length;
    if(R.cards[R.i+1]){const nx=card(s,R.cards[R.i+1],idxOf(R.cards[R.i+1]),rev);nx.classList.add('fx-next');stage.append(nx)}
    cur=card(s,c,idxOf(c),rev);cur.classList.add('fx-cur');
    ['d','y','b'].forEach(k=>cur.append(h('span',{class:'fx-stamp s'+k,text:k==='d'?'DOĞRU':k==='y'?'YANLIŞ':'BOŞ'})));
    stage.append(cur);drag(cur);
    /* ilk kartta kaydırma yönlerini kısa bir animasyonla göster (ilk birkaç çalışmada) */
    if(R.i===0&&phase==='deck'){let n=0;try{n=+localStorage.getItem('fx_demo')||0}catch(e){}
      if(n<3&&!matchMedia('(prefers-reduced-motion:reduce)').matches){try{localStorage.setItem('fx_demo',n+1)}catch(e){}
        const el=cur,hand=h('span',{class:'fx-hand'});el.append(hand);el.classList.add('fx-demo');
        const stop=()=>{el.classList.remove('fx-demo');hand.remove()};el.addEventListener('animationend',e=>{if(e.animationName==='fxDemo')stop()});el.addEventListener('pointerdown',stop,{once:true})}}}
  function drag(el){let sx=0,sy=0,dx=0,dy=0,on=false,moved=false;
    el.addEventListener('pointerdown',e=>{if(busy)return;on=true;moved=false;sx=e.clientX;sy=e.clientY;dx=dy=0;el.setPointerCapture(e.pointerId);el.style.transition='none'});
    el.addEventListener('pointermove',e=>{if(!on)return;dx=e.clientX-sx;dy=e.clientY-sy;if(Math.abs(dx)+Math.abs(dy)>6)moved=true;
      el.style.transform=`translate(${dx}px,${Math.min(dy,40)}px) rotate(${dx/18}deg)`;
      const up=-dy>Math.abs(dx)&&-dy>30;el.querySelector('.sd').style.opacity=up?0:Math.max(0,Math.min(1,dx/110));el.querySelector('.sy').style.opacity=up?0:Math.max(0,Math.min(1,-dx/110));el.querySelector('.sb').style.opacity=up?Math.min(1,-dy/110):0;
      legend.dataset.k=up&&-dy>60?'b':dx>60?'d':dx<-60?'y':''});
    const fin=()=>{if(!on)return;on=false;el.style.transition='';legend.dataset.k='';
      if(!moved){el.style.transform='';cur.flip();return}
      if(-dy>110&&-dy>Math.abs(dx))answer('b');else if(dx>110)answer('d');else if(dx<-110)answer('y');
      else{el.style.transform='';el.querySelectorAll('.fx-stamp').forEach(x=>x.style.opacity=0)}};
    el.addEventListener('pointerup',fin);el.addEventListener('pointercancel',fin)}
  function answer(k){if(busy||!cur||!round)return;busy=true;const R=round,c=R.cards[R.i];R.res.push({c,k});
    prog.children[R.i].className=k;const el=cur;el.classList.remove('fx-demo');el.querySelector('.s'+k).style.opacity=1;
    el.style.transition='transform .45s cubic-bezier(.3,.7,.2,1),opacity .45s';
    el.style.transform=k==='d'?'translate(130%,-4%) rotate(22deg)':k==='y'?'translate(-130%,-4%) rotate(-22deg)':'translate(0,-130%) rotate(-4deg)';el.style.opacity=0;
    if(navigator.vibrate)try{navigator.vibrate(k==='d'?12:k==='y'?[10,40,10]:8)}catch(e){}
    setTimeout(()=>{if(phase==='closed')return;busy=false;R.i++;if(R.i<R.cards.length){show();paintTop()}else{cur=null;legend.hidden=true;stage.replaceChildren();R.done(R.res)}},330)}
  /* geri al: bu turdaki son cevap silinir, kart yeniden gelir */
  function undo(){const R=round;if(busy||!R||!R.res.length||(phase!=='deck'&&phase!=='redo'))return;
    R.res.pop();R.i--;prog.children[R.i].className='';show();paintTop();toast('Geri alındı');try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}
  const keys=e=>{if(!ov.isConnected)return;if((e.key==='z'&&(e.ctrlKey||e.metaKey))||e.key==='Backspace'){e.preventDefault();return undo()}if(ov.querySelector('.fx-qc')){if(e.key==='Escape')ov.querySelector('.fx-qc').remove();return}
    if(e.key==='ArrowRight')answer('d');else if(e.key==='ArrowLeft')answer('y');else if(e.key==='ArrowUp')answer('b');else if(e.key===' '||e.key==='Enter'){if(cur){e.preventDefault();cur.flip()}}else if(e.key==='Escape')quit()};
  addEventListener('keydown',keys);
  /* 1. tur bitti: sonuçlar kaydedilir; yanlış/boş varsa onlar hemen yeniden çalışılır */
  function afterDeck(res){const ok=res.filter(r=>r.k==='d').length,ng=res.filter(r=>r.k==='y').length,bl=res.filter(r=>r.k==='b').length,sec=Math.round((Date.now()-t0)/1000);
    res.forEach(({c,k})=>{c.l=k;if(k==='d')c.ok=(c.ok||0)+1;else if(k==='y')c.ng=(c.ng||0)+1;else c.bl=(c.bl||0)+1});
    const prev=lastR(s);s.r=[{d:today(),ok,ng,bl,t:sec,ts:Date.now()},...(s.r||[])].slice(0,20);
    S.fkl=[...(S.fkl||[]),{d:today(),ok,ng,bl}].slice(-500);save();
    const first={res,ok,ng,bl,sec,prev},bad=res.filter(r=>r.k!=='d');
    if(bad.length)interlude(bad,()=>run(bad.map(r=>r.c),'redo',res2=>{res2.forEach(({c,k})=>{c.l=k});save();results(first,res2)}));else results(first,null)}
  function interlude(bad,next){phase='int';cnt.textContent='';sub.textContent=s.n;prog.replaceChildren();
    const fan=h('div',{class:'fx-fan'},bad.slice(0,5).map((r,j)=>{const th=thOf(s,r.c,idxOf(r.c));const m=h('i',{class:TH[th].p?'fx-'+th:'',style:'--j:'+j+';--n:'+Math.min(5,bad.length)});if(!TH[th].p)m.style.backgroundImage='url(fc/'+TH[th].f+'_k.jpg)';return m}));
    const ny=bad.filter(r=>r.k==='y').length,nb=bad.length-ny;
    const sc=h('div',{class:'fx-int'},[fan,h('b',{text:'Şimdi yanlışlarını yeniden yapalım'}),h('small',{text:bad.length+' kart'+(ny?' · '+ny+' yanlış':'')+(nb?' · '+nb+' boş':'')}),h('button',{type:'button',class:'fx-pri',text:'Başla',onclick:()=>{clearTimeout(tt);next()}})]);
    stage.replaceChildren(sc);const tt=setTimeout(()=>{if(sc.isConnected)next()},3600)}
  /* sonuç ekranı */
  function results(F,R2){phase='res';cnt.textContent='Tur özeti';sub.textContent=s.n;prog.replaceChildren();legend.hidden=true;
    const tot=F.ok+F.ng+F.bl,p=Math.round(F.ok/Math.max(1,tot)*100),pp=F.prev?Math.round(F.prev.ok/Math.max(1,F.prev.ok+F.prev.ng+F.prev.bl)*100):null;
    const fixed=R2?R2.filter(r=>r.k==='d').length:0,still=R2?R2.filter(r=>r.k!=='d').map(r=>r.c):[];
    const fin=Math.round((F.ok+fixed)/Math.max(1,tot)*100);
    const msg=p>=90?'Konuya hâkimsin.':p>=70?'Çok iyi; birkaç tekrarla tamam.':p>=50?'Yolun yarısı. Zorlandıklarını yarın bir daha çalış.':'Konuyu bir kez daha gözden geçir, sonra tekrar dene.';
    const ring=h('div',{class:'fx-ring',style:'--p:0'},[h('b',{text:'%0'}),h('small',{text:'ilk tur'})]);
    const dur=t=>t<60?t+' sn':Math.floor(t/60)+' dk '+(t%60)+' sn';
    const bar=(c,l,v)=>h('div',{class:'fx-sb '+c},[h('span',{text:l}),h('i',{},h('i',{style:'width:'+Math.round(v/Math.max(1,tot)*100)+'%'})),h('b',{text:String(v)})]);
    const metric=(l,v,cls)=>h('div',{class:'fx-mt'+(cls?' '+cls:'')},[h('small',{text:l}),h('b',{text:v})]);
    const W=(s.k||[]).filter(c=>c.l==='y'||c.l==='b').length;
    const stRow=c=>h('div',{class:'fx-sti'},[h('span',{text:esc(rev?c.a:c.q)}),h('small',{text:esc(rev?c.q:c.a)})]);
    const box=h('div',{class:'fx-res'},[
      h('div',{class:'fx-rh'},[ring,h('div',{class:'fx-rht'},[h('small',{class:'fx-rk',text:'Anlama oranı'}),h('div',{class:'fx-msg',text:msg}),
        ...(pp!=null?[h('span',{class:'fx-dl '+(p>=pp?'up':'dn'),text:(p>=pp?'+':'−')+Math.abs(p-pp)+' puan · önceki tur %'+pp})]:[h('span',{class:'fx-dl',text:'Bu setteki ilk turun'})])])]),
      h('div',{class:'fx-card2'},[bar('ok','Doğru',F.ok),bar('ng','Yanlış',F.ng),bar('bl','Boş',F.bl)]),
      h('div',{class:'fx-mts'},[metric('Kart',String(tot)),metric('Süre',dur(F.sec)),metric('Kart başı',Math.round(F.sec/Math.max(1,tot))+' sn')]),
      ...(R2?[h('div',{class:'fx-card2 fx-redo'},[h('div',{class:'fx-rdh'},[h('b',{text:'Yeniden yapınca'}),h('span',{text:fixed+' / '+R2.length+' düzeldi'})]),
          h('i',{class:'fx-rdb'},h('i',{style:'width:'+Math.round(fixed/Math.max(1,R2.length)*100)+'%'})),
          h('small',{text:'Tur sonunda bildiğin kartlar: %'+fin})])]:[]),
      ...(still.length?[h('div',{class:'fx-card2 fx-still'},[h('b',{class:'fx-sth',text:'Hâlâ zorlandıkların'}),...still.slice(0,6).map(stRow),
          ...(still.length>6?[h('button',{type:'button',class:'fx-stm',text:'+'+(still.length-6)+' kart daha',onclick:e=>{const m=e.currentTarget;m.replaceWith(...still.slice(6).map(stRow))}})]:[])])]:[]),
      h('div',{class:'fx-rb'},[...(W?[h('button',{type:'button',class:'fx-pri',text:'Zorlandıklarını çalış ('+W+')',onclick:()=>{end(false);setTimeout(()=>study(s,'wrong',onExit),380)}})]:[]),
        h('div',{class:'fx-rb2'},[h('button',{type:'button',class:'fx-sec',text:'Baştan çalış',onclick:()=>{end(false);setTimeout(()=>study(s,'all',onExit),380)}}),h('button',{type:'button',class:'fx-sec',text:'Bitir',onclick:()=>end()})])])]);
    stage.replaceChildren(box);stage.scrollTop=0;
    let v=0;const st=performance.now();const an=n=>{const k=Math.min(1,(n-st)/1100),e=1-Math.pow(1-k,3);v=Math.round(p*e);ring.style.setProperty('--p',v);ring.firstChild.textContent='%'+v;if(k<1)requestAnimationFrame(an)};requestAnimationFrame(an);
    if(p>=80)confetti(ov)}
  function end(returnToMenu=true){if(!ov.isConnected||phase==='closed')return;phase='closed';removeEventListener('keydown',keys);ov.classList.remove('fx-in');document.body.classList.remove('fx-lock');setTimeout(()=>{ov.remove();if(returnToMenu&&onExit&&S&&!page.classList.contains('hide')&&setOf(s.i)===s)onExit()},320);draw();try{window.fyRefresh&&fyRefresh()}catch(e){}}
  run(list,'deck',afterDeck);paintTop()}
function confetti(el){if(matchMedia('(prefers-reduced-motion:reduce)').matches||document.documentElement.classList.contains('calm'))return;const c=['#ffd43b','#69db7c','#74c0fc','#f783ac','#b197fc','#ffa94d'];
  for(let i=0;i<70;i++){const p=h('i',{class:'fx-cf',style:'left:'+(50+(Math.random()-.5)*30)+'%;background:'+c[i%c.length]+';--x:'+((Math.random()-.5)*720)+'px;--y:'+(260+Math.random()*420)+'px;--r:'+(Math.random()*900-450)+'deg;animation-delay:'+(Math.random()*.15)+'s'});el.append(p);setTimeout(()=>p.remove(),2000)}}

/* ---------- paylaşma ---------- */
const LINK=id=>location.origin+'/#fc/'+id;
async function share(s){if(!(s.k||[]).length)return toast('Paylaşmak için önce kart ekle');
  let id=s.sh;
  if(!id||s.shv!==JSON.stringify([s.n,s.k.length,s.th,s.tm,s.k.map(c=>c.t||'').join()])){try{
      const per=tmOf(s)==='kart',k=s.k.slice(0,300).map(c=>per&&c.t?{q:String(c.q).slice(0,400),a:String(c.a).slice(0,600),t:c.t}:{q:String(c.q).slice(0,400),a:String(c.a).slice(0,600)});
      const ref=await db.collection('fsets').add({uid:me(),n:s.n.slice(0,60),k,th:(s.th||['p1']).slice(0,14),at:firebase.firestore.FieldValue.serverTimestamp()});
      id=s.sh=ref.id;s.shv=JSON.stringify([s.n,s.k.length,s.th,s.tm,s.k.map(c=>c.t||'').join()]);save()}catch(e){console.warn(e);return toast(e&&e.code==='permission-denied'?'Paylaşım için sunucu kuralları henüz yayında değil':'Paylaşım bağlantısı oluşturulamadı')}}
  const url=LINK(id);
  openSheet(close=>[h('div',{class:'ag'},[h('div',{class:'at',text:'“'+s.n+'” setini paylaş · '+s.k.length+' kart'}),
    h('button',{class:'ab',text:'Bağlantıyı kopyala',onclick:async()=>{try{await navigator.clipboard.writeText(url);toast('Bağlantı kopyalandı')}catch(e){prompt('Bağlantı',url)}close()}}),
    h('button',{class:'ab',text:'Akışta paylaş',onclick:()=>{close();go('akis');setTimeout(()=>{const t=$('#post-text');if(t){t.value='“'+s.n+'” kart setimi paylaşıyorum ('+s.k.length+' kart). Açıp kendi klasörüne ekleyebilirsin: '+url;t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()}},450)}}),
    ...(navigator.share?[h('button',{class:'ab',text:'Diğer uygulamalarla',onclick:()=>{navigator.share({title:s.n,text:'Studora kart seti: '+s.n,url}).catch(()=>{});close()}})]:[])]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))],'act')}
/* bağlantıyla gelen set: önizle, kendi klasörüne ekle */
async function openShared(id){let d;try{const sn=await db.collection('fsets').doc(id).get();if(!sn.exists)return toast('Bu set bulunamadı ya da silinmiş');d=sn.data()}catch(e){return toast('Set açılamadı')}
  const s={i:uid('s'),f:null,n:d.n||'Paylaşılan set',th:(d.th||['p1']).filter(t=>TH[t]),k:(d.k||[]).map(c=>Object.assign({i:uid('k'),q:c.q,a:c.a,l:''},c.t&&TH[c.t]?{t:c.t}:{})),r:[],o:{sh:1,rv:0},at:Date.now()};
  if(!s.th.length)s.th=['p1'];s.tm=s.k.some(c=>c.t)?'kart':s.th.length>1?'mix':'tek';
  openSheet(close=>{const pv=card(s,s.k[0]||{q:'',a:''},0,false);pv.classList.add('fx-prev','sm');pv.onclick=()=>pv.flip();
    const fsel=folderPick(s);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Paylaşılan set'}),h('button',{class:'tb b',text:'Ekle',onclick:()=>{D().s.unshift(s);save();close();go('flashcard');V.f=s.f;V.s=s.i;setTimeout(draw,80);toast('Setlerine eklendi')}})]),
      h('div',{class:'fx-shp'},[pv,h('div',{},[h('b',{text:s.n}),h('small',{text:s.k.length+' kart · @'+(d.uid||'')})])]),h('div',{class:'gl',text:'Hangi klasöre?'}),fsel]})}
const route=()=>{const m=location.hash.match(/^#fc\/([A-Za-z0-9]+)/);if(m&&S&&auth.currentUser){history.replaceState(null,'','#flashcard');go('flashcard');openShared(m[1])}};
addEventListener('hashchange',route);
let bootT=0;const boot=()=>{if(typeof S!=='undefined'&&S&&auth&&auth.currentUser){route();if(location.hash==='#flashcard')draw()}else if(++bootT<40)setTimeout(boot,500)};setTimeout(boot,900);
/* akış ve sohbette set bağlantılarını kart olarak göster */
const RX=/(?:https?:\/\/[^\s/]+)?\/#fc\/([A-Za-z0-9]{8,})/;
function linkify(root){const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);const hits=[];while(w.nextNode()){const n=w.currentNode;if(RX.test(n.nodeValue)&&!n.parentNode.closest('.fx-lk,textarea,input'))hits.push(n)}
  hits.forEach(n=>{const m=n.nodeValue.match(RX);const pre=n.nodeValue.slice(0,m.index),post=n.nodeValue.slice(m.index+m[0].length);
    const b=h('button',{type:'button',class:'fx-lk',onclick:e=>{e.stopPropagation();openShared(m[1])}},[h('i',{art:'🃏'}),h('span',{},[h('b',{text:'Kart seti'}),h('small',{text:'Aç ve klasörüne ekle'})])]);
    const f=document.createDocumentFragment();if(pre)f.append(pre);f.append(b);if(post)f.append(post);n.replaceWith(f)})}
let lkT=0;new MutationObserver(recs=>{if(!recs.some(r=>r.target.closest&&r.target.closest('#p-akis,#p-sohbet,#p-oda')&&[...r.addedNodes].some(n=>n.nodeType===1)))return;clearTimeout(lkT);lkT=setTimeout(()=>{['#p-akis','#p-sohbet','#p-oda'].forEach(sel=>{const r=$(sel);if(r&&!r.classList.contains('hide'))linkify(r)})},250)}).observe(document.body,{childList:true,subtree:true});

/* konu satırından hızlı kart: "Konularım" klasöründe konunun seti */
window.kartEkle=tid=>{let name='Konu';try{name=tname(tid)}catch(e){}
  let f=D().f.find(x=>x.k==='konu');if(!f){f={i:uid('f'),n:'Konularım',e:'📚',c:'#5a3cf4',k:'konu'};D().f.unshift(f)}
  let s=D().s.find(x=>x.t===tid);if(!s){s={i:uid('s'),f:f.i,t:tid,n:name,th:['t4'],k:[],r:[],o:{sh:1,rv:0},at:Date.now()};D().s.unshift(s)}
  save();go('flashcard');V.f=f.i;V.s=s.i;setTimeout(()=>{draw();cardSheet(s,null)},120)};

/* nottan gelen kartlar: konusu varsa konunun setine, yoksa notun adıyla yeni sete. Aynı soru ikinci kez eklenmez */
window.kartKoy=(L,{tid,ad})=>{let s=tid?D().s.find(x=>x.t===tid):D().s.find(x=>!x.t&&x.n===ad);
  if(!s){let f=null;if(tid){f=D().f.find(x=>x.k==='konu');if(!f){f={i:uid('f'),n:'Konularım',e:'📚',c:'#5a3cf4',k:'konu'};D().f.unshift(f)}}s={i:uid('s'),f:f?f.i:'',n:(tid?tname(tid):ad).slice(0,60),th:['t4'],k:[],r:[],o:{sh:1,rv:0},at:Date.now(),...(tid?{t:tid}:{})};D().s.unshift(s)}
  const v=new Set(s.k.map(c=>c.q)),y=L.filter(([q])=>!v.has(q));s.k.push(...y.map(([q,a])=>({i:uid('k'),q,a,l:0,ok:0,ng:0,bl:0})));save();return{n:y.length,ad:s.n,i:s.i}};
window.setAc=i=>{go('flashcard');const s=setOf(i);if(s){V.f=s.f||null;V.s=s.i;setTimeout(draw,120)}};

/* eski adres */
addEventListener('hashchange',()=>{if(location.hash==='#pekistir'){history.replaceState(null,'','#flashcard');go('flashcard')}});
addEventListener('hashchange',()=>{if(location.hash==='#flashcard')setTimeout(draw,30)});
window.flashcardOpen=()=>go('flashcard');
})();
