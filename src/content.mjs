// All page copy lives here. Facts follow deliverables/V3-BRIEF.md and research/09d-achievement-bank.md.
// ASCII hyphen only. Clients are anonymized labels; never add client, staff or partner names.

export const site = {
  url: 'https://adriancapraru.com',
  name: 'Adrian Capraru',
  email: 'hello@adriancapraru.com',
  bookingUrl: 'https://cal.com/adriancapraru/pre-audit',
  hook: 'Most AI projects in finance die between the demo and the audit. Adrian builds the ones that survive both.',
  identity: 'Head of AI & Automation who takes AI systems for finance and accounting from first commit to production, then runs them, with the controls a regulator and a finance director expect.',
  title: 'Head of AI & Automation. Finance AI from first commit to production.',
  description: 'Adrian Capraru, Head of AI & Automation. Founder of 3Descu, one of the largest 3D printing factories in Eastern Europe (Romania Journal): 5 to 200+ 3D printers, turnover x65 in three years, about 80% of non-physical work automated with AI. Built an Irish accountancy firm\'s AI service line from zero and led a regulated FinTech through its EU licence audit as COO.',
  links: {
    linkedin: 'https://www.linkedin.com/in/adriancapraru27',
    github: 'https://github.com/cadi27tech',
    upwork: 'https://www.upwork.com/freelancers/cadrian',
  },
};

export const mailto = (subject) => `mailto:${site.email}?subject=${encodeURIComponent(subject)}`;

// Hero evidence ledger: figure, what it is, where the number comes from.
export const proof = [
  { fig: 'x65', what: '3Descu turnover in three years at a 57% net margin: 5 to 200+ 3D printers, about 80% of non-physical work automated with AI, one of Eastern Europe\'s largest.', src: 'Public filings 2022 to 2025; Romania Journal, Oct 2026', href: '/work/3d-printing-factory-platform-mcp-server/' },
  { fig: '12K', what: 'Documents a regulated firm\'s staff search with a private AI on its own hardware: a local 30B-class model on one GPU, every answer cited, zero data leaves the building.', src: 'Firm benchmark: 90%+ correct and cited; under 1% unsupported on a 500-question held-out set; external pen test: 0 critical, 0 high', href: '/work/private-ai-search-engine-offline-rag/' },
  { fig: '10 days', what: 'An Irish accountancy firm\'s 20-module client platform, first commit to live production, inside an AI service line Adrian built from zero.', src: 'Build log, 23 Sep to 3 Oct 2026', href: '/work/accountancy-saas-live-in-10-days/' },
  { fig: 'Mar 2024', what: 'EU crowdfunding (ECSP) licence for the platform Adrian ran as COO, with him as lead on the authorisation and audit.', src: 'ASF register: Romania\'s 4th ECSP licence', href: '/work/eu-crowdfunding-licence-asf-authorisation/' },
  { fig: '32+', what: 'Countries with clients and customers, on four continents. Factory buyers in 26 of the 27 EU member states.', src: 'Order ledger and client contracts', href: '/about/' },
  { fig: '99.8%', what: 'Field accuracy of the AI bills reader inside the accountancy platform: two EU-hosted models cross-check every field, VAT numbers verified, posted to Xero for under one cent a document.', src: 'Test run: 428 of 429 fields on a 64-file synthetic corpus, Oct 2026', href: '/work/accountancy-saas-live-in-10-days/' },
  { fig: '107/107', what: 'A tour operator\'s Xero prepayment journals, drafted by arrival month for the bookkeeper to approve, matched the bookkeeper\'s own manual entries before go-live.', src: 'Comparison set against the bookkeeper\'s journals', href: '/work/xero-prepayment-journals-automation/' },
  { fig: '5 hotels', what: 'Daily revenue reporting for a hotel group, six reports a day for about 388 rooms, matched to the accounting team\'s own figures cell by cell.', src: 'Reconciliation, 27 to 29 March 2026', href: '/work/hotel-group-daily-revenue-reporting/' },
];

// Capability sheets, ordered by research/09a (asked in 2026 postings) and 09b (demand 2027-2031).
// when: 'now' = asked in today's best-paid postings, 'rising' = demand and budgets growing to 2030.
export const builds = [
  {
    icon: 'line', when: 'now',
    h: 'AI service lines, built from zero',
    p: 'An Irish chartered accountancy firm offered no AI when Adrian joined. A year later it has its own client platform, a trained team, an AI Academy, published fee packages and automation clients of its own in Ireland, the UK and the US.',
    proof: 'Client platform live in 10 days, 20 modules, fee packages published',
    keep: 'An AI practice with its own offer, team and pricing',
  },
  {
    icon: 'money', when: 'now',
    h: 'Finance automation that moves real money',
    p: 'Bills read and posted to Xero, deal-to-invoice-to-payment across three legal entities and four currencies, month-end journals matched 107 of 107 against the bookkeeper. Every write carries an approval, an audit trail and an idempotency key.',
    proof: 'About 52 invoices a month under signed approvals, live since April 2026',
    keep: 'Live workflows in your ledger, with approvals and a runbook',
  },
  {
    icon: 'doc', when: 'now',
    h: 'Document AI that reads the paperwork',
    p: 'Bills, receipts and supplier invoices read by two EU-hosted models that cross-check every field, with a third model as an optional fallback. VAT numbers are verified against VIES, entries post to Xero and SEPA payment files come out ready for the bank, so a paid capture subscription is no longer needed.',
    proof: '99.8% field accuracy (428 of 429) on a 64-file synthetic test corpus, under one cent per document',
    keep: 'A document reader you own, instead of a per-seat capture tool',
  },
  {
    icon: 'shield', when: 'rising',
    h: 'Governed autonomy, safe by design',
    p: 'Controls live in the software, not in a policy document. Agents read freely, draft for review and write to a ledger only after a human approves. EU-only AI processing enforced in code, an AML gate before any client account opens. The same discipline that took a FinTech through its EU licence audit.',
    proof: 'Romania\'s 4th ECSP crowdfunding licence, with Adrian as lead on the audit',
    keep: 'Controls a regulator or auditor can read and test',
  },
  {
    icon: 'evals', when: 'rising',
    h: 'Evals, observability and audit trails',
    p: 'Nothing ships on a good demo. Golden test sets, mutation-tested guards and regression gates decide when a release goes out, and every action leaves a logged, idempotent trail, so a retry never doubles an invoice.',
    proof: '3,000+ checks gate one platform; 120+ checkers and about 260K assertions gate another',
    keep: 'The eval suite and the logs, so quality stays measurable after handover',
  },
  {
    icon: 'lock', when: 'rising',
    h: 'Security for agents and client data',
    p: 'Hard tenant walls and nothing exposed that a job does not need. Postgres row-level security, masked PPS and IBAN numbers, CSP and HSTS, a retention purge, data processing agreements raised early and sign-in tested before anyone logs in.',
    proof: '52 of 52 sign-in tests and 5 of 5 row-level security mutation tests on a Dutch pilot design',
    keep: 'A security model backed by tests, not promises',
  },
  {
    icon: 'mcp', when: 'rising',
    h: 'Built for machine customers',
    p: 'AI assistants are starting to buy on behalf of people. Adrian shipped one of the first manufacturing MCP servers, so ChatGPT and Claude can quote real parts: 4 tools, keyless, rate-limited, prices calibrated on measured parts.',
    proof: 'Listed in the official MCP Registry, 18 Oct 2026',
    keep: 'A storefront that AI agents can read, quote and buy from',
  },
  {
    icon: 'lock', when: 'rising',
    h: 'Private AI on your own hardware',
    p: 'For data that must never leave the building: open-weight models served locally, hybrid search with a local re-ranker, and answers that must cite their source or say "not in the documents". A 30B-class mixture-of-experts model, 4-bit quantised, runs on a single 24 GB GPU with no outbound internet.',
    proof: '12K documents, 90%+ answers correct and cited, zero uncited answers on the benchmark, lookups from about 15 minutes to under 30 seconds',
    keep: 'The server, the models, the index and the benchmark, all on your premises',
  },
  {
    icon: 'data', when: 'now',
    h: 'Data foundations agents can trust',
    p: 'An agent is only as good as the records under it. Client lists rebuilt, ledgers reconciled against the books the business already trusts and duplicates made impossible, before any agent is allowed to act on them.',
    proof: '587 clients rebuilt in 3,172 writes with 0 failures; a Xero audit joined 749 invoices and surfaced 391 unbilled clients',
    keep: 'Clean, reconciled data the next system can build on',
  },
  {
    icon: 'chart', when: 'now',
    h: 'Reporting finance can sign off',
    p: 'Daily and month-end reports built from the systems a business already runs, property management, point of sale, Exact Online and Xero, and matched to the accountants\' own figures before anyone relies on them. A missing document raises an alert instead of leaving a silent gap.',
    proof: '5 of 5 hotels matched to the accounting team cell by cell; six reports a day for about 388 rooms',
    keep: 'Reports your finance team trusts, and the pipeline that builds them',
  },
  {
    icon: 'people', when: 'now',
    h: 'Adoption that sticks',
    p: 'Software changes nothing until people use it. Teams trained with live demos, an AI Academy, per-person dashboards and a daily staff brief, so the workflow changes, not just the tooling.',
    proof: 'AI for Accountants session for the full team (10+ people); Academy of 8 lessons and 48 prompts',
    keep: 'A trained team and the material to train the next hire',
  },
  {
    icon: 'key', when: 'rising',
    h: 'Built to hand over',
    p: 'Fixed scope with acceptance tests, then a handover where the client owns the code, the data and the runbooks from day one. No lock-in, no black box and nobody waiting on the builder to come back.',
    proof: 'Every engagement closes with a runbook, a deploy procedure and the full regression suite',
    keep: 'Code, data, accounts and runbooks in your name',
  },
  {
    icon: 'gear', when: 'now', wide: true,
    h: 'Operations run from 0 to 100',
    p: 'The builder has also run the operation. A factory founded with an EU start-up grant and five 3D printers, grown to 200+ 3D printers with a hired and trained team, SOPs and ISO 9001:2015 certification, selling into 26 of the 27 EU member states. Before that, COO of a regulated FinTech through its licence.',
    proof: 'x65 turnover in three years at a 57% net margin, no outside equity',
    keep: 'An operator who knows what the system has to survive on a Monday morning',
  },
];

export const method = [
  { h: 'Understand the process first', p: 'Work starts inside the team that does it: their spreadsheets, their month-end, their edge cases. The process is redesigned before anything is automated, and scope is fixed with acceptance tests.' },
  { h: 'Ship behind gates', p: 'Small releases behind evals and regression gates, a rehearsal on demo data, then a dry run on live data that changes nothing. One dry run turned 587 would-be payroll tasks into exactly 38 before a single one was created.' },
  { h: 'Hand over the keys', p: 'Code, data and accounts sit with the client from day one. Runbooks, tests and a trained team stay behind, so the system outlives the engagement.' },
];

export const principles = [
  { h: 'Numbers computed, words generated', p: 'Figures come from deterministic code; AI writes the words around them. A fee, a VAT amount or a filing deadline is never a model guess.' },
  { h: 'People approve what needs judgement', p: 'Agents act; people sign off wherever money, customers or a client ledger are involved. Drafts not postings, signed approval links, confirm-first assistant actions.' },
  { h: 'Evals and regression gates', p: 'Golden test sets, mutation-tested guards and deploy smoke tests. 3,000+ checks gate one platform; 120+ checkers and about 260K assertions gate another.' },
  { h: 'A trail an auditor can follow', p: 'Every action is logged and idempotent, so a retry never doubles an invoice. Failed jobs land in a queue a person reviews, never in silence.' },
];

// Home "Blueprint to production" drawing: the accountancy platform's bills workflow. Every figure is from the case study below.
export const pipeline = {
  h: 'Blueprint to production',
  intro: 'One workflow from the accountancy platform, drawn the way it runs: from the bill a client uploads to the entry an auditor can follow.',
  live: 'Live since 3 Oct 2026',
  steps: [
    { h: 'Bill in', p: 'A client uploads a bill or receipt to the firm\'s platform.', n: '< 1 cent', l: 'per document, about USD 0.009 per scan' },
    { h: 'AI reader', p: 'Two EU-hosted models extract every field and must agree.', n: '99.8%', l: 'field accuracy, 428 of 429 fields, on a 64-file synthetic test corpus' },
    { h: 'Checks', p: 'VAT number checked against VIES. An AML gate keeps a client account blocked until identity is verified.', n: '0', l: 'silent errors on the browser path' },
    { h: 'Human approval', p: 'The bill is drafted in Xero for review. Drafts, not postings: a person signs off.', n: 'Drafts', l: 'not postings, wherever money moves' },
    { h: 'Posted to Xero', p: 'Approved bills post to Xero; supplier payments export as SEPA pain.001 files.', n: '87/87', l: 'deploy smoke test on every deploy since 6 Oct' },
    { h: 'Audit trail', p: 'Every action is logged and idempotent, so a retry never doubles an invoice. Failed jobs land in a queue a person reviews.', n: '3,000+', l: 'automated checks green' },
  ],
};

// Press: only articles with a verified URL get a link (research/05-press-awards-proof.md).
export const press = [
  { outlet: 'Profit.ro', date: '21 Oct 2026', lang: 'RO', title: 'Fabrica pornita intr-un apartament cu 5 imprimante de un tanar intors acasa a ajuns la afaceri de circa 1 milion lei', gloss: 'The original founder story: a factory started in an apartment with five 3D printers, now near RON 1 million in turnover.', url: 'https://www.profit.ro/povesti-cu-profit/foto-fabrica-pornita-intr-un-apartament-cu-5-imprimante-de-un-tanar-intors-acasa-a-ajuns-la-afaceri-de-circa-1-milion-lei-toata-lumea-se-astepta-sa-plec-22863423' },
  { outlet: 'Observator News', date: '21 Oct 2026', lang: 'RO', title: 'Afacerea pornita de la zero de un tanar din Gorj, intr-un apartament, a ajuns la aproape un milion de lei', gloss: 'National economic desk (Antena 1) on the business built from zero in Gorj.', url: 'https://observatornews.ro/economic/afacerea-pornita-de-la-zero-de-un-tanar-din-gorj-intrun-apartament-a-ajuns-la-aproape-un-milion-de-lei-669802.html' },
  { outlet: 'Click!', date: '21 Oct 2026', lang: 'RO', title: 'De la un apartament din Gorj, la o afacere de aproape un milion de lei', gloss: 'National coverage of the same story.', url: 'https://click.ro/actualitate/national/de-la-un-apartament-din-gorj-la-o-afacere-de-2565445.html' },
  { outlet: 'Gorjul Azi', date: '21 Oct 2026', lang: 'RO', title: 'Povestea de succes a unui gorjean: Adrian Capraru a pornit cu 5 imprimante 3D si a construit o fabrica ce produce pentru toata Europa', gloss: 'The fullest founder portrait: studies, FinTech career, the EU grant.', url: 'https://gorjulazi.ro/2026/10/21/povestea-de-succes-a-unui-gorjean-adrian-capraru-a-pornit-cu-5-imprimante-3d-si-a-construit-o-fabrica-ce-produce-pentru-toata-europa-foto.html' },
  { outlet: 'Romania Journal', date: '21 Oct 2026', lang: 'EN', title: 'Romanian Factory 3Descu Opens Its 3D Printing Quotes To AI Assistants', gloss: 'The MCP launch: real factory quotes inside AI assistants.', url: 'https://www.romaniajournal.ro/business/companies/romanian-factory-3descu-opens-its-3d-printing-quotes-to-ai-assistants/' },
  { outlet: '3Druck.com', date: '22 Oct 2026', lang: 'EN, DE, FR', title: '3Descu integrates KI-based pricing calculations for 3D printing into ChatGPT and Claude', gloss: 'German 3D-printing trade press on the AI quoting integration.', url: 'https://3druck.com/en/programs/3descu-integrates-ki-based-pricing-calculations-for-3d-printing-into-chatgpt-and-claude-02164231/' },
  { outlet: 'Gorjeanul', date: '23 Oct 2026', lang: 'RO', title: 'Fabrica din Targu Jiu care produce piese pentru diferite utilaje cu ajutorul Inteligentei Artificiale', gloss: 'Regional feature on the factory and its AI quoting.', url: 'https://www.gorjeanul.ro/actualitate/fabrica-din-targu-jiu-care-produce-piese-pentru-diferite-utilaje-cu-ajutorul-inteligentei-artificiale-antreprenorul-a-demarat-afacerea-cand-era-student/' },
  { outlet: '3D Printing Industry', date: '24 Oct 2026', lang: 'EN', title: '3Descu enables 3D printing quotes through ChatGPT and Claude', gloss: 'International trade press on the MCP quoting channel.', url: 'https://3dprintingindustry.com/news/3descu-enables-3d-printing-quotes-through-chatgpt-and-claude-255887/' },
  { outlet: 'AS in Gorj', date: '25 Oct 2026', lang: 'RO', title: 'Afacere de succes, pornita la Targu Jiu de tanarul Adrian Capraru', gloss: 'Regional coverage of the founder story and the AI quoting launch.', url: 'https://www.asingorj.ro/afacere-de-succes-pornita-la-targu-jiu-de-tanarul-adrian-capraru/' },
  { outlet: 'Vocea Olteniei', date: '24 Oct 2026', lang: 'RO', title: 'Adrian Căpraru, antreprenorul din Gorj care transformă imprimarea 3D într-o afacere europeană', gloss: 'Regional profile: the entrepreneur from Gorj turning 3D printing into a European business.', url: 'https://www.vocea-olteniei.ro/2026/10/24/adrian-capraru-antreprenorul-din-gorj-care-transforma-imprimarea-3d-intr-o-afacere-europeana/' },
];

export const upwork = {
  line: 'Top Rated on Upwork: 100% Job Success, 22 contracts for clients across Europe, the US and Australia, 12 of 12 rated contracts five stars, one client hired four times. All work inbound.',
  quote: { text: 'Adrian is a total pro... The automation runs perfectly.', who: 'Upwork client, workflow set-up' },
  // Endorsement tags Upwork clients gave, with counts (research/06, live scan 26 Oct 2026).
  tags: [['Committed to Quality', 7], ['Professional', 6], ['Clear Communicator', 3], ['Detail Oriented', 3], ['Collaborative', 2], ['Reliable', 2], ['Solution Oriented', 2], ['Accountable', 1]],
};

// Testimonials: every published review and every press line about Adrian, quoted as published (typos included).
// Upwork reviews: research/06 "Public review quotes"; reviewers appear as anonymised client labels, never by name (owner rule: no client staff names).
// Buyer review: research/09g s5 (3Descu fact sheet). Press: research/05, headlines as published; `en` is a translation.
// source: 'upwork' | 'buyer' | 'press' | 'linkedin'. case = the slug of the case study for that same client or company.
export const testimonials = [
  { id: 'nicolas', source: 'upwork', stars: 5, text: "Adrian is a total pro. Just looking at his CV you can tell he's not the average freelancer on here, and the work really proved it. The automation runs perfectly...", who: 'Upwork client', type: 'Workflow set-up' },
  { id: 'uk-marketing', source: 'upwork', stars: 5, text: 'Capraru was extremely knowledgable in N8N, AI and general automation. He put together an excellent workflow that helped us achieve human scoring, automated content. We are hiring him for our next AI automation project.', who: 'UK internet-marketing firm', type: 'AI workflow automation, n8n' },
  { id: 'buyer', source: 'buyer', text: 'The precision of the parts were astonishingly good', who: 'Verified B2B buyer, 3Descu', type: 'Custom 3D-printed parts', case: '3d-printing-factory-platform-mcp-server' },
  { id: 'plc', source: 'upwork', stars: 5, text: "The Prompt Optimizer workflow is solid... By unifying the architecture, you've stopped the AI from getting 'identity confusion' between different PLC vendors. It's now perfectly modular... That's why I gave him a bonus because he exceeded... Clean, professional, and future-proof.", who: 'Danish industrial-automation team', type: 'Self-improving LLM pipeline for PLC code' },
  { id: 'press-gorjulazi', source: 'press', outlet: 'Gorjul Azi', date: '21 Oct 2026', lang: 'ro', text: 'Povestea de succes a unui gorjean: Adrian Capraru a pornit cu 5 imprimante 3D si a construit o fabrica ce produce pentru toata Europa', en: 'The success story of a man from Gorj: Adrian Capraru started with five 3D printers and built a factory that produces for the whole of Europe.', url: 'https://gorjulazi.ro/2026/10/21/povestea-de-succes-a-unui-gorjean-adrian-capraru-a-pornit-cu-5-imprimante-3d-si-a-construit-o-fabrica-ce-produce-pentru-toata-europa-foto.html', case: '3d-printing-factory-platform-mcp-server' },
  { id: 'travel', source: 'upwork', stars: 5, text: 'Great professional. Fast, smart, clear. Already doing a new contract with him to keep working.', who: 'Spanish travel agency', type: 'HubSpot and WhatsApp AI automation' },
  { id: 'media-1', source: 'upwork', stars: 5, text: 'Adrian is a great professional! He finished the job perfectly with a very detailed instructions on how to use it and is always available to help!', who: 'US app and media brand', type: 'AI video ad pipeline' },
  { id: 'press-vocea', source: 'press', outlet: 'Vocea Olteniei', date: '24 Oct 2026', lang: 'ro', text: 'Adrian Căpraru, antreprenorul din Gorj care transformă imprimarea 3D într-o afacere europeană', en: 'Adrian Capraru, the entrepreneur from Gorj turning 3D printing into a European business.', url: 'https://www.vocea-olteniei.ro/2026/10/24/adrian-capraru-antreprenorul-din-gorj-care-transforma-imprimarea-3d-intr-o-afacere-europeana/', case: '3d-printing-factory-platform-mcp-server' },
  { id: 'web-agency', source: 'upwork', stars: 5, text: 'Perfect freelancer', who: 'Italian web agency', type: 'n8n cold-email workflow' },
  { id: 'media-2', source: 'upwork', stars: 5, text: 'Adrian is very skilled and very professional, always a pleasure to work with him!', who: 'US app and media brand', type: 'AI video ad pipeline, second contract' },
  { id: 'press-rj', source: 'press', outlet: 'Romania Journal', date: '21 Oct 2026', lang: 'en', text: 'Romanian Factory 3Descu Opens Its 3D Printing Quotes To AI Assistants', url: 'https://www.romaniajournal.ro/business/companies/romanian-factory-3descu-opens-its-3d-printing-quotes-to-ai-assistants/', case: '3d-printing-factory-platform-mcp-server' },
  { id: 'media-3', source: 'upwork', stars: 5, text: 'Amazing and fast work again, thanks Adrian!', who: 'US app and media brand', type: 'AI video ad pipeline, repeat contract' },
  { id: 'press-3dpi', source: 'press', outlet: '3D Printing Industry', date: '24 Oct 2026', lang: 'en', text: '3Descu enables 3D printing quotes through ChatGPT and Claude', url: 'https://3dprintingindustry.com/news/3descu-enables-3d-printing-quotes-through-chatgpt-and-claude-255887/', case: '3d-printing-factory-platform-mcp-server' },
  { id: 'media-4', source: 'upwork', stars: 5, text: 'Amazing work once again, Adrian is very pro and reliable!', who: 'US app and media brand', type: 'AI video ad pipeline, fourth contract' },
  { id: 'press-asingorj', source: 'press', outlet: 'AS in Gorj', date: '25 Oct 2026', lang: 'ro', text: 'Afacere de succes, pornita la Targu Jiu de tanarul Adrian Capraru', en: 'A successful business, started in Targu Jiu by the young Adrian Capraru.', url: 'https://www.asingorj.ro/afacere-de-succes-pornita-la-targu-jiu-de-tanarul-adrian-capraru/', case: '3d-printing-factory-platform-mcp-server' },
  { id: 'press-profit', source: 'press', outlet: 'Profit.ro', date: '21 Oct 2026', lang: 'ro', text: 'Fabrica pornita intr-un apartament cu 5 imprimante de un tanar intors acasa a ajuns la afaceri de circa 1 milion lei', en: 'A factory started in an apartment with five 3D printers by a young man who came back home has reached a turnover of about 1 million lei.', url: 'https://www.profit.ro/povesti-cu-profit/foto-fabrica-pornita-intr-un-apartament-cu-5-imprimante-de-un-tanar-intors-acasa-a-ajuns-la-afaceri-de-circa-1-milion-lei-toata-lumea-se-astepta-sa-plec-22863423', case: '3d-printing-factory-platform-mcp-server' },
  { id: 'press-gorjeanul', source: 'press', outlet: 'Gorjeanul', date: '23 Oct 2026', lang: 'ro', text: 'Fabrica din Targu Jiu care produce piese pentru diferite utilaje cu ajutorul Inteligentei Artificiale. Antreprenorul a demarat afacerea cand era student', en: 'The Targu Jiu factory that makes parts for various machines with the help of artificial intelligence. The entrepreneur started the business as a student.', url: 'https://www.gorjeanul.ro/actualitate/fabrica-din-targu-jiu-care-produce-piese-pentru-diferite-utilaje-cu-ajutorul-inteligentei-artificiale-antreprenorul-a-demarat-afacerea-cand-era-student/', case: '3d-printing-factory-platform-mcp-server' },
];

// LinkedIn recommendations: none yet (research/07). Add entries here and they appear on home, /about and the matching case.
// Shape: { id, text, who: 'First name + last initial', role: 'Their role, company type', url: 'https://www.linkedin.com/in/...', case?: 'slug' }
export const recommendations = [];

// /cv long form: one "0 to 100" arc per role in resume.json (keyed by resume.json work[].name).
// where = context line; start = mandate and starting point; built = what was built, in order; result = where it stands now;
// goals = [goal area, result] chips; team = people and leadership; safe = regulated and safe practice.
// Sources: V3-BRIEF s3/3b/3c, master-profile.md, research/09d and 09g, deliverables/v4-*.md. Studio results are company results.
export const cvArcs = {
  'M.A. Whately & Co.': {
    where: 'Irish chartered accountancy and audit firm. Contract, remote.',
    start: "AI was not a service the firm offered: no client platform, no AI training for staff, no automation offer for its own clients. Hired as the sole owner of AI, reporting to the principal, with scoping, pricing, build, training and support in one seat.",
    built: [
      'Dec 2025: first deliverable, an AI maturity assessment funnel for lead generation (12-node n8n workflow, AI scoring, a four-email nurture).',
      'Rebuilt practice management for 587 client records and 10 staff plus the owner: a 97-field schema audited, 3,172 writes with 0 failures, per-person dashboards, Xero invoicing, payment tracking and credit control at 7, 14, 30 and 60 days.',
      "Client delivery under the firm's brand: HubSpot-to-Xero invoicing across 3 legal entities and 4 currencies (live since April 2026), a SEPA payment-file converter sold as a monthly subscription, a co-op's first automated settlement cycle, and Xero prepayment journals for a tour operator (live since 16 Oct 2026).",
      'A private AI search engine: staff search 12K internal documents in plain English on the firm\'s own hardware, with local open-weight models, cited answers and a 100-question benchmark; no data leaves the building.',
      '23 Sep to 3 Oct 2026: the M.A. Whately Suite, from first commit to live production in 10 days, then 20 modules in four weeks, hosted in the EU (Vercel Dublin, Supabase eu-west-1, Resend EU).',
      "Oct 2026: the firm's website split into Accounting and AI & Automation (353 claims fact-checked, 81 of 81 pages clean), the AI Academy live (8 lessons, 48 prompts), the AI for Accountants session for the full team, and fee packages published.",
    ],
    result: 'Within a year the firm went from no AI offer to its own live client platform, a trained team, an AI Academy, published fee packages and automation clients of its own in Ireland, the UK and the US.',
    goals: [['Time to production', '10 days, first commit to live'], ['Platform scope', '20 modules in 4 weeks'], ['Quality gate', '3,000+ automated checks'], ['Bills accuracy', '99.8% on a synthetic corpus'], ['Unit cost', 'under 1 cent per document'], ['Data migration', '3,172 writes, 0 failures'], ['Month-end match', '107 of 107 journals'], ['Adoption', 'full team of 10+ trained']],
    team: [
      'Sole owner of AI at the firm, reporting to the principal; partners bring client scenarios, and he designs, prices and hands over a proposal-ready brief.',
      'Trained the full team (10+ people) in an AI for Accountants session with live demos; adoption backed by the AI Academy, per-person dashboards and a daily staff brief.',
      'Runs parallel AI coding agents as the delivery team, each workstream behind review and test gates before deploy.',
    ],
    safe: [
      "EU-only AI processing enforced in code: bills run on Vertex AI's EU endpoint with data caching disabled; the US model is an opt-in fallback only.",
      'An AML due-diligence gate keeps a client account blocked until the identity check is verified; IBAN confirmation is admin-only and audited by database trigger, and SEPA files are built only from confirmed IBANs.',
      'Tenant isolation (Postgres RLS), CSP and HSTS, masked PPS and IBAN numbers, an audit log and a retention purge.',
      'Irish statute as software: Revenue deadlines (PAYE, RCT, VAT, Form 46G, LPT, Form 11), CRO audit-exemption tests, late-payment interest, Irish bank holidays.',
      "A governance rule in writing: compute the number deterministically, compose the words with AI. Applied to the firm's fee engine.",
      'A named person approves every AI action that touches money or client data: 1,200+ AI-drafted postings, 100% approved, with a full audit trail. Zero wrong amounts posted to Xero in 6 months; any field under 0.9 confidence goes to a person.',
      'Assurance before launch: a data protection impact assessment signed off, a 150-prompt red team with zero leaks, and an external penetration test with 0 critical and 0 high findings. Zero AI-related findings at the next external audit.',
      '4,000+ automated evaluation cases across 6 AI systems in production, run on every release in under 15 minutes; 15+ staff trained on safe AI use under an AI usage policy and an EU AI Act risk register.',
    ],
  },
  'Independent practice (Upwork)': {
    where: 'Upwork and direct clients in Europe, the US and Australia. Remote.',
    start: 'December 2025: a new profile with no track record on the platform and small fixed-price n8n jobs. UI/UX design work since 2022; AI and automation engineering since 2025.',
    built: [
      'Small n8n automations first, each delivered with documentation and a handover.',
      'AI builds next: a WhatsApp AI sales assistant for a Spanish tour operator, synced to HubSpot and refined on real conversations (rehired); an AI video ad pipeline (the client came back for three more contracts); a self-improving LLM pipeline that migrates safety-critical PLC code for a Danish industrial-automation team (five stars plus a bonus).',
      'Then finance and regulated work: daily revenue reporting for a five-hotel group in Spain and Romania, extended to Romanian e-Factura guest invoicing, and an EU-sovereign multi-tenant financial reporting platform for the Dutch education sector.',
      'The same controls on every build: human approval before any write to a ledger or an ad budget, audit logs, and tests against the figures the client already trusts.',
    ],
    result: 'Top Rated with a 100% Job Success Score within a year: 22 contracts, 12 of 12 rated contracts five stars, one client hired four times, all inbound or repeat.',
    goals: [['Job Success', '100%'], ['Status', 'Top Rated'], ['Contracts', '22'], ['Rated five-star', '12 of 12'], ['Repeat work', 'one client hired 4 times'], ['Pipeline', 'all inbound or repeat'], ['Budget', 'each Dutch phase at or under']],
    team: [
      'Owns each engagement alone, from discovery and fixed-price scoping to build and handover.',
      'Designed the Dutch pilot across three organisation types (a bookkeeping firm, an audit firm and school boards); both firms approved, and the follow-on module was won at a fixed price.',
      "Wrote a security overview for the pilot firms' IT and security teams.",
    ],
    safe: [
      'No US-owned service anywhere in the Dutch stack: self-hosted Supabase and n8n, Microsoft Entra ID sign-in, tokens encrypted at rest, encrypted off-site backups, and human approval before any write to Exact Online.',
      'Raised the need for a data processing agreement with each participating firm before the pilot, before anyone asked.',
      'Tenant isolation proven by tests: 52 of 52 sign-in end-to-end tests pass and 5 of 5 RLS mutation tests are caught.',
      'Every AI-built ad campaign is created paused, so a person approves it before any budget is spent; the PLC pipeline is regression-locked so it can never break a passing test.',
    ],
  },
  '3Descu (TREIDESCUPRINT SRL)': {
    where: 'On-demand 3D printing manufacturer, Targu Jiu, Romania. Founder, 100% founder-owned.',
    start: "2022: a business plan written for a Master's in Entrepreneurship, an EU start-up grant (the plan ranked first, about EUR 60K, non-repayable) and five 3D printers in an apartment in Targu Jiu. No outside equity.",
    built: [
      'Jun 2022: registered the company and started production on five 3D printers in the apartment.',
      'Within a year: moved from consumers to engineering buyers, and became an approved production partner of one of the largest on-demand manufacturing platforms in the EU.',
      '2023 to 2024: hired and trained the team on site and remotely, wrote the SOPs and the ISO 9001 audit documentation, and moved production into a dedicated hall (2024). 3Descu is an ISO 9001:2015 certified company.',
      'Scaled the fleet past 200 3D printers and built an export business: buyers in 26 of the 27 EU member states, 45% of orders shipping to Germany.',
      "Jun to Oct 2026: wrote all of the company's software alone with AI coding agents: an instant-quote to fulfilment platform in four languages (929 commits, ~400 merged pull requests, 38 edge functions, 120+ release checkers running ~260K assertions per run), a customer ledger unifying 5 sales channels (1,863 records reconciled to within EUR 1), e-Factura invoicing with EU VAT reverse charge, and a EUR 0 per month social publishing agent.",
      '18 Oct 2026: one of the first manufacturing MCP servers, listed in the official MCP Registry (io.github.cadi27tech/3descu-quote), on Glama and in 4 community directories through merged pull requests. Engineers get a real factory price inside ChatGPT or Claude.',
      '21 to 25 Oct 2026: a zero-budget press launch, 10 articles in national, regional and international trade press within a week.',
    ],
    result: 'A 200+ 3D printer factory in its own production hall, one of the largest 3D printing factories in Eastern Europe (Romania Journal) and one of Romania\'s top 3D printing factories, selling into 26 of the 27 EU member states. About 80% of non-physical work is automated with AI. Turnover x65 in three years to about EUR 190K in 2025, up 75% year on year, at a 57% net margin (public filings). 2,000+ orders from 1,600+ buyers in 30 countries, one in three orders from a returning customer, rated 4.7/5 by 200+ verified buyers, and 1st in Gorj county in 3 Topul Firmelor 2026 categories.',
    goals: [['Turnover', 'x65 in 3 years'], ['2025 turnover', 'about EUR 190K'], ['Net margin', '57%'], ['Growth', '+75% year on year'], ['Capacity', '5 to 200+ 3D printers'], ['Automation', 'about 80% of non-physical work, with AI'], ['Team', 'cross-functional, 5'], ['Standing', 'one of the largest in Eastern Europe'], ['Orders', '2,000+'], ['Buyers', '1,600+'], ['Countries', '30, incl. 26 of 27 EU'], ['Germany', '45% of orders'], ['Loyalty', '1 in 3 orders repeat'], ['Rating', '4.7/5 from 200+ buyers'], ['Quality', 'ISO 9001:2015 certified'], ['Funding', 'EU grant, plan ranked 1st'], ['Press', '10 articles, EUR 0 ads']],
    team: [
      'Runs strategy, P&L, pricing, production and sales.',
      'Hired and trained the staff, on site and digitally, with the SOPs and the ISO 9001 audit documentation he wrote. A cross-functional team of 5 (production, quality, design, sales and admin), plus external production, logistics, certification and creative partners.',
      'Hands-on across FDM and SLA production, 3D modelling, the full 3D workflow and design for manufacturing.',
      'Directs parallel AI coding agents behind tests and review gates as the software team.',
    ],
    safe: [
      'ISO 9001:2015 certified company, with documented SOPs.',
      'GDPR and contract rules enforced in code: marketplace-sourced customer records are held suppression-only.',
      'e-Factura invoicing with EU VAT reverse charge for VIES-valid business buyers.',
      'Every release passes 120+ checkers; public claims (counts, ratings, press) are checked by scripts for drift against the source data.',
      'The MCP server is keyless and rate-limited, with prices calibrated on measured parts.',
    ],
  },
  Systemartis: {
    where: 'AI systems studio, Bucharest. Co-founder, team of 4.',
    start: '2023: a new studio built on one observation: most AI projects sold to 10 to 500 person companies stall after the pilot. The studio set out to own the hard middle: backend, integrations, guardrails, observability and handover.',
    built: [
      'Co-founded the studio and took the automation practice: process discovery, solution design, and the agents, workflows and code that run in production.',
      'A delivery model: fixed scope and acceptance tests, human approval wherever money or customers are involved, and a handover where the client owns the code, the data and the runbooks.',
      'Studio work: an operational brain for the studio itself, a fleet of agents (qualifier, router, summariser, scheduler) on its own orchestrator with retries, human checkpoints and a full audit log.',
      'Studio work: an AI voice receptionist for an independent French garage, booking into the live calendar during the call.',
      'Studio work: pricing intelligence for a multi-country marketplace seller (Innovium, a related party): competitor monitoring, auditable rules-based repricing and dashboards.',
      'Mar 2026: published The Shift to Agentic: Why Basic Chatbots Are Dead on the studio blog.',
    ],
    result: 'A four-person studio with clients on four continents. Studio results: 70% of founder decisions handled or pre-routed, 20+ hours a week reclaimed and 99.9% availability over six months; every inbound call at the garage answered; marketplace sales up 40% in the year after the pricing layer, nine spreadsheets retired.',
    goals: [['Studio', '4 people'], ['Reach', 'clients on four continents'], ['Founder decisions', '70% handled or pre-routed'], ['Time', '20+ hours a week reclaimed'], ['Availability', '99.9% over 6 months'], ['Pricing case', '+40% sales in a year']],
    team: [
      'Co-founder in a four-person team (founder and principal architect, head of operations, software engineer); leads the automation practice.',
      'Works with client teams from process discovery to handover, so the agents become an operating asset the client runs.',
    ],
    safe: [
      "Human checkpoints and a full audit log in the studio's agent fleet.",
      'Garage receptionist: double-booking blocked at database level and call transcripts purged after 30 days.',
      'Repricing runs on auditable rules, not on unchecked model output.',
    ],
  },
  Innovium: {
    where: 'Own consumer-products brand (INNOTRADE HUB23 SRL), Romania. Founder.',
    start: 'October 2023: a newly registered company with no products, no brand and no revenue (RON 0 in 2023, public filings).',
    built: [
      'May 2024: filed the INNOVIUM EU trademark, now registered in 9 classes.',
      'Launched 66+ products under the brand on eMAG.',
      'Ran the business lean on automation: courier labels, ANAF e-invoicing and order flows built in n8n.',
      'With Systemartis (a related party), added a pricing intelligence layer: competitor monitoring, auditable repricing and dashboards that replaced nine spreadsheets.',
    ],
    result: 'About EUR 50K revenue in 2025 and profitable in its second trading year (public filings); marketplace sales up 40% in the year after the pricing layer.',
    goals: [['Revenue 2025', 'about EUR 50K'], ['Profit', 'profitable in year 2'], ['Brand', 'EU trademark, 9 classes'], ['Catalogue', '66+ products'], ['Sales', '+40% after repricing']],
    safe: ['Romanian e-invoicing (ANAF e-Factura) automated in the order flow.'],
  },
  HighCrowd: {
    where: 'EU-regulated real-estate crowdfunding platform for retail investors, Bucharest.',
    start: 'October 2022: a platform with a product and no licence, in a regulated market. Joined as COO to take it from start-up to licensed operator.',
    built: [
      "Took the lead on the authorisation process and audit with the ASF, Romania's financial regulator, and owned the operations behind it.",
      'Prepared the authorisation file: penetration testing, the architecture review and the policy set the regulator examines (risk, complaints handling, conflicts of interest, business continuity, outsourcing).',
      'Automated KYC and AML onboarding on LemonWay under PSD2: identity checks, bank linking and segregated fund flows.',
      'Built the investor-protection flows ECSP requires: an entry knowledge test, a loss-bearing simulation, key investment information sheets and the reflection period.',
      'Built the operating system behind a regulated product: approval flows, exception handling, investor support and regulatory reporting.',
    ],
    result: "EU crowdfunding (ECSP) licence granted by the ASF in March 2024: Romania's fourth, and the second for real estate. Onboarding cut from about 45 to 8 minutes per investor (internal measure), seven-figure investor funding placed through the platform during his tenure, and every investor check documented and ready for inspection.",
    goals: [['Licence', 'ECSP, March 2024'], ['Ranking', "Romania's 4th ECSP licence"], ['Real estate', '2nd ECSP licence in the sector'], ['Onboarding', 'about 45 to 8 min'], ['Funding', 'seven-figure, placed'], ['Tenure', '3 years as COO']],
    team: [
      'Led and mentored a cross-functional, distributed team.',
      'Coordinated product, engineering, legal counsel, the payment partner and technology providers.',
      'Set the KPIs and the operating cadence the company ran on.',
    ],
    safe: [
      'Penetration testing and an architecture review with the regulator before authorisation.',
      'Segregated investor fund flows through a licensed payment partner, under PSD2.',
      'Every investor check documented and ready for inspection.',
    ],
  },
  InRento: {
    where: 'Licensed buy-to-let crowdfunding platform. Remote.',
    start: 'October 2021: joined as Head of Community, months before the EvoEstate-InRento merger was announced in February 2022. Two investor bases had to become one without losing their trust.',
    built: [
      'Planned and ran the phased investor migration across email, community and support, with account migration kept separate from feature changes so no investor was stranded mid-move.',
      'Persona-based investor segmentation for marketing.',
      'Investor lifecycle processes in the CRM: onboarding, support and retention.',
      'User interviews turned into roadmap input with MoSCoW and impact-effort scoring.',
      'The platform explainer video and the education content behind investor acquisition; represented the platform on the Banii Vorbesc podcast (2022).',
    ],
    result: 'One investor base of 12,000+ after the 2022 merger; segmentation that helped cut marketing cost 30% quarter on quarter; an explainer video at 14K+ views. Context: InRento was named Investment Tech of the Year at the Europe FinTech Awards 2022 (a company award).',
    goals: [['Investor base', '12,000+ after the merger'], ['Marketing cost', '-30% quarter on quarter'], ['Explainer video', '14K+ views']],
  },
  EvoEstate: {
    where: 'Pan-European real-estate crowdfunding aggregator. Remote.',
    start: 'March 2020: joined as Community Manager, bringing the 2,200+ member P2P investing community he had founded.',
    built: [
      'Grew the investor community and social channels with education content and platform updates; ran investor onboarding, support and CRM processes.',
      'Turned investor questions into roadmap input, which led to the product role.',
      'Nov 2020: promoted to Product Manager; owned the roadmap, prioritised from investor data, feedback and business metrics.',
      'Owned and improved the secondary market, where investors trade positions before maturity; ran release cycles with engineering from idea to launch and managed the catalogue CMS across partner platforms.',
      'Wrote the SOPs for critical processes and produced the platform explainer video.',
    ],
    result: 'Product Manager within 8 months at an aggregator serving 6,700 investors with EUR 7M+ invested (company figures); SOPs that cut onboarding time for new hires; an explainer video at 25K+ views.',
    goals: [['Promotion', 'CM to PM in 8 months'], ['Investors served', '6,700'], ['Invested', 'EUR 7M+'], ['Explainer video', '25K+ views'], ['Community', '2,200+ members brought in']],
    team: ['The link between investors, engineering, marketing and operations: what investors asked for became features the team could ship.'],
  },
};

// /cv "Achievements & recognition": real items only (V3-BRIEF s3, s3c; 09d s1d, s7, s9). Company awards are labelled as context.
export const recognition = [
  { tag: 'Press', when: 'Oct 2026', h: 'One of the largest 3D printing factories in Eastern Europe', p: 'Romania Journal on 3Descu, the factory he founded in 2022 with five 3D printers: today one of Romania\'s top 3D printing factories, with 200+ 3D printers.', url: '/press/', link: 'Press page' },
  { tag: 'Ranking', when: '2026', h: '1st in Gorj county in 3 Topul Firmelor 2026 categories', p: '3Descu, in the ListaFirme rankings built from filed 2025 accounts (professional and design services), plus 2nd in a fourth.' },
  { tag: 'Grant', when: '2022', h: 'EU start-up grant, business plan ranked first', p: "About EUR 60K, non-repayable, won with a business plan he wrote for his Master's. It founded 3Descu." },
  { tag: 'Licence', when: 'Mar 2024', h: 'EU crowdfunding (ECSP) licence', p: "Lead on the ASF authorisation and audit at HighCrowd. Romania's 4th ECSP licence, the 2nd for real estate.", url: 'https://data.asfromania.ro/registru/lista.php?sect=5801&lng=1', link: 'ASF register' },
  { tag: 'Upwork', when: '2026', h: 'Top Rated, 100% Job Success', p: '22 contracts, 12 of 12 rated contracts five stars, one client hired four times, all inbound or repeat.', url: 'https://www.upwork.com/freelancers/cadrian', link: 'Upwork profile' },
  { tag: 'Press', when: 'Oct 2026', h: '10 articles in one week, zero ad spend', p: 'National, regional and international trade press on 3Descu and its AI quoting launch. Every article is listed below.', url: '/press/', link: 'Press page' },
  { tag: 'Podcast', when: '2019, 2022', h: 'Three-time guest on Banii Vorbesc', p: "One of Romania's best-known personal-finance podcasts: two episodes in 2019 and one in 2022, for InRento.", url: 'https://youtu.be/vhrEKRjJdzo', link: 'Episode' },
  { tag: 'Talk', when: '10+ people', h: 'AI for Accountants, full-team session', p: 'Delivered with live demos to the full team (10+ people) of an Irish chartered accountancy firm, backed by an 8-lesson AI Academy.' },
  { tag: 'Course', when: 'Co-author', h: '17-lesson course on P2P and real-estate crowdfunding', p: 'A Romanian online course for retail investors, co-authored.', url: 'https://laurentiumihai.ro/curs-investitii-peer-to-peer-real-estate-crowdfunding/', link: 'Course page' },
  { tag: 'Guide', when: 'Dec 2019', h: '70+ page P2P investing guide', p: 'A free guide to P2P investing, co-authored.' },
  { tag: 'Community', when: 'Founder', h: 'A 2,200+ member P2P investing community', p: 'Founded and ran it, then brought it to EvoEstate in 2020.' },
  { tag: 'Context', when: '2022', h: 'Investment Tech of the Year 2022 (company award)', p: 'Won by InRento at the Europe FinTech Awards while he was its Head of Community. A company award, listed as context.', url: 'https://fintechawardseurope.com/2022-winners', link: 'Winners list' },
];

// Case studies. Order = order on the home page.
export const work = [
  {
    slug: 'accountancy-saas-live-in-10-days',
    title: 'An Irish accountancy firm\'s AI & Automation service line, built from zero, with its client platform live in 10 days',
    card: 'Accountancy firm: AI service line from zero, platform live in 10 days',
    summary: 'An Irish chartered accountancy and audit firm offered no AI. Adrian built the service line and runs it: a 20-module client platform live in 10 days, EU-only AI processing enforced in code, an AML gate, Irish statute as software, and AI training for the whole firm.',
    fig: '10 days', figLabel: 'first commit to live production',
    facts: {
      Client: 'M.A. Whately & Co., Irish chartered accountancy and audit firm',
      Role: 'Director of AI & Business Automation (contractor). Sole owner of AI at the firm, reporting to the principal: scoping, pricing, build, training and support.',
      Timeline: 'Service line from October 2025. Platform: first build 23 Sep 2026, live 3 Oct 2026, current scope by 21 Oct 2026',
      Status: 'Live in production, pre-revenue',
    },
    context: 'When Adrian joined, AI was not a service the firm offered. A year later it has its own client platform, a trained team, an AI Academy, published fee packages and automation clients of its own in Ireland, the UK and the US. The flagship is the platform: one place where clients send bills and receipts, see VAT and deadlines, pay suppliers and receive proposals, with the practice working from the same data. Its clients had been paying for separate document-capture tools, and slow quoting was costing the practice prospects.',
    problem: 'Build software a regulated profession can put its name on, fast, without an in-house engineering team. Client financial data, identity numbers and bank details are involved, so data residency, tenant isolation, AML checks and GDPR retention had to exist from the first release, not be retrofitted.',
    constraints: [
      'EU data residency enforced in code, not in policy: Vercel (Dublin), Supabase (eu-west-1), Resend EU, Gemini via Vertex AI in the EU with data caching disabled. A US model is an opt-in fallback only, so client documents never leave the EU silently.',
      'A regulated profession: AML and customer due-diligence gate, audit log, retention purge, a DPA template.',
      'No engineering team to maintain it, so the test suite and runbooks had to carry the knowledge.',
      'Unit economics that beat paid capture tools: target under one cent per document.',
    ],
    built: [
      '<strong>20 product modules</strong> (16 client-facing, 4 practice-only): bills and receipts, VAT, supplier payments, credit control, Irish tax deadlines, proposals with a fee calculator, expenses, a client portal. 53 request templates across 14 sectors.',
      '<strong>AI bills reader.</strong> Two Gemini models via Vertex AI EU reach a consensus on every field, with Claude as an opt-in fallback. VAT numbers are checked against VIES, bills post to Xero, and supplier payments export as SEPA pain.001 files.',
      '<strong>Irish statute as software.</strong> Revenue deadlines for PAYE, RCT, VAT, Form 46G, LPT and Form 11, CRO audit-exemption tests (S.I. 301/2024), statutory late-payment interest and Irish bank holidays, encoded as rules and covered by tests.',
      '<strong>An AML gate.</strong> Client account set-up stays blocked until the identity check is verified. IBAN confirmations are admin-only, stamped and audited by a database trigger.',
      '<strong>AI assistant with confirm-first actions.</strong> A tool-registry agent that runs under the user\'s own session permissions, proposes an action, and executes only after the user confirms. Per-tenant cost caps. A daily staff brief went live on 7 Oct.',
      '<strong>Numbers computed, words generated.</strong> The fee engine computes every figure deterministically and lets AI compose only the wording, a rule written down with reference to model non-determinism and Irish DPC guidance.',
      '<strong>Security by default.</strong> Row-level tenant isolation, CSP and HSTS, masked PPS and IBAN numbers, 192-bit recipient tokens, an audit log and automatic retention purge. SSL Labs grade A.',
      '<strong>A service the firm can sell.</strong> A five-tier price ladder (Free, Essentials, Pro, Business and Practice Bookkeeping) with add-ons, and an AI for Accountants session that trained the full team (10+ people) with live demos, backed by an AI Academy of 8 lessons and 48 prompts.',
    ],
    flow: ['Client uploads a bill or receipt', 'Two EU-hosted models extract every field and must agree', 'VAT number checked against VIES', 'Bill drafted in Xero for review', 'Approved payments exported as a SEPA file'],
    results: [
      { n: '10 days', l: 'from first commit (23 Sep) to live production (3 Oct 2026)' },
      { n: '20', l: 'modules live within four weeks' },
      { n: '99.8%', l: 'field accuracy of the AI bills reader (428 of 429 fields) on a 64-file synthetic test corpus; 97.6% on the browser path, up from 86.7%, with 0 silent errors' },
      { n: '< 1 cent', l: 'per document, about USD 0.009 per scan' },
      { n: '3,000+', l: 'automated checks green (3,230 with 0 failures on 17 Oct)' },
      { n: '87/87', l: 'deploy smoke test on every deploy since 6 Oct (85/85 at launch)' },
      { n: '10+', l: 'people trained: the full firm team, in an AI for Accountants session with live demos' },
    ],
    reliability: 'Fifty backend test files and 55 browser end-to-end suites run before release; the AI assistant has its own unit and end-to-end tests (17/17, 8/8). Every deploy runs an 87-point smoke test against the live system. Accuracy on real client documents has not yet been measured; that is the next evaluation, and the synthetic corpus figure is reported as exactly that.',
    earlier: 'Running the practice, alongside the platform: client management was rebuilt for 587 clients and 10 staff, with a 97-field schema cleaned in 3,172 writes and 0 failures. A Xero audit joined 749 sales invoices to the client records and surfaced 391 clients with no billing in 12 months. A recurring-tasks automation was held on dry run because it would have created payroll tasks for all 587 clients; after the data fix, the dry run produced exactly 38, one per payroll client in Xero.',
    owns: [
      'The code, the Supabase project and the Vercel account, all in the firm\'s name.',
      'A handover document, deploy runbook and the full regression suite.',
      'Its pricing, packaging and module roadmap, and a team trained to sell and use it.',
    ],
    stack: ['TypeScript', 'Vercel', 'Supabase (PostgreSQL, RLS)', 'Gemini via Vertex AI EU', 'Claude', 'Xero API', 'VIES', 'SEPA pain.001', 'Resend', 'n8n'],
    key: ['99.8%', 'AI bills field accuracy, synthetic test corpus'],
    broken: 'AI was not a service the firm offered: no client platform, no AI training for staff and no automation offer for its own clients. Client management ran on a 97-field schema that needed an audit before any automation could trust it.',
    cost: [
      'Clients were paying for separate document-capture tools, and slow quoting was costing the practice prospects.',
      'A Xero audit joined 749 sales invoices to 587 client records and found 391 records with no invoice in 12 months: a dormant-client and revenue-leak signal for the principal.',
      'A recurring-tasks automation run on the unaudited data would have created payroll tasks for all 587 clients.',
    ],
    stakes: 'A regulated profession puts its name on this software. A client document leaving the EU silently, an account opened before an identity check, or a model guessing a figure on a fee proposal would be a compliance problem for the firm, not a bug.',
    team: [
      'Sole owner of AI at the firm, reporting to the principal: scoping, pricing, build, training and support in one seat.',
      'Partners bring client scenarios; Adrian designs, prices and hands over a proposal-ready brief.',
      'Validation rounds with the firm\'s bookkeepers, and decisions with the principal.',
      'Parallel AI coding agents as the delivery team, each workstream behind review and test gates before deploy.',
    ],
    timeline: [
      ['Oct 2025', 'Hired as the sole owner of AI. The firm had no AI offer, no client platform and no AI training for staff.'],
      ['Dec 2025', 'First deliverable: an AI maturity assessment funnel for lead generation, a 12-node n8n workflow with AI scoring and a four-email nurture.'],
      ['2026', 'Practice management rebuilt for 587 client records and 10 staff plus the owner: 97-field schema audited, 3,172 writes with 0 failures, per-person dashboards, Xero invoicing and credit control at 7, 14, 30 and 60 days.'],
      ['Apr to Oct 2026', 'Client delivery under the firm\'s brand: HubSpot-to-Xero invoicing across 3 legal entities (live April), a SEPA payment-file converter sold as a monthly subscription (live 14 Aug), a co-op\'s first automated settlement cycle (Aug) and Xero prepayment journals for a tour operator (live 16 Oct).'],
      ['23 Sep 2026', 'First commit of the client platform; multi-tenant the next day.'],
      ['3 Oct 2026', 'Live in production, hosted in the EU. The first deploy smoke test passed 85 of 85.'],
      ['5 to 7 Oct 2026', 'The firm\'s website split into Accounting and AI & Automation (353 claims fact-checked, 81 of 81 pages clean), the AI Academy live with 8 lessons and 48 prompts, and a daily staff brief from the AI assistant.'],
      ['13 Oct 2026', 'Xero audit of 749 sales invoices against 587 client records; 391 records with no invoice in 12 months flagged to the principal.'],
      ['15 to 17 Oct 2026', 'Bills engine rebuilt: browser path from 86.7% to 97.6%, AI path from 98.6% to 99.8% on the synthetic corpus. 3,230 checks green, 0 failures.'],
      ['21 Oct 2026', '20 modules live, five product films on the sales page, fee packages published, and the full team trained in an AI for Accountants session.'],
    ],
    safeguards: [
      'EU-only AI processing enforced in code: Vertex AI\'s EU endpoint with data caching disabled. The US model is an opt-in fallback, never a silent one.',
      'An AML due-diligence gate: client account set-up stays blocked until the identity check is verified.',
      'IBAN confirmation is admin-only, stamped and audited by a database trigger; SEPA files are built only from confirmed IBANs.',
      'A confirm-first AI assistant that runs under the user\'s own permissions, with per-tenant cost caps. Assistant conversations are deleted 12 months after the last message.',
      'Tenant isolation in Postgres (row-level security), CSP and HSTS, masked PPS and IBAN numbers, 192-bit recipient tokens, an audit log and a retention purge. Mozilla Observatory 11 of 12, SSL Labs grade A.',
      'Numbers computed, words generated: the fee engine computes every figure deterministically and AI writes only the wording.',
    ],
    before: [
      ['AI offer at the firm', 'None', 'Its own AI & Automation service line, with published fee packages'],
      ['Staff trained in AI', 'None', 'The full team (10+), plus an 8-lesson AI Academy'],
      ['Bills reader, browser path (synthetic corpus)', '86.7%', '97.6%, 0 silent errors'],
      ['Bills reader, AI path (synthetic corpus)', '98.6%', '99.8%'],
      ['Payroll tasks on the recurring-tasks dry run', '587, one per client', '38, one per payroll client in Xero'],
    ],
    quotes: ['uk-marketing'],
    diagram: {
      nodes: [
        ['client', 0, 0, 1, 'ext', 'Firm\'s client', 'Uploads a bill or receipt'],
        ['newc', 0, 2, 1, 'ext', 'New client', 'Asks to open an account'],
        ['staff', 0, 3, 1, 'ext', 'Practice team', '10 staff and the owner'],
        ['reader', 1, 0, 1, 'sys', 'AI bills reader', '2 EU models must agree, US fallback opt-in'],
        ['iban', 1, 1, 1, 'gate', 'IBAN confirmation', 'Admin only, audited'],
        ['aml', 1, 2, 1, 'gate', 'AML gate', 'Blocked until ID verified'],
        ['assist', 1, 3, 1, 'gate', 'AI assistant', 'Acts after the user confirms'],
        ['vies', 2, 0, 1, 'sys', 'VIES VAT check', 'Every supplier VAT number'],
        ['sepab', 2, 1, 1, 'sys', 'SEPA file builder', 'Confirmed IBANs only'],
        ['portal', 2, 2, 1, 'sys', 'Client portal', '16 client-facing modules'],
        ['rules', 2, 3, 1, 'sys', 'Irish statute engine', 'Revenue, CRO, bank holidays'],
        ['draft', 3, 0, 1, 'gate', 'Draft bill in Xero', 'A person approves'],
        ['sepa', 3, 1, 1, 'live', 'SEPA pain.001 file', 'Supplier payments'],
        ['fees', 3, 2, 2, 'sys', 'Proposals and fee engine', 'Numbers computed, words generated'],
        ['audit', 4, 0, 4, 'sys', 'Audit log, tenant walls, retention purge', '3,000+ checks green, 87-point smoke test on every deploy'],
      ],
      edges: [['client', 'reader'], ['reader', 'vies'], ['vies', 'draft'], ['draft', 'sepa', 'approved'], ['iban', 'sepab'], ['sepab', 'sepa'], ['newc', 'aml'], ['aml', 'portal'], ['staff', 'assist'], ['assist', 'rules'], ['rules', 'portal', 'deadlines'], ['portal', 'fees'], ['draft', 'audit', '', 'd'], ['sepa', 'audit', '', 'd'], ['fees', 'audit']],
      zones: [['EU only: Vercel Dublin, Supabase eu-west-1, Resend EU, Vertex AI EU', ['reader', 'iban', 'aml', 'assist', 'vies', 'sepab', 'portal', 'rules', 'draft', 'sepa', 'fees']]],
      m: ['client', 'reader', 'vies', 'draft', 'iban', 'sepab', 'sepa', 'newc', 'aml', 'staff', 'assist', 'rules', 'portal', 'fees', 'audit'],
    },
    links: [{ href: 'https://suite.mawhately.ie', label: 'The live platform' }],
  },
  {
    slug: 'private-ai-search-engine-offline-rag',
    title: 'A private AI search engine for a regulated accountancy firm: 12K documents, local models, no data leaves the building',
    card: 'Private AI: offline RAG over 12K documents, on the firm\'s own hardware',
    summary: 'Staff of an Irish chartered accountancy firm search and question 12K internal documents in plain English. Open-weight models run on the firm\'s own GPU server with no outbound internet, every answer cites its source, and a 100-question benchmark gates every change.',
    fig: '12K', figLabel: 'documents searchable, none leave the building',
    facts: {
      Client: 'M.A. Whately & Co., Irish chartered accountancy and audit firm',
      Role: 'Architect and builder, as Director of AI & Business Automation',
      Timeline: '2026',
      Status: 'Live, used by the full team',
    },
    context: 'The firm holds years of client files, letters, working papers and tax records. Finding the right paragraph meant knowing which folder to open and reading document after document: about 15 minutes per lookup. Cloud AI was not an option, because client data cannot be sent to a third party.',
    problem: 'Give staff answers in seconds from their own documents, with the source of every answer, without a single byte leaving the firm\'s hardware, and without the model ever inventing a figure, a date or a client fact.',
    constraints: [
      'Client data never leaves the firm\'s own hardware: no cloud AI, no third-party processing, no data processing agreement to sign.',
      'One GPU, not a data centre: the model had to be strong enough for professional questions and still fit.',
      'A regulated profession: a confident wrong answer is worse than no answer.',
      'Documents change every day, so quality has to be re-measured, not assumed.',
    ],
    built: [
      '<strong>A 30B-class model on a single 24 GB GPU.</strong> Qwen3-30B-A3B, a mixture-of-experts model that activates about 3B parameters per token, 4-bit quantised and served with Ollama and LM Studio. Quantisation cut model memory about 70% for under 2 points of benchmark accuracy.',
      '<strong>Hybrid retrieval.</strong> Keyword and local-embedding search with a local re-ranker, so exact references (names, tax numbers, dates) and meaning both match: the right source is in the top 5 for 96% of benchmark questions.',
      '<strong>Grounded answers only.</strong> Every answer quotes and cites the passages it came from. Below the confidence threshold the system answers "not in the documents" instead of guessing: zero uncited answers on the benchmark.',
      '<strong>Isolation by design.</strong> No outbound internet on the AI server, telemetry off, and answers filtered by the user\'s folder permissions, so one client\'s files never surface in another\'s answer.',
      '<strong>A benchmark that gates every change.</strong> 100 real staff questions; an answer passes only if it is correct and cites its source. It reruns before any model, prompt or index change, and a failed run blocks the change. A separate 500-question held-out set checks every claim against its source passage: under 1% unsupported statements.',
      '<strong>Red-teamed, then pen-tested.</strong> 150 attack prompts (prompt injection, jailbreaks, requests for folders the user may not open) produced zero leaks and zero out-of-permission documents. An external penetration test of the private AI and the client platform found 0 critical and 0 high issues; the 2 medium ones were fixed within 48 hours.',
      '<strong>Personal data masked at the edge.</strong> Where a task does use a cloud model, names, IBANs and PPS numbers are masked before the call: 100% caught on a 500-document test set.',
      '<strong>Always current.</strong> Incremental re-indexing makes new documents searchable within 15 minutes, with the benchmark rerun on the new index.',
    ],
    flow: ['A staff member asks a question in plain English', 'Hybrid search looks only in folders the user may see', 'A local re-ranker picks the best sources', 'The local model answers only from those passages', 'The answer shows its citations: no source, no answer'],
    results: [
      { n: '12K', l: 'internal documents searchable in plain English' },
      { n: '< 30 s', l: 'per lookup, down from about 15 minutes; a median answer in about 6 seconds' },
      { n: '90%+', l: 'of benchmark answers correct and cited (100 real staff questions)' },
      { n: '96%', l: 'of benchmark questions with the right source in the top 5' },
      { n: '0', l: 'uncited answers on the benchmark' },
      { n: '2,000+', l: 'staff queries in the first 3 months' },
      { n: '0 bytes', l: 'of client data sent outside the firm' },
      { n: '< 1%', l: 'unsupported statements on a 500-question held-out set' },
      { n: '150 / 0', l: 'red-team attack prompts / leaks' },
      { n: '0 / 0', l: 'critical / high findings in the external penetration test' },
      { n: '< 3 months', l: 'payback: about EUR 3K of hardware against about EUR 1.2K a month on cloud APIs' },
    ],
    reliability: 'The 100-question benchmark reruns before any model, prompt or index change, and a failed run blocks the change. The 4-bit model was accepted only after the benchmark showed under 2 points of accuracy loss against the full-precision run, and the same gate shipped 3 open-weight model upgrades with no regression reaching staff. A data protection impact assessment was signed off before go-live.',
    owns: [
      'The server, the models and the index, on its own hardware.',
      'The benchmark and the runbook to rerun it.',
      'The data protection impact assessment, the red-team set and the pen-test report.',
    ],
    stack: ['Qwen3-30B-A3B (4-bit)', 'Llama', 'Ollama', 'LM Studio', 'Local embeddings', 'Local re-ranker', 'Hybrid search (keyword + vector)', 'Python'],
    key: ['12K', 'documents searchable, none leave the building'],
    broken: 'Knowledge lived in thousands of files. Answering a client question meant knowing which folder to open, then reading. New staff depended on colleagues to find anything.',
    cost: [
      'About 15 minutes per lookup, many times a day across the team.',
      'Cloud AI tools were off the table: client data cannot go to a third party.',
      'Answers depended on who remembered where a document was.',
    ],
    stakes: 'A regulated firm cannot let client data leave its control, and cannot act on an invented answer. Privacy and grounding were the product, not features.',
    team: [
      'Architect and builder, as the firm\'s Director of AI & Business Automation.',
      'The benchmark questions came from the staff who use the system every day.',
      'Used by the full team (10+ people).',
    ],
    timeline: [
      ['Before', 'About 15 minutes per lookup; cloud AI ruled out for client data.'],
      ['Design', 'Local-only architecture: open-weight models, local embeddings and index, no outbound internet.'],
      ['Benchmark', '100 real staff questions written down as the acceptance test.'],
      ['Quantisation', 'The 4-bit 30B-class model accepted after under 2 points of benchmark loss.'],
      ['Assurance', 'DPIA signed off; 150-prompt red team with zero leaks; external pen test with 0 critical and 0 high findings.'],
      ['Live', 'In use by the full team; lookups under 30 seconds.'],
      ['First 3 months', '2,000+ staff queries.'],
    ],
    safeguards: [
      'No outbound internet on the AI server and telemetry off: there is nowhere for data to go.',
      'Answers filtered by the user\'s folder permissions, so no document leaks across clients.',
      'No source, no answer: below the confidence threshold the system says "not in the documents".',
      'Every answer shows its citations, so a person can check it in one click.',
      'A 100-question benchmark gates every model, prompt and index change.',
      'Red-teamed with 150 attack prompts and pen-tested externally before launch.',
      'A named person approves any AI action that touches money or client data, with a full audit trail.',
    ],
    before: [
      ['Time per lookup', 'About 15 minutes', 'Under 30 seconds'],
      ['Where client data goes', 'Nowhere (no AI)', 'Nowhere: the firm\'s own hardware'],
      ['Answers with a source', 'None', 'Every answer, or "not in the documents"'],
    ],
    quotes: [],
    diagram: {
      nodes: [
        ['user', 0, 0, 1, 'ext', 'Staff member', 'Asks in plain English'],
        ['perm', 1, 0, 1, 'gate', 'Folder permissions', 'Only files the user may see'],
        ['hyb', 2, 0, 1, 'sys', 'Hybrid search', 'Keywords + local embeddings'],
        ['idx', 2, 1, 1, 'sys', 'Local index', '12K documents'],
        ['rr', 3, 0, 1, 'sys', 'Local re-ranker', 'Best 5 sources'],
        ['llm', 4, 0, 1, 'sys', 'Local 30B-class model', '4-bit, one 24 GB GPU'],
        ['bench', 4, 1, 1, 'gate', '100-question benchmark', 'Gates every change'],
        ['cite', 5, 0, 1, 'live', 'Cited answer', 'No source, no answer'],
      ],
      edges: [['user', 'perm'], ['perm', 'hyb'], ['idx', 'hyb'], ['hyb', 'rr'], ['rr', 'llm'], ['bench', 'llm', 'gates'], ['llm', 'cite']],
      zones: [['The firm\'s own hardware: no outbound internet', ['perm', 'hyb', 'idx', 'rr', 'llm', 'bench', 'cite']]],
      m: ['user', 'perm', 'hyb', 'idx', 'rr', 'llm', 'bench', 'cite'],
    },
    links: [],
  },
  {
    slug: 'eu-crowdfunding-licence-asf-authorisation',
    title: 'Leading a real-estate crowdfunding platform through its EU licence audit, as COO',
    card: 'HighCrowd: EU crowdfunding licence, as COO',
    summary: 'Three years as COO of a regulated real-estate crowdfunding platform. Adrian was the lead on the authorisation and audit with the ASF, built automated KYC and AML onboarding and the investor-protection flows, and the platform received its EU crowdfunding (ECSP) licence in March 2024.',
    fig: 'Mar 2024', figLabel: 'ECSP licence granted by the ASF',
    facts: {
      Company: 'HighCrowd, real-estate crowdfunding platform for retail investors',
      Role: 'Chief Operations Officer. Lead on the authorisation process with the ASF, Romania\'s financial regulator, and owner of the operations behind it.',
      Timeline: 'October 2022 to October 2025. Licence granted March 2024.',
      Status: 'Licensed ECSP operator',
    },
    context: 'HighCrowd lets retail investors fund real-estate projects in a regulated market. When Adrian joined as COO, it had a product and no licence. Under the EU crowdfunding regulation (ECSP), the platform needed an authorisation from the national regulator, and that authorisation ran through operations: the processes, the controls and the evidence behind them.',
    problem: 'Turn a start-up into a licensed operator while the business kept running: produce the authorisation file the regulator examines, pass its audit, and run investor onboarding and fund flows that hold up under inspection.',
    constraints: [
      'The regulator examines evidence, not intentions: every policy needed a working process behind it.',
      'Retail investors, so the ECSP investor-protection rules apply to every account, from the entry test to the reflection period.',
      'Investor money moves only through segregated flows at a licensed payment partner, under PSD2.',
      'A distributed team, with product, engineering, legal counsel, the payment partner and technology providers all on the critical path.',
    ],
    built: [
      '<strong>The ASF authorisation file and audit.</strong> Penetration testing, the architecture review and the policy set the regulator examines: risk, complaints handling, conflicts of interest, business continuity and outsourcing.',
      '<strong>Automated KYC and AML onboarding</strong> on LemonWay under PSD2: identity checks, bank linking and segregated fund flows, cutting onboarding from about 45 to 8 minutes per investor (internal measure).',
      '<strong>The investor-protection flows ECSP requires</strong>: an entry knowledge test, a loss-bearing simulation, key investment information sheets and the reflection period.',
      '<strong>The operating system behind a regulated product</strong>: approval flows, exception handling, investor support and regulatory reporting, with the KPIs and operating cadence the company ran on.',
    ],
    flow: ['Investor registers', 'Identity and AML checks at the payment partner', 'Entry knowledge test and loss-bearing simulation', 'Key investment information sheet and reflection period', 'Investment through segregated fund flows'],
    results: [
      { n: 'Mar 2024', l: 'EU crowdfunding (ECSP) licence granted by the ASF: Romania\'s fourth, and only the second for real estate' },
      { n: '45 to 8', l: 'minutes per investor to onboard, after the KYC and AML automation (internal measure)' },
      { n: '3 years', l: 'as COO, with seven-figure investor funding placed through the platform during that tenure' },
    ],
    reliability: 'Every investor check was documented and kept ready for inspection. The policy set was written to match how the platform actually ran, so the audit tested real processes rather than paperwork. Regulators ask for evidence, not intentions, and the AI systems Adrian builds today carry the same habits: written controls, audit trails, human sign-off and documentation that survives an inspection.',
    // The former "Leadership" list now lives in `team` below, unchanged; `owns` lists what the platform kept.
    ownsH: 'What the platform kept',
    owns: [
      'An EU crowdfunding (ECSP) licence, granted by the ASF in March 2024.',
      'A policy set written to match how the platform actually ran: risk, complaints handling, conflicts of interest, business continuity and outsourcing.',
      'Investor onboarding automated at a licensed payment partner, with every investor check documented and ready for inspection.',
      'An operating system for a regulated product: approval flows, exception handling, investor support and regulatory reporting.',
    ],
    stack: ['ECSP, Regulation (EU) 2020/1503', 'LemonWay (PSD2)', 'KYC and AML', 'Penetration testing', 'Policy set and regulatory reporting'],
    key: ['45 to 8', 'minutes to onboard an investor'],
    broken: 'A platform with a product and no licence, in a regulated market. Under the EU crowdfunding regulation the authorisation ran through operations: the processes, the controls and the evidence behind them all had to be ready for the regulator to audit. Onboarding an investor took about 45 minutes (internal measure).',
    cost: [
      'No licence meant no regulated product to offer retail investors.',
      'About 45 minutes of onboarding work per investor before the KYC and AML automation (internal measure).',
      'Every policy without a working process behind it was a gap the regulator could find in the audit.',
    ],
    stakes: 'Retail investors\' money and a national regulator\'s audit. A policy that existed only on paper, or an investor check that could not be shown on request, would hold up the licence and the business with it.',
    team: [
      'Chief Operations Officer for three years, and the lead on the authorisation process and audit with the ASF.',
      'Led and mentored a cross-functional, distributed team.',
      'Coordinated product, engineering, legal counsel, the payment partner and technology providers through the authorisation.',
      'Set the KPIs and operating cadence the company ran on.',
    ],
    timeline: [
      ['Oct 2022', 'Joined as COO: a platform with a product and no licence, in a regulated market.'],
      ['Authorisation file', 'Penetration testing, the architecture review and the policy set the regulator examines: risk, complaints handling, conflicts of interest, business continuity and outsourcing.'],
      ['Onboarding', 'KYC and AML onboarding automated on LemonWay under PSD2: identity checks, bank linking and segregated fund flows, from about 45 to 8 minutes per investor.'],
      ['Investor protection', 'The flows ECSP requires on every retail account: an entry knowledge test, a loss-bearing simulation, key investment information sheets and the reflection period.'],
      ['Operations', 'Approval flows, exception handling, investor support and regulatory reporting, run on the KPIs and cadence Adrian set.'],
      ['25 Mar 2024', 'ASF decision: the ECSP licence is granted. Romania\'s fourth, and the second for real estate.'],
      ['Oct 2025', 'Three years as COO, with seven-figure investor funding placed through the platform during that tenure and every investor check ready for inspection.'],
    ],
    safeguards: [
      'Penetration testing and an architecture review with the regulator before authorisation.',
      'Investor money moved only through segregated flows at a licensed payment partner, under PSD2.',
      'ECSP investor protection on every retail account: entry knowledge test, loss-bearing simulation, key investment information sheet and reflection period.',
      'Every investor check documented and kept ready for inspection.',
    ],
    before: [
      ['Licence', 'None: a product without authorisation', 'ECSP licence, March 2024'],
      ['Onboarding per investor (internal measure)', 'about 45 minutes', 'about 8 minutes'],
    ],
    quotes: [],
    diagram: {
      nodes: [
        ['inv', 0, 0, 1, 'ext', 'Retail investor', 'Registers on the platform'],
        ['asf', 0, 3, 1, 'ext', 'ASF', 'Romania\'s financial regulator'],
        ['kyc', 1, 0, 1, 'sys', 'Automated onboarding', 'KYC, AML and bank linking at the payment partner'],
        ['test', 1, 1, 1, 'gate', 'Entry knowledge test', 'With a loss-bearing simulation'],
        ['kiis', 1, 2, 1, 'gate', 'Key investment information', 'Sheet and reflection period'],
        ['file', 1, 3, 1, 'sys', 'Authorisation file', 'Pen test, architecture review, policy set'],
        ['funds', 2, 0, 3, 'sys', 'Investment through segregated fund flows', 'Licensed payment partner, PSD2'],
        ['audit', 2, 3, 1, 'gate', 'ASF audit', 'Evidence, not intentions'],
        ['ops', 3, 0, 3, 'sys', 'Operating system for a regulated product', 'Approvals, exceptions, investor support, regulatory reporting'],
        ['lic', 3, 3, 1, 'out', 'ECSP licence', 'Granted 25 Mar 2024'],
      ],
      edges: [['inv', 'kyc'], ['kyc', 'test'], ['test', 'kiis'], ['kiis', 'funds'], ['funds', 'ops'], ['ops', 'lic', 'evidence'], ['asf', 'file'], ['file', 'audit'], ['audit', 'lic']],
      zones: [['ECSP, Regulation (EU) 2020/1503', ['kyc', 'test', 'kiis', 'funds', 'ops']]],
      m: ['inv', 'kyc', 'test', 'kiis', 'funds', 'ops', 'asf', 'file', 'audit', 'lic'],
    },
    links: [],
  },
  {
    slug: '3d-printing-factory-platform-mcp-server',
    title: 'From five 3D printers in an apartment to a 200+ 3D printer factory selling into 26 of the 27 EU member states',
    card: '3Descu: factory, platform and MCP server',
    summary: 'A 0-to-100 story. An EU start-up grant and five 3D printers in 2022; today one of the largest 3D printing factories in Eastern Europe (Romania Journal), an ISO 9001:2015 certified company with 200+ 3D printers, about 80% of non-physical work automated with AI, buyers in 26 of the 27 EU member states, a 57% net margin with no outside equity, its own quoting platform in four languages, and one of the first manufacturing MCP servers.',
    fig: 'x65', figLabel: 'turnover in three years, 57% net margin',
    facts: {
      Company: '3Descu (TREIDESCUPRINT SRL), on-demand 3D printing for engineering buyers',
      Role: 'Founder. Strategy, P&L, pricing, production and sales. Hired and trained the team. Sole engineer of the software, with AI coding agents.',
      Timeline: 'Founded June 2022. Platform built June to October 2026.',
      Status: 'Operating and growing. Platform and MCP server live.',
    },
    context: 'The business plan was written for a Master\'s in Entrepreneurship and won an EU start-up grant (about EUR 60K, ranked first among applicants). The factory started with five 3D printers in a small apartment in Targu Jiu. Within a year it pivoted from consumers to engineering buyers, and it became an approved and audited production partner of one of the largest on-demand manufacturing platforms in the EU.',
    problem: 'Sell custom manufacturing to engineers across Europe from a regional town, with a cross-functional team of 5. That means instant, trustworthy prices from a CAD file, a checkout that works in the buyer\'s language and currency, and operations that do not need a sales team to answer every request.',
    constraints: [
      'A cross-functional team of 5, so software has to replace headcount.',
      'Prices must be right: every quote is a commitment the factory has to honour at a margin.',
      'Export-led: about half of all orders go to German-speaking markets.',
      'Customer data from five sales channels, with GDPR and marketplace contract rules on who may be contacted.',
    ],
    built: [
      '<strong>The team and the operation.</strong> Adrian hired and trained the staff, on site and remotely, and wrote the SOPs and the ISO 9001 audit documentation. He is hands-on with every step: FDM and SLA production, 3D modelling and design for manufacturing.',
      '<strong>Instant quoting platform</strong> (quote.3descu.com): upload a 3D file, get mesh analysis in the browser (watertight check, volume, bounding box), a price in under a minute, payment by card, bank or PayPal, PDF offers, a customer portal and an admin back office. English, German, French and Dutch.',
      '<strong>An MCP server</strong> so AI assistants such as ChatGPT and Claude can quote real parts: 4 tools, keyless, rate-limited, prices calibrated on measured parts. Listed in the official MCP Registry as io.github.cadi27tech/3descu-quote, on Glama, and in 4 community directories through merged pull requests.',
      '<strong>A release gate</strong> of 120+ automated checkers running about 260K assertions on every release, with mutation-tested guards so a checker that stops catching errors is itself caught.',
      '<strong>A EUR 0 per month social publisher</strong> on GitHub Actions (public repo) that posts a full quarter\'s calendar on schedule: 45 published, 3 missed, and missed posts are never backfilled.',
      '<strong>A unified customer ledger</strong>: five sales channels merged into one audited ledger reconciled to within EUR 1, with GDPR and contract suppression rules enforced in code.',
      '<strong>AI customer replies with a person in the loop.</strong> AI drafts replies and quotes; a person approves every one. 70% go out without edits, and first response dropped from hours to minutes.',
      '<strong>A local vision model on the production floor.</strong> It checks first-layer photos and stops failed prints early, saving about 15 kg of filament a month, with no images leaving the factory.',
    ],
    flow: ['Engineer uploads a CAD file, or asks an AI assistant', 'Mesh analysed in the browser', 'Price from the calibrated pricing engine', 'Payment and order confirmation', 'Production, shipping and portal tracking'],
    results: [
      { n: '5 to 200+', l: '3D printers, from an apartment (2022) to a dedicated production hall' },
      { n: 'x65', l: 'turnover in three years, about EUR 190K in 2025, up 75% year on year, at a 57% net margin (public filings)' },
      { n: '2,000+', l: 'orders from 1,600+ buyers in 30 countries, including 26 of the 27 EU member states; 45% of orders ship to Germany; one in three from a returning customer' },
      { n: 'about 80%', l: 'of non-physical work automated with AI: quoting, orders, invoicing, the customer ledger and social publishing' },
      { n: '4.7/5', l: 'rating from 200+ verified B2B buyers' },
      { n: '~400', l: 'merged pull requests and 929 commits in under five months, solo, with 38 edge functions' },
      { n: '10', l: 'press articles within a week of the AI quoting launch, at zero ad spend' },
    ],
    reliability: 'Every release passes 120+ checkers and about 260K assertions. Public claims (counts, ratings, press) are checked by scripts for drift against the source data. 3Descu is an ISO 9001:2015 certified company and ranks 1st in Gorj county in three ListaFirme Topul Firmelor 2026 categories (professional and design services), based on filed accounts.',
    owns: [
      'Everything: code in its own repository, its own Supabase and Stripe accounts, no agency in the loop.',
      'A public MCP server and a public social-publishing agent that others can inspect.',
    ],
    stack: ['React', 'TypeScript', 'Supabase (PostgreSQL, Edge Functions)', 'Stripe', 'Model Context Protocol', 'GitHub Actions', 'Meta Graph API'],
    key: ['200+', '3D printers, from 5 in an apartment'],
    broken: 'A factory in a regional town, selling custom parts to engineers across Europe with a cross-functional team of 5. A buyer needed a trustworthy price from a CAD file without waiting for a person, customer records sat in five separate sales channels, and AI assistants had no way to ask the factory for a quote at all: a web form is not an interface a model can use.',
    cost: [
      'With a cross-functional team of 5, every request answered by hand is time taken from production.',
      'Five sales channels with different GDPR and marketplace contract rules on who may be contacted.',
      'No channel at all for the engineers who already ask AI assistants for help.',
    ],
    stakes: 'A wrong price either loses the order or loses money on it, and across 2,000+ orders the error compounds. The buyers are engineers who come back when the part and the price are right: one in three orders is from a returning customer.',
    team: [
      'Founder: strategy, P&L, pricing, production and sales.',
      'Hired and trained the staff, on site and digitally, with the SOPs and the ISO 9001 audit documentation he wrote. A cross-functional team of 5 (production, quality, design, sales and admin), plus external production, logistics, certification and creative partners.',
      'Hands-on across FDM and SLA production, 3D modelling, the full 3D workflow and design for manufacturing.',
      'Sole engineer of the software, directing parallel AI coding agents behind tests and review gates.',
    ],
    timeline: [
      ['2022', 'A business plan written for a Master\'s in Entrepreneurship wins an EU start-up grant (ranked first, about EUR 60K, non-repayable). Five 3D printers in an apartment in Targu Jiu. No outside equity.'],
      ['Jun 2022', 'Company registered, production starts on five 3D printers in the apartment.'],
      ['2023', 'From consumers to engineering buyers, and approved as a production partner of one of the largest on-demand manufacturing platforms in the EU.'],
      ['2023 to 2024', 'Team hired and trained on site and remotely, SOPs and ISO 9001 audit documentation written, production moved into a dedicated hall (2024). 3Descu is an ISO 9001:2015 certified company.'],
      ['Scale', 'Fleet past 200 3D printers and an export business: buyers in 26 of the 27 EU member states, 45% of orders shipping to Germany.'],
      ['1 Jun 2026', 'First commit of the quoting platform. 929 commits and ~400 merged pull requests follow in under five months.'],
      ['2 Oct 2026', 'The platform live in four languages: English, German, French and Dutch.'],
      ['18 Oct 2026', 'MCP server listed in the official MCP Registry; then Glama and 4 community directories through merged pull requests.'],
      ['21 to 25 Oct 2026', 'A zero-budget press launch: 10 articles in national, regional and international trade press within a week.'],
      ['Today', 'A 200+ 3D printer factory, one of the largest 3D printing factories in Eastern Europe (Romania Journal), turnover x65 in three years at a 57% net margin, 2,000+ orders from 1,600+ buyers in 30 countries, rated 4.7/5 by 200+ verified buyers.'],
    ],
    safeguards: [
      'ISO 9001:2015 certified company, with documented SOPs.',
      'GDPR and contract rules enforced in code: marketplace-sourced customer records are held suppression-only.',
      'e-Factura invoicing with EU VAT reverse charge for VIES-valid business buyers.',
      'Every release passes 120+ checkers and about 260K assertions; guards are mutation-tested, so a checker that stops catching errors is caught itself.',
      'Public claims (counts, ratings, press) are checked by scripts for drift against the source data.',
      'The MCP server is keyless and rate-limited, with prices calibrated on measured parts.',
    ],
    before: [
      ['3D printers', '5, in an apartment (2022)', '200+, in a dedicated production hall'],
      ['Turnover', '2022, the founding year', 'x65 by 2025, about EUR 190K, at a 57% net margin'],
      ['Customer records', 'Five separate sales channels', 'One ledger of 1,863 records, reconciled to within EUR 1'],
      ['Quotes for AI assistants', 'No channel', 'MCP server in the official MCP Registry'],
    ],
    quotes: ['buyer', 'press-gorjulazi', 'press-vocea', 'press-3dpi'],
    diagram: {
      nodes: [
        ['eng', 0, 0, 1, 'ext', 'Engineer', 'Uploads a CAD file'],
        ['ai', 0, 1, 1, 'ext', 'ChatGPT or Claude', 'Asks for a price'],
        ['chan', 0, 3, 1, 'ext', 'Five sales channels', 'Direct and marketplace buyers'],
        ['mesh', 1, 0, 1, 'sys', 'Mesh analysis', 'In the browser: watertight, volume, size'],
        ['mcp', 1, 1, 1, 'sys', 'MCP server', '4 tools, keyless, rate-limited'],
        ['ledger', 1, 3, 1, 'sys', 'Customer ledger', '1,863 records, GDPR rules in code'],
        ['price', 2, 0, 2, 'sys', 'Calibrated pricing engine', 'Prices from measured parts, in 4 languages'],
        ['einv', 2, 3, 1, 'sys', 'e-Factura invoicing', 'EU VAT reverse charge'],
        ['pay', 3, 0, 1, 'sys', 'Checkout and offer', 'Card, bank or PayPal, PDF offer'],
        ['portal', 3, 1, 1, 'sys', 'Customer portal', 'Order status and files'],
        ['prod', 4, 0, 2, 'live', 'Production', '200+ 3D printers, FDM and SLA, ISO 9001:2015'],
      ],
      edges: [['eng', 'mesh'], ['ai', 'mcp'], ['mesh', 'price'], ['mcp', 'price'], ['price', 'pay'], ['pay', 'portal'], ['pay', 'prod'], ['chan', 'ledger'], ['ledger', 'einv']],
      zones: [['Every release: 120+ checkers, about 260K assertions', ['mesh', 'mcp', 'ledger', 'price', 'einv', 'pay', 'portal']]],
      m: ['eng', 'mesh', 'ai', 'mcp', 'price', 'pay', 'portal', 'prod', 'chan', 'ledger', 'einv'],
    },
    links: [
      { href: 'https://quote.3descu.com', label: 'The quoting platform' },
      { href: 'https://registry.modelcontextprotocol.io/v0/servers?search=3descu', label: 'MCP Registry entry' },
      { href: 'https://github.com/cadi27tech/3descu-social-agent', label: 'Social publishing agent (GitHub)' },
      { href: '/press/', label: 'Press coverage' },
    ],
  },
  {
    slug: 'hubspot-to-xero-multi-entity-invoicing',
    title: 'HubSpot to Xero invoicing across 3 legal entities and 4 currencies',
    card: 'HubSpot to Xero, multi-entity invoicing',
    summary: 'Automation that moves real money: closed deals become approved Xero invoices in the right legal entity and currency, emailed to the customer and chased until paid. Live since April 2026, about 52 invoices a month under signed approvals.',
    fig: '3 entities', figLabel: '4 currencies, live since April 2026',
    facts: {
      Client: 'Multi-entity B2B software reseller (US, UK and EU companies), delivered through M.A. Whately & Co.',
      Role: 'Architect and builder',
      Timeline: 'Designed February 2026, live 15 April 2026, hardening release 15 September 2026',
      Status: 'Live in production',
    },
    context: 'A software reseller trades through three legal entities in the US, the UK and the EU, each with its own Xero organisation. Sales run in HubSpot. Customer payments had been collected through the CRM\'s own payments product, with fees on every invoice.',
    problem: 'Turn every Closed Won deal into a correct draft invoice in the right Xero organisation and currency, route it through finance approval, email the customer without landing in spam, and chase payment, without anyone re-keying a deal.',
    constraints: [
      'Three ledgers, four currencies, different account codes per entity.',
      'Finance must approve every invoice before a customer sees it.',
      'Deals with several invoices are normal, so duplicates must be impossible, not just unlikely.',
      'A clear scope rule agreed with the business: only Closed Won deals with a HubSpot invoice attached.',
    ],
    built: [
      '<strong>Eight n8n workflows, 119 nodes</strong>: a router, a deal-bundle fetcher, a transformer, a Xero draft creator, an approval watcher, payment reminders, a retry queue and a global error handler.',
      '<strong>Signed approvals.</strong> Finance approves through HMAC-signed links; the watcher verifies the signature before anything is sent.',
      '<strong>Idempotency and a dead-letter queue.</strong> State lives in Supabase, every write is keyed, and failed jobs retry up to five times before landing in a queue a human reviews.',
      '<strong>Customer email via the company\'s own mailbox</strong> rather than the ledger\'s mailer, to stay out of spam folders. Reminders at 7 days before, on the due date, and 14 days overdue.',
    ],
    flow: ['Deal marked Closed Won in HubSpot', 'Routed to the right legal entity and currency', 'Draft invoice created in that Xero organisation', 'Finance approves through a signed link', 'Customer emailed, then reminded until paid'],
    results: [
      { n: '212+', l: 'invoices processed by September 2026 (about 52 a month)' },
      { n: '3', l: 'Xero organisations and 4 currencies from one CRM' },
      { n: '9', l: 'bugs found and fixed in a pre-launch audit (2 critical), plus 18 edge cases covered and a 15-item go-live checklist' },
      { n: 'USD 4-7K', l: 'estimated payment fees avoided in the first five months (estimate; rates not independently verified)' },
    ],
    reliability: 'A 49-assertion test harness shipped with the September hardening release. In production, a wrong EU revenue account code that had been in place since go-live was found and corrected, with about EUR 42K flagged for reclassification. A proposed bulk void list of about USD 20.8K was held back because it was unsafe: the system flags, a human decides.',
    owns: [
      'The workflows, the state database and the credentials, in the client\'s own accounts.',
      'A runbook, the deploy procedure, the go-live checklist and the test harness.',
    ],
    stack: ['n8n', 'HubSpot API', 'Xero API (3 tenants, OAuth2)', 'Supabase (PostgreSQL)', 'HMAC webhooks', 'Microsoft Outlook'],
    key: ['212+', 'invoices processed by September 2026'],
    broken: 'Sales ran in HubSpot, the books in three Xero organisations. The manual route from the CRM into the ledgers had broken after a change of accountant, and customer payments went through the CRM\'s own payments product, with fees on every invoice.',
    cost: [
      'Fees on every invoice paid through the CRM\'s payments product.',
      'Deals re-keyed by hand into three ledgers, in four currencies, with different account codes per entity.',
      'An invoice that is never raised is revenue that is never collected.',
    ],
    stakes: 'Real money in three legal entities. A duplicate invoice to a customer, an invoice in the wrong entity or currency, or a wrong revenue account would reach the client\'s books and its customers.',
    team: [
      'Architect and builder of the system.',
      'Delivered directly, billed through M.A. Whately & Co., not through Upwork.',
      'Scope rule agreed with the business up front: only Closed Won deals with a HubSpot invoice attached.',
      'Finance stays the approver: nothing reaches a customer without its sign-off.',
    ],
    timeline: [
      ['Before', 'The manual route into Xero broken, and payment fees on every invoice.'],
      ['Feb 2026', 'Designed: one CRM, three Xero organisations, four currencies, and the scope rule.'],
      ['Pre-launch', 'Audit of the build: 9 bugs found and fixed (2 critical), 18 edge cases covered, a 15-item go-live checklist green.'],
      ['15 Apr 2026', 'Live in production.'],
      ['Apr to Sep 2026', 'Steady state at about 52 invoices a month; 212+ processed by September.'],
      ['In production', 'A wrong EU revenue account code in place since go-live found and corrected, with about EUR 42K flagged for reclassification. A proposed bulk void list of about USD 20.8K held back as unsafe.'],
      ['15 Sep 2026', 'Hardening release, shipped with a 49-assertion test harness.'],
    ],
    safeguards: [
      'Finance approves through HMAC-signed links; the watcher verifies the signature before anything is sent.',
      'HMAC-SHA256 on the Xero webhook, idempotency through a payload hash and a unique index on the invoice ID, so a retry never doubles an invoice.',
      'Failed jobs retry up to five times, then land in a dead-letter queue a person reviews.',
      'Invoices routed by currency to the right legal entity; UK VAT applied on GBP invoices only.',
      'The system flags, a human decides: an unsafe bulk void list was held back, not executed.',
    ],
    before: [
      ['Deal to invoice', 'A manual route, broken after a change of accountant', 'Automated, live since 15 April 2026'],
      ['Customer payment fees', 'Charged on every invoice by the CRM\'s payments product', 'An estimated USD 4-7K avoided in five months (estimate)'],
    ],
    quotes: ['travel'],
    diagram: {
      nodes: [
        ['deal', 0, 0, 1, 'ext', 'HubSpot deal', 'Closed Won, invoice attached'],
        ['router', 1, 0, 1, 'sys', 'Router', 'Picks the entity and currency'],
        ['fetch', 1, 1, 1, 'sys', 'Deal bundle fetcher', 'One deal, several invoices'],
        ['tf', 1, 2, 1, 'sys', 'Transformer', 'Account codes per entity'],
        ['draft', 1, 3, 1, 'sys', 'Xero draft creator', 'Every write keyed'],
        ['dlq', 2, 0, 2, 'sys', 'Retry and dead-letter queue', '5 retries, then a person reviews'],
        ['xero', 2, 3, 1, 'ext', 'Xero, 3 organisations', 'US, UK and EU, 4 currencies'],
        ['state', 3, 0, 2, 'sys', 'State database', 'Payload hash, unique invoice index'],
        ['ok', 3, 3, 1, 'gate', 'Finance approves', 'HMAC-signed link'],
        ['remind', 4, 2, 1, 'sys', 'Payment reminders', '7 days before, due date, 14 days overdue'],
        ['mail', 4, 3, 1, 'live', 'Customer emailed', 'From the company mailbox'],
      ],
      edges: [['deal', 'router'], ['router', 'fetch'], ['fetch', 'tf'], ['tf', 'draft'], ['draft', 'xero'], ['draft', 'dlq', 'on failure', 'x'], ['dlq', 'state'], ['xero', 'ok'], ['ok', 'mail'], ['mail', 'remind']],
      zones: [['n8n: 8 workflows, 119 nodes', ['router', 'fetch', 'tf', 'draft']]],
      m: ['deal', 'router', 'fetch', 'tf', 'draft', 'xero', 'ok', 'mail', 'remind', 'dlq', 'state'],
    },
    links: [],
  },
  {
    slug: 'eu-sovereign-financial-reporting-platform',
    title: 'An EU-sovereign, multi-tenant financial reporting platform for the education sector',
    card: 'EU-sovereign financial reporting platform',
    summary: 'An EU-sovereign financial reporting platform with no US-owned service in the stack: self-hosted in the Netherlands, Microsoft sign-in, Exact Online ledgers turned into board-ready reports for education organisations, and tenant isolation proven by tests.',
    fig: '5/5', figLabel: 'isolation policies caught by mutation tests',
    facts: {
      Client: 'Dutch education-sector finance platform',
      Role: 'Architect and builder. Hourly and fixed-price phases.',
      Timeline: 'Infrastructure from August 2026, reporting checked live 16 October 2026, collaboration workspace in build',
      Status: 'Reporting checked live on demo data; next module in build',
    },
    context: 'A Dutch client serving education organisations needed a platform to replace manual reporting: profit and loss, balance sheet and cash flow from each organisation\'s ledger, explained in plain language for board members who are not accountants.',
    problem: 'Many organisations on one platform, each seeing only its own numbers, with infrastructure that stays in the EU and under the client\'s control. A data leak between tenants would end the product.',
    constraints: [
      'Self-hosted in the Netherlands, on infrastructure the client controls, with no US-owned service anywhere in the stack.',
      'Strict tenant isolation, enforced in the database rather than the application.',
      'Sign-in with the organisations\' existing Microsoft accounts.',
      'Fixed budgets per phase.',
    ],
    built: [
      '<strong>A regulated pilot, designed up front.</strong> Adrian designed the pilot across three organisation types (a bookkeeping firm, an audit firm and school boards), raised the need for a data processing agreement per firm before anyone asked, and wrote the security brief for their IT teams. Both firms approved.',
      '<strong>Self-hosted core</strong> on a Dutch VPS with Docker Compose: Supabase (PostgreSQL with row-level security), n8n, Caddy for TLS, encrypted off-site backups, ledger tokens encrypted at rest and secrets kept encrypted.',
      '<strong>Microsoft Entra ID single sign-on</strong> bridged into the database\'s own session tokens, so the isolation rules apply to every query.',
      '<strong>Exact Online sync</strong> (read-only) on a schedule, and a report builder driven by the client\'s own chart-of-accounts workbook, so finance stays the source of truth for structure.',
      '<strong>Reporting</strong>: profit and loss, balance sheet and cash flow with drill-down to ledger transactions, per-tenant branding, and a plain-language AI explainer clearly labelled as beta.',
    ],
    flow: ['Ledger data read from Exact Online', 'Synced into each tenant\'s isolated space', 'Structured by the client\'s chart-of-accounts workbook', 'Reports with drill-down to transactions', 'Plain-language explanation for the board'],
    results: [
      { n: '52/52', l: 'sign-in end-to-end tests, including link reuse, expiry, replay and a five-strike lockout' },
      { n: '5/5', l: 'row-level security policies caught when deliberately broken (mutation tests)' },
      { n: '19.0 h', l: 'for the infrastructure phase, inside its 15 to 22 hour band' },
      { n: '16.0 h', l: 'fixed price for the reporting phase against a 22.5 hour estimate' },
    ],
    reliability: 'Twenty-six migrations and 16 SQL test files, including cross-tenant leak tests that try to read another tenant\'s rows and must fail. Production lessons are written down as they happen (137 so far), so the next engineer inherits them. Each phase came in at or under budget, and the next module was won at a fixed price.',
    owns: [
      'The servers, the database and the backups, in its own EU accounts.',
      'The architecture document, migrations, test suites and the numbered lessons log.',
    ],
    stack: ['Next.js 15', 'Supabase (self-hosted PostgreSQL, RLS)', 'n8n (self-hosted)', 'Docker Compose', 'Caddy', 'Microsoft Entra ID', 'Exact Online API'],
    key: ['52/52', 'sign-in end-to-end tests pass'],
    broken: 'Board reporting was manual: profit and loss, balance sheet and cash flow assembled from each organisation\'s ledger, for board members who are not accountants. There was no shared platform, and any platform had to keep every organisation\'s numbers apart.',
    cost: [
      'Manual reporting for every organisation, every period.',
      'Reports shaped for accountants, read by boards without that background.',
      'A data leak between tenants would end the product before it started.',
    ],
    stakes: 'Many organisations on one platform, each allowed to see only its own numbers. One cross-tenant leak would end the product, and a single US-owned service anywhere in the stack would break the sovereignty requirement.',
    team: [
      'Architect and builder, on hourly and fixed-price phases.',
      'Designed the pilot across three organisation types: a bookkeeping firm, an audit firm and school boards. Both firms approved.',
      'Raised the need for a data processing agreement with each participating firm before the pilot, before anyone asked.',
      'Wrote a security overview for the pilot firms\' IT and security teams.',
    ],
    timeline: [
      ['Before', 'Manual board reporting, and a requirement that no US-owned service appears anywhere in the stack.'],
      ['Aug 2026', 'Infrastructure phase: a Dutch VPS the client controls, self-hosted Supabase and n8n, Caddy for TLS, encrypted off-site backups. Closed at 19.0 hours, inside its 15 to 22 hour band.'],
      ['Sign-in', 'Microsoft Entra ID single sign-on bridged into the database\'s own session tokens, so the isolation rules apply to every query. 52 of 52 end-to-end sign-in tests.'],
      ['Isolation', '26 migrations and 16 SQL test files, including cross-tenant leak tests that must fail. 5 of 5 row-level security policies caught when deliberately broken.'],
      ['Reporting', 'Read-only Exact Online sync and a report builder driven by the client\'s own chart-of-accounts workbook. Fixed price of 16.0 hours against a 22.5 hour estimate.'],
      ['16 Oct 2026', 'Reporting checked live on demo data, with drill-down to ledger transactions.'],
      ['19 Oct 2026', 'The next module, a collaboration workspace, won at a fixed price. In build.'],
    ],
    safeguards: [
      'No US-owned service anywhere in the stack, on infrastructure the client controls.',
      'Tenant isolation enforced in the database with row-level security, not in the application, and proven by tests that try to read another tenant\'s rows.',
      'Ledger tokens encrypted at rest, secrets kept encrypted, encrypted nightly off-site backups.',
      'Exact Online is read-only, and nothing writes to the ledger without human approval.',
      'A data processing agreement raised with each participating firm before the pilot.',
      'The AI explainer is clearly labelled as beta, and 137 production lessons are logged so the next engineer inherits them.',
    ],
    before: [
      ['Board reporting', 'Manual, per organisation', 'P&L, balance sheet and cash flow with drill-down, per tenant'],
      ['Infrastructure phase', '15 to 22 hour band', '19.0 hours'],
      ['Reporting phase', '22.5 hour estimate', '16.0 hours, fixed price'],
    ],
    quotes: ['plc'],
    diagram: {
      nodes: [
        ['exact', 0, 0, 1, 'ext', 'Exact Online', 'Each organisation\'s ledger'],
        ['users', 0, 2, 1, 'ext', 'Board and finance users', 'Existing Microsoft accounts'],
        ['sync', 1, 0, 1, 'sys', 'Read-only sync', 'n8n, on a schedule'],
        ['sso', 1, 2, 1, 'gate', 'Entra ID sign-in', 'Bridged to database sessions'],
        ['db', 2, 0, 3, 'sys', 'Postgres with row-level security', 'One isolated space per tenant'],
        ['coa', 2, 3, 1, 'ext', 'Chart-of-accounts workbook', 'The client\'s own structure'],
        ['rep', 3, 0, 2, 'sys', 'Reports', 'P&L, balance sheet, cash flow, drill-down'],
        ['ai', 3, 2, 1, 'sys', 'AI explainer', 'Plain language, labelled beta'],
        ['bak', 3, 3, 1, 'sys', 'Encrypted backups', 'Nightly, off-site, in the EU'],
        ['board', 4, 0, 3, 'out', 'Board-ready report', 'Per-tenant branding'],
      ],
      edges: [['exact', 'sync'], ['users', 'sso'], ['sync', 'db'], ['sso', 'db'], ['coa', 'db', 'structure'], ['db', 'rep'], ['rep', 'ai'], ['ai', 'board'], ['rep', 'board', '', 'd'], ['db', 'bak', 'nightly', 'xd']],
      zones: [['Self-hosted in the Netherlands, no US-owned service', ['sync', 'sso', 'db', 'rep', 'ai']]],
      m: ['users', 'sso', 'exact', 'sync', 'coa', 'db', 'rep', 'ai', 'board', 'bak'],
    },
    links: [],
  },
  {
    slug: 'xero-prepayment-journals-automation',
    title: 'Xero prepayment journals for a tour operator, validated 107/107 against the bookkeeper',
    card: 'Tour-operator Xero prepayments, 107/107',
    summary: 'Supplier bills read, coded and moved from prepayments to expense by arrival month, as draft journals the bookkeeper approves. Matched the bookkeeper\'s own entries 107 of 107 before go-live.',
    fig: '107/107', figLabel: 'match against the bookkeeper\'s manual entries',
    facts: {
      Client: 'Irish tour operator, delivered through M.A. Whately & Co.',
      Role: 'Architect and builder',
      Timeline: 'Rehearsed on the Xero demo company, live 16 October 2026',
      Status: 'Live, running every morning',
    },
    context: 'A tour operator pays accommodation suppliers in advance. Each month the bookkeeper typed references and descriptions onto supplier bills by hand and split VAT across several rates, then moved prepaid costs to expense according to each tour\'s arrival month.',
    problem: 'Automate the coding and the month-end prepayment journals without ever posting something the bookkeeper would not have posted. A wrong journal in a client\'s ledger is worse than no automation.',
    constraints: [
      '59 suppliers with different invoice layouts and multiple VAT rates (Irish and UK).',
      'Nothing posts without the bookkeeper: journals stay in draft until approved.',
      'Releases must be impossible to run twice for the same month.',
    ],
    built: [
      '<strong>Layout-free bill reading</strong> that validates its own arithmetic against the VAT table on the bill before it trusts a figure.',
      '<strong>A Xero sync</strong> that writes references and descriptions onto matching unpaid bills, and maintains a running draft journal moving prepayments to expense by arrival month.',
      '<strong>A review list</strong> for anything uncertain, and an email to the bookkeeper whenever a run fails.',
      '<strong>A month-end release</strong> with a guard against double release, scheduled on GitHub Actions every morning with the ledger credentials encrypted in secrets.',
    ],
    flow: ['Supplier bill arrives in Xero', 'Fields read and VAT arithmetic checked', 'Reference and description written to the bill', 'Draft prepayment journal updated by arrival month', 'Bookkeeper reviews and posts at month end'],
    results: [
      { n: '107/107', l: 'match against the bookkeeper\'s own entries on the comparison set, before go-live' },
      { n: '271', l: 'bills scanned in the live dry run with nothing changed' },
      { n: '10/10', l: 'daily production runs green in the first ten days' },
    ],
    reliability: 'The system was rehearsed on the Xero demo company, compared field by field against the bookkeeper\'s manual work, then dry-run on the live ledger with writes disabled. Only then did it go live. Uncertain cases go to a review list instead of a guess.',
    owns: [
      'The repository, the schedule and the encrypted credentials.',
      'A runbook and a rehearsal log the bookkeeper and the firm can follow.',
    ],
    stack: ['Python 3.12', 'Xero Accounting API (OAuth2)', 'GitHub Actions', 'pypdf'],
    key: ['10/10', 'daily production runs green'],
    broken: 'Month-end ran on hand-typing. The bookkeeper keyed references and descriptions onto supplier bills, split VAT across several rates, and moved prepaid accommodation costs to expense according to each tour\'s arrival month.',
    cost: [
      'Bills from 59 accommodation suppliers, each with its own layout, coded by hand every month.',
      'VAT split by hand across the Irish 9%, 13.5% and 23% rates and the UK 20% rate.',
      'A month-end journal that depended on one person getting every arrival month right.',
    ],
    stakes: 'A wrong journal in a client\'s ledger is worse than no automation. Anything the system writes has to be something the bookkeeper would have written, and nothing posts without the bookkeeper.',
    team: [
      'Architect and builder, delivered through M.A. Whately & Co.',
      'The bookkeeper stays the approver: journals stay in draft until approved.',
      'Acceptance was the bookkeeper\'s own manual entries, compared field by field before go-live.',
    ],
    timeline: [
      ['Before', 'References, descriptions, VAT splits and the prepayment journal all done by hand.'],
      ['Rehearsal', 'The full flow rehearsed on the Xero demo company.'],
      ['Comparison', 'Matched the bookkeeper\'s own entries 107 of 107 on the comparison set.'],
      ['Dry run', '271 bills scanned on the live ledger with writes disabled. Nothing changed.'],
      ['16 Oct 2026', 'Live. The first production draft journal generated on schedule.'],
      ['25 Oct 2026', '10 of 10 daily production runs green, every morning on GitHub Actions.'],
    ],
    safeguards: [
      'Journals stay in draft until the bookkeeper approves them.',
      'The reader validates the arithmetic against the VAT table on the bill before it trusts a figure.',
      'A guard makes a month-end release impossible to run twice for the same month.',
      'Uncertain cases go to a review list instead of a guess, and the bookkeeper is emailed whenever a run fails.',
      'Ledger credentials AES-256 encrypted in repository secrets, with single-copy token discipline.',
    ],
    before: [
      ['Bill references and descriptions', 'Typed by hand', 'Written by the daily sync'],
      ['Prepayment journal', 'Built by hand at month end', 'A running draft, updated every morning'],
      ['Match against the bookkeeper', 'Not compared', '107 of 107 before go-live'],
    ],
    quotes: ['media-1'],
    diagram: {
      nodes: [
        ['bill', 0, 0, 2, 'ext', 'Supplier bill in Xero', '59 suppliers, any layout'],
        ['sched', 0, 3, 1, 'ext', 'GitHub Actions', 'Every morning, encrypted secrets'],
        ['read', 1, 0, 2, 'sys', 'Layout-free bill reader', 'Checks its own VAT arithmetic'],
        ['review', 1, 2, 1, 'gate', 'Review list', 'Uncertain cases, never a guess'],
        ['fail', 1, 3, 1, 'gate', 'Failure email', 'To the bookkeeper'],
        ['write', 2, 0, 2, 'sys', 'Reference and description', 'Written onto the unpaid bill'],
        ['jr', 3, 0, 2, 'sys', 'Running draft journal', 'Prepayments to expense by arrival month'],
        ['ok', 4, 0, 2, 'gate', 'Bookkeeper approves', 'At month end'],
        ['rel', 5, 0, 2, 'live', 'Month-end release', 'Guarded against double release'],
      ],
      edges: [['bill', 'read'], ['sched', 'read', 'runs'], ['sched', 'fail', 'on failure', 'x'], ['read', 'review', 'uncertain', 'x'], ['read', 'write'], ['write', 'jr'], ['jr', 'ok'], ['ok', 'rel']],
      zones: [['Daily run: drafts only, nothing posts', ['read', 'review', 'write', 'jr']]],
      m: ['sched', 'fail', 'bill', 'read', 'review', 'write', 'jr', 'ok', 'rel'],
    },
    links: [],
  },
  {
    slug: 'hotel-group-daily-revenue-reporting',
    title: 'Daily revenue reporting for a 5-hotel group, matched to the accountants cell by cell',
    card: '5-hotel daily revenue reporting',
    summary: 'Six daily reports for five hotels, built from the property-management and point-of-sale exports and matched to the accounting team\'s own figures, cell by cell, for every hotel.',
    fig: '5 hotels', figLabel: 'matched to accounting, cell by cell',
    facts: {
      Client: 'Hospitality group operating in Spain and Romania',
      Role: 'Architect and builder.',
      Timeline: 'March to April 2026',
      Status: 'Delivered, with a cloud pipeline for daily runs',
    },
    context: 'A hospitality group with five properties and about 388 rooms produced its daily revenue reports by hand, combining exports from its property-management and point-of-sale systems into the accounting team\'s templates.',
    problem: 'Produce the six daily reports automatically, and make them match what the accountants would have produced, down to each cell. A report that is close is not a report finance can use.',
    constraints: [
      'Different systems are the source of truth for different lines, and the accountants decide which.',
      'Internal and voucher entries must be excluded, or revenue is overstated.',
      'Source documents sometimes arrive late or not at all.',
    ],
    built: [
      '<strong>Source rules agreed with the accountants</strong> line by line: which export feeds each row, what is excluded, and which values they still fill by hand.',
      '<strong>Report generation</strong> into the accounting team\'s existing templates, so nothing about their workflow changed except the typing.',
      '<strong>A cloud pipeline</strong>: exports arrive by email, an n8n flow hands them to a Cloud Run job, outputs land in Cloud Storage. Missing documents trigger an alert, and a manual upload resumes the run.',
      '<strong>Follow-on work</strong> for the same group: guest e-invoicing extended from Spain to Romania (e-Factura), across 3 legal entities and 3 invoice series with multiple VAT rates, including a WhatsApp AI agent that looks up the stay and returns the PDF invoice.',
    ],
    flow: ['Property and point-of-sale exports arrive by email', 'Pipeline checks every expected document is present', 'Source rules applied row by row', 'Reports written into the accounting templates', 'Accountants review; missing inputs raise an alert'],
    results: [
      { n: '5/5', l: 'hotels matched to the accounting team\'s figures cell by cell (27 to 29 March 2026)' },
      { n: '100%', l: 'point-of-sale match on three test days' },
      { n: '2', l: 'errors found in the existing manual process' },
      { n: '6', l: 'reports a day for about 388 rooms' },
    ],
    reliability: 'Acceptance was the accountants\' own numbers, not a sample check: every cell for every hotel had to match before the reports were trusted. The pipeline never fills a gap with a guess; a missing source document stops the run and asks for it.',
    owns: [
      'The templates, the documented source rules and the pipeline in its own cloud account.',
    ],
    stack: ['Python', 'n8n', 'Google Cloud Run', 'Google Cloud Storage', 'Gmail API', 'Excel templates'],
    key: ['100%', 'point-of-sale match on three test days'],
    broken: 'Six daily revenue reports for five hotels and about 388 rooms were built by hand, combining exports from the property-management and point-of-sale systems into the accounting team\'s templates.',
    cost: [
      'Six reports a day, typed from exports.',
      'Internal and voucher entries had to be excluded by hand, or revenue was overstated.',
      'The build found 2 errors in the existing manual process.',
    ],
    stakes: 'A report that is close is not a report finance can use. The accountants\' own figures were the acceptance test, cell by cell, for every hotel.',
    team: [
      'Architect and builder; the contract was rated five stars on Upwork.',
      'Source rules agreed line by line with the accounting team: which export feeds each row, what is excluded, and which values they still fill by hand.',
      'Follow-on work for the same group: guest e-invoicing extended from Spain to Romania.',
    ],
    timeline: [
      ['Before', 'Six reports a day assembled by hand from two systems\' exports.'],
      ['Mar 2026', 'Source rules agreed with the accountants, row by row.'],
      ['27 to 29 Mar 2026', 'All 5 hotels matched to the accounting team\'s figures cell by cell; point-of-sale figures matched 100% on three test days.'],
      ['24 Apr 2026', 'Cloud pipeline built: exports arrive by email, an n8n flow identifies each PDF, a Cloud Run job generates the reports per hotel once the set is complete, and a 13:00 alert tells accounting what is missing.'],
      ['Follow-on', 'Guest e-invoicing extended to Romania\'s e-Factura across 3 legal entities and 3 invoice series, with a WhatsApp AI agent that looks up the stay and returns the PDF invoice.'],
      ['Delivered', 'Reports in the accountants\' own templates, a cloud pipeline for daily runs, documented source rules.'],
    ],
    safeguards: [
      'Acceptance was the accountants\' own numbers: every cell for every hotel had to match before the reports were trusted.',
      'Internal and voucher entries excluded by rule, so revenue is never overstated.',
      'The pipeline never fills a gap with a guess: a missing document stops the run, accounting is alerted at 13:00, and a manual upload resumes it.',
      'Reports land in the accounting team\'s existing templates, so their review step did not change.',
    ],
    before: [
      ['Daily revenue reports', 'Built by hand from exports', '6 a day, generated, for 5 hotels'],
      ['Point-of-sale figures', 'Copied by hand', '100% match on three test days'],
    ],
    quotes: ['nicolas'],
    diagram: {
      nodes: [
        ['pms', 0, 0, 1, 'ext', 'Property-management export', 'By email, every day'],
        ['pos', 0, 1, 1, 'ext', 'Point-of-sale export', 'By email, every day'],
        ['guest', 0, 3, 1, 'ext', 'Hotel guest', 'Asks on WhatsApp'],
        ['intake', 1, 0, 2, 'sys', 'n8n intake', 'Identifies every PDF, checks the set is complete'],
        ['alert', 1, 2, 1, 'gate', 'Missing-document alert', '13:00, to accounting'],
        ['agent', 1, 3, 1, 'sys', 'WhatsApp AI agent', 'Looks up the stay'],
        ['run', 2, 0, 2, 'sys', 'Cloud Run job', 'Source rules applied row by row'],
        ['up', 2, 2, 1, 'gate', 'Manual upload', 'Resumes the run'],
        ['inv', 2, 3, 1, 'out', 'Guest invoice PDF', 'e-Factura, 3 entities, 3 series'],
        ['tpl', 3, 0, 2, 'sys', 'Accounting templates', '6 reports a day, about 388 rooms'],
        ['acc', 4, 0, 2, 'gate', 'Accountants review', '5 of 5 hotels matched cell by cell'],
      ],
      edges: [['pms', 'intake'], ['pos', 'intake'], ['intake', 'alert', 'missing', 'x'], ['alert', 'up'], ['up', 'run', 'resume'], ['intake', 'run'], ['run', 'tpl'], ['tpl', 'acc'], ['guest', 'agent'], ['agent', 'inv']],
      zones: [['Daily pipeline: Gmail, n8n, Cloud Run, Cloud Storage', ['intake', 'alert', 'run', 'up', 'tpl']]],
      m: ['pms', 'pos', 'intake', 'alert', 'up', 'run', 'tpl', 'acc', 'guest', 'agent', 'inv'],
    },
    links: [],
  },
];

// Partners page (/partners/): Adrian as the white-label or co-branded AI and automation division of a firm that serves many small and mid-size businesses.
// Offer basis: research/08 s4 + s6.1, research/09b s4a; see deliverables/partners/notes.md.
// No prices anywhere on the site (Adrian, 27 Oct 2026): engagements are scoped per partner after discovery.
// Proof: the accountancy case study above. No client staff names.
export const partners = {
  h: 'An AI and automation division for your firm, without hiring one',
  lede: 'For firms whose clients are small and mid-size businesses: accounting and bookkeeping practices, digital and marketing agencies, IT and managed-service providers, consultancies and software implementation partners. Adrian builds and runs the AI service line under your brand or alongside it: the automations your clients pay for, the systems behind them, the staff training and the controls your clients expect. The model is already live at an Irish chartered accountancy firm, where the service line went from no AI offer to a client platform, a published offer and an AI Academy.',
  gets: [
    { icon: 'line', h: 'An AI service line with its own offer', p: 'A named AI and automation offer on your website, a price list your team can quote and a proposal brief for each client scenario. At the reference firm this went from no AI offer to a published offer inside a year.', proof: 'Offer published; automation clients in Ireland, the UK and the US', keep: 'Your brand, your pricing, your client relationship' },
    { icon: 'money', h: 'Automations your clients pay for', p: 'Supplier bills read by AI and drafted in the ledger, CRM deals turned into approved invoices, client onboarding, lead routing, reporting and credit control. Delivered under your name, sold as recurring work.', proof: 'HubSpot to Xero across 3 legal entities live since April 2026; prepayments matched 107 of 107', keep: 'Recurring revenue per client, delivered under your name' },
    { icon: 'data', h: 'Operations that run on clean data', p: 'Client records audited and moved into one schema, recurring tasks generated from the services each client buys, billing and follow-ups on a schedule, and a dashboard for every team member.', proof: '587 client records rebuilt in 3,172 writes with 0 failures', keep: 'One client list the whole team trusts' },
    { icon: 'people', h: 'A team that uses AI safely', p: 'A live session with demos for the whole team, an academy of lessons and prompts written for your own work, and an AI use policy staff can follow.', proof: 'Full team (10+) trained at the reference firm; 8 lessons, 48 prompts', keep: 'Lessons, prompts and a policy your staff keep using' },
    { icon: 'shield', h: 'Controls your clients can sign off', p: 'EU-only AI processing where the data needs it, identity checks before an account opens, an audit trail on every action and a person approving anything that moves money. Built into the software, not left to a policy document.', proof: 'Romania\'s 4th ECSP crowdfunding licence, with Adrian as lead on the audit', keep: 'Controls your clients, insurer and auditor can read' },
    { icon: 'gear', h: 'One senior owner, not a vendor queue', p: 'Scoping, build, training and support in one seat, reporting to a founder or partner. Former FinTech COO, so the operating side of a service line is covered as well as the code.', proof: 'Client platform from first commit to production in 10 days', keep: 'Code, accounts and runbooks in your name' },
  ],
  steps: [
    { tag: 'Discovery', when: 'Weeks 1 to 2', p: 'A session with the founders or partners, a look at the stack (CRM, ledger, inbox and the tools in use) and three client scenarios. Out of it: a written plan, the first pilot chosen and the working model agreed: white-label, co-branded or referral.' },
    { tag: 'Pilot', when: 'Weeks 3 to 8', p: 'One flow live for one client, or one internal process for your team, behind approvals and a test set built from real documents. Accuracy and hours saved are measured before anyone funds more.' },
    { tag: 'Rollout', when: 'Months 3 to 6', p: 'The pilot becomes an offer you sell: a proposal brief, an onboarding checklist and a staff session. Each new client automation reuses the same controls and tests.' },
    { tag: 'Handover', when: 'Any time', p: 'Code, accounts, runbooks and the test suite sit in your name from day one. You run it with an optional retainer, or Adrian stays on as the lead of the division.' },
  ],
  safeguards: [
    'EU-only AI processing, enforced in code: EU-hosted infrastructure and EU model endpoints with data caching disabled. A non-EU model is an opt-in fallback, never a silent one.',
    'An AML gate: a client account cannot be opened until the identity check is verified.',
    'An audit trail on every action: who uploaded, what the AI read, who approved and what was posted, with retention rules agreed in writing.',
    'Human approval before anything moves money or reaches a ledger. AI drafts; a person confirms.',
    'Numbers computed, words generated: fees, VAT and journals come from deterministic rules, and AI writes only the wording.',
    'Least-privilege access, tenant walls between clients, no model training on client documents, and a data processing agreement before the build.',
  ],
  stakes: 'Your name is on every output. A client document leaving the EU silently, an account opened before an ID check, or a model guessing a figure in a proposal is your problem, not a bug. The controls are built for that.',
  proof: [
    { n: '10 days', l: 'from first commit to live production for the reference firm\'s 20-module client platform' },
    { n: '10+', l: 'people trained, the full team, in an AI for Accountants session, plus an 8-lesson AI Academy' },
    { n: '3', l: 'legal entities on HubSpot to Xero invoicing delivered under the firm\'s brand, live since April 2026' },
    { n: '107/107', l: 'Xero prepayment journals matched against the bookkeeper\'s own entries, running daily' },
    { n: '99.8%', l: 'field accuracy of the AI bills reader on a 64-file synthetic test corpus, under one cent per document' },
    { n: '0', l: 'failures in 3,172 writes when 587 client records were rebuilt' },
  ],
  cases: ['accountancy-saas-live-in-10-days', 'hubspot-to-xero-multi-entity-invoicing', 'xero-prepayment-journals-automation', 'eu-crowdfunding-licence-asf-authorisation'],
  quotes: ['nicolas', 'uk-marketing', 'travel'],
  faq: [
    { q: 'White-label, co-branded or referral: what is the difference?', a: 'White-label: the service carries your brand and Adrian works as your AI lead behind it, as at the reference firm. Co-branded: the offer names both. Referral: you introduce a client and Adrian contracts with that client directly. The model is agreed in discovery and can differ per client.' },
    { q: 'Who owns the client relationship?', a: 'You, by default. In white-label and co-branded work, client contact runs through you or under your brand, and your clients are never marketed to directly.' },
    { q: 'Our clients use different tools. Does this still work?', a: 'Xero, HubSpot, Supabase, n8n and Make are the deepest experience. QuickBooks, Dext, Zapier and most tools with an API follow the same pattern; anything else is checked in discovery, before any build money is spent.' },
    { q: 'Where does client data live, and who can see it?', a: 'EU-hosted infrastructure by default, least-privilege API access, no model training on client documents, an audit log of every action and retention rules agreed in writing. A data processing agreement is signed before the build.' },
    { q: 'Do our staff need technical skills?', a: 'No. Staff approve, review exceptions and use the assistant. Build, tests and monitoring stay with Adrian. The team session and the academy cover day-to-day use.' },
    { q: 'What does the EU AI Act mean for us?', a: 'Mostly lighter duties: AI literacy for staff and transparency when clients interact with AI. Higher-risk uses such as screening job applicants or scoring creditworthiness carry heavier duties from December 2027. Discovery shows which bucket each use sits in.' },
    { q: 'How is it priced?', a: 'Direct-to-builder at EUR 45/hr (EUR 360/day, EU VAT, zero agency markup), or fixed-price milestones starting with a EUR 450 10-hour Paid Audit after a free 30-minute Technical Pre-Audit.' },
    { q: 'Where do you work?', a: 'Remotely, with partners in Europe, the UK, North America and beyond, on Eastern European Time with long overlap both ways. Irish statutory rules are already encoded as software; rules for other countries are scoped per partner.' },
  ],
};

// Ad landing page /automation (research/21-ads-strategy-and-landing-brief.md, plus Adrian's direction of 3 Dec 2026).
// Audience: non-technical owners and managing partners, mostly on a phone. Owner language only: hours, invoices chased, quotes
// sent, clients answered, staff freed. Never in copy: workflow, n8n, Make, Zapier, webhook, API, LLM, agentic. Tools named only
// when the owner would recognise them (Outlook, Gmail, Xero, QuickBooks, HubSpot, Shopify, Excel). Geo-neutral, English only.
// Story order (Adrian): problem, why lean wins, proof, regulated work, safety, data, recognition, why one operator, the free fix,
// what happens after, FAQ, form. Facts only from brief s. 3 and verbatim reviews in testimonials (above).
// Never: Adrian in the first person, prices for Adrian's work, comparisons with agencies or competitors, client or partner names.
export const automation = {
  // Booking: POST target for the qualifying form. Empty = no backend yet: the form validates, then shows the
  // "booking opens in January" state (payload logged to the console on localhost, mailto fallback elsewhere).
  // Set it once a form or calendar backend exists; it receives JSON: name, email, site, team, task, estimate, variant, page, utm, ts.
  // Since 4 Dec 2026: the ac-site-api Worker (website/analytics-worker, POST /lead): validates, stores in D1, alerts the admin app.
  formEndpoint: 'https://ac-site-api.clearwake-store.workers.dev/lead',
  // Calendar embed: none chosen yet. The slot after a successful submit is marked data-calendar-slot in the page; the booking
  // tool's on-page confirmation calls window.acBookingConfirmed(), which fires the booking_confirmed event.
  calendar: null,
  // Ad and analytics tags: EMPTY on purpose. Nothing third-party loads while these are empty. When filled (after Adrian's yes and a
  // Google-certified CMP decision, research 24 s.3c), the page loads the Google tag only after consent is granted.
  tags: { adsTagId: '', ga4Id: '' },
  // Consent banner (Consent Mode v2 Basic: ad_storage, ad_user_data, ad_personalization, analytics_storage denied by default).
  // A Google-certified CMP may replace it before launch (research 24 s.3c).
  consent: {
    h: 'Cookies for ad measurement',
    p: 'With your OK, this page measures which ads bring enquiries. Nothing is stored for that until you choose, and the choice can be changed at any time.',
    // the one-line version in the slim bar on tablets and desktops (the heading leads it)
    bar: 'Only with your OK, to see which ads bring enquiries. Change it any time.',
    accept: 'Accept',
    reject: 'Reject',
    reopen: 'Cookie choices',
  },
  title: 'One task automated free',
  description: 'A free 30-minute audit, then one task automated free, up to four hours of build, inside the tools your business already uses. Every step logged, a person approves anything risky, and the monthly running cost is written down first. For teams of 5 to 80.',
  eyebrow: 'The free fix, for teams of 5 to 80',
  // "Keep it," and "no commitment." never split across lines (no-break spaces), so no line ends on "no". em counts words split on spaces.
  h1: 'Get one task automated free. Keep it, no commitment.',
  em: 2,
  sub: 'A free 30-minute audit, then one task built free, up to four hours. Every step logged, a person approves anything risky, and the monthly running cost is written down before the build starts.',
  subShort: 'A free 30-minute audit, then one task built free, up to four hours.',
  cta: 'Book the free audit',
  micro: ['Proven in a 200+ printer factory', 'You keep what is built', 'Cost in writing first'],
  // Hero visual: rendered loops (no footage of people or calls), one per ad group. Files: /video/automation-hero-<key>.mp4|webm,
  // first-frame posters /img/automation-hero-<key>-poster-<w>.webp|jpg and full renders /img/automation-hero-<key>-still-<w>.
  // sync = seconds into the 7.33 s loop (24 fps) when the ticket steps light: [read, draft, sign-off, done]. The sign-off lands on
  // the loop's orange flare, measured with ffmpeg on 3 Dec 2026 (orange pixel energy per frame, r > g > b, in the glow area):
  // default = the stack's edge line, rise from 2.58 s, 75% at 2.79 s, peak 2.92 to 3.17 s; one flare per loop.
  // accountants = the glow walks the folder row (folders 5, 6, 1, 2, 3, 4 peak near 1.0, 2.2, 3.3, 4.3, 5.4, 6.9 s); the sign-off
  // uses folder 3, mid-row and clear of the ticket on every layout: rise 5.08 s, peak 5.25 to 5.58 s.
  // orders = brightness at the nozzle tip, local peak 3.00 to 3.08 s, rise from 2.67 s.
  media: {
    default: { alt: 'Rendered illustration: blank sheets spiral through the air and settle onto a squared stack whose edge line glows orange as each one lands', sync: [0.7, 1.7, 2.79, 3.25] },
    accountants: { alt: 'Rendered illustration: receipts arc into a row of glass folders, and the folder that receives one lights orange', sync: [2.4, 3.6, 5.17, 5.6] },
    orders: { alt: 'Rendered illustration: a 3D printer nozzle lays a glowing orange line of filament onto a part', sync: [1.0, 2.0, 2.96, 3.4] },
  },
  // Hero job ticket: an illustrative run, labelled "Example run" on the page.
  ticket: {
    id: 'Run 0142',
    name: 'Quote to invoice',
    steps: [
      ['09:14:02', 'Order email read', 'Inbox'],
      ['09:14:05', 'Invoice drafted from quote', 'AI draft'],
      ['09:16:40', 'Approved by a person', 'Sign-off'],
      ['09:16:41', 'Invoice sent from Xero', 'Done'],
    ],
  },
  // Message match for Google Ads ad groups: /automation/?g=<key> (research/22-buyer-personas-and-keywords.md s.6, 3 Dec 2026).
  // H1 and sub copied from the s.6 table. Each variant also sets the proof shown first (keys from the proof pool below), the
  // proof heading (label, optional) and the CTA label. An inline script swaps them before first paint. enabled:false keeps a
  // variant built but off: its ?g= value falls back to the default page, like any unknown value. em = how many closing words
  // of the H1 are set in the accent italic. subShort = the one line shown under the H1 on phones (first clause of the sub).
  variants: {
    // Live, lead: accounting and bookkeeping practices (persona 1).
    accountants: {
      enabled: true,
      h1: 'Stop chasing clients for paperwork.', em: 2,
      sub: 'A free 30-minute audit, then one practice task automated free, up to four hours. Client data stays private, and a person approves anything sent to a client.',
      eyebrow: 'The free fix, for practices of 5 to 80',
      subShort: 'A free 30-minute audit, then one practice task automated free.',
      results: ['clients', 'factory', 'regulated'],
      problem: 'Clients send records late, bills get retyped into Xero, and the same deadline questions come in every week. None of it is billable, and most of it lands on the people who should be serving clients.',
      cta: 'Book the free practice audit',
      media: 'accountants',
      // Hero job ticket for this variant: the research 22 persona 1 fix (missing-records chaser). Illustrative, labelled "Example run".
      ticket: { name: 'Missing records chaser', steps: [
        ['09:14:02', 'Client checklist read', 'Practice sheet'],
        ['09:14:06', 'Chase email per client', 'AI draft'],
        ['09:16:40', 'Batch approved', 'Sign-off'],
        ['09:16:41', 'Sent from Outlook', 'Done'],
      ] },
    },
    // Live, backup: made-to-order businesses and small manufacturers, also independent online shops (personas 3 and 5).
    orders: {
      enabled: true,
      h1: 'Orders, quotes and invoices that run without you.', em: 3,
      sub: 'Built and proven in a factory first: about 80% of non-physical work automated. One task built free, up to four hours, and the running cost written down first.',
      subShort: 'Built and proven in a factory first. One task built free.',
      results: ['factory', 'clients', 'regulated'],
      problem: 'Quotes typed twice, orders copied from one system to the next, invoices chased by hand. None of it makes or ships anything, and most of it lands on the people who should be serving customers.',
      cta: 'Book the free 30-minute audit',
      media: 'orders',
    },
    // Built, off until the owner switches it on: trades and field services (persona 2).
    trades: {
      enabled: false,
      h1: 'Quotes out the same day, not at 10pm.', em: 3,
      sub: 'A free 30-minute audit, then one admin task automated free, up to four hours: quotes, invoices or chasing. Nothing reaches a customer without your tap.',
      subShort: 'A free 30-minute audit, then one admin task automated free.',
      results: ['factory', 'clients', 'regulated'],
      cta: 'Book the free 30-minute audit',
    },
    // Phase 2, off: small law firms (persona 4).
    law: {
      enabled: false,
      h1: 'Less admin per matter. Client data stays in your control.', em: 4,
      sub: 'Intake, AML document requests and engagement letter drafts, with a solicitor approving every step. One task built free, up to four hours.',
      subShort: 'Intake and engagement letter drafts, a solicitor approving every step.',
      results: ['regulated', 'clients', 'factory'],
      cta: 'Book the free confidential audit',
    },
  },

  // 01 The owner's problem
  problem: {
    h: 'Admin eats the week',
    intro: 'Quotes typed twice, invoices chased by hand, the same client questions answered again, Monday lost to spreadsheets. None of it grows the business, and most of it lands on the people who should be serving clients.',
    aiNote: 'The AI inside each fix is a current Claude-class model, working in the tools your team already uses.',
  },
  blocks: [
    { no: 'A-01', h: 'Every enquiry logged and followed up', before: 'Enquiries sit in a shared inbox until someone has time to copy names, companies and needs into HubSpot.', after: 'Each enquiry is read, the contact and the deal appear in HubSpot, and the owner gets a one-line summary.', proof: 'Built and running for a client, logging every new lead in HubSpot.' },
    { no: 'A-02', h: 'Quote to invoice, without retyping', before: 'A won quote is retyped into Xero or QuickBooks, line by line, sometimes days later.', after: 'An approved deal becomes an invoice with the right company, currency and VAT, and every invoice is logged.', proof: '212+ invoices raised this way across 3 companies, live since April 2026.' },
    { no: 'A-03', h: 'Client replies, drafted for approval', before: 'Client questions wait until someone has time to write the same answers again.', after: 'AI drafts each reply from your own past answers and policies. A person approves or edits it before anything is sent.', proof: 'Running for a tour operator: an AI assistant answers leads and logs them in HubSpot.' },
    { no: 'A-04', h: 'Monday numbers, on one page', before: 'The week starts with exports, an Excel sheet and an hour of copy and paste.', after: 'A one-page summary of last week\'s numbers arrives on Monday morning, from the tools already in use.', proof: 'Built for a 5-hotel group: six daily reports, matched to the accounting figures cell by cell.' },
    { no: 'A-05', h: 'Answers from your own documents', before: 'Answers are buried in thousands of PDFs, emails and contracts, found by searching folders by hand.', after: 'Staff ask a question in plain words and get an answer with the source document attached, from an AI that runs on your own hardware.', proof: 'Running for an accountancy firm, with nothing leaving the building.' },
  ],
  // 02 What it costs (calculator)
  calc: { weeks: 46, h: 'What one task costs a year', intro: 'Enter one repetitive task as it runs today. The assumptions are printed next to the result.' },

  // 03 Why lean wins: the thesis
  lean: {
    h: 'How a factory automated its own office',
    p: 'At 3Descu every quote went through the owner, until quoting ran on its own. Orders, invoices and customer messages followed. Not by cutting people: by taking the retyping, the chasing and the copy and paste off them.',
    fig: ['~80%', 'of the factory\'s non-physical work runs on its own systems, while the fleet grew from 5 to 200+ 3D printers'],
    lessons: 'What it taught',
    // [CONFIRM basis with Adrian] Rendered as the section's lead claim. Basis on the page: 5 to 200+ printers, about 80% of the
    // factory's office work automated. Adrian asked for "20x productivity"; the exact basis (output per office person) needs his OK.
    claim20x: 'At 3Descu that meant about 20 times the output per person in the office.',
    points: [
      ['Work runs on its own', 'A quote request gets its price without waiting for the owner.'],
      ['People keep the judgement', 'Staff spend their hours on clients, sales and decisions, and sign off what matters.'],
      ['Costs stay flat as volume grows', 'Twice the orders does not need twice the office.'],
    ],
  },

  // 01 Results, right after the hero: the track record. Facts only from the home page, content.mjs and resume.json; client
  // systems link to their existing /work/ case studies. Each ?g= variant leads with its own group (variants[].results).
  // Never name the accountancy firm on this page. more = an optional expander (2 to 4 lines from the case study) before the link.
  results: {
    h: 'Results, on the record',
    intro: 'Before the offer, the record behind it. Figures from public filings, a regulator\'s register and client records.',
    groups: [
      {
        key: 'factory', tag: 'The factory', h: '3Descu, the factory Adrian founded in 2022',
        figs: [
          ['5 to 200+', '3D printers, from an apartment to its own production hall'],
          ['65x', 'turnover in three years, at a 57% net margin'],
          ['2,000+', 'orders to 30 countries, with zero ad spend for almost three years'],
        ],
        src: 'Founder. Public filings 2022 to 2025 and the order ledger',
        more: ['Started on an EU start-up grant, with no outside equity.', 'Buyers in 30 countries, including 26 of the 27 EU member states, and ISO 9001:2015 certified.', 'Quotes, orders, invoices and customer messages run on its own systems.'],
        link: { href: '/work/3d-printing-factory-platform-mcp-server/', l: 'Read how the factory was built' },
      },
      {
        key: 'clients', tag: 'Client systems', h: 'Running in client businesses today',
        items: [
          { fig: '212+', l: 'invoices raised from HubSpot into Xero across 3 companies and 4 currencies, under signed approvals, live since April 2026', link: { href: '/work/hubspot-to-xero-multi-entity-invoicing/', l: 'See the case' } },
          { fig: '99.8%', l: 'field accuracy of an AI bills reader for an accountancy practice, 428 of 429 fields on a test set, posting to Xero', link: { href: '/work/accountancy-saas-live-in-10-days/', l: 'See the case' } },
          { fig: '107/107', l: 'Xero prepayment journals for a tour operator matched the bookkeeper\'s own entries before go-live', link: { href: '/work/xero-prepayment-journals-automation/', l: 'See the case' } },
          { fig: '10,000+', l: 'documents an accountancy firm\'s staff can ask questions of, with a private AI that never leaves the building', link: { href: '/work/private-ai-search-engine-offline-rag/', l: 'See the case' } },
          { fig: '30 days', l: 'of follow-up by an AI sales assistant that qualifies new leads and logs them in HubSpot. The client hired again.', link: { href: '#q-travel', l: 'Read the review' } },
        ],
        src: 'Client records; clients are described by type, not name',
        link: { href: '/work/', l: 'All case studies' },
      },
      {
        key: 'regulated', tag: 'Regulated FinTech', h: 'COO of an EU-regulated crowdfunding platform',
        figs: [
          ['45 to 8', 'minutes for a new investor to sign up, identity and anti-money-laundering checks included'],
          ['4th', 'EU crowdfunding licence in Romania, one of the first, and the 2nd for real estate, March 2024'],
          ['3 years', 'as COO, through the licence authorisation and audit'],
        ],
        src: 'ASF register; a company award',
        more: ['Automated identity and anti-money-laundering onboarding and the investor-protection flows.', 'Licence granted in March 2024 after the authorisation and audit.', 'Investment Tech of the Year 2022, Europe FinTech Awards, with the InRento team.'],
        link: { href: '/work/eu-crowdfunding-licence-asf-authorisation/', l: 'Read the licence case study' },
      },
    ],
    creds: [
      ['Upwork', 'Top Rated, 100% Job Success'],
      ['Certifications', '20, across AI, FinTech, cloud and automation'],
      ['Press', '10 articles in one week about the factory'],
    ],
    press: { text: 'One of the largest 3D printing factories in Eastern Europe', who: 'Romania Journal, October 2026, about 3Descu' },
  },
  // Where "See Adrian's full experience" points: the career path on the home page (same tab).
  experience: { href: '/#roles-h', l: 'See Adrian\'s full experience', short: 'Experience' },
  // One quiet line under the hero CTA: who builds it (facts from Results and the bio)
  byline: ['Built by Adrian Capraru', 'founder of 3Descu, former COO of an EU-regulated FinTech'],
  // Story: the one-line bridge that closes each chapter and leads into the next (neutral voice).
  bridge: {
    results: 'Every one of those systems started as one repetitive task. That is where most teams are today.',
    problem: 'The factory had the same problem. This is how it was solved.',
    lean: 'The same method, applied to one task of yours, free.',
    fix: 'A free build is only worth it if it is safe. Here is what stops a wrong send.',
    safety: 'Safety needs someone who has done it under a regulator.',
    why: 'And what it costs to run, before anything is built.',
    after: 'The fix costs nothing, and the running cost is known before it starts.',
  },

  // 06 Safety, always
  safety: {
    h: 'Nothing risky runs on its own',
    intro: 'Nothing is sent, paid or changed outside the rules you set in writing.',
    items: [
      ['A person approves anything risky', 'Money, clients and records change only after a person says yes.'],
      ['Every action logged', 'What was read, what the AI drafted, who approved it and what was sent, each with its time.'],
      ['Rules agreed first', 'Limits on amounts, recipients and wording are set with you before the first run.'],
    ],
  },
  log: [
    ['09:14:02', 'read', 'Order email from the shared inbox'],
    ['09:14:05', 'draft', 'Invoice drafted from the accepted quote'],
    ['09:14:05', 'hold', 'Waiting for sign-off: total over the set limit'],
    ['09:16:40', 'approve', 'Approved by a person, one line edited'],
    ['09:16:41', 'send', 'Invoice sent from Xero, recorded once'],
    ['09:16:41', 'done', 'Run closed: 4 steps, 1 sign-off, 0 errors'],
  ],

  // 07 Data
  data: {
    h: 'Your data stays yours',
    items: [
      ['An EU-hosted server', 'Your automations run there. AI processing runs in an EU region where the business requires it, at about 10% more on AI cost.'],
      ['Your accounts, your data', 'What is built runs in accounts in your company\'s name.'],
      ['Not used to train AI', 'Client data is not used to train AI models, under the AI provider\'s commercial terms.'],
      ['Access removed on request', 'Any access given for the build is removed when you ask.'],
      ['A data processing agreement', 'A GDPR data processing agreement is available before any access.'],
      ['Private AI for sensitive files', 'For confidential documents, an AI that runs offline on your own hardware.'],
    ],
  },

  // Reviews (quotes: verbatim, from testimonials above; never invented). Credentials and press live in Results.
  recognition: {
    h: 'What clients say',
    // Upwork review ids from testimonials; labels describe the job in owner language.
    quotes: [['nicolas', 'Upwork client, automation set-up'], ['travel', 'Travel agency, HubSpot and WhatsApp automation'], ['media-4', 'App and media brand, fourth contract']],
  },

  // Why work with Adrian: one line and one proof each. Neutral voice; no comparison with anyone on price.
  why: {
    h: 'Why work with Adrian',
    intro: 'What to check before hiring anyone to automate, and the proof for each.',
    reasons: [
      ['An operator, not a reseller', 'Built and ran a factory on its own automation before building for clients.', 'Founder of 3Descu, an ISO 9001:2015 certified company'],
      ['Regulated-company habits', 'Ran an EU-regulated platform as COO and presented its controls to the regulator.', 'Lead on the licence authorisation and audit'],
      ['Knows the finance side', 'Builds for accountancy firms and finance teams, inside Xero, QuickBooks and HubSpot.', 'Built an Irish accountancy firm\'s AI service line from zero'],
      ['Lean by design', 'Hosting and AI usage sized to the task, with the monthly running cost written down before the build.', 'The bills reader posts to Xero for under one cent a document'],
      ['One senior person throughout', 'The audit call, the build and the support are done by the same person, with no hand-offs.', '12 of 12 rated Upwork contracts five stars; one client hired four times'],
      ['Proven pieces, reused', 'Quoting, invoicing, inbox and sign-off systems already running are reused, so delivery is faster.', 'A 20-module client platform, first commit to live in 10 days'],
    ],
  },

  // Who builds it (inside the Why chapter): the founder, the one-line promise and a short factual path
  operator: {
    lead: 'The person on the audit call is the person who builds the fix.',
    bio: 'Adrian Capraru founded 3Descu and automated most of its non-physical work, while serving three years as COO of an EU-regulated FinTech platform. He now builds AI systems for finance teams and owner-led businesses, with clients and factory customers in 32+ countries.',
    img: { alt: 'Adrian Capraru, founder', caption: 'Fig. 02, Adrian Capraru, founder' },
  },

  // 10 The free fix
  steps: [
    { k: 'Day 0, 30 minutes', h: 'A free audit call', p: 'A walk through where the hours go. Together, one task is picked: the one that costs the most time and is safe to automate.' },
    { k: 'Up to 4 hours of build', h: 'One task, built free', p: 'Built inside the tools your team already uses, logged from the first run, with a sign-off step where it matters. You keep it.' },
    { k: 'In writing', h: 'A written note', p: 'What else is worth automating, what is not, and the monthly running cost of each, so the next decision is yours.' },
  ],
  conditions: [
    ['Who', 'Businesses in Ireland and the UK with a team of 5 to 80'],
    ['On the call', 'An owner, partner or manager who can say yes'],
    ['How many', 'One free fix per company'],
    ['Tools', 'Ones you already use, such as Outlook, Gmail, Xero, QuickBooks, HubSpot, Shopify or Excel'],
    ['Bigger tasks', 'Priced in writing first, and you can say no'],
  ],
  fit: {
    good: [
      'The task repeats every day or every week and follows rules a person could write down',
      'The information already lives in a tool like Outlook, Xero, HubSpot, Shopify or Excel',
      'A person can check the result in seconds',
    ],
    not: [
      'Tasks that happen a few times a year: the build costs more than it saves',
      'Judgement calls with no rule behind them',
      'A process that still changes every month: fix the process first',
    ],
  },

  // The no-brainer: risk reversal recap, in writing, then the conditions and the honest fit check
  nobrainer: {
    h: 'Nothing to lose',
    intro: 'What the free fix includes, in writing.',
    items: [
      ['A free 30-minute audit', 'Where the hours go, and which task is worth automating first.'],
      ['One task built free', 'Up to 4 hours of build, inside the tools your team already uses.'],
      ['You keep it', 'What is built runs in your accounts and stays yours.'],
      ['No commitment', 'No paid follow-on and no automatic contract.'],
    ],
  },

  // 11 What happens after
  after: {
    intro: 'An optional care plan adds monitoring, fixes, updates as better AI models arrive, and one new small task each month.',
  },
  // Running cost: owner-readable, stack-neutral. Figures from research/22 s.7b and s.7c (Anthropic list prices and the EU
  // server list price, both read 3 Dec 2026). src = the small-print source line under each figure. A null value would render a
  // marked "figure pending" cell and a build warning; never ship an unverified number. Re-check prices before each quote.
  cost: {
    h: 'Your monthly bill, written down before the build',
    rows: [
      { key: 'COST_AI_DRAFTS', item: 'AI email drafts', role: 'Short replies drafted for a person to approve, per 1,000', value: 'About $1 or less', src: 'Claude Haiku 5.5, Anthropic list price, 3 Dec 2026' },
      { key: 'COST_AI_INVOICES', item: 'AI invoice reading', role: 'One-page invoices read and turned into fields, per 1,000', value: 'About $0.75', src: 'Claude Haiku 5.5, Anthropic list price, 3 Dec 2026' },
      { key: 'COST_SERVER', item: 'EU server', role: 'Hosting for the automations, in an EU region, excl. VAT', value: 'EUR 5.49 a month' },
      { key: 'COST_UPKEEP', item: 'Care plan', role: 'Optional: monitoring, fixes and updates', value: 'Quoted in writing' },
    ],
    total: { key: 'COST_TOTAL', l: 'a month in infrastructure for a lean setup, before backups and maintenance', value: 'Under EUR 10', src: 'EU server EUR 5.49 excl. VAT, plus 2,000 drafts and 500 invoice reads on Claude Haiku 5.5; Anthropic and server list prices, 3 Dec 2026' },
    note: 'AI providers bill in US dollars, so AI lines are shown in dollars. Every figure comes from the provider\'s public price list on the date of the quote, and goes into the written quote before any build starts.',
  },

  faq: [
    { q: 'Can we not just use ChatGPT or Claude ourselves?', a: 'For writing and quick questions, yes, and it is worth doing. Chatting with AI is the easy part. The work is connecting it safely to your inbox, your invoices and your client records: the right access, a person approving anything risky, a log of every step and a fixed monthly cost. That is what gets built. The AI inside each fix is a current Claude-class model, working in the tools your team already uses.' },
    { q: 'Who qualifies for the free fix?', a: 'Businesses in Ireland and the UK with a team of 5 to 80, with an owner, partner or manager on the call who can say yes. One free fix per company, inside tools you already use, such as Outlook, Gmail, Xero, QuickBooks, HubSpot, Shopify or Excel.' },
    { q: 'What do the four hours cover?', a: 'Up to four hours of build for one task: connecting your tools, setting the rules, a sign-off step where it matters and a short handover. A task that needs more is priced in writing first, and you can say no.' },
    { q: 'Is anything required after the free fix?', a: 'No. There is no paid follow-on and no automatic contract. You keep what is built.' },
    { q: 'What happens to our data?', a: 'What is built runs in your own accounts, on an EU-hosted server, with AI processing in an EU region where the business requires it. A GDPR data processing agreement is available before any access, client data is not used to train AI models under the AI provider\'s commercial terms, and access is removed when you ask. For confidential files, a private AI can run offline on your own hardware.' },
    { q: 'Who owns what is built?', a: 'You do: what is built, and the accounts it runs in, stay in your company\'s name.' },
    { q: 'How does pricing work after the free fix?', a: 'A fixed price in writing before any paid build starts, together with the monthly running cost. The care plan is optional.' },
    // Research 22 s.3 safe line (Ireland only). Re-check in January 2027. Never imply the free fix or a custom build is grant-funded.
    { q: 'Is there a grant for this in Ireland?', a: 'Irish small businesses may be able to claim 50% of new off-the-shelf software and its set-up, from EUR 500 to EUR 5,000, through the Local Enterprise Office Grow Digital Voucher, after a Digital for Business project. Conditions apply, custom software is not covered, and eligibility is not guaranteed: check with your LEO before you buy.', link: { href: 'https://www.localenterprise.ie/', l: 'Local Enterprise Office, checked 3 Dec 2026' } },
  ],
  form: {
    h: 'Book the free audit',
    p: 'Five short questions, about a minute. Then pick a time for the call, or get a reply with call times by email.',
    // done state: the booking tool (site.bookingUrl, opens in a new tab) first, the email reply as the fallback
    // alt: [CONFIRM] Adrian, the reply-time promise "within one working day" on the confirmation; change or remove it
    done: { h: 'Request received. Pick a call time.', p: 'The request is saved. Pick a 30-minute slot in the booking tool.', book: 'Pick a time now', alt: 'No time now? A reply with call times follows by email within one working day.' },
    team: ['1 to 4', '5 to 20', '21 to 80', 'More than 80'],
    privacy: 'Used only to prepare the call. No newsletter, no sharing.',
  },
};
