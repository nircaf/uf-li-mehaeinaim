{
  const SECONDS = 25, KEY = 'ufli:v1', OATH = 25;
  /* בגרסת claude.ai הדף רץ בתוך מסגרת, אז קישורים צריכים כתובת קבועה */
  const ARTIFACT_URL = 'https://claude.ai/artifact/V1GgAckT4zxg3aWZLxSY49';
  const app = document.getElementById('app'), hero = document.getElementById('hero'), world = document.getElementById('world');
  const RANKS = [
    [650, 'רקיע שביעי. אלוהים ביקש חתימה'], [560, 'יושב על ענן ומקלל בנחת'], [460, 'המלאכים מתחילים להתלונן'],
    [360, 'פה של נהג מונית, כנפיים של יונה'], [260, 'תקוע במטוס ליד התינוק'], [160, 'על הגג, ליד הדוד שמש'],
    [60, 'קפצת מהספסל ונפלת'], [0, 'נשארת בתחנה המרכזית, יא אפס']];
  const CRIES = ['געוואלד!', 'שומו שמיים!', 'זעקה גדולה ומרה', 'אוי לאוזניים', 'הציבור נקרא לקלל', 'חרפה ובושה!', 'מי האמין', 'להסיר מיד מהקיר'];
  const PRAISE = [[95, 'פה מלוכלך ברמה עולמית'], [75, 'אמא שלך לא גאה. אנחנו כן'], [50, 'סביר. אפשר היה יותר גס'], [25, 'מה זה, גן חובה?'], [0, 'סבתא שלי מקללת יותר טוב']];
  const NOPE = ['לא ברשימה. נסה עוד קללה', 'מאיפה הבאת את זה?', 'השופט אומר שלא', 'נו באמת. עוד פעם', 'קרוב כמו תל אביב לאילת'];
  const from = (table, v) => table.find(r => v >= r[0])[1];
  const one = a => a[Math.floor(Math.random() * a.length)];
  const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const num = n => n.toLocaleString('he-IL');

  let store = { ok: false, name: '', seen: [], runs: [], mute: false };
  try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch { }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch { toast('הדפדפן לא נותן לשמור היסטוריה'); } };

  let duel = Engine.decode(location.hash, QUESTIONS), game = null, tick = 0;

  /* צלילים בלי קבצים */
  let ac;
  function beep(notes, type = 'triangle') {
    if (store.mute) return;
    try {
      ac ??= new (window.AudioContext || window.webkitAudioContext)(); ac.resume();
      notes.forEach(([f, at, len, to]) => {
        const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
        o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
        g.gain.setValueAtTime(.13, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
        o.connect(g).connect(ac.destination); o.start(t); o.stop(t + len);
      });
    } catch { }
  }
  const sfx = {
    good: p => beep([[330, 0, .15], [440, .1, .15], [p > 70 ? 880 : 550, .2, .4]]),
    bad: () => beep([[150, 0, .18, 90]], 'sawtooth'),
    fart: () => beep([[115, 0, .16, 80], [95, .13, .5, 45]], 'sawtooth'),
  };

  let tt;
  function toast(s) { const t = document.getElementById('toast'); t.textContent = s; t.className = 'on'; clearTimeout(tt); tt = setTimeout(() => t.className = '', 2600); }
  function fly(score) {
    world.style.setProperty('--alt', Math.min(1, score / 700));
    hero.classList.add('up'); clearTimeout(fly.t); fly.t = setTimeout(() => hero.classList.remove('up'), 1500);
  }
  function view(html, wide = false) {
    clearInterval(tick); app.className = wide ? 'wide' : ''; hero.style.display = wide ? 'none' : ''; app.innerHTML = html; scrollTo(0, 0);
  }
  const $ = id => document.getElementById(id);
  const on = (id, fn) => $(id)?.addEventListener('click', fn);
  const best = runs => runs.reduce((m, r) => Math.max(m, r.score), 0);

  function gate() {
    view(`<section class="poster"><p class="cry">אזהרה לציבור</p><h1>עוף לי מהעיניים</h1>
      <p>משחק גס, עם קללות, איברים ונוזלים. למבוגרים בלבד.</p>
      <button class="btn main" id="yes">אני מעל 18, תעיף אותי</button>
      <button class="btn" id="no">אני קטן</button></section>`);
    on('yes', () => { store.ok = true; save(); home(); });
    on('no', () => toast('אז לך לשטוף ידיים ולישון.'));
  }

  function home() {
    game = null; fly(0);
    const day = Engine.dayNumber(), done = store.runs.find(r => r.mode === 'daily' && r.day === day);
    view(`<section class="poster"><p class="cry">${duel ? 'הוזמנת לדו-קרב!' : one(CRIES)}</p><h1>עוף לי מהעיניים</h1>
      ${duel ? `<p><b>${esc(duel.name)}</b> עף לגובה ${num(duel.score * 10)} מטר. אותן 7 שאלות מחכות לך.</p>`
        : `<p>7 שאלות, 25 שניות לכל אחת. ככל שהתשובה יותר קיצונית, עפים גבוה יותר.</p>`}
      <label for="nick">איך קוראים לך, יא מלאך?</label>
      <input id="nick" maxlength="16" autocomplete="off" placeholder="כינוי" value="${esc(store.name)}">
      ${duel ? `<button class="btn main" id="duel">לקרוע את ${esc(duel.name)}</button>` : ''}
      <button class="btn ${duel ? 'ink' : 'main'}" id="free">טיסה חדשה</button>
      <button class="btn" id="daily">${done ? `הטיסה היומית: עפת ${num(done.score * 10)} מ׳` : `הטיסה היומית #${day}`}</button>
      <div class="two"><button class="btn" id="board">טבלה</button><button class="btn" id="hist">היסטוריה</button></div>
      <button class="link" id="mute">${store.mute ? 'להפעיל צלילים' : 'להשתיק צלילים'}</button></section>`);
    const go = (mode, qs, extra) => () => {
      const n = $('nick').value.trim().slice(0, 16);
      if (!n) { $('nick').focus(); $('nick').classList.add('shake'); setTimeout(() => $('nick')?.classList.remove('shake'), 400); return toast('בלי שם לא עפים'); }
      store.name = n; save(); start(mode, qs(), extra);
    };
    on('free', go('free', () => Engine.pick(QUESTIONS, store.seen, Math.random)));
    on('daily', done ? () => results(done) : go('daily', () => Engine.daily(QUESTIONS, day), { day }));
    on('duel', go('duel', () => duel.ids.map(i => QUESTIONS[i]), { rival: duel }));
    on('board', board); on('hist', flights);
    on('mute', () => { store.mute = !store.mute; store.name = $('nick').value.trim().slice(0, 16); save(); home(); });
  }

  function start(mode, qs, extra = {}) {
    game = { mode, qs, i: 0, score: 0, log: [], oath: 1, ...extra };
    fly(0); ask();
  }

  const hud = () => `<div class="hud"><b>${num(game.score * 10)} מ׳</b><span class="n">${game.i + 1} מתוך 7</span><button class="link" id="quit">לפרוש</button></div>`;
  function wireQuit() {
    let sure = false;
    on('quit', e => { if (sure) return home(); sure = true; e.target.textContent = 'בטוח?'; setTimeout(() => { sure = false; if (e.target.isConnected) e.target.textContent = 'לפרוש'; }, 2500); });
  }

  function ask() {
    const q = game.qs[game.i], end = performance.now() + SECONDS * 1000;
    /* מסמנים כשרואים את השאלה, כדי שגם פרישה באמצע לא תחזיר אותה */
    store.seen = store.seen.filter(x => x !== q.id).concat(q.id); save();
    view(`${hud()}<div class="fuse"><i id="fuse"></i></div>
      <section class="poster" id="card"><p class="cry">${one(CRIES)}</p><h2 class="q">${esc(q.q)}</h2>
      <form id="f"><input id="a" aria-label="התשובה שלך" placeholder="תוציא את זה" maxlength="50" autocomplete="off" autocorrect="off" enterkeyhint="send">
      <button class="btn main">שגר</button></form>
      <p class="msg" id="msg" role="status"></p><div id="oath"></div><div class="sec" id="sec" role="timer">${SECONDS}</div></section>`);
    wireQuit(); $('a').focus({ preventScroll: true });
    let over = false;
    const finish = (text, pts, listed) => { if (over) return; over = true; clearInterval(tick); reveal(q, text, pts, listed); };
    tick = setInterval(() => {
      const left = end - performance.now();
      if (left <= 0) return finish('', 0, null);
      const s = Math.ceil(left / 1000); $('sec').textContent = s; $('sec').className = s <= 6 ? 'sec hot' : 'sec';
      $('fuse').style.width = left / SECONDS / 10 + '%';
    }, 100);
    $('f').addEventListener('submit', e => {
      e.preventDefault();
      const text = $('a').value.trim(); if (!text) return;
      const hit = Engine.match(q, text);
      if (hit) return finish(text, hit.pts, hit);
      sfx.bad(); $('msg').textContent = `״${text}״? ${one(NOPE)}`;
      $('card').classList.remove('shake'); void $('card').offsetWidth; $('card').classList.add('shake');
      $('a').value = ''; $('a').focus();
      if (game.oath && text.length > 1) {
        $('oath').innerHTML = `<button class="link" id="swear"></button>`;
        $('swear').textContent = `נשבע באמא ש״${text}״ נכון (${OATH} נק׳, פעם אחת בטיסה)`;
        on('swear', () => { if (over) return; game.oath = 0; finish(text, OATH, null); });
      }
    });
  }

  function reveal(q, text, pts, listed) {
    game.score += pts; game.log.push([q.id, text, pts]);
    document.activeElement?.blur();
    pts ? sfx.good(pts) : sfx.fart(); fly(game.score);
    const last = game.i === 6, top = q.answers.slice(0, 4);
    if (listed && !top.includes(listed)) top.push(listed);
    view(`${hud()}<section class="poster"><p class="cry">${esc(q.q)}</p>
      <div class="stamp">${pts ? '+' + pts * 10 + ' מ׳' : 'נתקעת'}</div>
      <p><b>${pts ? `״${esc(text)}״. ` : ''}${pts ? (listed ? from(PRAISE, pts) : 'נשבעת באמא. מקווים שהיא בסדר') : 'נגמר הזמן ולא יצא לך כלום מהפה.'}</b></p>
      <ul class="top">${top.map(a => `<li class="${a === listed ? 'me' : ''}"><span>${esc(a.names[0])}</span><b>${a.pts}</b></li>`).join('')}</ul>
      <p class="msg">${esc(q.quip)}</p>
      <button class="btn main" id="next">${last ? 'לאן הגעתי?' : 'עוד אחת'}</button></section>`);
    wireQuit(); $('next').focus({ preventScroll: true });
    on('next', () => { if (last) return finishGame(); game.i++; ask(); });
  }

  function finishGame() {
    const run = { t: Date.now(), name: store.name, mode: game.mode, score: game.score, log: game.log };
    if (game.mode === 'daily') run.day = game.day;
    if (game.mode === 'duel') run.rival = { name: game.rival.name, score: game.rival.score };
    run.record = run.score > best(store.runs.filter(r => r.name === run.name)) && run.score > 0;
    store.runs.push(run); if (store.runs.length > 500) store.runs.shift();
    save(); results(run);
  }

  const shareBase = () => /claude/.test(location.hostname) && ARTIFACT_URL ? ARTIFACT_URL : location.href.split('#')[0];
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast('הועתק. עכשיו תדביק להם בוואטסאפ'); }
    catch {
      let a = $('manual'); if (!a) { a = document.createElement('textarea'); a.id = 'manual'; a.readOnly = true; a.ariaLabel = 'טקסט לשיתוף'; a.style.cssText = 'width:100%;height:110px;margin-top:10px;font:inherit'; $('share').after(a); }
      a.value = text; a.select(); toast('סמנו והעתיקו ידנית');
    }
  }
  const rows = log => log.map(([id, text, pts]) => `<div class="row"><span>${esc(QUESTIONS[id]?.q ?? 'שאלה שנמחקה')}<small>${text ? esc(text) : 'לא ענית'}</small></span><b>${pts}</b></div>`).join('');

  function results(run) {
    fly(run.score);
    const v = run.rival, d = v && run.score - v.score;
    view(`<section class="poster"><p class="cry">${run.record ? 'שיא חדש!' : run.mode === 'daily' ? `הטיסה היומית #${run.day}` : 'נחתת'}</p>
      <div class="big">${num(run.score * 10)}</div><p>מטר מעל התחנה המרכזית (${run.score} מתוך 700 נק׳)</p>
      <p class="rank">${from(RANKS, run.score)}</p>
      ${v ? `<p><b>${d > 0 ? `קרעת את ${esc(v.name)} ב-${num(d * 10)} מטר!` : d < 0 ? `${esc(v.name)} דרך עליך ב-${num(-d * 10)} מטר.` : `תיקו עם ${esc(v.name)}. מביך לשניכם.`}</b></p>` : ''}
      <button class="btn main" id="share">להזמין חבר לדו-קרב</button>
      <div class="two"><button class="btn ink" id="again">טיסה חדשה</button><button class="btn" id="home">הביתה</button></div></section>
      <section class="poster"><h2>מה יצא לך מהפה</h2>${rows(run.log)}</section>`, true);
    on('share', async () => {
      const url = shareBase() + '#' + Engine.encode(run.log.map(l => l[0]), run.score, run.name);
      const text = `עפתי ${num(run.score * 10)} מטר ב״עוף לי מהעיניים״. ${from(RANKS, run.score)}.\nבוא נראה אותך, יא אפס:`;
      if (navigator.share && !/claude/.test(location.hostname)) { try { return await navigator.share({ text, url }); } catch (e) { if (e.name === 'AbortError') return; } }
      copy(`${text}\n${url}`);
    });
    on('again', () => { duel = null; if (/^#d-/.test(location.hash)) window.history.replaceState(null, '', location.pathname); start('free', Engine.pick(QUESTIONS, store.seen, Math.random)); });
    on('home', home);
  }

  const MODES = { free: 'טיסה חופשית', daily: 'טיסה יומית', duel: 'דו-קרב' };
  const when = t => new Date(t).toLocaleString('he-IL', { day: 'numeric', month: 'numeric', year: '2-digit', hour: '2-digit', minute: '2-digit' });
  function flights() {
    const R = store.runs, avg = R.length ? Math.round(R.reduce((s, r) => s + r.score, 0) / R.length) : 0;
    view(`<section class="poster"><h2>היסטוריית טיסות</h2>
      ${R.length ? `<div class="stats"><div><b>${R.length}</b>טיסות</div><div><b>${best(R)}</b>שיא</div><div><b>${avg}</b>ממוצע</div></div>
      ${R.slice(-100).reverse().map(r => `<details><summary class="row"><span>${esc(r.name)} · ${MODES[r.mode] || ''}<small>${when(r.t)}</small></span><b>${r.score} נק׳</b></summary>${rows(r.log)}</details>`).join('')}`
      : '<p>עוד לא עפת אפילו פעם אחת. מביך.</p>'}
      <button class="btn main" id="home">חזרה</button></section>`, true);
    on('home', home);
  }
  function board() {
    const by = {};
    for (const r of store.runs) { const b = by[' ' + r.name] ??= { name: r.name, top: 0, n: 0 }; b.n++; b.top = Math.max(b.top, r.score); }
    const list = Object.values(by).sort((a, b) => b.top - a.top);
    view(`<section class="poster"><h2>טבלת הפיות המלוכלכים</h2><p>השיאים של כל מי ששיחק במכשיר הזה. מחליפים כינוי ומעבירים את הטלפון.</p>
      ${list.map((p, i) => `<div class="row"><span>${i + 1}. ${esc(p.name)}<small>${p.n === 1 ? 'טיסה אחת' : p.n + ' טיסות'} · ${from(RANKS, p.top)}</small></span><b>${p.top} נק׳</b></div>`).join('') || '<p class="msg">הטבלה ריקה כמו הראש שלך.</p>'}
      <button class="btn main" id="home">חזרה</button></section>`, true);
    on('home', home);
  }

  addEventListener('hashchange', () => { const d = Engine.decode(location.hash, QUESTIONS); if (d) { duel = d; if (!game && store.ok) home(); } });
  store.ok ? home() : gate();
}
