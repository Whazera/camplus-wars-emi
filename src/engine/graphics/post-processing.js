// ================= Mirror and post-processing =================
// The ground mirror is a second, smaller render from under the street; the finishing pass adds glow, light shafts,
// shock-wave and black-hole distortion, sharpening and grading.
const GL2 = renderer.capabilities.isWebGL2;
const mir = { cam: new THREE.PerspectiveCamera(), rt: new THREE.WebGLRenderTarget(4, 4, { type: GL2 ? THREE.HalfFloatType : THREE.UnsignedByteType }) };
U.tRef.value = mir.rt.texture; const NOMIRROR = [];   // what the mirror leaves out: water, rain, what you hold
const _mRot = new THREE.Matrix4(), _mLook = new THREE.Vector3(), _mPl = new THREE.Plane(), _mCp = new THREE.Vector4(), _mQ = new THREE.Vector4(), _up = new THREE.Vector3(0, 1, 0), _mPt = new THREE.Vector3();
function renderMirror() {
  const h = camera.position.y < 0 ? MAPS[curMap].canal || 0 : 0, mc = mir.cam;   // canal: water below the street, a mirror of its own
  if (!mirrorOn || !U.uWet.value || camera.position.y < h + .05) { U.uRefOn.value = 0; return; }
  U.uRefOn.value = h === 0 ? 1 : 0;
  camera.updateMatrixWorld(); _mRot.extractRotation(camera.matrixWorld);
  _mLook.set(0, 0, -1).applyMatrix4(_mRot).add(camera.position); _mLook.y = 2 * h - _mLook.y;
  mc.position.set(camera.position.x, 2 * h - camera.position.y, camera.position.z);
  mc.up.set(0, 1, 0).applyMatrix4(_mRot); mc.up.y *= -1; mc.lookAt(_mLook);
  mc.far = camera.far; mc.updateMatrixWorld(); mc.matrixWorldInverse.copy(mc.matrixWorld).invert(); mc.projectionMatrix.copy(camera.projectionMatrix);
  U.uRefM.value.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(mc.projectionMatrix).multiply(mc.matrixWorldInverse);
  // near plane bent onto the water surface so nothing below it shows up
  _mPl.setFromNormalAndCoplanarPoint(_up, _mPt.set(0, h, 0)); _mPl.applyMatrix4(mc.matrixWorldInverse);
  _mCp.set(_mPl.normal.x, _mPl.normal.y, _mPl.normal.z, _mPl.constant);
  const e = mc.projectionMatrix.elements;
  _mQ.set((Math.sign(_mCp.x) + e[8]) / e[0], (Math.sign(_mCp.y) + e[9]) / e[5], -1, (1 + e[10]) / e[14]);
  _mCp.multiplyScalar(2 / _mCp.dot(_mQ)); e[2] = _mCp.x; e[6] = _mCp.y; e[10] = _mCp.z + 1 - .003; e[14] = _mCp.w;
  mc.projectionMatrixInverse.copy(mc.projectionMatrix).invert();
  const vis = NOMIRROR.map(o => o.visible); NOMIRROR.forEach(o => { o.visible = false; });
  const au = renderer.shadowMap.autoUpdate; renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(mir.rt); renderer.render(scene, mc); renderer.setRenderTarget(null);
  renderer.shadowMap.autoUpdate = au; NOMIRROR.forEach((o, i) => { o.visible = vis[i]; });
}
const FQV = 'varying vec2 vU; void main(){ vU=uv; gl_Position=vec4(position.xy,0.,1.); }';
// Glow needs no transparency: packed into 32 bits per pixel instead of 64 it moves half the memory. three.js has no name
// for that format, so the texture it made is given new storage; cards that cannot draw into it keep the old one.
function packed(rt) {
  const gl = renderer.getContext(), T = gl.TEXTURE_2D, was = renderer.getRenderTarget(); if (!GL2 || !gl.getExtension('EXT_color_buffer_float')) return rt;
  renderer.setRenderTarget(rt); renderer.state.bindTexture(T, renderer.properties.get(rt.texture).__webglTexture);
  gl.texImage2D(T, 0, gl.R11F_G11F_B10F, rt.width, rt.height, 0, gl.RGB, gl.HALF_FLOAT, null);
  if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) gl.texImage2D(T, 0, gl.RGBA16F, rt.width, rt.height, 0, gl.RGBA, gl.HALF_FLOAT, null);
  renderer.setRenderTarget(was); return rt;
}
const post = { ok: GL2, sc: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), q: null, down: [], rt: null, hurt: 0, speed: 0 };
const pm = (fs, u, add) => new THREE.ShaderMaterial({ uniforms: u, vertexShader: FQV, fragmentShader: 'varying vec2 vU;\n' + fs, depthTest: false, depthWrite: false, blending: add ? THREE.CustomBlending : THREE.NoBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
post.mDown = pm(`uniform sampler2D t; uniform vec2 px; uniform vec2 first; vec3 s(vec2 o){ return min(texture2D(t,vU+o*px).rgb,vec3(14.)); }
  void main(){ vec3 c=s(vec2(0.))*.25+(s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)))*.125+(s(vec2(2.,0.))+s(vec2(-2.,0.))+s(vec2(0.,2.))+s(vec2(0.,-2.)))*.0625;
  if(first.y>0.){ float m=max(c.r,max(c.g,c.b)); c*=smoothstep(first.x,first.y,m); } gl_FragColor=vec4(c,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, first: { value: new THREE.Vector2() } });
post.mUp = pm(`uniform sampler2D t; uniform vec2 px; uniform float k; vec3 s(vec2 o){ return texture2D(t,vU+o*px).rgb; }
  void main(){ vec3 c=s(vec2(0.))*4.+(s(vec2(1.,0.))+s(vec2(-1.,0.))+s(vec2(0.,1.))+s(vec2(0.,-1.)))*2.+s(vec2(1.,1.))+s(vec2(-1.,1.))+s(vec2(1.,-1.))+s(vec2(-1.,-1.)); gl_FragColor=vec4(c/16.*k,1.); }`, { t: { value: null }, px: { value: new THREE.Vector2() }, k: { value: .85 } }, true);
post.mRay = pm(`uniform sampler2D t; uniform vec2 sun; uniform float k; float h(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
  void main(){ vec2 d=(sun-vU)/26.; vec2 p=vU+d*h(gl_FragCoord.xy); vec3 c=vec3(0.); float w=1.; for(int i=0;i<26;i++){ c+=texture2D(t,p).rgb*w; w*=.94; p+=d; } gl_FragColor=vec4(c/26.*k,1.); }`, { t: { value: null }, sun: { value: new THREE.Vector2() }, k: { value: 0 } });
post.mEnd = pm(`uniform sampler2D t; uniform sampler2D tB; uniform sampler2D tR; uniform vec4 sh[3]; uniform vec4 bh[2]; uniform float asp; uniform vec2 sz; uniform float ca; uniform float hurt; uniform float rk; uniform float bl; uniform float sharp;
  float h(vec2 p){ return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715)))); }
  vec3 curve(vec3 c){ vec3 hi=.62+.42*(1.-exp(-(c-.62)/.62)); return mix(c,hi,step(.62,c)); }
  void main(){ vec2 uv=vU, A=vec2(asp,1.); float hole=1.; vec3 ringC=vec3(0.);
    for(int i=0;i<3;i++){ vec4 s=sh[i]; if(s.w>0.){ vec2 q=(uv-s.xy)*A; float l=length(q)+1e-4; float x=(l-s.z)/(.03+s.z*.3); if(abs(x)<1.) uv-=q/l/A*s.w*(1.-x*x)*x*.9+q/l/A*s.w*(1.-abs(x))*.5; } }
    for(int i=0;i<2;i++){ vec4 s=bh[i]; if(s.w>0.){ vec2 q=(uv-s.xy)*A; float l=length(q)+1e-4; float R=s.z*s.w; float f=smoothstep(R*5.,R*1.6,l); float nl=l-R*R/l*f; uv+=q/l/A*(nl-l); hole*=mix(1.,smoothstep(0.,.3,nl/R),f); float rq=(l-R*1.05)/(R*.1); ringC+=vec3(1.9,.75,2.6)*exp(-rq*rq)*s.w; } }
    vec2 d=uv-.5; float am=ca*dot(d,d)*4., wide=am*length(d*sz); vec3 c=texture2D(t,uv).rgb;
    // the colours only come apart for a moment, when you are hit
    if(wide>.6){ vec3 ws=vec3(0.); c=vec3(0.); for(int i=0;i<6;i++){ float k=float(i)/5.; vec3 w=vec3(k,1.-abs(k*2.-1.),1.-k)+.15; c+=min(texture2D(t,uv-d*am*(k-.35)).rgb,vec3(12.))*w; ws+=w; } c/=ws; }
    // sharpening that eases off where the contrast is already high, so edges stay clean and glowing things stay soft
    else { vec2 p=1./sz; vec3 a=texture2D(t,uv+vec2(p.x,0.)).rgb, b=texture2D(t,uv-vec2(p.x,0.)).rgb, e=texture2D(t,uv+vec2(0.,p.y)).rgb, f=texture2D(t,uv-vec2(0.,p.y)).rgb;
      vec3 mn=min(c,min(min(a,b),min(e,f))), mx=max(c,max(max(a,b),max(e,f))), w=-sharp*sqrt(clamp(min(mn,1.15-mx)/max(mx,1e-3),0.,1.)); c=max((c+(a+b+e+f)*w)/(1.+4.*w),0.); }
    c+=texture2D(tB,uv).rgb*bl; if(rk>0.) c+=texture2D(tR,uv).rgb;
    c=c*hole+ringC; c=curve(max(c*1.06,0.));
    float l=dot(c,vec3(.3,.59,.11)); c=mix(vec3(l),c,1.14); c=mix(c,c*c*(3.-2.*c),.3);
    vec2 v=(vU-.5)*vec2(1.05,1.15); float vg=dot(v,v); c*=1.-vg*.25; c=mix(c,vec3(.95,.06,.08)*(.35+l),hurt*.75*smoothstep(.12,.62,vg));
    c+=(h(gl_FragCoord.xy)-.5)/255.; gl_FragColor=vec4(c,1.); }`   // less than one shade of dither: skies stay free of bands and nobody sees it
 ,
  { t: { value: null }, tB: { value: null }, tR: { value: null }, sh: { value: [new THREE.Vector4(), new THREE.Vector4(), new THREE.Vector4()] }, bh: { value: [new THREE.Vector4(), new THREE.Vector4()] }, asp: { value: 1 }, sz: { value: new THREE.Vector2(1, 1) }, ca: { value: 0 }, bl: { value: .34 }, sharp: { value: .16 }, hurt: { value: 0 }, rk: { value: 0 } });
post.q = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), post.mEnd); post.q.frustumCulled = false; post.sc.add(post.q);
post.size = (w, h) => {
  const R = (a, b) => packed(new THREE.WebGLRenderTarget(Math.max(2, a | 0), Math.max(2, b | 0), { type: THREE.HalfFloatType, depthBuffer: false }));
  mir.rt.setSize(Math.max(2, w * .5 | 0), Math.max(2, h * .5 | 0));
  if (!post.ok) return;
  if (post.rt) post.rt.dispose(); post.down.forEach(r => r.dispose()); if (post.ray) post.ray.dispose();
  // the stencil isn't used, but asking for it is how this three.js gives 24 bits of depth instead of 16: with 16, walls and trims 30 m away flicker through each other
  const n = smoothOn ? GFX_LEVELS[gfx].samples : 0; post.rt = new (n ? THREE.WebGLMultisampleRenderTarget : THREE.WebGLRenderTarget)(w, h, { type: THREE.HalfFloatType, stencilBuffer: true }); if (n) post.rt.samples = w > canvas.clientWidth * 1.2 ? 2 : n;
  post.down = []; let a = w, b = h; for (let i = 0; i < 6; i++) { a /= 2; b /= 2; post.down.push(R(a, b)); }
  post.ray = R(w / 4, h / 4); post.mEnd.uniforms.asp.value = w / h; post.mEnd.uniforms.sz.value.set(w, h);
};
post.pass = (m, rt) => { post.q.material = m; renderer.setRenderTarget(rt); renderer.render(post.sc, post.cam); };
const shocks = []; const _pj = new THREE.Vector3(), _pf = new THREE.Vector3();
function shock(p, r) { if (shocks.length > 2) shocks.shift(); shocks.push({ p: p.clone(), r, t: 0 }); }
function toScreen(p) { _pf.copy(p).sub(camera.position); const front = _pf.dot(camera.getWorldDirection(_pj)); _pj.copy(p).project(camera); _pj.x = _pj.x * .5 + .5; _pj.y = _pj.y * .5 + .5; _pj.z = front; return _pj; }
function drawFrame(dt) {
  scene.updateMatrixWorld(); scene.autoUpdate = false;
  renderMirror(); if (shadowTurn++ % 2 === 0) renderer.shadowMap.needsUpdate = true;   // shadows every other frame
  if (!post.ok) { renderer.setRenderTarget(null); renderer.render(scene, camera); scene.autoUpdate = true; return; }
  renderer.setRenderTarget(post.rt); renderer.render(scene, camera); scene.autoUpdate = true;
  const ac = renderer.autoClear; renderer.autoClear = false;
  let src = post.rt; const sw = post.rt.width, sh = post.rt.height;
  post.down.forEach((r, i) => { const u = post.mDown.uniforms; u.t.value = src.texture; u.px.value.set(1 / src.width, 1 / src.height); if (i) u.first.value.set(0, 0); else u.first.value.fromArray(MAPS[curMap].glow); post.pass(post.mDown, r); src = r; });
  const E = post.mEnd.uniforms;
  // light shafts pour from the sun whenever it is in view
  const from = MAPS[curMap].rays, s = toScreen((from && from.length ? _mPt.set(...from).normalize() : _mPt.copy(SUN_DIR)).multiplyScalar(100).add(camera.position)); let rk = raysOn && from && s.z > 0 ? Math.min(1, s.z / 60) : 0;
  if (rk) { const off = Math.max(Math.abs(s.x - .5), Math.abs(s.y - .5)); rk *= Math.max(0, 1 - Math.max(0, off - .5) * 2.2); }
  E.bl.value = MAPS[curMap].bloom; E.rk.value = rk; if (rk > 0) { const u = post.mRay.uniforms; u.t.value = post.down[1].texture; u.sun.value.set(s.x, s.y); u.k.value = rk * .62; post.pass(post.mRay, post.ray); }
  for (let i = post.down.length - 1; i > 0; i--) { const u = post.mUp.uniforms, r = post.down[i]; u.t.value = r.texture; u.px.value.set(1 / r.width, 1 / r.height); post.pass(post.mUp, post.down[i - 1]); }
  for (let i = 0; i < 3; i++) {
    const k = shocks[i], u = E.sh.value[i]; u.w = 0; if (!k) continue;
    k.t += dt / .55; if (k.t >= 1) continue;
    const q = toScreen(k.p); if (q.z < .5) continue;
    u.set(q.x, q.y, k.r * 1.5 * Math.sqrt(k.t) / q.z * .75, (CALM ? .25 : 1) * .07 * (1 - k.t) * Math.min(1, k.t * 6) * Math.min(1, 9 / q.z));
  }
  while (shocks.length && shocks[0].t >= 1) shocks.shift();
  // black holes and the like: bends the picture around a point, unless a wall is in the way
  const holes = LENSES.flatMap(g => g.lens());
  E.bh.value.forEach((u, i) => {
    if (!holes[i]) { u.w = 0; return; } const { p, r, k } = holes[i], q = toScreen(p), x = q.x, y = q.y, z = q.z, o = camera.position, seen = z > .6 && segLOS(o.x, o.y, o.z, p.x, p.y, p.z);
    u.set(x, y, r / Math.max(1, z) * (75 / camera.fov), u.w + ((seen ? k : 0) - u.w) * .25); if (!seen && u.w < .02) u.w = 0;
  });
  E.t.value = post.rt.texture; E.tB.value = post.down[0].texture; E.tR.value = post.ray.texture;
  E.ca.value = CALM ? 0 : Math.max(0, post.speed - 1) * .03 + post.hurt * .04; E.hurt.value = post.hurt;
  post.pass(post.mEnd, null); renderer.autoClear = ac;
}

