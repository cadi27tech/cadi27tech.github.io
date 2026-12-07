// Zero-dependency static build: node src/build.mjs -> dist/
// Motion libraries are vendored in src/assets/vendor (refresh with npm run vendor); nothing loads from a CDN.
import { readFileSync, writeFileSync, mkdirSync, rmSync, cpSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { site, mailto, proof, builds, method, principles, pipeline, press, upwork, work, cvArcs, recognition, testimonials, recommendations, partners, automation } from './content.mjs';
import { analytics, privacy } from './analytics.mjs';

const SRC = dirname(fileURLToPath(import.meta.url));
const OUT = join(SRC, '..', 'dist');
const resume = JSON.parse(readFileSync(join(SRC, 'resume.json'), 'utf8'));
const UPDATED = resume.meta.lastModified;
const HAS_PDF = existsSync(join(SRC, 'static', 'cv.pdf'));
const ver = (f) => createHash('md5').update(readFileSync(join(SRC, 'assets', f))).digest('hex').slice(0, 8);
const V = { css: ver('site.css'), js: ver('js/main.js'), auCss: ver('automation.css'), auJs: ver('js/automation.js') };
// First-party analytics (website/analytics-worker) and consent-gated Clarity / LinkedIn: src/analytics.mjs. AC_ENDPOINT overrides
// the endpoint for local tests (wrangler dev). Empty endpoint = no tracker; empty ids = no tags.js.
const AC_E = process.env.AC_ENDPOINT || analytics.endpoint;
const AC_TAGS = [['clarity', analytics.clarityId], ['linkedin', analytics.linkedinPartnerId]].filter(([, v]) => v).map(([k, v]) => ` data-${k}="${String(v).replace(/[^A-Za-z0-9_-]/g, '')}"`).join('');
// share images carry a content hash so LinkedIn and others refetch them when they change
const ogVer = (name) => createHash('sha1').update(readFileSync(join(dirname(fileURLToPath(import.meta.url)), 'static', 'og', `${name}.png`))).digest('hex').slice(0, 8);

const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ld = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`;
const abs = (p) => site.url + p;
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmt = (d) => { if (!d) return 'present'; const [y, m] = d.split('-'); return m ? `${MONTHS[+m - 1]} ${y}` : y; };
const pad = (n) => String(n).padStart(2, '0');
// Counters tick only on figures that are quantities, never on years or dates.
const count = (s) => (/\d/.test(s) && !/\b(19|20)\d\d\b/.test(s) ? ' data-count' : '');

const tick = '<svg class="tick" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" pathLength="1"/></svg>';
const arrow = '<svg class="arr" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';

// Case explainer films (assets/videos/proof-engine renders): slug -> file stem in /video/.
const FILMS = {
  'accountancy-saas-live-in-10-days': '01-accountancy-platform-live-in-10-days',
  'hubspot-to-xero-multi-entity-invoicing': '02-hubspot-to-xero-3-entities',
  '3d-printing-factory-platform-mcp-server': '03-3descu-factory-platform-mcp',
};

// Capability icons: 48px blueprint line drawings, every stroke draws in on reveal (pathLength 1).
const ICONS = {
  line: '<path d="M8 40h32"/><path d="M12 40V30h6v10"/><path d="M21 40V22h6v18"/><path d="M30 40V12h6v28"/><path d="M10 26l10-8 9 4 11-12"/><path d="M36 10h4v4"/>',
  money: '<circle cx="18" cy="24" r="10"/><path d="M18 18v12M15 21h5a2 2 0 010 4h-4a2 2 0 000 4h5"/><path d="M28 14h12v20H28"/><path d="M34 20l6-6M34 28l6 6"/>',
  shield: '<path d="M24 6l14 5v11c0 9-6 16-14 20C16 38 10 31 10 22V11z"/><path d="M16 18h16M16 24h16M16 30h10"/>',
  evals: '<rect x="7" y="9" width="34" height="26"/><path d="M11 27l6-6 5 4 7-9 5 5 4-3"/><path d="M14 41h20M24 35v6"/>',
  lock: '<rect x="11" y="21" width="26" height="19"/><path d="M16 21v-6a8 8 0 0116 0v6"/><path d="M24 28v5"/>',
  mcp: '<circle cx="24" cy="24" r="5"/><circle cx="9" cy="10" r="3"/><circle cx="39" cy="10" r="3"/><circle cx="9" cy="38" r="3"/><circle cx="39" cy="38" r="3"/><path d="M12 12l8 8M36 12l-8 8M12 36l8-8M36 36l-8-8"/>',
  data: '<ellipse cx="24" cy="11" rx="13" ry="4"/><path d="M11 11v26c0 2 6 4 13 4s13-2 13-4V11"/><path d="M11 20c0 2 6 4 13 4s13-2 13-4M11 29c0 2 6 4 13 4s13-2 13-4"/>',
  people: '<circle cx="17" cy="16" r="5"/><circle cx="32" cy="18" r="4"/><path d="M7 38c0-6 4-11 10-11s10 5 10 11"/><path d="M27 29c2-2 3-3 5-3 5 0 8 4 8 10"/>',
  key: '<circle cx="15" cy="24" r="7"/><path d="M22 24h19M35 24v6M40 24v4"/><circle cx="15" cy="24" r="2"/>',
  doc: '<path d="M12 6h17l7 7v29H12z"/><path d="M29 6v7h7"/><path d="M17 20h14M17 26h14M17 32h9"/><path d="M28 36l3 3 6-7"/>',
  chart: '<path d="M8 40h32"/><rect x="11" y="24" width="6" height="16"/><rect x="21" y="16" width="6" height="24"/><rect x="31" y="9" width="6" height="31"/><path d="M10 10h8M10 14h5"/>',
  gear: '<circle cx="24" cy="24" r="6"/><path d="M24 6v6M24 36v6M6 24h6M36 24h6M11 11l4 4M33 33l4 4M11 37l4-4M33 15l4-4"/><circle cx="24" cy="24" r="12"/>',
};
const icon = (k) => `<svg class="sheet-ico" viewBox="0 0 48 48" aria-hidden="true" focusable="false">${ICONS[k].replace(/\/>/g, ' pathLength="1"/>')}</svg>`;
const sheet = (b, i) => `<li data-reveal${b.wide ? ' class="wide"' : ''}><div class="sheet-top"><span class="sheet-no mono">Sht ${pad(i + 1)}</span>${icon(b.icon)}</div><span class="sheet-when mono is-${b.when}">${b.when === 'now' ? 'Asked now' : 'Rising to 2030'}</span><h3>${esc(b.h)}</h3><p>${esc(b.p)}</p><dl class="sheet-meta"><div><dt class="mono">Proof</dt><dd>${esc(b.proof)}</dd></div><div><dt class="mono">You keep</dt><dd>${esc(b.keep)}</dd></div></dl></li>`;

// Monogram: the A is a drafting compass, the C the arc it has just drawn; the dashed gap is the part still on the drawing board,
// the orange dot the pencil tip where it goes live. Same geometry as static/favicon.svg.
const MARK = '<svg class="mark-glyph" viewBox="0 0 48 48" aria-hidden="true" focusable="false"><path class="m-arc" d="M36.7 12.3A18 18 0 1 0 36.7 37.7" pathLength="1"/><path class="m-draft" d="M38.7 14.7A18 18 0 0 1 38.7 35.3"/><circle cx="24" cy="12" r="2.5"/><path d="M24 9.5V3.5M22.9 14.2L11.3 37.7M25.1 14.2L36.7 37.7M15.6 29h16.8"/><circle class="m-tip" cx="36.7" cy="37.7" r="2.4"/></svg>';

// Pixel wordmark: a 5x7 dot-matrix face, one <rect> per pixel. Pixels print in a scattered order on load (--d),
// and on hover a signal scan sweeps letter by letter (--l). Only the letters of the name are drawn.
const PX = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.###.', '#...#', '#....', '#....', '#....', '#...#', '.###.'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
};
const pixelWord = (text) => {
  let x = 0, n = 0, out = '';
  [...text.toUpperCase()].forEach((ch, li) => {
    if (ch === ' ') { x += 3; return; }
    const g = PX[ch];
    out += `<g style="--l:${li}">`;
    g.forEach((row, y) => [...row].forEach((c, cx) => { if (c === '#') out += `<rect x="${x + cx}" y="${y}" width=".84" height=".84" style="--d:${((n++ * 97) % 61) * 11}ms"/>`; }));
    out += '</g>';
    x += g[0].length + 1;
  });
  return `<svg class="mark-name" viewBox="0 0 ${x - 1} 7" aria-hidden="true" focusable="false">${out}</svg>`;
};

const NAV = [['/work/', 'Work'], ['/partners/', 'Partners'], ['/about/', 'About'], ['/press/', 'Press'], ['/cv/', 'CV'], ['/contact/', 'Contact']];

const IMG = (name) => [640, 1000, 1400].map((w) => `/img/portrait-${name}-${w}.webp ${w}w`).join(', ');
const IMG_SIZES = '(min-width: 64rem) 40vw, (min-width: 40rem) 70vw, 92vw';

const person = {
  '@type': 'Person',
  '@id': abs('/#person'),
  name: site.name,
  url: abs('/'),
  email: `mailto:${site.email}`,
  jobTitle: 'Head of AI & Automation',
  description: site.identity,
  image: abs('/img/adrian-capraru.jpg'),
  sameAs: [
    site.links.linkedin,
    site.links.github,
    site.links.upwork,
    'https://www.malt.com/profile/adriancapraru',
    'https://contra.com/adriancapraru/work',
    'https://arc.dev/@adriancapraru',
    'https://app.gun.io/app/freelancer/60a24d42-5ee7-4feb-86d1-9dc1eeea9de0/',
    'https://www.freelancermap.com/profile/adrian-capraru',
    'https://www.freelance.de/freelancer/435259-',
    'https://www.botpool.ai/developers/public-profile/adrian-f74673',
    'https://app.gocatalant.com/app/next/expert/profile/22mmew',
    'https://www.sortlist.com/agency/nexflow-digital',
    'https://clutch.co/profile/nexflow-digital',
    'https://techbehemoths.com/company/nexflow-digital',
    'https://n8n.io/creators/adriancapraru',
    'https://github.com/cadi27tech/eu-finance-n8n-templates',
    'https://cal.com/adriancapraru/pre-audit',
    'https://systemartis.com/about-us',
    'https://3descu.com',
  ],
  worksFor: [
    { '@type': 'Organization', name: 'Nexflow Digital', legalName: 'NEXFLOW DIGITAL S.R.L.', url: 'https://adriancapraru.com/' },
    { '@type': 'Organization', name: 'M.A. Whately & Co.', url: 'https://suite.mawhately.ie' },
    { '@type': 'Organization', name: 'Systemartis', url: 'https://systemartis.com' },
  ],
  alumniOf: resume.education.map((e) => ({ '@type': 'CollegeOrUniversity', name: e.institution })),
  knowsAbout: ['Production AI agents', 'Finance and accounting automation', 'Xero', 'HubSpot', 'Evals and regression testing', 'Human-in-the-loop systems', 'EU data residency', 'GDPR', 'AML and KYC', 'EU crowdfunding regulation (ECSP)', 'Model Context Protocol', '3D printing and design for manufacturing'],
  homeLocation: { '@type': 'Place', name: 'Romania' },
  workLocation: { '@type': 'Place', name: 'Remote, Eastern European Time (EET)' },
};
const org3descu = { '@type': 'Organization', '@id': abs('/#3descu'), name: '3Descu', legalName: 'TREIDESCUPRINT SRL', url: 'https://3descu.com', founder: { '@id': abs('/#person') }, foundingDate: '2022-06' };
const orgNexflow = { '@type': 'Organization', '@id': abs('/#nexflow'), name: 'Nexflow Digital', legalName: 'NEXFLOW DIGITAL S.R.L.', vatID: 'RO54427176', url: 'https://adriancapraru.com/', email: `mailto:${site.email}`, founder: { '@id': abs('/#person') }, foundingDate: '2026', sameAs: ['https://www.sortlist.com/agency/nexflow-digital', 'https://clutch.co/profile/nexflow-digital', 'https://techbehemoths.com/company/nexflow-digital'] };

// Preloader: a drawing sheet that strokes itself in, with a 000 to 100 counter. CSS runs it; JS only drives the counter.
const preloader = `<div class="preloader" aria-hidden="true"><div class="pre-sheet">
<svg viewBox="0 0 400 250" class="pre-draw">
<rect x="1" y="1" width="398" height="248" pathLength="1"/>
<path d="M12 12h376v226H12z" pathLength="1"/>
<path d="M248 186h140M248 212h140M318 186v52M248 186v52" pathLength="1"/>
<circle cx="130" cy="112" r="62" pathLength="1"/>
<path d="M130 36v152M54 112h152" pathLength="1" class="thin"/>
<path d="M230 50v124M224 56l6-6 6 6M224 168l6 6 6-6" pathLength="1" class="thin"/>
<path d="M98 92c10-26 54-26 64 0c4 30-6 58-32 62c-26-4-36-32-32-62z" pathLength="1"/>
</svg>
<p class="pre-tb mono"><span>Adrian Capraru</span><span>DWG AC-001</span></p>
<p class="pre-count mono">000</p>
<p class="pre-note mono">Loading drawing set…</p>
</div></div>`;

// landing: an ad landing page. No preloader, and the header carries the one CTA instead of the site nav.
// head / css / js: extra head markup, a page stylesheet and a page script (all local, no CDN).
function page({ path, title, description, body, og = 'default', jsonld = [], current, preloadPortrait = false, landing = null, head = '', css = '', js = '' }) {
  const full = path === '/' ? `${site.name} - ${site.title}` : `${title} - ${site.name}`;
  const nav = landing
    ? `${(landing.links || []).map(([href, label, ev]) => `<a class="head-link" href="${href}"${ev ? ` data-track="${ev}"` : ''}>${esc(label)}</a>`).join('')}<a class="btn btn-primary head-cta" href="${landing.href}" data-cta="header"><span><span class="hc-l" data-cta-l>${esc(landing.cta)}</span><span class="hc-s">${esc(landing.short)}</span></span>${arrow}</a>`
    : NAV.map(([href, label]) => `<a href="${href}"${current === href ? ' aria-current="page"' : ''}>${label}</a>`).join('');
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(full)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${abs(path)}">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#070B12">
<meta property="og:type" content="${path.startsWith('/work/') && path !== '/work/' ? 'article' : 'profile'}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${abs(path)}">
<meta property="og:image" content="${abs(`/og/${og}.png?v=${ogVer(og)}`)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="alternate" type="application/json" href="/resume.json" title="JSON Resume">
<link rel="preload" href="/assets/fonts/newsreader.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/plex-mono-400.woff2" as="font" type="font/woff2" crossorigin>
${preloadPortrait ? `<link rel="preload" as="image" href="/img/portrait-photo-1000.webp" imagesrcset="${IMG('photo')}" imagesizes="${IMG_SIZES}" fetchpriority="high">
<link rel="preload" as="image" href="/img/portrait-blueprint-1000.webp" imagesrcset="${IMG('blueprint')}" imagesizes="${IMG_SIZES}">
` : ''}<link rel="stylesheet" href="/assets/site.css?v=${V.css}">
${css ? `<link rel="stylesheet" href="${css}">
` : ''}${landing ? `<script>document.documentElement.classList.add('js','is-landing')</script>` : `<script>(function(r){r.classList.add('js');var f='';try{f=document.referrer?new URL(document.referrer).host:''}catch(e){}if(f!==location.host&&matchMedia('(prefers-reduced-motion: no-preference)').matches)r.classList.add('is-loading')})(document.documentElement)</script>`}
<script defer src="/assets/vendor/gsap.min.js"></script>
<script defer src="/assets/vendor/ScrollTrigger.min.js"></script>
<script defer src="/assets/vendor/lenis.min.js"></script>
<script defer src="/assets/js/main.js?v=${V.js}"></script>
${AC_E ? `<script defer src="/assets/js/t.js?v=${ver('js/t.js')}" data-e="${esc(AC_E)}"></script>
` : ''}${AC_TAGS ? `<script defer src="/assets/js/tags.js?v=${ver('js/tags.js')}"${AC_TAGS}></script>
` : ''}${js ? `<script defer src="${js}"></script>\n` : ''}${head}${jsonld.map(ld).join('\n')}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${landing ? '' : preloader}
<div class="atmos" aria-hidden="true"><canvas></canvas></div>
<div class="progress" aria-hidden="true"></div>
<header class="site-head"><div class="wrap">
<a class="mark" href="/" aria-label="${esc(site.name)}, home">${MARK}${pixelWord(site.name)}${landing ? pixelWord('A Capraru').replace('class="mark-name"', 'class="mark-name mark-name-s"') : ''}</a>
${landing ? nav : `<nav class="nav" aria-label="Main">${nav}</nav>
<p class="clock mono" aria-hidden="true"><span class="lamp"></span>RO <span data-clock>EET</span></p>`}
</div></header>
<main id="main" tabindex="-1">
${body}
</main>
<footer class="site-foot"><div class="wrap">
<div class="tb mono" aria-label="Drawing title block">
<div class="tb-cell tb-wide"><span>Drawn by</span>${esc(site.name)}</div>
<div class="tb-cell"><span>Title</span>AI &amp; Automation</div>
<div class="tb-cell"><span>Dwg</span>AC-001</div>
<div class="tb-cell"><span>Rev</span>${fmt(UPDATED)}</div>
<div class="tb-cell"><span>Scale</span>1:1</div>
</div>
<div class="foot-grid">
<p>Every number on this site comes from a filing, a test log, a live system or a client's written record. Clients are described by type, not name. Updated ${fmt(UPDATED)}.${landing ? '' : ' <a class="ulink" href="/resume.json">resume.json</a>, <a class="ulink" href="/llms.txt">llms.txt</a>'}</p>
<ul role="list">
${landing && landing.foot ? landing.foot.map(([href, l, ev]) => `<li><a class="ulink" href="${href}"${ev ? ` data-track="${ev}" data-target="footer"` : ''}>${esc(l)}</a></li>`).join('') : `<li><a class="ulink" href="${site.links.linkedin}" rel="me">LinkedIn</a></li>
<li><a class="ulink" href="${site.links.github}" rel="me">GitHub</a></li>
<li><a class="ulink" href="${site.links.upwork}" rel="me">Upwork</a></li>
<li><a class="ulink" href="mailto:${site.email}">Email</a></li>`}
</ul>
</div>
</div></footer>
<div class="cursor is-out" aria-hidden="true"><span class="cursor-ring"></span><span class="cursor-label"></span></div>
<div class="toast mono" role="status" aria-live="polite"></div>
</body>
</html>
`;
}

// ---------- Shared blocks ----------
// Split headline: words animate in (CSS only); screen readers get the plain sentence once.
const split = (text, accentLast = 0) => {
  const words = text.split(' ');
  // A new sentence inside the headline starts on its own line (.s2 is a block), so no line holds the end of one
  // sentence and the start of the next.
  const html = words.map((w, i) => {
    const inner = `<span style="--i:${i}">${esc(w)}</span>`;
    // a short second sentence (24 characters or fewer, "Keep it, no commitment.") is kept on one line (.keep)
    let j = i; while (j < words.length - 1 && !/[.?!]$/.test(words[j])) j++;
    const s2 = i > 0 && /[.?!]$/.test(words[i - 1]) ? `<span class="s2${words.slice(i, j + 1).join(' ').length <= 24 ? ' keep' : ''}">` : '';
    return `${s2}<span class="w${i >= words.length - accentLast ? ' em' : ''}">${inner}</span>`;
  }).join(' ').replace(/(<span class="s2[^"]*">.*)$/, (m) => m + '</span>'.repeat((m.match(/<span class="s2[^"]*">/g) || []).length));
  return `<span class="split" aria-hidden="true">${html}</span><span class="visually-hidden">${esc(text)}</span>`;
};

const label = (n, tag) => `<p class="label mono" aria-hidden="true">${n ? `<span>${n}</span>` : ''}<i></i><span>${esc(tag)}</span></p>`;

const sec = ({ id, n, tag, h, intro, inner, cls = '' }) => `<section class="sec ${cls}" aria-labelledby="${id}"><div class="wrap">
<header class="sec-head">${label(n, tag)}<h2 id="${id}" data-reveal>${h}</h2>${intro ? `<p data-reveal>${intro}</p>` : ''}</header>
<div class="sec-body">${inner}</div>
</div></section>`;

const btn = (href, text, kind = 'ghost', extra = '') => `<a class="btn btn-${kind}" href="${href}"${extra}><span>${text}</span>${kind === 'primary' ? arrow : ''}</a>`;
const copyBtn = `<button class="btn btn-ghost" type="button" data-copy="${esc(site.email)}" hidden><span>Copy email address</span></button>`;

const pageHero = (h, lede, extra = '') => `<section class="hero page-hero"><div class="wrap">
<h1>${split(h)}</h1>
${lede ? `<p class="lede hero-fade" style="--d:.45s">${lede}</p>` : ''}${extra}
</div></section>`;

const isLive = (w) => /^(live|operating)/i.test(w.facts.Status);
const card = (w, i) => {
  const no = pad(i + 1);
  return `<li class="card"><a href="/work/${w.slug}/" data-cursor="View case">
<span class="card-top mono"><span>DWG AC-1${no}</span><span class="card-status${isLive(w) ? ' is-live' : ''}">${esc(w.facts.Status.split(/[.,;]/)[0])}</span></span>
<span class="plate" style="view-transition-name:c-${w.slug}"><span class="num"${count(w.fig)}>${esc(w.fig)}</span><span class="plate-l mono">${esc(w.figLabel)}</span></span>
<span class="card-body"><h3>${esc(w.card)}</h3><span class="card-sum">${esc(w.summary)}</span><span class="card-client">${esc(w.facts.Client || w.facts.Company)}</span></span>
<span class="card-key"><span class="num"${count(w.key[0])}>${esc(w.key[0])}</span><span>${esc(w.key[1])}</span></span>
<span class="card-stack mono"><span class="visually-hidden">Stack: </span>${esc(w.stack.slice(0, 4).join(', '))}</span>
<span class="card-preview" aria-hidden="true"><span class="mono">Data path</span><ol>${w.flow.map((f) => `<li>${esc(f)}</li>`).join('')}</ol></span>
<span class="card-foot mono"><span>Case ${no} / ${pad(work.length)}</span><span class="card-go">Read case ${arrow}</span></span>
</a></li>`;
};

const roleItem = (r) => `<li class="tl-item${r.endDate ? '' : ' is-now'}"><span class="tl-dot" aria-hidden="true"></span>
<p class="tl-when mono">${fmt(r.startDate)} to ${fmt(r.endDate)}${r.endDate ? '' : ' <span class="tl-live">Live</span>'}</p>
<h3>${esc(r.position)}<span>, ${esc(r.name)}</span></h3>
<p>${esc(r.summary)}</p></li>`;
const timeline = (roles, note) => `<div class="tl"><span class="tl-line" aria-hidden="true"><span class="tl-fill"></span></span><ol role="list">${roles.map(roleItem).join('')}</ol>${note ? `<p class="tl-note">${note}</p>` : ''}</div>`;
const byStart = [...resume.work].sort((a, b) => a.startDate.localeCompare(b.startDate));
const CAREER_PATH = ['EvoEstate', 'InRento', 'HighCrowd', '3Descu', 'Systemartis', 'Innovium', 'M.A. Whately', 'Independent practice'];
const careerPath = CAREER_PATH.map((n) => resume.work.find((r) => r.name.startsWith(n)));
if (careerPath.some((r) => !r) || careerPath.length !== resume.work.length) throw new Error('Career path must list every role in resume.json');

// Certifications: every entry in resume.json, grouped; verify links only where the issuer provides one.
const certs = resume.certificates;
const certWhen = (c) => `${fmt(c.date)}${c.validUntil ? `, valid to ${fmt(c.validUntil)}` : ''}`;
const certVerify = (c) => (c.url ? `<a class="ulink cred-verify" href="${c.url}">Verify<span class="visually-hidden">: ${esc(c.name)}</span> ${arrow}</a>` : '');
const certWall = `<div class="creds">${[...new Set(certs.map((c) => c.group))].map((g) => { const list = certs.filter((c) => c.group === g); return `<div class="cred-group">
<h3 class="cred-gh" data-reveal><span>${esc(g)}</span><span class="mono">${pad(list.length)}</span></h3>
<ol class="cred-list" role="list">${list.map((c, i) => `<li class="cred" data-reveal style="--d:${(i % 4) * 70}ms">
<p class="cred-top mono"><span>${esc(c.issuer)}</span>${tick}</p>
<p class="cred-name">${esc(c.name)}</p>
<p class="cred-foot mono"><span>${certWhen(c)}${c.id ? `<br><span class="cred-id">ID ${esc(c.id)}</span>` : ''}</span>${certVerify(c)}</p>
</li>`).join('')}</ol></div>`; }).join('')}</div>`;
const certList = `<ul class="plain certs" role="list">${certs.map((c) => `<li data-reveal>${esc(c.name)}, ${esc(c.issuer)} <span class="muted">(${certWhen(c)})</span>${c.id ? ` <span class="cert-id mono">ID ${esc(c.id)}</span>` : ''}${c.url ? ` <a class="ulink" href="${c.url}">Verify<span class="visually-hidden">: ${esc(c.name)}</span></a>` : ''}</li>`).join('')}</ul>`;

const cta = (h, p, n = '') => `<section class="sec cta-sec" aria-labelledby="cta-h"><div class="wrap">
${label(n, 'Contact')}
<h2 id="cta-h" class="cta-h" data-reveal>${h}</h2>
<p class="cta-p" data-reveal>${p}</p>
<div class="ctas">${btn(site.bookingUrl, 'Book a Free 30-Min Technical Pre-Audit (No Commitment)', 'primary', ' target="_blank" rel="noopener"')}${btn(mailto('Project or partnership enquiry'), 'Email Adrian')}${copyBtn}${btn('/cv/', 'Read the CV')}</div>
<p class="cta-mail"><a class="ulink" href="${mailto('Project or role enquiry')}">${esc(site.email)}</a></p>
</div></section>`;

// ---------- System drawings (one per case study) ----------
// One spec (work[].diagram), two layouts: a 4-column sheet on desktop and a single column on phones, so text stays readable at 390px.
// Node: [id, row, col, span, kind, label, sub]. Kinds: ext (outside the system, dashed), sys (built), gate (a person or a hard check,
// double frame), out (result), live (in production, signal). Edge: [from, to, label, flags]; flags: x dashed, d desktop only.
// Desktop edges go down to the next row or across to a neighbour; on phones, any edge that skips a node runs in a side channel.
const DGL = {
  d: { W: 960, cols: 4, mx: 16, gx: 28, gy: 52, lw: 7.6, sw: 7 },
  m: { W: 360, cols: 1, mx: 10, gx: 0, gy: 40, lw: 7.6, sw: 7, ch: 44 },
};
const DG_KEY = { ext: 'Outside the system: a person, a ledger, a regulator', sys: 'Built by Adrian', gate: 'Human approval or a hard check', out: 'Result', live: 'Live in production' };
const wrapWords = (s, max) => s.split(' ').reduce((ls, word) => { const l = ls[ls.length - 1]; if (l !== undefined && `${l} ${word}`.length <= max) ls[ls.length - 1] = `${l} ${word}`; else ls.push(word); return ls; }, []);
const f2 = (v) => +v.toFixed(1);
function drawing(w, mode) {
  const L = DGL[mode], spec = w.diagram;
  const nodes = spec.nodes.map(([id, r, c, span, kind, lab, sub]) => ({ id, r, c, span, kind, lab, sub }));
  const by = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const cw = (L.W - 2 * L.mx - (L.ch || 0) - (L.cols - 1) * L.gx) / L.cols;
  for (const n of nodes) {
    n.w = mode === 'd' ? n.span * cw + (n.span - 1) * L.gx : cw;
    n.x = mode === 'd' ? L.mx + n.c * (cw + L.gx) : L.mx;
    n.ll = wrapWords(n.lab, Math.floor((n.w - 24) / L.lw));
    n.sl = n.sub ? wrapWords(n.sub.toUpperCase(), Math.floor((n.w - 24) / L.sw)) : [];
    n.h = 30 + (n.ll.length - 1) * 19 + (n.sl.length ? 18 + (n.sl.length - 1) * 14 : 0) + 14;
  }
  let H, top = 30;
  if (mode === 'd') {
    const rows = Math.max(...nodes.map((n) => n.r)) + 1, rh = Array(rows).fill(0), ry = [];
    nodes.forEach((n) => { rh[n.r] = Math.max(rh[n.r], n.h); });
    rh.forEach((h, r) => { ry[r] = r ? ry[r - 1] + rh[r - 1] + L.gy : top; });
    nodes.forEach((n) => { n.y = ry[n.r]; n.h = rh[n.r]; n.t = n.r * 0.3 + n.c * 0.07; });
    H = ry[rows - 1] + rh[rows - 1] + 24;
  } else {
    const order = spec.m || nodes.map((n) => n.id);
    if (order.length !== nodes.length || order.some((id) => !by[id])) throw new Error(`${w.slug}: diagram.m must list every node once`);
    order.forEach((id, i) => { const n = by[id]; n.i = i; n.y = top; top += n.h + L.gy; n.t = i * 0.11; });
    H = top - L.gy + 24;
  }
  const T = (t) => ` style="--t:${t.toFixed(2)}s"`;
  // Edges
  let chan = 0;
  const edges = spec.edges.filter(([, , , fl = '']) => mode === 'd' || !fl.includes('d')).map(([a, b, lab = '', fl = '']) => {
    const A = by[a], B = by[b];
    if (!A || !B) throw new Error(`${w.slug}: edge ${a} -> ${b} names a missing node`);
    let d, ex, ey, dir, lx, ly, anchor = 'middle';
    if (mode === 'm' && B.i !== A.i + 1) {
      const X = A.x + A.w + 12 + chan++ * 9, ay = A.y + A.h / 2, by2 = B.y + B.h / 2;
      d = `M${f2(A.x + A.w)} ${f2(ay)}H${f2(X)}V${f2(by2)}H${f2(B.x + B.w)}`; ex = B.x + B.w; ey = by2; dir = 'l'; lab = '';
    } else if (mode === 'm' || B.r > A.r) {
      if (mode === 'd' && B.r !== A.r + 1) throw new Error(`${w.slug}: desktop edge ${a} -> ${b} skips a row`);
      const lo = Math.max(A.x, B.x) + 18, hi = Math.min(A.x + A.w, B.x + B.w) - 18;
      if (lo <= hi) {
        const x = Math.min(Math.max(A.w <= B.w ? A.x + A.w / 2 : B.x + B.w / 2, lo), hi);
        d = `M${f2(x)} ${f2(A.y + A.h)}V${f2(B.y)}`; ex = x; ey = B.y; lx = x + 8; ly = (A.y + A.h + B.y) / 2 + 3; anchor = 'start';
      } else {
        const ax = A.x + A.w / 2, bx = B.x + B.w / 2, my = B.y - L.gy / 2;
        d = `M${f2(ax)} ${f2(A.y + A.h)}V${f2(my)}H${f2(bx)}V${f2(B.y)}`; ex = bx; ey = B.y; lx = (ax + bx) / 2; ly = my - 6;
      }
      dir = 'd';
    } else if (B.r === A.r) {
      const y = A.y + A.h / 2, right = B.x > A.x;
      d = right ? `M${f2(A.x + A.w)} ${f2(y)}H${f2(B.x)}` : `M${f2(A.x)} ${f2(y)}H${f2(B.x + B.w)}`;
      ex = right ? B.x : B.x + B.w; ey = y; dir = right ? 'r' : 'l'; lab = ''; // the 28-unit gap has no room for a label
    } else throw new Error(`${w.slug}: desktop edge ${a} -> ${b} points up`);
    const hd = { d: `M${f2(ex - 4)} ${f2(ey - 7)}L${f2(ex)} ${f2(ey)}L${f2(ex + 4)} ${f2(ey - 7)}`, r: `M${f2(ex - 7)} ${f2(ey - 4)}L${f2(ex)} ${f2(ey)}L${f2(ex - 7)} ${f2(ey + 4)}`, l: `M${f2(ex + 7)} ${f2(ey - 4)}L${f2(ex)} ${f2(ey)}L${f2(ex + 7)} ${f2(ey + 4)}` }[dir];
    const t = A.t + 0.35, dash = fl.includes('x');
    return `<path class="dg-e ${dash ? 'is-dash f' : 'd'}" d="${d}"${dash ? '' : ' pathLength="1"'}${T(t)}/><path class="dg-a f" d="${hd}"${T(t + 0.5)}/>${lab ? `<text class="dg-el f" x="${f2(lx)}" y="${f2(ly)}" text-anchor="${anchor}"${T(t + 0.5)}>${esc(lab.toUpperCase())}</text>` : ''}`;
  }).join('');
  // Zones: dashed boundaries; on phones only when their nodes stay next to each other.
  const zones = (spec.zones || []).map(([lab, ids]) => {
    const ns = ids.map((id) => by[id]);
    if (mode === 'm') { const ix = ns.map((n) => n.i); if (Math.max(...ix) - Math.min(...ix) !== ix.length - 1) return null; }
    const x0 = Math.min(...ns.map((n) => n.x)) - 10, y0 = Math.min(...ns.map((n) => n.y)) - 13;
    const x1 = Math.max(...ns.map((n) => n.x + n.w)) + 10, y1 = Math.max(...ns.map((n) => n.y + n.h)) + 13;
    const t = Math.min(...ns.map((n) => n.t)), text = lab.toUpperCase(), tw = text.length * 6.7 + 14;
    return {
      box: `<rect class="dg-z f" x="${f2(x0)}" y="${f2(y0)}" width="${f2(x1 - x0)}" height="${f2(y1 - y0)}"${T(t)}/>`,
      tag: `<g class="f"${T(t + 0.2)}><rect class="dg-zb" x="${f2(x0 + 10)}" y="${f2(y0 - 8)}" width="${f2(tw)}" height="16"/><text class="dg-zl" x="${f2(x0 + 17)}" y="${f2(y0 + 3.5)}">${esc(text)}</text></g>`,
    };
  }).filter(Boolean);
  // Nodes
  const nodeSvg = nodes.map((n) => {
    const r = (cls, k, extra = '') => `<rect class="${cls}" x="${f2(n.x + k)}" y="${f2(n.y + k)}" width="${f2(n.w - 2 * k)}" height="${f2(n.h - 2 * k)}"${extra}${T(n.t)}/>`;
    const tx = f2(n.x + 12);
    let y = n.y + 26;
    const lab = `<text class="dg-l f"${T(n.t + 0.3)}>${n.ll.map((l, k) => `<tspan x="${tx}" y="${f2(y + k * 19)}">${esc(l)}</tspan>`).join('')}</text>`;
    y += (n.ll.length - 1) * 19 + 18;
    const sub = n.sl.length ? `<text class="dg-s f"${T(n.t + 0.4)}>${n.sl.map((l, k) => `<tspan x="${tx}" y="${f2(y + k * 14)}">${esc(l)}</tspan>`).join('')}</text>` : '';
    const frame = n.kind === 'ext' ? r('dg-r is-dash f', 0) : r('dg-r d', 0, ' pathLength="1"');
    const inner = n.kind === 'gate' ? r('dg-r dg-r2 d', 4, ' pathLength="1"') : '';
    const lamp = n.kind === 'live' ? `<circle class="dg-lamp f" cx="${f2(n.x + n.w - 13)}" cy="${f2(n.y + 13)}" r="3.5"${T(n.t + 0.5)}/>` : '';
    return `<g class="dg-n k-${n.kind}">${r('dg-bg f', 0)}${frame}${inner}${lamp}${lab}${sub}</g>`;
  }).join('');
  const id = `dg-${w.slug}-${mode}`;
  return `<svg class="dg dg-${mode}" viewBox="0 0 ${L.W} ${f2(H)}" width="${L.W}" height="${f2(H)}" role="img" aria-labelledby="${id}-t ${id}-d" focusable="false"><title id="${id}-t">System drawing: ${esc(w.card)}</title><desc id="${id}-d">${esc(w.flow.join('. '))}.</desc>${zones.map((z) => z.box).join('')}${edges}${zones.map((z) => z.tag).join('')}${nodeSvg}</svg>`;
}
const dgKey = (w) => { const kinds = new Set(w.diagram.nodes.map((n) => n[4])); return `<ul class="dg-key" role="list">${Object.keys(DG_KEY).filter((k) => kinds.has(k)).map((k) => `<li><svg class="dg-sw k-${k}" viewBox="0 0 28 18" aria-hidden="true" focusable="false"><rect class="dg-r${k === 'ext' ? ' is-dash' : ''}" x="1" y="1" width="26" height="16"/>${k === 'gate' ? '<rect class="dg-r dg-r2" x="4" y="4" width="20" height="10"/>' : ''}</svg>${DG_KEY[k]}</li>`).join('')}${w.diagram.zones ? '<li><svg class="dg-sw" viewBox="0 0 28 18" aria-hidden="true" focusable="false"><rect class="dg-z" x="1" y="1" width="26" height="16"/></svg>Boundary</li>' : ''}</ul>`; };

// ---------- Testimonials ----------
// Upwork reviews, a buyer review, press headlines and (once there are any) LinkedIn recommendations, quoted as published.
const QSRC = { upwork: 'Upwork review', buyer: 'Buyer review', press: 'Press', linkedin: 'LinkedIn recommendation' };
const STAR = '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M6 .7l1.6 3.4 3.7.5-2.7 2.5.7 3.7L6 9 2.7 10.8l.7-3.7L.7 4.6l3.7-.5z"/></svg>';
const quotes = [...testimonials, ...recommendations.map((r) => ({ ...r, source: 'linkedin', type: r.role }))];
const qById = Object.fromEntries(quotes.map((q) => [q.id, q]));
for (const w of work) for (const id of w.quotes) if (!qById[id]) throw new Error(`${w.slug}: unknown quote "${id}"`);
const qText = (s) => esc(s).replace(/\.\.\./g, '…');
const qcard = (q, d = '') => {
  const size = q.text.length > 170 ? 'is-l' : q.text.length > 80 ? 'is-m' : 'is-s';
  const meta = q.source === 'upwork' ? `<span class="qc-stars">${STAR.repeat(q.stars)}<span class="visually-hidden">${q.stars} out of 5 stars</span></span>`
    : q.source === 'press' ? `<span>${esc(q.date)}</span>` : q.source === 'buyer' ? '<span>4.7/5 from 200+ buyers</span>' : '';
  const who = q.source === 'press'
    ? `<a class="ulink qc-who" href="${q.url}" hreflang="${q.lang}">${esc(q.outlet)}<span class="visually-hidden">: read the article</span></a><span class="qc-type mono">Headline, as published</span>`
    : `<span class="qc-who">${q.url ? `<a class="ulink" href="${q.url}">${esc(q.who)}</a>` : esc(q.who)}</span><span class="qc-type mono">${esc(q.type)}</span>`;
  return `<li class="qc qc-${q.source} ${size}"${d}><figure>
<p class="qc-top mono"><span class="qc-src">${QSRC[q.source]}</span>${meta}</p>
<blockquote${q.lang && q.lang !== 'en' ? ` lang="${q.lang}"` : ''}><p>${qText(q.text)}</p></blockquote>
${q.en ? `<p class="qc-en"><span class="mono">In English</span>${esc(q.en)}</p>` : ''}<figcaption>${who}</figcaption>
</figure></li>`;
};
const qgrid = (list) => `<ol class="qgrid" role="list">${list.map((q, k) => qcard(q, ` data-reveal style="--d:${(k % 3) * 70}ms"`)).join('')}</ol>`;

// ---------- Pages ----------
const pages = [];

// Every case study needs its share image, or LinkedIn and others pick a random picture from the page (run: npm run og).
for (const w of work) if (!existsSync(join(dirname(fileURLToPath(import.meta.url)), 'static', 'og', `${w.slug}.png`))) throw new Error(`missing share image static/og/${w.slug}.png: run npm run og`);
// Grids must close in full rows: the ledger runs 2 and 4 across, the capability sheets 3 across (wide sheets span the row).
const WORDS = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
if (proof.length % 4) throw new Error(`proof ledger has ${proof.length} items; it needs a multiple of 4 for full rows`);
if (builds.filter((b) => !b.wide).length % 3) throw new Error(`capability sheets: ${builds.filter((b) => !b.wide).length} regular items; it needs a multiple of 3 for full rows`);

const FILM = 'f_RU2P1kWAM'; // unlisted YouTube upload of deliverables/video/final/Adrian-Capraru-Website.mp4
const play = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 5.5v13l11-6.5z"/></svg>';
const filmSec = `<section class="film-sec" aria-labelledby="film-h"><div class="wrap film-grid">
<header class="sec-head">${label('', 'Film, 56 seconds')}<h2 id="film-h" data-reveal>Adrian in 56 seconds</h2><p data-reveal>Six AI systems in production, a private AI over 12,000 documents, a factory grown from 5 to 200+ 3D printers, and the controls that keep AI safe inside a regulated business.</p></header>
<div class="film" data-yt="${FILM}" data-reveal><a class="film-play" href="https://youtu.be/${FILM}" aria-label="Play the 56-second introduction film (YouTube)">
<img src="/img/intro-poster-1280.webp" srcset="/img/intro-poster-640.webp 640w, /img/intro-poster-1280.webp 1280w" sizes="(min-width: 64rem) 58vw, 100vw" width="1280" height="720" alt="" loading="lazy" decoding="async">
<span class="film-btn">${play}</span><span class="film-meta mono"><span>Play</span><span>0:56</span></span></a></div>
</div></section>`;

// Home
const ledger = `<section class="ledger-sec" aria-labelledby="ledger-h"><div class="wrap">
<h2 id="ledger-h" class="label mono"><span>01</span><i></i><span>${WORDS[proof.length]} numbers, and where each one comes from</span></h2>
<ol class="ledger" role="list">${proof.map((r, i) => `<li data-reveal style="--d:${i * 80}ms">
<span class="ledger-no mono" aria-hidden="true">${pad(i + 1)}</span>
<span class="fig num"${count(r.fig)}>${esc(r.fig)}</span>
<a class="what" href="${r.href}">${esc(r.what)}</a>
<span class="src mono">${tick}${esc(r.src)}</span></li>`).join('')}</ol>
</div></section>`;

const LOGOS = { 'Profit.ro': 'profit.png', 'Observator News': 'observator.svg', 'Click!': 'click.png', 'Gorjul Azi': 'gorjulazi.png', 'Romania Journal': 'romaniajournal.png', '3Druck.com': '3druck.png', 'Gorjeanul': 'gorjeanul.png', '3D Printing Industry': '3dprintingindustry.png', 'AS in Gorj': 'asingorj.png', 'Vocea Olteniei': 'voceaolteniei.png' };
const outletMark = (p) => LOGOS[p.outlet] ? `<img src="/press/${LOGOS[p.outlet]}" alt="${esc(p.outlet)}" height="40" loading="lazy" decoding="async">` : `<span class="wordmark">${esc(p.outlet)}</span>`;
const outletList = (hidden) => press.map((p) => `<li>${p.url ? `<a href="${p.url}"${hidden ? ' tabindex="-1"' : ''}>${outletMark(p)}</a>` : outletMark(p)}</li>`).join('');
const marquee = `<section class="marquee-sec" aria-labelledby="press-h"><div class="wrap marquee-head">
<h2 id="press-h" class="label mono"><span>02</span><i></i><span>In the press, October 2026</span></h2>
<p>Ten articles within a week of the 3Descu AI quoting launch, at zero ad spend. <a class="ulink" href="/press/">All articles with headlines and dates</a></p>
<button class="btn marquee-toggle" type="button" aria-pressed="false" hidden><span>Pause motion</span></button>
</div>
<div class="marquee"><ul class="marquee-track" role="list">${outletList(false)}</ul><ul class="marquee-track" aria-hidden="true">${outletList(true)}</ul></div>
</section>`;

const pipe = `<section class="pipe-sec is-live" aria-labelledby="pipe-h"><div class="pipe-pin"><div class="pipe-grid" aria-hidden="true"></div><div class="wrap">
<header class="pipe-head">
${label('04', 'System drawing')}
<h2 id="pipe-h" data-reveal>${esc(pipeline.h)}</h2>
<p data-reveal>${esc(pipeline.intro)}</p>
<p class="pipe-status mono"><span class="lamp"></span><span class="st-draft">Drawing, rev A</span><span class="st-live">Live in production. ${esc(pipeline.live)}</span></p>
</header>
<ol class="pipe" role="list">${pipeline.steps.map((s, i) => `<li class="node">
<svg class="node-frame" aria-hidden="true" focusable="false"><rect x="1" y="1" pathLength="1"/></svg>
<span class="node-id mono">${pad(i + 1)}</span>
<h3>${esc(s.h)}</h3>
<p>${esc(s.p)}</p>
<p class="node-metric"><span class="num"${count(s.n)}>${esc(s.n)}</span><span class="mono">${esc(s.l)}</span></p>
${i < pipeline.steps.length - 1 ? '<span class="wire" aria-hidden="true"><i></i></span>' : ''}
</li>`).join('')}</ol>
</div></div></section>`;

const rail = `<section class="rail-sec" aria-labelledby="work-h"><div class="rail-pin">
<div class="wrap rail-head">
<header class="sec-head">${label('05', 'Case studies')}<h2 id="work-h" data-reveal>Selected work</h2><p data-reveal>Seven case studies, from a regulator's audit to a factory floor: the context, the hard constraint, what was built and the measured result.</p></header>
<p class="rail-meta mono" aria-hidden="true"><span class="rail-count">01 / ${pad(work.length)}</span><span class="rail-bar"><i></i></span><span>Scroll or swipe</span></p>
</div>
<div class="rail"><ol class="rail-track" role="list">${work.map(card).join('')}</ol></div>
</div></section>`;

const methodBlock = `<ol class="revs" role="list">${method.map((m, i) => `<li data-reveal><span class="rev mono">Rev ${'ABC'[i]}</span><h3>${esc(m.h)}</h3><p>${esc(m.p)}</p></li>`).join('')}</ol>
<dl class="principles">${principles.map((p) => `<div data-reveal><dt>${esc(p.h)}</dt><dd>${esc(p.p)}</dd></div>`).join('')}</dl>`;

// Testimonials: the lead Upwork quote (moved here from the method section), the tags clients gave, then a draggable wall of every other quote.
const lead = qById.nicolas;
const voices = `<section class="sec voices-sec" aria-labelledby="voices-h"><div class="wrap">
<header class="sec-head">${label('06', 'Testimonials')}<h2 id="voices-h" data-reveal>In other people's words</h2><p data-reveal>${esc(upwork.line)} Below: every public review, a verified factory buyer and the press, quoted as published.</p></header>
<div class="voices-top">
<figure class="quote" data-reveal><blockquote><p>${qText(lead.text)}</p></blockquote><figcaption>${esc(lead.who)}, Upwork client, five stars. ${esc(lead.type)}.</figcaption></figure>
<div class="qtags" data-reveal><p class="mono">What Upwork clients tagged most</p><ul role="list">${upwork.tags.map(([t, c]) => `<li><span>${esc(t)}</span><span class="mono">${c}</span></li>`).join('')}</ul></div>
</div></div>
<div class="qwall" tabindex="0" role="region" aria-label="Testimonials. Scroll sideways, drag, or use the arrow keys." data-cursor="Drag"><ol class="qwall-track" role="list">${quotes.filter((q) => q !== lead).map((q) => qcard(q)).join('')}</ol></div>
<div class="wrap qwall-foot"><p class="rail-meta mono" aria-hidden="true"><span>${pad(quotes.length - 1)} quotes</span><span class="rail-bar"><i></i></span><span>Drag or swipe</span></p><div class="qwall-btns" hidden><button class="btn" type="button" data-step="-1"><span>Previous</span></button><button class="btn" type="button" data-step="1"><span>Next</span></button></div></div>
</section>`;

pages.push({
  path: '/', current: '/', title: `${site.name} - ${site.title}`, description: site.description, preloadPortrait: true,
  jsonld: [{ '@context': 'https://schema.org', '@type': 'WebSite', name: site.name, url: abs('/') }, { '@context': 'https://schema.org', ...person }],
  body: `<section class="hero home-hero" aria-labelledby="hero-h"><div class="wrap hero-grid">
<div class="hero-copy">
<h1 id="hero-h"><span class="name mono hero-fade" style="--d:.05s"><span class="lamp"></span>${esc(site.name)}, Head of AI &amp; Automation</span>${split(site.hook, 2)}</h1>
<p class="lede hero-fade" style="--d:.7s">Founder of 3Descu, one of the largest 3D printing factories in Eastern Europe (Romania Journal): from five 3D printers in an apartment to 200+, turnover x65 in three years, about 80% of non-physical work automated with AI. Two years taking AI from first commit to production for accountancy firms and finance teams, then running it. Six years in regulated FinTech, the last three as COO through an EU licence audit. Clients and customers in 32+ countries on four continents.</p>
<div class="ctas hero-fade" style="--d:.85s">${btn(site.bookingUrl, 'Book a Free 30-Min Technical Pre-Audit (No Commitment)', 'primary', ' target="_blank" rel="noopener"')}${btn(mailto('Project or partnership enquiry'), 'Email Adrian')}</div>
</div>
<figure class="portrait hero-fade" style="--d:.2s">
<div class="frame">
<div class="seam" style="--x:46%" data-cursor="Drag">
<img class="layer layer-photo" src="/img/portrait-photo-1000.webp" srcset="${IMG('photo')}" sizes="${IMG_SIZES}" width="1400" height="1400" alt="Adrian Capraru: a portrait photo that turns into a blueprint drawing of the same face" fetchpriority="high">
<img class="layer layer-bp" src="/img/portrait-blueprint-1000.webp" srcset="${IMG('blueprint')}" sizes="${IMG_SIZES}" width="1400" height="1400" alt="">
<span class="seam-line" aria-hidden="true"><span class="seam-knob">${arrow}${arrow}</span></span>
<span class="seam-hit" aria-label="Seam between photo and blueprint"></span>
</div>
<span class="crop k-tl" aria-hidden="true"></span><span class="crop k-tr" aria-hidden="true"></span><span class="crop k-bl" aria-hidden="true"></span><span class="crop k-br" aria-hidden="true"></span>
</div>
<figcaption class="mono"><span>Fig. 01, photo to blueprint</span><span aria-hidden="true">Seam x <output class="seam-read">046.0</output></span></figcaption>
</figure>
</div>
<div class="wrap hero-foot mono hero-fade" style="--d:1s" aria-hidden="true"><span>Sheet 01</span><span class="scroll-cue"><i></i>Scroll</span><span>EET, Romania</span></div>
</section>
${filmSec}
${ledger}
${marquee}
${sec({ id: 'build-h', n: '03', tag: 'Capabilities', h: 'What Adrian builds', intro: 'The full stack of what buyers ask for now and through 2030, from the first AI service line to the team that runs it. One standard on every sheet: it runs in production, survives an audit and matches the numbers the business already trusts.', inner: `<p class="sheet-legend mono"><span class="sheet-when is-now">Asked now</span> in today\'s best-paid AI roles <span class="sheet-when is-rising">Rising to 2030</span> where demand and budgets grow next</p><ol class="sheets" role="list">${builds.map(sheet).join('')}</ol>` })}
${pipe}
${rail}
${voices}
${sec({ id: 'how-h', n: '07', tag: 'Method', h: 'How the work runs', intro: 'Understand the process, ship behind gates, hand over the keys.', inner: methodBlock })}
${sec({ id: 'roles-h', n: '08', tag: 'Career path', h: 'From FinTech operator to Head of AI', intro: '6 years in FinTech product and operations, the last three as COO, plus 2 years shipping AI automation in production.', inner: timeline(careerPath, 'A portfolio career since 2022: founder roles run alongside an executive role and client work. Overlaps are deliberate, not inflated dates. <a class="ulink" href="/about/">The full story</a>') })}
${sec({ id: 'cert-h', n: '09', tag: 'Credentials', h: `Certifications <span class="cert-count num"${count(String(certs.length))}>${certs.length}</span>`, intro: "From 2022 to 2025: AI and product management, FinTech and cloud, automation and data, leadership and agile, and design. Each one with its credential ID; verify links open the issuer's record.", inner: certWall })}
${cta('Bring one manual process to a Free 30-Min Technical Pre-Audit', 'No commitment, no strings attached. Get an honest "automate vs. do not automate" verdict and rough payback math - direct EU B2B contract (EU VAT, EET) with zero agency markup.', '10')}`,
});

// Work index
pages.push({
  path: '/work/', current: '/work/', title: 'Work: case studies', description: 'Seven case studies: an accountancy firm\'s AI service line built from zero, a FinTech through its EU licence audit, a factory with its own platform and MCP server, HubSpot to Xero multi-entity invoicing, an EU-sovereign reporting platform, Xero prepayments 107/107, and 5-hotel revenue reporting.',
  body: `${pageHero('Case studies from production, with the numbers and how they were measured', 'From a regulator\'s audit to a factory floor to a client ledger. Clients are described by type. Each page covers the context and what it cost, the constraints, the build from 0 to 100, a system drawing, the safeguards, the results and what stayed behind.')}
<section class="sec" aria-label="Case studies"><div class="wrap"><ol class="cards-grid" role="list">${work.map(card).join('')}</ol></div></section>
${cta('Have a process like one of these?', 'Send a short description of the process and the systems involved.')}`,
});

// Case studies
work.forEach((w, i) => {
  const next = work[(i + 1) % work.length], prev = work[(i - 1 + work.length) % work.length];
  const facts = Object.entries(w.facts).map(([k, v]) => `<div class="tb-cell"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('');
  const li = (arr, html = false) => `<ul role="list">${arr.map((x) => `<li data-reveal>${html ? x : esc(x)}</li>`).join('')}</ul>`;
  let n = 0;
  const block = (id, tag, h, inner) => sec({ id, n: pad(++n), tag, h, inner: `<div class="prose">${inner}</div>` });
  const wide = (id, tag, h, inner, cls) => sec({ id, n: pad(++n), tag, h, inner, cls });
  const steps = w.timeline.map(([when, t], k, a) => `<li class="arc-s${k === 0 ? ' is-start' : ''}${k === a.length - 1 ? ' is-end' : ''}" data-reveal><span class="arc-n mono" aria-hidden="true">${k === 0 ? '00' : k === a.length - 1 ? '100' : pad(k)}</span><div><p class="arc-when mono">${esc(when)}</p><p>${esc(t)}</p></div></li>`).join('');
  const own = w.quotes.map((id) => qById[id]).filter((q) => q.case === w.slug).concat(recommendations.filter((r) => r.case === w.slug).map((r) => qById[r.id]));
  const other = w.quotes.map((id) => qById[id]).filter((q) => q.case !== w.slug);
  const sayH = own.length ? 'What buyers and the press said' : 'What Upwork clients said';
  const said = `${own.length ? qgrid(own) : ''}${other.length ? `${own.length ? '<h3 class="flow-h">What Upwork clients said</h3>' : ''}${qgrid(other)}` : ''}`;
  const dwg = `<figure class="dwg" data-reveal>
<div class="dwg-sheet">${drawing(w, 'd')}${drawing(w, 'm')}<span class="crop k-tl" aria-hidden="true"></span><span class="crop k-tr" aria-hidden="true"></span><span class="crop k-bl" aria-hidden="true"></span><span class="crop k-br" aria-hidden="true"></span></div>
<figcaption class="dwg-cap">
<p class="dwg-tb mono"><span>DWG AC-1${pad(i + 1)}</span><span>System drawing</span><span>Rev ${fmt(UPDATED)}</span></p>
${dgKey(w)}
<h3 class="flow-h">Data path</h3><ol class="flow" role="list">${w.flow.map((f, k) => `<li><span class="mono">${pad(k + 1)}</span>${esc(f)}</li>`).join('')}</ol>
</figcaption></figure>`;
  const results = `<ul class="rcards" role="list">${w.results.map((r, k) => `<li class="rcard" data-reveal style="--d:${(k % 4) * 70}ms"><span class="num"${count(r.n)}>${esc(r.n)}</span><span class="rcard-l">${esc(r.l)}</span></li>`).join('')}</ul>
${w.before.length ? `<div class="ba" data-reveal><table class="ba-t"><caption>Before and after</caption><thead><tr><th scope="col">Measure</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>${w.before.map(([m, b, a]) => `<tr><th scope="row">${esc(m)}</th><td data-l="Before">${esc(b)}</td><td data-l="After">${esc(a)}</td></tr>`).join('')}</tbody></table></div>` : ''}`;
  const vid = FILMS[w.slug];
  const film = vid ? `<figure class="film" data-reveal><video controls playsinline preload="none" poster="/video/${vid}-1920x1080-poster.jpg" data-poster-m="/video/${vid}-1080x1350-poster.jpg" aria-label="60-second explainer: ${esc(w.card)}"><source media="(max-width: 600px)" src="/video/${vid}-1080x1350.mp4" type="video/mp4"><source src="/video/${vid}-1920x1080.mp4" type="video/mp4"></video><figcaption class="mono">60 s, with voice-over. Drawn from the same figures as this page; client anonymised.</figcaption></figure>` : '';
  const pn = (x, kind) => `<a class="pn-a pn-${kind}" href="/work/${x.slug}/" data-cursor="${kind === 'prev' ? 'Previous' : 'Next case'}"><span class="pn-k mono">${kind === 'prev' ? 'Previous case' : 'Next case'}</span><span class="next-fig num">${esc(x.fig)}</span><span class="next-t">${esc(x.title)}</span>${arrow}</a>`;
  pages.push({
    path: `/work/${w.slug}/`, current: '/work/', title: w.title, description: w.summary, og: w.slug,
    jsonld: [{ '@context': 'https://schema.org', '@type': 'Article', headline: w.title, description: w.summary, author: { '@id': abs('/#person'), '@type': 'Person', name: site.name, url: abs('/') }, dateModified: UPDATED, image: abs(`/og/${w.slug}.png`), mainEntityOfPage: abs(`/work/${w.slug}/`) }],
    body: `<section class="hero case-hero"><div class="wrap">
<p class="crumb mono hero-fade" style="--d:0s"><a class="ulink" href="/work/">Work</a><span aria-hidden="true">/</span><span>DWG AC-1${pad(i + 1)}</span></p>
<div class="case-grid">
<div><h1>${split(w.title)}</h1><p class="lede hero-fade" style="--d:.5s">${esc(w.summary)}</p></div>
<p class="plate plate-xl" style="view-transition-name:c-${w.slug}"><span class="num"${count(w.fig)}>${esc(w.fig)}</span><span class="plate-l mono">${esc(w.figLabel)}</span></p>
</div>
<dl class="facts hero-fade" style="--d:.7s">${facts}</dl>
</div></section>
${film ? wide('film', 'Film', 'The build in 60 seconds', film, 'film-sec') : ''}
${block('ctx', 'Context', 'Context and the problem', `<p data-reveal>${esc(w.context)}</p><h3 class="flow-h">What was broken</h3><p data-reveal>${esc(w.broken)}</p><h3 class="flow-h">What it cost</h3>${li(w.cost)}<h3 class="flow-h">The brief</h3><p data-reveal>${esc(w.problem)}</p>`)}
${block('cons', 'Constraints', 'Constraints and stakes', `${li(w.constraints)}<div class="stakes" data-reveal><p class="mono">What was at stake</p><p>${esc(w.stakes)}</p></div>`)}
${block('team', 'People', 'Adrian\'s role and team', li(w.team))}
${block('built', 'Build', 'The approach, from 0 to 100', `<ol class="arc case-arc${isLive(w) ? ' is-now' : ''}" role="list">${steps}</ol><h3 class="flow-h">What was built</h3>${li(w.built, true)}`)}
${wide('dwg-h', 'System drawing', 'How the system fits together', dwg, 'dwg-sec')}
${block('rel', 'Safeguards', 'Safeguards and controls', `${li(w.safeguards)}<h3 class="flow-h">How it was tested</h3><p data-reveal>${esc(w.reliability)}</p>${w.earlier ? `<p data-reveal>${esc(w.earlier)}</p>` : ''}`)}
${wide('res', 'Results', 'Results', results, 'res-sec')}
${block('own', 'Handover', w.ownsH || 'What the client owns now', li(w.owns))}
${block('stack', 'Stack', 'Stack', `<ul class="stack" role="list">${w.stack.map((s) => `<li>${esc(s)}</li>`).join('')}</ul>${w.links.length ? `<h3 class="flow-h">Links</h3><ul class="links" role="list">${w.links.map((l) => `<li><a class="ulink" href="${l.href}">${esc(l.label)}</a></li>`).join('')}</ul>` : ''}`)}
${own.length || other.length ? block('said-h', 'Testimonials', sayH, said) : ''}
<nav class="sec next-sec" aria-label="More case studies"><div class="wrap">${label(pad(++n), 'More drawings')}
<div class="pn">${pn(prev, 'prev')}${pn(next, 'next')}</div></div></nav>
${cta('Similar problem?', 'Describe the process, the systems and the constraint. Hiring for this skill set? The CV has the full record.')}`,
  });
});

// About
const story = [
  'Most AI projects in finance die somewhere between the demo and the audit. Adrian Capraru builds the ones that survive both, and then stays to run them. The mix behind that is deliberate: six years in regulated FinTech, two years shipping AI in production, and 3Descu, a manufacturing company built from nothing into one of the largest 3D printing factories in Eastern Europe (Romania Journal). He knows what a regulator asks for, what a finance director needs before signing off, and what it takes to ship software people depend on every morning. Clients and customers in 32+ countries on four continents.',
  'The FinTech years began in 2020 at EvoEstate, a pan-European real-estate crowdfunding aggregator with 6,700 investors, as Community Manager; eight months later he was its Product Manager, owning the roadmap and the secondary market. At InRento he ran the investor side of the 2022 EvoEstate-InRento merger, keeping 12,000+ investors informed through a phased migration. As COO of HighCrowd from 2022 to 2025 he took a platform with a product and no licence to a licensed operator. He was the lead on the authorisation and audit with the ASF, Romania\'s financial regulator, built automated KYC and AML onboarding (about 45 to 8 minutes per investor, internal measure) and the investor-protection flows the EU crowdfunding regulation requires. The ECSP licence was granted in March 2024, and seven-figure investor funding was placed through the platform during his tenure. He led and mentored a cross-functional, distributed team.',
  'In parallel, in 2022, he founded 3Descu on an EU start-up grant won by a business plan written for his Master\'s in Entrepreneurship (ranked first, about EUR 60K). It started with five 3D printers in an apartment in Targu Jiu. Today it is a 200+ 3D printer, ISO 9001:2015 certified company with no outside equity, one of the largest 3D printing factories in Eastern Europe in the words of Romania Journal, and one of Romania\'s top 3D printing factories: 2,000+ orders from 1,600+ buyers in 30 countries, including 26 of the 27 EU member states, and turnover up 65x in three years at a 57% net margin. About 80% of its non-physical work is automated with AI. He hired and trained a cross-functional team of 5 (production, quality, design, sales and admin), wrote the SOPs and the ISO 9001 audit documentation, and is hands-on with FDM and SLA production, 3D modelling and design for manufacturing. He also wrote all of its software with AI coding agents, including one of the first manufacturing MCP servers.',
  'Since October 2025 he has been Director of AI & Business Automation at M.A. Whately & Co., an Irish chartered accountancy and audit firm, where he built the AI & Automation service line from zero: a 20-module client platform live in 10 days, EU-only AI processing enforced in code, an AML gate before any client account opens, Irish statutory rules as software, and AI training for the full team. He is Co-Founder & Automation Architect at Systemartis, a four-person AI systems studio in Bucharest, and founder of Innovium, a consumer brand with a registered EU trademark. Independently he is Top Rated on Upwork with a 100% Job Success Score, for clients across Europe, the US and Australia.',
  'The through-line is a portfolio career: founder roles, an executive role and client work side by side, each feeding the others. The regulated FinTech years taught that regulators ask for evidence, not intentions. The factory taught unit economics and the cost of a wrong price. Both shape how his AI systems are built: written controls, audit trails, human sign-off where judgement matters, tests against the figures the business already trusts, and code the client owns.',
];
pages.push({
  path: '/about/', current: '/about/', title: 'About Adrian Capraru', description: 'Adrian Capraru: founded 3Descu, one of the largest 3D printing factories in Eastern Europe (Romania Journal), with 200+ 3D printers and about 80% of non-physical work automated with AI; built an Irish accountancy firm\'s AI service line from zero; led a FinTech through its EU licence audit as COO.',
  jsonld: [{ '@context': 'https://schema.org', '@type': 'ProfilePage', dateCreated: '2026-10-26', dateModified: UPDATED, mainEntity: person, about: { '@id': abs('/#person') } }, { '@context': 'https://schema.org', ...org3descu }, { '@context': 'https://schema.org', ...orgNexflow }],
  body: `${pageHero('An operator who builds, and a builder who has run the operation', esc(site.identity))}
${sec({ id: 'story-h', n: '01', tag: 'Story', h: 'The story', inner: `<div class="prose story">${story.map((p) => `<p data-reveal>${esc(p)}</p>`).join('')}</div>` })}
${sec({ id: 'voices-h', n: '02', tag: 'Testimonials', h: 'What clients, buyers and the press say', intro: `${esc(upwork.line)} Every public review and press line, quoted as published.`, inner: qgrid(quotes) })}
${sec({ id: 'roles-h', n: '03', tag: 'Career path', h: 'Roles', inner: timeline(byStart, 'A portfolio career since 2022: founder roles run alongside an executive role and client work. Overlaps are deliberate, not inflated dates.') })}
${sec({ id: 'edu-h', n: '04', tag: 'Education', h: 'Education', inner: `<ul class="plain" role="list">${resume.education.map((e) => `<li data-reveal>${esc(e.studyType)}, ${esc(e.area)}, ${esc(e.institution)} <span class="muted">(${e.startDate} to ${e.endDate})</span></li>`).join('')}</ul>` })}
${sec({ id: 'cert-h', n: '05', tag: 'Credentials', h: `Certifications (${certs.length})`, inner: certList })}
${sec({ id: 'comm-h', n: '06', tag: 'Community', h: 'Writing, speaking and community', inner: `<ul class="plain" role="list"><li data-reveal>Author of <a class="ulink" href="https://systemartis.com/blog/shift-to-agentic-chatbots-are-dead">The Shift to Agentic: Why Basic Chatbots Are Dead</a> (Systemartis, 4 March 2026).</li><li data-reveal>Delivered an AI for Accountants session with live demos to the full team (10+ people) of an Irish chartered accountancy firm, and wrote its 8-lesson AI Academy.</li><li data-reveal>Co-authored a 17-lesson Romanian course on P2P and real-estate crowdfunding, and a free 70+ page guide to P2P investing (2019).</li><li data-reveal>Founded and ran a P2P investing community of 2,200+ members.</li><li data-reveal>Three-time guest on the Banii Vorbesc personal-finance podcast.</li><li data-reveal>Languages: Romanian (native), English (fluent).</li></ul>` })}
${cta('Book a Free 30-Min Technical Pre-Audit', 'Bring one manual workflow eating your team\'s hours. Direct EU B2B contract (EU VAT, EET) with zero agency markup, or white-label partner delivery for agencies, MSPs, and accounting practices.', '07')}`,
});

// Press
pages.push({
  path: '/press/', current: '/press/', title: 'Press', description: 'Press coverage from October 2026: Profit.ro, Observator News, Romania Journal, 3Druck.com, 3D Printing Industry and regional outlets, on 3Descu and its AI quoting launch.',
  body: `${pageHero('Ten articles in a week, at zero ad spend', 'Coverage of 3Descu and its AI quoting launch in October 2026, in national, regional and international trade press. Headlines are quoted as published.')}
<section class="sec" aria-label="Articles"><div class="wrap"><ol class="press-list" role="list">${press.map((p, i) => `<li data-reveal>
<span class="press-no mono" aria-hidden="true">${pad(i + 1)}</span>
<div><p class="outlet">${esc(p.outlet)}</p><p class="meta mono">${esc(p.date)}, ${esc(p.lang)}</p></div>
<div>${p.url ? `<a class="press-t" href="${p.url}" hreflang="${p.lang === 'RO' ? 'ro' : 'en'}" data-cursor="Read">${esc(p.title)}</a>` : `<span class="press-t">${esc(p.title)}</span>`}<p class="gloss">${esc(p.gloss)}</p></div>
</li>`).join('')}</ol></div></section>
${cta('Press or speaking enquiry?', 'Background facts and figures are available on request.')}`,
});

// CV: long form. Every role gets a "0 to 100" arc from cvArcs (content.mjs); resume.json stays the source for dates, summary and highlights.
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const N_ROLES = resume.work.length;
const arcOf = (r) => { if (!cvArcs[r.name]) throw new Error(`cvArcs has no entry for "${r.name}"`); return cvArcs[r.name]; };
const detail = (h, arr) => (arr && arr.length ? `<div class="cvr-d"><h4 class="cvr-dh mono">${h}</h4><div class="prose"><ul role="list">${arr.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div></div>` : '');
const cvRole = (r, i) => {
  const a = arcOf(r);
  const live = !r.endDate;
  const steps = [['00', 'Starting point', a.start], ...a.built.map((b, k) => [pad(k + 1), '', b]), ['100', live ? 'Where it stands now' : 'Where it ended', a.result]];
  return `<li class="cvr${live ? ' is-now' : ''}" id="role-${slug(r.name)}">
<p class="cvr-top mono"><span>Role ${pad(i + 1)} / ${pad(N_ROLES)}</span><span>${fmt(r.startDate)} to ${fmt(r.endDate)}${live ? ' <span class="tl-live">Live</span>' : ''}</span></p>
<div class="cvr-grid">
<div class="cvr-meta">
<h3 class="cvr-h">${esc(r.position)}<span>${r.url ? `<a class="ulink" href="${r.url}">${esc(r.name)}</a>` : esc(r.name)}</span></h3>
<p class="cvr-where mono">${esc(a.where)}</p>
<p class="cvr-sum">${esc(r.summary)}</p>
<h4 class="cvr-dh mono">Goals and results</h4>
<ul class="chips" role="list">${a.goals.map(([k, v]) => `<li><span class="mono">${esc(k)}</span><strong>${esc(v)}</strong></li>`).join('')}</ul>
</div>
<div class="cvr-arc">
<h4 class="cvr-dh mono">From 0 to 100</h4>
<ol class="arc" role="list">${steps.map(([n, k, t], j) => `<li class="arc-s${j === 0 ? ' is-start' : ''}${j === steps.length - 1 ? ' is-end' : ''}"><span class="arc-n mono" aria-hidden="true">${n}</span><p>${k ? `<strong class="arc-k">${k}.</strong> ` : ''}${esc(t)}</p></li>`).join('')}</ol>
</div>
</div>
<div class="cvr-details">${detail('Team and leadership', a.team)}${detail('Regulated and safe by design', a.safe)}${detail('Key results', r.highlights)}</div>
</li>`;
};
const cvIndex = `<ol class="cv-index" role="list">${resume.work.map((r, i) => `<li><a href="#role-${slug(r.name)}"><span class="mono">${pad(i + 1)}</span><span class="cvi-t">${esc(r.name.replace(/ \(.*\)$/, ''))}<span class="cvi-pos">${esc(r.position)}</span></span><span class="cvi-when mono">${r.startDate.slice(0, 4)} to ${r.endDate ? r.endDate.slice(0, 4) : 'now'}</span></a></li>`).join('')}</ol>`;
const recList = `<ol class="cred-list rec-list" role="list">${recognition.map((x, i) => `<li class="cred${x.tag === 'Context' ? ' is-context' : ''}" data-reveal style="--d:${(i % 4) * 70}ms">
<p class="cred-top mono"><span>${esc(x.tag)}</span><span>${esc(x.when)}</span></p>
<p class="cred-name">${esc(x.h)}</p>
<p class="rec-p">${esc(x.p)}</p>
${x.url ? `<p class="cred-foot mono"><span></span><a class="ulink cred-verify" href="${x.url}">${esc(x.link)}<span class="visually-hidden">: ${esc(x.h)}</span> ${arrow}</a></p>` : ''}
</li>`).join('')}</ol>
<h3 class="cv-sub">Press, October 2026</h3>
<ol class="cv-press" role="list">${press.map((p, i) => `<li><span class="mono cvp-n">${pad(i + 1)}</span><span class="cvp-o">${esc(p.outlet)}<span class="mono">${esc(p.date)}, ${esc(p.lang)}</span></span>${p.url ? `<a class="ulink cvp-t" href="${p.url}" hreflang="${p.lang === 'RO' ? 'ro' : 'en'}">${esc(p.title)}</a>` : `<span class="cvp-t">${esc(p.title)}</span>`}</li>`).join('')}</ol>`;
const certTable = `<div class="ct-wrap"><table class="ct">
<caption class="visually-hidden">All ${certs.length} certifications with issuer, issue date, credential ID and verify link</caption>
<thead><tr><th scope="col">Credential</th><th scope="col">Issuer</th><th scope="col">Issued</th><th scope="col">Credential ID</th><th scope="col"><span class="visually-hidden">Verify link</span></th></tr></thead>
${[...new Set(certs.map((c) => c.group))].map((g) => { const list = certs.filter((c) => c.group === g); return `<tbody><tr class="ct-g"><th scope="rowgroup" colspan="5"><span>${esc(g)}</span> <span class="mono">${pad(list.length)}</span></th></tr>
${list.map((c) => `<tr><th scope="row">${esc(c.name)}</th><td data-l="Issuer">${esc(c.issuer)}</td><td data-l="Issued">${certWhen(c)}</td><td data-l="ID" class="ct-id mono">${c.id ? esc(c.id) : ''}</td><td class="ct-v">${certVerify(c)}</td></tr>`).join('')}</tbody>`; }).join('')}
</table></div>`;
const eduList = `<ul class="plain" role="list">${resume.education.map((e) => `<li>${esc(e.studyType)}, ${esc(e.area)}, ${esc(e.institution)} <span class="muted">(${e.startDate} to ${e.endDate})</span></li>`).join('')}</ul>`;
pages.push({
  path: '/cv/', current: '/cv/', title: 'CV', description: `CV of ${site.name}: ${resume.basics.label} Every role from starting point to result, with goals, team, safeguards, recognition and all ${certs.length} certifications.`,
  body: `${pageHero('Curriculum vitae', esc(resume.basics.summary), `<div class="ctas hero-fade" style="--d:.6s">${btn('/cv.pdf', 'Download the PDF', 'primary', ' download="Adrian_Capraru_CV.pdf"')}${btn('/resume.json', 'JSON Resume')}</div>`)}
<section class="sec cv-sec" aria-labelledby="exp-h"><div class="wrap">
<header class="sec-head">${label('01', 'Experience')}<h2 id="exp-h" data-reveal>Experience, from 0 to 100</h2><p data-reveal>${N_ROLES} roles, each told the same way: the starting point, what was built and in what order, the goals and results, the team, and the safeguards. A portfolio career since 2022: roles overlap by design.</p></header>
${cvIndex}
<ol class="cv-roles" role="list">${resume.work.map(cvRole).join('')}</ol>
</div></section>
<section class="sec cv-sec" aria-labelledby="rec-h"><div class="wrap">
<header class="sec-head">${label('02', 'Recognition')}<h2 id="rec-h" data-reveal>Achievements and recognition</h2><p data-reveal>Rankings, a grant, a regulator's licence, platform status, press and teaching. Only items with a public source or a filed record; company awards are marked as context.</p></header>
${recList}
</div></section>
${sec({ id: 'skills-h', n: '03', tag: 'Skills', h: 'Skills', inner: `<ul class="plain" role="list">${resume.skills.map((s) => `<li><strong>${esc(s.name)}:</strong> ${esc(s.keywords.join(', '))}</li>`).join('')}</ul>` })}
${sec({ id: 'pub-h', n: '04', tag: 'Publications', h: 'Publications', inner: `<ul class="plain" role="list">${resume.publications.map((x) => `<li>${x.url ? `<a class="ulink" href="${x.url}">${esc(x.name)}</a>` : esc(x.name)}${x.publisher ? `, ${esc(x.publisher)}` : ''}${x.releaseDate ? ` <span class="muted">(${fmt(x.releaseDate)})</span>` : ''}</li>`).join('')}</ul>` })}
${sec({ id: 'edu2-h', n: '05', tag: 'Education', h: 'Education', inner: eduList })}
<section class="sec cv-sec" aria-labelledby="cert2-h"><div class="wrap">
<header class="sec-head">${label('06', 'Credentials')}<h2 id="cert2-h" data-reveal>Certifications (${certs.length})</h2><p data-reveal>Every credential with its issuer, issue date and credential ID, and a link to the issuer's record.</p></header>
${certTable}
</div></section>`,
});

// Partners: the white-label partner channel (content in partners, content.mjs).
const P = partners;
const pGets = `<ol class="sheets" role="list">${P.gets.map((g, i) => `<li data-reveal><div class="sheet-top"><span class="sheet-no mono">Sht ${pad(i + 1)}</span>${icon(g.icon)}</div><h3>${esc(g.h)}</h3><p>${esc(g.p)}</p><dl class="sheet-meta"><div><dt class="mono">Proof</dt><dd>${esc(g.proof)}</dd></div><div><dt class="mono">You keep</dt><dd>${esc(g.keep)}</dd></div></dl></li>`).join('')}</ol>`;
const pSteps = `<ol class="revs is-4" role="list">${P.steps.map((x, i) => `<li data-reveal><span class="rev mono">Rev ${'ABCD'[i]}</span><h3>${esc(x.tag)}</h3><p class="rev-when mono">${esc(x.when)}</p><p>${esc(x.p)}</p></li>`).join('')}</ol>`;
const pCases = P.cases.map((sl) => { const k = work.findIndex((w) => w.slug === sl); if (k < 0) throw new Error(`partners: unknown case "${sl}"`); return card(work[k], k); }).join('');
const pProof = `<ul class="rcards is-3" role="list">${P.proof.map((r, k) => `<li class="rcard" data-reveal style="--d:${(k % 3) * 70}ms"><span class="num"${count(r.n)}>${esc(r.n)}</span><span class="rcard-l">${esc(r.l)}</span></li>`).join('')}</ul>
<h3 class="flow-h">The case studies behind the numbers</h3><ol class="cards-grid is-4" role="list">${pCases}</ol>
<h3 class="flow-h">What clients said</h3>${qgrid(P.quotes.map((id) => qById[id]))}`;
const pFaq = `<div class="faq">${P.faq.map((f) => `<details data-reveal><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`).join('')}</div>`;
pages.push({
  path: '/partners/', current: '/partners/', title: 'Partners: an AI and automation division for your firm',
  description: 'For accounting practices, agencies, IT providers, consultancies and implementation partners: Adrian Capraru as your white-label or co-branded AI and automation division. How the partnership runs, safeguards and proof from a live engagement.',
  jsonld: [
    { '@context': 'https://schema.org', '@type': 'Service', name: 'White-label AI and automation division', serviceType: 'White-label or co-branded AI and automation for firms that serve small and mid-size businesses', provider: { '@id': abs('/#person'), '@type': 'Person', name: site.name, url: abs('/') }, areaServed: 'Worldwide', audience: { '@type': 'BusinessAudience', audienceType: 'Accounting practices, agencies, IT and managed-service providers, consultancies, software implementation partners' }, url: abs('/partners/') },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: P.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ],
  body: `${pageHero(P.h, esc(P.lede), `<div class="ctas hero-fade" style="--d:.6s">${btn(site.bookingUrl, 'Book a Free 30-Min Technical Pre-Audit (No Commitment)', 'primary', ' target="_blank" rel="noopener"')}${btn('#runs-h', 'How it runs')}</div>`)}
${sec({ id: 'gets-h', n: '01', tag: 'What you get', h: 'What you get', intro: 'Six things a partner gets from the division, each one already running at the reference firm.', inner: pGets })}
${sec({ id: 'runs-h', n: '02', tag: 'Method', h: 'How the partnership runs', intro: 'Discovery, a pilot on real documents, a rollout you can sell, then a handover. No step needs the next one to be signed.', inner: pSteps })}
${sec({ id: 'safe-h', n: '03', tag: 'Safeguards', h: 'Safeguards', inner: `<div class="prose"><ul role="list">${P.safeguards.map((x) => `<li data-reveal>${esc(x)}</li>`).join('')}</ul><div class="stakes" data-reveal><p class="mono">Why it matters to you</p><p>${esc(P.stakes)}</p></div></div>` })}
${sec({ id: 'proof-h', n: '04', tag: 'Proof', h: 'Proof from a live engagement', intro: 'An Irish chartered accountancy and audit firm had no AI offer in October 2025. These are the numbers from the service line Adrian built and runs there, plus the finance work and the regulated FinTech years behind it.', inner: pProof })}
${sec({ id: 'faq-h', n: '05', tag: 'FAQ', h: 'Questions partners ask', inner: pFaq })}
<section class="sec cta-sec" aria-labelledby="cta-h"><div class="wrap">
${label('06', 'Contact')}
<h2 id="cta-h" class="cta-h" data-reveal>Start with one client and one process</h2>
<p class="cta-p" data-reveal>Send your firm's size, its stack and one client process that costs hours every month. One email is enough to start a discovery session.</p>
<div class="ctas">${btn(site.bookingUrl, 'Book a Free 30-Min Technical Pre-Audit (No Commitment)', 'primary', ' target="_blank" rel="noopener"')}${btn(mailto('Partnership'), 'Email Adrian')}${copyBtn}</div>
</div></section>`,
});

// Contact
pages.push({
  path: '/contact/', current: '/contact/', title: 'Contact', description: `Book a Free 30-Minute Technical Pre-Audit with ${site.name} or enquire about direct EU B2B AI and finance automation.`,
  body: `${pageHero('Book a Free 30-Min Technical Pre-Audit', 'No commitment, no strings attached. Bring one manual process eating your team\'s hours and get an honest "automate vs. do not automate" verdict plus rough payback math.', `<p class="contact-email hero-fade" style="--d:.6s"><a class="ulink" href="${mailto('Project or partnership enquiry')}">${esc(site.email)}</a></p>
<div class="ctas hero-fade" style="--d:.75s">${btn(site.bookingUrl, 'Book a Free 30-Min Technical Pre-Audit (No Commitment)', 'primary', ' target="_blank" rel="noopener"')}${copyBtn}${btn('/cv/', 'Read the CV')}</div>`)}
${sec({ id: 'open-h', n: '01', tag: 'Scope', h: 'How we can work together', inner: `<div class="prose"><ul role="list"><li data-reveal><strong>Direct EU B2B engineering (EU SRL / VAT, EET):</strong> finance-ops automation, EU-hosted AI bills readers, Xero/Exact/HubSpot integrations, MCP servers, and full-stack Next.js/Supabase builds - cost-effective senior delivery with zero agency markup.</li><li data-reveal><strong>White-label B2B2B partner division:</strong> AI and automation delivery under your brand for accounting practices, IT MSPs, and implementation agencies.</li><li data-reveal><strong>EU-sovereign &amp; offline Private AI:</strong> local 30B-class RAG on your own hardware and zero-US-cloud platforms built to survive external pen tests and GDPR/EU AI Act audits.</li><li data-reveal><strong>n8n / Make rescue &amp; graduation:</strong> production hardening (retries, idempotency, alerts) or migrating fragile node graphs into tested TypeScript/Python code.</li></ul></div>` })}
${sec({ id: 'where-h', n: '02', tag: 'Location', h: 'Where', inner: `<p data-reveal>Based in Romania, on Eastern European Time (EET). Clients and customers in 32+ countries on four continents; works remotely with teams in Ireland, the UK, DACH, the Nordics, Benelux and the US.</p><ul class="plain" role="list"><li><a class="ulink" href="${site.links.linkedin}" rel="me">LinkedIn</a></li><li><a class="ulink" href="${site.links.github}" rel="me">GitHub</a></li><li><a class="ulink" href="${site.links.upwork}" rel="me">Upwork profile</a></li></ul>` })}`,
});

// Automation: the ad landing page (research/21 s. 4 and Adrian's story order). One message, one CTA, copy in automation (content.mjs).
// Mobile first: on a phone the first screen holds the H1, one line, the CTA and the camera loop.
// Signature: the run log line (time, step, who acted), used only in the hero ticket and the safety section.
const A = automation;
const AU_CTA = '#book';
const cross = '<svg class="nx" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10h10" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';
const plus = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h12M10 4v12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';
const minus = '<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10h12" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg>';
// auText: one pass over the page's visible text (never inside tags, scripts or styles). Hyphenated compounds (AI-first,
// EU-regulated, 30-minute, anti-money-laundering) never break at the hyphen, and dates never split ("3 Dec 2026", "Oct 2026").
// ASCII hyphen and a normal no-break space only; no special dash characters.
const MON = 'Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec';
const auText = (html) => html.replace(/(<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>)|([^<]+)/g, (m, tag, text) => tag || text
  .replace(/([A-Za-z0-9]+(?:-[A-Za-z0-9]+)+)/g, '<span class="nw">$1</span>')
  .replace(new RegExp(String.raw`\b(\d{1,2}) ((?:${MON})[a-z]*) (\d{4})\b`, 'g'), '$1&nbsp;$2&nbsp;$3')
  .replace(new RegExp(String.raw`\b((?:${MON})[a-z]*) (\d{4})\b`, 'g'), '$1&nbsp;$2')
  .replace(/\b(\d+) to (\d+)\b/g, '$1&nbsp;to&nbsp;$2'));
const auSec = ({ id, n, tag, h, intro, inner, cls = '', end = '' }) => `<section class="sec au-sec ${cls}" id="${id}" aria-labelledby="${id}-h"><div class="wrap">
<header class="sec-head">${label(n, tag)}<h2 id="${id}-h" data-reveal>${h}</h2>${intro ? `<p data-reveal${id === 'problem' ? ' data-problem-intro' : ''}>${intro}</p>` : ''}</header>
<div class="sec-body">${inner}</div>${end ? `
<div class="au-end" data-reveal>${end}</div>` : ''}
</div></section>`;
// Story: each chapter closes with a bridge line into the next; optional secondary links (expand paths, tracked).
const bridge = (k, extra = '') => `${extra}${A.bridge[k] ? `<p class="au-bridge">${esc(A.bridge[k])}</p>` : ''}`;
const xlink = (href, l) => `<a class="au-x" href="${href}" data-track="expand_click" data-target="${href}">${esc(l)}${arrow}</a>`;
const expLink = (where) => `<a class="btn au-exp" href="${A.experience.href}" data-track="experience_click" data-target="${where}"><span>${esc(A.experience.l)}</span></a>`;
const auCta = (where, extra = '') => btn(AU_CTA, `<span data-cta-l>${esc(A.cta)}</span>`, 'primary', ` data-cta="${where}"${extra}`);
const ticks = (list, cls = 'au-checks') => `<ul class="${cls}" role="list">${list.map(([h, p], i) => `<li data-reveal style="--d:${(i % 3) * 70}ms">${tick}<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('')}</ul>`;

// Message match (?g=): swaps the H1 and the sub lines before first paint; same markup as split(), so the entrance still runs.
// Variants with enabled:false are left out of the page script, so their ?g= value falls back to the default like any unknown value.
const auVariants = Object.fromEntries(Object.entries(A.variants).filter(([, v]) => v.enabled !== false).map(([k, v]) => [k, { h1: v.h1, em: v.em, sub: v.sub, subShort: v.subShort || A.subShort, results: v.results || null, problem: v.problem || '', cta: v.cta || A.cta, ticket: v.ticket || null, eyebrow: v.eyebrow || '' }]));
const auSwap = `<script>(function(){var V=${JSON.stringify(auVariants).replace(/</g, '\\u003c')},g=(new URLSearchParams(location.search).get('g')||'').toLowerCase(),v=Object.prototype.hasOwnProperty.call(V,g)?V[g]:null;
document.documentElement.dataset.variant=v?g:'default';if(!v)return;window.__auV=v;
var e=function(s){return s.replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})},w=v.h1.split(' '),h=document.getElementById('au-h1');
var n2=0,hw=w.map(function(x,i){var b=i>0&&/[.?!]$/.test(w[i-1]),j=i;if(b){n2++;while(j<w.length-1&&!/[.?!]$/.test(w[j]))j++}return(b?'<span class="s2'+(w.slice(i,j+1).join(' ').length<=24?' keep':'')+'">':'')+'<span class="w'+(i>=w.length-v.em?' em':'')+'"><span style="--i:'+i+'">'+e(x)+'</span></span>'}).join(' ');
h.innerHTML='<span class="split" aria-hidden="true">'+hw+new Array(n2+1).join('</span>')+'</span><span class="visually-hidden">'+e(v.h1)+'</span>';
document.querySelector('[data-sub]').textContent=v.sub;document.querySelector('[data-sub-short]').textContent=v.subShort;
[].forEach.call(document.querySelectorAll('[data-cta-l]'),function(x){x.textContent=v.cta});
if(v.eyebrow)document.querySelector('[data-eyebrow]').textContent=v.eyebrow;window.__auVariant=g;
var t=v.ticket,k=document.querySelector('[data-ticket]');if(t&&k){k.querySelector('.au-tk-name').textContent=t.name;[].forEach.call(k.querySelectorAll('.au-tk-steps li'),function(li,i){var r=t.steps[i];if(!r)return;li.querySelector('.au-tk-l').firstChild.textContent=r[1];var kk=li.querySelector('.au-tk-k');kk.textContent=r[2];kk.setAttribute('data-k',r[2]);li.querySelector('.au-tk-t').textContent=r[0]})}})()</script>`;

// Hero media: rendered loops only (owner ruling 3 Dec 2026: no footage or stills from calls). Per media key two image sets:
// "poster" = the loop's first frame (640/960/1280, shown until the loop plays, so there is no jump) and "still" = the full
// resolution render (640/960/1440, shown with reduced motion, Save-Data, no JS or blocked autoplay, with the ticket complete).
// The head script picks the key from ?g= (live variants only), sets <html data-media data-still> and preloads the one image
// set that will paint (fetchpriority high); the inline script after the <video> fills the <picture> and the sources before paint.
const auMedia = Object.fromEntries(Object.entries(A.variants).filter(([, v]) => v.enabled !== false && v.media).map(([k, v]) => [k, v.media]));
for (const m of Object.values(auMedia)) if (!A.media[m]) throw new Error(`automation: unknown media "${m}"`);
const AU_SIZES = '(min-width: 64rem) 56vw, 100vw';
const AU_SETS = { poster: [640, 960, 1280], still: [640, 960, 1440] };
for (const k of Object.keys(A.media)) for (const [set, ws] of Object.entries(AU_SETS)) for (const f of [...ws.map((w) => `${w}.webp`), `${ws[2]}.jpg`]) if (!existsSync(join(SRC, 'static', 'img', `automation-hero-${k}-${set}-${f}`))) throw new Error(`automation: missing /img/automation-hero-${k}-${set}-${f}`);
for (const k of Object.keys(A.media)) for (const x of ['mp4', 'webm']) if (!existsSync(join(SRC, 'static', 'video', `automation-hero-${k}.${x}`))) throw new Error(`automation: missing /video/automation-hero-${k}.${x}`);
const auHeadMedia = `<script>(function(){var M=${JSON.stringify(auMedia)},Z=${JSON.stringify(AU_SETS)},g=(new URLSearchParams(location.search).get('g')||'').toLowerCase(),k=Object.prototype.hasOwnProperty.call(M,g)?M[g]:'default',c=navigator.connection,st=matchMedia('(prefers-reduced-motion: reduce)').matches||!!(c&&c.saveData),s=st?'still':'poster',b='/img/automation-hero-'+k+'-'+s+'-',l=document.createElement('link'),r=document.documentElement;r.dataset.media=k;r.dataset.still=st?'1':'0';l.rel='preload';l.as='image';l.type='image/webp';l.setAttribute('imagesrcset',Z[s].map(function(w){return b+w+'.webp '+w+'w'}).join(', '));l.setAttribute('imagesizes','${AU_SIZES}');l.setAttribute('fetchpriority','high');document.head.appendChild(l)})()</script>`;
const auSync = Object.fromEntries(Object.entries(A.media).map(([k, m]) => [k, { sync: m.sync, alt: m.alt }]));
const tk = A.ticket;
// The render's ground to the page ink (round 23): a per-channel transfer curve. Input at or under 27% of full scale lands
// exactly on the page ink (#070B12), above it an ease-out ramp rises to white, so the feathered edge fades ink into ink
// (no navy haze, no dark hole) while the paper and the orange flare keep their light.
const auInk = (() => { const N = 50; const ch = (f, t) => Array.from({ length: N + 1 }, (_, i) => { const x = i / N; const u = Math.max(0, (x - t) / (1 - t)); return +(f + (1 - f) * (1 - (1 - u) ** 1.5)).toFixed(4); }).join(' ');
  const flt = (id, t) => `<filter id="${id}" color-interpolation-filters="sRGB"><feColorMatrix type="saturate" values=".6"/><feComponentTransfer><feFuncR type="table" tableValues="${ch(7.5 / 255, t)}"/><feFuncG type="table" tableValues="${ch(11.5 / 255, t)}"/><feFuncB type="table" tableValues="${ch(18.5 / 255, t)}"/></feComponentTransfer></filter>`;
  // the 3D-printer render keeps a lower knee (14%): its printed part is dark grey and would sink into the ink at 27%
  return `<svg class="au-fx" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute;width:0;height:0;overflow:hidden">${flt('au-ink', 0.27)}${flt('au-ink-d', 0.14)}</svg>`; })();
const auStill = (k) => ({ srcset: AU_SETS.still.map((w) => `/img/automation-hero-${k}-still-${w}.webp ${w}w`).join(', '), src: `/img/automation-hero-${k}-still-1440.jpg` });
const auHero = `<section class="hero au-hero" aria-labelledby="au-h1"><div class="wrap au-hero-grid">
<div class="au-hero-copy">
<p class="au-eyebrow mono hero-fade" style="--d:.05s"><span class="lamp"></span><span data-eyebrow>${esc(A.eyebrow)}</span></p>
<h1 id="au-h1">${split(A.h1, A.em)}</h1>
<p class="lede au-sub hero-fade" style="--d:.5s" data-sub>${esc(A.sub)}</p>
<p class="lede au-sub-short hero-fade" style="--d:.5s" data-sub-short>${esc(A.subShort)}</p>
<div class="ctas hero-fade" style="--d:.62s">${auCta('hero')}<a class="ulink au-cond-link" href="#conditions">Conditions of the free fix</a></div>
<ul class="au-micro hero-fade" style="--d:.74s" role="list">${A.micro.map((m) => `<li>${tick}${esc(m)}</li>`).join('')}</ul>
<p class="au-by hero-fade" style="--d:.8s"><img src="/img/automation-avatar-400.jpg" srcset="/img/automation-avatar-96.webp 1x, /img/automation-avatar-192.webp 2x" width="44" height="44" alt="" decoding="async"><span><strong>${esc(A.byline[0])}</strong>, ${esc(A.byline[1])}</span></p>
</div>
<figure class="au-plate hero-fade" style="--d:.2s" data-sync='${JSON.stringify(auSync).replace(/'/g, '&#39;')}' data-sets='${JSON.stringify(AU_SETS)}'>
${auInk}
<div class="au-media">
<picture class="au-pic"><source type="image/webp" sizes="${AU_SIZES}"><img class="au-img" width="1280" height="720" alt="" decoding="async" fetchpriority="high"></picture>
<video class="au-video" width="1280" height="720" muted loop playsinline autoplay preload="none" aria-hidden="true" tabindex="-1">
<source data-ext="webm" type="video/webm">
<source data-ext="mp4" type="video/mp4">
</video>
<script>(function(m){var r=document.documentElement,k=r.dataset.media||'default',P=m.parentNode,S=JSON.parse(P.dataset.sync),Z=JSON.parse(P.dataset.sets),i=m.querySelector('.au-img'),so=m.querySelector('source'),v=m.querySelector('video');
window.__auSet=function(s){var b='/img/automation-hero-'+k+'-'+s+'-';so.srcset=Z[s].map(function(w){return b+w+'.webp '+w+'w'}).join(', ');i.sizes=so.sizes;i.src=b+Z[s][2]+'.jpg';if(s==='still')m.classList.add('is-still')};
if(S[k])i.alt=S[k].alt;if(r.dataset.still==='1'){window.__auSet('still');v.removeAttribute('autoplay');return}window.__auSet('poster');
[].forEach.call(v.querySelectorAll('source'),function(x){x.src='/video/automation-hero-'+k+'.'+x.dataset.ext});v.preload='auto';v.load()})(document.currentScript.parentNode)</script>
<noscript><img class="au-img au-img-ns" src="${auStill('default').src}" srcset="${auStill('default').srcset}" sizes="${AU_SIZES}" width="1280" height="720" alt="${esc(A.media.default.alt)}"></noscript>
</div>
<div class="au-ticket" data-ticket>
<p class="au-tk-top mono"><span>Example run</span><span>${esc(tk.id)}</span></p>
<p class="au-tk-name">${esc(tk.name)}</p>
<ol class="au-tk-steps" role="list">${tk.steps.map(([t, l, k], i) => `<li class="is-done${/sign-off|approval/i.test(k) ? ' is-gate' : ''}" style="--i:${i}"><span class="au-tk-dot" aria-hidden="true"></span><span class="au-tk-l">${esc(l)}<span class="au-tk-k mono" data-k="${esc(k)}">${esc(k)}</span></span><span class="au-tk-t mono">${esc(t)}</span></li>`).join('')}</ol>
<p class="au-tk-foot mono"><span class="au-tk-state" data-tk-state>Logged, 4 of 4</span><span>Cost in writing</span></p>
<button class="au-pause" type="button" aria-pressed="false" hidden><span class="visually-hidden">Pause motion</span><svg class="au-pz au-pz-pause" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5 3.5v9M11 3.5v9" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="square"/></svg><svg class="au-pz au-pz-play" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M5.5 3.5l7 4.5-7 4.5z" fill="currentColor"/></svg></button>
</div>
<figcaption class="visually-hidden">Rendered illustration</figcaption>
</figure>
</div></section>
${auSwap}`;

// 01 Problem: where the hours go, before and after
const auRow = (b) => `<li class="au-row" data-reveal>
<div class="au-row-h"><span class="au-no mono">${esc(b.no)}</span><h3>${esc(b.h)}</h3></div>
<div class="au-ba"><p class="au-before"><span class="mono">Before</span>${esc(b.before)}</p><span class="au-to" aria-hidden="true">${arrow}</span><p class="au-after"><span class="mono">After</span>${esc(b.after)}</p></div>
<p class="au-row-proof">${tick}<span>${esc(b.proof)}</span></p>
</li>`;
// Phones: long lists fold after the first items (details open in the markup, closed before paint below 48rem)
const MCLOSE = `<script>(function(){if(matchMedia('(max-width: 47.99rem)').matches)[].forEach.call(document.querySelectorAll('details[data-m-close]'),function(d){d.open=false})})()</script>`;
const fold = (key, label, inner) => `<details class="au-more au-fold" data-key="${key}" data-m-close open><summary>${esc(label)}</summary>${inner}</details>`;
const auReg = `<ol class="au-reg" role="list">${A.blocks.slice(0, 3).map(auRow).join('')}</ol>${A.blocks.length > 3 ? fold('problem-rows', `${A.blocks.length - 3} more examples`, `<ol class="au-reg" role="list">${A.blocks.slice(3).map(auRow).join('')}</ol>`) : ''}${MCLOSE}`;

// 02 Calculator: sliders for the thumb, steppers and number fields for precision
const nIn = ({ id, lab, min, max, step, val, unit, less, more, extra = '' }) => `<div class="au-in" data-in="${id}">
<div class="au-in-top"><label for="${id}-n" id="${id}-l">${lab}</label></div>
<div class="au-step"><button class="au-sb" type="button" data-for="${id}" data-dir="-1" aria-label="${less}">${minus}</button><span class="au-nf"><input class="num" type="number" id="${id}-n" name="${id}-n" inputmode="numeric" min="${min}" max="${max}" step="${step}" value="${val}"><span class="au-unit">${unit}</span></span><button class="au-sb" type="button" data-for="${id}" data-dir="1" aria-label="${more}">${plus}</button>${extra}</div>
<input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" aria-labelledby="${id}-l">
</div>`;
const h0 = 3 * 4 * A.calc.weeks * 0.5;
const auCalc = `<div class="au-calc" data-calc data-weeks="${A.calc.weeks}">
<div class="au-calc-in">
${nIn({ id: 'c-people', lab: 'People who do the task', min: 1, max: 40, step: 1, val: 3, unit: 'people', less: 'One person fewer', more: 'One person more' })}
${nIn({ id: 'c-hours', lab: 'Hours each of them spends on it, per week', min: 1, max: 20, step: 1, val: 4, unit: 'hours a week', less: 'One hour less', more: 'One hour more' })}
${nIn({ id: 'c-rate', lab: 'Hourly cost, wages and overheads', min: 15, max: 150, step: 5, val: 35, unit: 'an hour', less: 'Five less an hour', more: 'Five more an hour', extra: '<label class="visually-hidden" for="c-cur">Currency</label><select id="c-cur" name="c-cur"><option value="EUR">EUR</option><option value="GBP">GBP</option><option value="USD">USD</option></select>' })}
${nIn({ id: 'c-share', lab: 'Share of that time that gets automated', min: 10, max: 90, step: 10, val: 50, unit: '%', less: 'Ten points less', more: 'Ten points more' })}
</div>
<div class="au-calc-out"><div class="au-calc-sticky">
<p class="mono au-calc-k">Back per year</p>
<p class="au-calc-fig"><span class="num" data-out="hours">${h0.toLocaleString('en-GB')}</span><span class="au-calc-u">hours</span></p>
<p class="au-calc-fig is-money"><span class="num" data-out="money">EUR ${(h0 * 35).toLocaleString('en-GB')}</span><span class="au-calc-u">of staff time</span></p>
<p class="visually-hidden" aria-live="polite" data-out="sr"></p>
<div class="au-assume"><p class="mono">Assumptions, printed</p><ul role="list"><li>${A.calc.weeks} working weeks a year</li><li data-out="share-l">50% of the task time automated, as set above</li><li>Hourly cost as entered, wages plus overheads</li><li>Running cost and build time not deducted</li></ul></div>
${auCta('calculator', ' data-estimate')}
</div></div>
</div>`;

// Turning point: how the factory got to about 80% automated, and what it taught (20x line: [CONFIRM basis with Adrian])
const L = A.lean;
const auLean = `<div class="au-turn">
<p class="au-turn-fig" data-reveal><span class="num"${count(L.fig[0])}>${esc(L.fig[0])}</span><span class="au-turn-l">${esc(L.fig[1])}</span></p>
<p class="au-claim" data-reveal><span class="mono au-claim-k">At the factory</span>${esc(L.claim20x)}</p>
</div>
<h3 class="au-sub-h" data-reveal>${esc(L.lessons)}</h3>
<ol class="au-points" role="list">${L.points.map(([h, p], i) => `<li data-reveal style="--d:${i * 80}ms"><span class="mono">${pad(i + 1)}</span><h3>${esc(h)}</h3><p>${esc(p)}</p></li>`).join('')}</ol>`;

// 01 Results: the track record band. Groups render in the default order; a ?g= variant reorders them before paint.
const RS = A.results;
for (const v of Object.values(A.variants)) for (const k of v.results || []) if (!RS.groups.some((g) => g.key === k)) throw new Error(`automation variant: unknown results group "${k}"`);
const auCount = (f) => (/\d(st|nd|rd|th)\b|\b(days?|years?)\b/.test(f) ? '' : count(f));
const sysRow = (x) => `<li><span class="fig num"${auCount(x.fig)}>${esc(x.fig)}</span><span class="au-res-l">${esc(x.l)}</span>${x.link ? xlink(x.link.href, x.link.l) : '<span></span>'}</li>`;
const more = (g) => (g.more ? `<details class="au-more"><summary>${g.more.length} more facts</summary><ul role="list">${g.more.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></details>` : '');
const resGroup = (g) => `<article class="au-res-g" data-key="${g.key}" data-reveal>
<header class="au-res-h"><p class="mono">${esc(g.tag)}</p><h3>${esc(g.h)}</h3></header>
<div class="au-res-b">${g.figs ? `<ul class="au-res-figs" role="list">${g.figs.map(([f, l]) => `<li><span class="fig num"${auCount(f)}>${esc(f)}</span><span class="au-res-l">${esc(l)}</span></li>`).join('')}</ul>` : ''}${g.items ? `<ul class="au-res-sys" role="list">${g.items.slice(0, 3).map(sysRow).join('')}</ul>${g.items.length > 3 ? fold(`${g.key}-rows`, `${g.items.length - 3} more client systems`, `<ul class="au-res-sys" role="list">${g.items.slice(3).map(sysRow).join('')}</ul>`) + MCLOSE : ''}` : ''}
<div class="au-res-foot"><p class="au-src">${tick}<span>${esc(g.src)}</span></p>${more(g)}${g.link ? xlink(g.link.href, g.link.l) : ''}</div></div>
</article>`;
const auResults = `<div class="au-res" data-results>${RS.groups.map(resGroup).join('')}</div>
<div class="au-res-rec" data-reveal><dl class="au-creds">${RS.creds.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
<blockquote class="au-press"><p>${esc(RS.press.text)}</p><footer class="mono">${esc(RS.press.who)}</footer></blockquote></div>
<script>(function(v){if(!v||!v.results)return;var l=document.querySelector('[data-results]'),n={};[].forEach.call(l.children,function(e){n[e.dataset.key]=e});v.results.forEach(function(k){if(n[k])l.appendChild(n[k])})})(window.__auV)</script>`;

// Why it is safe: the three rules and the run log, then the data rules
const auSafety = `<div class="au-audit">${ticks(A.safety.items)}
<figure class="au-log" data-reveal><figcaption class="mono"><span>Example run log</span><span>${esc(tk.id)}, ${esc(tk.name.toLowerCase())}</span></figcaption>
<ol role="list">${A.log.map(([t, k, l], i) => `<li class="is-${k}" style="--i:${i}"><span class="mono au-log-t">${t}</span><span class="mono au-log-k">${k}</span><span class="au-log-l">${esc(l)}</span></li>`).join('')}</ol></figure>
</div>
<div class="au-data" id="data"><h3 class="au-sub-h" data-reveal>${esc(A.data.h)}</h3>
<dl class="au-kv">${A.data.items.slice(0, 3).map(([k, v], i) => `<div data-reveal style="--d:${(i % 2) * 60}ms"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>${A.data.items.length > 3 ? fold('data-rows', `${A.data.items.length - 3} more data rules`, `<dl class="au-kv">${A.data.items.slice(3).map(([k, v], i) => `<div data-reveal style="--d:${(i % 2) * 60}ms"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>`) : ''}${MCLOSE}</div>`;

// Why Adrian: the founder, six reasons with one proof each, verbatim client reviews, and the experience path
const RC = A.recognition, O = A.operator, W = A.why;
const qOf = (id) => { const q = testimonials.find((t) => t.id === id); if (!q) throw new Error(`automation: unknown testimonial "${id}"`); return q; };
const FOUNDER = [480, 800, 1200];
const auWhy = `<div class="au-op">
<figure class="au-op-fig" data-reveal><div class="frame"><picture><source type="image/webp" srcset="${FOUNDER.map((w) => `/img/automation-founder-${w}.webp ${w}w`).join(', ')}" sizes="(min-width: 64rem) 30vw, (min-width: 48rem) 34vw, 92vw"><img src="/img/automation-founder-1200.jpg" width="1200" height="1490" alt="${esc(O.img.alt)}" loading="lazy" decoding="async"></picture><span class="crop k-tl" aria-hidden="true"></span><span class="crop k-tr" aria-hidden="true"></span><span class="crop k-bl" aria-hidden="true"></span><span class="crop k-br" aria-hidden="true"></span></div><figcaption class="mono"><span>${esc(O.img.caption)}</span></figcaption></figure>
<div class="au-op-copy"><p class="au-op-lead" data-reveal>${esc(O.lead)}</p><p class="au-op-bio" data-reveal>${esc(O.bio)}</p><p class="au-op-act" data-reveal>${expLink('why')}</p></div>
</div>
<ol class="au-why" role="list">${W.reasons.map(([h, p, pr], i) => `<li data-reveal style="--d:${(i % 3) * 70}ms"><span class="mono">${pad(i + 1)}</span><h3>${esc(h)}</h3><p>${esc(p)}</p><p class="au-why-pr">${tick}<span>${esc(pr)}</span></p></li>`).join('')}</ol>
<h3 class="au-sub-h" data-reveal>${esc(RC.h)}</h3>
<ul class="au-quotes" role="list">${RC.quotes.map(([id, who], i) => { const q = qOf(id); return `<li id="q-${id}" data-reveal style="--d:${i * 80}ms"><figure><p class="au-q-top mono"><span>Upwork review</span><span class="qc-stars" aria-label="${q.stars} out of 5 stars">${STAR.repeat(q.stars)}</span></p><blockquote><p>${qText(q.text)}</p></blockquote><figcaption>${esc(who)}</figcaption></figure></li>`; }).join('')}</ul>`;

// How it works: three steps
const auSteps = `<ol class="au-steps" role="list">${A.steps.map((x, i) => `<li data-reveal style="--d:${i * 90}ms"><p class="au-step-n mono"><span>Step ${pad(i + 1)}</span><span>${esc(x.k)}</span></p><h3>${esc(x.h)}</h3><p>${esc(x.p)}</p></li>`).join('')}</ol>`;

// The no-brainer: what the free fix includes, the conditions and the honest fit check
const NB = A.nobrainer;
const auNoBrainer = `<ol class="au-nb" role="list">${NB.items.map(([h, p], i) => `<li data-reveal style="--d:${(i % 3) * 70}ms">${tick}<div><h3>${esc(h)}</h3><p>${esc(p)}</p></div></li>`).join('')}</ol>
<div class="au-cond" id="conditions" data-reveal><h3 class="au-cond-h">Conditions of the free fix</h3><dl>${A.conditions.map(([k, v]) => `<div><dt class="mono">${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl></div>
<div class="au-fit">
<div class="au-fit-head" data-reveal><h3 class="au-fit-h">Some tasks should not be automated</h3><p>The audit names them, before anything is built.</p></div>
<div class="au-fit-col is-good" data-reveal><p class="mono">Worth automating</p><ul role="list">${A.fit.good.map((x) => `<li>${tick}<span>${esc(x)}</span></li>`).join('')}</ul></div>
<div class="au-fit-col is-not" data-reveal><p class="mono">Not worth it, or not yet</p><ul role="list">${A.fit.not.map((x) => `<li>${cross}<span>${esc(x)}</span></li>`).join('')}</ul></div>
</div>`;

// What it costs to run: the optional care plan and the monthly bill (figures pending until verified)
const C = A.cost;
const pending = (key) => `<span class="au-pending mono" title="${key}">Figure pending</span>`;
const costPending = [...C.rows, C.total].filter((r) => r.value == null).map((r) => r.key);
if (costPending.length) console.warn(`automation: running-cost figures pending (${costPending.join(', ')}); the page shows "Figure pending" until they are set in content.mjs`);
const auAfter = `<div class="au-bom-wrap" data-reveal><table class="au-bom">
<caption class="mono">Running cost, one automated task</caption>
<thead><tr><th scope="col">Line</th><th scope="col">What it covers</th><th scope="col">Cost</th></tr></thead>
<tbody>${C.rows.map((c) => `<tr><th scope="row">${esc(c.item)}</th><td data-l="Covers"><span>${esc(c.role)}</span></td><td data-l="Cost" class="au-bom-p">${c.value == null ? pending(c.key) : esc(c.value)}</td></tr>`).join('')}</tbody>
<tfoot><tr><th scope="row">Total</th><td colspan="2"><span class="au-bom-total num">${C.total.value == null ? pending(C.total.key) : esc(C.total.value)}</span><span class="au-bom-tl">${esc(C.total.l)}</span>${C.total.src ? `<small class="au-cost-src mono">${esc(C.total.src)}</small>` : ''}</td></tr></tfoot>
</table></div>
<p class="au-note" data-reveal>${esc(C.note)}</p>`;

const auFaq = `<div class="faq">${A.faq.map((f) => `<details data-reveal><summary>${esc(f.q)}</summary><p>${esc(f.a)}${f.link ? ` <a class="ulink" href="${f.link.href}" rel="noopener">${esc(f.link.l)}</a>` : ''}</p></details>`).join('')}</div>`;

// Ad attribution: captured from the landing URL, held in memory (sessionStorage only after Accept), written into these hidden fields
// (research 23 s.4). consent_* carry the visitor's Consent Mode choice at submit time.
const AU_ATTR = ['gclid', 'gbraid', 'wbraid', 'g', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'cid', 'agid', 'kw', 'mt', 'dev', 'net', 'cur', 'landing_ts', 'consent_ad_user_data', 'consent_ad_personalization'];
// Consent banner: a compact bottom sheet, Accept and Reject at equal weight. Hidden until the script finds no stored choice.
const CS = A.consent;
const auConsent = `<section class="au-consent" role="region" aria-labelledby="au-consent-h" data-consent hidden>
<div class="au-consent-in"><div class="au-consent-t"><h2 class="au-consent-h" id="au-consent-h">${esc(CS.h)}</h2><p class="au-consent-p">${esc(CS.p)}%%AU_PRIVACY_BANNER%%</p><p class="au-consent-s">${esc(CS.bar)}%%AU_PRIVACY_BAR%%</p></div>
<div class="au-consent-b"><button class="btn btn-ghost au-consent-btn" type="button" data-consent-choice="denied"><span>${esc(CS.reject)}</span></button><button class="btn btn-ghost au-consent-btn" type="button" data-consent-choice="granted"><span>${esc(CS.accept)}</span></button></div></div>
</section>`;

// 13 Book: the qualifying form, then the calendar slot
const F = A.form;
const fld = (id, lab, input, hint = '') => `<div class="au-f"><label for="${id}">${lab}</label>${hint ? `<p class="au-hint" id="${id}-hint">${hint}</p>` : ''}${input}<p class="au-err" id="${id}-err" hidden></p></div>`;
const auForm = `<section class="sec au-book" id="book" aria-labelledby="book-h"><div class="wrap au-book-grid">
<header class="au-book-head">${label('10', 'Book')}<h2 id="book-h" class="cta-h" data-reveal>${esc(F.h)}</h2><p class="cta-p" data-reveal>${esc(F.p)}</p>
<ol class="au-next" role="list"><li><span class="mono">01</span><span>Send the form</span><span class="au-next-ok"><svg class="tick" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Done</span></li><li data-next-step><span class="mono">02</span><span>Pick a time for the 30-minute call</span><span class="au-next-now">Now</span></li><li><span class="mono">03</span><span>One task picked, then built free</span></li></ol>
<p class="au-book-cond">${tick}<span>No commitment. One free fix per company. <a class="ulink" href="#conditions">Conditions</a>. <button class="au-consent-open" type="button" data-consent-open>${esc(A.consent.reopen)}</button></span></p></header>
<div class="au-form-wrap">
<form class="au-form" id="au-form" novalidate data-endpoint="${esc(A.formEndpoint)}" data-mail="${esc(site.email)}" aria-describedby="au-form-note">
${fld('f-name', 'Name', '<input id="f-name" name="name" type="text" autocomplete="name" autocapitalize="words" enterkeyhint="next" required maxlength="80" aria-describedby="f-name-err">')}
${fld('f-email', 'Work email', '<input id="f-email" name="email" type="email" inputmode="email" autocomplete="email" autocapitalize="off" spellcheck="false" enterkeyhint="next" required maxlength="120" aria-describedby="f-email-hint f-email-err">', 'The address on your company domain')}
${fld('f-site', 'Company website', '<input id="f-site" name="site" type="url" inputmode="url" autocomplete="url" autocapitalize="off" spellcheck="false" enterkeyhint="next" required maxlength="120" placeholder="company.com" aria-describedby="f-site-err">')}
<fieldset class="au-f au-team"><legend>Team size</legend><div class="au-chips">${F.team.map((t, i) => `<label class="au-chip"><input type="radio" name="team" value="${esc(t)}" required${i === 0 ? ' aria-describedby="f-team-err"' : ''}><span>${esc(t)}</span></label>`).join('')}</div><p class="au-err" id="f-team-err" hidden></p></fieldset>
${fld('f-task', 'The one task that costs the most time', '<textarea id="f-task" name="task" rows="4" required minlength="12" maxlength="600" enterkeyhint="done" placeholder="Retyping won quotes into Xero, about 5 hours a week…" aria-describedby="f-task-hint f-task-err"></textarea>', 'What it is, and roughly how long it takes each week')}
<input type="hidden" name="estimate" value=""><input type="hidden" name="variant" value="default">${AU_ATTR.map((n) => `<input type="hidden" name="${n}" value="">`).join('')}
<div class="au-hp" aria-hidden="true"><label for="f-fax">Fax</label><input id="f-fax" name="fax" type="text" tabindex="-1" autocomplete="off"></div>
<button class="btn btn-primary au-submit" type="submit"><span>${esc(A.cta)}</span>${arrow}</button>
<p class="au-form-note" id="au-form-note">${esc(F.privacy)}%%AU_PRIVACY_FORM%%</p>
<p class="au-status" role="status" aria-live="polite"></p>
</form>
<div class="au-done" hidden tabindex="-1">
<p class="au-done-top"><a class="au-done-home" href="/" aria-label="${esc(site.name)}, home">${MARK}<span class="mono">${esc(site.name)}</span></a></p>
<p class="mono au-done-k"><span class="lamp"></span>Form sent</p>
<h3 class="au-done-h">${esc(F.done.h)}</h3>
<p class="au-done-p" data-done-msg>${F.done.p.replace(/^(.+?[.?!]) (.+)$/, (m, a, b) => `${esc(a)} <span class="au-done-s2">${esc(b)}</span>`)}</p>
<p class="au-done-act">${btn(site.bookingUrl, `${esc(F.done.book)}<span class="visually-hidden"> (opens in a new tab)</span>`, 'primary', ' target="_blank" rel="noopener" data-book-link')}</p>
<p class="au-done-alt">${esc(F.done.alt)}</p>
</div>
</div>
</div></section>`;

pages.push({
  path: '/automation/', title: A.title, description: A.description,
  landing: { href: AU_CTA, cta: A.cta, short: 'Free audit', links: [[A.experience.href, A.experience.short, 'experience_click']], foot: [[A.experience.href, 'Full experience', 'experience_click'], ['/privacy/', 'Privacy notice']] },
  css: `/assets/automation.css?v=${V.auCss}`, js: `/assets/js/automation.js?v=${V.auJs}`,
  // Consent Mode v2 Basic: everything denied by default, before any tag. No tag is loaded (automation.tags is empty);
  // trackConversion() only pushes to dataLayer, and only after consent is granted. A stored choice is re-applied here.
  head: `${auHeadMedia}
<link rel="preload" href="/assets/fonts/instrument-sans.woff2" as="font" type="font/woff2" crossorigin>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied',wait_for_update:500});
window.acTags=${JSON.stringify(A.tags)};
window.acConsent={get:function(){try{return localStorage.getItem('ac-consent')}catch(e){return null}},granted:function(){return window.acConsent.get()==='granted'}};
(function(c){if(c==='granted'||c==='denied'){var v=c;gtag('consent','update',{ad_storage:v,ad_user_data:v,ad_personalization:v,analytics_storage:v})}})(window.acConsent.get());
window.trackConversion=function(name,params){if(!(window.auConsent?window.auConsent.granted():window.acConsent.granted()))return false;window.dataLayer.push({event:'ac_conversion',conversion:name,params:params||{}});return true};</script>
`,
  jsonld: [
    { '@context': 'https://schema.org', '@type': 'Service', name: 'The free fix: one task automated free', serviceType: 'Business process automation for small and mid-size businesses', areaServed: [{ '@type': 'Country', name: 'Ireland' }, { '@type': 'Country', name: 'United Kingdom' }], description: A.description, provider: { '@type': 'Person', '@id': abs('/#person'), name: site.name, url: abs('/') }, audience: { '@type': 'BusinessAudience', audienceType: 'Owner-led businesses with 5 to 80 staff' }, url: abs('/automation/') },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: A.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) },
  ],
  body: auText(`${auHero}
${auSec({ id: 'proof', n: '01', tag: 'Results', h: esc(RS.h), intro: esc(RS.intro), inner: auResults, cls: 'au-results', end: bridge('results', `<p class="au-end-act">${expLink('results')}</p>`) })}
${auSec({ id: 'problem', n: '02', tag: 'The problem', h: esc(A.problem.h), intro: esc(A.problem.intro), inner: `<script>(function(v){var e=document.querySelector('[data-problem-intro]');if(v&&v.problem&&e)e.textContent=v.problem})(window.__auV)</script>${auReg}<div class="au-calc-wrap" id="calc"><h3 class="au-sub-h" id="calc-h" data-reveal>${esc(A.calc.h)}</h3><p class="au-sub-p" data-reveal>${esc(A.calc.intro)}</p>${auCalc}</div>`, end: bridge('problem') })}
${auSec({ id: 'lean', n: '03', tag: 'The turning point', h: esc(A.lean.h), intro: esc(A.lean.p), inner: auLean, end: bridge('lean', `<p class="au-end-act">${xlink('/press/', 'Read the press on the factory')}</p>`) })}
${auSec({ id: 'fix', n: '04', tag: 'How it works', h: 'How the free fix works', intro: 'Three steps, in this order. Nothing to pay for, and no commitment at any point.', inner: auSteps, end: bridge('fix', `<p class="au-end-act"><a class="au-x" href="#book" data-cta="fix-text">Book the free audit${arrow}</a></p>`) })}
${auSec({ id: 'safety', n: '05', tag: 'Why it is safe', h: esc(A.safety.h), intro: esc(A.safety.intro), inner: auSafety, end: bridge('safety', `<p class="au-end-act">${xlink('/work/eu-crowdfunding-licence-asf-authorisation/', 'Read the licence case study')}</p>`) })}
${auSec({ id: 'operator', n: '06', tag: 'Why Adrian', h: esc(W.h), intro: esc(W.intro), inner: auWhy, end: bridge('why') })}
${auSec({ id: 'after', n: '07', tag: 'What it costs to run', h: esc(C.h), intro: esc(A.after.intro), inner: auAfter, end: bridge('after') })}
${auSec({ id: 'nobrainer', n: '08', tag: 'The free fix', h: esc(NB.h), intro: esc(NB.intro), inner: auNoBrainer, end: `<p class="au-end-act">${auCta('nobrainer')}</p>` })}
${auSec({ id: 'faq', n: '09', tag: 'FAQ', h: 'Questions before booking', intro: 'Anything not answered here is answered on the call. <a class="ulink nw" href="#book">Book the free audit</a>', inner: auFaq })}
${auForm}
${auConsent}
<div class="au-sticky" aria-hidden="true" hidden><span class="au-sticky-l">A free 30-minute audit, then one task built free</span><a class="btn btn-primary" href="${AU_CTA}" tabindex="-1" data-cta="sticky"><span data-cta-l>${esc(A.cta)}</span>${arrow}</a></div>`),
});

// Privacy notice (src/analytics.mjs privacy). Neutral voice; [CONFIRM ...] items wait for Adrian. Tag rows say whether each
// third-party tag is configured in this build, so the notice never claims a tag that is not there (or hides one that is).
{
  const T = automation.tags || {};
  const tagRow = (name, who, what, on) => `<tr><th scope="row">${name}</th><td>${who}</td><td>${what}</td><td>${on ? 'Loads only after Accept' : 'Not in use yet'}</td></tr>`;
  const P = (h, id, n, inner) => sec({ id, n, tag: h, h, inner: `<div class="prose">${inner}</div>` });
  pages.push({
    path: '/privacy/', title: 'Privacy notice', description: 'What adriancapraru.com measures, what the enquiry form stores, which tags need consent, how long data is kept and how to use your rights.',
    body: `${pageHero('Privacy notice', `What this site measures, what the enquiry form keeps, and what needs your consent. Last updated ${esc(privacy.updated)}.`)}
${P('Who is responsible', 'pv-who', '01', `<p>The controller for personal data on adriancapraru.com is ${esc(privacy.controller)}. Contact for any privacy question or request: <a class="ulink" href="mailto:${site.email}">${site.email}</a>.</p>`)}
${P('Site measurement without cookies', 'pv-measure', '02', `<p>The site measures its own use with first-party measurement that runs for every visitor, with no click needed, on a Cloudflare service that works for this site only. It stores nothing on your device: no cookies, no local storage, no device identifiers; it only checks whether you have made a consent or opt-out choice on this site. It does not follow you to other sites and does not build a profile.</p>
<ul role="list"><li>Pages opened, time on a page while it is visible and in use, how far the page was scrolled and which sections were on screen.</li>
<li>Clicks: the position on the page and the kind of element clicked (for example a button), used for click maps; when the enquiry form was started or sent. Text typed into forms is never recorded here.</li>
<li>Where the visit came from: the referring website's domain, the campaign tags in the link (utm_*), the landing page version (?g=) and whether the link carried a Google Ads click id (yes or no only; the id itself is not kept from a visit).</li>
<li>Ad details written into the link by Google Ads: the campaign and ad group numbers, the search keyword, its match type, the device type and the ad network, and the campaign's currency. They describe the ad that was clicked, not the person, and show which searches bring enquiries.</li>
<li>Device type, browser, operating system, screen size, language and time zone, and page speed measures (LCP, CLS, INP).</li>
<li>Approximate location derived from the network by Cloudflare: country, region and city, with the city's coordinates. The IP address itself is not stored.</li></ul>
<p>Each page view is recorded on its own and is not linked to any other page view. Daily unique visitors are counted with a one-way hash of the IP address, the browser's user agent and a random value that changes every day and is deleted after two days, so the same person cannot be recognised from one day to the next. With Do Not Track or Global Privacy Control switched on, only a page count is recorded.</p>
<p>If you choose Accept on the consent banner, a random visit id is also kept in the browser tab's session storage (gone when the tab closes), so the pages of one visit can be seen together, and the ad details above are kept for the visit; Reject or a later change of mind removes them.</p>
<p>Purpose and legal basis: understanding how the site is used and which ads bring enquiries, a legitimate interest (Article 6(1)(f) GDPR) that is balanced by storing nothing on your device, keeping no IP address and linking nothing across days. Kept for 13 months, then deleted. To object, open any page with <a class="ulink" href="/?analytics=off">?analytics=off</a> added to the address (this one choice is remembered in the browser so the measurement stays off; <a class="ulink" href="/?analytics=on">?analytics=on</a> switches it back on), switch on Global Privacy Control, or write to the address above.</p>`)}
${P('The enquiry form', 'pv-form', '03', `<p>The form on <a class="ulink" href="/automation/">/automation/</a> sends your name, work email, company website, team size, the task you describe and, if used, the calculator estimate. It also sends the page version, the campaign tags, the Google Ads click id and the ad details (campaign, ad group, keyword, match type, device, network) from the link you arrived on, your ad-measurement choice, and the approximate country and city of the network.</p>
<p>Purpose: to reply, prepare the call you asked for and keep a record of the enquiry. Legal basis: steps taken at your request before a possible contract (Article 6(1)(b) GDPR) and a legitimate interest in following up an enquiry (Article 6(1)(f)). No newsletter, no sale or sharing of the data.</p>
<p>If you accepted ad measurement on the page, an enquiry that becomes a qualified call or a client may be reported back to Google Ads as a conversion, using the click id and a one-way (SHA-256) hashed copy of the email address. Without that consent nothing is reported.</p>
<p>Kept for up to ${privacy.leadMonths} months after the last contact, then deleted, unless the enquiry becomes a client relationship.</p>`)}
${P('Tags that need your consent', 'pv-tags', '04', `<p>These tags set cookies or similar identifiers and send data to their providers. They load only after you choose Accept on the consent banner, and the choice can be changed at any time with Cookie choices on the page. Before Accept nothing is sent to Google, Microsoft or LinkedIn, including the ad details above, and Rejecting changes nothing else on the site. Your choice itself is remembered in the browser's local storage, which is needed to respect it on the next visit.</p>
<div class="tbl-wrap"><table class="pv-tbl"><thead><tr><th scope="col">Tag</th><th scope="col">Provider</th><th scope="col">Purpose</th><th scope="col">Status in this build</th></tr></thead><tbody>
${tagRow('Google tag (Google Ads, Google Analytics 4)', 'Google Ireland Limited', 'Ad conversions and site statistics, Consent Mode v2', T.adsTagId || T.ga4Id)}
${tagRow('Microsoft Clarity', 'Microsoft Ireland Operations Limited', 'Heatmaps and session recordings', analytics.clarityId)}
${tagRow('LinkedIn Insight Tag', 'LinkedIn Ireland Unlimited Company', 'Ad conversions and audiences on LinkedIn', analytics.linkedinPartnerId)}
</tbody></table></div>
<p>These providers may process data outside the European Economic Area under the EU-US Data Privacy Framework or standard contractual clauses. Their own notices apply to what they do with it.</p>`)}
${P('Service providers', 'pv-proc', '05', `<p>GitHub (GitHub Pages) hosts the site and keeps technical access logs for security. Cloudflare runs the measurement and form service and its database. Data may be processed outside the European Economic Area under standard contractual clauses or the EU-US Data Privacy Framework.</p>`)}
${P('Your rights', 'pv-rights', '06', `<p>You can ask for access to your data, correction, deletion, restriction, a copy in a portable format, or object to processing based on legitimate interest, and you can withdraw consent at any time without affecting what happened before. Write to <a class="ulink" href="mailto:${site.email}">${site.email}</a>; requests are answered within one month. You can also complain to a data protection authority, for example ANSPDCP in Romania, the Data Protection Commission in Ireland or the ICO in the United Kingdom.</p>`)}`,
  });
}

// 404
const notFound = page({ path: '/404.html', title: 'Page not found', description: 'This page does not exist.', body: pageHero('This page does not exist', 'The link may be old. The <a class="ulink" href="/work/">case studies</a> and the <a class="ulink" href="/">home page</a> are the best places to continue.') });

// /automation links the privacy notice once a /privacy/ page exists in this build (resolved here, after every page is known).
{
  const au = pages.find((p) => p.path === '/automation/'), has = pages.some((p) => p.path === '/privacy/');
  if (au) au.body = au.body.replace('%%AU_PRIVACY_BANNER%%', has ? ' <a class="ulink" href="/privacy/">Privacy notice</a>' : '').replace('%%AU_PRIVACY_BAR%%', has ? ' <a class="ulink" href="/privacy/">Privacy notice</a>' : '').replace('%%AU_PRIVACY_FORM%%', has ? ' <a class="ulink" href="/privacy/">Privacy notice</a>' : '');
}

// ---------- Write ----------
rmSync(OUT, { recursive: true, force: true });
mkdirSync(OUT, { recursive: true });
cpSync(join(SRC, 'assets'), join(OUT, 'assets'), { recursive: true });
cpSync(join(SRC, 'static'), OUT, { recursive: true });
for (const p of pages) {
  const dir = join(OUT, p.path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, 'index.html'), page(p));
}
writeFileSync(join(OUT, '404.html'), notFound);
writeFileSync(join(OUT, '.nojekyll'), '');
// Admin PWA (src/static/admin): API address, and the tracker without comments (keeps it under 3 KB gzipped)
writeFileSync(join(OUT, 'admin', 'config.js'), `window.AC_API = ${JSON.stringify(AC_E || '')};\n`);
writeFileSync(join(OUT, 'assets', 'js', 't.js'), readFileSync(join(SRC, 'assets', 'js', 't.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/^\s+/gm, ''));

// resume.json: the source file plus case studies as projects
const outResume = { ...resume, projects: work.map((w) => ({ name: w.title, description: w.summary, url: abs(`/work/${w.slug}/`), highlights: w.results.map((r) => `${r.n} ${r.l}`), keywords: w.stack })) };
writeFileSync(join(OUT, 'resume.json'), JSON.stringify(outResume, null, 2));

writeFileSync(join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map((p) => `<url><loc>${abs(p.path)}</loc><lastmod>${UPDATED}</lastmod></url>`).join('\n')}
</urlset>
`);

writeFileSync(join(OUT, 'robots.txt'), `User-agent: *
Allow: /

Sitemap: ${abs('/sitemap.xml')}
`);

writeFileSync(join(OUT, 'llms.txt'), `# ${site.name}

> ${site.hook} ${site.identity} Director of AI & Business Automation at M.A. Whately & Co., Co-Founder & Automation Architect at Systemartis, former COO of an EU-licensed crowdfunding platform, founder of 3Descu. Based in Romania (EET), works remotely with teams in Ireland, the UK, DACH, the Nordics, Benelux and the US. Contact: ${site.email}

${resume.basics.summary}

Facts on this site come from filings, test logs, live systems or clients' written records. Clients are described by type, not name.

## Key facts
${resume.work.filter((r) => r.highlights).map((r) => `### ${r.position}, ${r.name}\n${r.highlights.map((h) => `- ${h}`).join('\n')}`).join('\n\n')}

## Certifications
${certs.map((c) => `- ${c.name}, ${c.issuer} (${c.date}${c.validUntil ? `, valid to ${c.validUntil}` : ''})${c.id ? `, ID ${c.id}` : ''}${c.url ? `: ${c.url}` : ''}`).join('\n')}

## Case studies
${work.map((w) => `- [${w.title}](${abs(`/work/${w.slug}/`)}): ${w.summary}`).join('\n')}

## Profile
- [About](${abs('/about/')}): portfolio career story, roles and education
- [CV](${abs('/cv/')}): full CV in HTML
- [resume.json](${abs('/resume.json')}): JSON Resume, the machine-readable source
- [Press](${abs('/press/')}): ten articles from October 2026
- [Automation](${abs('/automation/')}): the free fix, a free 30-minute audit and one task automated free for businesses of 5 to 80 people in Ireland and the UK
- [Partners](${abs('/partners/')}): a white-label or co-branded AI and automation division for firms that serve small and mid-size businesses
- [Contact](${abs('/contact/')})

## For partner firms (accounting practices, agencies, IT providers, consultancies)
${partners.lede}
Safeguards: ${partners.safeguards.join(' ')}
Details: ${abs('/partners/')}

## MCP server
- [adrian-capraru-mcp](https://github.com/cadi27tech/adrian-capraru-mcp): read-only MCP server with this profile, the 7 case studies, availability and contact routes. Run: npx -y github:cadi27tech/adrian-capraru-mcp
- Official MCP Registry: io.github.cadi27tech/adrian-capraru

## Writing
${resume.publications.filter((x) => x.url).map((x) => `- [${x.name}](${x.url})${x.publisher ? `, ${x.publisher}` : ''}${x.releaseDate ? `, ${x.releaseDate}` : ''}`).join('\n')}

## Elsewhere
- LinkedIn: ${site.links.linkedin}
- GitHub: ${site.links.github}
- Upwork: ${site.links.upwork}
- MCP server: io.github.cadi27tech/3descu-quote in the official MCP Registry
`);

console.log(`Built ${pages.length} pages to dist/ (cv.pdf ${HAS_PDF ? 'included' : 'MISSING, /cv.pdf will 404'})`);
