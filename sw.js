/* Studora service worker.
   - Sayfa (HTML/gezinme): önce ağ, çevrimdışıysa önbellek.
   - Statik dosyalar (js, css, yazı tipi, görsel): önbellekten anında açılır, arkada güncellenir (stale-while-revalidate).
     index.html dosyaları "?v=N" ile çağırır; yayında N artırılınca yeni adres ağdan alınır ve aynı dosyanın eski sürümü önbellekten silinir.
   Yalnızca aynı alan adındaki GET istekleri. */
const CACHE='studora-v8';
const STATIC=/\.(?:js|css|woff2|png|jpe?g|webp|svg|webmanifest)$/i;
self.addEventListener('install',e=>{self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
const put=(r,res)=>caches.open(CACHE).then(async c=>{await c.put(r,res);const u=new URL(r.url);(await c.keys()).forEach(k=>{const x=new URL(k.url);if(x.pathname===u.pathname&&k.url!==r.url)c.delete(k)})});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  if(/\.apk$/i.test(u.pathname))return;
  if(r.mode!=='navigate'&&STATIC.test(u.pathname)){
    e.respondWith(caches.match(r).then(m=>{
      const net=fetch(r).then(res=>{if(res&&res.ok)put(r,res.clone());return res});
      if(m){e.waitUntil(net.catch(()=>{}));return m}
      return net}));
    return}
  e.respondWith(fetch(r).then(res=>{if(res&&res.ok){const c=res.clone();caches.open(CACHE).then(x=>x.put(r,c))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match('./'))))});
