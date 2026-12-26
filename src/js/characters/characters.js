// ================= Characters =================
// Everyone picks a character. The basic ability (F) comes back after a few seconds; the special (X) charges with time and damage dealt.
const CHARS = [
  { name: 'Il Doc', base: 'Bionic dash', cd: 5, special: 'Polenta cannon', time: 15, about: ['Bionic knee: dash through anything', 'Five sticky shots that slow enemies'], c: 0xffc83a },
  { name: 'Pippetta', base: 'Food theft', cd: 9, special: 'Ogre', time: 12, about: ['Steal a snack and half a magazine: hurt them, heal you', 'Huge jumps that crush what’s below'], c: 0xb08cff },
  { name: 'Lucky Luciano', base: 'Doomscroll', cd: 10, special: 'Picci', time: 20, about: ['Stuns everyone close by, even through walls', 'A robot friend who shoots for you, until someone shoots it down'], c: 0xff6fb5 },
  { name: 'Emilio', base: 'Helicopter', cd: 6, special: 'Cold beer', time: 15, about: ['Blades on the belt: a high, fast leap', 'No reloading, +25% damage, kills refill you to 125 health'], c: 0xffb01e },
  { name: 'Pasquy', base: 'Toxic fart', cd: 12, special: 'Carbonara', time: 20, about: ['A thick wall of gas: no one sees, others choke, you heal', 'Three plates that explode near enemies'], c: 0xffd25a },
  { name: 'Fede Zeta', base: 'Turbo sprint', cd: 9, special: 'Scratch card', time: 5.75, about: ['Blazing speed that hurts whoever you touch', '85% chance to win: immortal, endless ammo'], c: 0x62ff8e },
  { name: 'Daddy il Presidente', base: 'Toxic vape', cd: 12, special: 'Business call', time: 14, about: ['A toxic cloud that moves with you for 5 s', 'Pick up to three missile strikes on a map'], c: 0xc79bff },
  { name: 'Franco', base: 'Harassment', cd: 8, special: 'Esplosioni di allegria', time: 6, about: ['Teleport 5 metres in front of someone in your view, up to 20 metres away', 'Sings off-key: everyone within 9 metres covers their ears and can’t use weapons'], c: 0xffa0a8 },
  { name: 'Schino', base: 'Trouser flash', cd: 11, special: 'Pizza gun', time: 14, about: ['Drops his trousers: rivals looking at him within 12 metres cover their eyes for 2 seconds', 'A mounted gun that fires pizza. Walk away from it and come back while it lasts'], c: 0xff9a4a }];
const ABN = ['polenta cannon', 'ogre', 'Picci', 'food theft', 'bionic dash', 'toxic fart', 'explosive carbonara', 'turbo sprint', 'toxic vape', 'business call', 'pizza gun'];
const AB = 40, weaponName = i => GUNS[i] ? GUNS[i].name : ABN[i - AB] || 'something odd';
const hero = { map: 0, big: 0, ch: 0, hitW: -1, picShots: 0 };
try { hero.ch = Math.max(0, Math.min(CHARS.length - 1, parseInt(localStorage.getItem('duskyard-char') || '0', 10) || 0)); hero.map = Math.max(0, Math.min(5, parseInt(localStorage.getItem('duskyard-map') || '0', 10) || 0)); } catch (e) {}
const ogreOn = () => hero.ch === 1 && state.spT > 0;
const NOCHARGE = new Set([0, 1, 2, 6, 9, 10]);   // specials don't pay for the next special
function addCharge(d) { if (hero.hitW >= AB) { if (NOCHARGE.has(hero.hitW - AB)) return; if (NET.dm) d *= .6; } if (state.spT <= 0 && state.dead <= 0) state.charge = Math.min(100, state.charge + d * (NET.dm ? .12 : .06)); }
function withHit(code, f) { flushOwn(); hero.hitW = code; f(); flushOwn(); hero.hitW = -1; }
function flushOwn() { if (NET.on && NET.client) flushHits(); }   // so the kill message names the ability, not the gun

