/* Akış (beğeni, yorum, takip, düzenleme) ve sohbet (yanıt, düzenle, sil, tepki, görüldü) */
const X={likes:{},com:{},un:[],watched:{},follow:{},fon:false,asked:{},reply:null,edit:null,seenWith:null,seenUn:null,seenT:0,mine:{},last:'',t:0};
document.head.insertAdjacentHTML('beforeend',`<style>
.in,:root[data-dv] .in{max-width:none}
#p-sohbet .in{padding-bottom:calc(58px + env(safe-area-inset-bottom,0px))}
@media(min-width:700px){:root[data-dv="p"] #p-sohbet .in{padding-bottom:0}}
#chat{padding-bottom:14px}#chat .msg{user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;position:relative}#chat .msg.my{margin-left:auto}
.q{border-left:3px solid currentColor;opacity:.75;font-size:13px;padding:2px 8px;margin-bottom:4px}.rx{font-size:14px;margin-top:3px}
.composer textarea{width:100%;box-sizing:border-box;min-height:96px;resize:vertical;display:block}
.tools{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-top:10px}.tools select{flex:none}.tools #post-send{margin-left:auto;background:var(--blue);color:#fff;padding-left:22px;padding-right:22px}
.acts{display:flex;gap:8px;margin-top:10px;flex-wrap:wrap}</style>`);
const when2=p=>p.createdAt&&p.createdAt.toDate?p.createdAt.toDate().toLocaleString('tr-TR'):'';
const fail=()=>toast('Yapılamadı. Firebase kuralları yayınlandı mı?');
const redraw=()=>{clearTimeout(X.t);X.t=setTimeout(()=>{if(auth.currentUser)drawFeed()},120)};
function needProf(u){if(!u||FR.prof[u]||X.asked[u])return;X.asked[u]=1;db.collection('profiles').doc(u).get().then(s=>{if(s.exists){FR.prof[u]=s.data();redraw()}}).catch(()=>{delete X.asked[u]})}
function watch(id){if(X.watched[id])return;X.watched[id]=1;const r=db.collection('posts').doc(id);
 X.un.push(r.collection('likes').onSnapshot(q=>{X.likes[id]=q.docs.map(d=>d.id);redraw()},()=>{}),r.collection('comments').orderBy('t').limit(200).onSnapshot(q=>{X.com[id]=q.docs.map(d=>({id:d.id,...d.data()}));redraw();if(X.open===id)X.paint()},()=>{}))}
const flw=u=>db.collection('follows').doc(me()+'~'+u);
function comments(id){X.open=id;openSheet(close=>{const list=h('div',{style:'max-height:45vh;overflow:auto'}),i=h('input',{class:'fin',placeholder:'Yorum yaz',maxlength:'300'}),r=db.collection('posts').doc(id).collection('comments');
 X.paint=()=>list.replaceChildren(...(X.com[id]||[]).map(c=>{needProf(c.from);return h('div',{class:'row'},[avatar(c.from,30),h('span',{class:'n'},[h('b',{text:nameOf(c.from)}),h('div',{class:'sm',text:c.text})]),...(c.from===me()?[h('button',{class:'qc',text:'Sil',onclick:()=>r.doc(c.id).delete().catch(fail)})]:[])])}));X.paint();
 const send=()=>{const text=i.value.trim();if(!text)return;i.value='';r.add({from:me(),text,t:stamp()}).catch(fail)};i.onkeydown=e=>{if(e.key==='Enter')send()};
 return[h('div',{class:'gl',text:'Yorumlar'}),list,h('div',{class:'tools'},[i,h('button',{class:'qc',text:'Gönder',onclick:send})]),h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})}
function editPost(p){openSheet(close=>{const a=h('textarea',{class:'fin',rows:'5',maxlength:'1500',style:'width:100%;box-sizing:border-box'});a.value=p.text||'';
 return[h('div',{class:'gl',text:'Gönderiyi düzenle'}),a,h('button',{class:'btn mt',text:'Kaydet',onclick:()=>{const text=a.value.trim();if(!text&&!p.image)return toast('Yazı boş olamaz');db.collection('posts').doc(p.id).update({text,edited:true}).catch(fail);close()}})]})}
drawFeed=function(){const root=$('#feed-list');if(!root||!auth.currentUser)return;
 if(!X.fon){X.fon=true;X.un.push(db.collection('follows').where('from','==',me()).onSnapshot(q=>{X.follow={};q.docs.forEach(d=>X.follow[d.data().to]=1);redraw()},()=>{}))}
 root.replaceChildren(...feedItems.map(p=>{watch(p.id);needProf(p.uid);const own=p.uid===me(),L=X.likes[p.id]||[],liked=L.includes(me()),btn=(text,onclick)=>h('button',{class:'qc',text,onclick});
  const head=h('div',{class:'who'},[h('button',{onclick:()=>openPublicProfile(p.uid)},avatar(p.uid,40,false)),h('span',{class:'n'},[h('b',{text:nameOf(p.uid)+' '}),...(own?[]:[btn(X.follow[p.uid]?'Takiptesin':'Takip et',()=>(X.follow[p.uid]?flw(p.uid).delete():flw(p.uid).set({from:me(),to:p.uid})).catch(fail))]),h('small',{style:'display:block',text:(p.kind==='question'?'❓ Soru':p.kind==='photo'?'📷 Fotoğraf':'✍️ Yazı')+(p.edited?' · düzenlendi':'')})])]);
  const c=h('article',{class:'card mt',style:spTheme(p.uid)},head);
  if(p.text)c.append(h('div',{style:'white-space:pre-wrap;margin-top:10px;overflow-wrap:anywhere',text:p.text}));
  if(safeImg(p.image))c.append(h('img',{src:p.image,alt:'Gönderi fotoğrafı',style:'width:100%;max-height:420px;object-fit:contain;border-radius:12px;margin-top:10px',onclick:()=>viewImage(p.image)}));
  const lr=db.collection('posts').doc(p.id).collection('likes').doc(me());
  c.append(h('div',{class:'acts'},[btn((liked?'❤️ ':'🤍 ')+L.length,()=>(liked?lr.delete():lr.set({t:stamp()})).catch(fail)),btn('💬 '+(X.com[p.id]||[]).length,()=>comments(p.id)),...(own?[btn('Düzenle',()=>editPost(p)),btn('Sil',()=>ask('Gönderi silinsin mi?','Sil',()=>db.collection('posts').doc(p.id).delete().catch(fail)))]:[])]),h('small',{class:'mut',text:when2(p)}));return c}));
 if(!feedItems.length)root.append(h('div',{class:'empty',text:'Henüz gönderi yok. İlk paylaşımı sen yap!'}))};
/* sohbet */
const msgs=()=>FR.groupWith?db.collection('groups').doc(FR.groupWith).collection('msgs'):link(FR.with).collection('msgs');
const brief=m=>(m.text||'📷 Fotoğraf').slice(0,80);
function bar(){let b=$('#rbar');if(!b){b=h('div',{id:'rbar',class:'q'});$('#chat').after(b)}const m=X.edit||X.reply;b.hidden=!m;if(m)b.replaceChildren(h('span',{text:(X.edit?'Düzenleniyor: ':'Yanıt: ')+brief(m)+' '}),h('button',{class:'qc',text:'✕',onclick:()=>{if(X.edit)$('#chat-in').value='';X.edit=X.reply=null;bar()}}))}
function msgMenu(m){const ref=msgs().doc(m.id),mine=m.from===me();openSheet(close=>{const item=(text,f,red)=>h('button',{class:'ab'+(red?' red':''),text,onclick:()=>{close();f()}});
 return[h('div',{class:'tools',style:'justify-content:center'},['❤️','👍','😂','😮','😢','🔥'].map(e=>h('button',{style:'font-size:30px',text:e,onclick:()=>{close();ref.update(new firebase.firestore.FieldPath('rx',me()),(m.rx||{})[me()]===e?firebase.firestore.FieldValue.delete():e).catch(fail)}}))),
 h('div',{class:'ag mt'},[item('Yanıtla',()=>{X.edit=null;X.reply=m;bar();$('#chat-in').focus()}),...(mine&&m.text?[item('Düzenle',()=>{X.reply=null;X.edit=m;$('#chat-in').value=m.text;bar();$('#chat-in').focus()})]:[]),item('Benden sil',()=>ref.update({hide:firebase.firestore.FieldValue.arrayUnion(me())}).catch(fail),true),...(mine?[item('Herkesten sil',()=>ref.delete().catch(fail),true)]:[]),item('Vazgeç',()=>{})])]})}
function seen(){const o=FR.with;if(X.seenWith!==o){if(X.seenUn)X.seenUn();X.seenWith=o;X.seenT=0;X.seenUn=o?link(o).collection('seen').doc(o).onSnapshot(s=>{X.seenT=s.exists?s.data().t:0;drawChat()},()=>{}):null}
 if(!o||document.hidden||location.hash!=='#sohbet')return;const t=Math.max(0,...(FR.msgs[o]||[]).filter(m=>m.from!==me()).map(m=>ms(m.t)));if(t>(X.mine[o]||0)){X.mine[o]=t;link(o).collection('seen').doc(me()).set({t}).catch(()=>{delete X.mine[o]})}}
drawChat=function(){if(!FR.with&&!FR.groupWith)return;const box=$('#chat'),pg=$('#p-sohbet'),g=!!FR.groupWith,key=FR.groupWith||FR.with,m=((g?FR.groupMsgs[key]:FR.msgs[key])||[]).filter(x=>!(x.hide||[]).includes(me()));
 const down=X.last!==key+((m[m.length-1]||{}).id)||pg.scrollHeight-pg.scrollTop-pg.clientHeight<120;X.last=key+((m[m.length-1]||{}).id);seen();
 const end=()=>{if(down)pg.scrollTop=pg.scrollHeight};
 box.replaceChildren(...m.map(x=>{const c=h('div',{class:'msg'+(x.from===me()?' my':''),'data-u':x.from});let timer;const stop=()=>clearTimeout(timer);
  c.addEventListener('pointerdown',()=>{timer=setTimeout(()=>msgMenu(x),450)});['pointerup','pointerleave','pointercancel'].forEach(e=>c.addEventListener(e,stop));c.addEventListener('contextmenu',e=>{e.preventDefault();stop();msgMenu(x)});
  if(g&&x.from!==me())c.append(h('b',{class:'sender',text:nameOf(x.from)}));if(x.reply)c.append(h('div',{class:'q',text:nameOf(x.reply.from)+': '+x.reply.text}));
  if(x.image)c.append(h('img',{src:safeImg(x.image),alt:'Fotoğraf',onload:end,onclick:()=>viewImage(x.image)}));if(x.text)c.append(h('span',{text:x.text}));
  const r=Object.values(x.rx||{});if(r.length)c.append(h('div',{class:'rx',text:r.join(' ')}));c.append(h('small',{text:when(ms(x.t))+(x.edited?' · düzenlendi':'')}));return c}));
 const last=m[m.length-1];if(!g&&last&&last.from===me()&&X.seenT>=ms(last.t))box.append(h('div',{class:'mut sm',style:'text-align:right',text:'Görüldü'}));
 if(!m.length)box.append(h('div',{class:'empty',text:'Henüz mesaj yok. İlk mesajı sen yaz.'}));
 if(!g){const n=streakFor(key);box.prepend(h('div',{class:'mut sm',style:'text-align:center',text:n?'🔥 '+n+' günlük sohbet serisi':'🔥 Sohbet serisini başlat'}))}end();requestAnimationFrame(end)};
chatSend=async function(){const i=$('#chat-in'),text=i.value.trim().slice(0,500);if(!text||(!FR.with&&!FR.groupWith))return;const e=X.edit,r=X.reply;i.value='';X.edit=X.reply=null;bar();
 try{if(e)await T(msgs().doc(e.id).update({text,edited:true}));else await T(msgs().add({from:me(),text,t:stamp(),...(r?{reply:{from:r.from,text:brief(r)}}:{})}))}catch(err){i.value=text;X.edit=e;X.reply=r;bar();fail()}};
addEventListener('hashchange',()=>{X.edit=X.reply=null;if($('#rbar'))bar();$('#chat-in').value=''});
{const stop=frStop;frStop=function(){X.un.forEach(u=>u());if(X.seenUn)X.seenUn();Object.assign(X,{un:[],watched:{},likes:{},com:{},follow:{},fon:false,asked:{},mine:{},seenWith:null,seenUn:null});stop()}}
