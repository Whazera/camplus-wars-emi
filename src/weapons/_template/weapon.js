// A weapon to copy, see GUIDA.md ("Aggiungere un'arma"). Everything else that can be said here is in
// src/engine/combat/weapon-kit.js
weapon({
  name: 'New rifle', slot: 'primary', note: 'A few words about it',   // slot: primary or secondary
  dmg: 24, head: 2,                                                   // health lost for each bullet, out of 100, and how many times that in the head
  fall: [28, 50, .7],                                                 // full damage up to 28 metres, from 50 on 70% of it
  mag: 25, reload: 1.9,                                               // bullets in the magazine, seconds to put in another
  rate: .12, auto: true,                                              // seconds between two shots, and whether holding the button is enough
  spread: .014, kick: .014, ads: 18,                                  // how wide the shots land, how hard it kicks, how much nearer things look while aiming
  move: 1, col: 0x7fd4ff,                                             // how fast you go with it, the colour of the trail its bullets leave
  snd: [3400, 1300, .11, 150, .28, .68],                              // how sharp the crack is, how deep the body and how long, how low the thump, how long the tail, how loud
  base: [.2, -.2, -.4], muzzleZ: -.76, hands: [.13, [0, -.05, -.26]], // where you hold it, where the barrel ends, where the two hands are along it
  // The pieces, in metres. The barrel points to -z, y is up.
  // cube(width, height, length, x, y, z, colour, tilt)   tube(radius, length, x, y, z, colour)
  model: g => solidGun(g, [
    cube(.056, .08, .36, 0, 0, .02, 0x3f5a63),            // the body
    cube(.03, .02, .3, 0, .05, .02, STEEL),               // the rail on top
    cube(.05, .054, .24, 0, 0, -.26, BLACK),              // where the left hand holds it
    tube(.013, .34, 0, .006, -.52, STEEL),                // the barrel
    tube(.02, .08, 0, .006, -.7, BLACK),
    cube(.01, .04, .014, 0, .055, -.36, BLACK),           // the sights
    cube(.028, .02, .04, 0, .07, -.12, BLACK),
    cube(.04, .17, .07, 0, -.12, -.07, SILVER, -.12),     // the magazine
    cube(.042, .12, .05, 0, -.1, .13, BLACK, .32),        // the grip
    cube(.044, .09, .24, 0, -.03, .32, 0x3f5a63, .06),    // the stock
    cube(.05, .12, .016, 0, -.04, .445, BLACK)
  ])
});
