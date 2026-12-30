import { noLens } from './core/tocco';
import './core/compat';
import Phaser from 'phaser';
import '@fontsource/grenze-gotisch/latin-600.css'; import '@fontsource/grenze-gotisch/latin-700.css';
import '@fontsource/alegreya-sans/latin-500.css'; import '@fontsource/alegreya-sans/latin-700.css'; import '@fontsource/alegreya-sans/latin-800.css'; import '@fontsource/alegreya-sans/latin-900.css';
import './ui/hud.css'; import './ui/menu.css';
import { bindKeyboard, input } from './core/input';
import { playMusic, unlockAudio } from './core/audio';
import { loadSave, save } from './core/save';
import { bus } from './core/bus';
import { dpr, Watch } from './core/quality';
import { awake, guardWeb } from './core/web';
import { GameScene } from './game/scene';
import { CineScene } from './game/cinema';
import { arenaWorld, fairPlay } from './game/arena';
import { Hud } from './ui/hud';
import { Screens } from './ui/screens';

class TitleScene extends GameScene {
  override create() { super.create({ stage: Math.min(35, save.unlocked) - (Math.min(35, save.unlocked) % 3), demo: true } as never); const h = this.hero; h.pose = 'king'; h.b.x = 880; h.m.facing = 1; this.bg.front(1.75); this.camInit = false; }
  override update(t: number, ms: number) { const p = this.scale.width < this.scale.height; this.zoomK = p ? 1.5 : 1.62; this.bg.sunX = p ? 0.56 : 0.8; this.bg.sunY = p ? 0.25 : 0.42; this.focus = p ? { x: this.hero.x + 20, y: this.hero.y + 118 } : { x: this.hero.x - 150, y: 466 }; this.bg.eclipse = 0.955 + Math.sin(t / 2600) * 0.03; super.update(t, ms); }
}
const avvio = (window as any).__avvio as { ok(): void; fail(why: unknown): void } | undefined;
async function boot() {
  const max = (p: Promise<unknown> | undefined, ms: number) => Promise.race([Promise.resolve(p).catch(() => {}), new Promise((r) => setTimeout(r, ms))]); // nessuna attesa può fermare l'avvio
  await Promise.all([loadSave(), max(document.fonts?.load('700 40px "Grenze Gotisch"'), 3000), max(document.fonts?.load('900 40px "Alegreya Sans"'), 3000)]);
  const box = document.getElementById('game')!, ui = document.getElementById('ui')!, size = () => ({ w: Math.max(200, box.clientWidth), h: Math.max(150, box.clientHeight) });
  const s0 = size(), game = new Phaser.Game({ type: Phaser.AUTO, parent: box, width: s0.w * dpr(), height: s0.h * dpr(), backgroundColor: '#160d22', scale: { mode: Phaser.Scale.NONE, zoom: 1 / dpr() }, audio: { noAudio: true }, banner: false, input: { keyboard: false, mouse: false, touch: false }, render: { antialias: true, powerPreference: 'high-performance', maxTextures: 8 }, fps: { smoothStep: true } });
  // Dietro un menu fermo non si disegna: l'ultima immagine resta sullo schermo e il telefono si riposa.
  let still = false, st = 0; const rest = (v: boolean) => { still = v; clearTimeout(st); if (v) st = window.setTimeout(() => { if (still) game.loop.sleep(); }, 140); else st = window.setTimeout(() => { if (!still && !game.loop.running) game.loop.wake(); }, 0); }, redraw = () => { if (still && !game.loop.running) { game.loop.wake(); rest(true); } };
  const fit = () => { const s = size(), d = dpr(); game.scale.setZoom(1 / d); if (Math.abs(game.scale.width - s.w * d) > 0.5 || Math.abs(game.scale.height - s.h * d) > 0.5) { game.scale.resize(s.w * d, s.h * d); redraw(); } }; let rt = 0; const later = () => { cancelAnimationFrame(rt); rt = requestAnimationFrame(fit); }; addEventListener('resize', later); visualViewport?.addEventListener('resize', later); addEventListener('orientationchange', () => setTimeout(fit, 250)); bus.on('quality', () => { fit(); redraw(); }); new ResizeObserver(later).observe(box);
  const watch = new Watch(); game.events.on('poststep', () => { const s = scene(); if (s?.ready && !s.demo && !s.paused && s.state !== 'dead') watch.frame(game.loop.rawDelta); });
  document.addEventListener('visibilitychange', () => { watch.reset(); if (!document.hidden) setTimeout(redraw, 60); });
  const TS = 'title'; let cur: string | null = null; const scene = () => (cur ? (game.scene.getScene(cur) as GameScene) : null);
  const swap = (k: string, d?: object) => { input.blocked = false; input.reset(); rest(false); watch.reset(); setTimeout(() => { for (const s of ['game', TS, 'cine']) if (game.scene.isActive(s) || game.scene.isPaused(s)) game.scene.stop(s); cur = k; game.scene.start(k, d); }, 0); }; // mai a metà di un fotogramma
  const host = {
    play(stage: number, resume = false, mode = '') { awake(true); fairPlay(false); const c = resume && save.current?.stage === stage ? save.current : null; swap('game', { stage, check: c?.check, frags: c?.frags, time: c?.time, st: c?.st, mode }); }, arena(seed: string) { awake(true); fairPlay(!!seed); swap('game', { stage: arenaWorld(seed) * 3 + 2, mode: 'arena', seed }); }, train(world: number) { awake(true); fairPlay(false); swap('game', { stage: world * 3 + 2, mode: 'arena', seed: '', train: true }); }, film(n: number) { swap('cine', { film: n }); }, title() { awake(false); fairPlay(false); swap(TS); playMusic(Math.floor(Math.min(35, save.unlocked) / 3), 'menu'); }, scene, pause(v: boolean) { const s = scene(); if (s) s.paused = v; rest(v); awake(!v); if (!v) { input.reset(); watch.reset(); } }, rest,
  };
  const hud = new Hud(ui, () => { if (scene()?.state === 'play') scr.pause(); }), scr: Screens = new Screens(ui, host, hud); scr.bindSettings(); hud.style();
  game.events.once('ready', () => { game.scene.add('game', GameScene, false); const t = new TitleScene(); (t as any).sys.settings.key = TS; game.scene.add(TS, t, false); const f = new CineScene(); (f as any).sys.settings.key = 'cine'; game.scene.add('cine', f, false); host.title(); scr.show('title'); avvio?.ok(); const b = document.getElementById('boot')!; setTimeout(() => { b.style.opacity = '0'; setTimeout(() => b.remove(), 500); }, 120); });
  guardWeb(game.canvas); noLens(); bindKeyboard(() => { unlockAudio(); bus.emit('key'); }); for (const e of ['pointerdown', 'pointerup', 'touchend']) addEventListener(e, unlockAudio, true); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('gesturestart', (e) => e.preventDefault()); addEventListener('touchmove', (e) => { if (!(e.target as HTMLElement).closest?.('.scr')) e.preventDefault(); }, { passive: false });
  if (import.meta.env.DEV || location.hash === '#prova') Object.assign(window, { __g: { game, host, scr, hud, scene, get save() { return save; }, input, bus } });
  if ('serviceWorker' in navigator && import.meta.env.PROD && import.meta.env.MODE !== 'single' && location.protocol.startsWith('http') && location.hostname !== 'appassets.androidplatform.net') navigator.serviceWorker.register('./sw.js').catch(() => {});
}
boot().catch((e) => { console.error(e); avvio?.fail(e?.message || e); });
