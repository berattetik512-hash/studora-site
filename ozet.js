/* Studora: bilgisayar ana sayfasının özeti (telefonda yüklenmez).
   Üç kart: bugünün programı, haftanın süresi, arkadaşların bugünü. Altında Asistan'a tek satırlık soru. Veriyi saklamaz, yalnızca okur. */
(()=>{
const home=$('#p-home'),next=$('#an-next');if(!window.PC||!home||!next)return;
const GN=['Pzt','Sal','Çar','Per','Cum','Cmt','Paz'],GA=['Pazartesi','Salı','Çarşamba','Perşembe','Cuma','Cumartesi','Pazar'],p2=n=>String(n).padStart(2,'0'),sa=m=>p2(Math.floor(m/60)%24)+':'+p2(m%60);
const kisa=m=>{m=Math.round(m);const x=Math.floor(m/60),r=m%60;return x?x+' sa'+(r?' '+r+' dk':''):r+' dk'};
const EK={'x:mola':'Mola','x:deneme':'Deneme','x:paragraf':'Paragraf','x:tekrar':'Tekrar','x:kitap':'Kitap okuma','x:soru':'Soru çözümü','x:genel':'Genel'};
const bas=(t,b,f)=>h('div',{class:'oz-b'},[h('h2',{text:t}),b?h('button',{type:'button',text:b,onclick:f}):'']);
const bos=(t,b,f)=>h('div',{class:'oz-bos'},[h('p',{text:t}),b?h('button',{type:'button',text:b,onclick:f}):'']);
const kP=h('section',{class:'oz-k','aria-label':'Bugünkü program'}),kH=h('section',{class:'oz-k','aria-label':'Bu hafta'}),kA=h('section',{class:'oz-k','aria-label':'Arkadaşların'});
const soru=h('input',{type:'text',placeholder:'Studora Asistan’a yaz: “yarına 1 saat matematik ekle”','aria-label':'Studora Asistan’a yaz',autocomplete:'off',maxlength:'400'}),yolla=()=>{const v=soru.value.trim();if(!v)return soru.focus();soru.value='';window.asistanSor&&asistanSor(v,true)};
const git=h('button',{type:'submit','aria-label':'Gönder'});git.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
const im=h('i',{'aria-hidden':'true'});im.innerHTML=svg('asistan');
const asis=h('form',{class:'oz-as',onsubmit:e=>{e.preventDefault();yolla()}},[im,soru,git]);
const kok=h('div',{id:'an-ozet'},[h('div',{class:'oz'},[kP,kH,kA]),asis]);next.after(kok);

/* ---------- bugünün programı ---------- */
const dersAd=b=>{const s=SUBJ.find(x=>x.id===b.s);if(s)return{n:s.n,g:s.g&&s.g!=='KPSS'?s.g:'',c:col(b.s)};return{n:b.nm||EK[b.s]||'Diğer',g:'',c:col(b.s)}};
function program(){const d=(new Date().getDay()+6)%7,n=new Date(),su=n.getHours()*60+n.getMinutes(),L=((S.hp&&S.hp.v===2&&S.hp.c)||[]).filter(b=>b.d===d).map(b=>({b,t:Math.round(b.h*60),u:b.u||(b.n||1)*60})).sort((a,b)=>a.t-b.t),D=L.filter(x=>x.b.s!=='x:mola');
  const calis=s=>(S.log||[]).reduce((a,e)=>a+(e.d===today()&&e.s===s?+e.m||0:0),0),kal=D.filter(x=>x.t+x.u>su).length;
  const k=bas('Bugünkü program',D.length?'Haftalık':'',()=>go('hafta'));if(!D.length){kP.replaceChildren(k,bos(GA[d]+' için ders eklenmemiş.','Programını hazırla',()=>go('hafta')));return}
  /* en çok 4 satır: süren dersin bir öncesinden başlar; molalar yazılmaz */
  let i=D.findIndex(x=>x.t+x.u>su);if(i<0)i=D.length;const a=Math.max(0,Math.min(i-1,D.length-4)),G=D.slice(a,a+4);
  kP.replaceChildren(k,h('ol',{class:'oz-p'},G.map(x=>{const f=dersAd(x.b),simdi=x.t<=su&&su<x.t+x.u,gec=x.t+x.u<=su,m=x.b.s==='x:mola'?0:calis(x.b.s),v=Math.min(1,m/x.u);
    return h('li',{class:(simdi?'simdi':gec?'gec':'')+(x.b.s==='x:mola'?' mola':''),style:'--c:'+f.c},[h('time',{text:sa(x.t)}),h('i'),h('span',{},[h('b',{text:f.n}),h('small',{text:[x.b.tp||f.g,kisa(x.u)].filter(Boolean).join(', ')})]),simdi?h('em',{text:'Şimdi'}):v>=1?h('em',{class:'tm',text:'Bitti'}):''])})),
    h('p',{class:'oz-alt',text:kal?kal+' ders kaldı':'Bugünkü dersler bitti'}))}

/* ---------- hafta ---------- */
function hafta(){const w=(new Date().getDay()+6)%7,canli=window.runLiveMin?runLiveMin():0,gun=o=>{const x=new Date();x.setDate(x.getDate()-w+o);return x.toLocaleDateString('sv')},al=o=>Math.round((S.days[gun(o)]||0)+(o===w?canli:0)),B=GN.map((_,i)=>i>w?0:al(i)),G=(S.dg||4)*60,top=B.reduce((a,x)=>a+x,0),on=[0,1,2,3,4,5,6].slice(0,w+1).reduce((a,i)=>a+al(i-7),0),mx=Math.max(G,...B)*1.08,fk=top-on;
  const den=[...(S.den||[])].filter(e=>e&&e.r&&!e.pending).sort((a,b)=>a.d.localeCompare(b.d)||(a.t||0)-(b.t||0)),sd=den[den.length-1],q=(S.qs||[]).filter(e=>e.d===today()).reduce((a,e)=>a+(+e.c||0)+(+e.w||0)+(+e.b||0),0);
  kH.replaceChildren(bas('Bu hafta','Analiz ve Deneme',()=>go('isi')),h('div',{class:'oz-ht'},[h('b',{text:kisa(top)}),on||top?h('small',{class:fk>=0?'iyi':'',text:fk===0?'geçen haftayla aynı':'geçen haftadan '+kisa(Math.abs(fk))+(fk>0?' fazla':' az')}):'']),
    h('div',{class:'oz-g',role:'img','aria-label':'Günlere göre çalışma: '+B.slice(0,w+1).map((m,i)=>GA[i]+' '+kisa(m)).join(', '),style:'--g:'+(G/mx)},[h('i',{class:'oz-h'}),...B.map((m,i)=>h('span',{class:(i===w?'bu':i>w?'sonra':'')+(m>=G?' tam':''),title:GA[i]+(i>w?'':', '+kisa(m))},[h('i',{style:'--v:'+(m/mx).toFixed(3)}),h('small',{text:GN[i]})]))]),
    h('p',{class:'oz-alt',text:[q?'Bugün '+q+' soru çözdün':'',sd?'son denemen '+fn(nets(sd))+' net':''].filter(Boolean).join(', ').replace(/^s/,'S')||'Günlük hedefin '+kisa(G)}))}

/* ---------- arkadaşlar ---------- */
let sonA='';
function arkadas(){if(typeof FR==='undefined'||!FR.links)return;const t=today(),ben=me(),bm=Math.floor((S.days[t]||0)+(window.runLiveMin?runLiveMin():0)),F=friends().filter(u=>!FR.blk[u]),q=F.map(u=>({u,m:Math.floor(+(((FR.stats[u]||{}).td||{})[t])||0),on:online(u)}));
  const L=[...q,{u:ben,m:bm,ben:1,on:!!S.run}].sort((a,b)=>b.m-a.m||(b.on?1:0)-(a.on?1:0)),is=FR.links.filter(l=>l&&!l.ok&&l.from&&l.from!==ben).length;let G=L.slice(0,4);if(!G.some(x=>x.ben))G=[...L.slice(0,3),L.find(x=>x.ben)];
  const an=JSON.stringify([G.map(x=>[x.u,x.m,x.on,(FR.prof[x.u]||{}).photo,(FR.prof[x.u]||{}).name]),is,F.length]);if(an===sonA)return;sonA=an;const b=bas('Arkadaşların bugün',F.length?'Sıralama':'',()=>go('siralama'));
  if(!F.length){kA.replaceChildren(b,bos('Arkadaşlarını ekle, kimin ne kadar çalıştığını burada gör.','Arkadaş ekle',()=>go('arkadas')));return}
  const say=q.filter(x=>x.on).length;
  kA.replaceChildren(b,h('ol',{class:'oz-a'},G.map(x=>h('li',{class:x.ben?'ben':''},h('button',{type:'button',onclick:()=>x.ben?go('profil'):openPublicProfile(x.u)},[h('span',{class:'oz-no',text:String(L.indexOf(x)+1)}),h('span',{class:'oz-av'+(x.on?' on':'')},avatar(x.u,34,false)),h('b',{text:x.ben?'Sen':nameOf(x.u)}),h('small',{text:x.m?kisa(x.m):'Başlamadı'})])))),
    is?h('button',{type:'button',class:'oz-alt is',text:is+' arkadaşlık isteğin var',onclick:()=>go('istekler')}):h('p',{class:'oz-alt',text:say?say+' arkadaşın şu an çevrimiçi':'Şu an çevrimiçi arkadaşın yok'}))}

const ciz=()=>{if(typeof S==='undefined'||!S||home.classList.contains('hide')||!kok.offsetWidth)return;for(const f of [program,hafta,arkadas])try{f()}catch(e){console.warn('Özet',e)}};
{const r=render;render=function(){const o=r.apply(this,arguments);ciz();return o}}
setInterval(()=>{if(!document.hidden)ciz()},20000);addEventListener('hashchange',()=>setTimeout(ciz,60));addEventListener('resize',()=>setTimeout(ciz,80));setTimeout(ciz,1200);setTimeout(ciz,4000);
})();
