/* Sohbet menüsü: engelleme, sessize alma, profil ve tema */
const ck=(k,o)=>'stu.'+me()+'.'+k+'.'+o;
const cget=(k,o)=>{try{return localStorage.getItem(ck(k,o))||''}catch(e){return''}};
const cset=(k,o,v)=>{try{v?localStorage.setItem(ck(k,o),v):localStorage.removeItem(ck(k,o));return true}catch(e){return false}};
const muted=o=>!!cget('mute',o);
const blockRef=o=>db.collection('blocks').doc(me()+'~'+o);
const TINT=['38,48,52','24,52,92','52,52,56','36,36,40','62,34,108','32,70,112','34,66,110','100,34,42','20,74,90','28,66,100','34,62,58','84,62,96','70,40,120','28,78,44','104,56,30','30,64,128','28,46,98'];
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
  const wallpaper=img||('themes/ka'+(TINT[Number(id)-1]?id:1)+'.jpg');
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
  im.onload=()=>{const k=Math.min(1,1280/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);
    const x=c.getContext('2d');x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);
    const d=x.getImageData(0,0,c.width,c.height).data;let s=0,n=0;for(let i=0;i<d.length;i+=400){s+=.299*d[i]+.587*d[i+1]+.114*d[i+2];n++}
    const lum=s/n;if(lum>80){x.fillStyle='rgba(0,0,0,'+(1-80/lum)+')';x.fillRect(0,0,c.width,c.height)}
    let q=.75,out=c.toDataURL('image/jpeg',q);while(out.length>400000&&q>.35){q-=.1;out=c.toDataURL('image/jpeg',q)}
    if(out.length>700000)return toast('Görsel çok büyük, başka bir tane seç');
    setTheme(o,'0',out);close()};
  im.onerror=()=>{URL.revokeObjectURL(url);toast('Bu dosya açılamadı')};im.src=url}
function themeSheet(o){openSheet(close=>{
  const file=h('input',{type:'file',accept:'image/*',style:'display:none'});file.onchange=()=>galleryTheme(o,file,close);
  const cur=themeOf(o);
  return [h('div',{class:'gl',text:'Sohbet teması'}),
    h('div',{class:'themes'},TINT.map((_,i)=>{
      const n=String(i+1);
      const preview=h('img',{class:'theme-preview',src:'themes/ka'+n+'.jpg',alt:'Tema '+n,loading:'lazy'});
      preview.onerror=()=>{preview.style.display='none'};
      return h('button',{type:'button',class:cur===n?'sel':'','aria-label':'Tema '+n,title:'Tema '+n,onclick:()=>{setTheme(o,n);close()}},[preview,h('span',{class:'theme-caption',text:'Tema '+n})]);
    })),
    h('div',{class:'ag'},h('button',{class:'ab',text:'Galeriden seç',onclick:()=>file.click()})),file]})}
function profileSheet(o){openSheet(()=>{const c=card(o,FR.stats[o],false);if(c.lastChild&&c.lastChild.querySelector&&c.lastChild.querySelector('button'))c.lastChild.remove();return [c]})}
function chatMenu(){const o=FR.with;if(!o)return;openSheet(close=>{
  const item=(t,f,red)=>h('button',{class:'ab'+(red?' red':''),text:t,onclick:()=>{close();setTimeout(f,250)}});
  return [h('div',{class:'ag'},[
    item('Profile git',()=>profileSheet(o)),
    item('Sohbette ara',chatSearch),
    item(pinned(o)?'Sabitlemeyi kaldır':'Sohbeti sabitle',()=>togglePin(o)),
    item('Sohbet temasını değiştir',()=>themeSheet(o)),
    item(muted(o)?'Mesajların sesini aç':'Mesajları sessize al',()=>{const m=muted(o);cset('mute',o,m?'':'1');frDraw();toast(m?'Bildirimler açıldı':'Sohbet sessize alındı')}),
    item('Sohbeti sil (yalnızca benden)',()=>chatClear(o),true),
    item(FR.blk[o]?'Engeli kaldır':'Kullanıcıyı engelle',()=>toggleBlock(o),true)]),
    h('div',{class:'ag'},h('button',{class:'ab b',text:'Vazgeç',onclick:close}))]},'act')}
