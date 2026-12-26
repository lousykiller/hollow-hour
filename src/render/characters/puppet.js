// Hand-made puppets for the living: carved and painted heads with glass eyes and real eyelids, thin necks and wrists, big hands and shoes,
// clothes sewn a size too large. Same bones, same animations and same interface as humans.js; moved in stop motion, twelve poses a second.
import * as THREE from 'three';
import { clamp, lerp, halo, Rig, Builder, Poser, skinned, skinnedShare, cached, bodyMaterial } from './core.js';
import { Face, facePatch } from './face.js';
import { Character } from './base.js';
import { PI, TAU, HC, RX, RY, RZ, EX, EY, ER, frontZ, head, flashlight } from './carve.js';
import { LOOK, WARDROBE, PUPPETS } from './wardrobe.js';
import { attachHats } from './hats.js';
import { pipPics, PIP, pipGeo, pipMaterials } from './pip_cloth.js';
import { go, strideOf, legOf, FLOW } from './kids/acting.js';

export { PUPPETS };

// ------------------------------------------------------------ the rig
const DEFS = (() => {
  const d = [['root', null, 0, 0, 0], ['hips', 'root', 0, 0.74, 0, 'YXZ'], ['spine', 'hips', 0, 0.84, 0], ['chest', 'spine', 0, 0.98, 0], ['neck', 'chest', 0, 1.18, 0], ['head', 'neck', 0, 1.235, 0, 'YXZ'], ['tail', 'head', 0, HC + 0.03, 0.17], ['coat', 'hips', 0, 0.74, 0], ['cloth', 'chest', 0, 1.12, 0.06]];
  for (const [S, k] of [['L', -1], ['R', 1]]) d.push(['sh' + S, 'chest', k * 0.148, 1.125, 0, 'ZXY'], ['el' + S, 'sh' + S, k * 0.19, 0.87, 0, 'ZXY'], ['ha' + S, 'el' + S, k * 0.212, 0.63, 0, 'ZXY'],
    ['th' + S, 'hips', k * 0.074, 0.715, 0, 'ZXY'], ['kn' + S, 'th' + S, k * 0.084, 0.405, 0], ['ft' + S, 'kn' + S, k * 0.09, 0.09, 0],
    ['eye' + S, 'head', k * EX, HC + EY, -0.12, 'YXZ'], ['lid' + S, 'head', k * EX, HC + EY, -0.12]);
  d.push(['torch', 'haR', 0.214, 0.575, -0.02], ['key', 'chest', 0, 1.03, 0.09], ['heel', 'ftR', 0.092, 0.034, 0.1], ['phonesNeck', 'chest', 0, 1.13, 0], ['phonesEars', 'head', 0, HC, 0], ['cordNeck', 'hips', -0.1, 0.8, -0.1], ['cordEars', 'hips', -0.1, 0.8, -0.1]);
  return d;
})();
const defsFor = h => [...DEFS.map(d => (/^(eye|lid)/.test(d[0]) ? (h.eyeAt ? [d[0], d[1], Math.sign(d[2]) * h.eyeAt[0], HC + h.eyeAt[1], h.eyeAt[2], d[5]] : [d[0], d[1], d[2], d[3], frontZ(EX, EY, h) + ER * 0.6, d[5]]) : d)), ...(h.bones || [])]; // eyes turn about their own middle
// ------------------------------------------------------------ painted parts of the face: brows, mouth, seam, freckles
const FACE_W = 0.27, FY0 = -0.185, FY1 = 0.115;
function drawFace(g, { expr, open }, st) {
  if (expr === 'scare') expr = 'scared'; const X = x => 128 - x / FACE_W * 256, Y = y => (FY1 - y) / (FY1 - FY0) * 256, h = st.h, sc = expr === 'scared';
  // the seam where the two halves of the head were glued
  g.strokeStyle = 'rgba(30,14,8,0.5)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(X(0.002), 0); g.lineTo(X(-0.001), Y(0.045)); g.moveTo(X(0), Y(-0.075)); g.lineTo(X(0.001), Y(-0.095)); g.moveTo(X(0.001), Y(-0.14)); g.lineTo(X(-0.001), 256); g.stroke();
  const jd = open * 0.012; for (const d of [-1, 1]) { g.strokeStyle = 'rgba(24,10,6,0.62)'; g.lineWidth = 2; g.beginPath(); g.moveTo(X(d * 0.05), Y(-0.108)); g.quadraticCurveTo(X(d * 0.051), Y(-0.14 - jd), X(d * 0.043), Y(-0.185)); g.stroke(); }
  g.strokeStyle = 'rgba(30,14,8,0.5)'; g.lineWidth = 1.1; g.beginPath(); g.moveTo(X(-0.001), Y(0.085)); g.lineTo(X(0.012), Y(0.07)); g.lineTo(X(0.01), Y(0.056)); g.stroke();
  if (h.freckles) { g.fillStyle = 'rgba(96,44,20,0.55)'; for (const d of [-1, 1]) for (const [a, b] of [[0.05, -0.05], [0.062, -0.058], [0.075, -0.05], [0.057, -0.068], [0.07, -0.07], [0.088, -0.062]]) { g.beginPath(); g.arc(X(d * a + 0.003 * d), Y(b), 2.1, 0, TAU); g.fill(); } }
  if (h.old) { g.strokeStyle = `rgba(70,34,22,${0.5 * h.old})`; g.lineWidth = 2; g.beginPath(); for (const d of [-1, 1]) { g.moveTo(X(d * 0.03), Y(-0.062)); g.quadraticCurveTo(X(d * 0.056), Y(-0.082), X(d * 0.058), Y(-0.108)); for (const k of [0, 1]) { g.moveTo(X(d * 0.112), Y(0.008 - k * 0.012)); g.lineTo(X(d * 0.128), Y(0.014 - k * 0.024)); } g.moveTo(X(d * 0.034), Y(-0.045)); g.quadraticCurveTo(X(d * 0.066), Y(-0.06), X(d * 0.1), Y(-0.042)); } for (const y of [0.088, 0.1]) { g.moveTo(X(-0.05), Y(y)); g.quadraticCurveTo(X(0), Y(y + 0.007), X(0.05), Y(y)); } g.stroke(); }
  // brows: two brush strokes
  const B = { neutral: [0, 0], smile: [0.004, 0.002], scared: [0.02, -0.004], talk: [0.004, 0.002], asleep: [-0.004, -0.006], grit: [-0.014, 0.008], sad: [0.015, -0.01], tired: [0.004, -0.01], sing: [0.012, 0], brave: [0.022, -0.004] }[expr] || [0, 0];
  const bw = h.browW ?? 1; g.fillStyle = h.line; for (const d of [-1, 1]) { const q = d < 0 && expr === 'neutral' && h.smirk ? 0.006 : 0, y0 = 0.058 + B[0] + (sc ? 0.008 : 0), y1 = 0.057 + B[1] + q, ym = 0.073 + (B[0] + B[1]) / 2 + q; g.beginPath(); g.moveTo(X(d * 0.022), Y(y0)); g.quadraticCurveTo(X(d * 0.065), Y(ym + 0.01 * bw), X(d * 0.116), Y(y1)); g.quadraticCurveTo(X(d * 0.065), Y(ym - 0.009 * bw), X(d * 0.024), Y(y0 - 0.015 * bw)); g.closePath(); g.fill(); }
  // mouth: carved, so every shape has a dark inside and a worn lip
  const my = -0.118, mw = h.mouth ?? 1, line = (pts, w) => { pts = pts.map((v, i) => (i % 2 ? v : v * mw)); g.strokeStyle = h.line; g.lineWidth = w; g.beginPath(); g.moveTo(X(pts[0]), Y(pts[1])); g.quadraticCurveTo(X(pts[2]), Y(pts[3]), X(pts[4]), Y(pts[5])); g.stroke(); };
  const hole = (w, hh, teeth, dy = 0) => { w *= Math.sqrt(mw); g.fillStyle = '#1a0608'; g.strokeStyle = h.lip; g.lineWidth = 6; g.beginPath(); g.ellipse(X(0), Y(my + dy), w / FACE_W * 256, hh / (FY1 - FY0) * 256, 0, 0, TAU); g.stroke(); g.fill(); if (teeth) { g.save(); g.clip(); g.fillStyle = '#d9cfb6'; for (let i = -3; i < 3; i++) g.fillRect(X(-i * 0.011) - 8.5, Y(my + dy + hh), 8.5, hh * 0.62 / (FY1 - FY0) * 256); g.restore(); } };
  if (open > 0.05) hole(0.026 + (sc ? 0 : 0.008), 0.006 + open * 0.024, !sc); else if (expr === 'sing') hole(0.016, 0.02); else if (expr === 'scared') hole(0.018, 0.021, false, -0.004); else if (expr === 'asleep') hole(0.009, 0.007);
  else if (expr === 'grit') { g.fillStyle = '#d9cfb6'; g.strokeStyle = h.line; g.lineWidth = 4; g.beginPath(); g.roundRect(X(0.036), Y(my + 0.011), 68, 19, 5); g.fill(); g.stroke(); g.lineWidth = 2; for (let i = -2; i <= 2; i++) { g.beginPath(); g.moveTo(X(i * 0.0115), Y(my + 0.011)); g.lineTo(X(i * 0.0115), Y(my - 0.011)); g.stroke(); } }
  else if (expr === 'smile') { line([0.042, my + 0.012, 0, my - 0.028, -0.042, my + 0.012], 5.5); line([0.046, my + 0.018, 0.044, my + 0.012, 0.038, my + 0.009], 4); line([-0.046, my + 0.018, -0.044, my + 0.012, -0.038, my + 0.009], 4); }
  else if (expr === 'brave') { line([0.034, my - 0.006, 0.006, my + 0.006, -0.036, my + 0.007], 5.5); line([-0.034, my + 0.014, -0.041, my + 0.01, -0.039, my + 0.003], 3.6); } // one corner goes up. The other will not
  else if (expr === 'sad' || expr === 'tired') line([0.03, my - 0.008, 0, my + 0.012, -0.03, my - 0.008], 5.5);
  else { line([0.032, my, 0, my - 0.013, -0.036, my + (h.smirk ? 0.009 : 0.001)], 5.5); if (h.smirk) line([-0.034, my + 0.014, -0.041, my + 0.009, -0.039, my + 0.003], 3.6); }
  g.strokeStyle = 'rgba(60,24,18,0.45)'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X(0.012), Y(my - 0.03)); g.quadraticCurveTo(X(0), Y(my - 0.034), X(-0.012), Y(my - 0.03)); g.stroke();
}
const LIDS = { neutral: -0.1, smile: -0.04, scared: -0.3, talk: 0.02, asleep: 1, grit: 0.34, sad: 0.12, tired: 0.5, sing: 0.85, brave: -0.22 };

const HEM = { front: -0.13, lift: -0.03, tuck: -0.05, drop: -0.03, w: -0.015 }; // under a nightgown knees stay low and steps go out behind
const LEGS = ['hips', 'thL', 'thR', 'knL', 'knR', 'ftL', 'ftR'];
/** pose(c, P, anim, t, at, s) and autoFace come from humans.js, so every animation there works here. */
export function createPuppet(kind, { variant = 0, quality = 2, headphones: at = 'neck' } = {}, { pose, autoFace, armPose, clearArm, sleepers }) {
  const pics = kind === 'pip' && pipPics(), h = { ...LOOK[kind], ...(pics ? PIP : null) }; if (variant) h.top = '#' + new THREE.Color(h.top).offsetHSL([0, 0.52, 0.3, 0.74][variant % 4], 0, 0).getHexString();
  const q = [0.6, 0.78, 1][quality] ?? 1, scale = h.height / 1.66, defs = defsFor(h), rig = new Rig(defs), c = new Character(h.height); c.kind = kind; c.variant = variant; c.phase = 0;
  if (pics) { const [cloth, hair] = pipMaterials(h).map(m => c.use(m)), [G, H] = cached('pippic:' + quality, () => pipGeo(defs, q)), lead = skinned(G, rig, cloth), wig = skinnedShare(H, lead, hair); wig.castShadow = true; c.body.add(lead, wig); }
  else { const mat = c.use(bodyMaterial({ side: THREE.DoubleSide, rim: h.rim, rimAmt: h.rimAmt ?? 0.5, softSkin: 1 })); c.body.add(skinned(cached(`p:${kind}:${variant}:${quality}`, () => { const b = new Builder(defs); head(b, h, q); WARDROBE[kind](b, h, q); flashlight(b); return b.build(); }), rig, mat)); }
  const hb = rig.by.head, dy = HC - rig.rest.head.y, face = new Face({ h, lid: h.skin, drawFn: h.draw || drawFace }, cached('pface' + kind + (pics ? 'pic' : ''), () => facePatch(h.front || ((x, y) => frontZ(x, y, h)), FACE_W, FY0, FY1, 0.0065)), { rough: h.china ? 0.35 : 0.7 });
  face.mesh.position.set(0, dy, 0); hb.add(face.mesh); c.faces.push(face); c.use(face.material); c.body.scale.setScalar(scale);
  c.anchor('head', hb, 0, dy, 0); c.anchor('face', hb, 0, dy, -RZ); c.anchor('ankle', rig.by.ftR, 0, 0.03, 0); c.anchor('ankleL', rig.by.ftL, 0, 0.03, 0); c.anchor('torch', rig.by.torch, 0, -0.14, 0); c.anchor('hand', rig.by.haR, 0, -0.06, -0.01); c.anchor('chest', rig.by.chest);
  if (h.glow) { const g = halo(...h.glow); g.position.y = 0.95; c.body.add(g); c.own.push(g.material); }
  const P = new Poser(rig, 16), legs = legOf(P), steps = !h.china && !(h.skirt < 0.3); /* a foot that is put down stays where it is put (not under a floor-length gown) */ c.poser = P; c.rig = rig; attachHats(c, hb, dy + (h.hatY ?? 0), h.hat ?? 0.86, 1.14);
  let lid = 0.1, sway = 0, sv = 0, lastYaw = 0, zz = null;
  c.update = (dt, s = {}) => {
    dt = Math.min(dt, 0.1); c.place(dt, s); if (h.float) c.body.position.y = h.float + Math.sin(c.time * 1.7) * h.float * 0.4; let anim = s.emote || s.anim || 'idle'; if (s.mode === 'asleep') anim = 'asleep'; c.tick(anim, dt);
    const sp = s.speed ?? (anim === 'run' ? 4.2 : anim === 'walk' ? 2.2 : anim === 'sneak' ? 1 : 0), going = anim === 'walk' || anim === 'run' || anim === 'sneak'; if (steps && going) FLOW.slope = FLOW.lean = FLOW.push = FLOW.dip = 0; const stride = steps && going ? strideOf(anim, sp / scale, legs) : h.china ? 0.82 : anim === 'run' ? 2.1 : anim === 'sneak' ? 0.95 : 1.4;
    if (going || anim === 'peek' || anim === 'carry' || anim === 'carried') c.phase += dt * clamp(sp, 0.6, 6) / stride * TAU / scale;
    c.danceVariant = s.dance ?? (variant + Math.floor(c.animT / 7)) % 4; c.light(s, dt);
    zz = sleepers(c, anim === 'asleep', zz, scale);
    const d = dt; // every frame. A held pose looked hand-made on paper and broken on a phone
    P.begin(); pose(c, P, anim, c.time, c.animT, s); if (h.big) P.scale('head', h.big); if (h.skirt && !steps && going) for (const n of ['thL', 'thR', 'knL', 'knR']) P.t[P.i(n)] *= h.skirt;
    const hi = P.i('hips'); P.t[hi + 3] *= 1.16; P.t[hi + 4] *= 1.2; P.t[hi + 5] *= 1.16; if (steps && going) { for (const n of LEGS) { const i = P.i(n); P.t.fill(0, i, i + 6); } go(P, c.phase, anim, clamp(sp, 0.6, 6) / scale, h.skirt ? HEM : undefined); if (h.skirt) { const i = P.i('coat'); P.t[i] = 0.62 * Math.max(P.t[P.i('thL')], P.t[P.i('thR')]); P.scale('coat', 1.1); } /* the leading knee takes the cloth along */ } // small steps under a long hem; longer legs than the first cast
    const up = s.torch && ['idle', 'walk', 'run', 'sneak', 'jump', 'fall', 'land'].includes(anim);
    if (up) { clearArm(P, 'R'); armPose(P, 'R', 0.4 + (s.pitch || 0) * 0.8 + (anim === 'run' ? Math.sin(c.phase) * 0.18 : 0) + (anim === 'sneak' ? 0.35 : 0), -0.05, 0.1, 1.15, 0); }
    P.scale('torch', s.torch && anim !== 'asleep' ? 1 : 0.001); const ears = (s.headphones ?? at) === 'ears'; for (const n of ['phones', 'cord']) { P.scale(n + 'Ears', ears ? 1 : 0.001); P.scale(n + 'Neck', ears ? 0.001 : 1); }
    if (anim === 'idle') { P.rot('head', 0.02, 0, 0.05 + 0.03 * Math.sin(Math.floor(c.time * 0.37) * 2.1)); P.rot('spine', 0.03); } // never quite straight on its peg
    let ex = 0, ey = 0; if (!['asleep', 'ragdoll', 'dragged', 'wakeGasp', 'brace'].includes(anim)) { const la = c.lookAngles(s, HC * scale); if (la) { const y = clamp(la[0], -1.2, 1.2), p = clamp(la[1], -0.6, 0.6); P.rot('neck', p * 0.3, y * 0.3, 0); P.rot('head', p * 0.5, y * 0.55, 0); ex = clamp(-la[0] * 0.8, -1, 1); ey = clamp(la[1] * 1.6, -1, 1); } else if (s.pitch) { P.rot('neck', clamp(s.pitch, -0.8, 0.8) * 0.25); P.rot('head', clamp(s.pitch, -0.8, 0.8) * 0.4); } }
    if (s.emoteHead) P.rot('head', ...s.emoteHead);
    // face: painted mouth and brows, glass eyes, leather lids
    const expr = autoFace[anim] || (s.scared ? 'scared' : 'neutral'), talk = anim === 'scream' || anim === 'dragged' ? 1 : anim === 'wakeGasp' && c.animT > 0.3 && c.animT < 2.2 ? 0.8 : s.talk || 0; face.update(d, expr, talk, ex, ey); if (face.forced === 'scare') face.forced = 'scared';
    const now = face.forced || expr, rest = h.lids?.[now] ?? LIDS[now] ?? 0.1, shut = h.china ? rest : face.blink > 0 ? 1 : rest; lid += (Math.min(1, shut + (now === 'asleep' || !h.china && face.blink > 0 ? 0 : h.lid ?? 0)) - lid) * (1 - Math.exp(-d * (face.blink > 0 ? 60 : 22)));
    for (const [S, k] of [['L', -1], ['R', 1]]) { P.rot('eye' + S, face.ly * 0.42, -face.lx * 0.5 + k * 0.03, 0); P.rot('lid' + S, -lid * 1.05 + (now === 'neutral' ? k * 0.05 : 0), 0, now === 'sad' || now === 'scared' || now === 'brave' ? k * -0.12 : now === 'grit' ? k * 0.2 : 0); }
    const turn = Math.atan2(Math.sin(c.yaw - lastYaw), Math.cos(c.yaw - lastYaw)); lastYaw = c.yaw; sv += (-sway * 60 - sv * 7) * d + turn * 2; sway = clamp(sway + sv * d, -0.4, 0.4); if (pics) { const i = P.i('head'), j = P.i('neck'), px = P.t[i] + P.t[j], pz = P.t[i + 2] + P.t[j + 2], run = sp * (anim === 'run' ? 0.07 : 0.05); P.rot('hairA', clamp(-px * 0.75 - run, -0.7, 0.25), -sway * 0.5, -pz * 0.75 + sway * 0.3 + 0.03 * Math.sin(c.time * 0.9)); P.rot('hairB', clamp(-px * 0.15 - run * 0.8, -0.4, 0.2) + 0.03 * Math.sin(c.time * 1.1 + 1), -sway * 0.7, sway * 0.35 + 0.04 * Math.sin(c.time * 0.7 + 2)); } // it hangs, whatever her head does, and follows late
    P.rot('cloth', -0.05 * sp * (anim === 'run' ? 1 : 0.4) + 0.12 * Math.abs(Math.sin(c.phase)) * (sp > 0.5 ? 1 : 0), 0, sway * 0.6);
    P.apply(d, (anim === 'dance' ? 'dance' + c.danceVariant : anim) + (up ? '+t' : ''));
  };
  c.update(0, {}); return c;
}
