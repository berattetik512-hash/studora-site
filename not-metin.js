/* Studora: not metninin kuralları. Sayfaya dokunmaz; metni alır, yapısını döndürür. Görünümü notlar.js kurar.
   Testleri: node --test tests/not-metin.test.cjs
   Yazım: "# Başlık", "• madde" (- ve * da olur), "1. madde", "[ ] iş", "[x] biten iş", "> alıntı", "| tablo |", "---",
   ++altı çizili++, {m}renk{/m}, {ak}renkli altı çizili{/ak}, {vs}renkli vurgu{/vs}, **kalın**, ==vurgu==, ~~üstü çizili~~, `kod`, $formül$, $$ayrı satırda formül$$.
   Formül elle, düz yazılır: a^2 + b^2 = c^2, x/2, √(x+1), H2SO4. LaTeX yazılırsa olduğu gibi kalır. */
window.notMetin=(()=>{
const HARF=/\p{L}/u,kucuk=t=>t.toLocaleLowerCase('tr');

/* ---------- kolay formül → LaTeX ---------- */
const FONK='arcsin arccos arctan sin cos tan cot sec log ln lim max min'.split(' ');
const YUNAN={pi:'pi','π':'pi',alfa:'alpha',alpha:'alpha','α':'alpha',beta:'beta','β':'beta',gama:'gamma',gamma:'gamma','γ':'gamma',delta:'delta','δ':'delta','Δ':'Delta',Delta:'Delta',teta:'theta',theta:'theta','θ':'theta',lamda:'lambda',lambda:'lambda','λ':'lambda','μ':'mu','µ':'mu',sigma:'sigma','σ':'sigma','Σ':'Sigma',omega:'omega','ω':'omega','Ω':'Omega',fi:'varphi',phi:'varphi','φ':'varphi','ϕ':'varphi','ρ':'rho','ε':'varepsilon',epsilon:'varepsilon','τ':'tau','η':'eta','ψ':'psi'};
const BIRIM=new Set('mm cm dm km mg kg gr lt ml mL sn dk sa atm mol Pa hPa kPa Hz kHz kJ kcal cal eV kW mA kV'.split(' ')),HIZ=new Set('m s cm km h sa sn dk kg g mol L N J W C'.split(' '));
const ELEMENT=new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Ag Cd Sn Sb I Xe Cs Ba Pt Au Hg Pb Bi U'.split(' '));
const KIMYA=/(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*)+/y,IKILI=new Set(['CO','NO','KOH','HF','HI','KI','HCN','OH','H2','N2','O2','O3','P4','S8']);
const ISLEC={'<=>':'\\Leftrightarrow','<->':'\\leftrightarrow','=/=':'\\ne','...':'\\ldots','<=':'\\le','>=':'\\ge','!=':'\\ne','=>':'\\Rightarrow','->':'\\to','+-':'\\pm',
 '+':'+','-':'-','−':'-','–':'-','±':'\\pm','∓':'\\mp','×':'\\times','·':'\\cdot','⋅':'\\cdot','∙':'\\cdot','•':'\\cdot','*':'\\cdot','÷':'\\div',':':':','=':'=','≠':'\\ne','≈':'\\approx','≅':'\\cong','≡':'\\equiv','~':'\\sim','<':'<','>':'>','≤':'\\le','≥':'\\ge',
 '→':'\\to','⇒':'\\Rightarrow','⇔':'\\Leftrightarrow','↔':'\\leftrightarrow','⇌':'\\rightleftharpoons','∈':'\\in','∉':'\\notin','⊂':'\\subset','⊆':'\\subseteq','∪':'\\cup','∩':'\\cap','∥':'\\parallel','⊥':'\\perp','…':'\\ldots',',':',\\,',';':';\\,'};
const SIMGE={'∞':'\\infty','∅':'\\varnothing','∠':'\\angle','△':'\\triangle','∂':'\\partial','∇':'\\nabla','∑':'\\sum','∏':'\\prod','∫':'\\int'};
const UST={'⁰':0,'¹':1,'²':2,'³':3,'⁴':4,'⁵':5,'⁶':6,'⁷':7,'⁸':8,'⁹':9,'⁺':'+','⁻':'-','ⁿ':'n','ˣ':'x'},ALT={'₀':0,'₁':1,'₂':2,'₃':3,'₄':4,'₅':5,'₆':6,'₇':7,'₈':8,'₉':9,'₊':'+','₋':'-','ₙ':'n','ₓ':'x'};
const metinTex=t=>'\\text{'+t.replace(/[\\{}$&#%_^~]/g,m=>m==='\\'?'':m==='^'||m==='~'?'\\'+m+'{}':'\\'+m)+'}';
const indis=t=>t.replace(/\d+/g,n=>'_{'+n+'}');
const kimyaMi=t=>{const e=t.match(/[A-Z][a-z]?/g)||[];return e.every(x=>ELEMENT.has(x))&&(IKILI.has(t)||(e.length>1&&/[a-z\d]/.test(t)))};

function formul(ham){
  const s=String(ham).trim();
  if(!s||/\\/.test(s))return s;   /* LaTeX olduğu gibi */
  let i=0,derin=0,liste=false;
  /* düğüm: x LaTeX yazısı, t tür: 'c' çarpan (sayı, harf, parantez), 'i' işleç, 'b' boşluk, '/' kesir çizgisi.
     s sayı, f fonksiyon adı, m yazı, p iç (parantezli grubun parantezsiz hâli), bi birim adı */
  const cek=r=>{r.lastIndex=i;const m=r.exec(s);if(m)i+=m[0].length;return m};
  /* üs ya da indis olacak tek parça */
  function parca(){
    let isaret='';
    if(/[-−+]/.test(s[i]||'')){
      if(!/[\p{L}\d({√]/u.test(s[i+1]||'')){return s[i++]==='+'?'+':'-'}   /* Na^+ */
      isaret=s[i++]==='+'?'+':'-'}
    if(s[i]==='{'){i++;const g=dizi('}');return isaret+g}
    if(s[i]==='('){i++;const g=dizi(')');return isaret+g}
    const c=carpan(true);if(!c)return isaret;
    /* Ca^2+ : iyon yükü */
    if(c.s&&/[-−+]/.test(s[i]||'')&&!/[\p{L}\d({√]/u.test((s.slice(i+1).match(/^\s*(\S)/)||[])[1]||''))return isaret+c.x+(s[i++]==='+'?'+':'-');
    return isaret+c.x}
  /* arkasına gelen üs, indis, kesme, faktöriyel, derece */
  function ek(c){
    for(;;){const k=s[i];
      if(k==='^'){i++;c.x+='^{'+parca()+'}'}
      else if(k==='_'){i++;c.x+='_{'+parca()+'}'}
      else if(k in UST){let u='';while(s[i] in UST)u+=UST[s[i++]];c.x+='^{'+u+'}'}
      else if(k in ALT){let u='';while(s[i] in ALT)u+=ALT[s[i++]];c.x+='_{'+u+'}'}
      else if(k==="'"||k==='’'||k==='′'){i++;c.x+="'"}
      else if(k==='!'&&s[i+1]!=='='){i++;c.x+='!'}
      else if(k==='°'){i++;c.x+='^{\\circ}'}
      else if(k==='%'){i++;c.x+='\\%'}
      else return c;
      c.p=null}}
  /* Na+, OH-: hemen arkasındaki işaret iyon yüküdür */
  function yuk(c){if(/[-−+]/.test(s[i]||'')&&/^(?:$|[\s)\],])/.test(s.slice(i+1)))c.x+='^{'+(s[i++]==='+'?'+':'-')+'}';return ek(c)}
  function grup(ac,kapat){
    const ic=dizi(kapat),kap=GRUP_SON;const b=/\\frac|\\sqrt|\^/.test(ic),A=ac==='['?'[':'(',K=kap===']'?']':')';
    if(!kap)return{t:'c',x:A+ic};
    return{t:'c',x:b?'\\left'+A+ic+'\\right'+K:A+ic+K,p:ac==='('&&kap===')'?ic:null}}
  let GRUP_SON='';
  function carpan(tek){
    const k=s[i];if(k===undefined)return null;let m;
    if(/\d/.test(k)){m=cek(tek?/0\.\d+|\d+(?:,\d+)?/y:liste||/^\d+,\d+\s*,/.test(s.slice(i))?/\d+(?:\.\d+)*/y:/\d+(?:\.\d+)*(?:,\d+)?/y);const c={t:'c',s:1,x:m[0].replace(',','{,}')};return tek?c:ek(c)}
    if(k==='('||k==='['){i++;const g=grup(k,')]');return tek?g:ek(g)}
    if(k==='{'){i++;const g={t:'c',x:'\\{'+dizi('}')+'\\}'};return tek?g:ek(g)}
    if(k==='|'){   /* mutlak değer; eşi yoksa tek çizgi: P(A|B) */
      const son=(()=>{let d=0;for(let j=i+1;j<s.length;j++){if('([{'.includes(s[j]))d++;else if(')]}'.includes(s[j])){if(!d)return -1;d--}else if(s[j]==='|'&&!d)return j}return -1})();
      i++;if(son<0)return{t:'i',x:'\\mid'};const ic=dizi('|');const c={t:'c',x:(/\\frac|\\sqrt/.test(ic)?'\\left|'+ic+'\\right|':'\\lvert '+ic+'\\rvert ')};return tek?c:ek(c)}
    if(k==='√'||k==='∛'){i++;const ic=s[i]==='('?(i++,dizi(')')):(carpan(true)||{x:''}).x;const c={t:'c',x:'\\sqrt'+(k==='∛'?'[3]':'')+'{'+ic+'}'};return tek?c:ek(c)}
    if(SIMGE[k]){i++;return ek({t:'c',x:SIMGE[k]+' ',f:/[∑∏∫]/.test(k)?1:0})}
    if(!HARF.test(k)){return null}
    /* kimya: H2SO4, Ca(OH)2 */
    if(/[A-Z]/.test(k)){KIMYA.lastIndex=i;m=KIMYA.exec(s);if(m&&!HARF.test(s[i+m[0].length]||'')&&kimyaMi(m[0])){i+=m[0].length;const c={t:'c',x:'\\mathrm{'+indis(m[0])+'}'};return tek?c:yuk(c)}
      const e=/[A-Z][a-z]?(?![\p{L}])/uy;e.lastIndex=i;m=e.exec(s);
      if(m&&ELEMENT.has(m[0])&&(m[0].length>1||/^\^?\d?[-−+⁺⁻](?:$|[\s)\],])/.test(s.slice(i+1)))){i+=m[0].length;const c={t:'c',x:'\\mathrm{'+m[0]+'}'};return tek?c:yuk(c)}}
    if(YUNAN[k]&&!/[a-z]/i.test(k)){i++;return bitir({t:'c',x:'\\'+YUNAN[k]+' '},tek)}
    m=cek(/\p{L}+/uy);const w=m[0],kw=kucuk(w);
    if(/^(?:kare)?k[öo]k$|^sqrt$/.test(kw)&&/^\s*\(/.test(s.slice(i))){i=s.indexOf('(',i)+1;return bitir({t:'c',x:'\\sqrt{'+dizi(')')+'}'},tek)}
    if(kw==='sonsuz')return bitir({t:'c',x:'\\infty '},tek);
    if(FONK.includes(w)){
      if(w==='lim'){m=cek(/_?\s*\(?\s*([\p{L}])\s*(?:->|→)\s*([-−+]?(?:\d+(?:[.,]\d+)?|\p{L}+|∞)[-−+]?)\s*\)?/uy);if(m)return{t:'c',f:1,x:'\\lim_{'+m[1]+'\\to '+formul(m[2])+'}'}}
      return ek({t:'c',f:1,x:'\\'+w+' '})}
    const bit=FONK.find(f=>f!=='lim'&&f!=='max'&&f!=='min'&&w.length===f.length+1&&w.startsWith(f));   /* sinx, lnx */
    if(bit)return bitir({t:'c',x:'\\'+bit+' '+(YUNAN[w.slice(-1)]?'\\'+YUNAN[w.slice(-1)]+' ':w.slice(-1))},tek);
    if(YUNAN[w])return bitir({t:'c',x:'\\'+YUNAN[w]+' '},tek);
    if(w.length===1)return bitir({t:'c',x:w,h:w},tek);
    if(BIRIM.has(w))return bitir({t:'c',x:'\\text{'+w+'}',bi:w,m:1},tek);
    /* harf harf çarpım: xy, mgh, nRT, AB. Ünlüsü olan uzun küçük harfli yazı kelimedir */
    const duzA=/^[a-zA-Z]+$/.test(w),carpim=duzA&&(w.length===2?!/^(?:ve|ya|da|de|ki|mi|ne|bu|su|ay|az|en|ev|ek|iki|il|in|on|of|is|an|at|to)$/.test(w):/^[A-Z]+$/.test(w)?w.length<4:/[a-z][A-Z]/.test(w)?w.length<5:w.length<5&&!/[aeiou]/.test(w));
    if(carpim){if(tek){i-=w.length-1;return{t:'c',x:w[0]}}return bitir({t:'c',x:w},tek)}
    return bitir({t:'c',x:metinTex(w),m:1},tek)}
  /* harfin hemen arkasındaki rakam indistir: x1, V2 */
  function bitir(c,tek){if(tek)return c;const m=!c.m&&cek(/\d+/y);if(m)c.x+='_{'+m[0]+'}';return ek(c)}

  function dizi(son){
    const D=[],once=liste;GRUP_SON='';derin++;
    /* (3,4), {1,2,3}, C(5,2): virgül ayraçtır */
    if(son)liste=son==='}'||/^\s*[-−+]?[\p{L}\d∞]+(?:\s*,\s*[-−+]?[\p{L}\d∞]+)+\s*(?:[)\]]|$)/u.test(s.slice(i));
    while(i<s.length){const k=s[i];
      if(son&&son.includes(k)&&derin>1){i++;GRUP_SON=k;break}
      if(/\s/.test(k)){cek(/\s+/y);D.push({t:'b',x:' '});continue}
      if(k==='/'){i++;D.push({t:'/'});continue}
      const kalan=s.slice(i),u=[3,2].map(n=>kalan.slice(0,n)).find(x=>ISLEC[x]);
      if(u&&!(u==='+-'&&!/^\+-\s*[\p{L}\d(√]/u.test(kalan))){i+=u.length;D.push({t:'i',x:ISLEC[u]});continue}
      if(k==='.'){i++;D.push(i>=s.length||/^\s*$/.test(s.slice(i))?{t:'i',x:'.'}:{t:'i',x:'\\cdot'});continue}
      if(ISLEC[k]){i++;D.push({t:'i',x:ISLEC[k],k});continue}
      const n=i,c=carpan();
      if(c){D.push(c);continue}
      if(i===n){i++;D.push({t:'c',m:1,x:metinTex(k)})}}
    derin--;liste=once;const kap=GRUP_SON,r=birlestir(D);GRUP_SON=kap;return r}

  /* kesirler: çizginin iki yanındaki bitişik çarpanlar (2x/3 → 2x bölü 3) */
  function birlestir(D){
    const L=[];
    const grupla=K=>K.length===1&&K[0].p!=null?K[0].p:K.map(c=>c.x).join('');
    for(let n=0;n<D.length;n++){const d=D[n];
      if(d.t!=='/'){L.push(d);continue}
      while(L.length&&L[L.length-1].t==='b')L.pop();
      const ust=[];while(L.length&&L[L.length-1].t==='c'&&!(L[L.length-1].f&&ust.length))ust.unshift(L.pop());
      let j=n+1;while(D[j]&&D[j].t==='b')j++;
      const alt=[];let eksi='';if(D[j]&&D[j].t==='i'&&D[j].x==='-'&&D[j+1]&&D[j+1].t==='c'){eksi='-';j++}
      while(D[j]&&D[j].t==='c')alt.push(D[j++]);
      if(!ust.length||!alt.length){L.push(...ust,{t:'i',x:'/'});continue}
      n=j-1;
      /* 20 m/s, 72 km/sa: birim, kesir değil */
      let o=L.length-1;while(o>=0&&L[o].t==='b')o--;
      const ad=c=>c.bi||c.h||'';
      if(ust.length===1&&alt.length===1&&HIZ.has(ad(ust[0]))&&HIZ.has(ad(alt[0]))&&o>=0&&L[o].s){L.push({t:'c',m:1,x:'\\mathrm{'+ad(ust[0])+'}/'+alt[0].x.replace(/^(?:\\text\{(\w+)\}|(\w))/,(m,a,b)=>'\\mathrm{'+(a||b)+'}')});continue}
      L.push({t:'c',x:'\\frac{'+grupla(ust)+'}{'+eksi+grupla(alt)+'}'})}
    /* boşluklar: yazının iki yanında korunur; "3 x 4" çarpı işaretidir */
    let x='';
    for(let n=0;n<L.length;n++){const d=L[n],a=L[n-1],b=L[n+1];
      if(d.t==='b'){if(a&&b&&a.t==='c'&&b.t==='c'&&b.x!=='x'&&!(a.x==='x'&&L[n-2]&&L[n-2].t==='b')&&(a.m||b.m||(a.s&&b.s)))x+='\\ ';else x+=' ';continue}
      if(d.h==='x'&&d.x==='x'&&a&&b&&a.t==='b'&&b.t==='b'){const p=L[n-2],q=L[n+2];if(p&&q&&p.t==='c'&&q.t==='c'&&!p.f){x+='\\times';continue}}
      x+=(d.t==='i'&&!/^[,;]/.test(d.x)?' '+d.x+' ':d.x)}
    return x.replace(/\s+/g,' ').trim()}
  return dizi('')}

/* satır tek başına bir formül mü: yalnızca "Formül" türündeki notlarda, $ yazmadan da düzgün görünsün diye.
   "Hız: v = x/t" ve "a^0 = 1 (a sıfırdan farklı)" gibi açıklamalar ayrılır. Emin değilse null döner, satır yazı olarak kalır */
function formulMu(satir){
  let s=satir.trim(),on='',son='',m;
  if(!s||s.length>160||/[$`\\]|\*\*|==|~~|https?:/.test(s))return null;
  if(m=/^([^:=^√<>≤≥]{2,40}):\s+(\S.*)$/.exec(s)){on=m[1]+': ';s=m[2]}
  if(m=/^(.*\S)\s+(\([^()]*\p{L}{3,}[^()]*\)|[,;]\s*\p{L}{3,}.*)$/u.exec(s)){son=m[2];s=m[1]}
  if(!/[=^√≤≥≠<>²³→]/.test(s)||!/[\p{L}\d]/u.test(s)||/[?!]$|\d{4}\s*[-–/]/.test(s))return null;
  for(const w of s.match(/\p{L}+/gu)||[]){
    if(w.length<2||FONK.includes(w)||YUNAN[w]||BIRIM.has(w)||/^k[öo]k$|^karekök$|^sonsuz$/.test(kucuk(w)))continue;
    if(FONK.some(f=>w.length===f.length+1&&w.startsWith(f)))continue;
    if(/^[a-zA-Z]+$/.test(w)&&(w.length===2?!/^(?:ve|ya|da|de|ki|mi|bu)$/.test(w):w.length<5&&(/^[A-Z]+$|[a-z][A-Z]/.test(w)||!/[aeiou]/i.test(w))))continue;
    if((s.match(/[A-Z][A-Za-z\d()]*/g)||[]).some(z=>z.includes(w)&&kimyaMi(z.replace(/[()]/g,''))))continue;
    return null}
  return{on,f:s,son}}

/* ---------- satır içi ---------- */
/* metinde vurgu var mı: ==ders rengi== ya da {vs}seçilen renk{/vs} */
const VURGU=/==[^\s=]|\{v[skytmlp]\}\S/;
const SOZ=[
 [/\{([av])([skytmlp])\}(?=\S)([^\n]*?\S)\{\/\1\2\}/y,m=>({t:m[1],renk:m[2],c:soz(m[3])})],
 [/\+\+(?=\S)([^\n]*?\S)\+\+/y,m=>({t:'a',c:soz(m[1])})],
 [/\{([mkytpl])\}(?=\S)([^\n]*?\S)\{\/\1\}/y,m=>({t:'r',renk:m[1],c:soz(m[2])})],
 [/\$\$([^$]+)\$\$/y,m=>({t:'f',x:m[1].trim(),b:1})],
 [/\$(?!\s)((?:[^$\n\\]|\\.)*?[^\s\\$])\$(?!\d)/y,m=>({t:'f',x:m[1]})],
 [/\\\(((?:[^\\]|\\(?!\)))+)\\\)/y,m=>({t:'f',x:m[1].trim()})],
 [/`([^`\n]+)`/y,m=>({t:'o',x:m[1]})],
 [/\*\*(?=\S)([\s\S]*?\S)\*\*/y,m=>({t:'k',c:soz(m[1])})],
 [/==(?=[^\s=])([^\n]*?[^\s=])==(?!=)|==([^\s=])==/y,m=>({t:'v',c:soz(m[1]||m[2])})],
 [/~~(?=\S)([^\n]*?\S)~~/y,m=>({t:'u',c:soz(m[1])})],
 [/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/y,m=>({t:'l',x:m[1],u:m[2]})],
 [/https?:\/\/[^\s<>"')\]]+[^\s<>"')\].,;:!?]/y,m=>({t:'l',x:m[0].replace(/^https?:\/\/(?:www\.)?/,'').replace(/\/$/,''),u:m[0]})]];
const EGIK=/\*(?=[^\s*])([^*\n]*?[^\s*])\*(?!\*)/y,SINIR=/[\p{L}\p{N}]/u;
/* yazıyı parçalara ayırır: m metin, k kalın, v vurgu, e eğik, u üstü çizili, f formül, o kod, l bağlantı */
function soz(t){
  const o=[];let d='',i=0;const bos=()=>{if(d){o.push({t:'m',x:d});d=''}};
  while(i<t.length){const c=t[i];let p=null,n=0;
    if('$\\`*=~[h+{'.includes(c)){
      for(const [r,f] of SOZ){r.lastIndex=i;const m=r.exec(t);if(m){p=f(m);n=m[0].length;break}}
      /* a*b*c çarpımdır, eğik yazı değil */
      if(!p&&c==='*'&&!SINIR.test(t[i-1]||' ')){EGIK.lastIndex=i;const m=EGIK.exec(t);if(m&&!SINIR.test(t[i+m[0].length]||' ')){p={t:'e',c:soz(m[1])};n=m[0].length}}
      if(p&&p.t==='l'&&c==='h'&&SINIR.test(t[i-1]||' '))p=null}
    if(p){if(p.t==='f')Object.defineProperty(p,'ham',{value:t.slice(i,i+n)});bos();o.push(p);i+=n}else{d+=c;i++}}
  bos();return o}

/* ---------- bloklar ----------
   Her blokta n: kaynak metindeki satır numarası (kutu işaretlemek ve yazıya dönerken aynı yeri bulmak için). */
const MADDE=/^(\s*)(?:([-*+•–])|(\d{1,3})[.)])\s+(.*)$/,KUTU=/^(\s*)(?:[-*+•]\s+)?(?:\[( |x|X|✓|)\]|([☐☑✓]))\s+(.*)$/;
const TABLO=/^\s*\|.*\|\s*$/,AYRAC=/^\s*\|?\s*:?-{2,}:?\s*(?:\|\s*:?-{2,}:?\s*)*\|?\s*$/;
const hucre=s=>s.trim().replace(/^\||\|$/g,'').split('|').map(c=>c.trim());
const derece=s=>s.replace(/\t/g,'  ').length;
function bloklar(metin){
  const S=String(metin||'').replace(/\r/g,'').split('\n'),B=[];let i=0,m;
  const ozel=s=>/^\s*(?:#{1,6}\s+\S|>|```|\$\$|\\\[)/.test(s)||/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(s)||KUTU.test(s)||MADDE.test(s)||TABLO.test(s);
  while(i<S.length){const s=S[i];
    if(!s.trim()){i++;continue}
    if(/^\s*```/.test(s)){const n=i++,L=[];while(i<S.length&&!/^\s*```/.test(S[i]))L.push(S[i++]);i++;B.push({t:'kod',n,x:L.join('\n')});continue}
    if((m=/^\s*(\$\$|\\\[)(.*)$/.exec(s))&&!m[2].includes(m[1]==='$$'?'$$':'\\]')&&!S.slice(i+1).some(z=>z.includes(m[1]==='$$'?'$$':'\\]'))){if(m[2].trim())B.push({t:'mat',n:i,x:m[2].trim()});i++;continue}   /* kapanmamış: yalnız bu satır */
    if(m){const n=i,son=m[1]==='$$'?'$$':'\\]',L=[];let r=m[2],k=r.indexOf(son);
      if(k>=0){L.push(r.slice(0,k));r=r.slice(k+2);i++}else{L.push(r);r='';i++;while(i<S.length){k=S[i].indexOf(son);if(k>=0){L.push(S[i].slice(0,k));r=S[i].slice(k+2);i++;break}L.push(S[i++])}}
      const x=L.join('\n').trim();if(x)B.push({t:'mat',n,x});if(r.trim())B.push({t:'p',s:[{n:i-1,x:r.trim()}]});continue}
    if(m=/^\s*(#{1,6})\s+(.*?)\s*#*$/.exec(s)){if(m[2])B.push({t:'bas',n:i,d:Math.min(3,m[1].length),x:m[2]});i++;continue}
    if(/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(s)){B.push({t:'cizgi',n:i++});continue}
    if(TABLO.test(s)&&(TABLO.test(S[i+1]||'')||AYRAC.test(S[i+1]||''))){const n=i,L=[];while(i<S.length&&TABLO.test(S[i]))L.push(S[i++]);
      const R=L.filter(x=>!AYRAC.test(x)).map(hucre),en=Math.max(...R.map(r=>r.length));R.forEach(r=>{while(r.length<en)r.push('')});
      if(R.length)B.push({t:'tablo',n,bas:L.length>1&&AYRAC.test(L[1]),r:R});continue}
    if(/^\s*>/.test(s)){const L=[];while(i<S.length&&/^\s*>/.test(S[i])){L.push({n:i,x:S[i].replace(/^\s*>\s?/,'')});i++}B.push({t:'alinti',n:L[0].n,s:L});continue}
    if(KUTU.test(s)||MADDE.test(s)){   /* liste: girinti alt maddedir; araya giren boş satır, madde türü değişmiyorsa listeyi bölmez */
      const kok=[],yig=[];const n=i,tur=z=>KUTU.test(z)?'k':(m=MADDE.exec(z))?m[3]?'n':'m':'';
      while(i<S.length){const z=S[i];
        if(!z.trim()){const u=S[i+1]||'',o=kok[kok.length-1];if(tur(u)&&(/^\s{2}/.test(u)||tur(u)===(o.k?'k':o.no?'n':'m'))){i++;continue}break}
        let o=null;
        if(m=KUTU.exec(z))o={n:i,x:m[4],g:derece(m[1]),k:/[xX✓☑]/.test(m[2]||m[3]||'')?2:1};
        else if((m=MADDE.exec(z))&&!/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(z))o={n:i,x:m[4],g:derece(m[1]),no:m[3]?+m[3]:0};
        else if(yig.length&&/^\s{2,}\S/.test(z)&&!ozel(z)){const u=yig[yig.length-1];u.x+='\n'+z.trim();i++;continue}
        if(!o)break;
        o.c=[];while(yig.length&&yig[yig.length-1].g>=o.g)yig.pop();
        (yig.length?yig[yig.length-1].c:kok).push(o);yig.push(o);i++}
      B.push({t:'liste',n,m:kok});continue}
    const L=[];while(i<S.length&&S[i].trim()&&(!L.length||!ozel(S[i]))){L.push({n:i,x:S[i].trim()});i++}
    B.push({t:'p',n:L[0].n,s:L})}
  return B}

/* ---------- düz yazı ---------- */
const duz=t=>soz(String(t||'')).map(p=>p.c?duz2(p.c):p.x).join('');
const duz2=c=>c.map(p=>p.c?duz2(p.c):p.x).join('');
/* kopyalamak ve paylaşmak için: işaretler gider, kutular ☐ ☑ olur */
function duzMetin(metin){return String(metin||'').replace(/\r/g,'').split('\n').filter(s=>!/^\s*```/.test(s)&&!(AYRAC.test(s)&&/\|/.test(s))&&!/^\s*([-*_])(?:\s*\1){2,}\s*$/.test(s)).map(s=>{let m;
  if(m=KUTU.exec(s))return m[1]+(/[xX✓☑]/.test(m[2]||m[3]||'')?'☑ ':'☐ ')+duz(m[4]);
  if(m=/^\s*#{1,6}\s+(.*)$/.exec(s))return duz(m[1]);
  if(TABLO.test(s))return hucre(s).map(duz).join(' · ');
  if(m=/^(\s*)[-*+]\s+(.*)$/.exec(s))return m[1]+'• '+duz(m[2]);
  return duz(s.replace(/^\s*>\s?/,'').replace(/^\s*\$\$|\$\$\s*$/g,''))}).join('\n').replace(/\n{3,}/g,'\n\n').trim()}
/* listede görünen kısa özet */
function ozet(metin,en=160){const L=[];let n=0;
  for(const s of duzMetin(metin).split('\n')){const x=s.replace(/^\s*(?:[•☐☑]|\d{1,3}[.)])\s+/,'').trim();if(!x)continue;L.push(x);n+=x.length+2;if(n>en)break}
  return L.join(' · ').slice(0,en)}

/* ---------- terim ve açıklaması ----------
   "Ribozom: protein sentezi", "abandon = terk etmek", "Golgi → paketleme", "Lizozom - sindirim" */
function terim(x){
  if(!x||x.includes('\n')||VURGU.test(x)||/^\**(?:not|örnek|örn\.?|dikkat|önemli|unutma|ipucu|kaynak|yani|mesela)\s*:/i.test(x))return null;
  let m=/^(\*\*[^*]+?\s*:\s*\*\*|\*\*[^*]+\*\*\s*:|[^:$`*|]{2,70}?:)\s+(\S.*)$/.exec(x);
  if(!m){m=/^(.{2,48}?)(\s+(?:→|->|–|-)\s+)(\S.*)$/.exec(x);if(m&&(/[$`]/.test(m[1])||/^\d+$/.test(m[1].trim())||/\d\s*$/.test(m[1])&&/^\d/.test(m[3])))m=null;if(m)m=[m[0],m[1]+m[2].replace(/\s+$/,''),m[3]]}
  if(!m){m=/^([\p{L}][\p{L}\s'’()/-]{1,40}?)(\s+=)\s+(\p{L}[^=]*)$/u.exec(x);if(m&&(formulMu(x)||!/\p{L}{3}/u.test(m[1])))m=null;if(m)m=[m[0],m[1]+m[2],m[3]]}
  if(!m||/\+\+|\{\/?[av]?[mkytpls]\}/.test(duz(m[1]))||(m[1].match(/\*\*/g)||[]).length%2||m[1].trim().split(/\s+/).length>9)return null;
  return{bas:m[1],son:m[2]}}
const terimAd=b=>duz(b).replace(/\s*(?::|=|→|->|–|-)\s*$/,'').trim();
/* formülü eşitliğin ilk işaretinden ikiye böler: [sol, sağ] */
function esitlik(f){let d=0;for(let i=0;i<f.length;i++){const c=f[i];if('([{'.includes(c))d++;else if(')]}'.includes(c))d--;else if(c==='='&&!d&&!'<>!=/'.includes(f[i-1]||'')&&!'>='.includes(f[i+1]||'')){const a=f.slice(0,i).trim(),b=f.slice(i+1).trim();return a&&b?[a,b]:null}}return null}

/* ---------- karta çevirme: [[ön yüz, arka yüz]] ---------- */
const SORU=/^(?:soru|sorum)\b/i,CEVAP=/^(?:doğrusu|doğru cevap|cevap|yanıt|çözüm|çözümü)$/i;
function ciftler(metin,tur,baslik){
  const B=bloklar(metin),K=[],var_=new Set();
  const ekle=(q,a)=>{q=q.replace(/\s+/g,' ').trim();a=a.trim();if(q.length<2||!a||/\\[a-z]/i.test(q+a)||var_.has(kucuk(q)))return false;var_.add(kucuk(q));K.push([q.slice(0,400),a.slice(0,800)]);return true};
  const satir=x=>{let e;
    if(VURGU.test(x)){const v=[],y=P=>P.map(p=>p.t==='v'?(v.push(duz2(p.c)),'_____'):p.c?y(p.c):p.x).join(''),q=y(soz(x));if(v.length)return q.replace(/[_\s.,;:]/g,'').length>1?ekle(q,v.join(', ')):false}
    if(e=terim(x))return ekle(terimAd(e.bas),duz(e.son));
    const tekF=/^\$\$?([^$]+)\$\$?$/.exec(x.trim()),f=tekF?{on:'',f:tekF[1],son:''}:tur===2?formulMu(x):null,es=f&&esitlik(f.f);
    if(es)return ekle((f.on?f.on+' ':'')+es[0]+' = ?',es[1]+(f.son?' '+f.son:''));
    return false};
  let bas=baslik||null,bolum=[];   /* başlığın hemen altındaki maddeler terim değilse kart başlıktan çıkar: "Kongreler" → 1. Amasya 2. Erzurum */
  const listeKart=()=>{if(bas&&bolum.length>1&&bolum.length<10)ekle(bas,bolum.join('\n'));bolum=[]};
  const gez=(M,ust)=>M.forEach(o=>{
    if(o.k)return;   /* yapılacak iş, bilgi değil */
    if(o.c.length&&!terim(o.x)&&!VURGU.test(o.x)){ekle(duz(o.x).replace(/\s*:$/,''),o.c.map(c=>duz(c.x)).join('\n'));gez(o.c,false);return}
    if(!satir(o.x)&&ust)bolum.push((o.no?o.no+'. ':'')+duz(o.x));if(o.c.length)gez(o.c,false)});
  for(let i=0;i<B.length;i++){const b=B[i];
    if(b.t==='bas'){bas=duz(b.x);
      if(SORU.test(bas)){const al=j=>{const L=[];while(B[j]&&B[j].t!=='bas'){const z=B[j];if(z.s)L.push(...z.s.map(s=>duz(s.x)));else if(z.m)L.push(...z.m.map(o=>duz(o.x)));else if(z.t==='mat')L.push(z.x);j++}return[L.join('\n'),j]};
        const [q,j]=al(i+1);if(B[j]&&CEVAP.test(duz(B[j].x))){const [a,k]=al(j+1);if(q&&a){ekle(q,a);i=k-1;bas=null}}}
      continue}
    if(b.t==='liste'){gez(b.m,true);listeKart();bas=null;continue}
    bas=null;
    if(b.t==='tablo'){const [H,...R]=b.bas?b.r:[null,...b.r];for(const r of R){const d=r.slice(1).map((c,k)=>duz(c)&&(r.length>2&&H&&duz(H[k+1])?duz(H[k+1])+': ':'')+duz(c)).filter(Boolean);ekle(duz(r[0]),d.join('\n'))}continue}
    if(b.t==='mat'){const e=esitlik(b.x);if(e)ekle(e[0]+' = ?',e[1]);continue}
    if(b.s)b.s.forEach(s=>satir(s.x))}
  return K}

/* ---------- yazarken ----------
   Değişiklikler {a,b,y,s,e} olarak döner: a-b arası y ile değişir, seçim s-e olur. Böylece tarayıcının geri alması çalışır. */
const satirBas=(v,p)=>v.lastIndexOf('\n',p-1)+1,satirSon=(v,p)=>{const i=v.indexOf('\n',p);return i<0?v.length:i};
const ONEK={bas:/^#{1,6}\s+/,madde:/^[-*+•]\s+(?!\[)/,kutu:/^(?:[-*+•]\s+)?\[[ xX]?\]\s+/,no:/^\d{1,3}[.)]\s+/},YAZ={bas:'# ',madde:'• ',kutu:'[ ] '};
// İç içe işaretleri seçimin dışında tut. Renk değişince eski çifti değiştir.
const stiller={alti:['++','++'],ustu:['~~','~~'],kalin:['**','**'],vurgu:['==','==']};
for(const k of 'mkytpl')stiller[k]=['{'+k+'}','{/'+k+'}'];
function cevre(v,s,e){
  const kat=[];
  for(;;){
    const tur=Object.keys(stiller).find(k=>{
      const [l,r]=stiller[k];
      return s>=l.length&&v.slice(s-l.length,s)===l&&v.startsWith(r,e)
    });
    if(!tur)return kat;
    const [l,r]=stiller[tur];s-=l.length;e+=r.length;
    kat.push({tur,s,e,l,r})
  }
}
function stil(v,s,e,tur){
  if(s===e){
    while(s&&/[\p{L}\p{N}’']/u.test(v[s-1]))s--;
    while(e<v.length&&/[\p{L}\p{N}’']/u.test(v[e]))e++
  }
  const sec=v.slice(s,e);
  if(sec.trim()){s+=sec.match(/^\s*/)[0].length;e-=sec.match(/\s*$/)[0].length}
  if(v.slice(s,e).includes('\n')){
    const y=v.slice(s,e).split('\n').map(x=>{
      const bas=x.match(/^\s*(?:#{1,6}\s+|(?:[-*+•]\s+)?\[[ xX]?\]\s+|[-*+•>]\s+|\d{1,3}[.)]\s+)?/)[0].length;
      if(!x.slice(bas).trim())return x;
      const r=stil(x,bas,x.trimEnd().length,tur);
      return x.slice(0,r.a)+r.y+x.slice(r.b)
    }).join('\n');
    return {a:s,b:e,y,s,e:s+y.length}
  }
  // İşaretlerle birlikte seçilirse içeriğe kadar in.
  while(e>s){
    const x=v.slice(s,e);
    const k=Object.keys(stiller).find(k=>x.startsWith(stiller[k][0])&&x.endsWith(stiller[k][1]));
    if(!k)break;
    const parca=soz(x);
    if(parca.length!==1||!parca[0].c)break;
    s+=stiller[k][0].length;e-=stiller[k][1].length
  }
  const renk=tur.length===1, ayni=k=>renk?k.length===1:k===tur;
  const [l,r]=stiller[tur]||['',''];
  const eski=cevre(v,s,e).find(x=>ayni(x.tur));
  if(eski){
    const {s:a,e:b,l:sol,r:sag}=eski, fark=(renk?l.length:0)-sol.length;
    return {a,b,y:(renk?l:"")+v.slice(a+sol.length,b-sag.length)+(renk?r:""),s:s+fark,e:e+fark}
  }
  return {a:s,b:e,y:l+v.slice(s,e)+r,s:s+l.length,e:e+l.length}
}
function bicim(v,s,e,tur){
  if(tur==='0'||Object.hasOwn(stiller,tur)){
    const r=stil(v,s,e,tur);
    if(s===e&&r.a!==r.b&&(tur==='kalin'||tur==='vurgu')){
      r.s=r.e=r.y.length<r.b-r.a?s-2:r.a+r.y.length
    }
    return r
  }
  if(tur==='bas'||tur==='madde'||tur==='kutu'){
    const a=satirBas(v,s),b=satirSon(v,e>s&&v[e-1]==='\n'?e-1:e),L=v.slice(a,b).split('\n'),dolu=L.filter(x=>x.trim());
    const hep=dolu.length>0&&dolu.every(x=>ONEK[tur].test(x.trimStart()));let ilk=0,top=0;
    const Y=L.map((x,i)=>{if(!x.trim()&&L.length>1)return x;const g=x.match(/^\s*/)[0],z=x.slice(g.length).replace(ONEK.kutu,'').replace(ONEK.bas,'').replace(ONEK.madde,'').replace(ONEK.no,''),y=(tur==='bas'?'':g)+(hep?'':YAZ[tur])+z;if(!i)ilk=y.length-x.length;top+=y.length-x.length;return y});
    return{a,b,y:Y.join('\n'),s:Math.max(a,s+ilk),e:Math.max(a,e+top)}}
  const ac='$',kp='$',n=1;
  if(e>s&&v[s-1]==='$'&&v[e]==='$')return{a:s-1,b:e+1,y:v.slice(s,e),s:s-1,e:e-1};
  if(e-s>=3&&v[s]==='$'&&v[e-1]==='$')return{a:s,b:e,y:v.slice(s+1,e-1),s,e:e-2};
  let sec=v.slice(s,e);const on=sec.match(/^\s*/)[0].length,ar=sec.trim()?sec.match(/\s*$/)[0].length:0;s+=on;e-=ar;sec=v.slice(s,e);
  if(sec.includes('\n')){   /* birden çok satır: her satır ayrı sarılır, madde işaretleri dışarıda kalır */
    const y=sec.split('\n').map(x=>{const m=/^(\s*(?:#{1,6}\s+|(?:[-*+•]\s+)?\[[ xX]?\]\s+|[-*+•]\s+|\d{1,3}[.)]\s+)?)(.*?)(\s*)$/.exec(x);return m[2]?m[1]+ac+m[2]+kp+m[3]:x}).join('\n');return{a:s,b:e,y,s,e:s+y.length}}
  return{a:s,b:e,y:ac+sec+kp,s:s+n,e:s+n+sec.length}}
/* satır başındaki işareti alt satırda sürdürür; boş maddede listeden çıkar. Yapacak bir şey yoksa null */
function yeniSatir(v,s,e){
  if(s!==e)return null;const a=satirBas(v,s),x=v.slice(a,s),m=/^(\s*)((?:[-*+•]\s+)?\[[ xX]?\]\s+|[-*+•]\s+|(\d{1,3})([.)])\s+|>\s+)/.exec(x);if(!m)return null;
  if(!x.slice(m[0].length).trim()&&!v.slice(s,satirSon(v,s)).trim())return m[1].length>1?{a,b:a+Math.min(2,m[1].length),y:'',s:s-Math.min(2,m[1].length),e:s-Math.min(2,m[1].length)}:{a,b:satirSon(v,s),y:'',s:a,e:a};
  const y='\n'+m[1]+(m[3]?(+m[3]+1)+m[4]+' ':m[2].replace(/\[[xX]\]/,'[ ]'));return{a:s,b:s,y,s:s+y.length,e:s+y.length}}
function girinti(v,s,e,geri){
  const a=satirBas(v,s),b=satirSon(v,e),L=v.slice(a,b).split('\n');if(!L.some(x=>KUTU.test(x)||MADDE.test(x)))return null;let ilk=0,top=0;
  const Y=L.map((x,i)=>{const y=geri?x.replace(/^(?:\t| {1,2})/,''):'  '+x;if(!i)ilk=y.length-x.length;top+=y.length-x.length;return y}).join('\n');
  return{a,b,y:Y,s:Math.max(a,s+ilk),e:Math.max(a,e+top)}}
/* okurken kutuya dokununca: o satırın işareti değişir */
function kutuCevir(metin,n){const S=String(metin).split('\n');if(S[n]===undefined||!KUTU.test(S[n]))return metin;
  S[n]=S[n].replace(/\[( |x|X|✓|)\]|[☐☑✓]/,m=>/^\[/.test(m)?/[xX✓]/.test(m)?'[ ]':'[x]':m==='☐'?'☑':'☐');return S.join('\n')}
/* imleç bir $formülün$ içinde mi: canlı önizleme için o formül. {x: yazı, a, b: $ işaretlerinin arası} */
function formulIci(v,p){if(v[p-1]==='$'&&v[p]==='$'&&v[p-2]!=='$'&&v[p+1]!=='$')return{x:'',a:p,b:p};const a0=satirBas(v,p),b0=satirSon(v,p),s=v.slice(a0,b0);let ac=-1,cift=false;
  for(let i=0;i<s.length;i++){if(s[i]==='\\'){i++;continue}if(s[i]!=='$')continue;const c2=s[i+1]==='$';
    if(ac<0){cift=c2;ac=i+(c2?2:1);if(c2)i++}
    else{if(cift&&!c2)continue;if(p-a0>=ac&&p-a0<=i)return{x:s.slice(ac,i),a:a0+ac,b:a0+i};ac=-1;if(cift)i++}}
  return ac>=0&&p-a0>=ac?{x:s.slice(ac),a:a0+ac,b:b0,acik:1}:null}

return{formul,formulMu,soz,bloklar,duz,duzMetin,ozet,terim,terimAd,esitlik,ciftler,cevre,bicim,yeniSatir,girinti,kutuCevir,formulIci,CEVAP}
})();
