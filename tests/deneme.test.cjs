/* node --test tests/deneme.test.cjs — tarayıcı ve Firebase gerektirmez. */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const app=read('app.js'),home=read('home.js'),gx=read('gelisim.js');
const part=(s,from,to)=>{
 const a=s.indexOf(from),b=s.indexOf(to,a+from.length);
 assert.ok(a>=0&&b>a,from);return s.slice(a,b)
};
const line=key=>app.split('\n').find(l=>l.startsWith(key));
const S={exam:'yks',parts:['tyt','ayt'],den:[]};
const model=vm.runInNewContext([
 read('deneme.js'),read('deneme-ek.js'),read('deneme-kart.js'),part(app,'const D=(g,id,n,t,k)','let auth=null'),line('const denTypes='),line('const nets='),
 part(home,'function lastDY(','const fmN='),part(gx,'const typeOf=e=>','function gauge('),
 'const lgName=id=>SUBJ.find(x=>x.id===id)?.n||id;',
 'const sum=a=>a.reduce((n,v)=>n+v,0);',
 '({denCard,denTools,denEditSetup,denPrefill,denReplace,denSessions,denPair,denDraft,denTypes,denRecords,denGroupError,denCounts,denGroups,denSize,denLimits,denSections,SUBJ,nets,lastDY,totals})'
].join('\n'),{S});
const {denCard,denTools,denEditSetup,denPrefill,denReplace,denSessions,denPair,denDraft,denTypes,denRecords,denGroupError,denCounts,denGroups,denSize,denLimits,denSections,SUBJ,nets,lastDY,totals}=model;
const sample=(base,id,d,y,q=denSize[base])=>({base,d,y,q,r:{[id]:{d,y}},invalid:[]});
const tyt=sample('TYT','tr',32,5),ayt=sample('AYT','test:amt',19,3);
const options={kind:'full',name:'Aralık',date:'2026-12-21',now:1710000000000,track:'e'};
const plain=x=>JSON.parse(JSON.stringify(x));
test('TYT ve AYT arasında gidip gelmek aynı taslakları kullanır',()=>{
 const drafts=new Map();
 const open=selection=>denSessions(selection).map(tp=>denDraft(drafts,'full/'+tp,()=>({})));
 Object.assign(open('TYT')[0],tyt);
 Object.assign(open('AYT')[0],ayt);
 assert.deepEqual(plain(open('TYT')),[tyt]);assert.deepEqual(plain(open('AYT')),[ayt]);
 assert.deepEqual(plain(open(denPair)),[tyt,ayt]);assert.equal(drafts.size,2)
});
test('Tek oturum bir, birlikte kayıt iki ayrı ve ilişkili sonuç üretir',()=>{
 for(const s of [tyt,ayt]){
  const one=denRecords([s],options);assert.equal(one.length,1);assert.equal(one[0].tp,s.base);assert.equal(one[0].pair,undefined)
 }
 const [a,b]=denRecords([tyt,ayt],options);
 assert.notEqual(a.i,b.i);assert.ok(a.pair);assert.equal(a.pair,b.pair);
 assert.equal(a.tp,'TYT');assert.equal(b.tp,'AYT');assert.equal(b.track,'e');assert.equal(a.d,b.d);
 assert.equal(nets(a),30.75);assert.equal(nets(b),18.25);
 assert.deepEqual(plain(totals(a)),[32,5,83,'30,75']);assert.deepEqual(plain(totals(b)),[19,3,58,'18,25'])
});
test('Eksik ya da hatalı eş oturum hiçbir sonuç üretmez',()=>{
 for(const second of [sample('AYT','afz',0,0),{...ayt,invalid:[{}]},sample('AYT','amt',80,1)]){
  assert.equal(denRecords([tyt,second],options).length,0)
 }
});
test('Negatif, kesirli ve kapasiteyi aşan girişler reddedilir, eksi net korunur',()=>{
 for(const [d,y] of [[-1,3],[2,-1],[1.5,2],[1,2.5],[20,1],[NaN,0]])assert.equal(denCounts({d,y},20).valid,false);
 assert.deepEqual(plain(denCounts({d:0,y:7},20)),{valid:true,net:-1.75,blank:13});
 assert.equal(denGroupError('TYT',{mat:{d:30,y:1},geo:{d:10,y:0}}).id,'mat');
 assert.ok(denGroupError('AYT',{afe:{d:10,y:1},amn:{d:2,y:0}}));
 assert.equal(denGroupError('TYT',{mat:{d:30,y:0},geo:{d:10,y:0}}),undefined)
});
test('Sayısal, sözel ve eşit ağırlık 80 soru, bütün dersler tanımlı',()=>{
 for(const [track,ids] of [['e',[0,2]],['y',[0,1]],['s',[2,3]]]){
  const selected=denSections('AYT',track,SUBJ);
  assert.deepEqual(plain(selected.map(g=>g.i)),ids);
  assert.equal(selected.reduce((n,g)=>n+g.max,0),80)
 }
 for(const [tp,groups] of Object.entries(denGroups)){
  const ids=groups.flatMap(([, ,s])=>s.split(' '));
  for(const id of ids)assert.ok(denLimits[id]&&SUBJ.some(x=>x.g===tp&&x.id===id),id);
  if(tp!=='AYT')assert.equal(groups.reduce((n,g)=>n+g[1],0),denSize[tp])
 }
});
test('YDT, KPSS ve serbest çalışma için sonuç girişi var',()=>{
 assert.deepEqual(plain(denTypes()),['TYT','AYT']);
 S.parts=['ydt'];assert.equal(denTypes()[0],'YDT');
 S.exam='kpss';assert.deepEqual(plain(denTypes()),['KPSS']);
 S.exam='genel';S.parts=[];assert.equal(denTypes()[0],'TYT');
 S.exam='yks';S.parts=['tyt','ayt']
});
test('Kısa deneme türleri genel sınavdan ayrılır, boş sayısı kitapçığa göre hesaplanır',()=>{
 const types=new Set();
 for(const [kind,label,id,topic] of [['branch','Türkçe','tr'],['para','Paragraf','tr'],['problem','Problemler','mat'],['grammar','Dil bilgisi','tr'],['geo','Geometri','geo'],['topic','Türkçe','tr','Paragraf'],['custom','Karma','custom']]){
  const [record]=denRecords([{...sample(kind==='custom'?'':'TYT',id,16,3,25),label,topic}],{...options,kind});
  assert.ok(!['TYT','AYT'].includes(record.tp));types.add(record.tp);
  assert.equal(record.kind,kind);assert.equal(totals(record)[2],6);assert.equal(nets(record),15.25)
 }
 assert.equal(types.size,7)
});
test('Eski kayıtlar korunur, son paragraf denemesi puan hesabını değiştirmez',()=>{
 const [tr,mat]=denRecords([tyt,ayt],options);
 const legacy={tp:'TYT',d:'2026-11-01',r:{mat:{d:15,y:4},geo:{d:5,y:1}}};
 const [para]=denRecords([{...sample('TYT','tr',19,1,20),label:'Paragraf'}],{...options,kind:'para',date:'2026-12-22'});
 S.den=plain([legacy,tr,mat,para]);
 assert.deepEqual(plain(totals(legacy)),[20,5,95,'18,75']);
 assert.deepEqual(plain(lastDY(['tr'])),{d:32,y:5});
 assert.deepEqual(plain(lastDY(['amt','age'])),{d:19,y:3});
 assert.deepEqual(plain(lastDY(['mat','geo'])),{d:20,y:5});
 S.den.push({tp:'TYT',d:'2026-12-22',r:{'test:mat':{d:28,y:3}}});
 assert.deepEqual(plain(lastDY(['mat','geo'])),{d:28,y:3})
});
test('Giriş modülü uygulamadan önce yüklenir ve çevrimdışı sürümler eşleşir',()=>{
 const html=read('index.html'),sw=read('sw.js');
 for(const f of ['app.js','home.js','gelisim.js','deneme.js','deneme.css','deneme-ek.js','deneme-kart.js','deneme-ek.css']){
  const ref=html.match(new RegExp('["]('+f.replace('.','[.]')+'[?]v=[0-9]+)["]'))?.[1];
  assert.ok(ref&&sw.includes("'"+ref+"'"),f)
 }
 assert.ok(html.indexOf('src="deneme.js?')<html.indexOf('src="app.js?'))
});
test('Geçmişten seçilen deneme aynı kimlik, sıra ve zamanla güncellenir',()=>{
 const [first]=denRecords([tyt],options);
 const [last]=denRecords([tyt],{...options,now:options.now+1000});
 const entries=[first,last];first.extra='eski bilgi';
 const changes=denRecords([sample('TYT','tr',35,2)],{...options,name:'Düzeltilmiş',date:'2026-12-18',now:options.now+2000});
 const result=denReplace(entries,first,changes);
 assert.equal(entries.length,2);assert.equal(entries[0],result);assert.equal(entries[1],last);
 assert.equal(result.i,first.i);assert.equal(result.t,first.t);assert.equal(result.extra,'eski bilgi');
 assert.equal(result.d,'2026-12-18');assert.equal(result.ad,'Düzeltilmiş');
 assert.deepEqual(plain(totals(result)),[35,2,83,'34,5']);
 assert.equal(nets(first),30.75);assert.equal(nets(last),30.75)
});
test('İkili kayıt düzenlenirken eş oturumun verileri ve bağlantısı korunur',()=>{
 for(const i of [0,1]){
  const entries=denRecords([tyt,ayt],options),original=entries[i],other=entries[1-i];
  const wrong=denRecords([i?tyt:ayt],options);
  assert.equal(denReplace(entries,original,wrong),null);
  assert.equal(denReplace(entries,original,denRecords([tyt,ayt],options)),null);
  const update=denRecords([sample(original.tp,i?'amt':'tr',21,4)],{...options,now:options.now+50});
  const result=denReplace(entries,original,update);
  assert.equal(entries.length,2);assert.equal(entries[1-i],other);assert.equal(result.i,original.i);
  assert.equal(result.pair,other.pair);assert.equal(result.t,original.t);assert.equal(nets(result),20)
 }
});
test('Alanı kaydedilmemiş AYT için güncel profilden önce dersler dikkate alınır',()=>{
 for(const [id,profile,expected] of [['afz','s','y'],['at2','e','s'],['aso','y','s'],['amt','s','e']]){
  const old={tp:'AYT',r:{[id]:{d:1,y:2}}};
  assert.equal(denEditSetup(old,SUBJ,profile).track,expected)
 }
 const mixed={tp:'AYT',r:{aed:{d:10,y:0},'test:amt':{d:9,y:4}}};
 assert.equal(denEditSetup(mixed,SUBJ,'s').track,'e');
 assert.equal(denEditSetup({r:{kptr:{d:10,y:2}}},SUBJ,'e').base,'KPSS');
 assert.equal(denEditSetup({tp:'YDT',r:{ydt:{d:64,y:8}}},SUBJ,'e').base,'YDT')
});
test('Eski ders ayrıntıları ve grup toplamları bir kez doldurulur, iptal veriyi değiştirmez',()=>{
 const field=id=>({id,d:{value:''},y:{value:''},children:[]});
 const main=field('test:mat');main.children=[field('mat'),field('geo')];
 main.detail={hidden:true};
 main.toggle={setAttribute(k,v){this[k]=v}};
 const tr=field('tr'),science=field('test:fiz');
 const values={mat:{d:17,y:2},geo:{d:4,y:0},tr:{d:0,y:3},'test:fiz':{d:8,y:4}};
 const before=plain(values);
 denPrefill([main,tr,science],values);
 assert.equal(main.detail.hidden,false);assert.equal(main.toggle['aria-expanded'],'true');
 assert.equal(main.d.value,'');assert.equal(main.children[0].d.value,17);
 assert.equal(main.children[1].y.value,0);assert.equal(tr.d.value,0);assert.equal(tr.y.value,3);
 assert.equal(science.d.value,8);assert.equal(science.y.value,4);
 tr.d.value=22;main.children[0].d.value=4;assert.deepEqual(values,before)
});
test('Branş, paragraf, problem, dil bilgisi, geometri, konu ve özel denemelerde soru sayısı düzelir',()=>{
 for(const [kind,id,label] of [['branch','test:fiz','Fen Bilimleri'],['para','tr','Paragraf'],['problem','mat','Problemler'],['grammar','tr','Dil bilgisi'],['geo','age','Geometri'],['topic','tr','Türkçe'],['custom','custom','Mantık']]){
  const base=kind==='custom'?'':kind==='geo'?'AYT':'TYT',topic=kind==='topic'?'Sözcükte Anlam':'';
  const entries=denRecords([{...sample(base,id,9,1,10),label,topic}],{...options,kind});
  const original=entries[0];
  const changes=denRecords([{...sample(base,id,12,4,20),label,topic}],{...options,kind,now:options.now+25});
  const result=denReplace(entries,original,changes);
  assert.equal(result.tp,original.tp);assert.equal(result.i,original.i);assert.equal(result.kind,kind);
  assert.equal(result.topic,topic||undefined);assert.equal(result.base,base);
  assert.deepEqual(plain(totals(result)),[12,4,4,'11']);assert.equal(entries.length,1)
 }
});
test('Tür düzeltmesi eski türe ait alanları temizler',()=>{
 const entries=denRecords([{...sample('TYT','tr',12,3,15),label:'Türkçe',topic:'Paragraf'}],{...options,kind:'topic'});
 const edited=denReplace(entries,entries[0],denRecords([ayt],options));
 assert.equal(edited.track,'e');assert.equal(edited.tp,'AYT');
 for(const key of ['topic','kind','label','base'])assert.ok(!(key in edited))
});
test('Hatalı, silinmiş veya eşitlemede değişmiş kayıt yeniden eklenmez',()=>{
 const [original]=denRecords([tyt],options);
 const changes=denRecords([ayt],options);
 assert.equal(denReplace([],original,changes),null);
 const entries=[{...original,ad:'Diğer cihaz'}];
 assert.equal(denReplace(entries,original,changes),null);
 assert.equal(entries[0].ad,'Diğer cihaz');assert.equal(entries.length,1);
 assert.equal(denReplace(entries,entries[0],denRecords([{...tyt,invalid:[{}]}],options)),null);
 assert.equal(entries[0].ad,'Diğer cihaz');
 const sameAfterSync=[plain(original)];
 assert.equal(denReplace(sameAfterSync,original,changes).tp,'AYT');
 const old={tp:'TYT',d:'2026-12-19',r:tyt.r};
 const legacy=[old];assert.equal(denReplace(legacy,old,changes).tp,'AYT');assert.equal(legacy.length,1)
});

const {parts,parse,batch,grade,savePaper,mistakes,keepReasons,distribution}=denTools;
const paperStat=(base,p,a,k)=>{const paper={p,a,k};return {base,paper,...grade(paper),invalid:[]}};
const mini=parts('TYT','e',['tr',5,'Paragraf']);
const short=(a,k)=>({...paperStat('TYT',mini,a,k),label:'Paragraf'});
const paraOptions={...options,kind:'para'};
test('Toplu girişte tek cevap ve kısa listeler geçerlidir, boş veya hatalı listeler uygulanmaz',()=>{
 assert.equal(parse(' a, B -\nD. e ',6),'AB.D.E');
 assert.equal(parse('E',40),'E');
 assert.equal(parse('AA',3),'AA');
 for(const a of ['',' ,; ','B2','ABCD','ABCX','ABF'])assert.equal(parse(a,3),null);
 assert.throws(()=>grade({p:mini,a:'ABC',k:'ABCDE'}));
 assert.throws(()=>grade({p:mini,a:'ABFDE',k:'ABCDE'}))
});
test('Ayraçlar sayılmaz, nokta ve kısa çizgi birer boş soru ilerletir',()=>{
 const p=parts('TYT');
 const plan=batch(p,0,8,'a, b; -\n E .');
 assert.deepEqual(plain(plan),{answers:3,blanks:2,value:'AB.E.',endPart:0,last:12,range:'8–12. soru'});
 const one=batch(p,1,20,'D');
 assert.equal(one.range,'20. soru');assert.equal(one.endPart,1);
 const invalid=batch(p,0,1,'ax.B');
 assert.equal(invalid.answers,2);assert.equal(invalid.blanks,1);
 assert.ok(invalid.error);assert.equal(invalid.value,undefined)
});
test('Toplu giriş ders sınırlarını kitapçık sırasıyla geçer ve oturum sonunda durur',()=>{
 const p=parts('TYT');
 for(const [length,endPart,last] of [[40,0,40],[45,1,5],[60,1,20],[61,2,1],[120,3,20]]){
  const plan=batch(p,0,1,'A'.repeat(length));
  assert.deepEqual([plan.answers,plan.endPart,plan.last],[length,endPart,last])
 }
 assert.equal(batch(p,1,19,'AB.C').range,'Sosyal Bilimler 19 → Matematik 2');
 assert.equal(batch(parts('AYT','y'),0,40,'CE').range,'Matematik 40 → Fen Bilimleri 1');
 assert.equal(batch(parts('YDT'),0,1,'A'.repeat(80)).last,80);
 for(const [part,first,length] of [[0,0,4],[0,1.5,1],[0,41,1],[0,1,121],[3,19,3]]){
  const bad=batch(p,part,first,'C'.repeat(length));
  assert.ok(bad.error);assert.equal(bad.value,undefined)
 }
 assert.ok(batch(mini,0,4,'ABC').error)
});
test('Cevap anahtarı yoksa, eksikse veya yalnızca anahtar girilmişse net üretilmez',()=>{
 for(const stat of [short('AB..E','.....'),short('AB..E','A..DE'),short('.....','ABCDE')]){
  assert.equal(stat.pending,true);assert.equal(stat.net,null);
  assert.equal(Object.keys(stat.r).length,0);assert.equal(stat.wrong.length,0)
 }
});
test('Optik boşları puana katmaz, sıfır ve negatif neti korur',()=>{
 const score=short('A.CEE','ABCDE');
 assert.deepEqual([score.d,score.y,score.blank,score.net],[3,1,1,2.75]);
 assert.deepEqual(plain(score.wrong),[{id:'q3',name:'Paragraf',no:4,answer:'E',correct:'D'}]);
 assert.equal(short('AAAAA','ABCDE').net,0);
 assert.equal(short('B....','ABCDE').net,-.25)
});
test('TYT optiğinde test sırası, yerel soru numarası ve netler uyuşur',()=>{
 const p=parts('TYT');
 assert.deepEqual(plain(p.map(x=>x[0])),['tr','test:tar','test:mat','test:fiz']);
 const result=paperStat('TYT',p,'A'.repeat(40)+'B'+'A'.repeat(59)+'B'+'.'.repeat(19),'A'.repeat(120));
 const [e]=denRecords([result],options);
 assert.deepEqual(plain(mistakes(e).map(x=>[x.name,x.no])),[['Sosyal Bilimler',1],['Fen Bilimleri',1]]);
 assert.equal(nets(e),98.5);assert.equal(result.blank,19);
 assert.deepEqual(plain(totals(e)),[99,2,19,'98,5'])
});
test('AYT alanları doğru derslere dağılır, YDT ve KPSS uzunlukları korunur',()=>{
 for(const track of ['s','e','y']){
  const p=parts('AYT',track);
  const stat=paperStat('AYT',p,'A'.repeat(80),'A'.repeat(80));
  const [e]=denRecords([stat],{...options,track});
  assert.equal(nets(e),80);assert.equal(denEditSetup(e,SUBJ,'s').track,track);
  for(const [,n,,units] of p)if(units){
   assert.equal(units.reduce((s,x)=>s+x[1],0),n);
   for(const [sub,max] of units)assert.equal(e.r[sub].d,max)
  }
  S.den=[e];
  if(track==='y'){assert.equal(lastDY(['afz']).d,14);assert.equal(lastDY(['aby']).d,13)}
  else assert.equal(lastDY(['aed']).d,24)
 }
 for(const tp of ['YDT','KPSS']){
  const a='A'.repeat(denSize[tp]);assert.equal(paperStat(tp,parts(tp),a,a).net,denSize[tp])
 }
});
test('Anahtarsız form taslakta kalır, anahtarı tamamlanınca aynı kimlikle tek sonuca dönüşür',()=>{
 const state={den:[]};
 const drafts=denRecords([short('ABC..','.....')],paraOptions);
 const first=drafts[0];
 assert.equal(savePaper(state,null,drafts),true);assert.equal(state.den.length,0);
 assert.equal(state.denSheets[0].i,first.i);assert.equal(state.anTp,undefined);
 const edit=(k,now)=>denRecords([short('ABC..',k)],{...paraOptions,now,name:'Tekrar'});
 assert.equal(savePaper(state,first,edit('ABCD.',23)),true);
 assert.equal(savePaper(state,first,edit('ABCDE',24)),false);
 assert.equal(savePaper(state,state.denSheets[0],edit('ABCDE',25)),true);
 assert.equal(state.denSheets,undefined);assert.equal(state.den.length,1);
 const e=state.den[0];
 assert.equal(e.i,first.i);assert.equal(e.t,first.t);assert.equal(e.ad,'Tekrar');
 assert.equal(e.pending,undefined);assert.equal(state.anTp,e.tp);assert.equal(nets(e),3);
 assert.equal(savePaper(state,e,edit('.....',26)),false);
 assert.equal(savePaper(state,e,edit('AAACE',27)),true);
 assert.equal(nets(state.den[0]),.5);assert.equal(state.den.length,1)
});
test('İkili kayıtta puanlanmamış AYT ayrı saklanır, TYT etkilenmez',()=>{
 const state={den:[]};
 const a='A'.repeat(120),b='B'.repeat(80);
 const both=denRecords([paperStat('TYT',parts('TYT'),a,a),paperStat('AYT',parts('AYT','e'),b,'.'.repeat(80))],options);
 savePaper(state,null,both);assert.equal(state.den.length,1);assert.equal(state.anTp,'TYT');
 const original=state.denSheets[0];
 assert.equal(denEditSetup(original,SUBJ,'y').track,'e');
 const done=denRecords([paperStat('AYT',parts('AYT','e'),b,b)],options);
 assert.equal(savePaper(state,original,done),true);assert.equal(state.den.length,2);
 assert.equal(state.den[1].pair,state.den[0].pair);assert.equal(nets(state.den[0]),120);
 assert.equal(nets(state.den[1]),80)
});
test('Yanlış nedeni yalnızca aynı soru, aynı cevap ve aynı anahtar için korunur',()=>{
 const entries=denRecords([short('CCCCC','ABCDE')],paraOptions);
 const e=entries[0];e.why={q0:0,q1:1,q3:0,q4:2};
 assert.deepEqual(plain(distribution([e])),{wrong:4,assigned:4,bins:[2,1,1,0,0,0,0]});
 const changes=denRecords([short('ACCCE','ADCDE')],paraOptions);
 assert.deepEqual(plain(keepReasons(e,changes[0])),{q3:0});
 const result=denReplace(entries,e,changes);
 assert.deepEqual(plain(result.why),{q3:0});assert.equal(distribution([result]).assigned,1)
});
test('Elle girilen sonuçlarda azalan yanlış sayısı eski nedenleri sınırlar',()=>{
 const entries=denRecords([tyt],options);
 entries[0].why={'tr/0':0,'tr/3':1};
 const e=denReplace(entries,entries[0],denRecords([sample('TYT','tr',33,2)],options));
 assert.deepEqual(plain(e.why),{'tr/0':0});assert.equal(mistakes(e).length,2)
});
test('Özet sadece izinli alanları gösterir, hikâye ve gönderi çözünürlükleri sabittir',()=>{
 const labels=[];
 const ctx={measureText:s=>({width:s.length*15}),fillText:s=>labels.push(s)};
 for(const name of ['save','restore','fillRect','translate','scale','beginPath','ellipse','fill','stroke','rotate','arc','moveTo','lineTo'])ctx[name]=()=>{};
 const canvas={getContext:()=>ctx};
 const e={...denRecords([short('A.CEE','ABCDE')],paraOptions)[0],kind:'custom',tp:'Özel · Gizli',ad:'Kişisel başlık',label:'Gizli'};
 for(let i=0;i<denCard.themes.length;i++)for(const tall of [true,false]){
  labels.length=0;denCard.paint(canvas,e,i,tall,false);
  assert.equal(canvas.width,1080);assert.equal(canvas.height,tall?1920:1350);
  assert.ok(labels.includes('2,75'));assert.doesNotMatch(labels.join(' '),/Gizli|Kişisel|ABCDE|A\.CEE/);
  denCard.paint(canvas,e,i,tall,true);assert.ok(labels.includes(e.ad))
 }
});

// Arşivin gerçek düğme, filtre ve kaydırma işleyicilerini tarayıcısız çalıştır.
function archive(n,filter){
 const state={u:'test',den:Array.from({length:n},(_,i)=>({
  ad:'Deneme '+i,d:'2026-12-'+String(1+Math.floor(i/4)).padStart(2,'0'),t:i,
  tp:['TYT','AYT','TYT · Paragraf'][i%3],r:{tr:{d:20,y:2}}
 }))};
 state.den.push({pending:true,d:'2026-12-31',r:{}});
 const ui={S:state,filter,selected:[],closed:false};
 class Node{
  constructor(){this.children=[];this.scrollTop=0}
  setAttribute(k,v){this[k]=v}
  addEventListener(k,f){this[k]=f}
  append(...children){this.children.push(...children)}
  replaceChildren(...children){this.children=children}
  get childElementCount(){return this.children.length}
  focus(){ui.focused=this}
 }
 ui.document={createElement:()=>new Node()};
 ui.openSheet=build=>{ui.view=build(()=>{ui.closed=true})[0]};
 ui.entryDetail=e=>ui.selected.push(e);
 vm.runInNewContext([
  line('const h='),line('const nets='),part(read('deneme.js'),'function denPicker(','function openDen('),
  part(gx,'const block=','const link='),part(gx,'const typeOf=e=>','function gauge('),
  "const both='Hem TYT hem AYT',sessions=['TYT','AYT'],icon=()=>'',fmt=k=>k,denSize={TYT:120,AYT:80},sum=a=>a.reduce((n,v)=>n+v,0);",
  part(gx,'const historyTitles=','function historyCard('),
  'openRecords(filter);globalThis.refresh=()=>recordViews.get(view)(examEntries())'
 ].join('\n'),ui);
 const [,bar,scroll]=ui.view.children,[table,next]=scroll.children;
 const rows=()=>table.children.filter(e=>e.className==='gx-row');
 const move=(distance=0)=>{
  scroll.clientHeight=420;scroll.scrollHeight=rows().length*68+85;
  scroll.scrollTop=scroll.scrollHeight-scroll.clientHeight-distance;
  scroll.scroll()
 };
 const choose=t=>{const picker=bar.children[0].children[0];picker.value=t;picker.onchange()};
 return {ui,state,scroll,next,rows,move,choose,count:()=>bar.children[1].textContent}
}
test('Kayıtlar ilk 10 sonucu gösterir, aşağı kaydırıldıkça her türden sonuç bir kez eklenir',()=>{
 const {ui,state,rows,move,next,count}=archive(37);
 assert.equal(count(),'10 / 37 deneme');
 const first=rows()[0];
 move(150);assert.equal(rows().length,10);
 for(const n of [20,30,37,37]){
  move();assert.equal(rows().length,n);assert.equal(rows()[0],first);
  assert.equal(next.hidden,n===37)
 }
 for(const row of rows())row.click();
 assert.deepEqual(ui.selected,state.den.slice(0,37).reverse());
 assert.equal(ui.closed,false);
 assert.equal(state.den[0].ad,'Deneme 0')
});
test('Boş, kısa ve tam sayfalarda fazladan kayıt oluşmaz, düğmeyle de ilerlenir',()=>{
 for(const n of [0,1,9,10,11,20,21]){
  const {ui,rows,next}=archive(n);
  assert.equal(rows().length,Math.min(n,10));assert.equal(next.hidden,n<=10);
  for(let i=10;i<n;i+=10){
   next.click();assert.equal(rows().length,Math.min(n,i+10));assert.equal(ui.focused,rows()[i])
  }
  assert.equal(next.hidden,true)
 }
});
test('Tür değişimi ilk sayfaya döner, düzenleme ve silme sonrasında açık arşiv güncellenir',()=>{
 const {ui,state,rows,scroll,move,choose,count}=archive(48,'Hem TYT hem AYT');
 assert.equal(count(),'10 / 32 deneme');
 move();choose('TYT · Paragraf');assert.equal(scroll.scrollTop,0);
 assert.equal(count(),'10 / 16 deneme');
 move();assert.equal(rows().length,16);
 for(const row of rows())row.click();
 assert.ok(ui.selected.every(e=>e.tp==='TYT · Paragraf'));
 choose('Tüm türler');move();
 const top=scroll.scrollTop;
 state.den[47]={...state.den[47],ad:'Güncel'};
 ui.refresh();assert.equal(scroll.scrollTop,top);assert.equal(rows().length,20);
 assert.equal(rows()[0].children[0].children[0].textContent,'Güncel');
 state.den.splice(47,1);ui.refresh();
 assert.equal(count(),'20 / 47 deneme');
 state.u='diğer';ui.refresh();assert.equal(ui.closed,true)
});

function periodModel(days){
 return vm.runInNewContext([
  line('const ymd='),line('const addD='),part(gx,'const sum=','const amount='),
  part(gx,'function studyPeriod(','function drawStudy('),
  '({studyPeriod,addD})'
 ].join('\n'),{S:{days}})
}
test('Çalışma dönemleri bugünü içerir, önceki eşit dönemle çakışmaz ve grafikte süre kaybolmaz',()=>{
 const end='2026-01-01';
 for(const n of [7,14,30,60,120,180,360]){
  const days={}, {studyPeriod,addD}=periodModel(days);
  for(const i of [0,n-1,n,2*n-1,2*n])days[addD(end,-i)]=i+1;
  const p=studyPeriod(end,n);
  assert.equal(p.keys.length,n);assert.equal(p.keys.at(-1),end);
  assert.equal(p.total,n+1);assert.equal(p.was,3*n+1);
  assert.ok(p.labels.length<=30);
  assert.equal(p.current.reduce((a,b)=>a+b),p.total);
  assert.equal(p.previous.reduce((a,b)=>a+b),p.was)
 }
});
test('Tüm zamanlar ilk çalışmadan başlar, boş günleri sayar ve gelecek kayıtları dışarıda bırakır',()=>{
 const days={'2022-12-01':0,'2026-03-02':500};
 const {studyPeriod}=periodModel(days),end='2026-03-01';
 const empty=studyPeriod(end,0);
 assert.equal(empty.total,0);assert.equal(empty.keys.length,1);
 days['2024-02-29']=60;days[end]=120;
 const p=studyPeriod(end,0);
 assert.equal(p.keys.length,732);assert.equal(p.total,180);
 assert.equal(p.previous.length,0);assert.equal(p.labels[0],'2024-02-29');
 assert.equal(p.ends.at(-1),end);assert.equal(p.current.reduce((a,b)=>a+b),180)
});
