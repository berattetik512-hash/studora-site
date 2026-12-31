/* Studora: Harita (#harita) ve Sözlük (#sozluk) sayfalarının yükleyicisi.
   İkisi ayrı ayrı, ilk açılışta iner; sayfaya hiç girmeyen kimse bu dosyadan başka bir şey indirmez. */
(()=>{
const V='?v=6',js=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='bilgi/'+f+V;s.onload=ok;s.onerror=()=>{s.remove();no(Error(f))};document.head.append(s)});
const HARITA=`<main id="bilgi"><div class="tuval"><canvas id="tv" aria-label="Türkiye haritası. Aynı yerler listede de bulunur."></canvas></div><h1 class="gizli">Harita</h1><header class="ust"><button class="yuz" id="geri" aria-label="Ana sayfaya dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><div class="kat" role="group" aria-label="Harita katmanları"></div></header><div class="soru" id="sr" hidden aria-live="polite"></div><div class="yak"><button class="yks" data-z="y" aria-pressed="false" hidden>Yükselti<span class="yre" hidden></span></button><div><button data-z="+" aria-label="Yakınlaştır"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button data-z="-" aria-label="Uzaklaştır"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button data-z="0" aria-label="Bütün haritayı göster"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div><section class="pan" aria-label="Bilgi"><button class="tut-k" aria-label="Paneli büyüt ya da küçült"></button><div id="pan"></div></section></main>`;
const SOZLUK=`<main id="bilgi"><div id="s-sozluk"><div class="soz"><header class="sbas"><button class="ik" id="geri" style="color:var(--ink)" aria-label="Ana sayfaya dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><h1>Sözlük</h1></header><form class="ara" id="sf" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="sg" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="TDK’de kelime ara" aria-label="TDK’de kelime ara"><button class="ik" type="button" id="sx" aria-label="Aramayı temizle" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></form><div id="sic" aria-live="polite"></div></div></div></main>`;
let css=null;const stil=()=>css||(css=fetch('bilgi/bilgi.css'+V).then(r=>{if(!r.ok)throw Error('css');return r.text()}).catch(e=>{css=null;throw e}));
function sayfa(ad,dosya,govde,bas,zemin){
  const p=document.getElementById('p-'+ad);if(!p)return;let is=null;
  const kur=async()=>{if(zemin)p.style.background=document.documentElement.dataset.theme==='light'?'#9ccbe0':'#0f2c44';   /* dosyalar inerken deniz görünür, giriş oradan başlar */
    const[c]=await Promise.all([stil(),...dosya.map(js)]),k=p.shadowRoot||p.attachShadow({mode:'open'});
    k.innerHTML='<style>'+c+'</style>'+govde;
    const tema=()=>p.toggleAttribute('data-acik',document.documentElement.dataset.theme==='light');tema();new MutationObserver(tema).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    k.getElementById('geri').onclick=()=>go('home');bas(k,p)};
  const bak=()=>{if(p.classList.contains('hide'))return;if(is){if(p.harita)p.harita.ac(1);return}
    is=kur().catch(e=>{is=null;console.warn(ad,e);const k=p.shadowRoot||p.attachShadow({mode:'open'});
      k.innerHTML='<div style="display:grid;place-content:center;justify-items:center;gap:14px;height:100%;padding:24px;text-align:center;color:var(--ink);font:500 16px/1.5 var(--f-ui)">Sayfa yüklenemedi. İnternetini kontrol et.<button style="height:44px;padding:0 18px;border:0;border-radius:14px;background:var(--blue);color:var(--on);font:600 15px var(--f-ui)">Tekrar dene</button></div>';
      k.querySelector('button').onclick=bak})};
  new MutationObserver(bak).observe(p,{attributes:true,attributeFilter:['class']});bak()}
sayfa('harita',['veri.js','harita.js'],HARITA,(k,p)=>{p.harita=BilgiHarita(k,p);delete window.BILGI_VERI},1);
sayfa('sozluk',['dil.js','sozluk.js'],SOZLUK,k=>BilgiSozluk(k));
})();
