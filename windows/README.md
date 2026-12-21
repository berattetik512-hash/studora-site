# Studora Windows

Bu sürüm Windows 10 ve 11'in x64 sürümleri için paketlenir. Studora'yı kendi penceresinde açar ve sitedeki güncel arayüzü kullanır. Oturum uygulamaya özeldir. İlk açılışta mevcut Studora hesabınla giriş yap. Giriş ve eşitleme için internet gerekir.

## Kurulum ve kullanım

1. Studora-Setup.exe dosyasını çalıştır. Kurulum kullanıcı hesabına yapılır. Masaüstü kısayolu isteğe bağlıdır.
2. Studora'yı Başlat menüsünden veya masaüstünden aç. Sayacı her zamanki gibi sitedeki Sayaç ekranından başlat.
3. Windows'ta saatin yanındaki Studora simgesine sağ tıkla. Simge gizliyse yukarı ok menüsüne bak.
4. **Mini sayaç** ile süreyi diğer pencerelerin üzerinde izle. Pencereyi sürükleyerek taşı. Ok düğmesi, çift tıklama veya Esc ile ana pencereye dön.
5. **Arka planda çalıştır** ana pencereyi gizler. Simgeye çift tıklayarak geri açabilirsin. Uygulamayı kapatmak için **Çıkış** seçeneğini kullan.

Mini sayaç süresini açık Studora oturumundan okur. Kendi başına süre başlatmaz veya kaydetmez. Mola durumu ve geçen süre için sitenin kullandığı değerleri gösterir. Uygulama uykudaki bilgisayarı uyandırmaz.

Windows Ayarları'ndaki Yüklü uygulamalar bölümünden kaldırılabilir. Yerel oturum ve site verileri kullanıcı profilinde kalır. Paylaşılan bir bilgisayarda kaldırmadan önce Studora'dan çıkış yap. Kaldırma işlemi çevrimiçi hesabı silmez.

## Derleme

Windows x64, .NET SDK ve .NET Framework 4.8 hedefleme paketi, PowerShell 7.2 veya üstü ve Türkçe dil desteği bulunan Inno Setup 6 gerekir. Depo kökünde `pwsh -File ./windows/build.ps1` komutunu çalıştır. Çıktı `windows/out/Studora-Setup.exe` yolundadır. Kurulum programı dijital imzasızdır. Microsoft Edge WebView2 çalışma zamanı eksikse kurulum sırasında imzası derlemede doğrulanan Microsoft yükleyicisi çalışır. Bunun için internet gerekir.

## Test

GitHub Actions, windows-app dalındaki uygulama değişikliklerinde temiz bir Windows makinesinde paketi derler. Test betiği kurulum ve kaldırma işlemleri yaptığı için yalnızca geçici bir test makinesinde çalıştırılmalıdır. Özel test profili gerçek hesap kullanmaz. Giriş ekranının hazır olması, mini sayaç, pencere davranışı, bağlantı sınırları ve kısayollar kontrol edilir. Hesap gerektiren eşitleme ve ortak uçuşlar bu teste dahil değildir. Çalışma çıktısı 30 gün saklanır. Siteye veya Firestore'a dağıtım yapılmaz.
