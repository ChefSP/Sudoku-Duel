// Service worker: najpierw sieć (zawsze świeża wersja gry), a bez internetu zapisana kopia strony.
// Nie dotyka /api/, panelu admina ani WebSocketów.
const CACHE = 'sudoku-duel-v191';
const SHELL = ['/', '/i18n.js', '/i18n-en.js', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png'];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.pathname.startsWith('/api/') || u.pathname.startsWith('/admin')) return;
  e.respondWith(
    fetch(r).then(res => {
      if (res.ok && res.type === 'basic') { const cp = res.clone(); caches.open(CACHE).then(c => c.put(u.pathname === '/' ? '/' : r, cp)); }
      return res;
    }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || caches.match('/')))
  );
});

// Powiadomienia push: serwer wysyła pustą wiadomość, treść pobieramy po skrócie adresu subskrypcji.
self.addEventListener('push', e => e.waitUntil((async () => {
  let d = { title: 'Sudoku Duel', body: 'Masz nowe powiadomienie.', url: '/' };
  try {
    const sub = await self.registration.pushManager.getSubscription();
    if (sub) {
      const h = [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(sub.endpoint)))].map(b => b.toString(16).padStart(2, '0')).join('');
      const r = await fetch('/api/push/peek?e=' + h, { cache: 'no-store' }); if (r.ok) d = await r.json();
    }
  } catch {}
  await self.registration.showNotification(d.title, { body: d.body, icon: '/icon-192.png', badge: '/icon-192.png', data: { url: d.url }, tag: 'sd' });
})()));
self.addEventListener('notificationclick', e => {
  e.notification.close(); const url = (e.notification.data || {}).url || '/';
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if ('focus' in c) { try { c.navigate(url); } catch {} return c.focus(); }
    return clients.openWindow(url);
  }));
});
