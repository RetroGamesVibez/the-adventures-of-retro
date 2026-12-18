// The Adventures of Retro — World 2 stage mechanics
// Boombox launchers (Boombox Beach), water + tide (Walkman Waves), swinging vines (Jukebox Jungle),
// beat platforms (Bassline Bayou), conveyor belts + record presses (Pressing Plant),
// and the World 2 enemies: crab, jelly, snake, gator, bot.
'use strict';
const W2 = (() => {
  let clock = 0;
  // ---------- beat clock (Bassline Bayou): follows the music when it plays, else the game clock ----------
  function beat() {
    const b = Sound.beatPos ? Sound.beatPos('lv' + L.id) : null;
    return b !== null && b !== undefined ? b : clock * (L.bpm || 100) / 60;
  }
  const BEAT_ON = 3; // each group is solid for 3 of every 4 beats; the two groups overlap by a full beat
  function beatState(p, b) {
    const ph = ((b - p.beat * 2) % 4 + 4) % 4;
    return { on: ph < BEAT_ON, warn: ph > BEAT_ON - 1 && ph < BEAT_ON, ph };
  }

  // ---------- water ----------
  const surf = w => w.y + Math.sin(clock * 0.7 + w.x0 * 0.001) * 22;
  function waterAt(x) { for (const w of L.water) if (x >= w.x0 && x <= w.x1) return w; return null; }
  function splash(x, y, v) {
    Sound.fx('splash');
    for (let i = 0; i < 10 + Math.min(14, v / 60); i++) part({ x: x + rnd(-24, 24), y, vx: rnd(-160, 160), vy: rnd(-420, -120) * Math.min(1.4, 0.5 + v / 900), g: 1400, life: rnd(0.4, 0.8), s: rnd(4, 9), col: '#dff6ff', k: 'spark' });
  }
  // called once per frame from updatePlayer (before movement)
  function playerWater() {
    const w = waterAt(P.x), s = w ? surf(w) : null, was = P.inWater;
    P.inWater = s !== null && P.y - 46 > s;
    P.surf = s;
    if (P.inWater !== !!was && s !== null && !P.dead) splash(P.x, s, Math.abs(P.vy));
    if (P.inWater && Math.random() < 0.12) part({ x: P.x + P.dir * 14, y: P.y - 90, vx: rnd(-10, 10), vy: -rnd(60, 120), life: 1, s: rnd(3, 6), col: 'rgba(220,245,255,', k: 'bubble' });
  }
  // swim stroke: returns true when it used the jump press
  function swimStroke() {
    if (!P.inWater || P.jumpBuf <= 0) return false;
    P.jumpBuf = 0; P.ball = false; P.airSpun = false;
    const near = P.y - 46 - P.surf < 80;
    P.vy = near ? -1040 : Math.min(P.vy, 0) - 470; if (P.vy < -560 && !near) P.vy = -560;
    P.jumping = near; P.sq = 1.12; Sound.fx('swim');
    for (let i = 0; i < 4; i++) part({ x: P.x + rnd(-14, 14), y: P.y - 40, vx: rnd(-40, 40), vy: rnd(20, 90), life: 0.6, s: rnd(3, 6), col: 'rgba(220,245,255,', k: 'bubble' });
    return true;
  }

  // ---------- vines ----------
  function vineUpdate(dt, L_, R_, D_) {
    const g = P.vine, v = g.v;
    v.av += (-(G / g.r) * Math.sin(v.a) + (R_ ? 1 : L_ ? -1 : 0) * 3.4) * dt;
    v.av *= Math.pow(0.8, dt); v.a += v.av * dt;
    if (Math.abs(v.a) > 1.3) { v.a = Math.sign(v.a) * 1.3; v.av *= -0.3; }
    const R = g.r + 92;
    P.x = v.ax + Math.sin(v.a) * R; P.y = v.ay + Math.cos(v.a) * R;
    if (R_) P.dir = 1; else if (L_) P.dir = -1;
    P.vx = Math.cos(v.a) * v.av * R; P.vy = -Math.sin(v.a) * v.av * R;
    if (P.jumpBuf > 0 || D_ || P.hurtT > 0) {
      const jump = P.jumpBuf > 0;
      P.jumpBuf = 0; P.vine = null; v.cool = 0.5; P.vineCd = 0.3;
      P.vx = clamp(P.vx * 1.15, -780, 780);
      if (jump) { P.vy = Math.min(P.vy, 0) - 560; P.jumping = true; Sound.fx('jump'); sparkle(P.x, P.y - 60, 5, '#c8ffb0', 140); }
      P.airSpun = false; P.ball = false;
    }
  }
  function tryGrab() {
    if (P.vine || P.ground || P.dead || P.loop || (P.vineCd || 0) > 0 || P.hurtT > 0 || P.inWater) return;
    for (const v of L.vines) {
      if (v.cool > 0) continue;
      const tx = v.ax + Math.sin(v.a) * v.len, ty = v.ay + Math.cos(v.a) * v.len;
      const dx = tx - v.ax, dy = ty - v.ay, l2 = dx * dx + dy * dy;
      // forgiving catch: any part of Retro's upper body near the vine
      let best = null;
      for (const oy of [40, 80, 120]) {
        const cx = P.x, cy = P.y - oy, t = clamp(((cx - v.ax) * dx + (cy - v.ay) * dy) / l2, 0, 1), d = Math.hypot(cx - (v.ax + dx * t), cy - (v.ay + dy * t));
        if (t * v.len >= 90 && d < 56 && (!best || d < best.d)) best = { t, d };
      }
      if (!best) continue;
      const t = best.t;
      const r = Math.max(130, t * v.len - 10), R = r + 92;
      v.av = clamp((P.vx * Math.cos(v.a) - P.vy * Math.sin(v.a)) / R, -3.2, 3.2);
      P.vine = { v, r }; P.ball = false; P.rolling = false; P.airSpun = false; P.jumping = false; P.onM = null; P.sq = 0.9;
      Sound.fx('select'); combo = 0; return;
    }
  }

  // ---------- enemies ----------
  function walk(e, dt, sp) {
    if (!e.init) { e.init = 1; e.ground = true; }
    e.vx = e.dir * sp;
    const w = bodyMove(e, dt, EBOX[e.type][0] - 6, EBOX[e.type][1], 0);
    if (w) e.dir *= -1;
    if (e.ground) { const a = floorAt(e.x + e.dir * 36, e.y - 24, 4); if (!a || a.y > e.y + 30) { e.dir *= -1; return true; } }
    return !!w;
  }
  function enemy(e, dt) {
    const dx = P.x - e.x;
    if (e.type === 'crab') {
      // scuttles about; every few seconds it stops and raises its claws: no stomping it then
      const c = (e.t + e.ax * 0.003) % 2.8; e.snap = c > 1.9;
      if (e.snap) { e.vx = 0; bodyMove(e, dt, 30, 48, 0); if (c - dt <= 1.9) Sound.fx('zap'); } else walk(e, dt, 105);
    } else if (e.type === 'gator') {
      if (!e.mode) { e.mode = 'walk'; e.cd = 1; }
      e.cd -= dt;
      if (e.mode === 'walk') {
        walk(e, dt, 55);
        if (e.cd <= 0 && Math.abs(dx) < 430 && Math.abs(P.y - e.y) < 90 && !P.dead) { e.mode = 'tell'; e.st = 0.45; e.dir = sgn(dx) || -1; Sound.fx('skid'); }
      } else if (e.mode === 'tell') { e.vx = 0; bodyMove(e, dt, 38, 46, 0); e.st -= dt; if (e.st <= 0) { e.mode = 'charge'; e.st = 0.95; } }
      else { e.st -= dt; const edge = walk(e, dt, 470); if (Math.random() < dt * 30) dust(e.x - e.dir * 30, e.y, 1, e.dir); if (edge || e.st <= 0) { e.mode = 'walk'; e.cd = 1.6; } }
    } else if (e.type === 'bot') {
      if (!e.mode) { e.mode = 'walk'; e.cd = rnd(1, 2.5); }
      e.cd -= dt;
      if (e.mode === 'walk') { walk(e, dt, 48); if (e.cd <= 0 && Math.abs(dx) < 720 && Math.abs(P.y - e.y) < 160 && !P.dead) { e.mode = 'aim'; e.st = 0.55; e.dir = sgn(dx) || -1; } }
      else { e.vx = 0; bodyMove(e, dt, 26, 62, 0); e.st -= dt; if (e.st <= 0) { e.mode = 'walk'; e.cd = 2.6; L.eshots.push({ x: e.x + e.dir * 44, y: e.y - 46, vx: e.dir * 400, t: 0 }); Sound.fx('shoot'); } }
    } else if (e.type === 'jelly') {
      e.x = e.ax + Math.sin(e.t * 0.55) * 70; e.y = e.ay + Math.sin(e.t * 1.4) * 64; e.dir = Math.cos(e.t * 0.55) > 0 ? 1 : -1;
    } else if (e.type === 'snake') {
      // hangs in the canopy; drops on its tail when Retro passes underneath, then climbs back up
      if (!e.mode) { e.mode = 'up'; e.y = e.ay + 40; }
      if (e.mode === 'up' && Math.abs(dx) < 210 && P.y > e.y && !P.dead) { e.mode = 'drop'; e.vy = 0; Sound.fx('zap'); }
      if (e.mode === 'drop') { e.vy += 2600 * dt; e.y += e.vy * dt; if (e.y >= e.ay + e.drop) { e.y = e.ay + e.drop; e.mode = 'hang'; e.st = 1.1; } }
      else if (e.mode === 'hang') { e.st -= dt; if (e.st <= 0) e.mode = 'climb'; }
      else if (e.mode === 'climb') { e.y -= 160 * dt; if (e.y <= e.ay + 40) { e.y = e.ay + 40; e.mode = 'up'; } }
      e.dir = sgn(dx) || -1;
    }
  }
  const CENTRED = { bat: 1, jelly: 1, snake: 1 };

  // ---------- per-frame world update ----------
  function update(dt) {
    clock += dt;
    if (P.vineCd > 0) P.vineCd -= dt;
    // boombox launchers
    for (const b of L.booms) {
      b.t += dt; b.blast = Math.max(0, b.blast - dt);
      if (b.t >= b.per) {
        b.t -= b.per; b.blast = 0.24; b.fired = false;
        if (Math.abs(b.x - cam.x - W / 2) < W) { Sound.fx('boom'); for (let i = 0; i < 6; i++) part({ x: b.x + rnd(-50, 50), y: b.top - 10, vx: rnd(-40, 40), vy: -rnd(300, 600), life: 0.5, s: rnd(14, 24), col: 'rgba(255,240,200,', k: 'dust' }); }
      }
      if (b.blast > 0 && !b.fired && !P.dead && !P.vine && Math.abs(P.x - b.x) < 78 && P.y <= b.top + 8 && P.y > b.top - 360) {
        b.fired = true; P.ground = false; P.onM = null; P.vy = -1480; P.jumping = false; P.airSpun = false; P.ball = false; P.rolling = false; P.y = Math.min(P.y, b.top - 2); P.sq = 1.35;
        sparkle(P.x, P.y - 20, 10, '#ffe27a', 260); cam.shake = 4;
      }
    }
    // record presses
    for (const c of L.crushers) {
      const was = c.u; c.u = ((clock + c.ph) % c.per) / c.per;
      const up = c.gy - 330, k = c.u < 0.42 ? 0 : c.u < 0.49 ? ((c.u - 0.42) / 0.07) ** 2 : c.u < 0.68 ? 1 : 1 - (c.u - 0.68) / 0.32;
      const ny = up + (c.gy - up) * k; c.vy = (ny - c.y) / dt; c.y = ny;
      if (was < 0.49 && c.u >= 0.49 && Math.abs(c.x - cam.x - W / 2) < W) { Sound.fx('bump'); cam.shake = 5; dust(c.x - c.w / 2 + 10, c.gy, 4, 1); dust(c.x + c.w / 2 - 10, c.gy, 4, -1); }
      c.warn = c.u > 0.3 && c.u < 0.42;
      if (!P.dead && Math.abs(P.x - c.x) < c.w / 2 + HW - 8 && P.y - ph() < c.y - 4 && P.y > c.y - 70 && (c.vy > 0 || k === 1)) {
        P.x = c.x + (P.x < c.x ? -1 : 1) * (c.w / 2 + HW + 4); hurt(c);
      }
    }
    // beat platforms
    if (L.beatPlats.length) {
      const b = beat();
      for (const p of L.beatPlats) { const s = beatState(p, b); if (p.off && s.on) { p.pop = 1; } p.off = !s.on; p.warn = s.warn; p.pop = Math.max(0, (p.pop || 0) - dt * 5); }
      if (P.ground && P.onP && P.onP.off) { P.ground = false; P.vx = P.gs; P.vy = 0; P.onP = null; }
    }
    // vines swing on their own
    for (const v of L.vines) { v.cool = Math.max(0, v.cool - dt); if (!P.vine || P.vine.v !== v) { v.av += -(G / v.len) * Math.sin(v.a) * dt; v.a += v.av * dt; } }
    tryGrab();
    // enemy bolts
    for (const s of L.eshots) {
      s.t += dt; s.x += s.vx * dt;
      if (wallHit(s.x, s.y + 20, 6, 20, s.vx) || s.t > 3) { s.dead = true; sparkle(s.x, s.y, 5, '#ff6a5a', 120); continue; }
      if (!P.dead && state === 'play' && Math.abs(s.x - P.x) < HW + 10 && s.y < P.y && s.y > P.y - ph()) { s.dead = true; if (P.star > 0) continue; hurt(s); }
    }
    L.eshots = L.eshots.filter(s => !s.dead);
  }

  // ---------- drawing ----------
  function drawBoom(b) {
    const pre = b.per - b.t < 0.45 ? 1 - (b.per - b.t) / 0.45 : 0, kick = b.blast > 0 ? b.blast / 0.24 : 0, sw = 1 + pre * 0.12 + kick * 0.25;
    const x = b.x - 65, y = b.top;
    ctx.fillStyle = 'rgba(40,10,60,.25)'; rr(ctx, x + 10, y + 10, 130, 100, 14); ctx.fill();
    // handle
    ctx.strokeStyle = '#2a2440'; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(x + 30, y + 4); ctx.lineTo(x + 36, y - 22); ctx.lineTo(x + 94, y - 22); ctx.lineTo(x + 100, y + 4); ctx.stroke();
    const g = ctx.createLinearGradient(0, y, 0, y + 100); g.addColorStop(0, '#ff5a6e'); g.addColorStop(1, '#b0183a');
    ctx.fillStyle = g; rr(ctx, x, y, 130, 100, 14); ctx.fill(); ctx.strokeStyle = '#4a0a22'; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.35)'; rr(ctx, x + 8, y + 6, 114, 8, 4); ctx.fill();
    ctx.fillStyle = '#2a1430'; rr(ctx, x + 46, y + 22, 38, 18, 4); ctx.fill();
    ctx.fillStyle = '#7af6ff'; ctx.fillRect(x + 50, y + 27, 30 * (0.3 + 0.7 * (b.t / b.per)), 8);
    for (const sx of [x + 26, x + 104]) {
      ctx.fillStyle = '#1c1426'; ctx.beginPath(); ctx.arc(sx, y + 62, 24, 0, TAU); ctx.fill();
      ctx.fillStyle = '#4a4060'; ctx.beginPath(); ctx.arc(sx, y + 62, 17 * sw, 0, TAU); ctx.fill();
      ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.arc(sx, y + 62, 6 * sw, 0, TAU); ctx.fill();
    }
    // sound column
    if (kick > 0 || pre > 0) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 4; i++) {
        const k = kick > 0 ? 1 - kick + i * 0.18 : 0, yy = y - 20 - k * 360 - i * 10;
        ctx.globalAlpha = kick > 0 ? 0.55 * (1 - k * 0.7) : pre * 0.2; ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 6;
        ctx.beginPath(); ctx.ellipse(b.x, yy, 50 + k * 40, 12 + k * 6, 0, 0, TAU); ctx.stroke();
      }
      ctx.restore();
    }
  }
  function drawVine(v) {
    const tx = v.ax + Math.sin(v.a) * v.len, ty = v.ay + Math.cos(v.a) * v.len;
    const mx = (v.ax + tx) / 2 - Math.sin(v.a) * 0 + v.av * 8, my = (v.ay + ty) / 2;
    ctx.strokeStyle = '#2f6a22'; ctx.lineWidth = 9; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(v.ax, v.ay - 400); ctx.lineTo(v.ax, v.ay); ctx.stroke();
    ctx.strokeStyle = '#4c9a2e'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(v.ax, v.ay); ctx.quadraticCurveTo(mx, my, tx, ty); ctx.stroke();
    ctx.strokeStyle = '#8fd65a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(v.ax - 2, v.ay); ctx.quadraticCurveTo(mx - 2, my, tx - 2, ty); ctx.stroke();
    ctx.lineCap = 'butt';
    // leaves along the vine
    for (let i = 1; i <= 5; i++) {
      const u = i / 6, x = v.ax + (tx - v.ax) * u, y = v.ay + (ty - v.ay) * u, s = i % 2 ? 1 : -1;
      ctx.fillStyle = i % 2 ? '#5cc83a' : '#3fa52e'; ctx.beginPath(); ctx.ellipse(x + s * 9, y, 11, 5, s * 0.6 + v.a, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#ffd35a'; ctx.beginPath(); ctx.arc(tx, ty, 7, 0, TAU); ctx.fill();
    // canopy knot
    ctx.fillStyle = '#2a6a26'; ctx.beginPath(); ctx.ellipse(v.ax, v.ay - 8, 54, 26, 0, 0, TAU); ctx.fill();
    ctx.fillStyle = '#3f9a34'; ctx.beginPath(); ctx.ellipse(v.ax - 18, v.ay - 16, 34, 18, 0, 0, TAU); ctx.fill();
  }
  function drawBeat(p) {
    const a = p.off ? 0.22 : p.warn && Math.floor(clock * 14) % 2 ? 0.55 : 1, col = p.beat ? ['#7af6ff', '#1d6a8a'] : ['#ff7ad0', '#8a1d6a'], s = 1 + (p.pop || 0) * 0.12;
    ctx.save(); ctx.globalAlpha = a; ctx.translate(p.x + p.w / 2, p.y + p.h / 2); ctx.scale(s, s);
    if (!p.off) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * 0.5; ctx.drawImage(p.beat ? SPR.glowBlue : SPR.glowPink, -p.w / 2 - 30, -p.h / 2 - 40, p.w + 60, p.h + 80); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; }
    const g = ctx.createLinearGradient(0, -p.h / 2, 0, p.h / 2); g.addColorStop(0, col[0]); g.addColorStop(1, col[1]);
    ctx.fillStyle = p.off ? 'rgba(0,0,0,0)' : g; rr(ctx, -p.w / 2, -p.h / 2, p.w, p.h, 10); ctx.fill();
    ctx.setLineDash(p.off ? [8, 8] : []); ctx.strokeStyle = p.off ? col[0] : 'rgba(255,255,255,.7)'; ctx.lineWidth = 3; ctx.stroke(); ctx.setLineDash([]);
    if (!p.off) { ctx.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(-p.w / 2 + p.w * (i + 0.5) / 3, 2, 6, 0, TAU); ctx.fill(); } }
    ctx.restore();
  }
  function drawBelt(p) {
    ctx.fillStyle = 'rgba(40,10,20,.3)'; rr(ctx, p.x + 10, p.y + 10, p.w, p.h, 16); ctx.fill();
    ctx.fillStyle = '#2a2228'; rr(ctx, p.x, p.y, p.w, p.h, p.h / 2); ctx.fill();
    ctx.save(); rr(ctx, p.x + 3, p.y + 3, p.w - 6, p.h - 6, p.h / 2 - 3); ctx.clip();
    ctx.fillStyle = '#3e3438'; ctx.fillRect(p.x, p.y, p.w, p.h);
    const off = ((clock * p.belt) % 40 + 40) % 40;
    ctx.strokeStyle = '#f0b060'; ctx.lineWidth = 4;
    for (let x = p.x - 40 + off; x < p.x + p.w + 40; x += 40) { const d = sgn(p.belt) * 7; ctx.beginPath(); ctx.moveTo(x - d, p.y + 6); ctx.lineTo(x + d, p.y + p.h / 2); ctx.lineTo(x - d, p.y + p.h - 6); ctx.stroke(); }
    ctx.restore();
    for (const rx of [p.x + p.h / 2, p.x + p.w - p.h / 2]) { ctx.fillStyle = '#9a9aa8'; ctx.beginPath(); ctx.arc(rx, p.y + p.h / 2, p.h / 2 - 6, 0, TAU); ctx.fill(); ctx.strokeStyle = '#555'; ctx.lineWidth = 3; ctx.beginPath(); const a = clock * p.belt / 20; ctx.moveTo(rx + Math.cos(a) * 10, p.y + p.h / 2 + Math.sin(a) * 10); ctx.lineTo(rx - Math.cos(a) * 10, p.y + p.h / 2 - Math.sin(a) * 10); ctx.stroke(); }
  }
  function drawCrusher(c) {
    const x = c.x - c.w / 2, y = c.y, top = cam.y - 40;
    // floor warning shadow
    const k = clamp(1 - (c.gy - y) / 330, 0, 1);
    ctx.fillStyle = `rgba(30,0,0,${0.15 + k * 0.35})`; ctx.beginPath(); ctx.ellipse(c.x, c.gy - 2, c.w * (0.35 + k * 0.2), 8, 0, 0, TAU); ctx.fill();
    // piston rod
    const rg = ctx.createLinearGradient(c.x - 16, 0, c.x + 16, 0); rg.addColorStop(0, '#6a6a78'); rg.addColorStop(0.5, '#d8d8e8'); rg.addColorStop(1, '#5a5a68');
    ctx.fillStyle = rg; ctx.fillRect(c.x - 16, top, 32, y - 90 - top);
    // press head
    const hg = ctx.createLinearGradient(0, y - 96, 0, y); hg.addColorStop(0, '#5a4a52'); hg.addColorStop(1, '#2a1e24');
    ctx.fillStyle = hg; rr(ctx, x, y - 96, c.w, 96, 10); ctx.fill();
    ctx.save(); rr(ctx, x, y - 96, c.w, 96, 10); ctx.clip();
    for (let i = -2; i < c.w / 24 + 2; i++) { ctx.fillStyle = i % 2 ? '#ffcc2a' : '#1a1418'; ctx.beginPath(); ctx.moveTo(x + i * 24, y - 96); ctx.lineTo(x + i * 24 + 24, y - 96); ctx.lineTo(x + i * 24 + 6, y - 74); ctx.lineTo(x + i * 24 - 18, y - 74); ctx.fill(); }
    ctx.restore();
    // the record die on the underside
    ctx.fillStyle = '#121014'; ctx.beginPath(); ctx.ellipse(c.x, y - 36, c.w * 0.42, 26, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.12)'; ctx.lineWidth = 2; for (const r of [0.32, 0.24]) { ctx.beginPath(); ctx.ellipse(c.x, y - 36, c.w * r, 20 * r / 0.42, 0, 0, TAU); ctx.stroke(); }
    ctx.fillStyle = c.warn && Math.floor(clock * 16) % 2 ? '#ff3a3a' : '#e04060'; ctx.beginPath(); ctx.ellipse(c.x, y - 36, 14, 8, 0, 0, TAU); ctx.fill();
    ctx.strokeStyle = 'rgba(20,0,10,.7)'; ctx.lineWidth = 3; rr(ctx, x, y - 96, c.w, 96, 10); ctx.stroke();
  }
  function drawWater(w) {
    const s = surf(w), x0 = Math.max(w.x0, cam.x - 20), x1 = Math.min(w.x1, cam.x + W + 20), bot = Math.max(w.floor, cam.y + H) + 40;
    if (x1 <= x0) return;
    ctx.beginPath(); ctx.moveTo(x0, bot);
    for (let x = x0; x <= x1 + 12; x += 12) { const xx = Math.min(x, x1); ctx.lineTo(xx, s + Math.sin(xx * 0.025 + clock * 2.6) * 5 + Math.sin(xx * 0.061 - clock * 1.9) * 3); }
    ctx.lineTo(x1, bot); ctx.closePath();
    const g = ctx.createLinearGradient(0, s, 0, s + 420); g.addColorStop(0, 'rgba(120,200,255,.42)'); g.addColorStop(0.4, 'rgba(70,110,220,.55)'); g.addColorStop(1, 'rgba(40,30,120,.72)');
    ctx.fillStyle = g; ctx.fill();
    ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'lighter';
    // caustic light bands
    ctx.fillStyle = 'rgba(255,220,240,.07)';
    for (let k = 0; k < 8; k++) { const x = x0 + ((k * 263 + clock * 30) % (x1 - x0 + 300)) - 150; ctx.beginPath(); ctx.moveTo(x, s); ctx.lineTo(x + 70, s); ctx.lineTo(x + 10, s + 380); ctx.lineTo(x - 50, s + 380); ctx.fill(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,240,250,.8)'; ctx.lineWidth = 3; ctx.beginPath();
    for (let x = x0; x <= x1; x += 12) { const y = s + Math.sin(x * 0.025 + clock * 2.6) * 5 + Math.sin(x * 0.061 - clock * 1.9) * 3; if (x === x0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
    ctx.stroke();
  }
  function drawEnemy(e) {
    const im = IMG['e_' + e.type]; if (!im) return;
    if (e.type === 'crab') {
      shadowAt(e.x, e.y, 34);
      const w = im.width * 0.42, h = im.height * 0.42, sh = e.snap ? Math.sin(T * 50) * 2 : 0, b = e.snap ? 0 : Math.abs(Math.sin(e.t * 16)) * 3;
      drawImg(im, e.x + sh, e.y - b, w * (e.snap ? 1.12 : 1), h * (e.snap ? 1.12 : 1), e.dir > 0, e.snap ? 0 : Math.sin(e.t * 16) * 0.05);
      if (e.snap) { txt('!', e.x, e.y - h - 14, 30, { align: 'center', fill: '#ff5a5a', lw: 6 }); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.2 * Math.sin(T * 30); ctx.drawImage(SPR.glowPink, e.x - 60, e.y - 90, 120, 100); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    } else if (e.type === 'gator') {
      shadowAt(e.x, e.y, 44);
      const w = im.width * 0.48, h = im.height * 0.48, sh = e.mode === 'tell' ? Math.sin(T * 60) * 3 : 0, b = e.mode === 'charge' ? Math.abs(Math.sin(e.t * 24)) * 5 : Math.abs(Math.sin(e.t * 8)) * 3;
      drawImg(im, e.x + sh, e.y - b, w, h, e.dir > 0, e.mode === 'charge' ? -e.dir * 0.08 : 0);
      if (e.mode === 'tell') txt('!', e.x, e.y - h - 10, 32, { align: 'center', fill: '#ffe14a', lw: 6 });
    } else if (e.type === 'bot') {
      shadowAt(e.x, e.y, 30);
      const w = im.width * 0.4, h = im.height * 0.4, b = e.mode === 'walk' ? Math.abs(Math.sin(e.t * 10)) * 3 : 0;
      drawImg(im, e.x, e.y - b, w, h, e.dir > 0, e.mode === 'aim' ? -e.dir * 0.06 : Math.sin(e.t * 10) * 0.04);
      if (e.mode === 'aim') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 40); ctx.drawImage(SPR.glowPink, e.x + e.dir * 40 - 30, e.y - 76, 60, 60); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    } else if (e.type === 'jelly') {
      const w = im.width * 0.34, h = im.height * 0.34, p = Math.sin(e.t * 4);
      ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(SPR.glowPink, e.x - 50, e.y - 50, 100, 100); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
      drawImg(im, e.x, e.y, w * (1 + p * 0.06), h * (1 - p * 0.06), e.dir > 0, 0, 0.5, 0.5);
    } else if (e.type === 'snake') {
      ctx.strokeStyle = '#3b7a2a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(e.ax, e.ay - 300); ctx.lineTo(e.x, e.y - 30); ctx.stroke();
      const w = im.width * 0.36, h = im.height * 0.36;
      drawImg(im, e.x, e.y, w, h, e.dir > 0, Math.sin(e.t * 3) * 0.12, 0.5, 0.5);
    }
  }
  function drawBack() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const v of L.vines) if (v.ax > v0 && v.ax < v1) drawVine(v);
    for (const p of L.beatPlats) if (p.x + p.w > v0 && p.x < v1) drawBeat(p);
    for (const p of L.plats) if (p.belt && p.x + p.w > v0 && p.x < v1) drawBelt(p);
    for (const b of L.booms) if (b.x > v0 && b.x < v1) drawBoom(b);
  }
  function drawFront() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const c of L.crushers) if (c.x > v0 && c.x < v1) drawCrusher(c);
    for (const s of L.eshots) if (s.cork || s.feather) {
      ctx.save(); ctx.translate(s.x, s.y); if (s.vx < 0) ctx.scale(-1, 1);
      if (s.cork) { ctx.fillStyle = '#c8945a'; ctx.fillRect(-10, -7, 20, 14); ctx.fillStyle = '#9a6a3a'; ctx.fillRect(6, -7, 4, 14); }
      else { ctx.rotate(Math.sin(s.t * 12) * 0.2); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(0, 0, 16, 6, 0, 0, TAU); ctx.fill(); ctx.strokeStyle = '#c8b8a0'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke(); }
      ctx.restore();
    }
    for (const s of L.eshots.filter(s => !s.cork && !s.feather)) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glowPink, s.x - 26, s.y - 26, 52, 52); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#ffe0e0'; ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, TAU); ctx.fill(); }
    for (const w of L.water) if (w.x1 > v0 && w.x0 < v1) drawWater(w);
  }
  return { update, enemy, drawEnemy, drawBack, drawFront, playerWater, swimStroke, vineUpdate, waterAt, CENTRED, get clock() { return clock; } };
})();
