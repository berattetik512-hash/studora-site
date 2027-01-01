# Studora 2.1 · Yayınlanmamış güncelleme

Bu klasör, sitenin yayındaki hâli ile yayına alınmamış tüm değişikliklerin toplamı.
- GitHub'a hiçbir şey gönderilmedi.
- Firebase'e dokunulmadı.
- Tek kural değişikliği `fsets` (flashcard set paylaşımı). Testleri yazıldı; yayına alındığında GitHub otomatik çalıştırıp kuralı yayınlar.

Özelliklerin çoğu ayrı dosyada. "Bunu at" dersen ilgili satırı `index.html`'den çıkarmak yetiyor; dosya adları her başlıkta yazıyor.

---

## 1 Ocak 2027 — Yeni Mağaza (2.7.1)
- **Ayna (magaza.js, magaza.css).** Üstte kendi adın, fotoğrafın ve bir mesajın durur. Raftaki temaya, çerçeveye, rozete, unvana ya da balona dokununca satın almadan üzerinde görünür; birkaçı birlikte denenebilir. "Üstümdekine dön" denemeyi bırakır.
- **Tek düğme.** Ad, nadirlik, fiyat ve düğme aynanın altındadır; telefonda kaydırınca da üstte kalır. SP yetmezse düğme Görevler'i açar.
- **Seri dondurucu** "Seri" türünde; eldeki sayı üç buz küpüyle görünür.
- Açık ve koyu görünümde çalışır. Fiyatlar, satın alma ve Firestore kuralları değişmedi. sp.js'ten eski mağaza kartları kaldırıldı. Uygulama önbelleği v370.

## 1 Ocak 2027 — Açık görünüm (2.7.0)
- **Ayar.** Ayarlar > Görünüm > Açık görünüm. Varsayılan koyu; seçim cihazda saklanır (`studora_tema`) ve ilk çizimden önce uygulanır, açılışta koyu ekran parlamaz.
- **Renkler.** Buz beyazı zemin, beyaz kart, mavi vurgu (`acik.css`, bütün stillerden sonra yüklenir). Mor tanıtım kartları açık görünümde laciverttir. Seçilmiş vurgu rengi korunur.
- **Haftalık Program.** Kendi gölge ağacında olduğu için renkleri ayrı dosyada: `haftalik-pano-acik.css`; koyu görünümde devreye girmez.
- **Sayaç.** Klasik tema gündüz gökyüzüne döner, öbür temalar kendi sahnesiyle kalır.
- **iPhone.** Ana ekrana eklenmiş sitede saat ve pil beyaz yazıldığı için üstte ince lacivert bir şerit durur.
- Koyu görünümün renkleri değişmedi. Uygulama önbelleği v369.

## 31 Aralık 2026 — Telefonda sade sayaç, hızlı temalar, sağlam ortam sesleri (2.6.9)
- **Telefonda sayaç.** Alt panel kalktı, sahne bütün ekranı kaplar. Altta dört kısa yol durur: Sesler, Oda, Uçuş, Daha. Sayaç çalışırken yalnızca Sesler ve Daha kalır; odadaysan ya da uçuştaysan onun düğmesi de durur. Kayıtlar, Süre ekle, Yüzen pencere, Pomodoro, Odak modu ve Ekranı açık tut "Daha" penceresindedir. Ders, halkadaki adına dokununca pencerede seçilir (sayacsade.js: .tel, dahaSheet, kayitSheet, dersSheet).
- **Yan tutulan telefon.** Halka solda, düğmeler ve kısa yollar sağda; hiçbir şey için kaydırmak gerekmez. Yatay saatte saat üstte, düğmeler altında.
- **Tam ekran.** Telefonda mola düğmesi ikinci satıra düşmez. Yatay saat Sakura ve Kütüphane gibi açık renkli sahnelerde de okunur.
- **Temalar.** Telefonda her temanın dik ve yan ekran için ayrı küçük videosu var (themes/focus/video/mobile). Resim hemen görünür, video inerken oynar; önceden Kar ve Kamp'ın 20 MB'ı inmeden hareket başlamıyordu. İzlenen video cihazda saklanır, sonraki açılışta internet beklemez. Yeni tema hazır olana kadar eskisi durur. Kuzey Işıkları yalnızca görünen kısmını çizer.
- **Ortam sesleri.** Çalma motoru yeniden yazıldı (ses.js). Sayfa yenilendikten sonra ilk basışta başlar; arama ya da başka uygulama sesi keserse kendiliğinden ya da ilk dokunuşta sürer; inerken "Yükleniyor" yazar; inen ses saklanır, durdurup başlatınca yeniden inmez. Ortam değişirken sessizlik olmaz, bağlantı kopunca seçim silinmez, kapanma zamanlayıcısı yenilemeden sonra da işler.
- Pencereye taşınan parçalar (ders seçici, kayıtlar, çalışma modları) pencere kapandığı anda sayfadaki yerine döner; önceden yarım saniye arada kalıyordu.
- Tablet ve bilgisayarda sayacın düzeni değişmedi.
- Uygulama önbelleği v368. Ayrıca iki kalıcı depo: studora-ses-v1 (sesler), studora-tema-v1 (son dört tema videosu).

## 31 Aralık 2026 — Harita: yeni görünüm ve geçişler (2.6.8)
- **Görünüm.** Denizde kıyıyı izleyen derinlik çizgileri ve sığ su, atlaslardaki gibi sınırına doğru koyulaşan bölge renkleri, yumuşak gölgeli kalın harita, karlı doruklu dağlar, kaynaktan ağza kalınlaşan akarsular. Zemin beyaz kaldı.
- **Hareket.** Sayfadaki her şey tek eğriyi kullanır (harita.js egri, bilgi.css --akis). Girişte harita denizin içinden doğrulur; katman değişince renk ortadan yayılır, dağlar yükselir, akarsular akar. Seçilen il ya da bölge kalkar, bırakılınca iner. Yazılar aniden kaybolmaz, solar.
- **Dokunma.** Çift dokununca yaklaşır, kenarda lastik gibi direnir. Panel parmakla sürüklenirken harita birlikte ortalanır.
- **Panel.** Bölge, iklim ve iller kendi biçimleriyle görünür; ayrıntıdaki il adlarına dokunulur.
- **Hız.** Deniz, kıyı ve komşu ülkeler bir kez hazırlanır; ortak il sınırı bir kez çizilir. Dururken çizim yapılmaz.
- Uygulama önbelleği v367.

## 31 Aralık 2026 — Açılış animasyonu ve daha hızlı açılış (2.6.7)
- Oturumu açık olanlar site hazır olana kadar o saatin gökyüzünü, yağan karı ve logoyu görür. Site hazır olunca logo sol üstteki yerine kayar (0,4 sn, sayfa o sırada kullanılabilir). Bekletme yok; "hareketi azalt" açıkken yalnızca solar.
- Zayıf bağlantıda sayfa 2,5 yerine en çok 0,7 saniye beklenir, sonra cihazdaki sürüm açılır; yenisi arkadan iner (sw.js).
- Vadinin görselleri açılış ekranı dururken iner. Not düzenleyicisi (220 KB) ve tanıtım (54 KB) ilk ekrandan sonra yüklenir.
- Uygulama önbelleği v366.

## 31 Aralık 2026 — Açılışta tek manzara (2.6.6)
- Vadi hazırlanırken araya giren öğle resmi kaldırıldı. Açılışta o saatin gökyüzü rengi görünür, vadi üstünde yumuşakça belirir (gokRengi, index.html).
- Eski çizim (sahne.js, 73 KB) silindi. Hazır vadi resimleri yalnızca yedektir: internet yoksa ya da cihaz vadiyi çizemiyorsa görünür, gerçek gece/gündüze göre seçilir.
- Uygulama önbelleği v365.

## 31 Aralık 2026 — Hata temizliği: telefon, bilgisayar, hız (2.6.5)
- **Dönünce büyüyen düğmeler.** iPhone ekran dönünce yazıları kendiliğinden büyütüyordu, boyu yazıdan gelen düğmeler de irileşiyordu. Yazı boyu her yönde sabit (ui.css, text-size-adjust). Yazı kutusuna ya da art arda dokununca sayfa büyümez (index.html, viewport); iki parmakla büyütme açık. Telefon/tablet düzeni "resize" yerine CSS'in kendi koşullarını dinler (app.js, DVQ).
- **Yan tutulan telefon** (en az 560 piksel genişlik, en çok 500 piksel yükseklik). Menü solda dikey durur (sivi.css), Başlat, Duraklat ve Mola'yı kapatmaz. Halka ile düğmeler ekrana birlikte sığar. Oda, odak sahnesi, tam ekran sayaç, ana ekran ve harita yan duruşa göre dizilir; haritada bilgi sağdaki sütuna geçer (bilgi.css).
- **Çalışan sayaç balonu** sayfa başlığındaki düğmeleri kapatıyordu. Artık menünün üstünde sağda; sohbet, asistan ve notta başlığın altında; haftalık programda solda durur (ui.css, #pill). Bırakıldığı köşe hatırlanır (S.pill.s). Odada ve mini oda açıkken gizlenir. Çalan ses kutusu ve bilgisayardaki uçuş kartıyla üst üste binmez (air.css).
- **Pencereler.** Sayfa sütununun "in" kuralı, açıkken aynı sınıfı alan pencerelere de uyuyordu: altlarında 120 piksel boşluk kalıyor, bilgisayarda 1000 piksele yayılıyorlardı. Kural yalnızca .pg'nin içine uygulanır; pencereler geniş ekranda 660 piksel.
- **Yenileyince.** Odalar "Yükleniyor…" yazısında takılıyordu, açık oda kapanıyordu; ikisi de kaldığı yerden açılır (rooms.js). Hesap, bütün betikler hazır olunca açılır (app.js, betikler).
- **Oda ve odak sahnesi.** Ders adı kutuya sığmıyordu; telefonda kendi satırında durur, altında üç düğme yan yanadır. Fotoğrafı olmayan üyenin harfi dairenin köşesindeydi, süre yazısı kutudan taşıyordu (oda.css, ui.css .rm-p).
- **Küçük düzeltmeler.** Sohbet kutusunda yazının yarısı kesiliyordu. Bilgisayarda yorum yazma satırı en soldaydı. Tam ekranda moladayken iki devam düğmesi vardı. Geniş saatte "Geri sayım" düğmesinin altı basılmıyordu. Not listesi yana kayıyordu. Sözlük kartlarının altında mor leke vardı. Sözlük testinde cevaptan sonra "Sıradaki" düğmesi menünün altında kalıyordu; yan ekranda seçenekler yan yana dizilir (sozluk.js, bilgi.css). Aramada Harita'nın simgesi boştu. Haftalık özette gün adı çubuğa değiyordu.
- **Hız.** Sayaç halkası saatlerce saniyede 60 kez boyanıyordu; geçiş yalnızca büyük değişimde açılır (timer.js, .tr-svg.still). Bahçede ağaçlar saniyede 15 kez kıpırdar, akan su üç hazır karedir, aynı bahçe yeniden çizilmez, bahçe ekranın dışındayken hepsi bekler (bahce.js, bahce.css; content-visibility kullanılmaz, Safari ağaçları çizmiyor). Haftalık programın manzarası her açılışta çizilmek yerine hazır resimden gelir (img/hafta/manzara.webp).
- Uygulama önbelleği v364. Firestore kuralları ve sunucu dosyası değişmedi.

## 31 Aralık 2026 — Sözlük testleri doğrudan TDK'ye bağlandı (2.6.4)
- Yazım testi: her sorunun iki seçeneği de gösterilmeden önce TDK'de aranır. Doğru sayılan biçim TDK'de yoksa ya da yanlış sayılan biçim TDK'de varsa soru sorulmaz. "ünvan", "makina" gibi hatalı sorular bu yüzden çıkarıldı.
- Deyim testi ve karıştırılan sözcükler: anlamlar artık elle yazılmıyor, TDK'den canlı geliyor. TDK'de aynı biçimde bulunmayan deyimler çıkarıldı, yerlerine bulunanlar eklendi.
- Aramada önce TDK'ye bakılır; "doğru yazımı" önerisi yalnızca aranan biçim TDK'de yok, önerilen biçim TDK'de varsa çıkar.
- Yazım kuralları TDK'nin kural sayfalarıyla karşılaştırıldı: kesme işareti (çokluk eki), sayılar, kısaltmalar ve yön adları düzeltildi, "ünvan" yazımı güncellendi.
- Açıklamalardaki harf hataları düzeltildi (orijinal, entelektüel); tests/sozluk.test.cjs bunları denetler.
- Sayfadaki ekler TDK'ye göre düzeltildi: TDK'den, TDK'de, TDK'ye.
- Uygulama önbelleği v363.

## 31 Aralık 2026 — Harita bilgileri MEB kaynaklarıyla karşılaştırıldı (2.6.3)
- Düzeltilen: Manavgat rejimi, Meriç ve Asi'nin kaynağı, Akkuyu'nun durumu; gül, haşhaş ve tütün illeri. Van, Beyşehir, Eğirdir, Uludağ ve masif notları netleşti.
- Uygulama önbelleği v362.

## 31 Aralık 2026 — Harita ve Sözlük ayrıldı, harita baştan (2.6.2)
- #bilgi kalktı; #harita ve #sozluk iki ayrı sayfa, her biri kendi dosyalarını ilk açılışta indirir (bilgi/yukle.js).
- Harita tam sayfa: enlem-boylam çizgileri, deniz adları, ölçek, simgeli işaretler, bölge sınırları, telefonda alttan kayan panel.
- Yükselti düğmesi bilgi/yukselti.webp'yi ilk basışta indirir (10 KB).
- Uygulama önbelleği v361. Firestore kuralı ve sunucu dosyası değişmedi.

## 31 Aralık 2026 — Uçuş göstergesini kapatma, inişte süren sayaç (2.6.1)
- Göstergedeki çarpı uçuşu bitirmez, yalnızca göstergeyi gizler (flight.js, gizle). Uçuşa Sayaç › Studora Airlines'tan dönülür; inişte sonuç yeniden görünür.
- Uçuş tamamlanınca sayaç durmaz, aynı derste sürer. Yolcu duraklattıysa duraklı kalır. "Bitir ve kaydet" eskisi gibi sayacı bitirir.

## 31 Aralık 2026 — Bilgi: harita ve sözlük (2.6.0)
- Yeni sayfa #bilgi (ana sayfada Notlar'dan sonra). Dosyalar bilgi/ klasöründe; yalnızca sayfa açılınca iner, gölge kök içinde çalışır.
- Harita: TYT ve AYT katmanları, il kartı, "Kendini dene". İçerik bilgi/veri.js, çizim bilgi/harita.js (tek tuval, değişiklik yoksa çizmez).
- Sözlük: TDK araması, yazım ve deyim testi, karıştırılan sözcükler, yazım kuralları, kelime kartları (bilgi/dil.js, bilgi/sozluk.js). Kelimeler yalnızca cihazda durur.
- TDK isteği önce sunucu/asistan-worker.js'e gider (?tdk=, ?gun=1). Bu dosyanın yeni hâli Cloudflare'a elle yapıştırılmalı.
- Uygulama önbelleği v359. Firestore kuralı değişmedi.

## 31 Aralık 2026 — Odak Bahçesi baştan çizildi (2.5.6)
- Sahne, ağaçlar ve süsler yeniden çizildi (bahce.js, "çizimler" bölümü). Her şey aynı izometrik zemine oturur; kareler yalnızca yerleştirirken görünür. Manzara ayrı katmandadır.
- Yel değirmeni, fener köşkü, gözlemevi ve ay kapısı kaldırıldı. Aynı başarımla el arabası, kaya şelalesi, bahçe salıncağı ve mor salkım kazanılır; yerleştirilmiş eskiler yerinde bunlara döner (REPLACED).
- Yeni süsler: taş patika, ahşap çit, şimşir çit (yan yana konunca birleşir), lavanta, saksılar, ortanca, kuş banyosu, sebze yatağı, ayçiçekleri.
- Süsler çevrilir ("Çevir"): bank, salıncak, el arabası ve kuş evi 4 yöne, diğerleri 2 yöne. Yön S.bh.r içinde, arkadaşa giden bahçede cells[].dir olarak durur. Çeşme, fener, lavanta ve şelale çevrilmez.
- Dokuz ağaç türünün kendi dal iskeleti, taç biçimi ve yaprağı var. Her ağaç belgede bir kez durur (shared, #bh-tree-…), sahne ve envanter <use> ile gösterir.
- Altın, kristal ve gece ağaçları Ginkgo, Mavi ladin ve Jakaranda oldu; kayıtlardaki kimlikleri aynıdır.

## 31 Aralık 2026 — Profil baştan (2.5.5)
- Stiller profil.css'te toplandı; ui.css, tasarim.css, canli.css ve scenes.css'teki eski profil kuralları silindi.
- Kapak büyüdü (telefonda ekranın tepesinden başlar). Kuşanılan temanın rengi çubuklara, rozetlere ve sekme çizgisine geçer (PR_ACC). Yeni tema eklenince buraya da rengi yazılır; yazılmazsa sahnenin vurgu rengi kullanılır.
- Sayılar tek satırda; seviye, kalan XP ve en değerli altı rozet başlıkta. Arkadaşların rozetleri de görünür (stats.earnedBadges). Yeni Firestore okuması yok.
- Dersler tek listede, satır çizgisi dersin ilerlemesidir. Tek denemede grafik yerine net yazar.
- Uygulama önbelleği v357. Firestore kuralı değişmedi.

## 31 Aralık 2026 — Notların yeni görünümü, uçuş şeridi (2.5.4)
- Altı çizili ve vurgu renk alır: `{ak}..{/ak}` çizgi, `{vs}..{/vs}` vurgu. Eski `++` ve `==` aynen çalışır. Son seçilen renk cihazda hatırlanır.
- Not listesi ders renginde kartlar (telefonda 1, tablette 2, geniş ekranda 3 sütun). Tablet ve bilgisayarda bütün araçlar tek satırda; bilgisayarda yazının üstünde.
- Uçuş arkadayken telefon ve tablette alttaki kart yerine en üstte ince şerit; sayfalar şeridin altından başlar (air.css, html.air-serit). Uçuş sürerken sağ üstteki yüzen süre gizlenir.
- Uygulama önbelleği v356. Firestore kuralı değişmedi.

## 31 Aralık 2026 — Haftalık program yenilendi (2.5.3)
- Telefon: Gün ve Hafta olmak üzere iki görünüm. Boş saate dokununca ders eklenir, sıradaki ders doğrudan sayaçta başlar, kaydırınca gün değişir (haftalik.js, "Telefon" bölümü).
- Bilgisayar: ince afiş, güne sığan Saatler görünümü, panoda dersi başka güne sürükleme.
- Ders formu dokunmalık seçeneklerle; ayrıntıda "Bugüne al" / "Ertesi güne". Kayıt biçimi (hp.v2) ve Firestore kuralları değişmedi.

## 29 Aralık 2026 — Studora 2.5

- 30 ve 31 Aralık’ta Türkiye saatine göre 24–30 Aralık haftasının kişisel yılbaşı özeti açılır. 6 Ocak’ta olağan haftalık özet geri gelir.
- Özet ilk kez açıldığında görseller ve müzik yüklenir. Dilek ve arama ismi yalnızca açık özette tutulur. Yeni bir Firestore işlemi yoktur.
- Uygulama önbelleği v336, haftalık özet v16.

## 27 Aralık — Notlar baştan
- Not tam sayfa açılır ve kendiliğinden kaydolur; yarım kalan yazı cihazdaki taslaktan geri gelir (notlar.js). Sınır 4.000 yerine 12.000 karakter. Silinen not geri alınabilir.
- Başlık, madde, yapılacak kutusu, vurgu, tablo ve formül düzgün görünür. Formül düz yazılır (a^2 + b^2, x/2, H2SO4); kurallar not-metin.js'te, testi tests/not-metin.test.cjs.
- "Kapat ve hatırla": vurgulanan yerler, açıklamalar ve cevaplar kapanır. Sonuca göre not 1-3-7-14-30 gün sonra yeniden sorulur (S.nt[].r).
- Karta çevir (Kartlık), Asistana sor, sabitleme, konuya göre sıralama. Konular'da "Not al", Tekrar'da "Notunu aç", aramada notlar.
- Düzeltilen: "Genel" süzgeci çalışmıyordu; Asistan'ın eklediği not konusuna bağlanmıyordu. Firestore kuralı değişmedi.

## 25 Aralık — Güvenlik: gizli hesap, şikâyet, SP sınırları, hesap silme
- Gizli hesabın ders ilerlemesi, rekorları ve süreleri artık sunucuda da yalnızca arkadaşlara açık (stats belgesi; profildeki eski kopya silinir). Sıralama yalnızca açık hesapları listeler (stats.priv, gk/gm/gn, sk/sn).
- Engellediğin kişi profilini, istatistiğini ve gönderini açamaz; akışta ve yorumlarda gönderilerin ona gösterilmez (blocks: from/to).
- Gönderi, yorum ve hesap için "Şikâyet et". Resmî hesap Ayarlar > Yönetici > Şikâyetler'den içeriği kaldırır. Silinen gönderinin yorumları da silinir (koruma.js).
- Sıralama dakikası gerçek zamandan hızlı artamaz; seviye XP ile tutarlı olmalı; rozet için gerekli süre ve gün şartı var; rozet, seviye ve büyük hedef ödülleri günde en çok 3000 SP (sp/{ad}/gun).
- Ayarlar > Hesabı Sil: şifreyle onaylanır, bütün veriler silinir, yarıda kalırsa sonraki girişte tamamlanır (gone/{ad}).
- Hız sınırları: dakikada 40 mesaj, saatte 20 arkadaşlık isteği, 6 oda, 6 grup, 20 kart seti, 15 şikâyet, 40 hata kaydı (rl/{ad}, koruma.js).
- Profil alanları denetleniyor (ad 30, biyografi 160, fotoğraf yalnızca JPEG, not GIF'i yalnızca Giphy). Not metni ayrı belgede, yalnızca arkadaşlar okur. Kullanıcı adları ve kart setleri toplu listelenemez. Yanıtlanmamış oda daveti yenilenebilir.
- Eski sürüm açık kalan sayfalar 28 Aralık'a kadar eskisi gibi yazabilir (firestore.rules, oldClient). Testler: rules-tests/tests/koruma.test.mjs.
- App Check henüz yok: Firebase konsolunda reCAPTCHA anahtarı oluşturulunca eklenir.

## 25 Aralık — Uçuş: iniş ekranı ve damgalar eski hâlinde
- İniş ekranı (kartpostal, açılan pasaport, mühür), ülke damgaları ve hatıra bileti önceki sürüme döndü. Yeni pasaport defteri, üyelik kademeleri, uçaklar, kartlar, harita ve tanıtım filmi yayında kalıyor; defterin ve profildeki pasaportun içinde de eski damgalar basılı.
- İniş ekranının stilleri air/varis.css'te (yalnız eski kurallar). Hatıra bileti telefonda paylaşım menüsünü açar, bilgisayarda iner.
- Üç boyutlu şehirler, oyma damgalar ve kabin penceresi silinmedi: hepsi f8a6c06 sürümünde duruyor (air/varis, air/damga, air/arrival.js, air/stamps.js, air/varis.css, air/flight.js içindeki arrival ve collectCard). Geri koymak için bu değişikliği geri almak yeter (git revert), sonra ?v= numaraları artırılır.
- Tanıtımın Paris sahnesi kendi klasöründe: img/tanitim/paris.webp, paris-y.webp.
- Kullanılmayan şehir resimleri telefondaki önbellekten silinir (sw.js, activate).

## 25 Aralık — Uçuş: şehir resimlerinin son hâli
- Geçici (küçük, bulanık) şehir resimlerinin yerini tam boy olanlar alıyor. Sahneler de elden geçti: meydanlara taş döşeme, sokak feneri ve insan; sulara gezi tekneleri; yapılara pencere, kapı ve silme eklendi. Kapadokya, Rio, Tiflis, Riga, Seul ve Bükreş baştan kuruldu; Paris, Londra, Tokyo, New York, Ankara ve İzmir dahil 24 şehir ikinci kez çizildi (ışıklı parklar, akan trafik, Anıtkabir'de kilim motifli tören meydanı).
- İnişte önce yalnız şehir görünür, yazı iki saniye sonra gelir. Göz düğmesi (ya da resme dokunmak) yazıyı gizler, manzara tam ekran kalır. Yazının altındaki karartma hafifledi.
- Derinlik haritaları yumuşatıldı: yaklaşırken bina ve balon kenarları yırtılmaz.
- Economy kartı laciverte döndü.
- Aynı resmin yeni sürümü inince eskisi telefondan silinir (sw.js, RESIM).

## 25 Aralık — Uçuş: varış ekranı, damgalar, pasaport ve üyelik
- **Varış.** 53 şehir Studora için üç boyutlu modellendi, her biri dik ve yatay (air/varis). İniş kabin penceresinden açılır: perde kalkar, camdan geçilir, şehir canlanır (derinlik, akan bulut, kıpırdayan su, titreşen ışık; air/arrival.js, WebGL). WebGL yoksa aynı resim durağan gelir. Resim uçuş sürerken arkada iner.
- **Damga.** Pasaport kapağı açılır, sayfaya yaklaşılır, ahşap mühür iner. Ülke damgaları baştan çizildi: her ülkenin simgesi oyma baskı (air/damga), çerçeveler ince çizgili, mikro yazılı, iki mürekkepli.
- **Pasaport.** Yaprakları parmakla çevrilen defter (air/defter.js, air/defter.css): kapak, kimlik sayfası, rozetler, her sayfada dört damga. Altında noktalı dünya haritası ve son uçuşlar. Profildeki pasaport da aynı deri kapağı ve kâğıdı kullanır.
- **Üyelik.** Kademeler baştan ayarlandı: Economy 0, Silver 10.000, Gold 40.000, Platinum 100.000, Diamond 240.000 ve yeni son kademe Kaptan 500.000 mil. Kazanç aynı (dakikası 10 mil), yani Kaptan yaklaşık 833 saat. Miller silinmedi, kademe yeniden hesaplanır. Her kademenin kendi uçağı, kartı ve pasaport kapağı var; haritadaki uçak da o uçak.
- **Hatıra kartı.** Dikey, telefondan doğrudan paylaşılır (1080 × 1920).
- Ağır görseller ayrı önbellekte durur (sw.js, RESIM); site güncellenince yeniden inmez.
- Çıkış satırının sırası düzeltildi: önceki yayında Windows paketi bu yüzden derlenememişti (app.js, bundle.py'nin aradığı satır).

## 25 Aralık — Tanıtım, ikinci sürüm
- Artık kendi kendine oynayan yaklaşık 40 saniyelik bir film. Kesmeler müziğin ölçü başlarına, belirişler vuruşlara denk gelir (tanitim.js, FILM, VUR).
- Büyük sahneler: haftanın dolan programı; gürültünün Başlat'la susması ve sayacın halkasından açılan üç dünya (karlı kulübe, kütüphane, uçak penceresinden Paris); çözülen soruların net çizgisini örmesi; köyde evlerin sırayla yanması; yedi günün yedi çamı ve kuzey ışıkları.
- Kamera sahne boyunca öne gider, yakındaki ağaçlar uzaktakilerden hızlı yaklaşır (vadi.js, fa.y).
- Dokun: sonraki sahne. Ekranın sol kenarı: geri. Basılı tut ya da boşluk: dur. Kaydırma ve ok tuşları da çalışır. "Hareketi azalt" açıkken kendi kendine ilerlemez, Devam düğmesi gelir.
- Eski kullanıcılara kendiliğinden açılmaz (SURUM 4, ESIK 3). Ayarlar > Yardım > Tanıtımı izle.

## 25 Aralık — Yükleme hızı: profil, akış, bahçe
- Her sayfa önce son bilinen hâliyle açılır, yenisi arkadan iner. Son görülen profiller, bahçeler, pasaportlar ve akış cihazda küçük bir depoda durur (friends.js, DEPO); hesaba özeldir, çıkışta silinir.
- Akış beşer beşer iner, aşağı kaydırdıkça devamı gelir. Eskiden fotoğraflı 20 gönderinin hepsi beklenirdi. Değişmeyen kart yeniden çizilmez, sayfa kapalıyken akış ve mesaj listesi hiç çizilmez.
- Profilin bilgileri gönderilerini beklemez. Arkadaş bahçeleri listesinde satırlar geldikçe açılır.
- Açılışta mesaj dinleyicileri arkadaş arkadaş, sırayla açılır; kullanıcının açtığı sayfa yüklenirken bekler (msgSira, onde).
- Açılışta sunucu 900 milisaniyede yanıt vermezse cihazdaki kayıtla girilir, güncel sürüm arkadan gelir (app.js, pull).
- sw.js: ?v= taşıyan dosyalar önbellekteyse ağa sorulmaz. Eskiden her açılışta yüzden fazla istek gidiyordu. Sayfa 2,5 saniyede gelmezse önbellekten açılır.

## 25 Aralık — Hesap değiştirme ve gece ışıkları
- Çıkış yapınca sayfa yenilenir. Eskiden SP bakiyesi, kuşanılan çerçeve, tema, rozet ve unvan bellekte kalıp sonraki hesapta görünüyordu; yeni hesabın ödülleri de bu yüzden alınamıyordu (sp.js, spSifirla).
- Asistan ayarları (ad, üslup, "hakkında") artık hesaba özel; eskiden cihazdaki bütün hesaplar aynı ayarı görüyordu.
- Köyün ve dağ evinin ışıkları bütün gece açık. Eskiden 00.30 ile 06.30 arasında sönüyordu (kis.js, lamp).
- "Profili Düzenle" yazısı ortalandı.

## 25 Aralık — İlk açılıştaki tanıtım baştan: "Studora'da bir gün"
- Eski mor açılış, 15 adımlık tur ve Keşif turu silindi (tour.js, tour.css). Yerine tanitim.js ve tanitim.css geldi.
- Ana ekrandaki kış vadisi tam ekran açılır ve içinden bir gün geçer: şafak, sabah, öğle, ikindi, akşam, gece, şimdi. Her saat Studora'nın bir özelliğini gösterir, sonunda manzara kesilmeden ana ekrana dönüşür. Dokunarak, kaydırarak, tekerlekle ya da ok tuşlarıyla ilerler; "Geç" her adımda durur.
- Manzarayı vadi.js çizer (kisVadi.film). Görseller yeni kayıt formunun ikinci adımında arkada inmeye başlar. WebGL yoksa, tablette ve görseller altı saniyede inmezse sahne.js'in düz çizimi kullanılır.
- Müzik, haftalık özetteki Vivaldi "Kış" (snd/ozet-kis-*). "Başlat"a dokununca girer, sağ üstten susar.
- Yalnızca yeni hesaplara kendiliğinden açılır. Herkes Ayarlar > Yardım > "Tanıtımı izle" ile açabilir. Herkese bir kez göstermek için tanitim.js'te SURUM ve ESIK 5 yapılır.
- Keşif turunun +100 SP ödülü tanıtımı sonuna kadar izleyene verilir; eski turda alan ikinci kez alamaz.

## 24 Aralık — "YKS'ye kalan" sayfası kaldırıldı
- #sayac sayfası (geri sayım, kalan konular listesi) silindi; eski bağlantılar ana sayfaya düşer. Sınav tarihi Ayarlar'da, kalan konular Ders Defteri'nde.
- Ana sayfadaki gün sayısı artık bir şey açmaz, dokunuşu manzara alır. Tarih girilmemişse "Tarih seç" Ayarlar'ı açar.

## 24 Aralık — Vadi baştan: köy, çamlar, dağlar
- Karşı kıyıda köy: balkonlu dağ evi, saatli taş kilise, camlı üçgen ev, iki küçük ev, süslü çam, fenerler, kuyu, kızak, iskele ve kayık.
- Çamlar, dağların kaya dokusu ve kar yeniden modellendi; büyük eve çatı penceresi ve çam dalı süsleri eklendi.
- vadi.js: köyün bacalarından da duman çıkar (koyb), köyün renkleri gece de görünür.

## 24 Aralık — Yeni kış vadisi: bilgisayar ve telefon
- Sahne baştan çizildi: camlı dağ evi, iskele, karşı kıyıda ışıklı iki ev ve kilise. Bilgisayar img/vadi, telefon (700 pikselden dar) img/vadi-tel kullanır; ikisini de vadi.js çizer.
- Dokununca: ev, köy ve ışıklı çam yanıp söner; suda halka yayılır; çamdan kar dökülür; gece yıldız kayar, gündüz kuşlar geçer. Neye dokunulduğu yer.png'den okunur. Işıklar gün dönünce yine saate uyar.
- Telefonda su ve bulut 15, kar 30 kare. Yavaş cihazda manzara durur, yalnızca kar yağar. WebGL yoksa telefonda eski çizim (sahne.js) kalır.
- Telefonda eski görünüme dönmek için index.html'de vadi.js satırını yalnızca window.PC iken yüklemek yeter.

## 24 Aralık — Bilgisayar: net manzara ve ince sol menü
- Vadi görselleri 3200 piksel; gürültü temizlerken doku korunuyor, vadi.js küçültürken kenarları netleştiriyor. Ev, çamlar ve su artık bulanık değil.
- Sol cam menü 84'ten 56 piksele indi, yalnızca simge var; fareyle üstüne gelince adı çıkar (sivi.css).
- Açık temada ana sayfadaki sarı vurgu yazıları koyu yeşil oldu, okunuyor (--an-hot).

## 24 Aralık — Bilgisayar ana sayfası: yeni 3B vadi ve özet kartları
- vadi.js: ekranın yaklaşık üçte birini kaplayan geniş vadi (WebGL2). Görsel Blender'da çizildi, her ışık yönü ayrı katman: img/vadi/*.webp. Işık, güneş, ay ve yıldızlar gerçek saate göre değişir. WebGL açılmazsa kis.js'teki eski vadiye döner.
- ozet.js: "Bugünkü program", "Bu hafta", "Arkadaşların bugün" kartları ve tek satırlık Asistan kutusu. Yalnızca bilgisayarda yüklenir.
- 1100 piksel ve üstünde Çalışma ile Sosyal yan yana durur, sekme yoktur (anasayfa-mobil.js, ikili).
- Düzeltme: serisi olmayan hesapta Başla düğmesi boydan boya uzuyordu.

## 24 Aralık — Bilgisayar: telefonla aynı tasarım
- Bilgisayar da artık anasayfa-mobil.js ve sivi.js'i kullanır. index.html başında KIS yerine PC işaretlenir; eski görünüme dönmek için KIS=true ve data-kis yazmak yeter (kis.css, anasayfa.js, anasayfa.css duruyor).
- Ana sayfada kenardan kenara kış vadisi: kis.js "genis" düzeni. Güneş ve ay gerçek saate göre yürür, gün sayısı dağların üstünde kalır (--sirt). 1100 pikselden dar pencerede telefonun çizimi görünür.
- Menü solda sıvı cam: sivi.css, kenar bükülmesi cam.js (Chrome ve Edge; ötekilerde bulanıklık).

## 24 Aralık — Haftalık program: ders penceresi
- Hazır süre düğmeleri kalktı. Süre çubukla ya da - ve + ile 5'er dakika ayarlanır (basılı tutunca hızlanır); bitiş saati yazılarak dakikası dakikasına verilebilir.
- Çakışmada hangi ders olduğu yazılır, önünde yer varsa tek dokunuşla sığdırılır.
- Saatler, konu ve ders tek listede toplandı. Ders eklerkenki süre de 5'er dakika değişir (2 saatten sonra 15).

## 24 Aralık — Studora Asistan: "desteklenmiyor" düzeltmesi
- Model değişikliği farklı biçimde yazınca "Bu öneri desteklenmiyor" çıkıyordu. Artık farklı yazımlar da anlaşılır (duzelt, isCikar); yine anlaşılmazsa bir kez kendiliğinden düzelttirilir.
- Yeni iş: program_kaydir. "Yemeğe çıkıyorum, kalan dersleri 1 saat ileri al" tek adımda yapılır.
- Aynı yanıtta birkaç ders taşınırken yanlış dersin yakalanması önlendi.

## 24 Aralık — Studora Asistan: hak bitince kendi anahtarı
- Önce ortak hak kullanılır. Bitince, öğrenci kendi Groq anahtarını eklediyse aynı soru onunla yanıtlanır; hak yenilenince (kişisel hak gece 00:00, ortak yoğunluk 10 dakika sonra) kendiliğinden ortak hakka dönülür.
- Anahtar eklenmemişse uyarıda "Kendi anahtarımı ekle" çıkar; eklenince bekleyen soru kendiliğinden sorulur. Ayarlardan kaldırılabilir.
- Daha önce kendi anahtarını eklemiş olanlar da artık önce ortak hakkı kullanır.

## 24 Aralık — Studora Asistan: anahtarsız
- Ortak sunucu bağlandı (asistan-bag.js, SUNUCU). Kimse Groq anahtarı almaz; ilk girişte yalnızca 18 yaş onayı sorulur. Kendi anahtarını eklemiş olanlar onunla devam eder. SUNUCU boşaltılırsa eski hâline döner.

## 24 Aralık — Studora Asistan: siteyi değiştirebiliyor
- Adı "Studora Asistan" oldu. Telefonun alt menüsünde yer dar olduğu için kısa adı (Asistan) durur.
- Öğrenci isteyince kendisi yapar: haftalık programa ekleme, silme, taşıma, baştan hazırlama; bugünün görevleri; konu durumu; günlük hedef, sınav tarihi, hedef net; çalışma, soru ve not ekleme (asistan.js, ISLER). Yaptıkları listelenir, "Geri al" yalnızca o değişikliği eski hâline döndürür.
- Not silme/değiştirme, çalışma kaydı silme ve fotoğraflı mesajdan gelen işler önce "Yapayım mı?" diye sorar. Dolu saate ders koymaz. Hesap, arkadaşlar, mesajlar, denemeler ve temaya dokunamaz.
- Ortak Groq anahtarı hazırlığı: sunucu/asistan-worker.js Cloudflare Worker olarak kurulur, anahtar orada GROQ_KEY adıyla gizli durur. Yalnızca giriş yapmış Studora kullanıcısını kabul eder, kişi başı günde 20 soru. asistan-bag.js'teki SUNUCU boşken kimse etkilenmez: herkes kendi anahtarını ekler. Adres yazılınca anahtar istenmez, yalnızca 18 yaş onayı sorulur.
- Hedef netler özete yanlış alandan (S.gt) okunuyordu, düzeltildi (S.ht).

## 24 Aralık — Asistan: yalnızca Groq
- Öteki bütün yollar silindi: OpenRouter, kendi hesabıyla sorma (Claude, ChatGPT, Gemini), API anahtarları, karşılaştırma penceresi. Eskiden bunlarla bağlanan cihazda bağlantı silinir, Groq ekranı açılır; sohbetler kalır.
- Groq'un şartları 18 yaş ister; 18'den küçükler Asistan'ı kullanamaz.
- Aşağıdaki iki bölümde öteki AI'lar için yazılanlar artık geçerli değil.

## 24 Aralık — Asistan: hızlı ve ücretsiz
- İlk açılışta AI seçimi yok: doğrudan Groq kurulur (groqAc). Ortak anahtar konmadı, çünkü sitenin kodu herkese açık ve günlük sınır hesap başına. Öteki AI'lar ayarlardaki "Değiştir"de; bağlı olanlar olduğu gibi çalışır.
- "Hesabım yok" artık iki ücretsiz servis sunar: Groq (hızlı, model başına günde 100 soru, anahtar bir kez yapıştırılır) ve OpenRouter (tek tıkla, günde 50).
- OpenRouter'da "Ücretsiz" rastgele model seçmiyor: önce Nemotron 3.5 Super VL, doluysa Nemotron 3 Nano Omni, en son OpenRouter'ın kendi seçimi (asistan-bag.js, UCR). 12 saniye ses çıkmazsa da sıradakine geçilir. Groq'ta sıra GQ listesinde.
- Ücretsiz modellerde düşünme kısa tutulur. Sürekli dolu, çok küçük ya da kod için olan ücretsiz modeller yalnızca aramada çıkar.

## 24 Aralık — Asistan: herkes kendi AI'ıyla
- Yeni sayfa: #asistan (asistan.js, asistan-bag.js, asistan.css). Herkese açık. Kaldırmak için index.html'deki üç satırı çıkarmak yeter: menü eski hâline döner, Defter alttaki yerine gelir.
- Telefonda alt menü kalabalık olmasın diye Asistan, Defter'in yerini aldı. Defter ana sayfadaki "Ders Defteri" satırından açılır; bu satır "Düzenle"den gizlenemez, önceden gizleyende de görünür (home.js, hep). Konular sayfasına "Ana Sayfa" geri düğmesi geldi, Defter açıkken menüde Ana yanar (app.js, navOf). Bilgisayarda ve menüsü solda duran geniş dokunmatik ekranda Defter yerinde, Asistan Mesajlar'ın altında.
- Asistan açıkken telefonda alt menü aşağı çekilir, geri okuyla dönülür.
- Asistan'ın simgesi menüdeki öteki simgelerle aynı çizgide sade bir yıldız (app.js, IC.asistan). Sayfanın içinde Studora logosu durur.
- Öğrenci önce AI'ını seçer (ChatGPT, Claude, Gemini, başka biri ya da "Hesabım yok"). Sonraki pencere iki yolu yan yana anlatır: her soruda ne yapılıyor, ücreti, başlamak için ne gerekiyor, kime uygun. Üstteki küçük çizim yolu üç kez oynatır, dokununca baştan başlar; azaltılmış harekette son karede durur.
- Kendi hesabınla: Claude Pro ve ChatGPT Plus üyelikleri başka sitelere bağlanamıyor. Bu yüzden soru öğrencinin kendi hesabında açılır, yanıt kopyalanıp geri yapıştırılır. Anahtar ve ek ücret yok, Studora hiçbir servise istek atmaz. Claude ve ChatGPT'de metin adresle kutuya yazılır (en çok 8000 karakter, Windows uygulamasında 1900), ötekilerde panodan yapıştırılır.
- Studora'nın içinde: OpenRouter hesabı tek tıkla bağlanır (PKCE, ücretsiz modellerle günde 50 mesaj ya da kullandıkça öde) ya da kendi API anahtarı girilir (OpenAI, Anthropic, OpenAI uyumlu adres). Anahtar şifreli olarak yalnızca o cihazda durur, çıkışta silinir. Bu yol 18 yaş onayı ister.
- Asistan her soruyla öğrencinin özetini alır: süreler, konular, tekrarlar, soru ve deneme sonuçları, haftalık program. Neyin gideceği ayarlardan kapatılabilir. Ad, arkadaşlar ve mesajlar hiç gitmez.
- Yanıttaki öneriler düğmeli karta döner: programa ders ekleme (dolu saatler işaretli, geri alınabilir), test, bilgi kartı, not, sayaç. Hiçbiri kendiliğinden uygulanmaz. Yanıt HTML olarak basılmaz, dış resim yüklenmez.
- Haftalık programın ⋯ menüsüne "Boşlukları Asistan doldursun", açık konuya "Asistana sor" eklendi. AI henüz seçilmemişse istek bekler, seçilince kendiliğinden sorulur.
- Android ve Windows uygulaması dış siteleri tarayıcıda açtığı için OpenRouter dönüşü uygulamaya gelmez; orada tek tık yerine anahtar yapıştırma adımları çıkar.
- Yenilikler listesi bu sürüme göre yazıldı, sürüm 2.3 oldu (ayarlar.js): ana sayfada bir kez "Studora güncellendi" çıkar.
- Matematik yazımı için KaTeX 0.16.47 (fonts/katex, MIT) eklendi; yalnızca asistan açılınca iner. Klasör fonts altında, çünkü Windows paketleyicisi yalnızca bilinen klasörleri alıyor.
- Sohbetler yalnızca o cihazda durur, Firebase'e yazılmaz.

## 24 Aralık — Haftalık program: kareler yerine gün sütunları
- Sayfa baştan yapıldı (haftalik.js, yeni dosya haftalik.css). Eski kare ızgaranın ve alttaki tepsinin stilleri tasarim.css'ten silindi. Kayıt biçimi aynı: kurulu programlar olduğu gibi açılır.
- Telefonda bugün geniş açılır, dersler tam adıyla okunur; diğer altı gün renkli ince şerit olarak yanında durur. Başka güne dokununca ya da yana kaydırınca o gün açılır. Üstteki düğme yedi günü eşit gösterir, seçim hatırlanır.
- Ders eklemek: boş bir saate dokun, alttan dersi seç; işaret sıradaki boş saate geçer, "Bitti" diyene kadar arka arkaya eklenir. Mola süresi aynı panelde sorulur.
- Bilgisayarda yedi gün yan yana, dersler sağda. Sürükle ya da derse tıkla, sonra saate tıkla; bloğun alt kenarından çekince süre değişir.
- Taşırken blok boş yere yapışır, dolu yere bırakılmaz. Alttaki "Silmek için bırak" alanı yalnızca taşırken çıkar.
- Çalışılan süre bloğun üstünde görünür: soluk planlandı, dolu çalışıldı. Süre kayıtlardan gelir, aynı dersin bloklarına sırayla dağıtılır.
- Şu anki ders çerçevelenir ve üstünde başlat düğmesi olur. Programda seçilen konu artık sayaca da geçiyor (startTimer, S.rt); sayaç yenilenince bu bağlantı kopmuştu.
- Düzenleme penceresinde başlangıç, bitiş, süre, konu ve birden çok gün aynı yerde. Gün kopyalama, görünen saatler ve temizleme ⋯ menüsünde.
- Yazılar sütunun enine göre sığdırılır: dar ekranda uzun ad kısasıyla yazılır, başlat düğmesi köşeye iner.
- Hareket: sütun açılırken yalnızca enler ve katmanların görünürlüğü değişir (dört katman: şerit, kart, uzun yazı, kısa yazı). Azaltılmış harekette geçiş yok.
- Tanıtım turundaki haftalık adım telefon ve bilgisayar için ayrı yazıldı (tour.js).
- app.js, dvAuto: pencere boyu bir kez değişince (büyütme, tableti çevirme) düzen bir adım geriden geliyordu; genişlik artık doğrudan okunuyor.

## 24 Aralık — Sayaç: tema sayfanın sahnesi oldu
- Temalara dokunulmadı: yedi temanın adı, resmi, videosu ve kodu aynı (timerthemes.js ve themes/focus değişmedi). Yalnızca artık küçük bir kartta değil, sayfanın üstünde kenardan kenara duruyor. Telefonda Kütüphane videosu alttan hizalanır ki uyuyan kedi görünsün.
- Yeni dosya: sayac.css. Sayfanın düzeni sayacsade.js'te; eski dosyalardaki sayaç yerleşim kuralları silindi.
- Sahnenin üstünde üç düğme: Tema, tam ekran, ⋯. "Tip 1 / Tip 2" Tema penceresine taşındı, adları "Daireli" ve "Yatay" oldu; seçince pencere kapanır, saat yerinde dönüşür. Geniş ekranda yedi tema tek bakışta görünür.
- Bitir ve Kaydet, Duraklat ve mola tek satırda. Sayaç başlayınca, mola verince ya da tip değişince altındaki sayfa kaymaz; Başlat yerinde Bitir'e dönüşür. Mola paneli açılınca diğer iki düğme onunla birlikte kapanır. Moladayken halkanın içinde "Moladasın" yazar.
- Duraklat ve mola her temada aynı koyu camda: açık renkli sahnelerde de okunur. Halkadaki ders adının ve "Moladasın" yazısının gölgesi bu yüzden güçlendirildi (bilgisayarda Sakura'nın karlı dağı tam arkalarına geliyordu).
- Altta tek liste: ortam sesleri, çalışma modu, çalışma odası, Studora Airlines. Üstteki "Ekle" ve kulaklık düğmeleri kalktı; aynı işler "Süre ekle" ve ortam sesleri satırında.
- Ders seçici aynı. Kayıtlar yine başlığa dokununca açılır; açılınca sayfa da kayar, liste menünün altında kalmaz.
- Panel sahneyi tümüyle örtünce video durur. Başka sayfadan dönünce sayaç hep üstten başlar.
- Odadaki "Sayacım" penceresi aynı düğmeleri kullanır. Yüzen pencere açıkken sahnenin yerinde tek satır kalır.
- Tanıtım turundaki sayaç adımları yeni düzene göre yazıldı; kaldırılmış olan geri sayım topuzundan artık söz etmiyor.
- Windows uygulaması: paketleyici (windows/bundle.py) sayacsade.js, tfloat.js, ses.js ve air/connect.js içindeki bazı satırları birebir arar. İlk gönderimde bunlar değiştiği için Windows sürümü derlenemedi; satırlar geri kondu, kodda yanlarına not düşüldü. Tip düğmeleri pencere kapalıyken de sayfada (gizli) durur, uygulama onlara oradan ulaşır.
- Düğmelerin geçiş hareketi süresi dolunca elle kaldırılır: sayaç ayrı pencereye alınıp geri getirilince "Duraklat" görünmez kalabiliyordu.

## 23 Aralık — Arkadaşlar: sade kişi listesi
- Sayfa baştan yapıldı (arkadas.js, arkadas.css). Büyük istatistik kartları kalktı; satırda yalnızca fotoğraf, ad ve "Mesaj" var, liste alfabetik.
- Kişiye dokununca doğrudan normal profili açılır. Profilden ya da sohbetten dönünce liste kaldığın yerde ve aynı aramayla durur.
- Üstteki kutu arkadaşlarında arar. Yazılan kullanıcı adı listede yoksa altında "İstek gönder" çıkar; Enter istek göndermez.
- İstekler listenin başında tek satırda toplandı: üst üste iki fotoğraf, "Ecem + 3 diğer", bakmadığın istek varsa nokta. Dokununca yeni #istekler sayfası açılır: gelenlerde Kabul et / Reddet, altında gönderdiklerin.
- "Sana arkadaşlık isteği gönderdi" bildirimi doğrudan bu sayfayı açar. Listenin sonuna davet bağlantısı kondu.
- "Arkadaşlıktan çıkar" profildeki ⋯ menüsüne taşındı (profile.js), onay sorusu aynı.
- Zemin düz; duvar kâğıdı bu sayfada görünmez. Fotoğrafı olmayanların harfi kendi renginde.
- frAdd() artık adı dışarıdan alıyor ve sonucu bildiriyor; eski arkadaş kartının kodu ve stilleri silindi. Veri biçimi ve kurallar değişmedi.
- Ana sayfadaki satır "Süreleri karşılaştır" yerine arkadaş sayısını yazar.

## 23 Aralık — Ders Defteri › Konular: ayraç ve kenar çizgisi
- Ders seçiciye dokunulmadı. Altındaki iki bölüm yeniden tasarlandı (konular.js, konular.css). Kayıt biçimi değişmedi.
- Ayraç: üstte kaldığın konu, "Çalış" ve "Konuyu aç" düğmeleri; altında her konu için bir kare, biten konu sayısı ve sınavdaki karşılığı. Ders adı ve yüzde seçicide yazdığı için tekrar edilmiyor. Sayfadayken başka konulara dokunmak ayracı değiştirmez; ayraçtaki konu bitince sıradakine geçer.
- Konular: kareler müfredat sırasında kenar çizgisiyle bağlanır, bitirdikçe çizgi dolar. Biten konu tek satır; sürende alt konu ve doğruluk, başlanmayanda sınavdaki soru sayısı yazar.
- Konu açılınca: alt konular, yıllara göre sınavdaki soru sayısı, kendi doğruluğun, çalış / soru ekle / kart çıkar / yıldızla.
- Arama düğmeyle açılır, yıldızlılar sıralama menüsünde, durum süzgeci tek satır.
- Bilgisayarda iki sütun: solda ayraç (kaydırınca yerinde kalır), sağda konular.
- Hareket: konu açılıp kapanırken alttaki satırlar, ok ve zemin birlikte başlar, birlikte durur; işaretleyince liste zıplamaz. Liste her dokunuşta baştan kurulmaz, yalnızca değişen satır yerinde yazılır.

## 23 Aralık — Ders Defteri › Konular: Sorular ile aynı dil
- Yeni dosyalar: konular.js, konular.css. Konular çizimi app.js'ten çıktı (render() yalnızca konuCiz()'i çağırır).
- Ders seçici eskisi gibi: "Ders seç" açılır kutusu, TYT/AYT sekmeleri ve ders karoları. defter.js'teki kod konular.js'e taşındı, gizli #chips şeridi kalktı.
- Ders özeti: çubuktaki her parça bir konu, genişliği sınavdaki ağırlığı (2018–2026). "Bitenler sınavdaki 40 sorunun yaklaşık 29'u" gibi yazar. Altında sıradaki konu önerisi: önce süren, yoksa başlanmamışlar içinde en çok çıkan.
- Kareler müfredat numarasını taşır; dokununca çalışılıyor, bitti, boş sırasıyla döner. Konunun soru doğruluğu satırda görünür, dokununca analizi açılır.
- Sıralama: müfredat, sınavda en çok çıkan, sorularda en zayıf. Arama başka derslerdeki konuyu da bulur. Zamanı gelen tekrar satırda yazar.
- Açılan bölümde alt konular ve kısayollar: çalış, soru ekle, soru analizi, kart çıkar.
- İşaret, yıldız, alt konu ve eklenen konu kayıtları aynı yerde; veri biçimi değişmedi.

## 23 Aralık — Ders Defteri › Sorular: baştan tasarım
- Sayfa optik form gibi okunur: yuvarlak bir soru, kare bir konu (soru.js, soru.css). Kayıt biçimi aynı; yalnızca isteğe bağlı `m` (dakika) eklendi.
- Giriş: soru sayısını seç, yanlışına bir, boşuna iki kez dokun. Son kullanılan ders ve konular tek dokunuş; seçicide ders ve konu araması var. Geçmiş güne kayıt, süre, kaydı düzenleme, kaydı ve silmeyi geri alma eklendi.
- "Önce bunları çöz": konunun son 60 sorusu, 2018–2026 sınav dağılımıyla (dagilim.js) çarpılır; en çok net getirecek konu üstte. KPSS'de konu dağılımı olmadığı için dersin soru sayısı kullanılır ve net tahmini gösterilmez.
- Gidişat: 7 gün / 30 gün / 3 ay / tümü; soru, doğruluk ve net, önceki dönemle karşılaştırmalı. "Öne çıkanlar" yalnızca şansla açıklanması zor değişimleri söyler. Ders ve konu sayfalarında son testler, haftalık gidiş ve hiç soru çözülmemiş konular.
- Hesaplar ayrı dosyada (soru-analiz.js), testleri `node --test tests/soru-analiz.test.cjs`.
- "Sayaçla çöz" ile başlayan oturum bitince form o konu ve süreyle açılır.
- Düzeltmeler: iki cihaz aynı anda açıkken son eklenen soru kaydı kaybolabiliyordu; sayfa yavaş yüklenince #soru adresi ana ekrana düşebiliyordu.

## 23 Aralık — Haftalık özet: baştan tasarım
- Yeni özet (wrapped.js) logodaki kızıl pandanın hikâyesi: çizgili kuyruğu sayfadan sayfaya uzanıp grafiklere dönüşüyor (günler, saat halkası, "1", dağa tırmanış, arkadaş sıralaması). Kamera kuyruğu izler; yazılar ve çizimler birlikte gelir, birlikte durur.
- Telefon, tablet ve bilgisayar için yerleşim ekranın oranına göre ayrı kurulur; yan tutulan telefonda da çalışır.
- Sekiz çalışma kişiliğinin her birine ayrı panda (uyku şapkası, kulaklık, kayak gözlüğü, taç…). Paylaşım kartı da aynı pandayla, üç renkte.
- Müzik: Vivaldi'nin Kış'ı (snd/ozet-kis-temel.mp3, snd/ozet-kis-doruk.mp3), CC0 enstrüman kayıtlarıyla düzenlendi. Açık başlar, üstteki düğmeyle susar, seçim cihazda hatırlanır. Yalnızca özet açılınca iner.
- Düzeltmeler: tekrar sayısı hep 0 görünüyordu; verimli saatler artık sayacın dakika kaydından (S.hb) hesaplanıyor; "50'si, 3'ü" gibi ekler doğru yazılıyor.

## 22 Aralık — Kartlık: anahtar kelimeyi yazmak yeterli
- Yazılı cevap artık karttaki metinle harfi harfine karşılaştırılmıyor (cevap.js). Parantez içi, genel kelimeler ("savaş", "kanun"), soruda zaten geçen kelimeler ve uzun tanımların ayrıntısı eksik kalabilir; harf büyüklüğü, noktalama, çekim eki ve tek harflik yazım hatası sorun olmaz.
- Sayılar, formüller, zıt anlamlı kelimeler (olumlu/olumsuz), listedeki maddeler ve setteki başka bir kartın cevabı esnetilmez.
- Kısa yanıt kabul edilince "Karttaki tam cevap" görünür; "Tekrar sor" ile geri alınabilir. Reddedilince "Doğru kabul et" eskisi gibi durur.
- İpucuyla doğru yazınca ekran artık "Doğru" der; kart yine bir kez daha sorulur. İpucu, "(sulamak)" gibi kelimelerde parantez yerine ilk harfi gösterir.

## 22 Aralık — Telefon ve tablet: yeni ana ekran ve sıvı menü
- Yalnızca telefon ve tablette (window.KIS yokken). Bilgisayarda kış vadisi ve soldaki menü olduğu gibi kaldı.
- Ana ekran: saate göre değişen dağ manzarası, dağın arkasında kalan gün, bugünkü süre ve son 7 günü gösteren çamlar (anasayfa-mobil.js, anasayfa-mobil.css, sahne.js).
- Menüdeki ve Çalışma / Sosyal sekmelerindeki hap parmağı izler, basınca büyür, yaylanarak yerine oturur (sivi.js, sivi.css).
- index.html'de iki ana ekran düzeni var; cihaza ait olmayan açılışta kaldırılır. Ortak CSS dosyalarında [data-kis] bilgisayarı, :not([data-kis]) telefonu ayırır.
- winter.js ve winter.css kaldırıldı (yerini manzara aldı).

## 22 Aralık — Bilgisayarda kış vadisi: Bugün, geri sayım ve "Bugün senin için"
- Yalnızca bilgisayarda (fare ve gerçek ekran). Telefon ve tablette kartlar, öneriler ve inen dosyalar olduğu gibi kaldı. Ayrım index.html başında: window.KIS ve html[data-kis].
- "Bugün" ve geri sayım kartları baştan tasarlandı: ikisi aynı karlı vadiye bakan iki pencere (kis.js, kis.css, img/kis.webp). Telefonda winter.js, winter.css ve snow.js çalışmaya devam eder.
- Gün döngüsü kesintisiz: Güneş'in ve Ay'ın gerçek yüksekliği hesaplanır; gökyüzü, dağlardaki ışık, gölgeler ve sis dakikada bir ona göre çizilir. Akşam kulübenin ışığı yanar, gece yıldızlar ve hafif kuzey ışığı çıkar, Ay gerçek evresindedir.
- Son 7 gün çubuk yerine ağaç: boyu o günkü süre, soluk ağaç bugünün hedefi, yıldız hedefi tutan gün. Ağacın üstüne gelince o günün süresi yazar.
- "Bugün senin için": üç öneri yan yana ve kısa metinli; geniş ekranda ilk öneride "Başlat" gibi bir düğme çıkar. Programındaki şu anki dersin sayacı doğrudan buradan başlar.
- Düzeltmeler (bilgisayar): davet kartı görünürken veri yenilenince iki kart davet kutusunun içine kayıyordu (home.js). "İyi günler" selamında İ'nin noktası kesiliyordu. Sınav günü çıkan "Sınava bugün kaldı" yazısı düzeltildi.

## 20 Aralık — Airlines: akıcı harita ve tanıtım
- Rota seçince sayfa başa atlamıyor, harita yakınlaştırması ve konumu korunuyor; dokunulmamış görünüm yeni rotaya yumuşakça geçiyor.
- Kaydırma, haritanın kenar payıyla önceden çizilmiş görüntüsüyle yapılıyor; İstanbul gibi yoğun yerlerde takılma büyük ölçüde gitti. Durunca tam çözünürlükte yeniden çizilir.
- Şehir adları ekrandan çıkana kadar yerinde kalıyor; kaydırırken mevcut adlar yenilerine yer kaptırmıyor.
- Studora Airlines tanıtımı (airintro.js): yalnızca Airlines'tan önce açılmış hesaplara, tanıtım turundan sonra bir kez. Yeni kayıtlar görmez.

## 20 Aralık — Airlines harita düzeltmesi
- Yakınlaştırınca ve kaydırırken çıkan siyah kareler/kesikler giderildi (ekran dışındaki kara poligonları köşede yanlış kısaltılıyordu).
- Kaydırma sırasında ayrıntı düşmüyor: aynı kıyı detayı, yollar ve indirilmiş sokak katmanları hareket ederken de çiziliyor.
- Bir sonraki ayrıntı katmanı ihtiyaç duyulmadan önce indiriliyor; sokak katmanı için kenarlardan taşan alan önceden alınıyor, önbellek 42 → 120 parça.

## 17 Aralık — Kütüphane sesi, çarpılar, kaydırma, çoklu fotoğraf
- Yeni ortam sesi: Kütüphane (snd/kutuphane.mp3, 4 dk; sonu başına 4 sn geçişle kaynaştırıldı, ses düzeyi diğerlerine eşitlendi). Yeni ortam: Gece Kütüphanesi (kütüphane + hafif yağmur), listede ilk sırada.
- Ortam sesleri paneli eski hâline döndü; Kendi karışımın listesinde Kütüphane'nin de düzey çubuğu var.
- Kütüphane ortamları: Gece Kütüphanesi (yağmur), Okuma Salonu (kahverengi gürültü), Şömineli Kütüphane, Orman Kütüphanesi, Sahil Kütüphanesi. Kütüphane kapağı diğer kapaklarla aynı sade çizim tarzında; karışım kapakları da diğerleri gibi çapraz geçişli (snd/art/kutuphane, m9–m13).
- Çarpılar: metinle yazılan × / ✕ işaretleri her yerde ortalanmış tek tip simgeye çevrildi (carpi.js). Haftalık özet kartındaki çarpı artık kartın içinde ve ortalı.
- Sayfalar arası kaydırma (Ders Defteri, Gelişim, Hedef ve Plan): kısa ve hızlı bir fiske de geçiriyor, eşik ekranın %22'si; yön daha erken algılanıyor; tarayıcı hareketi yarıda kendine almıyor (touch-action), sayfa ortada takılıp geri dönmüyor.
- Sohbet, grup ve çalışma odası: galeriden aynı anda 20 fotoğrafa kadar seçilebiliyor. Fotoğraflar yazı kutusunun üstünde sıralanır, tek tek kaldırılabilir; ilk fotoğraf yazıyla, diğerleri sırayla ayrı mesaj olarak gider. Kural değişikliği yok.

## 15 Aralık — Ayarlar kategorileri
- Ayarlar kategori düzeni denendi ve isteğe göre geri alındı (eski sıralama).
- Tur sürümü 2: eski turu görmüş olanlar dahil herkes ve yeni kayıt olan her kullanıcı, ilk açılışta "Kısa bir tur yapalım mı?" teklifini bir kez alır.

## 15 Aralık — Mitik mağaza serisi
- Yeni "Mitik" nadirlik (20.000 SP ve üstü, akan gökkuşağı kenarlı kart).
- Güneş Tacı çerçeve 20.000 · Kuzey Işıkları Balon 35.000 · Nebula İmparatorluğu profil teması 50.000 · "♛ Efsane ♛" unvanı 50.000.
- Sisli Orman ve Nebula İmparatorluğu temaları gerçek illüstrasyon oldu (img/th-orman.svg: katmanlı sisli çam ormanı ve güneş ışığı; img/th-nebula.svg: dokulu gaz bulutları, toz şeritleri, parlak çekirdek, halkalı altın gezegen).
- firestore.rules priceMap'e fiyatlar eklendi (fr10, ch14, th10, ti9) — Firebase konsolunda kurallar yayınlanınca satın alınabilir.

## 15 Aralık — tur 2
- Açılış: "Studora’da seni neler bekliyor?" vitrini (özellik baloncukları) ve "Kısa bir tur yapalım mı?" sorusu; kayıtlı kullanıcıda kendi sayılarıyla.
- Tur kartındaki Geç / geri düğmeleri taşmıyor; parmak animasyonu her adımda bir kez oynar.
- Keşif turu (ikinci tur, 14 adım): Çalışma Odası, odalar, arkadaşlar, günlük sıralama, mesajlar, akış, flashcard, bahçe, tekrar, notlar, SP, envanter, rozetler, profil. Ana turun sonunda teklif edilir; Ayarlar > Yardım > Keşif turu.
- Keşif turunu bitirene bir kez +100 SP (anahtar course:tour; Firestore kuralları ikinci kez yazılmasına izin vermez). SP geçmişinde "Keşif turu ödülü".

## 15 Aralık — tanıtım turu
- Gerçek arayüzün üstünde gezen tur: sayfaları açar, ilgili yeri ışıkla gösterir, parmak animasyonuyla (dokun, kaydır, topuzu çevir, sürükle) nasıl yapılacağını canlandırır. 15 adım; 3'ünde sıra kullanıcıda (Sorular'a geç, Haftalık'a dokun, dişliye dokun).
- Başta kişisel açılış (çalışılan saat, biten konu, çözülen soru sayıları yukarı sayar), sonda "Hazırsın" kapanışı ve "Sayacı aç".
- Güncellemeden sonra her hesaba bir kez gösterilir (cihaz fark etmez); Ayarlar > Yardım > Tanıtım turunu izle ile yeniden oynatılır. Turda hiçbir veri değişmez. Esc / Geç ile çıkılır, ← → ile gezilir.
- "Bugün senin için" mini kart: ince başlık satırında +N, Soru ekle ve Deneme ekle simgeleri; altında tek satırlık öneri (yükseklik ~200 → 90 px).

## 15 Aralık — sadeleştirme 2
- Ana ekran: bölümler iki başlıkta (Çalışma · Sosyal ve kişisel). Bölünmüş Bugün kartı bilgisayarda da. "Bugün senin için"den Paragraf kalktı.
- Seri: Bugün kartından kalktı; sınav geri sayımı kartının sağında karlı seri rozeti.
- Alt menü 6 öğe: Ayarlar, Profil'in sağ üstündeki dişliden açılıyor.
- Günlük Sıralama: "Çalışma süresi | Soru" anahtarı; soru sıralaması buraya taşındı ve günlük oldu.
- Sayaç: Toplam çalışma satırının solunda Tema düğmesi; ⋯'nın altında tam ekran düğmesi.
- Haftalık program: kare saat ızgarası (üstte günler, solda saatler); derse saat ata, süreyi/başlangıcı değiştir, sürükle-taşı, tepsiye bırak-sil, günü kopyala; gün içindeki saat aralığı ayarı; şu an çizgisi; hafif animasyonlu, renkli tema.
- Profil: "Tamamlanan" → "Biten konu".

## 15 Aralık — sadeleştirme paketi
- Ana ekran (telefon): Bugün kartı ikiye bölündü — solda genel ilerleme halkası, sağda bugün + son 7 gün; kısa ve sade. Bilgisayarda kart aynen kaldı.
- Güncelleme bandı ince tek satır; "Bugün senin için" küçük ve sade.
- Son deneme neti ana ekrandan kalktı; genel ilerleme bilgisayarda ince bir çubuk satırı. "Gün serisi" kartı varsayılan kapalı (Ana ekranı düzenle'den açılabilir).
- Bölümler: Ders/Sosyal/Kişisel sekmeleri yerine satırda 3 kart.
- Birleşik sayfalar (kayan anahtar + parmakla kaydırma + yana kayan geçiş): Ders Defteri (Konular · Sorular), Gelişim (Isı Haritası · Denemeler), Hedef ve Plan (Günlük · Haftalık). Alt menüde "Defter".
- Haftalık plan: boş hafta; alttaki tepsiden dersleri ve ekstraları (Paragraf, Mola, Genel, Diğer, Soru çözümü, Deneme, Tekrar, Kitap okuma) sürükle-bırak ya da dokun-yerleştir; bloğa dokununca süre, çoğalt, sil, bugünse "Sayaçta başlat"; blokları günler arasında taşı, tepsiye sürükleyip sil; günü başka günlere kopyala; plan ve gerçekte çalışılan süre yan yana; günlük hedefi bugünün planı yap; "Bugün senin için"de bugünün planı.
- Sayaç: Toplam çalışma ince satır; kayıtlarda son 7 gün + "Tümünü gör".
- Alt menü: Akış solda, Mesajlar sağda.

## 14 Aralık — akşam paketi
- Yüzen sayaç: boyut tutamacı küçük ve şeffaf; site dışı (PiP) tuşu pencereden kaldırıldı; sol üstte "☕ Mola" + ⋯ (5/10/15/20 dk / Süresiz).
- Çalışma odası: uygulamayı/sayfayı kapatan arkadaş "uygulamada değil" görünür; mini oda penceresine kendi sayacın (başlat/duraklat/bitir) eklendi; telefonda mini oda kaldırıldı.
- Mesajlar: listede sohbete basılı tut → sabitle / sil / engelle. Sohbet içindeki menüde yalnızca engelle kaldı.
- "Bugünün tohumu belli" uyarısı kaldırıldı. Galaksi Balon'a özel galaksi görseli. Arkadaşlar başlığı.
- Flashcard: geri al tuşu (Ctrl+Z / Backspace da çalışır), çalışma ekranında ortam sesi ve sayaç tuşları.
- Flashcard sonuç ekranı: "+N kart daha"ya basınca kalan zorlandığın kartlar açılır; kapat (X) tuşu yuvarlak cam tasarım.
- Flashcard bilgisayarda: çalışma/sonuç ekranı artık tüm ekranı kaplıyor, üst çubuk içerikle hizalı (sınıf çakışması düzeltildi).
- Flashcard bitişindeki ekranın yarısını kaplayan pembe/mavi parçalar düzeldi (konfeti yanlış sınıf alıyordu).
- Sayaç 1 saati geçince saat:dakika:saniye gösteriyor (1:40:31); her ekranda ortalı, taşmıyor.
- Mini oda penceresi: yanlışlıkla "Bağla" çıkıyordu; artık Mola · Durdur · ■ var.
- Sayfa yenilenince yüzen sayaç ve site içi mini oda kaldığı yerden açılıyor.
- Yüzen sayaçta mola tek baloncuk: üstte kahve (mola ver / bitir), altta üç çizgi (süre seçimi).
- Flashcard set sayfasında "Kartlar" bölümü açılır/kapanır (kart sayısı yanında, tercih hatırlanır).
- Yenilemede yüzen sayaç / mini oda daha sağlam geri geliyor (açılışta kapanırsa yeniden açılır; yalnızca ✕ ile kapatınca kapalı kalır). Site dışındaysa ilk dokunuşta yeniden dışarı alınır.
- Çalışma odasına her girişte sohbet son mesajdan (en alttan) başlıyor.
- "Bugün senin için" önerilerinin sağında ✕: basınca o öneri bugünlük kalkar, yerine sıradaki gelir.

## 🃏 Flashcard · `flashcard.js`, `flashcard.css`, `fc/` (Pekiştir'in yerine, sıfırdan)
- **Klasör › set › kart.** Klasörlerin emojisi ve rengi var. Konu Takibi'nde bir konuyu açınca "🃏 Bu konudan kart ekle" çıkıyor; kart "Konularım" klasörüne gidiyor.
- **14 tema:**
  - 6 çift yüz: Kıyı, Vadi, Aurora, Ay Denizi, Paris, Kuzey
  - 5 tek yüz: Alacakaranlık, Sis, Işık, Akşam, Kulübe
  - 3 sade: Kağıt, Gece, Adaçayı

  Seçicide her temanın üstünde küçük "Çift yüz / Tek yüz / Sade" etiketi var. Bir sete birden çok tema seçilebiliyor; kartlar sırayla bu temalarla geliyor.
- **Yazı:** görselin üstüne değil, ortada buzlu cam bir plakaya yazılıyor. Plakada ince çift çerçeve ve "— SORU —" etiketi var. Açık görselde plaka açık cam, koyu görselde koyu cam.
- **Çalışma:**
  - Kartı çevirmek için dokun.
  - Sağa kaydır: doğru. Sola: yanlış. Yukarı: boş.
  - Butonlar ve klavye (← → ↑, boşluk) de çalışıyor.
  - Sürüklerken "DOĞRU / YANLIŞ / BOŞ" damgası beliriyor.
- **Tur sonu:**
  - Animasyonla "Şimdi yanlışlara göz atalım" ekranı.
  - Yanlış ve boş kartlar cevaplarıyla tek tek gözden geçiriliyor.
  - Sonuç ekranı: anlama yüzdesi, doğru / yanlış / boş, süre, kart başı süre, önceki tura göre fark. %80 ve üstünde konfeti.
  - "Yanlışları tekrar çalış" düğmesi.
- **Set sayfası:** önizleme, son çalışmalar grafiği, öğrenilme yüzdesi, kart listesi (son cevaba göre renkli nokta), toplu ekleme.
- **Set ayarları:** karıştır, ters çalış (cevaptan soruya).
- **Paylaşma:**
  - Bağlantı oluşturuluyor (`fsets` koleksiyonu); kopyalanabilir, Akış'ta paylaşılabilir, diğer uygulamalarla gönderilebilir.
  - Akış ve sohbette bağlantı "🃏 Flashcard seti" kartı olarak görünüyor.
  - Açan kişi seti önizleyip kendi klasörüne ekliyor.
- **Diğer yerlerde:** ana ekrandaki öneri kartı yanlış kartları hatırlatıyor; haftalık özette Flashcard sayfası var.

## 🎯 Sayaç tutamacı: geri sayım · `dial.js`, `timer.js`
- Sayaç halkasının tepesinde beyaz bir tutamaç var. Saat yönünde çevirince **geri sayım süresi** ayarlanıyor; tam tur 60 dk, birden çok tur dönülebilir (en fazla 10 saat). Çevirirken "Geri sayım 25 dk" yazıyor.
- Bırakınca: sayaç kapalıysa o süreden geriye saymaya başlıyor; çalışıyorsa kalan süre o oluyor.
- Geri sayım varken yeniden çevirmek kalan süreye ekliyor, ters yöne çevirmek çıkarıyor; sıfıra inerse ("Kaldır") geri sayım kalkıyor, sayaç normal saymaya devam ediyor.
- Büyük saat kalan süreyi gösteriyor; süre dolunca kutlama oluyor ve saat "+fazla süre" olarak sarıya dönüyor. "Hedef koy" düğmesi de aynı geri sayımı kuruyor.
- Pomodoro açıkken geri sayım kurulmuyor.
- Sayaç sayfasında, tam ekran odak modunda ve çalışma odasının odak sahnesinde çalışıyor.

## 💬 Mesajlar · `mesaj.js`
- **Sohbeti sil (yalnızca benden):** kişi ve grup sohbetlerinin menüsünde.
  - Mesajlar karşı tarafta duruyor; sohbet listenden kalkıyor.
  - Yeni mesaj gelince sohbet yeniden görünüyor.
  - Sunucuda hiçbir şey silinmiyor.
- **Notlar (Instagram gibi):** en fazla 60 karakterlik yazı ya da GIF.
  - 24 saat görünüyor, sadece arkadaşlar görüyor.
  - Mesajlar'ın üstündeki avatar şeridinde baloncuk olarak çıkıyor. Dokununca yanıt sohbete mesaj olarak gidiyor.
- **Yeni görünüm:** liste satırları kart şeklinde, okunmamış sohbet vurgulu. Kendi balonların renk geçişli, diğerleri buzlu cam.

## 🎧 Ortam sesleri · `ses.js`, `snd/`, `oda.css`
- **Yeni yağmur sesi:** gönderdiğin kayıt; kayıttaki sabit uğultu (DC) temizlendi, tizler hafifçe yumuşatıldı (5 kHz üstü −3,5 dB, 12 kHz üstü kesik), diğer seslerden çok az kısık. 113 sn kesintisiz döngü.
- **Gerçek kayıtlar:** yağmur, deniz, şömine, doğa ve kahverengi gürültü senin gönderdiğin kayıtlardan. Her biri en uygun yerden kesildi, sonu başına 4 sn'lik eşit güçte geçişle kaynaştırıldı, sesleri eşitlendi (`snd/*.mp3`, toplam 7,2 MB; ilk çalışta indirilir, önbelleğe zorla alınmaz).
- **Kesintisiz döngü:** her ses iki kopyayla çalar; biri bitmeden 1 sn önce diğeri yumuşakça devralır, MP3'ün baş/son boşluğu da duyulmaz. Sesler akışla çalındığı için telefon belleğini doldurmaz.
- **9 hazır ortam:** Yağmurlu Orman, Şömine ve Yağmur, Sahil Ateşi, Derin Odak, Fırtınalı Deniz, Orman Kampı, Yağmurlu Kafe, Sahil Ormanı, Gece Çalışması.
- **Yeni panel:** emoji yok; her ses ve ortamın kendi çizilmiş kapağı var (`snd/art/`, cairo ile üretildi). Ortamlar kaydırılan kapak şeridi, sesler iki sütun kutucuk (dokun: aç/kapa, kaydırıcı: düzey), ana ses ve kapanma zamanlayıcısı.
- **Her yerden:** Sayaç sayfası, çalışma odası, odak sahnesi; yüzen sayaç penceresinde kulaklık düğmesi mini karıştırıcı açar (pencere dışarı alınınca da çalışır). Eski tip dış pencerede de çal/durdur düğmesi var.
- Kafe, sakin piyano ve pembe gürültü tarayıcıda üretilmeye devam ediyor. Eski sentetik yağmur, şömine, dalga, orman ve kahverengi kaldırıldı.

## 🌳 Odak Bahçesi · `bahce.js`
- **Tohumlar (x1 / x2 / x3):** "Tohum seç" bölümünde üç kategori yana kaydırılarak geziliyor; her birinde üç tür var.
  - Süreler (filiz · çalı · fidan · ağaç · ulu ağaç): x1 10 dk · 45 dk · 1,5 sa · 3 sa · 5 sa; x2 20 dk · 1,5 sa · 3 sa · 5 sa · 7 sa; x3 30 dk · 2 sa · 4 sa · 6 sa · 9 sa.
  - x1 Bahçe: Meşe, Çam, Elma ağacı
  - x2 Nadir: Sakura, Akçaağaç, Söğüt
  - x3 Efsane (ışıltılı): Altın ağaç, Kristal ağaç, Gece ağacı
  - Üstteki sekmelerde hangi kategoriye ya da türe dokunursan aşağıdaki "Nasıl büyür?" onun sürelerini gösteriyor; günün tohumu belliyken de türlere bakılabiliyor, yalnızca seçim yapılamıyor.
  - Seçtiğin tür bugünün bitkisi oluyor; o gün yalnızca o türden tek bitki kazanılıyor. Bitki filizlenince günün türü kilitleniyor, ertesi gün yeniden seçiliyor. Eski günlerin bitkileri olduğu gibi kalıyor.
- **Canlı takip:** sayaç çalışırken "Bugünün bitkisi" kartı her saniye güncelleniyor: bugün ne kadar çalıştığın, sonraki aşamaya kalan süre ve ilerleme çubuğu. Köşede "Canlı · sayaç çalışıyor" yazıyor, bitki hafifçe sallanıyor; aşama değişince bitki büyüyor ve haber veriyor.
- Çalıştığın her gün **envanterine** bir bitki düşüyor; o günkü süreye göre filizden ulu ağaca. Otomatik dikilmiyor.
- Bitkiyi seçip istediğin kareye dikiyorsun. Dikili bitkiye dokunup taşıyabilir ya da envantere geri alabilirsin.
- Bugünün bitkisi de dikilebiliyor ve çalıştıkça yerinde büyüyor.
- **Süsler:** taş, çiçek tarhı (her 5 bitkiye bir), bank (30 çalışma günü), fener (50 saat), çeşme (7 günlük seri), gölet (30 günlük seri).
- Bahçe büyüyor: 6×6 → 8×8 (40 bitki) → 10×10 (80 bitki).
- Altta envanter ve istatistikler.

## ⏰ En verimli saatler · `saat.js` (Isı Haritası sayfasında)
- **Türkiye saati:** saatler artık cihazın saat diliminden bağımsız, hep Türkiye saatiyle (UTC+3) hesaplanıyor ve kartta yazıyor. Eski kayıtlar bir kez Türkiye saatine kaydırılıyor. Özet aralık boş saatleri saymıyor (yalnızca 21–22 arası çalıştıysan 19–22 değil 21–22 yazar).
- **Eski hata:** hesap, oturumu bitiş anından geriye doğru sayıyordu; molalar yüzünden saatler kayıyordu.
- **Yeni kayıt:** kronometre çalışırken her dakika gerçekten geçtiği saate yazılıyor. Mola sayılmıyor; ayrı Firestore yazısı yok.
- **Görünüm:** 24 saatlik kadran, en verimli 3 saat, sabah/öğle/akşam/gece dağılımı. 7 / 30 / 60 günlük seçim yapılabiliyor.
- Analiz sayfasından kaldırıldı.

## 🎨 Görünüm · `canli.css`, `canli.js`, `tasarim.css`, `ayarlar.js`
- **Renkler tek, uyumlu bir aileye çekildi;** her yer Studora moru. Renk sadece anlam taşıdığı yerde değişiyor: Konu Takibi seçili dersin rengine bürünüyor, ders kutucukları kendi renginde.
- **Vurgu rengi seçenekleri** yumuşak, birbirine uyumlu 8 tona çekildi: Studora moru, Gece mavisi, Deniz, Orman, Gül, Kehribar, Lavanta, Arduvaz.
- **Ayarlar 2.0:** renkli simgeler, ayarlarda arama, yazı tipi, hareketleri azalt, uygulama içinde "Yenilikler".
- **Düzeltme:** duvar kağıtları yeniden çalışıyor (yeni sayfa ışığı onları eziyordu).
- **Çalışma odası:** sohbet teması yeniden görünüyor. Odak sahnesindeki ve üst bölümdeki ağır karartma kaldırıldı.

## 🖼️ Çerçeveler ve balonlar · `sp.js`, `plus.js`, `tasarim.css`
- **Gezegen çerçeve:** yıldızlı uzay halkası, yörüngede dönen halkalı gezegen.
- **Papatya çerçeve:** yaprak dokulu halka, sağ altta tek çizim papatya.
- **Dalga çerçeve:** baloncuk kaldırıldı.
- **Ateşli Balon:** Gün Batımı Balon'la aynı sembolü (güneş) kullanıyordu. Artık kuyruklu yıldız ☄ sembolü ve kor kırmızısı renk.

## 🏠 Ana ekran ve diğer
- **"Bugün senin için"** kartının sağ üstünde ✕ var; kapatınca o gün gizli kalıyor, ertesi gün yeniden açılıyor.
- **Adlar:** "YKS Sayacı" → **YKS**, "Çalışma Süresi" → **Sayaç** (KPSS kullanıcısında "KPSS").
- **YKS sayfası:** kalan konular **TYT** ve **AYT** (KPSS'de bölümler) diye ayrı gruplarda. Her grubun başında kalan konu sayısı, yüzde, ilerleme çubuğu ve günlük tempo var.
- **Haftalık özet:** ayarlardaki kişiselleştirme kaldırıldı; sistem her hafta otomatik karar veriyor.
  - Ton: motive edici, esprili, sade ya da yeni **koç**. Kullanıcının haftasına göre seçiliyor: az çalıştıysa cesaretlendirir, düştüyse koçluk yapar, rekordaysa kutlar.
  - Renk teması: gece çalışana derin tonlar, sabahçıya sıcak tonlar.
  - Hız: haftanın doluluğuna göre.
  - Hedef: günlük hedeften.
  - Aynı kişi her hafta aynı şeyi görmesin diye hafta numarası da karara katılıyor.
- **Diğer özellikler:** çalışma odası eklentileri (`odaplus.js`, `oda.css`: odak sahnesi, oturum hedefi, pomodoro), akıllı öneriler (`akilli.js`), akıllı günlük plan, deneme analizi ve yedekleme (`yedek.js`).

### 14 Aralık öğleden sonra eklenenler
- **Flashcard set menüsü:** ana menüdeki her setin sağında üç nokta var: Yeniden adlandır, Paylaş, Sil.
- **Yeni sette tema seçimi:** set oluştururken tema seçiliyor. Üç kullanım var:
  - Tek tema: bütün kartlar aynı temada.
  - Karışık: birden çok tema seçilir; her kart bunlardan birine düşer ve hep aynı temada kalır.
  - Her karta ayrı: her kartın temasını kartı yazarken seçersin (son seçtiğin tema sonraki kart için hatırlanır). Kart listesinde küçük tema önizlemesi görünür.
  - Aynı seçim set sayfasındaki "Temalar"dan sonradan değiştirilebilir. Paylaşılan setlerde kart temaları da taşınır.
- Kart düzenleyicide yazı alanları tam genişlik oldu.

### 14 Aralık akşam eklenenler
- **Balonlar:** Gün Batımı Balon'un köşesinde artık çizilmiş batan güneş, Ateşli Balon'da çizilmiş alev var (`img/bal-*.svg`). Ateşli Balon'a kor ışıltılı ince bir kenar eklendi.
- **Ortam sesleri:**
  - Kafe ve piyano sesleri ile bunları kullanan iki ortam silindi; 7 ortam kaldı.
  - Kaydırıcılar sürüklenmiyordu: her harekette panel baştan çiziliyordu. Artık sürükleme düzgün çalışıyor.
  - Panel yenilendi: üstte büyük "şimdi çalan" kartı ve çal/durdur düğmesi, ana ses, kaydırılan ortam kapakları, tek liste halinde sesler.
  - Sayaç sayfasında, sayacın hemen altında ortam sesleri şeridi var (kapak, ad, çal/durdur).
- **Yüzen sayaç:**
  - Sadeleştirildi: pencerede yalnızca süre, halka ve başlat düğmesi var. Tema, mola, hedef ve pomodoro ayarları sayfada kaldı.
  - Araç çubuğunda yalnızca kulaklık (tek düğme: basınca durur, basınca devam eder; çalarken yeşil), site dışına çıkar ve kapat var.
  - Telefonda ilk açılışta küçük ve köşede açılıyor.
  - Telefon, tablet ve Android uygulamasında "tüm uygulamaların üstünde" pencere kapalı; orada uygulama içi yüzen sayaç var.
- **Soru sıralaması:** 3 günlük dönemler; her 3 günde bir sıfırlanıyor. Dönem tarihleri ve bitişe kalan süre görünüyor. "Bu dönem senin" ve "listedekilerin toplamı" kutuları eklendi. Soru Takibi'nin üst kartında "Toplam çözülen" (tüm zamanlar, doğruluk, net) var.
- **YKS sayfası:** TYT solda, AYT sağda; sekmeye dokunarak ya da yana kaydırarak geçiliyor.
- **Flashcard:**
  - Klasör simgesi seçimi ve toplu ekleme kaldırıldı; klasörler renkli klasör çizimiyle görünüyor.
  - Çalışma ekranındaki büyük düğmeler kaldırıldı. Altta yalnızca "← Yanlış · ↑ Boş · Doğru →" yazıyor; sürüklerken ilgili yön yanıyor.
  - İlk birkaç çalışmada ilk kart kısa bir animasyonla kaydırma yönlerini gösteriyor.
  - Kart üstündeki yazı plakası daha küçük ve artık şeffaf cam: beyaz zemin yok, arkadaki görsel bulanık görünüyor, yazı beyaz ve gölgeli.
  - Tur bitince yanlış ve boşlar artık yeniden çalışılıyor (kaydırarak); sonra sonuç ekranı geliyor.
  - Sonuç ekranı yenilendi: anlama halkası, önceki tura göre fark, doğru/yanlış/boş çubukları, kart/süre/kart başı, "Yeniden yapınca x / y düzeldi", "Hâlâ zorlandıkların" listesi.
  - Çarpı düğmesi düzeltildi: onay penceresi çalışma ekranının arkasında kalıyordu. Artık ekranın içinde soruyor; cevap verilmediyse ya da sonuç ekranındaysan doğrudan kapatıyor.
- **Ayarlar:** en altta "Öneri ve şikayetleriniz için: studoradestek@gmail.com" (dokununca e-posta açılır).

### Sade Sayaç sayfası · `sayacsade.js`
- İlk bakışta yalnızca süre, halka ve Başlat görünüyor.
- Tema şeridi, tam ekran, yüzen pencere, site dışına çıkar ve geri sayım ayarları sayacın sağ üstündeki tek "⋯" menüsüne taşındı. Tema seçimi kendi küçük penceresinde.
- "Hedef koy" düğmesi kaldırıldı; geri sayımı beyaz tutamaç kuruyor, ayrıntılı ayar menüde.
- Mola düğmeleri yalnızca sayaç çalışırken ya da moladayken görünüyor.
- "Ne çalışıyorsun?" tek satır; dokununca ders listesi açılıyor, ders seçilince kapanıyor.
- Sayaç çalışırken ders ya da konuya dokununca "Önce sayacı kapat" uyarısı çıkıyor.
- Pomodoro, odak modu ve sabitleme modu tek "Çalışma modları" grubunda; kapalıyken tek satır, açık olan modlar başlıkta yazıyor.
- Kayıtlar gün gün gruplu: her günün başlığında toplam süre ve kayıt sayısı var. En yeni gün açık, diğerleri dokununca açılıyor; açtığın günler açık kalıyor.

### Sadeleştirme: ana ekran, Soru Takibi, Ayarlar
- **Ana ekran:** "Bugün senin için"de ilk öneri görünüyor, diğerleri "2 öneri daha" ile açılıyor. Hiç düzenlenmemiş ana ekranda "Toplam çalışma" kartı kapalı başlıyor (Sayaç sayfasında var; "Ana ekranı düzenle"den açılabilir). Küçük kutular ikiye indi: son deneme neti ve genel ilerleme ("Bugünkü hedef" ve "Bugünün planı" zaten Bugün kartında). Güncelleme bandı açıkken Android bandı gizli; biri kapanınca öteki görünüyor.
- **Soru Takibi:** "Derslere göre" bölümünde ilk 5 ders, kalanı "Tümünü gör". Son kayıtlar gün gün katlanır gruplar (toplam soru ve net başlıkta), en çok 5 gün, eskiler "Daha eski kayıtlar" ile. Kırmızı "Sil" düğmeleri kalktı; silmek için kayda dokunuluyor (onay soruyor).
- **Ayarlar:** duvar kağıdı tek satır (seçili olan ve küçük önizlemesi); dokununca liste açılıyor, seçince kapanıyor.
- **YKS:** TYT/AYT sekmelerinde seçili sekme artık mor zeminle belli; yazılar ortalı.
- **Sıralamalar:** test hesabı (kerem) günlük kronometre, soru ve SP sıralamalarında görünmüyor.

### Çalışma odası ve yüzen pencere
- **Üye durumu gerçek durum:** arkadaşının sayacı çalışıyorsa telefonu kilitli, uygulama arkada ya da sayfa kapalı olsa da "çalışıyor" ve doğru süre görünüyor; "bağlantı yok" durumu kaldırıldı. Duraklatınca "durdu", mola ise "mola", bitirince "hazırlık". 16 saat hiç haber gelmeyen (unutulmuş) sayaç hazırlık sayılıyor.
- **Tam ekran odak:** çarpının hemen solunda kulaklık var; bas: ortam sesi durur, bas: devam eder.
- **Tam ekran odakta ayar:** kulaklığın solundaki ayar düğmesi ortam sesleri panelini odak ekranının üstünde açıyor (ortam, sesler, ses düzeyi).
- **Tutamaç, yüzen pencerede:** pencere sayacı küçültünce tutamaç halkanın dışına kayıyordu; artık halkanın tepesinde duruyor ve çevirince doğru çalışıyor.
- **Odadaki pomodoro:** artık ayrı bir hatırlatıcı değil; Sayaç'ın pomodorosunu açıp kapatıyor (bas: aç, bir daha bas: kapat). Açıkken sıradaki molaya kalan süre görünüyor.
- **Oda bildirimleri:** odadayken yeni mesaj, odaya katılan ve süre hedefine ulaşan için bildirim geliyor (sekme arkadaysa sistem bildirimi, başka sayfadaysan kısa uyarı). Pomodoro molası da bildirim veriyor. Odak modu açıkken hiçbiri gelmiyor.
- **Sayacım:** odanın üst şeridindeki "⏱ Sayacım" düğmesi, Sayaç sayfasındaki asıl sayacı (tema, tutamaç, başlat, ders/konu, çalışma modları) bir pencerede açıyor; kapatınca her şey yerine dönüyor.

## Kaldırılanlar
- Ortam seslerinden kafe ve piyano; flashcard toplu ekleme ve klasör simgesi seçimi.
- Boş durumlardaki ("Veri yok" vb.) yıldızlı simge kaldırıldı.
- Kronometre temaları Ay Denizi ve Yağmurlu Pencere, isteğinle silindi (seçili olan Klasik'e döner).
- Kişisel alan (`kisisel.js`): profildeki motto/hedef/vitrin alanı ve ana ekrandaki satır, isteğinle silindi.
- **Soru Kutusu** tamamen kaldırıldı.
- **Pekiştir** (hazır desteler, quiz, doğru-yanlış, eşleştirme, hata defteri) kaldırıldı; yerine yalnızca Flashcard var. Eski `#pekistir` adresi Flashcard'a yönleniyor.
- **Haftalık özet kişiselleştirme ayarı** kaldırıldı.

## Yayınlamak için
- Bana "yayınla" demen yeterli. Ya da "şunu at, şu kalsın" de, ayıklayıp öyle yayınlarım.
- Yayından sonra sayfayı 1-2 kez yenilemek gerekebilir (önbellek).

## Nasıl test edildi
- Yerelde, kerem test hesabıyla, kayıt kapalıyken.
- Sohbet ve not ekranları sahte arkadaş verisiyle bellekte denendi; gerçek kişilere mesaj gitmedi.
- Açık ve koyu mod, telefon ve bilgisayar görünümü kontrol edildi; 19 sayfada konsol hatası yok.
- Yerelde test edilemeyenler:
  - **Set paylaşımı:** `fsets` kuralı yayında değil.
  - **Not paylaşma:** gerçek Firestore yazısı.
  - **Kural testleri:** emülatör indirilemiyor.
