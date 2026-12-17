// The Adventures of Retro — World 3 stage mechanics
// Darkness + lanterns (VHS Haunt), crumbling floors that rewind + clock pendulums (Rewind Manor),
// gravity-flip zones (Synth Space Station), speaker cannons + asteroids (Starfield Stereo),
// the corruption chase + laser gates (Glitch Core), and the enemies ghost, book, ufo, comet, virus.
'use strict';
const W3 = (() => {
  let clock = 0, flash = 0, flashCd = 6, darkC = null;
  Object.assign(W2.CENTRED, { ghost: 1, book: 1, ufo: 1, comet: 1 });
  const near = (x) => Math.abs(x - cam.x - W / 2) < W;
  const body = () => { const h = ph(); return P.flip ? [P.y, P.y + h] : [P.y - h, P.y]; };

  // ---------- player: cannons, blasts and flipped gravity ----------
  function capture(c) {
    P.cannon = c; c.held = 0; P.vx = P.vy = 0; P.gs = 0; P.ball = true; P.flip = false; P.blast = 0; P.ground = false; P.onM = P.onP = null;
    Sound.fx('select'); sparkle(c.x, c.y, 8, '#9ff3ff', 200);
  }
  function fire(c) {
    const sp = 1300; P.cannon = null; P.blast = 0.62; P.ccd = 0.25; P.ball = true; P.airSpun = true; P.jumping = false;
    P.vx = Math.cos(c.a) * sp; P.vy = Math.sin(c.a) * sp; P.x = c.x + Math.cos(c.a) * 50; P.y = c.y + Math.sin(c.a) * 50 + 36;
    c.kick = 1; Sound.fx('boom'); cam.shake = 6; sparkle(P.x, P.y - 36, 10, '#ffe27a', 300);
  }
  function playerUpdate(dt, L_, R_, D_) {
    if (P.cannon) {
      const c = P.cannon; c.held += dt; P.x = c.x; P.y = c.y + 36;
      if (P.jumpBuf > 0 || (c.auto && c.held > 0.45)) { P.jumpBuf = 0; fire(c); }
      return;
    }
    if (P.blast > 0) {
      // straight-line flight out of a speaker cannon
      P.blast -= dt; P.spin += dt * 20;
      const nx = P.x + P.vx * dt, ny = P.y + P.vy * dt;
      if (wallHit(nx, ny, HW, ph(), P.vx)) { P.blast = 0; P.vx *= 0.2; }
      else { P.x = nx; }
      if (P.vy >= 0) { const f = floorAt(P.x, P.y - 1, HW * 0.8, 24); if (f && f.y <= ny) { P.blast = 0; land(f); return; } }
      P.y = ny;
      if (P.y > L.deathY) die();
      return;
    }
    // ---- flipped gravity: Retro walks on the underside of the station's ceiling panels ----
    const g = G * (L.theme.lowGrav || 1), h = ph();
    if (P.fg) {
      const top = 400, acc = 1500;
      if (R_) { P.vx = Math.min(top, P.vx + acc * dt); P.dir = 1; } else if (L_) { P.vx = Math.max(-top, P.vx - acc * dt); P.dir = -1; } else P.vx -= Math.min(Math.abs(P.vx), 2000 * dt) * sgn(P.vx);
      P.anim += Math.abs(P.vx) * dt / 46;
      if (P.jumpBuf > 0) { P.jumpBuf = 0; P.fg = false; P.vy = 900; P.jumping = true; Sound.fx('jump'); }
      else if (!ceilAt(P.x, P.y)) P.fg = false;
    } else {
      if (R_) { P.vx = Math.min(420, P.vx + AIR * dt); P.dir = 1; } if (L_) { P.vx = Math.max(-420, P.vx - AIR * dt); P.dir = -1; }
      if (P.jumping && !inp.j && P.vy > 400) P.vy = 400;
      P.vy = Math.max(P.vy - g * dt, -MAXFALL);
      const ny = P.y + P.vy * dt;
      if (P.vy < 0) { const c = ceilAt(P.x, P.y + 2, ny); if (c) { P.y = c.y + c.h; P.vy = 0; P.fg = true; P.jumping = false; P.sq = 0.84; dust(P.x, P.y + 10, 4); } else P.y = ny; } else P.y = ny;
    }
    const nx = P.x + P.vx * dt; if (!wallHit(nx, P.y + h, HW, h, P.vx)) P.x = nx; else P.vx = 0;
    if (P.y < -420 || P.y > L.deathY) die();
  }
  // ceiling panel whose underside Retro is standing on (or will pass this frame)
  function ceilAt(x, y, ny) {
    for (const c of L.plats) {
      if (!c.ceil || x + HW * 0.8 <= c.x || x - HW * 0.8 >= c.x + c.w) continue;
      const u = c.y + c.h;
      if (ny === undefined ? Math.abs(y - u) < 3 : (y >= u - 2 && ny <= u)) return c;
    }
    return null;
  }
  function zoneAt(x) { for (const z of L.flipZones) if (x >= z.x0 && x <= z.x1) return z; return null; }

  // ---------- enemies ----------
  function enemy(e, dt) {
    const dx = P.x - e.x;
    if (e.type === 'ghost') {
      // drifts after Retro straight through walls, then backs off for a moment when it gets close
      const ty = P.y - 70 + Math.sin(e.t * 2) * 20, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
      e.cd = Math.max(0, (e.cd || 0) - dt);
      if (Math.abs(dx) < 650 && !P.dead && e.cd <= 0) { e.x += dx / d * 85 * dt; e.y += dy / d * 85 * dt; if (d < 60) e.cd = 1.2; }
      else { e.x += Math.sin(e.t) * 20 * dt; e.y += Math.cos(e.t * 1.3) * 20 * dt; }
      e.dir = sgn(dx) || -1;
    } else if (e.type === 'book') {
      // figure-eight flight around its shelf
      e.x = e.ax + Math.sin(e.t * 1.1) * 170; e.y = e.ay + Math.sin(e.t * 2.2) * 70; e.dir = Math.cos(e.t * 1.1) > 0 ? 1 : -1;
    } else if (e.type === 'ufo') {
      // hovers toward Retro and drops a bomb when it is overhead
      e.x += clamp(dx, -1, 1) * Math.min(Math.abs(dx), 130) * dt; e.y = e.ay + Math.sin(e.t * 2) * 14; e.dir = sgn(dx) || -1;
      e.cd = (e.cd ?? 1.2) - dt;
      if (e.cd <= 0 && Math.abs(dx) < 120 && P.y > e.y && !P.dead) { e.cd = 2.2; L.bombs.push({ x: e.x, y: e.y + 30, vy: 60, t: 0 }); Sound.fx('shoot'); }
    } else if (e.type === 'comet') {
      // spiky star orbiting a point: stomping it hurts, roll or throw a disc instead
      e.snap = true; const a = e.t * (e.spd || 1.8) + (e.ph || 0); e.x = e.ax + Math.cos(a) * (e.r || 110); e.y = e.ay + Math.sin(a) * (e.r || 110);
    } else if (e.type === 'virus') {
      // hops toward Retro, and every third hop glitches a short way through space
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(0.4, 1.2); e.n = 0; }
      if (e.ground) {
        e.vx = 0; e.cd -= dt;
        if (e.cd <= 0 && Math.abs(dx) < 700 && !P.dead) {
          e.dir = sgn(dx) || -1; e.n++;
          if (e.n % 3 === 0) { const tx = e.x + e.dir * 220, f = floorAt(tx, e.y - 200, 10, 0); if (f && Math.abs(f.y - e.y) < 160) { sparkle(e.x, e.y - 40, 10, '#ff3d7a', 200); e.x = tx; e.y = f.y; e.glitch = 0.3; Sound.fx('zap'); } }
          else { e.vy = -760; e.vx = e.dir * 210; e.ground = false; }
          e.cd = 0.9;
        }
      }
      e.glitch = Math.max(0, (e.glitch || 0) - dt);
      const w = bodyMove(e, dt, 22, 60, 0); if (w) e.vx = -e.vx;
    }
  }

  // ---------- world update ----------
  function update(dt) {
    clock += dt; P.ccd = Math.max(0, (P.ccd || 0) - dt);
    // lightning in the dark stages
    if (L.dark) { flash = Math.max(0, flash - dt); flashCd -= dt; if (flashCd <= 0) { flashCd = rnd(6, 10); flash = 0.35; Sound.fx('boom'); } }
    for (const l of L.lanterns) if (!l.lit && Math.abs(P.x - l.x) < 50 && P.y > l.y - 140 && P.y < l.y + 40) { l.lit = true; Sound.fx('check'); sparkle(l.x, l.y - 110, 14, '#ffd27a', 260); addScore(200, l.x, l.y - 150); }
    // crumbling floors that rewind
    for (const p of L.crumbles) {
      p.t += dt;
      if (p.st === 'solid' && P.ground && P.onP === p) { p.st = 'shake'; p.t = 0; Sound.fx('skid'); }
      else if (p.st === 'shake' && p.t > 0.45) { p.st = 'fall'; p.t = 0; p.off = true; if (P.onP === p && P.ground) { P.ground = false; P.vx = P.gs; P.vy = 0; P.onP = null; } }
      else if (p.st === 'fall' && p.t > 2.2) { p.st = 'rewind'; p.t = 0; if (near(p.x)) Sound.fx('zap'); }
      else if (p.st === 'rewind' && p.t > 0.5) { p.st = 'solid'; p.off = false; }
    }
    // pendulums
    for (const q of L.pendulums) {
      q.a = Math.sin(clock * TAU / q.per + q.ph) * q.amp; q.bx = q.ax + Math.sin(q.a) * q.len; q.by = q.ay + Math.cos(q.a) * q.len;
      const [t0, t1] = body(), cy = clamp(q.by, t0, t1);
      if (!P.dead && Math.hypot(P.x - q.bx, cy - q.by) < q.r + HW - 4) hurt({ x: q.bx });
    }
    // gravity-flip zones
    const z = zoneAt(P.x);
    if (z && !P.flip && !P.dead && !P.cannon && !(P.blast > 0)) { P.vx = P.ground ? P.gs : P.vx; P.flip = true; P.fg = false; P.ground = false; P.loop = null; P.vine = null; P.vy = Math.min(P.vy, -200); P.ball = false; P.rolling = false; Sound.fx('power'); sparkle(P.x, P.y - 50, 10, '#c89bff', 220); }
    else if (!z && P.flip) { P.flip = false; P.fg = false; P.ground = false; P.y += ph(); P.vy = Math.max(0, -P.vy * 0.3); P.airSpun = false; Sound.fx('spin'); }
    // speaker cannons
    for (const c of L.cannons) {
      c.kick = Math.max(0, (c.kick || 0) - dt * 4);
      if (c.sweep) c.a = c.sweep[0] + (c.sweep[1] - c.sweep[0]) * (0.5 - 0.5 * Math.cos(clock * TAU / (c.per || 2.4)));
      if (!P.cannon && !P.dead && P.ccd <= 0 && Math.hypot(P.x - c.x, P.y - 40 - c.y) < 70) capture(c);
    }
    // laser gates
    for (const g of L.lasers) {
      const u = ((clock + g.ph) % g.per) / g.per; g.on = u < 0.5; g.warn = !g.on && u > 0.82;
      const [t0, t1] = body();
      if (g.on && !P.dead && Math.abs(P.x - g.x) < HW + 8 && t1 > g.y0 && t0 < g.y1) hurt({ x: g.x - P.dir });
    }
    // the corruption chase
    for (const c of L.chases) {
      if (!c.on && !c.done && P.x > c.x0 && !P.dead) { c.on = true; c.wx = c.x0 - 700; Sound.fx('boom'); cam.shake = 8; popup(P.x, P.y - 150, 'RUN!', '#ff3d7a'); }
      if (c.on) {
        c.wx += 300 * dt; if (P.x - c.wx > 520) c.wx = P.x - 520;
        if (P.x < c.wx + 20 && !P.dead) { if (CAP && window.__god) P.x = c.wx + 30; else die(); }
        if (P.x > c.x1) { c.on = false; c.done = true; Sound.fx('check'); popup(P.x, P.y - 150, 'SAFE!', '#9ff3ff'); }
      }
    }
    // UFO bombs
    for (const b of L.bombs) {
      b.t += dt; b.vy += 1400 * dt; b.y += b.vy * dt;
      const f = floorAt(b.x, b.y - 30, 6, 0);
      if ((f && b.y >= f.y) || b.t > 3) { b.dead = true; for (let i = 0; i < 8; i++) part({ x: b.x, y: b.y, vx: rnd(-220, 220), vy: rnd(-300, -60), life: 0.5, s: rnd(10, 20), col: 'rgba(255,170,90,', k: 'dust' }); if (near(b.x)) Sound.fx('bump'); const [t0, t1] = body(); if (!P.dead && Math.abs(P.x - b.x) < 70 && t1 > b.y - 80 && t0 < b.y + 10) hurt(b); continue; }
      const [t0, t1] = body(); if (!P.dead && Math.abs(P.x - b.x) < HW + 10 && b.y > t0 && b.y < t1) { b.dead = true; hurt(b); }
    }
    L.bombs = L.bombs.filter(b => !b.dead);
  }

  // ---------- drawing ----------
  function drawLantern(l) {
    ctx.fillStyle = '#2a2236'; ctx.fillRect(l.x - 4, l.y - 120, 8, 120); ctx.fillRect(l.x - 18, l.y - 6, 36, 6);
    ctx.fillStyle = l.lit ? '#ffcf6a' : '#4a4058'; rr(ctx, l.x - 16, l.y - 158, 32, 40, 8); ctx.fill();
    ctx.strokeStyle = '#1a1424'; ctx.lineWidth = 3; ctx.stroke();
    if (l.lit) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.7 + Math.sin(clock * 9 + l.x) * 0.1; ctx.drawImage(SPR.glowPink, l.x - 60, l.y - 198, 120, 120); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
  function drawCrumble(p) {
    let y = p.y, a = 1, sh = 0;
    if (p.st === 'shake') sh = Math.sin(clock * 70) * 3;
    if (p.st === 'fall') { y = p.y + p.t * p.t * 500; a = Math.max(0, 1 - p.t / 1.2); }
    if (p.st === 'rewind') { const k = 1 - p.t / 0.5; y = p.y + k * 260; a = 0.4 + 0.6 * (1 - k); }
    if (a <= 0) { ctx.save(); ctx.setLineDash([6, 8]); ctx.strokeStyle = 'rgba(200,180,255,.35)'; ctx.lineWidth = 2; rr(ctx, p.x, p.y, p.w, p.h, 6); ctx.stroke(); ctx.restore(); return; }
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(0, y, 0, y + p.h); g.addColorStop(0, '#a8744a'); g.addColorStop(1, '#5a3420');
    ctx.fillStyle = g; rr(ctx, p.x + sh, y, p.w, p.h, 6); ctx.fill();
    ctx.strokeStyle = '#3a1e10'; ctx.lineWidth = 2; for (let x = p.x + 40; x < p.x + p.w; x += 40) { ctx.beginPath(); ctx.moveTo(x + sh, y + 3); ctx.lineTo(x + sh, y + p.h - 3); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(255,220,170,.5)'; ctx.beginPath(); ctx.moveTo(p.x + 4 + sh, y + 3); ctx.lineTo(p.x + p.w - 4 + sh, y + 3); ctx.stroke();
    if (p.st !== 'solid') { ctx.strokeStyle = '#2a1408'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x + p.w * 0.3 + sh, y); ctx.lineTo(p.x + p.w * 0.38 + sh, y + p.h * 0.6); ctx.lineTo(p.x + p.w * 0.3 + sh, y + p.h); ctx.stroke(); }
    if (p.st === 'rewind') { ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(160,120,255,.35)'; for (let i = 0; i < 4; i++) ctx.fillRect(p.x, y + i * 8, p.w, 2); txt('◀◀', p.x + p.w / 2, y - 8, 20, { align: 'center', fill: '#c8b0ff', lw: 4 }); }
    ctx.restore();
  }
  function drawPendulum(q) {
    ctx.strokeStyle = '#c8a04a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(q.ax, q.ay); ctx.lineTo(q.bx, q.by); ctx.stroke();
    ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.arc(q.ax, q.ay, 10, 0, TAU); ctx.fill();
    const g = ctx.createRadialGradient(q.bx - 12, q.by - 12, 4, q.bx, q.by, q.r); g.addColorStop(0, '#fff3b0'); g.addColorStop(0.5, '#e0a82a'); g.addColorStop(1, '#8a5a10');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(q.bx, q.by, q.r, 0, TAU); ctx.fill(); ctx.strokeStyle = '#4a2a08'; ctx.lineWidth = 3; ctx.stroke();
    ctx.strokeStyle = 'rgba(74,42,8,.6)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(q.bx, q.by, q.r * 0.6, 0, TAU); ctx.stroke();
  }
  function drawCeil(p) {
    const g = ctx.createLinearGradient(0, p.y, 0, p.y + p.h); g.addColorStop(0, '#3a3a5a'); g.addColorStop(1, '#8a8ab8');
    ctx.fillStyle = g; rr(ctx, p.x, p.y, p.w, p.h, 8); ctx.fill(); ctx.strokeStyle = '#1a1a30'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#7af6ff'; for (let x = p.x + 20; x < p.x + p.w - 10; x += 60) { ctx.globalAlpha = 0.6 + 0.4 * Math.sin(clock * 4 + x); ctx.fillRect(x, p.y + p.h - 7, 26, 4); } ctx.globalAlpha = 1;
  }
  function drawZone(z) {
    const x0 = Math.max(z.x0, cam.x - 10), x1 = Math.min(z.x1, cam.x + W + 10); if (x1 <= x0) return;
    const y0 = cam.y - 10, y1 = cam.y + H + 10;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, y1, 0, y0); g.addColorStop(0, 'rgba(150,80,255,.02)'); g.addColorStop(1, 'rgba(150,80,255,.16)'); ctx.fillStyle = g; ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
    ctx.strokeStyle = 'rgba(200,160,255,.35)'; ctx.lineWidth = 3;
    for (let x = z.x0 + 60; x < z.x1; x += 160) { if (x < x0 - 20 || x > x1 + 20) continue; for (let k = 0; k < 3; k++) { const y = y1 - ((clock * 140 + k * 240 + x) % (y1 - y0)); ctx.beginPath(); ctx.moveTo(x - 12, y + 10); ctx.lineTo(x, y); ctx.lineTo(x + 12, y + 10); ctx.stroke(); } }
    ctx.restore();
    for (const ex of [z.x0, z.x1]) if (ex > x0 - 5 && ex < x1 + 5) { ctx.fillStyle = 'rgba(200,160,255,.5)'; ctx.fillRect(ex - 2, y0, 4, y1 - y0); }
  }
  function drawCannon(c) {
    ctx.save(); ctx.translate(c.x, c.y);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(SPR.glowBlue, -70, -70, 140, 140); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.rotate(c.a); const s = 1 + (c.kick || 0) * 0.2;
    ctx.fillStyle = '#2a2440'; rr(ctx, -46, -40, 92, 80, 14); ctx.fill(); ctx.strokeStyle = '#7af6ff'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#1a1428'; ctx.beginPath(); ctx.arc(14, 0, 30 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#4a4068'; ctx.beginPath(); ctx.arc(14, 0, 20 * s, 0, TAU); ctx.fill();
    ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.arc(14, 0, 7 * s, 0, TAU); ctx.fill();
    ctx.restore();
    // aim guide
    ctx.save(); ctx.setLineDash([6, 10]); ctx.lineDashOffset = -clock * 40; ctx.strokeStyle = P.cannon === c ? 'rgba(255,240,150,.85)' : 'rgba(160,240,255,.3)'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(c.x + Math.cos(c.a) * 50, c.y + Math.sin(c.a) * 50); ctx.lineTo(c.x + Math.cos(c.a) * 260, c.y + Math.sin(c.a) * 260); ctx.stroke(); ctx.restore();
    if (P.cannon === c && !c.auto) txt('JUMP!', c.x, c.y - 62, 22, { align: 'center', fill: '#fff3b0', lw: 5 });
  }
  function drawRock(m) {
    const cx = m.x + m.w / 2, cy = m.y + 26;
    ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.beginPath(); ctx.ellipse(cx + 8, cy + 14, m.w * 0.52, 34, 0, 0, TAU); ctx.fill();
    const g = ctx.createLinearGradient(0, m.y, 0, m.y + 70); g.addColorStop(0, '#8a8ab0'); g.addColorStop(1, '#2a2a44');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(m.x, m.y + 6);
    for (let i = 0; i <= 8; i++) { const u = i / 8, x = m.x + m.w * u, y = m.y + 34 + Math.sin(u * Math.PI) * 34 + ((i * 37) % 11); ctx.lineTo(x, y); }
    ctx.lineTo(m.x + m.w, m.y + 6); ctx.quadraticCurveTo(cx, m.y - 6, m.x, m.y + 6); ctx.fill();
    ctx.fillStyle = '#c8ccff'; ctx.fillRect(m.x + 6, m.y, m.w - 12, 4);
    ctx.fillStyle = '#7af6ff'; ctx.beginPath(); ctx.arc(cx - m.w * 0.2, cy + 18, 5, 0, TAU); ctx.arc(cx + m.w * 0.18, cy + 24, 4, 0, TAU); ctx.fill();
  }
  function drawLaser(g) {
    ctx.fillStyle = '#3a1430'; rr(ctx, g.x - 22, g.y0 - 30, 44, 30, 6); ctx.fill(); rr(ctx, g.x - 22, g.y1, 44, 16, 6); ctx.fill();
    ctx.fillStyle = g.on ? '#ff3d7a' : g.warn && Math.floor(clock * 16) % 2 ? '#ffd35a' : '#6a2a4a'; ctx.fillRect(g.x - 10, g.y0 - 8, 20, 6);
    if (g.on) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      ctx.fillStyle = 'rgba(255,60,120,.35)'; ctx.fillRect(g.x - 16, g.y0, 32, g.y1 - g.y0);
      ctx.fillStyle = '#ffd0e0'; ctx.fillRect(g.x - 4 + Math.sin(clock * 60) * 1.5, g.y0, 8, g.y1 - g.y0); ctx.restore();
    } else if (g.warn) { ctx.fillStyle = 'rgba(255,200,90,.25)'; ctx.fillRect(g.x - 2, g.y0, 4, g.y1 - g.y0); }
  }
  function drawChase(c) {
    if (!c.on) return;
    const x1 = c.wx, x0 = cam.x - 40; if (x1 < x0) return;
    ctx.save();
    const g = ctx.createLinearGradient(x1 - 300, 0, x1, 0); g.addColorStop(0, 'rgba(60,0,40,.95)'); g.addColorStop(1, 'rgba(255,40,110,.75)');
    ctx.fillStyle = g; ctx.fillRect(x0, cam.y - 40, x1 - x0, H + 80);
    for (let i = 0; i < 40; i++) {
      const y = cam.y + ((i * 97 + Math.floor(clock * 20) * 13) % (H + 40)) - 20, w = 20 + ((i * 53 + Math.floor(clock * 15) * 7) % 90);
      ctx.fillStyle = i % 3 ? 'rgba(255,60,140,.9)' : i % 2 ? 'rgba(120,240,255,.8)' : 'rgba(255,255,255,.85)';
      ctx.fillRect(x1 - 10 + ((i * 31) % 40) - 20, y, w * (0.5 + 0.5 * Math.sin(clock * 9 + i)), 8 + (i % 4) * 4);
    }
    ctx.restore();
    if (Math.floor(clock * 3) % 2 === 0) txt('RUN!', cam.x + W / 2, cam.y + 110, 40, { align: 'center', fill: '#ff3d7a', lw: 7 });
  }
  function drawEnemy(e) {
    const im = IMG['e_' + e.type]; if (!im) return;
    if (e.type === 'ghost') {
      const w = im.width * 0.38, h = im.height * 0.38, a = 0.65 + 0.25 * Math.sin(e.t * 3);
      ctx.globalAlpha = a; drawImg(im, e.x, e.y, w, h, e.dir > 0, Math.sin(e.t * 2) * 0.1, 0.5, 0.5); ctx.globalAlpha = 1;
    } else if (e.type === 'book') {
      const im2 = im, w = im2.width * 0.36, h = im2.height * 0.36, flap = Math.sin(e.t * 16);
      ctx.save(); ctx.translate(e.x, e.y); if (e.dir > 0) ctx.scale(-1, 1); ctx.scale(1, 1 - flap * 0.1); ctx.drawImage(im2, -w / 2, -h / 2, w, h); ctx.restore();
    } else if (e.type === 'ufo') {
      const w = im.width * 0.38, h = im.height * 0.38;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25; ctx.fillStyle = '#9ff3ff'; ctx.beginPath(); ctx.moveTo(e.x - 14, e.y + 20); ctx.lineTo(e.x + 14, e.y + 20); ctx.lineTo(e.x + 40, e.y + 140); ctx.lineTo(e.x - 40, e.y + 140); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      drawImg(im, e.x, e.y, w, h, false, Math.sin(e.t * 2) * 0.08, 0.5, 0.5);
    } else if (e.type === 'comet') {
      const w = im.width * 0.34, h = im.height * 0.34;
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(SPR.glowPink, e.x - 55, e.y - 55, 110, 110); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      drawImg(im, e.x, e.y, w, h, false, e.t * 3, 0.5, 0.5);
    } else if (e.type === 'virus') {
      shadowAt(e.x, e.y, 28);
      const w = im.width * 0.36, h = im.height * 0.36, gl = e.glitch > 0;
      if (gl) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; drawImg(im, e.x + rnd(-10, 10), e.y, w, h, e.dir > 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
      drawImg(im, e.x + (gl ? rnd(-4, 4) : 0), e.y, w, h, e.dir > 0, e.ground ? 0 : -e.dir * 0.15);
    }
  }
  function drawBack() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const z of L.flipZones) if (z.x1 > v0 && z.x0 < v1) drawZone(z);
    for (const l of L.lanterns) if (l.x > v0 && l.x < v1) drawLantern(l);
    for (const p of L.plats) if (p.ceil && p.x + p.w > v0 && p.x < v1) drawCeil(p);
    for (const p of L.crumbles) if (p.x + p.w > v0 && p.x < v1) drawCrumble(p);
    for (const g of L.lasers) if (g.x > v0 && g.x < v1) drawLaser(g);
    for (const c of L.cannons) if (c.x > v0 && c.x < v1) drawCannon(c);
  }
  function drawFront() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const q of L.pendulums) if (q.ax > v0 && q.ax < v1) drawPendulum(q);
    for (const b of L.bombs) { ctx.fillStyle = '#2a2236'; ctx.beginPath(); ctx.arc(b.x, b.y, 12, 0, TAU); ctx.fill(); ctx.fillStyle = Math.floor(b.t * 12) % 2 ? '#ff5a5a' : '#ffd35a'; ctx.beginPath(); ctx.arc(b.x + 4, b.y - 10, 4, 0, TAU); ctx.fill(); }
    for (const c of L.chases) drawChase(c);
  }
  // darkness for VHS Haunt: Retro's glasses glow, lanterns light the way, lightning flashes now and then
  function drawDark() {
    if (!L.dark) return;
    if (!darkC || darkC.width !== Math.ceil(W) || darkC.height !== Math.ceil(H)) darkC = mk(W, H);
    const g = darkC.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, darkC.width, darkC.height);
    g.fillStyle = `rgba(6,2,18,${0.9 * (1 - Math.min(1, flash * 3) * 0.75)})`; g.fillRect(0, 0, darkC.width, darkC.height);
    g.globalCompositeOperation = 'destination-out';
    const hole = (x, y, r, a = 1) => { const sx = x - cam.x, sy = y - cam.y; if (sx < -r || sx > W + r || sy < -r || sy > H + r) return; const gr = g.createRadialGradient(sx, sy, r * 0.25, sx, sy, r); gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(sx - r, sy - r, r * 2, r * 2); };
    hole(P.x, P.y - 60, 250 + Math.sin(clock * 3) * 8);
    for (const l of L.lanterns) hole(l.x, l.y - 140, l.lit ? 380 : 60, l.lit ? 1 : 0.7);
    for (const it of L.items) if (!it.got && it.t !== 'v') hole(it.x, it.y, 40, 0.6);
    ctx.drawImage(darkC, cam.x, cam.y, W, H);
    // ghosts' eyes glow through the dark
    ctx.globalCompositeOperation = 'lighter';
    for (const e of L.enemies) if (e.alive && (e.type === 'ghost' || e.type === 'bat') && Math.abs(e.x - P.x) < W) { ctx.globalAlpha = 0.6; ctx.drawImage(SPR.glowBlue, e.x - 40, e.y - 40, 80, 80); }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  return { update, enemy, drawEnemy, drawBack, drawFront, drawDark, drawRock, playerUpdate, get clock() { return clock; } };
})();
