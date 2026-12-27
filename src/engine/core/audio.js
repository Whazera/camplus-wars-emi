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
const thump = (f, vol, dur, dl = 0) => tone('sine', f, f * .28, dur, vol, dl);
const bell = (f, vol, dur, dl = 0) => { tone('sine', f, f * .998, dur, vol, dl); tone('sine', f * 2.01, f * 2, dur * .55, vol * .32, dl); tone('triangle', f * 3.98, f * 3.95, dur * .2, vol * .12, dl); };
const clack = (f, vol, dl = 0) => { noise(f * 2.2, f, vol, .028, 'bandpass', dl, 2.5); tone('triangle', f * .5, f * .3, .035, vol * .6, dl); };
// a weapon's snd: snap frequency, body frequency, body length, thump pitch, tail length, loudness
function gunSound(gun) {
  const v = vary(.09); if (gun.sound) return gun.sound(v); if (!gun.snd) return;
  const [a, b, bl, th, tl, loud] = gun.snd, vol = loud * 1.75; noise(a * 2 * v, a * v, vol * .34, .014, 'highpass'); noise(b * 2.6 * v, b * .55, vol * .62, bl, 'lowpass', 0, 1.4); noise(b * v, b * .5, vol * .3, bl * .7, 'bandpass', .004, 1.6); thump(th * v, vol * .8, .11 + bl * .4); noise(b * .9, 160, vol * .13, tl, 'lowpass', .03);
  if (gun.pellets > 1) clack(1300, .16, .12); if (gun.zoom) { clack(1700, .2, .42); clack(1200, .22, .62); } if (gun.rocket) tone('sawtooth', 95, 300, .35, .1, .05);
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
  const v = vary(.08);   // no two are quite the same
  if (typeof kind === 'function') return kind(v, a);   // characters bring their own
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
    case 'stun': tone('square', 520, 260, .22, .06); tone('sine', 390, 180, .3, .2); break;
    case 'ping': tone('sine', 1480, 1470, .22, .045, 0, .005); tone('sine', 1480, 1470, .2, .016, .2, .005); break;
    case 'cough': noise(1300, 420, .34, .1, 'bandpass', 0, 1.4); thump(190, .22, .08); noise(1100, 380, .28, .12, 'bandpass', .19, 1.4); break;
    case 'beep': tone('square', 1320, 1320, .05, .07); tone('square', 1760, 1760, .06, .07, .08); break;
    case 'smack': thump(170, .8, .14); noise(1500, 300, .45, .09, 'lowpass', 0, 1.6); break;
  }
}
// a quiet bed of filtered noise under everything, different on every map: [filter, frequency, how narrow, volume, waves per second]
function ambience() {
  const at = NET.on ? curMap : hero.map; if (!actx || !bus || (amb && amb.at === at)) return; if (amb) { const o = amb; amb = null; o.g.gain.setTargetAtTime(0, actx.currentTime, .3); setTimeout(() => o.n.forEach(x => { try { x.stop(); } catch (e) {} }), 1500); }
  const g = actx.createGain(), n = []; g.gain.value = 0; g.gain.setTargetAtTime(1, actx.currentTime + .1, .8); g.connect(bus.master);
  const bed = (type, f, q, vol, lfo) => { const s = actx.createBufferSource(), b = actx.createBiquadFilter(), k = actx.createGain(); s.buffer = noiseBuf; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; k.gain.value = vol; s.connect(b); b.connect(k); k.connect(g); s.start(); n.push(s); if (lfo) { const o = actx.createOscillator(), m = actx.createGain(); o.frequency.value = lfo; m.gain.value = vol * .6; o.connect(m); m.connect(k.gain); o.start(); n.push(o); } };
  for (const q of MAPS[at].ambience) bed(...q);
  amb = { g, n, at };
}
function setMuted(m) { muted = m; if (bus) bus.master.gain.setTargetAtTime(m ? 0 : .85, actx.currentTime, .03); state.note = m ? 'Sound off' : 'Sound on'; state.noteT = 1.2; }

