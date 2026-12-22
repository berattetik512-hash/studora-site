/* Telefon ve tabletteki kış kartları. Bilgisayarda yerine kis.js çalışır. */
(()=>{
if(window.KIS)return;
const home=document.querySelector('#p-home'),cards=[home.querySelector('.td'),home.querySelector('#cdh')?.parentElement];
if(cards.some(c=>!c))return;
const clock=()=>{
 const hour=new Date().getHours();
 home.classList.toggle('winter-day',hour>=7&&hour<19);
};
clock();setInterval(clock,60000);
cards[1].insertAdjacentHTML('beforeend','<i class="winter-layer winter-orb" aria-hidden="true"></i>');
function layer(c,d,s){c.insertAdjacentHTML('beforeend','<svg aria-hidden="true" focusable="false" class="winter-layer" style="--d:'+d+'" viewBox="0 0 500 220" preserveAspectRatio="none">'+s+'</svg>')}
const trees=(x,y,n)=>Array.from({length:n},(_,i)=>'<path fill="var(--fir,#33216f)" transform="translate('+(x+i*14)+' '+(y+Math.sin(i*7)*5)+') scale('+(0.5+(i*7%9)/10)+')" d="M0 0L-10 0L-5 -10L-9 -10L-4 -18L-6 -18L0 -33L6 -18L4 -18L9 -10L5 -10L10 0Z"/>').join('');
layer(cards[1],.65,'<path fill="var(--ridge)" opacity=".65" d="M0 170L60 148L145 178L280 139L350 150L500 80V220H0Z"/>');
layer(cards[1],1,'<path fill="var(--ridge)" d="M0 184L132 166L205 175L358 100L395 115L459 84L500 107V220H0Z"/><path fill="var(--ice)" d="M232 162L358 100L395 115L355 108L374 129L349 113L309 141L319 128ZM310 160L459 84L500 107L457 94L482 123L449 104L417 130L426 115Z"/><path fill="var(--fir)" opacity=".57" d="M0 170Q150 205 290 180L380 152L405 160L500 130V220H0Z"/>'+trees(395,166,9)+trees(48,195,5));
cards.forEach((c,i)=>{layer(c,1.5,(i?'':trees(49,194,4))+'<path fill="var(--snow,#ae84f3)" d="M0 186Q120 170 206 195T500 163V220H0Z"/><path fill="var(--ice,#d8bcff)" d="M0 175Q160 218 282 191T500 188V220H0Z"/><path fill="var(--snow,#b797f9)" d="M0 188Q220 211 360 190T500 197V220H0Z"/>');

});
const motion=matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
let frame=0;
function move(x,y){
 cancelAnimationFrame(frame);
 frame=requestAnimationFrame(()=>cards.forEach(c=>{
 c.style.setProperty('--winter-x',x+'px');c.style.setProperty('--winter-y',y+'px');
 }));
}
for(const c of cards){
 c.addEventListener('pointermove',e=>{
 if(!motion.matches||e.pointerType!=='mouse')return;
 const r=c.getBoundingClientRect();
 move(((e.clientX-r.left)/r.width-.5)*8,((e.clientY-r.top)/r.height-.5)*5);
 },{passive:true});
 c.addEventListener('pointerleave',()=>move(0,0));
}
cards[0].classList.add('winter-today');
cards[1].classList.add('winter-count');
})();
