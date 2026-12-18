// The Adventures of Retro — Worlds 7 to 11 stage mechanics
// World 7 (Coral Cassette Sea): water currents, bubble lifts, sea mines, geysers.
// World 8 (Toy Box Town): jack-in-the-box launchers, toppling dominoes, wind-up platforms, bouncy balls.
// World 9 (Candy Carnival): pop balloons, roller coasters, popper pistons.
// World 10 (Dino Disc Valley): pterodactyl rides, tar pits, rolling boulders, stomp quakes.
// World 11 (Clockwork Cosmos): rotating clock hands and time-freeze switches.
'use strict';
const W7 = (() => {
  let clock = 0;
  Object.assign(W2.CENTRED, { fish: 1, squid: 1, balloondog: 1, gearbot: 1 });
  // new enemies reuse a tested behaviour from Worlds 4-6 with their own look
  const ALIAS = { fish: 'pigeon', puffer: 'dancer', squid: 'kite', soldier: 'lizard', mouse: 'rat', popcorn: 'skater', balloondog: 'propbot', raptor: 'rc', trike: 'pixel', cuckoo: 'mole', gearbot: 'spider', hourglass: 'mummy' };
  const near = x => Math.abs(x - cam.x - W / 2) < W + 200;
  const body = () => { const h = ph(); return [P.y - h, P.y]; };
  const bodyDist = (cx, cy) => { const [t0, t1] = body(); return Math.hypot(P.x - cx, clamp(cy, t0, t1) - cy); };
  const frozen = () => (L.frozenT || 0) > 0;
  const launch = (vy, col) => {
    P.vy = vy; P.ground = false; P.onP = null; P.onM = null; P.jumping = false; P.ball = false; P.rolling = false; P.airSpun = false; P.vx = P.gs || P.vx; P.sq = 1.3;
    Sound.fx('spring'); sparkle(P.x, P.y, 10, col || '#ffffff', 240);
  };

  // ================= player states =================
  function pre(dt) {
    if (P.ptero) return pteroRide(dt);
    // coaster tracks are chains of rails: hand Retro to the next piece without a bump
    const r = P.rail;
    if (r && r.coaster && r.next && P.x + Math.abs(P.rs || 0) * dt * 1.5 >= r.x1) { P.rail = r.next; P.x = Math.max(P.x, r.next.x0 + 0.5); }
    P.inTar = false;
    if (P.ground && !P.dead) for (const t of L.tars) if (P.x > t.x0 && P.x < t.x1) {
      P.inTar = true; P.gs = clamp(P.gs, -190, 190); P.turbo = 0;
      if (Math.random() < dt * 10) part({ x: P.x + rnd(-16, 16), y: P.y - 4, vx: rnd(-30, 30), vy: -rnd(30, 90), g: 300, life: 0.6, s: rnd(4, 8), col: 'rgba(30,20,30,', k: 'dust' });
    }
    return false;
  }
  function pteroRide(dt) {
    const p = P.ptero;
    P.x = p.x; P.y = p.y + 122; P.vx = p.vx; P.vy = 0; P.ground = false; P.ball = false; P.dir = p.vx < 0 ? -1 : 1;
    if (P.jumpBuf > 0 || P.hurtT > 0) { P.jumpBuf = 0; dropPtero(true); }
    else if (p.st !== 'carry') dropPtero(false);
    return true;
  }
  function dropPtero(jump) {
    const p = P.ptero; P.ptero = null; P.pcd = 0.4;
    P.vx = p.vx; P.vy = jump ? -880 : 0; P.jumping = jump; P.airSpun = false;
    if (jump) Sound.fx('jump');
  }

  // ================= world update =================
  function update(dt) {
    clock += dt;
    const fz = frozen();
    if (fz) L.frozenT -= dt;
    const live = !P.dead && state === 'play';
    // ---- water currents ----
    for (const c of L.currents) {
      if (!live || !P.inWater || P.x < c.x0 || P.x > c.x1 || P.y < c.y0 || P.y > c.y1) continue;
      P.vx = clamp(P.vx + c.f * 2.2 * dt, -Math.abs(c.f), Math.abs(c.f)); if (P.ground) P.gs = P.vx;
      if (Math.random() < dt * 20) part({ x: P.x - sgn(c.f) * 60, y: P.y - rnd(20, 90), vx: c.f * 1.2, vy: 0, life: 0.5, s: rnd(16, 30), k: 'streak', col: 'rgba(200,250,255,.7)' });
    }
    // ---- sea mines ----
    for (const m of L.mines) {
      if (m.st === 'gone') { m.t -= dt; if (m.t <= 0) { m.st = 'idle'; m.y = m.by; } continue; }
      if (!fz) m.y = m.by + Math.sin(clock * 2 + m.x * 0.01) * 14;
      if (m.st === 'idle') { if (live && bodyDist(m.x, m.y) < 150 && !fz) { m.st = 'arm'; m.t = 0.7; if (near(m.x)) Sound.fx('select'); } }
      else if (m.st === 'arm' && !fz) {
        m.t -= dt;
        if (m.t <= 0) {
          m.st = 'gone'; m.t = 3.5;
          if (near(m.x)) { Sound.fx('boom'); cam.shake = Math.max(cam.shake, 8); }
          for (let i = 0; i < 22; i++) { const a = rnd(0, TAU), v = rnd(120, 520); part({ x: m.x, y: m.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 300, life: rnd(0.4, 0.8), s: rnd(5, 11), col: i % 2 ? '#ffb02e' : '#ffffff', k: 'spark' }); }
          if (live && bodyDist(m.x, m.y) < 120) hurt({ x: m.x });
        }
      }
    }
    // ---- geysers ----
    for (const g of L.geysers) {
      if (!fz) g.t = (g.t ?? g.ph) + dt;
      const u = (g.t % g.per) / g.per, warn = u > 0.55 && u < 0.7, on = u >= 0.7;
      g.warn = warn; g.h = on ? Math.min(g.top, g.h + dt * 2400) : Math.max(0, g.h - dt * 1800);
      if (on && !g.was && near(g.x)) Sound.fx('splash'); g.was = on;
      if (g.h > 60 && live && Math.abs(P.x - g.x) < 48 && P.y > g.y - g.h - 20 && P.y <= g.y + 4 && P.vy > -1300) launch(-1450, '#c8f6ff');
      if (warn && near(g.x) && Math.random() < dt * 20) part({ x: g.x + rnd(-20, 20), y: g.y - 4, vx: rnd(-30, 30), vy: -rnd(80, 200), g: 600, life: 0.5, s: rnd(4, 7), col: '#e8fbff', k: 'spark' });
    }
    // ---- jack-in-the-box launchers ----
    for (const j of L.jacks) {
      if (!fz) j.t = (j.t ?? j.ph) + dt;
      const u = (j.t % j.per) / j.per; j.shake = u > 0.72 && u < 0.86; const pop = u >= 0.86;
      j.pop = pop ? Math.min(1, j.pop + dt * 10) : Math.max(0, j.pop - dt * 3);
      if (pop && !j.was) { if (near(j.x)) Sound.fx('spring'); if (live && P.ground && P.onP === j.p) { launch(-1600, '#ffd447'); popup(P.x, P.y - 160, 'BOING!', '#ffd447'); } }
      j.was = pop;
    }
    // ---- toppling dominoes ----
    for (const r of L.dominos) {
      if (!r.go) { if (live && P.ground && r.tiles.includes(P.onP)) { r.go = true; r.t = 0; Sound.fx('select'); } continue; }
      r.t += dt;
      r.tiles.forEach((p, i) => {
        const k = r.t - i * r.gap; p.tip = clamp(k / 0.35, 0, 1);
        if (k > 0.35 && !p.off) { p.off = true; if (near(p.x)) Sound.fx('brick'); dust(p.x + p.w / 2, p.y, 3); if (P.onP === p) { P.ground = false; P.onP = null; P.vx = P.gs; P.vy = 0; } }
      });
      if (r.t > r.tiles.length * r.gap + 4 && (!live || Math.abs(P.x - r.tiles[0].x) > 1400)) { r.go = false; for (const p of r.tiles) { p.off = false; p.tip = 0; } }
    }
    // ---- wind-up platforms: they only move while Retro rides them ----
    for (const m of L.windups) {
      const ride = live && P.onM === m;
      m.u = clamp(m.u + (ride ? 1 : -0.35) * dt * m.sp / m.len, 0, 1);
      m.bx = m.x0 + m.len * m.u; m.spin = (m.spin || 0) + (ride ? dt * 12 : m.u > 0 ? -dt * 4 : 0);
    }
    // ---- popper pistons ----
    for (const m of L.poppers) {
      if (!fz) m.t = (m.t ?? m.ph) + dt;
      const u = (m.t % m.per) / m.per, k = u < 0.12 ? u / 0.12 : u < 0.62 ? 1 : u < 0.8 ? 1 - (u - 0.62) / 0.18 : 0;
      const oy = m.by, e = u < 0.12 ? 1 - Math.pow(1 - k, 3) : k * k * (3 - 2 * k);
      m.by = m.low + (m.high - m.low) * e;
      const ride = live && P.ground && P.onM === m;
      // a rising piston carries the rider (it can climb faster than the ground snap), then pops them up
      if (ride && m.by < oy) P.y += m.by - oy;
      if (ride && m.was && u >= 0.12) launch(inp.j ? -1250 : -1050, '#ffd447');
      if (u < 0.12 && !m.was && near(m.bx)) Sound.fx('pop'); m.was = u < 0.12;
    }
    // ---- pop balloons ----
    P.blcd = Math.max(0, (P.blcd || 0) - dt);
    for (const b of L.balloons) {
      if (b.pop > 0) { b.pop -= dt; continue; }
      if (!live || P.blcd > 0) continue;
      if (bodyDist(b.x, b.y) < 62) {
        b.pop = 3; P.blcd = 0.15; launch(inp.j ? -1250 : -1120, b.col); Sound.fx('pop'); popup(b.x, b.y - 60, 'POP!', '#ffffff');
        for (let i = 0; i < 12; i++) { const a = rnd(0, TAU); part({ x: b.x, y: b.y, vx: Math.cos(a) * 260, vy: Math.sin(a) * 260, g: 900, life: 0.5, s: rnd(4, 8), col: b.col, k: 'spark' }); }
      }
    }
    // ---- pterodactyl rides ----
    P.pcd = Math.max(0, (P.pcd || 0) - dt);
    for (const p of L.pteros) {
      const ox = p.x;
      if (p.st === 'wait') { p.x = p.x0 + Math.sin(clock * 1.3) * 40; p.y += (p.y0 + Math.sin(clock * 2.6) * 18 - p.y) * Math.min(1, dt * 4); if (live && !P.ground && !P.ptero && P.pcd <= 0 && Math.hypot(P.x - p.x, P.y - 40 - (p.y + 80)) < 70) { p.st = 'carry'; P.ptero = p; Sound.fx('card'); } }
      else if (p.st === 'carry') { p.x += 340 * dt; p.y = p.y0 - Math.sin((p.x - p.x0) / (p.x1 - p.x0) * Math.PI) * p.lift; if (p.x >= p.x1) p.st = 'back'; }
      else { p.x -= 700 * dt; p.y += (p.y0 - 260 - p.y) * dt; if (p.x <= p.x0) { p.x = p.x0; p.st = 'wait'; } }
      p.vx = (p.x - ox) / dt; p.flap += dt * (p.st === 'carry' ? 9 : 6);
    }
    // ---- tar: a jump out of tar is weaker ----
    if (P.wasTar && !P.ground && P.vy < -700 && !P.tarJ) { P.vy *= 0.78; P.tarJ = true; }
    if (P.ground) P.tarJ = false; P.wasTar = P.inTar;
    // ---- rolling boulders ----
    for (const z of L.boulderZones) {
      if (fz) continue;
      z.cd -= dt;
      if (live && z.cd <= 0 && P.x > z.x0 - 300 && P.x < z.x1) { z.cd = z.every; const sx = Math.min(z.x1, P.x + 1100); L.boulders.push({ x: sx, y: groundY(sx) - 50, vy: 0, vx: -rnd(380, 470), r: 50, a: 0, x0: z.x0 }); }
    }
    for (let i = L.boulders.length - 1; i >= 0; i--) {
      const b = L.boulders[i];
      if (!fz) {
        b.vy += G * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.a += b.vx * dt / b.r;
        const gy = groundY(b.x);
        if (b.y + b.r > gy) { b.y = gy - b.r; if (b.vy > 300) { b.vy = -b.vy * 0.35; if (near(b.x)) { cam.shake = Math.max(cam.shake, 3); dust(b.x, gy, 3); } } else b.vy = 0; }
      }
      if (b.x < b.x0 - 200 || b.y > L.deathY) { L.boulders.splice(i, 1); continue; }
      if (live && bodyDist(b.x, b.y) < b.r + 14) {
        if (P.star > 0) { L.boulders.splice(i, 1); Sound.fx('brick'); addScore(200, b.x, b.y); for (let k = 0; k < 8; k++) part({ x: b.x, y: b.y, vx: rnd(-300, 300), vy: rnd(-500, -100), g: G, life: 0.8, s: rnd(8, 14), col: '#8a6a4a', k: 'debris', vr: rnd(-10, 10) }); }
        else hurt(b);
      }
    }
    // ---- stomp quakes ----
    for (const q of L.quakes) {
      if (!fz) q.t = (q.t ?? q.ph) + dt;
      const u = (q.t % q.per) / q.per; q.warn = u > 0.7 && u < 0.92; const hit = u >= 0.92 && u < 0.97;
      const inside = P.x > q.x0 && P.x < q.x1;
      if (q.warn && inside && Math.random() < dt * 8) cam.shake = Math.max(cam.shake, 2);
      if (hit && !q.was && inside) {
        Sound.fx('boom'); cam.shake = Math.max(cam.shake, 14);
        for (let k = 0; k < 10; k++) { const x = cam.x + rnd(0, W); dust(x, groundY(x), 2); }
        if (live && P.ground) { hurt({ x: P.x - P.dir }); popup(P.x, P.y - 160, 'JUMP ON THE STOMP!', '#ffb02e'); }
      }
      q.was = hit;
    }
    // ---- clock hands ----
    for (const h of L.hands) {
      if (!fz) h.a += h.dir * TAU / h.per * dt;
      h.cars.forEach((m, i) => { const r = h.r * (i + 1) / h.cars.length; m.bx = h.cx + Math.cos(h.a) * r - m.w / 2; m.by = h.cy + Math.sin(h.a) * r; });
    }
    // ---- time-freeze switches ----
    for (const s of L.freezes) {
      s.cd = Math.max(0, s.cd - dt);
      if (live && s.cd <= 0 && Math.abs(P.x - s.x) < 40 && Math.abs(P.y - s.y) < 30) {
        s.cd = s.time + 1; L.frozenT = s.time; Sound.fx('power'); popup(s.x, s.y - 150, 'TIME FREEZE!', '#9ae8ff'); sparkle(s.x, s.y - 30, 24, '#9ae8ff', 360);
      }
    }
  }
  const groundY = x => { const f = floorAt(x, -2000, 4, 0); return f ? f.y : 600; };

  // ================= drawing =================
  function drawHand(h) {
    const ex = h.cx + Math.cos(h.a) * (h.r + 40), ey = h.cy + Math.sin(h.a) * (h.r + 40);
    ctx.strokeStyle = '#3a2a10'; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(h.cx, h.cy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = frozen() ? '#bfefff' : '#ffd447'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(h.cx, h.cy); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.arc(h.cx, h.cy, 30, 0, TAU); ctx.fill(); ctx.fillStyle = '#3a2a10'; ctx.beginPath(); ctx.arc(h.cx, h.cy, 12, 0, TAU); ctx.fill();
    ctx.lineCap = 'butt';
  }
  function drawPtero(p) {
    const f = Math.sin(p.flap) * 0.9, x = p.x, y = p.y;
    ctx.save(); ctx.translate(x, y); if (p.vx < -5) ctx.scale(-1, 1);
    ctx.fillStyle = '#c86a3a';
    for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(s * 70, -40 - f * 40 * s * s, s * 120, -10 - f * 50); ctx.quadraticCurveTo(s * 60, 6, 0, 10); ctx.fill(); }
    ctx.fillStyle = '#e8844a'; ctx.beginPath(); ctx.ellipse(0, 4, 34, 20, 0, 0, TAU); ctx.fill();
    ctx.beginPath(); ctx.moveTo(26, -6); ctx.lineTo(80, 4); ctx.lineTo(28, 12); ctx.fill(); // beak
    ctx.beginPath(); ctx.moveTo(18, -12); ctx.lineTo(-10, -40); ctx.lineTo(8, -8); ctx.fill(); // crest
    ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(30, -2, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#111'; ctx.beginPath(); ctx.arc(32, -2, 3, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#7a3a1a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(-8, 20); ctx.lineTo(-6, 70); ctx.moveTo(8, 20); ctx.lineTo(10, 70); ctx.stroke();
    ctx.restore();
    if (p.st === 'wait') { ctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.font = 'bold 22px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('GRAB!', x, y + 110 + Math.sin(clock * 5) * 4); }
  }
  function drawMover(m) {
    const x = m.x, y = m.y, w = m.w;
    if (m.skin === 'windup') {
      ctx.fillStyle = '#b8402a'; rr(ctx, x, y, w, 30, 8); ctx.fill(); ctx.fillStyle = '#ffd447'; ctx.fillRect(x + 6, y + 4, w - 12, 6);
      ctx.fillStyle = '#3a2a2a'; for (const wx of [x + 24, x + w - 24]) { ctx.beginPath(); ctx.arc(wx, y + 32, 12, 0, TAU); ctx.fill(); }
      ctx.save(); ctx.translate(x + w / 2, y - 6); ctx.rotate(0); ctx.fillStyle = '#d8b04a'; ctx.fillRect(-4, -20, 8, 20);
      const k = Math.cos(m.spin); ctx.beginPath(); ctx.ellipse(-16 * Math.abs(k) - 4, -26, 14 * Math.abs(k) + 2, 10, 0, 0, TAU); ctx.ellipse(16 * Math.abs(k) + 4, -26, 14 * Math.abs(k) + 2, 10, 0, 0, TAU); ctx.fill(); ctx.restore();
      return;
    }
    if (m.skin === 'popper') {
      ctx.fillStyle = '#8a8aa0'; ctx.fillRect(x + w / 2 - 14, y + 26, 28, 900);
      ctx.fillStyle = '#ff5a8a'; rr(ctx, x, y, w, 30, 10); ctx.fill(); ctx.fillStyle = '#fff3b0'; for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.arc(x + 20 + k * (w - 40) / 3, y + 12, 7, 0, TAU); ctx.fill(); }
      return;
    }
    if (m.skin === 'hand') { ctx.fillStyle = frozen() ? '#bfefff' : '#ffd447'; rr(ctx, x, y, w, 24, 12); ctx.fill(); ctx.fillStyle = '#3a2a10'; ctx.fillRect(x + 10, y + 8, w - 20, 6); return; }
  }
  function drawBack() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const h of L.hands) if (h.cx + h.r > v0 && h.cx - h.r < v1) drawHand(h);
    for (const q of L.quakes) if (q.x1 > v0 && q.x0 < v1) {
      // the stomping giant in the distance
      const u = ((q.t || 0) % q.per) / q.per, lift = u < 0.7 ? 0.25 : u < 0.92 ? 1 : 0;
      const fx = clamp(P.x + 260, q.x0 + 200, q.x1 - 200), fy = cam.y + 60 - lift * 140;
      ctx.fillStyle = 'rgba(60,40,40,.55)'; ctx.beginPath(); ctx.ellipse(fx, fy, 170, 60, 0, 0, TAU); ctx.fill(); ctx.fillRect(fx - 90, fy - 420, 180, 420);
      for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.ellipse(fx + k * 60, fy + 40, 26, 22, 0, 0, TAU); ctx.fill(); }
      if (q.warn && Math.floor(clock * 8) % 2) { ctx.fillStyle = '#ffb02e'; ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('!', P.x, P.y - 190); }
    }
    // coaster supports + track
    for (const r of L.rails) if (r.coaster && r.x1 > v0 && r.x0 < v1) {
      ctx.strokeStyle = '#7a4aa0'; ctx.lineWidth = 8;
      for (let x = r.x0 + 30; x < r.x1; x += 140) { const y = r.y0 + (r.y1 - r.y0) * (x - r.x0) / (r.x1 - r.x0); ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x - 30, y + 700); ctx.moveTo(x, y + 10); ctx.lineTo(x + 30, y + 700); ctx.stroke(); }
      ctx.strokeStyle = '#ff4a8a'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(r.x0, r.y0 + 4); ctx.lineTo(r.x1, r.y1 + 4); ctx.stroke();
      ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(r.x0, r.y0 - 3); ctx.lineTo(r.x1, r.y1 - 3); ctx.stroke();
    }
    for (const d of L.drafts) if (d.bub && d.x + d.w > v0 && d.x < v1) {
      for (let k = 0; k < 14; k++) { const ph = (clock * 0.5 + k * 0.37) % 1, by = d.base - ph * (d.base - d.top), bx = d.x + d.w / 2 + Math.sin(k * 7 + clock * 3) * d.w * 0.35; ctx.strokeStyle = 'rgba(230,250,255,.75)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(bx, by, 6 + (k % 3) * 4, 0, TAU); ctx.stroke(); }
    }
  }
  function drawGround() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const t of L.tars) if (t.x1 > v0 && t.x0 < v1) {
      ctx.fillStyle = '#1a1220';
      ctx.beginPath(); ctx.moveTo(t.x0, groundY(t.x0) + 2); for (let x = t.x0; x <= t.x1; x += 20) ctx.lineTo(x, groundY(x) - 8 - Math.sin(x * 0.05 + clock * 2) * 3); ctx.lineTo(t.x1, groundY(t.x1) + 30); ctx.lineTo(t.x0, groundY(t.x0) + 30); ctx.fill();
      ctx.fillStyle = 'rgba(160,120,255,.35)'; for (let k = 0; k < 6; k++) { const x = t.x0 + ((k * 137 + clock * 20) % (t.x1 - t.x0)); ctx.beginPath(); ctx.arc(x, groundY(x) - 10, 4 + Math.sin(clock * 3 + k) * 3, 0, TAU); ctx.fill(); }
    }
    for (const g of L.geysers) if (g.x > v0 && g.x < v1) {
      ctx.fillStyle = '#5a6a7a'; ctx.beginPath(); ctx.ellipse(g.x, g.y, 52, 16, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#20303a'; ctx.beginPath(); ctx.ellipse(g.x, g.y - 4, 30, 8, 0, 0, TAU); ctx.fill();
      if (g.h > 0) {
        const gr = ctx.createLinearGradient(0, g.y - g.h, 0, g.y); gr.addColorStop(0, 'rgba(230,250,255,.2)'); gr.addColorStop(1, 'rgba(180,240,255,.85)');
        ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(g.x - 26, g.y); for (let y = g.y; y > g.y - g.h; y -= 20) ctx.lineTo(g.x - 26 - Math.sin(y * 0.05 + clock * 20) * 8, y); ctx.lineTo(g.x, g.y - g.h - 30); for (let y = g.y - g.h; y < g.y; y += 20) ctx.lineTo(g.x + 26 + Math.sin(y * 0.05 + clock * 20) * 8, y); ctx.fill();
      }
    }
    for (const j of L.jacks) if (j.x > v0 && j.x < v1) {
      const p = j.p, sh = j.shake ? Math.sin(clock * 60) * 3 : 0, x = p.x + sh;
      // spring + head pop out of the lid
      if (j.pop > 0) { const top = p.y - 130 * j.pop; ctx.strokeStyle = '#c0c0c8'; ctx.lineWidth = 5; ctx.beginPath(); for (let k = 0; k <= 8; k++) ctx.lineTo(x + p.w / 2 + (k % 2 ? 14 : -14), p.y - (p.y - top) * k / 8); ctx.stroke(); ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.arc(x + p.w / 2, top - 18, 24, 0, TAU); ctx.fill(); ctx.fillStyle = '#222'; ctx.fillRect(x + p.w / 2 - 10, top - 24, 6, 6); ctx.fillRect(x + p.w / 2 + 4, top - 24, 6, 6); }
      ctx.fillStyle = '#3a6ae8'; ctx.fillRect(x, p.y, p.w, p.h); ctx.fillStyle = '#ffd447'; ctx.fillRect(x, p.y, p.w, 10); ctx.fillStyle = '#ff4a6a';
      for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.arc(x + p.w * (k + 0.5) / 3, p.y + p.h * 0.6, 9, 0, TAU); ctx.fill(); }
      ctx.save(); ctx.translate(x + p.w + 6, p.y + p.h / 2); ctx.rotate(clock * (j.shake ? 20 : 3)); ctx.fillStyle = '#d8b04a'; ctx.fillRect(-3, -16, 6, 32); ctx.restore();
    }
    for (const r of L.dominos) for (const p of r.tiles) if (p.x > v0 && p.x < v1 && (p.tip || 0) < 1) {
      ctx.save(); ctx.translate(p.x + p.w, p.y + 120); ctx.rotate((p.tip || 0) * 1.45);
      ctx.fillStyle = p.c; rr(ctx, -p.w, -120, p.w, 120, 8); ctx.fill(); ctx.fillStyle = '#fff'; ctx.fillRect(-p.w + 6, -62, p.w - 12, 4);
      for (const [dx, dy] of [[0.3, -96], [0.7, -96], [0.5, -32]]) { ctx.beginPath(); ctx.arc(-p.w + p.w * dx, dy, 6, 0, TAU); ctx.fill(); }
      ctx.restore();
    }
    for (const p of L.tramps) if (p.ball && p.x + p.w > v0 && p.x < v1) {
      const r = p.w / 2, sq = (p.sq || 0) * 0.18, cx = p.x + r, cy = p.y + r;
      ctx.save(); ctx.translate(cx, cy + r * sq); ctx.scale(1 + sq, 1 - sq);
      const g = ctx.createRadialGradient(-r * 0.35, -r * 0.4, r * 0.1, 0, 0, r); g.addColorStop(0, '#ffffff'); g.addColorStop(0.25, p.c); g.addColorStop(1, '#2a1a3a');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r * 0.7, -2.6, -1.6); ctx.stroke();
      ctx.restore();
    }
    for (const s of L.freezes) if (s.x > v0 && s.x < v1) {
      const on = frozen(); ctx.fillStyle = '#3a4a6a'; rr(ctx, s.x - 40, s.y - 12, 80, 14, 6); ctx.fill();
      ctx.fillStyle = on ? '#9ae8ff' : '#e8f8ff'; ctx.beginPath(); ctx.arc(s.x, s.y - 34, 24, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a3a5a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(s.x, s.y - 34, 24, 0, TAU); ctx.moveTo(s.x, s.y - 34); ctx.lineTo(s.x, s.y - 50); ctx.moveTo(s.x, s.y - 34); ctx.lineTo(s.x + 12, s.y - 30); ctx.stroke();
    }
  }
  function drawFront() {
    const v0 = cam.x - 300, v1 = cam.x + W + 300;
    for (const m of L.mines) if (m.st !== 'gone' && m.x > v0 && m.x < v1) {
      const blink = m.st === 'arm' && Math.floor(clock * 14) % 2;
      ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.x, m.y + 30); ctx.lineTo(m.x, m.by + 400); ctx.stroke();
      ctx.fillStyle = blink ? '#ff4a4a' : '#3a3a4a';
      for (let k = 0; k < 8; k++) { const a = k * TAU / 8; ctx.beginPath(); ctx.arc(m.x + Math.cos(a) * 34, m.y + Math.sin(a) * 34, 7, 0, TAU); ctx.fill(); }
      ctx.beginPath(); ctx.arc(m.x, m.y, 30, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.arc(m.x - 10, m.y - 10, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = blink ? '#ffffff' : '#ff4a4a'; ctx.beginPath(); ctx.arc(m.x, m.y, 7, 0, TAU); ctx.fill();
    }
    for (const b of L.balloons) if (b.pop <= 0 && b.x > v0 && b.x < v1) {
      const y = b.y + Math.sin(clock * 2 + b.x) * 6;
      ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(b.x, y + 40); ctx.quadraticCurveTo(b.x + 10, y + 70, b.x, y + 100); ctx.stroke();
      ctx.fillStyle = b.col; ctx.beginPath(); ctx.ellipse(b.x, y, 34, 40, 0, 0, TAU); ctx.fill(); ctx.beginPath(); ctx.moveTo(b.x - 7, y + 44); ctx.lineTo(b.x + 7, y + 44); ctx.lineTo(b.x, y + 36); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.55)'; ctx.beginPath(); ctx.ellipse(b.x - 12, y - 14, 8, 12, -0.4, 0, TAU); ctx.fill();
    }
    for (const p of L.pteros) if (p.x > v0 - 200 && p.x < v1 + 200) drawPtero(p);
    for (const b of L.boulders) if (b.x > v0 && b.x < v1) {
      ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a);
      ctx.fillStyle = '#8a6a4a'; ctx.beginPath(); ctx.arc(0, 0, b.r, 0, TAU); ctx.fill(); ctx.fillStyle = '#6a4a30'; ctx.beginPath(); ctx.arc(-14, -10, 12, 0, TAU); ctx.arc(18, 14, 9, 0, TAU); ctx.arc(10, -24, 6, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#4a3020'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(0, 0, b.r - 2, 0, TAU); ctx.stroke(); ctx.restore();
    }
    // the coaster car under Retro
    if (P.rail && P.rail.coaster) {
      const a = Math.atan2(P.rail.y1 - P.rail.y0, P.rail.x1 - P.rail.x0);
      ctx.save(); ctx.translate(P.x, P.y); ctx.rotate(a); ctx.fillStyle = '#ff4a8a'; rr(ctx, -46, -40, 92, 42, 12); ctx.fill(); ctx.fillStyle = '#ffd447'; ctx.fillRect(-46, -40, 92, 8);
      ctx.fillStyle = '#2a1a3a'; ctx.beginPath(); ctx.arc(-26, 2, 10, 0, TAU); ctx.arc(26, 2, 10, 0, TAU); ctx.fill(); ctx.restore();
    }
    if (frozen()) {
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = 'rgba(120,200,255,.12)'; ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height); ctx.restore();
      ctx.fillStyle = '#9ae8ff'; ctx.font = 'bold 30px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('TIME FROZEN ' + L.frozenT.toFixed(1), P.x, P.y - 200);
    }
  }
  return { ALIAS, pre, update, drawBack, drawGround, drawFront, drawMover, get clock() { return clock; } };
})();
