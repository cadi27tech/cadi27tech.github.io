// Shared-metric consistency (round 25): every endpoint, digest and Analyst input that shows one of the shared metrics is
// fetched for the same window and compared, so one number never reads differently on two screens. Called by
// scripts/e2e-analytics.mjs and runnable alone against the local Worker:
//   AC_TEST_PASSWORD=<local password> node scripts/e2e-consistency.mjs
// Metrics and the definitions they share (analytics-worker/src/metrics.js):
// - ad visits (AD): Overview tile = Trends total = Keywords total = Spend "ad visits", 30 days
// - leads and the lead rate: Overview = Trends = Spend; lead rate = leads over visits, the same base on Overview and Trends
// - booked calls (BOOKED): per-country rows plus other countries = the all-countries total = lead counts by status
// - spend: Overview = Trends = Spend for the range
// - page versions (pageVersions, 30 days): Trends > Page versions = the Analyst input = the weekly digest's rates
// - keyword visits (keywordStats, whole days): the weekly digest's top keyword = Keywords > last 7 days; Rising = last 7
//   days; the digest's "pause" keyword = Wasting (14 days)
// - unread alerts: the list's count = its open rows (not read, not resolved), and Needs attention holds open rows only
// - money: every alert text and the Analyst write euros one way (€4,800 whole, €72.69 otherwise), never "EUR 12" or "€600.00"
// Round 26:
// - alert counts: unread and needs action follow metrics.js (the API's counts equal the rows they describe)
// - test traffic: no test lead or session on the lists, counts or detail pages unless asked for
// - the Analyst: every finding opens with a period label from its input
// - the day bucket: Overview's last day = Trends' last day = Right now's today (Dublin)
// - page views: the Page views total = the page view rows Top pages counts (+ Do Not Track totals)
// - site_down: the "since" time carries a date whenever it is not the alert's day; digests fire only in their slot
//   unless marked as run manually
// - page version notes: plain words, the statistics only in the tooltip text
// Round 27:
// - alerts: every open alert's numbers are recomputed here from the stored events with this script's own SQL (the rule's
//   window ending at the alert's time); no hand-written alert rows
// - the Analyst: no finding or action rests on a figure of 0; the follow-up action counts the leads still marked New
// - the test notification's stored text says what was delivered
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { sql } from './e2e-alerts.mjs';
import { AD, TAGGED, has, wholeDays, dayLabel } from '../analytics-worker/src/metrics.js';

const WORKER = fileURLToPath(new URL('../analytics-worker/', import.meta.url));
// read-only SQL against the local D1 of the Worker under test (the demo keeps its own state folder)
export function d1rows(stmts, persist = '') {
  const dir = mkdtempSync(join(tmpdir(), 'ac-cons-')), f = join(dir, 'q.sql');
  writeFileSync(f, stmts.join('\n'));
  try {
    const args = ['--no-install', 'wrangler', 'd1', 'execute', 'ac_site', '--local', '--json', '--file', f, ...(persist ? ['--persist-to', persist] : [])];
    const out = execFileSync(process.platform === 'win32' ? 'npx.cmd' : 'npx', args, { cwd: WORKER, encoding: 'utf8', shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 << 20 });
    return JSON.parse(out.slice(out.indexOf('['))).map((r) => (r.results || [])[0] || {});
  } finally { rmSync(dir, { recursive: true, force: true }); }
}

const eq = (a, b) => Math.abs((+a || 0) - (+b || 0)) < 1e-9;
const r1 = (x) => Math.round(x * 10) / 10;
// euro amounts in a text that are not written €1,234.50
// round 28: €1,234.50; whole euros drop ".00" from €100 up (€4,800, €600); under €100 they keep cents (€8.00)
export const MONEY = { test: (x) => { const m = /^€(\d{1,3}(?:,\d{3})*)(\.\d{2})?$/.exec(String(x)); if (!m) return false; const v = Number(m[1].replace(/,/g, '')); return m[2] ? !(m[2] === '.00' && v >= 100) : v >= 100; } };
const badMoney = (t) => [...String(t || '').matchAll(/EUR\s?\d[\d,.]*|€\d[\d,]*(?:\.\d+)?/g)].map((m) => m[0]).filter((x) => !MONEY.test(x));
const TZ = 'Europe/Dublin';
const local = (ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', weekday: 'short' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return { day: `${p.year}-${p.month}-${p.day}`, hour: +p.hour, dow: p.weekday }; };

export async function consistencyE2E({ API = 'http://localhost:8787', PW = process.env.AC_TEST_PASSWORD, ok, origin = 'http://localhost:4399', freshDigest = true, persist = /:8790$/.test(API) ? '../.demo-state' : '' } = {}) {
  let fails = 0;
  // local Workers only (the e2e one, or the demo on 8790 read with freshDigest off: it then writes only its own digests)
  if (!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(API) && process.env.AC_ALLOW_REMOTE !== '1') throw new Error(`Refusing to run against ${API}: local Workers only`);
  if (/:8790$/.test(API) && freshDigest) throw new Error('On the demo Worker run with freshDigest: false (it would clear the e2e state, not the demo)');
  const check = ok || ((c, m) => { if (c) console.log(`ok   ${m}`); else { fails++; console.log(`FAIL ${m}`); } });
  const login = await (await fetch(API + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify({ password: PW }) })).json();
  const H = { authorization: `Bearer ${login.token}`, origin, 'content-type': 'application/json' };
  const get = (p) => fetch(`${API}/api${p}`, { headers: H }).then((r) => r.json());
  const post = (p) => fetch(`${API}/api${p}`, { method: 'POST', headers: H }).then((r) => r.json());
  const g30 = (p) => get(`${p}${p.includes('?') ? '&' : '?'}range=30d`);

  // fresh digests and Analyst input from the current data (a digest is deduped per day, so the stored ones go first)
  if (freshDigest) sql(["DELETE FROM alerts WHERE kind IN ('digest_daily', 'digest_weekly');"]);
  await post('/alerts/run?daily=1&weekly=1&nopush=1');
  await post('/briefing/run?demo=1');
  const fn = await g30('/funnel');
  const [ov, tr, kw, sp, vr, kt, ld, al, bf, pu, ldT, ssT] = await Promise.all([g30('/overview'), g30('/trends'), g30('/keywords'), g30('/spend'), g30('/variants'), g30('/kw-trends'), get('/leads'), get('/alerts'), get('/briefing'), get('/pulse'), get('/leads?test=1'), get('/sessions?range=30d&test=1')]);
  const k = ov.kpi || {};

  // ad visits
  const ad = [k.ads_clicks, tr.total.ad, kw.totals.visits, sp.range.ads_sessions];
  check(ad.every((x) => eq(x, ad[0])) && ad[0] > 0, `consistency ad visits, 30 days: overview ${ad[0]}, trends ${ad[1]}, keywords ${ad[2]}, spend ${ad[3]}`);
  // leads, visits, lead rate
  check(eq(k.leads, tr.total.leads) && eq(k.leads, sp.range.leads), `consistency leads, 30 days: overview ${k.leads}, trends ${tr.total.leads}, spend ${sp.range.leads}`);
  check(eq(k.sessions, tr.total.visits), `consistency visits (the lead-rate base): overview ${k.sessions}, trends ${tr.total.visits}`);
  const trRate = tr.total.visits ? tr.total.leads / tr.total.visits : 0;
  check(eq(k.lead_rate, trRate), `consistency lead rate: overview ${r1(k.lead_rate * 100)}% (${k.leads} of ${k.sessions} visits), trends ${r1(trRate * 100)}%`);
  // spend
  check(eq(k.cost, tr.total.cost) && eq(k.cost, sp.range.cost), `consistency spend, 30 days: overview ${k.cost}, trends ${tr.total.cost}, spend ${sp.range.cost}`);
  // booked calls (all time, test leads excluded): the kill card on Overview and Spend, the per-country rows, the lead counts
  const K = sp.kill, byStatus = ['booked', 'held', 'qualified', 'won'].reduce((a, s) => a + ((ld.counts || {})[s] || 0), 0);
  const rowSum = K.countries.some((c) => !c.country) ? K.booked_total : K.countries.reduce((a, c) => a + c.booked, 0) + K.booked_other;
  check(eq(rowSum, K.booked_total) && eq(K.booked_total, byStatus) && eq(ov.kill.booked_total, K.booked_total), `consistency booked calls: country rows plus other ${rowSum}, all countries ${K.booked_total}, lead statuses ${byStatus}, overview kill card ${ov.kill.booked_total}`);
  // page versions: Trends = the Analyst input = the weekly digest action
  const vrows = (vr.rows || []).map((r) => ({ v: r.variant, visits: r.visits, leads: r.leads, pct: r1(r.rate * 100) }));
  const pin = ((bf.latest || {}).input || {}).pages_30d || [];
  const pinOk = pin.length > 0 && pin.every((p) => { const v = vrows.find((x) => x.v === p.page); return v && v.visits === p.visits && v.leads === p.leads && v.pct === p.lead_rate_pct; });
  check(pinOk, `consistency page versions: Analyst input ${pin.map((p) => `${p.page} ${p.lead_rate_pct}%`).join(', ') || 'none'} = Trends ${vrows.map((v) => `${v.v} ${v.pct}% (${v.leads}/${v.visits})`).join(', ')}`);
  const dw = (al.alerts || []).find((a) => a.kind === 'digest_weekly') || {};
  const acts = (dw.data || {}).actions || [], va = acts.find((a) => a.kind === 'variant');
  const want = vrows.filter((v) => v.visits >= 20);
  const vaOk = want.length < 2 ? !va : !!va && va.rates.length === want.length && va.rates.every((r) => { const v = vrows.find((x) => x.v === r.variant); return v && v.visits === r.visits && v.leads === r.leads; }) && /last 30 days/.test(va.text);
  check(vaOk, `consistency page versions: weekly digest "${va ? va.text : 'no comparison'}" = Trends at 30 days`);
  // keyword visits: the weekly digest and Rising read the last 7 whole days, Wasting and the "pause" action the last 14
  const n7 = (dw.data || {}).numbers || {}, l7 = Object.fromEntries(((kt.last7 || {}).rows || []).map((r) => [r.kw, r]));
  const topOk = n7.top_keyword ? (l7[n7.top_keyword] || {}).visits === n7.top_keyword_visits && kt.last7.rows[0].kw === n7.top_keyword : !(kt.last7 && kt.last7.rows.length);
  check(!!dw.id && topOk, `consistency keywords: weekly digest top "${n7.top_keyword}" ${n7.top_keyword_visits} visits = Keywords last 7 days ${n7.top_keyword ? (l7[n7.top_keyword] || {}).visits : '-'}`);
  check((kt.rising || []).every((r) => l7[r.kw] && l7[r.kw].visits === r.visits), `consistency keywords: Rising ${(kt.rising || []).map((r) => `${r.kw} ${r.visits}`).join(', ') || 'none'} = last 7 days`);
  const pa = acts.find((a) => a.kind === 'pause'), wa = (kt.wasting || [])[0];
  check(pa ? !!wa && wa.kw === pa.kw && new RegExp(`: ${wa.visits} visits`).test(pa.text) : !wa, `consistency keywords: digest pause "${pa ? pa.text : 'none'}" = Wasting ${wa ? `${wa.kw} ${wa.visits}` : 'none'}`);
  // spend this month: the digests and the Analyst quote the Spend screen's figure to the cent (round 25: €72.70 against €72.69)
  const am = (((bf.latest || {}).input || {}).metrics || {}).month_spend_eur;
  check(eq(n7.month_cost, Math.round(K.month_cost * 100) / 100) && eq(am, n7.month_cost), `consistency spend this month: Spend screen ${K.month_cost}, weekly digest ${n7.month_cost}, Analyst ${am}`);
  // unread alerts and Needs attention
  const open = (al.alerts || []).filter((a) => !a.read_at && !a.resolved_at);
  check(al.unread === open.length && (al.open || []).every((a) => !a.read_at && !a.resolved_at), `consistency unread alerts: count ${al.unread} = ${open.length} open rows; Needs attention ${al.open.length}, none resolved or read`);
  // money in one format
  const texts = [...(al.alerts || []).flatMap((a) => [a.title, a.body]), K.stop_reason, ...(((bf.latest || {}).body || {}).findings || []).map((x) => x.text || x), ...(((bf.latest || {}).body || {}).actions || []).map((x) => x.text || x)];
  const bad = texts.flatMap(badMoney);
  check(!bad.length, `consistency money: alert texts, the kill rule and the Analyst write €1,234.50 (${bad.length ? `bad: ${[...new Set(bad)].slice(0, 5).join(', ')}` : `${texts.length} texts`})`);
  // round 26, alert counts: unread = not read and not resolved; needs action = unread and critical, high or warning
  const A = al.alerts || [], unreadRows = A.filter((a) => !a.read_at && !a.resolved_at), actRows = unreadRows.filter((a) => ['critical', 'high', 'warning'].includes(a.severity));
  check(al.unread === unreadRows.length && al.needs_action === actRows.length && al.open.length === actRows.length && al.open.every((a) => actRows.some((b) => b.id === a.id)), `consistency alert counts: unread ${al.unread} (= ${unreadRows.length} rows), needs action ${al.needs_action} (= ${actRows.length} rows, strip ${al.open.length})`);
  // round 26, test traffic: hidden from lists, counts and detail pages unless asked for
  const testLeads = (ldT.leads || []).filter((l) => l.test), testSess = (ssT.sessions || []).find((x) => x.test);
  const hidSess = testSess ? await get(`/sessions/${testSess.id}?range=30d`) : null, shownSess = testSess ? await get(`/sessions/${testSess.id}?range=30d&test=1`) : null;
  const cntAll = Object.values(ld.counts || {}).reduce((a, x) => a + x, 0), cntT = Object.values(ldT.counts || {}).reduce((a, x) => a + x, 0);
  check(!(ld.leads || []).some((l) => l.test) && (!testLeads.length || cntT === cntAll + testLeads.length) && (!testSess || (hidSess.error && shownSess.session)), `consistency test traffic: ${testLeads.length} test leads and ${testSess ? 'a' : 'no'} test session hidden by default (list ${(ld.leads || []).filter((l) => l.test).length}, counts ${cntAll} against ${cntT} with test, session detail ${hidSess ? (hidSess.error || 'shown') : '-'})`);
  // round 26, the Analyst: each finding names its period, copied from the input's labels
  const per = Object.values(((bf.latest || {}).input || {}).periods || {}), fnd = (((bf.latest || {}).body || {}).findings || []);
  check(per.length >= 3 && fnd.length >= 1 && fnd.every((x) => per.some((p) => x.text.startsWith(p + ':'))), `consistency Analyst periods: ${fnd.map((x) => `"${x.text.split(':')[0]}"`).join(', ')} from ${per.join(' | ')}`);
  // round 26, one day bucket (Dublin): Overview's last day, Trends' last day and Right now's today
  const ovLast = (ov.series || []).slice(-1)[0] || {}, trLast = (tr.days || []).slice(-1)[0] || {};
  check(eq(ovLast.sessions, trLast.visits) && eq(trLast.visits, pu.today.visits) && local(ovLast.t).day === trLast.day && trLast.day === local(Date.now()).day, `consistency today (${trLast.day}): Overview chart ${ovLast.sessions} visits, Trends ${trLast.visits}, Right now ${pu.today.visits}`);
  // round 26, page views: the total is the page view rows that Top pages counts, plus the Do Not Track totals
  const topSum = (ov.top || []).reduce((a, r) => a + r.views, 0);
  check(eq(k.pageviews, ov.top_total + (k.private_pageviews || 0)) && topSum <= ov.top_total && (ov.top_paths > (ov.top || []).length || eq(topSum, ov.top_total)), `consistency page views: total ${k.pageviews} = ${ov.top_total} on ${ov.top_paths} pages + ${k.private_pageviews || 0} Do Not Track; top ${(ov.top || []).length} sum ${topSum}`);
  // round 26, alert times: a site_down "since" without a date is the alert's own day; digests only in their slot
  const sdBad = A.filter((a) => a.kind === 'site_down' && a.data && a.data.last_pageview && (local(a.data.last_pageview).day === local(a.ts).day) !== /since \d\d:\d\d/.test(a.body || ''));
  const dgBad = A.filter((a) => /^digest_/.test(a.kind) && !(a.data && a.data.manual)).filter((a) => { const c = local(a.ts); return c.hour !== 8 || (a.kind === 'digest_weekly' && c.dow !== 'Mon'); });
  check(!sdBad.length && !dgBad.length, `consistency alert times: site_down "since" dated when not the same day (${sdBad.length} wrong), scheduled digests only at 08:00 and Mondays (${dgBad.length} out of slot, ${A.filter((a) => /^digest_/.test(a.kind) && a.data && a.data.manual).length} marked manual)`);
  // round 26, page version notes: plain language, the statistics only in the tooltip
  const notes = (vr.rows || []).filter((r) => r.test).map((r) => r.test);
  check(notes.length && notes.every((t) => !/p\s*=|z\s*=|0\.05/.test(t.note) && t.stat && /^(Too early: needs about \d+ more visits per page\.|Leaning (better|worse): about \d+ more visits per page to be sure\.|Likely a real difference|No clear difference)/.test(t.note)), `consistency page version notes: ${notes.map((t) => `"${t.note}"`).join(' ')}`);
  // the default time zone
  check((await get('/me')).settings.tz === 'Europe/Dublin', 'consistency: Europe/Dublin is the time zone in Settings');

  // round 28, booked calls: one booked-or-later lead count (metrics.js bookedLeads) on Overview, Funnel, its breakdowns and Spend
  const fb = (fn.total || {}).booked, fbV = (fn.byVariant || []).reduce((a, r) => a + r.booked, 0), fbC = (fn.byCountry || []).reduce((a, r) => a + r.booked, 0);
  const KB = (sp.kill || {}).countries ? sp.kill : (ov.kill || {}), kbAll = (KB.countries || []).reduce((a, c) => a + (c.booked || 0), 0) + (KB.booked_other || 0);
  const ldAllBooked = (ld.leads || []).filter((l) => ['booked', 'held', 'qualified', 'won'].includes(l.status)).length;
  check(eq(k.booked, fb) && eq(fb, fbV) && eq(fb, fbC) && eq(fb, sp.range.booked) && eq(KB.booked_total, ldAllBooked) && eq(kbAll, KB.booked_total), `consistency booked calls (30 days): Overview ${k.booked}, Funnel ${fb} (by page ${fbV}, by country ${fbC}), Spend ${sp.range.booked}; all time: kill rules ${KB.booked_total} = ${kbAll} by country = ${ldAllBooked} lead rows`);
  // round 28, Google Ads leads: Keywords "Leads from ads" = the leads the Leads screen marks Google Ads (same window), with the
  // ones without keyword values counted in
  const inR = (l) => l.ts >= kw.from && l.ts < kw.to, adL = (ld.leads || []).filter((l) => inR(l) && l.ads), untL = adL.filter((l) => !l.ad_kw && !l.ad_cid && !l.ad_agid);
  check(adL.length > 0 && eq(kw.totals.leads, adL.length) && eq(kw.untagged_ad_leads, untL.length), `consistency Google Ads leads (30 days): Keywords ${kw.totals.leads} (${kw.untagged_ad_leads} without keyword) = Leads ${adL.length} (${untL.length} without keyword)`);
  // round 28, the keyword trend: its weeks cover the selected range, so each keyword's sum = its Keywords total
  const kwSum = (k0) => (kw.rows || []).filter((r) => r.kw === k0).reduce((a, r) => a + r.visits, 0);
  const ktBad = (kt.series || []).filter((s) => s.visits.reduce((a, x) => a + x, 0) !== kwSum(s.kw)).map((s) => `${s.kw} ${s.visits.reduce((a, x) => a + x, 0)}/${kwSum(s.kw)}`);
  check((kt.series || []).length > 0 && !ktBad.length && kt.weeks.length === Math.ceil((kw.to - kw.from) / (7 * 864e5)), `consistency keyword trend: ${kt.weeks.length} weeks over the 30-day range, ${(kt.series || []).length} keywords sum to their Keywords totals${ktBad.length ? ` (off: ${ktBad.slice(0, 3).join(', ')})` : ''}`);
  // round 28, deal value: a cleared value is stored and returned empty (shown "Not set"), never 0 (e2e Worker only)
  if (!persist) {
    const L0 = (ld.leads || []).find((l) => l.value == null);
    if (L0) {
      const r = await fetch(`${API}/api/leads/${L0.id}`, { method: 'PATCH', headers: H, body: JSON.stringify({ value: null, notes: L0.notes || '' }) }).then((x) => x.json());
      const back = ((await get('/leads')).leads || []).find((l) => l.id === L0.id) || {};
      check(r.lead && r.lead.value == null && back.value == null, `consistency deal value: saving an empty value keeps it empty (${JSON.stringify(back.value)}), never 0`);
    } else check(false, 'consistency deal value: no lead without a value to test');
  }

  // round 27, alerts from the events: each open alert's figures, recomputed with this script's own SQL over the rule's window
  const HOUR = 36e5, DAY = 864e5, T0 = ' AND test = 0';
  const cnt = (where, from, to, extra = '') => `SELECT COUNT(*) n FROM sessions WHERE started_at >= ${from} AND started_at < ${to}${T0}${extra}${where ? ` AND ${where}` : ''}`;
  const plan = [], noPlan = [];
  // every alert in the list, open or resolved (a resolved one was still raised from its window); spend-based ones only while
  // open, since a spend entry may be edited after the alert
  const checkable = (x) => x.kind !== 'test' && !(x.resolved_at && ['kill_rule', 'spend_cap'].includes(x.kind));
  for (const a of A.filter(checkable)) {
    const t = a.ts, D0 = a.data || {}, add = (q, f) => plan.push({ a, q, f });
    if (a.kind === 'lead') add(`SELECT COUNT(*) n FROM leads WHERE id = '${String(D0.link || '').replace(/^#leads\//, '').replace(/'/g, "''")}' AND test = 0`, (r) => r.n === 1);
    else if (a.kind === 'site_down') add(`SELECT (${cnt(AD, t - 7 * DAY, t)}) ads7, (SELECT COUNT(*) FROM pageviews WHERE ts >= ${t - 3 * HOUR} AND ts < ${t}) pv3`, (r) => r.ads7 === D0.ad_visits_7d && r.pv3 === 0);
    else if (a.kind === 'ad_untagged') add(`SELECT SUM(CASE WHEN gclid + gbraid + wbraid > 0 THEN 1 ELSE 0 END) clicks, SUM(CASE WHEN gclid + gbraid + wbraid > 0 AND NOT ${TAGGED} THEN 1 ELSE 0 END) untagged FROM sessions WHERE started_at >= ${t - DAY} AND started_at < ${t}${T0}`, (r) => r.clicks === D0.clicks_24h && r.untagged === D0.untagged_24h);
    else if (a.kind === 'form_errors' && 'server_24h' in D0) add(`SELECT COUNT(*) n FROM lead_errors WHERE kind = 'server' AND ts >= ${t - DAY} AND ts <= ${t}`, (r) => r.n === D0.server_24h);
    else if (a.kind === 'form_errors' && 'validation_24h' in D0) add(`SELECT COUNT(*) n FROM lead_errors WHERE kind = 'validation' AND ts >= ${t - DAY} AND ts <= ${t}`, (r) => r.n === D0.validation_24h);
    else if (a.kind === 'form_errors' && 'form_starts_48h' in D0) add(`SELECT (SELECT COUNT(*) FROM sessions WHERE started_at >= ${t - 2 * DAY} AND started_at <= ${t}${T0} AND ${has('conversions', 'form_start')}) starts, (SELECT COUNT(*) FROM leads WHERE ts >= ${t - 2 * DAY} AND ts <= ${t}${T0}) leads`, (r) => r.starts === D0.form_starts_48h && r.leads === 0);
    else if (a.kind === 'kill_rule' && 'country' in D0) add(`SELECT ROUND(COALESCE(SUM(cost), 0), 2) cost FROM spend WHERE COALESCE(country, '') = '${String(D0.country || '').replace(/'/g, "''")}'`, (r) => eq(r.cost, Math.round(D0.cost * 100) / 100));
    else if (a.kind === 'kill_rule') add('SELECT ROUND(COALESCE(SUM(cost), 0), 2) cost FROM spend', (r) => eq(r.cost, Math.round(D0.total * 100) / 100));
    else if (a.kind === 'spend_cap' && 'ad_visits_3d' in D0) add(`SELECT (${cnt(AD, t - 3 * DAY, t + 1)}) ads3, (SELECT MAX(day) FROM spend) last`, (r) => r.ads3 === D0.ad_visits_3d && (r.last || null) === (D0.last_spend_day || null));
    else if (a.kind === 'spend_cap') add(`SELECT ROUND(COALESCE(SUM(cost), 0), 2) cost FROM spend WHERE substr(day, 1, 7) = '${local(t).day.slice(0, 7)}'`, (r) => eq(r.cost, Math.round(D0.month_cost * 100) / 100));
    else if (a.kind === 'traffic_spike' || a.kind === 'traffic_drop') add(`SELECT (${cnt(AD, t - HOUR, t)}) h, ${[1, 2, 3, 4, 5, 6, 7].map((i) => `(${cnt(AD, t - i * DAY - HOUR, t - i * DAY)})`).join(' + ')} base`, (r) => r.h === D0.last_hour && eq(r1(r.base / 7), D0.hourly_avg_7d));
    else if (a.kind === 'keyword_waste') { const w = wholeDays(t, 14, 'Europe/Dublin'); for (const k of D0.keywords || []) add(`SELECT COUNT(*) n, SUM(CASE WHEN ${has('conversions', 'form_start')} THEN 1 ELSE 0 END) fs FROM sessions WHERE started_at >= ${w.from} AND started_at < ${w.to}${T0} AND ad_kw = '${String(k.kw).replace(/'/g, "''")}'`, (r) => r.n === k.visits && !r.fs); }
    else if (/^digest_/.test(a.kind) && D0.numbers) { const g = D0.numbers, w = wholeDays(t, g.days || 1, 'Europe/Dublin'); add(`SELECT (${cnt('', w.from, w.to)}) visits, (${cnt(AD, w.from, w.to)}) ads, (SELECT COUNT(*) FROM leads WHERE ts >= ${w.from} AND ts < ${w.to}${T0}) leads`, (r) => r.visits === g.visits && r.ads === g.ad_visits && r.leads === g.leads); }
    else noPlan.push(a.kind);
  }
  const got = plan.length ? d1rows(plan.map((p) => p.q + ';'), persist) : [];
  const wrong = plan.filter((p, i) => !p.f(got[i] || {})).map((p, i) => `${p.a.kind} "${p.a.title}" ${JSON.stringify(got[plan.indexOf(p)])}`);
  check(plan.length > 0 && !wrong.length && !noPlan.length, `consistency alerts from events: ${plan.length} figures of ${A.filter(checkable).length} alerts (${A.filter((x) => !x.resolved_at && x.kind !== 'test').length} open) recomputed from the events${wrong.length ? `; wrong: ${wrong.slice(0, 3).join(' | ')}` : ''}${noPlan.length ? `; no recompute for ${noPlan.join(', ')}` : ''}`);

  // round 27, the Analyst: nothing rests on a 0, and the follow-up counts the leads still marked New
  const bb = (bf.latest || {}).body || {}, items = [...(bb.findings || []), ...(bb.actions || [])];
  const newRows = (ld.leads || []).filter((l) => l.status === 'new'), nNew = (ld.counts || {}).new || 0;
  const oldest = newRows.length ? dayLabel(local(Math.min(...newRows.map((l) => l.ts))).day) : null;
  const fu = (bb.actions || []).filter((x) => /follow up/i.test(x.text));
  const zero = items.filter((x) => Number(String(x.figure).replace(/[,%\s€]/g, '')) === 0 || /(^|\D)0 (leads?|visits?|form starts?|new)\b/.test(x.text));
  const demo = /local demo/.test((bf.latest || {}).model || '');
  check(!zero.length && fu.every((x) => x.metric === 'new_leads' && x.text === `Follow up on the ${nNew} new ${nNew === 1 ? 'lead' : 'leads'}, oldest ${oldest}.`) && (!demo || !nNew || fu.length === 1), `consistency Analyst actions: no zero-count item (${zero.length}), follow-up "${fu.map((x) => x.text).join(' | ')}" = ${nNew} New leads, oldest ${oldest}`);
  // round 27, the test notification's text follows the delivery (the e2e Worker only; the demo keeps its alert list)
  if (!persist) {
    const tt = await post('/alerts/test'), row = ((await get('/alerts')).alerts || []).find((x) => x.id === tt.id) || {};
    const want = !tt.vapid ? /^Not sent: push keys/ : !tt.devices ? /^No device is subscribed yet\.$/ : tt.delivered ? new RegExp(`^Sent to ${tt.delivered} subscribed`) : /^Not delivered/;
    check(want.test(row.body || '') && row.body === tt.text && !A.some((x) => /reach this device/i.test(x.body || '')), `consistency test notification: "${row.body}" (${tt.devices} subscribed, ${tt.delivered} delivered)`);
    sql([`DELETE FROM alerts WHERE id = '${tt.id}';`]);
  }
  return { fails, ov, tr, al };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.env.AC_TEST_PASSWORD) { console.error('Set AC_TEST_PASSWORD'); process.exit(1); }
  const r = await consistencyE2E({});
  console.log(r.fails ? `${r.fails} consistency checks failed` : 'consistency checks pass');
  process.exit(r.fails ? 1 : 0);
}
