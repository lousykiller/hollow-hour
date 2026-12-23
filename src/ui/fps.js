// ?fps : numbers for a screenshot from a real phone. Frame time is what the phone managed, "work" is our own code inside it. Tap it to fold it away.
export function createFps(render, boot = {}) {
  const el = document.createElement('div'), t0 = performance.now(); el.className = 'hh-fps'; document.body.append(el); let ms = [], work = [], t = 0, worst = 0, froze = 0, small = false; el.addEventListener('pointerdown', e => { e.stopPropagation(); small = !small; t = 1; });
  return (dt, mine) => {
    const f = dt * 1000; if (document.hidden) return; if (!render()) froze = Math.max(froze, f); else { ms.push(f); work.push(mine); worst = Math.max(worst, f); if (ms.length > 120) { ms.shift(); work.shift(); } }
    if ((t += dt) < 0.5) return; t = 0; const r = render(); if (!r) { el.textContent = `loading ${((performance.now() - t0) / 1000).toFixed(0)}s`; return; }
    const s = r.stats(), a = [...ms].sort((x, y) => x - y), mean = L => L.reduce((x, y) => x + y, 0) / L.length, avg = mean(ms), heap = performance.memory?.usedJSHeapSize, cv = r.renderer.domElement, sec = (k, j) => ((boot[k] - (boot[j] || 0)) / 1000).toFixed(1);
    el.textContent = `${(1000 / avg).toFixed(0)} fps` + (small ? '' : `  slow ${a[Math.floor(a.length * 0.95)].toFixed(0)}  worst ${worst.toFixed(0)}  work ${mean(work).toFixed(1)} ms\n${['low', 'medium', 'high'][s.tier]}  ${s.draws} draws  ${(s.triangles / 1000).toFixed(0)}k tris  ${cv.width}x${cv.height}\nload ${sec('first')}s = ${sec('house')}+${sec('light', 'house')}+${sec('shaders', 'light')}+${sec('people', 'shaders')}+${sec('first', 'people')}  froze ${froze.toFixed(0)} ms` + (heap ? `  ${(heap / 1048576).toFixed(0)} MB` : '')); worst *= 0.7;
  };
}
