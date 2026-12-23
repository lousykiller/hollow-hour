// Real photographs of the real puppets, taken once while the ice still covers the windscreen: one flashlight-under-the-chin face each for the
// posters, and the group picture on the dashboard, with and without Wren. Each is a small JPEG address; nothing 3D is kept.
const Z = 38, KIDS = ['milo', 'sage', 'wren', 'dex', 'ivy'], FACE = { milo: 1.5, sage: 1.5, dex: 1.56, ivy: 1.42, wren: 1.36 };

export async function takePhotos(render, actors, canvas) { // one at a time, with a breath between them, so a tap is never kept waiting
  const breath = () => new Promise(r => setTimeout(r));
  const out = {}, aim = (x, y, z, X, Y, W) => ({ char: 'milo', x, y: y - 1.25, z, yaw: Math.atan2(x - X, z - W), pitch: Math.atan2(Y - y, Math.hypot(X - x, W - z)), st: 'away', room: 'yard', torch: true });
  const who = (char, x, z, o) => ({ char, x, y: 0, z, yaw: Math.PI, pitch: 0, st: 'ok', speed: 0, anim: 'idle', lit: 1, room: 'yard', ...o });
  const snap = (players, lamp, pos, look, wide, w, h, base, exposure, quality = 0.82) => {
    const a = canvas.clientWidth / canvas.clientHeight, d = Math.hypot(...pos.map((v, i) => v - look[i])), tall = Math.max(wide * h / w, wide / a), fov = Math.atan(tall / 2 / d) * 360 / Math.PI;
    const view = { me: 'me', input: { yaw: lamp[0].yaw, pitch: lamp[0].pitch, zoom: 0 }, prompts: [], reduceMotion: true, snap: true, exposure, menu: { base, window: 0, figure: false, all: 0 }, shot: { pos, look, fov }, state: { t: 1, players: { me: lamp[0], ...(lamp[1] ? { h2: lamp[1] } : {}), ...players }, foes: {}, npcs: {}, doors: {}, lights: { yard: 'dim' }, flags: {}, puz: {} } };
    for (let i = 0; i < 10; i++) actors.update(view, 0.06, render.camera, render.visibleRooms); render.update(view, 0.016);
    const c = document.createElement('canvas'); c.width = w; c.height = h; const px = canvas.height / tall, sw = wide * px, sh = sw * h / w; c.getContext('2d').drawImage(canvas, (canvas.width - sw) / 2, (canvas.height - sh) / 2, sw, sh, 0, 0, w, h); return c.toDataURL('image/jpeg', quality);
  };
  try {
    for (const id of KIDS) { await breath(); const y = FACE[id]; out[id] = snap({ a: who(id, -2.2, Z, { anim: id === 'dex' ? 'idle' : 'scared' }) }, [aim(-2.05, 0.55, Z + 1.15, -2.2, y, Z)], [-2.2, y - 0.12, Z + 2.6], [-2.2, y - 0.03, Z], 0.74, 148, 172, 0.02, 1.0); }
    out.faces = {}; for (const id of KIDS) { await breath(); const y = FACE[id]; out.faces[id] = snap({ a: who(id, -2.2, Z) }, [aim(-1.5, y + 0.35, Z + 1.9, -2.2, y, Z)], [-2.0, y + 0.02, Z + 2.6], [-2.2, y + 0.03, Z], 0.64, 96, 96, 0.5, 1.5); }
    const X = { milo: -3.45, sage: -2.85, wren: -2.25, dex: -1.65, ivy: -1.05 }, row = {}; for (const id of KIDS) row[id] = who(id, X[id], Z + (id === 'wren' ? 0.35 : 0), { emote: id === 'dex' || id === 'ivy' ? 'wave' : null });
    const lamps = [aim(-3.1, 1.7, Z + 4, -2.9, 1.1, Z), aim(-1.4, 1.7, Z + 4, -1.6, 1.1, Z)], shot = r => snap(r, lamps, [-2.25, 1.35, Z + 4.6], [-2.25, 1.08, Z], 3.1, 260, 150, 0.9, 1.4);
    await breath(); out.five = shot(row); await breath(); const { wren: _, ...rest } = row; out.four = shot(rest);
  } catch (e) { console.warn('no photos', e); }
  actors.clear?.(); return out;
}
