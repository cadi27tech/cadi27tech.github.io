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
  const eur0 = (v) => (v == null || !isFinite(v) ? '-' : EUR0.format(v));
  const eur = (v) => (v == null || !isFinite(v) ? '-' : EUR.format(v));
  const dur = (ms) => { if (!ms) return '0s'; const s = Math.round(ms / 1000); return s < 60 ? `${s}s` : `${Math.floor(s / 60)}m ${String(s % 60).padStart(2, '0')}s`; };
  let REGION = null; try { REGION = new Intl.DisplayNames(['en'], { type: 'region' }); } catch (e) {}
  const cname = (cc) => { if (!cc || cc === '--') return 'Unknown'; try { return REGION ? REGION.of(cc) : cc; } catch (e) { return cc; } };
  const TZ = () => (state.settings && state.settings.tz) || 'Europe/Bucharest';
  const dt = (ms, o) => new Intl.DateTimeFormat('en-GB', Object.assign({ timeZone: TZ() }, o)).format(new Date(ms));
  const dday = (ms) => dt(ms, { day: 'numeric', month: 'short' }), dtime = (ms) => dt(ms, { hour: '2-digit', minute: '2-digit' });
  const dfull = (ms) => `${dt(ms, { weekday: 'short' })} ${dday(ms)} ${dt(ms, { year: 'numeric' })}, ${dtime(ms)}`;
  const when = (ms) => { const a = Date.now() - ms; if (a < 6e4) return 'just now'; if (a < 36e5) return `${Math.floor(a / 6e4)} min ago`; if (a < 864e5 && dday(ms) === dday(Date.now())) return `today ${dtime(ms)}`; return `${dday(ms)} ${dtime(ms)}`; };
  const isoDay = (d) => { const t = Date.parse(d + 'T12:00:00Z'); return isNaN(t) ? d : dt(t, { day: 'numeric', month: 'short', year: 'numeric' }); };
  // readable names for clicked elements; the raw selector stays as the second line
  const TGT = { header: 'Header button', hero: 'Hero button', sticky: 'Sticky phone button', calculator: 'Calculator button', proof: 'Proof button' };
  const target = (t) => {
    const x = String(t || ''), c = x.match(/data-cta=([\w-]+)/), href = (x.match(/\[([#/][^\]]*)\]$/) || [])[1];
    const name = c ? (TGT[c[1]] || `${c[1]} button`) : /au-sb/.test(x) ? 'Calculator step' : /au-chip/.test(x) ? 'Team size option' : /^summary/.test(x) ? 'FAQ question'
      : /^a\.mark/.test(x) ? 'Logo' : /^input#f-|^textarea#f-/.test(x) ? `Form field, ${x.split('#f-')[1]}` : /^input#c-/.test(x) ? 'Calculator field' : /^(input|textarea|select)/.test(x) ? 'Form field'
      : /^button/.test(x) ? 'Button' : /^a/.test(x) ? 'Link' : /^label/.test(x) ? 'Label' : 'Page area';
    return `${esc(name)}${href ? ` <span class="muted">to ${esc(href)}</span>` : ''}<small class="sel">${esc(x)}</small>`;
  };
  const CONV = { calculator_used: 'Used calculator', form_start: 'Started form', form_submit: 'Submitted form', qualified_form_submit: 'Passed form check', booking_confirmed: 'Booked call', cta_click: 'Clicked CTA', scroll_75: 'Scrolled 75%' };
  const CONV_ORDER = Object.keys(CONV);
  const convName = (x) => CONV[x] || String(x || '').replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase());
  const sheetLine = (no, what) => `<span class="tb">Sheet ${no}<span class="tb-x"> · ${esc(what)}</span> · rev <span class="tb-x">${dday(Date.now())} </span>${dtime(Date.now())}</span>`;
  const delta = (a, b, inv) => {
    if (!b && !a) return '<span>no change vs previous period</span>';
    if (!b) return '<span>none in previous period</span>';
    const up = a >= b;
    if (a === b) return '<span>same as previous period</span>';
    const p = ((a - b) / b) * 100;
    if (p >= 300) return `<span class="up">+${n(a - b)}</span> vs ${n(b)} before`;
    return `<span class="${(up ? !inv : inv) ? 'up' : 'dn'}">${up ? '+' : ''}${NF.format(Math.round(p))}%</span> vs previous`;
  };

  /* ---------- icons (lucide geometry, 1.5 stroke) ---------- */
  const IC = {
    overview: '<path d="M3 3v18h18"/><path d="m7 15 4-4 3 3 5-6"/>',
    acquisition: '<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"/><path d="m10 17 5-5-5-5"/><path d="M15 12H3"/>',
    funnel: '<path d="M3 4h18l-7 8v6l-4 2v-8z"/>',
    map: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18a14 14 0 0 1 0-18"/>',
    heatmaps: '<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="10" cy="9" r="2"/><circle cx="14" cy="15" r="2.5"/>',
    engagement: '<path d="M12 20V10"/><path d="M18 20V4"/><path d="M6 20v-4"/>',
    sessions: '<path d="M8 6h13"/><path d="M8 12h13"/><path d="M8 18h13"/><path d="M3 6h.01"/><path d="M3 12h.01"/><path d="M3 18h.01"/>',
    leads: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
    spend: '<circle cx="12" cy="12" r="9"/><path d="M15 9.5a3 3 0 1 0 0 5"/><path d="M8 11h5"/><path d="M8 13h5"/>',
    settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    more: '<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
    out: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  };
  const icon = (k) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${IC[k] || ''}</svg>`;
  const MARK = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect width="64" height="64" rx="12" fill="#0B2A5C"/><g transform="translate(8 8)" fill="none" stroke="#E9EEF5" stroke-width="3" stroke-linecap="square"><path d="M36.7 12.3A18 18 0 1 0 36.7 37.7"/><path d="M38.7 14.7A18 18 0 0 1 38.7 35.3" stroke="#9CC3FF" stroke-width="1.2" stroke-dasharray="2 2.5"/><circle cx="24" cy="12" r="2.5"/><path d="M24 9.5V4M22.9 14.2L11.3 37.7M25.1 14.2L36.7 37.7M15.6 29h16.8"/><circle cx="36.7" cy="37.7" r="3.6" fill="#FF8A2A" stroke="none"/></g></svg>';

  const SCREENS = [
    ['overview', 'Overview', 'Monitor'], ['acquisition', 'Acquisition', 'Monitor'], ['funnel', 'Funnel', 'Monitor'], ['map', 'Map', 'Monitor'],
    ['heatmaps', 'Heatmaps', 'Behaviour'], ['engagement', 'Engagement', 'Behaviour'], ['sessions', 'Sessions', 'Behaviour'],
    ['leads', 'Leads', 'Pipeline'], ['spend', 'Spend', 'Pipeline'],
  ];
  const TABS = ['overview', 'leads', 'funnel', 'spend'];
  const TITLE = Object.fromEntries(SCREENS.map((s) => [s[0], s[1]]).concat([['settings', 'Settings']]));
  const NO_RANGE = new Set(['leads', 'settings']);

  const state = { range: LS.get('ac-admin-range') || '7d', test: LS.get('ac-admin-test') === '1', token: LS.get('ac-admin-token'), exp: +LS.get('ac-admin-exp') || 0, live: null, settings: null, metric: 'visitors', cache: {} };

  /* ---------- API ---------- */
  const authed = () => state.token && state.exp > Date.now() + 30000;
  async function call(path, opt = {}) {
    const q = opt.noRange ? '' : `${path.includes('?') ? '&' : '?'}range=${state.range}${state.test ? '&test=1' : ''}`;
    const r = await fetch(API + '/api' + path + q, { method: opt.method || 'GET', headers: Object.assign({ authorization: `Bearer ${state.token}` }, opt.body ? { 'content-type': 'application/json' } : {}), body: opt.body ? JSON.stringify(opt.body) : undefined });
    if (r.status === 401) { signOut(true); throw new Error('Signed out'); }
    if (opt.raw) { if (!r.ok) throw new Error(`HTTP ${r.status}`); return r; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok || j.error) throw new Error(j.error || `HTTP ${r.status}`);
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
    const t = d.createElement('div'); t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = msg; d.body.appendChild(t);
    setTimeout(() => t.remove(), 2600);
  }

  /* ---------- sign in ---------- */
  function login(msg) {
    d.title = 'Sign in - Site admin';
    $('#app').innerHTML = `<main class="login"><form novalidate>
      <div class="mk">${MARK}</div>
      <div><h1>Site admin</h1><p>Visitors, leads and ad spend for adriancapraru.com</p></div>
      <div class="f"><label class="vh" for="pw">Password</label><input id="pw" type="password" autocomplete="current-password" placeholder="Password" required></div>
      <p class="err" role="alert">${esc(msg || '')}</p>
      <button class="btn pri" type="submit">Sign in</button>
      <p class="foot">${API ? 'Session lasts 12 hours on this device' : 'No API address set: build the site with analytics.endpoint in src/content.mjs'}</p>
    </form></main>`;
    $('#app').removeAttribute('aria-busy');
    const f = $('form'), pw = $('#pw'), err = $('.err');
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
    login(expired ? 'The session ended. Sign in again.' : '');
  }

  /* ---------- shell ---------- */
  function shell() {
    const groups = {};
    SCREENS.forEach(([k, l, g]) => { (groups[g] = groups[g] || []).push([k, l]); });
    $('#app').innerHTML = `<div class="shell">
      <aside class="side" aria-label="Sections">
        <a class="brand" href="#overview">${MARK}<span><b>Site admin</b><span>adriancapraru.com</span></span></a>
        ${Object.entries(groups).map(([g, items]) => `<nav class="nav-g" aria-label="${g}"><p>${g}</p>${items.map(([k, l]) => `<a href="#${k}" data-nav="${k}">${icon(k)}<span>${l}</span>${k === 'leads' ? '<span class="n" data-new-count></span>' : ''}</a>`).join('')}</nav>`).join('')}
        <div class="side-foot"><a href="#settings" data-nav="settings">${icon('settings')}<span>Settings</span></a><button type="button" data-signout>${icon('out')}<span>Sign out</span></button></div>
      </aside>
      <div class="main">
        <header class="top"><div class="top-row"><a class="back" href="#overview" data-back hidden aria-label="Back">${icon('back')}</a><h1 id="title">Overview</h1><a class="live" href="#overview" aria-label="Visitors on the site now"><span class="lamp"></span><span data-live>-</span></a></div>
          <div class="seg" role="group" aria-label="Date range" data-range>${[['today', 'Today'], ['7d', '7 days'], ['30d', '30 days'], ['90d', '90 days']].map(([k, l]) => `<button type="button" data-r="${k}" aria-pressed="${state.range === k}">${l}</button>`).join('')}</div>
        </header>
        <main id="view" class="view" tabindex="-1"></main>
      </div>
      <nav class="tabs" aria-label="Sections">${TABS.map((k) => `<a href="#${k}" data-nav="${k}">${icon(k)}<span>${TITLE[k]}</span></a>`).join('')}<button type="button" data-more aria-haspopup="dialog">${icon('more')}<span>More</span></button></nav>
    </div>`;
    $('[data-range]').addEventListener('click', (e) => {
      const b = e.target.closest('[data-r]'); if (!b) return;
      state.range = b.dataset.r; LS.set('ac-admin-range', state.range);
      $$('[data-r]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      route();
    });
    $('[data-signout]').addEventListener('click', () => signOut());
    $('[data-more]').addEventListener('click', moreSheet);
  }
  function moreSheet() {
    const bg = d.createElement('div'); bg.className = 'sheet-bg';
    const sh = d.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog'); sh.setAttribute('aria-modal', 'true'); sh.setAttribute('aria-label', 'All sections');
    const cur = (location.hash.slice(1).split('/')[0]) || 'overview';
    sh.innerHTML = `<h2>All sections</h2><ul class="menu">${SCREENS.concat([['settings', 'Settings']]).map(([k, l]) => `<li><a href="#${k}"${k === cur ? ' aria-current="page"' : ''}>${icon(k)}<span>${l}</span></a></li>`).join('')}<li class="sep"><a href="#" data-so>${icon('out')}<span>Sign out</span></a></li></ul>`;
    const close = () => { bg.remove(); sh.remove(); d.removeEventListener('keydown', key); $('[data-more]').focus(); };
    const key = (e) => { if (e.key === 'Escape') close(); };
    bg.addEventListener('click', close); sh.addEventListener('click', (e) => { const a = e.target.closest('a'); if (!a) return; if (a.dataset.so !== undefined) { e.preventDefault(); close(); signOut(); return; } close(); });
    d.addEventListener('keydown', key);
    d.body.append(bg, sh); $('a', sh).focus();
  }
  function setLive(n) {
    state.live = n;
    const el = $('[data-live]'); if (!el) return;
    el.textContent = n == null ? '-' : `${n} live`;
    $('.live .lamp').classList.toggle('on', n > 0);
  }

  /* ---------- router ---------- */
  let timer = 0, token = 0;
  function route() {
    clearInterval(timer);
    const [k, id] = (location.hash.slice(1) || 'overview').split('/');
    const key = TITLE[k] ? k : 'overview';
    $$('[data-nav]').forEach((a) => (a.dataset.nav === key ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    const tabKey = TABS.includes(key) ? key : null;
    const more = $('[data-more]'); if (more) { if (tabKey) more.removeAttribute('aria-current'); else more.setAttribute('aria-current', 'page'); }
    $('#title').textContent = TITLE[key];
    d.title = `${TITLE[key]} - Site admin`;
    $('[data-range]').hidden = NO_RANGE.has(key) || !!id;
    const bk = $('[data-back]'); bk.hidden = !id; bk.setAttribute('href', `#${key}`); bk.setAttribute('aria-label', `Back to ${TITLE[key]}`);
    const v = $('#view');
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
      const path = pts.map((p, i) => `${i ? 'L' : 'M'}${x(i).toFixed(1)},${y(p.v).toFixed(1)}`).join('');
      const every = Math.ceil(pts.length / Math.max(2, Math.floor((W - P.l) / 64)));
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" height="${H}" role="img" aria-label="${esc(opt.label || 'Trend')}">
        <defs><linearGradient id="ac-fade" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#9CC3FF" stop-opacity=".16"/><stop offset="1" stop-color="#9CC3FF" stop-opacity="0"/></linearGradient></defs>
        ${ticks.map((t) => `<line class="grid-l" x1="${P.l}" x2="${W - P.r}" y1="${y(t)}" y2="${y(t)}"/><text class="axis" x="${P.l - 8}" y="${y(t) + 4}" text-anchor="end">${n(t)}</text>`).join('')}
        ${pts.map((p, i) => (i % every === 0 || i === pts.length - 1) && !(i !== pts.length - 1 && pts.length - 1 - i < every) ? `<text class="axis" x="${x(i)}" y="${H - 8}" text-anchor="middle">${esc(opt.xl(p.t))}</text>` : '').join('')}
        <path class="area" d="${path}L${x(pts.length - 1)},${H - P.b}L${x(0)},${H - P.b}Z"/>
        <path class="line${first && !reduce ? ' draw' : ''}" pathLength="1" d="${path}"/>
        ${(opt.marks || []).map((m) => { const i = pts.findIndex((p) => p.t === m.t); return i < 0 || !m.n ? '' : `<circle class="lead" cx="${x(i)}" cy="${y(pts[i].v)}" r="${Math.min(6, 3 + m.n)}"/>`; }).join('')}
        <line class="cross" x1="0" x2="0" y1="${P.t}" y2="${H - P.b}" visibility="hidden"/><circle class="dot" r="4" visibility="hidden"/>
      </svg><div class="tip" hidden></div>`;
      const svg = $('svg', el), cross = $('.cross', el), dot = $('.dot', el), tip = $('.tip', el);
      const at = (cx) => { const r = svg.getBoundingClientRect(), px = ((cx - r.left) / r.width) * W; let i = Math.round(((px - P.l) / (W - P.l - P.r)) * (pts.length - 1)); return Math.max(0, Math.min(pts.length - 1, i)); };
      const show = (i) => {
        const p = pts[i], cx = x(i), r = svg.getBoundingClientRect(), s = r.width / W;
        cross.setAttribute('x1', cx); cross.setAttribute('x2', cx); cross.setAttribute('visibility', 'visible');
        dot.setAttribute('cx', cx); dot.setAttribute('cy', y(p.v)); dot.setAttribute('visibility', 'visible');
        tip.hidden = false; tip.style.left = `${cx * s}px`; tip.style.top = `${y(p.v) * s}px`;
        tip.innerHTML = `${esc(opt.tl(p.t))}<br><b>${n(p.v)}</b> ${esc(opt.unit || '')}${opt.marks ? `<br>${(opt.marks.find((m) => m.t === p.t) || {}).n || 0} leads` : ''}`;
      };
      const hide = () => { cross.setAttribute('visibility', 'hidden'); dot.setAttribute('visibility', 'hidden'); tip.hidden = true; };
      svg.addEventListener('pointermove', (e) => show(at(e.clientX)));
      svg.addEventListener('pointerdown', (e) => show(at(e.clientX)));
      svg.addEventListener('pointerleave', hide);
      first = false;
    };
    draw();
    observeWidth(el, draw);
  }
  const tween = (root) => {
    if (reduce) return;
    $$('.kpi .v', root).forEach((el) => {
      const t = el.textContent, m = t.match(/^([^\d]*)([\d,]+)(\.\d+)?(.*)$/); if (!m) return;
      const end = parseFloat((m[2] + (m[3] || '')).replace(/,/g, '')), dec = m[3] ? m[3].length - 1 : 0, t0 = performance.now();
      const fmt = new Intl.NumberFormat('en-GB', { minimumFractionDigits: dec, maximumFractionDigits: dec });
      const step = (now) => { const k = Math.min(1, (now - t0) / 500), e = 1 - Math.pow(1 - k, 3); el.textContent = k < 1 ? m[1] + fmt.format(end * e) + m[4] : t; if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    });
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
    return `<ul class="rank">${rows.map((r, i) => `<li><span class="k">${opt.k(r)}</span><span class="v">${opt.vl ? opt.vl(r) : n(opt.v(r))}</span><span class="bar"><i class="${opt.warn ? 'warn' : i && !opt.allAccent ? 'mut' : ''}" style="width:${((opt.v(r) / max) * 100).toFixed(1)}%"></i></span></li>`).join('')}</ul>`;
  };
  const card = (h, body, meta = '', cls = '') => `<section class="card ${cls}"><div class="card-h"><h2>${h}</h2>${meta ? `<span class="mono">${meta}</span>` : ''}</div>${body}</section>`;
  const rangeLabel = () => ({ today: 'today', '7d': 'last 7 days', '30d': 'last 30 days', '90d': 'last 90 days' }[state.range]);

  /* ---------- views ---------- */
  const VIEWS = {};

  VIEWS.overview = async (v, _, alive) => {
    const D = await call('/overview');
    if (!alive()) return;
    setLive(D.live.visitors);
    const k = D.kpi, p = D.prev;
    if (!['visitors', 'leads', 'sessions'].includes(state.metric)) state.metric = 'visitors';
    const tile = (key, label, val, a, b, extra, inv) => `<${key ? `button type="button" data-metric="${key}" aria-pressed="${state.metric === key}"` : 'div'} class="kpi"><span class="l">${label}</span><span class="v">${val}</span><span class="d">${extra || delta(a, b, inv)}</span></${key ? 'button' : 'div'}>`;
    const more = [
      ['Sessions', n(k.sessions), delta(k.sessions, p.sessions), 'sessions'], ['Page views', n(k.pageviews), delta(k.pageviews, p.pageviews)],
      ['Visits with consent', pct(k.linked, k.sessions), `${pl(k.linked, 'linked visit')}, the rest single page views`],
      ['Engaged time', dur(k.engaged_avg), `${pct(k.engaged, k.sessions)} engaged visits`], 
      ['Passed form check', n(k.qualified_leads), `${pct(k.qualified_leads, k.leads)} of leads`], ['Ad spend', eur(k.cost), delta(k.cost, p.cost, true)],
    ];
    const K = D.kill || { countries: [] }, pauses = K.countries.filter((c) => c.pause);
    const alarms = (K.stop ? [`<b>Stop all campaigns.</b> ${esc(K.stop_reason)}.`] : []).concat(pauses.map((c) => `<b>Pause ${esc(c.country ? cname(c.country) : 'the untagged spend')}.</b> ${eur(c.cost)} spent with no qualified booked call.`));
    v.innerHTML = `
      ${alarms.map((x) => `<a class="alarm" role="alert" href="#spend"><span class="lamp on"></span><span>${x}</span><span class="go">Spend</span></a>`).join('')}
      <a class="money" href="#spend" aria-label="Ad spend and results, ${rangeLabel()}">
        <span><span class="l">Spent</span><b class="num">${eur(k.cost)}</b></span>
        <span><span class="l">Per lead</span><b class="num">${eur(k.cpl)}</b></span>
        <span><span class="l">Calls booked</span><b class="num">${n(k.booked)}</b></span>
        <span><span class="l">Per call</span><b class="num">${eur(k.cpq)}</b></span>
      </a>
      <div class="kpis">
        ${tile('visitors', 'Visitors', n(k.visitors), k.visitors, p.visitors)}
        ${tile('leads', 'Leads', n(k.leads), k.leads, p.leads, `${n(k.qualified_leads)} passed form check`)}
        ${tile('', 'Conversion rate', pct(k.conversions, k.sessions), k.conv_rate, p.conv_rate, `${pl(k.conversions, 'converted visit')}`)}
        ${tile('', 'Google Ads visits', n(k.ads_clicks), k.ads_clicks, p.ads_clicks)}
      </div>
      <section class="card bp"><div class="card-h"><h2 data-ch-title></h2>${sheetLine('01', D.unit === 'hour' ? 'by hour' : 'by day')}</div><div class="chart" data-chart></div><div class="legend"><span><i></i><span data-ch-unit></span></span><span data-ch-leads><i class="o"></i>days with leads</span></div></section>
      <div class="grid g2">
        ${card('More numbers', `<ul class="rank plain">${more.map(([l, val, d2, key]) => `<li><span class="k">${key ? `<button type="button" class="linkish" data-metric="${key}" aria-pressed="${state.metric === key}">${l}</button>` : l}</span><span class="v">${val}<small>${d2}</small></span></li>`).join('')}</ul>`, rangeLabel())}
        ${card('Top pages', rank(D.top, { k: (r) => esc(r.path), v: (r) => r.views, vl: (r) => `${n(r.views)}<small>${dur(r.engaged)}</small>` }), 'views, time per view')}
      </div>
      ${k.private_pageviews ? `<p class="note">${pl(k.private_pageviews, 'page view')} from browsers with Do Not Track or Global Privacy Control, counted as totals only.</p>` : ''}`;
    const xl = (t) => (D.unit === 'hour' ? dt(t, { hour: '2-digit' }) : dday(t));
    const tl = (t) => (D.unit === 'hour' ? `${dt(t, { weekday: 'short' })} ${dtime(t)}` : `${dt(t, { weekday: 'short' })} ${dday(t)}`);
    const draw = () => {
      const m = state.metric;
      $('[data-ch-title]', v).textContent = { visitors: 'Visitors', sessions: 'Sessions', leads: 'Leads' }[m];
      $('[data-ch-unit]', v).textContent = m;
      $('[data-ch-leads]', v).hidden = m === 'leads';
      lineChart($('[data-chart]', v), D.series.map((s) => ({ t: s.t, v: s[m] })), { xl, tl, unit: m, label: `${m} ${rangeLabel()}`, marks: m === 'leads' ? null : D.series.map((s) => ({ t: s.t, n: s.leads })) });
    };
    draw();
    tween(v);
    $$('[data-metric]', v).forEach((b) => b.addEventListener('click', () => { state.metric = b.dataset.metric; $$('[data-metric]', v).forEach((x) => x.setAttribute('aria-pressed', String(x.dataset.metric === state.metric))); draw(); }));
    timer = setInterval(async () => { try { const L = await call('/overview'); if (alive()) setLive(L.live.visitors); } catch (e) {} }, 30000);
  };

  const fRow = (r) => [r.visits, r.scroll75, r.calculator, r.form_start, r.form_submit, r.qualified, r.booked];
  const STEP_L = ['Visits', 'Scrolled 75%', 'Calculator used', 'Form started', 'Form submitted', 'Passed form check', 'Call booked'];
  const tint = (a, b) => { const f = b ? a / b : 0; return `background:rgba(156,195,255,${(0.06 + f * 0.34).toFixed(2)})`; };
  const funnelTable = (rows, keyL, keyFmt) => rows.length ? `<div class="tbl-wrap"><table class="stack cols3"><thead><tr><th>${keyL}</th>${STEP_L.map((s) => `<th class="n">${s}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => {
    const c = fRow(r);
    return `<tr><td class="head">${keyFmt(r.key)}</td>${c.map((x, i) => `<td class="n" data-l="${STEP_L[i]}"><span class="cell" style="${i ? tint(x, c[0]) : ''}">${n(x)}${i ? `<small class="muted">${pct(x, c[0])}</small>` : ''}</span></td>`).join('')}</tr>`;
  }).join('')}</tbody></table></div>` : '<p class="empty">No visits to the landing page in this period</p>';

  VIEWS.acquisition = async (v, _, alive) => {
    const D = await call('/acquisition');
    if (!alive()) return;
    const a = D.ads || {};
    v.innerHTML = `
      <div class="grid g-main">
        ${card('Channels', rank(D.channels, { k: (r) => esc(r.k || 'Unknown'), v: (r) => r.sessions, vl: (r) => `${n(r.sessions)}<small>${pl(r.leads, 'lead')}</small>` }), 'sessions, leads')}
        <section class="card"><div class="card-h"><h2>Google Ads clicks</h2><span class="mono">click id on landing</span></div>
          <div class="stats s4"><div class="stat"><div class="l">Ad visits</div><div class="v">${n(a.clicks || 0)}</div></div><div class="stat"><div class="l">gclid</div><div class="v">${n(a.gclid || 0)}</div></div><div class="stat"><div class="l">gbraid</div><div class="v">${n(a.gbraid || 0)}</div></div><div class="stat"><div class="l">wbraid</div><div class="v">${n(a.wbraid || 0)}</div></div></div>
          <p class="note">Visits that landed with a Google click id. Click id values are kept only on leads, for the offline upload. Landing variants (?g=) are compared on the <a class="ulink" href="#funnel">Funnel</a> screen.</p></section>
      </div>
      ${card('Campaigns', D.campaigns.length ? `<div class="tbl-wrap"><table class="stack cols4"><thead><tr><th>Campaign</th><th class="n">Sessions</th><th class="n">Leads</th><th class="n">Cost</th><th class="n">Per lead</th></tr></thead><tbody>${D.campaigns.map((r, i) => `<tr${i >= 8 && !state.campAll ? ' hidden' : ''}><td class="head">${esc(r.campaign)}</td><td class="n" data-l="Sessions">${n(r.sessions)}</td><td class="n" data-l="Leads">${n(r.leads)}</td><td class="n" data-l="Cost">${eur(r.cost)}</td><td class="n" data-l="Per lead">${eur(r.cpl)}</td></tr>`).join('')}</tbody></table></div>${D.campaigns.length > 8 && !state.campAll ? `<p style="margin:12px 0 0"><button class="btn sm" type="button" data-camp-all>Show all ${n(D.campaigns.length)}</button></p>` : ''}` : '<p class="empty">No tagged campaign visits in this period</p>', 'cost from the Spend screen')}
      ${card('Keywords', rank(D.terms || [], { k: (r) => esc(r.k), v: (r) => r.sessions, vl: (r) => `${n(r.sessions)}<small>${n(r.qualified)} passed</small>`, mut: true, empty: 'No keyword data in this period' }), 'sessions, passed form check')}
      <div class="grid g2">
        ${card('Source and medium', rank(D.sources, { k: (r) => `${esc(r.source)}<small>${esc(r.medium)}</small>`, v: (r) => r.sessions, vl: (r) => `${n(r.sessions)}<small>${n(r.qualified)} passed</small>`, mut: true }), 'sessions, passed form check')}
        ${card('Referring sites', rank(D.referrers, { k: (r) => esc(r.k), v: (r) => r.sessions, mut: true, empty: 'No referrers in this period' }), 'domain only')}
      </div>`;
    const ca = $('[data-camp-all]', v); if (ca) ca.addEventListener('click', () => { state.campAll = true; route(); });
  };

  VIEWS.funnel = async (v, _, alive) => {
    const D = await call('/funnel');
    if (!alive()) return;
    const t = fRow(D.total), by = state.funnelBy || 'variant';
    v.innerHTML = `
      <section class="card bp"><div class="card-h"><h2>/automation/ funnel</h2>${sheetLine('02', `${pl(t[0], 'visit')}, ${rangeLabel()}`)}</div>
        <div class="funnel">${t.map((x, i) => { const w2 = t[0] ? (x / t[0]) * 100 : 0; return `<div class="fstep"><span class="k">${STEP_L[i]}</span><span class="v">${i ? pct(x, t[0]) : '100%'}</span><span class="track"><i style="transform:scaleX(${(Math.max(w2, x ? 1.5 : 0) / 100).toFixed(4)})"></i><span class="${w2 < 22 ? 'out' : ''}" style="${w2 < 22 ? `left:calc(${w2.toFixed(1)}% + 10px)` : ''}">${n(x)}</span></span>${i ? `<span class="drop">${t[i - 1] ? `<b>${pct(x, t[i - 1])}</b> of the step before` : 'no visits reached the step before'}</span>` : ''}</div>`; }).join('')}</div>
        <p class="note">Visits that landed on /automation/. Passed form check = company email and a team of 5 to 80. Call booked = the booking tool confirmed, or the lead was set to Booked or Client.</p></section>
      <section class="card"><div class="card-h"><h2>Breakdown</h2><div class="seg" role="group" aria-label="Break down by" style="margin:0"><button type="button" data-by="variant" aria-pressed="${by === 'variant'}">Variant</button><button type="button" data-by="country" aria-pressed="${by === 'country'}">Country</button></div></div>
        <div data-tbl>${by === 'variant' ? funnelTable(D.byVariant, 'Variant', (k) => `<span class="tag acc">${esc(k)}</span>`) : funnelTable(D.byCountry, 'Country', (k) => `${esc(cname(k))} <span class="muted mono">${esc(k)}</span>`)}</div></section>`;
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
      <section class="card mapcard bp"><div class="map-bar"><div class="seg" role="group" aria-label="Map area" style="margin:0"><button type="button" data-mv="europe" aria-pressed="${eu}">Europe</button><button type="button" data-mv="world" aria-pressed="${!eu}">World</button></div>${sheetLine('03', `${pl(D.countries.reduce((a, c) => a + c.sessions, 0), 'session')}, ${rangeLabel()}`)}</div><div class="mapwrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${eu ? 'Map of Europe' : 'World map'}: visits by country, ${rangeLabel()}">
        <clipPath id="mclip"><rect width="${W}" height="${H}"/></clipPath><g clip-path="url(#mclip)">${eu ? '' : `<path class="sphere" d="${path({ type: 'Sphere' })}"/>`}<path class="grat" d="${path(w.d3.geoGraticule10())}"/>
        ${F.map((f) => { const c = by[f.id]; return `<path class="c" data-cc="${f.id}" d="${path(f)}" fill="${c ? step(c.sessions) : 'var(--land)'}"><title>${esc(f.properties.n || f.id)}${c ? `: ${c.sessions} sessions` : ''}</title></path>`; }).join('')}
        ${D.cities.map((c) => { const p = proj([c.lon, c.lat]); return p ? `<circle class="city" cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="${(2.5 + Math.sqrt(c.sessions / cityMax) * (eu ? 7 : 5)).toFixed(1)}"><title>${esc(c.city || '')}: ${c.sessions} sessions</title></circle>` : ''; }).join('')}
      </g></svg><div class="map-legend"><span>1</span><span class="ramp">${SEQ.map((c) => `<i style="background:${c}"></i>`).join('')}</span><span>${n(max)} sessions</span></div></div>
      <div class="map-detail" data-detail><p class="sec" style="margin:0">Tap a country for its numbers. Dots are cities, sized by sessions.</p></div></section>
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
          <div class="hm-scroll"><div class="hm hm-${hs.vc}" data-hm>${bg ? `<img src="/admin/bg/${esc(bg.file)}" alt="Screenshot of ${esc(hs.page)} at ${bg.w} px wide" width="${bg.iw}" height="${bg.ih}">` : `<div style="height:${hs.vc === 'm' ? 1400 : 900}px" aria-hidden="true"></div>`}<canvas aria-hidden="true"></canvas></div></div>
          <div class="legend" style="justify-content:space-between"><span class="hm-legend">fewer<span class="ramp"></span>more clicks</span><span>dashed lines: share of views that scrolled that far</span></div>
          ${bg ? '' : '<p class="note">No screenshot for this page and screen size. Run npm run heatmap-bg in website/ and rebuild.</p>'}</section>
        <div class="grid">
          ${card('Scroll reach', total ? rank([['25%', sc.s25], ['50%', sc.s50], ['75%', sc.s75], ['100%', sc.s100]].map(([k, x]) => ({ k, x })), { k: (r) => `Reached ${r.k}`, v: (r) => r.x || 0, vl: (r) => `${pct(r.x || 0, total)}` }) : '<p class="empty">No views in this period</p>', 'of views')}
          ${card('Section attention', rank(D.sections.map((s) => ({ ...s, avg: s.ms / Math.max(1, s.views) })).sort((a, b) => b.avg - a.avg), { k: (r) => `#${esc(r.name)}`, v: (r) => r.avg, vl: (r) => `${dur(r.avg)}<small>${n(r.views)} views</small>`, empty: 'No section time recorded' }), 'avg time in view')}
          ${card('Most clicked', rank(D.targets, { k: (r) => target(r.target), v: (r) => r.n, vl: (r) => `${n(r.n)}${r.rage ? `<small class="warn-s">${pl(r.rage, 'rage click')}</small>` : ''}`, mut: true, empty: 'No clicks in this period' }), 'element')}
        </div>
      </div>`;
    $('#hm-page', v).addEventListener('change', (e) => { hs.page = e.target.value; route(); });
    $('#hm-var', v).addEventListener('change', (e) => { hs.variant = e.target.value; route(); });
    $$('[data-vc]', v).forEach((b) => b.addEventListener('click', () => { hs.vc = b.dataset.vc; route(); }));
    const box = $('[data-hm]', v), img = $('img', box);
    const paint = () => drawHeat(box, D, bg, hs.vc);
    if (img && !img.complete) img.addEventListener('load', paint, { once: true }); else paint();
    observeWidth(box, paint);
  };
  function drawHeat(box, D, bg, vc) {
    const cv = $('canvas', box), Wd = box.clientWidth, Hd = box.clientHeight;
    if (!Wd || !Hd) return;
    const dpr = Math.min(2, w.devicePixelRatio || 1);
    cv.width = Wd * dpr; cv.height = Hd * dpr;
    const g = cv.getContext('2d'); g.scale(dpr, dpr);
    const R = Math.max(10, Wd / 28);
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
    // 2. colourise: one hue (signal orange) from transparent to light
    if (D.clicks.length) {
      const id = o.getImageData(0, 0, Wd, Hd), p = id.data;
      for (let i = 0; i < p.length; i += 4) {
        const a = p[i + 3] / 255; if (!a) continue;
        const t = Math.min(1, a * 1.6);
        const hi = Math.max(0, t - 0.55) / 0.45; // draft blue #9CC3FF to paper #E9EEF5
        p[i] = Math.round(156 + 77 * hi); p[i + 1] = Math.round(195 + 43 * hi); p[i + 2] = Math.round(255 - 10 * hi); p[i + 3] = Math.round(Math.pow(t, 0.7) * 235);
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
      ${card('Core Web Vitals', all.length ? all.map((x) => `<div style="margin-bottom:12px"><p class="sub">${esc(x.device[0].toUpperCase() + x.device.slice(1))} · ${pl(x.n, 'page view')} · 75th percentile</p><div class="vit">
        <div class="stat"><div class="l">LCP</div><div class="v">${x.lcp == null ? '-' : NF1.format(x.lcp / 1000) + ' s'}</div>${vit('lcp', x.lcp)}</div>
        <div class="stat"><div class="l">INP</div><div class="v">${x.inp == null ? '-' : n(x.inp) + ' ms'}</div>${vit('inp', x.inp)}</div>
        <div class="stat"><div class="l">CLS</div><div class="v">${x.cls == null ? '-' : x.cls.toFixed(3)}</div>${vit('cls', x.cls)}</div></div></div>`).join('') : '<p class="empty">No Web Vitals in this period</p>', 'real visitors')}
      <div class="grid g2">
        ${card('Section attention', rank(D.sections.map((s) => ({ ...s, avg: s.ms / Math.max(1, s.views) })).sort((a, b) => b.avg - a.avg), { k: (r) => `#${esc(r.name)}<small>${esc(r.path)}</small>`, v: (r) => r.avg, vl: (r) => `${dur(r.avg)}<small>${n(r.views)} views</small>`, empty: 'No section time recorded' }), 'avg time in view')}
        ${card('Time on site', tot ? rank([['Under 10 s', T.t0], ['10 to 30 s', T.t10], ['30 s to 1 min', T.t30], ['1 to 3 min', T.t60], ['Over 3 min', T.t180]].map(([k, x]) => ({ k, x: x || 0 })), { k: (r) => r.k, v: (r) => r.x, vl: (r) => `${n(r.x)}<small>${pct(r.x, tot)}</small>` }) : '<p class="empty">No visits in this period</p>', 'engaged time per visit')}
      </div>
      ${card('Scroll depth by page', D.scroll.length ? `<div class="tbl-wrap"><table class="stack cols4 depth-t"><thead><tr><th>Page</th><th class="n">Views</th><th class="n">25%</th><th class="n">50%</th><th class="n">75%</th><th class="n">100%</th><th class="n">Avg time</th></tr></thead><tbody>${D.scroll.slice(0, 6).map((r) => `<tr><td class="head">${esc(r.path)}<small class="m-only">${pl(r.n, 'view')} · ${dur(r.engaged)} average</small></td><td class="n d-only" data-l="Views">${n(r.n)}</td>${['s25', 's50', 's75', 's100'].map((k) => `<td class="n" data-l="${k.slice(1)}%"><span class="cell" style="${tint(r[k], r.n)}">${pct(r[k], r.n)}</span></td>`).join('')}<td class="n d-only" data-l="Avg time">${dur(r.engaged)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="empty">No page views in this period</p>', 'share of views reaching each depth')}
      <div class="grid g2">
        ${card('Most clicked elements', rank(D.clicks.slice(0, 8), { k: (r) => `${target(r.target)}<small class="sel">${esc(r.path)}</small>`, v: (r) => r.n, mut: true, empty: 'No clicks in this period' }), 'clicks')}
        ${card('Rage clicks', rank(D.rage.slice(0, 8), { warn: true, k: (r) => `${target(r.target)}<small class="sel">${esc(r.path)}</small>`, v: (r) => r.n, empty: 'No rage clicks in this period' }), '3 fast clicks in one spot')}
      </div>
      ${card('Calls to action and outbound', rank(D.outbound, { k: (r) => esc(r.name || '?'), v: (r) => r.n, mut: true, empty: 'No CTA or outbound clicks in this period' }), 'clicks')}`;
  };

  const convTags = (c) => (c ? [...new Set(c.split(','))].filter((x) => !/^(cta_click|scroll_75)$/.test(x)).sort((a, b) => CONV_ORDER.indexOf(a) - CONV_ORDER.indexOf(b)).map((x) => `<span class="tag${/qualified|booking/.test(x) ? ' acc' : ''}">${esc(convName(x))}</span>`).join('') : '');
  VIEWS.sessions = async (v, id, alive) => {
    if (id) return sessionView(v, id, alive);
    const D = await call('/sessions');
    if (!alive()) return;
    const shown = state.sessMore || 15;
    v.innerHTML = card('Recent sessions', D.sessions.length ? `<ul class="list">${D.sessions.map((s, i) => `<li${i >= shown ? ' hidden' : ''}><a class="row" href="#sessions/${esc(s.id)}">
      <span class="t">${esc(s.city || cname(s.country))}${s.country ? ` <span class="muted mono">${esc(s.country)}</span>` : ''} <span class="sec" style="font-weight:400">${esc(s.device || '')}</span></span>
      <span class="r">${when(s.started_at)}</span>
      <span class="m">${dur(s.engaged_ms)} · ${n(s.max_scroll)}% scroll · ${pl(s.pageviews, 'page')} · ${esc(s.channel || 'Direct')} · ${esc(s.landing)}${s.variant ? `?g=${esc(s.variant)}` : ''}</span>${s.lead_id || convTags(s.conversions) || !s.linked ? `<span class="tags">${s.linked ? '' : '<span class="tag">Single page view, no consent</span>'}${s.lead_id && !/qualified_form_submit/.test(s.conversions || '') ? '<span class="tag acc">Lead</span>' : ''}${convTags(s.conversions)}</span>` : ''}</a></li>`).join('')}</ul>${D.sessions.length > shown ? `<p style="margin:12px 0 0"><button class="btn sm" type="button" data-more-s>Show ${n(Math.min(15, D.sessions.length - shown))} more</button></p>` : ''}` : '<p class="empty">No sessions in this period</p>', `latest ${D.sessions.length}, ${rangeLabel()}`);
    const ms = $('[data-more-s]', v); if (ms) ms.addEventListener('click', () => { state.sessMore = shown + 15; route(); });
  };
  async function sessionView(v, id, alive) {
    const D = await call(`/sessions/${id}`, { noRange: true });
    if (!alive()) return;
    if (!D.session) { v.innerHTML = '<div class="err-box">Session not found. It may be older than 13 months.</div>'; return; }
    const s = D.session;
    const ev = D.pageviews.map((p) => ({ ts: p.ts, cls: 'pv', h: `Opened <b>${esc(p.path)}</b> <span class="muted">${dur(p.engaged_ms)}, ${n(p.scroll)}% scroll${p.lcp ? `, LCP ${NF1.format(p.lcp / 1000)} s` : ''}</span>` }))
      .concat(D.events.filter((e) => e.type !== 'cta' && !(e.type === 'conversion' && /^(cta_click|form_start)$/.test(e.name))).map((e) => ({ ts: e.ts, cls: e.type === 'conversion' ? 'cv' : '', h: e.type === 'conversion' ? `<b>${esc(convName(e.name))}</b>` : e.type === 'click' ? `Click ${target(e.target)}` : e.type === 'rage' ? `Rage click ${target(e.target)}` : e.type === 'form_start' ? 'Started the form' : e.type === 'cta' ? `CTA <span class="mono">${esc(e.name || '')}</span>` : e.type === 'outbound' ? `Left to <span class="mono">${esc(e.name || '')}</span>` : esc(e.type) })))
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
          <dt>Landing</dt><dd>${esc(s.landing)}${s.variant ? `?g=${esc(s.variant)}` : ''}</dd>
          <dt>Engaged</dt><dd>${dur(s.engaged_ms)} over ${pl(s.pageviews, 'page')}, ${pl(s.clicks, 'click')}</dd>
          <dt>Consent</dt><dd>${s.linked ? 'Accepted: page views linked into one visit' : 'No consent: this page view is not linked to any other'}</dd>
          ${s.lead_id ? `<dt>Lead</dt><dd><a class="ulink" href="#leads/${esc(s.lead_id)}">Open the lead</a></dd>` : ''}
        </dl>`)}
        ${card('Timeline', `<ol class="timeline">${ev.map((e) => `<li class="${e.cls}"><span class="when">${dt(e.ts, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}</span>${e.x ? e.h.replace(/(<small class="sel">|$)/, ` <span class="x">x${e.x}</span>$1`) : e.h}</li>`).join('')}</ol>`, pl(ev.length, 'step'))}
      </div>
      ${D.sections.length ? card('Section attention', rank(D.sections, { k: (r) => `#${esc(r.name)}<small>${esc(r.path)}</small>`, v: (r) => r.ms, vl: (r) => dur(r.ms) }), 'time in view') : ''}`;
  }

  /* leads */
  const SL = { new: 'New', qualified: 'Qualified', booked: 'Booked', client: 'Client', lost: 'Lost' };
  const SLS = SL;
  VIEWS.leads = async (v, id, alive) => {
    const D = await call('/leads', { noRange: true });
    if (!alive()) return;
    state.cache.leads = D.leads;
    const nn = D.counts.new || 0;
    $$('[data-new-count]').forEach((x) => { x.textContent = nn ? String(nn) : ''; });
    if (id) return leadView(v, D.leads.find((l) => l.id === id));
    const f = state.leadFilter || 'all';
    const pool = D.leads.filter((l) => state.test || !l.test);
    const rows = pool.filter((l) => f === 'all' || l.status === f);
    v.innerHTML = `<section class="card"><div class="card-h"><h2>Pipeline</h2><span class="mono">${pl(D.leads.filter((l) => !l.test).length, 'lead')}${state.test && D.leads.some((l) => l.test) ? `, ${n(D.leads.filter((l) => l.test).length)} test shown` : ''}</span></div>
        <div class="chips scroll-x" role="group" aria-label="Filter by status">${[['all', 'All', pool.length]].concat(Object.entries(SL).map(([k, l]) => [k, l, D.counts[k] || 0])).map(([k, l, c]) => `<button type="button" class="chip" data-f="${k}" aria-pressed="${f === k}">${l} <b class="num">${c}</b></button>`).join('')}</div>
</section>
      ${card(f === 'all' ? 'All leads' : SL[f], rows.length ? `<ul class="list">${rows.map((l) => `<li><a class="row" href="#leads/${esc(l.id)}">
        <span class="t">${esc(l.name)} <span class="sec" style="font-weight:400">${esc(l.site)}</span></span><span class="r"><span class="st ${esc(l.status)}">${SL[l.status] || esc(l.status)}</span></span>
        <span class="m">${when(l.ts)} · team ${esc(l.team)} · ${esc(l.variant)} · ${esc(l.utm_source || l.channel || 'direct')}${l.country ? ' · ' + esc(l.country) : ''}</span>${!(l.gclid || l.gbraid || l.wbraid) || !l.qualified || l.test ? `<span class="tags">${l.gclid || l.gbraid || l.wbraid ? '' : '<span class="tag">No ad click</span>'}${l.qualified ? '' : '<span class="tag">Failed form check</span>'}${l.test ? '<span class="tag">Test</span>' : ''}</span>` : ''}</a></li>`).join('')}</ul>` : '<p class="empty">No leads with this status</p>')}
      ${card('Export', `<div class="btns"><button class="btn sm" type="button" data-csv>${icon('download')}Leads CSV</button><button class="btn sm" type="button" data-ads>${icon('download')}Google Ads upload, last 7 days</button></div>
        <p class="note">The upload file holds leads set to Qualified or Client in the last 7 days whose visitor allowed ad measurement, with the click id and a SHA-256 hashed email. Upload it in Google Ads, Data Manager, every Monday.</p>`)}`;
    $$('[data-f]', v).forEach((b) => b.addEventListener('click', () => { state.leadFilter = b.dataset.f; route(); }));
    $('[data-csv]', v).addEventListener('click', () => download('/leads.csv', `leads-${new Date().toISOString().slice(0, 10)}.csv`));
    $('[data-ads]', v).addEventListener('click', () => download('/ads-upload.csv?days=7', `google-ads-offline-${new Date().toISOString().slice(0, 10)}.csv`));
  };
  function leadView(v, l) {
    if (!l) { v.innerHTML = '<div class="err-box">Lead not found. It may have been deleted.</div>'; return; }
    $('#title').textContent = l.name;
    v.innerHTML = `<div class="grid g-main">
        <section class="card"><div class="card-h"><h2>${esc(l.site)}</h2><span class="mono">${dfull(l.ts)}</span></div>
          <dl class="kv"><dt>Email</dt><dd><a class="ulink" href="mailto:${esc(l.email)}">${esc(l.email)}</a></dd><dt>Website</dt><dd>${esc(l.site)}</dd><dt>Team</dt><dd>${esc(l.team)}</dd>
          <dt>Task</dt><dd>${esc(l.task)}</dd>${l.estimate ? `<dt>Calculator</dt><dd>${esc(l.estimate)}</dd>` : ''}<dt>Form check</dt><dd>${l.qualified ? 'Passed (company email, team 5 to 80)' : 'Failed (free email or team size outside 5 to 80)'}</dd></dl>
          <div class="form" style="margin-top:20px">
            <div class="f"><span class="lbl">Status</span><div class="status-pick" role="group" aria-label="Lead status">${Object.entries(SLS).map(([k, x]) => `<button type="button" data-st="${k}" aria-pressed="${l.status === k}">${x}</button>`).join('')}</div></div>
            <div class="f"><label for="l-value">Contract value in EUR (for Client)</label><input id="l-value" type="number" inputmode="decimal" min="0" step="1" value="${l.value == null ? '' : esc(l.value)}"></div>
            <div class="f"><label for="l-notes">Notes</label><textarea id="l-notes" rows="4">${esc(l.notes || '')}</textarea></div>
            <div class="btns"><button class="btn pri" type="button" data-save>Save notes and value</button></div>
          </div>
          <p class="del-line"><button class="linkish dan" type="button" data-del>Delete this lead</button></p></section>
        ${card('Attribution', `<dl class="kv"><dt>Variant</dt><dd>${esc(l.variant)}</dd><dt>Page</dt><dd>${esc(l.page)}</dd>
          <dt>Source</dt><dd>${esc([l.utm_source, l.utm_medium].filter(Boolean).join(' / ') || l.channel || 'direct')}</dd><dt>Campaign</dt><dd>${esc(l.utm_campaign || '-')}</dd><dt>Keyword</dt><dd>${esc(l.utm_term || '-')}</dd>
          <dt>gclid</dt><dd class="mono">${esc(l.gclid || '-')}</dd>${l.gbraid ? `<dt>gbraid</dt><dd class="mono">${esc(l.gbraid)}</dd>` : ''}${l.wbraid ? `<dt>wbraid</dt><dd class="mono">${esc(l.wbraid)}</dd>` : ''}
          <dt>Ad consent</dt><dd>user data ${esc(l.consent_ad_user_data || 'unknown')}, personalisation ${esc(l.consent_ad_personalization || 'unknown')}</dd>
          <dt>Country</dt><dd>${esc([l.city, cname(l.country)].filter(Boolean).join(', '))}</dd>
          <dt>Visit</dt><dd>${l.sid ? `<a class="ulink" href="#sessions/${esc(l.sid)}">${pl(l.pageviews, 'page')}, ${dur(l.engaged_ms)}</a>` : 'not linked'}</dd></dl>`)}
      </div>`;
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
        <div class="kpi"><span class="l">Spend</span><span class="v">${eur(R.cost)}</span><span class="d">${rangeLabel()}</span></div>
        <div class="kpi"><span class="l">Cost per click</span><span class="v">${eur(R.cpc)}</span><span class="d">${pl(R.clicks, 'click')} entered</span></div>
        <div class="kpi"><span class="l">Cost per lead</span><span class="v">${eur(R.cpl)}</span><span class="d">${pl(R.leads, 'lead')}</span></div>
        <div class="kpi"><span class="l">Cost per qualified call</span><span class="v">${eur(R.cpq)}</span><span class="d">${n(R.booked)} booked or client</span></div>
      </div>
      <div class="grid g-main-r">
        <section class="card"><div class="card-h"><h2>Kill rules</h2><span class="mono">all time</span></div>
          ${K.stop ? `<div class="alarm" role="alert"><span class="lamp on"></span><span><b>Stop all campaigns.</b> ${esc(K.stop_reason)}. Pause every campaign and check billing.</span></div>` : ''}
          ${K.countries.filter((c) => c.pause).map((c) => `<div class="alarm" role="alert" style="margin-top:8px"><span class="lamp on"></span><span><b>Pause ${esc(c.country ? cname(c.country) : 'the untagged spend')}.</b> ${eur(c.cost)} spent with no qualified booked call.</span></div>`).join('')}
          ${K.countries.map((c) => `<div class="rule"><div class="top2"><span>${esc(c.country ? cname(c.country) : 'No country set')}</span><span class="num">${eur(c.cost)} / ${eur0(K.country_cap)} · ${n(c.booked)} booked</span></div><div class="meter${c.pause ? ' hot' : c.booked ? ' ok' : c.progress >= 0.8 ? ' warn' : ''}"><i style="width:${(c.progress * 100).toFixed(1)}%"></i></div>${!c.pause && c.progress >= 0.8 && !c.booked ? `<span class="warn-t">${eur(K.country_cap - c.cost)} left before the pause rule</span>` : c.booked ? '<span class="ok-t">Rule met: a qualified call is booked</span>' : ''}</div>`).join('') || '<p class="empty">No spend entered yet</p>'}
          <div class="rule"><div class="top2"><span>Budget cap</span><span class="num">${eur(K.total)} / ${eur0(K.total_cap)} · ${pl(K.clients, 'client')}</span></div><div class="meter${K.total >= K.total_cap && !K.clients ? ' hot' : ''}"><i style="width:${Math.min(100, (K.total / K.total_cap) * 100).toFixed(1)}%"></i></div></div>
          <div class="rule"><div class="top2"><span>Date stop</span><span class="num">${isoDay(K.date)} · ${daysLeft > 0 ? pl(daysLeft, 'day') + ' left' : 'reached'}</span></div></div>
          <p class="note">Pause a country at ${eur(K.country_cap)} with no qualified booked call. Stop everything at ${eur(K.total_cap)} or on ${isoDay(K.date)} with no signed client. Booked means a lead set to Booked or Client.</p></section>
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
      ${card('Entries', D.rows.length ? `<div class="tbl-wrap"><table class="stack spend-t"><thead><tr><th>Day</th><th class="n">Cost</th><th class="n">Clicks</th><th class="n">CPC</th><th><span class="vh">Delete</span></th></tr></thead><tbody>${D.rows.map((r, i) => `<tr${i >= 14 && !state.spendAll ? ' hidden' : ''}><td class="head">${dday(Date.parse(r.day + 'T12:00:00Z'))}${r.country ? ` <span class="muted">${esc(r.country)}</span>` : ''}<small class="sel">${esc(r.campaign)}</small></td><td class="n" data-l="Cost">${eur(r.cost)}</td><td class="n" data-l="Clicks">${n(r.clicks)}</td><td class="n" data-l="CPC">${r.clicks ? eur(r.cost / r.clicks) : '-'}</td><td class="n del"><button class="icon-btn" type="button" data-del-spend='${esc(JSON.stringify({ day: r.day, campaign: r.campaign, country: r.country }))}' aria-label="Delete ${esc(r.day)} ${esc(r.campaign)}"><svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M6 7l1 13h10l1-13"/><path d="M9 7V4h6v3"/></svg></button></td></tr>`).join('')}</tbody></table></div>${D.rows.length > 14 && !state.spendAll ? `<p style="margin:12px 0 0"><button class="btn sm" type="button" data-all>Show all ${n(D.rows.length)} entries</button></p>` : ''}` : '<p class="empty">No spend entered yet. Enter each day from the Google Ads campaign report.</p>', 'manual, EUR')}`;
    $('#s-day', v).addEventListener('input', (e) => { $('[data-day-h]', v).textContent = e.target.value ? isoDay(e.target.value) : ''; });
    const allB = $('[data-all]', v); if (allB) allB.addEventListener('click', () => { state.spendAll = true; route(); });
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
        <div class="toggle"><div><b>Alerts for new leads</b><p>${pushOk ? (ios && !standalone ? 'On iPhone, add the app to the home screen first, then turn this on.' : 'A notification when the form is sent.') : 'This browser does not support notifications.'}</p></div><label class="switch"><input type="checkbox" data-push${sub ? ' checked' : ''}${pushOk ? '' : ' disabled'} aria-label="Alerts for new leads"><i></i></label></div>
        <div class="toggle"><div><b>Leave my visits out</b><p>Visits to adriancapraru.com from this browser are not counted.</p></div><label class="switch"><input type="checkbox" data-internal${LS.get('ac-internal') === '1' ? ' checked' : ''} aria-label="Leave my visits out"><i></i></label></div>
        <div class="toggle"><div><b>Show test traffic</b><p>Visits with gclid=test or utm_source=test, and @example.com leads.</p></div><label class="switch"><input type="checkbox" data-test${state.test ? ' checked' : ''} aria-label="Show test traffic"><i></i></label></div>
      </section>
      <section class="card"><div class="card-h"><h2>Reporting</h2><span class="mono">saved on the server</span></div>
        <form class="form" data-settings>
          <div class="f"><label for="st-tz">Time zone for days</label><input id="st-tz" type="text" value="${esc(S.tz)}"></div>
          <div class="row2"><div class="f"><label for="st-cq">Conversion name, qualified call</label><input id="st-cq" type="text" value="${esc(S.conv_qualified)}"></div>
          <div class="f"><label for="st-cc">Conversion name, client</label><input id="st-cc" type="text" value="${esc(S.conv_client)}"></div></div>
          <div class="row2"><div class="f"><label for="st-k1">Pause a country at (EUR)</label><input id="st-k1" type="number" value="${esc(S.kill_country_eur)}"></div>
          <div class="f"><label for="st-k2">Stop everything at (EUR)</label><input id="st-k2" type="number" value="${esc(S.kill_total_eur)}"></div></div>
          <div class="f"><label for="st-kd">Stop date with no signed client <span class="hint">${isoDay(S.kill_date)}</span></label><input id="st-kd" type="date" lang="en-GB" value="${esc(S.kill_date)}"></div>
          <button class="btn pri" type="submit">Save</button>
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
      try { await call('/settings', { method: 'PUT', noRange: true, body: { tz: $('#st-tz', v).value.trim(), conv_qualified: $('#st-cq', v).value.trim(), conv_client: $('#st-cc', v).value.trim(), kill_country_eur: $('#st-k1', v).value, kill_total_eur: $('#st-k2', v).value, kill_date: $('#st-kd', v).value } }); state.settings = null; toast('Settings saved'); } catch (x) { toast(x.message); }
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
  };
  const b64u = (s) => { const p = '='.repeat((4 - (s.length % 4)) % 4), b = atob((s + p).replace(/-/g, '+').replace(/_/g, '/')); return Uint8Array.from(b, (c) => c.charCodeAt(0)); };

  /* ---------- boot ---------- */
  async function boot() {
    if (!authed()) { login(); return; }
    shell();
    $('#app').removeAttribute('aria-busy');
    if (!state.settings) call('/me', { noRange: true }).then((m) => { state.settings = m.settings; }).catch(() => {});
    if (!location.hash) history.replaceState(null, '', '#overview');
    route();
    if (!/^#?overview/.test(location.hash || '#overview')) call('/overview').then((o) => setLive(o.live.visitors)).catch(() => {});
    call('/leads', { noRange: true }).then((L) => { const c = L.counts.new || 0; $$('[data-new-count]').forEach((x) => { x.textContent = c ? String(c) : ''; }); }).catch(() => {});
  }
  w.addEventListener('hashchange', () => { if (authed()) route(); });
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('/admin/sw.js', { scope: '/admin/' }).catch(() => {});
  navigator.serviceWorker && navigator.serviceWorker.addEventListener('message', (e) => { if (e.data && e.data.type === 'push' && /^(#overview|#leads)/.test(location.hash || '#overview')) route(); });
  boot();
})();
