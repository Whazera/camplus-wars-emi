// A cone of freezing mist: drones slow down, then freeze solid and take extra damage
const puffs = []; let next = 0;
function mist() {   // made the first time somebody sprays
  for (let i = 0; i < 48; i++) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: smokeTex, color: hot(0x9fe0ff, 1.5), transparent: true, depthWrite: false, opacity: 0, blending: THREE.AdditiveBlending, fog: false }));
    s.visible = false; scene.add(s); puffs.push({ s, v: new THREE.Vector3(), life: 0 });
  }
}
function puff(from) { if (!puffs.length) mist(); const c = puffs[next++ % puffs.length]; c.s.position.copy(from); c.s.visible = true; c.life = .55; return c.v; }

neonWeapon({
  order: 11, name: 'Cryo Sprayer', note: 'Slows, then freezes',
  dmg: 3, mag: 100, reload: 2, rate: .05, auto: true,
  kick: .0015, xhair: .12, unlock: 22, reach: 8,
  col: 0x7fd4ff, flash: 0x9fdcff, glare: 1.2, base: [.22, -.24, -.42], muzzleZ: -.43,
  pieces: (g, accent, N) => {
    const ice = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, emissive: 0x3aa0ff, emissiveIntensity: .35, roughness: .15 });
    box(g, .1, .11, .38, 0, 0, 0, N.dark);
    cyl(g, .038, .22, 0, .085, .04, ice);
    cyl(g, .03, .22, 0, .01, -.28, N.mid);
    cyl(g, .045, .04, 0, .01, -.41, ice);
    box(g, .06, .13, .07, 0, -.11, .1, N.dark);
  },
  sound: v => { noise(6500 * v, 3200, .17, .1, 'bandpass', 0, .7); tone('sine', 1900 * v, 2300, .06, .016); },
  fire: wp => {
    aimDir(0, _dir);
    const o = camera.position, mp = muzzlePos();
    for (let k = 0; k < 2; k++) puff(mp).copy(_dir).multiplyScalar(10 + Math.random() * 3).add(new THREE.Vector3((Math.random() - .5) * 2.5, (Math.random() - .5) * 2, (Math.random() - .5) * 2.5));
    let res = 0;
    for (const e of enemies) {
      if (e.dying) continue;
      const c = chest(e), cx = c.x - o.x, cy = c.y - o.y, cz = c.z - o.z, L = Math.hypot(cx, cy, cz);
      if (L > 9 || L < .01 || (cx * _dir.x + cy * _dir.y + cz * _dir.z) / L < .93 || !segLOS(o.x, o.y, o.z, c.x, c.y, c.z)) continue;
      e.chill = Math.min(1.5, e.chill + .18); reportFx(e, .18, 0);
      if (e.chill >= 1 && e.frozen <= 0) { e.frozen = 2.5; sfx('freeze'); burst(c, 'ice', 8, 5); }
      damageEnemy(e, wp.dmg, false, true); res = 1;
    }
    return res;
  },
  seen: (from, to, dir) => puff(from).copy(dir).multiplyScalar(11),
  step: dt => {
    for (const c of puffs) {
      if (c.life <= 0) continue;
      c.life -= dt;
      c.s.position.addScaledVector(c.v, dt); c.v.multiplyScalar(.95);
      if (solidPoint(c.s.position.x, c.s.position.y, c.s.position.z)) c.v.multiplyScalar(.2);
      c.s.scale.setScalar(.3 + (.55 - c.life) * 4); c.s.material.opacity = Math.max(0, c.life / .55) * .45;
      if (c.life <= 0) c.s.visible = false;
    }
  },
  clear: () => { for (const c of puffs) { c.life = 0; c.s.visible = false; } }
});
