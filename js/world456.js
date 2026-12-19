// The Adventures of Retro — Worlds 4, 5 and 6 stage mechanics
// World 4 (Neo Retro City): grind rails, express trains, zip lines, portals, shopping carts.
// World 5 (Wild Frontier): climbing ropes + rockfalls, sinking lava rafts + meteor showers, wind + lightning,
//   pressure switches + timed temple gates, Ferris wheels + propeller fans.
// World 6 (The Source): dimension rifts, boost rings, wall-jump towers, paint gels, and the final remix.
'use strict';
const W4 = (() => {
  let clock = 0, riftFlash = 0;
  Object.assign(W2.CENTRED, { pigeon: 1, kite: 1, propbot: 1, spider: 1 });
  const near = x => Math.abs(x - cam.x - W / 2) < W;
  const body = () => { const h = ph(); return [P.y - h, P.y]; };
  const bodyDist = (cx, cy) => { const [t0, t1] = body(); return Math.hypot(P.x - cx, clamp(cy, t0, t1) - cy); };
  const lineY = (r, x) => r.y0 + (r.y1 - r.y0) * (x - r.x0) / (r.x1 - r.x0);
  const groundY = x => { const f = floorAt(x, -2000, 4, 0); return f ? f.y : 600; };
  const SC = { skater: 0.34, rat: 0.26, pigeon: 0.3, dancer: 0.4, mole: 0.32, lizard: 0.38, kite: 0.3, mummy: 0.38, propbot: 0.32, pixel: 0.3, rc: 0.3, spider: 0.3, brush: 0.38 };

  // ================= player states =================
  // Called from updatePlayer before normal movement. true = fully handled this step; 'lock' = ignore left/right input.
  function pre(dt, L_, R_, D_) {
    P.rcd = Math.max(0, (P.rcd || 0) - dt); P.wlock = Math.max(0, (P.wlock || 0) - dt);
    P.px0 = P.x; P.py0 = P.y;
    if (P.rail) return grind(dt);
    if (P.zip) return zipUpdate(dt);
    if (P.rope) return ropeUpdate(dt, L_, R_);
    if (P.cart) {
      if (inp.dp || P.hurtT > 0) { bail(false); }
      else if (P.ground) {
        const d = P.cart.dir, w = wallHit(P.x + d * 14, P.y, HW, ph(), d);
        if (w && w !== 'hf' && w.type === 'brick') { breakBrick(w); addScore(100, w.x + 32, w.y); }
        else if (w) bail(true);
      }
    }
    if (!P.ground && L.grips.length && P.hurtT <= 0) { const r = wallJump(dt, L_, R_); if (r) return r; }
    return P.wlock > 0 ? 'lock' : false;
  }
  // ---- grind rails ----
  function grind(dt) {
    const r = P.rail, a = Math.atan2(r.y1 - r.y0, r.x1 - r.x0);
    if (Math.abs(P.rs) < 520) P.rs = (P.rs < 0 ? -1 : 1) * 520;
    P.rs = clamp(P.rs + G * 0.5 * Math.sin(a) * dt, -1350, 1350);
    P.x += P.rs * Math.cos(a) * dt; P.dir = P.rs < 0 ? -1 : 1; P.ground = false; P.ball = false;
    if (Math.random() < dt * 45) part({ x: P.x - P.dir * 8, y: lineY(r, P.x), vx: -P.dir * rnd(80, 260), vy: rnd(-260, -60), g: 1200, life: 0.35, s: rnd(2, 4), col: Math.random() < 0.5 ? '#ffe27a' : '#ffffff', k: 'spark' });
    if (P.jumpBuf > 0) { P.jumpBuf = 0; leaveRail(a, true); return true; }
    if (P.x < r.x0 || P.x > r.x1) { leaveRail(a, false); return true; }
    P.y = lineY(r, P.x); P.vx = P.rs * Math.cos(a); P.vy = P.rs * Math.sin(a);
    if (P.y > L.deathY) die();
    return true;
  }
  function leaveRail(a, jump) {
    P.vx = P.rs * Math.cos(a); P.vy = P.rs * Math.sin(a) - (jump ? JUMP : 0);
    P.rail = null; P.rcd = 0.25; P.ground = false; P.jumping = jump; P.airSpun = false;
    if (jump) { Sound.fx('jump'); dust(P.x, P.y, 3); }
  }
  // ---- zip lines ----
  function zipUpdate(dt) {
    const z = P.zip, a = Math.atan2(z.y1 - z.y0, z.x1 - z.x0);
    P.zs = Math.min(1250, P.zs + 1500 * Math.sin(a) * dt);
    P.x += P.zs * Math.cos(a) * dt; P.dir = 1; P.ground = false; P.ball = false;
    P.vx = P.zs * Math.cos(a); P.vy = P.zs * Math.sin(a);
    if (Math.random() < dt * 30) part({ x: P.x, y: lineY(z, P.x), vx: rnd(-200, -60), vy: rnd(-120, 60), g: 900, life: 0.3, s: rnd(2, 3.5), col: '#ffe27a', k: 'spark' });
    if (P.jumpBuf > 0) { P.jumpBuf = 0; P.zip = null; P.rcd = 0.3; P.vy -= 820; P.jumping = true; P.airSpun = false; Sound.fx('jump'); return true; }
    if (P.x > z.x1 - 6) { P.zip = null; P.rcd = 0.3; P.airSpun = false; return true; }
    P.y = lineY(z, P.x) + 104;
    return true;
  }
  // ---- climbing ropes ----
  function ropeUpdate(dt, L_, R_) {
    const r = P.rope; P.ground = false; P.ball = false; P.vx = 0; P.vy = 0;
    if (inp.u) { P.y -= 280 * dt; P.anim += dt * 6; }
    if (inp.d) { P.y += 340 * dt; P.anim += dt * 6; }
    P.y = Math.max(P.y, r.y0 + 170);
    if (R_) P.dir = 1; else if (L_) P.dir = -1;
    P.x = r.x + Math.sin(clock * 2 + r.x) * 3;
    if (P.jumpBuf > 0 && !inp.u) {
      P.jumpBuf = 0; P.rope = null; P.rcd = 0.28; P.vx = (R_ ? 1 : L_ ? -1 : P.dir) * 430; P.vy = -820; P.jumping = true; P.airSpun = false; Sound.fx('jump'); return true;
    }
    if (P.y - 70 > r.y1) { P.rope = null; P.rcd = 0.35; }
    return true;
  }
  // ---- wall jumps (only on grip-tape walls inside grip zones) ----
  function wallJump(dt, L_, R_) {
    if (!L.grips.some(g => P.x > g.x0 && P.x < g.x1 && P.y > g.y0 && P.y - 60 < g.y1)) { P.wallS = 0; return false; }
    let s = 0; for (const d of [1, -1]) if (wallHit(P.x + d * 5, P.y, HW, ph(), d)) s = d;
    P.wallS = s;
    if (!s) return false;
    if (P.jumpBuf > 0 && P.vy > -500) {
      P.jumpBuf = 0; P.vx = -s * 560; P.vy = -1010; P.dir = -s; P.jumping = true; P.airSpun = false; P.ball = false; P.wlock = 0.17;
      Sound.fx('jump'); dust(P.x + s * HW, P.y - 40, 4, -s); sparkle(P.x + s * HW, P.y - 60, 5, '#fff3b0', 160);
      return 'lock';
    }
    if ((s > 0 ? R_ : L_) && P.vy > 0) { P.vy = Math.min(P.vy, 170); P.dir = -s; if (Math.random() < dt * 14) dust(P.x + s * HW, P.y - 30, 1, s); }
    return false;
  }
  function bail(crash) {
    const d = P.cart.dir; P.cart = null; P.ground = false; P.vy = crash ? -720 : -640; P.vx = crash ? -d * 220 : P.gs * 0.5; P.gs = 0; P.jumping = false;
    if (crash) { Sound.fx('brick'); cam.shake = Math.max(cam.shake, 8); popup(P.x, P.y - 150, 'CRASH!', '#ffd447'); for (let i = 0; i < 10; i++) part({ x: P.x + d * 30, y: P.y - 30, vx: rnd(-300, 300), vy: rnd(-700, -200), g: G, life: 1, s: rnd(6, 12), col: i % 2 ? '#c8d0e0' : '#7a8498', k: 'debris', vr: rnd(-12, 12) }); }
    else Sound.fx('spin');
  }

  // ================= enemies =================
  function enemy(e, dt) {
    if (F7.OWN[e.type]) return;
    const dx = P.x - e.x, t = W7.ALIAS[e.type] || e.type;
    if (!SC[t]) return;
    const edge = () => { const a = floorAt(e.x + e.dir * 34, e.y - 24, 4); return !a || a.y > e.y + 30; };
    if (t === 'skater') {
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(0.5, 1.5); }
      e.vx = e.dir * 300; e.cd -= dt;
      if (e.ground && e.cd <= 0) { e.vy = -620; e.ground = false; e.cd = rnd(1.2, 2); }
      const w = bodyMove(e, dt, 26, 60, 0); if (w) e.dir *= -1; else if (e.ground && edge()) e.dir *= -1;
    } else if (t === 'rat') {
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(0.2, 0.8); e.run = 0; }
      e.cd -= dt;
      if (e.run > 0) { e.run -= dt; e.vx = e.dir * 390; } else { e.vx = 0; if (e.cd <= 0 && Math.abs(dx) < 620 && !P.dead) { e.dir = sgn(dx) || -1; e.run = 0.55; e.cd = 1.1; } }
      const w = bodyMove(e, dt, 24, 36, 0); if (w || (e.ground && e.vx && edge())) { e.dir *= -1; e.run = 0; }
    } else if (t === 'pigeon') {
      if (!e.init) { e.init = 1; if (!e.ay) e.ay = e.y - 230; e.ax = e.x; e.y = e.ay; }
      e.x = e.ax + Math.sin(e.t * 0.6) * 320; e.y = e.ay + Math.sin(e.t * 3) * 14; e.dir = Math.cos(e.t * 0.6) > 0 ? 1 : -1;
    } else if (t === 'dancer') {
      if (!e.init) { e.init = 1; e.ground = true; e.ph0 = rnd(0, 2.6); }
      const u = (e.t + e.ph0) % 2.8; e.spin = u < 1.5; e.snap = e.spin;
      e.vx = e.spin ? (sgn(dx) || -1) * 230 : 0; if (!e.spin) e.dir = sgn(dx) || -1;
      const w = bodyMove(e, dt, 22, 66, 0); if (w || (e.ground && e.vx && edge())) e.x -= e.vx * dt;
    } else if (t === 'mole') {
      if (!e.init) { e.init = 1; e.st = 'hid'; e.k = 0; e.cd = 0; e.hidden = true; }
      e.cd -= dt; e.dir = sgn(dx) || -1;
      if (e.st === 'hid') { e.k = Math.max(0, e.k - dt / 0.3); if (e.cd <= 0 && Math.abs(dx) < 280 && !P.dead) { e.st = 'up'; e.cd = 1.5; if (near(e.x)) { Sound.fx('pop'); dust(e.x, e.y, 5); } } }
      else { e.k = Math.min(1, e.k + dt / 0.25); if (e.cd <= 0) { e.st = 'hid'; e.cd = 1.3; } }
      e.hidden = e.k < 0.45;
    } else if (t === 'lizard') {
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(1, 2.4); }
      e.cd -= dt; e.spit = Math.max(0, (e.spit || 0) - dt);
      if (e.spit > 0) e.vx = 0; else { e.dir = sgn(dx) || -1; e.vx = Math.abs(dx) < 700 ? e.dir * 55 : 0; }
      if (e.cd <= 0 && Math.abs(dx) < 650 && !P.dead) { e.cd = 2.6; e.spit = 0.5; L.eshots.push({ x: e.x + e.dir * 44, y: e.y - 26, vx: e.dir * 380, t: 0 }); if (near(e.x)) Sound.fx('shoot'); }
      const w = bodyMove(e, dt, 30, 34, 0); if (w || (e.ground && e.vx && edge())) e.x -= e.vx * dt;
    } else if (t === 'kite') {
      if (!e.init) { e.init = 1; if (!e.ay) e.ay = e.y - 260; e.ax = e.x; e.y = e.ay; e.mode = 'fly'; e.cd = 2; }
      e.cd -= dt;
      if (e.mode === 'fly') {
        e.x = lerp(e.x, e.ax + Math.sin(e.t * 0.8) * 240, Math.min(1, dt * 3)); e.y = lerp(e.y, e.ay + Math.sin(e.t * 1.6) * 50, Math.min(1, dt * 3)); e.dir = Math.cos(e.t * 0.8) > 0 ? 1 : -1;
        if (e.cd <= 0 && Math.abs(dx) < 360 && !P.dead) { e.mode = 'dive'; e.tx = P.x; e.ty = P.y - 60; e.cd = 0.9; }
      } else if (e.mode === 'dive') { e.x = lerp(e.x, e.tx, Math.min(1, dt * 3.2)); e.y = lerp(e.y, e.ty, Math.min(1, dt * 3.2)); if (e.cd <= 0) { e.mode = 'fly'; e.cd = 3; } }
    } else if (t === 'mummy') {
      if (!e.init) { e.init = 1; e.ground = true; e.hp = 2; }
      e.dir = sgn(dx) || -1; e.vx = Math.abs(dx) < 700 ? e.dir * (e.hp > 1 ? 48 : 210) : 0;
      const w = bodyMove(e, dt, 24, 66, 0); if (w || (e.ground && e.vx && edge())) e.x -= e.vx * dt;
    } else if (t === 'propbot') {
      if (!e.init) { e.init = 1; if (!e.ay) e.ay = e.y - 240; e.ax = e.x; e.y = e.ay; }
      e.x = lerp(e.x, e.ax + Math.sin(e.t * 0.7) * 140, Math.min(1, dt * 2)); e.dir = sgn(dx) || -1;
      const ty = Math.abs(dx) < 220 && !P.dead ? Math.min(P.y - 90, e.ay + 260) : e.ay;
      e.y += clamp(ty - e.y, -150 * dt, 150 * dt) + Math.sin(e.t * 5) * 0.4;
    } else if (t === 'pixel') {
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(1, 2.4); e.dash = 0; }
      e.cd -= dt; e.dash = Math.max(0, e.dash - dt);
      if (e.cd <= 0 && Math.abs(dx) < 520 && !P.dead) { e.dir = sgn(dx) || -1; e.dash = 0.45; e.cd = 2.4; if (near(e.x)) Sound.fx('charge'); }
      e.vx = e.dir * (e.dash > 0 ? 470 : 70);
      const w = bodyMove(e, dt, 30, 40, 0); if (w || (e.ground && edge())) { e.dir *= -1; e.dash = 0; }
    } else if (t === 'rc') {
      if (!e.init) { e.init = 1; e.ground = true; }
      const want = Math.abs(dx) < 800 && !P.dead ? sgn(dx) || -1 : e.dir;
      e.vx = clamp(e.vx + want * 760 * dt, -470, 470); if (want !== sgn(e.vx) && Math.abs(e.vx) > 200 && Math.random() < dt * 20) dust(e.x, e.y, 1, sgn(e.vx));
      e.dir = sgn(e.vx) || e.dir;
      const w = bodyMove(e, dt, 32, 36, 0); if (w) e.vx = -e.vx * 0.5; else if (e.ground && edge()) e.vx = -e.vx * 0.3;
    } else if (t === 'spider') {
      if (!e.init) { e.init = 1; e.ax = e.x; e.ay = e.ay || e.y - 200; e.range = e.range || 300; }
      e.y = e.ay + (0.5 - 0.5 * Math.cos(e.t * 1.2)) * e.range; e.x = e.ax; e.dir = -1;
    } else if (t === 'brush') {
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(0.4, 1.2); }
      if (e.ground) { e.vx = 0; e.cd -= dt; if (e.cd <= 0 && Math.abs(dx) < 650 && !P.dead) { e.dir = sgn(dx) || -1; e.vy = -760; e.vx = e.dir * 220; e.ground = false; e.cd = 1.1; } }
      const was = !e.ground, w = bodyMove(e, dt, 20, 62, 0); if (w) e.vx = -e.vx;
      if (was && e.ground && near(e.x)) for (let i = 0; i < 6; i++) part({ x: e.x, y: e.y - 4, vx: rnd(-220, 220), vy: rnd(-360, -120), g: G, life: 0.6, s: rnd(4, 8), col: ['#ff4ab0', '#3ad0ff', '#ffe066', '#7dff8a'][i % 4], k: 'spark' });
    }
  }
  // second stomp on a mummy unwraps it instead of killing it
  function hit(e) { e.hitT = 0.4; popup(e.x, e.y - 110, e.hitTxt || 'UNWRAPPED!', '#ffe0a0'); for (let i = 0; i < 8; i++) part({ x: e.x, y: e.y - 50, vx: rnd(-260, 260), vy: rnd(-420, -120), g: G, life: 0.9, s: rnd(6, 12), col: '#5a3a20', k: 'debris', vr: rnd(-12, 12) }); }

  // ================= world update =================
  function update(dt) {
    clock += dt; riftFlash = Math.max(0, riftFlash - dt * 3);
    const live = !P.dead && state === 'play';
    // catch rails, zip lines and ropes
    if (live && !P.ground && !P.rail && !P.zip && !P.rope && P.rcd <= 0 && !P.cannon && !P.vine) {
      if (P.vy >= 0) for (const r of L.rails) {
        if (P.x < r.x0 || P.x > r.x1 || P.px0 < r.x0 - 40 || P.px0 > r.x1 + 40) continue;
        const ry = lineY(r, P.x), ry0 = lineY(r, clamp(P.px0, r.x0, r.x1));
        if (P.py0 <= ry0 + 6 && P.y >= ry - 1) {
          const a = Math.atan2(r.y1 - r.y0, r.x1 - r.x0); P.rail = r; P.y = ry; P.rs = P.vx * Math.cos(a) + P.vy * Math.sin(a);
          if (Math.abs(P.rs) < 520) P.rs = (P.vx < 0 || (P.vx === 0 && P.dir < 0) ? -1 : 1) * 520;
          P.rolling = P.ball = false; P.loop = null; Sound.fx('skid'); sparkle(P.x, ry, 8, '#ffe27a', 220); addScore(50); break;
        }
      }
      for (const z of L.zips) {
        if (P.rail || P.x < z.x0 + 8 || P.x > z.x1 - 30) continue;
        if (Math.abs(P.y - 104 - lineY(z, P.x)) < 34) { const a = Math.atan2(z.y1 - z.y0, z.x1 - z.x0); P.zip = z; P.zs = Math.max(260, P.vx * Math.cos(a) + P.vy * Math.sin(a)); P.ball = false; P.loop = null; Sound.fx('select'); break; }
      }
      for (const r of L.ropes) {
        if (P.rail || P.zip) break;
        if (Math.abs(P.x - r.x) < 26 && P.y - 50 > r.y0 && P.y - 100 < r.y1) { P.rope = r; P.vx = P.vy = 0; P.ball = false; P.loop = null; Sound.fx('select'); break; }
      }
    }
    // stage tips handled by W1 (L.tips)
    // ---- shopping carts ----
    for (const c of L.carts) if (live && !c.used && !P.cart && P.ground && Math.abs(P.x - c.x) < 46 && Math.abs(P.y - c.y) < 30) {
      c.used = true; P.cart = { dir: P.dir || 1 }; P.gs = P.cart.dir * Math.max(Math.abs(P.gs), 500); Sound.fx('power'); popup(P.x, P.y - 160, 'CART RAMPAGE!', '#ffd447');
    }
    if (P.cart && P.ground && live) { const d = P.cart.dir; P.gs = d * Math.max(d * P.gs, 780); P.dir = d; P.ball = false; P.rolling = false; if (Math.random() < dt * 20) dust(P.x - d * 30, P.y, 1, d); }
    if (P.cart && P.dead) P.cart = null;
    // ---- express trains ----
    for (const tr of L.trains) {
      const len = tr.x1 - tr.x0 + 2600, u = (clock + tr.ph) % tr.per, run = u - tr.warn;
      tr.warning = u < tr.warn; tr.head = run >= 0 && run * 2400 < len ? tr.x0 - 1300 + run * 2400 : null;
      if (tr.warning && Math.floor(u * 4) !== Math.floor((u - dt) * 4) && Math.abs(P.x - (tr.x0 + tr.x1) / 2) < (tr.x1 - tr.x0) / 2 + 600) Sound.fx('select');
      if (tr.head !== null) {
        if (!tr.honk) { tr.honk = true; if (Math.abs(P.x - (tr.x0 + tr.x1) / 2) < (tr.x1 - tr.x0) / 2 + 800) { Sound.fx('boom'); cam.shake = Math.max(cam.shake, 6); } }
        const a = tr.head - 1200, b = tr.head;
        if (live && P.x > a && P.x < b && P.x > tr.x0 - TUN && P.x < tr.x1 + TUN && P.y > tr.y - 170) hurt({ x: P.x - 1 });
        for (const e of L.enemies) if (e.alive && e.x > a && e.x < b && e.y > tr.y - 170 && e.x > tr.x0 && e.x < tr.x1) killEnemy(e, true);
      } else tr.honk = false;
    }
    // ---- portals ----
    P.pcd = Math.max(0, (P.pcd || 0) - dt);
    if (live && P.pcd <= 0) for (const pr of L.portals) {
      for (const [a, b] of [[pr.a, pr.b], [pr.b, pr.a]]) {
        if (bodyDist(a.x, a.y) > 46) continue;
        const sp = Math.max(Math.hypot(P.ground ? P.gs : P.vx, P.ground ? 0 : P.vy), b.ey < 0 ? 1050 : 800);
        P.x = b.x + b.ex * 56; P.y = b.y + b.ey * 56 + 56; P.vx = b.ex * sp; P.vy = b.ey * sp - (b.ey === 0 ? 260 : 0);
        P.ground = false; P.loop = null; P.rail = P.zip = P.rope = null; P.jumping = false; P.airSpun = false; P.pcd = 0.5; pr.flash = 1;
        Sound.fx('zap'); sparkle(a.x, a.y, 12, pr.col, 260); sparkle(b.x, b.y, 16, pr.col, 320); cam.shake = Math.max(cam.shake, 3);
        break;
      }
      if (P.pcd > 0) break;
    }
    for (const pr of L.portals) pr.flash = Math.max(0, (pr.flash || 0) - dt * 2);
    // ---- sinking lava rafts ----
    for (const p of L.rafts) {
      if (P.ground && P.onP === p && live) { p.y += 62 * dt; if (Math.random() < dt * 6) part({ x: p.x + rnd(0, p.w), y: p.y + p.h, vx: 0, vy: -rnd(30, 80), life: 0.8, s: rnd(10, 18), col: 'rgba(255,140,60,', k: 'dust' }); }
      else p.y = Math.max(p.by, p.y - 40 * dt);
    }
    // ---- meteor showers ----
    for (const z of L.meteorZones) {
      if (!live || P.x < z.x0 || P.x > z.x1) continue;
      z.cd = (z.cd ?? 0.6) - dt;
      if (z.cd <= 0) { z.cd = z.every || 1.25; const tx = P.x + (P.ground ? P.gs : P.vx) * 0.9 + rnd(-110, 170); L.meteors.push({ x: tx, y: groundY(tx), t: 0 }); }
    }
    for (const m of L.meteors) {
      m.t += dt;
      if (!m.hit && m.t >= 1.1) {
        m.hit = true; if (near(m.x)) { Sound.fx('boom'); cam.shake = Math.max(cam.shake, 7); }
        for (let i = 0; i < 12; i++) part({ x: m.x, y: m.y - 10, vx: rnd(-320, 320), vy: rnd(-620, -160), g: G, life: 0.9, s: rnd(6, 13), col: i % 3 ? '#2a1a1a' : '#ff8a2a', k: 'debris', vr: rnd(-10, 10) });
        for (let i = 0; i < 6; i++) part({ x: m.x + rnd(-40, 40), y: m.y - 20, vx: rnd(-80, 80), vy: rnd(-160, -40), life: 0.8, s: rnd(20, 34), col: 'rgba(255,150,60,', k: 'dust' });
        if (live && Math.abs(P.x - m.x) < 78 && P.y > m.y - 150 && P.y < m.y + 60) hurt(m);
      }
    }
    L.meteors = L.meteors.filter(m => m.t < 1.6);
    // ---- wind ----
    L.wind = 0;
    for (const w of L.winds) {
      if (P.x < w.x0 || P.x > w.x1) continue;
      const u = ((clock + w.ph) % w.per) / w.per; w.u = u;
      L.wind = u < 0.42 ? 1 : u > 0.5 && u < 0.92 ? -1 : 0; L.windW = w;
      if (L.wind && live) {
        const F = L.wind * (w.f || 950);
        if (P.ground) P.gs = clamp(P.gs + F * 0.75 * dt, -640, 640); else if (!P.rail && !P.zip && !P.rope) P.vx = clamp(P.vx + F * dt, -660, 660);
      }
      if (L.wind && Math.random() < dt * 40) part({ x: cam.x + (L.wind > 0 ? -20 : W + 20), y: cam.y + rnd(40, H - 60), vx: L.wind * rnd(900, 1400), vy: rnd(-30, 30), life: 1.2, s: rnd(30, 70), col: 'rgba(230,240,255,.55)', k: 'streak' });
    }
    // ---- lightning ----
    for (const z of L.boltZones) {
      if (!live || P.x < z.x0 || P.x > z.x1) continue;
      z.cd = (z.cd ?? 1) - dt;
      if (z.cd <= 0) { z.cd = z.every || 1.7; const bx = P.x + (P.ground ? P.gs : P.vx) * 0.55 + rnd(-70, 90); L.bolts.push({ x: bx, y: groundY(bx), t: 0 }); }
    }
    for (const b of L.bolts) {
      b.t += dt;
      if (!b.hit && b.t >= 0.95) { b.hit = true; if (near(b.x)) { Sound.fx('zap'); cam.shake = Math.max(cam.shake, 6); } sparkle(b.x, b.y - 10, 14, '#d8f0ff', 380); if (live && Math.abs(P.x - b.x) < 52 && P.y > b.y - 200) hurt(b); }
    }
    L.bolts = L.bolts.filter(b => b.t < 1.25);
    // ---- pressure switches + timed gates ----
    for (const s of L.switches) {
      if (!s.on && live && P.ground && Math.abs(P.x - s.x) < 44 && Math.abs(P.y - s.y) < 12) {
        s.on = true; s.left = s.time; Sound.fx('check'); popup(s.x, s.y - 150, 'GATES OPEN! ' + s.time + 's', '#ffe27a'); cam.shake = Math.max(cam.shake, 4);
      }
      if (s.on) {
        const before = Math.ceil(s.left); s.left -= dt;
        if (Math.ceil(s.left) !== before && s.left > 0) Sound.fx(s.left < 2.5 ? 'zap' : 'select');
        if (s.left <= 0) { const blocked = s.gates.some(g => Math.abs(P.x - (g.x + g.w / 2)) < g.w / 2 + HW + 4); if (!blocked) { s.on = false; Sound.fx('bump'); } }
      }
      for (const g of s.gates) {
        g.open = clamp(g.open + (s.on ? dt * 3 : -dt * 4), 0, 1);
        const i = L.solids.indexOf(g); if (g.open > 0.85 && i >= 0) L.solids.splice(i, 1); else if (g.open <= 0.85 && i < 0) L.solids.push(g);
      }
    }
    // ---- Ferris wheels ----
    for (const wh of L.wheels) {
      const a0 = clock * TAU / wh.per * (wh.dir || 1);
      wh.cars.forEach((m, i) => { const a = a0 + i * TAU / wh.cars.length; m.bx = wh.cx + Math.cos(a) * wh.r - m.w / 2; m.by = wh.cy + Math.sin(a) * wh.r; });
    }
    // ---- dimension rifts ----
    for (const r of L.rifts) {
      const inside = live && bodyDist(r.x, r.y) < r.r + HW;
      if (inside && !r.in) setDim(!L.dimB, r);
      r.in = inside;
    }
    // ---- boost rings ----
    for (const r of L.rings) {
      r.cd = Math.max(0, (r.cd || 0) - dt); r.hit = Math.max(0, (r.hit || 0) - dt * 2);
      if (!live || r.cd > 0 || Math.hypot(P.x - r.x, P.y - 56 - r.y) > 62) continue;
      const sp = r.sp || 1500; P.x = r.x; P.y = r.y + 56; P.vx = Math.cos(r.a) * sp; P.vy = Math.sin(r.a) * sp;
      P.ground = false; P.loop = null; P.rail = P.zip = P.rope = null; P.ball = true; P.airSpun = false; P.jumping = false; r.cd = 0.5; r.hit = 1;
      Sound.fx('release'); addScore(100, r.x, r.y - 70); sparkle(r.x, r.y, 14, '#ffe27a', 320); cam.shake = Math.max(cam.shake, 3);
    }
    // ---- paint gels ----
    if (live && P.ground && L.paints.length) {
      const pt = L.paints.find(p => P.x > p.x0 && P.x < p.x1 && Math.abs(P.y - L.gy(P.x)) < 6);
      if (pt && pt.kind === 'speed') {
        const d = inp.r ? 1 : inp.l ? -1 : sgn(P.gs);
        if (d) { P.gs = clamp(P.gs + d * 2600 * dt, -1180, 1180); P.turbo = 1; if (Math.random() < dt * 30) part({ x: P.x - d * 20, y: P.y - 6, vx: -d * rnd(100, 300), vy: rnd(-200, -60), g: 1500, life: 0.4, s: rnd(3, 6), col: '#3ad0ff', k: 'spark' }); }
      } else if (pt && pt.kind === 'bounce') {
        P.ground = false; P.vy = inp.j ? -1420 : -1240; P.vx = P.gs; P.y -= 2; P.jumping = false; P.airSpun = false; P.ball = false; P.rolling = false; P.sq = 1.3; P.onP = P.onM = null;
        Sound.fx('spring'); for (let i = 0; i < 8; i++) part({ x: P.x, y: P.y, vx: rnd(-260, 260), vy: rnd(-420, -120), g: G, life: 0.6, s: rnd(4, 8), col: '#ff4ab0', k: 'spark' });
      }
    }
  }
  function setDim(b, r) {
    L.dimB = b; riftFlash = 1; Sound.fx('zap'); cam.shake = Math.max(cam.shake, 4);
    if (r) sparkle(r.x, r.y, 16, b ? '#7af6ff' : '#ff6ad8', 320);
    for (const p of L.plats) if (p.dim) p.off = (p.dim === 'B') !== L.dimB;
    if (P.ground && P.onP && P.onP.off) { P.ground = false; P.vx = P.gs; P.vy = 0; P.onP = null; } else if (P.onP && P.onP.off) P.onP = null;
  }

  // ================= drawing =================
  function drawRail(r) {
    ctx.strokeStyle = '#3a3448'; ctx.lineWidth = 6;
    for (let x = r.x0 + 30; x < r.x1; x += 190) { const y = lineY(r, x); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, Math.min(groundY(x), y + 260)); ctx.stroke(); }
    ctx.lineCap = 'round'; ctx.strokeStyle = '#2a2436'; ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(r.x0, r.y0 + 2); ctx.lineTo(r.x1, r.y1 + 2); ctx.stroke();
    ctx.strokeStyle = '#d8dcec'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(r.x0, r.y0); ctx.lineTo(r.x1, r.y1); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(r.x0, r.y0 - 2); ctx.lineTo(r.x1, r.y1 - 2); ctx.stroke(); ctx.lineCap = 'butt';
  }
  function drawZip(z) {
    for (const [x, y] of [[z.x0, z.y0], [z.x1, z.y1]]) { ctx.fillStyle = '#3a3048'; ctx.fillRect(x - 7, y - 30, 14, groundY(x) - y + 30); ctx.fillStyle = '#ff3d6e'; ctx.beginPath(); ctx.arc(x, y - 34, 7, 0, TAU); ctx.fill(); if (Math.sin(clock * 5 + x) > 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glowPink, x - 22, y - 56, 44, 44); ctx.restore(); } }
    ctx.strokeStyle = '#1a1424'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(z.x0, z.y0); ctx.lineTo(z.x1, z.y1); ctx.stroke();
    if (P.zip === z) { const y = lineY(z, P.x); ctx.fillStyle = '#ffd447'; rr(ctx, P.x - 14, y - 8, 28, 14, 5); ctx.fill(); ctx.strokeStyle = '#1a1424'; ctx.lineWidth = 2; ctx.stroke(); }
    else { const x = z.x0 + 34, y = lineY(z, x); ctx.fillStyle = '#ffd447'; rr(ctx, x - 14, y - 8, 28, 14, 5); ctx.fill(); ctx.strokeStyle = '#1a1424'; ctx.lineWidth = 2; ctx.stroke(); ctx.strokeStyle = '#ffd447'; ctx.beginPath(); ctx.moveTo(x, y + 6); ctx.lineTo(x, y + 30); ctx.stroke(); }
  }
  function drawRope(r) {
    const sw = Math.sin(clock * 2 + r.x) * 3;
    ctx.fillStyle = '#4a3420'; ctx.fillRect(r.x - 26, r.y0 - 14, 52, 14);
    ctx.strokeStyle = '#7a5428'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(r.x, r.y0); ctx.quadraticCurveTo(r.x + sw * 2, (r.y0 + r.y1) / 2, r.x + sw, r.y1); ctx.stroke();
    ctx.strokeStyle = '#c8954a'; ctx.lineWidth = 2; for (let y = r.y0 + 20; y < r.y1; y += 26) { ctx.beginPath(); ctx.moveTo(r.x - 4, y); ctx.lineTo(r.x + 4, y + 8); ctx.stroke(); }
    ctx.fillStyle = '#7a5428'; ctx.beginPath(); ctx.arc(r.x + sw, r.y1, 7, 0, TAU); ctx.fill();
  }
  function drawTrack(tr) {
    const y = tr.y;
    const t0 = tr.x0 - TUN, t1 = tr.x1 + TUN;
    ctx.fillStyle = '#3a2e2a'; for (let x = t0; x < t1; x += 46) ctx.fillRect(x, y - 6, 26, 8);
    ctx.fillStyle = '#b8b8c8'; ctx.fillRect(t0, y - 10, t1 - t0, 4);
    for (const x of [tr.x0 - 40, tr.x1 + 40]) {
      ctx.fillStyle = '#2a2436'; ctx.fillRect(x - 5, y - 210, 10, 210); rr(ctx, x - 16, y - 250, 32, 50, 8); ctx.fill();
      const on = tr.warning && Math.floor(clock * 8) % 2, lit = tr.head !== null;
      ctx.fillStyle = on || lit ? '#ff3a3a' : '#4a1a1a'; ctx.beginPath(); ctx.arc(x, y - 236, 9, 0, TAU); ctx.fill();
      ctx.fillStyle = !tr.warning && !lit ? '#5aff8a' : '#1a3a24'; ctx.beginPath(); ctx.arc(x, y - 214, 7, 0, TAU); ctx.fill();
      if (on || lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glowPink, x - 40, y - 276, 80, 80); ctx.restore(); }
    }
    if (tr.warning && Math.floor(clock * 4) % 2 && Math.abs(P.x - (tr.x0 + tr.x1) / 2) < (tr.x1 - tr.x0) / 2 + 400) txt('TRAIN COMING!', cam.x + W / 2, cam.y + 150, 34, { align: 'center', fill: '#ff5a5a', lw: 7 });
  }
  // the express only exists between its two tunnels, so it never shows over the gaps next to the tracks
  const TUN = 230;
  function drawTunnel(x, y, side) {
    // dark mouth, then a brick archway Retro walks under
    const g = ctx.createLinearGradient(x, 0, x - side * 70, 0); g.addColorStop(0, 'rgba(8,4,14,.95)'); g.addColorStop(1, 'rgba(8,4,14,0)');
    ctx.fillStyle = g; ctx.fillRect(side > 0 ? x - 70 : x, y - 230, 70, 230);
    ctx.fillStyle = '#5a3a48'; ctx.strokeStyle = '#2a1424'; ctx.lineWidth = 4;
    ctx.fillRect(x - 24, y - 236, 48, 236); ctx.strokeRect(x - 24, y - 236, 48, 236);
    rr(ctx, x - 40, y - 270, 80, 44, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ff3d6e'; ctx.fillRect(x - 30, y - 256, 60, 6);
    ctx.strokeStyle = 'rgba(30,14,30,.6)'; ctx.lineWidth = 2; for (let yy = y - 210; yy < y; yy += 28) { ctx.beginPath(); ctx.moveTo(x - 24, yy); ctx.lineTo(x + 24, yy); ctx.stroke(); }
  }
  function drawTrain(tr) {
    const y = tr.y, t0 = tr.x0 - TUN, t1 = tr.x1 + TUN;
    if (tr.head !== null && tr.head > t0 && tr.head - 3 * 410 < t1) {
      ctx.save(); ctx.beginPath(); ctx.rect(t0, y - 420, t1 - t0, 460); ctx.clip(); drawTrainCars(tr); ctx.restore();
    }
    drawTunnel(t0, y, 1); drawTunnel(t1, y, -1);
  }
  function drawTrainCars(tr) {
    const y = tr.y, b = tr.head, n = 3;
    for (let k = 0; k < n; k++) {
      const x1 = b - k * 410, x0 = x1 - 400; if (x1 < cam.x - 50 || x0 > cam.x + W + 50) continue;
      const g = ctx.createLinearGradient(0, y - 180, 0, y); g.addColorStop(0, '#e8eef8'); g.addColorStop(0.55, '#b8c4d8'); g.addColorStop(1, '#6a7490');
      ctx.fillStyle = g; rr(ctx, x0, y - 180, 400, 168, k === 0 ? 30 : 10); ctx.fill();
      ctx.fillStyle = '#ff3d6e'; ctx.fillRect(x0, y - 92, 400, 14); ctx.fillStyle = '#2ad0ff'; ctx.fillRect(x0, y - 74, 400, 6);
      ctx.fillStyle = '#2a3050'; for (let w = 0; w < 5; w++) rr(ctx, x0 + 22 + w * 76, y - 158, 54, 50, 6), ctx.fill();
      ctx.fillStyle = '#1a1424'; for (const wx of [x0 + 70, x0 + 330]) { ctx.beginPath(); ctx.arc(wx, y - 10, 16, 0, TAU); ctx.fill(); }
      if (k === 0) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glow, x1 - 40, y - 140, 160, 120); ctx.restore(); ctx.fillStyle = '#fff6c0'; ctx.beginPath(); ctx.arc(x1 - 14, y - 60, 10, 0, TAU); ctx.fill(); }
    }
    ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 3; for (let i = 0; i < 6; i++) { const yy = y - 30 - i * 26, xx = b - n * 410 - 40 - (i * 53) % 90; ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx - 160, yy); ctx.stroke(); }
  }
  function drawPortal(e, col, flash) {
    const rx = e.ey ? 46 : 22, ry = e.ey ? 22 : 50;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + flash * 0.45; ctx.drawImage(col === '#7af6ff' ? SPR.glowBlue : SPR.glowPink, e.x - 90, e.y - 90, 180, 180); ctx.restore();
    ctx.fillStyle = '#140a24'; ctx.beginPath(); ctx.ellipse(e.x, e.y, rx, ry, 0, 0, TAU); ctx.fill();
    for (let k = 0; k < 3; k++) { ctx.strokeStyle = col; ctx.globalAlpha = 0.9 - k * 0.25; ctx.lineWidth = 5 - k; ctx.beginPath(); ctx.ellipse(e.x, e.y, rx - k * 9 + Math.sin(clock * 6 + k) * 2, ry - k * 9 + Math.cos(clock * 6 + k) * 2, 0, 0, TAU); ctx.stroke(); }
    ctx.globalAlpha = 1;
    ctx.fillStyle = col; const ax = e.x + e.ex * (rx + 16), ay = e.y + e.ey * (ry + 16); ctx.save(); ctx.translate(ax, ay); ctx.rotate(Math.atan2(e.ey, e.ex)); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-6, -9); ctx.lineTo(-6, 9); ctx.fill(); ctx.restore();
  }
  function drawCart(x, y, dir, full) {
    ctx.save(); ctx.translate(x, y); if (dir < 0) ctx.scale(-1, 1);
    ctx.fillStyle = '#1a1424'; for (const wx of [-30, 26]) { ctx.beginPath(); ctx.arc(wx, -8, 9, 0, TAU); ctx.fill(); }
    ctx.fillStyle = 'rgba(200,210,230,.85)'; ctx.strokeStyle = '#5a6478'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-46, -70); ctx.lineTo(40, -70); ctx.lineTo(30, -18); ctx.lineTo(-38, -18); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.lineWidth = 1.5; for (let k = -36; k < 36; k += 12) { ctx.beginPath(); ctx.moveTo(k, -70); ctx.lineTo(k * 0.88 - 3, -18); ctx.stroke(); } ctx.beginPath(); ctx.moveTo(-42, -48); ctx.lineTo(36, -48); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#ff3d6e'; ctx.beginPath(); ctx.moveTo(-46, -70); ctx.lineTo(-58, -92); ctx.stroke();
    if (!full) { ctx.fillStyle = '#ffd447'; ctx.font = '900 20px sans-serif'; }
    ctx.restore();
  }
  function drawRaft(p) {
    const sink = (p.y - p.by) / 180;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + sink * 0.5; ctx.drawImage(SPR.glowPink, p.x - 20, p.y - 10, p.w + 40, 80); ctx.restore();
    const g = ctx.createLinearGradient(0, p.y, 0, p.y + 34); g.addColorStop(0, '#4a3a44'); g.addColorStop(1, '#140c14');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(p.x, p.y + 4); ctx.lineTo(p.x + p.w, p.y + 4); ctx.lineTo(p.x + p.w - 10, p.y + 34); ctx.lineTo(p.x + 12, p.y + 30); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#7a6a7a'; ctx.fillRect(p.x + 4, p.y, p.w - 8, 5);
    ctx.strokeStyle = `rgba(255,${140 - sink * 80},40,${0.5 + sink * 0.5})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x + p.w * 0.25, p.y + 6); ctx.lineTo(p.x + p.w * 0.35, p.y + 20); ctx.lineTo(p.x + p.w * 0.5, p.y + 14); ctx.lineTo(p.x + p.w * 0.7, p.y + 26); ctx.stroke();
  }
  function drawGate(g) {
    const lift = g.open * (g.h + 10), y = g.y - lift;
    ctx.save(); ctx.beginPath(); ctx.rect(g.x - 20, g.y, g.w + 40, g.h); ctx.clip();
    const gr = ctx.createLinearGradient(g.x, 0, g.x + g.w, 0); gr.addColorStop(0, '#c89a4a'); gr.addColorStop(0.5, '#f0c87a'); gr.addColorStop(1, '#a87a34');
    ctx.fillStyle = gr; ctx.fillRect(g.x, y, g.w, g.h); ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 3; ctx.strokeRect(g.x, y, g.w, g.h);
    ctx.fillStyle = '#5a3a14'; for (let k = 0; k < Math.floor(g.h / 60); k++) { const cy = y + 30 + k * 60; ctx.beginPath(); ctx.ellipse(g.x + g.w / 2, cy, 10, 6, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.arc(g.x + g.w / 2, cy, 3, 0, TAU); ctx.fill(); ctx.fillStyle = '#5a3a14'; }
    ctx.restore();
    const hg = ctx.createLinearGradient(g.x - 16, 0, g.x + g.w + 16, 0); hg.addColorStop(0, '#8a6430'); hg.addColorStop(0.5, '#d8a85a'); hg.addColorStop(1, '#7a5428');
    ctx.fillStyle = hg; ctx.fillRect(g.x - 16, g.y - 1200, g.w + 32, 1200); ctx.fillStyle = '#5a3a14'; ctx.fillRect(g.x - 20, g.y - 18, g.w + 40, 18);
    ctx.fillStyle = 'rgba(90,58,20,.6)'; for (let yy = g.y - 80; yy > g.y - 1200; yy -= 80) ctx.fillRect(g.x - 16, yy, g.w + 32, 4);
  }
  function drawSwitch(s) {
    const pressed = s.on;
    ctx.fillStyle = '#7a5a2a'; rr(ctx, s.x - 40, s.y - 10, 80, 12, 4); ctx.fill();
    ctx.fillStyle = pressed ? '#5aff8a' : '#ff5a5a'; rr(ctx, s.x - 28, s.y - (pressed ? 14 : 22), 56, pressed ? 6 : 14, 4); ctx.fill();
    if (s.on) { const t = Math.max(0, Math.ceil(s.left)); txt('' + t, s.x, s.y - 120, 40, { align: 'center', fill: t <= 2 ? '#ff5a5a' : '#ffe27a', lw: 7 }); for (const g of s.gates) if (g.x > cam.x - 100 && g.x < cam.x + W + 100) txt('' + t, g.x + g.w / 2, g.y - 34, 30, { align: 'center', fill: t <= 2 ? '#ff5a5a' : '#ffe27a', lw: 6 }); }
    else txt('▼', s.x, s.y - 40 - Math.abs(Math.sin(clock * 4)) * 10, 24, { align: 'center', fill: '#ffe27a', lw: 5 });
  }
  function drawWheel(wh) {
    const a0 = clock * TAU / wh.per * (wh.dir || 1);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(wh.cx, wh.cy, wh.r, 0, TAU); ctx.stroke();
    ctx.lineWidth = 4; ctx.strokeStyle = '#c8a05a';
    wh.cars.forEach((m, i) => { const a = a0 + i * TAU / wh.cars.length; ctx.beginPath(); ctx.moveTo(wh.cx, wh.cy); ctx.lineTo(wh.cx + Math.cos(a) * wh.r, wh.cy + Math.sin(a) * wh.r); ctx.stroke(); });
    ctx.fillStyle = '#5a3a14'; ctx.beginPath(); ctx.arc(wh.cx, wh.cy, 26, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.arc(wh.cx, wh.cy, 10, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#5a3a14'; ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(wh.cx, wh.cy); ctx.lineTo(wh.cx - 120, wh.cy + wh.r + 420); ctx.moveTo(wh.cx, wh.cy); ctx.lineTo(wh.cx + 120, wh.cy + wh.r + 420); ctx.stroke();
  }
  function drawMover(m) {
    // gondolas, subway cars and brass sky platforms
    if (m.skin === 'gond') {
      ctx.strokeStyle = '#c8a05a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.x + m.w / 2, m.y - 40); ctx.lineTo(m.x + 8, m.y); ctx.moveTo(m.x + m.w / 2, m.y - 40); ctx.lineTo(m.x + m.w - 8, m.y); ctx.stroke();
      const g = ctx.createLinearGradient(0, m.y, 0, m.y + 30); g.addColorStop(0, '#ff7a5a'); g.addColorStop(1, '#a83a2a'); ctx.fillStyle = g; rr(ctx, m.x, m.y, m.w, 28, 8); ctx.fill();
      ctx.fillStyle = '#ffe27a'; ctx.fillRect(m.x + 6, m.y + 2, m.w - 12, 4); return;
    }
    if (m.skin === 'car') {
      const g = ctx.createLinearGradient(0, m.y, 0, m.y + 120); g.addColorStop(0, '#e8eef8'); g.addColorStop(1, '#7a8498');
      ctx.fillStyle = g; rr(ctx, m.x, m.y, m.w, 120, 14); ctx.fill(); ctx.fillStyle = '#ffb02e'; ctx.fillRect(m.x, m.y + 60, m.w, 10);
      ctx.fillStyle = '#2a3050'; for (let x = m.x + 20; x < m.x + m.w - 50; x += 74) rr(ctx, x, m.y + 16, 52, 36, 6), ctx.fill();
      ctx.fillStyle = '#1a1424'; for (const wx of [m.x + 50, m.x + m.w - 50]) { ctx.beginPath(); ctx.arc(wx, m.y + 122, 14, 0, TAU); ctx.fill(); } return;
    }
    const g = ctx.createLinearGradient(0, m.y, 0, m.y + 26); g.addColorStop(0, '#f0c87a'); g.addColorStop(1, '#8a5a24'); ctx.fillStyle = g; rr(ctx, m.x, m.y, m.w, 24, 6); ctx.fill();
    ctx.fillStyle = '#5a3a14'; for (let x = m.x + 12; x < m.x + m.w; x += 24) { ctx.beginPath(); ctx.arc(x, m.y + 12, 3, 0, TAU); ctx.fill(); }
  }
  function drawDimPlat(p) {
    const on = !p.off, col = p.dim === 'A' ? '#ff6ad8' : '#7af6ff';
    if (on) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(p.dim === 'A' ? SPR.glowPink : SPR.glowBlue, p.x - 20, p.y - 20, p.w + 40, p.h + 50); ctx.restore();
      ctx.fillStyle = p.dim === 'A' ? '#5a1a5a' : '#14405a'; ctx.fillRect(p.x, p.y, p.w, p.h);
      ctx.fillStyle = col; for (let x = p.x; x < p.x + p.w; x += 16) for (let y = p.y; y < p.y + p.h; y += 16) if (((x - p.x) / 16 + (y - p.y) / 16) % 2 === 0) ctx.fillRect(x, y, 16, Math.min(16, p.y + p.h - y));
      ctx.fillStyle = '#ffffff'; ctx.fillRect(p.x, p.y, p.w, 3);
    } else {
      ctx.save(); ctx.setLineDash([8, 8]); ctx.lineDashOffset = -clock * 30; ctx.strokeStyle = col; ctx.globalAlpha = 0.45; ctx.lineWidth = 3; ctx.strokeRect(p.x + 2, p.y + 2, p.w - 4, p.h - 4); ctx.restore();
    }
  }
  function drawRift(r) {
    // a tear in the screen: a glitching crack of white light with RGB-split edges and orbiting pixels
    const col = L.dimB ? '#ff6ad8' : '#7af6ff', alt = L.dimB ? '#7af6ff' : '#ff6ad8', h = r.r * 1.6, w = r.r * 0.55;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55 + 0.2 * Math.sin(clock * 6); ctx.drawImage(L.dimB ? SPR.glowPink : SPR.glowBlue, r.x - r.r * 2, r.y - r.r * 2.4, r.r * 4, r.r * 4.8); ctx.restore();
    const crack = (dx, c, k) => { ctx.fillStyle = c; ctx.beginPath(); ctx.moveTo(r.x + dx, r.y - h); for (let i = 1; i < 8; i++) { const t = i / 8, yy = r.y - h + t * 2 * h, jw = w * Math.sin(t * Math.PI) * k; ctx.lineTo(r.x + dx + jw + Math.sin(clock * 17 + i * 3.1) * 3, yy); } ctx.lineTo(r.x + dx, r.y + h); for (let i = 7; i > 0; i--) { const t = i / 8, yy = r.y - h + t * 2 * h, jw = w * Math.sin(t * Math.PI) * k; ctx.lineTo(r.x + dx - jw + Math.sin(clock * 13 + i * 2.3) * 3, yy); } ctx.closePath(); ctx.fill(); };
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.75; crack(-4, col, 1.1); crack(4, alt, 1.1); ctx.restore();
    crack(0, '#ffffff', 0.55);
    for (let k = 0; k < 6; k++) { const a = clock * (1.5 + k * 0.2) + k * 1.05, rad = r.r * (1.05 + 0.25 * Math.sin(clock * 3 + k)); ctx.fillStyle = k % 2 ? col : '#ffffff'; const s = 5 + (k % 3) * 2; ctx.fillRect(Math.round(r.x + Math.cos(a) * rad * 0.8 - s / 2), Math.round(r.y + Math.sin(a) * rad * 1.3 - s / 2), s, s); }
    if (Math.floor(clock * 12 + r.x) % 7 === 0) { ctx.fillStyle = alt; ctx.fillRect(r.x - r.r, r.y + rnd(-h, h), r.r * 2, 3); }
  }
  function drawRing(r) {
    const s = 1 + r.hit * 0.25;
    ctx.save(); ctx.translate(r.x, r.y); ctx.rotate(r.a);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + r.hit * 0.5; ctx.drawImage(SPR.glow, -80, -80, 160, 160); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = '#ffb02e'; ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, 58 * s, 0, 0, TAU); ctx.stroke();
    ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(0, 0, 16 * s, 58 * s, 0, 0, TAU); ctx.stroke();
    for (let k = 0; k < 3; k++) { const x = 30 + k * 22 + ((clock * 60) % 22); ctx.globalAlpha = 0.8 - k * 0.2; ctx.fillStyle = '#ffe27a'; ctx.beginPath(); ctx.moveTo(x + 10, 0); ctx.lineTo(x - 4, -12); ctx.lineTo(x - 4, 12); ctx.fill(); }
    ctx.restore();
  }
  function drawPaint(p) {
    const x0 = Math.max(p.x0, cam.x - 40), x1 = Math.min(p.x1, cam.x + W + 40); if (x1 <= x0) return;
    const col = p.kind === 'speed' ? '#3ad0ff' : '#ff4ab0', hi = p.kind === 'speed' ? '#b8f4ff' : '#ffb8e0';
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(x0, L.gy(x0) + 2);
    for (let x = x0; x <= x1; x += 12) ctx.lineTo(x, L.gy(x) - 7 - Math.sin(x * 0.05 + clock * 3) * 1.5);
    for (let x = x1; x >= x0; x -= 12) { const d = (Math.sin(x * 0.13) > 0.6 ? 16 + 8 * Math.sin(clock * 2 + x) : 4); ctx.lineTo(x, L.gy(x) + d); }
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = hi; ctx.lineWidth = 2; ctx.beginPath(); for (let x = x0; x <= x1; x += 12) { const y = L.gy(x) - 6 - Math.sin(x * 0.05 + clock * 3) * 1.5; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke();
    if (p.kind === 'speed') for (let x = x0 + ((clock * 300) % 60); x < x1; x += 60) { ctx.fillStyle = 'rgba(255,255,255,.7)'; const y = L.gy(x) - 3; ctx.beginPath(); ctx.moveTo(x + 8, y); ctx.lineTo(x - 2, y - 4); ctx.lineTo(x - 2, y + 4); ctx.fill(); }
  }
  function drawWall(r) {
    const g = ctx.createLinearGradient(r.x, 0, r.x + r.w, 0); g.addColorStop(0, '#3a2a4a'); g.addColorStop(0.5, '#5a4a6a'); g.addColorStop(1, '#2a1a3a');
    ctx.fillStyle = g; ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.fillStyle = '#ffd447'; for (let y = r.y + 10; y < r.y + r.h - 10; y += 34) { ctx.fillRect(r.x - 3, y, 6, 18); ctx.fillRect(r.x + r.w - 3, y, 6, 18); }
    ctx.fillStyle = 'rgba(0,0,0,.3)'; for (let y = r.y; y < r.y + r.h; y += 64) ctx.fillRect(r.x, y, r.w, 3);
  }
  function drawGripFace(g) {
    // grip tape stripes on a terrain cliff face
    ctx.fillStyle = 'rgba(255,212,71,.9)'; for (let y = g.y0 + 20; y < g.y1; y += 34) ctx.fillRect(g.face - 3, y, 6, 18);
  }
  function drawEnemy(e) {
    if (F7.OWN[e.type]) return;
    const t = W7.ALIAS[e.type] || e.type, im = IMG['e_' + e.type], s = SC[e.type] || SC[t]; if (!im || !s) return;
    const w = im.width * s, h = im.height * s;
    if (W2.CENTRED[t]) {
      if (t === 'spider' && e.thread) { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(e.ax, e.ay - 60); ctx.lineTo(e.x, e.y); ctx.stroke(); }
      if (t === 'propbot') { ctx.fillStyle = 'rgba(255,255,255,.5)'; ctx.beginPath(); ctx.ellipse(e.x, e.y - h * 0.5, 34 * Math.abs(Math.sin(e.t * 30)) + 6, 4, 0, 0, TAU); ctx.fill(); }
      if (t === 'kite') { ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(e.x, e.y + h * 0.4); for (let k = 1; k < 6; k++) ctx.lineTo(e.x - e.dir * k * 10 + Math.sin(e.t * 6 + k) * 8, e.y + h * 0.4 + k * 12); ctx.stroke(); }
      drawImg(im, e.x, e.y, w, h, t === 'spider' ? false : e.dir > 0, t === 'kite' ? Math.sin(e.t * 3) * 0.2 : t === 'pigeon' ? Math.sin(e.t * 12) * 0.06 : 0, 0.5, 0.5);
      return;
    }
    if (t === 'mole') {
      ctx.fillStyle = '#5a3a1a'; ctx.beginPath(); ctx.ellipse(e.x, e.y, 40, 12, 0, Math.PI, 0); ctx.fill();
      if (e.k <= 0) return;
      ctx.save(); ctx.beginPath(); ctx.rect(e.x - 80, e.y - 200, 160, 200); ctx.clip();
      drawImg(im, e.x, e.y + (1 - e.k) * h, w, h, e.dir > 0); ctx.restore(); return;
    }
    shadowAt(e.x, e.y, 30);
    if (t === 'dancer' && e.spin) { const k = Math.cos(e.t * 18); drawImg(im, e.x, e.y, w * (0.3 + 0.7 * Math.abs(k)), h, k < 0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(SPR.glowPink, e.x - 50, e.y - h - 20, 100, 100); ctx.restore(); return; }
    if (t === 'mummy' && e.hp <= 1) { ctx.filter = 'hue-rotate(160deg) saturate(1.6)'; drawImg(im, e.x, e.y - Math.abs(Math.sin(e.t * 14)) * 4, w * 0.92, h * 0.95, e.dir > 0, Math.sin(e.t * 14) * 0.08); ctx.filter = 'none'; return; }
    const bob = t === 'skater' || t === 'rc' ? 0 : t === 'brush' && !e.ground ? 0 : Math.abs(Math.sin(e.t * 9)) * (e.vx ? 3 : 0);
    const rot = t === 'skater' && !e.ground ? -e.dir * 0.2 : t === 'rc' ? clamp(-e.vy / 3000, -0.2, 0.2) * e.dir : 0;
    if (e.type === 'pixel' && e.dash > 0) { ctx.globalAlpha = 0.35; drawImg(im, e.x - e.dir * 24, e.y, w, h, e.dir > 0); ctx.globalAlpha = 1; }
    drawImg(im, e.x, e.y - bob, w, h, e.dir > 0, rot);
  }
  function drawBack() {
    const v0 = cam.x - 400, v1 = cam.x + W + 400;
    for (const wh of L.wheels) if (Math.abs(wh.cx - cam.x - W / 2) < W + wh.r) drawWheel(wh);
    for (const tr of L.trains) if (tr.x1 + 400 > v0 && tr.x0 - 400 < v1) drawTrack(tr);
    for (const r of L.rails) if (!r.coaster && r.x1 > v0 && r.x0 < v1) drawRail(r);
    for (const z of L.zips) if (z.x1 > v0 && z.x0 < v1) drawZip(z);
    for (const r of L.ropes) if (r.x > v0 && r.x < v1) drawRope(r);
    for (const p of L.rafts) if (p.x + p.w > v0 && p.x < v1) drawRaft(p);
    for (const p of L.plats) if (p.dim && p.x + p.w > v0 && p.x < v1) drawDimPlat(p);
    for (const r of L.walls) if (r.x + r.w > v0 && r.x < v1) drawWall(r);
    for (const g of L.grips) if (g.face && g.face > v0 && g.face < v1) drawGripFace(g);
    for (const s of L.switches) for (const g of s.gates) if (g.x > v0 && g.x < v1) drawGate(g);
    for (const d of L.drafts) if (d.fan && d.x > v0 && d.x < v1) { const cx = d.x + d.w / 2, y = d.base; ctx.fillStyle = '#5a3a14'; rr(ctx, cx - 50, y - 10, 100, 30, 8); ctx.fill(); ctx.fillStyle = '#c8a05a'; const k = Math.abs(Math.sin(clock * 25)); ctx.beginPath(); ctx.ellipse(cx, y - 14, 70 * k + 8, 8, 0, 0, TAU); ctx.fill(); }
  }
  function drawGround() {
    const v0 = cam.x - 400, v1 = cam.x + W + 400;
    for (const p of L.paints) if (p.x1 > v0 && p.x0 < v1) drawPaint(p);
    for (const s of L.switches) if (s.x > v0 && s.x < v1) drawSwitch(s);
    for (const c of L.carts) if (!c.used && c.x > v0 && c.x < v1) drawCart(c.x, c.y, 1, false);
    // meteor + lightning targets on the ground
    for (const m of L.meteors) if (!m.hit) {
      const k = Math.min(1, m.t / 1.1), blink = Math.floor(m.t * (6 + k * 10)) % 2, rx = 86 - k * 16;
      ctx.fillStyle = `rgba(255,60,30,${0.18 + 0.3 * k})`; ctx.beginPath(); ctx.ellipse(m.x, m.y - 2, rx, 15, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = blink ? '#fff3b0' : '#ff3a1a'; ctx.lineWidth = 5; ctx.stroke();
      ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(m.x - rx - 10, m.y - 2); ctx.lineTo(m.x - rx * 0.4, m.y - 2); ctx.moveTo(m.x + rx * 0.4, m.y - 2); ctx.lineTo(m.x + rx + 10, m.y - 2); ctx.stroke();
      txt('!', m.x, m.y - 30 - Math.abs(Math.sin(m.t * 10)) * 10, 34, { align: 'center', fill: blink ? '#ff3a1a' : '#fff3b0', lw: 6 });
    }
    for (const b of L.bolts) if (!b.hit) { const k = Math.min(1, b.t / 0.95); ctx.strokeStyle = `rgba(160,220,255,${0.4 + 0.5 * k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(b.x, b.y, 56, 10, 0, 0, TAU); ctx.stroke(); if (Math.random() < 0.5) sparkle(b.x + rnd(-40, 40), b.y - 4, 1, '#d8f0ff', 120); }
  }
  function drawFront() {
    const v0 = cam.x - 400, v1 = cam.x + W + 400;
    for (const pr of L.portals) for (const e of [pr.a, pr.b]) if (e.x > v0 && e.x < v1) drawPortal(e, pr.col, pr.flash || 0);
    for (const r of L.rifts) if (r.x > v0 && r.x < v1) drawRift(r);
    for (const r of L.rings) if (r.x > v0 && r.x < v1) drawRing(r);
    for (const tr of L.trains) drawTrain(tr);
    if (P.cart && !P.dead) drawCart(P.x, P.y, P.cart.dir, true);
    // falling meteors
    for (const m of L.meteors) if (!m.hit && m.t > 0.55) { const k = (m.t - 0.55) / 0.55, x = m.x - 260 * (1 - k), y = m.y - 900 * (1 - k); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glowPink, x - 60, y - 60, 120, 120); ctx.restore(); ctx.fillStyle = '#3a2a2a'; ctx.beginPath(); ctx.arc(x, y, 22, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.arc(x + 6, y - 6, 9, 0, TAU); ctx.fill(); part({ x, y, vx: rnd(-40, 40), vy: rnd(-60, 0), life: 0.4, s: rnd(10, 18), col: 'rgba(255,140,60,', k: 'dust' }); }
    // lightning bolts
    for (const b of L.bolts) if (b.hit && b.t < 1.2) {
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = '#e8f6ff'; ctx.lineWidth = 6; ctx.beginPath(); let x = b.x + rnd(-30, 30); ctx.moveTo(x, cam.y - 20);
      for (let y = cam.y; y < b.y; y += 50) { x += rnd(-26, 26); ctx.lineTo(x, y); } ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = '#9fd8ff'; ctx.stroke();
      ctx.globalAlpha = 0.25; ctx.fillStyle = '#ffffff'; ctx.fillRect(cam.x, cam.y, W, H); ctx.restore();
    }
    // wind gauge
    if (L.windW && P.x > L.windW.x0 && P.x < L.windW.x1) {
      const u = L.windW.u, soon = (u > 0.33 && u < 0.42) || (u > 0.83 && u < 0.92);
      const label = L.wind > 0 ? 'WIND  ▶▶▶' : L.wind < 0 ? '◀◀◀  WIND' : 'CALM';
      ctx.globalAlpha = soon && Math.floor(clock * 6) % 2 ? 0.4 : 1; txt(label, cam.x + W / 2, cam.y + 110, 30, { align: 'center', fill: L.wind ? '#d8f0ff' : '#9fffb0', lw: 6 }); ctx.globalAlpha = 1;
    }
    // other dimension: scanlines + tint
    if (L.dimB || riftFlash > 0) {
      ctx.save(); ctx.globalAlpha = L.dimB ? 0.12 : 0; ctx.fillStyle = '#00e0ff'; ctx.fillRect(cam.x, cam.y, W, H);
      ctx.globalAlpha = L.dimB ? 0.12 : 0; ctx.fillStyle = '#000'; for (let y = 0; y < H; y += 4) ctx.fillRect(cam.x, cam.y + y, W, 2);
      if (riftFlash > 0) { ctx.globalAlpha = riftFlash * 0.4; ctx.fillStyle = '#ffffff'; ctx.fillRect(cam.x, cam.y, W, H); }
      ctx.restore();
    }
  }
  return { pre, update, enemy, hit, drawEnemy, drawBack, drawGround, drawFront, drawMover, get clock() { return clock; } };
})();
