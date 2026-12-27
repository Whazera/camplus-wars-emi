// Business call: a phone call, a map of the place, and three missiles wherever he points. style.css is how the map looks
const STRIKE_R = 6.5, STRIKE_T = 1.8, struckBy = damage('business call', { charge: false, blast: true });
const ringing = () => { [0, .34].forEach(o => [1318, 1568, 1318, 1568, 2093].forEach((f, k) => { tone('square', f, f, .055, .07, o + k * .06, .004); tone('sine', f / 2, f / 2, .055, .12, o + k * .06, .004); })); };
const hangup = () => { for (let k = 0; k < 3; k++) tone('sine', 480, 480, .12, .12, k * .2, .005); };
const locked = () => { tone('square', 880, 880, .05, .08, 0, .003); tone('square', 1175, 1175, .05, .08, .07, .003); tone('square', 1568, 1568, .12, .08, .14, .003); };
const siren = () => { for (let k = 0; k < 3; k++) { tone('sawtooth', 520, 940, .26, .13, k * .52, .03); tone('sawtooth', 940, 520, .26, .13, .26 + k * .52, .02); } };
const whistle = () => { tone('sine', 2100, 420, 1.02, .2, 0, .25); tone('sawtooth', 1050, 190, 1.02, .07, 0, .25); noise(1400, 5200, .22, 1.02, 'bandpass', 0, .8, .5); };
const drawCall = g => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#1b2a52'); q.addColorStop(1, '#0a0f1e'); g.fillStyle = q; g.fillRect(0, 0, 128, 256); g.textAlign = 'center'; g.fillStyle = '#9fb0d8'; g.font = '700 13px Anybody, sans-serif'; g.fillText('Incoming call', 64, 34); g.fillStyle = '#5a6ca8'; g.beginPath(); g.arc(64, 88, 32, 0, 7); g.fill(); g.fillStyle = '#e8edff'; g.beginPath(); g.arc(64, 80, 11, 0, 7); g.fill(); g.beginPath(); g.arc(64, 112, 20, Math.PI, 0); g.fill(); g.font = '900 24px Anybody, sans-serif'; g.fillText('The Boss', 64, 152); g.fillStyle = '#e8304a'; g.beginPath(); g.arc(34, 212, 17, 0, 7); g.fill(); g.fillStyle = '#2fd06a'; g.beginPath(); g.arc(94, 212, 17, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; for (const [x, r] of [[34, 2.35], [94, 0]]) { g.save(); g.translate(x, 212); g.rotate(r); g.beginPath(); g.arc(3, -3, 9, 1.7, 4.4 - 1.2); g.stroke(); g.restore(); } };
const callTex = canvasTex(128, 256, drawCall), phone = makePhone(callTex);
const strikes = [], MISSILE = (() => { const cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0]; return forge([[cy(.22, .22, 1.7), [0, 0, 0], z3, 1, 0xe8ecee, 0], [cy(.225, .225, .16), [0, -.5, 0], z3, 1, 0xd42a3a, .4], [new THREE.ConeGeometry(.22, .6, 12), [0, -1.14, 0], [Math.PI, 0, 0], 1, 0xd42a3a, .5], ...[0, 1, 2, 3].map(k => [BOX, [Math.cos(k * 1.571) * .3, .72, Math.sin(k * 1.571) * .3], [0, -k * 1.571, 0], [.36, .5, .04], 0x39434b, 0]), [cy(.17, .1, .2), [0, .94, 0], z3, 1, 0x20262d, 0]]); })();
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(MISSILE, propMat), h = halo(0xff8a2a, 3, 3.2); h.position.y = 1.3; m.add(h); m.visible = false; m.frustumCulled = false; scene.add(m); strikes.push({ m, on: false }); }
function addStrike(x, z, owner) {
  const y = surfaceAt(x, z, 60, .3); if (!(y > -Infinity)) return false; const q = strikes.find(o => !o.on) || strikes[0]; Object.assign(q, { on: true, x, y, z, t: STRIKE_T, owner, ringT: 0, floors: [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([a, b]) => floorsUnder(x + a, z + b)).reduce((a, b) => b.length > a.length ? b : a), whis: false }); q.m.visible = false; _ab.set(x, y + 1, z); sfx(siren, 0, _ab); return true;
}
const showStrike = online('strike', (p, x, z) => { if (strikes.filter(q => q.on && q.owner === p.id).length < 4) addStrike(x, z, p.id); });
// the floors below a target, so that a strike on a building reaches everyone inside it
function floorsUnder(x, z) { const o = []; let y = surfaceAt(x, z, 60, .3); for (let k = 0; k < 4; k++) { const f = surfaceAt(x, z, y - 2.1, 0); if (!(f > -Infinity) || f > y - 2) break; if (freeAt(x, z, f + .05, f + 1.6)) o.push(f); y = f; } return o; }
// how far somebody is from where it falls, or -1 if they are safe from it: outside of its reach, or behind something
function inReach(q, x, y, z) {
  const h = Math.hypot(x - q.x, z - q.z), in_ = q.floors.length > 0 && indoors(x, z, y), d = in_ ? h : Math.hypot(h, (y - q.y) * .8);
  return h > STRIKE_R || d > STRIKE_R || !in_ && !segLOS(q.x, q.y + 1, q.z, x, y + 1, z) ? -1 : d;
}
function strikeHit(q) {
  let any = false; withHit(struckBy, () => { for (const e of [...enemies]) { if (e.dying) continue; const d = inReach(q, e.pos.x, e.y, e.pos.z); if (d >= 0) { damageEnemy(e, 200 * (1 - d / STRIKE_R * .65), false); any = true; } } });
  petsNear(new THREE.Vector3(q.x, q.y + 1, q.z), STRIKE_R, 120); if (any) hitFeedback(1);
}
function botStrikeHit(q) { const b = BOT.sims.get(q.owner); for (const t of botFoes(b)) { const d = inReach(q, t.pos.x, t.y, t.pos.z); if (d >= 0) botDeal(b, t.id, 120 * (1 - d / STRIKE_R * .65), 0, struckBy); } }
const STRIKECOL = hot(0xff2a34, 2.2), FLAMECOL = hot(0xff9a3a, 2.4);
function stepStrikes(dt) {
  for (const q of strikes) {
    if (!q.on) continue; q.t -= dt; q.ringT -= dt; if (q.ringT <= 0) { q.ringT = .3; ring({ x: q.x, y: q.y + .02, z: q.z }, STRIKE_R, 0xff2a34, .55); for (const f of q.floors) { ring({ x: q.x, y: f + .02, z: q.z }, STRIKE_R, 0xff2a34, .55); beam(q.x, f, q.z, q.x, f + 2.4, q.z, .07, STRIKECOL, .32); } beam(q.x, q.y, q.z, q.x, q.y + 26, q.z, .05, STRIKECOL, .32); }
    const k = q.t / 1.05; if (k < 1) {
      if (!q.whis) { q.whis = true; _ab.set(q.x, q.y + 5, q.z); sfx(whistle, 0, _ab); }
      const ox = q.m.position.x, oy = q.m.position.y, oz = q.m.position.z, was = q.m.visible, h = Math.max(0, k) * 46; q.m.visible = true; q.m.position.set(q.x + h * .22, q.y + 1.2 + h, q.z + h * .12); q.m.rotation.set(.12, gameT * 5 % 6.283, -.21); if (was) beam(ox, oy + 1.2, oz, q.m.position.x, q.m.position.y + 1.2, q.m.position.z, .16, FLAMECOL, .5);
    }
    if (q.t <= 0) {
      q.on = q.m.visible = false; const p = new THREE.Vector3(q.x, q.y + .7, q.z); explode(p, STRIKE_R, 0, 0, true); burst(p, 'fire', 20, 20); ring({ x: q.x, y: q.y, z: q.z }, 11, 0xffb060, .7); const d = Math.hypot(q.x - player.pos.x, q.z - player.pos.z); state.shake = Math.max(state.shake, 1.2 - d / 40);
      for (const f of q.floors) explode(new THREE.Vector3(q.x, f + .9, q.z), 4.5, 0, 0, true);
      if (!q.owner) strikeHit(q); else if (myBot(q.owner)) botStrikeHit(q);
    }
  }
}
// ---- the map he picks targets on: the mouse (or the right stick) moves the pointer while he can still walk
const box = panel('tac', '<p><b>Business call</b><span id="tactime"></span></p><canvas id="tacmap" width="480" height="480"></canvas><p><b id="tacleft"></b><span id="tachow"></span></p>');
const tac = { open: false, x: .5, y: .5, base: [] }, tacG = $('tacmap').getContext('2d'), TQ = 480;
function tacPos() { const V = MAPS[curMap].view; return [(V.x0 + tac.x * V.size) * CELL, (V.z0 + tac.y * V.size) * CELL]; }
function tacOk(x, z) { const i = cellOf(x, z); return i >= 0 && i % W > 0 && i % W < W - 1 && i >= W && i < N - W && MLO[i] !== M.fence && ZONE[i] !== ZN.out && surfaceAt(x, z, 60, .3) > -Infinity; }
function openTac() { tac.open = true; const V = MAPS[curMap].view; tac.x = Math.max(0, Math.min(1, (player.pos.x / CELL - V.x0) / V.size)); tac.y = Math.max(0, Math.min(1, (player.pos.z / CELL - V.z0) / V.size)); tac.base[curMap] = tac.base[curMap] || drawBase(V, TQ); state.clickT = 0; box.hidden = false; $('tachow').textContent = pad.mode === 'pad' ? `R2 strikes, ${padKeys()[1]} hangs up` : 'Click to strike, X to hang up'; drawTac(); }
function closeTac() { if (!tac.open) return; tac.open = false; box.hidden = true; }
function moveTac(dx, dy) { tac.x = Math.max(.01, Math.min(.99, tac.x + dx)); tac.y = Math.max(.01, Math.min(.99, tac.y + dy)); }
// while the map is open the mouse doesn't turn the view. true: taken care of
function steerTac(x, y, stick) { if (!tac.open) return false; const k = stick ? .75 : 1 / ($('tacmap').clientWidth || 400); moveTac(x * k, y * k); return true; }
function strikeHere() {
  const [x, z] = tacPos(); if (!tacOk(x, z) || !addStrike(x, z, '')) { sfx('click'); return; }
  showStrike(x, z); state.shotsLeft--; sfx(locked); rumble(.4, .6, 120); if (!state.shotsLeft) state.spT = Math.min(state.spT, .35);
}
function drawTac() {
  const g = tacG, V = MAPS[curMap].view, s = TQ / (V.size * CELL), X = x => (x - V.x0 * CELL) * s, Z = z => (z - V.z0 * CELL) * s; g.clearRect(0, 0, TQ, TQ); g.drawImage(tac.base[curMap], 0, 0);
  g.strokeStyle = 'rgba(190,240,236,.13)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 8; i++) { g.moveTo(i * 60, 0); g.lineTo(i * 60, TQ); g.moveTo(0, i * 60); g.lineTo(TQ, i * 60); } g.stroke();
  if (NET.coop) for (const p of mates()) if (!p.dead) { g.fillStyle = hexs(PCOL[p.col]); g.beginPath(); g.arc(X(p.pos.x), Z(p.pos.z), 8, 0, 7); g.fill(); }
  g.fillStyle = '#ff3b4e'; if (NET.dm) { g.globalAlpha = Math.max(.25, 1.2 - uav.t / UAV_T); for (const [x, z] of uav.blips) { g.beginPath(); g.arc(X(x), Z(z), 8, 0, 7); g.fill(); } g.globalAlpha = 1; } else for (const e of enemies) if (!e.dying && !e.isPlayer) { g.fillStyle = e.type === 'grunt' ? '#ff2f4e' : '#ffb01e'; g.fillRect(X(e.pos.x) - 5, Z(e.pos.z) - 5, 10, 10); }
  for (const q of strikes) if (q.on && !q.owner) { g.strokeStyle = '#ff2a34'; g.fillStyle = 'rgba(255,42,52,.3)'; g.lineWidth = 3; g.beginPath(); g.arc(X(q.x), Z(q.z), STRIKE_R * s, 0, 7); g.fill(); g.stroke(); }
  g.save(); g.translate(X(player.pos.x), Z(player.pos.z)); g.rotate(-player.yaw); g.fillStyle = '#d8ff3a'; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(-9, 10); g.fill(); g.restore();
  const [wx, wz] = tacPos(), ok = tacOk(wx, wz), cx = tac.x * TQ, cy = tac.y * TQ, R = STRIKE_R * s; g.strokeStyle = ok ? '#fff' : '#8b98a0'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.moveTo(cx - R - 8, cy); g.lineTo(cx - 6, cy); g.moveTo(cx + 6, cy); g.lineTo(cx + R + 8, cy); g.moveTo(cx, cy - R - 8); g.lineTo(cx, cy - 6); g.moveTo(cx, cy + 6); g.lineTo(cx, cy + R + 8); g.stroke();
  const n = state.shotsLeft + ' ' + Math.ceil(state.spT); if (tac.key !== n) { tac.key = n; $('tacleft').textContent = `${state.shotsLeft} missile${state.shotsLeft === 1 ? '' : 's'} left`; $('tactime').textContent = Math.ceil(state.spT) + ' s'; }
}
function pickUp() { state.callT = 1; state.clickT = 0; drawCall(callTex.image.getContext('2d')); callTex.needsUpdate = true; sfx(ringing); }
function stepCall(dt) {
  stepStrikes(dt); if (!playing(me)) return; const on = state.spT > 0 && state.dead <= 0;
  if (state.callT > 0) { state.callT -= dt; if (state.callT <= 0 && on) openTac(); }
  if (!tac.open) return; if (!on) { closeTac(); return; }
  if (state.clickT > 0) { state.clickT = 0; if (state.shotsLeft > 0 && !(state.deaf > 0)) strikeHere(); } drawTac();
}
function holdPhone() {
  if (state.callT <= 0) return; const t = 1 - state.callT, k = Math.min(1, t * 6), up = Math.max(0, t - .6) * 2.5; phone.visible = true;
  phone.position.set(-.2 - up * .16, -.42 + k * .33 + up * .06, -.46 + up * .2); phone.rotation.set(-.12, .28 + up * .9, .06 + Math.sin(t * 60) * .03 * (1 - up));
}
function botOrders(b, { t }) { b.shotCd = .5; const e = [4.5, 2.5, 1.2][b.lv]; showStrike.as(b, t.pos.x + gauss() * e, t.pos.z + gauss() * e); }
