/* Studora: Arkadaşlar
   Sade kişi listesi: arama, tek satırda toplanmış istekler, arkadaşların (alfabetik). Satırda yalnızca fotoğraf, ad ve "Mesaj"
   vardır; süre, seri gibi sayılar burada yazmaz. Kişiye dokununca normal profili açılır (profile.js); arkadaşlıktan çıkarma da
   oradaki ⋯ menüsündedir.
   İstekler (#istekler): "Ecem + 3 diğer" satırına dokununca açılan sayfa; gelenlerde Kabul et / Reddet, altında gönderdiklerin.
   Satırdaki nokta, açıp bakmadığın istek olduğunu gösterir (cihazda tutulur).
   Arama kutusu iki iş yapar: arkadaşlarında arar; yazılan ad listede yoksa altında "İstek gönder" satırı çıkar. Enter istek göndermez.
   Veri friends.js'ten gelir (FR.links, FR.prof). frDraw() buradaki arkCiz()'i çağırır; sayfa her çağrıda baştan kurulmaz,
   yalnızca değişen yer yerinde yazılır. İstek gönderme (frAdd) ve geri çekme (frCancel) friends.js'tedir. */
(()=>{
const page=$('#p-arkadas'),kok=$('#fr-list'),iPage=$('#p-istekler'),iKok=$('#fr-ist');if(!page||!kok||!iPage||!iKok)return;
PG.push('istekler');DEEP.push('istekler');
const IK={
 ara:'M11 18.500a7.500 7.500 0 1 0 0-15 7.500 7.500 0 0 0 0 15ZM20.500 20.500 16.400 16.400',
 sil:'M7 7l10 10M17 7 7 17',ok:'M9 5.500 15.500 12 9 18.500',arti:'M12 5.500v13M5.500 12h13',
 bag:'M10 14a4.500 4.500 0 0 0 6.400 0l3-3A4.500 4.500 0 0 0 13 4.600l-1.200 1.200M14 10a4.500 4.500 0 0 0-6.400 0l-3 3a4.500 4.500 0 0 0 6.400 6.400l1.200-1.200',
 kisi:'M9 11.200a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400ZM2.500 19.500c.4-3.300 3-5.300 6.500-5.300s6.100 2 6.500 5.300M15.500 4.100a3.700 3.700 0 0 1 0 6.800M18 14.700c2 .7 3.200 2.300 3.500 4.800'
};
const ik=k=>{const e=h('i',{class:'ark-i','aria-hidden':'true'});e.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+IK[k]+'"/></svg>';return e};
const dg=(c,t,f,p)=>h('button',{type:'button',class:c,...(t?{text:t}:{}),onclick:f,...p});
/* yalnızca değişen yazıyı yaz: adların içindeki rozet işaretleri verified.js'te çizime döndüğü için DOM'dan değil _t'den bakılır */
const yaz=(e,t)=>{if(e._t!==t){e._t=t;e.textContent=t}},etiket=(e,t)=>{if(e._a!==t){e._a=t;e.setAttribute('aria-label',t)}};
const kucuk=t=>String(t||'').toLocaleLowerCase('tr'),duzAd=o=>(FR.prof[o]||{}).name||dec(o);
/* fotoğrafı olmayanların harf rengi: hesap adından çıkar, hep aynı kalır */
const RENK=['#ff8fa6','#ffb45e','#5ad1bb','#74abff','#b8a0ff','#f093d6','#ff9670','#66cdec'];
const renk=o=>{let x=2166136261;for(const c of o)x=Math.imul(x^c.charCodeAt(0),16777619);return RENK[(x^x>>>15)>>>0&7]};

/* ---------- iskelet ---------- */
const ara=h('input',{id:'fr-name',type:'text',inputmode:'search',enterkeyhint:'search',placeholder:'Ara veya kullanıcı adıyla ekle','aria-label':'Arkadaşlarında ara veya kullanıcı adı yaz',autocapitalize:'none',autocomplete:'off',autocorrect:'off',spellcheck:'false',maxlength:'30'});
const temiz=dg('ark-x','',()=>{ara.value='';arkCiz(true);ara.focus()},{'aria-label':'Aramayı temizle',hidden:''});temiz.append(ik('sil'));
const hata=h('p',{class:'ark-not',role:'alert',hidden:''}),yok=h('p',{class:'ark-not',hidden:''});
const bolum=ad=>{const b=h('h2'),l=h('div',{class:'ark-l'});return Object.assign(h('section',{hidden:'','aria-label':ad},[b,l]),{b,l})};
const liste=bolum('Arkadaşların'),araGelen=bolum('Gelen istekler'),araGiden=bolum('Gönderdiğin istekler');   /* son ikisi yalnızca ararken */
const kutuBos=(b,p,...k)=>h('div',{class:'ark-bos',hidden:''},[h('span',{},ik('kisi')),h('h2',{text:b}),h('p',{text:p}),...k]);
const iskeletYap=()=>h('div',{class:'ark-yuk','aria-hidden':'true',hidden:''},Array.from({length:5},()=>h('div',{class:'ark-r'},[h('span',{class:'ark-av'}),h('span',{class:'ark-ad'},[h('b'),h('small')])])));
/* istekler tek satırda */
const grAv=h('span',{class:'ark-av'}),grAd=h('span'),grN=h('span'),grNk=h('i',{class:'ark-nk'});
const grup=h('button',{type:'button',class:'ark-r ark-ac ark-gr',hidden:'',onclick:()=>go('istekler')},[grAv,h('span',{class:'ark-ad'},[h('b',{text:'Arkadaşlık istekleri'}),h('small',{},[grAd,grN])]),grNk,ik('ok')]);
/* listede olmayan bir kullanıcı adı yazılınca */
const ekAd=h('b'),ekD=dg('ark-d ana','İstek gönder',async()=>{const n=ara.value;if(ekD.disabled)return;ekD.disabled=true;try{if(await frAdd(n)&&ara.value===n)ara.value=''}finally{ekD.disabled=false;arkCiz(true)}});
const ekle=h('div',{class:'ark-r ark-ek',hidden:''},[h('span',{class:'ark-av yv'},ik('arti')),h('span',{class:'ark-ad'},[ekAd,h('small',{text:'Arkadaş olarak ekle'})]),ekD]);
const davet=h('button',{type:'button',class:'ark-r ark-ac ark-dv',onclick:()=>go('davet')},[h('span',{class:'ark-av yv'},ik('bag')),h('span',{class:'ark-ad'},[h('b',{text:'Arkadaşını davet et'}),h('small',{text:'İkiniz de 700 SP kazanırsınız'})])]);
const bos=kutuBos('Henüz arkadaşın yok','Arkadaşının kullanıcı adını yukarıya yaz ya da ona davet bağlantını gönder.',dg('ark-d ana','Arkadaşını davet et',()=>go('davet'))),iskelet=iskeletYap();
const gizli=h('p',{class:'ark-gizli',text:'Arkadaşların profilinde toplam süreni, serini, ders ilerlemeni ve rekorlarını görür.'});
kok.className='ark';kok.append(h('h1',{class:'lt',text:'Arkadaşlar'}),h('div',{class:'ark-ara'},[ik('ara'),ara,temiz]),hata,grup,araGelen,ekle,liste,yok,iskelet,bos,araGiden,davet,gizli);
/* istekler sayfası */
const gelen=bolum('Gelen istekler'),giden=bolum('Gönderdiklerin'),iBos=kutuBos('Bekleyen istek yok','Sana gelen arkadaşlık istekleri burada görünür.'),iIsk=iskeletYap(),iHata=h('p',{class:'ark-not',role:'alert',hidden:''});
gelen.b.hidden=true;yaz(giden.b,'Gönderdiklerin');
iKok.className='ark';iKok.append(h('h1',{class:'lt',text:'Arkadaşlık istekleri'}),iHata,gelen,giden,iIsk,iBos);
ara.oninput=()=>arkCiz(true);
ara.onkeydown=e=>{if(e.key==='Enter')ara.blur();else if(e.key==='Escape'&&ara.value){ara.value='';arkCiz(true)}};

/* ---------- satırlar ---------- */
/* avatara dokununca çıkan "kuşandıkları" bildirimi burada kapalı: dokunuş profili açar */
function resim(e,o,b=54){const q=spEqOf(o)||{},k=[o,b,duzAd(o),((FR.prof[o]||{}).photo||'').length,q.frame,q.theme].join('|');if(e._k===k)return;e._k=k;
  const a=avatar(o,b,false);a.style.setProperty('--k',renk(o));delete a.dataset.sp;a.removeAttribute('title');e.replaceChildren(a)}
const SATIR=new Map();
function satir(tur,o){const av=h('span',{class:'ark-av'}),ad=h('b'),alt=h('small');
  /* düğme sonucu beklerken satır ikinci dokunuşu almaz; sonuç canlı dinleyiciden gelir */
  const yap=f=>async()=>{if(L.dataset.is)return;L.dataset.is='1';try{await f()}catch(e){toast('İşlem yapılamadı')}finally{delete L.dataset.is}};
  const d=tur==='gelen'?[dg('ark-d ana','Kabul et',yap(()=>link(o).update({ok:true}).then(()=>toast(duzAd(o)+' artık arkadaşın')))),dg('ark-d','Reddet',yap(()=>link(o).delete()))]
    :tur==='giden'?[dg('ark-d','Geri çek',yap(()=>frCancel(o)))]:[dg('ark-d','Mesaj',()=>openChat(o))];
  const ac=h('button',{type:'button',class:'ark-ac',onclick:()=>profileSheet(o)},[av,h('span',{class:'ark-ad'},[ad,alt])]),L=h('div',{class:'ark-r'},[ac,...d]);
  return {L,ciz(){const a=duzAd(o);resim(av,o);yaz(ad,nameOf(o));yaz(alt,tur==='giden'?'Yanıt bekleniyor':(FR.prof[o]||{}).name?'@'+dec(o):'');
    etiket(ac,a+' profili');d.forEach(x=>etiket(x,a+': '+x.textContent))}}}
function diz(kap,tur,l,yer=''){const e=l.map(o=>{const a=yer+tur+':'+o;let k=SATIR.get(a);if(!k)SATIR.set(a,k=satir(tur,o));k.ciz();return k.L});
  const eski=[...kap.children];if(eski.length!==e.length||e.some((x,i)=>x!==eski[i]))kap.replaceChildren(...e)}
/* kabul edince, reddedince, yeni istek gelince satırlar yeni yerine kayar */
function kay(kap,is){const l=()=>[...kap.querySelectorAll('h2,.ark-r')].filter(x=>x.offsetParent),y=new Map(l().map(x=>[x,x.getBoundingClientRect().top]));is();
  for(const x of l()){const a=y.get(x),b=x.getBoundingClientRect().top;if(a==null)studoraMotion.play(x,[{opacity:0},{opacity:1}],{duration:260});else if(Math.abs(a-b)>.5)studoraMotion.play(x,[{transform:'translateY('+(a-b)+'px)'},{transform:'none'}],{duration:300})}}

/* ---------- istek satırı: üst üste iki fotoğraf, ilk istek ve kaç kişi daha ---------- */
const gorAd=()=>'ark_gor.'+me(),gorulen=()=>{try{return JSON.parse(localStorage.getItem(gorAd()))||[]}catch(e){return[]}};
const goruldu=l=>{const j=JSON.stringify(l);try{if(localStorage.getItem(gorAd())!==j)localStorage.setItem(gorAd(),j)}catch(e){}};
function grupCiz(gl,gd){const l=(gl.length?gl:gd).slice(0,2);if(!l.length)return;
  if(grAv.childElementCount!==l.length)grAv.replaceChildren(...l.map(()=>h('span')));grAv.classList.toggle('cift',l.length>1);
  l.forEach((o,i)=>resim(grAv.children[i],o,l.length>1?36:54));
  yaz(grAd,gl.length?duzAd(gl[0]):gd.length+' istek gönderdin');yaz(grN,gl.length>1?'+ '+(gl.length-1)+' diğer':'');
  const g=gorulen(),yeni=gl.some(o=>!g.includes(o));grNk.hidden=!yeni;etiket(grup,'Arkadaşlık istekleri, '+(gl.length?gl.length+' bekleyen istek'+(yeni?', yeni var':''):gd.length+' istek gönderdin'))}

/* ---------- çizim ---------- */
const gorunur=p=>!p.classList.contains('hide');let sonL=null,sonQ='',sonI=null;
window.arkCiz=function(zorla){const a1=gorunur(page),a2=gorunur(iPage);if(!S||!auth.currentUser||(!zorla&&!a1&&!a2))return;
  const ben=me(),ada=(a,b)=>duzAd(a).localeCompare(duzAd(b),'tr'),hazir=!!(FR.hazir||FR.links.length||FR.err);
  const fs=friends().sort(ada),gl=FR.links.filter(l=>!l.ok&&l.from!==ben).map(other),gd=FR.links.filter(l=>!l.ok&&l.from===ben).map(other).sort(ada);
  for(const k of [...SATIR.keys()]){const o=k.slice(k.indexOf(':')+1);if(!FR.links.some(l=>other(l)===o))SATIR.delete(k)}
  if(a2)goruldu(gl);
  if(a1||zorla)listeCiz(ben,fs,gl,gd,hazir,a1);
  if(a2||zorla)istekCiz(gl,gd,hazir,a2)};
function listeCiz(ben,fs,gl,gd,hazir,acik){
  const q=kucuk(ara.value.trim().replace(/^@/,'')),uy=o=>kucuk(duzAd(o)).includes(q)||kucuk(dec(o)).includes(q);
  const f1=q?fs.filter(uy):fs,g1=q?gl.filter(uy):[],g2=q?gd.filter(uy):[],hic=!g1.length&&!f1.length&&!g2.length;
  /* yazılan ad kimseye ait değilse ekleme satırı çıkar */
  const n=q?norm(q):'',tamAd=!!q&&valid(n),varMi=o=>dec(o)===n,yeni=tamAd&&!varMi(ben)&&![...fs,...gl,...gd].some(varMi);
  const is=()=>{
    temiz.hidden=!ara.value;hata.hidden=!FR.err;yaz(hata,FR.err||'');
    grup.hidden=!!q||!(gl.length||gd.length);grupCiz(gl,gd);
    diz(araGelen.l,'gelen',g1,'ara');diz(liste.l,'ark',f1);diz(araGiden.l,'giden',g2,'ara');
    araGelen.hidden=!g1.length;liste.hidden=!f1.length;araGiden.hidden=!g2.length;liste.b.hidden=!!q;
    yaz(araGelen.b,'Arkadaşlık istekleri');yaz(liste.b,fs.length+' arkadaş');yaz(araGiden.b,'Gönderdiğin istekler');
    ekle.hidden=!yeni;if(yeni)yaz(ekAd,'@'+n);
    yok.hidden=!(q&&hic&&!yeni);yaz(yok,tamAd&&varMi(ben)?'Bu senin kullanıcı adın.':'Sonuç yok. Yeni birini eklemek için kullanıcı adını tam yaz.');
    iskelet.hidden=hazir||!!q;bos.hidden=!!q||!hazir||!!fs.length||!!FR.err;davet.hidden=!!q||!fs.length;gizli.hidden=!!q||!hazir};
  const anahtar=[g1,f1,g2].map(l=>l.join()).join('|')+'|'+!(gl.length||gd.length),canli=!RM&&acik&&sonL!==null&&sonL!==anahtar&&sonQ===q;
  canli?kay(kok,is):is();sonL=hazir?anahtar:null;sonQ=q}
function istekCiz(gl,gd,hazir,acik){
  const is=()=>{diz(gelen.l,'gelen',gl);diz(giden.l,'giden',gd);gelen.hidden=!gl.length;giden.hidden=!gd.length;
    iHata.hidden=!FR.err;yaz(iHata,FR.err||'');iIsk.hidden=hazir;iBos.hidden=!hazir||!!FR.err||!!(gl.length||gd.length)};
  const anahtar=gl.join()+'|'+gd.join(),canli=!RM&&acik&&sonI!==null&&sonI!==anahtar;canli?kay(iKok,is):is();sonI=hazir?anahtar:null}

/* ---------- gidip gelme: profilden, sohbetten ya da isteklerden dönünce sayfa bırakıldığı yerde ve aynı aramayla açılır ---------- */
const SAYFA={arkadas:page,istekler:iPage},yerler={},DONUS={arkadas:/^(profil|sohbet|istekler)$/,istekler:/^profil$/};let geldi='';
for(const k in SAYFA)SAYFA[k].addEventListener('scroll',()=>{if(location.hash==='#'+k)yerler[k]=SAYFA[k].scrollTop},{passive:true});
addEventListener('hashchange',e=>{const k=location.hash.slice(1),p=SAYFA[k];if(!p)return;const eski=(e.oldURL||'').split('#')[1]||'',donus=DONUS[k].test(eski);
  if(!donus){yerler[k]=0;if(k==='arkadas')ara.value='';else geldi=eski}
  sonL=sonI=null;arkCiz(true);if(donus&&yerler[k])p.scrollTop=yerler[k]});
/* üstteki geri oku: listeden gelindiyse geçmişte geri gider, bildirimden gelindiyse listeyi açar */
$('#ist-geri').onclick=()=>{if(geldi==='arkadas'){window.__duoDir=-1;history.back()}else go('arkadas')};
try{arkCiz()}catch(e){}
})();
