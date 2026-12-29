/* ÜniRehberi, 29.12.2026
   https://www.unirehberi.com/tyt-konulari-ve-soru-dagilimi/
   https://www.unirehberi.com/ayt-konulari-ve-soru-dagilimi/
   Her kaynak satırı bir kez saklanır. Sırasıyla konu, yıllık adetler, app.js konu
   indeksleri. Boş indeks listesi yalnızca ders dökümünde gösterilen başlıktır.
   Tarih ve coğrafyada 1/2, uygulamadaki konu konumudur. Kaynak testleri ayırmaz. */
(()=>{
const years=window.QY_YEARS=[2026,2025,2024,2023,2022,2021,2020,2019,2018];
const rows=window.QY={
  tr:[
    ["Ses Bilgisi",[0,0,0,1,0,1,0,1,3],[5]],
    ["Dil Bilgisi",[3,3,0,2,3,2,3,8,1],[8,9,10,11,12,13]],
    ["Noktalama İşaretleri",[2,2,2,2,2,2,2,1,1],[7]],
    ["Yazım Kuralları",[2,2,2,2,2,2,2,2,2],[6]],
    ["Anlatım Bozukluğu",[0,0,0,0,0,0,0,0,1],[14]],
    ["Paragraf",[27,26,26,26,26,25,26,22,22],[4]],
    ["Cümlede Anlam",[3,3,5,4,3,3,6,3,7],[3]],
    ["Sözcükte Anlam",[3,4,5,3,4,5,1,3,3],[0,1,2]]
  ],
  mat:[
    ["Temel Kavramlar",[0,3,1,2,3,3,1,4,4],[0]],
    ["Sayı Basamakları",[1,1,2,1,1,2,1,2,1],[1]],
    ["Bölünebilme Kuralları",[1,1,1,1,1,1,1,1,0],[2]],
    ["EBOB-EKOK",[0,0,1,0,0,0,0,0,0],[3]],
    ["Rasyonel Sayılar",[1,1,2,2,2,0,3,1,0],[4]],
    ["Basit Eşitsizlikler",[0,1,0,3,1,1,1,0,1],[5]],
    ["Mutlak Değer",[1,1,2,1,1,1,1,1,1],[6]],
    ["Üslü Sayılar",[1,1,1,1,1,1,1,1,0],[7]],
    ["Köklü Sayılar",[1,1,1,1,1,1,1,1,1],[8]],
    ["Çarpanlara Ayırma",[0,0,0,0,0,0,0,0,1],[9]],
    ["Oran-Orantı",[2,1,0,1,1,1,1,0,0],[10]],
    ["Denklem Çözme",[0,1,0,1,0,2,0,1,2],[11]],
    ["Problemler",[15,12,11,10,13,11,13,12,11],[12]],
    ["Kümeler",[1,1,1,1,1,1,1,1,2],[13]],
    ["Mantık",[2,1,1,1,1,1,0,0,0],[14]],
    ["Fonksiyonlar",[1,1,1,1,1,1,2,2,1],[15]],
    ["Polinomlar",[0,0,0,0,0,1,0,0,1],[16]],
    ["Permütasyon-Kombinasyon",[1,1,3,1,0,0,2,1,1],[18]],
    ["Olasılık",[1,1,1,1,1,1,1,1,2],[19]],
    ["Veri – İstatistik",[1,1,1,1,1,1,0,1,0],[20]]
  ],
  geo:[
    ["Açılar ve Üçgenler",[4,4,5,5,4,4,2,2,3],[1,2,3,4,5,6,7,8,9]],
    ["Çokgenler",[1,1,1,1,1,1,1,1,1],[10]],
    ["Yamuk",[1,1,1,1,0,0,2,0,1],[11]],
    ["Eşkenar Dörtgen",[0,0,0,0,1,0,0,0,0],[11]],
    ["Deltoid",[1,0,0,0,0,1,0,0,0],[11]],
    ["Kare",[0,1,0,0,0,0,1,1,1],[11]],
    ["Dikdörtgen",[1,1,1,1,1,1,2,1,1],[11]],
    ["Çember ve Daire",[0,0,0,0,0,0,0,2,1],[12]],
    ["Analitik Geometri",[0,0,0,0,1,1,0,1,1],[13]],
    ["Katı Cisimler",[2,2,2,2,2,2,2,2,2],[14]]
  ],
  fiz:[
    ["Fizik Bilimine Giriş",[0,0,0,0,0,0,1,0,1],[0]],
    ["Madde ve Özellikleri",[1,1,1,1,1,1,0,1,0],[1]],
    ["Kuvvet ve Hareket",[1,1,1,1,1,1,1,1,1],[5,6]],
    ["İş, Güç ve Enerji",[0,0,0,0,0,0,0,1,0],[7]],
    ["Isı, Sıcaklık ve Genleşme",[1,1,1,1,1,1,0,1,1],[4]],
    ["Elektrostatik",[1,1,0,0,1,0,0,0,1],[8,9]],
    ["Elektrik ve Manyetizma",[0,0,1,2,0,1,1,1,0],[8,9]],
    ["Basınç",[0,0,0,0,1,1,1,0,0],[3]],
    ["Kaldırma Kuvveti",[1,1,1,0,0,0,1,0,1],[2]],
    ["Dalgalar",[1,1,1,0,1,1,1,0,0],[10]],
    ["Optik",[1,1,1,2,1,1,1,2,2],[11]]
  ],
  kim:[
    ["Kimya Bilimi",[0,1,1,1,1,1,1,0,2],[0]],
    ["Atomun Yapısı",[1,1,1,0,0,0,1,1,0],[1]],
    ["Periyodik Tablo",[0,0,0,1,1,1,0,1,1],[1]],
    ["Maddenin Halleri",[1,1,1,1,1,1,1,1,1],[3]],
    ["Kimyasal Türler Arası Etkileşimler",[2,1,1,1,1,1,1,1,1],[2]],
    ["Kimyasal Hesaplamalar",[1,0,1,0,0,1,1,0,0],[6]],
    ["Kimyanın Temel Kanunları",[0,0,0,1,1,0,0,0,1],[5]],
    ["Asit, Baz ve Tuz",[1,1,1,1,1,1,1,1,0],[8]],
    ["Karışımlar",[1,1,1,1,1,1,1,1,0],[7]],
    ["Kimya Her Yerde",[0,0,0,0,0,0,0,1,1],[9]]
  ],
  biy:[
    ["Canlıların Ortak Özellikleri",[0,1,0,0,1,0,0,1,0],[0]],
    ["Canlıların Temel Bileşenleri",[1,0,1,1,0,1,1,1,1],[1]],
    ["Hücre ve Organelleri",[1,0,1,1,1,1,1,0,0],[2]],
    ["Hücre Zarından Madde Geçişi",[1,1,0,0,0,0,0,0,1],[3]],
    ["Canlıların Sınıflandırılması",[0,1,1,1,1,1,1,1,1],[4]],
    ["Hücre Bölünmeleri ve Üreme",[1,1,1,1,1,1,1,1,1],[5,6]],
    ["Kalıtım",[1,1,1,1,1,1,1,1,0],[7]],
    ["Ekosistem Ekolojisi",[1,0,1,1,0,1,0,1,1],[8]],
    ["Güncel Çevre Sorunları",[0,1,0,0,1,0,1,0,1],[9]]
  ],
  tar:[
    ["Tarih ve Zaman",[0,0,0,0,0,0,0,0,0],[0]],
    ["İlk ve Orta Çağlarda Türk Dünyası",[1,1,1,1,1,1,1,1,1],[3]],
    ["İslam Medeniyetinin Doğuşu ve İlk İslam Devletleri",[0,0,0,0,0,0,0,0,0],[4]],
    ["Türklerin İslamiyet’i Kabulü ve İlk Türk İslam Devletleri",[1,1,1,1,1,1,1,1,1],[5]],
    ["Beylikten Devlete Osmanlı",[1,1,0,0,1,0,0,1,1],[7,9]],
    ["Dünya Gücü Osmanlı",[0,0,1,0,0,0,0,0,0],[10]],
    ["Değişim Çağında Avrupa ve Osmanlı",[0,0,0,0,0,0,0,0,0],[14]],
    ["Uluslararası İlişkilerde Denge Stratejisi (1774-1914)",[0,0,0,1,0,1,1,0,1],[15]],
    ["XX. Yüzyıl Başlarında Osmanlı Devleti ve Dünya",[0,0,0,0,0,0,1,0,1],[19]],
    ["Milli Mücadele",[1,1,1,1,1,1,1,1,0],[20]],
    ["Atatürkçülük ve Türk İnkılabı",[1,1,1,1,1,1,0,1,0],[21]]
  ],
  cog:[
    ["Doğa ve İnsan",[0,0,0,0,0,0,0,1,1],[0]],
    ["Dünya’nın Şekli ve Hareketleri",[0,0,0,0,0,1,0,0,0],[1]],
    ["Coğrafi Konum",[0,0,0,0,0,0,0,0,0],[2]],
    ["Harita Bilgisi",[0,1,1,0,1,0,1,0,1],[3]],
    ["İklim Bilgisi",[1,1,1,1,1,1,1,1,1],[4,5,6,7]],
    ["İç ve Dış Kuvvetler",[0,0,0,1,1,1,1,0,0],[8]],
    ["Nüfus ve Yerleşme",[1,1,1,1,0,1,1,2,1],[10,11,12]],
    ["Türkiye’nin Yer Şekilleri",[1,0,0,0,0,0,0,0,0],[13]],
    ["Ekonomik Faaliyetler",[0,0,0,0,1,0,0,0,0],[14]],
    ["Bölgeler",[1,1,1,1,0,1,1,0,0],[15]],
    ["Uluslararası Ulaşım Hatları",[0,0,0,0,0,0,0,0,0],[16]],
    ["Doğal Afetler",[1,1,1,1,1,0,0,1,1],[18]]
  ],
  fel:[
    ["Felsefe’nin Konusu",[1,0,1,2,1,2,0,1,0],[0]],
    ["Bilgi Felsefesi",[1,3,1,2,2,0,1,1,2],[1]],
    ["Bilim Felsefesi",[0,1,0,0,0,0,0,1,0],[7]],
    ["Varlık Felsefesi",[1,0,1,0,1,1,1,0,1],[2]],
    ["Ahlak Felsefesi",[0,1,1,1,1,0,2,1,1],[3]],
    ["Siyaset Felsefesi",[0,0,0,0,0,1,0,1,0],[6]],
    ["Din Felsefesi",[0,0,1,0,0,0,1,0,1],[5]],
    ["Sanat Felsefesi",[0,0,0,0,0,1,0,0,0],[4]],
    ["İlk Çağ Felsefesi",[1,0,0,0,0,0,0,0,0],[8]],
    ["20. Yüzyıl Felsefesi",[1,0,0,0,0,0,0,0,0],[12]]
  ],
  din:[
    ["Bilgi ve İnanç",[2,1,1,1,1,1,1,2,1],[0]],
    ["Din ve İslam",[0,1,1,1,1,0,0,0,0],[1]],
    ["İslam ve İbadet",[0,0,0,0,1,1,0,1,1],[1]],
    ["Gençlik ve Değerler",[0,0,0,0,0,1,1,1,1],[2]],
    ["Allah İnsan İlişkisi",[1,1,1,0,1,0,0,0,0],[3]],
    ["Hz. Muhammed (S.A.V)",[1,1,1,1,0,0,1,1,1],[4]],
    ["Vahiy ve Akıl",[0,0,0,0,0,1,2,0,1],[5]],
    ["İslam Düşüncesinde İtikadi, Siyasi ve Fıkhi Yorumlar",[1,0,1,1,0,0,0,0,0],[6]],
    ["Din, Kültür ve Medeniyet",[0,1,0,1,1,1,0,0,0],[7]]
  ],
  amt:[
    ["Temel Kavramlar",[2,1,2,4,2,3,2,2,1],[0]],
    ["Sayı Basamakları",[0,1,1,0,0,0,3,0,0],[1]],
    ["Bölme ve Bölünebilme",[1,1,0,1,0,0,0,1,0],[2]],
    ["EBOB – EKOK",[0,0,0,0,1,1,0,0,0],[3]],
    ["Rasyonel Sayılar",[0,0,0,0,0,0,0,0,0],[4]],
    ["Basit Eşitsizlikler",[0,1,1,1,0,1,1,1,0],[5]],
    ["Mutlak Değer",[1,1,0,1,0,0,1,1,0],[6]],
    ["Üslü Sayılar",[0,1,0,1,0,1,1,0,0],[7]],
    ["Köklü Sayılar",[1,0,0,0,0,0,0,0,0],[8]],
    ["Çarpanlara Ayırma",[0,0,1,0,1,0,0,0,0],[9]],
    ["Oran Orantı",[0,0,0,0,0,0,0,0,0],[10]],
    ["Kümeler",[1,1,1,1,1,1,2,1,0],[13]],
    ["Mantık",[1,1,1,1,1,1,0,1,4],[14]],
    ["Fonksiyonlar",[2,2,2,2,2,2,2,2,2],[15]],
    ["Polinomlar",[1,1,0,2,1,1,2,2,1],[16]],
    ["2. Dereceden Denklemler ve Eşitsizlikler",[1,1,1,2,2,1,1,0,1],[17,23]],
    ["Parabol",[1,0,1,1,0,1,1,1,1],[24]],
    ["Permütasyon, Kombinasyon, Olasılık ve Binom",[3,3,3,3,3,2,3,2,2],[18,19,20]],
    ["Trigonometri",[5,5,5,5,4,5,4,3,3],[25]],
    ["Karmaşık Sayılar",[0,0,0,0,0,0,2,1,1],[22]],
    ["Logaritma",[2,2,1,3,2,1,3,3,2],[26]],
    ["Diziler",[1,1,1,2,1,1,2,1,1],[27]],
    ["Limit",[2,2,2,0,2,2,0,2,2],[28]],
    ["Türev",[3,3,3,0,4,3,0,4,4],[29]],
    ["İntegral",[3,3,5,0,4,4,0,4,4],[30]]
  ],
  age:[
    ["Doğruda ve Üçgende Açı",[0,0,1,3,1,0,1,0,1],[0,1]],
    ["Özel Üçgenler",[0,0,0,0,0,0,2,0,2],[3]],
    ["Açıortay – Kenarortay",[0,0,0,0,0,0,0,0,0],[4,5]],
    ["Üçgende Alan ve Benzerlik",[1,1,0,1,0,0,0,0,0],[6,8]],
    ["Açı Kenar Bağıntıları",[0,0,0,0,0,0,0,1,0],[7]],
    ["Çokgenler",[0,0,0,0,0,0,1,2,1],[10]],
    ["Özel Dörtgenler",[0,0,0,1,0,0,0,0,1],[11]],
    ["Çember ve Daire",[2,2,2,2,2,3,2,2,1],[12]],
    ["Noktanın Analitiği",[1,1,1,1,1,2,1,0,0],[13]],
    ["Doğrunun Analitiği",[2,2,3,0,1,2,1,1,2],[13]],
    ["Dönüşüm Geometrisi",[1,1,0,1,1,0,1,1,1],[13]],
    ["Katı Cisimler",[1,1,1,1,2,1,1,1,1],[14]],
    ["Çemberin Analitiği",[1,1,1,0,1,1,0,0,1],[15]]
  ],
  afz:[
    ["Vektörler",[0,0,0,1,1,0,0,0,0],[0]],
    ["Hareket",[0,1,1,1,0,0,1,1,0],[4]],
    ["Newton’un Hareket Yasaları",[1,0,1,1,1,0,1,0,1],[5]],
    ["Atışlar",[1,1,1,0,0,1,1,1,1],[7]],
    ["İş, Güç ve Enerji",[1,1,1,1,0,1,1,0,0],[6]],
    ["İtme ve Momentum",[0,1,1,1,1,0,1,1,1],[8]],
    ["Kuvvet, Tork ve Denge",[1,0,0,0,0,1,1,1,1],[1]],
    ["Kütle Merkezi",[0,0,0,0,0,0,0,0,0],[2]],
    ["Basit Makineler",[0,0,0,0,1,0,0,0,0],[3]],
    ["Elektrik Alan ve Potansiyel",[0,1,1,1,0,2,1,1,1],[9]],
    ["Paralel Levhalar ve Sığa",[1,0,0,0,0,0,0,0,0],[10]],
    ["Manyetik Alan ve Manyetik Kuvvet",[1,1,1,1,1,1,0,0,0],[11]],
    ["İndüksiyon, Alternatif Akım ve Transformatörler",[1,1,2,2,1,1,2,2,2],[12]],
    ["Düzgün Çembersel Hareket",[1,1,0,1,1,1,2,1,1],[13]],
    ["Dönme, Yuvarlanma ve Açısal Momentum",[1,0,0,1,1,0,1,1,0],[14]],
    ["Kütle Çekim ve Kepler Yasaları",[0,1,0,1,0,1,0,0,1],[15]],
    ["Basit Harmonik Hareket",[1,1,1,1,1,1,1,1,1],[16]],
    ["Dalga Mekaniği",[1,2,1,1,1,1,1,1,1],[17]],
    ["Atom Fiziğine Giriş ve Radyoaktivite",[1,1,1,0,1,1,0,1,1],[18]],
    ["Modern Fizik",[1,0,1,0,2,1,0,1,1],[19]],
    ["Modern Fiziğin Teknolojideki Uygulamaları",[1,1,1,0,1,1,0,1,1],[20]]
  ],
  akm:[
    ["Kimya Bilimi",[0,0,0,0,0,0,0,0,0],[0]],
    ["Atom ve Yapısı",[0,0,0,0,0,0,0,1,0],[1]],
    ["Periyodik Sistem",[0,0,0,0,0,1,0,0,1],[1]],
    ["Kimyasal Türler Arası Etkileşim",[0,0,0,0,0,0,0,0,0],[2]],
    ["Kimyasal Hesaplamalar",[0,0,0,0,0,0,0,1,1],[3]],
    ["Modern Atom Teorisi",[1,1,1,1,1,0,2,0,0],[10]],
    ["Gazlar",[2,1,1,2,1,1,1,1,1],[11]],
    ["Sıvı Çözeltiler",[1,1,2,2,2,2,2,1,1],[12]],
    ["Kimyasal Tepkimelerde Enerji",[1,1,1,1,1,1,1,1,1],[13]],
    ["Kimyasal Tepkimelerde Hız",[1,1,1,1,1,1,1,1,1],[14]],
    ["Kimyasal Tepkimelerde Denge",[1,2,1,2,1,1,1,0,0],[15]],
    ["Asit-Baz Dengesi",[1,0,1,0,0,1,1,2,1],[16]],
    ["Çözünürlük Dengesi",[0,0,0,0,1,0,0,0,0],[17]],
    ["Kimya ve Elektrik",[1,2,2,3,2,2,3,2,2],[18]],
    ["Organik Kimya",[4,4,3,1,3,3,1,3,4],[19,20]]
  ],
  aby:[
    ["Sinir Sistemi",[0,0,1,1,0,0,0,0,1],[0]],
    ["Endokrin Sistem",[1,0,1,2,0,1,1,1,0],[1]],
    ["Duyu Organları",[0,1,0,0,1,0,1,0,0],[2]],
    ["Destek ve Hareket Sistemi",[1,0,0,0,1,1,0,0,1],[3]],
    ["Sindirim Sistemi",[0,1,1,1,0,0,1,1,0],[4]],
    ["Dolaşım Sistemi",[1,1,1,1,1,1,1,1,1],[5]],
    ["Solunum Sistemi",[0,0,1,1,1,1,1,1,0],[6]],
    ["Üriner Sistem",[1,1,0,1,0,0,1,1,1],[7]],
    ["Üreme Sistemi ve Embriyonik Gelişim",[1,1,0,0,1,0,0,0,0],[8]],
    ["Komünite ve Popülasyon Ekolojisi",[2,1,2,2,2,2,2,0,2],[9,10]],
    ["Genden Proteine",[2,2,2,1,2,2,3,2,3],[11]],
    ["Canlılık ve Enerji",[0,0,1,1,1,0,0,0,0],[12]],
    ["Fotosentez ve Kemosentez",[1,1,1,0,1,1,1,1,1],[12]],
    ["Hücresel Solunum",[1,1,0,1,0,1,1,1,0],[12]],
    ["Bitki Biyolojisi",[2,2,2,0,2,2,0,3,2],[13]],
    ["Canlılar ve Çevre",[0,1,0,1,0,1,0,1,1],[14]]
  ],
  aed:[
    ["Anlam Bilgisi",[6,6,6,6,6,3,6,3,4],[0]],
    ["Dil Bilgisi",[0,0,0,0,0,0,0,0,0],[]],
    ["Metin Türleri",[0,1,1,1,0,0,0,2,0],[]],
    ["Şiir Bilgisi",[2,3,2,3,2,2,3,3,2],[1]],
    ["Edebi Sanatlar",[1,1,2,1,2,2,1,1,1],[2]],
    ["İslamiyet Öncesi Türk Edebiyatı ve Geçiş Dönemi",[2,1,1,0,1,1,1,0,0],[4]],
    ["Halk Edebiyatı",[1,0,1,2,1,2,2,1,1],[5]],
    ["Divan Edebiyatı",[5,3,4,5,5,6,4,3,5],[6]],
    ["Tanzimat Edebiyatı",[1,1,1,1,1,2,1,2,2],[7]],
    ["Servet-i Fünun ve Fecr-i Ati Edebiyatı",[1,1,1,1,1,1,2,1,1],[8,9]],
    ["Milli Edebiyat",[1,1,1,1,1,1,1,1,3],[10]],
    ["Cumhuriyet Dönemi Edebiyatı",[3,2,3,2,3,3,2,5,4],[11]],
    ["Batı Edebiyat Akımları",[1,1,1,1,1,1,1,1,1],[13]]
  ],
  ac1:[
    ["İklim ve Yer Şekilleri",[0,0,0,0,0,0,2,1,1],[]],
    ["Coğrafi Konum",[0,0,0,0,0,0,0,0,2],[]],
    ["Dünya’nın Şekli ve Hareketleri",[0,0,0,0,0,0,0,0,0],[]],
    ["Harita Bilgisi",[0,0,0,0,0,0,0,0,1],[]],
    ["İç ve Dış Kuvvetler",[0,0,0,0,0,0,0,0,1],[]],
    ["Ekosistem",[2,3,2,6,4,3,3,3,0],[0,1,2,3,4]],
    ["Nüfus Politikaları",[1,0,1,1,0,0,2,1,1],[8]],
    ["Yerleşmelerin Özellikleri",[1,2,2,1,1,0,0,1,4],[9]],
    ["Ekonomik Faaliyetler ve Doğal Kaynaklar",[1,1,1,0,2,1,1,1,1],[10]],
    ["Türkiye’de Ekonomi",[2,3,0,5,2,3,1,2,4],[11]]
  ],
  ac2:[
    ["Uluslararası Ulaşım Hatları",[1,0,1,0,0,0,0,0,0],[3]],
    ["Geçmişten Geleceğe Şehir ve Ekonomi",[2,1,1,0,1,0,1,1,0],[0]],
    ["Türkiye’nin İşlevsel Bölgeleri ve Kalkınma Projeleri",[1,1,1,0,1,1,1,0,1],[1]],
    ["Küresel Ticaret",[1,1,1,0,1,1,0,0,0],[3]],
    ["Kültür Bölgeleri",[2,1,1,1,0,1,0,2,0],[5]],
    ["Uluslararası Örgütler",[0,1,1,1,0,1,1,2,0],[7]],
    ["Ülkeler Arası Etkileşimler",[0,1,0,0,0,1,0,1,0],[7]],
    ["Bölgeler ve Ülkeler",[0,0,1,0,4,2,2,1,1],[7]],
    ["Çevre ve Toplum",[3,2,4,1,1,3,3,1,0],[8,9,10,11,12,13,14,15,16,17,18]]
  ],
  at1:[
    ["Tarih ve Zaman",[1,1,1,1,1,1,1,1,1],[0]],
    ["İnsanlığın İlk Dönemleri",[1,1,1,1,1,1,1,1,1],[1]],
    ["İlk ve Orta Çağlarda Türk Dünyası",[2,2,2,2,2,1,2,2,3],[2]],
    ["İslam Medeniyetinin Doğuşu",[1,1,1,1,1,1,2,1,1],[3]],
    ["Türklerin İslamiyet’i Kabulü ve İlk Türk İslam Devletleri",[1,1,2,1,1,3,1,1,1],[4]],
    ["Yerleşme ve Devletleşme Sürecinde Selçuklu Türkiyesi",[1,1,0,0,1,0,0,1,0],[6]],
    ["Beylikten Devlete Osmanlı",[1,2,2,2,3,0,1,1,2],[7,9]],
    ["Devletleşme Sürecinde Savaşçılar ve Askerler",[1,0,0,0,1,0,1,0,0],[8]],
    ["Dünya Gücü Osmanlı",[0,0,0,2,0,1,0,1,2],[10]],
    ["Sultan ve Osmanlı Merkez Teşkilatı",[0,0,0,1,1,1,0,0,0],[11]],
    ["Değişen Dünya Dengeleri Karşısında Osmanlı Siyaseti",[1,0,0,0,1,1,1,0,0],[13]],
    ["Değişim Çağında Avrupa ve Osmanlı",[1,0,0,1,0,1,2,2,0],[14]]
  ],
  at2:[
    ["Uluslararası İlişkilerde Denge Stratejisi (1774-1914)",[1,3,2,1,0,1,0,0,1],[0]],
    ["Devrimler Çağında Değişen Devlet-Toplum İlişkileri",[0,1,1,0,0,1,0,0,0],[1]],
    ["Sermaye ve Emek",[0,0,0,0,0,0,1,1,0],[2]],
    ["XX. Yüzyıl Başlarında Osmanlı Devleti ve Dünya",[2,1,3,1,0,1,2,4,3],[4]],
    ["Milli Mücadele",[4,4,3,5,5,4,4,3,1],[5]],
    ["Atatürkçülük ve Türk İnkılabı",[1,1,2,1,1,3,2,2,2],[6]],
    ["İki Savaş Arasındaki Dönemde Türkiye ve Dünya",[1,2,0,1,0,0,0,0,1],[7]],
    ["II. Dünya Savaşı Sürecinde – Sonrasında Türkiye ve Dünya",[1,0,1,0,2,0,0,0,1],[8,9]],
    ["XXI. Yüzyılın Eşiğinde Türkiye ve Dünya",[0,0,0,0,0,0,0,0,1],[11]]
  ],
  afe:[
    ["Felsefe ve Bilim",[0,0,0,0,0,0,0,0,1],[7]],
    ["Bilgi Felsefesi",[1,1,1,1,1,1,0,2,1],[1]],
    ["Varlık Felsefesi",[1,2,0,0,0,0,2,1,1],[2]],
    ["Ahlak Felsefesi",[0,0,0,1,1,1,0,0,0],[3]],
    ["Sanat Felsefesi",[0,1,1,0,0,0,0,0,0],[4]],
    ["Din Felsefesi",[0,0,1,0,0,0,1,0,0],[5]],
    ["20. Yüzyıl Felsefesi",[1,0,0,1,1,1,0,0,0],[13]]
  ],
  amn:[
    ["Mantığa Giriş",[1,1,1,1,1,1,2,1,1],[0]],
    ["Klasik Mantık",[2,0,2,1,1,1,1,2,2],[1]],
    ["Mantık ve Dil",[0,1,0,1,1,1,0,0,0],[2]]
  ],
  aps:[
    ["Psikoloji Bilimini Tanıyalım",[1,0,1,0,0,0,3,1,0],[0]],
    ["Psikolojinin Temel Süreçleri",[2,2,0,1,1,1,0,1,0],[1]],
    ["Öğrenme Bellek Düşünme",[0,1,1,1,1,1,0,1,2],[2]],
    ["Ruh Sağlığının Temelleri",[0,0,1,1,1,1,0,0,0],[3]]
  ],
  aso:[
    ["Sosyolojiye Giriş",[0,1,1,1,1,1,0,1,0],[0]],
    ["Birey ve Toplum",[1,1,0,0,0,0,2,1,1],[1]],
    ["Toplumsal Yapı",[1,0,1,0,0,0,1,0,1],[2]],
    ["Toplumsal Değişme ve Gelişme",[0,1,0,1,1,1,0,0,1],[3]],
    ["Toplum ve Kültür",[1,0,1,0,0,1,0,1,0],[4]],
    ["Toplumsal Kurumlar",[0,0,0,1,1,0,0,0,1],[5]]
  ],
  adi:[
    ["İslam’da İbadet",[0,0,1,0,0,0,0,0,0],[]],
    ["Allah, İnsan İlişkisi",[1,1,0,0,0,1,0,0,0],[]],
    ["Dünya ve Ahiret",[1,0,0,0,0,0,0,0,0],[0]],
    ["Kur’an’a Göre Hz. Muhammed",[0,1,2,1,0,0,1,1,2],[1]],
    ["Kur’an’da Bazı Kavramlar",[1,1,0,1,1,2,2,1,3],[2]],
    ["İnançla İlgili Meseleler",[0,0,1,0,1,1,1,0,0],[3]],
    ["Yahudilik ve Hristiyanlık",[0,0,0,0,1,0,0,0,0],[4]],
    ["İslam ve Bilim",[1,1,1,1,3,1,2,1,0],[5]],
    ["Anadolu’da İslam",[0,0,0,2,0,1,0,0,0],[6]],
    ["İslam Düşüncesinde Tasavvufi Yorumlar ve Mezhepler",[0,2,1,0,0,1,0,2,0],[7]],
    ["Güncel Dini Meseleler",[1,0,0,1,0,0,0,0,0],[8]],
    ["Hint ve Çin Dinleri",[1,0,0,0,0,0,0,1,1],[9]]
  ],
};
/* Birden çok Studora dersini kapsayan tabloyu parçalayarak test toplamı üretme.
   Matematik ve geometri payları yıla göre değişir. TYT Tarih 2026 toplamı
   kaynakta boş, beş ayrı satırdan doğrulanıyor. */
const tables=new Map();
function table(ids,limit,title=''){
  const keys=ids.split(' '),all=keys.flatMap(id=>rows[id]);
  const annual=years.map((year,j)=>{
    const total=Array.isArray(limit)?limit[j]:limit;
    const sum=all.reduce((n,r)=>n+r[1][j],0);
    // Fazla sayım varsa o sütunu hiçbir konuya, grafiğe ya da ortalamaya katma.
    const conflict=sum>total,missing=Math.max(0,total-sum);
    const items=conflict?[]:all.map(([lab,ys,idx])=>({lab,n:ys[j],extra:!idx.length}));
    if(missing)items.push({lab:'Konusu belirtilmeyen',n:missing,extra:true,unknown:true});
    const note=conflict?'ÜniRehberi’nde konu satırları '+sum+' soru ediyor. Test toplamı '+total+' olduğu için bu yılın konu dağılımını göstermiyoruz.':
      missing?'ÜniRehberi’nde '+missing+' sorunun konusu belirtilmemiş.':'';
    return {year,title,total,items,conflict,missing,note};
  });
  for(const id of keys)tables.set(id,annual);
}
table('tr',40);
table('mat',[30,30,30,30,30,30,30,30,29]);
table('geo',[10,10,10,10,10,10,10,10,11]);
table('fiz',7);table('kim',7);table('biy',6);
table('tar',5);table('cog',5);table('fel',5);table('din',5);
table('amt',[31,31,31,30,31,31,30,32,29]);
table('age',[9,9,9,10,9,9,10,8,11]);
table('afz',14);table('akm',13);table('aby',13);table('aed',24);
table('at1 at2',21,'Tarih 1 + 2');
table('ac1 ac2',17,'Coğrafya 1 + 2');
table('afe amn aps aso',12,'Felsefe grubu');
table('adi',6);
const hasTable=sub=>sub&&/^(TYT|AYT)$/.test(sub.g)&&tables.has(sub.id);
window.qdSummary=(sub,j=0)=>hasTable(sub)?tables.get(sub.id)[j]:null;

/* Bir müfredat konusu birkaç kaynak satırı içerebilir (örn. özel dörtgenler).
   Tersi durumda bütün alt konular aynı nesneye işaret eder. */
const cache=new WeakMap();
function lookup(sub){
  const groups=new Map(),topics=new Map(),annual=tables.get(sub.id);
  for(const [label,values,ids] of rows[sub.id]){
    if(!ids.length)continue;
    const key=ids.join(',');
    if(!groups.has(key))groups.set(key,{ids,parts:[],ys:years.map(()=>0)});
    const g=groups.get(key);
    g.parts.push(label);
    values.forEach((n,j)=>g.ys[j]+=n);
  }
  for(const g of groups.values()){
    annual.forEach((a,j)=>{if(a.conflict)g.ys[j]=null});
    const valid=g.ys.filter(n=>n!==null);
    g.avg=valid.reduce((s,n)=>s+n,0)/valid.length;
    g.tps=g.ids.map(i=>sub.b[i]);
    g.lab=g.parts.length===1?g.parts[0]:g.ids.length===1?g.tps[0]:g.tps.join(' ve ');
    g.scope=annual[0].title;
    g.exam=sub.g;
    g.ids.forEach(i=>topics.set(i,g));
  }
  cache.set(sub,topics);
  return topics;
}
window.qdGet=(sub,name,i)=>{
  if(!hasTable(sub)||!sub.b)return null;
  if(i===undefined)i=sub.b.indexOf(name);
  if(i<0||i>=sub.b.length||sub.b[i]!==name)return null;
  return (cache.get(sub)||lookup(sub)).get(i)||null;
};
/* Bu fonksiyon sıralama ve süzmeden sonra çalışır. İlk görünen satır toplamı,
   aynı başlığa bağlı diğerleri yalnızca başlık adını taşır. */
window.qdCounts=(list,j)=>{
  const seen=new Set();
  return list.map(({group})=>{
    if(!group||seen.has(group))return null;
    seen.add(group);
    return group.ys[j];
  });
};
const source=exam=>h('a',{class:'qy-source',text:'ÜniRehberi · '+exam+' soru dağılımı',
  href:'https://www.unirehberi.com/'+exam.toLowerCase()+'-konulari-ve-soru-dagilimi/',target:'_blank',rel:'noopener noreferrer'});
const heading=(close,title)=>h('div',{class:'sh'},[h('span'),h('b',{text:title}),h('button',{type:'button',class:'tb b',text:'Bitti',onclick:close})]);
const note=text=>h('p',{class:'qy-note',text});
const bar=(label,n,max,active=false)=>h('div',{class:'qy-r'+(n?'':' z')+(active?' qy-selected':'')},[
  h('span',{class:'qy-y',text:label}),h('i',{class:'qy-b','aria-hidden':'true'},h('i',{style:'width:'+((n||0)/max*100)+'%'})),
  h('b',{class:'qy-v',text:n===null?'—':String(n)})]);
window.qdSummarySheet=(sub,j)=>{
  const a=qdSummary(sub,j);
  if(!a||typeof openSheet!=='function')return;
  const entries=a.items.filter(r=>r.n>0).sort((x,y)=>y.n-x.n);
  const max=Math.max(1,...entries.map(r=>r.n));
  openSheet(close=>[heading(close,a.year+' soru dağılımı'),h('div',{class:'qy'},[
    h('div',{class:'qy-hd'},[h('b',{text:sub.g+' '+(a.title||sub.n)+' · '+a.total+' soru'})]),
    ...(a.title?[note(a.title==='Felsefe grubu'?'Felsefe, mantık, psikoloji ve sosyoloji birlikte gösteriliyor.':'ÜniRehberi iki testin konu dağılımını birlikte veriyor. Bu sayılar iki testin toplamıdır.')]:[]),
    ...(a.note?[note(a.note)]:[]),
    h('div',{class:'qy-list qy-subject'},entries.map(r=>bar(r.lab,r.n,max))),
    source(sub.g)
  ])]);
};
window.qdSheet=(g,j=0)=>{
  if(!g||typeof openSheet!=='function')return;
  const mx=Math.max(1,...g.ys),excluded=years.filter((y,i)=>g.ys[i]===null);
  const avg=g.avg.toLocaleString('tr-TR',{maximumFractionDigits:1});
  openSheet(close=>[heading(close,'Soru dağılımı'),h('div',{class:'qy'},[
    h('div',{class:'qy-hd'},[h('b',{text:g.lab}),h('span',{text:(g.scope?g.scope+' · ':'')+years.at(-1)+'–'+years[0]+' ortalaması '+avg+' soru'})]),
    ...(g.tps.length>1?[note('Bu başlığın toplamı şu konuları kapsar. '+g.tps.join(', ')+'.')]:[]),
    ...(g.parts.length>1?[note('Birlikte sayılan başlıklar · '+g.parts.join(', '))]:[]),
    ...(excluded.length?[note(excluded.join(', ')+' için kaynak toplamları uyuşmadığından o yıl ortalamaya dahil edilmedi.')]:[]),
    h('div',{class:'qy-list'},years.map((y,i)=>bar(String(y),g.ys[i],mx,i===j))),
    source(g.exam)
  ])]);
};
})();
