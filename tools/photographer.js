// Runs inside the game's own scope, but only when "npm run pictures" asks for it: it is never part of the published game.
// Gives back one picture for every character, weapon and map, by folder. Each is drawn at twice its size and halved, for
// smooth edges.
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
  // characters and weapons, on nothing
  renderer.setClearColor(0, 0);
  {
    const w = 220, h = 250, sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(26, w / h, .1, 20), k = new THREE.DirectionalLight(0xffe0c4, 1.15), r = new THREE.DirectionalLight(0x5ff0ff, .8); sc.environment = saved[0].env;
    k.position.set(-2, 3, 4); r.position.set(3, 2, -3); sc.add(new THREE.HemisphereLight(0xcfeaf0, 0x4a3040, .85), k, r); cam.position.set(0, 1.62, 2.75); cam.lookAt(0, 1.44, 0);
    for (const c of CHARS) {
      const { body, legs, stance } = bodyOf(CHARS.indexOf(c), c.photo.tint), mat = droneMat(.08, .6), g = new THREE.Group(), [a, b] = legs.map(q => new THREE.Mesh(q, mat)); mat.userData.dis.value = 0;
      a.position.set(-stance, .87, 0); b.position.set(stance, .87, .05); b.rotation.x = -.5; g.add(new THREE.Mesh(body, mat), a, b); g.rotation.y = c.photo.turn; sc.add(g); await shoot(c.folder, sc, cam, w, h, false, .86); sc.remove(g);
    }
  }
  {
    const w = 330, h = 105, sc = new THREE.Scene(), cam = new THREE.OrthographicCamera(-1, 1, 1, -1, .01, 20), k = new THREE.DirectionalLight(0xfff4e6, 2.4); sc.environment = saved[0].env; k.position.set(3, 4, 1); sc.add(new THREE.HemisphereLight(0xffffff, 0xa09aa0, 1.7), k);
    for (const wp of GUNS) {
      if (wp.slot !== 'primary' && wp.slot !== 'secondary') continue;   // only what you can choose has a button
      const g = worldGun(GUNS.indexOf(wp)); g.position.set(0, 0, 0); g.rotation.set(0, 0, 0); g.scale.setScalar(1); if (wp.photo) wp.photo(g); sc.add(g); g.updateMatrixWorld(true);
      const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), L = Math.max((b.max.z - b.min.z) * 1.06, (b.max.y - b.min.y) * 1.08 * w / h, wp.photoSize || (wp.slot === 'primary' ? .95 : .6));
      cam.left = -L / 2; cam.right = L / 2; cam.top = L / 2 * h / w; cam.bottom = -cam.top; cam.updateProjectionMatrix(); cam.position.set(5, c.y, c.z); cam.lookAt(0, c.y, c.z); await shoot(wp.folder, sc, cam, w, h, false, .86); sc.remove(g);
    }
  }
  renderer.setClearColor(was, wasA);
  // the maps, from their best side
  {
    const w = 480, h = 200, cam = new THREE.PerspectiveCamera(58, w / h, .1, 200); cam.rotation.order = 'YXZ'; gunModels.forEach(m => { m.visible = false; });
    for (const D of MAPS) {
      window.sameLuck();   // from pictures.mjs: the scratches on a map don't depend on what was drawn before it
      const [x, y, z, a, b] = D.photo; setMap(MAPS.indexOf(D)); U.uRefOn.value = 0; cam.position.set(x, y, z); cam.rotation.set(a, b, 0); skyGroup.position.set(x, 0, z); updateSun(60, 60); renderer.shadowMap.needsUpdate = true; await shoot(D.folder, scene, cam, w, h, true, .8);
    }
  }
  return out;
};
