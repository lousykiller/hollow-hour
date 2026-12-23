// ?fps : numbers for a screenshot from a real phone. Frame time is what the phone managed, "work" is our own code inside it.
export function createFps(render) {
  const el = document.createElement('div'); el.className = 'hh-fps'; document.body.append(el); let ms = [], work = [], t = 0, worst = 0;
  return (dt, mine) => {
    ms.push(dt * 1000); work.push(mine); worst = Math.max(worst, dt * 1000); if (ms.length > 120) { ms.shift(); work.shift(); }
    if ((t += dt) < 0.5) return; t = 0; const r = render(), s = r?.stats(), a = [...ms].sort((x, y) => x - y), avg = ms.reduce((x, y) => x + y, 0) / ms.length, w = work.reduce((x, y) => x + y, 0) / work.length, heap = performance.memory?.usedJSHeapSize, dpr = devicePixelRatio, cv = r?.renderer.domElement;
    el.textContent = `${(1000 / avg).toFixed(0)} fps  avg ${avg.toFixed(1)} ms  slow ${a[Math.floor(a.length * 0.95)].toFixed(0)} ms  worst ${worst.toFixed(0)} ms  work ${w.toFixed(1)} ms\n` + (s ? `${['low', 'medium', 'high'][s.tier]}  ${s.draws} draws  ${(s.triangles / 1000).toFixed(0)}k tris  ${s.memory.geometries} geo ${s.memory.textures} tex  ${heap ? (heap / 1048576).toFixed(0) + ' MB heap' : 'heap n/a'}\n` : '') + `${innerWidth}x${innerHeight} @${dpr}  canvas ${cv?.width}x${cv?.height}`; worst *= 0.7;
  };
}
