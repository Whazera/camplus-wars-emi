// Food theft: snacks fly from the people around into her hands, and half a magazine goes with them
const theft = damage('food theft', { struck: b => b ? robBot(b) : robMe() });
const snatch = () => { noise(700, 1900, .24, .12, 'bandpass', 0, 1.6, .02); tone('sine', 700, 240, .13, .2); };
const munch = () => { for (let k = 0; k < 3; k++) { noise(1700 * vary(.3), 500, .26, .055, 'bandpass', k * .12, 1.5); thump(170, .12, .05, k * .12); } tone('sine', 230, 420, .1, .18, .42); };
const FOOD = (() => { const S = new THREE.SphereGeometry(1, 10, 8), cy = (a, b, h, n = 8) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], H = Math.PI / 2; return [
  forge([[S, [0, .08, 0], z3, [.12, .15, .12], 0xc06a2c, .3], [cy(.025, .025, .2), [0, -.13, 0], z3, 1, 0xf6efe0, .2], [S, [0, -.24, 0], z3, .04, 0xf6efe0, .2]]),
  forge([[cy(.2, .2, .04, 3), [0, 0, 0], [H, 0, 0], 1, 0xffc843, .4], ...[[0, .05], [-.06, -.05], [.06, -.05]].map(([x, y]) => [cy(.035, .035, .05), [x, y, 0], [H, 0, 0], 1, 0xd83a2a, .4])]),
  forge([[new THREE.TorusGeometry(.11, .055, 8, 14), [0, 0, 0], z3, 1, 0xd89a5a, .2], [new THREE.TorusGeometry(.11, .045, 8, 14), [0, 0, .022], z3, 1, 0xff7ab8, .5]])]; })();
const snacks = []; for (let i = 0; i < 15; i++) { const m = new THREE.Mesh(FOOD[i % 3], propMat); m.visible = false; scene.add(m); snacks.push({ m, t: 1, a: new THREE.Vector3(), to: null, d: .55 }); }
// to: whose hand they end up in, null for yours
function throwSnack(x, y, z, to) { for (let k = 0; k < 3; k++) { const s = snacks.find(q => q.t >= 1); if (!s) return; s.t = -k * .14; s.a.set(x + (Math.random() - .5) * .5, y + Math.random() * .4, z + (Math.random() - .5) * .5); s.to = to; s.m.visible = true; } }
const showTheft = online('theft', (p, ...at) => { for (let i = 0; i + 2 < Math.min(at.length, 9); i += 3) throwSnack(at[i], at[i + 1], at[i + 2], p); });
function steal() {
  const P = player.pos, o = camera.position, got = enemies.filter(e => !e.dying && Math.hypot(e.pos.x - P.x, e.y - player.y, e.pos.z - P.z) < 9 && segLOS(o.x, o.y, o.z, e.pos.x, e.y + 1.1, e.pos.z)).sort((a, b) => Math.hypot(a.pos.x - P.x, a.pos.z - P.z) - Math.hypot(b.pos.x - P.x, b.pos.z - P.z)).slice(0, 3);
  if (!got.length) { sfx('click'); state.note = 'No one close enough to rob'; state.noteT = 1.2; return false; }
  const at = []; withHit(theft, () => got.forEach(e => { at.push(e.pos.x, e.y + 1.2, e.pos.z); throwSnack(e.pos.x, e.y + 1.2, e.pos.z, null); damageEnemy(e, 45, false); }));
  player.hp = Math.min(maxHp(), player.hp + 10 + got.length * 12); showTheft(...at); hitFeedback(1); sfx(snatch); setTimeout(() => sfx(munch), 430);
}
function botSteal(b, { d3 }) {
  if (d3 > 8.5) return false; const P = b.pos, got = botFoes(b).filter(q => Math.hypot(q.pos.x - P.x, q.y - b.y, q.pos.z - P.z) < 9 && segLOS(P.x, b.y + 1.6, P.z, q.pos.x, q.y + 1.1, q.pos.z)).slice(0, 3); if (!got.length) return false;
  for (const q of got) botDeal(b, q.id, 27, 0, theft); b.hp = Math.min(100, b.hp + 10 + got.length * 12); showTheft.as(b, ...got.flatMap(q => [q.pos.x, q.y + 1.2, q.pos.z]));
}
// what the victim loses
function robMe() {
  if (freeAmmo() || state.cur === KNIFE) return; const g = GUNS[state.cur], n = Math.min(state.ammo[state.cur], Math.ceil(g.mag / 2)); if (n < 1) return;
  state.ammo[state.cur] -= n; state.burst = 0; state.note = n === 1 ? '1 round stolen' : n + ' rounds stolen'; state.noteT = 1.8; updateHUD();
}
function robBot(b) { if (during(b.ch, b.spT > 0).freeAmmo) return; const g = GUNS[b.wp]; b.mag -= Math.ceil(g.mag / 2); if (b.mag <= 0) { b.reT = g.reload; b.mag = g.mag; } }
function stepSnacks(dt) {
  const cam = camera.position;
  for (const s of snacks) { if (s.t >= 1) continue; s.t += dt / s.d; const t = Math.max(0, s.t), tx = s.to ? s.to.pos.x : cam.x, ty = s.to ? s.to.y + 1.5 : cam.y - .3, tz = s.to ? s.to.pos.z : cam.z, k = t * t; s.m.position.set(s.a.x + (tx - s.a.x) * k, s.a.y + (ty - s.a.y) * k + Math.sin(t * Math.PI) * 1.1, s.a.z + (tz - s.a.z) * k); s.m.rotation.set(t * 9, t * 7, 0); s.m.scale.setScalar(s.to ? 1.3 : 1.3 - t * .7); if (s.t >= 1) s.m.visible = false; }
}
function clearSnacks() { for (const s of snacks) { s.t = 1; s.m.visible = false; } }
