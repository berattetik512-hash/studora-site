/* Studora: mola sayacı ve pomodoro sorusu. Mola bitiş zamanı S.brk içinde (yenilemede kaybolmaz). */
(()=>{
const WORK=25*60000,WAIT=5*60000;
const pom=$('#pomo');let ask=null,askT=0,askAt=0;
try{pom.checked=localStorage.getItem('pomo')==='1'}catch(e){}
pom.addEventListener('change',()=>{try{localStorage.setItem('pomo',pom.checked?'1':'0')}catch(e){}if(!pom.checked)hide()});
const row=h('div',{class:'brk-row'});$('#tpz').after(row);let drawn=null;
const mmss=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
function hide(){clearTimeout(askT);if(ask){ask.remove();ask=null}}
function start(min){
  if(!S||S.brk)return;hide();
  S.brkR=S.run&&!S.pa?1:0;S.brk=Date.now()+min*60000;
  if(S.brkR)$('#tpz').click();else{save();clock()}   /* tıklama: oda ve kayıt da güncellenir */
}
function end(resume){
  const r=S.brkR;S.brk=0;S.brkR=0;
  if(resume&&r&&S.run&&S.pa)$('#tpz').click();else{save();clock()}
}
function show(){
  hide();askAt=Date.now();
  ask=h('div',{class:'brk-ask',role:'status'},[h('span',{text:'☕ 25 dk doldu. 5 dk mola yapılsın mı?'}),h('div',{},[
    h('button',{type:'button',class:'y',text:'Evet',onclick:()=>start(5)}),h('button',{type:'button',text:'Hayır',onclick:hide})])]);
  document.body.append(ask);askT=setTimeout(hide,WAIT);
}
function tick(){
  if(!S){hide();drawn=null;return}
  const now=Date.now();
  if(S.brk){
    if(S.run&&!S.pa){S.brk=0;S.brkR=0;save()}   /* elle devam edildi: mola iptal */
    else if(now>=S.brk){
      const onTime=now-S.brk<120000,r=S.brkR&&S.run;   /* sayfa uzun süre kapalıysa kendiliğinden süre saymaz */
      try{navigator.vibrate&&navigator.vibrate([200,100,200])}catch(e){}
      end(onTime);toast(!r?'Mola bitti':onTime?'Mola bitti, sayaç devam ediyor':'Mola bitti, “Devam Et”e bas');return}
  }
  if(ask&&(!S.run||S.pa||now-askAt>=WAIT))hide();
  if(!S.run)pn=0;
  else if(!S.pa&&!S.brk){const k=Math.floor((now-S.run)/WORK);if(k>pn){pn=k;if(pom.checked)show()}}
  if(S.brk){const c=$('#clock');c.textContent=mmss(Math.ceil((S.brk-now)/1000));c.classList.remove('run')}
  const key=S.brk?'b':'i';
  if(drawn!==key){drawn=key;
    row.replaceChildren(...(S.brk?[h('span',{text:'☕ Moladasın'}),h('button',{type:'button',text:'Molayı bitir',onclick:()=>end(true)})]
      :[h('span',{text:'☕ Mola'}),...[5,10,15].map(n=>h('button',{type:'button',text:n+' dk',onclick:()=>start(n)}))]))}
}
/* Başlat / Bitir'e basılırsa mola kapanır */
$('#tgo').addEventListener('click',()=>{hide();if(S&&S.brk){S.brk=0;S.brkR=0;save();clock()}});
{const c0=clock;clock=function(){c0();try{tick()}catch(e){console.error(e)}}}
})();
