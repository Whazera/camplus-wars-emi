// Bionic dash: a burst of speed straight through people. Moving somebody in a dash is up to the game: dashT says for how many
// seconds, dashX and dashZ which way
const BLUR = hot(0x2ff0dc, 2.6), dashed = damage('bionic dash');
const whoosh = () => { noise(500, 5200, .34, .22, 'bandpass', 0, 1.1, .03); tone('sawtooth', 140, 760, .17, .1); clack(2200, .2); thump(180, .4, .14); };
function dashFx(x, y, z, dx, dz) { for (let k = 0; k < 6; k++) { const o = (Math.random() - .5) * .7, h = .25 + Math.random() * .9; beam(x - dz * o, y + h, z + dx * o, x + dx * 7.5 - dz * o, y + h, z + dz * 7.5 + dx * o, .025, BLUR, .3 + Math.random() * .2); } ring({ x, y, z }, 1.7, 0x2ff0dc, .35); }
const showDash = online('dash', (p, x, y, z, dx, dz) => dashFx(x, y, z, num(dx, -1, 1), num(dz, -1, 1)));
function dash() {
  const P = player.pos, way = pushedWay(); state.dashX = way.x; state.dashZ = way.z; state.dashT = .2; state.dashHit = new Set(); state.runFx = 2.2;
  dashFx(P.x, player.y, P.z, way.x, way.z); showDash(P.x, player.y, P.z, way.x, way.z); sfx(whoosh); rumble(.5, .8, 160);
}
function stepDash() {
  const P = player.pos; if (!playing(me) || state.dashT <= 0) return;
  withHit(dashed, () => { for (const e of enemies) if (!e.dying && !state.dashHit.has(e) && Math.abs(e.y - player.y) < 1.5 && Math.hypot(e.pos.x - P.x, e.pos.z - P.z) < 1.5) { state.dashHit.add(e); damageEnemy(e, 45, false); burst(chest(e), 'arc', 5); hitFeedback(1); } });
}
// a bot goes sideways, or towards you if you are far
function botDash(b, { t, d3: d }) {
  const s = Math.random() < .5 ? 1 : -1, k = d > 6 ? 1 : 0, dx = (t.pos.x - b.pos.x) / d, dz = (t.pos.z - b.pos.z) / d; b.dashX = k ? dx : -dz * s; b.dashZ = k ? dz : dx * s; b.dashT = .2; b.hit.clear();
  showDash.as(b, b.pos.x, b.y, b.pos.z, b.dashX, b.dashZ);
}
