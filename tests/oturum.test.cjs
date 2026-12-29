const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const read=file=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',file),'utf8');
const turn=()=>new Promise(resolve=>setImmediate(resolve));

test('Eski kayıtta eksik ad oturumdan gelir, kayıtlı ad ve çalışma geçmişi korunur',()=>{
  const app=read('app.js');
  const full=vm.runInNewContext(app.slice(app.indexOf('const full=d=>'),app.indexOf('let onbAcilis'))+';full',{
    StudoraNames:{baseName:()=> 'çağla'},me:()=>'-e7a-11fla',csSync(){},applyCt(){},migTopics(){},compactLog(){}
  });
  for(const u of [null,undefined,'  ',3])assert.equal(full({u}).u,'çağla');
  const log=[{m:101}];assert.equal(full({u:'Ali',log}).u,'Ali');assert.equal(full({log}).log,log)
});

test('Mesajlar oturumdan önce açılınca boş profil yoluna istek atmaz',async()=>{
  const jobs=[],reads=[],on=(_,fn)=>jobs.push(fn);
  const ctx={window:{},document:{addEventListener(){}},FR:{},location:{hash:'#mesajlar'},me:()=>'',addEventListener:on,
    setTimeout:fn=>jobs.push(fn),db:{collection:()=>({doc:id=>reads.push(id)})}};
  vm.runInNewContext(read('mesaj.js'),ctx);
  for(const fn of jobs)await fn();
  assert.deepEqual(reads,[])
});

test('Seri sorgusu çevrimdışıyken bekler, zaman aşımında sık tekrarlanmaz ve başka oturuma yazmaz',async()=>{
  const listeners={},saved=[],FR={un:[],links:[{ok:true,users:['a','b']}],msgs:{b:[{from:'b',t:Date.now()}]}};
  let calls=0,finish;
  const q={collection(){return this},orderBy(){return this},limit(){return this},get(){
    if(++calls===1)return Promise.reject(Object.assign(Error(),{code:'deadline-exceeded'}));
    return new Promise(r=>finish=r)
  }};
  const ctx={window:{},FR,link:()=>q,me:()=> 'a',ms:Number,cget:()=>'',cset:(...args)=>saved.push(args),
    setInterval(){},setTimeout(){},document:{addEventListener(){}},navigator:{onLine:false},
    addEventListener:(k,v)=>listeners[k]=v,location:{hash:'#mesajlar'},frDraw:()=>ctx.streakFor('b')};
  vm.runInNewContext(read('seri.js'),ctx);
  ctx.streakFor('b');assert.equal(calls,0);
  ctx.navigator.onLine=true;listeners.online();await turn();ctx.streakFor('b');assert.equal(calls,1);
  listeners.online();assert.equal(calls,2);FR.un=[];finish({empty:true});await turn();assert.deepEqual(saved,[])
});

test('Yayınlanan dosya sürümleri çevrimdışı önbellekle uyumlu',()=>{
  const html=read('index.html'),sw=read('sw.js');
  for(const name of ['app','mesaj','friends','bahce','seri','tfloat','tpip','vadi']){
    const path=html.match(new RegExp('"('+name+'\\.js\\?v=\\d+)"'))[1];
    assert.ok(sw.includes("'"+path+"'"),path)
  }
});
