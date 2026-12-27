// ---- Federico: a sprint that bowls people over, and a scratch card
const RUSH_T = 2.4, RUSH_V = 18, WIN_P = .85, luckyOn = () => hero.ch === 5 && state.spT > 0, freeAmmo = () => beerOn() || luckyOn(), RUSHCOL = hot(0x62ff8e, 2.4), GOLDCOL = hot(0xffc83a, 2.6);
const cardCv = document.createElement('canvas'); cardCv.width = 256; cardCv.height = 176; const cardG = cardCv.getContext('2d'), cardTex = new THREE.CanvasTexture(cardCv); cardTex.encoding = THREE.sRGBEncoding;
function paintCard(k) {   // k: 0..1 how much is scratched off
  const g = cardG, win = state.cardWin; g.fillStyle = '#d42a4a'; g.fillRect(0, 0, 256, 176); g.fillStyle = '#ffcf3a'; for (let i = 0; i < 16; i++) { g.save(); g.translate(128, 34); g.rotate(i / 16 * 6.283); g.globalAlpha = .28; g.fillRect(0, -9, 240, 18); g.restore(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6d8'; g.font = '900 34px Anybody, sans-serif'; g.fillText('LUCKY DUSK', 128, 30); g.font = '800 15px Anybody, sans-serif'; g.fillText(k < 1 ? 'Three sevens win' : win ? 'WINNER' : 'No win this time', 128, 160);
  const sy = win ? ['7', '7', '7'] : state.cardSy || ['7', '3', '7'];
  for (let i = 0; i < 3; i++) {
    const x = 14 + i * 79, q = Math.max(0, Math.min(1, k * 3 - i)); g.fillStyle = '#fffdf2'; g.fillRect(x, 56, 70, 88); g.fillStyle = sy[i] === '7' ? '#d42a4a' : '#5a6470'; g.font = '900 66px Anybody, sans-serif'; g.fillText(sy[i], x + 35, 103);
    if (q < 1) { g.save(); g.beginPath(); for (let r = 0; r < 8; r++) { const o = Math.max(0, Math.min(1, q * 8 - r)); g.rect(x + (r % 2 ? 0 : 70 * o), 56 + r * 11, 70 * (1 - o), 11.5); } g.clip(); g.fillStyle = '#a9b2ba'; g.fillRect(x, 56, 70, 88); g.fillStyle = '#c9d1d8'; for (let r = 0; r < 9; r++) g.fillRect(x + (r * 23) % 58, 60 + r * 9, 12, 3); g.fillStyle = '#7d8790'; g.font = '900 40px Anybody, sans-serif'; g.fillText('?', x + 35, 102); g.restore(); }
  }
  cardTex.needsUpdate = true;
}
const cardView = new THREE.Group(), cardCoin = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .005, 20), new THREE.MeshStandardMaterial({ color: 0xffc83a, roughness: .25, metalness: .9, emissive: 0x5a3a00 }));
{ const sk = 0xdba57c, h = new THREE.Mesh(forge([[BOX, [0, 0, -.004], [0, 0, 0], [.256, .18, .005], 0xf4ead0, 0], [BOX, [-.132, -.03, .01], [0, 0, .25], [.05, .032, .024], sk, 0], ...[0, 1, 2].map(k => [BOX, [-.12, -.06 + k * .034, -.017], [0, 0, 0], [.07, .03, .022], sk, 0]), limb([-.14, -.09, -.02], [-.3, -.42, .2], .044, .06, sk), ...[...Array(9).keys()].map(k => [new THREE.ConeGeometry(.006, .034, 4), [-.165 - k * .014 + (k % 2) * .03, -.14 - k * .028, .02 + k * .018], [1.2, 0, k], 1, 0x14141a, 0])]), propMat), f = new THREE.Mesh(new THREE.PlaneGeometry(.25, .172), new THREE.MeshBasicMaterial({ map: cardTex, color: hot(0xffffff, .95), fog: false }));
  f.position.z = .001; cardCoin.rotation.x = 1.2; cardView.add(h, f, cardCoin); cardView.visible = false; camera.add(cardView); NOMIRROR.push(cardView); }
function doRushFx(x, y, z) { ring({ x, y, z }, 2.4, 0x62ff8e, .4); _ab.set(x, y + .2, z); burst(_ab, 'wall', 7, 6); sfx('rush', 0, _ab); }
function rushTrail(x, y, z, dx, dz) { for (let k = 0; k < 2; k++) { const o = (Math.random() - .5) * .8, h = .2 + Math.random() * 1.4; beam(x - dz * o, y + h, z + dx * o, x - dx * 3.4 - dz * o, y + h, z - dz * 3.4 + dx * o, .022, RUSHCOL, .22 + Math.random() * .14); } }
function winCard() { const P = player.pos; state.spT = CHARS[5].special.time; state.ammo = GUNS.map(g => g.mag); state.reloading = 0; showBanner('Winner!', `Immortal for ${CHARS[5].special.time} seconds, endless ammo`); bannerT = 1.4; sfx('jackpot'); ring({ x: P.x, y: player.y, z: P.z }, 4, 0xffc83a, .5); ev('b', 6, r2(P.x), r2(player.y), r2(P.z)); rumble(.8, .8, 400); updateHUD(); }
function stepFede(dt) {
  const P = player.pos;
  if (state.dead > 0) state.rushT = state.scratchT = 0;
  if (state.rushT > 0) {
    state.rushT -= dt; const vx = P.x - state.rushX, vz = P.z - state.rushZ, L = Math.hypot(vx, vz); state.rushX = P.x; state.rushZ = P.z;
    if (L > 5 * dt && L < 3) {
      const dx = vx / L, dz = vz / L; state.rushFx = (state.rushFx || 0) - dt;
      if (state.rushFx <= 0) { state.rushFx = .035; const a = Math.random() * 6.283, r = 1 + Math.random() * 1.6, ox = Math.cos(a) * r, oy = Math.sin(a) * r * .8, D = 9; beam(P.x + dx * D - dz * ox, player.y + 1.5 + oy, P.z + dz * D + dx * ox, P.x + dx * (D - 5) - dz * ox, player.y + 1.5 + oy, P.z + dz * (D - 5) + dx * ox, .014, RUSHCOL, .16); }
      withHit(AB + 7, () => { for (const e of enemies) if (!e.dying && Math.abs(e.y - player.y) < 1.6 && Math.hypot(e.pos.x - P.x, e.pos.z - P.z) < 1.6 && gameT - (state.rushHit.get(e) ?? -9) > (e.isPlayer ? 9 : .8)) { state.rushHit.set(e, gameT); damageEnemy(e, 60, false); burst(chest(e), 'flesh', 7); ring({ x: e.pos.x, y: e.y, z: e.pos.z }, 1.8, 0x62ff8e, .3); sfx('smack'); hitFeedback(1); state.shake = Math.max(state.shake, .35); rumble(.9, .5, 140); } });
    }
  }
  if (state.scratchT > 0) {
    const was = state.scratchT; state.scratchT -= dt; const t = 1.9 - state.scratchT, k = Math.max(0, Math.min(1, (t - .25) / 1.05)); paintCard(k);
    if (was > .6 && state.scratchT <= .6) { if (state.cardWin) winCard(); else { showBanner('No win', 'Better luck next card'); bannerT = 1.4; sfx('dud'); rumble(.3, .1, 300); } }
    const c = k < 1, s = k * 3 % 1, i = Math.min(2, Math.floor(k * 3)); cardCoin.visible = c; cardCoin.position.set(-.077 + i * .077 + Math.sin(t * 38) * .03, .03 - s * .075, .012);
    const up = Math.min(1, t * 5, Math.max(0, state.scratchT) * 5); cardView.position.set(-.15, -.42 + up * .35, -.46); cardView.rotation.set(-.12, .14, .04 + (c ? Math.sin(t * 38) * .012 : 0));
  }
  cardView.visible = state.scratchT > 0 && state.dead <= 0; $('goldfx').classList.toggle('on', luckyOn() && state.dead <= 0);
}
