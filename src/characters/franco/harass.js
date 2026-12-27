// Harassment: he picks somebody in sight and turns up right in front of them
const WARP_R = 20, PINK = 0xff8a9a;
const psst = () => { noise(5200, 7400, .3, .07, 'highpass', 0, 1, .01); noise(6400, 5200, .34, .2, 'highpass', .09, 1, .03); thump(140, .5, .16); noise(300, 3800, .24, .16, 'bandpass', 0, 1, .06); };
// where to appear: 5 m in front of them at a random angle up to 45 degrees off their line of sight, nearer only if there is no room; always somewhere they could walk to
function spotFront(x, z, y, yaw) {
  const gy = Math.max(-3, groundUnder(x, z, y, 0)); if (y - gy < 3.5) y = gy; buildFlow([[x, z, y]]); state.flowT = 0; const bx = -Math.sin(yaw), bz = -Math.cos(yaw), a0 = Math.random();
  for (const drop of [1.2, 4]) for (const d of [5, 4, 3, 2.2]) for (let i = 0; i < 13; i++) {
    const a = ((a0 + i * .618) % 1 - .5) * Math.PI / 2, X = x + (bx * Math.cos(a) + bz * Math.sin(a)) * d, Z = z + (bz * Math.cos(a) - bx * Math.sin(a)) * d, h = surfaceAt(X, Z, y, STEP); if (!(h > -1) && !(h > y - .6) || h < y - drop || blockedCirc(X, Z, h, .36, 1.75) || !freeAt(X, Z, h + .02, h + 1.75)) continue;
    const c = cellOf(X, Z), n = c * 3 + levelOf(c, h); if (navDist[n] < 0 || Math.abs(NH[n] - h) > .9 || !segLOS(X, h + 1.5, Z, x, y + 1.2, z)) continue; return { x: X, y: h, z: Z };
  }
  return null;
}
function warpFx(x, y, z, X, Y, Z) { column(x, y, z, PINK); ring({ x, y, z }, 1.6, PINK, .35); column(X, Y, Z, PINK); ring({ x: X, y: Y, z: Z }, 2.2, PINK, .45); _ab.set(X, Y + 1.1, Z); burst(_ab, 'void', 10, 5); sfx(psst, 0, _ab.clone()); }
const showWarp = online('warp', (p, x, y, z, X, Y, Z) => { p.pos.x = p.nx = X; p.y = p.ny = Y; p.pos.z = p.nz = Z; p.vx = p.vz = 0; warpFx(x, y, z, X, Y, Z); });
function harass() {   // whoever is nearest the crosshair and in plain sight
  const o = camera.position; let best = null, bd = 9, far = false; camera.rotation.set(player.pitch, player.yaw, 0, 'YXZ'); camera.updateMatrixWorld();
  for (const e of enemies) { if (e.dying) continue; const c = chest(e), d = c.distanceTo(o); _tv.copy(c).project(camera); if (_tv.z > 1 || Math.abs(_tv.x) > .96 || Math.abs(_tv.y) > .96) continue; const q = Math.hypot(_tv.x * camera.aspect, _tv.y); if (q >= bd || !segLOS(o.x, o.y, o.z, c.x, c.y, c.z) || smokeBlocks(o.x, o.y, o.z, c.x, c.y, c.z)) continue; if (d > WARP_R) { far = true; continue; } bd = q; best = e; }
  const not = t => { sfx('click'); state.note = t; state.noteT = 1.4; return false; }; if (!best) return not(far ? `Too far, ${WARP_R} metres at most` : 'No one in sight');
  const P = player.pos, t = spotFront(best.pos.x, best.pos.z, best.y, best.isPlayer ? best.peer.yaw : best.g.rotation.y + Math.PI); if (!t) return not('No room in front of them');
  const x = P.x, y = player.y, z = P.z; P.x = t.x; P.z = t.z; player.y = state.camY = t.y; player.vy = 0; state.onGround = true; state.airT = 0; state.zoom = 0; state.runFx = 1.6; state.warpT = .2; state.burst = 0; BOT.px = P.x; BOT.pz = P.z;
  const dx = best.pos.x - P.x, dz = best.pos.z - P.z; player.yaw = Math.atan2(-dx, -dz); player.pitch = Math.atan2(best.y + 1.3 * best.sc - t.y - EYE, Math.hypot(dx, dz));
  warpFx(x, y, z, t.x, t.y, t.z); showWarp(x, y, z, t.x, t.y, t.z); rumble(.5, .7, 160);
}
function botHarass(b, { t, d3 }) {
  if (d3 < 6.5 || d3 > WARP_R) return false; const P = b.pos, s = BOT.sims.get(t.id), q = NET.peers.get(t.id), to = spotFront(t.pos.x, t.pos.z, t.y, t.id === NET.me ? player.yaw : s ? s.yaw : q ? q.yaw : 0); if (!to) { b.cd = 1; return false; }
  const x = P.x, y = b.y, z = P.z; P.x = to.x; P.z = to.z; b.y = to.y; b.vy = 0; b.ground = true; b.yaw = Math.atan2(-(t.pos.x - P.x), -(t.pos.z - P.z)); b.path = b.way = null; b.seeT = 0; b.warpT = .2; showWarp.as(b, x, y, z, to.x, to.y, to.z);
}
