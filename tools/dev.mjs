// Local server with the readable code. Edit a file in src/, reload the page, and the change is there.
import http from 'node:http';
import { parts, siteFiles } from './assemble.mjs';
import { check } from './check.mjs';

const PORT = Number(process.env.PORT) || 8080;
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript; charset=utf-8', woff2: 'font/woff2', webp: 'image/webp' };

http.createServer((req, res) => {
  const name = new URL(req.url, 'http://x').pathname.slice(1) || 'index.html';
  try {
    const errors = name === 'index.html' ? check() : [];
    if (errors.length) { console.error(errors.join('\n\n')); res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); return res.end(errors.join('\n\n')); }
    const files = siteFiles(parts());
    if (!Object.hasOwn(files, name)) { res.writeHead(404); return res.end('Not found'); }
    res.writeHead(200, { 'Content-Type': TYPES[name.split('.').pop()], 'Cache-Control': 'no-store' });
    res.end(files[name]);
  } catch (e) { console.error(e.message); res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' }); res.end(e.message); }
}).listen(PORT, '127.0.0.1', () => console.log(`Camplus Wars: http://localhost:${PORT}  (Ctrl+C to stop)`));
