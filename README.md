# Dodici Soli: l'ascesa del Re Eclisse

Arcade platform 2D originale per telefono e computer. Phaser 3, TypeScript, HTML5/CSS, PWA, IndexedDB, Service Worker.
Gioco originale: personaggi, nomi, mondi, livelli, grafica, musica ed effetti sono creati per questo gioco; tutto è disegnato e sintetizzato dal codice.

## Novità della versione 6.1
- **Anime, non prigionieri:** sconfitto un custode, Orvane ne estrae l'anima e la chiude in una lanterna; il corpo resta addormentato sotto il suo sole spento. Le Segrete diventano il **Reliquiario**.
- **Storia:** Orvane è il re di Valdrava, scienziato e stregone. Il fuoco gli ha preso il volto; una cosa nascosta in un sole ha preso le anime del suo popolo. Prende quelle dei custodi per arrivarci, e ha dato la sua parola di renderle.
- **Potenziamento rifatto:** una riga per statistica con valore attuale e successivo; il limite di ogni statistica parte da 3 e sale di uno per ogni anima presa; ridistribuire i punti è gratuito.
- **Aspetto:** Orvane porta il cappuccio del re stregone; Bastiana combatte con un portello stagno rotondo, Tamburante con un maglio da tuono.

- **Potenziamento:** sei statistiche da dieci punti, un solo livello e un solo prezzo. Ogni custode ha un livello consigliato, mostrato accanto al tuo.
- **Allenamento:** cinque ondate brevi che danno scintille, proposte anche dalla schermata di sconfitta. Quel che guadagni resta anche se cadi.
- **Difficoltà scelta all'inizio:** Facile, Normale, Difficile. Solo in Facile ogni sconfitta contro un custode aumenta i danni al tentativo dopo.
- **Ritmo del colpo:** serie più svelta della 5.1, con una breve pausa dopo l'ultimo colpo.
- **Effetti ridisegnati:** ogni colpo, potere ed esplosione ha forme proprie; nemici che si caricano, si schiacciano e si dissolvono.
- **Schermate senza scorrimento:** menu e barre si adattano a ogni formato, dal telefono piccolo al monitor.

## Novità della quinta edizione
- **Equilibrio:** il colpo base parte più debole e cresce col grado; i custodi crescono di mondo in mondo e seguono in parte i miglioramenti. Obiettivo: due o tre tentativi in media per custode, misurati con `tools/bosses.cjs`.
- **Respinta e studio:** chi martella un custode che non è scoperto viene respinto; dalla seconda sconfitta di fila si guadagna un 6% di danni a tentativo, fino al 30%.
- **Braci:** si riaccendono tutte da sole, piano. Colpire resta molto più veloce.
- **Storia:** battute asciutte, un carattere riconoscibile per ogni custode.
- **Installazione guidata** secondo il dispositivo, e progressi trasferibili con un codice.
- **Fluidità:** qualità automatica, meno passaggi grafici, motore fermo dietro i menu.

## Novità della quarta edizione
- **Braci:** l'energia è fatta di fiamme intere. Si accendono colpendo, non aspettando; ogni potere ne costa da una a tre.
- **Segni:** sopra un custode che prepara un attacco compare un segno. Oro: un colpo pesante lo interrompe. Rosso: scatta.
- **Duelli leggibili:** pochi nemici attaccano insieme, toccare un custode fermo non ferisce, i danni ravvicinati si sommano in un numero solo.
- **Dodici gradi, una regola:** il primo livello di ogni mondo vale un grado, ogni grado insegna una cosa. Niente più esperienza.
- **Mosse:** il manuale dei comandi, in Miglioramenti e nella pausa.
- **Storia riscritta:** battute più brevi e un solo filo, dalla porta chiusa del primo custode alle celle aperte del finale.
- **App Android:** `tools/apk.sh`.

## Novità della terza edizione
- **Disco Nero:** il colpo è un'eclissi in miniatura comandata a gesti. Serie a terra, lancio con ritorno, taglio durante lo scatto, colpo verso l'alto dal salto, schianto dall'alto.
- **Gradi:** sbloccano mosse e regole nuove, uno alla volta.
- **Segrete:** ogni custode sconfitto viene catturato. Si può parlargli, portare con sé il suo tributo e affrontarlo in rivincita.
- **Arena:** ondate senza fine con favori da scegliere, sfida del giorno e sfida con una parola da condividere con gli amici.
- **Incarichi e imprese:** tre obiettivi facoltativi per ogni tappa e 18 imprese con premio.
- **Dialoghi:** le battute importanti aspettano un tocco. In Impostazioni si possono far avanzare da sole.

## Novità della seconda edizione
- **Sentenza:** i colpi incrinano la guardia del custode; quando cede, Attacco da vicino esegue il colpo di grazia.
- **Penombra:** lo scatto all'ultimo istante rallenta il mondo e potenzia il colpo successivo.
- **Marchi e Serie:** il potere nel primo posto cambia il terzo colpo; le serie senza subire danni danno premi.
- **Interventi:** dal quarto mondo gli altri custodi entrano nel duello; colpiti in tempo, vengono respinti.
- **Tre nemici nuovi** (Giostra, Araldo, Mortaio) e i Campioni, con un tratto speciale.
- **Sei scene** girate con il motore del gioco, rivedibili in Poteri > Memorie.

Dettagli in `docs/DESIGN.md`.

## Provarlo
- `npm install`, poi `npm run dev` (sviluppo), `npm run build` (cartella `dist/`), `npm run build:single` (un solo file HTML in `dist-single/`).
- `npm test` verifica con la fisica reale che ogni modulo di livello sia superabile con i soli comandi di base.

## Pubblicazione
Il gioco è online su **https://opossum7645.github.io/Dodici-soli/**, servito dal repository pubblico `Dodici-soli`, che contiene solo il gioco compilato. I sorgenti stanno qui.
1. `npm run build` (e `tools/apk.sh` per l'app Android).
2. `node tools/pubblica.mjs ../percorso/Dodici-soli` copia il risultato nel repository pubblico: poi si carica quello.

La radice di questo repository contiene solo un rimando al nuovo indirizzo.

## Installarlo sul telefono
1. Apri l'indirizzo qui sopra dal telefono.
2. Android/Chrome: menu, "Installa app" (oppure Impostazioni nel gioco). iPhone/Safari: Condividi, "Aggiungi a Home".
3. Dopo la prima apertura funziona anche senza rete.

## App Android
`tools/apk.sh` crea `consegna/dodici-soli.apk`: contiene tutto il gioco e funziona senza rete. Istruzioni e pacchetti necessari sono in cima al file. La chiave di firma non va mai caricata nel repository; senza la stessa chiave non si possono aggiornare le app già installate. `node tools/apk.cjs` prova il contenuto dell'APK.

Il contenuto di `dist/` funziona su qualsiasi hosting statico HTTPS.

## Comandi
| Azione | Touch | Tastiera | Gamepad |
|---|---|---|---|
| Muoversi | frecce a sinistra | A D / frecce | croce, levetta |
| Salto e doppio salto | freccia in alto | Spazio | A |
| Colpo (tieni premuto: lancio del Disco) | tasto arancione | J / X | X |
| Schianto in aria | trascina giù + colpo | S + J | giù + X |
| Scendere da una passerella | trascina giù + salto | S + Spazio | giù + A |
| Scatto | frecce veloci | K / Shift | B |
| Corona | sole | L / E | Y |
| Poteri 1-4 | tasti colorati | 1-4 / U I O P | dorsali |

## Prove automatiche
Con Playwright disponibile e `npx vite --port 5199` avviato: `node tools/levels.cjs 0,1`, `node tools/ambush.cjs 4 3`, `node tools/bosses.cjs 0,1`, `node tools/powers.cjs`, `node tools/buttons.cjs`. `tools/e2e.cjs` usa invece la build (`npx vite preview --port 5210`).

`node tools/avvio.cjs` prova l'avvio del sito pubblicato in condizioni sfavorevoli (senza rete, telefoni meno recenti, archivio bloccato, file mancanti).

`node tools/web.cjs` prova installazione guidata, trasferimento dei progressi, tasto Indietro e perdita della scheda grafica; `node tools/fluidita.cjs` confronta il costo di un fotogramma.

`node tools/pagine.cjs 844x390` e `node tools/campo.cjs 844x390` controllano che menu e barre non siano tagliati o sovrapposti; `node tools/allenamento.cjs` e `node tools/economia.cjs` misurano le scintille; `node tools/salvataggi.cjs` prova i salvataggi delle versioni precedenti; `node tools/potenziamento.cjs` prova limite, prezzi e ridistribuzione.

`node tools/regno.cjs` prova dialoghi, cattura, Segrete, rivincita e Arena.

## Struttura
`src/data` contenuti (mondi, moduli dei livelli, poteri, aspetti) · `src/sim` fisica e livelli, senza Phaser · `src/art` grafica disegnata su canvas · `src/game` scena, eroe, nemici, custodi, poteri, effetti · `src/ui` menu, HUD e tasti · `src/core` salvataggi, audio, input · `tools` prove automatiche (richiedono Playwright).
