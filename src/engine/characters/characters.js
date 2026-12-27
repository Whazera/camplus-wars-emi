// ================= Characters =================
// Everyone picks a character. The basic ability (F) comes back after a few seconds; the special (X) charges with time and damage dealt.
sortShelf(CHARS);
const ABN = ['polenta cannon', 'ogre', 'Picci', 'food theft', 'bionic dash', 'toxic fart', 'explosive carbonara', 'turbo sprint', 'toxic vape', 'business call', 'pizza gun'];
const AB = 40, weaponName = i => GUNS[i] ? GUNS[i].name : ABN[i - AB] || 'something odd';
const hero = { map: 0, big: 0, ch: 0, hitW: -1, picShots: 0 };
hero.ch = Math.max(0, chosen('camplus-char', CHARS, () => localStorage.getItem('duskyard-char')));
hero.map = Math.max(0, chosen('camplus-map', MAPS, () => localStorage.getItem('duskyard-map')));
const ogreOn = () => hero.ch === 1 && state.spT > 0;
const NOCHARGE = new Set([0, 1, 2, 6, 9, 10]);   // specials don't pay for the next special
function addCharge(d) { if (hero.hitW >= AB) { if (NOCHARGE.has(hero.hitW - AB)) return; if (NET.dm) d *= .6; } if (state.spT <= 0 && state.dead <= 0) state.charge = Math.min(100, state.charge + d * (NET.dm ? .12 : .06)); }
function withHit(code, f) { flushOwn(); hero.hitW = code; f(); flushOwn(); hero.hitW = -1; }
function flushOwn() { if (NET.on && NET.client) flushHits(); }   // so the kill message names the ability, not the gun

