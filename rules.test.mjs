// Studora firestore.rules testleri. Çalıştır: npm install && npm test   (Java ve internet gerekir, emulator indirilir)
import { before, after, beforeEach, describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, collection, writeBatch, serverTimestamp, Timestamp, arrayUnion, increment } from 'firebase/firestore';

let env;
const DAY = 864e5;
const spDay = () => Math.floor((Date.now() + 10800000) / DAY);
const as = n => env.authenticatedContext('uid_' + n, { email: n + '@users.yks.invalid' }).firestore();
const seed = fn => env.withSecurityRulesDisabled(async c => fn(c.firestore()));
const friends = (a, b) => seed(db => setDoc(doc(db, 'links', [a, b].sort().join('~')), { users: [a, b].sort(), from: a, ok: true }));
const rlBatch = (db, f) => { const b = writeBatch(db); b.set(doc(db, 'rl', 'ali'), { [f]: serverTimestamp() }, { merge: true }); return b; };
const newPost = (db, extra = {}) => { const b = rlBatch(db, 'post'); b.set(doc(collection(db, 'posts')), { uid: 'ali', text: 'merhaba', kind: 'text', image: '', createdAt: serverTimestamp(), ...extra }); return b.commit(); };

before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-studora', firestore: { rules: readFileSync('../firestore.rules', 'utf8') } }); });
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
  it('satın alma: doğru fiyat geçer, yanlış fiyat reddedilir', async () => {
    await seed(db => setDoc(doc(db, 'sp', 'ali'), { earned: 500, bal: 500, spent: 0, day: spDay(), dayEarn: 0, last: 'seed' }));
    const buy = (id, a, bal) => { const db = as('ali'), b = writeBatch(db);
      b.set(doc(db, 'sp', 'ali', 'tx', 'buy:' + id), { y: 'buy', a, d: '2026-12-12', t: serverTimestamp(), i: id });
      b.set(doc(db, 'sp', 'ali', 'inv', id), { n: id, t: serverTimestamp() });
      b.set(doc(db, 'sp', 'ali'), { earned: 500, bal, spent: 500 - bal, day: spDay(), dayEarn: 0, last: 'buy:' + id }); return b.commit(); };
    await assertFails(buy('th1', -1, 499));
    await assertSucceeds(buy('th1', -100, 400));
  });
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

describe('çalışma odası yöneticileri ve oda kodu', () => {
  const mk = (extra = {}) => seed(db => setDoc(doc(db, 'rooms', 'r1'), { name: 'Oda', topic: '', owner: 'ali', vis: 'priv', members: ['ali', 'veli', 'can', 'deniz'], admins: ['veli'], banned: [], theme: 1, code: '12345', createdAt: Timestamp.now(), ...extra }));
  const R = n => doc(as(n), 'rooms', 'r1');
  it('yalnızca kurucu yönetici atar; yönetici ancak üyeyi atayabilir', async () => {
    await mk({ admins: [] });
    await assertFails(updateDoc(R('veli'), { admins: ['veli'] }));
    await assertSucceeds(updateDoc(R('ali'), { admins: ['veli'] }));
    await assertFails(updateDoc(R('ali'), { admins: ['zeki'] }));
  });
  it('yönetici üyeyi çıkarır; kurucuyu ve başka yöneticiyi çıkaramaz', async () => {
    await mk({ admins: ['veli', 'can'] });
    await assertSucceeds(updateDoc(R('veli'), { members: ['ali', 'veli', 'can'], banned: ['deniz'] }));
    await assertFails(updateDoc(R('veli'), { members: ['veli', 'can'], banned: ['ali'] }));
    await assertFails(updateDoc(R('veli'), { members: ['ali', 'veli'], banned: ['can'] }));
  });
  it('yönetici ad, tema, tür ve yönetici listesini değiştiremez; sıradan üye hiçbir şey yapamaz', async () => {
    await mk();
    await assertFails(updateDoc(R('veli'), { name: 'Yeni' }));
    await assertFails(updateDoc(R('veli'), { vis: 'pub' }));
    await assertFails(updateDoc(R('veli'), { admins: ['veli', 'can'] }));
    await assertFails(updateDoc(R('can'), { coff: true }));
    await assertFails(updateDoc(R('can'), { members: ['ali', 'veli', 'can'], banned: ['deniz'] }));
  });
  it('kurucu ve yönetici oda kodunu kapatıp açar', async () => {
    await mk();
    await assertSucceeds(updateDoc(R('veli'), { coff: true }));
    await assertSucceeds(updateDoc(R('ali'), { coff: false }));
    await assertFails(updateDoc(R('veli'), { coff: 'evet' }));
  });
  it('kod kapalıyken koda katılınamaz, açıkken katılınır', async () => {
    await mk({ members: ['ali'], admins: [], coff: true });
    await seed(db => setDoc(doc(db, 'roomCodes', '12345'), { rid: 'r1' }));
    const b = writeBatch(as('zeki')); b.set(doc(as('zeki'), 'joinReq', 'zeki'), { code: '12345', t: serverTimestamp() }); b.set(doc(as('zeki'), 'rl', 'zeki'), { jn: serverTimestamp() }, { merge: true }); await assertSucceeds(b.commit());
    await assertFails(updateDoc(doc(as('zeki'), 'rooms', 'r1'), { members: arrayUnion('zeki'), 'jt.zeki': serverTimestamp() }));
    await seed(db => updateDoc(doc(db, 'rooms', 'r1'), { coff: false }));
    await assertSucceeds(updateDoc(doc(as('zeki'), 'rooms', 'r1'), { members: arrayUnion('zeki'), 'jt.zeki': serverTimestamp() }));
  });
  it('yönetici ayrılırken yöneticilikten de düşer', async () => {
    await mk();
    await assertFails(updateDoc(R('veli'), { members: ['ali', 'can', 'deniz'] }));
    await assertSucceeds(updateDoc(R('veli'), { members: ['ali', 'can', 'deniz'], admins: [] }));
  });
  it('yönetici gizli odaya arkadaşını davet eder ve başkasının mesajını siler; üye yapamaz', async () => {
    await mk();
    await friends('veli', 'zeki'); await friends('can', 'zeki');
    const inv = (n) => setDoc(doc(as(n), 'roomInv', 'r1~zeki'), { rid: 'r1', to: 'zeki', from: n, name: 'Oda', t: serverTimestamp() });
    await assertSucceeds(inv('veli'));
    await assertFails(inv('can'));
    await seed(db => setDoc(doc(db, 'rooms', 'r1', 'msgs', 'm1'), { from: 'can', text: 'x', t: Timestamp.now() }));
    await assertFails(deleteDoc(doc(as('deniz'), 'rooms', 'r1', 'msgs', 'm1')));
    await assertSucceeds(deleteDoc(doc(as('veli'), 'rooms', 'r1', 'msgs', 'm1')));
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
