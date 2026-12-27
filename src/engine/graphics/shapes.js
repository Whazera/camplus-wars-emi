// ================= Shapes =================
// Characters, weapons and drones are built from simple shapes welded into one mesh, so each costs a single draw call.
// A part is [geometry, position, rotation, size, colour, glow]; forge() welds a list of them.
function forge(parts) {
  const P = [], Nn = [], C = [], G = [], m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), c = new THREE.Color(), v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const [geo, pos, rot, s, hex, glow] of parts) {
    const g = geo.index ? geo.toNonIndexed() : geo, sc = Array.isArray(s) ? new THREE.Vector3(...s) : new THREE.Vector3(s, s, s);
    m.compose(new THREE.Vector3(...pos), q.setFromEuler(e.set(...rot)), sc); nm.getNormalMatrix(m); c.setHex(hex);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      const a = [0, 1, 2].map(k => new THREE.Vector3().fromBufferAttribute(p, i + k).applyMatrix4(m));
      v.copy(a[1]).sub(a[0]).cross(a[2].clone().sub(a[0])).normalize();   // flat facets
      for (const t of a) { P.push(t.x, t.y, t.z); Nn.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b); G.push(glow); }
    }
  }
  const o = new THREE.BufferGeometry();
  o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3));
  o.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); o.setAttribute('glow', new THREE.Float32BufferAttribute(G, 1));
  return o;
}
// shapes to weld, and short names for what the lists repeat most
const BOX = new THREE.BoxGeometry(1, 1, 1), BALL = new THREE.SphereGeometry(1, 14, 10), AS_IS = [0, 0, 0], QUARTER = Math.PI / 2, INK = 0x14141a, WHITE = 0xf4f1ea;
const pipe = (top, bottom, height, sides = 10) => new THREE.CylinderGeometry(top, bottom, height, sides);
const cone = (radius, height, sides = 6) => new THREE.ConeGeometry(radius, height, sides);
const hoop = (radius, thick, arc = 6.284) => new THREE.TorusGeometry(radius, thick, 6, 18, arc);
const both = f => [...f(-1), ...f(1)];   // the same thing on either side
// a rod from a to b, r1 thick at the start and r2 at the end
const limb = (a, b, r1, r2, c) => { const d = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), L = d.length(), e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); return [new THREE.CylinderGeometry(r2, r1, L, 8), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], [e.x, e.y, e.z], 1, c, 0]; };
// what welded shapes are painted with: every part in its own colour, and the ones that glow do so by themselves
const propMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .38, metalness: .35, envMapIntensity: .7 });
propMat.onBeforeCompile = sh => { sh.vertexShader = 'attribute float glow; varying float vGl;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vGl = glow;'); sh.fragmentShader = 'varying float vGl;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += vColor * vGl;'); };
propMat.customProgramCacheKey = () => 'prop';
