/* Studora: arkadaş daveti ve hikâye paylaşım kartı.
   Davet: studora.com.tr/?d=<kullanıcı> bağlantısıyla gelen kişi kaydolunca refs/{yeni} = {by} yazılır (firestore.rules: bir kez, yalnızca yeni hesap).
   Ödül: davet edilen 700 SP ('refi:once'), davet eden her arkadaş için 700 SP ('refb:<ad>'); ikisine de satılmayan "Elçi" rozeti (bd9).
   Hikâye kartı: oturum sonu ekranından 1080x1920 görsel; altında davet bağlantın yazar. */
(()=>{
const BASE='https://studora.com.tr',RK='stu.ref',RW=700,OK=/^[a-z0-9_-]{2,32}$/;
const link=u=>BASE+'/?d='+encodeURIComponent(u);
const shareText=u=>'Studora\'da birlikte ders çalışalım! Bu bağlantıyla katılırsan ikimiz de '+RW+' SP kazanırız: '+link(u);
const still=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const ICO={
  plane:'<path d="M21.5 2.5 10.6 13.4"/><path d="M21.5 2.5 15 21l-4.4-7.6L3 9z"/>',
  copy:'<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M15 9V5.5A2.5 2.5 0 0 0 12.5 3h-7A2.5 2.5 0 0 0 3 5.5v7A2.5 2.5 0 0 0 5.5 15H9"/>',
  check:'<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  share:'<path d="M12 15V3M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v6.5A2.5 2.5 0 0 0 7.5 21h9a2.5 2.5 0 0 0 2.5-2.5V12"/>',
  chat:'<path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.6-4.3A8.5 8.5 0 1 1 20.5 11.5z"/>',
  link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3.2-3.2a4.5 4.5 0 0 0-6.4-6.4L12 5.6"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3.2 3.2a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  gift:'<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13M5 12v8a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-8M12 8S10.5 3 7.8 3.6C5.5 4.1 6.3 8 12 8zM12 8s1.5-5 4.2-4.4C18.5 4.1 17.7 8 12 8z"/>'};
const ico=(n,s)=>'<svg viewBox="0 0 24 24" width="'+(s||20)+'" height="'+(s||20)+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICO[n]+'</svg>';
const I=(n,s,c)=>{const e=h('i',{class:c||'dv-ic'});e.innerHTML=ico(n,s);return e};
const pend=()=>{try{const r=JSON.parse(localStorage.getItem(RK)||'null');return r&&OK.test(r.by)&&Date.now()-r.t<30*864e5?r:null}catch(e){return null}};

/* ---------- 1) Bağlantıyla gelme: daveti sakla, adres çubuğunu temizle, kayıt ekranında göster ---------- */
(()=>{const q=new URLSearchParams(location.search),d=(q.get('d')||'').toLowerCase().trim();if(!d)return;
  if(OK.test(d))try{localStorage.setItem(RK,JSON.stringify({by:d,t:Date.now()}))}catch(e){}
  q.delete('d');try{history.replaceState(null,'',location.pathname+(q.toString()?'?'+q:'')+location.hash)}catch(e){}})();
function authBanner(){const r=pend(),box=$('#auth .ax-box'),sub=$('#au-sub');if(!r||!box||!sub||$('.dv-inv'))return;
  let sess=false;try{sess=localStorage.getItem('studora_sess')==='1'}catch(e){}if(sess)return;
  sub.after(h('div',{class:'dv-inv',role:'note'},[h('span',{class:'dv-inv-av',text:r.by.slice(0,1).toUpperCase()}),
    h('div',{},[h('b',{text:'Bir arkadaşın seni Studora’ya davet etti'}),h('small',{text:'Kaydol, ikiniz de '+RW+' SP ve Elçi rozeti kazanın.'})])]));
  const rb=$('#seg-a button[data-v="r"]');if(rb)setTimeout(()=>rb.click(),60)}
setTimeout(authBanner,300);

/* ---------- 2) Kayıt sonrası: davet kaydı ---------- */
async function refWrite(){const r=pend();if(!r||!auth||!auth.currentUser)return;const u=me();if(!u||u===r.by){try{localStorage.removeItem(RK)}catch(e){}return}
  try{await db.collection('refs').doc(u).set({by:r.by,t:firebase.firestore.FieldValue.serverTimestamp()})}catch(e){}
  try{localStorage.removeItem(RK)}catch(e){}}
window.refSignup=()=>Promise.race([refWrite(),new Promise(r=>setTimeout(r,4000))]);
/* kayıt akışı dışında (örneğin bağlantıya hesap açıldıktan hemen sonra tıklandıysa): yalnızca 1 günden yeni hesaplar */
function refLate(){const r=pend();if(!r||!auth||!auth.currentUser)return;const c=Date.parse((auth.currentUser.metadata||{}).creationTime||'');
  if(c&&Date.now()-c<864e5)refWrite();else try{localStorage.removeItem(RK)}catch(e){}}

/* ---------- 3) Ödüller ---------- */
const DV={mine:null,list:[],at:0,busy:false,inLoaded:false,checked:0};
async function claim(k,y,who){const r=db.collection('sp').doc(me()),inv=r.collection('inv').doc('bd9');
  return db.runTransaction(async t=>{const s=await t.get(r),rc=await t.get(r.collection('tx').doc(k)),iv=await t.get(inv);if(rc.exists)return false;const o=s.exists?s.data():{};
    const gun=r.collection('gun').doc(String(SP_DAY())),g=await t.get(gun),top=(g.exists?g.data().a:0)+RW;if(top>3000)throw Error('cap');t.set(gun,{a:top});
    t.set(r.collection('tx').doc(k),{y,a:RW,d:today(),t:firebase.firestore.FieldValue.serverTimestamp()});
    t.set(r,{earned:(o.earned||0)+RW,bal:(o.bal||0)+RW,spent:o.spent||0,day:o.day||0,dayEarn:o.dayEarn||0,last:k});
    if(!iv.exists)t.set(inv,{n:'Elçi',t:firebase.firestore.FieldValue.serverTimestamp()});return true})}
async function rewards(){if(DV.busy||!auth||!auth.currentUser||typeof SPX==='undefined'||!SPX.ready)return;DV.busy=true;const u=me();
  try{
    if(!DV.inLoaded){const s=await db.collection('refs').doc(u).get().catch(()=>null);DV.inLoaded=true;DV.mine=s&&s.exists?s.data():null}
    if(DV.mine&&!SPX.CL.has('refi:once')){const ok=await claim('refi:once','refi').catch(()=>null);if(ok!==null){SPX.CL.add('refi:once');spCache();if(ok){spPop(RW);toast('@'+dec(DV.mine.by)+' davetiyle katıldın · +'+RW+' SP ve Elçi rozeti')}}}
    if(Date.now()-DV.at>120000){DV.at=Date.now();const q=await db.collection('refs').where('by','==',u).get().catch(()=>null);
      if(q){DV.list=q.docs.map(d=>({u:d.id,t:d.data().t?ms(d.data().t):0})).sort((a,b)=>b.t-a.t);draw()}}
    for(const x of DV.list){const k='refb:'+x.u;if(SPX.CL.has(k))continue;const ok=await claim(k,'refb').catch(()=>null);if(ok===null)break;SPX.CL.add(k);spCache();if(ok){spPop(RW);toast('@'+dec(x.u)+' davetinle katıldı · +'+RW+' SP')}}
  }finally{DV.busy=false}}
setInterval(()=>{try{if(typeof S!=='undefined'&&S&&auth&&auth.currentUser){refLate();rewards()}}catch(e){}},5000);

/* ---------- 4) Davet sayfası ---------- */
const tp=document.createElement('template');
tp.innerHTML='<div class="pg hide" id="p-davet"><div class="nb"><button class="bk" data-g="home"><i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa</button><span class="nt">Davet et</span></div><div class="in" id="dv-in"></div></div>';
$('#app .nav').before(tp.content.firstChild);PG.push('davet');DEEP.push('davet');
/* Ana ekranda bir kerelik davet satırı; kapatılınca Ayarlar > Davet et'te durur (S.dvOff) */
const XSVG='<svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5 5 19"/></svg>';
window.xIcon=XSVG;
function homeCard(){const home=$('#p-home .in');if(!home||typeof S==='undefined'||!S)return;let c=$('#dv-home');
  if(S.dvOff||!auth||!auth.currentUser){if(c)c.remove();return}
  if(c)return;
  if(!window.KIS){
  const x=h('span',{class:'an-x',role:'button',tabindex:'0','aria-label':'Kapat'});x.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg>';
  const ic0=h('i',{class:'ib'});ic0.innerHTML=ico('plane',22);
  c=h('div',{class:'an-panel',id:'dv-home'},[h('button',{type:'button',class:'row',onclick:()=>go('davet')},[ic0,h('span',{class:'n'},['Arkadaşını davet et',h('small',{text:'İkiniz de '+RW+' SP kazanın'})]),x])]);
  const off=e=>{e.preventDefault();e.stopPropagation();S.dvOff=1;save();
    const done=()=>{c.remove();toast('İstediğin zaman Ayarlar\'dan bulabilirsin')};
    if(still()||!c.animate)return done();
    c.animate([{opacity:1,height:c.offsetHeight+'px'},{opacity:0,height:'0px'}],{duration:320,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'}).onfinish=done};
  x.onclick=off;x.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')off(e)};
  $('#apk-card').before(c);return}   /* telefon: araçların altında, sayfanın sonunda */
  const x=h('button',{type:'button',class:'xb dv-hx','aria-label':'Kapat'});x.innerHTML=XSVG;
  const ic0=h('i',{class:'dv-hi'});ic0.innerHTML=ico('plane',20);
  c=h('div',{class:'dv-home mt',id:'dv-home',role:'button',tabindex:'0',onclick:()=>go('davet'),onkeydown:e=>{if(e.key==='Enter')go('davet')}},[ic0,
    h('span',{class:'dv-ht'},[h('b',{text:'Arkadaşını davet\u00a0et'}),h('small',{text:'İkiniz de '+RW+' SP'})]),x,h('span',{class:'dv-go',text:'Davet et'})]);
  x.onclick=e=>{e.stopPropagation();S.dvOff=1;save();
    const done=()=>{c.remove();toast('İstediğin zaman Ayarlar\'dan bulabilirsin')};
    if(still()||!c.animate)return done();
    const cs=getComputedStyle(c);c.style.overflow='hidden';
    c.animate([{opacity:1,height:c.offsetHeight+'px',marginTop:cs.marginTop},{opacity:0,height:'0px',marginTop:'0px'}],{duration:420,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'}).onfinish=done};
  /* uygulama duyurusuyla yan yana, iki küçük kutu */
  const apk=$('#apk-card');
  if(apk&&home.contains(apk)){let duo=$('#hm-duo');if(!duo){duo=h('div',{class:'hm-duo mt',id:'hm-duo'});apk.before(duo);duo.append(apk)}duo.append(c)}
  else{const gl=home.querySelector(':scope>.gl');if(gl)gl.before(c);else home.append(c)}}
/* Ayarlar: "Davet et" bölümü (her zaman) */
function settingsRow(){const pg=$('#p-ayar .in');if(!pg||$('#st-davet'))return;
  const gl=h('div',{class:'gl',id:'st-davet',text:'Davet et'});
  const grp=h('div',{class:'grp ic'},[h('button',{type:'button',class:'row',onclick:()=>go('davet')},[(()=>{const i=h('i',{class:'ib',style:'--c:#8b5cf6'});i.innerHTML=ico('plane',18);return i})(),h('span',{class:'n'},['Arkadaşını davet et',h('small',{text:'İkiniz de '+RW+' SP kazanın'})]),(()=>{const i=h('i',{class:'ch'});i.innerHTML=svg('chev');return i})()])]);
  const at=$('#st-about');if(at)at.before(gl,grp);else{const out=$('#out');const anc=out&&(out.closest('.grp')||out);if(anc)anc.before(gl,grp);else pg.append(gl,grp)}}
setInterval(()=>{try{homeCard();settingsRow()}catch(e){}},1500);
async function copy(t,btn){const done=()=>{if(btn){btn.classList.add('ok');const l=btn.querySelector('span');const o=l&&l.textContent;if(l)l.textContent='Kopyalandı';setTimeout(()=>{btn.classList.remove('ok');if(l)l.textContent=o},1600)}else toast('Kopyalandı')};
  if(window.copyText){copyText(t);if(btn)done();return}
  try{await navigator.clipboard.writeText(t);done()}catch(e){toast('Kopyalanamadı')}}
async function shareInvite(){const u=me(),t=shareText(u);
  try{if(navigator.share){await navigator.share({title:'Studora',text:t});return}}catch(e){if(e.name==='AbortError')return}
  copy(t)}
function medal(sz){try{const it=spCat('bd9');const m=h('span',{class:'dv-md'});m.innerHTML=shopArt.medal(it,sz);return m}catch(e){return I('gift',sz*.6)}}
function draw(){const box=$('#dv-in');if(!box||location.hash!=='#davet'||typeof S==='undefined'||!S)return;const u=me(),url=link(u),n=DV.list.length;
  if(DV.mine&&typeof needProf==='function')needProf(DV.mine.by);
  DV.list.forEach(x=>{if(typeof needProf==='function')needProf(x.u)});
  const hero=h('section',{class:'dv-hero'},[h('div',{class:'dv-art','aria-hidden':'true'},[h('i',{class:'dv-orbit'}),h('i',{class:'dv-orbit o2'}),I('plane',44,'dv-plane')]),
    h('h1',{text:'Arkadaşlarını davet et'}),
    h('p',{text:'Birlikte çalışmak daha kolay. Bağlantınla katılan her arkadaşın için ikiniz de ödül kazanırsınız.'})]);
  const rew=h('section',{class:'dv-rw'},[
    h('div',{class:'dv-rc'},[h('b',{text:'+'+RW+' SP'}),h('small',{text:'sana, her arkadaş için'})]),
    h('div',{class:'dv-rc'},[h('b',{text:'+'+RW+' SP'}),h('small',{text:'arkadaşına, hoş geldin'})]),
    h('div',{class:'dv-rc'},[medal(34),h('small',{text:'Elçi rozeti ikinize'})])]);
  const cb=h('button',{type:'button',class:'dv-copy','aria-label':'Bağlantıyı kopyala'},[I('copy',18),h('span',{text:'Kopyala'})]);cb.onclick=()=>copy(url,cb);
  const lk=h('section',{class:'dv-link'},[h('small',{text:'Davet bağlantın'}),h('div',{class:'dv-lb'},[I('link',18),h('span',{text:url.replace('https://','')}),cb])]);
  const wa=h('a',{class:'dv-b2',href:'https://wa.me/?text='+encodeURIComponent(shareText(u)),target:'_blank',rel:'noopener'},[I('chat',19),h('span',{text:'WhatsApp'})]);
  const sh=h('button',{type:'button',class:'dv-b1',onclick:shareInvite},[I('share',19),h('span',{text:'Davet et'})]);
  const how=h('section',{class:'dv-how'},[h('h2',{text:'Nasıl çalışır?'}),...[['Bağlantını paylaş','WhatsApp, Instagram ya da istediğin yerden gönder.'],['Arkadaşın kaydolur','Bağlantıyla açtığında davetin otomatik tanınır.'],['İkiniz de kazanırsınız',RW+' SP ve Elçi rozeti hesaplarınıza eklenir.']].map(([t,d],i)=>h('div',{class:'dv-st'},[h('span',{text:String(i+1)}),h('div',{},[h('b',{text:t}),h('small',{text:d})])]))]);
  const ls=h('section',{class:'dv-ls'},[h('div',{class:'dv-lh'},[h('h2',{text:'Davet ettiklerin'}),h('span',{class:'dv-cnt',text:String(n)})]),
    n?h('div',{class:'grp'},DV.list.map(x=>h('button',{type:'button',class:'row dv-fr',onclick:()=>{if(typeof profileSheet==='function')profileSheet(x.u)}},[avatar(x.u,38,false),h('span',{class:'n'},[typeof nameOf==='function'?nameOf(x.u):x.u,h('small',{text:'@'+(typeof dec==='function'?dec(x.u):x.u)})]),h('span',{class:'dv-plus',text:'+'+RW+' SP'})])))
     :h('div',{class:'dv-empty'},[I('user',22),h('span',{text:'Henüz kimse katılmadı. İlk davetini gönder, Elçi rozeti seni bekliyor.'})])]);
  const mine=DV.mine?h('div',{class:'dv-by'},[I('check',16),h('span',{text:'@'+dec(DV.mine.by)+' davetiyle katıldın'})]):null;
  box.replaceChildren(hero,rew,lk,h('div',{class:'dv-acts'},[sh,wa]),how,ls,mine||'')}
window.dvDraw=draw;
addEventListener('hashchange',()=>{if(location.hash==='#davet'){DV.at=0;draw();rewards()}});
if(location.hash==='#davet')setTimeout(draw,800);
{let last=0;setInterval(()=>{if(location.hash==='#davet'){const k=Object.keys(FR.prof||{}).length;if(k!==last){last=k;draw()}}},1500)}

/* ---------- 5) Hikâye kartı (1080x1920) ---------- */
window.storyShare=async d=>{
  const W=1080,H=1920,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d');
  const FD='"Bricolage Grotesque Variable",system-ui,sans-serif',FB='"Instrument Sans Variable",system-ui,sans-serif';
  try{await Promise.all([document.fonts.load('800 100px "Bricolage Grotesque Variable"'),document.fonts.load('600 40px "Instrument Sans Variable"')])}catch(e){}
  const logo=await new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src='logo.png?v=3'});
  /* zemin */
  const g=x.createLinearGradient(0,0,W*.4,H);g.addColorStop(0,'#1d1148');g.addColorStop(.5,'#120b30');g.addColorStop(1,'#07051a');x.fillStyle=g;x.fillRect(0,0,W,H);
  const glow=(cx,cy,r,col,a)=>{const rg=x.createRadialGradient(cx,cy,0,cx,cy,r);rg.addColorStop(0,col);rg.addColorStop(1,'rgba(0,0,0,0)');x.globalAlpha=a;x.fillStyle=rg;x.fillRect(cx-r,cy-r,r*2,r*2);x.globalAlpha=1};
  glow(540,780,620,'#8b5cf6',.55);glow(980,180,420,d.tc||'#f472b6',.22);glow(80,1700,520,'#38bdf8',.16);
  let sd=7;const rnd=()=>(sd=(sd*16807)%2147483647)/2147483647;
  for(let i=0;i<110;i++){x.globalAlpha=.12+rnd()*.35;x.fillStyle='#fff';x.beginPath();x.arc(rnd()*W,rnd()*H,rnd()*1.8+.4,0,7);x.fill()}x.globalAlpha=1;
  const T=(s,X,Y,f,col,al,ls)=>{x.font=f;x.fillStyle=col||'#fff';x.textAlign=al||'center';if('letterSpacing' in x)x.letterSpacing=(ls||0)+'px';x.fillText(s,X,Y);if('letterSpacing' in x)x.letterSpacing='0px'};
  const rr=(X,Y,w,hh,r)=>{x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+hh,r);x.arcTo(X+w,Y+hh,X,Y+hh,r);x.arcTo(X,Y+hh,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath()};
  /* üst: logo + tarih */
  x.font='800 50px '+FD;const bw=x.measureText('Studora').width,lw=logo?64:0,bx=540-(bw+lw+18)/2;
  if(logo)x.drawImage(logo,bx,232,64,64);T('Studora',bx+lw+18,282,'800 50px '+FD,'#fff','left');
  T(d.when.toLocaleUpperCase('tr-TR'),540,372,'600 30px '+FB,'rgba(255,255,255,.62)','center',4);
  /* halka */
  const cx=540,cy=760,R=270,LW=30,A0=-Math.PI/2;
  x.lineCap='round';x.lineWidth=LW;x.strokeStyle='rgba(255,255,255,.09)';x.beginPath();x.arc(cx,cy,R,0,7);x.stroke();
  if(d.f0>0){x.lineCap='butt';x.strokeStyle='rgba(167,139,250,.38)';x.beginPath();x.arc(cx,cy,R,A0,A0+d.f0*2*Math.PI);x.stroke()}
  if(d.f1>d.f0){let st;if(x.createConicGradient){st=x.createConicGradient(A0,cx,cy);st.addColorStop(0,'#a78bfa');st.addColorStop(.5,'#e879f9');st.addColorStop(1,'#a78bfa')}else{st=x.createLinearGradient(cx-R,cy-R,cx+R,cy+R);st.addColorStop(0,'#a78bfa');st.addColorStop(1,'#e879f9')}
    x.save();x.shadowColor='rgba(232,121,249,.55)';x.shadowBlur=36;x.lineCap='round';x.strokeStyle=st;x.beginPath();x.arc(cx,cy,R,A0+d.f0*2*Math.PI,A0+d.f1*2*Math.PI);x.stroke();x.restore()}
  {let fs=124;x.font='800 '+fs+'px '+FD;while(x.measureText(d.total).width>2*R-120&&fs>60){fs-=4;x.font='800 '+fs+'px '+FD}T(d.total,cx,cy+fs*.24,'800 '+fs+'px '+FD,'#fff')}
  T(d.label,cx,cy+100,'600 38px '+FB,'rgba(255,255,255,.7)');
  T(d.cap,540,1135,'600 38px '+FB,'rgba(255,255,255,.9)');
  /* dersler */
  let y=1205;const rows=d.rows.slice(0,4);
  if(rows.length>1){const hh=56+rows.length*84;x.fillStyle='rgba(255,255,255,.06)';rr(110,y,860,hh,40);x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();
    let bx2=160;const bwid=760;rows.forEach(r=>{const w=Math.max(10,bwid*r.m/d.mins-8);x.fillStyle=r.c;rr(bx2,y+40,w,14,7);x.fill();bx2+=w+8});
    rows.forEach((r,i)=>{const yy=y+120+i*84;x.fillStyle=r.c;x.beginPath();x.arc(172,yy-12,11,0,7);x.fill();
      let nm=r.n;x.font='600 38px '+FB;while(x.measureText(nm).width>520&&nm.length>3)nm=nm.slice(0,-2);if(nm!==r.n)nm=nm.trim()+'…';
      T(nm,204,yy,'600 38px '+FB,'#fff','left');T(r.t,920,yy,'700 38px '+FB,'#fff','right')});
    y+=hh+40}else y+=30;
  /* bugün / hafta / seri */
  const sh=150;x.fillStyle='rgba(255,255,255,.06)';rr(110,y,860,sh,40);x.fill();x.strokeStyle='rgba(255,255,255,.08)';x.lineWidth=2;x.stroke();
  d.stats.forEach(([v,l],i)=>{const sx=110+860/6*(i*2+1);T(v,sx,y+72,'700 42px '+FB,'#fff');T(l,sx,y+116,'500 30px '+FB,'rgba(255,255,255,.6)');
    if(i){x.fillStyle='rgba(255,255,255,.1)';x.fillRect(110+860/3*i,y+32,2,sh-64)}});
  /* alt: davet */
  T('Paylaş',540,1690,'600 34px '+FB,'rgba(255,255,255,.75)');
  const lt=link(d.u).replace('https://',''),pw=Math.min(900,(x.font='700 36px '+FB,x.measureText(lt).width+96));
  const pg=x.createLinearGradient(540-pw/2,0,540+pw/2,0);pg.addColorStop(0,'#8b5cf6');pg.addColorStop(1,'#d946ef');x.fillStyle=pg;rr(540-pw/2,1722,pw,84,42);x.fill();
  T(lt,540,1777,'700 36px '+FB,'#fff');
  const blob=await new Promise(r=>c.toBlob(r,'image/png'));if(!blob)return toast('Görsel oluşturulamadı');
  const f=new File([blob],'studora-oturum.png',{type:'image/png'}),url=URL.createObjectURL(blob);
  /* önizleme: paylaş / kaydet (uygulama içi tarayıcıda basılı tutup kaydetme) */
  const wv=/; wv\)/.test(navigator.userAgent),canFile=!!(navigator.canShare&&(()=>{try{return navigator.canShare({files:[f]})}catch(e){return false}})());
  openSheet(close=>{
    const sb=h('button',{type:'button',class:'btn',onclick:async()=>{try{await navigator.share({files:[f],text:shareText(d.u)});close()}catch(e){if(e.name!=='AbortError')toast('Paylaşılamadı')}}},[I('share',19),h('span',{text:'Hikâyede paylaş'})]);
    const dl=h('button',{type:'button',class:'btn ghost',onclick:()=>{const a=h('a',{href:url,download:f.name});document.body.append(a);a.click();a.remove();toast('Görsel indirildi')}},[h('span',{text:'Görseli kaydet'})]);
    return [h('div',{class:'sh'},[h('span'),h('b',{text:'Paylaş'}),h('button',{type:'button',class:'tb b',text:'Kapat',onclick:close})]),
      h('div',{class:'st-pv'},h('img',{src:url,alt:'Oturum kartı önizlemesi'})),
      h('div',{class:'st-acts'},[canFile?sb:null,wv?h('div',{class:'mut sm st-hint',text:'Görsele basılı tutup kaydedebilir ya da ekran görüntüsü alabilirsin.'}):dl].filter(Boolean))]})};
})();
