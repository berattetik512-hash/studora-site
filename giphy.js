/* GIF ve sticker (Giphy). Sohbet, grup, akış ve yorumlarda kullanılır.
   Gönderilen şey yalnızca bir bağlantıdır: https://media.giphy.com/media/<id>/200.gif (sticker ise sonuna ?ct=s eklenir). */
const GIF_API='https://api.giphy.com/v1/';
const gifKey=()=>(typeof window.GIPHY_KEY==='string'?window.GIPHY_KEY.trim():'');
/* Önbellek: aynı arama/öne çıkanlar 30 dk boyunca tekrar sorulmaz (Giphy saatlik limitini korur) */
const GIF_TTL=30*60*1000,GIF_MEM=new Map();
const gifCGet=k=>{const m=GIF_MEM.get(k);if(m&&Date.now()-m.t<GIF_TTL)return m.d;
  try{const o=JSON.parse(localStorage.getItem('gifc.'+k)||'null');if(o&&Date.now()-o.t<GIF_TTL){GIF_MEM.set(k,o);return o.d}}catch(e){}return null};
const gifCSet=(k,d)=>{const o={t:Date.now(),d};GIF_MEM.set(k,o);
  try{Object.keys(localStorage).filter(x=>x.startsWith('gifc.')&&x!=='gifc.'+k).forEach(x=>{try{if(Date.now()-JSON.parse(localStorage.getItem(x)).t>=GIF_TTL)localStorage.removeItem(x)}catch(e){localStorage.removeItem(x)}});localStorage.setItem('gifc.'+k,JSON.stringify(o))}catch(e){}};
const gifUrl=(id,sticker)=>'https://media.giphy.com/media/'+id+'/200.gif'+(sticker?'?ct=s':'');
(()=>{const s=document.createElement('style');s.textContent='#p-sohbet .msg.stk[data-u]{background:none!important;backdrop-filter:none;-webkit-backdrop-filter:none;padding:2px 4px}#p-sohbet .msg.stk img{max-height:180px}#p-sohbet .msg.stk small{text-shadow:0 1px 4px #000;color:#fff}.gf-tabs{display:flex;gap:6px;margin:4px 0 10px}.gf-tabs button{flex:1;padding:9px 0;border-radius:10px;font-weight:700;background:var(--fill);color:var(--ink)}.gf-tabs button.on{background:var(--blue);color:#fff}.gf-box{max-height:52vh;overflow:auto;-webkit-overflow-scrolling:touch;margin-top:10px}.gf-grid{column-count:3;column-gap:6px}.gf-grid button{display:block;width:100%;margin:0 0 6px;padding:0;border-radius:10px;overflow:hidden;break-inside:avoid;background:var(--fill)}.gf-grid img{display:block;width:100%;height:auto}.gf-pw{text-align:center;font-size:11px;opacity:.6;margin-top:8px}.gf-btn{font-weight:800;font-size:13px;letter-spacing:.3px}';document.head.append(s)})();

/* Son kullanılanlar (yalnızca bu cihazda) */
const gifRec=()=>{try{return JSON.parse(localStorage.getItem('gifrec')||'[]')}catch(e){return[]}};
const gifRecAdd=x=>{try{const l=gifRec().filter(y=>!(y.id===x.id&&y.s===x.s));l.unshift(x);localStorage.setItem('gifrec',JSON.stringify(l.slice(0,30)))}catch(e){}};
const GF_TAGS=['Tebrikler','Alkış','Kahkaha','Uykum var','Çalışıyorum','Yorgunum','Mutlu','Şok','Teşekkürler','Tamam','Hayır','Sarıl','Dans','Kalp'];

function gifPicker(onPick){
  if(!gifKey())return toast('GIF için Giphy anahtarı eklenmemiş (config.js)');
  openSheet(close=>{
    let type='gifs',seq=0,timer=0,off=0,more=true,busy=false,mode='trend',items=[];
    const cols=[0,1,2].map(()=>h('div',{class:'gf-col'})),hgt=[0,0,0];
    const grid=h('div',{class:'gf-grid2'},cols),foot=h('div',{class:'gf-foot'}),
      box=h('div',{class:'gf-box2'},[grid,foot]);
    const q=h('input',{class:'gf-q',type:'search',placeholder:'GIPHY’de ara',autocomplete:'off',enterkeyhint:'search',maxlength:'40','aria-label':'GIF ara'}),
      clr=h('button',{type:'button',class:'gf-x','aria-label':'Aramayı temizle',text:'×',onclick:()=>{q.value='';clr.hidden=true;setMode(gifRec().some(r=>r.s===(type==='stickers'))?'rec':'trend');q.focus()}});clr.hidden=true;
    const srch=h('div',{class:'gf-sr'},[h('i',{class:'gf-mg'}),q,clr]);
    const tg=h('button',{type:'button',class:'on',text:'GIF',onclick:()=>sw('gifs')}),ts=h('button',{type:'button',text:'Sticker',onclick:()=>sw('stickers')});
    const seg=h('div',{class:'gf-seg'},[h('i',{class:'gf-ind'}),tg,ts]);
    const chips=h('div',{class:'gf-chips'});
    function drawChips(){const hasRec=gifRec().some(r=>r.s===(type==='stickers'));
      const mk=(t,on,fn,cls)=>h('button',{type:'button',class:'gf-chip'+(on?' on':'')+(cls?' '+cls:''),text:t,onclick:fn});
      chips.replaceChildren(...(hasRec?[mk('🕘 Son',mode==='rec',()=>{q.value='';clr.hidden=true;setMode('rec')},'rec')]:[]),mk('🔥 Trend',mode==='trend',()=>{q.value='';clr.hidden=true;setMode('trend')}),
        ...GF_TAGS.map(t=>mk(t,mode==='search'&&q.value.trim().toLowerCase()===t.toLowerCase(),()=>{q.value=t;clr.hidden=false;setMode('search')})))}
    const reset=()=>{cols.forEach(c=>c.replaceChildren());hgt.fill(0);items=[];off=0;more=true};
    const skel=()=>{reset();[150,110,190,130,170,120,160,140,115].forEach((hh,i)=>{const c=i%3;cols[c].append(h('div',{class:'gf-sk',style:'height:'+hh+'px;animation-delay:'+(i*60)+'ms'}));hgt[c]+=hh})};
    const note=(t,sub)=>{reset();foot.replaceChildren(h('div',{class:'gf-empty'},[h('b',{text:t}),sub?h('small',{text:sub}):'']))};
    function place(list){
      if(grid.querySelector('.gf-sk'))reset();
      list.forEach(x=>{const w=+x.w||200,hh=+x.h||200,r=hh/w;let c=hgt.indexOf(Math.min(...hgt));hgt[c]+=r*100+6;
        const img=h('img',{src:'https://media.giphy.com/media/'+x.id+'/200w.gif',alt:x.t||'GIF',loading:'lazy',decoding:'async',draggable:'false'});
        const b=h('button',{type:'button',class:'gf-it'+(type==='stickers'?' gf-s':''),style:'aspect-ratio:'+w+'/'+hh,title:x.t||'','aria-label':x.t||'GIF'},img);
        img.onload=()=>b.classList.add('ok');img.onerror=()=>b.remove();
        b.onclick=()=>{b.classList.add('pick');gifRecAdd({id:x.id,s:type==='stickers',w,h:hh,t:x.t||''});setTimeout(()=>{close();onPick(gifUrl(x.id,type==='stickers'))},RM?0:160)};
        cols[c].append(b)});items.push(...list)}
    async function load(first){
      if(busy&&!first)return;const my=first?++seq:seq,term=q.value.trim();
      if(mode==='rec'){reset();foot.replaceChildren();const l=gifRec().filter(r=>r.s===(type==='stickers'));more=false;if(!l.length)return note('Henüz bir şey göndermedin');place(l);foot.replaceChildren(h('div',{class:'gf-end',text:'Son kullandıkların yalnızca bu cihazda tutulur'}));return}
      if(first){skel();foot.replaceChildren()}else{if(!more)return;foot.replaceChildren(h('i',{class:'gf-spin'}))}
      busy=true;
      try{
        const ck=type+'|'+term.toLowerCase()+'|'+off;let got=gifCGet(ck);
        if(!got){const u=GIF_API+type+'/'+(term?'search':'trending')+'?api_key='+encodeURIComponent(gifKey())+'&limit=30&offset='+off+'&rating=pg&lang=tr'+(term?'&q='+encodeURIComponent(term):'');
          const r=await T(fetch(u),8000);if(!r.ok)throw Error('http '+r.status);const j=await r.json();
          got=(j.data||[]).filter(x=>x&&/^[A-Za-z0-9_-]+$/.test(x.id||'')).map(x=>{const f=(x.images&&x.images.fixed_width)||{};return{id:x.id,t:(x.title||'').replace(/\s+GIF.*$/i,'').slice(0,60),w:f.width,h:f.height}});
          gifCSet(ck,got)}
        if(my!==seq)return;
        if(first&&!got.length)return note('Sonuç bulunamadı','Başka bir kelime dene ya da kategorilerden birini seç.');
        const seen=new Set(items.map(x=>x.id));place(got.filter(x=>!seen.has(x.id)));off+=30;more=got.length>=30&&off<150;
        foot.replaceChildren(more?'':h('div',{class:'gf-end',text:'Hepsi bu kadar ✨'}));
        if(first)box.scrollTop=0;
      }catch(e){if(my===seq){if(first)note(e.message==='timeout'?'Bağlantı zaman aşımına uğradı':'GIF’ler yüklenemedi','Biraz sonra tekrar dene.');else foot.replaceChildren(h('button',{type:'button',class:'gf-retry',text:'Tekrar dene',onclick:()=>load(false)}))}}
      finally{if(my===seq)busy=false}
    }
    function setMode(m){mode=m;drawChips();load(true)}
    function sw(t){if(type===t)return;type=t;tg.classList.toggle('on',t==='gifs');ts.classList.toggle('on',t==='stickers');seg.classList.toggle('r',t==='stickers');
      q.placeholder=t==='gifs'?'GIPHY’de ara':'Sticker ara';box.classList.toggle('gf-sm',t==='stickers');
      if(mode==='rec'&&!gifRec().some(r=>r.s===(t==='stickers')))mode='trend';setMode(q.value.trim()?'search':mode)}
    q.oninput=()=>{clr.hidden=!q.value;clearTimeout(timer);timer=setTimeout(()=>setMode(q.value.trim()?'search':'trend'),450)};
    q.onkeydown=e=>{if(e.key==='Enter'){clearTimeout(timer);q.blur();setMode(q.value.trim()?'search':'trend')}};
    box.addEventListener('scroll',()=>{if(mode!=='rec'&&box.scrollTop+box.clientHeight>box.scrollHeight-300)load(false)},{passive:true});
    mode=gifRec().some(r=>!r.s)?'rec':'trend';drawChips();load(true);
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:close}),h('b',{text:'GIF ve Sticker'}),h('span',{style:'width:48px'})]),
      h('div',{class:'gf-wrap'},[seg,srch,chips,box,h('div',{class:'gf-pw'},[h('span',{text:'Powered by'}),h('b',{text:'GIPHY'})])])];
  });
}

/* Düğmeler, sayfa yardımcıları ($, h) tanımlandıktan sonra eklenir */
function gifInit(){
/* sohbet (bireysel ve grup): görsel düğmesinin yanına GIF düğmesi */
{const b=h('button',{class:'qc gf-btn',id:'chat-gif-btn',type:'button','aria-label':'GIF veya sticker gönder',text:'GIF'});
 b.onclick=()=>{if(!FR.with&&!FR.groupWith)return;gifPicker(async url=>{
   try{await T(msgs().add({from:me(),text:'',image:url,t:stamp(),exp:EXP()}))}catch(e){toast('Gönderilemedi ('+(e.code||e.message)+')')}})};
 const g=$('#chat-go');if(g)g.before(b)}

/* akış: gönderiye GIF ekle (publishPost window.GIFSEL değerini okur) */
window.GIFSEL='';
{const send=$('#post-send'),file=$('#post-file'),prev=$('#post-preview');
 if(send&&file&&prev){
  const b=h('button',{class:'qc gf-btn',type:'button',text:'GIF','aria-label':'GIF veya sticker ekle'});
  const draw=()=>{prev.replaceChildren();if(!window.GIFSEL)return;
    prev.append(h('div',{style:'position:relative;display:inline-block'},[h('img',{src:window.GIFSEL,alt:'GIF',style:'max-height:140px;border-radius:10px;display:block'}),
      h('button',{type:'button','aria-label':'Kaldır',text:'✕',style:'position:absolute;top:4px;right:4px;width:26px;height:26px;border-radius:13px;background:#000a;color:#fff',onclick:()=>{window.GIFSEL='';draw()}})]))};
  b.onclick=()=>gifPicker(url=>{window.GIFSEL=url;file.value='';draw()});
  file.addEventListener('change',()=>{if(file.files[0])window.GIFSEL=''});
  send.before(b);window.gifPostDraw=draw}}

}
if(!window.__dcl)document.addEventListener('DOMContentLoaded',gifInit);else gifInit();
