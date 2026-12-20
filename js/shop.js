// The Adventures of Retro - RETROITIS, Rocco & Angel's game store (Rocco & Katelyn's in World 2, Damien & Katelyn's in World 3, Rocco & Michael's in World 4).
// Every world map has a side trail to the store. Inside, Retro walks around and talks to
// Rocco at the counter (lives and power-ups), Angel (Katelyn in World 2) at the jacket rack (new jacket colours),
// plays the Jukebox or the Mixtape Bonus arcade cabinet. Banked vinyls pay for everything.
'use strict';
const SHOP = (() => {
  const JACKETS = [
    { id: 'red', name: 'Varsity Red', price: 0, hue: null },
    { id: 'blue', name: 'Royal Blue', price: 150, hue: 220 },
    { id: 'green', name: 'Emerald Green', price: 150, hue: 140 },
    { id: 'pink', name: 'Neon Pink', price: 200, hue: 315 },
    { id: 'purple', name: 'Ultra Violet', price: 200, hue: 270 },
    { id: 'black', name: 'Midnight', price: 250, hue: 0, dark: true },
    { id: 'gold', name: 'Solid Gold', price: 400, hue: 46, gold: true },
  ];
  const RSPR = ['r_idle', 'r_runA', 'r_runB', 'r_runC', 'r_runD', 'r_jump', 'r_run4', 'r_ball', 'r_hurt', 'r_thumb', 'r_idleG', 'r_idleX', 'r_climbA', 'r_climbB'];
  const ORIG = {}; let applied = 'red', S = null;
  const cache = {};

  // ---- recolour the red jacket (and sneakers) of Retro's sprites ----
  function recolor(im, J) {
    const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0);
    if (!J.hue && J.hue !== 0) return c;
    let id; try { id = g.getImageData(0, 0, c.width, c.height); } catch (e) { return c; }
    const d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] < 10) continue;
      const r = d[i] / 255, gg = d[i + 1] / 255, b = d[i + 2] / 255, mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), dl = mx - mn;
      if (dl < 0.18 || mx !== r) continue;
      let h = ((gg - b) / dl) * 60; if (h < 0) h += 360; const s = dl / mx;
      if (!(h <= 16 || h >= 338) || s < 0.42 || mx < 0.22) continue;
      let nh = J.hue, ns = s, nv = mx;
      if (J.dark) { ns = 0.12; nv = mx * 0.32 + 0.04; }
      if (J.gold) { ns = Math.min(1, s * 0.85); nv = Math.min(1, mx * 1.2 + 0.05); }
      const C = nv * ns, X = C * (1 - Math.abs((nh / 60) % 2 - 1)), m0 = nv - C;
      const [R, G2, B] = nh < 60 ? [C, X, 0] : nh < 120 ? [X, C, 0] : nh < 180 ? [0, C, X] : nh < 240 ? [0, X, C] : nh < 300 ? [X, 0, C] : [C, 0, X];
      d[i] = (R + m0) * 255; d[i + 1] = (G2 + m0) * 255; d[i + 2] = (B + m0) * 255;
    }
    g.putImageData(id, 0, 0); return c;
  }
  function jacket(id) { return JACKETS.find(j => j.id === id) || JACKETS[0]; }
  // keeps IMG's Retro sprites in the outfit that is worn; cheap when nothing changed
  function apply() {
    const want = save.outfit || 'red'; if (want === applied) return;
    if (!IMG.r_idle || !IMG.r_idle.width) return;
    for (const k of RSPR) { if (!ORIG[k]) ORIG[k] = IMG[k]; IMG[k] = want === 'red' ? ORIG[k] : recolor(ORIG[k], jacket(want)); }
    applied = want;
    const id = IMG.r_idle, hc = document.createElement('canvas'); hc.width = hc.height = 110; const g = hc.getContext('2d');
    const sw = id.width * 0.9, sh = id.height * 0.36; g.drawImage(id, id.width * 0.05, 0, sw, sh, 110 / 2 - 50, 4, 100, 100 * sh / sw); SPR.head = hc;
  }
  function preview(id) { const k = 'p_' + id; if (!cache[k]) cache[k] = recolor(ORIG.r_idle || IMG.r_idle, jacket(id)); return cache[k]; }

  // ---- what is for sale ----
  function goods() {
    const own = save.own || {}; save.own = own;
    return [
      { name: 'Extra Life', desc: 'One more try for Retro · have ' + game.lives, price: 60, buy: () => { game.lives++; Sound.fx('oneup'); } },
      { name: 'Lucky Star', desc: 'Start your next stage in 3D MODE · have ' + (save.luckyStar || 0), price: 100, buy: () => { save.luckyStar = (save.luckyStar || 0) + 1; } },
      { name: 'Card Picker', desc: 'Goal card spins slow on your next clear · have ' + (save.picker || 0), price: 150, buy: () => { save.picker = (save.picker || 0) + 1; } },
      { name: 'Checkpoint Tape', desc: 'Hold DOWN 1s to save anywhere · have ' + (save.cpTape || 0), price: 150, buy: () => { save.cpTape = (save.cpTape || 0) + 1; } },
      { name: 'Spare Mixtape', desc: 'Start your next stage in GROOVE · have ' + (save.spareMix || 0), price: 200, buy: () => { save.spareMix = (save.spareMix || 0) + 1; } },
      { name: 'Shield Cassette', desc: 'Bubble that blocks one hit next stage · have ' + (save.shield || 0), price: 250, buy: () => { save.shield = (save.shield || 0) + 1; } },
      { name: 'Gold Cart Radar', desc: own.radar ? 'Owned · beeps near golden carts' : 'Beeps faster near hidden golden carts', price: 500, owned: own.radar, buy: () => { own.radar = 1; } },
      { name: 'Vinyl Magnet', desc: own.magnet ? 'Owned · records fly to you' : 'Nearby records fly to you, forever', price: 400, owned: own.magnet, buy: () => { own.magnet = 1; } },
    ];
  }
  function jackets() {
    const own = save.own || {}; save.own = own;
    return JACKETS.map(J => {
      const has = J.price === 0 || own['j_' + J.id], worn = (save.outfit || 'red') === J.id;
      return { name: J.name, desc: worn ? 'Wearing it' : has ? 'Owned · select to wear' : 'A fresh look for Retro', price: has ? 0 : J.price, jacket: J.id, owned: has, worn,
        buy: () => { own['j_' + J.id] = 1; save.outfit = J.id; } };
    });
  }
  function songs() {
    const out = [{ id: 'title', name: 'Title Theme' }], top = Math.min(LEVELS.length, save.unlocked || 1);
    for (let w = 1; w <= Math.ceil(top / 5); w++) {
      if (MAPS[w - 1]) out.push({ id: MAPS[w - 1].song, name: 'World ' + w + ' · ' + MAPS[w - 1].name });
      for (let i = (w - 1) * 5 + 1; i <= Math.min(top, w * 5); i++) out.push({ id: 'lv' + i, name: w + '-' + (i - (w - 1) * 5) + ' · ' + LEVELS[i - 1] });
    }
    out.push({ id: 'boss', name: 'Boss Battle' }, { id: 'star', name: '3D Mode' });
    return out;
  }

  // ---- the store floor ----
  // x positions are fractions of the screen width
  const ST = [
    { id: 'exit', x: 0.05, label: '◀ Exit' },
    { id: 'rocco', x: 0.27, get label() { return 'Talk to ' + P1().name; } },
    { id: 'angel', x: 0.5, get label() { return 'Talk to ' + P2().name; } },   // the jacket-rack keeper's spot
    { id: 'jukebox', x: 0.755, label: 'Jukebox' },
    { id: 'arcade', x: 0.91, label: 'Mixtape Bonus' },
  ];
  const LINES = {
    rocco: { hi: ['Welcome to Retroitis!', 'Hey Retro! Good to see ya!', 'Fresh stock just came in!'], open: ['What can I get ya?', 'Lives, stars, shields, radars. Take your pick!'],
      buy: ['Pleasure doing business!', 'Great pick!', 'Enjoy, buddy!'], poor: ["Come back with more vinyls, buddy!", 'Not enough vinyls yet!'], bye: ['See ya, Retro!', 'Come back soon!'] },
    angel: { hi: ['Enjoy your game system, sir!', 'Look who it is!', 'Retro! My favorite customer!'], open: ['Need a fresh jacket?', 'These just came off the rack!'],
      buy: ['Lookin\' sharp, my friend!', 'Enjoy your new jacket, sir!', 'Now THAT is style!'], poor: ['Ooh, not enough vinyls, my friend.', 'Save up a little more!'],
      wear: ['Classic look!', 'Suits you!'], arcade: ['That cabinet needs all 15 golden carts of this world!'], bye: ['Take care out there!', 'Enjoy your game system, sir!'] },
    damien: { hi: ['Hey Retro, welcome in!', 'Oh nice, Retro\'s here!', 'What\'s up, Retro?'], open: ['What are you looking for today?', 'Lives, shields, radars... got it all.'],
      buy: ['Good call, man!', 'Nice, that one\'s great!', 'Enjoy it!'], poor: ['Not enough vinyls yet, man.', 'Grab a few more vinyls and come back!'], bye: ['Later, Retro!', 'Good luck out there!'] },
    michael: { hi: ['Yo Retro! Welcome in!', 'There he is!', 'Hey buddy, good to see ya!'], open: ['Check out these jackets, man!', 'Fresh threads right here!'],
      buy: ['Ohh, that\'s a good look!', 'Nice pick, buddy!', 'Spooky good!'], poor: ['Need a few more vinyls, buddy.', 'Almost there, keep collecting!'],
      wear: ['Lookin\' good!', 'That\'s the one!'], arcade: ['That cabinet needs all 15 golden carts of this world!'], bye: ['Catch ya later, Retro!', 'Stay spooky!'] },
    katelyn: { hi: ['Hi Retro! Welcome in!', 'Oh hey, Retro!', 'Love the jacket!'], open: ['Wanna try a new look?', 'Fresh jackets, just for you!'],
      buy: ['Oh, that looks SO good on you!', 'Great choice!', 'Totally your color!'], poor: ['Aww, not enough vinyls yet!', 'Save up a little more, okay?'],
      wear: ['Cute!', 'Love that one!'], arcade: ['That cabinet needs all 15 golden carts of this world!'], bye: ['Bye Retro! Come back soon!', 'See you next time!'] },
  };
  // who runs the jacket rack: Katelyn in World 2, Angel everywhere else
  const KEEP2 = { angel: { id: 'angel', name: 'Angel', h: 1.1 }, katelyn: { id: 'katelyn', name: 'Katelyn', h: 0.86 }, michael: { id: 'michael', name: 'Michael', h: 0.93 } };
  const KEEP1 = { rocco: { id: 'rocco', name: 'Rocco', h: 0.94 }, damien: { id: 'damien', name: 'Damien', h: 0.98 } };
  const WN = () => (typeof MAPV !== 'undefined' ? MAPV.w : 1);
  // who runs the counter (Damien in World 3) and the jacket rack (Katelyn in Worlds 2 and 3, Michael in World 4)
  const P1 = () => (WN() === 3 ? KEEP1.damien : KEEP1.rocco);
  const P2 = () => (WN() === 2 || WN() === 3 ? KEEP2.katelyn : WN() === 4 ? KEEP2.michael : KEEP2.angel);
  const LN = who => LINES[who === 'angel' ? P2().id : who === 'rocco' ? P1().id : who];
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const FY = () => H * 0.94, KH = () => H * 0.46, RH = () => H * 0.27;
  const HS = { get rocco() { return P1().h; }, get angel() { return P2().h; } };   // Angel stands a head taller than Rocco
  const sx = st => W * (typeof st === 'string' ? ST.find(s => s.id === st).x : st.x);

  function open() {
    S = { x: W * 0.1, dir: 1, dist: 0, moving: false, t: 0, panel: null, walkTo: null, said: {}, say: { rocco: null, angel: null }, wave: { rocco: 1.6, angel: 1.6 }, playing: null };
    setState('shop'); Sound.fx('confirm');
    say('rocco', pick(LN('rocco').hi)); setTimeout(() => S && say('angel', pick(LN('angel').hi)), 900);
  }
  function leave() {
    if (!S || S.leaving) return; S.leaving = true; persist(); Sound.fx('select');
    say('rocco', pick(LN('rocco').bye)); say('angel', pick(LN('angel').bye));
    fade(() => { S = null; setState('map'); Sound.stop(); Sound.play(MAPS[MAPV.w - 1].song); });
  }
  function say(who, text, t = 2.6) { if (!S) return; S.say[who] = { text, t }; S.wave[who] = Math.max(S.wave[who], 0.9); }
  function interact(st) {
    S.walkTo = null;
    if (st.id === 'exit') return leave();
    Sound.fx('confirm');
    if (st.id === 'arcade') {
      const w = MAPV.w, g = worldGolds(w);
      if (g < 15) { Sound.fx('bump'); say('angel', LN('angel').arcade[0] + ' (' + g + ' / 15)', 3.2); return; }
      startMixtape(w, () => { setState('shop'); Sound.stop(); Sound.play(S && S.playing || MAPS[MAPV.w - 1].song); });
      return;
    }
    S.panel = { kind: st.id, sel: 0, top: 0 };
    if (st.id === 'angel') { const i = jackets().findIndex(j => j.worn); S.panel.sel = Math.max(0, i); }
    if (st.id === 'rocco' || st.id === 'angel') say(st.id, pick(LN(st.id).open));
  }
  function list() { const k = S.panel.kind; return k === 'rocco' ? goods() : k === 'angel' ? jackets() : songs(); }
  function act(i) {
    const k = S.panel.kind, it = list()[i]; if (!it) return;
    if (k === 'jukebox') { S.playing = it.id; Sound.stop(); Sound.play(it.id); Sound.fx('select'); return; }
    if (it.jacket && it.owned) { if (!it.worn) { save.outfit = it.jacket; persist(); Sound.fx('confirm'); say('angel', pick(LN('angel').wear)); } return; }
    if (it.owned) { Sound.fx('bump'); return; }
    if ((save.bank || 0) < it.price) { Sound.fx('bump'); say(k, pick(LN(k).poor)); return; }
    save.bank -= it.price; it.buy(); persist(); Sound.fx('cart'); say(k, pick(LN(k).buy));
  }
  function near() { let best = null, bd = 1e9; for (const st of ST) { const d = Math.abs(sx(st) - S.x); if (d < bd) { bd = d; best = st; } } return bd < Math.max(60, W * 0.06) ? best : null; }

  const ROWS = 6;
  function panelBox() {
    const onRight = sx(S.panel.kind) < W * 0.5, pw = Math.min(560, W * 0.46);
    return { x: onRight ? W - pw - W * 0.03 : W * 0.03, y: H * 0.1, w: pw, h: H * 0.72 };
  }
  function rowRect(i) { const b = panelBox(), rh = Math.min(72, (b.h - 110) / ROWS); return { x: b.x + 16, y: b.y + 86 + i * rh, w: b.w - 32, h: rh - 8 }; }

  function update(dt) {
    if (!S) return; S.t += dt;
    for (const k of ['rocco', 'angel']) { const b = S.say[k]; if (b && (b.t -= dt) <= 0) S.say[k] = null; S.wave[k] = Math.max(0, S.wave[k] - dt); }
    if (S.leaving) return;
    if (S.panel) {
      const P_ = S.panel, L_ = list();
      if (inp.dp) { P_.sel = Math.min(L_.length - 1, P_.sel + 1); Sound.fx('select'); }
      if (inp.up) { P_.sel = Math.max(0, P_.sel - 1); Sound.fx('select'); }
      P_.top = Math.max(0, clamp(P_.top, P_.sel - ROWS + 1, P_.sel));
      if (inp.cp) act(P_.sel);
      else if (KD_back() || inp.pp || inp.fp || inp.lp || inp.rp) { S.panel = null; Sound.fx('select'); }
      return;
    }
    const dx = inp.r - inp.l, sp = W * 0.32 + 120;
    let mv = 0;
    if (dx) { mv = dx * sp * dt; S.walkTo = null; }
    else if (S.walkTo) { const tx = sx(S.walkTo), d = tx - S.x; if (Math.abs(d) < 8) interact(S.walkTo); else mv = Math.sign(d) * Math.min(Math.abs(d), sp * dt); }
    S.moving = mv !== 0; if (mv) { S.dir = Math.sign(mv); S.dist += Math.abs(mv); }
    S.x = clamp(S.x + mv, W * 0.02, W * 0.97);
    if (S.x <= W * 0.021 && dx < 0) return leave();
    const n = near();
    if (n && (n.id === 'rocco' || n.id === 'angel') && !S.said[n.id] && !S.say[n.id]) { S.said[n.id] = 1; say(n.id, pick(LN(n.id).hi)); }
    if (!n) S.said = {};
    if (n && (inp.up || inp.cp)) interact(n);
    else if (KD_back() || inp.pp) leave();
  }
  function tap(x, y) {
    if (!S || S.leaving) return;
    if (S.panel) {
      const b = panelBox(), L_ = list(), P_ = S.panel;
      if (x < b.x || x > b.x + b.w || y < b.y || y > b.y + b.h) { S.panel = null; Sound.fx('select'); return; }
      for (let i = 0; i < ROWS; i++) { const r = rowRect(i), k = P_.top + i; if (k < L_.length && x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) { if (P_.sel === k) act(k); else { P_.sel = k; Sound.fx('select'); } return; } }
      if (y > b.y + b.h * 0.55) P_.top = Math.min(Math.max(0, L_.length - ROWS), P_.top + 3); else if (y > b.y + 80) P_.top = Math.max(0, P_.top - 3);
      return;
    }
    if (x < 170 && y < 80) return leave();
    let best = null, bd = 1e9; for (const st of ST) { const d = Math.abs(sx(st) - x); if (d < bd) { bd = d; best = st; } }
    if (best && bd < W * 0.09) { const n = near(); if (n === best) interact(best); else S.walkTo = best; }
  }

  // ---- drawing ----
  const im = k => IMG[k] && IMG[k].width ? IMG[k] : null;
  function prop(k, cx, baseY, h, alpha = 1) { const i = im(k); if (!i) return; const w = i.width * h / i.height; ctx.globalAlpha = alpha; ctx.drawImage(i, cx - w / 2, baseY - h, w, h); ctx.globalAlpha = 1; return w; }
  function shadow(cx, y, rx) { ctx.fillStyle = 'rgba(20,8,20,.35)'; ctx.beginPath(); ctx.ellipse(cx, y, rx, rx * 0.22, 0, 0, TAU); ctx.fill(); }
  function keeper(who, cx, baseY) {
    const talking = S.wave[who] > 0, i = im('k_' + (who === 'angel' ? P2().id : P1().id) + (talking ? '_b' : '_a')); if (!i) return;
    const h = KH() * HS[who], w = i.width * h / i.height, br = 1 + Math.sin(S.t * 2.3 + (who === 'angel' ? 1.3 : 0)) * 0.012;
    shadow(cx, baseY, w * 0.42);
    ctx.save(); ctx.translate(cx, baseY); ctx.scale(1 / br, br); ctx.drawImage(i, -w / 2, -h, w, h); ctx.restore();
  }
  function bubble(who, cx, topY) {
    const b = S.say[who]; if (!b) return;
    ctx.font = `20px ${FONT}`; const maxW = Math.min(300, W * 0.26), words = b.text.split(' '), lines = []; let cur = '';
    for (const wd of words) { const t = cur ? cur + ' ' + wd : wd; if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = wd; } else cur = t; } if (cur) lines.push(cur);
    const bw = Math.max(...lines.map(l => ctx.measureText(l).width)) + 34, bh = lines.length * 26 + 22;
    let bx = clamp(cx - bw / 2, 10, W - bw - 10); const by = Math.max(10, topY - bh - 22);
    ctx.globalAlpha = Math.min(1, b.t * 3);
    ctx.fillStyle = '#fff'; ctx.strokeStyle = '#1b0b2e'; ctx.lineWidth = 4; rr(ctx, bx, by, bw, bh, 16); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 10, by + bh - 2); ctx.lineTo(cx + 4, by + bh + 18); ctx.lineTo(cx + 14, by + bh - 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(cx - 12, by + bh - 6, 28, 6);
    ctx.fillStyle = '#ff3d6e'; ctx.font = `15px ${FONT}`; ctx.textAlign = 'left'; ctx.fillText((who === 'rocco' ? P1() : P2()).name.toUpperCase(), bx + 14, by + 16);
    lines.forEach((l, i) => txt(l, bx + 17, by + 38 + i * 26, 20, { fill: '#1b0b2e', stroke: false }));
    ctx.globalAlpha = 1;
  }
  function draw() {
    if (!S) return;
    const room = im('shop_room'); if (room) coverImg(room, 1, 0, 0); else { ctx.fillStyle = '#3a1d10'; ctx.fillRect(0, 0, W, H); }
    ctx.fillStyle = 'rgba(30,10,40,.12)'; ctx.fillRect(0, 0, W, H);
    const fy = FY(), kh = KH();
    // back row: rack, jukebox, arcade
    const rX = sx('angel') + W * 0.1;
    prop('p_rack', rX, fy - H * 0.03, H * 0.36);
    const n = S.panel ? null : near();
    const glowAt = (cx, cy, r) => { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(S.t * 4); ctx.drawImage(SPR.glow, cx - r, cy - r, r * 2, r * 2); ctx.restore(); };
    if (n && n.id === 'jukebox') glowAt(sx('jukebox'), fy - H * 0.22, H * 0.24);
    shadow(sx('jukebox'), fy - H * 0.01, H * 0.09); prop('p_jukebox', sx('jukebox'), fy - H * 0.005, H * 0.4);
    if (n && n.id === 'arcade') glowAt(sx('arcade'), fy - H * 0.25, H * 0.26);
    shadow(sx('arcade'), fy - H * 0.01, H * 0.08); prop('p_arcade', sx('arcade'), fy, H * 0.47);
    // keepers: Rocco behind his counter, Angel by the jackets
    keeper('rocco', sx('rocco'), fy - H * 0.01);
    const cw = Math.min(W * 0.38, H * 0.75), ci = im('p_counter'); if (ci) { const ch = ci.height * cw / ci.width; shadow(sx('rocco'), fy + 2, cw * 0.48); ctx.drawImage(ci, sx('rocco') - cw / 2, fy + 4 - ch, cw, ch); }
    keeper('angel', sx('angel'), fy);
    // exit door marker
    ctx.fillStyle = 'rgba(27,11,46,.8)'; rr(ctx, 8, fy - H * 0.5, 64, H * 0.48, 10); ctx.fill(); ctx.strokeStyle = n && n.id === 'exit' ? '#ffd447' : 'rgba(255,212,71,.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.save(); ctx.translate(48, fy - H * 0.26); ctx.rotate(-Math.PI / 2); txt('EXIT', 0, 0, 26, { align: 'center', fill: '#7dff8a', lw: 5 }); ctx.restore();
    // Retro
    const key = S.moving ? ['r_runA', 'r_runB', 'r_runC', 'r_runD'][Math.floor(S.dist / 46) % 4] : 'r_idle', ri = IMG[key], rh = RH(), rw = ri.width * rh / ri.height;
    shadow(S.x, fy + 6, rw * 0.32);
    ctx.save(); ctx.translate(S.x, fy + 8 + (S.moving ? 0 : Math.sin(S.t * 3) * 1.5)); if (S.dir < 0) ctx.scale(-1, 1); ctx.drawImage(ri, -rw * ((SPR.anc && SPR.anc[key]) || 0.5), -rh, rw, rh); ctx.restore();
    // prompt over the nearest station
    if (n) {
      const lab = (isTouch ? '' : n.id === 'exit' ? '' : '▲ ') + n.label, py = n.id === 'exit' ? fy - H * 0.55 : n.id === 'rocco' || n.id === 'angel' ? fy - kh * HS[n.id] - H * 0.08 : fy - H * 0.53;
      const bob = Math.sin(S.t * 5) * 4; ctx.font = `24px ${FONT}`; const tw = ctx.measureText(lab).width + 30, px = clamp(sx(n), tw / 2 + 8, W - tw / 2 - 8);
      if (!S.say[n.id]) { ctx.fillStyle = 'rgba(255,61,110,.92)'; rr(ctx, px - tw / 2, py - 30 + bob, tw, 40, 20); ctx.fill(); txt(lab, px, py - 2 + bob, 24, { align: 'center', lw: 5 }); }
    }
    bubble('rocco', sx('rocco'), fy - H * 0.01 - kh * HS.rocco);
    bubble('angel', sx('angel'), fy - kh * HS.angel);
    // HUD
    ctx.fillStyle = 'rgba(27,11,46,.86)'; rr(ctx, 12, 12, 150, 48, 20); ctx.fill(); ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 3; ctx.stroke(); txt('◀ Leave', 87, 45, 24, { align: 'center', fill: '#9ff3ff', lw: 5 });
    ctx.fillStyle = 'rgba(27,11,46,.86)'; rr(ctx, W - 250, 12, 236, 48, 20); ctx.fill(); ctx.stroke();
    ctx.drawImage(IMG.i_vinyl, W - 238, 20, 32, 32); txt((save.bank || 0) + '', W - 196, 47, 28, { fill: '#ffd447', lw: 6 });
    ctx.drawImage(SPR.head, W - 100, 16, 40, 40); txt('× ' + game.lives, W - 56, 47, 24, { lw: 5 });
    if (S.panel) drawPanel();
    ctx.globalAlpha = 0.8;
    txt(S.panel ? (isTouch ? 'Tap to choose · tap again to buy · tap outside to close' : '▲▼ choose · Enter / Jump buy · Esc close')
      : (isTouch ? 'Tap ' + P1().name + ', ' + P2().name + ', the jukebox or the arcade' : '◀▶ walk · ▲ / Enter talk · Esc leave'), W / 2, H - 8, 17, { align: 'center', lw: 4 });
    ctx.globalAlpha = 1;
  }
  function drawPanel() {
    const P_ = S.panel, b = panelBox(), L_ = list(), k = P_.kind;
    ctx.fillStyle = 'rgba(20,8,34,.93)'; rr(ctx, b.x, b.y, b.w, b.h, 24); ctx.fill(); ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 4; ctx.stroke();
    const lg = im('retroitis_logo'); if (lg) ctx.drawImage(lg, b.x + 14, b.y + 10, 62, 62);
    txt(k === 'rocco' ? P1().name + "'s Counter" : k === 'angel' ? P2().name + "'s Jacket Rack" : 'Jukebox', b.x + 88, b.y + 46, 32, { fill: '#ffd447', lw: 7 });
    txt(k === 'jukebox' ? 'Pick a song to play' : 'Bank: ' + (save.bank || 0) + ' vinyls', b.x + 90, b.y + 70, 17, { fill: '#9ff3ff', lw: 4 });
    for (let i = 0; i < ROWS; i++) {
      const kk = P_.top + i, it = L_[kk]; if (!it) break; const r = rowRect(i), sel = kk === P_.sel;
      ctx.fillStyle = sel ? 'rgba(255,61,110,.9)' : 'rgba(45,20,70,.92)'; rr(ctx, r.x, r.y, r.w, r.h, 14); ctx.fill(); ctx.strokeStyle = sel ? '#ffd447' : 'rgba(255,212,71,.3)'; ctx.lineWidth = 2; ctx.stroke();
      if (k === 'jukebox') { txt((S.playing === it.id ? '♪ ' : '') + it.name, r.x + 16, r.y + r.h * 0.64, Math.min(22, r.h * 0.4), { fill: S.playing === it.id ? '#ffd447' : '#fff', lw: 5 }); continue; }
      let tx = r.x + 16;
      if (it.jacket) { const pv = preview(it.jacket), ph = r.h - 6, pw = pv.width * ph / pv.height; ctx.drawImage(pv, r.x + 8, r.y + 3, pw, ph); tx = r.x + 16 + Math.max(pw, 40); }
      txt(it.name, tx, r.y + r.h * 0.48, Math.min(24, r.h * 0.4), { lw: 5 }); txt(it.desc, tx, r.y + r.h * 0.86, Math.min(16, r.h * 0.27), { fill: '#9ff3ff', lw: 4 });
      if (it.worn) txt('WORN', r.x + r.w - 14, r.y + r.h * 0.62, 20, { align: 'right', fill: '#7dff8a', lw: 5 });
      else if (it.owned) txt('OWNED', r.x + r.w - 14, r.y + r.h * 0.62, 20, { align: 'right', fill: '#7dff8a', lw: 5 });
      else { const ok = (save.bank || 0) >= it.price, s = String(it.price); txt(s, r.x + r.w - 14, r.y + r.h * 0.62, 24, { align: 'right', fill: ok ? '#ffd447' : '#ff8a8a', lw: 5 }); ctx.font = `24px ${FONT}`; ctx.drawImage(IMG.i_vinyl, r.x + r.w - 46 - ctx.measureText(s).width, r.y + r.h * 0.62 - 21, 26, 26); }
    }
    const rh = Math.min(72, (b.h - 110) / ROWS);
    if (P_.top > 0) txt('▲', b.x + b.w / 2, b.y + 84, 20, { align: 'center', fill: '#ffd447', lw: 4 });
    if (P_.top + ROWS < L_.length) txt('▼', b.x + b.w / 2, b.y + 86 + ROWS * rh + 12, 20, { align: 'center', fill: '#ffd447', lw: 4 });
  }
  return { open, update, draw, tap, apply, JACKETS, get S() { return S; } };
})();
