/* node --test tests/cevap.test.cjs — tarayıcı ve Firebase gerektirmez. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const window={};vm.runInNewContext(read('cevap.js'),{window});
const denetle=(kart,yazilan,soru='',diger=[])=>window.cevapDenetle(yazilan,kart,{soru,diger});
/* satır: [karttaki, yazılan, soru, setin öteki cevapları] */
const kabul=(satirlar,tur)=>satirlar.forEach(s=>{const r=denetle(...s);assert.ok(tur?r===tur:r,`"${s[0]}" ← "${s[1]}" kabul edilmeliydi, sonuç: "${r}"`)});
const ret=satirlar=>satirlar.forEach(s=>assert.equal(denetle(...s),'',`"${s[0]}" ← "${s[1]}" kabul edilmemeliydi`));

const SORU='isimden fiil yapım eki tanımı',KART='su-la (sulamak) isim+ fiil',SET=['sev-gi (sevgi) fiil+isim','göz-lük (gözlük) isim+isim'];
test('Anahtar kelime yeter: "su-la (isim+fiil)" ve "su-la"',()=>{
  kabul([[KART,'su-la (isim+fiil)',SORU,SET],[KART,'su-la',SORU,SET],[KART,'sula isim fiil',SORU,SET],[KART,'isim+fiil, su-la',SORU,SET]],'anahtar');
  kabul([[KART,'Su-la (sulamak) isim + fiil',SORU,SET]],'tam');
  ret([[KART,'su',SORU,SET],[KART,'isim+fiil',SORU,SET],[KART,'su-la (fiil+isim)',SORU,SET],[KART,'göz-lük isim+isim',SORU,SET],[KART,'bilmiyorum',SORU,SET],[KART,'  ',SORU,SET]])
});
test('Birebir aynı yazı her zaman doğrudur',()=>{
  for(const k of ['1. Erzurum 2. Sivas','x = -b/2a','İVME ÇARPI KÜTLE','???','😀','ne ... ne de','Ca(OH)2','x','2n = 46'])
    for(const y of [k,'  '+k.replace(/ /g,'  ')+' ',k.toLocaleLowerCase('tr-TR')])assert.equal(denetle(k,y,'soru',[k,'başka']),'tam',k)
});
test('Yazım biçimi önemsiz: harf büyüklüğü, noktalama, Türkçe harf, çekim eki, sayı yazımı',()=>{
  kabul([['Servet-i Fünun','servetifünun'],['İbrahim Müteferrika','ibrahim muteferrika'],['23 Nisan 1920','23.04.1920'],['1.000','1000'],['3,14','3.14'],['II. Abdülhamit','2. abdülhamit'],
    ['Ribozom','ribozomlar'],['5 yıl','beş yıl'],['Kendi besinini üretebilen canlılar','kendi besinini üreten canlı']]);
  kabul([['nükleotit','nükleotid'],['mitokondri','mitokondiri'],['epistemoloji','epistomoloji']],'yazim')
});
test('Parantez içi, eş anlamlı, kısaltma ve genel kelimeler zorunlu değildir',()=>{
  kabul([['fiilimsi (eylemsi)','fiilimsi'],['fiilimsi (eylemsi)','eylemsi'],['mecazımürsel (ad aktarması)','ad aktarması'],['sıfat veya ön ad','ön ad'],['-lar/-ler','-ler'],
    ['Cumhuriyet Halk Partisi','CHP'],['TBMM','türkiye büyük millet meclisi'],['Sivas Kongresi','sivas'],['Lozan Barış Antlaşması (24 Temmuz 1923)','lozan'],['Akdeniz iklimi','akdeniz'],
    ['Hücre zarı','zar'],['klasik koşullanma','klasik'],['ünsüz yumuşaması','yumuşama'],['isimden fiil yapım eki','isimden fiil'],['Ahmet Hamdi Tanpınar','tanpınar'],['İsmet İnönü','inönü']]);
  ret([['Sivas Kongresi','kongre'],['Lozan Barış Antlaşması','barış antlaşması'],['Akdeniz iklimi','iklim'],['Hücre zarı','hücre'],['klasik koşullanma','koşullanma'],['işaret zamiri','zamir'],
    ['isimden fiil yapım eki','yapım eki'],['Ahmet Hamdi Tanpınar','ahmet'],['İbrahim Müteferrika (1727)','1727'],['II. Selim','selim']])
});
test('Sayı ve formül esnetilmez',()=>{
  kabul([['E=mc²','e = m.c^2'],['E=mc²','mc2'],['x=5','5'],['6CO2 + 6H2O → C6H12O6 + 6O2','6co2+6h2o=c6h12o6+6o2'],['hız = yol / zaman','yol/zaman'],['46 kromozom','46','kromozom sayısı'],['1071 Malazgirt Savaşı','malazgirt']]);
  ret([['x+1','x-1'],['-2','2'],['1/2','12'],['2,5','25'],['E=mc²','E=mc'],['x=5','-5'],['Cl-','Cl+'],['Ca(OH)2','Ca2'],['3:1','1:3'],['m/s','m'],['hız = yol / zaman','zaman/yol'],['kütle/hacim','kütle'],
    ['46 kromozom','48 kromozom'],['46 kromozom','kromozom'],['23 Nisan 1920','1920'],['23 Nisan 1920','23 Nisan 1921'],['MÖ 1280','1280'],['I. Meşrutiyet','II. Meşrutiyet']])
});
test('Birbirine benzeyen ya da zıt terimler karışmaz',()=>{
  const cift=[['tamlayan','tamlanan'],['nitrat','nitrit'],['alyuvar','akyuvar'],['bağdaşıklık','bağlaşıklık'],['ekzotermik','endotermik'],['hipertonik','hipotonik'],['glikoz','glikojen'],['çarpan','çarpım'],['etken','edilgen'],
    ['yansıma','yansıtma'],['kültürleme','kültürlenme'],['fiil','fiilimsi'],['ısı','iş'],['açık istiare','kapalı istiare'],['geçişli fiil','geçişsiz fiil'],['ünlü düşmesi','ünsüz düşmesi'],['Doğu Cephesi','Batı Cephesi'],
    ['isimden fiil yapım eki','fiilden isim yapım eki'],['özelden genele ulaşma','genelden özele ulaşma'],['Namık Kemal','Orhan Kemal'],['Ziya Paşa','Ziya Gökalp'],['look after','look for'],['iletken','iletken değil']];
  for(const [a,b] of cift)ret([[a,b],[b,a]]);
  ret([['açık istiare','istiare'],['pozitif tam sayılar','tam sayılar'],['zincirleme isim tamlaması','isim tamlaması'],['Oksijen olmadan yapılan solunum','oksijen solunumu'],
    ['Yüksek basınçtan alçak basınca doğru esen hava akımı','alçak basınçtan yüksek basınca doğru esen hava']])
});
test('Listede her madde aranır, sırası önemsizdir; tek kelimenin anlamlarından biri yeter',()=>{
  kabul([['kırmızı, sarı, mavi','mavi sarı kırmızı','Ana renkler'],['Tevfik Fikret, Cenap Şahabettin, Mehmet Rauf','rauf, fikret, cenap şahabettin','Servetifünun sanatçıları'],['Leyla ile Mecnun','leyla ve mecnun'],
    ['terk etmek, bırakmak, vazgeçmek','bırakmak','abandon'],['isim-fiil, sıfat-fiil, zarf-fiil','isim fiil, sıfat fiil, zarf fiil','Fiilimsi türleri']]);
  ret([['kırmızı, sarı, mavi','mavi, kırmızı','Ana renkler'],['kırmızı, sarı, mavi','mavi, kırmızı, sarı, yeşil','Ana renkler'],['Leyla ile Mecnun','leyla'],['terk etmek, bırakmak','başlamak','abandon'],['tuz + su','tuz','Asit + baz']])
});
test('Uzun tanımda birkaç anahtar kelime yeter, başka tanım yetmez',()=>{
  const T={'Özdeşim kurma':'Kişinin kendini başkasının yerine koyup onun özelliklerini benimsemesi','Yansıtma':'Kişinin kendi kusurlarını başkalarına yüklemesi','Genelleme':'Benzer uyarıcılara aynı tepkinin verilmesi',
    'Ayırt etme':'Benzer uyarıcılar arasındaki farkı görüp farklı tepki verme','Mitokondri görevi':'Hücrenin enerji üretim merkezidir, oksijenli solunum yapar','Septisizm':'Kesin bilginin mümkün olmadığını savunan görüş'};
  const yaz=(soru,y)=>denetle(T[soru],y,soru,Object.values(T).filter(x=>x!==T[soru]));
  for(const [s,y] of [['Özdeşim kurma','başkasının özelliklerini benimseme'],['Yansıtma','kusurunu başkasına yüklemek'],['Genelleme','benzer uyarıcılara aynı tepkiyi vermek'],['Ayırt etme','benzer uyarıcılara farklı tepki verme'],
    ['Mitokondri görevi','oksijenli solunumla enerji üretir'],['Septisizm','kesin bilgi mümkün değil']])assert.ok(yaz(s,y),s+' ← '+y);
  for(const [s,y] of [['Genelleme','benzer uyarıcılara farklı tepki vermek'],['Ayırt etme','benzer uyarıcılara aynı tepki'],['Mitokondri görevi','hücreyi korur'],['Septisizm','kesin bilgi mümkündür'],['Yansıtma','suçunu gizleme']])assert.equal(yaz(s,y),'',s+' ← '+y);
  for(const a in T)for(const b in T)if(a!==b)assert.equal(yaz(a,T[b]),'',a+' ← '+b)
});
test('Setteki başka bir karta en az o kadar uyan yanıt kabul edilmez',()=>{
  assert.ok(denetle('Hücre zarı proteinleri','hücre zarı'));
  ret([['Hücre zarı proteinleri','hücre zarı','',['Hücre zarı']],['mitoz','mitoz mayoz','',['mayoz']],['isimden fiil yapım eki','yapım eki','',['fiilden isim yapım eki','isimden isim yapım eki']]]);
  /* aynı metin iki kartta da varsa kendi kartında doğrudur */
  kabul([['Hücre zarı (seçici geçirgen)','hücre zarı','',['Hücre zarı']]])
});
test('İpucu parantez yerine kelimenin ilk harfini gösterir',()=>{
  const satir=read('flashcard.js').split('\n').find(l=>l.startsWith('const clueOf='));
  const clueOf=vm.runInNewContext(satir+';clueOf');
  assert.equal('su-la (sulamak) isim+ fiil'.split(' ').map(clueOf).join(' '),'s… (s…) i…+ f…');
  assert.equal('A = b ç…'.split(' ').map(clueOf).join(' '),'_ = _ _…')
});
test('cevap.js sayfada flashcard.js’ten önce yüklenir, sürümleri sw.js ile aynıdır',()=>{
  const sayfa=read('index.html'),sw=read('sw.js'),surum=ad=>sayfa.match(new RegExp('src="('+ad+'\\.js\\?v=\\d+)"'))[1];
  assert.ok(sayfa.indexOf('src="cevap.js')<sayfa.indexOf('src="flashcard.js'));
  for(const ad of ['cevap','flashcard'])assert.ok(sw.includes("'"+surum(ad)+"'"),surum(ad))
});
