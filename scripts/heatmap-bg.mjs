// Full-page screenshots for the admin heatmaps, one per page and screen class (m 390, t 768, d 1440), taken with the repo's own
// headless Playwright from the local build in its final state (reduced motion, consent answered, own analytics off).
// Writes qa/heatmap-bg/<slug>-<vc>-<n>.webp tiles (8000 px each), copies them to src/static/admin/bg/ with index.json (doc height per capture, which the
// admin uses to place clicks). Re-run after a layout change:  npm run build && node scripts/heatmap-bg.mjs
import { chromium } from 'playwright';
import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { serve } from './serve.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const QA = join(ROOT, 'qa', 'heatmap-bg'), BG = join(ROOT, 'src', 'static', 'admin', 'bg');
mkdirSync(QA, { recursive: true }); mkdirSync(BG, { recursive: true });
const PAGES = ['/automation/', '/'];
const VC = { m: { width: 390, height: 844, out: 780, dsf: 2 }, t: { width: 768, height: 1024, out: 512 }, d: { width: 1440, height: 900, out: 720 } };
const server = await serve(0);
const base = `http://localhost:${server.address().port}`;
const b = await chromium.launch();
const index = { generated: new Date().toISOString(), pages: {} };
for (const path of PAGES) {
  const slug = path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/\//g, '-');
  for (const [vc, v] of Object.entries(VC)) {
    const ctx = await b.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: v.dsf || 1, reducedMotion: 'reduce', hasTouch: vc !== 'd', isMobile: vc === 'm' });
    await ctx.addInitScript(() => { try { localStorage.setItem('ac-consent', 'denied'); localStorage.setItem('ac-noanalytics', '1'); sessionStorage.setItem('ac-seen', '1'); } catch (e) {} });
    const p = await ctx.newPage();
    await p.goto(base + path, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    // lazy media and on-view reveals: walk down once, then back to the top
    const h0 = await p.evaluate(() => document.documentElement.scrollHeight);
    for (let y = 0; y < h0; y += v.height) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(60); }
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
    const dh = await p.evaluate(() => Math.max(document.documentElement.scrollHeight, document.body.scrollHeight));
    const chunks = [];
    const step = 8000 / (v.dsf || 1); // tiles stay under 8000 device px
    for (let y = 0; y < dh; y += step) chunks.push((await p.screenshot({ fullPage: true, clip: { x: 0, y, width: v.width, height: Math.min(step, dh - y) }, type: 'png' })).toString('base64'));
    // scale each 8000 px chunk in a canvas and encode it as its own webp tile (webp caps a side at 16383 px, so one long image
    // would have to be shrunk; tiles keep the capture at full width)
    const scale = v.out / (v.width * (v.dsf || 1)), iw = Math.round(v.width * (v.dsf || 1) * scale), tiles = [];
    const c = await b.newPage();
    for (let k = 0; k < chunks.length; k++) {
      const data = await c.evaluate(async ({ ch, iw, scale }) => {
        const img = new Image(); img.src = 'data:image/png;base64,' + ch; await img.decode();
        const cv = document.createElement('canvas'); cv.width = iw; cv.height = Math.round(img.height * scale);
        const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, cv.width, cv.height);
        return [cv.height, cv.toDataURL('image/webp', 0.6).split(',')[1]];
      }, { ch: chunks[k], iw, scale });
      const file = `${slug}-${vc}-${k}.webp`;
      writeFileSync(join(QA, file), Buffer.from(data[1], 'base64'));
      copyFileSync(join(QA, file), join(BG, file));
      tiles.push({ file, ih: data[0], kb: Math.round(Buffer.from(data[1], 'base64').length / 1024) });
    }
    await c.close();
    const ih = tiles.reduce((a, t) => a + t.ih, 0);
    (index.pages[path] = index.pages[path] || {})[vc] = { tiles: tiles.map(({ file, ih }) => ({ file, ih })), w: v.width, dh, iw, ih };
    console.log(`${slug}-${vc}: ${v.width}x${dh} -> ${iw}x${ih} in ${tiles.length} tiles, ${tiles.reduce((a, t) => a + t.kb, 0)} KB`);
    await ctx.close();
  }
}
writeFileSync(join(BG, 'index.json'), JSON.stringify(index, null, 1));
await b.close(); server.close();
