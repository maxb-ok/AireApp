import { spawn } from 'node:child_process';
import { createReadStream, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { mkdtemp, rm } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { extname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(fileURLToPath(new URL('..', import.meta.url)));
const dist = join(root, 'dist');
const listing = join(root, 'store-listing');
const chrome =
  process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const dbgPort = 9333;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.json': 'application/json',
  '.mp3': 'audio/mpeg',
};

const shots = [
  { file: '01-overlay-on-page.png', url: '/stage.html?shot=home', w: 1280, h: 800, wait: 1400 },
  { file: '02-home.png', url: '/stage.html?shot=home', w: 1280, h: 800, wait: 1400 },
  { file: '03-patterns.png', url: '/stage.html?shot=patterns', w: 1280, h: 800, wait: 1400 },
  { file: '04-session.png', url: '/stage.html?shot=session', w: 1280, h: 800, wait: 5400 },
  { file: '05-options.png', url: '/stage.html?shot=options', w: 1280, h: 800, wait: 1400 },
  { file: 'promo-440x280.png', url: '/promo.html', w: 440, h: 280, wait: 800 },
  { file: 'marquee-1400x560.png', url: '/marquee.html', w: 1400, h: 560, wait: 800 },
];

function serve() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const url = new URL(req.url || '/', 'http://127.0.0.1');
      const name = url.pathname === '/' ? '/stage.html' : url.pathname;
      const listingFile = join(listing, name.replace(/^\//, ''));
      const file = existsSync(listingFile) ? listingFile : join(dist, name.replace(/^\//, ''));
      if (!file.startsWith(listing) && !file.startsWith(dist)) {
        res.writeHead(403).end();
        return;
      }
      if (!existsSync(file)) {
        res.writeHead(404).end(`Missing ${name}`);
        return;
      }
      res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
      createReadStream(file).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      const { port } = server.address();
      resolve({ server, port });
    });
  });
}

function wait(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitFor(fn, tries = 80) {
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch {
      await wait(100);
    }
  }
  throw new Error('Chrome DevTools never came up');
}

function connect(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let id = 0;
    const pending = new Map();
    const waiters = new Map();
    ws.addEventListener('open', () => {
      resolve({
        send(method, params = {}) {
          return new Promise((ok, fail) => {
            const n = ++id;
            pending.set(n, { ok, fail });
            ws.send(JSON.stringify({ id: n, method, params }));
          });
        },
        once(method) {
          return new Promise((ok) => {
            const list = waiters.get(method) ?? [];
            list.push(ok);
            waiters.set(method, list);
          });
        },
        close() {
          ws.close();
        },
      });
    });
    ws.addEventListener('error', reject);
    ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.method && waiters.has(msg.method)) {
        for (const ok of waiters.get(msg.method) ?? []) ok(msg.params);
        waiters.delete(msg.method);
      }
      const job = pending.get(msg.id);
      if (!job) return;
      pending.delete(msg.id);
      if (msg.error) job.fail(new Error(`${msg.error.message} (${msg.error.code})`));
      else job.ok(msg.result);
    });
  });
}

async function capture(port, shot, session) {
  await session.send('Emulation.setDeviceMetricsOverride', {
    width: shot.w,
    height: shot.h,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await session.send('Page.enable');
  const loaded = session.once('Page.loadEventFired');
  await session.send('Page.navigate', { url: `http://127.0.0.1:${port}${shot.url}` });
  await Promise.race([loaded, wait(8000)]);
  await wait(shot.wait);
  const { data } = await session.send('Page.captureScreenshot', {
    format: 'png',
    captureBeyondViewport: false,
    fromSurface: true,
  });
  writeFileSync(join(listing, shot.file), Buffer.from(data, 'base64'));
  console.log(`wrote store-listing/${shot.file} (${shot.w}×${shot.h})`);
}

async function main() {
  if (!existsSync(join(dist, 'src/breathe.html'))) {
    throw new Error('Run npm run build first');
  }
  if (!existsSync(chrome)) {
    throw new Error(`Chrome not found at ${chrome}`);
  }
  mkdirSync(listing, { recursive: true });

  const { server, port } = await serve();
  const profile = await mkdtemp(join(tmpdir(), 'aire-store-'));
  const chromeProc = spawn(
    chrome,
    [
      '--headless=new',
      '--disable-gpu',
      '--hide-scrollbars',
      '--no-first-run',
      '--no-default-browser-check',
      '--force-device-scale-factor=1',
      `--user-data-dir=${profile}`,
      `--remote-debugging-port=${dbgPort}`,
      'about:blank',
    ],
    { stdio: 'ignore' },
  );

  try {
    const pages = await waitFor(() =>
      fetch(`http://127.0.0.1:${dbgPort}/json/list`).then(async (r) => {
        if (!r.ok) throw new Error(String(r.status));
        const list = await r.json();
        const page = list.find((t) => t.type === 'page' && t.webSocketDebuggerUrl);
        if (!page) throw new Error('no page');
        return page;
      }),
    );
    const session = await connect(pages.webSocketDebuggerUrl);
    for (const shot of shots) {
      await capture(port, shot, session);
    }
    session.close();
  } finally {
    chromeProc.kill();
    server.close();
    await wait(400);
    await rm(profile, { recursive: true, force: true }).catch(() => {});
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
