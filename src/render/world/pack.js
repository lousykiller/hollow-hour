// Packs surface pictures the way phones like to hold them (ETC2 colour with EAC alpha, EAC for bumps): a quarter of the memory for colour, half for bumps.
// Every 4 x 4 points become 8 or 16 bytes. All of it runs in a worker, so the page never waits. Nothing outside packer() may be used inside it: its text is what the worker runs.
function packer() {
  const MOD = [[2, 8], [5, 17], [9, 29], [13, 42], [18, 60], [24, 80], [33, 106], [47, 183]];
  const EAC = [[-3, -6, -9, -15, 2, 5, 8, 14], [-3, -7, -10, -13, 2, 6, 9, 12], [-2, -5, -8, -13, 1, 4, 7, 12], [-2, -4, -6, -13, 1, 3, 5, 12], [-3, -6, -8, -12, 2, 5, 7, 11], [-3, -7, -9, -11, 2, 6, 8, 10], [-4, -7, -8, -11, 3, 6, 7, 10], [-3, -5, -8, -11, 2, 4, 7, 10], [-2, -6, -8, -10, 1, 5, 7, 9], [-2, -5, -8, -10, 1, 4, 7, 9], [-2, -4, -8, -10, 1, 3, 7, 9], [-2, -5, -7, -10, 1, 4, 6, 9], [-3, -4, -7, -10, 2, 3, 6, 9], [-1, -2, -3, -10, 0, 1, 2, 9], [-4, -6, -8, -9, 3, 5, 7, 8], [-3, -5, -7, -9, 2, 4, 6, 8]];
  const px = new Float64Array(48), av = new Float64Array(16), HALF = [0, 1].map(f => [0, 1].map(s => [...Array(16).keys()].filter(i => (f ? i >> 2 : i & 3) >> 1 === s))); // f 0: side by side, 1: one above the other
  const sub = [0, 1, 2, 3].map(() => ({ c: [0, 0, 0], q: [0, 0, 0], t: 0, ix: new Uint8Array(16), e: 0 })), clip = v => v < 0 ? 0 : v > 255 ? 255 : v;
  /** the best table for eight points around the base colour (already as the phone will unfold it) */
  function fit(o, at, R, G, B) {
    let best = 1e18, far = 0; for (let j = 0; j < 8; j++) { const i = at[j] * 3, m = Math.abs(px[i] - R + px[i + 1] - G + px[i + 2] - B) / 3; if (m > far) far = m; } let t0 = 0; while (t0 < 7 && MOD[t0][1] < far * 0.8) t0++; // the tables whose far step is about as wide as these points spread
    for (let t = Math.max(0, t0 - 1); t <= Math.min(7, t0 + 1); t++) { const a = MOD[t][0], b = MOD[t][1]; let e = 0; for (let j = 0; j < 8 && e < best; j++) { const i = at[j] * 3, r = px[i] - R, g = px[i + 1] - G, u = px[i + 2] - B, m = (r + g + u) / 3, d = m < 0 ? (m < -(a + b) / 2 ? -b : -a) : m > (a + b) / 2 ? b : a, x = clip(R + d) - px[i], y = clip(G + d) - px[i + 1], z = clip(B + d) - px[i + 2]; e += x * x + y * y + z * z; } if (e < best) { best = e; o.t = t; } }
    const a = MOD[o.t][0], b = MOD[o.t][1]; for (let j = 0; j < 8; j++) { const i = at[j] * 3, m = (px[i] - R + px[i + 1] - G + px[i + 2] - B) / 3; o.ix[at[j]] = m < 0 ? (m < -(a + b) / 2 ? 3 : 2) : m > (a + b) / 2 ? 1 : 0; } o.e = best; return best;
  }
  const five = v => { const q = Math.round(v * 31 / 255); return q < 0 ? 0 : q > 31 ? 31 : q; }, un5 = q => q << 3 | q >> 2, un4 = q => q * 17, un6 = q => q << 2 | q >> 4, un7 = q => q << 1 | q >> 6;
  const pl = new Float64Array(9), pq = new Int32Array(9);
  /** colour of one block, 8 bytes at o[p] */
  function colour(o, p) {
    let best = 1e18, kind = 0, hi = 0, lo = 0;
    for (let f = 0; f < 2; f++) {
      const [s0, s1] = [sub[0], sub[1]];
      for (let s = 0; s < 2; s++) { const S = sub[s], at = HALF[f][s]; S.c[0] = S.c[1] = S.c[2] = 0; for (let j = 0; j < 8; j++) for (let k = 0; k < 3; k++) S.c[k] += px[at[j] * 3 + k] / 8; }
      let diff = true; for (let k = 0; k < 3; k++) { s0.q[k] = five(s0.c[k]); s1.q[k] = five(s1.c[k]); const d = s1.q[k] - s0.q[k]; if (d < -4 || d > 3) diff = false; }
      if (!diff) for (const S of [s0, s1]) for (let k = 0; k < 3; k++) S.q[k] = Math.round(S.c[k] / 17);
      let e = 0; for (let s = 0; s < 2; s++) { const S = sub[s], un = diff ? un5 : un4; e += fit(S, HALF[f][s], un(S.q[0]), un(S.q[1]), un(S.q[2])); }
      if (e < best) { best = e; const a = s0.q, b = s1.q; hi = diff ? (a[0] << 27 | (b[0] - a[0] & 7) << 24 | a[1] << 19 | (b[1] - a[1] & 7) << 16 | a[2] << 11 | (b[2] - a[2] & 7) << 8) : (a[0] << 28 | b[0] << 24 | a[1] << 20 | b[1] << 16 | a[2] << 12 | b[2] << 8);
        hi |= s0.t << 5 | s1.t << 2 | (diff ? 2 : 0) | f; lo = 0; for (let s = 0; s < 2; s++) for (const i of HALF[f][s]) { const n = (i & 3) * 4 + (i >> 2), v = sub[s].ix[i]; lo |= (v >> 1) << (n + 16) | (v & 1) << n; } }
    }
    // a smooth slope: three corner colours and nothing else
    if (best > 40) {
      for (let k = 0; k < 3; k++) { let m = 0, x = 0, y = 0; for (let i = 0; i < 16; i++) { const v = px[i * 3 + k]; m += v; x += v * ((i & 3) - 1.5); y += v * ((i >> 2) - 1.5); } m /= 16; x /= 20; y /= 20; pl[k] = m - 1.5 * x - 1.5 * y; pl[3 + k] = pl[k] + 4 * x; pl[6 + k] = pl[k] + 4 * y; }
      for (let j = 0; j < 9; j++) { const n = j % 3 === 1 ? 127 : 63; pq[j] = Math.min(n, Math.max(0, Math.round(pl[j] * n / 255))); }
      let e = 0; for (let k = 0; k < 3 && e < best; k++) { const un = k === 1 ? un7 : un6, O = un(pq[k]), H = un(pq[3 + k]), V = un(pq[6 + k]); for (let i = 0; i < 16; i++) { const d = clip(((i & 3) * (H - O) + (i >> 2) * (V - O) + 4 * O + 2) >> 2) - px[i * 3 + k]; e += d * d; } }
      if (e < best) { best = e; const [RO, GO, BO, RH, GH, BH, RV, GV, BV] = pq; // the bits lie around the ones older chips would read, which must overflow in blue only
        let a = RO << 25 | (GO >> 6) << 24 | (GO & 63) << 17 | (BO >> 5) << 16 | (BO >> 3 & 3) << 11 | (BO & 7) << 7 | (RH >> 1) << 2 | 2 | RH & 1; const rg = (hiBits) => hiBits;
        // red and green must not overflow: their spare top bit makes the sum of base and difference stay within 0 to 31
        { const base = a >>> 27 & 15, d = (a >>> 24 & 7) << 29 >> 29; if (base + d < 0) a |= 1 << 31; } { const base = a >>> 19 & 15, d = (a >>> 16 & 7) << 29 >> 29; if (base + d < 0) a |= 1 << 23; }
        { const x = a >>> 11 & 3, y = a >>> 8 & 3; if (x + y >= 4) a |= 7 << 13; else a |= 1 << 10; }
        hi = rg(a); lo = GH << 25 | BH << 19 | RV << 13 | GV << 6 | BV; }
    }
    for (let i = 0; i < 4; i++) { o[p + i] = hi >>> 24 - i * 8; o[p + 4 + i] = lo >>> 24 - i * 8; }
  }
  /** one channel of a block. wide: the 11 bit kind, for bumps */
  function single(o, p, wide) {
    let lo = 255, hi = 0; for (let i = 0; i < 16; i++) { if (av[i] < lo) lo = av[i]; if (av[i] > hi) hi = av[i]; }
    let best = 1e18, bb = 0, bm = 0, bt = 0; const ran = hi - lo;
    if (ran < 0.5 && !wide) { bb = Math.round(lo); bm = 1; bt = 13; best = -1; }
    else {
      const mid = (hi + lo) / 2, tryOne = (t, m) => { if (m < 1 || m > 15) return; const T = EAC[t], b = clip(Math.round(mid - (T[7] + T[3]) / 2 * m)); let e = 0; for (let i = 0; i < 16 && e < best; i++) { const v = av[i], from = v < b ? 0 : 4; let d = 1e9; for (let k = from; k < from + 4; k++) { const q = clip(b + T[k] * m) - v; if (q * q < d) d = q * q; } e += d; } if (e < best) { best = e; bb = b; bm = m; bt = t; } }; // below the base or above it: only half the steps can be nearest
      for (let t = 0; t < 16; t++) tryOne(t, Math.max(1, Math.min(15, Math.round(ran / (EAC[t][7] - EAC[t][3])))));
      const m = bm; tryOne(bt, m - 1); tryOne(bt, m + 1);
    }
    const T = EAC[bt]; let h = 0, l = 0; o[p] = bb; o[p + 1] = bm << 4 | bt; // 48 bits of choices, column by column
    for (let n = 0; n < 16; n++) { const i = (n & 3) * 4 + (n >> 2); let d = 1e9, q = 0; for (let k = 0; k < 8; k++) { const v = Math.abs(clip(bb + T[k] * bm) - av[i]); if (v < d) { d = v; q = k; } } if (n < 8) h = h << 3 | q; else l = l << 3 | q; }
    o[p + 2] = h >> 16; o[p + 3] = h >> 8; o[p + 4] = h; o[p + 5] = l >> 16; o[p + 6] = l >> 8; o[p + 7] = l;
  }
  const LIN = new Float32Array(256); for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; } const srgb = c => 255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);
  /** half the size; colours are averaged as light, not as numbers */
  function half(a, w, h, ch, light) { const W = Math.max(1, w >> 1), H = Math.max(1, h >> 1), o = new Uint8Array(W * H * ch); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const x1 = Math.min(w - 1, x * 2 + 1), y1 = Math.min(h - 1, y * 2 + 1), p = [(y * 2 * w + x * 2) * ch, (y * 2 * w + x1) * ch, (y1 * w + x * 2) * ch, (y1 * w + x1) * ch]; for (let k = 0; k < ch; k++) o[(y * W + x) * ch + k] = light && k < 3 ? srgb((LIN[a[p[0] + k]] + LIN[a[p[1] + k]] + LIN[a[p[2] + k]] + LIN[a[p[3] + k]]) / 4) + 0.5 : (a[p[0] + k] + a[p[1] + k] + a[p[2] + k] + a[p[3] + k] + 2) >> 2; } return [o, W, H]; }
  function level(a, w, h, ch) {
    const bw = Math.ceil(w / 4), bh = Math.ceil(h / 4), o = new Uint8Array(bw * bh * 16);
    for (let y = 0, p = 0; y < bh; y++) for (let x = 0; x < bw; x++, p += 16) {
      for (let i = 0; i < 16; i++) { const q = (Math.min(h - 1, y * 4 + (i >> 2)) * w + Math.min(w - 1, x * 4 + (i & 3))) * ch; if (ch === 4) { px[i * 3] = a[q]; px[i * 3 + 1] = a[q + 1]; px[i * 3 + 2] = a[q + 2]; av[i] = a[q + 3]; } else { av[i] = a[q] * 1.0035 - 0.5; px[i] = a[q + 1] * 1.0035 - 0.5; } }
      if (ch === 4) { single(o, p, false); colour(o, p + 8); } else { single(o, p, true); for (let i = 0; i < 16; i++) av[i] = px[i]; single(o, p + 8, true); }
    }
    return o;
  }
  /** the picture and all its smaller copies; or, with own copies already made one after the other in `a`, just those */
  return (a, w, h, ch, made) => { const out = []; if (made) for (let at = 0; ; w = Math.max(1, w >> 1), h = Math.max(1, h >> 1)) { out.push(level(a.subarray(at, at += w * h * ch), w, h, ch)); if (w === 1 && h === 1) return out; } for (;;) { out.push(level(a, w, h, ch)); if (w === 1 && h === 1) return out; [a, w, h] = half(a, w, h, ch, ch === 4); } };
}

/** Packed pictures are for everybody whose graphics side can hold them (phones can, many computers can not). ?plain in the address keeps the pictures as painted, to compare; tests set HH_PACK. */
const WANTED = () => globalThis.HH_PACK ?? !new URLSearchParams(globalThis.location?.search).has('plain');
export const canPack = renderer => !!(WANTED() && renderer.extensions.get('WEBGL_compressed_texture_etc'));
/** Puts one packed layer, with its smaller copies, into an array that has room for it. Straight to the graphics side: three.js has no way to fill one layer of a packed array. */
export function layerIn(renderer, to, layer, levels, sizes) {
  const gl = renderer.getContext(), T = gl.TEXTURE_2D_ARRAY, f = to.colorSpace === 'srgb' ? 0x9279 : 0x9278; // SRGB8_ALPHA8_ETC2_EAC, RGBA8_ETC2_EAC
  renderer.state.bindTexture(T, renderer.properties.get(to).__webglTexture); for (let i = 0; i < levels.length; i++) gl.compressedTexSubImage3D(T, i, 0, 0, layer, sizes[i].width, sizes[i].height, 1, to.isBump ? 0x9272 : f, levels[i]); renderer.state.unbindTexture();
}
/** createPacker(workers) -> { ready, pack(pixels, w, h, channels 4|2, made) -> promise of the picture and all its smaller copies, close() }
    Wait for ready first: it finds out whether workers do anything here. Where they do not, the page packs by itself, slower. */
export function createPacker(workers = 1) {
  const W = [], wait = new Map(); let n = 0, own = null; const stop = () => { for (const w of W.splice(0)) w.terminate(); };
  const ask = (w, a, ...rest) => new Promise(r => { wait.set(++n, r); w.postMessage([n, a, ...rest], made(rest) ? [a.buffer] : []); }), made = rest => rest[3]; // a picture read back for packing is handed over, not copied
  try { const url = URL.createObjectURL(new Blob([`const pack = (${packer})(); onmessage = ({ data: [id, a, w, h, ch, made] }) => { const L = pack(a, w, h, ch, made); postMessage([id, L], L.map(q => q.buffer)); };`], { type: 'text/javascript' })); for (let i = 0; i < workers; i++) { const w = new Worker(url); w.onmessage = ({ data: [id, L] }) => { wait.get(id)?.(L); wait.delete(id); }; W.push(w); } } catch { stop(); }
  const ready = Promise.race([Promise.all(W.map(w => ask(w, new Uint8Array(64), 4, 4, 4))), new Promise(r => setTimeout(r, 4000, null))]).then(ok => { if (!ok) stop(); });
  return { ready, pack: (a, w, h, ch, made) => W.length ? ask(W[n % W.length], a, w, h, ch, made) : Promise.resolve((own ||= packer())(a, w, h, ch, made)), close: stop };
}

/** Pictures that are finished for the night and wait to be packed (kept() in characters/core.js, image() in kids/real.js). */
const DONE = [];
export const finished = t => { if (WANTED()) DONE.push(t); };
/** createSlimmer(renderer) -> { step() } or null : once per frame. Takes one waiting picture at a time, reads it back a strip per turn through one small buffer (a phone keeps what large ones used), has a worker pack it and puts the small one in its place. */
export function createSlimmer(renderer) {
  if (!canPack(renderer)) return null; const gl = renderer.getContext(), STRIP = 1 << 21; let job = null, packer = null, pbo = null, fb = null, last = 0; const stats = { n: 0, saved: 0 };
  function begin(t) {
    const P = renderer.properties.get(t), old = P.__webglTexture, { width: w, height: h } = t.image || {}; if (!old || !w || w % 4 || h % 4 || w * h < 65536) return null;
    const sizes = [], strips = []; let bytes = 0; for (let i = 0, x = w, y = h; ; i++, x = Math.max(1, x >> 1), y = Math.max(1, y >> 1)) { sizes.push({ width: x, height: y }); const rows = Math.floor(STRIP / (x * 4)); for (let r = 0; r < y; r += rows) strips.push([i, r, x, Math.min(rows, y - r), bytes + r * x * 4]); bytes += x * y * 4; if (x === 1 && y === 1) break; }
    return { t, P, old, w, h, sizes, bytes, strips, a: new Uint8Array(bytes), asked: null, fence: null, levels: null };
  }
  /** ask for the next strips, as many as fit into the buffer together */
  function read(q) {
    if (!pbo) { pbo = gl.createBuffer(); fb = gl.createFramebuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); gl.bufferData(gl.PIXEL_PACK_BUFFER, STRIP, gl.STREAM_READ); } else gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo);
    renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, fb); q.asked = []; let at = 0;
    while (q.strips.length) { const [i, y, w, h, to] = q.strips[0], n = w * h * 4; if (at + n > STRIP) break; q.strips.shift(); gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, q.old, i); gl.readPixels(0, y, w, h, gl.RGBA, gl.UNSIGNED_BYTE, at); q.asked.push([at, to, n]); at += n; }
    gl.framebufferTexture2D(gl.READ_FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, null, 0); renderer.state.bindFramebuffer(gl.READ_FRAMEBUFFER, null); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); q.fence = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); gl.flush();
  }
  function swap({ t, P, old, w, h, sizes, bytes }, levels) {
    if (P.__webglTexture !== old) return; const T = gl.TEXTURE_2D, neu = gl.createTexture(), keep = [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER], an = renderer.extensions.get('EXT_texture_filter_anisotropic'); if (an) keep.push(an.TEXTURE_MAX_ANISOTROPY_EXT);
    renderer.state.bindTexture(T, old); const had = keep.map(k => gl.getTexParameter(T, k)); renderer.state.bindTexture(T, neu); keep.forEach((k, i) => gl.texParameterf(T, k, had[i]));
    const f = t.colorSpace === 'srgb' ? 0x9279 : 0x9278; gl.texStorage2D(T, sizes.length, f, w, h); levels.forEach((d, i) => gl.compressedTexSubImage2D(T, i, 0, 0, sizes[i].width, sizes[i].height, f, d)); renderer.state.unbindTexture();
    P.__webglTexture = neu; gl.deleteTexture(old); t.addEventListener('dispose', () => gl.deleteTexture(neu)); stats.n++; stats.saved += bytes * 0.75;
  }
  return { stats, get left() { return DONE.length; }, get busy() { return !!job; }, step() {
    const now = performance.now();
    if (!job) {
      if (DONE.length) job = begin(DONE.shift()); else if (packer && now - last > 3000) { packer.close(); gl.deleteBuffer(pbo); gl.deleteFramebuffer(fb); packer = pbo = fb = null; } // a worker with nothing to do still costs memory
      return;
    }
    last = now; const q = job;
    if (q.levels) { swap(q, q.levels); job = null; return; }
    if (q.fence) {
      if (gl.clientWaitSync(q.fence, 0, 0) === gl.TIMEOUT_EXPIRED) return; gl.deleteSync(q.fence); q.fence = null;
      gl.bindBuffer(gl.PIXEL_PACK_BUFFER, pbo); for (const [from, to, n] of q.asked) gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, from, q.a, to, n); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null);
      if (!q.strips.length) { packer ||= createPacker(); const p = packer, a = q.a; q.a = null; p.ready.then(() => p.pack(a, q.w, q.h, 4, true)).then(L => { q.levels = L; }); return; }
    }
    if (q.strips.length) read(q);
  } };
}
export { packer };
