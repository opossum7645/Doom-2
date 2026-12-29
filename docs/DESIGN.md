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

---

# Seconda edizione

## Ruoli dei custodi
| Custode | Ruolo | Come combatte | Mondo | Oggetto simbolo |
|---|---|---|---|---|
| Bastiana | La guardiana | protegge, para, contrattacca | città di porto fortificata | la porta che usa come scudo |
| Tamburante | Il signore del tuono | comanda fulmini e ritmo | cattedrale fra i temporali | i cinque tamburi |
| Orogante | Il colosso | peso, salti, onde d’urto | canyon vivo | il bosco sulla schiena |
| Madama Volterra | La mente | bombarda dall’alto con ciò che inventa | officina che si costruisce da sola | la capsula a elica |
| Origamo | Il mago | portali, copie, spazio piegato | biblioteca di carta | il sigillo acceso |
| Nastria | L’acrobata | oscilla, rimbalza, provoca | circo sospeso nel vuoto | il nastro e il cerchio |
| Cometa | La viaggiatrice del cielo | tuffi, stelle, raggi | anelli di un pianeta | la chioma di fuoco |
| Dama Falena | La lama nella notte | sparisce, taglia, semina polvere | corte di lanterne | i ventagli |
| Capitan Morsa | Il veterano | para, spara, stringe | cantiere nel ghiaccio | la chela di granchio |
| Clessidra | La padrona del tempo | rallenta, ripete, anticipa | deserto di orologi | le lancette |
| Mawra | La divoratrice di mondi | risucchia, schiaccia, evoca | cimitero di stelle | le fauci |
| Zenit | Il sole che li contiene tutti | usa le mosse degli altri undici | trono senza notte | la corona di dodici soli |

Regola: si deve capire il ruolo dalla sagoma, dall'emblema e dalla prima mossa. L'emblema compare sulla carta del mondo e nella presentazione.

## Nemici
| Tipo | Compito | Come si batte |
|---|---|---|
| Fante, tiratore, volante, saltatore, torretta | le basi: vicino, lontano, alto, dall'alto, fisso | |
| Scudiero | para davanti | aggirarlo o colpo pesante |
| Bomba | corre ed esplode | colpirla da lontano |
| Giostra | carica in linea retta | farla sbattere: resta stordita |
| Araldo | dimezza i danni ai compagni | eliminarlo per primo |
| Mortaio | colpisce dove stai andando | cambiare direzione |
| Campioni | furente (veloce), di ferro (non arretra), vendicativo (scoppia dopo la morte) | |

## Regole del combattimento
- **Penombra:** schivata negli ultimi istanti. Mondo rallentato, corona ed energia, colpo successivo x1,8.
- **Sentenza:** i colpi incrinano la guardia del custode; quando cede, Attacco da vicino esegue il colpo di grazia.
- **Marchio:** il potere nel primo posto modifica il terzo colpo della serie.
- **Serie:** ogni 15 colpi senza subirne, corona, energia e scintille.
- **Interventi:** a ogni cambio di fase entra un altro custode (dal quarto mondo). Colpito prima dell'attacco, viene respinto.
- **Colpo maestro:** una volta sola, all'ultima fase, con preavviso lungo e grande apertura finale.

# Terza edizione

## Il Disco Nero
Un solo tasto, cinque gesti decisi dal contesto: serie a terra, taglio nello scatto, colpo verso l'alto dal salto, schianto dall'alto, lancio tenendo premuto. Il lancio non costa energia: l'energia serve solo ai poteri.

## Progressione
- **Gradi (16):** esperienza da nemici, tappe, incarichi, colloqui e Arena. Ogni grado sblocca una mossa o una regola, mai un semplice numero nei primi otto.
- **Tributi (12):** il dono passivo di ogni prigioniero. Si portano in uno, due o tre posti (gradi I, VI, XI). La rivincita li raddoppia.
- **Miglioramenti:** scintille. **Aspetti:** frammenti e scintille. **Imprese:** premi in scintille.

## Prigionia
Dopo l'assorbimento il sole spento diventa una gabbia, i raggi le sbarre. Tre colloqui per prigioniero raccontano perché Orvane spegne i soli: il suo mondo è bruciato in un mezzogiorno senza fine.

## Arena
Ondate da un generatore con seme: la stessa parola produce le stesse ondate e gli stessi favori. Nelle sfide la forza è uguale per tutti (gradi sbloccati, nessun tributo, miglioramenti fissi).

## Chiarezza
Un suggerimento per volta, che nel primo livello resta finché non lo si mette in pratica. Un solo annuncio grande per volta; il resto va in una riga discreta. I tasti dei poteri compaiono quando esistono.
