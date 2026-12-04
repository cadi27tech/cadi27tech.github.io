/* Consent-gated third-party tags: Microsoft Clarity and the LinkedIn Insight Tag. Included by the build only when an id is set
   in src/analytics.mjs. Nothing loads until the visitor accepts on the consent banner (localStorage ac-consent = granted,
   shared with assets/js/automation.js, which loads the Google tag). Reject after accept: Clarity is told to drop its cookies. */
(function () {
  var D = document, W = window, S = D.currentScript, C = (S && S.dataset.clarity) || '', LI = (S && S.dataset.linkedin) || '', done = 0;
  var get = function () { try { return localStorage.getItem('ac-consent'); } catch (e) { return null; } };
  var add = function (src) { var s = D.createElement('script'); s.async = true; s.src = src; D.head.appendChild(s); };
  var load = function () {
    if (done) return; done = 1;
    if (C) {
      W.clarity = W.clarity || function () { (W.clarity.q = W.clarity.q || []).push(arguments); };
      add('https://www.clarity.ms/tag/' + encodeURIComponent(C));
      W.clarity('consent');
      W.clarity('consentv2', { ad_Storage: 'granted', analytics_Storage: 'granted' });
    }
    if (LI) {
      W._linkedin_partner_id = LI; W._linkedin_data_partner_ids = W._linkedin_data_partner_ids || []; W._linkedin_data_partner_ids.push(LI);
      if (!W.lintrk) { W.lintrk = function (a, b) { W.lintrk.q.push([a, b]); }; W.lintrk.q = []; }
      add('https://snap.licdn.com/li.lms-analytics/insight.min.js');
    }
  };
  var check = function () {
    var c = get();
    if (c === 'granted') load();
    else if (c === 'denied' && done && W.clarity) W.clarity('consent', false);
  };
  check();
  D.addEventListener('consent-change', check);
  W.addEventListener('storage', function (e) { if (e.key === 'ac-consent') check(); });
})();
