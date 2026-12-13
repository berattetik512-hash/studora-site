/* Studora: Soru Takibi
   Kayıtlar kullanıcının kendi belgesinde S.qs içinde tutulur: {i, d:'YYYY-AA-GG', s:dersId, c:doğru, w:yanlış, b:boş, t:zaman}
   Günlük hedef S.qg (varsayılan 100). Ek Firestore okuma/yazma yok; her kayıt mevcut save() ile gider. */
(()=>{
const QG=()=>S.qg||100;
const qs=()=>(S.qs=S.qs||[]);
const tot=e=>e.c+e.w+e.b;
const net=(c,w)=>c-w/4;
const fnet=x=>x.toLocaleString('tr',{maximumFractionDigits:2});
const sum=list=>list.reduce((a,e)=>(a.c+=e.c,a.w+=e.w,a.b+=e.b,a),{c:0,w:0,b:0});
const nm=s=>s?lgName(s):'Genel';
const ICON='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8.5l1.5 1.5L12 7.5M8 14.5l1.5 1.5L12 13.5M14.5 9h2M14.5 15h2"/></svg>';
window.qsWeek=(from,to)=>{const l=(S.qs||[]).filter(e=>e.d>=from&&e.d<=to),t=sum(l),per={};l.forEach(e=>{const k=e.s||'';(per[k]=per[k]||{c:0,w:0,b:0});per[k].c+=e.c;per[k].w+=e.w;per[k].b+=e.b});return{...t,n:t.c+t.w+t.b,per}};

/* ---------- sayfa ---------- */
const back=h('button',{class:'bk','data-g':'home'});back.innerHTML='<i style="width:20px;height:20px;display:block">'+svg('back')+'</i>Ana Sayfa';
const page=h('div',{class:'pg hide',id:'p-soru'},[h('div',{class:'nb'},[back,h('span',{class:'nt',text:'Soru Takibi'})]),h('div',{class:'in'},[
  h('h1',{class:'lt',text:'Soru Takibi'}),
  h('section',{class:'sq-hero',id:'sq-hero'}),
  h('section',{class:'card sq-add',id:'sq-add'}),
  h('div',{class:'gl',text:'Son 7 gün'}),h('div',{class:'card sq-week',id:'sq-week'}),
  h('div',{class:'gl',text:'Derslere göre · son 30 gün'}),h('div',{class:'sq-sub',id:'sq-sub'}),
  h('div',{class:'gl',text:'Son kayıtlar'}),h('div',{class:'grp sq-log',id:'sq-log'})])]);
$('#app .nav').before(page);PG.push('soru');DEEP.push('soru');
page.addEventListener('scroll',()=>page.querySelector('.nb').classList.toggle('sc',page.scrollTop>36),{passive:true});

/* ana ekran karosu */
const list=document.querySelector('#p-home .grp.ic:not(#resume)');
if(list&&!list.querySelector('[data-g="soru"]')){const ic=h('i',{class:'ib',style:'--c:#e8590c'});ic.innerHTML=ICON;const ch=h('i',{class:'ch'});ch.innerHTML=svg('chev');
  const after=list.querySelector('.row[data-g="calisma"]');const row=h('button',{class:'row','data-g':'soru'},[ic,h('span',{class:'n'},['Soru Takibi',h('small',{text:'Çözdüğün sorular ve doğruluk'})]),ch]);
  after?after.after(row):list.append(row)}

/* ---------- ekleme kartı durumu ---------- */
const F={s:null,c:0,w:0,b:0};
let pre=null;   /* kronometreden gelince seçili ders */
window.soruAc=s=>{pre=s;go('soru')};

function stepper(k,label,cls){
  const v=h('input',{type:'number',min:'0',max:'500',inputmode:'numeric',value:String(F[k]),'aria-label':label});
  v.oninput=()=>{F[k]=Math.max(0,Math.min(500,parseInt(v.value)||0));live()};
  const bump=d=>{F[k]=Math.max(0,Math.min(500,F[k]+d));v.value=F[k];live();if(!RM)v.animate([{transform:'scale(1.15)'},{transform:'none'}],{duration:220,easing:'cubic-bezier(.34,1.42,.64,1)'})};
  return h('div',{class:'sq-st '+cls},[h('span',{class:'sq-l',text:label}),h('div',{class:'sq-ctl'},[h('button',{type:'button','aria-label':label+' azalt',text:'−',onclick:()=>bump(-1)}),v,h('button',{type:'button','aria-label':label+' artır',text:'+',onclick:()=>bump(1)})]),
    h('div',{class:'sq-q'},[5,10].map(n=>h('button',{type:'button',text:'+'+n,onclick:()=>bump(n)})))])}
let liveEl=null;
function live(){if(!liveEl)return;const n=F.c+F.w+F.b;liveEl.textContent=n?n+' soru · net '+fnet(net(F.c,F.w))+(n?' · %'+Math.round(F.c/n*100)+' doğru':''):'Doğru, yanlış ve boş sayılarını gir'}
function drawAdd(){
  const box=$('#sq-add'),subs=[...visible(),{id:'',n:'Genel'}];if(F.s===null||!subs.some(x=>x.id===F.s))F.s=pre!=null?pre:(subs[0]||{id:''}).id;pre=null;
  const chips=h('div',{class:'sq-chips'},subs.map(x=>h('button',{type:'button',class:'sq-chip'+(x.id===F.s?' on':''),style:'--sc:'+(x.id?col(x.id):'#8b5cf6'),text:(x.g&&x.g!=='KPSS'?x.g+' · ':'')+x.n,onclick:e=>{F.s=x.id;box.querySelectorAll('.sq-chip').forEach(b=>b.classList.toggle('on',b===e.currentTarget))}})));
  liveEl=h('div',{class:'sq-live'});
  const saveB=h('button',{type:'button',class:'btn sq-save',text:'Kaydet',onclick:add});
  box.replaceChildren(h('div',{class:'sq-h'},[h('b',{text:'Soru ekle'}),h('small',{text:'Hangi dersten?'})]),chips,
    h('div',{class:'sq-steps'},[stepper('c','Doğru','ok'),stepper('w','Yanlış','no'),stepper('b','Boş','bl')]),liveEl,saveB);
  live();requestAnimationFrame(()=>{const on=box.querySelector('.sq-chip.on');if(on)on.scrollIntoView({block:'nearest',inline:'center'})})}
function add(){
  const n=F.c+F.w+F.b;if(!n)return toast('Önce soru sayılarını gir');
  const before=sum(qs().filter(e=>e.d===today())),b0=before.c+before.w+before.b;
  qs().push({i:'q'+Date.now().toString(36)+Math.random().toString(36).slice(2,5),d:today(),s:F.s||'',c:F.c,w:F.w,b:F.b,t:Date.now()});
  if(S.qs.length>1500)S.qs=S.qs.slice(-1500);
  touch();save();toast('+'+n+' soru eklendi ✓');
  const after=b0+n;F.c=F.w=F.b=0;draw();
  if(b0<QG()&&after>=QG())party();
}
function party(){toast('Günlük soru hedefi tamam 🎉');if(RM)return;const H=$('#sq-hero'),r=H.getBoundingClientRect(),C=['#d6f43c','#fff','#5cf0a6','#8fd3ff','#ffb347'];
  for(let i=0;i<36;i++){const p=h('i',{class:'kt-sp'}),a=-Math.PI/2+(Math.random()-.5)*2.4,d=110+Math.random()*170,s=5+Math.random()*7;p.style.cssText='left:'+(r.left+r.width/2)+'px;top:'+(r.top+r.height/2)+'px;width:'+s+'px;height:'+s+'px;background:'+C[i%5];document.body.append(p);
   p.animate([{transform:'translate(-50%,-50%)',opacity:1},{transform:'translate(calc(-50% + '+Math.cos(a)*d+'px),calc(-50% + '+(Math.sin(a)*d+130)+'px)) rotate('+(Math.random()*600)+'deg)',opacity:0}],{duration:1300+Math.random()*600,easing:'cubic-bezier(.15,.7,.3,1)'}).finished.then(()=>p.remove())}}

/* ---------- özet kartı ---------- */
function drawHero(){
  const t=sum(qs().filter(e=>e.d===today())),n=t.c+t.w+t.b,g=QG(),p=Math.min(100,Math.round(n/g*100)),acc=n?Math.round(t.c/n*100):0;
  const ring=h('div',{class:'sq-ring',style:'--kp:'+p},h('b',{text:'%'+p}));
  const gm=h('button',{type:'button',text:'−','aria-label':'Hedefi azalt',onclick:()=>{S.qg=Math.max(10,g-10);save();drawHero()}}),gp=h('button',{type:'button',text:'+','aria-label':'Hedefi artır',onclick:()=>{S.qg=Math.min(1000,g+10);save();drawHero()}});
  $('#sq-hero').replaceChildren(h('div',{class:'sq-top'},[h('div',{},[h('small',{text:'Bugün'}),h('div',{class:'sq-big',text:n+' soru'}),h('div',{class:'sq-s',text:n?'%'+acc+' doğru · net '+fnet(net(t.c,t.w)):'Bugün henüz soru girmedin'})]),ring]),
    h('div',{class:'sq-cnt'},[['Doğru',t.c,'ok'],['Yanlış',t.w,'no'],['Boş',t.b,'bl']].map(([l,v,c])=>h('div',{class:c},[h('b',{text:String(v)}),h('small',{text:l})]))),
    h('div',{class:'sq-goal'},[h('span',{text:'Günlük hedef'}),h('div',{},[gm,h('b',{text:g+' soru'}),gp])]))}

/* ---------- son 7 gün ---------- */
function drawWeek(){
  const ds=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);ds.push(d.toLocaleDateString('sv'))}
  const v=ds.map(k=>sum(qs().filter(e=>e.d===k))),mx=Math.max(QG(),...v.map(x=>x.c+x.w+x.b),1);
  const all=v.reduce((a,x)=>a+x.c+x.w+x.b,0),cc=v.reduce((a,x)=>a+x.c,0);
  $('#sq-week').replaceChildren(h('div',{class:'sq-wh'},[h('b',{text:all+' soru'}),h('small',{text:all?'%'+Math.round(cc/all*100)+' doğru · günde ort. '+Math.round(all/7):'Bu hafta kayıt yok'})]),
    h('div',{class:'sq-bars'},v.map((x,i)=>{const n=x.c+x.w+x.b;return h('div',{class:'sq-col'+(i===6?' now':''),title:n+' soru'},[h('em',{text:n||''}),h('div',{class:'sq-stk',style:'height:'+Math.round(n/mx*100)+'%'},[h('i',{class:'ok',style:'flex:'+x.c}),h('i',{class:'no',style:'flex:'+x.w}),h('i',{class:'bl',style:'flex:'+x.b})]),h('span',{text:new Date(ds[i]+'T12:00').toLocaleDateString('tr',{weekday:'short'})})])})),
    h('div',{class:'sq-key'},[['ok','Doğru'],['no','Yanlış'],['bl','Boş']].map(([c,l])=>h('span',{},[h('i',{class:c}),l]))))}

/* ---------- derslere göre ---------- */
function drawSub(){
  const from=(()=>{const d=new Date();d.setDate(d.getDate()-29);return d.toLocaleDateString('sv')})(),per={};
  qs().filter(e=>e.d>=from).forEach(e=>{const k=e.s||'';(per[k]=per[k]||{c:0,w:0,b:0});per[k].c+=e.c;per[k].w+=e.w;per[k].b+=e.b});
  const rows=Object.entries(per).map(([k,x])=>({k,n:x.c+x.w+x.b,a:(x.c+x.w+x.b)?x.c/(x.c+x.w+x.b):0,net:net(x.c,x.w),...x})).filter(x=>x.n).sort((a,b)=>a.a-b.a);
  const box=$('#sq-sub');
  if(!rows.length){box.replaceChildren(h('div',{class:'card empty',text:'Soru ekledikçe hangi derste ne kadar isabetli olduğunu burada göreceksin.'}));return}
  const weak=rows.find(x=>x.n>=10);
  box.replaceChildren(...(weak&&rows.length>1?[h('div',{class:'sq-tip'},[h('span',{text:'💡'}),h('div',{},[h('b',{text:'En çok zorlandığın: '+nm(weak.k)}),h('small',{text:'%'+Math.round(weak.a*100)+' doğru. Bu derse biraz daha konu tekrarı iyi gelebilir.'})])])]:[]),
    h('div',{class:'card sq-list'},rows.map(x=>{const pa=Math.round(x.a*100),cl=pa<60?'lo':pa<75?'md':'hi';return h('div',{class:'sq-r'},[h('i',{class:'sq-dot',style:'background:'+(x.k?col(x.k):'#8b5cf6')}),
      h('div',{class:'sq-rn'},[h('b',{text:nm(x.k)}),h('small',{text:x.n+' soru · net '+fnet(x.net)})]),h('div',{class:'sq-acc '+cl},[h('div',{class:'sq-ab'},h('i',{style:'width:'+pa+'%'})),h('b',{text:'%'+pa})])])})))}

/* ---------- son kayıtlar ---------- */
function drawLog(){
  const l=[...qs()].sort((a,b)=>b.t-a.t).slice(0,12),box=$('#sq-log');
  if(!l.length){box.replaceChildren(h('div',{class:'empty',text:'Henüz kayıt yok.'}));return}
  box.replaceChildren(...l.map(e=>{const n=tot(e),del=h('button',{type:'button',class:'sq-del',text:'Sil','aria-label':'Kaydı sil',onclick:ev=>{ev.stopPropagation();if(del.dataset.ok){S.qs=qs().filter(x=>x.i!==e.i);save();draw();toast('Kayıt silindi')}else{del.dataset.ok=1;del.textContent='Emin misin?';setTimeout(()=>{if(del.isConnected){delete del.dataset.ok;del.textContent='Sil'}},2500)}}});
    return h('div',{class:'row sq-li'},[h('i',{class:'sq-dot',style:'background:'+(e.s?col(e.s):'#8b5cf6')}),h('span',{class:'n'},[nm(e.s),h('small',{text:new Date(e.d+'T12:00').toLocaleDateString('tr',{day:'numeric',month:'short'})+' · '+n+' soru · D'+e.c+' Y'+e.w+' B'+e.b})]),h('b',{class:'sq-net',text:'net '+fnet(net(e.c,e.w))}),del])}))}

function draw(){if(!S)return;drawHero();drawAdd();drawWeek();drawSub();drawLog()}
addEventListener('hashchange',()=>{if(location.hash==='#soru')draw()});

/* ---------- kronometre bitince: "soru çözdün mü?" ---------- */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#tgo');if(!b||!S||!S.run)return;
  const mins=((S.pa||Date.now())-S.run)/60000,sid=S.rs||'';if(mins<10)return;
  setTimeout(()=>{if(S.run)return;const old=document.querySelector('.sq-nudge');if(old)old.remove();
    const x=h('div',{class:'sq-nudge',role:'status'},[h('span',{text:'📝'}),h('div',{},[h('b',{text:'Bu oturumda soru çözdün mü?'}),h('small',{text:nm(sid)+' için hemen ekleyebilirsin'})]),
      h('button',{type:'button',class:'go',text:'Ekle',onclick:()=>{x.remove();soruAc(sid)}}),h('button',{type:'button',class:'x','aria-label':'Kapat',text:'×',onclick:()=>x.remove()})]);
    document.body.append(x);setTimeout(()=>{if(x.isConnected){x.classList.add('bye');setTimeout(()=>x.remove(),400)}},9000)},250)},true);
})();
