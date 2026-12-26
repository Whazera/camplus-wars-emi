// Photographs heroes, guns and maps into src/assets/pictures/. Run it after changing how one of them looks.
// It needs a browser: npm install --no-save playwright && npx playwright install chromium
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, parts, singleFile } from './assemble.mjs';

let chromium;
try { ({ chromium } = await import('playwright')); } catch (e) { console.error('First run: npm install --no-save playwright && npx playwright install chromium'); process.exit(1); }

const photographer = fs.readFileSync(path.join(ROOT, 'tools/photographer.js'), 'utf8'), p = parts(photographer), end = p.game.lastIndexOf('})();');
const game = p.game.slice(0, end) + photographer + p.game.slice(end);
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({ viewport: { width: 640, height: 360 } });
page.on('pageerror', e => { console.error(e.message); process.exitCode = 1; });
// the same scratches and stains every time, so a picture only changes when the game does
await page.addInitScript(() => { let s = 7; Math.random = () => (s = s * 16807 % 2147483647) / 2147483647; window.requestAnimationFrame = () => 0; });
await page.setContent(singleFile(p, game), { waitUntil: 'load' });
await page.evaluate(() => document.fonts.load('900 96px Anybody'));
const pics = await page.evaluate(() => window.takePictures());
await browser.close();

const dir = path.join(ROOT, 'src/assets/pictures');
fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
let total = 0;
for (const [name, url] of Object.entries(pics)) { const data = Buffer.from(url.split(',')[1], 'base64'); total += data.length; fs.writeFileSync(path.join(dir, name + '.webp'), data); }
console.log(`${Object.keys(pics).length} pictures, ${Math.round(total / 1024)} KB, in src/assets/pictures/`);
