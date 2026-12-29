# Dodici Soli: l'ascesa del Re Eclisse

Arcade platform 2D originale per telefono e computer. Phaser 3, TypeScript, HTML5/CSS, PWA, IndexedDB, Service Worker.
Gioco originale: personaggi, nomi, mondi, livelli, grafica, musica ed effetti sono creati per questo gioco; tutto è disegnato e sintetizzato dal codice.

## Provarlo
- `npm install`, poi `npm run dev` (sviluppo), `npm run build` (cartella `dist/`), `npm run build:single` (un solo file HTML in `dist-single/`).
- `npm test` verifica con la fisica reale che ogni modulo di livello sia superabile con i soli comandi di base.

## Pubblicazione automatica
Ogni modifica su `main` viene verificata (test e build) e, se tutto passa, pubblicata con GitHub Pages su
**https://opossum7645.github.io/Doom-2/**

Da attivare una sola volta:
1. **Settings > Pages**, alla voce **Source** scegli **GitHub Actions**.
2. **Actions > Verifica e pubblica > Run workflow**.

## Installarlo sul telefono
1. Apri l'indirizzo qui sopra dal telefono.
2. Android/Chrome: menu, "Installa app" (oppure Impostazioni nel gioco). iPhone/Safari: Condividi, "Aggiungi a Home".
3. Dopo la prima apertura funziona anche senza rete.

In alternativa a Pages, il contenuto di `dist/` funziona su qualsiasi hosting statico HTTPS.

## Comandi
| Azione | Touch | Tastiera | Gamepad |
|---|---|---|---|
| Muoversi | frecce a sinistra | A D / frecce | croce, levetta |
| Salto e doppio salto | freccia in alto | Spazio | A |
| Attacco (tieni premuto: lancia) | tasto arancione | J / X | X |
| Schianto in aria | trascina giù + attacco | S + J | giù + X |
| Scendere da una passerella | trascina giù + salto | S + Spazio | giù + A |
| Schivata | frecce veloci | K / Shift | B |
| Corona | sole | L / E | Y |
| Poteri 1-4 | tasti colorati | 1-4 / U I O P | dorsali |

## Prove automatiche
Con Playwright disponibile e `npx vite --port 5199` avviato: `node tools/levels.cjs 0,1`, `node tools/ambush.cjs 4 3`, `node tools/bosses.cjs 0,1`, `node tools/powers.cjs`, `node tools/buttons.cjs`. `tools/e2e.cjs` usa invece la build (`npx vite preview --port 5210`).

## Struttura
`src/data` contenuti (mondi, moduli dei livelli, poteri, aspetti) · `src/sim` fisica e livelli, senza Phaser · `src/art` grafica disegnata su canvas · `src/game` scena, eroe, nemici, custodi, poteri, effetti · `src/ui` menu, HUD e tasti · `src/core` salvataggi, audio, input · `tools` prove automatiche (richiedono Playwright).
