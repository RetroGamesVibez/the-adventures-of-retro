// The Adventures of Retro - World 7-11 monsters, each with its own behaviour,
// their projectiles (ink, popcorn kernels, feathers) and elite variants.
'use strict';
const F7 = (() => {
  // draw scale per monster sprite
  const OWN = { fish: 0.3, puffer: 0.4, squid: 0.3, soldier: 0.38, mouse: 0.26, popcorn: 0.34, balloondog: 0.32, raptor: 0.3, trike: 0.3, cuckoo: 0.32, gearbot: 0.3, hourglass: 0.38 };
  const near = x => Math.abs(x - cam.x - W / 2) < W + 200;
  const shots = () => L.w7shots || (L.w7shots = []);
  const shoot = (x, y, vx, vy, g, k) => shots().push({ x, y, vx, vy, g, k, t: 0 });
  const edge = e => { const a = floorAt(e.x + e.dir * 34, e.y - 24, 4); return !a || a.y > e.y + 30; };
  const bodyHit = (x, y, r) => { const h = ph(); return Math.abs(P.x - x) < r + HW * 0.6 && y > P.y - h - r && y < P.y + r * 0.3; };

  function enemy(e, dt) {
    if (!OWN[e.type]) return;
    const dx = P.x - e.x, adx = Math.abs(dx), alive = !P.dead && state === 'play';
    const fz = (L.frozenT || 0) > 0; if (fz) { if (!e.init) return; e.t -= dt; return; }
    switch (e.type) {
      case 'fish': {   // swims a lazy figure-8, flashes, then lunges at Retro in a straight line
        if (!e.init) { e.init = 1; e.ax = e.x; e.ay = (e.ay || e.y) - 170; e.y = e.ay; e.mode = 'swim'; e.cd = rnd(1, 3); }
        e.cd -= dt;
        if (e.mode === 'swim') {
          const tx = e.ax + Math.sin(e.t * 0.7) * 200, ty = e.ay + Math.sin(e.t * 1.4) * 40;
          e.x = lerp(e.x, tx, Math.min(1, dt * 3)); e.y = lerp(e.y, ty, Math.min(1, dt * 3)); e.dir = Math.cos(e.t * 0.7) > 0 ? 1 : -1;
          if (e.cd <= 0 && adx < 440 && alive) { e.mode = 'tell'; e.cd = 0.45; e.dir = sgn(dx) || -1; }
        } else if (e.mode === 'tell') {
          e.x += Math.sin(e.t * 60) * 1.5; if (e.cd <= 0) { const ty = P.y - 50, d = Math.hypot(P.x - e.x, ty - e.y) || 1; e.vx = (P.x - e.x) / d * 560; e.vy = (ty - e.y) / d * 560; e.mode = 'lunge'; e.cd = 0.65; if (near(e.x)) Sound.fx('dash'); }
        } else if (e.mode === 'lunge') { e.x += e.vx * dt; e.y += e.vy * dt; if (e.cd <= 0) { e.mode = 'back'; } }
        else { e.x = lerp(e.x, e.ax, Math.min(1, dt * 1.6)); e.y = lerp(e.y, e.ay, Math.min(1, dt * 1.6)); e.dir = sgn(e.ax - e.x) || e.dir; if (Math.hypot(e.x - e.ax, e.y - e.ay) < 20) { e.mode = 'swim'; e.cd = 2.2; } }
        break;
      }
      case 'puffer': { // waddles close, then puffs up into a spiky ball you must not stomp
        if (!e.init) { e.init = 1; e.ground = true; e.puff = 0; e.pt = 0; e.cd = 0; }
        e.cd -= dt;
        if (e.pt > 0) { e.pt -= dt; e.puff = Math.min(1, e.puff + dt / 0.18); if (e.pt <= 0) e.cd = 1.3; }
        else { e.puff = Math.max(0, e.puff - dt / 0.5); if (e.cd <= 0 && adx < 230 && alive) { e.pt = 1.7; if (near(e.x)) Sound.fx('pop'); } }
        e.snap = e.puff > 0.5;
        e.dir = sgn(dx) || -1; e.vx = e.puff > 0 ? 0 : adx < 650 ? e.dir * 45 : 0;
        const w = bodyMove(e, dt, 24, 66, 0); if (w || (e.ground && e.vx && edge(e))) e.x -= e.vx * dt;
        if (e.puff > 0.6 && alive && !P.inv && P.star <= 0 && bodyHit(e.x, e.y - 40, 62)) hurt(e);
        break;
      }
      case 'squid': {  // jets toward Retro in bursts and sprays three ink blobs
        if (!e.init) { e.init = 1; e.ay = (e.ay || e.y) - 250; e.ax = e.x; e.y = e.ay; e.vx = e.vy = 0; e.jet = rnd(0.5, 1.5); e.cd = rnd(1.5, 3); }
        e.jet -= dt; e.cd -= dt;
        if (e.jet <= 0) { e.jet = 1.5; const tx = clamp(P.x, e.ax - 350, e.ax + 350) + rnd(-80, 80); e.vx = clamp(tx - e.x, -260, 260) * 2.2; e.vy = -260; e.dir = sgn(e.vx) || e.dir; }
        e.vx *= Math.pow(0.12, dt); e.vy += (e.ay - e.y) * 3 * dt; e.vy *= Math.pow(0.3, dt);
        e.x += e.vx * dt; e.y += e.vy * dt;
        if (e.cd <= 0 && adx < 480 && alive) { e.cd = 3; e.squirt = 0.3; for (const v of [-170, 0, 170]) shoot(e.x, e.y + 20, v, 120, 900, 'ink'); if (near(e.x)) Sound.fx('shoot'); }
        e.squirt = Math.max(0, (e.squirt || 0) - dt);
        break;
      }
      case 'soldier': { // marches in squads of three; each fires a cork on its own beat
        if (!e.init) { e.init = 1; e.ground = true; e.beat = (e.sq || 0) * 1.0; }
        e.dir = sgn(dx) || -1; const prev = ((W7.clock - dt + e.beat) % 3 + 3) % 3, now = ((W7.clock + e.beat) % 3 + 3) % 3;
        e.aim = Math.max(0, (e.aim || 0) - dt);
        if (now < prev && adx < 720 && alive) { e.aim = 0.35; L.eshots.push({ x: e.x + e.dir * 40, y: e.y - 30, vx: e.dir * 360, t: 0, cork: true }); if (near(e.x)) Sound.fx('pop'); }
        e.vx = e.aim > 0 || adx > 800 ? 0 : e.dir * 55;
        const w = bodyMove(e, dt, 28, 40, 0); if (w || (e.ground && e.vx && edge(e))) e.x -= e.vx * dt;
        break;
      }
      case 'mouse': {  // winds its key, then zooms in a straight line until it hits a wall or an edge
        if (!e.init) { e.init = 1; e.ground = true; e.mode = 'wait'; e.cd = rnd(0.3, 1); }
        e.cd -= dt;
        if (e.mode === 'wait') { e.vx = 0; if (e.cd <= 0 && adx < 600 && alive) { e.mode = 'wind'; e.cd = 0.9; e.dir = sgn(dx) || -1; if (near(e.x)) Sound.fx('charge'); } }
        else if (e.mode === 'wind') { e.vx = 0; if (e.cd <= 0) { e.mode = 'zoom'; e.cd = 1.6; } }
        else if (e.mode === 'zoom') { e.vx = e.dir * 540; if (Math.random() < dt * 30) dust(e.x - e.dir * 20, e.y, 1, -e.dir); if (e.cd <= 0) { e.mode = 'wait'; e.cd = 0.8; } }
        const w = bodyMove(e, dt, 24, 36, 0); if (w || (e.ground && e.vx && edge(e))) { e.x -= e.vx * dt; if (e.mode === 'zoom') { e.mode = 'wait'; e.cd = 0.8; e.vx = 0; } }
        break;
      }
      case 'popcorn': { // jitters when you come close, leaps and bursts into a fan of hot kernels
        if (!e.init) { e.init = 1; e.ground = true; e.cd = 0; e.hot = 0; }
        e.cd -= dt; e.dir = sgn(dx) || -1;
        if (e.ground) {
          e.vx = 0;
          if (e.cd <= 0 && adx < 300 && alive) { e.hot += dt; if (e.hot > 0.55) { e.hot = 0; e.vy = -900; e.ground = false; e.burst = 1; e.cd = 2.6; if (near(e.x)) Sound.fx('spring'); } }
          else e.hot = Math.max(0, e.hot - dt);
        } else if (e.burst && e.vy > -80) {
          e.burst = 0; for (let i = 0; i < 6; i++) { const a = -Math.PI / 2 + (i - 2.5) * 0.42; shoot(e.x, e.y - 40, Math.cos(a) * 330, Math.sin(a) * 420 - 150, 1300, 'kernel'); }
          if (near(e.x)) Sound.fx('pop'); for (let i = 0; i < 6; i++) part({ x: e.x, y: e.y - 40, vx: rnd(-200, 200), vy: rnd(-200, 50), life: 0.5, s: rnd(8, 14), col: 'rgba(255,250,220,', k: 'dust' });
        }
        bodyMove(e, dt, 24, 60, 0);
        break;
      }
      case 'balloondog': { // drifts after Retro at head height; the first stomp lets the air out and it zips around wildly
        if (!e.init) { e.init = 1; e.ay = (e.ay || e.y) - 200; e.ax = e.x; e.y = e.ay; e.hp = 2; e.hitTxt = 'PSSSHH!'; e.zx = 0; e.zy = 0; e.zc = 0; }
        if (e.hp > 1) {
          const tx = adx < 700 && alive ? P.x : e.ax, ty = adx < 700 && alive ? clamp(P.y - 150, e.ay - 120, e.ay + 160) : e.ay;
          e.x += clamp(tx - e.x, -85 * dt, 85 * dt); e.y += clamp(ty - e.y, -70 * dt, 70 * dt) + Math.sin(e.t * 3) * 0.5; e.dir = sgn(dx) || -1;
        } else {
          e.zc -= dt; if (e.zc <= 0) { e.zc = rnd(0.25, 0.5); const a = rnd(0, TAU); e.zx = Math.cos(a) * 380; e.zy = Math.sin(a) * 260; }
          e.x += e.zx * dt; e.y = clamp(e.y + e.zy * dt, e.ay - 160, e.ay + 160); e.x = clamp(e.x, e.ax - 400, e.ax + 400); e.dir = sgn(e.zx) || 1;
          if (Math.random() < dt * 20) part({ x: e.x - e.dir * 30, y: e.y, vx: -e.zx * 0.3, vy: rnd(-40, 40), life: 0.4, s: rnd(6, 10), col: 'rgba(255,255,255,', k: 'dust' });
        }
        break;
      }
      case 'raptor': { // patrols; turn your back on it and it pounces
        if (!e.init) { e.init = 1; e.ground = true; e.cd = 0.5; e.mode = 'walk'; }
        e.cd -= dt;
        const back = (P.dir || 1) === sgn(dx) && adx < 470 && adx > 60 && alive;
        if (e.ground) {
          if (e.mode === 'crouch') { e.vx = 0; if (e.cd <= 0) { e.mode = 'pounce'; e.vy = -720; e.vx = e.dir * 430; e.ground = false; if (near(e.x)) Sound.fx('jump'); } }
          else if (e.mode === 'pounce') { e.mode = 'walk'; e.cd = 1.2; e.vx = 0; }
          else if (back && e.cd <= 0) { e.mode = 'crouch'; e.cd = 0.28; e.dir = sgn(dx) || -1; e.vx = 0; }
          else if (adx < 470 && alive) { e.dir = sgn(dx) || -1; e.vx = -e.dir * 40; e.wary = 1; }   // you're watching: it backs off
          else { e.wary = 0; e.vx = e.dir * 90; }
        }
        const w = bodyMove(e, dt, 30, 38, 0);
        if (e.ground && (w || (e.vx && edge(e)))) { if (e.mode === 'walk' && !e.wary) e.dir *= -1; e.x -= e.vx * dt; }
        break;
      }
      case 'trike': {  // armoured horns: paws the ground, then charges until it hits something and gets dizzy
        if (!e.init) { e.init = 1; e.ground = true; e.mode = 'walk'; e.cd = 1; e.shield = true; }
        e.cd -= dt;
        if (e.mode === 'walk') { e.vx = e.dir * 50; if (e.cd <= 0 && adx < 620 && Math.abs(P.y - e.y) < 120 && alive) { e.mode = 'paw'; e.cd = 0.75; e.dir = sgn(dx) || -1; } }
        else if (e.mode === 'paw') { e.vx = 0; if (Math.random() < dt * 14) dust(e.x - e.dir * 20, e.y, 1, -e.dir); if (e.cd <= 0) { e.mode = 'charge'; e.cd = 1.8; if (near(e.x)) Sound.fx('charge'); } }
        else if (e.mode === 'charge') { e.vx = e.dir * 600; if (e.cd <= 0) { e.mode = 'walk'; e.cd = 1.5; } }
        else { e.vx = 0; if (e.cd <= 0) { e.mode = 'walk'; e.cd = 1.2; } }
        const w = bodyMove(e, dt, 30, 44, 0);
        if (w || (e.ground && e.vx && edge(e))) { e.x -= e.vx * dt; if (e.mode === 'charge') { e.mode = 'dizzy'; e.cd = 1.2; if (w && near(e.x)) { Sound.fx('bump'); cam.shake = Math.max(cam.shake, 6); } } else e.dir *= -1; }
        break;
      }
      case 'cuckoo': { // pops out of its clock on a steady beat and fires a feather
        if (!e.init) { e.init = 1; e.ph0 = (e.x % 1.6 + 1.6) % 1.6; }
        const u = ((W7.clock + e.ph0) % 1.6 + 1.6) % 1.6, out = u < 0.75;
        e.k = out ? Math.min(1, (e.k || 0) + dt / 0.12) : Math.max(0, (e.k || 0) - dt / 0.12);
        e.dir = sgn(dx) || -1; e.hidden = e.k < 0.5;
        if (out && !e.was && adx < 650 && alive) { L.eshots.push({ x: e.x + e.dir * 40, y: e.y - 120, vx: e.dir * 340, t: 0, feather: true }); if (near(e.x)) Sound.fx('pop'); }
        e.was = out;
        break;
      }
      case 'gearbot': { // orbits its anchor like a cog on an axle and spins faster when you come close
        if (!e.init) { e.init = 1; e.ax = e.x; e.ay = (e.ay || e.y) - 190; e.a = rnd(0, TAU); e.r = 125; }
        const sp = adx < 340 && alive ? 3.1 : 1.5; e.a += sp * dt * (e.ax % 2 ? 1 : -1);
        e.x = e.ax + Math.cos(e.a) * e.r; e.y = e.ay + Math.sin(e.a) * e.r * 0.8; e.dir = Math.sin(e.a) > 0 ? -1 : 1; e.spinA = (e.spinA || 0) + sp * 3 * dt;
        break;
      }
      case 'hourglass': { // flips over every few seconds, swapping between a slow crawl and a fast dash
        if (!e.init) { e.init = 1; e.ground = true; e.hp = 2; e.hitTxt = 'CRACKED!'; e.cd = 3; e.fast = false; e.flip = 0; }
        e.cd -= dt;
        if (e.flip > 0) { e.flip -= dt; e.vx = 0; if (e.flip <= 0) { e.fast = !e.fast; e.dir = sgn(dx) || -1; } }
        else { if (e.cd <= 0) { e.flip = 0.5; e.cd = 3.2; if (near(e.x)) Sound.fx('spin'); } else { if (!e.fast) e.dir = sgn(dx) || -1; e.vx = adx < 750 ? e.dir * (e.fast ? 260 : 45) : 0; } }
        e.snap = e.flip > 0;
        const w = bodyMove(e, dt, 24, 70, 0); if (w || (e.ground && e.vx && edge(e))) { e.x -= e.vx * dt; if (e.fast) e.dir *= -1; }
        break;
      }
    }
  }

  // projectiles that are not straight shots: ink blobs and popcorn kernels
  function update(dt) {
    const list = L.w7shots; if (!list || !list.length) return;
    for (const s of list) {
      s.t += dt; s.vy += s.g * dt; s.x += s.vx * dt; s.y += s.vy * dt;
      const f = floorAt(s.x, s.y - 30, 2);
      if ((f && s.y >= f.y) || s.t > 4) { s.dead = true; if (near(s.x)) for (let i = 0; i < 3; i++) part({ x: s.x, y: s.y, vx: rnd(-80, 80), vy: rnd(-160, -40), life: 0.4, s: rnd(5, 9), col: s.k === 'ink' ? 'rgba(60,30,90,' : 'rgba(255,240,190,', k: 'dust' }); continue; }
      if (!P.dead && state === 'play' && bodyHit(s.x, s.y, 12)) { s.dead = true; if (P.star <= 0) hurt(s); }
    }
    L.w7shots = list.filter(s => !s.dead);
  }
  function drawShots() {
    for (const s of L.w7shots || []) {
      if (s.k === 'ink') { ctx.fillStyle = '#3a1a5a'; ctx.beginPath(); ctx.arc(s.x, s.y, 11, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(200,160,255,.6)'; ctx.beginPath(); ctx.arc(s.x - 3, s.y - 3, 4, 0, TAU); ctx.fill(); }
      else { ctx.fillStyle = '#fff6d8'; ctx.beginPath(); ctx.arc(s.x, s.y, 8, 0, TAU); ctx.arc(s.x + 5, s.y - 4, 6, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(s.x - 3, s.y + 3, 3, 0, TAU); ctx.fill(); }
    }
  }

  function drawEnemy(e) {
    const s = OWN[e.type], im = IMG['e_' + e.type]; if (!s || !im) return false;
    let w = im.width * s, h = im.height * s; const t = e.type;
    if (W2.CENTRED[t]) {
      let rot = 0;
      if (t === 'gearbot') { ctx.strokeStyle = 'rgba(255,214,120,.35)'; ctx.lineWidth = 3; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.ellipse(e.ax, e.ay, e.r, e.r * 0.8, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); rot = e.spinA; }
      if (t === 'fish' && e.mode === 'tell') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(SPR.glowPink, e.x - 45, e.y - 45, 90, 90); ctx.restore(); }
      if (t === 'fish' && e.mode === 'lunge') rot = Math.atan2(e.vy, Math.abs(e.vx)) * (e.vx > 0 ? 1 : -1);
      if (t === 'balloondog') { ctx.strokeStyle = 'rgba(255,255,255,.6)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(e.x, e.y + h * 0.4); ctx.quadraticCurveTo(e.x + Math.sin(e.t * 3) * 14, e.y + h * 0.4 + 40, e.x, e.y + h * 0.4 + 80); ctx.stroke(); if (e.hp <= 1) { w *= 0.72; h *= 0.72; rot = Math.sin(e.t * 20) * 0.3; } }
      if (t === 'squid') { h *= 1 + (e.squirt || 0) * 0.6; w *= 1 - (e.squirt || 0) * 0.3; }
      drawImg(im, e.x, e.y, w, h, e.dir > 0, rot, 0.5, 0.5);
      return true;
    }
    if (t === 'cuckoo') {
      const bx = e.x, by = e.y;   // little clock house on a post
      ctx.fillStyle = '#5a3a1a'; ctx.fillRect(bx - 6, by - 70, 12, 70);
      ctx.fillStyle = '#8a5a2a'; ctx.fillRect(bx - 44, by - 150, 88, 82); ctx.fillStyle = '#6a3a1a'; ctx.beginPath(); ctx.moveTo(bx - 54, by - 150); ctx.lineTo(bx, by - 196); ctx.lineTo(bx + 54, by - 150); ctx.fill();
      ctx.fillStyle = '#fff4d0'; ctx.beginPath(); ctx.arc(bx, by - 96, 18, 0, TAU); ctx.fill(); ctx.strokeStyle = '#2a1a0a'; ctx.lineWidth = 2; const a = W7.clock * 2;
      ctx.beginPath(); ctx.moveTo(bx, by - 96); ctx.lineTo(bx + Math.cos(a) * 12, by - 96 + Math.sin(a) * 12); ctx.moveTo(bx, by - 96); ctx.lineTo(bx, by - 110); ctx.stroke();
      ctx.fillStyle = '#1a0a0a'; ctx.fillRect(bx - 18, by - 146, 36, 30);
      if (e.k > 0) drawImg(im, bx + e.dir * e.k * 40, by - 112, w * 0.7, h * 0.7, e.dir > 0);
      return true;
    }
    shadowAt(e.x, e.y, 30);
    let rot = 0, y = e.y, bob = e.vx ? Math.abs(Math.sin(e.t * 9)) * 3 : 0;
    if (t === 'puffer' && e.puff > 0) {
      const k = 1 + e.puff * 0.55; w *= k; h *= k;
      ctx.fillStyle = '#ffd447'; ctx.strokeStyle = '#a06a10'; ctx.lineWidth = 2;
      for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + e.t, r0 = h * 0.42, r1 = r0 + 18 * e.puff, cy = e.y - h * 0.48; ctx.beginPath(); ctx.moveTo(e.x + Math.cos(a - 0.12) * r0, cy + Math.sin(a - 0.12) * r0); ctx.lineTo(e.x + Math.cos(a) * r1, cy + Math.sin(a) * r1); ctx.lineTo(e.x + Math.cos(a + 0.12) * r0, cy + Math.sin(a + 0.12) * r0); ctx.fill(); ctx.stroke(); }
    }
    if (t === 'mouse' && e.mode === 'wind') { const k = Math.cos(e.t * 30); ctx.fillStyle = '#ffd447'; ctx.fillRect(e.x - e.dir * 30 - 3, e.y - 50, 6, 20); ctx.fillRect(e.x - e.dir * 30 - 12 * Math.abs(k), e.y - 56, 24 * Math.abs(k), 8); }
    if (t === 'popcorn' && e.hot > 0) { e.x += Math.sin(e.t * 70) * e.hot * 3; }
    if (t === 'raptor') { if (e.mode === 'crouch') { h *= 0.85; w *= 1.08; } if (!e.ground) rot = -e.dir * 0.25; }
    if (t === 'trike') { if (e.mode === 'paw') rot = Math.sin(e.t * 25) * 0.05; if (e.mode === 'dizzy') for (let i = 0; i < 3; i++) { const a = e.t * 6 + i * TAU / 3; ctx.fillStyle = '#ffd447'; ctx.font = 'bold 18px sans-serif'; ctx.fillText('*', e.x + Math.cos(a) * 30 - 5, e.y - h - 6 + Math.sin(a) * 8); } }
    if (t === 'hourglass' && e.flip > 0) rot = (1 - e.flip / 0.5) * Math.PI;
    if (t === 'hourglass' && e.hp <= 1) ctx.filter = 'hue-rotate(160deg) saturate(1.6)';
    if (t === 'soldier' && e.aim > 0) bob = -3;
    if (rot && (t === 'hourglass')) drawImg(im, e.x, y - h / 2, w, h, e.dir > 0, rot, 0.5, 0.5);
    else drawImg(im, e.x, y - bob, w, h, e.dir > 0, rot);
    ctx.filter = 'none';
    if (t === 'popcorn' && e.hot > 0) e.x -= Math.sin(e.t * 70) * e.hot * 3;
    if (t === 'hourglass' && e.fast && !e.flip) { ctx.globalAlpha = 0.3; drawImg(im, e.x - e.dir * 22, y, w, h, e.dir > 0); ctx.globalAlpha = 1; }
    return true;
  }

  // ---- elites: a glowing, tougher monster late in a world; worth 5 vinyls ----
  function makeElites(id, L) {
    const st = (id - 1) % 5 + 1; if (id < 6 || st < 3) return;
    const pool = L.enemies.filter(e => e.type !== 'pad' && e.type !== 'bat' && e.type !== 'cuckoo' && e.x > L.width * 0.45);
    const n = st === 5 ? 3 : 2;
    for (let i = 0; i < n && pool.length; i++) { const e = pool.splice(Math.floor(pool.length * (i + 0.5) / n) % pool.length, 1)[0]; e.elite = true; }
  }
  return { OWN, enemy, update, drawShots, drawEnemy, makeElites };
})();
