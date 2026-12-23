// node tests/audio/run.mjs   (spectrogram contact sheets land in .shots/audio)
import { build } from 'esbuild'; import { mkdirSync, writeFileSync } from 'node:fs'; import { createRequire } from 'node:module'; import { execSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url); let pw; try { pw = require('playwright'); } catch { pw = require(execSync('npm root -g').toString().trim() + '/playwright'); }
const here = fileURLToPath(new URL('.', import.meta.url)), shots = here + '../../.shots/audio/';
mkdirSync(shots, { recursive: true });
const r = await build({ entryPoints: [here + 'harness.js'], bundle: true, format: 'iife', write: false, logLevel: 'error' });
const b = await pw.chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const p = await b.newPage(); const errors = [];
p.on('console', m => { if (m.type() === 'error' || m.type() === 'warning') errors.push(m.text()); }); p.on('pageerror', e => errors.push(e.stack));
await p.route('http://t.local/', q => q.fulfill({ contentType: 'text/html', body: '<!doctype html><meta charset=utf8><body></body>' }));
await p.goto('http://t.local/'); await p.addScriptTag({ content: r.outputFiles[0].text }); await p.waitForFunction('window.READY===true');
let fails = 0, checks = 0; const ok = (c, msg) => { checks++; if (!c) { fails++; console.log('FAIL', msg); } };
const ev = (fn, ...a) => p.evaluate(([f, args]) => window[f](...args), [fn, a]);
const sound = (name, m, minPeak = 0.02) => { ok(m.nan === 0, name + ' NaN'); ok(m.peak > minPeak, name + ' silent ' + m.peak); ok(m.peak < 0.999, name + ' clips ' + m.peak); ok(m.stats.errors === 0, name + ' render error ' + m.stats.lastError); };
const save = async n => writeFileSync(shots + n + '.png', Buffer.from(await p.evaluate('sheetPNG()'), 'base64'));
const K = await p.evaluate('keys');
const REQUIRED = 'step_wood step_stone step_carpet step_snow jump land torch_on torch_off torch_dead door_open door_creak door_slam door_locked unlock pickup place wrong solve hint ui_tap ui_open ui_back hold_tick wake asleep bark growl whine pet pot_clang pot_stomp charge_roar crash bell_small servant_bell plate soup fuse_in power_up valve steam crank projector book_pull bookcase chair_scrape piano_slam porcelain_step porcelain_crack giggle whisper breath hush_gasp hush_glide waltz_stop shadow_hiss shadow_burn clock_strike clock_unlock gear_grind hammer_slam hand_sweep lens_break thunder wind_gust window_tap glass sting_big sting_mid sting_soft heartbeat dawn_birds emote_dance emote_scream badge scare_hush scare_suet scare_nettle scare_latch scare_keeper drag body_thud door_pound door_buckle door_burst cleaver_throw cleaver_stick wood_splinter blanket gasp held_breath hum lights_pop floor_flip brass_punch vault stumble stamina_pant duck_squeak toilet_flush whoopee bowling_strike armour_shriek armour_clatter hold_music boing tada_bad portrait_ahem'.split(' ');
for (const k of REQUIRED) ok(K.SFX_KEYS.includes(k), 'missing sfx ' + k);
for (const k of 'title explore1 explore2 tension chase suet nettle waltz latch truth keeper1 keeper2 keeper3 keeper4 letgo dawn credits chase1 chase2 chase3 chase4'.split(' ')) ok(K.MUSIC_KEYS.includes(k), 'missing music ' + k);

const S = {};
await ev('newSheet', K.SFX_KEYS.length, 8, 170, 90);
for (const k of K.SFX_KEYS) { const m = S[k] = await ev('tSfx', k); sound(k, m); ok(m.end - m.start > 0.02 && m.end <= K.dur[k] + 0.8, k + ' duration ' + m.end); ok(m.end > K.dur[k] * 0.2, k + ' mostly empty ' + m.end.toFixed(2) + '/' + K.dur[k]); }
await save('sfx');
console.log('loudest 50ms window dBFS:', ['step_wood', 'step_carpet', 'step_snow', 'ui_tap', 'door_slam', 'sting_soft', 'sting_mid', 'sting_big'].map(k => k + ' ' + S[k].loud).join(', '));
ok(S.sting_big.loud > S.sting_mid.loud + 4, 'big>mid'); ok(S.sting_mid.loud > S.sting_soft.loud + 3, 'mid>soft'); ok(S.sting_big.peak > S.sting_mid.peak && S.sting_mid.peak > S.sting_soft.peak, 'sting peaks');
for (const k of ['step_wood', 'step_stone', 'step_carpet', 'step_snow']) ok(S[k].loud < S.sting_soft.loud && S[k].peak < 0.2, k + ' too loud ' + S[k].peak);
const gentle = await ev('tSfx', 'sting_big', { gentle: true }); ok(gentle.loud < S.sting_big.loud - 7, 'gentle ' + gentle.loud);

await ev('newSheet', K.MUSIC_KEYS.length, 3, 420, 170);
const M = {};
for (const k of K.MUSIC_KEYS) { const m = M[k] = await ev('tMusic', k); sound('music ' + k, m, 0.04); ok(m.end > 6.5, k + ' stops early ' + m.end); ok(m.stats.dropped < 12, k + ' drops ' + m.stats.dropped); }
await save('music');
console.log('music rms:', K.MUSIC_KEYS.map(k => k + ' ' + M[k].rms).join(', '));
for (const k of ['chase1', 'chase2', 'chase3', 'chase4']) { const r = []; for (const c of [0, 0.3, 0.55, 1]) { const m = await ev('tMusic', k, 0, c); sound(k + ' close ' + c, m, 0.04); r.push(m.rms); } console.log(k, 'closeness rms', r.join(' ')); ok(r[3] > r[0] + 2 && r[1] >= r[0] - 0.3 && r[2] >= r[1] - 0.3, k + ' layers ' + r); }
await ev('newSheet', 7, 4, 320, 150);
for (const k of ['sting_big', 'scare_hush', 'scare_suet', 'scare_nettle', 'scare_latch', 'scare_keeper']) {
  const m = await ev('tScare', k, false); sound('jolt ' + k, { ...m.all, stats: m.stats }); console.log(k, 'bed', m.before, 'gap', m.gap, 'hit', m.hit.loud, 'peak', m.hit.peak, 'lead', m.lead);
  ok(m.gap < m.before - 12 && m.gap < -45, k + ' no dread gap ' + m.gap); ok(m.hit.loud > -11 && m.hit.loud > S.sting_mid.loud + 5, k + ' hit too weak ' + m.hit.loud);
}
const soft = await ev('tScare', 'scare_hush', true); ok(soft.hit.loud < -18 && !soft.lead, 'gentle scare ' + soft.hit.loud);
await save('scares');
for (const k of ['explore1', 'nettle']) { const t = await ev('tMusic', k, 1); sound(k + ' tense', t); ok(t.rms > M[k].rms + 0.5, k + ' tension adds ' + M[k].rms + ' -> ' + t.rms); }

await ev('newSheet', K.VOICE_KEYS.length + 6, 3, 420, 150);
for (const w of K.VOICE_KEYS) { const m = await ev('tBabble', w); sound('babble ' + w, m); ok(m.dur > 1.5 && m.dur <= 9.5 && m.short < m.dur / 2, w + ' timing ' + m.dur + ' ' + m.short); }
for (const i of ['piano', 'musicbox', 'bell', 'bigbell', 'voice']) (await ev('tNote', i)).forEach((m, n) => sound('note ' + i + n, m));
await save('voices');

await ev('newSheet', K.ROOM_KEYS.length + 2, 4, 320, 130);
for (const room of K.ROOM_KEYS) { const m = await ev('tRoom', room); sound('amb ' + room, m, 0.003); ok(m.loud < S.sting_mid.loud, room + ' ambience too loud ' + m.loud); }
sound('dawn yard', await ev('tRoom', 'yard', 'dawn'), 0.003); sound('red foyer', await ev('tRoom', 'foyer', 'red'), 0.003);
await save('ambience');

await ev('newSheet', 6, 3, 420, 150);
for (const k of ['steam', 'projector', 'gear_grind', 'breath', 'hush_glide', 'hold_music']) { const m = await ev('tLoop', k); sound('loop ' + k, m); ok(m.end > 6.8, 'loop ends ' + k); }
const st = await ev('tStress'); sound('stress', st); ok(st.stats.dropped > 0, 'voice cap never engaged'); console.log('stress peak', st.peak, 'dropped', st.stats.dropped);
await save('loops');
const h0 = await ev('tHeart', 0), h1 = await ev('tHeart', 0.3), h2 = await ev('tHeart', 1); ok(h0.peak < 0.001, 'heart 0 silent'); ok(h2.rms > h1.rms + 3, 'heart scales');
// spatial: yaw 0 looks to -Z, so +X is on the right
const right = await ev('tPan', 4, 0, 0), left = await ev('tPan', -4, 0, 0), turned = await ev('tPan', 4, 0, Math.PI), near = await ev('tPan', 0, -2, 0), far = await ev('tPan', 0, -18, 0), occ = await ev('tPan', 0, -2, 0, true);
ok(right.lr[1] > right.lr[0] + 3, 'right pan ' + right.lr); ok(left.lr[0] > left.lr[1] + 3, 'left pan ' + left.lr); ok(turned.lr[0] > turned.lr[1] + 3, 'yaw pan ' + turned.lr); ok(far.rms < near.rms - 8, 'rolloff'); ok(occ.rms < near.rms - 3, 'occlusion');

const live = await p.evaluate('tLive()');
console.log('live', JSON.stringify(live));
ok(live.s1.state === 'running' && live.s1.music === 'title' && live.s1.ambience === 'foyer' && live.s1.loops === 1, 'unlock applies pending state');
ok(live.hid === 'suspended' && live.back === 'running', 'hide/recover ' + live.hid + ' ' + live.back);
ok(live.errors === 0, 'errors ' + live.lastError); ok(live.atUnlock <= 50 && live.longest <= 50 && live.build < 30, 'blocking ' + live.longest + ' ' + live.build); ok(live.s2.voices <= 24, 'voices ' + live.s2.voices);
ok(errors.length === 0, 'console: ' + errors.slice(0, 5).join(' | '));
await b.close(); console.log(`${checks - fails}/${checks} checks passed, ${K.SFX_KEYS.length} sfx, ${K.MUSIC_KEYS.length} music, ${K.VOICE_KEYS.length} voices, ${K.ROOM_KEYS.length} rooms`); process.exit(fails ? 1 : 0);
