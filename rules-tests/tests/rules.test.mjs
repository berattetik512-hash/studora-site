// Studora firestore.rules testleri. Çalıştır: npm install && npm test   (Java ve internet gerekir, emulator indirilir)
import assert from 'node:assert/strict';
import { before, after, beforeEach, describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, collection, query, where, documentId, FieldPath, writeBatch, serverTimestamp, Timestamp, arrayUnion, increment } from 'firebase/firestore';

let env;
const DAY = 864e5;
const spDay = () => Math.floor((Date.now() + 10800000) / DAY);
const as = n => env.authenticatedContext('uid_' + n, { email: n + '@users.yks.invalid' }).firestore();
const seed = fn => env.withSecurityRulesDisabled(async c => fn(c.firestore()));
const friends = (a, b) => seed(db => setDoc(doc(db, 'links', [a, b].sort().join('~')), { users: [a, b].sort(), from: a, ok: true }));
const rlBatch = (db, f) => { const b = writeBatch(db); b.set(doc(db, 'rl', 'ali'), { [f]: serverTimestamp() }, { merge: true }); return b; };
const newPost = (db, extra = {}) => { const b = rlBatch(db, 'post'); b.set(doc(collection(db, 'posts')), { uid: 'ali', text: 'merhaba', kind: 'text', image: '', createdAt: serverTimestamp(), ...extra }); return b.commit(); };

// Bu dosya geçiş süresini dener: güncelleme sırasında açık kalmış eski sayfaların yazdığı biçim hâlâ kabul edilmeli.
// Geçiş bittikten sonraki hâl koruma.test.mjs'te.
const rules = readFileSync('../firestore.rules', 'utf8').replace(/timestamp\.date\(\d+, \d+, \d+\)/, 'timestamp.date(2100, 1, 1)');
before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-studora', firestore: { rules } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

describe('kimlik', () => {
  it('girişsiz okuma yok', async () => { await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'posts', 'x'))); });
  it('uygulama alan adı dışındaki e-posta reddedilir', async () => {
    const db = env.authenticatedContext('x', { email: 'a@gmail.com' }).firestore();
    await assertFails(getDoc(doc(db, 'posts', 'x')));
  });
  it('başkasının profilini yazamaz, kendininkini yazar', async () => {
    await assertSucceeds(setDoc(doc(as('ali'), 'profiles', 'ali'), { name: 'Ali' }));
    await assertFails(setDoc(doc(as('ali'), 'profiles', 'veli'), { name: 'X' }));
  });
});

describe('hız sınırı', () => {
  it('gönderi: rl yazısıyla birlikte geçer', async () => { await assertSucceeds(newPost(as('ali'))); });
  it('gönderi: rl yazısı olmadan reddedilir', async () => {
    await assertFails(setDoc(doc(collection(as('ali'), 'posts')), { uid: 'ali', text: 'x', kind: 'text', image: '', createdAt: serverTimestamp() }));
  });
  it('gönderi: 60 sn içinde ikincisi reddedilir', async () => {
    const db = as('ali'); await assertSucceeds(newPost(db)); await assertFails(newPost(db));
  });
  it('gönderi: 60 sn geçmişse yeniden paylaşılabilir', async () => {
    await seed(db => setDoc(doc(db, 'rl', 'ali'), { post: Timestamp.fromMillis(Date.now() - 61000) }));
    await assertSucceeds(newPost(as('ali')));
  });
  it('gönderi: rl zamanı geriye alınamaz', async () => {
    await seed(db => setDoc(doc(db, 'rl', 'ali'), { post: Timestamp.fromMillis(Date.now() - 5000) }));
    await assertFails(setDoc(doc(as('ali'), 'rl', 'ali'), { post: Timestamp.fromMillis(Date.now() - 999999) }, { merge: true }));
  });
  it('yorum: 10 sn içinde ikincisi reddedilir', async () => {
    await seed(db => setDoc(doc(db, 'posts', 'p1'), { uid: 'veli', text: 'x', kind: 'text', image: '', createdAt: Timestamp.now() }));
    const db = as('ali');
    const c = () => { const b = rlBatch(db, 'com'); b.set(doc(collection(db, 'posts', 'p1', 'comments')), { from: 'ali', text: 'hi', t: serverTimestamp() }); return b.commit(); };
    await assertSucceeds(c()); await assertFails(c());
  });
});

describe('arkadaşlık ve mesajlar', () => {
  it('istek ok:false ile açılır, ok:true ile açılamaz', async () => {
    await assertSucceeds(setDoc(doc(as('ali'), 'links', 'ali~veli'), { users: ['ali', 'veli'], from: 'ali', ok: false }));
    await assertFails(setDoc(doc(as('ali'), 'links', 'ali~can'), { users: ['ali', 'can'], from: 'ali', ok: true }));
  });
  it('isteği yalnızca alan kabul edebilir', async () => {
    await seed(db => setDoc(doc(db, 'links', 'ali~veli'), { users: ['ali', 'veli'], from: 'ali', ok: false }));
    await assertFails(updateDoc(doc(as('ali'), 'links', 'ali~veli'), { ok: true }));
    await assertSucceeds(updateDoc(doc(as('veli'), 'links', 'ali~veli'), { ok: true }));
  });
  it('sohbet serisi kurtarma: arkadaş bir gün ekler, yabancı ekleyemez, liste küçülmez', async () => {
    await friends('ali', 'veli');
    await assertSucceeds(updateDoc(doc(as('ali'), 'links', 'ali~veli'), { kept: ['2026-12-16'] }));
    await assertFails(updateDoc(doc(as('can'), 'links', 'ali~veli'), { kept: ['2026-12-16', '2026-12-17'] }));
    await assertFails(updateDoc(doc(as('veli'), 'links', 'ali~veli'), { kept: [] }));
    await assertFails(updateDoc(doc(as('veli'), 'links', 'ali~veli'), { kept: ['2026-12-16', '2026-12-17', '2026-12-18'] }));
    await assertSucceeds(updateDoc(doc(as('veli'), 'links', 'ali~veli'), { kept: ['2026-12-16', '2026-12-18'] }));
    await assertFails(updateDoc(doc(as('ali'), 'links', 'ali~veli'), { kept: ['2026-12-16', '2026-12-18', '2026-12-19'], ok: false }));
  });
  it('arkadaş mesaj yazar, yabancı yazamaz', async () => {
    await friends('ali', 'veli');
    const m = (db, extra = {}) => setDoc(doc(collection(db, 'links', 'ali~veli', 'msgs')), { from: 'ali', text: 'selam', t: serverTimestamp(), ...extra });
    await assertSucceeds(m(as('ali')));
    await assertFails(setDoc(doc(collection(as('can'), 'links', 'ali~veli', 'msgs')), { from: 'can', text: 'x', t: serverTimestamp() }));
  });
  it('mesaj exp: 365 gün geçer, 500 gün ve geçmiş reddedilir', async () => {
    await friends('ali', 'veli'); const db = as('ali');
    const m = ms => setDoc(doc(collection(db, 'links', 'ali~veli', 'msgs')), { from: 'ali', text: 's', t: serverTimestamp(), exp: Timestamp.fromMillis(Date.now() + ms) });
    await assertSucceeds(m(365 * DAY)); await assertFails(m(500 * DAY)); await assertFails(m(-DAY));
  });
  it('engellenen kişi mesaj yazamaz', async () => {
    await friends('ali', 'veli');
    await seed(db => setDoc(doc(db, 'blocks', 'veli~ali'), { t: Timestamp.now() }));
    await assertFails(setDoc(doc(collection(as('ali'), 'links', 'ali~veli', 'msgs')), { from: 'ali', text: 'x', t: serverTimestamp() }));
  });
  it('gönderi sahibi tarafından engellenen beğenemez', async () => {
    await seed(async db => { await setDoc(doc(db, 'posts', 'p1'), { uid: 'veli', text: 'x', kind: 'text', image: '', createdAt: Timestamp.now() }); await setDoc(doc(db, 'blocks', 'veli~ali'), { t: Timestamp.now() }); });
    await assertFails(setDoc(doc(as('ali'), 'posts', 'p1', 'likes', 'ali'), { t: serverTimestamp() }));
  });
});

describe('SP', () => {
  const earn = (db, key, a, sp) => { const b = writeBatch(db), y = key.split(':')[0];
    b.set(doc(db, 'sp', 'ali', 'tx', key), { y, a, d: '2026-12-12', t: serverTimestamp() }); b.set(doc(db, 'sp', 'ali'), sp); return b.commit(); };
  const balance=(last,earned,dayEarn=0)=>({last,earned,bal:earned,spent:0,day:dayEarn?spDay():0,dayEarn});
  it('günlük hedef 70, beş gün 200 SP',async()=>{
    const db=as('ali'),day='quest:2026-12-16:qg',week='quest:W2026-12-14:qw5';
    await assertFails(earn(db,day,20,balance(day,20,20)));
    await assertSucceeds(earn(db,day,70,balance(day,70,70)));
    await assertSucceeds(earn(db,week,200,balance(week,270,270)));
  });
  it('yalnız kazanılmış rozetler ve geçilen seviyeler bir kez ödenir',async()=>{
    const db=as('ali');
    await seed(d=>setDoc(doc(d,'stats','ali'),{level:3,earnedBadges:['first','t1000']}));
    const pay=(k,a,total)=>earn(db,k,a,balance(k,total));
    await assertFails(pay('level:1',300,300));
    await assertFails(pay('level:4',300,300));
    await assertFails(pay('level:02',300,300));
    await assertFails(pay('badge:hour1',75,75));
    await assertFails(pay('badge:first',800,800));
    await assertFails(pay('badge:first:x',50,50));
    await assertSucceeds(pay('badge:first',50,50));
    await assertFails(pay('badge:first',50,100));
    await assertSucceeds(pay('level:2',300,350));
    await assertSucceeds(pay('level:3',300,650));
    await assertFails(pay('level:3',300,950));
    await assertSucceeds(pay('badge:t1000',800,1450));
  });
  it('geçerli kazanım', async () => { await assertSucceeds(earn(as('ali'), 'topic:a.1', 30, { earned: 30, bal: 30, spent: 0, day: spDay(), dayEarn: 30, last: 'topic:a.1' })); });
  it('işlem kaydı olmadan bakiye artırılamaz', async () => { await assertFails(setDoc(doc(as('ali'), 'sp', 'ali'), { earned: 999, bal: 999, spent: 0, day: spDay(), dayEarn: 0, last: 'x' })); });
  it('ödül tablosundan farklı miktar reddedilir', async () => { await assertFails(earn(as('ali'), 'topic:a.2', 9999, { earned: 9999, bal: 9999, spent: 0, day: spDay(), dayEarn: 9999, last: 'topic:a.2' })); });
  it('aynı ödül ikinci kez alınamaz', async () => {
    const db = as('ali'); await assertSucceeds(earn(db, 'topic:a.1', 30, { earned: 30, bal: 30, spent: 0, day: spDay(), dayEarn: 30, last: 'topic:a.1' }));
    await assertFails(earn(db, 'topic:a.1', 30, { earned: 60, bal: 60, spent: 0, day: spDay(), dayEarn: 60, last: 'topic:a.1' }));
  });
  it('günlük sınır: 2000 tam geçer, 2000 üstü reddedilir', async () => {
    await seed(db => setDoc(doc(db, 'sp', 'ali'), { earned: 1970, bal: 1970, spent: 0, day: spDay(), dayEarn: 1970, last: 'seed' }));
    await assertSucceeds(earn(as('ali'), 'topic:b.1', 30, { earned: 2000, bal: 2000, spent: 0, day: spDay(), dayEarn: 2000, last: 'topic:b.1' }));
    await assertFails(earn(as('ali'), 'topic:b.2', 30, { earned: 2030, bal: 2030, spent: 0, day: spDay(), dayEarn: 2030, last: 'topic:b.2' }));
  });
  it('Seri dondurucu mağaza fiyatıyla art arda alınabilir, eksik ödeme ve yetersiz bakiye reddedilir', async () => {
    const price = Number(readFileSync('../sp.js', 'utf8').match(/\bSP_FZ\s*=\s*(\d+)/)[1]);
    const db = as('ali'), earned = 2 * price, day = spDay();
    await seed(admin => setDoc(doc(admin, 'sp', 'ali'), { earned, bal: earned, spent: 0, day, dayEarn: 0, last: 'seed' }));
    const buy = (id, amount, spent) => {
      const batch = writeBatch(db), last = 'buy:' + id + ':test';
      batch.set(doc(db, 'sp', 'ali', 'tx', last), { y: 'buy', a: -amount, d: '2026-12-17', t: serverTimestamp(), i: id });
      batch.set(doc(db, 'sp', 'ali', 'inv', id), { n: 'Seri dondurucu', t: serverTimestamp() });
      batch.set(doc(db, 'sp', 'ali'), { earned, bal: earned - spent, spent, day, dayEarn: 0, last });
      return batch.commit();
    };
    await assertFails(buy('sf1', price - 1, price - 1));
    await assertSucceeds(buy('sf1', price, price));
    await assertSucceeds(buy('sf2', price, 2 * price));
    await assertFails(buy('sf3', price, 3 * price));
  });
  for (const [id, price] of [['th1',100], ['th8',3000], ['th9',10000], ['th11',28000], ['th10',50000]]) {
    it(id + ' için fiyat ve kuşanma denetimi', async () => {
      await seed(db => setDoc(doc(db, 'sp', 'ali'), { earned: price, bal: price, spent: 0, day: spDay(), dayEarn: 0, last: 'seed' }));
      const buy = (id, a, bal) => { const db = as('ali'), b = writeBatch(db);
        b.set(doc(db, 'sp', 'ali', 'tx', 'buy:' + id), { y: 'buy', a, d: '2026-12-12', t: serverTimestamp(), i: id });
        b.set(doc(db, 'sp', 'ali', 'inv', id), { n: id, t: serverTimestamp() });
        b.set(doc(db, 'sp', 'ali'), { earned: price, bal, spent: price - bal, day: spDay(), dayEarn: 0, last: 'buy:' + id }); return b.commit(); };
      const eq = doc(as('ali'), 'spEq', 'ali');
      await assertFails(setDoc(eq, { theme: id }));
      if (id === 'th9') await assertFails(buy(id, -6000, 4000));
      await assertFails(buy(id, 1 - price, 1));
      await assertSucceeds(buy(id, -price, 0));
      await assertSucceeds(setDoc(eq, { theme: id }));
    });
  }
});

describe('gruplar ve odalar', () => {
  const grp = (db, members) => setDoc(doc(collection(db, 'groups')), { name: 'Grup', owner: 'ali', members, theme: 1, createdAt: serverTimestamp() });
  it('grup kurmak için arkadaş şart', async () => {
    await assertFails(grp(as('ali'), ['ali', 'can']));
    await friends('ali', 'veli'); await assertSucceeds(grp(as('ali'), ['ali', 'veli']));
  });
  const room = (db, vis) => setDoc(doc(db, 'rooms', 'r_' + vis), { name: 'Oda', topic: '', owner: 'ali', vis, members: ['ali'], banned: [], theme: 1, createdAt: serverTimestamp() });
  it('herkese açık odaya katılınır, gizli odaya davetsiz katılınamaz', async () => {
    await room(as('ali'), 'pub'); await room(as('ali'), 'priv');
    await assertSucceeds(updateDoc(doc(as('veli'), 'rooms', 'r_pub'), { members: arrayUnion('veli'), 'jt.veli': serverTimestamp() }));
    await assertFails(updateDoc(doc(as('veli'), 'rooms', 'r_priv'), { members: arrayUnion('veli'), 'jt.veli': serverTimestamp() }));
    await seed(db => setDoc(doc(db, 'roomInv', 'r_priv~veli'), { rid: 'r_priv', to: 'veli', from: 'ali', name: 'Oda', t: Timestamp.now() }));
    await assertSucceeds(updateDoc(doc(as('veli'), 'rooms', 'r_priv'), { members: arrayUnion('veli'), 'jt.veli': serverTimestamp() }));
  });
});

describe('çalışma odası sohbeti ve kurucu devri', () => {
  const mk = () => seed(db => setDoc(doc(db, 'rooms', 'r1'), { name: 'Oda', topic: '', owner: 'ali', vis: 'pub', members: ['ali', 'veli', 'can'], banned: [], theme: 1, createdAt: Timestamp.now() }));
  const msg = (id, d) => seed(db => setDoc(doc(db, 'rooms', 'r1', 'msgs', id), { from: 'ali', text: 'selam', t: Timestamp.now(), ...d }));
  it('üye yanıtlı mesaj yazar, sahte yanıt biçimi reddedilir', async () => {
    await mk();
    await assertSucceeds(setDoc(doc(as('veli'), 'rooms', 'r1', 'msgs', 'm1'), { from: 'veli', text: 'tamam', t: serverTimestamp(), reply: { from: 'ali', text: 'selam' } }));
    await assertFails(setDoc(doc(as('veli'), 'rooms', 'r1', 'msgs', 'm2'), { from: 'veli', text: 'x', t: serverTimestamp(), reply: { from: 'ali', text: 'a'.repeat(101) } }));
  });
  it('mesajı yalnızca sahibi düzenler; herkes kendi tepkisini ve "benden sil" kaydını yazar', async () => {
    await mk(); await msg('m1', {});
    await assertSucceeds(updateDoc(doc(as('ali'), 'rooms', 'r1', 'msgs', 'm1'), { text: 'selam!', edited: true }));
    await assertFails(updateDoc(doc(as('veli'), 'rooms', 'r1', 'msgs', 'm1'), { text: 'hack', edited: true }));
    await assertSucceeds(updateDoc(doc(as('veli'), 'rooms', 'r1', 'msgs', 'm1'), { 'rx.veli': '❤️' }));
    await assertFails(updateDoc(doc(as('veli'), 'rooms', 'r1', 'msgs', 'm1'), { 'rx.can': '❤️' }));
    await assertSucceeds(updateDoc(doc(as('can'), 'rooms', 'r1', 'msgs', 'm1'), { hide: arrayUnion('can') }));
    await assertFails(updateDoc(doc(as('can'), 'rooms', 'r1', 'msgs', 'm1'), { hide: arrayUnion('veli') }));
  });
  it('sistem satırı değiştirilemez, oda dışındaki kişi yazamaz', async () => {
    await mk(); await msg('s1', { k: 'start' });
    await assertFails(updateDoc(doc(as('veli'), 'rooms', 'r1', 'msgs', 's1'), { 'rx.veli': '👍' }));
    await msg('m1', {});
    await assertFails(updateDoc(doc(as('zeki'), 'rooms', 'r1', 'msgs', 'm1'), { 'rx.zeki': '👍' }));
  });
  it('kurucu başka bir üyeye devreder; üye olmayana ve üye kurucuyu devredemez', async () => {
    await mk();
    await assertFails(updateDoc(doc(as('veli'), 'rooms', 'r1'), { owner: 'veli' }));
    await assertFails(updateDoc(doc(as('ali'), 'rooms', 'r1'), { owner: 'zeki' }));
    await assertSucceeds(updateDoc(doc(as('ali'), 'rooms', 'r1'), { owner: 'veli' }));
  });
  it('kurucu ayrılırken tek yazıda devreder; başkasını odadan atarak devredemez', async () => {
    await mk();
    await assertFails(updateDoc(doc(as('ali'), 'rooms', 'r1'), { owner: 'veli', members: ['ali', 'veli'] }));
    await assertSucceeds(updateDoc(doc(as('ali'), 'rooms', 'r1'), { owner: 'veli', members: ['veli', 'can'] }));
  });
});

describe('gönderi görüntülenmesi', () => {
  const seedPost = () => seed(db => setDoc(doc(db, 'posts', 'p1'), { uid: 'veli', text: 'x', kind: 'text', image: '', createdAt: Timestamp.now() }));
  const view = (n) => { const db = as(n); const b = writeBatch(db);
    b.set(doc(db, 'posts', 'p1', 'views', n), { t: serverTimestamp() });
    b.set(doc(db, 'posts', 'p1', 'meta', 'vc'), { n: increment(1) }, { merge: true }); return b.commit(); };
  it('okuyan kişi bir kez sayılır, ikinci kez sayılmaz', async () => {
    await seedPost();
    await assertSucceeds(view('ali'));
    await assertFails(view('ali'));
    await assertSucceeds(view('can'));
    let n = null;
    await env.withSecurityRulesDisabled(async c => { n = (await getDoc(doc(c.firestore(), 'posts', 'p1', 'meta', 'vc'))).data().n; });
    if (n !== 2) throw new Error('sayaç 2 olmalı, ' + n);
  });
  it('sayaç tek başına artırılamaz ve elle değer yazılamaz', async () => {
    await seedPost();
    await assertFails(setDoc(doc(as('ali'), 'posts', 'p1', 'meta', 'vc'), { n: increment(1) }, { merge: true }));
    const db = as('ali'); const b = writeBatch(db);
    b.set(doc(db, 'posts', 'p1', 'views', 'ali'), { t: serverTimestamp() });
    b.set(doc(db, 'posts', 'p1', 'meta', 'vc'), { n: 50 });
    await assertFails(b.commit());
  });
  it('başkası adına görüntülenme yazılamaz', async () => {
    await seedPost(); const db = as('ali'); const b = writeBatch(db);
    b.set(doc(db, 'posts', 'p1', 'views', 'can'), { t: serverTimestamp() });
    b.set(doc(db, 'posts', 'p1', 'meta', 'vc'), { n: increment(1) }, { merge: true });
    await assertFails(b.commit());
  });
  it('sahibi kendi gönderisini saydıramaz', async () => { await seedPost(); await assertFails(view('veli')); });
  it('sayıyı ve görenleri yalnızca gönderi sahibi okur', async () => {
    await seedPost(); await view('ali');
    await assertSucceeds(getDoc(doc(as('veli'), 'posts', 'p1', 'meta', 'vc')));
    await assertFails(getDoc(doc(as('can'), 'posts', 'p1', 'meta', 'vc')));
    await assertFails(getDoc(doc(as('ali'), 'posts', 'p1', 'meta', 'vc')));
    await assertSucceeds(getDoc(doc(as('veli'), 'posts', 'p1', 'views', 'ali')));
    await assertFails(getDoc(doc(as('can'), 'posts', 'p1', 'views', 'ali')));
  });
});

describe('flashcard seti paylaşımı', () => {
  const set = (uid, extra = {}) => ({ uid, n: 'Hücre', k: [{ q: 'Mitokondri', a: 'Enerji' }], th: ['t4'], at: serverTimestamp(), ...extra });
  it('kendi adına set paylaşır, başkası okur', async () => {
    await assertSucceeds(setDoc(doc(as('ali'), 'fsets', 's1'), set('ali')));
    await assertSucceeds(getDoc(doc(as('veli'), 'fsets', 's1')));
  });
  it('başkası adına set paylaşamaz', async () => { await assertFails(setDoc(doc(as('ali'), 'fsets', 's2'), set('veli'))); });
  it('boş ya da fazladan alanlı set reddedilir', async () => {
    await assertFails(setDoc(doc(as('ali'), 'fsets', 's3'), set('ali', { k: [] })));
    await assertFails(setDoc(doc(as('ali'), 'fsets', 's4'), set('ali', { x: 1 })));
  });
  it('paylaşılan set değiştirilemez; yalnızca sahibi siler', async () => {
    await assertSucceeds(setDoc(doc(as('ali'), 'fsets', 's5'), set('ali')));
    await assertFails(updateDoc(doc(as('ali'), 'fsets', 's5'), { n: 'Değişti' }));
    const { deleteDoc } = await import('firebase/firestore');
    await assertFails(deleteDoc(doc(as('veli'), 'fsets', 's5')));
    await assertSucceeds(deleteDoc(doc(as('ali'), 'fsets', 's5')));
  });
});

describe('arkadaş bahçeleri', () => {
  const garden = { size: 6, cells: { '1,2': { plant: 'mese', stage: 3, variant: 7 } } };
  it('yalnızca sahibi yazar, arkadaş ziyaret edebilir', async () => {
    await assertSucceeds(setDoc(doc(as('ali'), 'gardens', 'ali'), garden));
    await assertFails(getDoc(doc(as('veli'), 'gardens', 'ali')));
    await friends('ali','veli');
    await assertSucceeds(getDoc(doc(as('veli'), 'gardens', 'ali')));
    await assertFails(setDoc(doc(as('veli'), 'gardens', 'ali'), garden));
    await assertFails(updateDoc(doc(as('ali'), 'gardens', 'ali'), { log: [] }));
  });
  for (const block of ['ali~veli','veli~ali']) {
    it('engelleme ziyareti durdurur ' + block, async () => {
      await friends('ali','veli');
      await seed(db => setDoc(doc(db,'blocks',block),{ ok:true }));
      await assertFails(getDoc(doc(as('veli'),'gardens','ali')));
    });
  }
  it('arkadaşlık sona ererken erişim kesilir', async () => {
    await friends('ali','veli');
    await seed(db => updateDoc(doc(db,'links','ali~veli'),{ending:true}));
    await assertFails(getDoc(doc(as('veli'),'gardens','ali')));
  });
});

describe('Not beğenileri',()=>{
  let at;
  const likes=(who,version=at)=>collection(as(who),'profiles','ali','notes',String(version),'likes');
  const payload=()=>({createdAt:serverTimestamp()});
  beforeEach(async()=>{
    at=Date.now()-1000;
    await friends('ali','veli');
    await seed(db=>setDoc(doc(db,'profiles','ali'),{nt:{at,t:'Merhaba',g:''}}));
  });
  it('arkadaş kendi beğenisini ekler ve geri alır, yalnızca sahibi listeleyebilir',async()=>{
    const ref=doc(likes('veli'),'veli');
    await assertSucceeds(getDoc(ref));
    await assertSucceeds(setDoc(ref,payload()));
    await assertFails(setDoc(ref,payload()));
    await assertSucceeds(getDocs(likes('ali')));
    await assertFails(getDocs(likes('veli')));
    await assertFails(deleteDoc(doc(likes('ali'),'veli')));
    await assertSucceeds(deleteDoc(ref));
  });
  it('kendi notu, yabancı, sahte kimlik ve fazla alan reddedilir',async()=>{
    await assertFails(setDoc(doc(likes('ali'),'ali'),payload()));
    await assertFails(setDoc(doc(likes('can'),'can'),payload()));
    await assertFails(setDoc(doc(likes('veli'),'can'),payload()));
    await assertFails(setDoc(doc(likes('veli'),'veli'),{...payload(),count:1}));
  });
  it('yeni GIF ayrı beğenilir ve kaldırılan nota erişilemez',async()=>{
    const old=doc(likes('veli'),'veli');
    await assertSucceeds(setDoc(old,payload()));
    await seed(db=>updateDoc(doc(db,'profiles','ali'),{nt:{at:at+1,g:'gif',t:''}}));
    await assertFails(getDoc(old));
    const fresh=doc(likes('veli',at+1),'veli');
    await assertSucceeds(setDoc(fresh,payload()));
    await seed(db=>updateDoc(doc(db,'profiles','ali'),{nt:null}));
    await assertFails(getDoc(fresh));
  });
  it('24 saat geçmiş nota beğeni eklenemez',async()=>{
    at-=86400000;
    await seed(db=>updateDoc(doc(db,'profiles','ali'),{'nt.at':at}));
    await assertFails(setDoc(doc(likes('veli'),'veli'),payload()));
  });
  it('engellenen kişi beğenemez',async()=>{
    await seed(db=>setDoc(doc(db,'blocks','ali~veli'),{ok:true}));
    await assertFails(setDoc(doc(likes('veli'),'veli'),payload()));
  });
});

describe('hata kayıtları', () => {
  const rec = (u, extra = {}) => ({ u, k: 'err', m: 'TypeError: x', s: 'at a (app.js:1)', p: 'profil', d: 'iPhone · iOS 18', v: 'v188', t: serverTimestamp(), ...extra });
  it('kendi adına kısa kayıt yazabilir', async () => { await assertSucceeds(setDoc(doc(collection(as('ali'), 'errs')), rec('ali'))); });
  it('başkası adına yazamaz', async () => { await assertFails(setDoc(doc(collection(as('ali'), 'errs')), rec('veli'))); });
  it('fazladan alan ya da uzun mesaj reddedilir', async () => {
    await assertFails(setDoc(doc(collection(as('ali'), 'errs')), rec('ali', { x: 1 })));
    await assertFails(setDoc(doc(collection(as('ali'), 'errs')), rec('ali', { m: 'a'.repeat(301) })));
  });
  it('yalnızca studora okuyabilir', async () => {
    await seed(db => setDoc(doc(db, 'errs', 'e1'), { u: 'ali', k: 'err', m: 'x', s: '', p: '', d: '', v: '', t: Timestamp.now() }));
    await assertFails(getDoc(doc(as('ali'), 'errs', 'e1')));
    await assertSucceeds(getDoc(doc(as('studora'), 'errs', 'e1')));
  });
});

describe('Davet', () => {
  const ref = (db, n, by, extra = {}) => setDoc(doc(db, 'refs', n), { by, t: serverTimestamp(), ...extra });
  const pay = (n, key, a, total, badge) => { const db = as(n), b = writeBatch(db), y = key.split(':')[0];
    b.set(doc(db, 'sp', n, 'tx', key), { y, a, d: '2026-12-18', t: serverTimestamp() });
    b.set(doc(db, 'sp', n), { earned: total, bal: total, spent: 0, day: 0, dayEarn: 0, last: key });
    if (badge) b.set(doc(db, 'sp', n, 'inv', 'bd9'), { n: 'Elçi', t: serverTimestamp() });
    return b.commit(); };
  beforeEach(async () => { await seed(db => setDoc(doc(db, 'profiles', 'ali'), { name: 'Ali' })); });

  it('yeni kullanıcı davet edeni bir kez yazar', async () => {
    await assertSucceeds(ref(as('veli'), 'veli', 'ali'));
    await assertFails(updateDoc(doc(as('veli'), 'refs', 'veli'), { by: 'can' }));
    await assertFails(deleteDoc(doc(as('veli'), 'refs', 'veli')));
  });
  it('kendini, olmayan kullanıcıyı ya da başkası adına davet yazılamaz', async () => {
    await assertFails(ref(as('ali'), 'ali', 'ali'));
    await assertFails(ref(as('veli'), 'veli', 'yok'));
    await assertFails(ref(as('can'), 'veli', 'ali'));
    await assertFails(ref(as('veli'), 'veli', 'ali', { x: 1 }));
  });
  it('SP kaydı olan (eski) hesap davet yazamaz', async () => {
    await seed(db => setDoc(doc(db, 'sp', 'veli'), { earned: 10, bal: 10, spent: 0, day: 0, dayEarn: 0, last: 'seed' }));
    await assertFails(ref(as('veli'), 'veli', 'ali'));
  });
  it('davet eden kendi davetlerini görür, başkası göremez', async () => {
    await assertSucceeds(ref(as('veli'), 'veli', 'ali'));
    await assertSucceeds(getDoc(doc(as('ali'), 'refs', 'veli')));
    await assertFails(getDoc(doc(as('can'), 'refs', 'veli')));
  });
  it('ödüller: davetli 700, davet eden her arkadaş için 700; rozet yalnızca ödülle', async () => {
    await assertFails(pay('veli', 'refi:once', 700, 700));
    await assertSucceeds(ref(as('veli'), 'veli', 'ali'));
    await assertFails(pay('veli', 'refi:once', 150, 150));
    await assertSucceeds(pay('veli', 'refi:once', 700, 700, true));
    await assertFails(pay('veli', 'refi:once', 700, 1400));
    await assertFails(pay('can', 'refb:veli', 700, 700));
    await assertFails(pay('ali', 'refb:can', 700, 700));
    await assertSucceeds(pay('ali', 'refb:veli', 700, 700, true));
    await assertFails(pay('ali', 'refb:veli', 700, 1400));
  });
  it('davet rozeti satın alınamaz', async () => {
    await seed(db => setDoc(doc(db, 'sp', 'ali'), { earned: 9999, bal: 9999, spent: 0, day: 0, dayEarn: 0, last: 'seed' }));
    const db = as('ali'), b = writeBatch(db);
    b.set(doc(db, 'sp', 'ali', 'tx', 'buy:bd9'), { y: 'buy', a: 0, d: '2026-12-18', t: serverTimestamp(), i: 'bd9' });
    b.set(doc(db, 'sp', 'ali', 'inv', 'bd9'), { n: 'x', t: serverTimestamp() });
    b.set(doc(db, 'sp', 'ali'), { earned: 9999, bal: 9999, spent: 0, day: 0, dayEarn: 0, last: 'buy:bd9' });
    await assertFails(b.commit());
  });
});

describe('Studora Airlines',()=>{
 it('Rota süreleri istemciyle aynı, her havalimanının dönüşü ve ülke şekli var',()=>{
   const src=readFileSync('../air/data.js','utf8');
   const read=key=>JSON.parse(src.split('  '+key+':')[1].split('\n')[0].replace(/,$/,''));
   const times=read('minutes'),cities=read('airports'),areas=read('countries');
   const rules=readFileSync('../firestore.rules','utf8').split('function routeMin(code)')[1].split('function airID')[0];
   const tab=Object.fromEntries([...rules.matchAll(/'([A-Z]{3}-[A-Z]{3})':(\d+)/g)].map(m=>[m[1],+m[2]]));
   assert.deepEqual(times,tab);
   for(const [route,min] of Object.entries(times)){
     const [a,b]=route.split('-');
     assert.ok(cities[a]&&cities[b]&&a!==b&&min>0&&Number.isInteger(min));
     assert.ok(times[b+'-'+a]>0);
     assert.ok(areas[cities[b].iso]);
   }
   const seen=new Set(['IST']);
   for(const a of seen)for(const r of Object.keys(times))if(r.startsWith(a+'-'))seen.add(r.slice(4));
   assert.equal(seen.size,Object.keys(cities).length)
 });
 const path='rooms/cabin/air/current', fid='a2170700201000000';
 const flight=()=>({id:fid,host:'ali',route:'IST-FCO',opened:serverTimestamp(),start:null,crew:{},seats:{}});
 const ref=n=>doc(as(n),path);
 const sit=(n,seat)=>({['crew.'+n]:{seat,sub:'TYT',state:'ready',at:serverTimestamp()},['seats.'+seat]:n});
 const open=async()=>{
   await seed(db=>setDoc(doc(db,'rooms/cabin'),{owner:'ali',members:['ali','ayse','eda']}));
   await assertSucceeds(setDoc(ref('ali'),flight()));
 };
 it('Oda dışına kapalı, sahte rota ve başka kurucu reddedilir',async()=>{
   await open();
   await assertFails(getDoc(ref('efe')));
   await assertSucceeds(getDoc(ref('ayse')));
   await assertFails(deleteDoc(ref('ayse')));
   await assertSucceeds(deleteDoc(ref('ali')));
   await assertFails(setDoc(ref('ayse'),{...flight(),host:'ayse'}));
   await assertFails(setDoc(ref('ali'),{...flight(),route:'XYZ-XYZ'}));
 });
 it('Tek koltuk, tek yolcu. İndeksler birlikte güncellenir',async()=>{
   await open();
   const a=ref('ali'),b=ref('ayse');
   await assertFails(updateDoc(a,sit('ayse','30F')));
   await assertFails(updateDoc(a,sit('ali','0A')));
   await assertFails(updateDoc(a,sit('ali','31A')));
   await assertFails(updateDoc(a,sit('ali','13G')));
   await assertFails(updateDoc(a,sit('ali','01C')));
   await assertSucceeds(updateDoc(a,sit('ali','1A')));
   await assertFails(updateDoc(a,sit('ali','2A')));
   await assertFails(updateDoc(b,sit('ayse','1A')));
   await assertFails(updateDoc(b,{'seats.1A':'ayse'}));
   await assertSucceeds(updateDoc(b,sit('ayse','30F')));
   await assertFails(updateDoc(a,{crew:{},seats:{}}));
   const other=(await getDoc(a)).data().crew.ali;
   await assertSucceeds(updateDoc(b,{crew:{ali:other},seats:{'1A':'ali'}}));
 });
 it('Ortak kalkış sunucu zamanıyla başlar. Kalkıştan sonra hazır koltuk ve erken iniş yok',async()=>{
   await open();
   const a=ref('ali'),b=ref('ayse');
   await updateDoc(a,sit('ali','4C'));
   await assertFails(updateDoc(a,{start:serverTimestamp()}));
   await updateDoc(b,sit('ayse','4D'));
   await assertFails(updateDoc(b,{start:serverTimestamp()}));
   await assertFails(updateDoc(a,{start:Timestamp.fromMillis(1000)}));
   await assertSucceeds(updateDoc(a,{start:serverTimestamp()}));
   await assertFails(updateDoc(ref('eda'),sit('eda','4B')));
   await assertFails(updateDoc(a,{route:'IST-ADB'}));
   await assertFails(deleteDoc(a));
   const state=v=>({'crew.ayse.state':v,'crew.ayse.at':serverTimestamp()});
   await assertSucceeds(updateDoc(b,state('active')));
   await assertFails(updateDoc(a,state('left')));
   await assertSucceeds(updateDoc(b,state('paused')));
   await assertFails(updateDoc(a,state('active')));
   await assertFails(updateDoc(b,state('done')));
   await assertSucceeds(updateDoc(b,state('active')));
   await assertFails(updateDoc(b,state('done')));
   await assertSucceeds(updateDoc(b,state('left')));
   await assertFails(updateDoc(b,state('active')));
   await seed(db=>updateDoc(doc(db,path),{start:Timestamp.fromMillis(Date.now()-DAY)}));
   await assertSucceeds(updateDoc(a,{'crew.ali.state':'done','crew.ali.at':serverTimestamp()}));
   await assertSucceeds(setDoc(a,{...flight(),id:fid+'b'}));
 });
 const airborne=async remaining=>{
   await open();
   await updateDoc(ref('ali'),sit('ali','4C'));
   await updateDoc(ref('ayse'),sit('ayse','4D'));
   await seed(db=>updateDoc(doc(db,path),{start:Timestamp.fromMillis(Date.now()-165*60000-3000+remaining)}));
 };
 const board=(seat='4B',via='ali')=>({
   'crew.eda':{seat,sub:'TYT',state:'active',via,joinedAt:serverTimestamp(),at:serverTimestamp()},
   ['seats.'+seat]:'eda'
 });
 it('Uçan arkadaşın yanına tek boş koltuk alınır, katılım saati değişmez',async()=>{
   await airborne(11*60000);
   const eda=ref('eda');
   await assertFails(updateDoc(eda,board()));
   await friends('ali','eda');
   await assertFails(updateDoc(eda,board('4C')));
   await assertFails(updateDoc(eda,board('4B','veli')));
   const forged=board();forged['crew.eda'].joinedAt=Timestamp.fromMillis(1);
   await assertFails(updateDoc(eda,forged));
   await assertFails(updateDoc(eda,{...board(),'crew.ali.state':'left'}));
   await assertSucceeds(updateDoc(eda,board()));
   await assertFails(updateDoc(eda,board('5C')));
   await assertFails(updateDoc(eda,{'crew.eda.joinedAt':Timestamp.fromMillis(1),'crew.eda.at':serverTimestamp()}));
   await assertSucceeds(updateDoc(eda,{'crew.eda.state':'paused','crew.eda.at':serverTimestamp()}));
   await assertSucceeds(updateDoc(eda,{'crew.eda.state':'active','crew.eda.at':serverTimestamp()}));
 });
 it('Son 10 dakika ve inişten sonra yeni katılım reddedilir, mevcut sayaç sürer',async()=>{
   await airborne(600000);await friends('ali','eda');
   await assertFails(updateDoc(ref('eda'),board()));
   await assertSucceeds(updateDoc(ref('ali'),{'crew.ali.state':'active','crew.ali.at':serverTimestamp()}));
   await seed(db=>updateDoc(doc(db,path),{start:Timestamp.fromMillis(Date.now()-DAY)}));
   await assertFails(updateDoc(ref('eda'),board()));
 });
 it('Engellenen arkadaş uçuşa katılamaz',async()=>{
   await airborne(15*60000);await friends('ali','eda');
   await seed(db=>setDoc(doc(db,'blocks/eda~ali'),{from:'eda',to:'ali'}));
   await assertFails(updateDoc(ref('eda'),board()));
 });
 it('Davetli tek tıkla gizli odaya girip devam eden uçuşa katılabilir',async()=>{
   await airborne(12*60000);await friends('ali','efe');
   await seed(db=>updateDoc(doc(db,'rooms/cabin'),{vis:'priv',banned:[]}));
   const inv='roomInv/cabin~efe';
   await assertSucceeds(setDoc(doc(as('ali'),inv),{from:'ali',to:'efe',rid:'cabin',name:'Uçuş',flightId:fid,t:serverTimestamp()}));
   await assertFails(getDoc(ref('efe')));
   const db=as('efe');
   await assertSucceeds(updateDoc(doc(db,'rooms/cabin'),{members:arrayUnion('efe'),'jt.efe':serverTimestamp()}));
   await assertSucceeds(deleteDoc(doc(db,inv)));
   await assertSucceeds(updateDoc(ref('efe'),{'crew.efe':board()['crew.eda'],'seats.4B':'efe'}));
 });
 it('Özel odaya uçuş daveti güncel sefere bağlıdır ve son 10 dakikada geçersizdir',async()=>{
   await airborne(15*60000);await friends('ali','efe');
   await seed(db=>updateDoc(doc(db,'rooms/cabin'),{vis:'priv',banned:[]}));
   const inv=doc(as('ali'),'roomInv/cabin~efe');
   const data={from:'ali',to:'efe',rid:'cabin',name:'Uçuş',flightId:fid,t:serverTimestamp()};
   await assertFails(setDoc(inv,{...data,flightId:fid+'a'}));
   await assertSucceeds(setDoc(inv,data));
   await assertSucceeds(setDoc(inv,data));
   await seed(db=>updateDoc(doc(db,path),{start:Timestamp.fromMillis(Date.now()-156*60000)}));
   await assertFails(setDoc(inv,data));
   await assertFails(updateDoc(doc(as('efe'),'rooms/cabin'),{members:arrayUnion('efe'),'jt.efe':serverTimestamp()}));
 });
 const lateRef=db=>doc(db,'airTimers/eda/late/'+fid);
 const lateData=start=>({room:'cabin',route:'IST-FCO',start,joinedAt:serverTimestamp(),lost:0,pause:null,resume:null});
 const latePay=(db,studySec,a)=>{
   const k='flight:'+fid,b=writeBatch(db);
   b.set(doc(db,'sp/eda/tx/'+k),{y:'flight',a,studySec,d:'2026-12-21',t:serverTimestamp()});
   b.set(doc(db,'sp/eda'),{day:spDay(),dayEarn:a,bal:a,spent:0,earned:a,last:k});
   return b.commit()
 };
 it('Geç katılımın SP makbuzu kişi, sefer ve sunucu saatine bağlıdır',async()=>{
   await airborne(70*60000);await friends('ali','eda');
   const db=as('eda'),r=doc(db,path),t=lateRef(db);
   const start=(await getDoc(r)).data().start;
   await assertFails(setDoc(t,lateData(start)));
   const b=writeBatch(db);b.update(r,board());b.set(t,lateData(start));await assertSucceeds(b.commit());
   await assertFails(getDoc(lateRef(as('ali'))));
   await assertFails(updateDoc(t,{joinedAt:Timestamp.fromMillis(1)}));
   await assertFails(updateDoc(t,{route:'IST-ESB'}));
   await assertFails(deleteDoc(t));
   await assertFails(latePay(db,1200,3));
   await assertFails(updateDoc(r,{'crew.eda.state':'paused','crew.eda.at':serverTimestamp()}));
   await assertFails(updateDoc(r,{'crew.eda.state':'left','crew.eda.at':serverTimestamp()}));
   const transition=(state,patch)=>{
     const x=writeBatch(db);x.update(r,{'crew.eda.state':state,'crew.eda.at':serverTimestamp()});
     x.update(t,patch);return x.commit()
   };
   await assertSucceeds(transition('paused',{pause:serverTimestamp(),resume:null,lost:0}));
   await assertSucceeds(transition('active',{resume:serverTimestamp()}));
   const d=(await getDoc(t)).data(),lost=d.resume.toMillis()-d.pause.toMillis();
   await assertFails(transition('paused',{pause:serverTimestamp(),resume:null,lost:-1}));
   await assertSucceeds(transition('paused',{pause:serverTimestamp(),resume:null,lost}));
   await assertSucceeds(transition('left',{left:true}));
   await assertFails(updateDoc(t,{left:false}));
 });
 const landedLate=async(extra={})=>{
   const end=Date.now()-5000,at=min=>Timestamp.fromMillis(end-min*60000);
   await seed(db=>setDoc(lateRef(db),{...lateData(Timestamp.fromMillis(end-165*60000-3000)),
     joinedAt:at(76),pause:at(21),resume:at(11),...extra}));
   return as('eda')
 };
 it('165 dakikanın 66 dakikası 10 SP. Mola, fazla puan ve ikinci ödeme reddedilir',async()=>{
   const db=await landedLate();
   await assertFails(latePay(db,76*60,12));
   await assertFails(latePay(db,66*60,25));
   await assertFails(latePay(db,66*60,9));
   await assertFails(latePay(db,0,1));
   await assertSucceeds(latePay(db,66*60,10));
   await assertFails(latePay(db,66*60,10));
 });
 it('Moladayken inişte mola başlangıcına kadar sayılır, yarım puan yukarı yuvarlanır',async()=>{
   const db=await landedLate({resume:null});
   await assertFails(latePay(db,56*60,8));
   await assertSucceeds(latePay(db,33*60+198,6));
 });
 it('Çok kısa pozitif çalışma 1 SP kazandırır',async()=>{
   const db=await landedLate();await assertSucceeds(latePay(db,25,1))
 });
 it('Erken ayrılanın geç katılım ödülü yoktur',async()=>{
   const db=await landedLate({left:true});await assertFails(latePay(db,66*60,10))
 });
 it('Uçuş SP ödülü için doğru yolcu, doğru rota, geçen süre ve tek makbuz şart',async()=>{
   const db=as('ali'),t=doc(db,'airTimers/ali'),data={id:fid,route:'IST-FCO',at:serverTimestamp()};
   await assertFails(setDoc(doc(as('eda'),'airTimers/ali'),data));
   await assertFails(setDoc(t,{...data,route:'IST-XYZ'}));
   await assertFails(setDoc(t,{...data,at:Timestamp.fromMillis(1)}));
   await assertSucceeds(setDoc(t,data));
   function pay(id=fid,a=25){
     const k='flight:'+id,b=writeBatch(db);
     b.set(doc(db,'sp/ali/tx/'+k),{y:'flight',a,d:'2026-12-20',t:serverTimestamp()});
     b.set(doc(db,'sp/ali'),{day:spDay(),dayEarn:a,bal:a,spent:0,earned:a,last:k});
     return b.commit()
   }
   await assertFails(pay());
   await seed(x=>updateDoc(doc(x,'airTimers/ali'),{at:Timestamp.fromMillis(Date.now()-166*60000)}));
   await assertFails(pay(fid+'f'));
   await assertFails(pay(fid,50));
   await assertSucceeds(pay());
   await assertFails(pay());
 });
});

describe('Profil pasaportu', () => {
  const passport = name => doc(as(name), 'passports/ali');
  const data = {count: 3, km: 4820, sec: 17400, partial: false, countries: ['IT', 'TR']};
  beforeEach(async () => {
    await seed(db => setDoc(doc(db, 'profiles/ali'), {name: 'Ali'}));
    await assertSucceeds(setDoc(passport('ali'), data));
  });
  it('profil ziyaretçisi tek özeti okur, uçuş defterini okuyamaz veya özeti değiştiremez', async () => {
    await assertSucceeds(getDoc(passport('eda')));
    await assertFails(getDoc(doc(env.unauthenticatedContext().firestore(), 'passports/ali')));
    await assertFails(getDocs(collection(as('eda'), 'passports')));
    await assertFails(getDoc(doc(as('eda'), 'users/uid_ali')));
    await assertFails(setDoc(passport('eda'), data));
    await assertFails(deleteDoc(passport('eda')));
    await assertSucceeds(deleteDoc(passport('ali')));
  });
  it('gizli hesap için aktif arkadaşlık gerekir', async () => {
    await updateDoc(doc(as('ali'), 'profiles/ali'), {priv: true});
    await assertFails(getDoc(passport('eda')));
    await assertSucceeds(getDoc(passport('ali')));
    await friends('ali','eda');
    await assertSucceeds(getDoc(passport('eda')));
    await seed(db => updateDoc(doc(db, 'links/ali~eda'), {ending: true}));
    await assertFails(getDoc(passport('eda')));
  });
  it('profil yoksa ya da iki taraftan biri engellediyse ziyaretçi göremez', async () => {
    await friends('ali','eda');
    await seed(db => setDoc(doc(db, 'blocks/ali~eda'), {ok:true}));
    await seed(db => setDoc(doc(db, 'blocks/veli~ali'), {ok:true}));
    await assertFails(getDoc(passport('eda')));
    await assertFails(getDoc(passport('veli')));
    await seed(db => deleteDoc(doc(db,'profiles/ali')));
    await assertFails(getDoc(passport('can')));
  });
  it('özetin alanlarını sınırlar, tarifedeki bütün ülke kodlarını kabul eder', async () => {
    for (const change of [{records:[]},{people:[]},{at:0},{seat:'2A'},{km:-1},{sec:0.5},
      {partial:1},{countries:['FI','FI']},{countries:['IST']},{count:1}]) {
      await assertFails(setDoc(passport('ali'), {...data,...change}));
    }
    const src=readFileSync('../air/data.js','utf8');
    const airports=JSON.parse(src.match(/airports:(\{.*?\})[,\n]\s*minutes:/s)[1]);
    const countries=[...new Set(Object.values(airports).map(a=>a.iso))];
    await assertSucceeds(setDoc(passport('ali'), {...data,count:countries.length,countries}));
  });
});

describe('kullanıcı adı', () => {
  const rename = (who, next, previous = null) => {
    const db = as(who), batch = writeBatch(db);
    batch.set(doc(db,'profiles',who), {handleKey: next}, {merge:true});
    if (previous) batch.delete(doc(db,'handles',previous));
    if (next) batch.set(doc(db,'handles',next), {owner:who});
    return batch.commit();
  };
  beforeEach(async () => {
    for (const who of ['ali','veli']) {
      const db=as(who);
      await setDoc(doc(db,'names',who),{ok:true});
      await seed(x=>setDoc(doc(x,'profiles',who),{name:who,priv:true,cs:{mat:[30,7]}}));
    }
  });
  it('Türkçe adla giriş için yalnızca tekil sorgu açık, sahiplik ve eski veriler korunur', async () => {
    const a=as('ali'), guest=env.unauthenticatedContext().firestore();
    await setDoc(doc(a,'users/uid_ali'),{log:[{m:42}]});
    await friends('ali','veli');
    await seed(db=>setDoc(doc(db,'links/ali~veli/msgs/ilk'),{from:'ali',text:'selam'}));
    await assertSucceeds(rename('ali','-e7al-131-15f'));
    assert.deepEqual((await getDoc(doc(guest,'handles/-e7al-131-15f'))).data(),{owner:'ali'});
    await assertFails(getDocs(collection(guest,'handles')));
    await assertFails(getDocs(collection(a,'handles')));
    await assertFails(getDoc(doc(guest,'profiles/ali')));
    await assertFails(getDoc(doc(as('veli'),'users/uid_ali')));
    assert.equal((await getDoc(doc(a,'users/uid_ali'))).data().log[0].m,42);
    assert.equal((await getDoc(doc(a,'links/ali~veli/msgs/ilk'))).data().text,'selam');
    await assertSucceeds(updateDoc(doc(a,'profiles/ali'),{name:'Ali'}));
    await assertSucceeds(rename('ali','dersim','-e7al-131-15f'));
    assert.equal((await getDoc(doc(a,'handles/-e7al-131-15f'))).exists(),false);
    await assertSucceeds(rename('ali',null,'dersim'));
    assert.equal((await getDoc(doc(a,'handles/dersim'))).exists(),false);
    assert.deepEqual((await getDoc(doc(a,'profiles/ali'))).data(),{name:'Ali',priv:true,cs:{mat:[30,7]},handleKey:null});
    await assertFails(deleteDoc(doc(a,'names/ali')));
  });
  it('bağımsız, sahte veya yarım yönlendirmelere izin vermez',async () => {
    const a=as('ali'), v=as('veli');
    await assertFails(setDoc(doc(a,'handles/yenisi'),{owner:'ali'}));
    await assertFails(updateDoc(doc(a,'profiles/ali'),{handleKey:'yenisi'}));
    await assertSucceeds(rename('ali','yenisi'));
    await assertFails(deleteDoc(doc(a,'handles/yenisi')));
    await assertFails(deleteDoc(doc(a,'profiles/ali')));
    await assertFails(rename('ali','baska'));
    await assertFails(setDoc(doc(v,'handles/yenisi'),{owner:'veli'}));
    await assertFails(deleteDoc(doc(v,'handles/yenisi')));
    await assertFails(updateDoc(doc(v,'profiles/veli'),{handleKey:'yenisi'}));
    await assertFails(updateDoc(doc(v,'profiles/ali'),{handleKey:null}));
    await assertFails(setDoc(doc(as('yenisi'),'names/yenisi'),{ok:true}));
    await assertFails(setDoc(doc(as('yenisi'),'profiles/yenisi'),{name:'test'}));
    await assertFails(rename('veli','ali'));
  });
  it('ilk adı, mevcut kayıtları ve biçim sınırlarını korur',async () => {
    await seed(async db=>{
      await setDoc(doc(db,'profiles/eski'),{name:'Eski'});
      await setDoc(doc(db,'stats/baska'),{total:42});
      await setDoc(doc(db,'names/musaitdegil'),{ok:true});
    });
    for(const key of ['ali','veli','eski','baska','musaitdegil','studora','ab','-e7-131','Xyz','a-b','abc def','a'.repeat(21)]){
      await assertFails(rename('ali',key));
    }
    await assertSucceeds(rename('ali','-11f'.repeat(20)));
  });
  it('eşzamanlı iki talepten yalnız biri adı alır',async () => {
    const requests=await Promise.allSettled(['ali','veli'].map(who=>rename(who,'ortak')));
    assert.equal(requests.filter(r=>r.status==='fulfilled').length,1);
    const a=as('ali'), owner=(await getDoc(doc(a,'handles/ortak'))).data().owner;
    await seed(async db=>{for(const who of ['ali','veli'])assert.equal((await getDoc(doc(db,'profiles',who))).data().handleKey,who===owner?'ortak':undefined)});
  });
});

describe('geçiş süresi: açık kalmış eski sayfalar', () => {
  const gun = new Date().toISOString().slice(0, 10);
  const eski = { days: {}, td: { [gun]: 90 }, tn: {}, qd: {}, total: 90, streak: 1, d: gun, left: 4, pct: 10, track: 's', xp: 18, level: 1, earnedBadges: ['first'] };
  it('eski istatistik yazımı ve sıralama sorgusu çalışır', async () => {
    const ref = doc(as('ali'), 'stats', 'ali');
    await assertSucceeds(setDoc(ref, eski)); await assertSucceeds(setDoc(ref, { ...eski, td: { [gun]: 91 } }, { merge: true }));
    await assertSucceeds(getDocs(query(collection(as('veli'), 'stats'), where(new FieldPath('td', gun), '>', 0))));
    await assertSucceeds(getDocs(query(collection(as('veli'), 'profiles'), where(documentId(), 'in', ['ali', 'can']))));
  });
  it('yeni sürümün yazdığı kaydı eski sürüm bozamaz', async () => {
    const ref = doc(as('ali'), 'stats', 'ali');
    await assertSucceeds(setDoc(ref, { ...eski, td: {}, total: 0, xp: 0, earnedBadges: [], priv: true, gk: '', gm: 0, gn: 0, sk: '', sn: 0, cs: {}, rec: {}, at: serverTimestamp(), b: { x: 0, m: 0, at: serverTimestamp() } }));
    await assertFails(setDoc(ref, { ...eski, td: { [gun]: 900 } }, { merge: true }));
    await assertFails(getDoc(doc(as('veli'), 'stats', 'ali')));
  });
  it('gizli hesabın ders bilgisi eski sürümden de olsa profile yazılamaz', async () => {
    const ref = doc(as('ali'), 'profiles', 'ali');
    await assertSucceeds(setDoc(ref, { name: 'Ali', cs: { mat: [10, 3] } })); await assertSucceeds(updateDoc(ref, { rec: { tot: 5 } }));
    await assertSucceeds(updateDoc(ref, { nt: { t: 'Selam', g: '', at: Date.now() } }));
    await assertSucceeds(updateDoc(ref, { priv: true })); await assertFails(updateDoc(ref, { cs: { mat: [20, 2] } })); await assertFails(getDoc(doc(as('veli'), 'profiles', 'ali')));
  });
});
