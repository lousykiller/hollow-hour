// The dark, shared by every shader of the house. See sight.js for who sets these numbers.
//   uEye    where the player's own eyes are      uSee  x,y = metres where moonlight fades out for these eyes, z = how strong it is, w = moon behind clouds (0..1)
//   uPatch  how bright a moonlit patch stays beyond that distance
//   uGloom  xyz, radius: places where every light but a night-light dies (she is near)
//   uBuzz   three bulbs' worth of flicker, each room mixes them differently
//   uRoomD  0..1 per room: how much of all this applies (0 = morning, memories, the menu)
export const GLOOMS = 4;
export const darkV = rooms => /* glsl */`
uniform vec3 uEye; uniform vec4 uSee; uniform float uPatch; uniform vec4 uGloom[${GLOOMS}]; uniform vec3 uBuzz; uniform float uRoomD[${rooms}];
/** 1 = lights live here, 0 = they have died */
float hhGloom(vec3 p){ float g = 1.0;
  for (int i = 0; i < ${GLOOMS}; i++) { vec4 q = uGloom[i]; if (q.w > 0.05) { vec3 d = (p - q.xyz) * vec3(1.0, 1.7, 1.0); g = min(g, smoothstep(q.w * 0.55, q.w, length(d))); } }
  return g; }
/** electric light is not safety: some bulbs are dead, some buzz. Smooth over space, so it reads as pools and never as a seam. */
float hhBulb(vec3 p, int r){ float s = float(r) * 2.4, a = sin(p.x * 0.52 + s) * sin(p.z * 0.47 + s * 1.7), b = sin(p.x * 0.33 - p.z * 0.41 + s * 3.1);
  return mix(1.0, uBuzz.x, smoothstep(0.15, 0.55, a)) * mix(1.0, uBuzz.y, smoothstep(0.15, 0.55, -a)) * mix(1.0, 0.12, smoothstep(0.30, 0.65, b)); }
`;
