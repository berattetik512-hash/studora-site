/* Studora Asistan sunucusu (Cloudflare Worker)
   Groq anahtarı burada gizli durur: Settings > Variables and Secrets > GROQ_KEY.
   Yalnızca Studora'ya giriş yapmış kullanıcının isteğini geçirir. Soruları kaydetmez. */
const PROJE = 'yks-takip-sistemi-2bdc8';
const SITELER = ['https://studora.com.tr', 'https://www.studora.com.tr', 'https://studora-desktop.example'];
const MODELLER = ['qwen/qwen3.8-27b', 'openai/gpt-oss-120b', 'openai/gpt-oss-20b'];
const KISI_GUNLUK = 20;          // bir kişinin günlük soru hakkı
const EN_BUYUK = 4000000;        // istek boyu (fotoğraflar dahil)

const ACIK = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
let anahtarlar = null, sonAl = 0, gun = '', sayac = new Map();

const coz = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const oku = s => JSON.parse(new TextDecoder().decode(coz(s)));

/* Firebase oturum jetonunu Google'ın açık anahtarıyla doğrular, kullanıcı kimliğini döndürür */
async function kimlik(jeton) {
  const [b, g, i] = String(jeton || '').split('.');
  if (!i) return null;
  const bas = oku(b), govde = oku(g), simdi = Date.now() / 1000;
  if (bas.alg !== 'RS256' || govde.aud !== PROJE || govde.iss !== 'https://securetoken.google.com/' + PROJE || !(govde.exp > simdi) || !(govde.iat < simdi + 60) || !govde.sub) return null;
  if (!anahtarlar || Date.now() - sonAl > 36e5 || (!anahtarlar.some(k => k.kid === bas.kid) && Date.now() - sonAl > 6e4)) {
    anahtarlar = (await (await fetch(ACIK)).json()).keys; sonAl = Date.now();
  }
  const k = anahtarlar.find(x => x.kid === bas.kid);
  if (!k) return null;
  const acik = await crypto.subtle.importKey('jwk', k, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
  return await crypto.subtle.verify('RSASSA-PKCS1-v1_5', acik, coz(i), new TextEncoder().encode(b + '.' + g)) ? govde.sub : null;
}

export default {
  async fetch(istek, env) {
    const site = istek.headers.get('Origin') || '', izin = SITELER.includes(site);
    const bas = izin ? { 'Access-Control-Allow-Origin': site, 'Access-Control-Allow-Headers': 'authorization, content-type', 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Max-Age': '86400', Vary: 'Origin' } : {};
    const hata = (kod, tur) => new Response(JSON.stringify({ error: { message: tur } }), { status: kod, headers: { ...bas, 'Content-Type': 'application/json' } });
    if (istek.method === 'OPTIONS') return new Response(null, { status: 204, headers: bas });
    if (istek.method === 'GET') {
      /* Bilgi > Sözlük: ?tdk=kelime ve ?gun=1. Yalnızca Studora'dan; cevap Cloudflare'da saklanır, TDK'ya az istek gider. */
      const q = new URL(istek.url).searchParams, kelime = q.get('tdk');
      if (kelime !== null || q.has('gun')) {
        if (!izin) return hata(403, 'izin yok');
        if (kelime !== null && (!kelime.trim() || kelime.length > 80)) return hata(400, 'kelime');
        const adres = kelime !== null ? 'https://sozluk.gov.tr/gts?ara=' + encodeURIComponent(kelime.trim()) : 'https://sozluk.gov.tr/icerik';
        const sure = kelime !== null ? 2592000 : 21600;
        try {
          const c = await fetch(adres, { cf: { cacheEverything: true, cacheTtlByStatus: { '200-299': sure, '300-599': 0 } } });
          const metin = await c.text(); JSON.parse(metin);
          if (!c.ok) return hata(502, 'tdk');
          return new Response(metin, { headers: { ...bas, 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'public, max-age=86400' } });
        } catch (e) { return hata(502, 'tdk'); }
      }
    }
    if (istek.method === 'GET') return new Response(env.GROQ_KEY ? 'Studora Asistan hazır.' : 'GROQ_KEY eklenmemiş.', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    if (istek.method !== 'POST' || !izin) return hata(403, 'izin yok');
    if (!env.GROQ_KEY) return hata(503, 'GROQ_KEY eklenmemiş');

    let kisi = null;
    try { kisi = await kimlik((istek.headers.get('Authorization') || '').replace(/^Bearer /, '')); } catch (e) {}
    if (!kisi) return hata(401, 'oturum');

    const bugun = new Date(Date.now() + 108e5).toISOString().slice(0, 10);   // Türkiye günü
    if (bugun !== gun) { gun = bugun; sayac = new Map(); }
    if ((sayac.get(kisi) || 0) >= KISI_GUNLUK) return hata(429, 'kisi-doldu');

    const ham = await istek.text();
    if (ham.length > EN_BUYUK) return hata(413, 'büyük');
    let g; try { g = JSON.parse(ham); } catch (e) { return hata(400, 'bozuk'); }
    if (!MODELLER.includes(g.model) || !Array.isArray(g.messages) || !g.messages.length || g.messages.length > 12) return hata(400, 'istek');

    const temiz = { model: g.model, messages: g.messages, stream: true, max_completion_tokens: Math.min(+g.max_completion_tokens || 3000, 3000) };
    for (const k of ['reasoning_effort', 'reasoning_format', 'include_reasoning']) if (g[k] !== undefined) temiz[k] = g[k];
    const y = await fetch('https://api.groq.com/openai/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + env.GROQ_KEY, 'Content-Type': 'application/json' }, body: JSON.stringify(temiz) });
    if (!y.ok) return hata(y.status === 401 || y.status === 403 ? 503 : y.status, y.status === 429 ? 'site-doldu' : 'groq ' + y.status);
    sayac.set(kisi, (sayac.get(kisi) || 0) + 1);
    return new Response(y.body, { headers: { ...bas, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store' } });
  }
};
