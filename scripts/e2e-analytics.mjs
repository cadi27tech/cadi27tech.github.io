// End-to-end test of the first-party analytics + leads + admin, fully local:
//   1. cd analytics-worker && npx wrangler d1 migrations apply ac_site --local
//   2. cd analytics-worker && npx wrangler dev --port 8787 --var ADMIN_PASSWORD_HASH:<hash> --var ADMIN_TOKEN_SECRET:<random> --var ALLOW_BOTS:1 --var ALLOW_LOCALHOST:1
//      (hash: AC_ADMIN_PASSWORD=<test password> node analytics-worker/scripts/set-password.mjs --print-hash)
//   3. npm run build   (calls to the live Worker are routed to the local one inside the test browser)
//   4. AC_TEST_PASSWORD=<test password> node scripts/e2e-analytics.mjs
// Visits /automation/?g=accountants&gclid=test&utm_source=google at 390 and 1440 wide, scrolls, clicks, uses the calculator, fills
// and sends the form (the live form endpoint is routed to the local Worker), then checks events and leads through the admin API and
// the admin UI, and screenshots every admin screen at 390x844 and 1440x900 into qa/admin/.
// No-click journey (1366 wide): the consent bar is never answered. Every first-party event (page view, scroll depth, clicks for
// the heatmap, engaged time, CTA click, form_start, form_submit, booking_click) must reach the Worker while localStorage,
// sessionStorage and cookies stay empty and no storage write happens; the Google Ads ValueTrack values in the URL must land on
// the visit, the lead and the Keywords screen.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';
import { serve } from './serve.mjs';
import { alertsE2E, sql as d1 } from './e2e-alerts.mjs';
import { consistencyE2E, MONEY } from './e2e-consistency.mjs';
import { execFileSync } from 'node:child_process';

const API = process.env.AC_API || 'http://localhost:8787';
// round 26: test rows never reach the live or demo data by default; only a local Worker, and never the demo port 8790
if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(API) || /:8790$/.test(API)) { if (process.env.AC_ALLOW_REMOTE !== '1') { console.error(`Refusing to write e2e test rows to ${API}: local Worker only (AC_ALLOW_REMOTE=1 to override)`); process.exit(2); } }
const PW = process.env.AC_TEST_PASSWORD;
if (!PW) { console.error('Set AC_TEST_PASSWORD (the local test password the wrangler dev hash was made from).'); process.exit(1); }
// dist may be built for the live endpoint (or rebuilt by another process mid-run): every call to the live Worker and the admin's
// config.js are routed to the local Worker, so the test never touches live data.
const LIVE = 'https://ac-site-api.clearwake-store.workers.dev';
const isBeacon = (u) => u.startsWith(API + '/e') || u.startsWith(LIVE + '/e');
mkdirSync('qa/admin', { recursive: true });
// round 26: the local alert table starts empty, so every screenshot shows this run's alerts only (lead alerts included)
// round 27: one fresh state anchored to today (Dublin) before every run: the demo seed (every day up to now, no alert rows),
// then only what the real rules raise from those events and from this run's own visits
execFileSync(process.execPath, ['test/seed-demo.mjs'], { cwd: new URL('../analytics-worker/', import.meta.url), stdio: ['ignore', 'ignore', 'inherit'] });
d1(['DELETE FROM alerts;']);
const server = await serve(0);
const base = `http://localhost:${server.address().port}`;
let problems = 0;
const ok = (c, msg) => { if (c) console.log(`ok   ${msg}`); else { problems++; console.log(`FAIL ${msg}`); } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const RUN = `e2e${Date.now().toString(36)}`;
// Google Ads ValueTrack values as the tracking template writes them (cid campaign id, agid ad group id, kw keyword, mt match type,
// dev device, net network) plus the campaign currency
const VT = { cid: '20871234567', agid: '15599887766', kw: `invoice automation ${RUN}`, mt: 'p', dev: 'c', net: 'g', cur: 'gbp' };
const vtq = new URLSearchParams(VT).toString();
const BOOKING = 'https://cal.com/adriancapraru/pre-audit';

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
  p.on('pageerror', (e) => errs.push(`${e.message} at ${String(e.stack || '').split(String.fromCharCode(10))[1] || ''}`.trim()));
  const beacons = [];
  p.on('request', (r) => { if (isBeacon(r.url())) beacons.push(r.postData() || ''); });
  await p.goto(`${base}/automation/?g=accountants&gclid=test&utm_source=google&utm_medium=cpc&utm_campaign=${RUN}`, { waitUntil: 'networkidle' });
  await sleep(800);
  ok(await p.evaluate(() => sessionStorage.length === 0 && localStorage.length === 0), `${vname}: before a consent choice nothing is in sessionStorage or localStorage`);
  ok(await p.locator('[data-consent]').isHidden(), `${vname}: no consent bar on the first view (it waits for a scroll or 6 s)`);
  // the bar appears on the first scroll
  await p.mouse.wheel(0, 120);
  const consent = p.locator(`[data-consent-choice="${choice}"]`);
  ok(await consent.waitFor({ state: 'visible', timeout: 3000 }).then(() => true, () => false), `${vname}: the consent bar appears after the first scroll`);
  await consent.click();
  // scroll down the page in steps (engaged time and section attention accrue while scrolling)
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h * 0.6; y += viewport.height * 0.7) { await p.mouse.wheel(0, viewport.height * 0.7); await sleep(350); }
  // calculator: the plus stepper twice
  const plus = p.locator('[data-calc] .au-sb[data-dir="1"]').first();
  await plus.scrollIntoViewIfNeeded(); await plus.click(); await sleep(150); await plus.click();
  // a rage click on a non-interactive spot
  const box = await p.locator('#calc-h, #calc h2, #calc h3').first().boundingBox();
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

// No click on the consent bar: first-party events only, no device storage, ad values from the URL
let NC = null;
{
  const ctx = await b.newContext({ viewport: { width: 1366, height: 768 } });
  await routeApi(ctx);
  // the booking tool opens in a new tab: answered locally so the test never calls the live booking page
  await ctx.route(`${BOOKING}**`, (route) => route.fulfill({ contentType: 'text/html', body: '<!doctype html><title>Booking stub</title><p>stub</p>' }));
  // count every storage write and cookie write the page attempts (reads of the visitor's own choices are allowed)
  await ctx.addInitScript(() => {
    const w = { set: 0, remove: 0, cookie: 0, keys: [] };
    window.__acStore = w;
    const S = Storage.prototype, set = S.setItem, rm = S.removeItem, clr = S.clear;
    S.setItem = function (k, v) { w.set++; w.keys.push(k); return set.call(this, k, v); };
    S.removeItem = function (k) { w.remove++; return rm.call(this, k); };
    S.clear = function () { w.remove++; return clr.call(this); };
    const cd = Object.getOwnPropertyDescriptor(Document.prototype, 'cookie');
    Object.defineProperty(document, 'cookie', { configurable: true, get() { return cd.get.call(document); }, set(v) { w.cookie++; return cd.set.call(document, v); } });
  });
  const p = await ctx.newPage();
  const errs = [];
  p.on('pageerror', (e) => errs.push(e.message));
  const beacons = [];
  p.on('request', (r) => { if (isBeacon(r.url())) beacons.push(r.postData() || ''); });
  await p.goto(`${base}/automation/?g=orders&gclid=test&utm_source=google&utm_medium=cpc&utm_campaign=${RUN}-nc&${vtq}`, { waitUntil: 'networkidle' });
  await sleep(700);
  ok(await p.evaluate(() => document.getElementById('c-cur').value === 'GBP'), 'no click: ?cur=gbp starts the calculator in pounds');
  // read the page and use it, never touching the consent bar
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h * 0.8; y += 500) { await p.mouse.wheel(0, 500); await sleep(250); }
  ok(await p.locator('[data-consent]').isVisible(), 'no click: the consent bar is open and left unanswered');
  await p.evaluate(() => window.scrollTo(0, 0)); await sleep(300);
  await p.mouse.click(400, 300); // a plain click on the hero copy (heatmap)
  await p.locator('.au-hero a[data-cta]').first().click(); await sleep(900);
  await p.fill('#f-name', 'E2E noclick');
  await p.fill('#f-email', 'owner-noclick@northwind-accounts.ie');
  await p.fill('#f-site', 'northwind-accounts.ie');
  await p.locator('label.au-chip', { hasText: '21 to 80' }).click();
  await p.fill('#f-task', 'Matching delivery notes to supplier invoices, about 8 hours a week');
  await p.locator('.au-submit').click();
  const done = await p.locator('.au-done').waitFor({ state: 'visible', timeout: 10000 }).then(() => true, () => false);
  ok(done, 'no click: form sent, done state shown');
  const book = p.locator('.au-done [data-book-link]');
  ok(done && await book.isVisible() && (await book.getAttribute('href')) === BOOKING && (await book.getAttribute('target')) === '_blank', 'no click: "Pick a time now" opens the booking tool in a new tab');
  ok(/reply with call times follows by email/.test(await p.locator('.au-done').textContent()), 'no click: the email fallback line is kept');
  // round 27: the confirmation has a header row (the wordmark links home), says when a reply comes, and orange is used only by
  // "Pick a time now" (the dot and "Done" in the second text colour)
  const dn = await p.evaluate(() => {
    const d = document.querySelector('.au-done'), home = d.querySelector('a[href="/"]');
    const orange = (c) => { const m = String(c).match(/\d+(\.\d+)?/g); if (!m) return false; const [r, g, b2, a = 1] = m.map(Number); return a > 0.05 && r > 200 && g > 90 && g < 180 && b2 < 110; };
    const els = [...d.querySelectorAll('*'), ...document.querySelectorAll('.au-next-ok, .au-next-ok *')].filter((e) => e.getClientRects().length && !e.closest('[data-book-link]'));
    const hot = els.filter((e) => { const c = getComputedStyle(e); return orange(c.color) && (e.childNodes.length && [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) || orange(c.backgroundColor) || (e instanceof SVGElement && (orange(c.fill) || orange(c.stroke))); }).map((e) => e.className && e.className.baseVal !== undefined ? e.className.baseVal : e.className || e.tagName);
    return { home: !!home && home.getClientRects().length > 0, reply: /No time now\? A reply with call times follows by email within one working day\./.test(d.textContent) && d.querySelectorAll('.au-done-alt, .au-done-reply').length === 1, now: (document.querySelector('[data-next-step]') || {}).getAttribute && document.querySelector('[data-next-step]').getAttribute('aria-current') === 'step', hot };
  });
  ok(dn.home && dn.reply && dn.now && !dn.hot.length, `no click: confirmation with a home link, one reply line with the reply time, step 02 current, orange only on "Pick a time now"${dn.hot.length ? ` (also: ${dn.hot.slice(0, 4).join(', ')})` : ''}`);
  const [pop] = await Promise.all([p.waitForEvent('popup', { timeout: 5000 }).catch(() => null), book.click()]);
  if (pop) await pop.close();
  await sleep(4500); // queued beacons flush after 4 s (engaged time beats every 15 s of use)
  await p.evaluate(() => { Object.defineProperty(document, 'visibilityState', { value: 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await sleep(1200);
  const store = await p.evaluate(() => ({ ls: localStorage.length, ss: sessionStorage.length, cookie: document.cookie, w: window.__acStore }));
  const jar = await ctx.cookies();
  ok(store.ls === 0 && store.ss === 0 && store.cookie === '' && jar.length === 0, `no click: localStorage ${store.ls}, sessionStorage ${store.ss}, cookies ${jar.length} (all empty)`);
  ok(store.w.set === 0 && store.w.remove === 0 && store.w.cookie === 0, `no click: no storage or cookie write attempted (${store.w.set} set ${store.w.keys.join(',')}, ${store.w.remove} remove, ${store.w.cookie} cookie)`);
  const evs = beacons.flatMap((x) => { try { const o = JSON.parse(x); return (o.t || []).map((e) => ({ ...e, c: o.c })); } catch (e) { return []; } });
  const has = (t, n) => evs.some((e) => e.t === t && (n == null || e.n === n || e.el === n));
  for (const [t, n, l] of [['pv', null, 'page view'], ['sc', null, 'scroll depth'], ['ck', null, 'click (heatmap)'], ['hb', null, 'engaged time'], ['cta', null, 'CTA click'], ['fs', null, 'form_start'], ['cv', 'form_submit', 'form_submit'], ['cv', 'booking_click', 'booking_click']]) ok(has(t, n), `no click: ${l} sent before any choice`);
  ok(evs.length && evs.every((e) => e.c === 0), 'no click: every beacon marked unlinked (c 0)');
  const pv = evs.find((e) => e.t === 'pv');
  ok(pv && JSON.stringify(pv.a) === JSON.stringify(Object.values(VT)), `no click: ValueTrack values on the landing event (${pv && JSON.stringify(pv.a)})`);
  ok(beacons.every((x) => !/northwind|@/.test(x)) && !beacons.some((x) => x.includes('"gclid"')), 'no click: no form text and no click id value in any beacon');
  ok(!errs.length, `no click: no page errors ${errs.join(' | ')}`);
  NC = { beacons: beacons.length };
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
// the no-click visit: every first-party event stored on an unlinked record, ad values kept
const NCS = (await api('/sessions')).sessions.filter((s) => s.utm_campaign === `${RUN}-nc`);
ok(NCS.length >= 1 && NCS.every((s) => s.linked === 0), `no click: ${NCS.length} unlinked visit record(s) stored by the Worker`);
const ncAll = await Promise.all(NCS.map((s) => api(`/sessions/${s.id}`)));
const ncEv = ncAll.flatMap((d0) => d0.events);
const ncS = ncAll.map((d0) => d0.session).find((s) => /form_submit/.test(s.conversions || '')) || {};
ok(ncS.ad_cid === VT.cid && ncS.ad_agid === VT.agid && ncS.ad_kw === VT.kw && ncS.ad_mt === VT.mt && ncS.ad_dev === VT.dev && ncS.ad_net === VT.net && ncS.ad_cur === 'GBP', `no click: visit stored with campaign ${ncS.ad_cid}, ad group ${ncS.ad_agid}, keyword "${ncS.ad_kw}", match ${ncS.ad_mt}, device ${ncS.ad_dev}, network ${ncS.ad_net}, currency ${ncS.ad_cur}`);
ok(ncS.max_scroll >= 50 && ncS.engaged_ms > 0, `no click: scroll ${ncS.max_scroll}%, engaged ${ncS.engaged_ms} ms stored`);
ok(ncEv.some((e) => e.type === 'click') && ncEv.some((e) => e.type === 'cta') && ncEv.some((e) => e.type === 'form_start'), 'no click: click, CTA and form_start events stored');
ok(['form_submit', 'qualified_form_submit', 'booking_click'].every((c) => ncEv.some((e) => e.type === 'conversion' && e.name === c)), 'no click: form_submit, qualified_form_submit and booking_click stored');
const kwr = await api(`/keywords`);
const kr = (kwr.rows || []).find((r) => r.kw === VT.kw && r.cid === VT.cid);
ok(kr && kr.agid === VT.agid && kr.mt === 'p' && kr.visits >= 1 && kr.form_starts >= 1 && kr.leads === 1 && kr.lead_rate > 0, `keywords API: "${VT.kw}" ${kr ? `visits ${kr.visits}, engaged ${kr.engaged}, form starts ${kr.form_starts}, leads ${kr.leads}, rate ${kr.lead_rate}` : 'missing'}`);
const kwv = await api(`/keywords?variant=orders`), kwo = await api(`/keywords?variant=accountants`);
ok((kwv.rows || []).some((r) => r.kw === VT.kw) && !(kwo.rows || []).some((r) => r.kw === VT.kw), 'keywords API: the ?g= filter keeps the orders visit and drops it for accountants');
const dday0 = new Date().toISOString().slice(0, 10);
const kwd = await fetch(`${API}/api/keywords?from=${dday0}&to=${dday0}&test=1`, { headers: { authorization: `Bearer ${login.token}`, origin: base } }).then((r) => r.json());
ok(kwd.range === 'custom' && (kwd.rows || []).some((r) => r.kw === VT.kw), 'keywords API: custom date range');
const ncl = (await api('/leads')).leads.find((l) => l.name === 'E2E noclick' && l.utm_campaign === `${RUN}-nc`);
ok(ncl && !ncl.sid && ncl.consent_ad_user_data === 'denied' && ncl.ad_kw === VT.kw && ncl.ad_cid === VT.cid && ncl.ad_mt === 'p' && ncl.ad_cur === 'GBP' && ncl.gclid === 'test', `no click lead: ad values stored, consent denied, not linked to a visit (${ncl ? ncl.ad_kw : 'missing'})`);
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

/* ---------- 2b. round 24: alerts, insights, the Analyst ---------- */
// alert rules on seeded data at a fixed hour, dedupe, quiet hours, prefs, lead alert, list/read/test (scripts/e2e-alerts.mjs);
// the raised alerts stay as demo data for the screens below
const AL = await alertsE2E({ API, PW, ok, origin: base, keepDemo: true, freshAlerts: false });
// round 26: one alert that needs action in the screenshots' state, from a real cause: three submissions the lead endpoint
// rejects (validation errors), then the hourly rules run now
for (let i = 0; i < 3; i++) await fetch(`${API}/lead`, { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: JSON.stringify({ name: 'E2E invalid', email: 'not-an-email', site: '', team: '', task: '' }) });
await new Promise((r) => setTimeout(r, 600));
await fetch(`${API}/api/alerts/run?nopush=1`, { method: 'POST', headers: { authorization: `Bearer ${login.token}`, origin: base } });
ok(!AL.fails, `alerts e2e: ${AL.fails || 0} failed`);
// the pure parts: AI figure validator, two-proportion test, quiet hours (analytics-worker/test/unit.mjs)
let unitOut = '', unitOk = true;
try { unitOut = execFileSync(process.execPath, ['test/unit.mjs'], { cwd: new URL('../analytics-worker/', import.meta.url), encoding: 'utf8' }); } catch (e) { unitOk = false; unitOut = String(e.stdout || e.message); }
ok(unitOk && /unit checks pass/.test(unitOut), `unit checks: ${(unitOut.match(/^ok /gm) || []).length} ok${unitOk ? '' : `, ${unitOut.split('\n').filter((l) => /^FAIL/.test(l)).join('; ')}`}`);
const H24 = { authorization: `Bearer ${login.token}`, origin: base, 'content-type': 'application/json' };
const api30 = (path) => fetch(`${API}/api${path}${path.includes('?') ? '&' : '?'}range=30d`, { headers: H24 }).then((r) => r.json());
const tr = await api30('/trends'), wh = await api30('/when'), vr = await api30('/variants'), ftr = await api30('/funnel-trend'), kt = await api30('/kw-trends'), au = await api30('/audience'), co = await api30('/content'), pp = await api30('/pipeline'), pu = await api30('/pulse');
ok(tr.days && tr.total && tr.prev && tr.days.some((d0) => d0.lead_in) && tr.days.some((d0) => !d0.lead_in), `insights trends: ${tr.days && tr.days.length} days with a 6-day lead-in for the rolling average, totals and the prior period`);
ok(['ad', 'leads', 'visits'].every((k) => wh[k] && wh[k].length === 7 && wh[k].every((r) => r.length === 24)), 'insights when: 7 x 24 grids for ad visits, leads and visits');
ok(vr.rows && vr.rows.some((r) => r.test && /Too early|Likely a real|No clear|Leaning/.test(r.test.note)) && vr.min_visits === 100, `insights variants: ${vr.rows && vr.rows.map((r) => `${r.variant} ${r.test ? r.test.verdict : 'base'}`).join(', ')}`);
ok(ftr.steps && ftr.steps.length === 7 && ftr.weeks.length && ftr.variants.every((v0) => !v0.visits || v0.worst), `insights funnel trend: ${ftr.steps && ftr.steps.join(' > ')}, worst drop per page version`);
// round 28: the keyword trend's weeks cover the selected range (30 days: 5 weeks)
ok(kt.weeks && kt.weeks.length === 5 && Array.isArray(kt.rising) && Array.isArray(kt.wasting) && kt.match.length, `insights keywords: ${kt.weeks && kt.weeks.length} weeks over 30 days, ${kt.rising && kt.rising.length} rising, ${kt.wasting && kt.wasting.length} wasting, ${kt.match && kt.match.length} match types`);
ok(au.device && au.country && au.city && au.consented && 'returning' in au.consented, `insights audience: devices, countries, cities, ${au.consented && au.consented.returning} returning of ${au.consented && au.consented.visitors} consented`);
ok(co.scroll && co.sections && co.clicks && co.conversions, `insights content: scroll depth, ${co.sections && co.sections.length} sections, ${co.clicks && co.clicks.length} click targets`);
ok(pp.statuses && pp.statuses.join() === 'new,replied,booked,held,qualified,won,lost' && 'close_rate' in pp, `pipeline: 7 statuses, open EUR ${pp.open_value}, won EUR ${pp.won_value}, close rate ${pp.close_rate}`);
ok(pu.live && pu.today && pu.lastweek, `pulse: ${pu.live && pu.live.visitors} live, today ${pu.today && pu.today.visits} visits against ${pu.lastweek && pu.lastweek.visits} last week`);
// the Analyst without a key: the card teaches the command; the run route never calls out
const bf = await fetch(`${API}/api/briefing`, { headers: H24 }).then((r) => r.json());
const bfr = await fetch(`${API}/api/briefing/run`, { method: 'POST', headers: H24 }).then((r) => r.json());
ok(bf.enabled === false && bf.model === 'claude-haiku-4-5' && bfr.enabled === false && bfr.command === 'npx wrangler secret put ANTHROPIC_API_KEY', `analyst without a key: disabled, model ${bf.model}, run returns the command`);
// local demo briefing: a template reply from the input, stored only after the same validator passes it
const bfd = await fetch(`${API}/api/briefing/run?demo=1`, { method: 'POST', headers: H24 }).then((r) => r.json());
const bf2 = await fetch(`${API}/api/briefing`, { headers: H24 }).then((r) => r.json());
ok(bfd.ok && bf2.latest && bf2.latest.body.findings.length >= 1 && bf2.latest.body.findings.length <= 3 && bf2.latest.body.actions.length <= 3 && /local demo/.test(bf2.latest.model), `analyst local demo: up to 3 findings and 3 actions (zero items left out), validated and stored (${bf2.latest && bf2.latest.model})`);
// a lead status walk through the new pipeline statuses
const pl0 = (await fetch(`${API}/api/leads`, { headers: H24 }).then((r) => r.json())).leads.find((l) => /^E2E /.test(l.name));
if (pl0) {
  const walk = [];
  for (const st of ['replied', 'booked', 'held', 'won']) walk.push((await fetch(`${API}/api/leads/${pl0.id}`, { method: 'PATCH', headers: H24, body: JSON.stringify({ status: st }) }).then((r) => r.json())).lead);
  const w0 = walk[walk.length - 1];
  ok(walk.every((l, i) => l.status === ['replied', 'booked', 'held', 'won'][i]) && w0.replied_ts && w0.held_ts && w0.client_ts && w0.qualified_ts, 'lead pipeline: replied, booked, held, won each stamped (won also counts as qualified)');
}
// round 25: every shared metric reads the same on every endpoint, digest and the Analyst for the same window
// (scripts/e2e-consistency.mjs; it also writes fresh digests, so the screens below show them)
const CN = await consistencyE2E({ API, PW, ok, origin: base });
const kpi30 = CN.ov.kpi, CN_SPEND = CN.ov.kpi.cost;
ok(CN.al.needs_action >= 1, `screens state: ${CN.al.needs_action} alert(s) needing action, so the Needs action counts are exercised`);

/* ---------- 3. admin UI, screenshots ---------- */
const fwWeeks = {};
const SCREENS = ['overview', 'alerts', 'trends', 'acquisition', 'keywords', 'funnel', 'map', 'content', 'audience', 'heatmaps', 'engagement', 'sessions', 'leads', 'spend', 'settings'];
// a browser in en-GB: Chrome draws date inputs (Keywords From/To) in its UI language, not the page's lang attribute
const ba = await chromium.launch({ channel: 'chrome', args: ['--lang=en-GB'] });
for (const [vname, viewport] of [['m', { width: 390, height: 844 }], ['d', { width: 1440, height: 900 }]]) {
  const ctx = await ba.newContext({ viewport, locale: 'en-GB', isMobile: vname === 'm', hasTouch: vname === 'm', deviceScaleFactor: vname === 'm' ? 2 : 1 });
  await routeApi(ctx);
  await ctx.addInitScript(() => { try { localStorage.setItem('ac-admin-range', '30d'); localStorage.removeItem('ac-admin-test'); } catch (e) {} });
  // records the app badge the page sets (navigator.setAppBadge), so the count can be checked
  await ctx.addInitScript(() => { window.__badge = []; navigator.setAppBadge = (x) => { window.__badge.push(x); return Promise.resolve(); }; navigator.clearAppBadge = () => { window.__badge.push(0); return Promise.resolve(); }; });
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
  const unreadSeen = [];
  for (const [i, s] of SCREENS.entries()) {
    await p.evaluate((h) => { location.hash = h; }, s);
    await p.waitForFunction(() => !document.querySelector('#view[aria-busy]'), null, { timeout: 15000 });
    await sleep(s === 'map' || s === 'heatmaps' || s === 'overview' ? 1300 : 500);
    const txt = await p.textContent('#view');
    ok(!/Could not load/.test(txt), `${vname} admin ${s}: rendered`);
    // no text printed over other text: inside each table row (each stacked card on phones), or inside each card without
    // a table, the line boxes of different text nodes must not intersect, and a cell's text never leaves its cell
    // (round 20: campaign, campaign id and the ad group label printed over each other on phones)
    const clash = await p.evaluate(() => {
      const shown = (e) => { const c = getComputedStyle(e); return c.display !== 'none' && c.visibility !== 'hidden' && +c.opacity > 0; };
      const out = [];
      const STRIP = '.pipe, .kpis, .kw-kpis, .money, .pl-row, .stats, .pm-row';
      for (const card of document.querySelectorAll('#view .card, #view .kpis, #view .money')) {
        const strips = card.matches(STRIP) ? [card] : [...card.querySelectorAll(STRIP)];
        const groups = card.querySelector('tbody tr') ? [...card.querySelectorAll('tbody tr'), ...strips] : card.matches(STRIP) ? [card] : [card, ...strips];
        for (const g of groups) {
          if (g.closest('[hidden]') || !g.getClientRects().length) continue;
          const boxes = [];
          const tw = document.createTreeWalker(g, NodeFilter.SHOW_TEXT);
          for (let t = tw.nextNode(); t; t = tw.nextNode()) {
            const el = t.parentElement;
            if (!t.textContent.trim() || el.closest('svg, canvas, thead, .visually-hidden, [hidden], [aria-hidden="true"]') || !shown(el)) continue;
            // the content of a closed <details> is not drawn (only its summary is)
            const fold = el.closest('details:not([open])'); if (fold && !el.closest('summary')) continue;
            // text cut by an ancestor's overflow (an ellipsis) is measured only where it is drawn
            let clip = null;
            for (let a = el; a && a !== g.parentElement; a = a.parentElement) {
              const c = getComputedStyle(a); if (c.overflowX === 'visible' && c.overflowY === 'visible') continue;
              const q = a.getBoundingClientRect(); clip = clip ? { left: Math.max(clip.left, q.left), right: Math.min(clip.right, q.right), top: Math.max(clip.top, q.top), bottom: Math.min(clip.bottom, q.bottom) } : { left: q.left, right: q.right, top: q.top, bottom: q.bottom };
            }
            const rg = document.createRange(); rg.selectNodeContents(t);
            for (const r0 of rg.getClientRects()) {
              const r = clip ? { left: Math.max(r0.left, clip.left), right: Math.min(r0.right, clip.right), top: Math.max(r0.top, clip.top), bottom: Math.min(r0.bottom, clip.bottom) } : r0;
              if (r.right - r.left > 1 && r.bottom - r.top > 1) boxes.push({ r, n: t });
              // a cell's text stays inside its own cell (it would otherwise run over the next cell or its ::before label)
              const td = el.closest('td');
              if (td && !clip) { const q = td.getBoundingClientRect(); if (r.right > q.right + 1 || r.left < q.left - 1 || r.bottom > q.bottom + 2) out.push(`"${t.textContent.trim().slice(0, 24)}" runs out of its cell (${td.dataset.l || 'cell'})`); }
            }
          }
          for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i], b = boxes[j];
            if (a.n === b.n) continue;
            const x = Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left), y = Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top);
            const tag = (q) => `"${q.n.textContent.trim().slice(0, 24)}" (${q.n.parentElement.tagName.toLowerCase()}${q.n.parentElement.className ? '.' + String(q.n.parentElement.className).split(' ')[0] : ''})`;
            if (x > 1 && y > 2) out.push(`${tag(a)} over ${tag(b)}`);
          }
          // a stats strip: two figures on one line keep at least 8 px between them (they never run together)
          if (g.matches(STRIP)) {
            const figs = [...g.querySelectorAll('b, .num, .v')].filter((e) => shown(e) && e.getClientRects().length && !e.closest('[hidden], .visually-hidden') && !e.querySelector('b, .num, .v')).map((e) => { const rg = document.createRange(); rg.selectNodeContents(e); const r = rg.getBoundingClientRect(); return { r, e }; }).filter((f) => f.r.width > 1);
            for (let i = 0; i < figs.length; i++) for (let j = i + 1; j < figs.length; j++) {
              const a = figs[i].r, b = figs[j].r, y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top), gap = Math.max(a.left, b.left) - Math.min(a.right, b.right);
              if (y > 2 && gap < 8) out.push(`figures "${figs[i].e.textContent.trim()}" and "${figs[j].e.textContent.trim()}" ${gap < 0 ? 'overlap' : `only ${Math.round(gap)} px apart`} in a stats strip`);
            }
          }
        }
      }
      return out;
    });
    ok(!clash.length, `${vname} admin ${s}: no text overlaps in cards${clash.length ? ` (${clash.length}: ${clash.slice(0, 3).join('; ')})` : ''}`);
    if (s === 'keywords') {
      // round 22: desktop rows one fixed height; phone figures in one aligned three-column grid; KPI figures at weight 500
      const kw = await p.evaluate(() => {
        const rows = [...document.querySelectorAll('table.kwt tr.kw-r')].filter((r) => r.getClientRects().length);
        const hs = [...new Set(rows.map((r) => Math.round(r.getBoundingClientRect().height)))];
        const cols = [0, 1, 2].map((i) => [...new Set(rows.map((r) => r.querySelectorAll('.kw-sf > span')[i]).filter((x) => x && x.getClientRects().length).map((x) => Math.round(x.getBoundingClientRect().right)))]);
        const w = [...document.querySelectorAll('.kw-k .v, .kpi .v')].map((x) => getComputedStyle(x).fontWeight);
        // round 23: phone cards are one tap target (the details summary spans the card and holds the figures), the last
        // figure column ends on the card's right edge, the repeated "Campaign, page and funnel" text is gone
        const sums = rows.map((r) => r.querySelector('.kw-det > summary')).filter((x) => x && x.getClientRects().length);
        const tap = sums.every((x) => { const a = x.getBoundingClientRect(), c = x.closest('tr').getBoundingClientRect(); return a.height >= 44 && a.width >= c.width - 2 && x.querySelector('.kw-sf'); });
        const edge = sums.every((x) => { const f = x.querySelectorAll('.kw-sf > span'); return f.length === 3 && Math.abs(f[2].getBoundingClientRect().right - x.getBoundingClientRect().right) <= 1; });
        const tabBad = sums.flatMap((x) => [...x.querySelectorAll('.kw-sf b')].filter((b) => !(/tabular-nums/.test(getComputedStyle(b).fontVariantNumeric) && /end/.test(getComputedStyle(b.parentElement).alignItems))).map((b) => `${b.textContent}: ${getComputedStyle(b).fontVariantNumeric}, ${getComputedStyle(b.parentElement).alignItems}`));
        const tabular = !tabBad.length;
        const rep = /Campaign, page and funnel/.test(document.querySelector('table.kwt') ? document.querySelector('table.kwt').textContent : '');
        // the stamp says "Updated 4 Dec, 20:59" (no internal sheet or revision words); one warm dot token; dates as text
        const stamps = [...document.querySelectorAll('.tb')].map((x) => x.textContent);
        const stampOk = stamps.length > 0 && stamps.every((x) => !/Sheet|rev/.test(x)) && stamps.some((x) => /Updated \d{1,2} [A-Z][a-z]{2} \d{4}, \d\d:\d\d/.test(x));
        const dot = document.querySelector('.kw-warn .dot'), dotBg = dot ? getComputedStyle(dot).backgroundColor : null;
        const dh = [...document.querySelectorAll('.kw-dh')].map((x) => x.textContent.trim());
        const dayFirst = document.documentElement.classList.contains('day-first'), dhShown = [...document.querySelectorAll('.kw-dh')].filter((x) => x.getClientRects().length).length;
        return { dayFirst, dhShown, n: rows.length, hs, cols, w: [...new Set(w)], groups: document.querySelectorAll('table.kwt tr.kw-g').length, tap, edge, tabular, tabBad, rep, stampOk, stamps: stamps.slice(0, 2), dotBg, dh };
      });
      ok(kw.stampOk, `${vname} admin keywords: card stamp reads "Updated <day>, <time>" (${kw.stamps.join(' | ')})`);
      ok(kw.dotBg === null || kw.dotBg === 'rgb(255, 138, 42)', `${vname} admin keywords: alert dot in the warm signal token (${kw.dotBg || 'no alert'})`);
      // round 25: where the date input already reads dd/mm/yyyy the duplicate date label is hidden; month-first locales keep it
      ok(kw.dayFirst ? kw.dhShown === 0 : kw.dh.length === 2 && kw.dh.every((x) => /^\d{1,2} [A-Z][a-z]{2} \d{4}$/.test(x)), `${vname} admin keywords: From and To ${kw.dayFirst ? `input already day-first, the duplicate date label hidden (${kw.dhShown} shown)` : `dates shown as text (${kw.dh.join(', ')})`}`);
      ok(!kw.rep, `${vname} admin keywords: no repeated "Campaign, page and funnel" label`);
      if (vname === 'm') ok(kw.tap && kw.edge && kw.tabular, `m admin keywords: whole card is the tap target (${kw.tap}), figures right-aligned to the card edge (${kw.edge}), tabular and right-aligned in their cells (${kw.tabular}${kw.tabBad.length ? `: ${kw.tabBad.slice(0, 3).join('; ')}` : ''})`);
      if (vname === 'd') ok(kw.n > 3 && kw.hs.length === 1 && kw.groups > 0, `d admin keywords: ${kw.n} rows, one row height (${kw.hs.join('/')} px), ${kw.groups} keyword header rows`);
      else ok(kw.n > 3 && kw.cols.every((c) => c.length === 1) && kw.groups > 0, `m admin keywords: figures aligned in 3 columns (right edges ${kw.cols.map((c) => c.join('/')).join(' | ')}), ${kw.groups} keyword headers`);
      ok(kw.w.length === 1 && kw.w[0] === '500', `${vname} admin keywords: KPI figures at weight ${kw.w.join('/')}`);
    }
    if (s === 'overview' && vname === 'm') {
      const bg = await p.evaluate(() => { const e = document.querySelector('.badge-n'); return e && e.textContent.trim() ? getComputedStyle(e).backgroundColor : 'none'; });
      ok(bg === 'none' || bg === 'rgb(255, 138, 42)', `m admin: new-leads badge in the orange accent (${bg})`);
    }
    if (s === 'overview') {
      const o = await p.evaluate(() => ({ attn: document.querySelectorAll('.attn li').length, unread: (document.querySelector('[data-unread]') || {}).textContent, badge: window.__badge.slice(-1)[0],
        pulse: !!document.querySelector('.pulse .pl-live'), analyst: (document.querySelector('.analyst') || {}).textContent || '', sparks: document.querySelectorAll('.kpis .kpi svg.spark').length,
        marks: document.querySelectorAll('.kpi .ar-u, .kpi .ar-d').length, noPrior: [...document.querySelectorAll('.kpis .kpi .d')].every((x) => /no earlier data/.test(x.textContent)), bellShown: (() => { const b = document.querySelector('[data-bell]'); return !!b && b.getClientRects().length > 0; })(),
        tabAl: !!document.querySelector('.tabs a[href="#alerts"] [data-unread]'),
        lr: (() => { const t = [...document.querySelectorAll('.kpi')].find((x) => /Lead rate/.test(x.textContent)); return t ? { v: (t.querySelector('.v') || {}).textContent, of: (t.querySelector('[data-lr]') || {}).textContent } : null; })(),
        conv: [...document.querySelectorAll('.kpi')].some((x) => /Conversion rate/.test(x.textContent)),
        cites: [...document.querySelectorAll('.analyst .cite')].map((c) => ({ m: c.title, f: (c.querySelector('b') || {}).textContent || '' })) }));
      // round 25: "Lead rate" with its base, the same leads and visits as the API (no "Conversion rate" next to Visitors)
      const lrWant = `${kpi30.leads} of ${kpi30.sessions} visit${kpi30.sessions === 1 ? '' : 's'}`;
      const ov2 = await p.evaluate(() => ({ first: (document.querySelector('.kpis .kpi .l') || {}).textContent || '', firstV: (document.querySelector('.kpis .kpi .v') || {}).textContent || '',
        anH: (document.querySelector('.analyst .card-h .mono') || {}).textContent || '', anF: [...document.querySelectorAll('.analyst .an-cols > div:first-child li p')].map((x) => x.textContent),
        part: (() => { const e = document.querySelector('[data-ch-part]'); return e && !e.hidden ? e.textContent.trim() : ''; })(), dash: !!document.querySelector('[data-chart] .line.part'), title: (document.querySelector('[data-ch-title]') || {}).textContent,
        pv: ((document.querySelector('[data-pv-total]') || {}).textContent || '').replace(/,/g, ''), topTotal: (document.querySelector('[data-top-total]') || { dataset: {} }).dataset.topTotal, topNote: (document.querySelector('[data-top-total]') || {}).textContent || '' }));
      ok(/^Visits/.test(ov2.first) && ov2.firstV.replace(/,/g, '') === String(kpi30.sessions) && ov2.title === 'Visits', `${vname} admin overview: first tile "Visits" ${ov2.firstV} (API ${kpi30.sessions}), charted as "${ov2.title}"`);
      ok(/^(Daily briefing for \d{1,2} [A-Z][a-z]{2}( \d{4})?|Weekly briefing for .+)$/.test(ov2.anH.trim()) && ov2.anF.length >= 1 && ov2.anF.length <= 3 && ov2.anF.every((x) => /^(Yesterday, \d{1,2} [A-Z][a-z]{2} \d{4}|Last (7|14|30) days, [^:]+):/.test(x)), `${vname} admin overview: Analyst "${ov2.anH.trim()}", findings open with their period (${ov2.anF.map((x) => x.split(':')[0]).join(' | ')})`);
      ok(ov2.dash && ov2.part === 'today so far', `${vname} admin overview: today drawn dashed and labelled "${ov2.part}"`);
      ok(ov2.pv === String(CN.ov.kpi.pageviews) && ov2.topTotal === String(CN.ov.top_total) && /page views on \d+ pages/.test(ov2.topNote), `${vname} admin overview: Page views ${ov2.pv} (API ${CN.ov.kpi.pageviews}), Top pages "${ov2.topNote.trim()}"`);
      ok(o.lr && !o.conv && (o.lr.of || '').replace(/,/g, '') === lrWant, `${vname} admin overview: Lead rate tile "${o.lr && o.lr.v}", base "${o.lr && o.lr.of}" (API ${lrWant})`);
      ok(o.attn >= 1 && o.attn <= 4, `${vname} admin overview: Needs attention strip with ${o.attn} alerts`);
      ok(/^\d+$/.test(o.unread || '') && +o.badge === +o.unread, `${vname} admin: unread count ${o.unread}, app badge set to ${o.badge}`);
      ok(vname === 'm' ? !o.bellShown && o.tabAl : o.bellShown, `${vname} admin: alerts count in the ${vname === 'm' ? 'phone tab bar' : 'header bell'}`);
      // round 28: up/down marks only where an earlier period has data (the demo seed holds 30 days, so the prior 30 are empty)
      ok(o.pulse && o.sparks === 4 && (o.marks >= 1 || o.noPrior), `${vname} admin overview: Right now card, ${o.sparks} KPI sparklines, ${o.marks} up/down marks`);
      // round 25: one money format on the screen too, the Analyst's citations included (never "EUR 72.7")
      const badEur = (o.analyst.match(/EUR\s?\d[\d,.]*|€\d[\d,]*(?:\.\d+)?/g) || []).filter((x) => !MONEY.test(x));
      const badCite = o.cites.filter((x) => /_eur(_prev)?$/.test(x.m) && !MONEY.test(x.f)).map((x) => `${x.m} ${x.f}`);
      ok(!badEur.length && !badCite.length, `${vname} admin overview: Analyst money in one format (${[...badEur, ...badCite].join(', ') || `${o.cites.filter((x) => /_eur/.test(x.m)).map((x) => x.f).join(', ') || 'no money'} cited`})`);
      ok(/Findings/.test(o.analyst) && /Actions/.test(o.analyst) && /npx wrangler secret put ANTHROPIC_API_KEY/.test(o.analyst), `${vname} admin overview: Analyst card with findings and actions, and the command to turn it on`);
    }
    if (s === 'alerts') {
      const a = await p.evaluate(() => ({ items: document.querySelectorAll('.al-list li').length, days: [...document.querySelectorAll('.al-day')].map((x) => x.textContent), sev: [...new Set([...document.querySelectorAll('.al-list li')].map((x) => x.className.match(/sev-(\w+)/)[1]))], unread: document.querySelectorAll('.al-list li.unread').length }));
      // round 27: the list holds only what the real rules raised from the seeded events (no hand-made rows), so its size and
      // severities follow the data
      ok(a.items >= 2 && a.days.length >= 1 && a.unread >= 1, `${vname} admin alerts: ${a.items} alerts in ${a.days.length} day groups (${a.days.join(', ')}), severities ${a.sev.join('/')}, ${a.unread} unread`);
    }
    if (s === 'trends') {
      const t = await p.evaluate(() => ({ tiles: document.querySelectorAll('.kpis.k7 .kpi').length, tileSparks: document.querySelectorAll('.kpis.k7 .kpi svg.spark').length, cells: document.querySelectorAll('.hm i').length, cellW: Math.round(document.querySelector('.hm i') ? document.querySelector('.hm i').getBoundingClientRect().width : 0),
        rows: (() => { const tops = []; document.querySelectorAll('.kpis.k7 .kpi').forEach((x) => { const t = Math.round(x.getBoundingClientRect().top); const r = tops.find((y) => Math.abs(y.t - t) < 4); if (r) r.n++; else tops.push({ t, n: 1 }); }); return tops.map((x) => x.n); })(), avg: !!document.querySelector('[data-tchart] .tavg'), notes: [...document.querySelectorAll('.vr-note')].map((x) => x.textContent), ft: document.querySelectorAll('table.ft tbody tr').length, drops: document.querySelectorAll('.drops li').length }));
      ok(t.tiles === 8 && t.tileSparks === 8, `${vname} admin trends: 8 metric tiles with sparklines (${t.tiles})`);
      // round 25: phones group the heatmap into 4-hour buckets (6 columns), so each cell is readable
      ok(t.cells === (vname === 'm' ? 42 : 168) && t.avg && t.cellW >= (vname === 'm' ? 30 : 10), `${vname} admin trends: weekday by ${vname === 'm' ? '4-hour bucket' : 'hour'} heatmap (${t.cells} cells, ${t.cellW} px wide), 7-day rolling average line`);
      // round 25: no tile alone on the last row
      ok(t.rows.length && t.rows[t.rows.length - 1] > 1, `${vname} admin trends: tiles per row ${t.rows.join(' + ')} (none alone on the last row)`);
      const tips = await p.evaluate(() => [...document.querySelectorAll('.vr-note')].map((x) => x.getAttribute('title') || ''));
      ok(t.notes.every((x) => !/p\s*=|0\.05/.test(x)) && tips.every((x) => /p = |visits/.test(x)), `${vname} admin trends: page version notes in plain words, statistics in the tooltip (${tips.length})`);
      ok(t.notes.length >= 1 && t.notes.every((x) => /Too early|Likely a real|No clear|Leaning/.test(x)), `${vname} admin trends: page version confidence notes (${t.notes.map((x) => x.split(':')[0].split('(')[0].trim()).join(' / ')})`);
      ok(t.ft === 7 && t.drops >= 1, `${vname} admin trends: funnel by week, 7 steps, ${t.drops} page version drop notes`);
      if (vname === 'd') {
        await p.check('[data-cmp]'); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]') && document.querySelector('[data-tchart] .tprev'), null, { timeout: 15000 }).catch(() => {});
        ok(await p.evaluate(() => !!document.querySelector('[data-tchart] .tprev')), 'd admin trends: compare toggle draws the prior period');
        await p.click('[data-unit="week"]'); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]'));
        ok(await p.evaluate(() => /by week/.test(document.querySelector('.card h2').textContent || [...document.querySelectorAll('.card h2')].map((x) => x.textContent).join())), 'd admin trends: weekly grouping');
        await p.uncheck('[data-cmp]'); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await p.click('[data-unit="day"]'); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(400);
      }
    }
    if (s === 'spend') {
      const sb = await p.evaluate(() => { const e = document.querySelector('[data-sbars-sum]'); return e ? { sum: +e.dataset.sbarsSum, label: e.querySelector('.sb-h span').textContent } : null; });
      ok(sb && Math.abs(sb.sum - Math.round(CN_SPEND * 100) / 100) < 0.006 && /last 30 days/.test(sb.label), `${vname} admin spend: "${sb && sb.label}" bars sum to ${sb && sb.sum}, the range's spend ${CN_SPEND}`);
    }
    if (s === 'spend' && vname === 'd') {
      // round 25: the Entries table spans its card; the last column (Delete) is right-aligned
      const en = await p.evaluate(() => { const t = document.querySelector('table.spend-t'); if (!t) return null; const w = t.closest('.tbl-wrap') || t.parentElement; const last = t.querySelector('tbody tr td:last-child'), btn = last && last.querySelector('button, a'); return { tw: Math.round(t.getBoundingClientRect().width), ww: Math.round(w.clientWidth - parseFloat(getComputedStyle(w).paddingLeft) - parseFloat(getComputedStyle(w).paddingRight)), gap: btn && btn.getClientRects().length ? Math.round(last.getBoundingClientRect().right - btn.getBoundingClientRect().right - parseFloat(getComputedStyle(last).paddingRight)) : null, ta: last ? getComputedStyle(last).textAlign : '' }; });
      ok(en && en.tw >= en.ww - 1 && (en.gap === null ? /right|end/.test(en.ta) : Math.abs(en.gap) <= 1), `d admin spend: Entries table ${en && en.tw} of ${en && en.ww} px, last column right-aligned (${en && (en.gap === null ? en.ta : `${en.gap} px from the edge`)})`);
    }
    if (s === 'keywords') ok(await p.evaluate(() => document.querySelectorAll('.kw-tr .card').length === 4), `${vname} admin keywords: rising, wasting, match type and keyword trend cards`);
    if (s === 'audience') ok(await p.evaluate(() => document.querySelectorAll('#view .card').length === 4 && /consented visitors only/.test(document.querySelector('#view').textContent)), `${vname} admin audience: devices, returning (labelled consented only), countries, cities`);
    if (s === 'content') ok(await p.evaluate(() => document.querySelectorAll('#view .card').length === 4 && /Experience button/.test(document.querySelector('#view').textContent)), `${vname} admin content: reach, sections, clicks, actions, experience-button rate`);
    if (s === 'leads') {
      const l = await p.evaluate(() => ({ pm: document.querySelectorAll('.pipe .pm').length, chips: [...document.querySelectorAll('[data-f]')].map((x) => x.dataset.f), note: (document.querySelector('[data-ads]') || {}).closest ? document.querySelector('[data-ads]').closest('.card').textContent : '' }));
      ok(l.pm === 3 && l.chips.join() === 'all,new,replied,booked,held,qualified,won,lost', `${vname} admin leads: pipeline value strip, status filters ${l.chips.slice(1).join('/')}`);
      ok(/qualified call/.test(l.note) && /client signed/.test(l.note), `${vname} admin leads: upload note names the qualified call and client signed conversions`);
    }
    if (s === 'settings') {
      const st = await p.evaluate(() => ({ kinds: document.querySelectorAll('[data-kind]').length, from: (document.querySelector('#q-from') || {}).value, to: (document.querySelector('#q-to') || {}).value, push: (document.querySelector('.push-st') || {}).textContent, cap: !!document.querySelector('#st-cap'), tz: (document.querySelector('#st-tz') || {}).value, tzLabel: (document.querySelector('label[for=st-tz]') || {}).textContent || '' }));
      ok(st.kinds >= 11 && st.from === '22:00' && st.to === '07:30' && st.push && st.cap, `${vname} admin settings: ${st.kinds} alert switches, quiet hours ${st.from} to ${st.to}, push line "${(st.push || '').trim()}", monthly cap field`);
      ok(st.tz === 'Europe/Dublin' && /default Europe\/Dublin/.test(st.tzLabel), `${vname} admin settings: time zone ${st.tz} ("${st.tzLabel}")`);
    }
    // every screen: no sideways scroll at this width (round 24 review: a table pushed the phone page 5 px wide)
    const ovS = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    ok(ovS <= 0, `${vname} admin ${s}: no horizontal overflow (${ovS}px)`);
    // round 25: one unread count everywhere, every screen shot from the same state (bell, phone tab, app badge, Alerts chip)
    unreadSeen.push(await p.evaluate(() => ({ marks: [...document.querySelectorAll('[data-unread], [data-unread-text]')].map((x) => x.textContent.trim()).filter(Boolean), badge: window.__badge.slice(-1)[0], act: [...document.querySelectorAll('[data-needs-action]')].map((x) => x.textContent.trim()) })));
    // round 26: no navy wash or grid image on any card (the chart, pipeline and kill-rule panels)
    const wash = await p.evaluate(() => [...document.querySelectorAll('#view .card, #view .mapwrap')].filter((e) => /gradient/.test(getComputedStyle(e).backgroundImage) || getComputedStyle(e).backgroundColor !== getComputedStyle(document.querySelector('#view .card') || e).backgroundColor).map((e) => `${e.className} ${getComputedStyle(e).backgroundColor}`));
    ok(!wash.length, `${vname} admin ${s}: every panel on the normal surface, no grid image${wash.length ? ` (${wash.slice(0, 3).join('; ')})` : ''}`);
    // round 26: copy is never cut by an ellipsis on a phone; only data (names, paths, keywords, campaigns) may be truncated
    if (vname === 'm') {
      const cut = await p.evaluate(() => [...document.querySelectorAll('#view *')].filter((e) => { const c = getComputedStyle(e); return c.textOverflow === 'ellipsis' && e.getClientRects().length && e.scrollWidth > e.clientWidth + 1 && !e.closest('[data-trunc], td, .row, .k, .tt, .kw-k, a[href^="#sessions/"], a[href^="#leads/"]'); }).map((e) => `${e.tagName.toLowerCase()}.${String(e.className).split(' ')[0]} "${e.textContent.trim().slice(0, 40)}"`));
      ok(!cut.length, `m admin ${s}: no copy cut by an ellipsis${cut.length ? ` (${cut.slice(0, 4).join('; ')})` : ''}`);
    }
    // round 27: one date format in text, "3 Dec 2026" (chart axes inside the SVG keep "3 Dec")
    const shortD = await p.evaluate(() => { const re = /\b\d{1,2} (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b(?! \d{4})/, out = [], w = document.createTreeWalker(document.querySelector('#view'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (n.parentElement.closest('svg, input, select, textarea')) continue; if (re.test(n.textContent)) out.push(n.textContent.trim().slice(0, 60)); } return out; });
    ok(!shortD.length, `${vname} admin ${s}: dates in text read "3 Dec 2026"${shortD.length ? ` (${shortD.slice(0, 3).join('; ')})` : ''}`);
    // round 27: a change in a rate reads in points
    const rateD = await p.evaluate(() => [...document.querySelectorAll('#view .kpi')].filter((k) => /rate/i.test((k.querySelector('.l') || {}).textContent || '')).map((k) => ((k.querySelector('.d') || {}).textContent || '').trim()));
    ok(rateD.every((t) => !/\d%/.test(t) && /pts|same|none|no earlier/.test(t)), `${vname} admin ${s}: rate changes in points (${rateD.join(' | ') || 'no rate tile'})`);
    // round 28: one rule on every tile, a prior figure of 0 reads "no earlier data" (never "none prior" or a change from 0)
    const tiles = await p.evaluate(() => [...document.querySelectorAll('#view .kpi')].map((k) => ({ l: ((k.querySelector('.l') || {}).textContent || '').trim(), d: ((k.querySelector('.d') || {}).textContent || '').trim() })).filter((x) => x.d));
    ok(tiles.every((x) => !/none (prior|before|in the)|^none$/.test(x.d)) && (!tiles.some((x) => x.d === 'no earlier data' && /^Visits/.test(x.l)) || tiles.filter((x) => /rate/i.test(x.l)).every((x) => x.d === 'no earlier data')), `${vname} admin ${s}: tiles without earlier data say so the same way (${[...new Set(tiles.map((x) => x.d.replace(/[\d.,+-]+/g, '#')))].slice(0, 4).join(' | ') || 'no tiles'})`);
    if (s === 'spend') {
      // round 28: €8.00 under €100, whole euros without ".00" from €100 up, everywhere on the screen
      const eurs = await p.evaluate(() => (document.querySelector('#view').innerText.match(/€\d[\d,]*(?:\.\d+)?/g) || []));
      const badE = eurs.filter((x) => !MONEY.test(x));
      ok(eurs.length && !badE.length, `${vname} admin spend: ${eurs.length} money figures in one format${badE.length ? ` (bad: ${[...new Set(badE)].slice(0, 4).join(', ')})` : ''}`);
    }
    if (s === 'trends') {
      // round 28: the funnel by week covers the same weeks on every screen; on a phone one card per step, nothing clipped
      const fw = await p.evaluate(() => { const sec = document.querySelector('[data-weeks]'); if (!sec) return null; const cards = sec.querySelector('[data-fw-cards]'), tbl = sec.querySelector('.ft-wrap'); const shown = (e) => !!e && e.getClientRects().length > 0; return { weeks: +sec.dataset.weeks, cards: shown(cards) ? cards.children.length : 0, table: shown(tbl), clip: shown(tbl) ? tbl.scrollWidth - tbl.clientWidth : 0, label: /Booking link clicks/.test(sec.textContent) }; });
      fwWeeks[vname] = fw && fw.weeks;
      ok(fw && fw.label && (vname === 'm' ? fw.cards === 7 && !fw.table : fw.table && fw.clip <= 0) && (Object.keys(fwWeeks).length < 2 || fwWeeks.d === fwWeeks.m), `${vname} admin trends: funnel by week, ${fw && fw.weeks} weeks (desktop ${fwWeeks.d}, phone ${fwWeeks.m}), ${vname === 'm' ? `${fw && fw.cards} step cards` : 'table'}, booking link clicks labelled as clicks`);
    }
    if (s === 'alerts') {
      // round 28: one status dot per alert
      const dots = await p.evaluate(() => [...document.querySelectorAll('.al-list li')].map((li) => [...li.querySelectorAll('.sv i, .sv b, .sv .ud')].filter((e) => e.getClientRects().length && e.getBoundingClientRect().width > 0).length));
      ok(dots.length && dots.every((x) => x === 1), `${vname} admin alerts: one status dot per alert (${[...new Set(dots)].join('/')})`);
    }
    if (s === 'overview') {
      // round 27: every money figure on Overview names its period
      const noPer = await p.evaluate(() => { const re = /(today|yesterday|last \d+ days|all time|this month|\d{1,2} [A-Z][a-z]{2} \d{4})/i, out = [], w = document.createTreeWalker(document.querySelector('#view'), NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { if (!/€\d/.test(n.textContent)) continue; const box = n.parentElement.closest('.mc, .verdict, .kpi, li, p, tr') || n.parentElement; if (!re.test(box.textContent)) out.push(box.textContent.trim().slice(0, 80)); } return out; });
      const kill = await p.evaluate(() => ((document.querySelector('.money .verdict') || {}).textContent || '').trim());
      ok(!noPer.length && /all time/.test(kill), `${vname} admin overview: every money figure names its period ("${kill.slice(0, 70)}")${noPer.length ? `; missing: ${noPer.slice(0, 3).join(' | ')}` : ''}`);
    }
    if (s === 'funnel') {
      // round 27: the Funnel figure is a share of the step before, the Breakdown a share of landing visits; both say so
      const fb = await p.evaluate(() => { const head = (document.querySelector('.fhead') || {}).textContent || '', note = (document.querySelector('[data-basis="breakdown"]') || {}).textContent || '';
        const row = document.querySelector('[data-tbl] tbody tr'), cells = row ? [...row.querySelectorAll('td.n')].map((td) => ({ x: +((td.querySelector('.cell') || td).firstChild.textContent.replace(/\D/g, '')), p: (td.querySelector('small') || {}).textContent || '' })) : [];
        const ths = [...document.querySelectorAll('[data-tbl] thead th.n .basis')].map((x) => x.textContent);
        return { head, note, cells, ths }; });
      const c0 = (fb.cells[0] || {}).x || 0, pctOk = fb.cells.slice(1).every((c) => !c0 || c.p === `${Math.round((c.x / c0) * 100)}%` || c.p === `${(Math.round((c.x / c0) * 1000) / 10).toFixed(1)}%` || Number(c.p.replace('%', '')) === Math.round((c.x / c0) * 1000) / 10);
      ok(/% of the step before/.test(fb.head) && /% of landing visits/.test(fb.head) && /share of landing visits/.test(fb.note) && (vname === 'm' || (fb.ths.length && fb.ths.slice(1).every((t) => t === '% of landing visits') && pctOk)), `${vname} admin funnel: each column names its basis ("${fb.head}"; breakdown ${vname === 'm' ? 'note' : `columns ${fb.ths[1] || '-'}, first row ${fb.cells.map((c) => `${c.x} ${c.p}`).slice(0, 3).join(', ')}`})`);
    }
    if (s === 'alerts') {
      // round 27: a manual run reads "Run manually, 09:01"; under 600 px the time line has its own row under the label
      const al = await p.evaluate(() => [...document.querySelectorAll('.al-list li a')].map((a) => { const sv = a.querySelector('.sv').getBoundingClientRect(), wh = a.querySelector('.wh').getBoundingClientRect(), man = a.querySelector('.wh .man'); return { own: wh.top >= sv.bottom - 1, man: man ? man.textContent : null, wide: innerWidth >= 600 }; }));
      ok(al.length && al.every((x) => x.wide || x.own) && al.filter((x) => x.man).every((x) => /^Run manually, \d\d:\d\d$/.test(x.man)), `${vname} admin alerts: the time line ${vname === 'm' ? 'on its own row' : 'beside the label'}, manual runs "${(al.find((x) => x.man) || {}).man || 'none'}"`);
    }
    // shots from the top, without a toast left by a check
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach((t) => t.remove()); scrollTo(0, 0); });
    const shot = `qa/admin/${vname}-${String(i + 1).padStart(2, '0')}-${s}`;
    if (vname === 'm') {
      // phone: the first screen as seen (fixed tab bar at the bottom), then the whole page with the tab bar pinned to its end
      await p.screenshot({ path: `${shot}-view.png` });
      const st = await p.addStyleTag({ content: '.tabs{position:absolute!important;bottom:0!important}.shell{position:relative;min-height:0!important}body{min-height:0!important}' });
      await p.screenshot({ path: `${shot}.png`, fullPage: true });
      await st.evaluate((e) => e.remove());
    } else await p.screenshot({ path: `${shot}.png`, fullPage: true });
  }
  const uVals = unreadSeen.flatMap((u) => [...u.marks, String(u.badge)]), aVals = unreadSeen.flatMap((u) => u.act);
  ok(uVals.length && uVals.every((x) => x === uVals[0]) && uVals[0] === String(CN.al.unread), `${vname} admin: one unread count on every screen (bell or tab, app badge, Alerts chip, Needs action link): ${[...new Set(uVals)].join('/')}, API ${CN.al.unread}`);
  ok(aVals.length >= 1 && aVals.every((x) => x === String(CN.al.needs_action)), `${vname} admin: one needs-action count (Overview strip, Alerts chip): ${[...new Set(aVals)].join('/')}, API ${CN.al.needs_action}`);
  const tapThrough = async () => {
  // after every shot, detail pages included (they all come from one state): the test notification, then the tap-through
  if (vname === 'd') {
    await p.evaluate(() => { location.hash = 'settings'; }); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300);
    await p.click('[data-test-push]'); await p.waitForSelector('.toast', { timeout: 5000 }).catch(() => {});
    // round 27: the answer says what was delivered, the same words the Alerts row stores
    const tt = await p.evaluate(() => [...document.querySelectorAll('.toast')].map((x) => x.textContent).join()), subTxt = await p.evaluate(() => document.querySelector('#view').textContent);
    ok(/^(No device is subscribed yet\.|Sent to \d+ subscribed devices?( of \d+)?\.|Not delivered: .+|Not sent: push keys are not set on the Worker yet\.)$/.test(tt) && !(/not subscribed/.test(subTxt) && /^Sent to/.test(tt)), `d admin settings: test notification worded by delivery ("${tt}")`);
  }
  // tap-through: an alert opens its screen and is marked read (the count drops by one)
  if (vname === 'd') {
    await p.evaluate(() => { location.hash = 'alerts'; }); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300);
    const before = +(await p.textContent('[data-unread]'));
    const href = await p.getAttribute('.al-list li.unread a', 'href'), ids = (await p.getAttribute('.al-list li.unread a', 'data-alert')).split(','), nIds = ids.length;
    const A0 = await fetch(`${API}/api/alerts`, { headers: H24 }).then((r) => r.json()), nOpen = ids.filter((id) => (A0.alerts.find((x) => x.id === id) || {}).read_at == null && !(A0.alerts.find((x) => x.id === id) || {}).resolved_at).length;
    await p.click('.al-list li.unread a'); await sleep(900);
    const after = +((await p.textContent('[data-unread]')) || 0);
    const A1 = await fetch(`${API}/api/alerts`, { headers: H24 }).then((r) => r.json());
    // a folded row marks every alert in it read; the count drops by the ones that were still open
    ok(href && (await p.evaluate(() => location.hash)) === href && after === before - nOpen && after === A1.unread && ids.every((id) => (A1.alerts.find((x) => x.id === id) || {}).read_at), `d admin alerts: tap-through to ${href}, unread ${before} to ${after} (${nIds} folded, ${nOpen} of them open; API ${A1.unread})`);
  }
  };
  // offline: the last loaded data with its time
  await ctx.setOffline(true);
  await p.evaluate(() => { location.hash = 'trends'; }); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]'), null, { timeout: 15000 }); await sleep(400);
  await sleep(1200);
  const offl = await p.evaluate(() => ({ note: (document.querySelector('[data-offline]:not([hidden])') || {}).textContent || '', tiles: document.querySelectorAll('.kpis.k7 .kpi').length,
    live: (document.querySelector('[data-live]') || {}).textContent || '', lamp: !!document.querySelector('.live .lamp.on'), border: (() => { const e = document.querySelector('[data-offline]:not([hidden])'); return e ? `${getComputedStyle(e).borderLeftWidth} ${getComputedStyle(e).borderTopWidth} ${getComputedStyle(e, '::before').backgroundColor} ${getComputedStyle(e, '::before').width}` : ''; })() }));
  ok(/^Offline\. Showing data from \d{1,2} [A-Z][a-z]{2} \d{4}, \d\d:\d\d\.$/.test(offl.note) && offl.tiles === 8, `${vname} admin offline: "${offl.note}", the screen still drawn`);
  // round 25: the live count goes muted "Live off" (no stale "2 live"), the offline note carries a warning left border
  // round 27: a full 1 px hairline (left = top) and a 6 px dot, no coloured stripe
  ok(offl.live === 'Live off' && !offl.lamp && /^1px 1px rgb\(\d+, \d+, \d+\) 6px$/.test(offl.border), `${vname} admin offline: "${offl.live}", lamp ${offl.lamp ? 'on' : 'off'}, note border ${offl.border}`);
  if (vname === 'm') await p.screenshot({ path: 'qa/admin/m-19-offline.png' });
  await ctx.setOffline(false);
  await p.evaluate(() => { location.hash = 'overview'; }); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]'), null, { timeout: 15000 }); await sleep(400);
  ok(await p.evaluate(() => !!document.querySelector('[data-offline][hidden]')), `${vname} admin: offline note gone once back online`);
  if (vname === 'm') {
    // pull to refresh: a touch drag down from the top of the page
    const ptr = await p.evaluate(async () => {
      scrollTo(0, 0); const t = document.body, mk = (y) => new Touch({ identifier: 1, target: t, clientX: 195, clientY: y });
      t.dispatchEvent(new TouchEvent('touchstart', { touches: [mk(120)], bubbles: true }));
      for (const y of [160, 200, 240]) t.dispatchEvent(new TouchEvent('touchmove', { touches: [mk(y)], bubbles: true }));
      const shown = document.querySelector('[data-ptr]').classList.contains('go');
      t.dispatchEvent(new TouchEvent('touchend', { touches: [], bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));
      return { shown, toast: [...document.querySelectorAll('.toast')].map((x) => x.textContent).join() };
    });
    ok(ptr.shown && /Refreshing/.test(ptr.toast), `m admin: pull to refresh (indicator ${ptr.shown}, "${ptr.toast}")`);
    await p.waitForFunction(() => !document.querySelector('#view[aria-busy]'), null, { timeout: 15000 });
  }
  // detail screens (phone: first screen plus full page with the tab bar pinned, like the main screens)
  const detailShot = async (name) => {
    if (vname !== 'm') { await p.screenshot({ path: `qa/admin/${vname}-${name}.png`, fullPage: true }); return; }
    await p.evaluate(() => scrollTo(0, 0)); await p.screenshot({ path: `qa/admin/m-${name}-view.png` });
    const st = await p.addStyleTag({ content: '.tabs{position:absolute!important;bottom:0!important}.shell{position:relative;min-height:0!important}body{min-height:0!important}' });
    await p.screenshot({ path: `qa/admin/m-${name}.png`, fullPage: true }); await st.evaluate((e) => e.remove());
  };
  const realLeads = (await fetch(`${API}/api/leads`, { headers: H24 }).then((r) => r.json())).leads || [];
  const realSess = (await fetch(`${API}/api/sessions?range=30d`, { headers: H24 }).then((r) => r.json())).sessions || [], ts0 = S.find((x) => x.test);
  // round 26: a test session's deep link stays hidden too
  if (ts0) { await p.evaluate((h) => { location.hash = h; }, `sessions/${ts0.id}`); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300); const t1 = await p.textContent('#view'); ok(/test traffic/.test(t1) && !/Timeline/.test(t1), `${vname} admin: a test session's deep link stays hidden with test traffic off ("${t1.trim().slice(0, 70)}")`); }
  const sid = (realSess.find((x) => x.linked && x.lead_id) || realSess.find((x) => x.linked) || realSess[0] || {}).id, lid = (realLeads.find((l) => l.utm_source === 'google') || realLeads[0] || {}).id, tl = leads.find((l) => l.test);
  // round 26: a test lead's deep link shows nothing of the lead while test traffic is off
  if (tl) { await p.evaluate((h) => { location.hash = h; }, `leads/${tl.id}`); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300); const t0 = await p.textContent('#view'); ok(/test traffic/.test(t0) && !/Attribution/.test(t0) && !t0.includes(tl.name), `${vname} admin: a test lead's deep link stays hidden with test traffic off ("${t0.trim().slice(0, 70)}")`); }
  if (sid) { await p.evaluate((h) => { location.hash = h; }, `sessions/${sid}`); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300); ok(/Timeline/.test(await p.textContent('#view')), `${vname} admin: session timeline`); await detailShot('16-session'); }
  if (lid) { await p.evaluate((h) => { location.hash = h; }, `leads/${lid}`); await p.waitForFunction(() => !document.querySelector('#view[aria-busy]')); await sleep(300); ok(/Attribution/.test(await p.textContent('#view')), `${vname} admin: lead detail`);
    // round 28: a deal value that is not set reads "Not set" on every screen (never 0)
    const dv = await p.evaluate(() => { const i = document.querySelector('#l-value'); return { v: i.value, ph: i.placeholder }; }), dApi = ((await fetch(`${API}/api/leads`, { headers: H24 }).then((r) => r.json())).leads || []).find((l) => l.id === lid) || {};
    ok(dv.ph === 'Not set' && (dApi.value == null ? dv.v === '' : +dv.v === dApi.value), `${vname} admin lead detail: deal value "${dv.v || dv.ph}" (API ${JSON.stringify(dApi.value)})`);
    // round 27: the status options fill every row (no empty cell), and a toast never covers Save
    const sp = await p.evaluate(() => { const g = document.querySelector('.status-pick'), gr = g.getBoundingClientRect(), pr = parseFloat(getComputedStyle(g).paddingRight) || 0, rows = {}; [...g.querySelectorAll('button')].forEach((b) => { const r = b.getBoundingClientRect(); (rows[Math.round(r.top)] = rows[Math.round(r.top)] || []).push(r.right); }); return Object.values(rows).map((rs) => Math.round(gr.right - pr - Math.max(...rs))); });
    ok(sp.length >= 1 && sp.every((gap) => Math.abs(gap) <= 2), `${vname} admin lead detail: status options fill every row (${sp.length} rows, end gaps ${sp.join('/')} px)`);
    await p.locator('[data-save]').scrollIntoViewIfNeeded(); await p.click('[data-save]'); await p.waitForSelector('.toast', { timeout: 4000 }).catch(() => {});
    const tc = await p.evaluate(() => { const ts = [...document.querySelectorAll('.toast')], s = document.querySelector('[data-save]'); if (!ts.length) return 'no toast'; const b = s.getBoundingClientRect(), t = ts.find((x) => { const a = x.getBoundingClientRect(); return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom); }); if (!t) return ''; const a = t.getBoundingClientRect(); return false ? '' : `toast ${Math.round(a.top)}-${Math.round(a.bottom)} over Save ${Math.round(b.top)}-${Math.round(b.bottom)}, class "${t.className}", top ${getComputedStyle(t).top}, hash ${location.hash}, ${document.querySelectorAll('.toast').length} toasts`; });
    ok(tc === '', `${vname} admin lead detail: the toast clears Save${tc ? ` (${tc})` : ''}`);
    await p.evaluate(() => { document.querySelectorAll('.toast').forEach((t) => t.remove()); scrollTo(0, 0); });
    await detailShot('17-lead'); }
  if (vname === 'm') {
    await p.evaluate(() => { location.hash = 'overview'; }); await sleep(600);
    await p.click('[data-more]'); await sleep(400);
    // round 25: a toast ("Refreshing" from pull to refresh) never covers the open sheet
    const tst = await p.evaluate(() => { const t = document.createElement('div'); t.className = 'toast'; t.textContent = 'Refreshing'; document.body.appendChild(t); const shown = getComputedStyle(t).display !== 'none' && t.getClientRects().length > 0; t.remove(); return { sheet: !!document.querySelector('.sheet'), shown }; });
    ok(tst.sheet && !tst.shown, `m admin: no toast over the open More sheet (sheet ${tst.sheet}, toast shown ${tst.shown})`);
    await p.screenshot({ path: 'qa/admin/m-18-more-sheet.png' });
    await p.keyboard.press('Escape');
  }
  await tapThrough();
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
  ok(!errs.filter((e) => !/401|ERR_INTERNET_DISCONNECTED|Failed to fetch/.test(e)).length, `${vname} admin: no console errors ${errs.join(' | ')}`);
  await ctx.close();
}
await ba.close();

/* ---------- 4. lockout after 5 wrong passwords (run last: it locks this machine out for 15 minutes) ---------- */
if (process.argv.includes('--lockout')) {
  const codes = [];
  for (let i = 0; i < 6; i++) codes.push((await fetch(`${API}/api/login`, { method: 'POST', headers: { 'content-type': 'application/json', origin: base }, body: JSON.stringify({ password: `nope-${i}` }) })).status);
  ok(codes.slice(0, 5).every((c) => c === 401) && codes[5] === 429, `lockout: 5 x 401 then 429 (${codes.join(',')})`);
}

await b.close(); server.close();
console.log(problems ? `\n${problems} problem(s)` : '\nall e2e checks passed');
process.exit(problems ? 1 : 0);
