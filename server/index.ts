import { DEV_PASSWORD } from './dev.ts';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { WebSocketServer } from 'ws';
import { PersonalizationStore } from './personalization.ts';
import { RoomManager } from './rooms.ts';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = path.resolve(process.env.DATA_DIR ?? path.join(ROOT, 'data'));
const UPLOADS = path.join(DATA_DIR, 'uploads');
const DIST = path.join(ROOT, 'dist');
const PORT = Number(process.env.PORT ?? 3001);
fs.mkdirSync(UPLOADS, { recursive: true });

// ---------- setup PIN (protects the personalization editor) ----------
function setupPin(): string {
  if (process.env.SETUP_PIN) return process.env.SETUP_PIN;
  const f = path.join(DATA_DIR, 'setup-pin.txt');
  if (fs.existsSync(f)) return fs.readFileSync(f, 'utf8').trim();
  const pin = String(crypto.randomInt(100000, 999999));
  fs.writeFileSync(f, pin);
  return pin;
}
const PIN = setupPin();

const personalization = new PersonalizationStore(DATA_DIR);
const rooms = new RoomManager(DATA_DIR, personalization);

const failed = new Map<string, { n: number; until: number }>();
function checkPin(req: http.IncomingMessage): 'ok' | 'bad' | 'locked' {
  const ip = req.socket.remoteAddress ?? '?';
  const f = failed.get(ip);
  if (f && f.until > Date.now() && f.n >= 8) return 'locked';
  const given = String(req.headers['x-setup-pin'] ?? '');
  const ok = given.length === PIN.length && crypto.timingSafeEqual(Buffer.from(given), Buffer.from(PIN));
  if (ok) {
    failed.delete(ip);
    return 'ok';
  }
  failed.set(ip, { n: (f && f.until > Date.now() ? f.n : 0) + 1, until: Date.now() + 10 * 60_000 });
  return 'bad';
}

function readBody(req: http.IncomingMessage, limit: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks: Buffer[] = [];
    req.on('data', (c: Buffer) => {
      size += c.length;
      if (size > limit) {
        reject(new Error('too large'));
        req.destroy();
      } else chunks.push(c);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

const json = (res: http.ServerResponse, status: number, body: unknown) => {
  res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' });
  res.end(JSON.stringify(body));
};

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

function serveFile(res: http.ServerResponse, file: string, cache: string) {
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404).end('Not found');
      return;
    }
    res.writeHead(200, {
      'content-type': MIME[path.extname(file)] ?? 'application/octet-stream',
      'content-length': st.size,
      'cache-control': cache,
      'x-content-type-options': 'nosniff',
    });
    fs.createReadStream(file).pipe(res);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://x');
  const p = decodeURIComponent(url.pathname);
  try {
    if (p === '/api/health') return json(res, 200, { ok: true, rooms: rooms.rooms.size });

    if (p === '/api/setup' && req.method === 'GET') {
      const c = checkPin(req);
      if (c !== 'ok') return json(res, c === 'locked' ? 429 : 401, { error: c === 'locked' ? 'Too many attempts. Wait ten minutes.' : 'Wrong PIN.' });
      return json(res, 200, personalization.get());
    }
    if (p === '/api/setup' && req.method === 'POST') {
      const c = checkPin(req);
      if (c !== 'ok') return json(res, c === 'locked' ? 429 : 401, { error: 'Wrong PIN.' });
      const body = JSON.parse(await readBody(req, 200_000));
      return json(res, 200, personalization.save(body));
    }
    if (p === '/api/setup/photo' && req.method === 'POST') {
      const c = checkPin(req);
      if (c !== 'ok') return json(res, c === 'locked' ? 429 : 401, { error: 'Wrong PIN.' });
      const body = JSON.parse(await readBody(req, 9_000_000));
      const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/.exec(String(body.dataUrl ?? ''));
      if (!m) return json(res, 400, { error: 'Please choose a JPEG, PNG or WebP image.' });
      const buf = Buffer.from(m[2], 'base64');
      const ext = m[1] === 'jpeg' ? 'jpg' : m[1];
      const name = `${crypto.randomBytes(16).toString('hex')}.${ext}`;
      fs.writeFileSync(path.join(UPLOADS, name), buf);
      return json(res, 200, { url: `/uploads/${name}` });
    }
    if (p.startsWith('/uploads/')) {
      const name = path.basename(p);
      if (!/^[a-f0-9]{32}\.(jpg|png|webp)$/.test(name)) return res.writeHead(404).end();
      return serveFile(res, path.join(UPLOADS, name), 'private, max-age=86400');
    }

    // Static client (production build)
    if (fs.existsSync(DIST)) {
      const file = path.join(DIST, path.normalize(p).replace(/^([/\\])+/, ''));
      if (file.startsWith(DIST) && fs.existsSync(file) && fs.statSync(file).isFile())
        return serveFile(res, file, p.startsWith('/assets/') ? 'public, max-age=31536000, immutable' : 'no-cache');
      return serveFile(res, path.join(DIST, 'index.html'), 'no-cache');
    }
    res.writeHead(404).end('Client not built. Run "npm run build", or use "npm run dev" during development.');
  } catch (e) {
    console.error(e);
    if (!res.headersSent) json(res, 500, { error: 'Server error' });
  }
});

const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 32_768 });
wss.on('connection', (ws) => rooms.attach(ws));

// Keep connections alive behind proxies.
setInterval(() => {
  for (const ws of wss.clients) if (ws.readyState === 1) ws.ping();
}, 25_000);
setInterval(() => rooms.sweep(), 60 * 60_000);

const shutdown = () => {
  try {
    rooms.saveNow();
  } finally {
    process.exit(0);
  }
};
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

server.listen(PORT, () => {
  console.log(`\n  ✦ The Enchanted Chamber is listening on http://localhost:${PORT}`);
  console.log(`  ✦ Developer password: ${DEV_PASSWORD}${process.env.DEV_PASSWORD ? ' (from DEV_PASSWORD)' : ''}`);
  console.log(`  ✦ Gift setup PIN: ${PIN}${process.env.SETUP_PIN ? ' (from SETUP_PIN)' : ` (saved in ${path.join(DATA_DIR, 'setup-pin.txt')})`}\n`);
});
