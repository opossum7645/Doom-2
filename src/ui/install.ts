import { android, apk, framed, inApp, installed, ios } from '../core/web';
import { IC, svg } from './icons';
/** Un consiglio solo, quello giusto per il dispositivo che si ha in mano. */
export type Way = 'pronta' | 'ios' | 'android' | 'mac' | 'altrove' | '';
const ua = navigator.userAgent, KEY = 'soli-installa', WEEK = 7 * 864e5, single = import.meta.env.MODE === 'single';
export function way(ready: boolean): Way {
  if (installed || apk || framed || single || !location.protocol.startsWith('http')) return ''; if (inApp) return 'altrove'; if (ready) return 'pronta';
  if (ios) return 'ios'; if (android) return 'android'; if (/Macintosh/.test(ua) && /Version\/1[7-9]|Version\/[2-9]\d/.test(ua) && !/Chrome/.test(ua)) return 'mac'; return '';
}
export const snooze = () => { try { localStorage.setItem(KEY, String(Date.now())); } catch { /* spazio negato */ } };
export const nudge = (ready: boolean) => { const w = way(ready); let t = 0; try { t = +(localStorage.getItem(KEY) || 0); } catch { /* spazio negato */ } return !!w && w !== 'mac' && (android || ios || w === 'pronta') && Date.now() - t > WEEK; };
const here = () => location.origin + location.pathname, share = svg('<path d="M12 15V3.500M8 7l4-4 4 4M7 10.500H5V21h14V10.500h-2"/>'), plus = svg('<rect x="4" y="4" width="16" height="16" rx="3.500"/><path d="M12 8.500v7M8.500 12h7"/>'), dots = svg('<path d="M12 5v.01M12 12v.01M12 19v.01" stroke-width="3.500"/>');
export const TITLE: Record<Way, string> = { pronta: 'Installa il gioco', ios: 'Metti il gioco nella Home', android: 'Installa il gioco', mac: 'Metti il gioco nel Dock', altrove: 'Apri nel tuo browser', '': 'Installa' };
export function installView(ready: boolean, played: boolean) {
  const w = way(ready), li = (ic: string, t: string) => `<li><i>${ic}</i><span>${t}</span></li>`, why = w === 'altrove' ? 'Sei dentro il browser di un’altra app: qui il gioco può perdere i progressi e restare muto.' : 'Schermo intero, gioca anche senza rete e si aggiorna da solo. Non passa da nessuno store.';
  const steps: Record<Way, string> = {
    pronta: '', '': '', mac: li(share, 'In Safari apri il menu <b>File</b>') + li(plus, 'Scegli <b>Aggiungi al Dock</b>'),
    ios: li(share, 'Tocca <b>Condividi</b>, nella barra del browser. Se non lo vedi, è dentro il menu con i tre puntini') + li(plus, 'Scorri e scegli <b>Aggiungi alla schermata Home</b>') + li(IC.right, 'Apri il gioco dalla nuova icona'),
    android: li(dots, 'Apri il menu del browser, i <b>tre puntini</b>') + li(plus, 'Scegli <b>Installa app</b> o <b>Aggiungi a schermata Home</b>') + li(IC.right, 'Apri il gioco dalla nuova icona'),
    altrove: li(dots, 'Tocca i <b>tre puntini</b> in alto') + li(share, `Scegli <b>Apri nel browser</b>${ios ? ', oppure copia il link e incollalo in Safari' : ''}`),
  };
  const intent = `intent://${location.host}${location.pathname}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(here())};end`;
  const main = w === 'pronta' ? '<button class="btn hot" data-a="doinstall">Installa</button>' : w === 'altrove' ? (android ? `<a class="btn hot" href="${intent}">Apri in Chrome</a>` : '<button class="btn hot" data-a="copylink">Copia il link</button>') : '';
  return `<div class="box ins"><div class="mid"><h2>${TITLE[w]}</h2><p>${why}</p>${steps[w] ? `<ol>${steps[w]}</ol>` : ''}${w === 'ios' && played ? '<p class="nb">L’icona parte da un salvataggio nuovo. Copia qui il codice e incollalo lì, in Impostazioni. <button class="lnk" data-a="copysave">Copia il codice</button></p>' : ''}${android && w !== 'altrove' ? '<p class="nb">Se il browser non te lo permette c’è <a class="lnk" href="./dodici-soli.apk" download>il file APK per Android</a>. Funziona uguale, ma non si aggiorna da solo.</p>' : ''}</div><div class="col">${main}<button class="btn ${main ? 'low' : 'hot'}" data-a="insok">${main ? 'Non ora' : 'Ho capito'}</button></div></div>`;
}
