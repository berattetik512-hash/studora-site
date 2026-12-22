/* =====================================================================
   Studora · Kartlık'ta yazılı cevabın denetimi
   cevapDenetle(yazılan, karttaki, {soru, diger:[setin öteki cevapları]}) döndürür:
     'tam'      aynı cevap (harf büyüklüğü, boşluk, noktalama, kelime sırası, ı/i ve ş/s farkı önemsiz)
     'yazim'    aynı cevap, tek harflik bir yazım hatasıyla
     'anahtar'  anahtar kelimeler var; açıklama, parantez içi ya da eş anlamlısı eksik
     ''         yetersiz ya da farklı (öğrenci ekranda yine "Doğru kabul et" diyebilir)
   Anahtar kelime elle seçilmez, ağırlıktan çıkar: soruda geçen, setin öteki cevaplarında tekrarlanan ve
   "savaş", "kanun" gibi genel kelimeler hafif sayılır; ağırlığın en az %40'ı yazılmış ve asıl ayırt eden kelime bulunmalıdır.
   Şunlar kabul edilmez: farklı bir sayı ya da formül, anlamı değiştiren kelime (olumlu/olumsuz, açık/kapalı),
   listede eksik madde, setteki başka bir karta daha çok uyan yanıt.
   Test: node --test tests/cevap.test.cjs
   ===================================================================== */
(()=>{
const kume=s=>new Set(s.split(/\s+/));
const AY='ocak subat mart nisan mayis haziran temmuz agustos eylul ekim kasim aralik'.split(' ');
const SAYI={iki:2,'üç':3,'dört':4,'beş':5,yedi:7,sekiz:8,dokuz:9};
const SIRA={birinci:1,ikinci:2,'üçüncü':3,'dördüncü':4,'beşinci':5,'altıncı':6,yedinci:7,sekizinci:8,dokuzuncu:9,onuncu:10};
/* tek başına bilgi taşımayanlar */
const BOS=kume(`ve veya yahut ya da de ile bir bu o her hem ne ki mi mu icin gibi kadar en daha ise yani adi yuzde
  olan olarak olur olup olmak olma oldugu eden etme etmek eder edilen edilir denir denen denilen verilir verilen yapar yapan yapma yapilan
  saglar saglayan bulunur bulunan kullanilir kullanilan gelir gelen sahip ait olusur olusan
  savunan inceleyen sorgulayan arastiran anlatan adli onun onu ona to the an`);
/* birçok cevapta geçen, tek başına yetmeyenler ("Sivas Kongresi"nde "kongre") */
const GENEL=kume(`savas muharebe antlasma anlasma ateskes kongre konferans genelge ferman isyan ayaklanma inkilap devrim olay donem devir cag yuzyil yil tarih
  devlet beylik imparatorluk krallik hanlik ulke kita bolge sehir kent koy ova plato dag gol nehir irmak akarsu deniz okyanus korfez bogaz yarimada ada
  iklim ruzgar kaya toprak bitki hayvan hucre organel organ doku sistem madde element bilesik karisim cozelti tepkime bag enerji kuvvet hareket deney
  yasa kanun kural ilke teorem teori kuram formul denklem sayi kume fonksiyon ucgen aci ek yapim cekim kelime sozcuk cumle anlam tamlama zaman kip tur cesit
  roman siir hikaye oyku destan masal kafiye uyak eser kitap dergi gazete yazar sair sanatci akim topluluk edebiyat dil olcu yapi bicim yontem teknik birim deger oran
  unlu unsuz kosullanma pekistirme pekistirec bellek felsefe statu hareketlilik iliski tasima nazim damar oranti
  ozellik gorev islem sultan padisah parti meclis komutan baskan baris kisi birey insan derece olusum kullanim gorus dal bilim tanim ornek aciklama
  konulu ilgili bagli cesitli onemli gerekli belli turlu yuklu nitelikli amacli`);
/* dil bilgisi türleri: "işaret zamiri"nde zamir yetmez ama "isimden fiil yapım eki"nde isim ve fiil ayırt eder */
const TUR=kume('isim ad fiil eylem sifat zarf zamir edat baglac unlem ozne nesne yuklem tumlec');
const UNVAN=kume('pasa bey efendi hanim');   /* yalnız birebir: "beyin" değil */
/* eksikliği ya da fazlalığı anlamı değiştirenler */
const KRITIK=kume(`pozitif negatif olumlu olumsuz dogru yanlis ters ic dis ust alt arti eksi maksimum minimum buyuk kucuk sag sol kuzey guney dogu bati
  etken edilgen acik kapali sicak soguk yuksek alcak dusuk artar azalir artis azalis tek cift ilk son once sonra cok az tam yari kati sivi gaz erkek disi baskin
  cekinik genis dar uzun kisa hizli yavas kirmizi beyaz siyah mavi yesil sari somut soyut nicel nitel oznel nesnel basit turemis birlesik
  ayni farkli benzer karsit zit yakin uzak organik inorganik`);
const PARCACIK=kume('up off out down after away back over into on in for mo ms');   /* look after ≠ look for, MÖ 300 ≠ MS 300 */
/* hepsi "degil" sayılır: mümkün değil = mümkün olmaz = mümkün olmadığı; oksijen olmadan ≠ oksijenle */
const OLUMSUZ=/^(?:degil(?:d[iu]r)?|yok(?:tur)?|olma(?:z|yan|d[iu]|dan|ma|ks[iu]z).*)$/,YADSIMA=/m[ae](?:y[ae]n|z|d[iu]|m[ae]|y[ae]c|d[ae]n)|m[iu]yor/;
/* aralarında /, = ya da × varsa kelimelerle yazılmış formüldür: hız = yol / zaman */
const NICELIK=kume('kutle hacim yol zaman sure kuvvet alan yuzey hiz ivme guc enerji yuk akim gerilim potansiyel direnc basinc uzaklik mesafe sicaklik mol isi agirlik uzunluk yogunluk frekans periyot');

/* ---------- metin ---------- */
const kucult=t=>t.toLocaleLowerCase('tr-TR');
const sade=t=>kucult(t).normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
/* yazım biçimlerini birleştirir: tire ve kesme çeşitleri, 29.10.1923 → 29 ekim 1923, 1.000 → 1000, 2,5 → 2٫5, 90° → 90 derece */
const duz=t=>String(t).trim().normalize('NFKC').replace(/[’‘ʼ´`]/g,"'").replace(/[‐-―−]/g,'-').replace(/⁄/g,'/')
  .replace(/°\s*C?(?!\p{L})/giu,' derece ').replace(/%/g,' yüzde ').replace(/\s(?:x|çarp[ıI])\s/giu,' × ').replace(/\sbölü\s/giu,' / ')
  .replace(/(\d{1,2})[./-](\d{1,2})[./-](\d{4})/g,(m,g,a,y)=>AY[a-1]?+g+' '+AY[a-1]+' '+y:m)
  .replace(/\d+(?:[.,]\d+)+/g,m=>/^\d{1,3}(?:\.\d{3})+$/.test(m)?m.replace(/\./g,''):/^\d+[.,]\d+$/.test(m)?m.replace(/[.,]/,'٫'):m.replace(/[.,]/g,' '));
/* "1. … 2. …" biçimindeki madde numaraları cevabın parçası değildir */
const numarasiz=t=>/(?:^|\s)1[.)]\s+(?!ve\s|ile\s)[^]*\s2[.)]\s/.test(t=String(t))?t.replace(/(^|\s)\d{1,2}[.)]\s+/g,(m,a)=>a?', ':''):t;
/* yalnızca harf ve rakamlar; ayrı iki sayı birleşmesin diye aralarında _ kalır */
const oz=t=>sade(t).replace(/[^\p{L}\p{N}٫]+/gu,' ').replace(/(\d) (?=\d)/g,'$1_').replace(/ /g,'');
/* parantez içi ek bilgidir, istenmez. sin(x) ve Ca(OH)2 gibi bitişik parantezler formülün parçasıdır */
function ayikla(k){
  const notlar=[],dis=k.replace(/(\s?)[([]([^()[\]]+)[)\]](?!\d)/g,(m,bosluk,ic)=>bosluk||/\p{L}{2}/u.test(ic)?(notlar.push(ic),' '):m);
  return oz(dis)?{dis,notlar}:{dis:k,notlar:[]};
}

/* ---------- formül ---------- */
const FORMUL=[/(?:^|[^\p{L}\p{N}])(?:\p{L}|\d[\p{L}\p{N}٫]*|\p{L}{1,3}\d[\p{L}\p{N}]*)\s*[=<>+*×·÷/]/u,/[=<>+*×·÷/]\s*-?\s*(?:\d|\p{L}(?!\p{L})|\p{L}{1,3}\d)/u,
  /[≤≥≠≈±√^]|(?:^|[\s(=,])-\s?\d|(?:^|[^\p{L}\p{N}])\p{L}\s?-\s?\d|\d\s?-\s?\p{L}(?!\p{L})/u,/(?:^|[\s,;])\p{Lu}\p{L}{0,2}\d*[+-](?=$|[\s,;])/u];   /* son: Cl-, Fe3+ */
/* "-lar/-ler", "-ı, -i" ek gösterimidir, formül değil */
const formul=t=>!(/(?:^|[\s,;/])-\p{L}/u.test(t)&&!/\d/.test(t))&&FORMUL.some(r=>r.test(t));
const fOz=t=>kucult(t).replace(/\s+/g,'').replace(/->|=>|[→⇒]/g,'=').replace(/[×·⋅∙•]/g,'*').replace(/÷/g,'/').replace(/\*\*|\^/g,'')
  .replace(/(\d)x(?=\d)/g,'$1*').replace(/([\p{L})])[*.](?=[\p{L}\d(])/gu,'$1').replace(/(\d)\*(?=[\p{L}(])/gu,'$1')
  .replace(/<=/g,'≤').replace(/>=/g,'≥').replace(/[;,.!?]+$/,'');
/* eşittir, ya da biri yalnızca sağ tarafı yazmıştır: x=5 ↔ 5, E=mc² ↔ mc² */
function ayniFormul(a,b){
  const taraf=t=>{const k=fOz(t),i=k.indexOf('=');return i>0&&i<5?[k,k.slice(i+1)]:[k]};
  const A=taraf(a),B=taraf(b);
  return A[0]===B[0]||A.length!==B.length&&A[A.length-1]===B[B.length-1];
}

/* kelimelerle formülde sağ taraf aranır; çarpanların sırası serbesttir, bölünenle bölenin değil */
const sozFormul=t=>/[/=×]/.test(t)&&kelimeler(t,true).filter(x=>icinde(NICELIK,x.w)).length>1;
const sagTaraf=t=>t.split('=').pop().split('/').map(p=>p.split('×').map(oz).sort().join('×')).join('/');

/* ---------- kelime ---------- */
/* ad çekimi: çoğul, iyelik, hâl, -dir. Yapım ekleri (-lı, -sız, -cı, -msi…) yoktur; onlar kelimeyi değiştirir */
const CEKIM=/^(?:l[ae]r)?(?:s?[iu](?:n(?:[iu]n?|[ae]|d[ae](?:n|ki)?))?|y[iu]|y?[ae]|n?[iu]n|[dt][ae](?:n|ki)?)?(?:[dt][iu]r(?:l[ae]r)?)?$/;
/* fiilin çekilmesi ve adlaşması: üret-im, üret-ir, dönüş-tür-me */
const FIIL=/^(?:[iu]?[lnrts]|[dt][iu]r)*(?:y?[ae]bil)?(?:m[ae]k?|[iu]?m|[iu]?s|[aeiu]?r|[iu]?yor|y?[iu]p|m[iu]s|y?[ae]c[ae][kg]|y?[ae]n|y?[ae]r[ae]k|[dt][iu][kg]?)?$/;
const YUKLEM=/(?:[dt][iu]|[iu]r|[ae]r|m[iu]s|[iu]yor|[ae]c[ae]k)(?:[dt][iu]r|l[ae]r)?$/;
const unlu=/[aeiou]/;
/* ek bu gövdeye gelir mi: kaynaştırma harfi ve ünlü uyumu (kan-un, kar-bon ayrılır) */
function uyar(govde,ek){
  const son=govde[govde.length-1],acik=unlu.test(son);
  if(acik?unlu.test(ek[0]):/^[ysn]/.test(ek))return false;
  let v=(govde.match(/[aeiou]/g)||[]).pop();if(!v)return false;
  for(const c of ek){if(!unlu.test(c))continue;
    if('iu'.includes(c)?(c==='u')!==/[ou]/.test(v):/[ae]/.test(v)&&c!==v)return false;
    v=c}
  return true;
}
/* olası gövdeler: kitabı → kitap, ismin → isim */
const bellek=new Map();
function kokler(w){
  let K=bellek.get(w);if(K)return K;
  K=new Set([w]);
  for(let k=w.length-1;k>1&&w.length-k<13;k--){
    const g=w.slice(0,k),ek=w.slice(k);
    if(!CEKIM.test(ek)||!uyar(g,ek))continue;
    K.add(g);if(!unlu.test(ek[0]))continue;
    const sert={b:'p',d:'t',g:'k'}[g[k-1]];if(sert)K.add(g.slice(0,-1)+sert);
    if(/[^aeiou]{2}$/.test(g))K.add(g.slice(0,-1)+(/[ou]/.test((g.match(/[aeiou]/g)||[]).pop())?'u':'i')+g.slice(-1));
  }
  if(bellek.size>4000)bellek.clear();
  bellek.set(w,K);return K;
}
function cekimli(e,t){
  const A=kokler(e.w),B=kokler(t.w);let g=B.has(e.w)?e.w:A.has(t.w)?t.w:'';
  if(!g)for(const x of A)if(x.length>3&&x.length>g.length&&B.has(x))g=x;
  /* iki yazı da Türkçe harfliyse gövdenin harfleri de tutmalı: iş ≠ ısı, Şinasi ≠ Sina */
  return !!g&&(!e.h||!t.h||e.h.slice(0,g.length-1)===t.h.slice(0,g.length-1)&&(g.length>2||e.h[1]===t.h[1]));
}
const genelMi=x=>!x.s&&(UNVAN.has(x.w)||icinde(GENEL,x.w)),turMu=x=>!x.s&&icinde(TUR,x.w),zitMi=x=>!x.s&&(PARCACIK.has(x.w)||icinde(KRITIK,x.w));
const icinde=(K,w)=>{for(const g of kokler(w))if(K.has(g))return true;return false};
/* tek harflik yazım hatası: eksik, fazla ya da yer değiştirmiş harf, t/d gibi ses benzerliği, uzun kelimenin ortasında ünlü (epistomoloji).
   Başka harf değişimi sayılmaz: nitrat/nitrit, alyuvar/akyuvar, bağdaşıklık/bağlaşıklık ayrı kelimelerdir */
const SES=/^(?:td|dt|pb|bp|kg|gk|gy|yg|vf|fv|sz|zs|iu|ui)$/;
function hatali(a,b){
  if(a.length<b.length)[a,b]=[b,a];
  const n=a.length,m=b.length;if(m<6||n-m>1||/\d/.test(a+b))return false;
  let i=0,j=0;while(i<m&&a[i]===b[i])i++;while(j<m-i&&a[n-1-j]===b[m-1-j])j++;
  if(i<2)return false;
  const x=a.slice(i,n-j),y=b.slice(i,m-j);
  /* yansıma/yansıtma, taşıma/taşınma: eksik harf değil, çatı eki */
  if(n>m&&/[lnrst]/.test(x)&&/^m[ae]/.test(a.slice(i+1)))return false;
  return n>m?!y&&(j>0||x===b[m-1]):x.length===1?SES.test(x+y)||n>8&&i>2&&j>3&&unlu.test(x)&&unlu.test(y):x.length===2&&x[0]===y[1]&&x[1]===y[0];
}
/* cümle içinde aynı fiilin başka biçimi (üretebilen/üretir, itilmesi/itme); etken ve edilgen ortaç ayrı kalır (tamlayan/tamlanan) */
function fiilce(a,b){
  if(a.length>24||b.length>24)return false;
  [a,b]=[a,b].map(w=>w.replace(/y?[ae]bil/,''));
  const ortac=w=>/[ae]n$/.test(w)?/[iu]?[ln][ae]n$/.test(w)?2:1:0,isim=r=>/^(?:[iu]?[lnrt])?m[ae]/.test(r);
  if(ortac(a)*ortac(b)===2||YADSIMA.test(a)!==YADSIMA.test(b))return false;
  const olur=r=>{for(let k=r.length;k>=0;k--)if(FIIL.test(r.slice(0,k))&&CEKIM.test(r.slice(k)))return true;return false};
  let n=0;while(n<a.length&&a[n]===b[n])n++;
  for(let k=n;k>1;k--){const x=a.slice(k),y=b.slice(k);if((k>3||isim(x)&&isim(y))&&olur(x)&&olur(y))return true}
  return false;
}
/* 3 aynı · 2 çekim farkı · 1 yazım hatası ya da başka fiil biçimi */
const benzer=(e,t,cumle)=>e.w[0]!==t.w[0]?0:e.s||t.s?(e.w===t.w?3:0):e.w===t.w?3:cekimli(e,t)?2:hatali(e.w,t.w)?1:cumle&&fiilce(e.w,t.w)?1.5:0;

const romen=r=>{const d={i:1,v:5,x:10};let s=0;for(let k=0;k<r.length;k++)s+=d[r[k]]<(d[r[k+1]]||0)?-d[r[k]]:d[r[k]];return String(s)};
/* w: sade kelime · h: Türkçe harfli yazıda özgün hâli · s: 1 sayı, 2 sıra sayısı (II. Mahmut), 3 yazıyla sayı · b: büyük harfle başlıyor · t: öncekine tireyle bağlı.
   ayir: su-la tek kelime mi (sula), iki kelime mi (su la)? İkisi de denenir */
function kelimeler(t,ayir){
  t=t.replace(/([\p{L}\d])'(\p{L}+)/gu,(m,a,s)=>CEKIM.test(sade(s))?a:a+s).replace(/(\p{L})-(?=\p{L})/gu,ayir?'$1 ¬':'$1');
  const tr=/[çğıöşüİ]/iu.test(t);
  let once='';
  return [...t.matchAll(/(¬?)([\p{L}\p{N}٫]+)/gu)].map(m=>{
    const k=kucult(m[2]),w=sade(k),sira=/^\.\s*\p{L}/u.test(t.slice(m.index+m[0].length)),x={w,h:tr?k:'',s:0,b:/^\p{Lu}/u.test(m[2]),t:!!m[1]};
    if(/^(?=[ivx])x{0,3}(?:ix|iv|v?i{0,3})$/.test(w)&&(w.length>1||sira)){x.w=romen(w);x.s=2}
    else if(SIRA[k]){x.w=String(SIRA[k]);x.s=2}
    else if(SAYI[k]){x.w=String(SAYI[k]);x.s=3}
    else if(OLUMSUZ.test(w))x.w='degil';
    else if(w==='dogru'&&/..[ae]$/.test(once))x.w='gibi';   /* "alçağa doğru" yön bildirir, doğru/yanlış değildir */
    else if(/\d/.test(w)){x.w=w.replace(/^0+(?=\d)/,'');x.s=sira?2:1}
    once=w;return x;
  });
}
const bosMu=x=>!x.s&&(BOS.has(x.w)||/^oldug/.test(x.w)||[...kokler(x.w)].some(g=>g.length>2&&BOS.has(g)));
const dolu=L=>{const D=L.filter(x=>!bosMu(x));return D.length?D:L};

/* ---------- cevabın yapısı ---------- */
/* kısa parçalar listedir: "a, b ve c" · her parçanın "/" ya da "veya" ile eş anlamlıları olabilir. Uzunsa tek cümledir */
const BAG=/\s+(?:ve|ile)\s+|\s*[+&]\s*|\s+-\s+/iu,AYIRAC=new RegExp('[,;•\\n]+|'+BAG.source,'iu');
function yapi(dis,ayir,soru){
  const t=dis.replace(/->|=>|[→⇒×]/g,' + ');
  const parca=t.split(AYIRAC).filter(p=>oz(p));
  const madde=parca.map(p=>p.split(/\s*[/=]\s*|\s+(?:veya|yahut|ya\s+da)\s+/iu).filter(q=>oz(q)).map(q=>kelimeler(q,ayir)));
  /* "askerlere ve memurlara verilen toprak" liste değildir; yalnız "ve" varsa parçalar iki kelimeyi geçmemeli (adlar dışında) */
  const uzun=/[,;•\n+&]|\s-\s/.test(t)?3:2;
  if(!madde.length||madde.some(m=>m.some(L=>dolu(L).length>(L.every(x=>x.b)?3:uzun))))return{cumle:true,madde:[[kelimeler(t,ayir)]]};
  /* soru bir iki kelimeyse, çoğul değilse ve maddeler yalnız virgülle ayrılmışsa her biri tek başına yeter: abandon → "terk etmek, bırakmak" */
  const cogul=soru.some(x=>x.s%2&&+x.w>1&&+x.w<21||/l[ae]r(?:[iu]|d[iu]r)?/.test(x.w.slice(2))||/^(?:neler|hangileri|kimler|say|sirala|hepsi|tum)/.test(x.w));
  return{madde,biri:madde.length>1&&!BAG.test(t)&&!cogul&&dolu(soru).length<3};
}

/* Bir parçanın ne kadarı yazılmış. Ağırlık: soruda geçen .2, genel kelime .5 (terimin başında .7), dil bilgisi türü .6 (sonda .3),
   zıt anlam kelimesi .7, ötekiler 1; setin çoğu cevabında geçen daha da hafifler. ham: yazılan / toplam ağırlık · yeter: anlamı değiştiren ya da asıl ayırt eden kelime eksik değil */
function tart(L,T,o){
  const E=dolu(L),n=E.length,son=E[n-1],kisa=n<5;
  const genel=genelMi,tur=turMu,soruda=E.map(e=>o.soru.some(q=>benzer(e,q)>1)),hepsiSoruda=!soruda.includes(false);
  if(hepsiSoruda)soruda.fill(false);
  /* kişi adında soyadı ağır basar: Ahmet Hamdi Tanpınar. "Klasik Koşullanma" gibi terimler ad değildir */
  const soyad=E.filter(x=>!UNVAN.has(x.w)).pop();
  const ad=n>1&&kisa&&!!soyad&&E.every(x=>x.b&&x.s!==1&&(!genel(x)||UNVAN.has(x.w)))&&!/(?:m[ae](?:s[iu]|l[ae]r[iu]?)?|l[iu]k|yon|izm|loji)$/.test(son.w)&&!/s[ae]l$/.test(E[0].w);
  /* kısa terimde niteleyen ilk kelime şarttır: "klasik koşullanma"da koşullanma, "Sivas Kongresi"nde kongre yetmez */
  const terim=n>1&&n<4&&!ad,ozgu=terim?E.findIndex((e,i)=>!e.s&&!genel(e)&&!soruda[i]):-1,ilk=!terim||ozgu>=0?ozgu:soruda.indexOf(false);
  const sayiCok=E.filter(x=>x.s===1||x.s===2).length*2>=n;
  /* eşleştirme: önce birebir, sonra çekimli, en son yazım hatalı olanlar */
  const bul=E.map(()=>null),bos=new Set(T.map((_,i)=>i));
  for(const esik of [3,2,1])E.forEach((e,i)=>{if(bul[i])return;
    let en=null;for(const j of bos){const b=benzer(e,T[j],n>2);if(b>=esik&&(!en||b>en[1]))en=[j,b]}
    if(en){bul[i]=en;bos.delete(en[0])}});
  /* tireyle bağlı kelimeler birlikte sayılır: "su-la" için "su" yetmez */
  for(let i=1;i<n;i++)if(E[i].t&&!bul[i]!==!bul[i-1]){let a=i,b=i;while(a&&E[a].t)a--;while(b+1<n&&E[b+1].t)b++;for(;a<=b;a++)bul[a]=null}
  let top=0,yazili=0,kritik=false;
  const bas=n>3?E.filter(x=>x.s||!genel(x)).pop():null;   /* tanımın sonundaki kelime ne olduğunu söyler, iki kat sayılır */
  const asil=[0,0];   /* en ağır kelime sınıfı: [kartta, yazılanda] */
  E.forEach((e,i)=>{
    const sart=e.s===2||e.s===1&&(sayiCok||o.sayiSor)||e.s===3&&kisa&&!ad;   /* eksik kalamayacak sayı */
    const zit=!genel(e)&&zitMi(e),unvandan=i>0&&E[i-1].w==='sultan';   /* Fatih Sultan Mehmet: Fatih yeter */
    const temel=soruda[i]?.2:genel(e)?(terim&&!i?.7:.5):(e.s?!sart:sayiCok)||unvandan?.5:tur(e)?(n>1&&e===son?.3:.6):zit&&!ad?.7:1;
    const a=soruda[i]?temel:temel*(ad&&e!==soyad&&!e.s&&!genel(e)?.5:1)*(o.ortak(e)?.4:1)*(e===bas?2:1);
    top+=a;asil[0]=Math.max(asil[0],temel);
    if(bul[i]){yazili+=a;asil[1]=Math.max(asil[1],temel);return}
    if(soruda[i])return;
    if(sart||i===ilk||n<4&&E.every(tur)||e.w==='degil'&&(kisa||E.slice(i+1).every(genel))||n>1&&kisa&&!ad&&(zit||n<4&&!e.s&&!genel(e)&&e!==son&&/..(?:l[iu]|s[iu]z)$/.test(e.w)))kritik=true;
  });
  /* yalnız sıra sayısı yetmez: "II." ≠ II. Selim */
  if(bul.every((x,i)=>!x||E[i].s===2)&&E.some((e,i)=>!bul[i]&&!e.s&&!soruda[i]&&!genel(e)))kritik=true;
  return{n,top,yazili,ham:yazili/top,yeter:!kritik&&asil[1]===asil[0],eksik:bul.filter(x=>!x).length,
    soruda:hepsiSoruda,cift:bul.map((x,i)=>x&&{e:E[i],i,j:x[0],b:x[1]}).filter(Boolean)};
}

/* hâl eki bir kelimeden ötekine geçmiş mi: "isimden fiil" ≠ "fiilden isim" */
function ekKaymis(cift,T){
  const hal=(w,g)=>{const m=w.slice(g).match(/([dt][ae]n?|[ae]|[iu]n)$/);return m?m[1].replace('t','d').replace('a','e').replace('u','i'):''};
  const giden=new Set(),gelen=new Set();
  for(const {e,j,b} of cift){if(b!==2)continue;const t=T[j].w;
    let g=0;for(const k of kokler(e.w))if(kokler(t).has(k))g=Math.max(g,k.length);
    const x=hal(e.w,g),y=hal(t,g);if(x!==y){giden.add(x);gelen.add(y)}}
  return [...giden].some(x=>x&&gelen.has(x));
}
/* sırası önemli kelimeler yer değiştirmiş mi: "yüksekten alçağa" ≠ "alçaktan yükseğe", isim+fiil ≠ fiil+isim, 3:1 ≠ 1:3 */
const kaymis=(cift,sec)=>cift.filter(c=>sec(c.e)).some((c,k,L)=>k&&c.j<L[k-1].j);
const siraBozuk=(cift,metin,Y)=>kaymis(cift,/[<>→]/.test(metin)?()=>true:x=>x.s===1&&Y.madde.length===1||Y.cumle&&zitMi(x)||/\+/.test(metin)&&turMu(x));

/* yazılanı bir cevapla karşılaştırır: {ham, uyan, not}. ham ve uyan (karşılığı bulunan kelime) set içindeki öteki cevaplarla yarıştırmak içindir */
function oku(yaz,kart,o,ayir){
  const T=kelimeler(yaz,ayir),soru=kelimeler(o.soru,ayir),Y=yapi(kart.dis,ayir,soru),yok={ham:0,uyan:0,not:''};
  if(!T.length)return yok;
  const c={soru,ortak:o.ortak,cumle:Y.cumle,sayiSor:/kaç|yıl|tarih|zaman|say[ıi]s|oran|değer/iu.test(o.soru)};
  const kul=new Set(),P=[];let esAnlamli=false;
  for(const m of Y.madde){
    const S=m.map(L=>tart(L,T,c)),s=S.reduce((a,b)=>b.ham>a.ham?b:a);
    S.forEach(x=>{x.cift.forEach(k=>kul.add(k.j));if(x!==s&&x.eksik)esAnlamli=true});P.push(s);
  }
  let notTam=true,notKaymis=false;   /* parantez içi de yazılmış mı */
  for(const x of kart.notlar){
    const N=kelimeler(x,ayir).filter(e=>!bosMu(e)).map(e=>({e,j:T.findIndex(t=>benzer(e,t)>1)}));
    for(const {j} of N)if(j<0)notTam=false;else kul.add(j);
    if(/[+→]/.test(x)&&kaymis(N.filter(c=>c.j>=0),turMu))notKaymis=true;
  }
  /* yazılıp kartta ve soruda karşılığı olmayanlar; sayı ya da zıt anlam taşıyorsa cevap farklıdır */
  const yabanci=T.filter((t,j)=>!kul.has(j)&&!bosMu(t)&&!soru.some(q=>benzer(t,q)>1));
  const cift=P.flatMap(p=>p.cift),topla=f=>P.reduce((a,p)=>a+f(p),0),n=topla(p=>p.n),eksik=topla(p=>p.eksik),uyan=kul.size;
  if(yabanci.some(t=>t.s||zitMi(t)||t.w==='degil')||ekKaymis(cift,T)||siraBozuk(cift,kart.dis,Y)||notKaymis)return yok;
  const ham=topla(p=>p.yazili)/topla(p=>p.top)*(1+uyan/(uyan+yabanci.length||1))/2;
  /* listede her madde, cümlede ağırlığın %40'ı aranır; uzun tanımda dört anahtar kelime yeter */
  const esik=Y.cumle?Math.min(.4,3.5/n):.4,tamam=p=>p.yeter&&p.ham>=esik,liste=P.length>1;
  let gecer=Y.biri?P.some(tamam):P.every(p=>tamam(p)||liste&&p.soruda)&&P.some(tamam);
  /* Fazladan yazılanlar. Eksik varken yerine başka şey yazıldığını gösterir; cümlede dört doğru kelimeye bir farklı söz olabilir.
     Eksik yoksa genel kelimeler (mitokondri organeli) ve sondaki yüklem (1299'da kuruldu) sayılmaz */
  const tekTur=!liste&&n===1&&cift.some(x=>turMu(x.e)),son=T[T.length-1];
  const fazla=yabanci.filter(t=>eksik||tekTur||!genelMi(t)&&!(t===son&&YUKLEM.test(t.w)&&!YADSIMA.test(t.w)));
  /* öne gelen kelime anlamı daraltır (birleşik cümle → girişik birleşik cümle), sona gelen soyadı olabilir (Orhan Veli → Orhan Veli Kanık) */
  const onde=fazla.some(t=>T.indexOf(t)<Math.min(...kul));
  if(eksik&&!Y.biri?fazla.length*4>(Y.cumle?uyan:0):fazla.length>(liste?P.some(p=>p.n>1)?P.length:0:Y.cumle?n+1:n<2||n<3&&onde?0:1))gecer=false;
  /* yazılan maddelerden biri tümüyle yabancı: "proton, nötron, foton" */
  if(fazla.length&&!Y.cumle&&yaz.split(AYIRAC).some(p=>{const L=kelimeler(p,ayir).filter(x=>!bosMu(x));return L.length&&L.every(x=>yabanci.some(y=>y.w===x.w))}))gecer=false;
  /* "…kuralların etkisini yitirmesi, kuralsızlık": virgülle ayrılan kısa parçanın tamamı da yeter */
  if(Y.cumle&&!gecer&&!yabanci.length)gecer=kart.dis.split(/[,;:\n]+/).some((p,k,L)=>{const E=L.length>1?dolu(kelimeler(p,ayir)):[];
    return E.length&&E.length<4&&E.every(e=>T.some(t=>benzer(e,t)>0))&&E.some(e=>!e.s&&!genelMi(e)&&!soru.some(q=>benzer(e,q)>1))});
  if(!gecer)return{ham,uyan,not:''};
  const enAz=Math.min(...cift.map(x=>x.b));
  return{ham,uyan,not:eksik||esAnlamli||!notTam||fazla.length||enAz===1.5?'anahtar':enAz===1?'yazim':'tam'};
}
/* tire birleşik ve ayrık okunur, iyi olan alınır */
function puanla(yaz,kart,o){
  const L=(/\p{L}-\p{L}/u.test(yaz+kart.dis)?[false,true]:[false]).map(ayir=>oku(yaz,kart,o,ayir));
  return L.reduce((a,b)=>!!b.not===!!a.not?(b.ham>a.ham?b:a):b.not?b:a);
}

/* cevabın öteki adı: parantez ya da tırnak içindeki birkaç kelime, mecazımürsel (ad aktarması), tarih ve sayı değilse · kısaltma ya da açılımı, TBMM ↔ Türkiye Büyük Millet Meclisi */
function otekiAd(yaz,kart){
  const bas=t=>{const L=t.match(/\p{L}+/gu)||[];return L.length>2?L.map(w=>sade(w)[0]).join(''):''},kisa=t=>/^\s*\p{Lu}{3,}\s*$/u.test(t);
  const Y=kelimeler(yaz).map(x=>x.w).join(' ');
  return [...kart.notlar,...(kart.dis.match(/[“"«][^“”"«»]+(?=[”"»])/g)||[])].some(x=>{const L=kelimeler(x);return L.map(t=>t.w).join(' ')===Y&&(L.length<4&&L.some(t=>!t.s)&&L.every(t=>t.s!==1)||bas(x)===oz(kart.dis))})
    ||bas(kart.dis)===oz(yaz)||kisa(kart.dis)&&bas(yaz)===oz(kart.dis);
}

window.cevapDenetle=(yazilan,karttaki,{soru='',diger=[]}={})=>{
  const yaz=duz(numarasiz(yazilan)),tum=duz(numarasiz(karttaki)),kart=ayikla(tum);
  if(!yaz)return '';
  /* birebir aynı yazı, içeriği ne olursa olsun doğrudur */
  const ham=t=>kucult(String(t).normalize('NFC')).replace(/\s+/g,' ').trim().replace(/(\p{L})[.!?]+$/u,'$1');
  if(ham(yazilan)===ham(karttaki))return 'tam';
  /* formülde her işaret önemlidir */
  if(formul(kart.dis)){
    if(ayniFormul(yaz,tum)||ayniFormul(yaz,kart.dis))return 'tam';
    return kart.dis.split(/[:;\n]+/).some(p=>formul(p)&&ayniFormul(yaz,p))?'anahtar':'';
  }
  if(sozFormul(kart.dis)){
    if(sagTaraf(yaz)!==sagTaraf(kart.dis))return '';
    return yaz.includes('=')||!kart.dis.includes('=')?'tam':'anahtar';
  }
  if(!oz(yaz))return '';
  if(oz(yaz)===oz(tum))return 'tam';
  if(oz(yaz)===oz(kart.dis)||otekiAd(yaz,kart))return 'anahtar';
  const D=[...new Set(diger.map(duz))].filter(d=>oz(d)!==oz(tum)),DK=D.map(d=>kelimeler(d));
  if(D.some(d=>oz(d)===oz(yaz)))return '';
  const say=new Map(),ortak=e=>{if(!say.has(e))say.set(e,DK.filter(L=>L.some(x=>benzer(e,x)>1)).length);const k=say.get(e);return k>1&&k>=DK.length*.4};
  const o={soru:duz(soru),ortak},p=puanla(yaz,kart,o);
  if(!p.not||p.not==='tam')return p.not;
  /* yanıt setteki başka bir cevaba da en az bu kadar uyuyorsa ayırt edici değildir */
  const T=kelimeler(yaz);
  return D.some((d,i)=>{if(!T.some(t=>DK[i].some(x=>benzer(x,t)>1)))return false;const q=puanla(yaz,ayikla(d),o);return q.uyan>p.uyan||q.uyan===p.uyan&&q.ham>=p.ham})?'':p.not;
};
})();
