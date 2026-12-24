// Puts every loose thing where the state says it is, each frame, and keeps it inviting: a rare soft glint, and it leans up when you come near.
import * as THREE from 'three';
import { ANCHORS } from '../../../shared/anchors.js';
import { shared } from '../materials.js';
import { bend } from '../../style.js';
import { HIDES } from '../../../shared/props/items.js';

/** Models put fn(S, rec) here under their prop id; it runs each frame the thing can be seen. rec has room, x, y, z. */
export const ANIM = new Map();
const D = Math.PI / 180, FLAT = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, -90 * D, -90 * D, 'YXZ'));
// how a thing sits at a spot: y above the anchor's h, fwd out from the wall, side along it, yaw, tip; flat = books lie on their back; hero = floats, turning, with a warm light
const SPOT = { li_book_1: { y: 0.12, yaw: 32 }, li_book_2: { y: 0.12, yaw: 24 }, li_book_3: { y: 0.12, fwd: 0.2, yaw: 32 }, li_book_4: { y: 0.12, fwd: -0.05, yaw: 24 }, li_book_5: { y: 0.12, fwd: 0.12, yaw: 30 }, li_book_6: { flat: 1, yaw: 14, side: -0.08 }, li_book_7: { flat: 1, yaw: 20 }, li_book_8: { flat: 1, yaw: -25 }, li_book_9: { flat: 1, yaw: 12 }, od_songbook: { flat: 1, yaw: -12 },
  gh_flower: { y: 1.16, hero: 1 }, mz_sundial: { y: 1.1, hero: 1 }, ce_fuse_1: { yaw: 30 }, ce_fuse_2: { yaw: -40 }, ce_fuse_3: { yaw: 60 }, ce_fuse_5: { yaw: 200 }, pc_2: { yaw: 10 }, pc_6: { yaw: -12 }, pc_7: { yaw: -14 }, pc_8: { yaw: 18 }, pc_10: { yaw: 12 }, pc_12: { yaw: -10 }, pc_13: { yaw: 14 }, ce_fuse_6: { yaw: 25 }, ce_fuse_8: { yaw: 110 }, ce_fuse_9: { yaw: -30 }, k_welly: { y: -0.2, tip: -14 }, k_welly_in: { y: -0.2 }, gh_can: { yaw: 40 }, k_tag: { y: -0.06, yaw: 100 }, k_chalk: { y: -0.045 }, w_bucket: { y: -0.2 }, ki_duck: { y: -0.05 }, fo_giant_duck: { y: -1.2 },
  ki_bones: { yaw: 180 }, w_wig: { y: -0.14 }, ba_list: { yaw: 180, fwd: 0.25 }, ki_tray: { yaw: 180 }, nu_rocker: { y: -0.1 },
  ar_2: { y: -1.2 }, ar_3: { y: -1.2 }, ar_4: { y: -1.2 }, ar_5: { y: -1.2 }, di_seat_1: { y: 0.49 }, di_seat_2: { y: 0.49 }, di_seat_3: { y: 0.49 }, di_seat_4: { y: 0.49 }, ba_chair: { y: -0.08 }, od_honey: { side: 0.1 }, wh_doll_6: { yaw: 12 }, nu_doll_1: { yaw: -40 }, dk_3: { yaw: -45 }, dk_6: { yaw: -90 }, dk_7: { yaw: -90 }, dk_8: { yaw: 150 }, dk_9: { yaw: -60 }, dk_10: { yaw: 180 }, dk_11: { yaw: 90 }, dk_12: { yaw: 180 }, dk_13: { yaw: 90 }, dk_2: { yaw: 10 } };
const hash = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 9973; return h / 9973; };
// found ducks wait in a row on the upstairs bench, best view in the house
const BENCH = Array.from({ length: 8 }, (_, n) => ({ id: 'bench' + n, room: 'foyer', x: -0.78 + n * 0.223, y: 5.5, z: 15.52, ry: 0 }));

/** props = what buildProps made of ITEMS_PLACED. Returns updaters: one per room, but the work is done once a frame. */
export function runItems(props, rooms, index = {}) {
  const list = Object.values(props).map(p => ({ ...p, all: p.parts.all, holder: p.parts.all.parent, key: undefined, ph: hash(p.id), lift: 0 }));
  const _q = new THREE.Quaternion(), _p = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), _e = new THREE.Euler(0, 0, 0, 'YXZ');
  /** Anchor id where the thing is now, or null for nowhere. */
  function where(r, S) {
    const o = r.o, z = S.puz, none = !z.items;
    if (o.item) return none ? (o.never ? null : o.home) : S.items[o.item] || null;
    if (o.truth) { const c = z.case?.[o.truth]; return !c ? (none ? o.home : null) : c.done ? null : !c.truth ? r.at[0] : null; }
    if (o.wear) return z.wear?.[o.wear] ? null : o.home;
    if (o.duck) { const d = z.ducks; if (!d) return none ? o.duck : null; const n = d.got.indexOf(o.duck); if (n >= 0) { r.gone ??= S.snap ? -9 : S.t; r.seat = n; return S.t - r.gone < 0.7 ? o.duck : 'bench'; } r.gone = undefined; return d.at.includes(o.duck) ? o.duck : null; }
    if (o.big) return S.flags.big_duck ? o.home : null;
    if (o.cushion) { const c = z.cushion?.at ?? 'di_seat_3'; return c === 'bag' ? null : c; }
    if (o.armour) { const a = z.armour; return a && a.i === o.armour && a.st !== 'stand' ? HIDES[a.i] : null; }
    return null;
  }
  function place(r, a) {
    const q = SPOT[a.id] || {}, h = q.hero ? 0 : a.h ?? 0, ry = (a.ry || 0) * D, f = q.fwd || 0, s = q.side || 0;
    r.x = a.x - Math.sin(ry) * f + Math.cos(ry) * s; r.z = a.z - Math.cos(ry) * f - Math.sin(ry) * s; r.y = a.y + h + (q.y || 0); r.hero = q.hero; r.flat = r.type === 'it_book' && q.flat;
    _e.set((q.tip || 0) * D, ry + (q.yaw || 0) * D, 0); _q.setFromEuler(_e); r.holder.matrix.compose(_p.set(r.x, r.y, r.z), _q, _s); r.holder.dirty = r.all.dirty = true;
    r.all.rotation.set(0, 0, 0); r.all.position.set(0, 0, 0); if (r.flat) { r.all.quaternion.copy(FLAT); _p.set(0, 0.15, 0.107).applyQuaternion(FLAT); r.all.position.set(-_p.x, 0.034 - _p.y, -_p.z); } r.base = r.all.position.y;
  }
  let last = -1;
  const run = S => {
    if (S.t === last && !S.snap) return; last = S.t;
    for (const r of list) {
      const w = where(r, S), here = w && r.at.includes(w), key = here ? w === 'bench' ? w + r.seat : w : null;
      if (key !== r.key) {
        if (r.key && !w && !S.snap && r.all.shown && !r.o.armour) for (let i = 0; i < 7; i++) S.emit(r.x, r.y + 0.1, r.z, { vx: Math.sin(i * 0.9) * 0.35, vz: Math.cos(i * 0.9) * 0.35, vy: 0.5, life: 0.7, size: 0.06, grow: 0.02, alpha: 0.5, color: [0.95, 0.9, 0.76] }); // taken: a puff of old dust
        r.key = key; r.all.visible = !!here; if (here) place(r, w === 'bench' ? BENCH[r.seat] : ANCHORS[w]);
      }
      if (!here || !(r.all.shown || S.snap || r.o.armour)) continue;
      ANIM.get(r.id)?.(S, r);
      const n = r.all, me = S.me, d = me ? Math.hypot(me.x - r.x, me.z - r.z) + Math.max(0, Math.abs((me.y ?? r.y) + 1 - r.y) - 1.2) : 99;
      if (r.o.armour) { // caught out: it hops sideways, clattering, and is gone
        r.t0 = S.puz.armour.st === 'flee' ? r.t0 ?? S.t : undefined; const k = r.t0 === undefined ? 0 : S.t - r.t0; n.position.x = Math.max(0, k - 0.5) * 1.6; n.position.y = k ? Math.abs(Math.sin(k * 9)) * 0.12 : 0; n.rotation.z = k ? Math.sin(k * 18) * 0.09 : 0; n.visible = k < 2.2; continue; }
      if (r.o.duck) {
        if (r.gone === undefined) { n.scale.setScalar(1); n.position.y = r.o.duck === 'dk_14' ? Math.sin(S.t * 1.3) * 0.012 : 0; }
        else if (w === r.o.duck) { const k = Math.max(0, S.t - r.gone), q = Math.sin(Math.min(1, k / 0.35) * Math.PI) * 0.5; if (k < 0.35) n.scale.set(1 + q * 0.5, 1 - q, 1 + q * 0.5); else n.scale.setScalar(Math.max(0.01, 1 - (k - 0.35) / 0.3)); }
        else { n.scale.setScalar(1); const t = me ? Math.atan2(-(me.x - r.x), -(me.z - r.z)) : 0; let q = t - n.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); n.rotation.y += q * Math.min(1, S.dt * 0.8); } // on the bench they all slowly turn to look at you
        continue; }
      if (!r.o.item && !r.o.truth) continue;
      const want = !r.hero && d < 1.9 ? 1 : 0; r.lift += (want - r.lift) * Math.min(1, S.dt * 5);
      if (r.hero) { n.position.y = 0.02 * Math.sin(S.t * 1.2); n.rotation.y = S.t * 0.7; S.hint(r.x, r.y + 0.55, r.z - 0.45, 0xffc890, 0.14, 2.4); }
      else if (r.flat) n.position.y = r.base + r.lift * 0.015;
      else { n.position.y = r.lift * (0.018 + 0.006 * Math.sin(S.t * 2.2)); n.rotation.x = r.type === 'it_card' ? 0 : -0.1 * r.lift; if (r.type === 'it_book') { n.rotation.x = 0.1 + 0.08 * r.lift; if (r.o.item.startsWith('joke_')) n.rotation.z = Math.sin(S.t * 38) * 0.012 * Math.max(0, Math.sin(S.t * 1.7 + r.ph * 9)); } } // joke books hum: a faint buzz against the shelf
      if (d < 11) { const g = Math.max(0, Math.sin(S.t * 1.05 + r.ph * 30)) ** 22, k = r.hero ? 0.35 : 0, b = shared.uRoomB.value[index[r.room]], p = [r.x + Math.sin(r.ph * 50) * 0.05, r.y + 0.13 + r.lift * 0.02, r.z], q = b ? bend(p, [b.x, b.y]) : [0, 0, 0]; S.glow(p[0] + q[0], p[1] + q[1], p[2] + q[2], 0.2 + g * 0.24, 0.05 + g * 0.75 + k, 0.04 + g * 0.62 + k * 0.7, 0.022 + g * 0.36 + k * 0.3); }
    }
  };
  return rooms.map(room => ({ room, x: 0, y: 0, z: 0, fn: run }));
}
