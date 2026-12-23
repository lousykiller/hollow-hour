// Common instance plumbing: root transform, per-instance light uniforms, anchors, disposal.
import * as THREE from 'three';
import { clamp, V } from './core.js';

const _v = new THREE.Vector3();
export class Character {
  constructor(height) {
    this.root = new THREE.Group(); this.body = new THREE.Group(); this.root.add(this.body);
    this.height = height; this.materials = []; this.anchors = {}; this.faces = []; this.own = [];
    this.time = Math.random() * 20; this.animT = 0; this.lastKey = ''; this.placed = false; this.yaw = 0;
  }
  use(mat) { this.materials.push(mat); return mat; }
  anchor(name, parent, x = 0, y = 0, z = 0) { const o = new THREE.Object3D(); o.name = name; o.position.set(x, y, z); parent.add(o); return this.anchors[name] = o; }
  getAnchor(name) { return this.anchors[name] || null; }
  headWorld(target = new THREE.Vector3()) {
    const a = this.anchors.head; if (!a) return target.copy(this.root.position).setY(this.root.position.y + this.height);
    this.root.updateWorldMatrix(true, true); return a.getWorldPosition(target);
  }
  setFace(name) { for (const f of this.faces) f.forced = name && name !== 'auto' ? name : null; this.forcedFace = name; }
  place(dt, s) {
    this.time += dt;
    this.root.position.set(s.x || 0, s.y || 0, s.z || 0);
    const yaw = s.yaw || 0;
    if (!this.placed) { this.yaw = yaw; this.placed = true; }
    else this.yaw += Math.atan2(Math.sin(yaw - this.yaw), Math.cos(yaw - this.yaw)) * Math.min(1, dt * 18);
    this.root.rotation.y = this.yaw;
  }
  light(s, dt) {
    const lit = s.lit ?? 1;
    for (const m of this.materials) {
      const u = m.userData.u; u.uLit.value = lit; u.uTime.value = this.time;
      if (s.tint !== undefined) u.uTint.value.set(s.tint);
    }
  }
  tick(key, dt) { if (key !== this.lastKey) { this.lastKey = key; this.animT = 0; } else this.animT += dt; }
  // direction to s.look in this character's frame: [yaw, pitch]
  lookAngles(s, eyeY) {
    if (!s.look) return null;
    const dx = s.look.x - (s.x || 0), dz = s.look.z - (s.z || 0), dy = s.look.y - (s.y || 0) - eyeY;
    let a = Math.atan2(-dx, -dz) - this.yaw; a = Math.atan2(Math.sin(a), Math.cos(a));
    return [a, Math.atan2(dy, Math.hypot(dx, dz))];
  }
  dispose() {
    this.root.removeFromParent();
    for (const f of this.faces) f.dispose();
    for (const m of this.materials) m.dispose();
    for (const o of this.own) o.dispose?.();
  }
}
// Everybody moves on every frame (playtest, December 23: held poses read as a broken frame rate). The puppet is in the making, not in the motion.
const noise1 = (n, a, b) => { const x = Math.sin(n * 127.1 + a * 311.7 + b * 74.7) * 43758.5453; return x - Math.floor(x); };
/** an easing factor that was tuned for eight poses a second, for a step of h seconds */
export const ease = (k, h) => 1 - (1 - k) ** (h * 8);
/** 0..1, wandering smoothly: a new target for every whole number of u */
export const wob = (u, a = 0, b = 0) => { const i = Math.floor(u), f = u - i, s = f * f * (3 - 2 * f); return noise1(i, a, b) * (1 - s) + noise1(i + 1, a, b) * s; };
/** 0..1, almost always 0: now and then, for one whole number of u, it swells and goes again. rare = share of quiet beats */
export const twitch = (u, rare, a = 0, b = 0) => { const i = Math.floor(u); return noise1(i, a, b) > rare ? Math.sin((u - i) * Math.PI) ** 2 : 0; };
