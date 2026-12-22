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
 read('deneme.js'),part(app,'const D=(g,id,n,t,k)','let auth=null'),line('const denTypes='),line('const nets='),
 part(home,'function lastDY(','const fmN='),part(gx,'const typeOf=e=>','function gauge('),
 'const sum=a=>a.reduce((n,v)=>n+v,0);',
 '({denEditSetup,denPrefill,denReplace,denSessions,denPair,denDraft,denTypes,denRecords,denGroupError,denCounts,denGroups,denSize,denLimits,denSections,SUBJ,nets,lastDY,totals})'
].join('\n'),{S});
const {denEditSetup,denPrefill,denReplace,denSessions,denPair,denDraft,denTypes,denRecords,denGroupError,denCounts,denGroups,denSize,denLimits,denSections,SUBJ,nets,lastDY,totals}=model;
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
 for(const f of ['app.js','home.js','gelisim.js','deneme.js','deneme.css']){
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
