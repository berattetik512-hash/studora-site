/* Studora: Ders Defteri ders seçici (sayaçtakiyle aynı tasarım: TYT/AYT sekmesi + ders karoları).
   Eski kaydırmalı şerit (#chips) gizlenir; seçim yine onun düğmelerine tıklayarak yapılır. Firestore okuma/yazma yok. */
(()=>{
const ch=document.getElementById('chips');if(!ch)return;
const cur=h('div',{class:'dsel-cur',role:'button',tabindex:'0'},[h('i',{class:'dsel-dot'}),h('div',{},[h('small',{text:'Ders seç'}),h('b')]),h('em'),h('i',{class:'ss-chev'})]);
cur.lastChild.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';
const tabs=h('div',{class:'dsel-tabs',role:'tablist'}),grid=h('div',{class:'dsel-grid',role:'listbox','aria-label':'Ders seç'});
const box=h('section',{class:'card dsel-box kt-sel ss-col','aria-label':'Ders seçimi'},[cur,tabs,grid]);
ch.before(box);ch.style.display='none';
let tab=null,open=false,lastTab='',lastKey='';
const short=n=>{const w=n.replace(/[^A-Za-zÇĞİÖŞÜçğıöşü0-9 -]/g,'').split(/[\s-]+/).filter(Boolean);return w.length>1&&/^\d$/.test(w[1])?w[0].slice(0,2)+w[1]:(w[0]||'').slice(0,2)};
function read(){const out=[];let g='';[...ch.children].forEach(c=>{
  if(c.classList.contains('cg')){g=c.textContent;return}
  if(c.classList.contains('kt-add'))return out.push({g,add:1,id:'+',n:'Ders ekle',p:'',c:'var(--blue)'});
  const sm=c.querySelector('small');
  out.push({g,id:c.dataset.sid,n:[...c.childNodes].filter(x=>x.nodeType===3).map(x=>x.textContent).join(''),p:sm?sm.textContent:'',on:c.classList.contains('on'),c:c.style.getPropertyValue('--sc')})});
  return out}
function setOpen(o){open=o;box.classList.toggle('ss-col',!o);cur.setAttribute('aria-expanded',String(o));if(o){lastTab=lastKey='';paint(true)}}
function pick(x){const el=x.add?ch.querySelector('.kt-add'):ch.querySelector('[data-sid="'+x.id+'"]');if(el)el.click();if(!x.add)setTimeout(()=>setOpen(false),380)}
function ripple(t,e){if(RM)return;const r=t.getBoundingClientRect(),d=Math.max(r.width,r.height)*2,o=h('span',{class:'dsel-rp'});
  o.style.cssText='width:'+d+'px;height:'+d+'px;left:'+((e.clientX||r.left+r.width/2)-r.left-d/2)+'px;top:'+((e.clientY||r.top+r.height/2)-r.top-d/2)+'px';t.append(o);setTimeout(()=>o.remove(),600)}
function paint(anim){
  const its=read();if(!its.length)return;const me=its.find(x=>x.on)||its[0],groups=[...new Set(its.map(x=>x.g))];
  if(!tab||!groups.includes(tab))tab=me.g;
  box.style.setProperty('--sc',me.c);
  const label=(me.g==='Diğer'?'':me.g+' · ')+me.n;if(cur.querySelector('b').textContent!==label)cur.querySelector('b').textContent=label;
  cur.querySelector('em').textContent=me.p==='+'?'':me.p;
  if(!open)return;
  const tk=groups.join('|')+'#'+tab;
  if(tk!==lastTab){
    const labels=groups.join('|');
    if(tabs.dataset.groups!==labels){
      tabs.dataset.groups=labels;
      tabs.replaceChildren(...groups.map(g=>h('button',{type:'button',role:'tab',text:g,
        onclick:()=>{if(tab!==g){tab=g;paint(true)}}})),h('i',{class:'dsel-th'}));
    }
    tabs.querySelectorAll('button').forEach((b,i)=>{
      const on=groups[i]===tab;
      b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on));
    });
    requestAnimationFrame(()=>{
      const on=tabs.querySelector('.on'),th=tabs.querySelector('.dsel-th');
      if(on&&th&&on.offsetWidth){th.style.width=on.offsetWidth+'px';th.style.transform='translateX('+on.offsetLeft+'px)'}
    });
  }
  const list=its.filter(x=>x.g===tab),key=list.map(x=>x.id+':'+x.p+':'+!!x.on).join(),newTab=tk!==lastTab;
  if(key===lastKey&&!newTab)return;lastKey=key;lastTab=tk;
  grid.replaceChildren(...list.map((x,i)=>{
    const t=h('button',{type:'button',role:'option','aria-selected':String(!!x.on),class:'dsel-t'+(x.on?' on':'')+(x.add?' dsel-add':''),style:'--c:'+x.c+';--i:'+i,onclick:e=>{ripple(t,e);pick(x)}},
      [h('span',{class:'dsel-ab',text:x.add?'+':short(x.n)}),h('span',{class:'dsel-n',text:x.n}),h('small',{text:x.add?'kendi dersin':x.p==='+'?'konu ekle':x.p+' bitti'}),h('i',{class:'dsel-ck'})]);
    return t}));
  if(newTab&&anim)studoraMotion.reveal(grid)}
cur.onclick=()=>setOpen(!open);
cur.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();cur.click()}};
new MutationObserver(()=>paint(false)).observe(ch,{childList:true});
/* seçici her gelişte kapalı ve seçili dersin sekmesinde açılır. Konular ⇄ Sorular arasında bu sıfırlama Konular ekrandan
   çıktıktan sonra (yan tarafta beklerken) yapılır; dönüşte sayfa hazırdır, ekranda bir şey kıpırdamaz */
addEventListener('hashchange',e=>{const n=location.hash,o=e.oldURL||'',run=()=>{tab=null;setOpen(false);paint(false)};
  if(n==='#konu'){if(!/#soru$/.test(o))run();return}
  if(n==='#soru')(window.requestIdleCallback||(f=>setTimeout(f,350)))(run,{timeout:1500})});
paint(false);
})();
