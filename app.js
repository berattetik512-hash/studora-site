/* Studora ana uygulama kodu (önceden index.html içindeydi; ayrı dosya olunca tarayıcı ve service worker önbelleğe alabiliyor) */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
/* her saniye güncellenen yazılar için: değişmediyse dokunma; değiştiyse mevcut metin düğümünü güncelle.
   textContent ile düğümü baştan değiştirmek, tarayıcıya (":has" kuralları yüzünden) tüm belgede stil yeniden hesabı yaptırıyordu */
const stx=(e,v)=>{if(!e)return;v=String(v);if(e.textContent===v)return;const n=e.firstChild;if(n&&n.nodeType===3&&!n.nextSibling)n.data=v;else e.textContent=v};
const h=(t,p={},k=[])=>{const e=document.createElement(t);for(const a in p){if(a==='class')e.className=p[a];else if(a==='text')e.textContent=p[a];else if(a==='art')e.append(uiArt(p[a]));else if(a.startsWith('on'))e.addEventListener(a.slice(2),p[a]);else e.setAttribute(a,p[a])}[].concat(k).forEach(c=>e.append(c));return e};
const IC={msg:'M12 4c5 0 9 3.2 9 7.3s-4 7.3-9 7.3c-1 0-2-.1-2.900-.4L4 20l1.4-3.7C3.900 15 3 13.2 3 11.300 3 7.200 7 4 12 4z',users:'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M16 3.5a4 4 0 010 7.5M18 15c2.5.5 4 2.500 4 6',home:'M3 11l9-8 9 8v9a1 1 0 01-1 1h-5v-6H9v6H4a1 1 0 01-1-1z',book:'M4 4h12a3 3 0 013 3v13H7a3 3 0 01-3-3zM4 17a3 3 0 013-3h12',hour:'M6 2h12M6 22h12M7 2c0 6 5 7 5 10s-5 4-5 10M17 2c0 6-5 7-5 10s5 4 5 10',timer:'M12 21a8 8 0 100-16 8 8 0 000 16zM12 9v4l3 2M9 2h6',set:'M4 7h9M17 7h3M4 17h3M11 17h9M15 5a2 2 0 100 4 2 2 0 000-4zM9 15a2 2 0 100 4 2 2 0 000-4z',target:'M12 21a9 9 0 100-18 9 9 0 000 18zM12 16a4 4 0 100-8 4 4 0 000 8z',grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',star:'M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z',chev:'M9 5l7 7-7 7',back:'M15 5l-7 7 7 7',search:'M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5',user:'M12 12a4 4 0 100-8 4 4 0 000 8zM4 21c0-4 4-6 8-6s8 2 8 6',chart:'M3 20h18M6 20v-7M11 20V6M16 20v-10',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',rep:'M17 2l4 4-4 4M3 11V9a3 3 0 013-3h15M7 22l-4-4 4-4M21 13v2a3 3 0 01-3 3H3',note:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5'};
const uiShapes={
    link:'<path d="m9 15 6-6M8 11l-3 3a4 4 0 0 0 5 6l4-4M16 13l3-3a4 4 0 0 0-5-6l-4 4"/>',
    shield:'<path d="m12 2 9 4q0 13-9 16Q3 19 3 6Zm-4 9 3 3 5-5"/>',
    compass:'<circle cx="12" cy="12" r="10"/><path d="m16 8-3 5-5 3 3-5Z"/>',
    headphones:'<path d="M3 17v-6a9 9 0 0 1 18 0v6M3 13h4v7H5q-2 0-2-3M21 13h-4v7h2q2 0 2-3"/>',
    camera:'<path d="M3 7h5l2-3h4l2 3h5v13H3Z"/><circle cx="12" cy="13" r="4"/>',
    trash:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
    medal:'<path d="M5 2h5l4 8M19 2h-5l-4 8"/><circle cx="12" cy="15" r="7"/><path d="m10 15 1.5 1.5L15 13"/>',
    trophy:'<path d="M6 3h12v6a6 6 0 0 1-12 0ZM6 5H2q0 7 5 7M18 5h4q0 7-5 7M12 15v6M7 21h10"/>',
    ice:'<path d="m12 2 9 5v10l-9 5-9-5V7Zm0 20V12L3 7m9 5 9-5M7 7l5-3"/>',
    bell:'<path d="M4 17h16l-2-4V9a6 6 0 1 0-12 0v4ZM10 21h4"/>',
    mute:'<path d="M3 3l18 18M6 7v6l-2 4h13M10 21h4M10 3a6 6 0 0 1 8 6v4"/>',
    sun:'<circle cx="12" cy="12" r="5"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/>',
    cards:'<rect x="7" y="6" width="14" height="15" rx="3"/><path d="M3 16V5q0-3 3-3h10"/>',
    infinity:'<path d="M12 12C9 8 8 7 6 7a5 5 0 0 0 0 10c2 0 3-1 6-5s4-5 6-5a5 5 0 0 1 0 10c-2 0-3-1-6-5Z"/>',
    pin:'<path d="m15 3 6 6-3 1-4 5v4l-9-9h4l5-4ZM10 14l-7 7"/>',
    flame:'<path d="M12 2c1 6-8 8-8 13a8 8 0 0 0 16-1c0-3-1-5-3-7l-1 4q0-6-4-9Zm0 12q-6 7 0 8 6-1 0-8Z"/>',
    lock:'<rect x="4" y="10" width="16" height="11" rx="3"/><path d="M7 10V7a5 5 0 1 1 10 0v3M12 14v3"/>',
    globe:'<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4" ry="10"/><path d="M2 12h20"/>',
    exit:'<path d="M10 4H4v16h6M9 12h12m-5-5 5 5-5 5"/>',
    crown:'<path d="m3 6 5 5 4-7 4 7 5-5-2 11H5ZM6 20h12"/>',
    ban:'<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
    mail:'<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>',
    key:'<circle cx="8" cy="15" r="5"/><path d="m12 11 8-8m-3 3 3 3"/>',
    play:'<path d="M7 5.6a1.3 1.3 0 0 1 2-1.1l10 6.4a1.3 1.3 0 0 1 0 2.2L9 19.5a1.3 1.3 0 0 1-2-1.1Z" fill="currentColor"/>',
    pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
    stop:'<rect x="5" y="5" width="14" height="14" rx="3" fill="currentColor"/>',
    break:'<path d="M3 9h14v5a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h1.5a3 3 0 0 1 0 6H17M7 3v2M12 3v2"/>',
    goal:'<circle cx="12" cy="12" r="9.5"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
    done:'<circle cx="12" cy="12" r="9.5"/><path d="m8 12 2.7 2.7L16.5 9"/>',
    pomo:'<path d="M12 2.5a9.5 9.5 0 1 1-9.5 9.5M12 6v6l4 2M3.2 8.4l.1-.2M5.3 5.3l.2-.2M8.4 3.2l.2-.1"/>',
    watch:'<circle cx="12" cy="14" r="8"/><path d="M10 2h4M12 2v4M18 8l2-2M12 14l3-3"/>'
  };
window.roomIcon=name=>{
  if(!Object.hasOwn(uiShapes,name)&&!Object.hasOwn(IC,name)){
    const raw=window.SICO?.[name];
    if(typeof raw==='string'){
      const holder=document.createElement('span');holder.innerHTML=raw;
      const icon=holder.firstElementChild;icon.classList.add('room-icon');icon.setAttribute('aria-hidden','true');return icon;
    }
    name='star';
  }
  const node=document.createElement('span');
  node.innerHTML='<svg width="16" height="16" class="room-icon ri-'+name+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(uiShapes[name]||'<path d="'+IC[name]+'"/>')+'</svg>';
  return node.firstChild;
};
// Opt in only for interface labels. Messages, reactions and user text stay literal.
const uiMarks={};
for(const [name,chars] of Object.entries({
  book:'📚📘📖',flame:'🔥',sprout:'🌱🌳',watch:'⏱🕐🕘',cal:'📆📅🗓',note:'📝📄',pen:'✍✏',edit:'✎',
  goal:'🎯',trophy:'🏆🏁',medal:'🏅🥉🥈',star:'🌟⭐💎',crown:'👑',sun:'☀🌅',moon:'🌆🌙',spark:'✨⚡🚀',
  chart:'📊📈',grid:'🧮🎨',cap:'🎓',users:'👥',user:'🏃',rep:'🔁',pin:'📌',msg:'💬',home:'🏠',set:'⚙',
  bulb:'💡🧠',cards:'🃏',scale:'⚖',lock:'🔒',bell:'🔔',ice:'🧊',play:'▶',done:'✅',work:'💾',bag:'🎁',
  link:'📎⛓',shield:'🛡🦾',compass:'🧭',headphones:'🎧',camera:'📷',trash:'🗑',qs:'❓',target:'🐉🐺'
}))for(const c of chars)uiMarks[c]=name;
function uiArt(label){
  const value=String(label),ch=Array.from(value)[0],name=uiMarks[ch];
  if(!name)return value;
  const frag=document.createDocumentFragment(),mark=roomIcon(name);
  frag.append(mark,value.slice(ch.length).replace(/^️/,''));return frag;
}
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+IC[n]+'"/></svg>';
const ico=(n,c)=>{const s=h('span',{class:c||'ic'});s.innerHTML=svg(n);return s};
const ib=(n,c)=>{const s=h('span',{class:'ib',style:'--c:'+c});s.innerHTML=svg(n);return s};
$$('[data-i]').forEach(e=>e.innerHTML=svg(e.dataset.i));
/* Hareket tercihlerini sayfa yenilemeden uygula. */
const SP='cubic-bezier(.32,.72,0,1)';
let RM=false;
const studoraMotion=(()=>{
  const pref=matchMedia('(prefers-reduced-motion: reduce)');
  const active=new Set(),local=new WeakMap(),root=document.documentElement;
  const ease='cubic-bezier(.22,.72,.18,1)';
  function sync(){
    RM=pref.matches||root.classList.contains('calm')||typeof Element.prototype.animate!=='function';
    if(RM)for(const a of active)if(a.playState!=='idle')a.finish();
  }
  sync();
  if(pref.addEventListener)pref.addEventListener('change',sync);
  else if(pref.addListener)pref.addListener(sync);
  new MutationObserver(sync).observe(root,{attributes:true,attributeFilter:['class']});
  function play(el,frames,options){
    const a=el.animate(frames,{easing:ease,...options});
    active.add(a);
    const clear=()=>active.delete(a);
    a.finished.then(clear,clear);
    if(RM)a.finish();
    return a;
  }
  // Sadece kullanıcı bir görünümü değiştirdiğinde çağrılır.
  function reveal(el,dir=0){
    if(!el||RM||el.closest('.pg.hide'))return;
    const prev=local.get(el);
    if(prev)prev.cancel();
    const start=dir?'translateX('+Math.sign(dir)*12+'px)':'translateY(7px)';
    const a=play(el,[{opacity:.32,transform:start},{opacity:1,transform:'none'}],{duration:205});
    local.set(el,a);
    const clear=()=>{if(local.get(el)===a)local.delete(el)};
    a.finished.then(clear,clear);
  }
  return {ease,play,reveal};
})();
/* Hareket yardımcıları sonu */
const D=(g,id,n,t,k)=>({g,id,n,k,t:t.split('|'),b:t.split('|')});
const SUBJ=[
D('TYT','tr','Türkçe','Sözcükte Anlam|Söz Yorumu|Deyim ve Atasözü|Cümlede Anlam|Paragraf|Ses Bilgisi|Yazım Kuralları|Noktalama İşaretleri|Sözcükte Yapı/Ekler|Sözcük Türleri|Fiiller|Sözcük Grupları|Cümlenin Ögeleri|Cümle Türleri|Anlatım Bozukluğu'),
D('TYT','tar','Tarih','Tarih ve Zaman|İnsanlığın İlk Dönemleri|Orta Çağ’da Dünya|İlk ve Orta Çağlarda Türk Dünyası|İslam Medeniyetinin Doğuşu|Türklerin İslamiyet’i Kabulü ve İlk Türk İslam Devletleri|Yerleşme ve Devletleşme Sürecinde Selçuklu Türkiyesi|Beylikten Devlete Osmanlı Siyaseti|Devletleşme Sürecinde Savaşçılar ve Askerler|Beylikten Devlete Osmanlı Medeniyeti|Dünya Gücü Osmanlı|Sultan ve Osmanlı Merkez Teşkilatı|Klasik Çağda Osmanlı Toplum Düzeni|Değişen Dünya Dengeleri Karşısında Osmanlı Siyaseti|Değişim Çağında Avrupa ve Osmanlı|Uluslararası İlişkilerde Denge Stratejisi (1774-1914)|Devrimler Çağında Değişen Devlet-Toplum İlişkileri|Sermaye ve Emek|XIX. ve XX. Yüzyılda Değişen Gündelik Hayat|XX. Yüzyıl Başlarında Osmanlı Devleti ve Dünya|Milli Mücadele|Atatürkçülük ve Türk İnkılabı'),
D('TYT','cog','Coğrafya','Doğa ve İnsan|Dünya’nın Şekli ve Hareketleri|Coğrafi Konum|Harita Bilgisi|Atmosfer ve Sıcaklık|İklimler|Basınç ve Rüzgarlar|Nem, Yağış ve Buharlaşma|İç Kuvvetler / Dış Kuvvetler|Su – Toprak ve Bitkiler|Nüfus|Göç|Yerleşme|Türkiye’nin Yer Şekilleri|Ekonomik Faaliyetler|Bölgeler|Uluslararası Ulaşım Hatları|Çevre ve Toplum|Doğal Afetler'),
D('TYT','fel','Felsefe','Felsefe’nin Konusu|Bilgi Felsefesi|Varlık Felsefesi|Ahlak Felsefesi|Sanat Felsefesi|Din Felsefesi|Siyaset Felsefesi|Bilim Felsefesi|İlk Çağ Felsefesi|2. Yüzyıl ve 15. Yüzyıl Felsefeleri|15. Yüzyıl ve 17. Yüzyıl Felsefeleri|18. Yüzyıl ve 19. Yüzyıl Felsefeleri|20. Yüzyıl Felsefesi'),
D('TYT','din','Din Kültürü','Bilgi ve İnanç|İslam ve İbadet|Ahlak ve Değerler|Allah İnsan İlişkisi|Hz. Muhammed (S.A.V.)|Vahiy ve Akıl|İslam Düşüncesinde Yorumlar, Mezhepler|Din, Kültür ve Medeniyet|İslam ve Bilim, Estetik, Barış|Yaşayan Dinler'),
D('TYT','mat','Matematik','Temel Kavramlar|Sayı Basamakları|Bölme ve Bölünebilme|EBOB – EKOK|Rasyonel Sayılar|Basit Eşitsizlikler|Mutlak Değer|Üslü Sayılar|Köklü Sayılar|Çarpanlara Ayırma|Oran Orantı|Denklem Çözme|Problemler|Kümeler – Kartezyen Çarpım|Mantık|Fonksiyonlar|Polinomlar|2.Dereceden Denklemler|Permütasyon ve Kombinasyon|Olasılık|Veri – İstatistik'),
D('TYT','geo','Geometri','Temel Kavramlar|Doğruda Açılar|Üçgende Açılar|Eşkenar Üçgen|Açıortay|Kenarortay|Eşlik ve Benzerlik|Üçgende Alan|Üçgende Benzerlik|Açı Kenar Bağıntıları|Çokgenler|Özel Dörtgenler|Çember ve Daire|Analitik Geometri|Katı Cisimler|Çemberin Analitiği'),
D('TYT','fiz','Fizik','Fizik Bilimine Giriş|Madde ve Özellikleri|Sıvıların Kaldırma Kuvveti|Basınç|Isı, Sıcaklık ve Genleşme|Hareket ve Kuvvet|Dinamik|İş, Güç ve Enerji|Elektrik|Manyetizma|Dalgalar|Optik'),
D('TYT','kim','Kimya','Kimya Bilimi|Atom ve Periyodik Sistem|Kimyasal Türler Arası Etkileşimler|Maddenin Halleri|Doğa ve Kimya|Kimyanın Temel Kanunları|Kimyasal Hesaplamalar|Karışımlar|Asit, Baz ve Tuz|Kimya Her Yerde'),
D('TYT','biy','Biyoloji','Canlıların Ortak Özellikleri|Canlıların Temel Bileşenleri|Hücre ve Organelleri|Hücre Zarından Madde Geçişi|Canlıların Sınıflandırılması|Mitoz ve Eşeysiz Üreme|Mayoz ve Eşeyli Üreme|Kalıtım|Ekosistem Ekolojisi|Güncel Çevre Sorunları'),
D('AYT','aed','Edebiyat','Anlam Bilgisi|Şiir Bilgisi|Söz Sanatları|Türk Edebiyatı Dönemleri|İslamiyet Öncesi Türk Edebiyatı ve Geçiş Dönemi|Halk Edebiyatı|Divan Edebiyatı|Tanzimat Edebiyatı|Servet-i Fünun Edebiyatı|Fecr-i Ati Edebiyatı|Milli Edebiyat|Cumhuriyet Dönemi Edebiyatı|Dünya Edebiyatı|Edebi Akımlar|Roman Özetleri','se'),
D('AYT','at1','Tarih-1','Tarih ve Zaman|İnsanlığın İlk Dönemleri|İlk ve Orta Çağlarda Türk Dünyası|İslam Medeniyetinin Doğuşu ve İlk İslam Devletleri|Türklerin İslamiyet’i Kabulü ve İlk Türk İslam Devletleri|Orta Çağ’da Dünya|Yerleşme ve Devletleşme Sürecinde Selçuklu Türkiyesi|Beylikten Devlete Osmanlı Siyaseti|Devletleşme Sürecinde Savaşçılar ve Askerler|Beylikten Devlete Osmanlı Medeniyeti|Dünya Gücü Osmanlı|Sultan ve Osmanlı Merkez Teşkilatı|Klasik Çağda Osmanlı Toplum Düzeni|Değişen Dünya Dengeleri Karşısında Osmanlı Siyaseti|Değişim Çağında Avrupa ve Osmanlı','se'),
D('AYT','ac1','Coğrafya-1','Ekosistemlerin Özellikleri ve İşleyişi|Biyoçeşitlilik|Ekosistemlerin Unsurları|Enerji Akışı ve Madde Döngüleri|Su Ekosistemleri|Ekstrem Doğa Olayları|Doğa ve Değişim|Küresel İklim Değişimi|Nüfus Politikaları|Yerleşmelerin Özellikleri|Ekonomik Faaliyetler ve Doğal Kaynaklar|Türkiye’de Ekonomi','se'),
D('AYT','at2','Tarih-2','Uluslararası İlişkilerde Denge Stratejisi (1774-1914)|Devrimler Çağında Değişen Devlet-Toplum İlişkileri|Sermaye ve Emek|XIX. ve XX. Yüzyılda Değişen Gündelik Hayat|XX. Yüzyıl Başlarında Osmanlı Devleti ve Dünya|Milli Mücadele|Atatürkçülük ve Türk İnkılabı|İki Savaş Arasındaki Dönemde Türkiye ve Dünya|II. Dünya Savaşı Sürecinde Türkiye ve Dünya|II. Dünya Savaşı Sonrasında Türkiye ve Dünya|Toplumsal Devrim Çağında Dünya ve Türkiye|XXI. Yüzyılın Eşiğinde Türkiye ve Dünya','s'),
D('AYT','ac2','Coğrafya-2','Geçmişten Geleceğe Şehir ve Ekonomi|Türkiye’nin İşlevsel Bölgeleri ve Kalkınma Projeleri|Hizmet Sektörünün Ekonomideki Yeri|Küresel Ticaret|Türkiye Turizmi|Kültür Bölgeleri|Jeopolitik Konum|Ülkeler Arası Etkileşim|Çevre ve Toplum|Çevre Sorunları ve Türleri|Madenler ve Enerji Kaynaklarına Ait Kullanımın Çevresel Etkileri|Doğal Kaynak Kullanımının Çevresel Etkileri|Arazi Kullanımının Çevresel Etkileri|Küresel Çevre Sorunları|Doğal Kaynakların Sürdürülebilir Kullanımı|Doğal Çevrenin Sınırlılığı|Çevre Politikaları|Çevresel Örgütler ve Çevre Anlaşmaları|Ortak Doğal ve Kültürel Mirasa Yönelik Tehditler','s'),
D('AYT','afe','Felsefe','Felsefe’nin Konusu|Bilgi Felsefesi|Varlık Felsefesi|Ahlak Felsefesi|Sanat Felsefesi|Din Felsefesi|Siyaset Felsefesi|Bilim Felsefesi|İlk Çağ Felsefesi|MÖ 6. Yüzyıl – MS 2. Yüzyıl Felsefesi|MS 2. Yüzyıl – MS 15. Yüzyıl Felsefesi|15. Yüzyıl – 17. Yüzyıl Felsefesi|18. Yüzyıl – 19. Yüzyıl Felsefesi|20. Yüzyıl Felsefesi','s'),
D('AYT','amn','Mantık','Mantığa Giriş|Klasik Mantık|Mantık ve Dil|Sembolik Mantık','s'),
D('AYT','aps','Psikoloji','Psikoloji Bilimini Tanıyalım|Psikolojinin Temel Süreçleri|Öğrenme Bellek Düşünme|Ruh Sağlığının Temelleri','s'),
D('AYT','aso','Sosyoloji','Sosyolojiye Giriş|Birey ve Toplum|Toplumsal Yapı|Toplumsal Değişme ve Gelişme|Toplum ve Kültür|Toplumsal Kurumlar','s'),
D('AYT','adi','Din Kültürü','Dünya ve Ahiret|Kur’an’a Göre Hz. Muhammed|Kur’an’da Bazı Kavramlar|İnançla İlgili Meseleler|Yahudilik ve Hristiyanlık|İslam ve Bilim|Anadolu’da İslam|İslam Düşüncesinde Tasavvufi Yorumlar|Güncel Dini Meseleler|Hint ve Çin Dinleri','s'),
D('AYT','amt','Matematik','Temel Kavramlar|Sayı Basamakları|Bölme ve Bölünebilme|EBOB – EKOK|Rasyonel Sayılar|Basit Eşitsizlikler|Mutlak Değer|Üslü Sayılar|Köklü Sayılar|Çarpanlara Ayırma|Oran Orantı|Denklem Çözme|Problemler|Kümeler|Mantık|Fonksiyonlar|Polinomlar|2.Dereceden Denklemler|Binom|Permütasyon ve Kombinasyon|Olasılık|Veri – İstatistik|Karmaşık Sayılar|2.Dereceden Eşitsizlikler|Parabol|Trigonometri|Logaritma|Diziler|Limit|Türev|İntegral','ey'),
D('AYT','age','Geometri','Doğruda Açı|Üçgende Açı|Ek Çizimler|Özel Üçgenler|Açıortay|Kenarortay|Üçgende Eşlik – Benzerlik|Açı – Kenar Bağıntıları|Üçgende Alan|Üçgende Merkezler|Çokgenler|Özel Dörtgenler|Çember ve Daire|Analitik Geometri|Katı Cisimler (Uzay Geometri)|Çemberin Analitiği','ey'),
D('AYT','afz','Fizik','Vektörler|Kuvvet, Tork ve Denge|Kütle Merkezi|Basit Makineler|Hareket|Newton’un Hareket Yasaları|İş, Güç ve Enerji|Atışlar|İtme ve Momentum|Elektrik Alan ve Potansiyel|Paralel Levhalar ve Sığa|Manyetik Alan ve Manyetik Kuvvet|İndüksiyon, Alternatif Akım ve Transformatörler|Düzgün Çembersel Hareket|Dönme, Yuvarlanma ve Açısal Momentum|Kütle Çekim ve Kepler Yasaları|Basit Harmonik Hareket|Dalga Mekaniği|Atom Fiziğine Giriş ve Radyoaktivite|Modern Fizik|Modern Fiziğin Teknolojideki Uygulamaları','y'),
D('AYT','akm','Kimya','Kimya Bilimi|Atom ve Periyodik Sistem|Kimyasal Türler Arası Etkileşimler|Kimyasal Hesaplamalar|Kimyanın Temel Kanunları|Asit, Baz ve Tuz|Maddenin Halleri|Karışımlar|Doğa ve Kimya|Kimya Her Yerde|Modern Atom Teorisi|Gazlar|Sıvı Çözeltiler ve Çözünürlük|Kimyasal Tepkimelerde Enerji|Kimyasal Tepkimelerde Hız|Kimyasal Tepkimelerde Denge|Asit-Baz Dengesi|Çözünürlük Dengesi|Kimya ve Elektrik|Karbon Kimyasına Giriş|Organik Kimya|Enerji Kaynakları ve Bilimsel Gelişmeler','y'),
D('AYT','aby','Biyoloji','Sinir Sistemi|Endokrin Sistem|Duyu Organları|Destek ve Hareket Sistemi|Sindirim Sistemi|Dolaşım ve Bağışıklık Sistemi|Solunum Sistemi|Üriner Sistem (Boşaltım Sistemi)|Üreme Sistemi ve Embriyonik Gelişim|Komünite Ekolojisi|Popülasyon Ekolojisi|Genden Proteine|Canlılarda Enerji Dönüşümleri|Bitki Biyolojisi|Canlılar ve Çevre','y'),
D('YDT','ydt','İngilizce','Kelime Bilgisi|Gramer|Cloze Test|Okuma Parçaları|Paragraf Tamamlama|Diyalog'),
D('KPSS','kptr','Türkçe','Sözcükte ve Söz Öbeklerinde Anlam|Cümlede Anlam|Paragraf (Ana Düşünce, Başlık, Konu)|Dil Bilgisi (Ses, Yapı, Tür, Cümle)|Anlatım Bozukluklar|Noktalama İşaretleri ve Yazım Kuralları|Sözel Mantık ve Muhakeme'),
D('KPSS','kpmat','Matematik','Sayılar ve Doğal Sayılar|EBOB-EKOK, Bölme-Bölünebilme|Problemler (Yaş, İşçi-Havuz, Hareket)|Yüzde-Oran-Orantı, Kar-Zarar|Denklem ve Eşitsizlik|Sayı Dizileri ve Örüntü|Geometri (Alan, Çevre, Hacim)|Veri Yorumlama (Grafik, Tablo)|Mantık ve Küme'),
D('KPSS','kptar','Tarih','Atatürk İlke ve İnkılapları|Kurtuluş Savaşı ve Cumhuriyetin İlanı|Osmanlı Devleti (Son Dönem)|Türk-İslam Devletleri|İlk Türk Devletleri|Yakın Dönem Türk Tarihi'),
D('KPSS','kpcog','Coğrafya',"Türkiye'nin Fiziki Coğrafyası|Türkiye'nin Beşeri ve Ekonomik Coğrafyası|Dünya Coğrafyası|Harita Bilgisi ve Koordinat|İklim ve Bitki Örtüsü|Nüfus ve Yerleşme"),
D('KPSS','kphuk','Vatandaşlık','Anayasa Hukuku|İdare Hukuku|Temel Haklar ve Özgürlükler|Devletin Yapısı ve Organları|Uluslararası Kuruluşlar|Güncel Yasal Düzenlemeler'),
D('KPSS','kpgun','Güncel Bilgiler','Türkiye Gündemi ve Önemli Gelişmeler|Dünya Gündemi ve Uluslararası Zirveler|Ekonomi, Projeler ve Kurumlar|Bilim ve Teknoloji|Kültür, Sanat ve Spor')
];

let auth=null,ver=0,dirty=false,chain=Promise.resolve(),unsub=null;
let db=null,U=null,S=null,cur=null,saveT=0,mode='l',newId=null,popId=null;
/* YYYY-AA-GG (yerel saat); toLocaleDateString çok yavaş olduğu için elle */
const ymd=x=>x.getFullYear()+'-'+(x.getMonth()<9?'0':'')+(x.getMonth()+1)+'-'+(x.getDate()<10?'0':'')+x.getDate();
const today=()=>ymd(new Date());
const norm=n=>n.trim().toLocaleLowerCase('tr');
const valid=n=>/^[a-z0-9_çğıöşü]{3,20}$/.test(n);
const T=(p,ms=10000)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
const mail=n=>n.replace(/[^a-z0-9_]/g,c=>'-'+c.charCodeAt(0).toString(16))+'@users.yks.invalid';
/* Sabit hesap anahtarı kullanılır. Resmî hesap kendi ekranında da yarışmaz.
   Test hesabı ise eskisi gibi kendi sırasını görebilir. */
const lbExcluded=u=>u==='studora';
window.lbHide=u=>lbExcluded(u)||(u==='kerem'&&u!==me());
const dref=()=>db.collection('users').doc(auth.currentUser.uid);
/* 180 günden eski çalışma kayıtları gün+ders+tür bazında tek kayıta birleştirilir (toplamlar aynı kalır) */
function compactLog(o,days){days=days||180;if(!o.log||o.log.length<300)return;const c=new Date();c.setDate(c.getDate()-days);const cut=c.toLocaleDateString('sv'),keep=[],mp={};
  o.log.forEach(e=>{if(e.d>=cut){keep.push(e);return}const k=e.d+'|'+(e.s||'')+'|'+(e.k||''),x=mp[k];if(x){x.m+=e.m;x.t=Math.max(x.t||0,e.t||0)}else mp[k]={i:'c'+k.replace(/\W/g,'_'),d:e.d,s:e.s||'',m:e.m,t:e.t||0,k:e.k||''}});
  const old=Object.values(mp);if(old.length+keep.length<o.log.length)o.log=old.concat(keep)}
/* Kendi derslerin (S.cs=[{id,n}]): SUBJ'e "Derslerim" grubuyla eklenir; konuları S.ct'de tutulur (eklenen konularla aynı yapı) */
const CSG='Derslerim';
function csSync(o){for(let i=SUBJ.length-1;i>=0;i--)if(SUBJ[i].g===CSG)SUBJ.splice(i,1);((o&&o.cs)||[]).forEach(x=>{if(x&&x.id&&x.n)SUBJ.push({g:CSG,id:x.id,n:x.n,b:[],t:[]})})}
/* Her hesap (eskiler dahil) bir kez "Normal" duvar kağıdına geçer; sonra Ayarlar'dan değiştirilen seçim korunur */
const full=d=>{const o=full0(d);if(!o.wpv){o.wp='normal';o.wpv=1}csSync(o);migTopics(o);applyCt(o);compactLog(o);return o};
const full0=d=>Object.assign({st:{},rv:{},days:{},hid:{},last:{},ds:{},run:0,dg:4,goal:'2027-06-19',track:'s',sk:{},rp:{},rpOff:false,fzd:{},fg:{},sb:{},gt:[],den:[],nt:[],plan:null,pill:{x:'r',y:'t'}},d);
/* Sunucu yavaşsa/yanıt vermezse cihazdaki önbellekten açılır (giriş ekranına düşmesin); sonra watch() güncel sürümü getirir */
async function pull(){let s;try{s=await T(dref().get({source:'server'}),9000)}catch(e){try{s=await dref().get({source:'cache'})}catch(x){throw e}if(!s.exists)throw e}if(!s.exists){ver=0;return null}ver=s.data().v;return JSON.parse(s.data().j)}
/* Yazma: sunucudaki sürüm bizimkinden yeniyse üzerine yazılmaz, önce güncel kayıt alınır. */
function write(){const run=async()=>{if(!dirty||!S)return;dirty=false;const r=dref(),base=ver;let j=JSON.stringify(S);
  /* Firestore belge sınırı 1 MB: 800 KB'ı geçerse daha sert sıkıştır, hâlâ büyükse uyar */
  if(j.length>800000){compactLog(S,45);j=JSON.stringify(S);if(j.length>980000)toast('Verin Firestore belge sınırına (1 MB) yaklaştı: eski notları/kayıtları temizle')}
  try{await db.runTransaction(async x=>{const s=await x.get(r);if((s.exists?s.data().v:0)!==base)throw new Error('stale');x.set(r,{j,v:base+1})});ver=base+1;frPub()}
  catch(e){if(e.message==='stale'){S=full(await pull());dirty=false;render();toast('Başka cihazda değişmiş, son işlemi tekrarla')}else{dirty=true;toast('Kaydedilemedi, internetini kontrol et');clearTimeout(saveT);saveT=setTimeout(write,8000)}}};
  return chain=chain.then(run).catch(()=>{})}
function save(){dirty=true;clearTimeout(saveT);saveT=setTimeout(write,2000)}
function watch(){unsub=dref().onSnapshot(s=>{if(!S||dirty||s.metadata.hasPendingWrites||!s.exists||s.data().v<=ver)return;ver=s.data().v;S=full(JSON.parse(s.data().j));render()},()=>{})}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&dirty){clearTimeout(saveT);write()}});
addEventListener('online',()=>{if(dirty)write()});
addEventListener('beforeunload',e=>{if(dirty){write();e.preventDefault();e.returnValue=''}});
let tt=0;function toast(m){const t=$('#toast');t.replaceChildren(uiArt(m));t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2400)}
const mine=()=>{const own=SUBJ.filter(s=>s.g===CSG);if(S.exam==='kpss')return SUBJ.filter(s=>s.g==='KPSS').concat(own);const p=S.parts||[];return SUBJ.filter(s=>s.g==='TYT'?p.includes('tyt'):s.g==='AYT'?p.includes('ayt')&&(!s.k||s.k.includes(S.track)):s.g==='YDT'?p.includes('ydt'):false).concat(own)};
const visible=()=>mine().filter(s=>!S.hid[s.id]);
const pct=s=>{const n=s.t.length;if(!n)return 0;let p=0;s.t.forEach((_,i)=>p+=(S.st[s.id+'.'+i]||0)==2?1:(S.st[s.id+'.'+i]||0)==1?.5:0);return Math.round(p/n*100)};
function touch(){S.days[today()]=S.days[today()]||0}
/* Seri: çalışılan gün sayılır; 'fzd' (seri dondurucu ile korunan günler) kesinti sayılmaz; haftada bir boş gün kendiliğinden bağışlanır */
function streakCalc(days,fzd,end){let c=0,miss=-99;for(let i=0;i<500;i++){const d=new Date(end);d.setDate(d.getDate()-i);const k=d.toLocaleDateString('sv');if(days[k]!=null)c++;else if(fzd&&fzd[k])continue;else if(i===0)continue;else if(i-miss>7)miss=i;else break}return c}
function streak(){return streakCalc(S.days,S.fzd,new Date())}
/* çalışma kayıtları */
function recalc(){const nd={},ds={};Object.keys(S.days).forEach(k=>nd[k]=0);S.log.forEach(e=>{nd[e.d]=(nd[e.d]||0)+e.m;const o=(ds[e.d]=ds[e.d]||{});o[e.s]=(o[e.s]||0)+e.m});S.days=nd;S.ds=ds}
function migrate(){if(S.log)return;S.log=[];let n=0;Object.keys(S.days).forEach(d=>{const ds=(S.ds&&S.ds[d])||{};let sum=0;Object.keys(ds).forEach(s=>{sum+=ds[s];S.log.push({i:'m'+n++,d,s,m:ds[s]})});if(S.days[d]>sum)S.log.push({i:'m'+n++,d,s:'',m:S.days[d]-sum})});recalc()}
function addMin(sid,m,d,k){d=d||today();const id='a'+Date.now().toString(36)+Math.random().toString(36).slice(2,5);S.log.push({i:id,d,s:sid||'',m,t:Date.now(),k:k||''});S.days[d]=S.days[d]||0;newId=id;recalc()}
function delLog(id){const e=S.log.find(x=>x.i===id);if(!e)return;const el=document.getElementById('lg-'+id);if(el)el.classList.add('rm');
  setTimeout(()=>{S.log=S.log.filter(x=>x.i!==id);recalc();if(!S.days[e.d])delete S.days[e.d];save();render();toast('Kayıt silindi')},el?340:0)}
const fmtT=m=>{const x=Math.floor(m/60),r=m%60;return x?x+' sa '+r+' dk':r+' dk'};
const fmtD=m=>(m/1440).toLocaleString('tr',{minimumFractionDigits:1,maximumFractionDigits:1});
function dhm(m){const d=Math.floor(m/1440),x=Math.floor(m%1440/60),r=m%60;return [d&&d+' gün',x&&x+' saat',r&&r+' dk'].filter(Boolean).join(' ')||'0 dk'}
function tween(el,to,fmt){const from=el._v||0;el._v=to;cancelAnimationFrame(el._r);if(from===to||RM){el.textContent=fmt(to);return}const t0=performance.now(),st=t=>{const k=Math.min(1,(t-t0)/800),e=1-Math.pow(1-k,3);el.textContent=fmt(Math.round(from+(to-from)*e));if(k<1)el._r=requestAnimationFrame(st)};el._r=requestAnimationFrame(st)}
function totals(){const m=S.log.reduce((a,e)=>a+e.m,0);$$('.tot-h').forEach(e=>tween(e,m,fmtT));$$('.tot-d').forEach(e=>tween(e,m,fmtD));$$('.tot-b').forEach(e=>e.textContent=dhm(m))}
const TC='<div class="ey">Toplam çalışma</div><div class="tcr"><div><div class="big tot-h">0 dk</div><div class="mut sm tot-b"></div></div><div class="dy"><div class="big tot-d">0,0</div><div class="mut sm">gün (24 saat)</div></div></div>';
$$('.slot-tot').forEach((e,i)=>{const c=h('button',{class:'card'+(i?'':' pr'),'data-g':'calisma'});c.innerHTML=TC;if(i)c.removeAttribute('data-g');e.replaceWith(c)});
const DLF=new Intl.DateTimeFormat('tr',{day:'numeric',month:'long',weekday:'short'}),WDF=new Intl.DateTimeFormat('tr',{weekday:'short'}),DLC={};
const dlabel=d=>{const t=today();if(DLC.t!==t){for(const k in DLC)delete DLC[k];DLC.t=t;DLC.y=addD(t,-1)}return d===t?'Bugün':d===DLC.y?'Dün':(DLC['_'+d]||(DLC['_'+d]=DLF.format(new Date(d+'T12:00'))))};
const TIMER_EXTRA=[['x:paragraf','Paragraf'],['x:kitap','Kitap okuma'],['x:soru','Soru çözümü'],['x:deneme','Deneme'],['x:diger','Diğer']];
const timerExtraName=sid=>(TIMER_EXTRA.find(x=>x[0]===sid)||[])[1]||'Diğer';
/* renk sırası: sonradan eklenen Güncel Bilgiler kendi rengini alır, diğer derslerin (kendi eklediklerin dahil) renkleri kaymaz */
const col=sid=>{if(sid==='tekrar')return'#30b0c7';if(sid==='kpgun')return'#e8590c';if(TIMER_EXTRA.some(x=>x[0]===sid))return'#868e96';let i=SUBJ.findIndex(x=>x.id===sid);if(i>SUBJ.findIndex(x=>x.id==='kpgun'))i--;return i<0?'#8e8e93':'hsl('+(i*47%360)+',60%,58%)'};
const lgName=sid=>sid==='tekrar'?'Tekrar':(TIMER_EXTRA.some(x=>x[0]===sid)?timerExtraName(sid):(SUBJ.find(x=>x.id===sid)||{n:'Diğer'}).n);
function logs(){const L=$('#logs');L.replaceChildren();
  const es=[...S.log].sort((a,b)=>b.d.localeCompare(a.d)||(b.t||0)-(a.t||0));
  if(!es.length){L.append(h('div',{class:'grp'},h('div',{class:'empty',text:'Henüz kayıt yok. Sayacı başlat ya da “Süre Ekle” ile elle gir.'})));return}
  let cd='',g=null;
  es.forEach(e=>{if(e.d!==cd){cd=e.d;L.append(h('div',{class:'gl',style:'margin-top:14px;font-size:12px',text:dlabel(e.d)}));g=h('div',{class:'grp'});L.append(g)}
    const sb=SUBJ.find(x=>x.id===e.s);
    g.append(h('button',{class:'row lg'+(e.i===newId?' new':''),id:'lg-'+e.i,onclick:()=>editLog(e)},[h('span',{class:'dot',style:'background:'+col(e.s)}),h('span',{class:'n'},[lgName(e.s),...(tpName(e.tp)?[h('small',{text:tpName(e.tp)})]:[])]),h('span',{class:'val',text:fmtT(e.m)})]))});
  newId=null}
/* sheet */
/* Alt pencereler: telefonun geri tuşu/hareketi sayfadan çıkmak yerine pencereyi kapatır; Esc de kapatır.
   Her pencere geçmişe bir kayıt ekler; düğmeyle kapanınca o kayıt geri alınır. */
const SHX={st:[],n:0,back:0,q:[]};
function shPush(id){if(SHX.back){SHX.q.push(id);return}try{history.pushState({sheet:id},'')}catch(e){}}
addEventListener('popstate',e=>{if(SHX.back){SHX.back--;if(!SHX.back){const q=SHX.q.splice(0);q.forEach(id=>{if(SHX.st.some(x=>x.id===id))shPush(id)})}return}
  const top=SHX.st[SHX.st.length-1];if(top&&!(e.state&&e.state.sheet===top.id))top.close(true)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&SHX.st.length&&!document.querySelector('.cmdk'))SHX.st[SHX.st.length-1].close()});
function openSheet(build,kind){
  const root=$('#sheets'),sc=h('div',{class:'scrim'}),sh=h('div',{class:'sheet '+(kind||''),role:'dialog','aria-modal':'true'});let c=0;const id=++SHX.n;
  const chooser=kind==='room-choice';
  if(chooser)sc.classList.add('room-choice');
  const close=(fromBack,after)=>{if(c)return;c=1;SHX.st=SHX.st.filter(x=>x.id!==id);
    let backed=false;
    if(fromBack!==true){const qi=SHX.q.indexOf(id);if(qi>=0)SHX.q.splice(qi,1);else if(history.state&&history.state.sheet===id){SHX.back++;backed=true;history.back()}}
    const opened=sh.classList.contains('in');
    sc.classList.remove('in');sh.classList.remove('in');
    sc.style.pointerEvents=sh.style.pointerEvents='none';sh.inert=true;
    let done=false,timer;
    const finish=()=>{
      if(done)return;
      done=true;clearTimeout(timer);sc.remove();sh.remove();
      if(!chooser||typeof after!=='function')return;
      /* Panelin geçmiş kaydı geri alınırken (history.back) yeni sayfaya geçilirse, gecikmeli gelen geri gitme
         yeni sayfayı da geri alır (Odalar açılmıyordu). Önce geri gitmenin bitmesini bekle, sonra devam et. */
      if(!backed||!SHX.back){after();return}
      let ran=false;const run=()=>{if(ran)return;ran=true;removeEventListener('popstate',onPop);clearTimeout(safety);after()};
      const onPop=()=>{if(!SHX.back)setTimeout(run,0)};
      addEventListener('popstate',onPop);const safety=setTimeout(run,700);
    };
    if(!opened||RM){finish();return}
    sh.addEventListener('transitionend',e=>{if(e.target===sh&&e.propertyName==='transform')finish()});
    timer=setTimeout(finish,chooser?230:275)};
  SHX.st.push({id,close});shPush(id);
  sc.onclick=close;[].concat(build(close)).forEach(n=>sh.append(n));
  /* başlık satırı yoksa (uzun listeler) sağ üstte sabit bir kapatma düğmesi olur */
  if(kind!=='act'&&!sh.querySelector(':scope>.sh')){const x=h('button',{type:'button',class:'sh-x','aria-label':'Kapat',onclick:()=>close()});x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';sh.prepend(x)}
  root.append(sc,sh);
  const show=()=>{if(c)return;sc.classList.add('in');sh.classList.add('in')};
  if(RM)show();else requestAnimationFrame(()=>requestAnimationFrame(show));
  return close}
function confirmDel(e){const sb=SUBJ.find(x=>x.id===e.s);
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:lgName(e.s)+' · '+fmtT(e.m)+' · '+dlabel(e.d)+'. Bu kayıt silinsin mi?'}),h('button',{class:'ab red',text:'Kaydı Sil',onclick:()=>{c();delLog(e.i)}})]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}
/* Ders değiştirilebilir ve süre azaltılabilir. Tarih korunur. */
function editLog(e){
  openSheet(close=>{
    const sel=h('select',{},[...visible().map(s=>h('option',{value:s.id,text:s.n})),...TIMER_EXTRA.map(([id,n])=>h('option',{value:id,text:'Diğer · '+n})),h('option',{value:'tekrar',text:'Tekrar'})]);
    if(![...sel.options].some(o=>o.value===e.s))sel.prepend(h('option',{value:e.s,text:lgName(e.s)}));
    sel.value=e.s;
    const original=e.m,limit=Math.max(0,Math.floor(original-1));
    const amount=h('input',{type:'number',inputmode:'numeric',class:'nm',min:0,max:limit,step:1,placeholder:'0',
      'aria-label':'Azaltılacak dakika',style:'width:76px'});
    const preview=h('b',{'aria-live':'polite'});
    const submit=h('button',{type:'button',class:'tb b',text:'Kaydet',onclick:saveIt});
    const steps=[1,5,15,30];
    const quick=steps.map(n=>h('button',{type:'button',class:'qc',text:'−'+n+' dk',onclick:()=>{
      amount.value=(amount.valueAsNumber||0)+n;update()
    }}));
    const reset=h('button',{type:'button',class:'qc',text:'Sıfırla',onclick:()=>{amount.value='';update()}});
    function update(){
      const n=Number(amount.value),ok=amount.validity.valid&&Number.isInteger(n)&&n>=0&&n<=limit;
      submit.disabled=!ok;
      preview.textContent=ok?fmtT(original-n):'0–'+limit+' dk gir';
      preview.style.color=ok?'var(--ink)':'var(--red)';
      quick.forEach((b,i)=>{b.disabled=!ok||n+steps[i]>limit;b.style.opacity=b.disabled?'.38':'1'});
      return ok
    }
    function saveIt(){
      if(!update())return amount.focus();
      const n=Number(amount.value);
      if(!n&&sel.value===e.s)return close();
      if(!S.log.includes(e)||e.m!==original){close();return toast('Kayıt değişti. Tekrar açıp dene.')}
      e.s=sel.value;e.m=original-n;
      close();recalc();save();render();
      toast(n?'Yeni süre · '+fmtT(e.m):'Ders güncellendi: '+lgName(e.s))
    }
    amount.oninput=update;
    amount.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();saveIt()}};
    update();
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:'Kaydı Düzenle'}),submit]),
      h('div',{class:'grp'},[
        h('label',{class:'row fr'},[h('span',{text:'Ders'}),sel]),
        h('div',{class:'row fr'},[h('span',{text:'Tarih'}),h('span',{class:'mut',text:dlabel(e.d)})]),
        h('div',{class:'row fr'},[h('span',{text:'Kayıtlı süre'}),h('span',{class:'mut',text:fmtT(original)})]),
        ...(limit?[h('label',{class:'row fr'},[h('span',{text:'Süre azalt'}),h('span',{class:'dur'},[amount,'dk'])]),
          h('div',{class:'row fr'},[h('span',{text:'Yeni süre'}),preview])]:[])]),
      ...(limit?[h('div',{class:'qs'},[...quick,reset])]:[h('p',{class:'mut sm',text:'Kayıtta en az 1 dakika kalmalı.'})]),
      h('div',{class:'ag'},h('button',{class:'ab red',text:'Kaydı Sil',onclick:()=>{close();setTimeout(()=>confirmDel(e),350)}}))]})}
function openAdd(){
  openSheet(close=>{
    const opts=()=>[...visible().map(s=>h('option',{value:s.id,text:(s.g==='KPSS'||s.g===CSG?'':s.g+' · ')+s.n})),...TIMER_EXTRA.map(([id,n])=>h('option',{value:id,text:'Diğer · '+n})),h('option',{value:'tekrar',text:'Tekrar'}),h('option',{value:'__cs',text:'＋ Kendi dersini ekle…'})];
    const sel=h('select',{},opts());sel.value=$('#tsub').options.length?$('#tsub').value:(cur||'');let pv=sel.value;
    sel.onchange=()=>{if(sel.value!=='__cs'){pv=sel.value;return}sel.value=pv;if(window.csAdd)csAdd(id=>{sel.replaceChildren(...opts());sel.value=id;pv=id})};
    const H=h('input',{type:'number',inputmode:'numeric',min:0,max:24,value:0,class:'nm'}),M=h('input',{type:'number',inputmode:'numeric',min:0,max:59,value:30,class:'nm'}),D=h('input',{type:'date',value:today(),max:today()});
    const tot=()=>(+H.value||0)*60+(+M.value||0);
    const add=()=>{const m=tot();if(m<1)return toast('Bir süre gir');if(m>1440)return toast('En fazla 24 saat');if(!D.value||D.value>today())return toast('Geçerli bir tarih seç');close();setTimeout(()=>{addMin(sel.value,m,D.value);save();render();toast('+'+fmtT(m)+' eklendi')},300)};
    const q=(l,v)=>h('button',{class:'qc',text:l,onclick:()=>{const t=Math.min(1440,tot()+v);H.value=Math.floor(t/60);M.value=t%60}});
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:'Süre Ekle'}),h('button',{class:'tb b',text:'Ekle',onclick:add})]),
      h('div',{class:'grp'},[h('label',{class:'row fr'},[h('span',{text:'Ders'}),sel]),h('label',{class:'row fr'},[h('span',{text:'Tarih'}),D]),h('div',{class:'row fr'},[h('span',{text:'Süre'}),h('span',{class:'dur'},[H,'sa',M,'dk'])])]),
      h('div',{class:'qs'},[q('+15 dk',15),q('+30 dk',30),q('+1 sa',60),q('+2 sa',120),h('button',{class:'qc',text:'Sıfırla',onclick:()=>{H.value=0;M.value=0}})])]})}
/* segmented */
function segSet(el,v){const bs=[...el.querySelectorAll('button')],b=bs.find(x=>x.dataset.v===v)||bs[0],t=el.querySelector('.th');bs.forEach(x=>x.classList.toggle('on',x===b));el.dataset.val=b.dataset.v;if(!b.offsetWidth)return;const f=!t.dataset.r;if(f)t.style.transition='none';t.style.width=b.offsetWidth+'px';t.style.transform='translateX('+b.offsetLeft+'px)';if(f){t.offsetWidth;t.style.transition='';t.dataset.r=1}}
const segFix=()=>$$('.seg').forEach(e=>segSet(e,e.dataset.val||''));
addEventListener('resize',segFix);
const statEl=(v,l)=>h('div',{class:'card stat'},[h('div',{class:'v',text:v}),h('div',{class:'mut',text:l})]);
const TRK={s:'Sözel',e:'Eşit Ağırlık',y:'Sayısal',d:'Dil',x:''};
const WP=[['','Yok'],['normal','Normal'],['kareli','Kareli Defter'],['seker','Şeker'],['aurora','Aurora'],['okyanus','Okyanus'],['kozmos','Kozmos'],['safak','Şafak'],['mercan','Mercan'],['zumrut','Zümrüt']];
const wpPhoto=()=>{try{return localStorage.getItem('yks:wp:'+U)}catch(e){return null}};
/* cihaz türü elle seçilmez: ekran genişliğinden anlaşılır */
function dvApply(){const R=document.documentElement;if(!S){R.removeAttribute('data-dv');return}S.dv=dvAuto();if(R.getAttribute('data-dv')!==S.dv)R.setAttribute('data-dv',S.dv)}
addEventListener('resize',()=>{if(S&&S.dv!==dvAuto()){dvApply();wpApply();place(false)}});
function wpApply(){const R=document.documentElement,ph=S&&wpPhoto();let k=S?S.wp||'':'';if(k==='foto'&&!ph)k='';if(k&&k!=='foto'&&!WP.some(x=>x[0]===k))k='';
  {const sig=(S?1:0)+'|'+k+'|'+(k==='foto'?ph:'')+'|'+WP.length;if(sig===wpApply.sig&&$('#wps')&&$('#wps').childElementCount)return;wpApply.sig=sig}
  if(!k){R.removeAttribute('data-wp');R.style.removeProperty('--wp')}else{R.setAttribute('data-wp',k);const veil='color-mix(in srgb,var(--bg) 45%,transparent)';R.style.setProperty('--wp',k==='foto'?'linear-gradient('+veil+','+veil+'),url("'+wpUrl(ph)+'") center/cover':'var(--w-'+k+')')}
  if(!S)return;const g=$('#wps');g.replaceChildren(...WP.concat(ph?[['foto','Fotoğrafım']]:[]).map(([id,n])=>h('button',{class:k===id?'on':'',text:n,style:'background:'+(id==='foto'?'url("'+ph+'") center/cover':id?'var(--w-'+id+')':'var(--bg)')+(id==='foto'?';color:#fff;text-shadow:0 1px 3px #000':''),onclick:()=>{S.wp=id;save();wpApply()}})))}
/* duvar kağıdı: ekran oranına ortadan kırpılır, ekranın gerçek piksel sayısında saklanır (büyütülüp bulanıklaşmaz) */
function wpFit(im,aspect,maxSide,maxLen,shade){
  let cw=im.width,ch=im.height;if(cw/ch>aspect)cw=Math.round(ch*aspect);else ch=Math.round(cw/aspect);
  let k=Math.min(1,maxSide/Math.max(cw,ch)),out='';
  for(let n=0;n<8;n++){const c=document.createElement('canvas');c.width=Math.max(1,Math.round(cw*k));c.height=Math.max(1,Math.round(ch*k));
    const x=c.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(im,(im.width-cw)/2,(im.height-ch)/2,cw,ch,0,0,c.width,c.height);
    if(shade)shade(x,c);
    for(const q of [.92,.87,.82,.76]){out=c.toDataURL('image/jpeg',q);if(out.length<=maxLen)return out}
    k*=.88}
  return out.length<=maxLen?out:''}
const scrPx=()=>{const r=Math.min(3,window.devicePixelRatio||1);return[Math.round(screen.width*r),Math.round(screen.height*r)]};
/* büyük data: adresi CSS değişkenine yazmak yerine blob adresi */
let wpSrc='',wpBlob='';
function wpUrl(d){if(d!==wpSrc){try{const b=atob(d.slice(d.indexOf(',')+1)),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);if(wpBlob)URL.revokeObjectURL(wpBlob);wpBlob=URL.createObjectURL(new Blob([a],{type:'image/jpeg'}));wpSrc=d}catch(e){return d}}return wpBlob}
$('#wpadd').onclick=()=>$('#wpfile').click();
$('#wpfile').onchange=e=>{const f=e.target.files[0];e.target.value='';if(!f||!S)return;const im=new Image(),url=URL.createObjectURL(f);
  im.onload=()=>{const [w,hh]=scrPx(),data=wpFit(im,w/hh,2800,1700000);URL.revokeObjectURL(url);
    try{if(!data)throw 0;localStorage.setItem('yks:wp:'+U,data)}catch(x){toast('Fotoğraf kaydedilemedi');return}S.wp='foto';save();wpApply()};
  im.onerror=()=>{URL.revokeObjectURL(url);toast('Bu dosya açılamadı')};im.src=url};
/* Konu Takibi: ders kartı (halka, sayılar, çubuk), sekme sayıları, ders bitince kutlama */
const KTP={};
function ktHero(sub){const H=$('#kt-hero');H.hidden=false;let d=0,w=0;sub.t.forEach((_,i)=>{const v=S.st[sub.id+'.'+i]||0;if(v==2)d++;else if(v==1)w++});
  const n=sub.t.length,l=n-d-w,p=pct(sub);H.style.setProperty('--sc',col(sub.id));
  $('#kt-g').textContent=sub.g+' · '+n+' konu';$('#stitle').textContent=sub.n;$('#kt-pct').textContent='%'+p;$('#kt-ring').style.setProperty('--kp',p);
  $('#sbar').style.width=(n?d/n*100:0)+'%';$('#kt-wb').style.width=(n?w/n*100:0)+'%';$('#kt-d').textContent=d;$('#kt-w').textContent=w;$('#kt-l').textContent=l;
  const prev=KTP[sub.id];KTP[sub.id]=p;if(prev!=null&&prev<100&&p===100&&!RM)ktParty(H);
  const rv=sub.t.filter((_,i)=>S.rv[sub.id+'.'+i]).length,c=[n,l,w,d,rv];$$('#flt button').forEach((b,i)=>{const sm=b.querySelector('small');if(sm)sm.textContent=c[i]?String(c[i]):''});
  requestAnimationFrame(()=>segSet($('#flt'),$('#flt').dataset.val||''))}
function ktFocus(sm){const c=$('#chips .kt-chip.on');if(c&&$('#chips').style.display!=='none')c.scrollIntoView({behavior:sm&&!RM?'smooth':'auto',block:'nearest',inline:'center'});if(sm){studoraMotion.reveal($('#kt-hero'));studoraMotion.reveal($('#list'))}}
function ktDone(b){if(RM)return;const r=b.getBoundingClientRect(),row=b.closest('.row');if(row){row.classList.remove('kt-fl');void row.offsetWidth;row.classList.add('kt-fl')}
  for(let i=0;i<10;i++){const p=h('i',{class:'kt-sp'}),a=i/10*Math.PI*2,d=26+Math.random()*16;p.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px';document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+Math.sin(a)*d+'px)) scale(.2)',opacity:0}],{duration:520,easing:'cubic-bezier(.2,.8,.3,1)'}).finished.then(()=>p.remove())}}
function ktParty(H){const r=H.getBoundingClientRect(),C=['#d6f43c','#fff','#ff8ad8','#8fd3ff','#5cf0a6'];toast('Tebrikler! Bu dersin tüm konuları bitti');
  for(let i=0;i<36;i++){const p=h('i',{class:'kt-sp'}),a=-Math.PI/2+(Math.random()-.5)*2.4,d=120+Math.random()*180,s=5+Math.random()*7;p.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;width:'+s+'px;height:'+s+'px;background:'+C[i%5];document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+(Math.sin(a)*d+140)+'px)) rotate('+(Math.random()*600)+'deg)',opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>p.remove())}}
addEventListener('hashchange',e=>{if(location.hash==='#konu')setTimeout(()=>ktFocus(false),/#soru$/.test(e.oldURL||'')?700:60)});
/* Akıcılık: her kayıtta yalnızca açık sayfa (ve yana kaydırılan eşi) çizilir; gizli sayfalar "kirli" işaretlenir, açılınca çizilir */
const PGRP=[['konu','soru'],['plan','hafta'],['isi','analiz']],DIRTY=new Set();
const PV=p=>{if(!curP)return true;const g=PGRP.find(x=>x.includes(p));if(p===curP||(g&&g.includes(curP))){DIRTY.delete(p);return true}DIRTY.add(p);return false};
function render(){
  wpApply();dvApply();
  $('#me').textContent=$('#hi').textContent=dec(me())||S.u;$('#trkn').textContent=examLabel();applyExamLabels();
  const vs=visible();let tot=0,done=0;
  vs.forEach(s=>s.t.forEach((_,i)=>{tot++;if(S.st[s.id+'.'+i]==2)done++}));
  const overall=vs.length?Math.round(vs.reduce((a,s)=>a+pct(s)*s.t.length,0)/Math.max(tot,1)):0;
  const tdp=Math.min(100,Math.round((S.days[today()]||0)/((S.dg||4)*60)*100)),ld=[...S.den].sort((a,b)=>a.d.localeCompare(b.d)||a.t-b.t).pop(),pl=S.plan?S.plan.it:[];
  if(PV('home'))$('#stats').replaceChildren(stW('%'+tdp,'Bugünkü hedef','plan'),stW(ld?fn(nets(ld)):'—','Son deneme neti','analiz'),stW(String(dueList().length),'Tekrar zamanı','tekrar'),stW(pl.length?pl.filter(x=>x.x).length+'/'+pl.length:'—','Bugünün planı','plan'),statEl(String(streak())+' gün','Gün serisi'),statEl('%'+overall,'Genel ilerleme'));
  if(PV('konu')){const ch=$('#chips'),sl=ch.scrollLeft;ch.replaceChildren();let g='';
  vs.forEach(s=>{if(s.g!==g){g=s.g;ch.append(h('span',{class:'cg',text:g}))}
    const p=pct(s);ch.append(h('button',{class:'chip kt-chip'+(cur===s.id?' on':'')+(p>=100?' full':''),style:'--sc:'+col(s.id)+';--kp:'+p,'data-sid':s.id,onclick:e=>{const ch2=e.currentTarget;cur=s.id;S.last={sid:s.id};save();render();ktFocus(true)}},[h('i',{class:'kt-mr'}),s.n,h('small',{text:'%'+p})]))});{const gt=S.gt||[],gd=gt.filter(x=>x.d).length,gp=gt.length?Math.round(gd/gt.length*100):0;
    ch.append(h('span',{class:'cg',text:'Diğer'}),h('button',{class:'chip kt-chip'+(cur==='_g'?' on':''),style:'--sc:#8b5cf6;--kp:'+gp,'data-sid':'_g',onclick:()=>{cur='_g';render();ktFocus(true)}},[h('i',{class:'kt-mr'}),'Genel çalışma',h('small',{text:gt.length?'%'+gp:'+'})]),
      h('button',{class:'chip kt-chip kt-add',type:'button',onclick:()=>{if(window.csAdd)csAdd(id=>{cur=id;S.last={sid:id};save();render();ktFocus(true)})}},'＋ Ders ekle'))}
  ch.scrollLeft=sl;
  if(cur!=='_g'&&!vs.find(s=>s.id===cur))cur=(vs[0]&&vs[0].id)||'_g';
  const sub=SUBJ.find(s=>s.id===cur),L=$('#list');
  if(!sub&&cur==='_g'){gtRender(L)}
  else if(!sub){L.replaceChildren(h('div',{class:'empty',text:S.exam==='genel'?'Serbest çalışmada hazır konu listesi yok. Süreni, sorularını ve hedeflerini takip etmeye devam edebilirsin.':'Tüm dersler gizli. Ayarlar’dan geri açabilirsin.'}));$('#stitle').textContent='';$('#sbar').style.width='0';$('#kt-hero').hidden=true;$$('.kt-tools,.kt-help').forEach(e=>e.hidden=true)}
  else{
    $$('.kt-tools,.kt-help').forEach(e=>e.hidden=false);ktHero(sub);
    const q=norm($('#q').value),f=$('#flt').dataset.val||'';L.replaceChildren();
    const qOn=typeof qdGet==='function'&&S.exam!=='kpss';$('.kt-help').dataset.qd=qOn&&window.QY&&window.QY[sub.id]&&/^(TYT|AYT)$/.test(sub.g)?'1':'';
    sub.t.forEach((name,i)=>{const id=sub.id+'.'+i,r=S.rv[id],qv=qOn?qdGet(sub,name):null;let v=S.st[id]||0;
      if(q&&!norm(name).includes(q))return;
      if(f==='r'?!r:(f!==''&&String(v)!==f))return;
      const star=h('button',{class:'star'+(r?' on':''),title:'Tekrar listesi',onclick:e=>{e.stopPropagation();r?delete S.rv[id]:S.rv[id]=1;save();render()}});star.innerHTML=svg('star');
      L.append(h('div',{class:'row kt-row'+(v==2?' d':v==1?' w':'')+(S.last.tid===id?' hl':'')+(popId===id?' pop':''),id:'t-'+id,style:'cursor:pointer;--sc:'+col(sub.id),onclick:()=>{EX.has(id)?EX.delete(id):EX.add(id);render()}},[
        h('span',{class:'kt-no',text:String(i+1).padStart(2,'0')}),
        h('button',{class:'st s'+v,text:['','',v==2?'✓':''][v],'aria-label':['Çalışılıyor olarak işaretle','Bitti olarak işaretle','Bitti, geri al'][v],onclick:e=>{e.stopPropagation();if(v==1)ktDone(e.currentTarget);tick(id,sub.id)}}),
        h('div',{class:'n'},[name,...(qv==null?[]:[qdEl(qv,name)]),h('small',{text:['Başlanmadı','Çalışılıyor','Bitti'][v]+sTxt(id)})]),chv(id),star]));if(EX.has(id))L.append(sEl(id))});
    if(!L.children.length)L.append(h('div',{class:'empty',text:'Eşleşen konu yok.'}));
    L.append(h('button',{class:'row',onclick:()=>addTopic(sub.id)},h('span',{class:'tb',style:'padding:0',text:'＋ Konu ekle'})));
  }
  popId=null}
  if(PV('plan')){const wk=$('#week');wk.replaceChildren();const days=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);days.push(d)}
  const mx=Math.max(60,...days.map(d=>S.days[ymd(d)]||0));
  days.forEach(d=>{const k=ymd(d),m=S.days[k]||0,box=h('div',{class:'col'}),stack=h('div',{class:'stk',style:'height:'+Math.round(m/mx*60)+'px'});
    Object.entries(S.ds[k]||{}).forEach(([sid,v])=>{const sb=SUBJ.find(x=>x.id===sid);stack.append(h('i',{style:'flex:'+v+';background:'+col(sid),title:lgName(sid)+': '+v+' dk'}))});
    box.append(stack,WDF.format(d),h('b',{text:m?String(m):'',style:'font-weight:600'}));wk.append(box)})}
  const gm=(S.dg||4)*60,tm=S.days[today()]||0,gp=Math.min(100,Math.round(tm/gm*100));$('#ring').style.setProperty('--p',gp);$('#ringt').textContent=gp+'%';$('#dgv').textContent=(S.dg||4).toLocaleString('tr')+' sa';
  const ts=$('#tsub');if(S.run&&S.rs==='')S.rs='x:diger';const pv=S.run?(S.rs||''):(ts.options.length?ts.value:cur);ts.replaceChildren(...vs.map(s=>h('option',{value:s.id,text:s.g+' · '+s.n})),...TIMER_EXTRA.map(([id,n])=>h('option',{value:id,text:'Diğer · '+n})),h('option',{value:'tekrar',text:'Tekrar'}));ts.value=pv;ts.disabled=false;tkFill();   /* sayaç çalışırken de ders değişebilir: süre parçalara bölünür */
  if(PV('isi'))heat();if(PV('rozet'))badges();clock();cd();if(PV('sayac'))rem();totals();if(PV('calisma'))logs();if(PV('tekrar'))pgTekrar();if(PV('plan'))pgPlan();if(PV('analiz'))pgAn();if(PV('notlar'))pgNot();
  $('#goal').value=S.goal;
  try{if(typeof xpRender==='function')xpRender()}catch(e){}if(typeof spTick==='function')spTick();
}
let pn=0;
function clock(){pillUpd();const c=$('#clock'),g=$('#tgo'),z=$('#tpz');c.classList.toggle('run',!!S.run&&!S.pa);z.classList.toggle('hide',!S.run);z.classList.toggle('resume',!!S.pa);stx(z,S.pa?'Devam Et':'Duraklat');g.classList.toggle('red',!!S.run);if(!S.run){stx(c,'00:00');stx(g,'Başlat');return}const s=Math.floor(runMs()/1000);{const H=Math.floor(s/3600),p=n=>String(n).padStart(2,'0');stx(c,(H?H+':':'')+p(Math.floor(s%3600/60))+':'+p(s%60))}stx(g,'Bitir ve Kaydet');}
function heat(){const e=$('#heat');e.replaceChildren();const t=new Date(),s=new Date();s.setDate(t.getDate()-(t.getDay()+6)%7-16*7);
  /* 2.0: gün etiketleri, ay başlıkları, renk açıklaması, dokununca gün ayrıntısı ve özet */
  if(!e.parentNode.classList.contains('hm-w')){const w=h('div',{class:'hm-w'}),dl=h('div',{class:'hm-dl','aria-hidden':'true'},['Pzt','','Çar','','Cum','','Paz'].map(x=>h('span',{text:x})));e.before(w);w.append(dl,e);
    w.after(h('div',{class:'hm-x'},[
      h('div',{class:'hm-key'},[['l0','Çalışma yok'],['l1','30 dk’dan az'],['l2','30–90 dk'],['l3','1,5–3 saat'],['l4','3 saatten fazla']].map(([c,t])=>h('span',{},[h('i',{class:'hc '+c}),t]))),
      h('div',{class:'hm-info',id:'hm-info',text:'Bir güne dokun: o gün ne kadar çalıştığını gör.'}),h('div',{class:'hm-sum',id:'hm-sum'})]));
    e.addEventListener('click',ev=>{const c=ev.target.closest('.hc');if(!c||!c.dataset.d)return;e.querySelectorAll('.sel').forEach(x=>x.classList.remove('sel'));c.classList.add('sel');
      const k=c.dataset.d,m=S.days[k]||0,ds=Object.entries((S.ds||{})[k]||{}).sort((x,y)=>y[1]-x[1]).slice(0,3).map(([sid,v])=>lgName(sid)+' '+fmtT(v)).join(', ');
      $('#hm-info').textContent=new Date(k+'T12:00').toLocaleDateString('tr',{weekday:'long',day:'numeric',month:'long'})+': '+(m?fmtT(m)+(ds?' · '+ds:''):'çalışma yok')})}
  let days=0,tot=0,best=0,run=0;const wd=[0,0,0,0,0,0,0];let lastM=-1;const ml=[];
  for(let i=0;i<119;i++){const d=new Date(s);d.setDate(s.getDate()+i);const k=d.toLocaleDateString('sv'),m=S.days[k],l=d>t?-1:m==null?0:m<30?1:m<90?2:m<180?3:4;
    if(d<=t){if(m){days++;tot+=m;run++;best=Math.max(best,run);wd[(d.getDay()+6)%7]+=m}else run=0}
    if(i%7===0){const mo=d.getMonth();ml.push(mo!==lastM?d.toLocaleDateString('tr',{month:'short'}):'');lastM=mo}
    e.append(h('i',{class:'hc l'+l+(k===today()?' hm-now':''),'data-d':d>t?'':k,title:k+(m?' · '+m+' dk':'')}))}
  requestAnimationFrame(()=>{e.scrollLeft=e.scrollWidth});
  const wn=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'],bw=wd.indexOf(Math.max(...wd));
  const sm=$('#hm-sum');if(sm)sm.replaceChildren(...[[days+' gün','çalıştın'],[best+' gün','en uzun seri'],[fmtT(Math.round(tot/Math.max(1,days))),'günlük ortalama'],[Math.max(...wd)?wn[bw]:'—','en verimli gün']].map(([b,s2])=>h('div',{},[h('b',{text:b}),h('small',{text:s2})])))}
function badges(){const e=$('#badges');e.replaceChildren();const st=streak(),hrs=S.log.reduce((a,b)=>a+b.m,0)/60;let tot=0,dn=0;visible().forEach(s=>s.t.forEach((_,i)=>{tot++;if(S.st[s.id+'.'+i]==2)dn++}));const p=tot?dn/tot*100:0;
/* Rozetler: büyük simge, ad, ilerleme çubuğu ve kalan miktar */
[['f','7 gün seri',st,7,' gün'],['f','30 gün seri',st,30,' gün'],['f','100 gün seri',st,100,' gün'],['l','Konuların %25’i',p,25,'%'],['l','Konuların %50’si',p,50,'%'],['l','Konuların %75’i',p,75,'%'],['c','Tüm konular',p,100,'%'],['t','10 saat çalışma',hrs,10,' sa'],['t','50 saat çalışma',hrs,50,' sa'],['t','100 saat çalışma',hrs,100,' sa']].forEach(([ic,n,v,t,u])=>{const ok=v>=t,f=Math.min(1,v/t),fv=u==='%'?'%'+Math.floor(Math.min(v,t)):Math.floor(Math.min(v,t))+u;
  const bi=h('span',{class:'bdg-i k-'+ic});bi.innerHTML=BDI[ic];
  e.append(h('div',{class:'bdg'+(ok?' on':''),style:'--f:'+f},[bi,h('b',{text:n}),h('div',{class:'bdg-b'},h('i')),h('small',{text:ok?'Kazanıldı ✓':fv+' / '+(u==='%'?'%'+t:t+u)})]))})}
const BDI={f:'<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12.6 2.2c.4 3-1.4 4.6-2.9 6.2C8.2 10 7 11.6 7 14.2A5 5 0 0012 19.5a5 5 0 005-5.1c0-1.9-.8-3.3-1.7-4.4-.2 1.3-.9 2.2-1.9 2.6.6-3.6-.2-7.4-.8-10.4z"/></svg>',
 l:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21v-8"/><path d="M12 13c0-4.5 3-7.5 8-8-.3 5-3.4 8-8 8z" fill="currentColor" fill-opacity=".25"/><path d="M12 15c0-3.4-2.3-5.8-6.5-6.2.2 3.9 2.6 6.2 6.5 6.2z" fill="currentColor" fill-opacity=".25"/></svg>',
 c:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M7 4h10v5a5 5 0 01-10 0z" fill="currentColor" fill-opacity=".25"/><path d="M7 6H4.5a2.5 2.5 0 002.8 3.4M17 6h2.5a2.5 2.5 0 01-2.8 3.4M12 14v3.5M8.5 20.5h7M9.5 17.5h5"/></svg>',
 t:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.5" r="7.5"/><path d="M12 9.5v4l2.6 1.8M9.5 3h5M19 6.5l1.4-1.4"/></svg>'};
const SUBS={
tr:['Gerçek, Mecaz ve Terim Anlam|Çağrışım ve Yan Anlam|Eş ve Zıt Anlamlı Sözcükler|Eş Sesli ve Çok Anlamlı Sözcükler','Sözcük ve Söz Öbeği Yorumu|Söz Yorumlama ve Çıkarım|Öznel ve Nesnel Yargı','Deyimler|Atasözleri|Anlam Eşleştirme','Cümle Yorumlama|Neden-Sonuç ve Amaç-Sonuç|Koşul ve Karşılaştırma|Anlamca Yakın Cümleler','Paragrafta Anlatım Teknikleri|Paragrafta Düşünceyi Geliştirme Yolları|Paragrafta Yapı|Paragrafta Konu-Ana Düşünce|Paragrafta Yardımcı Düşünce','Ünlü ve Ünsüzler|Ünlü Uyumları|Ünsüz Uyumu|Ses Olayları|Hece ve Vurgu','Büyük Harflerin Yazımı|Birleşik Sözcüklerin Yazımı|ki, de, mi Yazımı|Sayı ve Kısaltma Yazımı|Yabancı Sözcük Yazımı','Nokta ve Virgül|Noktalı Virgül ve İki Nokta|Üç Nokta, Soru ve Ünlem|Tırnak, Tire ve Kesme|Parantez ve Diğerleri','Kök ve Gövde|Yapım Ekleri|Çekim Ekleri|Basit, Türemiş ve Birleşik Sözcükler','İsimler|Zamirler|Sıfatlar|Zarflar|Edat – Bağlaç – Ünlem','Fiilde Anlam (Kip-Kişi-Yapı)|Ek Fiil|Fiilimsi|Fiilde Çatı','İsim Tamlaması|Sıfat Tamlaması|Zarf Tamlaması|Pekiştirme ve İkileme','Yüklem|Özne|Nesne|Dolaylı Tümleç|Zarf Tümleci','Yüklemine Göre|Yapısına Göre|Anlamına Göre|Ögelerin Dizilişine Göre','Anlamsal Bozukluklar|Yapısal Bozukluklar|Özne-Yüklem Uyumu|Gereksiz Sözcük Kullanımı'],
tar:['Tarihin Konusu ve Kaynakları|Tarih Araştırma Yöntemi|Zaman ve Takvimler|Kronoloji','Tarih Öncesi Dönemler|Yerleşik Hayata Geçiş|İlk Çağ Uygarlıkları|Yazının İcadı','Feodalite|Kilise ve Toplum|Önemli Orta Çağ Devletleri','Hunlar|Göktürkler|Uygurlar|Türk Devlet Teşkilatı|Kültür ve Medeniyet','İslam Öncesi Arap Toplumu|Hz. Muhammed Dönemi|Dört Halife|Emeviler ve Abbasiler|Bilim ve Kültür','Talas Savaşı ve Müslümanlaşma|Karahanlılar|Gazneliler|Büyük Selçuklu Devleti|Türk-İslam Devlet Teşkilatı','Malazgirt ve Anadolu\'nun Fethi|Anadolu Selçuklu Devleti|Anadolu Beylikleri|Haçlı Seferleri|Kültür ve Medeniyet','Kuruluş ve Büyüme Nedenleri|Balkanlara Geçiş|İlk Padişahlar|Ankara Savaşı ve Fetret|Anadolu Birliği Çabaları','Kuruluş Dönemi Ordusu|Yeniçeri Ocağı|Tımar Sistemi|Donanma','Kuruluş Dönemi Yönetimi|Vakıflar ve İmaretler|Şehir ve Mimari|Eğitim ve Medrese','İstanbul\'un Fethi ve Sonuçları|II. Mehmed|II. Bayezid ve I. Selim|Kanuni Dönemi|Kara ve Deniz Politikası','Padişah ve Saray|Divan-ı Hümayun|Taşra Teşkilatı|Hukuk ve Maliye','Toprak Sistemi|Esnaf ve Lonca|Millet Sistemi|Vakıf ve Toplumsal Hayat','Coğrafi Keşifler|17. Yüzyıl Osmanlı Siyaseti|Karlofça ve Pasarofça','Rönesans ve Reform|Bilimsel Gelişmeler|Aydınlanma|Osmanlı\'da Islahatlar','Fransız İhtilali ve Etkileri|Sanayi Devrimi|Şark Meselesi|Osmanlı Denge Politikası|Kırım Savaşı ve Berlin Antlaşması','Tanzimat ve Islahat Fermanları|I. ve II. Meşrutiyet|Fikir Akımları|Milliyetçilik ve Ayaklanmalar','Sanayi Devrimi ve Emek|Osmanlı Ekonomisi|Kapitülasyonlar ve Borçlar|İşçi Hareketleri','Giyim ve Yaşam|Eğitim ve Basın|Ulaşım ve Haberleşme|Aile ve Şehir Hayatı','Trablusgarp ve Balkan Savaşları|I. Dünya Savaşı Nedenleri|Cepheler|Sonuçlar ve Wilson İlkeleri|Mondros ve İşgaller','Cemiyetler ve Kuvayımilliye|Havza, Amasya, Erzurum, Sivas|Misak-ı Milli ve TBMM|Cepheler|Büyük Taarruz ve Mudanya|Lozan','Atatürk İlkeleri|Siyasi İnkılaplar|Hukuk ve Eğitim İnkılapları|Toplumsal ve Ekonomik İnkılaplar|Dış Politika'],
cog:['Coğrafyanın Konusu ve Bölümleri|Doğal ve Beşeri Unsurlar|Doğa-İnsan Etkileşimi','Dünya\'nın Şekli ve Sonuçları|Günlük Hareket|Yıllık Hareket ve Mevsimler|Gece-Gündüz Süreleri','Mutlak Konum|Göreceli Konum|Paralel ve Meridyenler|Yerel Saat|Türkiye\'nin Konumu','Harita Elemanları|Ölçek|Harita Türleri|İzohips Haritaları|Harita Yorumlama','Atmosferin Katmanları|Hava Durumu ve İklim|Sıcaklık ve Etkileyen Faktörler|İzoterm Haritaları','Dünya İklim Tipleri|Türkiye İklimi|İklim Grafikleri|İklim-Bitki İlişkisi','Basınç Merkezleri|Sürekli Rüzgârlar|Mevsimlik Rüzgârlar|Yerel Rüzgârlar','Nem Çeşitleri|Yağış Türleri|Buharlaşma|Yağış Dağılışı','Dünya\'nın İç Yapısı|Levha Hareketleri|Volkanizma ve Depremler|Akarsu ve Rüzgâr Şekilleri|Buzul, Karst ve Kıyı Şekilleri','Su Kaynakları|Akarsu ve Göller|Yer Altı Suları|Toprak Oluşumu ve Türleri|Bitki Örtüsü','Nüfus Dağılışı|Nüfus Yoğunluğu|Nüfus Piramitleri|Nüfus Artışı ve Politikaları','Göç Nedenleri|İç ve Dış Göç|Gönüllü ve Zorunlu Göç|Göçün Sonuçları','Yerleşmeyi Etkileyen Faktörler|Kırsal Yerleşme|Kentsel Yerleşme|Türkiye\'de Yerleşme','Dağlar|Ovalar ve Platolar|Akarsular ve Göller|Kıyılar','Tarım ve Hayvancılık|Madenler ve Enerji|Sanayi|Hizmet Sektörü','Bölge Kavramı|Doğal Bölgeler|Beşerî Bölgeler|Türkiye\'de Bölgeler','Uluslararası Ulaşım Hatları|Küresel Ticaret|Ulaşım ve Ekonomi','Doğal Kaynakların Kullanımı|Çevre Kirliliği|Sürdürülebilirlik|Çevrenin Korunması','Deprem|Sel ve Taşkın|Heyelan ve Çığ|Kuraklık ve Orman Yangını|Afet Yönetimi'],
fel:['Felsefenin Anlamı ve Doğuşu|Felsefi Düşüncenin Özellikleri|Felsefe, Bilim, Din ve Sanat|Felsefenin İşlevleri','Bilginin Kaynağı ve Türleri|Doğruluk Kuramları|Rasyonalizm ve Empirizm|Kritisizm, Septisizm, Dogmatizm','Varlığın Mahiyeti|İdealizm ve Materyalizm|Düalizm, Monizm, Plüralizm|Oluş ve Değişim','İyi ve Kötü|Özgürlük ve Sorumluluk|Hazcılık ve Faydacılık|Ödev ve Erdem Ahlakı','Güzellik ve Estetik Yargı|Sanat Eserinin Özellikleri|Sanat ve Taklit|Sanat Kuramları','Din Felsefesi ve Teoloji|Tanrı\'nın Varlığı Problemi|Teizm, Deizm, Panteizm, Ateizm|İnanç ve Akıl','İktidar ve Meşruiyet|Devletin Ortaya Çıkışı|Adalet ve Eşitlik|Özgürlük, Ütopya ve Distopya','Bilimsel Bilginin Özellikleri|Bilimsel Yöntem|Bilimin Gelişimi|Bilim ve Felsefe İlişkisi','Sokrates Öncesi Filozoflar|Sofistler ve Sokrates|Platon ve Aristoteles','Helenistik ve Roma Felsefesi|Hristiyan Felsefesi|İslam Felsefesi|Skolastik Felsefe','Rönesans ve Hümanizm|Descartes|Bacon ve Locke|Spinoza ve Leibniz','Aydınlanma Felsefesi|Kant|Hegel|Marx ve Pozitivizm','Fenomenoloji|Varoluşçuluk|Analitik Felsefe|Eleştirel Kuram ve Postmodernizm'],
din:['Bilginin Kaynakları|İman Kavramı ve Esasları|İman-Amel İlişkisi|İnanç Özgürlüğü','Dinin Tanımı ve İslam|İbadetin Anlamı ve İlkeleri|Namaz ve Oruç|Zekât ve Hac','Gençlik Dönemi|Değer Kavramı|Temel Ahlaki Değerler|Örnek Gençler','Allah\'ın Varlığı ve Birliği|İsim ve Sıfatlar|İnsanın Yaratılışı ve Sorumluluğu|Dua ve Tövbe','Hayatı|Örnek Ahlakı|Gençlik Dönemi ve Hilfü\'l-Fudul|Toplumsal İlişkileri','Vahiy Kavramı|Kur\'an\'ın Temel Özellikleri|Akıl-Vahiy İlişkisi|Kur\'an\'ı Anlama ve Yorumlama','Din ve Dini Anlayış|Yorum Farklılıklarının Nedenleri|İtikadi Yorumlar|Fıkhi Yorumlar|Tasavvufi Yorumlar','Din ve Kültür|İslam Medeniyetinin Özellikleri|Din, Aile ve Toplum|Din ve Çevre','İslam Medeniyetinde Bilim|Sanat ve Estetik|Barış ve Hoşgörü','Yahudilik|Hristiyanlık|Hint ve Çin Dinleri|Hoşgörü ve Birlikte Yaşama'],
mat:['Sayı Kümeleri|Tek, Çift ve Asal Sayılar|Ardışık Sayılar|Faktöriyel ve İşlem Önceliği','Basamak Değeri ve Çözümleme|Rakamlar ve Sayı Yazımı|Ardışık Sayıların Toplamı','Bölme İşlemi ve Kalan|Bölünebilme Kuralları|Asal Çarpanlara Ayırma|Bölen Sayısı','EBOB Hesabı|EKOK Hesabı|EBOB-EKOK Problemleri','Kesirler ve Sıralama|Ondalık Kesirler|Rasyonel Sayılarda İşlemler','Eşitsizlik Özellikleri|Aralık Gösterimi|Birinci Dereceden Eşitsizlikler','Mutlak Değer Tanımı|Mutlak Değerli Denklemler|Mutlak Değerli Eşitsizlikler','Üslü Sayı Kuralları|Üslü Denklemler|Üslü Sayılarda Sıralama','Köklü İfadelerde İşlemler|Kök Dışına Çıkarma|Rasyonelleştirme','Ortak Çarpan ve Gruplama|Özdeşlikler|İki Kare Farkı ve Tam Kare','Oran|Doğru ve Ters Orantı|Orantı Özellikleri|Bileşik Orantı','Birinci Dereceden Denklemler|İki Bilinmeyenli Denklemler|Denklem Sistemleri','Sayı Problemleri|Kesir Problemleri|Yaş Problemleri|Hareket Hız Problemleri|İşçi Emek Problemleri|Yüzde Problemleri|Kar Zarar Problemleri|Karışım Problemleri|Grafik Problemleri|Rutin Olmayan Problemleri','Küme Kavramı ve Alt Küme|Kümelerde İşlemler|Venn Şeması|Kartezyen Çarpım|Kümelerde Problemler','Önermeler|Bileşik Önermeler|Koşullu ve Çift Koşullu Önermeler|Niceleyiciler','Tanım ve Değer Kümesi|Fonksiyon Türleri|Bileşke Fonksiyon|Ters Fonksiyon|Grafik Yorumlama','Polinom Kavramı|Polinomlarda İşlemler|Bölme ve Kalan|Polinomlarda Çarpanlara Ayırma','Denklem Çözümü|Diskriminant|Kök-Katsayı İlişkisi','Sayma İlkeleri|Faktöriyel|Permütasyon|Kombinasyon','Örnek Uzay ve Olay|Basit Olasılık|Koşullu Olasılık|Bağımsız Olaylar','Veri Türleri|Merkezi Eğilim Ölçüleri|Yayılım Ölçüleri|Grafik Yorumlama'],
geo:['Nokta, Doğru, Işın|Doğru Parçası|Açı Çeşitleri|Düzlem','Komşu ve Bütünler Açılar|Ters Açılar|Paralel Doğrularda Açılar','Özel Üçgenler|Dik Üçgen|İkizkenar Üçgen','Açı ve Kenar Özellikleri|Yükseklik ve Alan|İç Noktadan Uzaklıklar Toplamı','İç Açıortay|Dış Açıortay|Açıortay Teoremleri','Kenarortay Özellikleri|Ağırlık Merkezi|Dik Üçgende Kenarortay','Eşlik Şartları|Benzerlik Şartları|Benzerlik Oranı','Yüksekliğe Göre Alan|Çevre ve Yarıçap Bağıntılı Alan|Alan Oranları','Temel Benzerlik|Thales Teoremi|Alan ve Çevre Oranları','Açı-Kenar Sıralaması|Üçgen Eşitsizliği|Kenar Uzunluğu Aralığı','İç ve Dış Açılar|Köşegen Sayısı|Düzgün Çokgenler','Dörtgenler|Deltoid|Paralelkenar|Eşkenar Dörtgen|Dikdörtgen|Kare|Yamuk','Çemberde Açı|Çemberde Uzunluk|Dairede Çevre ve Alan','Noktanın Analitiği|Doğrunun Analitiği|Dönüşüm Geometrisi|Analitik Geometri','Prizmalar|Küp|Silindir|Piramit|Koni|Küre','Çember Denklemi|Merkez ve Yarıçap|Doğru-Çember Konumu'],
fiz:['Fiziğin Tanımı ve Alt Dalları|Fiziksel Nicelikler|Skaler ve Vektörel Büyüklükler|SI Birimleri ve Dönüşümler','Kütle, Hacim, Özkütle|Karışmayan Sıvılar|Adezyon ve Kohezyon|Yüzey Gerilimi ve Kılcallık','Arşimet İlkesi|Yüzme-Batma|Görünür Ağırlık|Özkütle ve Kaldırma Kuvveti','Katı Basıncı|Sıvı Basıncı|Gaz ve Açık Hava Basıncı|Pascal Prensibi','Isı ve Sıcaklık|Isı Alışverişi ve Öz Isı|Hâl Değişimi|Isı İletimi|Genleşme','Konum, Yol, Yer Değiştirme|Sürat, Hız, İvme|Düzgün Doğrusal Hareket|Hareket Grafikleri','Net Kuvvet|Newton\'ın Hareket Yasaları|Sürtünme Kuvveti|İvmeli Hareket Problemleri','İş|Kinetik ve Potansiyel Enerji|Enerjinin Korunumu|Güç ve Verim','Elektrik Yükü ve Elektriklenme|Elektroskop|Akım, Potansiyel Farkı, Direnç|Ohm Yasası|Seri ve Paralel Devreler','Mıknatıslar|Manyetik Alan|Akımın Manyetik Etkisi','Dalga Çeşitleri|Periyot, Frekans, Dalga Boyu|Yay ve Su Dalgaları|Ses Dalgaları|Deprem Dalgaları','Işığın Yayılması ve Gölge|Yansıma ve Düzlem Ayna|Küresel Aynalar|Kırılma ve Mercekler|Renkler'],
kim:['Kimyanın Günlük Hayattaki Yeri|Laboratuvar Güvenliği|Kimyasalların Güvenli Kullanımı','Atom Teorilerinin Gelişimi|Atomun Yapısı|Elektron Dizilimi|Periyodik Tabloda Yer Bulma|Periyodik Özellikler','Güçlü Etkileşimler|Lewis Yapıları|Molekül Polarlığı|Bileşik Adlandırma|Zayıf Etkileşimler','Katılar|Sıvılar ve Viskozite|Kaynama ve Buhar Basıncı|Gazlar','Nanoparçacıklar|Yeşil Kimya|Atık Önleme|Ekolojik Sürdürülebilirlik','Kütlenin Korunumu|Sabit Oranlar|Katlı Oranlar|Tepkime Türleri|Denklem Denkleştirme','Mol Kavramı|Stokiyometri|İdeal Gaz Denklemi|Tepkimelerde Mol Hesapları','Homojen ve Heterojen Karışımlar|Çözünme ve Çözelti Türleri|Derişim|Çözünürlük|Ayırma Teknikleri','Asit ve Bazların Özellikleri|pH ve İndikatörler|Nötrleşme|Tuzlar','Günlük Hayatta Kimyasallar|Temizlik Maddeleri|Gıdalar ve İlaçlar|Çevre ve Kimya'],
biy:['Ortak Özellikler|Beslenme, Metabolizma, Homeostazi|Büyüme, Üreme, Uyarılara Tepki|Adaptasyon ve Varyasyon','İnorganik Moleküller|Karbonhidratlar|Lipitler|Proteinler|Enzimler|Nükleik Asitler','Prokaryot ve Ökaryot Hücre|Hücre Zarı ve Sitoplazma|Organeller ve Görevleri|Çekirdek','Pasif Taşıma ve Difüzyon|Ozmoz|Aktif Taşıma|Endositoz ve Ekzositoz','Sınıflandırma Basamakları|Üç Üst Âlem|Bakteri, Arke, Protist|Bitkiler, Mantarlar, Hayvanlar|Biyoçeşitlilik','Hücre Döngüsü|Mitoz Evreleri|Eşeysiz Üreme Çeşitleri','Mayoz Evreleri|Mitoz-Mayoz Farkları|Gametogenez|Eşeyli Üreme','Mendel Çaprazlamaları|Monohibrit ve Dihibrit|Kan Grupları|Eşeye Bağlı Kalıtım|Soyağacı','Canlı ve Cansız Bileşenler|Etkileşimler|Besin Zinciri ve Ağı|Enerji Akışı ve Piramitler|Madde Döngüleri','Çevre Kirliliği|Küresel İklim Değişikliği|Ekolojik Ayak İzi|Doğal Kaynakları ve Biyoçeşitliliği Koruma'],
aed:['Sözcükte Anlam|Cümlede Anlam|Paragrafta Anlam','Nazım Birimleri|Kafiye ve Redif|Hece ve Aruz Ölçüsü|Nazım Şekilleri','Benzetme ve İstiare|Mecazımürsel ve Kinaye|Teşhis ve İntak|Tezat, Tevriye ve Diğerleri','İslamiyet Öncesi Dönem|İslami Dönem|Batı Etkisindeki Dönem','Sözlü Dönem|Yazılı Dönem|Geçiş Dönemi Eserleri','Anonim Halk Edebiyatı|Âşık Edebiyatı|Tekke ve Tasavvuf Edebiyatı|Destanlar|Halk Hikâyeleri','Nazım Şekilleri|Başlıca Şairler|Mesnevi|Divan Nesri','Tanzimat Birinci Dönem|Tanzimat İkinci Dönem|Namık Kemal ve Şinasi|Roman ve Tiyatro|Gazete ve Dergiler','Servetifünun Edebiyatı|Tevfik Fikret ve Cenap Şahabettin|Halit Ziya','Topluluğun Sanat Anlayışı|Ahmet Haşim|Temsilciler','Genç Kalemler|Ömer Seyfettin|Ziya Gökalp|Milli Edebiyat Şairleri|Dil Anlayışı','Şiir|Roman|Hikâye|Tiyatro|Garip Akımı|İkinci Yeni|Toplumcu Gerçekçi','Antik Yunan ve Latin|Batı Klasikleri|Modern Dünya Edebiyatı','Klasisizm|Romantizm|Realizm|Natüralizm|Sembolizm|Sürrealizm ve Egzistansiyalizm','Tanzimat Romanları|Servetifünun Romanları|Milli Edebiyat Romanları|Cumhuriyet Romanları'],
at1:['Tarih Bilimi|Zaman ve Takvim|Tarih Yazıcılığı','Tarih Öncesi|İlk Uygarlıklar|Yazı ve Kanunlar','Asya Hun Devleti|Göktürkler|Uygurlar|Kültür ve Medeniyet','Hz. Muhammed Dönemi|Dört Halife|Emeviler|Abbasiler','İslamiyet’e Geçiş|Karahanlılar|Gazneliler|Büyük Selçuklular','Feodalite|Haçlı Seferleri|Ticaret Yolları|Moğol İstilası','Malazgirt ve Anadolu’ya Göç|İlk Türk Beylikleri|Türkiye Selçuklu Devleti','Osman ve Orhan Bey|Rumeli Fetihleri|Yıldırım Bayezid|Fetret Devri','Yeniçeri Ocağı|Tımar Sistemi|Devşirme','Ahilik|İlim ve İrfan|Mimari ve Sanat','İstanbul’un Fethi|Yavuz Dönemi|Kanuni Dönemi|Denizcilik','Padişah ve Saray|Divan-ı Hümayun|İlmiye, Seyfiye ve Kalemiye','Millet Sistemi|Toprak Yönetimi|Vakıflar|Lonca Teşkilatı','Uzun Savaşlar|Kasr-ı Şirin|Karlofça|İsyanlar ve Islahatlar','Coğrafi Keşifler|Rönesans ve Reform|Aydınlanma|Lale Devri'],
ac1:['Biyoçeşitlilik|Madde Döngüsü|Enerji Akışı|Besin Piramidi|Ekosistem Çeşitleri','Ekosistem Çeşitliliği|Türlerin Çeşitliliği|Biyomlar|Koruma Alanları','Canlı Unsurlar|Cansız Unsurlar','Besin Zinciri|Karbon ve Azot Döngüsü|Su Döngüsü','Tatlı Su Ekosistemleri|Deniz Ekosistemleri','Tropikal Siklon ve Hortum|Sel ve Kuraklık|Aşırı Sıcak ve Soğuk','Doğal Değişimler|İnsan Etkisiyle Değişim|Geleceğin Dünyası','Nedenleri|Etkileri|Alınacak Önlemler','Nüfus Politikası Türleri|Demografik Geçiş|Göçler|Nüfus ve Ekonomi','Şehirlerin Fonksiyonları|Şehirleşme|Etki Alanları','Ekonomik Faaliyet Türleri|Doğal Kaynaklar|Üretim, Dağıtım ve Tüketim','Tarım ve Hayvancılık|Madenler ve Enerji|Sanayi|Ulaşım ve Ticaret'],
at2:['Küçük Kaynarca|Mısır Sorunu|Kırım Savaşı|93 Harbi','Fransız İhtilali|Tanzimat ve Islahat|Meşrutiyet|Fikir Akımları','Sanayi İnkılabı|Sömürgecilik|Osmanlı Ekonomisi ve Borçlar','Nüfus ve Göç|Basın|Eğitim ve Kültür','II. Meşrutiyet|Trablusgarp ve Balkan Savaşları|Birinci Dünya Savaşı|Mondros ve İşgaller','Hazırlık ve Kongreler|Meclis ve Cepheler|Büyük Taarruz|Mudanya Ateşkesi|Lozan','Atatürk İlkeleri|Siyasi ve Hukuki İnkılaplar|Eğitim ve Kültür İnkılapları|Ekonomi','1929 Buhranı|Totaliter Rejimler|Atatürk Dönemi Dış Politika','Savaşın Nedenleri|Savaşın Gelişimi|Türkiye’nin Tutumu|Savaşın Sonuçları','Soğuk Savaş|NATO ve Varşova|Çok Partili Hayat|Ortadoğu','1960 Sonrası Dünya|Kıbrıs Sorunu|Türkiye’de Siyasi ve Sosyal Gelişmeler','SSCB’nin Dağılması|Küreselleşme|Terör ve Güvenlik|AB ve Türkiye'],
ac2:['Şehirlerin Gelişimi|Ekonomi ve Sosyal Hayat','Bölge Türleri|GAP, DAP, DOKAP ve KOP|Bölgesel Farklar','Ulaşım|Ticaret|Turizm ve Finans','Ticaret Yolları|Uluslararası Pazarlar|Ekonomik Birlikler|Ulaşım Ağları|Enerji Nakil Hatları','Turizm Potansiyeli|Turizm Türleri|Turizmin Etkileri','Kültür ve Coğrafya|Dünyada Kültür Bölgeleri|Türk Kültür Coğrafyası|Medeniyet Merkezleri','Jeopolitik Konum|Boğazlar|Enerji Koridorları|Uluslararası Çatışmalar|Türkiyenin Konumu','Gelişmişlik Farkları|Uluslararası Örgütler','Doğa-İnsan Etkileşimi|Çevre Bilinci','Hava Kirliliği|Su Kirliliği|Toprak Kirliliği','Madencilik|Fosil Yakıtlar|Yenilenebilir Enerji','Orman ve Su Kullanımı|Aşırı Tüketim','Tarım Alanları|Kentleşme|Yanlış Arazi Kullanımı','Küresel Isınma|Ozon Tabakası|Çölleşme|Asit Yağmurları','Geri Dönüşüm|Sürdürülebilirlik|Ekolojik Ayak İzi','Taşıma Kapasitesi|Kaynakların Tükenmesi','Gelişmiş Ülkeler|Gelişmekte Olan Ülkeler|Türkiye','Kyoto Protokolü|Paris Anlaşması|Ramsar ve Montreal','UNESCO Dünya Mirası|Tehditler ve Koruma'],
afe:['Felsefenin Anlamı|Felsefi Düşünce|Felsefenin Alanları','Bilginin İmkânı|Bilginin Kaynağı|Doğruluk Ölçütleri','Varlık Var mıdır?|Varlığın Niteliği','Ahlak Kavramları|Özgürlük ve Sorumluluk|Evrensel Ahlak Yasası','Güzellik|Sanat Kuramları|Estetik Yargı','Tanrı’nın Varlığı|Evrenin Yaratılışı|Ölümsüzlük','İktidar ve Meşruiyet|Devletin Kaynağı|Ütopyalar','Ürün Olarak Bilim|Etkinlik Olarak Bilim|Bilimin Değeri','Antik Yunan Öncesi|Felsefenin Doğuşu','Doğa Filozofları|Sofistler ve Sokrates|Platon ve Aristoteles|Helenistik Dönem','Hristiyan Felsefesi|İslam Felsefesi|Çeviri Faaliyetleri','Rönesans Felsefesi|Rasyonalizm|Empirizm','Aydınlanma|Alman İdealizmi|Pozitivizm','Fenomenoloji|Varoluşçuluk|Mantıkçı Pozitivizm|Türkiye’de Felsefe'],
amn:['Akıl İlkeleri|Akıl Yürütme|Tutarlılık ve Geçerlilik','Kavram ve Terim|Tanım|Önerme|Kıyas','Dilin Görevleri|Anlam ve Yorum','Önermeler Mantığı|Doğruluk Tabloları|Niceleme Mantığı'],
aps:['Psikolojinin Konusu|Yaklaşımlar|Araştırma Yöntemleri','Gelişim|Duyum ve Algı|Güdü ve Duygu','Öğrenme Türleri|Bellek|Düşünme ve Problem Çözme','Stres ve Başa Çıkma|Kişilik|Psikolojik Bozukluklar'],
aso:['Sosyolojinin Konusu|Öncüleri|Araştırma Yöntemleri','Toplumsallaşma|Statü ve Rol|Toplumsal Etkileşim','Gruplar|Tabakalaşma|Hareketlilik','Değişme Etkenleri|Gelişme ve İlerleme','Kültürün Ögeleri|Kültürel Değişme|Kültürlenme','Aile|Eğitim|Din|Ekonomi|Siyaset'],
adi:['Ahiret İnancı|Ölüm ve Ötesi|Dünya-Ahiret Dengesi','Şahsiyeti|Peygamberlik Yönü|Ona İtaat ve Sevgi','Hidayet ve İhsan|Takva ve Salih Amel|Sabır ve Şükür','Deizm ve Ateizm|Agnostisizm|Materyalizm ve Sekülerizm','Yahudilik|Hristiyanlık','İslam Medeniyetinde Bilim|Bilim Kurumları|Müslüman Bilginler','Türklerin İslam’a Girişi|Alevilik-Bektaşilik|Anadolu Erenleri','Tasavvuf|Yesevilik ve Mevlevilik|Kadirilik ve Nakşibendilik','İktisadi Hayat|Sağlık ve Tıp|Gıda ve Bağımlılık','Hinduizm|Budizm|Konfüçyanizm ve Taoizm'],
amt:['Sayı Kümeleri|Tek, Çift ve Asal Sayılar|Ardışık Sayılar|Faktöriyel ve İşlem Önceliği','Basamak Değeri ve Çözümleme|Rakamlar ve Sayı Yazımı|Ardışık Sayıların Toplamı','Bölme İşlemi ve Kalan|Bölünebilme Kuralları|Asal Çarpanlara Ayırma|Bölen Sayısı','EBOB Hesabı|EKOK Hesabı|EBOB-EKOK Problemleri','Kesirler ve Sıralama|Ondalık Kesirler|Rasyonel Sayılarda İşlemler','Eşitsizlik Özellikleri|Aralık Gösterimi|Birinci Dereceden Eşitsizlikler','Mutlak Değer Tanımı|Mutlak Değerli Denklemler|Mutlak Değerli Eşitsizlikler','Üslü Sayı Kuralları|Üslü Denklemler|Üslü Sayılarda Sıralama','Köklü İfadelerde İşlemler|Kök Dışına Çıkarma|Rasyonelleştirme','Ortak Çarpan ve Gruplama|Özdeşlikler|İki Kare Farkı ve Tam Kare','Oran|Doğru ve Ters Orantı|Orantı Özellikleri|Bileşik Orantı','Birinci Dereceden Denklemler|İki Bilinmeyenli Denklemler|Denklem Sistemleri','Sayı Problemleri|Kesir Problemleri|Yaş Problemleri|Hareket Hız Problemleri|İşçi Emek Problemleri|Yüzde Problemleri|Kar Zarar Problemleri|Karışım Problemleri|Grafik Problemleri|Rutin Olmayan Problemleri','Küme Kavramı ve Alt Küme|Kümelerde İşlemler|Venn Şeması|Kartezyen Çarpım|Kümelerde Problemler','Önermeler|Bileşik Önermeler|Koşullu ve Çift Koşullu Önermeler|Niceleyiciler','Fonksiyon Tanım Kümesi|Fonksiyon Türleri|Bileşke ve Ters|Fonksiyon Grafikleri|Parçalı ve Mutlak Değerli','Polinomlarda İşlemler|Bölme ve Kalan|Çarpanlara Ayırma|Polinom Kökleri','Köklerin Bulunması|Diskriminant|Kök-Katsayı İlişkisi','Binom Açılımı|Katsayılar|Pascal Üçgeni','Sayma İlkeleri|Faktöriyel|Permütasyon|Kombinasyon','Örnek Uzay ve Olay|Basit Olasılık|Koşullu Olasılık|Bağımsız Olaylar','Veri Türleri|Merkezi Eğilim Ölçüleri|Yayılım Ölçüleri|Grafik Yorumlama','Sanal Birim|Eşlenik ve Modül|Karmaşık Sayılarda İşlemler','İşaret Tablosu|Eşitsizlik Sistemleri','Tepe Noktası|Grafik Çizimi|Parabol ve Doğru','Birim Çember|Trigonometrik Oranlar|Trigonometrik Fonksiyonlar|Toplam-Fark Formülleri|Denklemler','Üstel Fonksiyon|Logaritma Fonksiyonu|Logaritma Özellikleri|Denklemler|Eşitsizlikler','Aritmetik Dizi|Geometrik Dizi|Seri ve Toplam|Dizi Limiti|Özel Diziler','Limit Kavramı|Sağdan-Soldan Limit|Sonsuzda Limit|Süreklilik|Belirsizlikler','Türevin Tanımı|Türev Kuralları|Zincir Kuralı|Türev Uygulamaları|Maksimum-Minimum|Grafik Çizimi','Belirsiz İntegral|Değişken Değiştirme|Kısmi İntegral|Belirli İntegral|Alan Hesabı|Hacim'],
age:['Tümler ve Bütünler Açılar|Paralel Doğrularda Açılar','İç ve Dış Açılar|Açıortaylı Açılar','Paralel Çizme|Dik İndirme|İkizkenar Oluşturma','Dik Üçgen|İkizkenar Üçgen|Eşkenar Üçgen','İç Açıortay|Dış Açıortay|Açıortay Uzunluğu','Ağırlık Merkezi|Kenarortay Teoremi','Eşlik|Benzerlik|Thales ve Temel Benzerlik','Üçgen Eşitsizliği|Açı-Kenar Sıralaması','Alan Formülleri|Alan Oranları','Ağırlık Merkezi|İç Teğet Çember|Çevrel Çember|Diklik Merkezi','Açı Özellikleri|Düzgün Çokgenler','Dörtgenler|Deltoid|Paralelkenar|Eşkenar Dörtgen|Dikdörtgen|Kare|İkizkenar Yamuk|Yamuk','Çemberde Açılar|Çemberde Uzunluk|Dairede Alan','Noktanın Analitiği|Doğrunun Analitiği|Dönüşüm Geometrisi','Prizmalar|Küp|Silindir|Piramit|Koni|Küre','Çember Denklemi|Doğru ve Çember|İki Çemberin Durumu'],
afz:['Vektörel Büyüklükler|Vektörlerin Toplanması|Bileşenlere Ayırma|Vektör Çarpımı','Kuvvetlerin Bileşkesi|Tork|Denge Koşulları','Ağırlık Merkezi|Kütle Merkezi Hesabı','Kaldıraç ve Makaralar|Eğik Düzlem|Çıkrık, Vida ve Dişliler','Bağıl Hız|Nehir Problemleri|İki Boyutlu Hareket','Dinamiğin Temel Yasaları|Eğik Düzlem|Sürtünme','İş ve Güç|Kinetik ve Potansiyel Enerji|Enerjinin Korunumu','Yatay Atış|Eğik Atış|Düşey Atış','İtme|Momentumun Korunumu|Çarpışmalar','Elektriksel Kuvvet|Elektrik Alan|Elektriksel Potansiyel','Paralel Levhalar|Sığa|Sığaçların Bağlanması','Manyetik Alan|Manyetik Kuvvet','Elektromanyetik İndüksiyon|Alternatif Akım|Transformatörler','Açısal Hız|Merkezcil Kuvvet|Virajlar','Dönme Hareketi|Yuvarlanma|Açısal Momentum','Kütle Çekim Kuvveti|Kepler Yasaları','Yay Sarkacı|Basit Sarkaç','Girişim|Kırınım|Doppler Olayı|Elektromanyetik Dalgalar','Atom Modelleri|Radyoaktivite','Özel Görelilik|Fotoelektrik Olay|Compton Olayı','Görüntüleme Cihazları|Yarı İletkenler|Lazer ve Süper İletkenler'],
akm:['Kimyanın Günlük Hayattaki Yeri|Laboratuvar Güvenliği|Kimyasalların Güvenli Kullanımı','Atom Teorilerinin Gelişimi|Atomun Yapısı|Elektron Dizilimi|Periyodik Tabloda Yer Bulma|Periyodik Özellikler','Güçlü Etkileşimler|Lewis Yapıları|Molekül Polarlığı|Bileşik Adlandırma|Zayıf Etkileşimler','Mol Kavramı|Stokiyometri|İdeal Gaz Denklemi|Tepkimelerde Mol Hesapları','Kütlenin Korunumu|Sabit Oranlar|Katlı Oranlar|Tepkime Türleri|Denklem Denkleştirme','Asit ve Bazların Özellikleri|pH ve İndikatörler|Nötrleşme|Tuzlar','Katılar|Sıvılar ve Viskozite|Kaynama ve Buhar Basıncı|Gazlar','Homojen ve Heterojen Karışımlar|Çözünme ve Çözelti Türleri|Derişim|Çözünürlük|Ayırma Teknikleri','Nanoparçacıklar|Yeşil Kimya|Atık Önleme|Ekolojik Sürdürülebilirlik','Günlük Hayatta Kimyasallar|Temizlik Maddeleri|Gıdalar ve İlaçlar|Çevre ve Kimya','Kuantum Sayıları|Orbitaller|Elektron Dizilimleri|Periyodik Özellikler|Atom Modelleri','İdeal Gaz Yasası|Gaz Karışımları|Gazların Kinetik Kuramı|Gerçek Gazlar','Derişim|Koligatif Özellikler|Çözünürlük','Isı ve Entalpi|Hess Yasası|Bağ Enerjileri|Entropi|Serbest Enerji','Tepkime Hızı|Hız Yasaları','Denge Sabiti|Le Chatelier İlkesi','pH ve pOH|Zayıf Asit ve Bazlar|Tampon ve Titrasyon','Çözünürlük Çarpımı|Ortak İyon Etkisi','Yükseltgenme-İndirgenme|Pil Çeşitleri|Elektroliz|Standart Elektrot Potansiyeli|Korozyon','Karbonun Allotropları|Lewis Formülleri|Hibritleşme','Hidrokarbonlar|Fonksiyonel Gruplar|Alkoller ve Eterler|Aldehit ve Ketonlar|Karboksilik Asitler|Polimerler','Fosil Yakıtlar|Alternatif Enerji|Nanoteknoloji'],
aby:['Nöron ve Sinir İletimi|Merkezi Sinir Sistemi|Çevresel Sinir Sistemi|Refleks','Hormonlar|Hipofiz ve Tiroit|Pankreas ve Böbrek Üstü|Üreme Hormonları|Hormon Düzenlenmesi','Göz ve Görme|Kulak ve İşitme|Burun, Dil, Deri|Duyu Bozuklukları','Kemikler|Eklemler|Kaslar','Sindirim Organları|Kimyasal Sindirim|Emilim','Kalp ve Damarlar|Kan|Lenf|Bağışıklık','Solunum Organları|Gaz Taşınması','Böbrek ve Nefron|İdrar Oluşumu|Homeostazi','Dişi Üreme Sistemi|Erkek Üreme Sistemi|Embriyonik Gelişim','Komünite Yapısı|Tür İçi ve Türler Arası İlişkiler|Süksesyon','Popülasyon Dinamikleri|Büyüme Eğrileri','Nükleik Asitler|Genetik Şifre ve Protein Sentezi','Canlılık ve Enerji|Fotosentez|Kemosentez|Hücresel Solunum','Bitki Dokuları|Bitki Hormonları|Taşıma|Bitkilerde Üreme','Ekosistem Dinamikleri|Popülasyon Değişimi|Enerji Akışı|Biyomlar|Çevre Sorunları'],
ayd:['Eş ve Zıt Anlamlılar|Phrasal Verbs|Kelime Türetme|Bağlam İçinde Anlam','Tenses|Modals|Passive Voice|Conditionals|Relative Clauses|Noun Clauses','Bağlaç ve Geçiş İfadeleri|Gramer Odaklı Boşluk|Anlam Odaklı Boşluk|İpuçlarını Bulma','Ana Fikir|Ayrıntı Soruları|Çıkarım|Sözcük Anlamı|Referans Soruları','Cümle Tamamlama|Paragraf Akışı|Anlam Bütünlüğü|Bağlantı İfadeleri','Günlük Konuşma|İfade Seçimi|Soru-Cevap Eşleştirme|Resmi ve Gayriresmi Dil'],
};
/* ---- konu geçişi ve kullanıcı konuları ----
   İlerleme anahtarları "ders.sıra" biçimindedir. Liste değişince sıra kayar; bu yüzden eski kayıtlar
   aşağıdaki tabloyla yeni konulara taşınır (S.tv = konu listesi sürümü). Kullanıcının eklediği konular S.ct[ders] içindedir. */
const TV=4,TMAP={"tr":{"0":[["tr",0]],"1":[["tr",3]],"2":[["tr",4]],"3":[["tr",5]],"4":[["tr",6]],"5":[["tr",7]],"6":[["tr",9]],"7":[["tr",10]],"8":[["tr",12]],"9":[["tr",13]],"10":[["tr",14]]},"mat":{"0":[["mat",0]],"1":[["mat",1]],"2":[["mat",2]],"3":[["mat",3]],"4":[["mat",4]],"5":[["mat",11]],"6":[["mat",5],["mat",6]],"7":[["mat",7],["mat",8]],"8":[["mat",10]],"9":[["mat",12]],"10":[["mat",13]],"11":[["mat",15]],"12":[["mat",18],["mat",19]],"13":[["mat",20]],"14":[["geo",2],["geo",3],["geo",4],["geo",5],["geo",6],["geo",7],["geo",8],["geo",9]],"15":[["geo",10],["geo",11]],"16":[["geo",12]],"17":[["geo",14]],"18":[["geo",13],["geo",15]]},"tar":{"0":[["tar",0]],"1":[["tar",3]],"2":[["tar",4]],"3":[["tar",5],["tar",6]],"4":[["tar",7],["tar",8],["tar",9],["tar",10],["tar",11],["tar",12]],"5":[["tar",13],["tar",14],["tar",15],["tar",16]],"6":[["tar",19]],"7":[["tar",20]],"8":[["tar",21]],"9":[["tar",21]]},"cog":{"0":[["cog",0],["cog",2]],"1":[["cog",1]],"2":[["cog",3]],"3":[["cog",4],["cog",5],["cog",6],["cog",7]],"4":[["cog",8]],"5":[["cog",8]],"6":[["cog",9]],"7":[["cog",10],["cog",11],["cog",12]],"8":[["cog",14],["cog",16]],"9":[["cog",15]],"10":[["cog",18]],"11":[["cog",17]]},"fel":{"0":[["fel",0]],"1":[["fel",1]],"2":[["fel",2]],"3":[["fel",3]],"4":[["fel",4]],"5":[["fel",5]],"6":[["fel",6]],"7":[["fel",7]]},"din":{"0":[["din",0],["din",3]],"1":[["din",1]],"2":[["din",2]],"3":[["din",4]],"4":[["din",5]],"5":[["din",7]]},"fiz":{"0":[["fiz",0]],"1":[["fiz",1]],"2":[["fiz",5],["fiz",6]],"3":[["fiz",7]],"4":[["fiz",4]],"5":[["fiz",8]],"6":[["fiz",2],["fiz",3]],"7":[["fiz",10]],"8":[["fiz",11]]},"kim":{"0":[["kim",0]],"1":[["kim",1]],"2":[["kim",1]],"3":[["kim",2]],"4":[["kim",3]],"5":[["kim",5]],"6":[["kim",6]],"7":[["kim",7]],"8":[["kim",8]]},"biy":{"0":[["biy",0],["biy",1]],"1":[["biy",2],["biy",3]],"2":[["biy",4]],"3":[["biy",5],["biy",6]],"4":[["biy",7]],"5":[["biy",8],["biy",9]]}};
function remapIds(d,fn,dropSk){
  const P=k=>{const p=String(k).split('.');return p.length>=2&&/^\d+$/.test(p[1])?p:null};
  const mp=id=>{const p=P(id);if(!p)return[id];const r=fn(p[0],+p[1]);return r?r.map(x=>x[0]+'.'+x[1]+(p.length>2?'.'+p.slice(2).join('.'):'')):[id]};
  const objMap=(o,mix,one)=>{const n={};Object.keys(o||{}).forEach(k=>{if(dropSk&&P(k)&&P(k).length>2&&fn(P(k)[0],+P(k)[1]))return;mp(k).slice(0,one?1:9e9).forEach(t=>{n[t]=t in n?mix(n[t],o[k]):o[k]})});return n};
  d.st=objMap(d.st,Math.max);d.rv=objMap(d.rv,a=>a,1);d.rp=objMap(d.rp,a=>a,1);d.fg=objMap(d.fg,(a,b)=>a+b,1);d.sb=objMap(d.sb,(a,b)=>a&&a.length?a:b,1);d.sk=objMap(d.sk,Math.max);
  const arr=a=>[...new Set((a||[]).flatMap(mp))];
  if(d.dsn)d.dsn=arr(d.dsn);if(d.spb&&d.spb.tp)d.spb.tp=arr(d.spb.tp);
  if(d.tdn)Object.keys(d.tdn).forEach(k=>d.tdn[k]=arr(d.tdn[k]));
  (d.nt||[]).forEach(n=>{if(n.tp){const r=mp(n.tp);n.tp=r[0]||''}});
  if(d.last&&d.last.tid){const r=mp(d.last.tid);d.last=r.length?{sid:r[0].split('.')[0],tid:r[0]}:{}}
}
/* AYT listesi güncellendi (tv 4). AMAP: eski sıra -> yeni [ders,sıra]; boş dizi = karşılığı yok.
   AOS: eski alt başlıklar (aynı adlı işaretler taşınsın diye). */
const AMAP={"aed":[[],[["aed",1]],[],[["aed",5]],[["aed",6]],[["aed",7]],[["aed",8],["aed",9]],[["aed",10]],[["aed",11]],[["aed",11]],[["aed",13]]],"at1":[[["at1",2]],[["at1",4]],[["at1",7]],[["at1",10]],[["at1",9]],[["at1",13]],[["at1",14]]],"at2":[[["at2",0],["at2",1],["at2",2],["at2",3]],[["at2",4]],[["at2",5]],[["at2",6],["at2",7]],[["at2",8]],[["at2",9],["at2",10]],[["at2",11]]],"ac1":[[],[["ac1",0],["ac1",2],["ac1",3]],[["ac1",8]],[["ac1",9]],[],[],[["ac1",10]]],"ac2":[[["ac1",1]],[["ac1",8]],[["ac1",11]],[["ac2",3]],[["ac2",1]],[["ac2",9],["ac2",13]],[["ac2",6]],[["ac2",5]]],"afe":[[["aps",0],["aps",1],["aps",2],["aps",3]],[["aso",0],["aso",1],["aso",2],["aso",3],["aso",4],["aso",5]],[["amn",0],["amn",1],["amn",2],["amn",3]],[["afe",8],["afe",9],["afe",10],["afe",11],["afe",12],["afe",13]]],"adi":[[["adi",0]],[],[["adi",5]],[["adi",4],["adi",9]]],"amt":[[["amt",15]],[["amt",16]],[["amt",17]],[["amt",26]],[["amt",27]],[["amt",25]],[["amt",28]],[["amt",29]],[["amt",30]],[["age",13],["age",15]]],"afz":[[["afz",0]],[["afz",4]],[["afz",5]],[["afz",6]],[["afz",9],["afz",10],["afz",11],["afz",12]],[["afz",17]],[["afz",19]]],"akm":[[["akm",10]],[["akm",11]],[["akm",12]],[["akm",13]],[["akm",14],["akm",15]],[["akm",18]],[["akm",19],["akm",20]]],"aby":[[["aby",0]],[["aby",1]],[["aby",2]],[["aby",11]],[["aby",11]],[["aby",13]],[["aby",14]]]};
const AOS={"aed":["Sanat Dalları|Edebiyatın Özellikleri|Metinlerin Sınıflandırılması|Edebiyat-Toplum İlişkisi","Nazım Birimleri|Kafiye ve Redif|Hece ve Aruz Ölçüsü|Nazım Şekilleri|Söz Sanatları","Roman ve Hikâye|Tiyatro|Anı, Gezi, Günlük|Makale, Fıkra, Deneme|Mektup, Biyografi|Eleştiri ve Söyleşi","Anonim Halk Edebiyatı|Âşık Edebiyatı|Tekke ve Tasavvuf Edebiyatı|Destanlar|Halk Hikâyeleri","Nazım Şekilleri|Başlıca Şairler|Mesnevi|Divan Nesri","Tanzimat Birinci Dönem|Tanzimat İkinci Dönem|Namık Kemal ve Şinasi|Roman ve Tiyatro|Gazete ve Dergiler","Servetifünun Edebiyatı|Tevfik Fikret ve Cenap Şahabettin|Halit Ziya|Fecriati|Topluluğun Sanat Anlayışı","Genç Kalemler|Ömer Seyfettin|Ziya Gökalp|Milli Edebiyat Şairleri|Dil Anlayışı","Milli Edebiyat Şiiri|Beş Hececiler|Bağımsız Şairler|Garip Akımı|İkinci Yeni","Milli Edebiyat Romanı|Köy Edebiyatı|Toplumcu Gerçekçi|Modern Roman|Hikâyecilik","Klasisizm|Romantizm|Realizm|Natüralizm|Sembolizm|Sürrealizm ve Egzistansiyalizm"],"at1":["Orta Asya Türk Devletleri|Hunlar ve Göktürkler|Uygurlar|Türk Devlet Yapısı|Türk Kültür ve Sanatı","Karahanlılar|Gazneliler|Selçuklular|Türk-İslam Kültürü|Bilim ve Sanat","Beylikten Devlete|Osman ve Orhan Bey|Rumeli Fetihleri|Yıldırım Bayezid|Ankara Savaşı ve Fetret","Fatih Sultan Mehmet|II. Bayezid|Yavuz Sultan Selim|Kanuni Sultan Süleyman|Denizcilik ve Fetihler","Merkez Teşkilatı|Taşra Teşkilatı|Ordu ve Donanma|Ekonomi ve Toprak Sistemi|Eğitim, Bilim, Sanat","Dönemin Özellikleri|Islahat Çabaları|Karlofça ve İstanbul Antlaşmaları|Celali İsyanları|Ekonomik Sorunlar","Dönemin Özellikleri|Lale Devri|Küçük Kaynarca|III. Selim Islahatları|Kaybedilen Topraklar"],"ac1":["Yer Şekilleri|Jeolojik Zamanlar|Levha Hareketleri|Su Sistemi|Atmosfer","Biyoçeşitlilik|Madde Döngüsü|Enerji Akışı|Besin Piramidi|Ekosistem Çeşitleri","Nüfus Artışı|Nüfus Piramitleri|Göç ve Sonuçları|Nüfus Politikaları|Türkiye Nüfusu","Yerleşme Türleri|Şehirleşme|Kentsel Sorunlar|Kırsal Yerleşme|Yerleşme ve Doğal Çevre","Dağlar ve Platolar|Ovalar|Akarsu Şekilleri|Göller|Kıyı Şekilleri","İklim Elemanları|Akdeniz İklimi|Karadeniz İklimi|Karasal İklim|İklim ve Bitki Örtüsü","Su Kaynakları|Toprak Kaynakları|Madenler|Enerji Kaynakları|Orman ve Bitki"],"at2":["Tanzimat ve Islahat Fermanı|Kırım Savaşı|Meşrutiyet|Balkan Milliyetçiliği|Osmanlı Borçlanması","II. Meşrutiyet|31 Mart Vakası|Trablusgarp ve Balkan Savaşları|Birinci Dünya Savaşı|İşgaller","Hazırlık ve Kongreler|Meclis ve Cepheler|Büyük Taarruz|Mudanya Ateşkesi|Lozan","Cumhuriyetin İlanı|İnkılaplar|Ekonomi Politikaları|Dış Politika|Siyasi Gelişmeler","Savaşın Nedenleri|Savaşın Gelişimi|Türkiyenin Tutumu|Savaşın Sonuçları|Birleşmiş Milletler","Bloklaşma|Truman ve Marshall Planı|NATO ve Varşova|Kore ve Küba|Türkiyenin Dış Politikası","Küreselleşme|Teknolojik Gelişmeler|Uluslararası Örgütler|Terör ve Güvenlik|Türkiyenin Yeni Politikası"],"ac2":["Ekosistem Çeşitliliği|Türlerin Çeşitliliği|Biyomlar|Koruma Alanları","Nüfus Politikası Türleri|Demografik Geçiş|Göçler|Nüfus ve Ekonomi","Tarım|Hayvancılık|Madencilik|Sanayi|Ticaret ve Turizm","Ticaret Yolları|Uluslararası Pazarlar|Ekonomik Birlikler|Ulaşım Ağları|Enerji Nakil Hatları","Bölgesel Planlama|Kalkınma Projeleri|GAP ve DAP|Bölgeler Arası Farklar","Küresel Isınma|Hava ve Su Kirliliği|Toprak Bozulması|Atık Yönetimi|Çevre Politikaları","Jeopolitik Konum|Boğazlar|Enerji Koridorları|Uluslararası Çatışmalar|Türkiyenin Konumu","Kültür ve Coğrafya|Dünyada Kültür Bölgeleri|Türk Kültür Coğrafyası|Medeniyet Merkezleri"],"afe":["Psikolojinin Temel Kavramları|Öğrenme ve Bellek|Duygu, Düşünme, Motivasyon|Kişilik|Ruh Sağlığı","Sosyolojinin Temelleri|Toplumsal Yapı|Toplumsal Kurumlar|Kültür ve Değişme|Sosyal Gruplar","Önermeler ve Bağlaçlar|Niceleme|Kıyas|Mantık Hataları","İlk Çağ Felsefesi|Orta Çağ Felsefesi|Yeni Çağ Felsefesi|Çağdaş Felsefe|İslam Felsefesi"],"adi":["Ahiret İnancı|Ölüm ve Ötesi|Akıl ve Mantık|Din ve Vicdan","Kuranın Anlaşılması|Tefsir|Mealler|Kuran ve Bilim","İslam Medeniyeti ve Bilim|Matematik ve Astronomi|Tıp ve Felsefe|İslam Düşüncesi","Hristiyanlık|Yahudilik|Hinduizm ve Budizm|Dinlerin Ortak Değerleri"],"amt":["Fonksiyon Tanım Kümesi|Fonksiyon Türleri|Bileşke ve Ters|Fonksiyon Grafikleri|Parçalı ve Mutlak Değerli","Polinomlarda İşlemler|Bölme ve Kalan|Çarpanlara Ayırma|Polinom Kökleri","Köklerin Bulunması|Diskriminant|Kök-Katsayı İlişkisi|Parabol|Eşitsizlikler","Üstel Fonksiyon|Logaritma Fonksiyonu|Logaritma Özellikleri|Denklemler|Eşitsizlikler","Aritmetik Dizi|Geometrik Dizi|Seri ve Toplam|Dizi Limiti|Özel Diziler","Birim Çember|Trigonometrik Oranlar|Trigonometrik Fonksiyonlar|Toplam-Fark Formülleri|Denklemler","Limit Kavramı|Sağdan-Soldan Limit|Sonsuzda Limit|Süreklilik|Belirsizlikler","Türevin Tanımı|Türev Kuralları|Zincir Kuralı|Türev Uygulamaları|Maksimum-Minimum|Grafik Çizimi","Belirsiz İntegral|Değişken Değiştirme|Kısmi İntegral|Belirli İntegral|Alan Hesabı|Hacim","Doğrunun Analitiği|Çemberin Analitiği|Parabol|Elips ve Hiperbol|Dönüşüm Geometrisi"],"afz":["Vektörel Büyüklükler|Vektörlerin Toplanması|Bileşenlere Ayırma|Vektör Çarpımı","İki Boyutlu Hareket|Bağıl Hız|Nehir Problemleri|Atış Hareketleri","Dinamiğin Temel Yasaları|Eğik Düzlem|Sürtünme|Dairesel Hareket|Basit Harmonik Hareket","İş ve Güç|Kinetik ve Potansiyel Enerji|Enerjinin Korunumu|İtme ve Momentum|Çarpışmalar","Elektrik Alan ve Potansiyel|Sığaçlar|Elektrik Akımı|Manyetik Alan|Elektromanyetik İndüksiyon|Alternatif Akım","Dalga Mekaniği|Işık ve Optik|Girişim ve Kırınım|Ses Dalgaları|Elektromanyetik Dalgalar","Atom Kuramları|Foton ve Fotoelektrik|Compton Olayı|Radyoaktivite|Özel Görelilik"],"akm":["Kuantum Sayıları|Orbitaller|Elektron Dizilimleri|Periyodik Özellikler|Atom Modelleri","İdeal Gaz Yasası|Gaz Karışımları|Gazların Kinetik Kuramı|Gerçek Gazlar","Derişim|Koligatif Özellikler|Çözünürlük|Çözünme Dengesi|Sulu Çözelti Tepkimeleri","Isı ve Entalpi|Hess Yasası|Bağ Enerjileri|Entropi|Serbest Enerji","Tepkime Hızı|Hız Yasaları|Denge Sabiti|Le Chatelier İlkesi|Asit-Baz Dengesi|Çözünürlük Dengesi","Yükseltgenme-İndirgenme|Pil Çeşitleri|Elektroliz|Standart Elektrot Potansiyeli|Korozyon","Hidrokarbonlar|Fonksiyonel Gruplar|Alkoller ve Eterler|Aldehit ve Ketonlar|Karboksilik Asitler|Polimerler"],"aby":["Nöron ve Sinir İletimi|Merkezi Sinir Sistemi|Çevresel Sinir Sistemi|Refleks","Hormonlar|Hipofiz ve Tiroit|Pankreas ve Böbrek Üstü|Üreme Hormonları|Hormon Düzenlenmesi","Göz ve Görme|Kulak ve İşitme|Burun, Dil, Deri|Duyu Bozuklukları","Genetik Mühendisliği|Biyoteknoloji|Mutasyon|Kalıtsal Hastalıklar|Popülasyon Genetiği","DNA Replikasyonu|Transkripsiyon|Translasyon|Genetik Şifre|Gen Düzenlenmesi","Bitki Dokuları|Fotosentez|Bitki Hormonları|Taşıma ve Boşaltım|Bitkilerde Üreme","Ekosistem Dinamikleri|Popülasyon Değişimi|Enerji Akışı|Biyomlar|Çevre Sorunları"]};
function migAyt(d){
  const st=d.st||{},sk=d.sk||{},src={},keep={};
  Object.keys(AMAP).forEach(sid=>AMAP[sid].forEach((r,i)=>r.forEach(x=>{const id=x[0]+'.'+x[1];(src[id]=src[id]||[]).push(st[sid+'.'+i]||0);
    const nw=((SUBS[x[0]]||[])[x[1]]||'').split('|');(AOS[sid][i]||'').split('|').forEach((n,j)=>{const v=sk[sid+'.'+i+'.'+j],k=nw.indexOf(n);if(v&&n&&k>=0)keep[id+'.'+k]=v})})));
  const len={};SUBJ.forEach(s=>len[s.id]=s.b.length);
  /* kullanıcının eklediği konular listenin sonunda kalır */
  remapIds(d,(sid,i)=>{const m=AMAP[sid];if(!m)return null;return i<m.length?m[i]:[[sid,len[sid]+i-m.length]]},true);
  Object.assign(d.sk,keep);
  /* birleşen konular ancak hepsi bittiyse bitmiş sayılır */
  Object.keys(src).forEach(id=>{if(src[id].length>1&&d.st[id]===2&&src[id].some(v=>v!==2))d.st[id]=1});
  const h=d.hid||{};if(h.afe)h.amn=h.aps=h.aso=1;if(h.amt)h.age=1;
  /* eskiden bitmiş konular için tekrar SP alınamasın */
  if(d.spb&&d.spb.tp)Object.keys(d.st).forEach(id=>{if(d.st[id]===2&&/^(a(ed|t1|c1|t2|c2|fe|mn|ps|so|di|mt|ge|fz|km|by))\./.test(id)&&!d.spb.tp.includes(id))d.spb.tp.push(id)});
}
function migTopics(d){
  if(d.tv>=TV)return;
  if(!(d.tv>=2)&&(Object.keys(d.st||{}).length||Object.keys(d.sb||{}).length||(d.nt||[]).length||(d.dsn||[]).length)){
    const mig=new Set(),fn=(sid,i)=>{const m=TMAP[sid];if(!m)return null;const r=m[i];if(!r)return[];r.forEach(x=>mig.add(x[0]+'.'+x[1]));return r};
    remapIds(d,fn,true);
    Object.keys(d.st).forEach(id=>{if(d.st[id]==2&&mig.has(id)){const p=id.split('.'),sb=SUBS[p[0]]||[],n=((sb[+p[1]]||'').split('|').filter(Boolean)).length;for(let j=0;j<n;j++)d.sk[id+'.'+j]=2}});
    if(d.hid&&d.hid.mat)d.hid.geo=1;
    if(d.spb&&d.spb.tp)Object.keys(d.st).forEach(id=>{if(d.st[id]==2&&!d.spb.tp.includes(id))d.spb.tp.push(id)});
  }
  if(!(d.tv>=4))migAyt(d);
  /* bitmiş konuların yeni eklenen alt başlıkları da bitmiş sayılır */
  Object.keys(d.st||{}).forEach(id=>{if(d.st[id]==2){const p=id.split('.'),n=(((SUBS[p[0]]||[])[+p[1]]||'').split('|').filter(Boolean)).length;for(let j=0;j<n;j++)if(d.sk[id+'.'+j]==null)d.sk[id+'.'+j]=2}});
  d.tv=TV;window.MIGD=1;
}
function applyCt(d){const c=d.ct||{};SUBJ.forEach(s=>{s.t=s.b.concat(c[s.id]||[])})}
/* ---- Genel çalışma: kendi konuların (S.gt = [{i,n,d}]) ve sayaçta konu seçimi ----
   Kayıtlardaki konu anahtarı (log.tp): genel konu → "g.<id>", ders konusu → "<ders>.<sıra>". Ek okuma yok; her şey mevcut kullanıcı belgesinde. */
const gtKey=x=>'g.'+x.i;
const tpName=k=>{if(!k)return '';if(k.startsWith('c:')){const s=SUBJ.find(x=>x.id===k.slice(2));return s?s.n:''}   /* soru çözümü / tekrar için seçilen ders */
  if(k.startsWith('g.')){const x=(S.gt||[]).find(y=>gtKey(y)===k);return x?x.n:''}try{const n=tname(k);return n&&n!=='?'?n:''}catch(e){return ''}};
const tpMin=k=>S.log.reduce((t,e)=>e.tp===k?t+(+e.m||0):t,0);
let tkNext=null;
function gtRender(L){
  const gt=S.gt||(S.gt=[]),done=gt.filter(x=>x.d).length;
  $('#stitle').textContent='Genel çalışma';$('#sbar').style.width=(gt.length?Math.round(done/gt.length*100):0)+'%';
  L.replaceChildren();$('#kt-hero').hidden=true;$$('.kt-tools,.kt-help').forEach(e=>e.hidden=true);
  if(!gt.length)L.append(h('div',{class:'empty',text:'Henüz konu yok. Okul, kurs ya da kendi çalışmaların için konu ekle; sayaçta bu konuyu seçip süreni konuya yazdırabilirsin.'}));
  gt.forEach(x=>{const k=gtKey(x),m=tpMin(k);
    L.append(h('div',{class:'row kt-row'+(x.d?' d':''),style:'--sc:#8b5cf6'},[
      h('button',{class:'st s'+(x.d?2:x.started?1:0),text:x.d?'✓':'','aria-label':x.d?'Bitti, geri al':x.started?'Bitti olarak işaretle':'Çalışılıyor olarak işaretle',onclick:()=>{if(x.d){x.d=0;x.started=false}else if(x.started)x.d=1;else x.started=true;save();render()}}),
      h('div',{class:'n'},[x.n,h('small',{text:(x.d?'Bitti':x.started?'Çalışılıyor':'Başlanmadı')+(m?' · '+fmtT(m):'')})]),
      h('button',{class:'tb',style:'padding:0 4px;color:var(--red);font-size:15px',text:'Sil',onclick:()=>ask('“'+x.n+'” konusu silinsin mi? Çalışma kayıtların silinmez.','Konuyu Sil',()=>{S.gt=S.gt.filter(y=>y!==x);save();render();toast('Konu silindi')})})]))});
  L.append(h('button',{class:'row',onclick:()=>addGT()},h('span',{class:'tb',style:'padding:0',text:'＋ Konu ekle'})))}
function addGT(){openSheet(close=>{const t=h('input',{type:'text',placeholder:'Konu adı',class:'ti',style:'border:0',maxlength:'60'});
  const ok=()=>{const v=t.value.trim().slice(0,60);if(!v)return;const a=S.gt=S.gt||[];if(a.some(x=>norm(x.n)===norm(v)))return toast('Bu konu zaten var');if(a.length>=60)return toast('En fazla 60 konu ekleyebilirsin');
    const x={i:Date.now().toString(36)+Math.random().toString(36).slice(2,4),n:v,d:0};a.push(x);tkNext=gtKey(x);save();close();setTimeout(render,250);toast('Konu eklendi')};
  t.onkeydown=e=>{if(e.key==='Enter')ok()};setTimeout(()=>t.focus(),550);return [shd(close,'Konu Ekle',ok,'Ekle'),h('div',{class:'grp'},t),h('div',{class:'mut sm',style:'padding:10px 4px',text:'Genel çalışma konuların “Konular” sayfasında listelenir ve sayaçta seçilebilir.'})]})}
/* Sayaç: Ders'e bağlı konu seçici. Ders = Genel ise kendi konuların, bir ders ise o dersin konuları (eklediklerin dahil) */
/* Çalışan oturum: geçen süre ve henüz kayda yazılmamış dakikalar.
   Ders değişince / gece yarısı geçince bazı dakikalar oturum bitmeden kayda yazılır (x.sv);
   "bugün" toplamına canlı süre eklenirken bunlar ikinci kez sayılmamalı. */
/* Arka plandaki sekme geç uyansa da inişten sonraki süreyi ekleme. */
function flightTimerEnd(){
  const f=S.airLive;
  return f?.started&&!f.pauseAt&&S.t0===(f.timerStart||f.at)?f.end:Infinity
}
window.runMs=()=>S&&S.run?Math.max(0,(S.pa||Math.min(Date.now(),flightTimerEnd()))-S.run):0;
window.runSvMin=()=>S&&S.run?(S.timerParts||[]).reduce((a,x)=>a+(x.sv||0),0):0;
window.runLiveMin=()=>S&&S.run?Math.max(0,Math.floor(runMs()/60000)-runSvMin()):0;
/* Gece yarısı: oturum sürerken gün değişirse, o ana kadarki süre başladığı güne yazılır, kalanı yeni güne işler. */
const dayStart=k=>new Date(k+'T00:00:00').getTime();
function capFlightTimer(){
  const end=flightTimerEnd();
  if(S.run&&!S.pa&&Date.now()>=end){
    window.dispatchEvent(new Event('studora-air-stop'));
    S.pa=end
  }
}
function rollDay(){
  if(!S||!S.run)return false;const t=today();
  capFlightTimer();
  if(!S.rd){S.rd=S.t0?ymd(new Date(+S.t0)):t;if(S.rd===t)return false}
  if(S.rd===t)return false;
  const prevDay=S.rd,cut=dayStart(t),el=runMs();
  /* gece yarısından önceki etkin süre (duraklatılmışsa ve duraklama gece yarısından önceyse hepsi) */
  const before=S.pa&&S.pa<=cut?el:Math.max(0,Math.min(el,cut-S.run));
  const parts=timerSegments();let rest=before,saved=0;
  for(const x of parts){const take=Math.min(rest,x.ms);rest-=take;
    const m=Math.floor(take/60000)-(x.sv||0);if(m>0){addMin(x.s,m,prevDay,'t');const e=S.log[S.log.length-1];if(x.tp)e.tp=x.tp;x.sv=(x.sv||0)+m;saved+=m}
    if(rest<=0)break}
  S.timerParts=parts;S.rd=t;save();if(saved)try{render()}catch(e){}
  return true}
setInterval(()=>{try{rollDay()}catch(e){}},30000);
// Duraklamalar S.run'a yansır. Dersleri değiştirirken ana kronometreyi sıfırlama.
function timerSegments(){
  const parts=(S.timerParts||[]).map(x=>({...x}));
  const elapsed=runMs();
  const ms=elapsed-parts.reduce((sum,x)=>sum+x.ms,0);
  if(ms>0){
    const s=S.rs||'',tp=S.rt||'',old=parts.find(x=>x.s===s&&x.tp===tp);
    if(old)old.ms+=ms;else parts.push({s,tp,ms});
  }
  return parts;
}
/* Sayaç durmadan ders / konu değiştirme: o ana kadarki süre eski derse yazılır, yeni süre yeni derse işler. */
function changeRoomLesson(s,tp){
  if(!S.run||(s===S.rs&&tp===(S.rt||'')))return;
  rollDay();
  const parts=timerSegments(),prev=parts.find(x=>x.s===(S.rs||'')&&x.tp===(S.rt||''));
  /* bitmiş dersin tam dakikaları hemen kayda yazılır (x.sv: kaydedilen dakika); oturum sürmeye devam eder */
  let saved=0;if(prev){const m=Math.floor(prev.ms/60000)-(prev.sv||0);if(m>0){addMin(prev.s,m,null,'t');const e=S.log[S.log.length-1];if(prev.tp)e.tp=prev.tp;prev.sv=(prev.sv||0)+m;saved=m}}
  S.timerParts=parts;const old=prev?segName(prev):'';S.rs=s;S.rt=tp;save();if(saved)render();
  if(saved)svPill(old,fmtT(saved));
}
/* sade "kaydedildi" bildirimi */
function svPill(n,t){const o=document.querySelector('.sv-pill');if(o)o.remove();
  const ck=h('i',{class:'sv-ck'});ck.innerHTML='<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const p=h('div',{class:'sv-pill',role:'status'},[ck,h('span',{},[h('b',{text:n}),' · '+t+' kaydedildi'])]);document.body.append(p);
  requestAnimationFrame(()=>requestAnimationFrame(()=>p.classList.add('on')));setTimeout(()=>{p.classList.remove('on');setTimeout(()=>p.remove(),450)},2600)}
/* sayaçta o anki dersin bu oturumdaki süresi (yalnızca en az bir ders değişince anlamlı) */
window.curSegMs=()=>{if(!S||!S.run||!(S.timerParts||[]).length)return -1;const x=timerSegments().find(p=>p.s===(S.rs||'')&&p.tp===(S.rt||''));return x?x.ms:0};
const segName=x=>{const n=lgName(x.s),t=x.tp?tpName(x.tp):'';return t?n+' · '+t:n};
/* Bitişte sonuç ekranı (10 dk ve üzeri oturumlar): bu oturumun süresi, günlük hedefe katkısı, ders dağılımı, bugün / hafta / seri ve "Soru ekle".
   Halka, sayı ve ders çubuğu tek bir animasyon döngüsüyle aynı anda başlar, aynı anda biter. */
const segCol=v=>({'x:paragraf':'#e879a5','x:kitap':'#36b98a','x:soru':'#579bea','x:deneme':'#ed9b45','x:diger':'#a78bfa','tekrar':'#8e8e93','':'#8e8e93'}[v]||(()=>{try{return col(v)}catch(e){return '#a78bfa'}})());
let srN=0;
function segSheet(recs,total,t0){
  const eid=e=>e.tp&&e.tp.startsWith('c:')?e.tp.slice(2):e.s;   /* soru çözümü / tekrar: seçilen dersin rengi ve soru sayfası */
  const list=recs.slice().sort((a,b)=>b.e.m-a.e.m),top=eid(list[0].e),one=list.length===1,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const td=S.days[today()]||0,prev=Math.max(0,td-total),goal=Math.max(1,Math.round((S.dg||4)*60)),sk=streak();
  const wk=(()=>{const d=new Date();d.setDate(d.getDate()-((d.getDay()+6)%7));const m=d.toLocaleDateString('sv');return Object.entries(S.days).reduce((a,[k,v])=>k>=m?a+(+v||0):a,0)})();
  let f0=Math.min(1,prev/goal),f1=Math.min(1,td/goal);if(f0>=1){f0=0;f1=1}   /* hedef önceden tamamsa halka bu oturumla dolu görünür */
  const cap=td<goal?'Günlük hedefin %'+Math.round(td/goal*100)+' · '+fmtT(goal-td)+' kaldı':prev<goal?'Bu oturumla günlük hedefini tamamladın':'Günlük hedefin tamam, fazlasını çalıştın';
  const hm=t=>new Date(t).toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});
  const when=t0&&Date.now()-t0>0&&Date.now()-t0<20*3600e3?hm(t0)+' – '+hm(Date.now()):'';
  /* halka: soluk kısım bugün daha önce çalıştığın, parlak kısım bu oturum */
  const R=52,C=2*Math.PI*R,gid='srg'+(++srN),ring=h('div',{class:'sr-ring'});
  ring.innerHTML='<svg viewBox="0 0 120 120" aria-hidden="true"><defs><linearGradient id="'+gid+'" x1="0" y1="0" x2="1" y2="1"><stop offset="0" class="sr-g1"/><stop offset="1" class="sr-g2"/></linearGradient></defs>'+
    '<g transform="rotate(-90 60 60)"><circle cx="60" cy="60" r="'+R+'" class="sr-tr"/><circle cx="60" cy="60" r="'+R+'" class="sr-pv" stroke-dasharray="'+(C*f0)+' '+C+'"/>'+
    '<circle cx="60" cy="60" r="'+R+'" class="sr-pg" stroke="url(#'+gid+')" stroke-dashoffset="'+(-C*f0)+'"/></g></svg>';
  const arc=ring.querySelector('.sr-pg'),num=h('b');
  const tpn=one&&list[0].e.tp?tpName(list[0].e.tp):'';
  ring.append(h('div',{class:'sr-in'},[num,h('small',{text:one?lgName(list[0].e.s):list.length+' ders'}),...(tpn?[h('em',{text:tpn})]:[])]));
  /* dersler: tek çubukta pay + satırlar (tek derste gerekmez, ders adı halkada) */
  let bar=null;
  const subj=one?null:h('div',{class:'sr-sub'},[
    bar=h('div',{class:'sr-bar'},list.map(r=>h('i',{style:'flex:'+r.e.m+';background:'+segCol(eid(r.e))}))),
    ...list.map(r=>h('div',{class:'sr-row'},[h('i',{class:'sr-dot',style:'background:'+segCol(eid(r.e))}),h('span',{class:'sr-n',text:r.n}),
      h('small',{text:'%'+Math.round(r.e.m/total*100)}),h('b',{text:fmtT(r.e.m)})]))]);
  const stat=(ic,v,l)=>h('div',{class:'sr-st'},[roomIcon(ic),h('b',{text:v}),h('small',{text:l})]);
  let close_=()=>{};
  const box=h('div',{class:'sr'},[h('div',{class:'sr-glow'}),
    h('div',{class:'sr-top',text:when?'Oturum · '+when:'Oturum tamamlandı'}),
    ring,h('div',{class:'sr-cap',text:cap}),
    ...(subj?[subj]:[]),
    h('div',{class:'sr-sts'},[stat('timer',fmtT(td),'bugün'),stat('cal',fmtT(wk),'bu hafta'),stat('flame',sk+' gün','seri')]),
    h('div',{class:'sr-q'},[h('span',{class:'sr-qi'},roomIcon('qs')),h('div',{},[h('b',{text:'Soru da çözdün mü?'}),h('small',{text:'Doğru ve yanlışlarını ekle'})]),
      h('button',{type:'button',class:'sr-qb',text:'Soru ekle',onclick:()=>{close_();setTimeout(()=>window.soruAc&&soruAc(top),380)}})]),
    h('div',{class:'sr-acts'},[
      h('button',{type:'button',class:'sr-share','aria-label':'Hikâyede paylaş',onclick:()=>{if(!window.storyShare)return;
        storyShare({u:me(),when:when?new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long'})+' · '+when:new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}),
          total:fmtT(total),mins:total,label:one?(lgName(list[0].e.s)+(tpn?' · '+tpn:'')):'bu oturum · '+list.length+' ders',cap,f0,f1,tc:segCol(top),
          rows:list.map(r=>({n:r.n,c:segCol(eid(r.e)),m:r.e.m,t:fmtT(r.e.m)})),stats:[[fmtT(td),'bugün'],[fmtT(wk),'bu hafta'],[sk+' gün','seri']]})}},
        [(()=>{const i=h('i');i.innerHTML='<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V3M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/></svg>';return i})(),h('span',{text:'Paylaş'})]),
      h('button',{type:'button',class:'btn sr-done',text:'Tamam',onclick:()=>close_()})])]);
  const paint=k=>{const L=C*(f1-f0)*k;arc.setAttribute('stroke-dasharray',L+' '+C);arc.style.opacity=L>.4?1:0;
    num.textContent=fmtT(Math.round(total*k));if(bar)bar.style.clipPath='inset(0 '+((1-k)*100)+'% 0 0 round 99px)'};
  /* odak (tam ekran) modu açıksa önce kapanır; yoksa ekran onun arkasında kalır */
  if(document.documentElement.classList.contains('fz-open')){const x=document.querySelector('.fz .fz-x');if(x)x.click()}
  paint(still?1:0);
  openSheet(close=>{close_=close;return [box]});
  if(still)return;
  /* sayfa kayarken başlar; halka, sayı ve çubuk birlikte ilerler */
  const s0=performance.now()+120,D=1300,ease=k=>1-Math.pow(1-k,3),step=t=>{const k=Math.max(0,Math.min(1,(t-s0)/D));paint(ease(k));if(k<1&&box.isConnected)requestAnimationFrame(step)};
  requestAnimationFrame(step)}
function finishTimer(air=false){
  rollDay();
  const parts=timerSegments();
  const total=Math.round(parts.reduce((sum,x)=>sum+x.ms,0)/60000);
  // Tam dakikaları ayır, kalan dakikaları en büyük küsuratlara ver.
  let left=total;
  for(const x of parts){x.m=Math.floor(x.ms/60000);left-=x.m}
  const order=parts.slice().sort((a,b)=>b.ms%60000-a.ms%60000);
  for(let i=0;i<left;i++)order[i].m++;
  const t0=+S.t0||0;S.run=0;S.pa=0;S.rt='';delete S.timerParts;delete S.t0;delete S.rd;delete S.airPause;
  const recs=[];
  /* ders değişirken kaydedilen dakikalar (x.sv) tekrar yazılmaz; özet tüm oturumu gösterir */
  for(const x of parts)if(x.m){
    const rest=x.m-(x.sv||0);
    if(rest>0){addMin(x.s,rest,null,'t');const e=S.log[S.log.length-1];if(x.tp)e.tp=x.tp}
    recs.push({e:{s:x.s,tp:x.tp||'',m:x.m},n:segName(x)});
  }
  save();render();
  if(air)return total;
  if(recs.length&&total>=10){window.segNoNudge=Date.now();setTimeout(()=>segSheet(recs,total,t0),350)}
  else toast(total?'+'+fmtT(total)+' eklendi':'1 dakikadan kısa, eklenmedi');
}
function tkFill(){const tk=$('#tkon'),ts=$('#tsub');if(!tk||!ts)return;const row=tk.closest('label'),sid=ts.value;
  row.style.display=sid==='tekrar'?'none':'';if(sid==='tekrar'){tk.replaceChildren();return}
  const want=tkNext||(S.run?(S.rt||''):(tk.options.length?tk.value:''));tkNext=null;
  const ops=[h('option',{value:'',text:'Konu seçme (isteğe bağlı)'})];
  if(sid===''){(S.gt||[]).forEach(x=>ops.push(h('option',{value:gtKey(x),text:(x.d?'✓ ':'')+x.n})))}
  else{const sb=SUBJ.find(x=>x.id===sid);if(sb)sb.t.forEach((n,i)=>ops.push(h('option',{value:sid+'.'+i,text:(S.st[sid+'.'+i]==2?'✓ ':'')+n})))}
  if(!S.run)ops.push(h('option',{value:'__add',text:'＋ Yeni konu ekle…'}));
  tk.replaceChildren(...ops);tk.value=[...tk.options].some(o=>o.value===want)?want:'';tk.disabled=false}
document.addEventListener('DOMContentLoaded',()=>{const ts=$('#tsub'),tk=$('#tkon');if(!ts)return;
  ts.addEventListener('change',()=>{if(S.run&&ts.value!==S.rs)changeRoomLesson(ts.value,'');tkNext=null;if(tk){tk.replaceChildren();tkFill()}});
  if(tk)tk.addEventListener('change',()=>{if(tk.value!=='__add')return changeRoomLesson(ts.value,tk.value);tk.value='';const sid=$('#tsub').value;if(sid==='')addGT();else addTopic(sid)})});
function addTopic(sid){openSheet(close=>{const t=h('input',{type:'text',placeholder:'Konu adı',class:'ti',style:'border:0',maxlength:'60'});
  const ok=()=>{const v=t.value.trim().slice(0,60);if(!v)return;const sb=SUBJ.find(x=>x.id===sid);if(!sb)return;if(sb.t.some(x=>norm(x)===norm(v)))return toast('Bu konu zaten var');S.ct=S.ct||{};const a=S.ct[sid]=S.ct[sid]||[];if(a.length>=60)return toast('En fazla 60 konu ekleyebilirsin');a.push(v);applyCt(S);S.last={sid};if($('#tsub')&&$('#tsub').value===sid)tkNext=sid+'.'+(sb.t.length-1);save();close();setTimeout(render,250);toast('Konu eklendi')};
  t.onkeydown=e=>{if(e.key==='Enter')ok()};setTimeout(()=>t.focus(),550);return [shd(close,'Konu Ekle',ok,'Ekle'),h('div',{class:'grp'},t),h('div',{class:'mut sm',style:'padding:10px 4px',text:'Eklediğin konu bu dersin sonuna eklenir; ilerleme, tekrar ve alt başlık özellikleri aynen çalışır.'})]})}
function delTopic(sid,i){const sb=SUBJ.find(x=>x.id===sid);if(!sb||i<sb.b.length)return;
  ask('“'+sb.t[i]+'” konusu ve ilerlemesi silinsin mi?','Konuyu Sil',()=>{const c=S.ct[sid];c.splice(i-sb.b.length,1);if(!c.length)delete S.ct[sid];
    remapIds(S,(s,k)=>s!==sid||k<i?null:k===i?[]:[[s,k-1]]);applyCt(S);save();render();toast('Konu silindi')})}

const dsub=id=>{const p=id.split('.');return ((SUBS[p[0]]||[])[+p[1]]||'').split('|').filter(Boolean)};
function sProg(id){const d=dsub(id),c=S.sb[id]||[],v=[...d.map((_,j)=>S.sk[id+'.'+j]||0),...c.map(x=>+x.d||0)];return [v.filter(x=>x==2).length,v.length]}
const sTxt=id=>{const p=sProg(id);return p[1]?' · '+p[0]+'/'+p[1]+' alt konu':''};
const chv=id=>{const e=ico('chev','ch');if(EX.has(id))e.style.transform='rotate(90deg)';return h('button',{style:'width:34px;height:34px;display:grid;place-items:center;flex:none;margin-right:-6px',title:'Alt konular',onclick:ev=>{ev.stopPropagation();EX.has(id)?EX.delete(id):EX.add(id);render()}},e)};
function syncTopic(id){const p=sProg(id);if(!p[1])return;const v=p[0]==p[1]?2:p[0]?1:0;S.st[id]=v;if(v==2){if(!S.rp[id])rpAdd(id)}else delete S.rp[id];S.last={sid:id.split('.')[0],tid:id};popId=id;touch()}
function sEl(id){const w=h('div',{class:'subs'}),c=S.sb[id]||(S.sb[id]=[]);
  const row=(n,d,tg,del)=>{d=d===2?2:0;const tk=ev=>{ev.stopPropagation();tg();syncTopic(id);save();render()};w.append(h('div',{class:'row'+(d==2?' d':d==1?' w':''),},[h('button',{class:'st s'+d,style:'width:22px;height:22px;font-size:13px',text:d==2?'✓':'','aria-label':n,'aria-pressed':String(d===2),onclick:tk}),h('div',{class:'n'},[n,h('small',{text:d===2?'Bitti':'Başlanmadı'})]),...(del?[h('button',{class:'tb',style:'padding:0;color:var(--red);font-size:15px',text:'Sil',onclick:ev=>{ev.stopPropagation();del()}})]:[])]))};
  dsub(id).forEach((n,j)=>{const k=id+'.'+j;row(n,S.sk[k]||0,()=>{if(S.sk[k]===2)delete S.sk[k];else S.sk[k]=2})});
  c.forEach((x,i)=>row(x.n,+x.d||0,()=>{x.d=+x.d===2?0:2},()=>{c.splice(i,1);syncTopic(id);save();render()}));
  w.append(h('button',{class:'row',onclick:()=>addSub(id)},h('span',{class:'tb',style:'padding:0',text:'＋ Alt konu ekle'})));
  if(window.kartEkle)w.append(h('button',{class:'row',onclick:ev=>{ev.stopPropagation();kartEkle(id)}},h('span',{class:'tb',style:'padding:0;color:#7048e8',art:'🃏 Bu konudan kart ekle'})));
  {const p=id.split('.'),sb=SUBJ.find(x=>x.id===p[0]);if(sb&&+p[1]>=sb.b.length)w.append(h('button',{class:'row',onclick:ev=>{ev.stopPropagation();delTopic(p[0],+p[1])}},h('span',{class:'tb',style:'padding:0;color:var(--red)',text:'Konuyu sil'})))}
  return w}
function tick(id,sid){S.st[id]=((+S.st[id]||0)+1)%3;const v=S.st[id];dsub(id).forEach((_,j)=>{if(v===2)S.sk[id+'.'+j]=2;else delete S.sk[id+'.'+j]});(S.sb[id]||[]).forEach(x=>x.d=v===2?2:0);S.last={sid,tid:id};popId=id;if(S.st[id]==2)rpAdd(id);else delete S.rp[id];touch();save();render()}
function cyc(id,sid){S.st[id]=((S.st[id]||0)+1)%3;S.last={sid,tid:id};popId=id;if(S.st[id]==2)rpAdd(id);else delete S.rp[id];touch();save();render()}
const EX=new Set(),INT=[1,3,7,14,30];
const addD=(d,n)=>{const x=new Date(d+'T12:00');x.setDate(x.getDate()+n);return ymd(x)};
const tname=id=>{const p=id.split('.'),sb=SUBJ.find(x=>x.id===p[0]);return sb?sb.t[+p[1]]:'?'};
const sname=id=>{const sb=SUBJ.find(x=>x.id===id.split('.')[0]);return sb?sb.n:''};
const nets=e=>Object.values(e.r).reduce((a,x)=>a+x.d-x.y/4,0),fn=x=>x.toLocaleString('tr',{maximumFractionDigits:2});
const stW=(v,l,g)=>h('button',{class:'card stat pr','data-g':g},[h('div',{class:'v',text:v}),h('div',{class:'mut',text:l})]);
const ask=(msg,lab,f)=>openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:msg}),h('button',{class:'ab red',text:lab,onclick:()=>{c();setTimeout(f,250)}})]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act');
const shd=(c,t,ok,lab)=>h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:c}),h('b',{text:t}),h('button',{class:'tb b',text:lab||'Kaydet',onclick:ok})]);
function rpAdd(id){S.rp[id]={n:0,d:addD(today(),INT[0])}}
const dueList=()=>S.rpOff?[]:Object.keys(S.rp).filter(id=>S.rp[id].d<=today()&&S.st[id]==2).sort((a,b)=>S.rp[a].d.localeCompare(S.rp[b].d));
/* ok: 1 hatırladım (sonraki aralık), 2 zorlandım (aynı aşamada, yarı sürede tekrar), 0 unuttum (başa döner) */
/* Tekrar: tek "Hatırladım" düğmesi, ardından "Nasıl geçti?" (g: k=kolaydı, n=normaldi, z=zordu).
   Her cevap S.rpl'ye yazılır: {d:tarih, id:konu, g, n:kaçıncı tekrar}; gelişim bölümü buradan hesaplanır. */
const RPG={k:'Kolaydı',n:'Normaldi',z:'Zordu'};
function rpLog(id,g,n){S.rpl=S.rpl||[];S.rpl.push({d:today(),id,g,n});if(S.rpl.length>1500)S.rpl=S.rpl.slice(-1500)}
function rpAns(id,g){const r=S.rp[id];if(!r)return;S.rpc=(S.rpc||0)+1;rpLog(id,g,r.n);
  if(g==='z'){r.d=addD(today(),Math.max(1,Math.round(INT[r.n]/2)));toast('Zorlandığın için '+dlabel(r.d).toLocaleLowerCase('tr')+' yeniden soracağız');save();render();return}
  if(r.n+1>=INT.length){delete S.rp[id];toast('Tekrar döngüsü tamam ✓')}
  else{r.n++;const gun=g==='k'?Math.round(INT[r.n]*1.3):INT[r.n];r.d=addD(today(),gun);toast(gun+' gün sonra tekrar')}
  save();render()}
function rpAsk(id){openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:'“'+tname(id)+'” nasıl geçti?'}),
    h('button',{class:'ab',text:'Kolaydı',onclick:()=>{c();rpAns(id,'k')}}),
    h('button',{class:'ab',text:'Normaldi',onclick:()=>{c();rpAns(id,'n')}}),
    h('button',{class:'ab',style:'color:var(--org)',text:'Zordu',onclick:()=>{c();rpAns(id,'z')}})]),
  h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:c}))],'act')}
/* Gelişim: son 4 haftanın kolay/normal/zor dağılımı ve en çok zorlanılan konular */
function rpGrowth(L,valid_){const lg=(S.rpl||[]).filter(e=>e&&e.d&&valid_(e.id));
  L.append(h('div',{class:'gl',text:'Tekrar gelişimin'}));
  if(!lg.length){L.append(h('div',{class:'grp'},h('div',{class:'empty',text:'Tekrar yaptıkça burada hangi konuların kolaylaştığını, hangilerinde zorlandığını göreceksin.'})));return}
  const wk=[];for(let i=3;i>=0;i--){const to=addD(today(),-7*i),fr=addD(to,-6);const e=lg.filter(x=>x.d>=fr&&x.d<=to);wk.push({lab:i?i+' hafta önce':'Bu hafta',k:e.filter(x=>x.g==='k').length,n:e.filter(x=>x.g==='n').length,z:e.filter(x=>x.g==='z').length})}
  const tot=w=>w.k+w.n+w.z,max=Math.max(1,...wk.map(tot)),rate=w=>tot(w)?Math.round(w.k/tot(w)*100):null;
  const cur=wk[3],prv=wk[2],rc=rate(cur),rp=rate(prv);
  const head=rc===null?'Bu hafta henüz tekrar yapmadın':'Bu hafta tekrarlarının %'+rc+"'i kolay geçti"+(rp!==null?(rc>rp?' · geçen haftaya göre +'+(rc-rp)+' puan':rc<rp?' · geçen haftaya göre −'+(rp-rc)+' puan':' · geçen haftayla aynı'):'');
  const bars=h('div',{style:'display:flex;gap:10px;align-items:flex-end;height:110px;padding:14px 16px 4px'},wk.map(w=>{const t=tot(w),hh=Math.round(t/max*86);
    return h('div',{style:'flex:1;display:flex;flex-direction:column;align-items:center;gap:6px;min-width:0'},[
      h('div',{title:w.k+' kolay · '+w.n+' normal · '+w.z+' zor',style:'width:100%;max-width:46px;height:'+Math.max(t?6:2,hh)+'px;border-radius:10px;overflow:hidden;display:flex;flex-direction:column-reverse;background:var(--sep)'},t?[
        h('i',{style:'display:block;height:'+(w.z/t*100)+'%;background:#f59e0b'}),h('i',{style:'display:block;height:'+(w.n/t*100)+'%;background:#a78bfa'}),h('i',{style:'display:block;height:'+(w.k/t*100)+'%;background:#34d399'})]:[]),
      h('small',{class:'mut',style:'font-size:11px;white-space:nowrap',text:w.lab})])}));
  const key=h('div',{class:'mut',style:'display:flex;gap:14px;justify-content:center;font-size:12px;padding:4px 16px 12px'},[['#34d399','Kolay'],['#a78bfa','Normal'],['#f59e0b','Zor']].map(([c,t])=>h('span',{},[h('i',{style:'display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px;background:'+c}),t])));
  L.append(h('div',{class:'grp'},[h('div',{class:'row',style:'font-weight:600'},h('span',{class:'n',text:head})),bars,key]));
  /* en çok zorlanılanlar (eski "unuttum" kayıtları da sayılır) */
  const zc={};lg.forEach(e=>{if(e.g==='z')zc[e.id]=(zc[e.id]||0)+1});Object.entries(S.fg||{}).forEach(([id,n])=>{if(n>0&&valid_(id))zc[id]=(zc[id]||0)+n});
  const last={};lg.forEach(e=>{last[e.id]=e.g});
  const top=Object.entries(zc).sort((a,b)=>b[1]-a[1]).slice(0,5);
  if(top.length){L.append(h('div',{class:'gl',text:'En çok zorlandıkların'}));L.append(h('div',{class:'grp'},top.map(([id,n])=>h('button',{class:'row',onclick:()=>{const p=id.split('.');cur=p[0];S.last={sid:p[0],tid:id};go('konu');setTimeout(()=>{const e=document.getElementById('t-'+id);e&&e.scrollIntoView({block:'center',behavior:'smooth'})},450)}},[h('span',{class:'dot',style:'background:'+col(id.split('.')[0])}),h('span',{class:'n'},[tname(id),h('small',{text:sname(id)+' · '+n+' kez zorlandın'+(last[id]?' · son tekrar: '+RPG[last[id]].toLocaleLowerCase('tr'):'')})]),ico('chev','ch')]))))}}
function pgTekrar(){
  const L=$('#rplist'), day=today(), oldTab=L.dataset.tab||'due';
  L.replaceChildren();
  const box=(cls,...kids)=>h('div',{class:'rt-'+cls},kids);
  const btn=(cls,label,fn)=>h('button',{type:'button',class:'rt-'+cls,onclick:fn},label);
  const cb=h('input',{type:'checkbox','aria-label':'Tekrar hatırlatıcıları'});
  cb.checked=!S.rpOff;
  cb.onchange=()=>{S.rpOff=!cb.checked;save();render();toast(cb.checked?'Tekrar açıldı':'Hatırlatıcılar kapatıldı')};
  const toggle=h('label',{class:'rt-switch'},['Hatırlatıcılar',h('span',{class:'sw'},[cb,h('i')])]);
  L.append(box('top',h('h1',{class:'lt',text:'Tekrar'}),toggle));
  if(S.rpOff){L.append(box('empty','Hatırlatıcılar kapalı. Konular takvime eklenmeye devam eder. Listeni görmek için hatırlatıcıları aç.'));return}
  const valid=id=>typeof id==='string'&&!!sname(id)&&!!tname(id);
  const due=dueList().filter(valid);
  const up=Object.keys(S.rp).filter(id=>valid(id)&&S.st[id]==2&&S.rp[id].d>day).sort((a,b)=>S.rp[a].d.localeCompare(S.rp[b].d));
  const log=(S.rpl||[]).filter(e=>e&&valid(e.id)), last=new Map(log.map(e=>[e.id,e.g]));
  const done=log.filter(e=>e.d===day).length,total=due.length+done;
  const date=new Date(day+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',weekday:'long'});
  const dial=box('dial',box('inside',h('strong',{text:done+' / '+total}),h('small',{text:'tamamlandı'})));
  dial.style.setProperty('--angle',(total?360*done/total:0)+'deg');
  const hero=box('hero',box('intro',box('date',date),h('h2',{text:due.length?due.length+' konu seni bekliyor':done?'Bugünkü tekrarlar tamam':'Bugün tekrar yok'}),
    box('hint',due.length?'Önce notlarına bakmadan hatırla. Sonra kendini değerlendir.':up.length?'Sıradaki tekrar · '+dlabel(S.rp[up[0]].d):'Bitirdiğin konular otomatik olarak takvimine eklenir.')),dial);
  function recall(id){
    openSheet(close=>[boxForRecall(close),h('div',{class:'ag'},btnCancel(close))],'act');
    function boxForRecall(close){
      return h('div',{class:'ag'},[h('div',{class:'at',text:sname(id)+' · '+(S.rp[id].n+1)+'. tekrar'}),
        h('div',{class:'rt-question'},[h('strong',{text:tname(id)}),h('p',{text:'Bu konuyu bir arkadaşına nasıl anlatırdın? Üç önemli noktayı hatırla ve bir örnek ver.'})]),
        h('button',{class:'ab b',text:'Kendimi değerlendir',onclick:()=>{close();if(S.rp[id]&&S.rp[id].d<=today())rpAsk(id)}})])
    }
    function btnCancel(close){return h('button',{class:'ab',text:'Listeye dön',onclick:close})}
  }
  if(due.length)hero.firstChild.append(btn('primary','Tekrara başla  →',()=>recall(due.find(id=>L.dataset.tab!=='up'&&sname(id)===L.dataset.subject)||due[0])));
  L.append(hero);
  const panel=box('panel'),nav=box('nav'),body=box('body');
  L.append(panel);panel.append(nav,body);
  const tabs=[['due','Bugün',due],['up','Yaklaşan',up],['stats','Gelişim']];
  for(const [key,name,ids] of tabs){
    const b=btn('tab',ids?[name,h('span',{text:String(ids.length)})]:name,()=>{
      L.dataset.tab=key;delete L.dataset.subject;draw()
    });b.dataset.key=key;nav.append(b)
  }
  function draw(){
    const key=L.dataset.tab||oldTab;
    for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.key===key));
    body.replaceChildren();
    if(key==='stats'){
      if(log.length)rpGrowth(body,valid);
      else body.append(box('empty','İlk tekrarından sonra burada son dört haftanın sonuçlarını görebilirsin.'));
      return
    }
    const now=key==='due',ids=now?due:up,subjects=[...new Set(ids.map(sname))];
    if(!ids.length){body.append(box('empty',now?'Bekleyen konun yok.':'Henüz planlanmış tekrar yok. Ders Defteri’nde bitirdiğin konular burada görünür.'));return}
    const filter=subjects.includes(L.dataset.subject)?L.dataset.subject:'';
    const visible=ids.filter(id=>!filter||sname(id)===filter);
    const tools=box('tools');
    if(subjects.length>1){
      const select=h('select',{'aria-label':'Derse göre filtrele'},['',...subjects].map(v=>h('option',{value:v,text:v||'Tüm dersler'})));
      select.value=filter;select.onchange=()=>{L.dataset.subject=select.value;draw();body.querySelector('select')?.focus()};tools.append(select)
    }else tools.append(h('b',{text:subjects[0]}));
    if(now&&visible.length>1)tools.append(btn('batch','Tümünü tamamla',()=>ask(visible.length+' konuyu “Normaldi” olarak kaydedip sonraki aralığa geçirelim mi?','Tamamla',()=>{
      visible.forEach(id=>{const r=S.rp[id];if(!r||r.d>today()||S.st[id]!=2)return;
        S.rpc=(S.rpc||0)+1;rpLog(id,'n',r.n);if(++r.n>=INT.length)delete S.rp[id];else r.d=addD(today(),INT[r.n])});
      save();render();toast('Tekrarlar kaydedildi')
    })));
    body.append(tools);
    let prev='';
    for(const id of visible){
      const r=S.rp[id],color=col(id.split('.')[0]);
      if(!now&&prev!==r.d){prev=r.d;body.append(box('when',dlabel(r.d)))}
      const info=box('info',box('meta',h('span',{text:sname(id)}),' · '+(r.n+1)+'. tekrar',...(now&&r.d<day?[h('em',{text:'Gecikti'})]:[])),
        h('strong',{text:tname(id)}));
      const steps=box('steps',...INT.map((d,i)=>h('i',{class:i<=r.n?'lit':'',title:(i+1)+'. tekrar'})));
      if(last.get(id))steps.append(h('small',{text:'Son değerlendirme · '+RPG[last.get(id)]}));
      info.append(steps);
      const row=box('item',info);
      row.style.setProperty('--subject',color);
      if(now){const action=btn('action','Tekrar ettim',()=>rpAsk(id));action.setAttribute('aria-label',tname(id)+' · Tekrar ettim');
        const start=btn('topic',tname(id),()=>recall(id));start.title='Hatırlama alıştırmasını aç';info.children[1].replaceWith(start);row.append(action)}
      body.append(row)
    }
  }
  draw();
  const help=h('details',{class:'rt-help'},[h('summary',{text:'Tekrar takvimi nasıl çalışır?'}),'Temel aralıklar 1, 3, 7, 14 ve 30 gündür. “Zordu” seçersen aynı aşamayı daha erken tekrarlarsın. “Kolaydı” seçersen sonraki aralık uzar.']);
  L.append(help)
}
function mkPlan(){
  /* akıllı plan: her ders için puan = kalan konu oranı + son çalışmadan beri geçen gün + son 14 günde düşük doğruluk.
     Görev sayısı günlük hedefe göre (2-5), süreler puana orantılı; konu olarak önce yarım kalan, sonra sıradaki konu. */
  const cand=visible().filter(s=>s.t.length&&pct(s)<100);if(!cand.length)return toast('Planlanacak ders yok');
  const last={};(S.log||[]).forEach(e=>{if(e.s&&(!last[e.s]||e.d>last[e.s]))last[e.s]=e.d});
  const from=addD(today(),-13),acc={};(S.qs||[]).forEach(e=>{if(e.d<from||!e.s)return;const a=acc[e.s]=acc[e.s]||{c:0,n:0};a.c+=e.c;a.n+=e.c+e.w+e.b});
  const ago=d=>d?Math.round((new Date(today()+'T12:00')-new Date(d+'T12:00'))/864e5):30;
  const sc=cand.map(s=>{const a=acc[s.id],ac=a&&a.n>=10?a.c/a.n:null;return{s,v:(100-pct(s))/100*3+Math.min(ago(last[s.id]),14)/14*2+(ac!=null&&ac<.65?1.5:0)+Math.random()*.3}}).sort((a,b)=>b.v-a.v);
  const tot=Math.round((S.dg||4)*60),n=Math.max(2,Math.min(5,Math.round(tot/70))),pick=sc.slice(0,n),sw=pick.reduce((a,x)=>a+x.v,0);
  S.plan={d:today(),it:pick.map((x,i)=>{const s=x.s,ks=s.t.map((_,k)=>k);const ti=ks.find(k=>(S.st[s.id+'.'+k]||0)==1)??ks.find(k=>(S.st[s.id+'.'+k]||0)!=2);
    return{i:'p'+i+Date.now().toString(36),s:s.id,m:Math.max(20,Math.round(tot*x.v/sw/5)*5),t:s.t[ti]||'',x:0}})};
  save();render();toast('Plan hazır: '+pick.length+' görev · '+fmtT(S.plan.it.reduce((a,x)=>a+x.m,0)))}
function carry(){S.pillOff=!!S.airLive;capFlightTimer();const p=S.plan;if(!p||p.d>=today())return;const un=p.it.filter(x=>!x.x).map(x=>({...x,c:1}));S.plan=un.length?{d:today(),it:un}:null;save()}
function pgPlan(){hnCard();const A=$('#planc');A.replaceChildren();const it=S.plan?S.plan.it:[];
  if(!it.length)A.append(h('div',{class:'card mut',text:'Günlük hedef süreni, ilerlemesi en düşük derslere dağıtıp bugün için konu hedefleri çıkarır. İstediğin zaman oluşturabilir ya da silebilirsin. Bitmeyen görevler ertesi güne taşınır.'}));
  else{const dn=it.filter(x=>x.x).length;A.append(h('div',{class:'card'},[h('div',{class:'ey',text:'Bugün'}),h('div',{class:'big',text:dn+'/'+it.length+' görev'}),h('div',{class:'bar'},h('i',{style:'width:'+dn/it.length*100+'%'})),h('div',{class:'mut sm',style:'margin-top:8px',text:'Toplam '+fmtT(it.reduce((a,x)=>a+x.m,0))})]));
    const g=h('div',{class:'grp mt'});it.forEach(x=>{const sb=SUBJ.find(s=>s.id===x.s);g.append(h('div',{class:'row'+(x.x?' d':'')},[h('button',{class:'st s'+(x.x?2:0),text:x.x?'✓':'',onclick:()=>{x.x=x.x?0:1;save();render()}}),h('span',{class:'n'},[(sb?sb.n:'')+' · '+fmtT(x.m),h('small',{text:(x.t?'Konu: '+x.t:'Genel çalışma')+(x.c?' · dünden taşındı':'')})]),h('button',{class:'tb',style:'padding:0;color:var(--red);font-size:15px',text:'Sil',onclick:()=>{S.plan.it=S.plan.it.filter(y=>y!==x);if(!S.plan.it.length)S.plan=null;save();render()}})]))});A.append(g)}
  A.append(h('button',{class:'btn mt',text:'Görev Ekle',onclick:openTask}),h('button',{class:'btn mt',style:'background:var(--fill);color:var(--blue)',text:it.length?'Otomatik Yeniden Oluştur':'Otomatik Plan Oluştur',onclick:it.length?()=>ask('Mevcut plan silinip yeniden oluşturulsun mu?','Yeniden Oluştur',mkPlan):mkPlan}));
  if(it.length)A.append(h('button',{class:'btn mt',style:'background:var(--fill);color:var(--red)',text:'Planı Sil',onclick:()=>{S.plan=null;save();render()}}))}
const denTypes=()=>S.exam==='kpss'?['KPSS']:(S.parts||[]).includes('ydt')?['YDT','TYT','AYT']:['TYT','AYT'];
function pgAn(onEntry=e=>openDen(e.tp,e)){const A=$('#anl');A.replaceChildren();
  const days=[...Array(7)].map((_,i)=>S.days[addD(today(),-i)]||0),gm=(S.dg||4)*60,avg=days.reduce((a,m)=>a+Math.min(1,m/gm),0)/7,sd=days.filter(m=>m>0).length,sc=Math.round(100*(.6*avg+.4*sd/7));
  const ring=h('div',{class:'ring'},h('span',{text:String(sc)}));requestAnimationFrame(()=>requestAnimationFrame(()=>ring.style.setProperty('--p',sc)));
  A.append(h('div',{class:'card',style:'display:flex;gap:18px;align-items:center'},[ring,h('div',{},[h('div',{class:'ey',text:'Haftalık başarı puanı'}),h('div',{class:'mut sm',style:'margin-top:4px',text:'Son 7 günde hedefi tutturma (%60) ve çalışılan gün (%40). '+sd+'/7 gün çalıştın.'})])]));
  const ds=[...S.den].sort((a,b)=>a.d.localeCompare(b.d)||a.t-b.t);
  /* net grafiği sınav türüne göre ayrı (TYT ile AYT netleri aynı çizgide karışmasın) + hedef net ve gidişat */
  const tps=[...new Set(ds.map(e=>e.tp||'Deneme'))];
  if(!tps.includes(S.anTp))S.anTp=ds.length?(ds[ds.length-1].tp||'Deneme'):null;
  const ngl=h('div',{class:'gl'},[h('span',{text:'Net değişimi'})]);A.append(ngl);
  if(tps.length>1){const seg=tps.length>3||tps.some(t=>t.length>6)?denPicker(tps,S.anTp,t=>{S.anTp=t;pgAn()}):h('div',{class:'an-tp'},tps.map(t=>h('button',{type:'button',class:t===S.anTp?'on':'',text:t,onclick:()=>{S.anTp=t;pgAn()}})));A.append(seg)}
  const c=h('div',{class:'card'}),tp=S.anTp,last=ds.filter(e=>(e.tp||'Deneme')===tp).slice(-12),tg=(S.ht||{})[tp];
  if(tp)ngl.append(h('button',{type:'button',class:'tb',style:'font-size:14px',text:tg?'Hedef: '+fn(tg):'Hedef net koy',onclick:()=>setTarget(tp)}));
  if(last.length<2)c.append(h('div',{class:'mut',text:last.length?'Grafik için bu türde en az 2 deneme gerekli.':'Henüz deneme yok. Sağ üstten “Deneme Ekle” ile doğru/yanlışlarını gir.'}));
  else{const v=last.map(nets),lo=Math.min(...v,tg||Infinity),hi=Math.max(...v,tg||-Infinity),R=Math.max(1,hi-lo),Y=x=>100-(x-lo)/R*80,pts=v.map((x,i)=>[10+i*(280/(v.length-1)),Y(x)]),df=v[v.length-1]-v[v.length-2];
    const tl=tg?'<line x1="6" x2="294" y1="'+Y(tg)+'" y2="'+Y(tg)+'" stroke="var(--grn)" stroke-width="1.5" stroke-dasharray="5 5"/><text x="294" y="'+(Y(tg)-5)+'" text-anchor="end" font-size="10" fill="var(--grn)">hedef '+fn(tg)+'</text>':'';
    c.innerHTML='<svg viewBox="0 0 300 110" style="height:120px">'+tl+'<polyline fill="none" stroke="var(--blue)" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="stroke-dasharray:1;stroke-dashoffset:1;animation:dr 1.2s var(--sp) forwards" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+pts.map(p=>'<circle cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" fill="var(--blue)"/>').join('')+'</svg>';
    const a3=v.slice(-3).reduce((a,b)=>a+b,0)/Math.min(3,v.length);
    /* gidişat: son (en çok 6) denemenin doğrusal eğimi */
    const w=v.slice(-6),n=w.length,mx=(n-1)/2,my=w.reduce((a,b)=>a+b,0)/n;let num=0,den=0;w.forEach((y,i)=>{num+=(i-mx)*(y-my);den+=(i-mx)**2});const sl=den?num/den:0;
    let gid='';
    if(tg){const gap=tg-v[v.length-1];
      if(gap<=0)gid='Hedefine ulaştın! Yeni bir hedef koymayı düşünebilirsin.';
      else if(sl>0.15){const k=Math.ceil(gap/sl);gid='Bu gidişle hedefe yaklaşık '+k+' deneme sonra ulaşırsın (deneme başına ortalama +'+fn(Math.round(sl*10)/10)+' net).'}
      else gid='Hedefe '+fn(Math.round(gap*100)/100)+' net var. Son denemelerde belirgin bir artış yok; zayıf derslerine odaklan.'}
    else if(n>=3)gid=sl>0.15?'Son denemelerde deneme başına ortalama +'+fn(Math.round(sl*10)/10)+' net artış var':sl<-0.15?'Son denemelerde düşüş var; tekrar ve zayıf derslerine ağırlık ver.':'Netlerin son denemelerde yatay seyrediyor.';
    c.append(h('div',{class:'mut sm',text:'Son deneme '+fn(v[v.length-1])+' net ('+(df>=0?'+':'')+fn(df)+' önceki denemeye göre) · son 3 ortalama '+fn(Math.round(a3*100)/100)}));
    if(gid)c.append(h('div',{class:'sm',style:'margin-top:6px;font-weight:600',text:gid}))}
  A.append(c);
  const ag={};S.den.filter(e=>(e.tp||'Deneme')===S.anTp).forEach(e=>Object.entries(e.r).forEach(([s,x])=>{const a=ag[s]=ag[s]||{d:0,y:0};a.d+=x.d;a.y+=x.y}));
  const ks=Object.keys(ag),nmS=denSubjectName;
  const lst=(t,arr,f)=>{A.append(h('div',{class:'gl',text:t}));const g=h('div',{class:'grp'});if(!arr.length)g.append(h('div',{class:'empty',text:'Veri yok'}));arr.forEach(r=>g.append(f(r)));A.append(g)};
  const mxy=Math.max(1,...ks.map(s=>ag[s].y)),rt=s=>ag[s].d/Math.max(1,ag[s].d+ag[s].y);
  lst('En çok yanlış yapılan dersler',[...ks].filter(s=>ag[s].y>0).sort((a,b)=>ag[b].y-ag[a].y).slice(0,5),s=>h('div',{class:'row'},[h('span',{class:'n'},[nmS(s),h('div',{class:'bar',style:'margin-top:6px'},h('i',{style:'width:'+ag[s].y/mxy*100+'%;background:var(--red)'}))]),h('span',{class:'val',text:ag[s].y+' yanlış'})]));
  const srt=[...ks].sort((a,b)=>rt(b)-rt(a)),row2=(s,col)=>h('div',{class:'row'},[h('span',{class:'n',text:nmS(s)}),h('span',{class:'val',style:'color:'+col,text:'%'+Math.round(rt(s)*100)+' doğruluk'})]);
  lst('Güçlü dersler',srt.slice(0,3),s=>row2(s,'var(--grn)'));lst('Zayıf dersler',srt.slice(Math.max(3,srt.length-3)).reverse(),s=>row2(s,'var(--red)'));
  const zz={};Object.entries(S.fg||{}).forEach(([id,n])=>{if(n>0)zz[id]=(zz[id]||0)+n});(S.rpl||[]).forEach(e=>{if(e&&e.g==='z')zz[e.id]=(zz[e.id]||0)+1});
  lst('Zayıf konular (tekrarda en çok zorlandıkların)',Object.keys(zz).filter(id=>SUBJ.some(x=>x.id===id.split('.')[0])).sort((a,b)=>zz[b]-zz[a]).slice(0,5),id=>h('div',{class:'row'},[h('span',{class:'n'},[tname(id),h('small',{text:sname(id)})]),h('span',{class:'val',text:zz[id]+'× zorlandın'})]));
  lst('Denemeler',[...ds].reverse().slice(0,8),e=>h('button',{class:'row',onclick:()=>onEntry(e)},[h('span',{class:'n'},[e.ad,h('small',{text:dlabel(e.d)})]),h('span',{class:'val',text:fn(nets(e))+' net'})]))}

/* Hedef ve Plan: hedef net kartı. Hedef S.ht[tür] (Deneme Analizi'ndeki hedefle aynı), kalan net son denemeye göre */
let HN_TP=null;
function hnCard(){let box=$('#hnet');if(!box){const g=$('#dgv')&&$('#dgv').closest('.grp');if(!g)return;box=h('section',{id:'hnet',class:'hn'});g.after(box)}
  const ds=[...(S.den||[])].sort((a,b)=>a.d.localeCompare(b.d)||a.t-b.t),tps=[...new Set([...denTypes(),...Object.keys(S.ht||{}),...ds.map(e=>e.tp||'Deneme')])];
  if(!tps.includes(HN_TP))HN_TP=tps.find(t=>(S.ht||{})[t])||(ds.length?(ds[ds.length-1].tp||'Deneme'):tps[0]);
  const tp=HN_TP,tg=(S.ht||{})[tp],v=ds.filter(e=>(e.tp||'Deneme')===tp).map(nets),r2=x=>Math.round(x*100)/100;
  const ico=h('i',{class:'hn-ic'});ico.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/></svg>';
  const head=h('div',{class:'hn-h'},[ico,h('b',{text:'Hedef net'}),...(tg?[h('button',{type:'button',class:'hn-ed',text:'Düzenle',onclick:()=>setTarget(tp)})]:[])]);
  const seg=tps.length>3||tps.some(t=>t.length>6)?denPicker(tps,tp,t=>{HN_TP=t;hnCard()}):tps.length>1?h('div',{class:'hn-seg',role:'tablist'},tps.map(t=>h('button',{type:'button',role:'tab','aria-selected':String(t===tp),class:t===tp?'on':'',text:t,onclick:()=>{if(HN_TP===t)return;HN_TP=t;hnCard()}}))):null;
  let main;
  if(!tg)main=h('div',{class:'hn-empty'},[h('p',{text:tp+' için ulaşmak istediğin neti koy; her denemeden sonra kaç net kaldığını burada görürsün.'}),h('button',{type:'button',class:'btn hn-cta',text:'Hedef net koy',onclick:()=>setTarget(tp)})]);
  else if(!v.length)main=h('div',{class:'hn-empty'},[h('div',{class:'hn-big'},[h('b',{text:fn(tg)}),h('span',{text:'net hedefin'})]),h('p',{text:'İlk '+tp+' denemeni ekleyince hedefe kaç net kaldığını gösteririz.'}),h('button',{type:'button',class:'btn hn-cta',text:'Deneme ekle',onclick:()=>openDen(tp)})]);
  else{const last=v[v.length-1],gap=r2(tg-last),pc=Math.max(0,Math.min(100,last/tg*100)),ok=gap<=0,df=v.length>1?r2(last-v[v.length-2]):null;
    const w=v.slice(-6),n=w.length,mx=(n-1)/2,my=w.reduce((a,b)=>a+b,0)/n;let num=0,den=0;w.forEach((y,i)=>{num+=(i-mx)*(y-my);den+=(i-mx)**2});const sl=den?num/den:0;
    const note=ok?'Hedefine ulaştın. Çıtayı biraz yükseltmeye ne dersin?':n>=3&&sl>0.15?'Bu gidişle yaklaşık '+Math.ceil(gap/sl)+' deneme sonra hedeftesin.':df!=null?(df>=0?'Son denemede +'+fn(df)+' net arttın.':'Son denemede '+fn(-df)+' net düştün; zayıf derslerine odaklan.'):'Her yeni denemeyle kalan net güncellenir.';
    const bar=h('div',{class:'hn-bar'},[h('i',{class:'hn-fill'}),h('em',{class:'hn-flag'})]);
    requestAnimationFrame(()=>requestAnimationFrame(()=>bar.style.setProperty('--p',pc+'%')));
    main=h('div',{class:'hn-main'+(ok?' ok':'')},[
      h('div',{class:'hn-big'},[h('b',{text:ok?'+'+fn(-gap):fn(gap)}),h('span',{text:ok?'net hedefin üstündesin':'net kaldı'})]),
      bar,
      h('div',{class:'hn-ax'},[h('span',{},['Son deneme ',h('b',{text:fn(r2(last))})]),h('span',{},['Hedef ',h('b',{text:fn(tg)})])]),
      h('p',{class:'hn-note',text:note})])}
  const hint=h('a',{class:'hn-hint',href:'#analiz'},['Deneme eklemek için ',h('b',{text:'Gelişim'}),' sayfasına uğra.']);
  box.replaceChildren(head,...(seg?[seg]:[]),main,hint)}
/* Deneme türü için hedef net (S.ht = {TYT: 90, ...}) */
function setTarget(tp){openSheet(close=>{const inp=h('input',{type:'number',inputmode:'decimal',min:0,max:200,step:'0.25',class:'nm',style:'width:110px;text-align:right',value:(S.ht||{})[tp]||''});
  const ok=()=>{const v=parseFloat(String(inp.value).replace(',','.'));S.ht=S.ht||{};if(!inp.value){delete S.ht[tp]}else{if(!(v>0&&v<=200))return toast('0 ile 200 arasında bir net gir');S.ht[tp]=Math.round(v*100)/100}close();save();render();toast(S.ht[tp]?tp+' hedefin '+fn(S.ht[tp])+' net':'Hedef kaldırıldı')};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')ok()});setTimeout(()=>inp.focus(),300);
  return [h('div',{class:'sh'},[h('button',{class:'tb',text:'İptal',onclick:close}),h('b',{text:tp+' hedef neti'}),h('button',{class:'tb b',text:'Kaydet',onclick:ok})]),
    h('div',{class:'grp'},h('label',{class:'row fr'},[h('span',{text:'Hedef net'}),inp])),
    h('div',{class:'mut sm',style:'padding:8px 6px',text:'Grafikte yeşil kesikli çizgi olarak görünür; son denemelerine göre hedefe ne zaman ulaşacağını tahmin ederiz. Boş bırakıp kaydedersen hedef kalkar.'})]})}
const KI=['📝','📄','🧮'];
let NTQ='',NTF='';
function pgNot(){const L=$('#ntlist');L.replaceChildren();if(!S.nt.length){L.append(h('div',{class:'grp'},h('div',{class:'empty',text:'Henüz not yok. Sağ üstten “Not Ekle”ye dokun. Not, özet ya da formül kartı ekleyebilirsin.'})));return}
  /* renkli not kartları: üstte arama ve ders süzgeci, iki sütunlu akış */
  const PAL=['#8b5cf6','#f59e0b','#14b8a6','#ec4899','#3b82f6','#f97316','#22c55e','#e879f9','#06b6d4','#ef4444'];
  const subs=[...new Set(S.nt.map(n=>n.s||''))],colOf=s=>{const k=SUBJ.findIndex(x=>x.id===s);return PAL[(k<0?subs.indexOf(s):k)%PAL.length]},nmOf=s=>(SUBJ.find(x=>x.id===s)||{n:'Genel'}).n;
  if(NTF&&!subs.includes(NTF))NTF='';
  const q=h('input',{type:'search',class:'fin nt2-q',placeholder:'Notlarda ara',value:NTQ,'aria-label':'Notlarda ara'});
  q.oninput=()=>{NTQ=q.value;paintN()};
  const pills=h('div',{class:'nt2-f'},[['','Tümü'],...subs.map(s=>[s,nmOf(s)])].map(([s,t])=>h('button',{type:'button',class:NTF===s?'on':'',text:t,onclick:()=>{NTF=s;pgNot()}})));
  const grid=h('div',{class:'nt2-grid'});
  const KN=['Not','Özet','Formül'];
  function paintN(){const qq=NTQ.trim().toLocaleLowerCase('tr');
    const l=S.nt.filter(n=>(!NTF||(n.s||'')===NTF)&&(!qq||((n.ti||'')+' '+n.b).toLocaleLowerCase('tr').includes(qq))).sort((a,b)=>(b.pin?1:0)-(a.pin?1:0)||b.t-a.t);
    grid.replaceChildren(...(l.length?l.map(n=>h('button',{type:'button',class:'nt2',style:'--c:'+colOf(n.s||''),onclick:()=>openNote(n)},[h('b',{text:n.ti||'Başlıksız'}),h('p',{text:n.b.slice(0,180)}),h('span',{class:'nt2-tags'},[h('em',{text:nmOf(n.s)}),h('i',{text:KN[n.k]||'Not'})])])):[h('div',{class:'empty',text:'Eşleşen not yok.'})]))}
  paintN();
  L.append(h('div',{class:'nt2-top'},[q]),pills,grid);if(document.activeElement===document.body&&NTQ){q.focus()}}
function openNote(n){openSheet(close=>{
  const ds=h('select',{},[...mine().map(s=>h('option',{value:s.id,text:s.n})),h('option',{value:'',text:'Genel'})]),kd=h('select',{},['Not','Özet','Formül kartı'].map((t,i)=>h('option',{value:i,text:t}))),tp=h('select'),ti=h('input',{type:'text',placeholder:'Başlık',class:'ti'}),tx=h('textarea',{placeholder:'Yazmaya başla…',class:'ta'});
  const fillT=()=>{const sb=SUBJ.find(x=>x.id===ds.value);tp.replaceChildren(h('option',{value:'',text:'Genel'}),...(sb?sb.t.map((t,i)=>h('option',{value:sb.id+'.'+i,text:t})):[]))};
  ds.value=n?n.s:(cur||'');fillT();if(n){kd.value=n.k;tp.value=n.tp||'';ti.value=n.ti;tx.value=n.b}ds.onchange=fillT;
  const ok=()=>{const b=tx.value.trim(),t=ti.value.trim();if(!b&&!t)return toast('Boş not kaydedilmez');const o={s:ds.value,tp:tp.value,k:+kd.value,ti:t.slice(0,80),b:b.slice(0,4000),t:Date.now()};if(n)Object.assign(n,o);else S.nt.push({i:'n'+Date.now().toString(36),...o});save();close();setTimeout(render,250)};
  return [shd(close,n?'Notu Düzenle':'Yeni Not',ok),h('div',{class:'grp'},[h('label',{class:'row fr'},[h('span',{text:'Ders'}),ds]),h('label',{class:'row fr'},[h('span',{text:'Konu'}),tp]),h('label',{class:'row fr'},[h('span',{text:'Tür'}),kd])]),h('div',{class:'grp mt'},[ti,tx]),...(n?[h('button',{class:'ab red',style:'background:var(--card2);border-radius:12px;margin-top:10px',text:'Notu Sil',onclick:()=>{close();setTimeout(()=>{S.nt=S.nt.filter(x=>x!==n);save();render()},300)}})]:[])]})}
function subTxt(id){const a=S.sb[id]||[];return a.length?' · '+a.filter(x=>x.d).length+'/'+a.length+' alt başlık':''}
function subsEl(id){const a=S.sb[id]||(S.sb[id]=[]),w=h('div',{class:'subs'});
  a.forEach((x,i)=>w.append(h('div',{class:'row'},[h('button',{class:'st s'+(x.d?2:0),style:'width:22px;height:22px;font-size:13px',text:x.d?'✓':'',onclick:()=>{x.d=x.d?0:1;save();render()}}),h('span',{class:'n',text:x.n,style:x.d?'color:var(--mut)':''}),h('button',{class:'tb',style:'padding:0;color:var(--red);font-size:15px',text:'Sil',onclick:()=>{a.splice(i,1);save();render()}})])));
  w.append(h('button',{class:'row',onclick:()=>addSub(id)},h('span',{class:'tb',style:'padding:0',text:'＋ Alt başlık ekle'})));return w}
function addSub(id){openSheet(close=>{const t=h('input',{type:'text',placeholder:'Alt başlık adı',class:'ti',style:'border:0'});const ok=()=>{const v=t.value.trim();if(!v)return;S.sb[id].push({n:v.slice(0,60),d:0});save();close();setTimeout(render,250)};t.onkeydown=e=>{if(e.key==='Enter')ok()};setTimeout(()=>t.focus(),550);return [shd(close,'Alt Başlık',ok,'Ekle'),h('div',{class:'grp'},t)]})}
function openTask(){openSheet(close=>{
  const ds=h('select',{},visible().map(s=>h('option',{value:s.id,text:s.g+' · '+s.n}))),tp=h('select'),H=h('input',{type:'number',inputmode:'numeric',min:0,max:24,value:1,class:'nm'}),M=h('input',{type:'number',inputmode:'numeric',min:0,max:59,value:0,class:'nm'});
  const fillT=()=>{const sb=SUBJ.find(x=>x.id===ds.value);tp.replaceChildren(h('option',{value:'',text:'Genel çalışma'}),...(sb?sb.t.map((t,i)=>h('option',{value:i,text:t})):[]))};
  if(cur&&visible().some(s=>s.id===cur))ds.value=cur;fillT();ds.onchange=fillT;
  const ok=()=>{const m=(+H.value||0)*60+(+M.value||0),sb=SUBJ.find(x=>x.id===ds.value);if(!sb)return toast('Ders seç');if(m<1)return toast('Bir süre gir');if(m>1440)return toast('En fazla 24 saat');if(!S.plan)S.plan={d:today(),it:[]};S.plan.it.push({i:'p'+Date.now().toString(36),s:sb.id,m,t:tp.value===''?'':sb.t[+tp.value],x:0});save();close();setTimeout(render,250)};
  return [shd(close,'Görev Ekle',ok,'Ekle'),h('div',{class:'grp'},[h('label',{class:'row fr'},[h('span',{text:'Ders'}),ds]),h('label',{class:'row fr'},[h('span',{text:'Konu'}),tp]),h('div',{class:'row fr'},[h('span',{text:'Süre'}),h('span',{class:'dur'},[H,'sa',M,'dk'])])]),h('div',{class:'mut sm',style:'padding:10px 4px',text:'İstediğin kadar görev ekleyebilirsin.'})]})}
$('#chips').addEventListener('wheel',e=>{if(Math.abs(e.deltaY)>Math.abs(e.deltaX)){e.currentTarget.scrollLeft+=e.deltaY;e.preventDefault()}},{passive:false});
const pill=$('#pill');let pshow=false,drag=null;
function place(an){const sa=$('#sa').getBoundingClientRect().top,w=pill.offsetWidth,hh=pill.offsetHeight,P=(S&&S.pill)||{x:'r',y:'t'},x=P.x==='l'?(S&&S.dv==='p'&&innerWidth>=700?116:12):innerWidth-w-12,y=P.y==='t'?sa+10:innerHeight-hh-96;pill.style.transition=an===false?'none':'';pill.style.transform='translate('+x+'px,'+y+'px)'}
function pillUpd(){const pg=location.hash.slice(1)||'home',on=!!(S&&S.run&&!S.pillOff&&pg!=='calisma'&&(window.KIS||pg!=='home'));   /* telefonda ana ekranın üstündeki düğmede akar */
  if(S&&S.run){const s=Math.floor(runMs()/1000);$('#pt').textContent=[Math.floor(s/3600),Math.floor(s%3600/60),s%60].map(n=>String(n).padStart(2,'0')).join(':')}
  if(on!==pshow){pshow=on;if(on){place(false);pill.offsetWidth;pill.classList.add('on');if(!RM)pill.animate([{scale:'.5',opacity:0},{scale:'1',opacity:1}],{duration:550,easing:SP})}else pill.classList.remove('on')}}
pill.onpointerdown=e=>{if(e.target.closest('#px'))return;const m=new DOMMatrix(getComputedStyle(pill).transform);drag={sx:e.clientX,sy:e.clientY,x:m.m41,y:m.m42,mv:0};pill.setPointerCapture(e.pointerId);pill.style.transition='none'};
pill.onpointermove=e=>{if(!drag)return;const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.abs(dx)+Math.abs(dy)>6)drag.mv=1;pill.style.transform='translate('+(drag.x+dx)+'px,'+(drag.y+dy)+'px)'};
pill.onpointerup=()=>{if(!drag)return;const d=drag;drag=null;if(!d.mv){place();go('calisma');return}const r=pill.getBoundingClientRect();S.pill={x:r.left+r.width/2<innerWidth/2?'l':'r',y:r.top+r.height/2<innerHeight/2?'t':'b'};save();place()};
$('#px').onclick=()=>{S.pillOff=true;pillUpd();toast(S.pa?'Sayaç duraklatıldı':'Sayaç çalışmaya devam ediyor')};
addEventListener('resize',()=>{if(S&&pshow)place()});addEventListener('hashchange',()=>setTimeout(pillUpd,30));
$('#denadd').onclick=()=>openDen();$('#ntadd').onclick=()=>openNote();
/* gezinme */
const PG=['home','konu','sayac','calisma','hedef','isi','rozet','ayar','analiz','plan','tekrar','notlar','arkadas','sohbet','mesajlar','akis','sp'],DEEP=['arkadas','sohbet','hedef','isi','rozet','analiz','plan','tekrar','notlar','sp'];
/* sayfanın menüdeki yeri; sayfa geçişi menüdeki hareketle aynı yönde */
const NAVO=['home','konu','calisma','akis','mesajlar','profil'],navOf=p=>p==='soru'?'konu':p==='sohbet'?'mesajlar':p==='ayar'?'profil':DEEP.includes(p)?'home':p;
let curP=null,tok=0,routeAnimations=[],leavingPage=null;
function route(first){
  let p=location.hash.slice(1);if(!PG.includes(p))p='home';
  const nb=navOf(p),way=curP?Math.sign(NAVO.indexOf(nb)-NAVO.indexOf(navOf(curP))):0;
  $$('.nav button[data-g]').forEach(b=>{
    const active=b.dataset.g===nb;
    b.classList.toggle('on',active);
    if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
  });
  document.documentElement.classList.toggle('in-chat',p==='sohbet');
  const nw=$('#p-'+p),old=curP&&$('#p-'+curP);
  if(p===curP&&!first){nw.scrollTo({top:0,behavior:RM?'instant':'smooth'});return}
  const book=(curP==='konu'||curP==='soru')&&(p==='konu'||p==='soru');
  if(!book&&window.bookLeave)window.bookLeave();   /* Defter'den çıkılıyor: yarıda kalan Konular⇄Sorular kayması varsa düzelt */
  ++tok;
  // Hızla geri dönüldüğünde geçişi ekranda görünen noktadan tersine çevir.
  const sample=el=>{const {opacity,transform}=getComputedStyle(el);return {opacity,transform}};
  const reverse=leavingPage===nw&&old&&!book&&!RM;
  const outgoing=reverse?sample(old):null,incoming=reverse?sample(nw):null;
  if(leavingPage){leavingPage.inert=false;leavingPage=null}
  routeAnimations.forEach(a=>a.cancel());
  routeAnimations=[];
  $$('.pg').forEach(e=>{e.style.zIndex='';e.style.boxShadow='';e.style.transformOrigin='';if(e!==nw&&e!==old)e.classList.add('hide')});
  const syncPage=()=>nw.querySelectorAll('.seg').forEach(e=>segSet(e,e.dataset.val||''));
  nw.classList.remove('hide');
  // Defter: Konular ⇄ Sorular kayması duo.js'te; sayfalar orada yerine konur, burada yalnızca durum güncellenir.
  if(!first&&book){
    ++tok;window.__duoDir=0;const from=curP;curP=p;
    if(window.bookRoute&&window.bookRoute(from,p))return;
    old.classList.add('hide');nw.scrollTop=0;
    nw.querySelector('.nb')?.classList.remove('sc');
    nw.querySelectorAll('.seg').forEach(e=>segSet(e,e.dataset.val||''));
    return
  }
  const pair=PGRP.find(g=>g.includes(curP)&&g.includes(p));
  const dd=window.__duoDir||(pair?pair.indexOf(p)-pair.indexOf(curP):0);window.__duoDir=0;
  if(dd&&pair)window.__duoFrom=pair.indexOf(curP);
  const kind=dd?'duo':DEEP.includes(p)?'push':DEEP.includes(curP)?'pop':'tab';
  if(!first&&(kind==='push'||dd))nw.scrollTop=0;
  curP=p;syncPage();
  if(!old||first||RM||old===nw){if(old&&old!==nw)old.classList.add('hide');return}
  // Gelen sayfa ilk kareden itibaren etkileşime açık. Giden sayfa tıklama yakalayamaz.
  const my=tok,dir=dd||({push:1,pop:-1,tab:0})[kind];
  const distance=kind==='duo'?26:kind==='pop'?16:20;
  const side=S&&S.dv==='p';
  const offset=f=>dir?'translateX('+dir*distance*f+'px)':way&&!side?'translateX('+way*24*f+'px)':'translateY('+(way?way*18:9)*f+'px)';
  const duration=kind==='push'?285:kind==='pop'?235:260;
  nw.style.zIndex=2;old.style.zIndex=1;
  leavingPage=old;old.inert=true;
  const an=[
    studoraMotion.play(old,[outgoing||{opacity:1,transform:'none'},{opacity:0,transform:offset(-.45)}],
      {duration:Math.round(duration*.56),easing:'cubic-bezier(.28,0,.36,1)',fill:'both'}),
    studoraMotion.play(nw,[incoming||{opacity:0,transform:offset(1)},{opacity:1,transform:'none'}],
      {duration,fill:'both'})
  ];
  routeAnimations=an;
  an.forEach(a=>a.id='studora-route');
  const complete=()=>{
    if(my!==tok)return;
    old.classList.add('hide');old.inert=false;leavingPage=null;
    nw.style.zIndex=old.style.zIndex='';
    routeAnimations=[];an.forEach(a=>a.cancel());
  };
  Promise.all(an.map(a=>a.finished)).then(complete,complete);
}
function go(p){if(location.hash==='#'+p)route();else location.hash=p}
addEventListener('hashchange',()=>{if(S)route()});
document.addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(b)go(b.dataset.g)});
$$('.pg').forEach(p=>p.addEventListener('scroll',()=>p.querySelector('.nb').classList.toggle('sc',p.scrollTop>36),{passive:true}));
function cd(){
  if(!S)return;if(!S.goal){stx($('#cd-d'),'0');['h','m','s'].forEach(k=>stx($('#cd-'+k),'00'));if(window.KIS)$('#cdh').classList.add('w');else if($('#cdh').className!=='txt')$('#cdh').className='txt';stx($('#cdh'),'Tarih seç');stx($('#cdd'),window.KIS?'Ayarlar’dan sınav tarihini gir':'');stx($('#cdd2'),'Ayarlar bölümünden sınav tarihini belirle');return}const t=examAt()-Date.now(),x=Math.max(0,t),v=[Math.floor(x/864e5),Math.floor(x/36e5)%24,Math.floor(x/6e4)%60,Math.floor(x/1e3)%60];
  ['d','h','m','s'].forEach((k,i)=>stx($('#cd-'+k),String(v[i]).padStart(i?2:1,'0')));
  const ds=new Date(S.goal+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric'})+(window.KIS?', ':' · ')+examHM()+(kpssEst()?window.KIS?' (tahmini)':' · tahmini':'');
  stx($('#cdd2'),ds);
  const heading=$('#cdh'),day=new Date(S.goal+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric'});
  if(!window.KIS){   /* telefon: yalnızca gün sayısı; son 24 saatte saat, sınav günü yazı */
    const num=t>0&&v[0]>0,cls=num?'':'txt';
    if(heading.className!==cls)heading.className=cls;
    heading.parentNode.classList.toggle('day',t<=0);
    stx(heading,num?String(v[0]):t>0?(v[1]?v[1]+' saat':v[2]+' dk'):examName()+' günü!');
    stx($('#cdd'),day+(kpssEst()?' (tahmini)':''));return}
  const label=t>0?v[0]+' gün':examName()+' günü!';
  if(heading.textContent!==label){
    if(t>0)heading.replaceChildren(String(v[0]),h('span',{text:' gün'}));
    else heading.textContent=label;
  }
  /* bilgisayar: uzun başlıkta (sınav günü) yazı küçülür, dar pencerede saat gizlenir */
  heading.classList.toggle('w',t<=0);const e=$('#cdd');if(e.textContent!==ds){const [d,...r]=ds.split(/(?=, )/);e.replaceChildren(d,h('span',{class:'kv-w',text:r.join('').replace(' (tahmini)','')}),kpssEst()?' (tahmini)':'')}
}
let remTab=null;
function rem(){
  const vs=visible(),R=$('#remlist');R.replaceChildren();let tot=0,left=0,wip=0;
  /* sınav bölümüne göre (TYT / AYT / KPSS bölümleri) ayrı gruplar: her grubun başında kalan sayısı ve ilerleme */
  const grp={};vs.forEach(s=>{(grp[s.g]=grp[s.g]||[]).push(s)});
  const dl0=Math.ceil((examAt()-Date.now())/864e5);
  /* birden çok bölüm varsa (TYT solda, AYT sağda) sekmeli ve yana kaydırılabilir; her bölüm kendi sayfasında */
  const gks=Object.keys(grp),multi=gks.length>1,pages={};let L=R;
  if(multi){R.classList.add('rem-tabbed');
    const tabs=h('div',{class:'rem-tabs',role:'tablist'}),track=h('div',{class:'rem-track'});
    gks.forEach((g,i)=>{pages[g]=h('div',{class:'rem-page',role:'tabpanel'});track.append(pages[g]);
      tabs.append(h('button',{type:'button',role:'tab',class:'rem-tab',text:g,onclick:()=>{track.scrollTo({left:pages[g].offsetLeft-track.offsetLeft,behavior:RM?'instant':'smooth'})}}))});
    const ind=h('i',{class:'rem-ind'});tabs.append(ind);
    const mark=()=>{const i=Math.max(0,Math.min(gks.length-1,Math.round(track.scrollLeft/Math.max(1,track.clientWidth))));remTab=gks[i];
      [...tabs.querySelectorAll('.rem-tab')].forEach((b,j)=>{b.classList.toggle('on',j===i);b.setAttribute('aria-selected',String(j===i))});
      ind.style.width='calc((100% - 10px) / '+gks.length+')';ind.style.transform='translateX('+(track.scrollLeft/Math.max(1,track.clientWidth))*100+'%)';
      track.style.height=pages[gks[i]].offsetHeight+'px'};
    track.addEventListener('scroll',()=>requestAnimationFrame(mark),{passive:true});
    R.append(tabs,track);
    requestAnimationFrame(()=>{const g=gks.includes(remTab)?remTab:gks[0];track.scrollLeft=pages[g].offsetLeft-track.offsetLeft;mark()});
    if(window.ResizeObserver){const ro=new ResizeObserver(()=>mark());gks.forEach(g=>ro.observe(pages[g]))}}
  else R.classList.remove('rem-tabbed');
  Object.keys(grp).forEach(g=>{if(multi)L=pages[g];let gt=0,gl=0;grp[g].forEach(s=>s.t.forEach((_,i)=>{gt++;if((S.st[s.id+'.'+i]||0)!=2)gl++}));const pc=gt?Math.round((gt-gl)/gt*100):0;
    L.append(h('div',{class:'rem-gh'},[h('div',{},[h('b',{text:g}),h('small',{text:gl?gl+' konu kaldı · '+gt+' konunun %'+pc+'’i bitti':'Hepsi bitti'})]),h('span',{class:'rem-pc',text:'%'+pc}),h('i',{class:'rem-bar'},h('i',{style:'width:'+pc+'%'})),
      ...(gl&&dl0>0?[h('small',{class:'rem-pace',text:'Günde ≈ '+(gl/dl0).toFixed(1)+' '+g+' konusu'})]:[])]));
    grp[g].forEach(s=>{const names=[];s.t.forEach((n,i)=>{const v=S.st[s.id+'.'+i]||0;tot++;if(v==1)wip++;if(v!=2){left++;names.push(n+(v==1?' ◐':''))}});
    L.append(h('div',{class:'rem'},[h('button',{class:'row',onclick:e=>e.currentTarget.parentNode.classList.toggle('open')},[h('span',{class:'dot',style:'background:'+col(s.id)}),h('span',{class:'n',text:s.n}),h('em',{text:names.length?names.length+' kalan':'✓'}),ico('chev','ch')]),
      h('div',{class:'cl'},h('div',{},h('div',{class:'rt'},names.map(n=>h('span',{text:n})).concat(names.length?[h('button',{text:'Konulara git ›',onclick:()=>{cur=s.id;S.last={sid:s.id};save();render();go('konu')}})]:[]))))]))})});
  const dl=Math.ceil((examAt()-Date.now())/864e5);
  let sa=0,sd=0;vs.forEach(s=>s.t.forEach((_,i)=>{const id=s.id+'.'+i,p=sProg(id);sa+=p[1];sd+=S.st[id]==2?p[1]:p[0]}));$('#remn2').textContent=left+(sa-sd);$('#remt2').textContent='kaldı / '+(tot+sa)+' (konu + alt konu)';$('#remn').textContent=left;$('#remt').textContent='konu kaldı / '+tot+' · '+wip+' çalışılıyor';
  $('#remp').textContent=dl>0&&left?'Günde ≈ '+(left/dl).toFixed(1)+' konu bitirirsen yetişirsin.':(left?'':'Tüm konular bitti');
}
function enter(){
  $('#auth').classList.add('hide');$('#app').classList.remove('hide');
  const vs=visible(),L=S.last||{};cur=(vs.find(s=>s.id===L.sid)||vs[0]||{}).id;
  carry();render();curP=null;$$('.pg').forEach(e=>e.classList.add('hide'));route(true);
  setTimeout(()=>{const n=dueList().length;if(n)toast(n+' konunun tekrar zamanı geldi')},1000);{const k=window.__authKind;window.__authKind=null;if(k&&window.authReveal)authReveal(k);else if(!RM)$('#app').animate([{opacity:0,transform:'scale(1.03)'},{opacity:1,transform:'none'}],{duration:550,easing:SP})}
  const sub=SUBJ.find(s=>s.id===cur),rs=$('#resume');rs.classList.add('hide');
  if(L.tid&&sub){const i=+L.tid.split('.')[1];if(sub.t[i]){rs.replaceChildren(h('button',{class:'row',onclick:()=>{go('konu');setTimeout(()=>{const e=document.getElementById('t-'+L.tid);e&&e.scrollIntoView({block:'center',behavior:'smooth'})},450)}},[ib('book','#5a3cf4'),h('span',{class:'n'},['Kaldığın yerden devam et',h('small',{text:sub.n+' › '+sub.t[i]})]),ico('chev','ch')]));rs.classList.remove('hide')}}
}
let step=1,SU=null;window.QS=0;   /* 5. adım (Tercih) iki sayfa: 0 ortam+his, 1 engel+kaynak */
const IL='Adana|Adıyaman|Afyonkarahisar|Ağrı|Aksaray|Amasya|Ankara|Antalya|Ardahan|Artvin|Aydın|Balıkesir|Bartın|Batman|Bayburt|Bilecik|Bingöl|Bitlis|Bolu|Burdur|Bursa|Çanakkale|Çankırı|Çorum|Denizli|Diyarbakır|Düzce|Edirne|Elazığ|Erzincan|Erzurum|Eskişehir|Gaziantep|Giresun|Gümüşhane|Hakkari|Hatay|Iğdır|Isparta|İstanbul|İzmir|Kahramanmaraş|Karabük|Karaman|Kars|Kastamonu|Kayseri|Kırıkkale|Kırklareli|Kırşehir|Kilis|Kocaeli|Konya|Kütahya|Malatya|Manisa|Mardin|Mersin|Muğla|Muş|Nevşehir|Niğde|Ordu|Osmaniye|Rize|Sakarya|Samsun|Siirt|Sinop|Sivas|Şanlıurfa|Şırnak|Tekirdağ|Tokat|Trabzon|Tunceli|Uşak|Van|Yalova|Yozgat|Zonguldak'.split('|').sort((x,y)=>x.localeCompare(y,'tr'));
let VW=innerWidth;addEventListener('resize',()=>{VW=innerWidth},{passive:true});
const dvAuto=()=>VW<700?'m':VW<1100?'t':'p';
const goLabel=()=>mode==='l'?'Giriş Yap':step<6?'Devam':'Kaydı Tamamla';
/* Giriş / kayıt sihirbazı: 1 Hesap · 2 Sen · 3 Hedef · 4 Plan · 5 Tercih · 6 Profil (görsel davranışlar auth.js içinde) */
const AT={l:['Tekrar hoş geldin','Kaldığın yerden devam et.'],1:['Hesabını oluştur','Bir kullanıcı adı ve şifre seç.'],2:['Seni tanıyalım','Adın ve şu anki durumun; gerisini sana göre ayarlayalım.'],3:['Nasıl çalışmak istersin?','Konu listeni buna göre hazırlayacağız.'],4:['Planını kuralım',window.KIS?'Günlük hedefin ana ekrandaki halkayı doldurur. Sonra değiştirebilirsin.':'Günlük hedefine yaklaştıkça ana ekrandaki çamın uzar. Sonra değiştirebilirsin.'],5:['Son dokunuşlar','Hepsi isteğe bağlı. Arkadaşların profilinde bunları görür.']};
const STP=['st1','stS','st2','st3','stQ','st4'];   /* adım → bölüm */
function showStep(){
  if(step!==5)window.QS=0;
  // Tercih iki ekran olduğu için Profil, geçiş sırasındaki yedinci ekrandır.
  const r=mode==='r', A=$('#auth'), next=r?step+(step===6?1:window.QS):0;
  const previous=Number(A.dataset.page||0);
  A.dataset.m=mode;
  A.dataset.s=String(step);
  A.dataset.page=String(next);
  $('#stQa').classList.toggle('hide',!!window.QS);
  $('#stQb').classList.toggle('hide',!window.QS);
  STP.forEach((id,n)=>$('#'+id).classList.toggle('hide',n+1!==step));
  const t=(window.authTitle&&authTitle(r?step:'l'))||AT[r?step:'l'];
  $('#au-title').textContent=t[0];
  $('#au-sub').textContent=t[1];
  $('#back').classList.toggle('hide',!(r&&step>1));
  $('#ax-skip').classList.toggle('hide',!(r&&step>=4&&step<6));
  [...$('#ax-prog').children].forEach((d,i)=>{
    d.classList.toggle('on',i===step-1);
    d.classList.toggle('done',i<step-1);
    if(i===step-1)d.setAttribute('aria-current','step');
    else d.removeAttribute('aria-current');
  });
  $('#pw').autocomplete=r?'new-password':'current-password';
  $('#pw').placeholder=r?'En az 6 karakter':'Şifreni gir';
  $('#go').textContent=goLabel();
  $('#err').textContent='';
  if(previous!==next){
    A.scrollTop=0;
    window.authTransition?.(next>previous?1:-1);
  }
}
function authReset(){step=1;SU=null;window.QS=0;if($('#su-city'))$('#su-city').value='';$$('#st2 input[type=radio],#st2 input[type=checkbox],#stS input[type=radio],#stQ input').forEach(i=>i.checked=false);st2Upd();showStep()}
function st2Upd(){const ex=(document.querySelector('input[name=ex]:checked')||{}).value,parts=$$('#su-parts input:checked').map(i=>i.value),tr=$('#su-cc').value==='TR';
  $('#su-yks').classList.toggle('hide',ex!=='yks');if($('#su-kpss'))$('#su-kpss').classList.toggle('hide',ex!=='kpss');$('#su-alan').classList.toggle('hide',!(ex==='yks'&&parts.includes('ayt')));$('#su-ydt-tyt').classList.toggle('hide',!(ex==='yks'&&parts.includes('ydt')));$('#su-city-w').classList.toggle('hide',!tr);$('#su-city-note').classList.toggle('hide',!tr);if(!tr)$('#su-city').value=''}
function signupInfo(){const ex=(document.querySelector('input[name=ex]:checked')||{}).value;let parts=ex==='yks'?$$('#su-parts input:checked').map(i=>i.value):[];const al=(document.querySelector('input[name=t]:checked')||{}).value,ydtTyt=(document.querySelector('input[name=ydttyt]:checked')||{}).value;
  if(!ex)return{err:'Çalışma düzenini seç.'};
  const kl=ex==='kpss'?((document.querySelector('input[name=kl]:checked')||{}).value||''):'';
  if(ex==='kpss'&&!kl)return{err:'KPSS’ye hangi düzeyden gireceğini seç.'};
  if(ex==='yks'&&!parts.length)return{err:'TYT, AYT veya YDT’den en az birini seç.'};
  if(parts.includes('ydt')&&!ydtTyt)return{err:'YDT ile birlikte TYT konularının eklenmesini isteyip istemediğini seç.'};
  if(parts.includes('ydt')){if(ydtTyt==='yes'&&!parts.includes('tyt'))parts.push('tyt');if(ydtTyt==='no')parts=parts.filter(x=>x!=='tyt')}
  if(parts.includes('ayt')&&!al)return{err:'AYT için alanını seç.'};
  const dg=Math.min(12,Math.max(1,parseFloat(($('#su-dg')||{}).value)||4)),gl=($('#su-goal')||{}).value||'';
  const stage=(document.querySelector('input[name=stage]:checked')||{}).value||'';
  const v=q=>(document.querySelector(q)||{}).value||'';
  const onb={scn:v('input[name=scn]:checked'),mood:v('input[name=mood]:checked'),block:$$('#su-block input:checked').map(i=>i.value),src:v('input[name=src]:checked'),at:today()};
  return{exam:ex,parts,track:parts.includes('ayt')?al:parts.includes('ydt')?'d':'x',dg,goal:gl,stage,onb,kl,ga:kl&&KPSS_D[kl]&&gl===KPSS_D[kl].d?1:0}}
function setMode(m){mode=m;step=1;$('#seg-a').dataset.val=m;showStep()}
function examLabel(){if(S.exam==='genel')return 'Serbest çalışma';if(S.exam==='kpss')return 'KPSS';const p=S.parts||[];if(p.includes('ydt'))return 'YDT'+(p.includes('tyt')?' · TYT':'')+(p.includes('ayt')?' · AYT':'');if(TRK[S.track]&&S.track!=='x')return TRK[S.track]+(p.length?' · '+p.map(x=>x.toUpperCase()).join(' · '):'');return p.map(x=>x.toUpperCase()).join(' · ')||'YKS'}
function examName(){if(S.exam==='genel')return 'Hedef';if(S.exam==='kpss')return 'KPSS';if((S.parts||[]).includes('ydt'))return 'YDT';return 'YKS'}
/* KPSS sınav tarihleri (düzeye göre, saat 10.00). ÖSYM yeni tarih açıklayınca sadece burayı güncelle:
   tarihi otomatik seçilmiş (ga) KPSS kullanıcıları yeni tarihe kendiliğinden geçer. e:1 = tahmini tarih. */
const KPSS_D={l:{n:'Lisans',d:'2027-09-12',e:0},o:{n:'Önlisans',d:'2028-10-01',e:1},m:{n:'Ortaöğretim',d:'2028-10-22',e:1}};
function examHM(){return S&&S.exam==='kpss'?'10:00':'10:15'}
function examAt(){return new Date(S.goal+'T'+examHM()+':00')}
function kpssEst(){const k=S&&S.exam==='kpss'&&KPSS_D[S.kl];return !!(k&&k.e&&S.goal===k.d)}
function kpssSync(){if(!S||S.exam!=='kpss'||!KPSS_D[S.kl])return false;if(S.goal&&!S.ga)return false;const d=KPSS_D[S.kl].d;if(S.goal===d&&S.ga)return false;S.goal=d;S.ga=1;return true}
function kpssSet(k){if(!KPSS_D[k])return;S.kl=k;S.ga=1;S.goal=KPSS_D[k].d;save();render();if(typeof applyExamLabels==='function')applyExamLabels()}
/* Düzeyi bilinmeyen eski KPSS hesaplarına bir kez sorulur */
function kpssAsk(){if(!S||S.exam!=='kpss'||S.kl||!$('#auth').classList.contains('hide'))return;
  const ks=Object.keys(KPSS_D),lb=k=>new Date(KPSS_D[k].d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'long',year:'numeric'})+(KPSS_D[k].e?' (tahmini)':'');
  openSheet(c=>[h('div',{class:'ag'},[h('div',{class:'at',text:'KPSS’ye hangi düzeyden gireceksin? Geri sayımı buna göre kuralım.'}),...ks.map(k=>h('button',{class:'ab',text:'KPSS '+KPSS_D[k].n+' · '+lb(k),onclick:()=>{c();kpssSet(k);toast('Geri sayım KPSS '+KPSS_D[k].n+' tarihine kuruldu')}}))]),h('div',{class:'ag'},h('button',{class:'ab b',text:'Sonra',onclick:()=>{c();S.kl='-';save()}}))],'act')}
function applyExamLabels(){const n=examName(),ydt=n==='YDT',k=n==='KPSS';if(S.exam==='genel'){$('#home-cd-label').textContent='Hedefe kalan';$('#home-exam-counter').textContent='Hedef';$('#counter-nav-title').textContent='Hedef';$('#counter-title').textContent='Hedefe Kalan';$('#goal-label').textContent='Hedef tarihi';$('#home-topic-sub').textContent='Serbest çalışma';if($('#kl-row'))$('#kl-row').hidden=true;return}$('#home-cd-label').textContent=n+'’ye kalan';$('#home-exam-counter').textContent=n;$('#counter-nav-title').textContent=n;$('#counter-title').textContent=n+'’ye Kalan';$('#goal-label').textContent=n+' tarihi';if($('#goal-note'))$('#goal-note').textContent='Geri sayım seçtiğin gün saat '+examHM().replace(':','.')+'’'+(k?'da':'te')+' sona erer.';if($('#kl-row')){$('#kl-row').hidden=!k;$('#kl').value=KPSS_D[S.kl]?S.kl:''}$('#home-topic-sub').textContent=k?'KPSS konuları':ydt?((S.parts||[]).includes('tyt')?'YDT · TYT konuları':'YDT konuları'):(S.parts||[]).map(x=>x.toUpperCase()).join(' · ')+' konuları'}
$('#seg-a').onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled)setMode(b.dataset.v)};
function fresh(n){const u=SU||{exam:'yks',parts:['tyt','ayt'],track:'s'};return full({u:n,dv:dvAuto(),wp:'normal',track:u.track,exam:u.exam,parts:u.parts,goal:u.goal!=null?u.goal:(u.exam==='yks'?'2027-06-19':''),kl:u.kl||'',ga:u.ga?1:0,dg:u.dg||4,stage:u.stage||'',onb:u.onb||null,swt:(u.onb&&u.onb.scn)||undefined,log:[],created:today()})}
function newState(name){let old=null;try{old=JSON.parse(localStorage.getItem('yks:'+norm(name)))}catch(e){}
  if(old){const d=full(old);S=d;migrate();return d}
  const d=fresh(name);if(d.track!=='y'&&d.track!=='e'&&d.track!=='x')['fiz','kim','biy'].forEach(k=>d.hid[k]=1);if(!(d.parts||[]).includes('tyt'))d.hid.mat=1;if(d.exam==='yks'&&(d.parts||[]).includes('ydt')&&(d.parts||[]).includes('tyt'))['fiz','kim','biy','mat'].forEach(k=>delete d.hid[k]);return d}
function migrateLegacyExamProfile(){
  // Eski YKS hesaplarında exam/parts alanları yoktu; eski mine() davranışı TYT + seçili alanın AYT dersleriydi.
  let changed=false;
  if(!S.exam){S.exam='yks';changed=true}
  if(S.exam==='yks'&&(!Array.isArray(S.parts)||S.parts.length===0)){
    S.parts=['tyt','ayt'];changed=true;
  }
  if(!S.track){S.track='s';changed=true}
  if(changed)save();
}
function migrateYdtTopics(){if(!(S.parts||[]).includes('ydt'))return;let changed=false;
  ['st','rv','rp','fg','sb'].forEach(k=>{const o=S[k]||{};Object.keys(o).filter(x=>x.startsWith('ayd.')).forEach(x=>{const y='ydt.'+x.slice(4);if(o[y]===undefined)o[y]=o[x];delete o[x];changed=true})});
  if(S.hid&&S.hid.ayd!==undefined){if(S.hid.ydt===undefined)S.hid.ydt=S.hid.ayd;delete S.hid.ayd;changed=true}
  if(S.last){if(S.last.sid==='ayd'){S.last.sid='ydt';changed=true}if(typeof S.last.tid==='string'&&S.last.tid.startsWith('ayd.')){S.last.tid='ydt.'+S.last.tid.slice(4);changed=true}}
  if(changed)save();
}
async function open_(name){
  const d=await pull();
  if(d){S=full(d);migrate();if(window.MIGD){window.MIGD=0;save()}if(S.exam==='kpss'&&S.goal==='2027-06-19'){S.goal='';save()}if(kpssSync())save();if(S.exam==='kpss'&&!S.kl)setTimeout(kpssAsk,1200)}else{S=newState(name);dirty=true;await T(write())}
  migrateLegacyExamProfile();migrateYdtTopics();
  U=norm(S.u);dirty=dirty||false;enter();watch();frStart();frRoute();socialInit();feedBind();chatMediaBind();$('#pw').value=''}
const AERR={'unavailable':'Sunucuya ulaşılamadı. İnternet bağlantını kontrol et.','deadline-exceeded':'Sunucu yanıt vermedi. Tekrar dene.','auth/email-already-in-use':'Bu kullanıcı adı alınmış, başka bir tane seç.','auth/invalid-credential':'Kullanıcı adı veya şifre hatalı.','auth/invalid-login-credentials':'Kullanıcı adı veya şifre hatalı.','auth/user-not-found':'Kullanıcı adı veya şifre hatalı.','auth/wrong-password':'Kullanıcı adı veya şifre hatalı.','auth/too-many-requests':'Çok fazla deneme yapıldı. Birkaç dakika bekleyip tekrar dene.','auth/weak-password':'Şifre en az 6 karakter olmalı.','auth/network-request-failed':'İnternet bağlantısı yok gibi görünüyor.'};
/* Giriş hatalarının site kaynaklı nedeni: kullanıcı adı Türkçe kurala göre küçültülüyordu. Telefon klavyesi ilk harfi büyük
   yazınca "Ilker" → "ılker" oluyor ve "ilker" hesabıyla eşleşmiyordu ("şifre hatalı"). Girişte olası yazımlar sırayla denenir. */
const BADC=new Set(['auth/invalid-credential','auth/invalid-login-credentials','auth/user-not-found','auth/wrong-password']);
function unCands(raw){const t=raw.trim(),a=norm(t),b=t.replace(/[Iİ]/g,'i').toLowerCase(),c=a.replace(/ı/g,'i');return [...new Set([a,b,c,a.replace(/i/g,'ı')])].filter(valid).slice(0,4)}
async function signInAny(raw,pw){let last=null;const pws=[...new Set([pw,pw.trim()])].filter(p=>p.length>=6);
  for(const u of unCands(raw)){
    const key=await StudoraNames.resolve(enc(u));
    for(const p of pws){
      try{await T(auth.signInWithEmailAndPassword(mail(StudoraNames.baseName(key)),p),15000);return u}
      catch(e){last=e;if(!BADC.has(e.code))throw e}
    }
  }
  throw last||new Error('auth/invalid-credential')}
/* İlk adlar ve güncel adlar aynı ad alanında. Sonuçlar ad değişince eskiyebilir. */
async function unTaken(n){
  if(!db||!valid(n))return null;
  try{return await T(StudoraNames.taken(n),6000)}catch(e){return null}}
window.unTaken=unTaken;
async function submit(){
  const err=$('#err'),raw=$('#un').value.trim().normalize('NFC'),n=norm(raw),pw=$('#pw').value;err.textContent='';
  if(!auth||$('#go').disabled)return;
  if(!valid(n)){if(mode==='r')step=1,showStep();err.textContent='3-20 karakter; sadece harf, rakam ve _ kullan.';return}
  if(pw.length<6){if(mode==='r')step=1,showStep();err.textContent='Şifre en az 6 karakter olmalı.';return}
  if(mode==='r'){
    if(step===1){$('#go').disabled=true;$('#go').textContent='Kontrol ediliyor…';const tk=await unTaken(n);$('#go').disabled=false;$('#go').textContent=goLabel();
      if(mode!=='r'||step!==1||norm($('#un').value)!==n)return;
      if(tk===true){err.textContent='“'+raw+'” kullanıcı adı alınmış. Başka bir ad dene.';$('#un-ok').className='ax-ok n';$('#un').focus();return}step=2;showStep();return}
    if(step===2){if(!document.querySelector('input[name=stage]:checked')){err.textContent='Şu anki durumunu seç.';return}step=3;showStep();return}
    if(step===3){const si=signupInfo();if(si.err){err.textContent=si.err;return}step=4;if(window.authGoalPrep)authGoalPrep(si.exam);showStep();return}
    if(step===4){step=5;showStep();return}
    if(step===5){if(!window.QS)window.QS=1;else step=6;showStep();return}
    const si=signupInfo();if(si.err){step=3;showStep();err.textContent=si.err;return}SU=si}
  $$('#seg-a button').forEach(b=>b.disabled=true);
  $('#go').disabled=true;$('#go').textContent='Bağlanıyor…';let adim='giriş sistemi';
  try{
    let un=n;if(mode==='l')un=await signInAny(raw,pw);else await StudoraNames.register(n,pw);
    adim='veritabanı';if(mode==='r'){frSignup();if(window.refSignup)await refSignup()}window.__authKind=mode;await open_(mode==='l'?StudoraNames.baseName(me()):raw);frReset();
    try{localStorage.setItem('studora_last_u',FR.prof[me()]?dec(me()):un);localStorage.setItem('studora_sess','1')}catch(x){}
  }catch(e){if(mode==='r'&&e.code==='auth/email-already-in-use'){step=1;showStep()}
    err.textContent=(AERR[e.code]||'Bağlantı sorunu ('+adim+': '+(e.code||e.message)+')')+(mode==='l'&&BADC.has(e.code)?' Klavye dilini ve büyük/küçük harfleri kontrol et.':'')}finally{$$('#seg-a button').forEach(b=>b.disabled=false);$('#go').disabled=false;$('#go').textContent=goLabel()}
}
$$('.brand').forEach(b=>b.onclick=async()=>{clearTimeout(saveT);await T(write(),4000).catch(()=>{});location.reload()});
$('#go').onclick=submit;$('#back').onclick=()=>{
  if($('#go').disabled)return;
  if(step===5&&window.QS)window.QS=0;
  else if(step>1){step--;window.QS=step===5?1:0}
  showStep();
};
$('#su-cc').onchange=st2Upd;$('#st2').addEventListener('change',st2Upd);$('#su-city').replaceChildren(h('option',{value:'',text:'Seçilmedi'}),...IL.map(c=>h('option',{value:c,text:c})));$$('#un,#pw').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter')submit()}));
$('#out').onclick=async()=>{clearTimeout(saveT);await write();if(dirty)return toast('Kaydedilmemiş değişiklik var, internetini kontrol et');if(unsub)unsub();if(feedUn){feedUn();feedUn=null}await frBye();frStop();frReset();await auth.signOut();try{localStorage.removeItem('studora_sess')}catch(x){}S=null;wpApply();dvApply();U=null;curP=null;$('#pw').value='';$('#app').classList.add('hide');$('#auth').classList.remove('hide');$('#un').value='';segFix()};
$('#q').oninput=render;
$('#flt').onclick=e=>{const b=e.target.closest('button');if(!b)return;const el=$('#flt'),from=el.querySelector('.on');
  if(b===from)return;
  const dir=from?b.offsetLeft-from.offsetLeft:0;
  segSet(el,b.dataset.v);render();studoraMotion.reveal($('#list'),dir)};
$('#goal').onchange=e=>{if(e.target.value){S.goal=e.target.value;S.ga=0;save();render()}};
if($('#kl'))$('#kl').onchange=e=>{const k=e.target.value;if(!KPSS_D[k])return;kpssSet(k);toast('Geri sayım KPSS '+KPSS_D[k].n+' tarihine kuruldu')};
$('#addtop').onclick=$('#addlink').onclick=openAdd;
$('#dgm').onclick=()=>{S.dg=Math.max(1,(S.dg||4)-.5);save();render()};$('#dgp').onclick=()=>{S.dg=Math.min(16,(S.dg||4)+.5);save();render()};
$('#tpz').onclick=()=>{if(!S||!S.run)return;if(S.pa){S.run+=Date.now()-S.pa;S.pa=0;delete S.airPause}else S.pa=Date.now();save();render()};
$('#tgo').onclick=()=>{if(!S)return;if(!S.run){delete S.timerParts;S.run=S.t0=Date.now();S.rd=today();S.pa=0;S.pillOff=false;S.rs=$('#tsub').value;S.rt=(window.tcPick&&tcPick())||(($('#tkon')||{}).value||'').replace(/^__add$/,'');pn=0;touch();save();render()}else finishTimer()};
setInterval(()=>{if(S){clock();cd()}else pillUpd()},1000);
(()=>{
  document.documentElement.lang='tr';frInit();setMode('l');
  const c=window.firebaseConfig;
  if(!c||!c.apiKey||c.apiKey.startsWith('BURAYA')){$('#err').textContent='Kurulum tamamlanmadı: config.js dosyasını doldur.';$('#go').textContent='Giriş Yap';return}
  if(!window.firebase){document.documentElement.classList.remove('boot');$('#err').textContent='Bağlantı kurulamadı, sayfayı yenile.';return}
  firebase.initializeApp(c);auth=firebase.auth();db=firebase.firestore();
  /* güvenlik ağı: ağ takılırsa hiçbir okuma sonsuza dek beklemez; 15 sn sonra hata verir, sayfanın kendi hata yolu çalışır ("Yükleniyor…"da kalma yok) */
  try{const FS=firebase.firestore,wrap=P=>{if(!P||P.__stuT)return;const g=P.get;P.get=function(o){const p=g.call(this,o);if(o&&o.source==='cache')return p;
      return Promise.race([p,new Promise((_,rj)=>setTimeout(()=>{const e=new Error('Sunucu yanıt vermedi');e.code='deadline-exceeded';rj(e)},15000))])};P.__stuT=1};
    wrap(FS.DocumentReference&&FS.DocumentReference.prototype);wrap(FS.Query&&FS.Query.prototype);wrap(FS.CollectionReference&&FS.CollectionReference.prototype)}catch(e){}
  try{db.enablePersistence({synchronizeTabs:true}).catch(()=>{})}catch(e){}
  /* oturum cihazda kalıcı: sayfa yenilense ya da uygulama kapanıp açılsa da giriş istenmez */
  try{auth.setPersistence(firebase.auth.Auth.Persistence.LOCAL).catch(()=>{})}catch(e){}
  {let lu='';try{lu=localStorage.getItem('studora_last_u')||''}catch(e){}if(lu&&!$('#un').value){$('#un').value=lu;$('#un').dispatchEvent(new Event('input'))}}
  const unboot=()=>document.documentElement.classList.remove('boot');
  /* giriş sistemi yanıt vermezse: iPhone'da (özellikle ana ekrana eklenmiş sitede) telefon deposu (IndexedDB) arada kilitlenip
     Firebase'in açılışını sonsuza dek bekletebiliyor. Önce depoyu yokla; bir kez kendiliğinden yenile; olmazsa açık bir çözüm ve düğme göster. */
  const idbOk=()=>new Promise(res=>{try{const t=setTimeout(()=>res(false),2500),r=indexedDB.open('stu-probe');r.onsuccess=()=>{clearTimeout(t);try{r.result.close()}catch(e){}res(true)};r.onerror=r.onblocked=()=>{clearTimeout(t);res(true)}}catch(e){res(true)}});
  const bekle=setTimeout(async()=>{let tried=false;try{tried=sessionStorage.getItem('stu.authretry')==='1'}catch(e){}
    if(!tried){try{sessionStorage.setItem('stu.authretry','1')}catch(e){}location.reload();return}
    const ok=await idbOk();unboot();$('#go').disabled=false;$('#err').textContent='';
    const rb=h('button',{type:'button',class:'ax-retry',text:'Tekrar dene',onclick:()=>{try{sessionStorage.removeItem('stu.authretry')}catch(e){}location.reload()}});
    $('#err').append(ok?'Giriş sistemi yanıt vermiyor. İnternetini kontrol edip tekrar dene. ':'Telefonun depolaması yanıt vermiyor. Uygulamayı tamamen kapatıp (listeden kaydırıp) yeniden aç. ',rb)},11000);
  const stop=auth.onAuthStateChanged(async u=>{stop();clearTimeout(bekle);try{sessionStorage.removeItem('stu.authretry')}catch(e){}
    if(u){$('#go').textContent='Bağlanıyor…';const nm=u.email.split('@')[0].replace(/-(e7|11f|131|f6|15f|fc)/g,(m,h)=>String.fromCharCode(parseInt(h,16)));let ok=false;
      for(let i=0;i<3&&!ok;i++){try{await open_(nm);ok=true}catch(e){if(S){ok=true;console.warn(e);break}if(i<2)await new Promise(r=>setTimeout(r,1200*(i+1)))}}
      if(ok){try{localStorage.setItem('studora_sess','1');localStorage.setItem('studora_last_u',dec(me())||norm(nm))}catch(e){}}
      else{$('#err').textContent='';const rb=h('button',{type:'button',class:'ax-retry',text:'Tekrar dene',onclick:()=>location.reload()});$('#err').append('Sunucuya ulaşılamadı. Oturumun açık, internet gelince devam eder. ',rb)}
      $('#go').textContent='Giriş Yap'}
    else{try{localStorage.removeItem('studora_sess')}catch(e){}}
    unboot();$('#go').disabled=false});
})();

/* Service worker */
if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
