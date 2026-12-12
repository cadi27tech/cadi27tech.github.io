/* /automation page behaviour: hero loop and job ticket (one pause control), run log, calculator, qualifying form,
   sticky phone CTA and conversion hooks. The page is complete without this file. No third-party requests. */
(() => {
  const d = document, w = window;
  const $ = (s, el = d) => el.querySelector(s);
  const $$ = (s, el = d) => Array.from(el.querySelectorAll(s));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  // Conversion hooks: window.trackConversion is defined in the page head behind the Consent Mode stub (denied by default).
  // Every event carries the ad-group variant (?g=), set on <html data-variant> by the inline swap script.
  const variant = d.documentElement.dataset.variant || 'default';
  // CTA labels below the hero (calculator, sticky bar) are parsed after the inline swap, so the variant label is set here.
  if (w.__auV && w.__auV.cta) $$('[data-cta-l]').forEach((x) => { x.textContent = w.__auV.cta; });
  const track = (name, extra) => {
    const params = Object.assign({ variant }, extra || {});
    let sent = false;
    try { sent = !!(w.trackConversion && w.trackConversion(name, params)); } catch (e) { sent = false; }
    if (local) console.info(`[conversion] ${name}: ${sent ? 'sent' : 'held, no consent'}`, params);
  };

  // ---------- Consent banner (Consent Mode v2 Basic; defaults denied in the page head, before any tag) ----------
  // A stored choice is re-applied in the head. No Google tag loads while automation.tags is empty; when an id is set, the tag
  // loads only after consent is granted. A Google-certified CMP may replace this banner before launch (research 24 s.3c).
  // Other scripts read window.auConsent.get() ('granted', 'denied' or null) and listen for the 'consent-change' event on document.
  const LS = { get: (k) => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode: the choice lasts for this page view */ } } };
  const consentEl = $('[data-consent]');
  let tagsLoaded = false;
  const loadTags = () => {
    const t = w.acTags || {}, id = t.adsTagId || t.ga4Id;
    if (tagsLoaded || !id) return; // empty config: nothing third-party is requested
    tagsLoaded = true;
    const sc = d.createElement('script'); sc.async = true; sc.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`; d.head.appendChild(sc);
    w.gtag('js', new Date());
    [t.adsTagId, t.ga4Id].filter(Boolean).forEach((x) => w.gtag('config', x));
  };
  let consentNow = LS.get('ac-consent');
  if (consentNow !== 'granted' && consentNow !== 'denied') consentNow = null;
  const showConsent = (focus) => {
    if (!consentEl) return;
    consentEl.hidden = false; d.documentElement.classList.add('has-consent');
    // reserve the bar's height at the foot of the page, so it never covers the last content
    d.documentElement.style.setProperty('--consent-h', `${consentEl.offsetHeight}px`);
    requestAnimationFrame(() => consentEl.classList.add('is-on'));
    if (focus) $('[data-consent-choice]', consentEl).focus();
  };
  const choose = (v) => {
    consentNow = v; LS.set('ac-consent', v);
    if (w.gtag) w.gtag('consent', 'update', { ad_storage: v, ad_user_data: v, ad_personalization: v, analytics_storage: v });
    (w.dataLayer = w.dataLayer || []).push({ event: 'ac_consent', consent: v });
    if (consentEl) { consentEl.classList.remove('is-on'); consentEl.hidden = true; }
    d.documentElement.classList.remove('has-consent');
    d.dispatchEvent(new CustomEvent('consent-change', { detail: { state: v } }));
    if (v === 'granted') loadTags();
  };
  w.auConsent = { get: () => consentNow, granted: () => consentNow === 'granted', set: (v) => { if (v === 'granted' || v === 'denied') choose(v); }, open: () => showConsent(true) };
  if (consentEl) {
    $$('[data-consent-choice]', consentEl).forEach((b) => b.addEventListener('click', () => choose(b.dataset.consentChoice)));
    $$('[data-consent-open]').forEach((b) => b.addEventListener('click', () => showConsent(true)));
    // No choice yet: the bar waits for the first scroll or 6 s, whichever comes first, so the first view is the offer alone.
    // Every tag stays denied by default until Accept, so nothing third-party runs in the meantime.
    if (!consentNow) {
      let tm = 0;
      const arm = () => { clearTimeout(tm); w.removeEventListener('scroll', arm); if (!consentNow && consentEl.hidden) showConsent(false); };
      tm = setTimeout(arm, 6000);
      w.addEventListener('scroll', arm, { passive: true });
    } else if (consentNow === 'granted') loadTags();
  }

  // ---------- Ad attribution: click ids, UTM tags and ValueTrack values from the landing URL (research 23 s.4) ----------
  // Held in memory and in the form's hidden fields. Only after Accept is it also kept in sessionStorage for the visit (so a
  // second page in the tab keeps it); Reject removes it. No device storage is read or written before a choice.
  const ATTR = ['gclid', 'gbraid', 'wbraid', 'g', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'cid', 'agid', 'kw', 'mt', 'dev', 'net', 'cur'];
  const SS = { get: (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) { /* storage off */ } }, del: (k) => { try { sessionStorage.removeItem(k); } catch (e) { /* storage off */ } } };
  const attr = (() => {
    let a = {};
    if (consentNow === 'granted') { try { a = JSON.parse(SS.get('ac-attr') || '{}') || {}; } catch (e) { a = {}; } }
    const q = new URLSearchParams(location.search);
    if (ATTR.some((k) => q.get(k))) ATTR.forEach((k) => { if (q.get(k)) a[k] = q.get(k).slice(0, 200); });
    if (!a.landing_ts) a.landing_ts = new Date().toISOString();
    return a;
  })();
  const keepAttr = () => { if (consentNow === 'granted') SS.set('ac-attr', JSON.stringify(attr)); else if (consentNow === 'denied') SS.del('ac-attr'); };
  keepAttr();
  const fillAttr = (f) => {
    if (!f) return;
    ATTR.concat('landing_ts').forEach((k) => { if (f.elements[k]) f.elements[k].value = attr[k] || ''; });
    const c = consentNow === 'granted' ? 'granted' : 'denied';
    ['consent_ad_user_data', 'consent_ad_personalization'].forEach((k) => { if (f.elements[k]) f.elements[k].value = c; });
  };
  fillAttr($('#au-form'));
  d.addEventListener('consent-change', () => { keepAttr(); fillAttr($('#au-form')); });

  // ---------- Expand paths: secondary links to the deeper site pages and the inline expanders, tracked ----------
  d.addEventListener('click', (e) => { const a = e.target.closest && e.target.closest('[data-track]'); if (a) track(a.dataset.track, { target: a.dataset.target || a.getAttribute('href') || '' }); });
  $$('details.au-more').forEach((x) => x.addEventListener('toggle', () => { if (x.open) { const g = x.closest('[data-key]'); track('expand_click', { target: `more:${g ? g.dataset.key : ''}` }); } }));

  // ---------- Funnel events (no-op until consent and a tag exist): scroll_75; the booking tool's hook ----------
  let s75 = false;
  const onScroll = () => { if (s75) return; const h = d.documentElement.scrollHeight - innerHeight; if (h > 0 && scrollY / h >= 0.75) { s75 = true; track('scroll_75'); w.removeEventListener('scroll', onScroll); } };
  w.addEventListener('scroll', onScroll, { passive: true });
  w.acBookingConfirmed = (detail) => track('booking_confirmed', detail && typeof detail === 'object' ? detail : {});

  // ---------- Hero: the rendered loop drives the job ticket (one pause control for both) ----------
  // The first-frame poster sits under the <video>; the video fades in on its first played frame, so there is no jump.
  // Reduced motion, Save-Data or blocked autoplay: the full render (still) and the completed ticket from the HTML.
  const media = $('.au-media'), pauseBtn = $('.au-pause'), ticket = $('[data-ticket]'), plate = $('.au-plate');
  let video = $('video.au-video', media || d);
  let paused = false, inView = true;
  // round 27: phones show the still render, so the paper stack and its seam are always in view after the run card (the
  // loop, zoomed to the stack, passes through frames where the stack is still forming)
  if (media && matchMedia('(max-width: 47.99rem)').matches) media.classList.add('is-still');
  let still = !video || !media || media.classList.contains('is-still');
  const rows = ticket ? $$('.au-tk-steps li', ticket) : [];
  const stateEl = ticket && $('[data-tk-state]', ticket);
  const gate = rows.find((r) => r.classList.contains('is-gate'));
  // Each step's key reads its done label (data-k) only once the step is done; before that a pending label, so a step never
  // says "Done" while its time still shows --:--:--: the gate waits for a person, the last step is sending, others queue.
  const keyOf = (r) => $('.au-tk-k', r);
  const doneK = (r) => { const k = keyOf(r); return k ? (k.dataset.k || k.textContent) : ''; };
  const pendingK = (r, i, active) => (r === gate ? (active ? 'Waiting for a person' : 'Needs sign-off') : !active ? 'Queued' : i === rows.length - 1 ? 'Sending' : 'In progress');
  const complete = () => {
    rows.forEach((r) => { r.classList.add('is-done'); r.classList.remove('is-active'); const k = keyOf(r); if (k) k.textContent = doneK(r); });
    if (stateEl) stateEl.textContent = `Logged, ${rows.length} of ${rows.length}`;
  };
  const goStill = () => {
    if (still) return;
    still = true;
    if (video) { video.pause(); video.removeAttribute('src'); $$('source', video).forEach((x) => x.removeAttribute('src')); video.load(); video.remove(); video = null; }
    if (w.__auSet) w.__auSet('still');
    if (pauseBtn) pauseBtn.hidden = true;
    complete();
  };
  const playVideo = () => {
    if (!video || still || paused || !inView || d.hidden) return;
    const p = video.play();
    if (p && p.catch) p.catch((e) => { if (e && e.name === 'NotAllowedError') goStill(); });
  };
  const stopVideo = () => { if (video && !still) video.pause(); };

  // Ticket steps light from video time, not timers: [read, draft, sign-off, done] seconds per media (content.mjs automation.media,
  // measured on each loop). The sign-off diamond lights on the loop's orange flare; the run resets when the loop wraps.
  let sync = null;
  try { sync = JSON.parse(plate.dataset.sync)[d.documentElement.dataset.media || 'default'].sync; } catch (e) { sync = null; }
  let shown = -1, lastT = 0;
  const drawTicket = (n, lead) => {
    const active = n < rows.length && lead ? n : -1;
    const key = n * 10 + (active + 1);
    if (key === shown) return;
    shown = key;
    rows.forEach((r, i) => { r.classList.toggle('is-done', i < n); r.classList.toggle('is-active', i === active); const k = keyOf(r); if (k) k.textContent = i < n ? doneK(r) : pendingK(r, i, i === active); });
    if (stateEl) stateEl.textContent = n >= rows.length ? `Logged, ${rows.length} of ${rows.length}` : (rows[active] === gate ? 'Held for approval' : n === 0 && !lead ? 'Waiting for the next run' : `Running, step ${n + 1} of ${rows.length}`);
  };
  const atTime = (t) => {
    if (still) return;
    if (t + 0.05 < lastT && ticket) { ticket.classList.add('is-reset'); setTimeout(() => ticket.classList.remove('is-reset'), 360); }
    lastT = t;
    const n = sync.filter((s) => t >= s).length;
    // The next step shows as active (lead) for the 0.6 s before it lights, and the gate waits for a person from the draft on.
    const next = sync[n];
    drawTicket(n, next != null && (t >= next - 0.6 || rows[n] === gate));
  };
  // QA hook: draw the ticket as it stands at a loop time (qa-landing checks the states stay consistent)
  if (sync && rows.length) w.__auTicketAt = (t) => { const was = still; still = false; atTime(t); still = was; };
  if (video && !still && !reduce && sync && rows.length) {
    if ('requestVideoFrameCallback' in video) {
      const cb = (now, meta) => { if (!video) return; atTime(meta.mediaTime); video.requestVideoFrameCallback(cb); };
      video.requestVideoFrameCallback(cb);
    } else {
      let raf = 0;
      const tick = () => { if (!video) { raf = 0; return; } atTime(video.currentTime); raf = video.paused ? 0 : requestAnimationFrame(tick); };
      video.addEventListener('play', () => { if (!raf) raf = requestAnimationFrame(tick); });
      video.addEventListener('timeupdate', () => atTime(video.currentTime));
    }
    // Until the first frame plays, the ticket shows the completed run from the HTML; then it follows the loop.
    video.addEventListener('playing', () => { media.classList.add('is-playing'); atTime(video.currentTime); }, { once: true });
    // Autoplay attribute first; if the browser has not started it once data is ready, ask once and fall back to the still.
    video.addEventListener('canplay', () => { if (video && video.paused && !paused) playVideo(); }, { once: true });
    const srcs = $$('source', video);
    if (srcs.length) srcs[srcs.length - 1].addEventListener('error', goStill);
  }

  if (plate && !reduce && !still) {
    if (pauseBtn) {
      pauseBtn.hidden = false;
      pauseBtn.addEventListener('click', () => {
        paused = !paused;
        pauseBtn.setAttribute('aria-pressed', String(paused));
        pauseBtn.firstElementChild.textContent = paused ? 'Play motion' : 'Pause motion';
        if (paused) stopVideo(); else playVideo();
      });
    }
    new IntersectionObserver(([e]) => {
      inView = e.isIntersecting;
      if (inView) playVideo(); else stopVideo();
    }, { threshold: 0.05 }).observe(plate);
    d.addEventListener('visibilitychange', () => { if (d.hidden) stopVideo(); else playVideo(); });
  }

  // ---------- Run log: lines print in order once the log is in view ----------
  const log = $('.au-log');
  if (log && !reduce && 'IntersectionObserver' in w) {
    log.classList.add('is-armed');
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { log.classList.add('is-run'); io.disconnect(); } }, { threshold: 0.35 });
    io.observe(log);
  }

  // ---------- Calculator ----------
  const calc = $('[data-calc]');
  const form = $('#au-form');
  let estimate = '';
  if (calc) {
    const weeks = +calc.dataset.weeks || 46;
    const el = (id) => $(`#${id}`, calc);
    const people = el('c-people'), hours = el('c-hours'), rate = el('c-rate'), share = el('c-share'), cur = el('c-cur');
    // Currency: ?cur=eur|gbp from the ad (set per campaign) first, else the UK time zones start in pounds, else euros.
    // Nothing is stored; the time zone is read in the browser only.
    const qc = (new URLSearchParams(location.search).get('cur') || '').toLowerCase();
    let tz = '';
    try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
    if (cur) cur.value = qc === 'gbp' || qc === 'eur' ? qc.toUpperCase() : /^Europe\/(London|Belfast)$/.test(tz) ? 'GBP' : 'EUR';
    const out = (k) => $(`[data-out="${k}"]`, calc);
    const nf = new Intl.NumberFormat('en-GB', { maximumFractionDigits: 0 });
    const fill = (r) => r.style.setProperty('--p', `${((r.value - r.min) / (r.max - r.min)) * 100}%`);
    const shown = { h: 0, m: 0 };
    let raf = 0, srTimer = 0, used = false;
    // Each input has three controls that stay in sync: the slider, the number field and the minus / plus steppers.
    const clamp = (r, v) => { const st = +r.step || 1, lo = +r.min, hi = +r.max; v = Math.round((Number.isFinite(v) ? v : +r.value) / st) * st; return Math.min(hi, Math.max(lo, v)); };
    const numOf = (r) => el(`${r.id}-n`);
    const setVal = (r, v, writeNum = true) => { r.value = String(clamp(r, v)); if (writeNum) numOf(r).value = r.value; };
    [people, hours, rate, share].forEach((r) => {
      const n = numOf(r);
      r.addEventListener('input', () => { n.value = r.value; });
      n.addEventListener('input', () => { if (n.value !== '') setVal(r, +n.value, false); });
      n.addEventListener('change', () => { setVal(r, +n.value); update(true); });
    });
    $$('.au-sb', calc).forEach((b) => b.addEventListener('click', () => {
      const r = el(b.dataset.for);
      setVal(r, +r.value + (+b.dataset.dir) * (+r.step || 1));
      update(true); markUsed();
    }));
    const markUsed = () => { if (!used) { used = true; track('calculator_used'); } };
    const paint = (h, m, c) => { out('hours').textContent = nf.format(h); out('money').textContent = `${c} ${nf.format(m)}`; };
    const update = (animate) => {
      [people, hours, rate, share].forEach(fill);
      const p = +people.value, hw = +hours.value, r = +rate.value, s = +share.value, c = cur.value;
      const h = Math.round(p * hw * weeks * s / 100), m = Math.round(h * r);
      out('share-l').textContent = `${s}% of the task time automated, as set above`;
      estimate = `${nf.format(h)} hours a year, ${c} ${nf.format(m)} a year (${p} people x ${hw} hours a week, ${s}% automated, ${c} ${r} an hour, ${weeks} weeks)`;
      cancelAnimationFrame(raf);
      if (!animate || reduce) { shown.h = h; shown.m = m; paint(h, m, c); }
      else {
        const h0 = shown.h, m0 = shown.m, t0 = performance.now(), T = 420;
        const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2); // cubic in-out, the brief's move curve
        const step = (t) => {
          const k = Math.min(1, (t - t0) / T), e = ease(k);
          shown.h = Math.round(h0 + (h - h0) * e); shown.m = Math.round(m0 + (m - m0) * e);
          paint(shown.h, shown.m, c);
          if (k < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      }
      clearTimeout(srTimer);
      srTimer = setTimeout(() => { out('sr').textContent = `About ${nf.format(h)} hours and ${c} ${nf.format(m)} back per year.`; }, 700);
    };
    calc.addEventListener('input', () => { update(true); markUsed(); });
    cur.addEventListener('change', () => update(false));
    update(false);
    $$('[data-estimate]', calc).forEach((a) => a.addEventListener('click', () => { if (form) form.elements.estimate.value = estimate; }));
  }

  // ---------- CTAs: keyboard and mouse users land in the first field ----------
  $$('a[href="#book"]').forEach((a) => a.addEventListener('click', () => {
    track('cta_click', { where: a.dataset.cta || '' });
    if (!coarse && form && !form.hidden) setTimeout(() => { const f = $('#f-name'); if (f) f.focus({ preventScroll: true }); }, reduce ? 0 : 450);
  }));

  // ---------- Qualifying form ----------
  if (form) {
    const endpoint = (form.dataset.endpoint || '').trim();
    if (form.elements.variant) form.elements.variant.value = variant;
    form.addEventListener('focusin', function started() { form.removeEventListener('focusin', started); track('form_start'); });
    const done = $('.au-done'), status = $('.au-status', form), submit = $('.au-submit', form);
    const FREE = /@(gmail|googlemail|yahoo|ymail|hotmail|outlook|live|msn|icloud|me|mac|aol|proton|protonmail|pm|gmx|mail|yandex|zoho)\.[a-z.]+$/i;
    const val = (n) => (form.elements[n] && form.elements[n].value ? String(form.elements[n].value).trim() : '');
    const site = (v) => v.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/+$/, '');
    const rules = {
      name: () => (val('name').length < 2 ? 'Enter a name.' : ''),
      email: () => { const v = val('email'); if (!v) return 'Enter a work email.'; if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) return 'Enter an email address like name@company.ie.'; if (FREE.test(v)) return 'Use a work email on the company\'s own domain.'; return ''; },
      site: () => { const v = site(val('site')); if (!v) return 'Enter the company website.'; return /^([a-z0-9-]+\.)+[a-z]{2,}(\/\S*)?$/i.test(v) ? '' : 'Enter the website like company.ie.'; },
      team: () => (form.querySelector('input[name="team"]:checked') ? '' : 'Choose a team size.'),
      task: () => (val('task').length < 12 ? 'Describe the task in a sentence or two.' : ''),
    };
    const LABEL = { name: 'name', email: 'work email', site: 'website', team: 'team size', task: 'task' };
    const errEl = { name: $('#f-name-err'), email: $('#f-email-err'), site: $('#f-site-err'), team: $('#f-team-err'), task: $('#f-task-err') };
    const fields = (n) => (n === 'team' ? $$('input[name="team"]', form) : [form.elements[n]]);
    const show = (n, msg) => {
      fields(n).forEach((f) => { if (msg) f.setAttribute('aria-invalid', 'true'); else f.removeAttribute('aria-invalid'); });
      errEl[n].textContent = msg; errEl[n].hidden = !msg;
    };
    let tried = false;
    Object.keys(rules).forEach((n) => {
      fields(n).forEach((f) => {
        f.addEventListener(n === 'team' ? 'change' : 'input', () => { if (tried || f.getAttribute('aria-invalid')) show(n, rules[n]()); });
        if (n !== 'team') f.addEventListener('blur', () => { if (val(n)) show(n, rules[n]()); });
      });
    });

    // Booking: after the form, the call slot is picked in the booking tool (new tab); the email reply stays as the fallback
    $$('[data-book-link]').forEach((a) => a.addEventListener('click', () => track('booking_click', { target: 'booking-tool' })));
    const finish = (msg) => {
      form.hidden = true; done.hidden = false;
      // round 28: step 01 is done, step 02 (pick a time) is the current step
      $$('[data-next-step]').forEach((li) => li.setAttribute('aria-current', 'step'));
      if (msg) $('[data-done-msg]', done).innerHTML = msg;
      done.focus({ preventScroll: true });
      done.scrollIntoView({ block: 'start', behavior: reduce ? 'auto' : 'smooth' });
    };
    const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      tried = true;
      if (val('fax')) { finish(); return; } // honeypot: bots get the done state and nothing is sent
      const bad = Object.keys(rules).filter((n) => { const m = rules[n](); show(n, m); return !!m; });
      if (bad.length) {
        status.textContent = `${bad.length === 1 ? 'One field needs' : `${bad.length} fields need`} attention: ${bad.map((n) => LABEL[n]).join(', ')}.`;
        fields(bad[0])[0].focus();
        return;
      }
      status.textContent = '';
      fillAttr(form);
      const ad = {};
      ATTR.concat('landing_ts', 'consent_ad_user_data', 'consent_ad_personalization').forEach((k) => { ad[k] = val(k); });
      const payload = { name: val('name'), email: val('email'), site: site(val('site')), team: form.querySelector('input[name="team"]:checked').value, task: val('task'), estimate: val('estimate'), variant, page: location.pathname, ad, ts: new Date().toISOString() };
      // Qualified: a company-domain email (free mail is refused above), the task filled in and a team of 5 to 80.
      const qualified = !FREE.test(payload.email) && payload.task.length >= 12 && /^(5 to 20|21 to 80)$/.test(payload.team);

      if (!endpoint) {
        // No booking backend yet. Dev: log the payload. Live: keep the lead with a prefilled email instead of losing it.
        if (local) console.info('[automation form] formEndpoint is empty in content.mjs; payload not sent:', payload);
        const mail = form.dataset.mail || '';
        const body = `Name: ${payload.name}\nWork email: ${payload.email}\nWebsite: ${payload.site}\nTeam size: ${payload.team}\nTask: ${payload.task}
Page version: ${payload.variant}${payload.estimate ? `\nCalculator: ${payload.estimate}` : ''}${ad.gclid || ad.gbraid || ad.wbraid ? `
Ad click: ${ad.gclid || ad.gbraid || ad.wbraid}` : ''}${ad.utm_source ? `
Source: ${[ad.utm_source, ad.utm_medium, ad.utm_campaign, ad.utm_term].filter(Boolean).join(' / ')}` : ''}`;
        const href = `mailto:${mail}?subject=${encodeURIComponent('Free audit request')}&body=${encodeURIComponent(body)}`;
        finish(local
          ? 'Development mode: no form endpoint is set, so nothing was sent. The payload is in the browser console.'
          : `The details were not sent from this page. Pick a time below, or <a class="ulink" href="${esc(href)}">send these details by email</a> and a reply with times follows.`);
        return;
      }
      submit.setAttribute('aria-busy', 'true');
      const label = submit.firstElementChild, text = label.textContent;
      label.textContent = 'Sending…';
      try {
        const r = await fetch(endpoint, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload) });
        if (!r.ok) throw new Error(String(r.status));
        track('form_submit', { team: payload.team });
        if (qualified) track('qualified_form_submit', { team: payload.team });
        finish();
      } catch (err) {
        status.textContent = `Sending failed. Try again, or email ${form.dataset.mail || 'the address in the footer'}.`;
      } finally {
        submit.removeAttribute('aria-busy'); label.textContent = text;
      }
    });
  }

  // ---------- Header CTA: outlined while the hero CTA is on screen, filled once it scrolls away ----------
  const sticky = $('.au-sticky'), heroCta = $('.au-hero .ctas'), book = $('#book');
  if (heroCta && 'IntersectionObserver' in w) new IntersectionObserver(([e]) => { d.documentElement.classList.toggle('au-past-hero', !e.isIntersecting); }).observe(heroCta);
  else d.documentElement.classList.add('au-past-hero');

  // ---------- Sticky CTA on phones: shown between the hero CTA and the form ----------
  if (sticky && heroCta && book && 'IntersectionObserver' in w && matchMedia('(max-width: 63.99rem)').matches) {
    sticky.hidden = false;
    const seen = { hero: true, book: false };
    // Hidden while the hero CTA, any other inline CTA (calculator) or the form is on screen: never two identical buttons at once.
    const inline = $$('main [data-cta]').filter((a) => !a.closest('.au-hero') && !a.closest('.au-sticky'));
    // round 28: also hidden while the run card is on screen, so the bar never cuts the card mid-row
    if (ticket) inline.push(ticket);
    const vis = new Set();
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.target === book) seen.book = e.isIntersecting; else if (e.target === heroCta) seen.hero = e.isIntersecting; else if (e.isIntersecting) vis.add(e.target); else vis.delete(e.target); });
      sticky.classList.toggle('is-on', !seen.hero && !seen.book && !vis.size);
    });
    io.observe(heroCta); io.observe(book); inline.forEach((a) => io.observe(a));
  }
})();
