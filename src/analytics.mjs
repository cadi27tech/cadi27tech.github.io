// First-party analytics, consent-gated third-party tags and the privacy notice. Kept apart from content.mjs on purpose
// (another workstream owns the /automation copy there). Google Ads + GA4 ids live in content.mjs automation.tags (loaded by
// automation.js after consent); Clarity and LinkedIn ids live here (loaded by assets/js/tags.js after consent).
// Every id below is EMPTY on purpose: nothing third-party loads while it is empty. Fill only after Adrian's yes.
export const analytics = {
  // ac-site-api Worker (website/analytics-worker). Empty = no tracker on the site and no admin data.
  endpoint: 'https://ac-site-api.clearwake-store.workers.dev',
  clarityId: '', // Microsoft Clarity project id (heatmaps and recordings), e.g. 'abcd1234ef'
  linkedinPartnerId: '', // LinkedIn Insight Tag partner id, digits only
};

// Privacy notice (/privacy/). Neutral voice. Items marked [CONFIRM ...] wait for Adrian's decision and must be resolved before
// paid traffic starts.
export const privacy = {
  updated: '4 December 2026',
  // Legal entity (owner decision 19 Nov 2026). Name only on the page: no address or registration numbers until confirmed.
  // [CONFIRM address and registration number with Adrian before adding them to the notice]
  controller: 'NEXFLOW DIGITAL SRL',
  leadMonths: 24,
};
