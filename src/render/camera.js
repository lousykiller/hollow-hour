// Third-person follow camera (Roblox feel) that never enters walls, floors or furniture.
import * as THREE from 'three';
import { ANCHORS } from '../shared/anchors.js';
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _up = new THREE.Vector3(0, 1, 0), _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _r = new THREE.Quaternion();
const T = 0.15, M = 0.16;

export function createRig(mapdata, mansion) {
  const { ROOMS, DOORS, RAMPS } = mapdata;
  const floorAt = (id, r, x, z) => {
    for (const rm of RAMPS) if (rm.room === id && x >= rm.b[0] && x <= rm.b[2]) {
      if (z >= rm.b[1] && z <= rm.b[3]) return rm.y0 + (rm.y1 - rm.y0) * (z - rm.b[1]) / (rm.b[3] - rm.b[1]);
      if (id === 'cellarstair') return z < rm.b[1] ? rm.y0 : rm.y1;
    }
    return r.low ?? r.y;
  };
  const doorOpen = d => d.kind === 'arch' || (mansion.doors[d.id]?.open ?? 0) > 0.6;
  function free(x, y, z) {
    let ok = false;
    for (const id in ROOMS) {
      const r = ROOMS[id], b = r.b;
      if (x < b[0] + T + M || x > b[2] - T - M || z < b[1] + T + M || z > b[3] - T - M) continue;
      if (y < floorAt(id, r, x, z) + 0.18 || y > r.y + r.h - 0.28) continue;
      const s = mansion.solids[id];
      if (s && s.some(q => x > q[0] - M && x < q[3] + M && y > q[1] - M && y < q[4] + M && z > q[2] - M && z < q[5] + M)) continue;
      ok = true; break;
    }
    if (ok) return true;
    for (const d of DOORS) {
      if (!doorOpen(d) || y < d.y + 0.15 || y > d.y + d.h - 0.2) continue;
      const along = d.axis === 'x' ? x - d.x : z - d.z, across = d.axis === 'x' ? z - d.z : x - d.x;
      if (Math.abs(along) < d.w / 2 - 0.14 && Math.abs(across) < T + M + 0.12) return true;
    }
    return false;
  }
  function march(a, dir, max) {
    let good = 0;
    for (let t = 0.06; t <= max + 1e-6; t += 0.07) { if (!free(a[0] + dir[0] * t, a[1] + dir[1] * t, a[2] + dir[2] * t)) break; good = t; }
    return good;
  }
  let sat = 0, chair = null, look = 0, lean = 0, tip = 0, aimK = 0, at = null, fpK = 0, step = 0, dist = 3.2, side = 0.45, sy = null, shakeA = 0, t = 0, px = 0, pz = 0, from = null, relT = 0, relD = 1, grabK = 0, grabT = 0, grabA = 0, duo = null;
  const AROUND = [0.55, -0.55, 0.95, -0.95, 1.4, -1.4, 1.85, -1.85]; // how far round from dead ahead the camera may stand to see who has you
  return {
    free, fade: 1, firstPerson: false, /** 0..1: how far your eyes have gone to the film. */ seat: 0,
    /** A cutscene owns the camera: view.shot is { pos:[x,y,z], look:[x,y,z], fov, roll? }. */
    film(camera, shot, me, dt, { reduceMotion = false } = {}) {
      t += dt; shakeA *= Math.exp(-dt * 3.5); const k = reduceMotion ? 0 : shakeA, [x, y, z] = shot.pos, dx = shot.look[0] - x, dy = shot.look[1] - y, dz = shot.look[2] - z;
      const yaw = Math.atan2(-dx, -dz), pitch = Math.atan2(dy, Math.hypot(dx, dz)); sy = null; this.firstPerson = false; this.fade = 1;
      camera.position.set(x + Math.sin(t * 47) * 0.03 * k, y + Math.sin(t * 61) * 0.03 * k, z); camera.rotation.set(pitch + Math.sin(t * 39) * 0.012 * k, yaw + Math.sin(t * 31) * 0.009 * k, (shot.roll || 0) + Math.sin(t * 27) * 0.012 * k, 'YXZ');
      if (camera.fov !== shot.fov) { camera.fov = shot.fov; camera.updateProjectionMatrix(); }
      return { yaw: me.torch ? me.yaw : yaw, pitch: me.torch ? me.pitch : pitch, forward: [dx, dy, dz] }; // the first flashlight follows `me`
    },
    /** The scene is over: drift from the last shot into the player's own view instead of cutting. */
    release(camera, secs = 1.1) { from = { p: camera.position.clone(), q: camera.quaternion.clone(), f: camera.fov }; relT = relD = secs; },
    shake(a) { shakeA = Math.min(1.5, shakeA + a); },
    update(camera, p, input, dt, { reduceMotion = false, snap = false, gentle = false, focus = null, hurry = false, seat = null, pair = null } = {}) {
      t += dt;
      // LOOK BEHIND: a fast glance over the shoulder; your feet keep going the way they were
      const own = input.aim?.own, y0 = input.yaw ?? p.yaw ?? 0, p0 = input.pitch ?? p.pitch ?? 0, ease = snap ? 1 : 1 - Math.exp(-dt * 16);
      if (own) { const d = own.yaw - y0 - look; look += Math.atan2(Math.sin(d), Math.cos(d)) * ease; } else look += ((input.back ? Math.PI * 0.96 : 0) - look) * ease; if (!own && Math.abs(look) < 0.006) look = 0; // or to what you are about to throw at
      tip += ((own ? own.pitch - p0 : 0) - tip) * ease; aimK += ((input.aim ? 1 : 0) - aimK) * (snap ? 1 : 1 - Math.exp(-dt * 10));
      let yaw = y0 + look, pitch = Math.max(-1.25, Math.min(1.25, p0 + tip));
      // leaning in to a puzzle: ease the eyes to the real thing in about a third of a second, and back; in a chase, back at once
      if (focus) at = focus; lean = !focus && hurry ? 0 : lean + ((focus ? 1 : 0) - lean) * (snap ? 1 : 1 - Math.exp(-dt * 9)); if (lean < 0.004) lean = 0;
      if (lean && at) { const dx = at.x - p.x, dy = at.y - (p.y + 1.5), dz = at.z - p.z, w = Math.atan2(-dx, -dz) - yaw; yaw += Math.atan2(Math.sin(w), Math.cos(w)) * lean; pitch += (Math.max(-1, Math.min(0.8, Math.atan2(dy, Math.max(0.35, Math.hypot(dx, dz))))) - pitch) * lean; }
      let zoom = input.zoom ?? 3.2; const out = (p.st === 'asleep' && !input.taking) || p.st === 'waking' || p.emote === 'dance' || !!p.dragged, fp = (zoom < 0.7 || p.st === 'hidden') && !out; // asleep, taken or dancing: step outside yourself
      if (zoom < 0.7 && out) zoom = 3.2; if (zoom > 2.2) zoom += (2.2 - zoom) * aimK; // over the shoulder to aim
      if (snap || sy === null || Math.hypot(p.x - px, p.z - pz) > 3 || Math.abs(p.y - sy) > 2) { sy = p.y; snap = true; }
      px = p.x; pz = p.z; sy += (p.y - sy) * Math.min(1, dt * 14);
      const fx = -Math.sin(yaw) * Math.cos(pitch), fy = Math.sin(pitch), fz = -Math.cos(yaw) * Math.cos(pitch), rx = Math.cos(yaw), rz = -Math.sin(yaw);
      let pos;
      if (fp) { pos = [p.x, sy + (input.taking ? input.taking : p.st === 'asleep' ? 0.4 : p.sneak ? 1.15 : 1.52), p.z]; dist = 0; this.fade = 0;
        const den = p.st === 'hidden' && ANCHORS[p.hide]; if (den) { const a = den.ry * Math.PI / 180, k = den.peep || 0; pos = [p.x - Math.sin(a) * k, sy + (den.eye || 1.52), p.z - Math.cos(a) * k]; } // hiding: eyes at the gap
        if (lean && at) { const dx = at.x - p.x, dz = at.z - p.z, d = Math.hypot(dx, dz) || 1, g = march(pos, [dx / d, 0, dz / d], Math.max(0, Math.min(0.7, d - 0.75))) * lean; pos[0] += dx / d * g; pos[2] += dz / d * g; pos[1] += Math.max(-0.35, Math.min(0.2, (at.y + 0.35 - pos[1]) * 0.5)) * lean; }
        // a small bob, in time with the feet; Gentle and Reduce motion hold it still
        const v = p.st === 'ok' ? Math.min(1, (p.speed || 0) / 5.6) : 0; step += dt * (5 + 7 * v); const b = reduceMotion || gentle ? 0 : v; pos[1] += Math.abs(Math.sin(step)) * 0.045 * b - 0.02 * b; pos[0] += rx * Math.sin(step) * 0.022 * b; pos[2] += rz * Math.sin(step) * 0.022 * b;
      }
      else {
        const head = [p.x, sy + (p.sneak ? 1.3 : 1.65), p.z];
        const wantSide = Math.min(0.8, zoom * 0.25) + 0.35 * aimK, s = march(head, [rx, 0, rz], wantSide);
        side = snap || s < side ? s : side + (s - side) * Math.min(1, dt * 4);
        const piv = [head[0] + rx * side, head[1], head[2] + rz * side];
        const back = [-fx, -fy + 0.0, -fz], allow = march(piv, back, zoom);
        dist = snap || allow < dist ? allow : dist + (allow - dist) * Math.min(1, dt * 3.5);
        pos = [piv[0] + back[0] * dist, piv[1] + back[1] * dist, piv[2] + back[2] * dist];
        this.fade = Math.max(0, Math.min(1, (dist - 0.45) / 0.8));
      }
      this.firstPerson = fp || this.fade < 0.05;
      shakeA *= Math.exp(-dt * 3.5);
      const k = reduceMotion ? 0 : shakeA;
      camera.position.set(pos[0] + Math.sin(t * 47) * 0.03 * k, pos[1] + Math.sin(t * 61) * 0.03 * k, pos[2]);
      camera.rotation.set(pitch + Math.sin(t * 39) * 0.012 * k, yaw + Math.sin(t * 31) * 0.009 * k, Math.sin(t * 27) * 0.012 * k, 'YXZ');
      fpK += ((fp ? 1 : 0) - fpK) * (snap ? 1 : 1 - Math.exp(-dt * 10)); if (Math.abs((fp ? 1 : 0) - fpK) < 0.01) fpK = fp ? 1 : 0;
      const fov = camera.aspect < 1 ? 78 + 6 * fpK : 62 + 13 * fpK;
      let f = fov - 7 * aimK;
      if (relT > 0 && from) { const u = 1 - (relT -= dt) / relD, k = u >= 1 ? 1 : u * u * (3 - 2 * u); f = from.f + (fov - from.f) * k; camera.position.lerpVectors(from.p, camera.position, k); camera.quaternion.slerpQuaternions(from.q, camera.quaternion.clone(), k); if (k < 0.995) { const far = Math.hypot(camera.position.x - p.x, camera.position.y - (sy ?? p.y) - 1.5, camera.position.z - p.z); this.fade = Math.max(this.fade, Math.min(1, Math.max(0, (far - 1.1) / 0.8))); if (far > 1.1) this.firstPerson = false; } }
      // holding on to the film: your eyes go to the best seat for as long as you hold, and come back when you let go or look behind you
      if (seat) chair = seat; sat = Math.max(0, Math.min(1, sat + (seat && !input.back ? dt / 1.5 : -dt / 0.9))); if (snap && !seat) sat = 0; this.seat = sat * sat * sat * (sat * (sat * 6 - 15) + 10);
      if (sat > 0 && chair) { const k = this.seat, x = camera.position.x, y = camera.position.y, z = camera.position.z; _q.copy(camera.quaternion); _m.lookAt(_a.set(...chair.pos), _b.set(...chair.look), _up); _r.setFromRotationMatrix(_m); camera.quaternion.slerpQuaternions(_q, _r, k); camera.position.set(x, y, z).lerp(_a, k); f += (chair.fov - f) * k;
        const far = Math.hypot(camera.position.x - p.x, camera.position.z - p.z); if (k > 0.3) { this.firstPerson = false; this.fade = Math.max(this.fade, Math.min(1, Math.max(0, (far - 0.5) / 0.6))); } }
      // THE GRAB: something has you from behind, and you cannot see it over your own shoulder. The camera swings round in front of you both, stays for the
      // first steps after you tear loose, and swings back behind you. It goes round you, never through you, and stands where the room leaves space for it.
      // The same while you haul a friend to their feet: you are bent over them with your back to the room, so the camera stands on the far side of you both and looks past you at what is coming.
      if (p.st === 'grabbed') duo = null; else if (pair) { const mx = (p.x + pair.x) / 2, mz = (p.z + pair.z) / 2; if (!duo) duo = { x: mx, z: mz, face: pair.foe ? Math.atan2(pair.foe.x - mx, pair.foe.z - mz) : y0 }; duo.x += (mx - duo.x) * Math.min(1, dt * 8); duo.z += (mz - duo.z) * Math.min(1, dt * 8); }
      { const has = p.st === 'grabbed' || !!pair && !input.back, q = duo || p, face = duo ? duo.face : p.face ?? y0, way = a => [-Math.sin(face + a), 0, -Math.cos(face + a)], low = duo ? 0.45 : 0, hd = [q.x, (sy ?? p.y) + ({ ivy: 1.28, sage: 1.42 }[p.char] || 1.5) - low * 0.2, q.z], tall = camera.aspect < 1, far = (tall ? 2.5 : 2) + (duo ? 0.7 : 0);
        if (has && !(grabT > 0)) { let best = -1; for (const a of AROUND) { const g = march(hd, way(a), far); if (g > best + 0.25) { best = g; grabA = a; } if (g > far - 0.15) break; } } grabT = has ? duo ? 0.15 : 0.45 : Math.max(0, grabT - dt);
        const on = has || (grabT > 0 && p.st === 'ok'); grabK = reduceMotion || snap ? (on ? 1 : 0) : Math.max(0, Math.min(1, grabK + (on ? dt / 0.28 : -dt / 0.42)));
        if (grabK <= 0 && !has) duo = null; if (grabK > 0) { const k = grabK * grabK * (3 - 2 * grabK), c = camera.position, dx = c.x - p.x, dz = c.z - p.z, r0 = Math.hypot(dx, dz), a0 = r0 > 0.15 ? Math.atan2(-dx, -dz) - face : Math.PI, back = Math.atan2(Math.sin(a0), Math.cos(a0)), s = Math.sign(grabA), turnBy = ((back - grabA) * s % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) * s, a = grabA + turnBy * (1 - k), d = way(a), R = r0 + (far - r0) * k, g = Math.min(R, Math.max(0.5, march(hd, d, R)));
          const y = c.y + (hd[1] + 0.12 - c.y) * k, bx = c.x + fx * 3, by = c.y + fy * 3, bz = c.z + fz * 3, w = way(Math.PI), ox = p.x + (q.x - p.x) * k, oz = p.z + (q.z - p.z) * k, aside = tall ? 0 : duo ? 0.8 : 0.62 /* the button has the right half of the glass, they get the left */; c.set(ox + d[0] * g, y, oz + d[2] * g); _b.set(bx + (ox + w[0] * 0.22 + d[2] * aside - bx) * k, by + (hd[1] - (tall ? 0.45 : 0.2) - low - by) * k, bz + (oz + w[2] * 0.22 - d[0] * aside - bz) * k); _m.lookAt(c, _b, _up); camera.quaternion.setFromRotationMatrix(_m); this.firstPerson = false; this.fade = Math.max(this.fade, Math.min(1, Math.max(0, (g - 0.45) / 0.6))); } }
      if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); }
      return { yaw, pitch, forward: [fx, fy, fz] };
    },
  };
}
