// ================= What can be done to people =================
// Things that happen to whoever is on the wrong end of an ability, shared by all characters: stuck scrolling (can't move), hands
// on the ears (no weapons), a hand over the eyes, slowed by something sticky, coughing. An ability only has to ask for them.

// ---- stuck scrolling: a little phone hovers over whoever can't move
const stunIcons = []; { const t = canvasTex(64, 96, g => { g.fillStyle = '#0c0e14'; g.fillRect(8, 2, 48, 92); const c = ['#ff2f6e', '#2ff0dc', '#ffb01e']; c.forEach((q, i) => { g.fillStyle = q; g.fillRect(13, 9 + i * 27, 38, 24); }); }); const mt = new THREE.SpriteMaterial({ map: t, color: hot(0xffffff, 1.4), transparent: true, depthWrite: false, fog: false }); for (let i = 0; i < 18; i++) { const s = new THREE.Sprite(mt); s.scale.set(.3, .45, 1); s.visible = false; scene.add(s); stunIcons.push(s); } }
function stunFoe(e, sec, secPlayer) { if (e.isPlayer) { if (myBot(e.peer.id)) botStun(e.peer.id, secPlayer); else ev('z', e.peer.id, r2(secPlayer)); e.zap = secPlayer; } else { e.stunT = Math.max(e.stunT, sec); e.zap = sec; reportFx(e, 0, sec); } }

// ---- sticky ground: whoever makes some keeps it on this list, as { x, y, z, r, t, ghost }. t: seconds left; ghost: somebody else's
const goo = [];
const inGoo = (x, y, z, ghostOnly) => goo.some(q => q.t > 0 && (!ghostOnly || q.ghost) && Math.abs(y - q.y) < 1 && Math.hypot(x - q.x, z - q.z) < q.r * .85);

// ---- coughing, for as long as somebody calls this
function cough(dt) { hero.cough = (hero.cough || 0) - dt; if (hero.cough <= 0) { hero.cough = 1.1; sfx('cough'); } }

// ---- hands on the ears: everybody whose special deafens right now, except `not`
function loud(not) {
  const o = [], r = mySpecial().deafens; if (r && state.dead <= 0 && (not === null || NET.me !== not)) o.push({ x: player.pos.x, y: player.y, z: player.pos.z, r });
  if (NET.on) for (const p of mates()) { const r = !p.dead && p.id !== not && during(p.ch, p.sp).deafens; if (r) o.push({ x: p.pos.x, y: p.y, z: p.pos.z, r }); } return o;
}
const reaches = (q, x, y, z) => Math.hypot(q.x - x, q.y - y, q.z - z) < q.r;
const earViews = [-1, 1].map(q => { const S = new THREE.SphereGeometry(1, 14, 10), z3 = [0, 0, 0], sk = 0xe6b08a, m = new THREE.Mesh(forge([limb([q * .1, -.5, .12], [0, 0, 0], .075, .048, sk), limb([q * .13, -.62, .16], [q * .06, -.3, .07], .095, .075, 0x3b7a86), [S, [q * .01, .06, 0], z3, [.042, .075, .062], sk, 0], ...[0, 1, 2, 3].map(k => [S, [q * .02, .15 + (k === 1 || k === 2 ? .015 : 0), -.045 + k * .03], [0, 0, q * -.15], [.017, .062, .015], sk, 0]), [S, [q * -.015, .075, -.07], [.7, 0, 0], [.018, .045, .018], sk, 0]]), propMat); m.visible = false; camera.add(m); NOMIRROR.push(m); return m; });

// ---- a hand over the eyes: whoever sees something they shouldn't have, and looks its way, covers them for a moment. One hand
// hides the middle of the view, only the edges stay open; the other hand can still shoot, less well by this much
const COVER_AIM = 1.7;
// how strongly someone at (x, y, z) looking along `yaw` is caught by what happens at s, r metres around: 0 not at all, 1 right in front of it
function sawIt(sx, sy, sz, r, x, y, z, yaw) {
  const dx = sx - x, dz = sz - z, d = Math.hypot(dx, sy - y, dz); if (d > r || (yaw !== null && d > .5 && (-Math.sin(yaw) * dx - Math.cos(yaw) * dz) / Math.max(.01, Math.hypot(dx, dz)) < .25)) return 0;
  return segLOS(sx, sy + 1.1, sz, x, y + 1.5, z) && !smokeBlocks(sx, sy + 1.1, sz, x, y + 1.5, z) ? 1 - .5 * d / r : 0;
}
// id: who did it, '' for this player. Everyone works out for themselves whether they saw it; bots are done by whoever runs them. Returns how many did
function dazzle(x, y, z, r, id) {
  let n = 0;
  if (id && NET.dm && state.dead <= 0 && state.safe <= 0 && state.running) { const k = sawIt(x, y, z, r, player.pos.x, player.y, player.pos.z, player.yaw); if (k) { if (!(state.dazT > 0)) state.dazW = .3; state.dazT = Math.max(state.dazT || 0, 1.6 + .9 * k); rumble(.3, .4, 160); } }
  if (NET.dm && BOT.mine) for (const b of BOT.sims.values()) if (b.id !== id && b.dead <= 0 && b.safe <= 0) { const k = sawIt(x, y, z, r, b.pos.x, b.y, b.pos.z, b.yaw); if (k) { b.daz = Math.max(b.daz || 0, 1.3 + .9 * k); n++; } }
  if (!id) for (const e of enemies) { if (e.dying) continue; if (e.isPlayer) { if (!myBot(e.peer.id) && sawIt(x, y, z, r, e.pos.x, e.y, e.pos.z, e.peer.yaw)) n++; } else { const k = sawIt(x, y, z, r, e.pos.x, e.y, e.pos.z, null); if (k) { e.stunT = Math.max(e.stunT, 1.6 * k); reportFx(e, 0, 1.6 * k); n++; } } }
  return n;
}
const covering = () => state.dazT > 0 && !(state.dazW > 0) && state.dead <= 0;
const eyeMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95, metalness: 0, envMapIntensity: .55 });
const eyeHand = (() => { const q = -1;
  // built as one smooth skin: tubes with their own rounded normals, coloured darker in the creases and between the fingers
  const pos = [], nor = [], col = [], c = new THREE.Color(), SK = new THREE.Color(0xc98a64), DK = new THREE.Color(0x7e4430), TIP = new THREE.Color(0xdc9a78);
  const tube = (pts, shade, n = 22, m = 40) => {   // pts: [x, y, z, half height, half depth], smoothed along its length
    const at = t => { const u = t * (pts.length - 1), i = Math.min(pts.length - 2, u | 0), f = u - i, P = k => pts[Math.max(0, Math.min(pts.length - 1, k))]; return [0, 1, 2, 3, 4].map(k => { const a = P(i - 1)[k], b = P(i)[k], d = P(i + 1)[k], e = P(i + 2)[k]; return .5 * (2 * b + (d - a) * f + (2 * a - 5 * b + 4 * d - e) * f * f + (3 * b - a - 3 * d + e) * f * f * f); }); };
    const V = []; for (let i = 0; i <= m; i++) { const t = i / m, p = at(t), h = at(Math.min(1, t + .01)), g = at(Math.max(0, t - .01)), dx = h[0] - g[0], dy = h[1] - g[1], l = Math.hypot(dx, dy) || 1, cap = Math.sqrt(Math.max(0, 1 - (1 - Math.min(1, t / .1)) ** 2)), row = []; for (let k = 0; k <= n; k++) { const a = k / n * 6.2832, sa = Math.sin(a), ca = Math.cos(a), r = Math.max(.02, cap); row.push({ p: [p[0] - dy / l * ca * p[3] * r, p[1] + dx / l * ca * p[3] * r, p[2] + sa * p[4] * r], n: [-dy / l * ca - (1 - cap) * dx / l, dx / l * ca - (1 - cap) * dy / l, sa], t, sa, ca }); } V.push(row); }
    for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) for (const [y, x] of q < 0 ? [[i, k], [i + 1, k], [i + 1, k + 1], [i, k], [i + 1, k + 1], [i, k + 1]] : [[i, k], [i + 1, k + 1], [i + 1, k], [i, k], [i, k + 1], [i + 1, k + 1]]) { const v = V[y][x]; pos.push(v.p[0] * q, v.p[1], v.p[2]); nor.push(v.n[0] * q, v.n[1], v.n[2]); shade(v); col.push(c.r, c.g, c.b); }
  };
  const near = (t, at, w) => Math.exp(-(((t - at) / w) ** 2)), finger = v => { c.copy(SK).lerp(TIP, near(v.t, .06, .12) * .7); c.lerp(DK, Math.min(.85, Math.pow(Math.abs(v.ca), 3) * .55 + Math.max(0, v.sa) * (near(v.t, .33, .012) + near(v.t, .36, .01) * .7 + near(v.t, .63, .012) + near(v.t, .665, .01) * .7) * .8)); };
  tube([[.3, .02, -.09, .42, .05], [.5, .02, -.08, .54, .06], [.9, .02, -.07, .56, .06], [1.3, 0, -.06, .5, .06]], () => c.copy(DK).multiplyScalar(.55));   // nothing shows between the fingers
  [[.33, .5, .42], [.17, .185, .14], [.16, -.135, -.12], [.29, -.43, -.36]].forEach(([x, y, y2], i) => { const r = i === 3 ? .148 : .168; tube([[x, y - .03, -.07, r * .74, r * .7], [x + .13, y, -.03, r * .92, r * .85], [x + .34, y + .015, .03, r, r * .95], [x + .46, y + .015, .035, r * .94, r * .9], [x + .66, y, .02, r * 1.04, r], [x + .82, (y + y2) / 2, .01, r * 1.06, r], [1.28, y2, 0, r * 1.2, r * 1.15]], finger); });
  const palm = v => { c.copy(SK); c.lerp(TIP, Math.max(0, v.sa) * near(v.t, .3, .25) * .35); c.lerp(DK, Math.min(.8, Math.pow(Math.abs(v.ca), 4) * .5 + Math.max(0, v.sa) * (near(v.t + v.ca * .16, .36, .012) + near(v.t - v.ca * .12, .52, .012)) * .75)); };
  tube([[1.02, .03, .0, .34, .15], [1.16, .03, .01, .56, .2], [1.36, 0, .02, .57, .22], [1.52, -.08, .02, .44, .2], [1.66, -.24, .05, .3, .18], [1.95, -.62, .16, .27, .22], [2.5, -1.4, .4, .32, .28]], palm);
  tube([[.8, -.8, .06, .1, .1], [.93, -.76, .07, .14, .13], [1.12, -.64, .08, .15, .14], [1.3, -.42, .07, .19, .17], [1.42, -.2, .04, .2, .16]], v => { c.copy(SK).lerp(TIP, near(v.t, .06, .15) * .6).lerp(DK, Math.pow(Math.abs(v.ca), 3) * .5); });
  tube([[1.98, -.66, .17, .36, .3], [2.2, -.98, .26, .42, .36], [2.9, -2, .5, .5, .45]], v => { c.setHex(0x2f6671); if (v.t < .2) c.multiplyScalar(.75); });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeBoundingSphere();
  const m = new THREE.Mesh(g, eyeMat); m.visible = false; camera.add(m); NOMIRROR.push(m); return m; })();

const handsUp = { ears: 0, eyes: 0 };   // how far up they are, 0 to 1
function stepStatus(dt) {
  const P = player.pos;
  let n = 0; for (const e of enemies) if (!e.dying && (e.zap = Math.max(0, (e.zap || 0) - dt)) > 0 && n < stunIcons.length) { const s = stunIcons[n++]; s.visible = true; s.position.set(e.pos.x + Math.sin(gameT * 3 + n) * .12, e.y + 2.35 * e.sc, e.pos.z); s.material.rotation = Math.sin(gameT * 4) * .15; } while (n < stunIcons.length) stunIcons[n++].visible = false;
  $('stunfx').classList.toggle('on', state.stun > 0);
  state.deaf = Math.max(0, state.deaf - dt);
  if (NET.dm && state.dead <= 0 && state.safe <= 0 && state.running && loud(NET.me).some(q => reaches(q, P.x, player.y, P.z))) { if (state.deaf <= 0) { rumble(.6, .6, 250); state.burst = 0; } state.deaf = .2; }
  const deaf = state.deaf > 0 && state.dead <= 0, a = handsUp.ears += ((deaf ? 1 : 0) - handsUp.ears) * Math.min(1, dt * 12); $('songfx').classList.toggle('on', deaf);
  earViews.forEach((m, i) => { m.visible = a > .03 && state.dead <= 0; if (!m.visible) return; const q = i ? 1 : -1, w = Math.min(.62, camera.aspect * .36); m.position.set(q * (w - a * .05 + Math.sin(gameT * 21) * .005), -.62 + a * .5, -.5); m.rotation.set(-.15, q * -.25, q * (.5 - a * .32) + Math.sin(gameT * 17 + i) * .015); });
  state.dazT = state.dead > 0 ? 0 : Math.max(0, state.dazT - dt); state.dazW = Math.max(0, state.dazW - dt);   // a moment to take in the sight before the hand goes up
  // measured in half screen heights, so the hand covers the same share of the view on any screen and through any sight
  const on = covering(), k = handsUp.eyes += ((on ? 1 : 0) - handsUp.eyes) * Math.min(1, dt * (on ? 13 : 9)), z = .32, u = z * Math.tan(camera.fov * Math.PI / 360) * Math.min(1, camera.aspect / 1.6), m = eyeHand;
  m.visible = k > .02 && state.dead <= 0; if (m.visible) { m.scale.setScalar(u * 1.36); m.position.set(u * (1.33 - (1 - k) * 3.2 + Math.sin(gameT * 2.3) * .025), u * (.02 + Math.sin(gameT * 8) * .012 - (1 - k) * 1.1), -z); m.rotation.set(0, 0, .06 + (1 - k) * .5 + Math.sin(gameT * 6) * .01); }
}
function clearStatus() { state.deaf = state.dazT = state.dazW = handsUp.ears = handsUp.eyes = 0; for (const m of [...stunIcons, ...earViews, eyeHand]) m.visible = false; for (const id of ['stunfx', 'songfx']) $(id).classList.remove('on'); }
