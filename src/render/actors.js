// Uses the characters thread's createActors when it is there; until then, a plain stand-in that draws whoever is in the state.
import * as CH from './characters/index.js';
export function createActors(render, { onSfx } = {}) {
  if (CH.createActors) return CH.createActors(render.scene, { quality: render.quality, render, onSfx });
  const live = new Map(), KIND = { waltzer: 'waltzer' };
  return {
    ready: Promise.resolve(), hazards: () => [], event() {}, playScare() {}, clear() { for (const c of live.values()) { render.scene.remove(c.root); c.dispose?.(); } live.clear(); },
    update(view, dt, camera, visible) {
      if (view.cine) { for (const c of live.values()) c.root.visible = false; return; } // a cutscene has its own cast
      const seen = new Set();
      for (const [g, set] of [['p', view.state.players], ['f', view.state.foes], ['n', view.state.npcs]]) for (const [id, e] of Object.entries(set || {})) {
        if (e.x === undefined || e.vis === 0 || e.st === 'away' || e.st === 'hidden') continue; const kind = g === 'p' ? e.char : KIND[e.kind] || e.kind || id, key = g + id + kind; seen.add(key);
        let c = live.get(key); if (!c) { try { c = CH.createCharacter(kind, { variant: e.variant || 0, quality: render.quality }); } catch { continue; } live.set(key, c); render.scene.add(c.root); }
        const me = g === 'p' && id === view.me; c.root.visible = me ? render.playerFade > 0.4 : !e.room || visible.has(e.room); if (!c.root.visible) continue;
        c.update(dt, { ...e, yaw: e.face ?? e.yaw, lit: 0.8 });
      }
      for (const [k, c] of live) if (!seen.has(k)) { render.scene.remove(c.root); c.dispose?.(); live.delete(k); }
    },
  };
}
