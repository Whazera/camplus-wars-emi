// ================= State =================
const player = { pos: { x: 0, z: 0 }, y: 0, vy: 0, yaw: MAPS[0].yaw, pitch: 0.06, hp: 100 };
const state = { running: false, over: false, wave: 0, score: 0, kills: 0, toSpawn: 0, spawnT: 0, nextWaveT: 0, cur: LADDER[0], unlocked: 0, arms: [LADDER[0], KNIFE], burst: 0, burstT: 0, side: 0, ammo: GUNS.map(g => g.mag), reloading: 0, fireCd: 0, recoil: 0, hurt: 0, bob: 0, flowT: 0, switchT: 0, spin: 0, zoom: 0, clickT: 0, gren: 2, smoke: 1, throwCd: 0, throwAnim: 0, shake: 0, wheelT: 0, kickP: 0, runFx: 0, crouch: 0, med: 2, healT: 0, onGround: true, crouchLock: false, camY: 0, sprinting: false, dead: 0, safe: 0, abCd: 0, charge: 0, spT: 0, shotsLeft: 0, spShots: 0, pet: null, petHp: 0, dashT: 0, dashX: 0, dashZ: 0, warpT: 0, stun: 0, deaf: 0, dazT: 0, dazW: 0, airT: 0, note: '', noteT: 0, stabT: 0, lastGun: -1, shotT: 0, duck: false, wasLow: false, dip: .52, blockT: -1, velX: 0, velZ: 0 };
// The same for a bot, which lives by the same rules. The values that characters add to these need names of their own, see
// character() in character-kit.js
const botSheet = () => ({ id: '', n: 0, ch: 0, lv: 0, col: 0, pos: { x: 60, z: 46 }, y: 0, vy: 0, ground: true, yaw: 0, pitch: 0, hp: 100, wp: 0, mag: 30, reT: 0, shots: 0, fireCd: 0, hold: 0, held: true, dead: 0, safe: 0, stun: 0, deaf: 0, daz: 0, warpT: 0, dashT: 0, dashX: 0, dashZ: 0, tk: 0, spT: 0, shotsLeft: 0, shotCd: 0, spShots: 0, petHp: 0, cd: 0, charge: 0, k: 0, d: 0, meds: 2, quiet: 0, tgt: null, los: false, losT: 0, seeT: 0, path: null, pi: 0, thinkT: 0, stepT: 0, way: null, strafe: 1, strT: 0, stuck: 0, kn: 0, kCd: 0, pm: null, atPet: false, ix: 1e3, iz: 1e3, idle: 0, look: 0, hit: new Map(), acc: new Map(), last: null });
player.pos.x = cc(SPAWN.x); player.pos.z = cc(SPAWN.z);
let best = 0, gameT = 0;   // gameT: seconds played, stands still in the menu
try { best = parseInt(localStorage.getItem('duskyard-best') || '0', 10) || 0; } catch (e) {}
const keys = {};
let mouseDown = false, aimDown = false;

