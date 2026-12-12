/* Studora: Envanter. Aldığın ürünler gruplara ayrılır; gruplar yana kaydırılır.
   İlk grup "Seviye": 5-100. seviyelerde açılan profil çerçeveleri. */
(()=>{
const CATS=[['lv','⭐','Seviye'],['frame','🖼️','Çerçeve'],['theme','🎨','Tema'],['badge','🏷️','Rozet'],['title','🎖️','Unvan'],['chat','💬','Balon']];
const tp=document.createElement('template');
tp.innerHTML='<div class="pg hide" id="p-envanter"><div class="nb"><button class="bk" data-g="home"><i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa</button><span class="nt">Envanter</span></div><div class="in"><h1 class="lt">Envanter</h1><div id="iv-me"></div><div class="iv-tabs" id="iv-tabs"><i class="iv-pill"></i></div><div class="iv-pager" id="iv-pager"></div></div></div>';
$('#app .nav').before(tp.content.firstChild);PG.push('envanter');DEEP.push('envanter');
const rw=document.createElement('template');
rw.innerHTML='<button class="row" data-g="envanter"><i class="ib" style="--c:#0a84ff">'+svg('grid')+'</i><span class="n">Envanter<small>Çerçeve, tema, rozet ve daha fazlası</small></span><i class="ch">'+svg('chev')+'</i></button>';
const sp=$('#p-home .in .row[data-g="sp"]');if(sp)sp.after(rw.content.firstChild);

const tabs=$('#iv-tabs'),pager=$('#iv-pager'),pill=tabs.querySelector('.iv-pill'),btns=[],panes=[];
let act=-1;
CATS.forEach(([k,e,l],i)=>{
  const b=h('button',{type:'button',text:e+' '+l,onclick:()=>pager.scrollTo({left:i*pager.clientWidth,behavior:'smooth'})});
  tabs.append(b);btns.push(b);
  const p=h('div',{class:'iv-pane','data-k':k});pager.append(p);panes.push(p);
});

/* kaydırma ilerlemesine göre: hap göstergesi iki sekme arasında akar, komşu gruplar hafifçe küçülüp solar */
function sync(){
  const w=pager.clientWidth;if(!w)return;
  const p=Math.max(0,Math.min(CATS.length-1,pager.scrollLeft/w)),i0=Math.floor(p),i1=Math.min(CATS.length-1,i0+1),f=p-i0,b0=btns[i0],b1=btns[i1];
  pill.style.width=(b0.offsetWidth+(b1.offsetWidth-b0.offsetWidth)*f)+'px';
  pill.style.transform='translateX('+(b0.offsetLeft+(b1.offsetLeft-b0.offsetLeft)*f)+'px)';
  panes.forEach((pn,i)=>{const d=Math.min(1,Math.abs(i-p));pn.style.opacity=String(1-d*.6);pn.style.transform='scale('+(1-d*.06)+')'});
  const a=Math.round(p);
  if(a!==act){act=a;btns.forEach((b,i)=>b.classList.toggle('on',i===a));fit();
    tabs.scrollTo({left:Math.max(0,btns[a].offsetLeft-(tabs.clientWidth-btns[a].offsetWidth)/2),behavior:'smooth'})}
}
function fit(){if(act>=0&&panes[act])pager.style.height=panes[act].offsetHeight+'px'}
pager.addEventListener('scroll',sync,{passive:true});
if(window.ResizeObserver){const ro=new ResizeObserver(()=>{fit();sync()});panes.forEach(p=>ro.observe(p));ro.observe(pager)}
addEventListener('resize',()=>{act=-1;sync()});

/* ürün kartı */
const owned=id=>!!SPX.inv[id];
function preview(it,locked){
  const pv=h('div',{class:'sp-pv',style:(it.k==='theme'||it.k==='chat')?'background:'+it.v:'background:var(--fill)'});
  if(it.k==='frame'){const a=h('span',{class:'av',style:'width:44px;height:44px;font-size:18px'},h('b',{text:([...((FR.prof[me()]||{}).name||dec(me()))][0]||'A').toLocaleUpperCase('tr')}));spFrame(a,it,44);pv.append(a)}
  else pv.textContent=it.e;
  if(locked)pv.append(h('span',{class:'iv-lk',text:'🔒'}));
  return pv;
}
function card(it,lvl){
  const locked=it.lv&&lvl<it.lv,on=SPX.eq[it.k]===it.id;
  return h('div',{class:'sp-it iv-it'+(on?' own':'')+(locked?' lk':'')},[preview(it,locked),h('b',{text:it.n}),
    h('small',{text:locked?'Seviye '+it.lv+' gerekir':it.d}),
    h('button',{type:'button',class:'sp-b'+(locked||on?' g':''),...(locked?{disabled:''}:{}),text:locked?'Kilitli':on?'Çıkar':'Kuşan',onclick:()=>spEquip(it)})]);
}
function draw(){
  if(!S||typeof xpSummary!=='function')return;
  const lvl=xpSummary().level,eq=SPX.eq||{},names=['frame','badge','title','chat','theme'].map(k=>spCat(eq[k])?spCat(eq[k]).n:'').filter(Boolean);
  $('#iv-me').replaceChildren(h('div',{class:'card iv-me'},[avatar(me(),64,false,true),h('div',{class:'n'},[h('b',{text:nameOf(me())}),h('small',{text:'Seviye '+lvl+(names.length?' · '+names.join(' · '):' · henüz bir şey kuşanmadın')})])]));
  CATS.forEach(([k],i)=>{
    const p=panes[i];
    if(k==='lv'){
      const nx=SP_LVF.find(x=>x.lv>lvl);
      p.replaceChildren(h('div',{class:'iv-lv',text:nx?'Seviyen '+lvl+'. Sıradaki çerçeve: Seviye '+nx.lv+' ('+nx.n+').':'Tüm seviye çerçevelerini açtın 🎉'}),h('div',{class:'sp-grid'},SP_LVF.map(it=>card(it,lvl))));
    }else{
      const items=SP_CAT.filter(x=>x.k===k&&owned(x.id)).map(x=>spCat(x.id));
      p.replaceChildren(items.length?h('div',{class:'sp-grid'},items.map(it=>card(it,lvl))):h('div',{class:'empty'},[h('div',{text:'Bu grupta henüz ürünün yok.'}),h('button',{type:'button',class:'qc',style:'margin-top:12px',text:'SP Mağazası’na git',onclick:()=>{SPX.tab='s';go('sp')}})]));
    }
  });
  fit();sync();
}
const sd=spDraw;spDraw=function(){sd.apply(this,arguments);try{if(curP==='envanter')draw()}catch(e){console.warn('Envanter',e)}};
addEventListener('hashchange',()=>{if(location.hash==='#envanter'){spInit();act=-1;draw();requestAnimationFrame(()=>{act=-1;sync()})}});
})();
