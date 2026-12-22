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
 '({denSessions,denPair,denDraft,denTypes,denRecords,denGroupError,denCounts,denGroups,denSize,denLimits,denSections,SUBJ,nets,lastDY,totals})'
].join('\n'),{S});
const {denSessions,denPair,denDraft,denTypes,denRecords,denGroupError,denCounts,denGroups,denSize,denLimits,denSections,SUBJ,nets,lastDY,totals}=model;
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
