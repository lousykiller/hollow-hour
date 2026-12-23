// Same-device transport over BroadcastChannel (tabs, tests). Delivery is already reliable and ordered.
import { emitter, randomId } from './code.js';

export function LocalTransport({ room, id = randomId(), timeoutMs = 12000 }) {
  const bus = emitter(), peers = new Map(), bc = new BroadcastChannel('hh1-' + room);
  let closed = false, sent = 0, received = 0;
  const post = m => { if (!closed) { bc.postMessage({ f: id, ...m }); sent++; } };

  function drop(pid, clean) { if (peers.delete(pid)) bus.emit('leave', pid, { clean }); }

  function seen(pid) {
    let p = peers.get(pid);
    if (p) { p.at = Date.now(); return; }
    peers.set(pid, { id: pid, at: Date.now(), path: 'local' });
    post({ k: 'hi' });
    bus.emit('join', pid);
  }

  bc.onmessage = ({ data: m }) => {
    if (closed || m.f === id || (m.to && m.to !== id)) return;
    received++;
    if (m.k === 'bye') return drop(m.f, true);
    seen(m.f);
    if (m.k === 'msg') bus.emit('msg', m.d, m.f);
  };

  const timer = setInterval(() => {
    post({ k: 'hi' });
    for (const p of peers.values()) if (Date.now() - p.at > timeoutMs) drop(p.id, false);
  }, 500);
  post({ k: 'hi' });

  return {
    id, peers, online: true,
    send(to, data) { post({ k: 'msg', to, d: data }); },
    on: bus.on,
    close() { if (closed) return; post({ k: 'bye' }); closed = true; clearInterval(timer); bc.close(); },
    stats: () => ({ sent, received, peers: [...peers.values()].map(p => ({ id: p.id, path: p.path })) }),
  };
}
