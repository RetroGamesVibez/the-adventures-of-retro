// Trailer recorder: drives the game frame-by-frame in ?capture mode, pipes JPEG frames to ffmpeg,
// logs sound effects, then renders music+fx offline and muxes everything.
const { chromium } = require('playwright');
const { spawn } = require('child_process');
const fs = require('fs');
const MODE = process.argv[2] || 'preview';           // preview | full
const ONLY = process.argv[3] ? process.argv[3].split(',') : null;
const FPS = 60, OUT = __dirname;

const TB = 60 / 132 * 4, BB = 60 / 170 * 4;           // bar length: title theme, boss theme
const R = 'ArrowRight', Lf = 'ArrowLeft', D = 'ArrowDown', J = 'Space', X = 'KeyX';

// ---- shots (in edit order). dur in seconds. setup/each run in the page. ----
const S = [];
const shot = o => S.push(o);
// common page helpers are installed by HELPERS below: lvl(n,x,opt), tp(x,opt)
shot({ id: 'hook', dur: 2 * TB, sec: 'title', setup: `lvl(1, 2350, {speed: 980, ball: true})`, keys: t => [R],
       cap: null, flash: false });
shot({ id: 'logo', dur: 2 * TB, sec: 'title', setup: `lvl(1, 600)`, keys: () => [], card: 'logo', flash: true });
shot({ id: 'premise1', dur: 2 * TB, sec: 'title', setup: `lvl(2, 7950, {speed: 500})`, keys: t => t > 0.25 && t < 0.4 ? [R, J] : [R], cap: ['NOSTALGIA IS FADING…'], flash: true });
shot({ id: 'premise2', dur: 2 * TB, sec: 'title', setup: `lvl(5, 6150, {speed: 450})`, keys: t => [R], cap: ["…RETRO'S BRINGING IT BACK!"] });
shot({ id: 'tour1', dur: TB, sec: 'title', setup: `lvl(1, 1300, {speed: 520})`, keys: t => [R], cap: ['15 STAGES', 'Groove Hills'], flash: true });
shot({ id: 'tour2', dur: TB, sec: 'title', setup: `lvl(6, 2350, {speed: 700})`, keys: t => [R], cap: ['3 WORLDS', 'Boombox Beach'] });
shot({ id: 'tour3', dur: TB, sec: 'title', setup: `lvl(4, 1850, {speed: 520})`, keys: t => [R], cap: [null, 'Frosty Peaks'] });
shot({ id: 'tour4', dur: TB, sec: 'title', setup: `lvl(3, 1150, {speed: 800})`, keys: t => [R], cap: [null, 'Neon Arcade'] });
shot({ id: 'tour5', dur: TB, sec: 'title', setup: `lvl(11, 1200, {speed: 520})`, keys: t => [R], cap: [null, 'VHS Haunt'] });
shot({ id: 'tour6', dur: TB, sec: 'title', setup: `lvl(13, 1950, {speed: 600})`, keys: t => t > 0.1 && t < 0.3 ? [R, J] : [R], cap: [null, 'Synth Space Station'] });
shot({ id: 'tour7', dur: TB, sec: 'title', setup: `lvl(8, 1400, {speed: 520})`, keys: t => [R], cap: [null, 'Jukebox Jungle'] });
shot({ id: 'tour8', dur: TB, sec: 'title', setup: `lvl(15, 1300, {speed: 560})`, keys: t => [R], cap: [null, 'Glitch Core'] });
shot({ id: 'dash', dur: TB, sec: 'title', setup: `lvl(7, 7650)`, keys: t => t < 0.75 ? (Math.floor(t * 12) % 2 ? [D, J] : [D]) : [R], cap: ['SPIN DASH!'], flash: true });
shot({ id: 'spring', dur: TB, sec: 'title', setup: `lvl(2, 11250, {speed: 420})`, keys: t => [R], cap: ['BOUNCE!'] });
shot({ id: 'loop', dur: TB, sec: 'title', setup: `lvl(1, 10300, {speed: 1000, ball: true})`, keys: t => [R], cap: ['LOOP-DE-LOOP!'] });
shot({ id: 'groove', dur: TB, sec: 'title', setup: `lvl(1, 1250, {groove: true, speed: 200})`, keys: t => (Math.floor(t * 5) % 2 ? [R, X] : [R]), cap: ['THROW GROOVE DISCS!'] });
shot({ id: 'star', dur: TB, sec: 'title', setup: `lvl(1, 11050, {star: true, speed: 500})`, keys: t => [R], cap: ['3D MODE!'] });
shot({ id: 'map', dur: 2 * TB, sec: 'title', setup: `mapShot()`, keys: () => [], cap: ['EXPLORE THE WORLD MAP'], capTop: true, flash: true });
// boss section (boss theme)
shot({ id: 'warn', dur: 2 * BB, sec: 'boss', setup: `bossShot(15, 'intro')`, keys: t => [], each: `bossAI(t, 0)`, cap: null, flash: true });
shot({ id: 'boss15', dur: 2 * BB, sec: 'boss', setup: `bossShot(10, 'fight')`, keys: t => [], each: `bossAI(t, 1)`, cap: ['BOSS BATTLES!'] });
shot({ id: 'boss5', dur: 2 * BB, sec: 'boss', setup: `bossShot(5, 'fight')`, keys: t => [], each: `bossAI(t, 1)`, cap: null });
shot({ id: 'bossKO', dur: 2 * BB, sec: 'boss', setup: `bossShot(15, 'ko')`, keys: t => [], each: `bossAI(t, 2)`, cap: ['SAVE NOSTALGIA!'] });
// end card
shot({ id: 'end', dur: 7.5, sec: 'end', setup: `endShot()`, keys: () => [], card: 'end', flash: true });

const HELPERS = `
window.__god = true; window.__noHUD = true;
const R_ = () => __retro, C_ = () => __cap;
window.lvl = (n, x, o = {}) => {
  const R = R_(); C_().reset(); R.newGame(n); R.startLevel(n); R.setState('play');
  tp(x, o);
  if (o.groove) C_().giveGroove(); if (o.star) C_().giveStar();
};
window.tp = (x, o = {}) => {
  const R = R_(), P = R.P, L = R.L, cam = C_().cam;
  P.x = x; P.y = L.gy(x); P.ground = true; P.vy = 0; P.gs = P.vx = o.speed || 0; P.dir = 1; P.inv = 0;
  if (o.ball) { P.ball = true; P.rolling = true; }
  cam.look = 0; cam.x = Math.max(0, Math.min(L.width - C_().W, P.x - C_().W * 0.42)); cam.y = Math.max(L.camTop, Math.min(L.camBottom - C_().H, P.y - C_().H * 0.64));
};
window.mapShot = () => {
  const R = R_(); C_().reset(); C_().save.unlocked = 4; R.newGame(1); R.openMap(3, true);
};
window.bossShot = (n, mode) => {
  const R = R_(); C_().reset(); R.newGame(n); R.startLevel(n); R.setState('play');
  const L = R.L, B = L.boss;
  if (mode === 'intro') { tp(B.trigger - 160); }
  else { tp(B.trigger + 40); B.state = 'walk'; B.y = 600; B.t = 0; B.hpMax = B.hp; if (mode === 'ko') B.hp = 1; }
  window.__bt = -1; window.__jmp = null;
};
// boss choreography: Retro dodges and stomps. phase 0 = intro (walk in), 1 = fight, 2 = KO
window.bossAI = (t, ph) => {
  const R = R_(), P = R.P, B = R.L.boss; if (!B) return;
  if (ph === 0) { if (t < 0.9) { P.gs = 380; } else if (P.ground) P.gs *= 0.8; return; }
  if (B.state === 'dying' || B.state === 'dead') { if (P.ground) P.gs *= 0.85; return; }
  // every 1.4s leap onto the boss's head
  const k = Math.floor((t + 0.3) / 1.25);
  const J = window.__jmp;
  if (k !== window.__bt && P.ground && B.state === 'walk' && !J) { window.__bt = k; P.ground = false; P.loop = null; P.vy = -1250; P.jumping = true; P.dir = Math.sign(B.x - P.x) || 1; window.__jmp = { x0: P.x, t0: t, down: false }; }
  if (J) {
    if (P.vy > 0) J.down = true;
    if (J.down && P.vy < 0 || P.ground && t - J.t0 > 0.2) { window.__jmp = null; }   // bounced off / landed: release
    else { const u = Math.min(1, (t - J.t0) / 0.6), e = u * u * (3 - 2 * u); P.x = J.x0 + (B.x - J.x0) * e; P.vx = P.gs = 0; if (!J.down) setKeys(['Space']); }
  }
};
window.endShot = () => {
  const R = R_(); C_().reset(); R.newGame(1); R.startLevel(1); R.setState('play');
  const L = R.L; tp(L.goal.x - 240, { speed: 360 });
};
// ---- overlay: captions, flashes, cards ----
window.__ov = {};
const ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
window.__overlay = (ctx) => {
  const o = window.__ov, c = C_(), W = c.W, H = c.H, t = o.t || 0;
  if (o.card === 'logo') {
    ctx.fillStyle = '#12061f'; ctx.fillRect(0, 0, W, H);
    const im = c.IMG.title_bg, s = Math.max(W / im.width, H / im.height) * (1.12 - t * 0.02); ctx.globalAlpha = 0.85;
    ctx.drawImage(im, (W - im.width * s) / 2, (H - im.height * s) / 2, im.width * s, im.height * s); ctx.globalAlpha = 1;
    const g = ctx.createRadialGradient(W / 2, H / 2, 100, W / 2, H / 2, W * 0.7); g.addColorStop(0, 'rgba(18,6,31,0)'); g.addColorStop(1, 'rgba(18,6,31,.75)'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    const k = ease(t / 0.35), sc = 1.6 - 0.6 * k + Math.max(0, Math.sin(t * 3)) * 0;
    ctx.save(); ctx.translate(W / 2, H * 0.5); ctx.scale(sc, sc); ctx.translate(-W / 2, -H * 0.5); ctx.globalAlpha = k; c.drawLogo(W / 2, H * 0.5, W * 0.78); ctx.restore(); ctx.globalAlpha = 1;
  }
  if (o.card === 'end') {
    const k = ease((t - 2.2) / 0.6);
    if (k > 0) {
      ctx.fillStyle = 'rgba(18,6,31,' + (0.72 * k) + ')'; ctx.fillRect(0, 0, W, H);
      ctx.save(); ctx.globalAlpha = k; c.drawLogo(W / 2, window.__noSteam ? H * 0.48 : H * 0.42, W * 0.62 * (0.9 + 0.1 * k)); ctx.restore();
      const k2 = ease((t - 3.2) / 0.5);
      if (k2 > 0 && !window.__noSteam) {
        ctx.globalAlpha = k2; const y = H * 0.83 + (1 - k2) * 30, bw = 560, bh = 84;
        ctx.fillStyle = '#1b0b2e'; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2 + 6, y - bh / 2 + 8, bw, bh, 20); ctx.fill();
        const gr = ctx.createLinearGradient(0, y - bh / 2, 0, y + bh / 2); gr.addColorStop(0, '#ff6a9a'); gr.addColorStop(1, '#d0174f');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(W / 2 - bw / 2, y - bh / 2, bw, bh, 20); ctx.fill();
        ctx.lineWidth = 5; ctx.strokeStyle = '#1b0b2e'; ctx.stroke();
        c.txt('WISHLIST NOW ON STEAM', W / 2, y + 17, 46, { align: 'center', stroke: '#5a0a24', lw: 9 });
        ctx.globalAlpha = 1;
      }
    }
  }
  if (o.cap) {
    const [big, small] = o.cap, k = ease(t / 0.22), x = 70 - (1 - k) * 60;
    ctx.globalAlpha = k;
    const top = o.capTop, by = top ? 120 : H - (small ? 108 : 70);
    if (big) c.txt(big, x, by, 74, { fill: '#ffe36a', stroke: '#1b0b2e', lw: 16, shadow: '#7a2a00' });
    if (small) c.txt(small, x + 4, top ? by + 58 : H - 52, 40, { fill: '#ffffff', stroke: '#1b0b2e', lw: 10 });
    ctx.globalAlpha = 1;
  }
  if (o.flash && t < 0.14) { ctx.fillStyle = 'rgba(255,255,255,' + (0.6 * (1 - t / 0.14)) + ')'; ctx.fillRect(0, 0, W, H); }
  // letterbox-free vignette for a cinematic finish
};
// sound log
window.__fx = []; window.__rec = false; window.__vt = 0;
const _fx = Sound.fx; Sound.fx = function (n) { if (window.__rec) window.__fx.push({ name: n, t: window.__vt }); };
Sound.play = function () {}; Sound.stop = function () {};
window.__keys = new Set();
window.setKeys = arr => { const want = new Set(arr);
  for (const k of window.__keys) if (!want.has(k)) dispatchEvent(new KeyboardEvent('keyup', { code: k }));
  for (const k of want) if (!window.__keys.has(k)) dispatchEvent(new KeyboardEvent('keydown', { code: k }));
  window.__keys = want; };
`;

(async () => {
  const b = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://localhost:8765/?capture'); await p.waitForFunction(() => window.__cap && window.__retro, null, { timeout: 30000 });
  await p.evaluate(HELPERS);
  if (process.env.NOSTEAM) await p.evaluate(() => { window.__noSteam = true; });
  const shots = ONLY ? S.filter(s => ONLY.includes(s.id)) : S;
  let ff = null, vt = 0;
  if (MODE === 'full' || MODE === 'video') ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', '-r', String(FPS), OUT + (MODE === 'video' ? '/video_part.mp4' : '/video.mp4')], { stdio: ['pipe', 'inherit', 'inherit'] });
  const timeline = [];
  for (const s of shots) {
    await p.evaluate(`window.__rec=false; window.__ov={}; setKeys([]); ${s.setup};`);
    for (let i = 0; i < 6; i++) await p.evaluate(() => __cap.step(1 / 60));  // let camera settle
    const n = Math.round(s.dur * FPS); timeline.push({ id: s.id, sec: s.sec, t0: vt, t1: vt + n / FPS });
    const picks = MODE === 'preview' ? new Set([0, Math.floor(n / 2), n - 1]) : null;
    for (let f = 0; f < n; f++) {
      const t = f / FPS;
      await p.evaluate(([keys, ov, each, t, vt]) => {
        window.__rec = true; window.__vt = vt; setKeys(keys); window.__ov = ov;
        if (each) (new Function('t', each))(t);
        __cap.step(1 / 60);
      }, [s.keys(t), { t, cap: s.cap || null, capTop: !!s.capTop, card: s.card || null, flash: !!s.flash }, s.each ? s.each.replace(/\bt\b/, 't') : null, t, vt]);
      if (!picks || picks.has(f)) {
        const buf = await p.screenshot({ type: 'jpeg', quality: MODE === 'full' ? 93 : 70 });
        if (ff) { if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); }
        else fs.writeFileSync(`${OUT}/pv_${s.id}_${f === 0 ? 'a' : f === n - 1 ? 'c' : 'b'}.jpg`, buf);
      }
      vt += 1 / FPS;
    }
    process.stdout.write(s.id + ' ');
  }
  console.log('\nerrors:', errs.slice(0, 5));
  if (!ONLY) fs.writeFileSync(OUT + '/timeline.json', JSON.stringify(timeline, null, 1));
  if (ff && MODE === 'video') { ff.stdin.end(); await new Promise(r => ff.on('close', r)); }
  else if (ff) {
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
    // ---- audio ----
    const fx = await p.evaluate(() => window.__fx);
    const secT = timeline.filter(x => x.sec === 'title'), secB = timeline.filter(x => x.sec === 'boss'), secE = timeline.filter(x => x.sec === 'end');
    const total = vt;
    const segs = [
      { song: 'title', t0: 0, t1: secT[secT.length - 1].t1 },
      { song: 'boss', t0: secB[0].t0, t1: secB[secB.length - 1].t1 },
      { song: 'clear', t0: secE[0].t0, t1: Math.min(total, secE[0].t0 + 6.2) },
      { song: 'title', t0: secE[0].t0 + 6.0, t1: total, fadeOut: 1.2, fromStep: 0 }
    ];
    const ch = await p.evaluate(async ([d, segs, fx]) => {
      const [l, r] = await Sound.renderMix(d, segs, fx);
      const n = l.length, o = new Int16Array(n * 2);
      for (let i = 0; i < n; i++) { o[i * 2] = Math.max(-1, Math.min(1, l[i])) * 32767; o[i * 2 + 1] = Math.max(-1, Math.min(1, r[i])) * 32767; }
      let s = ''; const u8 = new Uint8Array(o.buffer); for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000));
      return btoa(s);
    }, [total + 0.5, segs, fx]);
    const pcm = Buffer.from(ch, 'base64');
    fs.writeFileSync(OUT + '/audio.raw', pcm);
    await new Promise(r => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-i', OUT + '/video.mp4', '-f', 's16le', '-ar', '48000', '-ac', '2', '-i', OUT + '/audio.raw',
      '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-af', 'loudnorm=I=-14:TP=-1.5', '-shortest', '-movflags', '+faststart', OUT + '/trailer.mp4'], { stdio: 'inherit' }).on('close', r));
    console.log('fx events', fx.length, 'duration', total.toFixed(2));
  }
  await b.close();
})();
