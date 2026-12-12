/* Studora: yana kaydırarak yanıt, emoji paneli, anket */

/* ---------- yana kaydırınca yanıtla (Instagram gibi) ---------- */
function swipeBind(c,x,cancel,onReply){
  let sx=0,sy=0,dx=0,on=false,lock=0;
  const ic=h('span',{class:'swi',text:'↩'});c.append(ic);
  const reset=()=>{on=false;c.style.transition='transform .2s ease';c.style.transform='';ic.style.opacity=0;setTimeout(()=>{c.style.transition=''},220)};
  c.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button!==0)return;sx=e.clientX;sy=e.clientY;dx=0;lock=0;on=true;c.style.transition='none'});
  c.addEventListener('pointermove',e=>{if(!on)return;const mx=e.clientX-sx,my=e.clientY-sy;
    if(!lock){if(Math.abs(mx)>10&&Math.abs(mx)>Math.abs(my)*1.4)lock=1;else if(Math.abs(my)>10){lock=2;on=false;return}}
    if(lock!==1)return;
    cancel();c._swAt=Date.now();dx=Math.max(-88,Math.min(88,mx));
    c.style.transform='translateX('+dx*.75+'px)';
    ic.style.left=dx>0?'-34px':'auto';ic.style.right=dx<0?'-34px':'auto';
    ic.style.opacity=Math.min(1,Math.abs(dx)/56);ic.style.transform='translateY(-50%) scale('+(Math.abs(dx)>=56?1.2:.9)+')'});
  const end=()=>{if(!on&&!dx)return;const go=lock===1&&Math.abs(dx)>=56;
    if(go){c._swAt=Date.now();if(onReply)onReply(x);else{X.edit=null;X.reply=x;bar();const i=$('#chat-in');if(i)i.focus()}try{navigator.vibrate&&navigator.vibrate(12)}catch(e){}}
    dx=0;lock=0;reset()};
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',()=>{dx=0;lock=0;reset()});
}

/* ---------- emoji paneli ---------- */
const EMO=[
 ['😀','😀 😃 😄 😁 😆 😅 😂 🤣 😊 🙂 🙃 😉 😌 😍 🥰 😘 😋 😛 😜 🤪 😎 🤓 🥳 🤩 🤗 🤭 🤔 🫡 😐 😑 😶 🙄 😏 😬 😮 😯 😲 😳 🥺 😢 😭 😱 😖 😞 😓 😩 😫 🥱 😤 😡 🤬 😴 🤒 🤕 🤢 🥵 🥶 🥴 😵 🤯 😇 🤠 💀 👻 🤖 💩'],
 ['👍','👍 👎 👌 🤌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ 👋 🤚 ✋ 🖖 👏 🙌 🫶 🤲 🙏 ✍️ 💪 🧠 👀 🫵 🤝'],
 ['❤️','❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💯 💢 💥 💫 💦 💨 🔥 ⭐ 🌟 ✨ ⚡ 🎉 🎊 🏆 🥇 🎯 👑'],
 ['📚','📚 📖 📝 ✏️ 📐 📏 🧮 🔬 🧪 🧬 🌍 💡 ⏰ ⏳ 📅 ✅ ❌ ❓ ❗ ☕ 🍕 🍫 🍎 🌙 ☀️ 🌈 ❄️ ⛄ 🎧 🎮 ⚽ 🏀 😴 🛌 📱 💻 🎓'],
].map(([t,s])=>[t,s.split(' ')]);
function emojiPanel(input,extra){
  const grid=h('div',{class:'emo-grid'}),tabs=h('div',{class:'emo-tabs'});
  let cur=0;
  const put=e=>{const a=input.selectionStart==null?input.value.length:input.selectionStart,b=input.selectionEnd==null?a:input.selectionEnd;
    input.setRangeText(e,a,b,'end');input.dispatchEvent(new Event('input',{bubbles:true}))};
  const draw=()=>{[...tabs.querySelectorAll('button[data-t]')].forEach((b,i)=>b.classList.toggle('on',i===cur));
    grid.replaceChildren(...EMO[cur][1].map(e=>h('button',{type:'button',text:e,onclick:ev=>{ev.preventDefault();put(e)}})));grid.scrollTop=0};
  EMO.forEach(([t],i)=>tabs.append(h('button',{type:'button','data-t':i,text:t,onclick:()=>{cur=i;draw()}})));
  if(extra)tabs.append(extra);
  const panel=h('div',{class:'emo',hidden:true},[tabs,grid]);draw();
  const btn=h('button',{type:'button',class:'qc emo-btn','aria-label':'Emoji',text:'😊',onclick:()=>{panel.hidden=!panel.hidden;btn.classList.toggle('on',!panel.hidden)}});
  return {panel,btn};
}

/* ---------- anket ---------- */
function pollTally(o,votes){const cnt=o.map(()=>0);Object.values(votes||{}).forEach(i=>{if(cnt[i]!=null)cnt[i]++});return {cnt,tot:cnt.reduce((a,b)=>a+b,0)}}
function pollBox(title,o,votes,mine,vote){
  const {cnt,tot}=pollTally(o,votes);
  return h('div',{class:'poll'},[title?h('b',{class:'pq',text:'📊 '+title}):'',
    ...o.map((t,i)=>h('button',{type:'button',class:'po'+(mine===i?' on':''),onpointerdown:e=>e.stopPropagation(),onclick:e=>{e.stopPropagation();vote(i,mine===i)}},[
      h('i',{style:'width:'+(tot?cnt[i]/tot*100:0)+'%'}),h('span',{class:'pt',text:(mine===i?'✓ ':'')+t}),h('span',{class:'pn',text:cnt[i]?cnt[i]+' · %'+Math.round(cnt[i]/tot*100):''})])),
    h('small',{class:'pf',text:tot+' oy'})]);
}
/* sohbet (grup) anketi: oylar mesaj belgesindeki pv alanında */
function pollView(m){
  return pollBox(m.poll.q,m.poll.o,m.pv,(m.pv||{})[me()],(i,off)=>msgs().doc(m.id).update(new firebase.firestore.FieldPath('pv',me()),off?firebase.firestore.FieldValue.delete():i).catch(fail));
}
/* gönderi anketi: oylar posts/<id>/votes/<kullanıcı> belgelerinde */
function pollPost(p){
  const ref=db.collection('posts').doc(p.id).collection('votes').doc(me()),v=X.votes[p.id]||{};
  return pollBox('',p.poll.o,v,v[me()],(i,off)=>(off?ref.delete():ref.set({o:i,t:stamp()})).catch(fail));
}
function optionInputs(box,min,max){
  const ins=[];
  const add=()=>{if(ins.length>=max)return;const i=h('input',{class:'fin',placeholder:'Seçenek '+(ins.length+1),maxlength:'60',style:'width:100%;box-sizing:border-box'});ins.push(i);box.append(h('div',{class:'po-in'},i));addB.hidden=ins.length>=max};
  const addB=h('button',{type:'button',class:'qc',text:'＋ Seçenek ekle',onclick:add});
  for(let k=0;k<min;k++)add();
  return {ins,addB,values:()=>ins.map(i=>i.value.trim()).filter(Boolean)};
}
function pollSheet(){
  if(!FR.groupWith)return;
  const gid=FR.groupWith;
  openSheet(close=>{
    const q=h('input',{class:'fin',placeholder:'Anket sorusu',maxlength:'120',style:'width:100%;box-sizing:border-box'}),box=h('div',{class:'po-box'}),oi=optionInputs(box,2,6);
    return [h('div',{class:'gl',text:'Yeni anket'}),q,box,h('div',{style:'margin-top:8px'},oi.addB),
      h('button',{class:'btn mt',text:'Anketi gönder',onclick:async()=>{
        const qq=q.value.trim(),o=oi.values();
        if(!qq)return toast('Bir soru yaz');if(o.length<2)return toast('En az 2 seçenek yaz');
        try{await T(grpMsgs(gid).add({from:me(),text:'',poll:{q:qq,o},t:stamp(),exp:EXP()}));close()}catch(e){toast('Anket gönderilemedi. Firestore kuralları güncel mi?')}}}),
      h('button',{class:'ab b mt',text:'Vazgeç',onclick:close})];
  });
}

/* ---------- sohbet çubuğu: emoji (ve grupta anket) ---------- */
function featInit(){
  const inp=$('#chat-in'),gal=$('#chat-gal-btn'),bar0=$('.cbar');
  if(inp&&gal&&bar0){
    const pb=h('button',{type:'button',class:'qc emo-poll',text:'📊 Anket',onclick:pollSheet});
    const e=emojiPanel(inp,pb);bar0.prepend(e.panel);gal.after(e.btn);
    const sync=()=>{pb.style.display=FR.groupWith?'':'none'};sync();addEventListener('hashchange',sync);
    addEventListener('hashchange',()=>{e.panel.hidden=true;e.btn.classList.remove('on')});
  }
  /* akış: emoji ve anket */
  const txt=$('#post-text'),send=$('#post-send'),prev=$('#post-preview');
  if(txt&&send&&prev){
    const e=emojiPanel(txt);prev.before(e.panel);send.before(e.btn);
    const box=h('div',{class:'po-box'}),oi=optionInputs(box,2,6),wrap=h('div',{class:'poll-draft',hidden:true},[h('div',{class:'ey',text:'Anket seçenekleri (soru olarak yukarıdaki yazı kullanılır)'}),box,h('div',{style:'margin-top:8px'},oi.addB)]);
    const pbtn=h('button',{type:'button',class:'qc',text:'📊',title:'Anket ekle','aria-label':'Anket ekle',onclick:()=>{wrap.hidden=!wrap.hidden;pbtn.classList.toggle('on',!wrap.hidden)}});
    prev.after(wrap);send.before(pbtn);
    window.POLLSEL=()=>{if(wrap.hidden)return null;const v=oi.values();return v.length>=2?v:false};
    window.POLLCLR=()=>{wrap.hidden=true;pbtn.classList.remove('on');oi.ins.forEach(i=>i.value='')};
  }
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',featInit);else featInit();
