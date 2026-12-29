const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const source=require('node:fs').readFileSync(require('node:path').join(__dirname,'..','dial.js'),'utf8');

function setup(){
  const S={run:1000,t0:1000,tgSession:1000,tgBase:0,tgt:25},pomo={checked:false};
  const el={classList:{toggle(){}}};
  let ms=0,hits=0;
  const ctx={window:{},S,$:s=>s==='#pomo'?pomo:null,runMs:()=>ms,stx:(e,t)=>e.textContent=t,save(){}};
  vm.runInNewContext(source,ctx);
  const d=ctx.window.StudoraDial;
  return {S,pomo,d,get hits(){return hits},at(n){
    ms=n;el.textContent='';d.tick(el,()=>hits++);return el.textContent
  }}
}
test('Sıfırdan sonra çalışmaya devam eder ve bitişi bir kez bildirir',()=>{
  const t=setup();
  assert.equal(t.at(0),'25:00');
  assert.equal(t.at(1499999),'00:01');
  assert.equal(t.hits,0);
  assert.equal(t.at(1500000),'00:00');
  assert.equal(t.at(1500999),'00:00');
  assert.equal(t.at(1501000),'+00:01');
  assert.equal(t.at(5101000),'+1:00:01');
  assert.equal(t.hits,1);
  assert.equal(t.S.run,1000)
});
test('Çalışmanın ortasında ayarlanan süre önceki dakikaları tüketmez',()=>{
  const t=setup();
  t.S.tgBase=243515;t.S.tgt=90;
  assert.equal(t.at(243515),'1:30:00');
  t.S.run+=300000;
  assert.equal(t.at(303515),'1:29:00');
  t.d.clear();assert.equal(t.d.active(),false);
  assert.equal(t.S.run,301000);
  assert.equal(t.at(303515),'')
});
test('Mola ve Pomodoro saatine dokunmaz, eski hedef yeni oturuma taşınmaz',()=>{
  const t=setup();
  t.S.brk=1;assert.equal(t.at(1500000),'');
  t.S.brk=0;t.S.airLive={rest:{}};assert.equal(t.at(1500000),'');
  delete t.S.airLive;t.pomo.checked=true;assert.equal(t.at(1500000),'');
  t.pomo.checked=false;t.S.t0=5000;assert.equal(t.at(1500000),'');
  assert.equal(t.hits,0)
});
