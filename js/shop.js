// The Adventures of Retro - Retro's Record Shop (opened from the world map menu).
// Vinyls banked at the end of each stage buy lives, power-ups and new jacket colours;
// the Jukebox plays any song from the stages you have reached.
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
  const RSPR = ['r_idle', 'r_runA', 'r_runB', 'r_runC', 'r_runD', 'r_jump', 'r_run4', 'r_ball', 'r_hurt', 'r_thumb', 'r_idleG', 'r_idleX'];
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

  // ---- shop contents ----
  function items() {
    const own = save.own || {}, out = [];
    out.push({ name: 'Extra Life', desc: 'One more try for Retro', price: 60, buy: () => { game.lives++; Sound.fx('oneup'); } });
    out.push({ name: 'Lucky Star', desc: 'Start your next stage in 3D MODE · have ' + (save.luckyStar || 0), price: 100, buy: () => { save.luckyStar = (save.luckyStar || 0) + 1; } });
    out.push({ name: 'Vinyl Magnet', desc: own.magnet ? 'Owned · records fly to you' : 'Nearby records fly to you, forever', price: 400, owned: own.magnet, buy: () => { own.magnet = 1; } });
    for (const J of JACKETS) {
      const has = J.price === 0 || own['j_' + J.id], worn = (save.outfit || 'red') === J.id;
      out.push({ name: J.name + ' Jacket', desc: worn ? 'Wearing it' : has ? 'Owned · select to wear' : 'A fresh look for Retro', price: has ? 0 : J.price, jacket: J.id, owned: has, worn,
        buy: () => { own['j_' + J.id] = 1; save.outfit = J.id; } });
    }
    save.own = own; return out;
  }
  function songs() {
    const out = [{ id: 'title', name: 'Title Theme' }], top = Math.min(LEVELS.length, save.unlocked || 1);
    for (let w = 1; w <= Math.ceil(top / 5); w++) {
      if (MAPS[w - 1]) out.push({ id: MAPS[w - 1].song, name: 'World ' + w + ' · ' + MAPS[w - 1].name });
      for (let i = (w - 1) * 5 + 1; i <= Math.min(top, w * 5); i++) out.push({ id: 'lv' + i, name: (w) + '-' + (i - (w - 1) * 5) + ' · ' + LEVELS[i - 1] });
    }
    out.push({ id: 'boss', name: 'Boss Battle' }, { id: 'star', name: '3D Mode' });
    return out;
  }

  function open() { S = { tab: 0, sel: 0, top: 0, msg: '', msgT: 0, playing: null, prev: Sound.current }; MAPV.menu = null; setState('shop'); Sound.fx('confirm'); }
  function close() { S = null; persist(); setState('map'); Sound.stop(); Sound.play(MAPS[MAPV.w - 1].song); }
  function list() { return S.tab === 0 ? items() : songs(); }
  function act(i) {
    const L_ = list(), it = L_[i]; if (!it) return;
    if (S.tab === 1) { S.playing = it.id; Sound.stop(); Sound.play(it.id); Sound.fx('select'); return; }
    if (it.jacket && it.owned) { save.outfit = it.jacket; persist(); Sound.fx('confirm'); say('Looking sharp!'); return; }
    if (it.owned) { Sound.fx('bump'); return; }
    if ((save.bank || 0) < it.price) { Sound.fx('bump'); say('Not enough vinyls!'); return; }
    save.bank -= it.price; it.buy(); persist(); Sound.fx('cart'); say('Thanks for shopping!');
  }
  function say(s) { S.msg = s; S.msgT = 1.6; }
  const ROWS = 6;
  function rowRect(i) { const x = W * 0.42, w = W * 0.55, rh = Math.min(70, (H * 0.66) / ROWS); return { x, y: H * 0.24 + i * rh, w, h: rh - 8 }; }
  function tabRect(t) { return { x: W * 0.42 + t * 210, y: H * 0.13, w: 196, h: 48 }; }
  function update(dt) {
    if (!S) return; S.msgT -= dt;
    const L_ = list();
    if (inp.dp) { S.sel = Math.min(L_.length - 1, S.sel + 1); Sound.fx('select'); }
    if (inp.up) { S.sel = Math.max(0, S.sel - 1); Sound.fx('select'); }
    if (inp.lp || inp.rp) { S.tab = 1 - S.tab; S.sel = 0; S.top = 0; Sound.fx('select'); }
    S.top = clamp(S.top, S.sel - ROWS + 1, S.sel); S.top = Math.max(0, S.top);
    if (inp.cp) act(S.sel);
    else if (KD_back() || inp.pp || inp.fp) close();
  }
  function tap(x, y) {
    if (!S) return;
    for (const t of [0, 1]) { const r = tabRect(t); if (x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) { S.tab = t; S.sel = 0; S.top = 0; Sound.fx('select'); return; } }
    if (x < 150 && y < 80) { close(); return; }
    const L_ = list();
    for (let i = 0; i < ROWS; i++) { const r = rowRect(i), k = S.top + i; if (k < L_.length && x > r.x && x < r.x + r.w && y > r.y && y < r.y + r.h) { if (S.sel === k) act(k); else { S.sel = k; Sound.fx('select'); } return; } }
    if (y > H * 0.24 && x > W * 0.42) { if (y > H * 0.6) S.top = Math.min(Math.max(0, L_.length - ROWS), S.top + 3); else S.top = Math.max(0, S.top - 3); }
  }
  function draw() {
    if (!S) return;
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#2a0a3a'); g.addColorStop(1, '#0e0420'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // wall of records
    for (let y = 120; y < H; y += 120) for (let x = 30 + ((y / 120) % 2) * 60; x < W * 0.38; x += 120) { ctx.globalAlpha = 0.18; ctx.drawImage(IMG.i_vinyl, x, y, 80, 80); } ctx.globalAlpha = 1;
    ctx.fillStyle = 'rgba(255,212,71,.12)'; ctx.fillRect(0, H * 0.82, W * 0.4, H * 0.18);
    txt("RETRO'S RECORD SHOP", W * 0.2, 112, Math.min(40, W * 0.032), { align: 'center', fill: '#ffd447', lw: 8 });
    txt('◀ Back', 24, 44, 22, { fill: '#9ff3ff', lw: 5 });
    const L_ = list(), cur = L_[S.sel];
    const im = S.tab === 0 && cur && cur.jacket ? preview(cur.jacket) : IMG.r_idle, ph = Math.min(H * 0.55, 420), pw = im.width * ph / im.height;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(SPR.glow, W * 0.2 - 220, H * 0.86 - ph * 0.8, 440, 440); ctx.restore();
    ctx.drawImage(im, W * 0.2 - pw * ((SPR.anc && SPR.anc.r_idle) || 0.5), H * 0.86 - ph, pw, ph);
    ctx.drawImage(IMG.i_vinyl, W * 0.06, H * 0.9, 36, 36); txt((save.bank || 0) + ' vinyls', W * 0.06 + 46, H * 0.9 + 29, 28, { fill: '#ffd447', lw: 6 });
    ['SHOP', 'JUKEBOX'].forEach((n, t) => { const r = tabRect(t); ctx.fillStyle = S.tab === t ? '#ff3d6e' : 'rgba(27,11,46,.9)'; rr(ctx, r.x, r.y, r.w, r.h, 16); ctx.fill(); ctx.strokeStyle = '#ffd447'; ctx.lineWidth = 3; ctx.stroke(); txt(n, r.x + r.w / 2, r.y + 34, 24, { align: 'center', lw: 5 }); });
    for (let i = 0; i < ROWS; i++) {
      const k = S.top + i, it = L_[k]; if (!it) break; const r = rowRect(i), sel = k === S.sel;
      ctx.fillStyle = sel ? 'rgba(255,61,110,.88)' : 'rgba(27,11,46,.9)'; rr(ctx, r.x, r.y, r.w, r.h, 16); ctx.fill(); ctx.strokeStyle = sel ? '#ffd447' : 'rgba(255,212,71,.35)'; ctx.lineWidth = 2; ctx.stroke();
      if (S.tab === 0) {
        txt(it.name, r.x + 20, r.y + r.h * 0.48, Math.min(26, r.h * 0.42), { lw: 5 }); txt(it.desc, r.x + 20, r.y + r.h * 0.86, Math.min(17, r.h * 0.28), { fill: '#9ff3ff', lw: 4 });
        if (it.worn) txt('WORN', r.x + r.w - 20, r.y + r.h * 0.62, 22, { align: 'right', fill: '#7dff8a', lw: 5 });
        else if (it.owned) txt('OWNED', r.x + r.w - 20, r.y + r.h * 0.62, 22, { align: 'right', fill: '#7dff8a', lw: 5 });
        else { const ok = (save.bank || 0) >= it.price; txt(it.price + '', r.x + r.w - 20, r.y + r.h * 0.62, 26, { align: 'right', fill: ok ? '#ffd447' : '#ff8a8a', lw: 5 }); ctx.drawImage(IMG.i_vinyl, r.x + r.w - 92 - String(it.price).length * 6, r.y + r.h * 0.62 - 22, 26, 26); }
      } else {
        txt((S.playing === it.id ? '♪ ' : '') + it.name, r.x + 20, r.y + r.h * 0.64, Math.min(24, r.h * 0.4), { fill: S.playing === it.id ? '#ffd447' : '#fff', lw: 5 });
      }
    }
    if (S.top > 0) txt('▲', W * 0.42 + W * 0.275, H * 0.235, 22, { align: 'center', fill: '#ffd447', lw: 4 });
    if (S.top + ROWS < L_.length) txt('▼', W * 0.42 + W * 0.275, H * 0.24 + ROWS * Math.min(70, (H * 0.66) / ROWS) + 10, 22, { align: 'center', fill: '#ffd447', lw: 4 });
    if (S.msgT > 0) { ctx.globalAlpha = Math.min(1, S.msgT * 2); txt(S.msg, W * 0.2, H * 0.2, 30, { align: 'center', fill: '#7dff8a', lw: 6 }); ctx.globalAlpha = 1; }
    ctx.globalAlpha = 0.75; txt(isTouch ? 'Tap to choose · tap again to buy' : '▲▼ choose · ◀▶ shop / jukebox · Enter buy · Esc back', W / 2, H - 8, 16, { align: 'center', lw: 4 }); ctx.globalAlpha = 1;
  }
  return { open, update, draw, tap, apply, JACKETS };
})();
