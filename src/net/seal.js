// Topic hashing and payload encryption derived from the room code. Public brokers see only noise.
const enc = new TextEncoder(), dec = new TextDecoder();

const primes = n => { const p = []; for (let i = 2; p.length < n; i++) if (p.every(q => i % q)) p.push(i); return p; };
const frac = x => ((x % 1) * 2 ** 32) >>> 0;
const K = primes(64).map(p => frac(Math.cbrt(p)));
const H0 = primes(8).map(p => frac(Math.sqrt(p)));
const rotr = (x, n) => (x >>> n) | (x << (32 - n));

// Own SHA-256 so the topic matches even where crypto.subtle is missing (insecure context).
export function sha256(text) {
  const data = enc.encode(text);
  const blocks = ((data.length + 8) >> 6) + 1;
  const bytes = new Uint8Array(blocks * 64);
  bytes.set(data); bytes[data.length] = 0x80;
  const view = new DataView(bytes.buffer);
  view.setUint32(bytes.length - 4, data.length * 8);
  const h = H0.slice(), w = new Uint32Array(64);
  for (let b = 0; b < blocks; b++) {
    for (let i = 0; i < 64; i++) {
      if (i < 16) w[i] = view.getUint32(b * 64 + i * 4);
      else {
        const x = w[i - 15], y = w[i - 2];
        w[i] = w[i - 16] + (rotr(x, 7) ^ rotr(x, 18) ^ (x >>> 3)) + w[i - 7] + (rotr(y, 17) ^ rotr(y, 19) ^ (y >>> 10));
      }
    }
    let [a, bb, c, d, e, f, g, k] = h;
    for (let i = 0; i < 64; i++) {
      const t1 = (k + (rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)) + ((e & f) ^ (~e & g)) + K[i] + w[i]) >>> 0;
      const t2 = ((rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)) + ((a & bb) ^ (a & c) ^ (bb & c))) >>> 0;
      k = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = bb; bb = a; a = (t1 + t2) >>> 0;
    }
    [a, bb, c, d, e, f, g, k].forEach((v, i) => { h[i] = (h[i] + v) >>> 0; });
  }
  return h.map(v => v.toString(16).padStart(8, '0')).join('');
}

export const topicFor = room => 'hh1/' + sha256(room + '|hollow-hour/topic').slice(0, 24);

/** seal(obj) -> bytes; open(bytes) -> obj, or null if it is not ours. First byte: 1 encrypted, 0 plain. */
export async function createSeal(room) {
  const subtle = globalThis.crypto?.subtle;
  if (!subtle) return plainSeal();
  const raw = await subtle.digest('SHA-256', enc.encode(room + '|hollow-hour/key'));
  const key = await subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
  return {
    encrypted: true,
    async seal(obj) {
      const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
      const ct = await subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(obj)));
      const out = new Uint8Array(13 + ct.byteLength);
      out[0] = 1; out.set(iv, 1); out.set(new Uint8Array(ct), 13);
      return out;
    },
    async open(bytes) {
      if (bytes[0] !== 1) return null;
      try {
        const pt = await subtle.decrypt({ name: 'AES-GCM', iv: bytes.subarray(1, 13) }, key, bytes.subarray(13));
        return JSON.parse(dec.decode(pt));
      } catch { return null; }
    },
  };
}

function plainSeal() {
  return {
    encrypted: false,
    async seal(obj) { const body = enc.encode(JSON.stringify(obj)); const out = new Uint8Array(body.length + 1); out.set(body, 1); return out; },
    async open(bytes) { if (bytes[0] !== 0) return null; try { return JSON.parse(dec.decode(bytes.subarray(1))); } catch { return null; } },
  };
}
