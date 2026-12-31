/* Studora · Sözlük çalışma içerikleri (sorular TDK ile canlı doğrulanır) */
window.DIL={
/* doğru, yanlış, kısa açıklama. Soru sorulmadan önce ikisi de TDK'da aranır; TDK ile uyuşmayan soru gösterilmez. */
yazim:`yalnız|yanlız|“Yalın” kökünden gelir.
yanlış|yalnış|“Yanılmak” kökünden gelir.
herkes|herkez|Sonu s ile yazılır.
sürpriz|süpriz|İki r vardır.
orijinal|orjinal|Üç i ile yazılır.
şarj|şarz|Sonu j ile yazılır.
egzoz|egzost|Türkçede t yazılmaz.
kılavuz|klavuz|Başta ı vardır.
laboratuvar|laboratuar|v ile yazılır.
entelektüel|entellektüel|Tek l ile yazılır.
meteoroloji|metoroloji|“Meteor” ile başlar.
tıraş|traş|Başta ı vardır.
hiçbir|hiç bir|Her zaman bitişik yazılır.
birçok|bir çok|Bitişik yazılır.
pek çok|pekçok|Ayrı yazılır.
her şey|herşey|“Şey” her zaman ayrı yazılır.
bir şey|birşey|“Şey” her zaman ayrı yazılır.
ya da|yada|“Ya da” ayrı yazılır.
veya|ve ya|Bitişik yazılır.
birdenbire|birden bire|Bitişik yazılır.
art arda|ardarda|Ayrı ve t ile yazılır.
peş peşe|peşpeşe|İkilemeler ayrı yazılır.
kirpik|kiprik|Önce r, sonra p gelir.
eşofman|eşortman|f ile yazılır.
tabii ki|tabiki|İki i vardır, “ki” ayrıdır.
inisiyatif|insiyatif|“ini” ile başlar.
doküman|döküman|o ile yazılır.
stajyer|stajer|y vardır.
aferin|aferim|n ile biter.
espri|espiri|s-p-r yan yanadır.
sezaryen|sezeryan|“sezar” ile başlar.
satranç|santranç|Başta n yoktur.
pantolon|pantalon|İki o vardır.
doğum günü|doğumgünü|Ayrı yazılır.
fark etmek|farketmek|Ses düşmesi ya da türemesi yok, ayrı yazılır.
hissetmek|his etmek|Ses türemesi var, bitişik yazılır.
kaybolmak|kayıp olmak|Ses düşmesi var, bitişik yazılır.
çünkü|çünki|Kalıplaşmıştır, ü ile biter.`,
karis:[['nüfus', 'nüfuz'], ['takdir', 'taktir'], ['mahsur', 'mahzur'], ['mütevazı', 'mütevazi'], ['çekimser', 'çekingen'], ['etkin', 'etken'], ['azımsamak', 'küçümsemek'], ['öğretim', 'öğrenim'], ['ücret', 'fiyat'], ['olanak', 'olasılık'], ['ayrıntı', 'ayrım'], ['yakın', 'yaklaşık'], ['özgü', 'özgün'], ['sağlamak', 'yol açmak']],
kural:[['de, da',[['Bağlaç olan “de” ayrı yazılır. Cümleden çıkarınca anlam daralır ama cümle bozulmaz.','Sen de gel. Kitabı o da okumuş.'],['Bulunma eki olan “-de” bitişiktir. Çıkarınca cümle bozulur.','Kitap masada kaldı.'],['Ayrı yazılan “de” hiçbir zaman “te, ta” olmaz ve kesme işareti almaz.','Mehmet de geldi.']]],['ki',[['Bağlaç olan “ki” ayrı yazılır.','Bilmem ki ne desem.'],['Sıfat ya da zamir yapan “-ki” bitişiktir.','Bahçedeki ağaç, seninki.'],['Kalıplaşmış bağlaçlarda bitişiktir.','Belki, çünkü, hâlbuki, mademki, meğerki, oysaki, sanki.']]],['mi soru eki',[['Her zaman ayrı yazılır. Kendinden sonra gelen ekler ona bitişir.','Geliyor musun? Okudun mu?']]],['Büyük harfler',[['Yön adı bir yer adının başındaysa büyük, sonundaysa küçük yazılır.','Batı Anadolu, Anadolu’nun batısı.'],['Belirli bir tarih bildiren ay ve gün adları büyük başlar.','29 Mayıs 1453 Salı günü. Her salı görüşürüz.'],['Kişi adıyla kullanılan unvanlar büyük başlar.','Ayşe Hanım, Doktor Ali Bey.']]],['Kesme işareti',[['Özel adlara gelen çekim ekleri kesmeyle ayrılır.','İzmir’den, Atatürk’ün.'],['Kurum, kuruluş ve kurul adlarına gelen ekler ayrılmaz.','Türk Dil Kurumuna, Türkiye Büyük Millet Meclisinin.'],['Yapım ekleri ve onlardan sonra gelen ekler ayrılmaz.','Türkçenin, Ankaralıdan.']]],['Birleşik fiiller',[['“Etmek, olmak” ile kurulurken ses düşer ya da türerse bitişik yazılır.','Kaybolmak, sabretmek, hissetmek.'],['Ses olayı yoksa ayrı yazılır.','Fark etmek, terk etmek, yardım etmek.']]],['Sayılar',[['Yazıyla yazılan sayılarda her kelime ayrıdır.','Yirmi beş, bin dokuz yüz.'],['Üleştirme sayıları rakamla değil yazıyla yazılır.','İkişer, dokuzar.']]],['Kısaltmalara gelen ekler',[['Büyük harfli kısaltmalarda son harfin okunuşu esas alınır.','TDK’den, TBMM’ye.'],['Sonunda nokta olan kısaltmalarda kesme kullanılmaz.','vb.leri']]]],
/* yalnızca adları: anlamları TDK'dan canlı gelir */
deyim:['burun kıvırmak', 'göz yummak', 'ipe un sermek', 'pabucu dama atılmak', 'kök söktürmek', 'göze girmek', 'dilinde tüy bitmek', 'suya sabuna dokunmamak', 'el üstünde tutmak', 'ağzında bakla ıslanmamak', 'küplere binmek', 'baltayı taşa vurmak', 'devede kulak', 'göz boyamak', 'kılı kırk yarmak']
};
DIL.yazim=DIL.yazim.split('\n').map(s=>s.split('|'));
