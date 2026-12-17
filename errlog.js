/* Studora: hata raporlama
   Kullanıcının cihazında oluşan JavaScript hataları (yakalanmamış hata, reddedilen promise ve uygulamanın console.warn ile
   bildirdiği hatalar) kısa bir kayıt olarak Firestore'daki errs koleksiyonuna yazılır: hata mesajı, yığın izi, sayfa,
   cihaz/tarayıcı özeti ve site sürümü. Kişisel veri, mesaj ya da ders verisi gönderilmez.
   Sınırlar: oturum başına en fazla 8 kayıt, aynı hata bir kez; bilinen zararsız tarayıcı gürültüsü atlanır.
   Kayıtları yalnızca resmi "studora" hesabı Ayarlar > Hata kayıtları'ndan görür (Firestore kuralı da böyle). */
(()=>{
const MAX=8,Q=[],seen=new Set();let sent=0;
const VER=(()=>{try{const s=[...document.scripts].find(x=>/app\.js\?v=/.test(x.src));return s?'v'+s.src.split('v=')[1]:''}catch(e){return ''}})();
function dev(){try{const ua=navigator.userAgent;
  const d=/iPhone/.test(ua)?'iPhone':/iPad/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)?'iPad':/Android/.test(ua)?'Android':/Mac/.test(ua)?'Mac':/Windows/.test(ua)?'Windows':/Linux/.test(ua)?'Linux':'Diğer';
  const os=(ua.match(/OS (\d+)_/)||ua.match(/Android (\d+)/)||[])[1];
  const br=/; wv\)/.test(ua)?'APK':/EdgA?\//.test(ua)?'Edge':/CriOS|Chrome\//.test(ua)?'Chrome':/FxiOS|Firefox\//.test(ua)?'Firefox':/Safari\//.test(ua)?'Safari':'?';
  const home=(navigator.standalone||matchMedia('(display-mode: standalone)').matches)?' · ana ekran':'';
  return (d+(os?' '+os:'')+' · '+br+home+' · '+innerWidth+'px').slice(0,160)}catch(e){return ''}}
const noise=m=>/ResizeObserver loop|^Script error\.?$|^null$|chrome-extension|moz-extension|webkit-masked-url|play\(\) request|NotAllowedError|AbortError|^Load failed$|^Failed to fetch$|^NetworkError|^timeout$/i.test(m);
function push(k,m,s){m=String(m||'').replace(/\s+/g,' ').trim().slice(0,300);if(!m||noise(m))return;
  const key=k+'|'+m;if(seen.has(key)||sent+Q.length>=MAX)return;seen.add(key);
  Q.push({k,m,s:String(s||'').slice(0,1500),p:((location.hash||'').slice(1)||'giris').slice(0,40)});setTimeout(flush,0)}
function flush(){try{
  if(!Q.length||typeof db==='undefined'||!db||typeof auth==='undefined'||!auth||!auth.currentUser||!auth.currentUser.email)return;
  const u=auth.currentUser.email.split('@')[0];
  while(Q.length){const r=Q.shift();sent++;
    db.collection('errs').add({u,k:r.k,m:r.m,s:r.s,p:r.p,d:dev(),v:VER,t:firebase.firestore.FieldValue.serverTimestamp()}).catch(()=>{})}
}catch(e){}}
addEventListener('error',e=>{if(e.target&&e.target!==window)return;   /* resim/betik yükleme hataları değil, yalnızca JS hataları */
  const er=e.error;push('err',(er&&er.message)||e.message,(er&&er.stack)||((e.filename||'').split('/').pop()+':'+e.lineno+':'+e.colno))},true);
addEventListener('unhandledrejection',e=>{const r=e.reason;push('rej',r&&(r.message||r.code)||String(r),r&&r.stack)});
const warn=console.warn;
console.warn=function(...a){try{const er=a.find(x=>x instanceof Error);if(er)push('warn',(typeof a[0]==='string'?a[0]+': ':'')+er.message,er.stack)}catch(e){}return warn.apply(this,a)};
setInterval(flush,5000);
window.errReport=(m,s)=>push('warn',m,s);

/* ---------- yönetici görünümü: yalnızca studora hesabında Ayarlar'da ---------- */
const ago=ms=>{const d=(Date.now()-ms)/1000;return d<90?'az önce':d<5400?Math.round(d/60)+' dk önce':d<129600?Math.round(d/3600)+' sa önce':Math.round(d/86400)+' gün önce'};
async function openLog(){let docs=[];
  openSheet(close=>{
    const box=h('div',{class:'el-list'},h('div',{class:'mut sm',style:'padding:14px',text:'Yükleniyor…'}));
    const clear=h('button',{class:'tb',style:'color:var(--red)',text:'Temizle',onclick:()=>{if(!docs.length)return;ask(docs.length+' kayıt silinsin mi?','Sil',async()=>{
      try{for(let i=0;i<docs.length;i+=400){const b=db.batch();docs.slice(i,i+400).forEach(d=>b.delete(d.ref));await b.commit()}toast('Hata kayıtları temizlendi');close()}catch(e){toast('Silinemedi')}})}});
    (async()=>{try{
      const q=await Promise.race([db.collection('errs').orderBy('t','desc').limit(300).get(),new Promise((_,r)=>setTimeout(()=>r(new Error('zaman aşımı')),9000))]);docs=q.docs;
      if(!docs.length){box.replaceChildren(h('div',{class:'mut sm',style:'padding:14px',text:'Kayıt yok. Kullanıcılarda hata oluşunca burada görünür.'}));return}
      const G=new Map();docs.forEach(d=>{const x=d.data(),k=x.k+'|'+x.m;let g=G.get(k);if(!g)G.set(k,g={x,n:0,us:new Set(),ds:new Set(),ps:new Set(),last:0});
        g.n++;g.us.add(x.u);if(x.d)g.ds.add(x.d.split(' · ').slice(0,2).join(' · '));if(x.p)g.ps.add(x.p);const t=x.t&&x.t.toMillis?x.t.toMillis():0;if(t>g.last){g.last=t;g.x=x}});
      const list=[...G.values()].sort((a,b)=>b.us.size-a.us.size||b.last-a.last);
      box.replaceChildren(h('div',{class:'mut sm',style:'padding:4px 4px 10px',text:docs.length+' kayıt · '+list.length+' farklı hata · en çok kişiyi etkileyen üstte'}),
        ...list.map(g=>{const st=h('pre',{class:'el-st',hidden:true,text:(g.x.s||'yığın izi yok')+'\n\n'+[...g.ds].join('\n')+'\nsürüm '+(g.x.v||'?')});
          return h('button',{type:'button',class:'el-it',onclick:()=>{st.hidden=!st.hidden}},[
            h('div',{class:'el-h'},[h('span',{class:'el-k el-'+g.x.k,text:g.x.k==='err'?'Hata':g.x.k==='rej'?'Promise':'Uyarı'}),h('b',{text:g.x.m})]),
            h('small',{class:'mut',text:g.us.size+' kişi · '+g.n+' kez · '+[...g.ps].slice(0,3).join(', ')+' · '+(g.last?ago(g.last):'')}),
            h('small',{class:'mut',text:[...g.ds].slice(0,3).join(' | ')}),st])}))
    }catch(e){box.replaceChildren(h('div',{class:'mut sm',style:'padding:14px',text:'Okunamadı: '+(e.message||e)+'. Firestore kuralları yayınlanmamış olabilir.'}))}})();
    return [h('div',{class:'sh'},[h('button',{class:'tb',text:'Kapat',onclick:close}),h('b',{text:'Hata kayıtları'}),clear]),box]})}
const mount=()=>{try{if(typeof S==='undefined'||!S||typeof me!=='function')return false;if(me()!=='studora')return true;
  const pg=document.querySelector('#p-ayar .in');if(!pg)return false;if(pg.querySelector('#el-open'))return true;
  pg.append(h('div',{class:'gl',text:'Yönetici'}),h('div',{class:'grp'},h('button',{class:'row',id:'el-open',type:'button',onclick:openLog},[h('span',{class:'n'},['Hata kayıtları',h('small',{text:'Kullanıcıların cihazlarında oluşan hatalar'})])])));return true}catch(e){return false}};
const mt=setInterval(()=>{if(mount())clearInterval(mt)},1500);
})();
