// Trouser flash: whoever is close, in plain sight and looking his way covers their eyes for a moment, see dazzle()
const FLASH_R = 12;
const drop = () => { noise(900, 5200, .26, .17, 'bandpass', 0, 2.2, .02); clack(2300, .12, .15); tone('sine', 520, 1500, .2, .15, .14); bell(1976, .1, .34, .24); bell(2637, .07, .3, .3); };
function flashFx(x, y, z, mine) { ring({ x, y, z }, FLASH_R * .5, 0xffb884, .4); sfx(drop, 0, mine ? undefined : _ab.set(x, y + 1, z).clone()); }
const showFlash = online('flash', (p, x, y, z) => { p.moonT = 1.3; flashFx(x, y, z); dazzle(x, y, z, FLASH_R, p.id); });
function flash() {
  const P = player.pos; state.moonT = 1; state.warpT = 1; state.burst = 0; flashFx(P.x, player.y, P.z, true); if (dazzle(P.x, player.y, P.z, FLASH_R, '')) hitFeedback(1);
  showFlash(P.x, player.y, P.z); rumble(.3, .6, 200);
}
function botFlash(b, { d3 }) { if (d3 > 10) return false; b.warpT = 1; showFlash.as(b, b.pos.x, b.y, b.pos.z); }
const beltView = inHand((() => { const S = new THREE.SphereGeometry(1, 12, 8), sk = 0xe9b48e; return new THREE.Mesh(forge([[new THREE.TorusGeometry(.24, .04, 8, 22), [0, 0, 0], [Math.PI / 2, 0, 0], [1, .8, 1], 0x3b5a80, 0], [new THREE.CylinderGeometry(.25, .22, .16, 18, 1, true), [0, -.09, 0], [0, 0, 0], [1, 1, .8], 0x456892, 0], [BOX, [0, .01, -.2], [0, 0, 0], [.07, .06, .03], 0xd8b45a, .3], ...[-1, 1].flatMap(q => [[S, [q * .25, .02, .02], [0, 0, 0], [.045, .06, .06], sk, 0], limb([q * .27, .02, .05], [q * .42, .1, .5], .042, .06, sk)])]), propMat); })());
function holdTrousers() {
  if (state.moonT <= 0) return; beltView.visible = true;
  const t = 1 - state.moonT, k = Math.min(1, Math.max(0, t - .25) / .55); beltView.position.set(0, -.27 - k * k * .55, -.6); beltView.rotation.set(.35, 0, Math.sin(t * 34) * .05 * (1 - k));
}
