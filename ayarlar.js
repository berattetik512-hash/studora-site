/* Studora: Ayarlar 2.0 ve görünüm tercihleri
   - Her ayar satırına renkli simge; ayarlar içinde arama
   - Vurgu rengi, yazı tipi, hareketleri azalt (bu cihazda saklanır, açılışta hemen uygulanır)
   - "Yenilikler" sayfası ve güncelleme sonrası ana ekranda tek seferlik duyuru */
(()=>{
const VER='2.7.1',LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}},LSS=(k,v)=>{try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};

/* ---------- görünüm tercihleri ---------- */
const ACC=[['#5a3cf4','Studora moru'],['#3d63d6','Gece mavisi'],['#14897d','Deniz'],['#2f8a57','Orman'],['#c2577f','Gül'],['#c47a2c','Kehribar'],['#7b6be8','Lavanta'],['#56627a','Arduvaz']];
const FONTS=[['','Studora'],['sys','Sistem'],['serif','Klasik'],['round','Yuvarlak']];
function applyPrefs(){const r=document.documentElement,a=LS('studora_acc');
  if(a){r.style.setProperty('--blue',a);r.style.setProperty('--acc',a)}else{r.style.removeProperty('--blue');r.style.removeProperty('--acc')}
  r.classList.toggle('calm',LS('studora_calm')==='1');
  r.dataset.font=LS('studora_font')||''}
applyPrefs();
/* Açık görünüm: bu cihazda saklanır (studora_tema). İlk çizimden önce index.html uygular; renkler acik.css'te. */
const acikMi=()=>document.documentElement.dataset.theme==='light';
function temaKur(acik){LSS('studora_tema',acik?'acik':null);const r=document.documentElement,yap=()=>{r.dataset.theme=acik?'light':'dark';
    const m=n=>document.querySelector('meta[name="'+n+'"]');m('color-scheme').content=acik?'light':'dark';m('theme-color').content=acik?'#f3f5f8':'#0d0b1a';
    dispatchEvent(new CustomEvent('studora:tema',{detail:{acik}}))};
  /* bütün sayfa tek karede yumuşakça geçer; parçalar ayrı ayrı renk değiştirmez */
  if(!document.startViewTransition||r.classList.contains('calm')||matchMedia('(prefers-reduced-motion: reduce)').matches){yap();return}
  r.classList.add('tema-gecis');const t=document.startViewTransition(yap);t.finished.catch(()=>{}).then(()=>r.classList.remove('tema-gecis'))}

/* ---------- simgeler ---------- */
const P={
  lock:'<rect x="5" y="11" width="14" height="9" rx="2.2"/><path d="M8 11V8a4 4 0 018 0v3"/>',
  dev:'<rect x="6" y="3" width="12" height="18" rx="2.5"/><path d="M11 18h2"/>',
  play:'<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>',
  sl:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  home:'<path d="M4 11l8-7 8 7v8.5a1 1 0 01-1 1h-4.5v-6h-5v6H5a1 1 0 01-1-1z"/>',
  moon:'<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>',
  exp:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  cal:'<rect x="4" y="5" width="16" height="15" rx="2.5"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  down:'<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
  up:'<path d="M12 20V9M7 14l5-5 5 5M5 4h14"/>',
  key:'<circle cx="8" cy="15" r="4"/><path d="M11 12l8-8M16 7l3 3"/>',
  g:'<path d="M20 12.2c0-.6-.1-1.2-.2-1.7H12v3.3h4.5a3.9 3.9 0 01-1.7 2.5v2h2.7c1.6-1.5 2.5-3.6 2.5-6.1z" fill="currentColor" stroke="none"/><path d="M12 20.5c2.3 0 4.2-.8 5.5-2.1l-2.7-2a5.1 5.1 0 01-7.6-2.7H4.4v2.1A8.5 8.5 0 0012 20.5z" fill="currentColor" stroke="none" opacity=".8"/><path d="M7.2 13.7a5 5 0 010-3.3V8.3H4.4a8.5 8.5 0 000 7.6z" fill="currentColor" stroke="none" opacity=".6"/><path d="M12 6.9c1.3 0 2.4.4 3.3 1.3l2.4-2.4A8.5 8.5 0 004.4 8.3l2.8 2.1A5.1 5.1 0 0112 6.9z" fill="currentColor" stroke="none" opacity=".9"/>',
  pal:'<path d="M12 3a9 9 0 100 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.9-.5-1.2-.3-.3-.5-.7-.5-1.2 0-.9.7-1.6 1.6-1.6H16a5 5 0 005-5C21 6.6 17 3 12 3z"/><circle cx="7.5" cy="11" r="1.2" fill="currentColor"/><circle cx="10" cy="7.5" r="1.2" fill="currentColor"/><circle cx="14.5" cy="7.5" r="1.2" fill="currentColor"/>',
  font:'<path d="M5 19l5.5-14h1L17 19M7.5 13.5h7"/>',
  calm:'<path d="M3 12c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/>',
  star:'<path d="M12 3.5l2.6 5.6 6 .6-4.5 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.5-4.1 6-.6z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  spark:'<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5L18 18M6 18l2.5-2.5M15.5 8.5L18 6"/>',
  out:'<path d="M15 4h3a2 2 0 012 2v12a2 2 0 01-2 2h-3M10 16l-4-4 4-4M6 12h10"/>',
  eye:'<path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/>'};
const ic=(n,c)=>{const i=h('i',{class:'st-ic',style:'--c:'+c,'aria-hidden':'true'});i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">'+(P[n]||P.info)+'</svg>';return i};
/* satır metni → simge, renk */
const ROWS=[[/^Gizli hesap/,'lock','#34c759'],[/^Haftalık özetim/,'play','#ff2d55'],[/^Kişiselleştir/,'sl','#ff2d55'],[/^Ana ekranda göster/,'home','#ff2d55'],
  [/^Açık görünüm/,'sun','#ff9f0a'],[/^Tam ekran/,'exp','#5e5ce6'],[/^Vurgu rengi/,'pal','#af52de'],[/^Yazı tipi/,'font','#af52de'],[/^Hareketleri azalt/,'calm','#af52de'],
  [/^Hedef günü/,'cal','#ff453a'],[/^Yedeği indir/,'down','#30b0c7'],[/^Yedekten geri/,'up','#30b0c7'],[/^Şifre/,'key','#ff9f0a'],[/^Google/,'g','#0a84ff'],
  [/^Yenilikler/,'spark','#ff9f0a'],[/^Sürüm/,'info','#8e8e93'],[/^Çıkış/,'out','#ff3b30']];
const GL={'Gizlilik':'#34c759','Haftalık özet':'#ff2d55','Görünüm':'#5e5ce6','Duvar kağıdı':'#ff9f0a','Hedef tarihi':'#ff453a','YKS tarihi':'#ff453a','KPSS tarihi':'#ff453a','Verilerim':'#30b0c7','Hesap güvenliği':'#ff9f0a','Profil':'#5a3cf4','Başarı vitrini':'#ff9500','Hakkında':'#8e8e93'};
function decorate(){const pg=$('#p-ayar .in');if(!pg)return;
  pg.querySelectorAll('.row:not([data-st])').forEach(r=>{const t=(r.querySelector('span')||r).textContent.trim();const m=ROWS.find(x=>x[0].test(t));r.dataset.st='1';
    if(m&&!r.querySelector('.st-ic,.ib')){r.prepend(ic(m[1],m[2]));r.classList.add('st-r')}});
  pg.querySelectorAll(':scope>.gl:not([data-st])').forEach(g=>{g.dataset.st='1';const c=GL[g.textContent.trim()];if(c)g.style.setProperty('--gc',c)})}

/* ---------- yeni görünüm ayarları ---------- */
function addLook(){const pg=$('#p-ayar .in');if(!pg||$('#st-acc'))return;
  const gl=[...pg.querySelectorAll(':scope>.gl')].find(x=>x.textContent.trim()==='Görünüm');const grp=gl&&gl.nextElementSibling;if(!grp)return;
  const cur=()=>LS('studora_acc')||'';
  const dots=h('div',{class:'st-acc',id:'st-acc'},ACC.map(([c,n])=>h('button',{type:'button',title:n,'aria-label':n,style:'--c:'+c,class:(cur()===c||(!cur()&&c===ACC[0][0]))?'on':'',onclick:e=>{LSS('studora_acc',c===ACC[0][0]?null:c);applyPrefs();dots.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.currentTarget));toast(e.currentTarget.title+' vurgu rengi')}})));
  const accRow=h('div',{class:'row st-col'},[h('span',{},['Vurgu rengi',h('small',{class:'mut',style:'display:block;font-size:13px',text:'Düğmeler, seçimler ve vurgular bu renkte görünür'})]),dots]);
  const fseg=h('div',{class:'st-fseg'},FONTS.map(([v,n])=>h('button',{type:'button',class:(LS('studora_font')||'')===v?'on':'','data-f':v,text:n,onclick:e=>{LSS('studora_font',v||null);applyPrefs();fseg.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===e.currentTarget))}})));
  const fontRow=h('div',{class:'row st-col'},[h('span',{text:'Yazı tipi'}),fseg]);
  const cb=h('input',{type:'checkbox'});cb.checked=LS('studora_calm')==='1';cb.onchange=()=>{LSS('studora_calm',cb.checked?'1':null);applyPrefs()};
  const calmRow=h('label',{class:'row fr'},[h('span',{},['Hareketleri azalt',h('small',{class:'mut',style:'display:block;font-size:13px',text:'Animasyonları ve geçişleri en aza indirir'})]),h('span',{class:'sw'},[cb,h('i')])]);
  const tc=h('input',{type:'checkbox',id:'st-tema'});tc.checked=acikMi();tc.onchange=()=>temaKur(tc.checked);
  const temaRow=h('label',{class:'row fr'},[h('span',{},['Açık görünüm',h('small',{class:'mut',style:'display:block;font-size:13px',text:'Beyaz zemin, koyu yazı. Yalnızca bu cihazda değişir'})]),h('span',{class:'sw'},[tc,h('i')])]);
  /* hazır vurgu rengi açık görünümde mavidir */
  const ilk=()=>{const b=dots.firstChild,a=acikMi(),n=a?'Studora mavisi':ACC[0][1];b.style.setProperty('--c',a?'#1f5fd6':ACC[0][0]);b.title=n;b.setAttribute('aria-label',n)};ilk();addEventListener('studora:tema',ilk);
  /* tek dokunuşla değişsin: açılır "Tema, renk" grubunun dışında, hep görünür */
  gl.after(h('div',{class:'grp st-tema'},temaRow));grp.append(accRow,fontRow,calmRow)}

/* ---------- hakkında + yenilikler ---------- */
const NEWS=[
  ['✨','Yeni Mağaza','Temayı, çerçeveyi, rozeti, unvanı ve balonu almadan önce kendi profilinde dene.'],
  ['☀️','Açık görünüm','Ayarlar’daki Görünüm bölümünden aç. Bütün sayfalar beyaza döner, istediğin an koyuya geri alırsın.'],
  ['📖','Kartlıkta aktif hatırlama','Cevabı görmeden yaz veya içinden söyle. Karıştırdığın kartları karşılaştır ve tekrar zamanı geldiğinde yeniden çalış.'],
  ['📝','Önceki soruya dön','Kartlık ve Asistan testlerinde “Önceki” ile geri dönüp yanıtını değiştirebilirsin. Puanın son yanıtına göre hesaplanır.'],
  ['⏱','Geri sayım','Halkadaki topuzu çevir veya “Geri sayım”a dokunup süre seç. Süre dolunca ek süre başlar. Toplam çalışma süren dersin altında görünür.'],
  ['🎄','Yılbaşı özel özeti','30 ve 31 Aralık’ta haftalık özetini aç. Yılın ilk çalışmanı hatırla, son haftana göz at ve 2027 için kendi dilek kartını hazırla.'],
  ...(window.PC?[['🏔','Yeni bilgisayar görünümü','Ana sayfada kocaman bir kış vadisi var. Güneş ve ay gerçek saate göre doğup batar, menü camdan.']]:[]),
  ['📝','Notlar yenilendi','Yazdığın kendiliğinden kaydolur, formüller düzgün görünür. “Kapat ve hatırla” ile kendini sına, notunu tek dokunuşla karta çevir.'],
  ['✨','Studora Asistan','“Programımı hazırla”, “cuma günkü fiziği sil” de, kendisi yapsın. Beğenmezsen tek dokunuşla geri al. Sorularını da çözer.'],
  ...(window.KIS||window.PC?[]:[['📖','Ders Defteri ana sayfada','Alt menüdeki yerini Asistan aldı. Defterin ana sayfada, Çalışma bölümünün en üstünde.']]),
  ['🗓','Haftalık program',window.KIS||window.PC?'Yedi gün yan yana. Dersi tutup başka güne ya da Saatler görünümünde başka saate sürükle.':'Gün görünümünde dersler saat sırasıyla, Hafta görünümünde yedi gün tek ekranda. Boş bir saate dokunup ders ekle, sağa sola kaydırıp gün değiştir.']];
function news(){LSS('studora_seen_ver',VER);const b=$('#st-news');if(b)b.remove();
  openSheet(close=>[h('div',{class:'sh'},[h('span'),h('b',{text:'Yenilikler'}),h('button',{class:'tb b',text:'Tamam',onclick:close})]),
    h('div',{class:'st-nh'},[h('b',{text:'Studora '+VER}),h('small',{class:'mut',text:'Bu güncellemeyle gelenler'})]),
    h('div',{class:'st-nl'},NEWS.map(([e,t,d],i)=>h('div',{class:'st-ni',style:'--i:'+i},[h('em',{art:e}),h('div',{},[h('b',{text:t}),h('span',{text:d})])])))])}
window.stNews=news;
function addAbout(){const pg=$('#p-ayar .in');if(!pg||$('#st-about'))return;
  const out=$('#out');const gl=h('div',{class:'gl',id:'st-about',text:'Hakkında'});
  const grp=h('div',{class:'grp'},[h('button',{type:'button',class:'row',style:'justify-content:space-between',onclick:news},[h('span',{text:'Yenilikler'}),h('span',{class:'st-badge',text:VER})]),
    h('div',{class:'row',style:'justify-content:space-between'},[h('span',{text:'Sürüm'}),h('span',{class:'mut',text:'Studora '+VER})])]);
  if(out){const anc=out.closest('.grp')||out;anc.before(gl,grp)}else pg.append(gl,grp)
  /* en altta destek adresi */
  if(!$('#st-mail')){const m=h('a',{href:'mailto:studoradestek@gmail.com?subject=Studora%20%C3%B6neri%20%2F%20%C5%9Fikayet',text:'studoradestek@gmail.com'});
    pg.append(h('div',{class:'st-mail',id:'st-mail'},[h('span',{text:'Öneri ve şikayetleriniz için:'}),m]))}}

/* ---------- ayar araması ---------- */
function addSearch(){const pg=$('#p-ayar .in');if(!pg||$('#st-q'))return;
  const inp=h('input',{type:'search',id:'st-q',placeholder:'Ayarlarda ara',autocomplete:'off','aria-label':'Ayarlarda ara'});
  const box=h('label',{class:'st-search'},[h('i'),inp]);box.firstChild.innerHTML='<svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4 4"/></svg>';
  const empty=h('div',{class:'empty st-none hide',text:'Eşleşen ayar yok'});
  const lt=pg.querySelector('.lt');(lt||pg.firstChild).after(box);pg.append(empty);
  const norm=s=>s.toLocaleLowerCase('tr').normalize('NFD').replace(/[̀-ͯ]/g,'');
  inp.oninput=()=>{const q=norm(inp.value.trim());let any=false,sec=null;const kids=[...pg.children];
    const secs=[];kids.forEach(k=>{if(k===box||k===lt||k===empty)return;if(k.classList.contains('gl')){sec={gl:k,items:[]};secs.push(sec)}else if(sec)sec.items.push(k)});
    secs.forEach(s=>{const txt=norm(s.gl.textContent+' '+s.items.map(x=>x.textContent).join(' '));const m=!q||txt.includes(q);any=any||m;
      [s.gl,...s.items].forEach(x=>x.classList.toggle('st-hid',!m))});
    kids.forEach(k=>{if(k!==box&&k!==lt&&k!==empty&&!secs.some(s=>s.gl===k||s.items.includes(k)))k.classList.toggle('st-hid',!!q)});
    empty.classList.toggle('hide',any)}}

/* ---------- ana ekranda tek seferlik duyuru ---------- */
function banner(){if(LS('studora_seen_ver')===VER||$('#st-news'))return;const home=$('#p-home .in');if(!home)return;
  if(!window.KIS){   /* telefon: manzaranın altındaki duyuru satırları */
  const x=h('span',{class:'an-x',role:'button',tabindex:'0','aria-label':'Kapat'});x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const off=e=>{e.preventDefault();e.stopPropagation();LSS('studora_seen_ver',VER);b.remove()};x.onclick=off;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')off(e)};
  const ic=h('i',{class:'ib'});ic.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3l1.900 5.100L19 10l-5.100 1.900L12 17l-1.900-5.100L5 10l5.100-1.900zM19 16v4M17 18h4"/></svg>';
  const b=h('div',{class:'an-panel',id:'st-news'},[h('button',{type:'button',class:'row',onclick:news},[ic,h('span',{class:'n'},['Studora güncellendi',h('small',{text:'Yenilikleri gör'})]),x])]);
  $('#an-notes').prepend(b);return}
  const x=h('button',{type:'button',class:'st-nx','aria-label':'Kapat',text:'×',onclick:e=>{e.stopPropagation();LSS('studora_seen_ver',VER);b.remove()}});
  const b=h('div',{class:'st-news',id:'st-news',role:'button',tabindex:'0',onclick:news},[h('em',{art:'✨'}),h('div',{},[h('b',{text:'Studora güncellendi'}),h('small',{text:'Yenilikleri gör'})]),x]);
  const anc=home.querySelector('.grp,.card');anc?anc.before(b):home.prepend(b)}

function all(){addSearch();addLook();addAbout();decorate()}
all();setTimeout(all,1500);setTimeout(banner,1200);
addEventListener('hashchange',()=>{if(location.hash==='#ayar')setTimeout(all,60)});
})();

/* ---------- duvar kağıdı: seçili olan tek satırda, liste dokununca açılır ---------- */
(()=>{const g=$('#wps');if(!g)return;const grp=g.closest('.grp');if(!grp||grp.querySelector('.wp-sum'))return;
  const sw=h('i',{class:'wp-sw'}),nm=h('b'),chev=h('i',{class:'ss-chev'});
  chev.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const sum=h('button',{type:'button',class:'row wp-sum','aria-expanded':'false'},[sw,h('span',{class:'n'},[nm,h('small',{text:'Değiştirmek için dokun'})]),chev]);
  grp.prepend(sum);grp.classList.add('wp-col');
  sum.onclick=()=>{const c=grp.classList.toggle('wp-col');sum.setAttribute('aria-expanded',String(!c))};
  const paint=()=>{const on=g.querySelector('button.on');nm.textContent=on?on.textContent:'Yok';sw.style.background=on?on.style.background:'var(--bg)'};
  new MutationObserver(paint).observe(g,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});paint();
  /* seçim yapılınca liste kapanır */
  g.addEventListener('click',e=>{if(e.target.closest('button'))setTimeout(()=>{grp.classList.add('wp-col');sum.setAttribute('aria-expanded','false')},250)})})();


/* ---------- görünüm: tek satır özet, dokununca açılır ---------- */
(()=>{const go=()=>{const acc=$('#st-acc');if(!acc)return false;const grp=acc.closest('.grp');if(!grp||grp.querySelector('.ap-sum'))return true;
  const sw=h('i',{class:'ap-sw'}),sub=h('small'),chev=h('i',{class:'ss-chev'});
  chev.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
  const sum=h('button',{type:'button',class:'row ap-sum','aria-expanded':'false'},[sw,h('span',{class:'n'},[h('b',{text:'Tema, renk ve yazı tipi'}),sub]),chev]);
  grp.prepend(sum);grp.classList.add('ap-col');
  sum.onclick=()=>{const c=grp.classList.toggle('ap-col');sum.setAttribute('aria-expanded',String(!c))};
  const paint=()=>{const a=acc.querySelector('button.on'),f=grp.querySelector('.st-fseg button.on');
    sw.style.background=a?a.style.getPropertyValue('--c'):'var(--blue)';
    sub.textContent=[a?a.title:'Studora moru',(f?f.textContent:'Studora')+' yazı tipi'].join(' · ')};
  grp.addEventListener('click',()=>setTimeout(paint,60));grp.addEventListener('change',()=>setTimeout(paint,60));addEventListener('studora:tema',paint);paint();return true};
  if(!go()){const t=setInterval(()=>{if(go())clearInterval(t)},300)}})();

/* ayarlarda arama yaparken katlanmış gruplar açık görünür */
(()=>{const t=setInterval(()=>{const q=$('#st-q');if(!q)return;clearInterval(t);q.addEventListener('input',()=>$('#p-ayar').classList.toggle('st-searching',!!q.value.trim()))},300)})();


/* Ayarlar sırası: en çok kullanılanlar üstte — Hedef, Görünüm, Duvar kağıdı, Gizlilik, Haftalık özet, Verilerim, Hesap güvenliği; Yardım ve Hakkında en altta */
(()=>{const ORDER=['YKS tarihi|KPSS tarihi|Hedef tarihi|tarihi','Görünüm','Duvar kağıdı','Gizlilik','Haftalık özet','Verilerim','Hesap güvenliği','Yardım','Hakkında'];
  /* Sıralama bir kez yapılınca sayfa değişmedikçe hiçbir şey okunmaz/taşınmaz. Önceden her 700 ms'de tüm bölümler yeniden
     yerleştiriliyordu (açılıştan sonraki ~30 sn boyunca); bu da her seferinde yüzlerce öğenin stilini yeniden hesaplatıp
     uygulamanın her yerinde (Defter kaymaları dahil) kısa takılmalara yol açıyordu. */
  let last=null;
  const same=inn=>{const c=inn.children;if(!last||c.length!==last.length)return false;for(let i=0;i<c.length;i++)if(c[i]!==last[i])return false;return true};
  const run=()=>{const inn=document.querySelector('#p-ayar .in');if(!inn)return false;if(same(inn))return true;
    const kids=[...inn.children],secs=[];
    kids.forEach((e,i)=>{if(!e.classList.contains('gl'))return;
      const t=e.textContent.trim(),k=ORDER.findIndex(o=>new RegExp('^('+o+')$|'+(o.includes('tarihi')?'tarihi$':'^$')).test(t));if(k<0||getComputedStyle(e).display==='none')return;
      const blk=[e];let j=i+1;while(kids[j]&&!kids[j].classList.contains('gl')&&!kids[j].matches('.grp.mt,.st-none,.st-mail')){blk.push(kids[j]);j++}
      secs.push({k,blk})});
    if(secs.length<6)return false;
    const anchor=kids.find(e=>e.matches('.grp.mt'))||null;
    const want=secs.sort((a,b)=>a.k-b.k).flatMap(s=>s.blk);
    /* zaten doğru sıradaysa dokunma */
    if(want.some((e,i)=>e.nextElementSibling!==(i+1<want.length?want[i+1]:anchor)))want.forEach(e=>inn.insertBefore(e,anchor));
    last=[...inn.children];return true};
  let n=0;const t=setInterval(()=>{run();if(++n>40)clearInterval(t)},700);
  addEventListener('hashchange',()=>{if(location.hash==='#ayar')run()})})();
