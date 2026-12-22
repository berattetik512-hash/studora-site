/* node --test tests/air-timer.test.cjs */
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const adapter=fs.readFileSync(path.join(__dirname,'../air/connect.js'),'utf8');

function setup(){
  const S={run:100,t0:100,airLive:{id:'IST-FCO-1',at:200,timerStart:100,started:true}};
  const calls=[],events={};
  let prompt=null,user='alice';
  const window={
    studoraFlightRoom:{},StudoraAir:{control:(...args)=>calls.push(args),detach:id=>calls.push(['detach',id])},
    addEventListener:(key,fn)=>{events[key]=fn}
  };
  const node={firstChild:{style:{}},style:{},closest:()=>node,before(){},after(){},append(){},addEventListener(){}};
  const $=s=>s==='#air-timer-end'?prompt:node;
  const h=(tag,props,children)=>({...node,...props,children});
  function openSheet(build){
    assert.equal(prompt,null);
    const close=()=>{prompt=null};
    prompt=build(close);return close
  }
  vm.runInNewContext(adapter,{S,window,h,$,openSheet,me:()=>user,dec:x=>x,document:node,setInterval(){}});
  function click(id='tgo'){
    let blocked=false;
    events.click({target:{closest:()=>({id})},preventDefault(){},stopImmediatePropagation(){blocked=true}});
    return blocked
  }
  return {S,calls,click,get prompt(){return prompt},switchUser(){user='bob'},
    confirm(){prompt[0].children[1].onclick()},onlyTimer(){prompt[0].children[2].onclick()},cancel(){prompt[1].children.onclick()},
    land(){delete S.airLive;events['studora-air-book']()}}
}

test('Uçuş yoksa sayaç kendi Bitir işlemini sürdürür',()=>{
  const t=setup();delete t.S.airLive;
  assert.equal(t.click(),false);assert.equal(t.prompt,null);assert.deepEqual(t.calls,[])
});
test('Bitir önce onay ister, çift tıklama ikinci pencere açmaz, Vazgeç uçuşu korur',()=>{
  const t=setup(),before=structuredClone(t.S);
  assert.equal(t.click(),true);t.click();
  assert.equal(t.prompt[0].children[0].children[0].text,'Sayacı bitir');
  t.cancel();assert.deepEqual(t.S,before);assert.deepEqual(t.calls,[]);
  t.click();t.confirm();assert.deepEqual(t.calls,[['IST-FCO-1',true,false]])
});
test('Duraklat ve devam için onay gerekmez, duraklatılmış uçuşu bitirmek için gerekir',()=>{
  const t=setup();t.click('tpz');t.S.airLive.pauseAt=300;t.click('tpz');
  assert.equal(t.prompt,null);assert.deepEqual(t.calls,[['IST-FCO-1',false,false],['IST-FCO-1',false,true]]);
  t.click();assert.equal(t.calls.length,2);t.confirm();assert.deepEqual(t.calls[2],['IST-FCO-1',true,true])
});
test('Beklerken değişen hesap, uçuş veya sayaç eski onayla bitirilemez',()=>{
  for(const change of [t=>t.switchUser(),t=>t.S.airLive.id='new',t=>t.S.t0=t.S.airLive.timerStart=500]){
    const t=setup();t.click();change(t);t.confirm();assert.deepEqual(t.calls,[])
  }
});
test('Yalnızca sayacı kapat uçuşu bitirmez; sayacı kapatılmış uçuş ana ekrandaki sayaca karışmaz',()=>{
  const t=setup();t.click();
  assert.equal(t.prompt[0].children[2].text,'Yalnızca sayacı kapat');
  t.onlyTimer();assert.deepEqual(t.calls,[['detach','IST-FCO-1']]);
  t.S.airLive.detached=true;
  assert.equal(t.click(),false);assert.equal(t.click('tpz'),false);assert.equal(t.prompt,null);assert.equal(t.calls.length,1)
});
test('İniş gerçekleşince bekleyen onay kapanır',()=>{
  const t=setup();t.click();assert.ok(t.prompt);t.land();assert.equal(t.prompt,null);assert.deepEqual(t.calls,[])
});
