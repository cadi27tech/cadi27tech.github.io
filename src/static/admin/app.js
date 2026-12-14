/* Site admin PWA for adriancapraru.com: reads the ac-site-api Worker (window.AC_API from /admin/config.js).
   No framework, no CDN. Everything visitors or leads typed is escaped before it reaches the DOM. ASCII hyphen only. */
(() => {
  const API = String(window.AC_API || '').replace(/\/$/, '');
  const d = document, w = window;
  const $ = (s, el = d) => el.querySelector(s);
  const $$ = (s, el = d) => Array.from(el.querySelectorAll(s));
  const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch (e) {} } };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- formatting ---------- */
  const NF = new Intl.NumberFormat('en-GB'), NF1 = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 1 }), NP = new Intl.NumberFormat('en-GB', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  const EUR = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 2, minimumFractionDigits: 2 });
  const n = (v) => (v == null ? '-' : NF.format(Math.round(v)));
  const pct = (a, b) => (b ? NP.format((a / b) * 100) + '%' : '-');
  const pl = (x, one, many) => `${n(x)} ${Math.round(x) === 1 ? one : many || one + 's'}`;
  const EUR0 = new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 });
  const eur0 = (v) => eur(v); // one money format everywhere (round 26): €4,800 for whole euros, €72.69 otherwise
  const eur = (v) => { if (v == null || !isFinite(v)) return '-'; const c = Math.round(v * 100) / 100; return (Number.isInteger(c) && Math.abs(c) >= 100 ? EUR0 : EUR).format(c); }; // round 28: €8.00, €4,800
  const dur = (ms) => { if (!ms) return '0s'; const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`; };
  let REGION = null; try { REGION = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
  const cname = (cc) => { if (!cc || cc === '--') return 'Unknown'; try { return REGION ? REGION.of(cc) : cc; } catch (e) { return cc; } };
  const TZ = () => (state.settings && state.settings.tz) || 'Europe/Dublin';
  // date fields: the browser draws them in its own order; the day as text is shown only where that order is month first
  const DAY_FIRST = (() => { try { return new Intl.DateTimeFormat(navigator.language, { day: 'numeric', month: 'numeric' }).formatToParts(new Date(2026, 0, 15)).find((x) => x.type !== 'literal').type === 'day'; } catch (e) { return true; } })();
  if (DAY_FIRST) document.documentElement.classList.add('day-first');
  const dt = (ms, o) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ() }, o)).format(new Date(ms));
  // round 27: one date format in every text, "3 Dec 2026"; dax is the short form for chart axes only
  const dday = (ms) => dt(ms, { day: 'numeric', month: 'short', year: 'numeric' }), dax = (ms) => dt(ms, { day: 'numeric', month: 'short' }), dtime = (ms) => dt(ms, { hour: '2-digit', minute: '2-digit' });
  const dfull = (ms) => `${dt(ms, { weekday: 'short' })} ${dday(ms)}, ${dtime(ms)}`;
  const when = (ms) => { const a = Date.now() - ms; if (a < 6e4) return 'just now'; if (a < 36e5) return `${Math.floor(a / 6e4)} min ago`; if (a < 864e5 && dday(ms) === dday(Date.now())) return `today ${dtime(ms)}`; return `${dday(ms)}, ${dtime(ms)}`; };
  const isoDay = (d) => { const t = Date.parse(d + 'T12:00:00Z'); return isNaN(t) ? d : dt(t, { day: 'numeric', month: 'short', year: 'numeric' }); };
  // readable names for clicked elements; the raw selector stays as the second line
  const TGT = { header: 'Header button', hero: 'Hero button', sticky: 'Sticky phone button', calculator: 'Calculator button', proof: 'Proof button' };
  const ctaName = (k) => TGT[k] || `${String(k || '?').replace(/[-_]/g, ' ').replace(/^./, (m) => m.toUpperCase())} button`;
  const target = (t) => {
    const x = String(t || ''), c = x.match(/data-cta=([\w-]+)/), href = (x.match(/\[([#/][^\]]*)\]$/) || [])[1];
    const name = c ? ctaName(c[1]) : /au-sb/.test(x) ? 'Calculator step' : /au-chip/.test(x) ? 'Team size option' : /^summary/.test(x) ? 'FAQ question'
      : /^a\.mark/.test(x) ? 'Logo' : /^input#f-|^textarea#f-/.test(x) ? `Form field, ${x.split('#f-')[1]}` : /^input#c-/.test(x) ? 'Calculator field' : /^(input|textarea|select)/.test(x) ? 'Form field'
      : /^button/.test(x) ? 'Button' : /^a/.test(x) ? 'Link' : /^label/.test(x) ? 'Label' : 'Page area';
    return `${esc(name)}${href ? ` <span class="muted">to ${esc(href)}</span>` : ''}<small class="sel">${esc(x)}</small>`;
  };
  const AREA = { 'au-tk': 'example run card', 'au-ticket': 'example run card', 'au-calc': 'calculator', calc: 'calculator', 'au-res': 'calculator result', 'au-op': 'operations block', 'au-fit': 'fit check', 'au-bom': 'cost breakdown', 'au-form': 'form', 'au-book': 'booking block', 'au-quotes': 'quotes', 'au-press': 'press block', 'au-video': 'video', 'au-sticky': 'sticky bar', 'au-end': 'closing block', 'au-why': 'why block', 'au-turn': 'turnaround block', 'au-steps': 'steps', 'au-consent': 'consent banner' };
  const targetName = (t) => {
    const x = String(t || ''), tok = x.split(/[.#\[\s>]/)[1] || '', nm = AREA[tok] || AREA[tok.split('-').slice(0, 2).join('-')];
    return target(t).replace(/<small class="sel">.*?<\/small>/, '') + (/^(div|span|p|section|h\d)\b/.test(x) && !/data-cta/.test(x) && tok ? (nm ? ` <span class="muted">in the ${esc(nm)}</span>` : ` <span class="muted mono">${esc(tok)}</span>`) : '');
  };
  const CONV = { calculator_used: 'Used calculator', form_start: 'Started form', form_submit: 'Submitted form', qualified_form_submit: 'Passed form check', booking_confirmed: 'Booked call', cta_click: 'Clicked CTA', scroll_75: 'Scrolled 75%' };
  const CONV_ORDER = Object.keys(CONV);
  const convName = (x) => CONV[x] || String(x || '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  // card stamp: what the card counts, the range on phones, and when the data was read ("Updated 4 Dec, 20:59")
  const sheetLine = (no, what, rng = true) => `<span class="tb">${esc(what)}${rng ? `<span class="tb-s"> · ${({ today: 'today', '7d': '7d', '30d': '30d', '90d': '90d' })[state.range]}</span>` : ''}<span class="tb-n"> · Updated ${dday(Date.now())}, ${dtime(Date.now())}</span></span>`;
  const prior = () => ({ today: 'yesterday', '7d': 'prior 7 days', '30d': 'prior 30 days', '90d': 'prior 90 days' }[state.range] || 'before');
  // round 27: a change in a rate reads in points (+1.2 pts), never as a percentage of a percentage
  const dpts = (a, b, short) => { if (a == null || b == null || !isFinite(a) || !isFinite(b) || !b) return '<span class="chg">no earlier data</span>'; const x = Math.round((a - b) * 1000) / 1000; if (!x) return `<span class="chg">same as ${short ? 'before' : prior()}</span>`; return `<span class="chg"><span class="${x > 0 ? 'up ar-u' : 'dn ar-d'}" data-pts>${pp(x)}</span>${short ? '' : ` vs ${prior()}`}</span>`; };
  const delta = (a, b, inv) => {
    // round 28: the same rule on every tile, a prior figure (or denominator) of 0 means there is nothing to compare with
    if (!b) return '<span>no earlier data</span>';
    const up = a >= b;
    if (a === b) return `<span>same as ${prior()}</span>`;
    const p = ((a - b) / b) * 100;
    if (p >= 300) return `<span class="${inv ? 'dn' : 'up'} ar-u" title="${n(b)} in the ${esc(prior())} period">+${n(a - b)}</span> vs ${prior()}`;
    return `<span class="${(up ? !inv : inv) ? 'up' : 'dn'} ${up ? 'ar-u' : 'ar-d'}">${up ? '+' : ''}${NF.format(Math.round(p))}%</span> vs ${prior()}`;
  };

  /* ---------- icons (lucide geometry, 1.5 stroke) ---------- */
  const IC = {
    overview: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    acquisition: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    keywords: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/><path d="M8 11h6"/>',
    funnel: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
    map: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>',
    heatmaps: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="10" cy="9" r="2"/><circle cx="14" cy="15" r="2.5"/>',
    engagement: '<path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/>',
    sessions: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    leads: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    spend: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3 3 0 1 0 0 5"/><path d="M8 11h5"/><path d="M8 13h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    alerts: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    trends: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    audience: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20a6.5 6.5 0 0 1 13 0"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7"/><path d="M18 14.2a6.5 6.5 0 0 1 3.5 5.8"/>',
    content: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8"/><path d="M8 12h8"/><path d="M8 16h5"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    chev: '<path d="m9 18 6-6-6-6"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
    vault: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M12 7v2M12 15v2M7 12h2M15 12h2"/>',
    lab: '<path d="M9 3h6"/><path d="M10 3v5.4L5.2 17a2 2 0 0 0 1.7 3h10.2a2 2 0 0 0 1.7-3L14 8.4V3"/><path d="M8 14h8"/>',
    rooms: '<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8"/><path d="M12 18v3"/><path d="m10 9 5 2.5-5 2.5z"/>',
    dossier: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M8 13h8"/><path d="M8 17h5"/>',
  };
  const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;
  const MARK = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#0B2A5C"/><g transform="translate(8 8)" fill="none" stroke="#E9EEF5" stroke-width="3" stroke-linecap="square"><path d="M36.7 12.3A18 18 0 1 0 36.7 37.7"/><path d="M38.7 14.7A18 18 0 0 1 38.7 35.3" stroke="#9CC3FF" stroke-width="1.2" stroke-dasharray="2 2.5"/><circle cx="24" cy="12" r="2.5"/><path d="M24 9.5V4M22.9 14.2L11.3 37.7M25.1 14.2L36.7 37.7M15.6 29h16.8"/><circle cx="36.7" cy="37.7" r="3.6" fill="#FF8A2A" stroke="none"/></g></svg>';

  const SCREENS = [
    ['vault', 'Engineering Vault', 'Portfolio & Demos'], ['lab', 'Live Control Lab', 'Portfolio & Demos'], ['rooms', 'Call Decks', 'Portfolio & Demos'], ['dossier', 'Full Dossier', 'Portfolio & Demos'],
    ['overview', 'Overview', 'Monitor'], ['alerts', 'Alerts', 'Monitor'], ['trends', 'Trends', 'Monitor'], ['acquisition', 'Acquisition', 'Monitor'], ['keywords', 'Keywords', 'Monitor'], ['funnel', 'Funnel', 'Monitor'], ['map', 'Map', 'Monitor'],
    ['content', 'Content', 'Behaviour'], ['audience', 'Audience', 'Behaviour'], ['heatmaps', 'Heatmaps', 'Behaviour'], ['engagement', 'Engagement', 'Behaviour'], ['sessions', 'Sessions', 'Behaviour'],
    ['leads', 'Leads', 'Pipeline'], ['spend', 'Spend', 'Pipeline'],
  ];
  const TABS = ['vault', 'lab', 'overview', 'leads'];
  const TAB_LABEL = { vault: 'Vault', lab: 'Live Lab' };
  const TITLE = Object.fromEntries(SCREENS.map((s) => [s[0], s[1]]).concat([['settings', 'Settings']]));
  const NO_RANGE = new Set(['leads', 'settings', 'alerts', 'vault', 'lab', 'rooms', 'dossier']);
  const IS_LOCAL = location.hostname === 'localhost' || location.hostname === '127.0.0.1';

  const state = { range: LS.get('ac-admin-range') || '7d', test: LS.get('ac-admin-test') === '1', token: LS.get('ac-admin-token'), exp: +LS.get('ac-admin-exp') || 0, live: null, settings: null, metric: 'sessions', cache: {} };

  /* ---------- API ---------- */
  const tq = (p) => (state.test ? p + (p.includes('?') ? '&' : '?') + 'test=1' : p);
  const authed = () => state.token && state.exp > Date.now() + 30000;
  async function call(path, opt = {}) {
    const q = opt.noRange ? '' : `${path.includes('?') ? '&' : '?'}range=${state.range}${state.test ? '&test=1' : ''}`;
    const url = API + '/api' + path + q, get = !opt.method || opt.method === 'GET';
    let r;
    // offline: GET screens fall back to the last loaded copy, with a "data from" note
    try { r = await fetch(url, { method: opt.method || 'GET', headers: Object.assign({ authorization: `Bearer ${state.token}` }, opt.body ? { 'content-type': 'application/json' } : {}), body: opt.body ? JSON.stringify(opt.body) : undefined }); }
    catch (e) { if (get && !opt.raw) { const c = await cacheGet(url); if (c) { offlineNote(c.at); return c.j; } } throw new Error(navigator.onLine === false ? 'Offline, and this screen was not loaded before' : 'No connection to the API'); }
    if (r.status === 401) { signOut(true); throw new Error('Signed out'); }
    if (opt.raw) { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || `HTTP ${r.status}`);
    if (get) { cachePut(url, j); offlineNote(null); }
    return j;
  }
  async function download(path, name) {
    try {
      const r = await call(path, { raw: true, noRange: true });
      const url = URL.createObjectURL(await r.blob()), a = d.createElement('a');
      a.href = url; a.download = name; d.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 4000);
      toast(`${name} saved`);
    } catch (e) { toast(e.message); }
  }
  function toast(msg) {
    if ($('.sheet')) return;
    // detail screens (#leads/<id>, #sessions/<id>) keep Save near the bottom: the toast shows at the top there
    const t = d.createElement('div'); t.className = /^#[\w-]+\/./.test(location.hash) ? 'toast top' : 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; d.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  /* ---------- sign in ---------- */
  function login(msg) {
    d.title = 'Sign in - Site admin';
    $('#app').innerHTML = `<main class="login"><form class="card bp" novalidate>
      <span class="tb">Sheet 00 · Site admin · adriancapraru.com</span>
      <div class="mk">${MARK}</div>
      <div><h1>Site admin</h1><p>Engineering Vault, live sandboxes, visitors and leads for adriancapraru.com</p></div>
      <div class="f"><label class="vh" for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" placeholder="Password…" required></div>
      <p class="err" role="alert">${esc(msg || '')}</p>
      <button class="btn pri" type="submit">Sign in</button>
      ${IS_LOCAL ? '<button class="btn local-preview-btn" type="button" data-local-vault>Open Vault &amp; Live Lab (Localhost Preview)</button>' : ''}
      <p class="foot">${API ? 'Session lasts 12 hours on this device' : 'No API address set: build the site with analytics.endpoint in src/content.mjs'}</p>
    </form></main>`;
    $('#app').removeAttribute('aria-busy');
    const f = $('form'), pw = $('#pw'), err = $('.err');
    const locBtn = $('[data-local-vault]', f);
    if (locBtn) locBtn.addEventListener('click', () => {
      state.token = 'local-preview'; state.exp = Date.now() + 12 * 3600000;
      if (!location.hash) history.replaceState(null, '', '#vault');
      boot();
    });
    pw.focus();
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!pw.value) { err.textContent = 'Enter the password.'; return; }
      const b = $('button', f); b.disabled = true; b.textContent = 'Signing in';
      try {
        const r = await fetch(API + '/api/login', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ password: pw.value }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok || !j.token) throw new Error(j.error || 'Sign-in failed.');
        state.token = j.token; state.exp = j.exp; LS.set('ac-admin-token', j.token); LS.set('ac-admin-exp', String(j.exp));
        LS.set('ac-internal', '1'); // this device's own visits to the site are not counted
        boot();
      } catch (x) { err.textContent = x.message; b.disabled = false; b.textContent = 'Sign in'; pw.select(); }
    });
  }
  function signOut(expired) {
    state.token = null; LS.set('ac-admin-token', null); LS.set('ac-admin-exp', null);
    try { if (w.caches) caches.delete(DATA_CACHE); if (navigator.clearAppBadge) navigator.clearAppBadge(); } catch (e) {}
    login(expired ? 'The session ended. Sign in again.' : '');
  }

  /* ---------- shell ---------- */
  function shell() {
    const groups = {};
    SCREENS.forEach(([k, l, g]) => { (groups[g] = groups[g] || []).push([k, l]); });
    $('#app').innerHTML = `<div class="shell">
      <aside class="side" aria-label="Sections">
        <a class="brand" href="#overview">${MARK}<span><b>Site admin</b><span>adriancapraru.com</span></span></a>
        ${Object.entries(groups).map(([g, items]) => `<nav class="nav-g" aria-label="${g}"><p>${g}</p>${items.map(([k, l]) => `<a href="#${k}" data-nav="${k}">${icon(k)}<span>${l}</span>${k === 'leads' ? '<span class="n" data-new-count></span>' : k === 'alerts' ? '<span class="n n-al" data-unread></span>' : ''}</a>`).join('')}</nav>`).join('')}
        <div class="side-foot"><a href="#settings" data-nav="settings">${icon('settings')}<span>Settings</span></a><button type="button" data-signout>${icon('out')}<span>Sign out</span></button></div>
      </aside>
      <div class="main">
        <header class="top"><div class="top-row"><a class="back" href="#overview" data-back hidden aria-label="Back">${icon('back')}</a><h1 id="title">Overview</h1><button type="button" class="safe-pill" data-safe-toggle aria-pressed="true" title="Hide internal operator notes during client screen shares"><span class="dot" aria-hidden="true"></span><span data-safe-lbl>Client-safe: ON</span></button><button type="button" class="safe-pill present-pill" data-present-toggle aria-pressed="false" title="Presentation mode: hide the analytics sections, alerts and the visitor count for a screen share"><span class="dot" aria-hidden="true"></span><span data-present-lbl>Present</span></button><a class="live" href="#overview" aria-label="Visitors on the site now"><span class="lamp"></span><span data-live>-</span></a><a class="bell" href="#alerts" data-bell aria-label="Alerts">${icon('alerts')}<span class="badge-n" data-unread></span></a></div>
          <div class="seg" role="group" aria-label="Date range" data-range>${[['today', 'Today'], ['7d', '7 days'], ['30d', '30 days'], ['90d', '90 days']].map(([k, l]) => `<button type="button" data-r="${k}" aria-pressed="${state.range === k}">${l}</button>`).join('')}</div>
        </header>
        <p class="offline" data-offline role="status" hidden></p>
        <div class="ptr" data-ptr aria-hidden="true"><i></i></div>
        <main id="view" class="view" tabindex="-1"></main>
      </div>
      <nav class="tabs" aria-label="Sections">${TABS.map((k) => `<a href="#${k}" data-nav="${k}"><span class="ti">${icon(k)}${k === 'leads' ? '<span class="badge-n" data-new-count></span>' : k === 'alerts' ? '<span class="badge-n" data-unread></span>' : ''}</span><span>${TAB_LABEL[k] || TITLE[k]}</span></a>`).join('')}<button type="button" data-more aria-haspopup="dialog">${icon('more')}<span>More</span></button></nav>
    </div>`;
    $('[data-range]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      state.range = b.dataset.r; LS.set('ac-admin-range', state.range);
      $$('[data-r]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      route();
    });
    $('[data-signout]').addEventListener('click', () => signOut());
    $('[data-more]').addEventListener('click', moreSheet);
    const sBtn = $('[data-safe-toggle]');
    if (sBtn) sBtn.addEventListener('click', () => { if (w.AC_TOGGLE_CLIENT_SAFE) w.AC_TOGGLE_CLIENT_SAFE(); });
    const pBtn = $('[data-present-toggle]');
    if (pBtn) pBtn.addEventListener('click', () => { if (w.AC_TOGGLE_PRESENT) w.AC_TOGGLE_PRESENT(); });
  }
  function moreSheet() {
    $$('.toast').forEach((t) => t.remove());
    const bg = d.createElement('div'); bg.className = 'sheet-bg';
    const sh = d.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', 'All sections');
    const cur = (location.hash.slice(1).split('/')[0]) || 'overview';
    sh.innerHTML = `<h2>More</h2><ul class="menu">${SCREENS.filter(([k]) => !TABS.includes(k)).concat([['settings', 'Settings']]).map(([k, l]) => `<li><a href="#${k}"${k === cur ? ' aria-current="page"' : ''}>${icon(k)}<span>${l}</span></a></li>`).join('')}<li class="sep"><a href="#" data-so>${icon('out')}<span>Sign out</span></a></li></ul>`;
    const close = () => { bg.remove(); sh.remove(); d.removeEventListener('keydown', key); $('[data-more]').focus(); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    bg.addEventListener('click', close); sh.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; if (a.dataset.so !== undefined) { e.preventDefault(); close(); signOut(); return; } close(); });
    d.addEventListener('keydown', key);
    d.body.append(bg, sh); $('a', sh).focus();
  }
  function setLive(n) {
    if ($('.live.off')) return;
    state.live = n;
    const el = $('[data-live]'); if (!el) return;
    const prev = +String(el.textContent).replace(/\D/g, '') || 0;
    el.textContent = n == null ? '-' : `${n} live`;
    if (n > prev && !reduce) { const lp = $('.live .lamp'); lp.classList.remove('ping'); void lp.offsetWidth; lp.classList.add('ping'); }
    $('.live .lamp').classList.toggle('on', n > 0);
  }

  /* ---------- router ---------- */
  let timer = 0, token = 0;
  function route() {
    clearInterval(timer);
    const [k, id] = (location.hash.slice(1) || 'overview').split('/');
    // a toast still showing moves to the top on a detail screen, so it never sits over Save
    $$('.toast').forEach((t) => t.classList.toggle('top', !!id));
    const key = TITLE[k] ? k : 'overview';
    $$('[data-nav]').forEach((a) => (a.dataset.nav === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    const tabKey = TABS.includes(key) ? key : null;
    const more = $('[data-more]'); if (more) { if (tabKey) more.removeAttribute('aria-current'); else more.setAttribute('aria-current', 'page'); }
    $('#title').textContent = TITLE[key];
    d.title = `${TITLE[key]} - Site admin`;
    $('[data-range]').hidden = NO_RANGE.has(key) || !!id;
    const bk = $('[data-back]'); bk.hidden = !id; bk.setAttribute('href', `#${key}`); bk.setAttribute('aria-label', `Back to ${TITLE[key]}`);
    const v = $('#view');
    w.scrollTo(0, 0);
    v.innerHTML = '<div class="skel" aria-hidden="true"></div><div class="skel" aria-hidden="true"></div>';
    v.setAttribute('aria-busy', 'true');
    const my = ++token;
    const run = VIEWS[key];
    Promise.resolve(run(v, id, () => my === token)).catch((e) => { if (my === token && e.message !== 'Signed out') v.innerHTML = `<div class="err-box">Could not load this screen: ${esc(e.message)}</div>`; })
      .finally(() => { if (my === token) v.removeAttribute('aria-busy'); });
  }

  /* ---------- charts ---------- */
  function lineChart(el, pts, opt = {}) {
    let first = true;
    const draw = () => {
      const W = Math.max(280, el.clientWidth), H = opt.h || (matchMedia('(min-width: 1024px)').matches ? 320 : 220), P = { l: 36, r: 8, t: 12, b: 28 };
      const max = Math.max(1, ...pts.map((p) => p.v)), nice = niceMax(max);
      const x = (i) => P.l + (pts.length < 2 ? (W - P.l - P.r) / 2 : (i * (W - P.l - P.r)) / (pts.length - 1));
      const y = (v) => H - P.b - (v / nice) * (H - P.t - P.b);
      const ticks = [0, nice / 2, nice];
      const part = opt.partial && pts.length > 2, full = part ? pts.slice(0, -1) : pts;
      const path = monotone(full.map((p, i) => [x(i), y(p.v)]));
      const last = pts.length - 1, tail = part ? `<path class="line part" d="M${x(last - 1)},${y(pts[last - 1].v)}L${x(last)},${y(pts[last].v)}"/><circle class="part-dot" cx="${x(last)}" cy="${y(pts[last].v)}" r="3"/>` : '';
      const every = Math.ceil(pts.length / Math.max(2, Math.floor((W - P.l) / 64)));
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(opt.label || 'Trend')}">
        <defs><linearGradient id="ac-fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9CC3FF" stop-opacity=".16"/><stop offset="1" stop-color="#9CC3FF" stop-opacity="0"/></linearGradient></defs>
        ${ticks.map((t) => `<line class="grid-l" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text class="axis" x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${n(t)}</text>`).join('')}
        ${pts.map((p, i) => (i % every === 0 || i === pts.length - 1) && !(i !== pts.length - 1 && pts.length - 1 - i < every) ? `<text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(opt.xl(p.t))}</text>` : '').join('')}
        <path class="area" d="${path}L${x(full.length - 1)},${H - P.b}L${x(0)},${H - P.b}Z"/>
        <path class="line${first && !reduce ? ' draw' : ''}" pathLength="1" d="${path}"/>${tail}
        ${(opt.marks || []).map((m) => { const i = pts.findIndex((p) => p.t === m.t); return i < 0 || !m.n ? '' : `<rect class="lead" x="${(x(i) - 1).toFixed(1)}" y="${H - P.b - 8 - Math.min(6, (m.n - 1) * 3)}" width="2" height="${8 + Math.min(6, (m.n - 1) * 3)}" rx="1"/>`; }).join('')}
        <line class="cross" x1="0" x2="0" y1="${P.t}" y2="${H - P.b}" visibility="hidden"/><circle class="dot" r="4" visibility="hidden"/>
      </svg><div class="tip" hidden></div>`;
      const svg = $('svg', el), cross = $('.cross', el), dot = $('.dot', el), tip = $('.tip', el);
      const at = (cx) => { const r = svg.getBoundingClientRect(), px = ((cx - r.left) / r.width) * W; let i = Math.round(((px - P.l) / (W - P.l - P.r)) * (pts.length - 1)); return Math.max(0, Math.min(pts.length - 1, i)); };
      const show = (i) => {
        const p = pts[i], cx = x(i), r = svg.getBoundingClientRect(), s = r.width / W;
        cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
        dot.setAttribute('cx', cx); dot.setAttribute('cy', y(p.v)); dot.setAttribute('visibility', 'visible');
        tip.hidden = false; tip.style.left = `${cx * s}px`; tip.style.top = `${y(p.v) * s}px`;
        tip.innerHTML = `${esc(opt.tl(p.t))}${opt.partial && i === pts.length - 1 ? ` (${esc(opt.partial)})` : ''}<br><b>${n(p.v)}</b> ${esc(opt.unit || '')}${opt.marks ? `<br>${(opt.marks.find((m) => m.t === p.t) || {}).n || 0} leads` : ''}`;
      };
      const hide = () => { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); tip.hidden = true; };
      svg.addEventListener('pointermove', (e) => show(at(e.clientX)));
      svg.addEventListener('pointerdown', (e) => show(at(e.clientX)));
      svg.addEventListener('pointerleave', hide);
      const ln = $('.line.draw', el); if (ln) ln.addEventListener('animationend', () => ln.classList.remove('draw'), { once: true });
      first = false;
    };
    draw();
    observeWidth(el, draw);
  }
  const tween = (root) => {
    if (reduce) return;
    $$('.kpi .v, .money .mc b', root).forEach((el) => {
      const t = el.textContent, m = t.match(/^([^\d]*)([\d,]+)(\.\d+)?(.*)$/); if (!m) return;
      const end = parseFloat((m[2] + (m[3] || '')).replace(/,/g, '')), dec = m[3] ? m[3].length - 1 : 0, t0 = performance.now();
      const fmt = new Intl.NumberFormat('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const step = (now) => { const k = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - k, 3); el.textContent = k < 1 ? m[1] + fmt.format(end * e) + m[4] : t; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
  };
  // monotone cubic (Fritsch-Carlson): smooth, never overshoots the data
  const monotone = (P2) => {
    const k = P2.length; if (k < 3) return P2.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
    const dx = [], s2 = [], m = [];
    for (let i = 0; i < k - 1; i++) { dx[i] = P2[i + 1][0] - P2[i][0]; s2[i] = (P2[i + 1][1] - P2[i][1]) / dx[i]; }
    m[0] = s2[0]; m[k - 1] = s2[k - 2];
    for (let i = 1; i < k - 1; i++) m[i] = s2[i - 1] * s2[i] <= 0 ? 0 : (3 * (dx[i - 1] + dx[i])) / ((2 * dx[i] + dx[i - 1]) / s2[i - 1] + (dx[i] + 2 * dx[i - 1]) / s2[i]);
    let d2 = `M${P2[0][0].toFixed(1)},${P2[0][1].toFixed(1)}`;
    for (let i = 0; i < k - 1; i++) { const h = dx[i] / 3; d2 += `C${(P2[i][0] + h).toFixed(1)},${(P2[i][1] + m[i] * h).toFixed(1)} ${(P2[i + 1][0] - h).toFixed(1)},${(P2[i + 1][1] - m[i + 1] * h).toFixed(1)} ${P2[i + 1][0].toFixed(1)},${P2[i + 1][1].toFixed(1)}`; }
    return d2;
  };
  const niceMax = (v) => { if (v <= 4) return 4; v *= 1.08; const p = Math.pow(10, Math.floor(Math.log10(v))), m = v / p; return ([1, 1.2, 1.6, 2, 3, 4, 5, 6, 8, 10].find((x) => x >= m) || 10) * p; };
  const spark = (vals) => {
    if (!vals.length) return '';
    const max = Math.max(1, ...vals), W = 100, H = 24;
    return `<svg class="spark" viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" aria-hidden="true"><path d="${vals.map((v, i) => `${i ? 'L' : 'M'}${((i * W) / Math.max(1, vals.length - 1)).toFixed(1)},${(H - 2 - (v / max) * (H - 4)).toFixed(1)}`).join('')}"/></svg>`;
  };
  function observeWidth(el, fn) {
    if (!w.ResizeObserver) return;
    let last = el.clientWidth, t = 0;
    const ro = new ResizeObserver(() => { if (!el.isConnected) { ro.disconnect(); return; } if (Math.abs(el.clientWidth - last) > 8) { last = el.clientWidth; clearTimeout(t); t = setTimeout(fn, 120); } });
    ro.observe(el);
  }
  const rank = (rows, opt) => {
    if (!rows.length) return `<p class="empty">${esc(opt.empty || 'No data in this period')}</p>`;
    const max = Math.max(1, ...rows.map(opt.v));
    const lim = opt.limit || 6, hot = opt.dist ? rows.reduce((b, r, i) => (opt.v(r) > opt.v(rows[b]) ? i : b), 0) : 0;
    return `<ul class="rank${opt.nobar ? ' nb' : ''}">${rows.map((r, i) => `<li${i >= lim ? ' hidden' : ''}><span class="k">${opt.k(r)}</span><span class="v">${opt.vl ? opt.vl(r) : n(opt.v(r))}</span>${opt.nobar ? '' : `<span class="bar"><i class="${opt.warn ? 'warn' : i !== hot && !opt.allAccent ? 'mut' : ''}" style="width:${((opt.v(r) / max) * 100).toFixed(1)}%"></i></span>`}</li>`).join('')}</ul>${rows.length > lim ? `<button class="linkish more-l" type="button" data-rank-more>Show all ${n(rows.length)}</button>` : ''}`;
  };
  const CH = ['#9CC3FF', '#6597D8', '#3A72B6', '#8EA3C2', '#5E6E86', '#3B4A60'];
  const shareBar = (rows, o = {}) => {
    if (!rows.length) return '<p class="empty">No visits in this period</p>';
    const tot = rows.reduce((a, r) => a + r.sessions, 0) || 1, top = rows.slice(0, 6), C = o.colors || CH, v2 = o.v2 || ((r) => pl(r.leads, 'lead'));
    return `<div class="share" role="img" aria-label="${esc(o.label || 'Share of sessions by channel')}">${top.map((r, i) => (r.sessions ? `<i style="flex:${r.sessions};background:${C[i]}"></i>` : '')).join('')}</div>
      <ul class="share-l">${top.map((r, i) => `<li><span class="sw" style="background:${C[i]}"></span><span class="k">${esc(r.k || 'Unknown')}</span><span class="v num">${pct(r.sessions, tot)}</span><span class="v2">${v2(r)}</span></li>`).join('')}</ul>`;
  };
  const spendBars = (rows, R) => {
    const by = {}; rows.forEach((r) => { if (!R || (r.day >= R.from_day && r.day <= R.to_day)) by[r.day] = (by[r.day] || 0) + (+r.cost || 0); });
    // every day of the range, days without an entry at zero, so the average is per calendar day of the range
    if (R) for (let t = Date.parse(R.from_day + 'T12:00:00Z'); t <= Date.parse(R.to_day + 'T12:00:00Z'); t += 864e5) { const k2 = new Date(t).toISOString().slice(0, 10); if (!(k2 in by)) by[k2] = 0; }
    const days = Object.keys(by).sort().slice(R ? 0 : -30); if (days.length < 2) return '';
    const mx = Math.max(...days.map((d0) => by[d0])) || 1, W = 300, H = 56, bw = W / days.length, dd = (x) => dday(Date.parse(x + 'T12:00:00Z'));
    return `<div class="sbars" data-sbars-sum="${Math.round(days.reduce((a, d0) => a + by[d0], 0) * 100) / 100}"><div class="sb-h"><span>Spend per day, ${R ? esc(rangeLabel()) : 'last 30 entered days'}</span><span class="num">avg ${eur0(days.reduce((a, d0) => a + by[d0], 0) / days.length)} · top ${eur0(mx)}</span></div><svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none" role="img" aria-label="Spend per day over ${days.length} days, highest ${eur0(mx)}">${days.map((d0, i) => { const h = Math.max(1, (by[d0] / mx) * (H - 2)); return `<rect x="${(i * bw + 1).toFixed(1)}" y="${(H - h).toFixed(1)}" width="${Math.max(1, bw - 2).toFixed(1)}" height="${h.toFixed(1)}"><title>${dd(d0)}: ${eur(by[d0])}</title></rect>`; }).join('')}${(() => { const av = days.reduce((a, d0) => a + by[d0], 0) / days.length, y0 = (H - (av / mx) * (H - 2)).toFixed(1); return `<line x1="0" x2="${W}" y1="${y0}" y2="${y0}" class="avg"/>`; })()}</svg><div class="sb-x"><span>${dd(days[0])}</span><span>${dd(days[days.length - 1])}</span></div></div>`;
  };
  const card = (h, body, meta = '', cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${h}</h2>${meta ? (meta.startsWith('<span class="tb"') ? meta : `<span class="mono">${meta}</span>`) : ''}</div>${body}</section>`;
  const rangeLabel = () => ({ today: 'today', '7d': 'last 7 days', '30d': 'last 30 days', '90d': 'last 90 days' }[state.range]);

  /* ---------- views ---------- */
  const VIEWS = {};

  VIEWS.overview = async (v, _, alive) => {
    const [D, A, P, B, T] = await Promise.all([call('/overview'), refreshAlerts(), call('/pulse', { noRange: true }).catch(() => null), call('/briefing', { noRange: true }).catch(() => null), call('/trends').catch(() => null)]);
    if (!alive()) return;
    setLive(D.live.visitors);
    const td = T ? (state.range === 'today' ? T.days : T.days.filter((x) => !x.lead_in)) : [];
    const k = D.kpi, p = D.prev;
    if (!['visitors', 'leads', 'sessions'].includes(state.metric)) state.metric = 'sessions';
    const tile = (key, label, val, a, b, extra, inv, sp) => `<${key ? `button type="button" data-metric="${key}" aria-pressed="${state.metric === key}"` : 'div'} class="kpi"><span class="l">${label}${key ? `<svg class="ico sw-ico" viewBox="0 0 24 24" aria-hidden="true">${IC.overview}</svg>` : ''}</span><span class="v">${val}</span><span class="d">${/rate/i.test(label) ? dpts(a, b) : delta(a, b, inv)}</span>${extra ? `<span class="x">${extra}</span>` : ''}${sp && sp.length > 1 ? spark(sp) : ''}</${key ? 'button' : 'div'}>`;
    const more = [
      ['Visitors, unique per day', n(k.visitors), delta(k.visitors, p.visitors), 'visitors'], ['Page views', `<span data-pv-total>${n(k.pageviews)}</span>`, delta(k.pageviews, p.pageviews)],
      ['Visits with consent', pct(k.linked, k.sessions), `${n(k.linked)} of ${n(k.sessions)}`],
      ['Engaged time', dur(k.engaged_avg), `${pct(k.engaged, k.sessions)} engaged visits`], 
      ['Passed form check', n(k.qualified_leads), `${pct(k.qualified_leads, k.leads)} of leads`], [`Ad spend, ${rangeLabel()}`, eur0(k.cost), delta(k.cost, p.cost, true)],
    ];
    const K = D.kill || { countries: [] }, pauses = K.countries.filter((c) => c.pause);
    const alarms = (K.stop ? [`<b>Stop all campaigns.</b> ${esc(K.stop_reason)}.`] : []).concat(pauses.map((c) => `<b>Pause ${esc(c.country ? cname(c.country) : 'the untagged spend')}.</b> ${eur(c.cost)} spent, all time, with no qualified booked call.`));
    v.innerHTML = `
      ${attention(A)}
      <a class="money" href="#spend" aria-label="Ad money and results, ${rangeLabel()}">
        <span class="mc"><span class="l">Cost per lead</span><b class="num">${eur(k.cpl)}</b><span class="s">${pl(k.leads, 'lead')} · ${eur0(k.cost)} spent, ${rangeLabel()}</span></span>
        <span class="mc"><span class="l">Cost per booked call</span><b class="num">${eur(k.cpq)}</b><span class="s">${n(k.booked)} booked or client, ${rangeLabel()}</span></span>
        <span class="verdict${alarms.length ? ' bad' : ''}">${alarms.length ? `<span class="lamp on"></span><span>${alarms[0]}${alarms.length > 1 ? ` And ${n(alarms.length - 1)} more.` : ''}</span>` : `<span class="ok-dot"></span><span>Within kill rules · stop-all ${eur(K.total || 0)} of ${eur(K.total_cap || 0)}, all time</span>`}<span class="go">Spend${icon('chev')}</span></span>
      </a>
      <div class="kpis">
        ${tile('sessions', 'Visits', n(k.sessions), k.sessions, p.sessions, '', false, D.series.map((s) => s.sessions))}
        ${tile('leads', 'Leads', n(k.leads), k.leads, p.leads, `${n(k.qualified_leads)} passed form check`, false, D.series.map((s) => s.leads))}
        ${tile('', 'Lead rate', pct(k.leads, k.sessions), k.lead_rate, p.lead_rate, `<span data-lr>${n(k.leads)} of ${pl(k.sessions, 'visit')}</span>`, false, td.map((x) => (x.visits ? x.leads / x.visits : 0)))}
        ${tile('', 'Ad visits', n(k.ads_clicks), k.ads_clicks, p.ads_clicks, 'click id or keyword', false, td.map((x) => x.ad))}
      </div>
      ${P ? pulseCard(P) : ''}
      <section class="card bp"><div class="card-h"><h2 data-ch-title></h2>${sheetLine('01', D.unit === 'hour' ? 'by hour' : 'by day')}</div><div class="chart" data-chart></div><div class="legend"><span><i></i><span data-ch-unit></span></span><span data-ch-leads><i class="o"></i>ticks: days with leads</span><span data-ch-part hidden><i class="dash"></i>today so far</span></div></section>
      ${analyst(B)}
      <div class="grid g2">
        ${card('More numbers', `<ul class="rank plain">${more.map(([l, val, d2, key]) => `<li><span class="k">${key ? `<button type="button" class="mbtn" data-metric="${key}" aria-pressed="${state.metric === key}">${l}<svg class="ico sw-ico" viewBox="0 0 24 24" aria-hidden="true">${IC.overview}</svg></button>` : l}</span><span class="v">${val}<small>${d2}</small></span></li>`).join('')}</ul>`, rangeLabel())}
        ${card('Top pages', rank(D.top, { k: (r) => esc(r.path), v: (r) => r.views, vl: (r) => `${n(r.views)}<small>${dur(r.engaged)}</small>` }) + `<p class="note" data-top-total="${D.top_total || 0}">${pl(D.top_total || 0, 'page view')} on ${pl(D.top_paths || 0, 'page')}${D.top_paths > D.top.length ? `, top ${D.top.length} shown` : ''}${k.private_pageviews ? `, plus ${n(k.private_pageviews)} counted as totals only` : ''}.</p>`, 'page views, time per view')}
      </div>
      ${k.private_pageviews ? `<p class="note">${pl(k.private_pageviews, 'page view')} from browsers with Do Not Track or Global Privacy Control, counted as totals only.</p>` : ''}`;
    const xl = (t) => (D.unit === 'hour' ? dt(t, { hour: '2-digit' }) : dax(t));
    const tl = (t) => (D.unit === 'hour' ? `${dt(t, { weekday: 'short' })} ${dtime(t)}` : `${dt(t, { weekday: 'short' })} ${dday(t)}`);
    const draw = () => {
      const m = state.metric;
      $('[data-ch-title]', v).textContent = { visitors: 'Visitors', sessions: 'Visits', leads: 'Leads' }[m];
      $('[data-ch-unit]', v).textContent = m === 'sessions' ? 'visits' : m;
      $('[data-ch-leads]', v).hidden = m === 'leads';
      // the last bucket is today (or this hour) so far: drawn dashed and labelled, never read as a drop
      const partial = D.series.length > 1 && D.to >= Date.now() - 120000;
      const pe = $('[data-ch-part]', v); pe.hidden = !partial; pe.lastChild.textContent = D.unit === 'hour' ? 'this hour so far' : 'today so far';
      lineChart($('[data-chart]', v), D.series.map((s) => ({ t: s.t, v: s[m] })), { xl, tl, unit: m === 'sessions' ? 'visits' : m, label: `${m === 'sessions' ? 'visits' : m} ${rangeLabel()}`, partial: partial ? (D.unit === 'hour' ? 'this hour so far' : 'today so far') : '', marks: m === 'leads' ? null : D.series.map((s) => ({ t: s.t, n: s.leads })) });
    };
    draw();
    tween(v);
    $$('[data-metric]', v).forEach((b) => b.addEventListener('click', () => { state.metric = b.dataset.metric; $$('[data-metric]', v).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.metric === state.metric))); draw(); }));
    const br = $('[data-brief-run]', v); if (br) br.addEventListener('click', async () => { br.disabled = true; try { const r = await call('/briefing/run', { method: 'POST', noRange: true }); toast(r.ok ? 'Briefing ready' : r.error || 'The reply was rejected'); route(); } catch (x) { toast(x.message); br.disabled = false; } });
    // live: every 30 seconds, the visitors in the last 5 minutes and today against last week
    timer = setInterval(async () => { try { const L = await call('/pulse', { noRange: true }); if (!alive()) return; setLive(L.live.visitors); const pc = $('.pulse', v); if (pc) pc.outerHTML = pulseCard(L); } catch (e) {} }, 30000);
  };

  const fRow = (r) => [r.visits, r.scroll75, r.calculator, r.form_start, r.form_submit, r.qualified, r.booked];
  const STEP_L = ['Landing visits', 'Scrolled 75%', 'Calculator used', 'Form started', 'Form submitted', 'Passed form check', 'Call booked'];
  const tint = (a, b) => { const f = b ? a / b : 0; return `background:rgba(156,195,255,${(0.06 + f * 0.34).toFixed(2)})`; };
  const funnelMatrix = (rows, keyFmt) => {
    if (!rows.length) return '<p class="empty">No visits to the landing page in this period</p>';
    const C = rows.map(fRow), main = [0, 4, 5, 6];
    return `<div class="tbl-wrap mx-wrap"><table class="mx"><thead><tr><th>Step</th>${rows.map((r) => `<th class="n">${keyFmt(r.key)}</th>`).join('')}</tr></thead><tbody>${STEP_L.map((l, i) => {
      const best = i ? C.reduce((b, c, j) => (c[0] && c[i] / c[0] > (C[b][i] / (C[b][0] || 1)) ? j : b), 0) : -1;
      return `<tr${main.includes(i) ? '' : ' hidden'}><th scope="row">${l}</th>${C.map((c, j) => `<td class="n${j === best && c[i] ? ' best' : ''}">${n(c[i])}${i ? `<small>${pct(c[i], c[0])}</small>` : ''}</td>`).join('')}</tr>`;
    }).join('')}</tbody></table></div><button class="linkish more-l" type="button" data-rows-more>All steps</button>`;
  };
  const funnelTable = (rows, keyL, keyFmt) => rows.length ? `<div class="tbl-wrap"><table class="stack cols3"><thead><tr><th>${keyL}</th>${STEP_L.map((s, i) => `<th class="n">${s}${i ? '<small class="basis">% of landing visits</small>' : '<small class="basis">visits</small>'}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => {
    const c = fRow(r);
    return `<tr><td class="head">${keyFmt(r.key)}</td>${c.map((x, i) => `<td class="n" data-l="${STEP_L[i]}"><span class="cell" style="${i ? tint(x, c[0]) : ''}">${n(x)}${i ? `<small class="muted">${pct(x, c[0])}</small>` : ''}</span></td>`).join('')}</tr>`;
  }).join('')}</tbody></table></div>` : '<p class="empty">No visits to the landing page in this period</p>';

  VIEWS.acquisition = async (v, _, alive) => {
    const D = await call('/acquisition');
    if (!alive()) return;
    const a = D.ads || {};
    v.innerHTML = `
      <div class="grid g-main stretch">
        ${card('Channels', shareBar(D.channels), sheetLine('05', 'sessions, leads'), 'bp')}
        <section class="card"><div class="card-h"><h2>Google Ads clicks</h2><span class="mono">click id on landing</span></div>
          <div class="stats s4"><div class="stat"><div class="l">All</div><div class="v">${n(a.clicks || 0)}</div><div class="id">any id</div></div><div class="stat"><div class="l">Web</div><div class="v">${n(a.gclid || 0)}</div><div class="id">gclid</div></div><div class="stat"><div class="l">iOS app</div><div class="v">${n(a.gbraid || 0)}</div><div class="id">gbraid</div></div><div class="stat"><div class="l">iOS web</div><div class="v">${n(a.wbraid || 0)}</div><div class="id">wbraid</div></div></div>
          <p class="note">Visits that arrived with a Google click id. The Google Ads channel is larger because it also counts links tagged google / cpc without one. Variants (?g=) are on <a class="ulink" href="#funnel">Funnel</a>.</p></section>
      </div>
      ${card('Campaigns', D.campaigns.length ? `<div class="tbl-wrap"><table class="stack cols4"><thead><tr><th>Campaign</th><th class="n">Sessions</th><th class="n">Leads</th><th class="n">Cost</th><th class="n">Per lead</th></tr></thead><tbody>${D.campaigns.map((r, i) => `<tr${i >= 8 && !state.campAll ? ' hidden' : ''}><td class="head">${esc(r.campaign)}</td><td class="n" data-l="Sessions">${n(r.sessions)}</td><td class="n" data-l="Leads">${n(r.leads)}</td><td class="n" data-l="Cost">${eur(r.cost)}</td><td class="n" data-l="Per lead">${eur(r.cpl)}</td></tr>`).join('')}</tbody></table></div>${D.campaigns.length > 8 && !state.campAll ? `<p style="margin:12px 0 0"><button class="linkish more-l" type="button" data-camp-all>Show all ${n(D.campaigns.length)}</button></p>` : ''}` : '<p class="empty">No tagged campaign visits in this period</p>', 'cost from the Spend screen')}
      ${card('Keywords', (D.terms || []).length ? `<ul class="kwl m-show">${D.terms.map((r) => `<li${r.qualified ? '' : ' class="zero"'}><span class="k">${esc(r.k)}</span><span class="r num">${pct(r.qualified, r.sessions)}</span><span class="m">${pl(r.sessions, 'session')} · ${n(r.qualified)} passed</span></li>`).join('')}</ul><div class="tbl-wrap d-show"><table class="kw"><thead><tr><th>Keyword</th><th class="n">Sessions</th><th class="n">Passed</th><th class="n">Rate</th></tr></thead><tbody>${D.terms.map((r, i) => `<tr${i >= 6 ? ' hidden' : ''}${r.qualified ? '' : ' class="zero"'}><td class="head">${esc(r.k)}</td><td class="n" data-l="Sessions">${n(r.sessions)}</td><td class="n" data-l="Passed">${n(r.qualified)}</td><td class="n" data-l="Rate">${pct(r.qualified, r.sessions)}</td></tr>`).join('')}</tbody></table></div>${D.terms.length > 6 ? `<button class="linkish more-l d-show" type="button" data-rows-more>Show all ${n(D.terms.length)}</button>` : ''}` : '<p class="empty">No keyword data in this period</p>', 'sessions, passed, pass rate')}
      <div class="grid g2">
        ${card('Source and medium', rank(D.sources, { k: (r) => r.source === '(none)' ? 'Untagged <small>no utm_source</small>' : `${esc(r.source)}<small>${esc(r.medium === '(none)' ? 'no medium' : r.medium)}</small>`, v: (r) => r.sessions, vl: (r) => `${n(r.sessions)}<small>${n(r.qualified)} passed</small>`, mut: true }), 'sessions, passed form check')}
        ${card('Referring sites', rank(D.referrers, { k: (r) => esc(r.k), v: (r) => r.sessions, mut: true, empty: 'No referrers in this period' }), 'domain only')}
      </div>`;
    const ca = $('[data-camp-all]', v); if (ca) ca.addEventListener('click', () => { state.campAll = true; route(); });
  };

  // Keywords: campaign, ad group, keyword and match type from the ad's ValueTrack values in the landing URL (no Google cookies),
  // with visits, engaged visits, form starts, leads and lead rate; filter by page version (?g=) and by dates
  const MT = { e: 'Exact', p: 'Phrase', b: 'Broad' };
  VIEWS.keywords = async (v, _, alive) => {
    const ks = state.kw || (state.kw = { variant: '', from: '', to: '', all: false });
    const q = new URLSearchParams();
    if (ks.variant) q.set('variant', ks.variant);
    const custom = !!(ks.from && ks.to && ks.from <= ks.to);
    if (custom) { q.set('from', ks.from); q.set('to', ks.to); }
    const D = await call(`/keywords?${q}`, custom ? { noRange: true } : {});
    if (!alive()) return;
    const t = D.totals, rows = D.rows, lim = 12;
    const kwc = (r) => (r.kw ? esc(r.kw) : '<span class="muted">no keyword</span>');
    // names first: the campaign name and the ad group's page version; the raw ids move to the hover title (and the phone details)
    // phones: each row is one card, and the whole card (match, campaign, the three figures) is the tap target that opens the details
    const camp = (r) => `<span class="kw-v"${r.cid ? ` title="Campaign id ${esc(r.cid)}"` : ''}>${r.campaign ? esc(r.campaign) : r.cid ? `Campaign ${esc(r.cid)}` : '<span class="muted">none</span>'}</span>`;
    const pageCell = (r) => `<span class="kw-v"${r.agid ? ` title="Ad group id ${esc(r.agid)}"` : ''}>${r.page ? `?g=${esc(r.page)}` : r.agid ? `Ad group ${esc(r.agid)}` : '<span class="muted">none</span>'}</span>`;
    // under 5 visits a rate says little: muted, with a marker (inline, so every row keeps one height)
    const rate = (r) => (r.lead_rate == null ? '-' : r.visits < 5 ? `<span class="kw-v kw-low" title="Under 5 visits: a low sample">${pct(r.leads, r.visits)}<small>low</small></span>` : pct(r.leads, r.visits));
    // grouped by keyword: a header row per keyword (with its totals), then one row per campaign, page and match type;
    // groups by their leads (then visits), rows inside a group the same way
    const groups = new Map();
    for (const r of rows) { const g = groups.get(r.kw) || { kw: r.kw, leads: 0, visits: 0, rows: [] }; g.leads += r.leads; g.visits += r.visits; g.rows.push(r); groups.set(r.kw, g); }
    const gList = [...groups.values()].sort((a, b) => b.leads - a.leads || b.visits - a.visits);
    // the first 12 rows, finished to the end of the last group shown
    let shownN = 0; const shown = [];
    for (const g of gList) { if (!ks.all && shownN >= lim) break; shown.push(g); shownN += g.rows.length; }
    const kwRow = (r) => `<tr class="kw-r${r.leads ? '' : ' zero'}">
      <td class="kw-d" data-l="Campaign">${camp(r)}</td><td class="kw-d" data-l="Ad group">${pageCell(r)}</td><td class="kw-d kw-mt" data-l="Match">${esc(MT[r.mt] || r.mt || '-')}</td>
      <td class="n kw-d" data-l="Visits">${n(r.visits)}</td><td class="n kw-d" data-l="Engaged">${n(r.engaged)}</td><td class="n kw-d" data-l="Form starts">${n(r.form_starts)}</td>
      <td class="n kw-d" data-l="Leads">${n(r.leads)}${r.qualified ? `<small title="Passed the fit checks">${n(r.qualified)} passed</small>` : ''}</td><td class="n kw-d" data-l="Lead rate">${rate(r)}</td>
      <td class="kw-x"><details class="kw-det"><summary><span class="kw-st"><span class="vh">${kwc(r)}: </span>${esc(MT[r.mt] || r.mt || '-')}<span class="kw-sub">, ${r.campaign ? esc(r.campaign) : 'no campaign'}</span></span><span class="kw-sf"><span><b>${n(r.leads)}</b><i>${r.leads === 1 ? 'lead' : 'leads'}</i></span><span class="${r.visits < 5 ? 'kw-lowt' : ''}"><b>${r.lead_rate == null ? '-' : pct(r.leads, r.visits)}</b><i>${r.visits < 5 ? 'low sample' : 'rate'}</i></span><span><b>${n(r.visits)}</b><i>${r.visits === 1 ? 'visit' : 'visits'}</i></span></span></summary><dl class="kw-dl">
        <dt>Campaign</dt><dd>${r.campaign ? esc(r.campaign) : '-'}</dd><dt>Campaign id</dt><dd class="muted">${esc(r.cid || '-')}</dd>
        <dt>Ad group page</dt><dd>${r.page ? `?g=${esc(r.page)}` : '-'}</dd><dt>Ad group id</dt><dd class="muted">${esc(r.agid || '-')}</dd>
        <dt>Match</dt><dd>${esc(MT[r.mt] || r.mt || '-')}</dd><dt>Engaged</dt><dd>${n(r.engaged)}</dd><dt>Form starts</dt><dd>${n(r.form_starts)}</dd>
        <dt>Passed the checks</dt><dd>${n(r.qualified)}</dd>${r.visits < 5 ? '<dt>Sample</dt><dd>low, under 5 visits</dd>' : ''}
      </dl></details></td></tr>`;
    const kwGroup = (g) => `<tr class="kw-g"><th colspan="8" scope="rowgroup"><span class="kw-gk">${kwc(g)}</span><span class="kw-gs">${pl(g.rows.length, 'ad group row')}, ${pl(g.leads, 'lead')}, ${pl(g.visits, 'visit')}</span></th></tr>${g.rows.sort((a, b) => b.leads - a.leads || b.visits - a.visits).map(kwRow).join('')}`;
    // the date fields show the period on screen: the custom dates, or the active range (today, 7, 30, 90 days) in the admin time zone
    const ymd = (ms) => dt(ms, { year: 'numeric', month: '2-digit', day: '2-digit' }).split('/').reverse().join('-');
    const today = ymd(Date.now());
    const fromV = custom ? ks.from : ymd(D.from), toV = custom ? ks.to : ymd(D.to);
    const kpi = (l, val, sub) => `<div class="kw-k"><span class="l">${l}</span><span class="v">${val}</span>${sub ? `<span class="s">${sub}</span>` : ''}</div>`;
    const share = (a, b) => (b && a ? `${pct(a, b)} of visits` : '');
    v.innerHTML = `
      <section class="card kw-panel">
        ${D.untagged_ad_visits ? `<p class="kw-warn"><span class="dot" aria-hidden="true"></span><span>${pl(D.untagged_ad_visits, 'ad click visit')} arrived without keyword values. Check the Final URL suffix in Google Ads.</span></p>` : ''}
        <div class="card-h"><h2>Filters and totals</h2>${sheetLine('03', custom ? `${isoDay(ks.from)} to ${isoDay(ks.to)}` : 'ad clicks by keyword', !custom)}</div>
        <div class="kw-f">
          <div class="f"><label for="kw-var">Page version</label><select id="kw-var"><option value="">All versions</option>${D.variants.map((x) => `<option value="${esc(x)}"${x === ks.variant ? ' selected' : ''}>?g=${esc(x)}</option>`).join('')}</select></div>
          <div class="f"><label for="kw-from">From <span class="kw-dh" data-dh="kw-from">${fromV ? isoDay(fromV) : ''}</span></label><input id="kw-from" type="date" lang="en-GB" max="${today}" value="${esc(fromV)}"></div>
          <div class="f"><label for="kw-to">To <span class="kw-dh" data-dh="kw-to">${toV ? isoDay(toV) : ''}</span></label><input id="kw-to" type="date" lang="en-GB" max="${today}" value="${esc(toV)}"></div>
          <div class="f kw-b"><button class="btn sm" type="button" data-kw-apply>Apply dates</button>${custom ? '<button class="linkish" type="button" data-kw-clear>Back to the range above</button>' : ''}</div>
        </div>
        <div class="kw-kpis">${kpi('Ad visits', n(t.visits), '')}${kpi('Engaged', n(t.engaged), share(t.engaged, t.visits))}${kpi('Form starts', n(t.form_starts), share(t.form_starts, t.visits))}${kpi('Leads from ads', n(t.leads), `${t.visits && t.leads ? `${pct(t.leads, t.visits)} of ad visits` : ''}${D.untagged_ad_leads ? `${t.visits && t.leads ? ' · ' : ''}<span data-untagged-leads>${n(D.untagged_ad_leads)} without keyword</span>` : ''}`)}</div>
      </section>
      ${card('By keyword', rows.length ? `<div class="tbl-wrap"><table class="stack kwt"><thead><tr><th>Campaign</th><th>Ad group (page)</th><th class="kw-mt">Match</th><th class="n">Visits</th><th class="n">Engaged</th><th class="n">Form starts</th><th class="n">Leads</th><th class="n">Lead rate</th></tr></thead>${shown.map((g) => `<tbody class="kw-grp">${kwGroup(g)}</tbody>`).join('')}</table></div>${shownN < rows.length ? `<p style="margin:12px 0 0"><button class="linkish more-l" type="button" data-kw-all>Show all ${n(rows.length)}</button></p>` : ''}` : '<p class="empty">No ad visits with keyword values in this period. Values arrive once the Google Ads tracking template adds cid, agid, kw and mt to the landing URL.</p>', 'grouped by keyword, most leads first')}
      <p class="note">Visits without consent count each page view on its own. Leads come from the form records, which carry the same ad values. Engaged = 10 s or more in use, half the page scrolled, or a second page.</p>`;
    $('#kw-var', v).addEventListener('change', (e) => { ks.variant = e.target.value; route(); });
    // the picked day as text ("5 Nov 2026") beside each date field, so a dd/mm or mm/dd field order is never misread
    ['kw-from', 'kw-to'].forEach((id) => { const i = $('#' + id, v), h = $(`[data-dh="${id}"]`, v); const up = () => { h.textContent = i.value ? isoDay(i.value) : ''; }; i.addEventListener('input', up); i.addEventListener('change', up); });
    $('[data-kw-apply]', v).addEventListener('click', () => { const f = $('#kw-from', v).value, to = $('#kw-to', v).value; if (!f || !to || f > to) { toast('Pick a From date on or before the To date'); return; } ks.from = f; ks.to = to; route(); });
    const cl = $('[data-kw-clear]', v); if (cl) cl.addEventListener('click', () => { ks.from = ''; ks.to = ''; route(); });
    const al = $('[data-kw-all]', v); if (al) al.addEventListener('click', () => { ks.all = true; route(); });
    await kwTrendCards(v, alive);
  };

  VIEWS.funnel = async (v, _, alive) => {
    const D = await call('/funnel');
    if (!alive()) return;
    const t = fRow(D.total), by = state.funnelBy || 'variant';
    const weak = t.reduce((b, x, i) => (i && t[i - 1] && (b < 0 || x / t[i - 1] < t[b] / t[b - 1]) ? i : b), -1);
    v.innerHTML = `
      <section class="card bp"><div class="card-h"><h2>Funnel</h2>${sheetLine('02', `/automation/, ${pl(t[0], 'visit')}`)}</div>
        <div class="fwrap"><div class="fmain"><div class="fhead"><span data-basis="main">Step, visits</span><span>Figure: % of the step before · bar: % of landing visits</span></div>
        <div class="funnel">${t.map((x, i) => { const w2 = t[0] ? (x / t[0]) * 100 : 0; return `<div class="fstep${i === weak ? ' weak' : ''}"><span class="k">${STEP_L[i]}${i ? ` <span class="c num">${n(x)}</span>` : ''}</span><span class="v"><b class="num">${i ? (t[i - 1] ? pct(x, t[i - 1]) : '-') : n(x)}</b><small${i > 1 ? '' : ' aria-hidden="true"'}>${i > 1 ? `${pct(x, t[0])} of landing visits` : '&nbsp;'}</small></span><span class="track">${i ? `<i class="g" style="transform:scaleX(${(t[0] ? t[i - 1] / t[0] : 0).toFixed(4)})"></i>` : ''}<i style="transform:scaleX(${(t[0] ? Math.max(x / t[0], x ? 0.01 : 0) : 0).toFixed(4)})"></i></span></div>`; }).join('')}</div>
        </div><div class="fside">${weak > 0 ? `<p class="note weak-n">Weakest step: <b>${STEP_L[weak]}</b></p>` : ''}
        <details class="how"><summary><svg class="ico chev" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>How this is counted</summary><p>Bars show each step as a share of landing visits; the lighter part is what the step before reached. Per visit, from the page's own events; lead and call totals on Overview come from the form records. Without consent each page view counts as its own visit. Passed form check = company email and a team of 5 to 80. Call booked = the booking tool confirmed, or the lead was set to Booked or Client.</p></details></div></div></section>
      <section class="card"><div class="card-h"><h2>Breakdown</h2><div class="seg" role="group" aria-label="Break down by" style="margin:0"><button type="button" data-by="variant" aria-pressed="${by === 'variant'}">Variant</button><button type="button" data-by="country" aria-pressed="${by === 'country'}">Country</button></div></div>
        <div data-tbl class="d-show">${by === 'variant' ? funnelTable(D.byVariant, 'Variant', (k) => `<span class="tag acc">${esc(k)}</span>`) : funnelTable(D.byCountry, 'Country', (k) => `${esc(cname(k))} <span class="muted mono">${esc(k)}</span>`)}</div>
        <div class="m-show">${by === 'variant' ? funnelMatrix(D.byVariant, (k) => esc(k)) : funnelMatrix(D.byCountry.slice(0, 6), (k) => esc(k))}</div>
        <p class="note" data-basis="breakdown">Each cell: visits that reached the step, and under it the share of landing visits (not of the step before, as in the Funnel above).</p></section>`;
    $$('[data-by]', v).forEach((b) => b.addEventListener('click', () => { state.funnelBy = b.dataset.by; route(); }));
  };

  /* map: d3-geo + bundled world TopoJSON (alpha-2 ids), no tiles, no CDN */
  const loadScript = (src) => new Promise((res, rej) => { if ($(`script[src="${src}"]`)) return res(); const s = d.createElement('script'); s.src = src; s.onload = res; s.onerror = () => rej(new Error(`Could not load ${src}`)); d.head.appendChild(s); });
  let WORLD = null;
  async function world() {
    if (WORLD) return WORLD;
    await loadScript('/admin/vendor/d3-array.min.js'); await loadScript('/admin/vendor/d3-geo.min.js');
    const topo = await (await fetch('/admin/vendor/world.json')).json();
    WORLD = topoFeatures(topo, topo.objects.countries);
    return WORLD;
  }
  function topoFeatures(topo, obj) {
    const tf = topo.transform, arcs = topo.arcs.map((arc) => { let x = 0, y = 0; return arc.map((p) => { x += p[0]; y += p[1]; return tf ? [x * tf.scale[0] + tf.translate[0], y * tf.scale[1] + tf.translate[1]] : [p[0], p[1]]; }); });
    const line = (ids) => { const out = []; ids.forEach((i, k) => { const a = i < 0 ? arcs[~i].slice().reverse() : arcs[i]; a.forEach((p, j) => { if (j || !k) out.push(p); }); }); return out; };
    const geom = (g) => g.type === 'Polygon' ? { type: 'Polygon', coordinates: g.arcs.map(line) } : g.type === 'MultiPolygon' ? { type: 'MultiPolygon', coordinates: g.arcs.map((p) => p.map(line)) } : null;
    return obj.geometries.map((g) => ({ type: 'Feature', id: g.id, properties: g.properties || {}, geometry: geom(g) })).filter((f) => f.geometry);
  }
  const SEQ = ['#173A68', '#24538F', '#3A72B6', '#6597D8', '#A9CBFF'];
  VIEWS.map = async (v, _, alive) => {
    const [D, F] = await Promise.all([call('/map'), world()]);
    if (!alive()) return;
    const by = Object.fromEntries(D.countries.map((c) => [c.cc, c]));
    const max = Math.max(1, ...D.countries.map((c) => c.sessions));
    const step = (x) => SEQ[Math.min(SEQ.length - 1, Math.floor((Math.log(x) / Math.log(max + 1)) * SEQ.length))];
    const eu = (state.mapView || 'europe') === 'europe';
    const W = 960, H = eu ? (matchMedia('(max-width: 719px)').matches ? 760 : 560) : 470;
    const phone = matchMedia('(max-width: 719px)').matches;
    const box = { type: 'Feature', geometry: { type: 'MultiPoint', coordinates: phone ? [[-10, 36], [28, 36], [-10, 59], [28, 59]] : [[-24, 35], [32, 35], [-24, 61], [32, 61], [5, 66]] } };
    const proj = eu ? w.d3.geoConicConformal().rotate([-8, 0]).parallels([40, 62]).fitExtent([[16, 16], [W - 16, H - 16]], box) : w.d3.geoEqualEarth().fitExtent([[8, 8], [W - 8, H - 8]], { type: 'Sphere' });
    const path = w.d3.geoPath(proj);
    const cityMax = Math.max(1, ...D.cities.map((c) => c.sessions));
    v.innerHTML = `
      <section class="card mapcard bp"><div class="map-bar"><div class="seg" role="group" aria-label="Map area" style="margin:0"><button type="button" data-mv="europe" aria-pressed="${eu}">Europe</button><button type="button" data-mv="world" aria-pressed="${!eu}">World</button></div>${sheetLine('03', pl(D.countries.reduce((a, c) => a + c.sessions, 0), 'session'))}</div><div class="mapwrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${eu ? 'Map of Europe' : 'World map'}: visits by country, ${rangeLabel()}">
        <clipPath id="mclip"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#mclip)">${eu ? '' : `<path class="sphere" d="${path({ type: 'Sphere' })}"/>`}<path class="grat" d="${path(w.d3.geoGraticule10())}"/>
        ${F.map((f) => { const c = by[f.id]; return `<path class="c" data-cc="${f.id}" d="${path(f)}" fill="${c ? step(c.sessions) : 'var(--land)'}"><title>${esc(f.properties.n || f.id)}${c ? `: ${c.sessions} sessions` : ''}</title></path>`; }).join('')}
        ${D.cities.map((c) => { const p = proj([c.lon, c.lat]); return p ? `<circle class="city" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(2.5 + Math.sqrt(c.sessions / cityMax) * (eu ? 7 : 5)).toFixed(1)}"><title>${esc(c.city || '')}: ${c.sessions} sessions</title></circle>` : ''; }).join('')}
      </g></svg><div class="map-legend"><span>1</span><span class="ramp">${SEQ.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span>${n(max)} sessions</span></div></div>
      <div class="map-detail" data-detail><p class="sec" style="margin:0">${w.matchMedia && w.matchMedia('(hover: hover)').matches ? 'Click' : 'Tap'} a country for its numbers. Dots are cities, sized by sessions.</p></div></section>
      <div class="grid g2">
        ${card('Countries', rank(D.countries.slice(0, 10), { k: (r) => `${esc(cname(r.cc))}<small>${esc(r.cc)}</small>`, v: (r) => r.sessions, vl: (r) => `${n(r.sessions)}<small>${pl(r.leads, 'lead')}</small>` }), 'sessions, leads')}
        ${card('Cities', rank(D.cities.slice(0, 10), { k: (r) => `${esc(r.city || 'Unknown')}<small>${esc(r.cc)}</small>`, v: (r) => r.sessions, mut: true }), 'sessions')}
      </div>`;
    $$('[data-mv]', v).forEach((b) => b.addEventListener('click', () => { state.mapView = b.dataset.mv; route(); }));
    const det = $('[data-detail]', v);
    $('svg', v).addEventListener('click', (e) => {
      const el = e.target.closest('[data-cc]'); if (!el) return;
      $$('.c.sel', v).forEach((x) => x.classList.remove('sel')); el.classList.add('sel');
      const c = by[el.dataset.cc], name = (F.find((f) => f.id === el.dataset.cc) || {}).properties.n || cname(el.dataset.cc);
      det.innerHTML = c ? `<h3>${esc(name)}</h3><div class="stats"><div class="stat"><div class="l">Sessions</div><div class="v">${n(c.sessions)}</div></div><div class="stat"><div class="l">Visitors</div><div class="v">${n(c.visitors)}</div></div><div class="stat"><div class="l">Engaged</div><div class="v">${dur(c.engaged)}</div></div><div class="stat"><div class="l">Qualified</div><div class="v">${n(c.qualified)}</div></div><div class="stat"><div class="l">Leads</div><div class="v">${n(c.leads)}</div></div></div>`
        : `<h3>${esc(name)}</h3><p class="sec" style="margin:0">No visits from here ${rangeLabel()}.</p>`;
    });
  };

  /* heatmaps: click density and scroll fall-off over a build-time screenshot (/admin/bg/index.json) */
  let BG = null;
  const bgIndex = async () => BG || (BG = await fetch('/admin/bg/index.json').then((r) => (r.ok ? r.json() : { pages: {} })).catch(() => ({ pages: {} })));
  VIEWS.heatmaps = async (v, _, alive) => {
    const hs = state.hm || (state.hm = { page: '/automation/', vc: 'm', variant: '' });
    const [D, B] = await Promise.all([call(`/heatmap?page=${encodeURIComponent(hs.page)}&vc=${hs.vc}${hs.variant ? `&variant=${hs.variant}` : ''}`), bgIndex()]);
    if (!alive()) return;
    const pages = [...new Set([hs.page, ...Object.keys(B.pages || {}), ...D.pages.map((p) => p.path)])];
    const bg = ((B.pages || {})[hs.page] || {})[hs.vc];
    const sc = D.scroll || {}, total = sc.n || 0;
    const secMax = Math.max(1, ...D.sections.map((s) => s.ms / Math.max(1, s.views)));
    v.innerHTML = `
      <section class="card"><div class="hm-controls">
        <div class="sel-wrap"><label for="hm-page">Page</label><select id="hm-page">${pages.map((p) => `<option${p === hs.page ? ' selected' : ''}>${esc(p)}</option>`).join('')}</select></div>
        <div class="sel-wrap"><label for="hm-var">Variant</label><select id="hm-var">${['', 'default', 'accountants', 'orders'].map((x) => `<option value="${x}"${x === hs.variant ? ' selected' : ''}>${x || 'All'}</option>`).join('')}</select></div>
        <div class="sel-wrap"><span class="lbl">Screen</span><div class="seg" role="group" aria-label="Screen size" style="margin:0">${[['m', 'Phone'], ['t', 'Tablet'], ['d', 'Desktop']].map(([k, l]) => `<button type="button" data-vc="${k}" aria-pressed="${hs.vc === k}">${l}</button>`).join('')}</div></div>
      </div></section>
      <div class="hm-layout vc-${hs.vc}">
        <section class="card"><div class="card-h"><h2>Clicks and scroll depth</h2><span class="mono">${n(D.clicks.length)} clicks, ${n(total)} views</span></div>
          <div class="hm-scroll${hs.full ? ' full' : ''}"><div class="hm hm-${hs.vc}" data-hm>${bg ? (bg.tiles || [{ file: bg.file, ih: bg.ih }]).map((t, i) => `<img src="/admin/bg/${esc(t.file)}" alt="${i ? '' : `Screenshot of ${esc(hs.page)} at ${bg.w} px wide`}" width="${bg.iw}" height="${t.ih}"${i ? ' loading="lazy"' : ''}>`).join('') : `<div style="height:${hs.vc === 'm' ? 1400 : 900}px" aria-hidden="true"></div>`}<canvas aria-hidden="true"></canvas></div></div>
          <button class="linkish more-l hm-full" type="button" data-hm-full>${hs.full ? 'Show less' : 'Show the full page'}</button>
          <div class="legend" style="justify-content:space-between"><span class="hm-legend">fewer<span class="ramp"></span>more clicks</span><span class="dl">dashed lines further down: share of views that scrolled that far</span></div>
          ${total ? `<div class="reach" role="list" aria-label="Scroll reach, share of views">${[['25%', sc.s25], ['50%', sc.s50], ['75%', sc.s75], ['100%', sc.s100]].map(([k, x]) => `<div role="listitem"><span class="l">Reached ${k}</span><b class="num">${pct(x || 0, total)}</b></div>`).join('')}</div>` : ''}
          ${bg ? '' : '<p class="note">No screenshot for this page and screen size. Run npm run heatmap-bg in website/ and rebuild.</p>'}</section>
        <div class="grid">
          ${card('Section attention', rank(D.sections.map((s) => ({ ...s, avg: s.ms / Math.max(1, s.views) })).sort((a, b) => b.avg - a.avg), { k: (r) => `#${esc(r.name)}`, v: (r) => r.avg, vl: (r) => `${dur(r.avg)}<small>${n(r.views)} views</small>`, empty: 'No section time recorded' }), 'avg time in view')}
          ${card('Most clicked', rank(D.targets, { k: (r) => targetName(r.target), v: (r) => r.n, vl: (r) => `${n(r.n)}${r.rage ? `<small class="warn-s">${pl(r.rage, 'rage click')}</small>` : ''}`, mut: true, empty: 'No clicks in this period' }), 'element')}
        </div>
      </div>`;
    const fb = $('[data-hm-full]', v); if (fb) fb.addEventListener('click', () => { hs.full = !hs.full; $('.hm-scroll', v).classList.toggle('full', hs.full); fb.textContent = hs.full ? 'Show less' : 'Show the full page'; });
    $('#hm-page', v).addEventListener('change', (e) => { hs.page = e.target.value; route(); });
    $('#hm-var', v).addEventListener('change', (e) => { hs.variant = e.target.value; route(); });
    $$('[data-vc]', v).forEach((b) => b.addEventListener('click', () => { hs.vc = b.dataset.vc; route(); }));
    const box = $('[data-hm]', v), imgs = $$('img', box);
    const paint = () => drawHeat(box, D, bg, hs.vc);
    // each tile reserves its box from its width/height attributes, so the drawing does not wait for the lazy tiles below the fold
    const im0 = imgs[0];
    if (im0 && !im0.complete) im0.addEventListener('load', paint, { once: true }); else paint();
    observeWidth(box, paint);
  };
  function drawHeat(box, D, bg, vc) {
    const cv = $('canvas', box), Wd = box.clientWidth, Hd = box.clientHeight;
    if (!Wd || !Hd) return;
    const dpr = Math.max(0.5, Math.min(2, w.devicePixelRatio || 1, 16000 / Math.max(1, Hd)));
    cv.width = Wd * dpr; cv.height = Hd * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const R = Math.max(9, Math.min(16, Wd / 30));
    // 1. accumulate alpha
    const off = d.createElement('canvas'); off.width = Wd; off.height = Hd;
    const o = off.getContext('2d');
    const dhRef = bg ? bg.dh : D.scroll.dh || Hd;
    for (const c of D.clicks) {
      const y = (c.y / Math.max(1, c.dh || dhRef)) * Hd, x = (c.x / 100) * Wd;
      const gr = o.createRadialGradient(x, y, 0, x, y, R);
      gr.addColorStop(0, `rgba(0,0,0,${c.rage ? 0.5 : 0.28})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      o.fillStyle = gr; o.fillRect(x - R, y - R, R * 2, R * 2);
    }
    // 2. colourise: density ramp, prussian blue to draft blue to paper
    if (D.clicks.length) {
      const id = o.getImageData(0, 0, Wd, Hd), p = id.data;
      let mx = 0; for (let i = 3; i < p.length; i += 4) if (p[i] > mx) mx = p[i];
      const top = Math.max(1, mx * 0.9), S0 = [58, 114, 182], S1 = [156, 195, 255], S2 = [242, 246, 251];
      for (let i = 0; i < p.length; i += 4) {
        const a = p[i + 3]; if (!a) continue;
        const t = Math.min(1, a / top), lo = t < 0.55, u = lo ? t / 0.55 : (t - 0.55) / 0.45, A = lo ? S0 : S1, B = lo ? S1 : S2;
        p[i] = A[0] + (B[0] - A[0]) * u; p[i + 1] = A[1] + (B[1] - A[1]) * u; p[i + 2] = A[2] + (B[2] - A[2]) * u;
        p[i + 3] = Math.round(Math.pow(t, 0.6) * 0.92 * 255); // soft edge, no floor
      }
      o.putImageData(id, 0, 0);
      g.drawImage(off, 0, 0, Wd, Hd);
    }
    // 3. scroll fall-off lines: depth p% puts the bottom of the screen at p% of (page - screen) + screen
    $$('.depth', box).forEach((x) => x.remove());
    const sc = D.scroll || {}, tot = sc.n || 0, vh = { m: 844, t: 1024, d: 900 }[vc], dh = Math.max(vh + 1, dhRef);
    if (tot) [[25, sc.s25], [50, sc.s50], [75, sc.s75]].forEach(([p, k]) => {
      const y = ((p / 100) * (dh - vh) + vh) / dh * Hd;
      const el = d.createElement('div'); el.className = 'depth'; el.style.top = `${y.toFixed(0)}px`;
      el.innerHTML = `<span>${pct(k || 0, tot)} reach</span>`; box.appendChild(el);
    });
  }

  const vit = (k, v) => {
    if (v == null) return '<span class="badge">no data</span>';
    const [g, ni] = { lcp: [2500, 4000], inp: [200, 500], cls: [0.1, 0.25] }[k];
    return v <= g ? '<span class="badge good">Good</span>' : v <= ni ? '<span class="badge ni">Needs work</span>' : '<span class="badge poor">Poor</span>';
  };
  VIEWS.engagement = async (v, _, alive) => {
    const D = await call('/engagement');
    if (!alive()) return;
    const T = D.time || {}, tot = ['t0', 't10', 't30', 't60', 't180'].reduce((a, k) => a + (T[k] || 0), 0);
    const all = D.vitals.filter((x) => x.path === 'all');
    v.innerHTML = `
      ${card('Core Web Vitals', all.length ? `<div class="tbl-wrap"><table class="vt"><thead><tr><th>Device</th><th class="n">LCP</th><th class="n">INP</th><th class="n">CLS</th></tr></thead><tbody>${all.map((x) => `<tr><td>${esc(x.device[0].toUpperCase() + x.device.slice(1))}<small>${pl(x.n, 'view')}</small></td>
        <td class="n">${x.lcp == null ? '-' : `${NF1.format(x.lcp / 1000)}<u>s</u>`}${vit('lcp', x.lcp)}</td><td class="n">${x.inp == null ? '-' : `${n(x.inp)}<u>ms</u>`}${vit('inp', x.inp)}</td><td class="n">${x.cls == null ? '-' : x.cls.toFixed(3)}${vit('cls', x.cls)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No Web Vitals in this period</p>', sheetLine('06', 'p75, real visitors'), 'bp')}
      <div class="grid g2">
        ${card('Time on site', tot ? shareBar([['Under 10 s', T.t0], ['10 to 30 s', T.t10], ['30 s to 1 min', T.t30], ['1 to 3 min', T.t60], ['Over 3 min', T.t180]].map(([k, x]) => ({ k, sessions: x || 0 })), { colors: SEQ, label: 'Share of visits by engaged time', v2: (r) => pl(r.sessions, 'visit') }) : '<p class="empty">No visits in this period</p>', 'engaged time per visit')}
        ${card('Rage clicks', rank(D.rage.slice(0, 8), { warn: true, k: (r) => `${targetName(r.target)}<small>${esc(r.path)}</small>`, v: (r) => r.n, empty: 'No rage clicks in this period' }), '3 fast clicks in one spot')}
      </div>
      ${card('Scroll depth by page', D.scroll.length ? `<div class="tbl-wrap"><table class="kw depth-t"><thead><tr><th>Page</th><th class="n d-only">Views</th><th class="n">25%</th><th class="n">50%</th><th class="n">75%</th><th class="n">100%</th><th class="n d-only">Avg time</th></tr></thead><tbody>${D.scroll.slice(0, 6).map((r) => `<tr><td class="head">${esc(r.path)}<small class="m-only">${pl(r.n, 'view')} · ${dur(r.engaged)}</small></td><td class="n d-only" data-l="Views">${n(r.n)}</td>${['s25', 's50', 's75', 's100'].map((k) => `<td class="n"><span class="cell" style="${tint(r[k], r.n)}">${Math.round(r.n ? (r[k] / r.n) * 100 : 0)}%</span></td>`).join('')}<td class="n d-only" data-l="Avg time">${dur(r.engaged)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No page views in this period</p>', 'share reaching depth')}
      ${card('Calls to action and outbound', rank(D.outbound, { k: (r) => esc(r.name === 'mailto' ? 'Email link' : r.name === 'link' ? 'Link to #book' : /\./.test(r.name || '') ? `Outbound to ${r.name}` : ctaName(r.name)), v: (r) => r.n, mut: true, nobar: true, empty: 'No CTA or outbound clicks in this period' }) + '<p class="note">Clicks on every element and section attention, page by page: <a class="ulink" href="#heatmaps">Heatmaps</a>.</p>', 'clicks')}`;
  };

  const convTags = (c) => (c ? [...new Set(c.split(','))].filter((x) => !/^(cta_click|scroll_75)$/.test(x)).sort((a, b) => CONV_ORDER.indexOf(a) - CONV_ORDER.indexOf(b)).map((x) => `<span class="tag${/qualified|booking/.test(x) ? ' acc' : ''}">${esc(convName(x))}</span>`).join('') : '');
  VIEWS.sessions = async (v, id, alive) => {
    if (id) return sessionView(v, id, alive);
    const D = await call('/sessions');
    if (!alive()) return;
    const shown = state.sessMore || 15, sf = state.sessF || 'all';
    const isAd = (x) => !!x.ads || x.channel === 'Google Ads';
    const F = { all: D.sessions, ads: D.sessions.filter(isAd), lead: D.sessions.filter((x) => x.lead_id) };
    const row = (x) => `<a class="row" href="#sessions/${esc(x.id)}">
      <span class="t"><i class="sdot${x.lead_id ? ' ld' : isAd(x) ? ' ad' : ''}" aria-hidden="true"></i>${esc(x.city || cname(x.country))}${x.country ? ` <span class="muted mono">${esc(x.country)}</span>` : ''} <span class="sec" style="font-weight:400">${esc(x.device || '')}</span></span>
      <span class="r">${when(x.started_at)}</span>
      <span class="m">${dur(x.engaged_ms)} · ${n(x.max_scroll)}% scroll · ${pl(x.pageviews, 'page')} · ${esc(x.channel || 'Direct')} · ${esc(x.landing)}${x.variant ? `?g=${esc(x.variant)}` : ''}${x.linked ? '' : ' · no consent'}</span>${x.lead_id || convTags(x.conversions) ? `<span class="tags">${x.lead_id && !/qualified_form_submit/.test(x.conversions || '') ? '<span class="tag acc">Lead</span>' : ''}${convTags(x.conversions)}</span>` : ''}</a>`;
    // consecutive single page views without consent, ads or conversions fold into one row
    const items = [];
    for (const x of F[sf]) {
      const q = !x.linked && (x.pageviews || 0) <= 1 && !x.lead_id && !x.conversions && !isAd(x), last = items[items.length - 1];
      if (q && last && last.q) last.list.push(x); else items.push(q ? { q: 1, list: [x] } : { x });
    }
    const flat = [];
    items.forEach((it) => { if (it.q && it.list.length < 3) it.list.forEach((x) => flat.push({ x })); else flat.push(it); });
    const li = (it, i) => `<li${i >= shown ? ' hidden' : ''}>${it.q ? `<details class="fold"><summary class="row"><span class="t"><i class="sdot" aria-hidden="true"></i>${pl(it.list.length, 'single page view')}</span><span class="r">${when(it.list[it.list.length - 1].started_at)}</span><span class="m">no consent, no ad click, no conversion · tap to list</span></summary><ul class="list">${it.list.map((x) => `<li>${row(x)}</li>`).join('')}</ul></details>` : row(it.x)}</li>`;
    const chips = `<div class="chips" role="group" aria-label="Filter visits">${[['all', 'All'], ['ads', 'Ad clicks'], ['lead', 'With lead']].map(([k, l]) => `<button type="button" class="chip" data-sf="${k}" aria-pressed="${sf === k}">${l} <b class="num">${n(F[k].length)}</b></button>`).join('')}</div>`;
    v.innerHTML = card('Recent sessions', chips + (flat.length ? `<ul class="list">${flat.map(li).join('')}</ul>${flat.length > shown ? `<p style="margin:12px 0 0"><button class="linkish more-l" type="button" data-more-s>Show ${n(Math.min(15, flat.length - shown))} more</button></p>` : ''}` : '<p class="empty">No sessions for this filter</p>'), `latest ${D.sessions.length}, ${rangeLabel()}`);
    const ms = $('[data-more-s]', v); if (ms) ms.addEventListener('click', () => { state.sessMore = shown + 15; route(); });
    $$('[data-sf]', v).forEach((b) => b.addEventListener('click', () => { state.sessF = b.dataset.sf; state.sessMore = 15; route(); }));
  };
  async function sessionView(v, id, alive) {
    const D = await call(tq(`/sessions/${id}`), { noRange: true }).catch((e) => { if (/not found/i.test(e.message)) return {}; throw e; });
    if (!alive()) return;
    if (!D.session) { v.innerHTML = `<div class="err-box">Session not found. It may be older than 13 months${state.test ? '' : ', or it is test traffic (Settings, Show test traffic)'}.</div>`; return; }
    const s = D.session;
    const ev = D.pageviews.map((p) => ({ ts: p.ts, cls: 'pv', h: `Opened <b>${esc(p.path)}</b> <span class="muted">${dur(p.engaged_ms)}, ${n(p.scroll)}% scroll${p.lcp ? `, LCP ${NF1.format(p.lcp / 1000)} s` : ''}</span>` }))
      .concat(D.events.filter((e) => e.type !== 'cta' && !(e.type === 'conversion' && /^(cta_click|form_start)$/.test(e.name))).map((e) => ({ ts: e.ts, cls: e.type === 'conversion' ? 'cv' : e.type === 'rage' ? 'rg' : '', h: e.type === 'conversion' ? `<b>${esc(convName(e.name))}</b>` : e.type === 'click' ? target(e.target) : e.type === 'rage' ? `Rage click: ${target(e.target)}` : e.type === 'form_start' ? 'Started the form' : e.type === 'cta' ? `CTA <span class="mono">${esc(e.name || '')}</span>` : e.type === 'outbound' ? `Left to <span class="mono">${esc(e.name || '')}</span>` : esc(e.type) })))
      .sort((a, b) => a.ts - b.ts)
      .reduce((o, e) => { const p = o[o.length - 1]; if (p && p.h === e.h && e.ts - p.ts < 60000) p.x = (p.x || 1) + 1; else o.push(e); return o; }, []);
    $('#title').textContent = `Visit, ${dday(s.started_at)} ${dtime(s.started_at)}`;
    v.innerHTML = `<div class="grid g-main-r">
        ${card('Visit', `<dl class="kv">
          <dt>Started</dt><dd>${dfull(s.started_at)}</dd>
          <dt>Where</dt><dd>${esc([s.city, s.region, cname(s.country)].filter(Boolean).join(', '))}</dd>
          <dt>Device</dt><dd>${esc(`${s.device || ''}, ${s.os || ''}, ${s.browser || ''}`)} <span class="muted mono">${s.vw || '?'}x${s.vhgt || '?'}</span></dd>
          <dt>Source</dt><dd>${esc(s.channel || 'Direct')}${s.utm_source ? ` <span class="muted mono">${esc([s.utm_source, s.utm_medium, s.utm_campaign, s.utm_term].filter(Boolean).join(' / '))}</span>` : ''}</dd>
          <dt>Referrer</dt><dd>${esc(s.ref_domain || '-')}</dd>
          <dt>Ad click id</dt><dd>${['gclid', 'gbraid', 'wbraid'].filter((k) => s[k]).join(', ') || 'none'}</dd>
          ${s.ad_kw || s.ad_cid ? `<dt>Keyword</dt><dd>${esc(s.ad_kw || '-')}${s.ad_mt ? ` <span class="muted">${esc(MT[s.ad_mt] || s.ad_mt)}</span>` : ''} <span class="muted mono">${esc([s.ad_cid, s.ad_agid].filter(Boolean).join(' / '))}</span></dd>` : ''}
          <dt>Landing</dt><dd>${esc(s.landing)}${s.variant ? `?g=${esc(s.variant)}` : ''}</dd>
          <dt>Engaged</dt><dd>${dur(s.engaged_ms)} over ${pl(s.pageviews, 'page')}, ${pl(s.clicks, 'click')}</dd>
          <dt>Consent</dt><dd>${s.linked ? 'Accepted: page views linked into one visit' : 'No consent: this page view is not linked to any other'}</dd>
          ${s.lead_id ? `<dt>Lead</dt><dd><a class="ulink" href="#leads/${esc(s.lead_id)}">Open the lead</a></dd>` : ''}
        </dl>`)}
        ${card('Timeline', `<ol class="timeline">${ev.map((e) => `<li class="${e.cls}"><span class="when">${dt(e.ts, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span><span class="ev">${e.x ? e.h.replace(/(<small class="sel">|$)/, ` <span class="x">x${e.x}</span>$1`) : e.h}</span></li>`).join('')}</ol>`, pl(ev.length, 'step'))}
      </div>
      ${D.sections.length ? card('Section attention', rank(D.sections, { k: (r) => `#${esc(r.name)}<small>${esc(r.path)}</small>`, v: (r) => r.ms, vl: (r) => dur(r.ms) }), 'time in view') : ''}`;
  }

  /* leads */
  const SRC = { google: 'Google', linkedin: 'LinkedIn', bing: 'Bing', facebook: 'Facebook', chatgpt: 'ChatGPT', upwork: 'Upwork' };
  const srcLabel = (l) => (l.ads || l.gclid || l.gbraid || l.wbraid ? 'Google Ads' : l.channel || SRC[String(l.utm_source || '').toLowerCase()] || (l.utm_source ? String(l.utm_source) : 'Direct'));
  const SL = { new: 'New', replied: 'Replied', booked: 'Call booked', held: 'Call held', qualified: 'Qualified', won: 'Won', lost: 'Lost' };
  const SLS = SL;
  VIEWS.leads = async (v, id, alive) => {
    const [D, PL] = await Promise.all([call(tq('/leads'), { noRange: true }), id ? null : call(tq('/pipeline'), { noRange: true }).catch(() => null)]);
    if (!alive()) return;
    state.cache.leads = D.leads;
    const nn = D.counts.new || 0;
    $$('[data-new-count]').forEach((x) => { x.textContent = nn ? String(nn) : ''; });
    if (id) return leadView(v, D.leads.find((l) => l.id === id && (state.test || !l.test)));
    const f = state.leadFilter || 'all';
    const pool = D.leads.filter((l) => state.test || !l.test);
    const rows = pool.filter((l) => f === 'all' || l.status === f);
    v.innerHTML = `<section class="card bp"><div class="card-h"><h2>Pipeline</h2>${sheetLine('04', `${pl(D.leads.filter((l) => !l.test).length, 'lead')}${state.test && D.leads.some((l) => l.test) ? `, ${n(D.leads.filter((l) => l.test).length)} test shown` : ''}`, false)}</div>
        ${pool.length ? `<div class="share st-share" role="img" aria-label="Leads by status">${Object.keys(SL).map((k) => (D.counts[k] ? `<i class="s-${k}" style="flex:${D.counts[k]}"></i>` : '')).join('')}</div>` : ''}
        ${PL ? pipeStrip(PL) : ''}
        <div class="chips" role="group" aria-label="Filter by status">${[['all', 'All', pool.length]].concat(Object.entries(SL).map(([k, l]) => [k, l, D.counts[k] || 0])).map(([k, l, c]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${f === k}">${k === 'all' ? '' : `<i class="sw s-${k}"></i>`}${l} <b class="num">${c}</b></button>`).join('')}</div>
</section>
      ${card(f === 'all' ? 'All leads' : SL[f], rows.length ? `<ul class="list">${rows.map((l) => `<li><a class="row" href="#leads/${esc(l.id)}">
        <span class="t">${esc(l.name)} <span class="sec" style="font-weight:400">${esc(l.site)}</span></span><span class="r"><span class="st ${esc(l.status)}">${SL[l.status] || esc(l.status)}</span></span>
        <span class="m">${when(l.ts)} · team ${esc(l.team)} · ${esc(srcLabel(l))} · ${esc(l.variant)}${l.country ? ' · ' + esc(l.country) : ''}</span>${!(l.gclid || l.gbraid || l.wbraid) || !l.qualified || l.test ? `<span class="tags">${l.gclid || l.gbraid || l.wbraid ? '' : '<span class="tag">No ad click</span>'}${l.qualified ? '' : '<span class="tag">Failed form check</span>'}${l.test ? '<span class="tag">Test</span>' : ''}</span>` : ''}</a></li>`).join('')}</ul>` : '<p class="empty">No leads with this status</p>')}
      ${card('Export', `<div class="btns"><button class="btn sm" type="button" data-csv>${icon('download')}Leads CSV</button><button class="btn sm" type="button" data-ads>${icon('download')}Google Ads upload, last 7 days</button></div>
        <p class="note">The upload file holds the last 7 days of leads set to Qualified (the qualified call conversion) or Won (the client signed conversion) whose visitor allowed ad measurement, with the click id and a SHA-256 hashed email. Upload it in Google Ads, Data Manager, every Monday.</p>`)}`;
    $$('[data-f]', v).forEach((b) => b.addEventListener('click', () => { state.leadFilter = b.dataset.f; route(); }));
    $('[data-csv]', v).addEventListener('click', () => download('/leads.csv', `leads-${new Date().toISOString().slice(0, 10)}.csv`));
    $('[data-ads]', v).addEventListener('click', () => download('/ads-upload.csv?days=7', `google-ads-offline-${new Date().toISOString().slice(0, 10)}.csv`));
  };
  function leadView(v, l) {
    if (!l) { v.innerHTML = `<div class="err-box">Lead not found. It may have been deleted${state.test ? '' : ', or it is test traffic (Settings, Show test traffic)'}.</div>`; return; }
    $('#title').textContent = l.name;
    v.innerHTML = `<div class="grid g-main">
        <section class="card"><div class="card-h"><h2>${esc(l.site)}</h2><a class="btn sm" href="mailto:${esc(l.email)}">Email ${esc(l.name.split(' ')[0])}</a></div>
          <dl class="kv"><dt>Received</dt><dd>${dfull(l.ts)}</dd><dt>Email</dt><dd><a class="ulink" href="mailto:${esc(l.email)}">${esc(l.email)}</a></dd><dt>Website</dt><dd>${esc(l.site)}</dd><dt>Team</dt><dd>${esc(l.team)}</dd>
          <dt>Task</dt><dd>${esc(l.task)}</dd>${l.estimate ? `<dt>Calculator</dt><dd>${esc(l.estimate)}</dd>` : ''}<dt>Form check</dt><dd>${l.qualified ? 'Passed (company email, team 5 to 80)' : 'Failed (free email or team size outside 5 to 80)'}</dd></dl>
          <div class="form" style="margin-top:20px">
            <div class="f"><span class="lbl">Status</span><div class="status-pick" role="group" aria-label="Lead status">${Object.entries(SLS).map(([k, x]) => `<button type="button" data-st="${k}" aria-pressed="${l.status === k}">${x}</button>`).join('')}</div></div>
            <div class="f"><label for="l-value">Deal value in EUR (counts in the pipeline value)</label><input id="l-value" type="number" inputmode="decimal" min="0" step="1" placeholder="Not set" value="${l.value == null ? '' : esc(l.value)}"></div>
            <div class="f"><label for="l-notes">Notes</label><textarea id="l-notes" rows="4">${esc(l.notes || '')}</textarea></div>
            <div class="btns"><button class="btn pri" type="button" data-save>Save notes and value</button></div>
          </div>
</section>
        ${card('Attribution', `<dl class="kv"><dt>Variant</dt><dd>${esc(l.variant)}</dd><dt>Page</dt><dd>${esc(l.page)}</dd>
          <dt>Source</dt><dd>${esc([l.utm_source, l.utm_medium].filter(Boolean).join(' / ') || l.channel || 'direct')}</dd><dt>Campaign</dt><dd>${esc(l.utm_campaign || '-')}${l.ad_cid ? ` <span class="muted mono">${esc(l.ad_cid)}</span>` : ''}</dd>${l.ad_agid ? `<dt>Ad group</dt><dd class="mono">${esc(l.ad_agid)}</dd>` : ''}<dt>Keyword</dt><dd>${esc(l.ad_kw || l.utm_term || '-')}${l.ad_mt ? ` <span class="muted">${esc(MT[l.ad_mt] || l.ad_mt)}</span>` : ''}</dd>
          <dt>gclid</dt><dd class="mono">${esc(l.gclid || '-')}</dd>${l.gbraid ? `<dt>gbraid</dt><dd class="mono">${esc(l.gbraid)}</dd>` : ''}${l.wbraid ? `<dt>wbraid</dt><dd class="mono">${esc(l.wbraid)}</dd>` : ''}
          <dt>Ad consent</dt><dd>user data ${esc(l.consent_ad_user_data || 'unknown')}, personalisation ${esc(l.consent_ad_personalization || 'unknown')}</dd>
          <dt>Location</dt><dd>${esc([l.city, cname(l.country)].filter(Boolean).join(', '))}</dd>
          <dt>Visit</dt><dd>${l.sid ? `<a class="ulink" href="#sessions/${esc(l.sid)}">${pl(l.pageviews, 'page')}, ${dur(l.engaged_ms)}</a>` : 'not linked'}</dd></dl>`)}
      </div>
      <p class="del-line del-end"><button class="linkish dan" type="button" data-del>Delete this lead</button></p>`;
    const patch = async (body, msg) => { try { const r = await call(`/leads/${l.id}`, { method: 'PATCH', body, noRange: true }); Object.assign(l, r.lead); toast(msg); } catch (e) { toast(e.message); } };
    $$('[data-st]', v).forEach((b) => b.addEventListener('click', async () => { await patch({ status: b.dataset.st }, `Status: ${SL[b.dataset.st]}`); $$('[data-st]', v).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.st === l.status))); }));
    $('[data-save]', v).addEventListener('click', () => patch({ notes: $('#l-notes', v).value, value: $('#l-value', v).value === '' ? null : +$('#l-value', v).value }, 'Saved'));
    $('[data-del]', v).addEventListener('click', async () => { if (!confirm(`Delete the lead from ${l.name}? This cannot be undone.`)) return; try { await call(`/leads/${l.id}`, { method: 'DELETE', noRange: true }); toast('Lead deleted'); location.hash = '#leads'; } catch (e) { toast(e.message); } });
  }

  /* spend and kill rules */
  VIEWS.spend = async (v, _, alive) => {
    const D = await call('/spend');
    if (!alive()) return;
    const R = D.range, K = D.kill;
    const today = new Date(Date.now() + 0).toLocaleDateString('en-CA', { timeZone: TZ() });
    const daysLeft = Math.ceil((Date.parse(K.date + 'T00:00:00Z') - Date.now()) / 864e5);
    v.innerHTML = `
      <div class="kpis">
        <div class="kpi"><span class="l">Spend</span><span class="v">${eur0(R.cost)}</span><span class="d">${rangeLabel()}</span></div>
        <div class="kpi"><span class="l">Cost per click</span><span class="v">${eur(R.cpc)}</span><span class="d">${pl(R.clicks, 'click')} entered</span></div>
        <div class="kpi"><span class="l">Cost per lead</span><span class="v">${eur(R.cpl)}</span><span class="d">${pl(R.leads, 'lead')}</span></div>
        <div class="kpi"><span class="l">Cost per booked call</span><span class="v">${eur(R.cpq)}</span><span class="d">${n(R.booked)} booked or client</span></div>
      </div>
      <div class="grid g-main-r">
        <section class="card bp"><div class="card-h"><h2>Kill rules</h2>${sheetLine('07', 'all time', false)}</div>
          ${K.stop ? `<div class="alarm" role="alert"><span class="lamp on"></span><span><b>Stop all campaigns.</b> ${esc(K.stop_reason)}. Pause every campaign and check billing.</span></div>` : ''}
          ${K.countries.filter((c) => c.pause).map((c) => `<div class="alarm" role="alert" style="margin-top:8px"><span class="lamp on"></span><span><b>Pause ${esc(c.country ? cname(c.country) : 'the untagged spend')}.</b> ${eur(c.cost)} spent with no qualified booked call.</span></div>`).join('')}
          ${K.countries.map((c) => `<div class="rule"><div class="top2"><span>${esc(c.country ? cname(c.country) : 'No country set')}</span><span class="num">${c.booked ? `${eur0(c.cost)} spent` : `${eur0(c.cost)} of ${eur0(K.country_cap)}`}</span></div>${c.booked ? `<span class="ok-t"><span class="ok-dot"></span>Cleared: ${pl(c.booked, 'call')} booked before ${eur0(K.country_cap)}</span>` : `<div class="meter${c.pause ? ' hot' : c.progress >= 0.8 ? ' warn' : ''}"><i style="width:${(c.progress * 100).toFixed(1)}%"></i></div>${!c.pause && c.progress >= 0.8 ? `<span class="warn-t">${eur0(K.country_cap - c.cost)} left before the pause rule</span>` : ''}`}</div>`).join('') || '<p class="empty">No spend entered yet</p>'}
          ${K.booked_other ? `<div class="rule"><div class="top2"><span>Other countries</span><span class="num">no spend entered</span></div><span class="ok-t"><span class="ok-dot"></span>${pl(K.booked_other, 'call')} booked</span></div>` : ''}
          <p class="note k-tot" data-booked-total="${K.booked_total}">Booked calls, all countries, all time: <b class="num">${n(K.booked_total)}</b></p>
          <div class="rule"><div class="top2"><span>This month</span><span class="num" data-month>${eur(K.month_cost)} of ${eur(K.month_cap)}</span></div><div class="meter${K.month_cap && K.month_cost >= K.month_cap ? ' hot' : K.month_cap && K.month_cost >= K.month_cap * 0.8 ? ' warn' : ''}"><i style="width:${K.month_cap ? Math.min(100, (K.month_cost / K.month_cap) * 100).toFixed(1) : 0}%"></i></div></div>
          <div class="rule"><div class="top2"><span>Stop-all ${eur(K.total_cap)}</span><span class="num">${eur(K.total)} spent, all time</span></div>${K.clients ? `<span class="ok-t"><span class="ok-dot"></span>Cleared: ${pl(K.clients, 'client')} signed</span>` : `<div class="meter${K.total >= K.total_cap ? ' hot' : K.total >= K.total_cap * 0.8 ? ' warn' : ''}"><i style="width:${Math.min(100, (K.total / K.total_cap) * 100).toFixed(1)}%"></i></div>`}</div>
          <div class="rule"><div class="top2"><span>Date stop</span><span class="num">${isoDay(K.date)} · ${daysLeft > 0 ? pl(daysLeft, 'day') + ' left' : 'reached'}</span></div></div>
          <p class="note">Pause a country at ${eur0(K.country_cap)} without a booked call. Stop all at ${eur0(K.total_cap)} or on ${isoDay(K.date)} without a client.</p>
          ${spendBars(D.rows || [], D.range)}</section>
        <section class="card"><div class="card-h"><h2>Add a day of spend</h2><span class="mono">from the Google Ads report</span></div>
          <form class="form" data-spend novalidate>
            <div class="row2"><div class="f"><label for="s-day">Day <span class="hint" data-day-h>${isoDay(today)}</span></label><input id="s-day" type="date" lang="en-GB" required value="${today}"></div>
            <div class="f"><label for="s-country">Country</label><select id="s-country"><option value="IE">Ireland</option><option value="GB">United Kingdom</option><option value="">All or not split</option></select></div></div>
            <div class="f"><label for="s-camp">Campaign</label><input id="s-camp" type="text" list="s-camps" required maxlength="80" value="${esc((D.campaigns[0] || {}).campaign || '')}" autocomplete="off"><datalist id="s-camps">${D.campaigns.map((c) => `<option value="${esc(c.campaign)}">`).join('')}</datalist></div>
            <div class="row2"><div class="f"><label for="s-cost">Cost in EUR</label><input id="s-cost" type="number" inputmode="decimal" min="0" step="0.01" required></div>
            <div class="f"><label for="s-clicks">Clicks</label><input id="s-clicks" type="number" inputmode="numeric" min="0" step="1"></div></div>
            <div class="f"><label for="s-impr">Impressions</label><input id="s-impr" type="number" inputmode="numeric" min="0" step="1"></div>
            <p class="err form-err" role="alert"></p>
            <button class="btn pri" type="submit">Save spend</button>
          </form></section>
      </div>
      ${card('Entries', D.rows.length ? `<div class="tbl-wrap"><table class="stack spend-t"><thead><tr><th>Day</th><th class="d-only">Campaign</th><th class="n">Cost</th><th class="n">Clicks</th><th class="n">CPC</th><th><span class="vh">Delete</span></th></tr></thead><tbody>${D.rows.map((r, i) => `<tr${i >= 14 && !state.spendAll ? ' hidden' : ''}><td class="head">${dday(Date.parse(r.day + 'T12:00:00Z'))}${r.country ? ` <span class="muted">${esc(r.country)}</span>` : ''}</td><td class="d-only camp-c">${esc(r.campaign)}</td><td class="n" data-l="Cost">${eur(r.cost)}</td><td class="n" data-l="Clicks">${n(r.clicks)}</td><td class="n" data-l="CPC">${r.clicks ? eur(r.cost / r.clicks) : '-'}</td><td class="n del"><button class="icon-btn" type="button" data-del-spend='${esc(JSON.stringify({ day: r.day, campaign: r.campaign, country: r.country }))}' aria-label="Delete ${esc(r.day)} ${esc(r.campaign)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg></button></td></tr>`).join('')}</tbody></table></div>${D.rows.length > 14 && !state.spendAll ? `<p style="margin:12px 0 0"><button class="linkish more-l" type="button" data-all>Show all ${n(D.rows.length)} entries</button></p>` : ''}<p class="m-only" style="margin:12px 0 0"><button class="linkish more-l" type="button" data-sp-edit aria-pressed="false">Edit entries</button></p>` : '<p class="empty">No spend entered yet. Enter each day from the Google Ads campaign report.</p>', 'manual, EUR')}`;
    $('#s-day', v).addEventListener('input', (e) => { $('[data-day-h]', v).textContent = e.target.value ? isoDay(e.target.value) : ''; });
    const allB = $('[data-all]', v); if (allB) allB.addEventListener('click', () => { state.spendAll = true; route(); });
    const eB = $('[data-sp-edit]', v); if (eB) eB.addEventListener('click', () => { const on = eB.getAttribute('aria-pressed') !== 'true'; eB.setAttribute('aria-pressed', String(on)); eB.textContent = on ? 'Done' : 'Edit entries'; $('table.spend-t', v).classList.toggle('editing', on); });
    $('[data-spend]', v).addEventListener('submit', async (e) => {
      e.preventDefault();
      const err = $('.err', e.target), cost = $('#s-cost', v).value, camp = $('#s-camp', v).value.trim();
      if (!camp || cost === '') { err.textContent = 'Enter the campaign and the cost.'; return; }
      try { await call('/spend', { method: 'PUT', noRange: true, body: { day: $('#s-day', v).value, campaign: camp, country: $('#s-country', v).value, cost: +cost, clicks: +$('#s-clicks', v).value || 0, impressions: +$('#s-impr', v).value || 0 } }); toast('Spend saved'); route(); } catch (x) { err.textContent = x.message; }
    });
    $$('[data-del-spend]', v).forEach((b) => b.addEventListener('click', async () => {
      const k = JSON.parse(b.dataset.delSpend);
      if (!confirm(`Delete ${k.day} ${k.campaign}?`)) return;
      try { await call(`/spend?day=${encodeURIComponent(k.day)}&campaign=${encodeURIComponent(k.campaign)}&country=${encodeURIComponent(k.country || '')}`, { method: 'DELETE', noRange: true }); route(); } catch (x) { toast(x.message); }
    }));
  };

  /* settings */
  VIEWS.settings = async (v, _, alive) => {
    const M = await call('/me', { noRange: true });
    if (!alive()) return;
    state.settings = M.settings;
    const S = M.settings, pushOk = 'serviceWorker' in navigator && 'PushManager' in w && 'Notification' in w;
    let sub = null;
    if (pushOk) { try { const reg = await navigator.serviceWorker.getRegistration('/admin/'); sub = reg && (await reg.pushManager.getSubscription()); } catch (e) {} }
    const ios = /iPhone|iPad/.test(navigator.userAgent), standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    v.innerHTML = `
      <section class="card"><div class="card-h"><h2>This device</h2></div>
        <div class="toggle"><div><b>Alerts for new leads</b><p>${pushOk ? (ios && !standalone ? 'On iPhone, add the app to the home screen first, then turn this on' : 'A notification when the form is sent') : 'This browser does not support notifications.'}</p></div><label class="switch"><input type="checkbox" data-push${sub ? ' checked' : ''}${pushOk ? '' : ' disabled'} aria-label="Alerts for new leads"><i></i></label></div>
        <div class="toggle"><div><b>Leave my visits out</b><p>Visits to adriancapraru.com from this browser are not counted</p></div><label class="switch"><input type="checkbox" data-internal${LS.get('ac-internal') === '1' ? ' checked' : ''} aria-label="Leave my visits out"><i></i></label></div>
        <div class="toggle"><div><b>Show test traffic</b><p>Visits with gclid=test or utm_source=test, and @example.com leads</p></div><label class="switch"><input type="checkbox" data-test${state.test ? ' checked' : ''} aria-label="Show test traffic"><i></i></label></div>
      </section>
      <section class="card" data-reporting><div class="card-h"><h2>Reporting</h2><span class="mono">saved on the server</span></div>
        <form class="form" data-settings>
          <div class="f"><label for="st-tz">Time zone for days, hours, the heatmap and the digests (default Europe/Dublin, where the ads run)</label><input id="st-tz" type="text" value="${esc(S.tz)}"></div>
          <div class="row2"><div class="f"><label for="st-cq">Qualified call conversion</label><input id="st-cq" type="text" value="${esc(S.conv_qualified)}"></div>
          <div class="f"><label for="st-cc">Client conversion</label><input id="st-cc" type="text" value="${esc(S.conv_client)}"></div></div>
          <div class="row2"><div class="f"><label for="st-k1">Pause a country at (EUR)</label><input id="st-k1" type="number" value="${esc(S.kill_country_eur)}"></div>
          <div class="f"><label for="st-k2">Stop everything at (EUR)</label><input id="st-k2" type="number" value="${esc(S.kill_total_eur)}"></div></div>
          <div class="f"><label for="st-cap">Monthly ad budget cap (EUR), for the 80% and 100% alerts</label><input id="st-cap" type="number" min="0" step="1" value="${esc(S.monthly_cap_eur || '')}"></div>
          <div class="f"><label for="st-kd">Stop date with no signed client <span class="hint dh">${isoDay(S.kill_date)}</span></label><input id="st-kd" type="date" lang="en-GB" value="${esc(S.kill_date)}"></div>
          <div class="btns"><button class="btn pri" type="submit">Save settings</button></div>
        </form><p class="note">Conversion names must match the offline conversion actions in Google Ads exactly.</p></section>
      <section class="card"><div class="card-h"><h2>Install on a phone</h2></div>
        <p class="sec" style="margin:0 0 8px">Android, Chrome: open this page, menu, Install app (or Add to home screen).</p>
        <p class="sec" style="margin:0">iPhone, Safari: open this page, Share, Add to Home Screen. Alerts work from the installed app on iOS 16.4 and later.</p></section>
      <button class="btn" type="button" data-so>${icon('out')}Sign out</button>`;
    $('[data-internal]', v).addEventListener('change', (e) => { LS.set('ac-internal', e.target.checked ? '1' : null); toast(e.target.checked ? 'Your visits are left out' : 'Your visits are counted'); });
    $('[data-test]', v).addEventListener('change', (e) => { state.test = e.target.checked; LS.set('ac-admin-test', state.test ? '1' : null); toast(state.test ? 'Test traffic shown' : 'Test traffic hidden'); });
    $('[data-so]', v).addEventListener('click', () => signOut());
    $('[data-settings]', v).addEventListener('submit', async (e) => {
      e.preventDefault();
      try { await call('/settings', { method: 'PUT', noRange: true, body: { tz: $('#st-tz', v).value.trim(), conv_qualified: $('#st-cq', v).value.trim(), conv_client: $('#st-cc', v).value.trim(), kill_country_eur: $('#st-k1', v).value, kill_total_eur: $('#st-k2', v).value, kill_date: $('#st-kd', v).value, monthly_cap_eur: $('#st-cap', v).value } }); state.settings = null; toast('Settings saved'); } catch (x) { toast(x.message); }
    });
    $('[data-push]', v).addEventListener('change', async (e) => {
      const on = e.target.checked;
      try {
        const reg = await navigator.serviceWorker.ready;
        if (on) {
          const { key } = await call('/push', { noRange: true });
          if (!key) throw new Error('Push keys are not set on the server yet (scripts/set-keys.mjs).');
          if ((await Notification.requestPermission()) !== 'granted') throw new Error('Notifications are blocked for this site.');
          const s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: b64u(key) });
          await call('/push', { method: 'POST', noRange: true, body: { subscription: s.toJSON(), label: `${navigator.platform || ''} ${new Date().toISOString().slice(0, 10)}` } });
          toast('Lead alerts on');
        } else {
          const s = await reg.pushManager.getSubscription();
          if (s) { await call('/push', { method: 'DELETE', noRange: true, body: { endpoint: s.endpoint } }); await s.unsubscribe(); }
          toast('Lead alerts off');
        }
      } catch (x) { e.target.checked = !on; toast(x.message); }
    });
    await alertSettings(v);
  };
  const b64u = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };


  /* ---------- round 24: alerts, trends, insights, the Analyst ---------- */
  const SEV = { critical: 'Critical', high: 'High priority', warning: 'Warning', info: 'Info' };
  const KIND_L = { lead: 'Lead', site_down: 'Site down', ad_untagged: 'Ad tagging', form_errors: 'Form', kill_rule: 'Kill rule', spend_cap: 'Spend', traffic_spike: 'Traffic', traffic_drop: 'Traffic', keyword_waste: 'Keywords', digest_daily: 'Daily digest', digest_weekly: 'Weekly digest', test: 'Test' };
  // one unread count (and one needs-action count) for the bell, the phone tab, the app badge, the chips and Needs action
  function setUnread(c, na) {
    $$('[data-unread]').forEach((x) => { x.textContent = c ? (c > 99 ? '99+' : String(c)) : x.closest('.chip') ? '0' : ''; });
    $$('[data-unread-text]').forEach((x) => { x.textContent = n(c || 0); });
    if (na != null) $$('[data-needs-action]').forEach((x) => { x.textContent = n(na); });
    const b = $('[data-bell]'); if (b) b.setAttribute('aria-label', c ? `Alerts, ${c} unread` : 'Alerts, none unread');
    try { if (navigator.setAppBadge) { if (c) navigator.setAppBadge(c); else navigator.clearAppBadge(); } } catch (e) {}
  }
  async function refreshAlerts() { try { const A = await call('/alerts', { noRange: true }); state.alerts = A; setUnread(A.unread, A.needs_action); return A; } catch (e) { return state.alerts || null; } }
  const markRead = (ids) => call('/alerts/read', { method: 'POST', noRange: true, body: ids === 'all' ? { all: true } : { ids } }).then((r) => { setUnread(r.unread, r.needs_action); return r; }).catch(() => null);
  // page versions (?g=orders) never break across lines
  const tok = (t) => esc(t).replace(/\?g=[\w-]+/g, (m) => `<span class="nw">${m}</span>`);
  const alertLink = (a) => (a.data && a.data.link) || '#alerts';
  // a change mark: up or down against the earlier period, coloured by whether that is good (inv: lower is better)
  const chg = (a, b, inv, fmt, short) => {
    if (a == null || b == null || !isFinite(a) || !isFinite(b)) return '<span class="chg">no earlier data</span>';
    if (a === b) return '<span class="chg">same as before</span>';
    if (!b) return '<span class="chg">no earlier data</span>';
    const p = ((a - b) / Math.abs(b)) * 100, good = (a > b) !== !!inv;
    return `<span class="chg"><span class="${good ? 'up' : 'dn'} ${a > b ? 'ar-u' : 'ar-d'}">${a > b ? '+' : ''}${Math.abs(p) >= 300 ? (fmt ? fmt(a - b) : n(a - b)) : NF.format(Math.round(p)) + '%'}</span>${short ? '' : ` vs ${prior()}`}</span>`;
  };
  const pp = (x) => `${x >= 0 ? '+' : ''}${NP.format(x * 100)} pts`;

  // Needs attention: open critical, high and warning alerts, newest first after severity
  const attention = (A) => {
    if (!A || !A.open || !A.open.length) return '';
    const seen = new Map(), U = [];
    for (const a of A.open) { const k = a.kind + '|' + a.title, s0 = seen.get(k); if (s0) { s0.ids.push(a.id); continue; } const it = { ...a, ids: [a.id] }; seen.set(k, it); U.push(it); }
    const L = U.slice(0, matchMedia('(max-width: 719px)').matches ? 3 : 4);
    return `<section class="attn" aria-labelledby="attn-h"><div class="attn-h"><h2 id="attn-h">Needs action <b class="num" data-needs-action>${n(A.needs_action)}</b></h2><a class="ulink" href="#alerts">All alerts, <span data-unread-text>${n(A.unread)}</span> unread</a></div>
      <ul>${L.map((a) => `<li class="sev-${esc(a.severity)}"><a href="${esc(alertLink(a))}" data-alert="${esc(a.ids.join(','))}"><span class="sv"><i aria-hidden="true"></i>${SEV[a.severity] || ''}</span><span class="tt">${esc(a.title)}</span><span class="bd">${tok(a.body)}</span><span class="wh">${when(a.ts)}</span></a></li>`).join('')}</ul></section>`;
  };
  d.addEventListener('click', (e) => { const a = e.target.closest('a[data-alert]'); if (a) markRead(a.dataset.alert.split(',')); });

  // the Analyst: three findings and three actions from the aggregated numbers, each with the figure it cites
  const analyst = (B) => {
    if (!B) return '';
    const head = `<div class="card-h"><h2>Analyst</h2><span class="mono">${B.latest ? `${B.latest.kind === 'weekly' ? `Weekly briefing for ${B.latest.input && B.latest.input.from_day ? `${isoDay(B.latest.input.from_day)} to ` : ''}${isoDay(B.latest.day)}` : `Daily briefing for ${isoDay(B.latest.day)}`}` : 'daily at 08:00, Dublin time'}</span></div>`;
    const howTo = `<p class="sec">It turns on when the Worker has an Anthropic API key. Run this in <span class="mono">website/analytics-worker</span> and paste the key when asked:</p>
      <pre class="cmd"><code>npx wrangler secret put ANTHROPIC_API_KEY</code></pre>`;
    if (!B.enabled && !B.latest) return `<section class="card analyst">${head}<div class="teach"><p>A short daily read of the numbers: three findings and three actions, each citing the exact figure it rests on. Only totals and rates are sent (no names, emails or visit details), and a reply with any figure that is not in the data is rejected.</p>
      ${howTo}<p class="note">Model ${esc(B.model || 'claude-haiku-4-5')}. About a cent a day.</p></div></section>`;
    if (!B.latest) return `<section class="card analyst">${head}<p class="empty">${B.last_error ? `The last reply was rejected: ${esc(B.last_error)} It runs again at 08:17.` : 'The first briefing arrives at 08:17 tomorrow.'}</p><button class="btn sm" type="button" data-brief-run>Run it now</button></section>`;
    const ML = { visits: 'Visits', visits_prev: 'Visits before', ad_visits: 'Ad visits', ad_visits_prev: 'Ad visits before', engaged_rate_pct: 'Engaged rate %', engaged_rate_pct_prev: 'Engaged rate % before', form_starts: 'Form starts', form_starts_prev: 'Form starts before', leads: 'Leads', leads_prev: 'Leads before', qualified_leads: 'Passed form check', lead_rate_pct: 'Lead rate %', lead_rate_pct_prev: 'Lead rate % before', spend_eur: 'Spend', spend_eur_prev: 'Spend before', month_spend_eur: 'Spend this month', month_cap_eur: 'Monthly cap', cost_per_lead_eur: 'Cost per lead', 'keywords_14d.visits': 'Keyword visits, 14 days', 'keywords_14d.form_starts': 'Keyword form starts, 14 days', 'keywords_14d.leads': 'Keyword leads, 14 days', 'pages_30d.visits': 'Page visits, 30 days', 'pages_30d.leads': 'Page leads, 30 days', 'pages_30d.lead_rate_pct': 'Page lead rate %, 30 days' };
    const L = B.latest.body, cite = (x) => `<span class="cite" title="${esc(x.metric)}">${esc(ML[x.metric] || x.metric.replace(/_/g, ' '))} <b class="num">${esc(/_eur(_prev)?$/.test(x.metric) && isFinite(parseFloat(String(x.figure).replace(/[^\d.-]/g, ''))) ? eur(parseFloat(String(x.figure).replace(/[^\d.-]/g, ''))) : x.figure)}</b></span>`;
    const hist = B.history.filter((h) => h.ok && h.id !== B.latest.id).slice(0, 6);
    return `<section class="card analyst">${head}<div class="an-cols"><div><h3>Findings</h3><ol>${L.findings.map((x) => `<li><p>${esc(x.text)}</p>${cite(x)}</li>`).join('')}</ol></div>
      <div><h3>Actions</h3><ol>${L.actions.map((x) => `<li><p>${esc(x.text)}</p>${cite(x)}</li>`).join('')}</ol></div></div>
      ${hist.length ? `<details class="an-hist"><summary>Earlier briefings</summary><ul>${hist.map((h) => `<li><b>${isoDay(h.day)}</b> ${esc(h.body.findings[0].text)}</li>`).join('')}</ul></details>` : ''}
      <p class="note">Model: ${esc(B.latest.model || '')}. Checked: every figure is in the data sent.</p>${B.enabled ? '' : `<details class="an-hist"><summary>Turn on the daily briefing</summary>${howTo}</details>`}</section>`;
  };

  // pulse: live now and today against the same weekday last week, up to this time
  const pulseCard = (P) => `<section class="card pulse"><div class="card-h"><h2>Right now</h2><span class="mono">today against ${esc(dt(Date.now() - 7 * 864e5, { weekday: 'long' }))} last week, to ${dtime(Date.now())}</span></div>
    <div class="pl-row"><div class="pl-live"><span class="lamp${P.live.visitors ? ' on' : ''}"></span><b class="num" data-pl-live>${n(P.live.visitors)}</b><span>on the site now${P.live.ad ? `, ${n(P.live.ad)} from ads` : ''}</span></div>
    ${[['Visits', P.today.visits, P.lastweek.visits], ['Ad visits', P.today.ad, P.lastweek.ad], ['Form starts', P.today.fs, P.lastweek.fs], ['Leads', P.today.leads, P.lastweek.leads]].map(([l, a, b]) => `<div class="pl-m"><span class="l">${l}</span><b class="num">${n(a)}</b><span class="chg">${a === b ? 'same' : `<span class="${a > b ? 'up ar-u' : 'dn ar-d'}">${a > b ? '+' : ''}${n(a - b)}</span>`} vs ${n(b)}</span></div>`).join('')}</div></section>`;

  /* trends */
  const TM = [
    ['visits', 'Visits', (x) => x.visits, (v) => n(v), false],
    ['ad', 'Ad visits', (x) => x.ad, (v) => n(v), false],
    ['engaged_rate', 'Engaged rate', (x) => (x.visits ? x.engaged / x.visits : null), (v) => (v == null ? '-' : NP.format(v * 100) + '%'), false],
    ['fs_rate', 'Form start rate', (x) => (x.visits ? x.fs / x.visits : null), (v) => (v == null ? '-' : NP.format(v * 100) + '%'), false],
    ['lead_rate', 'Lead rate', (x) => (x.visits ? x.leads / x.visits : null), (v) => (v == null ? '-' : NP.format(v * 100) + '%'), false],
    ['leads', 'Leads', (x) => x.leads, (v) => n(v), false],
    ['cpl', 'Cost per lead', (x) => (x.leads ? x.cost / x.leads : null), (v) => eur(v), true],
    ['cost', 'Ad spend', (x) => x.cost, (v) => eur(v), true],
  ];
  const sumRows = (rows) => rows.reduce((t, r) => { for (const k of ['visits', 'ad', 'engaged', 'fs', 'leads', 'qualified', 'cost']) t[k] += r[k] || 0; return t; }, { visits: 0, ad: 0, engaged: 0, fs: 0, leads: 0, qualified: 0, cost: 0 });
  // Monday weeks from day rows
  const toWeeks = (days) => { const m = new Map(); for (const r of days) { const t = Date.parse(r.day + 'T12:00:00Z'), dow = (new Date(t).getUTCDay() + 6) % 7, k = new Date(t - dow * 864e5).toISOString().slice(0, 10); if (!m.has(k)) m.set(k, []); m.get(k).push(r); } return [...m.entries()].map(([k, rs]) => ({ day: k, ...sumRows(rs), n: rs.length })); };
  // 7-day rolling average; it starts once 7 days of data exist (days before the first visit are not counted as zeros)
  const roll7 = (days, f, rate) => { const fd = days.findIndex((x) => x.visits); return days.map((_, i) => { if (i < 6 || fd < 0 || i - 6 < fd) return null; const w = sumRows(days.slice(i - 6, i + 1)); const v = f(w); return v == null || rate ? v : v / 7; }); };
  function trendChart(el, pts, opt) {
    const draw = () => {
      const W = Math.max(280, el.clientWidth), H = matchMedia('(min-width: 1024px)').matches ? 280 : 200, P = { l: 44, r: 10, t: 12, b: 26 };
      const vals = pts.map((p) => p.v).concat(pts.map((p) => p.avg), pts.map((p) => p.prev)).filter((v) => v != null && isFinite(v));
      const nice = opt.rate ? Math.max(0.01, Math.ceil(Math.max(0.001, ...vals) * 1.15 * 100) / 100) : niceMax(Math.max(1, ...vals));
      const band = (W - P.l - P.r) / Math.max(1, pts.length);
      const x = opt.bars ? (i) => P.l + 6 + (i + 0.5) * ((W - P.l - P.r - 6) / Math.max(1, pts.length)) : (i) => P.l + 6 + (pts.length < 2 ? (W - P.l - P.r - 6) / 2 : (i * (W - P.l - P.r - 6)) / (pts.length - 1));
      const y = (v) => H - P.b - (v / nice) * (H - P.t - P.b);
      const line = (k) => { let s = '', on = false; pts.forEach((p, i) => { const v = p[k]; if (v == null || !isFinite(v)) { on = false; return; } s += `${on ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`; on = true; }); return s; };
      const every = Math.ceil(pts.length / Math.max(2, Math.floor((W - P.l) / 70)));
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(opt.label)}">
        ${[0, nice / 2, nice].map((t) => `<line class="grid-l" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text class="axis" x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${esc(opt.fmt(t))}</text>`).join('')}
        ${pts.map((p, i) => (i % every === 0 || i === pts.length - 1) && !(i !== pts.length - 1 && pts.length - 1 - i < every) ? `<text class="axis" x="${x(i)}" y="${H - 6}" text-anchor="middle">${esc(opt.xl(p))}</text>` : '').join('')}
        ${opt.bars ? pts.map((p, i) => (p.v == null ? '' : `<rect class="tbar" x="${(x(i) - Math.max(1, band / 2 - 2)).toFixed(1)}" width="${Math.max(2, band - 4).toFixed(1)}" y="${y(p.v).toFixed(1)}" height="${Math.max(0, H - P.b - y(p.v)).toFixed(1)}"/>`)).join('') : `<path class="tline" d="${line('v')}"/>`}
        ${pts.some((p) => p.prev != null) ? `<path class="tprev" d="${line('prev')}"/>` : ''}
        ${pts.some((p) => p.avg != null) ? `<path class="tavg" d="${line('avg')}"/>` : ''}
      </svg>`;
    };
    draw(); observeWidth(el, draw);
  }
  VIEWS.trends = async (v, _, alive) => {
    const ts = state.tr || (state.tr = { m: 'visits', unit: 'day', cmp: false });
    const [D, Wh, V, F] = await Promise.all([call('/trends'), call('/when'), call('/variants'), call('/funnel-trend')]);
    if (!alive()) return;
    const days = D.days.filter((x) => !x.lead_in), all7 = D.days;
    let prevDays = null;
    if (ts.cmp) {
      const len = D.to - D.from, dd0 = (ms) => new Date(ms).toLocaleDateString('en-CA', { timeZone: TZ() });
      try { const P = await call(`/trends?from=${dd0(D.from - len)}&to=${dd0(D.from - 864e5)}`, { noRange: true }); prevDays = P.days.filter((x) => !x.lead_in); } catch (e) { prevDays = null; }
      if (!alive()) return;
    }
    const tile = ([k, l, f, fmt, inv]) => { const a = f(D.total), b = f(D.prev); const sp = days.map(f).map((x) => (x == null ? 0 : x)); return `<button type="button" class="kpi" data-tm="${k}" aria-pressed="${ts.m === k}"><span class="l">${l}</span><span class="v">${fmt(a)}</span><span class="d">${/rate/.test(k) ? dpts(a, b, true) : chg(a, b, inv, null, true)}</span>${spark(sp)}</button>`; };
    const M = TM.find((m) => m[0] === ts.m) || TM[0], rate = /rate/.test(M[0]);
    const pts = ts.unit === 'week'
      ? toWeeks(days).map((w, i, arr) => ({ t: w.day, v: M[2](w), prev: prevDays ? (toWeeks(prevDays)[i] ? M[2](toWeeks(prevDays)[i]) : null) : null, partial: w.n < 7 && i === arr.length - 1 }))
      : days.map((r, i) => { const idx = all7.indexOf(r); return { t: r.day, v: M[2](r), avg: roll7(all7, M[2], rate || M[0] === 'cpl')[idx], prev: prevDays && prevDays[i] ? M[2](prevDays[i]) : null }; });
    const dn = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], order = [1, 2, 3, 4, 5, 6, 0];
    const hmKey = state.hmk || 'ad', G = Wh[hmKey];
    // phones: 4-hour buckets (6 columns) so each cell is big enough to read; desktop: every hour
    const BK = matchMedia('(max-width: 719px)').matches ? 4 : 1, NB = 24 / BK, GB = G.map((row) => Array.from({ length: NB }, (_, b) => row.slice(b * BK, b * BK + BK).reduce((a, x) => a + x, 0))), mx = Math.max(1, ...GB.flat());
    const hh = (h) => String(h).padStart(2, '0');
    let best = { n: 0 }; order.forEach((w2) => G[w2].forEach((c, h) => { if (c > best.n) best = { n: c, w: w2, h }; }));
    const rows = V.rows || [];
    const stepL = { visits: 'Landing', scroll50: 'Read half', calculator: 'Calculator', form_start: 'Form start', form_submit: 'Submitted', qualified: 'Passed check', booking: 'Booking link clicks' };
    // round 28: the same 6 weeks on every screen (a week with no visits at the start is dropped)
    const wk0 = (F.weeks || []).slice(-6), first = wk0.findIndex((x) => x.visits), wk = first < 0 ? wk0 : wk0.slice(first);
    v.innerHTML = `
      <div class="kpis k7">${TM.map(tile).join('')}</div>
      <p class="note k7-n">${rangeLabel().replace(/^./, (c) => c.toUpperCase())} against the ${esc(prior())}. Pick a tile to chart it.</p>
      <section class="card"><div class="card-h"><h2>${M[1]}${ts.unit === 'week' ? ', by week' : ', by day'}</h2>
        <div class="tr-ctl"><div class="seg sm" role="group" aria-label="Group by"><button type="button" data-unit="day" aria-pressed="${ts.unit === 'day'}">Daily</button><button type="button" data-unit="week" aria-pressed="${ts.unit === 'week'}">Weekly</button></div>
        <label class="cmp"><input type="checkbox" data-cmp${ts.cmp ? ' checked' : ''}> Compare with the ${esc(prior())}</label></div></div>
        <div class="chart" data-tchart></div>
        <div class="legend"><span><i></i>${ts.unit === 'week' ? 'per week' : 'per day'}</span>${ts.unit === 'day' ? '<span><i class="avg"></i>7-day rolling average</span>' : ''}${ts.cmp ? `<span><i class="prev"></i>${esc(prior())}</span>` : ''}</div></section>
      <div class="grid g2">
        <section class="card"><div class="card-h"><h2>When</h2><div class="seg sm" role="group" aria-label="Show"><button type="button" data-hm="ad" aria-pressed="${hmKey === 'ad'}">Ad visits</button><button type="button" data-hm="leads" aria-pressed="${hmKey === 'leads'}">Leads</button></div></div>
          <div class="hm" style="--nb:${NB}" role="img" aria-label="${hmKey === 'ad' ? 'Ad visits' : 'Leads'} by weekday and hour, ${rangeLabel()}${best.n ? `, busiest ${dn[best.w]} ${String(best.h).padStart(2, '0')}:00` : ''}">
            <span></span>${Array.from({ length: NB }, (_, b) => `<span class="hx">${BK > 1 || b % 6 === 0 ? hh(b * BK) : ''}</span>`).join('')}
            ${order.map((w2) => `<span class="hy">${dn[w2]}</span>${GB[w2].map((c, b) => `<i style="--a:${c ? (0.12 + (c / mx) * 0.88).toFixed(2) : 0}" title="${dn[w2]} ${hh(b * BK)}:00${BK > 1 ? ` to ${hh((b + 1) * BK % 24)}:00` : ''}, ${n(c)} ${hmKey === 'ad' ? 'ad visits' : 'leads'}"></i>`).join('')}`).join('')}
          </div>
          <p class="note">${best.n ? `Busiest: ${dn[best.w]} ${String(best.h).padStart(2, '0')}:00 to ${String((best.h + 1) % 24).padStart(2, '0')}:00, ${pl(best.n, hmKey === 'ad' ? 'ad visit' : 'lead')}. ` : 'No data in this period. '}${BK > 1 ? '4-hour blocks on a phone; every hour on a wider screen. ' : ''}Hours in ${esc(TZ())} time. Use it for the ad schedule.</p></section>
        <section class="card"><div class="card-h"><h2>Page versions</h2><span class="mono">lead rate, ${rangeLabel()}</span></div>
          ${rows.length ? `<ul class="vr">${rows.map((r) => `<li><div class="vr-h"><span class="k">${r.variant === 'default' ? 'Default page' : `?g=${esc(r.variant)}`}</span><b class="num">${NP.format(r.rate * 100)}%</b></div>
            <div class="vr-bar"><i style="width:${Math.min(100, (r.rate / Math.max(0.0001, ...rows.map((x) => x.rate))) * 100).toFixed(1)}%"></i></div>
            <div class="vr-m"><span class="num">${pl(r.leads, 'lead')} from ${pl(r.visits, 'visit')}</span>${r.test ? `<span class="num">${pp(r.test.diff)} vs default</span>` : '<span>baseline</span>'}</div>
            ${r.test ? `<p class="vr-note v-${esc(r.test.verdict)}"${r.test.stat ? ` title="${esc(r.test.stat)}"` : ''}>${esc(r.test.note)}</p>` : ''}</li>`).join('')}</ul>` : '<p class="empty">No visits to /automation/ in this period</p>'}
          <p class="note">Two-proportion test against the default page. Under ${n(V.min_visits)} visits a page, or ${n(V.min_leads)} leads in total, the note says it is too early.</p></section>
      </div>
      <section class="card" data-weeks="${wk.length}"><div class="card-h"><h2>Funnel by week</h2><span class="mono">/automation/, last ${pl(wk.length, 'week')}</span></div>
        ${wk.some((w2) => w2.visits) ? `<ul class="fw-cards m-show" data-fw-cards>${F.steps.map((s, i) => { const full = wk.filter((w2) => Date.parse(w2.week + 'T00:00:00Z') + 7 * 864e5 <= Date.now()), L = full[full.length - 1] || wk[wk.length - 1], P = full[full.length - 2]; return `<li><span class="k">${stepL[s]}</span><span class="v num">${n(L[s])}<small>week of ${esc(dday(Date.parse(L.week + 'T12:00:00Z')))}${P ? `, ${n(P[s])} the week before` : ''}</small></span>${spark(wk.map((w2) => w2[s]))}</li>`; }).join('')}</ul><div class="ft-wrap d-show"><table class="ft"><thead><tr><th>Step</th>${wk.map((w2) => `<th class="n">${esc(dday(Date.parse(w2.week + 'T12:00:00Z')))}</th>`).join('')}<th class="n">Trend</th></tr></thead><tbody>${F.steps.map((s, i) => `<tr><th scope="row">${stepL[s]}</th>${wk.map((w2) => `<td class="n">${n(w2[s])}${i ? `<small>${w2[F.steps[i - 1]] ? NF.format(Math.round((w2[s] / w2[F.steps[i - 1]]) * 100)) + '%' : ''}</small>` : ''}</td>`).join('')}<td class="n sp">${spark(wk.map((w2) => (i ? (w2.visits ? w2[s] / w2.visits : 0) : w2[s])))}</td></tr>`).join('')}</tbody></table></div>
        <ul class="drops">${(F.variants || []).filter((x) => x.worst).map((x) => `<li><b>${x.variant === 'default' ? 'Default page' : `?g=${esc(x.variant)}`}</b> loses most from ${stepL[x.worst.from].toLowerCase()} to ${stepL[x.worst.to].toLowerCase()}: ${NF.format(Math.round(x.worst.loss * 100))}% drop out there (${rangeLabel()}).</li>`).join('')}</ul>` : '<p class="empty">No landing visits in these weeks yet. The table fills week by week once the ads run.</p>'}
        <p class="note">Each cell: visits that reached the step, and under it the share of the step before. On a phone: the latest full week and the ${pl(wk.length, 'week')} trend. Booking link clicks count clicks on the booking link, a different metric from Call booked (leads with a booked call).</p></section>`;
    trendChart($('[data-tchart]', v), pts, { label: `${M[1]} ${rangeLabel()}`, rate, fmt: rate ? (x) => NF.format(Math.round(x * 100)) + '%' : M[0] === 'cpl' || M[0] === 'cost' ? (x) => eur0(x).replace(/\.00$/, '') : (x) => n(x), xl: (p) => dax(Date.parse(p.t + 'T12:00:00Z')), bars: !rate && M[0] !== 'cpl' && ts.unit === 'day' });
    $$('[data-tm]', v).forEach((b) => b.addEventListener('click', () => { ts.m = b.dataset.tm; route(); }));
    $$('[data-unit]', v).forEach((b) => b.addEventListener('click', () => { ts.unit = b.dataset.unit; route(); }));
    $('[data-cmp]', v).addEventListener('change', (e) => { ts.cmp = e.target.checked; route(); });
    $$('[data-hm]', v).forEach((b) => b.addEventListener('click', () => { state.hmk = b.dataset.hm; route(); }));
  };

  /* keywords: trends appended under the table */
  async function kwTrendCards(v, alive) {
    const K = await call('/kw-trends');
    if (!alive()) return;
    const box = d.createElement('div'); box.className = 'grid g2 kw-tr';
    const MTL = { e: 'Exact', p: 'Phrase', b: 'Broad', '': 'Not set' };
    box.innerHTML = `<div class="kw-col">
      ${card('Rising', K.rising.length ? `<ul class="rank plain">${K.rising.map((r) => `<li><span class="k">${esc(r.kw)}</span><span class="v">${n(r.visits)}<small class="up ar-u">${r.prev ? '+' + NF.format(Math.round(((r.visits - r.prev) / r.prev) * 100)) + '%' : 'new'}</small></span></li>`).join('')}</ul>` : '<p class="empty">No keyword grew by half or more this week (5 visits minimum).</p>', 'ad visits, last 7 days against the 7 before')}
      ${card('Wasting', K.wasting.length ? `<ul class="rank plain">${K.wasting.map((r) => `<li><span class="k">${esc(r.kw)}</span><span class="v">${n(r.visits)}<small>0 form starts</small></span></li>`).join('')}</ul><p class="note">Candidates to pause or add as negatives.</p>` : '<p class="empty">No keyword has 25 or more visits without a form start in 14 days.</p>', '25+ visits, 0 form starts, 14 days')}
      ${card('Match types', K.match.length ? `<div class="ft-wrap"><table class="mt-t"><thead><tr><th>Match</th><th class="n">Visits</th><th class="n">Form starts</th><th class="n">Leads</th><th class="n">Rate</th></tr></thead><tbody>${K.match.map((r) => `<tr><th scope="row">${MTL[r.mt] || esc(r.mt)}</th><td class="n">${n(r.visits)}</td><td class="n">${n(r.form_starts)}</td><td class="n">${n(r.leads)}</td><td class="n">${pct(r.leads, r.visits)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No keyword visits in this period</p>', rangeLabel())}</div><div class="kw-col">
      ${card('Keyword trend', K.series.length ? `<ul class="kw-sp">${K.series.map((s) => `<li><span class="k">${esc(s.kw)}</span>${spark(s.visits)}<span class="v num">${n(s.visits.reduce((a, x) => a + x, 0))}<small>${pl(s.leads.reduce((a, x) => a + x, 0), 'lead')}</small></span></li>`).join('')}</ul>` : '<p class="empty">No keyword visits yet</p>', `ad visits per week, ${rangeLabel()}`)}</div>`;
    v.appendChild(box);
  }

  /* audience */
  VIEWS.audience = async (v, _, alive) => {
    const D = await call('/audience');
    if (!alive()) return;
    const list = (rows, kf) => (rows.length ? `<ul class="rank">${rows.map((r, i) => `<li${i >= 8 ? ' hidden' : ''}><span class="k">${kf(r.k)}</span><span class="v">${n(r.n)}${r.prev >= 5 ? `<small><span class="${r.n >= r.prev ? 'up ar-u' : 'dn ar-d'}">${r.n >= r.prev ? '+' : ''}${NF.format(Math.round(((r.n - r.prev) / r.prev) * 100))}%</span></small>` : ''}</span><span class="bar"><i class="${i ? 'mut' : ''}" style="width:${((r.n / Math.max(1, rows[0].n)) * 100).toFixed(1)}%"></i></span></li>`).join('')}</ul>${rows.length > 8 ? `<button class="linkish more-l" type="button" data-rank-more>Show all ${n(rows.length)}</button>` : ''}` : '<p class="empty">No visits in this period</p>');
    const C = D.consented, rows0 = [...D.device, ...D.country, ...D.city].some((r) => r.prev >= 5);
    v.innerHTML = `<div class="grid g2 eq">
      ${card('Devices', list(D.device, (k) => esc(k)), `visits, ${rangeLabel()}${rows0 ? `; change vs ${prior()}` : ""}`)}
      ${card('Returning visitors', C.visitors ? `<div class="big"><b class="num">${pct(C.returning, C.visitors)}</b><span>${n(C.returning)} of ${pl(C.visitors, 'consented visitor')} came back the same day</span></div>` : '<p class="empty">No consented visits in this period.</p>', 'consented visitors only')}
      ${card('Countries', list(D.country, (k) => esc(cname(k))), `visits, ${rangeLabel()}${rows0 ? `; change vs ${prior()}` : ""}`)}
      ${card('Cities', list(D.city, (k) => esc(k.replace(/, (\w\w)$/, (m2, cc) => `, ${cname(cc)}`))), `visits, ${rangeLabel()}${rows0 ? `; change vs ${prior()}` : ""}`)}
    </div>
    <p class="note">Returning visitors count only visitors who accepted on the consent banner: their visit carries a random id for the browser session, and no id is kept across days, so "returning" means a second visit the same day.</p>`;
  };

  /* content */
  VIEWS.content = async (v, _, alive) => {
    const D = await call('/content');
    if (!alive()) return;
    const S = D.scroll || {}, pv = D.pageviews || 0, C = D.conversions || {};
    const steps = [['Reached 25%', S.s25], ['Reached 50%', S.s50], ['Reached 75%', S.s75], ['Reached the end', S.s100]];
    v.innerHTML = `
      <div class="kpis">
        <div class="kpi"><span class="l">Page views</span><span class="v">${n(pv)}</span><span class="d">/automation/</span></div>
        <div class="kpi"><span class="l">Read half the page</span><span class="v">${pct(S.s50 || 0, pv)}</span><span class="d">${n(S.s50 || 0)} views</span></div>
        <div class="kpi"><span class="l">Experience button</span><span class="v">${pct(D.experience_visits, D.landings)}</span><span class="d">${pl(D.experience_visits, 'visit')} clicked it</span></div>
        <div class="kpi"><span class="l">Booking clicks</span><span class="v">${n(C.booking_click || 0)}</span><span class="d">${n(C.expand_click || 0)} expand-link clicks</span></div>
      </div>
      <div class="grid g2 eq">
        ${card('How far people read', pv ? `<ul class="rank">${steps.map(([l, x]) => `<li><span class="k">${l}</span><span class="v">${pct(x || 0, pv)}<small>${n(x || 0)}</small></span><span class="bar"><i style="width:${((x || 0) / Math.max(1, pv) * 100).toFixed(1)}%"></i></span></li>`).join('')}</ul>` : '<p class="empty">No page views in this period</p>', 'share of page views')}
        ${card('Section reach', D.sections.length ? rank(D.sections, { k: (r) => `#${esc(r.name)}`, v: (r) => r.views, vl: (r) => `${pct(r.views, pv)}<small>${dur(r.ms / Math.max(1, r.views))} each</small>`, limit: 8 }) : '<p class="empty">No section views in this period</p>', 'views that reached the section, time in view')}
        ${card('Most clicked', D.clicks.length ? rank(D.clicks, { k: (r) => targetName(r.target), v: (r) => r.n, limit: 8 }) : '<p class="empty">No clicks in this period</p>', 'clicks on /automation/')}
        ${card('Actions', `<ul class="rank plain">${[['Calculator used', C.calculator_used], ['Expand links opened', C.expand_click], ['Experience button', C.experience_click], ['Booking link', C.booking_click], ['CTA clicks', C.cta_click]].map(([l, x]) => `<li><span class="k">${l}</span><span class="v">${n(x || 0)}</span></li>`).join('')}</ul>`, 'once per page view')}
      </div>`;
  };

  /* alerts centre */
  VIEWS.alerts = async (v, _, alive) => {
    const A = await refreshAlerts();
    if (!alive() || !A) { if (!A) v.innerHTML = '<div class="err-box">Could not load the alerts.</div>'; return; }
    const f = state.alF || 'all';
    // the definitions of metrics.js: unread = not read and not resolved; needs action = unread and critical, high or warning
    const op = (a) => !a.read_at && !a.resolved_at, act = (a) => op(a) && ['critical', 'high', 'warning'].includes(a.severity);
    const list = A.alerts.filter((a) => f === 'all' || (f === 'unread' ? op(a) : f === 'urgent' ? act(a) : true));
    // one row per alert and day: repeats (the same kind and title) fold into the newest, with a count
    const groups = [];
    for (const a of list) {
      const k = dt(a.ts, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }); let g = groups[groups.length - 1];
      if (!g || g.k !== k) groups.push(g = { k, items: [], by: new Map() });
      const same = g.by.get(a.kind + '|' + a.title);
      if (same) { same.ids.push(a.id); same.n++; same.open = same.open || op(a); continue; }
      const it = { ...a, ids: [a.id], n: 1, open: op(a) }; g.by.set(a.kind + '|' + a.title, it); g.items.push(it);
    }
    const todayK = dt(Date.now(), { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }), ydK = dt(Date.now() - 864e5, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' });
    v.innerHTML = `<section class="card al-card"><div class="al-top"><div class="chips" role="group" aria-label="Filter alerts">${[['all', `All, ${A.days || 30} days`, A.alerts.length], ['unread', 'Unread', A.unread, ' data-unread'], ['urgent', 'Needs action', A.needs_action, ' data-needs-action']].map(([k, l, c, at]) => `<button type="button" class="chip" data-alf="${k}" aria-pressed="${f === k}">${l} <b class="num"${at || ''}>${n(c)}</b></button>`).join('')}</div>
      <div class="btns"><button class="btn sm" type="button" data-readall${A.unread ? '' : ' disabled'}>Mark all read</button><a class="btn sm" href="#settings/alerts">Alert settings</a></div></div>
      ${groups.length ? groups.map((g) => `<h3 class="al-day">${g.k === todayK ? 'Today' : g.k === ydK ? 'Yesterday' : esc(g.k)}</h3><ul class="al-list">${g.items.map((a) => `<li class="sev-${esc(a.severity)}${a.open ? ' unread' : ''}${a.resolved_at ? ' resolved' : ''}"><a href="${esc(alertLink(a))}" data-alert="${esc(a.ids.join(','))}">
        <span class="sv"><i aria-hidden="true"></i>${SEV[a.severity] || ''}<span class="kd">${esc(KIND_L[a.kind] || a.kind)}</span></span><span class="wh">${a.data && a.data.manual ? `<span class="man">Run manually, ${dtime(a.ts)}</span>` : `${a.n > 1 ? `${a.n} times, last ` : ''}${dtime(a.ts)}`}${a.pushed === 1 ? '<span class="xs">pushed</span>' : ''}${a.resolved_at ? `<span class="xs">resolved ${dtime(a.resolved_at)}</span>` : ''}</span>
        <span class="tt">${a.open ? '<span class="vh">Unread: </span>' : ''}${esc(a.title)}</span><span class="bd">${tok(a.body)}</span></a></li>`).join('')}</ul>`).join('')
      : `<div class="teach"><p><b>${f === 'all' ? 'No alerts in the last 30 days.' : 'Nothing here.'}</b></p><p class="sec">The Worker checks every hour: new leads, the site going quiet, ad clicks without keyword values, form errors, kill rules, the monthly spend cap, traffic spikes and drops, keywords that waste clicks, and a digest every morning at 08:00. Choose which ones reach this phone in Alert settings.</p></div>`}</section>`;
    $$('[data-alf]', v).forEach((b) => b.addEventListener('click', () => { state.alF = b.dataset.alf; route(); }));
    $('[data-readall]', v).addEventListener('click', async () => { await markRead('all'); route(); });
  };

  /* settings: alerts panel */
  async function alertSettings(v) {
    const P = await call('/alerts/prefs', { noRange: true }), pushOk = 'serviceWorker' in navigator && 'PushManager' in w;
    let sub = null, server = null;
    if (pushOk) { try { const reg = await navigator.serviceWorker.getRegistration('/admin/'); sub = reg && (await reg.pushManager.getSubscription()); } catch (e) {} }
    try { server = await call('/push', { noRange: true }); } catch (e) {}
    const perm = 'Notification' in w ? Notification.permission : 'unsupported';
    const status = !pushOk ? 'This browser cannot receive notifications.' : perm === 'denied' ? 'Notifications are blocked for this site in the browser settings.' : sub ? `This device is subscribed${server && server.key ? '' : ', but the server has no push keys yet'}.` : 'This device is not subscribed: turn on "Alerts for new leads" above.';
    const box = d.createElement('section'); box.className = 'card'; box.id = 'alerts-set';
    box.innerHTML = `<div class="card-h"><h2>Alerts</h2><span class="mono">saved on the server, for every device</span></div>
      <p class="push-st"><span class="lamp${sub ? ' on' : ''}"></span>${esc(status)}</p>
      <div class="kinds">${Object.entries(P.kinds).map(([k, m]) => `<div class="toggle"><div><b>${esc(m.label)}</b><p>${m.sev === 'critical' ? 'Critical: pushed even in quiet hours' : 'Held in quiet hours'}</p></div><label class="switch"><input type="checkbox" data-kind="${esc(k)}"${P.prefs.kinds[k] !== false ? ' checked' : ''} aria-label="${esc(m.label)}"><i></i></label></div>`).join('')}</div>
      <div class="quiet"><div class="toggle"><div><b>Quiet hours</b><p>No pushes in this window except critical alerts. Everything still lands in the Alerts list.</p></div><label class="switch"><input type="checkbox" data-q-on${P.prefs.quiet.on ? ' checked' : ''} aria-label="Quiet hours"><i></i></label></div>
      <div class="form"><div class="row2"><div class="f"><label for="q-from">From</label><input id="q-from" type="time" value="${esc(P.prefs.quiet.from)}"></div><div class="f"><label for="q-to">To</label><input id="q-to" type="time" value="${esc(P.prefs.quiet.to)}"></div></div></div>
      <p class="note">Times in ${esc(P.prefs.quiet.tz)}, the same zone as the reports.</p></div>
      <div class="btns"><button class="btn pri" type="button" data-q-save>Save alert settings</button><button class="btn" type="button" data-test-push>Send a test notification</button></div>`;
    const anchor = $('[data-reporting]', v); v.insertBefore(box, anchor);
    $('[data-q-save]', box).addEventListener('click', async () => {
      const kinds = Object.fromEntries($$('[data-kind]', box).map((x) => [x.dataset.kind, x.checked]));
      try { await call('/alerts/prefs', { method: 'PUT', noRange: true, body: { kinds, quiet: { on: $('[data-q-on]', box).checked, from: $('#q-from', box).value, to: $('#q-to', box).value, tz: P.prefs.quiet.tz } } }); toast('Alert settings saved'); } catch (x) { toast(x.message); }
    });
    $('[data-test-push]', box).addEventListener('click', async () => { try { const r = await call('/alerts/test', { method: 'POST', noRange: true }); toast(r.text || (r.devices ? 'Not delivered' : 'No device is subscribed yet.')); refreshAlerts(); } catch (x) { toast(x.message); } });
    if (location.hash === '#settings/alerts') box.scrollIntoView({ block: 'start' });
  }

  /* offline: the last loaded data per screen, with its time */
  const DATA_CACHE = 'ac-admin-data';
  async function cachePut(url, j) { try { if (!w.caches) return; const c = await caches.open(DATA_CACHE); await c.put(url, new Response(JSON.stringify(j), { headers: { 'content-type': 'application/json', 'x-at': String(Date.now()) } })); } catch (e) {} }
  async function cacheGet(url) { try { if (!w.caches) return null; const c = await caches.open(DATA_CACHE), r = await c.match(url); if (!r) return null; return { j: await r.json(), at: +r.headers.get('x-at') }; } catch (e) { return null; } }
  function offlineNote(at) { const el = $('[data-offline]'); if (!el) return; const lv = $('.live'); if (lv) { lv.classList.toggle('off', !!at); if (at) { $('[data-live]').textContent = 'Live off'; $('.live .lamp').classList.remove('on'); } } if (at) { el.hidden = false; el.textContent = `Offline. Showing data from ${dday(at)}, ${dtime(at)}.`; } else el.hidden = true; }

  /* pull to refresh (phones) */
  function pullToRefresh() {
    const ind = $('[data-ptr]'); if (!ind || !('ontouchstart' in w)) return;
    let y0 = null, dy = 0;
    w.addEventListener('touchstart', (e) => { y0 = w.scrollY <= 0 && !$('.sheet') ? e.touches[0].clientY : null; dy = 0; }, { passive: true });
    w.addEventListener('touchmove', (e) => { if (y0 == null) return; dy = Math.max(0, e.touches[0].clientY - y0); ind.style.setProperty('--p', Math.min(1, dy / 80).toFixed(2)); ind.classList.toggle('on', dy > 8); ind.classList.toggle('go', dy > 80); }, { passive: true });
    w.addEventListener('touchend', () => { if (y0 == null) return; const go = dy > 80; y0 = null; ind.classList.remove('on', 'go'); ind.style.removeProperty('--p'); if (go) { toast('Refreshing'); refreshAlerts(); route(); } });
  }

  // pipeline: open value, won value and close rate from the lead statuses
  const pipeStrip = (P) => `<div class="pipe">${[['Open pipeline', eur0(P.open_value), `${pl(['new', 'replied', 'booked', 'held', 'qualified'].reduce((a, k2) => a + ((P.by[k2] || {}).n || 0), 0), 'open lead')}`], ['Won', eur0(P.won_value), pl((P.by.won || {}).n || 0, 'client')], ['Close rate', P.close_rate == null ? '-' : NF.format(Math.round(P.close_rate * 100)) + '%', 'of closed leads']].map(([l, v2, s2]) => `<div class="pm"><span class="l">${l}</span><b class="num">${v2}</b><span class="s">${s2}</span></div>`).join('')}</div>`;

  /* ---------- boot ---------- */
  if (w.AC_MOUNT_VAULT) w.AC_MOUNT_VAULT({ VIEWS, toast, LS, call, API, getToken: () => state.token });
  async function boot() {
    if (!authed()) { login(); return; }
    shell();
    $('#app').removeAttribute('aria-busy');
    const localOnly = IS_LOCAL && state.token === 'local-preview';
    if (!location.hash) history.replaceState(null, '', localOnly ? '#vault' : '#overview');
    route();
    if (!localOnly) {
      if (!state.settings) call('/me', { noRange: true }).then((m) => { state.settings = m.settings; }).catch(() => {});
      if (!/^#?overview/.test(location.hash || '#overview')) call('/overview').then((o) => setLive(o.live.visitors)).catch(() => {});
      call(tq('/leads'), { noRange: true }).then((L) => { const c = L.counts.new || 0; $$('[data-new-count]').forEach((x) => { x.textContent = c ? String(c) : ''; }); }).catch(() => {});
      if (!/^#?(overview|alerts)/.test(location.hash || '#overview')) refreshAlerts();
      if (!state.booted) { state.booted = true; setInterval(() => { if (authed() && d.visibilityState === 'visible') refreshAlerts(); }, 60000); pullToRefresh(); }
    } else if (!state.booted) {
      state.booted = true; pullToRefresh();
    }
  }
  w.addEventListener('hashchange', () => { if (authed()) route(); });
  d.addEventListener('click', (e) => { const r = e.target.closest('[data-rows-more]'); if (r) { r.previousElementSibling.querySelectorAll('tr[hidden]').forEach((x) => x.removeAttribute('hidden')); r.remove(); return; } const b = e.target.closest('[data-rank-more]'); if (!b) return; b.previousElementSibling.querySelectorAll('li[hidden]').forEach((x) => x.removeAttribute('hidden')); b.remove(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/admin/sw.js', { scope: '/admin/' }).catch(() => {});
  navigator.serviceWorker && navigator.serviceWorker.addEventListener('message', (e) => { if (!e.data || e.data.type !== 'push') return; refreshAlerts(); if (/^(#overview|#leads|#alerts)/.test(location.hash || '#overview')) route(); });
  boot();
})();
