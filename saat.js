/* Studora: en verimli saatler (Isı Haritası sayfasında)
   Eski hesap, kronometre oturumunu bitiş anından geriye doğru kesintisiz sayıyordu; aradaki molalar yüzünden saatler kayıyordu.
   Artık kronometre çalışırken geçen her dakika gerçekten geçtiği saate yazılır: S.hb = {"YYYY-AA-GG": {saat: dakika}} (son 60 gün).
   Mola (duraklatma) süresi sayılmaz. Sekme kapanıp açılırsa aradaki süre, sayaç çalışmaya devam ettiyse doğru saatlere dağıtılır.
   Ayrı bir Firestore yazısı yapılmaz; veri uygulamanın olağan kaydıyla birlikte gider.
   Yeni kayıttan önceki günler için eski yaklaşık hesap (bitiş anından geriye) kullanılır.
   Bütün saatler Türkiye saatiyle (UTC+3) hesaplanır ve kartta belirtilir. */
(()=>{
const LK=()=>'studora_hbAt_'+(typeof me==='function'?me():'');
/* Saatler her zaman Türkiye saatiyle (UTC+3, yaz saati yok) tutulur: cihazın saat dilimi yanlış ya da yurt dışında olsa da 21:00 hep 21:00'dir */
const TRO=3*3600e3,tr=t=>new Date(t+TRO);
const dkey=t=>{const d=tr(t);return d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0')+'-'+String(d.getUTCDate()).padStart(2,'0')};
const trH=t=>tr(t).getUTCHours();
function add(from,to){if(!(to>from))return;S.hb=S.hb||{};let t=from;
  while(t<to){const e=Math.min(to,(Math.floor(t/3600e3)+1)*3600e3),k=dkey(t),hh=trH(t);
    const o=S.hb[k]=S.hb[k]||{};o[hh]=Math.round(((o[hh]||0)+(e-t)/60000)*100)/100;t=e}
  /* 60 günden eskiyi at */
  const keys=Object.keys(S.hb).sort();while(keys.length>60)delete S.hb[keys.shift()]}
/* bu sürümden önce kayıtlar cihazın yerel saatiyle yazılıyordu: bir kez Türkiye saatine kaydırılır */
function migrate(){if(!S||S.hbv===2)return;const off=3+new Date().getTimezoneOffset()/60;
  if(S.hb&&off&&Number.isInteger(off)){const nb={};
    for(const k in S.hb)for(const hh in S.hb[k]){let H=+hh+off,dk=k;if(H>=24){H-=24;dk=addD(k,1)}else if(H<0){H+=24;dk=addD(k,-1)}const o=nb[dk]=nb[dk]||{};o[H]=Math.round(((o[H]||0)+S.hb[k][hh])*100)/100}
    S.hb=nb}
  S.hbv=2}
let last=0;
function tick(){if(typeof S==='undefined'||!S)return;migrate();const now=Math.min(Date.now(),S.airLive?.end||Infinity);
  if(S.run&&!S.pa){let from=last||+(localStorage.getItem(LK())||0)||S.run;from=Math.max(from,S.run);if(now-from>12*3600e3)from=now;add(from,now)}
  last=now;try{localStorage.setItem(LK(),String(now))}catch(e){}}
addEventListener('studora-air-stop',tick);setInterval(tick,20000);document.addEventListener('visibilitychange',tick);addEventListener('pagehide',tick);
/* duraklatınca ya da bitirince son dakikalar da yazılsın */
['#tpz','#tgo'].forEach(id=>{const b=document.querySelector(id);if(b)b.addEventListener('click',()=>{const was=S&&S.run&&!S.pa;if(was)tick();setTimeout(()=>{last=Date.now();try{localStorage.setItem(LK(),String(last))}catch(e){}},0)},true)});

/* ---------- hesap ---------- */
function hours(days){migrate();const from=addD(dkey(Date.now()),-(days-1)),hr=new Array(24).fill(0),hb=S.hb||{};let tot=0;
  Object.keys(hb).forEach(k=>{if(k<from)return;for(const hh in hb[k]){hr[+hh]+=hb[k][hh];tot+=hb[k][hh]}});
  /* hb'nin olmadığı günler: eski yaklaşık hesap */
  (S.log||[]).forEach(e=>{if(!e||e.k!=='t'||!e.t||!(e.m>0)||e.d<from||hb[e.d])return;let end=e.t,left=e.m;
    for(let g=0;left>0.01&&g<40;g++){const hs=Math.floor((end-1)/3600e3)*3600e3,take=Math.min(left,Math.max(.01,(end-hs)/60000));hr[trH(end-1)]+=take;left-=take;end-=take*60000;tot+=take}});
  return {hr,tot}}

/* ---------- kart ---------- */
const pad=n=>String(n).padStart(2,'0');
function card(){const pg=$('#p-isi .in');if(!pg||!S)return;let box=$('#hr-box');
  if(!box){box=h('div',{id:'hr-box'});pg.append(h('div',{class:'gl',text:'En verimli saatlerin'}),box)}
  const R=box.dataset.r||'30';const {hr,tot}=hours(+R);
  const seg=h('div',{class:'hr-seg'},[['7','7 gün'],['30','30 gün'],['60','60 gün']].map(([v,l])=>h('button',{type:'button',class:R===v?'on':'',text:l,onclick:()=>{box.dataset.r=v;card()}})));
  if(tot<30){box.replaceChildren(h('div',{class:'card hr-card'},[seg,h('div',{class:'empty',text:'Kronometreyle çalıştıkça hangi saatlerde daha verimli olduğunu burada göreceksin.'})]));return}
  let best=0,bi=0;for(let i=0;i<24;i++){const v=hr[i]+hr[(i+1)%24]+hr[(i+2)%24];if(v>best){best=v;bi=i}}
  /* pencerenin boş uçlarını kırp: yalnızca 21:00-22:00 arası çalıştıysan 19-22 değil 21-22 yazsın */
  let bs=bi,bl=3;while(bl>1&&hr[bs%24]<.5){bs++;bl--}while(bl>1&&hr[(bs+bl-1)%24]<.5)bl--;bs%=24;const be=(bs+bl)%24;
  const P=[['🌅','Sabah','05–12',5,12],['☀️','Öğle','12–17',12,17],['🌆','Akşam','17–22',17,22],['🌙','Gece','22–05',22,29]].map(([e,n,r,a,b])=>{let m=0;for(let x=a;x<b;x++)m+=hr[x%24];return {e,n,r,m}});
  /* vurgu: en verimli 3 saatin ortası hangi dilimdeyse o */
  const midH=(bs+Math.floor(bl/2))%24,inP=(x,hh)=>{const a={Sabah:5,Öğle:12,Akşam:17,Gece:22}[x.n],b={Sabah:12,Öğle:17,Akşam:22,Gece:29}[x.n];return (hh>=a&&hh<b)||(hh+24>=a&&hh+24<b)};const top=P.find(x=>inP(x,midH))||P[0];
  /* 24 saatlik kadran */
  const mx=Math.max(...hr),C=120,r0=46,r1=104;let paths='';
  for(let i=0;i<24;i++){const v=hr[i]/Math.max(1,mx),a0=(i/24)*2*Math.PI-Math.PI/2+.02,a1=((i+1)/24)*2*Math.PI-Math.PI/2-.02,rr=r0+(r1-r0)*Math.max(.04,v),inb=(i-bs+24)%24<bl;
    const p=(a,r)=>(C+r*Math.cos(a)).toFixed(1)+' '+(C+r*Math.sin(a)).toFixed(1);
    paths+=`<path d="M${p(a0,r0)} L${p(a0,rr)} A${rr} ${rr} 0 0 1 ${p(a1,rr)} L${p(a1,r0)} A${r0} ${r0} 0 0 0 ${p(a0,r0)}Z" class="hr-s${inb?' on':''}" style="--o:${(.25+.75*v).toFixed(2)}"><title>${pad(i)}:00 · ${fmtT(Math.round(hr[i]))}</title></path>`}
  const ticks=[0,6,12,18].map(hh=>{const a=hh/24*2*Math.PI-Math.PI/2;return `<text x="${(C+(r1+12)*Math.cos(a)).toFixed(1)}" y="${(C+(r1+12)*Math.sin(a)).toFixed(1)}" class="hr-t">${pad(hh)}</text>`}).join('');
  const dial=h('div',{class:'hr-dial'});dial.innerHTML=`<svg viewBox="-4 -4 248 248">${paths}${ticks}<circle cx="${C}" cy="${C}" r="${r0-6}" class="hr-c"/></svg>`;
  dial.append(h('div',{class:'hr-mid'},[h('small',{text:'En verimli'}),h('b',{text:pad(bs)+':00'}),h('span',{text:'– '+pad(be)+':00'})]));
  box.replaceChildren(h('div',{class:'card hr-card'},[seg,dial,
    h('div',{class:'hr-sum',text:'Çalışmanın %'+Math.round(best/tot*100)+'’i '+pad(bs)+':00 – '+pad(be)+':00 arasında · toplam '+fmtT(Math.round(tot))}),
    h('div',{class:'hr-p'},P.map(x=>h('div',{class:x===top?'on':''},[h('em',{art:x.e}),h('b',{text:'%'+Math.round(x.m/tot*100)}),h('small',{text:x.n+' · '+x.r})]))),
    h('div',{class:'hr-tz',text:'Türkiye saati (UTC+3)'}),h('div',{class:'mut sm hr-tip',text:'En zor konularını '+pad(bs)+':00 – '+pad(be)+':00 arasına koy.'+(top.n==='Gece'?' Gece verimlisin; yine de uykunu düzenli tut, sınav sabah.':'')})]))}
addEventListener('hashchange',()=>{if(location.hash==='#isi')setTimeout(card,120)});
{const rd=render;render=function(){rd.apply(this,arguments);try{if(location.hash==='#isi')card()}catch(e){}}}
window.hrCard=card;
})();
