const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const read = path => readFileSync(join(__dirname, '..', path), 'utf8');

function session() {
  const watchers = new Map(), pages = [], events = new EventTarget();
  const stored = {akis:[{id:'cached',uid:'veli',createdAt:10}]};
  const ctx = vm.createContext({
    Event, CustomEvent, navigator:{onLine:true}, setTimeout:()=>1, clearTimeout(){},
    addEventListener:events.addEventListener.bind(events), dispatchEvent:events.dispatchEvent.bind(events),
    DEPO:{al:k=>stored[k],koy:(k,v)=>{stored[k]=v}}, me:()=> 'ali', ms:Number,
    FR:{blk:{},blkBy:{},un:[]}, frDraw(){}, drawFeed(){}, iskelet(){}, $:()=>({replaceChildren(){}}),
    onde(){}, T:p=>p,
    db:{collection:name=>({
      where(field,op,user){
        assert.equal(name,'blocks');assert.equal(op,'==');assert.equal(user,'ali');
        return {onSnapshot(opts,next){assert.ok(opts.includeMetadataChanges);watchers.set(field,next);return ()=>watchers.delete(field)}};
      },
      orderBy(){assert.equal(name,'posts');return this},
      startAfter(doc){this.after=doc.id;return this},
      endAt(doc){this.end=doc.id;return this},
      limit(n){assert.equal(n,5);return this},
      onSnapshot(opts,next){const page={next,after:this.after,end:this.end};pages.push(page);return ()=>{page.stopped=true}}
    })}
  });
  const run=src=>vm.runInContext(src,ctx);
  const friends=read('friends.js'), social=read('social.js');
  run(friends.slice(friends.indexOf('const akisGorunur='),friends.indexOf('/* dinleyiciler */')));
  run(social.slice(0,social.indexOf('async function publishPost')));
  run('engelleriDinle();loadFeed()');
  const blocks=(field,names,fromCache=false)=>watchers.get(field)({
    metadata:{fromCache},docs:names.map(n=>({data:()=>field==='from'?{from:'ali',to:n}:{from:n,to:'ali'}}))
  });
  const snapshot=(index,items)=>pages[index].next({
    size:items.length,metadata:{fromCache:false},
    docs:items.map(([n,uid])=>({id:String(n),data:()=>({uid,createdAt:n})}))
  });
  return {run,pages,blocks,snapshot,stored,ids:()=>Array.from(run('feedItems.map(p=>p.id)'))};
}

test('Boş yerel engel sorgusu kayıtlı gönderiyi açmaz, iki yönde de engel ve kaldırma anlık uygulanır',()=>{
  const {blocks,snapshot,ids}=session();
  blocks('from',[],true);blocks('to',[]);
  assert.deepEqual(ids(),[]);
  blocks('from',['veli']);
  assert.deepEqual(ids(),[]);
  snapshot(0,[[3,'veli'],[2,'can'],[1,'efe']]);
  assert.deepEqual(ids(),['2','1']);
  blocks('to',['can']);
  assert.deepEqual(ids(),['1']);
  blocks('from',[]);
  assert.deepEqual(ids(),['3','1']);
  blocks('to',[]);
  assert.deepEqual(ids(),['3','2','1']);
});

test('İlk sayfa tamamen gizlense de sonraki sayfa gelir, eski gönderinin silinmesi tüm listeye yansır',()=>{
  const {blocks,snapshot,ids,pages,run,stored}=session();
  blocks('from',['veli']);blocks('to',[]);
  snapshot(0,[9,8,7,6,5].map(i=>[i,'veli']));
  assert.equal(pages[1].after,'5');
  snapshot(1,[[4,'can'],[3,'efe']]);
  assert.deepEqual(ids(),['4','3']);
  snapshot(1,[[3,'efe']]);
  assert.deepEqual(ids(),['3']);
  stored.akis=[{id:'3',uid:'efe'}];
  run("dispatchEvent(new CustomEvent('post-gone',{detail:'3'}))");
  snapshot(1,[[3,'efe']]); // Silinmeden önce yola çıkan eski bir yanıt.
  assert.deepEqual(ids(),[]);
  assert.equal(stored.akis.length,0);
  run('feedUn()');
  assert.ok(pages.every(page=>page.stopped));
});

test('Yeni paylaşım gelince iki sayfa arasında kalan gönderi de canlı dinlenir',()=>{
  const {blocks,snapshot,ids,pages}=session();
  blocks('from',[]);blocks('to',[]);
  const posts=(...numbers)=>numbers.map(i=>[i,'can']);
  snapshot(0,posts(7,6,5,4,3));snapshot(1,posts(2,1));
  snapshot(0,posts(8,7,6,5,4));
  assert.ok(pages[0].stopped);
  assert.equal(pages[2].end,'3');
  snapshot(2,posts(8,7,6,5,4,3));
  assert.deepEqual(ids(),['8','7','6','5','4','3','2','1']);
  snapshot(2,posts(8,7,6,5,4));
  assert.deepEqual(ids(),['8','7','6','5','4','2','1']);
});

test('Vadi ana ekranda ilk kareden itibaren hazır, gündüz ve gece görselleri çevrimdışı kabukta',()=>{
  const html=read('index.html'),sw=read('sw.js'),css=read('anasayfa-mobil.css');
  assert.match(html,/<header id="an-hero" class="vadi">/);
  for(const dir of ['vadi','vadi-tel'])for(const light of ['gun','gece']){
    const url='img/'+dir+'/'+light+'.webp?v=1';
    assert.ok(css.includes(url)&&sw.includes(url));
    assert.equal(read(url.split('?')[0]).slice(0,4),'RIFF');
  }
  for(const path of ['akis.js','akis.css','koruma.js','friends.js','extra.js','social.js','chat.js','profile.js','vadi.js','anasayfa-mobil.css','anasayfa-mobil.js']){
    const url=html.match(new RegExp(path.replace('.','\\.')+'\\?v=\\d+'))[0];
    assert.ok(sw.includes("'"+url+"'"),url);
  }
});
