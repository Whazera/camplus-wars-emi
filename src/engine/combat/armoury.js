// ================= Armoury =================
// Every weapon folder has been read by now: puts them in order and builds each model once.
sortShelf(GUNS);
const inSlot = s => GUNS.map((g, i) => i).filter(i => GUNS[i].slot === s), PRIM = inSlot('primary'), SECO = inSlot('secondary'), KNIFE = inSlot('knife')[0];
if (!PRIM.length || !SECO.length || KNIFE === undefined) throw Error('The game needs at least a primary weapon, a secondary one and a knife');
// the wave modes hand these out in order; deathmatch lets you choose instead
const LADDER = GUNS.map((g, i) => i).filter(i => !GUNS[i].melee && GUNS[i].unlock < Infinity).sort((a, b) => GUNS[a].unlock - GUNS[b].unlock);
const gunModels = GUNS.map(wp => {
  const g = new THREE.Group(); wp.model(g);
  const h = typeof wp.hands === 'function' ? wp.hands() : wp.hands && [...rightHand(wp.hands[0]), ...(wp.hands[1] ? leftHand(wp.hands[1]) : [])];
  if (h) { const m = new THREE.Mesh(forge(h), gloveMat); m.userData.mine = true; g.add(m); }   // mine: only for whoever holds it, the others see the weapon in the hands of your character
  g.visible = false; camera.add(g); NOMIRROR.push(g); return g;
});
const TRC = GUNS.map(g => hot(g.col, 3.2)), LENSES = GUNS.filter(g => g.lens);   // colour of the trail its bullets leave
const KEYS = ['Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'];   // slots, not weapons: see state.arms
const KEYLBL = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
const muzzle = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.55), new THREE.MeshBasicMaterial({ map: starTex, color: 0xffd27a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false }));
muzzle.visible = false; muzzle.userData.mine = true;

