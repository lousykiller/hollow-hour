// The film in the workshop: where the sheet hangs, where the light comes from, and where your eyes go while you hold on to it. World metres.
export const SCREEN = { s: 1.3, w: 3.28, h: 2.6, y: 2.16, z: -12.46 }; // s: how much bigger than the toy theatre it was drawn as. y, z: the middle of the picture
export const MACHINE = { x: -1.6, z: -6.5, ry: 344 }; // beside the walk, so nobody has to look through it
export const LENS = [MACHINE.x + 0.143, 1.31, MACHINE.z - 0.5];
/** The film: first Pip and her toy, then the eight scenes that are called "For Pip". Seconds of each when everybody helps. filmAt(q): where the crank stands q of the way through "For Pip". */
export const TOY_S = 6.5, PIP_S = 26, FILM_S = TOY_S + PIP_S, filmAt = q => (TOY_S + PIP_S * q) / FILM_S;
const SEAT = [0.42, 1.78, -7.3], D = SCREEN.z - SEAT[2];
/** Where the eyes of whoever holds the crank or the sheet go: the whole picture and a little of the dark round it, on any shape of phone. */
export function filmSeat(aspect) {
  const tall = SCREEN.h / 0.74, wide = SCREEN.w / 0.94 / aspect;
  return { pos: SEAT, look: [0, SCREEN.y - (aspect < 1 ? 0.35 : 0.1), SCREEN.z], fov: Math.min(86, 2 * Math.atan(Math.max(tall, wide) / 2 / -D) * 180 / Math.PI) };
}
