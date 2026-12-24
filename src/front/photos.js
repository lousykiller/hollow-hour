// Real photographs of the real puppets, taken by tools/photos.mjs and shipped as public/photos.json: one flashlight-under-the-chin face each for the
// posters, and the group picture on the dashboard, with and without Wren. Each is a small JPEG address; nothing 3D is kept.
const Z = 38, KIDS = ['milo', 'sage', 'wren', 'dex', 'ivy'], FACE = { milo: 1.5, sage: 1.63, dex: 1.53, ivy: 1.37, wren: 1.36 }, GLOW = { milo: 0.5, sage: 0.8, dex: 0.42, ivy: 0.55, wren: 0.28 };

export function takePhotos(render, actors, canvas) {
  const out = {}, aim = (x, y, z, X, Y, W) => ({ char: 'milo', x, y: y - 1.25, z, yaw: Math.atan2(x - X, z - W), pitch: Math.atan2(Y - y, Math.hypot(X - x, W - z)), st: 'away', room: 'yard', torch: true });
  const who = (char, x, z, o) => ({ char, x, y: 0, z, yaw: Math.PI, pitch: 0, st: 'ok', speed: 0, anim: 'idle', lit: 1, room: 'yard', ...o });
  const snap = (players, lamp, pos, look, wide, w, h, base, exposure, wait = 10, foes = {}) => {
    const a = canvas.clientWidth / canvas.clientHeight, d = Math.hypot(...pos.map((v, i) => v - look[i])), tall = Math.max(wide * h / w, wide / a), fov = Math.atan(tall / 2 / d) * 360 / Math.PI;
    const view = { me: 'me', input: { yaw: lamp[0].yaw, pitch: lamp[0].pitch, zoom: 0 }, prompts: [], reduceMotion: true, snap: true, exposure, menu: { base, window: 0, figure: false, all: 0 }, shot: { pos, look, fov }, state: { t: 1, players: { me: lamp[0], ...(lamp[1] ? { h2: lamp[1] } : {}), ...players }, foes, npcs: {}, doors: {}, lights: { yard: 'dim' }, flags: {}, puz: {} } };
    for (let i = 0; i < wait; i++) actors.update(view, 0.06, render.camera, render.visibleRooms); render.update(view, 0.016);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const px = canvas.height / tall, sw = wide * px, sh = sw * h / w; c.getContext('2d').drawImage(canvas, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh, 0, 0, w, h); return c.toDataURL('image/jpeg', 0.82);
  };
  try {
    for (const id of KIDS) { const y = FACE[id]; out[id] = snap({ a: who(id, -2.2, Z, { yaw: Math.PI, anim: id === 'milo' || id === 'wren' ? 'scared' : 'idle' }) }, [aim(-2.05, 0.55, Z + 1.15, -2.2, y, Z)], [-2.2, y - 0.12, Z + 2.6], [-2.2, y - 0.0, Z], id === 'wren' ? 0.74 : 0.7, 296, 344, 0.02, GLOW[id]); }
    out.faces = {}; for (const id of KIDS) { const y = FACE[id]; out.faces[id] = snap({ a: who(id, -2.2, Z) }, [aim(-1.5, y + 0.35, Z + 1.9, -2.2, y, Z)], [-2.0, y + 0.02, Z + 2.6], [-2.2, y + 0.03, Z], id === 'wren' ? 0.64 : 0.7, 192, 192, 0.5, { sage: 1, wren: 0.4 }[id] || 0.68, { milo: 16, dex: 4 }[id] || 10); }
    out.faces.onemore = snap({ a: who('milo', -2.2, Z, { st: 'away' }) }, [aim(-1.5, 1.7, Z + 1.9, -2.2, 1.35, Z)], [-2.05, 1.37, Z + 2.6], [-2.2, 1.37, Z], 0.72, 192, 192, 0.5, 0.62, 10, { onemore: { kind: 'onemore', x: -2.2, y: 0, z: Z, yaw: Math.PI, mode: 'count', vis: 1, room: 'yard' } }); // in the party list: its hands over its eyes
    const X = { milo: -3.45, sage: -2.85, wren: -2.25, dex: -1.7, ivy: -0.94 }, row = {}; for (const id of KIDS) row[id] = who(id, X[id], Z + (id === 'wren' ? 0.35 : 0), { emote: id === 'dex' || id === 'ivy' ? 'wave' : null });
    const lamps = [aim(-3.1, 1.7, Z + 4, -2.9, 1.1, Z), aim(-1.4, 1.7, Z + 4, -1.6, 1.1, Z)], shot = r => snap(r, lamps, [-2.25, 1.35, Z + 4.6], [-2.25, 1.08, Z], 3.1, 520, 300, 0.9, 0.62);
    out.five = shot(row); const { wren: _, ...rest } = row; out.four = shot(rest);
  } catch (e) { console.warn('no photos', e); }
  actors.clear?.(); return out;
}
