// ================= Pets =================
// A special can bring somebody along who fights beside you: special.pet = { name, hp }. The character puts its model in state.pet
// (and in p.pet for the others) and moves it; being shot at is the same for all of them, and is here. When one breaks, the
// special is over. userData.fl is how long the model has to flash after a hit.
const petAcc = new Map(), myPet = () => mySpecial().pet && state.dead <= 0 && state.pet && state.pet.visible ? state.pet : null;
const petOf = id => { if (id === NET.me) return myPet(); const p = NET.peers.get(id); return p && during(p.ch, p.sp).pet && !p.dead && p.pet && p.pet.visible ? p.pet : null; };
function hitPet(id, d) {   // hurt somebody else's (or one of the bots')
  const m = petOf(id); if (!m || !(d > 0)) return; m.userData.fl = .09; burst(m.position, 'arc', 3, 4);
  if (id === NET.me) hurtPet(d); else if (myBot(id)) hurtBotPet(id, d); else petAcc.set(id, (petAcc.get(id) || 0) + d);
}
function petsNear(p, r, dmg) { if (NET.dm) for (const q of NET.peers.values()) { const m = petOf(q.id); if (!m) continue; const d = m.position.distanceTo(p); if (d < r && segLOS(p.x, p.y + .2, p.z, m.position.x, m.position.y, m.position.z)) hitPet(q.id, dmg * (1 - d / r * .5)); } }
function petBreaks(p) { burst(p, 'fire', 14, 9); burst(p, 'arc', 12, 7); shock(p, 2.2); sfx('smack', 0, p); sfx('clink', 0, p); }
function hurtPet(d) {
  const m = myPet(); if (!(d > 0) || !m || state.safe > 0) return; state.petHp -= d; m.userData.fl = .09; sfx('clink', 0, m.position); if (state.petHp > 0) return;
  const { name } = mySpecial().pet; petBreaks(m.position); m.visible = false; endSpecial(); state.note = name + ' was destroyed'; state.noteT = 2.2; updateHUD();
}
function hurtBotPet(id, d) { const b = BOT.sims.get(id); if (!b || b.spT <= 0 || b.safe > 0) return; b.petHp -= d; if (b.petHp <= 0) { const m = petOf(id); if (m) petBreaks(m.position); b.spT = 0; } }
function dropPet(p) { if (!p.pet) return; scene.remove(p.pet); p.pet.material.dispose(); p.pet = null; }
