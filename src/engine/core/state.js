// ================= State =================
const player = { pos: { x: 0, z: 0 }, y: 0, vy: 0, yaw: MAPS[0].yaw, pitch: 0.06, hp: 100 };
const state = { running: false, over: false, wave: 0, score: 0, kills: 0, toSpawn: 0, spawnT: 0, nextWaveT: 0, cur: LADDER[0], unlocked: 0, arms: [LADDER[0], KNIFE], burst: 0, burstT: 0, side: 0, ammo: GUNS.map(g => g.mag), reloading: 0, fireCd: 0, recoil: 0, hurt: 0, bob: 0, flowT: 0, switchT: 0, spin: 0, zoom: 0, clickT: 0, gren: 2, smoke: 1, throwCd: 0, throwAnim: 0, shake: 0, wheelT: 0, kickP: 0, runFx: 0, crouch: 0, med: 2, healT: 0, onGround: true, crouchLock: false, camY: 0, sprinting: false, dead: 0, safe: 0, abCd: 0, charge: 0, spT: 0, pol: 0, dashT: 0, dashX: 0, dashZ: 0, dashHit: null, stun: 0, rotor: 0, drinkT: 0, throwP: 0, rushT: 0, scratchT: 0, vapeT: 0, puffT: 0, callT: 0, airT: 0, phoneT: 0, punch: 0, hand: 0, note: '', noteT: 0 };
player.pos.x = cc(SPAWN.x); player.pos.z = cc(SPAWN.z);
let best = 0, gameT = 0;   // gameT: seconds played, stands still in the menu
try { best = parseInt(localStorage.getItem('duskyard-best') || '0', 10) || 0; } catch (e) {}
const keys = {};
let mouseDown = false, aimDown = false;

