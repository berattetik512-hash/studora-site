/* Studora service worker (2.0).
   - Sayfa (HTML/gezinme): önce ağ, çevrimdışıysa önbellek.
   - Statik dosyalar (js, css, yazı tipi, görsel): önbellekten anında açılır, arkada güncellenir (stale-while-revalidate).
     index.html dosyaları "?v=N" ile çağırır; yayında N artırılınca yeni adres ağdan alınır ve aynı dosyanın eski sürümü önbellekten silinir.
   - Firebase SDK (gstatic.com/firebasejs/<sürüm>/...): adres sürüme bağlı ve hiç değişmez → önbellekten açılır.
     Tekrar açılışlarda ~500 KB'lık indirme tamamen ortadan kalkar.
   - Kurulumda uygulama kabuğu (ana dosyalar) önceden indirilir; ilk çevrimdışı açılış da çalışır. */
const CACHE='studora-v172';
const SDK='studora-sdk-v1';
const STATIC=/\.(?:js|css|woff2|png|jpe?g|webp|svg|webmanifest)$/i;
/* index.html'deki ?v= sürümleriyle aynı tutulmalı */
const SHELL=['./','themes/focus/l.webp?v=2','themes/focus/s.webp?v=2','themes/focus/snowcraft.webp?v=2','winter.css?v=1','winter.js?v=1','sp.js?v=43','inv.js?v=9','verified.js?v=3','scenes.css?v=4','hiz.css?v=4','extra.js?v=35','seri.js?v=2','profile.js?v=30','img/nebula.webp?v=2','img/vargas.webp?v=2','img/bluecraft.webp?v=2','img/sisli-orman.webp?v=2','daily.js?v=10','ui.css?v=80','plus.css?v=11','app.js?v=41','auth.js?v=12','hesap.js?v=1','v2.js?v=31','timer.js?v=10','social2.js?v=3','soru.js?v=15','plus.js?v=15','config.js?v=6','oda.css?v=22','odaplus.js?v=6','ses.js?v=18','tasarim.css?v=98','home.js?v=15','bahce.js?v=17','akilli.js?v=5','ayarlar.js?v=26','canli.css?v=9','canli.js?v=4','flashcard.js?v=17','flashcard.css?v=20','dial.js?v=4','mesaj.js?v=8','saat.js?v=4','timerthemes.js?v=32','sayacsade.js?v=16','duo.js?v=12','simge.js?v=5','anasayfa.js?v=9','haftalik.js?v=13','tour.js?v=12','defter.js?v=3','tour.css?v=6','logo.png?v=3','manifest.webmanifest?v=4','apple-touch-icon.png?v=3','icon-192.png?v=3','icon-512.png?v=3','fonts/instrument-sans-latin-wght-normal.woff2','fonts/bricolage-grotesque-latin-wght-normal.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE&&x!==SDK).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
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
  // Tarayıcı video için kısmi yanıt ister. 206 yanıtını uygulama önbelleğine koyma.
  if(/\.(?:apk|mp4)$/i.test(u.pathname))return;
  if(r.mode!=='navigate'&&STATIC.test(u.pathname)){
    e.respondWith(caches.match(r).then(m=>{
      const net=fetch(r).then(res=>{if(res&&res.ok)put(r,res.clone());return res});
      if(m){e.waitUntil(net.catch(()=>{}));return m}
      return net}));
    return}
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))))});
