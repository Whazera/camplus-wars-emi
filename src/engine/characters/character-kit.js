// ================= Character kit =================
// What the folders in src/characters are made with. GUIDA.md goes through it step by step ("Aggiungere un personaggio").
// A character only writes down what is particular about it. This is everything it can say, with what the game assumes when it
// says nothing. s is whoever it is about, you (state) or a bot (b): both keep their values under the same names.
const no = () => false, nothing = () => {};
// how people move, until an ability says otherwise in its body
const MOVES = {
  duck: true,                                               // can they crouch
  load: 0, run: 0,                                          // how fast they go, instead of what their gun allows; a speed in metres a second that nothing slows down
  air: 1, jump: 5.2, gravity: 15, fall: 30,                 // how much faster they are off the ground, how they jump and how they fall
  tall: 0, sway: 0, fx: 0                                   // metres added to the height of the eyes; how much the view rocks, and how much it stretches while moving
};
const USUAL = {
  // the basic ability
  base: {
    name: '?', about: '', wait: 8,
    use: nothing,          // what the key does. Answer false when it could not be used: then there is nothing to wait for
    on: no,                // for an ability that lasts: s => s.something > 0
    body: null,            // how they move meanwhile: whatever is not like in MOVES, for example { jump: 8 }
    near: false,           // bots run up to people meanwhile
    glow: 0                // the colour the others see on them meanwhile
  },
  // the special ability. Everything here counts only while it is on
  special: {
    name: '?', about: '', time: 10,                         // time: how many seconds it lasts
    banner: '', tip: '', bannerTime: 1.4,                   // the big text when it starts: its name if there is no banner, and a line below
    ready: () => true,                                      // can it start here and now? Say why not in state.note
    busy: no,                                               // the key does nothing while this is true
    prelude: null,                                          // something that comes before it, and then calls startSpecial() or not
    start: nothing, end: nothing,
    again: null,                                            // the key pressed once more while it is on
    status: () => '', tag: () => '',                        // text beside the key, and above your health
    // in place of the gun
    shoot: null,                                            // what the fire button does
    armed: () => true,                                      // s => does it replace the gun right now?
    every: .5, auto: false,                                 // seconds between two shots, and whether holding the button is enough
    shots: 0, tail: .5,                                     // how many there are, and how long it lasts after the last one
    handsFull: false,                                       // no gun, and nothing in its place
    // the rules
    body: null, near: false, glow: 0,                       // as above
    rooted: no,                                             // s => they can't walk
    jump: no, steer: no,                                    // the jump key and the mouse, when they do something else: answer true
    look: nothing, landed: nothing,                         // limits to where you can look; what happens when you come down from a jump
    maxHp: 100, freeAmmo: false, boost: 1, killHeals: false, // boost: how much harder guns hit. killHeals: back to maxHp with every kill
    takes: 1,                                               // how much of a hit gets through, 0 for nothing. May be a function of s
    deafens: 0,                                             // whoever is this near covers their ears and has no weapons
    pet: null,                                              // somebody who fights beside them, see pets.js
    // what the others see
    shown: () => true,                                      // s => can they see that it is on?
    held: null,                                             // what is in their hands instead of the gun, a shape
    column: 0                                               // colour of the light when look.special takes over
  },
  // what bots do with all this. see: t who they are looking at, d and d3 how far that is (on the ground, and in all), fx and fz
  // which way, want the direction to look in, aimed whether they do already, rooted whether they can walk, L how good they are
  bot: {
    base: no,                                               // (b, see) => use the basic ability. Answer false if it's no use now
    ready: () => true, special: nothing,                    // (b, see) => is this the moment? (b) => what happens when it starts
    fight: null,                                            // (b, see) => one shot of what replaces the gun; b.shotCd: seconds to the next
    walk: nothing,                                          // (b, see) => [x, z], to go somewhere of their own
    sees: nothing, lost: nothing,                           // (b, see, dt) while they see somebody, and while they don't
    after: nothing,                                         // (b, dt) at the end of their turn
    load: 0                                                 // how fast they go during the special, compared with empty hands
  }
};
const BOT_SHEET = botSheet();

function character(def) {
  const c = shelve(CHARS, {
    name: '',                                               // needed, like look.build
    photo: {}, look: {}, base: {}, special: {}, bot: {},    // photo and look are explained below, the others above
    own: {}, timers: [],                                    // values of its own, back to these at the start of every life; and countdowns, which the game runs
    step: nothing,                                          // (dt) at every frame, whoever you are: what it leaves around the map
    view: nothing,                                          // (dt) at every frame while you are it: what you hold
    clear: nothing,                                         // tidies up when a match begins or ends
    onOthers: nothing,                                      // (p, body, dt) at every frame for everybody else who is it
    wears: nothing,                                         // (p) => a thing at their waist
    pose: () => '', bare: no,                               // (p) => a pose from its body.js; (p, pose) => are the hands empty?
    share: () => null, read: list => list                   // (s) => a short list the others need to know; (list) => p.shared on their side
  }, def);
  for (const k in USUAL) usual(c[k], USUAL[k], k + '.');
  for (const q of ['base', 'special']) if (c[q].body) usual({ ...c[q].body }, MOVES, q + '.body.');
  usual(c.photo, { tint: 0x2f9fb0, turn: -.25 }, 'photo.'); // for the picture in the menu: colour of the clothes, which way it looks
  // build makes the body, see bodies.js; special makes another one for while the special lasts. skin and ears are for when it
  // covers its ears: ears is how far from the middle the hands are. cover is the arm it covers its eyes with: left (1) or right
  // (-1), how far out the shoulder is, and its colours
  usual(c.look, { build: null, special: null, skin: 0xeebb98, ears: .275, cover: {} }, 'look.');
  usual(c.look.cover, { side: 1, width: .33, skin: c.look.skin, sleeve: undefined }, 'look.cover.');
  if (!c.name || !c.look.build) throw Error('a character needs a name and look.build');
  for (const k of [...Object.keys(c.own), ...c.timers]) if (k in state || k in BOT_SHEET) throw Error(`the game already uses the name ${k}, so own and timers need another one`);
  return c;
}

// Something that can hurt people. What the others read when somebody goes down is its name; the rest are rules about it:
//   charge   false for what specials do: it doesn't pay for the next special
//   blast    the arrow round the crosshair points at the explosion, not at whoever caused it
//   source   () => the place that arrow points at, for things that hurt by themselves, like a cloud
//   struck   (b) => what else happens to whoever is hit: a bot, or you when there is no b
const CAUSES = new Map(), ODD = { code: '', name: 'something odd' };
function damage(name, more) { const q = Object.assign(usual({ ...more }, { charge: true, blast: false, source: null, struck: null }, 'damage: '), { code: idHere(name), name, ability: true }); CAUSES.set(q.code, q); return q; }

// Something the others must see too. const show = online('bang', (p, x, y, z) => …) says what their browsers do about it, p
// being whoever it comes from; show(x, y, z) sends it, and show.as(b, x, y, z) sends it for a bot, and does it here as well.
// What arrives is safe to use: numbers between -999 and 999 with two decimals, texts of 24 letters at most, 0 for what is missing.
const SIGNALS = new Map(), short = v => typeof v === 'number' ? r2(v) : v;
function online(name, f) { const id = idHere(name), show = (...a) => ev('b', id, ...a.map(short)); SIGNALS.set(id, f); show.as = (b, ...a) => botEv(b, 'b', id, ...a.map(short)); return show; }
const idHere = name => content.folder.split('/').pop() + '/' + name;

// What you hold while you are this character. All of it is hidden at every frame, then view() shows what is in use
const hands = [];
function inHand(thing, parent = camera) { thing.visible = false; parent.add(thing); NOMIRROR.push(thing); hands.push(thing); return thing; }
// a phone in the left hand, and what is on its screen
function makePhone(picture) {
  const g = new THREE.Group(), skin = 0xeebb98, shell = new THREE.Mesh(new THREE.BoxGeometry(.15, .29, .016), new THREE.MeshStandardMaterial({ color: 0x101216, roughness: .2, metalness: .8 }));
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(.136, .27), new THREE.MeshBasicMaterial({ map: picture, color: hot(0xffffff, 1.15), fog: false })); screen.position.z = .0095;
  g.add(shell, screen, new THREE.Mesh(forge([[BOX, [-.03, -.13, -.03], [0, 0, .1], [.13, .13, .05], skin, 0], [BOX, [.085, -.08, 0], [0, 0, -.2], [.03, .11, .035], skin, 0], ...[0, 1, 2].map(k => [BOX, [-.088, -.03 - k * .042, .008], AS_IS, [.026, .034, .045], skin, 0]), [pipe(.05, .07, .5), [-.06, -.36, .1], [-.4, 0, .15], 1, 0x2c313c, 0]]), propMat));
  return inHand(g);
}
// a colour over the whole screen: const red = tint('radial-gradient(…)'), then red(true) and red(false)
function tint(background, edge = '') { const e = document.createElement('div'); e.className = 'tint'; e.style.background = background; e.style.boxShadow = edge; $('hud').insertBefore(e, $('stunfx')); return on => { e.classList.toggle('on', !!on); }; }
// a box in the middle of the screen. How it looks goes in a style.css in the character's folder
function panel(id, html) { const e = document.createElement('div'); e.id = id; e.hidden = true; e.innerHTML = html; $('hud').insertBefore(e, $('banner')); return e; }
