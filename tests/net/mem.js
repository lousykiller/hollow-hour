// In-memory transport with latency, jitter, loss and partitions. Reliability is the real stream.js.
import { createStream } from '../../src/net/stream.js';
import { emitter } from '../../src/net/code.js';

export function createHub({ latency = 40, jitter = 30, loss = 0, timeout = 8000 } = {}) {
  const nodes = new Map(), cuts = new Set();
  const cut = (a, b) => cuts.has(a + '>' + b);

  function deliver(from, to, packet) {
    if (cut(from, to) || (loss && Math.random() < loss)) return;
    setTimeout(() => { if (!cut(from, to)) nodes.get(to)?.receive(from, structuredClone(packet)); }, latency + Math.random() * jitter);
  }

  function join(id) {
    const bus = emitter(), peers = new Map();
    let dead = false;
    function meet(from) {
      let p = peers.get(from);
      if (!p) { peers.set(from, p = { id: from, stream: createStream(), at: Date.now() }); bus.emit('join', from); }
      p.at = Date.now();
      return p;
    }
    function drop(pid, clean) { if (peers.delete(pid)) bus.emit('leave', pid, { clean }); }
    nodes.set(id, {
      receive(from, m) {
        if (dead) return;
        if (m.bye) return drop(from, true);
        const p = meet(from);
        if (m.a) p.stream.ack(m.a);
        if (m.r) for (const d of p.stream.receive(m)) bus.emit('msg', d, from);
        if ('u' in m) bus.emit('msg', m.u, from);
      },
    });
    const others = () => [...nodes.keys()].filter(k => k !== id);
    let beat = 0;
    const timer = setInterval(() => {
      const now = Date.now();
      if (now - beat > 200) { beat = now; for (const o of others()) deliver(id, o, {}); }
      for (const p of peers.values()) {
        if (now - p.at > timeout) { drop(p.id, false); continue; }
        const items = p.stream.due(now, 2 * (latency + jitter) + 120), ack = p.stream.takeAck();
        if (!items.length && !ack) continue;
        const frame = items.length ? p.stream.wrap(items, now) : {};
        if (ack) frame.a = ack;
        deliver(id, p.id, frame);
      }
    }, 40);
    const stop = () => { dead = true; clearInterval(timer); nodes.delete(id); };
    return {
      id, peers, online: true, on: bus.on,
      send(to, data, { reliable = true } = {}) {
        if (dead) return;
        for (const p of to ? [peers.get(to)].filter(Boolean) : peers.values()) {
          if (reliable) p.stream.push(data); else deliver(id, p.id, { u: data });
        }
      },
      close() { if (dead) return; for (const o of others()) for (let i = 0; i < 3; i++) deliver(id, o, { bye: 1 }); stop(); },
      kill: stop, // vanishes without a word, like a phone losing signal
      stats: () => ({}),
    };
  }

  return {
    join,
    isolate(id) { for (const o of nodes.keys()) if (o !== id) { cuts.add(id + '>' + o); cuts.add(o + '>' + id); } },
    heal() { cuts.clear(); },
    closeAll() { for (const id of [...nodes.keys()]) cuts.add(id); nodes.clear(); },
  };
}
