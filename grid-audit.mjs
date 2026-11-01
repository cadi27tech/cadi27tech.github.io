// Finds grids whose last row is not full (orphan boxes) on every built page, at common desktop widths.
// Usage: node grid-audit.mjs  (after npm run build)
import { createServer } from 'node:http';
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = fileURLToPath(new URL('./dist/', import.meta.url));
const types = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.pdf': 'application/pdf' };
const server = createServer((req, res) => {
  let p = join(root, decodeURIComponent(req.url.split('?')[0]));
  if (existsSync(p) && statSync(p).isDirectory()) p = join(p, 'index.html');
  if (!existsSync(p)) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'content-type': types[extname(p)] || 'application/octet-stream' });
  res.end(readFileSync(p));
}).listen(0);
const base = `http://localhost:${server.address().port}`;
const pages = [];
(function walk(d, rel) { for (const f of readdirSync(d)) { const full = join(d, f); if (statSync(full).isDirectory()) walk(full, `${rel}${f}/`); else if (f === 'index.html') pages.push(rel); } })(root, '/');

const browser = await chromium.launch();
let bad = 0;
for (const width of [1920, 1440, 1280, 1100, 800]) {
  const page = await browser.newPage({ viewport: { width, height: 900 } });
  for (const url of pages) {
    await page.goto(base + url, { waitUntil: 'load' });
    const found = await page.evaluate(() => [...document.querySelectorAll('*')].filter((el) => {
      const cs = getComputedStyle(el);
      const wrapList = cs.display === 'flex' && cs.flexWrap === 'wrap' && /^(UL|OL)$/.test(el.tagName); // card lists that wrap
      return (cs.display === 'grid' || wrapList) && el.tagName !== 'LI' && el.children.length > 1 && el.getBoundingClientRect().height > 0;
    }).map((el) => {
      const kids = [...el.children].filter((c) => getComputedStyle(c).display !== 'none' && c.getBoundingClientRect().height > 60); // boxes, not inline tag pills
      const rows = new Map();
      for (const c of kids) { const top = Math.round(c.getBoundingClientRect().top); rows.set(top, (rows.get(top) || []).concat(c)); }
      const r = [...rows.values()];
      const cols = Math.max(...r.map((x) => x.length));
      if (cols < 2 || r.length < 2) return null;
      const last = r[r.length - 1];
      const lastWidth = last.reduce((a, c) => a + c.getBoundingClientRect().width, 0);
      const full = r[0].reduce((a, c) => a + c.getBoundingClientRect().width, 0);
      if (lastWidth >= full * 0.9) return null; // spanning or full last row
      return `${el.tagName.toLowerCase()}.${[...el.classList].join('.')}: ${kids.length} items, ${cols} across, last row ${last.length}`;
    }).filter(Boolean));
    for (const f of found) { bad++; console.log(`${width}px ${url}  ${f}`); }
  }
  await page.close();
}
await browser.close();
server.close();
console.log(bad ? `${bad} incomplete rows` : 'all grids close in full rows');
