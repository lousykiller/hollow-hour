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
