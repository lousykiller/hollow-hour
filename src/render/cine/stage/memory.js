// Gold memories: 3:07 in 1926, played out in the room around the party, who can walk about in it. One for each of the four who worked here.
// Nobody in a memory has strings, and nobody in it looks at you.
import * as THREE from 'three';
import { cueAt, SCENES } from '../../../shared/scenes.js';
import { clamp, mix, smooth } from '../kit.js';
import { coats } from './shapes.js';

const GOLD = 0xffc267;
const SETS = {
  // He carries the tray back from her door, pleased with himself, and sees that nothing has been eaten.
  replay_suet(c, say) {
    const tray = new THREE.Group(), metal = c.keep(gold(0.75)), food = c.keep(gold(0.95));
    add(tray, new THREE.CylinderGeometry(0.27, 0.25, 0.025, 22), metal); add(tray, new THREE.CylinderGeometry(0.12, 0.08, 0.025, 18), food, 0, 0.03); add(tray, new THREE.SphereGeometry(0.075, 12, 8), food, 0, 0.05); add(tray, new THREE.CylinderGeometry(0.03, 0.026, 0.1, 10), food, 0.17, 0.06, 0.04);
    c.group.add(tray); function add(g, geo, m, x = 0, y = 0, z = 0) { const q = new THREE.Mesh(c.keep(geo), m); q.position.set(x, y, z); g.add(q); }
    return {
      cast: { cook: { kind: 'suet', path: [[0, -16.8, -15.4], [2.4, -15.9, -11.6], [3.0, -15.9, -11.6, 235], [8.6, -15.9, -11.6, 235], [10.5, -16.8, -14.6]], acts: [[0, { mode: 'walk', cleaver: false }], [2.5, { mode: 'idle', look: 'tray', cleaver: false }], [8.7, { mode: 'walk', cleaver: false }]] } },
      seen: [[-12.0, 1.6, -9.0], [-15.8, 1.35, -11.8], 62],
      tick(T, k) { const r = c.root('cook'); if (!r) return; const a = r.rotation.y, f = 0.78, x = r.position.x - Math.sin(a) * f, z = r.position.z - Math.cos(a) * f, sag = smooth(say + 1.2, say + 2.2, T) * 0.12; tray.position.set(x, 1.06 - sag, z); tray.rotation.set(0, a, 0); mark('tray', [x, 0.9, z]); metal.opacity = 0.75 * k; food.opacity = 0.95 * k; },
    };
  },
  // Only a minute. Behind her a small bed is empty, and somebody has stopped beside her chair to look at her.
  replay_nettle(c, say) {
    const nod = say + 7.0;
    return {
      cast: {
        nanny: { kind: 'nettle', y: 5, path: [[0, -18.6, 4.9, 200]], acts: [[0, { mode: 'idle', look: 'bed' }], [nod - 1.6, { mode: 'rest' }]] },
        child: { kind: 'pip', y: 5, from: 0, path: [[0, -17.6, 10.6, 0], [nod + 0.6, -17.6, 10.6, 0], [nod + 3.6, -17.5, 6.1], [nod + 4.0, -17.5, 6.1, 50], [nod + 5.3, -17.5, 6.1, 50], [nod + 7.4, -17, 2.9]], acts: [[0, { anim: 'idle', face: 'neutral', look: 'nanny' }], [nod + 0.4, { look: 'nanny', face: 'sad' }], [nod + 5.4, { face: 'neutral' }]] },
      },
      seen: [[-14.4, 6.5, 4.4], [-18, 5.9, 6.6], 62], tick() { mark('bed', [-17.6, 5.7, 10.6]); },
    };
  },
  // Two lamps at the gate. They wait as long as they can. He has his back to them, and he goes on digging.
  replay_thorne(c, say) {
    const turn = say + 5.4, tex = c.keep(glow()), lamps = [-0.7, 0.7].map(x => { const m = new THREE.Sprite(c.keep(new THREE.SpriteMaterial({ map: tex, color: 0xffd48a, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending }))); m.userData.x = x; m.renderOrder = 12; c.group.add(m); return m; });
    return {
      cast: { gardener: { kind: 'thorne', path: [[0, -16.6, -54.9, 25]], acts: [[0, { mode: 'track' }]] } },
      seen: [[-13.2, 1.6, -57.6], [-15.6, 1.4, -50], 64],
      tick(T, k) {
        const s = smooth(turn, turn + 2.6, T); for (const m of lamps) { m.position.set(-15.4 + m.userData.x * (1 - s) + s * 7, 1.5, -42.5 - s * 1.5); const z = 2.1 * (1 - 0.35 * s); m.scale.set(z, z, 1); m.material.opacity = k * (1 - smooth(turn + 1.2, turn + 2.8, T)) * 0.9; }
        c.light(-15.4 + s * 5, 2.2, -47.2, 0xffd48a, 5 * k * (1 - s), 9);
      },
    };
  },
  // Goodnight, goodnight. He has a word for every coat. The last guest is very small, and she waits quite a long time.
  replay_latch(c, say) {
    const crowd = coats(6), pane = c.keep(new THREE.PlaneGeometry(1.0, 2.0)); c.keep(crowd.tex);
    const guests = Array.from({ length: 6 }, (_, i) => { const g = new THREE.Mesh(c.keep(pane.clone()), c.keep(new THREE.MeshBasicMaterial({ map: crowd.tex, color: 0xffc67a, transparent: true, depthWrite: false, side: THREE.DoubleSide }))), uv = g.geometry.attributes.uv; for (let j = 0; j < uv.count; j++) uv.setX(j, (uv.getX(j) + i) / 6); g.renderOrder = 8; c.group.add(g); return g; });
    return {
      cast: {
        butler: { kind: 'latch', path: [[0, 22.0, -18.2, 215]], acts: [[0, { mode: 'bow' }], [say + 1.4, { mode: 'idle', look: 'crowd' }], [say + 2.4, { mode: 'bow' }], [say + 5.2, { mode: 'idle', look: 'gone' }]] },
        child: { kind: 'pip', path: [[0, 18.2, -14.2, -55], [10.6, 18.2, -14.2, -55], [13.8, 16.4, -10.6]], acts: [[0, { look: 'butler', face: 'smile' }], [say + 4.6, { look: 'butler', face: 'neutral' }], [say + 7.4, { look: 'butler', face: 'sad' }], [10.6, { face: 'sad' }]] },
      },
      seen: [[20.6, 1.6, -10.4], [19.9, 1.35, -17], 62],
      tick(T, k) {
        mark('gone', [20, 1.6, -22]); mark('crowd', [19.6, 1.5, -16.5]);
        guests.forEach((g, i) => { const u = clamp((T - i * 0.75) / 4.6), z = mix(-12.4 - (i % 2) * 0.6, -19.7, u), x = mix(19.2 + (i % 3) * 0.75, 20, u * u); g.position.set(x, 1.0 + Math.abs(Math.sin(T * 5 + i * 2)) * 0.03 * (u < 1 ? 1 : 0), z); const cam = c.render.camera.position; g.rotation.y = Math.atan2(cam.x - x, cam.z - z); g.material.opacity = k * 0.8 * smooth(1.1, 2.6, Math.hypot(cam.x - x, cam.z - z)) * /* they walk past you, never through your eyes */ smooth(0, 0.1, u) * (1 - smooth(0.88, 1, u)); });
      },
    };
  },
};
let marks; const mark = (id, p) => { const h = marks[id] ||= [0, 0, 0]; h[0] = p[0]; h[1] = p[1]; h[2] = p[2]; };
const gold = o => new THREE.MeshBasicMaterial({ color: GOLD, transparent: true, opacity: o });
function glow() { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'), r = g.createRadialGradient(32, 32, 1, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(0.18, 'rgba(255,255,255,.75)'); r.addColorStop(0.5, 'rgba(255,255,255,.16)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t; }

export default function memory(c) {
  const dur = SCENES[c.k].dur, id = c.k.replace('replay_', 'mem_'), k = T => smooth(0.2, 1.4, T) * (1 - smooth(dur - 1.7, dur - 0.2, T)); marks = c.marks;
  const S = SETS[c.k](c, cueAt(c.k, id)); for (const a of Object.values(S.cast)) a.gold = 1;
  const [x, y, z] = { replay_suet: [-10.6, 0, -9.4], replay_nettle: [-19.2, 5, 3.9], replay_thorne: [-14.5, 0, -53.5], replay_latch: [20, 0, -19.6] }[c.k];
  return { ...S, free: true, data: { x, y, z },  room: { replay_suet: 'kitchen', replay_nettle: 'nursery', replay_thorne: 'maze', replay_latch: 'ballroom' }[c.k], gold: T => k(T) * 1.3, tick(T) { marks = c.marks; S.tick(T, k(T)); } };
}
