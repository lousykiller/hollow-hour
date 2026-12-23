// Bundled into each test page; the test drives it through window.hh.
import { createSession } from '../../src/net/session.js';
import { OnlineTransport } from '../../src/net/transport.js';
import { createFakeSim } from './fake-sim.js';

window.hh = {
  join({ room, name, create, brokers, forceRelay }) {
    const t = OnlineTransport({ room, brokers, forceRelay, iceServers: [] });
    const events = [];
    const s = createSession({ transport: t, me: { name, char: 'milo' }, create, createHostSim: createFakeSim, onEvent: e => events.push(e) });
    Object.assign(window.hh, { t, s, events });
  },
  info() {
    const { s, t } = window.hh;
    return {
      pid: s.pid, slot: s.slot, host: s.isHost, term: s.term, status: s.status,
      players: s.state ? Object.keys(s.state.players).length : 0,
      satchel: s.state?.satchel ?? [], time: s.state?.t ?? 0, lore: s.state?.lore?.length ?? 0,
      stats: t.stats(),
    };
  },
  use: id => window.hh.s.sendIntent({ t: 'use', id }),
};
window.READY = true;
