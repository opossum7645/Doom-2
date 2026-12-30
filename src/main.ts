import { noLens } from './core/tocco';
import './core/compat';
import Phaser from 'phaser';
import '@fontsource/grenze-gotisch/latin-600.css'; import '@fontsource/grenze-gotisch/latin-700.css';
import '@fontsource/alegreya-sans/latin-500.css'; import '@fontsource/alegreya-sans/latin-700.css'; import '@fontsource/alegreya-sans/latin-800.css'; import '@fontsource/alegreya-sans/latin-900.css';
import './ui/style.css';
import { bindKeyboard, input } from './core/input';
import { playMusic, unlockAudio } from './core/audio';
import { loadSave, save } from './core/save';
import { bus } from './core/bus';
import { GameScene } from './game/scene';
import { CineScene } from './game/cinema';
import { arenaWorld, fairPlay } from './game/arena';
import { Hud } from './ui/hud';
import { Screens } from './ui/screens';

class TitleScene extends GameScene {
  override create() { super.create({ stage: Math.min(35, save.unlocked) - (Math.min(35, save.unlocked) % 3), demo: true } as never); const h = this.hero; h.pose = 'king'; h.b.x = 880; h.m.facing = 1; this.bg.front(1.75); this.camInit = false; }
  override update(t: number, ms: number) { const p = this.scale.width < this.scale.height; this.zoomK = p ? 1.5 : 1.62; this.bg.sunX = p ? 0.56 : 0.8; this.bg.sunY = p ? 0.25 : 0.42; this.focus = p ? { x: this.hero.x + 20, y: this.hero.y + 118 } : { x: this.hero.x - 150, y: 466 }; this.bg.eclipse = 0.955 + Math.sin(t / 2600) * 0.03; super.update(t, ms); }
}
const dpr = () => Math.min(devicePixelRatio || 1, { alta: 2, media: 1.5, bassa: 1 }[save.settings.quality]);
const avvio = (window as any).__avvio as { ok(): void; fail(why: unknown): void } | undefined;
async function boot() {
  const max = (p: Promise<unknown> | undefined, ms: number) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, ms))]); // nessuna attesa può fermare l'avvio
  await Promise.all([loadSave(), max(document.fonts?.load('700 40px "Grenze Gotisch"'), 3000), max(document.fonts?.load('900 40px "Alegreya Sans"'), 3000)]);
  const box = document.getElementById('game')!, ui = document.getElementById('ui')!, size = () => ({ w: Math.max(200, box.clientWidth), h: Math.max(150, box.clientHeight) });
  const s0 = size(), game = new Phaser.Game({ type: Phaser.AUTO, parent: box, width: s0.w * dpr(), height: s0.h * dpr(), backgroundColor: '#160d22', scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr() }, audio: { noAudio: true }, banner: false, input: { keyboard: false, mouse: false, touch: false }, render: { antialias: true, powerPreference: 'high-performance', maxTextures: 8 }, fps: { smoothStep: true } });
  const fit = () => { const s = size(), d = dpr(); game.scale.setZoom(1 / d); game.scale.resize(s.w * d, s.h * d); }; let rt = 0; const later = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(fit); }; addEventListener('resize', later); addEventListener('orientationchange', () => setTimeout(fit, 250)); bus.on('quality', fit); new ResizeObserver(later).observe(box);
  const TS = 'title'; let cur: string | null = null; const scene = () => (cur ? (game.scene.getScene(cur) as GameScene) : null);
  const swap = (k: string, d?: object) => { input.blocked = false; input.reset(); setTimeout(() => { for (const s of ['game', TS, 'cine']) if (game.scene.isActive(s) || game.scene.isPaused(s)) game.scene.stop(s); cur = k; game.scene.start(k, d); }, 0); }; // mai a metà di un fotogramma
  const host = {
    play(stage: number, resume = false, mode = '') { fairPlay(false); const c = resume && save.current?.stage === stage ? save.current : null; swap('game', { stage, check: c?.check, frags: c?.frags, time: c?.time, st: c?.st, mode }); }, arena(seed: string) { fairPlay(!!seed); swap('game', { stage: arenaWorld(seed) * 3 + 2, mode: 'arena', seed }); }, film(n: number) { swap('cine', { film: n }); }, title() { fairPlay(false); swap(TS); playMusic(Math.floor(Math.min(35, save.unlocked) / 3), 'menu'); }, scene, pause(v: boolean) { const s = scene(); if (s) s.paused = v; if (!v) input.reset(); },
  };
  const hud = new Hud(ui, () => { if (scene()?.state === 'play') scr.pause(); }), scr: Screens = new Screens(ui, host, hud); scr.bindSettings(); hud.style();
  game.events.once('ready', () => { game.scene.add('game', GameScene, false); const t = new TitleScene(); (t as any).sys.settings.key = TS; game.scene.add(TS, t, false); const f = new CineScene(); (f as any).sys.settings.key = 'cine'; game.scene.add('cine', f, false); host.title(); scr.show('title'); avvio?.ok(); const b = document.getElementById('boot')!; setTimeout(() => { b.style.opacity = '0'; setTimeout(() => b.remove(), 500); }, 120); });
  noLens(); bindKeyboard(() => { unlockAudio(); bus.emit('key'); }); addEventListener('pointerdown', unlockAudio, true); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('gesturestart', (e) => e.preventDefault()); addEventListener('touchmove', (e) => { if (!(e.target as HTMLElement).closest?.('.scr')) e.preventDefault(); }, { passive: false });
  if (import.meta.env.DEV || location.hash === '#prova') Object.assign(window, { __g: { game, host, scr, hud, scene, get save() { return save; }, input, bus } });
  if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.MODE !== 'single' && location.protocol.startsWith('http') && location.hostname !== 'appassets.androidplatform.net') navigator.serviceWorker.register('./sw.js').catch(() => {});
}
boot().catch((e) => { console.error(e); avvio?.fail(e?.message || e); });
