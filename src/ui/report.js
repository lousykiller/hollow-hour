// How the game runs on this phone, as text for Settings. It never shows anything on screen by itself.
// Frame time is what the phone managed, "work" is our own code inside it.
export function createReport(render, boot = {}, guard = {}) {
  const N = 240, ms = new Float32Array(N), work = new Float32Array(N); let n = 0, worst = 0, where = '', froze = 0, away = false;
  // coming back from another app gives one frame as long as the visit there: that is not the game standing still
  document.addEventListener('visibilitychange', () => { away = true; }); addEventListener('pageshow', () => { away = true; });
  const died = () => guard.died?.length ? ` This phone closed the game while: ${guard.died.join('; ')}. House now at light ${guard.light}.` : '';
  return {
    frame(dt, mine) { if (document.hidden || away) { away = false; return; } const f = dt * 1000; if (!render()) { froze = Math.max(froze, f); return; } ms[n % N] = f; work[n % N] = mine; n++; if (n > 5 && f > worst) { worst = f; where = guard.now?.() || ''; } },
    text() {
      const r = render(); if (!r || n < 10) return 'Still loading.' + died();
      const s = r.stats(), k = Math.min(n, N), a = [...ms.subarray(0, k)].sort((x, y) => x - y), mean = L => L.subarray(0, k).reduce((x, y) => x + y, 0) / k, cv = r.renderer.domElement, sec = (i, j) => ((boot[i] - (boot[j] || 0)) / 1000).toFixed(1);
      return `Version ${guard.build || '?'}. ${(1000 / mean(ms)).toFixed(0)} fps, slow frame ${a[Math.floor(k * 0.95)].toFixed(0)} ms, worst ${worst.toFixed(0)} ms${where && ` (${where})`}, work ${mean(work).toFixed(1)} ms. ${['Low', 'Medium', 'High'][s.tier]} picture ${cv.width}x${cv.height}, ${s.draws} draws, ${(s.triangles / 1000).toFixed(0)}k triangles. Loaded in ${sec('first')} s (${sec('house')}+${sec('light', 'house')}+${sec('shaders', 'light')}+${sec('people', 'shaders')}+${sec('first', 'people')}), longest stall ${froze.toFixed(0)} ms.${r.slim ? ` Compressed pictures on: ${r.slim.stats.n} done, ${r.slim.left} to go.` : ''}` + died();
    },
  };
}
