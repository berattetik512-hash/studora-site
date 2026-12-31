/* node --test tests/not-metin.test.cjs — tarayıcı ve Firebase gerektirmez. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const w={};vm.runInNewContext(fs.readFileSync(path.join(__dirname,'..','not-metin.js'),'utf8'),{window:w});
const N=w.notMetin,katex=require('../fonts/katex/katex.min.js');
const es=(a,b,m)=>assert.deepEqual(JSON.parse(JSON.stringify(a)),b,m);
const F={
 'a^2 + b^2 = c^2':'a^{2} + b^{2} = c^{2}','a^m . a^n = a^(m+n)':'a^{m} \\cdot a^{n} = a^{m + n}','2x/3':'\\frac{2x}{3}','1/2 x':'\\frac{1}{2} x',
 'x = (-b ± √(b^2-4ac))/2a':'x = \\frac{- b \\pm \\sqrt{b^{2} - 4ac}}{2a}','x1 + x2':'x_{1} + x_{2}','sinx/cosx = tanx':'\\frac{\\sin x}{\\cos x} = \\tan x',
 'lim x->0 sinx/x = 1':'\\lim_{x\\to 0}\\frac{\\sin x}{x} = 1','H2SO4':'\\mathrm{H_{2}SO_{4}}','Ca(OH)2':'\\mathrm{Ca(OH)_{2}}','Na+ + Cl- -> NaCl':'\\mathrm{Na}^{+} + \\mathrm{Cl}^{-} \\to \\mathrm{NaCl}','Ca^2+':'\\mathrm{Ca}^{2+}',
 'v = 20 m/s':'v = 20\\ \\mathrm{m}/\\mathrm{s}','3 x 4 = 12':'3 \\times 4 = 12','2,5 + 3,5':'2{,}5 + 3{,}5','A = {1,2,3}':'A = \\{1,\\,2,\\,3\\}','C(5,2) = 10':'C(5,\\,2) = 10','5^2.5^3':'5^{2} \\cdot 5^{3}','10^-3':'10^{-3}','x²+y²':'x^{2} + y^{2}',
 '|x-2|/x':'\\frac{\\lvert x - 2\\rvert }{x}','PV = nRT':'PV = nRT','E = mgh':'E = mgh','hız = yol/zaman':'\\text{hız} = \\frac{\\text{yol}}{\\text{zaman}}','\\frac{a}{b}':'\\frac{a}{b}','kök(x)':'\\sqrt{x}','Δx/Δt':'\\frac{\\Delta x}{\\Delta t}','180°':'180^{\\circ}'};
test('düz yazılan formül LaTeX olur',()=>{for(const [a,b] of Object.entries(F))assert.equal(N.formul(a),b,a)});
test('yarım kalan ve bozuk formüller de çizilebilir',()=>{
  for(const x of [...Object.keys(F),'','x^','x_','(a+b','a+b)','√','√(','/','a//b','))','$','{','}','|','|x','^','_2','..','a^(','lim','sin','∫_0^','1/','/2','#&%','a^b^c','x!!','f(x','[2,5)','ğüş','<=>','a\\','…','ve','x^2^3'])
    assert.doesNotThrow(()=>{const t=N.formul(x);katex.renderToString(t,{throwOnError:false,strict:'ignore'})},x);
  for(const x of Object.keys(F))assert.doesNotThrow(()=>katex.renderToString(N.formul(x),{throwOnError:true}),x)});
test('formül satırı yazıdan ayırt edilir',()=>{
  for(const x of ['a^m . a^n = a^(m+n)','E = mc^2','2H2 + O2 -> 2H2O','sin2x = 2sinx.cosx','pi = 3,14'])assert.ok(N.formulMu(x),x);
  for(const x of ['1920 = San Remo','Atom no = p','ve/veya','1914-1918','x > 0 ise artan','Alan = taban x yükseklik','a=b?','','Bugün 3 saat','http://a.com/b=c'])assert.equal(N.formulMu(x),null,x);
  es(N.formulMu('Hız: v = x/t'),{on:'Hız: ',f:'v = x/t',son:''});es(N.formulMu('a^0 = 1 (a sıfırdan farklı)'),{on:'',f:'a^0 = 1',son:'(a sıfırdan farklı)'})});
const tur=t=>N.soz(t).map(p=>p.t+(p.c?'['+p.c.map(x=>x.x).join()+']':':'+p.x)).join(' ');
test('satır içi işaretler',()=>{
  assert.equal(tur('**kalın** ve ==vurgu=='),'k[kalın] m: ve  v[vurgu]');assert.equal(tur('hız $v = x/t$ olur'),'m:hız  f:v = x/t m: olur');
  assert.equal(tur('a*b*c ve *eğik*'),'m:a*b*c ve  e[eğik]');assert.equal(tur('5$ ve 6$'),'m:5$ ve 6$');assert.equal(tur('a == b'),'m:a == b');
  assert.equal(tur('bak https://ornek.com/a.'),'m:bak  l:ornek.com/a m:.');assert.equal(tur('**yarım'),'m:**yarım');assert.equal(tur('==ö=='),'v[ö]')});
test('bloklar: başlık, liste, kutu, tablo, formül, satırlar',()=>{
  const B=N.bloklar('# A\n- bir\n  - alt\n- iki\n\n[ ] iş\n[x] biten\n\n1. x\n2) y\n\nsatır\nikinci\n\n| a | b |\n|---|---|\n| 1 |\n\n$$x^2$$\n---\n> söz');
  es(B.map(b=>b.t),['bas','liste','liste','liste','p','tablo','mat','cizgi','alinti']);
  es(B[1].m.map(o=>[o.x,o.c.map(c=>c.x)]),[['bir',['alt']],['iki',[]]]);es(B[2].m.map(o=>[o.k,o.n]),[[1,5],[2,6]]);es(B[3].m.map(o=>o.no),[1,2]);
  es(B[4].s,[{n:11,x:'satır'},{n:12,x:'ikinci'}]);es(B[5].r,[['a','b'],['1','']]);assert.equal(B[6].x,'x^2')});
test('bloklar hiçbir metinde takılmaz ve satır kaybetmez',()=>{
  const P=['# ','- ','  - ','[ ] ','[x] ','1. ','> ','|a|b|','|---|','$$','```','---','','yazı','   ','$x$','•','**','\\[','2.Abdülhamit','- [','| tek'];let r=7;const z=()=>(r=(r*1103515245+12345)&0x7fffffff)/0x7fffffff;
  for(let k=0;k<400;k++){const t=Array.from({length:1+Math.floor(z()*9)},()=>P[Math.floor(z()*P.length)]+(z()>.5?'k'+k:'')).join('\n');const B=N.bloklar(t);assert.ok(Array.isArray(B));N.ciftler(t,2,'b');N.duzMetin(t);N.ozet(t)}});
test('terim ve açıklaması',()=>{
  const t=x=>{const r=N.terim(x);return r&&[N.terimAd(r.bas),N.duz(r.son)]};
  es(t('Ribozom: protein sentezi'),['Ribozom','protein sentezi']);es(t('**Golgi:** paketleme'),['Golgi','paketleme']);es(t('abandon = terk etmek'),['abandon','terk etmek']);es(t('Golgi → paketleme'),['Golgi','paketleme']);
  for(const x of ['Saat 08:30 ders','1914 - 1918','Not: bunu unutma','https://a.com: x','a^2 = 4','düz cümle'])assert.equal(t(x),null,x)});
test('nottan kart çıkarma',()=>{
  es(N.ciftler('- Ribozom: protein sentezi\n- düz madde\n[ ] Matematik: 40 soru'),[['Ribozom','protein sentezi']]);
  es(N.ciftler('==1923== yılında Cumhuriyet ilan edildi'),[['_____ yılında Cumhuriyet ilan edildi','1923']]);
  es(N.ciftler('a^m . a^n = a^(m+n)',2),[['a^m . a^n = ?','a^(m+n)']]);es(N.ciftler('a^m . a^n = a^(m+n)',0),[]);
  es(N.ciftler('| Grup | Ad |\n|---|---|\n| 1A | Alkali |'),[['1A','Alkali']]);es(N.ciftler('1. Amasya\n2. Erzurum',0,'Kongreler'),[['Kongreler','1. Amasya\n2. Erzurum']]);
  es(N.ciftler('# Soru\nHangi organel?\n\n# Doğrusu\nMitokondri\n\n# Neden kaçırdım\nDalgınlık'),[['Hangi organel?','Mitokondri']]);
  es(N.ciftler('- Çift zarlı\n  - Mitokondri\n  - Kloroplast'),[['Çift zarlı','Mitokondri\nKloroplast']])});
/* | işareti imleç, [ ] seçim yerine « » */
const uy=(m,f,...x)=>{const a=m.indexOf('«'),b=m.indexOf('»')-1,p=m.indexOf('|');const v=m.replace(/[«»|]/g,''),s=a>=0?a:p,e=a>=0?b:p,r=f(v,s,e,...x);if(!r)return null;const y=v.slice(0,r.a)+r.y+v.slice(r.b);return r.s===r.e?y.slice(0,r.s)+'|'+y.slice(r.s):y.slice(0,r.s)+'«'+y.slice(r.s,r.e)+'»'+y.slice(r.e)};
test('araç çubuğu: işaret ekler, ikinci dokunuşta kaldırır',()=>{
  assert.equal(uy('mer|haba',N.bicim,'madde'),'• mer|haba');assert.equal(uy('• mer|haba',N.bicim,'madde'),'mer|haba');assert.equal(uy('• mer|haba',N.bicim,'kutu'),'[ ] mer|haba');assert.equal(uy('|',N.bicim,'bas'),'# |');
  assert.equal(uy('a\n«b\nc»',N.bicim,'madde'),'a\n• «b\n• c»');assert.equal(uy('pro|tein var',N.bicim,'vurgu'),'==protein==| var');assert.equal(uy('==pro|tein== var',N.bicim,'vurgu'),'pro|tein var');
  assert.equal(uy('bir «iki üç» dört',N.bicim,'kalin'),'bir **«iki üç»** dört');assert.equal(uy('bir **«iki üç»** dört',N.bicim,'kalin'),'bir «iki üç» dört');assert.equal(uy('x |',N.bicim,'formul'),'x $|$');assert.equal(uy('|',N.bicim,'vurgu'),'==|==');
  assert.equal(uy('«• bir\n• iki»',N.bicim,'vurgu'),'«• ==bir==\n• ==iki==»')});
test('Enter listeyi sürdürür, boş maddede bitirir',()=>{
  assert.equal(uy('• bir|',N.yeniSatir),'• bir\n• |');assert.equal(uy('2. iki|',N.yeniSatir),'2. iki\n3. |');assert.equal(uy('[x] iş|',N.yeniSatir),'[x] iş\n[ ] |');assert.equal(uy('• bir\n• |',N.yeniSatir),'• bir\n|');assert.equal(uy('  - alt|',N.yeniSatir),'  - alt\n  - |');
  assert.equal(uy('düz|',N.yeniSatir),null);assert.equal(uy('• bir|',N.girinti,false),'  • bir|');assert.equal(uy('  • bir|',N.girinti,true),'• bir|')});
test('kutu işareti yalnızca o satırda değişir',()=>{
  assert.equal(N.kutuCevir('a\n[ ] b\n- [x] c',1),'a\n[x] b\n- [x] c');assert.equal(N.kutuCevir('a\n[ ] b\n- [x] c',2),'a\n[ ] b\n- [ ] c');assert.equal(N.kutuCevir('a',0),'a');assert.equal(N.kutuCevir('a',9),'a')});
test('imlecin içinde olduğu formül bulunur',()=>{
  es(N.formulIci('hız $v=x/t$ olur',7),{x:'v=x/t',a:5,b:10});assert.equal(N.formulIci('hız $v=x/t$ olur',13),null);assert.equal(N.formulIci('hız',2),null);es(N.formulIci('$$',1),{x:'',a:1,b:1});es(N.bloklar('$$\n\n# Ne zaman\nyazı').map(b=>b.t),['bas','p']);es(N.formulIci('a $x',4),{x:'x',a:3,b:4,acik:1})});
test('düz metin: işaretler gider',()=>{assert.equal(N.duzMetin('# Baş\n- **a**: ==b==\n[x] iş\n---\n| a | b |\n|---|---|\n| 1 | 2 |'),'Baş\n• a: b\n☑ iş\na · b\n1 · 2')});

test('Alt çizgi, renk ve kalın yazı aynı seçimde bağımsız değişir',()=>{
  let v=uy('«ışık» enerjisi',N.bicim,'alti');
  assert.equal(v,'++«ışık»++ enerjisi');
  v=uy(uy(v,N.bicim,'m'),N.bicim,'kalin');
  assert.equal(v,'++{m}**«ışık»**{/m}++ enerjisi');
  v=uy(v,N.bicim,'y');
  assert.equal(v,'++{y}**«ışık»**{/y}++ enerjisi');
  assert.equal(uy(v,N.bicim,'0'),'++**«ışık»**++ enerjisi');
  assert.equal(uy(v,N.bicim,'alti'),'{y}**«ışık»**{/y} enerjisi');
  assert.equal(uy('bölün|me',N.bicim,'ustu'),'~~«bölünme»~~')
});
test('Çok satırlı seçimde başlık, liste ve kutular korunur',()=>{
  const v=uy('«# Başlık\n• bir\n[ ] iki»',N.bicim,'m');
  assert.equal(v,'«# {m}Başlık{/m}\n• {m}bir{/m}\n[ ] {m}iki{/m}»');
  assert.equal(uy(uy(v,N.bicim,'alti'),N.bicim,'0'),'«# ++Başlık++\n• ++bir++\n[ ] ++iki++»')
});
test('Düz metin ve kartlarda renk işaretleri gizlenir, formül değişmez',()=>{
  const v='Bitkiler ++{m}==fotosentez=={/m}++ yapar';
  assert.equal(N.duzMetin(v),'Bitkiler fotosentez yapar');
  assert.deepEqual(N.ciftler(v,0,''),N.ciftler('Bitkiler ==fotosentez== yapar',0,''));
  assert.equal(N.duz('++{m}ışık{/m}++'),'ışık');
  assert.equal(N.duz('{x}bilinmeyen{/x}'),'{x}bilinmeyen{/x}');
  assert.equal(N.duz('$x^{m}$'),'x^{m}');
  assert.equal(N.terim('{k}Terim: açıklama{/k}'),null)
});
test('renkli çizgi ve vurgu',()=>{
  const p=JSON.parse(JSON.stringify(N.soz('{ak}bir {vs}iki{/vs}{/ak} ==üç== ++dört++')));
  es(p[0],{t:'a',renk:'k',c:[{t:'m',x:'bir '},{t:'v',renk:'s',c:[{t:'m',x:'iki'}]}]});assert.equal(p[2].t,'v');assert.equal(p[2].renk,undefined);
  assert.equal(N.duzMetin('{ak}bir{/ak} {vs}iki{/vs}'),'bir iki');assert.equal(tur('{vs}yarım'),'m:{vs}yarım');
  es(N.ciftler('{vs}1923{/vs} yılında Cumhuriyet ilan edildi'),[['_____ yılında Cumhuriyet ilan edildi','1923']])});
