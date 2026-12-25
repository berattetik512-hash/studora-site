// Geçiş süresi bittikten sonraki (kalıcı) kurallar: gizli hesap, engel, şikâyet, SP ve sıralama sınırları, hesap silme, hız sınırları.
import assert from 'node:assert/strict';
import { before, after, beforeEach, describe, it } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertSucceeds, assertFails } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, getDocs, deleteDoc, updateDoc, collection, query, where, limit, writeBatch, serverTimestamp, Timestamp, increment, deleteField, arrayUnion } from 'firebase/firestore';

let env;
const src = readFileSync('../firestore.rules', 'utf8');
const TARIH = /timestamp\.date\(\d+, \d+, \d+\)/;
assert.equal(src.match(new RegExp(TARIH, 'g')).length, 1, 'geçiş tarihi tek yerde durmalı');
const rules = src.replace(TARIH, 'timestamp.date(2020, 1, 1)');
const MIN = 60000, DAY = 864e5;
const spDay = () => Math.floor((Date.now() + 10800000) / DAY);
const as = n => env.authenticatedContext('uid_' + n, { email: n + '@users.yks.invalid' }).firestore();
const seed = fn => env.withSecurityRulesDisabled(async c => fn(c.firestore()));
const ago = ms => Timestamp.fromMillis(Date.now() - ms);
const friends = (a, b) => seed(db => setDoc(doc(db, 'links', [a, b].sort().join('~')), { users: [a, b].sort(), from: a, ok: true }));
const block = (a, b) => seed(db => setDoc(doc(db, 'blocks', a + '~' + b), { t: Timestamp.now(), from: a, to: b }));
// Uygulamanın yaptığı gibi: asıl belge ve hız kaydı aynı toplu yazıda
const kova = (b, db, n, f, id, devam) => b.set(doc(db, 'rl', n), { [f]: devam ? { n: increment(1), i: id } : { t: serverTimestamp(), n: 1, i: id } }, { merge: true });
const put = (n, f, path, data, devam) => { const db = as(n), b = writeBatch(db); kova(b, db, n, f, path.split('/').pop(), devam); b.set(doc(db, path), data); return b.commit(); };
const gunu = ms => new Date(ms + 3 * 36e5).toISOString().slice(0, 10), today = gunu(Date.now());   // Türkiye günü
const stat = (extra = {}) => ({ days: {}, td: {}, tn: {}, qd: {}, total: 0, streak: 0, d: today, gk: '', gm: 0, gn: 0, sk: '', sn: 0, left: 0, pct: 0, track: 's', xp: 0, level: 1, earnedBadges: [], cs: {}, rec: {}, priv: false, at: serverTimestamp(), b: { x: 0, m: 0, at: serverTimestamp() }, ...extra });
const JPG = 'data:image/jpeg;base64,/9j/4AAQ', GIF = 'https://media.giphy.com/media/abcDEF123/200.gif';

before(async () => { env = await initializeTestEnvironment({ projectId: 'demo-studora', firestore: { rules } }); });
after(async () => { await env.cleanup(); });
beforeEach(async () => { await env.clearFirestore(); });

describe('sıralama: süre gerçek zamandan hızlı artamaz', () => {
  const ref = n => doc(as(n), 'stats', 'ali');
  it('ilk yazış: başlangıç kaydı doğru olmalı, dakika sıfırdan başlamalı', async () => {
    await assertFails(setDoc(ref('ali'), stat({ gk: today, gm: 600 })));
    await assertFails(setDoc(ref('ali'), stat({ b: { x: 9000, m: 0, at: serverTimestamp() } })));
    await assertFails(setDoc(ref('ali'), stat({ at: ago(DAY) })));
    const { at, ...eski } = stat(); await assertFails(setDoc(ref('ali'), eski));
    await assertFails(setDoc(ref('veli'), stat()));
    await assertSucceeds(setDoc(ref('ali'), stat({ gk: today, gm: 1 })));
  });
  it('son yazıştan 30 dakika sonra en çok 33 dakika eklenir', async () => {
    await seed(db => setDoc(doc(db, 'stats', 'ali'), stat({ at: ago(30 * MIN), gk: today, gm: 100, b: { x: 0, m: 0, at: ago(DAY) } })));
    const yaz = m => updateDoc(ref('ali'), { gm: m, at: serverTimestamp() });
    await assertFails(yaz(140)); await assertSucceeds(yaz(131)); await assertFails(yaz(160)); await assertSucceeds(yaz(132));
  });
  it('yeni gün sıfırdan sayılır; bekleyip güne dolu dakikayla başlanamaz', async () => {
    const yarin = gunu(Date.now() + DAY), dun = gunu(Date.now() - DAY);
    await seed(db => setDoc(doc(db, 'stats', 'ali'), stat({ at: ago(3 * DAY), gk: dun, gm: 400, b: { x: 0, m: 0, at: ago(3 * DAY) } })));
    const yaz = (gk, gm) => updateDoc(ref('ali'), { gk, gm, at: serverTimestamp() }), gecen = Math.floor((Date.now() + 3 * 36e5) % DAY / MIN);
    await assertFails(yaz(today, 1441)); await assertFails(yaz(yarin, 1200));
    if (gecen + 250 < 1440) await assertFails(yaz(today, gecen + 250));
    await assertSucceeds(yaz(today, Math.min(1440, gecen)));
  });
  it('alanların tamamı doluyken de işlem sınırına takılmaz', async () => {
    const gunler = hi => Object.fromEntries([...Array(7)].map((_, i) => [gunu(Date.now() - i * DAY), hi - i])), b = { x: 9000, m: 60000, at: ago(40 * DAY) };
    const dolu = { days: gunler(300), td: gunler(200), tn: gunler(9), qd: gunler(150), total: 61000, streak: 30, gk: today, gm: 20, gn: 9, sk: today, sn: 150, left: 40, pct: 55, xp: 9100, level: 22,
      earnedBadges: [...Array(28)].map((_, i) => 'r' + i), cs: Object.fromEntries([...Array(30)].map((_, i) => ['d' + i, [50, i]])), rec: { tot: 1, bw: 2, bd: 3, bdd: today, ls: 4, bs: 5, tp: 6 } };
    await seed(db => setDoc(doc(db, 'stats', 'ali'), stat({ ...dolu, at: ago(5 * MIN), b })));
    const { b: _, ...yeni } = stat({ ...dolu, gm: 25, total: 61005, xp: 9101 });
    await assertSucceeds(setDoc(ref('ali'), yeni, { mergeFields: Object.keys(yeni) }));
  });
  it('eski kayıt bir kez başlangıç alır, sonra değiştirilemez', async () => {
    await seed(db => setDoc(doc(db, 'stats', 'ali'), { td: { [today]: 200 }, days: {}, tn: {}, total: 40000, xp: 8000, level: 21, d: today }));
    await assertFails(setDoc(ref('ali'), stat({ total: 40000, xp: 8000, level: 21, gk: today, gm: 1, b: { x: 99999, m: 40000, at: serverTimestamp() } }), { merge: true }));
    await assertSucceeds(setDoc(ref('ali'), stat({ total: 40010, xp: 8002, level: 21, gk: today, gm: 1, b: { x: 8000, m: 40000, at: serverTimestamp() } }), { merge: true }));
    await assertFails(updateDoc(ref('ali'), { 'b.x': 50000, at: serverTimestamp() }));
    await assertSucceeds(updateDoc(ref('ali'), { priv: true, at: serverTimestamp() }));
  });
  it('seviye XP ile tutarlı olmalı; XP ve toplam süre pay dışında gerçek zamanla sınırlı', async () => {
    await assertSucceeds(setDoc(ref('ali'), stat({ xp: 5000, level: 16, total: 15000 })));
    const dene = x => setDoc(ref('ali'), { ...x, at: serverTimestamp() }, { mergeFields: [...Object.keys(x), 'at'] });
    await assertFails(dene({ level: 100 })); await assertFails(dene({ level: 18 }));
    await assertFails(dene({ xp: 133650, level: 100 })); await assertFails(dene({ xp: 5200, level: 17 }));
    await assertFails(dene({ total: 16000 }));
    await seed(db => updateDoc(doc(db, 'stats', 'ali'), { 'b.at': ago(10 * DAY) }));
    await assertSucceeds(dene({ xp: 5200, level: 16, total: 16000 }));
  });
  it('soru ve konu sayıları makul sınırda', async () => {
    await assertFails(setDoc(ref('ali'), stat({ sk: today, sn: 2001 }))); await assertFails(setDoc(ref('ali'), stat({ gk: today, gn: 301 })));
    await assertFails(setDoc(ref('ali'), stat({ gk: today, gm: 'çok' }))); await assertSucceeds(setDoc(ref('ali'), stat({ gk: today, gn: 40, sk: today, sn: 250 })));
  });
  it('kayıt silinip baştan açılamaz', async () => {
    await assertSucceeds(setDoc(ref('ali'), stat())); await assertFails(deleteDoc(ref('ali')));
    await assertSucceeds(setDoc(doc(as('ali'), 'gone', 'ali'), { t: serverTimestamp() })); await assertSucceeds(deleteDoc(ref('ali')));
  });
});

describe('gizli hesap ve engel', () => {
  const oku = (n, path = 'stats/ali') => getDoc(doc(as(n), path));
  const liste = (n, ...w) => getDocs(query(collection(as(n), 'stats'), ...w));
  it('gizli hesabın istatistiği yalnızca kendisine ve arkadaşına açık', async () => {
    await seed(db => setDoc(doc(db, 'stats', 'ali'), stat({ priv: true, gk: today })));
    await friends('ali', 'veli');
    await assertSucceeds(oku('ali')); await assertSucceeds(oku('veli')); await assertFails(oku('can'));
    await seed(db => updateDoc(doc(db, 'links', 'ali~veli'), { ending: true })); await assertFails(oku('veli'));
  });
  it('işareti yazılmamış eski kayıtta profildeki ayara bakılır', async () => {
    await seed(async db => { await setDoc(doc(db, 'stats', 'ali'), { td: { [today]: 90 }, total: 90 }); await setDoc(doc(db, 'profiles', 'ali'), { name: 'Ali', priv: true }); });
    await assertFails(oku('can'));
    await seed(db => updateDoc(doc(db, 'profiles', 'ali'), { priv: false })); await assertSucceeds(oku('can'));
    await seed(db => deleteDoc(doc(db, 'profiles', 'ali'))); await assertSucceeds(oku('can'));
    await assertSucceeds(oku('can', 'stats/yok'));
  });
  it('sıralama yalnızca açık hesapları listeler', async () => {
    await seed(async db => { await setDoc(doc(db, 'stats', 'ali'), stat({ priv: true, gk: today, td: { [today]: 90 } })); await setDoc(doc(db, 'stats', 'veli'), stat({ gk: today, td: { [today]: 50 } })); });
    await assertFails(liste('can')); await assertFails(liste('can', where('gk', '==', today))); await assertFails(liste('can', where('td.' + today, '>', 0)));
    const q = await assertSucceeds(liste('can', where('priv', '==', false), where('gk', '==', today), limit(500)));
    assert.deepEqual(q.docs.map(d => d.id), ['veli']);
  });
  it('engellediğin kişi profilini, istatistiğini ve tek tek gönderini açamaz', async () => {
    await seed(async db => { await setDoc(doc(db, 'stats', 'ali'), stat()); await setDoc(doc(db, 'profiles', 'ali'), { name: 'Ali' });
      await setDoc(doc(db, 'posts', 'p1'), { uid: 'ali', text: 'x', kind: 'text', image: '', createdAt: Timestamp.now() }); });
    for (const p of ['stats/ali', 'profiles/ali', 'posts/p1']) await assertSucceeds(oku('can', p));
    await block('ali', 'can');
    for (const p of ['stats/ali', 'profiles/ali', 'posts/p1']) { await assertFails(oku('can', p)); await assertSucceeds(oku('veli', p)); await assertSucceeds(oku('ali', p)); }
  });
  it('engel kaydı: engelleyen yazar, engellenen yalnızca kendisiyle ilgili olanı görür', async () => {
    const yaz = (n, id, d) => setDoc(doc(as(n), 'blocks', id), d);
    await assertSucceeds(yaz('ali', 'ali~can', { t: serverTimestamp(), from: 'ali', to: 'can' }));
    await assertFails(yaz('ali', 'ali~veli', { t: serverTimestamp() })); await assertFails(yaz('ali', 'ali~veli', { t: serverTimestamp(), from: 'ali', to: 'can' }));
    await assertFails(yaz('can', 'ali~veli', { t: serverTimestamp(), from: 'ali', to: 'veli' }));
    const q = (n, f, v) => getDocs(query(collection(as(n), 'blocks'), where(f, '==', v)));
    assert.equal((await assertSucceeds(q('can', 'to', 'can'))).size, 1); assert.equal((await assertSucceeds(q('ali', 'from', 'ali'))).size, 1);
    await assertFails(q('veli', 'to', 'can')); await assertFails(getDocs(collection(as('can'), 'blocks')));
    await assertFails(deleteDoc(doc(as('can'), 'blocks', 'ali~can'))); await assertSucceeds(deleteDoc(doc(as('ali'), 'blocks', 'ali~can')));
  });
  it('profiller toplu listelenemez; adlar da', async () => {
    await assertFails(getDocs(collection(as('can'), 'profiles'))); await assertFails(getDocs(collection(as('can'), 'names')));
    await assertSucceeds(getDocs(query(collection(as('studora'), 'profiles'), where('priv', '==', true))));
  });
  it('gizli profilde eski sürümden kalan ders bilgisi varsa yalnızca arkadaş açar; resmî hesap temizler', async () => {
    await seed(db => setDoc(doc(db, 'profiles', 'ali'), { name: 'Ali', priv: true, cs: { mat: [30, 7] }, rec: { tot: 5 } })); await friends('ali', 'veli');
    await assertFails(oku('can', 'profiles/ali')); await assertSucceeds(oku('veli', 'profiles/ali'));
    await assertFails(updateDoc(doc(as('studora'), 'profiles', 'ali'), { cs: deleteField() }));
    await assertSucceeds(updateDoc(doc(as('studora'), 'profiles', 'ali'), { cs: deleteField(), rec: deleteField() }));
    await assertSucceeds(oku('can', 'profiles/ali'));
  });
  it('not metnini yalnızca arkadaş okur, beğeni eskisi gibi çalışır', async () => {
    await friends('ali', 'veli'); const at = Date.now() - 1000, n = String(at), a = as('ali'), b = writeBatch(a);
    await seed(db => setDoc(doc(db, 'profiles', 'ali'), { name: 'Ali' }));
    b.set(doc(a, 'profiles', 'ali'), { nt: { at } }, { merge: true }); b.set(doc(a, 'profiles', 'ali', 'notes', n), { t: 'Merhaba', g: '', at }); await assertSucceeds(b.commit());
    await assertSucceeds(oku('veli', 'profiles/ali/notes/' + n)); await assertFails(oku('can', 'profiles/ali/notes/' + n));
    await assertFails(setDoc(doc(as('veli'), 'profiles', 'ali', 'notes', '5'), { t: 'x', g: '', at: 5 }));
    await assertFails(setDoc(doc(a, 'profiles', 'ali', 'notes', '7'), { t: 'x', g: 'https://kotu.example/a.gif', at: 7 }));
    await assertSucceeds(setDoc(doc(as('veli'), 'profiles', 'ali', 'notes', n, 'likes', 'veli'), { createdAt: serverTimestamp() }));
    await assertFails(setDoc(doc(as('can'), 'profiles', 'ali', 'notes', n, 'likes', 'can'), { createdAt: serverTimestamp() }));
    await assertSucceeds(deleteDoc(doc(a, 'profiles', 'ali', 'notes', n)));
  });
});

describe('profil içeriği', () => {
  const yaz = (d, n = 'ali') => setDoc(doc(as(n), 'profiles', 'ali'), d, { merge: true });
  it('kayıt ekranının yazdığı alanlar geçer', async () => {
    await assertSucceeds(yaz({ name: 'Ali', bio: '', country: 'TR', photo: JPG, city: 'Afyonkarahisar', exam: 'yks', parts: ['tyt', 'ayt'] }));
    await assertSucceeds(yaz({ priv: true })); await assertSucceeds(yaz({ fc: 12 })); await assertSucceeds(yaz({ nt: { at: Date.now() } })); await assertSucceeds(yaz({ nt: null }));
  });
  it('uzun ad, yabancı resim, bilinmeyen alan ve ders bilgisi reddedilir', async () => {
    await assertSucceeds(yaz({ name: 'Ali' }));
    for (const d of [{ name: 'a'.repeat(31) }, { bio: 'a'.repeat(161) }, { photo: 'https://kotu.example/a.jpg' }, { photo: 'data:image/svg+xml;base64,AA' }, { city: 'a'.repeat(31) }, { country: 'TURK' },
      { priv: 'evet' }, { fc: -1 }, { verified: true }, { cs: { mat: [1, 2] } }, { rec: { tot: 9 } }, { nt: { at: Date.now(), t: 'metin' } }, { nt: { at: Date.now() + DAY } }, { parts: ['a', 'b', 'c', 'd', 'e', 'f', 'g'] }]) await assertFails(yaz(d));
    await assertFails(yaz({ name: 'X' }, 'veli'));
  });
  it('eski kayıttaki fazlalık kaydetmeyi engellemez, sahibi eski ders bilgisini silebilir', async () => {
    await seed(db => setDoc(doc(db, 'profiles', 'ali'), { name: 'a'.repeat(60), eski: 1, cs: { mat: [1, 2] }, rec: { tot: 1 } }));
    await assertSucceeds(yaz({ bio: 'yeni' })); await assertSucceeds(yaz({ cs: deleteField(), rec: deleteField() }));
  });
  it('resmî hesap yalnızca boşaltabilir', async () => {
    await seed(db => setDoc(doc(db, 'profiles', 'ali'), { name: 'Kötü', bio: 'x', photo: JPG }));
    await assertFails(yaz({ name: 'Başka' }, 'studora')); await assertFails(yaz({ priv: true }, 'studora')); await assertFails(yaz({ photo: '' }, 'veli'));
    await assertSucceeds(yaz({ photo: '', bio: '', name: '' }, 'studora'));
  });
});

describe('şikâyet ve kaldırma', () => {
  const gonderi = () => seed(async db => { await setDoc(doc(db, 'posts', 'p1'), { uid: 'veli', text: 'kötü', kind: 'text', image: '', createdAt: Timestamp.now() });
    await setDoc(doc(db, 'posts', 'p1', 'comments', 'c1'), { from: 'can', text: 'kötü yorum', t: Timestamp.now() }); await setDoc(doc(db, 'posts', 'p1', 'likes', 'can'), { t: Timestamp.now() });
    await setDoc(doc(db, 'posts', 'p1', 'comments', 'c1', 'likes', 'eda'), { t: Timestamp.now() }); await setDoc(doc(db, 'posts', 'p1', 'views', 'can'), { t: Timestamp.now() }); await setDoc(doc(db, 'posts', 'p1', 'meta', 'vc'), { n: 1 }); });
  const s = (extra = {}) => ({ by: 'ali', k: 'post', u: 'veli', p: 'p1', r: 'uygunsuz', n: '', x: 'kötü', t: serverTimestamp(), ...extra });
  it('gönderi, yorum ve hesap bildirilir; aynısı ikinci kez bildirilemez', async () => {
    await gonderi();
    await assertSucceeds(put('ali', 'rep', 'reports/ali~p~p1', s())); await assertFails(put('ali', 'rep', 'reports/ali~p~p1', s(), true));
    await assertSucceeds(put('ali', 'rep', 'reports/ali~c~p1~c1', s({ k: 'com', u: 'can', c: 'c1' }), true));
    const { p, ...u } = s({ k: 'user' }); await assertSucceeds(put('ali', 'rep', 'reports/ali~u~veli', u, true));
  });
  it('uydurma, başkası adına ya da sınırsız bildirim reddedilir', async () => {
    await gonderi();
    await assertFails(setDoc(doc(as('ali'), 'reports', 'ali~p~p1'), s())); await assertFails(put('ali', 'rep', 'reports/ali~p~p1', s({ u: 'can' })));
    await assertFails(put('ali', 'rep', 'reports/ali~p~yok', s({ p: 'yok' }))); await assertFails(put('ali', 'rep', 'reports/rasgele', s()));
    await assertFails(put('ali', 'rep', 'reports/ali~p~p1', s({ by: 'can' }))); await assertFails(put('ali', 'rep', 'reports/ali~p~p1', s({ r: 'bilmem' })));
    await assertFails(put('ali', 'rep', 'reports/ali~p~p1', s({ n: 'a'.repeat(301) })));
    await seed(db => setDoc(doc(db, 'rl', 'ali'), { rep: { t: ago(5 * MIN), n: 15, i: 'x' } })); await assertFails(put('ali', 'rep', 'reports/ali~p~p1', s(), true));
  });
  it('şikâyetleri yalnızca resmî hesap görür ve kapatır', async () => {
    await gonderi(); await put('ali', 'rep', 'reports/ali~p~p1', s());
    await assertFails(getDoc(doc(as('ali'), 'reports', 'ali~p~p1'))); await assertFails(getDocs(collection(as('veli'), 'reports')));
    await assertSucceeds(getDocs(collection(as('studora'), 'reports'))); await assertSucceeds(deleteDoc(doc(as('studora'), 'reports', 'ali~p~p1')));
  });
  for (const kim of ['studora', 'veli']) it(kim + ' gönderiyi altındakilerle birlikte siler; başkası silemez', async () => {
    await gonderi();
    const sil = n => { const db = as(n), b = writeBatch(db); for (const p of ['posts/p1/comments/c1/likes/eda', 'posts/p1/comments/c1', 'posts/p1/likes/can', 'posts/p1/views/can', 'posts/p1/meta/vc', 'posts/p1']) b.delete(doc(db, p)); return b.commit(); };
    await assertFails(sil('can')); await assertFails(deleteDoc(doc(as(kim), 'posts/p1/views/can'))); await assertSucceeds(sil(kim));
  });
  it('resmî hesap tek yorumu kaldırabilir; silinmiş gönderinin kalıntısı temizlenebilir', async () => {
    await gonderi(); await assertFails(deleteDoc(doc(as('ali'), 'posts/p1/comments/c1'))); await assertSucceeds(deleteDoc(doc(as('studora'), 'posts/p1/comments/c1')));
    await assertFails(deleteDoc(doc(as('ali'), 'posts/p1/likes/can'))); await seed(db => deleteDoc(doc(db, 'posts/p1'))); await assertSucceeds(deleteDoc(doc(as('veli'), 'posts/p1/likes/can')));
  });
});

describe('hız sınırları', () => {
  const istek = (a, b, devam) => put(a, 'fr', 'links/' + [a, b].sort().join('~'), { users: [a, b].sort(), from: a, ok: false }, devam);
  it('arkadaşlık isteği: kayıtsız, sıralaması bozuk ve sınır üstü reddedilir', async () => {
    await assertFails(setDoc(doc(as('ali'), 'links', 'ali~veli'), { users: ['ali', 'veli'], from: 'ali', ok: false }));
    await assertSucceeds(istek('ali', 'veli')); await assertFails(istek('ali', 'can')); await assertSucceeds(istek('ali', 'can', true));
    await assertFails(put('ali', 'fr', 'links/zeki~ali', { users: ['zeki', 'ali'], from: 'ali', ok: false }, true));
    await seed(db => setDoc(doc(db, 'rl', 'ali'), { fr: { t: ago(59 * MIN), n: 20, i: 'x' } })); await assertFails(istek('ali', 'eda', true)); await assertFails(istek('ali', 'eda'));
    await seed(db => setDoc(doc(db, 'rl', 'ali'), { fr: { t: ago(61 * MIN), n: 20, i: 'x' } })); await assertSucceeds(istek('ali', 'eda'));
  });
  it('tek artışla iki istek yazılamaz, sayaç elle sıfırlanamaz', async () => {
    const db = as('ali'), b = writeBatch(db); kova(b, db, 'ali', 'fr', 'ali~veli');
    for (const u of ['veli', 'can']) b.set(doc(db, 'links', ['ali', u].sort().join('~')), { users: ['ali', u].sort(), from: 'ali', ok: false }); await assertFails(b.commit());
    await seed(x => setDoc(doc(x, 'rl', 'ali'), { fr: { t: ago(MIN), n: 20, i: 'x' }, msg: { t: ago(MIN / 2), n: 3, i: 'x' } }));
    for (const d of [{ fr: { t: serverTimestamp(), n: 1, i: 'y' } }, { fr: deleteField() }, { fr: { n: 1 } }, { msg: { n: increment(2), i: 'y' } }]) await assertFails(setDoc(doc(db, 'rl', 'ali'), d, { merge: true }));
    await assertFails(deleteDoc(doc(db, 'rl', 'ali')));
  });
  it('mesaj: dakikada 40; resim biçimi sınırlı', async () => {
    await friends('ali', 'veli'); let i = 0; const m = (extra = {}, devam) => put('ali', 'msg', 'links/ali~veli/msgs/m' + (++i), { from: 'ali', text: 'selam', t: serverTimestamp(), ...extra }, devam);
    await assertFails(setDoc(doc(as('ali'), 'links/ali~veli/msgs/x'), { from: 'ali', text: 'x', t: serverTimestamp() }));
    await assertSucceeds(m()); await assertSucceeds(m({ image: JPG }, true)); await assertSucceeds(m({ image: GIF + '?ct=s' }, true));
    await assertFails(m({ image: 'https://kotu.example/iz.png' }, true)); await assertFails(m({ image: 'data:image/svg+xml;base64,AA' }, true));
    await seed(db => setDoc(doc(db, 'rl', 'ali'), { msg: { t: ago(20000), n: 40, i: 'x' } })); await assertFails(m({}, true));
    await seed(db => setDoc(doc(db, 'rl', 'ali'), { msg: { t: ago(61000), n: 40, i: 'x' } })); await assertSucceeds(m());
  });
  it('grup, grup mesajı, oda, oda mesajı, kart seti ve hata kaydı da sayılır', async () => {
    await friends('ali', 'veli');
    const g = { name: 'Grup', owner: 'ali', members: ['ali', 'veli'], theme: 1, createdAt: serverTimestamp() };
    await assertFails(setDoc(doc(as('ali'), 'groups', 'g0'), g)); await assertSucceeds(put('ali', 'grp', 'groups/g1', g));
    await assertSucceeds(put('veli', 'msg', 'groups/g1/msgs/a', { from: 'veli', text: 'x', t: serverTimestamp() })); await assertFails(setDoc(doc(as('ali'), 'groups/g1/msgs/b'), { from: 'ali', text: 'x', t: serverTimestamp() }));
    const o = { name: 'Oda', topic: '', owner: 'ali', vis: 'pub', members: ['ali'], banned: [], theme: 1, createdAt: serverTimestamp() };
    await assertFails(setDoc(doc(as('ali'), 'rooms', 'r0'), o)); await assertSucceeds(put('ali', 'oda', 'rooms/r1', o));
    await assertSucceeds(put('ali', 'msg', 'rooms/r1/msgs/a', { from: 'ali', text: '', k: 'start', sub: 'mat', t: serverTimestamp() })); await assertFails(setDoc(doc(as('ali'), 'rooms/r1/msgs/b'), { from: 'ali', text: 'x', t: serverTimestamp() }));
    const k = { uid: 'ali', n: 'Hücre', k: [{ q: 'a', a: 'b' }], th: ['t4'], at: serverTimestamp() };
    await assertFails(setDoc(doc(as('ali'), 'fsets', 's0'), k)); await assertSucceeds(put('ali', 'set', 'fsets/s1', k));
    await assertSucceeds(getDoc(doc(as('can'), 'fsets', 's1'))); await assertFails(getDocs(collection(as('can'), 'fsets'))); await assertSucceeds(getDocs(query(collection(as('ali'), 'fsets'), where('uid', '==', 'ali'))));
    const e = { u: 'ali', k: 'err', m: 'x', s: '', p: '', d: '', v: '', t: serverTimestamp() };
    await assertFails(setDoc(doc(as('ali'), 'errs', 'e0'), e)); await assertSucceeds(put('ali', 'err', 'errs/e1', e));
  });
  it('kodlu oda aynı toplu yazıda açılır', async () => {
    const db = as('ali'), b = writeBatch(db); kova(b, db, 'ali', 'oda', 'r1');
    b.set(doc(db, 'rooms/r1'), { name: 'Oda', topic: '', owner: 'ali', vis: 'priv', members: ['ali'], banned: [], theme: 1, code: '12345', createdAt: serverTimestamp() }); b.set(doc(db, 'roomCodes/12345'), { rid: 'r1' }); await assertSucceeds(b.commit());
  });
  it('gönderi ve yorum: bir hız kaydı tek belgeye yeter', async () => {
    const g = { uid: 'ali', text: 'merhaba', kind: 'text', image: '', createdAt: serverTimestamp() }, db = as('ali');
    const at = (rl, ...yol) => { const b = writeBatch(db); b.set(doc(db, 'rl', 'ali'), rl, { merge: true }); for (const [p, d] of yol) b.set(doc(db, p), d); return b.commit(); };
    await assertFails(at({ post: serverTimestamp() }, ['posts/a', g])); await assertFails(at({ post: serverTimestamp(), pid: 'a' }, ['posts/a', g], ['posts/b', g]));
    await assertSucceeds(at({ post: serverTimestamp(), pid: 'a' }, ['posts/a', g]));
    const y = { from: 'ali', text: 'hi', t: serverTimestamp() }; await assertFails(at({ com: serverTimestamp(), cid: 'c1' }, ['posts/a/comments/c1', y], ['posts/a/comments/c2', y]));
    await assertSucceeds(at({ com: serverTimestamp(), cid: 'c1' }, ['posts/a/comments/c1', y]));
  });
  it('yanıtlanmamış oda daveti yenilenebilir', async () => {
    await friends('ali', 'veli'); await seed(db => setDoc(doc(db, 'rooms/r1'), { name: 'Oda', owner: 'ali', vis: 'priv', members: ['ali'], banned: [], theme: 1 }));
    const d = () => setDoc(doc(as('ali'), 'roomInv', 'r1~veli'), { rid: 'r1', to: 'veli', from: 'ali', name: 'Oda', t: serverTimestamp() });
    await assertSucceeds(d()); await assertSucceeds(d()); await assertFails(setDoc(doc(as('can'), 'roomInv', 'r1~veli'), { rid: 'r1', to: 'veli', from: 'can', name: 'Oda', t: serverTimestamp() }));
  });
});

describe('SP: büyük ödüller', () => {
  const al = (key, a, oncesi = 0, { gun = true, toplam = 0 } = {}) => { const db = as('ali'), b = writeBatch(db), y = key.split(':')[0];
    b.set(doc(db, 'sp', 'ali', 'tx', key), { y, a, d: today, t: serverTimestamp() });
    b.set(doc(db, 'sp', 'ali'), { earned: toplam + a, bal: toplam + a, spent: 0, day: 0, dayEarn: 0, last: key });
    if (gun) b.set(doc(db, 'sp', 'ali', 'gun', String(spDay())), { a: oncesi + a }); return b.commit(); };
  const st = d => seed(db => setDoc(doc(db, 'stats', 'ali'), stat({ at: ago(MIN), b: { x: 0, m: 0, at: ago(MIN) }, ...d })));
  it('günlük toplam 3000: kayıtsız ya da yanlış toplamla ödeme yok, sınırdan sonrası ertesi güne kalır', async () => {
    await st({ level: 30, xp: 20000 });
    await assertFails(al('level:2', 300, 0, { gun: false })); await assertFails(al('level:2', 300, -200));
    await assertSucceeds(al('level:2', 300)); await assertFails(al('level:3', 300, 0, { toplam: 300 })); await assertSucceeds(al('level:3', 300, 300, { toplam: 300 }));
    await seed(db => setDoc(doc(db, 'sp', 'ali', 'gun', String(spDay())), { a: 2800 })); await assertFails(al('level:4', 300, 2800, { toplam: 600 }));
    await assertFails(deleteDoc(doc(as('ali'), 'sp', 'ali', 'gun', String(spDay())))); await assertFails(setDoc(doc(as('ali'), 'sp', 'ali', 'gun', String(spDay())), { a: 0 }));
    await seed(db => deleteDoc(doc(db, 'sp', 'ali', 'gun', String(spDay())))); await assertSucceeds(al('level:4', 300, 0, { toplam: 600 }));
  });
  it('rozet için yeterli süre ve yeni hesapta yeterli gün gerekir', async () => {
    await st({ earnedBadges: ['t1000', 'hour1', 'streak30', 'first'], total: 90 });
    await assertFails(al('badge:t1000', 800)); await assertSucceeds(al('badge:hour1', 75)); await assertFails(al('badge:streak30', 600, 75, { toplam: 75 }));
    await st({ earnedBadges: ['streak30'], total: 90, b: { x: 0, m: 0, at: ago(30 * DAY) } }); await assertSucceeds(al('badge:streak30', 600, 75, { toplam: 75 }));
    await st({ earnedBadges: ['streak7'], total: 90, b: { x: 40, m: 90, at: ago(MIN) } }); await assertSucceeds(al('badge:streak7', 200, 675, { toplam: 675 }));
  });
  it('büyük hedefler: 24 saat çalışma ve yeni hesapta 7 gün', async () => {
    await st({ total: 1000 }); await assertFails(al('ms2:once', 350)); await assertFails(al('ms1:once', 300)); await assertSucceeds(al('ms3:once', 400));
    await st({ total: 1440, b: { x: 0, m: 0, at: ago(6 * DAY + MIN) } }); await assertSucceeds(al('ms2:once', 350, 400, { toplam: 400 })); await assertSucceeds(al('ms1:once', 300, 750, { toplam: 750 }));
  });
  it('seviye çerçevesi için o seviyeye ulaşmış olmak gerekir', async () => {
    await st({ level: 12, xp: 3000 }); const eq = d => setDoc(doc(as('ali'), 'spEq', 'ali'), d, { merge: true });
    await assertFails(eq({ frame: 'lv100' })); await assertFails(eq({ frame: 'lv20' })); await assertSucceeds(eq({ frame: 'lv10' })); await assertSucceeds(eq({ frame: '' }));
    await seed(db => setDoc(doc(db, 'spEq', 'ali'), { frame: 'lv50' })); await assertSucceeds(eq({ title: '' }));
  });
});

describe('hesap silme', () => {
  const git = n => setDoc(doc(as(n), 'gone', n), { t: serverTimestamp() });
  it('işaretlenmeden SP silinemez; işaretlendikten sonra silinir ve yenisi açılamaz', async () => {
    await seed(async db => { for (const p of ['sp/ali', 'sp/ali/tx/topic:a', 'sp/ali/inv/th1', 'sp/ali/gun/1', 'refs/ali', 'airTimers/ali/late/' + 'a'.repeat(16)]) await setDoc(doc(db, p), { earned: 30, bal: 30, by: 'veli' }); });
    const hepsi = ['sp/ali/tx/topic:a', 'sp/ali/inv/th1', 'sp/ali/gun/1', 'sp/ali', 'refs/ali', 'airTimers/ali/late/' + 'a'.repeat(16)];
    for (const p of hepsi) await assertFails(deleteDoc(doc(as('ali'), p)));
    await assertFails(setDoc(doc(as('veli'), 'gone', 'ali'), { t: serverTimestamp() })); await assertSucceeds(git('ali')); await assertFails(deleteDoc(doc(as('ali'), 'gone', 'ali')));
    for (const p of hepsi) { await assertFails(deleteDoc(doc(as('veli'), p))); await assertSucceeds(deleteDoc(doc(as('ali'), p))); }
    const db = as('ali'), b = writeBatch(db); b.set(doc(db, 'sp/ali/tx/topic:a'), { y: 'topic', a: 30, d: today, t: serverTimestamp() }); b.set(doc(db, 'sp/ali'), { earned: 30, bal: 30, spent: 0, day: spDay(), dayEarn: 30, last: 'topic:a' }); await assertFails(b.commit());
    await assertFails(setDoc(doc(as('ali'), 'profiles', 'ali'), { name: 'Yeni' })); await assertSucceeds(getDoc(doc(as('can'), 'gone', 'ali')));
  });
  it('kullanıcı adını değiştirmiş hesap: yönlendirme ve profil silinir, ilk ad ayrılmış kalır', async () => {
    await seed(async db => { await setDoc(doc(db, 'names/ali'), { ok: true }); await setDoc(doc(db, 'profiles/ali'), { name: 'Ali', handleKey: 'yenisi' }); await setDoc(doc(db, 'handles/yenisi'), { owner: 'ali' }); await setDoc(doc(db, 'spEq/ali'), { theme: '' }); });
    await git('ali'); const db = as('ali'), b = writeBatch(db); b.set(doc(db, 'profiles/ali'), { handleKey: null }, { merge: true }); b.delete(doc(db, 'handles/yenisi')); await assertSucceeds(b.commit());
    await assertSucceeds(deleteDoc(doc(db, 'profiles/ali'))); await assertSucceeds(deleteDoc(doc(db, 'spEq/ali'))); await assertFails(deleteDoc(doc(db, 'names/ali')));
  });
});
