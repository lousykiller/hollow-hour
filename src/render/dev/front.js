// The menu stage on its own. window.at(mode, {t, pick, beat}) -> stats.  node tools/page.mjs src/render/dev/front.js .shots/front.png --eval "at('title')"
import { createRender } from '../index.js'; import { createActors } from '../actors.js'; import { createStage } from '../../front/stage.js'; import { createMenuScene } from '../../front/scene.js'; import { getWorld } from '../../sim/index.js';
const canvas = document.createElement('canvas'); canvas.style.cssText = 'width:100vw;height:100vh'; document.body.append(canvas);
const render = createRender(canvas, { quality: 2, world: getWorld(), only: ['yard', 'foyer'] }), actors = createActors(render), stage = createStage(); createMenuScene(render);
window.stage = stage; window.render_ = render;
window.at = (mode, { t = 1.2, pick, beat } = {}) => { stage.set(mode); stage.cut(); if (pick) stage.pick(pick); const step = dt => { const v = stage.view(dt, { w: innerWidth, h: innerHeight }); if (v.flash) render.flash(); actors.update(v, dt, render.camera, render.visibleRooms); render.update(v, dt); }; for (let i = 0; i < 3; i++) step(0.03); if (beat) stage.beat(beat); for (let i = 0; i < Math.round(t / 0.05); i++) step(0.05); return render.stats(); };
Promise.all([render.ready, actors.ready]).then(() => { window.READY = true; });
