import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';
import { defineConfig, type Plugin } from 'vite';

/** Service worker con precache completo: dopo la prima apertura il gioco funziona senza rete. */
const offline = (): Plugin => ({ name: 'offline', apply: 'build', closeBundle() {
  const dir = 'dist', all: string[] = []; const walk = (d: string) => readdirSync(d, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(join(d, e.name)) : all.push(relative(dir, join(d, e.name)).replace(/\\/g, '/')))); walk(dir);
  const files = all.filter((f) => f !== 'sw.js' && !f.endsWith('.woff')), h = createHash('sha1'); files.forEach((f) => h.update(f).update(readFileSync(join(dir, f)))); const v = 'soli-' + h.digest('hex').slice(0, 10);
  writeFileSync(join(dir, 'sw.js'), `const V=${JSON.stringify(v)},F=${JSON.stringify(['./', ...files.map((f) => './' + f)])};
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('soli-')&&x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r).then(x=>x.ok?x:Promise.reject()).catch(()=>caches.match('./',{ignoreSearch:true,ignoreVary:true})));return}
 e.respondWith(caches.match(r,{ignoreSearch:true,ignoreVary:true}).then(x=>x||fetch(r)))});
`); } });
/** Versione in un solo file HTML, comoda da provare o inviare. */
const oneFile = (): Plugin => ({ name: 'un-file', enforce: 'post', generateBundle(_o, b) {
  const html = b['index.html'] as any; let s = String(html.source); for (const [k, f] of Object.entries(b)) { if (k.endsWith('.js')) { const code = (f as any).code.replace(/<\/script/gi, '<\\/script'); s = s.replace(/<script type="module"[^>]*><\/script>/, () => ''); s = s.replace('</body>', () => `<script type="module">${code}</script>\n</body>`); delete b[k]; } else if (k.endsWith('.css')) { s = s.replace(/<link rel="stylesheet"[^>]*>/, () => `<style>${(f as any).source}</style>`); delete b[k]; } else if (k !== 'index.html') delete b[k]; }
  html.source = s.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g, ''); } });
export default defineConfig(({ mode }) => ({ root: 'src', base: './', server: { port: 5199, host: '127.0.0.1' }, plugins: mode === 'single' ? [oneFile()] : [offline()], publicDir: mode === 'single' ? false : '../public', build: { target: 'es2020', chunkSizeWarningLimit: 3000, assetsInlineLimit: mode === 'single' ? 1e8 : 0, emptyOutDir: true, outDir: mode === 'single' ? '../dist-single' : '../dist' } }));
