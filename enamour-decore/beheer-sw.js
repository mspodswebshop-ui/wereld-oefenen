// Service worker voor meldingen van de beheerpagina
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || 'Enamour Decoration', {
    body: d.body || 'Er is een nieuwe aanvraag binnengekomen.',
    icon: '/img/app-192.png', badge: '/img/app-192.png', tag: d.tag || 'aanvraag', renotify: true,
    data: { url: d.url || '/beheer#aanvragen' },
  }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || '/beheer#aanvragen';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) if (c.url.includes('/beheer')) { c.navigate(url).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
