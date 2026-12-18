// The Adventures of Retro — World 1 stage mechanics
// Record trampolines + cassette bees (Groove Hills), canyon updrafts + tape tumbleweeds (Cassette Canyon),
// pinball bumpers + dice (Neon Arcade), falling icicles + snowball snowmen (Frosty Floppy Peaks),
// the rising lava hall + shield knights (Cartridge Castle).
'use strict';
const W1 = (() => {
  let clock = 0;
  Object.assign(W2.CENTRED, { bee: 1 });
  const near = (x) => Math.abs(x - cam.x - W / 2) < W;
  const body = () => { const h = ph(); return [P.y - h, P.y]; };
  const hitBody = (x, y, r) => { const [t0, t1] = body(); return Math.abs(P.x - x) < HW + r && y > t0 - r && y < t1 + r; };

  // ---------- enemies ----------
  function enemy(e, dt) {
    const dx = P.x - e.x;
    if (e.type === 'bee') {
      // hovers by its flower, lines up on Retro, then darts at him in a straight line
      if (!e.mode) { e.mode = 'hover'; e.cd = rnd(0.5, 1.5); e.ay = e.ay || e.y; }
      e.cd -= dt;
      if (e.mode === 'hover') {
        e.x = lerp(e.x, e.ax + Math.sin(e.t * 1.3) * 60, Math.min(1, dt * 3)); e.y = lerp(e.y, e.ay + Math.sin(e.t * 3) * 16, Math.min(1, dt * 3)); e.dir = sgn(dx) || -1;
        if (e.cd <= 0 && Math.abs(dx) < 400 && !P.dead) { e.mode = 'aim'; e.cd = 0.55; e.tx = P.x; e.ty = P.y - 50; if (near(e.x)) Sound.fx('charge'); }
      } else if (e.mode === 'aim') {
        e.x += Math.sin(clock * 80) * 1.5;
        if (e.cd <= 0) { const ddx = e.tx - e.x, ddy = e.ty - e.y, d = Math.hypot(ddx, ddy) || 1; e.vx = ddx / d * 560; e.vy = ddy / d * 560; e.mode = 'dash'; e.cd = 0.8; e.dir = sgn(ddx) || -1; }
      } else if (e.mode === 'dash') {
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.cd <= 0) e.mode = 'back';
      } else {
        e.x = lerp(e.x, e.ax, Math.min(1, dt * 2)); e.y = lerp(e.y, e.ay, Math.min(1, dt * 2));
        if (Math.abs(e.y - e.ay) < 14 && Math.abs(e.x - e.ax) < 30) { e.mode = 'hover'; e.cd = 2.2; }
      }
    } else if (e.type === 'tumble') {
      // a ball of loose tape that wakes up and bounds across the canyon
      if (!e.init) { e.init = 1; e.ground = true; e.cd = 0.6; e.rot = 0; }
      if (!e.on && Math.abs(dx) < 900 && !P.dead) { e.on = 1; e.dir = sgn(dx) || -1; }
      if (e.on) {
        e.vx = e.dir * 250; e.cd -= dt;
        if (e.ground && e.cd <= 0) { e.vy = -460; e.ground = false; e.cd = rnd(0.5, 1.1); if (near(e.x)) dust(e.x, e.y, 2, e.dir); }
      } else e.vx = 0;
      e.rot += e.vx * dt / 34;
      const w = bodyMove(e, dt, 26, 56, 0); if (w) e.dir *= -1;
    } else if (e.type === 'dice') {
      // hops at Retro: the pips on top say how many small hops come before the big one
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(0.4, 1.2); e.n = 1 + Math.floor(rnd(0, 3)); e.rot = 0; }
      if (e.ground) {
        e.vx = 0; e.rot = 0; e.cd -= dt;
        if (e.cd <= 0 && Math.abs(dx) < 700 && !P.dead) {
          e.dir = sgn(dx) || -1; e.ground = false;
          if (e.n > 0) { e.n--; e.vy = -560; e.vx = e.dir * 170; e.cd = 0.4; }
          else { e.vy = -1020; e.vx = e.dir * 270; e.cd = 0.9; e.n = 1 + Math.floor(rnd(0, 3)); e.big = 1; }
        }
      } else e.rot += e.dir * dt * (e.big ? 9 : 6);
      const wasAir = !e.ground;
      const w = bodyMove(e, dt, 24, 52, 0); if (w) e.vx = -e.vx;
      if (wasAir && e.ground) { if (e.big && near(e.x)) { cam.shake = Math.max(cam.shake, 3); Sound.fx('bump'); dust(e.x, e.y, 4); } e.big = 0; }
    } else if (e.type === 'snowy') {
      // a snowman who stays put and lobs snowballs at Retro
      if (!e.init) { e.init = 1; e.cd = rnd(0.8, 2); e.ground = true; }
      e.dir = sgn(dx) || -1; e.cd -= dt; e.throwT = Math.max(0, (e.throwT || 0) - dt);
      if (e.cd <= 0 && Math.abs(dx) < 720 && Math.abs(dx) > 50 && !P.dead) {
        e.cd = 2.3; e.throwT = 0.35; const tt = 1.0, g = 1400;
        L.snowballs.push({ x: e.x + e.dir * 26, y: e.y - 80, vx: clamp(dx / tt, -560, 560), vy: clamp((P.y - 50 - (e.y - 80)) / tt - g * tt / 2, -1000, -300), t: 0 });
        if (near(e.x)) Sound.fx('shoot');
      }
      if (!e.ground) bodyMove(e, dt, 26, 66, 0);
    } else if (e.type === 'knight') {
      // walks behind a big shield: rolling into the shield just bounces off, stomp him or hit him from behind
      if (!e.init) { e.init = 1; e.ground = true; e.turn = 0; e.shield = true; }
      e.recoil = Math.max(0, (e.recoil || 0) - dt);
      const want = sgn(dx) || e.dir;
      if (want !== e.dir) { e.turn += dt; if (e.turn > 0.7) { e.dir = want; e.turn = 0; } } else e.turn = 0;
      e.vx = e.recoil > 0 ? -e.dir * 220 : (Math.abs(dx) < 650 ? e.dir * 62 : 0);
      const w = bodyMove(e, dt, 28, 70, 0);
      if (e.ground && e.recoil <= 0) { const a = floorAt(e.x + e.dir * 30, e.y - 24, 4); if (!a || a.y > e.y + 30) e.vx = 0, e.x -= e.dir * 62 * dt; }
      if (w) e.x -= e.dir * 62 * dt;
    }
  }
  // Retro rolled into a knight's shield
  function clang(e) {
    const k = sgn(P.x - e.x) || -e.dir;
    P.vx = k * 560; P.gs = P.vx; P.vy = -420; P.ground = false; P.rolling = false; P.loop = null; P.jumping = false;
    P.inv = Math.max(P.inv, 0.35); e.recoil = 0.25;
    Sound.fx('bump'); cam.shake = Math.max(cam.shake, 5); hitStop = 0.04; sparkle(e.x + e.dir * 30, e.y - 45, 10, '#fff3b0', 260);
    popup(e.x, e.y - 110, 'CLANG!', '#d8e0ff');
  }

  // ---------- world update ----------
  function update(dt) {
    clock += dt;
    // stage tips the first time each mechanic shows up
    for (const t of L.tips) if (!t.done && P.x > t.x && !P.dead) { t.done = true; popup(P.x + 120, P.y - 170, t.text, t.col || '#fff3b0'); }
    // record trampolines: each bounce in a row goes higher
    for (const p of L.tramps) p.sq = Math.max(0, p.sq - dt * 4);
    if (P.ground && P.onP && P.onP.tramp && !P.dead) {
      const p = P.onP;
      P.tchain = clock - (P.tlast ?? -9) < 1.7 ? Math.min((P.tchain || 0) + 1, 2) : 0; P.tlast = clock;
      P.vy = -[1000, 1260, 1520][P.tchain] - (inp.j ? 90 : 0); P.ground = false; P.onP = null; P.onM = null; P.y = p.y - 1;
      P.jumping = false; P.ball = false; P.rolling = false; P.airSpun = false; P.vx = P.gs || P.vx; P.sq = 1.3; p.sq = 1;
      Sound.fx('spring'); sparkle(P.x, p.y, 5 + P.tchain * 3, ['#ffffff', '#ffe066', '#ff7ad0'][P.tchain], 200);
      if (P.tchain === 2) popup(P.x, P.y - 160, 'SUPER BOUNCE!', '#ff9ae0');
    }
    // canyon updrafts
    for (const d of L.drafts) {
      if (P.dead || P.ground || P.x < d.x || P.x > d.x + d.w || P.y < d.top - 40) continue;
      const tgt = P.y > d.top + 70 ? (inp.j ? -660 : -540) : -40 + Math.sin(clock * 4) * 60;
      P.vy += clamp(tgt - P.vy, -5200 * dt, 5200 * dt); P.jumping = false;
      if (Math.random() < dt * 30) part({ x: P.x + rnd(-20, 20), y: P.y + 10, vx: rnd(-20, 20), vy: -rnd(200, 360), life: 0.5, s: rnd(14, 26), k: 'streak', col: 'rgba(255,240,200,.8)' });
    }
    // pinball bumpers
    P.bcd = Math.max(0, (P.bcd || 0) - dt);
    for (const b of L.bumpers) {
      b.hit = Math.max(0, b.hit - dt * 3);
      if (P.dead || P.bcd > 0) continue;
      const cy = P.y - ph() / 2, ddx = P.x - b.x, ddy = cy - b.y, d = Math.hypot(ddx, ddy), R = b.r + 30;
      if (d > R) continue;
      const nx = ddx / (d || 1), ny = ddy / (d || 1);
      P.x = b.x + nx * (R + 1); if (ny < 0) P.y = b.y + ny * (R + 1) + ph() / 2;
      // landing on (or falling onto) a bumper always flings Retro upward; side hits knock him away but still up
      if (ny < -0.2 || (P.vy > 0 && ny < 0.4)) { P.vy = inp.j ? -1150 : -1050; P.vx = P.vx * 0.7 + nx * 220; }
      else { P.vx = nx * 640 + P.vx * 0.3; P.vy = -560; }
      P.gs = P.vx; P.ground = false; P.loop = null; P.onP = P.onM = null; P.jumping = false; P.airSpun = false; P.rolling = false; P.bcd = 0.12;
      b.hit = 1; addScore(50, b.x, b.y - b.r - 20); Sound.fx('spring'); cam.shake = Math.max(cam.shake, 3); sparkle(b.x + nx * b.r, b.y + ny * b.r, 8, b.col, 260);
    }
    // icicles
    for (const i of L.icicles) {
      i.t += dt;
      if (i.st === 'hang' && !P.dead && Math.abs(P.x - i.x) < 110 && P.y > i.y) { i.st = 'shake'; i.t = 0; if (near(i.x)) Sound.fx('skid'); }
      else if (i.st === 'shake' && i.t > 0.5) { i.st = 'fall'; i.t = 0; i.vy = 0; i.ty = i.y + i.len; }
      else if (i.st === 'fall') {
        i.vy = Math.min(i.vy + 2600 * dt, 1500); const ny = i.ty + i.vy * dt;
        const f = floorAt(i.x, i.ty - 4, 4, 0);
        if ((f && ny >= f.y) || ny > L.deathY) { i.st = 'gone'; i.t = 0; if (f && near(i.x)) { Sound.fx('brick'); for (let k = 0; k < 7; k++) part({ x: i.x, y: f.y - 4, vx: rnd(-240, 240), vy: rnd(-520, -200), g: G, life: 0.7, s: rnd(6, 12), col: k % 2 ? '#e8f8ff' : '#9fd8ff', k: 'debris', vr: rnd(-12, 12) }); } }
        else i.ty = ny;
        if (i.st === 'fall' && !P.dead && hitBody(i.x, i.ty - 10, 8)) hurt({ x: i.x });
      } else if (i.st === 'gone' && i.t > 3) { i.st = 'grow'; i.t = 0; }
      else if (i.st === 'grow' && i.t > 0.8) { i.st = 'hang'; }
    }
    // snowballs
    for (const s of L.snowballs) {
      s.t += dt; s.vy += 1400 * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const f = s.vy > 0 ? floorAt(s.x, s.y - 20, 4, 0) : null;
      if ((f && s.y >= f.y - 4) || s.t > 4) { s.dead = true; if (near(s.x)) for (let k = 0; k < 6; k++) part({ x: s.x, y: s.y, vx: rnd(-180, 180), vy: rnd(-280, -60), life: 0.5, s: rnd(10, 18), col: 'rgba(240,250,255,', k: 'dust' }); continue; }
      if (!P.dead && hitBody(s.x, s.y, 14)) { s.dead = true; hurt(s); }
    }
    L.snowballs = L.snowballs.filter(s => !s.dead);
    // the rising lava hall
    if (L.rises.length) {
      const r = !P.dead && L.rises.find(r => P.x > r.x0 && P.x < r.x1);
      if (r) {
        if (!r.on) { r.on = true; popup(P.x + 100, P.y - 170, 'LAVA RISING! CLIMB!', '#ff7a3d'); Sound.fx('boom'); cam.shake = 10; }
        L.lava = Math.max(r.top, L.lava - r.rate * dt);
        if (Math.random() < dt * 4) cam.shake = Math.max(cam.shake, 2);
      } else L.lava = Math.min(L.lavaBase, L.lava + 240 * dt);
    }
  }

  // ---------- drawing ----------
  function drawTramp(p) {
    const cx = p.x + p.w / 2, sq = p.sq * 16, y = p.y + 8 + sq;
    ctx.fillStyle = '#3a2a4a'; ctx.fillRect(p.x + 14, p.y + 10, 8, 40); ctx.fillRect(p.x + p.w - 22, p.y + 10, 8, 40);
    ctx.fillStyle = '#c8b0e0'; ctx.fillRect(p.x + 8, p.y + 46, 20, 6); ctx.fillRect(p.x + p.w - 28, p.y + 46, 20, 6);
    ctx.fillStyle = '#5a4a6a'; rr(ctx, p.x + 4, p.y + 4, p.w - 8, 12, 6); ctx.fill();
    ctx.fillStyle = '#141018'; ctx.beginPath(); ctx.ellipse(cx, y, p.w / 2 - 4, 13 - p.sq * 3, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.18)'; ctx.lineWidth = 1.5;
    for (let k = 1; k < 4; k++) { ctx.beginPath(); ctx.ellipse(cx, y, (p.w / 2 - 4) * k / 4 + 6, (13 - p.sq * 3) * k / 4 + 1, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = p.lab || '#ff4a6a'; ctx.beginPath(); ctx.ellipse(cx, y, 16, 5, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(cx - p.w * 0.18, y - 4, p.w * 0.12, 2.5, 0, 0, TAU); ctx.fill();
  }
  function drawDraft(d) {
    const y0 = Math.max(d.top - 60, cam.y - 20), y1 = cam.y + H + 20; if (y1 <= y0) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(d.x - 20, 0, d.x + d.w + 20, 0); g.addColorStop(0, 'rgba(255,230,180,0)'); g.addColorStop(0.5, 'rgba(255,230,180,.2)'); g.addColorStop(1, 'rgba(255,230,180,0)');
    ctx.fillStyle = g; const yt = Math.max(y0, d.top + 60); ctx.fillRect(d.x - 20, yt, d.w + 40, y1 - yt);
    if (yt > y0) { for (let k = 0; k < 6; k++) { ctx.globalAlpha = 1 - k / 6; ctx.fillRect(d.x - 20, yt - (k + 1) * 20, d.w + 40, 20); } ctx.globalAlpha = 1; }
    ctx.strokeStyle = 'rgba(255,245,220,.45)'; ctx.lineWidth = 3;
    for (let k = 0; k < 7; k++) {
      const span = y1 - d.top + 60, yy = y1 - ((clock * 260 + k * span / 7) % span), xx = d.x + d.w * (0.15 + 0.7 * ((k * 0.37) % 1)) + Math.sin(clock * 3 + k) * 10;
      ctx.globalAlpha = Math.min(1, (yy - d.top + 60) / 120); ctx.beginPath(); ctx.moveTo(xx, yy); ctx.quadraticCurveTo(xx + 10, yy - 22, xx, yy - 44); ctx.stroke();
    }
    ctx.restore();
    // swirling scraps of tape
    for (let k = 0; k < 4; k++) {
      const yy = y1 - ((clock * 200 + k * 230) % (y1 - d.top + 40)), xx = d.x + d.w / 2 + Math.sin(clock * 2.4 + k * 1.7) * d.w * 0.35;
      ctx.save(); ctx.translate(xx, yy); ctx.rotate(clock * 5 + k); ctx.fillStyle = '#3a2418'; ctx.fillRect(-10, -2, 20, 4); ctx.restore();
    }
  }
  function drawBumper(b) {
    const s = 1 + b.hit * 0.18, r = b.r * s;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45 + b.hit * 0.5;
    ctx.drawImage(b.col === '#7af6ff' ? SPR.glowBlue : SPR.glowPink, b.x - r * 2, b.y - r * 2, r * 4, r * 4); ctx.restore();
    ctx.fillStyle = '#1a1030'; ctx.beginPath(); ctx.arc(b.x, b.y, r, 0, TAU); ctx.fill();
    ctx.strokeStyle = b.col; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(b.x, b.y, r - 4, 0, TAU); ctx.stroke();
    ctx.fillStyle = b.hit > 0.3 ? '#ffffff' : b.col; ctx.beginPath(); ctx.arc(b.x, b.y, r * 0.5, 0, TAU); ctx.fill();
    ctx.fillStyle = '#1a1030'; ctx.beginPath();
    for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr2 = k % 2 ? r * 0.16 : r * 0.36; ctx.lineTo(b.x + Math.cos(a) * rr2, b.y + Math.sin(a) * rr2); }
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(b.x - r * 0.35, b.y - r * 0.45, r * 0.22, r * 0.1, -0.6, 0, TAU); ctx.fill();
  }
  function drawIcicle(i) {
    if (i.st === 'gone') return;
    let x = i.x, top = i.y, len = i.len;
    if (i.st === 'shake') x += Math.sin(clock * 70) * 2.5;
    if (i.st === 'grow') len *= i.t / 0.8;
    if (i.st === 'fall') top = i.ty - i.len;
    const g = ctx.createLinearGradient(0, top, 0, top + len); g.addColorStop(0, i.rock ? '#9a8a7a' : '#ffffff'); g.addColorStop(1, i.rock ? '#3a2a24' : '#7fc8ff');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 15, top); ctx.lineTo(x + 15, top); ctx.lineTo(x + 2, top + len); ctx.lineTo(x - 1, top + len); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,90,160,.5)'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.8)'; ctx.fillRect(x - 8, top + 4, 3, len * 0.5);
  }
  function drawEnemy(e) {
    const im = IMG['e_' + e.type]; if (!im) return;
    if (e.type === 'bee') {
      const w = im.width * 0.34, h = im.height * 0.34, buzz = e.mode === 'aim' ? Math.sin(clock * 90) * 0.08 : 0;
      ctx.save(); ctx.translate(e.x, e.y); if (e.dir > 0) ctx.scale(-1, 1); ctx.rotate((e.mode === 'dash' ? -0.25 : 0) + buzz + Math.sin(e.t * 5) * 0.05);
      ctx.drawImage(im, -w / 2, -h / 2, w, h);
      ctx.globalAlpha = 0.5; ctx.fillStyle = '#ffffff'; const f = Math.sin(e.t * 50); ctx.beginPath(); ctx.ellipse(w * 0.05, -h * 0.42, 16, 6 + f * 5, -0.4, 0, TAU); ctx.fill(); ctx.globalAlpha = 1;
      ctx.restore();
      if (e.mode === 'aim') txt('!', e.x, e.y - h / 2 - 10, 26, { align: 'center', fill: '#ffe066', lw: 5 });
    } else if (e.type === 'tumble') {
      shadowAt(e.x, e.y, 30);
      const w = im.width * 0.3, h = im.height * 0.3;
      drawImg(im, e.x, e.y - h / 2, w, h, e.dir > 0, e.rot, 0.5, 0.5);
    } else if (e.type === 'dice') {
      shadowAt(e.x, e.y, 28);
      const w = im.width * 0.3, h = im.height * 0.3;
      const sq = e.ground ? 1 - Math.max(0, 0.3 - e.cd) * 0.5 : 1;
      drawImg(im, e.x, e.y - h / 2 * sq, w / Math.sqrt(sq), h * sq, e.dir > 0, e.rot, 0.5, 0.5);
      if (e.ground) { for (let k = 0; k < e.n; k++) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(e.x - (e.n - 1) * 9 + k * 18, e.y - h - 12, 6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#ff3d9a'; ctx.lineWidth = 2; ctx.stroke(); } }
    } else if (e.type === 'snowy') {
      shadowAt(e.x, e.y, 30);
      const w = im.width * 0.38, h = im.height * 0.38, th = e.throwT > 0 ? Math.sin((0.35 - e.throwT) / 0.35 * Math.PI) * 0.12 : 0;
      drawImg(im, e.x, e.y, w, h * (1 - th * 0.3), e.dir > 0, -e.dir * th);
    } else if (e.type === 'knight') {
      shadowAt(e.x, e.y, 32);
      const w = im.width * 0.38, h = im.height * 0.38, b = Math.abs(Math.sin(e.t * 7)) * (e.vx ? 3 : 0);
      drawImg(im, e.x, e.y - b, w, h, e.dir > 0, e.recoil > 0 ? e.dir * 0.12 : Math.sin(e.t * 7) * 0.03);
    }
  }
  function drawBack() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const d of L.drafts) if (!d.bub && d.x + d.w > v0 && d.x < v1) drawDraft(d);
    for (const p of L.tramps) if (!p.ball && p.x + p.w > v0 && p.x < v1) drawTramp(p);
    for (const i of L.icicles) if (i.x > v0 && i.x < v1) drawIcicle(i);
  }
  function drawFront() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const b of L.bumpers) if (b.x > v0 && b.x < v1) drawBumper(b);
    for (const s of L.snowballs) {
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(s.x, s.y, 13, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#a8c8e8'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = 'rgba(168,200,232,.6)'; ctx.beginPath(); ctx.arc(s.x + 4, s.y + 4, 6, 0, TAU); ctx.fill();
    }
  }
  return { update, enemy, clang, drawEnemy, drawBack, drawFront };
})();
