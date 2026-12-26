// ---- Davide: a cloud of vape that walks with him, and a call that ends in missiles
const VAPE_T = 5, VAPE_R = 4.2, VAPE_HEX = 0xc79bff, STRIKE_R = 6.5, STRIKE_T = 1.8;
const fumes = []; for (let i = 0; i < 110; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: 0xcdb4f2, transparent: true, depthWrite: false, opacity: 0 })); s.visible = false; scene.add(s); fumes.push({ s, t: 0, d: 1, k: 1, vx: 0, vy: 0, vz: 0 }); } let fumeI = 0;
function fume(x, y, z, me) {
  const f = fumes[fumeI++ % fumes.length], a = Math.random() * 6.283, r = VAPE_R * (me ? .42 + Math.random() * .55 : Math.sqrt(Math.random()) * .95), y1 = me ? .15 + Math.random() * .75 : .2 + Math.random() * 1.6;
  f.s.position.set(x + Math.cos(a) * r, y + y1, z + Math.sin(a) * r); f.t = 0; f.d = 1 + Math.random() * .6; f.k = me ? .8 : .95; f.z = (me ? 1.5 : 1.9) + Math.random() * .9; f.vx = Math.cos(a) * .5 - Math.sin(a) * .7; f.vz = Math.sin(a) * .5 + Math.cos(a) * .7; f.vy = .25 + Math.random() * .4; f.s.material.rotation = Math.random() * 6; f.s.material.color.setHex(Math.random() < .3 ? 0x9fe8cf : 0xcdb4f2).multiplyScalar(MAPS[curMap].smoke); f.s.visible = true;
}
function stepFumes(dt) { for (const f of fumes) { if (!f.s.visible) continue; f.t += dt; const k = f.t / f.d; if (k >= 1) { f.s.visible = false; continue; } f.s.position.x += f.vx * dt; f.s.position.y += f.vy * dt; f.s.position.z += f.vz * dt; f.s.material.rotation += dt * .4; f.s.scale.setScalar(f.z * (.7 + k * 1.3)); f.s.material.opacity = f.k * Math.min(1, k * 6) * (1 - k); } }
const vapeView = new THREE.Mesh((() => { const z3 = [0, 0, 0], sk = 0xe2ad86; return forge([[BOX, [0, 0, 0], z3, [.052, .15, .03], 0x2a2440, 0], [BOX, [0, 0, .0155], z3, [.04, .12, .003], 0xc79bff, .8], [BOX, [0, -.062, .017], z3, [.03, .008, .004], 0x7dffc9, 3.5], [new THREE.CylinderGeometry(.011, .017, .05, 10), [0, .098, 0], z3, 1, 0x14141a, 0], [BOX, [-.012, -.03, -.03], z3, [.085, .1, .035], sk, 0], ...[0, 1, 2].map(k => [BOX, [.038, .02 - k * .032, .004], z3, [.024, .026, .05], sk, 0]), limb([-.03, -.08, -.02], [-.1, -.2, .08], .034, .038, 0xf4f1ea), limb([-.1, -.2, .08], [-.22, -.46, .26], .05, .064, 0x17181d)]); })(), propMat);
vapeView.visible = false; camera.add(vapeView); NOMIRROR.push(vapeView);
const callTex = canvasTex(128, 256, g => { const q = g.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, '#1b2a52'); q.addColorStop(1, '#0a0f1e'); g.fillStyle = q; g.fillRect(0, 0, 128, 256); g.textAlign = 'center'; g.fillStyle = '#9fb0d8'; g.font = '700 13px Anybody, sans-serif'; g.fillText('Incoming call', 64, 34); g.fillStyle = '#5a6ca8'; g.beginPath(); g.arc(64, 88, 32, 0, 7); g.fill(); g.fillStyle = '#e8edff'; g.beginPath(); g.arc(64, 80, 11, 0, 7); g.fill(); g.beginPath(); g.arc(64, 112, 20, Math.PI, 0); g.fill(); g.font = '900 24px Anybody, sans-serif'; g.fillText('The Boss', 64, 152); g.fillStyle = '#e8304a'; g.beginPath(); g.arc(34, 212, 17, 0, 7); g.fill(); g.fillStyle = '#2fd06a'; g.beginPath(); g.arc(94, 212, 17, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 4; for (const [x, r] of [[34, 2.35], [94, 0]]) { g.save(); g.translate(x, 212); g.rotate(r); g.beginPath(); g.arc(3, -3, 9, 1.7, 4.4 - 1.2); g.stroke(); g.restore(); } });
const strikes = [], MISSILE = (() => { const cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0]; return forge([[cy(.22, .22, 1.7), [0, 0, 0], z3, 1, 0xe8ecee, 0], [cy(.225, .225, .16), [0, -.5, 0], z3, 1, 0xd42a3a, .4], [new THREE.ConeGeometry(.22, .6, 12), [0, -1.14, 0], [Math.PI, 0, 0], 1, 0xd42a3a, .5], ...[0, 1, 2, 3].map(k => [BOX, [Math.cos(k * 1.571) * .3, .72, Math.sin(k * 1.571) * .3], [0, -k * 1.571, 0], [.36, .5, .04], 0x39434b, 0]), [cy(.17, .1, .2), [0, .94, 0], z3, 1, 0x20262d, 0]]); })();
for (let i = 0; i < 12; i++) { const m = new THREE.Mesh(MISSILE, propMat), h = halo(0xff8a2a, 3, 3.2); h.position.y = 1.3; m.add(h); m.visible = false; m.frustumCulled = false; scene.add(m); strikes.push({ m, on: false }); }
function addStrike(x, z, owner) {
  const y = surfaceAt(x, z, 60, .3); if (!(y > -Infinity)) return false; const q = strikes.find(o => !o.on) || strikes[0]; Object.assign(q, { on: true, x, y, z, t: STRIKE_T, owner, ringT: 0, floors: [[0, 0], [1.5, 0], [-1.5, 0], [0, 1.5], [0, -1.5]].map(([a, b]) => floorsUnder(x + a, z + b)).reduce((a, b) => b.length > a.length ? b : a), whis: false }); q.m.visible = false; _ab.set(x, y + 1, z); sfx('siren', 0, _ab); return true;
}
// the floors below a target, so that a strike on a building reaches everyone inside it
function floorsUnder(x, z) { const o = []; let y = surfaceAt(x, z, 60, .3); for (let k = 0; k < 4; k++) { const f = surfaceAt(x, z, y - 2.1, 0); if (!(f > -Infinity) || f > y - 2) break; if (freeAt(x, z, f + .05, f + 1.6)) o.push(f); y = f; } return o; }
const indoors = (x, z, y) => surfaceAt(x, z, 60, .3) - y > 2;
function strikeHit(q) {
  const p = new THREE.Vector3(q.x, q.y + 1, q.z), roofed = q.floors.length > 0; let any = false;
  withHit(AB + 9, () => { for (const e of [...enemies]) { if (e.dying) continue; const h = Math.hypot(e.pos.x - q.x, e.pos.z - q.z); if (h > STRIKE_R) continue; const in_ = roofed && indoors(e.pos.x, e.pos.z, e.y), d = in_ ? h : Math.hypot(h, (e.y - q.y) * .8); if (d > STRIKE_R || !in_ && !segLOS(p.x, p.y, p.z, e.pos.x, e.y + 1, e.pos.z)) continue; damageEnemy(e, 200 * (1 - d / STRIKE_R * .65), false); any = true; } });
  picsNear(p, STRIKE_R, 120);
  if (any) hitFeedback(1);
}
const STRIKECOL = hot(0xff2a34, 2.2), FLAMECOL = hot(0xff9a3a, 2.4);
function stepStrikes(dt) {
  for (const q of strikes) {
    if (!q.on) continue; q.t -= dt; q.ringT -= dt; if (q.ringT <= 0) { q.ringT = .3; ring({ x: q.x, y: q.y + .02, z: q.z }, STRIKE_R, 0xff2a34, .55); for (const f of q.floors) { ring({ x: q.x, y: f + .02, z: q.z }, STRIKE_R, 0xff2a34, .55); beam(q.x, f, q.z, q.x, f + 2.4, q.z, .07, STRIKECOL, .32); } beam(q.x, q.y, q.z, q.x, q.y + 26, q.z, .05, STRIKECOL, .32); }
    const k = q.t / 1.05; if (k < 1) {
      if (!q.whis) { q.whis = true; _ab.set(q.x, q.y + 5, q.z); sfx('missile', 0, _ab); }
      const ox = q.m.position.x, oy = q.m.position.y, oz = q.m.position.z, was = q.m.visible, h = Math.max(0, k) * 46; q.m.visible = true; q.m.position.set(q.x + h * .22, q.y + 1.2 + h, q.z + h * .12); q.m.rotation.set(.12, gameT * 5 % 6.283, -.21); if (was) beam(ox, oy + 1.2, oz, q.m.position.x, q.m.position.y + 1.2, q.m.position.z, .16, FLAMECOL, .5);
    }
    if (q.t <= 0) {
      q.on = q.m.visible = false; const p = new THREE.Vector3(q.x, q.y + .7, q.z); explode(p, STRIKE_R, 0, 0, true); burst(p, 'fire', 20, 20); ring({ x: q.x, y: q.y, z: q.z }, 11, 0xffb060, .7); const d = Math.hypot(q.x - player.pos.x, q.z - player.pos.z); state.shake = Math.max(state.shake, 1.2 - d / 40);
      for (const f of q.floors) explode(new THREE.Vector3(q.x, f + .9, q.z), 4.5, 0, 0, true);
      if (!q.owner) strikeHit(q); else if (myBot(q.owner)) botStrike(q);
    }
  }
}
// the map he picks targets on: the mouse (or the right stick) moves the pointer while he can still walk
const tac = { open: false, x: .5, y: .5, base: [] }, tacCv = $('tacmap'), tacG = tacCv.getContext('2d'), TQ = 480;
function tacPos() { const V = MAPS[curMap].view; return [(V.x0 + tac.x * V.size) * CELL, (V.z0 + tac.y * V.size) * CELL]; }
function tacOk(x, z) { const i = cellOf(x, z); return i >= 0 && i % W > 0 && i % W < W - 1 && i >= W && i < N - W && MLO[i] !== M.fence && ZONE[i] !== ZN.out && surfaceAt(x, z, 60, .3) > -Infinity; }
function openTac() { tac.open = true; const V = MAPS[curMap].view; tac.x = Math.max(0, Math.min(1, (player.pos.x / CELL - V.x0) / V.size)); tac.y = Math.max(0, Math.min(1, (player.pos.z / CELL - V.z0) / V.size)); tac.base[curMap] = tac.base[curMap] || drawBase(V, TQ); state.clickT = 0; $('tac').hidden = false; $('tachow').textContent = pad.mode === 'pad' ? `R2 strikes, ${padKeys()[1]} hangs up` : 'Click to strike, X to hang up'; drawTac(); }
function closeTac() { if (!tac.open) return; tac.open = false; $('tac').hidden = true; }
function moveTac(dx, dy) { tac.x = Math.max(.01, Math.min(.99, tac.x + dx)); tac.y = Math.max(.01, Math.min(.99, tac.y + dy)); }
function strikeHere() {
  const [x, z] = tacPos(); if (!tacOk(x, z) || !addStrike(x, z, '')) { sfx('click'); return; }
  ev('m', r2(x), r2(z)); state.pol--; sfx('lock'); rumble(.4, .6, 120); if (!state.pol) { state.spT = Math.min(state.spT, .35); }
}
function drawTac() {
  const g = tacG, V = MAPS[curMap].view, s = TQ / (V.size * CELL), X = x => (x - V.x0 * CELL) * s, Z = z => (z - V.z0 * CELL) * s; g.clearRect(0, 0, TQ, TQ); g.drawImage(tac.base[curMap], 0, 0);
  g.strokeStyle = 'rgba(190,240,236,.13)'; g.lineWidth = 1; g.beginPath(); for (let i = 1; i < 8; i++) { g.moveTo(i * 60, 0); g.lineTo(i * 60, TQ); g.moveTo(0, i * 60); g.lineTo(TQ, i * 60); } g.stroke();
  if (NET.coop) for (const p of mates()) if (!p.dead) { g.fillStyle = hexs(PCOL[p.col]); g.beginPath(); g.arc(X(p.pos.x), Z(p.pos.z), 8, 0, 7); g.fill(); }
  g.fillStyle = '#ff3b4e'; if (NET.dm) { g.globalAlpha = Math.max(.25, 1.2 - uav.t / UAV_T); for (const [x, z] of uav.blips) { g.beginPath(); g.arc(X(x), Z(z), 8, 0, 7); g.fill(); } g.globalAlpha = 1; } else for (const e of enemies) if (!e.dying && !e.isPlayer) { g.fillStyle = e.type === 'grunt' ? '#ff2f4e' : '#ffb01e'; g.fillRect(X(e.pos.x) - 5, Z(e.pos.z) - 5, 10, 10); }
  for (const q of strikes) if (q.on && !q.owner) { g.strokeStyle = '#ff2a34'; g.fillStyle = 'rgba(255,42,52,.3)'; g.lineWidth = 3; g.beginPath(); g.arc(X(q.x), Z(q.z), STRIKE_R * s, 0, 7); g.fill(); g.stroke(); }
  g.save(); g.translate(X(player.pos.x), Z(player.pos.z)); g.rotate(-player.yaw); g.fillStyle = '#d8ff3a'; g.beginPath(); g.moveTo(0, -13); g.lineTo(9, 10); g.lineTo(-9, 10); g.fill(); g.restore();
  const [wx, wz] = tacPos(), ok = tacOk(wx, wz), cx = tac.x * TQ, cy = tac.y * TQ, R = STRIKE_R * s; g.strokeStyle = ok ? '#fff' : '#8b98a0'; g.lineWidth = 2.5; g.beginPath(); g.arc(cx, cy, R, 0, 7); g.moveTo(cx - R - 8, cy); g.lineTo(cx - 6, cy); g.moveTo(cx + 6, cy); g.lineTo(cx + R + 8, cy); g.moveTo(cx, cy - R - 8); g.lineTo(cx, cy - 6); g.moveTo(cx, cy + 6); g.lineTo(cx, cy + R + 8); g.stroke();
  const n = state.pol + ' ' + Math.ceil(state.spT); if (tac.key !== n) { tac.key = n; $('tacleft').textContent = `${state.pol} missile${state.pol === 1 ? '' : 's'} left`; $('tactime').textContent = Math.ceil(state.spT) + ' s'; }
}
const vapeSrc = p => p.vape && !p.dead;
function stepDavide(dt) {
  const P = player.pos; if (state.dead > 0) state.vapeT = state.puffT = state.callT = 0;
  if (state.vapeT > 0) {
    state.vapeT -= dt; state.fumeT = (state.fumeT || 0) + dt; while (state.fumeT > .035) { state.fumeT -= .035; fume(P.x, player.y, P.z, true); }
    state.vapeTk -= dt; if (state.vapeTk <= 0) { state.vapeTk = .4; ring({ x: P.x, y: player.y + .02, z: P.z }, VAPE_R, VAPE_HEX, .5); let any = false; withHit(AB + 8, () => { for (const e of [...enemies]) if (!e.dying && Math.abs(e.y - player.y) < 2.2 && Math.hypot(e.pos.x - P.x, e.pos.z - P.z) < VAPE_R + .3 && segLOS(P.x, player.y + 1.2, P.z, e.pos.x, e.y + 1.2, e.pos.z)) { damageEnemy(e, 18, false); any = true; } }); if (any) hitFeedback(1); }
  }
  if (NET.on) for (const p of mates()) if (vapeSrc(p)) { p.fumeT = (p.fumeT || 0) + dt; while (p.fumeT > .03) { p.fumeT -= .03; fume(p.pos.x, p.y, p.pos.z, false); } if (NET.dm && state.dead <= 0 && Math.hypot(p.pos.x - P.x, p.pos.z - P.z) < VAPE_R && Math.abs(p.y - player.y) < 2.2) { hero.cough = (hero.cough || 0) - dt; if (hero.cough <= 0) { hero.cough = 1.1; sfx('cough'); } } }
  stepFumes(dt); stepStrikes(dt);
  state.puffT = Math.max(0, state.puffT - dt); vapeView.visible = state.puffT > 0 && state.dead <= 0; if (vapeView.visible) { const t = 1.2 - state.puffT, k = Math.min(1, t * 5, state.puffT * 4), up = Math.min(1, Math.max(0, t - .12) * 5) * Math.min(1, state.puffT * 3); vapeView.position.set(-.2 + up * .13, -.46 + k * .3 + up * .08, -.42 + up * .05); vapeView.rotation.set(up * .75, .25 - up * .2, -.15 * (1 - up)); }
  const call = hero.ch === 6 && state.spT > 0 && state.dead <= 0; if (state.callT > 0) { state.callT -= dt; if (state.callT <= 0 && call) openTac(); }
  if (tac.open) { if (!call) closeTac(); else { if (state.clickT > 0) { state.clickT = 0; if (state.pol > 0 && !(state.deaf > 0)) strikeHere(); } drawTac(); } }
}

