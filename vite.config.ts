import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Service worker con precache completo: dopo la prima apertura il gioco funziona senza rete. */
const offline = (): Plugin => ({ name: 'offline', apply: 'build', closeBundle() {
  const dir = 'dist', all: string[] = []; const walk = (d: string) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : all.push(relative(dir, join(d, e.name)).replace(/\\/g, '/')))); walk(dir);
  const files = all.filter((f) => f !== 'sw.js' && !f.endsWith('.woff')), h = createHash('sha1'); files.forEach((f) => h.update(f).update(readFileSync(join(dir, f)))); const v = h.digest('hex').slice(0, 10);
  // Il nome della cache contiene l'indirizzo: due copie del gioco sullo stesso dominio non si cancellano a vicenda.
  writeFileSync(join(dir, 'sw.js'), `const S=new URL('./',location).pathname,P='gioco|'+S+'|',V=P+${JSON.stringify(v)},F=${JSON.stringify(['./', ...files.map((f) => './' + f)])},I={ignoreSearch:true,ignoreVary:true};
const mine=u=>caches.open(V).then(c=>c.match(u,I));
const old=async n=>{if(n===V)return false;if(n.startsWith(P))return true;if(!n.startsWith('soli-'))return false;const k=await(await caches.open(n)).keys();return !k.length||new URL(k[0].url).pathname.startsWith(S)};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.map(async x=>await old(x)&&caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin||u.pathname.endsWith('.apk'))return;
 if(r.mode==='navigate'){const net=fetch(u.pathname+u.search,{cache:'no-cache'}).then(x=>x.ok?x:Promise.reject());net.catch(()=>{});
  const slow=new Promise((_,no)=>setTimeout(no,3500));e.respondWith(Promise.race([net,slow]).catch(()=>mine('./').then(x=>x||net)));return}
 e.respondWith(mine(r).then(x=>x||fetch(r)))});
`); } });
/** Nei fogli di stile `12u` vale 12 unità di disegno: 1rem ne contiene 20, e il gioco ne sceglie la grandezza in pixel. */
const units = (): Plugin => ({ name: 'unita', enforce: 'pre', transform(code, id) { return id.endsWith('.css') && id.includes('/ui/') ? { code: code.replace(/(?<![\w#.-])(-?\d*\.?\d+)u\b/g, (_, n) => `${+(n / 20).toFixed(4)}rem`), map: null } : null; } });
/** Versione in un solo file HTML, comoda da provare o inviare. */
const oneFile = (): Plugin => ({ name: 'un-file', enforce: 'post', generateBundle(_o, b) {
  const html = b['index.html'] as any; let s = String(html.source); for (const [k, f] of Object.entries(b)) { if (k.endsWith('.js')) { const code = (f as any).code.replace(/<\/script/gi, '<\\/script'); s = s.replace(/<script type="module"[^>]*><\/script>/, () => ''); s = s.replace('</body>', () => `<script type="module">${code}</script>\n</body>`); delete b[k]; } else if (k.endsWith('.css')) { s = s.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${(f as any).source}</style>`); delete b[k]; } else if (k !== 'index.html') delete b[k]; }
  html.source = s.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g, ''); } });
export default defineConfig(({ mode }) => ({ root: 'src', base: './', server: { port: 5199, host: '127.0.0.1' }, plugins: mode === 'single' ? [units(), oneFile()] : [units(), offline()], publicDir: mode === 'single' ? false : '../public', build: { target: 'es2020', chunkSizeWarningLimit: 3000, assetsInlineLimit: mode === 'single' ? 1e8 : 0, emptyOutDir: true, outDir: mode === 'single' ? '../dist-single' : '../dist' } }));
