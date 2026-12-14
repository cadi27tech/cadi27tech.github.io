/* Master Engineering Vault dataset for adriancapraru.com/admin/.
   Every figure is cross-checked against ADRIAN_CAPRARU_MASTER_DOSSIER_2026.md and proof-pack/SOURCES.md.
   Zero private end-client names, zero manufacturing partner names, zero non-ASCII dashes. */
window.AC_VAULT = {
  identity: {
    name: 'Adrian Capraru',
    role: 'Head of AI & Automation · Ex-FinTech COO (EU ECSP Licence) · Founder of 3Descu',
    hook: 'Most AI projects in finance and operations die between the demo and the audit. I build the ones that survive both.',
    summary: '6 years in regulated FinTech product and operations (3 as COO leading Romania\'s 4th ASF EU crowdfunding licence) + 2 years shipping production AI for chartered accountancy firms, multi-entity finance teams and European service businesses, alongside founding 3Descu (5 to 200+ 3D printers, x65 turnover at 57% net margin).',
    entity: 'NEXFLOW DIGITAL S.R.L. · EU VAT RO54427176 (VIES verified) · Bucharest, Romania (EET / CET+1)',
    footprint: 'Clients and buyers across 32+ countries on four continents (26/27 EU member states)',
  },

  ledger: [
    { fig: '18', label: 'Production AI, SaaS & ERP systems shipped and documented', src: 'Audited portfolio register (2022 - Dec 2026)' },
    { fig: 'x65', label: '3Descu turnover growth in 3 years at 57% net margin (5 to 200+ printers)', src: 'Public filings 2022-2025; Romania Journal' },
    { fig: '3,230/0', label: 'Automated regression checks passing on the 20-module accountancy SaaS', src: 'Suite CI run (17 Oct 2026) + 87/87 deploy smoke' },
    { fig: '310K+', label: 'Automated assertions per release-gate run on the 4-language factory platform', src: '133/133 release checkers (~400 merged PRs solo)' },
    { fig: '12/12', label: 'Five-star rated Upwork contracts (100% Job Success, Top Rated, 22 contracts)', src: 'Upwork profile history & repeat-hire ledger' },
    { fig: 'Mar 2024', label: 'Romania\'s 4th ASF EU ECSP crowdfunding licence granted as COO & audit lead', src: 'ASF public ECSP register (EU 2020/1503)' },
  ],

  principles: [
    { idx: 'RULE 01', title: 'Numbers computed, words generated', body: 'Deterministic code computes VAT, fees, dates, Dutch time phrases and ledger totals; LLMs handle unstructured extraction and prose drafting only.' },
    { idx: 'RULE 02', title: 'Verify against the system of truth', body: 'Never trust an HTTP 200 or an LLM tool call alone. Read back the calendar event ID or Xero invoice ID before confirming to a caller or closing a job.' },
    { idx: 'RULE 03', title: 'Nothing fails silently', body: 'Write the incoming event before calling external APIs. Route failures to a dead-letter queue with capped retries, human alerts and a nightly reconciliation sweep.' },
    { idx: 'RULE 04', title: 'Database walls, not app promises', body: 'Enforce multi-tenant isolation via PostgreSQL Row-Level Security policies, prove it with mutation tests, and hand over code and accounts in the client\'s name from day one.' },
  ],

  categories: [
    { id: 'all', label: 'All builds' },
    { id: 'voice', label: 'Voice & Messaging AI' },
    { id: 'finance', label: 'Finance & Ledger Ops' },
    { id: 'saas', label: 'Multi-Tenant SaaS & EU Cloud' },
    { id: 'rag', label: 'Private RAG & AI Guards' },
    { id: 'factory', label: '3Descu, MCP & Product' },
    { id: 'fintech', label: 'Regulated FinTech & Leadership' },
  ],

  systems: [
    {
      id: 'eu-voice-lead-recovery',
      code: 'SYS-01',
      cat: 'voice',
      status: 'LIVE ARCHITECTURE + CONFIDENTIAL PROD BUILD',
      badgeType: 'live',
      title: 'Multi-Tenant AI Voice Receptionist & EU-Region Speed-to-Lead Engine',
      era: 'Mar - Dec 2026 · France (Toulouse garages, confidential) & Netherlands EU-Region Stack',
      summary: 'Built a multi-tenant French AI phone receptionist template on Twilio, Retell and n8n for car-repair garages (live Google Calendar booking, SMS confirmations, 30-day GDPR transcript purge), and architected the 100% EU-processed Speed-to-Lead outbound/inbound stack for Dutch service agencies.',
      metrics: [
        { v: '< 30s', l: 'Target form-to-first-ring (<60s SLA)' },
        { v: '100% EU', l: 'IE1 / Frankfurt / NL media & STT/TTS' },
        { v: '0 false', l: 'Bookings via calendar read-back gate' },
      ],
      stack: ['Twilio IE1 / Dutch SIP', 'LiveKit EU (Frankfurt)', 'Deepgram Nova-3 EU (ZDR)', 'Azure Neural nl-NL / Mistral', 'Self-hosted n8n + Postgres RLS'],
      sandbox: 'voice',
      discovery: [
        'Inbound service businesses lose high-intent leads in two places: unanswered inbound phone calls while technicians or agents are busy, and web/portal form enquiries (such as Dutch real-estate waardebepaling or bezichtiging leads) that sit untouched for hours.',
        'Discovery across European agencies surfaced three fatal traps in off-the-shelf voice bots: (1) US-hosted media/transcript processing violating client GDPR commitments, (2) agents verbally confirming appointments when the calendar webhook silently timed out, and (3) local language traps ("half acht" = 07:30 in Dutch, postcodes like 1234 AB, formal "u", and EU AI Act Article 50 disclosure).',
        'Note on confidentiality: the French garage receptionist ("IA Specialist for IA Receptionist", Mar-Oct 2026) is under client NDA and never shown live; its architecture, agency deployment kit and an interactive Dutch EU-region sandbox with real nl-NL neural audio run directly in Lab 01.'
      ],
      aiSplit: [
        ['Opening EU AI Act Art. 50 disclosure', 'Hardcoded deterministic first utterance spoken immediately on answer using formal "u"', 'Never delegated to free LLM generation so legal disclosure cannot drift'],
        ['Dutch time, date & postcode parsing', 'Deterministic parser normalizes "half drie" -> 14:30, "half acht" -> 07:30, 1234 AB, +31 E.164', 'LLMs extract raw slots; deterministic code resolves clock arithmetic'],
        ['Calendar booking confirmation', 'n8n executes POST event then GET event_id read-back from Google/Outlook/Cal.com', 'Agent may only utter "bevestigd" when read-back returns VERIFIED'],
        ['Natural conversation & qualification', 'Streaming EU-pinned LLM + low-latency STT/TTS handles turn-taking and barge-in', 'Bounded to structured qualification schema + cited tenant FAQ'],
      ],
      diagram: [
        { st: '01 INGRESS', title: 'Signed Webhook / SIP Trunk', sum: 'HMAC form ingress or +31 inbound call pinned to EU edge', detail: 'Outbound leads arrive via HMAC-signed webhook carrying GDPR telemarketing opt-in text and timestamp. Lead is written to PostgreSQL before dialing so a downstream crash never drops the lead.', contract: 'POST /webhooks/lead-in\nHeaders: X-Signature-256\nWrites: leads(id, tenant_id, phone_e164, consent_at, t_received)\nTarget: t_persisted < 300 ms' },
        { st: '02 EU VOICE', title: 'Twilio IE1 + LiveKit Frankfurt', sum: 'Art. 50 disclosure first, Deepgram EU ZDR, Azure NL TTS', detail: 'Media streams stay inside EMEA (Twilio IE1 Dublin + LiveKit eu-central Frankfurt). Deepgram api.eu.deepgram.com transcribes with mip_opt_out=true; Azure West Europe (NL) synthesizes native Dutch voices (Fenna/Maarten).', contract: 'STT: wss://api.eu.deepgram.com/v1/listen?language=nl&mip_opt_out=true\nLLM: Azure OpenAI swedencentral / Mistral FR\nTTS: Azure Speech westeurope (nl-NL-FennaNeural)\np50 turn latency: 620 - 780 ms' },
        { st: '03 TRUTH GATE', title: 'Dutch Normalizer & Read-Back', sum: 'Deterministic "half X" parser + POST -> GET calendar check', detail: 'Code normalizes Dutch time idioms and postcodes, checks real calendar availability, writes the booking, and immediately reads back event_id. On timeout/503, returns PENDING_SMS instead of confirming verbally.', contract: 'parseDutchTime("donderdag half drie") -> "14:30"\nPOST /calendar/events -> id\nGET /calendar/events/{id} -> assert status == "confirmed"\nElse -> enqueue DLQ + SMS booking link' },
        { st: '04 REVIEW LOOP', title: 'Events Ledger & Native QA', sum: 'SQL reporting views, 1-click native review tags, 30d purge', detail: 'Every call writes immutable lifecycle events (lead_received, call_attempt, connected, booked) feeding SQL reporting views, plus a native-speaker review screen with 1-click turn flagging and a 30-day GDPR transcript purge cron.', contract: 'Views: v_monthly_client_kpis (time_to_first_contact, contact_rate)\nQA tags: phrasing | barge_in | time_parse | latency\nCron 03:15 CET: DELETE transcripts WHERE created_at < now() - 30d' },
      ],
      safeguards: [
        'Dual-signal Dutch voicemail detection: telephony AMD paired with live transcript prefix matching against standard KPN, Vodafone and Odido Dutch voicemail greetings.',
        'Graceful failure degradation: if calendar API fails mid-call, caller hears that SMS confirmation follows shortly while n8n queues retries and alerts operations.',
        'Canary multi-tenant updates: prompts and workflows are version-pinned per tenant row, regression-tested across 30+ scripted calls on staging, and soaked on 1 canary tenant for 48h before fleet rollout.'
      ],
      audio: [
        { label: 'Full 2-way simulated Dutch real-estate call (1m 23s)', src: '/audio/nl-speed-to-lead-call.mp3' },
        { label: 'Fenna Female (nl-NL Microsoft neural voice)', src: '/audio/nl-voice-fenna.mp3' },
        { label: 'Maarten Male (nl-NL Microsoft neural voice)', src: '/audio/nl-voice-maarten.mp3' },
        { label: 'Dutch voicemail fallback (KPN/Odido)', src: '/audio/nl-voicemail-fallback.mp3' },
      ],
      shots: [
        { src: '/admin/proof/shots/16-n8n-voice-readback-canvas.png', cap: 'Live n8n workflow canvas: Voice Receptionist, Dutch "half X" trap parser, and Calendar Read-Back Verification Gate' },
        { src: '/admin/proof/shots/14-voice-live-calendar-ledger.png', cap: 'Live n8n Voice Calendar & Read-Back Ledger showing verified Dutch 15:30 reservation, caught 503 outage in DLQ, and Native NL QA row' },
        { src: '/admin/proof/shots/15-voice-and-recovery-slack-alerts.png', cap: 'Live Slack & Discord operational alerts for verified voice reservations and blocked 503 false confirmations' },
      ],
      downloads: [],
      qa: [
        ['How do you prevent false calendar confirmations?', 'The voice agent tool call blocks until n8n reads back the created event ID via GET from the calendar API. Timeout or conflict triggers a polite SMS fallback + DLQ alert.'],
        ['Why EU-region established platforms vs strictly EU-owned?', 'Pinned EU endpoints (Twilio IE1, LiveKit Frankfurt, Deepgram EU, Azure NL) keep 100% of audio and transcripts inside the EU under DPA + SCCs while cutting latency by ~350 ms and avoiding synthetic-sounding Dutch TTS.']
      ]
    },

    {
      id: 'lead-recovery-68-node',
      code: 'SYS-02',
      cat: 'voice',
      status: 'LIVE IN PRODUCTION · CLIENT REHIRED',
      badgeType: 'live',
      title: '68-Node Multi-Channel Lead Recovery & 9-State Conversational CRM Engine',
      era: 'Jan - Feb 2026 · Spanish Travel Operator (Business Messaging + Email + HubSpot)',
      summary: 'Two-part conversational sales and lead-reactivation engine: a 48-node 9-state inbound AI sales assistant paired with a 68-node automated recovery system across business messaging and email, synced bi-directionally with HubSpot.',
      metrics: [
        { v: '48 + 68', l: 'Production n8n nodes (assistant + recovery)' },
        { v: '6 steps', l: '30-day multi-channel follow-up sequence' },
        { v: '$1.9K/$1.2K', l: 'Paid above fixed scope + client rehired' },
      ],
      stack: ['n8n (116 total nodes)', 'Redis 9-State Machine', 'Business Messaging API (24h window)', 'GPT-4o', 'HubSpot CRM', 'Transactional Email'],
      sandbox: 'recovery',
      discovery: [
        'High-ticket travel leads frequently started messaging conversations late at night, asked two questions, and went silent. Human sales reps either forgot to follow up or sent generic blasts days later after intent cooled.',
        'Messaging platform compliance added a hard technical constraint: free-form conversational text is permitted only within 24 hours of the prospect\'s last reply; past 24 hours, unapproved free text is rejected at the API gateway.',
        'We mapped a 9-state conversation lifecycle in Redis and separated live dialogue (48 nodes) from asynchronous recovery (68 nodes) so follow-ups respect platform windows, CRM stages, and human-agent takeovers automatically.'
      ],
      aiSplit: [
        ['24-hour messaging window enforcement', 'Deterministic timestamp diff selects free-text prompt (<24h) vs approved template (>24h)', 'Prevents API rejections and Meta/messaging account quality penalties'],
        ['Human-in-the-loop kill switch', 'Redis flag + HubSpot owner lock mutes AI the instant a human rep replies', 'Guarantees AI never talks over a live salesperson'],
        ['Contextual 8-12h recovery message', 'LLM drafts a short continuation referencing the exact trip/topic last discussed', 'Raises reply rate vs static "checking in" blasts'],
        ['Consent, STOP & send-cap gates', 'Code checks opt-in status, processes STOP keywords immediately, and caps daily volume', 'Protects sender reputation and EU ePrivacy compliance'],
      ],
      diagram: [
        { st: '01 STATE SCAN', title: 'Open Thread Scanner & Redis Lock', sum: 'Scans stalled threads while checking human-takeover kill switch', detail: 'Scheduled n8n sweep reads active conversation states from Redis and HubSpot deal stages, skipping any thread claimed by a human rep or marked opted-out.', contract: 'Redis key: conv:{tenant}:{phone}\nStates: NEW -> QUALIFYING -> QUOTED -> STALLED_8H -> TEMPLATE_24H -> EMAIL_NURTURE -> HOT_HANDOFF | OPTED_OUT' },
        { st: '02 WINDOW ROUTER', title: '8-12h Text vs >24h Template Gate', sum: 'Routes by exact hours elapsed since last prospect message', detail: 'At 8-12 hours post-silence (inside the 24h window), sends a natural contextual nudge. Past 24 hours, automatically switches to pre-approved messaging templates plus parallel nurture email.', contract: 'if (hours_since_user_msg < 23.5) sendContextualText()\nelse sendApprovedTemplate(template_id, locale) + triggerEmailStep(step_n)' },
        { st: '03 CRM SYNC', title: '6-Step 30-Day Sequence & HubSpot', sum: 'Logs every touchpoint and advances hot replies to sales', detail: 'Every outbound touch and inbound reply writes structured notes and timestamps to HubSpot. High-intent replies move the deal stage immediately and alert the assigned rep.', contract: 'PATCH /crm/v3/objects/deals/{dealId}\nCreates timeline note + team alert with full conversation digest' },
        { st: '04 COMPLIANCE', title: 'STOP Handler & Per-Tenant Cap', sum: 'Immediate opt-out write + daily rate limiter per client', detail: 'Any unsubscribe keyword or button click writes an immutable suppression record before any LLM runs, and per-tenant daily counters prevent burst throttling.', contract: 'STOP/afmelden -> SET suppressed=true in DB + CRM\nDaily cap check: count(sent_today) < tenant.max_daily_sends' },
      ],
      safeguards: [
        '15+ production prompt and state-transition refinements validated against real multi-turn English and Spanish customer threads.',
        'Sanitized 68-node workflow JSON available directly in this Vault (/admin/proof/demo-68-node-lead-recovery.json) and interactive step-by-step simulator in Lab 05.'
      ],
      shots: [
        { src: '/admin/proof/shots/17-n8n-68-node-recovery-canvas.png', cap: 'Full 68-node n8n Multi-Channel Lead Recovery & CRM Sync topology (Redis locks, 8-12h free text, >24h approved template switch)' },
        { src: '/admin/proof/shots/12-whatsapp-sales-assistant-demo.png', cap: 'Redacted demo view of the multi-state conversational sales & CRM sync workflow' },
        { src: '/admin/proof/shots/15-voice-and-recovery-slack-alerts.png', cap: 'Live Slack & Discord alert feed showing 28h post-window template switch and hot-lead sales escalations' }
      ],
      downloads: [
        { label: 'Download sanitized 68-node workflow JSON', href: '/admin/proof/demo-68-node-lead-recovery.json' }
      ],
      qa: [
        ['How do you adapt this for Dutch database reactivation?', 'Gate cohort selection strictly on documented opt-in or existing customer relationship (Telecommunicatiewet Art. 11.7), enforce 1-click STOP/afmelden in every message, respect the 24h template boundary, and cap daily sends per client.']
      ]
    },

    {
      id: 'hubspot-xero-invoicing',
      code: 'SYS-03',
      cat: 'finance',
      status: 'LIVE SINCE 15 APR 2026 · 212+ INVOICES',
      badgeType: 'live',
      title: 'Multi-Entity HubSpot-to-Xero Deal-to-Invoice-to-Payment System',
      era: 'Apr 2026 - Present · B2B Software Reseller (US, UK & EU Legal Entities)',
      summary: 'Production finance-ops backbone routing closed HubSpot deals into three separate Xero organisations across four currencies (USD, CAD, GBP, EUR) across 8 n8n workflows and 119 nodes, with HMAC-signed finance approvals, unique-key idempotency, central dead-letter queue and nightly 7-day backstop.',
      metrics: [
        { v: '212+', l: 'Live invoices (~52/month steady state)' },
        { v: '18/18', l: 'Live n8n Scenario Runner checks (10 Dec)' },
        { v: '0 dupes', l: 'Unique deal_id lock + ledger read-back' },
      ],
      stack: ['n8n (8 workflows, 119 nodes)', 'HubSpot Webhooks & API', '3 Xero Organisations', 'HMAC-SHA256 Approvals', 'State Store + DLQ', 'Node 22 Test Harness (49 assertions)'],
      sandbox: 'invoicing',
      video: { src: '/video/02-hubspot-to-xero-3-entities-1920x1080.mp4', poster: '/video/02-hubspot-to-xero-3-entities-1920x1080-poster.jpg', cap: '62-second walkthrough: 3 legal entities, 4 currencies, idempotency, DLQ and live test runner' },
      discovery: [
        'A multi-entity B2B reseller closing deals in USD, CAD, GBP and EUR had sales reps manually re-keying HubSpot deals into three separate Xero orgs. Wrong entity routing, tax-code mismatches, missed webhooks and duplicate clicks created month-end reconciliation pain.',
        'In September 2026 we ran a full adversarial audit of our own live system, cataloguing 9 bugs (2 critical) and 18 edge cases, and shipped a comprehensive hardening release backed by a 49-assertion regression harness and an 18-scenario live n8n runner.',
        'Two real production incidents shaped the controls: Incident A (~EUR 42K tax/currency edge case caught and hardened 15 Sep) and Incident B (16 Sep: an overly aggressive same-amount duplicate guard held 3 of 4 legitimate quarterly split invoices and queued ~USD 20.8K on a void review list; because destructive actions require human approval, zero live invoices were voided and the guard was refined the same evening).'
      ],
      aiSplit: [
        ['Entity, currency & tax-code routing', '100% deterministic lookup table (USD/CAD -> US org, GBP -> UK org, EUR -> EU org)', 'Zero AI in tax or legal-entity routing'],
        ['Duplicate prevention', 'Unique constraint on HubSpot deal_id + Xero ledger read-back before creation', 'Webhook retries or double-clicks can never create a second invoice'],
        ['Finance sign-off', 'Xero DRAFT creation + HMAC-signed approval link with expiry', 'Humans approve before an invoice becomes authoritative or reaches a customer'],
        ['Silent-loss prevention', 'Central error handler -> DLQ (daily retry x5 -> human alert) + 02:00 7-day CRM sweep', 'Even if HubSpot drops a webhook completely, the nightly sweep recovers it'],
      ],
      diagram: [
        { st: '01 INGRESS & BACKSTOP', title: 'Signed Webhook + 02:00 Sweep', sum: 'Real-time HubSpot webhook backed by nightly 7-day poll', detail: 'Verifies HMAC signature and persists the deal state row immediately. At 02:00 every night, a scheduled sweep re-reads the last 7 days of closed-won deals in HubSpot so a never-delivered webhook still converges.', contract: 'Verify X-HubSpot-Signature-v3\nUPSERT deal_invoice_map(deal_id) ON CONFLICT DO NOTHING\nCron 02:00: scan closedwon last 7d -> feed missing deals into router' },
        { st: '02 DETERMINISTIC ROUTER', title: '3-Entity / 4-Currency Resolver', sum: 'Maps currency & line items to US, UK or EU Xero org', detail: 'Validates mandatory fields, resolves entity (USD/CAD -> US, GBP -> UK, EUR -> EU), checks Xero directly if local state was lost (scenario S15 rebuilds state instead of duplicating), and computes deterministic tax codes.', contract: 'Entity map: { USD: "XERO_US", CAD: "XERO_US", GBP: "XERO_UK", EUR: "XERO_EU" }\nLedger check: GET /Invoices?InvoiceNumber=HS-{deal_id}' },
        { st: '03 HUMAN GATE', title: 'Draft Invoice & Signed Approval', sum: 'Creates Xero DRAFT and dispatches HMAC approval action', detail: 'Writes a Xero DRAFT invoice, records xero_invoice_id, and sends finance a summary with an HMAC-signed approval token. Nothing voids or posts externally without explicit sign-off.', contract: 'POST /api.xro/2.0/Invoices (Status: "DRAFT")\nToken: HMAC_SHA256(secret, deal_id + invoice_id + amount + exp)' },
        { st: '04 DLQ & ESCALATION', title: 'Central Error Handler & 5x Retry', sum: 'Dead-letter row + 06:00 retry x5 + fallback emergency alert', detail: 'Every workflow points its errorTrigger to one central handler that writes deal_invoice_dlq and alerts the team. DLQ rows retry at 06:00 up to 5 times, then escalate to a named human; if the DLQ write itself fails, an emergency secondary alert fires.', contract: 'Table: deal_invoice_dlq(deal_id, stage, err, attempts, next_retry)\nCron 06:00: retry WHERE attempts < 5\nattempts == 5 -> human_escalation_alert()' },
      ],
      safeguards: [
        '10 Dec 2026 live replica test log: 18/18 Scenario Runner PASS, 17/17 independent E2E harness PASS, 19/19 offline Node 22 selftest PASS.',
        'First run on 10 Dec (13:46 EET) caught a real undeployed fix on S12b (7-day reminder); fixed and re-verified 18/18 green at 13:51 EET - documented transparently in the attached live test log.'
      ],
      shots: [
        { src: '/admin/proof/shots/02-invoice-router-full.png', cap: 'n8n DEMO replica: Multi-entity invoice router with webhook ingress, 02:00 backstop and idempotency gate' },
        { src: '/admin/proof/shots/19-n8n-create-draft-convergence-canvas.png', cap: '24-node Xero Create Draft worker with pre-write Ledger Lookup & S15 Authorised-reality convergence' },
        { src: '/admin/proof/shots/18-n8n-approval-watcher-hmac-canvas.png', cap: '32-node Approval Watcher enforcing raw-body HMAC-SHA256 verification (HTTP 401 on tampered signature) before customer email' },
        { src: '/admin/proof/shots/03-alerts-slack-discord-demo.png', cap: 'Structured operational alerts raised by the guard and dead-letter handler (fictional Demo Co data)' }
      ],
      downloads: [
        { label: 'Redacted Architecture & Runbook (PDF)', href: '/admin/proof/architecture-runbook-hubspot-to-xero.pdf' },
        { label: 'Offline Node 22 Controls Demo (ZIP, 19 checks)', href: '/admin/proof/invoice-controls-demo.zip' },
        { label: 'Timestamped Live Test Log - 10 Dec 2026 (TXT)', href: '/admin/proof/live-test-log-2026-12-10.txt' },
      ],
      qa: [
        ['What happens if Xero is down for 3 hours when deals close?', 'The router catches the 503, writes a DLQ row with full context, alerts operations, and cleanly creates the draft on the next retry without losing or duplicating a single invoice (proven in scenarios S7-S9).']
      ]
    },

    {
      id: 'dutch-ws1-sovereign-platform',
      code: 'SYS-04',
      cat: 'saas',
      status: 'LIVE IN NL SINCE OCT 2026 · EXTENDED AT FIXED PRICE',
      badgeType: 'live',
      title: 'EU-Sovereign Zero-US-Cloud Financial Reporting Platform (Netherlands WS1)',
      era: 'Aug 2026 - Present · Dutch Education Accounting Firm (School Boards)',
      summary: 'Dutch-language multi-tenant financial reporting and Exact Online synchronisation platform hosted 100% in the Netherlands with zero US-owned cloud processors, database-level Row-Level Security per school board, Microsoft Entra ID SSO and encrypted daily backups.',
      metrics: [
        { v: '52/52', l: 'Sign-in & SSO E2E tests passing' },
        { v: '5/5', l: 'Postgres RLS mutation attacks blocked' },
        { v: '124/124', l: 'Automated unit tests passing' },
      ],
      stack: ['Next.js 15 (Self-Hosted NL)', 'Self-Hosted Supabase / Postgres RLS', 'Self-Hosted n8n (Docker)', 'TransIP VPS (Netherlands)', 'Exact Online OAuth2', 'Microsoft Entra ID SSO'],
      sandbox: 'rls',
      discovery: [
        'Dutch school-board financial data carries strict institutional sovereignty expectations: the client required 100% of compute, storage, workflows and backups inside the Netherlands under their direct control, with zero US-owned SaaS intermediaries.',
        'At the same time, one accounting practice serves multiple independent school boards (plus two distinct tenant modes: full-automation vs reporting-only), meaning a single cross-tenant query bug at the application layer would be an unacceptable breach.',
        'Every phase shipped at or under the agreed hour budget (19.0h vs 15-22h; 16.0h vs 22.5h), passed live verification in October 2026, and the client extended into a fixed-price follow-on phase.'
      ],
      aiSplit: [
        ['Multi-tenant school-board isolation', 'Enforced in PostgreSQL kernel via Row-Level Security policies on tenant_id', 'Even if a future route omits WHERE tenant_id = X, Postgres returns 0 foreign rows'],
        ['Exact Online financial sync', 'OAuth2 developer connector + human-in-the-loop gate before any future ledger write', 'Read-only financial truth in WS1; schema pre-built for WS2 PDF reports and WS3 OCR approvals'],
        ['Infrastructure hardening', 'SSH key-only hardening, DB port closed to public internet, HTTPS TLS, container health monitors', 'Verified against an 18-point locked architectural requirements ledger'],
      ],
      diagram: [
        { st: '01 IDENTITY', title: 'Client Microsoft Entra ID SSO', sum: 'School-board & accountant sign-in mapped to tenant claims', detail: 'Users authenticate via Microsoft Entra ID; session tokens bind the user strictly to their authorised school-board tenant memberships (verified across 52/52 sign-in E2E scenarios).', contract: '52/52 E2E sign-in checks:\n- Valid tenant member -> 200\n- Cross-tenant slug tampering -> 403\n- Expired/revoked session -> redirect' },
        { st: '02 NL COMPUTE', title: 'Next.js 15 + Self-Hosted n8n', sum: 'Dockerized on TransIP VPS in the Netherlands', detail: 'Zero US cloud dependencies. Next.js portal (Dutch UI) and self-hosted n8n Community Edition run inside a hardened Docker network on a Dutch TransIP VPS.', contract: 'Host: TransIP NL (Amsterdam)\nPublic ports: 443 (TLS reverse proxy only)\nPostgres 5432: internal Docker bridge only' },
        { st: '03 DB ISOLATION', title: 'PostgreSQL RLS Kernel Wall', sum: 'Row-Level Security proven by 5/5 mutation tests', detail: 'Every tenant table enables RLS + FORCE ROW LEVEL SECURITY. Our mutation suite deliberately strips application WHERE filters and proves 5/5 cross-tenant reads/writes are blocked by Postgres.', contract: 'ALTER TABLE gl_entries ENABLE ROW LEVEL SECURITY;\nCREATE POLICY tenant_iso ON gl_entries\n  USING (tenant_id = current_setting(\'app.tenant_id\')::uuid);' },
        { st: '04 ERP & BACKUP', title: 'Exact Online Sync & Encrypted Backup', sum: 'OAuth2 token vault + automated daily encrypted snapshots', detail: 'n8n synchronises Exact Online divisions with encrypted refresh-token rotation and daily automated backups + container health alerts.', contract: 'Exact Online OAuth2 (NL endpoint)\nDaily encrypted pg_dump + retention verification' },
      ],
      safeguards: [
        '5/5 RLS mutation tests: deliberate code mutations removing tenant filters are caught automatically in CI before deploy.',
        'Two client archetypes supported in schema from day one (full-automation vs reporting-only) so onboarding a new board is configuration, not schema surgery.'
      ],
      shots: [
        { src: '/admin/proof/shots/20-dutch-eu-workspace-voorbeeld.png', cap: 'Dutch multi-tenant workspace portal view running on fictional Voorbeeld entities (Jansen BV, Van Dijk Groep, Bakker Onderwijs)' },
        { src: '/admin/proof/shots/25-supabase-rls-policies.png', cap: 'Database-enforced PostgreSQL Row-Level Security (RLS) policy wall isolating tenant records at the kernel layer' },
      ],
      downloads: [],
      qa: [
        ['How does WS1 prove multi-client template safety?', 'Tenant configuration lives in data rows while isolation lives in Postgres RLS policies tested by 5/5 mutation attacks - the exact multi-tenant foundation for scaling dozens of agency clients safely.']
      ]
    },

    {
      id: 'accountancy-saas-20-modules',
      code: 'SYS-05',
      cat: 'saas',
      status: 'LIVE IN 10 DAYS · 20 MODULES · 3,230 CHECKS',
      badgeType: 'live',
      title: '20-Module Multi-Tenant Chartered Accountancy Client & Practice SaaS',
      era: 'Sep 2026 - Present · M.A. Whately & Co. (Dublin, Ireland - EU-Hosted)',
      summary: 'Took a multi-tenant client and practice SaaS from first git commit to live production in 10 days (23 Sep to 3 Oct 2026), expanding to 20 modules (16 client + 4 practice), 53 templates, 14 sector packs and 48 database migrations behind 3,230 automated regression checks and an 87-point deploy smoke test.',
      metrics: [
        { v: '10 days', l: 'First commit to live production' },
        { v: '20 modules', l: '16 client + 4 practice modules' },
        { v: '3,230 / 0', l: 'Automated checks passed (87/87 smoke)' },
      ],
      stack: ['Next.js / TypeScript', 'Supabase eu-west-1 (Dublin RLS)', 'Vercel Dublin Edge', 'Resend EU', 'Xero OAuth2', 'SEPA pain.001 XML', 'Playwright + 3,230 Checks'],
      sandbox: 'rls',
      video: { src: '/video/01-accountancy-platform-live-in-10-days-1920x1080.mp4', poster: '/video/01-accountancy-platform-live-in-10-days-1920x1080-poster.jpg', cap: '62-second walkthrough: 20 modules, VAT engine, bills reader, AML/IBAN gates and 3,000+ automated checks' },
      discovery: [
        'An Irish chartered accountancy firm had no proprietary software or AI service line when Adrian joined as Director of AI & Business Automation. Clients emailed bills as PDFs/photos, tracked VAT deadlines in spreadsheets, and lacked a single portal connecting practice staff and SME owners.',
        'Shipping fast for a statutory audit and tax firm meant speed could never come at the expense of compliance: Irish CRO/Revenue statutory deadlines, VAT rules (237 automated VAT cases), AML onboarding gates, masked PPS/IBAN numbers, and admin-only IBAN confirmation triggers all had to be enforced in code.'
      ],
      aiSplit: [
        ['VAT returns, cashflow & statutory tax dates', '100% deterministic TypeScript engines (237/237 VAT test cases passing)', 'Tax authorities do not accept probabilistic arithmetic'],
        ['Confirm-first AI assistant', 'Reads client context freely; every state-changing action stages a preview card requiring user click', '17/17 assistant unit tests + 8/8 E2E tests enforce zero unconfirmed writes'],
        ['Supplier IBAN & SEPA bank exports', 'Database trigger restricts IBAN confirmation to practice admins after AML gate clears', 'Prevents invoice-fraud IBAN swap from ever reaching a SEPA pain.001 bank file'],
      ],
      diagram: [
        { st: '01 AML & AUTH GATE', title: '192-Bit Tokens, AML Gate & RLS', sum: 'Dublin-hosted auth with masked PPS/IBAN and SSL Labs A', detail: 'Every client workspace sits behind an AML verification gate and Supabase eu-west-1 Row-Level Security across 48 migrations.', contract: 'Region: eu-west-1 (Dublin)\nPII masking: PPS & IBAN masked at API boundary\n48 SQL migrations with RLS policy coverage' },
        { st: '02 20 MODULES', title: '16 Client + 4 Practice Workspaces', sum: 'Bills, VAT, cashflow, quotes, audit risk, credit control, tasks', detail: 'Unified multi-tenant suite covering bills capture, Irish VAT engine, supplier payment runs, proposals/quotes, audit-risk scoring, cashflow forecasting and practice oversight.', contract: '20 modules · 53 templates · 14 sector presets\nValidated with 2 bookkeepers against real workflows' },
        { st: '03 AI + HUMAN', title: 'Dual-Model Reader & Confirm Assistant', sum: 'EU-only AI endpoints with deterministic validation', detail: 'US model endpoints disabled unless explicitly opted in; assistant actions require explicit user confirmation before mutating records.', contract: 'Assistant suite: 17/17 unit, 8/8 E2E\nZero silent ledger postings (Xero DRAFT + SEPA review)' },
        { st: '04 RELEASE GATE', title: '3,230 Regression Checks + 87 Smoke', sum: 'Automated CI + live post-deploy verification on every push', detail: 'Every release runs 3,000+ automated checks (3,230 passed, 0 failed on 17 Oct) followed by an 87-point production smoke suite (87/87 green on 3 Dec deploy).', contract: 'Pre-deploy: 3,230 automated checks (237 VAT cases)\nPost-deploy: 87/87 live smoke assertions' },
      ],
      safeguards: [
        'Database trigger blocks non-admin roles from marking any supplier IBAN as confirmed for SEPA XML export.',
        'Two remote bookkeepers ran structured workflow validation prior to client rollout.'
      ],
      shots: [
        { src: '/admin/proof/shots/05-client-platform-bills-demo.png', cap: 'Bills & AI extraction workspace (demo mode, synthetic sample data)' },
        { src: '/admin/proof/shots/07-client-platform-practice-demo.png', cap: 'Practice-wide multi-client oversight dashboard (demo mode)' },
        { src: '/admin/proof/shots/10-client-platform-vat-demo.png', cap: 'Deterministic Irish VAT return engine backed by 237 automated cases (demo mode)' },
        { src: '/admin/proof/shots/08-client-platform-audit-risk-demo.png', cap: 'Audit-risk & compliance review module (demo mode)' },
        { src: '/admin/proof/shots/09-client-platform-cashflow-demo.png', cap: 'Cashflow & working-capital visibility module (demo mode)' },
        { src: '/admin/proof/shots/06-client-platform-quotes-demo.png', cap: 'Client quotes & proposals module (demo mode)' },
        { src: '/admin/proof/shots/21-suite-credit-chaser-demo.png', cap: 'Automated debtor Payment Chaser module running in live sample-business demo mode' },
        { src: '/admin/proof/shots/22-suite-tax-calendar-demo.png', cap: 'Statutory CRO & Revenue Compliance Calendar module (demo mode)' },
        { src: '/admin/proof/shots/26-automated-release-checks-5526.png', cap: 'Automated release regression harness: 75 suites, 5,526 checks passed, 0 failed' },
      ],
      downloads: [],
      qa: [
        ['How did you ship 20 modules in 4 weeks (first live in 10 days) without regressions?', 'Parallel AI coding agents working in isolated git worktrees against a growing 3,230-check deterministic test harness and an 87-point live deploy smoke gate - no PR merges unless every prior module stays green.']
      ]
    },

    {
      id: 'dual-model-ai-bills-reader',
      code: 'SYS-06',
      cat: 'finance',
      status: '99.8% ACCURACY · < $0.01 / DOC · VERTEX AI EU',
      badgeType: 'live',
      title: 'EU-Hosted Dual-Model AI Bills Reader, VIES VAT Validator & SEPA Engine',
      era: 'Oct 2026 · Embedded inside M.A. Whately Suite (Replaces Per-Seat Capture Tools)',
      summary: 'Two EU-hosted multimodal models cross-check every supplier invoice field on Vertex AI EU (caching disabled), achieving 99.8% field accuracy (428/429 fields on a 64-file corpus) at under one cent per document, with SHA-256 $0 deduplication, live European Commission VIES checks, Xero DRAFT sync and SEPA pain.001 export.',
      metrics: [
        { v: '99.8%', l: '428 of 429 fields on 64-file corpus' },
        { v: '$0.0089', l: 'Worst-case cost/doc (~$0.0035 digital PDF)' },
        { v: '$0.00', l: 'Duplicate upload re-read cost via SHA-256' },
      ],
      stack: ['Vertex AI EU (Caching Off)', 'Dual-Model Consensus', 'EC VIES SOAP/REST API', 'Xero Bills DRAFT API', 'SEPA pain.001.001.03 XML'],
      sandbox: 'guard',
      discovery: [
        'Per-seat third-party OCR tools charge steep monthly fees per client while still letting single-model hallucinations slip into VAT boxes.',
        'Testing single-model extraction showed silent field disagreements on crumpled receipts and multi-rate VAT tables. Running two independent EU-hosted models in parallel and flagging any field disagreement lifted accuracy to 428/429 fields (with the single miss having zero accounting-coding impact) while costing $0.5669 across the entire 64-file benchmark.'
      ],
      aiSplit: [
        ['Field extraction from PDFs/scans', 'Two EU-hosted models extract independently; consensus engine compares every field', 'Eliminates single-model silent hallucinations'],
        ['Arithmetic & VAT validation', 'Code checks net + VAT == gross to the cent and validates EU VAT numbers live against VIES', 'Any cent mismatch forces human review before Xero'],
        ['Duplicate & spend control', 'SHA-256 file hash returns cached extraction at $0; tenant usage allowances alert at 80% and block at 100%', 'Prevents runaway API bills on bulk re-uploads'],
      ],
      diagram: [
        { st: '01 HASH & QUOTA', title: 'SHA-256 Dedupe & 80/100% Cap', sum: 'Zero-cost re-reads and per-tenant allowance gate', detail: 'Computes SHA-256 of uploaded bytes; exact duplicates resolve instantly at $0. Checks tenant monthly allowance before invoking any model.', contract: 'SHA-256 hit -> $0.00 instant return\nQuota gate: warn at 80%, hold at 100%' },
        { st: '02 EU CONSENSUS', title: 'Dual-Model Vertex AI EU Read', sum: 'Two models cross-check supplier, date, totals, VAT & IBAN', detail: 'Calls pinned Vertex AI EU endpoints with provider caching disabled. Compares extracted JSON field by field; disagreements highlight exact fields for review.', contract: 'Benchmark: 64 files -> 428/429 fields exact (99.8%)\nTotal benchmark cost: USD 0.5669 (0.886c worst-case/file)' },
        { st: '03 VIES & MATH', title: 'Deterministic Tax & VIES Check', sum: 'Line-item sum check + live EC VIES VAT number verification', detail: 'Verifies line totals + tax breakdown sum exactly to invoice gross and queries European Commission VIES for intra-EU VAT validity.', contract: 'assert abs((net + vat) - gross) < 0.01\nVIES lookup -> store consultation timestamp & status' },
        { st: '04 XERO & SEPA', title: 'Idempotent Xero DRAFT & SEPA XML', sum: 'Posts DRAFT bill and exports pain.001 from confirmed IBANs', detail: 'Creates idempotent Xero DRAFT bill for bookkeeper approval and generates bank-ready SEPA pain.001 XML strictly for admin-confirmed supplier IBANs.', contract: 'Xero Status: DRAFT (idempotency key = tenant + sha256)\nSEPA pain.001: requires iban_confirmed_by_admin == true' },
      ],
      safeguards: [
        'US model fallback is hard-disabled by default so client financial documents never leave EU endpoints.',
        'Browser pre-processing pipeline lifted mobile-photo legibility from 86.7% to 97.6% with zero silent errors.'
      ],
      shots: [
        { src: '/admin/proof/shots/05-client-platform-bills-demo.png', cap: 'Dual-model AI bills reader workspace with field confidence and VIES verification' }
      ],
      downloads: [],
      qa: [
        ['Why two models instead of one bigger frontier model?', 'Two fast EU-hosted models cross-checking each other catch disagrees deterministically for under $0.009/file - cheaper, faster, and safer than trusting one model blindly.']
      ]
    },

    {
      id: 'offline-private-rag-12k',
      code: 'SYS-07',
      cat: 'rag',
      status: 'LIVE ON-PREM · 12K DOCS · 0 PEN-TEST FINDINGS',
      badgeType: 'live',
      title: 'Offline Private AI Search Engine (12,000+ Tax & Audit Documents, Zero Internet)',
      era: '2026 · Regulated Accountancy & Advisory Knowledge Base',
      summary: 'Air-gapped private RAG system over 12,000+ internal tax, audit and client documents running a 4-bit quantised 30B Mixture-of-Experts model (Qwen3-30B-A3B) on a single 24 GB GPU with zero outbound internet, SharePoint/OneDrive folder permissions, hybrid BM25 + vector retrieval and mandatory inline citations.',
      metrics: [
        { v: '90%+', l: 'Correct & cited (96% top-5 recall)' },
        { v: '< 1%', l: 'Unsupported claims on 500 held-out Qs' },
        { v: '0 / 0', l: 'Critical/high findings on external pen test' },
      ],
      stack: ['Qwen3-30B-A3B (4-Bit MoE, 24 GB GPU)', 'Hybrid Vector + BM25 + Local Reranker', 'SharePoint / OneDrive ACL Sync', 'Citation Verifier', 'Zero Outbound Egress'],
      sandbox: 'rag',
      discovery: [
        'Staff spent ~15 minutes per query hunting across 12,000+ folders of tax memos, statutory guidance and prior engagements, yet cloud LLMs were off-limits for sensitive audit files and junior staff could not be allowed to retrieve partner-only M&A or payroll folders.',
        'Pure vector search missed exact statutory section codes (e.g. Irish TCA 1997 sections or invoice numbers), while naive RAG occasionally synthesized plausible-sounding tax conclusions not backed by the retrieved chunk.'
      ],
      aiSplit: [
        ['Document access control (ACLs)', 'Pre-retrieval filter intersects SharePoint/OneDrive group ACLs with chunk IDs before ranking', 'The LLM never even sees chunks outside the user\'s folder permissions'],
        ['Exact code + semantic retrieval', 'Reciprocal Rank Fusion over BM25 lexical search + local dense embeddings + local cross-encoder reranker', '96% right-source recall in top 5 chunks'],
        ['Zero-hallucination citation gate', 'Post-generation verifier checks every claim maps to a retrieved chunk span; else returns "Not in the documents"', '0 uncited answers on the 100-question benchmark; <1% unsupported on 500 held-out questions'],
      ],
      diagram: [
        { st: '01 ACL INGEST', title: 'SharePoint Sync & Permission Tags', sum: '12K docs chunked locally with folder-level ACL principals', detail: 'Incremental local indexer parses PDFs, Word memos and spreadsheets while mirroring SharePoint/OneDrive security groups onto every chunk.', contract: 'Corpus: 12,000+ documents\nNetwork policy: 0.0.0.0/0 outbound DROP (air-gapped VLAN)' },
        { st: '02 HYBRID SEARCH', title: 'BM25 + Dense Vector + Reranker', sum: 'Pre-filtered by user ACLs; 96% top-5 source recall', detail: 'Applies strict SQL/index ACL filter first, fuses BM25 + local dense vectors, and re-scores top candidates with a local cross-encoder.', contract: 'WHERE acl_groups && current_user_groups\nTop-5 source recall: 96% on 100-Q benchmark' },
        { st: '03 LOCAL 30B MOE', title: 'Qwen3-30B-A3B on Single 24 GB GPU', sum: 'Fast active-parameter inference on commodity hardware', detail: '4-bit quantised 30B MoE activates ~3B parameters per token, delivering sub-30-second end-to-end lookups without cloud GPUs.', contract: 'Hardware: 1x 24 GB VRAM GPU\nLookup time: ~15 min manual -> < 30 sec' },
        { st: '04 CITATION FIREWALL', title: 'Prompt-Injection & Citation Gate', sum: '0 uncited answers · 0 leaks on 150 red-team prompts', detail: 'Strips indirect prompt-injection instructions inside untrusted documents and blocks any response lacking verifiable inline source citations.', contract: '500 held-out evals: < 1% unsupported\n150 red-team attacks: 0 cross-ACL leaks\n2,000+ live staff queries in first 3 months' },
      ],
      safeguards: [
        'Passed independent external penetration test with 0 critical and 0 high findings.',
        '2,000+ real staff queries served in the first 3 months with zero outbound internet traffic.'
      ],
      shots: [],
      downloads: [],
      qa: [
        ['How can an agency reuse this for client FAQ knowledge bases on voice and chat?', 'Same strict retrieval rule: tenant-isolated chunks + deterministic refusal when an answer is not in the client\'s approved FAQ sheet, so a voice agent never invents a property price, fee or opening hour.']
      ]
    },

    {
      id: 'ai-output-usage-guard',
      code: 'SYS-08',
      cat: 'rag',
      status: '24/24 LIVE SCENARIOS PASSING · 48 NODES',
      badgeType: 'live',
      title: 'Deterministic AI Output, Number-Parity & Spend Circuit-Breaker Guard',
      era: 'Dec 2026 · Reusable Production Guardrail Layer for Client-Facing AI',
      summary: '48-node n8n + deterministic code guardrail sitting between any LLM and client-facing channels (reports, ads, emails, chat): enforces 14 deterministic checks including SQL number parity, prompt-injection blocking at $0 model spend, banned-word filters, per-tenant budget caps (80%/100%) and a 3-failure circuit breaker.',
      metrics: [
        { v: '24 / 24', l: 'Adversarial & failure scenarios passed' },
        { v: '14 checks', l: 'Run on every AI draft before release' },
        { v: '$0.00', l: 'Model spend on blocked prompt injection' },
      ],
      stack: ['n8n (48 nodes)', 'Deterministic JS/SQL Validator', 'Circuit Breaker State', 'Per-Tenant Spend Ledger', '15-Min Alert Dedupe'],
      sandbox: 'guard',
      discovery: [
        'Client-facing AI fails in four expensive ways: inventing a metric not in the database (e.g. stating 214 leads instead of 141, or ROAS 4.1x instead of 3.0x), making prohibited legal claims ("guaranteed"), looping endlessly during an API hiccup and burning budget, or obeying prompt-injected user input.',
        'We engineered one drop-in guard gateway where AI is treated strictly as an untrusted drafter and deterministic code holds the release key.'
      ],
      aiSplit: [
        ['Pre-flight security & budget check', 'Blocks prompt-injection regex/heuristics, open circuit breakers, and >100% tenant caps BEFORE calling the LLM', 'Saves 100% of token spend on attacks or runaway loops'],
        ['Numeric truth verification', 'Extracts every numeral/%/currency in AI output and matches it against the source SQL/JSON payload', 'An AI monthly report cannot state a single number that is not in the client\'s database'],
        ['Alert hygiene', '3s timeout + 1 retry, 5-min breaker after 3 failures in 10 min, 15-min alert deduplication', 'Prevents alert storms while surfacing every held draft to human review'],
      ],
      diagram: [
        { st: '01 PRE-LLM GATE', title: 'Injection, Loop & Budget Cap Check', sum: 'Blocks at $0 before any model API call', detail: 'Checks prompt-injection signatures, per-tenant 3x/10m loop counter, 5-minute circuit breaker, and 80%/100% spend cap before spending a single token.', contract: 'Live log (10 Dec): cap lowered to $0.02 after $0.0465 spent -> next run blocked at $0.00 model spend' },
        { st: '02 BOUNDED LLM', title: '3s Timeout + 1 Retry Draft Call', sum: 'Structured JSON output with strict token ceiling', detail: 'Invokes the configured EU LLM under a strict timeout and retry budget, capturing exact prompt/completion token cost into the tenant ledger.', contract: 'Clean run cost: $0.0093 · 14/14 checks PASS' },
        { st: '03 14-CHECK VALIDATOR', title: 'Number Parity, Claims & Length', sum: 'Verifies every number against SQL source truth', detail: 'Catches fabricated counts (214 vs 141), inflated ratios (4.1 vs 3.0), character overflows (36 vs 30 max), and banned words ("guaranteed").', contract: 'Held case: 6 of 14 checks failed -> routed to human hold queue, never sent to client' },
        { st: '04 HUMAN HOLD & DEDUPE', title: 'Hold Queue & 15-Min Alert Dedupe', sum: '3 held runs -> 2 deduplicated team alerts', detail: 'Failed drafts sit in a review queue with exact diff reasons highlighted; duplicate alerts within 15 minutes fold cleanly so ops channels stay readable.', contract: '24/24 live scenarios PASS on 10 Dec 2026 (13:45 EET)' },
      ],
      safeguards: [
        'Test every single check yourself right now in Lab 03 (edit source SQL numbers or inject hallucinated figures in real time).'
      ],
      shots: [
        { src: '/admin/proof/shots/01-ai-output-usage-guard-full.png', cap: '48-node AI Output & Usage Guard canvas: pre-LLM firewall, 14-check validator, circuit breaker and human hold' },
        { src: '/admin/proof/shots/03-alerts-slack-discord-demo.png', cap: 'Held-output alert showing the exact 6 failed checks (214 vs 141, ROAS 4.1 vs 3.0, "guaranteed")' }
      ],
      downloads: [
        { label: 'Live 24/24 Guard Test Log (10 Dec 2026)', href: '/admin/proof/live-test-log-2026-12-10.txt' }
      ],
      qa: [
        ['How does this protect client agency\'s monthly client PDF reports?', 'Every monthly report reads four SQL views, and if we include an executive summary paragraph, AC-PRE-04 checks every number in that paragraph against the SQL view output before generating the PDF.']
      ]
    },

    {
      id: '3descu-factory-mcp',
      code: 'SYS-09',
      cat: 'factory',
      status: 'FOUNDER · 5 TO 200+ PRINTERS · x65 TURNOVER · 57% NET MARGIN',
      badgeType: 'live',
      title: '3Descu: 200+ Printer AI-Automated Factory, 4-Language SaaS & Official MCP Server',
      era: 'Jun 2022 - Present · TREIDESCUPRINT SRL (ISO 9001:2015, 30 Countries)',
      summary: 'Founded on a 1st-ranked EU start-up grant (~EUR 60K) with 5 printers in an apartment and scaled without outside equity to 200+ 3D printers ("one of the largest 3D printing factories in Eastern Europe", Romania Journal), x65 turnover (~EUR 190K / RON 982K in 2025) at 57% net profit margin, ~80% AI-automated operations, and one of the first manufacturing servers in the Official MCP Registry.',
      metrics: [
        { v: 'x65 / 57%', l: '3-yr turnover growth & 2025 net margin' },
        { v: '133 / 133', l: 'Release checkers (310,294 assertions)' },
        { v: '10 press', l: 'Articles in 1 week at EUR 0 ad spend' },
      ],
      stack: ['React / TypeScript', 'Supabase (38 Edge Functions)', 'Stripe + ANAF e-Factura + EU VIES', 'Official MCP Registry Server', 'Local Vision AI (First-Layer QC)', '929 Commits / 399 PRs'],
      video: { src: '/video/03-3descu-factory-platform-mcp-1920x1080.mp4', poster: '/video/03-3descu-factory-platform-mcp-1920x1080-poster.jpg', cap: '61-second walkthrough: 4-language instant geometry quoting SaaS, official MCP server and 133-checker release gate' },
      discovery: [
        'Scaling custom manufacturing across 2,000+ orders and 1,600+ B2B/B2C buyers in 30 countries (45% to Germany) normally drowns a small team in manual CAD quoting, VAT/reverse-charge invoicing, customer emails, and failed overnight print jobs.',
        'Rather than hiring a bloated back-office, Adrian trained a 5-person physical production team under ISO 9001:2015 SOPs and built the entire software + AI operating stack solo (929 commits, 399 merged PRs in 5 months) so ~80% of non-physical work runs automatically.'
      ],
      aiSplit: [
        ['3D mesh geometry pricing & EU VAT', 'Deterministic mesh volume/surface/support physics calibrated on measured parts + VIES reverse-charge logic', 'Instant quotes accurate to physical machine time and filament mass'],
        ['Machine-customer storefront (MCP)', '4 keyless, rate-limited MCP tools (io.github.cadi27tech/3descu-quote) in Official MCP Registry', 'Lets ChatGPT and Claude quote real manufacturing parts directly - sparked 10 press articles in 5 days'],
        ['Shop-floor & inbox automation', 'Local vision AI inspects first-layer bed photos (~15 kg filament saved/mo, 0 cloud egress); hitl email drafter (70% sent unedited)', 'Cuts response times from hours to minutes while keeping a human click on edge cases'],
      ],
      diagram: [
        { st: '01 OMNI-INGRESS', title: '4-Lang Web + Official MCP Server', sum: 'EN/RO/DE/FR CAD quoting + ChatGPT/Claude MCP tools', detail: 'Buyers upload STL/STEP/3MF in 4 languages or query io.github.cadi27tech/3descu-quote directly from AI assistants.', contract: 'MCP Registry: io.github.cadi27tech/3descu-quote (18 Oct 2026)\n4 tools, keyless, rate-limited' },
        { st: '02 QUOTE & TAX', title: '38 Edge Functions & EU e-Factura', sum: 'Deterministic geometry pricing, Stripe, VIES & e-Factura', detail: 'Calculates material/machine cost, validates EU B2B VAT reverse charge, collects payment, and reconciles 1,863 multi-channel customer records within EUR 1 across 5 channels (13/13 audits).', contract: '5 channels · 1,863 records reconciled within EUR 1\nGDPR suppression enforced in code' },
        { st: '03 FLOOR AI', title: 'First-Layer Vision & Comms AI', sum: '~15 kg/mo filament saved + EUR 0/mo social agent', detail: 'Local vision model flags spaghetti/adhesion defects on layer 1 without photos leaving the factory; human-approved AI drafts handle 70% of support replies without edits.', contract: '2,000+ orders · 1,600+ buyers · 4.7/5 verified rating\n1 in 3 returning buyers · ListaFirme #1 in 3 categories' },
        { st: '04 RELEASE GATE', title: '133 Checkers & 310,294 Assertions', sum: '74-second full-platform audit before every release', detail: '929 commits and 399 PRs gated by 133 automated checkers (including 19/19 press fact-checkers and mutation-tested pricing guards).', contract: '1 Nov 2026 gate log: 133/133 PASS · 310,294 assertions in 74s' },
      ],
      safeguards: [
        'ISO 9001:2015 certified quality management system; ranked 1st in Gorj county across 3 ListaFirme Topul Firmelor 2026 categories.'
      ],
      shots: [
        { src: '/admin/proof/shots/24-3descu-factory-hall-200-printers.jpg', cap: '3Descu ISO 9001:2015 production hall (scaled from 5 printers in an apartment to 200+ industrial 3D printers)' },
        { src: '/admin/proof/shots/23-3descu-claude-mcp-live.png', cap: 'Claude calling the live Official MCP Registry server (io.github.cadi27tech/3descu-quote) to price 50 PETG brackets' },
        { src: '/admin/proof/shots/04-3descu-quote-platform.png', cap: '3Descu 4-language (EN/DE/FR/NL) instant 3D print quoting platform' },
        { src: '/admin/proof/shots/11-3descu-quote-summary.png', cap: 'Live deterministic geometry quote breakdown and material selector' }
      ],
      downloads: [],
      qa: [
        ['Why does 3Descu matter to an AI services partner?', 'Because I am not just a ticket-taker - I own and operate a real 200-printer European business running at a 57% net margin on automation I built and maintain myself.']
      ]
    },

    {
      id: 'highcrowd-eu-ecsp-licence',
      code: 'SYS-10',
      cat: 'fintech',
      status: 'GRANTED MAR 2024 · ROMANIA\'S 4TH ASF EU ECSP LICENCE',
      badgeType: 'live',
      title: 'EU Crowdfunding Regulatory Authorisation (ECSP), PSD2 Escrow & 8-Min KYC/AML',
      era: 'Oct 2022 - Oct 2025 · Chief Operations Officer (COO) at HighCrowd',
      summary: 'Led an 8-person cross-functional FinTech team as COO and served as lead on the Romanian Financial Supervisory Authority (ASF) authorisation audit under Regulation (EU) 2020/1503, securing Romania\'s 4th EU ECSP licence (2nd for real estate), integrating LemonWay PSD2 escrow, and cutting automated KYC/AML onboarding from ~45 minutes to 8 minutes.',
      metrics: [
        { v: '4th in RO', l: 'ASF EU ECSP licence (Mar 2024)' },
        { v: '45m -> 8m', l: 'Automated investor KYC/AML onboarding' },
        { v: '7-figure', l: 'Investor funding placed on platform' },
      ],
      stack: ['EU ECSP Reg 2020/1503', 'LemonWay PSD2 Payment & Escrow', 'Automated KYC / AML / Sanctions', 'BCP, Risk & Outsourcing Governance', 'External Pen-Test Remediation'],
      discovery: [
        'Under EU Regulation 2020/1503, unlicensed crowdfunding platforms could no longer operate across the EU. Passing the ASF audit required proving not just policy binders, but working technical controls: segregated PSD2 payment escrow, appropriateness testing, cooling-off reflection windows, AML screening, business continuity and external penetration testing.',
        'Meanwhile, manual 45-minute KYC checks caused severe investor drop-off before wallet funding.'
      ],
      aiSplit: [
        ['Investor appropriateness & reflection period', 'Deterministic regulatory rule engine enforcing KIIS disclosures and 4-day pre-contractual reflection', 'Mandatory statutory investor-protection rules under ECSP'],
        ['Identity & AML onboarding', 'Automated document/liveness verification + PEP/sanctions screening with compliance-officer escalation queue for edge hits', 'Cut onboarding from ~45 min to 8 min while tightening auditability'],
      ],
      diagram: [
        { st: '01 KYC / AML', title: '8-Minute Investor Onboarding', sum: 'Automated ID, PEP/sanctions & appropriateness test', detail: 'Replaced manual document chasing with automated verification and risk scoring, escalating only true compliance flags to human officers.', contract: 'Onboarding time: ~45 min -> 8 min (internal measure)\n100% audit trail retained for regulator inspection' },
        { st: '02 PSD2 ESCROW', title: 'LemonWay Segregated Wallets', sum: 'Platform never touches client funds directly', detail: 'Integrated LemonWay PSD2 payment institution APIs for investor wallets, issuer escrow and automated payout reconciliation.', contract: 'Segregated PSD2 accounts + webhook reconciliation' },
        { st: '03 ECSP CONTROLS', title: 'KIIS, Cooling-Off & Governance', sum: 'Statutory disclosures, conflicts, BCP & outsourcing register', detail: 'Authored and operationalised risk, complaints, conflicts-of-interest, business-continuity and ICT outsourcing frameworks.', contract: 'Regulation (EU) 2020/1503 full compliance dossier' },
        { st: '04 ASF LICENCE', title: 'Pen-Test & ASF Authorisation', sum: 'Licence granted March 2024; 7-figure funding placed', detail: 'Coordinated external security testing, regulatory Q&A rounds with the ASF, and mentored an 8-person cross-functional team.', contract: 'ASF Register: Romania\'s 4th ECSP licence (Mar 2024)' },
      ],
      safeguards: [
        'Direct regulator-facing governance experience means GDPR DPAs, sub-processor registers, EU AI Act Article 50 disclosures and audit logs are built into software architecture from day one, never bolted on after.'
      ],
      shots: [],
      downloads: [],
      qa: [
        ['How does FinTech COO experience help a fast-growing AI agency?', 'When your enterprise or real-estate clients ask tough GDPR, DPA, SCC or AI Act questions, I already know how European regulators audit sub-processors, retention, and human-in-the-loop controls.']
      ]
    },

    {
      id: 'practice-delivery-587-clients',
      code: 'SYS-11',
      cat: 'finance',
      status: 'LIVE · 587 CLIENT RECORDS · 3,172 WRITES / 0 FAILURES',
      badgeType: 'live',
      title: '587-Client Practice Delivery Engine & 749-Invoice Xero Revenue Audit',
      era: 'Oct - Nov 2026 · M.A. Whately & Co. (10+ Staff + Owner)',
      summary: 'Rebuilt an accountancy firm\'s entire delivery and task-ownership operating system across 587 client records and 97 custom fields (3,172 migrated writes with 0 failures), built 11 role dashboards (13/13 checks), and joined 749 Xero invoices against the client roll to surface 391 unbilled/dormant records.',
      metrics: [
        { v: '3,172 / 0', l: 'Production writes & 0 failures (587 clients)' },
        { v: '587 -> 38', l: 'Noisy payroll tasks prevented via dry-run' },
        { v: '391 found', l: 'Unbilled/dormant clients across 749 invoices' },
      ],
      stack: ['Practice Workflow Engine (5 Lists, 97 Fields)', 'Xero Sales Invoice Join', 'Dry-Run Migration Harness', '7/14/30/60-Day Credit Control', 'Date-Gated Go-Live Switches'],
      discovery: [
        'Tasks lived across scattered lists hitting platform 1,500-item caps, statutory annual-accounts deadlines drifted from fiscal year-ends, and nobody could see in one view which active clients had not been billed in 12 months.',
        'During rehearsal on 1 Oct, our mandatory dry-run simulator caught a flag mismatch that would have spawned 587 payroll tasks instead of the 38 true payroll clients - saving the 10+ person team from day-one chaos before a single live task was written.'
      ],
      aiSplit: [
        ['Statutory due-date & payroll task generation', 'Deterministic calendar rules + mandatory dry-run diff report before live writes', 'Prevented 549 false payroll tasks on 1 Oct dry run'],
        ['Xero billing leakage audit', 'Deterministic entity-matching join across 749 Xero invoices vs 587 CRM client records', 'Surfaced 196 matched, 391 unbilled/dormant, 187 clean fee updates written with 0 failures'],
      ],
      diagram: [
        { st: '01 SCHEMA & DRY-RUN', title: '97-Field Schema & Dry-Run Diff', sum: '587 -> 38 payroll catch before touching live staff boards', detail: 'Every bulk rule executes in dry-run mode first, printing exact record diffs for principal sign-off.', contract: '3,172 field writes · 0 failed (13 Oct 2026)' },
        { st: '02 XERO AUDIT', title: '749-Invoice Ledger Reconciliation', sum: 'Joined CRM against Xero to expose unbilled work', detail: 'Cross-checked 12 months of Xero sales invoices against client service flags, labelling uncertain matches "Estimated, please check" rather than guessing.', contract: '749 invoices -> 391 unbilled/dormant surfaced' },
        { st: '03 DASHBOARDS', title: '10 Staff + Owner Dashboards', sum: 'Owner and due date on every client job (13/13 checks)', detail: 'Per-person workload views and principal bottleneck board verified across 13/13 acceptance checks.', contract: '11 dashboards · 1,500-item list cap respected across 3 spaces' },
        { st: '04 CREDIT CONTROL', title: '7 / 14 / 30 / 60-Day Chasers', sum: 'Date-gated switches tested on internal emails first', detail: 'Automated debtor reminders staged behind date-gated switches and tested on internal mailboxes prior to live client activation.', contract: 'Staged rollout after peak tax-filing window' },
      ],
      safeguards: [
        'Uncertain ledger matches are explicitly tagged "Estimated, please check" so humans verify edge cases rather than trusting fuzzy joins.'
      ],
      shots: [
        { src: '/admin/proof/shots/07-client-platform-practice-demo.png', cap: 'Practice delivery & client deadline oversight view' }
      ],
      downloads: [],
      qa: []
    },

    {
      id: 'hotel-group-revenue-efactura',
      code: 'SYS-12',
      cat: 'finance',
      status: 'LIVE · 5 HOTELS (~388 ROOMS) · 5.0 STARS (LARGEST UPWORK CONTRACT)',
      badgeType: 'live',
      title: '5-Hotel Daily Revenue Reconciliation (6 Reports/Day) & ANAF e-Factura',
      era: 'Mar 2026 - Present · Multi-Property Hospitality Group (Spain & Romania)',
      summary: 'Automated daily PMS and POS revenue ingestion across 5 hotels (~388 rooms), producing 6 daily management and accounting reports matched cell-by-cell (100% POS parity) to the accounting team\'s figures, plus automated Romanian ANAF e-Factura guest XML invoicing.',
      metrics: [
        { v: '5 hotels', l: '~388 rooms · 6 daily reports automated' },
        { v: '100% match', l: 'Cell-by-cell parity vs accountants\' books' },
        { v: '5.0 stars', l: 'Largest Upwork contract in history' },
      ],
      stack: ['PMS & POS Export Pipelines', 'Deterministic Reconciliation Engine', 'ANAF e-Factura UBL XML', 'Missing-File Alerting', 'Daily Contract Tests'],
      discovery: [
        'Hospitality PMS and POS systems frequently have limited or brittle APIs and inconsistent VAT/payment-method buckets across properties. Finance staff spent hours each morning reconciling room revenue, F&B POS totals, city taxes and card settlements.',
        'Instead of silently outputting partial totals when a night-audit export arrived late or changed column layout, we built schema contract checks that halt and alert on missing inputs.'
      ],
      aiSplit: [
        ['Revenue, VAT & POS reconciliation', '100% deterministic cell-by-cell accounting rules calibrated against 3 full days of accountant sign-off sheets', 'Caught 2 real historical manual spreadsheet errors during parallel run'],
        ['Schema drift protection', 'Daily contract check validates every PMS/POS export column and tax bucket before aggregation', 'Breaks loudly to ops, never silently into executive numbers'],
      ],
      diagram: [
        { st: '01 PMS / POS INGEST', title: '5-Property Night-Audit Collector', sum: 'API + scheduled structured exports across ~388 rooms', detail: 'Collects daily room, F&B POS and payment-terminal closes across all 5 hotels.', contract: '5 properties · ~388 rooms · contract check on every file' },
        { st: '02 CELL RECONCILER', title: '100% Accountant Parity Engine', sum: 'Matched cell by cell across 6 daily report types', detail: 'Normalizes tax buckets, comps, deposits and card settlements; verified 100% POS parity over multi-day parallel close.', contract: '6 reports/day · 2 manual accounting discrepancies uncovered' },
        { st: '03 ANAF E-FACTURA', title: 'Statutory UBL XML e-Invoicing', sum: 'Validates B2B tax IDs and submits compliant e-Factura XML', detail: 'Generates statutory Romanian e-Factura XML payloads with validation gates before government submission.', contract: 'UBL 2.1 CIUS-RO validation before transmit' },
        { st: '04 ALERTING', title: 'Missing-Close & Drift Watchdog', sum: 'Zero silent gaps when a hotel night-audit lags', detail: 'Raises an explicit property-specific alert if any POS/PMS feed is missing by morning cutoff.', contract: 'Upwork rating: 5.0 / 5.0 (largest contract)' },
      ],
      safeguards: [
        'Direct precedent for integrating niche industry systems like Dutch Realworks: API first, structured scheduled export second, daily contract test always.'
      ],
      shots: [],
      downloads: [],
      qa: []
    },

    {
      id: 'xero-prepayments-and-fee-engine',
      code: 'SYS-13',
      cat: 'finance',
      status: '107/107 EXACT BOOKKEEPER MATCH · LIVE DAILY SINCE 16 OCT 2026',
      badgeType: 'live',
      title: 'Xero Prepayment Journals & Deterministic Fee Engine ("When AI Was the Wrong Tool")',
      era: 'Oct 2026 · Irish Tour Operator & Chartered Accountancy Fee Engine',
      summary: 'Two production case studies in deliberately choosing deterministic code over generative AI: (1) automated Xero prepayment journals by arrival month matching the bookkeeper 107/107 across 59 suppliers while leaving 271 non-prepayment bills untouched, and (2) a temperature-0 fee-proposal calculator aligned with July 2025 Irish DPC guidance that replaced EUR 739-1,479/yr SaaS.',
      metrics: [
        { v: '107 / 107', l: 'Exact journal match to bookkeeper' },
        { v: '271 / 271', l: 'Non-prepayment bills left untouched' },
        { v: '10 / 10', l: 'Consecutive clean daily production runs' },
      ],
      stack: ['Python / TypeScript Deterministic Engines', 'Xero Manual Journals & Bills API', 'GitHub Actions Scheduled Runner', 'DPC July 2025 Governance Alignment'],
      discovery: [
        'A tour operator pays hotels and airlines months ahead of guest arrival; recognising cost in the arrival month required tedious manual Xero prepayment reversals across 59 suppliers.',
        'Similarly, the accountancy firm initially asked for an AI tool to price client fee proposals. Citing Irish Data Protection Commission (DPC) July 2025 guidance on explainability and automated pricing fairness, Adrian advised against an LLM pricer and shipped a deterministic rule calculator instead (with optional temperature-0 prose formatting), saving EUR 739-1,479/year in proposal software.'
      ],
      aiSplit: [
        ['Arrival-month accrual & reversal math', 'Pure deterministic date/cent parser tested against 378 real historical bills (107 prepayments + 271 standard)', '107/107 cent-for-cent match before enabling live daily runs'],
        ['Client fee quoting', 'Deterministic complexity matrix computes exact EUR fee; every figure is reproducible and auditable', 'Zero pricing variance between identical prospects'],
      ],
      diagram: [
        { st: '01 BILL CLASSIFIER', title: '107 Prepayments vs 271 Standard', sum: '59 suppliers parsed with zero false positives', detail: 'Identifies true future-arrival supplier bills and ignores ordinary operating expenses (271/271 untouched).', contract: 'Historical acceptance test: 107/107 matched, 271 untouched' },
        { st: '02 JOURNAL DRAFT', title: 'Cent-Exact Reversal Schedule', sum: 'Drafts prepayment & arrival-month release journals in Xero', detail: 'Computes exact penny rounding and posts draft journals for bookkeeper approval.', contract: 'Live since 16 Oct 2026 · 10/10 clean scheduled runs' },
        { st: '03 FEE ENGINE', title: 'Deterministic Proposal Calculator', sum: 'Replaced EUR 739-1,479/yr proposal SaaS', detail: 'Computes transparent fee tiers from entity type, transaction volume, payroll headcount and VAT frequency.', contract: 'Aligned with July 2025 DPC automated-decision guidance' },
        { st: '04 AUDIT LOG', title: 'Idempotent Run Ledger', sum: 'Re-running any day produces zero duplicate journals', detail: 'Tracks bill-to-journal mapping hashes so manual re-runs stay idempotent.', contract: '0 duplicate journals across all production runs' },
      ],
      safeguards: [
        'Proves senior architectural judgement: knowing when NOT to use an LLM saves money, eliminates hallucinations, and satisfies regulators.'
      ],
      shots: [
        { src: '/admin/proof/shots/06-client-platform-quotes-demo.png', cap: 'Deterministic fee & proposal quoting module inside the accountancy platform' }
      ],
      downloads: [],
      qa: []
    },

    {
      id: 'plc-prompt-optimizer-300',
      code: 'SYS-14',
      cat: 'rag',
      status: '300-CASE REGRESSION LOCK · 5.0 STARS + CLIENT BONUS',
      badgeType: 'live',
      title: 'Self-Improving LLM Prompt Optimizer for Industrial PLC Code Migration',
      era: '2026 · Danish Industrial Automation Engineering Firm',
      summary: 'Three-role closed-loop LLM evaluation and prompt-refinement harness (Generator, Deterministic/AST Grader, Prompt Mutator) across 12 workflows, 9 prompts and a 300-case legacy-to-modern PLC code dataset, backed by an SQLite monotonic regression lock so newly fixed edge cases can never break previously passing cases.',
      metrics: [
        { v: '300 cases', l: 'Industrial PLC migration benchmark' },
        { v: '27 / 27', l: 'System integrity checks (12 workflows)' },
        { v: '5.0 + bonus', l: 'Upwork rating & discretionary client bonus' },
      ],
      stack: ['Python / SQLite Eval Store', '12 Workflows & 9 Versioned Prompts', '50-Test Fast Inner Loop + 300-Case Full Gate', 'Monotonic Non-Regression Lock'],
      discovery: [
        'Hand-tuning prompts to translate legacy industrial PLC control logic hit whack-a-mole failure: fixing timer syntax in prompt v4 broke interlock blocks that passed in v3.',
        'We treated prompt engineering as compiler optimization: a fast 50-case inner loop proposes candidate prompt diffs, and a candidate is promoted ONLY if its score rises AND zero previously passing cases in the 300-case SQLite ledger regress.'
      ],
      aiSplit: [
        ['Candidate prompt mutation', 'Mutator LLM analyses clustered failure traces and proposes targeted prompt edits', 'Automates tedious error-cluster analysis'],
        ['Promotion gate', 'Deterministic SQLite regression lock rejects any prompt that breaks even 1 prior passing test', 'Monotonic quality ratchet - directly applicable to voice-agent script tuning'],
      ],
      diagram: [
        { st: '01 BENCHMARK', title: '300-Case Industrial Corpus', sum: '50-case inner loop + 300-case full promotion suite', detail: 'Versioned fixtures stored in SQLite with exact expected outputs and structural invariants.', contract: '300 test cases · 27/27 integrity suite PASS' },
        { st: '02 3-ROLE LOOP', title: 'Translator -> Grader -> Mutator', sum: 'Automated failure clustering and candidate generation', detail: 'Separates generation from grading so the model being tested never grades its own homework.', contract: '12 workflows · 9 versioned system prompts' },
        { st: '03 RATCHET GATE', title: 'Zero-Regression SQLite Lock', sum: 'Candidate rejected if any prior green case turns red', detail: 'Enforces monotonic improvement across prompt versions.', contract: 'ASSERT regressed_cases == 0 BEFORE promote()' },
        { st: '04 HANDOVER', title: 'Reproducible CLI & Prompt Registry', sum: '5.0 stars + bonus ("Clean, professional, future-proof")', detail: 'Delivered full offline/online eval harness so the client\'s engineers can extend new PLC families safely.', contract: 'Client quote: "I gave him a bonus because he exceeded."' },
      ],
      safeguards: [
        'This exact monotonic regression ratchet is how we tune voice-agent prompts across real call transcripts without breaking earlier intents.'
      ],
      shots: [],
      downloads: [],
      qa: []
    },

    {
      id: 'first-party-analytics-analyst',
      code: 'SYS-15',
      cat: 'rag',
      status: 'LIVE · 44/44 UNIT CHECKS · 16/16 MUTATIONS CAUGHT',
      badgeType: 'live',
      title: 'Privacy-First Analytics Engine, Two-Proportion Stat Gate & Validated AI Analyst',
      era: 'Dec 2026 · Cloudflare Worker + D1 WEUR (Powers adriancapraru.com/admin/)',
      summary: 'Cookie-free, zero-raw-IP first-party analytics and ad-attribution backend on Cloudflare Workers + D1 (Western Europe), featuring shared SQL/JS metric definitions, a two-proportion statistical test blocking premature A/B calls, 11 hourly operational alert rules, and a daily 08:17 AI Analyst checked by a 16/16 mutation-tested numeric validator.',
      metrics: [
        { v: '44 / 44', l: 'Unit checks passing (10 Dec 2026)' },
        { v: '16 / 16', l: 'Injected numeric/logic mutations caught' },
        { v: '0 raw IPs', l: 'ePrivacy Art. 5(3) two-mode consent' },
      ],
      stack: ['Cloudflare Workers + D1 (WEUR)', 'ePrivacy Consent-Aware Beacon', 'Two-Proportion Z-Test', '11 Hourly Alert Rules + WebPush', 'Mutation-Tested AI Validator'],
      sandbox: 'guard',
      discovery: [
        'Third-party analytics scripts bloat pages, require invasive cookie banners, and lose attribution when visitors reject tracking, while AI marketing summaries routinely hallucinate percentage changes or declare A/B winners on 12 visits.',
        'We built a sub-3KB beacon with strict ePrivacy two-mode storage (zero device storage before consent; daily rotating SHA-256 salt deleted after 48h; zero raw IP addresses ever written) and forced the daily AI Analyst through a deterministic validator tested against 16 deliberate numerical mutations.'
      ],
      aiSplit: [
        ['Metric definitions & A/B significance', 'Single shared metrics module + two-proportion test refusing verdicts under 100 visits or 10 leads (e.g. p = 0.117 -> "too early")', 'Dashboard, alerts and AI briefing read identical math'],
        ['Daily 08:17 Analyst narrative', 'LLM drafts 3 findings + 3 actions; validator checks every %, difference (41 - 33 = 8) and rounding before saving', '16/16 injected mutations caught in automated testing'],
      ],
      diagram: [
        { st: '01 PRIVACY BEACON', title: 'Zero-Cookie / Zero-IP Collector', sum: 'WEUR D1 database · daily salt purged after 2 days', detail: 'Unlinked page views work with zero device storage pre-consent; consented visits link via sessionStorage only.', contract: '0 raw IPs · 13-month retention cron at 03:17 UTC' },
        { st: '02 SHARED METRICS', title: 'Single Source of Metric Truth', sum: 'Identical formulas across UI, CSV exports & alerts', detail: 'Eliminates drift between executive cards, funnel tables and offline reports.', contract: '44/44 unit assertions PASS' },
        { st: '03 STAT & ALERTS', title: '11 Hourly Rules & Significance Gate', sum: 'WebPush alerts with 24h dedupe and quiet hours', detail: 'Checks new leads, site liveness, spend caps, wasted ad clicks and statistical sample thresholds every hour at :17.', contract: '11 alert kinds · critical bypasses quiet hours' },
        { st: '04 VALIDATED ANALYST', title: '08:17 AI Briefing + 16/16 Mutation Test', sum: 'Rejects any AI sentence whose math disagrees with D1', detail: 'Mutation suite injects 16 subtle bugs (off-by-one subtraction, wrong denominator, headline >30 chars, premature p-value claim) and proves 16/16 are blocked.', contract: 'deliverables/ads/mutation-test.mjs: 16/16 caught' },
      ],
      safeguards: [
        'Exact blueprint for client agency\'s Question 6 (Reporting): one Postgres events ledger, shared SQL views for live UI and monthly PDF, and deterministic verification on any AI commentary.'
      ],
      shots: [
        { src: '/admin/proof/shots/13-ads-analytics-admin-demo-data.png', cap: 'Validated Analyst card and KPI dashboard running on synthetic seed data' }
      ],
      downloads: [],
      qa: []
    },

    {
      id: 'sepa-coop-dext-video-pipelines',
      code: 'SYS-16',
      cat: 'finance',
      status: '4 PRODUCTION CLIENT DELIVERIES · ALL 5.0 STARS / REPEAT',
      badgeType: 'live',
      title: 'Retail SEPA pain.001 Subscription, Co-Op Settlement, Gmail-to-Dext & Video Pipelines',
      era: '2025 - 2026 · Retail (15 Stores), Agri Co-Op, French Retail & US Media',
      summary: 'Four focused B2B production deliveries: (1) 15-store footwear retailer SEPA pain.001 XML bank-payment converter (18/18 tests, live monthly subscription), (2) agricultural co-op\'s first automated Sage-to-Xero OCR settlement cycle with refusal-based send gate, (3) 20-node Gmail-to-Dext AP pipeline with 13-column audit log & 9-doc handover, and (4) US media AI video-ad pipeline earning 4 consecutive 5.0-star contracts in 6 weeks.',
      metrics: [
        { v: '18 / 18', l: 'SEPA pain.001 XML bank-parity tests' },
        { v: '4x 5.0', l: 'Consecutive 5-star contracts (US media)' },
        { v: '9 docs', l: 'Handover & 13-col audit log (Gmail-Dext)' },
      ],
      stack: ['SEPA ISO 20022 pain.001 XML', 'Sage -> OCR -> Xero Reconciliation', 'n8n Gmail-to-Dext (20 nodes)', 'Sora2 + Creatomate Video Pipeline', 'Paused-First PPC Campaign Publisher'],
      discovery: [
        'Across retail, agriculture, e-commerce and media agencies, small breaks in file formatting (an unescaped character in SEPA XML, an unmatched credit note on a co-op statement, or a duplicate supplier attachment in Dext) stall entire payment runs.',
        'Every delivery followed one rule: validate deterministically before external submission, hold anomalies in a refusal gate, and leave behind a multi-document handover runbook.'
      ],
      aiSplit: [
        ['SEPA pain.001 bank payment files', '100% deterministic XML generator + XSD/bank-parity test suite (18/18 tests)', 'Live since 14 Aug 2026 on recurring monthly subscription'],
        ['Co-op statement settlement & PPC ads', 'OCR extracts statement lines, but refusal gate blocks dispatch unless Sage/Xero totals reconcile; AI PPC publisher creates all campaigns PAUSED', 'Humans release money and ad spend; automation prepares verified drafts'],
      ],
      diagram: [
        { st: '01 RETAIL SEPA', title: '15-Store SEPA pain.001 Converter', sum: '18/18 bank XML parity checks · monthly subscription', detail: 'Transforms multi-store supplier schedules into bank-validated ISO 20022 SEPA XML.', contract: 'Live 14 Aug 2026 · 18/18 tests PASS' },
        { st: '02 AGRI CO-OP', title: 'Sage-to-Xero Settlement Cycle', sum: 'OCR + statement reconciliation + refusal send gate', detail: 'Delivered the co-op\'s first automated member/supplier settlement cycle.', contract: 'Refusal gate holds any unreconciled statement' },
        { st: '03 AP & PPC', title: 'Gmail-to-Dext + Paused PPC Builder', sum: '20-node AP log (13 cols) & idempotent paused ad builder', detail: 'Deduplicates supplier attachments into Dext with a 9-doc handover; publishes Google Ads campaigns strictly in PAUSED state.', contract: '20 nodes · 13-column audit trail · 9 handover docs' },
        { st: '04 MEDIA PIPELINE', title: 'Diff-Verified Video-Ad Automation', sum: '4 contracts in ~6 weeks, all rated 5.0 stars', detail: 'Multi-format Sora2 + Creatomate rendering pipeline shipped via surgical, diff-verified updates.', contract: '4 consecutive 5.0-star Upwork contracts' },
      ],
      safeguards: [
        'Demonstrates clean, zero-drama delivery across diverse legacy APIs and file-based ERP interfaces.'
      ],
      shots: [],
      downloads: [],
      qa: []
    },

    {
      id: 'open-source-vault-templates-hooks',
      code: 'SYS-17',
      cat: 'rag',
      status: 'PUBLIC OPEN SOURCE · 8 REPOS · 12 EU N8N TEMPLATES · 658 CHECKS',
      badgeType: 'conf',
      title: 'Open-Source AI Engineering Vault: 12 EU Finance n8n Blueprints, Guardrail Hooks & Gap Radar',
      era: 'Nov - Dec 2026 · Public GitHub (cadi27tech) & n8n Creator Portal',
      summary: 'Eight public open-source repositories (0 leaks on gitleaks + GitHub push protection, 150/150 red-team blocked), including 12 color-annotated EU finance & AI n8n workflow blueprints (4 enterprise 19-23 node systems), 10 incident-driven Claude Code guardrail hooks, a 117-check local business scanner, and a 658-check market Gap Radar.',
      metrics: [
        { v: '12 workflows', l: 'Public EU finance & RAG n8n templates' },
        { v: '150 / 150', l: 'Red-team exfiltration prompts blocked' },
        { v: '658 checks', l: 'Automated audit gate on Gap Radar' },
      ],
      stack: ['n8n Enterprise Templates (19-23 nodes)', 'Claude Code Pre-Tool Guardrail Hooks', 'Gitleaks + Push Protection', 'Playwright + Node Audit Gates'],
      discovery: [
        'Most public automation templates are 4-node happy-path toys with zero signature verification, zero idempotency, zero GDPR PII redaction, and zero error queues.',
        'Adrian published production-grade reference templates (Dual-AI EU AP + VIES + Xero, Multi-Entity HubSpot-to-Xero + ECB FX + SEPA, GDPR-Safe Private RAG + Prompt-Injection Firewall + Citation Verifier, Month-End Close + Anomaly Triage) alongside the exact coding-agent guardrail hooks he uses daily.'
      ],
      aiSplit: [
        ['AI coding-agent safety (10 hooks)', 'Deterministic shell/Python hooks block destructive commands, credential leaks, unapproved outbound messages and dash/style regressions before tool execution', 'Lets one senior architect ship at team speed with strict engineering discipline'],
        ['Public template security', 'BYOK-only architecture scanned across full git history with gitleaks (0 leaks across 8 repos)', 'Safe to share and audit publicly'],
      ],
      diagram: [
        { st: '01 N8N BLUEPRINTS', title: '12 EU Finance & RAG Templates', sum: 'VIES, ECB FX, SEPA pain.001, HMAC, DLQ & RAG firewall', detail: 'Color-coded architecture sticky notes and deterministic control nodes ready for enterprise import.', contract: 'github.com/cadi27tech/eu-finance-n8n-templates\nn8n Creator template #24453 submitted' },
        { st: '02 AGENT HOOKS', title: '10 Incident-Driven Guardrail Hooks', sum: 'Pre-tool safety & regression gates for AI coding agents', detail: 'Every real mistake becomes a permanent automated pre-check across future sessions.', contract: '10 active hooks + persistent project memory ledger' },
        { st: '03 RED-TEAM GATE', title: '150/150 Blocked · 0 Secret Leaks', sum: 'Gitleaks + 100-question zero-leak benchmark', detail: 'Verified across all 8 public repositories prior to launch on 22 Nov 2026.', contract: '150/150 red-team blocked · 150/150 unsafe withheld' },
        { st: '04 GAP RADAR', title: '658-Check Research & Audit Pipeline', sum: '117-check business scanner across 18 modules', detail: 'Automated market and technical audit pipeline gated by 658 deterministic assertions.', contract: '658 checks PASS before publication' },
      ],
      safeguards: [
        'Shows exactly how Adrian works solo with AI coding agents under human architectural review and hard automated gates.'
      ],
      shots: [
        { src: '/admin/proof/shots/26-automated-release-checks-5526.png', cap: 'Deterministic pre-release verification harness running 5,526 automated assertions with 0 failures' },
        { src: '/admin/proof/shots/25-supabase-rls-policies.png', cap: 'Row-Level Security policy enforcement pattern used across multi-tenant production builds' }
      ],
      downloads: [],
      qa: []
    },

    {
      id: 'fintech-product-marketplace-engines',
      code: 'SYS-18',
      cat: 'fintech',
      status: '12,000+ INVESTORS MIGRATED · +40% SALES LIFT · 99.9% AGENT UPTIME',
      badgeType: 'conf',
      title: '12,000-Investor Cross-Border Merger, P2P Secondary Market, Pricing Engine & Studio Fleet',
      era: '2020 - Present · EvoEstate, InRento, Innovium (EUIPO 9 Classes) & Systemartis',
      summary: 'Product, operations and commercial automation foundation across four ventures: owned EvoEstate\'s P2P secondary market (6,700 investors, EUR 7M+ invested, 1,000+ trades/yr), led the 12,000+ investor migration in the EvoEstate-InRento merger (-30% QoQ CAC), built Innovium (~EUR 50K 2025 revenue, profitable yr 2, +40% sales via Python/Postgres pricing engine), and co-founded Systemartis (internal agent fleet pre-routing 70% of founder decisions at 99.9% 6-month availability).',
      metrics: [
        { v: '12,000+', l: 'Investors migrated (-30% QoQ CAC)' },
        { v: '+40% sales', l: 'Lift from Python/Postgres pricing engine' },
        { v: '70% / 99.9%', l: 'Decisions pre-routed & 6-mo uptime' },
      ],
      stack: ['Python + PostgreSQL Pricing Engine', 'n8n + Make Courier/AWB/e-Factura', 'Secondary Market Product Ops', 'Multi-Agent Operational Triage', 'CRM Lifecycle Funnels'],
      discovery: [
        'Across regulated real-estate investment platforms and multi-SKU European e-commerce (66+ SKUs protected by a 9-class EUIPO trademark), manual spreadsheet pricing and ad-hoc investor communications bottleneck growth.',
        'Retiring 9 manual pricing spreadsheets in favour of a Python/PostgreSQL competitor-intelligence pipeline lifted Innovium sales +40% in the year after launch, while pre-routing 70% of routine studio triage reclaimed 20+ founder hours/week.'
      ],
      aiSplit: [
        ['Marketplace repricing & margin floor', 'Deterministic margin-floor math in PostgreSQL/Python prevents below-cost repricing', '+40% sales lift, profitable year two (~EUR 50K 2025 revenue)'],
        ['Founder decision pre-routing', 'Agents classify, attach context and propose action; founders approve high-impact calls', '70% pre-routed, 99.9% availability over 6 months (company-reported case)'],
      ],
      diagram: [
        { st: '01 EVOESTATE PM', title: 'Secondary Market & EUR 7M+ Platform', sum: 'Promoted to PM in 8 months · 1,000+ secondary trades/yr', detail: 'Owned secondary-market product flows across 6,700 investors and co-authored a 17-lesson course & 70+ page guide.', contract: '6,700 investors · EUR 7M+ invested · 25K+ video views' },
        { st: '02 INRENTO MERGER', title: '12,000+ Investor Phased Migration', sum: '-30% QoQ acquisition cost via CRM & community funnels', detail: 'Ran investor communications and migration ops across the cross-border merger (company won Europe FinTech Awards 2022).', contract: '12,000+ combined investors · -30% QoQ CAC' },
        { st: '03 INNOVIUM', title: '66+ SKUs, EUIPO Trademark & Pricing', sum: 'Python/Postgres repricer (+40% sales) + AWB/e-Factura', detail: 'Automated courier labels, AWB tracking and Romanian e-Factura across 66+ SKUs.', contract: 'EUIPO 9-class trademark · ~EUR 50K 2025 rev (profitable)' },
        { st: '04 SYSTEMARTIS', title: '4-Person B2B AI Studio & Agent Fleet', sum: '70% founder decisions pre-routed · 20+ hrs/wk saved', detail: 'Co-founded B2B automation studio serving 10-500-person businesses across four continents.', contract: '99.9% availability over 6 months' },
      ],
      safeguards: [
        'Six years of real P&L, investor-relations and product ownership backing two years of intensive production AI shipping.'
      ],
      shots: [],
      downloads: [],
      qa: []
    }
  ],

  roles: [
    { role: 'Director of AI & Business Automation (Contractor)', org: 'M.A. Whately & Co. (Chartered Accountants, Dublin)', when: 'Oct 2025 - Present', team: '10+ person firm team coordinated', bullets: [
      'Built the firm\'s AI & Business Automation service line from zero: 20-module client & practice SaaS live in 10 days (3,230 checks, 87-point smoke test), dual-model EU bills reader (99.8% accuracy, <$0.01/doc), and offline 12K-doc Private AI search engine (0 critical/high pen-test findings).',
      'Rebuilt practice delivery across 587 clients (3,172 writes, 0 failures; 391 unbilled clients surfaced across 749 Xero invoices), delivered multi-entity HubSpot-to-Xero invoicing (212+ live invoices), Xero prepayments (107/107 match), and trained staff via an 8-lesson, 48-prompt AI Academy.'
    ]},
    { role: 'Founder & AI Systems Architect', org: '3Descu (TREIDESCUPRINT SRL, Romania)', when: 'Jun 2022 - Present', team: 'Team of 5 trained under ISO 9001:2015 SOPs', bullets: [
      'Grew from 5 printers in an apartment (1st-ranked EU STAR grant, ~EUR 60K) to 200+ 3D printers ("one of the largest 3D printing factories in Eastern Europe", Romania Journal) with zero outside equity: x65 turnover in 3 years (~EUR 190K / RON 982K in 2025) at a 57% net margin across 30 countries.',
      'Automated ~80% of non-physical operations solo (929 commits, 399 PRs, 38 edge functions, 133 release checkers / 310K assertions) and shipped io.github.cadi27tech/3descu-quote to the Official MCP Registry (10 press articles in 1 week at EUR 0 ad spend).'
    ]},
    { role: 'Independent Senior Finance-Ops & Voice AI Engineer', org: 'NEXFLOW DIGITAL S.R.L. & Upwork Top Rated', when: 'Jul 2022 - Present', team: '100% JSS · 22 contracts · 12/12 rated 5.0 stars', bullets: [
      'Delivered EU-sovereign Dutch school-board financial platform WS1 (52/52 sign-in E2E, 5/5 Postgres RLS mutation tests, extended at fixed price), French multi-tenant AI garage voice receptionist (Twilio + Retell + n8n), 68-node Spanish travel recovery system (rehired), 5-hotel daily revenue reporting (~388 rooms, 100% POS parity), and 300-case industrial PLC prompt optimizer (5.0 + bonus).'
    ]},
    { role: 'Co-Founder & Automation Architect', org: 'Systemartis (Bucharest B2B AI Studio)', when: 'May 2023 - Present', team: '4-person engineering studio', bullets: [
      'Architected production agentic workflows for 10-500-staff companies, including an internal operational agent fleet pre-routing 70% of founder decisions (20+ hrs/wk saved, 99.9% availability over 6 months) and a live French garage voice receptionist.'
    ]},
    { role: 'Founder', org: 'Innovium (INNOTRADE HUB23 SRL)', when: 'Oct 2023 - Present', team: 'EUIPO 9-class trademark · 66+ SKUs', bullets: [
      'Reached ~EUR 50K revenue in 2025 (profitable year two); automated courier AWB, stock and ANAF e-Factura flows in n8n/Make and lifted sales +40% via a Python/PostgreSQL marketplace pricing engine.'
    ]},
    { role: 'Chief Operations Officer (COO)', org: 'HighCrowd (EU-Regulated Real-Estate FinTech)', when: 'Oct 2022 - Oct 2025', team: 'Led cross-functional team of 8', bullets: [
      'Lead on the ASF regulatory audit securing Romania\'s 4th EU ECSP crowdfunding licence (Mar 2024 under EU 2020/1503); oversaw LemonWay PSD2 escrow, cut KYC/AML onboarding from ~45 min to 8 min, and supported seven-figure investor funding.'
    ]},
    { role: 'Head of Community', org: 'InRento (European Buy-to-Let FinTech)', when: 'Oct 2021 - Jun 2024', team: '12,000+ combined investors', bullets: [
      'Led investor migration and communications across the 2022 EvoEstate-InRento cross-border merger and cut acquisition cost 30% QoQ via CRM & community funnels (company won Europe FinTech Awards 2022).'
    ]},
    { role: 'Product Manager (Promoted from Community Manager in 8 Months)', org: 'EvoEstate (Pan-European Real-Estate Aggregator)', when: 'Mar 2020 - Oct 2021', team: '6,700 investors · EUR 7M+ invested', bullets: [
      'Owned the peer-to-peer secondary market (1,000+ trades/yr), wrote operational SOPs, produced a 25K+ view explainer, and co-authored a 17-lesson crowdfunding course and 70+ page guide.'
    ]}
  ],

  education: [
    { deg: 'MBA, Entrepreneurship & Business Administration', org: 'Constantin Brancusi University of Targu-Jiu', when: '2020 - 2022', note: 'Business plan ranked 1st on points for the ~EUR 60K EU STAR grant that founded 3Descu' },
    { deg: 'BBA, Marketing (Taught in English)', org: 'Bucharest University of Economic Studies (ASE)', when: '2017 - 2020', note: 'Quantitative marketing, analytics and commercial strategy' }
  ],

  certs: [
    ['IBM AI Product Manager Specialization', 'IBM via Coursera', 'Oct 2025', 'AI & Product'],
    ['AI for Product Management', 'Google Cloud Education', 'Sep 2025', 'AI & Product'],
    ['Artificial Intelligence Micro-Certification (AIC)', 'Product School', 'Sep 2025', 'AI & Product'],
    ['Product-Led Growth Micro-Certification (PLGC)', 'Product School', 'Oct 2025', 'AI & Product'],
    ['Product Strategy Micro-Certification (PSC)', 'Product School', 'Sep 2025', 'AI & Product'],
    ['Product Management for AI & Data Science', '365 Careers (Udemy)', 'Sep 2025', 'AI & Product'],
    ['Product Management Basics Certification', 'Mind the Product', 'Sep 2025', 'AI & Product'],
    ['Product Management Basics', 'Simplilearn', 'Sep 2025', 'AI & Product'],
    ['Fintech: Foundations & Applications of Financial Technology', 'The Wharton School (Coursera)', 'Sep 2025', 'FinTech & Cloud'],
    ['AWS Cloud Solutions Architect (Coursera Professional Certificate)', 'AWS via Coursera', 'Oct 2025', 'FinTech & Cloud'],
    ['AWS Business Essentials', 'Digital Cloud Training', 'Sep 2025', 'FinTech & Cloud'],
    ['Business Process Automation Certification', 'Udemy', 'Sep 2025', 'Automation & Data'],
    ['SQL for Data Analysis & Business Intelligence', 'Maven Analytics', 'Sep 2025', 'Automation & Data'],
    ['Salesforce Essentials: Mastering CRM', 'Udemy', 'Sep 2025', 'Automation & Data'],
    ['HubSpot Inbound Marketing Certification (Valid to Nov 2027)', 'HubSpot Academy', 'Oct 2025', 'Automation & Data'],
    ['Agile Approaches for Modern Leadership', 'Duke University (Coursera)', 'Oct 2025', 'Leadership & Agile'],
    ['Business & Operations Management Excellence', 'IMTF', 'Sep 2025', 'Leadership & Agile'],
    ['Complete Agile & Scrum Project Management', '365 Careers', 'Sep 2025', 'Leadership & Agile'],
    ['Complete Web Design: Figma to Webflow', 'Udemy', 'Nov 2022', 'UI/UX Foundation'],
    ['Complete Web & Mobile Designer: UI/UX & Figma', 'Udemy', 'Sep 2022', 'UI/UX Foundation'],
  ],

  press: [
    ['3D Printing Industry', 'EN · International Trade Press · 24 Oct 2026', '3Descu enables 3D printing quotes through ChatGPT and Claude', 'https://3dprintingindustry.com/news/3descu-enables-3d-printing-quotes-through-chatgpt-and-claude-255887/'],
    ['3Druck.com', 'EN / DE / FR · DACH Trade Press · 22 Oct 2026', '3Descu integrates AI-based pricing calculations for 3D printing into ChatGPT and Claude', 'https://3druck.com/en/programs/3descu-integrates-ki-based-pricing-calculations-for-3d-printing-into-chatgpt-and-claude-02164231/'],
    ['Romania Journal', 'EN · National Business Press · 21 Oct 2026', 'Romanian factory 3Descu ("one of the largest 3D printing factories in Eastern Europe") opens quotes to AI assistants', 'https://www.romaniajournal.ro/business/companies/romanian-factory-3descu-opens-its-3d-printing-quotes-to-ai-assistants/'],
    ['Profit.ro', 'RO · Tier-1 Financial Daily · 21 Oct 2026', 'Factory started in an apartment with 5 printers reached nearly RON 1M turnover', 'https://www.profit.ro/povesti-cu-profit/foto-fabrica-pornita-intr-un-apartament-cu-5-imprimante-de-un-tanar-intors-acasa-a-ajuns-la-afaceri-de-circa-1-milion-lei-toata-lumea-se-astepta-sa-plec-22863423'],
    ['Observator News (Antena 1)', 'RO · National TV & Web · 21 Oct 2026', 'Business started from zero in an apartment scaled to European production', 'https://observatornews.ro/economic/afacerea-pornita-de-la-zero-de-un-tanar-din-gorj-intrun-apartament-a-ajuns-la-aproape-un-milion-de-lei-669802.html'],
    ['Click!', 'RO · National Daily · 21 Oct 2026', 'From a 5-printer apartment to 200+ printers exporting across Europe', 'https://click.ro/actualitate/national/de-la-un-apartament-din-gorj-la-o-afacere-de-2565445.html'],
    ['Gorjul Azi', 'RO · Regional Press · 21 Oct 2026', 'Started with 5 3D printers and built a factory producing for all of Europe', 'https://gorjulazi.ro/2026/10/21/povestea-de-succes-a-unui-gorjean-adrian-capraru-a-pornit-cu-5-imprimante-3d-si-a-construit-o-fabrica-ce-produce-pentru-toata-europa-foto.html'],
    ['Gorjeanul', 'RO · Regional Daily · 23 Oct 2026', 'Targu Jiu factory producing industrial parts with AI automation', 'https://www.gorjeanul.ro/actualitate/fabrica-din-targu-jiu-care-produce-piese-pentru-diferite-utilaje-cu-ajutorul-inteligentei-artificiale-antreprenorul-a-demarat-afacerea-cand-era-student/'],
    ['Vocea Olteniei', 'RO · Regional Press · 24 Oct 2026', 'Transforming 3D printing into an automated European manufacturing business', 'https://www.vocea-olteniei.ro/2026/10/24/adrian-capraru-antreprenorul-din-gorj-care-transforma-imprimarea-3d-intr-o-afacere-europeana/'],
    ['AS in Gorj', 'RO · Regional Press · 25 Oct 2026', 'High-margin manufacturing growth built from Targu Jiu', 'https://www.asingorj.ro/afacere-de-succes-pornita-la-targu-jiu-de-tanarul-adrian-capraru/'],
  ],

  quotes: [
    ['"Adrian is a total pro. Just looking at his CV you can tell he\'s not the average freelancer on here, and the work really proved it."', 'Nicolas P. · Verified Upwork Client (5.0 / 5.0)'],
    ['"Great professional. Fast, smart, clear. Already doing a new contract with him to keep working."', 'Verified Upwork Client · Travel Industry Conversational & Recovery System (5.0 / 5.0)'],
    ['"Extremely knowledgeable in N8N, AI and general automation... We are hiring him for our next AI automation project."', 'Verified Upwork Client · AI Workflow Automation (5.0 / 5.0)'],
    ['"Clean, professional, and future-proof... I gave him a bonus because he exceeded."', 'Verified Upwork Client · Industrial PLC LLM Optimizer, Denmark (5.0 / 5.0)'],
  ],

  rooms: [
    {
      id: 'eu-voice-lead-recovery-room',
      title: 'EU Voice AI, Multi-Tenant Lead Recovery & Real-Estate CRM Walkthrough',
      audience: '60-Minute Technical Partner Walkthrough · Dutch / EU Service & Real-Estate Agencies',
      intro: 'Structured 4-stop live screen-share deck covering multi-channel lead recovery, database-enforced multi-tenant isolation, deterministic reporting/error controls, and 100% EU-region Dutch voice orchestration.',
      stops: [
        { mins: 'STOP 01 · 05-20 MIN', title: '68-Node Lead Recovery State Machine & Zero-Silent-Loss n8n Controls', desc: 'Walk through the 9-state messaging + email recovery flow (8-12h contextual follow-up, >24h approved template switch, HubSpot stage escalation, human kill-switch) and run live webhook HMAC, idempotency, DLQ and nightly backstop checks.', sys: 'lead-recovery-68-node', lab: 'invoicing' },
        { mins: 'STOP 02 · 20-32 MIN', title: 'Dutch EU-Sovereign Multi-Tenant Architecture & Postgres RLS Isolation', desc: 'Inspect how tenant isolation lives inside PostgreSQL Row-Level Security (proven by 52/52 sign-in E2E tests and 5/5 RLS mutation attacks on our live Netherlands WS1 platform) so onboarding a new agency is one configuration row, never a rebuild.', sys: 'dutch-ws1-sovereign-platform', lab: 'rls' },
        { mins: 'STOP 03 · 32-42 MIN', title: '20-Module Multi-Tenant SaaS, SQL Reporting Views & Deterministic AI Guard', desc: 'Show how monthly client KPIs (leads received, time to first contact, contact rate, appointments booked) come from one immutable Postgres events ledger + shared SQL views, with a 14-check code validator preventing hallucinated numbers.', sys: 'accountancy-saas-20-modules', lab: 'guard' },
        { mins: 'STOP 04 · 42-55 MIN', title: '100% EU-Region Dutch Voice Stack, Audio Benchmark & Calendar Read-Back Gate', desc: 'Listen to the Dutch nl-NL neural voice samples (full 2-way Amsterdam real-estate valuation call), compare (a) Strictly EU-Owned vs (b) EU-Region Established vs (c) US Baseline, and trigger a simulated calendar timeout live to prove zero false confirmations.', sys: 'eu-voice-lead-recovery', lab: 'voice' },
      ]
    },
    {
      id: 'enterprise-finance-ai-room',
      title: 'Enterprise Finance-Ops, Private On-Prem RAG & Regulated Governance Walkthrough',
      audience: '30-45 Minute Executive / CFO / CTO Walkthrough · Accountancy, FinTech & Mid-Market B2B',
      intro: 'Four-stop executive walkthrough proving how AI survives statutory audits, external penetration tests, and multi-entity ledger reconciliations.',
      stops: [
        { mins: 'STOP 01 · 00-12 MIN', title: '20-Module Accountancy SaaS & 99.8% EU Dual-Model Bills Reader', desc: 'First commit to live in 10 days, 3,230 automated checks, dual-model Vertex AI EU extraction under $0.01/doc, VIES VAT validation, admin-only IBAN trigger and SEPA pain.001 XML.', sys: 'accountancy-saas-20-modules', lab: 'rls' },
        { mins: 'STOP 02 · 12-22 MIN', title: 'Multi-Entity Deal-to-Invoice Router (3 Xero Orgs, 4 Currencies, 212+ Invoices)', desc: 'HMAC-signed approvals, unique deal-ID idempotency, central DLQ + 5x retry, 02:00 nightly CRM sweep, and real post-mortems from Incidents A and B.', sys: 'hubspot-xero-invoicing', lab: 'invoicing' },
        { mins: 'STOP 03 · 22-32 MIN', title: 'Air-Gapped Private AI over 12,000 Documents (Single 24 GB GPU)', desc: 'Local Qwen3-30B-A3B 4-bit MoE, SharePoint folder ACL enforcement pre-retrieval, 96% top-5 recall, <1% unsupported on 500 evals, 0 critical/high pen-test findings.', sys: 'offline-private-rag-12k', lab: 'rag' },
        { mins: 'STOP 04 · 32-42 MIN', title: 'Regulated FinTech COO Governance & 200-Printer Factory P&L Proof', desc: 'Romania\'s 4th ASF EU ECSP crowdfunding licence (Mar 2024) + 3Descu scaled 5 to 200+ printers (x65 turnover, 57% net margin, ~80% automated, Official MCP Registry).', sys: 'highcrowd-eu-ecsp-licence', lab: 'guard' },
      ]
    }
  ]
};
