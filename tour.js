/* Studora: tanıtım turu.
   Kart okutmak yerine gerçek arayüzün üstünde gezer: sayfaları açar, ilgili yeri ışıkla gösterir,
   parmak animasyonuyla nasıl yapılacağını canlandırır, bazı adımlarda sırayı kullanıcıya bırakır.
   Başta ve sonda kişisel, "özet" tadında tam ekran sahneler var.
   Her hesaba bir kez gösterilir (S.tour); Ayarlar > Yardım'dan yeniden oynatılır. Turda hiçbir veri değişmez. */
(()=>{
const TV=3;   /* tur sürümü: artarsa herkes turu bir kez daha izler */
const RMo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'};
const q=s=>typeof s==='function'?s():document.querySelector(s);
const nm=()=>{try{return (S.name||S.u||'').split(' ')[0]}catch(e){return''}};

/* ---------- adımlar ---------- */
const STEPS=[
 ...(window.KIS?[
 {p:'home',s:'#p-home .td',t:'Günün, tek karede',b:'Solda bugün ne kadar çalıştığın, sağda son 7 günün. Her ağaç bir gün: çalıştıkça uzar, hedefini tutturunca yıldızı yanar.',fx:'tap'},
 {p:'home',s:'#p-home button.card[data-g="sayac"]',t:'Geri sayım ve serin',b:'Hedefine kalan gün solda, her gün çalıştıkça büyüyen serin sağ üstte. Manzara da saati izler: güneş doğar, batar, akşam kulübenin ışığı yanar.',fx:'tap',at:()=>q('#p-home .cd-str')},
 {p:'home',s:'#p-home .fy',t:'Sana özel öneriler',b:'Her gün neyi tekrar etmen, neye odaklanman gerektiğini Studora kendisi bulur. İşine yaramayanı ✕ ile kaldırırsın, yerine yenisi gelir.',opt:1},
 {p:'home',s:'#p-home .hcat',t:'Her şey iki rafta',b:'Üstte çalışma araçların, altta sosyal tarafın. "Ana ekranı düzenle" ile kartların sırasını sen belirlersin.',blk:'start'},
 ]:[
 {p:'home',s:'#p-home .an-now',t:'Günün, tek karede',b:'Bugün ne kadar çalıştığın burada. Altındaki çamlar son 7 günün: hedefine yaklaştıkça uzar. Başla’ya dokununca sayaç açılır.',fx:'tap',at:()=>q('#p-home .an-go')},
 {p:'home',s:'#p-home .an-cd',t:'Zirveye kalan gün',b:'Sınavına kaç gün kaldığı burada. Günlük hedefini tamamladığında dağın tepesine bayrağın dikilir.',fx:'tap',opt:1},
 {p:'home',s:'#an-next',t:'Sırada ne var?',b:'Kaldığın konu ve bugün neye odaklanman gerektiği burada. İşine yaramayanı ✕ ile kaldırırsın, yerine yenisi gelir.',opt:1},
 {p:'home',s:'#home-list',t:'Her şey iki sekmede',b:'Çalışma ve Sosyal arasında sekmelere dokunarak ya da sayfayı yana kaydırarak geç. Düzenle’ye dokunup araçları taşıyabilir, kullanmadığını gizleyebilirsin.',fx:'swipe',blk:'start'},
 ]),
 {p:'calisma',s:()=>{const c=$('#clock');return c&&c.closest('.card')},t:'Kalbi burada atar',b:'Başlat’a bastığın an süren işler ve arkadaşların seni çalışırken görür. Halkadaki topuzu çevirirsen geri sayım kurarsın.',fx:'knob'},
 {p:'calisma',s:['.ss-thb','#p-calisma .ss-more','#p-calisma .ss-fsb'],t:'Kendi atmosferin',b:'Kütüphane, kar, gece… Tema’dan sayacın görünümünü seç, alttaki düğmeyle tek dokunuşta tam ekran odağa geç.',fx:'tap',at:()=>q('.ss-thb')},
 {p:'calisma',s:'#p-calisma .amb-bar',t:'Kulağına iyi gelen sesler',b:'Yağmur, deniz, şömine, orman. Sesleri karıştır, kendi çalışma ortamını kur. Sayfayı yenilesen de kaldığı yerden çalar.',fx:'tap',opt:1},
 {p:'konu',s:'#p-konu .duo',t:'Sıra sende: Sorular’a geç',b:'Ders Defteri’nde konuların ve soruların yan yana. Anahtara dokun ya da sayfayı sola kaydır.',fx:'swipe',go:'soru'},
 {p:'soru',s:'#sq-add',t:'Her soru sayılır',b:'Doğru, yanlış, boş gir. Hangi derste takıldığını Studora söyler; günlük soru sıralamasında arkadaşlarınla yarışırsın.',fx:'tap',blk:'start'},
 {p:'plan',s:'#p-plan .duo',t:'Sıra sende: Haftalık’a dokun',b:'Hedef ve Plan’da günlük hedefinin yanında koca bir hafta seni bekliyor.',fx:'tap',go:'hafta',at:()=>{const b=document.querySelectorAll('#p-plan .duo button');return b[1]}},
 {p:'hafta',s:'#p-hafta .hp-gw',t:'Haftanı kare kare kur',b:'Alttan bir dersi istediğin gün ve saatin karesine sürükle. Basılı tutup taşı, tepsiye atıp sil. Saat aralığını üstten ayarlarsın.',fx:'drag',blk:'start'},
 {p:'isi',s:['#p-isi .duo','#heat'],t:'Gelişimini izle',b:'Hangi gün ne kadar çalıştın, en verimli saatin hangisi? Denemeler sekmesinde netlerinin yönü ve zayıf derslerin.',fx:'swipe'},
 {p:'home',s:['#p-home .row[data-g="flashcard"]','#p-home #rm-home','#p-home .row[data-g="bahce"]'],t:'Keşfedilmeyi bekleyenler',b:'Kartlık’ta kendi kart setlerini oluştur. Çalışma Odası’nda arkadaşlarınla aynı anda çalış. Odak Bahçesi’nde her oturum bir bitki büyütür.',fx:'tap'},
 {p:'profil',s:'#p-profil .pr-set',t:'Sıra sende: dişliye dokun',b:'Profilin burada. Ayarlar’a sağ üstteki dişliden girersin.',fx:'tap',go:'ayar',pad:6},
 {p:'ayar',s:'#tour-row',t:'Bu tur hep burada',b:'İstediğin zaman buradan yeniden izlersin. Tema, duvar kağıdı ve gizlilik ayarların da bu sayfada.',fx:'tap'}
];

/* ---------- keşif turu (ikinci tur, bitirene +100 SP) ---------- */
const MORE=[
 {p:'odalar',s:'#p-odalar .rm-hero',t:'Çalışma Odası: yalnız değilsin',b:'Bir oda kur, kodunu arkadaşına at. Herkesin sayacı canlı akar; biri başlayınca, mola verince odaya düşer. Pomodoro’yu birlikte başlatırsınız.',fx:'tap'},
 {p:'odalar',s:'#rl',t:'Odaların hep yanında',b:'Odayı küçültüp mini pencereye al: başka sayfada gezerken bile kim çalışıyor, kim molada görürsün. Bilgisayarda pencereyi sitenin dışına bile taşırsın.',fx:'tap',opt:1},
 {p:'arkadas',s:()=>{const i=$('#fr-name');return i&&i.parentElement},t:'Arkadaşını çağır',b:'Kullanıcı adını yaz, istek gönder. Haftalık sürelerinizi karşılaştırır, birbirinizin profilini görürsünüz.',fx:'tap'},
 {p:'siralama',s:['#p-siralama .lb-sw','#dl-list'],t:'Her gün yeni bir yarış',b:'Bugün en çok kim çalıştı, kim en çok soru çözdü? Gece yarısı sıfırlanır; her sabah herkes eşit başlar.',fx:'swipe'},
 {p:'mesajlar',s:['#nt-strip','#ms-q'],t:'Mesajlar ve notlar',b:'Arkadaşına yaz, grup kur. Üstteki notlar 24 saat görünen kısa durumlar. Bir sohbete basılı tutarsan sabitle, sil, engelle çıkar.',fx:'tap'},
 {p:'akis',s:'#p-akis .composer',t:'Akış',b:'Bugün ne çalıştığını paylaş, takıldığın soruyu sor, fotoğraf at. Başkalarının sorularını çözüp yardım edersin.',fx:'tap'},
 {p:'flashcard',s:'#p-flashcard .fx-hero',t:'Kartlık',b:'Bir set oluşturup kartlarını ekle. Sete dokunarak Flashcard, Öğren, Test veya Eşleştir modunu seçebilirsin.',fx:'swipe'},
 {p:'bahce',s:'#bh-seed',t:'Odak Bahçesi',b:'Her gün bir tohum seç; çalıştıkça filizden ulu ağaca büyür. x2 ve x3 tohumlar daha nadir ama daha uzun sürer.',fx:'swipe'},
 {p:'tekrar',s:'#rplist',t:'Unutmadan önce tekrar',b:'Bitirdiğin konu 1, 3, 7, 14 ve 30 gün sonra karşına çıkar. Tam unutmaya başladığın anda.',fx:'tap',blk:'start'},
 {p:'notlar',s:['#ntlist','#ntadd'],t:'Notların',b:'Konu özetleri, formül kartları. Sağ üstten not ekle, aradığını hemen bul.',fx:'tap'},
 {p:'sp',s:'#sp-root',t:'Study Points',b:'Çalıştıkça, konu bitirdikçe, görev yaptıkça SP kazanırsın. Mağazada tema, çerçeve, sohbet balonu alırsın.',fx:'tap',blk:'start'},
 {p:'envanter',s:['#iv-tabs','#iv-pager'],t:'Envanter',b:'Satın aldıkların ve seviyenle açılanlar burada. Profilinde hangi çerçeve ve rozet görünsün, sen seçersin.',fx:'swipe'},
 {p:'rozet',s:'#badges',t:'Rozetler',b:'7, 30, 100 günlük seri; konu yüzdeleri; çalışma saatleri. Hepsini toplayan kaç kişi var, merak etmiyor musun?',fx:'tap',blk:'start'},
 {p:'profil',s:['#pr-tabs','#pr-pager'],t:'Profilin',b:'Derslerin, rekorların ve uçuş pasaportun burada. Hesabın gizliyse bunları yalnızca arkadaşların görür.',fx:'swipe'}
];
let L=STEPS,KIND='main';
const RW={k:'course:tour',y:'course',a:100};   /* tek seferlik ödül: kurallar aynı anahtarın ikinci kez yazılmasına izin vermez */
const rwTaken=()=>{try{return SPX.CL.has(RW.k)}catch(e){return false}};

/* ---------- katmanlar ---------- */
let R=null,I=0,busy=false,raf=0,tgtEl=null,atEl=null,fin=null,demo=[],onHash=null;
function build(){
  R=h('div',{class:'tu',role:'dialog','aria-modal':'true','aria-label':'Studora tanıtım turu'});
  const hole=h('div',{class:'tu-hole'}),catchAll=h('div',{class:'tu-catch',onclick:()=>next()});
  const bl=['t','l','r','b'].map(k=>h('div',{class:'tu-bl tu-bl-'+k}));
  const bars=h('div',{class:'tu-bars'},L.map(()=>h('i',{},h('b'))));
  const skip=h('button',{type:'button',class:'tu-skip',text:'Geç',title:'Turu geç',onclick:e=>{e.stopPropagation();end(true)}});
  const cap=h('div',{class:'tu-cap'},[h('div',{class:'tu-ct'}),h('div',{class:'tu-cb'}),
    h('div',{class:'tu-cf'},[h('span',{class:'tu-cn'}),skip,(()=>{const b=h('button',{type:'button',class:'tu-pv','aria-label':'Geri',onclick:e=>{e.stopPropagation();prev()}});b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M15 6l-6 6 6 6"/></svg>';return b})(),h('button',{type:'button',class:'tu-nx',onclick:e=>{e.stopPropagation();next()}})])]);
  fin=h('div',{class:'tu-fin','aria-hidden':'true'});
  R.append(hole,...bl,catchAll,h('div',{class:'tu-top'},[bars]),cap,fin);
  document.body.append(R);document.documentElement.classList.add('tu-on');
  addEventListener('keydown',keys,true);addEventListener('resize',kick)}
const keys=e=>{if(!R)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(true)}else if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();next()}else if(e.key==='ArrowLeft'){e.preventDefault();prev()}};

/* ---------- açılış / kapanış sahneleri ---------- */
function stats(){const o=[];try{const m=(S.log||[]).reduce((a,e)=>a+(+e.m||0),0);if(m>=60)o.push([Math.round(m/60),'saat çalıştın'])}catch(e){}
  try{const d=Object.values(S.st||{}).filter(v=>v===2).length;if(d)o.push([d,'konu bitirdin'])}catch(e){}
  try{const n=(S.qs||[]).reduce((a,e)=>a+(+e.c||0)+(+e.w||0)+(+e.b||0),0);if(n)o.push([n,'soru çözdün'])}catch(e){}
  try{const s=streak();if(s>1)o.push([s,'günlük serin var'])}catch(e){}
  return o.slice(0,3)}
const FEATS=[['Sayaç ve ortam sesleri','#7048e8','<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>'],
  ['Haftalık program','#1c7ed6','<rect x="3" y="4" width="18" height="17" rx="3"/><path d="M3 9h18M8 2v4M16 2v4M8 13h3v3H8z"/>'],
  ['Ders Defteri','#e8590c','<path d="M4 5.5A2.5 2.5 0 016.5 3H20v15H6.5A2.5 2.5 0 004 20.5z"/><path d="M4 20.5A2.5 2.5 0 016.5 18H20v3H6.5A2.5 2.5 0 014 20.5zM9 7.5h7M9 11h5"/>'],
  ['Çalışma odası','#0ca678','<circle cx="9" cy="8" r="3.4"/><path d="M2.8 20c.6-3.6 3.1-5.6 6.2-5.6s5.6 2 6.2 5.6"/><circle cx="17.2" cy="9.2" r="2.6"/><path d="M16.6 14.5c2.6.2 4.3 2 4.7 4.8"/>'],
  ['Kartlık','#ae3ec9','<rect x="6" y="3" width="14" height="18" rx="3"/><path d="M3 7v11a3 3 0 003 3h9"/>'],
  ['Buz serisi','#22b8cf','<path d="M12 2v20M3.3 7l17.4 10M3.3 17L20.7 7"/>'],
  ['Odak bahçesi','#37b24d','<path d="M12 21v-8M12 13c0-4 3-7 7-7 0 4-3 7-7 7zM12 15c0-3-2.5-5.5-6-5.5 0 3.5 2.5 5.5 6 5.5z"/>'],
  ['Günlük sıralama','#f08c00','<path d="M7 21h10M12 17v4M6 4h12v4a6 6 0 01-12 0zM6 6H3a3 3 0 003 3M18 6h3a3 3 0 01-3 3"/>']];
function scene(kind){return new Promise(res=>{
  const st=kind==='in'?stats():[];const n=nm(),fresh=!st.length;
  let D=0.25;const d=x=>{const v=D;D+=x;return v+'s'};
  const kids=[];
  if(kind==='in'){
    kids.push(h('div',{class:'tu-big tu-l1',style:'--d:'+d(.5),text:n?'Merhaba '+n+'.':'Merhaba.'}));
    if(fresh)kids.push(h('div',{class:'tu-big tu-l2',style:'--d:'+d(.5),text:'Studora’da seni neler bekliyor, biliyor musun?'}));
    else{kids.push(h('div',{class:'tu-big tu-l2',style:'--d:'+d(.45),text:'Buraya kadar epey yol aldın.'}));
      const base=D;kids.push(h('div',{class:'tu-nums',style:'--d:'+d(0)},st.map(([v,l],i)=>h('div',{class:'tu-num',style:'--d:'+(base+i*.3)+'s'},[h('b',{'data-v':v,'data-t':(base+i*.3),text:'0'}),h('small',{text:l})]))));D=base+st.length*.3+.35;
      kids.push(h('div',{class:'tu-sub',style:'--d:'+d(.4),text:'Ama artık burada bilmediğin bir sürü şey var:'}))}
    const fb=D;kids.push(h('div',{class:'tu-feats'},FEATS.map(([t,c,p],i)=>{const e=h('div',{class:'tu-feat',style:'--c:'+c+';--d:'+(fb+i*.16)+'s;--f:'+(i%3)},[h('i'),h('span',{text:t})]);
      e.firstChild.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+p+'</svg>';return e})));D=fb+FEATS.length*.16+.3;
    kids.push(h('div',{class:'tu-ask',style:'--d:'+d(.35)},[h('b',{text:'Kısa bir tur yapalım mı?'}),h('span',{text:'İki dakika. Her şeyi gerçek ekranda göstereceğim, nereye dokunacağını da.'})]));
    kids.push(h('div',{class:'tu-acts',style:'--d:'+d(0)},[h('button',{type:'button',class:'tu-go',text:'Hadi başlayalım',onclick:()=>{close();res('go')}}),h('button',{type:'button',class:'tu-ghost',text:'Sonra',onclick:()=>{close();res('skip')}})]))}
  else if(kind==='more'){
    kids.push(h('div',{class:'tu-big tu-l1',style:'--d:'+d(.5),text:'Daha fazlası var.'}),h('div',{class:'tu-big tu-l2',style:'--d:'+d(.55),text:'Çalışma odası, akış, mesajlar, bahçe, mağaza…'}));
    kids.push(h('div',{class:'tu-rw',style:'--d:'+d(.45)},[h('b',{text:'+100'}),h('span',{text:'SP'}),h('small',{text:rwTaken()?'Bu ödülü zaten aldın, yine de izleyebilirsin':'Keşif turunu bitirene hediye'})]));
    kids.push(h('div',{class:'tu-acts',style:'--d:'+d(0)},[h('button',{type:'button',class:'tu-go',text:'Keşfe çık',onclick:()=>{close();res('go')}}),h('button',{type:'button',class:'tu-ghost',text:'Sonra',onclick:()=>{close();res('skip')}})]))}
  else if(kind==='prize'){
    kids.push(h('div',{class:'tu-big tu-l1',style:'--d:'+d(.5),text:'Her köşeyi gördün.'}));
    kids.push(h('div',{class:'tu-rw big',style:'--d:'+d(.5)},[h('b',{class:'tu-cnt',text:'+0'}),h('span',{text:'SP'}),h('small',{class:'tu-rws',text:'Hesabına ekleniyor…'})]));
    kids.push(h('div',{class:'tu-sub',style:'--d:'+d(.3),text:'SP’lerini mağazada tema, çerçeve ve sohbet balonu almak için kullan.'}));
    kids.push(h('div',{class:'tu-acts',style:'--d:'+d(0)},[h('button',{type:'button',class:'tu-go',text:'Mağazaya git',onclick:()=>{close();res('sp')}}),h('button',{type:'button',class:'tu-ghost',text:'Ana ekran',onclick:()=>{close();res('home')}})]))}
  else{
    kids.push(h('div',{class:'tu-big tu-l1',style:'--d:'+d(.55),text:'Hazırsın.'}),h('div',{class:'tu-big tu-l2',style:'--d:'+d(.6),text:'Gerisi senin elinde. İlk adım: 25 dakikalık tek bir oturum.'}),
      h('div',{class:'tu-sub',style:'--d:'+d(.3),text:'Bu turu istediğin zaman Ayarlar > Yardım’dan yeniden izleyebilirsin.'}),
      h('div',{class:'tu-offer',style:'--d:'+d(.35)},[h('div',{},[h('b',{text:'Daha fazlasını gör, 100 SP kazan'}),h('span',{text:'Çalışma odası, akış, mesajlar, bahçe, mağaza ve dahası: ikinci kısa tur.'})]),
        h('button',{type:'button',class:'tu-go',text:'Keşif turu · +100 SP',onclick:()=>{close();res('more')}})]),
      h('div',{class:'tu-acts',style:'--d:'+d(0)},[h('button',{type:'button',class:'tu-ghost',text:'Sayacı aç',onclick:()=>{close();res('timer')}}),h('button',{type:'button',class:'tu-ghost',text:'Kendim keşfedeceğim',onclick:()=>{close();res('home')}})]))}
  const box=h('div',{class:'tu-sc tu-'+kind},[h('i',{class:'tu-blob b1'}),h('i',{class:'tu-blob b2'}),h('i',{class:'tu-blob b3'}),
    h('div',{class:'tu-sw'},[h('div',{class:'tu-logo'},[h('img',{src:'logo.png?v=3',alt:''}),h('span',{text:'Studora'})]),...kids])]);
  const close=()=>{box.classList.add('out');setTimeout(()=>box.remove(),RMo?0:480)};
  document.body.append(box);
  /* sayılar yukarı doğru sayar */
  box.querySelectorAll('.tu-num b').forEach(b=>{const v=+b.dataset.v,t0=performance.now()+(RMo?0:(+b.dataset.t)*1000+150),DU=RMo?1:1100;
    const tick=now=>{const k=Math.max(0,Math.min(1,(now-t0)/DU)),e=1-Math.pow(1-k,3);b.textContent=Math.round(v*e).toLocaleString('tr');if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
  if(kind==='prize')prize(box);
  setTimeout(()=>{const g=box.querySelector('.tu-go');if(g)g.focus({preventScroll:true})},400)})}
async function prize(box){const c=box.querySelector('.tu-cnt'),st=box.querySelector('.tu-rws');let ok=false,msg='';
  if(rwTaken())msg='Bu ödülü daha önce almıştın.';
  else{try{if(typeof spClaim!=='function')throw Error('yok');await spClaim(RW);try{SPX.CL.add(RW.k);spCache()}catch(e){}ok=true}
    catch(e){msg=e&&e.message==='cap'?'Bugünkü SP sınırı doldu; turu yarın yeniden bitir, ödül seni bekliyor.':'Şu an eklenemedi; internetini kontrol edip turu Ayarlar > Yardım’dan yeniden bitirebilirsin.'}}
  const t0=performance.now()+(RMo?0:900),v=ok?100:0;
  const tick=now=>{const k=Math.max(0,Math.min(1,(now-t0)/1200)),e=1-Math.pow(1-k,3);c.textContent='+'+Math.round(v*e);if(k<1)requestAnimationFrame(tick)};
  if(ok){requestAnimationFrame(tick);st.textContent='Hesabına eklendi';box.classList.add('won');try{navigator.vibrate&&navigator.vibrate([20,60,30])}catch(e){}}
  else{c.textContent='+100';st.textContent=msg;box.classList.add('nowin')}}

/* ---------- konumlama ---------- */
function rectOf(sel){const els=(Array.isArray(sel)?sel:[sel]).map(q).filter(vis);if(!els.length)return null;
  let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;els.forEach(e=>{const r=e.getBoundingClientRect();a=Math.min(a,r.left);b=Math.min(b,r.top);c=Math.max(c,r.right);d=Math.max(d,r.bottom)});
  return{left:a,top:b,right:c,bottom:d,width:c-a,height:d-b,el:els[0]}}
let last='';
function place(){if(!R)return;const st=L[I],r=rectOf(st.s);const hole=R.querySelector('.tu-hole'),cap=R.querySelector('.tu-cap');
  if(!r){hole.style.opacity=0;return}
  const P=st.pad!=null?st.pad:10,vw=innerWidth,vh=innerHeight,top0=8;
  const x=Math.max(6,r.left-P),y=Math.max(top0,r.top-P),w=Math.min(vw-12,r.right+P)-x,hh=Math.min(vh-8,r.bottom+P)-y;
  const key=[x,y,w,hh].map(Math.round).join();if(key===last)return;last=key;
  Object.assign(hole.style,{left:x+'px',top:y+'px',width:Math.max(0,w)+'px',height:Math.max(0,hh)+'px',opacity:1});
  /* etkileşimli adımda yalnızca ışıklı alan tıklanır */
  const [t,l,rr,b]=R.querySelectorAll('.tu-bl');
  Object.assign(t.style,{left:0,top:0,width:vw+'px',height:y+'px'});Object.assign(b.style,{left:0,top:(y+hh)+'px',width:vw+'px',height:Math.max(0,vh-y-hh)+'px'});
  Object.assign(l.style,{left:0,top:y+'px',width:x+'px',height:hh+'px'});Object.assign(rr.style,{left:(x+w)+'px',top:y+'px',width:Math.max(0,vw-x-w)+'px',height:hh+'px'});
  /* açıklama kartı: ışığın boş tarafına */
  const ch=cap.offsetHeight||170,below=y+hh+14,above=y-14-ch;
  let cy=(vh-below-ch>=10)?below:(above>=top0)?above:Math.max(top0,vh-ch-14);
  cy=Math.max(cy,18);cap.style.top=cy+'px';cap.classList.toggle('up',cy<y)}
/* Konum yalnızca gerektiğinde hesaplanır: adım değişirken kısa bir süre, kaydırma ve boyut değişiminde. Sürekli döngü telefonda takılma yapıyordu. */
let settleTo=0,pend=false;
function kick(){if(pend||!R)return;pend=true;raf=requestAnimationFrame(()=>{pend=false;place()})}
function settle(ms){settleTo=Math.max(settleTo,performance.now()+ms);cancelAnimationFrame(raf);pend=false;const f=()=>{if(!R)return;place();if(performance.now()<settleTo)raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}
const onScroll=()=>kick();
let slow=0;
function loop(){addEventListener('scroll',onScroll,{capture:true,passive:true});clearInterval(slow);slow=setInterval(()=>{if(R)kick();else clearInterval(slow)},400);settle(400)}

/* ---------- parmak gösterileri ---------- */
function stopDemo(){demo.forEach(a=>{try{a.cancel()}catch(e){}});demo=[];if(fin)fin.style.opacity=0;R&&R.querySelectorAll('.tu-ghostc').forEach(e=>e.remove())}
function runDemo(st){stopDemo();if(RMo||!st.fx)return;const r=rectOf(st.at?[st.at]:st.s)||rectOf(st.s);if(!r)return;
  const cx=r.left+r.width/2,cy=r.top+r.height/2,F=fin;F.style.opacity=1;
  const A=(kf,o)=>{const a=F.animate(kf,{iterations:1,delay:500,fill:"forwards",easing:'cubic-bezier(.45,0,.25,1)',...o});demo.push(a);return a};
  const T=(x,y)=>'translate('+(x-23)+'px,'+(y-23)+'px)';
  if(st.fx==='tap')A([{transform:T(cx+40,cy+50)+' scale(1)',opacity:0},{transform:T(cx,cy)+' scale(1)',opacity:1,offset:.35},{transform:T(cx,cy)+' scale(.78)',offset:.48},{transform:T(cx,cy)+' scale(1)',offset:.6},{transform:T(cx,cy)+' scale(1)',opacity:0,offset:1}],{duration:2000});
  else if(st.fx==='swipe'){const y=cy,x1=r.left+r.width*.78,x2=r.left+r.width*.22;
    A([{transform:T(x1,y),opacity:0},{transform:T(x1,y),opacity:1,offset:.15},{transform:T(x2,y),opacity:1,offset:.6},{transform:T(x2,y),opacity:0,offset:.75},{transform:T(x2,y),opacity:0}],{duration:2200})}
  else if(st.fx==='knob'){const k=q('#p-calisma .td-knob'),ck=$('#clock');if(!k||!ck){F.style.opacity=0;return}
    const kr=k.getBoundingClientRect(),cr=ck.getBoundingClientRect(),ox=cr.left+cr.width/2,oy=cr.top+cr.height/2,kx=kr.left+kr.width/2,ky=kr.top+kr.height/2;
    const R0=Math.max(40,Math.hypot(kx-ox,ky-oy)),a0=Math.atan2(ky-oy,kx-ox),kf=[];
    for(let i=0;i<=12;i++){const a=a0+i/12*Math.PI*1.1;kf.push({transform:T(ox+Math.cos(a)*R0,oy+Math.sin(a)*R0),opacity:i===0||i===12?0:1,offset:i/12})}
    A(kf,{duration:2600})}
  else if(st.fx==='drag'){const chip=q('#p-hafta .hp-c'),W=[...document.querySelectorAll('#p-hafta .hpc')];if(!chip||!W.length){F.style.opacity=0;return}
    const cr=chip.getBoundingClientRect(),cells=W.filter(c=>{const b=c.getBoundingClientRect();return b.top>r.top+40&&b.bottom<Math.min(innerHeight-150,r.bottom)});const cell=cells[Math.min(cells.length-1,Math.floor(cells.length*.42))]||W[10];
    const tr=cell.getBoundingClientRect(),sx=cr.left+cr.width/2,sy=cr.top+cr.height/2,tx=tr.left+tr.width/2,ty=tr.top+tr.height/2;
    const g=h('div',{class:'tu-ghostc',style:'--c:'+getComputedStyle(chip).getPropertyValue('--c')},[h('span',{text:chip.textContent})]);R.append(g);
    const kf=[{transform:'translate('+(sx-40)+'px,'+(sy-18)+'px) scale(.9)',opacity:0},{transform:'translate('+(sx-40)+'px,'+(sy-18)+'px) scale(1)',opacity:1,offset:.12},{transform:'translate('+(tx-40)+'px,'+(ty-18)+'px) scale(1.05) rotate(-3deg)',opacity:1,offset:.62},{transform:'translate('+(tx-40)+'px,'+(ty-18)+'px) scale(.6)',opacity:0,offset:.78},{transform:'translate('+(tx-40)+'px,'+(ty-18)+'px) scale(.6)',opacity:0}];
    demo.push(g.animate(kf,{duration:2600,iterations:1,delay:500,fill:"forwards",easing:'cubic-bezier(.45,0,.25,1)'}));
    A([{transform:T(sx,sy+10),opacity:0},{transform:T(sx,sy+10),opacity:1,offset:.12},{transform:T(tx,ty+10),opacity:1,offset:.62},{transform:T(tx,ty+10),opacity:0,offset:.78},{transform:T(tx,ty+10),opacity:0}],{duration:2600})}}

/* ---------- akış ---------- */
async function show(i,dir){if(busy)return;busy=true;stopDemo();I=i;const st=L[i];
  R.classList.toggle('act',!!st.go);R.querySelectorAll('.tu-bars i').forEach((b,j)=>{b.classList.toggle('done',j<i);b.classList.toggle('now',j===i)});
  const cap=R.querySelector('.tu-cap');cap.classList.add('hid');
  if(location.hash!=='#'+st.p){go(st.p);await wait(650)}
  if(st.p==='home'&&window.homeTab)homeTab(0);
  let el=null;for(let k=0;k<30;k++){const r=rectOf(st.s);if(r){el=r.el;break}await wait(100)}
  if(!el){busy=false;return dir<0?(i>0?show(i-1,-1):show(i+1,1)):(i<L.length-1?show(i+1,1):finish())}   /* bu kullanıcıda olmayan bölüm atlanır */
  try{el.scrollIntoView({block:st.blk||'center',behavior:RMo?'auto':'smooth'})}catch(e){}settle(1100);
  await wait(RMo?60:480);last='';place();
  cap.querySelector('.tu-ct').textContent=st.t;
  const cb=cap.querySelector('.tu-cb');cb.replaceChildren(...st.b.split(' ').map((w,k)=>h('span',{style:'--k:'+k,text:w+' '})));
  cap.querySelector('.tu-cn').textContent=(i+1)+' / '+L.length;
  const nx=cap.querySelector('.tu-nx');nx.textContent=st.go?'Atla ›':i===L.length-1?'Bitir':'Devam ›';nx.classList.toggle('soft',!!st.go);
  cap.querySelector('.tu-pv').disabled=i===0;
  void cap.offsetWidth;cap.classList.remove('hid');place();settle(700);runDemo(st);
  if(onHash)removeEventListener('hashchange',onHash);onHash=null;
  if(st.go){onHash=()=>{if(location.hash==='#'+st.go){removeEventListener('hashchange',onHash);onHash=null;try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}R.classList.add('yay');setTimeout(()=>R&&R.classList.remove('yay'),700);setTimeout(()=>next(),450)}};addEventListener('hashchange',onHash)}
  busy=false}
function next(){if(!R||busy)return;if(I>=L.length-1)return finish();show(I+1,1)}
function prev(){if(!R||busy||I===0)return;show(I-1,-1)}
async function finish(){teardown();if(KIND==='more'){const a=await scene('prize');go(a==='sp'?'sp':'home');return}
  const a=await scene('out');done();if(a==='more')return startMore(true);go(a==='timer'?'calisma':'home')}
function end(skipped){const k=KIND;teardown();if(k==='main')done();go('home');if(skipped)toast(k==='more'?'Keşif turunu Ayarlar > Yardım’dan bitirip 100 SP alabilirsin':'Turu Ayarlar > Yardım’dan istediğin zaman izleyebilirsin')}
function teardown(){stopDemo();cancelAnimationFrame(raf);clearInterval(slow);pend=false;if(onHash)removeEventListener('hashchange',onHash);onHash=null;removeEventListener('keydown',keys,true);removeEventListener('resize',kick);removeEventListener('scroll',onScroll,true);
  if(R){const r=R;r.classList.add('out');setTimeout(()=>r.remove(),RMo?0:380)}R=null;document.documentElement.classList.remove('tu-on')}
function done(){try{localStorage.setItem('studora_tour_'+me(),String(TV))}catch(e){}try{if(S&&S.tour!==TV){S.tour=TV;save()}}catch(e){}}

async function start(){if(R||document.querySelector('.tu-sc'))return;
  try{document.querySelectorAll('.sheet.in').length&&history.back()}catch(e){}
  go('home');await wait(300);
  const a=await scene('in');if(a==='skip'){done();toast('Turu Ayarlar > Yardım’dan istediğin zaman izleyebilirsin');return}
  L=STEPS;KIND='main';build();loop();show(0,1)}
async function startMore(direct){if(direct)await wait(RMo?0:520);if(R||document.querySelector('.tu-sc'))return;
  try{document.querySelectorAll('.sheet.in').length&&history.back()}catch(e){}
  if(!direct){go('home');await wait(300);const a=await scene('more');if(a==='skip')return}
  L=MORE;KIND='more';build();loop();show(0,1)}
window.studoraTour=start;window.studoraMore=startMore;

/* ---------- Ayarlar > Yardım: turu yeniden oynat ---------- */
function addRow(){const pg=$('#p-ayar .in');if(!pg||$('#tour-row'))return!!$('#tour-row');
  const anchor=[...pg.querySelectorAll(':scope>.gl')].find(g=>/Gizlilik/i.test(g.textContent));
  const ico='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/></svg>';
  const row=h('button',{type:'button',class:'row',id:'tour-row',onclick:()=>start()});
  row.innerHTML='<i class="ib" style="--c:#7048e8">'+ico+'</i><span class="n">Tanıtım turunu izle<small>Studora’yı iki dakikada yeniden keşfet</small></span><i class="ch">'+svg('chev')+'</i>';
  const row2=h('button',{type:'button',class:'row',id:'tour-more',onclick:()=>startMore()});
  row2.innerHTML='<i class="ib" style="--c:#f08c00">'+ico+'</i><span class="n">Keşif turu<small>Çalışma odası, akış, bahçe, mağaza… · bitirene +100 SP</small></span><i class="ch">'+svg('chev')+'</i>';
  const grp=h('div',{class:'grp ic'},[row,row2]),gl=h('div',{class:'gl',text:'Yardım'});
  if(anchor)anchor.before(gl,grp);else pg.append(gl,grp);return true}
{const t=setInterval(()=>{if(addRow())clearInterval(t)},500)}

/* ---------- her hesaba bir kez: yeni kayıt da, mevcut hesap da ---------- */
let tried='';
setInterval(()=>{
  if(typeof S==='undefined'||!S||typeof auth==='undefined'||!auth||!auth.currentUser)return;
  const app=$('#app');if(!app||app.classList.contains('hide')||R||document.querySelector('.tu-sc'))return;
  const u=me();if(!u||tried===u)return;tried=u;
  let seen=0;try{seen=+localStorage.getItem('studora_tour_'+u)||0}catch(e){}
  if(+S.tour>=TV||seen>=TV)return;
  setTimeout(()=>{if(!document.querySelector('.sheet.in'))start();else{const w2=setInterval(()=>{if(!document.querySelector('.sheet.in')){clearInterval(w2);start()}},800)}},1800);
},600);
})();
