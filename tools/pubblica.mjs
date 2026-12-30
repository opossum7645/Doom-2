// npm run pubblica [cartella]: prepara i due indirizzi pubblici.
// 1) La radice di questo progetto diventa un rimando al sito vero (chi ha il vecchio link o la vecchia icona arriva lo stesso, con i suoi progressi).
// 2) Se si indica la cartella del repository pubblico (Dodici-soli), vi copia il gioco compilato e l'APK, senza sorgenti.
import { cpSync, existsSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
const URL_ = 'https://opossum7645.github.io/Dodici-soli/';
for (const f of ['assets', 'icons', 'manifest.webmanifest']) rmSync(f, { recursive: true, force: true });
writeFileSync('index.html', `<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Dodici Soli</title><link rel="canonical" href="${URL_}">
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#160d22;color:#f3ead8;font:600 18px/1.5 system-ui,sans-serif;text-align:center}a{color:#ffc25c}</style></head>
<body><p>Il gioco ha un nuovo indirizzo.<br><a href="${URL_}">Vai a Dodici Soli</a></p>
<script>
(async function () {
  try { for (const r of await navigator.serviceWorker.getRegistrations()) if (r.scope.indexOf('/Doom-2/') > 0) await r.unregister(); } catch (e) {}
  location.replace('${URL_}');
})();
</script></body></html>
`);
writeFileSync('sw.js', `// Il gioco si è spostato: questo service worker toglie di mezzo quello vecchio e lascia passare la rete.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const n of await caches.keys()) { if (!n.startsWith('soli-')) continue; const k = await (await caches.open(n)).keys(); if (!k.length || new URL(k[0].url).pathname.startsWith('/Doom-2/')) await caches.delete(n); }
  await self.registration.unregister(); for (const c of await self.clients.matchAll({ type: 'window' })) c.navigate(c.url).catch(() => {});
})()));
`);
writeFileSync('.nojekyll', ''); console.log('Radice: rimando a ' + URL_);
const to = process.argv[2]; if (to) {
  if (!existsSync(to + '/.git') || existsSync(to + '/src')) throw new Error('Non sembra il repository del gioco compilato: ' + to);
  for (const f of readdirSync(to)) if (!['.git', 'README.md', '.nojekyll', 'dodici-soli.apk'].includes(f)) rmSync(to + '/' + f, { recursive: true, force: true });
  cpSync('dist', to, { recursive: true }); if (existsSync('consegna/dodici-soli.apk')) cpSync('consegna/dodici-soli.apk', to + '/dodici-soli.apk'); console.log('Gioco compilato copiato in ' + to);
}
