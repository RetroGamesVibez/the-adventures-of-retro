const { chromium } = require('playwright'); const fs = require('fs');
const src = fs.readFileSync(__dirname + '/../trailer/trailer.js', 'utf8');
const i0 = src.indexOf('const HELPERS = `') + 17, HELPERS = src.slice(i0, src.indexOf('`;', i0));
const MODE = process.argv[2] || 'cand';            // cand: 3 candidate frames per shot; final: chosen frame, clean + overlay
const R = 'ArrowRight', D = 'ArrowDown', J = 'Space', X = 'KeyX';
const S = [
 { id: '01_loop',   setup: `lvl(1, 10300, {speed: 1000, ball: true})`, keys: t => [R], at: [0.25, 0.45, 0.65], head: 'LOOP-DE-LOOP!', sub: 'Curl into a ball and tear through loops at full speed' },
 { id: '02_save',   setup: `lvl(5, 6150, {speed: 450})`, keys: t => [R], at: [0.08, 0.18, 0.3], head: 'SAVE NOSTALGIA', sub: 'Collect vinyls, cassettes and golden cartridges' },
 { id: '03_boss',   setup: `bossShot(5, 'fight')`, each: 'bossAI(t, 1)', keys: t => [], at: [1.55, 1.7, 1.85], head: 'EPIC BOSS BATTLES', sub: 'Stomp giant retro tyrants down to size' },
 { id: '04_map',    setup: `mapShot()`, keys: t => [], at: [1.2, 2.0, 3.0], head: '3 WORLDS TO EXPLORE', sub: 'Unlock your path across a hand-painted world map', top: true },
 { id: '05_neon',   setup: `lvl(3, 1150, {speed: 800})`, keys: t => t > 0.3 && t < 0.5 ? [R, J] : [R], at: [0.45, 0.65, 0.9], head: '15 HAND-CRAFTED STAGES', sub: 'From Groove Hills to the Glitch Core' },
 { id: '06_beach',  setup: `lvl(6, 2350, {speed: 700})`, keys: t => t > 0.15 && t < 0.35 ? [R, J] : [R], at: [0.3, 0.45, 0.6], head: 'SUN, SAND & SPEED', sub: 'Race and leap along Boombox Beach' },
 { id: '07_star',   setup: `lvl(1, 11050, {star: true, speed: 500})`, keys: t => [R], at: [0.4, 0.8, 1.2], head: 'GO FULL 3D', sub: 'Grab a star and become unstoppable' },
 { id: '08_groove', setup: `lvl(1, 1250, {groove: true, speed: 200})`, keys: t => (Math.floor(t * 5) % 2 ? [R, X] : [R]), at: [0.5, 0.9, 1.3], head: 'THROW GROOVE DISCS', sub: 'Power up and spin vinyl at your enemies' },
 { id: '09_space',  setup: `lvl(13, 1950, {speed: 600})`, keys: t => t > 0.1 && t < 0.3 ? [R, J] : [R], at: [0.3, 0.5, 0.8], head: 'SKY-HIGH ADVENTURE', sub: 'Leap across the Synth Space Station' },
 { id: '10_frost',  setup: `lvl(4, 1850, {speed: 520})`, keys: t => t > 0.4 && t < 0.6 ? [R, J] : [R], at: [0.5, 0.75, 1.0], head: 'A RETRO LOVE LETTER', sub: 'Classic platforming, reimagined in HD' },
];
const OV = `
window.__overlay = (ctx) => {
  const o = window.__still; if (!o) return; const c = __cap, W = c.W, H = c.H;
  const g = o.top ? ctx.createLinearGradient(0, 0, 0, 300) : ctx.createLinearGradient(0, H - 300, 0, H);
  if (o.top) { g.addColorStop(0, 'rgba(18,6,31,.82)'); g.addColorStop(1, 'rgba(18,6,31,0)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, 300); }
  else { g.addColorStop(0, 'rgba(18,6,31,0)'); g.addColorStop(1, 'rgba(18,6,31,.85)'); ctx.fillStyle = g; ctx.fillRect(0, H - 300, W, 300); }
  const y = o.top ? 112 : H - 112;
  c.txt(o.head, 60, y, 86, { fill: '#ffe36a', stroke: '#1b0b2e', lw: 18, shadow: '#7a2a00' });
  c.txt(o.sub, 64, y + 62, 40, { fill: '#ffffff', stroke: '#1b0b2e', lw: 10 });
  ctx.save(); c.drawLogo(W - 200, o.top ? H - 110 : 100, 330); ctx.restore();
};`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/?capture'); await p.waitForFunction(() => window.__cap && window.__retro);
  await p.evaluate(HELPERS); await p.evaluate(OV);
  const pick = MODE === 'final' ? JSON.parse(fs.readFileSync(__dirname + '/pick.json')) : {};
  fs.mkdirSync(__dirname + '/out', { recursive: true });
  for (const s of (process.argv[3] ? S.filter(x => process.argv[3].split(',').includes(x.id)) : S)) {
    const times = MODE === 'final' ? [s.at[pick[s.id] ?? 1]] : s.at;
    for (const [ti, T] of times.entries()) for (const variant of MODE === 'final' ? ['clean', 'overlay'] : ['cand']) {
      await p.evaluate(`window.__still=null; window.__ov={}; window.__noHUD=${variant !== 'clean'}; setKeys([]); ${s.setup};`);
      for (let i = 0; i < 6; i++) await p.evaluate(() => __cap.step(1 / 60));
      const n = Math.round(T * 60);
      for (let f = 0; f <= n; f++) {
        const ov = f === n && variant === 'overlay' ? { head: s.head, sub: s.sub, top: !!s.top } : null;
        await p.evaluate(([keys, each, t, ov]) => { setKeys(keys); window.__still = ov; if (each) (new Function('t', each))(t); __cap.step(1 / 60); }, [s.keys(f / 60), s.each || null, f / 60, ov]);
      }
      const name = MODE === 'final' ? `${variant}/${s.id}.png` : `cand_${s.id}_${ti}.jpg`;
      fs.mkdirSync(__dirname + '/out/' + (MODE === 'final' ? variant : ''), { recursive: true });
      await p.screenshot({ path: __dirname + '/out/' + name, type: name.endsWith('png') ? 'png' : 'jpeg', quality: name.endsWith('png') ? undefined : 70 });
    }
    process.stdout.write(s.id + ' ');
  }
  console.log('\nerrors', errs.slice(0, 3)); await b.close();
})();
