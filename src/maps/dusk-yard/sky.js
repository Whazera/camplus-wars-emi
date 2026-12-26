// ---- the sky: a black sun over a burning horizon, storm clouds, a ringed planet opposite, aurora overhead
const flash = { value: 0 };   // sheet lightning
const SKY = `
  uniform float uFlash;
  const vec3 PD=${v3(new THREE.Vector3(0.72, 0.42, -0.55).normalize())};
  vec3 sky(vec3 d){
    float y=max(d.y,0.), s=max(dot(d,SUND),0.);
    vec3 hor=horizon(d);
    vec3 mid=mix(vec3(.03,.13,.2),vec3(.62,.07,.14),pow(s,2.2));
    vec3 c=mix(hor,mid,smoothstep(0.,.3,y)); c=mix(c,vec3(.012,.035,.075),smoothstep(.18,.85,y));
    vec2 sp=d.xz/(abs(d.y)+.35)*46.; vec2 si=floor(sp); float sh=h21(si); vec2 sf=fract(sp)-.5;
    c+=vec3(.8,.95,1.)*step(.955,sh)*smoothstep(.16,.0,length(sf))*smoothstep(.2,.6,y)*(1.-pow(s,3.))*(.6+.4*sin(uT*2.+sh*90.))*1.5;
    // aurora curtains
    float ax=atan(d.z,d.x); float cur=vn(vec2(ax*5.+uT*.05,uT*.09))*.22+.34; float bd=(y-cur)*(y<cur?16.:4.5); float band=exp(-bd*bd);
    c+=mix(vec3(.05,1.,.72),vec3(.95,.12,.5),smoothstep(cur-.02,cur+.34,y))*band*(.35+.65*vn(vec2(ax*46.,uT*.5)))*.55*(1.-pow(s,1.5));
    // ringed planet
    vec3 px=normalize(cross(vec3(0.,1.,0.),PD)), py=cross(PD,px); vec2 q=vec2(dot(d,px),dot(d,py))/.24; float pf=step(0.,dot(d,PD));
    vec2 rq=mat2(.94,.34,-.34,.94)*q; float rr=length(vec2(rq.x,rq.y*4.2)); float ring=smoothstep(1.3,1.36,rr)*smoothstep(2.25,2.1,rr)*(.45+.55*vn(vec2(rr*26.,1.)));
    float ql=length(q); float disc=smoothstep(1.,.985,ql)*pf;
    vec3 sn=vec3(q,sqrt(max(0.,1.-ql*ql))); float lit=clamp(dot(sn,normalize(vec3(-.7,.25,.35))),0.,1.);
    vec3 pc=mix(vec3(.75,.24,.2),vec3(1.,.62,.36),vn(vec2(rq.y*9.+vn(rq*3.)*1.2,2.)))*(lit*1.15+.03); c=mix(c,pc,disc);
    c=mix(c,vec3(1.,.72,.5)*.8,ring*pf*.75*(1.-disc*step(0.,rq.y)));
    // clouds, lit from below by the horizon
    vec2 cp=d.xz/(y+.13)*.62; float n=fbm(cp+vec2(uT*.012,uT*.006)); n=fbm(cp*1.4+n*1.5-vec2(uT*.01,0.));
    float cl=smoothstep(.44,.72,n)*smoothstep(.03,.16,y)*(1.-smoothstep(.55,.95,y)*.75);
    vec3 cc=mix(vec3(.02,.07,.1),mix(vec3(.1,.27,.32),vec3(1.7,.34,.12),pow(s,2.)),smoothstep(.78,.46,n)); cc+=vec3(.5,.8,.95)*uFlash*smoothstep(.5,.8,n);
    // the black sun
    vec3 sx=normalize(cross(vec3(0.,1.,0.),SUND)), sy=cross(SUND,sx); vec2 e=vec2(dot(d,sx),dot(d,sy)); float front=step(0.,dot(d,SUND)); float l=length(e), R=.17, an=atan(e.y,e.x);
    float ray=.55+.45*vn(vec2(an*5.+uT*.05,uT*.12))+.5*pow(vn(vec2(an*16.-uT*.04,3.)),3.);
    float cor=exp(-max(l-R,0.)*13.)*ray; float core=smoothstep(R-.004,R+.002,l);
    c=mix(c,cc,cl*mix(1.,.55,exp(-max(l-R,0.)*9.)*front));
    c+=front*core*(vec3(2.6,.95,.32)*cor*cor*1.4+vec3(1.1,.28,.1)*cor*.7+vec3(5.,3.4,2.)*smoothstep(.013,.0,abs(l-R-.004)));
    c=mix(c,vec3(.012,.008,.016)+vec3(.3,.06,.03)*smoothstep(R*.75,R,l),front*(1.-core));
    c=mix(c,hor*.85,1.-smoothstep(-.06,.03,d.y)); return c;
  }`;
let beams = [], body = null, head = null; const SN = 74;   // SN: joints of the serpent
// what stands around the yard and follows you: the skyline, air traffic, searchlights
function dressSky(sky) {
  const skyline = canvasTex(4096, 512, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    let seed = 3; const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const neon = ['#ff2f6e', '#2ff0dc', '#ffb01e', '#d8ff3a', '#ff5a2c'];
    for (const [shade, minH, maxH, k] of [['#1a3239', 170, 360, 0], ['#0d1e24', 130, 470, 1], ['#050c10', 90, 250, 2]]) {
      let x = 0;
      while (x < w) {
        const bw = 30 + r() * 74, bh = minH + Math.pow(r(), 1.7) * (maxH - minH), top = h - bh, cut = r();
        g.fillStyle = shade; g.beginPath(); g.moveTo(x, h); g.lineTo(x, top + (cut < .25 ? bw * .5 : 0)); if (cut > .7) { g.lineTo(x + bw * .3, top); g.lineTo(x + bw * .3, top - 26); g.lineTo(x + bw * .7, top - 26); g.lineTo(x + bw * .7, top); } else g.lineTo(x + bw * .5, top - (cut > .5 ? 34 : 0)); g.lineTo(x + bw, top); g.lineTo(x + bw, h); g.fill();
        if (k) for (let wy = top + 14; wy < h - 8; wy += 11) for (let wx = x + 6; wx < x + bw - 8; wx += 10) if (r() < .17) { g.fillStyle = r() < .7 ? '#ffb46a' : '#7ff0e4'; g.globalAlpha = .35 + r() * .65; g.fillRect(wx, wy, 5, 5); }
        g.globalAlpha = 1;
        if (k && r() < .4) { g.fillStyle = neon[r() * 5 | 0]; if (r() < .5) g.fillRect(x + 4, top + 10, 5, bh * .6); else { const sw = bw * .5; g.fillRect(x + bw * .2, top + 30, sw, 26); g.fillStyle = shade; for (let q = 0; q < 3; q++) g.fillRect(x + bw * .2 + 6 + q * sw / 3, top + 36, sw / 5, 13); } }
        if (r() < .25) { g.fillStyle = shade; g.fillRect(x + bw / 2 - 2, top - 60, 4, 70); g.fillStyle = '#ff3a3a'; g.fillRect(x + bw / 2 - 3, top - 64, 6, 6); }
        x += bw + r() * 12 - 4;
      }
    }
  });
  skyline.wrapS = THREE.RepeatWrapping; skyline.wrapT = THREE.ClampToEdgeWrapping; skyline.repeat.set(2, 1); skyline.anisotropy = 4;
  const sk = new THREE.Mesh(new THREE.CylinderGeometry(100, 100, 44, 48, 1, true), new THREE.MeshBasicMaterial({ map: skyline, color: hot(0xffffff, 1.25), transparent: true, side: THREE.BackSide, fog: false, depthWrite: false }));
  sk.position.y = 15; sk.renderOrder = -1; sky.add(sk);

  // air traffic: streams of lights circling between the towers
  const TN = 220, tg = new THREE.InstancedBufferGeometry(), bx = new THREE.BoxGeometry(1, 1, 1); tg.index = bx.index; tg.setAttribute('position', bx.attributes.position);
  const ta = new Float32Array(TN * 4); for (let i = 0; i < TN; i++) { const lane = i % 5; ta.set([Math.random() * 6.283, 74 + lane * 4, 17 + lane * 5.5 + Math.random() * .8, (lane % 2 ? 1 : -1) * (.018 + lane * .003)], i * 4); }
  tg.setAttribute('a', new THREE.InstancedBufferAttribute(ta, 4)); tg.instanceCount = TN;
  const tr = new THREE.Mesh(tg, new THREE.ShaderMaterial({ uniforms: { uT: U.uT }, vertexShader: 'attribute vec4 a; uniform float uT; varying vec3 vC; void main(){ float g=a.x+uT*a.w; vec3 t=vec3(-sin(g),0.,cos(g)); vec3 p=vec3(cos(g)*a.y,a.z+sin(g*3.)*2.,sin(g)*a.y)+t*position.x*1.2+vec3(0.,position.y*.11,0.); vC=a.w>0.?vec3(3.,.5,.25):vec3(1.1,2.6,2.6); gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'varying vec3 vC; void main(){ gl_FragColor=vec4(vC,1.); }' }));
  tr.frustumCulled = false; sky.add(tr);

  // searchlights
  const bg = new THREE.CylinderGeometry(5, .4, 90, 16, 1, true); bg.translate(0, 45, 0);
  const bm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying float v; varying vec3 n; varying vec3 p; void main(){ v=uv.y; n=normalMatrix*normal; vec4 q=modelViewMatrix*vec4(position,1.); p=q.xyz; gl_Position=projectionMatrix*q; }', fragmentShader: 'varying float v; varying vec3 n; varying vec3 p; void main(){ float a=pow(abs(dot(normalize(n),normalize(p))),2.)*pow(clamp(1.-v,0.,1.),1.5)*.3; gl_FragColor=vec4(vec3(.6,1.,.95)*a,1.); }' });
  beams = [0.4, 2.4, 4.3].map((a, i) => { const m = new THREE.Mesh(bg, bm); m.position.set(Math.cos(a) * 80, 0, Math.sin(a) * 80); m.renderOrder = -1; m.frustumCulled = false; sky.add(m); return m; });
}
// the serpent: a dragon of light that swims over the yard
function makeSerpent(root) {
  const holo = (extra, frag) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT },
    vertexShader: `${extra} uniform float uT; varying float vI; varying vec3 vN; varying vec3 vP; varying vec3 vL; void main(){ vec4 l=vec4(position,1.); vec3 n=normal; ${extra ? 'vI=aI; l=instanceMatrix*l; n=mat3(instanceMatrix)*n;' : 'vI=0.;'} vL=position; vec4 p=modelViewMatrix*l; vP=p.xyz; vN=normalize(normalMatrix*n); gl_Position=projectionMatrix*p; }`,
    fragmentShader: `uniform float uT; varying float vI; varying vec3 vN; varying vec3 vP; varying vec3 vL; void main(){ float f=pow(1.-abs(dot(normalize(vN),normalize(vP))),1.6); vec3 c=mix(vec3(.12,1.5,1.25),vec3(2.,.2,.62),smoothstep(0.,1.,vI)); float sc=.65+.35*sin(gl_FragCoord.y*1.4+uT*8.); float pu=1.+1.8*pow(.5+.5*sin(vI*22.-uT*5.),8.); ${frag} gl_FragColor=vec4(c*(f*.6+.07)*sc*pu,1.); }` });
  const parts = [[new THREE.CylinderGeometry(1, 1.12, .82, 8, 1, true), [0, 0, 0], [Math.PI / 2, 0, 0]], [new THREE.ConeGeometry(.3, 1.5, 3), [0, 1.35, -.35], [-.7, 0, 0]], [new THREE.ConeGeometry(.16, .9, 3), [.95, .5, -.3], [-.7, 0, -1.1]], [new THREE.ConeGeometry(.16, .9, 3), [-.95, .5, -.3], [-.7, 0, 1.1]]];
  const segG = forge(parts.map(([g, p, r]) => [g, p, r, 1, 0xffffff, 0]));
  segG.setAttribute('aI', new THREE.InstancedBufferAttribute(Float32Array.from({ length: SN }, (_, i) => i / SN), 1));
  body = new THREE.InstancedMesh(segG, holo('attribute float aI;', ''), SN); body.frustumCulled = false;
  const K = (g, p, r, s) => [g, p, r, s || 1, 0xffffff, 0], PI = Math.PI;
  head = new THREE.Mesh(forge([
    K(new THREE.CylinderGeometry(.55, 1.15, 1.6, 6), [0, .1, .6], [PI / 2, 0, 0]), K(new THREE.CylinderGeometry(.34, .6, 1.7, 6), [0, .2, 2], [PI / 2, 0, 0]), K(new THREE.CylinderGeometry(.2, .5, 2, 5), [0, -.55, 1.7], [PI / 2 + .28, 0, 0]),
    K(new THREE.ConeGeometry(.2, 2.6, 5), [.6, 1.3, -.5], [-1.15, 0, -.25]), K(new THREE.ConeGeometry(.2, 2.6, 5), [-.6, 1.3, -.5], [-1.15, 0, .25]), K(new THREE.ConeGeometry(.5, 1.9, 3), [1.2, 0, -.3], [-1.2, 0, -1]), K(new THREE.ConeGeometry(.5, 1.9, 3), [-1.2, 0, -.3], [-1.2, 0, 1]),
    K(new THREE.CylinderGeometry(.02, .05, 3.4, 4), [.6, .1, 1.4], [-1.1, 0, -.9]), K(new THREE.CylinderGeometry(.02, .05, 3.4, 4), [-.6, .1, 1.4], [-1.1, 0, .9])]), holo('', ''));
  const eyes = new THREE.Mesh(forge([K(new THREE.SphereGeometry(.17, 8, 6), [.5, .55, 1.05], [0, 0, 0]), K(new THREE.SphereGeometry(.17, 8, 6), [-.5, .55, 1.05], [0, 0, 0])]), new THREE.MeshBasicMaterial({ color: hot(0xffe27a, 5), fog: false }));
  head.add(eyes); head.frustumCulled = false; eyes.frustumCulled = false; head.userData.moves = true; root.add(body, head);
}
const swim = (t, o) => o.set(60 + Math.sin(t) * 38 + Math.sin(t * 2.3) * 6, 16.5 + Math.sin(t * 2.7) * 3.4, 62 + Math.sin(t * .73 + 1.2) * 34);
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), joint = new THREE.Object3D();
function stepSky(t) {
  if (!CALM) { const s = Math.sin(t * .37) * Math.sin(t * .91 + 2); flash.value = Math.max(0, s - .72) * 5 * (.5 + .5 * Math.sin(t * 9)); }
  beams.forEach((m, i) => m.rotation.set(Math.sin(t * .21 + i * 2) * .45, 0, Math.cos(t * .17 + i * 3) * .45));
  const h = t * .13 + 2.1;
  for (let i = 0; i <= SN; i++) {
    const u = h - i * .0125, wig = Math.sin(t * 2.2 - i * .28) * Math.min(1, i / 14) * .7;
    swim(u, _a); swim(u + .012, _b); const ob = i ? joint : head;
    ob.position.set(_a.x, _a.y + wig, _a.z); _b.y += Math.sin(t * 2.2 - (i - 1) * .28) * Math.min(1, i / 14) * .7; ob.lookAt(_b);
    if (!i) { ob.scale.setScalar(1.15); continue; }
    const f = i / SN; ob.scale.set(1, 1, 1).multiplyScalar(Math.max(.05, (.75 + Math.sin(Math.min(1, f * 3) * 1.6) * .45) * Math.pow(1 - f, .6))); ob.scale.z *= .9; ob.updateMatrix(); body.setMatrixAt(i - 1, ob.matrix);
  }
  body.instanceMatrix.needsUpdate = true;
}
// the weather: rain that stops at roofs, and embers rising through it
function makeRain(root) {
  const wrap = `vec3 wrapAt(vec3 b, float fall){ vec3 c=cameraPosition; vec3 p; p.xz=mod(b.xz-c.xz+20.,40.)-20.+c.xz; p.y=mod(b.y-fall-c.y+7.,22.)-7.+c.y; return p; }
  bool roofed(vec3 p){ vec2 q=p.xz/${(W * CELL).toFixed(1)}; if(q.x<0.||q.y<0.||q.x>1.||q.y>1.) return false; return texture2D(tTop,q).r*12.>p.y; }`;
  const RN = 3200, pos = new Float32Array(RN * 6), en = new Float32Array(RN * 2);
  for (let i = 0; i < RN; i++) { const x = Math.random() * 40, y = Math.random() * 22, z = Math.random() * 40; pos.set([x, y, z, x, y, z], i * 6); en[i * 2 + 1] = 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('e', new THREE.BufferAttribute(en, 1));
  const rain = new THREE.LineSegments(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, tTop: U.tTop },
    vertexShader: `uniform float uT; uniform sampler2D tTop; attribute float e; varying float vA; varying vec3 vD; ${wrap} void main(){ float sp=17.+fract(position.x*7.3)*7.; vec3 p=wrapAt(position,uT*sp); vA=e; vec3 q=p; p+=vec3(.05,.62,.02)*e; vD=p-cameraPosition; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.); if(roofed(q)) gl_Position=vec4(3.,3.,3.,1.); }`,
    fragmentShader: `${GL_HOR} varying float vA; varying vec3 vD; void main(){ float l=length(vD); gl_FragColor=vec4((horizon(vD)*.75+vec3(.12,.2,.22))*(1.-vA*.85)*.55*smoothstep(.6,2.5,l)*smoothstep(21.,8.,l),1.); }` }));
  rain.frustumCulled = false; root.add(rain); NOMIRROR.push(rain);
  const EN = 240, ep = new Float32Array(EN * 3); for (let i = 0; i < EN; i++) ep.set([Math.random() * 40, Math.random() * 22, Math.random() * 40], i * 3);
  const eg = new THREE.BufferGeometry(); eg.setAttribute('position', new THREE.BufferAttribute(ep, 3));
  const em = new THREE.Points(eg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uT: U.uT, tTop: U.tTop },
    vertexShader: `uniform float uT; uniform sampler2D tTop; varying float vA; ${wrap} void main(){ float h=fract(position.x*3.7); vec3 p=wrapAt(position+vec3(sin(uT*.7+h*40.)*.8,0.,cos(uT*.5+h*30.)*.8),-uT*(.5+h)); vA=.4+.6*sin(uT*(3.+h*5.)+h*60.); vec4 v=viewMatrix*vec4(p,1.); gl_PointSize=clamp(26./-v.z,1.5,7.); gl_Position=projectionMatrix*v; if(roofed(p)||v.z>-1.) gl_Position=vec4(3.,3.,3.,1.); }`,
    fragmentShader: 'varying float vA; void main(){ float d=length(gl_PointCoord-.5); gl_FragColor=vec4(vec3(2.8,.8,.22)*max(vA,0.)*smoothstep(.5,.1,d),1.); }' }));
  em.frustumCulled = false; root.add(em); NOMIRROR.push(em);
}
