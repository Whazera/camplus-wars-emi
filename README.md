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
| `npm run pictures` | Photographs heroes, guns and maps for the menus. Run it after changing how one of them looks. Needs Playwright once: `npm install --no-save playwright && npx playwright install chromium`. |
| `npm run build` | Makes the obfuscated game in `dist/`: `site/` for a website, `camplus-wars.html` as one file to send to a friend. |

| Folder | What it is |
|---|---|
| `src/js/world` | The first map, physics, routes for drones and bots |
| `src/js/maps` | The other maps |
| `src/js/graphics` | Rendering, sky, weather, effects |
| `src/js/characters` | Characters and their abilities |
| `src/js/combat` | Weapons, shooting, gadgets, enemies |
| `src/js/network` | Direct connections, online play, bots |
| `src/js/ui` | HUD, menus, lobby |
| `src/js/core` | Game state, sound, gamepad, main loop |
| `src/index.html`, `src/style.css` | The page and its look |
| `src/assets/pictures` | Menu pictures, made by `npm run pictures` |
| `version.json` | Version number and notes. Raise the number for every release. |

The build puts only the parts of three.js that the code mentions as `THREE.Something` in the game.

All files in `src/js` share one scope and are joined in the order given by `src/js/order.json`. Add new files to that list.

`Camplus Wars.html` is the launcher of the original project: it downloads the game from `pasqnettis/camplus-wars`, not from here.

Players' computers can see each other's IP address, so share a room code only with people you trust.

Uses three.js r128 and PeerJS 1.5.5 (MIT licence) and the Anybody font (SIL Open Font License).
