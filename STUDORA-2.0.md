# Studora 2.1 — değişiklikler (13 Aralık 2026)

## Giriş, kayıt, oturum
- **"Şifrem yanlış" sorunu site kaynaklıydı:** kullanıcı adı Türkçe kurala göre küçültülüyordu; telefon klavyesi ilk harfi büyük yazınca "Ilker" → "ılker" oluyor ve "ilker" hesabıyla eşleşmiyordu. Girişte olası yazımlar sırayla denenir; şifre alanında otomatik büyük harf/düzeltme kapalı; hata mesajı yol gösterir.
- **Beni hatırla:** oturum cihazda kalıcı (LOCAL). Oturum açıkken sayfa yenilenince giriş formu yerine logo açılışı görünür. Sunucu yavaşsa veri önbellekten açılır, bağlantı hatasında 3 kez otomatik yeniden denenir. Son kullanıcı adı hatırlanır.
- **Kayıtta alınmış kullanıcı adı:** yazarken anlık kontrol (dönen halka → yeşil tik / kırmızı çarpı) ve alınmışsa 2. adıma geçilmez. Bunun için `firestore.rules` içinde `names/{ad}` belgesine tekil `get` izni açıldı (liste kapalı). **Kurallar yayına çıkmadan bu kontrol devre dışı kalır** (eski davranış).
- Kayıt kartlarında emoji yerine çizilmiş simgeler.

## Soru Takibi
- TYT / AYT / YDT / KPSS / Derslerim / Diğer sekmeleri; seçilen türün dersleri listelenir.
- **Paragraf** seçeneği (Türkçe'nin yanında).
- İsteğe bağlı **konu** seçimi; analizde "Derslere göre" ve yeni **"Konulara göre · zayıftan güçlüye"**; son kayıtlarda "Ders · Konu".

## Kendi derslerin (üniversiteli, çalışan, herkes)
- Konu Takibi'nde "＋ Ders ekle", sayaçta "Ders ekle" karosu, "Süre ekle"de "＋ Kendi dersini ekle…". Dersler sayaç, süre ekleme, soru ve konu takibinde görünür; içine konu eklenir; düzenlenir/silinir (kayıtlar silinmez). Veri: `S.cs`, konular `S.ct`.

## Öğrenci türüne göre arayüz
- YKS mor, KPSS turkuaz, YDT mercan, serbest çalışma yeşil vurgu rengi.
- Ana ekranda **"Bugün senin için"**: aralıklı tekrar, günlük hedef, en zayıf konu/ders, ihmal edilen ders, deneme ve soru önerileri; türe göre hızlı işlemler (YKS: Paragraf, KPSS: Not al, YDT: Kelime çalış, serbest: Ders ekle). Hedef tarihi olmayan serbest çalışmada geri sayım kartı gizlenir.

## Tekrar
- Unuttum / **Zorlandım** (aynı aşamada yarı sürede tekrar) / Hatırladım; 1-3-7-14-30 aşama göstergesi; özet kartı; "Hepsini hatırladım"; yaklaşanlar tarihe göre gruplu; "En çok unuttukların".

## Diğer
- Ana ekran sekmeleri: **Ders / Sosyal / Kişisel**; Isı Haritası "Ders"e taşındı; sekme ve seri simgeleri SVG.
- Tüm alt pencereler: telefonun geri tuşu/hareketi pencereyi kapatır (sayfadan atmaz), Esc kapatır, uzun pencerelerde sabit ✕ (profil > Rozetler > Tümü dahil).
- Telefonda sağ kenardaki uzun kaydırma çubuğu gizlendi.
- SP görevlerindeki "(sayaçla)" kaldırıldı. SP mağazası ve envanterde emojili sekmeler sadeleşti; rozetler çizilmiş madalyon (nadirliğe göre renk), unvanlar defneli altın plaket; isim yanında emoji yerine sembol/madalyon; sohbet balonu süsleri sembol.
- Rozetler sayfasında emoji yerine madalya simgeleri. Sayaç kartı alttan kısaltıldı.
- Yeni dosyalar: `plus.js`, `plus.css`. Önbellek: `studora-v22`.

# Studora 2.0 — değişiklikler

## Tasarım
- Yeni "Aurora" görünümü: daha temiz yüzeyler, katmanlı yumuşak gölgeler, sayfa üstünde hafif ışık (ui.css sonundaki "STUDORA 2.0" bölümü).
- Ana ekrana **Bugün kartı**: bugünkü süre, hedef halkası, son 7 günün çubukları; "Çalışmaya başla" sayaç ekranına götürür (çalışırken canlı süre gösterir).
- Sayaç ekranında yeni **ders seçici**: TYT / AYT / Diğer sekmeleri, renkli ders karoları, her dersin bugünkü süresi, seçim animasyonları. Sayaç çalışırken kilitlenir.
- Saate göre selamlama (Günaydın / İyi günler / İyi akşamlar).
- Bölümler liste yerine karo ızgarası (sürükle-bırak düzenleme aynen çalışır).
- Telefonda yüzen dock menü; bilgisayarda kart görünümlü yan menü; bilgisayarda ana ekran bento ızgarası.
- Gradyan birincil düğmeler, renkli yuvarlak kare ikonlar, cam görünümlü bildirimler, yenilenmiş koyu tema.

## Giriş ve kayıt ekranı (yeni)
- Bilgisayarda iki sütun: solda marka paneli (dönen sözcük, hareketli optik form, canlı kart örnekleri), sağda form. Telefonda hareketli ışık zemini.
- Kayıt 4 adımlı sihirbaz: **Hesap → Sınav → Hedef → Profil**, üstte ilerleme çubuğu; her adımda renk teması değişir, geçişler kayarak gelir.
- Hesap: kullanıcı adı anlık kontrol (✓), şifre göster/gizle, şifre güç göstergesi.
- Sınav: YKS/KPSS, TYT/AYT/YDT ve alan seçimleri büyük seçim kartları (emoji, açıklama, animasyonlu işaret).
- **Yeni seçenekler:** günlük hedef (kaydırıcı + Hafif/Dengeli/Yoğun/Kamp), sınav tarihi, görünüm (Açık/Koyu/Sistem – anında uygulanır), ad (profilde görünen isim). Ülke varsayılan Türkiye.
- Kayıt bitince karşılama sahnesi: "Hoş geldin, Ad!", kaç ders/konu hazır olduğu, konfeti; ardından uygulama açılır.
- Girişte uygulama, Giriş düğmesinden büyüyen bir daireyle açılır.

## Konu Takibi (yeni tasarım)
- Ders çiplerinde dersin renginde mini ilerleme halkası; biten derste tik. Seçili ders ortaya kayar.
- Ders kartı: dersin renginde, büyük yüzde halkası, bitti / sürüyor / kaldı sayıları, iki renkli ilerleme çubuğu (bitti + sürüyor), "Gizle" düğmesi.
- Filtre sekmelerinde her durumdaki konu sayısı; arama ve filtre kaydırırken üstte sabit kalır.
- Konu satırları: sıra numarası, dersin renginde durum dairesi; konu bitince kıvılcım + satırda renk dalgası. Ders %100 olunca konfeti ve tebrik.

## Kronometre (yeni)
- Saatin etrafında halka: pomodoro kapalıyken günlük hedefe göre dolar, açıkken 25 dk'lık 4 dilime bölünür ("2. pomodoro · molaya 12:30").
- Sayaç temalarıyla uyumlu: temalı sahnelerde halka beyaz ve parlak.
- Tam ekran odak modu (karttaki ⤢): seçili tema sahnesi tam ekranda, ders renginde nefes alan ışık, büyük saat, Duraklat/Bitir; ekran açık kalır (Wake Lock), Esc ile çıkış, Boşluk ile başlat/duraklat.
- Yeni temalar: 🌅 Gün Batımı (oturum ilerledikçe güneş batar, dalgalar, yelkenli, martılar) ve 🌌 Kuzey Işıkları (dalgalanan ışık perdeleri, yıldızlar, göl yansıması). Tema seçici önizlemeli.

## Çerçeveler, duvar kağıtları
- Tüm çerçeveler kabartmalı metal bant, iç-dış ince hat ve parlama ile yenilendi; Sv 20+ çerçevelerde taşlar (Sv 50+ 8 taş); büyük avatarlarda bant döner. Aurora çerçevesi gökkuşağı akışlı oldu.
- Duvar kağıtları daha canlı; yeni: Kareli Defter, Çizgili Defter, Okyanus, Lavanta.

## Diğer sayfalar
- YKS sayacı: renkli kahraman kartı, cam kutucuklar, "yolun %X'i geride" yolculuk çubuğu.
- Profil: kapak bandı ve öne çıkan avatar. Arkadaş kartları, günlük sıralama (ilk üç altın/gümüş/bronz), ayarlar kullanıcı kartı, akış ve mesajlar cilalandı.
- Ana ekranı düzenleme: alttan açılan cam araç çubuğu, sallanan kartlar, sürükle/göz düğmeleri, "Gizli" etiketi. Bugün kartı ve Toplam çalışma da artık taşınıp gizlenebilir.

## Mesajlar, Akış, Çalışma Odaları (yeniden tasarım)
- Mesajlar: üstte hızlı sohbet şeridi (okunmamış olanlarda renkli halka), sohbetler ayrı kartlar, okunmamışlar vurgulu, gradyan sayaç rozetleri.
- Akış: oluşturucuda kendi avatarın, araç çipleri, gradyan Paylaş; gönderiler daha büyük metin, hap şeklinde etkileşim düğmeleri, beğenide pembe vurgu.
- Çalışma Odaları: "Birlikte çalış" tanıtım kartı ve büyük "Oda kur" düğmesi; odalar kapak görselli kartlar (bilgisayarda ızgara).
- Bilgisayarda sohbet ve oda teması artık büyüyüp bozulmuyor: görsel ortada gerçek oranında net, kenarlar aynı görselin bulanık hâli; mesaj alanı 820 px ile sınırlı.

## Hata düzeltmeleri ve yenilemeler
- Ana ekrandaki "Bugünkü hedef" kutusu boş "Hedef ve Hafta" sayfasına gidiyordu (bu sayfa "Hedef ve Plan" ile birleştirilmiş); artık Hedef ve Plan'a gidiyor, eski #hedef bağlantıları da oraya yönleniyor.
- Rozetler: büyük simge, ilerleme çubuğu ve "9 gün / 30 gün" gibi kalan miktar; kazanılanlar altın vurgulu.

## Yeni özellik
- **Komut paleti**: bilgisayarda Ctrl+K (Mac'te ⌘K) ya da "/", telefonda ana sayfadaki arama ikonu. Her sayfaya ve hızlı işlemlere (kronometre, süre ekle, deneme ekle, not ekle, koyu mod) klavyeyle gidilir.

## Performans
- index.html içindeki ~110 KB'lık ana kod `app.js` dosyasına taşındı (index.html 137 KB → 24 KB); artık önbelleğe alınıyor.
- Tüm scriptler `defer` ile yükleniyor, sıraları korunuyor; Firebase sunucularına `preconnect`.
- Service worker: Firebase SDK (~500 KB) önbellekten açılıyor, uygulama kabuğu kurulumda önceden indiriliyor (CACHE studora-v9).
- Sohbet temaları %27 küçültüldü (2,8 MB → 2,1 MB), ikonlar sıkıştırıldı.
- Uzun konu listelerinde ekran dışı satırlar çizilmiyor (content-visibility).

Firestore kuralları ve veri yapısı değişmedi.

## Firestore kuralları otomatik yayın
- `firestore.rules`, `firebase.json`, `.firebaserc` depoya eklendi.
- `.github/workflows/firestore-rules.yml`: kurallar değişince önce `rules-tests` testleri çalışır, geçerse Firebase'e yüklenir; başarısızsa canlı kurallar değişmez.
- Gerekli: depo Secrets'ta `FIREBASE_SERVICE_ACCOUNT`.
- `rules-tests/firebase.json` düzeltildi (yeni firebase-tools sürümü "../firestore.rules is outside of project directory" hatası veriyordu; testler kuralları zaten kendisi okuyor).
