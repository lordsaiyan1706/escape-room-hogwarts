const { chromium } = require('playwright');
const SH = (process.env.SHOTS ?? require('path').join(__dirname, '../../test-results')) + '/';
require('fs').mkdirSync(SH, { recursive: true });
const BASE = process.env.BASE ?? 'http://localhost:3001';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  const p = await ctx.newPage();
  const errs = []; p.on('pageerror', (e) => errs.push(e.message));
  const snap = () => p.evaluate(() => { const s = window.__ecActive.get(); return { solo: s.solo, active: s.active, view: s.view, a: window.__ec.get().view?.you, b: window.__ecB.get().view?.you }; });
  const waitFor = async (fn, label, t = 15000) => { const t0 = Date.now(); while (Date.now() - t0 < t) { const s = await snap(); if (s.view && fn(s)) return s; await sleep(150); } throw new Error('timeout ' + label); };
  await p.goto(BASE);
  await sleep(600); await p.mouse.click(700, 450); await sleep(800);
  await p.getByText('Skip intro').click(); await sleep(600);
  await p.getByText('Start Adventure').click(); await sleep(1500);
  await p.screenshot({ path: SH + '1-menu.png' });
  await p.getByRole('button', { name: /Play both parts/ }).click();
  let s = await waitFor((s) => s.view.players.A?.connected && s.view.players.B?.connected, 'both joined');
  ok(s.solo && s.a === 'A' && s.b === 'B', 'one browser joined the chamber as both Player 1 and Player 2');
  await sleep(1200);
  await p.getByRole('tab').nth(1).click(); await sleep(600);
  s = await snap(); ok(s.active === 'B' && s.view.you === 'B', 'switcher shows Player 2\'s view');
  await p.getByRole('button', { name: /Gryffindor/ }).click(); await sleep(300);
  await p.getByText('I am ready').click(); await sleep(400);
  await p.screenshot({ path: SH + '2-lobby-B.png' });
  await p.keyboard.press('`'); await sleep(600);
  s = await snap(); ok(s.active === 'A', 'backquote key switches back to Player 1');
  await p.getByText('I am ready').click(); await sleep(600);
  await p.getByText('Begin the adventure').click();
  await waitFor((s) => s.view.phase === 'playing', 'playing');
  await sleep(1500);
  for (let i = 0; i < 6; i++) { const c = p.locator('text=/^Chapter (One|Two|Three|Four|Five)$/'); if (await c.count()) { await c.first().click({ force: true }).catch(() => {}); await sleep(1400); continue; } if (await p.locator('text=/tap to (continue|begin)|…$/').count()) { await p.keyboard.press('Escape'); await sleep(500); continue; } break; }
  await p.screenshot({ path: SH + '3-game-A.png' });
  // c1_letter: Player 1 finds the marks, Player 2 searches the tapestry
  await p.evaluate(async () => { for (let i = 0; i < 7; i++) window.__ec.act('c1_letter', { type: 'find', index: i }); window.__ecB.act('c1_letter', { type: 'search', id: 'tapestry' }); });
  await waitFor((s) => s.view.step?.id === 'c1_password', 'c1_password');
  s = await snap();
  const jA = s.view.journal.map((j) => j.id);
  await p.keyboard.press('`'); await sleep(500);
  for (let i = 0; i < 4; i++) { if (await p.locator('text=/tap to (continue|begin)|…$/').count()) { await p.keyboard.press('Escape'); await sleep(400); } }
  const s2 = await snap();
  const jB = s2.view.journal.map((j) => j.id);
  ok(jA.includes('c1-symbols') && !jA.includes('c1-cipher') && jB.includes('c1-cipher') && !jB.includes('c1-symbols'), 'each view still shows only that player\'s own clues');
  await p.screenshot({ path: SH + '4-game-B.png' });
  await p.getByLabel('Speak').fill('fidelis'); await p.getByRole('button', { name: 'Speak' }).click();
  await waitFor((s) => s.view.step?.id === 'c1_door', 'c1_door');
  await p.evaluate(() => { window.__ec.act('c1_door', { type: 'traced' }); window.__ecB.act('c1_door', { type: 'traced' }); });
  await sleep(1200);
  for (let i = 0; i < 4; i++) { if (await p.locator('text=/tap to (continue|begin)|…$/').count()) { await p.keyboard.press('Escape'); await sleep(400); } }
  // the hold-together button: one real press should hold for both players
  const btn = p.getByRole('button', { name: /Alohomora|Holding/ });
  const box = await btn.boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await p.mouse.down(); await sleep(900);
  await p.screenshot({ path: SH + '5-hold.png' });
  await sleep(1400); await p.mouse.up();
  s = await waitFor((s) => s.view.step?.id === 'c2_labels', 'c2_labels', 8000).catch(() => null);
  ok(!!s, 'one press opens the hold-together door for both players');
  // refresh: both players come back
  await p.reload(); await sleep(800); await p.mouse.click(700, 450); await sleep(500);
  const skip = p.getByText('Skip intro'); if (await skip.count()) { await skip.click(); await sleep(500); await p.getByText('Start Adventure').click(); }
  await sleep(1500);
  const cont = p.getByText('Continue our adventure'); if (await cont.count()) await cont.click();
  s = await waitFor((s) => s.view.step?.id === 'c2_labels', 'resume', 15000).catch(() => null);
  const both = await p.evaluate(() => [window.__ec.get().view?.you, window.__ecB.get().view?.you]);
  ok(!!s && s.solo && both[0] === 'A' && both[1] === 'B', 'after a refresh both players are back at the same step');
  await p.screenshot({ path: SH + '6-after-refresh.png' });
  // mobile layout of the switcher
  await p.setViewportSize({ width: 390, height: 844 }); await sleep(800);
  for (let i = 0; i < 4; i++) { const c = p.locator('text=/^Chapter (One|Two|Three|Four|Five)$/'); if (await c.count()) { await c.first().click({ force: true }).catch(() => {}); await sleep(1400); } }
  await p.screenshot({ path: SH + '7-mobile.png' });
  ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
  await b.close();
  console.log(fails ? `${fails} FAILED` : 'SOLO OK');
  if (fails) process.exitCode = 1;
})().catch((e) => { console.error(e); process.exit(1); });
