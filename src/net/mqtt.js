// Minimal MQTT 3.1.1 client (QoS 0 only) over WebSocket, with auto reconnect.
const enc = new TextEncoder(), dec = new TextDecoder();

function str(s) { const b = enc.encode(s); return [b.length >> 8, b.length & 255, ...b]; }

function packet(head, body, tail) {
  let len = body.length + (tail ? tail.length : 0);
  const lenBytes = [];
  do { let b = len % 128; len = Math.floor(len / 128); if (len) b |= 128; lenBytes.push(b); } while (len);
  const out = new Uint8Array(1 + lenBytes.length + body.length + (tail ? tail.length : 0));
  out.set([head, ...lenBytes, ...body]);
  if (tail) out.set(tail, 1 + lenBytes.length + body.length);
  return out;
}

// A WebSocket frame may hold part of a packet or several; returns [packets, leftover].
function split(buf) {
  const packets = [];
  let at = 0;
  while (at + 2 <= buf.length) {
    let len = 0, mul = 1, i = at + 1, more = true;
    while (more && i < buf.length && i < at + 5) { len += (buf[i] & 127) * mul; mul *= 128; more = !!(buf[i++] & 128); }
    if (more || i + len > buf.length) break;
    packets.push({ head: buf[at], body: buf.subarray(i, i + len) });
    at = i + len;
  }
  return [packets, buf.slice(at)];
}

export function createMqtt({ url, clientId, topics = [], onMessage, onStatus, keepalive = 20, WebSocketImpl = globalThis.WebSocket }) {
  let ws = null, up = false, closed = false, backoff = 500, buf = new Uint8Array(0);
  let retryTimer = null, pingTimer = null, connectTimer = null, lastRecv = 0;

  function setUp(v) { if (up !== v) { up = v; onStatus?.(v); } }

  function open() {
    if (closed) return;
    buf = new Uint8Array(0);
    let sock;
    try { sock = new WebSocketImpl(url, 'mqtt'); } catch { return retry(); }
    ws = sock;
    sock.binaryType = 'arraybuffer';
    connectTimer = setTimeout(() => drop(sock), 8000);
    sock.onopen = () => sock.send(packet(0x10, [...str('MQTT'), 4, 2, 0, keepalive, ...str(clientId)]));
    sock.onmessage = e => { if (sock === ws) receive(new Uint8Array(e.data)); };
    sock.onclose = () => drop(sock);
    sock.onerror = () => drop(sock);
  }

  function drop(sock) {
    if (sock !== ws) return;
    ws = null;
    clearTimeout(connectTimer); clearInterval(pingTimer);
    try { sock.close(); } catch { /* already gone */ }
    setUp(false);
    retry();
  }

  function retry() {
    if (closed) return;
    clearTimeout(retryTimer);
    retryTimer = setTimeout(open, backoff * (0.8 + Math.random() * 0.4));
    backoff = Math.min(backoff * 2, 8000);
  }

  function receive(chunk) {
    lastRecv = Date.now();
    const joined = new Uint8Array(buf.length + chunk.length);
    joined.set(buf); joined.set(chunk, buf.length);
    const [packets, rest] = split(joined);
    buf = rest;
    for (const p of packets) handle(p);
  }

  function handle({ head, body }) {
    const type = head >> 4;
    if (type === 2) return body[1] === 0 ? connected() : drop(ws);
    if (type === 9) return setUp(true); // subscribed: only now can we hear replies
    if (type !== 3) return;
    const n = (body[0] << 8) | body[1];
    const skip = (head >> 1) & 3 ? 2 : 0;
    onMessage?.(dec.decode(body.subarray(2, 2 + n)), body.slice(2 + n + skip));
  }

  function connected() {
    clearTimeout(connectTimer);
    backoff = 500;
    const sock = ws;
    pingTimer = setInterval(() => {
      if (Date.now() - lastRecv > keepalive * 1500) return drop(sock);
      if (sock.readyState === 1) sock.send(packet(0xc0, []));
    }, keepalive * 500);
    if (!topics.length) return setUp(true);
    sock.send(packet(0x82, [0, 1, ...topics.flatMap(t => [...str(t), 0])]));
  }

  open();
  return {
    url,
    get connected() { return up; },
    publish(topic, payload) {
      if (!up || ws?.readyState !== 1 || ws.bufferedAmount > 1 << 20) return false;
      ws.send(packet(0x30, str(topic), payload));
      return true;
    },
    close() {
      closed = true;
      clearTimeout(retryTimer); clearTimeout(connectTimer); clearInterval(pingTimer);
      const sock = ws;
      ws = null; up = false;
      try { if (sock?.readyState === 1) sock.send(packet(0xe0, [])); sock?.close(); } catch { /* closing */ }
    },
  };
}
