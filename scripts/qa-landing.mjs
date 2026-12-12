// Landing page checks for /automation/ (the ad landing page), run by scripts/qa.mjs after the visual passes.
// Static: no em or en dash in any built page, CSS or JS; no banned jargon or unverified-figure markers in the landing page;
// every internal link and asset resolves; every #anchor exists; image and video byte budgets.
// Live (fresh headless Chrome, 390x844 then 1440x900): a11y basics (lang, one h1, heading order, alt, labels, names, no positive
// tabindex), tap targets >= 44 px on phones, text contrast, focus order, no horizontal scroll, CLS, LCP, page weight without
// video, ?g= variants (live, disabled, unknown) and form validation (errors, aria-invalid, focus on the first error).
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, extname } from 'node:path';
import { analytics } from '../src/analytics.mjs';
import { heroMatrix } from './qa-hero-matrix.mjs';
// The site's own first-party analytics Worker (src/analytics.mjs) is the one off-host origin allowed; nothing else may load.
const FIRST_PARTY = analytics && analytics.endpoint ? new URL(analytics.endpoint).origin : null;
const ownHost = (u, base) => u.startsWith(base) || /^(data|blob):/.test(u) || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//.test(u) || (FIRST_PARTY && u.startsWith(FIRST_PARTY + '/'));

const PATH = '/automation/';
const BUDGET = { pageKB: 1800, imgKB: 200, posterKB: 120, videoKB: 1536 };
const JARGON = /\b(workflows?|n8n|zapier|webhooks?|API|LLMs?(?!\.txt)|agentic)\b|\bMake\.com\b/i; // llms.txt is the site footer's file link
const MARKERS = /\[(CONFIRM|EST|VERIFY|TODO|SAMPLE)[^\]]*\]|Figure pending/;

const walk = (dir) => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : [p]; });

// In the page: the ticket's state as drawn, and every way it can contradict itself
const TICKET_STATE = () => {
  const li = [...document.querySelectorAll('.au-tk-steps li')], N = li.length, errs = [];
  const foot = (document.querySelector('[data-tk-state]') || {}).textContent || '';
  const done = li.map((l) => l.classList.contains('is-done')), act = li.map((l) => l.classList.contains('is-active'));
  const n = done.indexOf(false) < 0 ? N : done.indexOf(false);
  if (done.slice(n).some(Boolean)) errs.push('a later step is done before an earlier one');
  if (act.filter(Boolean).length > 1) errs.push('more than one active step');
  const ai = act.indexOf(true);
  if (ai >= 0 && ai !== n) errs.push(`active step ${ai + 1} is not the next one (${n + 1})`);
  li.forEach((l, i) => {
    const k = l.querySelector('.au-tk-k'), tm = l.querySelector('.au-tk-t'), lab = k.textContent.trim(), dk = k.dataset.k;
    const timeShown = getComputedStyle(tm).color !== 'rgba(0, 0, 0, 0)' && +getComputedStyle(tm).opacity > 0.5;
    if (done[i] && lab !== dk) errs.push(`step ${i + 1} done but labelled "${lab}" (want "${dk}")`);
    if (done[i] && !timeShown) errs.push(`step ${i + 1} done without a time`);
    if (!done[i] && lab === dk) errs.push(`step ${i + 1} pending but labelled "${lab}"`);
    if (!done[i] && timeShown) errs.push(`step ${i + 1} pending but shows a time`);
  });
  const gate = li.findIndex((l) => l.classList.contains('is-gate'));
  const want = n >= N ? `Logged, ${N} of ${N}` : ai >= 0 && ai === gate ? 'Held for approval' : n === 0 && ai < 0 ? 'Waiting for the next run' : `Running, step ${n + 1} of ${N}`;
  if (foot.trim() !== want) errs.push(`footer "${foot.trim()}" (want "${want}")`);
  return { errs, foot: foot.trim(), rows: li.map((l) => `${l.classList.contains('is-done') ? 'done' : l.classList.contains('is-active') ? 'active' : 'pending'}:${l.querySelector('.au-tk-k').textContent.trim()}`) };
};

export async function landingChecks({ b, base, fail, log = console.log }) {
  const dist = 'dist';
  // ---- Static checks on the build output
  for (const f of walk(dist).filter((f) => ['.html', '.css', '.js', '.mjs', '.json', '.xml', '.txt'].includes(extname(f)))) {
    const s = readFileSync(f, 'utf8');
    const i = s.search(/[\u2012\u2013\u2014\u2015\u2212]/);
    if (i >= 0) fail(`dash: ${f} has an em/en dash near "${s.slice(Math.max(0, i - 40), i + 20).replace(/\s+/g, ' ')}"`);
  }
  const html = readFileSync(join(dist, 'automation', 'index.html'), 'utf8');
  // Visible copy only: drop scripts, styles and tags (the inline variant script carries the variant copy, checked too).
  const scripts = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/g)].map((m) => m[1]).join('\n');
  const text = html.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ');
  const variantCopy = (scripts.match(/var V=(\{[\s\S]*?\}),g=/) || [])[1] || '';
  for (const [where, s] of [['page copy', text], ['variant copy', variantCopy]]) {
    const j = s.match(JARGON); if (j) fail(`jargon in ${where}: "${j[0]}"`);
    const m = s.match(MARKERS); if (m) fail(`unverified marker in ${where}: "${m[0]}"`);
  }
  if (/stays? in the EU/i.test(text)) fail('data wording: "stays in the EU" is not allowed (research 22 s.7c)');
  // Owner ruling 3 Dec 2026: no footage or stills from calls. No camera wording anywhere in the page (copy, alt, aria, scripts)
  // and no file from the old webcam hero in the build.
  const CAM = /real camera|webcam|web cam|speaking to camera|to camera|person on the call|plain white room|camera loop|automation-operator|automation-hero-poster/i;
  { const c = html.match(CAM); if (c) fail(`call footage wording or file in the page: "${c[0]}"`); }
  for (const f of walk(dist)) if (/automation-operator|automation-hero-poster|webcam/i.test(f)) fail(`call footage file in the build: ${f}`);
  // Hero media: every key has both loops and both image sets; sync times are four rising seconds inside the 7.33 s loop
  const sync = JSON.parse(((html.match(/data-sync='([^']+)'/) || [])[1] || '{}').replace(/&#39;/g, "'"));
  const sets = JSON.parse((html.match(/data-sets='([^']+)'/) || [])[1] || '{}');
  if (!Object.keys(sync).length) fail('hero: no data-sync on the plate (ticket sync missing)');
  for (const [k, m] of Object.entries(sync)) {
    const t = m.sync || [];
    if (t.length !== 4 || t.some((x, i) => !(x > 0 && x < 7.33) || (i && x <= t[i - 1]))) fail(`hero sync ${k}: ${JSON.stringify(t)} is not four rising times inside the loop`);
    for (const x of ['mp4', 'webm']) { const r = await fetch(`${base}/video/automation-hero-${k}.${x}`); if (r.status !== 200) fail(`hero ${k}: /video/automation-hero-${k}.${x} ${r.status}`); }
    for (const [set, ws] of Object.entries(sets)) for (const f of [...ws.map((w) => `${w}.webp`), `${ws[ws.length - 1]}.jpg`]) {
      const u = `/img/automation-hero-${k}-${set}-${f}`, r = await fetch(base + u);
      if (r.status !== 200) fail(`hero ${k}: ${u} ${r.status}`);
      else { const kb = (await r.arrayBuffer()).byteLength / 1024; if (kb > (set === 'poster' ? BUDGET.posterKB : BUDGET.imgKB)) fail(`hero ${u}: ${kb.toFixed(0)} KB over budget`); }
    }
  }
  // Internal links and assets resolve; anchors exist
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
  const refs = new Set([...html.matchAll(/\s(?:href|src|poster|srcset|imagesrcset)="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((x) => x.trim().split(/\s+/)[0])));
  for (const r of refs) {
    if (r.startsWith('#')) { if (r.length > 1 && !ids.has(r.slice(1))) fail(`anchor ${r} has no target`); continue; }
    if (/^(https?:|mailto:|tel:|data:)/.test(r)) continue;
    const res = await fetch(new URL(r, base + PATH));
    if (res.status !== 200) fail(`link ${r}: ${res.status}`);
    // Links into another page's section (e.g. /#roles-h): the target id must exist on that page
    else if (r.includes('#')) { const id = r.split('#')[1], page = await res.text(); if (id && !new RegExp(`\\sid="${id}"`).test(page)) fail(`link ${r}: no id "${id}" on the target page`); }
  }
  // Results band, why section, expand paths and the experience link (Adrian, 4 Dec 2026)
  if (/whately|mawhately/i.test(html)) fail('the accountancy firm is named on /automation (never name it here)');
  if (/portrait-photo-/.test(html)) fail('/automation still uses the home page portrait (use the founder portrait)');
  if (!/automation-founder-\d+\.webp/.test(html)) fail('founder portrait missing from /automation');
  { const res = (html.match(/class="au-res-g"/g) || []).length, figs = (html.match(/class="fig num"/g) || []).length;
    if (res !== 3 || figs < 10) fail(`results band: ${res} groups, ${figs} figures (want 3 groups and 10+ figures)`); }
  { const exp = (html.match(/data-track="experience_click"/g) || []).length; if (exp < 3) fail(`experience link: ${exp} placements (header, results, why)`); }
  { const x = (html.match(/data-track="expand_click"/g) || []).length; if (x < 6) fail(`expand paths: only ${x} tracked links to deeper pages`); }
  if ((html.match(/class="au-why"/g) || []).length !== 1 || (html.match(/class="au-why-pr"/g) || []).length < 5) fail('why section: missing, or reasons without proof lines');
  // Byte budgets for media the page references
  for (const r of refs) {
    const ext = extname(r.split('?')[0]).toLowerCase();
    const file = join(dist, r.split('?')[0]);
    if (!r.startsWith('/') || !existsSync(file)) continue;
    const kb = statSync(file).size / 1024;
    if (['.mp4', '.webm'].includes(ext) && kb > BUDGET.videoKB) fail(`video ${r}: ${kb.toFixed(0)} KB > ${BUDGET.videoKB} KB`);
    if (/poster/.test(r) && kb > BUDGET.posterKB) fail(`poster ${r}: ${kb.toFixed(0)} KB > ${BUDGET.posterKB} KB`);
    else if (['.jpg', '.jpeg', '.png', '.webp', '.avif'].includes(ext) && kb > BUDGET.imgKB) fail(`image ${r}: ${kb.toFixed(0)} KB > ${BUDGET.imgKB} KB`);
  }

  // ---- Live checks
  for (const [vname, viewport] of [['mobile', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]]) {
    const mobile = vname === 'mobile';
    const ctx = await b.newContext({ viewport, deviceScaleFactor: 1, hasTouch: mobile, isMobile: mobile });
    await ctx.addInitScript(() => {
      window.__lcp = 0; window.__cls = 0;
      new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
    });
    const p = await ctx.newPage();
    p.on('console', (m) => { if (m.type() === 'error') fail(`${vname} ${PATH} console: ${m.text()}`); });
    p.on('pageerror', (e) => fail(`${vname} ${PATH} pageerror: ${e.message}`));
    // No third-party request of any kind (no tag is configured; consent is not given in this run)
    p.on('request', (r) => { if (!ownHost(r.url(), base)) fail(`${vname} third-party request: ${r.url()}`); });
    await p.goto(base + PATH, { waitUntil: 'networkidle' });
    await p.evaluate(() => document.fonts.ready);
    await p.waitForTimeout(1200);
    // LCP and CLS of the first screen, read before scrolling (scripted scrolls let LCP keep updating with lazy media).
    const first = await p.evaluate(() => ({ lcp: Math.round(window.__lcp), cls: +window.__cls.toFixed(4) }));
    // Weight without video: encoded bytes of the document and every resource, scrolled to the end so lazy media count too.
    for (let y = 0, H = await p.evaluate(() => document.documentElement.scrollHeight); y < H; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(60); }
    await p.waitForLoadState('networkidle');
    const { lcp, cls, bytes } = await p.evaluate((f) => ({ lcp: f.lcp, cls: Math.max(f.cls, +window.__cls.toFixed(4)), bytes: [...performance.getEntriesByType('navigation'), ...performance.getEntriesByType('resource')].filter((e) => !/\.(mp4|webm)(\?|$)/.test(e.name)).reduce((t, e) => t + (e.encodedBodySize || 0), 0) }), first);
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(300);
    log(`${vname} ${PATH}: LCP ${lcp} ms, CLS ${cls}, weight without video ${(bytes / 1024).toFixed(0)} KB`);
    if (cls > 0.02) fail(`${vname} ${PATH} CLS ${cls} (target 0)`);
    if (bytes / 1024 > BUDGET.pageKB) fail(`${vname} ${PATH} weight ${(bytes / 1024).toFixed(0)} KB > ${BUDGET.pageKB} KB without video`);
    if (mobile) {
      // Mobile first screen: H1, the full sub, the CTA and the three checks, without scrolling (the matrix checks every size)
      const above = await p.evaluate(() => ['#au-h1', '.au-sub', '.au-hero .ctas .btn', '.au-micro'].map((s) => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return [s, getComputedStyle(e).display !== 'none' && r.top >= 0 && r.bottom <= innerHeight]; }));
      for (const [s, ok] of above) if (!ok) fail(`mobile first screen: ${s} not visible without scrolling`);
    }
    const a11y = await p.evaluate((mobile) => {
      const out = [];
      const vis = (e) => { const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility !== 'hidden' && cs.display !== 'none'; };
      if (!document.documentElement.lang) out.push('html has no lang');
      const h1 = document.querySelectorAll('h1'); if (h1.length !== 1) out.push(`${h1.length} h1 elements`);
      let last = 0;
      document.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach((h) => { const n = +h.tagName[1]; if (last && n > last + 1) out.push(`heading jumps h${last} to h${n}: "${h.textContent.trim().slice(0, 40)}"`); last = n; });
      document.querySelectorAll('img').forEach((i) => { if (!i.hasAttribute('alt')) out.push(`img without alt: ${i.src}`); });
      document.querySelectorAll('input:not([type=hidden]),select,textarea').forEach((f) => {
        if (f.closest('[aria-hidden="true"]') || f.tabIndex < 0) return;
        const named = (f.id && document.querySelector(`label[for="${f.id}"]`)) || f.closest('label') || f.getAttribute('aria-label') || f.getAttribute('aria-labelledby');
        if (!named) out.push(`form control without a label: ${f.name || f.id}`);
      });
      document.querySelectorAll('a[href],button').forEach((a) => { if (!a.closest('[aria-hidden="true"]') && vis(a) && !(a.textContent.trim() || a.getAttribute('aria-label') || a.getAttribute('aria-labelledby'))) out.push(`${a.tagName.toLowerCase()} without an accessible name`); });
      document.querySelectorAll('[tabindex]').forEach((e) => { if (+e.getAttribute('tabindex') > 0) out.push('positive tabindex'); });
      if (mobile) document.querySelectorAll('.btn, button, .au-sb, .au-chip, input:not([type=hidden]):not([type=radio]):not([type=range]), select, textarea, summary').forEach((e) => {
        if (!vis(e) || e.closest('[aria-hidden="true"]') || e.closest('.visually-hidden')) return;
        const r = e.getBoundingClientRect(); if (r.height < 44 - 0.5) out.push(`tap target ${Math.round(r.width)}x${Math.round(r.height)}: ${e.className || e.tagName} "${(e.textContent || e.name || '').trim().slice(0, 30)}"`);
      });
      // Contrast: text colour against the nearest opaque background (flat colours; gradients and media read as their base colour)
      const rgb = (s) => (s.match(/[\d.]+/g) || []).map(Number);
      const lum = ([r, g, b2]) => { const f = (c) => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b2); };
      const bg = (e) => { for (let n = e; n; n = n.parentElement) { const c = rgb(getComputedStyle(n).backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > 0.9)) return c; } return [7, 11, 18]; };
      const seen = new Set();
      document.querySelectorAll('main p, main li, main h1, main h2, main h3, main label, main legend, main summary, main td, main th, main span, main a, main small, main figcaption, main dt, main dd, main button').forEach((e) => {
        if (!vis(e) || e.closest('[aria-hidden="true"]') || e.closest('.visually-hidden') || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
        const cs = getComputedStyle(e); if (+cs.opacity < 1) return; // mid-animation
        const c = rgb(cs.color); if (c[3] !== undefined && c[3] < 1) return;
        const L1 = lum(c), L2 = lum(bg(e)), ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const px = parseFloat(cs.fontSize), large = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700);
        if (ratio < (large ? 3 : 4.5)) { const k = `${e.className}|${cs.color}`; if (!seen.has(k)) { seen.add(k); out.push(`contrast ${ratio.toFixed(2)}: ${e.tagName.toLowerCase()}.${e.className} "${e.textContent.trim().slice(0, 30)}"`); } }
      });
      return out;
    }, mobile);
    a11y.forEach((m) => fail(`${vname} a11y: ${m}`));
    // Focus order: Tab walks forward through the page, never backwards in document order, and focus is always visible
    await p.evaluate(() => window.scrollTo(0, 0));
    await p.locator('body').focus().catch(() => {});
    let prev = null;
    for (let i = 0; i < 40; i++) {
      await p.keyboard.press('Tab');
      const st = await p.evaluate((pv) => {
        const e = document.activeElement; if (!e || e === document.body) return { end: true };
        const all = [...document.querySelectorAll('*')], idx = all.indexOf(e);
        const cs = getComputedStyle(e), ring = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 || cs.boxShadow !== 'none';
        return { idx, back: pv !== null && idx < pv, ring, label: (e.textContent || e.name || e.id || e.tagName).trim().slice(0, 30) };
      }, prev);
      if (st.end) break;
      if (st.back) fail(`${vname} focus order goes backwards at "${st.label}"`);
      if (!st.ring) fail(`${vname} no visible focus style on "${st.label}"`);
      prev = st.idx;
    }
    const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    if (over > 0) fail(`${vname} ${PATH} horizontal scroll ${over}px`);
    // No-wrap spans (hyphenated compounds) must never sit directly in a flex or grid box: they would become separate items with gaps.
    const nwBad = await p.evaluate(() => [...document.querySelectorAll('.nw')].filter((x) => /flex|grid/.test(getComputedStyle(x.parentElement).display)).map((x) => `${x.parentElement.className} > ${x.textContent}`));
    nwBad.forEach((m) => fail(`${vname} no-wrap span in a flex/grid box: ${m}`));
    // The consent sheet shows on a first visit; answer it so it does not cover the form for the click below
    if (!(await p.locator('[data-consent]').isVisible())) fail(`${vname} consent banner not shown on a first visit`);
    else await p.locator('[data-consent-choice="denied"]').click();
    // Form: empty submit shows errors, marks fields invalid and focuses the first one
    await p.locator('#au-form button[type=submit]').click();
    const form = await p.evaluate(() => ({ errs: [...document.querySelectorAll('.au-err')].filter((e) => !e.hidden && e.textContent.trim()).length, invalid: document.querySelectorAll('#au-form [aria-invalid="true"]').length, focus: document.activeElement && document.activeElement.id }));
    if (form.errs < 4 || form.invalid < 4 || form.focus !== 'f-name') fail(`${vname} form validation: ${form.errs} errors, ${form.invalid} invalid, focus on ${form.focus}`);
    await ctx.close();
  }

  // ---- Consent: Accept and Reject at equal weight, the choice persists across reloads and updates Consent Mode; the attribution
  // fields fill from the landing URL and survive a reload without parameters in the same visit.
  for (const choice of ['granted', 'denied']) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
    const p = await ctx.newPage();
    const third = []; p.on('request', (r) => { if (!ownHost(r.url(), base)) third.push(r.url()); });
    await p.goto(`${base}${PATH}?gclid=test&utm_source=google&utm_medium=cpc&utm_campaign=qa&g=accountants&kw=qa%20keyword&mt=e&cur=eur`, { waitUntil: 'networkidle' });
    // the first view is the offer alone: the bar waits for the first scroll (or 6 s)
    if (await p.locator('[data-consent]').isVisible()) fail('consent: banner shown on the first view, before any scroll');
    await p.mouse.wheel(0, 60);
    await p.locator('[data-consent]').waitFor({ state: 'visible', timeout: 3000 }).catch(() => {});
    await p.waitForTimeout(400);
    await p.evaluate(() => window.scrollTo(0, 0)); await p.waitForTimeout(200);
    const sheet = await p.evaluate(() => { const c = document.querySelector('[data-consent]'), r = c.getBoundingClientRect(), cta = document.querySelector('.au-hero .ctas .btn').getBoundingClientRect(), bs = [...c.querySelectorAll('[data-consent-choice]')].map((x) => { const q = x.getBoundingClientRect(), cs = getComputedStyle(x); return [Math.round(q.width), Math.round(q.height), cs.backgroundColor, cs.color, cs.fontSize]; }); return { shown: !c.hidden && r.height > 0, top: r.top, ctaBottom: cta.bottom, bs, dl: JSON.stringify(window.dataLayer || []) }; });
    if (!sheet.shown) fail('consent: banner not shown on first visit');
    if (sheet.top < sheet.ctaBottom) fail(`consent: banner (top ${Math.round(sheet.top)}) covers the hero CTA (bottom ${Math.round(sheet.ctaBottom)}) on a phone`);
    if (sheet.bs.length !== 2 || JSON.stringify(sheet.bs[0]) !== JSON.stringify(sheet.bs[1])) fail(`consent: Accept and Reject are not equal weight: ${JSON.stringify(sheet.bs)}`);
    if (!/"consent","default"/.test(sheet.dl.replace(/\s/g, '')) && !/consent.*default/.test(sheet.dl)) fail('consent: no Consent Mode default before tags');
    await p.locator(`[data-consent-choice="${choice}"]`).click();
    await p.goto(`${base}${PATH}`, { waitUntil: 'networkidle' });
    const after = await p.evaluate(() => ({ shown: !document.querySelector('[data-consent]').hidden, stored: localStorage.getItem('ac-consent'), api: window.auConsent && window.auConsent.get(), upd: (window.dataLayer || []).some((x) => x && x[0] === 'consent' && x[1] === 'update'), f: Object.fromEntries([...document.querySelectorAll('#au-form input[type=hidden]')].map((i) => [i.name, i.value])) }));
    log(`consent ${choice}: stored ${after.stored}, banner after reload ${after.shown ? 'shown' : 'hidden'}; fields gclid=${after.f.gclid} utm_source=${after.f.utm_source} g=${after.f.g} consent_ad_user_data=${after.f.consent_ad_user_data}`);
    if (after.shown || after.stored !== choice || after.api !== choice || !after.upd) fail(`consent ${choice}: choice not kept or not applied: ${JSON.stringify(after)}`);
    // Accept: the attribution is kept for the visit (sessionStorage) and fills the form after a reload without parameters.
    // Reject: nothing is kept on the device, so a reload without parameters starts empty.
    if (choice === 'granted' && (after.f.gclid !== 'test' || after.f.utm_source !== 'google' || after.f.utm_medium !== 'cpc' || after.f.utm_campaign !== 'qa' || after.f.g !== 'accountants' || after.f.kw !== 'qa keyword' || after.f.mt !== 'e' || !after.f.landing_ts || after.f.consent_ad_user_data !== choice || after.f.consent_ad_personalization !== choice)) fail(`attribution fields not kept for the visit after Accept: ${JSON.stringify(after.f)}`);
    if (choice === 'denied' && (after.f.gclid || after.f.utm_source || after.f.kw || after.f.consent_ad_user_data !== 'denied')) fail(`attribution kept on the device after Reject: ${JSON.stringify(after.f)}`);
    const ss = await p.evaluate(() => sessionStorage.getItem('ac-attr'));
    if ((choice === 'granted') !== !!ss) fail(`consent ${choice}: ac-attr in sessionStorage is ${ss ? 'set' : 'empty'}`);
    // Re-open from the page and the trackConversion hook obeys the choice
    const hook = await p.evaluate(() => window.trackConversion('qa_test', {}));
    if (hook !== (choice === 'granted')) fail(`consent ${choice}: trackConversion returned ${hook}`);
    if (third.length) fail(`consent ${choice}: third-party requests ${third.slice(0, 3).join(', ')}`);
    await ctx.close();
  }

  // ---- Consent timing: with no scroll at all, the bar opens after 6 s; the form fields carry the landing URL in memory
  {
    const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
    const p = await ctx.newPage();
    await p.goto(`${base}${PATH}?gclid=test&utm_source=google&cid=123&agid=456&kw=bookkeeping%20automation&mt=p&dev=c&net=g&cur=gbp`, { waitUntil: 'load' });
    await p.waitForTimeout(5000);
    const early = await p.locator('[data-consent]').isVisible();
    await p.waitForTimeout(1600);
    const late = await p.locator('[data-consent]').isVisible();
    const st = await p.evaluate(() => ({ ls: localStorage.length, ss: sessionStorage.length, cur: document.getElementById('c-cur').value, f: Object.fromEntries([...document.querySelectorAll('#au-form input[type=hidden]')].map((i) => [i.name, i.value])) }));
    log(`consent timing: at 5 s ${early ? 'shown' : 'hidden'}, at 6.6 s ${late ? 'shown' : 'hidden'}; storage ${st.ls}/${st.ss}; calculator ${st.cur}; kw=${st.f.kw}`);
    if (early || !late) fail(`consent timing: the bar must open at 6 s without a scroll (5 s ${early}, 6.6 s ${late})`);
    if (st.ls || st.ss) fail(`consent timing: device storage used before a choice (local ${st.ls}, session ${st.ss})`);
    if (st.cur !== 'GBP') fail(`currency: ?cur=gbp gave ${st.cur}`);
    if (st.f.cid !== '123' || st.f.agid !== '456' || st.f.kw !== 'bookkeeping automation' || st.f.mt !== 'p' || st.f.dev !== 'c' || st.f.net !== 'g' || st.f.cur !== 'gbp' || st.f.gclid !== 'test') fail(`ad values not in the form fields: ${JSON.stringify(st.f)}`);
    await ctx.close();
  }
  // ---- Currency: ?cur= first, then the UK time zones, else euros
  for (const [tz, q, want] of [['Europe/London', '', 'GBP'], ['Europe/Belfast', '', 'GBP'], ['Europe/Dublin', '', 'EUR'], ['Europe/London', '?cur=eur', 'EUR'], ['Europe/Bucharest', '?cur=gbp', 'GBP']]) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, timezoneId: tz });
    const p = await ctx.newPage();
    await p.goto(`${base}${PATH}${q}`, { waitUntil: 'load' });
    const got = await p.evaluate(() => ({ v: document.getElementById('c-cur').value, m: document.querySelector('[data-out="money"]').textContent }));
    if (got.v !== want || !got.m.startsWith(want)) fail(`currency: ${tz} ${q || '(no ?cur)'} gave ${got.v} "${got.m}", expected ${want}`);
    await ctx.close();
  }

  // ---- Hero ticket follows the loop clock: nothing lit before the first step, the sign-off lit just after the flare time,
  // all four after "done"; with reduced motion: the full render, no video and the completed ticket.
  {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
    const p = await ctx.newPage();
    await p.goto(`${base}${PATH}`, { waitUntil: 'networkidle' });
    const played = await p.waitForFunction(() => { const v = document.querySelector('video.au-video'); return v && !v.paused && v.currentTime > 0.1; }, null, { timeout: 10000 }).then(() => true, () => false);
    if (!played) fail('hero: the default loop did not play');
    else {
      const t = sync.default.sync;
      const at = async (x) => { await p.evaluate(async (x) => { const v = document.querySelector('video.au-video'); v.pause(); v.currentTime = x; await new Promise((r) => v.addEventListener('seeked', r, { once: true })); }, x); await p.waitForTimeout(400); return p.evaluate(() => [...document.querySelectorAll('.au-tk-steps li')].map((l) => l.classList.contains('is-done'))); };
      const r0 = await at(Math.max(0.02, t[0] - 0.65)), r2 = await at(t[2] + 0.06), r3 = await at(t[3] + 0.06);
      log(`ticket sync (default): before ${r0.filter(Boolean).length} lit, sign-off ${r2.filter(Boolean).length} lit, done ${r3.filter(Boolean).length} lit`);
      if (r0.some(Boolean) || r2.filter(Boolean).length !== 3 || !r2[2] || r3.filter(Boolean).length !== 4) fail(`ticket not in sync with the loop: ${JSON.stringify([r0, r2, r3])}`);
      // The ticket never contradicts itself (round 22: step 4 read "Done" beside --:--:-- under "Running, step 4 of 4"):
      // done steps lead, each with its done label and a time; every other step shows a pending label and no time; at most
      // one step is active, the one after the done ones; the footer names the same state. Checked at every step edge.
      const times = [0.02, ...t.flatMap((x) => [x - 0.62, x - 0.3, x + 0.06]), 7.2].filter((x) => x > 0 && x < 7.33);
      const bad = [];
      for (const x of times) {
        await at(x);
        const st = await p.evaluate(TICKET_STATE);
        if (st.errs.length) bad.push(`${x.toFixed(2)} s: ${st.errs.join('; ')} [${st.rows.join(' | ')} | ${st.foot}]`);
      }
      log(`ticket consistency: ${times.length} loop times, ${bad.length} inconsistent`);
      bad.slice(0, 4).forEach((m) => fail(`ticket state at ${m}`));
    }
    await ctx.close();
    const ctx2 = await b.newContext({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' });
    const p2 = await ctx2.newPage();
    await p2.goto(`${base}${PATH}`, { waitUntil: 'networkidle' });
    const rm = await p2.evaluate(() => ({ still: document.querySelector('.au-media').classList.contains('is-still'), img: document.querySelector('.au-img').currentSrc, playing: [...document.querySelectorAll('video')].some((v) => !v.paused), done: document.querySelectorAll('.au-tk-steps li.is-done').length }));
    if (!rm.still || !/-still-/.test(rm.img) || rm.playing || rm.done !== 4) fail(`reduced motion hero: ${JSON.stringify(rm)}`);
    { const st = await p2.evaluate(TICKET_STATE); if (st.errs.length) fail(`reduced motion ticket: ${st.errs.join('; ')}`); }
    await ctx2.close();
  }

  // ---- ?g= variants: live ones swap the H1, the CTA and the proof order; disabled and unknown ones fall back to the default
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  const p = await ctx.newPage();
  const read = () => p.evaluate(() => ({ v: document.documentElement.dataset.variant, h1: document.querySelector('#au-h1 .visually-hidden')?.textContent || document.querySelector('#au-h1').textContent, cta: document.querySelector('.au-hero [data-cta-l]').textContent, first: (document.querySelector('[data-results] > [data-key]') || {}).dataset?.key, field: document.querySelector('#au-form [name=variant]').value, shown: [...document.querySelectorAll('[data-results] > [data-key]')].filter((l) => l.offsetParent).length, figs: [...document.querySelectorAll('[data-results] .fig')].filter((l) => l.offsetParent).length, problem: (document.querySelector('[data-problem-intro]') || {}).textContent || '' }));
  await p.goto(base + PATH, { waitUntil: 'networkidle' });
  const def = await read();
  for (const g of ['accountants', 'orders', 'trades', 'law', 'nope']) {
    await p.goto(`${base}${PATH}?g=${g}`, { waitUntil: 'networkidle' });
    const r = await read();
    const live = r.v === g;
    log(`variant ${g}: ${live ? 'live' : 'default'}; H1 "${r.h1}"; CTA "${r.cta}"; results lead ${r.first}; form variant ${r.field}`);
    // The variant swaps the loop and the poster before paint (live variants with media; anything else plays the default loop)
    const want = live && sync[g] ? g : 'default';
    const med = await p.evaluate(() => { const v = document.querySelector('video.au-video'), i = document.querySelector('.au-img'), l = document.querySelector('link[rel=preload][as=image]'); return { key: document.documentElement.dataset.media, video: v ? v.currentSrc : '', img: i ? i.currentSrc : '', alt: i ? i.alt : '', pre: l ? l.getAttribute('imagesrcset') : '', pri: l ? l.getAttribute('fetchpriority') : '' }; });
    if (med.key !== want || !med.video.includes(`/automation-hero-${want}.`) || !med.img.includes(`/automation-hero-${want}-poster-`) || !med.pre.includes(`/automation-hero-${want}-poster-`) || med.pri !== 'high' || med.alt !== sync[want].alt) fail(`variant ${g}: hero media not swapped to ${want}: ${JSON.stringify(med)}`);
    // Results band on every variant, led by the group that fits the ad group
    const lead = { accountants: 'clients', orders: 'factory' }[live ? g : ''] || 'factory';
    if (r.shown !== 3 || r.figs < 10) fail(`variant ${g}: results band shows ${r.shown} groups and ${r.figs} figures`);
    if (r.first !== lead) fail(`variant ${g}: results lead with ${r.first}, expected ${lead}`);
    if (live && g === 'accountants' && !/Xero/.test(r.problem)) fail('variant accountants: the problem line is not in the words of a practice');
    if (r.field !== r.v) fail(`variant ${g}: form field ${r.field} does not match ${r.v}`);
    if (!live && (r.h1 !== def.h1 || r.cta !== def.cta)) fail(`variant ${g}: fell back but copy differs from the default`);
    if (['accountants', 'orders'].includes(g) && !live) fail(`variant ${g} should be live`);
  }
  await ctx.close();
  // Hero and consent bar on every screen size (phones to 3440 wide), every live variant, with and without the bar
  await heroMatrix({ b, base, fail, log });
}
