/* Studora: ilk açılıştaki tanıtım, "Studora'da bir gün".
   Başlat'a dokununca kendi kendine oynayan, yaklaşık 40 saniyelik bir film: ana ekrandaki kış vadisinden bir gün geçer,
   her saat Studora'nın bir özelliğini gösterir, sonunda kamera iner ve manzara hiç kesilmeden ana ekrana dönüşür.
   Zaman: F filmin saniyesidir ve müziğin saniyesiyle aynıdır; bütün kesmeler ölçü başına (112 vuruş, 4/4), bütün belirişler vuruşa denk gelir.
   Görüntü üç sayıdan hesaplanır: P (0 kapak, 1 sabah, 2 öğle, 3 ikindi, 4 akşam, 5 gece, 6 şimdi), sahnenin vuruşu ve L (0'dan 1'e, ana ekrana iniş).
   Dokununca sonraki sahne, sola kaydırınca ileri, sağa kaydırınca geri, basılı tutunca ya da boşluk tuşuyla durur.
   "Hareketi azalt" açıkken kendi kendine ilerlemez: her sahne tamamlanmış hâliyle durur, Devam düğmesi görünür.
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
  ['Başlat’a bas, dünya sussun.',''],
  ['Çözdüğün her soru sayılır.','Nerede takıldığını, neyi ne zaman tekrar edeceğini Studora söylesin.'],
  ['Bir ışık da arkadaşın yaksın.','Çalışma odası kur, kodunu gönder, aynı anda başlayın.'],
  ['Gün biter, emeğin kalır.','Ana ekranındaki yedi çam, son yedi günün.'],
  ['Şimdi sıra sende.','Bugünkü hedefin '+(S.dg||4).toLocaleString('tr')+' saat. 25 dakikayla başlaman yeter.']];
const el=(t,c,k)=>h(t,c?{class:c}:{},k||[]);
/* ---------- zaman ---------- */
const VUR=60/112,OLCU=4*VUR;
/* [geçiş, sahnenin tamamı] ölçü olarak; son sahne bekler. BITMIS: hareket azaltılmışsa sahnenin gösterileceği vuruş */
const FILM=[null,[1.25,3],[1,5],[1.25,3],[1.25,3],[1.25,3],[1.5,0]],BITMIS=[99,10.5,6.6,11,11,11,99],DUNYA=[8,12,16];
const oc=x=>1-Math.pow(1-clamp(x,0,1),3),yay_=x=>{x=clamp(x,0,1);return x>=1?1:1-Math.exp(-6.2*x)*Math.cos(8.6*x)};   /* yumuşak varış, hafif taşan varış */
/* aynı değeri ikinci kez yazmaz */
const yz=(e,o)=>{const c=e._y||(e._y={});for(const k in o){const v=o[k];if(c[k]!==v){c[k]=v;k[0]==='-'?e.style.setProperty(k,v):e.style[k]=v}}};
const px=n=>n.toFixed(1)+'px',sakla=(e,g)=>yz(e,{visibility:g?'':'hidden'});

/* ---------- sahnelerin büyük çizimleri ----------
   Her biri {k: kutu, olc(alan), ciz(v: sahnenin vuruşu, c: 0→1 çıkış)} verir. alan: yazının altında kalan boş yer. */
const PARLAK=['#8f86ff','#e07be6','#ff9a86'],GUNLER=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'];
const sa_=n=>[Math.floor(n)?Math.floor(n)+' sa':'',Math.round(n%1*60)?Math.round(n%1*60)+' dk':''].filter(Boolean).join(' ');

/* sabah: hafta, onaltılık notalarla dolar; sonunda bugünün sütunu öne çıkar */
function hafta(){const g=dersler(),bu=(new Date().getDay()+6)%7,k=el('div','tn-a tn-hafta'),t=el('div','tn-levha'),B=[];k.append(t);
  const PL=[[[0,2,0],[2.5,1.5,1],[5.5,2,2]],[[.5,2,1],[3,2,0],[6,1.5,2]],[[0,1.5,2],[2,2,0],[5.5,1.5,1]],[[.5,2,0],[3.5,1.5,2],[6,1.5,1]],[[0,1.5,1],[2.5,1.5,2],[5,2,0]],[[.5,2.5,0],[4,2,1]],[[1.5,2,2],[4.5,1.5,0]]];
  let top=0;PL.forEach((G,i)=>{const kol=el('div','kol'),s=el('div','gun'+(i===bu?' bu':''),[el('small','',[GUNLER[i]]),kol]);G.forEach(([y,b,r],j)=>{const e=h('i',{style:'--c:'+PARLAK[r]+';top:'+y*12.2+'%;height:'+b*12.2+'%'});if(i===bu){top+=b;const s0=9+y;e.append(el('b','',[g[r]]),String(Math.floor(s0)).padStart(2,'0')+'.'+String(Math.round(s0%1*60)).padStart(2,'0'))}kol.append(e);B.push([e,i*.36+j*1.15,i===bu])});t.append(s)});
  const et=el('div','et',['Bugün ',el('b','',[sa_(top)])]);t.append(et);
  return{k,olc(a){const en=Math.min(a.w-(a.pc?0:30),a.pc?620:400,a.h*1.36),by=en*.71;yz(t,{width:px(en),height:px(by),left:px(a.x+(a.w-en)/2),top:px(a.y+Math.max(0,(a.h-by)*(a.pc?.5:.42))),fontSize:px(en/36)})},
    ciz(v,c){const u=oc((v-1)/12),g=sm(1.2,2.6,v)*(1-c);sakla(k,g>.003);if(g<=.003)return;
      yz(t,{opacity:g.toFixed(3),transform:'perspective(1100px) translate3d(0,'+px((1-oc((v-1.2)/3))*70-c*46)+','+px(-90*(1-u))+') rotateX('+mix(47,13,u).toFixed(2)+'deg) rotateY('+mix(-27,-9,u).toFixed(2)+'deg) rotateZ('+mix(9,1.5,u).toFixed(2)+'deg)'});
      const o=sm(8,9,v);for(const[e,n,bu_]of B){const x=(v-2-n*.62)/1.3,p=yay_(x);yz(e,{opacity:(sm(0,.22,x)*(bu_?1:1-.42*o)).toFixed(3),transform:'translate3d(0,'+px((1-p)*-34)+','+px(bu_?o*22:0)+') scale('+(.7+.3*p).toFixed(3)+')'})}
      yz(t,{'--bu':o.toFixed(3)});const p=yay_((v-8.6)/1.4);yz(et,{opacity:sm(8.5,9,v).toFixed(3),transform:'translate3d(-50%,'+px((1-p)*18)+',46px) scale('+(.8+.2*p).toFixed(3)+')'})}}}

/* öğle: gürültü, Başlat'la susar; sayacın halkası üç dünyaya açılan bir kapıya dönüşür */
function odak(){const k=el('div','tn-a tn-odak'),D=el('div','tn-dunya'),H=el('div','tn-halka'),cv=document.createElement('canvas'),x=cv.getContext('2d'),b=el('b'),sm_=el('small','',[dersler()[0]]),par=el('i','tn-parmak');
  const ad=['Karlı kulübe','Sessiz kütüphane','İstanbul’dan Paris’e'],dn=ad.map((a,i)=>{const im=h('img',{alt:''}),e=el('div','dn',[im]);D.append(e);return{e,im}}),kab=el('i','kab');dn[2].e.append(kab);
  const bas=el('div','tn-dbas',[el('h2','',['Nerede çalışacağını sen seç.'])]),alt=ad.map(a=>el('div','tn-dad',[a]));
  const G=[['3 yeni bildirim',-.86,-.50,1.6],['Kim geliyor?',.80,-.72,2.1],['1 cevapsız arama',-.78,.60,2.5],['Yeni bölüm çıktı',.84,.46,2.9],['Pil %20',-.04,-1.04,3.2]].map(([t,a,c,n])=>{const e=el('div','tn-gur',[t]);k.append(e);return{e,a,c,n}});
  H.append(cv,b,sm_,par);k.prepend(D);k.append(H,bas,...alt);let o={},gec_=0;
  return{k,metin:bas,gecen:()=>gec_,olc(a){const d=Math.min(a.pc?a.h*.62:a.VW*.6,a.pc?360:262,a.h*.72),cx=a.x+a.w/2,cy=a.pc?a.y+a.h*.5:Math.max(a.y+d*.62,a.VH*.565),dp=Math.min(devicePixelRatio||1,2.5),kn=Math.ceil(d*1.42);
      o={d,cx,cy,dp,kn,VW:a.VW,VH:a.VH,cap:Math.hypot(Math.max(cx,a.VW-cx),Math.max(cy,a.VH-cy))+4};cv.width=cv.height=Math.round(kn*dp);yz(cv,{width:px(kn),height:px(kn)});yz(H,{left:px(cx-kn/2),top:px(cy-kn/2),width:px(kn),height:px(kn),fontSize:px(d/5)});
      if(a.pc)yz(dn[2].im,{left:px(cx-a.VW*.72),top:px(cy-a.VH*.70),width:px(a.VW*1.44),height:px(a.VH*1.44)});else yz(dn[2].im,{left:'',top:'',width:'',height:''});yz(kab,{'--pw':px(Math.max(d*1.12,cy/2.2,(a.VH-cy)/2.76)),'--cx':px(cx),'--cy':px(cy)});for(const g of G)yz(g.e,{left:px(cx+g.a*d*.62),top:px(cy+g.c*d*.62)});for(const e of alt)yz(e,{left:px(cx),top:px(cy+d*.5+(a.pc?34:Math.min(64,(a.VH-cy-d*.5)*.34)))})
      },
    resim(yatay){const u=[['img/tanitim/kar'+(yatay?'-y':'')+'.webp?v=1'],['img/tanitim/kitap'+(yatay?'-y':'')+'.webp?v=1'],['img/tanitim/paris'+(yatay?'-y':'')+'.webp?v=1']];return Promise.all(dn.map((q,i)=>new Promise(r=>{if(q.im.src)return r();q.im.onload=q.im.onerror=()=>r();q.im.src=u[i][0]}))).then(()=>{kab.classList.add('var')})},
    /* 0: müzik açık, 1: boğuk */
    bogu:v=>sm(3.9,4.3,v)*(1-sm(7.6,8.4,v)),don:v=>sm(3.9,4.2,v)*(1-sm(8,8.6,v)),
    ciz(v,c,dt){const g=sm(1.3,2.3,v)*(1-sm(.3,.9,c));sakla(k,v<99&&(g>.003||c<1));if(c>=1)return;const s=sm(3.9,4.5,v),t_=T;
      /* halka */
      const bs=1-.07*sm(3.55,3.8,v)*(1-sm(3.85,4.4,v)),gi=yay_((v-1.4)/1.6);yz(H,{opacity:g.toFixed(3),transform:'scale('+((.6+.4*gi)*bs*(1+c*.5)).toFixed(4)+')'});
      const n=o.kn*o.dp,r=o.d/2*o.dp,m=n/2,w=v>=DUNYA[0]?1:0;x.clearRect(0,0,n,n);x.lineCap='round';
      const il=v<DUNYA[0]?0:sm(0,1,(v-DUNYA[0])/11.4),kalan=v<4?1500:v<DUNYA[0]?1500-(v-4)*VUR:1498*(1-il);gec_=25-kalan/60;
      x.beginPath();x.arc(m,m,r*.86,0,7);x.fillStyle=w?'rgba(6,8,26,.44)':'rgba(24,40,122,'+(.42+.1*s).toFixed(2)+')';x.fill();
      if(s<1){x.strokeStyle='rgba(255,255,255,.9)';x.lineWidth=2.6*o.dp;x.beginPath();for(let i=0;i<72;i++){const a=i/72*6.2832,q=(1-s)*(.25+.75*Math.abs(Math.sin(t_*(5+i%7)+i*2.4)*Math.sin(t_*3.1+i*.9)))*.2*r,c0=Math.cos(a),s0=Math.sin(a),r1=r*.98;x.moveTo(m+c0*r1,m+s0*r1);x.lineTo(m+c0*(r1+q+.6),m+s0*(r1+q+.6))}x.stroke()}
      x.lineWidth=5.5*o.dp;x.strokeStyle='rgba(255,255,255,'+(.12+.16*s)+')';x.beginPath();x.arc(m,m,r*.94,0,6.2832);x.stroke();
      if(s>0){const f=kalan/1500;x.beginPath();x.arc(m,m,r*.94,-1.5708,-1.5708+6.2832*Math.max(.0001,f));for(const[w,c_]of[[20,'#ffb3471f'],[12,'#ffb3473d'],[5.5,'#ffd27d']]){x.globalAlpha=s;x.lineWidth=w*o.dp;x.strokeStyle=c_;x.stroke()}x.globalAlpha=1}
      const q=Math.max(0,Math.ceil(kalan)),z=String(Math.floor(q/60)).padStart(2,'0')+':'+String(q%60).padStart(2,'0');if(b._t!==z){b._t=z;b.textContent=z}
      const pr=sm(3.1,3.6,v)*(1-sm(3.9,4.7,v));yz(par,{opacity:pr.toFixed(3),transform:'translate(-50%,-50%) scale('+(1.5-.7*sm(3.1,3.75,v)+1.9*sm(3.85,4.7,v)).toFixed(3)+')'});
      /* bildirimler */
      for(const e of G){const p=yay_((v-e.n)/1.1),u=sm(3.95,4.9,v),tt=Math.sin(t_*13+e.a*9)*2.2*(1-u);yz(e.e,{opacity:(sm(e.n,e.n+.25,v)*(1-u)*(1-c)).toFixed(3),transform:'translate(-50%,-50%) translate3d('+px(e.a*u*130+tt)+','+px(e.c*u*110-tt)+',0) scale('+((.6+.4*p)*(1-.35*u)).toFixed(3)+')',filter:u>0&&u<1?'blur('+(u*9).toFixed(1)+'px)':'none'})}
      /* dünyalar */
      const ac=v>=DUNYA[0]-.02;sakla(D,ac);yz(bas,{opacity:(sm(8.2,9,v)*(1-c)).toFixed(3),transform:'translate3d(0,'+px((1-oc((v-8.2)/1.2))*22-c*30)+',0)'});
      if(ac){yz(D,{clipPath:c>0?'circle('+px(o.cap*(1-ez(sm(0,1,c*1.05))))+' at '+px(o.cx)+' '+px(o.cy)+')':'none'});
        dn.forEach(({e,im},i)=>{const u=(v-DUNYA[i])/1.7,gor=u>0&&(i===2||v<DUNYA[i+1]+1.8);sakla(e,gor);if(!gor)return;const p=ez(clamp(u,0,1));
          yz(e,{clipPath:p<1?'circle('+px(mix(o.d*.47,o.cap,p*p))+' at '+px(o.cx)+' '+px(o.cy)+')':'none'});yz(im,{transform:'scale('+(1.22-.2*oc(u/3.4)+(i===2?.14*sm(1.2,2.6,u):0)).toFixed(4)+')'});
          if(i===2){const q_=sm(1.05,2.45,u),z_=1+u*.05+Math.pow(q_,2.4)*7;yz(kab,{transform:'scale('+z_.toFixed(3)+')',opacity:(1-sm(.62,.98,q_)).toFixed(3)})}})}
      alt.forEach((e,i)=>{const a=DUNYA[i]+.55,z_=i<2?DUNYA[i+1]-.1:99;yz(e,{opacity:(sm(a,a+.6,v)*(1-sm(z_,z_+.4,v))*(1-c)).toFixed(3),transform:'translate3d(-50%,'+px((1-oc((v-a)/1.1))*16)+',0)'})})}}}

/* ikindi: çözülen her soru bir kıvılcım; kıvılcımlar denemelerin net çizgisini örer */
function netler(){const k=el('div','tn-a tn-net'),cv=document.createElement('canvas'),x=cv.getContext('2d'),et=el('div','tn-son'),n_=el('b'),fk=el('span'),te=el('div','tn-tek'),V_=[58.5,61.25,60,66.5,70.75,76.5],N=66;k.append(cv,et,te);et.append(n_,el('u','',[S.exam==='genel'?'doğru':'net']),fk);te.append(el('i'),'Yanlışların tekrar listesinde');
  const rn=(()=>{let q=7;return()=>(q=(q*16807)%2147483647)/2147483647})(),K=Array.from({length:N},(_,i)=>({j:Math.min(5,Math.floor(i/11)),s:1.4+i*.088+rn()*.25,u:1.35+rn()*.5,x:rn(),b:rn()-.5,r:1.5+rn()*1.8,y:i%11===5}));let o={},isi=null;
  const parilti=()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.16,'#fff1cf');q.addColorStop(.3,'#ffb63d');q.addColorStop(.46,'#ff9a2280');q.addColorStop(1,'#ff9a2200');g.fillStyle=q;g.fillRect(0,0,64,64);return c};
  return{k,olc(a){const dp=Math.min(devicePixelRatio||1,2),pay=a.pc?0:26,X0=a.x+pay,X1=a.x+a.w-pay-(a.pc?20:16),Y0=a.y+(a.pc?a.h*(a.VH<480?.36:.2):Math.min(74,a.h*.2)),Y1=a.y+a.h*(a.pc?.78:.70);
      o={dp,VW:a.VW,VH:a.VH,Y1,P:V_.map((v,i)=>[mix(X0,X1,i/5),mix(Y1,Y0,(v-56)/22)]),T:[a.x+a.w/2-96,a.y+a.h*(a.pc?.94:.90)]};cv.width=Math.round(a.VW*dp);cv.height=Math.round(a.VH*dp);yz(cv,{width:a.VW+'px',height:a.VH+'px'});const s=o.P[5];yz(et,{right:px(a.VW-s[0]-(a.pc?8:12)),top:px(s[1]-(a.pc?96:80))});yz(te,{left:px(a.x+a.w/2),top:px(o.T[1])});isi=isi||parilti()},
    ciz(v,c){const g=1-sm(0,.8,c);sakla(k,v>.8&&g>.003);if(v<=.8||g<=.003)return;x.setTransform(1,0,0,1,0,0);x.clearRect(0,0,cv.width,cv.height);x.setTransform(o.dp,0,0,o.dp,0,c*-40*o.dp);x.globalAlpha=g;
      const P_=o.P,dol=[0,0,0,0,0,0];for(const q of K)if(!q.y)dol[q.j]+=clamp((v-q.s-q.u)/.3,0,1)/10;
      /* çizgi ve altındaki ışık */
      const uz=[0];for(let i=1;i<6;i++)uz.push(sm(.35,1,dol[i]));let ucx=P_[0][0],ucy=P_[0][1];const yolu=()=>{x.beginPath();x.moveTo(...P_[0]);for(let i=1;i<6&&uz[i]>0;i++){const[a,b]=P_[i-1],[c_,d_]=P_[i],t=uz[i],mx=(a+c_)/2;
          /* yatay teğetli eğrinin t kadarı */
          const q=(p0,p1,p2,p3)=>{const a1=mix(p0,p1,t),b1=mix(p1,p2,t),c1=mix(p2,p3,t),d1=mix(a1,b1,t),e1=mix(b1,c1,t);return[a1,d1,mix(d1,e1,t)]},X=q(a,mx,mx,c_),Y=q(b,b,d_,d_);x.bezierCurveTo(X[0],Y[0],X[1],Y[1],X[2],Y[2]);ucx=X[2];ucy=Y[2];if(t<1)break}};
      yolu();x.lineTo(ucx,o.Y1+34);x.lineTo(P_[0][0],o.Y1+34);x.closePath();const gr=x.createLinearGradient(0,P_[5][1],0,o.Y1+34);gr.addColorStop(0,'#ffb347a6');gr.addColorStop(1,'#ffb34700');x.fillStyle=gr;x.fill();
      yolu();x.lineJoin=x.lineCap='round';for(const[w,r]of[[26,'#ff8f1f1c'],[17,'#ff8f1f33'],[9,'#ffffff8c']]){x.lineWidth=w;x.strokeStyle=r;x.stroke()}const cg=x.createLinearGradient(0,o.Y1,0,P_[5][1]);cg.addColorStop(0,'#ffb547');cg.addColorStop(1,'#ff7f1f');x.lineWidth=4.6;x.strokeStyle=cg;x.stroke();
      P_.forEach(([a,b],i)=>{const r=dol[i];if(r<=0)return;if(i===5){const h_=(38+5*Math.sin(T*4))*r;x.globalAlpha=g*.8;x.drawImage(isi,a-h_,b-h_,2*h_,2*h_);x.globalAlpha=g}x.fillStyle='#fff';x.beginPath();x.arc(a,b,3+r*(i===5?5.5:3.6),0,7);x.fill();x.lineWidth=2.4;x.strokeStyle='#ff8a22';x.stroke()});
      /* kıvılcımlar */
      for(const q of K){const u=(v-q.s)/q.u;if(u<=0||u>=1)continue;const[hx,hy]=q.y?o.T:P_[q.j],bx=mix(o.VW*.1,o.VW*.9,q.x),by=o.VH*1.02,mx=mix(bx,hx,.5)+q.b*o.VW*.5,my=mix(by,hy,.62)-30,f=t=>[(1-t)*(1-t)*bx+2*t*(1-t)*mx+t*t*hx,(1-t)*(1-t)*by+2*t*(1-t)*my+t*t*hy],e=ez(u);
        for(let i=0;i<5;i++){const[a,b]=f(Math.max(0,e-i*.028)),r=q.r*(q.y?4.8:7)*(1-i*.15);x.globalAlpha=g*Math.min(1,u*6)*(1-i*.19)*.9;if(q.y){x.fillStyle='#f2483a';x.beginPath();x.arc(a,b,r*.36,0,7);x.fill()}else x.drawImage(isi,a-r,b-r,2*r,2*r)}}
      x.globalCompositeOperation='source-over';x.globalAlpha=1;
      const s_=sm(6.6,9,v),de=mix(V_[0],V_[5],oc((v-6.8)/2.4)).toFixed(1).replace('.',',');if(n_._t!==de){n_._t=de;n_.textContent=de;fk.textContent='+'+Math.max(0,parseFloat(de.replace(',','.'))-V_[0]).toFixed(1).replace('.',',').replace(',0','')}
      yz(et,{opacity:(sm(6.6,7.4,v)*g).toFixed(3),transform:'translate3d(0,'+px((1-oc((v-6.6)/1.4))*20-c*40)+',0)'});
      const p=yay_((v-7.6)/1.3);yz(te,{opacity:(sm(7.6,8.1,v)*g).toFixed(3),transform:'translate3d(-50%,'+px((1-p)*16)+',0) scale('+(.84+.16*p).toFixed(3)+')'})}}}

/* akşam: köyde evler sırayla yanar, her ışığın üstünde bir ad */
function oda(){const k=el('div','tn-a tn-oda'),KI=[['Elif',4312,'#ffb15c'],['Mert',2745,'#6fc3ff'],['Zeynep',1508,'#d79bff'],['Kerem',3901,'#7fe0ac'],['Sen',1500,'#ffd98a']],E_=KI.map(([a,s,r],i)=>{const t=el('small'),c=el('div','tn-kisi',[h('i',{style:'--c:'+r,text:a[0]}),el('span','',[a,t])]),l=el('div','tn-ip'),y=el('div','tn-yanan');k.append(y,l,c);return{c,l,y,t,s,i}}),alt=el('div','tn-odabar',[el('b','',['Çalışma odası']),el('span','',['5 kişi']),el('span')]);k.append(alt);let a_=null;
  return{k,olc(a){a_=a;for(const e of E_)e.w=e.c.offsetWidth;yz(alt,{left:px(a.x+a.w/2),top:px(a.y+a.h*(a.pc?.93:.94))})},
    ciz(v,c){const g=1-sm(0,.8,c);sakla(k,v>1&&g>.003);if(v<=1||g<=.003||!a_)return;const N=evler();
      E_.forEach(e=>{const n=N[e.i];if(!n)return;const b=2+e.i*1.15,p=yay_((v-b)/1.2),o=sm(b,b+.4,v)*g,[ex,ey]=n,yk=n[2]*(a_.pc?1.15:1),x=clamp(ex-(n[3]??.5)*e.w,10,a_.VW-e.w-10),y=ey-yk-40;
        yz(e.y,{opacity:(o*(.8+.2*Math.sin(T*2.2+e.i))).toFixed(3),transform:'translate3d('+px(ex)+','+px(ey+(n[4]||10))+',0) translate(-50%,-50%) scale('+(.4+.6*p).toFixed(3)+')'});
        yz(e.l,{opacity:(o*.9).toFixed(3),height:px(yk*oc((v-b)/.9)),transform:'translate3d('+px(ex)+','+px(y+38+yk*(1-oc((v-b)/.9)))+',0)'});
        yz(e.c,{opacity:(sm(b+.35,b+.8,v)*g).toFixed(3),transform:'translate3d('+px(x)+','+px(y+(1-p)*14)+',0) scale('+(.75+.25*yay_((v-b-.3)/1.2)).toFixed(3)+')'});
        const s=e.s+Math.floor(v*VUR),t=(s>=3600?Math.floor(s/3600)+':':'')+String(Math.floor(s/60)%60).padStart(s>=3600?2:1,'0')+':'+String(s%60).padStart(2,'0');if(e.t._t!==t){e.t._t=t;e.t.textContent=t}});
      const q=alt.lastChild,t='birlikte '+sa_(Math.round((13966+v*VUR*5)/60)/60);if(q._t!==t){q._t=t;q.textContent=t}const p=yay_((v-7.6)/1.3);yz(alt,{opacity:(sm(7.6,8.2,v)*g).toFixed(3),transform:'translate3d(-50%,'+px((1-p)*20)+',0)'})}}}

/* gece: yedi gün, yedi çam */
function camlar(){const k=el('div','tn-a tn-cam7'),BOY=[.66,.82,.56,.92,.74,.98,1.16],SA=['2 sa','3,5 sa','1,5 sa','4 sa','3 sa','4,5 sa','5 sa'],bu=(new Date().getDay()+6)%7,E_=BOY.map((b,i)=>{const a=el('div','cm',[h('img',{src:'img/tanitim/cam'+(i===6?3:i%3)+'.webp?v=1',alt:''})]);if(i===1||i===4)a.firstChild.style.scale='-1 1';const e=el('div','tn-c1',[a,el('small','',[GUNLER[(bu+1+i)%7]]),el('em','',[SA[i]])]);k.append(e);return{e,a,b,sa:e.lastChild,ad:e.children[1],i}}),et=el('div','tn-seri',[el('b'),el('span','',['gün seri'])]);k.append(et);let o={};
  return{k,olc(a){const en=Math.min(a.w-(a.pc?0:34),720),w=en/7,x0=a.x+(a.w-en)/2,dip_=a.pc?a.VH*.955:a.VH-a.s-(a.VH<700?14:34),by=Math.min(w*3.8,a.h*(a.pc?.5:.42));o={w};E_.forEach(e=>{yz(e.e,{left:px(x0+w*e.i),width:px(w),bottom:px(a.VH-dip_),zIndex:String(20-Math.round(e.b*10))});yz(e.a,{height:px(by*e.b)})});yz(et,a.pc?{left:px(x0+8),top:px(a.y+a.h*.36)}:{left:'22px',top:px(a.y+Math.min(20,a.h*.03))})},
    ciz(v,c){const g=1-sm(0,.8,c);sakla(k,v>1.4&&g>.003);if(v<=1.4||g<=.003)return;yz(k,{opacity:g.toFixed(3),transform:'translate3d(0,'+px(c*40)+',0)'});let n=0;
      for(const e of E_){const b=2+e.i*.75,p=yay_((v-b)/1.5);if(v>b+.3)n++;yz(e.a,{opacity:sm(b,b+.15,v).toFixed(3),transform:'scale('+(.55+.45*p).toFixed(3)+','+Math.max(0,p).toFixed(3)+') rotate('+(Math.sin(T*.9+e.i)*.5).toFixed(2)+'deg)'});yz(e.sa,{opacity:sm(b+.5,b+1,v).toFixed(3)});yz(e.ad,{opacity:sm(b-.2,b+.2,v).toFixed(3)})}
      const t=String(n);if(et.firstChild._t!==t){et.firstChild._t=t;et.firstChild.textContent=t}yz(et,{opacity:sm(2,2.8,v).toFixed(3),transform:'translate3d(0,'+px((1-oc((v-2)/1.4))*18)+',0) scale('+(1+.07*sm(6.9,7.1,v)*(1-sm(7.1,8,v))).toFixed(3)+')'})}}}
const SAHNELER=[null,hafta,odak,netler,oda,camlar];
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
const KAM=TEL?{z:[1.05,1.16,1.3,1.12,1.18,1.08,1],x:[.5,.45,.6,.52,.424,.47,.5],tepe:[.43,.43,.43,.43,.43,.43,.32]}:{z:[1.3,1.38,1.55,1.36,1.5,1.32,1.3],x:[.5,.42,.6,.55,.45,.5,.5],be:[1,1.02,1.02,1.02,1.03,1,1.07],tepe:[.24,.24,.24,.24,.24,.24,.24]};
const ALTG=TEL?[.34,0,0,0,.5,.3]:[.5,.66,.9,.82,.6,.45],KOYU=[0,.3,.9,.72,0,0,0],DERIN=[.72,.72,1.05,.98,.72,.72,TEL?1.3:1.05],PARLA=[.72,.72,.5,.62,.72,.72,TEL?.5:.72],BULUT=[1,1,.62,.85,1,1,TEL?.7:1],MUREK_DUZ=[0,1,1,1,0,0],MUREK=TEL?MUREK_DUZ:[0,0,0,0,0,0];   /* yakındaki ağaçlar sahne boyunca kameraya doğru gelir: sahne sahne ne kadar */
const YAKIN=[0,.13,.03,.14,.05,.15,0];
/* karın gölgesi; göğün koyuluğu ve ne kadar aşağı indiği; güneşin parıltısı; bulut; karın üstündeki yazı koyu mu (gündüz) */
/* gölün alt kıyısı, görselin soldan sağa her onda birinde: yazı suya değil kara denk gelsin */
const KIYI=TEL?[.6,.625,.665,.695,.727,.74,.74]:[.8,.82,.835,.885,.94,1,1],kiyi=u=>ara(KIYI,clamp(u*10,0,6));

/* ---------- müzik: haftalık özetin Vivaldi "Kış" düzenlemesi ----------
   Başlat'a dokununca girer (tarayıcılar sesi ancak dokunuşla açar) ve hep filmin saniyesinden çalar: geç inse de kesmelerle aynı ölçüdedir.
   Öğle sahnesinde "dünya sussun" deyince boğulur, gece ikinci katman yükselir, inişte söner. Düğmeyle susar; seçim özetle ortaktır.
   Veri tasarrufunda ve çok yavaş bağlantıda hiç inmez. iPhone sessizdeyse çalmaz. */
const SES=(()=>{const K='studora_ozet_ses',AC=window.AudioContext||window.webkitAudioContext,OC=window.OfflineAudioContext||window.webkitOfflineAudioContext,AD_=['snd/ozet-kis-temel.mp3?v=1','snd/ozet-kis-doruk.mp3?v=1'],TUR=540/7;let c=null,ana=null,gd=null,fl=null,tam=null,sz=false,ist=false,amb_=false,en=0,bo=0;
  const agir=()=>{const n=navigator.connection;return!!n&&(n.saveData||/2g/.test(n.effectiveType||''))},
    git_=(g,v,t)=>{const n=c.currentTime;g.cancelScheduledValues(n);g.setTargetAtTime(v,n,t)},coz=(k,b)=>new Promise((ok,no)=>{const p=k.decodeAudioData(b,ok,no);p&&p.catch&&p.catch(no)});
  /* ses kapakta iner ve dokunuş beklemeden çözülür: Başlat'a basınca hemen girer */
  const indir=()=>tam||(tam=Promise.all(AD_.map(u=>fetch(u).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(b=>coz(new OC(2,1,44100),b)))),tam.catch(()=>{}),tam);
  return{
    var:()=>!!AC&&!!OC&&!agir(),sessiz:()=>sz,
    hazirla(){try{sz=localStorage.getItem(K)==='0'}catch(e){}ist=false;en=bo=0},
    getir(){if(this.var()&&!sz)indir()},   /* görseller indikten sonra çağrılır: hat önce manzaranın */
    async cal(){if(ist||sz||!this.var())return;ist=true;try{if(window.amb&&amb.playing){amb_=true;amb.stopAll()}}catch(e){}
      try{c=new AC();ana=c.createGain();fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=19000;fl.Q.value=.6;ana.gain.value=0;ana.connect(fl);fl.connect(c.destination);const k=c;c.resume().catch(()=>{});
        const b=await indir();if(c!==k)return;for(let i=0;i<60&&c===k&&c.state!=='running';i++)await bekle(25);if(c!==k)return;
        const t=c.currentTime+.05,y=.5+(F+.05)%TUR;b.forEach((x,i)=>{const n=c.createBufferSource(),g=c.createGain();n.buffer=x;n.loop=true;n.loopStart=.5;n.loopEnd=.5+TUR;g.gain.value=i?en:1;if(i)gd=g;n.connect(g);g.connect(ana);n.start(t,y)});if(!sz)git_(ana.gain,.78,F<1?.05:.5)
      }catch(e){console.warn('Tanıtım müziği',e&&e.message);tam=null}},
    enerji(v){v=Math.pow(clamp(v,0,1),1.3);if(Math.abs(v-en)<.01)return;en=v;if(gd)git_(gd.gain,v,.35)},
    bogul(v){if(Math.abs(v-bo)<.02)return;bo=v;if(fl){git_(fl.frequency,19000*Math.pow(330/19000,v),.07);if(!sz)git_(ana.gain,.78*(1-.35*v),.09)}},
    sus(v){sz=v;try{localStorage.setItem(K,v?'0':'1')}catch(e){}if(v){if(c)git_(ana.gain,0,.1)}else if(c&&gd){c.resume().catch(()=>{});git_(ana.gain,.78,.25)}else if(F>0){ist=false;this.cal()}else this.getir()},
    dur(v){if(c)(v?c.suspend():c.resume()).catch(()=>{})},
    kapat(s=1.1){const k=c;if(k){try{git_(ana.gain,0,s/3)}catch(e){}setTimeout(()=>k.close().catch(()=>{}),s*1000+400)}c=gd=ana=fl=tam=null;ist=true;if(amb_){amb_=false;setTimeout(()=>{try{amb.play()}catch(e){}},s*1000)}}}})();

/* ---------- durum ---------- */
let R=null,E={},O=null,P=0,L=0,A=1,gec=0,anim=null,surus=null,yay=null,raf=0,son=0,film=false,T=0,sayac=0,kal=1,yavas=[],onceki='',bitti=null,kaynak=null;
/* F: filmin saniyesi (Başlat'tan beri), sahne: oynayan sahne, eski: çıkan sahne, bas_/bit_: sahnenin başı ve sonraki kesme, oto: kendi kendine oynar, durdu: elle duraklatıldı, dol: kameranın öne gidişi */
let F=0,sahne=0,eski=-1,bas_=0,bit_=1/0,oto=true,durdu=false,dol=0,zoom=0;
const vurus=i=>i===0?(A*4.8-1.9)/VUR:oto?(F-bas_)/VUR:BITMIS[i];

function kur(){
  R=h('div',{id:'tn',tabindex:'-1',role:'dialog','aria-modal':'true','aria-label':'Studora tanıtımı'});
  E.perde=el('i','tn-perde');
  E.logo=h('img',{class:'tn-logo',src:'logo.png?v=3',alt:'Studora'});
  E.sb=document.createTextNode('');E.sa=el('span');E.saat=h('div',{class:'tn-saat','aria-hidden':'true'},[E.sb,E.sa]);
  E.gec=h('button',{type:'button',class:'tn-gec',text:'Geç','aria-label':'Tanıtımı geç',onclick:e=>{e.stopPropagation();in_(true)}});
  E.ses=h('button',{type:'button',class:'tn-ses',onclick:e=>{e.stopPropagation();SES.sus(!SES.sessiz());sesYaz()}});E.ses.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500Z"/><path class="a" d="M15.500 9a4.200 4.200 0 0 1 0 6M18 6.500a7.800 7.800 0 0 1 0 11"/><path class="k" d="m16 9.500 5 5m0-5-5 5"/></svg>';
  E.b=BASLIK().map(([t,p],i)=>{const w=t.split(' ').map(a=>el('span','',[a])),e=h('section',{class:'tn-b'+(i?'':' kapak')},[h('h2',{},w.flatMap((a,j)=>j?[' ',a]:[a])),...(p?[h('p',{text:p})]:[])]);e.w=w;e.p=e.querySelector('p');return e});
  E.yazi=h('div',{class:'tn-yazi'},E.b);E.oku=h('p',{class:'tn-oku','aria-live':'polite'});
  E.s=SAHNELER.map(f=>f&&f());E.cizim=h('div',{class:'tn-cizim','aria-hidden':'true'},E.s.filter(Boolean).map(o=>o.k));
  E.yol=h('div',{class:'tn-yol','aria-hidden':'true'},Array.from({length:SON},()=>el('i','',[el('b')])));
  E.not=el('small','tn-not',[SES.var()?'40 saniye, sesli izle':'40 saniye']);
  E.il=[el('span'),el('span'),el('span')];E.il[0].innerHTML=OYNAT+'Başlat';E.il[1].innerHTML='Devam'+OK;E.il[2].innerHTML=OYNAT+'Başla';
  E.ileri=h('button',{type:'button',class:'tn-ileri','aria-label':'Tanıtımı başlat',onclick:e=>{e.stopPropagation();ileri()}},E.il);
  E.alt=h('div',{class:'tn-alt'},[E.not,E.ileri]);
  E.olcek=h('i',{style:'visibility:hidden;padding-bottom:env(safe-area-inset-bottom,0px)'});
  R.append(E.cizim,E.logo,E.saat,E.yazi,E.alt,E.yol,E.gec,...(SES.var()?[E.ses]:[]),E.perde,E.oku,E.olcek);SES.hazirla();sesYaz();
  /* ana ekranın bu sahnede oynayan parçaları */
  Object.assign(E,{an:hero.querySelector('.an-now'),go:hero.querySelector('.an-go'),ust:hero.querySelector('.an-top'),cdh:$('#cdh'),lb:hero.querySelector('.an-lb'),cd:hero.querySelector('.an-cd'),sheet:home.querySelector('.an-sheet'),nav:document.querySelector('.nav'),fade:home.querySelector('.an-fade'),golge:hero.querySelector('.ks-shade')});
  document.body.append(R)}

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
  E.yazi.style.left=n.x+'px';R.style.setProperty('--tn-sol',n.x+'px');E.s[2].metin.style.left=n.x+'px';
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
  E.ileri.style.translate='';E.ileri.style.top='0px';bitir();E.ileri.style.top=E.go.getBoundingClientRect().top+O.A0-H0-E.ileri.getBoundingClientRect().top+'px';E.not.style.top=E.ileri.style.top;
  if(film){O.alt=V().film.ev().alt;O.oran=V().film.oran();const bl=H0-n.y+3;
    O.be=KAM.z.map((z,i)=>{if(!TEL)return KAM.be[i];if(i===SON)return O.alt;const x0=clamp(KAM.x[i]-.5/z,0,1-1/z);return kiyi(x0+(n.x+(i?148:40))/VW/z)+bl/(VW*z*O.oran)});V().film.ac(VH,kal);if(O.sayi)sayiCiz()}
  /* büyük çizimlerin yeri: telefonda yazının altı, geniş ekranda yazının sağı */
  const genis=VW>VH*1.05,pay=oto?0:112,alan=i=>genis?{pc:1,x:VW*.47,w:VW*.49,y:VH*.13,h:VH*.76,VW,VH,s}:{pc:0,x:0,w:VW,y:dipler[i]+18,h:VH-s-34-pay-dipler[i]-18,VW,VH,s:s+pay};   /* pay: Devam düğmesinin yeri */
  O.genis=genis;O.dip=dipler;E.s.forEach((o,i)=>o&&o.olc(alan(i)))}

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
function kadraj(){const so=kal<1||durgun()?0:(1-L),sx=Math.sin(T*.21)*so,z=mix(ara(KAM.z,P)*(1+.008*so*Math.sin(T*.16+1)+.05*zoom),1,L),x=ara(KAM.x,P)+.006*sx,Ap=dip(),H=L===1?O.H0:Math.min(O.VH,tepeS()+30);
  return{H,z,cx:mix(x,.5,L),alt:mix(ara(O.be,P),O.alt,L)+(H-Ap)/(O.VW*z*O.oran),tepe:mix(ara(O.tepe,P),.17,L),parla:mix(ara(PARLA,P),1,L),bulut:mix(ara(BULUT,P),1,L),kuz:mix(1+.95*(sm(4.2,5,P)-sm(5.1,5.9,P)),1,L),kay:-(Ap-O.H0),fa:((x-.5)*.05+.007*sx)*(1-L),dol:dol*(1-L),
    isk:isiklar(),sayi:sayiYeri(),bt:anim||surus?Math.min(9,Math.abs(P-onceP)*95):0,koyu:mix(ara(KOYU,P),simdi.gun*.85,sm(5.3,6,P))*(1-L),koyuD:ara(DERIN,P),dik:TEL?.8-.5*sm(5,5.4,P)*(1-L):.8,kac:etiket(H),   /* dik: finalde güneş ve ay daha yüksekte dolaşır */
    yc:(P<1?.35:.7)*(1-L),yay:1-L,ayX:TEL?sm(4.2,4.9,P)*(1-sm(5.1,5.7,P))*(1-L):1-L,gunX:TEL?0:sm(5,5.4,P)*(1-L)}}
let onceP=0,Qs=null,Kd=null;
/* görseldeki bir noktanın ekrandaki yeri (akşam sahnesinde evlerin üstüne ad koymak için) */
const izd=(u,v)=>{const k=Kd,n=k.H/(O.VW*k.z*O.oran),x0=clamp(k.cx-.5/k.z,0,1-1/k.z);return[(u-x0)*k.z*O.VW,(v-k.alt+n)/n*k.H]};
/* köyün dört evi ve kulübe: [x, y, adın ne kadar yukarıda duracağı, adın neresinden bağlı, ışığın payı] */
function evler(){const E_=film&&Kd&&V().film.evler?V().film.evler():null,Y=O.genis?[[74,.3],[128,.55],[92,.35],[150,.2],[70,.6]]:[[150,.12],[70,.32],[172,.3],[84,.18],[116,.72]];
  if(!E_)return Y.map(([y,p],i)=>[O.VW*(O.genis?[.52,.6,.7,.8,.9]:[.14,.3,.5,.66,.86])[i],O.VH*.66,y,p,0]);
  return E_.map(([u,v],i)=>{const a=izd(u,v+.012);return[...a,...Y[i],izd(u,v+(i<4?.052:.15))[1]-a[1]]})}
/* köyün ışıkları akşam sırayla yanar: önce köy, sonra çam, en son dağ evi */
function isiklar(){const o=Qs.lamp*1.5;if(L>0&&kaynak||(sahne!==4&&!(P>3&&P<4)))return{lam:o,koy:o,nol:o};const v=sahne===4?vurus(4):0;return{koy:Math.min(o,1.5*sm(1.8,5.2,v)),nol:Math.min(o,1.5*sm(2.6,6,v)),lam:Math.min(o,1.5*sm(6.4,7.4,v))}}
const koy_=(e,o,t)=>{if(!e)return;const g=o>.004;if(e._g!==g){e._g=g;e.style.visibility=g?'':'hidden'}if(!g)return;e.style.opacity=o>.996?1:o.toFixed(3);if(t)e.style.translate=t};
const kay=(x,y)=>x.toFixed(2)+'px '+(y||0).toFixed(2)+'px 0';
/* sahnenin yazısı: sözcükler sırayla belirir (v: sahnenin vuruşu), c: 0→1 çıkış */
function metin(e,v,c,a){const g=a*(1-c);sakla(e,g>.003);if(g<=.003)return;const y=px(-c*(O.pc?60:34));yz(e,{opacity:g.toFixed(3),transform:'translate3d(0,'+y+',0)'});
  const say=e.w.length,bol=say>5?.42:.5;e.w.forEach((w,j)=>{const p=clamp((v-1-j*bol)/1.5,0,1),q=oc(p);yz(w,{opacity:sm(0,.55,p).toFixed(3),transform:p<1?'translate3d(0,'+(1-q).toFixed(3)*.42+'em,0)':'none',filter:p>0&&p<1?'blur('+((1-q)*9).toFixed(1)+'px)':'none'})});
  if(e.p){const p=clamp((v-1.6-say*bol)/1.8,0,1);yz(e.p,{opacity:p.toFixed(3),transform:p<1?'translate3d(0,'+px((1-oc(p))*14)+',0)':'none'})}}
function ciz(dt,tam){
  const ya=sm(.4,.62,A),gorun=ya*(1-gec),yy=egik()*O.VH*.11,ink=home.querySelector('.ks-gunduz')?1:0,sabit=!film&&hero.classList.contains('vadi'),altS=parseFloat(hero.style.getPropertyValue('--ks-alt'))||0,mm=sabit?Array(SON+1).fill(ink):[...(film?MUREK:MUREK_DUZ),ink],aa=[...ALTG,altS];
  const v=vurus(sahne),oz=E.s[2],sus_=oto&&sahne===2&&!L;
  /* kamera sahne boyunca hiç durmadan ağır ağır öne gider */
  {const h=oto&&!L?YAKIN[sahne]:0,k=1-Math.exp(-dt*(L?3:.42));dol+=(h-dol)*k;zoom+=((oto&&sahne>0&&sahne<SON&&!L?1:0)-zoom)*k}
  Qs=kaynak?karis(kaynak,isikSimdi(),sm(0,.92,L)):isik(P);
  if(film)V().film.kare(Qs,Kd=kadraj(),dt*(sus_?1-oz.don(v):1),tam?2:1);else duz();onceP=P;SES.enerji(L?1-L*.3:P/6*.55+.45*sm(5.2,6,P));SES.bogul(sus_?oz.bogu(v):0);
  /* yazılar ve çizimler: sürüklerken sahne parmakla söner, bırakınca yenisi baştan başlar */
  const cs=Math.max(surus&&surus.on||yay?sm(.05,.34,Math.abs(P-sahne)):0,sm(0,.32,L)),
    ce=eski<0?1:oto?sm(0,.95,(F-bas_)/VUR):sm(.1,.5,Math.abs(P-eski));
  E.b.forEach((e,i)=>{if(i===sahne)metin(e,oto||!i?v:99,Math.max(cs,oto?0:1-sm(.5,.95,1-Math.abs(P-i))),(i?1:ya)*(1-gec)*(i===2&&oto?1-sm(7.4,8.1,v):1));else if(i===eski&&ce<1)metin(e,99,ce,i===2&&oto?0:1-gec);else sakla(e,false)});
  E.s.forEach((o,i)=>{if(!o)return;if(i===sahne)o.ciz(v,Math.max(cs,gec,oto?0:1-sm(.5,.95,1-Math.abs(P-i))),dt);else if(i===eski&&ce<1)o.ciz(oto?(FILM[i][1]*4):BITMIS[i],Math.max(ce,gec),dt);else o.ciz(0,1,dt)});
  const g=ara(mm,Math.floor(P)+sm(.36,.64,P-Math.floor(P)));R.style.setProperty('--g',mix(g,ink,L).toFixed(3));
  /* düğme: kapakta Başlat, sonda Başla; film oynarken görünmez */
  const dg=oto?1-sm(.02,.3,P)+sm(5.5,5.9,P):1;koy_(E.ileri,(kaynak?1-sm(0,.4,L):gorun)*(L?1:clamp(dg,0,1)),kay(0,yy-(O.A0-O.H0)*L));
  koy_(E.not,gorun*(1-sm(.02,.2,P))*(oto?1:0),kay(0,yy));
  const bas0=sm(5.3,5.8,P);koy_(E.il[0],1-sm(.12,.5,P));koy_(E.il[1],oto?0:sm(.5,.88,P)*(1-sm(5.12,5.5,P)));koy_(E.il[2],oto?bas0:sm(5.5,5.88,P));
  /* ilerleme: her sahnenin kendi çizgisi */
  koy_(E.yol,sm(.1,.6,P)*gorun*(1-sm(0,.25,L))*(1-sm(5.75,6,P)));[...E.yol.children].forEach((e,i)=>{const q=i+1<sahne?1:i+1>sahne?0:i+1===SON?sm(5,6,P):oto?clamp((F-bas_)/Math.max(.1,bit_-bas_),0,1):1;yz(e.firstChild,{transform:'scaleX('+q.toFixed(3)+')'})});
  /* üst satır */
  const sa=(kaynak?mix(saat(P),simdi.s,L):saat(P))%24,dk=Math.floor(sa*60+.001+(oto&&(sahne===2||eski===2)&&!L?E.s[2].gecen()*(sahne===2?1:1-sm(2,3,P)):0)),t=String(Math.floor(dk/60)).padStart(2,'0')+'.'+String(dk%60).padStart(2,'0');
  if(t!==onceki){onceki=t;E.sb.data=t;const a=P>5.97&&!kaynak?'Şimdi':AD.find(x=>sa<x[0])[1];if(E.sa.textContent!==a)E.sa.textContent=a}
  koy_(E.saat,ya*(1-sm(.15,.5,L)));koy_(E.logo,ya);koy_(E.gec,sm(.1,.3,A)*(1-gec)*(1-sm(5.1,5.4,P))*(1-sm(0,.25,L)));koy_(E.ses,sm(.1,.3,A)*(1-gec)*(1-sm(0,.25,L)),kay(50*sm(5.5,5.95,P)));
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

/* ---------- döngü: film oynarken ve hareket varken her kare, kapakta ve finalde 30 kare; yavaş cihazda dururken kar 30, su ve yıldız 15 kare ---------- */
function kare(n){if(!R)return;raf=requestAnimationFrame(kare);const ham=(n-son)/1000;
  const surer=oto&&sahne>0&&sahne<SON&&!durdu,oynuyor=anim||yay||surus&&surus.on||surer||sahne===SON&&oto&&F-bas_<9;if(!oynuyor&&ham<.03)return;
  const dt=Math.min(.05,ham);son=n;T+=dt;
  try{
    if(oto&&sahne>0&&!durdu){F+=Math.min(ham,.25);if(surer&&!surus&&!anim&&!L&&F>=bit_)git(sahne+1)}
    if(anim){const a=anim;a.x=Math.min(1,a.x+(durgun()?1:ham/a.s*a.hiz));a.ciz(a.x);const bit=a.x>=1;if(bit)anim=null;ciz(dt,true);hizla(ham);if(bit&&a.son)a.son()}
    else if(yay){const y=yay,k=46,c=2*Math.sqrt(k);for(let i=0;i<4;i++){y.v+=(k*(y.h-P)-c*y.v)*dt/4;P+=y.v*dt/4}if(Math.abs(y.h-P)<.0015&&Math.abs(y.v)<.01){P=y.h;yay=null;vardi()}ciz(dt,true)}
    else if(oynuyor){ciz(dt,true);if(surer)hizla(ham)}
    else if(film&&!durgun()){if(kal<1)V().film.kare(Qs,null,dt,(sayac=!sayac)?1:0);else V().film.kare(Qs,Kd=kadraj(),dt,2)}
  }catch(e){console.warn('Tanıtım',e);kapat()}}
/* geçişte kare süresi uzuyorsa çizim niteliği kademeli düşer (iPhone düşük güç modunda ekranı zaten 30 karede tutar, o yavaşlık sayılmaz) */
const ESIK_=/iPhone|iPad/.test(navigator.userAgent)?.042:.026;
function hizla(s){if(!film||kal<.5)return;yavas.push(s);if(yavas.length<14)return;const o=yavas.sort((a,b)=>a-b)[7];yavas=[];if(o>ESIK_){kal=kal>.8?.72:.49;V().film.ac(O.VH,kal);if(O.sayi){E.cdh.style.removeProperty('translate');E.cdh.style.removeProperty('scale');sayiCiz()}ciz(0,true)}}

/* ---------- akış ---------- */
/* sahneyi başlatır: yazısı ve çizimi baştan oynar, sonraki kesme ölçü başına yuvarlanır */
function gir(i){if(i!==sahne){eski=sahne;sahne=i}bas_=F;const u=oto&&i>0&&i<SON?FILM[i][1]*OLCU:0;bit_=1/0;if(u){bit_=Math.round((F+u)/OLCU)*OLCU;if(bit_-F<u-OLCU*.55)bit_+=OLCU}}
function git(i){i=clamp(i,0,SON);if(i===sahne&&Math.abs(P-i)<.001)return;if(i===SON)tazele();const a=P,f=Math.abs(i-a);yay=null;dur_(false);
  const s=i===0?1.4:Math.max(.9,FILM[i][0]*OLCU*Math.min(1,f))*(i<sahne?.72:1);gir(i);anim={x:0,s,hiz:1,h:i,ciz:x=>{P=mix(a,i,ez(x))},son:vardi}}
function vardi(){const i=Math.round(P);P=i;E.b.forEach((e,j)=>e.setAttribute('aria-hidden',String(j!==i)));E.oku.textContent=E.b[i].textContent.replace(/([.?!])(?=\S)/,'$1 ');E.ileri.setAttribute('aria-label',i===0?'Tanıtımı başlat':i===SON?'Ana ekrana geç':'Devam');
  if(i===5&&film&&!durgun()&&!vardi.y){vardi.y=1;setTimeout(()=>{if(R&&Math.round(P)===5)V().film.yildiz(O.VW*(O.pc?.6:.42),O.VH*(O.pc?.12:.33))},900)}}
function ileri(){if(!R||L)return;if(sahne===0){F=0;SES.cal()}const i=sahne;if(anim&&anim.x<.3&&i>1)return;i>=SON?(P>5.9?in_():anim&&(anim.hiz=2.6)):git(i+1)}
const geri=()=>{if(!R||L||A<1||sahne<1)return;git(F-bas_>2.2&&sahne<SON&&oto?sahne:sahne-1)};
/* basılı tutunca ya da boşlukla durur: film, müzik ve kesmeler birlikte bekler */
function dur_(v){if(durdu===v||v&&(!oto||sahne<1||sahne>=SON))return;durdu=v;R.classList.toggle('durdu',v);SES.dur(v);son=performance.now()}
/* iniş: gecildi ise bulunulan saatten doğrudan şu ana akar */
function in_(gecildi){if(!R||L||anim&&anim.inis)return;yay=surus=null;dur_(false);SES.kapat(gecildi?1.4:3);if(gecildi&&P!==SON){tazele();kaynak=isik(P)}else gecildi=false;
  if(A<1){A=1}anim={x:0,s:gecildi?1.7:2.1,hiz:1,inis:1,ciz:x=>{L=ez(x);if(gecildi)gec=sm(0,.3,x)},son:()=>kapat(!gecildi)}}

/* parmak: dokununca sonraki sahne, basılı tutunca durur, sürükleyince gün parmağın altında akar ve bırakınca en yakın sahne başlar */
let tut_=0;
function basla_(e){if(!R||L||A<1||e.button>0||surus||e.target.closest('button'))return;surus={id:e.pointerId,x:e.clientX,p:P,on:false,lx:e.clientX,lt:e.timeStamp,v:0,t:e.timeStamp};clearTimeout(tut_);tut_=setTimeout(()=>{if(surus&&!surus.on&&!anim){surus.tut=true;dur_(true)}},260)}
function surukle(e){const s=surus;if(!s||e.pointerId!==s.id)return;const dx=e.clientX-s.x;if(!s.on){if(Math.abs(dx)<10||s.tut||anim)return;clearTimeout(tut_);s.on=true;s.x=e.clientX;s.p=P;yay=null;if(P>5||s.p>=5)tazele();try{R.setPointerCapture(s.id)}catch(x){}return}
  const w=Math.min(O.VW*.72,520),d=e.timeStamp-s.lt;if(d>0){s.v=s.v*.5-(e.clientX-s.lx)/d*1000/w*.5;s.lx=e.clientX;s.lt=e.timeStamp}
  const b=Math.round(s.p);let p=s.p-(e.clientX-s.x)/w;p=clamp(p,b-1,b+1);if(b===0||p<1&&b===1)p=Math.max(p,Math.min(b,1)-.06);if(p>SON)p=SON;P=p}
function birak(e){const s=surus;if(!s||e.pointerId!==s.id)return;surus=null;clearTimeout(tut_);if(s.tut){dur_(false);return}
  if(!s.on){if(e.type!=='pointerup'||e.timeStamp-s.t>400)return;if(sahne>0&&sahne<SON&&e.clientX<O.VW*.28)geri();else if(sahne<SON)ileri();return}
  const v=e.timeStamp-s.lt>90?0:s.v,b=Math.round(s.p),h_=clamp(Math.round(P+clamp(v*.22,-.6,.6)),Math.max(b?1:0,b-1),Math.min(SON,b+1));if(h_!==sahne){if(sahne===0){F=0;SES.cal()}const a=P;gir(h_);if(Math.abs(a-b)>.3)eski=-1;anim={x:0,s:Math.max(.55,Math.abs(h_-a)*1.5),hiz:1,h:h_,ciz:x=>{P=mix(a,h_,1-Math.pow(1-x,3))},son:vardi}}else yay={h:h_,v:clamp(v,-4,4)}}
let teker=0;const tus=e=>{if(!R)return;const k=e.key;if(k==='Escape'){e.preventDefault();e.stopPropagation();in_(true)}else if(k==='ArrowRight'||k==='PageDown'){e.preventDefault();ileri()}else if(k==='ArrowLeft'||k==='PageUp'){e.preventDefault();geri()}
    else if(k===' '&&oto&&sahne>0&&sahne<SON&&!e.target.closest('#tn button')){e.preventDefault();dur_(!durdu)}
    else if((k==='Enter'||k===' ')&&!e.target.closest('#tn button')){e.preventDefault();ileri()}else if(k==='Tab'){const b=[E.ileri,E.ses,E.gec].filter(x=>x.style.visibility!=='hidden'),i=b.indexOf(document.activeElement);e.preventDefault();b[(i+(e.shiftKey?-1:1)+b.length)%b.length].focus()}},
  tekerlek=e=>{const n=performance.now();if(n<teker||Math.abs(e.deltaY)+Math.abs(e.deltaX)<18)return;teker=n+1100;(e.deltaY||e.deltaX)>0?sahne<SON&&ileri():geri()};
const gizli=()=>{if(document.hidden)SES.dur(true);else if(!durdu)SES.dur(false)};
let bz=0;const boyut=()=>{clearTimeout(bz);bz=setTimeout(()=>{if(!R||!O)return;if(film&&!V().film.olur())return kapat();olc();ciz(0,true)},120)};

/* ---------- açılış ---------- */
let acik=false;
async function ac(){if(acik||!S||!home||!hero)return;acik=true;
  F=0;sahne=0;eski=-1;bas_=0;bit_=1/0;dol=zoom=0;durdu=false;oto=!durgun();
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
    clearTimeout(lg);E.perde.style.background='';SES.getir();E.s[2].resim(innerWidth>innerHeight);
    if(document.fonts&&document.fonts.ready)await Promise.race([document.fonts.ready,bekle(800)]);
    document.documentElement.classList.add(film?'tn-film':'tn-duz');R.classList.add(oto?'oto':'elle');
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
