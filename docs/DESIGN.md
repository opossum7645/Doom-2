# DODICI SOLI — L'ascesa del Sovrano del Vespro

**Idea.** Dodici realtà, dodici soli, dodici custodi. Vhaldris, il Sovrano del Vespro, li sfida uno a uno.
Ogni vittoria spegne un sole (eclissi reale nel cielo dell'arena), accende una fiamma nella sua
corona e gli dà un potere che cambia il modo di giocare.

**Originalità.** Dal brief restano archetipi e meccaniche (scudo, tempesta, colosso, inventrice, mago...);
nomi, sagome, costumi, mondi, musica e storia sono creazioni nuove.

| # | Mondo | Custode | Potere | Meccanica del mondo |
|---|---|---|---|---|
| 1 | Porto Lanterna | Aurelia, la Sentinella d'Avorio | Egida | chiatte mobili |
| 2 | Cattedrale dei Nembi | Brontar | Tempesta | correnti ascensionali |
| 3 | Gola di Terrarossa | Gravorn | Titano | rocce frantumabili, ponti che crollano |
| 4 | Officina Infinita | Vittoria Vòltera | Prisma | nastri e presse |
| 5 | Biblioteca Piegata | Ilarion | Soglia | portali, pagine intermittenti |
| 6 | Circo Sospeso | Lùmina | Nastro | molle, ganci |
| 7 | Anelli di Celeste | Asteria | Orbita | gravità ridotta |
| 8 | Corte delle Lanterne | Velmira | Falcata | oscurità |
| 9 | Cantiere dei Ghiacci | Mordek | Pistone | ghiaccio, stalattiti |
| 10 | Deserto dei Minuti | Ticèra | Ora Ferma | piattaforme a tempo |
| 11 | Cimitero delle Stelle | Voragha, la Sovrana del Vuoto | Nova | ponti che si sgretolano, raggi |
| 12 | Trono dello Zenit | Aurexion, il Sole delle Dodici Voci | Eclissi Totale | tutto insieme |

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
| Aurelia | La guardiana | protegge, para, contrattacca | città di porto fortificata | lo scudo ottagonale |
| Brontar | Il signore del tuono | comanda fulmini e ritmo | cattedrale fra i temporali | le cinque campane |
| Gravorn | Il colosso | peso, salti, onde d’urto | canyon vivo | le colonne di basalto sulle spalle |
| Vittoria Vòltera | La mente | bombarda dall’alto con ciò che inventa | officina che si costruisce da sola | la caldaia e i due droni |
| Ilarion | Il mago | portali, copie, spazio piegato | biblioteca di carta | i fogli che gli girano attorno |
| Lùmina | L’acrobata | oscilla, rimbalza, provoca | circo sospeso nel vuoto | l'ago e i rocchetti |
| Asteria | La viaggiatrice del cielo | tuffi, stelle, raggi | anelli di un pianeta | la chioma d'argento sospesa |
| Velmira | La lama nella notte | sparisce, taglia, semina polvere | corte di lanterne | il mantello a quattro lembi |
| Mordek | Il veterano | para, spara, stringe | cantiere nel ghiaccio | il braccio a tenaglia |
| Ticèra | La padrona del tempo | rallenta, ripete, anticipa | deserto di orologi | i due bastoni a lancetta |
| Voragha | La divoratrice di mondi | risucchia, schiaccia, evoca | cimitero di stelle | la maschera con la fenditura |
| Aurexion | Il sole che li contiene tutti | usa le mosse degli altri undici | trono senza notte | l'aureola in dodici pezzi |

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
Dopo l'assorbimento il sole spento diventa una lanterna. Tre colloqui per anima fanno conoscere il custode e mettono alla prova le ragioni di Vhaldris.

## Arena
Ondate da un generatore con seme: la stessa parola produce le stesse ondate e gli stessi favori. Nelle sfide la forza è uguale per tutti (gradi sbloccati, nessun tributo, miglioramenti fissi).

## Chiarezza
Un suggerimento per volta, che nel primo livello resta finché non lo si mette in pratica. Un solo annuncio grande per volta; il resto va in una riga discreta. I tasti dei poteri compaiono quando esistono.

# Quarta edizione

## Braci
L'energia si conta, non si stima. Una serie completa di colpi accende una brace; scatto all'ultimo istante +1, Sentenza +2, interruzione +0,5. Da sola se ne riaccende soltanto una, così non si resta mai senza scelta ma aspettare non conviene. I poteri costano 1 (difesa e movimento), 2 (attacco) o 3 (tempo e nova); il secondo di una Congiunzione costa una brace in meno.

## Segni
Ogni attacco annunciato di un custode ha un segno con un arco che si chiude. Oro: interrompibile con un colpo pesante (ultimo della serie, lancio, schianto), dopodiché il custode resta scoperto. Rosso: si evita. Due segni d'oro non arrivano mai uno dietro l'altro.

## Gradi
Sostituiscono l'esperienza della terza edizione. Grado = mondi di cui si è finito il primo livello, 12 in tutto. I posti per i tributi dipendono dai prigionieri: 1, 2 da quattro, 3 da otto. La mappa dice sempre che cosa si vince.

## Storia
Vedi la versione 7.1.

## Tocco
Il doppio tocco del sistema (lente, selezione, ingrandimento) è annullato ovunque tranne nei campi di testo; i pulsanti restano rapidi (`src/core/tocco.ts`).

# Quinta edizione

## Equilibrio
La serie ha un ritmo più pesato: tre colpi in 0,7 secondi (prima 0,5), quattro in 1,2 (prima 0,85). Ogni colpo pesa un po' di più, ma al secondo si fa circa il 15-25% di danno in meno. Il quarto colpo vale tre volte il primo: finire la serie conviene, il lancio del Disco (17 all'andata, 11 al ritorno) serve per la distanza e non la sostituisce. Il comando si può dare in anticipo di 0,28 secondi, così il ritmo più lento non perde tocchi. Le braci si riempiono alla stessa velocità di prima.

Aurelia è il duello d'apprendimento: 1100 di vita, colpi leggeri, preavvisi più lunghi e respinta solo dopo dodici colpi. Dal secondo custode si sale, fino a 11900 per Aurexion; oltre il livello di miglioramento previsto per quel mondo la loro tempra segue chi gioca per metà, così migliorare serve sempre ma non cancella il duello.

L'obiettivo è due o tre tentativi in media per custode, tranne il primo, che un giocatore attento batte subito. Si misura con un giocatore automatico di riflessi mediocri: `tools/bosses.cjs 0,1 20 1 serie` conta i tentativi di fila fino alla vittoria, `tara` traccia la probabilità di vincere al variare della forza. È una stima, non sostituisce le prove con persone.

## Non si vince martellando
Sette colpi ravvicinati (tre contro chi sfugge di più) a un custode che non è scoperto lo portano alla respinta: segno rosso, poi un'onda attorno a lui. Quando è scoperto si può insistere.

## Studio
La prima sconfitta non dà nulla; ogni sconfitta di fila successiva vale +6% di danni contro quel custode, fino al 30%. Lo dice la schermata di sconfitta. Vincendo si azzera. Dal secondo tentativo la presentazione viene saltata.

## Braci
Tutte si riaccendono da sole: la prima in circa 7 secondi, le altre in 14. Una serie completa vale poco più di mezza brace: combattere resta la via più rapida, aspettare non è più un vicolo cieco. Le ricariche dei poteri sono più lunghe di circa un terzo.

## Voce dei personaggi
Frasi brevi, niente sentenze. Aurelia è ligia, Brontar gioviale, Gravorn vuole stare solo, Vittoria è sicura di sé e pungente, Ilarion dotto e permaloso, Lùmina scherza quando ha paura, Asteria va al punto, Velmira osserva, Mordek è taciturno, Ticèra ha già visto tutto, Voragha ha fame, Aurexion parla con dodici voci. Vhaldris è orgoglioso, preciso, di parola.

## Fluidità
Quattro gradini di qualità; in automatico il gioco misura cento fotogrammi alla volta e scende se serve, senza insistere se scendere non aiuta. Dietro i menu a tutto schermo e in pausa il motore si ferma.

# Sesta edizione
Dove questa parte contraddice le precedenti, vale questa.

## Colpo
Tempi a metà fra la 5.0 e la 5.1. Dopo il colpo che chiude la serie c'è una pausa di 0,26 secondi: si può scattare o saltare, non colpire. Dà un respiro leggibile e chiude la finestra del martellamento.

## Potenziamento
Sei statistiche (Vita, Forza, Dominio, Difesa, Braci, Corona), dieci punti ciascuna. Livello = 1 + punti spesi, fino a 61. Il prezzo dipende solo dal livello ed è uguale per tutte: 45 scintille il primo, circa 6,5 in più a ogni livello. Livello consigliato per il custode del mondo n: 3 + 4(n-1). Lo stesso confronto appare nella mappa, nel Potenziamento, alla sconfitta e alla fine dell'Allenamento.

## Allenamento
Cinque ondate del mondo scelto, circa quaranta secondi, due o tre livelli di guadagno. Le scintille restano anche cadendo. Alla sconfitta il pulsante in evidenza è quello utile: Potenziati se bastano le scintille, Allenati se si è sotto il livello, Riprova altrimenti.

## Difficoltà
Si sceglie prima di cominciare e si cambia quando si vuole. Facile: nemici più leggeri e +8% di danni a ogni sconfitta contro lo stesso custode, fino al 64%. Normale e Difficile: nessun aiuto, conta il livello. Sostituisce lo Studio della quinta edizione.

## Effetti
Un atlante di forme disegnate (falce, filo, urto, corona, lampo, scoppio, cupola, spirale, nube, crepa, quadrante). Ogni potere ha la sua forma, così si riconosce senza leggerne il nome. Contorno d'inchiostro sotto, colore in mezzo, luce solo al centro. Il lampo bianco del colpo dura un fotogramma.

## Schermate
Le misure dei menu sono in una unità propria e la pagina si riduce finché tutto entra: niente scorrimento, le liste lunghe hanno pagine. `tools/pagine.cjs` e `tools/campo.cjs` falliscono se qualcosa esce, si taglia o si sovrappone.

# Versione 6.1: le anime
Dove questa parte contraddice le precedenti, vale questa.

## Che cosa prende il re
Non il custode, la sua anima. Il corpo si spegne in ginocchio e resta sotto il sole spento; l'anima esce come una sagoma chiara del custode, il re la richiama e la chiude in una lanterna d'oro che sale alla corona. Le lanterne stanno nel Reliquiario, dove si parla con le anime e si sceglie quali tributi portare. 

## Protagonista e custodi
Vedi la versione 7.1.

## Potenziamento
Limite per statistica = 3 + anime prese, fino a 10. Non impedisce mai di arrivare al livello consigliato (servono in media (2 + 4n)/6 punti per statistica contro un limite di 3 + n), ma impedisce di riversare tutto in una sola statistica all'inizio. Ridistribuire rende esattamente le scintille spese, perché il prezzo dipende solo dal livello.

# Versione 7.0: un solo filo
Dove questa parte contraddice le precedenti, vale questa.

## Principio
Se due cose servono allo stesso scopo, ne resta una. Tolti: Arena, sfida con parola, allenamento, incarichi, favori, livelli del personaggio, limite legato alle anime, ridistribuzione. Restano mondi, custodi, poteri, potenziamenti, un dono attivo e le imprese.

## Progressione
Grado = mondi il cui primo livello è finito (da I a XII); ogni grado insegna una mossa. Potenziamenti: Vita, Disco, Poteri, Braci, sei punti ciascuno, prezzi 100, 170, 260, 370, 490, 630. Consigliati per il custode del mondo n: 1 + 2(n-1). Non si azzerano: le scintille si guadagnano rigiocando qualunque livello. I vecchi acquisti tornano in scintille.

## Enigmi dei livelli
Lanterne da accendere insieme, campane da ripetere, leve, bersagli, sigilli in ordine, specchi, sfere, stelle, fiamma da portare. Una riga dice sempre che cosa fare e a che punto sei. I colpi larghi (oltre 260 px) non valgono negli enigmi con un ordine.

## Prove dei custodi
Aurelia non ha velo: si colpisce quando ha lanciato lo scudo. Gli altri sono protetti finché non si supera la prova: gong, lastra incrinata, bombe rispedite, sigilli in ordine, nastri tagliati con lo Scatto, schegge, lanterne, ancora, luce, stella. Aurexion le mescola, una per fase. Superata la prova il custode cade e resta scoperto.

## Equilibrio
Misurato con un giocatore automatico in Normale, ai potenziamenti consigliati: circa due tentativi a custode, il primo quasi sempre subito. Col solo colpo base, zero vittorie dal secondo in poi.

## Schermate
Ogni schermata mostra ciò che serve in quel momento: in pausa i potenziamenti e l'obiettivo; dopo una sconfitta il consiglio sul custode, Riprova, Potenziamenti e, se si è indietro, il livello da rigiocare. Il menu si riempie man mano che le voci servono.

# Versione 7.1: personaggi nuovi
Nomi, carattere, modo di combattere e gran parte dell'aspetto vengono dal documento sui personaggi. Dove questa parte contraddice le precedenti, vale questa.

## Storia
Vhaldris governa il Vespro, dove non fa giorno da nove anni perché i dodici custodi decidono ognuno per sé. La sua conclusione è che dodici volontà creano disordine e che ne basta una. Non alza mai la voce, non spiega due volte, mette gli avversari davanti a due perdite. I custodi rispondono aiutandosi. Aurexion è ciò che resta di un sovrano che ebbe la stessa idea e fuse i dodici soli: è lo specchio di quello che Vhaldris può diventare. Il finale non lo redime: ascolterà, ma decidere resta a lui.

## Aspetto
| Personaggio | Segni |
|---|---|
| Vhaldris | ossidiana, grafite e blu notte; maschera di bronzo brunito con una sola feritoia obliqua; corona di lame d'ottone aperta a ventaglio; sole eclissato sul petto; mantello a lembi con fodera ruggine; dodici schegge di luce, una per potere |
| Aurelia | cappa d'avorio e petrolio, corona civica in bronzo, scudo ottagonale con il nucleo miele |
| Brontar | barba ramata, fasce color temporale, maglio a campana, cinque campane sospese |
| Gravorn | basalto scuro con vene di rame acceso, colonne esagonali sulle spalle |
| Vittoria | ottone, nero e petrolio, caldaia sulla schiena, occhiali a tre lenti, due droni insetto |
| Ilarion | vesti geometriche avorio, indaco e prugna, ciocca bianca, fogli in orbita |
| Lùmina | magenta e panna, rocchetti alla cintura, ago lungo |
| Asteria | bianco e blu notte con costellazioni d'oro sottili, capelli d'argento sospesi |
| Velmira | nero fumo e violetto, visiera sottile, mantello a quattro lembi, due lame curve |
| Mordek | elmo da palombaro, collare di rame, braccio a tenaglia |
| Ticèra | casco con lente e antenna, zaino, due bastoni a lancetta |
| Voragha | armatura violacea e bronzo, maschera chiara con una fenditura, sette frammenti di mondi |
| Aurexion | veste avorio e oro incrinata di colori, aureola spezzata in dodici |

I nemici hanno sagome nuove (`src/art/enemies.ts`); per mondo cambiano i colori e il cimiero.

## Poteri
Ogni colore è quello del custode: Egida avorio e miele, Tempesta giallo, Titano rame, Prisma ciano, Soglia indaco, Nastro magenta, Orbita oro e azzurro, Falcata rosso spento, Pistone ghiaccio, Ora Ferma turchese, Nova viola e bronzo, Eclissi Totale bianco.
