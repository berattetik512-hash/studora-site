/* Doğrulanmış hesap rozeti: mor rozet, sarı tik.
   Liste yalnızca burada tutulur; kullanıcı adları benzersiz olduğundan başkası bu rozeti alamaz.
   Adın arkasına, her oturumda rastgele üretilen ve görünmeyen bir işaret eklenir; DOM'a düştüğünde rozet çizilir.
   İşaret tahmin edilemediği için kullanıcıların yazdığı metinlerle rozet taklit edilemez. */
(()=>{
const VERIFIED=['berat','studora'];
const Z=['​','‌','‍','⁠','⁢','⁣'];
const r=new Uint8Array(10);crypto.getRandomValues(r);
const MK='⁤'+Array.from(r,x=>Z[x%6]).join('')+'⁤';
const key='\u2063'+Array.from(crypto.getRandomValues(new Uint8Array(10)),x=>Z[x%6]).join('')+'\u2063';
window.shopMark=id=>/^bd[1-8]$/.test(id)?key+String.fromCharCode(0xfe00+Number(id[2])):'';
const isV=u=>VERIFIED.includes(String(u||''));
window.vMark=u=>isV(u)?MK:'';

if(typeof spDeco==='function'){
  const base=spDeco;
  spDeco=(u,name)=>base(u,isV(u)?name+MK:name);
}

const SVG='<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="url(#st-vg)"><rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5.2"/><rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5.2" transform="rotate(45 12 12)"/></g><path d="M7.5 12.3l3.1 3.1 5.9-6.6" fill="none" stroke="#ffd23f" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function defs(){
  if(document.getElementById('st-vdefs'))return;
  const d=document.createElement('span');d.id='st-vdefs';d.setAttribute('aria-hidden','true');
  d.style.cssText='position:absolute;width:0;height:0;overflow:hidden';
  d.innerHTML='<svg width="0" height="0"><defs><linearGradient id="st-vg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a77bff"/><stop offset="1" stop-color="#5b2fd9"/></linearGradient></defs></svg>';
  document.body.append(d);
}
const tick=()=>{const s=document.createElement('span');s.className='vtick';s.setAttribute('role','img');s.setAttribute('aria-label','Doğrulanmış hesap');s.title='Doğrulanmış hesap';s.innerHTML=SVG;return s};

function fix(t){
  const p=t.parentNode;if(!p||/^(TEXTAREA|SCRIPT|STYLE|TITLE)$/.test(p.nodeName))return;
  const parts=t.nodeValue.split(MK);
  const f=document.createDocumentFragment();
  parts.forEach((s,i)=>{if(i)f.append(tick());s.split(key).forEach((piece,j)=>{
    if(j){const it=spCat('bd'+(piece.charCodeAt(0)-0xfe00));
      if(it){const m=document.createElement('span');m.title=it.n;m.setAttribute('role','img');m.setAttribute('aria-label',it.n);m.innerHTML=shopArt.medal(it,18);f.append(m);piece=piece.slice(1)}
    }
    if(piece)f.append(document.createTextNode(piece))
  })});
  p.replaceChild(f,t);
}
function scan(n){
  if(n.nodeType===3){if(n.nodeValue.includes(MK)||n.nodeValue.includes(key))fix(n);return}
  if(n.nodeType!==1)return;
  const w=document.createTreeWalker(n,NodeFilter.SHOW_TEXT),a=[];
  for(let x;x=w.nextNode();)if(x.nodeValue.includes(MK)||x.nodeValue.includes(key))a.push(x);
  a.forEach(fix);
}
let q=new Set(),raf=0;
const flush=()=>{raf=0;const l=[...q];q=new Set();defs();l.forEach(n=>{if(n.isConnected)scan(n)})};
new MutationObserver(ms=>{
  for(const m of ms){
    if(m.type==='characterData')q.add(m.target);
    else m.addedNodes.forEach(n=>q.add(n));
  }
  if(q.size&&!raf)raf=requestAnimationFrame(flush);
}).observe(document.body,{childList:true,subtree:true,characterData:true});
})();
