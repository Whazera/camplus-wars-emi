// Turbo sprint: too fast for anybody to stop, and it hurts whoever is in the way
const RUSH_T = 2.4, GREEN = hot(0x62ff8e, 2.4), ranOver = damage('turbo sprint');
const rush = () => { noise(300, 6200, .4, .5, 'bandpass', 0, .8, .05); tone('sawtooth', 90, 420, .5, .16, 0, .04); thump(150, .5, .18); for (let k = 0; k < 9; k++) thump(95 * vary(.1), .24, .06, .12 + k * .11); };
function rushFx(x, y, z) { ring({ x, y, z }, 2.4, 0x62ff8e, .4); _ab.set(x, y + .2, z); burst(_ab, 'wall', 7, 6); sfx(rush, 0, _ab); }
const showRush = online('rush', (p, x, y, z) => rushFx(x, y, z));
let trail = 0;
function sprint() {
  const P = player.pos; state.rushT = RUSH_T; state.rushX = P.x; state.rushZ = P.z; state.rushHit = new Map(); state.runFx = 2;
  rushFx(P.x, player.y, P.z); showRush(P.x, player.y, P.z); rumble(.6, 1, 300);
}
function stepSprint(dt) {
  if (!playing(me) || state.rushT <= 0) return; const P = player.pos;
  state.rushT -= dt; const vx = P.x - state.rushX, vz = P.z - state.rushZ, L = Math.hypot(vx, vz); state.rushX = P.x; state.rushZ = P.z; if (!(L > 5 * dt && L < 3)) return;   // only while really running
  const dx = vx / L, dz = vz / L; trail -= dt;
  if (trail <= 0) { trail = .035; const a = Math.random() * 6.283, r = 1 + Math.random() * 1.6, ox = Math.cos(a) * r, oy = Math.sin(a) * r * .8, D = 9; beam(P.x + dx * D - dz * ox, player.y + 1.5 + oy, P.z + dz * D + dx * ox, P.x + dx * (D - 5) - dz * ox, player.y + 1.5 + oy, P.z + dz * (D - 5) + dx * ox, .014, GREEN, .16); }
  withHit(ranOver, () => { for (const e of enemies) if (!e.dying && Math.abs(e.y - player.y) < 1.6 && Math.hypot(e.pos.x - P.x, e.pos.z - P.z) < 1.6 && gameT - (state.rushHit.get(e) ?? -9) > (e.isPlayer ? 9 : .8)) { state.rushHit.set(e, gameT); damageEnemy(e, 60, false); burst(chest(e), 'flesh', 7); ring({ x: e.pos.x, y: e.y, z: e.pos.z }, 1.8, 0x62ff8e, .3); sfx('smack'); hitFeedback(1); state.shake = Math.max(state.shake, .35); rumble(.9, .5, 140); } });
}
// the streaks the others see behind him
function rushTrail(x, y, z, dx, dz) { for (let k = 0; k < 2; k++) { const o = (Math.random() - .5) * .8, h = .2 + Math.random() * 1.4; beam(x - dz * o, y + h, z + dx * o, x - dx * 3.4 - dz * o, y + h, z - dz * 3.4 + dx * o, .022, GREEN, .22 + Math.random() * .14); } }
function othersSprint(p) {
  if (p.on && !p.dead) { const vx = p.pos.x - (p.rx ?? p.pos.x), vz = p.pos.z - (p.rz ?? p.pos.z), L = Math.hypot(vx, vz); if (L > .02 && L < 4) rushTrail(p.pos.x, p.y, p.pos.z, vx / L, vz / L); }
  p.rx = p.pos.x; p.rz = p.pos.z;
}
function botSprint(b, { d3 }) { if (d3 > 22) return false; b.rushT = RUSH_T; b.hit.clear(); showRush.as(b, b.pos.x, b.y, b.pos.z); }
function botRunsOver(b, dt) { if (b.rushT > 0 && (b.rushT -= dt) > 0) botTouch(b, 36, ranOver); }
