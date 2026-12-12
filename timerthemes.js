/* Studora: kronometre temaları (Orman, Kış, Gökyüzü). Seçim S.swt içinde saklanır. */
(()=>{
const THEMES=[['k','Klasik'],['o','🌲 Orman'],['w','❄️ Kış'],['g','☁️ Gökyüzü']];
const rnd=(a,b)=>a+Math.random()*(b-a);
const pine=(c,snow)=>'<svg viewBox="0 0 40 70" aria-hidden="true"><rect x="18" y="54" width="4" height="14" fill="#6b4423"/><path d="M20 3L33 28H7zM20 18L36 44H4zM20 32L39 58H1z" fill="'+c+'"/>'+(snow?'<path d="M20 3L25 13Q20 11 15 13zM20 18L27.5 31Q20 28.5 12.5 31zM20 32L30 49Q20 45 10 49z" fill="#fff"/>':'')+'</svg>';
const round=c=>'<svg viewBox="0 0 40 70" aria-hidden="true"><rect x="18" y="40" width="4" height="26" fill="#6b4423"/><circle cx="20" cy="22" r="17" fill="'+c+'"/><circle cx="10" cy="34" r="11" fill="'+c+'"/><circle cx="30" cy="34" r="11" fill="'+c+'"/></svg>';
const cloud='<svg viewBox="0 0 64 30" aria-hidden="true"><path d="M16 28a9 9 0 010-18 13 13 0 0124-3 10 10 0 0111 8 10 10 0 012 13z" fill="#fff"/></svg>';
const tree=(x,h,svg,cls)=>'<div class="sw-tr '+(cls||'')+'" style="left:'+x+'%;height:'+h+'px">'+svg+'</div>';
const parts=(n,chars,cls,sz,dur)=>Array.from({length:n},(_,i)=>'<i class="sw-p '+cls+'" style="left:'+rnd(1,97).toFixed(1)+'%;font-size:'+rnd(sz[0],sz[1]).toFixed(0)+'px;animation-duration:'+rnd(dur[0],dur[1]).toFixed(1)+'s;animation-delay:-'+rnd(0,dur[1]).toFixed(1)+'s">'+chars[i%chars.length]+'</i>').join('');
const night=()=>{const h=new Date().getHours();return h>=19||h<6};
function scene(t){
  if(t==='o')return '<div class="sw-bg"><div class="sw-sunray"></div>'+
    '<div class="sw-gr b"></div>'+tree(10,70,pine('#2f7d3e'))+tree(22,52,round('#4aa35a'))+tree(80,76,pine('#276b36'))+tree(91,54,round('#55b068'))+
    '<div class="sw-gr"></div>'+tree(3,58,round('#3c9150'),'f')+tree(96,62,pine('#2f7d3e'),'f')+
    '<div class="sw-grow" id="sw-grow">'+pine('#3fae5b')+'</div>'+parts(16,['🍃','🍂','🍁','🍃'],'lf',[12,20],[7,13])+'</div>';
  if(t==='w')return '<div class="sw-bg"><div class="sw-gr b"></div>'+tree(9,72,pine('#2c6b5c',1))+tree(21,50,pine('#357a68',1))+tree(82,78,pine('#2c6b5c',1))+tree(93,52,pine('#357a68',1))+
    '<div class="sw-gr"></div><i class="sw-sm">⛄</i>'+parts(26,['❄','❅','•','❄'],'sn',[9,18],[6,12])+'</div>';
  if(t==='g'){const n=night();return '<div class="sw-bg'+(n?' nt':'')+'">'+(n?'<div class="sw-stars"></div><i class="sw-moon">🌙</i>':'<div class="sw-sun"></div>')+
    [0,1,2,3].map(i=>'<div class="sw-cl" style="top:'+(10+i*18)+'%;width:'+(70+i*14)+'px;opacity:'+(n?.35:.92)+';animation-duration:'+(38+i*14)+'s;animation-delay:-'+(i*11)+'s">'+cloud+'</div>').join('')+
    '<i class="sw-pl">✈️</i><div class="sw-gr b"></div></div>'}
  return '';
}
let card=null,mounted=null;
function setup(){
  if(card)return true;
  const c=document.getElementById('clock');if(!c||!c.parentNode)return false;
  card=c.parentNode;
  const chips=h('div',{class:'cdt-chips',id:'sw-chips'},THEMES.map(([id,n])=>h('button',{type:'button','data-t':id,text:n,onclick:()=>{if(!S)return;S.swt=id;save();swt()}})));
  card.before(h('div',{class:'ey',style:'text-align:center;margin:2px 0 0',text:'🎨 Kronometre teması'}),chips);
  return true;
}
function swt(){
  if(!S||!setup())return;
  const t=THEMES.some(x=>x[0]===S.swt)?S.swt:'k';
  document.querySelectorAll('#sw-chips button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  const key=t+(t==='g'?(night()?'n':'d'):'');
  if(mounted!==key){
    const old=card.querySelector(':scope>.sw-bg');if(old)old.remove();
    card.classList.toggle('swc',t!=='k');
    if(t==='k')card.removeAttribute('data-t');else{card.dataset.t=t;card.insertAdjacentHTML('afterbegin',scene(t))}
    mounted=key;
  }
  const running=!!S.run&&!S.pa;card.classList.toggle('run',running);
  const gr=document.getElementById('sw-grow');
  if(gr){const min=S.run?((S.pa||Date.now())-S.run)/60000:0;gr.style.setProperty('--g',(0.3+0.7*Math.min(1,min/25)).toFixed(3))}
}
{const c0=clock;clock=function(){c0();try{swt()}catch(e){}}}
try{swt()}catch(e){}
})();
