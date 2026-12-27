// ---- the basic ability: high jumps for a few seconds. The jumping itself is in character.js, on and body
const boing = () => { tone('sine', 180, 720, .28, .3); tone('triangle', 360, 1100, .2, .12, .05); };
function jumpHigh() { state.springT = 4; sfx(boing); }

// ---- the special: every stroke of the gong hurts whoever is near
const REACH = 6, stroke = damage('gong', { charge: false });   // what the others read when somebody goes down
const gongSound = () => { bell(150, .9, 1.6); bell(233, .4, 1.1); thump(80, .7, .4); };
// what a stroke looks and sounds like. Your browser does this by itself, the others when showGong tells them
const gongFx = (x, y, z) => { for (const r of [.4, .7, 1]) ring({ x, y: y + .1, z }, REACH * r, 0xffc24a, .3 + r * .3); };
const showGong = online('gong', (p, x, y, z) => { gongFx(x, y, z); sfx(gongSound, 0, { x, y, z }); });
function strike() {
  const { x, z } = player.pos, y = player.y; state.recoil = 1;
  gongFx(x, y, z); sfx(gongSound); showGong(x, y, z); areaHit({ x, y: y + .8, z }, REACH, 60, 0, stroke);
}

// ---- the gong itself. The others see it in your hands (held, in character.js), you see it here
const GONG = forge([[pipe(.2, .2, .03, 20), [0, .1, -.1], [QUARTER, 0, 0], 1, 0xe0a83a, .1], [pipe(.06, .06, .05, 12), [0, .1, -.09], [QUARTER, 0, 0], 1, 0xffd070, .3], [hoop(.22, .016), [0, .1, -.1], AS_IS, 1, 0x8a2a1c, 0]]);
const gong = inHand(new THREE.Mesh(GONG, propMat)); gong.scale.setScalar(.6);
function holdGong() {
  if (!state.shotsLeft || state.deaf > 0) return; gong.visible = true;
  gong.position.set(.2, -.3 + Math.abs(Math.cos(state.bob)) * .01, -.62); gong.rotation.set(state.recoil * .5, 0, 0);
}

// ---- how bots use them: b is the bot, d how far the person is that it is looking at. Answer false when it is not worth it
function botJumpHigh(b, { d }) { if (d < 4) return false; b.springT = 4; }
function botStrike(b, { d }) {
  b.shotCd = .9; const { x, z } = b.pos, y = b.y; showGong.as(b, x, y, z); if (d < REACH) botArea(b, x, y + .8, z, REACH, 50, .5, stroke, true);
}
