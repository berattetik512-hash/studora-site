/* Studora: Soru Takibi
   Kayıtlar kullanıcının kendi belgesinde S.qs içinde tutulur: {i, d:'YYYY-AA-GG', s:dersId, c:doğru, w:yanlış, b:boş, t:zaman}
   Günlük hedef S.qg (varsayılan 100). Ek Firestore okuma/yazma yok; her kayıt mevcut save() ile gider. */
(()=>{
const QG=()=>S.qg||100;
const qs=()=>(S.qs=S.qs||[]);
const tot=e=>e.c+e.w+e.b;
const net=(c,w)=>c-w/4;
const fnet=x=>x.toLocaleString('tr',{maximumFractionDigits:2});
const sum=list=>list.reduce((a,e)=>(a.c+=e.c,a.w+=e.w,a.b+=e.b,a),{c:0,w:0,b:0});
const nm=s=>s==='paragraf'?'Paragraf':s?lgName(s):'Genel';
const qcol=s=>s==='paragraf'?'#f08c00':s?col(s):'#8b5cf6';
/* konu anahtarı "ders.sıra" → konu adı (yoksa boş) */
const tpN=k=>{if(!k)return '';try{const n=tname(k);return n&&n!=='?'?n:''}catch(e){return ''}};
const lbl=e=>{const t=tpN(e.tp);return t?nm(e.s)+' · '+t:nm(e.s)};
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8.5l1.5 1.5L12 7.5M8 14.5l1.5 1.5L12 13.5M14.5 9h2M14.5 15h2"/></svg>';
window.qsWeek=(from,to)=>{const l=(S.qs||[]).filter(e=>e.d>=from&&e.d<=to),t=sum(l),per={};l.forEach(e=>{const k=e.s||'';(per[k]=per[k]||{c:0,w:0,b:0});per[k].c+=e.c;per[k].w+=e.w;per[k].b+=e.b});return{...t,n:t.c+t.w+t.b,per}};

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk','data-g':'home'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa';
const page=h('div',{class:'pg hide',id:'p-soru'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Soru Takibi'})]),h('div',{class:'in'},[
  h('h1',{class:'lt',text:'Soru Takibi'}),
  h('section',{class:'sq-hero',id:'sq-hero'}),
  h('section',{class:'card sq-add',id:'sq-add'}),
  h('div',{class:'gl',text:'Son 7 gün'}),h('div',{class:'card sq-week',id:'sq-week'}),
  h('div',{class:'gl',text:'Derslere göre · son 30 gün'}),h('div',{class:'sq-sub',id:'sq-sub'}),
  h('div',{class:'gl',text:'Son kayıtlar'}),h('div',{class:'grp sq-log',id:'sq-log'})])]);
$('#app .nav').before(page);PG.push('soru');DEEP.push('soru');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});

/* ana ekran karosu */
const list=document.querySelector('#p-home .grp.ic:not(#resume)');
if(list&&!list.querySelector('[data-g="soru"]')){const ic=h('i',{class:'ib',style:'--c:#e8590c'});ic.innerHTML=ICON;const ch=h('i',{class:'ch'});ch.innerHTML=svg('chev');
  const after=list.querySelector('.row[data-g="calisma"]');const row=h('button',{class:'row','data-g':'soru'},[ic,h('span',{class:'n'},['Soru Takibi',h('small',{text:'Çözdüğün sorular ve doğruluk'})]),ch]);
  after?after.after(row):list.append(row)}

/* ---------- ekleme kartı durumu ---------- */
const F={s:null,g:null,tp:'',c:0,w:0,b:0};
const OTH='Diğer';
/* ekleme kartındaki dersler: Paragraf, Türkçe'nin hemen yanında (Türkçe yoksa Diğer'de); Genel her zaman Diğer'de */
function qSubs(){const v=visible().map(s=>({id:s.id,n:s.n,g:s.g}));const i=v.findIndex(x=>x.id==='tr'||x.id==='kptr');
  const par={id:'paragraf',n:'Paragraf',g:i>=0?v[i].g:OTH};if(i>=0)v.splice(i+1,0,par);else v.push(par);v.push({id:'',n:'Genel',g:OTH});return v}
let pre=null;   /* kronometreden gelince seçili ders */
window.soruAc=s=>{pre=s;go('soru')};

function stepper(k,label,cls){
  const v=h('input',{type:'number',min:'0',max:'500',inputmode:'numeric',value:String(F[k]),'aria-label':label});
  v.oninput=()=>{F[k]=Math.max(0,Math.min(500,parseInt(v.value)||0));live()};
  const bump=d=>{F[k]=Math.max(0,Math.min(500,F[k]+d));v.value=F[k];live();if(!RM)v.animate([{transform:'scale(1.15)'},{transform:'none'}],{duration:220,easing:'cubic-bezier(.34,1.42,.64,1)'})};
  return h('div',{class:'sq-st '+cls},[h('span',{class:'sq-l',text:label}),h('div',{class:'sq-ctl'},[h('button',{type:'button','aria-label':label+' azalt',text:'−',onclick:()=>bump(-1)}),v,h('button',{type:'button','aria-label':label+' artır',text:'+',onclick:()=>bump(1)})]),
    h('div',{class:'sq-q'},[5,10].map(n=>h('button',{type:'button',text:'+'+n,onclick:()=>bump(n)})))])}
let liveEl=null;
function live(){if(!liveEl)return;const n=F.c+F.w+F.b;liveEl.textContent=n?n+' soru · net '+fnet(net(F.c,F.w))+(n?' · %'+Math.round(F.c/n*100)+' doğru':''):'Doğru, yanlış ve boş sayılarını gir'}
let lastG=null;
function drawAdd(){
  const box=$('#sq-add'),subs=qSubs();if(pre!=null&&subs.some(x=>x.id===pre)){F.s=pre;F.tp=''}pre=null;
  if(F.s===null||!subs.some(x=>x.id===F.s)){F.s=(subs[0]||{id:''}).id;F.tp=''}
  const groups=[...new Set(subs.map(x=>x.g))];const curG=(subs.find(x=>x.id===F.s)||{}).g;if(!F.g||!groups.includes(F.g))F.g=curG||groups[0];
  /* sekmeler: TYT / AYT / YDT / KPSS / Derslerim / Diğer — seçilen türün dersleri listelenir */
  const tabs=h('div',{class:'sq-tabs',role:'tablist'},groups.map(g=>h('button',{type:'button',role:'tab','aria-selected':String(g===F.g),class:g===F.g?'on':'',text:g,onclick:()=>{if(F.g===g)return;F.g=g;const f=subs.find(x=>x.g===g);if(f&&curG!==g){F.s=f.id;F.tp=''}drawAdd()}})));
  const list=subs.filter(x=>x.g===F.g);
  const fresh=lastG!==F.g;lastG=F.g;
  const chips=h('div',{class:'dsel-grid sq-grid',role:'listbox','aria-label':'Ders seç'},list.map((x,i)=>{const on=x.id===F.s,w=x.n.split(/[\s-]+/),ab=w.length>1&&/^\d$/.test(w[1])?w[0].slice(0,2)+w[1]:w[0].slice(0,2);
    return h('button',{type:'button',role:'option','aria-selected':String(on),class:'dsel-t'+(on?' on':'')+(fresh?' dsel-in':''),style:'--c:'+qcol(x.id)+';--i:'+i,onclick:()=>{if(on)return;F.s=x.id;F.tp='';drawAdd()}},[h('span',{class:'dsel-ab',text:ab}),h('span',{class:'dsel-n',text:x.n}),h('i',{class:'dsel-ck'})])}));
  /* konu (isteğe bağlı): analizde ders + konu birlikte görünür */
  const sb=SUBJ.find(x=>x.id===F.s),tpBox=h('div',{class:'sq-tp'});
  if(sb&&sb.t.length){const sel=h('select',{'aria-label':'Konu'},[h('option',{value:'',text:'Konu seç (isteğe bağlı)'}),...sb.t.map((n,i)=>h('option',{value:sb.id+'.'+i,text:n}))]);sel.value=F.tp||'';sel.onchange=()=>{F.tp=sel.value};
    tpBox.append(h('span',{text:'Konu'}),sel)}else tpBox.hidden=true;
  liveEl=h('div',{class:'sq-live'});
  const saveB=h('button',{type:'button',class:'btn sq-save',text:'Kaydet',onclick:add});
  box.replaceChildren(h('div',{class:'sq-h'},[h('b',{text:'Soru ekle'}),h('small',{text:'Türü ve dersi seç'})]),tabs,chips,tpBox,
    h('div',{class:'sq-steps'},[stepper('c','Doğru','ok'),stepper('w','Yanlış','no'),stepper('b','Boş','bl')]),liveEl,saveB);
  live()}
function add(){
  const n=F.c+F.w+F.b;if(!n)return toast('Önce soru sayılarını gir');
  const before=sum(qs().filter(e=>e.d===today())),b0=before.c+before.w+before.b;
  const rec={i:'q'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:today(),s:F.s||'',c:F.c,w:F.w,b:F.b,t:Date.now()};if(F.tp&&F.tp.split('.')[0]===F.s)rec.tp=F.tp;
  qs().push(rec);setTimeout(()=>{try{if(typeof frPub==='function')frPub()}catch(e){}},400);
  if(S.qs.length>1500)S.qs=S.qs.slice(-1500);
  touch();save();toast('+'+n+' soru eklendi ✓');
  const after=b0+n;F.c=F.w=F.b=0;draw();
  if(b0<QG()&&after>=QG())party();
}
function party(){toast('Günlük soru hedefi tamam 🎉');if(RM)return;const H=$('#sq-hero'),r=H.getBoundingClientRect(),C=['#d6f43c','#fff','#5cf0a6','#8fd3ff','#ffb347'];
  for(let i=0;i<36;i++){const p=h('i',{class:'kt-sp'}),a=-Math.PI/2+(Math.random()-.5)*2.4,d=110+Math.random()*170,s=5+Math.random()*7;p.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;width:'+s+'px;height:'+s+'px;background:'+C[i%5];document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+(Math.sin(a)*d+130)+'px)) rotate('+(Math.random()*600)+'deg)',opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>p.remove())}}

/* ---------- özet kartı ---------- */
function drawHero(){
  const t=sum(qs().filter(e=>e.d===today())),n=t.c+t.w+t.b,g=QG(),p=Math.min(100,Math.round(n/g*100)),acc=n?Math.round(t.c/n*100):0;
  const ring=h('div',{class:'sq-ring',style:'--kp:'+p},h('b',{text:'%'+p}));
  const gm=h('button',{type:'button',text:'−','aria-label':'Hedefi azalt',onclick:()=>{S.qg=Math.max(10,g-10);save();drawHero()}}),gp=h('button',{type:'button',text:'+','aria-label':'Hedefi artır',onclick:()=>{S.qg=Math.min(1000,g+10);save();drawHero()}});
  $('#sq-hero').replaceChildren(h('div',{class:'sq-top'},[h('div',{},[h('small',{text:'Bugün'}),h('div',{class:'sq-big',text:n+' soru'}),h('div',{class:'sq-s',text:n?'%'+acc+' doğru · net '+fnet(net(t.c,t.w)):'Bugün henüz soru girmedin'})]),ring]),
    h('div',{class:'sq-cnt'},[['Doğru',t.c,'ok'],['Yanlış',t.w,'no'],['Boş',t.b,'bl']].map(([l,v,c])=>h('div',{class:c},[h('b',{text:String(v)}),h('small',{text:l})]))),
    h('div',{class:'sq-goal'},[h('span',{text:'Günlük hedef'}),h('div',{},[gm,h('b',{text:g+' soru'}),gp])]),
    (()=>{const a=sum(qs()),an=a.c+a.w+a.b;return h('div',{class:'sq-all'},[h('span',{text:'Toplam çözülen'}),h('b',{text:an.toLocaleString('tr')+' soru'}),h('small',{text:an?'%'+Math.round(a.c/an*100)+' doğru · net '+fnet(net(a.c,a.w)):'henüz kayıt yok'})])})())}

/* ---------- son 7 gün ---------- */
function drawWeek(){
  const ds=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);ds.push(d.toLocaleDateString('sv'))}
  const v=ds.map(k=>sum(qs().filter(e=>e.d===k))),mx=Math.max(QG(),...v.map(x=>x.c+x.w+x.b),1);
  const all=v.reduce((a,x)=>a+x.c+x.w+x.b,0),cc=v.reduce((a,x)=>a+x.c,0);
  $('#sq-week').replaceChildren(h('div',{class:'sq-wh'},[h('b',{text:all+' soru'}),h('small',{text:all?'%'+Math.round(cc/all*100)+' doğru · günde ort. '+Math.round(all/7):'Bu hafta kayıt yok'})]),
    h('div',{class:'sq-bars'},v.map((x,i)=>{const n=x.c+x.w+x.b;return h('div',{class:'sq-col'+(i===6?' now':''),title:n+' soru'},[h('em',{text:n||''}),h('div',{class:'sq-stk',style:'height:'+Math.round(n/mx*100)+'%'},[h('i',{class:'ok',style:'flex:'+x.c}),h('i',{class:'no',style:'flex:'+x.w}),h('i',{class:'bl',style:'flex:'+x.b})]),h('span',{text:new Date(ds[i]+'T12:00').toLocaleDateString('tr',{weekday:'short'})})])})),
    h('div',{class:'sq-key'},[['ok','Doğru'],['no','Yanlış'],['bl','Boş']].map(([c,l])=>h('span',{},[h('i',{class:c}),l]))))}

/* ---------- derslere göre ---------- */
let SUBALL=false,LOGOPEN=null,LOGALL=false;
function drawSub(){
  const from=(()=>{const d=new Date();d.setDate(d.getDate()-29);return d.toLocaleDateString('sv')})(),per={};
  qs().filter(e=>e.d>=from).forEach(e=>{const k=e.s||'';(per[k]=per[k]||{c:0,w:0,b:0});per[k].c+=e.c;per[k].w+=e.w;per[k].b+=e.b});
  const rows=Object.entries(per).map(([k,x])=>({k,n:x.c+x.w+x.b,a:(x.c+x.w+x.b)?x.c/(x.c+x.w+x.b):0,net:net(x.c,x.w),...x})).filter(x=>x.n).sort((a,b)=>a.a-b.a);
  const box=$('#sq-sub');
  if(!rows.length){box.replaceChildren(h('div',{class:'card empty',text:'Soru ekledikçe hangi derste ne kadar isabetli olduğunu burada göreceksin.'}));return}
  /* konulara göre (konu seçilerek girilen kayıtlar) */
  const pt={};qs().filter(e=>e.d>=from&&e.tp&&tpN(e.tp)).forEach(e=>{const o=(pt[e.tp]=pt[e.tp]||{s:e.s,c:0,w:0,b:0});o.c+=e.c;o.w+=e.w;o.b+=e.b});
  const trows=Object.entries(pt).map(([k,x])=>{const n=x.c+x.w+x.b;return{k,s:x.s,n,a:n?x.c/n:0,net:net(x.c,x.w)}}).filter(x=>x.n).sort((a,b)=>a.a-b.a||b.n-a.n);
  const weakT=trows.find(x=>x.n>=8&&x.a<.75),weak=rows.find(x=>x.n>=10);
  const tip=weakT?['Üzerine gitmen gereken konu: '+tpN(weakT.k),nm(weakT.s)+' · %'+Math.round(weakT.a*100)+' doğru. Konu özetine dön, sonra bu konudan 10-15 soru daha çöz.']
    :weak&&rows.length>1?['En çok zorlandığın ders: '+nm(weak.k),'%'+Math.round(weak.a*100)+' doğru. Soru girerken konuyu da seçersen hangi konuda takıldığını gösteririz.']:null;
  const bar=(pa)=>{const cl=pa<60?'lo':pa<75?'md':'hi';return h('div',{class:'sq-acc '+cl},[h('div',{class:'sq-ab'},h('i',{style:'width:'+pa+'%'})),h('b',{text:'%'+pa})])};
  const tipEl=tip?h('div',{class:'sq-tip'},[h('span',{class:'sq-tip-i'}),h('div',{},[h('b',{text:tip[0]}),h('small',{text:tip[1]})])]):null;
  if(tipEl)tipEl.firstChild.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 00-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0012 3z"/></svg>';
  box.replaceChildren(...(tipEl?[tipEl]:[]),
    /* ilk 5 ders (en zayıftan), kalanı "Tümünü gör" ile */
    (()=>{const L=h('div',{class:'card sq-list'+(SUBALL?' all':'')},rows.map(x=>h('div',{class:'sq-r'},[h('i',{class:'sq-dot',style:'background:'+qcol(x.k)}),
      h('div',{class:'sq-rn'},[h('b',{text:nm(x.k)}),h('small',{text:x.n+' soru · net '+fnet(x.net)})]),bar(Math.round(x.a*100))])));
      if(rows.length>5){const t=()=>SUBALL?'Daha az göster':'Tümünü gör ('+rows.length+' ders)';const b=h('button',{type:'button',class:'sq-all-b',text:t(),onclick:()=>{SUBALL=!SUBALL;L.classList.toggle('all',SUBALL);b.textContent=t()}});L.append(b)}
      return L})(),
    ...(trows.length?[h('div',{class:'gl',style:'margin-top:16px',text:'Konulara göre · zayıftan güçlüye'}),
      h('div',{class:'card sq-list'},trows.slice(0,12).map(x=>h('div',{class:'sq-r'},[h('i',{class:'sq-dot',style:'background:'+qcol(x.s)}),
        h('div',{class:'sq-rn'},[h('b',{text:tpN(x.k)}),h('small',{text:nm(x.s)+' · '+x.n+' soru · net '+fnet(x.net)})]),bar(Math.round(x.a*100))])))]
      :[h('div',{class:'mut sm',style:'padding:10px 4px',text:'İpucu: soru eklerken konuyu da seçersen burada konu konu doğruluk oranını görürsün.'})]))}

/* ---------- son kayıtlar ---------- */
function drawLog(){
  const l=[...qs()].sort((a,b)=>b.t-a.t).slice(0,40),box=$('#sq-log');
  if(!l.length){box.replaceChildren(h('div',{class:'empty',text:'Henüz kayıt yok.'}));return}
  /* gün gün gruplar: en yeni gün açık, diğerleri dokununca açılır; silmek için kayda dokun */
  const days=[];l.forEach(e=>{let g=days.find(x=>x.d===e.d);if(!g){g={d:e.d,es:[]};days.push(g)}g.es.push(e)});
  if(!LOGOPEN)LOGOPEN=new Set([days[0].d]);
  const dl=d=>{const t=today();return d===t?'Bugün':d===addD(t,-1)?'Dün':new Date(d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',weekday:'short'})};
  const chev='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const shown=LOGALL?days:days.slice(0,5);
  box.replaceChildren(...shown.map(g=>{const n=g.es.reduce((a,e)=>a+tot(e),0),c=g.es.reduce((a,e)=>a+e.c,0),w=g.es.reduce((a,e)=>a+e.w,0),open=LOGOPEN.has(g.d);
    const hd=h('button',{type:'button',class:'ss-dh','aria-expanded':String(open)},[h('b',{text:dl(g.d)}),h('span',{text:g.es.length+' kayıt · '+n+' soru'}),h('em',{text:'net '+fnet(net(c,w))}),h('i',{class:'ss-chev'})]);hd.lastChild.innerHTML=chev;
    const list=h('div',{class:'grp'},g.es.map(e=>h('button',{type:'button',class:'row sq-li',onclick:()=>logMenu(e)},[h('i',{class:'sq-dot',style:'background:'+qcol(e.s)}),h('span',{class:'n'},[lbl(e),h('small',{text:tot(e)+' soru · D'+e.c+' Y'+e.w+' B'+e.b})]),h('b',{class:'sq-net',text:'net '+fnet(net(e.c,e.w))})])));
    const sec=h('section',{class:'ss-day'+(open?'':' ss-col')},[hd,list]);
    hd.onclick=()=>{const cl=sec.classList.toggle('ss-col');hd.setAttribute('aria-expanded',String(!cl));cl?LOGOPEN.delete(g.d):LOGOPEN.add(g.d)};
    return sec}),...(days.length>5?[h('button',{type:'button',class:'sq-all-b sq-old',text:LOGALL?'Daha az göster':'Daha eski kayıtlar ('+(days.length-5)+' gün)',onclick:()=>{LOGALL=!LOGALL;drawLog()}})]:[]),h('div',{class:'mut sm',style:'padding:8px 4px',text:'Silmek için bir kayda dokun.'}))}
function logMenu(e){openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:lbl(e)+' · '+tot(e)+' soru (D'+e.c+' Y'+e.w+' B'+e.b+'). Bu kayıt silinsin mi?'}),
  h('button',{class:'ab red',text:'Kaydı sil',onclick:()=>{c();S.qs=qs().filter(x=>x.i!==e.i);save();draw();toast('Kayıt silindi')}})]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}

/* ---------- soru sıralaması: en çok soru çözenler ----------
   Veri stats/{kullanıcı}.qd = {tarih: soru sayısı} (son 7 gün). Arkadaşlar zaten dinleniyor (ek okuma yok);
   "Herkes" bugünün ilk 30'unu tek sorguyla alır, 10 dakika önbellekte tutar. */
const RK={sc:'fr',pd:'d',all:null,ts:0,busy:false};
/* 3 günlük dönemler: her 3 günde bir sıralama sıfırlanır (gün sayısı 3'e bölünerek, herkes için aynı takvim) */
const dnum=d=>Math.floor(Date.parse(d+'T12:00:00Z')/864e5);
const per=()=>{const t=today(),off=((dnum(t)%3)+3)%3,start=addD(t,-off);return {start,end:addD(start,2),days:[0,1,2].map(i=>addD(start,i)).filter(d=>d<=t)}};
const perLeft=()=>{const e=new Date(per().end+'T23:59:59'),ms=Math.max(0,e-Date.now()),dd=Math.floor(ms/864e5),hh=Math.floor(ms%864e5/36e5);return dd?dd+' gün '+hh+' sa':hh?hh+' sa':'1 saatten az'};
const qdOf=(s,pd)=>{const q=(s&&s.qd)||{};if(pd==='d')return +q[today()]||0;return per().days.reduce((n,d)=>n+(+q[d]||0),0)};
const myQd=()=>{const o={};(S.qs||[]).forEach(e=>{o[e.d]=(o[e.d]||0)+tot(e)});return {qd:o}};
async function rkLoad(){
  if(RK.busy||typeof db==='undefined'||!auth||!auth.currentUser)return;RK.busy=true;
  /* dönemin geçen her günü için o günün ilk 20'si (en fazla 3 sorgu); kişiler birleşip dönem toplamına göre sıralanır */
  try{const ds=[today()],seen={};
    const qs=await Promise.all(ds.map(d=>db.collection('stats').orderBy(new firebase.firestore.FieldPath('qd',d),'desc').limit(20).get()));
    qs.forEach(q=>q.docs.forEach(x=>{seen[x.id]=x.data()}));
    let l=Object.keys(seen).map(u=>({u,n:qdOf(seen[u],'d')})).filter(e=>e.n>0&&e.u!==me()&&!(FR.blk||{})[e.u]&&!lbHide(e.u)).sort((a,b)=>b.n-a.n).slice(0,30);
    const fs=typeof friends==='function'?friends():[];
    await Promise.all(l.map(async e=>{if(FR.prof[e.u])return;try{const p=await getC(db.collection('profiles').doc(e.u),'p.'+e.u);if(p.exists)FR.prof[e.u]=p.data()}catch(x){}}));
    RK.all=l.filter(e=>fs.includes(e.u)||!(FR.prof[e.u]||{}).priv).slice(0,20);RK.err=0}
  catch(e){RK.all=RK.all||[];RK.err=1}
  RK.ts=Date.now();RK.busy=false;if(location.hash==='#siralama')drawRank()}
function drawRank(){
  const box=$('#sq-rank');if(!box)return;
  RK.pd='d';
  const seg=(v,opts,key)=>h('div',{class:'sq-rk-seg'},opts.map(([k,t])=>h('button',{type:'button',class:RK[key]===k?'on':'',text:t,onclick:()=>{RK[key]=k;drawRank()}})));
  const P=per(),fmt=d=>new Date(d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'short'});
  const head=h('div',{class:'sq-rk-head'},[seg(RK.sc,[['fr','Arkadaşlar'],['all','Herkes']],'sc'),h('span',{class:'sq-rk-note',text:'Bugün'})]);
  const season=h('div',{class:'sq-rk-ssn'},[h('span',{text:RK.pd==='d'?'Bugünün sıralaması':'Dönem: '+fmt(P.start)+' – '+fmt(P.end)}),RK.pd==='d'?'':h('b',{text:'Bitişe '+perLeft()})]);
  let fs=[];try{fs=friends()}catch(e){}
  const mine={u:me(),n:qdOf(myQd(),RK.pd),me:1};
  let rows;
  if(RK.sc==='all'){if(!RK.all||Date.now()-RK.ts>600000)rkLoad();rows=[...(RK.all||[])];if(mine.n)rows.push(mine)}
  else rows=[mine,...fs.filter(o=>!lbHide(o)).map(o=>({u:o,n:qdOf(FR.stats[o],RK.pd)}))];
  rows=rows.sort((a,b)=>b.n-a.n);
  const mx=Math.max(1,...rows.map(r=>r.n));
  let body;
  if(RK.sc==='all'&&!RK.all)body=h('div',{class:'empty',text:'Yükleniyor…'});
  else if(!rows.some(r=>r.n))body=h('div',{class:'empty',text:RK.sc==='fr'&&!fs.length?'Arkadaş ekleyince burada yarışırsınız. Şimdilik ilk kaydı sen gir!':'Henüz soru giren yok. İlk sen ol!'});
  else{let r=0;body=h('div',{class:'sq-rk-list'},rows.filter(x=>x.n||x.me).slice(0,20).map((x,i)=>{const act=x.n>0;if(act)r++;
    let nmx='';try{nmx=(FR.prof[x.u]||{}).name||dec(x.u)}catch(e){nmx=x.u}
    const row=h('button',{type:'button',class:'sq-rk-row'+(x.me?' me':'')+(act&&r<=3?' p'+r:''),style:'--w:'+Math.round(x.n/mx*100)+'%;--i:'+i,onclick:()=>{if(!x.me&&typeof profileSheet==='function')profileSheet(x.u)}},[
      h('span',{class:'sq-rk-no',text:act?String(r):'–'}),
      (()=>{try{return avatar(x.u,34,false)}catch(e){return h('span')}})(),
      h('span',{class:'sq-rk-n'},[h('b',{text:nmx+(x.me?' (sen)':'')}),h('i',{class:'sq-rk-bar'})]),
      h('b',{class:'sq-rk-v',text:act?x.n.toLocaleString('tr'):'—'}),h('small',{text:'soru'})]);
    return row}))}
  const sumAll=rows.reduce((a,x)=>a+x.n,0);
  const totl=h('div',{class:'sq-rk-tot'},[h('div',{},[h('small',{text:RK.pd==='d'?'Bugün senin':'Bu dönem senin'}),h('b',{text:mine.n.toLocaleString('tr')+' soru'})]),h('div',{},[h('small',{text:'Listedekilerin toplamı'}),h('b',{text:sumAll.toLocaleString('tr')+' soru'})])]);
  box.replaceChildren(head,season,totl,body,h('div',{class:'mut sm sq-rk-ft',text:(RK.sc==='all'?'Bugün en çok soru girenler. Gizli hesaplar listede görünmez. ':'Sorular sayfasına girdiğin sorular sayılır. ')+'Sıralama her gece sıfırlanır.'}))}

function draw(){if(!S)return;drawHero();drawAdd();drawWeek();drawSub();drawLog()}
/* ---------- Günlük Sıralama sayfası: "Çalışma süresi | Soru" anahtarı; soru sıralaması burada, günlük ---------- */
let LB='m';
function lbMount(){const pgS=$('#p-siralama'),inn=pgS&&pgS.querySelector('.in'),dl=$('#dl-list');if(!inn||!dl||inn.querySelector('.lb-sw'))return!!(inn&&inn.querySelector('.lb-sw'));
  const box=h('section',{class:'sq-rank',id:'sq-rank',hidden:true});dl.after(box);
  const sw=h('div',{class:'duo lb-sw',role:'tablist',style:'--i:0;--n:2'},[h('i',{class:'duo-ind','aria-hidden':'true'}),
    ...[['m','Çalışma süresi'],['q','Soru']].map(([k,t],j)=>h('button',{type:'button',role:'tab',class:j?'':'on','data-k':k,onclick:()=>lbSet(k)},[h('span',{text:t})]))]);
  const lt=inn.querySelector(':scope>h1.lt');if(lt)lt.after(sw);else inn.prepend(sw);
  /* telefonda sağa-sola kaydırarak da geçilir */
  let x0=0,y0=0,on=false;pgS.addEventListener('touchstart',e=>{on=e.touches.length===1;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  pgS.addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)lbSet(dx<0?'q':'m')},{passive:true});
  return true}
function lbSet(k){if(k===LB)return;const d=k==='q'?1:-1;LB=k;const sw=$('#p-siralama .lb-sw'),box=$('#sq-rank'),dl=$('#dl-list');if(!sw)return;
  sw.style.setProperty('--i',k==='q'?1:0);sw.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  const show=k==='q'?box:dl,hide=k==='q'?dl:box;hide.hidden=true;show.hidden=false;
  if(k==='q')try{drawRank()}catch(e){console.warn('Soru sıralaması',e)}
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)show.animate([{transform:'translateX('+(d*28)+'px)',opacity:0},{transform:'none',opacity:1}],{duration:340,easing:'cubic-bezier(.2,.9,.25,1)'})}
{const t=setInterval(()=>{if(lbMount())clearInterval(t)},400)}
addEventListener('hashchange',()=>{if(location.hash==='#siralama'){lbMount();if(LB==='q')try{drawRank()}catch(e){}}});
addEventListener('hashchange',()=>{if(location.hash==='#soru')draw()});

/* ---------- kronometre bitince: "soru çözdün mü?" ---------- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#tgo');if(!b||!S||!S.run)return;
  const mins=((S.pa||Date.now())-S.run)/60000,sid=S.rs||'';if(mins<10)return;
  setTimeout(()=>{if(S.run)return;const old=document.querySelector('.sq-nudge');if(old)old.remove();
    const x=h('div',{class:'sq-nudge',role:'status'},[h('span',{text:'📝'}),h('div',{},[h('b',{text:'Bu oturumda soru çözdün mü?'}),h('small',{text:nm(sid)+' için hemen ekleyebilirsin'})]),
      h('button',{type:'button',class:'go',text:'Ekle',onclick:()=>{x.remove();soruAc(sid)}}),h('button',{type:'button',class:'x','aria-label':'Kapat',text:'×',onclick:()=>x.remove()})]);
    document.body.append(x);setTimeout(()=>{if(x.isConnected){x.classList.add('bye');setTimeout(()=>x.remove(),400)}},9000)},250)},true);
})();
