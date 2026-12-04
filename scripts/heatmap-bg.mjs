// Full-page screenshots for the admin heatmaps, one per page and screen class (m 390, t 768, d 1440), taken with the repo's own
// headless Playwright from the local build in its final state (reduced motion, consent answered, own analytics off).
// Writes qa/heatmap-bg/<slug>-<vc>.webp, copies them to src/static/admin/bg/ with index.json (doc height per capture, which the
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
const VC = { m: { width: 390, height: 844, out: 390 }, t: { width: 768, height: 1024, out: 512 }, d: { width: 1440, height: 900, out: 720 } };
const server = await serve(0);
const base = `http://localhost:${server.address().port}`;
const b = await chromium.launch();
const index = { generated: new Date().toISOString(), pages: {} };
for (const path of PAGES) {
  const slug = path === '/' ? 'home' : path.replace(/^\/|\/$/g, '').replace(/\//g, '-');
  for (const [vc, v] of Object.entries(VC)) {
    const ctx = await b.newContext({ viewport: { width: v.width, height: v.height }, deviceScaleFactor: 1, reducedMotion: 'reduce', hasTouch: vc !== 'd', isMobile: vc === 'm' });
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
    for (let y = 0; y < dh; y += 8000) chunks.push((await p.screenshot({ fullPage: true, clip: { x: 0, y, width: v.width, height: Math.min(8000, dh - y) }, type: 'png' })).toString('base64'));
    // compose and scale in a canvas, then encode webp (Chromium), capped at 16000 px tall
    const scale = Math.min(v.out / v.width, 16000 / dh);
    const iw = Math.round(v.width * scale), ih = Math.round(dh * scale);
    const c = await b.newPage();
    const data = await c.evaluate(async ({ chunks, w, iw, ih, scale }) => {
      const cv = document.createElement('canvas'); cv.width = iw; cv.height = ih;
      const g = cv.getContext('2d'); g.imageSmoothingQuality = 'high';
      let y = 0;
      for (const ch of chunks) {
        const img = new Image(); img.src = 'data:image/png;base64,' + ch; await img.decode();
        g.drawImage(img, 0, Math.round(y * scale), Math.round(w * scale), Math.round(img.height * scale)); y += img.height;
      }
      return cv.toDataURL('image/webp', 0.55).split(',')[1];
    }, { chunks, w: v.width, iw, ih, scale });
    await c.close();
    const file = `${slug}-${vc}.webp`;
    writeFileSync(join(QA, file), Buffer.from(data, 'base64'));
    copyFileSync(join(QA, file), join(BG, file));
    (index.pages[path] = index.pages[path] || {})[vc] = { file, w: v.width, dh, iw, ih };
    console.log(`${file}: ${v.width}x${dh} -> ${iw}x${ih}, ${(Buffer.from(data, 'base64').length / 1024).toFixed(0)} KB`);
    await ctx.close();
  }
}
writeFileSync(join(BG, 'index.json'), JSON.stringify(index, null, 1));
await b.close(); server.close();
