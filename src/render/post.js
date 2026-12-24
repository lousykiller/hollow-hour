// Final pass: filmic grade, vignette, grain, edge chroma, fear pulse, sleep blur, dawn warmth; bloom on top tier.
import * as THREE from 'three';
import { shared } from './world/materials.js';
import { INK_UNIFORMS } from './style.js';

const VS = `varying vec2 vU; void main(){ vU = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }`;
export function createPost(renderer) {
  const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3));
  const cam = new THREE.Camera(), scene = new THREE.Scene(), quad = new THREE.Mesh(tri); quad.frustumCulled = false; scene.add(quad);
  const rt = (w, h, o) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, depthBuffer: false, ...o });
  const mk = (uniforms, fs, extra) => new THREE.ShaderMaterial({ uniforms, vertexShader: VS, fragmentShader: fs, depthTest: false, depthWrite: false, ...extra });
  const bright = mk({ t: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 px; varying vec2 vU;
    void main(){ vec3 c = (texture2D(t, vU + px * vec2(-1,-1)).rgb + texture2D(t, vU + px * vec2(1,-1)).rgb + texture2D(t, vU + px * vec2(-1,1)).rgb + texture2D(t, vU + px).rgb) * 0.25;
      float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(min(c * smoothstep(0.75, 1.9, l), vec3(5.0)), 1.0); }`);
  const down = mk({ t: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 px; varying vec2 vU;
    void main(){ gl_FragColor = (texture2D(t, vU + px * vec2(-1,-1)) + texture2D(t, vU + px * vec2(1,-1)) + texture2D(t, vU + px * vec2(-1,1)) + texture2D(t, vU + px)) * 0.25; }`);
  const up = mk({ t: { value: null }, px: { value: new THREE.Vector2() } }, `uniform sampler2D t; uniform vec2 px; varying vec2 vU;
    void main(){ vec3 c = texture2D(t, vU).rgb * 4.0; for (int i = 0; i < 4; i++) { vec2 o = vec2(i < 2 ? -1.0 : 1.0, mod(float(i), 2.0) < 0.5 ? -1.0 : 1.0); c += texture2D(t, vU + o * px).rgb * 2.0; }
      gl_FragColor = vec4(c / 12.0, 1.0); }`, { blending: THREE.AdditiveBlending, transparent: true });
  const fin = mk({ t: { value: null }, bloom: { value: null }, uBloom: { value: 0 }, uTime: shared.uTime, uFear: { value: 0 }, uSleep: { value: 0 }, uDawn: { value: 0 }, uFade: { value: 0 }, uExposure: { value: 1.35 }, uRes: { value: new THREE.Vector2() }, tDepth: { value: null }, uLine: { value: 0 }, uScratch: { value: new THREE.Vector2(0, 8) }, uNF: { value: new THREE.Vector2(0.05, 100) }, uInkPx: INK_UNIFORMS.uInkPx },
    `uniform sampler2D t; uniform highp sampler2D tDepth; uniform float uLine; uniform vec2 uScratch; uniform vec2 uNF; uniform float uInkPx;
    float iz(vec2 p){ float d = texture2D(tDepth, p).r; return (uNF.y - d * (uNF.y - uNF.x)) / (uNF.x * uNF.y); } // 1 / distance: flat surfaces are straight lines in it
    uniform sampler2D bloom; uniform float uBloom; uniform float uTime; uniform float uFear; uniform float uSleep; uniform float uDawn; uniform float uFade; uniform float uExposure; uniform vec2 uRes; varying vec2 vU;
    vec3 aces(vec3 x){ return clamp((x * (2.51 * x + 0.03)) / (x * (2.43 * x + 0.59) + 0.14), 0.0, 1.0); }
    void main(){
      vec2 q = vU - 0.5; float r2 = dot(q, q);
      float beat = pow(max(0.0, sin(uTime * 7.5)), 6.0) + 0.6 * pow(max(0.0, sin(uTime * 7.5 - 1.1)), 8.0);
      vec2 uv = 0.5 + q * (1.0 - uFear * beat * 0.025);
      vec2 ca = q * r2 * (0.004 + uFear * 0.04);
      vec3 c = vec3(texture2D(t, uv - ca).r, texture2D(t, uv).g, texture2D(t, uv + ca).b);
      if (uSleep > 0.01) { vec3 b = vec3(0.0); float rad = uSleep * (0.012 + 0.006 * sin(uTime * 1.6));
        for (int i = 0; i < 8; i++) { float a = float(i) * 0.785; b += texture2D(t, uv + vec2(cos(a), sin(a) * uRes.x / uRes.y) * rad).rgb; } c = mix(c, b / 8.0, min(1.0, uSleep * 1.4)); }
      if (uLine > 0.0) { // pen line round every shape: where 1 / distance bends or breaks. Not round the ghost by the lamp, who marks the alpha (characters/host.js)
        vec2 w = (0.72 + 0.2 * sin(uv.x * 61.0 + sin(uv.y * 47.0) * 2.0)) * uInkPx * 0.26 / uRes; float m = iz(uv), a = iz(uv + vec2(w.x, 0.0)), b = iz(uv - vec2(w.x, 0.0)), u = iz(uv + vec2(0.0, w.y)), v = iz(uv - vec2(0.0, w.y));
        float bend = max(abs(a + b - 2.0 * m), abs(u + v - 2.0 * m)) / m, far = smoothstep(0.03, 0.09, m);
        float pen = uLine * far * smoothstep(0.012, 0.05, bend) * (1.0 - smoothstep(12.0, 30.0, texture2D(t, uv).a)), was = dot(c, vec3(0.3, 0.6, 0.1)); c *= 1.0 - pen * 0.88;
        // scratchboard: in solid dark the same line is scratched out pale, so a door frame, a banister or somebody standing there can just be made out
        float gone = 1.0 - smoothstep(0.015, 0.09, was), edge = smoothstep(0.02, 0.055, bend), hand = 0.8 + 0.2 * sin(uv.x * 43.0 + sin(uv.y * 29.0) * 3.0);
        c += vec3(0.022, 0.037, 0.068) * uScratch.x * uLine * far * edge * gone * hand * smoothstep(1.0 / uScratch.y, 2.6 / uScratch.y, m); }
      c += texture2D(bloom, uv).rgb * uBloom;
      c = aces(c * uExposure);
      float l = dot(c, vec3(0.2126, 0.7152, 0.0722));
      c = mix(vec3(l), c, 1.08 - uSleep * 0.6 - uFear * 0.25);
      c += vec3(-0.004, 0.002, 0.012) * (1.0 - l) * (1.0 - uDawn) + vec3(0.02, 0.006, -0.012) * l;
      c = mix(c, c * vec3(1.10, 1.02, 0.94) + vec3(0.022, 0.013, 0.006), uDawn);
      c = pow(max(c, 0.0), vec3(1.0 / 2.2));
      c = mix(c, c * c * (3.0 - 2.0 * c), 0.18);
      float vig = smoothstep(0.85, 0.2, length(q * vec2(1.0, 0.92)));
      c *= mix(0.62, 1.0, vig);
      c = mix(c, vec3(0.22, 0.0, 0.02), uFear * (0.35 + 0.45 * beat) * smoothstep(0.08, 0.45, r2));
      c *= 1.0 - uSleep * (0.25 + 0.55 * smoothstep(0.02, 0.35, r2));
      c += vec3(0.02, 0.03, 0.09) * uSleep;
      float g = fract(sin(dot(gl_FragCoord.xy + fract(uTime) * 91.7, vec2(12.9898, 78.233))) * 43758.5453);
      c += (g - 0.5) * 0.01; // just enough to hide bands in the dark: more than this reads as a grainy picture on a phone
      gl_FragColor = vec4(c * (1.0 - uFade), 1.0); }`);
  let main = null, levels = [], msaa = 0, glow = 1, useBloom = false, W = 1, H = 1;
  const pass = (mat, target) => { quad.material = mat; renderer.setRenderTarget(target); renderer.render(scene, cam); };
  return {
    uniforms: fin.uniforms, set glow(x) { glow = x; }, aim() { renderer.setRenderTarget(main); },
    setSize(w, h, tier) {
      W = w; H = h; useBloom = tier >= 2; const s = tier >= 2 ? 4 : 2; // smooth edges cost a phone almost nothing
      if (!main || s !== msaa || !!main.depthTexture !== (tier >= 1)) { main?.dispose(); msaa = s; main = rt(w, h, { depthBuffer: true, samples: s, ...(tier >= 1 ? { depthTexture: new THREE.DepthTexture(w, h, THREE.UnsignedIntType) } : {}) }); } else main.setSize(w, h);
      fin.uniforms.tDepth.value = main.depthTexture || null; fin.uniforms.uLine.value = main.depthTexture ? 1 : 0;
      levels.forEach(l => l.dispose()); levels = [];
      if (useBloom) for (let i = 1; i <= 4; i++) levels.push(rt(Math.max(2, w >> i), Math.max(2, h >> i)));
      fin.uniforms.uRes.value.set(w, h);
    },
    render(world, camera) {
      fin.uniforms.uNF.value.set(camera.near, camera.far); renderer.setRenderTarget(main); renderer.render(world, camera);
      if (useBloom) {
        bright.uniforms.t.value = main.texture; bright.uniforms.px.value.set(1 / W, 1 / H); pass(bright, levels[0]);
        for (let i = 1; i < levels.length; i++) { down.uniforms.t.value = levels[i - 1].texture; down.uniforms.px.value.set(1 / levels[i - 1].width, 1 / levels[i - 1].height); pass(down, levels[i]); }
        renderer.autoClear = false;
        for (let i = levels.length - 1; i > 0; i--) { up.uniforms.t.value = levels[i].texture; up.uniforms.px.value.set(1 / levels[i].width, 1 / levels[i].height); pass(up, levels[i - 1]); }
        renderer.autoClear = true;
        fin.uniforms.bloom.value = levels[0].texture; fin.uniforms.uBloom.value = 0.32 * glow;
      } else fin.uniforms.uBloom.value = 0;
      fin.uniforms.t.value = main.texture; pass(fin, null);
    },
    bytes() { return W * H * 8 * (msaa ? msaa + 1 : 1) + levels.reduce((a, l) => a + l.width * l.height * 8, 0); },
    dispose() { main?.dispose(); levels.forEach(l => l.dispose()); },
  };
}
