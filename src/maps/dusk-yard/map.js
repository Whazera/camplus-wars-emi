// ================= Dusk Yard =================
// The first map, and the largest: an industrial yard under a black sun, in the rain. yard.js builds the walls, lights.js
// everything that shines, sky.js the sky and the weather.
map({
  name: 'Dusk Yard', about: 'Large, neon and rain', order: 1,
  spawn: { x: 30, z: 23 }, yaw: 2.45, near: 24,
  fog: { color: 0x0e3038, far: 85, horizon: true }, hemi: [0x57bccb, 0x64283a, .78], sun: [0xff8a50, 1.75], dir: [-.75, .46, .35], rays: [-.75, .3, .35],   // the black sun hangs lower than its light
  bloom: .27, glow: [.9, 1.8], smoke: 1.35, wet: true, canal: -2.3,
  sky: SKY, skyUniforms: { uFlash: flash }, rooms, roomColour: 0x8ff0e0,
  ambience: [['highpass', 3400, .4, .011], ['bandpass', 1300, .5, .013, .13], ['lowpass', 95, 1, .1, .06]],   // rain and a low hum
  menu: [82, 7.4, 52, .03, 2.007, .5], photo: [82, 9, 46, -.08, 2.05],
  build: buildYard, light: yardLight,
  dress(root, sky) { dressYard(root); makeSerpent(root); makeRain(root); dressSky(sky); },
  animate(t) { stepSigns(t); stepSky(t); }
});
