/* Studora: Sorular sayfasının hesapları. Sayfaya dokunmaz; kayıtları alır, sonucu döndürür.
   Testleri: node --test tests/soru-analiz.test.cjs
   Kayıt: {i, d:'YYYY-AA-GG', s:ders, c:doğru, w:yanlış, b:boş, t:zaman, tp?:'ders.sıra', m?:dakika} */
window.soruAnaliz=(()=>{
const say=e=>(+e.c||0)+(+e.w||0)+(+e.b||0);
const net=a=>a.c-a.w/4;
const oran=a=>a.n?a.c/a.n:0;
const bos=()=>({c:0,w:0,b:0,n:0,k:0,m:0,mn:0});   /* n: soru, k: kayıt, m/mn: süresi girilmiş testlerin dakikası ve soru sayısı */
function kat(a,e){const n=say(e);a.c+=+e.c||0;a.w+=+e.w||0;a.b+=+e.b||0;a.n+=n;a.k++;if(+e.m>0){a.m+=+e.m;a.mn+=n}return a}
const topla=l=>l.reduce(kat,bos());
/* gün hesabı saat dilimine takılmasın diye UTC gün numarasıyla */
const gunNo=d=>Math.round(Date.UTC(+d.slice(0,4),+d.slice(5,7)-1,+d.slice(8,10))/864e5);
const gunAd=n=>new Date(n*864e5).toISOString().slice(0,10);
const mapAl=(m,k,yap)=>{let v=m.get(k);if(!v)m.set(k,v=yap());return v};

/* ---------- dönem özeti ----------
   gun: 7, 30, 91 ya da 0 (tümü). Çubuklar 45 güne kadar gün gün, altı aya kadar hafta hafta, sonrası ay ay.
   Haftalar bugünden geriye yedişer gündür; böylece yarım kalmış bir hafta düşüş gibi görünmez. */
function donem(qs,gun,bugun){
  const b=gunNo(bugun),l=[];let ilk=b;
  for(const e of qs){if(!e||!e.d||!say(e))continue;const g=gunNo(e.d);if(g>b)continue;l.push([g,e]);if(g<ilk)ilk=g}
  const bas=gun?b-gun+1:ilk,uz=b-bas+1,kova=[];
  if(uz<=190){const adim=uz<=45?1:7;for(let i=Math.ceil(uz/adim)-1;i>=0;i--)kova.push({g0:b-(i+1)*adim+1,g1:b-i*adim,adim,...bos()})}
  else{let y=+gunAd(bas).slice(0,4),a=+gunAd(bas).slice(5,7)-1;for(;;){const g0=Math.round(Date.UTC(y,a,1)/864e5),g1=Math.round(Date.UTC(y,a+1,1)/864e5)-1;kova.push({g0,g1:Math.min(g1,b),adim:30,...bos()});if(g1>=b)break;a++}}
  const r={bas,son:b,uz,ilk,simdi:bos(),once:bos(),tamOnce:!!gun&&ilk<=bas-gun+Math.floor(gun/5),kova,ders:new Map(),dersOnce:new Map(),gunler:new Map(),adim:kova[0].adim};
  let k0=0;l.sort((x,y)=>x[0]-y[0]);
  for(const [g,e] of l){
    if(g>=bas){kat(r.simdi,e);kat(mapAl(r.ders,e.s||'',bos),e);r.gunler.set(g,(r.gunler.get(g)||0)+say(e));
      while(k0<kova.length-1&&kova[k0].g1<g)k0++;kat(kova[k0],e)}
    else if(gun&&g>=bas-gun){kat(r.once,e);kat(mapAl(r.dersOnce,e.s||'',bos),e)}}
  return r}

/* ---------- konu ve ders geçmişi ----------
   Bir konunun "şu anki" doğruluğu, o konudan son çözülen 60 sorudur: eski testler bugünkü durumu gölgelemez,
   tek bir kısa test de her şeyi değiştirmez. takma: kaydın hangi konuya sayılacağı ('' ise konusuz). */
const SON=60;
function gecmis(qs,bugun,takma){
  const b=gunNo(bugun),l=qs.filter(e=>e&&e.d&&say(e)&&gunNo(e.d)<=b).sort((x,y)=>x.d<y.d?1:x.d>y.d?-1:(y.t||0)-(x.t||0)),konu=new Map(),ders=new Map();
  for(const e of l){const k=takma(e),g=gunNo(e.d);
    const d=mapAl(ders,e.s||'',()=>({s:e.s||'',l:[],n:0,son:g}));d.l.push(e);d.n+=say(e);
    if(k){const x=mapAl(konu,k,()=>({k,l:[],n:0,son:g}));x.l.push(e);x.n+=say(e)}}
  for(const x of konu.values())x.sv=pencere(x.l,SON);
  return{hepsi:l,konu,ders,b}}
/* en yeniden geriye doğru en az N soru dolana kadar toplar; son: durduğu yer */
function pencere(l,N,i=0){const a=bos();while(i<l.length&&a.n<N)kat(a,l[i++]);a.son=i;return a}

/* ---------- öncelik ----------
   kazanç = konudan sınavda çıkan ortalama soru × (hedef doğruluktaki net oranı − şu anki net oranı).
   Az soru çözülmüş konularda şans payı büyük olduğu için oran, dersin genel oranına doğru biraz çekilir. */
const HEDEF=.85;
function netOrani(P,L,G){
  const gc=G.n?G.c/G.n:.6,gw=G.n?G.w/G.n:.25,pc=(L.c+20*gc)/(L.n+20),pw=(L.w+20*gw)/(L.n+20);
  const c=(P.c+10*pc)/(P.n+10),w=(P.w+10*pw)/(P.n+10),b=Math.max(0,1-c-w);
  return{c,w,b,net:c-w/4,yp:w+b>0?w/(w+b):.5}}
function oncelik(H,agirlik){
  const G=pencere(H.hepsi,300),out=[];
  for(const x of H.konu.values()){
    if(H.b-x.son>120||x.sv.n<10)continue;
    const ag=agirlik(x.k);if(!ag||!(ag.pay>0))continue;
    const s=x.l[0].s||'',L=pencere(H.ders.get(s).l,150),o=netOrani(x.sv,L,G),kazanc=ag.pay*Math.max(0,HEDEF-(1-HEDEF)*o.yp/4-o.net);
    out.push({k:x.k,s,sv:x.sv,ev:pencere(x.l,SON,x.sv.son),n:x.n,son:H.b-x.son,ag,kazanc,kayip:x.sv.n-net(x.sv)})}
  return out.sort((a,b)=>b.kazanc-a.kazanc||b.kayip-a.kayip)}

/* ---------- öne çıkanlar ----------
   Yalnızca şansla açıklanması zor değişimler söylenir (iki oran karşılaştırması, |z| ≥ 1,65). */
function zFark(a,b){const p=(a.c+b.c)/(a.n+b.n),s=Math.sqrt(p*(1-p)*(1/a.n+1/b.n));return s?(a.c/a.n-b.c/b.n)/s:0}
/* Seçilen dönemin ders özeti. Farkı iki dönemde de yeterli soru varsa yorumla.
   Düşük hacimde bir derse "zayıf" demek yerine görünen sayıları ver. */
function donemNotu(r){
  const degisen=[],dersler=[];
  for(const [s,a] of r.ders){
    const b=r.dersOnce.get(s);
    dersler.push({s,a});
    if(a.n<20||!b||b.n<20)continue;
    const z=zFark(a,b),puan=Math.round(oran(a)*100)-Math.round(oran(b)*100);
    if(Math.abs(puan)>=5&&Math.abs(z)>=1.65)degisen.push({tur:'fark',s,a,b,puan,z});
  }
  if(degisen.length)return degisen.sort((x,y)=>Math.abs(y.z)-Math.abs(x.z))[0];
  const guclu=dersler.filter(x=>x.a.n>=30&&oran(x.a)>=.85).sort((x,y)=>altSinir(y.a)-altSinir(x.a));
  if(guclu.length)return {tur:'guclu',...guclu[0]};
  const tekrar=dersler.filter(x=>x.a.n>=10&&oran(x.a)<.8&&x.a.b+x.a.w>=3)
    .sort((x,y)=>(y.a.b+y.a.w)-(x.a.b+x.a.w));
  if(tekrar.length)return {tur:'tekrar',...tekrar[0]};
  return null;
}
/* gerçek oranın büyük olasılıkla altına düşmeyeceği sınır */
function altSinir(a){const z=1.28,p=a.c/a.n,n=a.n;return(p+z*z/(2*n)-z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n)))/(1+z*z/n)}
function degisim(l,N,enAz){const a=pencere(l,N),b=pencere(l,N,a.son);if(a.n<enAz||b.n<enAz)return null;return{a,b,z:zFark(a,b),f:oran(a)-oran(b)}}
function bulgular(H,o){   /* o: {agirlik, durum, konuVar, dersler:[{id,n}], hedef} */
  const out=[],ekle=(tur,puan,x)=>out.push({tur,puan,...x}),konulu=new Set();
  for(const x of H.konu.values()){
    const ag=o.agirlik(x.k),pay=ag?ag.pay:0,s=x.l[0].s||'',bekle=H.b-x.son;
    const d=degisim(x.l,40,20);
    if(d&&bekle<=30&&Math.abs(d.f)>=.08&&Math.abs(d.z)>=1.65){konulu.add(s+(d.f>0?'+':'-'));ekle(d.f>0?'yukseldi':'dustu',Math.abs(d.z)*(1+Math.min(2,pay)),{k:x.k,s,...d})}
    if(bekle>=21&&x.n>=10&&pay>=.8)ekle('bekliyor',1.2*Math.min(3,pay)*Math.min(2,bekle/21),{k:x.k,s,gun:bekle,ag});
    if(o.durum(x.k)===2&&x.sv.n>=20&&oran(x.sv)<.6)ekle('bittiZayif',2.6+Math.min(2,pay),{k:x.k,s,sv:x.sv});
    if(x.sv.n>=40&&oran(x.sv)>=.85&&altSinir(x.sv)>=.77&&pay>=.8&&bekle<=30)ekle('oturdu',1.4+Math.min(1,pay/4),{k:x.k,s,sv:x.sv})}
  for(const x of H.ders.values()){const d=degisim(x.l,100,60);
    if(d&&H.b-x.son<=30&&Math.abs(d.f)>=.05&&Math.abs(d.z)>=1.65&&!konulu.has(x.s+(d.f>0?'+':'-')))ekle(d.f>0?'yukseldi':'dustu',Math.abs(d.z)*1.5,{s:x.s,...d});
    const L=pencere(x.l,150),y=L.w+L.b;if(H.b-x.son<=30&&y>=25&&L.b/y>=.55)ekle('bosCok',2.2+L.b/y,{s:x.s,sv:L})}
  const ay=topla(H.hepsi.filter(e=>H.b-gunNo(e.d)<30));
  if(ay.w>=40)ekle('yanlisBedeli',1.5+Math.min(1.5,ay.w/ay.n*4),{net:ay.w/4,w:ay.w});
  let kn=0,yok=0;for(const e of H.hepsi){if(H.b-gunNo(e.d)>=30)break;if(o.konuVar(e.s)){kn+=say(e);if(!e.tp)yok+=say(e)}}
  if(kn>=100&&yok/kn>=.4)ekle('konusuz',2.9,{pay:yok/kn});
  if(ay.n>=200){const cozulen=new Set(H.hepsi.filter(e=>H.b-gunNo(e.d)<30).map(e=>e.s||'')),bosDers=o.dersler.filter(x=>!cozulen.has(x.id)&&H.ders.has(x.id));
    if(bosDers.length)ekle('dersYok',2.4,{ders:bosDers.map(x=>x.id)})}
  /* aynı türden yalnızca en güçlüsü (yükselen ve düşen ayrı sayılır); bir konu iki kez anılmaz */
  const tur=new Set(),anilan=new Set();
  return out.sort((a,b)=>b.puan-a.puan).filter(x=>{const kim=x.k||(x.s!=null?'d:'+x.s:'');if(tur.has(x.tur)||(kim&&anilan.has(kim)))return false;tur.add(x.tur);if(kim)anilan.add(kim);return true}).slice(0,4)}

return{say,net,oran,topla,gunNo,gunAd,donem,donemNotu,gecmis,pencere,oncelik,bulgular,zFark,altSinir,SON,HEDEF}
})();
