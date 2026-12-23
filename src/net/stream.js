// One reliable, ordered, chunked stream per peer, independent of the path underneath.
// It survives switching between WebRTC and the QoS 0 relay without losing or repeating anything.
import { randomId } from './code.js';

export const CHUNK = 12000;
const WINDOW = 64;        // max items awaiting ack
const BATCH_CHARS = 48000;

export function createStream() {
  const epoch = randomId(6);
  const out = new Map();  // n -> { n, p, size, sentAt, tries }
  let next = 1;
  let rxEpoch = null, expect = 1, parts = [], held = new Map();
  let ackDue = false;

  function add(p, size) { out.set(next, { n: next, p, size, sentAt: -Infinity, tries: 0 }); next++; }

  function push(data) {
    const s = JSON.stringify(data) ?? 'null';
    if (s.length <= CHUNK) return add({ d: JSON.parse(s) }, s.length);
    const total = Math.ceil(s.length / CHUNK);
    for (let i = 0; i < total; i++) add({ c: [i, total], s: s.slice(i * CHUNK, (i + 1) * CHUNK) }, CHUNK);
  }

  // Items never sent, or unacked for longer than rto ms.
  function due(now, rto) {
    const items = [];
    let chars = 0, seen = 0;
    for (const it of out.values()) {
      if (++seen > WINDOW || chars >= BATCH_CHARS) break;
      if (now - it.sentAt < rto) continue;
      items.push(it); chars += it.size;
    }
    return items;
  }

  function wrap(items, now) {
    const base = out.keys().next().value ?? next;
    for (const it of items) { it.sentAt = now; it.tries++; }
    return { e: epoch, b: base, r: items.map(it => [it.n, it.p]) };
  }

  function assemble(p, delivered) {
    if (!p.c) return delivered.push(p.d);
    if (p.c[0] === 0) parts = [];
    parts.push(p.s);
    if (parts.length === p.c[1]) { delivered.push(JSON.parse(parts.join(''))); parts = []; }
  }

  function receive({ e, b, r }) {
    // A new epoch means the peer restarted its stream (or we just met): begin at its oldest unacked.
    if (e !== rxEpoch) { rxEpoch = e; expect = b; held = new Map(); parts = []; }
    for (const [n, p] of r) if (n >= expect) held.set(n, p);
    const delivered = [];
    while (held.has(expect)) { assemble(held.get(expect), delivered); held.delete(expect); expect++; }
    ackDue = true;
    return delivered;
  }

  return {
    push, due, wrap, receive,
    takeAck() { if (!ackDue) return null; ackDue = false; return [rxEpoch, expect - 1]; },
    ack([e, n]) { if (e === epoch) for (const k of out.keys()) { if (k > n) break; out.delete(k); } },
    resendNow() { for (const it of out.values()) it.sentAt = -Infinity; },
    get backlog() { return out.size; },
  };
}
