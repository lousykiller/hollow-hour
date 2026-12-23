// THE LOOK: ink and puppet theatre. One shading function for rooms and characters, so everything belongs to the same hand. See docs/STYLE.md.
//   vec3 hhInk(vec3 lit, vec3 albedo, vec3 p, vec3 n, float ndv, float crawl)
// lit = the finished colour of the pixel; albedo = its unlit colour; p = a position that sticks to the surface (metres);
// n = normal in the same space as p; ndv = how much it faces the camera; crawl = 0 normally, up to 1 where time is wrong.
// Light is painted in soft steps. Half shadow is engraved with long ink lines, crossed where it is darker. Real darkness is solid ink with
// a few pale scratches, so a shape never quite disappears. No textures and no noise lookups: it runs on every pixel of a phone.
export const INK_UNIFORMS = { uInk: { value: 1 }, uInkTime: { value: 0 }, uInkPx: { value: 5.5 } };
/** Line spacing follows the drawing size, so a sharp phone screen gets the same picture as a small one. */
export const inkScale = height => { INK_UNIFORMS.uInkPx.value = Math.max(3.6, 5.4 * (height / 390) ** 0.8); };
export const INK_GLSL = /* glsl */`
  uniform float uInk, uInkTime, uInkPx;
  float hhCalm = 0.0; // set it before hhInk: 0 all the lines, 1 none. For pictures people should read and for big bare walls
  // engraved lines across direction dir, w = how much of each gap is ink. Two spacings cross-fade with distance so lines stay as dense on screen.
  float hhStroke(vec2 q, vec2 dir, float w, float crawl){
    float d = dot(q, dir), along = dot(q, vec2(-dir.y, dir.x));
    d += 0.011 * sin(along * 6.1 + d * 3.0) + 0.004 * sin(along * 21.0 - d * 9.0) + crawl * 0.012 * sin(along * 13.0 + floor(uInkTime * 8.0) * 2.4);
    float px = max(length(vec2(dFdx(d), dFdy(d))), 1e-5), lod = log2(1.0 / (px * uInkPx)), l0 = floor(lod), k = lod - l0, o = 0.0;
    for (int i = 0; i < 2; i++) {
      float f = exp2(l0 + float(i)), x = d * f, id = floor(x), e = abs(fract(x) - 0.5) * 2.0;
      float press = 0.62 + 0.5 * sin(along * (1.7 + mod(id, 3.0) * 0.9) + id * 2.1); // the hand presses, lifts, and starts again
      float ww = w * press, aa = px * f * 1.6;
      o = max(o, smoothstep(1.0 - ww - aa, 1.0 - ww + aa, e) * smoothstep(0.02, 0.10, ww) * (i == 0 ? 1.0 : smoothstep(0.45, 0.95, k)));
    }
    return o;
  }
  vec3 hhInk(vec3 lit, vec3 albedo, vec3 p, vec3 n, float ndv, float crawl){
    const vec3 L = vec3(0.299, 0.587, 0.114);
    float al = max(dot(albedo, L), 0.05), tone = dot(lit, L) / al;
    vec3 an = abs(n); vec2 q = an.y > max(an.x, an.z) * 1.05 ? p.xz : vec2(an.x > an.z ? p.z : p.x, p.y);
    float brush = sin(q.x * 31.0 + sin(q.y * 7.0) * 2.0) * sin(q.y * 11.0 + sin(q.x * 5.0) * 2.0);
    // paint: soft steps of light with a brushed edge
    float t = tone + brush * 0.05 * min(1.0, tone * 3.0), band = 0.05 + 0.13 * smoothstep(0.06, 0.12, t) + 0.22 * smoothstep(0.24, 0.33, t) + 0.35 * smoothstep(0.55, 0.70, t) + 0.55 * smoothstep(1.05, 1.35, t);
    vec3 c = lit * mix(1.0, clamp(band / max(tone, 0.04), 0.6, 1.5), 0.55);
    // ink: one set of lines in half shadow, a second across it where it is darker
    float half1 = 1.0 - smoothstep(0.10, 0.50, tone), half2 = 1.0 - smoothstep(0.05, 0.20, tone), deep = 1.0 - smoothstep(0.015, 0.085, tone);
    float s = half1 > 0.01 ? hhStroke(q, vec2(0.62, 0.785), 0.56 * half1, crawl) : 0.0;
    if (half2 > 0.02) s = max(s, hhStroke(q, vec2(-0.80, 0.60), 0.46 * half2, crawl) * 0.9);
    s *= 1.0 - hhCalm;
    c = mix(c, c * 0.16 + vec3(0.0006, 0.0008, 0.002), s * (0.9 - 0.4 * smoothstep(0.28, 0.6, al)) * (1.0 - deep * 0.85)); // pale walls take a lighter hand
    c += (albedo * 0.5 + vec3(0.05, 0.07, 0.13)) * (0.013 + 0.030 * s) * deep; // scratches of light in solid ink
    // silhouette: a dry pen line where a round form turns away
    float edge = 1.0 - smoothstep(0.08, 0.26, ndv + brush * 0.05); c = mix(c, c * 0.12, edge * 0.8 * smoothstep(0.05, 0.25, tone));
    return mix(lit, c, uInk);
  }
`;

/**
 * hhBend(p, base, amount): how far a point of the house leans. Nothing at the floor, more with height, so walls and doors still
 * stand where they block you. base: floor height of the room. Every house shader applies the same bend, so nothing comes apart.
 */
export const BEND = /* glsl */`
vec3 hhBend(vec3 p, vec2 room){
  float h = max(0.0, p.y - room.x), k = room.y * h * h / (h + 2.6);
  float x = sin(p.x * 0.31 + p.z * 0.17 + 1.3) + 0.45 * sin(p.x * 0.9 - p.z * 0.7) , z = sin(p.z * 0.29 - p.x * 0.13 + 4.1) + 0.45 * sin(p.z * 1.0 + p.x * 0.6);
  return vec3(x * k, k * 0.35 * sin(p.x * 0.55 + 0.7) * sin(p.z * 0.5), z * k);
}
`;
export function bend(p, room) { // the same in JavaScript, for sprites and lights that follow the house
  const h = Math.max(0, p[1] - room[0]), k = room[1] * h * h / (h + 2.6), s = Math.sin;
  return [(s(p[0] * 0.31 + p[2] * 0.17 + 1.3) + 0.45 * s(p[0] * 0.9 - p[2] * 0.7)) * k, k * 0.35 * s(p[0] * 0.55 + 0.7) * s(p[2] * 0.5), (s(p[2] * 0.29 - p[0] * 0.13 + 4.1) + 0.45 * s(p[2] + p[0] * 0.6)) * k];
}
