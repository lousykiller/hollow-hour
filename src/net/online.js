// Internet transport: MQTT brokers for discovery and signalling, WebRTC per pair, MQTT relay as fallback.
import { createMqtt } from './mqtt.js';
import { createLink } from './rtc.js';
import { createStream } from './stream.js';
import { createSeal, topicFor } from './seal.js';
import { emitter, randomId } from './code.js';

export const BROKERS = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt', 'wss://test.mosquitto.org:8081/'];
export const ICE_SERVERS = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun.cloudflare.com:3478' },
  { urls: ['turn:eu-0.turn.peerjs.com:3478', 'turn:us-0.turn.peerjs.com:3478'], username: 'peerjs', credential: 'peerjsp' },
];

const TICK = 40;           // one relay publish per tick at most: 25 per second
const RELAY_AFTER = 5000;  // grace for WebRTC before falling back
const CHANNEL_STALE = 3500; // an "open" channel that has gone quiet is not trusted
const PEER_TIMEOUT = 12000;
const RTO_RTC = 2000, RTO_RELAY = 900;

const kindOf = d => d?.m ?? d?.t ?? d?.k ?? '';

export function OnlineTransport({ room, id = randomId(), brokers = BROKERS, iceServers = ICE_SERVERS, forceRelay = false }) {
  const bus = emitter(), peers = new Map(), gone = new Set(), dedup = new Map();
  const root = topicFor(room), allTopic = root + '/all', myTopic = root + '/p/' + id;
  const rtcOk = !forceRelay && typeof globalThis.RTCPeerConnection === 'function';
  const loose = new Map(); // unreliable relay messages waiting for the tick, latest wins per kind and target
  const counters = { published: 0, relayed: 0, rtcSent: 0, received: 0 };
  const born = Date.now();
  let seq = 0, closed = false, seal = null, clients = [], byePacket = null, lastHi = 0, online = false, flushSoon = false;

  // ---- MQTT ----
  async function start() {
    seal = await createSeal(room);
    byePacket = await seal.seal({ f: id, k: 'bye' });
    if (closed) return;
    clients = brokers.map((url, i) => createMqtt({
      url, clientId: 'hh' + id + i, topics: [allTopic, myTopic],
      onMessage: (_t, bytes) => receivePacket(bytes),
      onStatus: up => brokerStatus(up),
    }));
  }

  function brokerStatus(up) {
    online = clients.some(c => c.connected);
    if (up) hello();
    bus.emit('status', status());
  }

  const status = () => ({ brokers: clients.filter(c => c.connected).length, of: brokers.length, peers: peers.size, encrypted: !!seal?.encrypted });

  function emitPacket(topic, bytes) {
    let ok = false;
    for (const c of clients) ok = c.publish(topic, bytes) || ok;
    if (ok) counters.published++;
    return ok;
  }

  // Sealing is async; chain it so packets leave in the order they were made.
  let outbound = Promise.resolve();
  function publish(topic, body) {
    const msg = { f: id, s: ++seq, ...body };
    outbound = outbound.then(async () => { if (seal && !closed) emitPacket(topic, await seal.seal(msg)); }).catch(e => console.warn('publish', e.message));
  }

  // The same packet arrives once per broker; keep the first.
  function fresh(from, s) {
    let d = dedup.get(from);
    if (!d) dedup.set(from, d = { max: 0, seen: new Set() });
    if (s <= d.max - 512 || d.seen.has(s)) return false;
    d.seen.add(s);
    d.max = Math.max(d.max, s);
    if (d.seen.size > 1024) for (const v of d.seen) if (v <= d.max - 512) d.seen.delete(v);
    return true;
  }

  let inbound = Promise.resolve();
  function receivePacket(bytes) {
    inbound = inbound.then(async () => {
      const m = await seal.open(bytes);
      if (!m || closed || m.f === id || gone.has(m.f)) return;
      if (m.k === 'bye') return drop(m.f, true);
      if (!fresh(m.f, m.s)) return;
      counters.received++;
      handlePacket(m);
    }).catch(e => console.warn('receive', e.message));
  }

  function handlePacket(m) {
    if (m.k === 'hi') return void meet(m.f);
    if (m.k === 'sig') { const p = meet(m.f); p.link?.onSignal(m.sig); return; }
    if (m.k !== 'rel') return;
    const frame = m.p?.[id];
    const loosed = (m.u ?? []).filter(([to]) => to.includes(id));
    if (!frame && !loosed.length) return;
    const p = meet(m.f);
    ready(p); // they reached us by relay, so relay works for this pair
    if (frame) handleFrame(p, frame);
    for (const [, data] of loosed) {
      if (m.s > (p.looseSeq.get(kindOf(data)) ?? 0)) { p.looseSeq.set(kindOf(data), m.s); bus.emit('msg', data, p.id); }
    }
  }

  function hello() {
    lastHi = Date.now();
    publish(allTopic, { k: 'hi' });
  }

  // ---- peers ----
  function meet(pid) {
    let p = peers.get(pid);
    if (p) { p.heard = Date.now(); return p; }
    p = { id: pid, heard: Date.now(), since: Date.now(), ready: false, rtcAt: 0, rtt: null, path: 'connecting', stream: createStream(), looseSeq: new Map(), link: null };
    peers.set(pid, p);
    if (rtcOk) {
      p.link = createLink({
        iceServers, offerer: id < pid,
        signal: sig => publish(root + '/p/' + pid, { k: 'sig', sig }),
        onText: text => channelText(p, text),
        onChange: () => channelChange(p),
      });
    }
    if (Date.now() - lastHi > 300) hello(); // so a newcomer learns about us at once
    if (!rtcOk) ready(p);
    return p;
  }

  function ready(p) {
    if (p.ready || peers.get(p.id) !== p) return;
    p.ready = true;
    updatePath(p);
    bus.emit('join', p.id);
  }

  function drop(pid, clean) {
    const p = peers.get(pid);
    if (clean) gone.add(pid);
    if (!p) return;
    peers.delete(pid);
    p.link?.close();
    for (const key of loose.keys()) if (key.startsWith(pid + '|')) loose.delete(key);
    if (p.ready) bus.emit('leave', pid, { clean });
  }

  // ---- WebRTC ----
  function channelChange(p) {
    if (p.link?.open) {
      if (!p.rtcAt) p.rtcAt = Date.now();
      p.link.send(true, JSON.stringify({ ping: Date.now() }));
      ready(p);
    } else p.rtcAt = 0;
    updatePath(p);
  }

  const channelUsable = p => !!p.link?.open && Date.now() - p.rtcAt < CHANNEL_STALE;

  function updatePath(p) {
    const path = channelUsable(p) ? 'rtc' : p.ready ? 'relay' : 'connecting';
    if (path === p.path) return;
    p.path = path;
    p.stream.resendNow(); // whatever was in flight on the old path may be lost
    bus.emit('status', status());
  }

  function channelText(p, text) {
    if (closed || peers.get(p.id) !== p) return;
    let f;
    try { f = JSON.parse(text); } catch { return; }
    p.heard = p.rtcAt = Date.now();
    if (f.bye) return drop(p.id, true);
    ready(p);
    if (f.ping) return void p.link.send(false, JSON.stringify({ pong: f.ping }));
    if (f.pong) { p.rtt = Date.now() - f.pong; return; }
    if ('u' in f) return bus.emit('msg', f.u, p.id);
    handleFrame(p, f);
  }

  function handleFrame(p, f) {
    if (f.a) p.stream.ack(f.a);
    if (f.r) for (const data of p.stream.receive(f)) bus.emit('msg', data, p.id);
  }

  // ---- sending ----
  function send(to, data, { reliable = true } = {}) {
    if (closed) return;
    const targets = to ? [peers.get(to)].filter(Boolean) : [...peers.values()];
    for (const p of targets) {
      if (reliable) p.stream.push(data);
      else if (p.path === 'rtc' && p.link.send(false, JSON.stringify({ u: data }))) counters.rtcSent++;
      else if (p.ready) loose.set(p.id + '|' + kindOf(data), { to: p.id, data });
    }
    // Direct channels need not wait for the relay tick.
    if (reliable && !flushSoon) { flushSoon = true; queueMicrotask(() => { flushSoon = false; flushChannels(); }); }
  }

  // Sends due reliable items and acks. Returns the relay frame if this peer needs one.
  function flushPeer(p, now, relay, rto) {
    const direct = p.path === 'rtc';
    if (!direct && !relay) return null;
    const items = p.stream.due(now, rto ?? (direct ? RTO_RTC : RTO_RELAY));
    const ack = p.stream.takeAck();
    if (!items.length && !ack) return null;
    const retry = items.some(it => it.tries > 0);
    const frame = items.length ? p.stream.wrap(items, now) : {};
    if (ack) frame.a = ack;
    const sentDirect = direct && p.link.send(true, JSON.stringify(frame));
    if (sentDirect) counters.rtcSent++;
    // A retry on a direct channel also goes by relay: the channel may be dead without saying so.
    return relay && (!sentDirect || retry) ? frame : null;
  }

  // New items and acks only; retries wait for the tick, which can also use the relay.
  function flushChannels() {
    if (closed) return;
    const now = Date.now();
    for (const p of peers.values()) if (p.ready && p.path === 'rtc') flushPeer(p, now, false, Infinity);
  }

  function flushRelay() {
    if (!online) { // brokers down: direct channels still need their retries and acks
      for (const p of peers.values()) if (p.ready) flushPeer(p, Date.now(), false);
      return;
    }
    const now = Date.now(), frames = {}, byData = new Map();
    for (const p of peers.values()) {
      if (!p.ready) continue;
      const frame = flushPeer(p, now, true);
      if (frame) frames[p.id] = frame;
    }
    for (const { to, data } of loose.values()) {
      const s = JSON.stringify(data);
      if (!byData.has(s)) byData.set(s, [[], data]);
      byData.get(s)[0].push(to);
    }
    loose.clear();
    if (!byData.size && !Object.keys(frames).length) return;
    counters.relayed++;
    publish(allTopic, { k: 'rel', p: frames, u: [...byData.values()] });
  }

  // ---- housekeeping ----
  let lastSlow = 0;
  function tick() {
    flushRelay();
    const now = Date.now();
    if (now - lastSlow < 250) return;
    lastSlow = now;
    if (online && now - lastHi >= (now - born < 6000 ? 500 : 2000)) hello();
    for (const p of peers.values()) maintain(p, now);
  }

  function maintain(p, now) {
    if (now - p.heard > PEER_TIMEOUT) return drop(p.id, false);
    if (!p.ready && now - p.since > RELAY_AFTER) ready(p);
    p.link?.check();
    if (p.link?.open && now - (p.pinged ?? 0) > 1000) { p.pinged = now; p.link.send(false, JSON.stringify({ ping: now })); }
    updatePath(p);
  }

  const timer = setInterval(tick, TICK);
  const onVisible = () => { if (globalThis.document.visibilityState === 'visible') hello(); };
  globalThis.document?.addEventListener('visibilitychange', onVisible);
  start().catch(e => console.error('transport', e));

  function close() {
    if (closed) return;
    // Both sent synchronously so they leave even while the page is unloading.
    for (const p of peers.values()) p.link?.send(true, JSON.stringify({ bye: 1 }));
    if (byePacket) emitPacket(allTopic, byePacket);
    closed = true;
    clearInterval(timer);
    globalThis.document?.removeEventListener('visibilitychange', onVisible);
    const links = [...peers.values()].map(p => p.link), mqtt = clients;
    peers.clear();
    setTimeout(() => { links.forEach(l => l?.close()); mqtt.forEach(c => c.close()); }, 100);
  }

  return {
    id, peers, send, close,
    on: bus.on,
    get online() { return online; },
    stats: () => ({
      ...status(), ...counters,
      perSecond: counters.published / Math.max(1, (Date.now() - born) / 1000),
      links: [...peers.values()].map(p => ({ id: p.id, path: p.path, rtt: p.rtt, backlog: p.stream.backlog })),
    }),
  };
}
