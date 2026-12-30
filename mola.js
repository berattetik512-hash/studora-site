/* Studora: mola sayacı ve pomodoro sorusu. Normal mola S.brk, uçuş molası S.airLive.rest üzerinden gösterilir. */
(()=>{
const WORK=25*60000,WAIT=5*60000;
const pom=$('#pomo');let ask=null,askT=0,askAt=0;
try{pom.checked=localStorage.getItem('pomo')==='1'}catch(e){}
pom.addEventListener('change',()=>{try{localStorage.setItem('pomo',pom.checked?'1':'0')}catch(e){}if(!pom.checked)hide()});
const row=h('div',{class:'brk-row'});$('#tpz').after(row);let drawn=null;
const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function hide(){clearTimeout(askT);if(ask){ask.remove();ask=null}}
const INF=4102444800000;   /* süresiz mola: bitiş "2100" olarak işaretlenir, S.brkS = mola başlangıcı; süre yukarı sayar, kullanıcı bitirene dek sürer */
// Uçuş arka planda olsa da mola durumunun tek kaynağı airLive.rest.
const airRest=()=>S?.airLive?.rest||null;
const active=()=>!!(S&&(S.brk||airRest()));
function start(min){
  if(!S||active())return;hide();
  // Let the flight own the pause and countdown, including Pomodoro prompts.
  if(S.airLive&&!S.airLive.detached)return window.StudoraAir?.startBreak?.(min);
  S.brkR=S.run&&!S.pa?1:0;S.brk=min?Date.now()+min*60000:INF;S.brkS=min?0:Date.now();
  if(S.brkR)$('#tpz').click();else{save();clock();if(S.run&&window.rmBreak)rmBreak()}   /* tıklama: oda ve kayıt da güncellenir */
}
function end(resume){
  if(airRest()){
    // Uçuş köprüsü, uçuşu açmadan süreyi ve varsa oda kaydını günceller.
    if(resume)$('#tpz').click();
    return
  }
  const r=S.brkR;S.brk=0;S.brkR=0;S.brkS=0;
  if(resume&&r&&S.run&&S.pa)$('#tpz').click();else{save();clock()}
}
function show(){
  hide();askAt=Date.now();
  ask=h('div',{class:'brk-ask',role:'status'},[h('span',{},[roomIcon('break'),' 25 dakika doldu. 5 dakika mola vermek ister misin?']),h('div',{},[
    h('button',{type:'button',class:'y',text:'Evet',onclick:()=>start(5)}),h('button',{type:'button',text:'Hayır',onclick:hide})])]);
  document.body.append(ask);askT=setTimeout(hide,WAIT);
  /* sekme arkadaysa bildirim (odak modunda gelmez) */
  try{if(!window.ODAK&&typeof notify==='function')notify('Mola zamanı','25 dakika doldu. 5 dakika ara vermek ister misin?','studora-pomo')}catch(e){}
}
function tick(){
  if(!S){hide();drawn=null;row.replaceChildren();return}
  const now=Date.now();
  if(S.brk){
    if(S.run&&!S.pa){S.brk=0;S.brkR=0;S.brkS=0;save()}   /* elle devam edildi: mola iptal */
    else if(!S.brkS&&now>=S.brk){
      const onTime=now-S.brk<120000,r=S.brkR&&S.run;   /* sayfa uzun süre kapalıysa kendiliğinden süre saymaz */
      try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}
      end(onTime);toast(!r?'Mola bitti':onTime?'Mola bitti, sayaç devam ediyor':'Mola bitti, “Devam Et”e bas');return}
  }
  const rest=airRest(),on=active();
  if(ask&&(!S.run||S.pa||on||now-askAt>=WAIT))hide();
  if(!S.run)pn=0;
  else if(!S.pa&&!on){const k=Math.floor((now-S.run)/WORK);if(k>pn){pn=k;if(pom.checked)show()}}
  const indefinite=rest?!rest.until:!!S.brkS;
  if(on){
    const since=rest?rest.at:S.brkS,until=rest?rest.until:S.brk;
    const seconds=indefinite?Math.floor((now-since)/1000):Math.ceil((until-now)/1000);
    const c=$('#clock');stx(c,mmss(Math.max(0,seconds)));c.classList.remove('run')
  }
  const key=on?(rest?.done?'d':indefinite?'u':'b'):'i';
  if(drawn!==key){const first=drawn===null;
    if(!first){row.classList.remove('brk-in');void row.offsetWidth;row.classList.add('brk-in')}
    row.replaceChildren(...(on?[h('span',{},[roomIcon('break'),rest?.done?'Mola bitti':indefinite?'Süresiz moladasın':'Moladasın']),h('button',{type:'button',onclick:()=>end(true)},[roomIcon('play'),rest?.done?'Devam et':'Molayı bitir'])]
      :[molaPill()]));drawn=key}
}
/* Tek "Mola" düğmesi: basınca yana açılır → −5 · süre · +5 · Süresiz. Süreye basınca mola başlar. Son seçilen süre hatırlanır. */
const MK='studora_brkmin',gm=()=>{try{const v=+localStorage.getItem(MK);return v>=5&&v<=60?v:5}catch(e){return 5}};
let pill=null;
function molaPill(){
  if(pill)return pill;
  let m=gm();
  let cur=h('b',{text:String(m)});const num=h('span',{class:'mb-n'},[cur]);
  const roll=d=>{const n=Math.min(60,Math.max(5,m+d));if(n===m){pill.classList.remove('mb-bump');void pill.offsetWidth;pill.classList.add('mb-bump');return}
    const old=cur,nw=h('b',{text:String(n),class:d>0?'in-up':'in-dn'});old.className=d>0?'out-up':'out-dn';num.append(nw);cur=nw;setTimeout(()=>old.remove(),280);m=n;
    try{localStorage.setItem(MK,String(m))}catch(e){};mi.disabled=m<=5;pl.disabled=m>=60};
  const mi=h('button',{type:'button',class:'mb-s','aria-label':'5 dakika azalt',text:'−5',onclick:e=>{e.stopPropagation();roll(-5)}});
  const pl=h('button',{type:'button',class:'mb-s','aria-label':'5 dakika arttır',text:'+5',onclick:e=>{e.stopPropagation();roll(5)}});
  mi.disabled=m<=5;pl.disabled=m>=60;
  const go=h('button',{type:'button',class:'mb-go','aria-label':'Molayı başlat',onclick:e=>{e.stopPropagation();launch(m)}},[num,h('i',{text:'dk'}),roomIcon('play')]);
  const inf=h('button',{type:'button',class:'mb-inf',onclick:e=>{e.stopPropagation();launch(0)}},[roomIcon('infinity'),'Süresiz']);
  /* önce panel kapanır (animasyon), sonra mola başlar */
  let busy=false;
  const launch=n=>{
    if(busy||!S)return;
    const session=S.t0||S.run,flight=S.airLive?.at;
    busy=true;pill.classList.add('mb-pick');close();
    setTimeout(()=>{
      busy=false;pill.classList.remove('mb-pick');
      // Kapanış animasyonu sırasında biten oturumun molasını yeni oturuma taşıma.
      if(S&&(S.t0||S.run)===session&&S.airLive?.at===flight)start(n)
    },420)
  };
  const tog=h('button',{type:'button',class:'mb-t','aria-expanded':'false',onclick:e=>{e.stopPropagation();pill.classList.contains('open')?close():open()}},[h('span',{class:'mb-ic'},[roomIcon('break'),(()=>{const x=h('span',{class:'mb-x'});x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>';return x})()]),h('span',{class:'mb-l',text:'Mola'})]);
  const panel=h('span',{class:'mb-p'},[h('span',{class:'mb-in'},[mi,go,pl,h('span',{class:'mb-sep'}),inf])]);
  pill=h('div',{class:'mb'},[tog,panel]);
  const out=e=>{if(!pill.contains(e.target))close()};
  function open(){pill.classList.add('open');tog.setAttribute('aria-expanded','true');setTimeout(()=>document.addEventListener('pointerdown',out),0)}
  function close(){pill.classList.remove('open');tog.setAttribute('aria-expanded','false');document.removeEventListener('pointerdown',out)}
  return pill
}
window.molaStart=m=>start(m);window.molaEnd=()=>end(true);window.molaActive=active;   /* yüzen pencere kullanır */
/* Başlat / Bitir'e basılırsa mola kapanır */
$('#tgo').addEventListener('click',()=>{hide();if(S&&S.brk){S.brk=0;S.brkR=0;S.brkS=0;save();clock()}});
{const c0=clock;clock=function(){c0();try{tick()}catch(e){console.error(e)}}}
})();
