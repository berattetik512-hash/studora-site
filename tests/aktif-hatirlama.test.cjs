/* node --test tests/aktif-hatirlama.test.cjs */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const window={};
vm.runInNewContext(read('cevap.js'),{window});
const src=read('flashcard.js');
const start=src.indexOf('const keyText='),end=src.indexOf('function openSet(s)',start);
assert.ok(start>=0&&end>start);
const {recallCorrect,advanceRecall,recallBatchSize}=vm.runInNewContext(
  src.slice(start,end)+'\n({recallCorrect,advanceRecall,recallBatchSize})',{cevapDenetle:window.cevapDenetle}
);
const runFor=ids=>({ids,queue:ids.map(i=>({i,miss:0,hits:0,goal:3})),res:[]});

test('Türkçe kısa cevaplarda harf büyüklüğü ve boşluklar',()=>{
  for(const [got,expected] of [[' x ','X'],['ALTIN','Altın'],['İSTEK','istek'],['  GÜMÜŞ ','Gümüş'],['Gelecek  zaman','Gelecek zaman']]){
    assert.ok(recallCorrect(got,expected,'',[]));
  }
});
test('Kısmi cevap, farklı simge, işaret, tarih ve diğer kartın yanıtı kabul edilmez',()=>{
  for(const [got,expected] of [['','K'],[' ','  '],['Na','N'],['K','Ca'],['Sody','Sodyum'],['1452','1453'],['3','-3'],['x²','x³'],['Co','CO'],['Potasyum','Sodyum']]){
    assert.equal(recallCorrect(got,expected,'',['Co','Potasyum']),false);
  }
  assert.ok(recallCorrect('Co','Co','',['CO']));
  assert.ok(recallCorrect('su-la','su-la (sulamak) isim+ fiil','isimden fiil yapım eki tanımı',[]));
});
test('Yeni kartlar üç kez hatırlanır ve kart başına tek sonuç oluşur',()=>{
  for(let n=1;n<=5;n++){
    const run=runFor([8,5,2,0,7].slice(0,n)),asked=[];
    for(let i=0;i<n*3;i++){
      const id=run.queue[0].i;
      if(n>1)assert.notEqual(id,asked[asked.length-1]);
      asked.push(id);
      advanceRecall(run,'d');
    }
    assert.equal(run.queue.length,0);
    assert.equal(run.res.length,n);
    for(const id of run.ids){
      assert.equal(asked.filter(k=>k===id).length,3);
      assert.equal(run.res.filter(k=>k.i===id).length,1);
    }
  }
});
test('Yanlış veya açılan cevap başarı sayılmaz ve iki kart sonra tekrar gelir',()=>{
  for(const grade of ['y','b']){
    const run=runFor([0,1,2,3,4]);
    advanceRecall(run,grade);
    assert.equal(run.res.length,0);
    assert.equal(run.queue[2].i,0);
    advanceRecall(run,'d');advanceRecall(run,'d');
    assert.equal(run.queue[0].i,0);
    assert.equal(run.queue[0].hits,0);
    assert.equal(run.queue[0].miss,1);
  }
});
test('Planlı tekrar bir doğruyla biter, unutulan kart üç başarıyla yeniden çalışılır',()=>{
  const run=runFor([0,1]);
  for(const row of run.queue)row.goal=1;
  advanceRecall(run,'d');
  assert.equal(run.res[0].i,0);
  advanceRecall(run,'y');
  assert.equal(run.queue[0].goal,3);
  for(let i=0;i<3;i++)advanceRecall(run,'d');
  assert.equal(run.res.length,2);
  assert.equal(run.res[1].miss,1);
});
test('Ertelenen kart öğrenildi sayılmaz',()=>{
  const run=runFor([4,6]);
  advanceRecall(run,'b',true);
  assert.equal(run.res[0].k,'b');
  assert.deepEqual(run.queue.map(r=>r.i),[6]);
});
test('Çok kartlı setlerde son grupta tek kart kalmaz',()=>{
  for(let n=2;n<=150;n++){
    let count=n;
    while(count>0){
      const size=recallBatchSize(count);
      assert.ok(size>=2&&size<=5&&size<=count);
      count-=size;
    }
  }
});
