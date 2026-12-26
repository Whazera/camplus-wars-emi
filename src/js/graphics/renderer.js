// ================= Renderer =================
const canvas = document.getElementById('game');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
// how much the graphics may cost. Light is the default, so the game starts smoothly on any computer.
// dpr and px: how finely the world is drawn (px: most pixels). out: most pixels of the finished picture, which is sharpened up
// to the screen's own resolution whatever the world was drawn at. samples: smooth edges
const GFX_LEVELS = {
  light: { n: 'Light', dpr: 1, px: 1.3e6, out: 2.4e6, samples: 4, mirror: false, rays: false, shadows: false },
  normal: { n: 'Normal', dpr: 1, px: 2.1e6, out: 3.2e6, samples: 4, mirror: false, rays: true, shadows: true },
  high: { n: 'High', dpr: 1.5, px: 2.4e6, out: 4.2e6, samples: 4, mirror: true, rays: true, shadows: true } };
let gfx = 'light';
try { const v = localStorage.getItem('camplus-gfx'); if (Object.hasOwn(GFX_LEVELS, v)) gfx = v; } catch (e) {}
const dprFor = (most, px) => Math.min(window.devicePixelRatio || 1, most, Math.sqrt(px / Math.max(1, canvas.clientWidth * canvas.clientHeight)));
const baseDpr = () => dprFor(GFX_LEVELS[gfx].dpr, GFX_LEVELS[gfx].px);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches;
renderer.debug.checkShaderErrors = location.hostname === 'localhost';   // asking whether each shader compiled makes the browser wait for it
renderer.shadowMap.enabled = true; renderer.shadowMap.autoUpdate = false; let shadowTurn = 0;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
let shadowsOn = GFX_LEVELS[gfx].shadows, mirrorOn = GFX_LEVELS[gfx].mirror, raysOn = GFX_LEVELS[gfx].rays;
let renderScale = 1, smoothOn = true;
const scene = new THREE.Scene();
const HAZE = 0x0e3038;
scene.background = new THREE.Color(HAZE);
scene.fog = new THREE.Fog(HAZE, 16, 85);
// Positions are worked out once per frame, and only for what can be seen: most of the scene is hidden spares (missiles,
// smoke, guns) and buildings that never move. Something hidden is marked, so it catches up the moment it is shown.
THREE.Object3D.prototype.updateMatrixWorld = function (force) {
  if (this.matrixAutoUpdate) this.updateMatrix();
  if (this.matrixWorldNeedsUpdate || force) {
    if (this.parent === null) this.matrixWorld.copy(this.matrix); else this.matrixWorld.multiplyMatrices(this.parent.matrixWorld, this.matrix);
    this.matrixWorldNeedsUpdate = false; force = true;
  }
  for (const c of this.children) if (c.visible) c.updateMatrixWorld(force); else if (force) c.matrixWorldNeedsUpdate = true;
};
// everything under root stays where it is now, except what is marked as moving
function freeze(root) { root.traverse(o => { if (o.userData.moves) return; o.updateMatrix(); o.matrixAutoUpdate = false; }); }
// send only the first n items of an instanced mesh to the graphics card, not the whole pool
function sendItems(mesh, n) { mesh.count = n; if (!n) return; for (const a of [mesh.instanceMatrix, mesh.instanceColor]) if (a) { a.updateRange.count = n * a.itemSize; a.needsUpdate = true; } }
const BASE_FOV = 75;
const camera = new THREE.PerspectiveCamera(BASE_FOV, 1, 0.05, 130);
camera.rotation.order = 'YXZ';
scene.add(camera);

// ---- shared GLSL: noise, and a horizon colour used by both the sky and the fog so distant walls melt into the sky
const U = { uT: { value: 0 }, uFlash: { value: 0 }, tTop: { value: null }, tGI: { value: null }, tRef: { value: null }, uRefM: { value: new THREE.Matrix4() }, uRefOn: { value: 0 }, uPlane: { value: 0 }, uWet: { value: 1 }, uBoom: { value: 0 }, tN: { value: null } };
const SUN_SKY = new THREE.Vector3(-0.75, 0.3, 0.35).normalize();
const v3 = v => `vec3(${v.x.toFixed(5)},${v.y.toFixed(5)},${v.z.toFixed(5)})`;
// The random numbers behind the noise are worked out once, into a small texture. One look-up, blended by the graphics
// card, replaces four rounds of arithmetic; the sky alone asks for noise about fifteen times per pixel.
const GL_HASH = 'float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}\n';
const GL_NOISE = `
uniform sampler2D tN;
${GL_HASH}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);return texture2D(tN,(i+f*f*(3.-2.*f)+.5)/256.).r;}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}
`;
const GL_HOR = `
const vec3 SUND=${v3(SUN_SKY)};
vec3 horizon(vec3 d){float s=max(dot(normalize(vec3(d.x,0.,d.z)+1e-5),normalize(vec3(SUND.x,0.,SUND.z))),0.);
return mix(vec3(.05,.2,.24),vec3(1.05,.3,.13),pow(s,3.5));}
`;
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG
varying float fogDepth; varying vec3 vFogD;
#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG
fogDepth = -mvPosition.z; vFogD = mvPosition.xyz * mat3(viewMatrix);
#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG
uniform vec3 fogColor; uniform float fogNear; uniform float fogFar; varying float fogDepth; varying vec3 vFogD;
${GL_HOR}
#endif`;
// Light levels off instead of growing without end: things stay shiny, but the sun on a floor or a wall right under a lamp never blinds
THREE.ShaderChunk.lights_fragment_end += `
#ifdef STANDARD
float lit = max(reflectedLight.directDiffuse.r, max(reflectedLight.directDiffuse.g, reflectedLight.directDiffuse.b));
if (lit > .8) reflectedLight.directDiffuse *= (.8 + (lit - .8) / (1. + (lit - .8) / .3)) / lit;
reflectedLight.directSpecular /= 1. + max(reflectedLight.directSpecular.r, max(reflectedLight.directSpecular.g, reflectedLight.directSpecular.b)) / .36;
#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG
float fogF = 1. - exp(-pow(max(fogDepth - 4., 0.) / fogFar, 1.35) * 1.7);
vec3 hz;
if (fogNear <= 20.) hz = horizon(vFogD) * .85;
else { vec3 fd = vFogD + 1e-5; float fs = max(dot(normalize(fd), SUND), 0.); hz = mix(fogColor, vec3(1.05, .76, .46), fs * fs * fs); }   // the desert map
gl_FragColor.rgb = mix(gl_FragColor.rgb, hz, fogF);
#endif`;

// ---- cheaper lighting, same picture
// A lamp out of reach, switched off or behind the surface adds nothing, so its whole calculation is skipped.
{
  const C = THREE.ShaderChunk, swap = (chunk, from, to) => { if (!C[chunk].includes(from)) throw Error('three.js changed: ' + chunk); C[chunk] = C[chunk].replace(from, to); };
  const body = /getPointDirectLightIrradiance\( pointLight, geometry, directLight \);[\s\S]*?RE_Direct\( directLight, geometry, material, reflectedLight \);/.exec(C.lights_fragment_begin)[0];
  swap('lights_fragment_begin', body, `toLamp = pointLight.position - geometry.position;
		if ( dot( toLamp, toLamp ) < pointLight.distance * pointLight.distance && pointLight.color.r + pointLight.color.g + pointLight.color.b > 0.0 && dot( toLamp, geometry.normal ) > 0.0 ) {
		${body}
		}`);
  swap('lights_fragment_begin', 'PointLight pointLight;', 'PointLight pointLight; vec3 toLamp;');
  // the same for the sun: a face turned away from it needs no shadow, and a shadow is some twenty reads
  const sunS = /directLight\.color \*= all\( bvec2\( directLight\.visible, receiveShadow \) \) \? (getShadow\( directionalShadowMap[^;]*?\)) : 1\.0;/.exec(C.lights_fragment_begin);
  swap('lights_fragment_begin', sunS[0], `if ( receiveShadow && dot( directLight.direction, geometry.normal ) > 0.0 ) directLight.color *= ${sunS[1]};`);
}
// the matching half of smoothEnv: one blended read of the sky instead of four (the blur that makes it still needs the old way)
if (renderer.capabilities.isWebGL2) {
  const C = THREE.ShaderChunk, k = 'cube_uv_reflection_fragment', old = /vec2 f = fract\( uv \);\s*uv \+= 0\.5 - f;/.exec(C[k]), taps = /vec3 tl = [\s\S]*?return mix\( tm, bm, f\.y \);/.exec(C[k]);
  if (!old || !taps) throw Error('three.js changed: ' + k);
  C[k] = C[k].replace(old[0], `#ifdef STANDARD\n\t\tuv += 0.5;\n\t\t#else\n\t\t${old[0]}\n\t\t#endif`).replace(taps[0], `#ifdef STANDARD\n\t\treturn texture2D( envMap, uv ).rgb;\n\t\t#else\n\t\t${taps[0]}\n\t\t#endif`);
}
// a one-off drawing into a texture
function bake(w, h, frag, uniforms, opt) {
  const rt = new THREE.WebGLRenderTarget(w, h, { type: renderer.capabilities.isWebGL2 ? THREE.HalfFloatType : THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, depthBuffer: false, ...opt });
  const m = new THREE.ShaderMaterial({ uniforms, vertexShader: 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }', fragmentShader: 'varying vec2 vU;\n' + frag, depthTest: false, depthWrite: false, blending: THREE.NoBlending });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), m), sc = new THREE.Scene(), was = renderer.getRenderTarget(); q.frustumCulled = false; sc.add(q);
  renderer.setRenderTarget(rt); renderer.render(sc, camera); renderer.setRenderTarget(was); q.geometry.dispose(); m.dispose(); return rt.texture;
}
U.tN.value = bake(256, 256, GL_HASH + 'void main(){ gl_FragColor=vec4(h21(floor(gl_FragCoord.xy)),0.,0.,1.); }', {}, { wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping });

const hemi = new THREE.HemisphereLight(0x57bccb, 0x64283a, 0.78); scene.add(hemi);
const sun = new THREE.DirectionalLight(0xff8a50, 1.75);
const SUN_DIR = new THREE.Vector3(-0.75, 0.46, 0.35).normalize();
sun.castShadow = shadowsOn;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 180 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.04;
scene.add(sun, sun.target);
function updateSun(x, z) {
  // keep the shadow box centred on the player, snapped to shadow texels to avoid shimmer
  const step = 84 / 2048;
  x = Math.round(x / step) * step; z = Math.round(z / step) * step;
  sun.target.position.set(x, 0, z);
  sun.position.set(x + SUN_DIR.x * 90, SUN_DIR.y * 90, z + SUN_DIR.z * 90);
}
const flashLight = new THREE.PointLight(0xffc36b, 0, 14, 2);
camera.add(flashLight);
const boomLight = new THREE.PointLight(0xff7a2c, 0, 24, 2);
scene.add(boomLight);

function canvasTex(w, h, draw, nearest) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  if (nearest) t.magFilter = THREE.NearestFilter;
  return t;
}
function grime(g, w, h, n, a, light) { g.fillStyle = light ? '#fff' : '#000'; for (let i = 0; i < n; i++) { g.globalAlpha = Math.random() * a; const r = 1 + Math.random() * 3; g.fillRect(Math.random() * w, Math.random() * h, r, r); } g.globalAlpha = 1; }
function streaks(g, w, h, n, rgb, a) { for (let i = 0; i < n; i++) { const x = Math.random() * w, y = Math.random() * h * .6, l = h * (.15 + Math.random() * .5), gr = g.createLinearGradient(0, y, 0, y + l); gr.addColorStop(0, `rgba(${rgb},${a * Math.random()})`); gr.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = gr; g.fillRect(x, y, 2 + Math.random() * 9, l); } }
// Each surface is painted three times over: colour (c), relief (b, grey = flat) and glow (e, black = none). What reaches
// the shader is two textures: the colour, and a "detail" one holding which way the relief leans (red, green) and where it
// glows (blue), so a wall costs two reads per pixel instead of five. They are painted when a map first needs them.
const GL_LEAN = `uniform sampler2D tb; uniform sampler2D te; uniform vec2 px; uniform float ke;
  float h(float x, float y){ return texture2D(tb, vU + vec2(x, y) * px).r; }
  void main(){ float a=h(0.,0.), b=h(1.,0.), c=h(0.,1.), d=h(1.,1.); vec2 g=clamp(vec2(b-a+d-c, c-a+d-b)*.5, -.5, .498);
    gl_FragColor=vec4(g+128./255., dot(texture2D(te,vU).rgb,vec3(1.))*ke, 1.); }`;
function surf(w, h, draw) {
  return () => {
    const mk = f => { const k = document.createElement('canvas'); k.width = w; k.height = h; const g = k.getContext('2d'); g.fillStyle = f; g.fillRect(0, 0, w, h); return g; };
    const c = mk('#888'), b = mk('#808080'), e = mk('#000'), out = { size: new THREE.Vector2(w, h), glow: null };
    draw(c, b, e, w, h, out);
    const T = g => { const t = new THREE.CanvasTexture(g.canvas); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
    out.map = T(c); if (out.glow) out.glow = new THREE.Color(out.glow);
    const tb = T(b), te = T(e); tb.generateMipmaps = te.generateMipmaps = false; tb.minFilter = te.minFilter = tb.magFilter = te.magFilter = THREE.NearestFilter;
    out.detail = bake(w, h, GL_LEAN, { tb: { value: tb }, te: { value: te }, px: { value: new THREE.Vector2(1 / w, 1 / h) }, ke: { value: out.glow ? 1 / (out.glow.r + out.glow.g + out.glow.b) : 0 } },
      { type: THREE.UnsignedByteType, wrapS: THREE.RepeatWrapping, wrapT: THREE.RepeatWrapping, minFilter: THREE.LinearMipmapLinearFilter, generateMipmaps: true, anisotropy: 2 });
    tb.dispose(); te.dispose(); return out;
  };
}
const plank = (c, b, s, n, base, v) => { for (let k = 0; k < n; k++) { const y = k * s / n, q = base + (Math.random() - .5) * v | 0; c.fillStyle = `rgb(${q},${q},${q})`; c.fillRect(0, y, s, s / n); const gr = c.createLinearGradient(0, y, 0, y + s / n); gr.addColorStop(0, 'rgba(255,255,255,.22)'); gr.addColorStop(.75, 'rgba(0,0,0,.03)'); gr.addColorStop(1, 'rgba(0,0,0,.42)'); c.fillStyle = gr; c.fillRect(0, y, s, s / n); const g2 = b.createLinearGradient(0, y, 0, y + s / n); g2.addColorStop(0, '#303030'); g2.addColorStop(1, '#e8e8e8'); b.fillStyle = g2; b.fillRect(0, y, s, s / n); } };
const PAINT = {
  panel: surf(256, 256, (c, b, e, s) => { c.fillStyle = '#d3d8d9'; c.fillRect(0, 0, s, s); grime(c, s, s, 900, .05); streaks(c, s, s, 5, '80,90,96', .16); for (const g of [c, b]) { g.fillStyle = g === c ? 'rgba(40,56,64,.5)' : '#404040'; g.fillRect(0, 0, s, 3); g.fillRect(0, s / 2, s, 2); g.fillRect(0, 0, 3, s); } }),
  floor: surf(512, 512, (c, b, e, s) => { c.fillStyle = '#c3c8c7'; c.fillRect(0, 0, s, s); for (let i = 0; i < 5200; i++) { const v = Math.random(), r = .8 + Math.random() * 2.4; c.fillStyle = v < .4 ? 'rgba(70,84,90,.4)' : v < .75 ? 'rgba(255,255,255,.55)' : v < .9 ? 'rgba(176,120,84,.4)' : 'rgba(60,120,124,.45)'; c.fillRect(Math.random() * s, Math.random() * s, r, r); } for (const g of [c, b]) { g.fillStyle = g === c ? 'rgba(60,72,78,.45)' : '#606060'; for (const k of [0, s / 2]) { g.fillRect(0, k, s, 2); g.fillRect(k, 0, 2, s); } } }),
  apron: surf(1024, 1024, (c, b, e, s) => { for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const v = 150 + Math.random() * 16 | 0; c.fillStyle = `rgb(${v},${v + 1},${v - 1})`; c.fillRect(i * s / 2, j * s / 2, s / 2, s / 2); } grime(c, s, s, 9000, .09); grime(c, s, s, 6000, .08, true); for (let k = 0; k < 12; k++) { const x = Math.random() * s, y = Math.random() * s, r = 20 + Math.random() * 70, gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, `rgba(40,44,46,${.08 + Math.random() * .16})`); gr.addColorStop(1, 'rgba(40,44,46,0)'); c.fillStyle = gr; c.fillRect(x - r, y - r, 2 * r, 2 * r); } for (const g of [c, b]) { g.fillStyle = g === c ? 'rgba(46,50,52,.75)' : '#303030'; for (const k of [0, s / 2]) { g.fillRect(0, k, s, 5); g.fillRect(k, 0, 5, s); } } }),
  siding: surf(256, 256, (c, b, e, s) => { plank(c, b, s, 8, 214, 12); grime(c, s, s, 700, .08); streaks(c, s, s, 8, '90,60,40', .28); }),
  sand: surf(512, 512, (c, b, e, s) => { c.fillStyle = '#d3a873'; c.fillRect(0, 0, s, s); grime(c, s, s, 9000, .1); grime(c, s, s, 7000, .16, true); for (let y = 0; y < s; y += 17) { for (const [g, a] of [[c, .1], [b, .4]]) { g.strokeStyle = `rgba(60,30,10,${a})`; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= s; x += 16) g.lineTo(x, y + Math.sin(x / s * 12.566 + y) * 5); g.stroke(); } } }),
  snow: surf(512, 512, (c, b, e, s) => { c.fillStyle = '#b3c0cb'; c.fillRect(0, 0, s, s); for (let i = 0; i < 70; i++) { const x = Math.random() * s, y = Math.random() * s, r = 30 + Math.random() * 80; for (const [g, col] of [[c, Math.random() < .5 ? '255,255,255' : '176,198,216'], [b, Math.random() < .5 ? '255,255,255' : '40,40,40']]) for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) { const X = x + ox, Y = y + oy; if (X + r < 0 || X - r > s || Y + r < 0 || Y - r > s) continue; const gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, `rgba(${col},.22)`); gr.addColorStop(1, `rgba(${col},0)`); g.fillStyle = gr; g.fillRect(X - r, Y - r, 2 * r, 2 * r); } } grime(c, s, s, 2600, .3, true); grime(b, s, s, 5000, .2, true); }),
  rock: surf(512, 512, (c, b, e, s) => { c.fillStyle = '#7c8790'; c.fillRect(0, 0, s, s); for (let i = 0; i < 260; i++) { const x = Math.random() * s, y = Math.random() * s, w = 30 + Math.random() * 90, h = 14 + Math.random() * 50, v = 84 + Math.random() * 78 | 0; for (const [g, col] of [[c, `rgba(${v},${v + 8},${v + 16},.5)`], [b, `rgba(${v + 40},${v + 40},${v + 40},.55)`]]) { g.fillStyle = col; g.beginPath(); g.moveTo(x, y); g.lineTo(x + w, y + h * .3); g.lineTo(x + w * .8, y + h); g.lineTo(x + w * .1, y + h * .8); g.fill(); } } for (let i = 0; i < 26; i++) { const x = Math.random() * s, y = Math.random() * s, w = 40 + Math.random() * 110; c.fillStyle = 'rgba(238,246,251,.75)'; c.beginPath(); c.ellipse(x, y, w / 2, 5 + Math.random() * 8, (Math.random() - .5) * .3, 0, 7); c.fill(); } grime(c, s, s, 5000, .2); grime(b, s, s, 4000, .3); }),
  lawn: surf(512, 512, (c, b, e, s) => { c.fillStyle = '#7f9a4c'; c.fillRect(0, 0, s, s); for (let i = 0; i < 9000; i++) { const x = Math.random() * s, y = Math.random() * s, h = 3 + Math.random() * 7, dry = Math.random() < .3; c.strokeStyle = dry ? `rgba(206,178,96,${.3 + Math.random() * .4})` : `rgba(${70 + Math.random() * 60 | 0},${110 + Math.random() * 60 | 0},${40 + Math.random() * 30 | 0},.65)`; c.lineWidth = 1.4; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (Math.random() - .5) * 5, y - h); c.stroke(); } grime(b, s, s, 7000, .45); grime(b, s, s, 5000, .4, true); }),
  pave: surf(256, 256, (c, b, e, s) => { c.fillStyle = '#c8beb0'; c.fillRect(0, 0, s, s); grime(c, s, s, 2500, .1); grime(c, s, s, 1500, .12, true); for (const g of [c, b]) { g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, 0, s, 4); g.fillRect(0, 0, 4, s); } }),
  fence: surf(256, 256, (c, b, e, s) => { for (let k = 0; k < 8; k++) { const v = 206 + Math.random() * 30 | 0; c.fillStyle = `rgb(${v},${v - 6},${v - 20})`; c.fillRect(k * 32, 0, 32, s); c.fillStyle = 'rgba(40,24,14,.7)'; c.fillRect(k * 32, 0, 3, s); b.fillStyle = '#c8c8c8'; b.fillRect(k * 32 + 3, 0, 29, s); b.fillStyle = '#101010'; b.fillRect(k * 32, 0, 3, s); } c.fillStyle = 'rgba(90,60,40,.28)'; c.fillRect(0, 40, s, 16); c.fillRect(0, 190, s, 16); streaks(c, s, s, 16, '100,60,30', .4); }),
  hedge: surf(256, 256, (c, b, e, s) => { c.fillStyle = '#2f5a33'; c.fillRect(0, 0, s, s); b.fillStyle = '#303030'; b.fillRect(0, 0, s, s); for (let i = 0; i < 1500; i++) { const x = Math.random() * s, y = Math.random() * s, r = 3 + Math.random() * 6, v = Math.random(); c.fillStyle = `rgb(${50 + v * 60 | 0},${95 + v * 75 | 0},${50 + v * 32 | 0})`; c.beginPath(); c.ellipse(x, y, r, r * .55, Math.random() * 3, 0, 7); c.fill(); const q = 90 + v * 165 | 0; b.fillStyle = `rgb(${q},${q},${q})`; b.beginPath(); b.ellipse(x, y, r, r * .55, 0, 0, 7); b.fill(); } }),
  deck: surf(256, 256, (c, b, e, s) => { plank(c, b, s, 8, 176, 22); c.globalCompositeOperation = 'multiply'; c.fillStyle = '#d99a62'; c.fillRect(0, 0, s, s); c.globalCompositeOperation = 'source-over'; grime(c, s, s, 700, .14); }),
  shingle: surf(256, 256, (c, b, e, s) => { for (let y = 0; y < 8; y++) for (let x = -1; x < 8; x++) { const v = 176 + Math.random() * 62 | 0, X = x * 32 + (y % 2) * 16, Y = y * 32; c.fillStyle = `rgb(${v},${v},${v})`; c.fillRect(X, Y, 32, 32); c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(X, Y, 2.5, 32); c.fillRect(X, Y + 28, 32, 4); b.fillStyle = '#c4c4c4'; b.fillRect(X + 3, Y, 29, 27); } }),
  asphalt: surf(512, 512, (c, b, e, s) => {
    c.fillStyle = '#5b5f66'; c.fillRect(0, 0, s, s); grime(c, s, s, 9000, .16, true); grime(c, s, s, 9000, .3); grime(b, s, s, 9000, .35); grime(b, s, s, 6000, .3, true);
    for (const g of [c, b]) { g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 5; g.strokeRect(0, 0, s, s); g.lineWidth = 2.5; g.beginPath(); g.moveTo(40, 160); g.lineTo(130, 190); g.lineTo(190, 330); g.lineTo(320, 380); g.lineTo(350, 512); g.moveTo(190, 330); g.lineTo(110, 420); g.stroke(); }
  }),
  planks: surf(256, 256, (c, b, e, s) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { const v = (x + y) % 2 ? 62 : 96; c.fillStyle = `rgb(${v + 18},${v + 4},${v + 6})`; c.fillRect(x * 64, y * 64, 64, 64); }
    for (const g of [c, b]) { g.fillStyle = 'rgba(0,0,0,.7)'; for (let k = 0; k < 4; k++) { g.fillRect(0, k * 64, s, 3); g.fillRect(k * 64, 0, 3, s); } }
    grime(c, s, s, 900, .15);
  }),
  concrete: surf(512, 512, (c, b, e, s, h, o) => {
    c.fillStyle = '#7e8790'; c.fillRect(0, 0, s, s); grime(c, s, s, 5000, .16); grime(c, s, s, 2500, .1, true); streaks(c, s, s, 26, '10,20,26', .7); grime(b, s, s, 5000, .16);
    for (const g of [c, b]) { g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(0, 0, s, 7); g.fillRect(0, 0, 7, s); g.fillRect(s / 2, 0, 5, s); g.fillRect(0, s * .72, s, 4); }
    for (const x of [40, 216, 296, 472]) for (const y of [40, 330, 410, 476]) { b.fillStyle = '#1c1c1c'; b.beginPath(); b.arc(x, y, 9, 0, 7); b.fill(); c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.arc(x, y, 8, 0, 7); c.fill(); }
    c.fillStyle = '#12181c'; c.fillRect(122, 118, 16, 150); b.fillStyle = '#202020'; b.fillRect(122, 118, 16, 150);
    e.fillStyle = '#2fe8d8'; e.fillRect(127, 126, 6, 134); o.glow = '#2fe8d8';
  }),
  // one storey per tile: bricks with a glowing band where the floor slab sits
  brick: surf(512, 512, (c, b, e, s, h, o) => {
    c.fillStyle = '#231a22'; c.fillRect(0, 0, s, s); b.fillStyle = '#303030'; b.fillRect(0, 0, s, s);
    for (let y = 52, r = 0; y < s; y += 23, r++) for (let x = r % 2 ? -24 : 0; x < s; x += 48) {
      const v = Math.random(), hot = Math.random() < .05;
      c.fillStyle = hot ? '#d1553f' : `rgb(${112 + v * 50 | 0},${46 + v * 24 | 0},${54 + v * 22 | 0})`; c.fillRect(x + 2, y + 2, 44, 19);
      const q = 130 + v * 90 | 0; b.fillStyle = `rgb(${q},${q},${q})`; b.fillRect(x + 2, y + 2, 44, 19);
    }
    grime(c, s, s, 4000, .22); streaks(c, s, s, 14, '10,6,14', .7);
    c.fillStyle = '#2b2530'; c.fillRect(0, 0, s, 50); b.fillStyle = '#d0d0d0'; b.fillRect(0, 0, s, 50);
    e.fillStyle = '#ff2f6e'; e.fillRect(0, 24, s, 6); o.glow = '#ff2f6e';
  }),
  metal: surf(256, 512, (c, b, e, w, h) => {
    c.fillStyle = '#9fb2ba'; c.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 32) { let gr = c.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(.35, 'rgba(255,255,255,.18)'); gr.addColorStop(1, 'rgba(0,0,0,.25)'); c.fillStyle = gr; c.fillRect(x, 0, 32, h);
      gr = b.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, '#101010'); gr.addColorStop(.4, '#f0f0f0'); gr.addColorStop(1, '#303030'); b.fillStyle = gr; b.fillRect(x, 0, 32, h); }
    streaks(c, w, h, 22, '120,48,20', .8); grime(c, w, h, 1500, .25); for (const g of [c, b]) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, w, 8); }
  }),
  container: surf(256, 256, (c, b, e, s, h, o) => {
    c.fillStyle = '#e4e4e4'; c.fillRect(0, 0, s, s);
    for (let x = 0; x < s; x += 32) { let gr = c.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(.5, 'rgba(255,255,255,.25)'); gr.addColorStop(1, 'rgba(0,0,0,.3)'); c.fillStyle = gr; c.fillRect(x, 0, 32, s);
      gr = b.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, '#181818'); gr.addColorStop(.3, '#e8e8e8'); gr.addColorStop(.7, '#e8e8e8'); gr.addColorStop(1, '#181818'); b.fillStyle = gr; b.fillRect(x, 14, 32, s - 28); }
    c.fillStyle = 'rgba(0,0,0,.65)'; c.fillRect(0, 0, s, 14); c.fillRect(0, s - 14, s, 14); streaks(c, s, s, 16, '60,20,8', .8); grime(c, s, s, 1200, .25);
    e.fillStyle = '#fff'; e.fillRect(0, 5, s, 4); for (let k = 0; k < 4; k++) e.fillRect(18 + k * 10, 200, 5, 26); o.glow = '#fff';
  }),
  barrier: surf(256, 256, (c, b, e, s, h, o) => {
    c.fillStyle = '#3a4046'; c.fillRect(0, 0, s, s); grime(c, s, s, 1200, .25);
    for (const [g, col] of [[c, '#ffb01e'], [e, '#c86a00']]) { g.save(); g.beginPath(); g.rect(0, s * .3, s, s * .36); g.clip(); g.fillStyle = col; for (let x = -s; x < s * 2; x += 56) { g.beginPath(); g.moveTo(x, s * .66); g.lineTo(x + 46, s * .3); g.lineTo(x + 74, s * .3); g.lineTo(x + 28, s * .66); g.fill(); } g.restore(); }
    o.glow = '#c86a00';
  }),
  // cargo crate: dark shell, bright corner brackets, a glowing seam
  crate: surf(256, 256, (c, b, e, s, h, o) => {
    c.fillStyle = '#39434b'; c.fillRect(0, 0, s, s); grime(c, s, s, 1500, .25); b.fillStyle = '#c0c0c0'; b.fillRect(0, 0, s, s);
    c.fillStyle = '#232a30'; b.fillStyle = '#505050'; for (const g of [c, b]) g.fillRect(34, 34, s - 68, s - 68);
    c.fillStyle = '#4b5760'; b.fillStyle = '#b0b0b0'; for (const g of [c, b]) { g.fillRect(52, 52, 66, 66); g.fillRect(138, 52, 66, 66); g.fillRect(52, 138, 66, 66); g.fillRect(138, 138, 66, 66); }
    c.fillStyle = '#d9ee3a'; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const X = x ? s - 46 : 8, Y = y ? s - 16 : 8; c.fillRect(X, Y, 38, 8); c.fillRect(x ? s - 16 : 8, y ? s - 46 : 8, 8, 38); }
    e.fillStyle = '#c6ea20'; e.fillRect(125, 40, 6, s - 80); e.fillRect(40, 125, s - 80, 6); o.glow = '#c6ea20';
  }),
  roof: surf(256, 256, (c, b, e, s) => {
    c.fillStyle = '#3a4148'; c.fillRect(0, 0, s, s); grime(c, s, s, 4000, .2, true); grime(c, s, s, 3000, .35); grime(b, s, s, 4000, .4);
    for (const g of [c, b]) { g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 5; g.strokeRect(0, 0, s, s); }
  }),
  grate: surf(256, 256, (c, b, e, s, h, o) => {
    c.fillStyle = '#12181d'; c.fillRect(0, 0, s, s); b.fillStyle = '#202020'; b.fillRect(0, 0, s, s);
    for (const [g, col] of [[c, '#6d7f8a'], [b, '#e0e0e0']]) { g.strokeStyle = col; g.lineWidth = 7; for (let k = -s; k < s * 2; k += 32) { g.beginPath(); g.moveTo(k, 0); g.lineTo(k + s, s); g.stroke(); g.beginPath(); g.moveTo(k + s, 0); g.lineTo(k, s); g.stroke(); } g.lineWidth = 12; g.strokeRect(4, 4, s - 8, s - 8); }
  }),
  canal: surf(256, 256, (c, b, e, s, h, o) => {
    c.fillStyle = '#4a5a5e'; c.fillRect(0, 0, s, s); grime(c, s, s, 2500, .25); streaks(c, s, s, 20, '20,70,60', .9);
    for (const g of [c, b]) { g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, s, 5); g.fillRect(0, s / 2, s, 4); g.fillRect(0, 0, 4, s); }
  }),
  stone: surf(256, 256, (c, b, e, s, h, o) => {
    c.fillStyle = '#1b2126'; c.fillRect(0, 0, s, s); b.fillStyle = '#303030'; b.fillRect(0, 0, s, s);
    for (let y = 0; y < 2; y++) for (let x = 0; x < 2; x++) { const v = 78 + Math.random() * 26 | 0; c.fillStyle = `rgb(${v},${v + 6},${v + 12})`; c.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); b.fillStyle = '#c8c8c8'; b.fillRect(x * 128 + 4, y * 128 + 4, 120, 120); }
    grime(c, s, s, 1500, .2);
  })
};
const TEX = {}, tex = k => TEX[k] || (TEX[k] = PAINT[k]());
const medTex = canvasTex(64, 64, (g, w) => {
  g.fillStyle = '#eceae4'; g.fillRect(0, 0, w, w);
  g.fillStyle = '#ff3049'; g.fillRect(24, 10, 16, 44); g.fillRect(10, 24, 44, 16);
  g.strokeStyle = 'rgba(0,0,0,.25)'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, w - 3);
});
const puffTex = canvasTex(64, 64, g => {
  const gr = g.createRadialGradient(32, 32, 2, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.3, 'rgba(255,255,255,.5)'); gr.addColorStop(0.65, 'rgba(255,255,255,.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
});
const smokeTex = canvasTex(128, 128, g => {
  for (let i = 0; i < 46; i++) {
    const a = Math.random() * 6.3, d = Math.random() * 34, x = 64 + Math.cos(a) * d, y = 64 + Math.sin(a) * d, r = 10 + Math.random() * 18, gr = g.createRadialGradient(x, y - 4, 1, x, y, r), v = 150 + Math.random() * 105 | 0;
    gr.addColorStop(0, `rgba(${v},${v},${v},.34)`); gr.addColorStop(1, `rgba(${v},${v},${v},0)`); g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
  }
});
const starTex = canvasTex(256, 256, g => {
  g.translate(128, 128); g.globalCompositeOperation = 'lighter';
  for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + Math.random() * .4, l = 50 + Math.random() * 74, w = .06 + Math.random() * .1, gr = g.createRadialGradient(0, 0, 0, 0, 0, l); gr.addColorStop(0, 'rgba(255,255,255,.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(0, 0); g.lineTo(Math.cos(a - w) * l, Math.sin(a - w) * l); g.lineTo(Math.cos(a + w) * l, Math.sin(a + w) * l); g.fill(); }
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, 60); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(-128, -128, 256, 256);
});
const hot = (hex, k) => new THREE.Color(hex).multiplyScalar(k);   // brighter than white: the bloom pass picks it up
// height of the highest surface over each cell, so rain stops at roofs and floors stay dry indoors
function makeTop() {
  const d = new Uint8Array(N * 4);
  for (let i = 0; i < N; i++) { let t = LO[i]; if (has(S1T[i])) t = Math.max(t, S1T[i]); if (has(S2T[i])) t = Math.max(t, S2T[i]); d[i * 4] = Math.max(0, Math.min(255, t / 12 * 255)); d[i * 4 + 3] = 255; }
  U.tTop.value = new THREE.DataTexture(d, W, H, THREE.RGBAFormat); U.tTop.value.needsUpdate = true;
}
makeTop();

