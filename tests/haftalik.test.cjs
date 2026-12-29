const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const read = name => fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const script = read('haftalik.js');
function logic(){
  const ctx = {SUBJ:[{g:'TYT',n:'Türkçe',id:'tr'},{g:'TYT',n:'Matematik',id:'mat'}]};
  const from = (a,b)=>script.slice(script.indexOf(a),script.indexOf(b,script.indexOf(a)));
  vm.runInNewContext(from('const days=','function paintHero()')+
    from('function conflict(','function daySelector(')+
    'this.api={activeCalendar,decodeAll,encodeAll,summary,lessonTime,firstFree,conflict,monday,add,set(w,list){week=w;all=list}}',ctx);
  return ctx.api
}
const monday='2026-12-28',next='2027-01-04';
const hp={v:2,a:7,b:23,c:[
  {i:'a',d:1,s:'tr',tp:'Paragraf',h:9,n:2,u:90},
  {i:'b',d:1,s:'x:mola',h:10.5,n:1,u:15},
  {i:'c',d:1,s:'x:tekrar',ds:'mat',h:11,n:1},
  {i:'d',d:1,s:'x:diger',nm:'Yemek',count:false,h:12,n:1}
]};
test('Mevcut hp.v2 kayıtları, ders bağı ve dakika hassasiyeti korunur',()=>{
 const a=logic(),h=a.activeCalendar(hp,monday),rows=a.decodeAll(h);
 assert.equal(a.monday('2027-01-03'),monday);
 assert.equal(rows[0].date,'2026-12-29');
 assert.equal(rows[0].end,630);
 assert.deepEqual(JSON.parse(JSON.stringify(a.encodeAll(h,rows).c)),hp.c);
 assert.equal(a.lessonTime(rows),150);
 a.set(monday,rows);
 assert.equal(a.firstFree(['2026-12-29'],540,15),645);
 assert.equal(a.firstFree(['2026-12-29'],540,30),780);
});
test('Yalnızca tamamlanan dersler sayılır, notlar ve soru sayısı saklanır',()=>{
 const a=logic(),h=a.activeCalendar(hp,monday),rows=a.decodeAll(h);
 a.set(monday,rows);
 assert.equal(a.summary().n,2);assert.equal(a.summary().percent,0);
 Object.assign(rows[0],{status:'done',note:'Tekrar et',q:30});rows[2].status='skipped';
 assert.equal(a.summary().percent,50);
 let saved=a.decodeAll(a.encodeAll(h,rows));
 assert.equal(saved[0].q,30);assert.equal(saved[0].note,'Tekrar et');
 assert.equal(saved[2].status,'skipped');
 rows[2].status='done';assert.equal(a.summary().percent,100);
 a.set(monday,[]);assert.equal(a.summary().percent,0);
});
test('Hafta değişince eski işaretler ve notlar eski tarihte kalır',()=>{
 const a=logic(),h=a.activeCalendar(hp,monday),rows=a.decodeAll(h);
 rows[0].note='Not';rows[0].status='done';
 const old=a.encodeAll(h,rows),rolled=a.activeCalendar(old,next);
 assert.equal(rolled.c.length,4);
 assert.equal(rolled.c[0].result,undefined);assert.equal(rolled.c[0].note,undefined);
 assert.equal(rolled.otherWeeks[monday][0].result,'done');
 const copied={...rows[0],id:'e',date:next,note:'',status:''};
 const planned=a.encodeAll(old,[...rows,copied]);
 assert.equal(planned.c.length,4);assert.equal(planned.otherWeeks[next].length,1);
 const current=a.activeCalendar(planned,next);
 assert.equal(current.c.length,1);assert.equal(current.c[0].i,'e');
 assert.equal(current.otherWeeks[monday][0].note,'Not');
 assert.equal(a.decodeAll(current).length,5)
});
test('Tüm istemci girişleri aynı önbellek sürümlerini kullanır',()=>{
 const page=read('index.html'),sw=read('sw.js');
 for(const name of ['haftalik.js','haftalik.css','haftalik-pano.css']){
  const token=sw.match(new RegExp(name.replace('.','\\.')+'\\?v=\\d+'))[0];
  assert.ok((name==='haftalik-pano.css'?script:page).includes(token));
  assert.ok(read(name).length);
 }
 assert.ok(!script.includes('studora.hafta.onizleme'));
 assert.ok(!script.includes('function seed('));
});
