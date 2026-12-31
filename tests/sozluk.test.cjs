const test = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const vm = require('node:vm');

const read = path => readFileSync(join(__dirname, '..', path), 'utf8');
const ctx = vm.createContext({}); ctx.window = ctx;
vm.runInContext(read('bilgi/dil.js'), ctx);
const { yazim, karis, kural, deyim } = ctx.DIL;
const kuc = s => s.toLocaleLowerCase('tr'), say = (s, h) => [...s].filter(x => x === h).length;

test('yazım: biçimler tekil, doğru ile yanlış farklı ve boşluksuz uçlu', () => {
  assert.ok(yazim.length >= 30);
  const hepsi = yazim.flatMap(q => [q[0], q[1]]);
  assert.equal(new Set(hepsi).size, hepsi.length);
  for (const q of yazim) { assert.equal(q.length, 3, q[0]); q.forEach(z => assert.equal(z, z.trim())); assert.equal(q[0], kuc(q[0])); assert.equal(q[1], kuc(q[1])); }
});

test('yazım: açıklamadaki her harf bilgisi doğru biçimde var, yanlış biçimde yok', () => {
  const RAKAM = { İki: 2, Üç: 3 };
  for (const [d, y, n] of yazim) {
    let k = 0; const bekle = (kosul) => { k++; assert.ok(kosul, `${d}: ${n}`); };
    const hece = /: ([a-zçğıöşü-]+)\.$/.exec(n); if (hece) assert.equal(hece[1].replaceAll('-', ''), d);
    let m;
    if (m = /Sonu (.) ile/.exec(n)) bekle(d.endsWith(m[1]) && !y.endsWith(m[1]));
    if (m = /(İki|Üç) (.) vardır/.exec(n)) bekle(say(d, m[2]) === RAKAM[m[1]] && say(y, m[2]) !== RAKAM[m[1]]);
    if (m = /Önce (.), sonra (.) gelir/.exec(n)) bekle(d.indexOf(m[1]) < d.indexOf(m[2]) && y.indexOf(m[1]) > y.indexOf(m[2]));
    if (m = /^(.)’den sonra (.) vardır/.exec(n)) { const c = kuc(m[1]) + m[2]; bekle(d.includes(c) && !y.includes(c)); }
    if (m = /^(.)’den sonra (.) gelir, araya (.) girmez/.exec(n)) bekle(d.includes(kuc(m[1]) + m[2]) && y.includes(kuc(m[1]) + m[3] + m[2]));
    if (m = /^(.)’den önce (.) yoktur/.exec(n)) { const c = m[2] + kuc(m[1]); bekle(!d.includes(c) && y.includes(c)); }
    if (m = /^(.) ile yazılır/.exec(n)) bekle(d.includes(kuc(m[1])) && !y.includes(kuc(m[1])));
    if (m = /^“(.+)” ile başlar/.exec(n)) bekle(d.startsWith(kuc(m[1])) && !y.startsWith(kuc(m[1])));
    if (/Ortada tek l/.test(n)) bekle(!d.includes('ll') && y.includes('ll'));
    if (/t yoktur/.test(n) && /^Sonu/.test(n)) bekle(!d.includes('t') && y.includes('t'));
    if (/itişik yazılır/.test(n)) bekle(!d.includes(' ') && y.includes(' '));
    if (/^Ayrı|ayrı yazılır/.test(n)) bekle(d.includes(' ') && !y.includes(' '));
    assert.ok(k, `denetlenmeyen açıklama: ${d}: ${n}`);
  }
});

test('deyim ve karıştırılanlar: yalnız ad ve arama parçası, elle yazılmış anlam yok', () => {
  assert.ok(deyim.length >= 14); assert.equal(new Set(deyim).size, deyim.length);
  for (const d of deyim) assert.match(d, /m[ae]k$/, d);           // hepsi fiil: seçeneklerden belli olmasın
  for (const q of karis) { assert.equal(q.length, 4); q.forEach(z => assert.equal(z, kuc(z))); assert.notEqual(q[0], q[2]); }
});

test('TDK kısaltmasına gelen ekler son harfin okunuşuna uyar', () => {
  for (const f of ['bilgi/dil.js', 'bilgi/sozluk.js', 'bilgi/yukle.js'])
    assert.doesNotMatch(read(f), /TDK[’'](?:da|dan|ya|yı|nın)(?![a-zçğıöşü])/, f);
  assert.doesNotMatch(JSON.stringify(kural), /unvan/);
});
