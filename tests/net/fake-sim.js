// Stand-in for sim/: same interface, plain-JSON state.
export function createFakeSim(saved) {
  const state = saved ?? {
    v: 1, seed: 7, t: 0, rng: 1, act: 0, step: 'gate', players: {}, foes: { hush: { kind: 'hush', x: 0, y: 0, z: 0, yaw: 0 } },
    npcs: {}, doors: {}, flags: {}, satchel: [], found: [], lore: 'x'.repeat(30000),
  };
  let events = [];
  return {
    state,
    addPlayer(pid, info) { state.players[pid] = { ...info, x: info.slot, y: 0, z: 0, yaw: 0 }; },
    removePlayer(pid) { delete state.players[pid]; },
    pose(pid, p) { if (state.players[pid]) Object.assign(state.players[pid], p); },
    intent(pid, i) {
      if (i.t === 'use') { state.satchel.push(i.id); events.push({ t: 'toast', text: i.id }); }
      if (i.t === 'scare') events.push({ t: 'scare', k: i.id, to: i.to });
    },
    step(dt) { state.t += dt; state.foes.hush.x = Math.sin(state.t); state.step = state.satchel.length ? 'house' : 'gate'; },
    drain() { const e = events; events = []; return e; },
  };
}
