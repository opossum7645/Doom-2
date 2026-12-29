const { chromium } = require('playwright'); require('fs').mkdirSync('.shots', { recursive: true });
exports.open = async (o = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const c = await b.newContext({ viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true, deviceScaleFactor: 1, ...o }); const p = await c.newPage(); const errs = [];
  p.on('pageerror', (e) => errs.push('ERR ' + e.message + '\n' + (e.stack || '').split('\n').slice(1, 5).join('\n'))); p.on('console', (m) => { if (m.type() === 'error') errs.push('CON ' + m.text()); });
  await p.goto(o.url || process.env.GIOCO || 'http://127.0.0.1:5199/'); await p.waitForFunction(() => window.__g && window.__g.scene() && window.__g.scene().hero, null, { timeout: 60000 }).catch((e) => errs.push('BOOT ' + e.message)); await p.waitForTimeout(900);
  return { b, c, p, errs, shot: (n) => p.screenshot({ path: `.shots/${n}.png` }) };
};
