// node test/e2e.js [תיקיית צילומים]  (דורש playwright)
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), assert = require('assert');
const { QUESTIONS: Q } = require('../questions.js'), root = path.join(__dirname, '..'), out = process.argv[2];
const mime = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
(async () => {
  const srv = http.createServer((q, r) => { const f = path.join(root, q.url === '/' ? 'index.html' : q.url.split('?')[0]); fs.readFile(f, (e, b) => { r.writeHead(e ? 404 : 200, { 'content-type': mime[path.extname(f)] || 'text/plain' }); r.end(b); }); }).listen(0);
  const url = process.env.URL || `http://localhost:${srv.address().port}/`, b = await chromium.launch(), errors = [];
  const open = async (vp, hash = '') => { const c = await b.newContext({ viewport: vp, locale: 'he-IL', permissions: ['clipboard-read', 'clipboard-write'] }); const p = await c.newPage(); p.on('pageerror', e => errors.push(e.message)); p.on('console', m => m.type() === 'error' && errors.push(m.text())); await p.addInitScript(() => { delete Navigator.prototype.share; }); await p.goto(url + hash); return p; };
  const shot = async (p, n, wait = 2100) => { if (out) { await p.waitForTimeout(wait); await p.screenshot({ path: `${out}/${n}.png` }); } const o = await p.evaluate(() => document.documentElement.scrollWidth - innerWidth); assert(o <= 0, n + ' overflow ' + o); };
  const play = async (p, choose, shots) => {
    const ids = [];
    for (let i = 0; i < 7; i++) {
      const q = Q.find(x => x.q === null) || Q[await p.locator('.q').innerText().then(t => Q.findIndex(x => x.q === t))]; ids.push(q.id);
      if (shots && i === 0) await shot(p, shots + '-q', 300);
      if (i === 1 && choose === 0) { await p.fill('#a', 'בלה בלה <b>x</b>'); await p.press('#a', 'Enter'); if (shots) await shot(p, shots + '-wrong', 500); await p.click('#swear'); }
      else { await p.fill('#a', q.answers[choose].names[0]); await p.press('#a', 'Enter'); }
      await p.waitForSelector('#next'); if (shots && i === 3) await shot(p, shots + '-reveal');
      await p.click('#next');
    }
    await p.waitForSelector('.big'); return ids;
  };
  const mobile = async () => {
    const p = await open({ width: 390, height: 844 }); await shot(p, 'gate'); await p.click('#yes');
    await p.click('#free'); assert(await p.locator('#nick').isVisible(), 'חייבים שם');
    await p.fill('#nick', 'ניר <i>'); await shot(p, 'home'); await p.click('#free');
    const a = await play(p, 0, 'm'); assert.strictEqual(await p.locator('.big').innerText(), '6,250'); await shot(p, 'result');
    await p.click('#share'); const text = await p.evaluate(() => navigator.clipboard.readText()); const hash = text.match(/#d-\S+/)[0];
    await p.click('#again'); const c = await play(p, 3); assert(!c.some(x => a.includes(x)), 'שאלה חזרה');
    await p.click('#home'); await p.click('#daily'); await play(p, 5); await p.click('#home'); assert((await p.locator('#daily').innerText()).includes('עפת'));
    await p.click('#hist'); assert.strictEqual(await p.locator('details').count(), 3); await p.locator('summary').first().click(); await shot(p, 'history', 200);
    await p.reload(); await p.click('#board'); assert.strictEqual(await p.locator('.row').count(), 1); await shot(p, 'board', 200);
    const r = await open({ width: 360, height: 640 }, hash); await r.click('#yes'); await r.fill('#nick', 'יריב'); await shot(r, 'duel'); await r.click('#duel');
    assert.deepStrictEqual(await play(r, 9, 's'), a); assert((await r.locator('.poster').first().innerText()).includes('דרך עליך'));
  };
  const desktop = async () => {
    const p = await open({ width: 1280, height: 800 }); await p.click('#yes'); await p.fill('#nick', 'דסקטופ'); await shot(p, 'desk-home'); await p.click('#free'); await play(p, 0, 'd'); await shot(p, 'desk-result');
  };
  const timeout = async () => { const p = await open({ width: 390, height: 844 }); await p.click('#yes'); await p.fill('#nick', 'ישן'); await p.click('#free'); await p.waitForSelector('.stamp', { timeout: 28000 }); assert.strictEqual(await p.locator('.stamp').innerText(), 'נתקעת'); };
  await Promise.all([mobile(), desktop(), timeout()]);
  assert.deepStrictEqual(errors, []); console.log('e2e ok'); await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
