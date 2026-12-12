/* Studora: ana ekran düzenleme, haftalık özet kartı, tahmini puan hesaplayıcı */
(()=>{
const home=$('#p-home .in'),apk=$('#apk-card'),DAY=864e5;
const css=document.createElement('style');
css.textContent='.hm-off{display:none!important}.hm-edit{display:block;margin:16px auto 4px}.hm-r{display:flex;align-items:center;gap:8px}.hm-r .n{flex:1;min-width:0}.hm-r .qc{min-width:38px}.hm-r.x .n{opacity:.45}.wk{padding:18px;color:#fff;background:linear-gradient(135deg,#5e5ce6,#bf5af2)}.wk .g{display:flex;gap:8px;margin:12px 0}.wk .g div{flex:1;background:#ffffff26;border-radius:12px;padding:10px;text-align:center}.wk .g b{display:block;font-size:18px}.wk .g small{font-size:12px;opacity:.9}.wk button{width:100%;text-align:center;padding:11px;border-radius:12px;background:#fff;color:#3c3ab8;font-weight:700}';
document.head.append(css);

/* ---------- Ana ekran düzeni (S.home = {b:[bölüm sırası], r:[satır sırası], off:[gizlenenler]}) ---------- */
const BLOCKS=[['sayac','Sınav geri sayımı',()=>home.querySelector(':scope>button.card[data-g="sayac"]')],['seri','Gün serisi',()=>home.querySelector(':scope>.fire')],['ozet','İstatistik kutuları',()=>$('#stats')]];
const list=()=>home.querySelector('.row[data-g="konu"]').parentNode;
const rows=()=>[...list().querySelectorAll(':scope>.row')];
/* Çalışma Odası satırında data-g yok; anahtar olarak adı kullanılır */
const key=r=>r.dataset.g||r.querySelector('.n').firstChild.textContent.trim();
const rank=(saved,k)=>{const i=(saved||[]).indexOf(k);return i<0?999:i};
const cfg=()=>(S&&S.home)||{};
let baseRows=null;
const orderedBlocks=()=>[...BLOCKS].sort((a,b)=>rank(cfg().b,a[0])-rank(cfg().b,b[0]));
const orderedRows=()=>{if(!baseRows)baseRows=rows().map(key);const all=rows();return all.sort((a,b)=>rank(cfg().r,key(a))-rank(cfg().r,key(b))||rank(baseRows,key(a))-rank(baseRows,key(b)))};
function applyHome(){
  const off=cfg().off||[],anchor=$('#wk-card')||apk;
  orderedBlocks().forEach(([k,,get])=>{const e=get();if(!e)return;e.classList.toggle('hm-off',off.includes(k));anchor.before(e)});
  const L=list();orderedRows().forEach(r=>{r.classList.toggle('hm-off',off.includes(key(r)));L.append(r)});
}
function editHome(){openSheet(close=>{
  const box=h('div',{style:'max-height:62vh;overflow:auto'});
  const set=p=>{S.home=Object.assign({},cfg(),p);save();applyHome();draw()};
  const line=(key,name,keys,i,field)=>{const off=(cfg().off||[]).includes(key);
    const move=d=>{const a=[...keys];[a[i],a[i+d]]=[a[i+d],a[i]];set({[field]:a})};
    return h('div',{class:'row hm-r'+(off?' x':'')},[h('span',{class:'n',text:name}),h('button',{class:'qc',text:'↑','aria-label':name+' yukarı',onclick:()=>i>0&&move(-1)}),h('button',{class:'qc',text:'↓','aria-label':name+' aşağı',onclick:()=>i<keys.length-1&&move(1)}),
      h('button',{class:'qc',text:off?'Göster':'Gizle',onclick:()=>{const o=cfg().off||[];set({off:off?o.filter(x=>x!==key):[...o,key]})}})])};
  function draw(){const b=orderedBlocks(),r=orderedRows(),bk=b.map(x=>x[0]),rk=r.map(key),top=box.scrollTop;
    box.replaceChildren(h('div',{class:'gl',text:'Kartlar'}),h('div',{class:'grp'},b.map((x,i)=>line(x[0],x[1],bk,i,'b'))),
      h('div',{class:'gl',text:'Bölümler'}),h('div',{class:'grp'},r.map((x,i)=>line(key(x),x.querySelector('.n').firstChild.textContent,rk,i,'r'))));box.scrollTop=top}
  draw();
  return [box,h('button',{class:'ab mt',text:'Varsayılana dön',onclick:()=>{delete S.home;save();applyHome();draw()}}),h('button',{class:'ab b mt',text:'Tamam',onclick:close})]})}
list().after(h('button',{type:'button',class:'qc hm-edit',text:'✏️ Ana ekranı düzenle',onclick:editHome}));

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
