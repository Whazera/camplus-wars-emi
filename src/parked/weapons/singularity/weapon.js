// A black hole that drags everyone in, grinds them, then implodes
const wells = [];
function holes() {   // made the first time one opens
  for (let i = 0; i < 5; i++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.45, 24, 16), new THREE.MeshBasicMaterial({ color: 0x020004, fog: false }));
    const disk = new THREE.Mesh(new THREE.RingGeometry(.5, 2.3, 64, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { tN: U.tN, uT: U.uT }, vertexShader: 'varying vec2 p; void main(){ p=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
      fragmentShader: GL_NOISE + 'uniform float uT; varying vec2 p; void main(){ float r=length(p), a=atan(p.y,p.x); float w=a+7./r+uT*9./r; float n=vn(vec2(cos(w),sin(w))*3.+r*2.)*.7+vn(vec2(cos(w),sin(w))*8.+r*7.)*.5; float k=smoothstep(.5,.62,r)*smoothstep(2.3,.9,r); gl_FragColor=vec4(mix(vec3(5.,2.4,1.),vec3(1.1,.18,2.8),smoothstep(.55,1.5,r))*pow(n,2.)*k*2.2,1.); }' }));
    disk.rotation.set(1.25, .25, 0); orb.add(disk);
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTex, color: 0x7a30ff, fog: false, transparent: true, opacity: .45, blending: THREE.AdditiveBlending, depthWrite: false }));
    orb.visible = glow.visible = false; scene.add(orb, glow);
    wells.push({ orb, glow, v: new THREE.Vector3(), alive: false });
  }
}
// ghost: somebody else's black hole. It looks the same but does no damage from this browser
function fly(from, dir, dmg, ghost) {
  if (!wells.length) holes(); const w = wells.find(q => !q.alive); if (!w) return;
  w.orb.position.copy(from); w.glow.position.copy(from); w.v.copy(dir).multiplyScalar(15);
  Object.assign(w, { alive: true, ghost, open: false, t: 1.3, dmg }); w.orb.visible = w.glow.visible = true; w.orb.scale.setScalar(.4); w.glow.scale.setScalar(1.2);
}
function openWell(w) { w.open = true; w.t = 3; sfx('well'); }

neonWeapon({
  order: 16, name: 'Singularity', note: 'Drags everyone in',
  dmg: 110, mag: 2, reload: 2.6, rate: 1.2, kick: .05, unlock: 170,
  col: 0xb36bff, flash: 0xb070ff, base: [.24, -.22, -.44], muzzleZ: -.38,
  pieces: (g, accent, N) => {
    box(g, .12, .12, .42, 0, 0, .04, N.dark);
    const orb = g.userData.orb = new THREE.Mesh(new THREE.SphereGeometry(.07, 10, 8), new THREE.MeshStandardMaterial({ color: 0x3a2458, emissive: 0x9a40ff, emissiveIntensity: 2.6 })); orb.position.set(0, .02, -.24); g.add(orb);
    for (const a of [0, 1.57, 3.14, 4.71]) box(g, .012, .012, .2, Math.cos(a) * .085, .02 + Math.sin(a) * .085, -.24, N.steel);
    box(g, .06, .13, .07, 0, -.11, .12, N.dark);
  },
  animate: g => { g.userData.orb.scale.setScalar(1 + Math.sin(gameT * 6) * .15); },
  sound: () => { tone('sine', 60, 210, .28, .5, 0, .06); tone('sawtooth', 110, 38, .5, .13, .2); noise(300, 2200, .2, .26, 'bandpass', 0, 2, .1); thump(130, .75, .4, .24); },
  fire: wp => { aimDir(0, _dir); fly(spawnPoint(_dir, .8), _dir, wp.dmg, false); },
  launched: (from, dir) => fly(from.addScaledVector(dir, .8), dir, 0, true),
  // the finishing pass bends the picture around these points: position, how wide, how strongly
  lens: () => wells.filter(w => w.alive).map(w => ({ p: w.orb.position, r: .95 * w.orb.scale.x, k: w.open ? 1 : .45 })),
  step: dt => {
    for (const w of wells) {
      if (!w.alive) continue;
      const p = w.orb.position;
      if (!w.open) {
        p.addScaledVector(w.v, dt); w.t -= dt;
        if (solidPoint(p.x, p.y, p.z)) { p.addScaledVector(w.v, -dt); openWell(w); }
        else if (w.t <= 0 || nearestEnemy(p, 1.4)) openWell(w);
        w.glow.position.copy(p); continue;
      }
      w.t -= dt;
      const pulse = 1 + Math.sin(gameT * 14) * .08, grow = Math.min(1, (3 - w.t) * 3);
      w.orb.scale.setScalar((.4 + grow * .9) * pulse);
      w.glow.scale.setScalar((1.2 + grow * 5) * pulse); w.glow.material.rotation += dt * 3;
      for (let k = 0; k < 3; k++) {      // debris spiralling in
        const s = sparks[sparkIdx++ % sparks.length], a = Math.random() * Math.PI * 2, r = 3 + Math.random() * 2;
        s.m.material = sparkMats.void; s.m.visible = true; s.g = 0; s.life = .45;
        s.m.position.set(p.x + Math.cos(a) * r, p.y + (Math.random() - .5) * 3, p.z + Math.sin(a) * r);
        s.v.copy(p).sub(s.m.position).multiplyScalar(2.1);
      }
      let any = false;
      for (const e of enemies) {
        if (e.dying) continue;
        const dx = p.x - e.pos.x, dz = p.z - e.pos.z, d = Math.hypot(dx, dz), dy = p.y - (e.y + 1);
        if (d > 8 || Math.abs(dy) > 5) continue;
        if (d > .3 && !NET.client) { const pull = (2 + 6 * (1 - d / 8)) * dt; moveEnt(e.pos, e.y, dx / d * Math.min(pull, d), dz / d * Math.min(pull, d), .38, 1.8 * e.sc); }
        if (d < 5) e.stunT = Math.max(e.stunT, .2);
        if (!w.ghost && Math.hypot(d, dy) < 2.6) { damageEnemy(e, 32 * dt, false, true); any = true; }
      }
      if (w.ghost && NET.dm && state.dead <= 0) { const dx = p.x - player.pos.x, dz = p.z - player.pos.z, d = Math.hypot(dx, dz); if (d < 8 && d > .3 && Math.abs(p.y - player.y - 1) < 5) { const q = (1.5 + 4 * (1 - d / 8)) * dt; moveEnt(player.pos, player.y, dx / d * q, dz / d * q, PR, BODY); } }
      if (any && hitSndT <= 0) hitFeedback(1);
      if (w.t <= 0) { w.alive = false; w.orb.visible = w.glow.visible = false; sfx('implode'); explode(p.clone(), 4.5, w.dmg, .3, w.ghost); if (state.over) return; }
    }
  },
  clear: () => { for (const w of wells) { w.alive = false; w.orb.visible = w.glow.visible = false; } }
});
