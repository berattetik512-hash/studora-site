/* Studora: Bilgi sayfası (#bilgi) yükleyicisi.
   Harita ve sözlük ilk açılışta iner; sayfaya hiç girmeyen kimse bu dosyadan başka bir şey indirmez. */
(()=>{
const sayfa=document.getElementById('p-bilgi');if(!sayfa)return;
const V='?v=1',js=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src='bilgi/'+f+V;s.onload=ok;s.onerror=()=>{s.remove();no(Error(f))};document.head.append(s)});
const GOVDE=`<main id="bilgi" data-s="harita"><header class="ust"><button class="ik geri" id="geri" aria-label="Ana sayfaya dön"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14 6-6 6 6 6"/></svg></button><h1>Bilgi</h1><div class="sek" role="tablist" aria-label="Bilgi bölümleri"><button role="tab" data-s="harita" aria-selected="true" aria-controls="s-harita">Harita</button><button role="tab" data-s="sozluk" aria-selected="false" aria-controls="s-sozluk">Sözlük</button></div></header><div class="sahne"><section class="sf" id="s-harita" role="tabpanel" aria-label="Harita"><div class="kat" role="group" aria-label="Harita katmanları"></div><div class="tuval"><canvas id="tv" aria-label="Türkiye haritası. Aynı yerler listede de bulunur."></canvas><div class="soru" id="sr" hidden aria-live="polite"></div><div class="yak"><button data-z="+" aria-label="Yakınlaştır"><svg viewBox="0 0 24 24"><path d="M12 5v14M5 12h14"/></svg></button><button data-z="-" aria-label="Uzaklaştır"><svg viewBox="0 0 24 24"><path d="M5 12h14"/></svg></button><button data-z="0" aria-label="Bütün haritayı göster"><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></button></div></div><div class="pan" id="pan"></div></section><section class="sf" id="s-sozluk" role="tabpanel" aria-label="Sözlük" hidden><div class="soz"><form class="ara" id="sf" role="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg><input id="sg" type="search" enterkeyhint="search" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="TDK’da kelime ara" aria-label="TDK’da kelime ara"><button class="ik" type="button" id="sx" aria-label="Aramayı temizle" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></form><div id="sic" aria-live="polite"></div></div></section></div></main>`;
let is=null;
async function kur(){
  const css=fetch('bilgi/bilgi.css'+V).then(r=>{if(!r.ok)throw Error('css');return r.text()});
  await Promise.all([js('veri.js'),js('harita.js'),js('dil.js'),js('sozluk.js'),css]);
  const kok=sayfa.shadowRoot||sayfa.attachShadow({mode:'open'});
  kok.innerHTML='<style>'+await css+'</style>'+GOVDE;
  const tema=()=>sayfa.toggleAttribute('data-acik',document.documentElement.dataset.theme==='light');tema();new MutationObserver(tema).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
  kok.getElementById('geri').onclick=()=>go('home');
  const harita=BilgiHarita(kok,sayfa);BilgiSozluk(kok,harita);delete window.BILGI_VERI;sayfa.harita=harita;
}
function bak(){
  if(sayfa.classList.contains('hide'))return;
  if(is){is.then(()=>sayfa.harita&&sayfa.harita.ciz());return}
  is=kur().catch(e=>{is=null;console.warn('bilgi',e);const kok=sayfa.shadowRoot||sayfa.attachShadow({mode:'open'});
    kok.innerHTML='<div style="display:grid;place-content:center;justify-items:center;gap:14px;height:100%;padding:24px;text-align:center;color:var(--ink);font:500 16px/1.5 var(--f-ui)">Sayfa yüklenemedi. İnternetini kontrol et.<button style="height:44px;padding:0 18px;border:0;border-radius:14px;background:var(--blue);color:var(--on);font:600 15px var(--f-ui)">Tekrar dene</button></div>';
    kok.querySelector('button').onclick=bak});
}
new MutationObserver(bak).observe(sayfa,{attributes:true,attributeFilter:['class']});bak();
})();
