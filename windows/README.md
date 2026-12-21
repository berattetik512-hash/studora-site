# Studora Windows 3

Studora, Windows 10 ve Windows 11 x64 için hazırlanmış bir masaüstü uygulamasıdır. Arayüz, sayaç, temalar, sesler, yazı tipleri ve Firebase istemci kitaplıkları kurulumla bilgisayara kopyalanır. Uygulama yerel dosyalarını kullanarak açılır. Yeni site sürümleri Windows için yeniden paketlenir ve otomatik olarak dağıtılır.

## Kurulum ve güncellemeler

[Windows kurulum dosyası](https://github.com/berattetik512-hash/studora-site/releases/latest/download/Studora-Setup.exe) her zaman son kararlı sürümü indirir. Kurulum dosyası dijital imzasızdır.

1.x ve 2.x sürümlerinde güncelleyici bulunmadığı için ilk geçişte yeni dosyayı bir kez kur. Önce çalışmalarını kaydet ve eski uygulamadan çık. Eski kısayolların karışmasını önlemek için eski sürümü Windows Ayarları'ndan kaldırıp yeni kurulumu çalıştırabilirsin. 3.x, uygulama paketini ve WebView2 profilini ayrı dizinlerde tutar. Önceki yerel profilini silme.

Uygulama açıldıktan 8 saniye sonra ve ardından 30 dakikada bir yeni sürüm arar. Bildirim alanındaki Studora simgesine sağ tıklayıp **Güncellemeleri denetle** seçeneğine de basabilirsin. İnternet yoksa mevcut sürüm çalışmaya devam eder. Güncelleme arka planda hazırlanır. Uygulama kendi kendini kapatmaz. Güncellemeyi kullanmak için **Çıkış** ile uygulamayı tamamen kapatıp yeniden aç. Arka planda çalıştırmak ya da tekrar kısayola basmak tek başına sürümü değiştirmez.

## Kullanım

1. Başlat menüsünden veya masaüstündeki kısayoldan Studora’yı aç.
2. Studora çerçevesiz tam ekranda açılır. **F11** pencere ile tam ekran arasında geçer. **Esc** pencereye döner. İmleci ekranın üst kenarının ortasına götürerek pencere düğmelerini gösterebilirsin.
3. Hesap, eşitleme, mesajlar ve ortak odalar internet kullanır. İlk açılışta hesabınla tekrar giriş yap. Bağlantı olmadan çalışmak için giriş ekranındaki **Çevrimdışı çalış** seçeneğine bas. Bu modda ders sürelerin yalnızca bu bilgisayara kaydedilir. Hesabına ve sıralamaya aktarılmaz.
4. Sayaç ekranının sağ üst köşesindeki **⋯** menüsünde **Ayrı pencereye çıkar** seçeneğini kullan. **Alt + 3** ile sayacı dışarı çıkarabilir veya geri alabilirsin. Burada gerçek sayaç, duraklatma, mola ve kayıt kontrolleri bulunur. Ana pencere simge durumuna küçülür. Küçük pencerenin kapatma düğmesi sayacı uygulamaya geri taşır.
5. Saat yanındaki Studora simgesinde arka planda çalışma, küçük süre göstergesi ve çıkış seçenekleri bulunur. Simge gizliyse yukarı ok menüsünü aç.

## Klavye kısayolları

Studora çalışırken başka bir uygulamadayken de klavyenin üst sırasındaki rakamları kullanabilirsin.

| Kısayol | İşlev |
| --- | --- |
| Alt + 1 | Başlat, duraklat veya sürdür |
| Alt + 2 | Molayı başlat veya bitir |
| Alt + 3 | Sayacı ayrı pencereye çıkar veya geri al |
| Alt + 4 | Ortam seslerini aç veya kapat |
| Alt + 5 | Ayrı pencerede tıklamaları arkaya geçir veya geri al |

Saatin yanındaki Studora simgesine sağ tıklayıp **Windows ayarları → Genel klavye kısayolları** ile kısayolları kapatabilirsin. Başka bir uygulamanın ayırdığı tuşlar menüde kullanılamıyor olarak görünür. Aynı işlemleri sağ tık menüsünden de yapabilirsin.

## Kaldırma

Windows Ayarları içindeki Yüklü uygulamalar bölümünden kaldırabilirsin. Yerel kayıtlar ve oturum bilgileri kullanıcı profilinde kalır. Paylaşılan bilgisayarlarda kaldırmadan önce hesabından çıkış yap. İşletim sistemindeki diğer kullanıcılar ayrı profil kullanır.

## Otomatik yayın

- `main` dalındaki `.github/workflows/studora-windows.yml` iş akışı, site kodları veya paketlenen kaynaklar değiştiğinde çalışır. Arayüzü o değişikliğin tam sürümünden, Windows yazılımını iş akışında belirtilen, test edilmiş Git sürümünden alır. Yeni Windows kodu dağıtmak için `windows-app` dalında test ettikten sonra iş akışının ilk checkout adımındaki sürümü güncelle.
- GitHub Actions, her çalışmaya artan bir 3.0.x sürüm numarası verir. Derlemeyi ve testleri okuma yetkisiyle çalıştırır. Yalnızca yayın işi yazma yetkisine sahiptir. Kurulum, tam paket, varsa fark paketi, sürüm dizini ve SHA-256 değerleri GitHub Releases üzerinden yayımlanır.
- Paket kaynağı bu depoyla sınırlıdır. Uygulama, paket adını, sürümü, boyutu ve SHA-256 değerini denetler. Fark paketi kullanılamazsa tam pakete dönebilir. İndirilen yeni sürüm bir sonraki açılışta Velopack ile uygulanır.
- Paketleme veya test başarısızsa GitHub Actions kaydına bak. Sayaç, pencere ya da çevrimdışı çalışma için kullanılan bir bağlantı noktası değiştiyse `windows/bundle.py` dosyasındaki eşleşmeyi yeni arayüze uyarla. Eski bir özelliği geri getirmek için düzeltmeyi yeni bir sürüm olarak yayımla.
- Bu iş akışı site arayüzünü veya Firestore kurallarını yayımlamaz.

## Yerel derleme ve test

Windows x64, .NET SDK, .NET Framework 4.8 hedefleme paketi, Python 3 ve PowerShell 7.2 veya üstü gerekir. Uygulama .NET Framework 4.8 ve WebView2 kullanır. Eksik bileşenleri kurmak için internet gerekebilir.

Temiz bir `windows-app` çalışma kopyasında siteyi `client` klasörüne al. Depo kökünden `pwsh -File ./windows/build.ps1` komutunu çalıştır. Betik Velopack derleme aracını yerel olarak yükler ve `windows/out` klasöründeki dosyaları oluşturur.

GitHub Actions geçici Windows makinesinde kurulum, tam ekran, çevrimdışı sayaç, ayrı pencere, mola, tek pencere, kapatma ve kaldırma işlemlerini test eder. Bir deneme paketiyle önce bozuk güncellemenin reddedildiğini, sonra geçerli paketin bir sonraki açılışta yüklendiğini ve profil klasörünün korunduğunu doğrular. Tanılama gerçek kullanıcı hesabı veya ortak uçuş gerektirmez.
