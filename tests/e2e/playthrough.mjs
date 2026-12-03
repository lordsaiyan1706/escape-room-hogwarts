// End-to-end: two real browsers (one desktop, one phone) play the whole game against a running server.
// Usage: start the server (npm run build && npm start), then: BASE=http://localhost:3001 node tests/e2e/playthrough.mjs
// Set SHOTS=dir to save screenshots of every step from both players' points of view.
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// Playwright is resolved from the environment (globally installed) or from node_modules.
const { chromium, devices } = createRequire(import.meta.url)('playwright');

const BASE = process.env.BASE ?? 'http://localhost:3001';
const SHOTS = process.env.SHOTS;
if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let shotN = 0;
async function shot(page, name) {
  if (!SHOTS) return;
  await page.screenshot({ path: path.join(SHOTS, `${String(++shotN).padStart(2, '0')}-${name}.png`) });
}
function assert(cond, msg) {
  if (!cond) throw new Error('ASSERTION FAILED: ' + msg);
  console.log('  ✓ ' + msg);
}

const browser = await chromium.launch();
const ctxA = await browser.newContext({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const ctxB = await browser.newContext({ ...devices['iPhone 13'], deviceScaleFactor: 1 });
const A = await ctxA.newPage();
const B = await ctxB.newPage();
const errors = [];
for (const [n, p] of [['A', A], ['B', B]]) {
  p.on('pageerror', (e) => errors.push(`${n}: ${e.message}`));
  p.on('console', (m) => m.type() === 'error' && errors.push(`${n} console: ${m.text()}`));
}

const view = (p) => p.evaluate(() => window.__ec.get().view);
const act = (p, step, action) => p.evaluate(([s, a]) => window.__ec.act(s, a), [step, action]);
async function waitFor(p, fn, label, timeout = 15000) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) {
    const v = await view(p);
    if (v && fn(v)) return v;
    await sleep(150);
  }
  throw new Error('Timed out waiting for ' + label);
}
async function clearOverlays(p) {
  for (let i = 0; i < 8; i++) {
    const card = p.locator('text=/^Chapter (One|Two|Three|Four|Five)$/');
    if (await card.count()) {
      await card.first().click({ force: true }).catch(() => {});
      await sleep(1400);
      continue;
    }
    if (await p.locator('text=/tap to (continue|begin)|…$/').count()) {
      await p.keyboard.press('Escape');
      await sleep(500);
      continue;
    }
    break;
  }
}

console.log('Intro & menu');
await A.goto(BASE);
await sleep(800);
await shot(A, 'gate');
await A.mouse.click(700, 450);
await sleep(5200);
await shot(A, 'intro-envelope');
await sleep(5000);
await shot(A, 'intro-letter');
await A.getByText('Skip intro').click();
await sleep(3600);
await shot(A, 'intro-title');
await A.getByText('Start Adventure').click();
await sleep(1500);
await A.getByText('Create a private chamber').click();
const v0 = await waitFor(A, (v) => v.phase === 'lobby', 'room created');
const code = v0.code;
assert(/^[A-Z0-9]{6}$/.test(code), `room code ${code} generated`);
await sleep(1200);
await shot(A, 'lobby-alone');

console.log('Player 2 joins by invite link');
await B.goto(`${BASE}/?room=${code}`);
await sleep(600);
await B.mouse.click(200, 400);
await sleep(800);
await B.getByText('Skip intro').click();
await sleep(3600);
await B.getByText('Start Adventure').click();
await sleep(1200);
await B.getByText('Enter the chamber').click();
await waitFor(B, (v) => v.phase === 'lobby' && v.you === 'B', 'B joined');
await waitFor(A, (v) => !!v.players.B?.connected, 'A sees B');
assert(true, 'both players are in the lobby on separate devices');

// profiles
await A.getByPlaceholder('Your name').fill('Aurora');
await A.getByRole('button', { name: /Ravenclaw/ }).click();
await B.getByPlaceholder('Your name').fill('Cassian');
await B.getByRole('button', { name: /Gryffindor/ }).click();
await B.getByRole('button', { name: 'curly' }).click();
await sleep(900);
await waitFor(A, (v) => v.players.B?.name === 'Cassian' && v.players.B?.house === 'gryffindor', 'profile sync');
assert(true, 'character choices sync between devices');
await shot(A, 'lobby-both');
await shot(B, 'lobby-mobile');
await A.getByText('I am ready').click();
await B.getByText('I am ready').click();
await sleep(700);
await A.getByText('Begin the adventure').click();
await waitFor(B, (v) => v.phase === 'playing', 'game started on B');
assert(true, 'game starts for both players');
await sleep(1800);
await shot(A, 'chapter1-card');
await clearOverlays(A);
await clearOverlays(B);

// ---- solvers using only what each player's own screen shows ----
const solvers = {
  async c1_letter() {
    const va = await view(A);
    // Player 1 uses the wand-light: hover the mark, then click it (real pointer interaction)
    const box = await A.locator('.parchment').first().boundingBox();
    for (const [i, m] of va.step.data.marks.entries()) {
      const x = box.x + (box.width * m.x) / 100;
      const y = box.y + (box.height * m.y) / 100;
      await A.mouse.move(x, y, { steps: 3 });
      await sleep(120);
      if (i === 2) await shot(A, 'c1-wandlight');
      await A.mouse.click(x, y);
      await sleep(150);
    }
    await B.getByRole('button', { name: 'Tapestry of a grazing unicorn' }).click();
    await sleep(500);
    await shot(B, 'c1-corridor-B');
  },
  async c1_password() {
    const a = await view(A);
    const b = await view(B);
    const signs = a.journal.find((j) => j.id === 'c1-symbols').data;
    const table = b.journal.find((j) => j.id === 'c1-cipher').data;
    assert(!a.journal.some((j) => j.id === 'c1-cipher') && !b.journal.some((j) => j.id === 'c1-symbols'), 'asymmetric clues: each player holds only their half');
    await A.getByLabel('Speak').fill('lumos');
    await A.getByRole('button', { name: 'Speak' }).click();
    await sleep(700);
    await shot(A, 'c1-password-wrong');
    await B.getByLabel('Speak').fill(signs.map((s) => table[s]).join(''));
    await B.getByRole('button', { name: 'Speak' }).click();
  },
  async c1_door() {
    await act(A, 'c1_door', { type: 'traced' });
    await act(B, 'c1_door', { type: 'traced' });
    await sleep(400);
    await shot(A, 'c1-door');
    await act(A, 'c1_door', { type: 'hold', down: true });
    await act(B, 'c1_door', { type: 'hold', down: true });
    await sleep(2200);
  },
  async c2_labels() {
    const order = ['asphodel', 'phoenix', 'wolfsbane', 'moonstone', 'dragon', 'unicorn'];
    for (let i = 0; i < 6; i++) await act(A, 'c2_labels', { type: 'assign', pos: i, label: order[(i + 1) % 6] });
    await act(A, 'c2_labels', { type: 'check' });
    await sleep(500);
    for (let i = 0; i < 6; i++) await act(A, 'c2_labels', { type: 'assign', pos: i, label: order[i] });
    await sleep(500);
    await shot(A, 'c2-shelf-A');
    await shot(B, 'c2-guide-B');
    await act(A, 'c2_labels', { type: 'check' });
  },
  async c2_brew() {
    await B.getByRole('button', { name: 'Low' }).click();
    await sleep(300);
    await A.getByRole('button', { name: 'Add Root of Asphodel' }).click();
    await sleep(900);
    for (let i = 0; i < 3; i++) {
      await B.getByRole('button', { name: /Sunwise/ }).click();
      await sleep(250);
    }
    await shot(A, 'c2-brew-A');
    await shot(B, 'c2-brew-B');
    await A.getByRole('button', { name: 'Add Moonstone Dust' }).click();
    await sleep(900);
    await B.getByRole('button', { name: 'High' }).click();
    await sleep(300);
    await A.getByRole('button', { name: 'Add Phoenix Tears' }).click();
    await sleep(900);
    await B.getByRole('button', { name: /Against/ }).click();
    await sleep(800);
  },
  async c3_knight() {
    await shot(A, 'c3-seer-A');
    await shot(B, 'c3-mist-B');
    for (const sq of ['c3', 'd1', 'e3', 'f5', 'h6', 'g8']) {
      await B.getByRole('button', { name: new RegExp('^' + sq.toUpperCase()) }).click();
      await sleep(350);
    }
  },
  async c3_king() {
    await act(A, 'c3_king', { type: 'move', to: 'd2' }); // into the rook's line: struck!
    await sleep(500);
    await shot(A, 'c3-struck');
    for (const sq of ['e2', 'f3', 'g4', 'g5', 'f6', 'f7', 'e8', 'd8']) {
      await act(A, 'c3_king', { type: 'move', to: sq });
      await sleep(200);
    }
  },
  async c4_search() {
    await A.getByRole('button', { name: 'Brass celestial globe' }).click();
    await B.getByRole('button', { name: 'A suspiciously light book' }).click();
    await sleep(600);
    await shot(A, 'c4-search-A');
    await act(A, 'c4_search', { type: 'use', item: 'key', target: 'chest' });
    await act(B, 'c4_search', { type: 'use', item: 'lens', target: 'page' });
  },
  async c4_runes() {
    await sleep(400);
    await shot(A, 'c4-runes-A');
    await shot(B, 'c4-primer-B');
    const a = await view(A);
    const b = await view(B);
    const letters = Object.fromEntries(b.step.data.primer.runes.map((r) => [r.id, r.letter]));
    await act(B, 'c4_runes', { type: 'answer', text: a.step.data.words.map((w) => w.map((id) => letters[id]).join('')).join(' ') });
  },
  async c4_shelf() {
    await sleep(400);
    await shot(A, 'c4-shelf-A');
    const sol = ['blue', 'green', 'brown', 'crimson', 'white', 'gold'];
    let order = (await view(A)).step.data.books.map((x) => x.id);
    for (let i = 0; i < 6; i++) {
      const j = order.indexOf(sol[i]);
      if (j !== i) {
        await act(i % 2 ? B : A, 'c4_shelf', { type: 'swap', i, j });
        [order[i], order[j]] = [order[j], order[i]];
        await sleep(250);
      }
    }
  },
  async c4_word() {
    await sleep(400);
    await shot(B, 'c4-word-B');
    const b = await view(B);
    await act(B, 'c4_word', { type: 'answer', text: b.step.data.books.map((x) => x.title[0]).join('') });
  },
  async c5_stairs() {
    await sleep(400);
    await shot(A, 'c5-map-A');
    await shot(B, 'c5-levers-B');
    for (const n of [0, 1, 1, 2]) {
      await B.getByRole('button', { name: /^Pull/ }).nth(n).click();
      await sleep(400);
    }
  },
  async c5_seals() {
    const want = ['crown', 'phoenix', 'N', 'bond'];
    for (let i = 0; i < 4; i++) {
      const p = i < 2 ? A : B;
      for (let k = 0; k < 13; k++) {
        const seal = (await view(p)).step.data.seals[i];
        if (seal.options[seal.current].id === want[i]) break;
        await act(p, 'c5_seals', { type: 'turn', seal: i, dir: 1 });
        await sleep(60);
      }
    }
    await sleep(400);
    await shot(A, 'c5-seals-A');
    await act(B, 'c5_seals', { type: 'press' });
  },
  async c5_hands() {
    await sleep(400);
    await shot(B, 'c5-hands-B');
    await act(A, 'c5_hands', { type: 'hold', down: true });
    await act(B, 'c5_hands', { type: 'hold', down: true });
    await sleep(2200);
  },
};

let reloaded = false;
for (let guard = 0; guard < 40; guard++) {
  const v = await view(A);
  if (v.phase !== 'playing') break;
  const id = v.step.id;
  console.log(`Chapter ${v.chapter}: ${id}`);
  await clearOverlays(A);
  await clearOverlays(B);
  if (id === 'c2_brew' && !reloaded) {
    // refresh Player 2's browser mid-game: progress must survive
    reloaded = true;
    await B.reload();
    await sleep(800);
    await B.mouse.click(200, 400);
    await sleep(500);
    await B.getByText('Skip intro').click();
    await sleep(3600);
    await B.getByText('Start Adventure').click();
    const vb = await waitFor(B, (x) => x.phase === 'playing', 'B resumed after refresh');
    assert(vb.step.id === 'c2_brew' && vb.you === 'B', 'refresh: Player 2 rejoined the same chamber at the same step');
    await sleep(1000);
    await clearOverlays(B);
  }
  await solvers[id]();
  await waitFor(A, (x) => x.step?.id !== id, `${id} solved`, 20000);
  await waitFor(B, (x) => x.step?.id !== id, `${id} synced to B`, 5000);
  assert(true, `${id} solved and synced to both players`);
  await sleep(1200);
}

console.log('Finale');
const fa = await waitFor(A, (v) => v.phase === 'finale', 'finale');
assert(fa.memories.length === 5, 'all five memories unlocked');
await sleep(12000);
await shot(A, 'finale-figure');
await shot(B, 'finale-figure-mobile');
await sleep(12500);
await shot(A, 'finale-anniversary');
await sleep(9000);
await shot(A, 'finale-letter');
await B.getByText('Skip to the end').click();
await sleep(2500);
await shot(B, 'finale-end-mobile');

assert(errors.length === 0, `no page errors (${errors.join(' | ')})`);
await browser.close();
console.log('\nPLAYTHROUGH COMPLETE ✦');
