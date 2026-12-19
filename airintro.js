/* Studora Airlines tanıtımı.
   Yalnızca Airlines yayınlanmadan önce (19 Aralık 2026, 22:53 UTC) açılmış hesaplara, bir kez gösterilir.
   Yeni kayıtlar görmez. Görüldü bilgisi hem hesapta (S.airIntro) hem cihazda tutulur. */
(()=>{
'use strict';
const LAUNCH=Date.parse('2026-12-19T22:53:14Z');
const RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
const uid=()=>{try{return auth.currentUser.email.split('@')[0]}catch(e){return ''}};
const key=()=>'studora_airintro_'+uid();
function seen(){
  try{if(localStorage.getItem(key()))return true}catch(e){}
  try{return !!S.airIntro}catch(e){return false}
}
function mark(){
  try{localStorage.setItem(key(),'1')}catch(e){}
  try{if(S&&!S.airIntro){S.airIntro=1;save()}}catch(e){}
}
function eligible(){
  const u=typeof auth!=='undefined'&&auth&&auth.currentUser;
  if(!u||!u.metadata||typeof S==='undefined'||!S)return false;
  const made=Date.parse(u.metadata.creationTime);
  return isFinite(made)&&made<LAUNCH
}
const css=`
#ai-x{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:20px;background:#05060899;backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);font-family:"Instrument Sans Variable","Instrument Sans",system-ui,sans-serif;color:#f4f5f8;opacity:0;transition:opacity .45s ease}
#ai-x.in{opacity:1}
#ai-x .ai-card{width:min(100%,400px);max-height:calc(100dvh - 40px);overflow:auto;background:#0c0d10;border:1px solid #ffffff1c;border-radius:28px;box-shadow:0 30px 90px #000a;transform:translateY(18px) scale(.97);transition:transform .45s cubic-bezier(.2,.8,.2,1)}
#ai-x.in .ai-card{transform:none}
#ai-x.out{opacity:0}#ai-x.out .ai-card{transform:translateY(10px) scale(.98)}
#ai-x .ai-sky{position:relative;height:150px;border-radius:27px 27px 0 0;overflow:hidden;background:radial-gradient(ellipse 80% 90% at 50% 120%,#ffbf4824,transparent 70%),#08090b}
#ai-x .ai-sky svg{position:absolute;inset:0;width:100%;height:100%}
#ai-x .ai-body{padding:4px 24px 24px}
#ai-x .ai-kick{display:inline-block;font-size:11.5px;font-weight:700;letter-spacing:.12em;color:#ffbf48;margin:2px 0 8px}
#ai-x h2{margin:0;font-size:27px;line-height:1.1;font-weight:700;letter-spacing:-.025em}
#ai-x .ai-lead{margin:9px 0 18px;color:#b5b8c0;font-size:15px;line-height:1.45}
#ai-x ul{list-style:none;margin:0 0 22px;padding:0;display:grid;gap:14px}
#ai-x li{display:grid;grid-template-columns:38px 1fr;gap:12px;align-items:start}
#ai-x li i{width:38px;height:38px;border-radius:12px;display:grid;place-items:center;background:#ffbf4814;color:#ffbf48}
#ai-x li svg{width:20px;height:20px}
#ai-x li b{display:block;font-size:15px;font-weight:650;margin-bottom:2px}
#ai-x li span{display:block;font-size:13.5px;line-height:1.4;color:#9a9ea8}
#ai-x .ai-card:focus{outline:none}
#ai-x button{font:inherit;-webkit-tap-highlight-color:transparent;border:0;cursor:pointer;width:100%;border-radius:16px}
#ai-x .ai-go{background:#ffc75a;color:#111;font-size:16.5px;font-weight:700;padding:15px;display:flex;align-items:center;justify-content:center;gap:9px}
#ai-x .ai-go svg{width:19px;height:19px}
#ai-x .ai-later{text-align:center;background:none;color:#9a9ea8;font-size:15px;font-weight:600;padding:13px 0 2px}
@media (prefers-reduced-motion:reduce){#ai-x,#ai-x .ai-card{transition:none}}
`;
const ico=d=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+d+'"/></svg>';
const plane='M0 -9Q1.2 -9 1.2 -5.4L1.2 -2.4L8.4 2.4V3.6L1.2 1.2L1 6L3.6 7.8V8.7L0 7.8L-3.6 8.7V7.8L-1 6L-1.2 1.2L-8.4 3.6V2.4L-1.2 -2.4L-1.2 -5.4Q-1.2 -9 0 -9Z';
const arc='M46 118Q200 -6 354 104';
function sky(){
  return '<svg viewBox="0 0 400 150" aria-hidden="true">'+
   '<path d="'+arc+'" fill="none" stroke="#ffbf48" stroke-opacity=".55" stroke-width="1.6" stroke-dasharray="3 6" stroke-linecap="round"/>'+
   '<circle cx="46" cy="118" r="4.5" fill="#ffbf48"/><circle cx="354" cy="104" r="4.5" fill="#ffbf48"/>'+
   '<text x="46" y="140" fill="#c9ccd3" font-size="12" font-weight="700" text-anchor="middle">IST</text>'+
   '<text x="354" y="126" fill="#c9ccd3" font-size="12" font-weight="700" text-anchor="middle">FCO</text>'+
   '<g fill="#ffca58" style="filter:drop-shadow(0 0 6px #ffa72a)">'+
   (RM?'<path d="'+plane+'" transform="translate(200 56) rotate(90)"/>':
    '<path d="'+plane+'" transform="rotate(90)"><animateMotion dur="7s" repeatCount="indefinite" rotate="auto" keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines=".45 0 .55 1" path="'+arc+'"/></path>')+
   '</g></svg>'
}
function show(){
  if(document.getElementById('ai-x'))return;
  mark();
  if(!document.getElementById('ai-css')){const st=document.createElement('style');st.id='ai-css';st.textContent=css;document.head.append(st)}
  const back=document.activeElement;
  const x=document.createElement('div');x.id='ai-x';
  x.innerHTML='<div class="ai-card" tabindex="-1" role="dialog" aria-modal="true" aria-labelledby="ai-t">'+
   '<div class="ai-sky">'+sky()+'</div><div class="ai-body">'+
   '<span class="ai-kick">YENİ</span><h2 id="ai-t">Studora Airlines</h2>'+
   '<p class="ai-lead">Çalışma süren artık bir uçuş. Süreni ve rotanı seç; sen çalıştıkça uçağın gerçek rotasında ilerlesin.</p>'+
   '<ul>'+
   '<li><i>'+ico('M3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0M12 7v5l3 2')+'</i><div><b>Süreye göre rota</b><span>Ne kadar çalışacağını seç, o sürede uçabileceğin şehirler önerilsin.</span></div></li>'+
   '<li><i>'+ico('M7.5 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 1 0 0 9ZM1 21v-1a6.5 5 0 0 1 13 0v1M16 4a4 4 0 0 1 0 8M18 15q5 .5 5 6')+'</i><div><b>Arkadaşlarınla uç</b><span>Çalışma odanda ortak uçuş başlat; herkes aynı uçakta, kendi koltuğunda.</span></div></li>'+
   '<li><i>'+ico('M6 2h12a2 2 0 0 1 2 2v16a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2ZM8 18h8M8 10a4 4 0 1 0 8 0 4 4 0 1 0-8 0')+'</i><div><b>Pasaportunu doldur</b><span>Her iniş pasaportuna damga olarak işlenir, tamamlanan uçuş +25 SP kazandırır.</span></div></li>'+
   '</ul>'+
   '<button type="button" class="ai-go">İlk uçuşunu planla'+ico('M5 12h14m-6-6 6 6-6 6')+'</button>'+
   '<button type="button" class="ai-later">Daha sonra</button></div></div>';
  document.body.append(x);
  requestAnimationFrame(()=>requestAnimationFrame(()=>x.classList.add('in')));
  const close=go=>{
    if(x.classList.contains('out'))return;
    removeEventListener('keydown',esc,true);
    x.classList.add('out');x.classList.remove('in');
    setTimeout(()=>{x.remove();if(go){const b=document.getElementById('air-open')||document.getElementById('air-home');if(b)b.click()}else if(back&&back.focus)back.focus({preventScroll:true})},RM?0:420)
  };
  const esc=e=>{if(e.key==='Escape'){e.preventDefault();close(false)}};
  addEventListener('keydown',esc,true);
  x.querySelector('.ai-go').onclick=()=>close(true);
  x.querySelector('.ai-later').onclick=()=>close(false);
  x.addEventListener('click',e=>{if(e.target===x)close(false)});
  x.querySelector('.ai-card').focus({preventScroll:true})
}
// Önce açılış turu ve açık pencereler biter; tanıtım boş bir anda, bir kez gelir.
let done='',wait=0;
setInterval(()=>{
  if(typeof S==='undefined'||!S)return;
  const u=uid();if(!u||done===u)return;
  const app=document.getElementById('app');if(!app||app.classList.contains('hide'))return;
  if(!eligible()||seen()){done=u;return}
  let tour=0;try{tour=Math.max(+S.tour||0,+localStorage.getItem('studora_tour_'+u)||0)}catch(e){}
  const busy=tour<3||document.documentElement.classList.contains('tu-on')||document.querySelector('.tu-sc,.sheet.in')||!document.getElementById('air-open')||(window.StudoraAir&&window.StudoraAir.visible);
  if(busy){wait=0;return}
  if((wait+=1)<4)return;
  done=u;show()
},800);
})();
