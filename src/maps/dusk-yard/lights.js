// ---- everything that shines: street lamps, neon signs and tubes, the news ticker, and the canal that mirrors them
const PI2 = Math.PI / 2;
// text, centre, size, which way it faces (radians), colour
const SIGNS = [
  { t: 'DUSK CARGO', x: 20, y: 6.7, z: 38.1, w: 11, h: 2, r: 0, c: 0x2ff0dc },
  { t: 'HOTEL ECLIPSE', x: 93, y: 3.9, z: 36.12, w: 10.5, h: 1.05, r: 0, c: 0xff2f6e },
  { t: 'ROOMS', x: 71.85, y: 6.1, z: 27, w: 4.6, h: 1.3, r: -PI2, c: 0xffb01e },
  { t: 'OPEN ALL DUSK', x: 60, y: 7.2, z: 117.88, w: 26, h: 3.6, r: Math.PI, c: 0xff5a2c },
  { t: 'NO EXIT', x: 117.88, y: 6.6, z: 74, w: 13, h: 3.2, r: -PI2, c: 0xff2f6e },
  { t: 'PORT 7', x: 2.12, y: 7, z: 62, w: 14, h: 3.6, r: PI2, c: 0xd8ff3a },
  { t: 'NOODLES', x: 60, y: 6.6, z: 2.12, w: 12, h: 3, r: 0, c: 0x2ff0dc },
  { t: 'UP HERE', x: 105.88, y: 4.4, z: 63, w: 5, h: 1.3, r: -PI2, c: 0xd8ff3a },
  { t: 'BAR', x: 81, y: 2.2, z: 93.9, w: 2.2, h: 1.1, r: Math.PI, c: 0xff2f6e },
  { t: 'SHED', x: 83, y: 2.8, z: 103.88, w: 2.6, h: .8, r: Math.PI, c: 0x2ff0dc }];
const lamps = []; let ticker = null;
// the light map: warm pools under street lamps and ceiling lights, and painted lines
function yardLight() {
  // street lamps: the ones placed by hand, then more against tall walls
  let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const openGround = i => LO[i] === 0 && !RMP[i] && !has(S1B[i]) && !has(S2B[i]) && MLO[i] === M.ground && ZONE[i] !== ZN.hall;
  const placed = lampSpots.slice(), cand = [];
  for (let z = 1; z < H - 1; z++) for (let x = 1; x < W - 1; x++) {
    const i = z * W + x; if (!openGround(i)) continue;
    for (const [a, b] of NB4) { const j = i + b * W + a; if (LO[j] >= 3.5 && !RMP[j] && !has(S1B[j]) && MLO[j] !== M.container) { cand.push({ cx: x, cz: z, a, b, y: 0, r: rnd() }); break; } }
  }
  cand.sort((u, v) => u.r - v.r);
  for (const c of cand) { if (placed.length >= 30) break; if (placed.some(l => Math.abs(l.cx - c.cx) + Math.abs(l.cz - c.cz) < 9)) continue; placed.push(c); }
  for (const c of placed) {
    const x = cc(c.cx) + c.a * (CELL / 2 - 0.25), z = cc(c.cz) + c.b * (CELL / 2 - 0.25);
    lamps.push(Object.assign({}, c, { x, z, gx: x - c.a * 0.85, gz: z - c.b * 0.85 }));
  }
  const LAMPC = { [ZN.port]: 0xff9a2c, [ZN.plaza]: 0xff3a78, [ZN.scrub]: 0x2ff0dc, [ZN.canal]: 0x2ff0dc, [ZN.lot]: 0xd8ff3a, [ZN.yard]: 0xff5a2c };
  lamps.forEach((l, i) => { l.c = l.y > 0 ? 0xff5a2c : LAMPC[ZONE[l.cz * W + l.cx]] || (i % 2 ? 0x2ff0dc : 0xff7a3c); });
  const rgbOf = hex => `${hex >> 16},${hex >> 8 & 255},${hex & 255}`;
  const lmW = W * PX, lmH = H * PX, s = PX / CELL;
  const pool = (g, x, z, r, rgb, a) => { const gr = g.createRadialGradient(x * s, z * s, 0, x * s, z * s, r * s); gr.addColorStop(0, `rgba(${rgb},${a})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect((x - r) * s, (z - r) * s, 2 * r * s, 2 * r * s); };
  const isIn = i => ZONE[i] === ZN.hall || ZONE[i] === ZN.flat;
  const inPath = g => { g.beginPath(); for (let i = 0; i < N; i++) if (isIn(i)) g.rect((i % W) * PX, ((i / W) | 0) * PX, PX, PX); };
  const t = canvasTex(lmW, lmH, g => {
    g.fillStyle = '#000'; g.fillRect(0, 0, lmW, lmH);
    g.globalCompositeOperation = 'lighter';
    for (const l of lamps) if (l.y === 0) pool(g, l.gx, l.gz, 6.5, rgbOf(l.c), 0.6);
    for (const n of SIGNS) for (let k = -1; k <= 1; k++) pool(g, n.x + Math.sin(n.r) * 2 + Math.cos(n.r) * k * n.w * .3, n.z + Math.cos(n.r) * 2 + Math.sin(n.r) * k * n.w * .3, 3.5 + n.h * 1.6, rgbOf(n.c), 0.4);
    g.globalCompositeOperation = 'source-over';
    g.fillStyle = '#000'; inPath(g); g.fill();               // street light doesn't leak indoors
    const ic = document.createElement('canvas'); ic.width = lmW; ic.height = lmH;
    const h = ic.getContext('2d');
    h.globalCompositeOperation = 'lighter';
    for (const L of ceiling) pool(h, L.x, L.z, L.r, L.x > 70 ? '255,150,120' : '190,240,225', 0.6);
    h.globalCompositeOperation = 'destination-in'; h.fillStyle = '#fff'; inPath(h); h.fill();   // ...and indoor light stays in
    g.globalCompositeOperation = 'lighter'; g.drawImage(ic, 0, 0);
    g.globalCompositeOperation = 'source-over';
    g.strokeStyle = 'rgba(220,220,210,.18)'; g.lineWidth = 2; g.strokeRect(23 * PX, 23 * PX, 14 * PX, 13 * PX);
    g.fillStyle = 'rgba(220,220,200,.22)';
    for (let x = 22; x <= 37; x += 3) { g.fillRect(x * PX, 44 * PX, 2, 4 * PX); g.fillRect(x * PX, 55 * PX, 2, 3 * PX); }
    g.fillStyle = '#000'; g.fillRect(0, 0, lmW, 2); g.fillRect(0, lmH - 2, lmW, 2); g.fillRect(0, 0, 2, lmH); g.fillRect(lmW - 2, 0, 2, lmH);
  });
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
function dressYard(root) {
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3(), colr = new THREE.Color(), PI = Math.PI;

  // lamp posts
  const postGeo = new THREE.CylinderGeometry(0.07, 0.09, 4.6, 6); postGeo.translate(0, 2.3, 0);
  const armGeo = new THREE.BoxGeometry(0.1, 0.1, 0.9); armGeo.translate(0, 4.55, -0.45);
  const headGeo = new THREE.BoxGeometry(0.42, 0.12, 0.26); headGeo.translate(0, 4.5, -0.85);
  const bulbGeo = new THREE.PlaneGeometry(0.34, 0.2); bulbGeo.rotateX(Math.PI / 2); bulbGeo.translate(0, 4.43, -0.85);
  const postMat = new THREE.MeshStandardMaterial({ color: 0x1c2228, roughness: 0.35, metalness: 0.7 });
  const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false });
  const posts = new THREE.InstancedMesh(postGeo, postMat, lamps.length);
  const arms = new THREE.InstancedMesh(armGeo, postMat, lamps.length);
  const heads = new THREE.InstancedMesh(headGeo, postMat, lamps.length);
  const bulbs = new THREE.InstancedMesh(bulbGeo, bulbMat, lamps.length);
  // visible shafts of light under every lamp
  const coneGeo = new THREE.CylinderGeometry(0.16, 2.1, 4.3, 14, 1, true);
  const cones = new THREE.InstancedMesh(coneGeo, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT },
    vertexShader: 'attribute vec3 aC; varying vec3 vC; varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ vC=aC; vU=uv; vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.); vP=p.xyz; vN=normalMatrix*mat3(instanceMatrix)*normal; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'varying vec3 vC; varying vec2 vU; varying vec3 vN; varying vec3 vP; void main(){ float e=abs(dot(normalize(vN),normalize(vP))); float a=pow(clamp(vU.y,0.,1.),2.2)*smoothstep(0.,.9,e)*.42*smoothstep(.6,4.,-vP.z); gl_FragColor=vec4(vC*a,1.); }' }), lamps.length);
  const coneC = new Float32Array(lamps.length * 3), up = new THREE.Vector3(0, 1, 0);
  lamps.forEach((l, i) => {
    q.setFromAxisAngle(up, Math.atan2(l.a, l.b));     // the arm points away from what the lamp is fixed to
    mtx.compose(p.set(l.x, l.y, l.z), q, sc.set(1, 1, 1));
    posts.setMatrixAt(i, mtx); arms.setMatrixAt(i, mtx); heads.setMatrixAt(i, mtx); bulbs.setMatrixAt(i, mtx);
    bulbs.setColorAt(i, colr.copy(hot(l.c, 3.2)).addScalar(0.5));
    mtx.makeTranslation(l.gx, l.y + 2.25, l.gz); cones.setMatrixAt(i, mtx); colr.setHex(l.c).toArray(coneC, i * 3);
  });
  // the glow round every bulb: squares that always face the player, all in one draw
  const glowG = new THREE.InstancedBufferGeometry(), sq = new THREE.PlaneGeometry(2.6, 2.6); glowG.index = sq.index; glowG.setAttribute('position', sq.attributes.position); glowG.setAttribute('uv', sq.attributes.uv); glowG.instanceCount = lamps.length;
  glowG.setAttribute('at', new THREE.InstancedBufferAttribute(new Float32Array(lamps.flatMap(l => [l.gx, l.y + 4.35, l.gz])), 3)); glowG.setAttribute('aC', new THREE.InstancedBufferAttribute(coneC, 3));
  const glows = new THREE.Mesh(glowG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { map: { value: puffTex } },
    vertexShader: 'attribute vec3 at; attribute vec3 aC; varying vec3 vC; varying vec2 vU; void main(){ vC=aC; vU=uv; vec4 p=modelViewMatrix*vec4(at,1.); p.xy+=position.xy; gl_Position=projectionMatrix*p; }',
    fragmentShader: 'uniform sampler2D map; varying vec3 vC; varying vec2 vU; void main(){ vec4 t=texture2D(map,vU); gl_FragColor=vec4(t.rgb*vC,t.a*.8); }' }));
  glows.frustumCulled = false; root.add(glows);
  coneGeo.setAttribute('aC', new THREE.InstancedBufferAttribute(coneC, 3));
  for (const o of [posts, arms, heads, bulbs, cones]) o.frustumCulled = false;
  posts.castShadow = arms.castShadow = heads.castShadow = true;
  root.add(posts, arms, heads, bulbs, cones);

  // neon tubes along roofs, bridges and the canal
  const C = 0x2ff0dc, P = 0xff2f6e, Y = 0xd8ff3a, O = 0xff5a2c, tubes = [];
  const tube = (x0, y0, z0, x1, y1, z1, c) => tubes.push([x0, y0, z0, x1, y1, z1, c]);
  const loopT = (x0, z0, x1, z1, y, c) => { tube(x0, y, z0, x1, y, z0, c); tube(x0, y, z1, x1, y, z1, c); tube(x0, y, z0, x0, y, z1, c); tube(x1, y, z0, x1, y, z1, c); };
  loopT(5.94, 5.94, 50.06, 38.06, 8.62, C); loopT(71.94, 7.94, 112.06, 36.06, 8.8, P);
  loopT(55.95, 55.95, 64.05, 64.05, 4.4, Y); loopT(53.96, 53.96, 66.04, 66.04, 1.08, O);
  tube(54, 7.6, 9.95, 72, 7.6, 9.95, Y); tube(54, 7.6, 12.05, 72, 7.6, 12.05, Y);
  tube(16, 4.62, 81.95, 102, 4.62, 81.95, O); tube(16, 4.62, 86.05, 102, 4.62, 86.05, O);
  tube(92.05, -.3, 52, 92.05, -.3, 118, C); tube(97.95, -.3, 52, 97.95, -.3, 118, C);
  for (const [x, z] of [[106, 60], [112, 60], [106, 66], [112, 66]]) tube(x, 0, z, x, 7.2, z, Y);
  for (const [x, z] of [[6, 38], [50, 38], [72, 36], [112, 36], [72, 8]]) tube(x, 0, z, x, 8.6, z, x < 60 ? C : P);
  tube(2.05, 9.7, 2, 2.05, 9.7, 118, Y); tube(117.95, 9.7, 2, 117.95, 9.7, 118, P); tube(2, 9.7, 2.05, 118, 9.7, 2.05, C); tube(2, 9.7, 117.95, 118, 9.7, 117.95, O);
  const tubeMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: 0xffffff }), tubes.length);
  q.identity();
  tubes.forEach(([x0, y0, z0, x1, y1, z1, c], k) => {
    mtx.compose(p.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2), q, sc.set(Math.abs(x1 - x0) + .07, Math.abs(y1 - y0) + .07, Math.abs(z1 - z0) + .07));
    tubeMesh.setMatrixAt(k, mtx); tubeMesh.setColorAt(k, hot(c, 2.1));
  });
  tubeMesh.frustumCulled = false; root.add(tubeMesh);

  // signs: hollow tube lettering, redrawn once the display face has loaded
  const FACE = "900 96px Anybody, 'Arial Black', Impact, sans-serif";
  const backs = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshStandardMaterial({ color: 0x0a0d10, roughness: .3, metalness: .5 }), SIGNS.length); backs.count = 0; backs.frustumCulled = false; root.add(backs);
  const signs = SIGNS.map(s => {
    const c = document.createElement('canvas'); c.width = 1024; c.height = Math.max(64, Math.min(512, Math.round(1024 * s.h / s.w)));
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(s.w, s.h), new THREE.MeshBasicMaterial({ map: t, color: hot(0xffffff, 1.9), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    m.position.set(s.x, s.y, s.z); m.rotation.y = s.r; root.add(m);
    mtx.compose(p.set(s.x - Math.sin(s.r) * .05, s.y, s.z - Math.cos(s.r) * .05), q.setFromAxisAngle(up, s.r), sc.set(s.w + .3, s.h + .3, 1)); backs.setMatrixAt(backs.count++, mtx);
    s.m = m;
    return () => {
      const g = c.getContext('2d'), w = c.width, h = c.height, col = '#' + s.c.toString(16).padStart(6, '0');
      g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round';
      g.strokeStyle = col; g.lineWidth = Math.max(3, h * .018); g.strokeRect(h * .07, h * .07, w - h * .14, h - h * .14);
      g.font = FACE; const tw = g.measureText(s.t).width, sx = (w - h * .5) / tw, sy = h * .6 / 72;
      g.save(); g.translate(w / 2, h / 2 + h * .03); g.scale(Math.min(sx, sy * 1.9), sy);
      g.shadowColor = col; g.shadowBlur = 26; g.globalAlpha = .28; g.fillStyle = col; g.fillText(s.t, 0, 0); g.globalAlpha = 1;
      g.lineWidth = 6; g.strokeText(s.t, 0, 0); g.shadowBlur = 0; g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.strokeText(s.t, 0, 0); g.restore();
      t.needsUpdate = true;
    };
  });
  // a news ticker that scrolls along both sides of the overpass
  const tick = document.createElement('canvas'); tick.width = 2048; tick.height = 64;
  const tickT = ticker = new THREE.CanvasTexture(tick); tickT.wrapS = THREE.RepeatWrapping; tickT.repeat.set(4, 1);
  const drawTick = () => {
    const g = tick.getContext('2d'); g.fillStyle = '#080402'; g.fillRect(0, 0, 2048, 64); g.fillStyle = '#ff7a30'; g.font = "800 40px Anybody, 'Arial Black', sans-serif"; g.textBaseline = 'middle';
    g.fillText('ECLIPSE IN PROGRESS  ///  STORM WARNING  ///  DRONES HAVE RIGHT OF WAY  ///', 20, 34, 2010);
    g.fillStyle = '#080402'; for (let x = 0; x < 2048; x += 5) g.fillRect(x, 0, 1.4, 64); for (let y = 0; y < 64; y += 5) g.fillRect(0, y, 2048, 1.4); tickT.needsUpdate = true;
  };
  for (const [z, r] of [[81.94, PI], [86.06, 0]]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(86, .5), new THREE.MeshBasicMaterial({ map: tickT, color: hot(0xffffff, 1.7) })); m.position.set(59, 4.93, z); m.rotation.y = r; root.add(m); }
  const drawSigns = () => { signs.forEach(f => f()); drawTick(); };
  drawSigns();
  if (document.fonts && document.fonts.load) document.fonts.load('900 96px Anybody').then(drawSigns, () => {});

  // ceiling light panels indoors
  const fx = [];
  for (const L of ceiling) for (const y of L.ys) fx.push([L.x, y, L.z]);
  const fixtures = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.05, 0.16), new THREE.MeshBasicMaterial({ color: hot(0xffd2a0, 2.2) }), fx.length);
  q.identity();
  fx.forEach(([x, y, z], k) => { mtx.compose(p.set(x, y, z), q, sc.set(1, 1, 1)); fixtures.setMatrixAt(k, mtx); });
  fixtures.frustumCulled = false; root.add(fixtures);

  // canal water: reflects the world, with glowing veins drifting through it
  const water = new THREE.Mesh(new THREE.PlaneGeometry(3 * CELL, 33 * CELL), new THREE.ShaderMaterial({ transparent: true, uniforms: { tN: U.tN, uT: U.uT, tRef: U.tRef, uRefM: U.uRefM, uRefOn: { value: 1 } },
    vertexShader: 'varying vec3 vW; void main(){ vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }',
    fragmentShader: GL_NOISE + `uniform float uT; uniform sampler2D tRef; uniform mat4 uRefM; varying vec3 vW;
    void main(){ vec2 p=vW.xz; float a=vn(p*1.7+vec2(0.,uT*.9)), b=vn(p*2.9-vec2(uT*.4,uT*.7)); vec2 n=vec2(a-.5,b-.5);
    float v=pow(1.-abs(fbm(p*.9+n*.8+vec2(0.,uT*.25))*2.-.95),14.);
    vec4 r=uRefM*vec4(vW,1.); vec3 rf=min(texture2D(tRef,r.xy/r.w+n*.09).rgb,vec3(4.)); vec3 vd=normalize(cameraPosition-vW);
    float fr=.2+.8*pow(1.-max(vd.y,0.),3.); gl_FragColor=vec4(vec3(.01,.07,.08)+rf*fr+vec3(.1,1.3,1.05)*v*.8,.93); }` }));
  water.rotation.x = -Math.PI / 2; water.position.set(47 * CELL + CELL / 2, -2.3, 26 * CELL + 33 * CELL / 2);
  root.add(water); NOMIRROR.push(water);
}
// the ticker runs, and one tired sign flickers
function stepSigns(t) { ticker.offset.x = (t * .02) % 1; SIGNS[4].m.material.opacity = CALM ? 1 : (Math.sin(t * 1.7) > -.92 ? 1 : .35); }
