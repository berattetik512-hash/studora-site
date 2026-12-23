/* Studora: Konular (Ders Defteri'nin ilk yarısı)
   Sorular ile aynı dil: kare = bir konu, içinde müfredattaki numarası. Kareye dokununca çalışılıyor → bitti → boş döner.
   İlerleme yalnızca konu sayısıyla değil, konunun sınavdaki ağırlığıyla da gösterilir (dagilim.js, 2018–2026).
   Veri aynı yerde: S.st durum, S.sk/S.sb alt konular, S.rv yıldız, S.ct eklenen konular, S.gt genel çalışma konuları.
   app.js render() buradaki konuCiz()'i çağırır; ortak parçalar soru.js'ten (defterOrtak) gelir. */
(()=>{
const page=$('#p-konu'),kok=$('#kx'),O=window.defterOrtak;if(!page||!kok||!O)return;
const {A,ik,dg,rozet,qcol,sayi,yz,LS,agirlik,sinavTxt,duzey,dersAd,duz,bosta}=O;
const GENEL='_g',MOR='#8b5cf6',SIRALAR=[['sira','Müfredat sırası','Müfredat'],['sinav','Sınavda en çok çıkan','Çok çıkan'],['zayif','Sorularda en zayıf','Zayıf']];
let FLT='',YIL=false,SIRA=LS.al('konu_sira','sira'),GR=null,sonCur=null,sonSerit='',sonBar='',T=[];
const ONCEKI={};
const R=x=>Math.round(x),topla=(l,f)=>l.reduce((a,x)=>a+f(x),0);
/* sayıya gelen iyelik eki okunuşuna göre: 27’si, 3’ü, 40’ı */
const iyelik=n=>n+'’'+(n%10?['','i','si','ü','ü','i','sı','si','i','u'][n%10]:n===0?'ı':n===100?'ü':['','u','si','u','ı','si','ı','i','i','ı'][n/10%10]);

/* ---------- iskelet: bir kez kurulur, arama kutusu yazarken yerinde kalır ---------- */
const tab=h('div',{class:'qx-seg kx-tab',role:'tablist','aria-label':'Ders türü'}),ser=h('div',{class:'kx-ser hscroll'});
const ust=h('section',{class:'kx-ust'}),liste=h('div',{class:'kx-liste'}),yardim=h('p',{class:'kx-yardim'});
const ara=h('input',{type:'search',id:'q',placeholder:'Konu ara','aria-label':'Konu ara',autocomplete:'off',enterkeyhint:'search'});
const siraS=h('select',{'aria-label':'Sıralama'}),siraY=h('span'),yil=dg('kx-yf',{'aria-label':'Yalnızca tekrar listesi',onclick:()=>{YIL=!YIL;listeCiz();studoraMotion.reveal(liste)}},ik('yildiz'),h('span'));
const arac=h('div',{class:'kx-arac'},[h('label',{class:'qx-ara'},[ik('ara'),ara]),h('label',{class:'kx-sira'},[ik('sirala'),siraY,siraS]),yil]);
kok.append(h('div',{class:'qx-iz'},[h('div',{class:'qx-sol'},h('nav',{class:'kx-dersler','aria-label':'Dersler'},[tab,ser])),h('div',{class:'qx-sag'},[ust,h('section',{class:'card qx-k kx-kart'},[arac,liste]),yardim])]));
ara.oninput=()=>listeCiz();
siraS.onchange=()=>{SIRA=siraS.value;LS.koy('konu_sira',SIRA);listeCiz();studoraMotion.reveal(liste)};

/* ---------- dersler: telefonda kayan şerit, geniş ekranda liste ---------- */
function sec(id){if(cur===id)return;cur=id;if(id!==GENEL){S.last={sid:id};save()}FLT='';YIL=false;ara.value='';render();ortala(true);studoraMotion.reveal(ust);studoraMotion.reveal(liste)}
function ortala(yumusak){const e=ser.querySelector('.kx-d.on');if(!e||ser.scrollWidth<=ser.clientWidth)return;
  ser.scrollTo({left:e.offsetLeft-(ser.clientWidth-e.offsetWidth)/2,behavior:yumusak&&!RM?'smooth':'auto'})}
const halka=(p,s,c)=>{const e=h('span',{class:'kx-hl'});e.innerHTML='<svg viewBox="0 0 50 50" aria-hidden="true"><rect x="2" y="2" width="46" height="46" rx="15"/>'+(p>0?'<rect x="2" y="2" width="46" height="46" rx="15" pathLength="100" stroke-dasharray="'+p+' 100"/>':'')+'</svg>';
  e.append(s==='+'?h('span',{class:'qx-r arti'},ik('arti')):s===GENEL?h('span',{class:'qx-r',style:'--c:'+c},ik('kitap')):rozet(s));return e};
function dersCiz(vs){const gt=S.gt||[],l=[...vs.map(s=>({id:s.id,n:s.n,g:s.g,p:pct(s),c:qcol(s.id)})),{id:GENEL,n:'Genel çalışma',g:'Diğer',p:gt.length?R(gt.filter(x=>x.d).length/gt.length*100):0,c:MOR}],gr=[...new Set(l.map(x=>x.g))];
  if(sonCur!==cur||!gr.includes(GR)){sonCur=cur;GR=(l.find(x=>x.id===cur)||l[0]).g}
  const key=GR+cur+l.map(x=>x.id+x.n+x.p).join();if(key===sonSerit)return;const ilk=!sonSerit,x0=ilk?0:ser.scrollLeft;sonSerit=key;
  tab.hidden=gr.length<2;tab.replaceChildren(...gr.map((g,i)=>dg(g===GR?'on':'',{role:'tab','aria-selected':String(g===GR),onclick:()=>{if(g===GR)return;const y=i-gr.indexOf(GR);GR=g;dersCiz(vs);studoraMotion.reveal(ser,y)}},g)));
  const ekle=dg('kx-d yeni',{onclick:()=>csAdd(id=>sec(id))},halka(0,'+'),h('span',{class:'kx-dn',text:'Ders ekle'}));
  ser.replaceChildren(...gr.map((g,i)=>h('div',{class:'kx-gr'+(g===GR?' ac':'')},[h('span',{class:'kx-ga',text:g}),...l.filter(x=>x.g===g).map(x=>dg('kx-d'+(x.id===cur?' on':''),{style:'--c:'+x.c,'aria-current':x.id===cur?'true':'false','aria-label':(g==='Diğer'?'':g+' ')+x.n+', %'+x.p,onclick:()=>sec(x.id)},halka(x.p,x.id,x.c),h('span',{class:'kx-dn'},x.id===GENEL?['Genel',h('em',{text:' çalışma'})]:x.n),h('small',{text:x.p>=100?'✓':'%'+x.p}),h('i',{class:'kx-dc'},h('i',{style:'width:'+x.p+'%'})))),...(window.csAdd&&i===gr.length-1?[ekle]:[])])));
  if(!ilk)ser.scrollLeft=x0}

/* ---------- seçili dersin özeti ---------- */
function ustCiz(sub){const n=T.length,say=[0,1,2].map(v=>T.filter(x=>x.v===v).length),W=topla(T,x=>x.w),agirli=W>=2,B=topla(T,x=>x.v===2?x.w:0),p=sub?pct(sub):n?R(say[2]/n*100):0,own=sub&&sub.g===CSG,ad=sub?sub.n:'Genel çalışma',top=sub&&typeof denLimits==='object'&&denLimits[sub.id];
  ust.style.setProperty('--c',sub?qcol(sub.id):MOR);
  /* çubuk: her parça bir konu, genişliği sınavdaki ağırlığı. Ders aynıysa yerinde güncellenir ki dolması görünsün */
  const bk=(sub?sub.id:GENEL)+n,bar=sonBar===bk&&ust.querySelector('.kx-bar')||h('div',{class:'kx-bar','aria-hidden':'true'},T.map(x=>h('i',{style:'flex-grow:'+(agirli?Math.max(.1,x.w).toFixed(2):1),title:x.ad+(x.w>=.5?', yılda ~'+R(x.w)+' soru':'')})));sonBar=bk;
  [...bar.children].forEach((e,i)=>{const c='s'+T[i].v;if(e.className!==c)e.className=c});
  const yazi=!n?'':agirli?(R(B)?['Bitenler sınavdaki '+R(W)+' sorunun yaklaşık ',h('b',{text:iyelik(R(B))}),'.']:['Sınavda bu dersten yaklaşık ',h('b',{text:R(W)+' soru'}),' çıkıyor.']):top&&!own&&S.exam==='kpss'?['Sınavda bu dersten ',h('b',{text:top+' soru'}),' çıkıyor.']:['Bitirdiğin konu: ',h('b',{text:say[2]+' / '+n})];
  const s1=T.filter(x=>x.v===1).sort((a,b)=>b.w-a.w||a.i-b.i)[0],s0=T.filter(x=>!x.v).sort((a,b)=>b.w-a.w||a.i-b.i)[0],on=s1||s0;
  const flt=[['','Hepsi',n],['0','Başlamadı',say[0]],['1','Sürüyor',say[1]],['2','Bitti',say[2]]];
  ust.replaceChildren(h('div',{class:'kx-ub'},[h('div',{},[h('h2',{text:ad}),h('small',{text:sub?sub.g+', '+n+' konu':n?n+' konu':'Okul, kurs ve kendi konuların'})]),...(own?[dg('qx-hdf',{onclick:()=>csEdit(sub.id)},ik('kalem'),'Düzenle')]:[]),h('b',{class:'kx-yz',text:'%'+p})]),
    ...(n?[bar,h('p',{class:'kx-ya'},yazi),
      h('div',{class:'qx-olc kx-flt',role:'tablist','aria-label':'Konu durumu'},flt.map(([v,t,s])=>dg(v===FLT?'on':'',{role:'tab','aria-selected':String(v===FLT),onclick:()=>{if(FLT===v)return;FLT=v;ustCiz(sub);listeCiz();studoraMotion.reveal(liste)}},h('b',{text:String(s)}),h('span',{},[h('i',{class:'kx-n'+(v===''?'':' s'+v)}),t]))))]:[]),
    ...(n>3&&on?[dg('kx-sr',{onclick:()=>git(on.k)},ik(s1?'devam':'hedef'),h('span',{class:'qx-ka'},[h('b',{text:(s1?'Devam et: ':'Sırada: ')+on.ad}),h('small',{text:s1?'Çalışılıyor'+(sinavTxt(on.k)?', '+sinavTxt(on.k):''):agirli?'Başlamadığın konular içinde sınavda en çok çıkan':'Başlamadığın ilk konu'})]),ik('sag','qx-ok1'))]
      :n>3?[dg('kx-sr',{onclick:()=>sub?soruAc(sub.id,{tp:''}):go('soru')},ik('tik'),h('span',{class:'qx-ka'},[h('b',{text:'Bütün konular bitti'}),h('small',{text:'Şimdi sorularla pekiştir'})]),ik('sag','qx-ok1'))]:[]));
  if(sub){const o=ONCEKI[sub.id];ONCEKI[sub.id]=p;if(o!=null&&o<100&&p===100)kutla()}}

/* ---------- konu listesi ---------- */
/* satıra gitme: süzgeçler kalkar, konu açılır ve ortaya gelir */
function git(k){FLT='';YIL=false;ara.value='';EX.add(k);konuCiz();requestAnimationFrame(()=>{const e=document.getElementById('t-'+k);if(!e)return;e.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'});e.classList.remove('isik');void e.offsetWidth;e.classList.add('isik')})}
function listeCiz(){const sub=dersOf_(),H=O.hesap(),q=duz(ara.value),yn=T.filter(x=>x.y).length,agirli=topla(T,x=>x.w)>=2,soru=T.some(x=>H.konu.has(x.k));
  const mod=(SIRA==='sinav'&&!agirli)||(SIRA==='zayif'&&!soru)?'sira':SIRA,sec_=SIRALAR.filter(([k])=>k==='sira'||(k==='sinav'&&agirli)||(k==='zayif'&&soru));
  siraS.replaceChildren(...sec_.map(([k,t])=>h('option',{value:k,text:t})));siraS.value=mod;siraY.textContent=SIRALAR.find(x=>x[0]===mod)[2];siraS.parentNode.hidden=sec_.length<2;siraS.parentNode.classList.toggle('on',mod!=='sira');
  if(!yn)YIL=false;yil.hidden=!yn;yil.classList.toggle('on',YIL);yil.setAttribute('aria-pressed',String(YIL));yil.lastChild.textContent=yn;arac.hidden=T.length<4;
  let l=T.filter(x=>(!q||duz(x.ad).includes(q))&&(FLT===''||String(x.v)===FLT)&&(!YIL||x.y));
  if(mod==='sinav')l=[...l].sort((a,b)=>b.w-a.w||a.i-b.i);if(mod==='zayif'){const o=x=>{const e=H.konu.get(x.k);return e?A.oran(e.sv):2};l=[...l].sort((a,b)=>o(a)-o(b)||a.i-b.i)}
  const E=[];for(const x of l){E.push(satir(x,sub,H));if(EX.has(x.k)&&sub)E.push(panel(x,sub,H))}
  if(!l.length)E.push(h('div',{class:'kx-bos'},T.length?[h('p',{text:q?'Bu derste “'+ara.value.trim()+'” yok.':'Bu durumda konu yok.'}),...(q&&!FLT&&!YIL?[]:[dg('qx-link',{onclick:()=>{FLT='';YIL=false;ara.value='';konuCiz()}},'Hepsini göster')])]
    :[h('p',{text:sub?'Bu derste henüz konu yok. Çalıştığın konuları ekle, burada takip et.':'Henüz konu yok. Okul, kurs ya da kendi çalışmaların için konu ekle; sayaçta bu konuyu seçip süreni konuya yazdırabilirsin.'})]));
  if(q){const bs=[];for(const d of visible())if(!sub||d.id!==sub.id)d.t.forEach((t,i)=>{if(duz(t).includes(q))bs.push([d.id,d.id+'.'+i,t])});   /* aranan başka derstedir */
    if(bs.length)E.push(h('p',{class:'qx-et',text:'Başka derslerde'}),...bs.slice(0,8).map(([s,k,t])=>dg('qx-ky',{onclick:()=>{cur=s;S.last={sid:s,tid:k};save();sonCur=null;render();git(k);ortala(true)}},rozet(s),h('span',{class:'qx-ka'},[h('b',{text:t}),h('small',{text:dersAd(s)})]),ik('sag','qx-ok1'))))}
  else if(!FLT&&!YIL)E.push(dg('kx-ekle',{onclick:()=>sub?addTopic(sub.id):addGT()},ik('arti'),'Konu ekle'));
  liste.replaceChildren(...E)}
const dersOf_=()=>cur===GENEL?null:SUBJ.find(s=>s.id===cur)||null;
const kareEl=(x,f)=>{const e=dg('kx-kr s'+x.v+(popId===x.k?' pop':''),{'aria-label':x.ad+': '+['başlanmadı. Çalışılıyor olarak işaretle','çalışılıyor. Bitti olarak işaretle','bitti. İşareti kaldır'][x.v],onclick:ev=>{ev.stopPropagation();if(x.v===1)kivilcim(ev.currentTarget);try{navigator.vibrate&&navigator.vibrate(5)}catch(e){}f()}},x.v===2?ik('tik'):h('span',{text:String(x.i+1)}));return e};
function satir(x,sub,H){
  if(!sub){const m=tpMin(x.k),y=x.x;return h('div',{class:'kx-kn'+(x.v===2?' d':''),style:'--c:'+MOR},[kareEl(x,()=>{if(y.d){y.d=0;y.started=false}else if(y.started)y.d=1;else y.started=true;popId=x.k;save();render()}),
    h('div',{class:'kx-ad'},[h('b',{text:x.ad}),...(m?[h('span',{class:'kx-mt'},h('span',{text:fmtT(m)+' çalıştın'}))]:[])]),
    dg('kx-yl',{'aria-label':x.ad+' konusunu sil',onclick:()=>ask('“'+x.ad+'” konusu silinsin mi? Çalışma kayıtların silinmez.','Konuyu Sil',()=>{S.gt=S.gt.filter(z=>z!==y);save();render();toast('Konu silindi')})},ik('carpi'))])}
  const k=x.k,ac=EX.has(k),p=sProg(k),g=typeof qdGet==='function'&&S.exam!=='kpss'?qdGet(sub,x.ad):null,q=H.konu.get(k),tk=x.v===2&&!S.rpOff&&S.rp[k]&&S.rp[k].d<=today();
  const e=h('div',{class:'kx-kn'+(x.v===2?' d':'')+(ac?' ac':'')+(S.last&&S.last.tid===k?' son':''),id:'t-'+k,style:'--c:'+qcol(sub.id)},[kareEl(x,()=>tick(k,sub.id)),
    h('div',{class:'kx-ad'},[h('b',{text:x.ad}),h('span',{class:'kx-mt'},[...(g?[qdEl(g,x.ad)]:[]),
      dg('kx-ac',{'aria-expanded':String(ac),'aria-label':'Alt konular ve işlemler',onclick:ev=>{ev.stopPropagation();ac_()}},...(p[1]?[p[0]+'/'+p[1]+' alt konu']:['Ayrıntı']),ik('asagi')),
      ...(tk?[dg('kx-tk',{onclick:ev=>{ev.stopPropagation();go('tekrar')}},'Tekrar zamanı')]:[])]),
      ...(q&&q.sv.n>=5?[h('span',{class:'kx-mt'},dg('kx-dg',{'aria-label':x.ad+': sorularda '+yz(A.oran(q.sv))+' doğru, ayrıntıyı aç',onclick:ev=>{ev.stopPropagation();O.konuSayfa(k)}},h('i',{class:'qx-kr1 '+duzey(q)}),yz(A.oran(q.sv))+' doğru, '+sayi(q.n)+' soru çözdün'))]:[])]),
    dg('kx-yl'+(x.y?' on':''),{'aria-pressed':String(!!x.y),'aria-label':x.y?'Tekrar listesinden çıkar':'Tekrar listesine ekle',onclick:ev=>{ev.stopPropagation();x.y?delete S.rv[k]:S.rv[k]=1;save();render()}},ik('yildiz'))]);
  /* açıp kapatmak yalnızca bu satırı değiştirir */
  const ac_=()=>{const a=!EX.has(k);a?EX.add(k):EX.delete(k);e.classList.toggle('ac',a);e.querySelector('.kx-ac').setAttribute('aria-expanded',String(a));if(a){const P=panel(x,sub,H);e.after(P);studoraMotion.reveal(P)}else if(e.nextSibling&&e.nextSibling.classList.contains('kx-pn'))e.nextSibling.remove()};
  e.onclick=ac_;return e}
/* açılan bölüm: alt konular ve konuyla yapılabilecekler */
function panel(x,sub,H){const k=x.k,own=S.sb[k]||(S.sb[k]=[]),bitir=()=>{syncTopic(k);save();render()};
  const alt=(ad,d,f,sil)=>h('div',{class:'kx-a1'+(d===2?' d':'')},[dg('kx-a2',{'aria-pressed':String(d===2),onclick:f},h('i',{},ik('tik')),h('span',{text:ad})),...(sil?[dg('kx-as',{'aria-label':ad+' alt konusunu sil',onclick:sil},ik('carpi'))]:[])]);
  const islem=(i,t,f,c)=>dg(c||'',{onclick:f},ik(i),t);
  return h('div',{class:'kx-pn',style:'--c:'+qcol(sub.id)},[h('div',{class:'kx-al'},[...dsub(k).map((n,j)=>{const q=k+'.'+j;return alt(n,+S.sk[q]||0,()=>{if(S.sk[q]===2)delete S.sk[q];else S.sk[q]=2;bitir()})}),
      ...own.map((a,i)=>alt(a.n,+a.d||0,()=>{a.d=+a.d===2?0:2;bitir()},()=>{own.splice(i,1);bitir()})),dg('kx-ay',{onclick:()=>addSub(k)},ik('arti'),'Alt konu ekle')]),
    h('div',{class:'kx-is'},[islem('sayac','Çalış',()=>O.sayacla(sub.id,k)),islem('arti','Soru ekle',()=>soruAc(sub.id,{tp:k})),...(H.konu.has(k)?[islem('grafik','Soru analizi',()=>O.konuSayfa(k))]:[]),...(window.kartEkle?[islem('kart','Kart çıkar',()=>kartEkle(k))]:[]),...(x.i>=sub.b.length?[islem('carpi','Konuyu sil',()=>delTopic(sub.id,x.i),'sil')]:[])])])}

/* ---------- kutlamalar ---------- */
function kivilcim(b){if(RM)return;const r=b.getBoundingClientRect(),c=getComputedStyle(b).getPropertyValue('--c')||'#46d79b';
  for(let i=0;i<10;i++){const p=h('i',{class:'kt-sp'}),a=i/10*Math.PI*2,d=26+Math.random()*16;p.style.cssText='border-radius:2px;background:'+c+';left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px';document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+Math.sin(a)*d+'px)) rotate(120deg) scale(.2)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'}).finished.then(()=>p.remove())}}
function kutla(){toast('Tebrikler! Bu dersin tüm konuları bitti');if(RM)return;const r=ust.getBoundingClientRect(),C=['#d6f43c','#fff','#ff8ad8','#8fd3ff','#5cf0a6'];
  for(let i=0;i<36;i++){const p=h('i',{class:'kt-sp'}),a=-Math.PI/2+(Math.random()-.5)*2.4,d=120+Math.random()*180,s=5+Math.random()*7;p.style.cssText='border-radius:2px;left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;width:'+s+'px;height:'+s+'px;background:'+C[i%5];document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+(Math.sin(a)*d+140)+'px)) rotate('+(Math.random()*600)+'deg)',opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>p.remove())}}

/* ---------- çizim ---------- */
window.konuCiz=()=>{if(!S)return;const vs=visible();if(cur!==GENEL&&!vs.find(s=>s.id===cur))cur=(vs[0]&&vs[0].id)||GENEL;
  const sub=dersOf_(),degisti=sonCur!==cur;if(degisti&&sonCur!==null){FLT='';YIL=false;ara.value=''}
  T=sub?sub.t.map((ad,i)=>{const k=sub.id+'.'+i,a=agirlik(k);return{k,ad,i,v:+S.st[k]||0,w:a&&!a.kaba?a.pay:0,y:!!S.rv[k]}}):(S.gt||(S.gt=[])).map((x,i)=>({k:gtKey(x),ad:x.n,i,v:x.d?2:x.started?1:0,w:0,y:false,x}));
  dersCiz(vs);ustCiz(sub);listeCiz();
  yardim.textContent=sub&&T.length?'Kareye dokun: önce çalışılıyor, sonra bitti olur; bir daha dokunursan sıfırlanır.'+(topla(T,x=>x.w)>=2?' Soru sayıları 2018–2026 ortalamasıdır, yıllara göre görmek için sayıya dokun.':''):'';
  popId=null;
  /* Sorular bekleyen sayfa: konu durumu değiştiyse analizi boşta tazelenir */
  if(curP==='konu')bosta(()=>{const b=$('#p-soru');if(curP==='konu'&&b)b.dispatchEvent(new Event('bookprepare'))})};
/* seçili ders şeritte görünsün (Sorular'dan kayarak gelişte zaten yerinde) */
addEventListener('hashchange',e=>{if(location.hash==='#konu'&&!/#soru$/.test(e.oldURL||''))requestAnimationFrame(()=>ortala(false))});
if(S){DIRTY.delete('konu');konuCiz();if(curP==='konu')requestAnimationFrame(()=>ortala(false))}
})();
