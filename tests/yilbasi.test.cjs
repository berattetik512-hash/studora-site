const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const read = path => readFileSync(join(__dirname, '..', path), 'utf8');
const app = read('app.js'), home = read('home.js'), wrapped = read('wrapped.js');
const line = (code, prefix) => code.split('\n').find(row => row.startsWith(prefix));

// Uygulamanın gerçek takvim ve hesaplama işlevlerini tarayıcı arayüzü olmadan çalıştır.
function session(iso, S = {}) {
  const epoch = Date.parse(iso + '+03:00');
  class Clock extends Date {
    constructor(...args) { super(...(args.length ? args : [epoch])); }
    static now() { return epoch; }
  }
  const ctx = vm.createContext({
    S, Date: Clock, DAY: 86400000, location: {search: ''}, SUBJ: [{id:'mat', n:'Matematik', t:['Sayılar']}],
    me: () => 'self', FR: {prof:{self:{name:'Ece Yılmaz'}, other:{name:'Başka Kişi'}}},
    friends: () => { throw new Error('Arkadaş verisi gerekmiyor'); }
  });
  ctx.window = ctx;
  vm.runInContext([
    ...['const ymd=', 'const today=', 'const addD=', 'const tname=', 'function streakCalc(', 'function streak('].map(prefix => line(app,prefix)),
    line(read('soru.js'),'window.qsWeek='),
    home.slice(home.indexOf('const WK0='),home.indexOf('window.wkInfo=')),
    line(wrapped,'const gunD='),line(wrapped,'const adim='),
    wrapped.slice(wrapped.indexOf('const net=e=>'),wrapped.indexOf('function arkadas(')),
    wrapped.slice(wrapped.indexOf('function yearEndData('),wrapped.indexOf('function openYearEnd('))
  ].join('\n'),ctx);
  return ctx;
}

test('Yılbaşı kapısı Türkiye saatiyle tam iki gün açık', () => {
  const at = iso => session(iso).wkInfo();
  assert.equal(at('2026-12-29T23:59:59').live,null);
  const first = at('2026-12-30T00:00:00'), last = at('2026-12-31T23:59:59');
  for (const w of [first,last]) {
    assert.equal(w.yearEnd,true);
    assert.equal(w.from,'2026-12-24');
    assert.equal(w.to,'2026-12-30');
    assert.equal(w.next,'2027-01-06');
  }
  assert.equal(first.lastDay,false);
  assert.equal(last.lastDay,true);
  assert.equal(at('2027-01-01T00:00:00').live,null);
  const normal=at('2027-01-06T12:00:00');
  assert.equal(normal.live,'2027-01-06');
  assert.ok(!normal.yearEnd);
  assert.ok(!at('2026-12-23T12:00:00').yearEnd);
});

test('Özet yalnızca kendi kayıtlarını ve 30 Aralık dahil doğru aralığı kullanır', () => {
  const S = {
    days: {'2025-12-31':60, '2026-01-01':0, '2026-03-21':25, '2026-12-23':100, '2026-12-24':45, '2026-12-30':30, '2026-12-31':60},
    log: [{d:'2026-12-24',m:45,s:'mat'},{d:'2026-12-31',m:60,s:'mat'}],
    tdn: {'2026-12-30':['mat.0']},
    hb: {'2026-12-24':{'23':25,'0':20}},
    qs: [{d:'2026-12-30', c:20, w:2, b:1}, {d:'2026-12-31', c:80, w:4, b:5}],
    den: [{d:'2026-12-27', tp:'TYT', r:{tr:{d:32,y:3}}, note:'Özel not'}]
  };
  const ctx = session('2026-12-31T18:00:00',S);
  const result = ctx.yearEndData(ctx.wkInfo()), {d} = result;
  assert.equal(result.name,'Ece');
  assert.equal(result.first,'2026-03-21');
  assert.equal(result.initial,25);
  assert.equal(result.N,4);
  assert.equal(result.full,200);
  assert.equal(d.per.length,7);
  assert.equal(d.min,75);
  assert.equal(d.prev,100);
  assert.equal(d.act,2);
  assert.equal(d.best.k,'2026-12-24');
  assert.equal(d.q.n,23);
  assert.equal(d.topic,'Sayılar');
  assert.equal(d.rank[0].m,45);
  assert.equal(d.exam.net,31.25);
  assert.equal(d.peak.a,23);
  assert.equal(d.peak.b,1);
  assert.equal(d.peak.n,2);
  assert.doesNotMatch(JSON.stringify(result),/Başka Kişi|Özel not|Yılmaz|"fr"|"log"/);
});

test('Kaydı olmayan hesabın sayıları boş kalır', () => {
  const ctx = session('2026-12-30T15:00:00',{days:{'2026-12-30':0}});
  const {d,first,full}=ctx.yearEndData(ctx.wkInfo());
  assert.equal(first,undefined);
  assert.equal(full,0);
  assert.equal(d.min,0);
  assert.equal(d.q,null);
  assert.equal(d.peak,null);
  assert.equal(d.best,null);
  assert.equal(d.rank.length,0);
});

test('Telefon, masaüstü ve çevrimdışı önbellekteki yükleyiciler eşleşir', () => {
  const index=read('index.html'), sw=read('sw.js');
  for (const name of ['home.js','ayarlar.js','anasayfa-mobil.js']) {
    const url=index.split(name+'?v=')[1].split('"')[0];
    assert.ok(sw.includes("'"+name+'?v='+url+"'"));
  }
  const lazy=path=>read(path).match(/wrapped\.js\?v=\d+/)[0];
  assert.equal(lazy('anasayfa.js'),lazy('anasayfa-mobil.js'));
  assert.doesNotMatch(index,/yilbasi-2027\//);
  assert.doesNotMatch(read('yilbasi-2027/ozet.js'),/\bsamples\b|\bprofile\b/);
});
