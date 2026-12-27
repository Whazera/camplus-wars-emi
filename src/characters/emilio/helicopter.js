// Helicopter: the rotor on his belt throws him into the air and lets him down gently
const ROTOR_GEO = (() => { const X = new THREE.BoxGeometry(1, 1, 1), cy = (a, b, h, n = 12) => new THREE.CylinderGeometry(a, b, h, n), z3 = [0, 0, 0], F = [[cy(.07, .07, .05), [0, 0, 0], z3, 1, 0xc4d2da, 0]]; for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2, c = Math.cos(a), s = Math.sin(a); F.push([X, [c * .52, .01, -s * .52], [.12, a, 0], [.96, .014, .12], 0x39434b, 0], [X, [c * .93, .012, -s * .93], [.12, a, 0], [.14, .016, .122], 0xffc83a, .5]); } return forge(F); })();
const discMat = glowShader('float r=length(vU-.5)*2.; float a=atan(vU.y-.5,vU.x-.5); gl_FragColor=vec4(c*smoothstep(1.,.92,r)*smoothstep(.12,.3,r)*(.35+.3*sin(a*4.-uT*38.)),1.);'); discMat.uniforms.c.value.setRGB(.62, .8, .84);
function makeRotor() { const g = new THREE.Group(), d = new THREE.Mesh(ringGeo, discMat); d.position.y = .02; g.add(new THREE.Mesh(ROTOR_GEO, propMat), d); g.userData.disc = d; return g; }
const myRotor = inHand(makeRotor(), scene);
const whirr = () => { for (let k = 0; k < 26; k++) noise(k % 2 ? 420 : 560, 180, .3 * Math.min(1, (k + 3) / 8) * Math.min(1, (28 - k) / 10), .034, 'lowpass', k * .05, 1.4); tone('sawtooth', 70, 210, .5, .12, 0, .05); tone('sawtooth', 210, 95, .9, .08, .5, .02); noise(400, 2400, .16, .5, 'bandpass', 0, .8, .1); };
function liftFx(x, y, z) { ring({ x, y, z }, 3.2, 0xbfe8ea, .5); _ab.set(x, y + .25, z); burst(_ab, 'wall', 6, 7); sfx(whirr, 0, _ab); }
const showLift = online('lift', (p, x, y, z) => liftFx(x, y, z));
function takeOff() {
  const P = player.pos; state.rotor = 1.7; state.crouchLock = false; player.y += .02; player.vy = 11.5; state.onGround = false; state.airT = .01; state.runFx = 1.7;
  liftFx(P.x, player.y, P.z); showLift(P.x, player.y, P.z); rumble(.7, 1, 500);
}
function botTakeOff(b) {
  if (!b.ground || indoors(b.pos.x, b.pos.z, b.y)) return false;
  b.rotor = 1.7; b.vy = 11.5; b.y += .02; b.ground = false; showLift.as(b, b.pos.x, b.y, b.pos.z);
}
// it stops as soon as he is down again
function touchDown(s, ground) { if (s.rotor > 0 && s.rotor < 1.4 && ground) s.rotor = 0; }
function showRotor(dt) {
  if (state.rotor <= 0) return; const P = player.pos; myRotor.visible = true;
  myRotor.position.set(P.x - Math.sin(player.yaw) * .35, camera.position.y - .56, P.z - Math.cos(player.yaw) * .35); myRotor.rotation.y += dt * 34; myRotor.scale.setScalar(Math.min(1.15, (1.7 - state.rotor) * 9));
}
// everybody else sees it on his belt all the time, folded small until he takes off
function beltRotor() { const r = makeRotor(); r.position.set(0, .97, .19); r.scale.setScalar(.3); return r; }
function othersRotor(p, b, dt) {
  const on = p.on && !p.dead, r = b.worn; r.visible = !p.dead; r.userData.disc.visible = on;
  r.scale.setScalar(r.scale.x + ((on ? 1.05 : .3) - r.scale.x) * Math.min(1, dt * 12)); r.rotation.y += dt * (on ? 34 : 1);
}
