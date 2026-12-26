// ================= Sky =================
// Every map paints its own sky: a GLSL function "vec3 sky(vec3 d)" that gives the colour seen in direction d. It can use the
// noise and horizon() from renderer.js, uT (seconds), uSun (where the sun is) and uniforms of its own (skyUniforms).
// A map without one gets this: a clear sky in the colours of its haze and light
const SKY_PLAIN = `
  uniform vec3 uHaze; uniform vec3 uHigh; uniform vec3 uGlare;
  vec3 sky(vec3 d){ float y=max(d.y,0.), s=max(dot(d,uSun),0.); vec3 c=mix(uHaze,uHigh,smoothstep(0.,.55,y));
    vec2 q=d.xz/(y+.15); float n=fbm(q*1.1+uT*.008), k=smoothstep(.52,.8,n*.8+fbm(q*3.2-uT*.01)*.3)*smoothstep(.02,.2,y); c=mix(c,mix(uHaze,vec3(1.1),.7),k*.8);
    c+=uGlare*(5.*smoothstep(.9991,.9997,s)+.5*pow(s,24.)); return mix(c,uHaze,1.-smoothstep(-.02,.03,d.y)); }`;
const skyMats = [];
function skyOf(D) {
  const i = MAPS.indexOf(D), rgb = (hex, k) => ({ value: hot(hex, k) });
  return skyMats[i] ||= new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false,
    uniforms: { tN: U.tN, uT: U.uT, uSun: { value: new THREE.Vector3(...D.dir).normalize() }, ...(D.sky ? D.skyUniforms : { uHaze: rgb(D.fog.color, 1), uHigh: rgb(D.hemi[0], .6), uGlare: rgb(D.sun[0], 1) }) },
    vertexShader: 'varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); gl_Position.z=gl_Position.w*.999999; }',
    fragmentShader: `${GL_NOISE}${GL_HOR}uniform float uT; uniform vec3 uSun; varying vec3 vD;
${D.sky || SKY_PLAIN}
  void main(){ gl_FragColor=vec4(max(sky(normalize(vD)),0.),1.);
    #include <encodings_fragment>
  }` });
}
// the dome, and everything else that stays at the same distance wherever you go
const skyGroup = new THREE.Group(), skyDome = new THREE.Mesh(new THREE.SphereGeometry(110, 32, 16));
skyDome.renderOrder = 3; skyGroup.add(skyDome); scene.add(skyGroup);
// three.js packs the blurred sky in a format the graphics card cannot blend, so every pixel of every wall reads it twelve
// times. Unpacked once here into plain half floats, three reads give the same colour.
function smoothEnv(rt) {
  if (!renderer.capabilities.isWebGL2) return rt.texture;
  const t = bake(rt.width, rt.height, 'uniform sampler2D t; void main(){ vec4 c=texture2D(t,vU); gl_FragColor=vec4(c.rgb*exp2(c.a*255.-128.),1.); }', { t: { value: rt.texture } }, {});
  t.mapping = THREE.CubeUVReflectionMapping; rt.dispose(); return t;
}
// the same sky, blurred, becomes the reflection on every metal surface
function skyEnv(D) {
  const es = new THREE.Scene(), g = new THREE.SphereGeometry(50, 32, 16); es.add(new THREE.Mesh(g, skyOf(D)));
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(es, 0.03, 0.1, 100); pm.dispose(); g.dispose(); return smoothEnv(rt);
}
