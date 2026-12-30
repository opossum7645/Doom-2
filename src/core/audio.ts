import { WORLDS } from '../data/worlds';
import { rng } from './math';
import { save } from './save';

/** Tutto l'audio è sintetizzato: nessun campione, nessun download. */
let ac: AudioContext | null = null, master: GainNode, musicBus: GainNode, sfxBus: GainNode, duckBus: GainNode, noiseBuf: AudioBuffer, delay: DelayNode, hall: ConvolverNode;
export function unlockAudio() {
  if (ac) { if ((ac.state as string) !== 'running') void ac.resume().catch(() => {}); return; }
  try {
    ac = new AudioContext({ latencyHint: 'interactive' }); const comp = ac.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; comp.connect(ac.destination);
    master = ac.createGain(); master.gain.value = 0.9; master.connect(comp);
    duckBus = ac.createGain(); duckBus.connect(master); musicBus = ac.createGain(); musicBus.connect(duckBus); sfxBus = ac.createGain(); sfxBus.connect(master);
    delay = ac.createDelay(1); delay.delayTime.value = 0.29; const fb = ac.createGain(); fb.gain.value = 0.33; const wet = ac.createGain(); wet.gain.value = 0.35; delay.connect(fb).connect(delay); delay.connect(wet).connect(musicBus);
    // sala: una coda di riverbero generata, comune a effetti e musica, che dà spazio e lega i suoni
    hall = ac.createConvolver(); const L = Math.floor(ac.sampleRate * 1.7), ir = ac.createBuffer(2, L, ac.sampleRate); for (let k = 0; k < 2; k++) { const q = ir.getChannelData(k); let lp = 0; for (let i = 0; i < L; i++) { lp += (Math.random() * 2 - 1 - lp) * (0.65 - 0.5 * (i / L)); q[i] = lp * Math.pow(1 - i / L, 2.6); } } hall.buffer = ir;
    const hs = ac.createGain(), hm = ac.createGain(), ho = ac.createGain(); hs.gain.value = 0.3; hm.gain.value = 0.2; ho.gain.value = 0.8; sfxBus.connect(hs).connect(hall); musicBus.connect(hm).connect(hall); hall.connect(ho).connect(master);
    noiseBuf = ac.createBuffer(1, ac.sampleRate * 1.5, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    applyVolumes(); if (song) startClock();
  } catch { ac = null; }
}
export function applyVolumes() { if (!ac) return; musicBus.gain.value = save.settings.music * 0.55; sfxBus.gain.value = save.settings.sfx * 0.8; }
document.addEventListener('visibilitychange', () => { if (!ac) return; if (document.hidden) void ac.suspend().catch(() => {}); else void ac.resume().catch(() => {}); }); // dopo una chiamata iOS lascia l'audio «interrotto»: lo riprende il primo tocco

function tone(f0: number, f1: number, t: number, type: OscillatorType, v: number, at = 0, atk = 0.004, dest: AudioNode = sfxBus) {
  if (!ac) return; const n = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(Math.max(20, f0), n); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), n + t);
  g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + atk); g.gain.exponentialRampToValueAtTime(0.0008, n + t); o.connect(g).connect(dest); o.start(n); o.stop(n + t + 0.03);
}
function noise(t: number, v: number, type: BiquadFilterType, f0: number, f1: number, q = 1, at = 0, dest: AudioNode = sfxBus) {
  if (!ac) return; const n = ac.currentTime + at, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noiseBuf; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, n); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), n + t);
  g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0008, n + t); s.connect(f).connect(g).connect(dest); s.start(n, Math.random()); s.stop(n + t + 0.03);
}
/** Ottoni sintetici: tre seghe scordate dietro un filtro che si apre. Servono al tema del re e ai momenti solenni. */
function brass(f: number, t: number, v: number, at = 0, dest: AudioNode = sfxBus) {
  if (!ac) return; const n = ac.currentTime + at, lp = ac.createBiquadFilter(), g = ac.createGain(); lp.type = 'lowpass'; lp.Q.value = 1.4; lp.frequency.setValueAtTime(f * 1.4, n); lp.frequency.linearRampToValueAtTime(f * 6, n + t * 0.3); lp.frequency.exponentialRampToValueAtTime(f * 1.6, n + t);
  g.gain.setValueAtTime(0, n); g.gain.linearRampToValueAtTime(v, n + 0.05); g.gain.setValueAtTime(v, n + t * 0.55); g.gain.exponentialRampToValueAtTime(0.0008, n + t); lp.connect(g).connect(dest);
  for (const d of [0.994, 1, 1.007]) { const o = ac.createOscillator(); o.type = 'sawtooth'; o.frequency.value = f * d; o.connect(lp); o.start(n); o.stop(n + t + 0.03); }
}
/** Il tema di Vhaldris: cinque note, sempre le stesse, che tornano quando il re decide qualcosa. */
export function kingTheme(k = 1, at = 0) { const N: [number, number, number][] = [[0, 0, 0.42], [7, 0.4, 0.42], [6, 0.8, 0.2], [3, 1, 0.42], [-5, 1.4, 1.5]]; for (const [s, t, d] of N) { const f = 146.8 * Math.pow(2, s / 12); brass(f, d * 1.25, 0.12 * k, at + t); brass(f / 2, d * 1.25, 0.1 * k, at + t); } tone(73, 36, 1.8, 'sine', 0.34 * k, at + 1.4); }
/** Voci: ogni personaggio parla con un timbro suo, un mormorio di sillabe intonate. */
const VOX: Record<string, [number, OscillatorType, number]> = { re: [92, 'triangle', 2.4], coro: [220, 'sine', 3], 0: [208, 'triangle', 4], 1: [98, 'sawtooth', 5], 2: [56, 'sawtooth', 2], 3: [262, 'square', 7.5], 4: [147, 'sine', 3], 5: [330, 'triangle', 8.5], 6: [262, 'sine', 5], 7: [185, 'triangle', 3.4], 8: [82, 'square', 2.6], 9: [349, 'triangle', 8], 10: [44, 'sine', 1.8], 11: [130, 'triangle', 5] };
export function voice(who: string | number, len: number) { if (!ac || ac.state !== 'running') return; const [f, w, sp] = VOX[who] ?? VOX.coro, n = Math.min(26, Math.round(len / 3.2)), st = 1 / (sp + 5); for (let i = 0; i < n; i++) { if (i % 7 === 6) continue; const q = f * (1 + (Math.random() - 0.5) * 0.22 - (i / n) * 0.08); tone(q, q * 0.94, st * 0.9, w, w === 'sine' || w === 'triangle' ? 0.09 : 0.04, i * st, 0.012); } }
const last: Record<string, number> = {};
/** Una campana dell'enigma: fondamentale, quinta e un colpo secco. */
const bell = (f: number) => { tone(f, f, 0.9, 'triangle', 0.3); tone(f * 1.5, f * 1.5, 0.5, 'sine', 0.12); tone(f * 3, f * 3, 0.12, 'sine', 0.1); };
const S: Record<string, () => void> = {
  tap: () => tone(520, 760, 0.07, 'triangle', 0.25), back: () => tone(520, 340, 0.08, 'triangle', 0.22), deny: () => { tone(180, 140, 0.12, 'square', 0.14); tone(150, 120, 0.14, 'square', 0.12, 0.09); },
  buy: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.18, 'triangle', 0.22, i * 0.055)),
  jump: () => { tone(230, 520, 0.14, 'triangle', 0.22); noise(0.1, 0.07, 'highpass', 900, 2600); }, jump2: () => { tone(380, 860, 0.16, 'triangle', 0.2); noise(0.18, 0.1, 'bandpass', 900, 3200, 1.5); },
  land: () => { noise(0.1, 0.22, 'lowpass', 500, 120); }, dodge: () => { noise(0.22, 0.3, 'bandpass', 3000, 500, 0.9); tone(700, 200, 0.16, 'sine', 0.12); }, step: () => noise(0.045, 0.05, 'lowpass', 700, 200),
  gesto1: () => { noise(0.12, 0.2, 'bandpass', 700, 2600, 1.5); tone(210, 330, 0.12, 'triangle', 0.09); }, gesto2: () => { noise(0.12, 0.2, 'bandpass', 2600, 900, 1.5); tone(300, 210, 0.12, 'triangle', 0.09); }, gesto3: () => { noise(0.16, 0.24, 'bandpass', 500, 4200, 1.2); tone(150, 420, 0.13, 'sawtooth', 0.07); },
  colpo1: () => { noise(0.07, 0.42, 'lowpass', 2600, 500); tone(230, 90, 0.11, 'triangle', 0.3); }, colpo2: () => { noise(0.07, 0.42, 'lowpass', 3000, 600); tone(275, 105, 0.11, 'triangle', 0.3); }, colpo3: () => { noise(0.09, 0.46, 'lowpass', 3400, 500); tone(330, 95, 0.15, 'triangle', 0.33); },
  sole: () => { tone(96, 34, 0.5, 'sine', 0.6); noise(0.32, 0.42, 'lowpass', 1500, 120); tone(660, 220, 0.28, 'triangle', 0.09); }, disco: () => { noise(0.3, 0.26, 'bandpass', 900, 3000, 3); tone(190, 520, 0.24, 'sawtooth', 0.07); }, presa: () => { tone(420, 260, 0.08, 'triangle', 0.16); noise(0.04, 0.2, 'highpass', 2600, 2600); },
  swing: () => noise(0.13, 0.24, 'bandpass', 900 + Math.random() * 500, 3400, 1.3), swing3: () => { noise(0.2, 0.32, 'bandpass', 500, 2600, 1.1); tone(180, 80, 0.2, 'sawtooth', 0.1); },
  hit: () => { const k = 0.9 + Math.random() * 0.25; noise(0.03, 0.4, 'highpass', 3800, 2600); noise(0.1, 0.4, 'bandpass', 2100 * k, 420, 0.8); tone(230 * k, 62, 0.13, 'square', 0.2); tone(110 * k, 46, 0.14, 'sine', 0.32); }, crit: () => { noise(0.16, 0.5, 'bandpass', 3000, 300, 0.7); tone(300, 50, 0.24, 'square', 0.26); tone(1400, 700, 0.1, 'triangle', 0.14); },
  clang: () => { tone(1900, 1700, 0.24, 'square', 0.1); tone(2730, 2500, 0.32, 'triangle', 0.14); noise(0.05, 0.25, 'highpass', 4000, 3000); },
  hurt: () => { tone(330, 90, 0.26, 'sawtooth', 0.26); noise(0.16, 0.3, 'lowpass', 1200, 200); }, die: () => { tone(440, 40, 1.1, 'sawtooth', 0.25); noise(0.9, 0.3, 'lowpass', 1500, 80); }, kill: () => { noise(0.26, 0.4, 'lowpass', 2200, 160); tone(520, 60, 0.24, 'triangle', 0.26); },
  spark: () => { const f = [880, 988, 1175, 1319, 1568][(Math.random() * 5) | 0]; tone(f, f * 1.01, 0.13, 'sine', 0.13); tone(f * 2, f * 2, 0.07, 'sine', 0.05, 0.02); }, heart: () => [440, 554, 659].forEach((f, i) => tone(f, f, 0.22, 'sine', 0.2, i * 0.06)),
  frag: () => [659, 880, 1109, 1319, 1760].forEach((f, i) => tone(f, f, 0.4, 'triangle', 0.16, i * 0.07)), check: () => { [392, 523, 659, 784].forEach((f, i) => tone(f, f, 0.6, 'triangle', 0.16, i * 0.09)); noise(0.7, 0.08, 'highpass', 3000, 7000); },
  shoot: () => { tone(760, 260, 0.13, 'square', 0.09); noise(0.06, 0.1, 'highpass', 2000, 3000); }, bolt: () => { tone(300, 1100, 0.1, 'sawtooth', 0.12); tone(1300, 340, 0.28, 'triangle', 0.18, 0.05); },
  boom: () => { noise(0.6, 0.62, 'lowpass', 1900, 60); tone(130, 32, 0.5, 'sine', 0.55); }, slam: () => { noise(0.42, 0.55, 'lowpass', 900, 60); tone(95, 30, 0.45, 'sine', 0.6); }, tele: () => tone(620, 620, 0.09, 'square', 0.05), spring: () => tone(180, 900, 0.28, 'sine', 0.3), crush: () => { noise(0.25, 0.45, 'lowpass', 700, 80); tone(80, 40, 0.25, 'square', 0.25); },
  spezza: () => { noise(0.05, 0.6, 'highpass', 5000, 3000); for (let i = 0; i < 7; i++) tone(2400 + Math.random() * 2200, 1500, 0.3 + Math.random() * 0.4, 'triangle', 0.07, 0.02 + i * 0.035); noise(0.7, 0.5, 'lowpass', 1600, 60); tone(160, 34, 0.7, 'sine', 0.6); brass(98, 0.9, 0.16, 0.05); },
  brace: () => { tone(660, 990, 0.09, 'triangle', 0.1); tone(1320, 1480, 0.16, 'sine', 0.07, 0.05); }, segno: () => { tone(988, 988, 0.09, 'triangle', 0.13); tone(1480, 1480, 0.2, 'sine', 0.11, 0.08); }, allerta: () => { tone(330, 220, 0.16, 'sawtooth', 0.09); tone(165, 150, 0.18, 'square', 0.05); }, rotto: () => { S.clang(); tone(1480, 740, 0.35, 'triangle', 0.13); tone(110, 50, 0.3, 'sine', 0.3); },
  penombra: () => { tone(1760, 440, 0.4, 'sine', 0.16); tone(2640, 660, 0.45, 'sine', 0.08); noise(0.4, 0.2, 'bandpass', 5200, 700, 4); tone(90, 45, 0.35, 'sine', 0.35); }, riflesso: () => { S.crit(); tone(1980, 1960, 0.4, 'triangle', 0.13); tone(2970, 2940, 0.5, 'sine', 0.09, 0.03); },
  sentenza: () => { noise(0.22, 0.3, 'bandpass', 500, 6000, 2); for (const f of [73, 110, 147, 220]) brass(f, 1.1, 0.13, 0.22); S0(0.22); }, lama: () => { noise(0.3, 0.5, 'highpass', 7000, 1800, 1); tone(3200, 900, 0.3, 'triangle', 0.12); },
  corno: () => { brass(196, 0.34, 0.15); brass(294, 0.34, 0.12); brass(261, 0.7, 0.16, 0.3); brass(392, 0.7, 0.13, 0.3); }, respinto: () => { S.clang(); [784, 988, 1319].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.14, 0.05 + i * 0.05)); },
  serie: () => [659, 988].forEach((f, i) => tone(f, f, 0.22, 'triangle', 0.13, i * 0.05)), ronza: () => { tone(90, 260, 0.6, 'sawtooth', 0.12); noise(0.6, 0.12, 'bandpass', 400, 1500, 3); }, mortaio: () => { noise(0.14, 0.4, 'lowpass', 900, 160); tone(150, 60, 0.2, 'square', 0.2); }, scudo: () => { tone(620, 930, 0.18, 'sine', 0.12); tone(1240, 1860, 0.2, 'sine', 0.06); },
  egida: () => { [330, 494, 660].forEach((f) => tone(f, f * 1.02, 0.7, 'triangle', 0.14, 0, 0.03)); noise(0.3, 0.16, 'bandpass', 700, 1900, 3); }, tempesta: () => { for (let i = 0; i < 3; i++) { noise(0.3, 0.55, 'highpass', 5000, 500, 0.6, i * 0.12); tone(120, 34, 0.32, 'sawtooth', 0.28, i * 0.12); } }, titano: () => { S.slam(); tone(60, 28, 0.9, 'triangle', 0.55); noise(0.8, 0.3, 'bandpass', 220, 80, 2, 0.08); },
  prisma: () => { tone(220, 1320, 0.16, 'sawtooth', 0.12); tone(1320, 1280, 0.8, 'sawtooth', 0.08, 0.13); tone(1985, 1960, 0.8, 'square', 0.04, 0.13); tone(110, 110, 0.8, 'sawtooth', 0.12, 0.13); }, soglia: () => { tone(1300, 180, 0.2, 'sine', 0.22); tone(180, 1500, 0.24, 'sine', 0.22, 0.13); noise(0.35, 0.14, 'bandpass', 400, 5000, 4); }, nastro: () => { noise(0.15, 0.26, 'bandpass', 1500, 5000, 2.4); tone(480, 1500, 0.17, 'triangle', 0.18); },
  orbita: () => [523, 659, 784, 988, 1175].forEach((f, i) => tone(f, f * 1.005, 0.5, 'sine', 0.13, i * 0.06)), falcata: () => { for (let i = 0; i < 5; i++) noise(0.1, 0.28, 'bandpass', 2200 + i * 500, 5200, 2, i * 0.045); tone(980, 320, 0.3, 'triangle', 0.12); }, pistone: () => { noise(0.2, 0.2, 'highpass', 3000, 6000); tone(70, 34, 0.42, 'square', 0.45, 0.13); noise(0.35, 0.6, 'lowpass', 2600, 90, 1, 0.13); },
  ora: () => { for (let i = 0; i < 6; i++) tone(1500 - i * 190, 1400 - i * 190, 0.06, 'square', 0.1, i * (0.07 + i * 0.012)); tone(520, 110, 1.1, 'sine', 0.24); }, nova: () => { tone(42, 420, 0.62, 'sawtooth', 0.18); noise(0.62, 0.26, 'bandpass', 180, 3200, 3); noise(1.1, 0.75, 'lowpass', 3000, 40, 1, 0.62); tone(170, 24, 1.1, 'sine', 0.65, 0.62); }, corona: () => { [262, 330, 392, 523, 659].forEach((f, i) => tone(f, f * 1.5, 0.75, 'sawtooth', 0.09, i * 0.03)); S.boom(); }, totale: () => { [131, 196, 262, 330, 392, 523].forEach((f, i) => tone(f, f * 2, 1.5, 'sawtooth', 0.09, i * 0.05)); S.nova(); }, combo: () => [784, 1047, 1319, 1568].forEach((f, i) => tone(f, f, 0.32, 'square', 0.07, i * 0.045)),
  nota0: () => bell(392), nota1: () => bell(523), nota2: () => bell(659), nota3: () => bell(784),
  gate: () => { noise(0.5, 0.3, 'bandpass', 200, 600, 2); tone(110, 165, 0.5, 'sawtooth', 0.14); }, roar: () => { tone(120, 48, 1, 'sawtooth', 0.3); tone(127, 44, 1, 'square', 0.18); noise(0.9, 0.3, 'bandpass', 500, 160, 1.6); }, thunder: () => { noise(0.45, 0.55, 'highpass', 3500, 240, 0.5); tone(110, 30, 0.5, 'sawtooth', 0.32); }, paper: () => noise(0.12, 0.22, 'highpass', 3000, 7000), beam: () => { tone(880, 860, 0.5, 'sawtooth', 0.08); tone(110, 108, 0.5, 'square', 0.1); }, chime: () => [1175, 1568, 2093].forEach((f, i) => tone(f, f, 0.5, 'sine', 0.1, i * 0.05)),
  absorb: () => { tone(55, 880, 2.3, 'sawtooth', 0.12, 0, 0.6); noise(2.3, 0.18, 'bandpass', 200, 6000, 3); [262, 330, 392, 494, 587, 784].forEach((f, i) => tone(f, f, 1.7, 'triangle', 0.13, 2.25 + i * 0.045)); noise(1.1, 0.6, 'lowpass', 3000, 50, 1, 2.25); tone(98, 32, 1.1, 'sine', 0.55, 2.25); },
  win: () => [392, 523, 659, 784, 1047, 1319].forEach((f, i) => tone(f, f, 0.75, 'triangle', 0.16, i * 0.11)),
};
function S0(at: number) { noise(0.8, 0.7, 'lowpass', 2600, 50, 1, at); tone(140, 28, 0.9, 'sine', 0.7, at); }
export function sfx(n: string) { if (!ac || ac.state !== 'running') return; const t = ac.currentTime, gap = n === 'step' ? 0.09 : n === 'spark' ? 0.04 : 0.035; if (t - (last[n] ?? -1) < gap) return; last[n] = t; S[n]?.(); }
export function duck(v: number, t = 0.3) { if (ac) duckBus.gain.setTargetAtTime(v, ac.currentTime, t); }
export function vibrate(p: number | number[]) { if (save.settings.vibra) try { navigator.vibrate?.(p); } catch { /* non supportata */ } }

/* ───────── Musica ───────── */
interface Song { world: number; mood: 'menu' | 'level' | 'boss'; bpm: number; chords: number[]; motif: (number | null)[]; motifB: (number | null)[]; bass: number[]; arp: number[]; kick: number[]; snare: number[]; hat: number[] }
let song: Song | null = null, clock = 0, next = 0, stepN = 0, heat = 0;
/** Intensità: 0 esplorazione, 1 scontro, 2 ultima fase. Aggiunge strati invece di cambiare brano. */
export function setHeat(n: number) { heat = n; }
const PROG = [[0, 5, 3, 4], [0, 3, 5, 4], [0, 6, 5, 4], [0, 2, 3, 4], [0, 5, 2, 6], [0, 3, 0, 6]];
function compose(world: number, mood: Song['mood']): Song {
  const r = rng(world * 77 + 13), w = WORLDS[world], mk = () => { const m: (number | null)[] = []; let p = 4 + ((r() * 4) | 0); for (let i = 0; i < 16; i++) { if (i % 4 === 0 || r() < 0.4) { p += ((r() * 5) | 0) - 2; p = Math.max(2, Math.min(11, p)); m.push(p); } else m.push(null); } return m; };
  const pat = (d: number, base: number[]) => { const a = new Array(16).fill(0); base.forEach((b) => (a[b] = 1)); for (let i = 0; i < 16; i++) if (r() < d) a[i] = Math.max(a[i], 0.55); return a; };
  return { world, mood, bpm: w.bpm * (mood === 'boss' ? 1.12 : mood === 'menu' ? 0.72 : 1), chords: PROG[world % PROG.length], motif: mk(), motifB: mk(), bass: pat(0.2, [0, 3, 6, 8, 11, 14]), arp: Array.from({ length: 16 }, () => [0, 2, 4, 7][(r() * 4) | 0]), kick: pat(0.05, mood === 'boss' ? [0, 4, 8, 12, 14] : [0, 6, 8]), snare: pat(0.03, [4, 12]), hat: pat(0.3, [0, 2, 4, 6, 8, 10, 12, 14]) };
}
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
function note(w: number, deg: number, oct: number) { const d = WORLDS[w], o = Math.floor(deg / 7); return hz(d.root + 12 * (oct + o) + d.mode[((deg % 7) + 7) % 7]); }
function tick() {
  if (!ac || !song || ac.state !== 'running') return; const s = song, w = WORLDS[s.world], sp = 60 / (s.bpm * (s.mood === 'boss' && heat > 1 ? 1.07 : 1)) / 4; if (next < ac.currentTime - 0.2) next = ac.currentTime + 0.05;
  while (next < ac.currentTime + 0.14) {
    const at = next - ac.currentTime, i = stepN % 16, bar = (stepN / 16) | 0, ch = s.chords[bar % 4], sec = ((bar / 8) | 0) % 4, calm = s.mood === 'menu', full = s.mood === 'boss' || sec > 0 || heat > 0;
    if (i === 0) for (const k of [0, 2, 4]) { const f = note(s.world, ch + k, 1); tone(f, f, sp * 17, 'triangle', calm ? 0.07 : 0.045, at, 0.25, musicBus); tone(f * 1.004, f * 1.004, sp * 17, 'sawtooth', calm ? 0.018 : 0.012, at, 0.4, musicBus); }
    if (s.bass[i] && (!calm || i % 8 === 0)) { const f = note(s.world, ch, 0) / (i === 14 ? 0.5 : 1); tone(f, f, sp * 1.9, calm ? 'sine' : 'sawtooth', (calm ? 0.2 : 0.12) * s.bass[i], at, 0.005, musicBus); tone(f / 2, f / 2, sp * 1.9, 'sine', 0.2 * s.bass[i], at, 0.005, musicBus); }
    if (calm ? i % 2 === 0 : full || i % 2 === 0) { const f = note(s.world, ch + s.arp[i], 2); tone(f, f, sp * 1.5, w.wave === 'sawtooth' ? 'square' : w.wave, calm ? 0.05 : 0.034, at, 0.003, calm ? delay : musicBus); }
    const m = (bar % 4 === 3 ? s.motifB : s.motif)[i]; if (m !== null && (calm ? bar % 4 > 1 && i % 4 === 0 : full)) { const f = note(s.world, ch + m - 4, s.mood === 'boss' ? 3 : 2); tone(f, f, sp * 2.6, w.wave, s.mood === 'boss' ? 0.07 : 0.075, at, 0.008, musicBus); tone(f, f, sp * 2, 'sine', 0.05, at, 0.01, delay); }
    if (!calm && heat > 0) { // tamburi e ottoni entrano quando lo scontro si accende
      if (i % 16 === 0 || i === 10 || (heat > 1 && i === 6)) { tone(98, 48, 0.3, 'sine', 0.34, at, 0.003, musicBus); noise(0.12, 0.1, 'lowpass', 700, 180, 1, at, musicBus); }
      if (bar % 8 === 7 && i > 7) tone(210 - (i - 8) * 14, 90, 0.16, 'triangle', 0.2, at, 0.002, musicBus);
      if (heat > 1 && i % 8 === 0) { const f = note(s.world, ch + (i ? 4 : 0), 1); brass(f, sp * 6, 0.05, at, musicBus); } if (heat > 1 && i % 2) noise(0.025, 0.045, 'highpass', 9000, 9500, 1, at, musicBus);
    }
    if (!calm) { if (s.kick[i]) tone(150, 42, 0.17, 'sine', 0.5 * s.kick[i], at, 0.002, musicBus); if (s.snare[i]) { noise(0.13, 0.24 * s.snare[i], 'bandpass', 2100, 1100, 0.7, at, musicBus); tone(210, 140, 0.08, 'triangle', 0.16 * s.snare[i], at, 0.002, musicBus); } if (s.hat[i]) noise(0.035, 0.08 * s.hat[i], 'highpass', 8000, 9000, 1, at, musicBus); if (i === 0 && bar % 8 === 0) noise(0.9, 0.09, 'highpass', 5000, 8000, 1, at, musicBus); }
    next += sp; stepN++;
  }
}
function startClock() { if (!clock) clock = window.setInterval(tick, 40); if (ac) next = ac.currentTime + 0.08; }
export function playMusic(world: number, mood: Song['mood']) { if (song && song.world === world && song.mood === mood) return; song = compose(world, mood); stepN = 0; heat = 0; duck(1, 0.4); if (ac) startClock(); }
