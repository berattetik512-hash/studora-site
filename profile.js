/* Profil sayfası ve ana ekran düzeni */
(()=>{
const el=s=>{const t=document.createElement('template');t.innerHTML=s.trim();return t.content.firstChild};
const home=$('#p-home .in');
/* ana ekran: SP Mağazası ve YKS Sayacı, diğer seçeneklerle aynı listede ilk iki satır; altında sade seri kartı */
let fire=null;
if(window.KIS){
['rozet','hedef'].forEach(g=>{const r=home.querySelector('.grp.ic .row[data-g="'+g+'"]');if(r)r.remove()});
const spRow=home.querySelector('.row[data-g="sp"]'),cdRow=home.querySelector('.row[data-g="sayac"]');
cdRow.parentNode.prepend(spRow,cdRow);
fire=el('<div class="fire"><b></b><span><strong>Gün serisi</strong><small></small></span></div>');
home.querySelector('.in>button.card[data-g="sayac"]').after(fire);
$('#xp-home').hidden=true;
}
$('#nav-exam-label').closest('button').replaceWith(el('<button data-g="profil"><i>'+svg('user')+'</i>Profil<span id="nav-exam-label" hidden></span></button>'));
{const a_=$('.nav [data-g="ayar"]'),p_=$('.nav [data-g="profil"]');if(p_){if(a_)a_.before(p_);else ($('#app .nav-cap')||$('#app .nav')).append(p_)}}
const row=(g,t,s)=>{const n=home.querySelector('.row[data-g="'+g+'"] .n');n.firstChild.textContent=t;if(s)n.querySelector('small').textContent=s};
row('plan','Hedef ve Plan','Günlük hedef, hafta ve görevler');row('analiz','Deneme Analizi','Netlerin, güçlü ve zayıf derslerin');
$$('#p-analiz .nt,#p-analiz .lt').forEach(e=>e.textContent='Deneme Analizi');
$$('#p-plan .nt,#p-plan .lt').forEach(e=>e.textContent='Hedef ve Plan');
$('#planc').before(...[...$('#p-hedef .in').children].filter(e=>!e.matches('.lt')));
WP.splice(0,WP.length,...WP.filter(w=>!['zumrut','mercan','safak','kozmos'].includes(w[0])));
/* profil sayfası */
const page=el('<div class="pg hide" id="p-profil"><div class="nb"><button class="bk" aria-label="Geri">‹ Geri</button><span class="nt" id="pr-nt"></span><button class="bk" id="pr-more" aria-label="Seçenekler">⋯</button></div><div class="in"><div id="pr"></div><div id="pr-own"></div><div id="pr-lock" class="pr-lock" hidden></div><div id="pr-tabs" class="pr-tabs"><button type="button" class="on">Dersler</button><button type="button">Rekorlar</button><button type="button">Pasaport</button></div><div id="pr-pager" class="pr-pager"><div class="pr-pane" id="pr-courses"></div><div class="pr-pane" id="pr-rec"></div><div class="pr-pane" id="pr-passport"></div></div><div id="pr-posts" hidden></div></div></div>');
$('#app .nav').before(page);PG.push('profil');
/* Ayarlar alt menüden kalktı: profilin üst çubuğunda dişli düğmesi; Ayarlar sayfası profilin alt sayfası */
{const g=h('button',{type:'button',class:'bk pr-set','aria-label':'Ayarlar',title:'Ayarlar',onclick:()=>go('ayar')});
 g.innerHTML='<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.7 1.7 0 00-1.8-.3 1.7 1.7 0 00-1 1.5V21a2 2 0 11-4 0v-.1a1.7 1.7 0 00-1.1-1.5 1.7 1.7 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1a1.7 1.7 0 00.3-1.8 1.7 1.7 0 00-1.5-1H3a2 2 0 110-4h.1a1.7 1.7 0 001.5-1.1 1.7 1.7 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1a1.7 1.7 0 001.8.3H9a1.7 1.7 0 001-1.5V3a2 2 0 114 0v.1a1.7 1.7 0 001 1.5 1.7 1.7 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.7 1.7 0 00-.3 1.8V9a1.7 1.7 0 001.5 1H21a2 2 0 110 4h-.1a1.7 1.7 0 00-1.5 1z"/></svg>';
 const mr=page.querySelector('#pr-more');if(mr)mr.before(g);
 if(!DEEP.includes('ayar'))DEEP.push('ayar');}
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});
const ed=$('#pf-edit-open'),show=$('#xp-showcase');
ed.previousElementSibling.hidden=true;show.previousElementSibling.hidden=true;
show.hidden=true;ed.removeAttribute('style');
/* rozetler: başlıktaki seviye alanına basınca açılır */
const badges=()=>{xpRender();openSheet(close=>{const c=show.cloneNode(true);c.hidden=false;c.removeAttribute('id');return [h('div',{class:'gl',text:'Rozetler'}),c,h('button',{class:'ab b mt',text:'Kapat',onclick:close})]})};
$('#pr-own').append(ed,$('#pf-editor'),show);
let who=null,seq=0,plist=[],pown=false;
addEventListener('post-gone',e=>{
  for(const [u,posts] of PL)if(posts.some(x=>x.id===e.detail))PL.set(u,posts.filter(x=>x.id!==e.detail));
  if(!plist.some(x=>x.id===e.detail))return;
  plist=plist.filter(x=>x.id!==e.detail);paint()});
addEventListener('post-edit',e=>{const x=plist.find(y=>y.id===e.detail.id);if(x){x.text=e.detail.text;x.image=e.detail.image;x.edited=true;paint()}});
/* Dersler, Rekorlar ve Pasaport */
const tabs=$('#pr-tabs'),pager=$('#pr-pager'),panes=[...pager.children];
let ti=0;
const fit=()=>{pager.style.height=panes[ti].offsetHeight+'px'};
const sel=i=>{
  ti=i;
  panes.forEach((pane,k)=>{
    pane.inert=k!==i;
    tabs.children[k].classList.toggle('on',k===i);
    tabs.children[k].setAttribute('aria-pressed',String(k===i));
    tabs.children[k].setAttribute('aria-controls',pane.id)
  });
  if(i===2)showPassport();
  fit()
};
[...tabs.children].forEach((b,k)=>b.onclick=()=>pager.scrollTo({left:k*pager.clientWidth,behavior:RM?'instant':'smooth'}));
const ind=el('<i class="pr-ind"></i>');tabs.append(ind);
/* beyaz çizgi, sayfa kaydırmasını (tıklama animasyonu ya da parmakla sürükleme) anlık izler */
const moveInd=()=>{const w=pager.clientWidth;if(!w)return;const r=Math.max(0,Math.min(panes.length-1,pager.scrollLeft/w));ind.style.transform='translateX('+r*100+'%)'};
let indRaf=0;
pager.addEventListener('scroll',()=>{if(!indRaf)indRaf=requestAnimationFrame(()=>{indRaf=0;moveInd()});const w=pager.clientWidth;if(!w)return;const i=Math.round(pager.scrollLeft/w);if(i!==ti)sel(i)},{passive:true});
addEventListener('resize',moveInd);moveInd();
if(window.ResizeObserver)panes.forEach(e=>new ResizeObserver(fit).observe(e));
/* ders ilerlemesi: { dersId: [yüzde, kalan konu] } */
const myCs=window.myCs=()=>{const cs={};visible().forEach(s=>{let d=0;s.t.forEach((_,i)=>{if(S.st[s.id+'.'+i]==2)d++});cs[s.id]=[pct(s),s.t.length-d]});return cs};
function paintRec(r,own){const box=$('#pr-rec');if(!box)return;
  if(!r||typeof r!=='object'||!(+r.tot>0||+r.bs>0)){box.replaceChildren(h('div',{class:'empty',text:own?'Çalışmaya başlayınca rekorların burada görünür.':'Rekorlar henüz paylaşılmadı.'}));fit();return}
  box.replaceChildren(recCard(r,true));fit()}
/* seri: sohbetteki alevin mavi hali, sayının sağında */
const BLUE_FL='<svg viewBox="0 0 24 26" width="14" height="16" aria-hidden="true"><defs><linearGradient id="prbf" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#2563eb"/><stop offset="1" stop-color="#60a5fa"/></linearGradient></defs><path fill="url(#prbf)" stroke="#93c5fd" stroke-width="1.15" d="M12 1C13 7 4 9 3 15a9 9 0 1 0 18-1c-.4-3-1.8-5-3.5-6.5 0 2-.5 3.5-1.8 4.5C17 7 15 3 12 1Z"/><path fill="#7dd3fc" d="M11 10c0 4-5 5-4 10a5.2 5.2 0 0 0 10-1c.4-2-1-4-1.5-4.5-.3 1.3-1 2-1.8 2.4.4-3-1-5.6-2.7-6.9Z"/><path fill="#e0f2fe" d="M12 18q-4.6 5 0 5.8 4.1-.9 0-5.8Z"/></svg>';
// Ziyaretçiler için yalnızca sekme açıldığında, sunucunun izin verdiği özeti al.
let passportOwner=null,passportRequest=null;
const passportBox=$('#pr-passport');
function clearPassport(){
  passportRequest=null;passportOwner=null;passportBox.replaceChildren()
}
function showPassport(){
  if(!passportOwner||passportRequest||ti!==2||pager.hidden)return;
  const user=passportOwner,viewer=me(),request=passportRequest={};
  const current=()=>passportRequest===request&&me()===viewer&&curP==='profil';
  window.StudoraPassport.show(passportBox,user,current,fit).catch(e=>{
    if(!current())return;
    passportRequest=null;
    const denied=e.code==='permission-denied';
    passportBox.replaceChildren(h('div',{class:'empty',text:denied?'Bu pasaporta erişilemiyor.':'Pasaport yüklenemedi.'}));
    if(!denied)passportBox.append(h('button',{type:'button',class:'ab b',text:'Tekrar dene',onclick:showPassport}));
    fit()
  })
}
addEventListener('studora-air-book',()=>{
  if(curP==='profil'&&passportOwner===me()){
    passportRequest=null;showPassport()
  }
});
let prG=null;
function paintCourses(cs,s,own){
  const ids=SUBJ.filter(x=>cs&&cs[x.id]),box=$('#pr-courses');
  if(!ids.length){box.replaceChildren(h('div',{class:'empty',text:own?'Henüz ders yok.':'Ders bilgisi henüz paylaşılmadı.'}));fit();return}
  const groups=[...new Set(ids.map(x=>x.g))];if(groups.length===1)prG=groups[0];else if(!groups.includes(prG))prG=null;   /* TYT/AYT'ye basılana kadar dersler kapalı */
  const avg=l=>l.length?Math.round(l.reduce((a,x)=>a+cs[x.id][0],0)/l.length):0;
  const net=r=>r?r.d-r.y/4:0,fnet=v=>(Math.round(v*100)/100).toLocaleString('tr');
  const dens=g=>own?(S.den||[]).filter(d=>(d.tp||'').toUpperCase()===g).sort((a,b)=>a.d.localeCompare(b.d)||(a.t||0)-(b.t||0)):[];
  const tot=d=>Object.values(d.r||{}).reduce((a,r)=>a+net(r),0);
  const left=l=>l.reduce((a,x)=>a+cs[x.id][1],0),kaldi=n=>n?n+' konu kaldı':'Tüm konular bitti';
  const body=h('div',{class:'pc2-body'});
  const tg=groups.length>1?h('div',{class:'pc2-tg'},groups.map(g=>{const l=ids.filter(x=>x.g===g),on=g===prG;
    return h('button',{type:'button','aria-expanded':String(on),onclick:()=>{prG=on?null:g;paintCourses(cs,s,own);if(prG)studoraMotion.reveal(box.querySelector('.pc2-body'))}},[h('b',{text:g}),h('span',{text:'%'+avg(l)}),h('small',{text:kaldi(left(l))}),h('i',{class:'pr-track'},h('i',{style:'width:'+avg(l)+'%'}))])})):null;
  if(!prG){box.replaceChildren(tg);fit();return}
  const l=ids.filter(x=>x.g===prG),dl=dens(prG),last=dl[dl.length-1],nodes=[];
  if(!tg)nodes.push(h('div',{class:'pc2-sum'},[h('b',{text:prG}),h('span',{text:'%'+avg(l)}),h('small',{text:kaldi(left(l))}),h('i',{class:'pr-track'},h('i',{style:'width:'+avg(l)+'%'}))]));
  /* tek denemede çizilecek bir gidişat yoktur: yalnızca net yazılır */
  if(dl.length){const six=dl.slice(-6),vals=six.map(tot),n=vals.length,mx=Math.max(...vals),mn=Math.min(...vals),df=vals[n-1]-vals[0],gun=d=>new Date(d.d+'T12:00').toLocaleDateString('tr-TR',{day:'numeric',month:'short'});
    nodes.push(h('div',{class:'pc2-den'},[h('div',{class:'g'},[h('b',{text:n>1?'Son '+n+' '+prG+' denemesi':'Son '+prG+' denemesi'}),h('small',{text:n>1?(df?(df>0?fnet(df)+' net arttı':fnet(-df)+' net düştü'):'Netlerin aynı'):gun(last)})]),
      n>1?h('div',{class:'pc2-bars'},vals.map((v,k)=>h('span',{title:gun(six[k])},[h('em',{text:fnet(v)}),h('i',{style:'height:'+Math.round(8+30*(v-mn)/Math.max(1e-9,mx-mn||1))+'px'})]))):h('strong',{text:fnet(vals[0])+' net'})]))}
  nodes.push(h('div',{class:'pc2-list'},l.map(x=>{const [pc,lf]=cs[x.id],r=last&&last.r&&last.r[x.id];
    return h('div',{class:'pc2-row'+(pc?'':' bos')},[h('b',{text:x.n}),h('span',{text:'%'+pc}),h('small',{text:lf?lf+' konu kaldı':'Tamamlandı'}),r?h('em',{text:'son net '+fnet(net(r))}):null,h('i',{class:'pr-track'},h('i',{style:'width:'+pc+'%'}))].filter(Boolean))})));
  body.replaceChildren(...nodes);
  box.replaceChildren(...(tg?[tg]:[]),body);fit()}
/* gönderiler yalnızca bir şey değişince yeniden çizilir: fotoğraflar her güncellemede baştan çözülmez */
let pKey='';const PL=new Map();   /* PL: bu oturumda bakılan profillerin gönderileri */
function paint(){const lk=x=>X.likes[x.id]||[],k=JSON.stringify([pu,pmore,plist.map(x=>[x.id,x.text,x.edited,x.image?x.image.length:0,lk(x).length,lk(x).includes(me()),(X.com[x.id]||[]).length,x.poll?X.votes[x.id]:0,x.createdAt?when(ms(x.createdAt),true):''])]),box=$('#pr-posts');
  plist.forEach(x=>watchPost(x.id,x));if(k===pKey&&box.firstChild&&!box.querySelector('.isk'))return;pKey=k;
  box.replaceChildren(...(plist.length?plist.map(x=>{
  const top=h('div',{style:'display:flex;align-items:center;gap:8px'},[h('small',{class:'mut',style:'flex:1',text:(x.createdAt?when(ms(x.createdAt),true):'')+(x.edited?' · düzenlendi':'')}),postMore(x)]);
  return h('article',{class:'card mt','data-pid':x.id},[top,h('div',{style:'white-space:pre-wrap;overflow-wrap:anywhere;margin-top:6px',text:x.text||''}),...(safeImg(x.image)?[h('img',{class:'feed-photo',loading:'lazy',decoding:'async',src:x.image,alt:'Gönderi',onclick:()=>viewImage(x.image)})]:[]),...(x.poll?[pollPost(x)]:[]),postActs(x)])}):[h('div',{class:'empty',text:pown?'Henüz paylaşım yapmadın.':'Henüz gönderi yok.'})]));
  if(pmore&&plist.length)$('#pr-posts').append(h('button',{class:'ab b mt',text:'Daha fazla göster',onclick:moreP}))}
const df=drawFeed;drawFeed=function(){df();if(location.hash==='#profil')paint()};
/* seviye ve rozetler: arkadaşta istatistik belgesindeki xp ve earnedBadges kullanılır */
function levelBox(own,s){
  const lv=own?xpSummary():{level:s.level||1,...(Number.isFinite(s.xp)&&xpLevel(s.xp).level===s.level?{xp:s.xp,...xpLevel(s.xp)}:{})};
  const got=XP_RULES.filter(own?b=>lv.achievements.some(a=>a.id===b.id&&a.earned):b=>(s.earnedBadges||[]).includes(b.id)).sort((a,b)=>b.sp-a.sp);
  const w=lv.level>=100?100:lv.next?Math.min(100,Math.round(lv.into/lv.next*100)):0,first=got.slice(0,6);
  return h(own?'button':'div',{class:'pr-lv',...(own?{type:'button','aria-label':'Seviye '+lv.level+', '+got.length+' rozet. Tüm rozetleri aç',onclick:badges}:{})},[
    h('span',{class:'pr-lt'},[h('b',{text:'Seviye '+lv.level}),h('small',{text:lv.level>=100?'En üst seviye':lv.next?'Sonraki seviyeye '+(lv.next-lv.into).toLocaleString('tr')+' XP':''})]),
    ...(lv.xp!=null?[h('i',{class:'pr-track'},h('i',{style:'width:'+w+'%'}))]:[]),
    ...(got.length||own?[h('span',{class:'pr-bd'},[...first.map(b=>h('i',{title:b.name,art:b.icon})),h('small',{text:own?got.length+'/'+XP_RULES.length+' rozet':got.length+' rozet'})])]:[])])}
/* gönderiler en yeniden 30 tanesi; (uid + createdAt) bileşik dizini yoksa eski sorguya düşer ama yine limitlidir */
const PLIM=30;
let plast=null,pmore=false,pu=null,pbusy=false;
async function PQ(u,after){const c=db.collection('posts').where('uid','==',u);
  try{let q=c.orderBy('createdAt','desc');if(after)q=q.startAfter(after);const r=await q.limit(PLIM).get();if(u===pu){pmore=r.size>=PLIM;plast=r.docs[r.docs.length-1]||plast}return r}
  catch(e){if(after)throw e;const r=await c.limit(PLIM).get();pmore=false;return r}}
async function moreP(){if(pbusy||!pu)return;pbusy=true;try{const q=await PQ(pu,plast);const have=new Set(plist.map(x=>x.id));plist=plist.concat(q.docs.filter(d=>!have.has(d.id)).map(d=>({id:d.id,...d.data()})));paint()}catch(e){toast('Gönderiler yüklenemedi')}pbusy=false}
/* Profil beklemeden çizilir: kendininki ve arkadaşlarınki zaten bellektedir, başkasınınki cihazdaki son hâlidir.
   Bilgiler ve gönderiler ayrı ayrı gelir; fotoğraflı gönderiler profilin açılmasını geciktirmez. */
async function draw(){
  if(!S||!auth.currentUser)return;
  const u=who||me(),own=u===me(),n=++seq,ark=!own&&friends().includes(u),canli=!!FR.prof[u]&&(own||ark&&!!FR.stats[u]),kendi=()=>({level:xpSummary().level});
  $('#pr-own').hidden=!own;$('#pr-more').hidden=own;page.querySelector('.pr-set').hidden=!own;page.querySelector('.bk').style.visibility=own?'hidden':'';
  $('#pr-courses').replaceChildren();$('#pr-rec').replaceChildren();clearPassport();pager.scrollLeft=0;sel(0);
  pu=u;pown=own;plist=[];pmore=false;plast=null;
  const depo=canli?null:(DEPO.al('prof')||{})[u],bil=own?{p:FR.prof[u]||{},s:kendi()}:canli?{p:FR.prof[u],s:FR.stats[u]}:depo||(FR.prof[u]&&{p:FR.prof[u],s:null});let cizilen='';
  const gizli=p=>!own&&((!!p.priv&&!friends().includes(u))||!!(FR.blkBy||{})[u]),gonderiBekle=()=>{plist=PL.get(u)||[];if(plist.length)paint();else $('#pr-posts').replaceChildren(iskelet(2,'isk-ak'))};
  if(bil&&!FR.prof[u])FR.prof[u]=bil.p;   /* ad ve fotoğraf buradan okunur */
  if(bil){cizilen=JSON.stringify([bil.p,bil.s]);bas(u,own,bil.p,bil.s);if(!gizli(bil.p))gonderiBekle()}
  else{tabs.hidden=pager.hidden=true;$('#pr-lock').hidden=true;$('#pr').replaceChildren(iskelet(1,'isk-pr'));$('#pr-posts').replaceChildren()}
  if(own)xpRender();
  /* ağ takılırsa (özellikle iOS) sonsuza dek beklenmez: 7 sn sonra cihazdaki önbellek, o da yoksa elde olanla çizilir */
  const gd=ref=>{const g=onde(ref.get());return T(g,7000).catch(()=>ref.get({source:'cache'}).catch(()=>g)).catch(()=>null)};
  const gonderi=T(onde(PQ(u)),15000).catch(()=>({docs:[],yok:1}));
  try{
    let p=bil&&bil.p;
    if(!canli){const [ps,ss]=await Promise.all([gd(db.collection('profiles').doc(u)),gd(db.collection('stats').doc(u))]);if(n!==seq)return;
      if(ps||!bil){p=(ps&&ps.data())||FR.prof[u]||{};const s=own?kendi():(ss&&ss.data())||{};if(!ps&&!ss&&!FR.prof[u])throw Error('profil gelmedi');FR.prof[u]=p;if(ps&&!own)DEPO.kisi('prof',u,{p,s});
        if(JSON.stringify([p,s])!==cizilen){bas(u,own,p,s);if(!gizli(p))gonderiBekle()}}}
    const qs=await gonderi;if(n!==seq)return;if(qs.yok&&plist.length)return;
    plist=gizli(p)?[]:qs.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>ms(b.createdAt)-ms(a.createdAt));if(!gizli(p)&&!qs.yok)PL.set(u,plist);paint();
  }catch(e){console.warn('profil',e);if(n===seq&&!bil)$('#pr').replaceChildren(h('div',{class:'empty'},[h('div',{text:'Profil yüklenemedi.'}),h('button',{type:'button',class:'qc',style:'margin-top:12px',text:'Tekrar dene',onclick:draw})]))}
}
/* adın altındaki satır: kullanıcı adı, yer, sınav */
const kimlik=(u,p)=>['@'+dec(u),p.city,cname(p.country),p.exam==='kpss'?'KPSS':p.exam?((p.parts||[]).map(x=>x.toUpperCase()).join(' ve ')||'YKS'):''].filter(Boolean).map(t=>h('span',{text:t}));
/* s yoksa (istatistik daha gelmediyse) sayıların yerine çizgi konur, sıfır yazılmaz */
function bas(u,own,p,s){const bos=!s;s=s||{};
    const priv=!own&&!!p.priv&&!friends().includes(u);
    const count=(v,l,k)=>h('div',{'data-k':k},[h('b',{text:String(v)}),h('small',{text:l})]);
    const l=FR.links.find(x=>other(x)===u),btn=(t,f)=>h('button',{class:'qc',text:t,onclick:f});
    const act=own?[]:l&&l.ok?[btn('Mesaj at',()=>openChat(u))]:l?[btn(l.from===me()?'İsteği geri çek':'İsteği kabul et',async e=>{const b=e.currentTarget;b.disabled=true;if(l.from===me()){if(!await frCancel(u)){b.disabled=false;return}}else await link(u).update({ok:true});setTimeout(draw,600)})]:[btn('Arkadaş ekle',async e=>{const b=e.currentTarget;try{await link(u).set({users:[me(),u].sort(),from:me(),ok:false});b.disabled=true;setTimeout(draw,600)}catch(x){toast('İstek gönderilemedi')}})];
    const sure=m=>m<60?m+' dk':Math.floor(m/60).toLocaleString('tr')+' sa',oran=()=>{const vs=visible();let t=0,d=0;vs.forEach(x=>x.t.forEach((_,i)=>{t++;if(S.st[x.id+'.'+i]==2)d++}));return t?Math.round(d/t*100):0};
    const sk=own?streak():(s.d&&s.d>=addD(today(),-1)?+s.streak||0:0),seri=count(bos?'—':sk,'Gün seri','seri');
    if(sk){const f=h('i',{class:'pr-fl'});f.innerHTML=BLUE_FL;seri.firstChild.append(f)}
    if(own){const look=h('button',{type:'button',class:'qc pr-look-open','aria-label':'Profil görünümünü düzenle',title:'Tema ve çerçeve',onclick:profileStyle});
      look.innerHTML='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.4 0 2-1 1.6-2.1-.5-1.5.4-2.9 2-2.9H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10Z"/><path d="M7.5 12.5h.01M9.5 8h.01M14.5 7.5h.01"/></svg>';
      act.push(ed,look)}
    else $('#pr-own').prepend(ed);   /* düzenleme düğmesi sayfadan hiç çıkmaz (handles.js onu arar) */
    $('#pr').replaceChildren(
      h('div',{class:'pr-top'},[h('div',{class:'pr-head'},avatar(u,104,false,true)),h('div',{class:'pr-act'},act),
        h('div',{class:'pr-id'},[h('b',{class:'pr-name',text:nameOf(u)}),h('div',{class:'pr-handle'},kimlik(u,p)),h('div',{class:'pr-bio',text:p.bio||''})])]),
      h('div',{class:'pr-sum'+(priv?' gizli':'')},[
        h('div',{class:'pr-n'},[...(priv?[]:[count(bos?'—':sure(Math.round(own?S.log.reduce((a,e)=>a+e.m,0):(s.total||0))),'Çalışma','sure'),count(bos?'—':'%'+(own?oran():Math.round(s.pct||0)),'İlerleme','oran'),seri]),count(own?friends().length:p.fc||0,'Arkadaş','ark')]),
        ...(priv||bos?[]:[levelBox(own,s)])]));
    $('#pr-nt').textContent=nameOf(u);
    prTheme();
    const lock=$('#pr-lock');lock.hidden=!(priv||(own&&p.priv));lock.textContent=priv?'Bu hesap gizli':'Hesabın gizli: profilin ve ders ilerlemen yalnızca arkadaşlarına görünür. Ana akıştaki gönderilerin herkese açık.';lock.classList.toggle('big',priv);
    tabs.hidden=pager.hidden=priv;
    paintCourses(priv?null:own?myCs():(s.cs||p.cs),s,own);paintRec(priv?null:own?recCalc():(s.rec||p.rec),own);passportOwner=priv?null:u;showPassport();
}
/* kuşanılan profil teması: kapağı doldurur, vurgu rengi de sayfadaki çizgi ve çubuklara geçer */
const PR_ACC={th1:'#ff9270',th2:'#38bdf8',th3:'#34d399',th4:'#c4a5ff',th5:'#fb7189',th6:'#8193ff',th7:'#2fe0c4',th8:'#4cc4a8',th9:'#efb82a',th10:'#e889d0',th11:'#62a8ff'};
function profileStyle(){
  if((who||me())!==me())return;
  openSheet(close=>{
    const owner=me(),draft={},changed={},choices=h('div',{class:'pr-looks'});
    const apply=h('button',{type:'button',class:'btn',text:'Uygula',disabled:'',onclick:async()=>{
      if(apply.disabled||owner!==me()||(who||me())!==owner)return;
      apply.disabled=true;apply.textContent='Kaydediliyor…';choices.inert=tabs.inert=true;
      try{
        await db.collection('spEq').doc(owner).set({...changed},{merge:true});
        close();toast('Profil görünümü güncellendi')
      }catch(e){
        choices.inert=tabs.inert=false;apply.disabled=false;apply.textContent='Uygula';toast('Görünüm kaydedilemedi. Tekrar dene.')
      }
    }});
    const categories=[['theme','Arka plan'],['frame','Çerçeve']];
    const tabs=h('div',{class:'pr-choices'},categories.map(([k,n])=>
      h('button',{type:'button',text:n,onclick:()=>show(k)})));
    function show(kind){
      categories.forEach(([k],i)=>tabs.children[i].setAttribute('aria-pressed',String(k===kind)));
      const active=draft[kind]??SPX.eq?.[kind]??'',items=SP_CAT.filter(x=>x.k===kind&&SPX.inv?.[x.id]).map(x=>spCat(x.id));
      if(kind==='frame')items.push(...SP_LVF.filter(x=>x.lv<=xpSummary().level));
      const row=it=>{
        const on=active===it.id;
        return h('button',{type:'button',class:'pr-look','aria-pressed':String(on),onclick:()=>{
          if((who||me())!==me())return close();
          draft[kind]=on?'':it.id;
          if(draft[kind]===(SPX.eq?.[kind]||''))delete changed[kind];else changed[kind]=draft[kind];
          apply.disabled=!Object.keys(changed).length;show(kind)
        }},[spShopPv(it),h('b',{text:it.n}),h('small',{text:on?'Seçili · Kaldır':'Seç'})])
      };
      choices.replaceChildren(...items.map(row));
      if(!items.length)choices.append(h('p',{class:'mut',text:kind==='theme'?'Henüz bir profil teman yok.':'Henüz bir çerçeven yok. Seviye atlayarak da çerçeve açabilirsin.'}));
    }
    show('theme');
    return [h('div',{class:'sh'},[h('b',{text:'Profil görünümü'}),h('button',{type:'button',class:'tb b',text:'Kapat',onclick:close})]),tabs,choices,h('div',{class:'pr-apply'},apply),
      h('button',{type:'button',class:'tb',text:'SP Mağazası’na git',onclick:()=>{close();SPX.tab='s';go('sp')}})]
  })
}
function prTheme(){
  if(curP!=='profil'||typeof spCat!=='function'||typeof spEqOf!=='function')return;
  const box=$('#pr');if(!box)return;
  const u=who||me(),av=box.querySelector('.pr-head>.av');
  if(av&&pu===u){
    av.replaceWith(avatar(u,104,false,true));
    const name=box.querySelector('.pr-name');
    if(name)name.textContent=nameOf(u);
    const p=FR.prof[u],handle=box.querySelector('.pr-handle'),bio=box.querySelector('.pr-bio');
    if(p&&handle)handle.replaceChildren(...kimlik(u,p));
    if(p&&bio)bio.textContent=p.bio||''
  }
  const t=spCat((spEqOf(who||me())||{}).theme);
  if(t){box.dataset.th=t.id;box.style.setProperty('--pr-cover',t.v);page.style.setProperty('--pr-a',PR_ACC[t.id]||t.scene?.accent||'var(--blue)')}
  else{delete box.dataset.th;box.style.removeProperty('--pr-cover');page.style.removeProperty('--pr-a')}
}
window.prTheme=prTheme;
const open=u=>{who=u;go('profil')};
profileSheet=open;openPublicProfile=open;
page.querySelector('.bk').onclick=()=>history.back();
$('.nav [data-g="profil"]').addEventListener('click',()=>{who=null});
/* sayfa her açıldığında (yenileme dahil) profil doldurulur */
const rt=route;route=function(first){rt(first);if(curP==='profil')draw()};
$('#pr-more').onclick=async()=>{const u=who;if(!FR.blkReady)try{if((await blockRef(u).get()).exists)FR.blk[u]=true}catch(e){}
  openSheet(close=>{const item=(t,f)=>h('button',{class:'ab red',text:t,onclick:()=>{close();setTimeout(f,250)}});
    return [h('div',{class:'ag'},[...(friends().includes(u)?[item('Arkadaşlıktan çıkar',()=>cikar(u))]:[]),item(FR.blk[u]?'Engeli kaldır':'Engelle',()=>toggleBlock(u)),item('Şikâyet et',()=>sikayet('user',u,'','',(FR.prof[u]||{}).name||''))]),h('div',{class:'ag'},h('button',{class:'ab b',text:'İptal',onclick:close}))]},'act')};
/* arkadaşlıktan çıkarma: Arkadaşlar listesinde sayı ve ek düğme durmasın diye buradadır; bitince profil yeniden çizilir */
const cikar=u=>ask(nameOf(u)+' arkadaşlıktan çıkarılsın mı? Aranızdaki tüm mesajlar da silinir.','Çıkar',()=>unfriend(u).then(()=>{toast('Arkadaşlıktan çıkarıldı');setTimeout(()=>{if(curP==='profil'&&who===u)draw()},600)}).catch(()=>toast('Çıkarılamadı')));
/* arkadaş sayısı profile yazılır (başkaları bağlantı listeni okuyamaz) */
const fd=frDraw;frDraw=function(){fd();syncPriv();if(!auth.currentUser)return;if(curP==='profil'&&(!who||who===me())&&FR.links.length){const b=$('#pr [data-k=ark] b');if(b)b.textContent=friends().length}const p=FR.prof[me()],c=friends().length;if(p&&(FR.links.length||p.fc)&&p.fc!==c){p.fc=c;db.collection('profiles').doc(me()).set({fc:c},{merge:true}).catch(()=>{})}};
/* her çizimden sonra: kutular, seri rengi, tekrar rozeti */
/* ders ilerlemesi profil belgesine yazılır (stats kuralları değişmesin diye) */
/* ders ilerlemesi ve rekorlar artık istatistik belgesinde (gizli hesapta yalnızca arkadaşlar okur); profilde kalan eski kopya bir kez silinir */
let cT=0;function pubCs(){clearTimeout(cT);cT=setTimeout(()=>{if(!S||!auth.currentUser)return;const pr=FR.prof[me()];if(!pr)return;if(pr.cs||pr.rec){delete pr.cs;delete pr.rec;db.collection('profiles').doc(me()).update({cs:firebase.firestore.FieldValue.delete(),rec:firebase.firestore.FieldValue.delete()}).catch(()=>{})}const k=JSON.stringify([myCs(),typeof recCalc==='function'?recCalc():0]);if(k!==pubCs.k){pubCs.k=k;frPub()}},3000)}
/* rekorlar profil belgesine yazılır (başkaları senin kayıtlarını okuyamaz) */
function pubRec(){}
/* gizli hesap anahtarı (Ayarlar) */
const pv=$('#priv');
const syncPriv=()=>{const pr=FR.prof[me()];if(pv&&pr)pv.checked=!!pr.priv};
pv.onchange=async()=>{const v=pv.checked;try{await T(db.collection('profiles').doc(me()).set({priv:v},{merge:true}));FR.prof[me()]=Object.assign(FR.prof[me()]||{},{priv:v});toast(v?'Hesabın gizli':'Hesabın herkese açık');frPub(true);if(curP==='profil')draw()}catch(e){pv.checked=!v;toast('Kaydedilemedi')}};
const lo=loadOwnProfile;loadOwnProfile=async function(){await lo.apply(this,arguments);syncPriv()};
const rd=render;render=function(){rd();
  const t=[...$('#stats').children];if(t.length===6){[0,1,2,3,4].forEach(i=>t[i].remove())}
  {const st=$('#stats'),c=st.firstElementChild;st.classList.toggle('st-one',st.children.length===1);
   if(c&&st.children.length===1&&!c.querySelector('.st-bar')){const v=parseInt((c.querySelector('.v')||{}).textContent.replace(/\D/g,''))||0;
    c.setAttribute('role','button');c.onclick=()=>go('konu');c.append(h('i',{class:'st-bar'},h('span',{style:'width:'+v+'%'})))}}   /* yalnızca genel ilerleme (son deneme neti kaldırıldı; diğerleri Bugün kartında var) */
  pubCs();pubRec();
  if(fire){const n=streak();
  fire.querySelector('b').textContent=n;const fz=typeof fzAvail==='function'?fzAvail():0;fire.querySelector('small').textContent=(n?'Böyle devam et':'Bugün çalış, serini başlat')+(fz?' · Dondurucu × '+fz:'');}
  const ids=dueList(),due=ids.length,r=home.querySelector('.row[data-g="tekrar"]');let c=r.querySelector('.cnt');
  if(!c){c=h('i',{class:'cnt'});r.querySelector('.ch').before(c)}c.textContent=due;c.hidden=!due;
  const rs=r.querySelector('small');if(rs)rs.textContent=S.rpOff?'Kapalı':'1-3-7-14-30 gün takvimi';
  // Saatli bildirimleri hatirlat.js yönetir. Liste kısaldığında yeniden bildirim gönderme.
  const regular=ids.filter(id=>!S.rp[id].remindAt).length;
  if(regular){const k='stu.rp.'+me(),v=today()+':'+regular;try{const [day,count]=(localStorage.getItem(k)||'').split(':');if(day!==today()||regular>Number(count)){localStorage.setItem(k,v);if(!window.ODAK&&window.Notification&&Notification.permission==='granted')new Notification('Studora',{body:regular+' konunun tekrar zamanı geldi',icon:'logo.png'})}}catch(e){}}
};
addEventListener('hashchange',()=>{X.last='';if(location.hash==='#sohbet'){stick=true;[60,350,700].forEach(t=>setTimeout(()=>{const p=$('#p-sohbet');if(stick)p.scrollTop=p.scrollHeight},t))}});
comments=function(id){X.open=id;watchComments(id);const r=db.collection('posts').doc(id).collection('comments'),likes={},subs={};let reply=null;
  const list=h('div',{style:'flex:1;overflow:auto;padding:0 16px'}),to=h('button',{class:'sm mut',style:'padding:4px 16px'}),i=h('input',{class:'fin',placeholder:'Yorum ekle…',maxlength:'300'});
  const setReply=c=>{reply=c;to.hidden=!c;if(c){to.textContent=nameOf(c.from)+' kişisine yanıt veriyorsun ✕';i.focus()}};
  const close=()=>{X.open=null;if(X.cLim)delete X.cLim[id];unwatchComments();if(io)io.disconnect();ov.remove();removeEventListener('hashchange',close)};
  const add=async(text,image)=>{const d={from:me(),text,t:stamp()};if(image)d.image=image;
    if(reply){d.parent=reply.parent||reply.id;if(reply.parent&&text)d.text=('@'+dec(reply.from)+' '+text).slice(0,300)}
    try{await T(rlAdd(r,d,'com'));i.value='';setReply(null)}catch(e){toast(e.code==='permission-denied'?'Çok hızlı: yorumlar arasında 10 saniye bekle':'Gönderilemedi. Firebase kurallarını güncelledin mi?')}};
  const send=()=>{const t=i.value.trim();if(t)add(t)};to.onclick=()=>setReply(null);i.onkeydown=e=>{if(e.key==='Enter')send()};
  const cl=cid=>{if(subs[cid])return;subs[cid]=1;r.doc(cid).collection('likes').limit(200).get().then(q=>{likes[cid]=q.docs.map(d=>d.id);if(X.open===id)X.paint()}).catch(()=>{delete subs[cid]})};
  const io='IntersectionObserver' in window?new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){io.unobserve(e.target);cl(e.target.dataset.cid)}}),{root:list}):null;
  const item=(c,sub)=>{needProf(c.from);const lr=r.doc(c.id).collection('likes');
    const L=likes[c.id]||[],on=L.includes(me()),act=(t,f,st)=>h('button',{class:'sm mut',text:t,style:st||'',onclick:f});
    const el=h('div',{class:'who','data-cid':c.id,style:'align-items:flex-start;cursor:default;margin:12px 0 12px '+(sub?'42px':'0')},[avatar(c.from,sub?26:32),h('div',{class:'n'},[h('b',{class:'sm',text:nameOf(c.from)}),h('div',{style:'overflow-wrap:anywhere;font-weight:400',text:c.text}),...(safeImg(c.image)?[h('img',{src:c.image,alt:'GIF',style:'display:block;max-width:180px;border-radius:10px'})]:[]),
      h('div',{style:'display:flex;gap:16px;margin-top:4px'},[act((on?'❤️ ':'♡ ')+(L.length||'Beğen'),()=>{const cur=(likes[c.id]||[]).filter(u=>u!==me());likes[c.id]=on?cur:cur.concat(me());X.paint();(on?lr.doc(me()).delete():lr.doc(me()).set({t:stamp()})).catch(()=>{delete subs[c.id];cl(c.id);toast('Beğenilemedi. Firebase kurallarını güncelledin mi?')})}),act('Yanıtla',()=>setReply(c)),...(c.from===me()||me()==='studora'?[act('Sil',()=>r.doc(c.id).delete().catch(fail))]:[act('Bildir',()=>sikayet('com',c.from,id,c.id,c.text||''))])])])]);if(!subs[c.id]){if(io)io.observe(el);else cl(c.id)}return el};
  X.paint=()=>{if(reply&&!akisGorunur(reply.from))setReply(null);const all=(X.com[id]||[]).filter(c=>akisGorunur(c.from)),ids=new Set(all.map(c=>c.id)),top=all.filter(c=>!ids.has(c.parent));
    list.replaceChildren(...(top.length?top.flatMap(c=>[item(c),...all.filter(k=>k.parent===c.id).map(k=>item(k,true))]):[h('div',{class:'empty',text:'Henüz yorum yok.'})]));
    if((X.com[id]||[]).length>=((X.cLim||{})[id]||50))list.append(h('button',{class:'ab b mt',text:'Daha fazla yorum göster',onclick:()=>{X.cLim=X.cLim||{};X.cLim[id]=(X.cLim[id]||50)+50;watchComments(id,true)}}))};
  const ov=h('div',{class:'af-comments',style:'position:fixed;inset:0;z-index:20;background:var(--bg);display:flex;flex-direction:column;padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) env(safe-area-inset-left,0px)'},[h('div',{style:'display:flex;align-items:center;gap:12px;padding:12px 16px'},[h('button',{class:'qc',text:'‹ Geri',onclick:close}),h('b',{text:'Yorumlar'})]),list,to,h('div',{class:'tools',style:'padding:8px 16px 14px;margin:0;flex-wrap:nowrap'},[i,h('button',{class:'qc gf-btn',text:'GIF',onclick:()=>gifPicker(u=>add('',u))}),h('button',{class:'qc',text:'Paylaş',onclick:send})])]);
  setReply(null);X.paint();document.body.append(ov);addEventListener('hashchange',close)};
})();
