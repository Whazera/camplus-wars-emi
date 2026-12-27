// A map to copy, see GUIDA.md ("Aggiungere una mappa"). Everything else that can be said here is in
// src/engine/maps/map-kit.js, and what floors and walls can be made of is the list M in src/engine/world/grid.js.
//
// The world is 120 x 120 metres, y is up. Floors, big walls and stairs are made of cells of 2 metres: cell 30 goes from metre 60
// to metre 62. This arena takes the cells from 20 to 39, so the metres from 40 to 80, both ways.
const deco = [], lamps = [], rooms = [];   // boxes to draw, pools of light on the floor, lamps that light up a room
map({
  name: 'New map', about: 'A few words about it',
  spawn: { x: 22, z: 30 }, yaw: -1.57, near: 12,                // where a match starts (a cell) and where you look (radians, 0 is -z); how far from an opponent you come back
  view: { x0: 19, z0: 19, size: 22 },                           // what the small map shows: first cell, how many
  fog: { color: 0xc3d3d9, far: 260 },                           // the colour of the distance, which is also that of the horizon
  sun: [0xffe9c8, 1.05], dir: [-.5, .7, .5],                    // colour and strength of the sun, and where it stands
  menu: [40, 7, 84, -.1, -.7, .3], photo: [43, 8.5, 83, -.26, -.7],   // from where the menu and the picture on the button see it: x, y, z, up or down, turn
  rooms, build, light: () => poolLight(lamps), dress
});

// everything people can walk on, hide behind or bump into
function build() {
  blankMap(); const { d3, S, wall, fence } = mapKit(deco), Cream = 0xe6d8bc, Wood = 0x8a5a3a, Teal = 0x2f8f94;
  // a floor of cells: from, to, what it is made of, colour, what kind of place it is. Where there is none, nobody can go
  const lay = (x0, z0, x1, z1, made, colour, kind) => rect(x0, z0, x1, z1, i => { LO[i] = 0; MLO[i] = GMAT[i] = made; T0[i] = colour; ZONE[i] = kind; });
  lay(20, 20, 39, 39, M.pave, 0xb8ab96, ZN.lot); lay(21, 34, 27, 38, M.lawn, 0xb8cf90, ZN.lot);
  // a wall 3 metres high all around. CAP means that nobody can be above this height here: so not even an ogre jumps over it
  rect(20, 20, 39, 39, (i, x, z) => { if (x > 20 && x < 39 && z > 20 && z < 39) return; LO[i] = 3; MLO[i] = M.panel; T0[i] = Cream; CAP[i] = .1; ZONE[i] = ZN.out; });

  // a house you can go through, with a flat roof you can stand on. wall(): along x or z, at which metre, from, to, how low it starts,
  // how high it is, its openings (from, to, 'd' a door or 'w' a window), the colour of the wall and of the frames
  lay(27, 24, 32, 28, M.floor, 0xd8c8ac, ZN.flat); slab(27, 24, 32, 28, 3, 3.25, M.panel);
  wall('x', 48, 54, 66, 0, 3, [[56, 58, 'd'], [60, 64, 'w']], Cream, Wood); wall('x', 58, 54, 66, 0, 3, [[55, 59, 'w'], [62, 64, 'd']], Cream, Wood);
  wall('z', 54, 48, 58, 0, 3, [[52, 54, 'd']], Cream, Wood); wall('z', 66, 48, 58, 0, 3, [[54, 57, 'w']], Cream, Wood);
  ramp(33, 24, 33, 27, 4, 0, 3.25, M.deck);   // the way up: cells, which way it climbs (1 +x, 2 -x, 3 +z, 4 -z), from which height to which
  fence(54.1, 48.1, 65.9, 48.1, 3.25, Wood); fence(54.1, 48.1, 54.1, 57.9, 3.25, Wood); fence(54.1, 57.9, 65.9, 57.9, 3.25, Wood); fence(65.9, 50.1, 65.9, 57.9, 3.25, Wood);
  S(59, 0, 52, 62, .85, 53.2, Wood);          // a table. S(from x, y, z, to x, y, z, colour) stops people and bullets, d3() is only to look at
  d3(58, .005, 51, 63, .02, 54.2, Teal);      // the carpet under it
  lamps.push({ x: 60, z: 53, ys: [2.9], r: 7 }); rooms.push({ x: 60, y: 2.5, z: 53, d: 13, i: .7 });

  // a platform with a way up on either side, and things to hide behind
  col(28, 33, 31, 35, 1.5, M.stone); ramp(26, 34, 27, 34, 1, 0, 1.5, M.stone); ramp(32, 34, 33, 34, 2, 0, 1.5, M.stone);
  cont(36, 30, 37, 32); cont(22, 23, 24, 24); for (const [x, z] of [[35, 23], [36, 23], [24, 30], [30, 31], [36, 36], [25, 37]]) crate(x, z); crateOn(36, 23, 1.2);
  for (const [x, z] of [[24, 27], [34, 34], [30, 22]]) barrier(x, z);
}

// what is only there to be seen
function dress(root) {
  decoMesh(root, deco, .6);                                                   // the boxes of build()
  lampMesh(root, lamps, new THREE.BoxGeometry(1.4, .06, .3), 0xfff0d0, 2);
  putSign(root, plateTex('NEW MAP', '#0b2a31', '#d8ff3a'), 60, 2.2, 77.98, 9, 1.4, Math.PI);   // a sign: the text and its colours, where, how wide and high, which way it faces
  // hills all around: how high the land is at each point, and its colour
  const outside = (x, z) => Math.max(40 - x, x - 80, 40 - z, z - 80), height = (x, z) => { const d = outside(x, z); return d < 0 ? -1 : noise2(x * .03, z * .03) * Math.min(14, d * .3) - .1; };
  landMesh(root, -60, -60, 180, 180, 5, height, (x, y, z) => noise2(x * .1, z * .1) > .5 ? 0x67743f : 0x5b6938);
}
