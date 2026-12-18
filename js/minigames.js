// The Adventures of Retro - minigames.
// Arcade cabinets hidden in stages open a 30-second game (Vinyl Catch, Cartridge Blow, Tape Rewind);
// the Mixtape Bonus Stage is a rhythm run unlocked by collecting all 15 golden carts in a world.
'use strict';
const MG = (() => {
  let m = null;   // the running minigame
  const NAMES = { catch: 'VINYL CATCH', blow: 'CARTRIDGE BLOW', rewind: 'TAPE REWIND', mixtape: 'MIXTAPE BONUS' };
  const HELP = {
    catch: ['Catch falling records with ◀ ▶', 'Cassettes are worth 5 · dodge the cracked records!'],
    blow: ['Press JUMP when the needle is in the green zone', 'Blow the dust out of 8 cartridges'],
    rewind: ['Tap ◀ and ▶ in turn to spin the pencil', 'Rewind 3 tapes before time runs out'],
    mixtape: ['JUMP over the speakers · press ▼ to duck the flying records', 'Hit them on the beat for PERFECT!'],
  };
  const COLS = { catch: '#3df0ff', blow: '#7dff8a', rewind: '#ff8ab0', mixtape: '#ffd447' };

  function start(kind, opts = {}) {
    m = { kind, t: 0, ph: 'intro', score: 0, prev: state, opts, fx: [], world: opts.world || 1 };
    if (kind === 'catch') Object.assign(m, { x: W / 2, items: [], spawn: 0, stun: 0, time: 30 });
    if (kind === 'blow') Object.assign(m, { round: 0, rounds: 8, u: 0, sp: 0.9, zone: 0.22, zc: 0.5, res: [], wait: 0 });
    if (kind === 'rewind') Object.assign(m, { tape: 0, prog: 0, need: [26, 34, 42], time: 9, last: 0, spin: 0, done: 0 });
    if (kind === 'mixtape') setupMix();
    setState('mini'); Sound.stop(); Sound.play(kind === 'mixtape' ? m.song : 'lv3');
  }

  // ---------- Mixtape: a chart of notes laid on the song's beat ----------
  function setupMix() {
    const w = m.world, song = 'lv' + Math.min(55, w * 5 - 2);
    m.song = song; m.notes = []; m.combo = 0; m.best = 0; m.hits = { p: 0, g: 0, m: 0 }; m.beat = -8; m.own = 0; m.act = null; m.actT = 0;
    // deterministic chart: 4-beat patterns that grow busier through the song
    let seed = w * 977; const r = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const pats = [[0, 2], [0, 1, 2], [0, 2, 3], [0, 1.5, 2, 3], [0, 1, 2, 2.5, 3], [0, 0.5, 1, 2, 3, 3.5]];
    for (let bar = 0; bar < 14; bar++) {
      const p = pats[Math.min(pats.length - 1, Math.floor(bar / 2.5) + (r() < 0.3 ? 1 : 0))];
      for (const b of p) m.notes.push({ b: bar * 4 + b, k: r() < 0.32 ? 'duck' : 'jump', st: 0 });
    }
    m.end = 14 * 4 + 4;
  }

  function judge(k) {
    let best = null, bd = 9;
    for (const n of m.notes) if (!n.st && n.k === k) { const d = Math.abs(n.b - m.beat); if (d < bd) { bd = d; best = n; } }
    if (!best || bd > 0.34) return;
    const p = bd < 0.13; best.st = p ? 'p' : 'g'; m.hits[best.st]++; m.combo++; m.best = Math.max(m.best, m.combo);
    m.score += (p ? 100 : 50) * (1 + Math.floor(m.combo / 10)); pop(p ? 'PERFECT!' : 'GOOD', W * 0.25, H * 0.38, p ? '#ffd447' : '#9ff3ff');
    Sound.fx(p ? 'vinyl' : 'tape');
  }
  function pop(s, x, y, col) { m.fx.push({ s, x, y, col, t: 0 }); }

  function update(dt) {
    if (!m) return;
    m.t += dt; for (const f of m.fx) f.t += dt; m.fx = m.fx.filter(f => f.t < 0.9);
    if (inp.pp && m.ph !== 'result') { finish(true); return; }
    if (m.ph === 'intro') { if (m.t > 0.6 && (inp.jp || inp.cp || TOUCH.tap)) { m.ph = 'play'; m.t = 0; Sound.fx('confirm'); if (m.kind === 'mixtape') { Sound.stop(); Sound.play(m.song); m.own = 0; } } return; }
    if (m.ph === 'result') { if (m.t > 1 && (inp.jp || inp.cp || TOUCH.tap)) done(); return; }
    const k = m.kind;
    if (k === 'catch') {
      m.time -= dt; m.stun -= dt;
      if (m.stun <= 0) m.x = clamp(m.x + ((inp.r ? 1 : 0) - (inp.l ? 1 : 0)) * 640 * dt, 60, W - 60);
      m.spawn -= dt;
      if (m.spawn <= 0 && m.time > 0.6) {
        const hard = 1 - m.time / 30; m.spawn = 0.62 - hard * 0.34;
        const r = Math.random(), t = r < 0.17 + hard * 0.12 ? 'crack' : r < 0.3 ? 'tape' : 'vinyl';
        m.items.push({ x: rnd(50, W - 50), y: -40, vy: rnd(200, 280) + hard * 220, t, rot: rnd(0, 6) });
      }
      for (const it of m.items) {
        it.y += it.vy * dt; it.rot += dt * 5;
        if (!it.gone && it.y > H - 190 && it.y < H - 100 && Math.abs(it.x - m.x) < 62) {
          it.gone = 1;
          if (it.t === 'crack') { m.stun = 0.7; m.score = Math.max(0, m.score - 3); pop('-3', it.x, it.y - 40, '#ff5a6e'); Sound.fx('hurt'); }
          else { const v = it.t === 'tape' ? 5 : 1; m.score += v; pop('+' + v, it.x, it.y - 40, it.t === 'tape' ? '#8ff6ff' : '#fff3b0'); Sound.fx(it.t === 'tape' ? 'tape' : 'vinyl'); }
        }
      }
      m.items = m.items.filter(it => !it.gone && it.y < H + 50);
      if (m.time <= 0) result();
    } else if (k === 'blow') {
      if (m.wait > 0) { m.wait -= dt; if (m.wait <= 0) { m.round++; if (m.round >= m.rounds) return result(); m.sp = 0.9 + m.round * 0.22; m.zone = Math.max(0.08, 0.22 - m.round * 0.019); m.zc = rnd(0.2 + m.zone / 2, 0.8 - m.zone / 2); m.u = 0; } return; }
      m.u += dt * m.sp; const pos = 0.5 - 0.5 * Math.cos(m.u * Math.PI);
      m.pos = pos;
      if (inp.jp || TOUCH.tap) {
        const d = Math.abs(pos - m.zc), ok = d < m.zone / 2, perf = d < m.zone / 6;
        m.res.push(ok ? (perf ? 'p' : 'g') : 'x'); m.score += ok ? (perf ? 5 : 3) : 0;
        pop(ok ? (perf ? 'SPOTLESS!' : 'CLEAN!') : 'STILL DUSTY…', W / 2, H * 0.34, ok ? '#7dff8a' : '#ff8a8a'); Sound.fx(ok ? 'gold' : 'bump'); m.wait = 0.9;
        if (ok) for (let i = 0; i < 14; i++) m.fx.push({ dust: 1, x: W / 2 + rnd(-40, 40), y: H * 0.52, vx: rnd(-260, 260), vy: rnd(-300, -60), t: 0 });
      }
    } else if (k === 'rewind') {
      m.time -= dt; m.spin *= Math.pow(0.05, dt);
      const want = m.last === 'l' ? 'r' : 'l';
      if ((want === 'l' && inp.lp) || (want === 'r' && inp.rp) || (!m.last && (inp.lp || inp.rp))) { m.last = inp.lp ? 'l' : 'r'; m.prog++; m.spin = Math.min(14, m.spin + 3); if (m.prog % 4 === 0) Sound.fx('select'); }
      if (m.prog >= m.need[m.tape]) { m.score += 6 + Math.max(0, Math.round(m.time)); pop('REWOUND! +' + (6 + Math.max(0, Math.round(m.time))), W / 2, H * 0.3, '#7dff8a'); Sound.fx('gold'); m.done++; next(); }
      else if (m.time <= 0) { pop('TOO SLOW!', W / 2, H * 0.3, '#ff8a8a'); Sound.fx('bump'); next(); }
      function next() { m.tape++; m.prog = 0; m.last = 0; m.time = 9; if (m.tape >= 3) result(); }
    } else if (k === 'mixtape') {
      // our own beat clock, gently pulled onto the music's clock while the audio is really running
      const bp = Sound.beatPos(m.song); m.own += dt * (Sound.current ? Sound.current.bpm : 120) / 60;
      if (bp != null && m.lastBp != null && bp > m.lastBp + 1e-4 && Math.abs(bp - m.own) < 0.75) m.own += (bp - m.own) * Math.min(1, dt * 4);
      m.lastBp = bp;
      m.beat = m.own - 4;   // four beats of count-in
      if (inp.jp || TOUCH.tap) { m.act = 'jump'; m.actT = 0; judge('jump'); }
      if (inp.dp) { m.act = 'duck'; m.actT = 0; judge('duck'); }
      m.actT += dt; if (m.actT > 0.35) m.act = null;
      for (const n of m.notes) if (!n.st && m.beat - n.b > 0.34) { n.st = 'm'; m.hits.m++; m.combo = 0; pop('MISS', W * 0.25, H * 0.38, '#ff8a8a'); }
      if (m.beat > m.end) result();
    }
  }

  function grade() { const n = m.notes.length, s = (m.hits.p + m.hits.g * 0.6) / n; return s >= 0.92 ? 'S' : s >= 0.75 ? 'A' : s >= 0.55 ? 'B' : 'C'; }
  function result() {
    m.ph = 'result'; m.t = 0;
    if (m.kind === 'mixtape') { m.grade = grade(); m.won = Math.round(m.hits.p + m.hits.g * 0.5); }
    else m.won = m.kind === 'catch' ? Math.min(60, m.score) : m.kind === 'blow' ? m.score + (m.res.every(r => r !== 'x') ? 10 : 0) : m.score + (m.done === 3 ? 10 : 0);
    Sound.stop(); Sound.play('clear', 'title'); Sound.fx('oneup');
  }
  function finish(quit) { if (quit) { m.won = 0; m.quit = true; } done(); }
  function done() {
    const o = m.opts, won = m.won || 0, mm = m; m = null;
    if (o.onDone) o.onDone(won, mm);
  }

  // ---------- drawing ----------
  function backdrop(col) {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#1a0838'); g.addColorStop(1, '#3a0a4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // neon perspective grid
    ctx.save(); ctx.strokeStyle = col; ctx.globalAlpha = 0.22; ctx.lineWidth = 2; const hz = H * 0.62;
    for (let i = -12; i <= 12; i++) { ctx.beginPath(); ctx.moveTo(W / 2 + i * 40, hz); ctx.lineTo(W / 2 + i * 260, H); ctx.stroke(); }
    for (let k = 0; k < 9; k++) { const y = hz + Math.pow(((k + (T * 0.8) % 1) / 9), 2) * (H - hz); ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
    ctx.restore();
    ctx.fillStyle = 'rgba(0,0,0,.12)'; for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 2);   // scanlines
  }
  function mixBack() {
    const im = IMG['l' + Math.min(55, m.world * 5 - 2) + '_far'];
    if (im && im.width) { const sc = Math.max(W / im.width, H / im.height); ctx.drawImage(im, (W - im.width * sc) / 2, (H - im.height * sc) / 2, im.width * sc, im.height * sc); ctx.fillStyle = 'rgba(20,6,40,.35)'; ctx.fillRect(0, 0, W, H); }
    else backdrop('#ffd447');
  }
  function retro(x, y, h, key, flip) { const im = IMG[key] || IMG.r_idle, w = im.width * h / im.height; ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); ctx.drawImage(im, -w * ((SPR.anc && SPR.anc[key]) || 0.5), -h, w, h); ctx.restore(); }

  function draw() {
    if (!m) return;
    const k = m.kind, col = COLS[k];
    if (k === 'mixtape') mixBack(); else backdrop(col);
    if (k === 'catch') {
      for (const it of m.items) {
        ctx.save(); ctx.translate(it.x, it.y);
        if (it.t === 'tape') ctx.drawImage(IMG.i_cassette, -30, -20, 60, 40);
        else { ctx.rotate(it.rot); ctx.drawImage(IMG.i_vinyl, -24, -24, 48, 48); if (it.t === 'crack') { ctx.strokeStyle = '#ff3a4a'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-18, -14); ctx.lineTo(-2, 2); ctx.lineTo(-10, 8); ctx.lineTo(14, 18); ctx.stroke(); } }
        ctx.restore();
      }
      const run = (inp.l || inp.r) && m.stun <= 0;
      ctx.globalAlpha = m.stun > 0 ? 0.5 + 0.5 * Math.sin(m.t * 40) : 1;
      retro(m.x, H - 92, 120, m.stun > 0 ? 'r_hurt' : run ? RUN[Math.floor(m.t * 10) % 4] : 'r_idle', inp.l && !inp.r);
      ctx.globalAlpha = 1;
      ctx.fillStyle = col; ctx.fillRect(0, H - 92, W, 4);
      hud('TIME ' + Math.max(0, Math.ceil(m.time)), '× ' + m.score);
    } else if (k === 'blow') {
      const cx = W / 2, cy = H * 0.5, im = IMG.i_cart, ch = 210, cw = im.width * ch / im.height;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.sin(m.t * 2) * 0.03); ctx.drawImage(im, -cw / 2, -ch / 2, cw, ch); ctx.restore();
      const bw = Math.min(640, W * 0.8), bx = cx - bw / 2, by = H * 0.76;
      ctx.fillStyle = '#12061f'; rr(ctx, bx - 6, by - 6, bw + 12, 44, 12); ctx.fill();
      ctx.fillStyle = '#ff5a6e'; ctx.fillRect(bx, by, bw, 32);
      ctx.fillStyle = '#7dff8a'; ctx.fillRect(bx + (m.zc - m.zone / 2) * bw, by, m.zone * bw, 32);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + (m.zc - m.zone / 6) * bw, by, m.zone / 3 * bw, 32);
      if (m.wait <= 0 || m.pos != null) { const nx = bx + (m.pos || 0) * bw; ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.moveTo(nx, by - 4); ctx.lineTo(nx - 12, by - 24); ctx.lineTo(nx + 12, by - 24); ctx.fill(); ctx.fillRect(nx - 3, by - 4, 6, 40); }
      for (let i = 0; i < m.rounds; i++) { const r = m.res[i]; ctx.fillStyle = r === 'p' ? '#ffd447' : r === 'g' ? '#7dff8a' : r === 'x' ? '#ff5a6e' : 'rgba(255,255,255,.25)'; ctx.beginPath(); ctx.arc(cx + (i - 3.5) * 34, by + 70, 11, 0, TAU); ctx.fill(); }
      for (const f of m.fx) if (f.dust) { const x = f.x + f.vx * f.t, y = f.y + f.vy * f.t + 300 * f.t * f.t; ctx.fillStyle = `rgba(200,190,170,${1 - f.t})`; ctx.beginPath(); ctx.arc(x, y, 10 + f.t * 20, 0, TAU); ctx.fill(); }
      retro(cx - cw / 2 - 90, cy + 110, 150, 'r_idleG', false);
      hud('CART ' + Math.min(m.rounds, m.round + 1) + ' / ' + m.rounds, '× ' + m.score);
    } else if (k === 'rewind') {
      const cx = W / 2, cy = H * 0.48, tw = Math.min(520, W * 0.7), th = tw * 0.62;
      ctx.fillStyle = '#2a1a4a'; rr(ctx, cx - tw / 2, cy - th / 2, tw, th, 18); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#f4e8d0'; rr(ctx, cx - tw * 0.42, cy - th * 0.4, tw * 0.84, th * 0.3, 8); ctx.fill();
      txt('MIX #' + (m.tape + 1), cx, cy - th * 0.18, 30, { align: 'center', fill: '#ff3d6e', stroke: false });
      const need = m.need[Math.min(2, m.tape)], f = m.prog / need, rot = (m.rot = (m.rot || 0) + m.spin * 0.016 * 2);
      for (const [sx, amt] of [[-1, f], [1, 1 - f]]) {
        const rx = cx + sx * tw * 0.22, ry = cy + th * 0.12, R = 30 + amt * 46;
        ctx.fillStyle = '#3a2a1a'; ctx.beginPath(); ctx.arc(rx, ry, R, 0, TAU); ctx.fill();
        ctx.fillStyle = '#e8e0d0'; ctx.beginPath(); ctx.arc(rx, ry, 24, 0, TAU); ctx.fill();
        ctx.save(); ctx.translate(rx, ry); ctx.rotate(-rot); ctx.fillStyle = '#2a1a4a'; for (let i = 0; i < 6; i++) { ctx.rotate(TAU / 6); ctx.fillRect(-3, 8, 6, 12); } ctx.restore();
      }
      // the pencil
      ctx.save(); ctx.translate(cx + tw * 0.22, cy + th * 0.12); ctx.rotate(-rot); ctx.fillStyle = '#ffd447'; ctx.fillRect(-7, -150, 14, 150); ctx.fillStyle = '#ff8ab0'; ctx.fillRect(-7, -164, 14, 14); ctx.restore();
      const bw = tw, bx = cx - bw / 2, by = cy + th / 2 + 40;
      ctx.fillStyle = '#12061f'; rr(ctx, bx, by, bw, 26, 10); ctx.fill(); ctx.fillStyle = col; rr(ctx, bx + 3, by + 3, (bw - 6) * Math.min(1, f), 20, 8); ctx.fill();
      const want = m.last === 'l' ? '▶' : m.last === 'r' ? '◀' : '◀ ▶';
      txt(want, cx, by + 90, 54, { align: 'center', fill: Math.sin(m.t * 12) > 0 ? '#ffd447' : '#ffffff' });
      retro(bx - 70, by + 40, 140, 'r_thumb', false);
      hud('TAPE ' + Math.min(3, m.tape + 1) + ' / 3   ·   ' + Math.max(0, m.time).toFixed(1) + 's', '× ' + m.score);
    } else if (k === 'mixtape') drawMix();
    for (const f of m.fx) if (!f.dust) { ctx.globalAlpha = 1 - f.t / 0.9; txt(f.s, f.x, f.y - f.t * 60, 36, { align: 'center', fill: f.col, lw: 7 }); ctx.globalAlpha = 1; }
    if (m.ph === 'intro') card(NAMES[k], HELP[k], 'Press JUMP to start', col);
    if (m.ph === 'result') {
      const lines = k === 'mixtape' ? ['Perfect ' + m.hits.p + '  ·  Good ' + m.hits.g + '  ·  Miss ' + m.hits.m, 'Best combo ' + m.best + '   ·   Grade ' + m.grade] : [k === 'blow' ? m.res.filter(r => r !== 'x').length + ' of 8 cartridges cleaned' : k === 'rewind' ? m.done + ' of 3 tapes rewound' : 'You caught ' + m.score + ' worth of records'];
      card(k === 'mixtape' && m.grade === 'S' ? 'PERFECT MIX!' : 'GREAT JOB!', lines.concat(['+' + m.won + ' vinyls']), 'Press JUMP', col);
    }
  }
  function drawMix() {
    const gy = H * 0.72, hx = W * 0.25, px = 230;   // ground line, hit line, pixels per beat
    ctx.fillStyle = 'rgba(18,6,31,.75)'; ctx.fillRect(0, gy, W, H - gy);
    ctx.fillStyle = '#ffd447'; ctx.fillRect(0, gy, W, 5);
    // beat ticks scrolling past
    for (let b = Math.floor(m.beat) - 2; b < m.beat + W / px; b++) { const x = hx + (b - m.beat) * px; ctx.fillStyle = b % 4 ? 'rgba(255,255,255,.15)' : 'rgba(255,212,71,.5)'; ctx.fillRect(x - 2, gy + 8, 4, b % 4 ? 14 : 26); }
    const pulse = 1 - (m.beat - Math.floor(m.beat));
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + pulse * 0.35; ctx.fillStyle = '#ffd447'; ctx.fillRect(hx - 30, 0, 60, gy); ctx.restore();
    for (const n of m.notes) {
      const x = hx + (n.b - m.beat) * px; if (x < -80 || x > W + 80 || n.st === 'p' || n.st === 'g') continue;
      ctx.globalAlpha = n.st === 'm' ? 0.35 : 1;
      if (n.k === 'jump') { ctx.fillStyle = '#2a1a3a'; rr(ctx, x - 30, gy - 62, 60, 62, 8); ctx.fill(); ctx.strokeStyle = '#ff3dd0'; ctx.lineWidth = 3; ctx.stroke(); ctx.fillStyle = '#0a0a14'; ctx.beginPath(); ctx.arc(x, gy - 38, 17, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff3dd0'; ctx.beginPath(); ctx.arc(x, gy - 38, 6, 0, TAU); ctx.fill(); }
      else { ctx.save(); ctx.translate(x, gy - 150); ctx.rotate(T * 8); ctx.drawImage(IMG.i_vinyl, -30, -30, 60, 60); ctx.restore(); }
      ctx.globalAlpha = 1;
    }
    const jump = m.act === 'jump', duck = m.act === 'duck', jy = jump ? Math.sin(Math.min(1, m.actT / 0.35) * Math.PI) * 140 : 0;
    retro(hx, gy - jy, duck ? 80 : 130, jump ? 'r_jump' : duck ? 'r_ball' : RUN[Math.floor(m.beat * 2) % 4], false);
    hud('COMBO ' + m.combo, m.score + ' pts');
    if (m.beat < 0 && m.ph === 'play') txt(String(Math.ceil(-m.beat)), W / 2, H * 0.4, 120, { align: 'center', fill: '#ffd447', lw: 14 });
  }
  function hud(a, b) { txt(NAMES[m.kind], 24, 44, 28, { fill: COLS[m.kind], lw: 6 }); txt(a, W / 2, 44, 28, { align: 'center', lw: 6 }); txt(b, W - 24, 44, 28, { align: 'right', fill: '#ffd447', lw: 6 }); }
  function card(title, lines, foot, col) {
    ctx.fillStyle = 'rgba(14,4,30,.72)'; ctx.fillRect(0, 0, W, H);
    const bw = Math.min(720, W - 40), bh = 150 + lines.length * 46, bx = W / 2 - bw / 2, by = H / 2 - bh / 2;
    ctx.fillStyle = 'rgba(27,11,46,.95)'; rr(ctx, bx, by, bw, bh, 26); ctx.fill(); ctx.strokeStyle = col; ctx.lineWidth = 4; ctx.stroke();
    txt(title, W / 2, by + 66, 50, { align: 'center', fill: col, lw: 9 });
    lines.forEach((l, i) => txt(l, W / 2, by + 118 + i * 46, 26, { align: 'center', lw: 5 }));
    if (Math.sin(T * 6) > -0.3) txt(foot, W / 2, by + bh - 22, 22, { align: 'center', fill: '#ffd447', lw: 5 });
  }
  // ---------- arcade cabinets placed in stages ----------
  function levelUpdate() {
    if (!L || !L.cabinets || state !== 'play' || P.dead) return;
    for (const c of L.cabinets) {
      c.near = !c.used && P.ground && Math.abs(P.x - c.x) < 60 && Math.abs(P.y - c.y) < 12;
      if (c.near && inp.dp) {
        c.used = true; Sound.fx('confirm');
        start(c.kind, { world: Math.ceil(L.id / 5), onDone: won => {
          setState('play'); resumeMusic(); P.inv = Math.max(P.inv, 1);
          if (won > 0) { addVinyl(won); addScore(won * 50, c.x, c.y - 200); popup(c.x, c.y - 230, '+' + won + ' VINYLS', '#ffd447'); sparkle(c.x, c.y - 120, 20, '#ffd447', 300); }
        } });
        return;
      }
    }
  }
  function levelDraw() {
    if (!L || !L.cabinets) return;
    for (const c of L.cabinets) {
      if (Math.abs(c.x - cam.x - W / 2) > W) continue;
      const x = c.x, y = c.y, w = 96, h = 190, hue = COLS[c.kind];
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = c.used ? 0.15 : 0.45 + 0.2 * Math.sin(T * 4); ctx.drawImage(SPR.glow, x - 130, y - h - 60, 260, 260); ctx.restore();
      ctx.fillStyle = '#1c1238'; rr(ctx, x - w / 2, y - h, w, h, 10); ctx.fill(); ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = hue; rr(ctx, x - w / 2 + 6, y - h + 6, w - 12, 26, 6); ctx.fill();
      txt('ARCADE', x, y - h + 26, 17, { align: 'center', fill: '#1b0b2e', stroke: false });
      ctx.fillStyle = '#0a0a20'; ctx.fillRect(x - w * 0.38, y - h * 0.78, w * 0.76, h * 0.34);
      if (!c.used) {
        ctx.save(); ctx.beginPath(); ctx.rect(x - w * 0.38, y - h * 0.78, w * 0.76, h * 0.34); ctx.clip(); ctx.globalAlpha = 0.85;
        if (c.kind === 'catch') { for (let i = 0; i < 3; i++) ctx.drawImage(IMG.i_vinyl, x - 30 + i * 22, y - h * 0.78 + ((T * 60 + i * 30) % 70) - 10, 16, 16); }
        else if (c.kind === 'blow') ctx.drawImage(IMG.i_cart, x - 22, y - h * 0.74, 44, 50);
        else ctx.drawImage(IMG.i_cassette, x - 28, y - h * 0.7, 56, 38);
        ctx.restore();
      } else txt('THANKS!', x, y - h * 0.58, 15, { align: 'center', fill: '#7dff8a', stroke: false });
      ctx.fillStyle = '#2a1a4a'; ctx.fillRect(x - w / 2 + 4, y - h * 0.4, w - 8, 22);
      ctx.fillStyle = '#ff4a5a'; ctx.beginPath(); ctx.arc(x - 14, y - h * 0.4 + 11, 7, 0, TAU); ctx.fill(); ctx.fillStyle = '#3df0ff'; ctx.beginPath(); ctx.arc(x + 14, y - h * 0.4 + 11, 7, 0, TAU); ctx.fill();
      if (c.near) txt('▼ PLAY ' + NAMES[c.kind], x, y - h - 24 + Math.sin(T * 6) * 4, 22, { align: 'center', fill: '#ffd447', lw: 5 });
    }
  }
  return { start, update, draw, levelUpdate, levelDraw, NAMES, get active() { return m; } };
})();
