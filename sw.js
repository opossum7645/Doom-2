// Il gioco si è spostato: questo service worker toglie di mezzo quello vecchio e lascia passare la rete.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) { if (!n.startsWith('soli-')) continue; const k = await (await caches.open(n)).keys(); if (!k.length || new URL(k[0].url).pathname.startsWith('/Doom-2/')) await caches.delete(n); }
  await self.registration.unregister(); for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
