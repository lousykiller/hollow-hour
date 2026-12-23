// Four real browser pages over the real transport, against local MQTT brokers.
import { build } from 'esbuild';
import { createRequire } from 'node:module';
import { execSync } from 'node:child_process';
import { createServer } from 'node:http';
import { fileURLToPath } from 'node:url';
import { Aedes } from 'aedes';
import { WebSocketServer, createWebSocketStream } from 'ws';
import { test, ok, until, within, sleep } from './report.js';
import { genRoomCode } from '../../src/net/code.js';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }

const listen = server => new Promise(r => server.listen(0, '127.0.0.1', () => r(server.address().port)));

async function startBroker() {
  const broker = await Aedes.createBroker();
  const server = createServer();
  const wss = new WebSocketServer({ server });
  wss.on('connection', (ws, req) => broker.handle(createWebSocketStream(ws), req));
  const port = await listen(server);
  return { url: `ws://127.0.0.1:${port}/mqtt`, close() { wss.clients.forEach(c => c.terminate()); server.close(); broker.close(); } };
}

// Served from 127.0.0.1 so the page is a secure context and encryption is on.
async function startSite() {
  const entry = fileURLToPath(new URL('./harness.js', import.meta.url));
  const js = (await build({ entryPoints: [entry], bundle: true, format: 'iife', write: false, logLevel: 'error' })).outputFiles[0].text;
  const server = createServer((req, res) => {
    const isJs = req.url === '/app.js';
    res.setHeader('content-type', isJs ? 'text/javascript' : 'text/html');
    res.end(isJs ? js : '<!doctype html><meta charset=utf8><script src="/app.js"></script>');
  });
  const port = await listen(server);
  return { url: `http://127.0.0.1:${port}/`, close() { server.closeAllConnections(); server.close(); } };
}

// Lets a test block direct connections, or cut established ones.
function tapRtc(blocked) {
  const Real = window.RTCPeerConnection;
  window.pcs = [];
  window.RTCPeerConnection = class extends Real {
    constructor(cfg) { super(cfg); window.pcs.push(this); }
    addIceCandidate(c) { return blocked ? Promise.resolve() : super.addIceCandidate(c); }
    setRemoteDescription(d) {
      return super.setRemoteDescription(blocked ? { type: d.type, sdp: d.sdp.replace(/a=candidate:.*\r\n/g, '') } : d);
    }
  };
}

async function openParty(env, { forceRelay = false, blocked = false } = {}) {
  const room = genRoomCode(), pages = [], contexts = [], errors = [];
  const t0 = Date.now();
  for (let i = 0; i < 4; i++) {
    const context = await env.browser.newContext();
    const page = await context.newPage();
    page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(tapRtc, blocked);
    await page.goto(env.site.url, { timeout: 10000 });
    await page.waitForFunction('window.READY === true', null, { timeout: 10000 });
    const joined = Date.now();
    await page.evaluate(o => window.hh.join(o), { room, name: 'p' + i, create: i === 0, brokers: env.brokers, forceRelay });
    await until(async () => { const x = await info(page); return x.pid && x.players === i + 1 && x.lore === 30000; }, 12000, `page ${i} joins`);
    page.joinMs = Date.now() - joined;
    contexts.push(context); pages.push(page);
  }
  await until(async () => (await infos(pages)).every(x => x.players === 4 && x.stats.links.length === 3), 8000, 'full mesh');
  return {
    pages, errors, room, formedMs: Date.now() - t0, slowestJoin: Math.max(...pages.map(p => p.joinMs)),
    async close() { for (const c of contexts) await within(c.close(), 5000, 'close context').catch(() => {}); },
  };
}

const info = page => within(page.evaluate(() => window.hh.info()), 5000, 'page info');
const infos = pages => Promise.all(pages.map(info));
const allPaths = async (pages, path) => (await infos(pages)).every(x => x.stats.links.every(l => l.path === path));

async function carry(pages, item, limit = 5000) {
  await pages[pages.length - 1].evaluate(id => window.hh.use(id), item);
  return until(async () => (await infos(pages)).every(x => x.satchel.includes(item)), limit, item + ' replicated');
}

/** Remove the host with `how`, then require one new host, intact state and a working game. */
async function hostGone(pages, how) {
  await carry(pages, 'key');
  const all = await infos(pages);
  const host = pages[all.findIndex(x => x.host)];
  const rest = pages.filter(p => p !== host);
  const before = all.find(x => x.host).time;
  const t0 = Date.now();
  await how(host);
  await until(async () => {
    const x = await infos(rest);
    return x.filter(y => y.host).length === 1 && x.every(y => y.term === 2 && y.status !== 'migrating');
  }, 6000, 'takeover');
  const ms = Date.now() - t0;
  await until(async () => (await infos(rest)).every(x => x.players === 3), 14000, 'old host removed');
  ok((await infos(rest)).every(x => x.satchel.includes('key') && x.time >= before - 0.5 && x.lore === 30000), 'state intact');
  await carry(rest, 'after');
  return ms;
}

const rtts = async pages => {
  const v = (await infos(pages)).flatMap(x => x.stats.links.map(l => l.rtt)).filter(n => n !== null);
  return v.length ? Math.max(...v) : '-';
};

async function scenario(env, opts, body) {
  const party = await openParty(env, opts);
  try {
    const note = await body(party);
    ok(!party.errors.length, 'page errors: ' + party.errors[0]);
    return note;
  } finally { await party.close(); }
}

export async function runBrowser() {
  const brokers = [await startBroker(), await startBroker()];
  const site = await startSite();
  const browser = await pw.chromium.launch({ args: ['--disable-features=WebRtcHideLocalIpsWithMdns'] });
  // Two live brokers (duplicates) plus one that refuses connections.
  const env = { browser, site, brokers: [...brokers.map(b => b.url), 'ws://127.0.0.1:1/mqtt'] };

  await test('WebRTC: 4 pages join and sync', () => scenario(env, {}, async ({ pages, slowestJoin }) => {
    await until(() => allPaths(pages, 'rtc'), 6000, 'all links direct');
    const sync = await carry(pages, 'lamp');
    await sleep(1500);
    ok(await allPaths(pages, 'rtc'), 'stays direct');
    return `slowest join ${slowestJoin} ms, intent ${sync} ms, rtt ${await rtts(pages)} ms`;
  }));

  await test('WebRTC: host page closed', () => scenario(env, {}, async ({ pages }) => {
    await until(() => allPaths(pages, 'rtc'), 6000, 'direct');
    return `takeover ${await hostGone(pages, p => p.close())} ms`;
  }));

  await test('WebRTC: host page crashes', () => scenario(env, {}, async ({ pages }) => {
    await until(() => allPaths(pages, 'rtc'), 6000, 'direct');
    return `takeover ${await hostGone(pages, p => { p.goto('chrome://crash').catch(() => {}); })} ms`;
  }));

  await test('WebRTC cut mid-game: relay, then back', () => scenario(env, {}, async ({ pages }) => {
    await until(() => allPaths(pages, 'rtc'), 6000, 'direct');
    await pages[1].evaluate(() => window.pcs.forEach(pc => pc.close()));
    const t0 = Date.now();
    await carry(pages.slice(0, 2), 'cut');
    const carried = Date.now() - t0;
    const back = await until(() => allPaths(pages, 'rtc'), 20000, 'direct again');
    return `intent during cut ${carried} ms, direct again in ${back} ms`;
  }));

  await test('direct blocked: automatic relay', () => scenario(env, { blocked: true }, async ({ pages, slowestJoin }) => {
    await until(() => allPaths(pages, 'relay'), 9000, 'relay engaged');
    ok(slowestJoin < 12000, 'join under 12 s');
    await carry(pages, 'lamp');
    return `slowest join ${slowestJoin} ms; takeover ${await hostGone(pages, p => p.close())} ms`;
  }));

  await test('forceRelay: 4 pages, host closed', () => scenario(env, { forceRelay: true }, async ({ pages, slowestJoin }) => {
    ok(await allPaths(pages, 'relay'), 'all relayed');
    ok((await infos(pages)).every(x => x.stats.encrypted), 'encrypted');
    const a = await infos(pages);
    await sleep(3000);
    const b = await infos(pages);
    const rate = Math.max(...b.map((x, i) => (x.stats.published - a[i].stats.published) / 3));
    ok(rate <= 28, `publish rate ${rate}/s`);
    return `slowest join ${slowestJoin} ms, max ${rate.toFixed(1)} msg/s, takeover ${await hostGone(pages, p => p.close())} ms`;
  }));

  await within(browser.close(), 10000, 'browser close').catch(() => {});
  site.close();
  brokers.forEach(b => b.close());
}
