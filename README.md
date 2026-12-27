# Camplus Wars

A browser FPS to play with friends, over direct connections between your computers.

## Play

1. Open the game in Chrome or Edge, on a computer.
2. One player presses **Start a game** and sends the code or link to the others, who press **Join**.

Everyone needs the same version.

## Working on the game

You need [Node.js](https://nodejs.org) 22 or newer. Run `npm install` once, then:

| Command | What it does |
|---|---|
| `npm run dev` | Opens the game at http://localhost:8080 with readable code. Edit a file, reload the page. |
| `npm run check` | Checks every source file and names the file and line of a mistake. |
| `npm run pictures` | Photographs characters, weapons and maps for the menus. Run it after adding one or changing how it looks. Needs Playwright once: `npm install --no-save playwright && npx playwright install chromium`. |
| `npm run build` | Makes the obfuscated game in `dist/`: `site/` for a website, `camplus-wars.html` as one file to send to a friend. |

### Adding characters, weapons and maps

Each one is a folder that the game finds by itself. Copy `_template`, give the copy a new name, and it is in the menu: there is no list to update and no other file to touch. **[GUIDA.md](GUIDA.md)** (in Italian) goes through it step by step.

| Folder | What it is |
|---|---|
| `src/characters` | One folder for each character: how it looks, its two abilities, their sounds, how bots use them |
| `src/weapons` | One folder for each weapon: its numbers, shape and sound |
| `src/maps` | One folder for each map: walls, lights, sky |
| `src/parked` | Things that are kept but not in the game. Move a folder to `src/weapons` to bring it back |

### The engine

It knows no character, weapon or map by name: it only reads what each folder says about itself.

| Folder | What it is |
|---|---|
| `src/engine/core` | The list of what the game is made of, game state, sound, gamepad, main loop |
| `src/engine/world` | The grid the maps are built on, physics, routes for drones and bots |
| `src/engine/graphics` | Rendering, sky, effects, the simple shapes everything is made of |
| `src/engine/characters` | What characters are made with (`character-kit.js`) and what they have in common |
| `src/engine/combat` | What weapons are made with (`weapon-kit.js`), shooting, gadgets, enemies |
| `src/engine/maps` | What maps are made with (`map-kit.js`), changing from one to another |
| `src/engine/network` | Direct connections, online play, bots |
| `src/engine/ui` | HUD, menus, lobby |
| `src/index.html`, `src/style.css` | The page and its look |
| `tools` | The commands above |
| `version.json` | Version number and notes. Raise the number for every release. |

The files of the engine share one scope and are joined in the order given by `src/engine/order.json`, where `@weapons`, `@maps` and `@characters` stand for all the folders of that kind. Add new engine files to that list. Every folder in there has a scope of its own: it can use the whole engine, and the names it makes up stay inside.

The build puts only the parts of three.js that the code mentions as `THREE.Something` in the game.

`Camplus Wars.html` is the launcher of the original project: it downloads the game from `pasqnettis/camplus-wars`, not from here.

Players' computers can see each other's IP address, so share a room code only with people you trust.

Uses three.js r128 and PeerJS 1.5.5 (MIT licence) and the Anybody font (SIL Open Font License).
