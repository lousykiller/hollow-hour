import { createSession, genRoomCode, normalizeRoomCode } from '../../src/net/session.js';
import { createInterp } from '../../src/net/interp.js';
import { LocalTransport } from '../../src/net/transport.js';
import { createSeal, sha256, topicFor } from '../../src/net/seal.js';
import { createHash } from 'node:crypto';
import { createHub } from './mem.js';
import { createFakeSim } from './fake-sim.js';
import { test, ok, until, sleep } from './report.js';

const LOSSY = { latency: 60, jitter: 40, loss: 0.08 };

function player(hub, id, opts = {}) {
  const c = { id, events: [], statuses: [], skew: 0, transport: opts.transport ?? hub?.join(id) ?? null };
  c.s = createSession({
    transport: c.transport, me: { name: id, char: 'milo', key: opts.key ?? 'key-' + id, tab: opts.tab ?? 'tab-' + id }, create: opts.create,
    createHostSim: createFakeSim, onEvent: e => c.events.push(e), onStatus: s => c.statuses.push(s),
    now: () => performance.now() + c.skew, ...(opts.silence ? { silence: () => opts.silence } : {}),
  });
  return c;
}

const seated = c => c.s.pid && c.s.state?.players?.[c.s.pid];
const hosts = all => all.filter(c => c.s.isHost);

async function party(n, cfg = LOSSY) {
  const hub = createHub(cfg), all = [];
  for (let i = 0; i < n; i++) all.push(player(hub, 'n' + i, { create: i === 0 }));
  await until(() => all.every(seated) && all.every(c => Object.keys(c.s.state.players).length === n), 8000, 'party forms');
  all.sort((a, b) => a.s.slot - b.s.slot);
  return { hub, all, done: () => { all.forEach(c => c.s.leave()); hub.closeAll(); } };
}

/** Use an item through the current host and wait until everyone holds it. */
async function carry(all, item) {
  all[all.length - 1].s.sendIntent({ t: 'use', id: item });
  await until(() => all.every(c => c.s.state.satchel.includes(item)), 6000, item + ' replicated');
}

async function takeover(survivors, limit) {
  const ms = await until(() => hosts(survivors).length === 1 && survivors.every(c => c.s.term === hosts(survivors)[0].s.term && c.s.term > 1), limit, 'one new host');
  return ms;
}

export async function runUnit() {
  await test('room codes, hash, encryption', async () => {
    for (let i = 0; i < 500; i++) { const c = genRoomCode(); ok(normalizeRoomCode(c) === c && !/[AEIOUY]/.test(c), 'code ' + c); }
    ok(normalizeRoomCode(' bc-dF ') === 'BCDF' && normalizeRoomCode('BCD') === null && normalizeRoomCode('ABCD') === null, 'normalize');
    for (const s of ['', 'abc', 'x'.repeat(200)]) ok(sha256(s) === createHash('sha256').update(s).digest('hex'), 'sha256 ' + s.length);
    const a = await createSeal('BCDF'), b = await createSeal('BCDG');
    const sealed = await a.seal({ secret: 'wren' });
    ok((await a.open(sealed)).secret === 'wren' && await b.open(sealed) === null, 'seal');
    ok(!Buffer.from(sealed).includes('wren') && topicFor('BCDF') !== topicFor('BCDG') && !topicFor('BCDF').includes('BCDF'), 'leak');
  });

  await test('interpolation: wrap, delay, teleport', async () => {
    const it = createInterp();
    it.push('a', 0, { x: 0, y: 0, z: 0, yaw: 3.1 });
    it.push('a', 100, { x: 1, y: 0, z: 0, yaw: -3.1 });
    const mid = it.sample('a', 170);
    ok(Math.abs(mid.x - 0.5) < 1e-9 && Math.abs(Math.abs(mid.yaw) - Math.PI) < 0.01, 'mid ' + JSON.stringify(mid));
    ok(Math.abs(it.sample('a', 1000).x - 2.5) < 1e-9, 'extrapolation capped at 150 ms');
    it.push('a', 200, { x: 20, y: 0, z: 0, yaw: 0 });
    ok(it.sample('a', 260).x === 20, 'teleport');
  });

  await test('solo play with no network', async () => {
    const c = player(null, 'solo');
    await until(() => c.s.isHost && c.s.state.t > 0.2, 2000, 'solo runs');
    c.s.sendPose({ x: 5 }); c.s.sendIntent({ t: 'use', id: 'key' });
    await until(() => c.s.state.satchel[0] === 'key' && c.events.length === 1, 1000, 'intent');
    ok(c.s.state.players[c.s.pid].x === 5 && c.s.slot === 0, 'pose');
    c.s.leave();
  });

  await test('4 players, 8% loss: sync and events', async () => {
    const { all, done } = await party(4);
    ok(new Set(all.map(c => c.s.slot)).size === 4 && all[0].s.isHost && hosts(all).length === 1, 'slots and host');
    const walk = setInterval(() => all[2].s.sendPose({ x: 11, yaw: 1 }), 66); // as the game does: one of them may get lost, the next one says the same
    try { await until(() => all.every(c => c.s.state.players[all[2].s.pid].x === 11), 3000, 'pose'); } finally { clearInterval(walk); }
    for (let i = 0; i < 20; i++) all[1].s.sendIntent({ t: 'use', id: 'i' + i });
    all[1].s.sendIntent({ t: 'scare', id: 'boo', to: all[3].s.pid });
    await until(() => all.every(c => c.s.state.satchel.length === 20 && c.events.filter(e => e.t === 'toast').length === 20), 8000, 'intents');
    await until(() => all[3].events.some(e => e.t === 'scare'), 3000, 'scare');
    await sleep(400);
    ok(all.every(c => c.events.filter(e => e.t === 'toast').map(e => e.text).join() === all[0].s.state.satchel.join()), 'events once, in order');
    ok(all.filter(c => c.events.some(e => e.t === 'scare')).length === 1, 'targeted event only');
    ok(all.every(c => c.s.state.lore.length === 30000), 'chunked state');
    done();
  });

  await test('fifth player refused', async () => {
    const { hub, all, done } = await party(4);
    const fifth = player(hub, 'n4');
    await until(() => fifth.statuses.includes('full'), 16000, 'full');
    ok(Object.keys(all[0].s.state.players).length === 4 && fifth.statuses.at(-1) === 'full', 'still four');
    done();
  });

  await test('late join gets full state', async () => {
    const { hub, all, done } = await party(2);
    await carry(all, 'tuning-key');
    const late = player(hub, 'late');
    const ms = await until(() => seated(late) && late.s.state.satchel.includes('tuning-key') && late.s.state.lore, 3000, 'late state');
    done();
    return `seated with state in ${ms} ms`;
  });

  await test('a key the host deletes disappears everywhere', async () => {
    const g = await party(2, { latency: 20, jitter: 5, loss: 0 }), host = hosts(g.all)[0], other = g.all.find(c => c !== host);
    host.s.state.lobby = 1; await until(() => other.s.state.lobby === 1, 3000, 'lobby arrives');
    delete host.s.state.lobby; await until(() => !('lobby' in other.s.state), 3000, 'lobby goes away'); g.done();
  });

  await test('host vanishes (no goodbye)', async () => {
    const { all, done } = await party(4);
    await carry(all, 'key');
    const before = all[1].s.state.t;
    all[0].transport.kill(); all[0].s.leave();
    const rest = all.slice(1);
    const ms = await takeover(rest, 6000);
    ok(rest[0].s.isHost && rest[0].s.term === 2, 'lowest slot takes over');
    await until(() => rest.every(c => Object.keys(c.s.state.players).length === 3), 3000, 'old host removed');
    ok(rest.every(c => c.s.state.satchel.includes('key') && c.s.state.t >= before), 'state intact');
    await carry(rest, 'after');
    done();
    return `takeover ${ms} ms`;
  });

  await test('host and next slot both vanish', async () => {
    const { all, done } = await party(4);
    for (const c of all.slice(0, 2)) { c.transport.kill(); c.s.leave(); }
    const rest = all.slice(2);
    const ms = await takeover(rest, 6000);
    ok(rest[0].s.isHost, 'slot 2 hosts');
    done();
    return `takeover ${ms} ms`;
  });

  await test('host leaves cleanly', async () => {
    const { all, done } = await party(3);
    await carry(all, 'key');
    all[0].s.leave();
    const ms = await takeover(all.slice(1), 1500);
    ok(all[1].s.state.satchel.includes('key'), 'state intact');
    done();
    return `takeover ${ms} ms`;
  });

  await test('split brain heals to the higher term', async () => {
    const { hub, all, done } = await party(3);
    hub.isolate(all[0].id);
    await until(() => all[1].s.isHost && all[2].s.term === 2, 6000, 'others move on');
    ok(all[0].s.isHost, 'isolated host still thinks it leads');
    await carry(all.slice(1), 'new-world');
    hub.heal();
    const ms = await until(() => hosts(all).length === 1 && !all[0].s.isHost && all[0].s.state.satchel.includes('new-world')
      && Object.keys(all[1].s.state.players).length === 3, 4000, 'old host steps down');
    ok(all.every(c => c.s.term === 2) && all[0].s.slot === 0, 'converged, slot kept');
    done();
    return `healed in ${ms} ms`;
  });

  await test('host that slept steps down', async () => {
    const { hub, all, done } = await party(3, { latency: 40, jitter: 20 });
    hub.isolate(all[0].id);
    await until(() => all[1].s.isHost, 6000, 'new host');
    const frozen = all[0].s.state.t;
    all[0].skew += 20000; // its own timer sees a long gap
    hub.heal();
    await until(() => !all[0].s.isHost, 1400, 'steps down during its listening pause');
    ok(frozen >= 0 && all[1].s.isHost, 'new host keeps leading');
    done();
  });

  await test('offline client does not fork the game', async () => {
    const { hub, all, done } = await party(2);
    all[1].transport.online = false;
    hub.isolate(all[1].id);
    await sleep(6500);
    ok(!all[1].s.isHost, 'must not take over while offline');
    done();
  });

  await test('rejoin keeps slot', async () => {
    const { hub, all, done } = await party(4);
    const slot = all[2].s.slot, pid = all[2].s.pid;
    all[2].s.leave();
    await until(() => Object.keys(all[0].s.state.players).length === 3, 3000, 'left');
    const back = player(hub, 'again', { key: 'key-' + all[2].id });
    await until(() => seated(back), 4000, 'rejoin');
    ok(back.s.slot === slot && back.s.pid === pid, `slot ${back.s.slot} != ${slot}`);
    back.s.leave(); done();
  });

  await test('a page that crashes three times keeps one seat', async () => {
    const { hub, all, done } = await party(3); const pid = all[2].s.pid; let last = all[2], left = [];
    for (let i = 0; i < 3; i++) { // no goodbye: the old page is still thought to be there when the new one asks
      hub.isolate(last.id); left.push(last); last = player(hub, 'crash' + i, { key: pid, tab: 'tab-' + all[2].id });
      await until(() => seated(last), 4000, 'back after crash ' + i); ok(last.s.pid === pid, 'own seat, not ' + last.s.pid);
    }
    ok(all[0].s.roster.length === 3, 'no ghosts: ' + all[0].s.roster.length); const fourth = player(hub, 'fourth'); await until(() => seated(fourth), 4000, 'a friend still fits');
    left.concat(last, fourth).forEach(x => x.s.leave()); done();
  });

  await test('the host page dies and comes back: nobody waits for the dead one', async () => {
    const hub = createHub({ latency: 20, jitter: 5, loss: 0 }), all = [0, 1, 2].map(i => player(hub, 'h' + i, { create: i === 0, silence: 12000 }));
    await until(() => all.every(seated) && all.every(c => Object.keys(c.s.state.players).length === 3), 8000, 'party'); const pid = all[0].s.pid; await carry(all, 'k');
    const twin = player(hub, 'twin', { key: 'other', tab: 'tab-h0' }); await sleep(2500); ok(all[0].s.isHost && all[0].s.term === 1, 'a second tab like the host\'s, while the host is alive, changes nothing'); twin.s.leave(); await sleep(300);
    all[0].transport.kill(); all[0].s.leave(); await sleep(1500); const t = performance.now(), back = player(hub, 'again', { key: pid, tab: 'tab-h0' });
    await until(() => seated(back) && [all[1], all[2], back].every(c => c.s.term === 2 && c.s.state.satchel.includes('k')), 5000, 'one new host at once'); ok(back.s.pid === pid, 'in the same seat'); ok(performance.now() - t < 4000, 'fast');
    [...all, back].forEach(c => c.s.leave()); hub.closeAll();
  });

  await test('client timed out, comes back', async () => {
    const { hub, all, done } = await party(3, { latency: 40, jitter: 20, timeout: 2000 });
    const slot = all[2].s.slot;
    hub.isolate(all[2].id);
    all[2].transport.online = false; // a dead connection knows it is offline
    await until(() => Object.keys(all[0].s.state.players).length === 2, 5000, 'timed out');
    hub.heal();
    all[2].transport.online = true;
    const ms = await until(() => Object.keys(all[0].s.state.players).length === 3 && seated(all[2]), 4000, 'seated again');
    ok(all[2].s.slot === slot && hosts(all).length === 1, 'same slot, one host');
    done();
    return `back in ${ms} ms`;
  });

  await test('LocalTransport: tabs and takeover', async () => {
    const room = 'T' + Math.random().toString(36).slice(2, 6);
    const make = (id, create) => player(null, id, { transport: LocalTransport({ room, id }), create });
    const a = make('a', true), b = make('b'), c = make('c');
    await until(() => [a, b, c].every(seated), 4000, 'join');
    a.s.leave();
    const ms = await takeover([b, c], 1500);
    b.s.leave(); c.s.leave();
    return `takeover ${ms} ms`;
  });
}
