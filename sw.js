// Get It Together: shows reminders as notifications and opens the right page when one is tapped.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data ? e.data.text() : '' }; }
  const scope = self.registration.scope;
  e.waitUntil(self.registration.showNotification(d.title || 'Get It Together', {
    body: d.body || '',
    tag: d.tag || undefined,
    icon: scope + 'icon-192.png',
    badge: scope + 'icon-192.png',
    timestamp: d.ts || Date.now(),
    data: { url: d.url || '' },
  }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const scope = self.registration.scope, hash = (e.notification.data && e.notification.data.url) || '';
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of wins) {
      if (c.url.startsWith(scope)) {
        await c.focus();
        if (hash) c.postMessage({ nav: hash });
        return;
      }
    }
    await self.clients.openWindow(scope + hash);
  })());
});
