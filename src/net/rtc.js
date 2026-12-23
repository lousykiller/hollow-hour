// One WebRTC link per peer pair: a reliable channel and an unreliable one, both pre-negotiated.
// Only the lower id offers, so two offers can never cross.
const RETRY_MS = 8000;

export function createLink({ iceServers, offerer, signal, onText, onChange, RTC = globalThis.RTCPeerConnection }) {
  let pc = null, rel = null, fast = null, gen = 0, pendingIce = [], lastTry = 0, restarted = false, closed = false;
  let queue = Promise.resolve();
  const run = fn => { queue = queue.then(() => (closed ? null : fn())).catch(e => console.warn('rtc', e.message)); };

  const open = () => rel?.readyState === 'open' && fast?.readyState === 'open';

  function teardown() {
    const old = pc;
    pc = rel = fast = null;
    pendingIce = [];
    if (old) { old.onicecandidate = old.onconnectionstatechange = null; try { old.close(); } catch { /* closed */ } }
  }

  function channel(label, id, opts) {
    const ch = pc.createDataChannel(label, { negotiated: true, id, ...opts });
    ch.onmessage = e => onText(e.data);
    ch.onopen = ch.onclose = () => onChange();
    return ch;
  }

  function build(g) {
    teardown();
    gen = g; restarted = false; lastTry = Date.now();
    pc = new RTC({ iceServers });
    rel = channel('r', 0, { ordered: true });
    fast = channel('u', 1, { ordered: false, maxRetransmits: 0 });
    pc.onicecandidate = e => { if (e.candidate) signal({ g, ice: e.candidate.toJSON() }); };
    pc.onconnectionstatechange = () => { if (pc?.connectionState === 'failed') recover(); onChange(); };
  }

  async function offer(iceRestart) {
    await pc.setLocalDescription(await pc.createOffer({ iceRestart }));
    signal({ g: gen, sdp: pc.localDescription.toJSON() });
  }

  // First failure: ICE restart on the same connection. After that: a fresh one.
  function recover() {
    if (!offerer) return signal({ g: gen, want: 1 });
    run(async () => {
      if (pc && !restarted) { restarted = true; lastTry = Date.now(); return offer(true); }
      build(gen + 1); await offer(false);
    });
  }

  async function flushIce() {
    for (const c of pendingIce.splice(0)) await pc.addIceCandidate(c).catch(() => {});
  }

  async function handle(m) {
    if (m.want) { if (offerer && m.g === gen && Date.now() - lastTry > 2000) recover(); return; }
    if (m.sdp?.type === 'offer' && !offerer) {
      if (m.g < gen) return;
      if (m.g !== gen || !pc) build(m.g);
      await pc.setRemoteDescription(m.sdp);
      await flushIce();
      await pc.setLocalDescription(await pc.createAnswer());
      return signal({ g: gen, sdp: pc.localDescription.toJSON() });
    }
    if (m.sdp?.type === 'answer' && offerer && m.g === gen && pc?.signalingState === 'have-local-offer') {
      await pc.setRemoteDescription(m.sdp);
      return flushIce();
    }
    if (m.ice) {
      if (!offerer && m.g > gen) build(m.g);
      if (m.g !== gen || !pc) return;
      if (pc.remoteDescription) await pc.addIceCandidate(m.ice).catch(() => {});
      else pendingIce.push(m.ice);
    }
  }

  if (offerer) run(async () => { build(1); await offer(false); });

  return {
    get open() { return open(); },
    onSignal: m => run(() => handle(m)),
    // Signalling is QoS 0, so a lost offer or answer is retried from scratch.
    check() {
      if (offerer && !open() && Date.now() - lastTry > RETRY_MS) { lastTry = Date.now(); run(async () => { build(gen + 1); await offer(false); }); }
    },
    send(reliable, text) {
      const ch = reliable ? rel : fast;
      if (ch?.readyState !== 'open' || (!reliable && ch.bufferedAmount > 65536)) return false;
      try { ch.send(text); return true; } catch { return false; }
    },
    close() { closed = true; teardown(); },
  };
}
