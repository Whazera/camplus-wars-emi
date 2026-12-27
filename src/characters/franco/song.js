// Esplosioni di allegria: he sings, badly, and everybody near him has to cover their ears (special.deafens)
const SONG_R = 9;
// one sung "zaa": a buzzing z, then the mouth opens into a long a
function zaa(f1, f2, dur, vol, delay) {
  if (voices > 100) return; const t = actx.currentTime + delay, e = t + dur, g = actx.createGain(), mix = actx.createGain(), o = actx.createOscillator(), l = actx.createOscillator(), lg = actx.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f1 * .86, t); o.frequency.linearRampToValueAtTime(f1, t + .2); o.frequency.linearRampToValueAtTime(f2, e); l.frequency.value = 6.1; lg.gain.setValueAtTime(0, t); lg.gain.linearRampToValueAtTime(f1 * .05, e); l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(e + .05);
  for (const [z, a, q, k] of [[290, 780, 5, 1], [1700, 1220, 7, .8], [2700, 2600, 8, .4], [3500, 3500, 8, .2]]) { const b = actx.createBiquadFilter(), w = actx.createGain(); b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(z, t + .15); b.frequency.linearRampToValueAtTime(a, t + .23); w.gain.value = k; o.connect(b); b.connect(w); w.connect(mix); }
  g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(vol * .3, t + .025); g.gain.setValueAtTime(vol * .3, t + .15); g.gain.linearRampToValueAtTime(vol * .58, t + .23); g.gain.setValueAtTime(vol * .58, Math.max(t + .24, e - .08)); g.gain.linearRampToValueAtTime(.0001, e); play(o, mix, g, t, dur);
  const n = actx.createBufferSource(), h = actx.createBiquadFilter(), am = actx.createGain(), ad = actx.createGain(), gn = actx.createGain(); n.buffer = noiseBuf; n.loop = true; h.type = 'bandpass'; h.frequency.value = 6000; h.Q.value = .8; am.gain.value = .55; ad.gain.value = .6; o.connect(ad); ad.connect(am.gain); n.connect(h); h.connect(am);
  gn.gain.setValueAtTime(.0001, t); gn.gain.linearRampToValueAtTime(vol * 2.1, t + .03); gn.gain.setValueAtTime(vol * 2.1, t + .155); gn.gain.linearRampToValueAtTime(.0001, t + .225); play(n, am, gn, t, .25);
}
const song = (v, line) => { const m = [[196, 262, 233], [294, 349, 277], [220, 330, 294], [370, 311, 208]][(line || 0) % 4]; let t = 0; m.forEach((f, k) => { const d = k === 2 ? .54 : .46, w = 1 + (Math.random() - .5) * .1; zaa(f * w, f * w * (k === 2 ? .86 : 1.04), d, 1.5, t); t += d + .01; }); };   // zaa zaa zaa
const songNotes = []; { const t = [0, 1].map(k => canvasTex(64, 64, g => { g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 6; const n = (x, y) => { g.beginPath(); g.ellipse(x, y, 10, 7.5, -.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 8, y - 2); g.lineTo(x + 8, y - 36); g.stroke(); }; if (k) { n(16, 52); n(44, 46); g.lineWidth = 9; g.beginPath(); g.moveTo(22, 15); g.lineTo(54, 9); g.stroke(); } else { n(26, 52); g.beginPath(); g.moveTo(34, 14); g.quadraticCurveTo(50, 24, 46, 38); g.stroke(); } }));
  for (let i = 0; i < 40; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t[i % 2], color: hot([0xff8a9a, 0xffd25a, 0x5ff6ff][i % 3], 1.5), transparent: true, depthWrite: false, fog: false })); m.visible = false; scene.add(m); songNotes.push({ m, t: 9, v: new THREE.Vector3(), w: 0 }); } }
let songI = 0;
function songNote(x, y, z, f) { const q = songNotes[songI++ % songNotes.length], a = Math.random() * 6.283; q.t = 0; q.w = Math.random() * 6; q.m.position.set(x, y, z); q.v.set(Math.cos(a) * f, .7 + Math.random() * .9, Math.sin(a) * f); q.m.visible = true; }
const choir = { fx: 0, n: 0, t: 0, k: 0, d: 0 };   // countdowns for the notes in the air and for the voice
function sing() { choir.t = choir.d = 0; }
function stepSong(dt) {
  const P = player.pos, mine = playing(me) && state.spT > 0 && state.dead <= 0, all = mine ? [{ x: P.x, y: player.y, z: P.z, mine }] : [];
  if (NET.on) for (const p of mates()) if (plays(p, me) && p.sp && !p.dead) all.push({ x: p.pos.x, y: p.y, z: p.pos.z });
  if (all.length) {
    choir.fx -= dt; if (choir.fx <= 0) { choir.fx = .11; choir.n++; for (const q of all) { const my = q.mine; songNote(q.x + (my ? -Math.sin(player.yaw) * 2.4 : 0), q.y + (my ? 1.2 : 1.8), q.z + (my ? -Math.cos(player.yaw) * 2.4 : 0), my ? 2.6 : 4.2); if (choir.n % 5 === 0) ring({ x: q.x, y: q.y, z: q.z }, SONG_R, [0x7a2c3c, 0x6e5418][choir.n / 5 % 2 | 0], .75); } }
    choir.t -= dt; if (choir.t <= 0) { choir.t = 1.5; choir.k++; for (const q of all) sfx(song, choir.k, q.mine ? undefined : _ab.set(q.x, q.y + 1.6, q.z).clone()); }
  } else choir.t = 0;
  // drones have no ears to cover: they just stop
  choir.d -= dt; if (mine && choir.d <= 0) { choir.d = .25; for (const e of enemies) if (!e.dying && !e.isPlayer && Math.hypot(e.pos.x - P.x, e.y - player.y, e.pos.z - P.z) < SONG_R) { e.stunT = Math.max(e.stunT, .5); reportFx(e, 0, .5); songNote(e.pos.x, e.y + 1.9, e.pos.z, 1); } }
  for (const q of songNotes) { if (!q.m.visible) continue; q.t += dt; if (q.t > 1.7) { q.m.visible = false; continue; } q.m.position.addScaledVector(q.v, dt); q.m.position.x += Math.sin(q.t * 9 + q.w) * dt * .8; q.m.scale.setScalar(.34 * Math.min(1, q.t * 7)); q.m.material.opacity = Math.min(1, (1.7 - q.t) * 2); q.m.material.rotation = Math.sin(q.t * 7 + q.w) * .5; }
}
// the sandwich is his microphone
const micView = inHand((() => { const S = new THREE.SphereGeometry(1, 14, 10), X = BOX, z3 = [0, 0, 0], HAM = 0xd9505f, sk = 0xe8b18c, o = [[S, [0, .062, 0], z3, [.15, .058, .075], 0xd2934a, 0], [S, [0, .08, .008], z3, [.122, .046, .056], 0xe6b069, 0], [S, [0, -.038, 0], z3, [.146, .042, .073], 0xc08440, 0], [X, [0, .024, 0], z3, [.26, .014, .132], 0xf6e6c2, 0], [X, [0, -.008, 0], z3, [.26, .014, .132], 0xf6e6c2, 0]];
  for (let k = 0; k < 7; k++) { const u = (k - 3) * .037; o.push([S, [u, .004 - (k % 2) * .009, .068 + (k % 3) * .009], [.5, 0, k % 2 ? .3 : -.3], [.029, .013, .033], HAM, .06], [S, [u + .009, .012 - (k % 2) * .01, .086 + (k % 3) * .009], [.5, 0, 0], [.02, .004, .008], 0xf2b3ad, 0]); }
  for (const k of [-1, 0, 1]) o.push([X, [k * .068, .124, .008], [0, .5, 0], [.01, .007, .06], 0x9c6228, 0]);
  o.push([S, [0, -.075, -.01], z3, [.085, .04, .06], sk, 0], ...[-1.5, -.5, .5, 1.5].map(k => [S, [k * .036, -.035, .068], z3, [.02, .042, .022], sk, 0]), [S, [-.13, -.02, .02], [0, 0, .5], [.024, .05, .026], sk, 0], limb([0, -.09, -.02], [-.1, -.45, .16], .05, .065, sk)); return new THREE.Mesh(forge(o), propMat); })());
function holdMic(dt) {
  const k = state.micK += ((state.spT > 0 && state.dead <= 0 ? 1 : 0) - state.micK) * Math.min(1, dt * 9); if (k <= .03) return; micView.visible = true;
  micView.position.set(-.21 + Math.sin(gameT * 5) * .012 * k, -.62 + k * .36 + Math.sin(gameT * 10) * .008, -.5); micView.rotation.set(-.3, .25, .25 + Math.sin(gameT * 5) * .06);
}
