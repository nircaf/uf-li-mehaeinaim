const assert = require('assert');
const { QUESTIONS: Q } = require('../questions.js');
require('../extra.js');
const E = require('../engine.js');
let bad = [];
for (const q of Q) {
  assert(q.answers.length >= 12 && q.quip, q.q);
  const seen = {};
  q.answers.forEach((a, i) => a.names.forEach(n => {
    const k = E.norm(n);
    if (k in seen && seen[k] !== i) bad.push(`${q.id} כפילות: ${n}`);
    seen[k] ??= i;
    if (E.match(q, n) !== a) bad.push(`${q.id} ${q.q}: "${n}" -> ${E.match(q, n)?.names[0]}`);
  }));
}
assert.deepStrictEqual(bad, [], bad.join('\n'));
assert.strictEqual(new Set(Q.map(q => q.q)).size, Q.length);
assert.strictEqual(E.match(Q[0], 'יא בן זונה!!').pts, 100);
assert.strictEqual(E.match(Q[0], 'שולחן'), null);
assert.strictEqual(E.match(Q[0], '   '), null);
assert.strictEqual(E.match(Q[18], 'קולונסקופיה').pts, 100);
assert.strictEqual(E.match(Q[2], 'בבית קברות').pts, E.match(Q[2], 'בית קברות').pts);
assert.strictEqual(E.match(Q[18], 'את הקולונוסקופיה').pts, 100);
assert(E.match(Q[16], 'התקשרתי לאקסית'));
assert(E.match(Q[54], 'נחנקתי מנקניקיה'));
// מילים לא קשורות לא אמורות לעבור
{
  const junk = ['אסדפגה', 'קקקקקק', 'פוטוסינתזה', 'טריגונומטריה', 'אנציקלופדיה', 'בלוטוס', 'משוואה', 'ויקיפדיה', 'קונסטנטין', 'גכעיחל'];
  const passed = Q.flatMap(q => junk.filter(j => E.match(q, j)).map(j => q.id + ':' + j));
  assert.deepStrictEqual(passed, []);
}
// משחקים רצופים לא חוזרים על שאלות עד שהמאגר נגמר
let seen = [], r = E.rng(5);
for (let g = 0; g < Math.floor(Q.length / 7); g++) {
  const p = E.pick(Q, seen, r); assert.strictEqual(new Set(p).size, 7);
  p.forEach(q => { assert(!seen.includes(q.id)); seen.push(q.id); });
}
assert.strictEqual(E.pick(Q, seen, r).length, 7);
for (let d = 0; d < 400; d++) assert.strictEqual(new Set(E.daily(Q, d)).size, 7);
assert.notDeepStrictEqual(E.daily(Q, 1), E.daily(Q, 2));
const code = E.encode([0, 1, 2, 40, 50, 60, 9], 455, 'ניר 😈');
assert(/^[a-z0-9-]+$/.test(code));
assert.deepStrictEqual(E.decode('#' + code, Q), { ids: [0, 1, 2, 40, 50, 60, 9], score: 455, name: 'ניר 😈' });
for (const h of ['', '#x', '#d-00000000000000-10-61', '#d-0001020304zz05-10-61', '#d-00010203040506-999-61', '#d-00010203040506-10-ffffffff']) assert.strictEqual(E.decode(h, Q), null);
console.log('ok', Q.length, 'questions,', Q.reduce((s, q) => s + q.answers.length, 0), 'groups,', Q.reduce((s, q) => s + q.answers.reduce((n, a) => n + a.names.length, 0), 0), 'phrasings, min', Math.min(...Q.map(q => q.answers.reduce((n, a) => n + a.names.length, 0))), 'per question');
