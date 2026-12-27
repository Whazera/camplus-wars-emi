# Guida: aggiungere personaggi, armi e mappe

Ogni personaggio, ogni arma e ogni mappa è una cartella a sé. Il gioco trova le cartelle da solo: per aggiungerne una non c'è nessun elenco da aggiornare e nessun altro file da toccare.

| Cartella | Che cosa contiene |
|---|---|
| `src/characters` | I personaggi: aspetto, abilità, suoni, e come li usano i bot |
| `src/weapons` | Le armi: numeri, forma, suono |
| `src/maps` | Le mappe: muri, luci, cielo |
| `src/engine` | Il motore, uguale per tutti: movimento, spari, rete, bot, grafica, menu |

## I tre passi

1. **Copia la cartella `_template`** di quello che vuoi aggiungere e dai alla copia un nome nuovo, con lettere minuscole, numeri e trattini. Per esempio `src/characters/_template` diventa `src/characters/mario-rossi`.
2. **Provala.** Avvia `npm run dev` e apri http://localhost:8080: è già nel menu e ci puoi già giocare, anche con i bot. Cambia i file della tua cartella, salva e ricarica la pagina.
3. **Fai la foto per il menu** con `npm run pictures`. Senza foto, nel menu si vede solo il nome.

Come si installano questi comandi è spiegato nel [README](README.md).

**Senza installare niente**, dal sito di GitHub: apri il file del modello e copia il testo, poi **Add file → Create new file**, scrivi il percorso intero (per esempio `src/weapons/mio-fucile/weapon.js`) e incolla. Se c'è un errore la pubblicazione si ferma, il sito resta com'era e la scheda **Actions** dice in quale file e in quale riga.

## Da sapere

- **Gli errori si vedono subito.** `npm run dev` e `npm run check` dicono il file e la riga. Se una cartella ha un problema che si scopre solo all'avvio, il gioco parte senza di lei e il menu spiega perché. Lo stesso vale per una parola scritta male: `relaod means nothing here`, seguito dalle parole giuste.
- **Il nome della cartella** serve al gioco per ricordare le scelte di chi gioca: dopo la pubblicazione è meglio non cambiarlo. Quello che si legge nel gioco è `name`, e puoi cambiarlo quando vuoi.
- **Il posto nel menu** è `order`: `order: 2.5` lo mette fra il secondo e il terzo. Senza, va in fondo.
- **Per togliere** qualcosa cancella la sua cartella. Per metterlo da parte spostala in `src/parked`.
- **Chi gioca insieme deve avere le stesse cartelle.** Altrimenti la lobby lo dice e i due non si vedono in partita.
- **I nomi che inventi in una cartella valgono solo lì**, quindi non disturbano gli altri. Puoi però usare tutto quello che offre il motore.
- **Una cartella può avere più file `.js`**: si leggono in ordine alfabetico, e per ultimo quello principale (`character.js`, `weapon.js` o `map.js`). Un file `style.css` si aggiunge allo stile della pagina. Immagini e audio invece non entrano nel gioco: qui tutto è disegnato e suonato dal codice, ed è per questo che pesa poco.

L'elenco completo di quello che si può scrivere, con il valore che vale se non scrivi niente, è all'inizio di questi tre file: [character-kit.js](src/engine/characters/character-kit.js), [weapon-kit.js](src/engine/combat/weapon-kit.js), [map-kit.js](src/engine/maps/map-kit.js).

## Aggiungere un personaggio

Il modello è diviso in tre file: `body.js` è l'aspetto, `abilities.js` quello che sa fare, `character.js` mette insieme le due cose.

### L'aspetto

Il corpo è un elenco di forme semplici: `[forma, [x, y, z], [rotazioni], grandezza, colore, luminosità]`. I piedi sono a 0, gli occhi a circa 1,7, il viso guarda verso +z. Le misure sono in metri.

| Forma | Che cos'è |
|---|---|
| `BOX`, `BALL` | Un cubo di lato 1 e una palla di raggio 1, da allungare con la grandezza |
| `pipe(raggioSopra, raggioSotto, altezza)` | Un cilindro |
| `cone(raggio, altezza)`, `hoop(raggio, spessore)` | Un cono, un anello |
| `limb([da], [a], raggio1, raggio2, colore)` | Un'asta da un punto a un altro: è già una riga dell'elenco |
| `...face(altezza, raggio, pelle, { hair })` | Una testa con occhi, naso e bocca |
| `...glasses(altezza, raggio)` | Gli occhiali |
| `...arms(pelle, maniche, larghezza, altezza)` | Le braccia |
| `leg(pantaloni, scarpe)` | Una gamba |
| `...both(lato => [ ... ])` | La stessa cosa a destra e a sinistra |

`col` è il colore del giocatore: usalo per la maglia, così gli altri lo riconoscono. La parte che si può colpire è uguale per tutti, quindi tieni le proporzioni degli altri personaggi.

### Le abilità

Ogni personaggio ne ha due: `base` (tasto F) torna pronta dopo qualche secondo, `special` (tasto X) si carica giocando. Queste sono le parole più usate.

| `base` | |
|---|---|
| `name`, `about` | Il nome e la riga di spiegazione nel menu |
| `wait` | Secondi di attesa prima di poterla riusare |
| `use` | La funzione che fa partire l'abilità |
| `on` | Se dura nel tempo, quando è attiva: `s => s.springT > 0` |
| `body` | Come ci si muove intanto: `{ jump: 8 }` salta più in alto, `{ run: 18 }` corre, `{ fall: 3 }` plana |

| `special` | |
|---|---|
| `time` | Quanti secondi dura |
| `start`, `end` | Che cosa succede quando comincia e quando finisce |
| `shoot`, `every`, `shots` | Che cosa fa il tasto di fuoco al posto dell'arma, ogni quanti secondi, quante volte |
| `held`, `shown` | L'oggetto che gli altri ti vedono in mano, e quando |
| `boost`, `takes` | Quanto fanno male i tuoi colpi e quanto senti quelli degli altri: `1.25` è un quarto in più, `.5` la metà |
| `maxHp`, `freeAmmo`, `killHeals` | Più vita, niente ricariche, vita piena a ogni eliminazione |
| `body` | Come sopra |

`timers: ['springT']` crea conti alla rovescia che scendono a zero da soli. `own: { colpi: 0 }` crea valori che ripartono da capo a ogni vita. Si leggono in `state` se sei tu, in `b` se è un bot.

### I pezzi già pronti

| Per | Scrivi |
|---|---|
| Dare un nome a un'abilità che ferisce, da leggere quando qualcuno va giù | `const bang = damage('gong')` |
| Colpire tutti quelli che stanno vicino a un punto | `areaHit(punto, raggio, danno, secondiStordito, bang)` |
| Un anello che si allarga, delle schegge, una colonna di luce, un raggio | `ring(p, raggio, colore, secondi)`, `burst(p, 'arc', quante)`, `column(x, y, z, colore)`, `beam(...)` |
| Schegge di un colore nuovo | `sparkMats.formaggio = { color: hot(0xffd25a, 1.5) }`, poi `burst(p, 'formaggio', 6)` |
| Un suono | `sfx(funzione)`, e dentro la funzione `tone`, `noise`, `thump`, `bell`, `clack` |
| Un oggetto nella tua mano | `const g = inHand(new THREE.Mesh(forma, propMat))` |
| Un telefono in mano, un colore su tutto lo schermo | `makePhone(immagine)`, `tint(sfondo)` |
| Una scritta grande, una piccola | `showBanner('Testo', 'sotto')`, `state.note = 'Testo'; state.noteT = 1.4` |
| **Far vedere agli altri quello che fai** | `const show = online('gong', (p, x, y, z) => { ... })`, poi `show(x, y, z)` |
| Far fare la stessa cosa a un bot | `show.as(b, x, y, z)`, e per ferire `botArea(...)` o `botDeal(...)` |

Ricorda la riga in grassetto: ogni giocatore vede solo quello che succede nel proprio browser, più quello che gli altri gli mandano con `online`.

### Da chi copiare

| Se vuoi | Guarda in `src/characters` |
|---|---|
| Uno scatto che ferisce | `il-doc/dash.js` |
| Proiettili che lasciano una chiazza | `il-doc/polenta.js` |
| Trasformarti, saltare in testa agli altri | `pippetta/ogre.js` |
| Togliere vita e prenderla per te | `pippetta/theft.js` |
| Stordire chi è vicino | `lucky-luciano/scroll.js` |
| Un compagno che combatte con te | `lucky-luciano/picci.js` |
| Volare | `emilio/helicopter.js` |
| Più vita e colpi infiniti | `emilio/character.js` |
| Una nuvola ferma, o una che ti segue | `pasquy/gas.js`, `daddy-il-presidente/vape.js` |
| Bombe che scoppiano vicino ai nemici | `pasquy/carbonara.js` |
| Correre addosso agli altri, tentare la fortuna | `fede-zeta/sprint.js`, `fede-zeta/card.js` |
| Scegliere un punto su una mappa | `daddy-il-presidente/call.js` |
| Teletrasportarti | `franco/harass.js` |
| Impedire agli altri di sparare | `franco/song.js` |
| Abbagliare chi ti guarda | `schino/trousers.js` |
| Un'arma da piazzare a terra | `schino/pizza-gun.js` |

## Aggiungere un'arma

Basta un file, `weapon.js`. I giocatori hanno 100 di vita.

| Parola | Che cosa fa |
|---|---|
| `name`, `note` | Il nome e due parole di spiegazione |
| `slot` | `'primary'` o `'secondary'` |
| `dmg`, `head` | Vita tolta da ogni colpo, e quante volte tanto in testa |
| `fall` | `[28, 50, .7]`: danno pieno fino a 28 metri, dai 50 in poi il 70% |
| `mag`, `reload` | Colpi nel caricatore, secondi per cambiarlo |
| `rate`, `auto` | Secondi fra un colpo e l'altro, e se basta tenere premuto |
| `spread`, `kick` | Quanto si allargano i colpi, quanto rincula |
| `ads`, `zoom` | Quanto si avvicina la vista quando miri, oppure `zoom: true` per il mirino da cecchino |
| `move` | Quanto sei veloce con quell'arma: `1.1` è il 10% in più |
| `pellets`, `burst`, `spin`, `twin` | Fucile a pompa, raffica, canne che girano, una per mano |
| `col`, `snd` | Colore della scia, suono dello sparo |

Per non farla troppo forte guarda **Kill time** nella schermata delle armi, cioè il tempo che ci vuole per buttare giù una persona se ogni colpo va a segno. Le armi principali di adesso stanno fra 0,35 e 0,55 secondi; il cecchino ne chiede 1,15, ma gli basta un colpo in testa.

La forma è un elenco di pezzi, con la canna verso -z:

```js
cube(larghezza, altezza, lunghezza, x, y, z, colore, inclinazione)
tube(raggio, lunghezza, x, y, z, colore)
```

I colori già pronti sono `BLACK`, `STEEL`, `SILVER`, `WOOD` e `WALNUT`. `base` dice dove tieni l'arma, `muzzleZ` dove finisce la canna, `hands` dove stanno le due mani.

Da copiare: `ak-47` (fucile semplice), `auto-shotgun` (pompa), `burst-rifle` (raffica), `sniper` (mirino), `minigun`, `twin-smgs` (una per mano). In `src/parked/weapons` ce ne sono sei che non sparano proiettili normali: razzi, lame che rimbalzano, scariche elettriche.

## Aggiungere una mappa

Basta un file, `map.js`. Il mondo è un quadrato di 120 metri diviso in **60 × 60 celle da 2 metri**: la cella 30 va dal metro 60 al metro 62. Pavimenti, muri grossi e salite si fanno a celle; porte, finestre, ringhiere e mobili si fanno in metri.

| A celle | |
|---|---|
| `rect(x0, z0, x1, z1, i => { ... })` | Fa qualcosa su ogni cella del rettangolo: `LO[i]` è l'altezza, `MLO[i]` il materiale, `T0[i]` il colore |
| `col(x0, z0, x1, z1, altezza, M.stone)` | Un blocco pieno da terra |
| `slab(x0, z0, x1, z1, sotto, sopra, M.panel)` | Un tetto, un piano di sopra o un ponte |
| `ramp(x0, z0, x1, z1, verso, da, a, M.deck)` | Una salita: verso 1 è +x, 2 è -x, 3 è +z, 4 è -z |
| `crate(x, z)`, `barrier(x, z)`, `cont(x0, z0, x1, z1)` | Una cassa, una barriera, un container |

| In metri | |
|---|---|
| `S(x0, y0, z0, x1, y1, z1, colore)` | Una scatola solida: ferma persone e colpi |
| `d3(x0, y0, z0, x1, y1, z1, colore)` | Una scatola solo da vedere |
| `wall('x', z, da, a, base, altezza, [[56, 58, 'd']], muro, cornici)` | Un muro con porte (`'d'`) e finestre (`'w'`) |
| `fence(x0, z0, x1, z1, y, colore)` | Una ringhiera |

Quattro cose da ricordare:

- **Dove si può camminare** lo dice `ZONE[i]`. Una cella senza zona è fuori: lì i bot non vanno e nessuno ci compare.
- **Il bordo va chiuso** con `CAP[i] = .1`, come nel modello: così non lo scavalca nemmeno chi ha un'abilità per saltare o volare.
- **Le strade dei bot si calcolano da sole.** Camminando si salgono gradini di mezzo metro; con un salto si arriva a 1,4 metri, e una cassa è alta 1,2.
- **`menu` e `photo`** sono i punti da cui si vede la mappa dietro il menu e nella foto del pulsante.

I materiali sono l'elenco `M` in [grid.js](src/engine/world/grid.js): `pave`, `lawn`, `floor`, `panel`, `stone`, `brick`, `concrete`, `deck`, `sand`, `snow` e altri. Le luci sono `sun`, `hemi`, `fog` e `rooms`; se non scrivi `sky`, il cielo è sereno e prende i colori della mappa.

Da copiare: `fallout-lane` è la più piccola, `gate-13` ha interni ed esterni, `high-tide` è circondata dal mare, `whiteout` ha neve e burroni.
