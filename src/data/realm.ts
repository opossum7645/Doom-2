/** Il regno di Orvane: gradi della corona, custodi prigionieri, tributi, editti e imprese. */
export interface Grade { id: string; name: string; desc: string; how?: string }
/** Un dono per grado, sempre uno solo alla volta. Il primo grado è il punto di partenza. */
export const GRADES: Grade[] = [
  { id: 'inizio', name: 'Il Disco Nero', desc: 'Tre colpi in serie, il lancio e lo schianto.' },
  { id: 'sole', name: 'Sole Nero', desc: 'La serie ha un quarto colpo: il Disco cresce e si abbatte su tutto ciò che hai davanti.', how: 'Colpo, colpo, colpo, colpo' },
  { id: 'reciso', name: 'Passo reciso', desc: 'Premi Colpo durante lo scatto: attraversi i nemici tagliandoli.', how: 'Scatto + Colpo' },
  { id: 'alba', name: 'Alba nera', desc: 'Premi Colpo appena stacchi da terra: il Disco sale e porta in aria chi colpisce.', how: 'Salto + Colpo' },
  { id: 'ritorno', name: 'Disco affamato', desc: 'Il Disco lanciato è più grande e trascina i nemici verso di te quando torna.', how: 'Tieni premuto Colpo' },
  { id: 'posto2', name: 'Secondo tributo', desc: 'Puoi portare con te il dono di due prigionieri.' },
  { id: 'cratere', name: 'Cometa nera', desc: 'Lo schianto dall’alto lascia due onde d’urto.', how: 'In aria: Giù + Colpo' },
  { id: 'eco', name: 'Ombra fedele', desc: 'La tua ombra ripete l’ultimo colpo della serie.' },
  { id: 'aureola', name: 'Corona calda', desc: 'Cominci ogni livello con la Corona già piena per un terzo.' },
  { id: 'scatto2', name: 'Doppio passo', desc: 'Puoi scattare due volte di fila.', how: 'Scatto, scatto' },
  { id: 'posto3', name: 'Terzo tributo', desc: 'Puoi portare con te il dono di tre prigionieri.' },
  { id: 'gemelli', name: 'Dischi gemelli', desc: 'Il lancio scaglia due Dischi.', how: 'Tieni premuto Colpo' },
  { id: 'gravita', name: 'Sole pesante', desc: 'Il quarto colpo risucchia i nemici prima di cadere.' },
  { id: 'giudice', name: 'Mano del giudice', desc: 'Ogni Sentenza ti restituisce un quarto della vita.' },
  { id: 'freddo', name: 'Corona fredda', desc: 'I poteri costano un quarto di energia in meno.' },
  { id: 'assoluto', name: 'Notte assoluta', desc: 'I tuoi colpi fanno il 20% di danni in più.' },
];
export const TITLES = ['Pretendente', 'Reggente', 'Re Eclisse', 'Notte assoluta'];
export const xpFor = (g: number) => Math.round(110 * (g - 1) * (1 + (g - 1) * 0.21));

/** Il dono di ogni prigioniero: il primo quando lo catturi, la forma piena quando vinci la rivincita. */
export interface Tribute { name: string; desc: [string, string] }
export const TRIBUTES: Tribute[] = [
  { name: 'Cardine', desc: ['Subisci il 12% di danni in meno.', 'Subisci il 22% di danni in meno.'] },
  { name: 'Contrattempo', desc: ['L’ultimo colpo della serie chiama un fulmine.', 'L’ultimo colpo della serie chiama tre fulmini.'] },
  { name: 'Peso', desc: ['L’ultimo colpo della serie fa il 30% di danni in più.', 'L’ultimo colpo della serie fa il 60% di danni in più.'] },
  { name: 'Dinamo', desc: ['L’energia si ricarica una volta e mezza più in fretta.', 'L’energia si ricarica due volte più in fretta.'] },
  { name: 'Pagina di scorta', desc: ['Una volta per livello, un colpo mortale ti lascia in piedi.', 'Una volta per livello, un colpo mortale ti lascia in piedi con metà della vita.'] },
  { name: 'Terzo balzo', desc: ['Puoi saltare una terza volta in aria.', 'Tre salti, e il terzo ferisce chi sta sotto.'] },
  { name: 'Coda di cometa', desc: ['Lo scatto brucia chi attraversi.', 'Lo scatto brucia il doppio.'] },
  { name: 'Sete gentile', desc: ['Ogni nemico eliminato ti restituisce un po’ di vita.', 'Ogni nemico eliminato ti restituisce il doppio della vita.'] },
  { name: 'Ancora', desc: ['La guardia dei custodi si incrina il 25% più in fretta.', 'La guardia dei custodi si incrina il 50% più in fretta.'] },
  { name: 'Attimo in più', desc: ['Lo scatto all’ultimo istante riesce più facilmente.', 'Scatto all’ultimo istante più facile e mondo lento più a lungo.'] },
  { name: 'Ingordigia', desc: ['Il 30% di scintille in più, attirate da lontano.', 'Il 60% di scintille in più, attirate da lontano.'] },
  { name: 'Meriggio', desc: ['La Corona si carica il 35% più in fretta.', 'La Corona si carica il 70% più in fretta.'] },
];

/** Tre incontri per ogni prigioniero: alla cattura, due soli dopo, dopo la rivincita. g = custode, r = re. */
export type Talk = ['g' | 'r', string][];
export const TALKS: [Talk, Talk, Talk][] = [
  [[['g', 'Ho custodito una porta per trecento anni. Ora sono io dietro una porta.'], ['r', 'Questa non ha serrature. Solo una notte tutta intorno.'], ['g', 'Allora tienila stretta. Le notti scappano.']],
    [['g', 'Stanotte ho chiuso gli occhi. Non lo facevo da quando ho preso servizio.'], ['r', 'E la porta?'], ['g', 'È rimasta chiusa lo stesso. Trecento anni, e nessuno me l’aveva detto.']],
    [['g', 'Hai vinto due volte. La seconda ti ho guardato meglio.'], ['r', 'E cosa hai visto?'], ['g', 'Uno che chiude le porte piano, per non svegliare nessuno. Prendi il mio cardine, quello buono.']]],
  [[['g', 'Qui dentro non c’è eco. Lo sai che è una crudeltà?'], ['r', 'È silenzio, Maestro. Fa parte della musica.'], ['g', 'Solo se poi ricomincia.']],
    [['g', 'Ho contato: tra un tuo passo e l’altro ci sono quattro battute. Sempre.'], ['r', 'Un re non corre.'], ['g', 'Un re che non dorme, conta. Anch’io contavo.']],
    [['g', 'Bis! Che finale. Mi hai rotto la grancassa.'], ['r', 'Era fuori tempo.'], ['g', 'Era triste, non fuori tempo. Ora senti: di notte la pioggia va a tempo da sola.']]],
  [[['g', 'PICCOLO, QUI. IL CIELO È BASSO.'], ['r', 'È grande quanto vuoi tu.'], ['g', 'ALLORA RESTO SEDUTO.']],
    [['g', 'SULLA MIA SCHIENA CRESCE IL MUSCHIO. NON CRESCEVA, CON IL SOLE.'], ['r', 'Ti dà fastidio?'], ['g', 'FA IL SOLLETICO. LASCIALO STARE.']],
    [['g', 'DUE VOLTE MI HAI SPOSTATO. NESSUNO SPOSTA DUE VOLTE UNA MONTAGNA.'], ['r', 'La seconda è stata più facile. Ti eri già alzato.'], ['g', 'PRENDI UN PO’ DEL MIO PESO. TU NE HAI POCO, E SI VEDE.']]],
  [[['g', 'Ho già trovato undici modi per uscire. Nove funzionano.'], ['r', 'E perché sei ancora qui?'], ['g', 'Voglio vedere che cosa costruisci. Per ora vedo solo che smonti.']],
    [['g', 'Il tuo Disco non è un’arma. È un coperchio. L’ho capito dal bordo.'], ['r', 'Attenta, Madama.'], ['g', 'Copre qualcosa che brucia. Qualcosa di tuo. Non lo dirò agli altri, è scortese.']],
    [['g', 'Ti ho battuto sulla carta quattro volte. Sul campo, zero.'], ['r', 'La carta non schiva.'], ['g', 'Me lo segno. Tieni la dinamo: nel tuo mondo non serviva accendere niente, vero? Era sempre giorno.']]],
  [[['g', 'Questa cella ha una sola faccia. Che cattivo gusto.'], ['r', 'Piegala.'], ['g', 'Ci ho provato. È venuta fuori una stella.']],
    [['g', 'Ti ho letto fino in fondo. Manca un capitolo, proprio all’inizio.'], ['r', 'L’ho strappato io.'], ['g', 'Si capisce dal bordo bruciato. C’era scritto “mezzogiorno”, e poi più niente.']],
    [['g', 'Ti restituisco la pagina che ti ho nascosto. Parla di un paese dove il sole non scendeva mai.'], ['r', 'So come va a finire.'], ['g', 'Lo so che lo sai. Per questo te ne regalo una bianca.']]],
  [[['g', 'Niente pubblico, niente rete, niente filo. È la mia serata peggiore.'], ['r', 'Io guardo.'], ['g', 'Tu non applaudi. Non è la stessa cosa.']],
    [['g', 'Ho provato a camminare sul raggio della cella. Tiene!'], ['r', 'Lo so. L’ho tirato io così.'], ['g', '…Hai teso un filo per me? Non lo racconto a nessuno, giuro. Quasi a nessuno.']],
    [['g', 'Sono caduta due volte e sono ancora intera. Sai che cosa significa?'], ['r', 'Che c’era una rete.'], ['g', 'Che c’eri tu, sotto. Ti insegno il terzo balzo: il trucco è non pensare al secondo.']]],
  [[['g', 'Sono stata ferma una sola volta in vita mia. Adesso.'], ['r', 'E com’è?'], ['g', 'Lenta. Si sentono tutte le cose che di solito lasciavo indietro.']],
    [['g', 'Passando ho visto il tuo mondo, tanto tempo fa. Era bianco. Tutto bianco.'], ['r', 'Era luce.'], ['g', 'Era cenere, Orvane. Me lo ricordo perché non c’erano ombre.']],
    [['g', 'La prossima volta che passo vorrei trovarti seduto da qualche parte.'], ['r', 'Fra settant’anni?'], ['g', 'Fra settant’anni. Tieni un pezzo della mia coda, così mi riconosci.']]],
  [[['g', 'Che buio delicato. L’hai ricamato tu?'], ['r', 'L’ho solo lasciato entrare.'], ['g', 'È la stessa cosa, se si ha buon gusto.']],
    [['g', 'Le altre falene vengono a trovarmi. Dicono che a Porto Lanterna i bambini hanno visto le stelle.'], ['r', 'E che cosa hanno fatto?'], ['g', 'Hanno chiesto chi le avesse accese. Nessuno ha fatto il tuo nome. Io sì.']],
    [['g', 'Potevi finirmi, stavolta. Hai fermato il Disco a un dito dal mio collo.'], ['r', 'Avevi abbassato la lama.'], ['g', 'Per vedere se la fermavi. Bevi un po’ della mia sete: a me non serve più.']]],
  [[['g', 'Bella prigione. Ci mancano l’acqua, il sale e i reumatismi.'], ['r', 'Posso procurarti i reumatismi.'], ['g', 'Ah! Allora sai ridere. Lo annoto nel diario di bordo.']],
    [['g', 'Il ghiaccio del cantiere si muove di nuovo. Di notte il mare lavora meglio.'], ['r', 'Le navi?'], ['g', 'Una si è girata da sola verso il largo. Quarant’anni che aspettavo, e mi tocca saperlo da qui.']],
    [['g', 'Due a zero, ragazzo. Al mio paese chi vince così paga da bere.'], ['r', 'Al mio non c’era più acqua.'], ['g', '…Lo immaginavo. Tieni l’ancora. Serve a chi si è perso, mica a chi sta fermo.']]],
  [[['g', 'Sapevo che avresti detto “entra”.'], ['r', 'Non l’ho detto.'], ['g', 'Lo stavi per dire. Ti ho fatto risparmiare tempo.']],
    [['g', 'Ho guardato la notte che viene. In fondo c’è una luce che non è un sole.'], ['r', 'Che cos’è?'], ['g', 'Qualcuno che era già sveglio prima di noi. I dodici soli non illuminavano: coprivano.']],
    [['g', 'In tutti i domani perdevo due volte. In uno solo, poi, ti ringraziavo.'], ['r', 'E questo qual è?'], ['g', 'Grazie, Orvane. Tieni un attimo in più. Usalo bene, è quello che ti mancava allora.']]],
  [[['g', 'NON HO FAME. NON SO COSA FARE.'], ['r', 'Dormi.'], ['g', 'COME SI FA?']],
    [['g', 'HO DORMITO. HO SOGNATO UNA COSA PICCOLA CHE NON MANGIAVO.'], ['r', 'Che cos’era?'], ['g', 'NON SO. CANTAVA.']],
    [['g', 'TU ERI PIÙ AFFAMATO DI ME. LO SENTIVO.'], ['r', 'Avevo dodici soli da mandare giù.'], ['g', 'BASTANO. PRENDI LA MIA FAME E CHIUDILA IN UN CASSETTO.']]],
  [[['g', 'Tu imprigioni il mezzogiorno in una cella. Non vedi quanto è ridicolo?'], ['r', 'Vedo l’ora. È mezzanotte.'], ['g', 'La prima. Conta bene quelle dopo.']],
    [['g', 'Noi dodici fummo accesi insieme, lo stesso giorno. Non ti sei mai chiesto contro che cosa?'], ['r', 'Contro la notte.'], ['g', 'Contro chi ci abita. La notte non ha mai fatto male a nessuno.']],
    [['g', 'Hai spento il sole che bruciò la tua casa, e lo sapevi. Ero io.'], ['r', 'Lo sapevo dal primo giorno.'], ['g', 'E sono vivo. …Va bene, Re. Quando la tredicesima luce scenderà, apri le celle. Saremo in dodici, dalla tua parte.']]],
];
/** Quando un custode non ha altro da dire. */
export const IDLE_TALK = ['Torna quando avrai spento altri soli.', 'Vorrei la rivincita. Poi parliamo.', 'Ci siamo già detti tutto, Re. Per stanotte.'];

/** All’inizio di ogni nuovo mondo l’ultimo prigioniero commenta la strada. Indice = mondo in cui si entra. */
export const VOICES: (Talk | null)[] = [null,
  [['g', 'La Cattedrale. Tamburante suona anche quando nessuno ascolta.'], ['r', 'Allora ascolterò. Una volta sola.'], ['g', 'Ti ho aperto io la strada, Re. Non farmene pentire.']],
  [['g', 'Sotto questa gola c’è qualcuno che russa in do minore.'], ['r', 'Lo sveglio.'], ['g', 'Non ti consiglio di svegliarlo. Ti consiglio di dirigerlo.']],
  [['g', 'FABBRICA. RUMORE. LEI NON DORME MAI.'], ['r', 'Ci sto lavorando.'], ['g', 'ATTENTO. PENSA PIÙ IN FRETTA DI COME COLPISCI.']],
  [['g', 'Il Concilio ha deciso: d’ora in poi non duellerai più con uno solo.'], ['r', 'Finalmente.'], ['g', 'Origamo ti farà vedere tre copie di sé. Scegli quella che si vanta.']],
  [['g', 'Il Circo! La pagina più rumorosa del libro.'], ['r', 'Che cosa c’è sotto il filo?'], ['g', 'Il margine. Non caderci: lì non scrive nessuno.']],
  [['g', 'Qui si cade verso l’alto. È meraviglioso, vedrai.'], ['r', 'Nastria. Sei una prigioniera.'], ['g', 'Sono una prigioniera di ottimo umore. Salta lungo!']],
  [['g', 'Laggiù non arriva nemmeno la mia luce. Falena la mangia a colazione.'], ['r', 'Il buio non mi preoccupa.'], ['g', 'Dovrebbe. Non è il tuo.']],
  [['g', 'Il Capitano non ha mai varato una nave, sai? Aspetta che il mare gli chieda scusa.'], ['r', 'E il mare?'], ['g', 'Il mare è congelato, caro. Come tutti quelli che aspettano.']],
  [['g', 'Clessidra sa già come va. Falle credere che sia così.'], ['r', 'E poi?'], ['g', 'E poi vira, ragazzo. All’ultimo. Lo fanno anche le tempeste.']],
  [['g', 'Ogni sole che muore finisce qui. Da oggi arriveranno anche i tuoi.'], ['r', 'Non li ho uccisi. Li ho spenti.'], ['g', 'Lo so. È per questo che Mawra ti aspetta con tanta fame.']],
  [['g', 'IN CIMA C’È QUELLO CHE NON HA MAI AVUTO OMBRA.'], ['r', 'Gliene porto una.'], ['g', 'PORTAGLIELA GRANDE.']],
];

/** Editti: tre obiettivi facoltativi per ogni livello e per ogni duello. */
export interface Stats { hits: number; time: number; serie: number; perf: number; fin: number; disc: number; air: number; cast: number; judg: number; repel: number; kills: number }
export interface Edict { text: string; ok: (s: Stats) => boolean; now: (s: Stats) => string }
const E = {
  hits: (n: number): Edict => ({ text: `Subisci al massimo ${n} colpi`, ok: (s) => s.hits <= n, now: (s) => `${s.hits}` }),
  time: (n: number): Edict => ({ text: `Finisci entro ${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`, ok: (s) => s.time <= n, now: (s) => `${Math.floor(s.time / 60)}:${String(Math.floor(s.time % 60)).padStart(2, '0')}` }),
  serie: (n: number): Edict => ({ text: `Fai una serie di ${n} colpi`, ok: (s) => s.serie >= n, now: (s) => `${s.serie}` }),
  perf: (n: number): Edict => ({ text: `Fai ${n} schivat${n > 1 ? 'e perfette' : 'a perfetta'}`, ok: (s) => s.perf >= n, now: (s) => `${s.perf}` }),
  fin: (n: number): Edict => ({ text: `Elimina ${n} nemici con l’ultimo colpo della serie`, ok: (s) => s.fin >= n, now: (s) => `${s.fin}` }),
  disc: (n: number): Edict => ({ text: `Elimina ${n} nemici lanciando il Disco`, ok: (s) => s.disc >= n, now: (s) => `${s.disc}` }),
  air: (n: number): Edict => ({ text: `Elimina ${n} nemici mentre sei in aria`, ok: (s) => s.air >= n, now: (s) => `${s.air}` }),
  cast: (n: number): Edict => ({ text: `Usa i poteri ${n} volte`, ok: (s) => s.cast >= n, now: (s) => `${s.cast}` }),
  noCast: (): Edict => ({ text: 'Vinci senza usare poteri', ok: (s) => s.cast === 0, now: (s) => (s.cast ? `${s.cast} usati` : 'sì') }),
  judg: (n: number): Edict => ({ text: n > 1 ? `Esegui la Sentenza ${n} volte` : 'Esegui una Sentenza', ok: (s) => s.judg >= n, now: (s) => `${s.judg}` }),
  repel: (): Edict => ({ text: 'Respingi un custode accorso in aiuto', ok: (s) => s.repel > 0, now: (s) => `${s.repel}` }),
};
export function edicts(stage: number): Edict[] {
  const w = Math.floor(stage / 3), k = stage % 3;
  if (k === 2) return [E.judg(w < 5 ? 1 : 2), E.hits(w < 4 ? 5 : 6), w > 2 && w % 3 === 0 ? E.repel() : w % 3 === 1 ? E.noCast() : w % 3 === 2 ? E.perf(2) : E.time(90)];
  const pool = [E.serie(12 + w * 2), E.air(3 + Math.floor(w / 3)), E.disc(3 + Math.floor(w / 3)), E.fin(5 + Math.floor(w / 2)), ...(w ? [E.cast(8 + w)] : []), E.perf(2 + Math.floor(w / 4))], i = stage * 5 + k * 2;
  return stage === 0 ? [E.serie(8), E.disc(2), E.hits(8)] : [pool[i % pool.length], pool[(i + 1 + (stage % 3)) % pool.length], E.hits(w < 4 ? 6 : 8)];
}

/** Imprese: traguardi di tutta la campagna. */
export interface Feat { id: string; name: string; desc: string; need: number; get: (s: any) => number; prize: number }
const sum = (o: Record<string, any>, f: (v: any) => number) => Object.values(o ?? {}).reduce((a: number, v) => a + f(v), 0);
export const FEATS: Feat[] = [
  { id: 'primo', name: 'Una cella occupata', desc: 'Cattura il primo custode', need: 1, get: (s) => s.powers.length, prize: 80 },
  { id: 'sei', name: 'Mezza notte', desc: 'Cattura sei custodi', need: 6, get: (s) => s.powers.length, prize: 250 },
  { id: 'dodici', name: 'Notte fonda', desc: 'Cattura tutti i custodi', need: 12, get: (s) => s.powers.length, prize: 600 },
  { id: 'cento', name: 'Spazzare la strada', desc: 'Elimina 300 nemici', need: 300, get: (s) => s.tot.kills, prize: 150 },
  { id: 'mille', name: 'La strada è pulita', desc: 'Elimina 1500 nemici', need: 1500, get: (s) => s.tot.kills, prize: 500 },
  { id: 'serie', name: 'Senza respiro', desc: 'Fai una serie di 50 colpi', need: 50, get: (s) => s.tot.serie, prize: 200 },
  { id: 'penombra', name: 'Dove la luce non arriva', desc: 'Fai 50 schivate perfette', need: 50, get: (s) => s.tot.perf, prize: 250 },
  { id: 'giudizio', name: 'Udienza finita', desc: 'Esegui 30 Sentenze', need: 30, get: (s) => s.tot.judg, prize: 250 },
  { id: 'congiunzioni', name: 'Tutte le parole', desc: 'Scopri le dodici Congiunzioni', need: 12, get: (s) => s.combos.length, prize: 400 },
  { id: 'frammenti', name: 'Cocci di luce', desc: 'Raccogli 36 frammenti', need: 36, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 300 },
  { id: 'tutti', name: 'Nemmeno una briciola', desc: 'Raccogli tutti i 72 frammenti', need: 72, get: (s) => sum(s.stages, (r) => r.frags.filter(Boolean).length), prize: 700 },
  { id: 'editti', name: 'La mia parola è legge', desc: 'Fai rispettare 50 editti', need: 50, get: (s) => sum(s.edicts, (r) => r.filter(Boolean).length), prize: 400 },
  { id: 'zenit', name: 'Mano ferma', desc: 'Ottieni il giudizio Zenit in 12 livelli', need: 12, get: (s) => sum(s.stages, (r) => (r.rank >= 3 ? 1 : 0)), prize: 350 },
  { id: 'parole', name: 'Visite serali', desc: 'Parla venti volte con i prigionieri', need: 20, get: (s) => s.talks.reduce((a: number, b: number) => a + b, 0), prize: 300 },
  { id: 'rivincite', name: 'Una seconda opinione', desc: 'Vinci sei rivincite', need: 6, get: (s) => s.rematch.filter(Boolean).length, prize: 450 },
  { id: 'arena', name: 'Notte lunga', desc: 'Arriva all’ondata 10 nell’Arena', need: 10, get: (s) => s.arena.best, prize: 300 },
  { id: 'arena2', name: 'Notte senza fine', desc: 'Arriva all’ondata 20 nell’Arena', need: 20, get: (s) => s.arena.best, prize: 700 },
  { id: 'grado', name: 'Notte assoluta', desc: 'Raggiungi il grado più alto', need: 16, get: (s) => gradeOf(s.xp), prize: 500 },
];
export const gradeOf = (xp: number) => { let g = 1; while (g < GRADES.length && xp >= xpFor(g + 1)) g++; return g; };

/** Favori dell’Arena: valgono fino alla fine della prova. */
export interface Boon { id: string; name: string; desc: string; max: number }
export const BOONS: Boon[] = [
  { id: 'lama', name: 'Bordo affilato', desc: '+20% danni dei colpi', max: 5 },
  { id: 'cura', name: 'Un’ora di sonno', desc: 'Recupera metà della vita', max: 99 },
  { id: 'vita', name: 'Porcellana spessa', desc: '+30 vita massima', max: 4 },
  { id: 'fretta', name: 'Passo leggero', desc: 'Lo scatto si ricarica due volte più in fretta', max: 1 },
  { id: 'poteri', name: 'Eco dei custodi', desc: 'I poteri si ricaricano il 25% più in fretta', max: 3 },
  { id: 'sangue', name: 'Tregua breve', desc: 'Ogni nemico eliminato restituisce 3 di vita', max: 3 },
  { id: 'corona', name: 'Corona piena', desc: 'La Corona è subito piena e si carica più in fretta', max: 3 },
  { id: 'scoppio', name: 'Ultima luce', desc: 'I nemici eliminati esplodono', max: 1 },
  { id: 'disco', name: 'Disco gigante', desc: 'Il Disco lanciato è enorme e fa il doppio dei danni', max: 1 },
  { id: 'guscio', name: 'Scorza lunare', desc: 'Subisci il 15% di danni in meno', max: 3 },
  { id: 'fulmine', name: 'Cielo irritato', desc: 'Ogni dieci colpi cade un fulmine', max: 2 },
  { id: 'energia', name: 'Pozzo profondo', desc: 'L’energia si ricarica il doppio più in fretta', max: 2 },
];
