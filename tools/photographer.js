// Runs inside the game's own scope, but only when "npm run pictures" asks for it: it is never part of the published game.
// Each picture is drawn at twice its size and halved, for smooth edges.
window.takePictures = async () => {
  const out = {}, S = 2, was = renderer.getClearColor(new THREE.Color()), wasA = renderer.getClearAlpha();
  const shoot = async (name, sc, cam, w, h, solid, q) => {
    const rt = new THREE.WebGLRenderTarget(w * S, h * S), buf = new Uint8Array(w * h * S * S * 4);
    renderer.setRenderTarget(rt); renderer.clear(); renderer.render(sc, cam); renderer.readRenderTargetPixels(rt, 0, 0, w * S, h * S, buf); renderer.setRenderTarget(null); rt.dispose();
    if (solid) for (let i = 3; i < buf.length; i += 4) buf[i] = 255;
    const big = document.createElement('canvas'), cv = document.createElement('canvas'); big.width = w * S; big.height = h * S; cv.width = w; cv.height = h;
    big.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(buf), w * S, h * S), 0, 0);
    const x = cv.getContext('2d'); x.imageSmoothingQuality = 'high'; x.translate(0, h); x.scale(1, -1); x.drawImage(big, 0, 0, w, h); out[name] = cv.toDataURL('image/webp', q);
  };
  // heroes and guns, on nothing
  renderer.setClearColor(0, 0);
  {
    const w = 220, h = 250, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, w / h, .1, 20), k = new THREE.DirectionalLight(0xffe0c4, 1.15), r = new THREE.DirectionalLight(0x5ff0ff, .8); sc.environment = saved[0].env;
    k.position.set(-2, 3, 4); r.position.set(3, 2, -3); sc.add(new THREE.HemisphereLight(0xcfeaf0, 0x4a3040, .85), k, r); cam.position.set(0, 1.62, 2.75); cam.lookAt(0, 1.44, 0);
    const TINT = [0x2f9fb0, 0xe0702c, 0xff5ea8, 0x3f8f5a, 0xc8443a, 0x4a62c8, 0xc4202e, 0x2f7fc0, 0x2f8f5a], TURN = [-.3, .28, -.22, .26, .22, -.2, -.3, -.32, .26];
    for (let i = 0; i < CHARS.length; i++) {
      const G = heroGeo(TINT[i % TINT.length], i, false), mat = droneMat(.08, .6), g = new THREE.Group(), a = new THREE.Mesh(G.l1, mat), b = new THREE.Mesh(G.l2, mat); mat.userData.dis.value = 0;
      a.position.set(-.13, .87, 0); b.position.set(.13, .87, .05); b.rotation.x = -.5; g.add(new THREE.Mesh(G.body, mat), a, b); g.rotation.y = TURN[i % TURN.length]; sc.add(g); await shoot('hero' + i, sc, cam, w, h, false, .86); sc.remove(g);
    }
  }
  {
    const w = 330, h = 105, sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 20), k = new THREE.DirectionalLight(0xfff4e6, 2.4); sc.environment = saved[0].env; k.position.set(3, 4, 1); sc.add(new THREE.HemisphereLight(0xffffff, 0xa09aa0, 1.7), k);
    for (const i of [...PRIM, ...SECO]) {
      const g = worldGun(i); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); if (GUNS[i].twin) { g.children[1].position.set(0, -.03, .3); g.children[0].position.x = 0; } sc.add(g); g.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), L = Math.max((b.max.z - b.min.z) * 1.06, (b.max.y - b.min.y) * 1.08 * w / h, GUNS[i].twin ? .7 : GUNS[i].slot === 'a' ? .95 : .6);
      cam.left = -L / 2; cam.right = L / 2; cam.top = L / 2 * h / w; cam.bottom = -cam.top; cam.updateProjectionMatrix(); cam.position.set(5, c.y, c.z); cam.lookAt(0, c.y, c.z); await shoot('gun' + i, sc, cam, w, h, false, .86); sc.remove(g);
    }
  }
  renderer.setClearColor(was, wasA);
  // the maps, from their best side
  {
    const w = 480, h = 200, cam = new THREE.PerspectiveCamera(58, w / h, .1, 200), VIEW = [[82, 9, 46, -.08, 2.05], [38, 11, 88, -.2, -.7], [32, 6, 84, -.06, -.72], [20, 9, 84, -.12, -.92], [43, 9, 90, -.24, -.72], [20, 10, 86, -.2, -.98]]; cam.rotation.order = 'YXZ';
    U.uRefOn.value = 0; gunModels.forEach(m => { m.visible = false; });
    for (let i = 0; i < MAPS.length; i++) {
      const [x, y, z, a, b] = VIEW[i] || VIEW[0]; setMap(i); cam.position.set(x, y, z); cam.rotation.set(a, b, 0); skyGroup.position.set(x, 0, z); updateSun(60, 60); renderer.shadowMap.needsUpdate = true; await shoot('map' + i, scene, cam, w, h, true, .8);
    }
  }
  return out;
};
