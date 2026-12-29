/* Studora · Bir tur 60 dakika. Sayacın çalışma süresini değiştirmeden
   kalan süreyi ayarla. Duraklama ve mola zaten runMs() dışında tutulur. */
(()=>{
const MIN=60000,MAX=600,clamp=m=>Math.max(0,Math.min(MAX,m));
const fmt=m=>m<60?m+' dk':Math.floor(m/60)+' sa'+(m%60?' '+m%60+' dk':'');
const hh=ms=>{
  const s=Math.abs(Math.ceil(ms/1000)),p=n=>String(n).padStart(2,'0');
  return (ms<0&&s?'+':'')+(s>=3600?Math.floor(s/3600)+':':'')+p(Math.floor(s/60)%60)+':'+p(s%60)
};
const busy=()=>!S||!!($('#pomo')?.checked||S.brk||S.airLive?.rest);
const active=()=>!!(S?.run&&S.tgt>0&&S.tgSession&&S.tgSession===S.t0);
const left=()=>active()?S.tgBase+S.tgt*MIN-runMs():0;
const remaining=()=>Math.ceil(Math.max(0,left())/MIN);
let preview=null,editor=null;
function clear(){
  delete S.tgt;delete S.tgSession;delete S.tgBase;delete S.tgA;delete S.tgtHit
}
function apply(m,room){
  if(busy()||!Number.isInteger(m)||m<0||m>MAX)return;
  if(!m){
    if(active()){clear();save();clock();toast('Kronometreye dönüldü')}
    return
  }
  if(!S.run){
    const start=room&&$('#rm-me .rm-b.go')||$('#tgo');
    start?.click();
    if(!S.run)return
  }
  // S.run devam edildiğinde değişir. t0, oturum bitene kadar sabit kalır.
  S.t0 ||= S.run;
  S.tgSession=S.t0;S.tgBase=runMs();S.tgt=m;delete S.tgA;S.tgtHit=0;
  save();clock()
}
function sheet(room){
  if(editor||busy())return;
  const session=S.t0,current=remaining()||25;
  const d=editor=h('dialog',{class:'td-sheet','aria-label':'Geri sayım'});
  const row=h('div',{class:'td-choices'}),num=h('input',{type:'number',min:1,max:MAX,step:1,inputmode:'numeric','aria-label':'Dakika',value:current});
  const close=()=>d.close();
  const submit=h('button',{type:'submit',class:'td-save',text:S.run?'Uygula':'Geri sayımı başlat'});
  const form=h('form',{},[
    h('div',{class:'td-head'},[h('b',{text:'Geri sayım'}),h('button',{type:'button','aria-label':'Kapat',text:'×',onclick:close})]),
    h('p',{text:S.run?'Kalan süreyi ayarla. Çalıştığın süre korunur.':'Topuzu çevirerek de süre seçebilirsin. Bir tur 60 dakika.'}),
    row,h('label',{class:'td-custom'},[h('span',{text:'Özel süre'}),num,'dk']),
    h('small',{text:'Süre dolunca ek süre başlar.'}),submit
  ]);
  const valid=()=>!busy()&&session===S.t0;
  if(active())form.append(h('button',{class:'td-clear',type:'button',text:'Kronometreye dön',onclick:()=>{close();if(valid())apply(0)}}));
  const paint=()=>{
    submit.disabled=!num.value||!num.validity.valid;
    for(const b of row.children)b.setAttribute('aria-pressed',String(+b.value===+num.value))
  };
  for(const m of [5,15,25,30,45,60,90,120])row.append(h('button',{type:'button',value:m,text:fmt(m),onclick:()=>{num.value=m;paint()}}));
  num.oninput=paint;num.onfocus=()=>num.select();paint();
  form.onsubmit=e=>{
    e.preventDefault();if(submit.disabled)return;
    close();if(!valid())return;
    apply(+num.value,room)
  };
  d.onclose=()=>{editor=null;d.remove()};
  d.addEventListener('keydown',e=>e.stopPropagation());
  d.onclick=e=>{if(e.target===d)close()};
  d.append(form);($('#clock')?.ownerDocument||document).body.append(d);d.showModal()
}
// Bu bileşen boyutunu halkadan alır. Dönüş noktası CSS ile belirlendiği için
// tam ekran ve yüzen pencereye geçerken yeniden ölçmek gerekmez.
function attach(ring,inner,room=false){
  const layer=h('div',{class:'td-layer'});

  const arm=h('div',{class:'td-arm'});
  const grip=h('button',{type:'button',class:'td-knob',title:'Çevir veya süre seç','aria-label':'Geri sayım süresini ayarla','aria-haspopup':'dialog'},[h('i',{'aria-hidden':'true'})]);
  const chip=h('button',{type:'button',class:'td-mode','aria-haspopup':'dialog',onclick:()=>sheet(room)});
  chip.innerHTML='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="14" r="8"/><path d="M10 2h4m-2 0v3m6 3 2-2m-8 8 3-4"/></svg><span></span><i></i>';
  const total=h('span',{class:'td-total',hidden:''});
  inner.prepend(chip);inner.append(total);
  const arc=document.createElementNS('http://www.w3.org/2000/svg','svg');
  arc.setAttribute('viewBox','0 0 240 240');arc.setAttribute('class','td-circle');
  arc.setAttribute('aria-hidden','true');
  arc.innerHTML='<circle cx="120" cy="120" r="104" fill="none" pathLength="360" transform="rotate(-90 120 120)"/>';
  const ticks=arc.cloneNode(false);
  ticks.setAttribute('class','td-scale');
  ticks.innerHTML=Array.from({length:60},(_,i)=>{
    const main=i%5===0;
    return '<path transform="rotate('+i*6+' 120 120)" d="M120 28v'+(main?5:2.3)+'" stroke-width="'+(main?1.5:1)+'" opacity="'+(main?.8:.4)+'"/>'
  }).join('');
  arm.append(grip);layer.append(arc,ticks,arm);ring.append(layer);
  let pointer=null,base=0,last=0,angle=0,startX=0,startY=0,moved=false,keyTimer=0,session;
  const pick=()=>clamp(Math.round(angle/6));
  const angleAt=e=>{
    const r=ring.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    return Math.hypot(x,y)<r.width*.16?null:Math.atan2(x,-y)*180/Math.PI
  };
  function begin(){
    base=remaining();angle=base*6;session=S.t0;
    ring.classList.add('td-grab')
  }
  function show(){
    preview={ring,m:pick(),angle};paint()
  }
  function finish(commit){
    const m=pick();
    pointer=null;clearTimeout(keyTimer);keyTimer=0;
    if(preview?.ring===ring)preview=null;
    ring.classList.remove('td-grab');
    if(commit&&session===S?.t0&&!busy()&&m!==base)apply(m,room);
    else if(S)clock()
  }
  grip.onpointerdown=e=>{
    if(busy()||pointer!==null||!e.isPrimary||e.button!==0)return;
    e.preventDefault();e.stopPropagation();
    if(keyTimer)finish(false);
    begin();pointer=e.pointerId;last=angleAt(e);startX=e.clientX;startY=e.clientY;moved=false;
    grip.setPointerCapture(pointer)
  };
  grip.onpointermove=e=>{
    if(pointer!==e.pointerId)return;
    if(!moved&&Math.hypot(e.clientX-startX,e.clientY-startY)<4)return;
    moved=true;
    const a=angleAt(e);
    if(last!=null&&a!=null){
      const delta=(a-last+540)%360-180;
      angle=Math.max(0,Math.min(MAX*6,angle+delta));show()
    }
    last=a
  };
  grip.onpointerup=e=>{
    if(e.pointerId!==pointer)return;
    finish(moved);if(!moved)sheet(room)
  };
  grip.onpointercancel=grip.onlostpointercapture=e=>{if(pointer===e.pointerId)finish(false)};
  grip.onclick=e=>{e.stopPropagation();if(e.detail===0&&!keyTimer)sheet(room)};
  grip.onkeydown=e=>{
    if(pointer!==null||busy())return;
    if(e.key==='Escape'&&keyTimer){e.stopPropagation();e.preventDefault();finish(false);return}
    const delta={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,PageUp:5,PageDown:-5}[e.key];
    if(!delta)return;
    e.preventDefault();e.stopPropagation();
    if(!keyTimer)begin();
    angle=clamp(pick()+delta)*6;show();
    clearTimeout(keyTimer);keyTimer=setTimeout(()=>finish(ring.isConnected),650)
  };
  function paint(){
    const hide=busy();
    chip.hidden=layer.hidden=hide;
    const drag=preview?.ring===ring,enabled=!hide&&(drag||active());
    ring.classList.toggle('td-count',enabled);
    total.hidden=!active()&&!drag||!S?.run||!!$('#pomo')?.checked;
    if(!total.hidden)stx(total,'Toplam '+hh(Math.floor(runMs()/1000)*1000));
    if(hide){ring.classList.remove('td-over','td-lap');return}
    const ms=drag?preview.m*MIN:left();
    const deg=drag?preview.angle:Math.max(0,ms)/10000;
    const sweep=deg%360||(deg>0?360:0);
    arm.style.transform='rotate('+sweep+'deg)';
    arc.firstChild.setAttribute('stroke-dasharray',sweep+' 361');
    ring.classList.toggle('td-lap',deg>360);
    ring.classList.toggle('td-over',ms<=-1000);
    const label=drag?(preview.m?fmt(preview.m):base?'Kaldır':'Çevir'):ms<=-1000?'Ek süre':active()&&S.pa?'Duraklatıldı':'Geri sayım';
    stx(chip.querySelector('span'),label);
    if(drag){
      const el=ring.querySelector('#clock,.fz-time,.rmf-c');
      if(el){stx(el,hh(ms));ring.closest('.fz,.tr')?.classList.toggle('long',ms>=3600000)}
    }
  }
  paint();return paint
}
function tick(el,cheer){
  const on=!busy()&&active();
  el.classList.toggle('tcd',on);
  el.classList.toggle('tcd-over',on&&left()<=-1000);
  if(!on)return;
  const ms=left();
  stx(el,hh(ms));
  if(ms>0||S.tgtHit||S.pa)return;
  S.tgtHit=1;save();
  cheer(S.tgt)
}
window.StudoraDial={attach,tick,clear,active:()=>active()&&!busy(),time:()=>hh(left())}
})();
