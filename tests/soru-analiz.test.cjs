/* node --test tests/soru-analiz.test.cjs — tarayıcı ve Firebase gerektirmez. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.join(__dirname,'..',n),'utf8');
const w={};vm.runInNewContext(read('soru-analiz.js'),{window:w,Date,Math,Map,Set});
const A=w.soruAnaliz;
let no=0;
const k=(d,s,c,y,b=0,tp,m)=>({i:'q'+(no++),d,s,c,w:y,b,t:no,...(tp!=null?{tp:s+'.'+tp}:{}),...(m?{m}:{})});
const T='2026-12-23';
const gun=n=>A.gunAd(A.gunNo(T)-n);
const takma=e=>e.tp||'';
const yakin=(a,b,e=1e-9)=>assert.ok(Math.abs(a-b)<=e,a+' ≈ '+b);

test('gün numarası yıl ve yaz saati geçişlerinde kaymaz',()=>{
  for(const d of ['2026-03-29','2026-10-25','2026-12-31','2027-01-01','2028-02-29'])assert.equal(A.gunAd(A.gunNo(d)),d);
  assert.equal(A.gunNo('2027-01-01')-A.gunNo('2026-12-31'),1);
});
test('dönem: günler doğru kovaya düşer, toplam korunur',()=>{
  const q=[k(gun(0),'mat',8,2),k(gun(6),'mat',5,5),k(gun(7),'mat',1,1),k(gun(13),'tr',10,0),k(gun(14),'tr',3,0)];
  const r=A.donem(q,7,T);
  assert.equal(r.kova.length,7);assert.equal(r.kova[0].n,10);assert.equal(r.kova[6].n,10);
  assert.equal(r.simdi.n,20);assert.equal(r.once.n,12);
  assert.equal(r.ders.get('mat').n,20);assert.equal(r.dersOnce.get('tr').n,10);
});
test('dönem: 91 gün 13 tam hafta, tümü seçeneği ilk kayda kadar gider',()=>{
  const q=[k(gun(90),'mat',4,1),k(gun(84),'mat',2,0),k(gun(83),'mat',3,0),k(gun(0),'mat',1,0)];
  const r=A.donem(q,91,T);
  assert.equal(r.kova.length,13);assert.equal(r.kova[0].n,7);assert.equal(r.kova[1].n,3);assert.equal(r.kova[12].n,1);
  const h=A.donem(q,0,T);assert.equal(h.simdi.n,11);assert.equal(h.kova.reduce((a,x)=>a+x.n,0),11);assert.equal(h.once.n,0);
  const u=A.donem([k('2026-02-10','mat',5,0),k(gun(0),'mat',5,0)],0,T);
  assert.equal(u.kova.length,11);assert.equal(u.kova[0].n,5);assert.equal(u.kova[10].n,5);
});
test('dönem: gelecekteki ve boş kayıtlar sayılmaz, hiç kayıt yokken çökmez',()=>{
  const r=A.donem([k('2026-12-24','mat',9,0),k(T,'mat',0,0)],30,T);assert.equal(r.simdi.n,0);assert.equal(r.kova.length,30);
  assert.equal(A.donem([],0,T).kova.length,1);
});
test('önceki dönem yarımsa hacim karşılaştırması yapılmaz',()=>{
  assert.equal(A.donem([k(gun(35),'mat',5,0),k(gun(1),'mat',5,0)],30,T).tamOnce,false);
  assert.equal(A.donem([k(gun(58),'mat',5,0),k(gun(1),'mat',5,0)],30,T).tamOnce,true);
});
test('şu anki doğruluk son 60 sorudan gelir, eski testler gölgelemez',()=>{
  const q=[k(gun(50),'mat',0,60,0,12),k(gun(3),'mat',15,5,0,12),k(gun(2),'mat',18,2,0,12),k(gun(1),'mat',19,1,0,12)];
  const x=A.gecmis(q,T,takma).konu.get('mat.12');
  assert.equal(x.n,120);assert.equal(x.sv.n,60);assert.equal(x.sv.c,52);assert.equal(x.son,A.gunNo(gun(1)));
});
const agir=o=>key=>key in o?{avg:o[key],pay:o[key],n:1,lab:key}:null;
test('öncelik sınav ağırlığı ile doğruluğu birlikte tartar',()=>{
  const q=[k(gun(2),'mat',30,30,0,12),k(gun(2),'mat',20,40,0,1),k(gun(2),'mat',57,3,0,7)];
  const l=A.oncelik(A.gecmis(q,T,takma),agir({'mat.12':12,'mat.1':1,'mat.7':1}));
  assert.deepEqual(Array.from(l,x=>x.k),['mat.12','mat.1','mat.7']);
  /* elle: 12 × ((.85−.15/4) − (.5−.5/4)) = 5,25; ders ortalamasına çekilince biraz azalır */
  assert.ok(l[0].kazanc>4.8&&l[0].kazanc<5.25,l[0].kazanc);assert.equal(l[2].kazanc,0);
});
test('öncelik: az soruluk tek test listeyi ele geçirmez, sınavda çıkmayan konu girmez',()=>{
  const q=[k(gun(1),'mat',0,9,0,1),k(gun(1),'mat',12,8,0,2),k(gun(1),'mat',2,18,0,3)];
  assert.deepEqual(Array.from(A.oncelik(A.gecmis(q,T,takma),agir({'mat.1':1,'mat.2':1,'mat.3':0})),x=>x.k),['mat.2']);
});
test('öncelik: boş, yanlıştan daha az net götürür',()=>{
  const y=A.oncelik(A.gecmis([k(gun(1),'a',30,30,0,1)],T,takma),agir({'a.1':10}))[0],b=A.oncelik(A.gecmis([k(gun(1),'a',30,0,30,1)],T,takma),agir({'a.1':10}))[0];
  assert.ok(y.kazanc>b.kazanc);yakin(y.kayip,37.5);yakin(b.kayip,30);
});
const O=(x={})=>({agirlik:agir({'mat.12':12,'mat.7':1,'tr.4':25}),durum:()=>0,konuVar:()=>true,dersler:[],...x});
test('öne çıkanlar: gerçek yükseliş söylenir, küçük oynama söylenmez',()=>{
  const yuk=[k(gun(20),'mat',20,20,0,7),k(gun(2),'mat',33,7,0,7)],oyn=[k(gun(20),'mat',26,14,0,7),k(gun(2),'mat',28,12,0,7)];
  assert.equal(A.bulgular(A.gecmis(yuk,T,takma),O())[0].tur,'yukseldi');
  assert.equal(A.bulgular(A.gecmis(oyn,T,takma),O()).some(x=>x.tur==='yukseldi'),false);
});
test('öne çıkanlar: bekleyen, bitti ama zayıf ve konusuz kayıtlar yakalanır',()=>{
  const q=[k(gun(30),'tr',30,10,0,4),k(gun(3),'mat',10,20,0,12),k(gun(2),'mat',40,20),k(gun(1),'mat',40,20)];
  const l=A.bulgular(A.gecmis(q,T,takma),O({durum:x=>x==='mat.12'?2:0})),t=l.map(x=>x.tur);
  assert.ok(t.includes('bekliyor'));assert.ok(t.includes('bittiZayif'));assert.ok(t.includes('konusuz'));
  assert.ok(l.length<=4);assert.equal(new Set(t).size,t.length);
});
test('öne çıkanlar: bir ay çözülmeyen ders ve boş ağırlığı',()=>{
  const q=[k(gun(50),'fiz',10,5,0),k(gun(3),'geo',60,20,40),k(gun(2),'mat',90,10,0)];
  const l=A.bulgular(A.gecmis(q,T,takma),O({konuVar:()=>false,dersler:[{id:'fiz'},{id:'mat'},{id:'kim'}]}));
  assert.deepEqual(Array.from(l.find(x=>x.tur==='dersYok').ders),['fiz']);assert.equal(l.find(x=>x.tur==='bosCok').s,'geo');
});
test('süre yalnızca süresi girilmiş testlerden hesaplanır',()=>{
  const t=A.topla([k(T,'mat',10,0,0,1,15),k(T,'mat',30,0,0,1)]);assert.equal(t.m,15);assert.equal(t.mn,10);assert.equal(t.n,40);
});

test('ders yorumu yalnızca seçilen dönemi ve bir önceki eşit aralığı karşılaştırır',()=>{
  const q=[k(gun(14),'mat',0,100),k(gun(7),'mat',12,28),k(T,'mat',30,10),k(T,'fiz',2,1)];
  const n=A.donemNotu(A.donem(q,7,T));
  assert.equal(n.tur,'fark');assert.equal(n.s,'mat');assert.equal(n.puan,45);
  assert.equal(n.b.n,40);assert.equal(n.a.n,40);
  assert.notEqual(A.donemNotu(A.donem(q,0,T)).tur,'fark');
  assert.equal(A.donemNotu(A.donem([k(gun(7),'mat',35,5),k(T,'mat',15,25)],7,T)).puan,-50);
});
test('küçük oynama ve az sayıda sorudan eğilim çıkarılmaz',()=>{
  for(const q of [[],[k(T,'tr',17,2,1)],[k(T,'mat',2,1)],[k(T,'mat',19,0),k(gun(8),'mat',0,80)]])
    assert.equal(A.donemNotu(A.donem(q,7,T)),null);
  const q=[k(T,'tr',25,15),k(gun(7),'tr',22,18),k(T,'fiz',36,4)];
  assert.equal(A.donemNotu(A.donem(q,7,T)).tur,'guclu');
  const y=A.donemNotu(A.donem([k(T,'tr',17,3),k(T,'mat',15,2,4)],7,T));
  assert.equal(y.tur,'tekrar');assert.equal(y.s,'mat');assert.equal(y.a.b,4);
});
