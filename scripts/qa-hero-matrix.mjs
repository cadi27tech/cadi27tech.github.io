// Hero and consent-bar layout over a responsive matrix (phones to ultrawide), every ad-group variant, in two states:
// "clean" (a returning visitor with a stored choice: no bar) and "+consent" (a first visit: the bar is absent on the first
// view, then opens on the first scroll, as it does after a scroll or 6 s). Bounding-box checks, measured on the text's own
// line boxes (Range rects), not the element boxes, so text that overflows its column is caught:
// - every hero element is shown: eyebrow, H1, the full sub (never the short one), the CTA row, the three checks, the
//   founder line, the ticket
// - first screen, clean and with the bar open: eyebrow, H1, full sub, CTA row, checks and founder line between the header
//   and the viewport foot or 16 px above the top of the bar, at every size, phones included; from 768 px wide also the
//   whole ticket;
//   on phones the ticket, scrolled to, is never under the bar or the sticky CTA bar
// - hero copy keeps >= 24 px from the ticket and from the rendered plate; no horizontal scroll
// - consent bar: absent on the first view, opens on the first scroll; at most 4.5rem tall from 64rem (72 px; 90 px where the root is 20 px from 2200 px, round 25), at most 104 px on
//   phones; the sticky bar is hidden while it is open; Accept and Reject the same size
// - the H1: 4 lines or fewer, no short word (under 6 letters) alone on a line, no line ending on "no", and no line holding
//   the end of one sentence and the start of the next (round 23: "free. Keep it,"); a short second sentence (24 characters
//   or fewer, "Keep it, no commitment.") on one line, with its period, inside the copy column, so the only sentence break
//   is after "free." (round 25)
// - the three checks (round 26): one wrapping row with hairline dividers at every width, two lines at most, no hairline in
//   front of a check that starts a line, no check broken over two lines; 14 px or larger on phones, 15 px or larger (and
//   the founder line too) from 2400 px
// - round 26 layout: phones put the run card before the render, the render at most 202 px tall; from 1024 px the hero
//   content sits centred in its box (space above and below within 16 px) and the run card's right edge is on the nav
//   button's right edge (within 2 px)
// - Pause: a 32 px or larger button anchored to the ticket (round 23): inside it, clear of its text, or outside a corner
//   8 to 16 px from its edge with the top or bottom edges (beside) or left or right edges (above, below) aligned within
//   2 px; never cut by the bar; on the first screen wherever the ticket is
// - wide screens: the hero stays inside the page measure, uses at least 90% of it, sits centred, and is at least
//   min(60% of the screen, 1500 px) wide (no narrow column on 2560 or 3440)
export const MATRIX = [
  [360, 780], [375, 812], [390, 844], [414, 896], [430, 932],
  [768, 1024], [820, 1180], [1024, 768], [1024, 1366],
  [1280, 720], [1280, 800], [1366, 768], [1440, 900], [1536, 864], [1600, 900], [1680, 1050], [1705, 1300], [1920, 1080], [2048, 1152],
  [2560, 1440], [3440, 1440],
];
const GAP = 24;

// Runs in the page: every measurement the checks need, at the current scroll position
function measure() {
  const vis = (e) => { if (!e) return false; const s = getComputedStyle(e); const r = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && r.width > 0 && r.height > 0; };
  const box = (r) => ({ l: r.left, t: r.top, r: r.right, b: r.bottom, w: r.width, h: r.height });
  // the ink of an element: its text line boxes plus its own box when it draws one (buttons, images)
  // (screen-reader-only copies are skipped: they are clipped to 1 px but report full-size line boxes)
  const ink = (e) => {
    const out = [];
    const tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT);
    for (let n = tw.nextNode(); n; n = tw.nextNode()) {
      if (!n.textContent.trim() || n.parentElement.closest('.visually-hidden') || !vis(n.parentElement)) continue;
      const rg = document.createRange(); rg.selectNodeContents(n);
      for (const r of rg.getClientRects()) if (r.width > 1 && r.height > 1) out.push(box(r));
    }
    e.querySelectorAll('a.btn, img, svg, .tick').forEach((x) => { if (vis(x) && !x.closest('.visually-hidden')) out.push(box(x.getBoundingClientRect())); });
    return out;
  };
  const head = document.querySelector('.site-head');
  const con = document.querySelector('[data-consent]');
  const sticky = document.querySelector('.au-sticky');
  const parts = {};
  for (const [k, s] of [['eyebrow', '.au-eyebrow'], ['h1', '#au-h1'], ['sub', '.au-sub'], ['subShort', '.au-sub-short'], ['ctas', '.au-hero .ctas'], ['chips', '.au-micro'], ['byline', '.au-by']]) {
    const e = document.querySelector(s);
    if (vis(e)) parts[k] = ink(e);
  }
  const cta = document.querySelector('.au-hero .ctas .btn');
  const cap = [...document.querySelectorAll('.au-plate figcaption > *')].filter(vis).flatMap(ink);
  const grid = document.querySelector('.au-hero-grid');
  // the page measure as rendered (--max may be a clamp() of rem and vw): a probe box with max-width: var(--max)
  const probe = document.createElement('div');
  probe.style.cssText = 'position:absolute;left:0;top:0;width:100vw;height:0;max-width:var(--max);visibility:hidden';
  document.body.appendChild(probe);
  const wrapMax = probe.getBoundingClientRect().width;
  probe.remove();
  return {
    vw: innerWidth, vh: innerHeight, sy: scrollY,
    sw: document.documentElement.scrollWidth,
    // the page clips overflow-x, so overflow shows as content past the viewport edge, not as a scrollbar
    // (a box drawn inside an ancestor that clips its overflow counts only as far as that ancestor: the zoomed phone render)
    spill: Math.max(0, ...[...document.querySelectorAll('.au-hero, .au-hero *, .au-consent, .au-consent *')].filter(vis).map((e) => {
      const r = e.getBoundingClientRect(); let l = r.left, rt = r.right;
      for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const o = getComputedStyle(a).overflowX; if (o === 'hidden' || o === 'clip') { const q = a.getBoundingClientRect(); l = Math.max(l, q.left); rt = Math.min(rt, q.right); } }
      return rt <= l ? 0 : Math.max(rt - innerWidth, -l);
    })),
    head: head ? head.getBoundingClientRect().bottom : 0,
    parts, cap,
    cta: cta && box(cta.getBoundingClientRect()),
    ticket: box(document.querySelector('[data-ticket]').getBoundingClientRect()),
    media: box(document.querySelector('.au-media').getBoundingClientRect()),
    con: vis(con) ? box(con.getBoundingClientRect()) : null,
    conBtns: con ? [...con.querySelectorAll('[data-consent-choice]')].map((x) => { const r = x.getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }) : [],
    sticky: sticky && vis(sticky) && sticky.classList.contains('is-on') && +getComputedStyle(sticky).opacity > 0.5 ? box(sticky.getBoundingClientRect()) : null,
    grid: grid && box(grid.getBoundingClientRect()),
    // the checks: items per visual row (tops within 4 px share a row) and whether any one check breaks over two lines
    chipRows: (() => { const tops = []; document.querySelectorAll('.au-micro li').forEach((li) => { if (!vis(li)) return; const t = li.getBoundingClientRect().top; const row = tops.find((x) => Math.abs(x.t - t) < 4); if (row) row.n++; else tops.push({ t, n: 1 }); }); return tops.map((x) => x.n); })(),
    // the H1 as drawn: the animated word boxes (.split .w), grouped into lines by their top edge
    h1Lines: (() => {
      const ws = [...document.querySelectorAll('#au-h1 .split .w')].filter(vis);
      const fs = parseFloat(getComputedStyle(document.querySelector('#au-h1')).fontSize) || 16, lines = [];
      for (const w of ws) { const t = w.getBoundingClientRect().top; const L = lines.find((x) => Math.abs(x.t - t) < fs * 0.3); if (L) L.w.push(w.textContent.trim()); else lines.push({ t, w: [w.textContent.trim()] }); }
      return lines.sort((a, b) => a.t - b.t).map((x) => x.w.join(' '));
    })(),
    // the short second sentence: its text, its line count and how far its last word runs past the copy column
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize) || 16,
    h1Keep: (() => {
      const s2 = document.querySelector('#au-h1 .split .s2'); if (!s2) return null;
      const ws = [...s2.querySelectorAll('.w')].filter(vis); if (!ws.length) return null;
      const fs = parseFloat(getComputedStyle(document.querySelector('#au-h1')).fontSize) || 16, t0 = ws[0].getBoundingClientRect().top;
      const col = document.querySelector('#au-h1').parentElement.getBoundingClientRect();
      return { text: ws.map((w) => w.textContent.trim()).join(' ').replace(/ /g, ' '), lines: new Set(ws.map((w) => Math.round((w.getBoundingClientRect().top - t0) / (fs * 0.5)))).size, over: Math.max(...ws.map((w) => w.getBoundingClientRect().right)) - col.right, keep: s2.classList.contains('keep') };
    })(),
    // the Pause control: a corner button on the image (shown whenever motion runs)
    // (the matrix runs with reduced motion, where Pause stays hidden: it is shown for the measurement, then hidden again)
    pause: (() => { const e = document.querySelector('.au-pause'); if (!e) return null; const was = e.hidden; e.hidden = false; const r = vis(e) ? box(e.getBoundingClientRect()) : null; e.hidden = was; return r; })(),
    // the ticket's own text (Pause excluded), measured with Pause shown, so a Pause inside the ticket can be checked against it
    tkInk: (() => { const e = document.querySelector('.au-pause'), t = document.querySelector('[data-ticket]'); const was = e ? e.hidden : true; if (e) e.hidden = false;
      // round 27: measured with the longest state line the run card can show while it plays
      const stEl = t.querySelector('[data-tk-state]'), st0 = stEl ? stEl.textContent : null; if (stEl) stEl.textContent = 'Waiting for the next run'; const out = []; const tw = document.createTreeWalker(t, NodeFilter.SHOW_TEXT); for (let n = tw.nextNode(); n; n = tw.nextNode()) { if (!n.textContent.trim() || (e && e.contains(n)) || n.parentElement.closest('.visually-hidden') || !vis(n.parentElement)) continue; const rg = document.createRange(); rg.selectNodeContents(n); for (const r of rg.getClientRects()) if (r.width > 1 && r.height > 1) out.push(box(r)); } if (e) e.hidden = was; if (stEl) stEl.textContent = st0; return out; })(),
    // phones (round 25): one wrapping row; a check that starts a line has its hairline outside the visible row (clipped)
    chipLead: (() => { const ul = document.querySelector('.au-micro'); if (!ul || !vis(ul)) return []; const cl = parseFloat((getComputedStyle(ul).clipPath.match(/inset\(\S+ \S+ \S+ ([\d.]+)px/) || [])[1] || 0), left = ul.getBoundingClientRect().left + cl; const lis = [...ul.querySelectorAll('li')].filter(vis); const out = []; lis.forEach((li, i) => { const r = li.getBoundingClientRect(), prev = lis[i - 1]; const starts = !prev || Math.abs(prev.getBoundingClientRect().top - r.top) > 4; if (starts && parseFloat(getComputedStyle(li).borderLeftWidth) > 0 && r.left >= left - .5) out.push(li.textContent.trim()); }); return out; })(),
    chipFont: (() => { const li = document.querySelector('.au-micro li'); return li ? parseFloat(getComputedStyle(li).fontSize) : 0; })(),
    byFont: (() => { const e = document.querySelector('.au-by'); return e ? parseFloat(getComputedStyle(e).fontSize) : 0; })(),
    r26: (() => {
      const q = (s) => { const e = document.querySelector(s); if (!e || !vis(e)) return null; const r = e.getBoundingClientRect(); return { t: r.top, b: r.bottom, l: r.left, r: r.right, h: r.height }; };
      const copy = q('.au-hero-copy'), plate = q('.au-plate'), hero = q('.au-hero'), head0 = q('.site-head'), tk = q('[data-ticket]'), media = q('.au-media'), cta = q('.site-head .btn') || q('.head-cta');
      const pic = q('.au-pic'), grid = q('.au-hero-grid');
      return { above: copy && plate && head0 ? Math.min(copy.t, plate.t) - head0.b : null, below: copy && plate && hero ? hero.b - Math.max(copy.b, plate.b) : null, tkR: tk && tk.r, ctaR: cta && cta.r, tkT: tk && tk.t, mediaT: media && media.t, mediaH: media && media.h,
        // round 27
        tk, media, pic, heroB: hero && hero.b, gridW: grid && grid.r - grid.l };
    })(),
    chipBroken: [...document.querySelectorAll('.au-micro li')].filter(vis).some((li) => {
      // text line boxes only (the tick icon sits on its own baseline); two tops further apart than half the font size = two lines
      const half = parseFloat(getComputedStyle(li).fontSize) / 2, tops = [];
      const tw = document.createTreeWalker(li, NodeFilter.SHOW_TEXT);
      for (let t = tw.nextNode(); t; t = tw.nextNode()) { if (!t.textContent.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(t); for (const r of rg.getClientRects()) if (r.width > 1) tops.push(r.top); }
      return tops.length > 1 && Math.max(...tops) - Math.min(...tops) > half;
    }),
    wrapMax,
  };
}

const sep = (a, b) => Math.max(b.l - a.r, a.l - b.r, b.t - a.b, a.t - b.b); // >= 0: apart by that much; < 0: overlap
const NAME = { eyebrow: 'eyebrow', h1: 'H1', sub: 'full sub', subShort: 'short sub', ctas: 'CTA row', chips: 'checks (chips)', byline: 'founder line' };
const R = Math.round;

export async function heroMatrix({ b, base, fail, log = console.log, variants = ['', 'accountants', 'orders'], sizes = MATRIX }) {
  const rows = [];
  for (const [w, h] of sizes) {
    const mob = w < 500;
    for (const g of variants) for (const banner of [false, true]) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: mob, hasTouch: mob, reducedMotion: 'reduce' });
      if (!banner) await ctx.addInitScript(() => { try { localStorage.setItem('ac-consent', 'denied'); } catch (e) { /* storage off */ } });
      const p = await ctx.newPage();
      await p.goto(`${base}/automation/${g ? `?g=${g}` : ''}`, { waitUntil: 'load' });
      await p.evaluate(() => document.fonts.ready);
      await p.waitForTimeout(700); // sticky observer
      const tag = `hero ${w}x${h}${g ? ` ${g}` : ''}${banner ? ' +consent' : ''}`;
      const errs = [];
      let m = await p.evaluate(measure);
      if (banner) {
        // first visit: the first view is the offer alone; the bar opens on the first scroll (a scroll event, no movement)
        if (m.con) errs.push('consent bar shown on the first view (it must wait for a scroll or 6 s)');
        await p.evaluate(() => window.dispatchEvent(new Event('scroll')));
        await p.waitForTimeout(500); // bar fade-in
        m = await p.evaluate(measure);
        if (!m.con) errs.push('consent bar not shown after the first scroll');
      }
      // on phones an overflowing page widens the layout viewport instead of scrolling, so compare with the device width
      if (m.sw > w + 1 || m.vw > w + 1) errs.push(`horizontal overflow: page ${m.sw} px, viewport ${m.vw} px, device ${w} px`);
      if (m.spill > 1) errs.push(`hero or consent content runs ${R(m.spill)} px past the viewport edge`);
      // copy vs ticket and plate
      for (const [k, rects] of Object.entries(m.parts)) for (const r of rects) {
        for (const [n, o] of [['ticket', m.ticket], ['plate', m.media]]) {
          const s = sep(r, o);
          if (s < GAP) { errs.push(`${k} ${s < 0 ? 'overlaps' : `is ${R(s)} px from`} the ${n}`); break; }
        }
      }
      // the plate caption and pause control stay clear of the ticket
      for (const r of m.cap) if (sep(r, m.ticket) < 8) { errs.push('plate caption runs into the ticket'); break; }
      // every hero element shown: the full sub, never the short one
      for (const k of ['eyebrow', 'h1', 'sub', 'ctas', 'chips', 'byline']) if (!(m.parts[k] || []).length) errs.push(`${NAME[k]} hidden`);
      if ((m.parts.subShort || []).length) errs.push('the short sub is shown instead of the full sub');
      // first screen, every size: every hero element between the header and the viewport foot (clean) or the top of the
      // bar (bar open); the ticket too from 768 px wide (checked below)
      // with the bar open the copy keeps 16 px clear of it (round 20: the founder line touched the bar at 1024x768)
      const bottom = Math.min(m.vh, m.con ? m.con.t - 16 : m.vh);
      const need = ['eyebrow', 'h1', 'sub', 'ctas', 'chips', 'byline'];
      for (const k of need) {
        const rs = m.parts[k] || [];
        if (!rs.length) continue;
        const lo = Math.max(...rs.map((r) => r.b)), hi = Math.min(...rs.map((r) => r.t));
        if (hi < m.head - 1 || lo > bottom + 1) errs.push(`${NAME[k]} not on the first screen${m.con ? ' above the consent bar' : ''} (${R(hi)} to ${R(lo)}, visible ${R(m.head)} to ${R(bottom)})`);
      }
      if (!m.cta || m.cta.t < m.head || m.cta.b > bottom) errs.push(`CTA not on the first screen (bottom ${m.cta && R(m.cta.b)}, visible to ${R(bottom)})`);
      // consent bar size and the sticky bar
      if (m.con) {
        if (w >= 1024 && m.con.h > 4.5 * m.rem + .5) errs.push(`consent bar ${R(m.con.h)} px tall (max 4.5rem, ${R(4.5 * m.rem)} px)`);
        if (w < 768 && m.con.h > 104.5) errs.push(`consent bar ${R(m.con.h)} px tall on a phone (max 104)`);
        if (m.conBtns.length !== 2 || m.conBtns[0][0] !== m.conBtns[1][0] || m.conBtns[0][1] !== m.conBtns[1][1]) errs.push(`Accept and Reject differ in size ${JSON.stringify(m.conBtns)}`);
      }
      // ticket fully visible
      const band = (x) => [x.head, Math.min(x.vh, x.con ? x.con.t : x.vh, x.sticky ? x.sticky.t : x.vh)];
      let [top, bot] = band(m);
      const first = m; // the first screen as opened (phones scroll on to the ticket below)
      const beside = w >= 768; // from 48rem the ticket is on the first screen (beside the copy, or beside the plate on tablets)
      if (beside) {
        if (m.ticket.t < top || m.ticket.b > bot) errs.push(`ticket clipped on the first screen (${R(m.ticket.t)} to ${R(m.ticket.b)}, visible ${R(top)} to ${R(bot)})`);
      } else {
        // stacked: bring the ticket's foot to the bottom of the visible band, then re-measure (the sticky bar may appear)
        for (let i = 0; i < 2; i++) {
          await p.evaluate((y) => window.scrollTo(0, y), Math.max(0, m.sy + m.ticket.b - bot + 8));
          await p.waitForTimeout(350);
          m = await p.evaluate(measure);
          [top, bot] = band(m);
        }
        if (m.ticket.t < top || m.ticket.b > bot) errs.push(`ticket cannot be seen whole (${R(m.ticket.t)} to ${R(m.ticket.b)}, visible ${R(top)} to ${R(bot)})`);
        if (m.con && m.sticky) errs.push('sticky CTA bar shown while the consent bar is open');
      }
      // the H1 breaks into 4 lines or fewer and never leaves a short word (under 6 letters) alone on a line
      if (!m.h1Lines.length) errs.push('H1 lines could not be measured');
      else {
        if (m.h1Lines.length > 4) errs.push(`H1 in ${m.h1Lines.length} lines (${m.h1Lines.join(' / ')})`);
        const lone = m.h1Lines.filter((l) => l.split(/\s+/).length === 1 && (l.match(/[A-Za-z]/g) || []).length < 6);
        if (lone.length) errs.push(`H1 leaves "${lone.join('", "')}" alone on a line (${m.h1Lines.join(' / ')})`);
        // "no" belongs to "commitment." (round 21: "Keep it, no / commitment." at 1705 to 3440)
        if (m.h1Lines.some((l) => /(^|\s)no$/i.test(l.replace(/ /g, ' ').trim()))) errs.push(`H1 line ends on "no" (${m.h1Lines.join(' / ')})`);
        // a sentence end inside a line means two sentences share it (round 23: "free. Keep it," at 1024 to 1920)
        const cross = m.h1Lines.filter((l) => /[.?!]\s+\S/.test(l.replace(/ /g, ' ').trim()));
        if (cross.length) errs.push(`H1 line holds the end of one sentence and the start of the next ("${cross.join('", "')}")`);
        // round 25: "Keep it, no commitment." on one line wherever the width allows (every matrix size), period kept
        const k = m.h1Keep;
        if (k && k.text.length <= 24) {
          if (!k.keep) errs.push(`short second sentence "${k.text}" not marked to stay on one line`);
          if (k.lines !== 1) errs.push(`"${k.text}" breaks over ${k.lines} lines (${m.h1Lines.join(' / ')})`);
          if (!/[.?!]$/.test(k.text)) errs.push(`"${k.text}" lost its closing period`);
          if (k.over > 1) errs.push(`"${k.text}" runs ${R(k.over)} px past the copy column`);
        }
      }
      // Pause: at least 32 px square, anchored to the ticket (round 23: it floated alone beside the ticket at 1920 and over
      // the cropped fan at 390): inside the ticket and clear of its text, or outside one of its corners, 8 to 16 px from
      // the ticket's edge with the matching edges aligned within 2 px
      if (!m.pause) errs.push('Pause button missing');
      else {
        const q = m.pause, t = m.ticket;
        if (q.w < 31.5 || q.h < 31.5) errs.push(`Pause button ${R(q.w)}x${R(q.h)} px (min 32)`);
        const inside = q.l >= t.l - 0.5 && q.r <= t.r + 0.5 && q.t >= t.t - 0.5 && q.b <= t.b + 0.5;
        const g = sep(q, t);
        const side = (q.l >= t.r || q.r <= t.l) && (Math.abs(q.t - t.t) <= 2 || Math.abs(q.b - t.b) <= 2);
        const stack = (q.t >= t.b || q.b <= t.t) && (Math.abs(q.l - t.l) <= 2 || Math.abs(q.r - t.r) <= 2);
        if (inside) { for (const r of m.tkInk) if (sep(q, r) < 8) { errs.push(`Pause button within 8 px of the ticket text (${R(q.l)},${R(q.t)} to ${R(q.r)},${R(q.b)})`); break; } }
        else if (!(g >= 8 && g <= 16 && (side || stack))) errs.push(`Pause button not anchored to the ticket (${R(q.l)},${R(q.t)} to ${R(q.r)},${R(q.b)}; ticket ${R(t.l)},${R(t.t)} to ${R(t.r)},${R(t.b)}; gap ${R(g)} px)`);
        // never cut by the consent bar: wholly above its top edge, or wholly under it (round 22: half under the bar at 390)
        const f = first.pause;
        if (first.con && f && f.t < first.con.t && f.b > first.con.t) errs.push(`Pause button cut by the consent bar on the first screen (${R(f.t)} to ${R(f.b)}, bar top ${R(first.con.t)})`);
        // where the ticket is on the first screen, so is Pause
        if (beside && f && (f.t < first.head || f.b > Math.min(first.vh, first.con ? first.con.t : first.vh))) errs.push(`Pause button not on the first screen with the ticket (${R(f.t)} to ${R(f.b)})`);
      }
      // the checks sit on one row or one per row, never a lone check left on a second row (round 19, 1280x720)
      // allowed: one row or one per row (a lone check on a last row is an orphan). Phones (round 25): one wrapping row in at
      // most two lines, 14 px or larger, no hairline in front of a check that starts a line
      const cr = m.chipRows;
      if (cr.length > 2 || cr.reduce((a, x) => a + x, 0) !== 3) {
        // round 27: a clean column (one check per row) is allowed; anything else past two rows is not
        if (!(cr.length === 3 && cr.every((x) => x === 1))) errs.push(`checks not one row, two rows or a clean column (${cr.join(' + ')} per row)`);
      }
      // round 27: never a lone check on the last row under a fuller row (2 + 1)
      if (cr.length > 1 && cr[cr.length - 1] < Math.max(...cr.slice(0, -1))) errs.push(`a lone check on the last row (${cr.join(' + ')} per row)`);
      if (m.chipLead.length) errs.push(`a hairline shows in front of a check that starts a line ("${m.chipLead.join('", "')}")`);
      if (w < 768 && m.chipFont < 13.9) errs.push(`checks on a phone at ${m.chipFont} px (min 14)`);
      if (w >= 2400 && (m.chipFont < 14.9 || m.byFont < 14.9)) errs.push(`checks ${m.chipFont} px and founder line ${m.byFont} px on an ultrawide screen (min 15)`);
      // round 26 layout
      const L = m.r26;
      if (w < 768 && L.tkT != null && L.mediaT != null && !(L.tkT < L.mediaT)) errs.push('on a phone the run card is not before the render');
      if (w < 768 && L.mediaH > 202.5) errs.push(`render ${R(L.mediaH)} px tall on a phone (max about 200)`);
      // round 28: short laptop screens (760 px tall or less) keep at least 32 px between the run card and the section rule
      if (w >= 1024 && h <= 760 && L.below != null && L.below < 32) errs.push(`run card ${R(L.below)} px above the section rule at ${w}x${h} (min 32)`);
      if (w >= 1024 && L.above != null && Math.abs(L.above - L.below) > 16) errs.push(`hero not centred in its box (${R(L.above)} px above, ${R(L.below)} px below)`);
      if (w >= 1024 && L.ctaR != null && Math.abs(L.tkR - L.ctaR) > 2) errs.push(`run card's right edge ${R(L.tkR)} px, the nav button's ${R(L.ctaR)} px`);
      if (m.chipBroken) errs.push('a check breaks over two lines');
      // round 27 layout
      if (w < 768 && L.tk && L.media && !(L.media.t - L.tk.b >= 0 && L.media.t - L.tk.b <= 48 && L.media.h >= 150)) errs.push(`on a phone the render is not right after the run card (gap ${R(L.media.t - L.tk.b)} px, ${R(L.media.h)} px tall)`);
      if (w >= 768 && w < 1024 && L.tk && L.media) {
        if (L.media.l < -0.5 || (L.pic && L.pic.l < L.media.l - 0.5)) errs.push(`tablet: the render is cropped at the left edge (box ${R(L.media.l)}, picture ${R(L.pic && L.pic.l)} px)`);
        if (sep(L.tk, L.media) < 0) errs.push('tablet: the run card covers the render (and its seam)');
        const band = L.heroB - Math.max(L.tk.b, L.media.b);
        if (band > 32) errs.push(`tablet: ${R(band)} px empty band under the run card (max 32)`);
      }
      if (w >= 1920) {
        const wantG = Math.min(0.7334 * w, 2500), wantV = Math.min(720, Math.max(420, 0.3 * w));
        if (Math.abs(L.gridW - wantG) > 3) errs.push(`measure ${R(L.gridW)} px, the cap rule gives ${R(wantG)} (73.3% of the screen, max 2500)`);
        if (L.media && Math.abs(L.media.r - L.media.l - wantV) > 3) errs.push(`render ${R(L.media.r - L.media.l)} px wide, the rule gives ${R(wantV)} (clamp 420, 30vw, 720)`);
      }
      // wide screens: the hero stays inside the page measure
      if (!(m.wrapMax > 0)) errs.push('page measure (--max) could not be read');
      else if (m.grid && m.grid.w > m.wrapMax + 1) errs.push(`hero grid ${R(m.grid.w)} px wider than the page measure ${R(m.wrapMax)}`);
      // wide screens: the hero uses the measure (no narrow column floating in the middle) and sits centred
      if (m.grid && w >= 1920) {
        const used = m.grid.w / Math.min(m.wrapMax, w), side = Math.abs(m.grid.l - (w - m.grid.r));
        if (used < 0.9) errs.push(`hero uses ${Math.round(used * 100)}% of the page measure`);
        if (side > 2) errs.push(`hero not centred (${R(m.grid.l)} px left, ${R(w - m.grid.r)} px right)`);
        // and the measure itself grows with the screen (round 19: content stopped near 1310 px on 3440)
        const floor = Math.min(0.6 * w, 1500);
        if (m.grid.w < floor) errs.push(`hero ${R(m.grid.w)} px wide, under ${R(floor)} px on a ${w} px screen`);
      }
      errs.forEach((e) => fail(`${tag}: ${e}`));
      rows.push({ size: `${w}x${h}`, g: g || 'default', banner, ok: !errs.length, errs });
      await ctx.close();
    }
  }
  const sizes2 = [...new Set(rows.map((r) => r.size))];
  for (const s of sizes2) {
    const rs = rows.filter((r) => r.size === s);
    log(`hero matrix ${s}: ${rs.every((r) => r.ok) ? 'pass' : 'FAIL'} (${rs.filter((r) => r.ok).length}/${rs.length} variant and consent states)`);
  }
  return rows;
}
