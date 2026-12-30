/* לוגיקה טהורה: נרמול, התאמת תשובות, בחירת שאלות, קישורי דו-קרב. רץ גם בדפדפן וגם ב-node. */
const Engine = (() => {
  const FINALS = { 'ך': 'כ', 'ם': 'מ', 'ן': 'נ', 'ף': 'פ', 'ץ': 'צ' };
  const norm = s => String(s).toLowerCase()
    .replace(/[\u0591-\u05C7]/g, '').replace(/["'`׳״’‘“”.,!?:;()]/g, '').replace(/[-–־_/]/g, ' ')
    .replace(/[ךםןףץ]/g, c => FINALS[c]).replace(/וו/g, 'ו').replace(/יי/g, 'י')
    .replace(/\s+/g, ' ').trim();
  const bare = s => s.split(' ').map(w => w.length > 3 && w[0] === 'ה' ? w.slice(1) : w).join(' ');

  function dist(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let p = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const c = [i];
      for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1]));
      p = c;
    }
    return p[b.length];
  }

  const FILLER = new Set(['יא', 'איזה', 'איזו', 'חתיכת', 'את', 'אתה', 'של', 'זה', 'סתמ', 'פשוט', 'ממש', 'כאילו', 'נראה', 'לי', 'כמו', 'עמ']);
  const strip = s => { const w = s.split(' '); while (w.length > 1 && FILLER.has(w[0])) w.shift(); return w.join(' '); };
  /* אותיות שימוש בתחילת הביטוי: בכוס, לתחת, והזין */
  const noPrefix = s => /^[ובכלמשה]/.test(s) && s.split(' ')[0].length > 3 ? s.slice(1) : s;
  /* יחיד ורבים, זכר ונקבה */
  const stem = s => s.split(' ').map(w => w.length > 4 ? w.replace(/(ימ|ות|ית|ה|ת)$/, '') : w).join(' ');

  const cache = new WeakMap();
  function keys(question) {
    let k = cache.get(question);
    if (!k) cache.set(question, k = question.answers.flatMap(a => a.names.map(n => { const s = norm(n); return { a, k: s, b: bare(s), s: stem(bare(s)) }; })));
    return k;
  }

  /* מהמדויק לסלחני: זהה, מוכל, בלי אותיות שימוש, רבים/נקבה, ובסוף שגיאות כתיב */
  function match(question, input) {
    const x = norm(input), bx = bare(x);
    if (!x) return null;
    const all = keys(question), core = strip(x), np = noPrefix(core);
    const exact = all.find(e => e.k === x) || all.find(e => e.b === bx) || all.find(e => e.k === core) || all.find(e => e.b === bare(core));
    if (exact) return exact.a;
    const inside = all.filter(e => e.k.length >= 3 && (` ${x} `.includes(` ${e.k} `) || ` ${bx} `.includes(` ${e.b} `)))
      .sort((p, q) => q.k.length - p.k.length || q.a.pts - p.a.pts)[0];
    if (inside) return inside.a;
    const loose = all.find(e => e.k === np) || all.find(e => e.s === stem(bare(core))) || all.find(e => e.s === stem(np));
    if (loose) return loose.a;
    /* מילה מרכזית עם אות שימוש באמצע משפט: התקשרתי לאקסית */
    const nx = ` ${x.split(' ').map(w => stem(w.length > 4 ? noPrefix(w) : w)).join(' ')} `;
    const word = x.includes(' ') && all.filter(e => e.k.length >= 4 && nx.includes(` ${e.s} `)).sort((p, q) => q.k.length - p.k.length)[0];
    if (word) return word.a;
    let best = null, bd = 9;
    for (const e of all) {
      const allow = e.k.length >= 9 ? 2 : e.k.length >= 6 || (e.k.length === 5 && x.length >= 5 && x[0] === e.k[0] && x[4] === e.k[4]) ? 1 : 0;
      const d = dist(x, e.k);
      if (d <= allow && d < bd) { bd = d; best = e.a; }
    }
    return best;
  }

  function rng(seed) {
    return () => {
      seed = seed + 0x6D2B79F5 | 0;
      let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }
  function shuffle(arr, rand) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }

  /* מעדיף שאלות שעוד לא ראית, ולא יותר משתיים מאותה קטגוריה */
  function pick(questions, seen, rand, n = 7) {
    const last = new Map(seen.map((id, i) => [id, i]));
    const order = shuffle(questions, rand).sort((a, b) => (last.get(a.id) ?? -1) - (last.get(b.id) ?? -1));
    const out = [], cats = {};
    for (const q of order.filter(q => !last.has(q.id))) {
      if (out.length < n && (cats[q.cat] || 0) < 2) { out.push(q); cats[q.cat] = (cats[q.cat] || 0) + 1; }
    }
    for (const q of order) if (out.length < n && !out.includes(q)) out.push(q);
    return shuffle(out, rand);
  }

  /* היום לפי שעון ישראל, כדי שכולם יקבלו אותה טיסה יומית */
  const LAUNCH = Date.UTC(2026, 11, 29);
  function dayNumber(now = new Date()) {
    const [y, m, d] = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(now).split('-').map(Number);
    return Math.round((Date.UTC(y, m - 1, d) - LAUNCH) / 864e5);
  }
  function daily(questions, day) {
    const per = Math.floor(questions.length / 7), cycle = Math.floor(day / per), slot = ((day % per) + per) % per;
    return shuffle(questions, rng(7919 * (cycle + 11))).slice(slot * 7, slot * 7 + 7);
  }

  const encode = (ids, score, name) => 'd-' + ids.map(i => i.toString(36).padStart(2, '0')).join('') + '-' + score + '-' +
    [...name].map(c => c.codePointAt(0).toString(16)).join('x');
  function decode(hash, questions) {
    const m = /^#?d-([0-9a-z]{14})-(\d{1,3})-([0-9a-fx]{1,200})$/.exec(hash);
    if (!m) return null;
    const ids = m[1].match(/../g).map(s => parseInt(s, 36)), score = +m[2];
    if (score > 700 || new Set(ids).size !== 7 || ids.some(i => !questions[i])) return null;
    const cps = m[3].split('x').map(h => parseInt(h, 16));
    if (cps.some(c => !(c > 0 && c <= 0x10ffff))) return null;
    return { ids, score, name: String.fromCodePoint(...cps).slice(0, 16) };
  }
  return { norm, match, rng, shuffle, pick, dayNumber, daily, encode, decode };
})();
if (typeof module !== 'undefined') module.exports = Engine;
