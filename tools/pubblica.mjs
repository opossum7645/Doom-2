// Copia il gioco compilato (dist/) nella radice, da dove GitHub Pages lo serve in modalità "Deploy from a branch".
import { cpSync, rmSync, writeFileSync } from 'node:fs';
for (const f of ['index.html', 'sw.js', 'manifest.webmanifest', 'assets', 'icons']) { rmSync(f, { recursive: true, force: true }); cpSync('dist/' + f, f, { recursive: true }); }
writeFileSync('.nojekyll', ''); console.log('Sito aggiornato nella radice del progetto.');
