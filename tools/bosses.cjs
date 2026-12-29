// Bot che affronta ogni custode simulando il gioco vero senza disegnare: node tools/bosses.cjs [mondi] [prove]
const { open } = require('./lib.cjs'); const ws = (process.argv[2] || '0,1,2,3,4,5,6,7,8,9,10,11').split(',').map(Number), N = +(process.argv[3] || 3), diff = +(process.argv[4] || 1);
(async () => { const { b, p, errs } = await open(); 
  for (const w of ws) { const r = await p.evaluate(async ([w, N, diff]) => {
    const { host, scr, save, input, game, scene } = __g, ids = ['egida','tempesta','titano','prisma','soglia','nastro','orbita','falcata','pistone','ora','nova','totale'], out = []; save.settings.diff = diff; save.settings.hints = false;
    for (let n = 0; n < N; n++) {
      save.powers = ids.slice(0, w); save.loadout = [0, 1, 2, 3].map((i) => ids[w - 1 - i] ?? null); save.unlocked = 35; save.ups = w > 2 ? { vita: Math.min(3, w >> 1), forza: Math.min(3, w >> 1) } : {}; scr.show(null); host.play(w * 3 + 2); await new Promise((r) => setTimeout(r, 60)); const s = scene(); while (!s.ready || s.stage !== w * 3 + 2) await new Promise((r) => setTimeout(r, 20)); game.loop.sleep(); s.skip = false; save.settings.auto = true;
      let t = 0, dead = 0, hits0 = 0; const dt = 1000 / 60; let fight = 0, prevHp = s.hero.hp, taken = 0; const h = s.hero, B0 = s.boss; let sent = 0; __g.bus.on('broken', (v) => v && sent++); h.die = function () { dead++; this.hp = this.maxHp; }; const src = {}; const oh = h.hurt.bind(h); h.hurt = (d, a, q) => { const r = oh(d, a, q); if (r) { taken += d; hits0++; } return r; };
      let think = 0, dirn = 0; while (t < 260 && !s.boss.defeated && s.state !== 'done') { t += dt / 1000; if (s.state === 'play') { fight += dt / 1000; think -= dt / 1000; const B = s.boss, dx = B.x - h.x, ad = Math.abs(dx);
          if (think <= 0) { think = 0.16; input.reset(); // riflessi umani
            const threat = s.shots.some((q) => !q.hero && Math.hypot(q.x - h.x, q.y - h.y + 40) < 130) || s.zones.some((z) => !z.o.hero && Math.abs(z.x - h.x) < 90 && Math.abs(z.y - h.y) < 240);
            if (threat && Math.random() < 0.55) { if (Math.random() < 0.5) input.down('dodge', 'b'); else input.down('jump', 'b'); input.down(Math.random() < 0.5 ? 'left' : 'right', 'b'); }
            else { if (ad > 70) input.down(dx > 0 ? 'right' : 'left', 'b'); if (ad < 130) { if (Math.sign(dx) !== h.facing) input.down(dx > 0 ? 'right' : 'left', 'b'); input.down('attack', 'b'); } if (B.y < h.y - 110 && ad < 200 && Math.random() < 0.5) input.down('jump', 'b'); if (Math.random() < 0.12) input.down('p' + ((Math.random() * 4) | 0), 'b'); if (h.crown >= 1) input.down('crown', 'b'); } } }
        s.update(t * 1000, dt); if (t % 5 < 0.017) await 0; }
      const st = s.boss.defeated ? 'cut' : s.state; let ct = 0; while (s.state !== 'done' && ct < 30) { s.skip = ct > 9; ct += dt / 1000; s.update(t, dt); } out.push(`${st === 'cut' ? 'vinto' : 'TEMPO'} ${fight.toFixed(0)}s colpi ${hits0} danni ${taken} ko ${dead} crolli ${sent} serie ${h.serieMax} accorsi ${2 - s.allies.length} assorb ${ct.toFixed(1)}s pot ${save.powers.includes(ids[w])}`); game.loop.wake(); input.reset(); }
    return out; }, [w, N, diff]); console.log(w + 1, r.join(' | ')); }
  console.log(errs.slice(0, 6)); await b.close(); })().catch((e) => { console.log('FALLITO', e.message.slice(0, 600)); process.exit(1); });
