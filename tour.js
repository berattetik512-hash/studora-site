/* Studora: tanıtım turu.
   Kart okutmak yerine gerçek arayüzün üstünde gezer: sayfaları açar, ilgili yeri ışıkla gösterir,
   parmak animasyonuyla nasıl yapılacağını canlandırır, bazı adımlarda sırayı kullanıcıya bırakır.
   Başta ve sonda kişisel, "özet" tadında tam ekran sahneler var.
   Güncellemeden sonra her hesaba bir kez gösterilir (S.tv); Ayarlar > Yardım'dan yeniden oynatılır. Turda hiçbir veri değişmez. */
(()=>{
const TV=1;   /* tur sürümü: artarsa herkes yeni turu bir kez daha izler */
const RMo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect();return r.width>2&&r.height>2&&getComputedStyle(e).visibility!=='hidden'};
const q=s=>typeof s==='function'?s():document.querySelector(s);
const nm=()=>{try{return (S.name||S.u||'').split(' ')[0]}catch(e){return''}};

/* ---------- adımlar ---------- */
const STEPS=[
 {p:'home',s:'#p-home .td',t:'Günün, tek karede',b:'Solda konularının ne kadarını bitirdiğin, sağda bugün ne kadar çalıştığın. Alttaki çubuklar son 7 günün. Hiçbirini boş bırakma.',fx:'tap'},
 {p:'home',s:'#p-home button.card[data-g="sayac"]',t:'Geri sayım ve buz rozeti',b:'Sınava kalan gün solda. Sağdaki kar tanesi her gün çalıştıkça büyüyen serin. Ara verirsen eriyip gider.',fx:'tap',at:()=>q('#p-home .cd-str')},
 {p:'home',s:'#p-home .fy',t:'Sana özel öneriler',b:'Her gün neyi tekrar etmen, neye odaklanman gerektiğini Studora kendisi bulur. İşine yaramayanı ✕ ile kaldırırsın, yerine yenisi gelir.',opt:1},
 {p:'home',s:'#p-home .hcat',t:'Her şey iki rafta',b:'Üstte çalışma araçların, altta sosyal tarafın. "Ana ekranı düzenle" ile kartların sırasını sen belirlersin.',blk:'start'},
 {p:'calisma',s:()=>{const c=$('#clock');return c&&c.closest('.card')},t:'Kalbi burada atar',b:'Başlat’a bastığın an süren işler ve arkadaşların seni çalışırken görür. Halkadaki topuzu çevirirsen geri sayım kurarsın.',fx:'knob'},
 {p:'calisma',s:['.ss-thb','#p-calisma .ss-more','#p-calisma .ss-fsb'],t:'Kendi atmosferin',b:'Kütüphane, kar, gece… Tema’dan sayacın görünümünü seç, alttaki düğmeyle tek dokunuşta tam ekran odağa geç.',fx:'tap',at:()=>q('.ss-thb')},
 {p:'calisma',s:'#p-calisma .amb-bar',t:'Kulağına iyi gelen sesler',b:'Yağmur, deniz, şömine, orman. Sesleri karıştır, kendi çalışma ortamını kur. Sayfayı yenilesen de kaldığı yerden çalar.',fx:'tap',opt:1},
 {p:'konu',s:'#p-konu .duo',t:'Sıra sende: Sorular’a geç',b:'Ders Defteri’nde konuların ve soruların yan yana. Anahtara dokun ya da sayfayı sola kaydır.',fx:'swipe',go:'soru'},
 {p:'soru',s:'#sq-add',t:'Her soru sayılır',b:'Doğru, yanlış, boş gir. Hangi derste takıldığını Studora söyler; günlük soru sıralamasında arkadaşlarınla yarışırsın.',fx:'tap',blk:'start'},
 {p:'plan',s:'#p-plan .duo',t:'Sıra sende: Haftalık’a dokun',b:'Hedef ve Plan’da günlük hedefinin yanında koca bir hafta seni bekliyor.',fx:'tap',go:'hafta',at:()=>{const b=document.querySelectorAll('#p-plan .duo button');return b[1]}},
 {p:'hafta',s:'#p-hafta .hp-gw',t:'Haftanı kare kare kur',b:'Alttan bir dersi istediğin gün ve saatin karesine sürükle. Basılı tutup taşı, tepsiye atıp sil. Saat aralığını üstten ayarlarsın.',fx:'drag',blk:'start'},
 {p:'isi',s:['#p-isi .duo','#heat'],t:'Gelişimini izle',b:'Hangi gün ne kadar çalıştın, en verimli saatin hangisi? Denemeler sekmesinde netlerinin yönü ve zayıf derslerin.',fx:'swipe'},
 {p:'home',s:['#p-home .row[data-g="flashcard"]','#p-home #rm-home','#p-home .row[data-g="bahce"]'],t:'Keşfedilmeyi bekleyenler',b:'Flashcard’ları sağa sola kaydırarak çalış. Çalışma Odası’nda arkadaşlarınla aynı anda çalış. Odak Bahçesi’nde her oturum bir bitki büyütür.',fx:'tap'},
 {p:'profil',s:'#p-profil .pr-set',t:'Sıra sende: dişliye dokun',b:'Profilin burada. Ayarlar’a sağ üstteki dişliden girersin.',fx:'tap',go:'ayar',pad:6},
 {p:'ayar',s:'#tour-row',t:'Bu tur hep burada',b:'İstediğin zaman buradan yeniden izlersin. Tema, duvar kağıdı, gizlilik ve cihaz ayarların da bu sayfada.',fx:'tap'}
];

/* ---------- katmanlar ---------- */
let R=null,I=0,busy=false,raf=0,tgtEl=null,atEl=null,fin=null,demo=[],onHash=null;
function build(){
  R=h('div',{class:'tu',role:'dialog','aria-modal':'true','aria-label':'Studora tanıtım turu'});
  const hole=h('div',{class:'tu-hole'}),catchAll=h('div',{class:'tu-catch',onclick:()=>next()});
  const bl=['t','l','r','b'].map(k=>h('div',{class:'tu-bl tu-bl-'+k}));
  const bars=h('div',{class:'tu-bars'},STEPS.map(()=>h('i',{},h('b'))));
  const skip=h('button',{type:'button',class:'tu-skip',text:'Geç',title:'Turu geç',onclick:e=>{e.stopPropagation();end(true)}});
  const cap=h('div',{class:'tu-cap'},[h('div',{class:'tu-ct'}),h('div',{class:'tu-cb'}),
    h('div',{class:'tu-cf'},[h('span',{class:'tu-cn'}),skip,h('button',{type:'button',class:'tu-pv','aria-label':'Geri',text:'‹',onclick:e=>{e.stopPropagation();prev()}}),h('button',{type:'button',class:'tu-nx',onclick:e=>{e.stopPropagation();next()}})])]);
  fin=h('div',{class:'tu-fin','aria-hidden':'true'});
  R.append(hole,...bl,catchAll,h('div',{class:'tu-top'},[bars]),cap,fin);
  document.body.append(R);document.documentElement.classList.add('tu-on');
  addEventListener('keydown',keys,true);addEventListener('resize',place)}
const keys=e=>{if(!R)return;if(e.key==='Escape'){e.preventDefault();e.stopPropagation();end(true)}else if(e.key==='ArrowRight'||e.key==='Enter'){e.preventDefault();next()}else if(e.key==='ArrowLeft'){e.preventDefault();prev()}};

/* ---------- açılış / kapanış sahneleri ---------- */
function stats(){const o=[];try{const m=(S.log||[]).reduce((a,e)=>a+(+e.m||0),0);if(m>=60)o.push([Math.round(m/60),'saat çalıştın'])}catch(e){}
  try{const d=Object.values(S.st||{}).filter(v=>v===2).length;if(d)o.push([d,'konu bitirdin'])}catch(e){}
  try{const n=(S.qs||[]).reduce((a,e)=>a+(+e.c||0)+(+e.w||0)+(+e.b||0),0);if(n)o.push([n,'soru çözdün'])}catch(e){}
  try{const s=streak();if(s>1)o.push([s,'günlük serin var'])}catch(e){}
  return o.slice(0,3)}
function scene(kind){return new Promise(res=>{
  const st=kind==='in'?stats():[];const n=nm();
  const lines=kind==='in'
    ?[[n?'Merhaba '+n+'.':'Merhaba.','tu-l1'],[st.length?'Buraya kadar epey yol aldın.':'Burası artık senin çalışma üssün.','tu-l2']]
    :[['Hazırsın.','tu-l1'],['Gerisi senin elinde. İlk adım: 25 dakikalık tek bir oturum.','tu-l2']];
  const box=h('div',{class:'tu-sc tu-'+kind},[h('i',{class:'tu-blob b1'}),h('i',{class:'tu-blob b2'}),h('i',{class:'tu-blob b3'}),
    h('div',{class:'tu-sw'},[h('div',{class:'tu-logo'},[h('img',{src:'logo.png?v=2',alt:''}),h('span',{text:'Studora'})]),
      ...lines.map(([t,c],i)=>h('div',{class:'tu-big '+c,style:'--d:'+(0.25+i*0.55)+'s',text:t})),
      ...(st.length?[h('div',{class:'tu-nums',style:'--d:1.4s'},st.map(([v,l],i)=>h('div',{class:'tu-num',style:'--d:'+(1.5+i*0.35)+'s'},[h('b',{'data-v':v,text:'0'}),h('small',{text:l})])))]:[]),
      h('div',{class:'tu-sub',style:'--d:'+(st.length?2.6:1.5)+'s',text:kind==='in'?'Şimdi sana Studora’nın her köşesini, iki dakikada göstereceğim. Nereye dokunacağını da.':'Bu turu istediğin zaman Ayarlar > Yardım’dan yeniden izleyebilirsin.'}),
      h('div',{class:'tu-acts',style:'--d:'+(st.length?2.9:1.8)+'s'},kind==='in'
        ?[h('button',{type:'button',class:'tu-go',text:'Başlayalım',onclick:()=>{close();res('go')}}),h('button',{type:'button',class:'tu-ghost',text:'Şimdi değil',onclick:()=>{close();res('skip')}})]
        :[h('button',{type:'button',class:'tu-go',text:'Sayacı aç',onclick:()=>{close();res('timer')}}),h('button',{type:'button',class:'tu-ghost',text:'Kendim keşfedeceğim',onclick:()=>{close();res('home')}})])])]);
  const close=()=>{box.classList.add('out');setTimeout(()=>box.remove(),RMo?0:480)};
  document.body.append(box);
  /* sayılar yukarı doğru sayar */
  box.querySelectorAll('.tu-num b').forEach((b,i)=>{const v=+b.dataset.v,t0=performance.now()+(RMo?0:1500+i*350),D=RMo?1:1100;
    const tick=now=>{const k=Math.max(0,Math.min(1,(now-t0)/D)),e=1-Math.pow(1-k,3);b.textContent=Math.round(v*e).toLocaleString('tr');if(k<1)requestAnimationFrame(tick)};requestAnimationFrame(tick)});
  setTimeout(()=>{const g=box.querySelector('.tu-go');if(g)g.focus()},400)})}

/* ---------- konumlama ---------- */
function rectOf(sel){const els=(Array.isArray(sel)?sel:[sel]).map(q).filter(vis);if(!els.length)return null;
  let a=Infinity,b=Infinity,c=-Infinity,d=-Infinity;els.forEach(e=>{const r=e.getBoundingClientRect();a=Math.min(a,r.left);b=Math.min(b,r.top);c=Math.max(c,r.right);d=Math.max(d,r.bottom)});
  return{left:a,top:b,right:c,bottom:d,width:c-a,height:d-b,el:els[0]}}
let last='';
function place(){if(!R)return;const st=STEPS[I],r=rectOf(st.s);const hole=R.querySelector('.tu-hole'),cap=R.querySelector('.tu-cap');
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
function loop(){cancelAnimationFrame(raf);const f=()=>{if(!R)return;place();raf=requestAnimationFrame(f)};raf=requestAnimationFrame(f)}

/* ---------- parmak gösterileri ---------- */
function stopDemo(){demo.forEach(a=>{try{a.cancel()}catch(e){}});demo=[];if(fin)fin.style.opacity=0;R&&R.querySelectorAll('.tu-ghostc').forEach(e=>e.remove())}
function runDemo(st){stopDemo();if(RMo||!st.fx)return;const r=rectOf(st.at?[st.at]:st.s)||rectOf(st.s);if(!r)return;
  const cx=r.left+r.width/2,cy=r.top+r.height/2,F=fin;F.style.opacity=1;
  const A=(kf,o)=>{const a=F.animate(kf,{iterations:Infinity,easing:'cubic-bezier(.45,0,.25,1)',...o});demo.push(a);return a};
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
    demo.push(g.animate(kf,{duration:2600,iterations:Infinity,easing:'cubic-bezier(.45,0,.25,1)'}));
    A([{transform:T(sx,sy+10),opacity:0},{transform:T(sx,sy+10),opacity:1,offset:.12},{transform:T(tx,ty+10),opacity:1,offset:.62},{transform:T(tx,ty+10),opacity:0,offset:.78},{transform:T(tx,ty+10),opacity:0}],{duration:2600})}}

/* ---------- akış ---------- */
async function show(i,dir){if(busy)return;busy=true;stopDemo();I=i;const st=STEPS[i];
  R.classList.toggle('act',!!st.go);R.querySelectorAll('.tu-bars i').forEach((b,j)=>{b.classList.toggle('done',j<i);b.classList.toggle('now',j===i)});
  const cap=R.querySelector('.tu-cap');cap.classList.add('hid');
  if(location.hash!=='#'+st.p){go(st.p);await wait(650)}
  let el=null;for(let k=0;k<30;k++){const r=rectOf(st.s);if(r){el=r.el;break}await wait(100)}
  if(!el){busy=false;return dir<0?(i>0?show(i-1,-1):show(i+1,1)):(i<STEPS.length-1?show(i+1,1):finish())}   /* bu kullanıcıda olmayan bölüm atlanır */
  try{el.scrollIntoView({block:st.blk||'center',behavior:RMo?'auto':'smooth'})}catch(e){}
  await wait(RMo?60:480);last='';place();
  cap.querySelector('.tu-ct').textContent=st.t;
  const cb=cap.querySelector('.tu-cb');cb.replaceChildren(...st.b.split(' ').map((w,k)=>h('span',{style:'--k:'+k,text:w+' '})));
  cap.querySelector('.tu-cn').textContent=(i+1)+' / '+STEPS.length;
  const nx=cap.querySelector('.tu-nx');nx.textContent=st.go?'Atla ›':i===STEPS.length-1?'Bitir':'Devam ›';nx.classList.toggle('soft',!!st.go);
  cap.querySelector('.tu-pv').disabled=i===0;
  void cap.offsetWidth;cap.classList.remove('hid');place();runDemo(st);
  if(onHash)removeEventListener('hashchange',onHash);onHash=null;
  if(st.go){onHash=()=>{if(location.hash==='#'+st.go){removeEventListener('hashchange',onHash);onHash=null;try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}R.classList.add('yay');setTimeout(()=>R&&R.classList.remove('yay'),700);setTimeout(()=>next(),450)}};addEventListener('hashchange',onHash)}
  busy=false}
function next(){if(!R||busy)return;if(I>=STEPS.length-1)return finish();show(I+1,1)}
function prev(){if(!R||busy||I===0)return;show(I-1,-1)}
async function finish(){const r=R;teardown();const a=await scene('out');done();go(a==='timer'?'calisma':'home')}
function end(skipped){teardown();done();go('home');if(skipped)toast('Turu Ayarlar > Yardım’dan istediğin zaman izleyebilirsin')}
function teardown(){stopDemo();cancelAnimationFrame(raf);if(onHash)removeEventListener('hashchange',onHash);onHash=null;removeEventListener('keydown',keys,true);removeEventListener('resize',place);
  if(R){const r=R;r.classList.add('out');setTimeout(()=>r.remove(),RMo?0:380)}R=null;document.documentElement.classList.remove('tu-on')}
function done(){try{localStorage.setItem('studora_tour_'+me(),String(TV))}catch(e){}try{if(S&&S.tv!==TV){S.tv=TV;save()}}catch(e){}}

async function start(){if(R||document.querySelector('.tu-sc'))return;
  try{document.querySelectorAll('.sheet.in').length&&history.back()}catch(e){}
  go('home');await wait(300);
  const a=await scene('in');if(a==='skip'){done();toast('Turu Ayarlar > Yardım’dan istediğin zaman izleyebilirsin');return}
  build();loop();show(0,1)}
window.studoraTour=start;

/* ---------- Ayarlar > Yardım: turu yeniden oynat ---------- */
function addRow(){const pg=$('#p-ayar .in');if(!pg||$('#tour-row'))return!!$('#tour-row');
  const anchor=[...pg.querySelectorAll(':scope>.gl')].find(g=>/Gizlilik/i.test(g.textContent));
  const ico='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/></svg>';
  const row=h('button',{type:'button',class:'row',id:'tour-row',onclick:()=>start()});
  row.innerHTML='<i class="ib" style="--c:#7048e8">'+ico+'</i><span class="n">Tanıtım turunu izle<small>Studora’yı iki dakikada yeniden keşfet</small></span><i class="ch">'+svg('chev')+'</i>';
  const grp=h('div',{class:'grp ic'},row),gl=h('div',{class:'gl',text:'Yardım'});
  if(anchor)anchor.before(gl,grp);else pg.append(gl,grp);return true}
{const t=setInterval(()=>{if(addRow())clearInterval(t)},500)}

/* ---------- güncellemeden sonra her hesaba bir kez ---------- */
const auto=setInterval(()=>{if(typeof S==='undefined'||!S||!auth||!auth.currentUser)return;const app=$('#app');if(!app||app.classList.contains('hide'))return;
  clearInterval(auto);let seen=null;try{seen=localStorage.getItem('studora_tour_'+me())}catch(e){}
  if(+S.tv>=TV||+seen>=TV)return;
  setTimeout(()=>{if(!document.querySelector('.sheet.in'))start();else{const w2=setInterval(()=>{if(!document.querySelector('.sheet.in')){clearInterval(w2);start()}},800)}},1400)},600);
})();
