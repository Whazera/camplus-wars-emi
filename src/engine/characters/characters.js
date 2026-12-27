// ================= Characters =================
// Every folder in src/characters has been read by now. The basic ability (F) comes back after a few seconds; the special (X)
// charges with time and with the damage you do.
sortShelf(CHARS);
const hero = { map: 0, ch: 0, big: 0, hitW: null, get me() { return CHARS[this.ch]; } };   // your choices. big: how much taller you are right now; hitW: what is hurting somebody, if not your gun
hero.ch = Math.max(0, chosen('camplus-char', CHARS, () => localStorage.getItem('duskyard-char')));
hero.map = Math.max(0, chosen('camplus-map', MAPS, () => localStorage.getItem('duskyard-map')));
const playing = c => hero.me === c, plays = (p, c) => CHARS[p.ch] === c;   // are you this character? Is p?

// the special of character ch if it is on, otherwise one that does nothing: so nobody has to ask first
const NONE = usual({}, USUAL.special), during = (ch, on) => on ? CHARS[ch].special : NONE, mySpecial = () => during(hero.ch, state.spT > 0);
const maxHp = () => mySpecial().maxHp, freeAmmo = () => mySpecial().freeAmmo, takes = (S, s) => typeof S.takes === 'function' ? S.takes(s) : S.takes;
// How people move, until an ability says otherwise in its body: can they crouch; load, how fast they go instead of what their gun
// allows; air, how much faster they are off the ground; run, a speed in metres a second that nothing slows down; how they jump and
// fall; tall, metres added to the height of the eyes; sway, how much the view rocks; fx, how much it stretches while moving
const MOVES = { duck: true, load: 0, air: 1, run: 0, jump: 5.2, gravity: 15, fall: 30, tall: 0, sway: 0, fx: 0 };
function movesOf(s, ch) { const c = CHARS[ch], a = c.base.on(s) && c.base.body, b = s.spT > 0 && c.special.body; return a || b ? { ...MOVES, ...a, ...b } : MOVES; }
// a character's own values, as they are at the start of a life
function freshOwn(ch) { const c = CHARS[ch], o = { ...c.own }; for (const k of c.timers) o[k] = 0; return o; }
function resetOwn() { Object.assign(state, freshOwn(hero.ch)); }
resetOwn();

const weaponName = w => (w || ODD).name, causeOf = code => CAUSES.get(code) || GUNS.find(q => q.code === code) || ODD;
function addCharge(d) { const w = hero.hitW; if (w) { if (!w.charge) return; if (NET.dm) d *= .6; } if (state.spT <= 0 && state.dead <= 0) state.charge = Math.min(100, state.charge + d * (NET.dm ? .12 : .06)); }
// everybody hurt inside f was hurt by this, not by your gun: withHit(bang, () => damageEnemy(e, 40, false))
function withHit(cause, f) { flushOwn(); hero.hitW = cause; f(); flushOwn(); hero.hitW = null; }
function flushOwn() { if (NET.on && NET.client) flushHits(); }   // so the kill message names the ability, not the gun
