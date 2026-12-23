import * as THREE from 'three';
/** Cream clock face with roman numerals, shared by the Grand Clock and the facade. */
export function dialTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  const gr = g.createRadialGradient(256, 256, 20, 256, 256, 256); gr.addColorStop(0, '#efe2bd'); gr.addColorStop(0.75, '#d9c48e'); gr.addColorStop(1, '#8a6c3c');
  g.fillStyle = gr; g.fillRect(0, 0, 512, 512); g.translate(256, 256); g.strokeStyle = g.fillStyle = '#2a1c14';
  for (const [r, w] of [[244, 8], [226, 2], [168, 3], [72, 2]]) { g.lineWidth = w; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  g.font = 'bold 44px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'].forEach((t, i) => { g.save(); g.rotate(i / 12 * Math.PI * 2); g.fillText(t, 0, -195); g.restore(); });
  for (let i = 0; i < 60; i++) { g.save(); g.rotate(i / 60 * Math.PI * 2); g.fillRect(i % 5 ? -1 : -3, -240, i % 5 ? 2 : 6, 13); g.restore(); }
  for (let i = 0; i < 12; i++) { g.save(); g.rotate(i / 12 * Math.PI * 2); g.beginPath(); g.moveTo(0, -75); g.quadraticCurveTo(22, -120, 0, -162); g.quadraticCurveTo(-22, -120, 0, -75); g.lineWidth = 2; g.stroke(); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}
