// The four of them, in numbers. Each has a shape you can read as a black cut-out: Milo a scribble, Sage a lamp-post, Dex a wedge, Ivy a bell.
// M = where the joints are, in metres. H = the carved head. Everything else in this folder is built on these two.
export const KIDS = {
  // ---- MILO: a scribble. All neck, elbows and hair; stands like a question mark.
  milo: {
    M: { hip: 0.79, hipX: 0.062, knee: 0.43, ank: 0.088, spine: 0.88, chest: 0.985, neck: 1.135, head: 1.205, hc: 1.385, shX: 0.118, shY: 1.09, elX: 0.178, elY: 0.8, haX: 0.212, haY: 0.515, hand: 1.24, foot: 1.16, height: 1.62 },
    H: { rx: 0.147, ry: 0.186, rz: 0.166, W: [[-1, 0.5], [-0.62, 0.68], [-0.2, 0.93], [0.2, 1.03], [0.6, 1.08], [1, 1.06]], ex: 0.063, ey: 0.012, er: 0.05, brow: 1.1, socket: 1, cheek: 1.1, chin: 1.25, muzzle: 1, mouthY: -0.108, drop: 0.062, ear: 1.3, earOut: 0.62, nose: { len: 1.55, w: 0.92, h: 1.2, bend: 0.003 }, browY: 0.071, browW: 0.8, browR: 0.0085, lid: 0.04, lidUneven: 0.09 },
    skin: '#b9845e', hair: '#4d301d', eye: '#7a4520', blush: '#b0402f', under: '#7d5538', line: '#24140c', lip: '#6e2f28', top: '#d39a1c', pants: '#2a3044', shoe: '#8f2f28', rim: '#e0b060', hat: 0.86, hatY: 0.02, freckles: 1,
  },
  // ---- SAGE: a lamp-post. Tall, straight, a full moon of hair on top and two rings of light for eyes.
  sage: {
    M: { hip: 0.875, hipX: 0.066, knee: 0.47, ank: 0.095, spine: 0.975, chest: 1.09, neck: 1.265, head: 1.36, hc: 1.535, shX: 0.137, shY: 1.215, elX: 0.182, elY: 0.92, haX: 0.21, haY: 0.655, hand: 1.08, foot: 1.0, height: 1.8 },
    H: { rx: 0.131, ry: 0.187, rz: 0.155, W: [[-1, 0.56], [-0.62, 0.74], [-0.18, 1.04], [0.15, 1.02], [0.6, 0.98], [1, 0.95]], ex: 0.057, ey: 0.008, er: 0.044, brow: 0.7, socket: 0.85, cheek: 1.5, chin: 0.9, muzzle: 1.25, mouthY: -0.107, drop: 0.045, ear: 0.85, earOut: 0.3, nose: { len: 0.95, w: 1.35, h: 0.95, bend: 0 }, browY: 0.066, browW: 0.72, browR: 0.0068, lid: 0.1, lidUneven: 0 },
    skin: '#80503a', hair: '#4e332b', eye: '#8a5426', blush: '#8e3a30', under: '#573422', line: '#120a08', lip: '#6a2b2a', top: '#3f6d45', pants: '#46382f', shoe: '#5e2a20', shirt: '#dccfb2', rim: '#8fd0a0', hat: 0.74, hatY: 0.03,
  },
  // ---- DEX: a wedge. A lot of jacket, not much leg, and a wave of hair going in ahead of him.
  dex: {
    M: { hip: 0.72, hipX: 0.078, knee: 0.395, ank: 0.092, spine: 0.83, chest: 0.98, neck: 1.225, head: 1.302, hc: 1.497, shX: 0.222, shY: 1.165, elX: 0.312, elY: 0.89, haX: 0.348, haY: 0.63, hand: 1.36, foot: 1.22, height: 1.78 },
    H: { rx: 0.148, ry: 0.18, rz: 0.164, p: 2.2, neck: 0.074, W: [[-1, 0.88], [-0.62, 1.0], [-0.2, 1.0], [0.2, 0.97], [0.6, 0.92], [1, 0.86]], ex: 0.062, ey: 0.014, er: 0.051, brow: 1.9, socket: 1.15, cheek: 0.7, chin: 1.6, muzzle: 0.9, mouthY: -0.104, drop: 0.05, ear: 1.0, earOut: 0.42, nose: { len: 1.3, w: 1.3, h: 1.1, bend: 0.009 }, browY: 0.064, browW: 1.05, browR: 0.0125, lid: 0.04, lidUneven: 0.03, iris: 0.62 },
    skin: '#cf9470', hair: '#a4642c', eye: '#2f6c8c', blush: '#b8483c', under: '#93613f', line: '#4a2a14', lip: '#7a3830', top: '#96211f', pants: '#2c3346', shoe: '#ded4c0', bone: '#ddd2b8', rim: '#ff8a70', hat: 0.92, hatY: 0.03,
  },
  // ---- IVY: a bell. Small, still, swallowed by a jumper, looking at you with one and a half eyes.
  ivy: {
    M: { hip: 0.63, hipX: 0.058, knee: 0.36, ank: 0.1, spine: 0.725, chest: 0.845, neck: 1.015, head: 1.06, hc: 1.216, shX: 0.1, shY: 0.975, elX: 0.19, elY: 0.77, haX: 0.25, haY: 0.565, hand: 0.98, foot: 0.96, height: 1.51 },
    H: { rx: 0.161, ry: 0.16, rz: 0.153, W: [[-1, 0.5], [-0.62, 0.77], [-0.25, 1.0], [0.2, 1.03], [0.6, 1.0], [1, 1]], ex: 0.065, ey: -0.004, er: 0.055, brow: 0.35, socket: 0.8, cheek: 0.75, chin: 0.7, muzzle: 0.7, mouthY: -0.099, drop: 0.055, ear: 0.8, earOut: 0.3, nose: { len: 0.7, w: 0.8, h: 0.62, bend: 0 }, browY: 0.066, browW: 0.62, browR: 0.0062, lid: 0.08, lidUneven: 0 },
    skin: '#dcb08e', hair: '#34304c', eye: '#3b2733', blush: '#c0605a', under: '#a0765a', line: '#17121a', lip: '#8a3a44', top: '#6a45a8', pants: '#24222c', shoe: '#1f1c24', stripe: '#b9a9d8', teal: '#3f8f8a', rim: '#b08cff', hat: 0.98, hatY: 0.02,
  },
};
/** Wren is no player, but she is one of them: the same kind of real child, from her own file (tools/kids/four/wren.py). Without it she is drawn in code, see humans.js */
export const WREN = { M: {}, H: { lid: 0.02 }, skin: '#d9a487', hair: '#a8501f', top: '#e0ac1c', rim: '#ffcf70', hat: 1.12, hatY: 0.04 };
export const KID_KINDS = Object.keys(KIDS);
