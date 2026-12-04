// End-to-end test of the first-party analytics + leads + admin, fully local:
//   1. cd analytics-worker && npx wrangler d1 migrations apply ac_site --local
//   2. cd analytics-worker && npx wrangler dev --port 8787 --var ADMIN_PASSWORD_HASH:<hash> --var ADMIN_TOKEN_SECRET:<random> --var ALLOW_BOTS:1 --var ALLOW_LOCALHOST:1
//      (hash: AC_ADMIN_PASSWORD=<test password> node analytics-worker/scripts/set-password.mjs --print-hash)
//   3. npm run build   (calls to the live Worker are routed to the local one inside the test browser)
//   4. AC_TEST_PASSWORD=<test password> node scripts/e2e-analytics.mjs
// Visits /automation/?g=accountants&gclid=test&utm_source=google at 390 and 1440 wide, scrolls, clicks, uses the calculator, fills
// and sends the form (the live form endpoint is routed to the local Worker), then checks events and leads through the admin API and
// the admin UI, and screenshots every admin screen at 390x844 and 1440x900 into qa/admin/.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';

const API = process.env.AC_API || 'http://localhost:8787';
const PW = process.env.AC_TEST_PASSWORD;
if (!PW) { console.error('Set AC_TEST_PASSWORD (the local test password the wrangler dev hash was made from).'); process.exit(1); }
// dist may be built for the live endpoint (or rebuilt by another process mid-run): every call to the live Worker and the admin's
// config.js are routed to the local Worker, so the test never touches live data.
const LIVE = 'https://ac-site-api.clearwake-store.workers.dev';
const isBeacon = (u) => u.startsWith(API + '/e') || u.startsWith(LIVE + '/e');
mkdirSync('qa/admin', { recursive: true });
const server = await serve(0);
const base = `http://localhost:${server.address().port}`;
let problems = 0;
const ok = (c, msg) => { if (c) console.log(`ok   ${msg}`); else { problems++; console.log(`FAIL ${msg}`); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RUN = `e2e${Date.now().toString(36)}`;

const b = await chromium.launch({ channel: 'chrome' });
// the production form endpoint is sent to the local Worker (same paths)
const routeApi = async (ctx) => {
  await ctx.route(LIVE + '/**', async (route) => {
    const u = new URL(route.request().url());
    const r = await route.fetch({ url: API + u.pathname + u.search });
    await route.fulfill({ response: r });
  });
  await ctx.route('**/admin/config.js', (route) => route.fulfill({ contentType: 'text/javascript', body: `window.AC_API = ${JSON.stringify(API)};` }));
};

/* ---------- 1. visitor journeys ---------- */
for (const [vname, viewport, choice] of [['mobile', { width: 390, height: 844 }, 'granted'], ['desktop', { width: 1440, height: 900 }, 'denied']]) {
  const ctx = await b.newContext({ viewport, isMobile: vname === 'mobile', hasTouch: vname === 'mobile', deviceScaleFactor: vname === 'mobile' ? 2 : 1 });
  await routeApi(ctx);
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const beacons = [];
  p.on('request', (r) => { if (isBeacon(r.url())) beacons.push(r.postData() || ''); });
  await p.goto(`${base}/automation/?g=accountants&gclid=test&utm_source=google&utm_medium=cpc&utm_campaign=${RUN}`, { waitUntil: 'networkidle' });
  await sleep(800);
  ok(await p.evaluate(() => sessionStorage.getItem('ac-s') === null), `${vname}: before a consent choice t.js stores nothing in sessionStorage`);
  const consent = p.locator(`[data-consent-choice="${choice}"]`);
  if (await consent.isVisible().catch(() => false)) await consent.click();
  // scroll down the page in steps (engaged time and section attention accrue while scrolling)
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h * 0.6; y += viewport.height * 0.7) { await p.mouse.wheel(0, viewport.height * 0.7); await sleep(350); }
  // calculator: the plus stepper twice
  const plus = p.locator('[data-calc] .au-sb[data-dir="1"]').first();
  await plus.scrollIntoViewIfNeeded(); await plus.click(); await sleep(150); await plus.click();
  // a rage click on a non-interactive spot
  const box = await p.locator('#calc h2').boundingBox();
  if (box) for (let i = 0; i < 3; i++) await p.mouse.click(box.x + 10, box.y + 10, { delay: 20 });
  // hero CTA, then the form
  await p.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
  await p.locator('.au-hero a[data-cta]').first().click(); await sleep(900);
  await p.fill('#f-name', `E2E ${vname}`);
  await p.fill('#f-email', `owner-${vname}@northwind-accounts.ie`);
  await p.fill('#f-site', 'northwind-accounts.ie');
  await p.locator('label.au-chip', { hasText: '5 to 20' }).click();
  await p.fill('#f-task', 'Retyping supplier invoices into Xero, about 6 hours a week');
  await p.locator('.au-submit').click();
  const done = await p.locator('.au-done').waitFor({ state: 'visible', timeout: 10000 }).then(() => true, () => false);
  ok(done, `${vname}: form sent, done state shown${done ? '' : ` (status: ${(await p.locator('.au-status').textContent()) || 'none'})`}`);
  await sleep(4500); // queued beacons flush after 4 s
  const stored = await p.evaluate(() => sessionStorage.getItem('ac-s'));
  ok(choice === 'granted' ? !!stored : stored === null, `${vname}: ${choice === 'granted' ? 'after Accept the visit id is in sessionStorage' : 'after Reject nothing is stored'}`);
  // the tab goes to the background: engaged time, sections and Web Vitals are flushed (same path as pagehide)
  const bg = () => p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await bg(); await sleep(1500);
  // a second page in the same tab: linked into the visit only after Accept
  await p.goto(`${base}/`, { waitUntil: 'networkidle' }); await sleep(1200);
  await bg(); await sleep(1000);
  await p.close({ runBeforeUnload: true });
  await sleep(800);
  if (process.env.E2E_DEBUG) console.log(vname, beacons.map((x) => x.slice(0, 200)).join('\n'));
  ok(!errs.length, `${vname}: no page errors ${errs.join(' | ')}`);
  ok(beacons.length >= 3, `${vname}: ${beacons.length} beacons sent to /e`);
  ok(beacons.every((x) => !/@|northwind/.test(x)), `${vname}: no form text in any beacon`);
  if (choice === 'denied') ok(beacons.every((x) => !/"c":1/.test(x)), `${vname}: every beacon marked unlinked after Reject`);
  else ok(beacons.some((x) => /"t":"ln"/.test(x)), `${vname}: Accept sent the link event`);
  await ctx.close();
}
// Global Privacy Control: one aggregate page view, no session
{
  const ctx = await b.newContext({ viewport: { width: 1440, height: 900 } });
  await routeApi(ctx);
  await ctx.addInitScript(() => Object.defineProperty(navigator, 'globalPrivacyControl', { get: () => true }));
  const p = await ctx.newPage();
  const sent = [];
  p.on('request', (r) => { if (isBeacon(r.url())) sent.push(r.postData() || ''); });
  await p.goto(`${base}/automation/?utm_campaign=${RUN}-gpc`, { waitUntil: 'networkidle' });
  await p.mouse.wheel(0, 2000); await sleep(300); await p.mouse.click(200, 300); await sleep(4500);
  await p.close({ runBeforeUnload: true }); await sleep(500);
  if (process.env.E2E_DEBUG) console.log('gpc', sent.join(' || '));
  ok(sent.length === 1 && /"apv"/.test(sent[0]) && !/"s":/.test(sent[0]), `GPC: only one aggregate page view sent (${sent.length} beacon(s))`);
  await ctx.close();
}

/* ---------- 2. admin API ---------- */
const login = await fetch(`${API}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: JSON.stringify({ password: PW }) }).then((r) => r.json());
ok(!!login.token, 'admin API: sign-in returns a token');
const api = (path) => fetch(`${API}/api${path}${path.includes('?') ? '&' : '?'}range=today&test=1`, { headers: { authorization: `Bearer ${login.token}`, origin: base } }).then((r) => r.json());
ok((await fetch(`${API}/api/overview`)).status === 401, 'admin API: no token = 401');
const S = (await api('/sessions')).sessions.filter((s) => s.utm_campaign === RUN);
ok(S.length === 2, `sessions: 2 e2e visits stored (${S.length})`);
for (const s of S) {
  const tag = `${s.device} ${s.vc}`;
  ok(s.variant === 'accountants' && s.ads === 1 && s.channel === 'Google Ads' && s.test === 1, `${tag}: variant accountants, gclid flag, Google Ads channel, marked test`);
  ok(s.country && s.city, `${tag}: geo from request.cf (${s.city}, ${s.country})`);
  ok(s.clicks >= 4 && s.max_scroll >= 50 && s.engaged_ms > 0, `${tag}: clicks ${s.clicks}, scroll ${s.max_scroll}%, engaged ${s.engaged_ms} ms`);
  ok(/calculator_used/.test(s.conversions) && /form_start/.test(s.conversions) && /qualified_form_submit/.test(s.conversions), `${tag}: conversions ${s.conversions}`);
  ok(s.vc === 'm' ? s.pageviews === 2 : s.pageviews === 1, `${tag}: ${s.pageviews} page view(s) in this record (second page ${s.vc === 'm' ? 'linked after Accept' : 'kept separate after Reject'})`);
  ok(s.vc === 'm' ? s.linked === 1 : s.linked === 0, `${tag}: linked ${s.linked} (${s.vc === 'm' ? 'accepted' : 'rejected'})`);
  ok(s.linked ? !!s.lead_id : !s.lead_id, `${tag}: lead ${s.linked ? 'linked to the consented visit' : 'not linked to the unconsented page view'}`);
  const D = await api(`/sessions/${s.id}`);
  const clicks = D.events.filter((e) => e.type === 'click');
  ok(clicks.length && clicks.every((e) => e.x >= 0 && e.x <= 100 && e.y > 0), `${tag}: ${clicks.length} clicks with x % and y px`);
  ok(D.events.some((e) => e.type === 'rage'), `${tag}: rage click recorded`);
  ok(D.events.some((e) => e.type === 'cta'), `${tag}: CTA click recorded`);
  ok(D.sections.length > 0, `${tag}: section attention for ${D.sections.map((x) => x.name).join(', ')}`);
  ok(D.pageviews.some((p) => p.lcp > 0), `${tag}: Web Vitals stored (LCP ${D.pageviews[0].lcp} ms, CLS ${D.pageviews[0].cls}, INP ${D.pageviews[0].inp})`);
}
const leads = (await api('/leads')).leads.filter((l) => /^E2E /.test(l.name) && l.utm_campaign === RUN);
ok(leads.length === 2, `leads: 2 stored (${leads.length})`);
for (const l of leads) ok(l.gclid === 'test' && l.variant === 'accountants' && l.qualified === 1 && l.test === 1 && (l.consent_ad_user_data === 'granted' ? !!l.sid : !l.sid) && l.utm_source === 'google', `lead ${l.name}: gclid, variant, qualified, source, visit link only with consent (${l.sid ? 'linked' : 'unlinked'}), consent ${l.consent_ad_user_data}`);
ok(leads.some((l) => l.consent_ad_user_data === 'granted') && leads.some((l) => l.consent_ad_user_data === 'denied'), 'leads: consent state carried (one granted, one denied)');
const ov = await api('/overview');
ok(ov.kpi.private_pageviews >= 1, `overview: GPC page view counted as aggregate (${ov.kpi.private_pageviews})`);
const hm = await api('/heatmap?page=/automation/&vc=m');
ok(hm.clicks.length > 0 && hm.scroll.n > 0, `heatmap API: ${hm.clicks.length} clicks, ${hm.scroll.n} views on /automation/ (phone)`);
const fn = await api('/funnel');
ok(fn.total.visits >= 2 && fn.total.qualified >= 2, `funnel: ${JSON.stringify(fn.total)}`);
// status change feeds the offline upload
const lead = leads.find((l) => l.consent_ad_user_data === 'granted');
if (lead) {
  const pr = await fetch(`${API}/api/leads/${lead.id}`, { method: 'PATCH', headers: { authorization: `Bearer ${login.token}`, 'content-type': 'application/json', origin: base }, body: JSON.stringify({ status: 'qualified' }) }).then((r) => r.json());
  ok(pr.ok && pr.lead.qualified_ts, 'lead status -> qualified');
  // test leads are left out of the upload on purpose; check the CSV shape
  const csv = await fetch(`${API}/api/ads-upload.csv?days=7`, { headers: { authorization: `Bearer ${login.token}`, origin: base } }).then((r) => r.text());
  ok(csv.startsWith('Google Click ID,GBRAID,WBRAID,Email,Conversion Name,Conversion Time'), 'ads upload CSV header');
  ok(!csv.includes('test'), 'ads upload CSV leaves test leads out');
}

/* ---------- 3. admin UI, screenshots ---------- */
const SCREENS = ['overview', 'acquisition', 'funnel', 'map', 'heatmaps', 'engagement', 'sessions', 'leads', 'spend', 'settings'];
for (const [vname, viewport] of [['m', { width: 390, height: 844 }], ['d', { width: 1440, height: 900 }]]) {
  const ctx = await b.newContext({ viewport, isMobile: vname === 'm', hasTouch: vname === 'm', deviceScaleFactor: vname === 'm' ? 2 : 1 });
  await routeApi(ctx);
  await ctx.addInitScript(() => { try { localStorage.setItem('ac-admin-range', '30d'); localStorage.removeItem('ac-admin-test'); } catch (e) {} });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  p.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(`${base}/admin/`, { waitUntil: 'networkidle' });
  await p.screenshot({ path: `qa/admin/${vname}-00-login.png` });
  await p.fill('#pw', 'wrong-password-1'); await p.click('button[type=submit]'); await p.waitForSelector('.err:not(:empty)');
  ok(/Wrong password/.test(await p.textContent('.err')), `${vname} admin: wrong password message`);
  await p.fill('#pw', PW); await p.click('button[type=submit]');
  await p.waitForSelector('.kpi', { timeout: 15000 });
  ok(await p.evaluate(() => localStorage.getItem('ac-internal') === '1'), `${vname} admin: this device marked internal`);
  for (const [i, s] of SCREENS.entries()) {
    await p.evaluate((h) => { location.hash = h; }, s);
    await p.waitForFunction(() => !document.querySelector('#view[aria-busy]'), null, { timeout: 15000 });
    await sleep(s === 'map' || s === 'heatmaps' ? 1200 : 400);
    const txt = await p.textContent('#view');
    ok(!/Could not load/.test(txt), `${vname} admin ${s}: rendered`);
    const shot = `qa/admin/${vname}-${String(i + 1).padStart(2, '0')}-${s}`;
    if (vname === 'm') {
      // phone: the first screen as seen (fixed tab bar at the bottom), then the whole page with the tab bar pinned to its end
      await p.screenshot({ path: `${shot}-view.png` });
      const st = await p.addStyleTag({ content: '.tabs{position:absolute!important;bottom:0!important}.shell{position:relative}' });
      await p.screenshot({ path: `${shot}.png`, fullPage: true });
      await st.evaluate((e) => e.remove());
    } else await p.screenshot({ path: `${shot}.png`, fullPage: true });
  }
  // detail screens (phone: first screen plus full page with the tab bar pinned, like the main screens)
  const detailShot = async (name) => {
    if (vname !== 'm') { await p.screenshot({ path: `qa/admin/${vname}-${name}.png`, fullPage: true }); return; }
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `qa/admin/m-${name}-view.png` });
    const st = await p.addStyleTag({ content: '.tabs{position:absolute!important;bottom:0!important}.shell{position:relative}' });
    await p.screenshot({ path: `qa/admin/m-${name}.png`, fullPage: true }); await st.evaluate((e) => e.remove());
  };
  const sid = (S.find((x) => x.linked) || S[0] || {}).id, lid = leads[0] && leads[0].id;
  if (sid) { await p.evaluate((h) => { location.hash = h; }, `sessions/${sid}`); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300); ok(/Timeline/.test(await p.textContent('#view')), `${vname} admin: session timeline`); await detailShot('11-session'); }
  if (lid) { await p.evaluate((h) => { location.hash = h; }, `leads/${lid}`); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300); ok(/Attribution/.test(await p.textContent('#view')), `${vname} admin: lead detail`); await detailShot('12-lead'); }
  if (vname === 'm') {
    await p.evaluate(() => { location.hash = 'overview'; }); await sleep(600);
    await p.click('[data-more]'); await sleep(400); await p.screenshot({ path: 'qa/admin/m-13-more-sheet.png' });
    await p.keyboard.press('Escape');
  }
  const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  ok(over <= 0, `${vname} admin: no horizontal overflow (${over}px)`);
  const pwa = await p.evaluate(async () => {
    const m = await fetch('/admin/manifest.webmanifest').then((r) => r.json());
    const icons = await Promise.all(m.icons.map((i) => fetch(i.src).then((r) => r.status)));
    const reg = await Promise.race([navigator.serviceWorker.ready.then(() => true), new Promise((r) => setTimeout(() => r(false), 5000))]);
    return { name: m.name, display: m.display, icons, reg, robots: document.querySelector('meta[name=robots]').content };
  });
  ok(pwa.display === 'standalone' && pwa.icons.every((s) => s === 200) && pwa.reg, `${vname} admin PWA: manifest standalone, icons ${pwa.icons.join('/')}, service worker ${pwa.reg ? 'active' : 'missing'}`);
  ok(/noindex/.test(pwa.robots), `${vname} admin: noindex`);
  ok(!errs.filter((e) => !/401/.test(e)).length, `${vname} admin: no console errors ${errs.join(' | ')}`);
  await ctx.close();
}

/* ---------- 4. lockout after 5 wrong passwords (run last: it locks this machine out for 15 minutes) ---------- */
if (process.argv.includes('--lockout')) {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await fetch(`${API}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: JSON.stringify({ password: `nope-${i}` }) })).status);
  ok(codes.slice(0, 5).every((c) => c === 401) && codes[5] === 429, `lockout: 5 x 401 then 429 (${codes.join(',')})`);
}

await b.close(); server.close();
console.log(problems ? `\n${problems} problem(s)` : '\nall e2e checks passed');
process.exit(problems ? 1 : 0);
