// Renders the admin PWA icons from the site mark (same geometry as src/static/favicon.svg) with the repo's own Playwright.
//   node scripts/admin-icons.mjs  ->  src/static/admin/icons/{icon-192,icon-512,icon-maskable-512,apple-touch-icon,badge-96}.png
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'static', 'admin', 'icons');
mkdirSync(OUT, { recursive: true });
const glyph = (stroke = '#E9EEF5', tip = '#FF8A2A', draft = '#9CC3FF') => `<g fill="none" stroke="${stroke}" stroke-width="3" stroke-linecap="square"><path d="M36.7 12.3A18 18 0 1 0 36.7 37.7"/><path d="M38.7 14.7A18 18 0 0 1 38.7 35.3" stroke="${draft}" stroke-width="1.2" stroke-dasharray="2 2.5"/><circle cx="24" cy="12" r="2.5"/><path d="M24 9.5V4M22.9 14.2L11.3 37.7M25.1 14.2L36.7 37.7M15.6 29h16.8"/><circle cx="36.7" cy="37.7" r="3.6" fill="${tip}" stroke="none"/></g>`;
const grid = '<path d="M0 16h64M0 32h64M0 48h64M16 0v64M32 0v64M48 0v64" stroke="#9CC3FF" stroke-opacity=".12" stroke-width=".5"/>';
// full: glyph at 75% of the tile; maskable: glyph inside the 80% safe circle (60%)
const svg = (scale) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="#0B2A5C"/>${grid}<g transform="translate(${32 - 24 * scale} ${32 - 24 * scale}) scale(${scale})">${glyph()}</g></svg>`;
const badge = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><g transform="translate(8 8)">${glyph('#FFFFFF', '#FFFFFF', '#FFFFFF')}</g></svg>`;
const jobs = [['icon-192.png', 192, svg(1)], ['icon-512.png', 512, svg(1)], ['icon-maskable-512.png', 512, svg(0.78)], ['apple-touch-icon.png', 180, svg(0.92)], ['badge-96.png', 96, badge]];

const b = await chromium.launch();
const p = await b.newPage();
for (const [name, size, s] of jobs) {
  await p.setViewportSize({ width: size, height: size });
  await p.setContent(`<style>html,body{margin:0;background:transparent}svg{display:block;width:${size}px;height:${size}px}</style>${s}`);
  await p.screenshot({ path: join(OUT, name), omitBackground: name.startsWith('badge') });
  console.log(name);
}
await b.close();
