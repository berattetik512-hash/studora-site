/* Studora: ana ekran düzenleme, haftalık özet kartı, tahmini puan hesaplayıcı */
(()=>{
const home=$('#p-home .in'),apk=$('#apk-card'),DAY=864e5;
const css=document.createElement('style');
css.textContent='.hm-off{display:none!important}.hm-dim{opacity:.55}.hm-editing .hm-edit{display:none}.hm-editing .hm-it{position:relative;outline:2px dashed var(--ring);outline-offset:2px;user-select:none;-webkit-user-select:none}.hm-ctl{position:absolute;top:6px;right:6px;z-index:6;display:flex;gap:6px}.hm-ctl>span{min-width:34px;height:30px;padding:0 10px;border-radius:99px;display:flex;align-items:center;justify-content:center;background:var(--bg);color:var(--ink);border:1px solid var(--sep);font:700 13px/1 var(--f-ui);box-shadow:0 2px 8px rgba(10,8,30,.2);cursor:pointer}.hm-grab{touch-action:none;cursor:grab;font-size:17px!important}.hm-drag{z-index:20!important;transition:none!important;box-shadow:0 14px 34px rgba(10,8,30,.4)!important}.hm-bar{position:sticky;top:8px;z-index:30;display:flex;align-items:center;gap:8px;margin:8px 0;padding:10px 12px;border-radius:16px;background:var(--card);border:var(--edge);box-shadow:0 8px 24px rgba(10,8,30,.25)}.hm-bar .hm-t{flex:1;font-size:13px}.hm-edit{display:block;margin:16px auto 4px}.hm-r{display:flex;align-items:center;gap:8px}.hm-r .n{flex:1;min-width:0}.hm-r .qc{min-width:38px}.hm-r.x .n{opacity:.45}.wk{padding:18px;color:#fff;background:linear-gradient(135deg,#5e5ce6,#bf5af2)}.wk .g{display:flex;gap:8px;margin:12px 0}.wk .g div{flex:1;background:#ffffff26;border-radius:12px;padding:10px;text-align:center}.wk .g b{display:block;font-size:18px}.wk .g small{font-size:12px;opacity:.9}.wk button{width:100%;text-align:center;padding:11px;border-radius:12px;background:#fff;color:#3c3ab8;font-weight:700}';
document.head.append(css);

/* ---------- Ana ekran düzeni (S.home = {b:[bölüm sırası], r:[satır sırası], off:[gizlenenler]}) ---------- */
const BLOCKS=[['bugun','Bugün kartı',()=>home.querySelector(':scope>.td')],['toplam','Toplam çalışma',()=>home.querySelector(':scope>button.card[data-g="calisma"]')],['sayac','Sınav geri sayımı',()=>home.querySelector(':scope>button.card[data-g="sayac"]')],['seri','Gün serisi',()=>home.querySelector(':scope>.fire')],['ozet','İstatistik kutuları',()=>$('#stats')]];
const list=()=>home.querySelector('.row[data-g="konu"]').parentNode;
const rows=()=>[...list().querySelectorAll(':scope>.row')];
/* Çalışma Odası satırında data-g yok; anahtar olarak adı kullanılır */
const key=r=>r.dataset.g||r.querySelector('.n').firstChild.textContent.trim();
const rank=(saved,k)=>{const i=(saved||[]).indexOf(k);return i<0?(k==='bugun'?-2:k==='toplam'?-1:999):i};   /* yeni kartlar eski kayıtlı düzende de en üstte başlar */
const cfg=()=>(S&&S.home)||{};
let baseRows=null;
const orderedBlocks=()=>[...BLOCKS].sort((a,b)=>rank(cfg().b,a[0])-rank(cfg().b,b[0]));
const orderedRows=()=>{if(!baseRows)baseRows=rows().map(key);const all=rows();return all.sort((a,b)=>rank(cfg().r,key(a))-rank(cfg().r,key(b))||rank(baseRows,key(a))-rank(baseRows,key(b)))};
let ED=false,chg=0,D=null;
const mark=(e,o)=>{e.classList.toggle('hm-off',o&&!ED);e.classList.toggle('hm-dim',o&&ED)};
function applyHome(){
  const off=cfg().off||[],anchor=$('#wk-card')||apk;
  orderedBlocks().forEach(([k,,get])=>{const e=get();if(!e)return;mark(e,off.includes('b:'+k));anchor.before(e)});
  const L=list();orderedRows().forEach(r=>{mark(r,off.includes(key(r)));L.append(r)});
  if(ED)decorate();
}

/* ---------- Ana ekranda sürükle-bırak düzenleme: kartlar kendi aralarında, satırlar kendi aralarında yer değiştirir ---------- */
const blocks=()=>BLOCKS.map(b=>b[2]()).filter(Boolean).sort((a,b)=>a.compareDocumentPosition(b)&4?-1:1);
const itemsOf=el=>el.matches('.row')?rows():blocks();
const offKey=el=>el.matches('.row')?key(el):'b:'+BLOCKS.find(b=>b[2]()===el)[0];
function decorate(){
  [...blocks(),...rows()].forEach(el=>{
    el.classList.add('hm-it');
    let c=el.querySelector(':scope>.hm-ctl');
    if(!c){c=h('span',{class:'hm-ctl'},[h('span',{class:'hm-grab',role:'button','aria-label':'Sürükle',title:'Sürükleyerek taşı',text:'⠿'}),h('span',{class:'hm-hide',role:'button'})]);el.append(c)}
    const hd=el.classList.contains('hm-dim'),hb=c.querySelector('.hm-hide');hb.innerHTML=hd?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 10.6a2 2 0 002.8 2.8M9.9 5.2A9.7 9.7 0 0112 5c6.4 0 10 7 10 7a17.6 17.6 0 01-3.2 4.1M6.6 6.6C3.9 8.3 2 12 2 12s3.6 7 10 7a9.6 9.6 0 005.4-1.6"/></svg>':'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';hb.setAttribute('aria-label',hd?'Göster':'Gizle');hb.title=hd?'Göster':'Gizle';
  });
}
const bar=h('div',{class:'hm-bar'},[h('span',{class:'hm-t'},[h('b',{text:'Ana ekranı düzenle'}),h('small',{text:'⠿ ile sürükle · göz ile gizle / göster'})]),
  h('button',{type:'button',class:'qc',text:'Varsayılan',onclick:()=>{delete S.home;chg=1;applyHome()}}),
  h('button',{type:'button',class:'qc',text:'Tamam',onclick:()=>stopEdit()})]);
function startEdit(){if(!S||ED)return;ED=true;home.classList.add('hm-editing');home.prepend(bar);applyHome()}
function stopEdit(){
  if(!ED)return;finish();ED=false;home.classList.remove('hm-editing');bar.remove();
  home.querySelectorAll('.hm-ctl').forEach(x=>x.remove());home.querySelectorAll('.hm-it').forEach(x=>x.classList.remove('hm-it'));
  applyHome();if(chg){chg=0;save();toast('Ana ekran kaydedildi')}
}
function move(){
  if(!D)return;const el=D.el;el.style.transform='';
  const all=itemsOf(el).filter(x=>x!==el&&x.offsetParent!==null);
  if(all.length){
    const rs=all.map(x=>x.getBoundingClientRect()),grid=rs.some(r=>Math.abs(r.left-rs[0].left)>6);
    const at=rs.findIndex(r=>grid?(D.y<r.top||(D.y<=r.bottom&&D.x<r.left+r.width/2)):D.y<r.top+r.height/2);
    if(at>=0){if(el.nextElementSibling!==all[at])all[at].before(el)}else{const l=all[all.length-1];if(l.nextElementSibling!==el)l.after(el)}
  }
  const r=el.getBoundingClientRect();
  el.style.transform='translate('+Math.round(D.x-D.ox-r.left)+'px,'+Math.round(D.y-D.oy-r.top)+'px)';
}
function finish(){
  if(!D)return;const d=D;D=null;clearInterval(d.t);
  d.el.style.transform='';d.el.classList.remove('hm-drag');
  try{home.releasePointerCapture(d.id)}catch(e){}
  const p=d.el.matches('.row')?{r:rows().map(key)}:{b:blocks().map(x=>BLOCKS.find(b=>b[2]()===x)[0])};
  S.home=Object.assign({},cfg(),p);chg=1;applyHome();
}
home.addEventListener('pointerdown',e=>{
  if(!ED||D||e.button>0)return;const g=e.target.closest&&e.target.closest('.hm-grab');if(!g)return;
  e.preventDefault();e.stopPropagation();
  const el=g.closest('.hm-it'),r=el.getBoundingClientRect();
  D={el,id:e.pointerId,ox:e.clientX-r.left,oy:e.clientY-r.top,x:e.clientX,y:e.clientY};
  try{home.setPointerCapture(e.pointerId)}catch(x){}
  el.classList.add('hm-drag');
  D.t=setInterval(()=>{if(!D)return;const sc=$('#p-home');if(D.y<90)sc.scrollTop-=14;else if(D.y>innerHeight-90)sc.scrollTop+=14;else return;move()},16);   /* kenara yaklaşınca sayfa kayar */
  move();
},true);
home.addEventListener('pointermove',e=>{if(D&&e.pointerId===D.id){D.x=e.clientX;D.y=e.clientY;move()}});
['pointerup','pointercancel','lostpointercapture'].forEach(t=>home.addEventListener(t,e=>{if(D&&e.pointerId===D.id)finish()}));
/* Düzenleme açıkken kartlara/satırlara basmak sayfa açmaz; yalnızca Gizle/Göster ve üstteki çubuk çalışır */
home.addEventListener('click',e=>{
  if(!ED)return;const t=e.target,hd=t.closest&&t.closest('.hm-hide');
  if(hd){e.preventDefault();e.stopPropagation();const el=hd.closest('.hm-it'),k=offKey(el),o=cfg().off||[];S.home=Object.assign({},cfg(),{off:o.includes(k)?o.filter(x=>x!==k):[...o,k]});chg=1;applyHome();return}
  if(t.closest&&t.closest('.hm-bar'))return;
  e.preventDefault();e.stopPropagation();
},true);
setInterval(()=>{if(ED&&(!S||$('#p-home').classList.contains('hide')))stopEdit()},1000);   /* başka sayfaya geçilirse düzenleme kapanır ve kaydedilir */
list().after(h('button',{type:'button',class:'qc hm-edit',onclick:startEdit},[h('span',{text:'✏️'}),document.createTextNode('Ana ekranı düzenle')]));

/* ---------- Haftalık özet: 7 günde bir çıkar, 24 saat kalır (S.wk = {a:başlangıç, s:son gösterim}) ---------- */
function weekData(s){const base=new Date(s).toLocaleDateString('sv');let min=0,top=0;
  for(let i=1;i<=7;i++){const k=addD(base,-i);min+=S.days[k]||0;top+=((S.tdn||{})[k]||[]).length}
  return {min,top,seri:streak(),from:addD(base,-7),to:addD(base,-1)}}
const dm=k=>new Date(k+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'long'});
function shareWeek(d){
  const c=document.createElement('canvas');c.width=1080;c.height=1080;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,1080,1080);
  g.addColorStop(0,'#5e5ce6');g.addColorStop(1,'#bf5af2');x.fillStyle=g;x.fillRect(0,0,1080,1080);x.fillStyle='#fff';x.textAlign='center';
  const t=(s,y,size,w)=>{x.font=(w||700)+' '+size+'px system-ui,sans-serif';x.fillText(s,540,y,1000)};
  t('Haftalık özetim',150,72,800);t(dm(d.from)+' – '+dm(d.to),220,38,500);
  [[fmtT(d.min),'çalışma süresi'],[String(d.top),'biten konu'],['🔥 '+d.seri,'günlük seri']].forEach(([v,l],i)=>{const y=360+i*200;t(v,y,100,800);t(l,y+56,36,500)});
  t('studora.com.tr',1020,36,600);
  c.toBlob(async b=>{if(!b)return toast('Görsel oluşturulamadı');const f=new File([b],'studora-hafta.png',{type:'image/png'});
    try{if(navigator.canShare&&navigator.canShare({files:[f]}))return await navigator.share({files:[f]})}catch(e){if(e.name==='AbortError')return}
    if(/; wv\)/.test(navigator.userAgent))return toast('Paylaşmak için ekran görüntüsü alabilirsin');
    const a=h('a',{href:URL.createObjectURL(b),download:f.name});document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000);toast('Görsel indirildi')},'image/png')}
window.shareWeek=shareWeek;
function weekly(){
  let el=$('#wk-card');const now=Date.now();
  /* test: adrese ?hafta=test eklenince kart hemen görünür, döngüye dokunmaz */
  const test=/[?&]hafta=test(&|$)/.test(location.search);
  if(!test&&!S.wk){S.wk={a:now,s:0};save()}
  let s=test?now:S.wk.s;
  if(!(s&&now-s<DAY)){if(now-(s||S.wk.a)>=7*DAY){s=S.wk.s=now;save()}else{if(el)el.remove();return}}
  const d=weekData(s),box=(v,l)=>h('div',{},[h('b',{text:v}),h('small',{text:l})]);
  const card=h('div',{class:'card wk mt',id:'wk-card'},[h('b',{text:'📊 Haftalık özetin'}),h('div',{style:'font-size:13px;opacity:.9',text:dm(d.from)+' – '+dm(d.to)}),
    h('div',{class:'g'},[box(fmtT(d.min),'çalışma'),box(String(d.top),'biten konu'),box('🔥 '+d.seri,'seri')]),h('button',{type:'button',text:'▶ Özetini aç',onclick:()=>openWrapped({from:d.from,to:d.to})})]);
  if(el)el.replaceWith(card);else apk.before(card);
}

/* ---------- Tahmini puan ---------- */
/* Yaklaşık katsayılar: ÖSYM her yıl standart puana göre hesaplar. [anahtar, ad, soru, dersler] */
const TYT=[['tr','Türkçe',40,['tr']],['sos','Sosyal',20,['tar','cog','fel','din']],['mat','Matematik',40,['mat','geo']],['fen','Fen',20,['fiz','kim','biy']]];
const AYT={amt:['Matematik',40,['amt','age']],afz:['Fizik',14,['afz']],akm:['Kimya',13,['akm']],aby:['Biyoloji',13,['aby']],aed:['Edebiyat',24,['aed']],at1:['Tarih-1',10,['at1']],ac1:['Coğrafya-1',6,['ac1']],at2:['Tarih-2',11,['at2']],ac2:['Coğrafya-2',11,['ac2']],fel:['Felsefe Grubu',12,['afe','amn','aps','aso']],adi:['Din Kültürü',6,['adi']],ydt:['Yabancı Dil',80,['ydt']]};
const K_TYT={tr:3.3,sos:3.4,mat:3.3,fen:3.4},K={y:['SAY',{amt:3,afz:2.85,akm:3.07,aby:3.07}],e:['EA',{amt:3,aed:3,at1:2.8,ac1:3.33}],s:['SÖZ',{aed:3,at1:2.8,ac1:3.33,at2:2.91,ac2:2.91,fel:3,adi:3.33}],d:['DİL',{ydt:3}]};
function lastNet(subs){const d=[...S.den].sort((a,b)=>b.d.localeCompare(a.d)||b.t-a.t).find(e=>subs.some(s=>e.r[s]));return d?Math.max(0,subs.reduce((a,s)=>a+(d.r[s]?d.r[s].d-d.r[s].y/4:0),0)):''}
function puan(){openSheet(close=>{
  const p=S.parts||[],trk=p.includes('ydt')?'d':p.includes('ayt')?S.track:'',typ=K[trk],ins={};
  const field=(key,name,max,val)=>{const i=h('input',{type:'number',inputmode:'decimal',min:0,max,step:.25,class:'nm',placeholder:'net','aria-label':name+' net'});i.value=val===''?'':Math.min(max,val);i.oninput=calc;ins[key]=[i,max];return h('div',{class:'row fr'},[h('span',{text:name+' ('+max+')'}),i])};
  const out=h('div',{class:'card',style:'text-align:center'});
  const tg=h('div',{class:'grp'},TYT.map(([k,n,m,s])=>field('t_'+k,n,m,lastNet(s))));
  const ag=typ?h('div',{class:'grp'},Object.keys(typ[1]).map(k=>field(k,AYT[k][0],AYT[k][1],lastNet(AYT[k][2])))):null;
  const dip=h('input',{type:'number',inputmode:'decimal',min:50,max:100,class:'nm',placeholder:'50-100','aria-label':'Diploma notu'});dip.value=S.dip||'';dip.oninput=()=>{calc()};
  const net=k=>{const[i,m]=ins[k];return Math.max(0,Math.min(m,+i.value||0))};
  function calc(){const t=TYT.reduce((a,[k])=>a+K_TYT[k]*net('t_'+k),0),n=+dip.value,obp=n>=50&&n<=100?n*.6:0;
    if(obp&&S.dip!==n){S.dip=n;save()}
    const line=(l,v)=>h('div',{style:'margin:6px 0'},[h('div',{class:'ey',text:l}),h('div',{class:'big',text:(v+obp).toLocaleString('tr-TR',{maximumFractionDigits:1})}),h('div',{class:'mut sm',text:obp?'yerleştirme puanı (ham '+v.toFixed(1)+')':'ham puan'})]);
    const a=[line('TYT',100+t)];if(typ)a.push(line(typ[0],100+t*.4+Object.entries(typ[1]).reduce((x,[k,c])=>x+c*net(k),0)));out.replaceChildren(...a)}
  calc();
  return [h('div',{style:'max-height:74vh;overflow:auto'},[h('div',{class:'gl',text:'TYT netleri'}),tg,...(ag?[h('div',{class:'gl',text:typ[0]+' netleri'}),ag]:[]),h('div',{class:'grp mt'},h('div',{class:'row fr'},[h('span',{text:'Diploma notu'}),dip])),h('div',{class:'mt'},out),
    h('div',{class:'mut sm',style:'padding:8px 4px',text:'Netler son denemenden dolduruldu, değiştirebilirsin. Sonuç yaklaşık katsayılarla hesaplanan bir tahmindir; gerçek puan ÖSYM’nin standart puan hesabına göre değişir. Sıralama tahmini içermez.'})]),h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})}
const pb=h('button',{type:'button',class:'btn mt',text:'🧮 Puan hesapla',onclick:puan});$('#anl').after(pb);

const rd=render;render=function(){rd();if(!S)return;try{weekly();applyHome();pb.classList.toggle('hm-off',S.exam==='kpss')}catch(e){console.warn('Ana ekran',e)}};
})();
