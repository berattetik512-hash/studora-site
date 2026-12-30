/* Studora service worker (2.5.1).
   - Sayfa (HTML/gezinme): önce ağ, çevrimdışıysa önbellek.
   - Statik dosyalar (js, css, yazı tipi, görsel): önbellekten anında açılır, arkada güncellenir (stale-while-revalidate).
     index.html dosyaları "?v=N" ile çağırır; yayında N artırılınca yeni adres ağdan alınır ve aynı dosyanın eski sürümü önbellekten silinir.
   - Firebase SDK (gstatic.com/firebasejs/<sürüm>/...): adres sürüme bağlı ve hiç değişmez → önbellekten açılır.
     Tekrar açılışlarda ~500 KB'lık indirme tamamen ortadan kalkar.
   - Kurulumda uygulama kabuğu (ana dosyalar) önceden indirilir; ilk çevrimdışı açılış da çalışır. */
const CACHE='studora-v351';
const SDK='studora-sdk-v1';
/* Uçuş ve tanıtım görselleri: ağır ve değişmez. Kendi önbelleğinde durur, site güncellenince yeniden inmez. */
const RESIM='studora-resim-v1',RESIMLER=/\/(?:air\/(?:kabin|kapak|kart|ucak)|img\/tanitim)\//;
const STATIC=/\.(?:js|css|woff2|bin|wav|png|jpe?g|webp|svg|webmanifest)$/i;
/* index.html'deki ?v= sürümleriyle aynı tutulmalı. Yalnızca bilgisayarın indirdikleri (ozet.js, cam.js, img/kis.webp, img/vadi) ve telefonun manzara katmanları (img/vadi-tel) ilk kullanımda önbelleğe girer. Vadinin hazır kareleri çevrimdışı kabuktadır. */
const SHELL=['hatirlat.js?v=1','hatirlat.css?v=1','haftalik-pano.css?v=2','dagilim.js?v=11','tpip.js?v=11','tfloat.js?v=21','img/vadi/gun.webp?v=1','img/vadi/gece.webp?v=1','img/vadi-tel/gun.webp?v=1','img/vadi-tel/gece.webp?v=1','social.js?v=19','chat.js?v=21','deneme-ek.js?v=2','deneme-kart.js?v=1','deneme-ek.css?v=2','deneme.css?v=2','deneme.js?v=5','air/route.svg?v=1','yedek.js?v=2','air/connect.js?v=34','mola.js?v=12','airintro.js?v=2','./','auth.css?v=4','handles.js?v=1','koruma.js?v=2','friends.js?v=62','sivi.css?v=3','sivi.js?v=1','sahne.js?v=1','kis.js?v=4','vadi.js?v=9','anasayfa-mobil.css?v=7','anasayfa-mobil.js?v=12','akis.css?v=2','akis.js?v=2','carpi.js?v=1','akici.js?v=2','errlog.js?v=1','sp.js?v=53','inv.js?v=10','verified.js?v=3','scenes.css?v=3','hiz.css?v=8','extra.js?v=44','seri.js?v=4','air/passport.js?v=6','air/passport.css?v=6','air/data.js?v=2','air/stamps.js?v=6','air/arrival.js?v=6','air/defter.js?v=1','air/flight.js?v=24','air/globe.js?v=14','air/air.css?v=15','air/varis.css?v=3','air/defter.css?v=3','air/kagit.webp?v=1','air/deri.webp?v=1','air/stamp.wav?v=1','profile.js?v=41','img/nebula.webp?v=2','img/vargas.webp?v=2','img/bluecraft.webp?v=2','img/sisli-orman.webp?v=2','daily.js?v=13','ui.css?v=121','plus.css?v=14','views.js?v=5','davet.js?v=10','app.js?v=92','auth.js?v=18','hesap.js?v=2','v2.js?v=46','dial.js?v=2','timer.js?v=18','social2.js?v=4','soru-analiz.js?v=2','soru.js?v=31','soru.css?v=3','konular.js?v=8','konular.css?v=4','arkadas.js?v=1','not-metin.js?v=3','not-pm.js?v=1','notlar.js?v=3','notlar.css?v=3','arkadas.css?v=1','sayac.css?v=4','haftalik.css?v=4','asistan.css?v=5','asistan-bag.js?v=6','asistan.js?v=9','plus.js?v=19','config.js?v=6','oda.css?v=28','oda-aksam.svg','rooms.js?v=53','odaplus.js?v=10','ses.js?v=28','tasarim.css?v=128','home.js?v=24','bahce.js?v=27','bahce.css?v=3','akilli.js?v=9','ayarlar.js?v=37','canli.css?v=10','canli.js?v=6','cevap.js?v=1','flashcard.js?v=28','flashcard.css?v=25','mesaj.js?v=10','saat.js?v=5','timerthemes.js?v=41','themes/focus/klasik.webp','sayacsade.js?v=29','duo.js?v=19','gelisim.js?v=7','gelisim.css?v=4','simge.js?v=7','haftalik.js?v=28','tanitim.js?v=4','tanitim.css?v=2','logo.png?v=3','manifest.webmanifest?v=4','apple-touch-icon.png?v=3','icon-192.png?v=3','icon-512.png?v=3','fonts/instrument-sans-latin-wght-normal.woff2','fonts/bricolage-grotesque-latin-wght-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==SDK&&x!==RESIM).map(x=>caches.delete(x)))).then(()=>self.clients.claim())
  /* listeden çıkan klasörlerin resimleri telefonda yer tutmasın */
  .then(()=>caches.open(RESIM)).then(c=>c.keys().then(k=>Promise.all(k.filter(x=>!RESIMLER.test(new URL(x.url).pathname)).map(x=>c.delete(x))))).catch(()=>{}))});
const put=(r,res)=>caches.open(CACHE).then(async c=>{await c.put(r,res);const u=new URL(r.url);(await c.keys()).forEach(k=>{const x=new URL(k.url);if(x.pathname===u.pathname&&k.url!==r.url)c.delete(k)})});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  /* Firebase SDK: önbellek öncelikli (sürümlü, değişmeyen adres) */
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){
    e.respondWith(caches.open(SDK).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque'))c.put(r,res.clone());return res}))));
    return}
  if(u.origin!==location.origin)return;
  if(u.pathname.startsWith('/__/'))return;   /* Google giriş yardımcı sayfaları: önbelleğe alma */
  if(/\.(?:apk|mp3|mp4(?:\.part[01])?)$/i.test(u.pathname))return; // Ses ve video aralık isteklerini tarayıcı yönetsin.
  if(RESIMLER.test(u.pathname)&&u.searchParams.has('v')){
    e.respondWith(caches.open(RESIM).then(c=>c.match(r).then(m=>m||fetch(r).then(res=>{if(res&&res.ok)e.waitUntil(c.put(r,res.clone()).then(()=>c.keys()).then(k=>Promise.all(k.filter(x=>x.url!==r.url&&new URL(x.url).pathname===u.pathname).map(x=>c.delete(x))))); /* aynı resmin eski sürümü silinir */return res}))));
    return}
  /* Özet çerçevesine bağlantı kesildiğinde ana sayfayı yükleme. */
  if((r.mode!=='navigate'&&STATIC.test(u.pathname))||u.pathname.endsWith('/yilbasi-2027/index.html')){
    e.respondWith(caches.match(r).then(m=>{
      if(m&&u.searchParams.has('v'))return m;   /* ?v= taşıyan adres hiç değişmez: ağa sorulmaz (her açılışta yüzden fazla istek gidiyor, asıl veriyi bekletiyordu) */
      const net=fetch(r).then(res=>{if(res&&res.ok)put(r,res.clone());return res});
      if(m){e.waitUntil(net.catch(()=>{}));return m}
      return net}));
    return}
  /* sayfa: önce ağ; 2,5 saniyede gelmezse önbellekteki açılır, yenisi arkada iner */
  const net=fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}),onb=()=>caches.match(r).then(m=>m||caches.match('./'));
  e.waitUntil(net.catch(()=>{}));
  if(r.mode!=='navigate')return e.respondWith(net.catch(onb));
  e.respondWith(Promise.race([net.catch(()=>null),new Promise(ok=>setTimeout(ok,2500))]).then(res=>res||onb().then(m=>m||net)))});
