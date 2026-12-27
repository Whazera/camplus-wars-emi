// Photographs every character, weapon and map for the menus: each picture goes in its own folder, as picture.webp. Run it
// after adding one or changing how it looks.
// It needs a browser: npm install --no-save playwright && npx playwright install chromium
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, parts, singleFile } from './assemble.mjs';
import { check } from './check.mjs';

let chromium;
try { ({ chromium } = await import('playwright')); } catch (e) { console.error('First run: npm install --no-save playwright && npx playwright install chromium'); process.exit(1); }
const errors = check();
if (errors.length) { console.error(errors.join('\n\n')); process.exit(1); }

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } }), trouble = text => { console.error(text); process.exitCode = 1; };
page.on('pageerror', e => trouble(e.message));
page.on('console', m => { if (m.type() === 'error' && m.text().startsWith('src/')) trouble(m.text()); });   // a folder that was left out
// the same scratches and stains every time, and nothing going on meanwhile, so a picture only changes when the game does
await page.addInitScript(() => {
  let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.sameLuck = () => { s = 7; };
  window.requestAnimationFrame = window.setInterval = window.setTimeout = () => 0;
});
await page.goto('about:blank');   // only a page opened from here on has them
const game = parts({ tool: 'tools/photographer.js' });
game.three = game.three.replaceAll('Math.random()', '(window.names=(window.names||0)+1e-9)');   // three.js gives every object a random name: without this, one more thing in the game would change the scratches on all the others
await page.setContent(singleFile(game), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.load('900 96px Anybody'));
const pics = await page.evaluate(() => window.takePictures());
await browser.close();

let total = 0;
for (const [folder, url] of Object.entries(pics)) {
  const data = Buffer.from(url.split(',')[1], 'base64'), file = path.join(ROOT, 'src', folder, 'picture.webp'); total += data.length;
  if (fs.existsSync(file) && fs.readFileSync(file).equals(data)) continue;
  console.log(`${fs.existsSync(file) ? 'changed' : 'new'}: src/${folder}/picture.webp`); fs.writeFileSync(file, data);
}
console.log(`${Object.keys(pics).length} pictures, ${Math.round(total / 1024)} KB`);
