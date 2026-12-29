/* Studora: Konular (Ders Defteri'nin ilk yarısı)
   Üstte ayraç: kaldığın konu, çalışma düğmesi ve dersin ilerlemesi. Altta konular: müfredat sırasındaki kareler, defterin kenar
   çizgisiyle birbirine bağlanır; çizgi bitirdikçe dolar. Kare = bir konu, içinde müfredattaki numarası. Kareye dokununca
   çalışılıyor → bitti → boş döner.
   Satırda seçili yılın soru sayısı ve varsa konu ilerlemesi yer alır. Yıllara göre dağılım, soru analizi, yıldız ve kısayollar konu açılınca gelir.
   Veri aynı yerde: S.st durum, S.sk/S.sb alt konular, S.rv yıldız, S.ct eklenen konular, S.gt genel çalışma konuları.
   app.js render() buradaki konuCiz()'i çağırır; ortak parçalar soru.js'ten (defterOrtak) gelir. */
(()=>{
const page=$('#p-konu'),kok=$('#kx'),O=window.defterOrtak;if(!page||!kok||!O)return;
const {A,ik,dg,rozet,qcol,sayi,yz,LS,duzey,dersAd,duz,bosta}=O;
const GENEL='_g',MOR='#8b5cf6',SURE=320,SIRALAR=[['sira','Müfredat sırası'],['sinav','En çok çıkan'],['zayif','En zayıf']];
let FLT='',YIL=false,SIRA=LS.al('konu_sira','sira'),sonCur=null,sonBar='',sonYer='',AYRAC='',T=[];
const ONCEKI={};
const R=x=>Math.round(x),topla=(l,f)=>l.reduce((a,x)=>a+f(x),0);
/* sayıya gelen iyelik eki okunuşuna göre: 27’si, 3’ü, 40’ı */
const iyelik=n=>n+'’'+(n%10?['','i','si','ü','ü','i','sı','si','i','u'][n%10]:n===0?'ı':n===100?'ü':['','u','si','u','ı','si','ı','i','i','ı'][n/10%10]);
/* dersin dolu rengi üstündeki yazı: sarı, yeşil ve camgöbeğinde koyu, diğerlerinde beyaz */
const yaziRengi=c=>{const m=c.match(/hsl\(\s*([\d.]+)/);return m&&+m[1]>=40&&+m[1]<=200?'#111a14':'#fff'};
/* Seçim yalnızca dağılım ve sıralamayı değiştirir. Çalışma verilerine yazılmaz. */
let yilIndex=0,dagilim=null;
const yilSec=h('select',{'aria-label':'Sınav yılı'},(window.QY_YEARS||[]).map(y=>h('option',{value:y,text:y})));
yilSec.onchange=()=>{yilIndex=yilSec.selectedIndex;AYRAC='';konuCiz()};
const dagBas=h('span'),dagAc=dg('kx-dag-ac',{onclick:()=>qdSummarySheet(dersOf_(),yilIndex)},ik('grafik'),dagBas,ik('sag'));
const dagNot=h('p',{class:'kx-dag-not'}),dagKutu=h('div',{class:'kx-dag'},[
  h('div',{class:'kx-dag-ust'},[dagAc,h('label',{class:'qx-aralik'},[yilSec,ik('asagi')])]),dagNot]);
function dagCiz(sub){
  dagilim=window.qdSummary&&S.exam!=='kpss'?qdSummary(sub,yilIndex):null;
  dagKutu.hidden=!dagilim;
  if(!dagilim)return;
  const {year,title,total,note,items}=dagilim;
  dagBas.textContent=(title||'Soru dağılımı')+' · '+total+' soru';
  dagAc.setAttribute('aria-label',year+' '+(title||sub.n)+' soru dağılımını aç, toplam '+total+' soru');
  const diger=items.filter(x=>x.extra&&x.n&&!x.unknown).map(x=>x.lab+' · '+x.n+' soru');
  const kapsam=title==='Felsefe grubu'?sub.n+' · '+topla(window.QY[sub.id],r=>r[1][yilIndex])+' soru. Dağılım dört dersi kapsar.':
    title?'Konu sayıları iki testin toplamıdır. Tüm başlıklar için dağılımı açın.':'';
  dagNot.textContent=[kapsam,note,...(title?[]:diger)].filter(Boolean).join(' ');
  dagNot.hidden=!dagNot.textContent;
}
function sinavKisa(g,n){
  if(!g||g.ys[yilIndex]===null)return'';
  if(n===null)return g.lab+' kapsamında';
  return g.ids.length>1?g.lab+' · toplam '+n+' soru':dagilim.year+' · '+n+' soru'
}
function sinavCumle(g){
  if(!g||g.ys[yilIndex]===null)return'';
  const n=g.ys[yilIndex],ortak=g.ids.length>1;
  const yer=g.scope?' ('+g.scope+')':'';
  return dagilim.year+' sınavında'+yer+(ortak?' “'+g.lab+'” başlığından':' bu konudan')+
    (n?(ortak?' toplam ':' ')+n+' soru çıktı.':' soru çıkmadı.')
}

/* ---------- iskelet: bir kez kurulur, arama kutusu yazarken yerinde kalır ---------- */
const ust=h('section',{class:'kx-ust','aria-label':'Kaldığın yer'}),liste=h('div',{class:'kx-liste'}),yardim=h('p',{class:'kx-yardim'});
const ara=h('input',{type:'search',id:'q',placeholder:'Konu ara','aria-label':'Konu ara',autocomplete:'off',enterkeyhint:'search'});
const araD=dg('kx-ig kx-ad1',{'aria-label':'Konu ara','aria-expanded':'false',onclick:()=>araAc(!arac.classList.contains('acik'))},ik('ara'),ik('carpi')),duzD=dg('kx-ig',{'aria-label':'Dersi düzenle',onclick:()=>csEdit(cur)},ik('kalem'));
const siraS=h('select',{'aria-label':'Sıralama'}),siraL=h('label',{class:'qx-aralik kx-sira'},[siraS,ik('asagi')]);
const arac=h('div',{class:'kx-arac'},[h('h2',{text:'Konular'}),h('label',{class:'qx-ara'},[ik('ara'),ara]),duzD,araD,siraL]),flt=h('div',{class:'qx-seg kx-flt',role:'tablist','aria-label':'Konu durumu'});
/* ders seçici: sayaçtakiyle aynı açılır kutu (dsel-*, ui.css) */
const sBas=h('div',{class:'dsel-cur',role:'button',tabindex:'0','aria-expanded':'false'},[h('i',{class:'dsel-dot'}),h('div',{},[h('small',{text:'Ders seç'}),h('b')]),h('em'),h('i',{class:'ss-chev'})]);
sBas.lastChild.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const sTab=h('div',{class:'dsel-tabs',role:'tablist'}),sIz=h('div',{class:'dsel-grid',role:'listbox','aria-label':'Ders seç'}),sKutu=h('section',{class:'card dsel-box kt-sel ss-col','aria-label':'Ders seçimi'},[sBas,sTab,sIz]);
const sag=h('div',{class:'kx-sag'},[h('section',{class:'card qx-k kx-kart'},[arac,flt,dagKutu,liste]),yardim]),iz=h('div',{class:'kx-iz'},[ust,sag]);
kok.append(sKutu,iz);
/* telefonda arama kutusu başlığın yerinde açılır, satır boyu değişmez; geniş ekranda hep açıktır */
function araAc(o){arac.classList.toggle('acik',o);araD.setAttribute('aria-expanded',String(o));araD.setAttribute('aria-label',o?'Aramayı kapat':'Konu ara');if(o)ara.focus();else if(ara.value){ara.value='';listeCiz();studoraMotion.reveal(liste)}}
ara.oninput=()=>listeCiz();
siraS.onchange=()=>{const v=siraS.value;YIL=v==='yildiz';if(!YIL){SIRA=v;LS.koy('konu_sira',v)}listeCiz();studoraMotion.reveal(liste)};

/* ---------- ders seçici: kapalıyken seçili ders, açılınca TYT/AYT sekmeleri ve ders karoları ---------- */
let DERS=[],GR=null,acik=false,sonTab='',sonIz='';
function sec(id){if(cur!==id){cur=id;if(id!==GENEL){S.last={sid:id};save()}FLT='';YIL=false;ara.value='';render()}studoraMotion.reveal(ust);studoraMotion.reveal(liste)}
const kisalt=n=>{const w=n.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9 -]/g,'').split(/[\s-]+/).filter(Boolean);return w.length>1&&/^\d$/.test(w[1])?w[0].slice(0,2)+w[1]:(w[0]||'').slice(0,2)};
function seciciAc(o){acik=o;sKutu.classList.toggle('ss-col',!o);sBas.setAttribute('aria-expanded',String(o));if(o){sonTab=sonIz='';seciciCiz(true)}}
function dalga(t,e){if(RM)return;const r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,o=h('span',{class:'dsel-rp'});
  o.style.cssText='width:'+d+'px;height:'+d+'px;left:'+((e.clientX||r.left+r.width/2)-r.left-d/2)+'px;top:'+((e.clientY||r.top+r.height/2)-r.top-d/2)+'px';t.append(o);setTimeout(()=>o.remove(),600)}
function seciciCiz(anim){const me=DERS.find(x=>x.id===cur)||DERS[0],gr=[...new Set(DERS.map(x=>x.g))];if(!me)return;if(!GR||!gr.includes(GR))GR=me.g;
  sKutu.style.setProperty('--sc',me.c);
  /* seçili sekme dersin rengini alır; kullanıcı Ayarlar'dan kendi vurgu rengini seçtiyse o kalır */
  const kendi=document.documentElement.style.getPropertyValue('--blue'),m=me.c.match(/hsl\(\s*([\d.]+)/);
  if(kendi){sKutu.style.removeProperty('--blue');sKutu.style.removeProperty('--acc2')}else{sKutu.style.setProperty('--blue',m?'hsl('+m[1]+',62%,50%)':me.c);sKutu.style.setProperty('--acc2',m?'hsl('+(+m[1]+38)%360+',66%,55%)':me.c)}
  const ad=(me.g==='Diğer'?'':me.g+' · ')+me.n,b=sBas.querySelector('b');if(b.textContent!==ad)b.textContent=ad;sBas.querySelector('em').textContent=me.p==='+'?'':me.p;
  if(!acik)return;
  const tk=gr.join('|')+'#'+GR,yeni=tk!==sonTab;
  if(yeni){if(sTab.dataset.gr!==gr.join('|')){sTab.dataset.gr=gr.join('|');sTab.replaceChildren(...gr.map(g=>h('button',{type:'button',role:'tab',text:g,onclick:()=>{if(GR!==g){GR=g;seciciCiz(true)}}})),h('i',{class:'dsel-th'}))}
    sTab.querySelectorAll('button').forEach((x,i)=>{const on=gr[i]===GR;x.classList.toggle('on',on);x.setAttribute('aria-selected',String(on))});
    requestAnimationFrame(()=>{const on=sTab.querySelector('.on'),th=sTab.querySelector('.dsel-th');if(on&&th&&on.offsetWidth){th.style.width=on.offsetWidth+'px';th.style.transform='translateX('+on.offsetLeft+'px)'}})}
  const l=DERS.filter(x=>x.g===GR),key=l.map(x=>x.id+x.n+x.p+(x.id===cur)).join();if(key===sonIz&&!yeni)return;sonIz=key;sonTab=tk;
  sIz.replaceChildren(...l.map((x,i)=>{const on=x.id===cur,t=h('button',{type:'button',role:'option','aria-selected':String(on),class:'dsel-t'+(on?' on':'')+(x.ekle?' dsel-add':''),style:'--c:'+x.c+';--i:'+i,onclick:e=>{dalga(t,e);if(x.ekle)return csAdd(sec);sec(x.id);setTimeout(()=>seciciAc(false),380)}},
    [h('span',{class:'dsel-ab',text:x.ekle?'+':kisalt(x.n)}),h('span',{class:'dsel-n',text:x.n}),h('small',{text:x.ekle?'kendi dersin':x.p==='+'?'konu ekle':x.p+' bitti'}),h('i',{class:'dsel-ck'})]);return t}));
  if(yeni&&anim)studoraMotion.reveal(sIz)}
sBas.onclick=()=>seciciAc(!acik);sBas.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();sBas.click()}};
/* seçici her gelişte kapalı ve seçili dersin sekmesinde açılır. Konular ⇄ Sorular arasında bu sıfırlama Konular ekrandan
   çıktıktan sonra (yan tarafta beklerken) yapılır; dönüşte ekranda bir şey kıpırdamaz */
addEventListener('hashchange',e=>{const n=location.hash,run=()=>{GR=null;seciciAc(false);seciciCiz(false)};
  if(n==='#konu'){if(!/#soru$/.test(e.oldURL||''))run()}else if(n==='#soru')bosta(run)});

/* ---------- ayraç: kaldığın konu ve dersin ilerlemesi ---------- */
const yer=h('div',{class:'kx-yer'}),oran=h('p'),ile=h('div',{class:'kx-ile'},[oran]);ust.append(yer,ile);
const ayrac=x=>{const e=h('span',{class:'kx-ayr','aria-hidden':'true'});e.innerHTML='<svg viewBox="0 0 42 66"><path d="M0 0h42v66L21 54 0 66Z"/></svg>';e.append(h('b',{},x));return e};
function ustCiz(sub){const n=T.length,say=[0,1,2].map(v=>T.filter(x=>x.v===v).length),agirli=T.some(x=>x.w>0),own=sub&&sub.g===CSG,c=sub?qcol(sub.id):MOR,
    top=!agirli&&!own&&sub&&S.exam==='kpss'&&typeof denLimits==='object'&&denLimits[sub.id],enCok=v=>T.filter(x=>x.v===v).sort((a,b)=>b.w-a.w||a.i-b.i)[0];
  /* Ortak başlığın tamamı bitmeden hiçbir soruyu tek bir alt konuya mal etme. */
  const kapsam=dagilim&&!dagilim.title&&!dagilim.conflict&&!dagilim.items.some(x=>x.extra&&x.n);
  const biten=kapsam?topla(T,x=>x.group&&x.group.ids[0]===x.i&&x.group.ids.every(i=>T[i]?.v===2)?x.w:0):0;
  iz.style.setProperty('--c',c);iz.style.setProperty('--cy',yaziRengi(c));duzD.hidden=!own;ust.hidden=!n;
  /* en son dokunduğun konu sürüyorsa o, yoksa sürenlerin en çok çıkanı, o da yoksa başlamadıklarının en çok çıkanı.
     Sayfadayken başka konulara dokunmak ayracı değiştirmez; ayraçtaki konu bitince sıradakine geçer */
  const on=T.find(x=>x.k===AYRAC&&x.v<2)||(S.last&&T.find(x=>x.v===1&&x.k===S.last.tid))||enCok(1)||enCok(0),k=on?on.k:'';AYRAC=k;
  if(n){const p=on&&sub?sProg(k):[0,0],dk=on&&!sub?tpMin(k):0,snv=on&&sub?sinavCumle(on.group):'';
    const metin=!on?'Hepsi tamam. Şimdi sorularla pekiştir.':[on.v?'Burada kaldın'+(p[0]?': '+p[1]+' alt konunun '+iyelik(p[0])+' bitti.':dk?', '+fmtT(dk)+' çalıştın.':p[1]&&!snv?', '+p[1]+' alt konusu var.':'.'):'Sırada bu var.',snv].filter(Boolean).join(' ');
    const ders=(sub?sub.id:GENEL)+n,im=ders+'|'+k+'|'+(on?on.ad:'')+'|'+metin;
    if(im!==sonYer){const gec=sonYer&&sonYer.split('|')[0]===ders&&sonYer.split('|')[1]!==k&&curP==='konu';sonYer=im;
      yer.replaceChildren(ayrac(on?String(on.i+1):ik('tik')),h('h2',{class:on&&on.ad.length>34?'uz':'',text:on?on.ad:'Bütün konular bitti'}),h('p',{text:metin}),
        h('div',{class:'kx-dug'},!on?[dg('btn kx-git',{onclick:()=>sub?soruAc(sub.id,{tp:''}):go('soru')},ik('arti'),'Soru ekle')]
          :[dg('btn kx-git',{onclick:()=>sub?O.sayacla(sub.id,k):go('calisma')},ik('sayac'),'Çalış'),dg('btn qx-ik',{onclick:()=>git(k)},sub?'Konuyu aç':'Listede göster')]));
      if(gec)studoraMotion.play(yer,[{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:SURE})}
    /* çubuk: her kare bir konu, müfredat sırasıyla. Ders aynıysa yerinde güncellenir ki dolması görünsün */
    if(sonBar!==ders){sonBar=ders;const eski=ile.querySelector('.kx-bar');if(eski)eski.remove();ile.prepend(h('div',{class:'kx-bar'+(n>24?' sik':''),'aria-hidden':'true'},T.map(x=>h('i',{title:x.i+1+'. '+x.ad}))))}
    [...ile.firstChild.children].forEach((e,i)=>{const s='s'+T[i].v;if(e.className!==s)e.className=s});
    oran.setAttribute('aria-label',n+' konunun '+iyelik(say[2])+' bitti.'+(kapsam?' Tamamlanan başlıklar '+dagilim.year+' sınavındaki '+dagilim.total+' sorunun '+biten+' tanesini kapsıyor.':''));
    oran.replaceChildren(h('span',{},[h('b',{text:say[2]+'/'+n}),' konu bitti']),...(kapsam?[h('span',{title:'Ortak başlık, tüm konuları bittiğinde sayılır.'},[dagilim.year+' · ',h('b',{text:biten+'/'+dagilim.total}),' soru'])]:top?[h('span',{},['Sınavda ',h('b',{text:String(top)}),' soru'])]:[]))}
  const d=[['','Hepsi',''],['0','Başlamadı',say[0]],['1','Sürüyor',say[1]],['2','Bitti',say[2]]];flt.hidden=n<4;
  flt.replaceChildren(...d.map(([v,t,s])=>dg(v===FLT?'on':'',{role:'tab','aria-selected':String(v===FLT),onclick:()=>{if(FLT===v)return;FLT=v;ustCiz(sub);listeCiz();studoraMotion.reveal(liste)}},t,...(s===''?[]:[h('small',{text:String(s)})]))));
  if(sub){const o=ONCEKI[sub.id],y=pct(sub);ONCEKI[sub.id]=y;if(o!=null&&o<100&&y===100)kutla()}}
/* sayfadan çıkınca ayraç son kaldığın yere taşınır; dönüşte hazırdır */
addEventListener('hashchange',()=>{if(location.hash!=='#konu')bosta(()=>{if(S&&curP!=='konu'&&AYRAC){AYRAC='';ustCiz(dersOf_())}})});

/* ---------- konu listesi ---------- */
/* satıra gitme: süzgeçler kalkar, konu açılır ve ortaya gelir */
function git(k){FLT='';YIL=false;ara.value='';arac.classList.remove('acik');EX.add(k);konuCiz();requestAnimationFrame(()=>{const e=document.getElementById('t-'+k);if(!e)return;const w=e.parentNode;w.scrollIntoView({block:w.offsetHeight>innerHeight*.6?'start':'center',behavior:RM?'auto':'smooth'});w.classList.remove('isik');void w.offsetWidth;w.classList.add('isik')})}
/* Satırlar bir kez kurulur; veri değişince yalnızca değişen satır yerinde yazılır (satirYaz), boyu ve rengi CSS geçişiyle değişir.
   Sıra ya da süzgeç değişince satırlar yeni sırayla yeniden dizilir. */
const satirlar=h('div',{class:'kx-str'}),kuyruk=h('div');liste.append(satirlar,kuyruk);
let sonSira='',sonSec='';
function listeCiz(){const sub=dersOf_(),H=O.hesap(),q=duz(ara.value),yn=T.filter(x=>x.y).length,agirli=T.some(x=>x.w>0),soru=T.some(x=>H.konu.has(x.k));
  const mod=(SIRA==='sinav'&&!agirli)||(SIRA==='zayif'&&!soru)?'sira':SIRA;if(!yn)YIL=false;
  const sec_=SIRALAR.filter(([k])=>k==='sira'||(k==='sinav'&&agirli)||(k==='zayif'&&soru)).concat(yn?[['yildiz','Yıldızlılar ('+yn+')']]:[]),si=sec_.join();
  if(si!==sonSec){sonSec=si;siraS.replaceChildren(...sec_.map(([k,t])=>h('option',{value:k,text:t})))}
  siraS.value=YIL?'yildiz':mod;siraL.hidden=sec_.length<2;siraL.classList.toggle('on',YIL||mod!=='sira');araD.hidden=ara.parentNode.hidden=T.length<4;
  let l=T.filter(x=>(!q||duz(x.ad).includes(q))&&(FLT===''||String(x.v)===FLT)&&(!YIL||x.y));
  if(mod==='sinav')l=[...l].sort((a,b)=>b.w-a.w||a.i-b.i);if(mod==='zayif'){const o=x=>{const e=H.konu.get(x.k);return e?A.oran(e.sv):2};l=[...l].sort((a,b)=>o(a)-o(b)||a.i-b.i)}
  /* kenar çizgisi yalnızca müfredat sırası eksiksizken anlamlı; bitmiş konudan sonrakine başlandıysa arası dolar */
  const yol=!!sub&&mod==='sira'&&l.length===T.length&&T.length>1,bag=i=>yol&&T[i]&&T[i+1]&&T[i].v===2&&T[i+1].v>0;liste.classList.toggle('yol',yol);
  const im=(sub?sub.id:GENEL)+l.map(x=>x.k).join();if(im!==sonSira){sonSira=im;satirlar.replaceChildren(...l.map(x=>satirKur(x.k,!!sub)))}
  const counts=dagilim?qdCounts(l,yilIndex):[];
  l.forEach((x,j)=>satirYaz(satirlar.children[j],x,sub,H,yol?(bag(j-1)?' b0':'')+(bag(j)?' b1':''):'',counts[j]));
  const E=[];
  if(!l.length)E.push(h('div',{class:'kx-bos'+(T.length?'':' ilk')},T.length?[h('p',{text:q?'Bu derste “'+ara.value.trim()+'” yok.':'Bu durumda konu yok.'}),...(q&&!FLT&&!YIL?[]:[dg('qx-link',{onclick:()=>{FLT='';YIL=false;ara.value='';konuCiz()}},'Hepsini göster')])]
    :[h('p',{text:sub?'Bu derste henüz konu yok. Çalıştığın konuları ekle, burada takip et.':'Henüz konu yok. Okul, kurs ya da kendi çalışmaların için konu ekle; sayaçta bu konuyu seçip süreni konuya yazdırabilirsin.'}),dg('btn kx-git',{onclick:()=>sub?addTopic(sub.id):addGT()},ik('arti'),'Konu ekle')]));
  if(q){const bs=[];for(const d of visible())if(!sub||d.id!==sub.id)d.t.forEach((t,i)=>{if(duz(t).includes(q))bs.push([d.id,d.id+'.'+i,t])});   /* aranan başka derstedir */
    if(bs.length)E.push(h('p',{class:'qx-et',text:'Başka derslerde'}),...bs.slice(0,8).map(([s,k,t])=>dg('qx-ky',{onclick:()=>{cur=s;S.last={sid:s,tid:k};save();render();git(k)}},rozet(s),h('span',{class:'qx-ka'},[h('b',{text:t}),h('small',{text:dersAd(s)})]),ik('sag','qx-ok1'))))}
  else if(!FLT&&!YIL&&T.length)E.push(dg('kx-ekle',{onclick:()=>sub?addTopic(sub.id):addGT()},ik('arti'),'Konu ekle'));
  kuyruk.replaceChildren(...E)}
const dersOf_=()=>cur===GENEL?null:SUBJ.find(s=>s.id===cur)||null;
/* iskelet: kare, ad ve bilgi satırı, doğruluk, sağdaki düğme (derste ok, genel konuda sil) */
function satirKur(k,ders){const kr=dg('kx-kr'),ad=h('b'),mt=h('span',{class:'kx-mt'}),dr=h('span',{class:'kx-do'}),sg=dg('kx-ig2'+(ders?' kx-ok':''),{},ik(ders?'asagi':'carpi'));
  const w=h('div',{class:'kx-w','data-k':k},h('div',{class:'kx-kn',id:'t-'+k},[kr,h('div',{class:'kx-ad'},[ad,mt]),dr,sg]));w.p={kr,ad,mt,dr,sg};return w}
/* yıldız son kelimeyle birlikte durur, tek başına alt satıra düşmez */
const yildizli=ad=>{const i=ad.lastIndexOf(' ')+1;return[ad.slice(0,i),h('span',{class:'kx-sk'},[ad.slice(i),ik('yildiz','kx-yz')])]};
const DURUM=['başlanmadı. Çalışılıyor olarak işaretle','çalışılıyor. Bitti olarak işaretle','bitti. İşareti kaldır'];
function satirYaz(w,x,sub,H,bag,adet){const k=x.k,p=w.p,ac=!!sub&&EX.has(k),a=sub?sProg(k):[0,0],q=sub&&H.konu.get(k),olcu=q&&q.sv.n>=5,dk=sub?0:tpMin(k),tk=!!sub&&x.v===2&&!S.rpOff&&S.rp[k]&&S.rp[k].d<=today();
  const sinav=sinavKisa(x.group,adet);
  const mt=!sub?(dk?[fmtT(dk)+' çalıştın']:[]):[sinav,tk?'Tekrar zamanı':x.v===1&&a[1]?a[0]+'/'+a[1]+' alt konu':!sinav&&!x.v&&a[1]?a[1]+' alt konu':''].filter(Boolean);
  const dr=olcu?yz(A.oran(q.sv)):'',cl='kx-w s'+x.v+(mt.length?'':' tek')+(ac?' ac':'')+bag,im=[cl,x.ad,x.i,x.y,mt,dr,x.v===1?a:''].join('|');
  if(w.im!==im){const ilk=w.im===undefined;w.im=im;w.className=cl;
    p.kr.className='kx-kr s'+x.v;if(popId===k&&!ilk&&!RM)studoraMotion.play(p.kr,[{transform:'scale(.72)'},{transform:'none'}],{duration:SURE});p.kr.setAttribute('aria-label',x.ad+': '+DURUM[x.v]);
    /* kare sürerken alt konular bittikçe dolar */
    if(x.v===1)p.kr.style.setProperty('--d',R(28+(a[1]?a[0]/a[1]:.3)*60)+'%');p.kr.replaceChildren(x.v===2?ik('tik'):h('span',{text:String(x.i+1)}));
    p.ad.replaceChildren(...(x.y?yildizli(x.ad):[x.ad]));
    p.mt.replaceChildren(...mt.map(t=>t===sinav?h('span',{class:'kx-sinav',text:t}):tk?dg('kx-tk',{},t):h('span',{text:t})));
    p.dr.className='kx-do'+(olcu?' '+duzey(q):'');p.dr.replaceChildren(...(olcu?[h('b',{text:dr}),' doğru']:[]));
    p.sg.setAttribute('aria-label',sub?x.ad+': alt konular ve kısayollar':x.ad+' konusunu sil');if(sub)p.sg.setAttribute('aria-expanded',String(ac))}
  if(ac)panelYaz(w,x,sub,H);else if(w.pn&&!w.pn.an){w.pn.remove();w.pn=null}}
/* tek dinleyici: kare, tekrar, sil; satırın geri kalanı konuyu açar */
satirlar.onclick=ev=>{const w=ev.target.closest('.kx-w');if(!w||ev.target.closest('.kx-pn'))return;const x=T.find(z=>z.k===w.dataset.k),sub=dersOf_();if(!x)return;
  if(ev.target.closest('.kx-kr')){if(x.v===1)kivilcim(w.p.kr);try{navigator.vibrate&&navigator.vibrate(5)}catch(e){}
    if(sub)return tick(x.k,sub.id);const y=x.x;if(y.d){y.d=0;y.started=false}else if(y.started)y.d=1;else y.started=true;popId=x.k;save();return render()}
  if(ev.target.closest('.kx-tk'))return go('tekrar');
  if(!sub){if(ev.target.closest('.kx-ig2'))ask('“'+x.ad+'” konusu silinsin mi? Çalışma kayıtların silinmez.','Konuyu Sil',()=>{S.gt=S.gt.filter(z=>z!==x.x);save();render();toast('Konu silindi')});return}
  const a=!EX.has(x.k);a?EX.add(x.k):EX.delete(x.k);w.classList.toggle('ac',a);w.im='';w.p.sg.setAttribute('aria-expanded',String(a));if(a)panelYaz(w,x,sub,O.hesap());if(w.pn)boyla(w,a)};
/* bölüm yüksekliğiyle açılır; satırlar, ok ve zemin aynı sürede hareket eder */
function boyla(w,a){const P=w.pn,o=P.an,y0=o||!a?P.offsetHeight:0;if(o)o.cancel();const an=P.an=studoraMotion.play(P,[{height:y0+'px',opacity:a?0:1},{height:(a?P.scrollHeight:0)+'px',opacity:a?1:0}],{duration:SURE});
  an.finished.then(()=>{if(P.an!==an)return;P.an=null;if(!a){P.remove();if(w.pn===P)w.pn=null}},()=>{})}
/* açılan bölüm: alt konular, konunun sınavdaki yeri ve senin sonucun, kısayollar. Her parça yalnızca kendi verisi değişince yazılır */
function panelYaz(w,x,sub,H){const k=x.k,own=S.sb[k]||(S.sb[k]=[]),bitir=()=>{syncTopic(k);save();render()},g=x.group,q=H.konu.get(k),ds=dsub(k);
  if(!w.pn){const al=h('div',{class:'kx-al'}),ku=h('div',{class:'kx-ku'}),is=h('div',{class:'kx-is'});w.pn=h('div',{class:'kx-pn'},h('div',{class:'kx-pi'},[al,ku,is]));w.pn.p={al,ku,is};w.append(w.pn)}
  const P=w.pn.p,yaz=(ad,im,f)=>{if(w.pn[ad]!==im){w.pn[ad]=im;f()}};
  const alt=(ad,f,sil)=>h('div',{class:'kx-a1'},[dg('kx-a2',{onclick:f},h('i',{},ik('tik')),h('span',{text:ad})),...(sil?[dg('kx-as',{'aria-label':ad+' alt konusunu sil',onclick:sil},ik('carpi'))]:[])]);
  yaz('i1',ds.concat(own.map(a=>a.n),own.length).join('|'),()=>P.al.replaceChildren(...ds.map((n,j)=>{const z=k+'.'+j;return alt(n,()=>{if(S.sk[z]===2)delete S.sk[z];else S.sk[z]=2;bitir()})}),
    ...own.map((a,i)=>alt(a.n,()=>{const o=S.sb[k][i];if(o)o.d=+o.d===2?0:2;bitir()},()=>{S.sb[k].splice(i,1);bitir()})),dg('kx-ay',{onclick:()=>addSub(k)},ik('arti'),'Alt konu ekle')));
  ds.map((_,j)=>+S.sk[k+'.'+j]===2).concat(own.map(a=>+a.d===2)).forEach((d,j)=>{const e=P.al.children[j];e.classList.toggle('d',d);e.firstChild.setAttribute('aria-pressed',String(d))});
  yaz('i2',[yilIndex,g&&g.lab,q&&[q.n,q.sv.c,q.sv.w,q.sv.b]].join('|'),()=>{const kutu=[],dip=(a,b)=>h('span',{class:'kx-ka'},[h('span',{text:a}),...(b?[h('span',{text:b})]:[])]);
    if(g){const ys=[...g.ys].reverse(),mx=Math.max(1,...ys),Y=[...window.QY_YEARS].reverse(),n=g.ys[yilIndex],ortak=g.ids.length>1;
      kutu.push(dg('kx-kt',{'aria-label':g.lab+': yıllara göre soru sayısı',onclick:()=>qdSheet(g,yilIndex)},
        h('small',{text:ortak?'Ortak başlık':String(dagilim.year)+' sınavı'}),
        h('b',{text:ortak?g.lab:n===null?'Veri tutarsız':n+' soru'}),
        h('span',{class:'kx-yg','aria-hidden':'true'},ys.map((v,i)=>h('i',{class:(v?'':'z')+(Y[i]===dagilim.year?' secili':''),style:'height:'+R(v/mx*100)+'%'}))),
        dip(String(Y[0]),String(Y[Y.length-1]))))}
    if(q){const t=A.topla(q.l);kutu.push(dg('kx-kt',{'aria-label':x.ad+': soru analizini aç',onclick:()=>O.konuSayfa(k)},h('small',{text:sayi(t.n)+' soru çözdün'}),h('b',{text:yz(A.oran(q.sv))+' doğru'}),h('span',{class:'qx-oran','aria-hidden':'true'},['c','w','b'].filter(z=>q.sv[z]).map(z=>h('i',{class:z,style:'flex-grow:'+q.sv[z]}))),dip('Son '+q.sv.n+' soruda')))}
    else if(g)kutu.push(dg('kx-kt bos',{'aria-label':x.ad+' için soru ekle',onclick:()=>soruAc(sub.id,{tp:k})},h('small',{text:'Bu konudan'}),h('b',{text:'Soru yok'}),h('span',{class:'qx-oran','aria-hidden':'true'},h('i')),dip('Test çözünce dolar')));
    P.ku.hidden=!kutu.length;P.ku.replaceChildren(...kutu)});
  const nS=window.notSay?notSay(k):0;yaz('i3',[nS,x.y,x.i>=sub.b.length,!!window.kartEkle].join('|'),()=>{const islem=(i,t,f,c)=>dg(c||'',{onclick:f},ik(i),t);
    P.is.replaceChildren(islem('sayac','Çalış',()=>O.sayacla(sub.id,k),'ana'),islem('arti','Soru ekle',()=>soruAc(sub.id,{tp:k})),...(window.notKonu?[islem('kalem',nS?nS+' not':'Not al',()=>notKonu(k))]:[]),...(window.kartEkle?[islem('kart','Kart çıkar',()=>kartEkle(k))]:[]),...(window.asistanSor?[islem('asistan','Asistana sor',()=>asistanSor(dersAd(sub)+' dersinden '+x.ad+' konusunu kısaca anlat, sonra bana bir örnek soru sor.',true))]:[]),
      dg(x.y?'yl':'',{'aria-pressed':String(x.y),onclick:()=>{S.rv[k]?delete S.rv[k]:S.rv[k]=1;save();render()}},ik('yildiz'),x.y?'Yıldızlı':'Yıldızla'),...(x.i>=sub.b.length?[islem('carpi','Konuyu sil',()=>delTopic(sub.id,x.i),'sil')]:[]))})}

/* ---------- kutlamalar ---------- */
function kivilcim(b){if(RM)return;const r=b.getBoundingClientRect(),c=getComputedStyle(b).getPropertyValue('--c')||'#46d79b';
  for(let i=0;i<10;i++){const p=h('i',{class:'kt-sp'}),a=i/10*Math.PI*2,d=26+Math.random()*16;p.style.cssText='border-radius:2px;background:'+c+';left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px';document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+Math.sin(a)*d+'px)) rotate(120deg) scale(.2)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'}).finished.then(()=>p.remove())}}
function kutla(){toast('Tebrikler! Bu dersin tüm konuları bitti');if(RM)return;const r=ust.getBoundingClientRect(),C=['#d6f43c','#fff','#ff8ad8','#8fd3ff','#5cf0a6'];
  for(let i=0;i<36;i++){const p=h('i',{class:'kt-sp'}),a=-Math.PI/2+(Math.random()-.5)*2.4,d=120+Math.random()*180,s=5+Math.random()*7;p.style.cssText='border-radius:2px;left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;width:'+s+'px;height:'+s+'px;background:'+C[i%5];document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+(Math.sin(a)*d+140)+'px)) rotate('+(Math.random()*600)+'deg)',opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>p.remove())}}

/* ---------- çizim ---------- */
window.konuCiz=()=>{if(!S)return;const vs=visible();if(cur!==GENEL&&!vs.find(s=>s.id===cur))cur=(vs[0]&&vs[0].id)||GENEL;
  const sub=dersOf_(),gt=S.gt||(S.gt=[]);if(sonCur!==cur){if(sonCur!==null){FLT='';YIL=false;ara.value=''}sonCur=cur;GR=null}
  dagCiz(sub);
  T=sub?sub.t.map((ad,i)=>{const k=sub.id+'.'+i,group=dagilim?qdGet(sub,ad,i):null;
    return{k,ad,i,group,v:+S.st[k]||0,w:group?.ys[yilIndex]||0,y:!!S.rv[k]}}):gt.map((x,i)=>({k:gtKey(x),ad:x.n,i,v:x.d?2:x.started?1:0,w:0,y:false,x}));
  DERS=[...vs.map(s=>({g:s.g,id:s.id,n:s.n,p:'%'+pct(s),c:qcol(s.id)})),{g:'Diğer',id:GENEL,n:'Genel çalışma',p:gt.length?'%'+R(gt.filter(x=>x.d).length/gt.length*100):'+',c:MOR},...(window.csAdd?[{g:'Diğer',id:'+',ekle:1,n:'Ders ekle',p:'',c:'var(--blue)'}]:[])];
  seciciCiz(false);
  /* işaretleyince ayraç başka konuya geçer ve boyu değişirse liste zıplamaz: ayraç görünüyorsa birlikte kayar, yukarıda kaldıysa kaydırma
     konumu eşitlenir (akici.js konumu bir sonraki karede geri yükler; eşitleme ondan sonra yapılır). Ölçüm yalnızca metin değişince yapılır */
  const im0=sonYer,olc=popId&&!RM&&curP==='konu'&&!ust.hidden&&popId===AYRAC,y0=olc?ust.offsetHeight:0;ustCiz(sub);listeCiz();
  if(olc&&sonYer!==im0){const dy=ust.offsetHeight-y0;
    if(dy&&sag.offsetWidth>iz.offsetWidth-4){if(ust.getBoundingClientRect().bottom>70)studoraMotion.play(sag,[{transform:'translateY('+-dy+'px)'},{transform:'none'}],{duration:SURE});else Promise.resolve().then(()=>requestAnimationFrame(()=>{page.scrollTop+=dy}))}}
  yardim.textContent=T.length?'Kareye dokundukça konu önce sürüyor, sonra bitti olur.'+(dagilim?' ÜniRehberi verilerinde ortak başlıklar bir kez sayılır.':''):'';
  popId=null;
  /* Sorular bekleyen sayfa: konu durumu değiştiyse analizi boşta tazelenir */
  if(curP==='konu')bosta(()=>{const b=$('#p-soru');if(curP==='konu'&&b)b.dispatchEvent(new Event('bookprepare'))})};
if(S){DIRTY.delete('konu');konuCiz()}
})();
