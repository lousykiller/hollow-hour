// THE LOOK: ink and puppet theatre. One shading function for rooms and characters, so everything belongs to the same hand.
//   vec3 hhInk(vec3 lit, vec3 albedo, vec3 p, vec3 n, float ndv, float crawl)
// lit = the finished colour of the pixel; albedo = its unlit colour; p = a position that sticks to the surface (metres);
// n = normal in the same space as p; ndv = how much it faces the camera; crawl = 0 normally, up to 1 where time is wrong.
// Lit areas are painted in soft bands with a dry-brush edge. Half shadow is engraved with ink lines that wrap the form, crossed where it
// is darker. In the dark the lines turn into pale scratches, like scratchboard, so a shape never disappears.
export const INK_UNIFORMS = { uInk: { value: 1 }, uInkTime: { value: 0 } };
export const INK_GLSL = /* glsl */`
  uniform float uInk, uInkTime;
  float hhH(vec3 p){ p = fract(p*0.3183099 + 0.1); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
  float hhV(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
    return mix(mix(mix(hhH(i),hhH(i+vec3(1,0,0)),f.x), mix(hhH(i+vec3(0,1,0)),hhH(i+vec3(1,1,0)),f.x), f.y),
               mix(mix(hhH(i+vec3(0,0,1)),hhH(i+vec3(1,0,1)),f.x), mix(hhH(i+vec3(0,1,1)),hhH(i+vec3(1,1,1)),f.x), f.y), f.z); }
  // engraved lines along coordinate c, always about PX pixels apart, w = how much of the gap is ink
  float hhLines(float c, float w, float PX){
    float fw = max(fwidth(c), 1e-5), l = log2(fw*PX), k = floor(l), t = smoothstep(0.25, 0.75, l-k);
    float a = exp2(k), b = a*2.0;
    float da = abs(fract(c/a)-0.5)*2.0, db = abs(fract(c/b)-0.5)*2.0;
    float aa = fw/a*2.2, ab = fw/b*2.2;
    return mix(smoothstep(1.0-w-aa, 1.0-w+aa, da), smoothstep(1.0-w-ab, 1.0-w+ab, db), t); }
  vec3 hhInk(vec3 lit, vec3 albedo, vec3 p, vec3 n, float ndv, float crawl){
    const vec3 L = vec3(0.299,0.587,0.114);
    float al = max(dot(albedo,L), 0.03), tone = dot(lit,L)/al;
    vec3 q = p + vec3(0.0, crawl*uInkTime*0.05, 0.0);
    float big = hhV(q*7.0), fine = hhV(q*vec3(46.0,17.0,46.0));
    float wob = (big-0.5)*0.05 + (fine-0.5)*0.006;
    // paint: three tones, edges broken by the brush
    float e = (fine-0.5)*0.16 + (big-0.5)*0.12, s = tone + e*0.55;
    float band = 0.16 + 0.24*smoothstep(0.17,0.23,s) + 0.30*smoothstep(0.42,0.52,s) + 0.36*smoothstep(0.80,0.98,s) + 0.5*smoothstep(1.5,2.1,s);
    vec3 c = lit*mix(1.0, clamp(band/max(tone,0.05), 0.55, 1.6), 0.62);
    c *= 0.90 + 0.20*fine; c = mix(c, c*vec3(1.05,0.98,0.90), big*0.6);
    // ink
    float d1 = 1.0 - smoothstep(0.26, 0.74, tone+e*0.3), d2 = 1.0 - smoothstep(0.12, 0.40, tone+e*0.3);
    vec3 an = abs(n);
    float c1 = q.y + (q.x*0.36 + q.z*0.28)*(0.4+0.6*(1.0-an.y)) + wob + an.y*q.x*0.9;
    float c2 = q.x*0.72 - q.y*0.62 + q.z*0.66 - wob;
    float brk = smoothstep(0.18, 0.42, hhV(q*vec3(23.0,31.0,23.0)));
    float ink = max(hhLines(c1, 0.10+0.42*d1, 5.5)*smoothstep(0.02,0.25,d1), hhLines(c2, 0.08+0.30*d2, 6.5)*smoothstep(0.05,0.35,d2))*mix(0.55,1.0,brk);
    float deep = 1.0 - smoothstep(0.05, 0.20, tone);           // where it is nearly black the ink becomes a scratch of light
    c = mix(c, vec3(0.016,0.018,0.036) + c*0.10, ink*0.80*(1.0-deep));
    c += (albedo*0.35 + vec3(0.10,0.14,0.24))*0.17*ink*deep;
    // the edge: ink on the lit side, broken like a dry pen
    float edge = 1.0 - smoothstep(0.10, 0.30, ndv + (fine-0.5)*0.22);
    c = mix(c, vec3(0.014,0.015,0.03), edge*0.85*smoothstep(0.10,0.35,tone));
    return mix(lit, c, uInk); }
`;
