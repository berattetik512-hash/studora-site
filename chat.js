/* Sohbet menüsü: engelleme, sessize alma, profil ve tema */
const ck=(k,o)=>'stu.'+me()+'.'+k+'.'+o;
const cget=(k,o)=>{try{return localStorage.getItem(ck(k,o))||''}catch(e){return''}};
const cset=(k,o,v)=>{try{v?localStorage.setItem(ck(k,o),v):localStorage.removeItem(ck(k,o));return true}catch(e){return false}};
const muted=o=>!!cget('mute',o);
const blockRef=o=>db.collection('blocks').doc(me()+'~'+o);
const TINT=['38,48,52','24,52,92','52,52,56','36,36,40','62,34,108','32,70,112','34,66,110','100,34,42','20,74,90','28,66,100','34,62,58','84,62,96','70,40,120','28,78,44','104,56,30','30,64,128','28,46,98','36,32,130','94,52,120','28,46,100','30,52,96','20,82,130'];
/* Ortak tema arkadaşlık belgesinde tutulur; henüz seçilmediyse cihazdaki eski seçim kullanılır. */
function themeOf(o){const l=FR.links.find(x=>other(x)===o)||{};return l.theme!=null?String(l.theme):cget('theme',o)||'1'}
function applyTheme(){
  const o=FR.with;
  if(!o)return;
  const p=$('#p-sohbet');
  if(!p)return;
  const l=FR.links.find(x=>other(x)===o)||{},shared=l.theme!=null;
  let id=themeOf(o);
  const img=id==='0'?(shared?safePhoto(l.img):cget('img',o)):'';
  if(id==='0'&&!img)id='1';
  const wallpaper=img||groupThemeUrl(TINT[Number(id)-1]?id:1);
  themeMark(p,img?0:id);
  p.style.backgroundColor='#0b0b0d';
  p.style.backgroundImage='linear-gradient(rgba(0,0,0,.12),rgba(0,0,0,.12)),url("'+wallpaper.replace(/"/g,'%22')+'")';
  p.style.backgroundPosition='center';
  p.style.backgroundSize='cover';
  p.style.backgroundRepeat='no-repeat';
  p.style.setProperty('--mine','rgba('+(TINT[Number(id)-1]||'58,44,86')+',.94)');
  p.dataset.chatTheme=id;
}
function drawBar(){const b=!!FR.blk[FR.with],i=$('#chat-in');i.disabled=$('#chat-go').disabled=b;i.placeholder=b?'Bu kişiyi engelledin':'Mesaj yaz...';$('#chat-gal-btn').disabled=b}
function toggleBlock(o){
  const fail=()=>toast('Yapılamadı. Firebase kuralları güncel mi?');
  const mark=v=>{FR.blk[o]=v;try{if(FR.with===o)drawBar();frDraw()}catch(e){}};
  if(FR.blk[o])return blockRef(o).delete().then(()=>{mark(false);toast('Engel kaldırıldı')}).catch(fail);
  ask(nameOf(o)+' engellensin mi? Birbirinize mesaj gönderemezsiniz.','Engelle',()=>blockRef(o).set({t:stamp()}).then(()=>{mark(true);toast('Kullanıcı engellendi')}).catch(fail))}
function setTheme(o,id,img){
  link(o).update({theme:Number(id),img:img||''}).then(()=>sysSend(link(o).collection('msgs'),nameOf(me())+' sohbet temasını değiştirdi')).catch(()=>toast('Tema değiştirilemedi'));
  applyTheme();
}
function galleryTheme(o,input,close){const f=input.files[0];input.value='';if(!f)return;const im=new Image(),url=URL.createObjectURL(f);
  im.onload=()=>{const [w,hh]=scrPx(),a=Math.max(.45,Math.min(.62,Math.min(w,hh)/Math.max(w,hh)));
    /* parlak fotoğraflar yazılar okunsun diye koyulaştırılır */
    const out=wpFit(im,a,2400,690000,(x,c)=>{const d=x.getImageData(0,0,c.width,c.height).data;let s=0,n=0;for(let i=0;i<d.length;i+=400){s+=.299*d[i]+.587*d[i+1]+.114*d[i+2];n++}
      const lum=s/n;if(lum>80){x.fillStyle='rgba(0,0,0,'+(1-80/lum)+')';x.fillRect(0,0,c.width,c.height)}});
    URL.revokeObjectURL(url);if(!out)return toast('Görsel çok büyük, başka bir tane seç');
    setTheme(o,'0',out);close()};
  im.onerror=()=>{URL.revokeObjectURL(url);toast('Bu dosya açılamadı')};im.src=url}
function themeSheet(o){openSheet(close=>{
  const file=h('input',{type:'file',accept:'image/*',style:'display:none'});file.onchange=()=>galleryTheme(o,file,close);
  const cur=themeOf(o);
  return [h('div',{class:'gl',text:'Sohbet teması'}),
    themePick(cur,n=>{setTheme(o,String(n));close()}),
    h('div',{class:'ag'},h('button',{class:'ab',text:'Galeriden seç',onclick:()=>file.click()})),file]})}
function profileSheet(o){openSheet(()=>{const c=card(o,FR.stats[o],false);if(c.lastChild&&c.lastChild.querySelector&&c.lastChild.querySelector('button'))c.lastChild.remove();return [c]})}
function chatMenu(){const o=FR.with;if(!o)return;openSheet(close=>{
  const item=(t,f,red)=>h('button',{class:'ab'+(red?' red':''),text:t,onclick:()=>{close();setTimeout(f,250)}});
  return [h('div',{class:'ag'},[
    item('Profile git',()=>profileSheet(o)),
    item('Sohbette ara',chatSearch),
    item('Sohbet temasını değiştir',()=>themeSheet(o)),
    item(muted(o)?'Mesajların sesini aç':'Mesajları sessize al',()=>{const m=muted(o);cset('mute',o,m?'':'1');frDraw();toast(m?'Bildirimler açıldı':'Sohbet sessize alındı')}),
    item(FR.blk[o]?'Engeli kaldır':'Kullanıcıyı engelle',()=>toggleBlock(o),true)]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))]},'act')}
/* ekran yön değiştirince eşli temanın doğru görseli yüklenir */
matchMedia('(min-width:700px) and (orientation:landscape)').addEventListener('change',()=>{if(location.hash!=='#sohbet')return;if(FR.groupWith)applyGroupTheme();else applyTheme()});
