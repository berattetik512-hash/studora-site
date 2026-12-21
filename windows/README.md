# Studora Windows 2.0

Studora, Windows 10 ve Windows 11 x64 için hazırlanmış bir masaüstü uygulamasıdır. Arayüz, sayaç, temalar, sesler, yazı tipleri ve Firebase istemci kitaplıkları kurulumla bilgisayara kopyalanır. Ana pencere studora.com.tr adresinden yüklenmez. Uygulama kurulu sürümdeki özellikleri kullanır. Arayüz değişiklikleri yeni Windows paketiyle gelir.

## Kullanım

1. Kurulum dosyasını aç. Eski sürüm kuruluysa önce saat yanındaki Studora simgesinden **Çıkış** seç ve aynı klasöre kur. Masaüstü kısayolu isteğe bağlıdır.
2. Studora çerçevesiz tam ekranda açılır. **F11** pencere ile tam ekran arasında geçer. **Esc** pencereye döner. İmleci ekranın üst kenarının ortasına götürerek pencere düğmelerini gösterebilirsin.
3. Hesap, eşitleme, mesajlar ve ortak odalar internet kullanır. İlk açılışta hesabınla tekrar giriş yap. Bağlantı olmadan çalışmak için giriş ekranındaki **Çevrimdışı çalış** seçeneğine bas. Bu modda ders sürelerin yalnızca bu bilgisayara kaydedilir. Hesabına ve sıralamaya aktarılmaz.
4. Sayaç ekranının sağ üst köşesindeki **⋯** menüsünde **Ayrı pencereye çıkar** seçeneğini kullan. **Ctrl + Shift + M** de aynı pencereyi açar. Burada gerçek sayaç, duraklatma, mola ve kayıt kontrolleri bulunur. Ana pencere simge durumuna küçülür. Küçük pencerenin kapatma düğmesi sayacı uygulamaya geri taşır.
5. Saat yanındaki Studora simgesinde arka planda çalışma, küçük süre göstergesi ve çıkış seçenekleri bulunur. Simge gizliyse yukarı ok menüsünü aç.

Windows Ayarları içindeki Yüklü uygulamalar bölümünden kaldırabilirsin. Yerel kayıtlar ve oturum bilgileri kullanıcı profilinde kalır. Paylaşılan bilgisayarlarda kaldırmadan önce hesabından çıkış yap. İşletim sistemindeki diğer kullanıcılar ayrı profil kullanır.

## Derleme

Windows x64, .NET SDK, .NET Framework 4.8 hedefleme paketi, Python 3, PowerShell 7.2 veya üstü ve Türkçe dil desteği bulunan Inno Setup 6 gerekir. Windows uygulaması .NET Framework 4.8 ve Microsoft Edge WebView2 kullanır. Kurulum paketi dijital imzasızdır. WebView2 yüklü değilse kurulum sırasında Microsoft imzalı Evergreen yükleyicisi çalışır. Eksik bileşenlerin yüklenmesi internet gerektirir.

İş akışındaki sabit istemci sürümünü depo kökünde `client` altına al. Depo kökünde `pwsh -File ./windows/build.ps1` komutunu çalıştır. Çıktı `windows/out/Studora-Setup.exe` yolundadır. Paketleme işlemi yalnızca oluşturulan `windows/ui` kopyasını değiştirir. WebView2 yerel dosyaları, dış alan adına bağlı olmayan bir sanal ana bilgisayar üzerinden gösterir.

## Denetimler

GitHub Actions, windows-app dalındaki uygulama değişikliklerinde temiz bir Windows makinesinde paketi kurup test eder. Tanılama profili gerçek hesap kullanmaz. Dış ağ istekleri engellenerek tam ekran ve çevrimdışı sayaç akışı sınanır. Test, menüdeki düğmeden gerçek ayrı pencereyi açar ve duraklatma, devam etme, mola, geri taşıma ve kaydetme işlemlerini kontrol eder. İkinci aşamada kısayollar, tek pencere, açılış sırasında kapatma, normal kapatma ve kaldırma sınanır. Gerçek hesap ve ortak uçuş sınamaları bu otomasyona dahil değildir. Çıktı 30 gün saklanır. Siteye ve Firestore'a dağıtım yapılmaz.
