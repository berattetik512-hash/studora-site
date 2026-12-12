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

function gifPicker(onPick){
  if(!gifKey())return toast('GIF için Giphy anahtarı eklenmemiş (config.js)');
  openSheet(close=>{
    let type='gifs',seq=0,timer=0;
    const grid=h('div',{class:'gf-grid'}),box=h('div',{class:'gf-box'},grid),
      q=h('input',{class:'fin',placeholder:'GIF ara…',autocomplete:'off',maxlength:'40',style:'width:100%;box-sizing:border-box'}),
      tg=h('button',{class:'on',text:'GIF',onclick:()=>sw('gifs')}),ts=h('button',{text:'Sticker',onclick:()=>sw('stickers')});
    const note=t=>box.replaceChildren(h('div',{class:'empty',text:t}));
    const load=async()=>{
      const my=++seq,term=q.value.trim();note('Yükleniyor…');
      try{
        const ck=type+'|'+term.toLowerCase();let items=gifCGet(ck);
        if(!items){const u=GIF_API+type+'/'+(term?'search':'trending')+'?api_key='+encodeURIComponent(gifKey())+'&limit=30&rating=pg&lang=tr'+(term?'&q='+encodeURIComponent(term):'');
        const r=await T(fetch(u),8000);if(!r.ok)throw Error('http '+r.status);
        const j=await r.json();
        items=(j.data||[]).filter(x=>x&&/^[A-Za-z0-9_-]+$/.test(x.id||'')).map(x=>({id:x.id,title:x.title||'',images:{fixed_width:{width:(x.images&&x.images.fixed_width||{}).width,height:(x.images&&x.images.fixed_width||{}).height}}}));
        gifCSet(ck,items)}
        if(my!==seq)return;
        if(!items.length)return note('Sonuç bulunamadı');
        grid.replaceChildren(...items.map(x=>{
          const f=(x.images&&(x.images.fixed_width||x.images.original))||{},w=+f.width||200,hh=+f.height||200;
          const img=h('img',{src:'https://media.giphy.com/media/'+x.id+'/200w.gif',alt:x.title||'GIF',loading:'lazy',style:'aspect-ratio:'+w+'/'+hh});
          return h('button',{type:'button','aria-label':x.title||'GIF',onclick:()=>{close();onPick(gifUrl(x.id,type==='stickers'))}},img)}));
        box.replaceChildren(grid);box.scrollTop=0;
      }catch(e){if(my===seq)note(e.message==='timeout'?'Bağlantı zaman aşımına uğradı':'Yüklenemedi. Giphy anahtarını kontrol et.')}
    };
    function sw(t){type=t;tg.classList.toggle('on',t==='gifs');ts.classList.toggle('on',t==='stickers');q.placeholder=t==='gifs'?'GIF ara…':'Sticker ara…';load()}
    q.oninput=()=>{clearTimeout(timer);timer=setTimeout(load,450)};
    load();
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:close}),h('b',{text:'GIF ve Sticker'}),h('span',{style:'width:48px'})]),
      h('div',{class:'gf-tabs'},[tg,ts]),q,box,h('div',{class:'gf-pw',text:'Powered by GIPHY'})];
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
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',gifInit);else gifInit();
