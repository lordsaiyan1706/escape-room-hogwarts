// Developer mode: unlock with the password, then jump, solve and skip — for both players.
// Usage: BASE=http://localhost:3001 [DEV_PASSWORD=...] node tests/e2e/dev.mjs
import { createRequire } from 'node:module';
import fs from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const BASE = process.env.BASE ?? 'http://localhost:3001';
const PW = process.env.DEV_PASSWORD ?? 'mischief-managed';
const SHOTS = process.env.SHOTS ?? 'test-results';
fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fails = 0;
const ok = (c, m) => { console.log((c ? '  ✓ ' : '  ✗ ') + m); if (!c) fails++; };
const view = (p) => p.evaluate(() => window.__ec.get().view);
async function waitFor(p, fn, label, t = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < t) { const v = await view(p); if (v && fn(v)) return v; await sleep(150); }
  throw new Error('timed out: ' + label);
}
async function clearOverlays(p) {
  for (let i = 0; i < 8; i++) {
    const card = p.locator('text=/^Chapter (One|Two|Three|Four|Five)$/');
    if (await card.count()) { await card.first().click({ force: true }).catch(() => {}); await sleep(1400); continue; }
    if (await p.locator('text=/tap to (continue|begin)|…$/').count()) { await p.keyboard.press('Escape'); await sleep(500); continue; }
    break;
  }
}
async function enter(p) {
  await p.goto(p.__url ?? BASE); await sleep(600); await p.mouse.click(600, 400); await sleep(600);
  await p.getByText('Skip intro').click(); await sleep(500); await p.getByText('Start Adventure').click(); await sleep(1200);
}

const b = await chromium.launch();
const A = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const B = await (await b.newContext({ viewport: { width: 1440, height: 900 } })).newPage();
const errs = []; for (const p of [A, B]) p.on('pageerror', (e) => errs.push(e.message));
await enter(A);
await A.getByText('Create a private chamber').click();
const { code } = await waitFor(A, (v) => !!v.code, 'room');
B.__url = `${BASE}/?room=${code}`; await enter(B);
await B.getByText('Enter the chamber').click();
await waitFor(A, (v) => v.players.B?.connected, 'B joined');
await A.getByText('I am ready').click(); await B.getByText('I am ready').click(); await sleep(500);
await A.getByText('Begin the adventure').click();
await waitFor(B, (v) => v.phase === 'playing', 'playing');
await sleep(1500);

// open the pause menu (it holds the settings) and unlock developer mode
await clearOverlays(A);
await A.getByRole('button', { name: 'Pause menu' }).click(); await sleep(500);
await A.getByRole('button', { name: 'Developer mode' }).click();
await A.getByLabel('Developer password').fill('expelliarmus');
await A.getByRole('button', { name: 'Unlock' }).click();
await A.getByText('Wrong password.').waitFor({ timeout: 5000 }).then(() => ok(true, 'a wrong password is refused'), () => ok(false, 'a wrong password is refused'));
await A.getByLabel('Developer password').fill(PW);
await A.getByRole('button', { name: 'Unlock' }).click();
await A.getByText('Jump to a puzzle').waitFor({ timeout: 5000 });
ok(true, 'the right password unlocks the developer tools');
await A.screenshot({ path: `${SHOTS}/dev-panel.png` });

await A.getByRole('button', { name: 'The King’s Walk' }).click();
let vb = await waitFor(B, (v) => v.step?.id === 'c3_king', 'jump on B');
ok(vb.chapter === 3, 'jumping to a puzzle moves both players there');
await A.getByRole('button', { name: 'Solve this puzzle' }).click();
vb = await waitFor(B, (v) => v.step?.id === 'c4_search', 'solve on B');
ok(true, 'solving a puzzle advances both players');
await A.getByRole('button', { name: 'Show all hints' }).click();
await waitFor(A, (v) => v.step?.hints.length === 3, 'hints');
ok(true, 'all three hints are revealed');
await A.getByRole('button', { name: 'Skip to finale' }).click();
const vf = await waitFor(B, (v) => v.phase === 'finale', 'finale on B');
ok(vf.memories.length === 5 && !!vf.finale, 'skipping to the finale unlocks every memory and plays the ending');
await sleep(3000);
await B.screenshot({ path: `${SHOTS}/dev-finale-B.png` });

// from the finale, open settings from the menu? the finale has no pause menu: use the API path the panel uses
await A.evaluate(() => window.__ec.dev('lobby'));
await waitFor(B, (v) => v.phase === 'lobby', 'lobby on B');
ok(true, 'back to lobby works for both players');
const stored = await B.evaluate(() => sessionStorage.getItem('ec.dev'));
ok(stored === null, 'the other player is not given developer access');
ok(errs.length === 0, 'no page errors ' + errs.join(' | '));
await b.close();
console.log(fails ? `${fails} FAILED` : 'DEV MODE OK');
if (fails) process.exitCode = 1;
