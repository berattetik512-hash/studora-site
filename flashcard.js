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
const page=h('div',{class:'pg hide',id:'p-flashcard'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Flashcard'}),addB]),h('div',{class:'in',id:'fx-in'})]);
$('#app .nav').before(page);PG.push('flashcard');DEEP.push('flashcard');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});
const V={f:null,s:null};
let fcWas=location.hash==='#flashcard';addEventListener('hashchange',()=>{const on=location.hash==='#flashcard';if(!on&&fcWas){V.f=V.s=null;page.scrollTop=0}fcWas=on});   /* yalnızca Flashcard'tan çıkarken sıfırla (her sayfa geçişinde zorunlu yerleşim hesabı olmasın) */   /* görünüm: f = açık klasör, s = açık set */
back.onclick=()=>{if(V.s){V.s=null;draw()}else if(V.f){V.f=null;draw()}else go('home')};

/* ana ekran satırı */
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="6" width="13" height="15" rx="2.5"/><path d="M8 3h10.5A2.5 2.5 0 0121 5.5V16"/></svg>';
(()=>{const list=document.querySelector('#p-home .grp.ic:not(#resume)');if(!list||list.querySelector('[data-g="flashcard"]'))return;
  const ic=h('i',{class:'ib',style:'--c:#7048e8'});ic.innerHTML=ICON;const ch=h('i',{class:'ch'});ch.innerHTML=svg('chev');
  const row=h('button',{class:'row','data-g':'flashcard'},[ic,h('span',{class:'n'},['Flashcard',h('small',{text:'Klasörler, setler, kaydırarak çalış'})]),ch]);
  const after=list.querySelector('.row[data-g="tekrar"]');after?after.after(row):list.append(row)})();

function draw(){if(!S)return;const box=$('#fx-in');if(!box)return;
  back.querySelector('span').textContent=V.s?(V.f?(folder(V.f)||{}).n||'Klasör':'Flashcard'):V.f?'Flashcard':'Ana Sayfa';
  page.querySelector('.nt').textContent=V.s?(setOf(V.s)||{}).n||'Set':V.f?(folder(V.f)||{}).n||'Klasör':'Flashcard';
  addB.style.visibility=V.s?'hidden':'visible';
  if(V.s&&setOf(V.s)){box.replaceChildren(...setView(setOf(V.s)));const vk='|'+V.s;if(vk!==lastVk){lastVk=vk;page.scrollTop=0}return}
  V.s=null;if(V.f&&!folder(V.f))V.f=null;
  box.replaceChildren(...(V.f?folderView(folder(V.f)):homeView()));
  const vk=(V.f||'')+'|'+(V.s||'');if(vk!==lastVk){lastVk=vk;page.scrollTop=0}}
let lastVk='';

function homeView(){const all=sets(),cards=all.reduce((a,s)=>a+(s.k||[]).length,0),today_=(S.fkl||[]).filter(x=>x.d===today()).reduce((a,x)=>a+x.ok+x.ng+x.bl,0);
  const m=all.length?Math.round(all.reduce((a,s)=>a+mastery(s)*(s.k||[]).length,0)/Math.max(1,cards)):0;
  const hero=h('section',{class:'fx-hero'},[h('div',{class:'fx-hstack'},['t4','t3','t1'].map((t,i)=>h('i',{style:'background-image:url(fc/'+TH[t].f+'_k.jpg);--r:'+((i-1)*9)+'deg'}))),
    h('div',{},[h('small',{text:'Flashcard'}),h('b',{text:cards?cards+' kart · %'+m+' öğrenildi':'İlk setini oluştur'}),
      h('span',{text:cards?(today_?'Bugün '+today_+' kart çalıştın':'Bugün henüz çalışmadın'):'Klasör aç, set oluştur, kartlarını yaz; kaydırarak çalış.'}),
      h('div',{class:'fx-hb'},[h('button',{type:'button',class:'fx-pri',text:'＋ Yeni set',onclick:()=>newSet(null)}),h('button',{type:'button',class:'fx-sec',text:'＋ Klasör',onclick:()=>folderSheet()})])])]);
  const fl=D().f;
  const IMGS=Object.keys(TH).filter(t=>!TH[t].p);
  const tiles=h('div',{class:'fx-folders fx-fa'},[...fl.map((f,fi)=>{const ss=sets(f.i),nk=ss.reduce((a,s)=>a+(s.k||[]).length,0),pc=nk?Math.round(ss.reduce((a,s)=>a+mastery(s)*(s.k||[]).length,0)/nk):0;
      /* kapak: klasördeki ilk görselli setin teması, yoksa sıraya göre bir görsel */
      const cv=(ss.map(x=>thList(x).find(t=>!TH[t].p)).find(Boolean))||IMGS[fi%IMGS.length];
      return h('button',{type:'button',class:'fx-fold fx-fa-it',style:'--c:'+f.c+';--img:url(fc/'+TH[cv].f+'_k.jpg);--p:'+pc,onclick:()=>{V.f=f.i;draw()}},[h('i',{class:'fx-sp'}),h('span',{class:'fx-rg'},h('span',{text:'%'+pc})),h('span',{class:'fx-fbd'},[h('b',{text:f.n}),h('small',{text:ss.length+' set · '+ss.reduce((a,s)=>a+(s.k||[]).length,0)+' kart'})])])}),
    h('button',{type:'button',class:'fx-fold add',onclick:()=>folderSheet()},[h('em',{text:'＋'}),h('b',{text:'Yeni klasör'}),h('small',{text:'Setlerini düzenle'})])]);
  const loose=sets().filter(s=>!s.f||!folder(s.f));
  const recent=sets().slice().sort((a,b)=>((lastR(b)||{}).ts||b.at||0)-((lastR(a)||{}).ts||a.at||0)).slice(0,8);
  return [h('h1',{class:'lt',text:'Flashcard'}),hero,h('div',{class:'gl',text:'Klasörler'}),tiles,
    ...(recent.length?[recentBtn(recent)]:[]),
    ...(loose.length?[h('div',{class:'gl',text:'Klasörsüz setler'}),h('div',{class:'fx-sets'},loose.map(setTile))]:[])]}

const fic=()=>{const e=h('em',{class:'fx-fic'});e.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7.2A2.2 2.2 0 015.2 5h4.1c.6 0 1.1.2 1.5.6L12.4 7h6.4A2.2 2.2 0 0121 9.2v8.6a2.2 2.2 0 01-2.2 2.2H5.2A2.2 2.2 0 013 17.8z" fill="currentColor"/><path d="M3 10h18" stroke="#fff" stroke-opacity=".35" stroke-width="1.2"/></svg>';return e};
function folderView(f){const ss=sets(f.i);
  return [h('div',{class:'fx-fh',style:'--c:'+f.c},[fic(),h('div',{},[h('h1',{class:'lt',text:f.n}),h('small',{text:ss.length+' set · '+ss.reduce((a,s)=>a+(s.k||[]).length,0)+' kart'})]),
      h('button',{type:'button',class:'tb',text:'Düzenle',onclick:()=>folderSheet(f)})]),
    ss.length?h('div',{class:'fx-sets'},ss.map(setTile)):h('div',{class:'empty',text:'Bu klasörde henüz set yok. Sağ üstteki “Yeni set” ile başla.'})]}

/* Son çalıştıkların: tek bir şık düğme; dokununca setler bir pencerede açılır */
function recentBtn(recent){const th=recent.slice(0,3).map(s=>thumb(thList(s)[0],'fx-rb-th'));
  const lr=lastR(recent[0]),when_=lr&&lr.ts?(typeof when==='function'?when(lr.ts,true):''):'';
  const b=h('button',{type:'button',class:'fx-rb',onclick:()=>openSheet(close=>{const list=h('div',{class:'fx-sets'},recent.map(setTile));list.addEventListener('click',()=>setTimeout(close,0));return [h('div',{class:'sh'},[h('b',{text:'Son çalıştıkların'}),h('button',{type:'button',class:'tb b',text:'Kapat',onclick:close})]),list]})},
    [h('span',{class:'fx-rb-st'},th),h('span',{class:'fx-rb-tx'},[h('b',{text:'Son çalıştıkların'}),h('small',{text:recent[0].n+(when_?' · '+when_:'')+(recent.length>1?' ve '+(recent.length-1)+' set daha':'')})]),h('i',{class:'fx-rb-go'})]);
  b.lastChild.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>';
  return b}
function setTile(s){const th=thList(s)[0],m=mastery(s),lr=lastR(s);
  const pv=h('div',{class:'fx-mini'+(TH[th].p?' fx-'+th:'')});if(!TH[th].p)pv.style.backgroundImage='url(fc/'+TH[th].f+'_k.jpg)';
  const more=h('button',{type:'button',class:'fx-dots','aria-label':s.n+' için seçenekler',title:'Seçenekler',onclick:e=>{e.stopPropagation();setMenu(s)}});more.innerHTML=DOTS;
  /* sete dokununca çalışma kipi seçici açılır (fcmod.js); yoksa set açılır */
  const openIt=()=>{if(window.fxPick)fxPick(s);else{V.s=s.i;draw()}};
  return h('div',{class:'fx-set',role:'button',tabindex:'0',onclick:openIt,onkeydown:e=>{if(e.key==='Enter'&&e.target===e.currentTarget)openIt()}},[pv,h('div',{class:'fx-si'},[h('b',{text:s.n}),h('small',{text:(s.k||[]).length+' kart'+(lr?' · son: %'+Math.round(lr.ok/Math.max(1,lr.ok+lr.ng+lr.bl)*100):'')}),
    h('div',{class:'fx-bar'},h('i',{style:'width:'+m+'%'}))]),h('span',{class:'fx-pct',text:'%'+m}),more])}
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
    h('div',{class:'fx-act'},[h('button',{type:'button',class:'btn',text:'Çalış',onclick:()=>k.length?study(s,'all'):toast('Önce kart ekle')}),
      ...(w?[h('button',{type:'button',class:'fx-sec',text:'Yanlışları çalış ('+w+')',onclick:()=>study(s,'wrong')})]:[])]),
    ...(window.fxModeRow?[fxModeRow(s)]:[]),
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
function folderSheet(f){const isNew=!f;f=f||{i:uid('f'),n:'',e:FEMO[D().f.length%FEMO.length],c:FCOL[D().f.length%FCOL.length]};
  openSheet(close=>{const n=h('input',{class:'fin',maxlength:40,placeholder:'Klasör adı (ör. TYT Biyoloji)',value:f.n});
    const cl=h('div',{class:'fx-col'},FCOL.map(c=>h('button',{type:'button',class:f.c===c?'on':'',style:'--c:'+c,'aria-label':'Renk',onclick:ev=>{f.c=c;cl.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===ev.currentTarget))}})));
    const ok=()=>{const v=n.value.trim();if(!v)return toast('Klasöre bir ad ver');f.n=v;if(isNew)D().f.push(f);save();close();draw()};
    setTimeout(()=>n.focus(),300);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:isNew?'Yeni klasör':'Klasörü düzenle'}),h('button',{class:'tb b',text:'Kaydet',onclick:ok})]),
      n,h('div',{class:'gl',text:'Renk'}),cl,
      ...(isNew?[]:[h('button',{type:'button',class:'btn fx-del',text:'Klasörü sil',onclick:()=>ask('“'+f.n+'” klasörü silinsin mi? İçindeki setler silinmez, “Klasörsüz setler”e taşınır.','Sil',()=>{D().f=D().f.filter(x=>x.i!==f.i);D().s.forEach(s=>{if(s.f===f.i)s.f=null});V.f=null;save();close();draw()})})])]})}

function newSet(fid){const s={i:uid('s'),f:fid||null,n:'',th:['t4'],tm:'tek',k:[],r:[],o:{sh:1,rv:0},at:Date.now()};
  openSheet(close=>{const n=h('input',{class:'fin',maxlength:60,placeholder:'Set adı (ör. Hücre organelleri)'});
    const fsel=folderPick(s),st={tm:'tek',sel:new Set(['t4'])},tp=themePicker(st);
    const ok=()=>{const v=n.value.trim();if(!v)return toast('Sete bir ad ver');if(!pickOk(st))return;s.n=v;s.tm=st.tm;s.th=[...st.sel];D().s.unshift(s);save();close();V.s=s.i;V.f=s.f;draw();setTimeout(()=>cardSheet(s,null),420)};
    setTimeout(()=>n.focus(),300);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Vazgeç',onclick:close}),h('b',{text:'Yeni set'}),h('button',{class:'tb b',text:'Oluştur',onclick:ok})]),
      n,h('div',{class:'gl',text:'Klasör'}),fsel,h('div',{class:'gl',text:'Tema'}),tp]})}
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
  const sw=(k,l,sub)=>{const cb=h('input',{type:'checkbox'});cb.checked=!!o[k];cb.onchange=()=>{o[k]=cb.checked?1:0};return h('label',{class:'row fr'},[h('span',{},[l,h('small',{class:'mut',style:'display:block;font-size:13px',text:sub})]),h('span',{class:'sw'},[cb,h('i')])])};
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
    const put=()=>{if(!q.value.trim()||!a.value.trim()){toast('İki yüz de dolu olmalı');return false}c.q=q.value.trim();c.a=a.value.trim();if(per){c.t=pick;lastT=pick}if(isNew){s.k=s.k||[];s.k.push(c)}added++;save();return true};
    setTimeout(()=>q.focus(),300);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:()=>{close();if(added)draw()}}),h('b',{text:isNew?'Yeni kart':'Kartı düzenle'}),h('button',{class:'tb b',text:'Kaydet',onclick:()=>{if(put()){close();draw()}}})]),
      h('div',{class:'gl',text:'Ön yüz'}),q,h('div',{class:'gl',text:'Arka yüz'}),a,...(per?[h('div',{class:'gl',text:'Bu kartın teması'}),strip]:[]),
      ...(isNew?[h('button',{type:'button',class:'btn',style:'margin-top:12px',text:'Kaydet ve yenisini yaz',onclick:()=>{if(put()){c={i:uid('k'),q:'',a:'',l:''};q.value='';a.value='';q.focus();toast('Eklendi · '+s.k.length+' kart')}}})]
        :[h('button',{type:'button',class:'btn fx-del',text:'Kartı sil',onclick:()=>{s.k=s.k.filter(x=>x!==c);save();close();draw()}})])]})}


/* ---------- çalışma ---------- */
function study(s,mode){let list=(s.k||[]).filter(c=>mode!=='wrong'||c.l==='y'||c.l==='b');if(!list.length)return toast('Çalışılacak kart yok');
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
    setTimeout(()=>{busy=false;R.i++;if(R.i<R.cards.length){show();paintTop()}else{cur=null;legend.hidden=true;stage.replaceChildren();R.done(R.res)}},330)}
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
      h('div',{class:'fx-rb'},[...(W?[h('button',{type:'button',class:'fx-pri',text:'Zorlandıklarını çalış ('+W+')',onclick:()=>{end();setTimeout(()=>study(s,'wrong'),380)}})]:[]),
        h('div',{class:'fx-rb2'},[h('button',{type:'button',class:'fx-sec',text:'Baştan çalış',onclick:()=>{end();setTimeout(()=>study(s,'all'),380)}}),h('button',{type:'button',class:'fx-sec',text:'Bitir',onclick:()=>end()})])])]);
    stage.replaceChildren(box);stage.scrollTop=0;
    let v=0;const st=performance.now();const an=n=>{const k=Math.min(1,(n-st)/1100),e=1-Math.pow(1-k,3);v=Math.round(p*e);ring.style.setProperty('--p',v);ring.firstChild.textContent='%'+v;if(k<1)requestAnimationFrame(an)};requestAnimationFrame(an);
    if(p>=80)confetti(ov)}
  function end(){if(!ov.isConnected)return;removeEventListener('keydown',keys);ov.classList.remove('fx-in');document.body.classList.remove('fx-lock');setTimeout(()=>ov.remove(),380);draw();try{window.fyRefresh&&fyRefresh()}catch(e){}}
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
    h('button',{class:'ab',text:'Akışta paylaş',onclick:()=>{close();go('akis');setTimeout(()=>{const t=$('#post-text');if(t){t.value='“'+s.n+'” flashcard setimi paylaşıyorum ('+s.k.length+' kart). Açıp kendi klasörüne ekleyebilirsin: '+url;t.dispatchEvent(new Event('input',{bubbles:true}));t.focus()}},450)}}),
    ...(navigator.share?[h('button',{class:'ab',text:'Diğer uygulamalarla',onclick:()=>{navigator.share({title:s.n,text:'Studora flashcard seti: '+s.n,url}).catch(()=>{});close()}})]:[])]),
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
    const b=h('button',{type:'button',class:'fx-lk',onclick:e=>{e.stopPropagation();openShared(m[1])}},[h('i',{art:'🃏'}),h('span',{},[h('b',{text:'Flashcard seti'}),h('small',{text:'Aç ve klasörüne ekle'})])]);
    const f=document.createDocumentFragment();if(pre)f.append(pre);f.append(b);if(post)f.append(post);n.replaceWith(f)})}
let lkT=0;new MutationObserver(recs=>{if(!recs.some(r=>r.target.closest&&r.target.closest('#p-akis,#p-sohbet,#p-oda')&&[...r.addedNodes].some(n=>n.nodeType===1)))return;clearTimeout(lkT);lkT=setTimeout(()=>{['#p-akis','#p-sohbet','#p-oda'].forEach(sel=>{const r=$(sel);if(r&&!r.classList.contains('hide'))linkify(r)})},250)}).observe(document.body,{childList:true,subtree:true});

/* konu satırından hızlı kart: "Konularım" klasöründe konunun seti */
window.kartEkle=tid=>{let name='Konu';try{name=tname(tid)}catch(e){}
  let f=D().f.find(x=>x.k==='konu');if(!f){f={i:uid('f'),n:'Konularım',e:'📚',c:'#5a3cf4',k:'konu'};D().f.unshift(f)}
  let s=D().s.find(x=>x.t===tid);if(!s){s={i:uid('s'),f:f.i,t:tid,n:name,th:['t4'],k:[],r:[],o:{sh:1,rv:0},at:Date.now()};D().s.unshift(s)}
  save();go('flashcard');V.f=f.i;V.s=s.i;setTimeout(()=>{draw();cardSheet(s,null)},120)};

/* eski adres */
addEventListener('hashchange',()=>{if(location.hash==='#pekistir'){history.replaceState(null,'','#flashcard');go('flashcard')}});
addEventListener('hashchange',()=>{if(location.hash==='#flashcard')setTimeout(draw,30)});
window.flashcardOpen=()=>go('flashcard');
/* çalışma kipleri (fcmod.js) için */
window.FXA={study,thList,thOf,thumb,mastery,TH,draw:()=>draw(),open:id=>{const s=setOf(id);if(!s)return;V.s=id;if(s.f&&folder(s.f))V.f=s.f;draw()}};
})();
