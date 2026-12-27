// ================= Radar =================
// In deathmatch every rival's position is stamped on it once every three seconds
const UAV_T = 3, uav = { t: 0, blips: [] };
function stepUav(dt) {
  const on = NET.dm && NET.on; if (on === $('uavtag').hidden) $('uavtag').hidden = !on;
  if (!NET.dm || !NET.on) { uav.t = UAV_T - .6; uav.blips.length = 0; return; }
  if (!state.running && state.dead <= 0) return;
  uav.t += dt; if (uav.t < UAV_T) return; uav.t %= UAV_T;
  uav.blips = mates().filter(p => !p.dead && !p.menu).map(p => [p.pos.x, p.pos.z, p.y]); if (uav.blips.length) sfx('ping'); mmT = 0;
}
function drawUav(s) {
  if (!NET.dm || !NET.on) return; const k = Math.min(1, uav.t / .9), px = player.pos.x * s, pz = player.pos.z * s;
  if (k < 1) { mctx.strokeStyle = `rgba(255,70,80,${.75 * (1 - k)})`; mctx.lineWidth = 2; mctx.beginPath(); mctx.arc(px, pz, 4 + k * 120, 0, 7); mctx.stroke(); }
  mctx.globalAlpha = Math.max(0, Math.min(1, 1.35 - uav.t / UAV_T * 1.2)); mctx.fillStyle = mctx.strokeStyle = '#ff3b4e'; mctx.lineWidth = 1.5;
  for (const [x, z, y] of uav.blips) { mctx.beginPath(); mctx.arc(x * s, z * s, 3.4, 0, 7); if (Math.abs(y - player.y) < 2) mctx.fill(); else mctx.stroke(); }   // hollow = other floor
  mctx.globalAlpha = 1;
}
