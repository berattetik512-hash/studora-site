/* Akış görünümü. Arama ve sekmeler yalnızca yüklenmiş gönderileri süzer. */
(()=>{
const page=$('#p-akis'),list=$('#feed-list'),composer=page?.querySelector('.composer');
if(!page||!list||!composer)return;
const icons={
 search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
 send:'<path d="M3 10 21 3l-7 18-3-8zM11 13 21 3"/>',
 photo:'<rect x="3" y="3.5" width="18" height="17" rx="4"/><circle cx="9" cy="9" r="1.6"/><path d="m4 17 4-4 3 3 5-5 5 5"/>',
 poll:'<path d="M5 19V9m7 10V4m7 15v-7" stroke-width="3.2"/>',
 smile:'<circle cx="12" cy="12" r="9.25"/><path d="M8 14a4.5 4.5 0 0 0 8 0M9 9h.1M15 9h.1"/>',
 down:'<path d="m7 10 5 5 5-5"/>',arrow:'<path d="M4 12h15m-6-6 6 6-6 6"/>',

 friends:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-7.7 14-7.7 14 0M16 5a3.3 3.3 0 0 1 0 6.3M18 14q4 .8 4 5"/>',
 question:'<circle cx="12" cy="12" r="9"/><path d="M9.2 9a2.85 2.85 0 1 1 4.1 2.6q-1.3.7-1.3 2M12 17h.01"/>',
 room:'<path d="M3 20h18M6 20V5l10-2v17M16 6h3v14M12 12v1"/>',
 text:'<path d="M5 6h14M5 12h10M5 18h7"/>'
};
const icon=k=>{const i=h('span',{class:'af-ic','aria-hidden':'true'});i.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round">'+icons[k]+'</svg>';return i};
const btn=(c,label,fn,kids)=>h('button',{type:'button',class:c,'aria-label':label,onclick:fn},kids);
const title=page.querySelector('.lt'),area=page.querySelector('.in'),input=$('#post-text'),kind=$('#post-kind'),send=$('#post-send');
const search=h('input',{type:'search',placeholder:'Akışta ara',maxlength:90,'aria-label':'Yüklenen gönderilerde ara',autocomplete:'off'});
const find=h('label',{class:'af-find'},[icon('search'),search]);
const rooms=()=>go('odalar');
const top=h('header',{class:'af-top'},[title,find,btn('af-mini','Çalışma odaları',rooms,icon('room'))]);
const reports=btn('af-reports','Şikâyetler',()=>window.sikayetler(),'Şikâyetler');
function adminLink(){
 if(auth?.currentUser?.email==='studora@users.yks.invalid'){
   if(!reports.isConnected)top.insertBefore(reports,find);
 }else reports.remove();
}
const people=h('div',{class:'af-people'}),friendsLink=()=>go('arkadas');
const rail=h('aside',{class:'af-side','aria-label':'Çalışma ve arkadaşlar'},[
 btn('af-room','Çalışma odalarına git',rooms,[h('b',{text:'Birlikte çalış'}),h('span',{},['Çalışma odaları',icon('arrow')])]),
 h('section',{class:'af-friends'},[h('div',{class:'af-caption'},[h('h2',{text:'Arkadaşlarım'}),btn('af-more','Arkadaşlarıma git',friendsLink,['Tümü',icon('arrow')])]),people])
]);
const modes=[['all','Tümü'],['friends','Arkadaşlar'],['question','Sorular'],['poll','Anketler']];
let mode='all',lastPeople='',lastOwner='';
const tabs=h('div',{class:'af-tabs',role:'group','aria-label':'Gönderi filtresi'},modes.map(([id,name])=>btn('af-tab',name,()=>filter(id),name)));
const empty=h('div',{class:'af-empty',hidden:true,role:'status'});
const column=h('div',{class:'af-main'},[composer,tabs,empty,list]);
area.replaceChildren(top,column,rail);
const fold=s=>String(s||'').toLocaleLowerCase('tr-TR').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
function filter(id){
 mode=id;
 [...tabs.children].forEach((b,i)=>b.setAttribute('aria-pressed',String(modes[i][0]===mode)));
 const q=fold(search.value.trim()),authors=new Set(friends()),posts=new Map(feedItems.map(p=>[p.id,p]));
 let count=0;
 const articles=list.querySelectorAll('article[data-pid]');
 for(const a of articles){
  const p=posts.get(a.dataset.pid);if(!p)continue;
  const yes=mode==='all'||(mode==='friends'&&authors.has(p.uid))||(mode==='question'&&p.kind==='question')||(mode==='poll'&&p.poll);
  const match=!q||fold([nameOf(p.uid),p.text,...(p.poll?.o||[])].join(' ')).includes(q);
  a.hidden=!yes||!match;
  if(!a.hidden)count++;
 }
 empty.hidden=!articles.length||!!count;
 if(!empty.hidden)empty.replaceChildren(icon(q?'search':'text'),h('b',{text:q?'Eşleşen gönderi yok':'Bu bölümde henüz gönderi yok'}),btn('af-reset','Tüm gönderileri göster',()=>{search.value='';filter('all')},'Tüm gönderileri göster'));
}
search.oninput=()=>filter(mode);
function peopleDraw(){
 const todayKey=today();
 const fs=friends().filter(akisGorunur).map(u=>({u,m:Math.floor(+FR.stats[u]?.td?.[todayKey]||0),on:online(u)}))
   .sort((a,b)=>Number(b.on)-Number(a.on)||b.m-a.m).slice(0,6);
 const identity=u=>[u,nameOf(u),FR.prof[u]?.photo,spEqOf(u)?.frame];
 const key=JSON.stringify(fs.map(({u,m,on})=>[identity(u),m,on]));
 if(key!==lastPeople){
  lastPeople=key;
  people.replaceChildren(...fs.map(({u,m,on})=>{
   const name=nameOf(u),time=m?fmtT(m):'';
   return btn('af-person',name+(on?', çevrimiçi':'')+(m?', bugün '+time:''),()=>openPublicProfile(u),[
    h('span',{class:'af-pic'+(on?' is-online':'')},avatar(u,36,false)),
    h('span',{class:'af-pname'},[h('b',{text:name}),h('small',{text:on?'Çevrimiçi':'Çevrimdışı'})]),
    h('span',{class:'af-duration',title:'Bugünkü sayaç süresi',text:time})
   ])
  }));
  if(!fs.length)people.append(btn('af-add','Arkadaş bul',friendsLink,[icon('friends'),'Arkadaş bul']));
 }
 const owner=JSON.stringify(identity(me())),slot=composer.querySelector('.cp-me');
 if(slot&&owner!==lastOwner){slot.replaceChildren(avatar(me(),40,false));lastOwner=owner}
}
function refresh(){adminLink();filter(mode);if(!page.classList.contains('hide')&&auth?.currentUser)peopleDraw()}
addEventListener('blocks-changed',refresh);
new MutationObserver(refresh).observe(list,{childList:true});
addEventListener('hashchange',()=>{if(location.hash==='#akis')refresh()});
input.placeholder='Bugün ne paylaşmak istersin?';
input.rows=1;
const counter=h('small',{class:'af-count',hidden:true});
composer.querySelector('.cp-row').after(counter);
const grow=()=>{input.style.height='auto';input.style.height=Math.min(204,input.scrollHeight+2)+'px';counter.hidden=input.value.length<1200;counter.textContent=input.value.length+' / 1500'};
input.addEventListener('input',grow);input.addEventListener('focus',grow);
const typeIcon=h('span',{class:'af-type-icon'}),select=h('label',{class:'af-select'});
kind.before(select);select.append(typeIcon,kind,icon('down'));
function updateKind(){
 typeIcon.replaceChildren(icon(({text:'text',question:'question',photo:'photo'})[kind.value]||'text'));
 input.placeholder=kind.value==='question'?'Hangi soruda takıldın?':kind.value==='photo'?'Fotoğrafına bir şeyler yaz…':'Bugün ne paylaşmak istersin?';
}
kind.onchange=updateKind;updateKind();
send.append(icon('send'));
new MutationObserver(()=>{
 if(send.disabled)return;
 grow();
 if(!input.value&&!$('#post-preview').children.length){search.value='';filter('all')}
}).observe(send,{attributes:true,attributeFilter:['disabled']});
// Fotoğraf seçimi
const photo=composer.querySelector('[for="post-file"]');
photo.replaceChildren(icon('photo'));photo.title='Fotoğraf ekle';photo.setAttribute('aria-label',photo.title);photo.setAttribute('role','button');photo.tabIndex=0;
photo.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('#post-file').click()}};
function tools(){
 const gif=composer.querySelector('.gf-btn');
 if(gif)gif.title=gif.getAttribute('aria-label');
 for(const [selector,id,panel] of [['.emo-btn','smile','.emo'],['[aria-label="Anket ekle"]','poll','.poll-draft']]){
  const b=composer.querySelector(selector),target=composer.querySelector(panel);
  if(!b||!target)continue;
  b.replaceChildren(icon(id));b.title=b.getAttribute('aria-label');
  const sync=()=>b.setAttribute('aria-expanded',String(!target.hidden));
  sync();new MutationObserver(sync).observe(target,{attributes:true,attributeFilter:['hidden']});
 }
}
if(!window.__dcl)document.addEventListener('DOMContentLoaded',tools,{once:true});else tools();
refresh();
})();
