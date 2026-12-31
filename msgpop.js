/* Studora: mesaj menüsü (Instagram gibi). Mesaja basılı tut ya da sağ tıkla:
   - mesaj yerinde öne çıkar, arka plan bulanıklaşır
   - üstte hızlı tepkiler ve "+" (tüm emojiler)
   - yanında (geniş ekran) ya da altında (telefon) işlemler: Yanıtla, Kopyala, İlet, Düzenle, Sil (Herkesten / Benden), Vazgeç
   Bu dosya veri yazmaz; işlemleri çağıran sohbet verir. İletme penceresi (msgForward) arkadaşlara ve gruplara gönderir. */
(()=>{
const QR=['❤️','😂','😮','😢','👍','🔥'];
const ICO={
  reply:'<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5A5.5 5.5 0 0 1 20 14.5V20"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 9V5.5A2.5 2.5 0 0 0 12.5 3h-7A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15H9"/>',
  fwd:'<path d="m14 5 7 6-7 6"/><path d="M21 11H10a7 7 0 0 0-7 7v1"/>',
  edit:'<path d="M4 20h4L19.5 8.5a2.1 2.1 0 0 0-4-4L4 16z"/>',
  del:'<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  me:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  all:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>'};
const svg=n=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[n]+'</svg>';
const el=(t,a,k)=>{const e=document.createElement(t);if(a)for(const x in a){if(x==='text')e.textContent=a[x];else if(x==='html')e.innerHTML=a[x];else if(x.startsWith('on'))e[x]=a[x];else e.setAttribute(x,a[x])}(k||[]).forEach(c=>c&&e.append(c));return e};
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const MSD=320;
let cur=null;

function closePop(after){const c=cur;if(!c)return;cur=null;
  removeEventListener('keydown',c.key,true);removeEventListener('hashchange',c.hc);
  c.ov.classList.remove('mp-on');c.clone.style.transform='translate(0,0)';
  setTimeout(()=>{c.ov.remove();c.src.style.visibility='';if(after)after()},still()?0:MSD)}
window.msgPopClose=closePop;

window.msgPop=(src,o)=>{
  if(!src||!src.isConnected)return;if(cur)closePop();
  try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}
  const r=src.getBoundingClientRect(),W=innerWidth,H=innerHeight,M=12,mine=!!o.mine;
  let armed=false;const arm=()=>setTimeout(()=>{armed=true},60);addEventListener('pointerup',arm,{once:true});setTimeout(()=>{armed=true},650);
  const act=f=>e=>{e.stopPropagation();if(!armed)return;f()};
  const ov=el('div',{class:'mp'+(mine?' mp-r':''),role:'dialog','aria-modal':'true','aria-label':'Mesaj işlemleri'});
  const scrim=el('div',{class:'mp-bg'});scrim.onclick=act(()=>closePop());
  /* mesajın kopyası (yerinde) */
  const clone=src.cloneNode(true);clone.removeAttribute('id');
  /* sohbetin kendi stilleri (#chat .msg …) dışarıda geçmediği için görünüm birebir kopyalanır */
  const deep=(a,b)=>{const cs=getComputedStyle(a);let t='';for(let i=0;i<cs.length;i++){const p=cs[i];t+=p+':'+cs.getPropertyValue(p)+';'}b.style.cssText=t;const ac=a.children,bc=b.children;for(let i=0;i<ac.length&&i<bc.length;i++)deep(ac[i],bc[i])};
  try{deep(src,clone)}catch(e){}
  clone.classList.add('mp-msg');
  const msgH=Math.min(r.height,H*.42);
  Object.assign(clone.style,{position:'fixed',left:r.left+'px',top:r.top+'px',width:r.width+'px',height:'auto',maxHeight:msgH+'px',margin:'0',zIndex:'1',overflow:r.height>msgH?'hidden':'visible',pointerEvents:'none',animation:'none',transform:'translate(0,0)',transition:still()?'none':'transform '+MSD+'ms cubic-bezier(.22,.75,.18,1)'});
  clone.querySelectorAll('button').forEach(b=>b.tabIndex=-1);
  /* tepkiler */
  const rb=el('div',{class:'mp-rx',role:'group','aria-label':'Tepki ver'},[...QR.map(e=>{const b=el('button',{type:'button',class:'mp-e'+(o.my===e?' on':''),'aria-label':'Tepki: '+e,text:e});b.onclick=act(()=>closePop(()=>o.react(e)));return b}),
    (()=>{const b=el('button',{type:'button',class:'mp-plus','aria-label':'Tüm emojiler',html:svg('plus')});b.onclick=act(()=>closePop(()=>emojiPick(e=>o.react(e),o.my)));return b})()]);
  /* işlemler */
  const pn=el('div',{class:'mp-pn'});
  const row=(label,ic,f,cls)=>{const b=el('button',{type:'button',class:'mp-i'+(cls?' '+cls:'')},[el('span',{text:label}),el('i',{html:svg(ic)})]);b.onclick=act(f);return b};
  const done=f=>()=>closePop(f);
  function main(){pn.replaceChildren(...[
    o.time?el('div',{class:'mp-t',text:o.time}):null,
    o.reply?row('Yanıtla','reply',done(o.reply)):null,
    o.copy?row('Kopyala','copy',done(()=>copyText(o.copy))):null,
    o.forward?row('İlet','fwd',done(o.forward)):null,
    o.edit?row('Düzenle','edit',done(o.edit)):null,
    row('Sil','del',delView,'red'),
    el('i',{class:'mp-sep'}),
    row('Vazgeç',null,()=>closePop(),'mp-x')].filter(Boolean));
    pn.querySelector('.mp-x i')?.remove()}
  function delView(){pn.replaceChildren(...[
    el('div',{class:'mp-t',text:'Mesajı sil'}),
    o.delAll?row(o.delAllLabel||'Herkesten sil','all',done(o.delAll),'red'):null,
    row('Benden sil','me',done(o.delMe),'red'),
    el('i',{class:'mp-sep'}),
    row('Vazgeç',null,()=>closePop(),'mp-x')].filter(Boolean));
    pn.querySelector('.mp-x i')?.remove();place(false)}
  main();
  ov.append(scrim,clone,rb,pn);ov.style.fontFamily=getComputedStyle(document.body).fontFamily;document.documentElement.append(ov);   /* body dönüşümlü olabilir; katman tüm ekranı kaplasın */src.style.visibility='hidden';
  /* yerleşim: geniş ekranda menü mesajın yanında, telefonda altında; hepsi tek harekette yerine kayar */
  const PW=pn.offsetWidth,rbW=rb.offsetWidth,rbH=rb.offsetHeight,G=8,top0=M+(parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0);
  const side=mine?r.left-M:W-r.right-M,beside=W>=640&&side>=PW+16;
  let ty=0;
  function place(first){const pnH=pn.offsetHeight;let t;
    if(beside)t=Math.min(Math.max(r.top,top0+rbH+G),H-M-Math.max(msgH,pnH));
    else t=Math.min(Math.max(r.top,top0+rbH+G),H-M-pnH-G-msgH);
    t=Math.max(t,top0+rbH+G);ty=t-r.top;
    const rx=mine?Math.min(W-M-rbW,Math.max(M,r.right-rbW)):Math.max(M,Math.min(W-M-rbW,r.left));
    rb.style.left=rx+'px';rb.style.top=(t-rbH-G)+'px';
    let px,py;if(beside){px=mine?r.left-12-PW:r.right+12;py=t}else{px=mine?Math.min(W-M-PW,Math.max(M,r.right-PW)):Math.max(M,Math.min(W-M-PW,r.left));py=t+msgH+G}
    pn.style.left=px+'px';pn.style.top=Math.min(py,H-M-pnH)+'px';
    clone.style.transform='translate(0,'+ty+'px)';
    if(first){rb.style.transformOrigin=(mine?'right':'left')+' bottom';pn.style.transformOrigin=(mine?'right':'left')+' top'}}
  clone.style.transform='translate(0,0)';
  place(true);clone.style.transform='translate(0,0)';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ov.classList.add('mp-on');clone.style.transform='translate(0,'+ty+'px)'}));
  const key=e=>{if(e.key==='Escape'){e.preventDefault();closePop()}};
  const hc=()=>closePop();
  addEventListener('keydown',key,true);addEventListener('hashchange',hc);
  ov.addEventListener('wheel',e=>e.preventDefault(),{passive:false});ov.addEventListener('touchmove',e=>{if(!e.target.closest('.mp-pn'))e.preventDefault()},{passive:false});
  ov.addEventListener('contextmenu',e=>e.preventDefault());
  cur={ov,clone,src,key,hc};
};

function copyText(t){const ok=()=>toast('Kopyalandı');
  try{if(navigator.clipboard&&isSecureContext){navigator.clipboard.writeText(t).then(ok,()=>fallback());return}}catch(e){}
  fallback();
  function fallback(){const a=el('textarea',{style:'position:fixed;top:-100px;opacity:0','aria-hidden':'true'});a.value=t;document.body.append(a);a.select();
    try{document.execCommand('copy');ok()}catch(e){toast('Kopyalanamadı')}a.remove()}}
window.copyText=copyText;

/* ---------- tüm emojiler ---------- */
const CATS=[
 ['Yüzler','😀😃😄😁😆😅🤣😂🙂🙃😉😊😇🥰😍🤩😘😗😚😙😋😛😜🤪😝🤑🤗🤭🤫🤔🤐🤨😐😑😶😏😒🙄😬🤥😌😔😪🤤😴😷🤒🤕🤢🤮🤧🥵🥶🥴😵🤯🤠🥳😎🤓🧐😕😟🙁😮😯😲😳🥺😦😧😨😰😥😢😭😱😖😣😞😓😩😫🥱😤😡😠🤬😈👿💀💩🤡👻👽🤖'],
 ['Eller','👋🤚🖐✋🖖👌🤏✌🤞🤟🤘🤙👈👉👆👇☝👍👎✊👊🤛🤜👏🙌👐🤲🙏✍💅💪🦾🧠👀👁👅👄'],
 ['Kalpler','❤️🧡💛💚💙💜🤎🖤🤍💔❣💕💞💓💗💖💘💝💟💯💢💥💫💦💨💬💭💤'],
 ['Doğa','🐶🐱🐭🐹🐰🦊🐻🐼🐨🐯🦁🐮🐷🐸🐵🙈🙉🙊🐔🐧🐦🐤🦆🦅🦉🦇🐺🐴🦄🐝🦋🐌🐞🐢🐍🦖🐙🦀🐠🐬🐳🦈🌸🌹🌻🌼🌷🌱🌲🌳🌴🌵🍀🍁🍂🌙⭐🌟✨⚡🔥🌈☀🌤⛅🌧⛄❄🌊'],
 ['Yiyecek','🍏🍎🍐🍊🍋🍌🍉🍇🍓🍒🍑🥭🍍🥥🥝🍅🥑🥦🌽🥕🥐🍞🧀🥚🍳🥞🍗🍖🍔🍟🍕🌭🥪🌮🌯🥗🍝🍜🍣🍤🍩🍪🎂🍰🧁🍫🍬🍭🍿☕🍵🥤🧃'],
 ['Aktivite','⚽🏀🏈⚾🎾🏐🎱🏓🏸🥊🎯🎮🎲🧩🎨🎬🎤🎧🎵🎶🎹🥁🎸🏆🥇🥈🥉🏅🎉🎊🎈🎁🚀✈🚗🏠⛺🌍'],
 ['Okul','📚📖📝✏🖊📌📎📏📐🗂📅📆⏰⏳⌛💡🔍🔑🔒💻📱⌨🖥📷📸🎓🧪🔬🧮💰💎🔔📢✅☑✔❌❓❗⚠🆗🆒🔝'],
];
const CH=new Map();const okE=e=>{if(CH.has(e))return CH.get(e);const v=!/\u200d/.test(e)&&new TextEncoder().encode(e).length<=8;CH.set(e,v);return v};
const split=s=>{try{return [...new Intl.Segmenter('tr',{granularity:'grapheme'}).segment(s)].map(x=>x.segment)}catch(e){return Array.from(s.matchAll(/\p{Extended_Pictographic}\uFE0F?/gu),m=>m[0])}};
const RK='stu.emo.recent';
const recent=()=>{try{return JSON.parse(localStorage.getItem(RK)||'[]').filter(okE).slice(0,16)}catch(e){return []}};
const remember=e=>{try{localStorage.setItem(RK,JSON.stringify([e,...recent().filter(x=>x!==e)].slice(0,16)))}catch(x){}};
function emojiPick(cb,my){
  openSheet(close=>{
    const pick=e=>{remember(e);close();setTimeout(()=>cb(e),200)};
    const grid=list=>el('div',{class:'ep-g'},list.filter(okE).map(e=>{const b=el('button',{type:'button',class:'ep-e'+(e===my?' on':''),text:e,'aria-label':e});b.onclick=()=>pick(e);return b}));
    const secs=[],tabs=el('div',{class:'ep-tabs',role:'tablist'});
    const rc=recent();if(rc.length)secs.push(['Son kullanılanlar',rc]);
    CATS.forEach(([n,s])=>secs.push([n,split(s)]));
    const body=el('div',{class:'ep-b'});
    secs.forEach(([n,l],i)=>{const sec=el('section',{class:'ep-s'},[el('div',{class:'ep-h',text:n}),grid(l)]);body.append(sec);
      const t=el('button',{type:'button',class:'ep-t'+(i?'':' on'),text:n});t.onclick=()=>{body.scrollTo({top:sec.offsetTop-body.offsetTop,behavior:still()?'auto':'smooth'})};tabs.append(t)});
    body.addEventListener('scroll',()=>{const y=body.scrollTop+8;let k=0;[...body.children].forEach((s,i)=>{if(s.offsetTop-body.offsetTop<=y)k=i});tabs.querySelectorAll('.ep-t').forEach((t,i)=>t.classList.toggle('on',i===k))},{passive:true});
    const hd=el('div',{class:'sh'},[el('span'),el('b',{text:'Tepki seç'}),(()=>{const b=el('button',{type:'button',class:'tb b',text:'Kapat'});b.onclick=close;return b})()]);
    return [hd,tabs,body]})}
window.emojiPick=emojiPick;

/* ---------- İlet: arkadaşlara ve gruplara ---------- */
window.msgForward=m=>{
  const body={from:me(),text:String(m.text||'').slice(0,500),t:stamp(),exp:EXP(),...(m.image?{image:m.image}:{})};
  openSheet(close=>{
    const row=(av,title,ref)=>{const b=el('button',{type:'button',class:'qc',text:'Gönder'});
      b.onclick=async()=>{b.disabled=true;try{await T(ref().add({...body,t:stamp()}));b.textContent='Gönderildi';b.classList.add('ok')}catch(e){b.disabled=false;toast('Gönderilemedi ('+(e.code||e.message)+')')}};
      return el('div',{class:'shr-row'},[el('span',{class:'shr-av'},[av]),el('span',{class:'shr-n'},[el('b',{text:title})]),b])};
    const fs=friends().filter(o=>!FR.blk[o]),gs=FR.groups||[];
    const rows=[...fs.map(o=>row(avatar(o,38,false),nameOf(o),()=>link(o).collection('msgs'))),...gs.map(g=>row(typeof groupPic==='function'?groupPic(g,38):el('span'),g.name||'Grup',()=>db.collection('groups').doc(g.id).collection('msgs')))];
    const pv=el('div',{class:'fw-pv'},[m.image&&safeImg(m.image)?el('img',{src:safeImg(m.image),alt:''}):null,m.text?el('span',{text:typeof shareId==='function'&&shareId(m.text)?'Gönderi':m.text}):null]);
    return [el('div',{class:'sh'},[el('span'),el('b',{text:'İlet'}),(()=>{const b=el('button',{type:'button',class:'tb b',text:'Bitti'});b.onclick=close;return b})()]),pv,
      rows.length?el('div',{class:'grp'},rows):el('div',{class:'empty',text:'İletmek için önce bir arkadaş eklemelisin.'})]})};
})();

/* mesaj kutuları (textarea.fin-auto): yazdıkça büyür (en fazla 5 satır), gönderince küçülür */
(()=>{const grow=t=>{if(!t.offsetWidth){t.style.height='';return}   /* sayfası gizliyken ölçü 0 çıkıyor, kutu yazının yarısını kesecek kadar basık kalıyordu */
    t.style.height='auto';t.style.height=Math.min(t.scrollHeight,132)+'px';t.style.overflowY=t.scrollHeight>132?'auto':'hidden'};
  const D=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value');
  const hook=t=>{if(t._grow)return;t._grow=1;Object.defineProperty(t,'value',{configurable:true,get(){return D.get.call(this)},set(v){D.set.call(this,v);grow(this)}});t.addEventListener('input',()=>grow(t));grow(t);
    /* sayfa açılınca ve telefon döndürülünce satır sayısı değişir: yeniden ölç */
    let en=t.offsetWidth;if(window.ResizeObserver)new ResizeObserver(()=>{const w=t.offsetWidth;if(w!==en){en=w;grow(t)}}).observe(t)};
  /* iki kutu var (sohbet ve oda) ve ikisi de sayfayla gelir: bütün belgeyi sürekli izlemeye gerek yok */
  const scan=()=>document.querySelectorAll('textarea.fin-auto').forEach(hook);
  if(window.__dcl||document.readyState==='complete')scan();else document.addEventListener('DOMContentLoaded',scan,{once:true})})();
