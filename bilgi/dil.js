/* Studora · Sözlük çalışma içerikleri. Kelime ve deyimler ekrana gelmeden önce TDK'de aranır (sozluk.js, bak ve suz). */
window.DIL={
/* doğru, yanlış, açıklama. Doğrusu TDK'de yoksa ya da yanlışı TDK'de varsa soru sorulmaz. Açıklamadaki harf bilgilerini tests/sozluk.test.cjs denetler. */
yazim:`yalnız|yanlız|Önce l, sonra n gelir: yal-nız.
yanlış|yalnış|Önce n, sonra l gelir: yan-lış.
herkes|herkez|Sonu s ile yazılır.
sürpriz|süpriz|İki r vardır: sür-priz.
orijinal|orjinal|İki i vardır: o-ri-ji-nal.
şarj|şarz|Sonu j ile yazılır.
egzoz|egzost|Sonu z ile yazılır, t yoktur.
kılavuz|klavuz|K’den sonra ı vardır: kı-la-vuz.
laboratuvar|laboratuar|V ile yazılır: la-bo-ra-tu-var.
entelektüel|entellektüel|Ortada tek l vardır: en-te-lek-tü-el.
meteoroloji|metoroloji|“Meteor” ile başlar: me-te-o-ro-lo-ji.
tıraş|traş|T’den sonra ı vardır: tı-raş.
hiçbir|hiç bir|Bitişik yazılır.
birçok|bir çok|Bitişik yazılır.
pek çok|pekçok|Ayrı yazılır.
her şey|herşey|Ayrı yazılır.
ya da|yada|Ayrı yazılır.
veya|ve ya|Bitişik yazılır.
birdenbire|birden bire|Bitişik yazılır.
art arda|ardarda|Ayrı ve t ile yazılır.
peş peşe|peşpeşe|Ayrı yazılır.
kirpik|kiprik|Önce r, sonra p gelir: kir-pik.
eşofman|eşortman|F ile yazılır: e-şof-man.
inisiyatif|insiyatif|“İni” ile başlar: i-ni-si-ya-tif.
doküman|döküman|O ile yazılır: do-kü-man.
stajyer|stajer|J’den sonra y vardır: staj-yer.
aferin|aferim|Sonu n ile yazılır.
espri|espiri|P’den sonra r gelir, araya i girmez: es-pri.
sezaryen|sezeryan|“Sezar” ile başlar: se-zar-yen.
satranç|santranç|T’den önce n yoktur: sat-ranç.
pantolon|pantalon|İki o vardır: pan-to-lon.
doğum günü|doğumgünü|Ayrı yazılır.
fark etmek|farketmek|Ses düşmesi ya da türemesi olmadığı için ayrı yazılır.
hissetmek|his etmek|Ses türemesi olduğu için bitişik yazılır.
kaybolmak|kayıp olmak|Ses düşmesi olduğu için bitişik yazılır.
çünkü|çünki|Sonu ü ile yazılır.`,
/* kelime, TDK'deki ilgili anlamı bulan parça; kelime, parça. Ekranda yalnızca TDK'nin cümlesi görünür, parça bulunmazsa çift gösterilmez. */
karis:[['nüfus','yaşayanların','nüfuz','yaptırabilme'],['takdir','değer verme','taktir','damıtma'],['mahsur','kuşatılmış','mahzur','sakınca'],['mütevazı','alçak gönüllü','mütevazi','paralel olan'],['çekimser','oy vermekten','çekingen','çekinen'],['etkin','hareket hâlinde','etken','etki eden'],['azımsamak','az bulmak','küçümsemek','küçük görmek'],['öğretim','bilgileri verme','öğrenim','elde edilmesi'],['ücret','iş gücünün karşılığı','fiyat','alım veya satımda'],['ayrıntı','ikinci derecede','ayrım','fark'],['yakın','az bir ara','yaklaşık','aşağı yukarı'],['özgü','belli bir kimsede','özgün','kendine özgü']],
/* TDK'nin yazım kuralları sayfalarıyla karşılaştırıldı (Aralık 2026) */
kural:[['de, da',[['Bağlaç olan “de” ayrı yazılır. Cümleden çıkarınca anlam daralır ama cümle bozulmaz.','Sen de gel. Kitabı o da okumuş.'],['Bulunma eki olan “-de” bitişiktir. Çıkarınca cümle bozulur.','Kitap masada kaldı.'],['Ayrı yazılan “de” hiçbir zaman “te, ta” olmaz ve kesme işareti almaz.','Mehmet de geldi.']]],
['ki',[['Bağlaç olan “ki” ayrı yazılır.','Bilmem ki ne desem.'],['Sıfat ya da zamir yapan “-ki” bitişiktir.','Bahçedeki ağaç, seninki.'],['Kalıplaşmış bağlaçlarda bitişiktir.','Belki, çünkü, hâlbuki, mademki, meğerki, oysaki, sanki.']]],
['mi soru eki',[['Her zaman ayrı yazılır. Kendinden sonra gelen ekler ona bitişir.','Geliyor musun? Okudun mu?']]],
['Büyük harfler',[['Yer adının parçası olan yön sözcükleri büyük, yalnızca yön bildirenler küçük başlar.','Güneydoğu Anadolu, Ankara’nın batısı.'],['Belirli bir tarih bildiren ay ve gün adları büyük başlar.','29 Mayıs 1453 Salı günü. Her salı görüşürüz.'],['Kişi adıyla kullanılan ünvanlar ve saygı sözleri büyük başlar.','Ayşe Hanım, Doktor Ali Bey.']]],
['Kesme işareti',[['Özel adlara gelen iyelik, durum ve bildirme ekleri kesmeyle ayrılır.','Türkiye’mizin, İzmir’den, Atatürk’üm.'],['Kurum, kuruluş, kurul ve iş yeri adlarına gelen ekler ayrılmaz.','Türk Dil Kurumuna, Türkiye Büyük Millet Meclisinin.'],['Yapım ekleri, çokluk eki ve bunlardan sonra gelen ekler ayrılmaz.','Türkçenin, Ankaralıdan, Türklerin, Ahmetler.']]],
['Birleşik fiiller',[['“Etmek, olmak” ile kurulurken ses düşer ya da türerse bitişik yazılır.','Kaybolmak, sabretmek, hissetmek.'],['Ses olayı yoksa ayrı yazılır.','Fark etmek, terk etmek, kabul etmek.']]],
['Sayılar',[['Birden fazla kelimeden oluşan sayılar ayrı yazılır.','Yirmi beş, bin dokuz yüz.'],['Para işlemlerinde, çek ve senet gibi ticari belgelerde bitişik yazılır.','650,35 (altıyüzelliTL,otuzbeşkr.)'],['Üleştirme sayıları rakamla değil yazıyla yazılır.','2’şer değil ikişer, 9’ar değil dokuzar.']]],
['Kısaltmalara gelen ekler',[['Büyük harfli kısaltmalarda son harfin okunuşu esas alınır.','TDK’den, TBMM’ye.'],['Kelime gibi okunan kısaltmalarda kısaltmanın okunuşu esas alınır.','NATO’dan, ASELSAN’da.'],['Sonunda nokta olan kısaltmalarda kesme kullanılmaz.','vb.leri, Alm.dan']]]],
/* Yalnızca adları. Anlamları TDK'den canlı gelir. */
deyim:['burun kıvırmak','göz yummak','ipe un sermek','pabucu dama atılmak','kök söktürmek','göze girmek','dilinde tüy bitmek','suya sabuna dokunmamak','el üstünde tutmak','ağzında bakla ıslanmamak','küplere binmek','baltayı taşa vurmak','göz boyamak','kılı kırk yarmak','iple çekmek','suya düşmek','kök salmak','göze almak','ağzını bıçak açmamak','ağzı kulaklarına varmak','burnundan kıl aldırmamak','gözünü dört açmak']
};
DIL.yazim=DIL.yazim.split('\n').map(s=>s.split('|'));
