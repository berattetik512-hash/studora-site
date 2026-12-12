/* Studora: kronometre temaları (Orman, Kar). Seçim S.swt içinde saklanır. */
(()=>{
const THEMES=[['k','Klasik'],['o','🌲 Orman'],['w','❄️ Kar']];
/* sabit tohumlu rastgele: sahne her açılışta aynı görünür */
let seed=7;const R=(a,b)=>a+(seed=seed*16807%2147483647)/2147483647*(b-a);
const n1=v=>v.toFixed(1);
const svg=(vb,body,cls,par)=>'<svg class="'+cls+'" viewBox="'+vb+'" preserveAspectRatio="'+(par||'xMidYMax slice')+'" aria-hidden="true">'+body+'</svg>';
const pine=(x,y,s,c,snow)=>{const tier=(t,w,b)=>'M'+n1(x)+' '+n1(y-s*t)+'L'+n1(x+s*w)+' '+n1(y-s*b)+'Q'+n1(x)+' '+n1(y-s*(b+.09))+' '+n1(x-s*w)+' '+n1(y-s*b)+'Z';
  return '<path fill="'+c+'" d="'+tier(1,.2,.62)+tier(.8,.27,.36)+tier(.58,.34,.08)+'M'+n1(x-s*.035)+' '+n1(y-s*.12)+'h'+n1(s*.07)+'V'+n1(y+2)+'h'+n1(-s*.07)+'Z"/>'+(snow?'<path fill="'+snow+'" d="'+tier(1,.11,.8)+tier(.8,.13,.6)+tier(.58,.15,.37)+'"/>':'')};
const row=(y,a,b,step,c,snow)=>{let o='';for(let x=-10;x<920;x+=step*R(.7,1.3))o+=pine(x,y+R(-6,6),R(a,b),c,snow);return o};
const hill=(y,c)=>'<path fill="'+c+'" d="M0 '+y+'Q150 '+(y-34)+' 320 '+(y-6)+'T620 '+(y-10)+'T900 '+(y-14)+'V360H0Z"/>';
const dots=(n,cls,sz,dur)=>Array.from({length:n},()=>'<i class="'+cls+'" style="left:'+n1(R(1,98))+'%;--s:'+n1(R(...sz))+'px;--y:'+n1(R(30,88))+'%;--x:'+n1(R(-40,40))+'px;animation-duration:'+n1(R(...dur))+'s;animation-delay:-'+n1(R(0,dur[1]))+'s"></i>').join('');

function forest(){seed=7;
  return svg('0 0 900 360',
    '<path fill="#6fa596" opacity=".75" d="M0 270L120 170L210 232L330 150L450 240L590 165L700 228L800 160L900 225V360H0Z"/>'+
    row(272,40,66,19,'#4c8a72')+hill(278,'#4c8a72')+'<rect y="246" width="900" height="34" fill="url(#mist)"/>'+
    row(306,54,90,30,'#2c6b4c')+hill(310,'#2c6b4c')+hill(330,'#1d5136')+
    pine(286,348,128,'#143d2a')+pine(322,352,76,'#1a4a31')+pine(586,352,92,'#1a4a31')+pine(622,348,142,'#143d2a')+
    row(372,60,120,120,'#0f3022')+hill(350,'#123826')+
    '<defs><linearGradient id="mist" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".6" stop-color="#eafff0" stop-opacity=".45"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>','sw-land')+
    '<div class="sw-rays"></div><div class="sw-grow" id="sw-grow">'+svg('-45 0 90 104',pine(0,100,100,'#55c46f'),'','xMidYMax meet')+'</div>'+
    dots(9,'sw-leaf',[7,12],[9,16])+dots(14,'sw-fly',[3,5],[4,9]);
}
function winter(){seed=11;
  const peak=(x,y,w)=>'<path fill="#8fb0da" d="M'+(x-w)+' 300L'+x+' '+y+'L'+(x+w)+' 300Z"/><path fill="#f4f9ff" d="M'+x+' '+y+'l'+n1(w*.3)+' '+n1((300-y)*.3)+'l'+n1(-w*.13)+' -7l'+n1(-w*.13)+' 12l'+n1(-w*.14)+' -11l'+n1(-w*.2)+' 8Z"/>';
  const cabin='<g transform="translate(516 270)"><path fill="#6d4a3a" d="M6 26h64v38H6z"/><path fill="#4d3228" d="M52 2h9v20h-9z"/><path fill="#59392d" d="M0 30L38 4L76 30Z"/><path fill="#fff" d="M-3 31L38 1L79 31L69 30L38 9L8 30Z"/><path fill="#ffd36b" class="sw-lit" d="M15 37h16v14H15zM45 37h16v14H45z"/><path stroke="#6d4a3a" stroke-width="2" d="M23 37v14M53 37v14"/></g>';
  const man='<g transform="translate(355 318)"><g fill="#fff"><circle cy="10" r="15"/><circle cy="-11" r="10"/></g><path stroke="#e0485a" stroke-width="5" d="M-8 -3h16M5 -2l4 12"/><path fill="#27354f" d="M-8 -20h16v3H-8zM-5 -30h10v11H-5z"/><g fill="#27354f"><circle cx="-4" cy="-13" r="1.4"/><circle cx="3" cy="-13" r="1.4"/></g><path fill="#ff9436" d="M0 -10l11 2l-11 2Z"/></g>';
  return '<div class="sw-aur"></div>'+svg('0 0 900 360',
    peak(170,160,150)+peak(420,185,130)+peak(690,150,170)+
    row(282,30,54,17,'#5d82b0','#dbe9fa')+hill(286,'#c3d8f0')+
    row(304,46,82,66,'#2f5578','#f4f9ff')+hill(312,'#dfecfb')+cabin+
    pine(284,338,112,'#1f4466','#fff')+pine(622,340,124,'#1f4466','#fff')+pine(650,346,70,'#2a5277','#fff')+
    hill(344,'#f7fbff')+man,'sw-land')+
    '<i class="sw-puff" style="animation-delay:0s"></i><i class="sw-puff" style="animation-delay:-1.6s"></i><i class="sw-puff" style="animation-delay:-3.2s"></i>'+
    dots(26,'sw-sn',[2,4],[11,18])+dots(20,'sw-sn',[4,6],[7,11])+dots(8,'sw-sn near',[8,11],[5,7]);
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
  const t=THEMES.some(x=>x[0]===S.swt)?S.swt:'k';   /* eski "gökyüzü" seçimi Klasik'e döner */
  document.querySelectorAll('#sw-chips button').forEach(b=>b.classList.toggle('on',b.dataset.t===t));
  if(mounted!==t){
    const old=card.querySelector(':scope>.sw-bg');if(old)old.remove();
    card.classList.toggle('swc',t!=='k');
    if(t==='k')card.removeAttribute('data-t');else{card.dataset.t=t;card.insertAdjacentHTML('afterbegin','<div class="sw-bg">'+(t==='o'?forest():winter())+'</div>')}
    mounted=t;
  }
  card.classList.toggle('run',!!S.run&&!S.pa);
  const gr=document.getElementById('sw-grow');
  if(gr){const min=S.run?((S.pa||Date.now())-S.run)/60000:0;gr.style.setProperty('--g',(0.3+0.7*Math.min(1,min/25)).toFixed(3))}
}
{const c0=clock;clock=function(){c0();try{swt()}catch(e){}}}
try{swt()}catch(e){}
})();
