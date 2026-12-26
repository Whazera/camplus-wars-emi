// ---- Franco
const WARP_R = 20, WARP_T = .2, SONG_R = 9, SONG_HEX = 0xff8a9a, singing = () => hero.ch === 7 && state.spT > 0 && state.dead <= 0;
// where to appear: 5 m in front of them at a random angle up to 45 degrees off their line of sight, nearer only if there is no room; always somewhere they could walk to
function spotFront(x, z, y, yaw) {
  const gy = Math.max(-3, groundUnder(x, z, y, 0)); if (y - gy < 3.5) y = gy; buildFlow([[x, z, y]]); state.flowT = 0; const bx = -Math.sin(yaw), bz = -Math.cos(yaw), a0 = Math.random();
  for (const drop of [1.2, 4]) for (const d of [5, 4, 3, 2.2]) for (let i = 0; i < 13; i++) {
    const a = ((a0 + i * .618) % 1 - .5) * Math.PI / 2, X = x + (bx * Math.cos(a) + bz * Math.sin(a)) * d, Z = z + (bz * Math.cos(a) - bx * Math.sin(a)) * d, h = surfaceAt(X, Z, y, STEP); if (!(h > -1) && !(h > y - .6) || h < y - drop || blockedCirc(X, Z, h, .36, 1.75) || !freeAt(X, Z, h + .02, h + 1.75)) continue;
    const c = cellOf(X, Z), n = c * 3 + levelOf(c, h); if (navDist[n] < 0 || Math.abs(NH[n] - h) > .9 || !segLOS(X, h + 1.5, Z, x, y + 1.2, z)) continue; return { x: X, y: h, z: Z };
  }
  return null;
}
function doWarpFx(x, y, z, X, Y, Z) { column(x, y, z, SONG_HEX); ring({ x, y, z }, 1.6, SONG_HEX, .35); column(X, Y, Z, SONG_HEX); ring({ x: X, y: Y, z: Z }, 2.2, SONG_HEX, .45); _ab.set(X, Y + 1.1, Z); burst(_ab, 'void', 10, 5); sfx('psst', 0, _ab.clone()); }
function harass() {   // whoever is nearest the crosshair and in plain sight
  const o = camera.position; let best = null, bd = 9, far = false; camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); camera.updateMatrixWorld();
  for (const e of enemies) { if (e.dying) continue; const c = chest(e), d = c.distanceTo(o); _tv.copy(c).project(camera); if (_tv.z > 1 || Math.abs(_tv.x) > .96 || Math.abs(_tv.y) > .96) continue; const q = Math.hypot(_tv.x * camera.aspect, _tv.y); if (q >= bd || !segLOS(o.x, o.y, o.z, c.x, c.y, c.z) || smokeBlocks(o.x, o.y, o.z, c.x, c.y, c.z)) continue; if (d > WARP_R) { far = true; continue; } bd = q; best = e; }
  const no = t => { sfx('click'); state.note = t; state.noteT = 1.4; return false; }; if (!best) return no(far ? `Too far, ${WARP_R} metres at most` : 'No one in sight');
  const P = player.pos, t = spotFront(best.pos.x, best.pos.z, best.y, best.isPlayer ? best.peer.yaw : best.g.rotation.y + Math.PI); if (!t) return no('No room in front of them');
  const x = P.x, y = player.y, z = P.z; P.x = t.x; P.z = t.z; player.y = state.camY = t.y; player.vy = 0; state.onGround = true; state.airT = 0; state.zoom = 0; state.runFx = 1.6; state.warpT = WARP_T; state.burst = 0; BOT.px = P.x; BOT.pz = P.z;
  const dx = best.pos.x - P.x, dz = best.pos.z - P.z; player.yaw = Math.atan2(-dx, -dz); player.pitch = Math.atan2(best.y + 1.3 * best.sc - t.y - EYE, Math.hypot(dx, dz));
  doWarpFx(x, y, z, t.x, t.y, t.z); ev('b', 8, ...[x, y, z, t.x, t.y, t.z].map(r2)); rumble(.5, .7, 160); return true;
}
// everybody who is singing right now, except `not`
function singers(not) { const o = []; if ((not === null || NET.me !== not) && singing()) o.push({ x: player.pos.x, y: player.y, z: player.pos.z }); if (NET.on) for (const p of mates()) if (p.ch === 7 && p.sp && !p.dead && p.id !== not) o.push({ x: p.pos.x, y: p.y, z: p.pos.z }); return o; }
const inSong = (q, x, y, z) => Math.hypot(q.x - x, q.y - y, q.z - z) < SONG_R;
const songNotes = []; { const t = [0, 1].map(k => canvasTex(64, 64, g => { g.fillStyle = g.strokeStyle = '#fff'; g.lineWidth = 6; const n = (x, y) => { g.beginPath(); g.ellipse(x, y, 10, 7.5, -.4, 0, 7); g.fill(); g.beginPath(); g.moveTo(x + 8, y - 2); g.lineTo(x + 8, y - 36); g.stroke(); }; if (k) { n(16, 52); n(44, 46); g.lineWidth = 9; g.beginPath(); g.moveTo(22, 15); g.lineTo(54, 9); g.stroke(); } else { n(26, 52); g.beginPath(); g.moveTo(34, 14); g.quadraticCurveTo(50, 24, 46, 38); g.stroke(); } }));
  for (let i = 0; i < 40; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: t[i % 2], color: hot([0xff8a9a, 0xffd25a, 0x5ff6ff][i % 3], 1.5), transparent: true, depthWrite: false, fog: false })); m.visible = false; scene.add(m); songNotes.push({ m, t: 9, v: new THREE.Vector3(), w: 0 }); } }
let songI = 0;
function songNote(x, y, z, f) { const q = songNotes[songI++ % songNotes.length], a = Math.random() * 6.283; q.t = 0; q.w = Math.random() * 6; q.m.position.set(x, y, z); q.v.set(Math.cos(a) * f, .7 + Math.random() * .9, Math.sin(a) * f); q.m.visible = true; }
function stepSong(dt) {
  const P = player.pos; state.deaf = Math.max(0, (state.deaf || 0) - dt);
  const all = singers(null);
  if (all.length) {
    hero.songFx = (hero.songFx || 0) - dt; if (hero.songFx <= 0) { hero.songFx = .11; hero.songN = (hero.songN || 0) + 1; for (const q of all) { const me = q.x === P.x && q.z === P.z; songNote(q.x + (me ? -Math.sin(player.yaw) * 2.4 : 0), q.y + (me ? 1.2 : 1.8), q.z + (me ? -Math.cos(player.yaw) * 2.4 : 0), me ? 2.6 : 4.2); if (hero.songN % 5 === 0) ring({ x: q.x, y: q.y, z: q.z }, SONG_R, [0x7a2c3c, 0x6e5418][hero.songN / 5 % 2 | 0], .75); } }
    hero.songT = (hero.songT || 0) - dt; if (hero.songT <= 0) { hero.songT = 1.5; hero.songK = (hero.songK || 0) + 1; for (const q of all) sfx('song', hero.songK, q.x === P.x && q.z === P.z ? undefined : _ab.set(q.x, q.y + 1.6, q.z).clone()); }
  } else hero.songT = 0;
  if (NET.dm && state.dead <= 0 && state.safe <= 0 && state.running && singers(NET.me).some(q => inSong(q, P.x, player.y, P.z))) { if (state.deaf <= 0) { rumble(.6, .6, 250); state.burst = 0; } state.deaf = .2; }
  { hero.songD = (hero.songD || 0) - dt; if (singing() && hero.songD <= 0) { hero.songD = .25; for (const e of enemies) if (!e.dying && !e.isPlayer && inSong(P2(e), P.x, player.y, P.z)) { e.stunT = Math.max(e.stunT, .5); reportFx(e, 0, .5); songNote(e.pos.x, e.y + 1.9, e.pos.z, 1); } } }
  for (const q of songNotes) { if (!q.m.visible) continue; q.t += dt; if (q.t > 1.7) { q.m.visible = false; continue; } q.m.position.addScaledVector(q.v, dt); q.m.position.x += Math.sin(q.t * 9 + q.w) * dt * .8; q.m.scale.setScalar(.34 * Math.min(1, q.t * 7)); q.m.material.opacity = Math.min(1, (1.7 - q.t) * 2); q.m.material.rotation = Math.sin(q.t * 7 + q.w) * .5; }
  // first person: the sandwich is his microphone; everybody else sees their own hands go up
  const sg = singing(); hero.micK = (hero.micK || 0) + ((sg ? 1 : 0) - (hero.micK || 0)) * Math.min(1, dt * 9); micView.visible = hero.micK > .03 && state.dead <= 0; if (micView.visible) { const k = hero.micK; micView.position.set(-.21 + Math.sin(gameT * 5) * .012 * k, -.62 + k * .36 + Math.sin(gameT * 10) * .008, -.5); micView.rotation.set(-.3, .25, .25 + Math.sin(gameT * 5) * .06); }
  const df = state.deaf > 0 && state.dead <= 0; hero.earK = (hero.earK || 0) + ((df ? 1 : 0) - (hero.earK || 0)) * Math.min(1, dt * 12); earViews.forEach((m, i) => { m.visible = hero.earK > .03 && state.dead <= 0; if (!m.visible) return; const q = i ? 1 : -1, k = hero.earK, w = Math.min(.62, camera.aspect * .36); m.position.set(q * (w - k * .05 + Math.sin(gameT * 21) * .005), -.62 + k * .5, -.5); m.rotation.set(-.15, q * -.25, q * (.5 - k * .32) + Math.sin(gameT * 17 + i) * .015); });
  $('songfx').classList.toggle('on', df);
}
const P2 = e => ({ x: e.pos.x, y: e.y, z: e.pos.z });
const micView = (() => { const S = new THREE.SphereGeometry(1, 14, 10), X = BOX, z3 = [0, 0, 0], HAM = 0xd9505f, sk = 0xe8b18c, o = [[S, [0, .062, 0], z3, [.15, .058, .075], 0xd2934a, 0], [S, [0, .08, .008], z3, [.122, .046, .056], 0xe6b069, 0], [S, [0, -.038, 0], z3, [.146, .042, .073], 0xc08440, 0], [X, [0, .024, 0], z3, [.26, .014, .132], 0xf6e6c2, 0], [X, [0, -.008, 0], z3, [.26, .014, .132], 0xf6e6c2, 0]];
  for (let k = 0; k < 7; k++) { const u = (k - 3) * .037; o.push([S, [u, .004 - (k % 2) * .009, .068 + (k % 3) * .009], [.5, 0, k % 2 ? .3 : -.3], [.029, .013, .033], HAM, .06], [S, [u + .009, .012 - (k % 2) * .01, .086 + (k % 3) * .009], [.5, 0, 0], [.02, .004, .008], 0xf2b3ad, 0]); }
  for (const k of [-1, 0, 1]) o.push([X, [k * .068, .124, .008], [0, .5, 0], [.01, .007, .06], 0x9c6228, 0]);
  o.push([S, [0, -.075, -.01], z3, [.085, .04, .06], sk, 0], ...[-1.5, -.5, .5, 1.5].map(k => [S, [k * .036, -.035, .068], z3, [.02, .042, .022], sk, 0]), [S, [-.13, -.02, .02], [0, 0, .5], [.024, .05, .026], sk, 0], limb([0, -.09, -.02], [-.1, -.45, .16], .05, .065, sk)); const m = new THREE.Mesh(forge(o), propMat); m.visible = false; camera.add(m); NOMIRROR.push(m); return m; })();
const earViews = [-1, 1].map(q => { const S = new THREE.SphereGeometry(1, 14, 10), z3 = [0, 0, 0], sk = 0xe6b08a, m = new THREE.Mesh(forge([limb([q * .1, -.5, .12], [0, 0, 0], .075, .048, sk), limb([q * .13, -.62, .16], [q * .06, -.3, .07], .095, .075, 0x3b7a86), [S, [q * .01, .06, 0], z3, [.042, .075, .062], sk, 0], ...[0, 1, 2, 3].map(k => [S, [q * .02, .15 + (k === 1 || k === 2 ? .015 : 0), -.045 + k * .03], [0, 0, q * -.15], [.017, .062, .015], sk, 0]), [S, [q * -.015, .075, -.07], [.7, 0, 0], [.018, .045, .018], sk, 0]]), propMat); m.visible = false; camera.add(m); NOMIRROR.push(m); return m; });

