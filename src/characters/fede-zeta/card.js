// Scratch card: three sevens win, and for a few seconds nothing can hurt him
const WIN_P = .85, card = { win: false, signs: ['7', '3', '7'] }, gold = tint('radial-gradient(ellipse at center, rgba(255,200,58,0) 52%, rgba(255,176,30,.55) 100%)', 'inset 0 0 0 5px rgba(255,214,90,.75)');
const scrape = () => { for (let k = 0; k < 15; k++) noise(k % 2 ? 3400 : 4600, k % 2 ? 4800 : 3000, .2, .055, 'bandpass', .25 + k * .07, 1.3, .01); };
const jackpot = () => { [784, 988, 1175, 1568].forEach((f, k) => { bell(f, .2, .5, k * .08); }); for (let k = 0; k < 12; k++) bell(2300 * vary(.25), .06, .12, .3 + k * .055); tone('sawtooth', 392, 784, .3, .08, 0, .02); thump(110, .6, .3); };
const dud = () => { [311, 294, 277].forEach((f, k) => tone('sawtooth', f, f * .985, .17, .13, k * .19, .02)); tone('sawtooth', 262, 208, .6, .15, .57, .03); };
const cardCv = document.createElement('canvas'); cardCv.width = 256; cardCv.height = 176; const cardG = cardCv.getContext('2d'), cardTex = new THREE.CanvasTexture(cardCv); cardTex.encoding = THREE.sRGBEncoding;
function paintCard(k) {   // k: 0..1 how much is scratched off
  const g = cardG, win = card.win; g.fillStyle = '#d42a4a'; g.fillRect(0, 0, 256, 176); g.fillStyle = '#ffcf3a'; for (let i = 0; i < 16; i++) { g.save(); g.translate(128, 34); g.rotate(i / 16 * 6.283); g.globalAlpha = .28; g.fillRect(0, -9, 240, 18); g.restore(); }
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff6d8'; g.font = '900 34px Anybody, sans-serif'; g.fillText('LUCKY DUSK', 128, 30); g.font = '800 15px Anybody, sans-serif'; g.fillText(k < 1 ? 'Three sevens win' : win ? 'WINNER' : 'No win this time', 128, 160);
  const sy = win ? ['7', '7', '7'] : card.signs;
  for (let i = 0; i < 3; i++) {
    const x = 14 + i * 79, q = Math.max(0, Math.min(1, k * 3 - i)); g.fillStyle = '#fffdf2'; g.fillRect(x, 56, 70, 88); g.fillStyle = sy[i] === '7' ? '#d42a4a' : '#5a6470'; g.font = '900 66px Anybody, sans-serif'; g.fillText(sy[i], x + 35, 103);
    if (q < 1) { g.save(); g.beginPath(); for (let r = 0; r < 8; r++) { const o = Math.max(0, Math.min(1, q * 8 - r)); g.rect(x + (r % 2 ? 0 : 70 * o), 56 + r * 11, 70 * (1 - o), 11.5); } g.clip(); g.fillStyle = '#a9b2ba'; g.fillRect(x, 56, 70, 88); g.fillStyle = '#c9d1d8'; for (let r = 0; r < 9; r++) g.fillRect(x + (r * 23) % 58, 60 + r * 9, 12, 3); g.fillStyle = '#7d8790'; g.font = '900 40px Anybody, sans-serif'; g.fillText('?', x + 35, 102); g.restore(); }
  }
  cardTex.needsUpdate = true;
}
const cardView = inHand(new THREE.Group()), cardCoin = new THREE.Mesh(new THREE.CylinderGeometry(.021, .021, .005, 20), new THREE.MeshStandardMaterial({ color: 0xffc83a, roughness: .25, metalness: .9, emissive: 0x5a3a00 }));
{ const sk = 0xdba57c, h = new THREE.Mesh(forge([[BOX, [0, 0, -.004], [0, 0, 0], [.256, .18, .005], 0xf4ead0, 0], [BOX, [-.132, -.03, .01], [0, 0, .25], [.05, .032, .024], sk, 0], ...[0, 1, 2].map(k => [BOX, [-.12, -.06 + k * .034, -.017], [0, 0, 0], [.07, .03, .022], sk, 0]), limb([-.14, -.09, -.02], [-.3, -.42, .2], .044, .06, sk), ...[...Array(9).keys()].map(k => [new THREE.ConeGeometry(.006, .034, 4), [-.165 - k * .014 + (k % 2) * .03, -.14 - k * .028, .02 + k * .018], [1.2, 0, k], 1, 0x14141a, 0])]), propMat), f = new THREE.Mesh(new THREE.PlaneGeometry(.25, .172), new THREE.MeshBasicMaterial({ map: cardTex, color: hot(0xffffff, .95), fog: false }));
  f.position.z = .001; cardCoin.rotation.x = 1.2; cardView.add(h, f, cardCoin); }
const showWin = online('win', (p, x, y, z) => { column(x, y, z, 0xffc83a); sfx(jackpot, 0, _ab.set(x, y + 1, z)); });
function scratch() { state.scratchT = 1.9; card.win = Math.random() < WIN_P; card.signs = [['7', '3', '7'], ['7', '7', '4'], ['2', '7', '7'], ['9', '5', '7']][Math.random() * 4 | 0]; paintCard(0); sfx(scrape); }
function win() { const P = player.pos; state.ammo = GUNS.map(g => g.mag); state.reloading = 0; sfx(jackpot); ring({ x: P.x, y: player.y, z: P.z }, 4, 0xffc83a, .5); showWin(P.x, player.y, P.z); rumble(.8, .8, 400); }
function stepCard(dt) {
  if (playing(me) && state.scratchT > 0) scratchOn(dt); gold(playing(me) && state.spT > 0 && state.dead <= 0);
}
function scratchOn(dt) {
  const was = state.scratchT; state.scratchT -= dt; const t = 1.9 - state.scratchT, k = Math.max(0, Math.min(1, (t - .25) / 1.05)); paintCard(k);
  if (was > .6 && state.scratchT <= .6) { if (card.win) startSpecial(); else { showBanner('No win', 'Better luck next card'); bannerT = 1.4; sfx(dud); rumble(.3, .1, 300); } }
  const c = k < 1, s = k * 3 % 1, i = Math.min(2, Math.floor(k * 3)); cardCoin.visible = c; cardCoin.position.set(-.077 + i * .077 + Math.sin(t * 38) * .03, .03 - s * .075, .012);
  const up = Math.min(1, t * 5, Math.max(0, state.scratchT) * 5); cardView.position.set(-.15, -.42 + up * .35, -.46); cardView.rotation.set(-.12, .14, .04 + (c ? Math.sin(t * 38) * .012 : 0));
}
function botCard(b) { if (Math.random() < WIN_P) showWin.as(b, b.pos.x, b.y, b.pos.z); else b.spT = 0; }
