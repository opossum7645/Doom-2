// Potenziamento: limite per statistica legato alle anime, prezzo unico, ridistribuzione esatta: node tools/potenziamento.cjs
const { open } = require('./lib.cjs'); let bad = 0; const ok = (n, v, x = '') => { if (!v) bad++; console.log((v ? 'ok   ' : 'NO   ') + n + (x ? '  ' + x : '')); };
(async () => { const { b, p, errs } = await open(); const E = (f) => p.evaluate(f); const tap = async (s) => { await p.tap(s); await p.waitForTimeout(120); };
  await E(() => { const s = __g.save; s.seenIntro = s.chosen = true; s.powers = []; s.unlocked = 2; s.ups = {}; s.sparks = 5000; __g.scr.tab = 0; __g.scr.show('ups'); }); await p.waitForTimeout(300);
  for (let i = 0; i < 3; i++) await tap('#s-ups [data-buy="forza"]');
  ok('tre punti con nessuna anima', await E(() => __g.save.ups.forza === 3), String(await E(() => __g.save.ups.forza)));
  ok('il quarto è bloccato e lo dice', await E(() => { const q = document.querySelector('#s-ups [data-buy="forza"]'); return q.disabled && /limite/.test(q.getAttribute('aria-label')); }));
  const spent = await E(() => 5000 - __g.save.sparks); ok('prezzo unico che sale col livello', spent === 45 + 50 + 60, String(spent));
  await E(() => { __g.save.powers = ['egida']; __g.scr.render('ups'); }); ok('un’anima alza il limite', await E(() => !document.querySelector('#s-ups [data-buy="forza"]').disabled));
  ok('il limite è scritto nel pannello', await E(() => /Limite 4 punti/.test(document.querySelector('#s-ups .cap').textContent)));
  ok('valore attuale e prossimo', await E(() => /\+18%.*\+24%/.test(document.querySelector('#s-ups [data-buy="forza"]').closest('.stat').querySelector('.val').textContent)));
  await tap('#s-ups [data-a="respec"]'); ok('ridistribuire chiede conferma', await E(() => __g.save.ups.forza === 3 && /confermi/.test(document.querySelector('#s-ups [data-a="respec"]').textContent)));
  await tap('#s-ups [data-a="respec"]'); ok('ridistribuire rende tutte le scintille', await E(() => __g.save.sparks === 5000 && !__g.save.ups.forza), String(await E(() => __g.save.sparks)));
  ok('nessun errore ' + errs.slice(0, 1), !errs.length); await b.close(); process.exit(bad ? 1 : 0); })().catch((e) => { console.log('FALLITO', e.message.slice(0, 400)); process.exit(1); });
