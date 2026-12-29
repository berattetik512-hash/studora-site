const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const read=f=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const app=read('app.js'),ctx={};
ctx.window=ctx;
vm.runInNewContext(read('dagilim.js'),ctx);
const {QY,QY_YEARS:years,qdGet,qdSummary,qdCounts}=ctx;
const subjects=vm.runInNewContext(app.slice(app.indexOf('const D=(g,id,'),app.indexOf('];',app.indexOf('const SUBJ=['))+2)+';SUBJ');
const sub=id=>subjects.find(d=>d.id===id);
const list=id=>sub(id).t.map((name,i)=>({group:qdGet(sub(id),name,i)}));
const sum=ns=>ns.reduce((s,n)=>s+(n??0),0);
const sections=[
  ['tr',40],['mat geo',40],['tar',5],['cog',5],['fel',5],['din',5],['fiz',7],['kim',7],['biy',6],
  ['amt age',40],['afz',14],['akm',13],['aby',13],['aed',24],['at1 at2',21],['ac1 ac2',17],['afe amn aps aso',12],['adi',6]
];

test('Her TYT ve AYT konusu geçerli, aynı konu farklı başlıklara yazılmıyor',()=>{
  assert.deepEqual(Object.keys(QY).sort(),Array.from(subjects.filter(d=>/^(TYT|AYT)$/.test(d.g)),s=>s.id).sort());
  assert.deepEqual(Array.from(years),[2026,2025,2024,2023,2022,2021,2020,2019,2018]);
  for(const [id,rows] of Object.entries(QY)){
    const seen=new Map();
    for(const [name,ns,ids] of rows){
      assert.equal(ns.length,years.length,name);
      assert.ok(ns.every(n=>Number.isInteger(n)&&n>=0),name);
      assert.equal(new Set(ids).size,ids.length);
      for(const i of ids){
        assert.ok(sub(id).b[i],id+' '+name);
        if(seen.has(i))assert.equal(seen.get(i),ids.join(),id+' '+name);
        seen.set(i,ids.join());
      }
    }
    assert.equal(qdGet(sub(id),'Kendi konum'),null);
    assert.equal(qdGet(sub(id),sub(id).b[0],sub(id).b.length),null);
  }
  assert.equal(qdSummary(sub('kptr')),null);
  assert.equal(qdSummary(sub('ydt')),null);
});

test('Dokuz yılda her liste ve döküm yalnızca kendi soru toplamına ulaşır',()=>{
  const farklar=[];
  for(const [names,total] of sections){
    const ids=names.split(' ');
    years.forEach((year,j)=>{
      const label=names+' '+year;
      const tables=[...new Set(ids.map(id=>qdSummary(sub(id),j)))];
      assert.equal(sum(tables.map(a=>a.total)),total,label);
      let expected=0;
      for(const a of tables){
        if(a.conflict||a.missing)farklar.push([label,a.conflict?'tutarsız':a.missing]);
        assert.equal(sum(a.items.map(r=>r.n)),a.conflict?0:a.total,label);
        expected+=sum(a.items.filter(r=>!r.extra).map(r=>r.n));
      }
      for(const order of [l=>l,l=>l.reverse(),l=>l.sort((x,y)=>(y.group?.ys[j]||0)-(x.group?.ys[j]||0))]){
        const rendered=ids.flatMap(id=>qdCounts(order(list(id)),j));
        assert.equal(sum(rendered),expected,label);
      }
    });
  }
  assert.deepEqual(farklar,[['kim 2025',1],['aed 2025',3],['aed 2019',1],['ac1 ac2 2023',1],['adi 2021','tutarsız']]);
});

test('2026 Türkçe 40 soru, ortak sayı filtrede yalnızca ilk görünür satırda',()=>{
  const tr=list('tr');
  assert.deepEqual(Array.from(qdCounts(tr,0)),[3,null,null,3,27,0,2,2,3,null,null,null,null,null,0]);
  assert.deepEqual(Array.from(qdCounts(tr.slice(9,14),0)),[3,null,null,null,null]);
  assert.equal(tr[8].group.lab,'Dil Bilgisi');
  assert.equal(tr[4].group.ys[1],26);
  assert.equal(sum(qdCounts(list('geo').slice(1,10),0)),4);
  assert.equal(sum(qdCounts(list('ac2').slice(8),2)),4);
  assert.equal(qdGet(sub('adi'),sub('adi').b[2]).ys[5],null);
  assert.equal(qdSummary(sub('adi'),0).items.find(x=>x.extra&&x.n===1).lab,'Allah, İnsan İlişkisi');
});

test('Yeni dağılım dosyaları çevrimdışı kabukta da aynı sürümde',()=>{
  for(const f of ['dagilim.js','konular.js','soru.js','konular.css']){
    const url=read('index.html').split('"').find(x=>x.startsWith(f+'?v='));
    assert.ok(url&&read('sw.js').includes("'"+url+"'"),f);
  }
});
