# DODICI SOLI — L'ascesa del Re Eclisse

**Idea.** Dodici realtà, dodici soli, dodici custodi. Orvane, il Re Eclisse, li sfida uno a uno.
Ogni vittoria spegne un sole (eclissi reale nel cielo dell'arena), accende una fiamma nella sua
corona e gli dà un potere che cambia il modo di giocare.

**Originalità.** Dal brief restano archetipi e meccaniche (scudo, tempesta, colosso, inventrice, mago...);
nomi, sagome, costumi, mondi, musica e storia sono creazioni nuove.

| # | Mondo | Custode | Potere | Meccanica del mondo |
|---|---|---|---|---|
| 1 | Porto Lanterna | Bastiana, la Muraglia | Egida | chiatte mobili |
| 2 | Cattedrale dei Nembi | Tamburante | Tempesta | correnti ascensionali |
| 3 | Gola di Terrarossa | Orogante | Titano | rocce frantumabili, ponti che crollano |
| 4 | Officina Infinita | Madama Volterra | Prisma | nastri e presse |
| 5 | Biblioteca Piegata | Origamo | Soglia | portali, pagine intermittenti |
| 6 | Circo Sospeso | Nastria | Nastro | molle, ganci |
| 7 | Anelli di Celeste | Cometa | Orbita | gravità ridotta |
| 8 | Corte delle Lanterne | Dama Falena | Falcata | oscurità |
| 9 | Cantiere dei Ghiacci | Capitan Morsa | Pistone | ghiaccio, stalattiti |
| 10 | Deserto dei Minuti | Clessidra | Ora Ferma | piattaforme a tempo |
| 11 | Cimitero delle Stelle | Mawra, la Fame | Nova | ponti che si sgretolano, raggi |
| 12 | Trono dello Zenit | Zenit, l'Ultimo Sole | Eclissi Totale | tutto insieme |

**Struttura.** Ogni mondo: due livelli + arena. 36 tappe.
**Tecnica.** Phaser 3 (mondo di gioco), DOM/CSS (interfaccia e tasti touch), TypeScript, arte vettoriale
dipinta a runtime su canvas ad alta risoluzione e animata con scheletri 2D, audio WebAudio sintetizzato,
IndexedDB, service worker. Fisica scritta ad hoc e separata da Phaser, così la completabilità dei livelli
è verificabile con un test automatico che gioca davvero la fisica del gioco.
