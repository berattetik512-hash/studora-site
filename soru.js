/* Studora: Sorular (Ders Defteri'nin ikinci yarısı)
   Sayfa bir optik form gibi okunur: yuvarlak = bir soru, kare = bir konu.
   Kayıtlar kullanıcının kendi belgesinde S.qs içindedir: {i, d:'YYYY-AA-GG', s:dersId, c:doğru, w:yanlış, b:boş, t:zaman, tp?:'ders.sıra', m?:dakika}
   Günlük hedef S.qg (varsayılan 100). Ek Firestore okuma/yazma yok; her kayıt mevcut save() ile gider.
   Hesaplar soru-analiz.js'te (testli), görünüm soru.css'te. */
(()=>{
const A=window.soruAnaliz,QG=()=>S.qg||100,qs=()=>(S.qs=S.qs||[]);
const tot=A.say,net=(c,w)=>c-w/4;
const sayi=(x,k=0)=>x.toLocaleString('tr',{maximumFractionDigits:k}),fnet=x=>sayi(x,2),yz=x=>'%'+Math.round(x*100);
const OTH='Diğer',kucuk=x=>x.toLocaleLowerCase('tr');
const dersOf=s=>SUBJ.find(x=>x.id===s);
const nm=s=>s==='paragraf'?'Paragraf':s?lgName(s):OTH;
const qcol=s=>s==='paragraf'?'#f08c00':s?col(s):'#8b5cf6';
/* TYT ve AYT'de aynı adlı dersler var: tek başına anılan ders türüyle yazılır */
const dersAd=s=>{const d=dersOf(s);return d&&(d.g==='TYT'||d.g==='AYT')?d.g+' '+d.n:nm(s)};
window.qName=nm;
/* konu anahtarı "ders.sıra" → konu adı (yoksa boş) */
const tpN=k=>{if(!k)return '';if(k==='paragraf')return 'Paragraf';try{const n=tname(k);return n&&n!=='?'?n:''}catch(e){return ''}};
const kisa=s=>{if(s==='')return'•••';const w=nm(s).split(/[\s-]+/);return w.length>1&&/^\d$/.test(w[1])?w[0].slice(0,2)+w[1]:w[0].slice(0,2)};
window.qsWeek=(from,to)=>{const l=(S.qs||[]).filter(e=>e.d>=from&&e.d<=to),per={},top=x=>x.reduce((a,e)=>(a.c+=e.c,a.w+=e.w,a.b+=e.b,a),{c:0,w:0,b:0}),t=top(l);l.forEach(e=>{const k=e.s||'';(per[k]=per[k]||{c:0,w:0,b:0});per[k].c+=e.c;per[k].w+=e.w;per[k].b+=e.b});return{...t,n:t.c+t.w+t.b,per}};

/* ---------- küçük parçalar ---------- */
const IK={ara:'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM21 21l-4.3-4.3',saat:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7v5l3 2',tak:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM8 3v4M16 3v4M3 10h18',
 asagi:'M6 9l6 6 6-6',sag:'M9 6l6 6-6 6',kalem:'M4 20h4L19 9l-4-4L4 16ZM13 7l4 4',arti:'M12 5v14M5 12h14',tik:'M5 12.500l4.500 4.500L19 7.500',carpi:'M6 6l12 12M18 6 6 18',bilgi:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v5M12 8h.01',
 yuk:'M4 16l5-5 4 4 7-8M15 7h5v5',dus:'M4 8l5 5 4-4 7 8M15 17h5v-5',bekle:'M7 3h10M7 21h10M8 3c0 5 8 5 8 9s-8 4-8 9M16 3c0 5-8 5-8 9s8 4 8 9',eksi:'M5 12h14',halka:'M12 20a8 8 0 1 0 0-16 8 8 0 0 0 0 16Z',yildiz:'M12 3.500l2.600 5.400 5.900.8-4.300 4.100 1 5.900L12 16.900 6.800 19.700l1-5.900L3.500 9.700l5.900-.8Z',
 etiket:'M4 4h8l8 8-8 8-8-8ZM8.500 8.500h.01',hedef:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',kitap:'M5 4h12a2 2 0 0 1 2 2v14H7a2 2 0 0 1-2-2ZM5 17a2 2 0 0 1 2-2h12',sayac:'M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16ZM12 9v4l2.500 1.500M10 2h4',
 sirala:'M7 5v14M4 16l3 3 3-3M13 6h8M13 12h6M13 18h4',devam:'M8 5.500v13l10-6.500Z',grafik:'M4 20V4M4 20h16M8 16v-4M12.500 16V8M17 16v-6',kart:'M8 7h11a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM3 15V6a2 2 0 0 1 2-2h11'};
const ik=(n,c)=>{const e=h('i',{class:'qx-i'+(c?' '+c:''),'aria-hidden':'true'});e.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+IK[n]+'"/></svg>';return e};
const rozet=s=>h('span',{class:'qx-r',style:'--c:'+qcol(s),'aria-hidden':'true',text:kisa(s)});
/* sayıya gelen -dan eki okunuşuna göre: %60’tan, %72’den, %46’dan */
const dan=n=>'’'+(n%10?['','den','den','ten','ten','ten','dan','den','den','dan'][n%10]:n===100?'den':['dan','dan','den','dan','tan','den','tan','ten','den','dan'][n/10%10]);
/* -a eki: %72’ye, %60’a, %85’e */
const yonE=n=>'’'+(n%10?['','e','ye','e','e','e','ya','ye','e','a'][n%10]:n===100?'e':['a','a','ye','a','a','ye','a','e','e','a'][n/10%10]);
const dg=(cls,p,...k)=>h('button',{type:'button',class:cls,...p},k);
const kart=(id,cls)=>h('section',{class:'card qx-k '+cls,id});
const bas=(t,...sag)=>h('div',{class:'qx-kb'},[h('h2',{text:t}),...sag]);
const gunAdi=d=>{const t=today();return d===t?'Bugün':d===addD(t,-1)?'Dün':new Date(d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',weekday:'short'})};
/* cümle içinde ve grafik altında: bugün, dün, 28 Ekim */
const gunKisa=d=>{const t=today();return d===t?'bugün':d===addD(t,-1)?'dün':new Date(d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long'})};
const once=n=>n<=0?'bugün':n===1?'dün':n<30?n+' gün önce':n<60?'geçen ay':Math.round(n/30)+' ay önce';
const hizTxt=a=>{const s=Math.round(a.m*60/a.mn),d=Math.floor(s/60);return (d?d+' dk ':'')+(s%60||!d?s%60+' sn':'').trim()};
const bosta=window.requestIdleCallback?f=>requestIdleCallback(f,{timeout:1500}):f=>setTimeout(f,300);
const LS={al(k,v){try{return localStorage.getItem('studora_'+k)||v}catch(e){return v}},koy(k,v){try{localStorage.setItem('studora_'+k,v)}catch(e){}}};

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk','data-g':'home'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa';
const kBugun=h('section',{class:'qx-bugun',id:'qx-bugun'}),kEkle=kart('sq-add','qx-ekle'),kOnce=kart('qx-once','qx-once'),kGidis=kart('qx-gidis','qx-gidis'),kBulgu=kart('qx-bulgu','qx-bulgu'),kDers=kart('qx-ders','qx-ders'),kLog=kart('qx-log','qx-log');
const donemEl=h('div',{class:'qx-don'}),sagEl=h('div',{class:'qx-sag'},[kOnce,donemEl,kGidis,kBulgu,kDers,kLog]);
const page=h('div',{class:'pg hide',id:'p-soru'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Soru Takibi'})]),h('div',{class:'in'},[
  h('h1',{class:'lt',text:'Soru Takibi'}),h('div',{class:'qx'},h('div',{class:'qx-iz'},[h('div',{class:'qx-sol'},[kBugun,kEkle]),sagEl]))])]);
$('#app .nav').before(page);PG.push('soru');DEEP.push('soru');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});

/* ana ekran karosu */
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8.5l1.5 1.5L12 7.5M8 14.5l1.5 1.5L12 13.5M14.5 9h2M14.5 15h2"/></svg>';
const list=document.getElementById('home-list')||document.querySelector('#p-home .grp.ic:not(#resume)');
if(list&&!list.querySelector('[data-g="soru"]')){const ic=h('i',{class:'ib',style:'--c:#e8590c'});ic.innerHTML=ICON;const ch=h('i',{class:'ch'});ch.innerHTML=svg('chev');
  const after=list.querySelector('.row[data-g="calisma"]');const row=h('button',{class:'row','data-g':'soru'},[ic,h('span',{class:'n'},['Soru Takibi',h('small',{text:'Çözdüğün sorular ve doğruluk'})]),ch]);
  after?after.after(row):list.append(row)}

/* ---------- ders, konu ve sınav bilgisi ---------- */
function qSubs(){const v=visible().map(s=>({id:s.id,n:s.n,g:s.g}));v.push({id:'paragraf',n:'Paragraf',g:OTH},{id:'',n:OTH,g:OTH});return v}
/* Diğer > Paragraf, asıl Paragraf konusuyla birlikte sayılır */
const paraKonu=()=>['tr','kptr'].map(id=>{const d=visible().find(x=>x.id===id),i=d?d.t.findIndex(t=>/^Paragraf/.test(t)):-1;return i<0?'':id+'.'+i}).find(Boolean)||'paragraf';
/* konunun sınavdaki yeri: YKS'de 2018–2026 ortalaması (dagilim.js); başlık birden çok konuyu kapsıyorsa eşit pay.
   Dağılım tablosu olmayan sınavlarda dersin soru sayısı konulara eşit bölünür (kaba): sıralamaya girer, sayı olarak gösterilmez. */
let AG=new Map();
function agirlik(k){if(AG.has(k))return AG.get(k);let r=null;const [s,i]=k.split('.'),d=dersOf(s);
  if(d){const g=window.qdGet&&d.t[+i]?qdGet(d,d.t[+i]):null,top=typeof denLimits==='object'&&denLimits[s];
    if(g)r={avg:g.avg,pay:g.avg/g.tps.length,n:g.tps.length,lab:g.lab};else if(d.g!=='TYT'&&d.g!=='AYT')r={pay:top?top/Math.max(1,d.t.length):1,kaba:true,top}}
  AG.set(k,r);return r}
const durum=k=>+S.st[k]||0;
const sinavTxt=(k,uzun)=>{const a=agirlik(k);if(!a||a.kaba)return'';const v=a.avg;
  if(v<.35)return'sınavda nadiren çıkıyor';return'sınavda '+(v<1?'bazı yıllar 1 soru':'yılda ~'+Math.round(v)+' soru')+(a.n>1?(uzun?' (“'+a.lab+'” başlığının toplamı)':' (ortak başlık)'):'')};

/* Hesapların tamamı bir kez yapılır, veri değişene kadar saklanır */
let HS=null;
const temiz=()=>{HS=null};
function hesap(){if(HS&&HS.S===S&&HS.g===today())return HS;AG=new Map();const pk=paraKonu();
  const H=A.gecmis(qs(),today(),e=>e.tp&&e.s&&e.tp.split('.')[0]===e.s&&tpN(e.tp)?e.tp:e.s==='paragraf'?pk:'');
  H.S=S;H.g=today();H.pk=pk;return HS=H}

/* ---------- form: kayıt ekleme ve düzenleme aynı parçayı kullanır ----------
   marks: her soru için 'c' doğru, 'w' yanlış, 'b' boş. kilit: soru sayısı seçildi; bir sayı değişince farkı
   en uzun süredir dokunulmayan sayı karşılar, böylece toplam hep seçilen sayı kalır. */
const TUR=['c','w','b'],AD3={c:'Doğru',w:'Yanlış',b:'Boş'},EN=500;
const formYap=x=>({s:null,tp:'',d:'',m:0,marks:[],kilit:false,sira:[],...x});
const F=formYap();
const say3=f=>{const o={c:0,w:0,b:0};for(const x of f.marks)o[x]++;return o};
const dokun=(f,k)=>{f.sira=f.sira.filter(x=>x!==k);f.sira.push(k)};
const denge=(f,k)=>TUR.filter(x=>x!==k&&!f.sira.includes(x)).concat(f.sira.filter(x=>x!==k));
function koy(f,k,v){v=Math.max(0,Math.min(EN,Math.round(v)||0));let fark=v-say3(f)[k];if(!fark)return;dokun(f,k);const D=denge(f,k),M=f.marks;
  if(f.kilit){if(fark>0)for(const z of D)for(let i;fark>0&&(i=M.lastIndexOf(z))>=0;fark--)M[i]=k;
    else for(;fark<0;fark++)M[M.lastIndexOf(k)]=D[0]}
  if(fark>0)f.kilit=false;
  for(;fark>0&&M.length<EN;fark--)M.push(k);
  for(;fark<0;fark++)M.splice(M.lastIndexOf(k),1);
  if(!M.length)f.kilit=false}
function toplam(f,n){n=Math.max(0,Math.min(EN,Math.round(n)||0));const M=f.marks,D=denge(f,'');
  while(M.length<n)M.push(D[0]);
  for(const z of D)for(let i;M.length>n&&(i=M.lastIndexOf(z))>=0;)M.splice(i,1);
  f.kilit=n>0}
/* sık girilen test boyları önce gelir */
function boylar(){const o={},q=qs();for(let j=q.length-1,i=0;j>=0&&i<60;j--,i++){const n=tot(q[j]);if(n>=5&&n<=200)o[n]=(o[n]||0)+1}
  return[...new Set([...Object.entries(o).filter(x=>x[1]>1).sort((a,b)=>b[1]-a[1]).slice(0,4).map(x=>+x[0]),20,40,10,15,30,25])].slice(0,6).sort((a,b)=>a-b)}
/* son kullanılan ders + konu ikilileri */
function sonlar(){const v=new Set(qSubs().map(x=>x.id)),g=new Set(),out=[],q=qs();
  for(let j=q.length-1;j>=0&&out.length<9&&q.length-j<120;j--){const e=q[j],s=e.s||'',tp=tpN(e.tp)?e.tp:'';if(!v.has(s)||g.has(s+'|'+tp))continue;g.add(s+'|'+tp);out.push({s,tp})}
  return out}
const secAd=x=>tpN(x.tp)||nm(x.s);
/* basılı tutunca hızlanan düğme (tek dokunuş tek adım; klavyeyle de çalışır) */
function tekrar(b,f){let t=0,uzun=false;const dur=()=>{clearTimeout(t);t=0};
  b.addEventListener('pointerdown',()=>{uzun=false;dur();let ms=170;const git=()=>{uzun=true;f();ms=Math.max(45,ms*.88);t=setTimeout(git,ms)};t=setTimeout(git,430)});
  for(const e of['pointerup','pointercancel','pointerleave'])b.addEventListener(e,dur);
  b.addEventListener('contextmenu',e=>e.preventDefault());
  b.addEventListener('click',()=>{if(uzun){uzun=false;return}f()});return b}

function dersIzgara(secili,sec){const subs=qSubs(),gr=[...new Set(subs.map(x=>x.g))];let g=(subs.find(x=>x.id===secili)||subs[0]).g;
  const tabs=h('div',{class:'qx-seg',role:'tablist','aria-label':'Ders türü'}),iz=h('div',{class:'qx-iz2',role:'listbox','aria-label':'Ders'});
  const ciz=yon=>{tabs.replaceChildren(...gr.map((x,i)=>dg(x===g?'on':'',{role:'tab','aria-selected':String(x===g),onclick:()=>{if(x===g)return;const y=i-gr.indexOf(g);g=x;ciz(y)}},x)));
    iz.replaceChildren(...subs.filter(x=>x.g===g).map(x=>dg('qx-ders1'+(x.id===secili?' on':''),{role:'option','aria-selected':String(x.id===secili),onclick:()=>{secili=x.id;iz.querySelectorAll('.on').forEach(e=>e.classList.remove('on'));ciz();sec(x.id)}},rozet(x.id),h('span',{text:x.n}))));
    if(yon)studoraMotion.reveal(iz,yon)};
  ciz();return[...(gr.length>1?[tabs]:[]),iz]}

/* Türkçe harf, şapka ve kesme işareti fark etmeden arama */
const duz=t=>kucuk(t).replace(/[çğıöşüâîû]/g,c=>'cgiosuaiu'['çğıöşüâîû'.indexOf(c)]).replace(/[’'`.]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
function secici(f,bitti){let s=f.s;
  openSheet(kapat=>{const H=hesap(),ara=h('input',{type:'search',placeholder:'Ders ya da konu ara','aria-label':'Ders ya da konu ara',autocomplete:'off',enterkeyhint:'search'}),ust=h('div',{class:'qx-su'}),lis=h('div',{class:'qx-kl'});
    const tamam=(s2,tp)=>{f.s=s2;f.tp=tp;kapat();bitti()};
    const satir=(s2,tp,ad,alt)=>{const x=tp&&H.konu.get(tp),on=f.s===s2&&(f.tp||'')===tp;
      return dg('qx-ks'+(on?' on':''),{onclick:()=>tamam(s2,tp)},...(alt?[rozet(s2)]:[]),h('span',{class:'qx-ka'},[h('b',{text:ad}),...(alt?[h('small',{text:alt})]:[])]),
        ...(x?[h('span',{class:'qx-kv'},[h('b',{text:yz(A.oran(x.sv))}),h('small',{text:sayi(x.n)+' soru'})])]:[]),...(on?[ik('tik','qx-on1')]:[]))};
    const konular=()=>{const d=dersOf(s);if(s===null){lis.replaceChildren();return}
      if(!d||!d.t.length){lis.replaceChildren(satir(s,'','Bu dersi seç'));return}
      const cok=[...d.t.keys()].map(i=>s+'.'+i).filter(k=>H.konu.has(k)&&H.b-H.konu.get(k).son<=21).sort((a,b)=>H.konu.get(b).son-H.konu.get(a).son).slice(0,3);
      lis.replaceChildren(satir(s,'','Karışık test','' ),...(cok.length&&d.t.length>8?[h('p',{class:'qx-et',text:'Son çözdüklerin'}),...cok.map(k=>satir(s,k,tpN(k))),h('p',{class:'qx-et',text:'Bütün konular'})]:[]),...d.t.map((t,i)=>satir(s,s+'.'+i,t)))};
    const bul=()=>{const q=duz(ara.value);ust.hidden=!!q;if(!q)return konular();const out=[];
      for(const x of qSubs()){const d=dersOf(x.id),dn=duz(x.n);if(dn.startsWith(q))out.push([1,x.id,'',dersAd(x.id),d?'Karışık test':'']);
        if(d)d.t.forEach((t,i)=>{const n=duz(t),p=n.indexOf(q);if(p<0)return;out.push([p===0?0:n[p-1]===' '?2:3,x.id,x.id+'.'+i,t,dersAd(x.id)])})}
      out.sort((a,b)=>a[0]-b[0]);
      lis.replaceChildren(...(out.length?out.slice(0,40).map(o=>satir(o[1],o[2],o[3],o[4]||' ')):[h('p',{class:'qx-bosk',text:'“'+ara.value.trim()+'” adında ders ya da konu yok. Eklemek için Konular sayfasındaki Konu ekle’yi kullan.'})]))};
    ara.oninput=bul;ust.append(...dersIzgara(s,x=>{s=x;const d=dersOf(x);if(!d||!d.t.length)return tamam(x,'');konular();studoraMotion.reveal(lis)}));konular();
    if(window.KIS)setTimeout(()=>ara.focus(),340);
    return[h('div',{class:'sh'},[h('span'),h('b',{text:'Ders ve konu'}),h('button',{class:'tb b',type:'button',text:'Kapat',onclick:()=>kapat()})]),h('label',{class:'qx-ara'},[ik('ara'),ara]),ust,lis]},'qx-s qx-secici')}

function gunSec(f,bitti){const t=today(),min=addD(t,-365);openSheet(kapat=>{const g=h('input',{type:'date',max:t,min,value:f.d||t,'aria-label':'Tarih'});
  const koyG=d=>{if(!/^\d{4}-\d\d-\d\d$/.test(d)||d>t||d<min)return toast('Son bir yıl içinden bir gün seç');f.d=d===t?'':d;kapat();bitti()};
  return[h('div',{class:'sh'},[h('span'),h('b',{text:'Hangi gün çözdün?'}),h('button',{class:'tb b',type:'button',text:'Kapat',onclick:()=>kapat()})]),
    h('div',{class:'qx-gunler'},[0,1,2].map(i=>{const d=addD(t,-i);return dg((f.d||t)===d?'on':'',{onclick:()=>koyG(d)},h('b',{text:i===2?'Önceki gün':gunAdi(d)}),h('small',{text:new Date(d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',weekday:'long'})}))})),
    h('label',{class:'qx-tar'},[ik('tak'),h('span',{text:'Başka bir gün'}),g]),h('button',{type:'button',class:'btn qx-tur',text:'Bu günü seç',onclick:()=>koyG(g.value)})]},'qx-s')}

/* formun kendisi; opt.kaydet(f) kayıt düğmesinde çağrılır */
function formKur(f,opt){const kok=h('div',{class:'qx-f'});let sureAcik=f.m>0;
  const secK=h('div',{class:'qx-secim'}),mGun=dg('qx-mini',{'aria-label':'Gün seç',onclick:()=>gunSec(f,gunCiz)}),mSure=dg('qx-mini',{onclick:()=>{sureAcik=!sureAcik;if(!sureAcik)f.m=0;sureCiz();if(sureAcik){studoraMotion.reveal(sureK);if(window.KIS)sureK.querySelector('input').focus()}}}),sureK=h('div',{class:'qx-sure'});
  const gunCiz=()=>{mGun.replaceChildren(ik('tak'),f.d?gunAdi(f.d):'Bugün');mGun.classList.toggle('on',!!f.d)};
  const sureCiz=()=>{mSure.replaceChildren(ik('saat'),f.m?f.m+' dk':'Süre');mSure.classList.toggle('on',sureAcik);mSure.setAttribute('aria-expanded',String(sureAcik));sureK.hidden=!sureAcik;if(!sureAcik)return;
    const g=h('input',{type:'number',inputmode:'numeric',min:'0',max:'600',placeholder:'dk',value:f.m||'','aria-label':'Süre, dakika'});g.oninput=()=>{f.m=Math.max(0,Math.min(600,parseInt(g.value)||0));isaret();mSure.lastChild.data=f.m?f.m+' dk':'Süre'};
    const c=[10,20,30,40,60].map(n=>dg('',{onclick:()=>{f.m=f.m===n?0:n;g.value=f.m||'';isaret();mSure.lastChild.data=f.m?f.m+' dk':'Süre'}},String(n))),isaret=()=>c.forEach((b,i)=>b.classList.toggle('on',f.m===[10,20,30,40,60][i]));
    sureK.replaceChildren(h('span',{text:'Dakika'}),...c,g);isaret()};
  function secCiz(){const l=sonlar();
    if(f.s===null&&!l.length){secK.replaceChildren(h('p',{class:'qx-et',text:'Önce dersi seç'}),...dersIzgara(null,s=>{f.s=s;f.tp='';const d=dersOf(s);if(d&&d.t.length)secici(f,secCiz);secCiz()}));sayCiz();return}
    const d=f.s===null?null:dersOf(f.s),t=tpN(f.tp),diger=l.filter(x=>x.s!==f.s||x.tp!==(f.tp||'')).slice(0,8);
    secK.replaceChildren(dg('qx-sec',{style:f.s===null?'':'--c:'+qcol(f.s),'aria-label':'Ders ve konuyu değiştir',onclick:()=>secici(f,()=>{secCiz();studoraMotion.reveal(secK.firstChild)})},
        f.s===null?ik('arti','qx-r'):rozet(f.s),h('span',{class:'qx-ka'},f.s===null?[h('b',{text:'Ders ve konu seç'})]:[h('b',{text:t||nm(f.s)}),h('small',{text:t?dersAd(f.s):d?(d.t.length?(d.g+', karışık test'):d.g):'Konusuz kayıt'})]),ik('asagi')),
      ...(diger.length?[h('div',{class:'qx-son'+(window.KIS?'':' hscroll'),'aria-label':'Son kullandıkların'},diger.map(x=>dg('',{style:'--c:'+qcol(x.s),onclick:()=>{f.s=x.s;f.tp=x.tp;secCiz();studoraMotion.reveal(secK.firstChild)}},h('i'),h('span',{text:secAd(x)}))))]:[]));
    sayCiz()}
  /* soru sayısı */
  const ozel=h('input',{type:'number',inputmode:'numeric',min:'1',max:String(EN),placeholder:'Başka','aria-label':'Soru sayısını yaz'});ozel.oninput=()=>{toplam(f,ozel.value);sayCiz('ozel')};ozel.onchange=()=>f.marks.length&&goster();
  const boyK=h('div',{class:'qx-boy'},[...boylar().map(n=>dg('',{'data-n':n,onclick:()=>{if(f.kilit&&f.marks.length===n)return;toplam(f,n);sayCiz();goster()}},String(n))),ozel]);
  /* optik: yanlışa bir, boşa iki dokunuş */
  const op=h('div',{class:'qx-o','aria-hidden':'true'}),opS=h('div',{class:'qx-oran'},TUR.map(k=>h('i',{class:k}))),ip=h('span'),sil=dg('qx-link',{onclick:()=>{f.marks=[];f.sira=[];f.kilit=false;sayCiz()}},'Temizle'),opK=h('div',{class:'qx-opk'},[op,opS,h('p',{class:'qx-ip'},[ip,sil])]);
  op.onclick=e=>{const el=e.target.closest('b');if(!el)return;const i=[...op.children].indexOf(el),y=TUR[(TUR.indexOf(f.marks[i])+1)%3];f.marks[i]=y;if(y!=='c')dokun(f,y);el.className=y;try{navigator.vibrate&&navigator.vibrate(5)}catch(x){}
    if(!RM)studoraMotion.play(el,[{transform:'scale(.72)'},{transform:'scale(1.12)',offset:.55},{transform:'none'}],{duration:230});sayCiz('op')};
  const giris={},adim=h('div',{class:'qx-uc'},TUR.map(k=>{const g=giris[k]=h('input',{type:'number',inputmode:'numeric',min:'0',max:String(EN),'aria-label':AD3[k]});
    g.oninput=()=>{koy(f,k,g.value);sayCiz(k)};g.onfocus=()=>g.select();g.onblur=()=>{g.value=say3(f)[k]};g.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();kay.click()}};
    const art=n=>{koy(f,k,say3(f)[k]+n);sayCiz();if(!RM)studoraMotion.play(g,[{transform:'translateY('+(n>0?5:-5)+'px)',opacity:.5},{transform:'none',opacity:1}],{duration:150})};
    return h('div',{class:k},[h('span',{text:AD3[k]}),h('div',{},[tekrar(dg('',{'aria-label':AD3[k]+' azalt'},ik('eksi')),()=>art(-1)),g,tekrar(dg('',{'aria-label':AD3[k]+' artır'},ik('arti')),()=>art(1))])])}));
  const kay=h('button',{type:'button',class:'btn qx-tur',onclick:()=>opt.kaydet(f,op)});
  function sayCiz(kim){const o=say3(f),n=f.marks.length,buyuk=n>60;
    for(const k of TUR)if(kim!==k)giris[k].value=o[k];
    boyK.querySelectorAll('button').forEach(b=>{const on=f.kilit&&+b.dataset.n===n;b.classList.toggle('on',on);b.setAttribute('aria-pressed',String(on))});
    if(kim!=='ozel')ozel.value=f.kilit&&!boyK.querySelector('button.on')?n:'';ozel.classList.toggle('on',!!ozel.value);
    opK.hidden=!n;op.hidden=buyuk;opS.hidden=!buyuk;
    if(kim!=='op'&&!buyuk){const v=op.childElementCount;for(let i=v;i<n;i++)op.append(h('b',{class:f.marks[i]+(RM?'':' yeni'),style:'--i:'+Math.min(24,i-v),text:String(i+1)}));while(op.childElementCount>n)op.lastChild.remove();
      [...op.children].forEach((e,i)=>{const y=f.marks[i];if(!e.classList.contains(y))e.className=y})}
    if(buyuk)[...opS.children].forEach((e,i)=>e.style.flexGrow=o[TUR[i]]);
    ip.textContent=n?(buyuk?'':'Yanlışa bir, boşa iki kez dokun'):'';
    kay.disabled=!n||f.s===null;kay.replaceChildren(...(n?[h('span',{text:opt.yaz?opt.yaz:sayi(n)+' soruyu kaydet'}),h('small',{text:'net '+fnet(net(o.c,o.w))+', '+yz(o.c/n)+' doğru'})]:[h('span',{text:opt.yaz||'Soru sayısını seç'})]))}
  const goster=()=>requestAnimationFrame(()=>kay.scrollIntoView({block:'nearest',behavior:RM?'auto':'smooth'}));
  gunCiz();sureCiz();secCiz();
  kok.append(h('div',{class:'qx-kb'},[h(opt.baslik?'b':'h2',{text:opt.baslik||'Soru ekle'}),h('div',{class:'qx-minik'},[mSure,mGun])]),sureK,secK,h('div',{class:'qx-et2',text:'Kaç soru?'}),boyK,opK,adim,kay);
  return kok}

/* ---------- ekleme ---------- */
/* kronometreden gelince: ders, konu ve (soru çözümü oturumuysa) süre hazır gelir */
let pre=null,HAZIR=null;   /* HAZIR: "Sayaçla çöz" ile başlanan konu; oturum bitince form o konuyla açılır */
function oturum(s){const l=S.log||[],H=HAZIR&&HAZIR.s===s&&Date.now()-HAZIR.t<144e5?HAZIR:null;
  for(let i=l.length-1;i>=0&&i>l.length-8;i--){const e=l[i];if(e.d!==today()||Date.now()-(e.t||0)>12e5)continue;
    if(e.s===s)return{tp:/^[^.:]+\.\d+$/.test(e.tp||'')?e.tp:H?H.tp:'',m:H?e.m:0};if(e.s==='x:soru'&&e.tp==='c:'+s)return{tp:H?H.tp:'',m:e.m}}
  return H?{tp:H.tp}:{}}
window.soruAc=(s,x)=>{if(s==='x:paragraf')s='paragraf';pre={s,...oturum(s),...x};HAZIR=null;go('soru');if(location.hash==='#soru')drawIfStale()};
function ekleCiz(){const ids=new Set(qSubs().map(x=>x.id));
  if(pre&&ids.has(pre.s)){F.s=pre.s;F.tp=pre.tp&&tpN(pre.tp)?pre.tp:'';F.d='';F.m=pre.m||0}pre=null;
  if(F.s!==null&&!ids.has(F.s)){F.s=null;F.tp=''}
  if(F.s===null){const l=sonlar()[0];if(l){F.s=l.s;F.tp=l.tp}}
  kEkle.replaceChildren(formKur(F,{kaydet:ekle}))}
/* Başka cihaz araya girince app.js güncel belgeyi alır ve henüz yazılmamış son işlem düşerdi.
   Son 90 saniyenin soru işlemleri burada tutulur; belge değiştiğinde eksik olan yeniden uygulanır. */
let ISLEM=[];
const islem=(tur,r)=>{ISLEM=ISLEM.filter(x=>x.r.i!==r.i&&Date.now()-x.t<9e4);ISLEM.push({tur,r:{...r},t:Date.now()})};
function yenidenUygula(){let n=0;for(const x of ISLEM){if(Date.now()-x.t>9e4)continue;const q=qs(),e=q.find(y=>y.i===x.r.i);
    if(x.tur==='sil'){if(e){S.qs=q.filter(y=>y!==e);n++}}else if(!e){q.push({...x.r});n++}else if(x.tur==='degis'&&['d','s','c','w','b','tp','m'].some(k=>e[k]!==x.r[k])){for(const k of['tp','m'])delete e[k];Object.assign(e,x.r);n++}}
  if(n){save();setTimeout(()=>toast('Diğer cihazındaki değişiklikler alındı, soru kaydın korundu'),30)}}
const yayin=()=>setTimeout(()=>{try{if(typeof frPub==='function')frPub()}catch(e){}},400);
const kayitOf=f=>{const o=say3(f),r={d:f.d||today(),s:f.s||'',...o};if(f.tp&&f.tp.split('.')[0]===f.s)r.tp=f.tp;if(f.m>0)r.m=f.m;return r};
/* kaydın ait olduğu konu (yoksa ders) son 60 soruda ne durumda */
const seviye=(H,r)=>{const k=r.tp||(r.s==='paragraf'?H.pk:''),x=k&&H.konu.get(k);if(x)return x.sv;const d=H.ders.get(r.s||'');return d?A.pencere(d.l,A.SON):null};
function ekle(f,op){const n=f.marks.length;if(!n)return toast('Önce soru sayısını gir');if(f.s===null)return toast('Önce dersi seç');
  const r={i:'q'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),...kayitOf(f),t:Date.now()},bugun=r.d===today(),v0=seviye(hesap(),r),b0=A.topla(qs().filter(e=>e.d===today())).n;
  const yer=bugun&&!RM&&!op.hidden?[...op.children].slice(0,60).map(e=>({r:e.getBoundingClientRect(),y:e.className})):null;
  qs().push(r);if(S.qs.length>1500)S.qs=S.qs.slice(-1500);islem('ekle',r);touch();save();yayin();temiz();
  const v1=seviye(hesap(),r),ad=secAd(r);
  Object.assign(f,{marks:[],sira:[],kilit:false,m:0});
  if(page.scrollTop>0)page.scrollTo({top:0,behavior:RM?'auto':'smooth'});
  SONUC={r,ad,v0:v0&&v0.n>=10?A.oran(v0):null,v1:A.oran(v1),t:Date.now()};
  bugunCiz({eski:bugun?b0:null,yer});analizCiz();ekleCiz();sigYaz();
  toast('+'+n+' soru eklendi ✓');
  if(bugun&&b0<QG()&&b0+n>=QG())setTimeout(party,RM?0:700)}
function geriAl(r){S.qs=qs().filter(x=>x.i!==r.i);islem('sil',r);save();yayin();SONUC=null;Object.assign(F,formYap({s:r.s||'',tp:r.tp||'',d:r.d===today()?'':r.d,m:r.m||0,kilit:true,marks:TUR.flatMap(k=>Array(r[k]).fill(k))}));draw();toast('Kayıt geri alındı')}
function party(){toast('Günlük soru hedefi tamam');if(RM)return;const H=$('#qx-bugun'),r=H.getBoundingClientRect(),C=['#d6f43c','#fff','#5cf0a6','#8fd3ff','#ffb347'];
  for(let i=0;i<36;i++){const p=h('i',{class:'kt-sp'}),a=-Math.PI/2+(Math.random()-.5)*2.4,d=110+Math.random()*170,s=5+Math.random()*7;p.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;width:'+s+'px;height:'+s+'px;background:'+C[i%5];document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+(Math.sin(a)*d+130)+'px)) rotate('+(Math.random()*600)+'deg)',opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>p.remove())}}

/* ---------- bugün: günün optiği ---------- */
let SONUC=null,sonucT=0;
function optikSvg(dizi,hedef){const n=dizi.length,top=Math.max(n,hedef),per=top<=200?1:top<=400?2:top<=1000?5:10;
  /* çok soru varsa her yuvarlak birkaç soruyu temsil eder; oranlar korunur */
  let D=dizi;if(per>1){const o={c:0,w:0,b:0};dizi.forEach(x=>o[x]++);const kac=Math.round(n/per),p=TUR.map(k=>[k,Math.floor(o[k]/per),o[k]%per]);let kal=kac-p.reduce((a,x)=>a+x[1],0);[...p].sort((a,b)=>b[2]-a[2]).forEach(x=>{if(kal>0){x[1]++;kal--}});D=p.flatMap(x=>Array(x[1]).fill(x[0]))}
  const hc=Math.ceil(hedef/per),hucre=Math.max(hc,D.length),az=hucre<=40,sut=az?10:20,sat=Math.ceil(hucre/sut),x0=az?32:36,ara=az?12:8,p=(330-x0-ara*(sut/5-1))/sut,yr=az?9.4:5.05,sh=az?24:15.4,H=Math.round(sat*sh);let s='';
  for(let i=0;i<sat;i++){const y=sh*(i+.5),son=Math.min((i+1)*sut,hucre);
    s+='<rect class="t'+(D.length>=son?' on':'')+'" x="0" y="'+(y-2.2).toFixed(1)+'" width="10" height="4.4" rx="1"/><text x="'+(x0-6)+'" y="'+(y+3.1).toFixed(1)+'">'+(i*sut*per+1)+'</text>';
    for(let j=i*sut;j<son;j++){const x=x0+p*(j%sut+.5)+ara*Math.floor(j%sut/5),d=D[j]||(j>=hc?'z':'o'),q=yr*.36;
      s+='<g class="'+d+'" transform="translate('+x.toFixed(1)+' '+y.toFixed(1)+')"><circle r="'+yr+'"/><path d="M'+-q+' '+-q+'L'+q+' '+q+'M'+q+' '+-q+'L'+-q+' '+q+'"/></g>'}}
  return{html:'<svg class="qx-opt'+(az?' az':'')+'" viewBox="0 0 330 '+H+'" role="img" aria-label="'+n+' soru, hedef '+hedef+'">'+s+'</svg>',per,dolu:D.length}}
function bugunCiz(o={}){const l=qs().filter(e=>e.d===today()).sort((a,b)=>(a.t||0)-(b.t||0)),t=A.topla(l),g=QG(),dizi=l.flatMap(e=>TUR.flatMap(k=>Array(e[k]||0).fill(k))),V=optikSvg(dizi,g),tamam=t.n>=g;
  const sv=h('div',{class:'qx-ok'});sv.innerHTML=V.html;const sy=h('b',{text:sayi(t.n)});
  const alt=h('div',{class:'qx-alt'});
  kBugun.classList.toggle('tam',tamam);
  kBugun.replaceChildren(h('div',{class:'qx-bu'},[h('div',{class:'qx-bs'},[h('span',{text:'Bugün'}),sy,h('em',{text:'soru'})]),
      dg('qx-hdf'+(tamam?' on':''),{'aria-label':'Günlük hedef '+g+' soru, değiştir',onclick:hedefSayfa},ik(tamam?'tik':'hedef'),tamam?'Hedef tamam':'Hedef '+sayi(g))]),sv,alt);
  altCiz(alt,t,V.per);
  /* yeni işaretler formdan buraya uçar, yerine oturunca dolar */
  if(o.eski!=null&&!RM&&t.n>o.eski){const G=[...sv.querySelectorAll('g')],bas0=Math.round(o.eski/V.per),yeni=G.slice(bas0,V.dolu),kay=page.scrollTop;
    const say=performance.now(),git=x=>{const k=Math.min(1,(x-say)/640),e=1-Math.pow(1-k,3);sy.textContent=sayi(Math.round(o.eski+(t.n-o.eski)*e));if(k<1&&sy.isConnected)requestAnimationFrame(git);else sy.textContent=sayi(t.n)};requestAnimationFrame(git);
    const yr=o.yer&&o.yer.length?yeni.map((e,i)=>[e,o.yer[Math.min(o.yer.length-1,i*V.per)],e.firstChild.getBoundingClientRect()]):yeni.map(e=>[e]);
    yr.forEach(([e,a,b],i)=>{const gec=Math.min(i*16,420),dol=gec+(a?430:0);
      studoraMotion.play(e.firstChild,[{transform:'scale(.2)',opacity:0},{transform:'scale(1.35)',opacity:1,offset:.6},{transform:'none',opacity:1}],{duration:300,delay:dol,fill:'backwards'});
      if(!a||!b||!b.width)return;const u=h('i',{class:'qx-uc1 '+a.y.split(' ')[0]});u.style.cssText='left:'+a.r.left+'px;top:'+a.r.top+'px;width:'+a.r.width+'px;height:'+a.r.height+'px';document.body.append(u);
      const dx=b.left+b.width/2-(a.r.left+a.r.width/2),dy=b.top+b.height/2+kay-(a.r.top+a.r.height/2),z=b.width/a.r.width;
      studoraMotion.play(u,[{transform:'none'},{transform:'translate('+dx*.35+'px,'+dy*.62+'px) scale('+(z+(1-z)*.5)+')',offset:.5},{transform:'translate('+dx+'px,'+dy+'px) scale('+z+')'}],{duration:470,delay:gec,fill:'both',easing:'cubic-bezier(.45,.05,.25,1)'}).finished.then(()=>u.remove(),()=>u.remove())})}}
function altCiz(alt,t,per){clearTimeout(sonucT);const s=SONUC&&Date.now()-SONUC.t<11000?SONUC:null;
  const lej=()=>alt.replaceChildren(...(t.n?[...TUR.map(k=>h('span',{class:k},[h('i'),t[k]+' '+kucuk(AD3[k])])),h('b',{text:'net '+fnet(net(t.c,t.w))})]:[h('span',{class:'qx-sus',text:'Henüz soru girmedin'})]),...(per>1?[h('small',{text:'Her yuvarlak '+per+' soru'})]:[]));
  if(!s)return lej();
  const f=s.v0==null?0:Math.round(s.v1*100)-Math.round(s.v0*100);
  alt.replaceChildren(h('p',{class:'qx-sonuc'},[ik('tik'),h('span',{},[...(s.r.d!==today()?[gunAdi(s.r.d)+' için kaydedildi. ']:[]),h('b',{text:s.ad}),s.v0==null?' '+yz(s.v1)+' ile başladı':f?' '+yz(s.v0)+dan(Math.round(s.v0*100))+' '+yz(s.v1)+(f>0?'’e çıktı':'’e indi').replace('’e',yonE(Math.round(s.v1*100))):' '+yz(s.v1)+' düzeyinde kaldı'])]),dg('qx-link',{onclick:()=>geriAl(s.r)},'Geri al'));
  studoraMotion.reveal(alt);sonucT=setTimeout(()=>{if(!alt.isConnected)return;SONUC=null;lej();studoraMotion.reveal(alt)},Math.max(0,11000-(Date.now()-s.t)))}

/* günlük hedef: son iki haftana ve sınava göre */
function hedefSayfa(){let g=QG();const r=A.donem(qs(),30,today()),ort=r.gunler.size?Math.round(r.simdi.n/r.gunler.size):0,kal=S.goal?A.gunNo(S.goal)-A.gunNo(today()):0,gun7=[...Array(7).keys()].filter(i=>(r.gunler.get(r.son-i)||0)>=QG()).length;
  openSheet(kapat=>{const v=h('b'),acik=h('p',{class:'qx-hac'}),hiz=h('div',{class:'qx-boy qx-hh'}),oneri=[40,60,80,100,150,200];
    const ciz=()=>{v.textContent=sayi(g);hiz.querySelectorAll('button').forEach((b,i)=>b.classList.toggle('on',oneri[i]===g));acik.textContent=(ort?'Soru çözdüğün günlerde ortalaman '+ort+'. ':'')+(kal>0&&kal<900?'Bu hedefle sınava kadar '+sayi(g*kal)+' soru çözmüş olursun.':'')};
    const de=n=>{g=Math.max(10,Math.min(1000,g+n));ciz()};
    hiz.append(...oneri.map(n=>dg('',{onclick:()=>{g=n;ciz()}},String(n))));ciz();
    return[h('div',{class:'sh'},[h('span'),h('b',{text:'Günlük soru hedefi'}),h('button',{class:'tb b',type:'button',text:'Kapat',onclick:()=>kapat()})]),
      h('div',{class:'qx-hs'},[tekrar(dg('',{'aria-label':'Hedefi azalt'},ik('eksi')),()=>de(-10)),h('div',{},[v,h('small',{text:'soru'})]),tekrar(dg('',{'aria-label':'Hedefi artır'},ik('arti')),()=>de(10))]),hiz,acik,
      ...(r.simdi.n?[h('p',{class:'qx-hac',text:'Son 7 günün '+gun7+' gününde '+sayi(QG())+' soruluk hedefini tutturdun.'})]:[]),
      h('button',{type:'button',class:'btn qx-tur',text:'Hedefi kaydet',onclick:()=>{S.qg=g;save();kapat();draw()}})]},'qx-s')}

/* ---------- önce bunları çöz ---------- */
let HEPSI=false;
const isaretli=s=>{const d=dersOf(s);return!!d&&d.t.filter((_,i)=>durum(s+'.'+i)).length>=3};   /* konu durumlarını gerçekten işaretliyor mu */
const neden=x=>{const {w,b,n}=x.sv,p=w/Math.max(1,w+b),s=x.k.split('.')[0],say='Son '+n+' soruda '+w+' yanlış, '+b+' boş. ',a0=Math.round(A.oran(x.ev)*100),a1=Math.round(A.oran(x.sv)*100);
  return x.son>=14?x.son+' gündür bu konudan çözmedin. Kısa bir tekrarla başla.':x.ev.n>=20&&a1-a0>=7?'Son '+n+' soruda %'+a0+dan(a0)+' %'+a1+yonE(a1)+' çıktı. Aynı tempoda devam et.':x.ev.n>=20&&a0-a1>=7?'Son '+n+' soruda %'+a0+dan(a0)+' %'+a1+yonE(a1)+' indi. Önce yanlışlarının çözümüne bak.':!durum(x.k)&&A.oran(x.sv)<.5&&isaretli(s)?say+'Konular’da başlamadı görünüyor; önce konuyu çalış.':p>=.68?say+'Yeni teste geçmeden yanlışlarının çözümüne bak.':p<=.42?say+'Konuya dönüp kolay bir testle başla.':say+'Konuyu gözden geçirip 15 soru çöz.'};
function onceCiz(H){const l=A.oncelik(H,agirlik),L=l.filter(x=>x.kazanc>=(x.ag.kaba?.05:.1));kOnce.hidden=!H.hepsi.length;if(!H.hepsi.length)return;
  const kaba=L.length&&L[0].ag.kaba,b=bas('Önce bunları çöz',dg('qx-bilgi',{'aria-label':'Bu liste nasıl hesaplanıyor?',onclick:()=>bilgiSayfa(kaba)},ik('bilgi')));
  if(!L.length){kOnce.replaceChildren(b,h('p',{class:'qx-bosk',text:l.length?'Son testlerinde bütün konuların %85 doğruluğun üstünde. Yeni bir konudan soru çözdüğünde burada sıralanır.':'Soru eklerken konuyu da seç. Bir konudan 10 soru girince sana en çok net getirecek konular burada sıralanır.'}));return}
  const goster=HEPSI?L.slice(0,10):L.slice(0,3);
  kOnce.replaceChildren(b,h('p',{class:'qx-alt1',text:kaba?'Son testlerine ve dersin sınavdaki ağırlığına göre sıralı.':'Doğruluğun %85’e çıkarsa sınavda kazanacağın yaklaşık net.'}),
    h('ol',{class:'qx-ol'},goster.map((x,i)=>{const o=A.oran(x.sv);return h('li',{},dg('qx-os',{style:'--c:'+qcol(x.s),onclick:()=>konuSayfa(x.k)},h('span',{class:'qx-no',text:String(i+1)}),
      h('span',{class:'qx-og'},[h('b',{text:tpN(x.k)}),h('small',{text:[dersAd(x.k==='paragraf'?'paragraf':x.k.split('.')[0]),x.ag.top?'sınavda '+x.ag.top+' soru':sinavTxt(x.k)].filter(Boolean).join(', ')})]),
      h('span',{class:'qx-kz'},x.ag.kaba?[]:[h('b',{text:'+'+sayi(x.kazanc,1)}),h('small',{text:'net'})]),
      h('span',{class:'qx-yol',role:'img','aria-label':yz(o)+' doğru, hedef %85'},[h('i',{style:'width:'+Math.round(o*100)+'%'}),h('em',{style:'left:'+Math.max(2,Math.min(74,Math.round(o*100)))+'%',text:yz(o)}),h('u')]),
      h('span',{class:'qx-nd',text:neden(x)})))})),
    ...(L.length>3?[dg('qx-tum',{onclick:()=>{HEPSI=!HEPSI;onceCiz(H)}},HEPSI?'Daha az göster':'Sıradaki '+Math.min(7,L.length-3)+' konuyu göster')]:[]))}
function bilgiSayfa(kaba){openSheet(kapat=>[h('div',{class:'sh'},[h('span'),h('b',{text:'Sıralama nasıl yapılıyor?'}),h('button',{class:'tb b',type:'button',text:'Kapat',onclick:()=>kapat()})]),
  h('div',{class:'qx-bm'},(kaba?['Her konunun son 60 sorusuna bakılır. Eski testlerin bugünkü durumunu gölgelemez.','Dersin sınavdaki soru sayısı ile o konudaki net kaybın birlikte tartılır.','10 sorudan az çözdüğün konular listeye girmez; tek bir kısa test sıralamayı değiştirmez.']
    :['Her konunun son 60 sorusuna bakılır. Eski testlerin bugünkü durumunu gölgelemez.','Konudan sınavda çıkan ortalama soru sayısı kullanılır (2018–2026). Az çıkan konu, doğruluğun düşük olsa bile altta kalır.','Şu anki net oranınla %85 doğruluktaki net oranın arasındaki fark, bu soru sayısıyla çarpılır. Sonuç bir tahmindir; asıl netini denemede görürsün.','10 sorudan az çözdüğün konular listeye girmez.']).map(t=>h('p',{text:t})))],'qx-s')}

/* ---------- gidişat ---------- */
const DONEM=[[7,'7 gün'],[30,'30 gün'],[91,'3 ay'],[0,'Tümü']];
let DON=+LS.al('soru_donem',30),OLC='n',SEC=-1;if(!DONEM.some(x=>x[0]===DON))DON=30;
const tavan=x=>[5,10,20,30,40,50,60,80,100,120,150,200,250,300,400,500,600,800,1000,1500,2000,3000,5000].find(y=>y>=x)||Math.ceil(x/5000)*5000;
const T12=n=>new Date(n*864e5+432e5),tarih=(n,o)=>T12(n).toLocaleDateString('tr',{timeZone:'UTC',...o});
function kovaAd(x){if(x.adim===1)return tarih(x.g0,{day:'numeric',month:'short',weekday:'short'});if(x.adim===7){const a=tarih(x.g0,{month:'short'}),b=tarih(x.g1,{month:'short'});return tarih(x.g0,{day:'numeric'})+(a===b?'':' '+a)+' – '+tarih(x.g1,{day:'numeric'})+' '+b}return tarih(x.g0,{month:'long',year:'numeric'})}
function donemCiz(){donemEl.replaceChildren(h('h2',{text:'Gidişat'}),h('div',{class:'qx-seg',role:'tablist','aria-label':'Dönem'},DONEM.map(([n,t])=>dg(n===DON?'on':'',{role:'tab','aria-selected':String(n===DON),onclick:()=>{if(n===DON)return;DON=n;SEC=-1;LS.koy('soru_donem',n);const H=hesap(),r=A.donem(qs(),DON,today());donemCiz();gidisCiz(r);dersCiz(r,H)}},t))))}
const fark=(v,bic)=>v?h('span',{class:'qx-fk '+(v>0?'yuk':'dus')},[h('i'),bic(Math.abs(v))]):h('span',{class:'qx-fk',text:'değişmedi'});
function gidisCiz(r){const a=r.simdi,o=r.once,b7=DON===7,az=a.n<20||o.n<20;
  const olcu=[['n','Soru',sayi(a.n),r.tamOnce&&o.n>=20&&a.n?fark(Math.round((a.n-o.n)/o.n*100),x=>'%'+sayi(x)):null],['a','Doğruluk',a.n?yz(A.oran(a)):'–',az?null:fark(Math.round(A.oran(a)*100)-Math.round(A.oran(o)*100),x=>x+' puan')],['t','Net',sayi(A.net(a),Math.abs(A.net(a))<100?1:0),r.tamOnce&&o.n>=20&&a.n?fark(Math.round(A.net(a)-A.net(o)),x=>sayi(x)):null]];
  const K=r.kova,ml=x=>OLC==='n'?x.n:OLC==='t'?Math.max(0,A.net(x)):x.n>=3?A.oran(x):null,gorev=QG(),enb=Math.max(...K.map(x=>OLC==='a'?0:ml(x)),1),hg=OLC==='n'&&r.adim===1&&gorev<=enb*1.7,mx=OLC==='a'?1:tavan(Math.max(enb,hg?gorev:0)*1.02);
  /* doğruluk: günlükte 7 günlük ortalama çizgisi; tek gün dalgalanması arkada nokta olarak durur */
  let alt0=0;const cizgi=[];if(OLC==='a'){K.forEach((x,i)=>{if(r.adim===1&&K.length>7){const p=A.topla([]);for(let j=Math.max(0,i-6);j<=i;j++){p.c+=K[j].c;p.n+=K[j].n}cizgi.push(p.n>=10?p.c/p.n:null)}else cizgi.push(ml(x))});
    const hep=cizgi.concat(K.map(ml)).filter(x=>x!=null);alt0=hep.length?Math.max(0,Math.min(.6,Math.floor((Math.min(...hep)-.04)*10)/10)):0}
  const yy=v=>(v-alt0)/(mx-alt0)*100,et=v=>OLC==='a'?yz(v):sayi(v);
  const oku=h('div',{class:'qx-oku','aria-live':'polite'}),okuCiz=()=>{const x=K[SEC];if(!x){const g=r.gunler.size,tut=[...r.gunler.values()].filter(n=>n>=gorev).length;
      oku.replaceChildren(...(a.n?[h('b',{text:OLC==='a'?a.c+' doğru, '+a.w+' yanlış, '+a.b+' boş':'Günde ortalama '+sayi((OLC==='t'?A.net(a):a.n)/r.uz,OLC==='t'?1:0)+(OLC==='t'?' net':' soru')}),h('span',{text:OLC==='a'?(o.n>=20?'Önceki dönem '+yz(A.oran(o)):''):r.adim===1?r.uz+' günün '+g+' gününde çözdün'+(tut?', '+tut+' kez hedefe ulaştın':''):g+' gün soru çözdün'})]:[h('span',{text:'Bu dönemde kayıt yok.'})]));return}
    oku.replaceChildren(h('b',{text:kovaAd(x)}),h('span',{class:'qx-3'},x.n?[...TUR.map(k=>h('i',{class:k,text:x[k]+' '+AD3[k][0]})),'net '+fnet(A.net(x))+', '+yz(A.oran(x))]:['Soru yok']))};
  const sec=i=>{SEC=SEC===i?-1:i;[...sutun.children].forEach((e,j)=>e.classList.toggle('sec',j===SEC));grafik.classList.toggle('secili',SEC>=0);okuCiz()};
  const etiket=i=>{const x=K[i];if(b7)return tarih(x.g0,{weekday:'short'});if(x.adim===1){const m=K.length>20?7:Math.ceil(K.length/5);return(K.length-1-i)%m===0?tarih(x.g0,{day:'numeric',month:'short'}):''}
    if(x.adim===7){const y=K[i-1];return(!y?+tarih(x.g1,{day:'numeric'})<22:tarih(y.g1,{month:'numeric'})!==tarih(x.g1,{month:'numeric'}))?tarih(x.g1,{month:'short'}):''}return K.length>12&&(K.length-1-i)%Math.ceil(K.length/8)?'':tarih(x.g0,{month:'short'})};
  const sutun=h('div',{class:'qx-st'},K.map((x,i)=>{const v=ml(x),e=dg('qx-c'+(i===SEC?' sec':'')+(i===K.length-1?' son':''),{'aria-label':kovaAd(x)+': '+x.n+' soru'+(x.n?', '+yz(A.oran(x))+' doğru':''),onclick:()=>sec(i)});
    if(OLC==='n')e.append(h('div',{class:'qx-cb',style:'height:'+yy(x.n).toFixed(1)+'%'},x.n?['b','w','c'].filter(k=>x[k]).map(k=>h('i',{class:k,style:'flex:'+x[k]})):[]));
    else if(OLC==='t')e.append(h('div',{class:'qx-cb tek',style:'height:'+yy(v).toFixed(1)+'%'},v?h('i'):[]));
    else if(v!=null)e.append(h('u',{class:cizgi[i]!=null&&K.length<=13?'':'uf',style:'bottom:'+yy(v).toFixed(1)+'%'}));
    const t=etiket(i);if(t)e.append(h('span',{text:t}));return e}));
  if(window.KIS)sutun.onpointermove=e=>{const c=e.target.closest('.qx-c');if(!c||e.pointerType!=='mouse')return;const i=[...sutun.children].indexOf(c);if(i!==SEC){SEC=-1;sec(i)}},sutun.onpointerleave=e=>{if(e.pointerType==='mouse'&&SEC>=0)sec(SEC)};
  const grafik=h('div',{class:'qx-gr g'+OLC+(K.length>13?' sik':'')+(SEC>=0?' secili':'')},[...(OLC==='a'?[1,(1+alt0)/2,alt0]:[mx,mx/2,0]).map(v=>h('div',{class:'qx-iz1',style:'bottom:'+yy(v)+'%'},h('span',{text:et(v)}))),
    ...(hg?[h('div',{class:'qx-iz1 hd',style:'bottom:'+yy(gorev)+'%'},h('span',{text:'hedef'}))]:[]),...(OLC==='a'&&o.n>=20&&A.oran(o)>alt0?[h('div',{class:'qx-iz1 on',style:'bottom:'+yy(A.oran(o))+'%'})]:[])]);
  if(OLC==='a'){const w=100/K.length,pr=[];let p=[];cizgi.concat(null).forEach((v,i)=>{if(v==null){if(p.length>1)pr.push(p);p=[]}else p.push([(i+.5)*w,100-yy(v)])});
    const sv=h('div',{class:'qx-cz'}),yol=q=>'M'+q.map(x=>x[0].toFixed(2)+' '+x[1].toFixed(2)).join('L');sv.innerHTML='<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'+pr.map(q=>'<path class="al" d="'+yol(q)+'L'+q[q.length-1][0].toFixed(2)+' 100L'+q[0][0].toFixed(2)+' 100Z"/><path class="ci" d="'+yol(q)+'"/>').join('')+'</svg>';grafik.append(sv)}
  grafik.append(sutun);okuCiz();
  kGidis.replaceChildren(h('div',{class:'qx-olc',role:'tablist','aria-label':'Ölçü'},olcu.map(([k,t,v,f])=>dg(k===OLC?'on':'',{role:'tab','aria-selected':String(k===OLC),onclick:()=>{if(k===OLC)return;OLC=k;gidisCiz(r);studoraMotion.reveal(kGidis.querySelector('.qx-gr'))}},h('span',{text:t}),h('b',{text:v}),...(f?[f]:[])))),oku,grafik,
    ...(a.mn>=40?[h('p',{class:'qx-hz'},[ik('saat'),h('span',{},['Soru başına ',h('b',{text:hizTxt(a)}),', süresini girdiğin '+sayi(a.mn)+' soruda'])])]:[]))}

/* ---------- öne çıkanlar ---------- */
function bulguCiz(H){const l=A.bulgular(H,{agirlik,durum,konuVar:s=>{const d=dersOf(s);return!!(d&&d.t.length)},dersler:visible().map(s=>({id:s.id})),hedef:QG()});kBulgu.hidden=!l.length;if(!l.length)return;
  const ad=x=>x.k?tpN(x.k):dersAd(x.s),ac=x=>x.k?()=>konuSayfa(x.k):()=>dersSayfa(x.s),aralik=x=>'Son '+x.a.n+' soruda '+yz(A.oran(x.a))+', öncesinde '+yz(A.oran(x.b));
  const yaz={yukseldi:x=>['yuk','iyi',ad(x)+' yükseliyor',aralik(x),ac(x)],dustu:x=>['dus','kotu',ad(x)+' geriliyor',aralik(x),ac(x)],
    bekliyor:x=>['bekle','uyari',ad(x)+', '+x.gun+' gündür bekliyor',(sinavTxt(x.k)||'').replace(/^s/,'S')||'Unutmadan bir test çöz',ac(x)],
    bittiZayif:x=>['kitap','uyari',ad(x)+' bitti görünüyor ama '+yz(A.oran(x.sv)),'Son '+x.sv.n+' soruda. Konuyu yeniden gözden geçirmeyi düşün.',ac(x)],
    oturdu:x=>['yildiz','iyi',ad(x)+' oturdu: '+yz(A.oran(x.sv)),'Arada bir testle koru, süreni zayıf konulara ayır.',ac(x)],
    yanlisBedeli:x=>['eksi','kotu','Yanlışların 30 günde '+fnet(x.net)+' net götürdü',x.w+' yanlış; her dört yanlış bir doğruyu siliyor.'],
    bosCok:x=>['halka','uyari',ad(x)+': boşların daha fazla','Son '+x.sv.n+' soruda '+x.sv.b+' boş, '+x.sv.w+' yanlış.',ac(x)],
    konusuz:x=>['etiket','uyari','Soruların '+yz(x.pay)+' kadarında konu yok','Konuyu da seçersen hangisinde net kaybettiğin görünür.'],
    dersYok:x=>{const n=x.ders.slice(0,3).map(nm);return['bekle','uyari',(n.length>1?n.slice(0,-1).join(', ')+' ve '+n[n.length-1]:dersAd(x.ders[0]))+' bu ay boş','Son 30 günde soru girmedin.']}};
  kBulgu.replaceChildren(bas('Öne çıkanlar'),h('div',{class:'qx-bl'},l.map(x=>{const [i,ton,b,s,f]=yaz[x.tur](x),ic=[ik(i,'qx-bi '+ton),h('span',{class:'qx-ka'},[h('b',{text:b}),h('small',{text:s})])];return f?dg('qx-bs1',{onclick:f},...ic,ik('sag','qx-ok1')):h('div',{class:'qx-bs1'},ic)})))}

/* ---------- dersler ---------- */
const duzey=x=>!x?'':x.sv.n<5?'az':A.oran(x.sv)>=.8?'iyi':A.oran(x.sv)>=.6?'orta':'zayif';
const kareler=(s,H)=>{const d=dersOf(s);return d&&d.t.length?h('span',{class:'qx-kr','aria-hidden':'true'},d.t.map((t,i)=>{const x=H.konu.get(s+'.'+i);return h('i',{class:duzey(x),title:t+(x?': '+yz(A.oran(x.sv)):': soru yok')})})):null};
let GRP=LS.al('soru_tur','');
function dersCiz(r,H){kDers.hidden=!H.hepsi.length;if(!H.hepsi.length)return;const G=A.oran(r.simdi),subs=qSubs(),gof=s=>{const d=dersOf(s);return d?d.g:OTH};
  const L=[...r.ders].map(([s,a])=>({s,a,o:r.dersOnce.get(s),g:gof(s),p:(a.c+10*G)/(a.n+10)})).sort((x,y)=>x.p-y.p),gr=[...new Set([...subs.map(x=>x.g),...L.map(x=>x.g)])].filter(g=>L.some(x=>x.g===g)||(g!==OTH&&subs.some(x=>x.g===g))),top=g=>L.reduce((a,x)=>a+(x.g===g?x.a.n:0),0);
  if(!gr.includes(GRP))GRP=[...gr].sort((a,b)=>top(b)-top(a))[0]||'';
  const l=L.filter(x=>x.g===GRP),yok=subs.filter(x=>x.g===GRP&&dersOf(x.id)&&!r.ders.has(x.id)),ad=(DONEM.find(x=>x[0]===DON)||[])[1];
  kDers.replaceChildren(bas('Dersler',...(gr.length>1?[h('div',{class:'qx-seg kisa',role:'tablist','aria-label':'Ders türü'},gr.map((g,i)=>dg(g===GRP?'on':'',{role:'tab','aria-selected':String(g===GRP),onclick:()=>{if(g===GRP)return;const y=i-gr.indexOf(GRP);GRP=g;LS.koy('soru_tur',g);dersCiz(r,H);studoraMotion.reveal(kDers.querySelector('.qx-dl'),y)}},g)))]:[])),
    h('div',{class:'qx-dl'},[l.length?h('p',{class:'qx-alt1',text:(DON?'Son '+ad:'Tüm kayıtların')+', zayıftan güçlüye. Her kare bir konu.'}):h('p',{class:'qx-bosk',text:'Bu dönemde '+(gr.length>1?GRP+' derslerinden ':'')+'soru girmedin.'}),
    ...l.map(x=>{const f=x.o&&x.o.n>=20&&x.a.n>=20?Math.round(A.oran(x.a)*100)-Math.round(A.oran(x.o)*100):0,kr=kareler(x.s,H);
      return dg('qx-dr',{onclick:()=>dersSayfa(x.s)},rozet(x.s),h('span',{class:'qx-ka'},[h('b',{text:nm(x.s)}),h('small',{text:sayi(x.a.n)+' soru, net '+fnet(A.net(x.a))})]),h('span',{class:'qx-dv'},[...(f?[fark(f,v=>String(v))]:[]),h('b',{text:yz(A.oran(x.a))})]),...(kr?[kr]:[]))}),
    ...(l.length?[h('p',{class:'qx-lej'},[['iyi','%80 üstü'],['orta','%60–79'],['zayif','%60 altı'],['','soru yok']].map(([c,t])=>h('span',{},[h('i',{class:c}),t])))]:[]),
    ...(yok.length?[h('div',{class:'qx-yok'},[h('span',{text:'Bu dönemde soru yok'}),...yok.map(x=>dg('',{onclick:()=>dersSayfa(x.id)},x.n))])]:[])]))}

/* ---------- konu ve ders sayfaları ---------- */
/* sayacı bu dersle hazırlar */
function sayacla(s,tp){HAZIR=tp?{s,tp,t:Date.now()}:null;const ts=$('#tsub');go('calisma');if(s==='paragraf')s='x:paragraf';
  setTimeout(()=>{if(S&&!S.run&&ts&&[...ts.options].some(o=>o.value===s)){ts.value=s;ts.dispatchEvent(new Event('change',{bubbles:true}))}},220)}
function konuyaGit(s,tp){cur=s;S.last={sid:s,...(tp?{tid:tp}:{})};save();render();go('konu');if(tp)setTimeout(()=>{const e=document.getElementById('t-'+tp);e&&e.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})},520)}
const kapatGit=(kapat,f)=>()=>{kapat();setTimeout(f,RM?60:380)};
const formaKoy=(s,tp)=>{F.s=s;F.tp=tp||'';ekleCiz();page.scrollTo({top:0,behavior:RM?'auto':'smooth'});studoraMotion.reveal(kEkle.querySelector('.qx-secim'))};
const uc3=a=>h('div',{class:'qx-u3'},[h('div',{class:'qx-oran'},TUR.filter(k=>a[k]).map(k=>h('i',{class:k,style:'flex-grow:'+a[k]}))),h('div',{class:'qx-alt'},TUR.map(k=>h('span',{class:k},[h('i'),sayi(a[k])+' '+kucuk(AD3[k])])))]);
const kut=(b,t)=>h('div',{},[h('b',{text:b}),h('small',{text:t})]);
function baslik(s,ad,alt){return h('div',{class:'qx-sb'},[rozet(s),h('div',{},[h('h2',{text:ad}),h('small',{text:alt})])])}
/* son testler: her sütun bir test, eskiden yeniye */
function testler(l){const v=l.slice(0,14).reverse();return h('div',{class:'qx-tst'},[h('div',{class:'qx-tb'},v.map(e=>h('span',{title:gunAdi(e.d)+': '+tot(e)+' soru, '+yz(e.c/tot(e))},[h('em',{text:String(Math.round(e.c/tot(e)*100))}),h('span',{},['b','w','c'].filter(k=>e[k]).map(k=>h('i',{class:k,style:'flex:'+e[k]})))]))),h('div',{class:'qx-tu'},[h('small',{text:v.length>1?gunKisa(v[0].d):''}),h('small',{text:gunKisa(v[v.length-1].d)})])])}
function konuSayfa(k){const H=hesap(),x=H.konu.get(k),s=k==='paragraf'?k:k.split('.')[0],ad=tpN(k),ag=agirlik(k),st=durum(k);
  openSheet(kapat=>{const t=x?A.topla(x.l):null,on=x&&A.oncelik(H,agirlik).find(y=>y.k===k),e=x&&A.pencere(x.l,A.SON,x.sv.son),d=dersOf(s);
    return[baslik(s,ad,[dersAd(s),d?['başlanmadı','çalışılıyor','bitti'][st]:''].filter(Boolean).join(', ')),
      ...(x?[h('div',{class:'qx-kt'},[kut(yz(A.oran(x.sv)),'son '+x.sv.n+' soruda'),kut(sayi(t.n),'soru çözdün'),kut(fnet(A.net(t)),'net')]),uc3(t),
        ...(e&&e.n>=20?[h('p',{class:'qx-nt'},[ik(A.oran(x.sv)>=A.oran(e)?'yuk':'dus'),h('span',{text:'Önceki '+e.n+' soruda doğruluğun '+yz(A.oran(e))+' idi.'})])]:[]),
        ...(on&&!ag.kaba&&on.kazanc>=.1?[h('p',{class:'qx-nt'},[ik('hedef'),h('span',{text:'Doğruluğun %85’e çıkarsa sınavda yaklaşık +'+sayi(on.kazanc,1)+' net.'})])]:[])]:[h('p',{class:'qx-bosk',text:'Bu konudan henüz soru girmedin.'})]),
      ...(ag&&!ag.kaba?[h('p',{class:'qx-nt'},[ik('bilgi'),h('span',{text:sinavTxt(k,true).replace(/^s/,'S')+'. 2018–2026 ortalaması.'})])]:[]),
      ...(t&&t.mn>=10?[h('p',{class:'qx-nt'},[ik('saat'),h('span',{text:'Soru başına '+hizTxt(t)+' harcıyorsun ('+sayi(t.mn)+' soruda).'})])]:[]),
      ...(x&&x.l.length>1?[h('h3',{text:'Son testlerin'}),testler(x.l)]:[]),
      h('div',{class:'qx-ey'},[h('button',{type:'button',class:'btn qx-tur',onclick:kapatGit(kapat,()=>sayacla(s,k==='paragraf'?'':k))},[ik('sayac'),'Sayaçla çöz']),h('button',{type:'button',class:'btn qx-ik',onclick:kapatGit(kapat,()=>formaKoy(s,k==='paragraf'?'':k))},[ik('arti'),'Soru ekle'])]),
      ...(d?[dg('qx-tum',{onclick:kapatGit(kapat,()=>konuyaGit(s,k))},'Konular’da aç')]:[]),
      ...(x?[h('h3',{text:'Kayıtlar'}),h('div',{class:'qx-ll'},x.l.slice(0,8).map(e=>satir(e,true)))]:[])]},'qx-s')}
function dersSayfa(s){const H=hesap(),x=H.ders.get(s),d=dersOf(s);
  openSheet(kapat=>{const t=x?A.topla(x.l):null,P=x&&A.pencere(x.l,150),kn=d?d.t.map((ad,i)=>({k:s+'.'+i,ad,x:H.konu.get(s+'.'+i)})):[],kz=new Map(A.oncelik(H,agirlik).map(o=>[o.k,o.kazanc]));
    const cz=kn.filter(q=>q.x).sort((a,b)=>(kz.get(b.k)||0)-(kz.get(a.k)||0)||A.oran(a.x.sv)-A.oran(b.x.sv)),ck=kn.filter(q=>!q.x).map(q=>({...q,ag:agirlik(q.k)})).sort((a,b)=>((b.ag&&!b.ag.kaba&&b.ag.pay)||0)-((a.ag&&!a.ag.kaba&&a.ag.pay)||0));
    const hf=[];if(x){for(let i=11;i>=0;i--){const g1=H.b-i*7,l=x.l.filter(e=>{const g=A.gunNo(e.d);return g<=g1&&g>g1-7}),a=A.topla(l);hf.push(a)}}const dolu=hf.filter(a=>a.n>=5).length;
    return[baslik(s,nm(s),d?d.g+(d.t.length?', '+cz.length+' / '+d.t.length+' konudan soru çözdün':''):'Konusuz kayıtlar'),
      ...(x?[h('div',{class:'qx-kt'},[kut(yz(A.oran(P)),'son '+P.n+' soruda'),kut(sayi(t.n),'soru çözdün'),kut(fnet(A.net(t)),'net')]),uc3(t),
        ...(t.mn>=20?[h('p',{class:'qx-nt'},[ik('saat'),h('span',{text:'Soru başına '+hizTxt(t)+' harcıyorsun ('+sayi(t.mn)+' soruda).'})])]:[]),
        ...(dolu>2?[h('h3',{text:'Son 12 hafta'}),h('div',{class:'qx-tst hf'},[h('div',{class:'qx-tb hf'},hf.map((a,i)=>h('span',{title:a.n+' soru'},[h('em',{text:a.n>=5?String(Math.round(A.oran(a)*100)):''}),h('span',{class:a.n>=5?'':'yok'},['b','w','c'].filter(k=>a[k]).map(k=>h('i',{class:k,style:'flex:'+a[k]})))]))),h('div',{class:'qx-tu'},[h('small',{text:'12 hafta önce'}),h('small',{text:'bu hafta'})])])]:[])]:[h('p',{class:'qx-bosk',text:'Bu dersten henüz soru girmedin.'})]),
      ...(cz.length?[h('h3',{text:'Konular'}),h('div',{class:'qx-ll'},cz.map(q=>dg('qx-ky',{onclick:()=>konuSayfa(q.k)},h('i',{class:'qx-kr1 '+duzey(q.x)}),h('span',{class:'qx-ka'},[h('b',{text:q.ad}),h('small',{text:sayi(q.x.n)+' soru, '+once(H.b-q.x.son)})]),h('b',{class:'qx-kv1',text:yz(A.oran(q.x.sv))}),ik('sag','qx-ok1'))))]:[]),
      ...(ck.length&&d?[h('h3',{text:'Hiç soru çözmediklerin'}),h('div',{class:'qx-ll'},ck.map(q=>dg('qx-ky',{onclick:()=>konuSayfa(q.k)},h('i',{class:'qx-kr1'}),h('span',{class:'qx-ka'},[h('b',{text:q.ad}),...(sinavTxt(q.k)?[h('small',{text:sinavTxt(q.k).replace(/^s/,'S')})]:[])]),ik('sag','qx-ok1'))))]:[]),
      h('div',{class:'qx-ey'},[h('button',{type:'button',class:'btn qx-tur',onclick:kapatGit(kapat,()=>formaKoy(s,''))},[ik('arti'),'Soru ekle'])])]},'qx-s')}

/* ---------- kayıtlar ---------- */
let LOGN=0,LOGK=null;
const satir=(e,gunlu)=>{const t=tpN(e.tp);return dg('qx-ky',{'aria-label':(t||nm(e.s))+', düzenle',onclick:()=>kayitSayfa(e.i)},...(gunlu?[]:[rozet(e.s||'')]),h('span',{class:'qx-ka'},[h('b',{text:gunlu?gunAdi(e.d):t||nm(e.s)}),h('small',{class:'qx-3'},[...(gunlu||!dersOf(e.s)?[]:[t?dersAd(e.s):dersOf(e.s).g+', karışık']),...TUR.map(k=>h('i',{class:k,text:e[k]+' '+AD3[k][0]})),...(e.m?[e.m+' dk']:[])])]),
  h('span',{class:'qx-kv'},[h('b',{text:yz(e.c/tot(e))}),h('small',{text:'net '+fnet(net(e.c,e.w))})]),ik('sag','qx-ok1'))};
function logCiz(H){const g=new Map();for(const e of H.hepsi){let x=g.get(e.d);if(!x)g.set(e.d,x=[]);x.push(e)}const G=[...g];kLog.hidden=!G.length;if(!G.length)return;
  if(!LOGK)LOGK=new Set([G[0][0]]);const n=4+LOGN*10;
  kLog.replaceChildren(bas('Kayıtlar',h('small',{text:sayi(qs().length)+' test'})),...G.slice(0,n).map(([d,l])=>{const a=A.topla(l),ac=LOGK.has(d),sec=h('section',{class:'qx-gn'+(ac?' ac':'')}),ic=()=>h('div',{class:'qx-ll'},l.map(e=>satir(e)));
      const hd=dg('qx-gh',{'aria-expanded':String(ac),onclick:()=>{const o=!LOGK.has(d);o?LOGK.add(d):LOGK.delete(d);sec.classList.toggle('ac',o);hd.setAttribute('aria-expanded',String(o));if(o){const e=ic();sec.append(e);studoraMotion.reveal(e)}else sec.lastChild.remove()}},h('b',{text:gunAdi(d)}),h('span',{text:a.n+' soru, net '+fnet(A.net(a))}),ik('asagi'));
      sec.append(hd,...(ac?[ic()]:[]));return sec}),
    ...(G.length>n?[dg('qx-tum',{onclick:()=>{LOGN++;logCiz(H)}},'Daha eski günler')]:[]))}
/* düzenleme: aynı form, kaydın kendi değerleriyle */
function kayitSayfa(id){const r=qs().find(x=>x.i===id);if(!r)return toast('Bu kayıt artık yok');
  const f=formYap({s:r.s||'',tp:tpN(r.tp)?r.tp:'',d:r.d===today()?'':r.d,m:r.m||0,kilit:true,marks:TUR.flatMap(k=>Array(r[k]||0).fill(k))});
  openSheet(kapat=>[h('div',{class:'sh'},[h('span'),h('b',{text:'Kaydı düzenle'}),h('button',{class:'tb b',type:'button',text:'Kapat',onclick:()=>kapat()})]),
    formKur(f,{baslik:secAd(r),yaz:'Değişikliği kaydet',kaydet:()=>{const e=qs().find(x=>x.i===id);if(!e){kapat();return toast('Bu kayıt artık yok')}if(!f.marks.length)return toast('Önce soru sayısını gir');delete e.tp;delete e.m;Object.assign(e,kayitOf(f));islem('degis',e);save();yayin();kapat();draw();toast('Kayıt güncellendi')}}),
    dg('qx-sil',{onclick:()=>{kapat();sil1(id)}},'Kaydı sil')],'qx-s')}
function sil1(id){const q=qs(),i=q.findIndex(x=>x.i===id);if(i<0)return;const r=q[i];S.qs=q.filter(x=>x.i!==id);islem('sil',r);save();yayin();draw();
  cubuk('Kayıt silindi',secAd(r)+', '+tot(r)+' soru','Geri al',()=>{if(qs().some(x=>x.i===id))return;S.qs=[...qs().slice(0,i),r,...qs().slice(i)];islem('ekle',r);save();yayin();draw()})}
/* alttaki küçük bildirim: kronometre sorusu ve silinen kaydı geri alma */
function cubuk(b,s,dugme,f,art,ms=7000){const old=document.querySelector('.sq-nudge');if(old)old.remove();
  const x=h('div',{class:'sq-nudge',role:'status'},[...(art?[h('span',{art})]:[]),h('div',{},[h('b',{text:b}),h('small',{text:s})]),h('button',{type:'button',class:'go',text:dugme,onclick:()=>{x.remove();f()}}),h('button',{type:'button',class:'x','aria-label':'Kapat',text:'×',onclick:()=>x.remove()})]);
  document.body.append(x);setTimeout(()=>{if(x.isConnected){x.classList.add('bye');setTimeout(()=>x.remove(),400)}},ms)}

/* Konular sayfası (konular.js) aynı parçaları ve hesapları kullanır */
window.defterOrtak={A,ik,dg,rozet,nm,dersOf,dersAd,qcol,sayi,yz,once,LS,agirlik,sinavTxt,duzey,hesap,konuSayfa,sayacla,duz,bosta};

/* ---------- çizim ---------- */
function analizCiz(){const H=hesap(),r=A.donem(qs(),DON,today()),bosM=!H.hepsi.length;onceCiz(H);donemEl.hidden=kGidis.hidden=bosM;if(!bosM){donemCiz();gidisCiz(r)}bulguCiz(H);dersCiz(r,H);logCiz(H);sagEl.classList.toggle('bos',bosM);
  let e=sagEl.querySelector('.qx-ilk');if(bosM&&!e){e=h('div',{class:'card qx-k qx-ilk'},[h('h2',{text:'İlk testinden sonra burada'}),h('p',{text:'Hangi konunun sınavda en çok net getireceğini, doğruluğunun haftadan haftaya nasıl değiştiğini ve hiç soru çözmediğin konuları göreceksin.'}),h('p',{text:'Soru eklerken konuyu da seç; analiz konu konu çalışır.'})]);sagEl.append(e)}else if(!bosM&&e)e.remove()}
function draw(){if(!S)return;temiz();if(F.d&&F.g!==today())F.d='';F.g=today();bugunCiz();ekleCiz();analizCiz();sigYaz()}
/* Sayfa yalnızca gösterdiği veri değiştiyse yeniden çizilir. Her gelişte baştan çizmek hem telefonu yoruyordu
   hem de kartların açılış animasyonunu sayfa ekrandayken yeniden oynatıyordu (görünür sıçrama). */
let sigS=null,sigV='',sigU='';
const sig=()=>{const q=S.qs||[],l=q[q.length-1];let vs='';try{vs=visible().map(s=>s.id+':'+s.t.length).join()}catch(e){}
  let st=0;for(const k in S.st)st+=+S.st[k]||0;   /* gerekçeler ve öne çıkanlar konu durumuna da bakar */
  return [today(),QG(),q.length,l?l.i+'/'+l.t:'',vs,st,pre==null?'':'p'+pre.s+pre.tp].join('|')};
/* Konular bekleyen sayfa: satırlarındaki doğruluk, kayıttan sonra boşta tazelenir (kayma sırasında değil) */
const sigYaz=()=>{if(sigS&&window.konuCiz&&curP==='soru')bosta(()=>curP==='soru'&&konuCiz());sigS=S;sigU=S.u;sigV=sig()};
function drawIfStale(){if(!S)return;if(sigS===S&&sigV===sig())return;draw()}
/* başka cihazdan güncel kayıt gelince açık sayfa da yenilenir */
{const r=render;render=function(){const o=r.apply(this,arguments);if(S&&sigS&&sigS!==S)try{if(sigU===S.u)yenidenUygula();if(curP==='soru')drawIfStale()}catch(e){console.warn('Sorular',e)}return o}}
/* ---------- Günlük Sıralama sayfası: "Çalışma süresi | Soru" anahtarı; soru sıralaması burada, günlük ---------- */
let LB='m';
// İki sekme de aynı kitleyi ve gizlilik kurallarını kullanır.
window.refreshQuestionRanks=()=>{if(location.hash==='#siralama'&&LB==='q')dailyDraw(friends())};
function lbMount(){const pgS=$('#p-siralama'),inn=pgS&&pgS.querySelector('.in'),dl=$('#dl-list');if(!inn||!dl||inn.querySelector('.lb-sw'))return!!(inn&&inn.querySelector('.lb-sw'));
  const box=h('section',{class:'sq-rank',id:'sq-rank',hidden:true});dl.after(box);
  const sw=h('div',{class:'duo lb-sw',role:'tablist',style:'--i:0;--n:2'},[h('i',{class:'duo-ind','aria-hidden':'true'}),
    ...[['m','Çalışma süresi'],['q','Çözülen soru']].map(([k,t],j)=>h('button',{type:'button',role:'tab','aria-selected':String(!j),class:j?'':'on','data-k':k,onclick:()=>lbSet(k)},[h('span',{text:t})]))]);
  const lt=inn.querySelector(':scope>h1.lt');if(lt)lt.after(sw);else inn.prepend(sw);
  /* telefonda sağa-sola kaydırarak da geçilir */
  let x0=0,y0=0,on=false;pgS.addEventListener('touchstart',e=>{on=e.touches.length===1;x0=e.touches[0].clientX;y0=e.touches[0].clientY},{passive:true});
  pgS.addEventListener('touchend',e=>{if(!on)return;on=false;const t=e.changedTouches[0],dx=t.clientX-x0,dy=t.clientY-y0;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.5)lbSet(dx<0?'q':'m')},{passive:true});
  return true}
function lbSet(k){if(k===LB)return;LB=k;const sw=$('#p-siralama .lb-sw'),box=$('#sq-rank'),dl=$('#dl-list');if(!sw)return;
  sw.style.setProperty('--i',k==='q'?1:0);sw.querySelectorAll('button').forEach(b=>{b.classList.toggle('on',b.dataset.k===k);b.setAttribute('aria-selected',String(b.dataset.k===k))});
  const show=k==='q'?box:dl,hide=k==='q'?dl:box;hide.hidden=true;show.hidden=false;
  dailyDraw(friends());
  studoraMotion.reveal(show,k==='q'?1:-1)}
{const t=setInterval(()=>{if(lbMount())clearInterval(t)},400)}
addEventListener('hashchange',()=>{if(location.hash==='#siralama')lbMount()});
/* Ders Defteri: Konular'dayken (ve kayma başlarken) sayfa yan tarafta hazırlanır; gelişte çoğunlukla hiçbir şey çizilmez */
page.addEventListener('bookprepare',drawIfStale);
addEventListener('hashchange',e=>{if(location.hash!=='#soru')return;if(/#konu$/.test(e.oldURL||''))(window.requestIdleCallback||(f=>setTimeout(f,350)))(drawIfStale,{timeout:1500});else drawIfStale()});

/* veri bu dosyadan önce geldiyse #soru adresi ana ekrana düşmüş olur; sayfa hazır olunca açılır */
if(S&&location.hash==='#soru'&&curP&&curP!=='soru')route();

/* ---------- kronometre bitince: "soru çözdün mü?" ---------- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#tgo');if(!b||!S||!S.run)return;
  const mins=((S.pa||Date.now())-S.run)/60000,sid=S.rs||'',rt=S.rt||'';if(mins<10)return;
  setTimeout(()=>{if(S.run)return;
    /* çok dersli oturumda "Soru ekle" sonuç ekranının içinde; ayrıca öneri çıkmaz */
    if(window.segNoNudge&&Date.now()-segNoNudge<5000)return;
    cubuk('Bu oturumda soru çözdün mü?',nm(sid)+' için hemen ekleyebilirsin','Ekle',()=>soruAc(sid,rt.split('.')[0]===sid&&tpN(rt)?{tp:rt}:{}),'📝',9000)},250)},true);
})();
