// Alerts end to end, fully local (round 24). Called by scripts/e2e-analytics.mjs and runnable alone:
//   AC_TEST_PASSWORD=<local password> node scripts/e2e-alerts.mjs
// Needs the local Worker (wrangler dev on :8787, ALLOW_LOCALHOST=1) and the local D1 with migration 0004.
// Seeds rows that trigger every rule at a fixed instant in the future (so real local data never falls inside the windows),
// runs the hourly cron handler through POST /api/alerts/run?now=..., and checks: each alert row exists with the right
// severity, dedupe (a second run inside 24 hours raises nothing again), auto-resolve (site_down clears once a page view
// arrives and leaves the unread count), quiet hours (a warning at 00:17 Dublin is held, a
// critical one is still pushed), the lead alert (keyword and campaign in the body, a qualified lead is high priority), the
// read and read-all API, and the preferences round trip. The seeded rows are removed afterwards; the alerts it raised are
// moved into the last hours and kept as local demo data for the Alerts centre.
import { execSync } from 'node:child_process';
import { writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const WORKER = join(HERE, '..', 'analytics-worker');
const DAY = 864e5, HOUR = 36e5;
const q = (v) => (v == null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replace(/'/g, "''")}'`);
export const sql = (stmts) => {
  const dir = mkdtempSync(join(tmpdir(), 'ac-alerts-')), f = join(dir, 'x.sql');
  writeFileSync(f, stmts.join('\n'));
  execSync(`npx --no-install wrangler d1 execute ac_site --local --file "${f}"`, { cwd: WORKER, stdio: ['ignore', 'ignore', 'inherit'] });
};
// the next Monday at least 21 days ahead, 14:17 in Dublin (the cron runs at minute 17)
function futureMonday1417(now) {
  const offOf = (ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'Europe/Dublin', hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date(ms)).map((x) => [x.type, x.value])); return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour % 24, +p.minute, +p.second) - Math.floor(ms / 1000) * 1000; };
  let d = new Date(now + 21 * DAY); d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  while (d.getUTCDay() !== 1) d = new Date(d.getTime() + DAY);
  const local = d.getTime() + 14 * HOUR + 17 * 60000;
  return local - offOf(local);
}

export async function alertsE2E({ API = 'http://localhost:8787', PW = process.env.AC_TEST_PASSWORD, ok, origin = 'http://localhost:4399', keepDemo = true, freshAlerts = true } = {}) {
  let fails = 0;
  // round 26: seeded test rows go to a local Worker only, never the live one or the demo on 8790
  if ((!/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(API) || /:8790$/.test(API)) && process.env.AC_ALLOW_REMOTE !== '1') throw new Error(`Refusing to seed alert test rows into ${API}: local Worker only`);
  const check = ok || ((c, m) => { if (c) console.log(`ok   ${m}`); else { fails++; console.log(`FAIL ${m}`); } });
  const login = await (await fetch(API + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: PW }) })).json();
  const H = { authorization: `Bearer ${login.token}`, 'content-type': 'application/json' };
  const call = async (m, p, body) => (await fetch(API + '/api' + p, { method: m, headers: H, body: body ? JSON.stringify(body) : undefined })).json();
  const REAL = Date.now(), NOW = futureMonday1417(REAL);
  // round 26: the local alert table starts empty, so the demo alerts (and every screenshot) come from this run only
  if (keepDemo && freshAlerts) sql(['DELETE FROM alerts;']);
  const tag = `e2ea${REAL.toString(36)}`;
  let n = 0;
  const sess = (ts, o = {}) => `INSERT INTO sessions (id, vh, day, started_at, last_seen, landing, variant, channel, gclid, country, device, pageviews, engaged_ms, max_scroll, conversions, test, linked, ad_cid, ad_agid, ad_kw, ad_mt)
    VALUES (${[`${tag}${(n++).toString(36)}`, 'x', new Date(ts).toISOString().slice(0, 10), ts, ts + 60000, '/automation/', o.v || 'default', 'Google Ads', o.gclid ?? 1, 'IE', 'Desktop', 1, 15000, 50, o.conv || null, 0, 0,
      o.kw === null ? null : '20870000001', o.kw === null ? null : '15590000001', o.kw === null ? null : (o.kw || 'e2e alerts kw'), o.kw === null ? null : 'p'].map(q).join(', ')});`;
  const S = [];
  // ads ran in the last 7 days; no page view in the last 3 hours (site_down)
  for (let i = 0; i < 2; i++) S.push(sess(NOW - 2 * DAY - i * HOUR));
  // 10 ad clicks in 24 hours, 3 of them without keyword values (ad_untagged), and 3 form starts in 48 hours with no lead
  for (let i = 0; i < 10; i++) S.push(sess(NOW - 5 * HOUR - i * 60000, { kw: i < 3 ? null : undefined, conv: i < 3 ? 'form_start' : null }));
  // 8 ad visits in the last hour against none at this hour before (traffic_spike)
  for (let i = 0; i < 8; i++) S.push(sess(NOW - 30 * 60000 + i * 1000, { kw: 'e2e spike kw' }));
  // a keyword with 26 ad visits and no form start in 14 days (keyword_waste)
  for (let i = 0; i < 26; i++) S.push(sess(NOW - 3 * DAY - i * 7 * HOUR, { kw: 'e2e waste kw' }));
  // the base for the traffic_drop check 4 days later: 5 ad visits in that clock hour on each of the 7 days before it
  const NOW_D = NOW + 4 * DAY;
  for (let d = 1; d <= 7; d++) for (let i = 0; i < 5; i++) S.push(sess(NOW_D - d * DAY - 50 * 60000 + i * 60000, { kw: 'e2e drop kw' }));
  // lead endpoint failures: 1 server error, 3 validation errors (form_errors)
  S.push(`INSERT INTO lead_errors (ts, kind) VALUES (${NOW - 2 * HOUR}, 'server');`);
  for (let i = 0; i < 3; i++) S.push(`INSERT INTO lead_errors (ts, kind) VALUES (${NOW - 3 * HOUR - i * 60000}, 'validation');`);
  // EUR 650 entered yesterday for a test country with no booked call: country kill rule and the monthly cap (spend_cap)
  const yday = new Date(NOW - DAY).toISOString().slice(0, 10);
  S.push(`INSERT OR REPLACE INTO spend (day, campaign, country, cost, clicks, impressions, updated_at) VALUES (${q(yday)}, 'e2e-alerts', 'ZZ', 650, 200, 4000, ${REAL});`);
  const prefs0 = (await call('GET', '/alerts/prefs')).prefs;
  await call('PUT', '/alerts/prefs', { kinds: {}, quiet: { on: true, from: '22:00', to: '07:30', tz: 'Europe/Dublin' } });
  sql(S);

  try {
    // 1. every rule at Monday 14:17 Dublin (daily and weekly parts forced, as at 08:17)
    const r1 = (await call('POST', `/alerts/run?now=${NOW}&daily=1&weekly=1&nopush=1`)).raised || [];
    const by = (k) => r1.filter((a) => a.kind === k);
    const want = [['site_down', 'critical'], ['ad_untagged', 'warning'], ['form_errors', 'critical'], ['kill_rule', 'critical'], ['spend_cap', 'critical'], ['traffic_spike', 'info'], ['keyword_waste', 'warning'], ['digest_daily', 'info'], ['digest_weekly', 'info']];
    for (const [k, sev] of want) check(by(k).some((a) => a.severity === sev), `alerts: ${k} raised as ${sev} (${by(k).map((a) => `${a.severity} "${a.title}"`).join('; ') || 'none'})`);
    check(by('form_errors').length >= 3, `alerts: form_errors covers server errors, validation errors and starts without submits (${by('form_errors').length} raised)`);
    check(by('kill_rule').some((a) => /ZZ/.test(a.title)), 'alerts: kill_rule names the country over its cap');
    // 2. dedupe: the same run again, and one an hour later, raise none of those again
    const r2 = (await call('POST', `/alerts/run?now=${NOW}&daily=1&weekly=1&nopush=1`)).raised || [];
    check(r2.length === 0, `alerts dedupe: an identical second run raises nothing (${r2.map((a) => a.kind).join(', ') || 'none'})`);
    const r3 = (await call('POST', `/alerts/run?now=${NOW + HOUR}&nopush=1`)).raised || [];
    check(!r3.some((a) => ['site_down', 'ad_untagged', 'kill_rule', 'spend_cap'].includes(a.kind)), `alerts dedupe: an hour later the same alerts stay quiet (${r3.map((a) => a.kind).join(', ') || 'none'})`);
    // 2b. auto-resolve (round 25): a page view arrives, the next run resolves site_down; a resolved alert leaves the unread
    // count and Needs attention (the list's open rows), and its row keeps resolved_at
    const A0 = await call('GET', '/alerts?days=90');
    const sd0 = (A0.alerts || []).find((a) => a.kind === 'site_down' && a.ts >= NOW - HOUR);
    sql([`INSERT INTO pageviews (id, sid, ts, path) VALUES ('${tag}pv', '${tag}0', ${NOW + 2 * HOUR - 60000}, '/automation/');`]);
    await call('POST', `/alerts/run?now=${NOW + 2 * HOUR}&nopush=1`);
    const A1 = await call('GET', '/alerts?days=90');
    const sd1 = (A1.alerts || []).find((a) => sd0 && a.id === sd0.id) || {};
    const open1 = (A1.alerts || []).filter((a) => !a.read_at && !a.resolved_at);
    check(sd0 && !sd0.resolved_at && sd1.resolved_at === NOW + 2 * HOUR, `alerts auto-resolve: site_down resolved once a page view arrives (resolved_at ${sd1.resolved_at ? new Date(sd1.resolved_at).toISOString() : 'not set'})`);
    check(A1.unread === open1.length && !A1.open.some((a) => a.id === sd1.id) && A0.open.some((a) => sd0 && a.id === sd0.id), `alerts auto-resolve: unread ${A0.unread} to ${A1.unread} (= ${open1.length} open rows), site_down out of Needs attention`);
    // 2c. schedules (round 26): without the forcing flags the digests fire only in their slot (daily 08:17, weekly Monday
    // 08:17 Dublin); a forced run is marked as run manually. Probed on days past every other check (no dedupe overlap).
    const HOUR0 = (d0, h) => d0 + (h - 14) * HOUR; // NOW is a Monday 14:17 Dublin (UTC+0 in winter; the offset cancels out)
    const MON = NOW + 14 * DAY, SAT = MON - 2 * DAY, TUE = MON + DAY;
    const dg = async (t, q = '') => ((await call('POST', `/alerts/run?now=${t}&nopush=1${q}`)).raised || []).filter((a) => /^digest_/.test(a.kind)).map((a) => a.kind).sort().join(',') || 'none';
    const sched = { sat1039: await dg(HOUR0(SAT, 10) + 22 * 60000), sat0817: await dg(HOUR0(SAT, 8)), mon0817: await dg(HOUR0(MON, 8)), tue0917: await dg(HOUR0(TUE, 9)), tue0817: await dg(HOUR0(TUE, 8)) };
    check(sched.sat1039 === 'none' && sched.sat0817 === 'digest_daily' && sched.mon0817 === 'digest_daily,digest_weekly' && sched.tue0917 === 'none' && sched.tue0817 === 'digest_daily', `alerts schedule: Sat 10:39 ${sched.sat1039}, Sat 08:17 ${sched.sat0817}, Mon 08:17 ${sched.mon0817}, Tue 09:17 ${sched.tue0917}, Tue 08:17 ${sched.tue0817}`);
    const AS = await call('GET', '/alerts?days=90');
    const dScheduled = (AS.alerts || []).filter((a) => /^digest_/.test(a.kind) && a.ts >= SAT - DAY), dForced = (AS.alerts || []).filter((a) => /^digest_/.test(a.kind) && a.ts >= NOW - HOUR && a.ts <= NOW + HOUR);
    check(dScheduled.length >= 4 && dScheduled.every((a) => !a.data.manual) && dForced.length >= 2 && dForced.every((a) => a.data.manual === true), `alerts schedule: scheduled digests not marked manual (${dScheduled.length}), forced ones marked "run manually" (${dForced.length})`);
    // 3. quiet hours: 00:17 Dublin the next day, a warning is held, a critical alert still goes out
    const NOW_Q = NOW + 10 * HOUR;
    const rq = (await call('POST', `/alerts/run?now=${NOW_Q}&nopush=1`)).raised || [];
    const qw = rq.find((a) => a.kind === 'ad_untagged'), qc = rq.find((a) => a.severity === 'critical');
    check(qw && qw.wanted === false, `alerts quiet hours: the ad_untagged warning at 00:17 is not pushed (${qw ? `wanted ${qw.wanted}` : 'not raised'})`);
    check(qc && qc.wanted === true, `alerts quiet hours: a critical alert at 00:17 is still pushed (${qc ? `${qc.kind} wanted ${qc.wanted}` : 'none raised'})`);
    // a kind switched off is stored but never pushed
    await call('PUT', '/alerts/prefs', { kinds: { traffic_drop: false }, quiet: { on: true, from: '22:00', to: '07:30', tz: 'Europe/Dublin' } });
    // 4. traffic_drop four days later at 14:17: 0 ad visits in the hour against 5 or more on average
    const rd = (await call('POST', `/alerts/run?now=${NOW_D}&nopush=1`)).raised || [];
    const dr = rd.find((a) => a.kind === 'traffic_drop');
    check(dr && dr.severity === 'warning', `alerts: traffic_drop raised (${dr ? dr.title : 'none'})`);
    check(dr && dr.wanted === false, `alerts prefs: traffic_drop switched off is stored, not pushed (${dr ? `wanted ${dr.wanted}` : 'none'})`);
    const pr = (await call('GET', '/alerts/prefs')).prefs;
    check(pr.kinds.traffic_drop === false && pr.kinds.lead === true && pr.quiet.from === '22:00', 'alerts prefs: the preferences round trip through the API');
    // 5. the lead alert: keyword and campaign in the body; a qualified lead is high priority
    const lr = await (await fetch(API + '/lead', { method: 'POST', headers: { 'content-type': 'application/json', origin }, body: JSON.stringify({ name: 'Alert Check', email: `ops@${tag}-practice.ie`, site: `${tag}-practice.ie`, team: '5 to 20', task: 'Chase missing receipts from clients every week', variant: 'accountants', ad: { kw: 'e2e lead kw', cid: '20870000009', utm_campaign: 'IE_Search_Automation' } }) })).json();
    await new Promise((r) => setTimeout(r, 600));
    const L = await call('GET', '/alerts?days=1');
    const la = (L.alerts || []).find((a) => a.kind === 'lead' && a.data && a.data.lead === lr.id);
    check(lr.ok && la && la.severity === 'high' && /e2e lead kw/.test(la.body) && /IE_Search_Automation/.test(la.body), `alerts: lead alert with keyword and campaign, high priority when qualified (${la ? `${la.severity}: ${la.body}` : 'missing'})`);
    // 6. the list API: unread count, open critical and warning first, read one, read all
    const A = await call('GET', '/alerts?days=90');
    check(A.unread > 0 && A.open.length > 0 && A.open[0].severity === 'critical', `alerts API: ${A.unread} unread, ${A.open.length} open, the first open one is ${A.open[0] && A.open[0].severity}`);
    if (la) { const rr = await call('POST', '/alerts/read', { ids: [la.id] }); check(rr.ok && rr.unread === A.unread - 1, `alerts API: mark one read (${A.unread} to ${rr.unread})`); }
    // the test notification is stored even without a subscribed device
    const tn = await call('POST', '/alerts/test');
    check(tn.ok && tn.id, `alerts API: test notification stored (devices ${tn.devices}, delivered ${tn.delivered})`);
    if (la) await call('DELETE', `/leads/${lr.id}`);
    if (la) sql([`DELETE FROM alerts WHERE id = ${q(la.id)};`]);
    return { fails, raisedIds: [...r1, ...rq, ...rd].map((a) => a.id), NOW };
  } finally {
    // remove the seeded rows and every alert they raised
    sql([`DELETE FROM sessions WHERE id LIKE '${tag}%';`, `DELETE FROM pageviews WHERE id LIKE '${tag}%';`, `DELETE FROM spend WHERE campaign = 'e2e-alerts';`, `DELETE FROM lead_errors WHERE ts > ${REAL + DAY};`,
      // round 27: every alert raised at the test times rests on the seeded test rows just removed, so none is kept; the demo
      // alerts are only what the real rules find in the remaining events right now (below)
      `DELETE FROM alerts WHERE ts > ${REAL + DAY};`, `UPDATE alerts SET resolved_at = NULL WHERE resolved_at > ${REAL};`]);
    // plus what the rules find in the seeded data right now (digests and keyword review forced, no push)
    if (keepDemo) await call('POST', '/alerts/run?daily=1&weekly=1&nopush=1');
    await call('PUT', '/alerts/prefs', prefs0);
  }
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (!process.env.AC_TEST_PASSWORD) { console.error('Set AC_TEST_PASSWORD'); process.exit(1); }
  const r = await alertsE2E({ keepDemo: !process.argv.includes('--no-demo') });
  console.log(r.fails ? `${r.fails} alert checks failed` : 'alert checks pass');
  process.exit(r.fails ? 1 : 0);
}
