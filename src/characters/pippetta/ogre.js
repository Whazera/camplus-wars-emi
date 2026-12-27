// The ogre: huge fists, and jumps that crush whatever they land on
const crushed = damage('ogre', { charge: false });
const roar = () => { tone('sawtooth', 82, 46, .95, .3, 0, .08); tone('sawtooth', 87, 43, .95, .24, 0, .08); noise(480, 130, .5, .8, 'lowpass', 0, 3, .07); thump(75, .9, .7); };
const swing = () => { noise(420, 1300, .2, .11, 'bandpass', 0, 1, .03); };
const fistGeo = (() => { const S = new THREE.SphereGeometry(1, 12, 8), cy = (a, b, h) => new THREE.CylinderGeometry(a, b, h, 12), sk = 0x7a6cb0, z3 = [0, 0, 0]; return forge([[S, [0, 0, 0], z3, [.15, .13, .15], sk, 0], ...[-1.5, -.5, .5, 1.5].map(k => [S, [k * .062, .015, -.12], z3, [.042, .055, .06], 0x8d7fc4, 0]), [S, [-.12, -.03, -.04], [0, 0, .5], [.05, .05, .1], 0x8d7fc4, 0], [cy(.1, .16, .6), [0, -.08, .36], [Math.PI / 2 - .2, 0, 0], 1, 0x574a8c, 0], [cy(.14, .15, .08), [0, -.03, .15], [Math.PI / 2 - .2, 0, 0], 1, 0x4a2f20, 0]]); })();
const mirrored = Object.assign(propMat.clone(), { side: THREE.DoubleSide, onBeforeCompile: propMat.onBeforeCompile, customProgramCacheKey: propMat.customProgramCacheKey });
const fists = [-1, 1].map(s => { const m = new THREE.Mesh(fistGeo, s < 0 ? mirrored : propMat); m.scale.x = s; return inHand(m); });
function wake() { const P = player.pos; player.hp = Math.min(maxHp(), player.hp + 40); state.airT = 0; column(P.x, player.y, P.z, 0xb08cff); burst(_ab.set(P.x, player.y + 1, P.z), 'void', 20, 8); sfx(roar); }
function hit() {
  state.punch = .3; state.hand = state.hand ? 0 : 1; sfx(swing); aimDir(0, _dir); let any = 0;
  withHit(crushed, () => { for (const e of [...enemies]) { if (e.dying) continue; const x = e.pos.x - camera.position.x, y = e.y + 1 - camera.position.y, z = e.pos.z - camera.position.z, L = Math.hypot(x, y, z); if (L < 3.6 && (x * _dir.x + z * _dir.z) / Math.max(.1, Math.hypot(x, z)) > .35) { damageEnemy(e, 85, false); burst(chest(e), 'flesh', 5); any = 1; } } }); if (any) { sfx('smack'); hitFeedback(1); state.shake = Math.max(state.shake, .3); }
}
function slamFx(x, y, z) { _ab.set(x, y + .3, z); burst(_ab, 'wall', 23, 12); ring({ x, y, z }, 7, 0xb08cff, .5); ring({ x, y, z }, 4.5, 0xffffff, .35); shock(_ab, 5.5); sfx('boom', 0, _ab); const d = Math.hypot(x - player.pos.x, z - player.pos.z); state.shake = Math.max(state.shake, Math.max(0, .8 - d / 25)); }
const showSlam = online('slam', (p, x, y, z) => slamFx(x, y, z));
function slam() { const P = player.pos; slamFx(P.x, player.y, P.z); showSlam(P.x, player.y, P.z); rumble(1, 1, 300); areaHit({ x: P.x, y: player.y + .6, z: P.z }, 6.5, 100, 1, crushed); }
function holdFists() {
  if (state.spT <= 0) return;
  fists.forEach((m, i) => { m.visible = !(state.deaf > 0); const s = i ? 1 : -1, k = state.punch > 0 && state.hand === i ? Math.sin((1 - state.punch / .3) * Math.PI) : 0, up = state.onGround ? 0 : .13; m.position.set(s * (.36 - k * .2), -.33 + up + Math.sin(state.bob + i * 3.1) * .02 + k * .12, -.55 - k * .42); m.rotation.set(.1 + up, s * -.12, 0); });
}
