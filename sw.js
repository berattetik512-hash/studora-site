/* Studora service worker (2.7.1).
   - Sayfa (HTML/gezinme): önce ağ; 0,7 saniyede gelmezse ya da çevrimdışıysa önbellek (yenisi arkadan iner, sonraki açılışta görünür).
   - Statik dosyalar (js, css, yazı tipi, görsel): önbellekten anında açılır, arkada güncellenir (stale-while-revalidate).
     index.html dosyaları "?v=N" ile çağırır; yayında N artırılınca yeni adres ağdan alınır ve aynı dosyanın eski sürümü önbellekten silinir.
   - Firebase SDK (gstatic.com/firebasejs/<sürüm>/...): adres sürüme bağlı ve hiç değişmez → önbellekten açılır.
     Tekrar açılışlarda ~500 KB'lık indirme tamamen ortadan kalkar.
   - Kurulumda uygulama kabuğu (ana dosyalar) önceden indirilir; ilk çevrimdışı açılış da çalışır. */
const CACHE='studora-v370';
const SDK='studora-sdk-v1';
/* Uçuş, tanıtım ve sayaç teması görselleri: ağır ve değişmez. Kendi önbelleğinde durur, site güncellenince yeniden inmez. */
const RESIM='studora-resim-v1',RESIMLER=/\/(?:air\/(?:kabin|kapak|kart|ucak)|img\/tanitim|themes\/focus)\//;
const STATIC=/\.(?:js|css|woff2|bin|wav|png|jpe?g|webp|svg|webmanifest)$/i;
/* index.html ile aynı sürümler. İsteğe bağlı ağır medya ilk kullanımında önbelleğe alınır. */
const SHELL=['acik.css?v=1','haftalik-pano-acik.css?v=1','img/hafta/manzara.webp?v=1','img/vadi/gun.webp?v=1','img/vadi/gece.webp?v=1','img/vadi-tel/gun.webp?v=1','img/vadi-tel/gece.webp?v=1','bilgi/yukle.js?v=6','hatirlat.js?v=1','hatirlat.css?v=1','haftalik-pano.css?v=3','dagilim.js?v=11','tpip.js?v=11','tfloat.js?v=23','social.js?v=19','chat.js?v=21','deneme-ek.js?v=2','deneme-kart.js?v=1','deneme-ek.css?v=2','deneme.css?v=2','deneme.js?v=5','air/route.svg?v=1','yedek.js?v=2','air/connect.js?v=37','mola.js?v=13','airintro.js?v=2','./','auth.css?v=4','handles.js?v=1','koruma.js?v=2','friends.js?v=63','sivi.css?v=4','sivi.js?v=1','kis.js?v=4','vadi.js?v=11','anasayfa-mobil.css?v=9','anasayfa-mobil.js?v=18','akis.css?v=3','akis.js?v=2','carpi.js?v=1','akici.js?v=3','errlog.js?v=1','sp.js?v=54','inv.js?v=10','magaza.js?v=1','magaza.css?v=1','verified.js?v=3','scenes.css?v=4','hiz.css?v=9','extra.js?v=45','seri.js?v=4','air/passport.js?v=6','air/passport.css?v=6','air/data.js?v=2','air/stamps.js?v=6','air/arrival.js?v=6','air/defter.js?v=1','air/flight.js?v=26','air/globe.js?v=14','air/air.css?v=17','air/varis.css?v=3','air/defter.css?v=3','air/kagit.webp?v=1','air/deri.webp?v=1','air/stamp.wav?v=1','profile.js?v=43','img/nebula.webp?v=2','img/vargas.webp?v=2','img/bluecraft.webp?v=2','img/sisli-orman.webp?v=2','daily.js?v=13','ui.css?v=123','plus.css?v=16','views.js?v=5','davet.js?v=10','app.js?v=99','auth.js?v=18','hesap.js?v=2','v2.js?v=49','dial.js?v=2','timer.js?v=21','social2.js?v=4','soru-analiz.js?v=2','soru.js?v=31','soru.css?v=4','konular.js?v=8','konular.css?v=4','arkadas.js?v=1','not-metin.js?v=4','not-pm.js?v=1','notlar.js?v=5','notlar.css?v=5','arkadas.css?v=1','profil.css?v=2','sayac.css?v=6','haftalik.css?v=5','asistan.css?v=7','asistan-bag.js?v=6','asistan.js?v=10','plus.js?v=19','config.js?v=6','oda.css?v=30','oda-aksam.svg','rooms.js?v=54','odaplus.js?v=10','ses.js?v=30','tasarim.css?v=130','home.js?v=26','bahce.js?v=29','bahce.css?v=5','akilli.js?v=9','ayarlar.js?v=54','canli.css?v=11','canli.js?v=6','cevap.js?v=1','flashcard.js?v=30','flashcard.css?v=27','mesaj.js?v=10','saat.js?v=6','timerthemes.js?v=42','themes/focus/klasik.webp','sayacsade.js?v=31','duo.js?v=19','gelisim.js?v=8','gelisim.css?v=5','simge.js?v=9','haftalik.js?v=31','tanitim.js?v=5','tanitim.css?v=3','logo.png?v=3','manifest.webmanifest?v=4','apple-touch-icon.png?v=3','icon-192.png?v=3','icon-512.png?v=3','fonts/instrument-sans-latin-wght-normal.woff2','fonts/bricolage-grotesque-latin-wght-normal.woff2','kis.css?v=1','anasayfa.css?v=8','achievements.js?v=11','msgpop.js?v=3','giphy.js?v=8','feat2.js?v=7','dragscroll.js?v=2','odak.js?v=3','snow.js?v=8','anasayfa.js?v=27','cam.js?v=1','ozet.js?v=2','fonts/instrument-sans-latin-ext-wght-normal.woff2','fonts/bricolage-grotesque-latin-ext-wght-normal.woff2'];
const isAppCache=name=>/^studora-v\d+$/.test(name);
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  const old=(await caches.keys()).filter(k=>isAppCache(k)&&k!==CACHE).pop();
  const previous=old&&await caches.open(old);
  // Değişmeyen sürümlü dosyaları yeniden indirme. İlk kurulumda bağlantıyı yüzlerce istekle doldurma.
  const queue=['./',...SHELL.filter(u=>u!=='./')];
  async function worker(){
    while(queue.length){
      const url=queue.shift();
      if(previous&&url.includes('?v=')){
        try{
          const hit=await previous.match(url);
          if(hit?.ok){await cache.put(url,hit);continue}
        }catch{}
      }
      try{await cache.add(url)}
      catch(err){
        // Temel dosyalar eksikse çalışan sürümün önbelleğini kaldırma.
        if(url==='./'||/^(?:app|config|auth|timer|sayacsade|mola|v2|anasayfa-mobil|akici)\.js\?|^ui\.css\?/.test(url))throw err
      }
    }
  }
  await Promise.all(Array.from({length:6},worker));
  await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  const names=await caches.keys();
  await Promise.all(names.filter(k=>k!==CACHE&&isAppCache(k)).map(k=>caches.delete(k)));
  await self.clients.claim();
  const c=await caches.open(RESIM),keys=await c.keys();
  await Promise.all(keys.filter(k=>!RESIMLER.test(new URL(k.url).pathname)).map(k=>c.delete(k)))
})()));
// Yalnız bu dosyanın önceki sürümlerini tara. Diğer sorgu parametreleri farklı içerik taşıyabilir.
async function storeVersion(cache,r,res){
  await cache.put(r,res);
  const current=new URL(r.url);
  if(!current.searchParams.has('v'))return;
  current.searchParams.delete('v');
  const keys=await cache.keys(r,{ignoreSearch:true});
  await Promise.all(keys.filter(k=>{
    if(k.url===r.url)return false;
    const old=new URL(k.url);
    if(!old.searchParams.has('v'))return false;
    old.searchParams.delete('v');
    return old.href===current.href
  }).map(k=>cache.delete(k)))
}
async function asset(e,name,immutable){
  const r=e.request;
  const cache=await caches.open(name).catch(()=>null);
  if(!cache)return fetch(r);
  const hit=await cache.match(r).catch(()=>null);
  if(hit&&immutable)return hit;
  const net=fetch(r).then(res=>{
    if(res.status!==206&&(res.ok||(name===SDK&&res.type==='opaque'))){
      const copy=res.clone();
      const save=name===SDK?cache.put(r,copy):storeVersion(cache,r,copy);
      e.waitUntil(save.catch(()=>{}))
    }
    return res
  });
  if(hit){e.waitUntil(net.catch(()=>{}));return hit}
  return net
}
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.headers.has('range'))return;
  if(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/')){
    e.respondWith(asset(e,SDK,true));return
  }
  if(u.origin!==location.origin||u.pathname.startsWith('/__/'))return;
  if(/\.(?:apk|mp3|mp4(?:\.part[01])?)$/i.test(u.pathname))return;
  const versioned=u.searchParams.has('v');
  if(RESIMLER.test(u.pathname)&&versioned){
    e.respondWith(asset(e,RESIM,true));return
  }
  if((r.mode!=='navigate'&&STATIC.test(u.pathname))||u.pathname.endsWith('/yilbasi-2027/index.html')){
    e.respondWith(asset(e,CACHE,versioned));return
  }
  // Veri isteğine çevrimdışıyken ana sayfa HTML'i döndürme.
  const page=r.mode==='navigate';
  const net=fetch(r).then(res=>{
    if(res.ok&&res.status!==206){
      const copy=res.clone();
      e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)).catch(()=>{}))
    }
    return res
  });
  e.waitUntil(net.catch(()=>{}));
  const fallback=async()=>{
    const cache=await caches.open(CACHE);
    return (await cache.match(r))||(page&&await cache.match('./'))||net
  };
  if(!page){e.respondWith(net.catch(fallback));return}
  e.respondWith((async()=>{
    let timer;
    try{
      const timeout=new Promise(ok=>{timer=setTimeout(ok,700)});
      const response=await Promise.race([net.catch(()=>null),timeout]);
      return response||fallback().catch(()=>net)
    }finally{clearTimeout(timer)}
  })())
});
