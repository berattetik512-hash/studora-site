/* Studora: Mağaza. Üstte ayna: kendi profilin ve bir mesajın. Raftaki ürüne dokununca satın almadan üzerinde görürsün;
   düğme hep aynanın altında durur. Fiyat, satın alma ve kuşanma sp.js'tedir (spBuy, spBuyFz, spEquip); burada yalnızca görünüm var.
   sp.js spDraw() Mağaza sekmesinde magazaCiz(kutu,bekleyenÖdüller) çağırır. Öğeler bir kez kurulur, veri değişince yerinde yazılır. */
(()=>{
const RAF=[['theme','Tema'],['frame','Çerçeve'],['badge','Rozet'],['title','Unvan'],['chat','Balon'],['frz','Seri']];
const EGRI='cubic-bezier(.3,.7,.1,1)';
const M={kat:'theme',dene:{},sec:null,yer:null};   /* dene: üstünde denenenler, sec: aynada anlatılan ürün, yer: son dokunulan nokta */
const oynat=(el,k,s,o)=>RM||!el.isConnected?null:el.animate(k,{duration:s,easing:EGRI,...o});
const takili=k=>SPX.eq[k]||'',simdi=k=>k in M.dene?M.dene[k]:takili(k),urun=id=>id?spCat(id):null;
const fark=()=>Object.keys(M.dene).some(k=>M.dene[k]!==takili(k));

/* ---------- iskelet ---------- */
const bak=h('b'),odul=h('button',{type:'button',class:'mz-hap',onclick:()=>{SPX.tab='q';spDraw()}}),env=h('button',{type:'button',class:'mz-hap',text:'Envanter',onclick:()=>go('envanter')});
const ust=h('div',{class:'mz-ust'},[h('p',{class:'mz-bak'},[bak,' SP']),odul,env]);
const zemin=h('div',{class:'mz-zemin','aria-hidden':'true'}),yuz=h('div',{class:'mz-yuz'}),ad=h('b',{class:'mz-kisi'}),rozet=h('span',{class:'mz-rz'}),unvan=h('div',{class:'mz-un'}),
  balon=h('span',{class:'sh-stage mz-bs'}),buz=h('div',{class:'mz-buz'}),geri=h('button',{type:'button',class:'mz-geri',text:'Üstümdekine dön',onclick:()=>{M.dene={};M.sec=null;ciz()}});
const kisi=h('div',{class:'mz-kart'},[yuz,h('div',{class:'mz-ad'},[ad,rozet]),unvan]);
const ayna=h('div',{class:'mz-ayna'},[zemin,kisi,balon,buz,geri]);
const bAd=h('b'),bNot=h('small'),bilgi=h('div',{class:'mz-bilgi','aria-live':'polite'},[bAd,bNot]),al=h('button',{type:'button',class:'mz-al'});
const sahne=h('section',{class:'mz-sahne','aria-label':'Üzerinde gör'},[ayna,h('div',{class:'mz-alt'},[bilgi,al])]);
const cizgi=h('i'),kat=h('div',{class:'mz-kat',role:'tablist','aria-label':'Ürün türü'},[...RAF.map(([k,t])=>h('button',{type:'button',role:'tab','data-k':k,text:t,onclick:()=>katSec(k)})),cizgi]),raf=h('div',{class:'mz-raf'});
const kok=h('div',{class:'mz'},[ust,h('div',{class:'mz-arka','aria-hidden':'true'}),sahne,h('div',{class:'mz-sag'},[kat,raf])]);

/* ---------- ayna ---------- */
const buzKup=dolu=>{const e=h('span',{class:'mz-kup'+(dolu?' dolu':'')});e.innerHTML='<svg viewBox="0 0 80 88" aria-hidden="true"><path class="u" d="M40 4 74 23 40 42 6 23Z"/><path class="s" d="M6 23 40 42V84L6 65Z"/><path class="g" d="M74 23 40 42V84L74 65Z"/><path class="p" d="M17 36v18M24 40v8M48 12l-14 8" /></svg>';return e};
let im={};
function aynaCiz(){const buzda=M.kat==='frz',T=urun(simdi('theme')),F=urun(simdi('frame')),R=urun(simdi('badge')),U=urun(simdi('title')),B=urun(simdi('chat')),yeni={t:T?T.id:'-',f:(F?F.id:'-')+(T&&T.id==='th11'&&!F?'p':''),r:R?R.id:'-',u:U?U.id:'-',b:(B?B.id:'-')+(T&&T.scene?T.id:''),z:buzda?'z'+fzAvail():''},ilk=!im.t,n=yeni;
  ayna.classList.toggle('buzda',buzda);
  /* tema: dokunduğun yerden dalga gibi yayılır */
  if(im.t!==n.t){const k=h('div',{class:'mz-kat1',style:T?'background:'+T.v:''});ayna.classList.toggle('temali',!!T);zemin.append(k);const eski=[...zemin.children].slice(0,-1),r=zemin.getBoundingClientRect(),y=M.yer||[r.left+r.width/2,r.bottom],x=y[0]-r.left+'px '+Math.min(r.height,Math.max(0,y[1]-r.top))+'px';
    const a=ilk?null:oynat(k,[{clipPath:'circle(0px at '+x+')'},{clipPath:'circle('+Math.hypot(r.width,r.height)+'px at '+x+')'}],620);if(a)a.finished.then(()=>eski.forEach(e=>e.remove()),()=>eski.forEach(e=>e.remove()));else eski.forEach(e=>e.remove())}
  if(im.f!==n.f){const a=spAv(me(),92);a.className=a.className.split(' ').filter(c=>!/^(jewel|j-orbit|polar-ring|orb.*)$/.test(c)).join(' ');a.style.removeProperty('--j-art');a.removeAttribute('title');if(F)spFrame(a,F,92);else if(T&&T.id==='th11')a.classList.add('polar-ring');yuz.replaceChildren(a);if(!ilk)oynat(a,[{transform:'scale(.8) rotate(-14deg)',opacity:.3},{transform:'none',opacity:1}],520)}
  if(im.r!==n.r){rozet.innerHTML=R?shopArt.medal(R,30):'';if(!ilk&&R)oynat(rozet,[{transform:'scale(2.4) rotate(-20deg)',opacity:0},{transform:'none',opacity:1}],460)}
  if(im.u!==n.u){unvan.replaceChildren(...(U?[h('span',{text:U.v})]:[]));unvan.className='mz-un'+(U?' v-'+spRar(U.p)[0]:'');if(!ilk&&U)oynat(unvan,[{clipPath:'inset(0 50%)',letterSpacing:'.2em'},{clipPath:'inset(0 -20%)',letterSpacing:'0'}],520)}
  if(im.b!==n.b){const b=h('span',{class:'sh-bub'+(B?' '+B.id:' duz'),text:'Bugün 3 blok yaptım'});if(T&&T.scene)b.style.cssText='background:'+(B?'':T.scene.bubble)+' padding-box,'+T.scene.rim+' border-box;border:1.5px solid transparent;color:#fff';if(B&&T&&T.scene)b.removeAttribute('style');balon.replaceChildren(b);if(!ilk)oynat(b,[{transform:'scale(.5)',opacity:0},{transform:'none',opacity:1}],440)}
  if(im.z!==n.z&&buzda){const v=fzAvail(),d=buz.querySelectorAll('.dolu').length;buz.replaceChildren(...Array.from({length:SP_FZMAX},(_,i)=>buzKup(i<v)));if(im.z)[...buz.children].slice(d,v).forEach(e=>oynat(e,[{transform:'translateY(-60px)',opacity:0},{transform:'none',opacity:1}],520))}
  im=n;const adi=(FR.prof[me()]||{}).name||dec(me());if(ad.textContent!==adi)ad.textContent=adi;
  geri.hidden=buzda||!fark()}

/* ---------- aynanın altı: ne olduğu, fiyatı ve tek düğme ---------- */
function altCiz(){const b=SPX.sp.bal||0;let a='Üstünde dene',n='Bir ürüne dokun, almadan önce kendinde gör.',d=null;
  if(M.kat==='frz'){const v=fzAvail(),dolu=v>=SP_FZMAX;a='Seri dondurucu';n=dolu?'Üç dondurucun da hazır. Biri kullanılınca yenisini alabilirsin.':'Kaçırdığın günü kapatır, serin sürer. Elinde '+v+'/'+SP_FZMAX+'.';d=dolu?null:b>=SP_FZ?['al',spFmt(SP_FZ)+' SP','Satın al',spBuyFz]:['az',spFmt(SP_FZ)+' SP',spFmt(SP_FZ-b)+' SP eksik',kazan]}
  else if(M.sec){const u=urun(M.sec),tk=takili(u.k)===u.id;a=u.n;n=spRar(u.p)[1]+'. '+u.d.replace(/^(Mitik|Nadir): */,'').replace(/^./,c=>c.toLocaleUpperCase('tr')).replace(/\.$/,'')+'.';
    d=SPX.inv[u.id]?[tk?'cik':'tak',tk?'Çıkar':'Kuşan','',()=>spEquip(u)]:b>=u.p?['al',spFmt(u.p)+' SP','Satın al',()=>satinAl(u)]:['az',spFmt(u.p)+' SP',spFmt(u.p-b)+' SP eksik',kazan]}
  const k=a+'|'+n+'|'+(d?d.slice(0,3).join('|'):'');al.onclick=d?d[3]:null;if(k===altCiz.k)return;const ilk=!altCiz.k;altCiz.k=k;
  bAd.textContent=a;bNot.textContent=n;al.hidden=!d;if(d){al.className='mz-al '+d[0];al.replaceChildren(h('b',{text:d[1]}),...(d[2]?[h('span',{text:d[2]})]:[]))}
  if(!ilk)oynat(bilgi,[{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],280)}
const kazan=()=>{SPX.tab='q';spDraw()};
async function satinAl(u){if(al.disabled)return;al.disabled=true;try{await spBuy(u);if(SPX.inv[u.id])konfeti()}finally{al.disabled=false}}
function konfeti(){if(RM)return;const r=al.getBoundingClientRect(),C=['#ffd54a','#fff','#ff9f6b','#8fdcb5','#9db8ff'];for(let i=0;i<22;i++){const p=h('i',{class:'mz-pul'}),a=-Math.PI/2+(Math.random()-.5)*2.6,d=60+Math.random()*110;p.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+8)+'px;background:'+C[i%5];document.body.append(p);
  p.animate([{transform:'none',opacity:1},{transform:'translate('+Math.cos(a)*d+'px,'+(Math.sin(a)*d+70)+'px) rotate('+Math.random()*500+'deg)',opacity:0}],{duration:800+Math.random()*400,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>p.remove())}}

/* ---------- raf ---------- */
function gorsel(u){const nm=[...String((FR.prof[me()]||{}).name||dec(me())||'A')][0].toLocaleUpperCase('tr');
  if(u.k==='theme')return h('span',{class:'mz-g tema',style:'background:'+u.v});
  if(u.k==='frame'){const a=h('span',{class:'mz-kafa',text:nm});spFrame(a,u,58);return h('span',{class:'mz-g'},a)}
  if(u.k==='badge'){const g=h('span',{class:'mz-g'});g.innerHTML=shopArt.medal(u,66);return g}
  if(u.k==='title')return h('span',{class:'mz-g yazi v-'+spRar(u.p)[0]},h('b',{text:u.v}));
  return h('span',{class:'mz-g sh-stage mz-bs2'},h('span',{class:'sh-bub '+u.id,text:'Selam!'}))}
let rafIm='';
function rafCiz(yon){const k=M.kat;
  kat.querySelectorAll('button').forEach(b=>{const on=b.dataset.k===k;b.classList.toggle('on',on);b.setAttribute('aria-selected',String(on))});cizgiKoy();
  const l=k==='frz'?[]:SP_CAT.filter(x=>x.k===k&&(!x.hide||SPX.inv[x.id])).sort((a,b)=>a.p-b.p).map(x=>spCat(x.id)||x),im=k+l.map(x=>x.id+x.n).join();
  if(im!==rafIm){rafIm=im;raf.className='mz-raf k-'+k;
    raf.replaceChildren(...(k==='frz'?[h('ol',{class:'mz-nasil'},[['Al ve beklet','En çok üç dondurucun olabilir.'],['Bir günü kaçır','Hastalık, yol, sınav. Olur.'],['Serin sürsün','Dondurucu o günü kapatır, sen bir şey yapmazsın.']].map(([a,b])=>h('li',{},[h('b',{text:a}),h('span',{text:b})])))]
      :l.map(u=>{const f=h('span',{class:'mz-f'}),b=h('button',{type:'button',class:'mz-u','data-id':u.id,onclick:e=>dene(u,e)},[gorsel(u),h('b',{class:'mz-n',text:u.n.replace(/ (Çerçeve|Balon)$/,'')}),f]);b.f=f;return b})));
    if(yon)studoraMotion.reveal(raf,yon)}
  if(k==='frz')return;const bal=SPX.sp.bal||0;
  l.forEach((u,i)=>{const e=raf.children[i],tk=takili(k)===u.id,own=SPX.inv[u.id],on=simdi(k)===u.id;e.classList.toggle('on',on);e.setAttribute('aria-pressed',String(on));
    const m=(tk?'Takılı':own?'Sende':u.p?spFmt(u.p)+' SP':'Hediye'),c='mz-f'+(tk?' tk':own?' own':u.p>bal?' az':'');if(e.f.textContent!==m)e.f.textContent=m;if(e.f.className!==c)e.f.className=c;e.setAttribute('aria-label',u.n+', '+m+(on?', üzerinde':', üzerinde gör'))})}
function cizgiKoy(){const b=kat.querySelector('.on');if(!b||!b.offsetWidth)return;cizgi.style.width=b.offsetWidth+'px';cizgi.style.transform='translateX('+b.offsetLeft+'px)'}
function katSec(k){if(k===M.kat)return;const s=x=>RAF.findIndex(r=>r[0]===x),yon=s(k)-s(M.kat);M.kat=k;M.sec=M.dene[k]&&M.dene[k]!==takili(k)?M.dene[k]:null;ciz(yon);
  const b=kat.querySelector('.on');kat.scrollTo({left:b.offsetLeft-(kat.clientWidth-b.offsetWidth)/2,behavior:RM?'auto':'smooth'});
  const pg=$('#p-sp'),ust0=raf.getBoundingClientRect().top-kat.getBoundingClientRect().bottom;if(ust0<-4)pg.scrollTop+=ust0-6}
/* ikinci dokunuş denemeyi bırakır; seçili ürün aynada anlatılır */
function dene(u,e){const r=e.currentTarget.getBoundingClientRect();M.yer=[r.left+r.width/2,r.top+r.height/2];
  if(M.sec===u.id&&simdi(u.k)===u.id&&takili(u.k)!==u.id){delete M.dene[u.k];M.sec=null}else{M.dene[u.k]=u.id;M.sec=u.id}
  try{navigator.vibrate&&navigator.vibrate(5)}catch(x){}ciz()}

function ciz(yon){bak.textContent=spFmt(SPX.sp.bal);aynaCiz();altCiz();rafCiz(yon)}
window.magazaCiz=(R,bekleyen)=>{odul.hidden=!bekleyen.length;odul.textContent=bekleyen.length+' ödül al';R.append(kok);ciz();requestAnimationFrame(cizgiKoy)};
/* eski çizimlerde kuşanılan ürün değişince deneme kaydı eşitlenir */
/* ayna üste yapışınca arkası kapanır, raftakiler köşelerden görünmez */
const sayfa=$('#p-sp');let y1=0;sayfa.addEventListener('scroll',()=>{if(!y1&&kok.isConnected)y1=requestAnimationFrame(()=>{y1=0;kok.classList.toggle('yapis',ust.getBoundingClientRect().bottom<parseFloat(getComputedStyle(sahne).top)-10)})},{passive:true});
if(window.ResizeObserver)new ResizeObserver(cizgiKoy).observe(kat);
addEventListener('hashchange',()=>{if(location.hash!=='#sp'){M.dene={};M.sec=null}});
/* Mağaza sekmesi açıkken sayfa kendini çizsin */
if(typeof S!=='undefined'&&S&&location.hash==='#sp')spDraw();
})();
