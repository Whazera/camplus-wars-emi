// ================= Audio =================
// Every sound is synthesised here, no recordings. Weapons are built in layers (snap, body, thump, tail) and everything runs
// through one bus with a short room echo and a compressor, so it stays punchy without getting harsh.
let actx = null, noiseBuf = null, bus = null, OUT = null, muted = false, amb = null, voices = 0;
function setupAudio(ctx) {
  actx = ctx;
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const master = ctx.createGain(), comp = ctx.createDynamicsCompressor(), send = ctx.createGain(), room = ctx.createConvolver(), low = ctx.createBiquadFilter(), top = ctx.createBiquadFilter();
  master.gain.value = muted ? 0 : .85; comp.threshold.value = -16; comp.ratio.value = 5; comp.attack.value = .002; comp.release.value = .14; comp.knee.value = 8;
  low.type = 'lowshelf'; low.frequency.value = 120; low.gain.value = 3; top.type = 'highshelf'; top.frequency.value = 7000; top.gain.value = -3;
  const L = ctx.sampleRate * 1.3 | 0, ir = ctx.createBuffer(2, L, ctx.sampleRate); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); let lp = 0; for (let i = 0; i < L; i++) { const t = i / ctx.sampleRate; lp += ((Math.random() * 2 - 1) - lp) * (.55 * Math.exp(-t * 2.4) + .06); q[i] = lp * Math.exp(-t * 5.2) * (t < .012 ? t / .012 : 1); } }
  room.buffer = ir; send.gain.value = .2; bus = ctx.createGain(); bus.connect(low); low.connect(top); top.connect(comp); bus.connect(send); send.connect(room); room.connect(comp); const lim = ctx.createDynamicsCompressor(); lim.threshold.value = -3; lim.knee.value = 0; lim.ratio.value = 20; lim.attack.value = .001; lim.release.value = .06; comp.connect(lim); lim.connect(master); master.connect(ctx.destination); bus.master = master; OUT = bus;
}
function initAudio() { if (actx) return; try { setupAudio(new (window.AudioContext || window.webkitAudioContext)()); ambience(); } catch (e) { actx = null; } }
const vary = k => 1 + (Math.random() - .5) * k;
function envl(g, t, vol, dur, att = .001) { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(.0002, vol), t + att); g.gain.exponentialRampToValueAtTime(.0001, t + att + dur); }
function play(src, node, g, t, dur) { node.connect(g); g.connect(OUT); src.start(t, src.buffer ? Math.random() * .4 : undefined); src.stop(t + dur + .03); voices++; src.onended = () => { voices--; g.disconnect(); }; }
function noise(f1, f2, vol, dur, type = 'lowpass', delay = 0, q = .8, att = .001) {
  if (voices > 110) return; const t = actx.currentTime + delay, g = actx.createGain(), src = actx.createBufferSource(), f = actx.createBiquadFilter();
  src.buffer = noiseBuf; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f1, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + dur); envl(g, t, vol, dur, att); src.connect(f); play(src, f, g, t, dur + att);
}
function tone(type, f1, f2, dur, vol, delay = 0, att = .001) {
  if (voices > 110) return; const t = actx.currentTime + delay, g = actx.createGain(), o = actx.createOscillator();
  o.type = type; o.frequency.setValueAtTime(f1, t); o.frequency.exponentialRampToValueAtTime(Math.max(10, f2), t + dur); envl(g, t, vol, dur, att); play(o, o, g, t, dur + att);
}
// one sung "zaa": a buzzing z, then the mouth opens into a long a
function zaa(f1, f2, dur, vol, delay) {
  if (voices > 100) return; const t = actx.currentTime + delay, e = t + dur, g = actx.createGain(), mix = actx.createGain(), o = actx.createOscillator(), l = actx.createOscillator(), lg = actx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f1 * .86, t); o.frequency.linearRampToValueAtTime(f1, t + .2); o.frequency.linearRampToValueAtTime(f2, e); l.frequency.value = 6.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f1 * .05, e); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(e + .05);
  for (const [z, a, q, k] of [[290, 780, 5, 1], [1700, 1220, 7, .8], [2700, 2600, 8, .4], [3500, 3500, 8, .2]]) { const b = actx.createBiquadFilter(), w = actx.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(z, t + .15); b.frequency.linearRampToValueAtTime(a, t + .23); w.gain.value = k; o.connect(b); b.connect(w); w.connect(mix); }
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * .3, t + .025); g.gain.setValueAtTime(vol * .3, t + .15); g.gain.linearRampToValueAtTime(vol * .58, t + .23); g.gain.setValueAtTime(vol * .58, Math.max(t + .24, e - .08)); g.gain.linearRampToValueAtTime(.0001, e); play(o, mix, g, t, dur);
  const n = actx.createBufferSource(), h = actx.createBiquadFilter(), am = actx.createGain(), ad = actx.createGain(), gn = actx.createGain(); n.buffer = noiseBuf; n.loop = true; h.type = 'bandpass'; h.frequency.value = 6000; h.Q.value = .8; am.gain.value = .55; ad.gain.value = .6; o.connect(ad); ad.connect(am.gain); n.connect(h); h.connect(am);
  gn.gain.setValueAtTime(.0001, t); gn.gain.linearRampToValueAtTime(vol * 2.1, t + .03); gn.gain.setValueAtTime(vol * 2.1, t + .155); gn.gain.linearRampToValueAtTime(.0001, t + .225); play(n, am, gn, t, .25);
}
const thump = (f, vol, dur, dl = 0) => tone('sine', f, f * .28, dur, vol, dl);
const bell = (f, vol, dur, dl = 0) => { tone('sine', f, f * .998, dur, vol, dl); tone('sine', f * 2.01, f * 2, dur * .55, vol * .32, dl); tone('triangle', f * 3.98, f * 3.95, dur * .2, vol * .12, dl); };
const clack = (f, vol, dl = 0) => { noise(f * 2.2, f, vol, .028, 'bandpass', dl, 2.5); tone('triangle', f * .5, f * .3, .035, vol * .6, dl); };
// a weapon's snd: snap frequency, body frequency, body length, thump pitch, tail length, loudness
function gunSound(i) {
  const gun = GUNS[i], s = gun.snd, v = vary(.09);
  if (s) { const [a, b, bl, th, tl] = s, vol = s[5] * 1.75; noise(a * 2 * v, a * v, vol * .34, .014, 'highpass'); noise(b * 2.6 * v, b * .55, vol * .62, bl, 'lowpass', 0, 1.4); noise(b * v, b * .5, vol * .3, bl * .7, 'bandpass', .004, 1.6); thump(th * v, vol * .8, .11 + bl * .4); noise(b * .9, 160, vol * .13, tl, 'lowpass', .03);
    if (gun.pellets > 1) clack(1300, .16, .12); if (gun.zoom) { clack(1700, .2, .42); clack(1200, .22, .62); } if (gun.rocket) tone('sawtooth', 95, 300, .35, .1, .05); return; }
  if (gun.kind === 'cryo') { noise(6500 * v, 3200, .17, .1, 'bandpass', 0, .7); tone('sine', 1900 * v, 2300, .06, .016); }
  else if (gun.kind === 'saw') { thump(150, .5, .12); noise(2600, 900, .3, .1, 'bandpass', 0, 2); tone('sawtooth', 420 * v, 980, .26, .07); tone('triangle', 1680 * v, 1500, .3, .07, .02); }
  else if (gun.kind === 'arc') { noise(5200, 1400, .5, .09, 'bandpass', 0, 3); tone('sawtooth', 1300 * v, 170, .11, .2); tone('square', 88, 60, .1, .1); noise(8000, 5000, .08, .05, 'highpass', .03); }
  else if (gun.kind === 'seeker') for (let k = 0; k < 4; k++) { thump(210 - k * 14, .26, .08, k * .055); noise(900, 3600, .17, .2, 'bandpass', k * .055, 1.2); }
  else if (gun.kind === 'well') { tone('sine', 60, 210, .28, .5, 0, .06); tone('sawtooth', 110, 38, .5, .13, .2); noise(300, 2200, .2, .26, 'bandpass', 0, 2, .1); thump(130, .75, .4, .24); }
}
let hitRun = 0, hitAt = 0;
function sfx(kind, arg, pos) {
  if (!actx || !bus) return;
  // sounds that happen somewhere get quieter, duller and move left or right
  if (pos) {
    const dx = pos.x - camera.position.x, dz = pos.z - camera.position.z, d = Math.hypot(dx, dz, (pos.y || 0) - camera.position.y), k = 1 / (1 + (d / 13) ** 1.5); if (k < .035) return;
    const g = actx.createGain(), f = actx.createBiquadFilter(); g.gain.value = k; f.type = 'lowpass'; f.frequency.value = Math.max(700, 17000 * Math.exp(-d / 24)); f.connect(g);
    if (actx.createStereoPanner) { const p = actx.createStereoPanner(); p.pan.value = d < .5 ? 0 : Math.max(-.8, Math.min(.8, (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / d * .8)); g.connect(p); p.connect(bus); } else g.connect(bus);
    OUT = f; try { sound(kind, arg); } finally { OUT = bus; } return;
  }
  sound(kind, arg);
}
function sound(kind, a) {
  const v = vary(.08);
  switch (kind) {
    case 'gun': gunSound(a); break;
    case 'boom': noise(7000, 2500, .3, .03, 'highpass'); noise(2400, 70, .95, .75, 'lowpass', 0, 1.1); thump(120, 1, .55); noise(700, 90, .4, 1.3, 'lowpass', .06); for (let k = 0; k < 5; k++) noise(1800 * vary(.8), 700, .1, .05, 'bandpass', .18 + Math.random() * .5, 3); break;
    case 'pop': noise(2600, 160, .5, .26, 'lowpass', 0, 1.2); thump(170, .6, .2); break;
    case 'drone': noise(4200 * v, 500, .3, .2, 'bandpass', 0, 1.2); tone('sawtooth', 620 * v, 70, .26, .11); thump(150, .4, .18); for (let k = 0; k < 3; k++) clack(1500 * vary(.7), .07, .06 + k * .05); break;
    // a rising tick on quick hits, a bright ping on the head, two warm notes for a kill
    case 'hit': { const t = actx.currentTime; hitRun = t - hitAt < .7 ? Math.min(8, hitRun + 1) : 0; hitAt = t; const f = 880 * Math.pow(1.0595, hitRun); noise(5200, 3800, .22, .018, 'bandpass', 0, 2); tone('triangle', f * 1.5, f, .06, .38); tone('sine', f * 2, f * 1.9, .045, .14); break; }
    case 'head': noise(7000, 5000, .1, .02, 'highpass'); bell(1568, .2, .24); bell(2349, .12, .2, .018); break;
    case 'kill': thump(200, .4, .13); bell(659, .19, .26, .02); bell(988, .2, .42, .095); break;
    case 'hurt': thump(140, .7, .16); noise(900, 260, .4, .13, 'lowpass', 0, 1.5); noise(2600, 1100, .1, .05, 'bandpass'); break;
    case 'down': tone('triangle', 392, 370, .3, .2); tone('triangle', 311, 294, .32, .2, .2); tone('triangle', 233, 156, .75, .22, .42); thump(90, .7, .6); break;
    case 'zap': tone('sawtooth', 880 * v, 240, .16, .17); tone('sine', 440 * v, 120, .2, .3); noise(3200, 1200, .08, .08, 'bandpass', 0, 2); break;
    case 'throw': noise(500, 1900, .22, .18, 'bandpass', 0, 1.1, .04); clack(1900, .06); break;
    case 'hiss': noise(5200, 1700, .2, 1.3, 'bandpass', 0, .6, .03); thump(190, .3, .1); break;
    case 'pick': tone('sine', 520, 900, .06, .16); bell(1047, .13, .2, .045); bell(1568, .11, .26, .1); break;
    case 'stab': noise(900 * v, 4200, .2, .13, 'bandpass', 0, 1.6, .02); break;
    case 'stabhit': thump(150, .5, .09, .03); noise(2600, 700, .3, .08, 'lowpass', .025, 1.2); break;
    case 'clang': clack(3100 * v, .22, .02); bell(1870 * v, .07, .16, .02); break;
    case 'swap': noise(1300, 2600, .1, .07, 'bandpass', 0, 1.2, .015); clack(1700, .13, .07); break;
    case 'reload': { const T = Math.max(.7, a || 1); clack(1500, .2, .03); noise(700, 1500, .08, .1, 'bandpass', .1, 1.4, .03); thump(210, .16, .06, T * .45); clack(1150, .24, T * .45); clack(1900, .18, T * .82); clack(1300, .22, T * .82 + .07); break; }
    case 'click': clack(2100, .3); break;
    case 'ui': tone('triangle', 640, 820, .05, .15); noise(4200, 3000, .03, .015, 'bandpass'); break;
    case 'chat': bell(1175, .08, .14); bell(1568, .08, .2, .06); break;
    case 'step': noise((a ? 900 : 620) * v, a ? 420 : 200, a ? .055 : .085, a ? .1 : .08, a ? 'bandpass' : 'lowpass', 0, .8, .004); if (!a) thump(105 * v, .09, .05); break;
    case 'jump': noise(420, 1000, .08, .1, 'bandpass', 0, 1, .02); break;
    case 'land': thump(120, .28, .09); noise(700, 200, .14, .08); break;
    case 'med': noise(2400, 900, .16, .22, 'bandpass', 0, 1, .02); clack(1300, .1, .14); break;
    case 'heal': [523, 659, 784, 1047].forEach((f, k) => { tone('sine', f, f * 1.01, .22, .12, k * .07); tone('sine', f * .5, f * .75, .07, .09, k * .07); }); break;
    case 'freeze': noise(7000, 3000, .14, .22, 'highpass'); [2093, 2637, 3136].forEach((f, k) => bell(f, .06, .24, k * .035)); break;
    case 'clink': bell(2300 * v, .09, .12); noise(6000, 4000, .06, .03, 'highpass'); break;
    case 'well': tone('sine', 52, 38, 2.8, .5, 0, .1); tone('triangle', 104, 66, 2.8, .12, 0, .1); noise(180, 420, .2, 2.6, 'bandpass', 0, 3, .3); break;
    case 'implode': noise(300, 4200, .3, .25, 'bandpass', 0, 1.4, .18); tone('sine', 55, 330, .24, .4, 0, .1); break;
    case 'unlock': [523, 784, 1047, 1319].forEach((f, k) => { bell(f, .16, .4, k * .085); tone('triangle', f / 2, f / 2, .16, .08, k * .085); }); noise(3000, 9000, .06, .5, 'highpass', .2, .7, .2); break;
    case 'wave': tone('sawtooth', 98, 98, .55, .12, 0, .05); tone('sawtooth', 147, 147, .55, .1, 0, .05); tone('sawtooth', 98, 98, .9, .12, .42, .04); tone('sawtooth', 196, 196, .9, .1, .42, .04); thump(80, .7, .5); thump(80, .8, .6, .42); break;
    case 'clear': [392, 523, 659].forEach((f, k) => bell(f, .17, .5, k * .1)); break;
    case 'win': [523, 659, 784, 1047, 784, 1047].forEach((f, k) => { bell(f, .18, .45, k * .13); tone('sawtooth', f / 2, f / 2, .16, .05, k * .13); }); thump(90, .7, .5, .39); break;
    // characters
    case 'dash': noise(500, 5200, .34, .22, 'bandpass', 0, 1.1, .03); tone('sawtooth', 140, 760, .17, .1); clack(2200, .2); thump(180, .4, .14); break;
    case 'steal': noise(700, 1900, .24, .12, 'bandpass', 0, 1.6, .02); tone('sine', 700, 240, .13, .2); break;
    case 'munch': for (let k = 0; k < 3; k++) { noise(1700 * vary(.3), 500, .26, .055, 'bandpass', k * .12, 1.5); thump(170, .12, .05, k * .12); } tone('sine', 230, 420, .1, .18, .42); break;
    case 'psst': noise(5200, 7400, .3, .07, 'highpass', 0, 1, .01); noise(6400, 5200, .34, .2, 'highpass', .09, 1, .03); thump(140, .5, .16); noise(300, 3800, .24, .16, 'bandpass', 0, 1, .06); break;
    case 'moon': noise(900, 5200, .26, .17, 'bandpass', 0, 2.2, .02); clack(2300, .12, .15); tone('sine', 520, 1500, .2, .15, .14); bell(1976, .1, .34, .24); bell(2637, .07, .3, .3); break;
    case 'pizza': thump(165 * v, .42, .08); noise(1700, 480, .26, .07, 'lowpass', 0, 1.4); tone('triangle', 430 * v, 190, .07, .13); break;
    case 'pizzaup': clack(1100, .3); clack(1500, .28, .12); thump(130, .5, .16, .05); [523, 659, 784].forEach((f, k) => bell(f, .1, .22, .16 + k * .07)); break;
    case 'song': { const m = [[196, 262, 233], [294, 349, 277], [220, 330, 294], [370, 311, 208]][(a || 0) % 4]; let t = 0; m.forEach((f, k) => { const d = k === 2 ? .54 : .46, w = 1 + (Math.random() - .5) * .1; zaa(f * w, f * w * (k === 2 ? .86 : 1.04), d, 1.5, t); t += d + .01; }); break; }   // zaa zaa zaa
    case 'scroll': [659, 988, 784, 1175].forEach((f, k) => bell(f, .14, .16, k * .075)); noise(1600, 3800, .14, .3, 'bandpass', 0, 1.3, .05); thump(110, .55, .35); break;
    case 'stun': tone('square', 520, 260, .22, .06); tone('sine', 390, 180, .3, .2); break;
    case 'polenta': thump(125, .95, .24); noise(1100, 200, .55, .2, 'lowpass', 0, 2); tone('sine', 230, 90, .16, .35, .02); noise(420, 900, .16, .14, 'bandpass', .06, 3); break;
    case 'splat': noise(1500, 190, .6, .22, 'lowpass', 0, 2.2); thump(140, .6, .2); for (let k = 0; k < 4; k++) tone('sine', 330 * vary(.5), 150, .07, .13, .05 + k * .055); break;
    case 'ogre': tone('sawtooth', 82, 46, .95, .3, 0, .08); tone('sawtooth', 87, 43, .95, .24, 0, .08); noise(480, 130, .5, .8, 'lowpass', 0, 3, .07); thump(75, .9, .7); break;
    case 'vape': noise(1800, 3600, .16, .55, 'bandpass', 0, 1.6, .12); for (let k = 0; k < 6; k++) noise(5200, 4200, .05, .02, 'highpass', .08 + k * .07); noise(900, 380, .3, .9, 'bandpass', .62, .7, .1); break;
    case 'ringtone': [0, .34].forEach(o => [1318, 1568, 1318, 1568, 2093].forEach((f, k) => { tone('square', f, f, .055, .07, o + k * .06, .004); tone('sine', f / 2, f / 2, .055, .12, o + k * .06, .004); })); break;
    case 'hangup': for (let k = 0; k < 3; k++) tone('sine', 480, 480, .12, .12, k * .2, .005); break;
    case 'lock': tone('square', 880, 880, .05, .08, 0, .003); tone('square', 1175, 1175, .05, .08, .07, .003); tone('square', 1568, 1568, .12, .08, .14, .003); break;
    case 'siren': for (let k = 0; k < 3; k++) { tone('sawtooth', 520, 940, .26, .13, k * .52, .03); tone('sawtooth', 940, 520, .26, .13, .26 + k * .52, .02); } break;
    case 'missile': tone('sine', 2100, 420, 1.02, .2, 0, .25); tone('sawtooth', 1050, 190, 1.02, .07, 0, .25); noise(1400, 5200, .22, 1.02, 'bandpass', 0, .8, .5); break;
    case 'rush': noise(300, 6200, .4, .5, 'bandpass', 0, .8, .05); tone('sawtooth', 90, 420, .5, .16, 0, .04); thump(150, .5, .18); for (let k = 0; k < 9; k++) thump(95 * vary(.1), .24, .06, .12 + k * .11); break;
    case 'scratch': for (let k = 0; k < 15; k++) noise(k % 2 ? 3400 : 4600, k % 2 ? 4800 : 3000, .2, .055, 'bandpass', .25 + k * .07, 1.3, .01); break;
    case 'jackpot': [784, 988, 1175, 1568].forEach((f, k) => { bell(f, .2, .5, k * .08); }); for (let k = 0; k < 12; k++) bell(2300 * vary(.25), .06, .12, .3 + k * .055); tone('sawtooth', 392, 784, .3, .08, 0, .02); thump(110, .6, .3); break;
    case 'dud': [311, 294, 277].forEach((f, k) => tone('sawtooth', f, f * .985, .17, .13, k * .19, .02)); tone('sawtooth', 262, 208, .6, .15, .57, .03); break;
    case 'ping': tone('sine', 1480, 1470, .22, .045, 0, .005); tone('sine', 1480, 1470, .2, .016, .2, .005); break;
    case 'rotor': for (let k = 0; k < 26; k++) noise(k % 2 ? 420 : 560, 180, .3 * Math.min(1, (k + 3) / 8) * Math.min(1, (28 - k) / 10), .034, 'lowpass', k * .05, 1.4); tone('sawtooth', 70, 210, .5, .12, 0, .05); tone('sawtooth', 210, 95, .9, .08, .5, .02); noise(400, 2400, .16, .5, 'bandpass', 0, .8, .1); break;
    case 'beer': clack(2300, .4); noise(6500, 2600, .2, .5, 'highpass', .02, .6, .01); for (let k = 0; k < 4; k++) { tone('sine', 190 + k * 14, 330 + k * 10, .1, .32, .3 + k * .17); noise(500, 900, .08, .07, 'bandpass', .3 + k * .17, 2); } tone('sawtooth', 108, 74, .34, .16, 1.12, .03); tone('sawtooth', 113, 70, .34, .12, 1.12, .03); break;
    case 'fart': { let t = 0, f = 128; for (let k = 0; k < 17; k++) { const d = .026 + Math.random() * .03; tone('sawtooth', f * vary(.24), f * .72, d + .02, .26 * (1 - k / 24), t); if (k % 3 === 0) noise(420, 160, .15, d, 'lowpass', t, 2); t += d; f *= .967; } noise(2400, 800, .07, .7, 'bandpass', .12, .7, .1); break; }
    case 'cough': noise(1300, 420, .34, .1, 'bandpass', 0, 1.4); thump(190, .22, .08); noise(1100, 380, .28, .12, 'bandpass', .19, 1.4); break;
    case 'plate': bell(1900 * v, a ? .16 : .1, .14); noise(5200, 3000, a ? .3 : .1, a ? .12 : .04, 'highpass'); if (a) for (let k = 0; k < 5; k++) bell(2400 * vary(.8), .05, .09, .05 + k * .05); break;
    case 'beep': tone('square', 1320, 1320, .05, .07); tone('square', 1760, 1760, .06, .07, .08); break;
    case 'punch': noise(420, 1300, .2, .11, 'bandpass', 0, 1, .03); break;
    case 'smack': thump(170, .8, .14); noise(1500, 300, .45, .09, 'lowpass', 0, 1.6); break;
    case 'picci': [1047, 1319, 1568, 2093].forEach((f, k) => tone('sine', f, f * 1.03, .11, .12, k * .07)); break;
    case 'picshot': tone('square', 1500 * v, 620, .06, .06); tone('sine', 1100 * v, 500, .08, .16); break;
  }
}
// a quiet bed under everything: rain and a low hum in the yard, warm wind in the desert
function ambience() {
  const at = NET.on ? curMap : hero.map; if (!actx || !bus || (amb && amb.at === at)) return; if (amb) { const o = amb; amb = null; o.g.gain.setTargetAtTime(0, actx.currentTime, .3); setTimeout(() => o.n.forEach(x => { try { x.stop(); } catch (e) {} }), 1500); }
  const g = actx.createGain(), n = []; g.gain.value = 0; g.gain.setTargetAtTime(1, actx.currentTime + .1, .8); g.connect(bus.master);
  const bed = (type, f, q, vol, lfo) => { const s = actx.createBufferSource(), b = actx.createBiquadFilter(), k = actx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; k.gain.value = vol; s.connect(b); b.connect(k); k.connect(g); s.start(); n.push(s); if (lfo) { const o = actx.createOscillator(), m = actx.createGain(); o.frequency.value = lfo; m.gain.value = vol * .6; o.connect(m); m.connect(k.gain); o.start(); n.push(o); } };
  if (at === 5) { bed('lowpass', 520, .6, .16, .09); bed('bandpass', 1100, 1.6, .035, .23); } else if (at === 4) { bed('lowpass', 260, .6, .05, .09); bed('bandpass', 4300, 9, .02, 3.1); bed('bandpass', 1200, .5, .01, .11); } else if (at === 3) { bed('lowpass', 420, .5, .09, .13); bed('bandpass', 1500, .4, .02, .19); } else if (at === 2) { bed('lowpass', 210, .7, .09, .07); bed('bandpass', 620, .5, .012, .05); } else if (at === 1) { bed('lowpass', 340, .6, .07, .11); bed('bandpass', 900, .7, .012, .07); } else { bed('highpass', 3400, .4, .011); bed('bandpass', 1300, .5, .013, .13); bed('lowpass', 95, 1, .1, .06); }
  amb = { g, n, at };
}
function setMuted(m) { muted = m; if (bus) bus.master.gain.setTargetAtTime(m ? 0 : .85, actx.currentTime, .03); state.note = m ? 'Sound off' : 'Sound on'; state.noteT = 1.2; }

