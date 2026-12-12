// Service worker for the site admin only (scope /admin/). Caches the app shell so the app opens offline; never caches API
// data here (the API is another origin; the page itself keeps its last loaded data in the 'ac-admin-data' cache for offline
// reading). The public site has no service worker.
const CACHE = 'ac-admin-v4';
const SHELL = ['/admin/', '/admin/app.css', '/admin/vault.css', '/admin/vault-data.js', '/admin/vault.js', '/admin/app.js', '/admin/config.js', '/admin/manifest.webmanifest', '/admin/icons/icon-192.png',
  '/assets/fonts/instrument-sans.woff2', '/assets/fonts/plex-mono-400.woff2', '/assets/fonts/plex-mono-500.woff2', '/assets/fonts/newsreader.woff2'];

self.addEventListener('install', (e) => {
  const shellRequests = SHELL.map((path) => new Request(path, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(shellRequests)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('ac-admin-v') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (!url.pathname.startsWith('/admin/') && !url.pathname.startsWith('/assets/fonts/')) return;
  // vendor, fonts and screenshots: cache first. Shell: network first, cache as the offline fallback.
  if (url.pathname.startsWith('/admin/vendor/') || url.pathname.startsWith('/admin/bg/') || url.pathname.startsWith('/assets/fonts/')) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((r) => { if (r.ok) { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); } return r; })));
    return;
  }
  const key = e.request.mode === 'navigate' ? '/admin/' : url.pathname;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    let response;
    try {
      response = await fetch(e.request, { cache: 'no-cache' });
    } catch (error) {
      const offline = await cache.match(key);
      if (offline) return offline;
      throw error;
    }
    if (response.ok) await cache.put(key, response.clone()).catch(() => {});
    return response;
  })());
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) { d = { title: 'Site admin', body: e.data ? e.data.text() : '' }; }
  e.waitUntil((async () => {
    await self.registration.showNotification(d.title || 'Site admin', { body: d.body || '', tag: d.tag || 'ac', renotify: true, requireInteraction: !!d.critical, data: { url: d.url || '/admin/#alerts' }, icon: '/admin/icons/icon-192.png', badge: '/admin/icons/badge-96.png', timestamp: d.ts || Date.now() });
    // app icon badge: a plain mark until the app is opened and sets the unread count
    try { if (self.navigator.setAppBadge) await self.navigator.setAppBadge(); } catch (x) {}
    for (const c of await self.clients.matchAll({ type: 'window' })) c.postMessage({ type: 'push', data: d });
  })());
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const target = new URL((e.notification.data && e.notification.data.url) || '/admin/', location.origin).href;
  e.waitUntil((async () => {
    for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) if (new URL(w.url).pathname.startsWith('/admin/')) { await w.focus(); return w.navigate ? w.navigate(target) : null; }
    return self.clients.openWindow(target);
  })());
});
