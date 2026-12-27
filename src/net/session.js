// One phone (the host) runs the sim; everyone keeps a full copy of the state so anyone can take over.
import { randomId, emitter } from './code.js';
import { seat, MAX_PLAYERS } from './roster.js';
export { genRoomCode, normalizeRoomCode } from './code.js';
export { MAX_PLAYERS };

const STEP = 0.05, MAX_CATCHUP = 0.25;
const SEND_MS = 1000 / 12, SLOW_MS = 200, FULL_MS = 2000;
const HOST_SILENCE = 4000, STAGGER = 1000, STALL = 3000, DOUBT = 1500, NO_ROOM = 20000, NO_ANSWER = 45000, QUIET = 3500, BACK = 1200, FULL_WAIT = 13000; // the last is longer than a ghost can live
const FAST = ['players', 'foes', 'npcs', 't'];

function storedKey() {
  const stores = ['sessionStorage', 'localStorage'];
  let key = null;
  for (const s of stores) { try { key ||= globalThis[s]?.getItem('hh-key'); } catch { /* blocked */ } }
  key ||= 'p' + randomId(8);
  for (const s of stores) { try { globalThis[s]?.setItem('hh-key', key); } catch { /* blocked */ } }
  return key;
}

/** Names this tab, also after a reload or a crash, so a page that comes back takes its own seat and leaves no ghost in it. */
function tabId() { try { const s = globalThis.sessionStorage; let t = s.getItem('hh-tab'); if (!t) s.setItem('hh-tab', t = randomId(8)); return t; } catch { return null; } }

/**
 * createHostSim(stateOrNull) returns the sim of TECH.md. create:true for the phone that made the room.
 * transport:null is solo play. onStatus: 'connecting'|'host'|'client'|'migrating'|'full'|'noroom'|'closed'.
 * gives: this phone opens a party again from its own copy, and gives way to that party if it is already up. claim() ends that, when the game begins.
 * build: which version of the game this is. The host's version wins: onBuild(host's build or null) is called once if it differs.
 */
export function createSession({ transport = null, me, create = false, gives = false, createHostSim, onState, onEvent, onRoster, onStatus, build = null, onBuild, silence = () => HOST_SILENCE,
  now = () => performance.now() }) {
  const myId = transport?.id ?? 'solo';
  const key = me.key ?? (transport ? storedKey() : 'solo');
  const tab = me.tab ?? tabId(); let fullAt = 0;
  const out = emitter();
  let list = [], state = null, sim = null, status = null, left = false;
  let auth = { term: 0, slot: 99, id: null }; // whose word we follow
  let hostHeard = now(), hostLeft = false, lastTick = now(), doubtUntil = 0, alone = 0, waited = 0; // waited: time this phone was really listening, so a phone that freezes while it loads does not give up
  let acc = 0, lastFast = 0, lastSlow = 0, lastFull = 0, lastHello = -1e9, lastPose = 0, lastRoster = 0;
  let pose = null, intents = [], sentKeys = new Map(), goneKeys = [], fastT = -1;

  const isHost = () => !!sim;
  const mine = () => list.find(e => e.id === myId);
  const post = (to, msg, reliable = true) => transport?.send(to, msg, { reliable });
  const alive = id => id === myId || !!transport?.peers.has(id);

  const quiet = id => { const p = transport?.peers.get(id); return id !== myId && (!p || p.heard !== undefined && Date.now() - p.heard > QUIET); }; // a phone that says nothing: its page crashed

  function setStatus(s) { if (s !== status) { status = s; onStatus?.(s); } }
  function publishRoster() { onRoster?.(list.map(e => ({ ...e, host: e.id === auth.id, me: e.id === myId }))); }

  // ---- hosting ----
  function becomeHost(term) {
    const oldHost = list.find(e => e.id === auth.id && e.id !== myId);
    if (oldHost) oldHost.on = false; // it rejoins with a hello if it is still there
    for (const e of list) if (e.on && !alive(e.id)) e.on = false;
    const self = seat(list, { id: myId, key: mine()?.pid ?? key, name: me.name, char: me.char, tab }, alive);
    sim = createHostSim(state ? structuredClone(state) : null);
    state = sim.state;
    auth = { term, slot: self.slot, id: myId };
    hostLeft = false; acc = 0; sentKeys = new Map(); lastFull = -1e9; lastRoster = -1e9; doubtUntil = 0;
    syncPlayers();
    for (const i of intents.splice(0)) sim.intent(self.pid, i);
    setStatus('host');
    sendRoster();
    publishRoster();
  }

  // The sim's players must match who is actually here.
  function syncPlayers() {
    const here = new Map(list.filter(e => e.on).map(e => [e.pid, e]));
    for (const [pid, p] of Object.entries(sim.state.players)) if (!here.has(pid) && p.st !== 'away') sim.removePlayer(pid);
    for (const [pid, e] of here) if (!sim.state.players[pid] || sim.state.players[pid].st === 'away') sim.addPlayer(pid, { slot: e.slot, char: e.char, name: e.name });
  }

  function sendRoster(to = null) { post(to, { m: 'roster', term: auth.term, slot: auth.slot, list, b: build }); }
  function sendFull(to) { post(to, { m: 'slow', term: auth.term, slot: auth.slot, full: true, d: state }); }

  function admit(from, msg) {
    const known = list.find(e => e.id === from && e.on);
    const e = seat(list, { id: from, key: msg.key, name: msg.name, char: msg.char, tab: msg.tab }, alive, quiet);
    if (!e) return post(from, { m: 'full', term: auth.term, slot: auth.slot });
    if (!known) syncPlayers();
    sendRoster();
    sendFull(from);
    publishRoster();
  }

  function removeMember(id) {
    const e = list.find(x => x.id === id && x.on);
    if (!e) return;
    e.on = false;
    syncPlayers();
    sendRoster();
    publishRoster();
  }

  function deliver(events) {
    const shared = [];
    const mineToo = mine()?.pid;
    for (const ev of events) {
      if (!ev.to) { shared.push(ev); onEvent?.(ev); continue; }
      if (ev.to === mineToo) { onEvent?.(ev); continue; }
      const target = list.find(e => e.pid === ev.to && e.on);
      if (target) post(target.id, { m: 'ev', term: auth.term, slot: auth.slot, e: [ev] });
    }
    if (shared.length) post(null, { m: 'ev', term: auth.term, slot: auth.slot, e: shared });
  }

  // Only top-level keys whose JSON changed; everything every FULL_MS as a safety net.
  function sendSlow(t) {
    const full = t - lastFull >= FULL_MS;
    if (!full && t - lastSlow < SLOW_MS) return;
    const d = {};
    for (const [k, v] of Object.entries(state)) {
      if (FAST.includes(k)) continue;
      const s = JSON.stringify(v);
      if (full || sentKeys.get(k) !== s) { d[k] = v; sentKeys.set(k, s); }
    }
    const gone = [...sentKeys.keys()].filter(k => !(k in state)); // deleted keys must vanish on every phone too
    for (const k of gone) sentKeys.delete(k);
    if (gone.length) goneKeys.push(...gone);
    lastSlow = t;
    if (full) lastFull = t;
    const x = goneKeys.filter(k => !(k in state)); if (!full && !gone.length) x.length = 0; if (full) goneKeys = x;
    if (Object.keys(d).length || x.length) post(null, { m: 'slow', term: auth.term, slot: auth.slot, d, ...(x.length ? { x } : {}) });
  }

  function hostTick(t, dt) {
    acc += Math.min(dt, MAX_CATCHUP);
    let stepped = false;
    while (acc >= STEP) { sim.step(STEP); acc -= STEP; stepped = true; }
    state = sim.state;
    deliver(sim.drain());
    if (stepped) onState?.(state);
    if (!transport) return;
    if (t - lastFast >= SEND_MS - 5) {
      lastFast = t;
      post(null, { m: 'st', term: auth.term, slot: auth.slot, t: state.t, players: state.players, foes: state.foes, npcs: state.npcs }, false);
    }
    sendSlow(t);
    if (t - lastRoster >= FULL_MS) { lastRoster = t; sendRoster(); }
  }

  // ---- following ----
  const better = (m, from) => m.term !== auth.term ? m.term > auth.term
    : m.slot !== auth.slot ? m.slot < auth.slot : from < auth.id;

  // True if `from` is the host we follow, adopting it first if its claim beats ours.
  function follow(msg, from) {
    if (from !== auth.id) {
      if (!better(msg, from)) return false;
      sim = null;
      auth = { term: msg.term, slot: msg.slot, id: from };
      fastT = -1; doubtUntil = 0;
      if (now() - lastHello > 500) hello(); // a joiner has only just said hello
      if (mine()?.on) setStatus('client'); // a newcomer is in once the host's list says so
      publishRoster();
    } else auth.term = msg.term;
    hostHeard = now();
    hostLeft = false;
    if ((status === 'migrating' || status === 'connecting') && mine()?.on) setStatus('client');
    return true;
  }

  function hello() {
    lastHello = now();
    post(auth.id, { m: 'hello', key, tab, name: me.name, char: me.char });
  }

  const handlers = {
    roster(m) {
      if (m.list.some(e => e.id === myId)) fullAt = 0;
      if (onBuild && (m.b ?? null) !== build) { const f = onBuild; onBuild = null; f(m.b ?? null); }
      list = m.list; if (mine()?.on && status !== 'client') setStatus('client');
      publishRoster();
    },
    slow(m) {
      if (m.full && m.d.players) { const old = state; state = m.d; if (old && m.d.t < fastT) for (const k of FAST) state[k] = old[k]; else fastT = m.d.t; } // a full copy can arrive after newer positions: keep those
      else if (state) { Object.assign(state, m.d); for (const k of m.x || []) delete state[k]; }
      else return;
      onState?.(state);
    },
    st(m) {
      if (!state || m.t < fastT) return;
      fastT = m.t;
      Object.assign(state, { t: m.t, players: m.players, foes: m.foes, npcs: m.npcs });
      onState?.(state);
    },
    ev(m) { for (const e of m.e) onEvent?.(e); },
    full() { // a seat may still be held by a page that crashed: ask again for a few seconds before giving up
      fullAt ||= now(); if (now() - fullAt > FULL_WAIT) { setStatus('full'); leave(); }
    },
  };

  function receive(msg, from) {
    if (left || !msg?.m) return;
    if (msg.m in handlers) { if (follow(msg, from)) handlers[msg.m](msg); return; }
    // The page of the phone that ran the house has died and is back in the same tab, asking who is there: the old one will never speak again, so nobody has to wait for it.
    if (!sim) { const old = msg.m === 'hello' && from !== auth.id && msg.tab && list.find(e => e.id === auth.id); if (old && old.tab === msg.tab && now() - hostHeard > BACK) hostLeft = true; return; }
    if (msg.m === 'hello') return admit(from, msg);
    const e = list.find(x => x.id === from && x.on);
    if (!e) return;
    if (msg.m === 'pose') sim.pose(e.pid, msg.p);
    if (msg.m === 'int') sim.intent(e.pid, msg.i);
  }

  // How long this phone waits before taking over: the lowest slot goes first, others only if it fails to.
  function takeoverDue(t) {
    const self = mine();
    if (!self || !state || transport.online === false) return false; // a phone that is offline must not fork the game
    const rank = list.filter(e => e.on && e.id !== auth.id && e.slot < self.slot && alive(e.id)).length;
    return t - hostHeard > (hostLeft ? 0 : silence(state)) + rank * STAGGER;
  }

  function clientTick(t, gap) {
    if (auth.id === null) {
      if (transport.online && !transport.peers.size) alone += Math.min(gap, 1000);
      if ((waited += Math.min(gap, 1000)) > (transport.peers.size ? NO_ANSWER : NO_ROOM)) setStatus('noroom'); // somebody is there but busy building the house: wait longer
    } else if (t - hostHeard > 1500 || hostLeft) {
      setStatus('migrating');
      if (takeoverDue(t)) return becomeHost(auth.term + 1);
    }
    // Also covers being marked away while this phone was asleep.
    if ((!mine()?.on || !state) && t - lastHello > 1000) hello();
    if (auth.id === null || status === 'migrating') return;
    for (const i of intents.splice(0)) post(auth.id, { m: 'int', i });
    if (pose && t - lastPose >= SEND_MS - 5) { lastPose = t; post(auth.id, { m: 'pose', p: pose }, false); pose = null; }
  }

  // A phone that slept may have been replaced: listen before speaking as host again.
  function doubt() { if (sim && transport && list.some(e => e.on && e.id !== myId)) doubtUntil = now() + DOUBT; }

  function tick() {
    if (left) return;
    const t = now(), gap = t - lastTick;
    lastTick = t;
    if (gap > STALL) { doubt(); hostHeard = t; }
    if (!sim) return clientTick(t, gap);
    if (t < doubtUntil) return;
    hostTick(t, gap / 1000);
  }

  // ---- public ----
  function leave() {
    if (left) return;
    left = true;
    clearInterval(timer);
    globalThis.removeEventListener?.('pagehide', onHide);
    globalThis.document?.removeEventListener('visibilitychange', onVisibility);
    transport?.close();
    if (status !== 'full') setStatus('closed');
  }

  const onHide = e => { if (!e.persisted) leave(); };
  const onVisibility = () => {
    // About to be frozen by the phone: give everyone the exact state, so whoever takes over loses nothing.
    if (globalThis.document.visibilityState === 'hidden' && sim && transport) sendFull(null);
    if (globalThis.document.visibilityState === 'visible' && now() - lastTick > STALL) doubt(); };
  globalThis.addEventListener?.('pagehide', onHide);
  globalThis.document?.addEventListener('visibilitychange', onVisibility);

  transport?.on('msg', receive);
  transport?.on('join', id => { if (!sim && (auth.id === null || id === auth.id)) hello(); });
  transport?.on('leave', (id, info) => {
    if (sim) removeMember(id);
    else if (id === auth.id && info?.clean) { hostLeft = true; hostHeard = now(); }
  });
  transport?.on('status', s => out.emit('net', s));

  const timer = setInterval(tick, 25);
  // Deferred so callbacks never fire before the caller holds the session.
  queueMicrotask(() => {
    if (left) return;
    if (!transport || create) becomeHost(gives ? 0 : 1);
    else setStatus('connecting');
  });

  return {
    get isHost() { return isHost(); },
    get pid() { return mine()?.pid ?? null; },
    get slot() { return mine()?.slot ?? null; },
    get state() { return state; },
    get roster() { return list; },
    /** whose phone runs the house */ get hostId() { return auth.id; },
    get term() { return auth.term; },
    get status() { return status; },
    /** Nobody at all is behind this code, so far. It goes on knocking. */ get unanswered() { return status === 'connecting' && alone > 5000 && !transport.peers.size; },
    sendPose(p) { if (sim) sim.pose(mine().pid, p); else pose = p; },
    sendIntent(i) { if (sim) sim.intent(mine().pid, i); else intents.push(i); },
    /** Host only: everyone gets the exact state now, before this phone does something slow. */
    flush() { if (sim && transport) sendFull(null); },
    claim() { if (sim && transport) { auth.term++; sendRoster(); } },
    onNet: fn => out.on('net', fn),
    leave,
  };
}
