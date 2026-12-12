/* First-party analytics for adriancapraru.com (collector: website/analytics-worker). No cookies, no third parties, no deps.
   Runs for every visitor with no click. Before Accept on the consent banner (no choice, or Reject) t.js writes nothing to the
   device and reads only the visitor's own choices (consent, opt-out, admin device flag): every page view is its own
   unlinked record (counts, heatmaps, funnel). After Accept (localStorage ac-consent = granted, set by the banner) a random
   visit id is kept in sessionStorage so page views form one timeline. Do Not Track / GPC: one aggregate page view only.
   Sends: page view, engaged time (visible + active), scroll depth, section attention, clicks (x % of width, y px from the
   top, doc height, target), rage clicks, outbound and CTA clicks, form start, conversions (wraps window.trackConversion,
   which keeps its own behaviour), LCP / CLS / INP. Opt out on a device: ?analytics=off (back on: ?analytics=on). */
(function () {
  var D = document, W = window, N = navigator, L = location, S = D.currentScript, E = S && S.dataset.e;
  if (!E || !N.sendBeacon) return;
  var ls = function (k, v) { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
  var q = new URLSearchParams(L.search), now = function () { return Date.now(); };
  if (q.has('analytics')) ls('ac-noanalytics', q.get('analytics') == 'off' ? '1' : '0');
  if (ls('ac-noanalytics') == '1' || ls('ac-internal') == '1') return;
  var U = E.replace(/\/$/, '') + '/e', path = L.pathname.slice(0, 160), g = (q.get('g') || '').toLowerCase().slice(0, 32);
  var post = function (o) { var b = JSON.stringify(o); if (!N.sendBeacon(U, b)) fetch(U, { method: 'POST', body: b, keepalive: true, mode: 'no-cors' }).catch(function () {}); };
  if (N.globalPrivacyControl || N.doNotTrack == '1' || W.doNotTrack == '1') { post({ t: [{ t: 'apv', p: path, g: g }] }); return; }
  var rid = function () { return Math.random().toString(36).slice(2, 10) + now().toString(36); };
  var cons = function () { return ls('ac-consent') == 'granted'; }, lk = cons(), s = {};
  if (lk) try { s = JSON.parse(sessionStorage.getItem('ac-s')) || {}; } catch (e) {}
  var fresh = !s.id || now() - s.t > 18e5;
  if (fresh) s = { id: rid(), g: g };
  if (g) s.g = g;
  var save = function () { s.t = now(); if (lk) try { sessionStorage.setItem('ac-s', JSON.stringify(s)); } catch (e) {} }; save();
  var de = D.documentElement, vw = de.clientWidth, vc = vw < 768 ? 'm' : vw < 1024 ? 't' : 'd', pv = rid(), Q = [], tm = 0;
  var dh = function () { return Math.max(de.scrollHeight, D.body ? D.body.scrollHeight : 0); };
  var flush = function () { clearTimeout(tm); tm = 0; if (Q.length) { save(); post({ s: s.id, i: pv, c: lk ? 1 : 0, p: path, g: g || s.g || '', vc: vc, wd: N.webdriver ? 1 : 0, t: Q.splice(0, 40) }); } };
  var push = function (o, fast) { Q.push(o); if (fast) flush(); else if (!tm) tm = setTimeout(flush, 4e3); };
  var ref = ''; try { ref = D.referrer ? new URL(D.referrer).host : ''; } catch (e) {}
  // ad attribution read from the landing URL only (no device storage): utm tags, click id present (yes/no, the id itself is
  // sent only with an enquiry) and the Google Ads ValueTrack values campaign id, ad group id, keyword, match type, device,
  // network, plus the campaign's currency (cur)
  push({ t: 'pv', n: fresh ? 1 : 0, r: ref == L.host ? '' : ref, u: ['source', 'medium', 'campaign', 'term', 'content'].map(function (k) { return (q.get('utm_' + k) || '').slice(0, 100); }),
    k: ['gclid', 'gbraid', 'wbraid'].map(function (k) { return q.get(k) ? 1 : 0; }), tst: /^test$/i.test(q.get('gclid') || q.get('utm_source') || '') ? 1 : 0,
    a: ['cid', 'agid', 'kw', 'mt', 'dev', 'net', 'cur'].map(function (k) { return (q.get(k) || '').slice(0, 100); }),
    vw: vw, vh: innerHeight, dh: dh(), lg: (N.language || '').slice(0, 12), tz: (Intl.DateTimeFormat().resolvedOptions().timeZone || '').slice(0, 40) }, 1);

  // consent changes on this page: Accept links this page view to the visit; Reject drops the stored visit id
  var cc = function () { var c = cons(); if (c == lk) return; lk = c; if (c) { save(); push({ t: 'ln' }, 1); } else try { sessionStorage.removeItem('ac-s'); } catch (e) {} };
  D.addEventListener('consent-change', cc); addEventListener('storage', cc);

  // engaged time: visible and an input in the last 30 s; section attention: time a section crosses the middle band
  var act = now(), eng = 0, mx = 0, sa = {}, inView = {};
  ['scroll', 'pointerdown', 'pointermove', 'keydown', 'touchstart', 'wheel'].forEach(function (e) { addEventListener(e, function () { act = now(); }, { passive: true, capture: true }); });
  if (W.IntersectionObserver) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { inView[e.target.id] = e.isIntersecting; }); }, { rootMargin: '-35% 0px -35% 0px' });
    D.querySelectorAll('section[id]').forEach(function (x) { io.observe(x); });
  }
  var depth = function () { var h = dh() - innerHeight, p = h > 0 ? (scrollY / h) * 100 : 100, m = [100, 75, 50, 25].filter(function (x) { return p >= x - 1; })[0] || 0; if (m > mx) push({ t: 'sc', d: mx = m }); };
  var st = 0; addEventListener('scroll', function () { if (!st) st = setTimeout(function () { st = 0; depth(); }, 400); }, { passive: true });
  var beat = function () {
    if (eng >= 1e3) { push({ t: 'hb', ms: eng }); eng = 0; }
    var k = Object.keys(sa); if (k.length) { push({ t: 'sa', a: sa }); sa = {}; }
  };
  var ticks = 0;
  setInterval(function () {
    if (D.visibilityState != 'visible' || now() - act > 3e4) return;
    eng += 1e3; for (var id in inView) if (inView[id]) sa[id] = (sa[id] || 0) + 1e3;
    if (++ticks % 15 == 0) { beat(); flush(); }
  }, 1e3);

  // clicks (heatmap), rage clicks, outbound, CTA
  var lab = function (el) {
    var t = el.tagName.toLowerCase(), c = el.getAttribute('data-cta');
    return (t + (el.id ? '#' + el.id : c ? '[data-cta=' + c + ']' : el.classList[0] ? '.' + el.classList[0] : '') + (el.getAttribute('href') && t == 'a' ? '[' + el.getAttribute('href').slice(0, 40) + ']' : '')).slice(0, 90);
  };
  var rc = [];
  D.addEventListener('click', function (e) {
    var tg = e.target && e.target.closest ? e.target : null; if (!tg) return;
    var el = tg.closest('a,button,input,select,textarea,label,summary,[role=button],[data-cta]') || tg, x = Math.round((e.pageX / de.clientWidth) * 1e3) / 10, y = Math.round(e.pageY), h = dh(), l = lab(el);
    push({ t: 'ck', x: x, y: y, h: h, el: l });
    var tn = now(); rc = rc.filter(function (c) { return tn - c[0] < 800 && Math.abs(c[1] - e.clientX) < 30 && Math.abs(c[2] - e.clientY) < 30; }); rc.push([tn, e.clientX, e.clientY]);
    if (rc.length == 3) push({ t: 'rg', x: x, y: y, h: h, el: l });
    var a = tg.closest('a[href]');
    if (a && (a.protocol == 'mailto:' || (a.host && a.host != L.host))) push({ t: 'ob', el: a.protocol == 'mailto:' ? 'mailto' : a.host }, 1);
    var c = tg.closest('[data-cta],a[href="#book"]'); if (c) push({ t: 'cta', el: c.getAttribute('data-cta') || 'link' });
  }, true);
  var fs = {};
  D.addEventListener('focusin', function (e) { var f = e.target.form; if (f && e.target.type != 'hidden' && !fs[f.id || 'f']) { fs[f.id || 'f'] = 1; push({ t: 'fs', el: f.id || 'form' }, 1); } });

  // conversions: every window.trackConversion(name) call is also recorded here, whatever the consent state of the ad tags
  var cv = {}, wrap = function (fn) {
    if (!fn || fn.__ac) return fn;
    var w = function (name, p) { if (name && !cv[name]) { cv[name] = 1; push({ t: 'cv', n: String(name).slice(0, 40) }, 1); } return fn.apply(this, arguments); };
    w.__ac = 1; return w;
  };
  var cur = wrap(W.trackConversion || function () { return false; });
  try { Object.defineProperty(W, 'trackConversion', { configurable: true, get: function () { return cur; }, set: function (f) { cur = wrap(f); } }); } catch (e) { W.trackConversion = cur; }

  // Core Web Vitals: LCP, CLS (largest session window), INP (slowest interaction), sent once when the page is hidden
  var V = { lcp: 0, cls: 0, inp: 0 }, cs = 0, cf = 0, cl = 0, sent = 0;
  var po = function (type, cb, o) { try { new PerformanceObserver(function (l) { l.getEntries().forEach(cb); }).observe(Object.assign({ type: type, buffered: true }, o)); } catch (e) {} };
  po('largest-contentful-paint', function (e) { V.lcp = Math.round(e.startTime); });
  po('layout-shift', function (e) { if (e.hadRecentInput) return; if (cs && e.startTime - cl < 1e3 && e.startTime - cf < 5e3) cs += e.value; else { cs = e.value; cf = e.startTime; } cl = e.startTime; if (cs > V.cls) V.cls = Math.round(cs * 1e4) / 1e4; });
  po('event', function (e) { if (e.interactionId && e.duration > V.inp) V.inp = Math.round(e.duration); }, { durationThreshold: 40 });
  var hide = function () { depth(); beat(); if (!sent && (V.lcp || V.cls || V.inp)) { sent = 1; push({ t: 'wv', lcp: V.lcp, cls: V.cls, inp: V.inp }); } flush(); };
  D.addEventListener('visibilitychange', function () { if (D.visibilityState == 'hidden') hide(); });
  addEventListener('pagehide', hide);
})();
