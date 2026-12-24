/* Studora: ilk açılıştaki tanıtım, "Studora'da bir gün".
   Ana ekrandaki kış vadisi tam ekran açılır ve içinden bir gün geçer. Her saat Studora'nın bir özelliğini gösterir;
   sonunda kamera iner ve manzara hiç kesilmeden ana ekrana dönüşür.
   Her şey iki sayıya bağlıdır: P (0 kapak, 1 sabah, 2 öğle, 3 ikindi, 4 akşam, 5 gece, 6 şimdi) ve L (0'dan 1'e, ana ekrana iniş).
   Işık, kamera, yazılar, saat ve küçük çizimler her karede bu iki sayıdan hesaplanır: birlikte başlar, birlikte biter, parmakla da sürüklenir.
   Manzarayı vadi.js kendi tuvallerinde çizer (kisVadi.film). WebGL yoksa ve tablette ana ekranın düz çizimi (sahne.js) kullanılır.
   Her hesaba bir kez gösterilir (S.tour), Ayarlar > Yardım'dan yeniden izlenir. Tanıtım hiçbir çalışma verisine dokunmaz. */
(()=>{
'use strict';
if(window.KIS||window.studoraLocal)return;   /* eski bilgisayar görünümünde bu manzara, Windows uygulamasının çevrimdışı ekranında ana sayfa yok */
const SURUM=4,ESIK=3;                 /* S.tour < ESIK ise kendiliğinden açılır. Herkese bir kez daha göstermek için ikisini de 5 yap. */
const home=$('#p-home'),hero=$('#an-hero'),app=$('#app');
const clamp=(x,a,b)=>x<a?a:x>b?b:x,mix=(a,b,t)=>a+(b-a)*t,sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
const ez=x=>x*x*x*(x*(6*x-15)+10);     /* bütün geçişlerin tek eğrisi: yumuşak kalkar, yumuşak durur */
const bekle=ms=>new Promise(r=>setTimeout(r,ms)),durgun=()=>matchMedia('(prefers-reduced-motion: reduce)').matches||document.documentElement.classList.contains('calm');
const SON=6;

/* ---------- içerik ---------- */
const DERS={y:['Matematik','Fizik','Kimya'],e:['Matematik','Edebiyat','Tarih'],s:['Türkçe','Tarih','Coğrafya'],d:['İngilizce','Türkçe','Matematik'],kpss:['Matematik','Türkçe','Tarih']};
const dersler=()=>{try{const o=(S.cs||[]).map(x=>x.n).filter(Boolean);if(S.exam==='genel'&&o.length)return[...o,'Tekrar','Okuma'].slice(0,3)}catch(e){}return DERS[S.exam==='kpss'?'kpss':S.track]||['Matematik','Türkçe','Tarih']};
const BASLIK=()=>[
  ['Studora’da bir gün','Güneş doğmak üzere.'],
  ['Güne planla başla.',S.stage==='l9'||S.stage==='l12'?'Haftalık programını kur. Hangi saatte ne çalışacağın belli olsun.':'Haftalık programını kur ya da Studora Asistan’a söyle, senin için hazırlasın.'],   /* Asistan 18 yaş ister: lisedekine önerilmez */
  ['Başlat’a bas, dünya sussun.','Karlı kulübe, yağmurlu kütüphane ya da İstanbul’dan Roma’ya bir uçuş. Nerede çalışacağını sen seç.'],
  ['Çözdüğün her soru sayılır.','Konularını işaretle, sorularını gir. Nerede takıldığını, neyi ne zaman tekrar edeceğini Studora söylesin.'],
  ['Bir ışık da arkadaşın yaksın.','Çalışma odası kur, kodunu gönder, aynı anda başlayın. Günün sıralaması her gece sıfırlanır.'],
  ['Gün biter, emeğin kalır.','Ana ekranındaki yedi çam, son yedi günün. Hedefine yaklaştıkça uzarlar.'],
  ['Şimdi sıra sende.','Bugünkü hedefin '+(S.dg||4).toLocaleString('tr')+' saat. 25 dakikayla başlaman yeter.']];
const el=(t,c,k)=>h(t,c?{class:c}:{},k||[]),svg_=(c,v,p)=>'<svg class="'+c+'" viewBox="'+v+'" aria-hidden="true">'+p+'</svg>';
const CAM=svg_('','0 0 26 38','<path d="M11.5 38V31H14.5V38ZM13 18.2L0.8 33.4L7.9 31.7L13 32.7ZM13 9.9L3.5 25.1L9 23.4L13 24.3ZM13 0L6.2 16.7L10.1 15L13 16Z"/><path class="lit" d="M13 18.2L25.1 33.4L18.1 31.7L13 32.7ZM13 9.9L22.5 25.1L17 23.4L13 24.3ZM13 0L19.8 16.7L15.9 15L13 16Z"/>');
const EV=[['M3 29V15L14 6l11 9v14Z',[[7.5,18,5,5.500],[15.500,18,5,5.500]]],['M8 29V13L13 1l5 12v6l5-4 5 4v10Z',[[10.800,16,4.400,6],[21,21.500,4,4.500]]],['M1.500 29 14.500 3l13 26Z',[[10.500,17.500,8,8]]],['M2 29V16L15 5l4 3.400V5h4v6.800L28 16v13Z',[[6.500,17.500,7,7.500],[16.500,17.500,7,7.500]]]]
  .map(([d,c])=>svg_('','0 0 30 30','<path d="'+d+'"/><g>'+c.map(([x,y,w,h_])=>'<rect class="i" x="'+(x-2)+'" y="'+(y-2)+'" width="'+(w+4)+'" height="'+(h_+4)+'" rx="3.500"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h_+'" rx="1.200"/>').join('')+'</g>')).join('');
const DALGA=[.5,.9,.35,.7,1,.45,.8,.3,.95,.6,.4,.85,.55,1,.35,.75,.5,.9,.3,.65,1,.4,.8,.55,.95,.35,.7,.45,.85,.5],YANLIS=[6,13],BOY=[.52,.74,.46,.88,.7,1,.94],RENK=['#4b43a6','#93509b','#c4655f'];
const say=(b,a,u)=>{const t=u?a+'|'+u:a;if(b._t===t)return;b._t=t;u?b.replaceChildren(a,el('u','',[u])):b.textContent=a};
/* karın üstündeki küçük canlı çizimler; ciz(k: 0→1 beliriş, t: saniye, d: adımdan uzaklık) */
const OLAY=[null,
  ()=>{const b=el('b'),g=dersler().map((n,i)=>h('i',{style:'--c:'+RENK[i],text:n}));return{gun:1,ad:'Bugünkü program',b,gl:el('div','tn-gl tn-blok',g),ciz(k){say(b,String(Math.round(3*k)),'ders');g.forEach(e=>{e.style.clipPath=k<1?'inset(0 '+((1-k)*100).toFixed(1)+'% 0 0 round 9px)':''})}}},
  ()=>{const b=el('b'),g=DALGA.map(()=>el('i'));let t0=0;return{gun:1,ad:[el('i'),dersler()[0]],b,gl:el('div','tn-gl tn-dalga',g),ciz(k,t){if(k<1)t0=t;const s=Math.floor(mix(0,5048,k)+(t-t0)),p=n=>String(n).padStart(2,'0');say(b,Math.floor(s/3600)+':'+p(Math.floor(s/60)%60)+':'+p(s%60));
      const z=1-sm(.25,1,k);if(z||this.z!==0)g.forEach((e,i)=>{e.style.scale='1 '+(.11+.89*DALGA[i]*z*(.72+.28*Math.sin(t*9+i*1.9))).toFixed(3)});this.z=z}}},
  ()=>{const b=el('b'),g=Array.from({length:20},(_,i)=>el('i',YANLIS.includes(i)?'y':''));return{gun:1,ad:'Paragraf, 20 soru',b,gl:el('div','tn-gl tn-optik',g),ciz(k){const n=20*k;let d=0;g.forEach((e,i)=>{const v=clamp(n-i,0,1);e.style.setProperty('--v',v.toFixed(2));if(v>.5&&!YANLIS.includes(i))d++});say(b,String(d),'doğru')}}},
  ()=>{const b=el('b'),g=el('div','tn-gl tn-ev');g.innerHTML=EV;const r=[...g.querySelectorAll('g')];return{ad:'Çalışma odası',b,gl:g,ciz(k){const n=4*k;say(b,String(Math.round(n)),'kişi');r.forEach((e,i)=>e.style.setProperty('--v',clamp(n-i,0,1).toFixed(2)))}}},
  ()=>{const b=el('b'),g=el('div','tn-gl tn-cam');g.innerHTML=CAM.repeat(7);const r=[...g.children];return{ad:'Seri',b,gl:g,ciz(k){say(b,String(Math.round(7*k)),'gün');r.forEach((e,i)=>e.style.setProperty('--v',(BOY[i]*k).toFixed(3)))}}}];
const OK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 7 7-7 7"/></svg>',
  OYNAT='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.200v13.600a1 1 0 0 0 1.500.86l11-6.800a1 1 0 0 0 0-1.720l-11-6.800A1 1 0 0 0 8 5.200z"/></svg>';

/* ---------- günün saati, ışık ve kamera ---------- */
const V=()=>window.kisVadi,TEL=!window.PC;
/* adımların saati; altıncı adım şu andır (ertesi günün aynı saati: arada bütün bir gün geçer) */
const SAAT=[7.1,8.25,12.5,16.5,18.35,23.5],AD=[[5.5,'Gece'],[7.6,'Şafak'],[11,'Sabah'],[14.5,'Öğle'],[17.5,'İkindi'],[21,'Akşam'],[25,'Gece']];
let simdi=null;const tazele=()=>{const n=new Date();simdi={d:n,s:24+n.getHours()+n.getMinutes()/60+n.getSeconds()/3600,gun:0};if(V()&&V().scene)simdi.gun=sm(-2,8,V().scene(n).h)};
const ara=(A,p)=>{const i=clamp(Math.floor(p),0,A.length-2);return mix(A[i],A[i+1],clamp(p-i,0,1))};
const saat=p=>p<=5?ara(SAAT,p):mix(23.5,simdi.s,clamp(p-5,0,1));
const an=(d,s)=>new Date(d.getFullYear(),d.getMonth(),d.getDate(),0,0,0).getTime()+s*36e5,REF=new Date(2026,11,24);   /* 24 Aralık: dolunay, uzun gece */
/* iki anın bütün ışık değerlerini karıştırır */
const karis=(a,b,k)=>typeof a==='number'?a+(b-a)*k:Array.isArray(a)?a.map((v,i)=>karis(v,b[i],k)):a&&typeof a==='object'&&!(a instanceof Date)?Object.fromEntries(Object.keys(a).map(n=>[n,karis(a[n],b[n],k)])):b;
function isik(p){const s=saat(p),r=()=>V().scene(new Date(an(REF,s)));if(p<=5)return r();
  const b=V().scene(new Date(an(simdi.d,s-24))),k=sm(5,5.2,p);return k<1?karis(r(),b,k):b}
const KAM=TEL?{z:[1.05,1.16,1.3,1.12,1.36,1.08,1],x:[.5,.45,.6,.52,.38,.47,.5],tepe:[.43,.43,.43,.43,.43,.43,.32]}:{z:[1.3,1.38,1.55,1.36,1.6,1.32,1.3],x:[.5,.42,.6,.55,.42,.5,.5],be:[1,1.02,1.02,1.02,1.03,1,1.07],tepe:[.24,.24,.24,.24,.24,.24,.24]};
const ALTG=TEL?[.34,0,0,0,.5,.3]:[.5,.66,.9,.82,.6,.45],KOYU=[0,.3,.9,.72,0,0,0],DERIN=[.72,.72,1.05,.98,.72,.72,TEL?1.3:1.05],PARLA=[.72,.72,.5,.62,.72,.72,TEL?.5:.72],BULUT=[1,1,.62,.85,1,1,TEL?.7:1],MUREK_DUZ=[0,1,1,1,0,0],MUREK=TEL?MUREK_DUZ:[0,0,0,0,0,0];   /* karın gölgesi; göğün koyuluğu ve ne kadar aşağı indiği; güneşin parıltısı; bulut; karın üstündeki yazı koyu mu (gündüz) */
/* gölün alt kıyısı, görselin soldan sağa her onda birinde: yazı suya değil kara denk gelsin */
const KIYI=TEL?[.6,.625,.665,.695,.727,.74,.74]:[.8,.82,.835,.885,.94,1,1],kiyi=u=>ara(KIYI,clamp(u*10,0,6));

/* ---------- müzik: haftalık özetin Vivaldi "Kış" düzenlemesi ----------
   Başlat'a dokununca girer (tarayıcılar sesi ancak dokunuşla açar), finalde ikinci katman yükselir, inişte söner. Düğmeyle susar; seçim özetle ortaktır.
   Veri tasarrufunda ve çok yavaş bağlantıda hiç inmez. iPhone sessizdeyse çalmaz. */
const SES=(()=>{const K='studora_ozet_ses',AC=window.AudioContext||window.webkitAudioContext,AD_=['snd/ozet-kis-temel.mp3?v=1','snd/ozet-kis-doruk.mp3?v=1'];let c=null,ana=null,gd=null,ham=null,sz=false,ist=false,amb_=false,en=0;
  const agir=()=>{const n=navigator.connection;return!!n&&(n.saveData||/2g/.test(n.effectiveType||''))},
    git_=(g,v,t)=>{const n=c.currentTime;g.gain.cancelScheduledValues(n);g.gain.setTargetAtTime(v,n,t)},coz=b=>new Promise((ok,no)=>{const p=c.decodeAudioData(b,ok,no);p&&p.catch&&p.catch(no)});
  const indir=()=>ham||(ham=AD_.map(u=>{const p=fetch(u).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()});p.catch(()=>{});return p}));
  return{
    var:()=>!!AC&&!agir(),sessiz:()=>sz,
    hazirla(){try{sz=localStorage.getItem(K)==='0'}catch(e){}ist=false;en=0},
    getir(){if(this.var()&&!sz)indir()},   /* görseller indikten sonra çağrılır: hat önce manzaranın */
    async cal(){if(ist||sz||!this.var())return;ist=true;try{if(window.amb&&amb.playing){amb_=true;amb.stopAll()}}catch(e){}
      try{c=new AC();ana=c.createGain();ana.gain.value=0;ana.connect(c.destination);c.resume().catch(()=>{});const k=c,b=await Promise.all(indir().map(p=>p.then(coz)));if(c!==k)return;
        const t=c.currentTime+.05;b.forEach((x,i)=>{const n=c.createBufferSource(),g=c.createGain();n.buffer=x;n.loop=true;n.loopStart=.5;n.loopEnd=.5+540/7;g.gain.value=i?en:1;if(i)gd=g;n.connect(g);g.connect(ana);n.start(t,.5)});if(!sz)git_(ana,.72,1.300)
      }catch(e){console.warn('Tanıtım müziği',e&&e.message);ham=null}},
    enerji(v){v=Math.pow(clamp(v,0,1),1.3);if(Math.abs(v-en)<.01)return;en=v;if(gd)git_(gd,v,.35)},
    sus(v){sz=v;try{localStorage.setItem(K,v?'0':'1')}catch(e){}if(v){if(c)git_(ana,0,.1)}else if(c&&gd){c.resume().catch(()=>{});git_(ana,.72,.25)}else{ist=false;this.cal()}},
    dur(v){if(c)(v?c.suspend():c.resume()).catch(()=>{})},
    kapat(s=1.1){const k=c;if(k){try{git_(ana,0,s/3)}catch(e){}setTimeout(()=>k.close().catch(()=>{}),s*1000+400)}c=gd=ana=ham=null;ist=true;if(amb_){amb_=false;setTimeout(()=>{try{amb.play()}catch(e){}},s*1000)}}}})();

/* ---------- durum ---------- */
let R=null,E={},O=null,P=0,L=0,A=1,gec=0,anim=null,surus=null,yay=null,raf=0,son=0,film=false,T=0,sayac=0,kal=1,yavas=[],onceki='',bitti=null,kaynak=null;

function kur(){
  R=h('div',{id:'tn',tabindex:'-1',role:'dialog','aria-modal':'true','aria-label':'Studora tanıtımı'});
  E.perde=el('i','tn-perde');
  E.logo=h('img',{class:'tn-logo',src:'logo.png?v=3',alt:'Studora'});
  E.sb=document.createTextNode('');E.sa=el('span');E.saat=h('div',{class:'tn-saat','aria-hidden':'true'},[E.sb,E.sa]);
  E.gec=h('button',{type:'button',class:'tn-gec',text:'Geç','aria-label':'Tanıtımı geç',onclick:e=>{e.stopPropagation();in_(true)}});
  E.ses=h('button',{type:'button',class:'tn-ses',onclick:e=>{e.stopPropagation();SES.sus(!SES.sessiz());sesYaz()}});E.ses.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path class="a" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="k" d="m16 9.500 5 5m0-5-5 5"/></svg>';
  E.b=BASLIK().map(([t,p],i)=>h('section',{class:'tn-b'+(i?'':' kapak')},[h('h2',{text:t}),h('p',{text:p})]));
  E.yazi=h('div',{class:'tn-yazi'},E.b);E.oku=h('p',{class:'tn-oku','aria-live':'polite'});
  E.o=OLAY.map(f=>{if(!f)return null;const o=f();o.el=h('div',{class:'tn-o'+(o.gun&&TEL?' gun':''),'aria-hidden':'true'},[h('small',{},[].concat(o.ad)),o.b,o.gl]);return o});
  E.il=[el('span','',['Başlat']),el('span'),el('span')];E.il[1].innerHTML='Devam'+OK;E.il[2].innerHTML=OYNAT+'Başla';
  E.ileri=h('button',{type:'button',class:'tn-ileri','aria-label':'Tanıtımı başlat',onclick:e=>{e.stopPropagation();ileri()}},E.il);
  E.isaret=el('b');E.nokta=h('div',{class:'tn-nokta','aria-hidden':'true'},[...Array.from({length:SON+1},()=>el('i')),E.isaret]);
  E.alt=h('div',{class:'tn-alt'},[h('div',{class:'tn-olay'},E.o.filter(Boolean).map(o=>o.el)),E.ileri,E.nokta]);
  E.olcek=h('i',{style:'visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)'});
  R.append(E.logo,E.saat,E.yazi,E.alt,E.gec,...(SES.var()?[E.ses]:[]),E.perde,E.oku,E.olcek);SES.hazirla();sesYaz();
  /* ana ekranın bu sahnede oynayan parçaları */
  Object.assign(E,{an:hero.querySelector('.an-now'),go:hero.querySelector('.an-go'),ust:hero.querySelector('.an-top'),cdh:$('#cdh'),lb:hero.querySelector('.an-lb'),cd:hero.querySelector('.an-cd'),sheet:home.querySelector('.an-sheet'),nav:document.querySelector('.nav'),fade:home.querySelector('.an-fade'),golge:hero.querySelector('.ks-shade')});
  document.body.append(R);for(const o of E.o)if(o)o.ciz(1,0)}   /* çizimler dolu başlar: sonradan yazı gelince satır oynamasın */

const sesYaz=()=>{const s=SES.sessiz();E.ses.classList.toggle('kapali',s);E.ses.setAttribute('aria-label',s?'Müziği aç':'Müziği kapat')};

/* ---------- ölçü: tanıtımın parçaları ana ekrandaki yerlerine göre dizilir ---------- */
const yer=(e,k)=>{let x=0,y=0;for(;e&&e!==k;e=e.offsetParent){x+=e.offsetLeft;y+=e.offsetTop}return{x,y}};
function temizle(){for(const e of[E.an,E.cdh,E.lb,E.sheet,E.nav,E.fade,E.golge,...E.ust.children])if(e){delete e._g;for(const k of['opacity','translate','scale','transform-origin','visibility'])e.style.removeProperty(k)}
  if(E.golge)E.golge.style.height='';hero.style.height='';hero.classList.remove('tn-buyuk');hero.style.removeProperty('--tn-sayi')}
/* "hareketi azalt" açıkken her biçim değişikliği bir kare geç uygulanır; ölçmeden önce bekleyen geçişler bitirilir */
const bitir=()=>{if(document.getAnimations)for(const a of document.getAnimations())if(a.transitionProperty)try{a.finish()}catch(e){}};
function olc(){temizle();bitir();O={};
  const VW=home.clientWidth,VH=home.clientHeight,H0=hero.offsetHeight,s=parseFloat(getComputedStyle(E.olcek).paddingBottom)||0,n=yer(E.an,hero);
  Object.assign(O,{VW,VH,H0,s,A0:VH-s,pc:document.documentElement.dataset.dv==='p',sheet:E.sheet.getBoundingClientRect().top});
  const ab=H0-n.y-E.an.offsetHeight,lt=E.ust.querySelector('.lt').getBoundingClientRect(),im=[...document.querySelectorAll('.nav .brand img,#an-hero .brand img')].find(e=>e.offsetWidth),ir=im&&im.getBoundingClientRect();
  Object.assign(E.alt.style,{left:n.x+'px',width:E.an.offsetWidth+'px',height:E.an.offsetHeight+'px',bottom:s+ab+'px'});
  E.ileri.style.width=E.go.offsetWidth+'px';E.il[2].lastChild.data=S.run||S.days[today()]?'Devam et':'Başla';   /* finaldeki düğme ana ekrandakinin aynısı */
  Object.assign(E.saat.style,{left:lt.left+'px',top:lt.top+'px',height:lt.height+'px',alignItems:'center'});
  E.yazi.style.left=n.x+'px';
  if(ir)Object.assign(E.logo.style,{left:ir.left+'px',top:ir.top+'px',width:ir.width+'px',height:ir.height+'px'});E.logo.style.display=ir?'':'none';
  /* güneş ve ay hiçbir ekranda yazının üstüne çıkmaz; kısa ekranda gün sayısı da başlığa göre küçülür */
  const yt=E.yazi.offsetTop,dipler=E.b.map(e=>yt+e.offsetHeight);O.tepe=KAM.tepe.map((t,i)=>TEL?Math.max(t,(dipler[i]+8)/VH+.046):t);
  /* gün sayısı: finalde dağların önünde, ormanın arkasında büyür (geniş bilgisayar ekranındaki düz çizimde yer yok, inişte belirir) */
  O.sayi=VH>480&&(film||!O.pc)&&!!E.cd.offsetWidth&&!!E.cdh.offsetWidth&&!E.cdh.classList.contains('txt')&&!document.documentElement.hasAttribute('data-nocd');
  if(O.sayi){const c=E.cdh,h0=yer(c,hero),l0=yer(E.lb,hero),w=c.offsetWidth,hh=c.offsetHeight,fs=parseFloat(getComputedStyle(c).fontSize);
    const dy=O.A0-(H0-h0.y-hh),F=clamp(Math.min((O.pc?VW*.34:VW-2*n.x+fs*.12)/w,(dy-dipler[SON]-(O.pc?24:58))/(hh*.88)),1,O.pc?2.1:1.7);hero.style.setProperty('--tn-sayi',fs*F+'px');hero.classList.add('tn-buyuk');c.style.transformOrigin='0 0';bitir();
    const x=n.x-(n.x-h0.x)*F,y=dy-hh*F+hh*(F-1)*.12;
    O.n={h0,l0,h1:yer(c,hero),l1:yer(E.lb,hero),F,x,y,hh:hh*F,lx:O.pc?x+(l0.x-h0.x)*F:l0.x,ly:O.pc?y+(l0.y-h0.y)*F:y-38}}
  /* düğme ana ekrandakiyle aynı yerde durur: finalde ikisi üst üstedir */
  E.ileri.style.translate='';E.ileri.style.top='0px';bitir();E.ileri.style.top=E.go.getBoundingClientRect().top+O.A0-H0-E.ileri.getBoundingClientRect().top+'px';
  if(film){O.alt=V().film.ev().alt;O.oran=V().film.oran();const bl=H0-n.y+3;
    O.be=KAM.z.map((z,i)=>{if(!TEL)return KAM.be[i];if(i===SON)return O.alt;const x0=clamp(KAM.x[i]-.5/z,0,1-1/z);return kiyi(x0+(n.x+(i?148:40))/VW/z)+bl/(VW*z*O.oran)});V().film.ac(VH,kal);if(O.sayi)sayiCiz()}}

/* ---------- bir kare ---------- */
/* gün sayısı finalde ormanın arkasından yükselir, inişte ana ekrandaki yerine küçülür. y: yazı kutusunun sol üst köşesi, k: ölçek, r: ne kadar yükseldi */
function sayiHali(){const n=O.n,r=kaynak?ez(clamp(L/.9,0,1)):sm(5.3,5.98,P);return{x:mix(n.x,n.h0.x,L),y:mix(n.y,n.h0.y,L)+(1-r)*n.hh*1.2,k:mix(1,1/n.F,L),r}}
const sayiYeri=()=>{if(!O.sayi||!O.n.pay)return null;const n=O.n,{x,y,k,r}=sayiHali();return r?{x:x-n.pay*k,y:y-n.pay*k,w:(n.w+2*n.pay)*k,h:(n.hh+2*n.pay)*k,a:1,pay:n.pay/(n.hh+2*n.pay)}:null};
/* gün sayısını yazı tipinin gerçek harf aralıklarıyla bir tuvale çizer; manzara onu kendi içinde gösterir */
function sayiCiz(){const c=E.cdh,n=O.n,t=c.firstChild;if(!t||t.nodeType!==3)return;const cs=getComputedStyle(c),fs=parseFloat(cs.fontSize),dp=V().film.dp(),r0=c.getBoundingClientRect(),im=h('i',{style:'display:inline-block;width:0;height:0'}),tuval=document.createElement('canvas'),x=tuval.getContext('2d');
  c.append(im);const taban=im.getBoundingClientRect().top-r0.top;im.remove();n.w=c.offsetWidth;n.pay=Math.round(fs*.3);
  tuval.width=Math.ceil((n.w+2*n.pay)*dp);tuval.height=Math.ceil((n.hh+2*n.pay)*dp);x.fillStyle='#000';x.fillRect(0,0,tuval.width,tuval.height);x.scale(dp,dp);x.fillStyle='#fff';x.font=cs.fontWeight+' '+fs+'px '+cs.fontFamily;x.textBaseline='alphabetic';
  for(let i=0;i<t.length;i++){const g=document.createRange();g.setStart(t,i);g.setEnd(t,i+1);x.fillText(t.data[i],n.pay+g.getBoundingClientRect().left-r0.left,n.pay+taban)}
  V().film.sayi(tuval)}

/* Ap: manzaranın alt çizgisi (tam ekranda pencerenin dibi, ana ekranda manzaranın dibi); O.be: o çizgiye görselin hangi satırı denk gelir */
const egik=()=>1-ez(clamp((A-.07)/.93,0,1)),dip=()=>mix(O.A0,O.H0,L)+egik()*O.VH*.66,tepeS=()=>mix(O.VH+10,O.H0-28,L);
/* kamera hiç donmaz: çok yavaş sağa sola süzülür, yakındaki ağaçlar uzaktakilerden biraz daha çok kayar */
const etiket=H=>{if(!TEL||!O.sayi)return null;const y=(O.n.ly+9)/H,r=.062,g=sm(5.3,5.9,P)*(1-L);return{y,r,g,h:y-r>=O.tepe[SON]-.01?y-r:y+r}};   /* gün sayısının etiketi: güneş onu örtmesin */
function kadraj(){const so=kal<1||durgun()?0:(1-L),sx=Math.sin(T*.21)*so,z=mix(ara(KAM.z,P)*(1+.008*so*Math.sin(T*.16+1)),1,L),x=ara(KAM.x,P)+.006*sx,Ap=dip(),H=L===1?O.H0:Math.min(O.VH,tepeS()+30);
  return{H,z,cx:mix(x,.5,L),alt:mix(ara(O.be,P),O.alt,L)+(H-Ap)/(O.VW*z*O.oran),tepe:mix(ara(O.tepe,P),.17,L),parla:mix(ara(PARLA,P),1,L),bulut:mix(ara(BULUT,P),1,L),kuz:mix(1+1.6*(sm(4.2,5,P)-sm(5,5.6,P)),1,L),kay:-(Ap-O.H0),fa:((x-.5)*.05+.007*sx)*(1-L),
    isk:isiklar(),sayi:sayiYeri(),bt:anim||surus?Math.min(9,Math.abs(P-onceP)*95):0,koyu:mix(ara(KOYU,P),simdi.gun*.85,sm(5.3,6,P))*(1-L),koyuD:ara(DERIN,P),dik:TEL?.8-.5*sm(5,5.4,P)*(1-L):.8,kac:etiket(H),   /* dik: finalde güneş ve ay daha yüksekte dolaşır */
    yc:(P<1?.35:.7)*(1-L),yay:1-L,ayX:TEL?0:1-L,gunX:TEL?0:sm(5,5.4,P)*(1-L)}}
let onceP=0,Qs=null;
/* köyün ışıkları akşam sırayla yanar: önce köy, sonra çam, en son dağ evi */
function isiklar(){const o=Qs.lamp*1.5;if(P<=3||P>=4||L>0&&kaynak)return{lam:o,koy:o,nol:o};return{koy:1.5*sm(3.42,3.66,P),nol:1.5*sm(3.58,3.82,P),lam:1.5*sm(3.72,3.98,P)}}
const koy_=(e,o,t)=>{if(!e)return;const g=o>.004;if(e._g!==g){e._g=g;e.style.visibility=g?'':'hidden'}if(!g)return;e.style.opacity=o>.996?1:o.toFixed(3);if(t)e.style.translate=t};
const kay=(x,y)=>x.toFixed(2)+'px '+(y||0).toFixed(2)+'px 0';
function ciz(dt,tam){
  const ya=sm(.56,.99,A),gorun=ya*(1-gec),yy=egik()*O.VH*.11,ink=home.querySelector('.ks-gunduz')?1:0,sabit=!film&&hero.classList.contains('vadi'),altS=parseFloat(hero.style.getPropertyValue('--ks-alt'))||0,mm=sabit?Array(SON+1).fill(ink):[...(film?MUREK:MUREK_DUZ),ink],aa=[...ALTG,altS];
  Qs=kaynak?karis(kaynak,isikSimdi(),sm(0,.92,L)):isik(P);
  if(film)V().film.kare(Qs,kadraj(),dt,tam?2:1);else duz();onceP=P;SES.enerji(L?1-L*.3:P/6*.55+.45*sm(5.2,6,P));
  /* yazılar: her adım kendi yerinden geçer, birlikte kayar ve söner */
  const yk=O.pc?120:52;
  E.b.forEach((e,i)=>{const d=P-i;koy_(e,(1-sm(.14,.48,Math.abs(d)))*gorun*(1-sm(0,.32,L)),kay(-d*yk,yy))});
  if(sabit)E.o.forEach(o=>o&&o.el.classList.toggle('gun',!!ink));
  E.o.forEach((o,i)=>{if(!o)return;const d=P-i,g=(1-sm(.14,.48,Math.abs(d)))*gorun*(1-sm(0,.32,L));koy_(o.el,g,kay(-d*yk*.6));if(g>.004)o.ciz(ez(clamp((d+.48)/.48,0,1)),T)});
  const g=ara(mm,Math.floor(P)+sm(.36,.64,P-Math.floor(P)));R.style.setProperty('--g',mix(g,ink,L).toFixed(3));
  /* düğme ve ilerleme */
  koy_(E.ileri,kaynak?1-sm(0,.4,L):gorun,kay(0,yy-(O.A0-O.H0)*L));koy_(E.nokta,gorun*(1-sm(5.55,5.95,P))*(1-sm(0,.3,L)));E.isaret.style.translate=(P*12).toFixed(2)+'px 0';
  koy_(E.il[0],1-sm(.12,.5,P));koy_(E.il[1],sm(.5,.88,P)*(1-sm(5.12,5.5,P)));koy_(E.il[2],sm(5.5,5.88,P));
  /* üst satır */
  const sa=(kaynak?mix(saat(P),simdi.s,L):saat(P))%24,dk=Math.floor(sa*60+.001),t=String(Math.floor(dk/60)).padStart(2,'0')+'.'+String(dk%60).padStart(2,'0');
  if(t!==onceki){onceki=t;E.sb.data=t;const a=P>5.97&&!kaynak?'Şimdi':AD.find(x=>sa<x[0])[1];if(E.sa.textContent!==a)E.sa.textContent=a}
  koy_(E.saat,ya*(1-sm(.15,.5,L)));koy_(E.logo,ya);koy_(E.gec,sm(.1,.3,A)*(1-gec)*(1-sm(5.5,5.9,P))*(1-sm(0,.25,L)));koy_(E.ses,sm(.1,.3,A)*(1-gec)*(1-sm(0,.25,L)),kay(50*sm(5.5,5.95,P)));
  E.perde.style.opacity=(1-sm(0,.34,A)).toFixed(3);
  /* ana ekranın kendi parçaları */
  const Ap=mix(O.A0,O.H0,L),yuk=film?O.H0:hero.offsetHeight;
  koy_(E.an,kaynak?sm(.35,1,L):sm(5.52,5.96,P),kay(0,Ap-yuk));
  for(const e of E.ust.children)koy_(e,e.matches('.brand')?0:sm(.45,.95,L));
  E.sheet.style.translate=kay(0,tepeS()-O.sheet-(yuk-O.H0));koy_(E.fade,L);
  if(E.nav)E.nav.style.translate=O.pc?kay((L-1)*120):kay(0,(1-L)*150);
  if(film){E.golge.style.height=O.H0*.46*(TEL?1:1+.6*(1-L))+O.s*(1-L)+'px';E.golge.style.opacity=(mix(ara(aa,P),altS,L)*ya).toFixed(3);E.golge.style.translate=kay(0,-(O.VH-Ap-O.s*(1-L)))}
  if(O.sayi){const n=O.n,{x,y,k,r}=sayiHali();koy_(E.cdh,film?0:r?1:0,kay(x-n.h1.x,y-n.h1.y));E.cdh.style.scale=k.toFixed(4);
    koy_(E.lb,sm(.55,1,r),kay(mix(n.lx,n.l0.x,L)-n.l1.x,mix(n.ly,n.l0.y,L)-n.l1.y))}
  else if(E.lb){koy_(E.cdh,L);koy_(E.lb,L)}}
const isikSimdi=()=>V().scene(simdi.d);

/* WebGL'siz düzen: ana ekranın düz çizimi pencere boyuna uzar, göğün rengi saate göre değişir */
let duzT='';function duz(){hero.style.height=mix(O.VH,O.H0,L)+'px';const s=kaynak&&L>.4?simdi.s%24:saat(P)%24,t=s<7.6||s>=18?'gece':s<10?'sabah':s<15?'gunduz':'aksam';if(t!==duzT){duzT=t;home.dataset.t=t}}

/* ---------- döngü: hareket varken her kare, dururken 30 kare; yavaş cihazda dururken kar 30, su ve yıldız 15 kare ---------- */
function kare(n){if(!R)return;raf=requestAnimationFrame(kare);const ham=(n-son)/1000;
  const oynuyor=anim||yay||surus&&surus.on;if(!oynuyor&&ham<.03)return;
  const dt=Math.min(.05,ham);son=n;T+=dt;
  try{
    if(anim){const a=anim;a.x=Math.min(1,a.x+(durgun()?1:ham/a.s*a.hiz));a.ciz(a.x);const bit=a.x>=1;if(bit)anim=null;ciz(dt,true);hizla(ham);if(bit&&a.son)a.son()}
    else if(yay){const y=yay,k=46,c=2*Math.sqrt(k);for(let i=0;i<4;i++){y.v+=(k*(y.h-P)-c*y.v)*dt/4;P+=y.v*dt/4}if(Math.abs(y.h-P)<.0015&&Math.abs(y.v)<.01){P=y.h;yay=null;vardi()}ciz(dt,true)}
    else if(surus&&surus.on)ciz(dt,true);
    else{const o=E.o[Math.round(P)];if(o&&!durgun())o.ciz(1,T);if(film&&!durgun()){if(kal<1)V().film.kare(Qs,null,dt,(sayac=!sayac)?1:0);else V().film.kare(Qs,kadraj(),dt,2)}}
  }catch(e){console.warn('Tanıtım',e);kapat()}}
/* geçişte kare süresi uzuyorsa çizim niteliği kademeli düşer (iPhone düşük güç modunda ekranı zaten 30 karede tutar, o yavaşlık sayılmaz) */
const ESIK_=/iPhone|iPad/.test(navigator.userAgent)?.042:.026;
function hizla(s){if(!film||kal<.5)return;yavas.push(s);if(yavas.length<14)return;const o=yavas.sort((a,b)=>a-b)[7];yavas=[];if(o>ESIK_){kal=kal>.8?.72:.49;V().film.ac(O.VH,kal);if(O.sayi){E.cdh.style.removeProperty('translate');E.cdh.style.removeProperty('scale');sayiCiz()}ciz(0,true)}}

/* ---------- akış ---------- */
const SURE=[2.8,2.3,2.3,2.6,2.4,3.6];
function git(i){i=clamp(i,0,SON);if(i===P)return;if(i===SON)tazele();const a=P,ad=Math.round(Math.min(a,i));yay=null;anim={x:0,s:Math.max(.9,(SURE[clamp(ad,0,5)]||2)*Math.min(1,Math.abs(i-a))),hiz:1,h:i,ciz:x=>{P=mix(a,i,ez(x))},son:vardi}}
function vardi(){const i=Math.round(P);P=i;E.b.forEach((e,j)=>e.setAttribute('aria-hidden',String(j!==i)));E.oku.textContent=E.b[i].textContent.replace(/([.?!])(?=\S)/,'$1 ');E.ileri.setAttribute('aria-label',i===0?'Tanıtımı başlat':i===SON?'Ana ekrana geç':'Devam');
  if(i===5&&film&&!durgun()&&!vardi.y){vardi.y=1;setTimeout(()=>{if(R&&Math.round(P)===5)V().film.yildiz(O.VW*(O.pc?.6:.42),O.VH*(O.pc?.12:.33))},900)}}
function ileri(){if(!R||L)return;SES.cal();if(anim){anim.hiz=Math.max(anim.hiz,2.6);return}const i=Math.round(P);i>=SON?in_():git(i+1)}
const geri=()=>{if(!R||L||anim||A<1)return;git(Math.round(P)-1)};
/* iniş: gecildi ise bulunulan saatten doğrudan şu ana akar */
function in_(gecildi){if(!R||L||anim&&anim.inis)return;yay=surus=null;SES.kapat(gecildi?1.4:3);if(gecildi&&P!==SON){tazele();kaynak=isik(P)}else gecildi=false;
  if(A<1){A=1}anim={x:0,s:gecildi?1.7:2.1,hiz:1,inis:1,ciz:x=>{L=ez(x);if(gecildi)gec=sm(0,.3,x)},son:()=>kapat(!gecildi)}}

/* parmak: gün parmağın altında akar, bırakınca en yakın saatte durur */
function basla_(e){if(!R||L||A<1||anim||e.button>0||surus||e.target.closest('button'))return;surus={id:e.pointerId,x:e.clientX,p:P,on:false,lx:e.clientX,lt:e.timeStamp,v:0}}
function surukle(e){const s=surus;if(!s||e.pointerId!==s.id)return;const dx=e.clientX-s.x;if(!s.on){if(Math.abs(dx)<9)return;s.on=true;s.x=e.clientX;s.p=P;yay=null;SES.cal();if(P>5||s.p>=5)tazele();try{R.setPointerCapture(s.id)}catch(x){}return}
  const w=Math.min(O.VW*.72,520),d=e.timeStamp-s.lt;if(d>0){s.v=s.v*.5-(e.clientX-s.lx)/d*1000/w*.5;s.lx=e.clientX;s.lt=e.timeStamp}
  let p=s.p-(e.clientX-s.x)/w;p=clamp(p,Math.round(s.p)-1,Math.round(s.p)+1);if(p<0)p=p*.25;if(p>SON)p=SON;P=Math.max(-.08,p)}
function birak(e){const s=surus;if(!s||e.pointerId!==s.id)return;surus=null;if(!s.on){if(e.type==='pointerup'&&Math.round(P)<SON)ileri();return}
  const v=e.timeStamp-s.lt>90?0:s.v,h_=clamp(Math.round(P+clamp(v*.22,-.6,.6)),Math.max(0,Math.round(s.p)-1),Math.min(SON,Math.round(s.p)+1));yay={h:h_,v:clamp(v,-4,4)}}
let teker=0;const tus=e=>{if(!R)return;const k=e.key;if(k==='Escape'){e.preventDefault();e.stopPropagation();in_(true)}else if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();ileri()}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();geri()}
    else if((k==='Enter'||k===' ')&&!e.target.closest('#tn button')){e.preventDefault();ileri()}else if(k==='Tab'){const b=[E.ileri,E.ses,E.gec].filter(x=>x.style.visibility!=='hidden'),i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}},
  tekerlek=e=>{const n=performance.now();if(n<teker||Math.abs(e.deltaY)+Math.abs(e.deltaX)<18)return;teker=n+1100;(e.deltaY||e.deltaX)>0?Math.round(P)<SON&&ileri():geri()};
const gizli=()=>SES.dur(document.hidden);
let bz=0;const boyut=()=>{clearTimeout(bz);bz=setTimeout(()=>{if(!R||!O)return;if(film&&!V().film.olur())return kapat();olc();ciz(0,true)},120)};

/* ---------- açılış ---------- */
let acik=false;
async function ac(){if(acik||!S||!home||!hero)return;acik=true;
  const oda=document.activeElement;kur();app.inert=true;document.documentElement.classList.add('tn-on');
  try{
    if((location.hash||'#home')!=='#home'){go('home');await bekle(320)}
    home.scrollTop=0;if(window.homeTab)homeTab(0);
    const f=V()&&V().film,son_=performance.now()+6000,kalan=()=>Math.max(300,son_-performance.now());kal=document.documentElement.classList.contains('lite')?.72:1;yavas=[];
    /* görseller inerken perde kapalıdır; uzun sürerse logo belirir, altı saniyede inmezse düz çizimle açılır */
    const lg=setTimeout(()=>{if(R)E.perde.style.background='#04040e url(logo.png?v=3) center/72px no-repeat'},1400);
    if(f&&f.olur()){const y=f.yukle().catch(()=>{});while(f.olur()&&!f.var()&&performance.now()<son_)await bekle(60);
      if(f.var()){await Promise.race([y,bekle(Math.min(kalan(),1800))]);film=f.var()}   /* kalan ışık katmanları açılış sürerken iner */
      if(film)f.goster();else if(f.olur())f.tut()}
    clearTimeout(lg);E.perde.style.background='';SES.getir();
    if(document.fonts&&document.fonts.ready)await Promise.race([document.fonts.ready,bekle(800)]);
    document.documentElement.classList.add(film?'tn-film':'tn-duz');if(!film)for(const o of E.o)if(o&&o.gun)o.el.classList.add('gun');
    /* uygulamanın açılış animasyonu sürerken ölçü yanlış çıkar; perde kapalıyken bitirilir */
    for(const e of[app,home])for(const a of e.getAnimations())a.finish();
    await bekle(40);render();   /* gün sayısı ve manzara son boyunu alsın */
    P=0;L=0;A=0;gec=0;kaynak=null;onceP=0;onceki='';duzT='';vardi.y=0;tazele();olc();ciz(0,true);vardi();
    /* yeni kayıtta "Hoş geldin" ekranı biter bitmez başla */
    while(app.style.visibility==='hidden')await bekle(40);
    R.addEventListener('pointerdown',basla_);R.addEventListener('pointermove',surukle);for(const t of['pointerup','pointercancel'])R.addEventListener(t,birak);R.addEventListener('wheel',tekerlek,{passive:true});
    addEventListener('keydown',tus,true);addEventListener('resize',boyut);document.addEventListener('visibilitychange',gizli);
    son=performance.now();anim={x:0,s:4.8,hiz:1,ciz:x=>{A=x},son:()=>{A=1}};R.focus({preventScroll:true});raf=requestAnimationFrame(kare)
  }catch(e){console.warn('Tanıtım',e);kapat()}
  bitti=()=>{try{oda&&oda.focus&&oda.isConnected&&oda.focus({preventScroll:true})}catch(e){}}}
function kapat(tam){if(!R)return;cancelAnimationFrame(raf);removeEventListener('keydown',tus,true);removeEventListener('resize',boyut);document.removeEventListener('visibilitychange',gizli);if(L<1)SES.kapat(.5);
  const r=R,f=film;R=null;anim=yay=surus=kaynak=null;film=false;
  temizle();
  document.documentElement.classList.remove('tn-on','tn-film','tn-duz');app.inert=false;acik=false;O=null;
  if(f)V().film.kapat();else{const s=new Date().getHours();home.dataset.t=s<5||s>=20?'gece':s<10?'sabah':s<17?'gunduz':'aksam';if(V()&&V().film)V().film.birak()}
  r.remove();gorundu();if(bitti){bitti();bitti=null}
  if(tam===true)hediye();else if(tam===false)toast('Tanıtımı Ayarlar’dan izleyebilirsin')}
function gorundu(){try{localStorage.setItem('studora_tour_'+me(),String(SURUM))}catch(e){}try{if(S&&!(+S.tour>=SURUM)){S.tour=SURUM;save()}}catch(e){}}
/* tanıtımı sonuna kadar izleyene bir kez +100 SP (eski keşif turunun ödülü; kurallar aynı anahtarı ikinci kez yazdırmaz) */
async function hediye(){const c={k:'course:tour',y:'course',a:100};try{if(typeof spClaim!=='function'||SPX.CL.has(c.k))return;if(await spClaim(c)){SPX.CL.add(c.k);spCache();await bekle(700);toast('Hoş geldin hediyen: +100 SP')}}catch(e){}}
window.studoraTanitim=ac;

/* ---------- Ayarlar > Yardım ---------- */
{const t=setInterval(()=>{const pg=$('#p-ayar .in');if(!pg)return;if($('#tn-row')){clearInterval(t);return}
  const row=h('button',{type:'button',class:'row',id:'tn-row',onclick:()=>ac()});
  row.innerHTML='<i class="ib" style="--c:#7048e8"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M10 8.5v7l5.5-3.5z" fill="currentColor"/></svg></i><span class="n">Tanıtımı izle<small>Studora’da bir gün</small></span><i class="ch">'+svg('chev')+'</i>';
  const gl=h('div',{class:'gl',text:'Yardım'}),grp=h('div',{class:'grp ic'},[row]),g=[...pg.querySelectorAll(':scope>.gl')].find(x=>/Gizlilik/i.test(x.textContent));g?g.before(gl,grp):pg.append(gl,grp)},500)}

/* ---------- her hesaba bir kez: uygulama görünür olur olmaz, araya ana ekran girmeden ---------- */
let bakilan='';
function bak(){if(typeof S==='undefined'||!S||!auth||!auth.currentUser||!app||app.classList.contains('hide')||acik)return;const u=me();if(!u||bakilan===u)return;bakilan=u;
  let g=0;try{g=+localStorage.getItem('studora_tour_'+u)||0}catch(e){}if(+S.tour>=ESIK||g>=ESIK)return;ac()}
new MutationObserver(bak).observe(app,{attributes:true,attributeFilter:['class']});setTimeout(bak,0);
/* yeni kayıtta ikinci adıma geçilince görseller arkada inmeye başlar: tanıtım beklemeden açılır */
const kapi=$('#auth');if(kapi){const o=new MutationObserver(()=>{if(!(+kapi.dataset.s>1))return;o.disconnect();const f=V()&&V().film;if(f&&f.olur())f.yukle().catch(()=>{})});o.observe(kapi,{attributes:true,attributeFilter:['data-s']})}
})();
