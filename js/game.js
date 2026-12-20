// The Adventures of Retro — engine, rendering and game flow
'use strict';
const cv = document.getElementById('game'); let ctx = cv.getContext('2d');
let W = 1280, H = 720, SC = 1;
const TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a, b) => a + Math.random() * (b - a), sgn = v => v < 0 ? -1 : v > 0 ? 1 : 0;
const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
const FONT = "'Lilita One', 'Fredoka', system-ui, sans-serif";

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  let pw = innerWidth * dpr, ph = innerHeight * dpr;
  const cap = 1920 * 1200;  // sprite art tops out below this; more pixels only cost fill-rate if (pw * ph > cap) { const k = Math.sqrt(cap / (pw * ph)); pw *= k; ph *= k; }
  cv.width = Math.round(pw); cv.height = Math.round(ph);
  SC = Math.min(cv.height / 720, cv.width / 960);
  W = cv.width / SC; H = cv.height / SC;
  vign = null; if (typeof DCACHE !== 'undefined') DCACHE.clear();
}
addEventListener('resize', resize);

// ---------------- assets ----------------
const IMG = {};
const LIST = ['title_bg', 'retro_hero', 'l1_far', 'l1_mid', 'l2_far', 'l2_mid', 'l3_far', 'l3_mid', 'l4_far', 'l4_mid', 'l5_far', 'l5_mid', 'l6_far', 'l6_mid', 'l7_far', 'l7_mid', 'l8_far', 'l8_mid', 'l9_far', 'l9_mid', 'l10_far', 'l10_mid', 'l11_far', 'l11_mid', 'l12_far', 'l12_mid', 'l13_far', 'l13_mid', 'l14_far', 'l14_mid', 'l15_far', 'l15_mid', 'map1', 'map2', 'map3', 'r_idle', 'r_run4', 'r_jump', 'r_ball', 'r_hurt',
  'r_runA', 'r_runB', 'r_runC', 'r_runD', 'r_thumb', 'r_idleG', 'r_idleX', 'r_climbA', 'r_climbB',
  'i_vinyl', 'i_cassette', 'i_cart', 'i_gold', 'i_mixtape', 'i_glasses', 'e_crt', 'e_floppy', 'e_pad', 'e_hop', 'e_boss', 'e_king', 'e_crab', 'e_jelly', 'e_snake', 'e_gator', 'e_bot', 'e_ghost', 'e_book', 'e_ufo', 'e_comet', 'e_virus', 'e_bee', 'e_tumble', 'e_dice', 'e_snowy', 'e_knight', 'e_skater', 'e_rat', 'e_pigeon', 'e_dancer', 'e_mole', 'e_lizard', 'e_kite', 'e_mummy', 'e_propbot', 'e_pixel', 'e_rc', 'e_spider', 'e_brush', 'e_mallbot', 'e_captain', 'e_null', 'map4', 'map5', 'map6', 'l16_far', 'l16_mid', 'l17_far', 'l17_mid', 'l18_far', 'l18_mid', 'l19_far', 'l19_mid', 'l20_far', 'l20_mid', 'l21_far', 'l21_mid', 'l22_far', 'l22_mid', 'l23_far', 'l23_mid', 'l24_far', 'l24_mid', 'l25_far', 'l25_mid', 'l26_far', 'l26_mid', 'l27_far', 'l27_mid', 'l28_far', 'l28_mid', 'l29_far', 'l29_mid', 'l30_far', 'l30_mid', 'e_fish', 'e_puffer', 'e_squid', 'e_soldier', 'e_mouse', 'e_popcorn', 'e_balloondog', 'e_raptor', 'e_trike', 'e_cuckoo', 'e_gearbot', 'e_hourglass', 'e_tide', 'e_general', 'e_ringmaster', 'e_rex', 'e_curator', 'map7', 'map8', 'map9', 'map10', 'map11', 'l31_far', 'l31_mid', 'l32_far', 'l32_mid', 'l33_far', 'l33_mid', 'l34_far', 'l34_mid', 'l35_far', 'l35_mid', 'l36_far', 'l36_mid', 'l37_far', 'l37_mid', 'l38_far', 'l38_mid', 'l39_far', 'l39_mid', 'l40_far', 'l40_mid', 'l41_far', 'l41_mid', 'l42_far', 'l42_mid', 'l43_far', 'l43_mid', 'l44_far', 'l44_mid', 'l45_far', 'l45_mid', 'l46_far', 'l46_mid', 'l47_far', 'l47_mid', 'l48_far', 'l48_mid', 'l49_far', 'l49_mid', 'l50_far', 'l50_mid', 'l51_far', 'l51_mid', 'l52_far', 'l52_mid', 'l53_far', 'l53_mid', 'l54_far', 'l54_mid', 'l55_far', 'l55_mid', 'map12', 'l56_far', 'l56_mid', 'l57_far', 'l57_mid', 'l58_far', 'l58_mid', 'l59_far', 'l59_mid', 'l60_far', 'l60_mid', 'shop_room', 'p_counter', 'p_jukebox', 'p_arcade', 'p_rack', 'p_store', 'k_rocco_a', 'k_rocco_b', 'k_angel_a', 'k_angel_b', 'k_damien_a', 'k_damien_b', 'k_michael_a', 'k_michael_b', 'k_katelyn_a', 'k_katelyn_b', 'retroitis_logo'];
function loadAll(done) {
  let n = 0; const bar = document.querySelector('#bar i');
  LIST.forEach(k => {
    const im = new Image();
    im.onload = im.onerror = () => { n++; bar.style.width = (n / LIST.length * 100) + '%'; if (n === LIST.length) done(); };
    im.src = 'assets/' + k + '.webp'; IMG[k] = im;
  });
}
const SPR = {}; // derived sprites
function whiteOf(im) { const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); return c; }
function darkOf(im, col) { const c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); return c; }
function glowSprite(r, inner, outer) { const c = mk(r * 2, r * 2), g = c.getContext('2d'), gr = g.createRadialGradient(r, r, 0, r, r, r); gr.addColorStop(0, inner); gr.addColorStop(0.35, outer); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2); return c; }
function prepSprites() {
  const id = IMG.r_idle, hc = mk(110, 110), g = hc.getContext('2d');
  const sw = id.width * 0.9, sh = id.height * 0.36; g.drawImage(id, id.width * 0.05, 0, sw, sh, 110 / 2 - 50, 4, 100, 100 * sh / sw);
  SPR.head = hc;
  SPR.back = { v: darkOf(IMG.i_vinyl, 'rgba(0,0,0,0.25)'), c: darkOf(IMG.i_cassette, 'rgba(0,0,0,0.25)'), t: darkOf(IMG.i_cart, 'rgba(0,0,0,0.25)'), g: IMG.i_gold };
  SPR.anc = {};
  for (const k of ['r_idle', 'r_runA', 'r_runB', 'r_runC', 'r_runD', 'r_jump', 'r_run4', 'r_ball', 'r_hurt', 'r_thumb', 'r_idleG', 'r_idleX']) {
    try {
      const im = IMG[k], c = mk(im.width, im.height), g = c.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, y0 = k === 'r_ball' ? 0 : Math.floor(c.height * 0.15), y1 = k === 'r_ball' ? c.height : Math.floor(c.height * 0.6);
      let sx = 0, n = 0; for (let y = y0; y < y1; y += 2) for (let x = 0; x < c.width; x++) if (d[(y * c.width + x) * 4 + 3] > 60) { sx += x; n++; }
      SPR.anc[k] = n ? sx / n / c.width : 0.5;
    } catch (e) { SPR.anc[k] = 0.5; }
  }
  SPR.anc.r_hurt = 1 - SPR.anc.r_hurt;
  SPR.anc.r_climbA = 0.183; SPR.anc.r_climbB = 0.158; // anchored on the rope in the art
  // GLITCH RETRO, the World 12 boss: a giant photo-negative Retro facing left, plus RGB ghost copies
  {
    const src = IMG.r_idle, hh = 400, ww = Math.round(src.width * hh / src.height), c = mk(ww, hh), g = c.getContext('2d');
    g.translate(ww, 0); g.scale(-1, 1); g.drawImage(src, 0, 0, ww, hh);
    try { const d = g.getImageData(0, 0, ww, hh), p = d.data; for (let i = 0; i < p.length; i += 4) { if (!p[i + 3]) continue; const r = p[i], gg = p[i + 1], b = p[i + 2]; p[i] = Math.min(255, (255 - gg) * 0.8 + 50); p[i + 1] = (255 - r) * 0.45; p[i + 2] = Math.min(255, (255 - b) * 0.6 + 90); } g.putImageData(d, 0, 0); } catch (e) {}
    IMG.e_glitch = c; SPR.glitchM = darkOf(c, 'rgba(255,40,200,1)'); SPR.glitchC = darkOf(c, 'rgba(40,240,255,1)');
  }
  SPR.bossW = { e_boss: whiteOf(IMG.e_boss), e_king: whiteOf(IMG.e_king), e_mallbot: whiteOf(IMG.e_mallbot), e_captain: whiteOf(IMG.e_captain), e_null: whiteOf(IMG.e_null), e_tide: whiteOf(IMG.e_tide), e_general: whiteOf(IMG.e_general), e_ringmaster: whiteOf(IMG.e_ringmaster), e_rex: whiteOf(IMG.e_rex), e_curator: whiteOf(IMG.e_curator), e_glitch: whiteOf(IMG.e_glitch) };
  ['e_crt', 'e_floppy', 'e_pad'].forEach(k => SPR[k + 'W'] = whiteOf(IMG[k]));
  SPR.glowRed = glowSprite(64, 'rgba(255,230,180,0.9)', 'rgba(255,70,20,0.45)');
  SPR.cassDark = darkOf(IMG.i_cassette, 'rgba(120,70,140,0.35)');
  SPR.vinylDark = darkOf(IMG.i_vinyl, 'rgba(90,50,110,0.3)');
  SPR.glow = glowSprite(64, 'rgba(255,250,220,0.9)', 'rgba(255,200,90,0.35)');
  SPR.glowPink = glowSprite(64, 'rgba(255,220,240,0.9)', 'rgba(255,60,140,0.4)');
  SPR.glowBlue = glowSprite(64, 'rgba(220,250,255,0.9)', 'rgba(60,170,255,0.4)');
  SPR.mote = glowSprite(32, 'rgba(255,255,240,0.9)', 'rgba(255,240,200,0.25)');
}

// ---------------- procedural art ----------------
const ART = {};
function earthPattern(th) {
  const S = 256, c = mk(S, S), g = c.getContext('2d');
  g.fillStyle = th.earth; g.fillRect(0, 0, S, S);
  if (th.pattern === 'grid') {
    for (let i = 0; i <= 8; i++) { const v = i * 32; g.strokeStyle = th.band; g.globalAlpha = 0.55; g.lineWidth = 3; g.beginPath(); g.moveTo(v, 0); g.lineTo(v, S); g.moveTo(0, v); g.lineTo(S, v); g.stroke(); g.strokeStyle = th.bandHi; g.globalAlpha = 0.35; g.lineWidth = 1; g.stroke(); }
    g.globalAlpha = 1; return ctx.createPattern(c, 'repeat');
  }
  if (th.pattern === 'bricks') {
    for (let r = 0; r < 8; r++) for (let x = (r % 2) * 32 - 32; x < S; x += 64) {
      const y = r * 32; g.fillStyle = r % 3 ? th.earth : th.speck; g.fillRect(x + 2, y + 2, 60, 28);
      g.fillStyle = th.bandHi; g.globalAlpha = 0.35; g.fillRect(x + 2, y + 2, 60, 4); g.globalAlpha = 1;
      g.strokeStyle = th.band; g.lineWidth = 3; g.strokeRect(x + 1, y + 1, 62, 30);
    }
    return ctx.createPattern(c, 'repeat');
  }
  for (let b = 0; b < 8; b++) {
    const y0 = b * 32 + 14, ph = b * 1.7;
    const path = off => { g.beginPath(); for (let x = -4; x <= S + 4; x += 4) { const y = y0 + off + Math.sin(x / S * TAU * 2 + ph) * 5 + Math.sin(x / S * TAU * 4 + ph * 2) * 2; x < 0 ? g.moveTo(x, y) : g.lineTo(x, y); } };
    path(0); g.strokeStyle = th.band; g.lineWidth = 7; g.stroke();
    path(-6); g.strokeStyle = th.bandHi; g.globalAlpha = 0.45; g.lineWidth = 2.5; g.stroke(); g.globalAlpha = 1;
  }
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * S, y = Math.random() * S, r = rnd(1.5, 4.5);
    for (const ox of [0, -S, S]) for (const oy of [0, -S, S]) {
      g.fillStyle = i % 3 ? th.speck : th.bandHi; g.globalAlpha = i % 3 ? 0.35 : 0.5;
      g.beginPath(); g.ellipse(x + ox, y + oy, r * 1.4, r, 0, 0, TAU); g.fill();
    }
  }
  g.globalAlpha = 1;
  return ctx.createPattern(c, 'repeat');
}
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
function bolt(g, x, y, r) {
  const gr = g.createRadialGradient(x - r * 0.3, y - r * 0.3, 0, x, y, r); gr.addColorStop(0, '#fff'); gr.addColorStop(1, '#9aa3b5');
  g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.strokeStyle = 'rgba(40,30,60,.6)'; g.lineWidth = 1.2; g.stroke();
}
function blockArt() {
  const make = (fn) => { const c = mk(128, 128), g = c.getContext('2d'); g.scale(2, 2); fn(g); return c; };
  // Play block: arcade-button face in a dark bezel (the glowing triangle is drawn live)
  ART.box = make(g => {
    rr(g, 1, 1, 62, 62, 10); g.fillStyle = '#2a1745'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#12081f'; g.stroke();
    const gr = g.createLinearGradient(0, 6, 0, 58); gr.addColorStop(0, '#ff9fd0'); gr.addColorStop(0.45, '#ff4f9a'); gr.addColorStop(1, '#c41f6a');
    rr(g, 6, 6, 52, 52, 8); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = '#7a0f3f'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.4)'; rr(g, 9, 9, 46, 12, 5); g.fill();
    g.fillStyle = 'rgba(80,0,40,.25)'; rr(g, 9, 48, 46, 7, 3); g.fill();
    [[4.5, 4.5], [59.5, 4.5], [4.5, 59.5], [59.5, 59.5]].forEach(p => { g.fillStyle = '#5ff2ff'; g.beginPath(); g.arc(p[0], p[1], 1.6, 0, TAU); g.fill(); });
  });
  // Stop block: same button, powered down, with a dim square
  ART.used = make(g => {
    rr(g, 1, 1, 62, 62, 10); g.fillStyle = '#231a2e'; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#0e0a14'; g.stroke();
    const gr = g.createLinearGradient(0, 6, 0, 58); gr.addColorStop(0, '#6d6478'); gr.addColorStop(1, '#433b4f');
    rr(g, 6, 6, 52, 52, 8); g.fillStyle = gr; g.fill(); g.lineWidth = 2; g.strokeStyle = '#2a2233'; g.stroke();
    g.fillStyle = 'rgba(255,255,255,.12)'; rr(g, 9, 9, 46, 10, 5); g.fill();
    rr(g, 22, 22, 20, 20, 3); g.fillStyle = '#2c2535'; g.fill(); g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 1.5; g.stroke();
  });
  // Record crate: slatted wooden crate with sleeves poking out the top
  ART.brick = make(g => {
    g.fillStyle = '#16121c'; g.beginPath(); g.arc(40, 13, 11, Math.PI, TAU); g.fill(); g.fillStyle = '#e8304a'; g.beginPath(); g.arc(40, 13, 3.5, Math.PI, TAU); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 1; g.beginPath(); g.arc(40, 13, 7.5, Math.PI * 1.1, Math.PI * 1.6); g.stroke();
    const sl = [['#ff5f8f', 5, 3], ['#4fd6ff', 16, 0], ['#ffd35a', 25, 4], ['#b98bff', 47, 2]];
    for (const [c, x, y] of sl) { g.save(); g.translate(x + 6, 14); g.rotate((x % 3 - 1) * 0.05); g.fillStyle = c; g.fillRect(-6, y - 14, 12, 18); g.strokeStyle = 'rgba(20,10,30,.6)'; g.lineWidth = 1.2; g.strokeRect(-6, y - 14, 12, 18);
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-5, y - 13, 3, 16); g.fillStyle = 'rgba(0,0,0,.25)'; g.beginPath(); g.arc(1, y - 6, 3.5, 0, TAU); g.fill(); g.restore(); }
    const gr = g.createLinearGradient(0, 12, 0, 64); gr.addColorStop(0, '#d79a5a'); gr.addColorStop(1, '#a0622e');
    rr(g, 1, 12, 62, 51, 4); g.fillStyle = gr; g.fill();
    g.strokeStyle = '#5a3214'; g.lineWidth = 2;
    for (let i = 0; i < 3; i++) { const y = 15 + i * 16; g.fillStyle = 'rgba(255,230,190,.28)'; g.fillRect(4, y + 1, 56, 2.5);
      g.strokeStyle = 'rgba(90,50,20,.35)'; g.lineWidth = 1; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(8 + k * 19 + i * 5, y + 6 + k % 2 * 3); g.bezierCurveTo(16 + k * 19, y + 4, 20 + k * 19, y + 9, 26 + k * 19, y + 7); g.stroke(); }
      if (i) { g.strokeStyle = '#5a3214'; g.lineWidth = 2.2; g.beginPath(); g.moveTo(2, y - 1); g.lineTo(62, y - 1); g.stroke(); } }
    g.fillStyle = '#8a5124'; g.fillRect(1, 12, 6, 51); g.fillRect(57, 12, 6, 51);
    g.fillStyle = 'rgba(255,230,190,.25)'; g.fillRect(2, 13, 2, 49); g.fillRect(58, 13, 2, 49);
    g.fillStyle = '#3d2210'; g.beginPath(); rr(g, 22, 30, 20, 7, 3.5); g.fill();
    [[4, 16], [60, 16], [4, 59], [60, 59]].forEach(p => bolt(g, p[0], p[1], 1.8));
    rr(g, 1, 12, 62, 51, 4); g.strokeStyle = '#3d2210'; g.lineWidth = 2.5; g.stroke();
  });
  ART.stone = make(g => {
    const gr = g.createLinearGradient(0, 0, 64, 64); gr.addColorStop(0, '#c9d3ea'); gr.addColorStop(1, '#7f8cab');
    rr(g, 1, 1, 62, 62, 8); g.fillStyle = gr; g.fill(); g.lineWidth = 2.5; g.strokeStyle = '#3d4663'; g.stroke();
    g.beginPath(); g.moveTo(8, 8); g.lineTo(56, 8); g.lineTo(48, 16); g.lineTo(16, 16); g.closePath(); g.fillStyle = 'rgba(255,255,255,.45)'; g.fill();
    g.beginPath(); g.moveTo(8, 56); g.lineTo(56, 56); g.lineTo(48, 48); g.lineTo(16, 48); g.closePath(); g.fillStyle = 'rgba(30,30,60,.25)'; g.fill();
    g.strokeStyle = 'rgba(40,50,80,.35)'; g.lineWidth = 2; g.strokeRect(16, 16, 32, 32);
  });
}
const PCOL = { pink: ['#ff8fbf', '#ffc6de', '#d0578d'], blue: ['#6db8ff', '#bfe0ff', '#3b78c9'], yellow: ['#ffd35a', '#fff0b0', '#d59a1c'], green: ['#79de8d', '#c7f7cf', '#3c9e57'] };
function platArt(p) {
  const s = 2, c = mk(p.w * s, p.h * s), g = c.getContext('2d'); g.scale(s, s);
  const [b, l, d] = PCOL[p.col] || PCOL.pink;
  rr(g, 1, 1, p.w - 2, p.h - 2, 10); g.fillStyle = b; g.fill();
  g.save(); g.clip();
  g.fillStyle = l; g.globalAlpha = 0.35;
  for (let y = 0; y < p.h + 32; y += 28) for (let x = (y / 28 % 2) * 14; x < p.w + 28; x += 28) { g.beginPath(); g.moveTo(x, y - 9); g.lineTo(x + 9, y); g.lineTo(x, y + 9); g.lineTo(x - 9, y); g.closePath(); g.fill(); }
  g.globalAlpha = 1; g.fillStyle = l; g.fillRect(0, 0, p.w, 7);
  g.fillStyle = d; g.fillRect(0, Math.min(p.h - 9, 26), p.w, p.h);
  g.restore();
  rr(g, 1, 1, p.w - 2, p.h - 2, 10); g.strokeStyle = 'rgba(40,20,60,.55)'; g.lineWidth = 2.5; g.stroke();
  const by = Math.min(p.h - 10, 13);
  [[9, 9], [p.w - 9, 9]].forEach(q => bolt(g, q[0], q[1], 3.2));
  if (p.h > 60) [[9, p.h - 9], [p.w - 9, p.h - 9]].forEach(q => bolt(g, q[0], q[1], 3.2));
  void by;
  return c;
}

// ---------------- input ----------------
const K = {}, KD = {}, TOUCH = {}, inp = { l: 0, r: 0, u: 0, d: 0, j: 0, f: 0, p: 0, jp: 0, fp: 0, pp: 0, up: 0, dp: 0, lp: 0, rp: 0, any: 0 };
// ---- customisable key bindings (saved in the browser) ----
const ACTS = ['left', 'right', 'up', 'down', 'jump', 'throw', 'pause'];
const ACT_NAMES = { left: 'Move left', right: 'Move right', up: 'Up', down: 'Down / roll', jump: 'Jump', throw: 'Throw vinyl', pause: 'Pause' };
const DEFAULT_BINDS = { left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'], up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'], jump: ['Space', 'KeyZ'], throw: ['KeyX', 'ShiftLeft'], pause: ['Enter', 'Escape'] };
let binds = JSON.parse(JSON.stringify(DEFAULT_BINDS)), upJumps = true, rebind = null, ctrlSel = 0, ctrlSlot = 0, ctrlMsg = '', ctrlMsgT = 0;
try { const sv = JSON.parse(localStorage.getItem('retro_keys') || 'null'); if (sv && sv.binds) { for (const a of ACTS) if (Array.isArray(sv.binds[a])) binds[a] = sv.binds[a].filter(Boolean).slice(0, 2); upJumps = sv.upJumps !== false; } } catch (e) {}
const saveBinds = () => { try { localStorage.setItem('retro_keys', JSON.stringify({ binds, upJumps })); } catch (e) {} };
const keyName = c => !c ? '—' : c.startsWith('Key') ? c.slice(3) : c.startsWith('Digit') ? c.slice(5)
  : ({ ArrowLeft: 'Left arrow', ArrowRight: 'Right arrow', ArrowUp: 'Up arrow', ArrowDown: 'Down arrow', Space: 'Space', ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl',
    AltLeft: 'Left Alt', AltRight: 'Right Alt', Enter: 'Enter', Escape: 'Esc', Tab: 'Tab', NumpadEnter: 'Num Enter', Backquote: '`', Minus: '-', Equal: '=', Comma: ',', Period: '.', Slash: '/', Semicolon: ';', Quote: "'", BracketLeft: '[', BracketRight: ']', Backslash: '\\' })[c] || c.replace('Numpad', 'Num ');
function assignKey(code) {
  const { act, slot } = rebind; rebind = null;
  if (code === 'KeyM') { ctrlMsg = 'M is reserved for sound on/off'; ctrlMsgT = 2.5; Sound.fx('bump'); return; }
  for (const a of ACTS) if (a !== act && binds[a].includes(code)) {
    if (binds[a].length === 1) { ctrlMsg = keyName(code) + ' is the only key for ' + ACT_NAMES[a] + ' — change that first'; ctrlMsgT = 3; Sound.fx('bump'); return; }
    binds[a] = binds[a].filter(c => c !== code); ctrlMsg = keyName(code) + ' moved from ' + ACT_NAMES[a]; ctrlMsgT = 2.5;
  }
  const cur = binds[act].filter(c => c !== code); cur[Math.min(slot, cur.length)] = code; binds[act] = cur.filter(Boolean).slice(0, 2);
  saveBinds(); Sound.fx('confirm');
}
addEventListener('keydown', e => {
  if (rebind) { e.preventDefault(); if (e.repeat) return; if (e.code === 'Escape') { rebind = null; Sound.fx('select'); } else assignKey(e.code); return; }
  if (state === 'controls' && (e.code === 'Backspace' || e.code === 'Delete') && ctrlSel < ACTS.length) {
    const a = ACTS[ctrlSel]; if (binds[a].length > 1 && binds[a][ctrlSlot]) { binds[a].splice(ctrlSlot, 1); saveBinds(); Sound.fx('select'); } e.preventDefault(); return;
  }
  if ((state === 'controls' || state === 'map') && e.code === 'Escape') { KD.ctrlBack = true; e.preventDefault(); return; }
  if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', 'Tab'].includes(e.code) || ACTS.some(a => binds[a].includes(e.code))) e.preventDefault();
  K[e.code] = true; if (!e.repeat) KD[e.code] = true; Sound.init();
  if (e.code === 'KeyM') Sound.toggleMute();
});
addEventListener('keyup', e => { K[e.code] = false; });
addEventListener('blur', () => { for (const k in K) K[k] = false; if (state === 'play') setState('pause'); });
cv.addEventListener('pointerdown', e => { Sound.init(); TOUCH.tap = 1; TOUCH.dx = e.clientX; TOUCH.dy = e.clientY; });
const isTouch = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
if (isTouch) {
  document.getElementById('touch').classList.add('on');
  document.querySelectorAll('#touch button').forEach(b => {
    const k = b.dataset.k;
    const on = e => { e.preventDefault(); Sound.init(); TOUCH[k] = 1; b.classList.add('dn'); try { b.setPointerCapture(e.pointerId); } catch (x) {} };
    const off = e => { e.preventDefault(); TOUCH[k] = 0; b.classList.remove('dn'); };
    b.addEventListener('pointerdown', on); b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); b.addEventListener('lostpointercapture', off);
  });
}
function KD_back() { const b = KD.ctrlBack; delete KD.ctrlBack; return b; }
function pollInput() {
  let gl = 0, gr = 0, gu = 0, gd = 0, gj = 0, gf = 0, gp = 0;
  const pads = navigator.getGamepads ? navigator.getGamepads() : [];
  for (const p of pads) {
    if (!p) continue; const ax = p.axes[0] || 0, ay = p.axes[1] || 0, bt = i => p.buttons[i] && p.buttons[i].pressed;
    gl |= ax < -0.4 || bt(14); gr |= ax > 0.4 || bt(15); gu |= ay < -0.5 || bt(12); gd |= ay > 0.5 || bt(13);
    gj |= bt(0) || bt(3); gf |= bt(1) || bt(2) || bt(5) || bt(7); gp |= bt(9);
  }
  const Kx = new Proxy({}, { get: (o, c) => K[c] || KD[c] });
  const has = a => a.some(c => Kx[c]);
  const n = {
    l: has(binds.left) || TOUCH.l || gl, r: has(binds.right) || TOUCH.r || gr,
    u: has(binds.up) || gu, d: has(binds.down) || TOUCH.d || gd,
    j: has(binds.jump) || (upJumps && has(binds.up)) || TOUCH.j || gj,
    f: has(binds.throw) || TOUCH.f || gf,
    p: has(binds.pause) || TOUCH.p || gp,
    c: has(binds.jump) || Kx.Enter || Kx.NumpadEnter || gj || gp // menu confirm: never Up
  };
  for (const k of ['l', 'r', 'u', 'd', 'j', 'f', 'p', 'c']) { n[k] = n[k] ? 1 : 0; inp[k + 'p'] = n[k] && !inp[k] ? 1 : 0; inp[k] = n[k]; }
  inp.any = inp.jp || inp.cp || inp.pp || TOUCH.tap; TOUCH.tap = 0; // 'continue' screens take any jump key; menus use inp.cp, which ignores Up
  for (const k in KD) if (k !== 'ctrlBack') delete KD[k];
}

// ---------------- game state ----------------
let state = 'load', stT = 0, T = 0, L = null, P = null, LV = null;
const cam = { x: 0, y: 0, shake: 0 };
// ?capture: the page is driven frame by frame by a recording script (trailer capture); normal play never sets it
const CAP = /[?&]capture\b/.test(location.search);
let parts = [], pops = [], drops = [], shots = [], powers = [], popItems = [], trail = [];
let stageCol = 0, game = null, menuSel = 0, menuMode = 'press', clearInfo = null, transition = 0, nextAction = null, combo = 0, hitStop = 0;
let save = { best: 0, unlocked: 1 };
try { save = Object.assign(save, JSON.parse(localStorage.getItem('retro_save') || '{}')); } catch (e) {}
const persist = () => { try { localStorage.setItem('retro_save', JSON.stringify(save)); } catch (e) {} };
function newGame(level = 1) { game = { lives: 3, score: 0, vinyl: 0, nextUp: 100, level, golds: {}, cp: null, time: 0, cardBonus: [] }; }
function setState(s) { state = s; stT = 0; }

// physics constants (px, seconds)
const G = 2150, ACC = 680, DEC = 2000, FRIC = 820, TOP = 420, TURBO_TOP = 620, ROLL_FRIC = 230, ROLL_DEC = 700,
  SLOPE = 1350, SLOPE_RD = 2100, SLOPE_RU = 650, AIR = 1500, JUMP = 1060, MAXFALL = 1350, HW = 22, PH = 112, BH = 72, DS = 0.55;

function startLevel(n, fromCP) {
  game.level = n; LV = THEMES; L = buildLevel(n);
  L.plats.forEach(p => p.art = platArt(p));
  L.earth = earthPattern(L.theme);
  // golden carts already found stay found
  L.items = L.items.filter(i => !(i.t === 'g' && game.golds[n + ':' + Math.round(i.x)]));
  parts = []; pops = []; drops = []; shots = []; powers = []; popItems = []; trail = [];
  const sx = fromCP && game.cp ? game.cp.x : L.start.x;
  if (fromCP && game.cp && game.cp.placed) L.cps.push({ x: game.cp.x, y: game.cp.y, on: true, placed: true });
  if (fromCP && game.cp) L.cps.forEach(c => { if (c.x <= game.cp.x + 1) c.on = true; });
  P = {
    x: sx, y: fromCP && game.cp && game.cp.placed ? game.cp.y : L.gy(sx), vx: 0, vy: 0, gs: 0, theta: 0, dth: 0, ground: true, dir: 1, rolling: false, ball: false, crouch: false,
    charge: 0, jumping: false, airSpun: false, jumpBuf: 0, fireBuf: 0, coyote: 0, inv: 0, hurtT: 0, groove: false, star: 0,
    turbo: 0, anim: 0, spin: 0, loop: null, phi: 0, trav: 0, onM: null, dead: false, sq: 1, ctl: 0, auto: false, pose: 0, idleT: 0, skid: 0, trailT: 0
  };
  game.time = L.time;
  cam.look = 0; cam.x = clamp(P.x - W * 0.42, 0, L.width - W); cam.y = clamp(P.y - H * 0.64, L.camTop, L.camBottom - H);
  Sound.play('lv' + L.id, L.theme.music);
  if (!fromCP && save.luckyStar > 0) { save.luckyStar--; persist(); L.luckyStar = true; }
  if (!fromCP && save.spareMix > 0) { save.spareMix--; persist(); P.groove = true; }
  if (!fromCP && save.shield > 0) { save.shield--; persist(); P.shield = 1; }
  L.picker = (save.picker || 0) > 0;
  setState('card');
}

// ---------------- world queries ----------------
function hf(c, x) { const f = (x - c.x0) / c.step, i = Math.max(0, Math.min(c.ys.length - 1, Math.floor(f))), t = f - i, a = c.ys[i], b = c.ys[Math.min(i + 1, c.ys.length - 1)]; return a + (b - a) * t; }
function hfAng(c, x) { const a = Math.max(c.x0, x - 7), b = Math.min(c.x1, x + 7); return Math.atan2(hf(c, b) - hf(c, a), b - a || 1); }
function floorAt(x, fromY, hw, tol = 0) {
  let best = null, by = 1e9;
  for (const c of L.chunks) { if (x < c.x0 || x > c.x1) continue; const y = hf(c, x); if (y >= fromY - tol && y < by) { by = y; best = { y, a: hfAng(c, x) }; } }
  for (const r of L.rects) { if (!r.alive || x + hw <= r.x || x - hw >= r.x + r.w) continue; if (r.y >= fromY && r.y < by) { by = r.y; best = { y: r.y, a: 0, r }; } }
  for (const p of L.plats) { if (p.off || x + hw <= p.x || x - hw >= p.x + p.w) continue; if (p.y >= fromY && p.y < by) { by = p.y; best = { y: p.y, a: 0, p }; } }
  for (const m of L.movers) { if (x + hw <= m.x || x - hw >= m.x + m.w) continue; const up = m.vy < 0 ? 2 - m.vy / 60 : 0; if (m.y >= fromY - up && m.y < by) { by = m.y; best = { y: m.y, a: 0, m }; } }
  return best;
}
function solidHF(x, y) { for (const c of L.chunks) if (x >= c.x0 && x <= c.x1 && y > hf(c, x) + 1) return true; return false; }
function wallHit(nx, y, hw, h, vx) {
  const top = y - h, bot = y - 22;
  for (const r of L.rects) if (r.alive && nx + hw > r.x && nx - hw < r.x + r.w && bot > r.y && top < r.y + r.h) return r;
  for (const r of L.solids) if (nx + hw > r.x && nx - hw < r.x + r.w && bot > r.y + 4 && top < r.y + r.h) return r;
  const s = sgn(vx) || 1, px = nx + s * hw;
  if (solidHF(px, y - 26) || solidHF(px, y - h * 0.6)) return 'hf';
  return null;
}
function bodyMove(o, dt, hw, h, bounce) {
  o.vy = Math.min(o.vy + G * dt, MAXFALL);
  const nx = o.x + o.vx * dt; let wall = null;
  if (o.vx !== 0 && (wall = wallHit(nx, o.y, hw, h, o.vx))) { /* blocked */ } else o.x = nx;
  if (o.ground) {
    const f = floorAt(o.x, o.y - 24, hw * 0.5);
    if (f && f.y - o.y <= 22) { o.y = f.y; o.vy = 0; o.m = f.m; } else o.ground = false;
  }
  if (!o.ground) {
    const ny = o.y + o.vy * dt;
    if (o.vy >= 0) {
      const f = floorAt(o.x, o.y - 1, hw * 0.5, 24);
      if (f && f.y <= ny) { o.y = f.y; if (bounce && o.vy > 220) o.vy = -o.vy * bounce; else { o.vy = 0; o.ground = true; } }
      else o.y = ny;
    } else o.y = ny;
  }
  return wall;
}

// ---------------- particles ----------------
function part(o) { parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, g: 0, life: 0.6, t: 0, s: 6, col: '#fff', k: 'dust', rot: 0, vr: 0 }, o)); }
function starShape(x, y, r, col) {
  ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr_ = i % 2 ? r * 0.45 : r; ctx.lineTo(x + Math.cos(a) * rr_, y + Math.sin(a) * rr_); }
  ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.strokeStyle = 'rgba(90,40,0,.8)'; ctx.lineWidth = 2; ctx.stroke();
}
function sparkle(x, y, n = 8, col = '#fff6b0', sp = 260) { for (let i = 0; i < n; i++) { const a = rnd(0, TAU), v = rnd(sp * 0.4, sp); part({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd(0.3, 0.6), s: rnd(3, 7), col, k: 'spark' }); } }
function dust(x, y, n = 4, dir = 0) { for (let i = 0; i < n; i++) part({ x: x + rnd(-10, 10), y: y - rnd(0, 8), vx: rnd(-60, 60) - dir * rnd(40, 140), vy: rnd(-90, -20), life: rnd(0.35, 0.6), s: rnd(8, 16), col: 'rgba(255,250,240,', k: 'dust' }); }
function popup(x, y, txt, col = '#fff') { pops.push({ x, y, txt, col, t: 0 }); }
function addScore(n, x, y) { game.score += n; if (x !== undefined) popup(x, y, '' + n); }
function addVinyl(n) {
  game.vinyl += n;
  if (game.vinyl >= game.nextUp) { game.nextUp += 100; game.lives++; Sound.fx('oneup'); popup(P.x, P.y - 130, '1UP', '#7dff8a'); }
}

// ---------------- player ----------------
function ph() { return P.ball || P.crouch ? BH : PH; }
function doJump() {
  const extra = Math.min(Math.abs(P.gs), 950) * 0.13, J = JUMP + extra, s = Math.sin(P.theta), c = Math.cos(P.theta);
  P.vx = P.gs * c + J * s; P.vy = P.gs * s - J * c; P.ground = false; P.jumping = true; P.onM = null;
  P.ball = P.rolling; P.rolling = false; P.crouch = false; P.jumpBuf = 0; P.airSpun = P.ball; P.sq = 1.18;
  Sound.fx('jump'); dust(P.x, P.y, 5);
}
function land(f) {
  P.y = f.y; P.ground = true; P.jumping = false; P.airSpun = false; P.onM = f.m || null; P.onP = f.p || null;
  P.gs = P.vx * Math.cos(f.a) + P.vy * Math.sin(f.a);
  if (Math.abs(f.a) < 0.3) P.gs = P.vx;
  P.theta = f.a; P.sq = 0.84;
  if (P.ball && inp.d && Math.abs(P.gs) > 120) P.rolling = true; else P.ball = false;
  if (P.vy > 600) dust(P.x, P.y, 6);
  combo = 0;
}
function hurt(src) {
  if (CAP && window.__god) return;
  if (P.inv > 0 || P.star > 0 || P.dead || state !== 'play') return;
  const kx = sgn(P.x - (src ? src.x : P.x - P.dir)) || -P.dir;
  const knock = () => { P.ground = false; P.loop = null; P.vine = null; P.cannon = null; P.blast = 0; P.vy = -560; P.vx = kx * 300; P.hurtT = 0.4; P.ball = false; P.rolling = false; P.crouch = false; P.inv = 2.2; cam.shake = 10; hitStop = 0.06; };
  if (P.shield) { P.shield = 0; Sound.fx('pop'); knock(); sparkle(P.x, P.y - 56, 22, '#9ff3ff', 380); popup(P.x, P.y - 130, 'SHIELD!', '#9ff3ff'); return; }
  if (P.groove) { P.groove = false; Sound.fx('hurt'); knock(); sparkle(P.x, P.y - 50, 14, '#ff6fa8'); return; }
  if (game.vinyl > 0) {
    const n = Math.min(game.vinyl, 24); game.vinyl = 0; Sound.fx('scatter'); Sound.fx('hurt');
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i % 2 ? 1 : -1) * (0.25 + Math.floor(i / 2) * 0.22), v = 420 - Math.floor(i / 16) * 140;
      drops.push({ x: P.x, y: P.y - 50, vx: Math.cos(a) * v * 1.2, vy: Math.sin(a) * v, ground: false, t: 0, life: 4.5 });
    }
    knock(); return;
  }
  die();
}
function die() {
  if (CAP && window.__god) return;
  if (P.dead) return;
  P.dead = true; P.vine = null; P.cannon = null; P.blast = 0; P.flip = false; P.deadT = 0; P.deadAt = { x: P.x, y: P.y - 60 }; P.vy = 0; P.vx = 0; P.gs = 0; P.loop = null; P.ball = false; P.groove = false; P.star = 0;
  sparkle(P.x, P.y - 70, 14, '#ffffff', 340);
  Sound.stop(); Sound.fx('die'); cam.shake = 6; setState('dying');
}
function giveGroove() { P.groove = true; Sound.fx('power'); sparkle(P.x, P.y - 50, 20, '#ff7ab0', 360); popup(P.x, P.y - 130, 'GROOVE!', '#ff7ab0'); addScore(1000); }
// back to the stage's own song (or the boss theme mid-fight) once the star wears off
function resumeMusic() {
  const B = L.boss;
  if (B && B.alive && B.state !== 'wait') Sound.play('boss'); else Sound.play('lv' + L.id, L.theme.music);
}
function giveStar() { P.star = 11; Sound.fx('power'); Sound.play('star'); sparkle(P.x, P.y - 50, 24, '#a0f0ff', 380); popup(P.x, P.y - 130, '3D MODE!', '#9ff3ff'); addScore(1000); }

function updatePlayer(dt) {
  if (P.dead) {
    // death: a short freeze in the hurt pose, then a hop up and a fall off the bottom of the screen
    P.deadT += dt; if (P.deadT < 0.55) return;
    if (!P.deadPop) { P.deadPop = true; P.vy = -1000; }
    P.vy += G * 0.75 * dt; P.y += P.vy * dt; return;
  }
  P.inv = Math.max(0, P.inv - dt);
  if (P.star > 0) { P.star = Math.max(0, P.star - dt); if (P.star === 0 && !P.dead && state === 'play' && !(L.goal && L.goal.hit)) resumeMusic(); }
  P.hurtT = Math.max(0, P.hurtT - dt);
  P.jumpBuf = Math.max(0, P.jumpBuf - dt); P.fireBuf = Math.max(0, P.fireBuf - dt); P.coyote = Math.max(0, P.coyote - dt);
  P.sq = lerp(P.sq, 1, Math.min(1, dt * 12)); P.skid = Math.max(0, P.skid - dt);
  if (L.water.length) W2.playerWater();
  let L_ = inp.l, R_ = inp.r, D_ = inp.d, J_ = inp.j;
  if (P.auto) {
    // victory walk: stroll a little past the goal, stop, then thumbs-up to the camera
    const stopX = L.goal ? L.goal.x + 150 : Infinity, past = P.x >= stopX;
    L_ = 0; R_ = past ? 0 : 1; D_ = 0; J_ = 0; P.jumpBuf = 0;
    if (past && P.ground) {
      P.ball = P.rolling = false; P.gs *= Math.max(0, 1 - dt * 7);
      if (Math.abs(P.gs) < 30) {
        P.gs = 0; P.vx = 0; P.dir = 1;
        if (!P.pose) { P.pose = T; P.sq = 1.12; Sound.fx('card'); sparkle(P.x - 40, P.y - 120, 14, '#fff3b0', 260); }
      }
    }
  }
  if (P.ctl > 0) { P.ctl -= dt; L_ = R_ = D_ = 0; P.jumpBuf = 0; }
  // idle timer: standing still with no input -> fidget poses (with a little pop when the pose changes)
  if (P.ground && !P.ball && !P.auto && Math.abs(P.gs) < 12 && !L_ && !R_ && !D_ && !J_ && !inp.u && !inp.f) {
    const was = P.idleT; P.idleT += dt;
    for (const k of [3, 4.4, 7]) if (was < k && P.idleT >= k) P.sq = 1.05;
  } else P.idleT = 0;
  if (P.hurtT > 0 && !P.ground) { L_ = R_ = 0; }
  const top = P.inWater ? 300 : P.turbo >= 1 ? TURBO_TOP : TOP;

  // fire groove discs
  if (P.fireBuf > 0 && P.groove && shots.length < 2) {
    P.fireBuf = 0; const sp = P.ground ? P.gs : P.vx;
    shots.push({ x: P.x + P.dir * 30, y: P.y - 52, vx: P.dir * 760 + sp * 0.35, vy: -120, t: 0, rot: 0 });
    Sound.fx('shoot');
  }

  if (P.loop) return updateLoop(dt, R_);
  if (P.vine) return W2.vineUpdate(dt, L_, R_, D_);
  if (W7.pre(dt) === true) return;
  const pr = W4.pre(dt, L_, R_, D_); if (pr === true) return; if (pr === 'lock') { L_ = R_ = 0; }
  if (P.cannon || P.flip || P.blast > 0) return W3.playerUpdate(dt, L_, R_, D_);

  if (P.ground) {
    // moving platform carry
    if (P.onM) { P.x += P.onM.vx * dt; }
    if (P.onP && P.onP.belt) { const nx = P.x + P.onP.belt * dt; if (!wallHit(nx, P.y, HW, ph(), P.onP.belt)) P.x = nx; }
    const sa = Math.sin(P.theta);
    // crouch / spin dash
    if (D_ && Math.abs(P.gs) < 70 && !P.rolling) {
      if (!P.crouch) { P.crouch = true; P.charge = 0; }
      P.gs = 0;
      if (P.jumpBuf > 0) { P.jumpBuf = 0; P.charge = Math.min(P.charge + 0.34, 1.4); Sound.fx('charge'); dust(P.x - P.dir * 20, P.y, 3, P.dir); P.ball = true; }
    } else if (P.crouch) {
      P.crouch = false;
      if (P.charge > 0) { P.gs = P.dir * (820 + P.charge * 520); P.rolling = true; P.ball = true; Sound.fx('release'); dust(P.x, P.y, 8, P.dir); cam.shake = 3; }
      P.charge = 0;
    }
    if (P.crouch && !D_) P.crouch = false;
    if (!P.crouch) {
      if (D_ && Math.abs(P.gs) >= 140 && !P.rolling) { P.rolling = true; P.ball = true; Sound.fx('spin'); }
      if (P.rolling) {
        P.gs -= Math.min(Math.abs(P.gs), ROLL_FRIC * dt) * sgn(P.gs);
        if ((L_ && P.gs > 0) || (R_ && P.gs < 0)) P.gs -= sgn(P.gs) * Math.min(Math.abs(P.gs), ROLL_DEC * dt);
        P.gs += (sa * P.gs > 0 ? SLOPE_RD : SLOPE_RU) * sa * dt;
        if (Math.abs(P.gs) < 50) { P.rolling = false; P.ball = false; }
      } else {
        P.ball = false;
        const ice = L.theme.ice, ACC = ice ? 560 : 1000, DEC = ice ? 900 : 3400, FRIC = ice ? 260 : 2200;
        if (R_) { if (P.gs < 0) { P.gs += DEC * dt; if (P.gs < -280 && P.skid <= 0) { P.skid = 0.12; Sound.fx('skid'); dust(P.x, P.y, 2); } } else if (P.gs < top) P.gs = Math.min(P.gs + ACC * dt, top); P.dir = 1; }
        else if (L_) { if (P.gs > 0) { P.gs -= DEC * dt; if (P.gs > 280 && P.skid <= 0) { P.skid = 0.12; Sound.fx('skid'); dust(P.x, P.y, 2); } } else if (P.gs > -top) P.gs = Math.max(P.gs - ACC * dt, -top); P.dir = -1; }
        else P.gs -= Math.min(Math.abs(P.gs), FRIC * dt) * sgn(P.gs);
        if (Math.abs(P.gs) > 30 || Math.abs(sa) > 0.35) P.gs += SLOPE * sa * dt;
      }
    }
    // turbo (P-meter)
    if (!P.rolling && Math.abs(P.gs) >= TOP * 0.97 && (L_ || R_)) P.turbo = Math.min(1, P.turbo + dt / 1.1);
    else P.turbo = Math.max(0, P.turbo - dt / (P.ground ? 0.5 : 2));
    P.gs = clamp(P.gs, -1700, 1700);
    P.anim += Math.abs(P.gs) * dt / 46;
    if (P.jumpBuf > 0 && !P.crouch) { doJump(); }
    else {
      const ca = Math.cos(P.theta), sn = Math.sin(P.theta), px = P.x;
      const nx = P.x + P.gs * ca * dt;
      const w = Math.abs(P.gs) > 1 ? wallHit(nx, P.y, HW, ph(), P.gs) : null;
      if (w) {
        if (w !== 'hf' && w.type === 'brick' && P.ball && Math.abs(P.gs) > 450) { breakBrick(w); P.x = nx; }
        else { if (w !== 'hf') P.x = P.gs > 0 ? w.x - HW - 0.01 : w.x + w.w + HW + 0.01; P.gs = 0; if (P.rolling) { P.rolling = false; P.ball = false; } }
      } else P.x = nx;
      const snap = 14 + Math.abs(P.gs * dt) * 1.6;
      const f = floorAt(P.x, P.y - 24, HW * 0.8);
      if (f && f.y - P.y <= snap) {
        P.y = f.y; P.theta = f.a; P.onM = f.m || null; P.onP = f.p || null;
        // loops
        for (const lp of L.loops) if (lp.cool <= 0 && P.gs >= 700 && px < lp.cx && P.x >= lp.cx && Math.abs(P.y - (lp.cy + lp.r)) < 24) { P.loop = lp; P.phi = Math.PI / 2; P.trav = 0; P.x = lp.cx; break; }
      } else {
        P.ground = false; P.vx = P.gs * ca; P.vy = P.gs * sn; P.coyote = 0.09; P.onM = null; P.onP = null; P.jumping = false;
        if (P.rolling) { P.ball = true; P.airSpun = true; } P.rolling = false;
      }
      void sn;
    }
  } else {
    // ---- airborne ----
    P.crouch = false;
    if (W2.swimStroke()) { /* swim stroke */ }
    else if (P.coyote > 0 && P.jumpBuf > 0 && !P.jumping) { P.ground = true; P.gs = P.vx; P.theta = 0; doJump(); }
    else if (P.jumpBuf > 0 && !P.airSpun && P.hurtT <= 0) {
      P.jumpBuf = 0; P.airSpun = true; P.ball = true; P.jumping = false;
      if (P.vy > -340) P.vy = -340; Sound.fx('spin'); sparkle(P.x, P.y - 30, 6, '#ffffff', 160);
    }
    if (R_) { if (P.vx < top) P.vx = Math.min(P.vx + AIR * dt, top); P.dir = 1; }
    if (L_) { if (P.vx > -top) P.vx = Math.max(P.vx - AIR * dt, -top); P.dir = -1; }
    if (!L_ && !R_ && Math.abs(P.vx) <= TOP + 5) P.vx -= Math.min(Math.abs(P.vx), 900 * dt) * sgn(P.vx);
    if ((R_ && P.vx < 0) || (L_ && P.vx > 0)) P.vx += (R_ ? 1 : -1) * 1400 * dt;
    if (P.jumping && !J_ && P.vy < -400) P.vy = -400;
    if (P.inWater) {
      P.vy = P.vy + G * 0.24 * dt; if (P.vy > 250) P.vy = lerp(P.vy, 250, Math.min(1, dt * 9));
      if (P.vy < -640 && P.y - 46 - P.surf > 80) P.vy = -640;
      if (Math.abs(P.vx) > 300) P.vx -= sgn(P.vx) * 1400 * dt;
    } else P.vy = Math.min(P.vy + G * (L.theme.lowGrav || 1) * dt, MAXFALL);
    P.theta = lerp(P.theta, 0, Math.min(1, dt * 8));
    const h = ph();
    const nx = P.x + P.vx * dt;
    const w = Math.abs(P.vx) > 0.5 ? wallHit(nx, P.y, HW, h, P.vx) : null;
    if (w) {
      if (w !== 'hf' && w.type === 'brick' && P.ball && Math.abs(P.vx) > 450) { breakBrick(w); P.x = nx; }
      else { if (w !== 'hf') P.x = P.vx > 0 ? w.x - HW - 0.01 : w.x + w.w + HW + 0.01; P.vx = 0; }
    } else P.x = nx;
    const ny = P.y + P.vy * dt;
    if (P.vy < 0) {
      let hit = null, best = 1e9;
      for (const r of L.rects) {
        if (!r.alive || P.x + HW * 0.75 <= r.x || P.x - HW * 0.75 >= r.x + r.w) continue;
        if (ny - h < r.y + r.h && P.y - h >= r.y + r.h - 2) { const d = Math.abs(r.x + 32 - P.x); if (d < best) { best = d; hit = r; } }
      }
      if (hit) { P.y = hit.y + hit.h + h; P.vy = 60; bumpBlock(hit); }
      else P.y = ny;
    } else {
      const f = floorAt(P.x, P.y - 1, HW * 0.8, 24);
      if (f && f.y <= ny) land(f); else P.y = ny;
    }
  }
  // bounds
  if (P.x < 20) { P.x = 20; P.gs = Math.max(0, P.gs); P.vx = Math.max(0, P.vx); }
  if (L.boss && L.boss.state !== 'wait' && L.boss.alive) {
    const [a, b] = L.boss.arena; if (P.x < a + HW) { P.x = a + HW; P.gs = Math.max(0, P.gs); P.vx = Math.max(0, P.vx); } if (P.x > b - HW) { P.x = b - HW; P.gs = Math.min(0, P.gs); P.vx = Math.min(0, P.vx); }
  }
  if (P.x > L.width - 30) { P.x = L.width - 30; P.gs = 0; P.vx = 0; }
  if (P.y > L.deathY || (L.lava && P.y > L.lava + 24)) die();
}
function updateLoop(dt, R_) {
  const lp = P.loop, th = Math.atan2(-Math.cos(P.phi), Math.sin(P.phi));
  P.gs += SLOPE * 0.62 * Math.sin(th) * dt;
  if (R_ && P.gs < 1400) P.gs += ACC * 0.6 * dt;
  if (P.jumpBuf > 0) {
    P.jumpBuf = 0; const nx = -Math.cos(P.phi), ny = -Math.sin(P.phi);
    P.vx = P.gs * Math.cos(th) + nx * JUMP; P.vy = P.gs * Math.sin(th) + ny * JUMP; P.loop = null; lp.cool = 1; P.ground = false; P.jumping = true; P.ball = true; P.airSpun = true; Sound.fx('jump'); return;
  }
  if (P.gs < 330 && P.trav > 0.5 && P.trav < TAU - 0.7) {
    P.loop = null; lp.cool = 1.2; P.ground = false; P.vx = P.gs * Math.cos(th); P.vy = P.gs * Math.sin(th); P.ball = true; P.airSpun = true; return;
  }
  const d = P.gs / lp.r * dt; P.phi -= d; P.trav += d;
  if (P.trav >= TAU) { P.loop = null; lp.cool = 0.8; P.x = lp.cx + 2; P.y = lp.cy + lp.r; P.theta = 0; return; }
  P.x = lp.cx + Math.cos(P.phi) * lp.r; P.y = lp.cy + Math.sin(P.phi) * lp.r; P.theta = th;
  P.turbo = Math.min(1, P.turbo + dt);
}

// ---------------- blocks & items ----------------
function bumpBlock(r) {
  r.bump = 1;
  if (r.type === 'box') {
    r.type = 'used'; Sound.fx('bump');
    const c = r.content || 'v';
    if (c === 'v' || c === 'c') { popItems.push({ k: c, x: r.x + 32, y: r.y - 10, vy: -820, t: 0 }); addVinyl(c === 'c' ? 5 : 1); Sound.fx(c === 'c' ? 'tape' : 'vinyl'); addScore(c === 'c' ? 500 : 100); }
    else powers.push({ k: c === 'mix' ? 'mix' : 'glasses', x: r.x + 32, y: r.y, by: r.y, vx: 0, vy: 0, emerge: 0.55, ground: false, dir: P.dir >= 0 ? 1 : -1 });
    if (c !== 'v' && c !== 'c') Sound.fx('power');
  } else if (r.type === 'brick') { breakBrick(r); }
  else Sound.fx('bump');
  // enemies standing on top get knocked
  for (const e of L.enemies) if (e.alive && Math.abs(e.x - (r.x + 32)) < 48 && Math.abs(e.y - r.y) < 8) killEnemy(e, true);
  for (const it of L.items) if (!it.got && Math.abs(it.x - (r.x + 32)) < 34 && it.y < r.y && it.y > r.y - 70) collect(it);
}
function breakBrick(r) {
  r.alive = false; Sound.fx('brick'); cam.shake = Math.max(cam.shake, 4); addScore(50);
  for (let i = 0; i < 8; i++) part({ x: r.x + 12 + (i % 4) * 13, y: r.y + 16 + Math.floor(i / 4) * 30, vx: rnd(-280, 280), vy: rnd(-750, -350), g: G, life: 1.2, s: rnd(16, 24), col: i % 2 ? '#d08f52' : '#a0622e', k: 'plank', vr: rnd(-10, 10) });
  for (let i = 0; i < 3; i++) part({ x: r.x + 18 + i * 14, y: r.y + 6, vx: rnd(-200, 200), vy: rnd(-700, -420), g: G, life: 1.1, s: rnd(10, 13), col: ['#ff5f8f', '#4fd6ff', '#ffd35a'][i], k: 'debris', vr: rnd(-14, 14) });
  if (Math.random() < 0.35) { popItems.push({ k: 'v', x: r.x + 32, y: r.y - 10, vy: -820, t: 0 }); addVinyl(1); Sound.fx('vinyl'); }
  dust(r.x + 32, r.y + 50, 5);
}
function collect(it) {
  if (it.got) return; it.got = true;
  if (it.t === 'v') { addVinyl(1); Sound.fx('vinyl'); addScore(10); sparkle(it.x, it.y, 5, '#fff3b0', 160); }
  else if (it.t === 'c') { addVinyl(5); Sound.fx('tape'); addScore(100); sparkle(it.x, it.y, 8, '#8ff6ff', 220); popup(it.x, it.y - 30, '+5', '#8ff6ff'); }
  else if (it.t === 't') { addVinyl(10); Sound.fx('cart'); addScore(250); sparkle(it.x, it.y, 10, '#ffd0ff', 240); popup(it.x, it.y - 30, '+10', '#ffb0ff'); }
  else if (it.t === 'g') { game.golds[L.id + ':' + Math.round(it.bx)] = 1;
    save.golds = save.golds || {}; save.golds[L.id] = Math.max(save.golds[L.id] || 0, Object.keys(game.golds).filter(k => k.startsWith(L.id + ':')).length); persist();
    if (Object.keys(game.golds).filter(k => k.startsWith(L.id + ':')).length === 3 && !game['all' + L.id]) { game['all' + L.id] = 1; game.lives++; Sound.fx('oneup'); popup(it.x, it.y - 100, 'ALL 3 CARTS! 1UP', '#7dff8a'); } Sound.fx('gold'); addScore(5000, it.x, it.y - 40); sparkle(it.x, it.y, 26, '#ffe066', 420); cam.shake = 4; hitStop = 0.05; }
}

// ---------------- enemies ----------------
const EBOX = { crt: [34, 72], pad: [30, 50], bat: [34, 46], hop: [30, 56], crab: [36, 50], gator: [44, 48], bot: [30, 66], jelly: [30, 40], snake: [24, 40], ghost: [30, 40], book: [32, 32], ufo: [40, 30], comet: [30, 30], virus: [28, 60], bee: [30, 30], tumble: [30, 60], dice: [30, 60], snowy: [32, 76], knight: [32, 78], skater: [30, 62], rat: [30, 36], pigeon: [30, 30], dancer: [26, 70], mole: [30, 56], lizard: [36, 40], kite: [30, 34], mummy: [28, 72], propbot: [30, 34], pixel: [32, 44], rc: [36, 38], spider: [30, 30], brush: [24, 66], fish: [30, 30], puffer: [26, 70], squid: [30, 34], soldier: [36, 40], mouse: [30, 36], popcorn: [30, 62], balloondog: [30, 34], raptor: [36, 38], trike: [32, 44], cuckoo: [30, 56], gearbot: [30, 30], hourglass: [28, 72] };
const EIMG = t => IMG[t === 'bat' ? 'e_floppy' : 'e_' + t];
function killEnemy(e, flip) {
  if (!e.alive) return; e.alive = false; e.dead = 0; e.flip = flip;
  Sound.fx('pop'); sparkle(e.x, e.y - 35, 12, '#ffffff', 300);
  for (let i = 0; i < 6; i++) part({ x: e.x, y: e.y - 35, vx: rnd(-200, 200), vy: rnd(-300, -60), life: 0.7, s: rnd(10, 20), col: 'rgba(200,220,255,', k: 'dust' });
  part({ x: e.x, y: e.y - 40, vx: rnd(-30, 30), vy: -130, life: 1.4, s: 26, col: '#ffffff', k: 'note' });
  popItems.push({ k: 'v', x: e.x, y: e.y - 40, vy: -700, t: 0 }); addVinyl(1);
  if (e.elite) { for (let i = 0; i < 4; i++) popItems.push({ k: 'v', x: e.x + (i - 1.5) * 26, y: e.y - 40, vy: -600 - i * 80, t: 0 }); addVinyl(4); popup(e.x, e.y - 150, 'ELITE +5', '#ffd447'); }
  combo++; const sc = [100, 200, 400, 800, 1000, 2000, 4000][Math.min(combo - 1, 6)]; addScore(sc, e.x, e.y - 90);
  if (combo >= 8) { game.lives++; Sound.fx('oneup'); popup(e.x, e.y - 120, '1UP', '#7dff8a'); }
}
function updateEnemies(dt) {
  for (const e of L.enemies) {
    if (!e.alive) { if (e.dead !== undefined) e.dead += dt; continue; }
    if (Math.abs(e.x - P.x) > W + 500) continue;
    e.t += dt;
    if (e.type === 'crt' || (e.type === 'pad' && e.state === 'walk')) {
      if (e.vx === 0 && !e.init) { e.init = 1; e.ground = true; }
      e.vx = e.dir * (e.type === 'crt' ? 80 : 58);
      const w = bodyMove(e, dt, EBOX[e.type][0] - 6, EBOX[e.type][1], 0);
      if (w) e.dir *= -1;
      if (e.ground) { const a = floorAt(e.x + e.dir * 30, e.y - 24, 4); if (!a || a.y > e.y + 30) e.dir *= -1; }
    } else if (e.type === 'pad') {
      if (e.state === 'shell') { e.vx = 0; bodyMove(e, dt, 26, 40, 0); e.st -= dt; if (e.st <= 0) { e.state = 'walk'; e.vy = -300; e.ground = false; } }
      else if (e.state === 'slide') {
        e.vx = e.dir * 760; const w = bodyMove(e, dt, 26, 40, 0);
        if (w) { e.dir *= -1; Sound.fx('bump'); if (w !== 'hf' && w.type === 'brick') breakBrick(w); dust(e.x, e.y - 20, 3); }
        for (const o of L.enemies) if (o !== e && o.alive && Math.abs(o.x - e.x) < 50 && Math.abs(o.y - e.y) < 60) killEnemy(o, true);
        e.t2 = (e.t2 || 0) + dt;
      }
    } else if (e.type === 'hop') {
      if (!e.init) { e.init = 1; e.ground = true; e.cd = rnd(0.4, 1.4); }
      if (e.ground) { e.vx = 0; e.cd = Math.max(0, e.cd - dt); if (e.cd <= 0 && Math.abs(P.x - e.x) < 650 && !P.dead) { e.dir = sgn(P.x - e.x) || -1; e.vy = -820; e.vx = e.dir * 230; e.ground = false; e.cd = 1.35; } }
      const w = bodyMove(e, dt, 22, 52, 0); if (w) e.vx = -e.vx;
    } else if (e.type !== 'bat') { W2.enemy(e, dt); W3.enemy(e, dt); W1.enemy(e, dt); W4.enemy(e, dt); F7.enemy(e, dt);
    } else if (e.type === 'bat') {
      if (!e.mode) { e.mode = 'fly'; e.cd = 1; }
      e.cd -= dt;
      if (e.mode === 'fly') {
        const tx = e.ax + Math.sin(e.t * 0.9) * 150, ty = e.ay + Math.sin(e.t * 2.6) * 26;
        e.x = lerp(e.x, tx, Math.min(1, dt * 4)); e.y = lerp(e.y || ty, ty, Math.min(1, dt * 4)); e.dir = Math.cos(e.t * 0.9) > 0 ? 1 : -1;
        if (e.cd <= 0 && Math.abs(P.x - e.x) < 300 && P.y - 40 > e.y + 30 && !P.dead) {
          e.mode = 'dive'; const dx = P.x - e.x, dy = P.y - 45 - e.y, d = Math.hypot(dx, dy) || 1; e.vx = dx / d * 460; e.vy = dy / d * 460; e.dt = 0.95; e.dir = sgn(dx);
        }
      } else if (e.mode === 'dive') {
        e.x += e.vx * dt; e.y += e.vy * dt; e.vy -= 380 * dt; e.dt -= dt; if (e.dt <= 0) { e.mode = 'back'; }
      } else {
        const tx = e.ax + Math.sin(e.t * 0.9) * 150, ty = e.ay; e.x = lerp(e.x, tx, Math.min(1, dt * 2)); e.y = lerp(e.y, ty, Math.min(1, dt * 2));
        if (Math.abs(e.y - ty) < 12) { e.mode = 'fly'; e.cd = 2.4; }
      }
    }
    if (e.y > L.deathY) e.alive = false;
    // collide with player
    if (P.dead || state !== 'play' || e.hidden) continue;
    if (e.hitT > 0) { e.hitT -= dt; continue; }
    const [hw, hh] = EBOX[e.type];
    const cen = W2.CENTRED[e.type], top = cen ? e.y - hh / 2 : e.y - hh, bot = cen ? e.y + hh / 2 : e.y;
    const h = ph();
    const pb = P.flip ? P.y + h : P.y, pt = P.flip ? P.y : P.y - h;
    if (P.x + HW > e.x - hw && P.x - HW < e.x + hw && pb > top && pt < bot) {
      if (P.star > 0) { killEnemy(e, true); continue; }
      if (e.type === 'pad' && e.state === 'shell') {
        e.state = 'slide'; e.dir = P.x < e.x ? 1 : -1; Sound.fx('stomp'); P.inv = Math.max(P.inv, 0.2); addScore(200, e.x, e.y - 60);
        if (!P.ground && P.vy > 0) P.vy = -480; continue;
      }
      if (e.type === 'pad' && e.state === 'slide' && P.inv > 0) continue;
      const stomp = !P.ground && P.vy > 40 && P.y - top < 34;
      if (e.snap && !P.ball) { hurt(e); continue; }
      if (e.shield && P.ball && !stomp && (sgn(P.x - e.x) || 1) === e.dir) { W1.clang(e); continue; }
      if (P.ball || stomp || P.cart || P.rail) {
        if (!P.ground) { P.vy = inp.j ? -830 : -520; P.jumping = inp.j ? true : false; P.airSpun = false; }
        if (e.type === 'pad' && !P.ball) { e.state = 'shell'; e.st = 6; Sound.fx('stomp'); combo++; addScore(100 * combo, e.x, e.y - 60); dust(e.x, e.y, 4); }
        else if (e.type === 'pad' && e.state === 'slide') { e.state = 'shell'; e.st = 6; Sound.fx('stomp'); }
        else if (e.elite && !e.eliteHit) { e.eliteHit = true; Sound.fx('stomp'); e.hitTxt0 = e.hitTxt; e.hitTxt = 'ELITE!'; W4.hit(e); e.hitTxt = e.hitTxt0; }
        else if (e.hp > 1) { e.hp--; Sound.fx('stomp'); W4.hit(e); }
        else { Sound.fx('stomp'); killEnemy(e, false); }
        hitStop = 0.035;
      } else hurt(e);
    }
  }
}

// ---------------- boss ----------------
function updateBoss(dt) {
  const B = L.boss; if (!B || !B.alive) return;
  B.flash = Math.max(0, B.flash - dt); B.t += dt;
  const ground = 600, bw = 92, bh = 270;
  if (B.state === 'wait') {
    if (P.x > B.trigger && !P.dead) { B.state = 'intro'; B.y = -400; B.vy = 0; B.hpMax = B.hp; Sound.play('boss'); popup(P.x + 300, 300, 'WARNING!', '#ff5a6e'); }
    return;
  }
  if (B.state === 'intro') {
    B.vy += G * dt; B.y += B.vy * dt;
    if (B.y >= ground) { B.y = ground; B.state = 'walk'; B.t = 0; cam.shake = 16; Sound.fx('boom'); dust(B.x, B.y, 14); }
  } else if (B.state === 'walk') {
    B.dir = sgn(P.x - B.x) || B.dir; B.x += B.dir * (B.spd || 140) * dt;
    if (B.glitch) {   // GLITCH RETRO blinks to the other side of you
      B.tp = (B.tp || 0) + dt;
      if (B.tp > (B.hp <= (B.hpMax || 6) / 2 ? 2.4 : 3.4) && !P.dead) {
        B.tp = 0; const mid = (B.arena[0] + B.arena[1]) / 2, nx = clamp(P.x + (P.x < mid ? 430 : -430), B.arena[0] + 92, B.arena[1] - 92);
        sparkle(B.x, B.y - 150, 26, '#ff3dd0', 420); B.x = nx; sparkle(B.x, B.y - 150, 26, '#3df0ff', 420); B.glitchT = 0.45; Sound.fx('zap'); cam.shake = Math.max(cam.shake, 6);
      }
    }
    if (B.t > (B.hp <= (B.hpMax || 6) / 2 ? 1.1 : 1.7)) { B.state = B.next === 'shoot' ? 'shoot' : 'jump'; B.t = 0; if (B.state === 'jump') { B.vy = -(B.jumpV || 1150); B.vx = clamp((P.x - B.x) * 1.1, -560, 560); } }
  } else if (B.state === 'jump') {
    B.vy += G * dt; B.y += B.vy * dt; B.x += B.vx * dt;
    if (B.y >= ground && B.vy > 0) {
      B.y = ground; B.state = 'walk'; B.t = 0; B.next = 'shoot'; cam.shake = 14; Sound.fx('boom'); dust(B.x, B.y, 12);
      B.waves.push({ x: B.x - 60, dir: -1, t: 0 }, { x: B.x + 60, dir: 1, t: 0 });
    }
  } else if (B.state === 'shoot') {
    if (B.t > 0.4 && !B.fired) {
      B.fired = true; Sound.fx('zap');
      const n = B.shotN || 1; for (let i = -n; i <= n; i++) { const a = Math.atan2(P.y - 60 - (B.y - 200), P.x - B.x) + i * (n > 1 ? 0.2 : 0.28); B.shots.push({ x: B.x + B.dir * 40, y: B.y - 200, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, t: 0 }); }
    }
    if (B.t > 0.85 && B.fired && B.double && !B.refired && B.hp <= B.hpMax / 2) { B.fired = false; B.refired = true; B.t = 0.3; }
    if (B.t > 1.1) { B.state = 'walk'; B.t = 0; B.next = 'jump'; B.fired = false; B.refired = false; }
  } else if (B.state === 'dying') {
    if (Math.random() < dt * 14) { const x = B.x + rnd(-110, 110), y = B.y - rnd(30, 300); sparkle(x, y, 10, ['#ffd447', '#ff6a3d', '#fff'][Math.floor(rnd(0, 3))], 380); for (let i = 0; i < 3; i++) part({ x, y, vx: rnd(-120, 120), vy: rnd(-120, 40), life: 0.8, s: rnd(20, 38), col: 'rgba(255,170,80,', k: 'dust' }); Sound.fx('boom'); cam.shake = 8; }
    if (B.t > 2.6) {
      B.alive = false; B.state = 'dead'; sparkle(B.x, B.y - 150, 60, '#fff3b0', 700); addScore(20000, B.x, B.y - 200);
      L.goal = { x: L.goalX, y: ground, hit: false, t: 0, drop: -700 };
      Sound.play('lv' + L.id, L.theme.music);
    }
    return;
  }
  B.x = clamp(B.x, B.arena[0] + bw, B.arena[1] - bw);
  for (const s of B.shots) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; if (!P.dead && Math.hypot(s.x - P.x, s.y - (P.y - 46)) < 36) hurt(s); }
  B.shots = B.shots.filter(s => s.t < 3);
  for (const w of B.waves) { w.t += dt; w.x += w.dir * 560 * dt; if (Math.random() < 0.5) dust(w.x, ground, 1, w.dir); if (!P.dead && Math.abs(w.x - P.x) < 28 && P.y > ground - 46) hurt(w); }
  B.waves = B.waves.filter(w => w.t < 1.6);
  // player contact
  if (P.dead) return;
  const h = ph(), top = B.y - bh;
  if (P.x + HW > B.x - bw && P.x - HW < B.x + bw && P.y > top && P.y - h < B.y) {
    const stomp = !P.ground && P.vy > 0 && P.y - top < 60;
    if ((stomp || P.ball || P.star > 0) && B.flash <= 0) bossHit(B);
    else if (B.flash <= 0.6) hurt(B);
    if (stomp || P.ball) { P.vy = -760; P.vx = sgn(P.x - B.x) * 380 || 380; P.ground = false; P.rolling = false; }
  }
}
function bossHit(B) {
  B.hp--; B.flash = 1.1; Sound.fx('bosshit'); cam.shake = 12; hitStop = 0.08; sparkle(B.x, B.y - 220, 18, '#fff', 400); addScore(1000, B.x, B.y - 300);
  if (B.hp <= 0) { B.state = 'dying'; B.t = 0; B.shots = []; B.waves = []; }
}

// ---------------- main play step ----------------
function step(dt) {
  if (hitStop > 0) { hitStop -= dt; return; }
  for (const m of L.movers) {
    const ox = m.x, oy = m.y, u = (1 - Math.cos((T * TAU) / m.per + m.ph)) / 2;
    m.x = m.bx + m.dx * u; m.y = m.by + m.dy * u; m.vx = (m.x - ox) / dt; m.vy = (m.y - oy) / dt;
  }
  for (const lp of L.loops) lp.cool -= dt;
  for (const r of L.rects) if (r.bump > 0) r.bump = Math.max(0, r.bump - dt * 5);
  updatePlayer(dt);
  if (state === 'play' && !P.dead) {
    game.time -= dt; if (game.time <= 0) { game.time = 0; die(); }
  }
  W2.update(dt);
  W3.update(dt);
  W1.update(dt);
  W4.update(dt);
  W7.update(dt); F7.update(dt); MG.levelUpdate();
  updateEnemies(dt);
  updateBoss(dt);
  if (P.dead) return;
  let cx = P.x, cy = P.flip ? P.y + ph() / 2 : P.y - ph() / 2;
  if (P.loop) { const lp = P.loop, k = ph() / 2 / lp.r; cx = P.x + (lp.cx - P.x) * k; cy = P.y + (lp.cy - P.y) * k; } // body centre follows the loop
  // items
  const magnet = save.own && save.own.magnet;
  for (const it of L.items) {
    if (it.got) continue;
    if (magnet && (it.t === 'v' || it.t === 'c')) { const mx = cx - it.x, my = cy - it.y, md = Math.hypot(mx, my); if (md < 190 && md > 1) { const k = Math.min(md, 700 * dt) / md; it.x += mx * k; it.y += my * k; } }
    if (Math.abs(it.x - cx) < 44 && Math.abs(it.y - cy) < (ph() / 2 + 26)) collect(it);
  }
  // dropped vinyls (scatter)
  for (const d of drops) {
    d.t += dt; bodyMove(d, dt * 0.7, 8, 16, 0.72); d.vx *= Math.pow(0.6, dt);
    if (d.t > 0.5 && Math.abs(d.x - cx) < 42 && Math.abs(d.y - 18 - cy) < ph() / 2 + 20) { d.got = true; addVinyl(1); Sound.fx('vinyl'); sparkle(d.x, d.y - 18, 4, '#fff3b0', 120); }
  }
  drops = drops.filter(d => !d.got && d.t < d.life);
  // pop items from boxes
  for (const p of popItems) { p.t += dt; p.vy += 2200 * dt; p.y += p.vy * dt; if (p.t > 0.5 && !p.done) { p.done = true; sparkle(p.x, p.y, 6, '#fff3b0', 150); } }
  popItems = popItems.filter(p => p.t < 0.5);
  // power-ups
  for (const pw of powers) {
    if (pw.emerge > 0) { pw.emerge -= dt; pw.y = pw.by - (1 - pw.emerge / 0.55) * 60 + 4; if (pw.emerge <= 0) { pw.vx = pw.dir * (pw.k === 'mix' ? 150 : 200); pw.vy = pw.k === 'glasses' ? -500 : 0; } continue; }
    const w = bodyMove(pw, dt, 18, 36, pw.k === 'glasses' ? 0 : 0);
    if (pw.k === 'glasses' && pw.ground) { pw.ground = false; pw.vy = -620; }
    if (w) { pw.dir *= -1; pw.vx = -pw.vx; }
    if (Math.abs(pw.x - cx) < 46 && Math.abs(pw.y - 20 - cy) < ph() / 2 + 24) { pw.got = true; if (pw.k === 'mix') giveGroove(); else giveStar(); }
    if (pw.y > L.deathY) pw.got = true;
  }
  powers = powers.filter(p => !p.got);
  // groove shots
  for (const s of shots) {
    s.t += dt; s.rot += dt * 18; s.vy += 1900 * dt;
    const nx = s.x + s.vx * dt, ny = s.y + s.vy * dt;
    if (wallHit(nx, ny + 10, 8, 20, s.vx)) { s.dead = true; sparkle(s.x, s.y, 6, '#ff7ab0', 160); continue; }
    s.x = nx;
    const f = floorAt(s.x, s.y + 12 - 30, 6, 10);
    if (f && ny + 12 >= f.y && s.vy > 0) { s.y = f.y - 12; s.vy = -520; } else s.y = ny;
    for (const e of L.enemies) if (e.alive && Math.abs(e.x - s.x) < 40 && Math.abs((W2.CENTRED[e.type] ? e.y : e.y - 35) - s.y) < 44) { killEnemy(e, true); s.dead = true; break; }
    const B = L.boss; if (B && B.alive && B.state !== 'wait' && B.state !== 'dying' && Math.abs(B.x - s.x) < 90 && s.y > B.y - 270 && s.y < B.y) { s.dead = true; if (B.flash <= 0) bossHit(B); }
    if (s.t > 1.6 || s.y > L.deathY) s.dead = true;
  }
  shots = shots.filter(s => !s.dead);
  // springs
  for (const s of L.springs) {
    s.t = Math.max(0, s.t - dt);
    if (Math.abs(P.x - s.x) < 30 && P.y >= s.y - 36 && P.y <= s.y + 8 && (P.ground ? true : P.vy >= 0) && !P.loop) {
      P.ground = false; P.vy = -s.power; P.y = s.y - 30; P.jumping = false; P.ball = false; P.rolling = false; P.airSpun = false; P.onM = null; s.t = 0.35; Sound.fx('spring'); P.sq = 1.3; sparkle(s.x, s.y - 20, 6);
    }
  }
  // dash pads
  for (const d of L.pads) {
    d.cd = Math.max(0, d.cd - dt);
    if (P.ground && Math.abs(P.x - d.x) < 46 && Math.abs(P.y - d.y) < 14) {
      P.gs = d.dir * Math.max(Math.abs(P.gs), 1180); P.dir = d.dir; P.turbo = 1;
      if (d.cd <= 0) { Sound.fx('dash'); d.cd = 0.5; for (let i = 0; i < 6; i++) part({ x: P.x, y: P.y - rnd(10, 80), vx: -d.dir * rnd(300, 600), vy: 0, life: 0.3, s: rnd(20, 50), col: '#9ff3ff', k: 'streak' }); }
    }
  }
  // Checkpoint Tape: hold DOWN for a second while standing still on the ground
  if ((save.cpTape || 0) > 0 && inp.d && !P.ctl && P.ground && !P.ball && !P.onM && Math.abs(P.gs) < 30 && !P.auto && !P.dead && !(L.boss && L.boss.alive && L.boss.state !== 'wait')) {
    P.tapeT = (P.tapeT || 0) + dt;
    if (P.tapeT >= 1) {
      P.tapeT = 0; save.cpTape--; persist();
      const c = { x: P.x, y: P.y, on: true, placed: true }; L.cps.push(c); game.cp = { x: c.x, y: c.y, placed: true };
      Sound.fx('check'); sparkle(c.x, c.y - 130, 18, '#ff9fd0', 300); popup(P.x, P.y - 150, 'CHECKPOINT SAVED!', '#ff9fd0');
    }
  } else P.tapeT = 0;
  // checkpoints
  for (const c of L.cps) if (!c.on && Math.abs(P.x - c.x) < 40) { c.on = true; game.cp = { x: c.x, y: c.y }; Sound.fx('check'); sparkle(c.x, c.y - 130, 18, '#9ff3ff', 300); addScore(500); }
  // goal
  const g = L.goal;
  if (g) {
    g.t += dt; if (!g.hit) { const slow = L.picker && Math.abs(P.x - g.x) < 1400; g.ph = (g.ph || 0) + dt * (slow ? 1.6 : 9); }
    if (g.drop !== undefined && g.drop < 0) { g.drop = Math.min(0, g.drop + 900 * dt); }
    if (!g.hit && P.x > g.x - 30 && (g.drop === undefined || g.drop >= 0)) {
      g.hit = true; g.card = Math.floor(g.ph || 0) % 3; if (L.picker) { save.picker = Math.max(0, (save.picker || 0) - 1); persist(); } P.auto = true; Sound.play('clear'); Sound.fx('card');
      sparkle(g.x, g.y - 250, 40, '#fff3b0', 520); hitStop = 0.1;
      game.cardBonus.push(g.card);
      { const n = [5, 15, 30][g.card]; addVinyl(n); popup(g.x, g.y - 380, '+' + n + ' VINYLS', ['#fff3b0', '#8ff6ff', '#ffb0ff'][g.card]); }
      setTimeout(() => { if (state === 'play') finishLevel(); }, 3600);
    }
  }
  // trail for speed
  P.trailT -= dt;
  const spd = P.ground ? Math.abs(P.gs) : Math.hypot(P.vx, P.vy);
  if (P.trailT <= 0) { P.trailT = 0.035; if (P.ball && spd > 650 && !P.dead) trail.push({ x: P.x, y: P.y, th: P.drawTh || 0, img: 'r_ball', dir: P.dir, ball: true, spin: P.spin, t0: T }); }
  if (P.ground && spd > 240 && Math.random() < dt * spd / 60) dust(P.x - P.dir * 14, P.y, 1, P.dir);
  // camera
  cam.look = lerp(cam.look || 0, clamp((P.ground ? P.gs : P.vx) * 0.3, -W * 0.14, W * 0.14), Math.min(1, dt * 1.8));
  const look = cam.look;
  let tx = P.x - W * 0.42 + look;
  let ty = cam.y;
  const py = P.y - ph() / 2;
  if (P.ground || P.loop) { const gt = P.y - H * 0.64; if (Math.abs(gt - cam.y) > 24 || P.loop) ty = gt + sgn(cam.y - gt) * (P.loop ? 0 : 24); } else { if (py < cam.y + H * 0.28) ty = py - H * 0.28; if (py > cam.y + H * 0.7) ty = py - H * 0.7; }
  cam.x = lerp(cam.x, tx, Math.min(1, dt * 9)); cam.y = lerp(cam.y, ty, Math.min(1, dt * (P.ground ? 4 : 6)));
  const B = L.boss;
  let minX = 0, maxX = L.width - W;
  if (B && B.state !== 'wait' && B.alive) { minX = B.arena[0]; maxX = Math.max(minX, B.arena[1] - W); if (W > B.arena[1] - B.arena[0]) minX = maxX = (B.arena[0] + B.arena[1]) / 2 - W / 2; }
  cam.x = clamp(cam.x, minX, maxX); cam.y = clamp(cam.y, L.camTop, L.camBottom - H);
}
function finishLevel() {
  const time = Math.ceil(game.time), card = game.cardBonus[game.cardBonus.length - 1];
  const golds = Object.keys(game.golds).filter(k => k.startsWith(L.id + ':')).length;
  // card tray: every 3 goal cards make a set (kept in the save so it carries across sessions)
  const tray = (save.cards = (save.cards || []).concat(card)).slice(0, 3); let set = null;
  if (tray.length === 3) {
    save.cards = [];
    if (tray[0] === tray[1] && tray[1] === tray[2]) set = { lives: 2, msg: 'THREE OF A KIND!  2UP' };
    else if (new Set(tray).size === 3) set = { lives: 1, msg: 'FULL COLLECTION!  1UP' };
    else set = { lives: 0, msg: 'No set this time' };
    game.lives += set.lives;
  }
  persist();
  clearInfo = { rows: [['Nostalgia', game.vinyl * 100], ['Time bonus', time * 50], ['Golden carts', golds * 5000], ['Goal card', [2000, 5000, 10000][card]]], shown: 0, total: 0, card, tray, set };
  setState('clear');
}

// ---------------- rendering helpers ----------------
function txt(s, x, y, size, opt = {}) {
  ctx.font = `${size}px ${FONT}`; ctx.textAlign = opt.align || 'left'; ctx.textBaseline = opt.base || 'alphabetic';
  if (opt.stroke !== false) { ctx.lineJoin = 'round'; ctx.lineWidth = opt.lw || size * 0.22; ctx.strokeStyle = opt.stroke || '#1b0b2e'; ctx.strokeText(s, x, y); }
  if (opt.shadow) { ctx.fillStyle = opt.shadow; ctx.fillText(s, x, y + size * 0.09); }
  ctx.fillStyle = opt.fill || '#fff'; ctx.fillText(s, x, y);
}
function drawImg(im, x, y, w, h, flip, rot, ax = 0.5, ay = 1) {
  ctx.save(); ctx.translate(x, y); if (rot) ctx.rotate(rot); if (flip) ctx.scale(-1, 1);
  ctx.drawImage(im, -w * ax, -h * ay, w, h); ctx.restore();
}
// Background layers are pre-scaled once to their on-screen pixel size (plus a mirrored copy), then copied
// pixel-for-pixel each frame: far cheaper than resampling a big image at high quality every frame.
function layerAt(im, h) {
  const ph = Math.max(1, Math.round(h * SC));
  if (!im._sc || im._sc.height !== ph) {
    const pw = Math.max(1, Math.round(im.width * ph / im.height)), a = mk(pw, ph), g = a.getContext('2d');
    g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, pw, ph);
    const f = mk(pw, ph), gf = f.getContext('2d'); gf.translate(pw, 0); gf.scale(-1, 1); gf.drawImage(a, 0, 0);
    im._sc = a; im._scf = f;
  }
  return im._sc;
}
function tileH(im, sx, y, h, flipAlt) {
  const a = layerAt(im, h), pw = a.width;
  let X = Math.round(sx * SC) % (pw * 2); if (X > 0) X -= pw * 2;
  const Y = Math.round(y * SC), DW = cv.width;
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
  for (let i = 0; X < DW + 2; X += pw, i++) ctx.drawImage(flipAlt && i % 2 ? im._scf : a, X, Y);
  ctx.restore();
}
let vign = null;
function vignette() {
  if (!vign) {
    vign = mk(512, 288); const g = vign.getContext('2d'), gr = g.createRadialGradient(256, 144, 90, 256, 144, 320);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.7, 'rgba(10,0,30,0.18)'); gr.addColorStop(1, 'rgba(10,0,30,0.55)');
    g.fillStyle = gr; g.fillRect(0, 0, 512, 288);
  }
  ctx.drawImage(vign, 0, 0, W, H);
}
const MOTES = Array.from({ length: 34 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(0.3, 1.4), ph: rnd(0, 6) }));
function drawMotes(px, py, col) {
  ctx.globalCompositeOperation = 'lighter';
  for (const m of MOTES) {
    const x = ((m.x * W * 1.3 - px * m.z * 0.6 + T * 14 * m.z) % (W * 1.3) + W * 1.3) % (W * 1.3) - W * 0.15;
    const y = ((m.y * H - py * m.z * 0.3 + Math.sin(T * 0.7 + m.ph) * 20) % H + H) % H;
    const s = 6 + m.z * 10; ctx.globalAlpha = 0.18 + 0.22 * (0.5 + 0.5 * Math.sin(T * 1.3 + m.ph));
    ctx.drawImage(SPR.mote, x - s, y - s, s * 2, s * 2);
  }
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; void col;
}
function godRays(sx, sy, col, a = 0.07) {
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(sx, sy);
  for (let i = 0; i < 9; i++) {
    const ang = Math.PI * 0.18 + i * 0.16 + Math.sin(T * 0.25 + i) * 0.05, len = H * 1.6, wd = 0.035 + (i % 3) * 0.02;
    const gr = ctx.createLinearGradient(0, 0, Math.cos(ang) * len, Math.sin(ang) * len); gr.addColorStop(0, col + (a * (1 + (i % 2))) + ')'); gr.addColorStop(1, col + '0)');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang - wd) * len, Math.sin(ang - wd) * len); ctx.lineTo(Math.cos(ang + wd) * len, Math.sin(ang + wd) * len); ctx.fill();
  }
  const gl = ctx.createRadialGradient(0, 0, 0, 0, 0, H * 0.5); gl.addColorStop(0, col + '0.55)'); gl.addColorStop(0.3, col + '0.15)'); gl.addColorStop(1, col + '0)');
  ctx.fillStyle = gl; ctx.fillRect(-H * 0.5, -H * 0.5, H, H);
  ctx.restore();
}

// ---------------- world rendering ----------------
function drawBackground() {
  const th = L.theme, far = IMG[th.far], mid = IMG[th.mid];
  const camBase = L.camBottom - H;
  const fh = H * 1.15, fy = -H * 0.08 - (cam.y - camBase) * 0.05;
  ctx.fillStyle = th.sky[0]; ctx.fillRect(0, 0, W, H);
  tileH(far, -cam.x * 0.06, fy, fh, true);
  godRays(W * th.sun[0], H * th.sun[1], th.sunCol, 0.05);
  // mid painted layer
  const mh = H * 0.56, my = H - mh * 0.92 - (cam.y - camBase) * 0.22;
  tileH(mid, -cam.x * 0.22, my, mh, true);
  let hz = ctx.createLinearGradient(0, my, 0, H); hz.addColorStop(0, th.haze + '0)'); hz.addColorStop(1, th.haze + '0.45)');
  ctx.fillStyle = hz; ctx.fillRect(0, my, W, H - my);
  // procedural near hills (parallax 0.45)
  const hy = H * 0.78 - (cam.y - camBase) * 0.42, ox = cam.x * 0.45;
  ctx.beginPath(); ctx.moveTo(0, H);
  for (let x = 0; x <= W + 20; x += 20) { const wx = x + ox; ctx.lineTo(x, hy - 40 - Math.sin(wx / 260) * 36 - Math.sin(wx / 97 + 1) * 14 - Math.max(0, Math.sin(wx / 610)) * 70); }
  ctx.lineTo(W, H); ctx.closePath();
  const hg = ctx.createLinearGradient(0, hy - 140, 0, H); hg.addColorStop(0, th.hills[0]); hg.addColorStop(1, th.hills[1]);
  ctx.fillStyle = hg; ctx.fill();
  ctx.save(); ctx.clip(); ctx.globalAlpha = 0.25; ctx.fillStyle = '#fff';
  for (let x = -((ox) % 180) - 180; x < W + 180; x += 180) { const wx = x + ox; const yy = hy - 60 - Math.sin(wx / 260) * 36 - Math.max(0, Math.sin(wx / 610)) * 70; ctx.beginPath(); ctx.ellipse(x, yy, 50, 10, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
  hz = ctx.createLinearGradient(0, hy - 120, 0, H); hz.addColorStop(0, th.haze + '0.0)'); hz.addColorStop(1, th.haze + '0.35)');
  ctx.fillStyle = hz; ctx.fillRect(0, hy - 120, W, H);
}
// Static decorations are drawn once into a sprite (per type, size and theme) and blitted afterwards.
const DECOR_BOX = { tree: [-138, 136, -288, -2], bush: [-68, 70, -68, -20], cassette: [-190, 146, -184, 72], cactus: [-42, 40, -150, -2], pine: [-88, 88, -242, -2],
  snowman: [-34, 32, -146, -2], pillar: [-32, 32, -276, -2], tomb: [-32, 30, -86, -2], rock: [-70, 68, -94, -2], deadtree: [-148, 118, -262, 8] };
const DCACHE = new Map();
function drawDecorFast(d) {
  const box = DECOR_BOX[d.type];
  if (!box) return drawDecor(d);
  const sq = Math.round(d.s * 20) / 20, ph = d.type === 'deadtree' ? Math.round(d.ph * 2) / 2 : 0, key = d.type + '|' + sq + '|' + ph + '|' + L.theme.far;
  let e = DCACHE.get(key);
  if (!e) {
    const pad = 14, x0 = box[0] * sq - pad, y0 = box[2] * sq - pad, w = (box[1] - box[0]) * sq + pad * 2, h = (box[3] - box[2]) * sq + pad * 2;
    const c = mk(Math.ceil(w * SC), Math.ceil(h * SC)), g = c.getContext('2d');
    g.setTransform(SC, 0, 0, SC, -x0 * SC, -y0 * SC); g.imageSmoothingQuality = 'high';
    const main = ctx; ctx = g;
    try { drawDecor({ type: d.type, x: 0, y: 0, s: sq, ph }); } finally { ctx = main; }
    e = { c, x0, y0, w: c.width / SC, h: c.height / SC }; DCACHE.set(key, e);
  }
  ctx.drawImage(e.c, d.x + e.x0, d.y + e.y0, e.w, e.h);
}
function drawDecor(d) {
  const s = d.s;
  if (d.type === 'tree') {
    const h = 250 * s;
    ctx.fillStyle = '#7a4a2a'; ctx.beginPath(); ctx.moveTo(d.x - 14 * s, d.y); ctx.lineTo(d.x - 8 * s, d.y - h * 0.55); ctx.lineTo(d.x + 8 * s, d.y - h * 0.55); ctx.lineTo(d.x + 14 * s, d.y); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.fillRect(d.x + 2 * s, d.y - h * 0.55, 6 * s, h * 0.55);
    const blobs = [[0, -0.72, 0.36], [-0.28, -0.6, 0.26], [0.27, -0.58, 0.27], [0, -0.9, 0.24]];
    ctx.fillStyle = '#1f6b2a';
    for (const [bx, by, br] of blobs) { ctx.beginPath(); ctx.arc(d.x + bx * h, d.y + by * h, br * h + 3, 0, TAU); ctx.fill(); }
    for (const [bx, by, br] of blobs) {
      const x = d.x + bx * h, y = d.y + by * h, r = br * h;
      const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
      gr.addColorStop(0, '#a9f060'); gr.addColorStop(0.6, '#4cbf3a'); gr.addColorStop(1, '#2b8a32');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,220,.35)';
      for (let k = 0; k < 5; k++) { const a = -2.3 + k * 0.32; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62, r * 0.13, r * 0.07, a + 1.57, 0, TAU); ctx.fill(); }
    }
  } else if (d.type === 'bush') {
    for (const [bx, r] of [[-38, 30], [0, 42], [40, 32]]) {
      const x = d.x + bx * s, y = d.y - r * s * 0.6, R = r * s;
      const gr = ctx.createRadialGradient(x - R * 0.3, y - R * 0.4, 2, x, y, R); gr.addColorStop(0, '#b4f56c'); gr.addColorStop(0.7, '#46b33a'); gr.addColorStop(1, '#2a8530');
      ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x, y, R, Math.PI, 0); ctx.fill();
    }
  } else if (d.type === 'flowers') {
    for (let i = 0; i < 7; i++) {
      const x = d.x + (i - 3) * 22 * s, y = d.y - 10 - (i % 2) * 6 + Math.sin(T * 2 + i + d.ph) * 1.5;
      ctx.strokeStyle = '#2f8a2c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, d.y); ctx.lineTo(x, y); ctx.stroke();
      ctx.fillStyle = ['#fff', '#ffd0ec', '#d9c2ff'][i % 3];
      for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(x + Math.cos(k * 1.256) * 5, y + Math.sin(k * 1.256) * 5, 4, 0, TAU); ctx.fill(); }
      ctx.fillStyle = '#ffcf3a'; ctx.beginPath(); ctx.arc(x, y, 3, 0, TAU); ctx.fill();
    }
  } else if (d.type === 'cassette') {
    drawImg(SPR.cassDark, d.x, d.y + 40, 300 * s, 197 * s, false, -0.22, 0.5, 1);
  } else if (d.type === 'vinylprop') {
    drawImg(SPR.vinylDark, d.x, d.y + 90, 260 * s, 260 * s, false, T * 0.3, 0.5, 0.5);
  } else if (d.type === 'cactus') {
    const h = 150 * s, c1 = '#4fa35a', c2 = '#2f7a40';
    const cap = (x, y, w, hh) => { const gr = ctx.createLinearGradient(x - w / 2, 0, x + w / 2, 0); gr.addColorStop(0, c1); gr.addColorStop(0.4, '#7fcf7a'); gr.addColorStop(1, c2); ctx.fillStyle = gr; rr(ctx, x - w / 2, y, w, hh, w / 2); ctx.fill(); };
    cap(d.x, d.y - h, 34 * s, h); cap(d.x - 30 * s, d.y - h * 0.75, 22 * s, h * 0.35); cap(d.x + 30 * s, d.y - h * 0.9, 22 * s, h * 0.4);
    ctx.fillStyle = c1; ctx.fillRect(d.x - 30 * s, d.y - h * 0.5, 20 * s, 14 * s); ctx.fillRect(d.x + 12 * s, d.y - h * 0.6, 20 * s, 14 * s);
  } else if (d.type === 'pine') {
    const h = 230 * s;
    ctx.fillStyle = '#5a3a26'; ctx.fillRect(d.x - 7 * s, d.y - 40 * s, 14 * s, 40 * s);
    for (let k = 0; k < 4; k++) {
      const y0 = d.y - 30 * s - k * h * 0.2, w = (90 - k * 18) * s;
      ctx.fillStyle = k % 2 ? '#1f6a55' : '#2a8466'; ctx.beginPath(); ctx.moveTo(d.x - w, y0); ctx.lineTo(d.x, y0 - h * 0.32); ctx.lineTo(d.x + w, y0); ctx.fill();
      ctx.fillStyle = '#f4fbff'; ctx.beginPath(); ctx.moveTo(d.x - w * 0.55, y0 - h * 0.13); ctx.lineTo(d.x, y0 - h * 0.32); ctx.lineTo(d.x + w * 0.55, y0 - h * 0.13); ctx.quadraticCurveTo(d.x, y0 - h * 0.08, d.x - w * 0.55, y0 - h * 0.13); ctx.fill();
    }
  } else if (d.type === 'snowman') {
    for (const [oy, r] of [[-34, 34], [-88, 25], [-128, 18]]) { const gr = ctx.createRadialGradient(d.x - r * 0.3, d.y + oy * s - r * 0.3, 2, d.x, d.y + oy * s, r * s); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#b9d3ee'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(d.x, d.y + oy * s, r * s, 0, TAU); ctx.fill(); }
    ctx.drawImage(IMG.i_glasses, d.x - 22 * s, d.y - 140 * s, 44 * s, 44 * s * IMG.i_glasses.height / IMG.i_glasses.width);
    ctx.fillStyle = '#ff8a2a'; ctx.beginPath(); ctx.moveTo(d.x + 4 * s, d.y - 126 * s); ctx.lineTo(d.x + 26 * s, d.y - 122 * s); ctx.lineTo(d.x + 4 * s, d.y - 119 * s); ctx.fill();
    ctx.fillStyle = '#e0283a'; ctx.fillRect(d.x - 20 * s, d.y - 112 * s, 40 * s, 8 * s);
  } else if (d.type === 'lamp' || d.type === 'torch') {
    const torch = d.type === 'torch', h = (torch ? 150 : 210) * s, col = torch ? SPR.glowRed : (d.ph > 3 ? SPR.glowPink : SPR.glowBlue);
    ctx.fillStyle = torch ? '#3a2a2a' : '#2a2140'; ctx.fillRect(d.x - 4 * s, d.y - h, 8 * s, h);
    ctx.fillStyle = torch ? '#5a4040' : '#3a2f5a'; rr(ctx, d.x - 14 * s, d.y - h - 10 * s, 28 * s, 14 * s, 4); ctx.fill();
    const fl = torch ? 0.75 + 0.25 * Math.sin(T * 17 + d.ph) * Math.sin(T * 7) : 0.85 + 0.15 * Math.sin(T * 2 + d.ph);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = fl; ctx.drawImage(col, d.x - 90 * s, d.y - h - 100 * s, 180 * s, 180 * s);
    if (torch) { ctx.fillStyle = '#ffd36a'; ctx.beginPath(); ctx.moveTo(d.x - 9 * s, d.y - h - 8 * s); ctx.quadraticCurveTo(d.x + rnd(-4, 4), d.y - h - 50 * s * fl, d.x + 9 * s, d.y - h - 8 * s); ctx.fill(); }
    else { ctx.fillStyle = d.ph > 3 ? '#ffb0ee' : '#b0fbff'; ctx.beginPath(); ctx.arc(d.x, d.y - h - 14 * s, 9 * s, 0, TAU); ctx.fill(); }
    ctx.restore();
  } else if (d.type === 'cab') {
    const w = 70 * s, h = 150 * s, hue = d.ph > 3 ? '#ff3dd0' : '#3df0ff';
    ctx.fillStyle = '#1c1238'; rr(ctx, d.x - w / 2, d.y - h, w, h, 8); ctx.fill(); ctx.strokeStyle = hue; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = '#0a0a20'; ctx.fillRect(d.x - w * 0.36, d.y - h * 0.84, w * 0.72, h * 0.32);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5 + 0.3 * Math.sin(T * 6 + d.ph); ctx.fillStyle = hue; ctx.fillRect(d.x - w * 0.32, d.y - h * 0.8, w * 0.64, h * 0.24); ctx.globalAlpha = 0.5; ctx.drawImage(d.ph > 3 ? SPR.glowPink : SPR.glowBlue, d.x - w, d.y - h * 1.1, w * 2, w * 2); ctx.restore();
    ctx.fillStyle = '#ff4a5a'; ctx.beginPath(); ctx.arc(d.x - w * 0.15, d.y - h * 0.44, 5 * s, 0, TAU); ctx.fill(); ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.arc(d.x + w * 0.15, d.y - h * 0.44, 5 * s, 0, TAU); ctx.fill();
  } else if (d.type === 'pillar') {
    const h = 260 * s, w = 46 * s; const gr = ctx.createLinearGradient(d.x - w / 2, 0, d.x + w / 2, 0); gr.addColorStop(0, '#6b5a70'); gr.addColorStop(0.5, '#4a3d52'); gr.addColorStop(1, '#2a2030');
    ctx.fillStyle = gr; ctx.fillRect(d.x - w / 2, d.y - h, w, h); ctx.fillStyle = '#5a4a60'; ctx.fillRect(d.x - w * 0.7, d.y - h - 16 * s, w * 1.4, 18 * s);
    ctx.fillStyle = '#8a1a3a'; ctx.beginPath(); ctx.moveTo(d.x - w * 0.42, d.y - h + 10); ctx.lineTo(d.x + w * 0.42, d.y - h + 10); ctx.lineTo(d.x + w * 0.42, d.y - h * 0.45); ctx.lineTo(d.x, d.y - h * 0.52); ctx.lineTo(d.x - w * 0.42, d.y - h * 0.45); ctx.fill();
    ctx.drawImage(IMG.i_cart, d.x - 12 * s, d.y - h * 0.82, 24 * s, 24 * s);
  } else if (d.type === 'palm') {
    const h = 300 * s, lean = 0.28;
    ctx.strokeStyle = '#8a5a32'; ctx.lineWidth = 16 * s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.quadraticCurveTo(d.x + h * lean * 0.2, d.y - h * 0.5, d.x + h * lean, d.y - h); ctx.stroke();
    ctx.strokeStyle = 'rgba(60,30,10,.35)'; ctx.lineWidth = 3 * s; for (let k = 1; k < 9; k++) { const t = k / 9, px = d.x + h * lean * t * t, py = d.y - h * t; ctx.beginPath(); ctx.moveTo(px - 8 * s, py); ctx.lineTo(px + 8 * s, py + 3); ctx.stroke(); }
    const tx = d.x + h * lean, ty = d.y - h, sw = Math.sin(T * 1.3 + d.ph) * 0.06;
    for (let k = 0; k < 7; k++) {
      const a = -Math.PI / 2 + (k - 3) * 0.55 + sw, len = 130 * s;
      ctx.fillStyle = k % 2 ? '#2f9a3a' : '#4fc24a'; ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a - 0.3) * len * 0.6, ty + Math.sin(a - 0.3) * len * 0.6 - 30 * s, tx + Math.cos(a) * len, ty + Math.sin(a) * len + 40 * s);
      ctx.quadraticCurveTo(tx + Math.cos(a + 0.3) * len * 0.5, ty + Math.sin(a + 0.3) * len * 0.5, tx, ty); ctx.fill();
    }
    ctx.fillStyle = '#6a3a1a'; for (const o of [[-8, 8], [8, 10], [0, 16]]) { ctx.beginPath(); ctx.arc(tx + o[0] * s, ty + o[1] * s, 8 * s, 0, TAU); ctx.fill(); }
    ctx.lineCap = 'butt';
  } else if (d.type === 'mushroom') {
    const h = 120 * s, r = 62 * s, glow = L.theme === THEMES.haunted;
    ctx.fillStyle = '#f2e6cc'; rr(ctx, d.x - 12 * s, d.y - h, 24 * s, h, 10 * s); ctx.fill();
    const gr = ctx.createRadialGradient(d.x - r * 0.3, d.y - h - r * 0.3, 4, d.x, d.y - h, r);
    gr.addColorStop(0, glow ? '#d8a8ff' : '#ffb04a'); gr.addColorStop(1, glow ? '#6a3ab8' : '#d0502a');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.ellipse(d.x, d.y - h + 6 * s, r, r * 0.62, 0, Math.PI, 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,240,.85)'; for (const o of [[-0.45, -0.28, 0.13], [0.2, -0.45, 0.1], [0.5, -0.15, 0.09]]) { ctx.beginPath(); ctx.arc(d.x + o[0] * r, d.y - h + o[1] * r, o[2] * r, 0, TAU); ctx.fill(); }
    if (glow) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(T * 2 + d.ph); ctx.drawImage(SPR.glowPink, d.x - r * 1.6, d.y - h - r * 1.4, r * 3.2, r * 2.8); ctx.restore(); }
  } else if (d.type === 'gear') {
    const r = 70 * s, cy = d.y - r - 10 * s, a0 = T * (d.ph > 3 ? 0.6 : -0.6);
    ctx.save(); ctx.translate(d.x, cy); ctx.rotate(a0); ctx.fillStyle = '#7a5a3a';
    ctx.beginPath(); for (let k = 0; k < 24; k++) { const a = k / 24 * TAU, rad = k % 2 ? r : r * 1.18; ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#b8843a'; ctx.beginPath(); ctx.arc(0, 0, r * 0.82, 0, TAU); ctx.fill(); ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.arc(0, 0, r * 0.3, 0, TAU); ctx.fill();
    ctx.fillStyle = '#8a6030'; for (let k = 0; k < 5; k++) { ctx.save(); ctx.rotate(k / 5 * TAU); ctx.fillRect(r * 0.32, -6 * s, r * 0.46, 12 * s); ctx.restore(); }
    ctx.restore(); ctx.fillStyle = '#3a2a20'; ctx.fillRect(d.x - 10 * s, cy, 20 * s, d.y - cy);
  } else if (d.type === 'deadtree') {
    const h = 260 * s; ctx.strokeStyle = '#1e1430'; ctx.lineCap = 'round';
    const br = (x, y, a, len, w, n) => { const x2 = x + Math.cos(a) * len, y2 = y + Math.sin(a) * len; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke(); if (n > 0) { br(x2, y2, a - 0.5, len * 0.66, w * 0.62, n - 1); br(x2, y2, a + 0.45, len * 0.6, w * 0.6, n - 1); } };
    br(d.x, d.y, -Math.PI / 2 + (d.ph - 3) * 0.04, h * 0.42, 20 * s, 4); ctx.lineCap = 'butt';
  } else if (d.type === 'tomb') {
    const w = 64 * s, h = 86 * s; const gr = ctx.createLinearGradient(d.x - w / 2, 0, d.x + w / 2, 0); gr.addColorStop(0, '#8a86a8'); gr.addColorStop(1, '#4a4668');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(d.x - w / 2, d.y); ctx.lineTo(d.x - w / 2, d.y - h + w / 2); ctx.arc(d.x, d.y - h + w / 2, w / 2, Math.PI, 0); ctx.lineTo(d.x + w / 2, d.y); ctx.fill();
    ctx.drawImage(SPR.cassDark, d.x - w * 0.32, d.y - h * 0.62, w * 0.64, w * 0.42);
  } else if (d.type === 'crystal') {
    const cols = L.theme === THEMES.core ? ['#ff3a7a', '#ffa0c8'] : ['#3af0ff', '#c8a0ff'];
    for (const [ox, hh, ww] of [[-26, 110, 26], [0, 170, 34], [28, 125, 24]]) {
      const x0 = d.x + ox * s, h = hh * s, w = ww * s; const gr = ctx.createLinearGradient(x0 - w, 0, x0 + w, 0); gr.addColorStop(0, cols[0]); gr.addColorStop(1, cols[1]);
      ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(x0 - w, d.y); ctx.lineTo(x0 - w * 0.9, d.y - h * 0.8); ctx.lineTo(x0, d.y - h); ctx.lineTo(x0 + w * 0.9, d.y - h * 0.8); ctx.lineTo(x0 + w, d.y); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(x0 - w * 0.5, d.y - h * 0.1); ctx.lineTo(x0 - w * 0.4, d.y - h * 0.8); ctx.lineTo(x0, d.y - h); ctx.lineTo(x0 - w * 0.1, d.y - h * 0.1); ctx.fill();
    }
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3 + 0.15 * Math.sin(T * 2.5 + d.ph); ctx.drawImage(L.theme === THEMES.core ? SPR.glowRed : SPR.glowBlue, d.x - 120 * s, d.y - 220 * s, 240 * s, 240 * s); ctx.restore();
  } else if (d.type === 'rock') {
    const gr = ctx.createLinearGradient(d.x - 60 * s, d.y - 90 * s, d.x + 60 * s, d.y); gr.addColorStop(0, '#f0a070'); gr.addColorStop(1, '#8e3d28');
    ctx.fillStyle = gr; ctx.beginPath(); ctx.moveTo(d.x - 70 * s, d.y); ctx.lineTo(d.x - 55 * s, d.y - 70 * s); ctx.lineTo(d.x - 10 * s, d.y - 95 * s); ctx.lineTo(d.x + 45 * s, d.y - 80 * s); ctx.lineTo(d.x + 70 * s, d.y); ctx.fill();
  }
}
function drawLoop(lp) {
  const { cx, cy, r } = lp, th = L.theme;
  ctx.save();
  ctx.lineCap = 'butt';
  const a0 = Math.PI / 2 + 0.42, a1 = Math.PI / 2 - 0.42 + TAU;
  ctx.beginPath(); ctx.arc(cx + 8, cy + 10, r + 26, a0, a1); ctx.strokeStyle = 'rgba(30,10,20,.25)'; ctx.lineWidth = 52; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r + 26, a0, a1); ctx.strokeStyle = L.earth; ctx.lineWidth = 52; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r + 26, a0, a1); ctx.strokeStyle = 'rgba(60,15,0,.25)'; ctx.lineWidth = 52; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r + 5, a0, a1); ctx.strokeStyle = th.top; ctx.lineWidth = 12; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r + 1, a0, a1); ctx.strokeStyle = th.topHi; ctx.lineWidth = 3; ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, r + 52, a0, a1); ctx.strokeStyle = 'rgba(40,10,0,.5)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
function drawChunk(c) {
  const th = L.theme, vx0 = cam.x - 40, vx1 = cam.x + W + 40;
  if (c.x1 < vx0 || c.x0 > vx1) return;
  const i0 = Math.max(0, Math.floor((vx0 - c.x0) / c.step)), i1 = Math.min(c.ys.length - 1, Math.ceil((vx1 - c.x0) / c.step));
  if (i1 <= i0) return;
  const X = i => c.x0 + i * c.step, bottom = cam.y + H + 60;
  let minY = 1e9; for (let i = i0; i <= i1; i++) minY = Math.min(minY, c.ys[i]);
  // front face
  const face = () => { ctx.beginPath(); ctx.moveTo(X(i0) - (c.joinL ? 1.5 : 0), c.ys[i0]); ctx.lineTo(X(i0), c.ys[i0]); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(X(i), c.ys[i]); ctx.lineTo(X(i1) + 1.5, c.ys[i1]); ctx.lineTo(X(i1) + 1.5, bottom); ctx.lineTo(X(i0) - (c.joinL ? 1.5 : 0), bottom); ctx.closePath(); };
  face(); ctx.fillStyle = L.earth; ctx.fill();
  ctx.save(); face(); ctx.clip();
  const gr = ctx.createLinearGradient(0, 520, 0, 940); gr.addColorStop(0, 'rgba(40,8,0,0)'); gr.addColorStop(1, 'rgba(40,8,30,.55)');
  ctx.fillStyle = gr; ctx.fillRect(X(i0), minY, X(i1) - X(i0), bottom - minY);
  // inner shadow beneath the lip
  ctx.beginPath(); ctx.moveTo(X(i0), c.ys[i0] + 22); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(X(i), c.ys[i] + 22);
  ctx.strokeStyle = 'rgba(70,20,0,.28)'; ctx.lineWidth = 26; ctx.stroke();
  // cliff edges
  if (i0 === 0 && !c.joinL) { const g2 = ctx.createLinearGradient(c.x0, 0, c.x0 + 40, 0); g2.addColorStop(0, 'rgba(255,230,190,.35)'); g2.addColorStop(1, 'rgba(255,230,190,0)'); ctx.fillStyle = g2; ctx.fillRect(c.x0, c.ys[0], 40, bottom); }
  if (i1 === c.ys.length - 1 && !c.joinR) { const g2 = ctx.createLinearGradient(c.x1 - 50, 0, c.x1, 0); g2.addColorStop(0, 'rgba(30,0,20,0)'); g2.addColorStop(1, 'rgba(30,0,20,.45)'); ctx.fillStyle = g2; ctx.fillRect(c.x1 - 50, c.ys[c.ys.length - 1], 50, bottom); }
  // embedded pebbles
  for (const d of c.deco) if (d.k === 2 && d.x > vx0 && d.x < vx1) { const y = hf(c, d.x) + 40 + d.hue * 70; ctx.fillStyle = 'rgba(255,240,220,.35)'; ctx.beginPath(); ctx.ellipse(d.x, y, 9 * d.s, 6 * d.s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = 'rgba(60,20,0,.3)'; ctx.beginPath(); ctx.ellipse(d.x + 1, y + 3, 9 * d.s, 4 * d.s, 0, 0, Math.PI); ctx.fill(); }
  ctx.restore();
  // edge outline
  ctx.strokeStyle = 'rgba(50,15,5,.5)'; ctx.lineWidth = 3;
  if (i0 === 0 && !c.joinL) { ctx.beginPath(); ctx.moveTo(c.x0, c.ys[0]); ctx.lineTo(c.x0, bottom); ctx.stroke(); }
  if (i1 === c.ys.length - 1 && !c.joinR) { ctx.beginPath(); ctx.moveTo(c.x1, c.ys[i1]); ctx.lineTo(c.x1, bottom); ctx.stroke(); }
  // grass top plane (gives the HD-2D depth)
  ctx.beginPath(); ctx.moveTo(X(i0), c.ys[i0] - 12);
  for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(X(i), c.ys[i] - 12);
  for (let i = i1; i >= i0; i--) ctx.lineTo(X(i), c.ys[i] + 10);
  ctx.closePath(); ctx.fillStyle = th.top; ctx.fill();
  // scalloped lip
  ctx.beginPath();
  for (let i = i0 - (i0 % 2); i <= i1; i += 2) { const x = X(i); if (x < c.x0 || x > c.x1) continue; const y = c.ys[i] + 10; ctx.moveTo(x + 9, y); ctx.arc(x, y, 9, 0, Math.PI); }
  ctx.fillStyle = th.lip; ctx.fill();
  ctx.beginPath(); ctx.moveTo(X(i0), c.ys[i0] + 9); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(X(i), c.ys[i] + 9);
  ctx.strokeStyle = th.topLo; ctx.lineWidth = 2; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.globalAlpha = 1;
  // back highlight edge
  ctx.beginPath(); ctx.moveTo(X(i0), c.ys[i0] - 11); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(X(i), c.ys[i] - 11);
  ctx.strokeStyle = th.topHi; ctx.lineWidth = 3.5; ctx.stroke();
  // light stripes on the top plane (mowed look)
  ctx.save(); ctx.globalAlpha = 0.18; ctx.fillStyle = '#fff';
  for (let i = i0 - (i0 % 6); i <= i1; i += 6) { if (Math.floor(i / 6) % 2) continue; const x = X(i); if (x < c.x0) continue; const y = hf(c, x); ctx.beginPath(); ctx.moveTo(x, y - 10); ctx.lineTo(x + 24, hf(c, Math.min(c.x1, x + 24)) - 10); ctx.lineTo(x + 18, hf(c, Math.min(c.x1, x + 18)) + 8); ctx.lineTo(x - 6, y + 8); ctx.fill(); }
  ctx.restore();
  if (th.glowEdge) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.beginPath(); ctx.moveTo(X(i0), c.ys[i0] - 11); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(X(i), c.ys[i] - 11); ctx.strokeStyle = th.topHi; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(T * 3); ctx.lineWidth = 10; ctx.stroke(); ctx.beginPath(); ctx.moveTo(X(i0), c.ys[i0] + 10); for (let i = i0 + 1; i <= i1; i++) ctx.lineTo(X(i), c.ys[i] + 10); ctx.strokeStyle = th.lip; ctx.lineWidth = 6; ctx.globalAlpha = 0.5; ctx.stroke(); ctx.restore(); }
  if (th.flora === 'none' || th.flora === 'lights') { if (th.flora === 'lights') { ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const d of c.deco) { if (d.k !== 1 || d.x < vx0 || d.x > vx1) continue; const y = hf(c, d.x) - 1, on = Math.sin(T * 4 + d.x) > -0.3; ctx.globalAlpha = on ? 0.9 : 0.3; ctx.fillStyle = d.hue > 0.5 ? '#ff5ad8' : '#6ff6ff'; ctx.beginPath(); ctx.arc(d.x, y, 3.5, 0, TAU); ctx.fill(); } ctx.restore(); } return; }
  // blades & flowers
  ctx.fillStyle = th.topLo; ctx.beginPath();
  for (const d of c.deco) { if (d.k !== 0 || d.x < vx0 || d.x > vx1) continue; const y = hf(c, d.x) - 9, h = 12 * d.s, sw = Math.sin(T * 2.2 + d.x * 0.05) * 2.5; ctx.moveTo(d.x - 4, y); ctx.lineTo(d.x - 6 + sw, y - h); ctx.lineTo(d.x, y); ctx.moveTo(d.x, y); ctx.lineTo(d.x + 2 + sw, y - h * 1.3); ctx.lineTo(d.x + 5, y); }
  ctx.fill();
  ctx.fillStyle = th.topHi; ctx.beginPath();
  for (const d of c.deco) { if (d.k !== 0 || d.x < vx0 || d.x > vx1) continue; const y = hf(c, d.x) - 9, h = 9 * d.s, sw = Math.sin(T * 2.2 + d.x * 0.05) * 2.5; ctx.moveTo(d.x + 6, y); ctx.lineTo(d.x + 9 + sw, y - h); ctx.lineTo(d.x + 11, y); }
  ctx.fill();
  for (const d of c.deco) {
    if (d.k !== 1 || d.x < vx0 || d.x > vx1) continue; const y = hf(c, d.x) - 14 + Math.sin(T * 2 + d.x) * 1;
    if (th.flora === 'snow') { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(d.x, y + 8, 12 * d.s, 6 * d.s, 0, Math.PI, 0); ctx.fill(); ctx.fillStyle = '#9fd8ff'; ctx.beginPath(); ctx.moveTo(d.x + 8, y + 9); ctx.lineTo(d.x + 11, y - 4); ctx.lineTo(d.x + 14, y + 9); ctx.fill(); }
    else if (th.flora === 'rubble') { ctx.fillStyle = '#2a2230'; ctx.beginPath(); ctx.ellipse(d.x, y + 7, 9 * d.s, 5 * d.s, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#ff6a2a'; ctx.globalAlpha = 0.6 + 0.4 * Math.sin(T * 5 + d.x); ctx.beginPath(); ctx.arc(d.x + 2, y + 6, 2, 0, TAU); ctx.fill(); ctx.globalAlpha = 1; }
    else if (th.flora === 'flowers') { ctx.fillStyle = ['#ffffff', '#ffd1ee', '#fff27a', '#cfc0ff'][Math.floor(d.hue * 4)]; for (let k = 0; k < 5; k++) { ctx.beginPath(); ctx.arc(d.x + Math.cos(k * 1.256) * 4, y + Math.sin(k * 1.256) * 4, 3.2, 0, TAU); ctx.fill(); } ctx.fillStyle = '#ffb02e'; ctx.beginPath(); ctx.arc(d.x, y, 2.4, 0, TAU); ctx.fill(); }
    else { ctx.fillStyle = '#8a6a3a'; ctx.beginPath(); ctx.ellipse(d.x, y + 6, 8, 5, 0, 0, TAU); ctx.fill(); ctx.fillStyle = '#c99a5a'; ctx.beginPath(); ctx.ellipse(d.x - 2, y + 4, 4, 2.5, 0, 0, TAU); ctx.fill(); }
  }
}
function playerShadow() {
  let fy, ang = 0;
  if (P.ground) { fy = P.y; ang = P.theta; }
  else { const f = floorAt(P.x, P.y - 4, 6); if (!f) return; fy = f.y; ang = f.a || 0; }
  const k = Math.max(0, 1 - (fy - P.y) / 380); if (k <= 0) return;
  ctx.save(); ctx.translate(P.x, fy + 2); ctx.rotate(ang);
  ctx.fillStyle = `rgba(30,10,40,${0.28 * k})`; ctx.beginPath(); ctx.ellipse(0, 0, 30 * (0.6 + 0.4 * k), 7 * (0.6 + 0.4 * k), 0, 0, TAU); ctx.fill();
  ctx.restore();
}
function shadowAt(x, y, w, alpha = 0.3) {
  const f = floorAt(x, y - 2, 4, 24); if (!f) return;
  const d = f.y - y, k = Math.max(0, 1 - d / 400);
  ctx.fillStyle = `rgba(30,10,40,${alpha * k})`; ctx.beginPath(); ctx.ellipse(x, f.y + 2, w * (0.6 + 0.4 * k), 7 * (0.6 + 0.4 * k), 0, 0, TAU); ctx.fill();
}
function itemImg(t) { return t === 'v' ? IMG.i_vinyl : t === 'c' ? IMG.i_cassette : t === 't' ? IMG.i_cart : IMG.i_gold; }
const ISZ = { v: 44, c: 54, t: 46, g: 70 };
function drawItem(t, x, y, ph, glowA = 0.55) {
  const im = itemImg(t), s = ISZ[t], w = s, h = s * im.height / im.width;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = glowA * (t === 'g' ? 1.3 : 0.7);
  const gs = t === 'g' ? 120 : 70; ctx.drawImage(t === 'c' ? SPR.glowBlue : t === 't' ? SPR.glowPink : SPR.glow, x - gs / 2, y - gs / 2, gs, gs);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const flip = t === 'g' ? 1 : Math.cos(T * 2.2 + ph);
  const sx = Math.max(0.3, Math.abs(flip));
  ctx.save(); ctx.translate(x, y); ctx.scale(sx, 1);
  ctx.drawImage(flip < 0 ? SPR.back[t] : im, -w / 2, -h / 2, w, h);
  ctx.restore();
  if (t === 'g') { ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const a = T * 2 + i * 1.57; ctx.globalAlpha = 0.6; ctx.drawImage(SPR.mote, x + Math.cos(a) * 44 - 6, y + Math.sin(a) * 30 - 6, 12, 12); } ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
}
function drawEnemy(e) {
  // elites glow gold until their first stomp
  if (e.alive && e.elite && !e.eliteHit) {
    const cy = W2.CENTRED[e.type] ? e.y : e.y - 40, r = 62 + Math.sin(e.t * 6) * 6;
    const g = ctx.createRadialGradient(e.x, cy, 8, e.x, cy, r); g.addColorStop(0, 'rgba(255,212,71,.55)'); g.addColorStop(1, 'rgba(255,212,71,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(e.x, cy, r, 0, TAU); ctx.fill();
    drawEnemy0(e);
    ctx.fillStyle = '#ffd447'; ctx.strokeStyle = '#7a4a00'; ctx.lineWidth = 2; const sx = e.x, sy = cy - 70 + Math.sin(e.t * 4) * 4;
    ctx.beginPath(); for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr2 = i % 2 ? 6 : 13; ctx.lineTo(sx + Math.cos(a) * rr2, sy + Math.sin(a) * rr2); } ctx.closePath(); ctx.fill(); ctx.stroke();
    return;
  }
  drawEnemy0(e);
}
function drawEnemy0(e) {
  if (!e.alive) {
    if (e.dead === undefined || e.dead > 0.6) return;
    if (!e.flip) { // squash
      const im = EIMG(e.type);
      const w = im.width * 0.42; ctx.globalAlpha = 1 - e.dead / 0.6; drawImg(im, e.x, e.y, w * 1.25, im.height * 0.42 * 0.35 * (1 - e.dead), e.dir > 0); ctx.globalAlpha = 1;
    } else {
      const im = EIMG(e.type);
      drawImg(im, e.x + e.dead * 200 * (e.dir || 1), e.y - 40 - e.dead * 400 + e.dead * e.dead * 1400, im.width * 0.42, im.height * 0.42, e.dir > 0, Math.PI + e.dead * 6, 0.5, 0.5);
    }
    return;
  }
  if (Math.abs(e.x - cam.x - W / 2) > W) return;
  if (e.type === 'crt') {
    shadowAt(e.x, e.y, 34);
    const im = IMG.e_crt, w = im.width * 0.42, h = im.height * 0.42, b = Math.abs(Math.sin(e.t * 9)) * 5;
    drawImg(im, e.x, e.y - b, w * (1 + b * 0.01), h * (1 - b * 0.012), e.dir > 0, Math.sin(e.t * 9) * 0.04);
    if (Math.sin(e.t * 13) > 0.85) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; drawImg(SPR.e_crtW, e.x + rnd(-3, 3), e.y - b, w, h, e.dir > 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  } else if (e.type === 'pad') {
    shadowAt(e.x, e.y, 30);
    const im = IMG.e_pad, w = im.width * 0.44, h = im.height * 0.44;
    if (e.state === 'walk') drawImg(im, e.x, e.y - Math.abs(Math.sin(e.t * 12)) * 3, w, h, e.dir > 0, Math.sin(e.t * 12) * 0.05);
    else {
      const wob = e.state === 'shell' && e.st < 1.5 ? Math.sin(T * 40) * 0.12 : 0;
      drawImg(im, e.x, e.y + 4, w * 0.95, h * 0.7, e.dir > 0, wob + (e.state === 'slide' ? Math.sin(T * 30) * 0.08 : 0));
      if (e.state === 'slide') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.3; drawImg(SPR.e_padW, e.x - e.dir * 16, e.y + 4, w * 0.95, h * 0.7, e.dir > 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    }
  } else if (e.type === 'hop') {
    shadowAt(e.x, e.y, 30);
    const im = IMG.e_hop, w = im.width * 0.46, h = im.height * 0.46;
    const sq = e.ground ? 1 - Math.min(0.35, Math.max(0, 0.35 - e.cd)) * 0.6 : 1 + Math.min(0.18, Math.abs(e.vy) / 4000);
    drawImg(im, e.x, e.y, w / Math.sqrt(sq), h * sq, e.dir > 0, e.ground ? 0 : -e.dir * 0.15);
  } else if (e.type === 'bat') {
    shadowAt(e.x, e.y + 20, 26, 0.18);
    const im = IMG.e_floppy, w = im.width * 0.36, h = im.height * 0.36, flap = Math.sin(e.t * (e.mode === 'dive' ? 26 : 14));
    ctx.save(); ctx.translate(e.x, e.y); if (e.dir > 0) ctx.scale(-1, 1); ctx.rotate(e.mode === 'dive' ? -0.35 : 0); ctx.scale(1, 1 - flap * 0.13);
    ctx.drawImage(im, -w / 2, -h / 2, w, h); ctx.restore();
  } else { W2.drawEnemy(e); W3.drawEnemy(e); W1.drawEnemy(e); W4.drawEnemy(e); F7.drawEnemy(e); }
}
function drawBoss(B) {
  if (!B || (!B.alive && B.state !== 'dying') || B.state === 'wait') return;
  const im = IMG[B.img || 'e_boss'], s = B.img === 'e_king' ? 0.72 : 0.74, w = im.width * s, h = im.height * s;
  if (B.y > 0) shadowAt(B.x, Math.min(B.y, 600) - 1, 110, 0.4);
  const breath = Math.sin(B.t * 4) * 0.02, step = B.state === 'walk' ? Math.abs(Math.sin(B.t * 6)) * 8 : 0;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35 + 0.15 * Math.sin(T * 5);
  ctx.drawImage(SPR.glowPink, B.x - 220, B.y - 380, 440, 440); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const fl = B.flash > 0 && Math.floor(T * 24) % 2;
  const shake = B.state === 'dying' ? rnd(-6, 6) : 0;
  if (B.img === 'e_glitch') {
    B.glitchT = Math.max(0, (B.glitchT || 0) - 1 / 60); const o = 6 + B.glitchT * 50 + (Math.random() < 0.06 ? 18 : 0);
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.45;
    drawImg(SPR.glitchM, B.x - o, B.y - step, w, h, B.dir > 0); drawImg(SPR.glitchC, B.x + o, B.y - step, w, h, B.dir > 0);
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (B.glitchT > 0 || Math.random() < 0.08) {   // torn scanline slices
      const src = fl ? SPR.bossW.e_glitch : im, n = 7;
      ctx.save(); if (B.dir > 0) { ctx.translate(B.x * 2, 0); ctx.scale(-1, 1); }
      for (let i = 0; i < n; i++) { const sy = src.height * i / n, dx = rnd(-26, 26); ctx.drawImage(src, 0, sy, src.width, src.height / n, B.x - w / 2 + dx, B.y - step - h + h * i / n, w, h / n + 1); }
      ctx.restore(); return drawBossRest(B);
    }
  }
  drawImg(fl ? SPR.bossW[B.img || 'e_boss'] : im, B.x + shake, B.y - step, w * (1 - breath), h * (1 + breath), B.dir > 0, B.state === 'jump' ? -B.dir * 0.08 : 0);
  drawBossRest(B);
}
function drawBossRest(B) {
  if (B.state === 'shoot' && !B.fired) { ctx.globalCompositeOperation = 'lighter'; const r = 30 + B.t * 120; ctx.globalAlpha = 0.7; ctx.drawImage(SPR.glowBlue, B.x + B.dir * 40 - r, B.y - 200 - r, r * 2, r * 2); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  for (const sh of B.shots) {
    ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glowBlue, sh.x - 34, sh.y - 34, 68, 68); ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 3; ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + T * 9; ctx.moveTo(sh.x, sh.y); ctx.lineTo(sh.x + Math.cos(a) * rnd(10, 22), sh.y + Math.sin(a) * rnd(10, 22)); } ctx.stroke();
  }
  for (const wv of B.waves) {
    const a = 1 - wv.t / 1.6; ctx.fillStyle = `rgba(255,120,200,${0.8 * a})`;
    ctx.beginPath(); ctx.moveTo(wv.x - 26, 600); ctx.quadraticCurveTo(wv.x, 600 - 70 * a, wv.x + 26, 600); ctx.fill();
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(SPR.glowPink, wv.x - 40, 560, 80, 80); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
}
const RUN = ['r_runA', 'r_runB', 'r_runC', 'r_runD'], RUN_BOB = [0, 3, -2, -5]; // contact, down, passing, push-off (repeat = other leg)
function playerFrame() {
  if (P.pose && P.auto && !P.dead) return 'r_thumb';
  if (P.dead || (P.hurtT > 0 && !P.ground)) return 'r_hurt';
  if (P.ball || P.crouch) return 'r_ball';
  if (P.vine) return 'r_jump';
  if (P.rope) return Math.floor(P.anim) % 2 ? 'r_climbB' : 'r_climbA';
  if (P.inWater && !P.ground) return Math.floor(T * 4) % 2 ? 'r_jump' : 'r_run4';
  if (!P.ground && !P.loop) return P.vy < 120 ? 'r_jump' : 'r_run4';
  const sp = Math.abs(P.gs);
  if (sp < 12) return P.idleT >= 7 ? 'r_idleX' : P.idleT >= 3 && P.idleT < 4.4 ? 'r_idleG' : 'r_idle';
  return RUN[Math.floor(P.anim) % 4];
}
function drawRetroSprite(key, x, y, th, dir, spin, alpha = 1, sq = 1) {
  const im = IMG[key]; if (!im) return;
  const w = im.width * DS, h = im.height * DS;
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y);
  if (key === 'r_ball') {
    ctx.translate(0, -36); ctx.rotate(spin * dir); const k = 0.8, ax = (SPR.anc && SPR.anc[key]) || 0.5; ctx.drawImage(im, -w * k * ax, -h * k / 2, w * k, h * k);
  } else {
    ctx.rotate(th); if ((key === 'r_hurt' || key === 'r_climbA' || key === 'r_climbB') ? dir > 0 : dir < 0) ctx.scale(-1, 1);
    ctx.scale(1 / Math.sqrt(sq), sq);
    const ax = (SPR.anc && SPR.anc[key]) || 0.5; ctx.drawImage(im, -w * ax, -h, w, h);
  }
  ctx.restore();
}
// Retro is hidden inside a speaker cannon, and drawn upside down in a gravity-flip zone
function drawPlayer() {
  if (P.cannon && !P.dead) return;
  if (!P.flip) return drawPlayer0();
  ctx.save(); ctx.translate(0, P.y); ctx.scale(1, -1); ctx.translate(0, -P.y); drawPlayer0(); ctx.restore();
}
function drawPlayer0() {
  const key = playerFrame(); P.img = key;
  const spd = P.ground ? Math.abs(P.gs) : Math.abs(P.vx);
  P.spin += (P.ball ? (P.crouch ? 10 + P.charge * 20 : 14 + spd / 50) : 0) / 60;
  const spd0 = P.ground ? Math.abs(P.gs) : 0;
  const tgt = P.vine ? -P.vine.v.a : P.inWater && !P.ground ? clamp(P.vx / 900, -0.3, 0.3) : P.loop ? P.theta : P.ground && (Math.abs(P.theta) > 0.35 || spd0 > 520) ? P.theta : P.ground ? P.theta * 0.35 : 0;
  P.dth = P.loop || P.vine ? tgt : lerp(P.dth || 0, tgt, 0.22);
  const th = P.dth;
  P.drawTh = th;
  if (!P.dead && !P.loop) playerShadow();
  // afterimages
  trail = trail.filter(t => T - t.t0 < 0.15);
  for (const t of trail) drawRetroSprite(t.img, t.x, t.y, t.th, t.dir, t.spin, 0.22 * (1 - (T - t.t0) / 0.15), 1);
  if (P.inv > 0 && !P.dead && !P.pose && Math.floor(T * 22) % 2) return;
  // auras
  if (P.groove || P.star > 0) {
    ctx.globalCompositeOperation = 'lighter';
    const r = 90 + Math.sin(T * 8) * 8;
    ctx.globalAlpha = 0.55; ctx.drawImage(P.star > 0 ? SPR.glowBlue : SPR.glowPink, P.x - r, P.y - 46 - r, r * 2, r * 2);
    if (P.star > 0) { for (let i = 0; i < 5; i++) { const a = T * 6 + i * 1.256; ctx.globalAlpha = 0.9; ctx.fillStyle = `hsl(${(T * 300 + i * 72) % 360},100%,70%)`; ctx.beginPath(); ctx.arc(P.x + Math.cos(a) * 46, P.y - 46 + Math.sin(a) * 56, 5, 0, TAU); ctx.fill(); } }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  }
  if (P.dead) {
    const dt0 = P.deadT || 0, frozen = dt0 < 0.55;
    const shx = frozen ? Math.sin(T * 70) * 5 * (1 - dt0 / 0.55) : 0, tilt = frozen ? 0 : Math.sin((dt0 - 0.55) * 7) * 0.16;
    drawRetroSprite('r_hurt', P.x + shx, P.y, tilt, P.dir, 0);
    // dizzy stars circling his head
    for (let i = 0; i < 3; i++) {
      const a = T * 5 + i * TAU / 3, x = P.x + shx + Math.cos(a) * 42, y = P.y - 168 + Math.sin(a) * 12, front = Math.sin(a) > 0;
      ctx.globalAlpha = front ? 1 : 0.6; starShape(x, y, front ? 15 : 11, "#ffe14a"); ctx.globalAlpha = 1;
    }
    return;
  }
  const ri = RUN.indexOf(key), py = P.y + (ri >= 0 ? RUN_BOB[ri] : 0);
  const breathe = key.startsWith('r_idle') ? 1 + Math.sin(T * 3.2) * 0.012 : 1;
  drawRetroSprite(key, P.x, py, th, P.dir, P.spin, 1, P.sq * breathe);
  if (P.star > 0) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.25 + 0.15 * Math.sin(T * 20); drawRetroSprite(key, P.x, py, th, P.dir, P.spin, 1, P.sq); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (P.ball && (spd > 300 || P.crouch)) {
    ctx.strokeStyle = 'rgba(255,240,220,.5)'; ctx.lineWidth = 4;
    for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(P.x, P.y - 36, 46 + i * 3, P.spin * 3 * P.dir + i * 2.1, P.spin * 3 * P.dir + i * 2.1 + 1.2); ctx.stroke(); }
  }
}
function drawSpring(s) {
  const c = s.t > 0 ? Math.sin(s.t / 0.35 * Math.PI) : 0, y = s.y, ext = c * 26, red = s.power > 1300;
  ctx.fillStyle = '#3a3550'; rr(ctx, s.x - 28, y - 10, 56, 10, 3); ctx.fill();
  ctx.strokeStyle = '#c8cbe0'; ctx.lineWidth = 4; ctx.beginPath();
  const top = y - 30 - ext; for (let i = 0; i <= 4; i++) { const yy = y - 10 + (top + 10 - (y - 10)) * i / 4; ctx.lineTo(s.x + (i % 2 ? 16 : -16), yy); } ctx.stroke();
  const gr = ctx.createLinearGradient(0, top - 12, 0, top + 2); gr.addColorStop(0, red ? '#ff8a8a' : '#fff38a'); gr.addColorStop(1, red ? '#d0182e' : '#e8a20e');
  ctx.fillStyle = gr; rr(ctx, s.x - 30, top - 12, 60, 14, 5); ctx.fill(); ctx.strokeStyle = 'rgba(40,10,20,.6)'; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(s.x - 22, top - 9, 30, 3);
}
function drawPad(d) {
  ctx.save(); ctx.translate(d.x, d.y); ctx.fillStyle = '#2b2440'; rr(ctx, -48, -9, 96, 14, 6); ctx.fill();
  for (let i = 0; i < 3; i++) {
    const a = 0.35 + 0.65 * Math.max(0, Math.sin(T * 10 - i * 1.2));
    ctx.fillStyle = `rgba(120,240,255,${a})`; ctx.beginPath(); const x = (-20 + i * 18) * d.dir;
    ctx.moveTo(x, -7); ctx.lineTo(x + 12 * d.dir, -2); ctx.lineTo(x, 3); ctx.lineTo(x + 5 * d.dir, -2); ctx.fill();
  }
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.4; ctx.drawImage(SPR.glowBlue, -50, -40, 100, 70); ctx.restore();
}
function drawCP(c) {
  const y = c.y; ctx.fillStyle = '#4a4466'; ctx.fillRect(c.x - 4, y - 120, 8, 120);
  ctx.fillStyle = '#2b2440'; rr(ctx, c.x - 16, y - 12, 32, 12, 4); ctx.fill();
  if (c.on) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6 + 0.2 * Math.sin(T * 6); ctx.drawImage(SPR.glowBlue, c.x - 60, y - 190, 120, 120); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  if (c.placed) { const im = IMG.i_cassette, w = 58, h = w * im.height / im.width; ctx.drawImage(im, c.x - w / 2, y - 130 - h / 2 + Math.sin(T * 4) * 3, w, h); return; }
  drawImg(c.on ? IMG.i_vinyl : SPR.vinylDark, c.x, y - 130, 50, 50, false, c.on ? T * 8 : 0, 0.5, 0.5);
}
function drawGoal(g) {
  const y = g.y + (g.drop || 0), x = g.x;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5;
  ctx.drawImage(SPR.glow, x - 160, y - 400, 320, 320); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const gr = ctx.createLinearGradient(x - 6, 0, x + 6, 0); gr.addColorStop(0, '#ffe680'); gr.addColorStop(1, '#c47d0a');
  ctx.fillStyle = gr; ctx.fillRect(x - 6, y - 230, 12, 230);
  ctx.fillStyle = '#7a4a10'; rr(ctx, x - 26, y - 18, 52, 18, 6); ctx.fill();
  // roulette card
  let cy = y - 290, cw = 96, chh = 118;
  if (g.hit) { const k = Math.min(1, (T - (g.hitT ?? (g.hitT = T))) * 0.6); cy -= k * k * 600; }
  const flip = g.hit ? 1 : Math.abs(Math.cos(((g.ph || 0) % 1) * Math.PI));
  ctx.save(); ctx.translate(x, cy); ctx.scale(Math.max(0.1, flip), 1);
  ctx.fillStyle = '#fff'; rr(ctx, -cw / 2, -chh / 2, cw, chh, 12); ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#1b0b2e'; ctx.stroke();
  ctx.fillStyle = '#ffd447'; rr(ctx, -cw / 2 + 7, -chh / 2 + 7, cw - 14, chh - 14, 8); ctx.fill();
  const k = g.hit ? g.card : Math.floor(g.ph || 0) % 3, im = [IMG.i_vinyl, IMG.i_cassette, IMG.i_cart][k];
  const s = 64 / Math.max(im.width, im.height); ctx.drawImage(im, -im.width * s / 2, -im.height * s / 2, im.width * s, im.height * s);
  ctx.restore();
}
function drawMover(m) {
  if (m.skin === 'windup' || m.skin === 'popper' || m.skin === 'hand') return W7.drawMover(m);
  if (m.skin && m.skin !== 'rock') return W4.drawMover(m);
  if (m.skin) return W3.drawRock(m);
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.35; ctx.drawImage(SPR.glowBlue, m.x - 10, m.y + 10, m.w + 20, 70); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  const im = IMG.i_cassette, h = m.w * im.height / im.width;
  ctx.drawImage(im, m.x, m.y - 8, m.w, h);
}
function drawParticles() {
  for (const p of parts) {
    const k = p.t / p.life;
    if (p.k === 'dust') { ctx.fillStyle = p.col + (0.55 * (1 - k)) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (0.6 + k), 0, TAU); ctx.fill(); }
    else if (p.k === 'spark') { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1 - k; ctx.fillStyle = p.col; const s = p.s * (1 - k * 0.5); ctx.beginPath(); ctx.moveTo(p.x, p.y - s); ctx.lineTo(p.x + s * 0.3, p.y); ctx.lineTo(p.x, p.y + s); ctx.lineTo(p.x - s * 0.3, p.y); ctx.fill(); ctx.beginPath(); ctx.moveTo(p.x - s, p.y); ctx.lineTo(p.x, p.y + s * 0.3); ctx.lineTo(p.x + s, p.y); ctx.lineTo(p.x, p.y - s * 0.3); ctx.fill(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
    else if (p.k === 'plank') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s * 0.14, p.s, p.s * 0.28); ctx.strokeStyle = '#3d2210'; ctx.lineWidth = 1.5; ctx.strokeRect(-p.s / 2, -p.s * 0.14, p.s, p.s * 0.28); ctx.restore(); }
    else if (p.k === 'debris') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.col; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); ctx.strokeStyle = '#5c1d0c'; ctx.lineWidth = 1.5; ctx.strokeRect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); ctx.restore(); }
    else if (p.k === 'note') { ctx.globalAlpha = 1 - k; txt('♪', p.x + Math.sin(p.t * 8) * 8, p.y, p.s, { align: 'center', fill: '#fff', lw: 4 }); ctx.globalAlpha = 1; }
    else if (p.k === 'bubble') { ctx.strokeStyle = p.col + (0.8 * (1 - k)) + ')'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.t * 9) * 3, p.y, p.s, 0, TAU); ctx.stroke(); }
    else if (p.k === 'streak') { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = p.col; ctx.globalAlpha = 0.6 * (1 - k); ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - sgn(p.vx) * p.s, p.y); ctx.stroke(); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
  }
}
function updateParticles(dt) {
  for (const p of parts) { p.t += dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.k === 'dust') { p.vx *= 0.92; p.vy *= 0.92; } }
  parts = parts.filter(p => p.t < p.life);
  for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1);
}
function drawLava() {
  const y0 = L.lava, x0 = cam.x - 20, x1 = cam.x + W + 20, bottom = cam.y + H + 40;
  if (y0 > bottom) return;
  ctx.save(); ctx.globalCompositeOperation = 'lighter'; const gl = ctx.createLinearGradient(0, y0 - 140, 0, y0); gl.addColorStop(0, L.swamp ? 'rgba(80,255,120,0)' : 'rgba(255,80,20,0)'); gl.addColorStop(1, L.swamp ? 'rgba(90,200,110,.3)' : 'rgba(255,110,30,.45)'); ctx.fillStyle = gl; ctx.fillRect(x0, y0 - 140, x1 - x0, 140); ctx.restore();
  ctx.beginPath(); ctx.moveTo(x0, bottom);
  for (let x = x0 - (x0 % 16); x <= x1 + 16; x += 16) ctx.lineTo(x, y0 + Math.sin(x * 0.02 + T * 2.4) * 6 + Math.sin(x * 0.053 - T * 1.7) * 4);
  ctx.lineTo(x1 + 16, bottom); ctx.closePath();
  const sw = L.swamp, g = ctx.createLinearGradient(0, y0 - 8, 0, y0 + 120);
  if (sw) { g.addColorStop(0, '#b8f07a'); g.addColorStop(0.12, '#3e8a4a'); g.addColorStop(0.5, '#1d4a3a'); g.addColorStop(1, '#0a1a14'); }
  else { g.addColorStop(0, '#fff07a'); g.addColorStop(0.12, '#ff8a1e'); g.addColorStop(0.5, '#d8261a'); g.addColorStop(1, '#5a0a10'); }
  ctx.fillStyle = g; ctx.fill();
  ctx.save(); ctx.clip(); ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,220,120,.35)';
  for (let k = 0; k < 14; k++) { const x = x0 + ((k * 211 + T * 40 * (k % 3 + 1)) % (x1 - x0 + 200)) - 100, y = y0 + 18 + (k % 4) * 22; ctx.beginPath(); ctx.ellipse(x, y, 40 + (k % 3) * 20, 5, 0, 0, TAU); ctx.fill(); }
  ctx.restore();
}
const FLAKES = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random(), z: rnd(0.4, 1.5), ph: rnd(0, 6) }));
function drawWeather() {
  const w = L.theme.weather;
  if (w === 'snow') {
    ctx.fillStyle = '#ffffff';
    for (const f of FLAKES) {
      const x = ((f.x * W * 1.2 - cam.x * f.z * 0.5 + Math.sin(T * 0.8 + f.ph) * 30) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1;
      const y = ((f.y * H + T * 60 * f.z - cam.y * f.z * 0.4) % H + H) % H;
      ctx.globalAlpha = 0.45 + 0.4 * (f.z / 1.5); ctx.beginPath(); ctx.arc(x, y, 1.5 + f.z * 2.2, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1;
  } else if (w === 'embers') {
    ctx.globalCompositeOperation = 'lighter';
    for (const f of FLAKES) {
      if (f.z < 0.8) continue;
      const x = ((f.x * W * 1.2 - cam.x * f.z * 0.5 + Math.sin(T * 1.6 + f.ph) * 24) % (W * 1.2) + W * 1.2) % (W * 1.2) - W * 0.1;
      const y = H - ((f.y * H + T * 70 * f.z + cam.y * 0.2) % H + H) % H;
      ctx.globalAlpha = 0.5 + 0.4 * Math.sin(T * 5 + f.ph); ctx.fillStyle = f.ph > 3 ? '#ffb347' : '#ff5a2a'; ctx.beginPath(); ctx.arc(x, y, 1.5 + f.z * 1.5, 0, TAU); ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  } else drawMotes(cam.x, cam.y);
}
function drawForeground() {
  const th = L.theme, base = L.camBottom - H;
  const oy = (base - cam.y) * 1.3;
  ctx.save(); ctx.globalAlpha = 0.92;
  const ox = cam.x * 1.35, sp = 1100;
  for (let k = Math.floor(ox / sp) - 1; k <= Math.floor((ox + W) / sp) + 1; k++) {
    const x = k * sp - ox + ((k * 397) % 300), y = H + 30 + oy;
    const r = 120 + ((k * 131) % 60);
    for (const [dx, dy, rr2] of [[0, 0, 1], [-r * 0.7, 20, 0.7], [r * 0.7, 25, 0.75]]) {
      const R = r * rr2, gr = ctx.createRadialGradient(x + dx, y + dy, R * 0.55, x + dx, y + dy, R);
      gr.addColorStop(0, th.fg); gr.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gr; ctx.beginPath(); ctx.arc(x + dx, y + dy, R, 0, TAU); ctx.fill();
    }
  }
  ctx.restore();
}
function renderWorld() {
  drawBackground();
  const sx = Math.round((-cam.x + (cam.shake ? rnd(-cam.shake, cam.shake) : 0)) * SC) / SC, sy = Math.round((-cam.y + (cam.shake ? rnd(-cam.shake, cam.shake) : 0)) * SC) / SC;
  ctx.save(); ctx.translate(sx, sy);
  const vx0 = cam.x - 400, vx1 = cam.x + W + 400;
  for (const d of L.decor) if (d.x > vx0 && d.x < vx1) drawDecorFast(d);
  for (const lp of L.loops) if (lp.cx > vx0 - 300 && lp.cx < vx1 + 300) drawLoop(lp);
  // platform shadows + platforms
  for (const p of L.plats) if (!p.skin && p.x + p.w > vx0 && p.x < vx1) { ctx.fillStyle = 'rgba(40,10,60,.22)'; rr(ctx, p.x + 14, p.y + 14, p.w, Math.min(p.h, 80), 10); ctx.fill(); }
  for (const p of L.plats) if (!p.skin && p.x + p.w > vx0 && p.x < vx1) ctx.drawImage(p.art, p.x, p.y, p.w, p.h);
  W2.drawBack();
  W3.drawBack();
  W1.drawBack();
  W4.drawBack();
  W7.drawBack();
  for (const c of L.chunks) drawChunk(c);
  W4.drawGround();
  W7.drawGround();
  if (L.lava) drawLava();
  for (const c of L.cps) if (c.x > vx0 && c.x < vx1) drawCP(c);
  if (L.goal) drawGoal(L.goal);
  for (const s of L.springs) if (s.x > vx0 && s.x < vx1) drawSpring(s);
  for (const d of L.pads) if (d.x > vx0 && d.x < vx1) drawPad(d);
  for (const m of L.movers) if (m.x + m.w > vx0 && m.x < vx1) drawMover(m);
  // blocks
  for (const r of L.rects) {
    if (!r.alive || r.x + 64 < vx0 || r.x > vx1) continue;
    const by = r.y - Math.sin(r.bump * Math.PI) * 14;
    ctx.fillStyle = 'rgba(40,10,60,.2)'; rr(ctx, r.x + 8, r.y + 8, 64, 64, 8); ctx.fill();
    ctx.drawImage(ART[r.type], r.x, by, 64, 64);
    if (r.type === 'box') {
      const pulse = 0.75 + 0.25 * Math.sin(T * 5 + r.x);
      ctx.save(); ctx.translate(r.x + 34, by + 32); ctx.beginPath(); ctx.moveTo(-10, -14); ctx.lineTo(15, 0); ctx.lineTo(-10, 14); ctx.closePath();
      ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = '#7a0f3f'; ctx.stroke(); ctx.shadowColor = '#fff'; ctx.shadowBlur = 10 * pulse; ctx.fillStyle = `rgba(255,255,255,${pulse})`; ctx.fill(); ctx.restore();
      ctx.save(); rr(ctx, r.x + 2, by + 2, 60, 60, 8); ctx.clip(); const sh = ((T * 0.8 + r.x * 0.001) % 2.2) * 120 - 60;
      ctx.globalCompositeOperation = 'lighter'; ctx.fillStyle = 'rgba(255,255,255,.35)'; ctx.beginPath(); ctx.moveTo(r.x + sh, by); ctx.lineTo(r.x + sh + 16, by); ctx.lineTo(r.x + sh - 14, by + 64); ctx.lineTo(r.x + sh - 30, by + 64); ctx.fill(); ctx.restore();
    }
  }
  for (const it of L.items) if (!it.got && it.x > vx0 && it.x < vx1) drawItem(it.t, it.x, it.y + Math.sin(T * 3 + it.ph) * 4, it.ph);
  for (const d of drops) { if (d.t > d.life - 1.2 && Math.floor(T * 16) % 2) continue; drawItem('v', d.x, d.y - 18, d.t * 4, 0.4); }
  for (const p of popItems) drawItem(p.k, p.x, p.y, p.t * 30);
  for (const pw of powers) {
    const im = pw.k === 'mix' ? IMG.i_mixtape : IMG.i_glasses, w = 64, h = w * im.height / im.width;
    ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.6; ctx.drawImage(pw.k === 'mix' ? SPR.glowPink : SPR.glowBlue, pw.x - 60, pw.y - h / 2 - 60, 120, 120); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    if (pw.emerge > 0) { ctx.save(); ctx.beginPath(); ctx.rect(pw.x - 50, pw.by - 120, 100, 120); ctx.clip(); }
    ctx.drawImage(im, pw.x - w / 2, pw.y - h - 2 + Math.sin(T * 6) * 2, w, h);
    if (pw.emerge > 0) ctx.restore();
  }
  for (const e of L.enemies) drawEnemy(e);
  drawBoss(L.boss);
  for (const s of shots) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glowPink, s.x - 30, s.y - 30, 60, 60); ctx.globalCompositeOperation = 'source-over'; drawImg(IMG.i_vinyl, s.x, s.y, 30, 30, false, s.rot, 0.5, 0.5); }
  drawPlayer();
  if (P.shield && !P.dead) { const cy = P.y - 58, r = 74 + Math.sin(T * 5) * 3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.5; ctx.drawImage(SPR.glowBlue, P.x - r * 1.3, cy - r * 1.3, r * 2.6, r * 2.6); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    ctx.strokeStyle = 'rgba(160,240,255,.85)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(P.x, cy, r, 0, TAU); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,.7)'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(P.x, cy, r - 8, -2.4, -1.7); ctx.stroke(); ctx.restore(); }
  if (P.tapeT > 0.08) { const cy = P.y - 150; ctx.lineWidth = 7; ctx.strokeStyle = 'rgba(20,8,34,.6)'; ctx.beginPath(); ctx.arc(P.x, cy, 20, 0, TAU); ctx.stroke(); ctx.strokeStyle = '#ff9fd0'; ctx.beginPath(); ctx.arc(P.x, cy, 20, -Math.PI / 2, -Math.PI / 2 + TAU * P.tapeT); ctx.stroke(); }
  W2.drawFront();
  W3.drawFront();
  W1.drawFront();
  W4.drawFront();
  W7.drawFront(); F7.drawShots(); MG.levelDraw();
  drawParticles();
  W3.drawDark();
  for (const p of pops) { ctx.globalAlpha = 1 - p.t; txt(p.txt, p.x, p.y - p.t * 60, 24, { align: 'center', fill: p.col, lw: 5 }); ctx.globalAlpha = 1; }
  ctx.restore();
  drawForeground();
  drawWeather();
  ctx.fillStyle = L.theme.grade; ctx.fillRect(0, 0, W, H);
  vignette();
}

// ---------------- HUD ----------------
function panel(x, y, w, h) { ctx.fillStyle = 'rgba(25,8,45,.42)'; rr(ctx, x, y, w, h, 16); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,.22)'; ctx.lineWidth = 2; ctx.stroke(); }
function drawHUD() {
  const m = 16;
  panel(m, m, 250, 98);
  const vs = 44, vf = Math.cos(T * 3);
  ctx.save(); ctx.translate(m + 36, m + 34); ctx.scale(Math.max(0.15, Math.abs(vf)), 1); ctx.drawImage(IMG.i_vinyl, -vs / 2, -vs / 2, vs, vs); ctx.restore();
  txt('× ' + String(game.vinyl).padStart(3, '0'), m + 66, m + 48, 34, { fill: game.vinyl === 0 && Math.floor(T * 3) % 2 ? '#ff8a8a' : '#fff', lw: 7 });
  for (let i = 0; i < 3; i++) {
    const got = Object.keys(game.golds).filter(k => k.startsWith(L.id + ':')).length > i;
    ctx.globalAlpha = got ? 1 : 0.25; ctx.drawImage(IMG.i_gold, m + 170 + i * 26, m + 14, 24, 24 * IMG.i_gold.height / IMG.i_gold.width); ctx.globalAlpha = 1;
  }
  txt(String(game.score).padStart(7, '0'), m + 18, m + 86, 24, { fill: '#ffe27a', lw: 5 });
  if (save.own && save.own.radar && !P.dead) {
    let d = 1e9; for (const it of L.items) if (it.t === 'g' && !it.got) d = Math.min(d, Math.hypot(it.x - P.x, it.y - (P.y - 50)));
    if (d < 2600) {
      const iv = 0.12 + (d / 2600) * 1.1;
      const now = T; if (!L.radarAt || now - L.radarAt > iv) { L.radarAt = now; if (state === 'play') Sound.fx('ping'); }
      const k = Math.min(1, (now - L.radarAt) / iv), cx = m + 222, cy = m + 74;
      ctx.strokeStyle = `rgba(255,212,71,${1 - k})`; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(cx, cy, 6 + k * 16, 0, TAU); ctx.stroke();
      ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.arc(cx, cy, 5, 0, TAU); ctx.fill();
    }
  }
  // right side
  panel(W - m - 210, m, 210, 98);
  ctx.drawImage(SPR.head, W - m - 200, m + 6, 52, 52);
  txt('× ' + Math.max(0, game.lives), W - m - 142, m + 48, 32, { lw: 7 });
  const tl = Math.ceil(game.time);
  txt('TIME ' + tl, W - m - 196, m + 86, 24, { fill: tl < 60 && Math.floor(T * 4) % 2 ? '#ff6a6a' : '#9ff3ff', lw: 5 });
  // turbo meter (bottom-left)
  const bx = m, by = H - m - 46;
  panel(bx, by, 236, 46);
  for (let i = 0; i < 6; i++) {
    const on = P.turbo * 6 > i + 0.5, x = bx + 14 + i * 28;
    ctx.fillStyle = on ? (P.turbo >= 1 ? `hsl(${(T * 400 + i * 40) % 360},100%,65%)` : '#ffd447') : 'rgba(255,255,255,.2)';
    ctx.beginPath(); ctx.moveTo(x, by + 12); ctx.lineTo(x + 14, by + 23); ctx.lineTo(x, by + 34); ctx.lineTo(x + 6, by + 23); ctx.fill();
  }
  txt('T', bx + 196, by + 35, 28, { fill: P.turbo >= 1 ? '#fff' : 'rgba(255,255,255,.35)', lw: 5 });
  if (P.groove) { ctx.drawImage(IMG.i_mixtape, bx + 250, by - 2, 56, 56 * IMG.i_mixtape.height / IMG.i_mixtape.width); }
  if (P.star > 0) { ctx.globalAlpha = P.star < 2 && Math.floor(T * 8) % 2 ? 0.3 : 1; ctx.drawImage(IMG.i_glasses, bx + 310, by + 6, 60, 60 * IMG.i_glasses.height / IMG.i_glasses.width); ctx.globalAlpha = 1; }
  if (L.boss && L.boss.alive && L.boss.state !== 'wait') {
    const B = L.boss, w = Math.min(420, W * 0.4), x = W / 2 - w / 2, y = m + 6;
    panel(x - 10, y - 4, w + 20, 52); txt(B.name || 'GLITCH KING', W / 2, y + 22, 20, { align: 'center', lw: 4, fill: '#ffb0d0' });
    ctx.fillStyle = 'rgba(255,255,255,.15)'; rr(ctx, x, y + 30, w, 12, 6); ctx.fill();
    ctx.fillStyle = '#ff3d6e'; rr(ctx, x, y + 30, w * Math.max(0, B.hp) / (B.hpMax || 6), 12, 6); ctx.fill();
  }
}

// ---------------- title & menus ----------------
let logoC = null;
function buildLogo() {
  const c = mk(1400, 560), g = c.getContext('2d');
  g.textAlign = 'center'; g.lineJoin = 'round';
  g.font = `64px ${FONT}`;
  const t1 = 'THE ADVENTURES OF';
  g.lineWidth = 16; g.strokeStyle = '#1b0b2e'; g.strokeText(t1, 700, 110);
  const g1 = g.createLinearGradient(0, 60, 0, 112); g1.addColorStop(0, '#ffffff'); g1.addColorStop(1, '#a8e6ff'); g.fillStyle = g1; g.fillText(t1, 700, 110);
  g.font = `300px ${FONT}`;
  const word = 'RETRO', wW = g.measureText(word).width, oW = g.measureText('O').width;
  const x0 = 700 - wW / 2, base = 400;
  g.textAlign = 'left';
  const part1 = 'RETR';
  for (let i = 22; i >= 1; i--) { g.fillStyle = i > 18 ? '#1b0b2e' : `rgb(${110 - i * 3},${12},${40 + i})`; g.fillText(part1, x0 + i * 0.7, base + i); }
  g.lineWidth = 26; g.strokeStyle = '#1b0b2e'; g.strokeText(part1, x0, base);
  const gr = g.createLinearGradient(0, base - 220, 0, base); gr.addColorStop(0, '#fff7a0'); gr.addColorStop(0.35, '#ffcc2e'); gr.addColorStop(0.65, '#ff6a2a'); gr.addColorStop(1, '#e0153a');
  g.fillStyle = gr; g.fillText(part1, x0, base);
  g.save(); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(0, base - 230, 1400, 95); g.restore();
  g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.65)'; g.strokeText(part1, x0, base - 4);
  // ribbon
  const ry = 470; g.fillStyle = '#1b0b2e'; g.beginPath(); g.moveTo(360, ry - 40); g.lineTo(1040, ry - 40); g.lineTo(1080, ry + 2); g.lineTo(1040, ry + 44); g.lineTo(360, ry + 44); g.lineTo(320, ry + 2); g.closePath(); g.fill();
  const rg = g.createLinearGradient(0, ry - 32, 0, ry + 36); rg.addColorStop(0, '#ff5a8a'); rg.addColorStop(1, '#c4164e');
  g.fillStyle = rg; g.beginPath(); g.moveTo(370, ry - 30); g.lineTo(1030, ry - 30); g.lineTo(1062, ry + 2); g.lineTo(1030, ry + 34); g.lineTo(370, ry + 34); g.lineTo(338, ry + 2); g.closePath(); g.fill();
  g.font = `52px ${FONT}`; g.textAlign = 'center'; g.fillStyle = '#fff'; g.lineWidth = 10; g.strokeStyle = '#5a0a24'; g.strokeText('SAVE NOSTALGIA', 700, ry + 20); g.fillText('SAVE NOSTALGIA', 700, ry + 20);
  logoC = { c, ox: x0 + g.measureText ? x0 : x0, oX: x0 + (wW - oW) + oW / 2, oY: base - 105, oR: oW * 0.52 };
  g.font = `300px ${FONT}`; logoC.oX = x0 + g.measureText('RETR').width + oW / 2 + 6;
}
function drawLogo(cx, cy, w) {
  const s = w / 1400; ctx.save(); ctx.translate(cx - w / 2, cy - 280 * s + Math.sin(T * 1.6) * 6);
  ctx.scale(s, s);
  ctx.drawImage(logoC.c, 0, 0);
  // vinyl "O"
  const r = logoC.oR;
  ctx.save(); ctx.translate(logoC.oX + 12, logoC.oY + 18); ctx.fillStyle = '#1b0b2e'; ctx.beginPath(); ctx.arc(0, 0, r + 18, 0, TAU); ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(logoC.oX, logoC.oY); ctx.fillStyle = '#1b0b2e'; ctx.beginPath(); ctx.arc(0, 0, r + 14, 0, TAU); ctx.fill();
  ctx.rotate(T * 2.2); ctx.drawImage(IMG.i_vinyl, -r - 4, -r - 4, r * 2 + 8, r * 2 + 8);
  ctx.rotate(-T * 2.2); ctx.globalCompositeOperation = 'lighter'; const sh = ctx.createLinearGradient(-r, -r, r, r); sh.addColorStop(0.35, 'rgba(255,255,255,0)'); sh.addColorStop(0.5, 'rgba(255,255,255,.35)'); sh.addColorStop(0.65, 'rgba(255,255,255,0)'); ctx.fillStyle = sh; ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.fill();
  ctx.restore();
  // shine sweep
  ctx.restore();
}
const TITLE_ITEMS = [{ t: 'c', x: 0.12, y: 0.2, z: 1.1 }, { t: 'v', x: 0.88, y: 0.12, z: 0.8 }, { t: 't', x: 0.55, y: 0.08, z: 0.9 }, { t: 'v', x: 0.06, y: 0.75, z: 1.3 }, { t: 'g', x: 0.47, y: 0.86, z: 1 }, { t: 'c', x: 0.62, y: 0.62, z: 0.7 }];
function coverImg(im, zoom, px, py) {
  const s = Math.max(W / im.width, H / im.height) * zoom, w = im.width * s, h = im.height * s;
  ctx.drawImage(im, (W - w) / 2 + px, (H - h) / 2 + py, w, h);
}
function drawTitle() {
  coverImg(IMG.title_bg, 1.08 + Math.sin(T * 0.07) * 0.03, Math.sin(T * 0.05) * 20, Math.cos(T * 0.06) * 10);
  godRays(W * 0.5, H * 0.36, 'rgba(255,230,170,', 0.06);
  const gr = ctx.createLinearGradient(0, 0, W * 0.65, 0); gr.addColorStop(0, 'rgba(20,6,40,.55)'); gr.addColorStop(1, 'rgba(20,6,40,0)'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
  drawMotes(T * 30, 0);
  for (const it of TITLE_ITEMS) drawItem(it.t, it.x * W + Math.sin(T * 0.6 + it.x * 9) * 18, it.y * H + Math.sin(T * 1.1 + it.y * 7) * 14, it.x * 10, 0.8);
  // hero
  const hero = IMG.retro_hero, hh = Math.min(H * 0.9, W * 0.62), hw = hero.width * hh / hero.height, hx = W * 0.77, hy = H + 10;
  ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55; ctx.drawImage(SPR.glow, hx - hh * 0.55, hy - hh * 0.95, hh * 1.1, hh * 1.1); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = 'rgba(20,6,40,.4)'; ctx.beginPath(); ctx.ellipse(hx, hy - 16, hw * 0.45, 22, 0, 0, TAU); ctx.fill();
  const br = Math.sin(T * 2.2) * 0.012;
  ctx.drawImage(hero, hx - hw / 2 * (1 - br), hy - hh * (1 + br), hw * (1 - br), hh * (1 + br));
  const lw = Math.min(W * 0.6, 820);
  if (menuMode === 'stages') { ctx.fillStyle = 'rgba(14,4,30,.6)'; ctx.fillRect(0, 0, W, H); }
  if (menuMode === 'stages') drawLogo(W * 0.5, H * 0.14, lw * 0.5); else drawLogo(W * 0.36, H * 0.37, lw);
  if (menuMode === 'press') {
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(T * 4);
    txt(isTouch ? 'TAP TO START' : 'PRESS ENTER', W * 0.36, H * 0.8, 40, { align: 'center', fill: '#fff', lw: 9 });
    ctx.globalAlpha = 1;
  } else if (menuMode === 'stages') {
    drawStageGrid();
  } else {
    const opts = menuOpts(), y0 = menuY0(opts.length), top = menuTop(opts.length);
    opts.forEach((o, i) => {
      if (i < top || i >= top + MENU_ROWS) return;
      const y = y0 + (i - top) * menuGap(opts.length), sel = i === menuSel;
      if (sel) { ctx.fillStyle = 'rgba(255,61,110,.85)'; rr(ctx, W * 0.36 - 210, y - 34, 420, 44, 22); ctx.fill(); }
      if (menuMode === 'stages') { ctx.fillStyle = 'rgba(20,6,40,.0)'; }
      txt(o.label, W * 0.36, y, opts.length > 3 ? (sel ? 28 : 25) : (sel ? 34 : 30), { align: 'center', fill: o.dis ? 'rgba(255,255,255,.35)' : '#fff', lw: 7 });
    });
    if (opts.length > MENU_ROWS) {
      const g = menuGap(opts.length), tri = (yy, up) => { ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.beginPath(); ctx.moveTo(W * 0.36 - 14, yy); ctx.lineTo(W * 0.36 + 14, yy); ctx.lineTo(W * 0.36, yy + (up ? -14 : 14)); ctx.fill(); };
      if (top > 0) tri(y0 - 42, true);
      if (top + MENU_ROWS < opts.length) tri(y0 + (MENU_ROWS - 1) * g + 20, false);
    }
  }
  txt('Best ' + String(save.best).padStart(7, '0'), 18, H - 18, 18, { fill: 'rgba(255,255,255,.75)', lw: 4 });
  txt(Sound.muted ? 'M: sound off' : 'M: sound on', W - 18, H - 18, 18, { align: 'right', fill: 'rgba(255,255,255,.75)', lw: 4 });
}
function menuOpts() {
  if (menuMode === 'stages') return LEVELS.map((n, i) => ({ label: (save.unlocked > i ? '' : 'Locked: ') + levelZone(i + 1).slice(6) + '  ' + n, dis: save.unlocked <= i, go: () => { newGame(i + 1); fade(() => startLevel(i + 1)); } }))
    .concat([{ label: 'Back', go: () => { menuMode = 'menu'; menuSel = 1; } }]);
  return [
    { label: 'Start adventure', go: () => { newGame(1); playIntro(); } },
    { label: 'World map', dis: save.unlocked < 2, go: () => { newGame(1); fade(() => openMap(Math.min(LEVELS.length, save.unlocked), false)); } },
    { label: 'Controls', go: () => { ctrlSel = 0; ctrlSlot = 0; rebind = null; setState('controls'); } }
  ];
}
// stage select grid: one column per world, 5 stages each, Back underneath
// only a few worlds fit side by side: the grid scrolls to keep the chosen world in view
function stageView() {
  const NW = LEVELS.length / 5, VC = Math.min(NW, W < 900 ? 3 : W < 1250 ? 4 : 6), f = clamp(stageCol - Math.floor((VC - 1) / 2), 0, NW - VC), cw = Math.min(W * 0.88 / VC, 330);
  return { NW, VC, f, cw, x0: W / 2 - cw * VC / 2 };
}
function stageCell(i) {
  const v = stageView(), y0 = H * 0.36, rh = Math.min(64, H * 0.085);
  if (i >= LEVELS.length) return { x: W / 2 - 110, y: y0 + rh * 5 + 34, w: 220, h: 46 };
  const col = Math.floor(i / 5) - v.f;
  if (col < 0 || col >= v.VC) return { x: -9999, y: -9999, w: 0, h: 0, hide: true };
  return { x: v.x0 + col * v.cw + 8, y: y0 + (i % 5) * rh, w: v.cw - 16, h: rh - 10 };
}
function drawStageGrid() {
  const opts = menuOpts(), v = stageView(), cw = v.cw;
  txt('Stage select', W / 2, H * 0.29, 34, { align: 'center', fill: '#ffd447', lw: 8 });
  for (let w = v.f; w < v.f + v.VC; w++) txt('World ' + (w + 1), v.x0 + (w - v.f) * cw + cw / 2, H * 0.345, Math.min(22, cw * 0.13), { align: 'center', fill: '#9ff3ff', lw: 5 });
  const ay = H * 0.36 + Math.min(64, H * 0.085) * 2.5, pulse = 0.6 + 0.4 * Math.sin(T * 5);
  ctx.globalAlpha = pulse;
  if (v.f > 0) txt('<', v.x0 - 18, ay, 44, { align: 'center', fill: '#ffd447', lw: 8 });
  if (v.f + v.VC < v.NW) txt('>', v.x0 + cw * v.VC + 18, ay, 44, { align: 'center', fill: '#ffd447', lw: 8 });
  ctx.globalAlpha = 1;
  opts.forEach((o, i) => {
    const c = stageCell(i), sel = i === menuSel, back = i >= LEVELS.length;
    if (c.hide) return;
    ctx.fillStyle = sel ? 'rgba(255,61,110,.9)' : o.dis ? 'rgba(20,10,40,.55)' : 'rgba(40,20,80,.75)';
    rr(ctx, c.x, c.y, c.w, c.h, 14); ctx.fill();
    if (sel) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
    const fs = Math.min(22, c.h * 0.42, c.w / 10), nm = back ? '' : o.dis ? 'Locked' : LEVELS[i], nfs = Math.min(fs, (c.w - 22 - fs * 2.4) / (nm.length * 0.56));
    if (back) txt('Back', c.x + c.w / 2, c.y + c.h * 0.68, 24, { align: 'center', lw: 6 });
    else {
      txt(levelZone(i + 1).slice(6), c.x + 14, c.y + c.h * 0.66, fs, { fill: o.dis ? 'rgba(255,255,255,.35)' : '#ffd447', lw: 5 });
      txt(nm, c.x + 14 + fs * 2.4, c.y + c.h * 0.66, nfs, { fill: o.dis ? 'rgba(255,255,255,.35)' : '#fff', lw: 5 });
    }
  });
  txt(isTouch ? 'Tap a stage to play' : 'Arrows to choose  ·  Enter or Space to play', W / 2, H - 46, 18, { align: 'center', fill: 'rgba(255,255,255,.7)', lw: 4 });
}
const MENU_ROWS = 7, menuGap = n => n > 3 ? 40 : 50, menuY0 = n => n > 3 ? H * 0.5 : H * 0.7;
const menuTop = n => n <= MENU_ROWS ? 0 : Math.max(0, Math.min(n - MENU_ROWS, menuSel - 3));
function fade(fn) { transition = 0.001; nextAction = fn; }
const STORY = ['Nostalgia is fading.', 'The Glitch King has scattered every vinyl, cassette', 'and cartridge across the land, and the colours are draining away.', 'Behind him, something older stirs in The Source...', 'and the Chrono Curator wants to freeze time forever.', 'Only one hero still remembers how it all felt...', 'RETRO!'];
function drawStory() {
  coverImg(IMG.title_bg, 1.2, W * (0.05 - 0.1 * Math.min(1, stT / 14)), 0); // slow pan that stays inside the image
  ctx.fillStyle = 'rgba(14,4,30,.78)'; ctx.fillRect(0, 0, W, H);
  drawMotes(T * 20, 0);
  const n = Math.min(STORY.length, Math.floor(stT / 1.1) + 1);
  for (let i = 0; i < n; i++) {
    const a = Math.min(1, (stT - i * 1.1) / 0.6); ctx.globalAlpha = a;
    const last = i === STORY.length - 1;
    txt(STORY[i], W / 2, H * 0.28 + i * 62 + (1 - a) * 14, last ? 64 : 32, { align: 'center', fill: last ? '#ffd447' : '#fff', lw: last ? 12 : 6 });
  }
  ctx.globalAlpha = 1;
  if (stT > 1.2) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 4); txt(isTouch ? 'Tap to continue' : 'Press jump to continue', W / 2, H - 40, 22, { align: 'center', lw: 5 }); ctx.globalAlpha = 1; }
}
// Story intro video: plays when a new adventure starts; any key or tap skips it.
// If the video can't play (no file, blocked autoplay), the text story above is shown instead.
let introVid = null, introHint = null;
function playIntro() {
  if (CAP) { setState('story'); return; }
  Sound.stop(); setState('intro');
  const v = document.createElement('video'); introVid = v;
  for (const [src, type] of [['assets/intro.webm', 'video/webm'], ['assets/intro.mp4', 'video/mp4']]) { const so = document.createElement('source'); so.src = src; so.type = type; v.append(so); }
  v.playsInline = true; v.muted = Sound.muted;
  v.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;object-fit:contain;background:#000;z-index:4';
  const h = document.createElement('div'); introHint = h;
  h.textContent = isTouch ? 'Tap to skip' : 'Press any key to skip';
  h.style.cssText = "position:fixed;right:18px;bottom:14px;z-index:5;color:#fff;opacity:0;transition:opacity .6s;font:20px 'Lilita One',sans-serif;text-shadow:0 2px 0 #000;pointer-events:none";
  v.addEventListener('ended', () => endIntro());
  v.addEventListener('error', () => endIntro(true));
  v.lastElementChild.addEventListener('error', () => endIntro(true)); // every source failed
  v.addEventListener('pointerdown', () => { if (stT >= 5) endIntro(); });
  document.body.append(v, h);
  const p = v.play(); if (p && p.catch) p.catch(() => endIntro(true));
}
function endIntro(failed) {
  if (!introVid) return;
  introVid.pause(); introVid.remove(); introHint.remove(); introVid = introHint = null;
  if (failed) { setState('story'); Sound.play('title'); return; }
  setState('introOut'); fade(() => openMap(1, false));
}
// ---------------- world map ----------------
// Node and path coordinates are percentages of the painted map image.
const MAPS = [
  { img: 'map1', name: 'Nostalgia Valley', song: 'map1', nodes: [[15, 70], [44, 28], [55, 66], [83, 33], [66, 46]],
    paths: [[[21, 54], [30, 41], [38, 32]], [[51, 40], [48, 54]], [[72, 71], [82, 63], [85, 48]], [[76, 36], [71, 42]]], entry: null, exit: [[60, 38], [57, 22], [62, 10], [76, 5], [101, 3]] },
  { img: 'map2', name: 'Mixtape Coast', song: 'map2', nodes: [[16, 54], [45, 27], [45, 64], [84, 60], [75, 32]],
    paths: [[[20, 38], [33, 31]], [[53, 30], [57, 40], [49, 53]], [[47, 77], [64, 78], [77, 71]], [[90, 52], [86, 41], [80, 37]]], entry: [[-1, 50], [8, 52]], exit: [[84, 24], [93, 19], [101, 17]] },
  { img: 'map3', name: 'Glitch Frontier', song: 'map3', nodes: [[22, 72], [20, 42], [40, 13], [55, 56], [77, 28]],
    paths: [[[19, 58]], [[22, 30], [32, 17]], [[52, 25], [46, 38], [47, 50]], [[66, 50], [70, 38]]], entry: [[-1, 62], [12, 68]], exit: [[85, 20], [93, 14], [101, 10]] },
  { img: 'map4', name: 'Neo Retro City', song: 'map4', nodes: [[35, 92], [51, 72], [70, 79], [90, 55], [82, 27]],
    paths: [[[40, 82], [46, 75]], [[57, 80], [64, 84]], [[77, 66], [85, 57]], [[90, 45], [85, 34]]], entry: [[27, 102], [32, 96]], exit: [[80, 18], [88, 8], [101, 4]] },
  { img: 'map5', name: 'Wild Frontier', song: 'map5', nodes: [[20, 50], [37, 44], [56, 26], [84, 62], [82, 24]],
    paths: [[[25, 56], [33, 64], [37, 54]], [[46, 40], [52, 32]], [[64, 36], [74, 48]], [[94, 48], [90, 32]]], entry: [[33, 101], [31, 87], [17, 80], [19, 64]], exit: [[80, 14], [86, 6], [101, 3]] },
  { img: 'map6', name: 'The Source', song: 'map6', nodes: [[66, 84], [55, 33], [13, 45], [54, 74], [86, 45]],
    paths: [[[64, 68], [63, 52], [58, 42]], [[48, 45], [36, 60], [22, 66], [14, 56]], [[20, 70], [36, 67], [47, 70]], [[62, 62], [75, 58], [83, 52]]], entry: [[71, 101], [68, 94]], exit: [[93, 45], [101, 45]] },
  { img: 'map7', name: 'Coral Cassette Sea', song: 'map7', nodes: [[86, 90], [46, 90], [37, 67], [28, 45], [34, 14]],
    paths: [[[78, 94], [66, 99], [55, 97]], [[42, 80]], [[32, 58]], [[31, 30], [33, 22]]], entry: [[101, 76], [94, 82]], exit: [[38, 5], [50, 2], [101, 1]] },
  { img: 'map8', name: 'Toy Box Town', song: 'map8', nodes: [[44, 84], [57, 64], [41, 41], [61, 8], [72, 40]],
    paths: [[[52, 82], [58, 74]], [[53, 51], [44, 48]], [[40, 28], [44, 9], [54, 4]], [[66, 11], [70, 24]]], entry: [[46, 101], [46, 92]], exit: [[80, 63], [90, 58], [101, 50]] },
  { img: 'map9', name: 'Candy Carnival', song: 'map9', nodes: [[20, 85], [35, 54], [55, 52], [66, 88], [78, 46]],
    paths: [[[19, 70], [25, 62]], [[45, 47]], [[60, 68], [64, 78]], [[74, 92], [82, 80], [84, 62]]], entry: [[21, 101], [21, 95]], exit: [[88, 30], [95, 20], [101, 15]] },
  { img: 'map10', name: 'Dino Disc Valley', song: 'map10', nodes: [[16, 90], [31, 76], [50, 62], [53, 28], [72, 30]],
    paths: [[[24, 84]], [[38, 80], [46, 72]], [[52, 45]], [[60, 38], [66, 34]]], entry: [[-1, 98], [5, 96]], exit: [[80, 50], [90, 62], [101, 60]] },
  { img: 'map11', name: 'Clockwork Cosmos', song: 'map11', nodes: [[49, 92], [55, 64], [47, 34], [43, 13], [66, 14]],
    paths: [[[52, 80]], [[54, 48]], [[43, 24]], [[52, 10], [60, 12]]], entry: [[48, 101], [48, 97]], exit: null },
  { img: 'map12', name: 'The B-Side', song: 'map12', nodes: [[67, 74], [59, 62], [67, 51], [46, 41], [33, 25]],
    paths: [[[62, 70], [58, 67]], [[62, 56], [66, 54]], [[58, 47], [52, 45]], [[40, 36], [35, 30]]], entry: [[80, 101], [74, 84]], exit: null }
];
// the road from World 11 to the secret World 12 only appears once the B-Side is unlocked
const W11_EXIT = [[78, 10], [90, 6], [101, 4]];
// World 12 opens after the Chrono Curator falls with every golden cart of stages 1-55 found
function secretOpen() { if (!save.beat) return false; let n = 0; for (let i = 1; i <= MAIN_STAGES; i++) n += Math.min(3, (save.golds || {})[i] || 0); return n >= MAIN_STAGES * 3; }
function syncSecret() { const open = secretOpen(); MAPS[10].exit = open ? W11_EXIT : null; if (open && save.unlocked === MAIN_STAGES) { save.unlocked = MAIN_STAGES + 1; persist(); } }
const BOSS_ICON = { 5: 'e_king', 10: 'e_boss', 15: 'e_king', 20: 'e_mallbot', 25: 'e_captain', 30: 'e_null', 35: 'e_tide', 40: 'e_general', 45: 'e_ringmaster', 50: 'e_rex', 55: 'e_curator', 60: 'e_glitch' };
const MAPV = { w: 1, stop: 0, walk: null, reveal: null, target: null, dir: 1, t: 0, after: null };
const mapLevel = (w, i) => (w - 1) * 5 + i + 1;
// The map image covers the screen; when the screen is narrower (or taller) than the art, slide it so the
// world's stops and its store sit in the middle of the free area instead of cropping evenly from both sides.
function mapView() {
  const w = MAPV.w, im = IMG[MAPS[w - 1].img], sc = Math.max(W / im.width, H / im.height), iw = im.width * sc, ih = im.height * sc;
  const key = w + ':' + W + ':' + H; if (MAPV.view && MAPV.view.key === key) return MAPV.view;
  const pts = MAPS[w - 1].nodes.concat(typeof storeOf === 'function' ? [storeOf(w)[1]] : []);
  const us = pts.map(p => p[0]), vs = pts.map(p => p[1]);
  const cu = (Math.min(...us) + Math.max(...us)) / 2 / 100 * iw, cv_ = (Math.min(...vs) + Math.max(...vs)) / 2 / 100 * ih;
  const top = 70, bot = H - 120;   // leave room for the title and the stage banner
  const x0 = clamp(W / 2 - cu, W - iw, 0), y0 = clamp((top + bot) / 2 - cv_, H - ih, 0);
  return (MAPV.view = { key, x0, y0, iw, ih });
}
function mapPt(u, v) { const m = mapView(); return [m.x0 + u / 100 * m.iw, m.y0 + v / 100 * m.ih]; }
function stopPt(w, k) { const M = MAPS[w - 1]; return k === -1 ? M.entry[0] : k === 5 ? M.exit[M.exit.length - 1] : M.nodes[k]; }
// polyline (in % coords) for the segment from stop k to stop k+1
function segPts(w, k) {
  const M = MAPS[w - 1];
  if (k === -1) return M.entry.concat([M.nodes[0]]);
  if (k === 4) return [M.nodes[4]].concat(M.exit);
  return [M.nodes[k]].concat(M.paths[k], [M.nodes[k + 1]]);
}
// smooth it (Catmull-Rom) into screen-space points with cumulative length
function segCurve(w, k) { return curveOf(segPts(w, k)); }
function curveOf(pts) {
  const raw = pts.map(p => mapPt(p[0], p[1])), out = [];
  for (let i = 0; i < raw.length - 1; i++) {
    const p0 = raw[Math.max(0, i - 1)], p1 = raw[i], p2 = raw[i + 1], p3 = raw[Math.min(raw.length - 1, i + 2)];
    for (let t = 0; t < 1; t += 0.05) { const t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  out.push(raw[raw.length - 1]);
  let len = 0; const cum = [0]; for (let i = 1; i < out.length; i++) { len += Math.hypot(out[i][0] - out[i - 1][0], out[i][1] - out[i - 1][1]); cum.push(len); }
  return { pts: out, cum, len };
}
function curveAt(c, d) { d = clamp(d, 0, c.len); let i = 1; while (i < c.cum.length - 1 && c.cum[i] < d) i++; const a = c.pts[i - 1], b = c.pts[i], t = (d - c.cum[i - 1]) / Math.max(1e-6, c.cum[i] - c.cum[i - 1]); return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), b[0] - a[0]]; }
// is the segment from stop k to k+1 open?
function segOpen(w, k) { if (k === -1) return true; if (k === 4) return MAPS[w - 1].exit && save.unlocked > mapLevel(w, 4); return save.unlocked >= mapLevel(w, k + 1); }
function openMap(levelId, fresh) {
  syncSecret();
  const w = Math.ceil(levelId / 5), i = (levelId - 1) % 5;
  MAPV.w = w; MAPV.stop = i; MAPV.walk = null; MAPV.inShop = false; MAPV.shopAfter = false; MAPV.enterAfter = false; MAPV.target = null; MAPV.reveal = null; MAPV.after = null;
  if (fresh) { MAPV.reveal = { k: i, t: 0 }; MAPV.after = i + 1; }   // unlock animation, then walk on
  L = null; setState('map'); Sound.play(MAPS[w - 1].song);
}
function mapStartWalk(to) {
  const from = MAPV.stop, k = Math.min(from, to);
  if (Math.abs(to - from) !== 1 || !segOpen(MAPV.w, k)) return false;
  MAPV.walk = { k, c: segCurve(MAPV.w, k), d: 0, fwd: to > from, to }; return true;
}
function mapArrive() {
  const w = MAPV.walk; MAPV.walk = null; MAPV.stop = w.to;
  if (w.shop) { MAPV.inShop = w.fwd; if (w.fwd && MAPV.enterAfter) { MAPV.enterAfter = false; enterStore(); } return; }
  if (MAPV.stop === 5) { fade(() => { MAPV.w++; MAPV.stop = -1; MAPV.target = 0; Sound.play(MAPS[MAPV.w - 1].song); }); }
  else if (MAPV.stop === -1) { fade(() => { MAPV.w--; MAPV.stop = 5; MAPV.target = 4; Sound.play(MAPS[MAPV.w - 1].song); }); }
  else Sound.fx('select');
}
function mapPlay() { if (MAPV.inShop) return enterStore(); const id = mapLevel(MAPV.w, MAPV.stop); if (id > save.unlocked) return; Sound.fx('confirm'); game.level = id; fade(() => startLevel(id)); }
// ---- world map menu: Mixtape Bonus, Record Shop ----
const worldGolds = w => { let n = 0; for (let i = 1; i <= 5; i++) n += Math.min(3, (save.golds || {})[(w - 1) * 5 + i] || 0); return n; };
// ---- RETROITIS: every world has a side trail to Rocco & Angel's store ----
// [branch stop, store position in % map coords]
const STORE_SPOTS = [[0, [26, 76]], [0, [25, 61]], [0, [32, 66]], [1, [43, 60]], [0, [25, 66]], [0, [50, 78]], [0, [72, 79]], [0, [30, 80]], [0, [30, 72]], [0, [27, 79]], [0, [62, 80]], [0, [76, 70]]];
const storeOf = w => STORE_SPOTS[w - 1] || STORE_SPOTS[0];
const storeOpen = w => save.unlocked >= mapLevel(w, storeOf(w)[0]);
function storeCurve(w) {
  const [k, s] = storeOf(w), n = MAPS[w - 1].nodes[k], mid = [(n[0] + s[0]) / 2 + (s[1] - n[1]) * 0.18, (n[1] + s[1]) / 2 - (s[0] - n[0]) * 0.18];
  return curveOf([n, mid, s]);
}
// which arrow key points from the branch stop towards the store
function storeKey(w) {
  const [k, s] = storeOf(w), a = mapPt(...MAPS[w - 1].nodes[k]), b = mapPt(...s), dx = b[0] - a[0], dy = b[1] - a[1];
  return Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'rp' : 'lp') : (dy > 0 ? 'dp' : 'up');
}
function storeWalk(fwd) { MAPV.walk = { shop: true, c: storeCurve(MAPV.w), d: 0, fwd, to: storeOf(MAPV.w)[0] }; MAPV.inShop = false; Sound.fx('select'); }
function enterStore() { Sound.fx('confirm'); fade(() => SHOP.open()); }
function startMixtape(w, back) {
  MG.start('mixtape', { world: w, onDone: (won, mm) => {
    if (!mm.quit) {
      save.bank = (save.bank || 0) + won; save.mix = save.mix || {};
      const order = 'CBAS', first = !save.mix[w];
      if (!save.mix[w] || order.indexOf(mm.grade) > order.indexOf(save.mix[w])) save.mix[w] = mm.grade;
      if (first) { game.lives++; Sound.fx('oneup'); }
      persist();
    }
    if (back) back(); else { setState('map'); Sound.play(MAPS[MAPV.w - 1].song); }
  } });
}
function updateMap(dt) {
  MAPV.t += dt;
  if (transition) return;
  if (MAPV.reveal) { MAPV.reveal.t += dt / 1.1; if (MAPV.reveal.t >= 1) { MAPV.reveal = null; if (MAPV.after != null) { MAPV.target = MAPV.after; MAPV.after = null; } } return; }
  if (MAPV.walk) {
    const W_ = MAPV.walk; W_.d += dt * 330;
    if (W_.d >= W_.c.len) mapArrive();
    return;
  }
  if (MAPV.inShop) {
    if (MAPV.target != null) { storeWalk(false); return; }
    if (inp.cp) enterStore();
    else if (inp.lp || inp.rp || inp.up || inp.dp) storeWalk(false);
    else if (KD_back() || inp.pp) { fade(() => { setState('title'); menuMode = 'menu'; menuSel = 0; Sound.play('title'); }); }
    return;
  }
  if (MAPV.target != null && MAPV.target !== MAPV.stop) { if (!mapStartWalk(MAPV.stop + Math.sign(MAPV.target - MAPV.stop))) { MAPV.target = null; MAPV.shopAfter = false; } return; }
  MAPV.target = null;
  if (MAPV.shopAfter) { MAPV.shopAfter = false; if (MAPV.stop === storeOf(MAPV.w)[0] && storeOpen(MAPV.w)) { storeWalk(true); return; } }
  if (MAPV.stop === storeOf(MAPV.w)[0] && storeOpen(MAPV.w) && inp[storeKey(MAPV.w)]) { storeWalk(true); return; }
  const fwd = inp.rp || inp.up, back = inp.lp || inp.dp;
  if (fwd) { if (!mapStartWalk(MAPV.stop + 1)) Sound.fx('bump'); }
  else if (back) { if (!(MAPV.stop === 0 && MAPV.w === 1) && !mapStartWalk(MAPV.stop - 1)) Sound.fx('bump'); }
  else if (inp.cp && MAPV.stop >= 0 && MAPV.stop <= 4) mapPlay();
  else if (KD_back() || (inp.pp && !inp.cp)) { fade(() => { setState('title'); menuMode = 'menu'; menuSel = 0; Sound.play('title'); }); }
}
function mapTap(x, y) {
  if (transition) return;
  if (MAPV.walk || MAPV.reveal) return;
  const M = MAPS[MAPV.w - 1];
  { const [k, sp] = storeOf(MAPV.w), [sx_, sy_] = mapPt(...sp);
    if (storeOpen(MAPV.w) && Math.abs(x - sx_) < 50 && y > sy_ - 100 && y < sy_ + 16) {
      if (MAPV.inShop) enterStore(); else if (MAPV.stop === k) storeWalk(true); else { MAPV.target = k; MAPV.shopAfter = true; }
      return;
    } }
  for (let i = 0; i < 5; i++) { const [px, py] = mapPt(...M.nodes[i]); if (Math.hypot(x - px, y - py) < 46) { if (i === MAPV.stop) mapPlay(); else MAPV.target = i; return; } }
  if (y > H - 110) { if (MAPV.inShop) enterStore(); else if (MAPV.stop >= 0 && MAPV.stop <= 4) mapPlay(); }
}
function drawMap() {
  const w = MAPV.w, M = MAPS[w - 1], im = IMG[M.img];
  { const m = mapView(); ctx.drawImage(im, m.x0, m.y0, m.iw, m.ih); }
  // drifting cloud shadows
  ctx.save(); for (let i = 0; i < 5; i++) { const cx = ((MAPV.t * (12 + i * 3) + i * 420) % (W + 700)) - 350, cy = H * (0.15 + i * 0.19), r = 260 + i * 40;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r); g.addColorStop(0, 'rgba(10,0,40,.16)'); g.addColorStop(1, 'rgba(10,0,40,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); } ctx.restore();
  drawMotes(MAPV.t * 14, 0);
  // paths
  for (let k = (M.entry ? -1 : 0); k <= (M.exit ? 4 : 3); k++) {
    const c = segCurve(w, k), open = segOpen(w, k), rev = MAPV.reveal && MAPV.reveal.k === k;
    const upto = rev ? c.len * MAPV.reveal.t : open ? c.len : 0;
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (upto < c.len) { ctx.setLineDash([3, 14]); ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 5; ctx.beginPath(); c.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); ctx.setLineDash([]); }
    if (upto > 0) {
      const part = []; for (let i = 0; i < c.pts.length && c.cum[i] <= upto; i++) part.push(c.pts[i]); const e = curveAt(c, upto); part.push([e[0], e[1]]);
      const line = (col, lw, dash) => { ctx.setLineDash(dash || []); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); part.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
      ctx.lineCap = 'round'; line('rgba(40,18,6,.7)', 15, [0.1, 24]); line('#fff1c9', 9, [0.1, 24]); ctx.lineCap = 'butt'; ctx.setLineDash([]);
      if (rev) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(SPR.glow, e[0] - 50, e[1] - 50, 100, 100); ctx.restore(); }
    }
  }
  // side trail to RETROITIS
  { const c = storeCurve(w), open = storeOpen(w), [sx_, sy_] = mapPt(...storeOf(w)[1]);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const line = (col, lw, dash) => { ctx.setLineDash(dash); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.beginPath(); c.pts.forEach((p, i) => i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])); ctx.stroke(); };
    if (open) { line('rgba(40,18,6,.7)', 15, [0.1, 24]); line('#ffb3d9', 9, [0.1, 24]); } else line('rgba(255,255,255,.45)', 5, [3, 14]);
    ctx.setLineDash([]); ctx.lineCap = 'butt';
    const si = IMG.p_store, sh = 92, sw = si.width * sh / si.height, here = MAPV.inShop || (!MAPV.walk && MAPV.stop === storeOf(w)[0] && open);
    if (here) { const r = 70 + Math.sin(MAPV.t * 4) * 6; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.55; ctx.drawImage(SPR.glowPink, sx_ - r, sy_ - 46 - r, r * 2, r * 2); ctx.restore(); }
    ctx.fillStyle = 'rgba(20,6,30,.45)'; ctx.beginPath(); ctx.ellipse(sx_, sy_ + 2, sw * 0.5, 10, 0, 0, TAU); ctx.fill();
    ctx.globalAlpha = open ? 1 : 0.5; ctx.drawImage(si, sx_ - sw / 2, sy_ - sh + 4, sw, sh); ctx.globalAlpha = 1;
    ctx.font = `15px ${FONT}`; const lw_ = ctx.measureText('RETROITIS').width + 18;
    ctx.fillStyle = 'rgba(27,11,46,.85)'; rr(ctx, sx_ - lw_ / 2, sy_ + 6, lw_, 22, 11); ctx.fill();
    txt('RETROITIS', sx_, sy_ + 22, 15, { align: 'center', fill: '#ff8ad0', lw: 3 });
  }
  // nodes
  for (let i = 0; i < 5; i++) {
    const id = mapLevel(w, i), [x, y] = mapPt(...M.nodes[i]), cleared = id < save.unlocked, avail = id === save.unlocked, locked = id > save.unlocked;
    ctx.fillStyle = 'rgba(20,6,30,.45)'; ctx.beginPath(); ctx.ellipse(x, y + 8, 30, 11, 0, 0, TAU); ctx.fill();
    if (avail) { const r = 34 + Math.sin(MAPV.t * 5) * 4; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 0.8; ctx.drawImage(SPR.glowPink, x - r * 1.6, y - r * 1.6, r * 3.2, r * 3.2); ctx.restore(); }
    ctx.fillStyle = locked ? '#5a5468' : cleared ? '#ffd447' : '#ff3d6e'; ctx.strokeStyle = '#1b0b2e'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y, 20, 0, TAU); ctx.fill(); ctx.stroke();
    if (!locked) ctx.drawImage(IMG.i_vinyl, x - 13, y - 13, 26, 26);
    else { ctx.fillStyle = '#2a2436'; rr(ctx, x - 8, y - 4, 16, 12, 3); ctx.fill(); ctx.strokeStyle = '#2a2436'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y - 5, 5, Math.PI, 0); ctx.stroke(); }
    if (BOSS_ICON[id]) { const bi = IMG[BOSS_ICON[id]], bh = 64, bw = bi.width * bh / bi.height; ctx.globalAlpha = locked ? 0.45 : 1; ctx.drawImage(bi, x + 16, y - bh - 4, bw, bh); ctx.globalAlpha = 1; }
    const g = (save.golds || {})[id] || 0; if (!locked && g) for (let k = 0; k < 3; k++) { ctx.globalAlpha = k < g ? 1 : 0.3; ctx.drawImage(IMG.i_gold, x - 30 + k * 20, y + 20, 20, 15); } ctx.globalAlpha = 1;
  }
  // Retro
  let rx, ry, dirX = MAPV.dir, moving = false;
  if (MAPV.walk) { const W_ = MAPV.walk, d = W_.fwd ? W_.d : W_.c.len - W_.d, p = curveAt(W_.c, d), p2 = curveAt(W_.c, d + (W_.fwd ? 6 : -6)); rx = p[0]; ry = p[1]; if (Math.abs(p2[0] - p[0]) > 0.3) MAPV.dir = dirX = p2[0] > p[0] ? 1 : -1; moving = true; }
  else if (MAPV.inShop) { [rx, ry] = mapPt(...storeOf(w)[1]); ry += 4; }
  else { [rx, ry] = mapPt(...stopPt(w, MAPV.stop)); }
  const key = moving ? RUN[Math.floor(MAPV.t * 9) % 4] : 'r_idle', rim = IMG[key], rh = 78, rw = rim.width * rh / rim.height, bob = moving ? 0 : Math.abs(Math.sin(MAPV.t * 3)) * -3;
  ctx.fillStyle = 'rgba(20,6,30,.5)'; ctx.beginPath(); ctx.ellipse(rx, ry - 2, 22, 7, 0, 0, TAU); ctx.fill();
  ctx.save(); ctx.translate(rx, ry - 6 + bob); if (dirX < 0) ctx.scale(-1, 1); ctx.drawImage(rim, -rw * ((SPR.anc && SPR.anc[key]) || 0.5), -rh, rw, rh); ctx.restore();
  // header
  txt('World ' + w + '  ·  ' + M.name, 24, 44, 30, { fill: '#ffd447', lw: 7 });
  ctx.drawImage(SPR.head, W - 150, 14, 44, 44); txt('× ' + game.lives, W - 100, 48, 28, { lw: 6 });
  // banner
  const at = MAPV.walk ? null : MAPV.stop, bh = 96;
  // the banner sits at the bottom unless a stop, the store or Retro would end up hidden behind it
  const pts = M.nodes.map(n => mapPt(...n)).concat([mapPt(...storeOf(w)[1]), [rx, ry]]);
  const hidden = (cx, y0) => pts.filter(([px, py]) => px > cx - 360 && px < cx + 360 && py > y0 - 30 && py < y0 + bh + 40).length;
  const yB = H - bh - 14, yT = 62, cL = Math.min(W / 2, 344), cR = Math.max(W / 2, W - 344);
  const spots = [[W / 2, yB], [W / 2, yT], [cL, yB], [cR, yB], [cL, yT], [cR, yT]].map(([cx, y]) => [cx, y, hidden(cx, y)]);
  const best = spots.find(s => s[2] === 0) || spots.reduce((a, s) => s[2] < a[2] ? s : a), BX = best[0], by = best[1];
  ctx.fillStyle = 'rgba(27,11,46,.86)'; rr(ctx, BX - 330, by, 660, bh, 22); ctx.fill(); ctx.strokeStyle = 'rgba(255,212,71,.8)'; ctx.lineWidth = 3; ctx.stroke();
  if (MAPV.inShop || (MAPV.walk && MAPV.walk.shop && MAPV.walk.fwd)) {
    const lg = IMG.retroitis_logo; ctx.drawImage(lg, BX - 316, by + 8, 80, 80);
    txt((w === 3 ? 'Damien' : 'Rocco') + ' & ' + (w === 2 || w === 3 ? 'Katelyn' : w === 4 ? 'Michael' : 'Angel') + "'s game store", BX - 222, by + 34, 20, { fill: '#9ff3ff', lw: 4 });
    txt('RETROITIS', BX - 222, by + 76, 40, { fill: '#ff8ad0', lw: 8 });
    ctx.drawImage(IMG.i_vinyl, BX + 150, by + 26, 34, 34); txt((save.bank || 0) + '', BX + 192, by + 54, 30, { fill: '#ffd447', lw: 6 });
    txt(isTouch ? 'Tap to go in' : 'Enter: go in', BX + 222, by + 84, 17, { align: 'center', fill: '#7dff8a', lw: 4 });
  } else if (at != null && at >= 0 && at <= 4) {
    const id = mapLevel(w, at), g = (save.golds || {})[id] || 0;
    txt(levelZone(id), BX - 300, by + 34, 20, { fill: '#9ff3ff', lw: 4 });
    txt(LEVELS[id - 1] + '!', BX - 300, by + 74, 38, { fill: '#ffd447', lw: 8 });
    for (let k = 0; k < 3; k++) { ctx.globalAlpha = k < g ? 1 : 0.28; ctx.drawImage(IMG.i_gold, BX + 150 + k * 52, by + 22, 46, 34); } ctx.globalAlpha = 1;
    txt(id < save.unlocked ? 'CLEARED' : 'NEW!', BX + 228, by + 82, 18, { align: 'center', fill: id < save.unlocked ? '#7dff8a' : '#ff8ab0', lw: 4 });
  } else txt(at === 5 || (MAPV.walk && MAPV.walk.to === 5) ? 'On to the next world…' : '…', BX, by + 60, 30, { align: 'center', lw: 6 });
  ctx.globalAlpha = 0.75; txt(isTouch ? 'Tap a stage or the store to walk there · tap it again to go in' : (MAPV.inShop ? 'Enter / Jump: go inside  ·  Arrows: back to the trail  ·  Esc: title' : 'Arrows: walk  ·  Enter / Jump: play  ·  Esc: title'), W / 2, H - 4, 16, { align: 'center', lw: 4 }); ctx.globalAlpha = 1;
}

// ---------------- controls screen ----------------
const CTRL_ROWS = ACTS.length + 3; // actions, "Up also jumps", reset, back
function ctrlRowY(i) { return H * 0.2 + i * Math.min(46, H * 0.062); }
function ctrlCell(i, slot) { const bw = Math.min(200, W * 0.17); return { x: W / 2 - 40 + slot * (bw + 16), y: ctrlRowY(i) - 30, w: bw, h: 40 }; }
function ctrlActivate(i) {
  if (i < ACTS.length) { rebind = { act: ACTS[i], slot: Math.min(ctrlSlot, binds[ACTS[i]].length) }; Sound.fx('confirm'); }
  else if (i === ACTS.length) { upJumps = !upJumps; saveBinds(); Sound.fx('select'); }
  else if (i === ACTS.length + 1) { binds = JSON.parse(JSON.stringify(DEFAULT_BINDS)); upJumps = true; saveBinds(); ctrlMsg = 'Controls reset to defaults'; ctrlMsgT = 2; Sound.fx('confirm'); }
  else { rebind = null; setState('title'); menuMode = 'menu'; menuSel = 2; Sound.fx('select'); }
}
function updateControls() {
  ctrlMsgT -= 1 / 60;
  if (rebind) return;
  if (KD_back()) { setState('title'); menuMode = 'menu'; menuSel = 2; return; }
  if (inp.dp) { ctrlSel = (ctrlSel + 1) % CTRL_ROWS; Sound.fx('select'); }
  if (inp.up) { ctrlSel = (ctrlSel - 1 + CTRL_ROWS) % CTRL_ROWS; Sound.fx('select'); }
  if (ctrlSel < ACTS.length && (inp.lp || inp.rp)) { ctrlSlot = inp.rp ? 1 : 0; Sound.fx('select'); }
  if (inp.cp && transition === 0) ctrlActivate(ctrlSel);
}
function drawControls() {
  coverImg(IMG.title_bg, 1.2, 0, 0); ctx.fillStyle = 'rgba(14,4,30,.84)'; ctx.fillRect(0, 0, W, H);
  txt('Controls', W / 2, H * 0.1, 50, { align: 'center', fill: '#ffd447', lw: 10 });
  txt('Key 1', ctrlCell(0, 0).x + ctrlCell(0, 0).w / 2, H * 0.155, 18, { align: 'center', fill: '#9ff3ff', lw: 4 });
  txt('Key 2', ctrlCell(0, 1).x + ctrlCell(0, 1).w / 2, H * 0.155, 18, { align: 'center', fill: '#9ff3ff', lw: 4 });
  for (let i = 0; i < CTRL_ROWS; i++) {
    const y = ctrlRowY(i), sel = i === ctrlSel;
    if (i < ACTS.length) {
      const a = ACTS[i];
      txt(ACT_NAMES[a], W / 2 - 70, y, 24, { align: 'right', fill: sel ? '#ffd447' : '#fff', lw: 5 });
      for (let k = 0; k < 2; k++) {
        const c = ctrlCell(i, k), on = sel && ctrlSlot === k, wait = rebind && rebind.act === a && Math.min(rebind.slot, 1) === k;
        ctx.fillStyle = wait ? 'rgba(255,212,71,.9)' : on ? 'rgba(255,61,110,.9)' : 'rgba(40,20,80,.8)'; rr(ctx, c.x, c.y, c.w, c.h, 12); ctx.fill();
        if (on || wait) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; ctx.stroke(); }
        const label = wait ? (Math.sin(T * 8) > -0.3 ? 'Press a key…' : '') : keyName(binds[a][k]);
        txt(label, c.x + c.w / 2, c.y + 28, 20, { align: 'center', fill: wait ? '#1b0b2e' : binds[a][k] ? '#fff' : 'rgba(255,255,255,.35)', lw: wait ? 0 : 4, stroke: wait ? false : undefined });
      }
    } else {
      const label = i === ACTS.length ? 'Up also jumps: ' + (upJumps ? 'ON' : 'OFF') : i === ACTS.length + 1 ? 'Reset to defaults' : 'Back';
      const bw = 300, x = W / 2 - bw / 2;
      if (sel) { ctx.fillStyle = 'rgba(255,61,110,.9)'; rr(ctx, x, y - 30, bw, 40, 20); ctx.fill(); }
      txt(label, W / 2, y, 24, { align: 'center', lw: 5 });
    }
  }
  const tipY = ctrlRowY(CTRL_ROWS) + 6;
  const tips = ['Groove Spin: jump again in mid-air (beats bats)   ·   Roll: hold Down while running',
    'Spin dash: hold Down while standing, tap Jump to rev, let go of Down   ·   M: sound on/off',
    'Gamepad: stick or D-pad to move, A jump, B/X throw, Start pause' + (isTouch ? '   ·   Touch: on-screen buttons' : '')];
  ctx.font = '17px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.fillStyle = 'rgba(255,255,255,.8)';
  tips.forEach((t, i) => ctx.fillText(t, W / 2, tipY + i * 24));
  if (ctrlMsgT > 0) txt(ctrlMsg, W / 2, H - 52, 22, { align: 'center', fill: '#ffd447', lw: 5 });
  txt(rebind ? 'Press the new key  ·  Esc cancels' : 'Up/Down choose  ·  Left/Right pick a slot  ·  Enter to change  ·  Backspace clears  ·  Esc back', W / 2, H - 18, 17, { align: 'center', fill: 'rgba(255,255,255,.7)', lw: 4 });
}
function drawCard() {
  const t = stT, inK = Math.min(1, t / 0.35), outK = t > 2.1 ? Math.min(1, (t - 2.1) / 0.35) : 0;
  const e = k => 1 - Math.pow(1 - k, 3);
  const off = (1 - e(inK)) * W + e(outK) * W;
  ctx.save();
  ctx.fillStyle = '#1b0b2e'; ctx.beginPath(); ctx.moveTo(-off, H * 0.3); ctx.lineTo(W * 0.78 - off, H * 0.3); ctx.lineTo(W * 0.7 - off, H * 0.56); ctx.lineTo(-off, H * 0.56); ctx.fill();
  ctx.fillStyle = '#ff3d6e'; ctx.beginPath(); ctx.moveTo(W + off, H * 0.56); ctx.lineTo(W * 0.32 + off, H * 0.56); ctx.lineTo(W * 0.29 + off, H * 0.66); ctx.lineTo(W + off, H * 0.66); ctx.fill();
  ctx.fillStyle = '#ffd447'; ctx.beginPath(); ctx.moveTo(W * 0.66 + off * 1.3, 0); ctx.lineTo(W * 0.78 + off * 1.3, 0); ctx.lineTo(W * 0.62 + off * 1.3, H); ctx.lineTo(W * 0.5 + off * 1.3, H); ctx.fill();
  txt(L.name.toUpperCase(), W * 0.08 - off, H * 0.48, 78, { fill: '#fff', lw: 0, stroke: false, shadow: '#ff3d6e' });
  txt(L.zone, W * 0.92 + off, H * 0.635, 32, { align: 'right', fill: '#fff', stroke: false });
  ctx.restore();
}
function drawClear() {
  ctx.fillStyle = 'rgba(14,4,30,.6)'; ctx.fillRect(0, 0, W, H);
  const k = Math.min(1, stT / 0.5);
  txt('NOSTALGIA RESTORED!', W / 2, H * 0.22 + (1 - k) * -60, 60, { align: 'center', fill: '#ffd447', lw: 12 });
  const ci = clearInfo; let total = 0;
  ci.rows.forEach((r, i) => {
    const t0 = 0.6 + i * 0.6; if (stT < t0) return;
    const v = Math.round(r[1] * Math.min(1, (stT - t0) / 0.5)); total += v;
    const y = H * 0.36 + i * 54;
    txt(r[0], W / 2 - 260, y, 32, { lw: 6 }); txt(String(v), W / 2 + 260, y, 32, { align: 'right', fill: '#9ff3ff', lw: 6 });
  });
  if (stT > 3.2) { txt('Total', W / 2 - 260, H * 0.36 + 4 * 54 + 16, 38, { fill: '#ffd447', lw: 7 }); txt(String(total), W / 2 + 260, H * 0.36 + 4 * 54 + 16, 38, { align: 'right', fill: '#ffd447', lw: 7 }); }
  ci.total = ci.rows.reduce((a, r) => a + r[1], 0);
  const cardIm = [IMG.i_vinyl, IMG.i_cassette, IMG.i_cart][ci.card];
  if (cardIm) { const s = 90 / Math.max(cardIm.width, cardIm.height); ctx.drawImage(cardIm, W / 2 + 300, H * 0.36 + 3 * 54 - 60, cardIm.width * s, cardIm.height * s); }
  if (stT > 2.6 && ci.tray) {
    const ty = H * 0.36 + 4 * 54 + 50, cx = W / 2, sz = 58;
    txt('CARD SET', cx - 170, ty + sz / 2 + 10, 24, { align: 'right', fill: '#ffd447', lw: 5 });
    for (let i = 0; i < 3; i++) {
      const x = cx - 145 + i * 74, c = ci.tray[i], lit = ci.set && ci.set.lives;
      ctx.fillStyle = c === undefined ? 'rgba(255,255,255,.12)' : '#ffd447'; rr(ctx, x, ty, sz, sz + 12, 8); ctx.fill();
      ctx.lineWidth = 3; ctx.strokeStyle = lit && Math.sin(T * 8) > 0 ? '#fff' : '#1b0b2e'; ctx.stroke();
      if (c !== undefined) { const im = [IMG.i_vinyl, IMG.i_cassette, IMG.i_cart][c], s2 = 42 / Math.max(im.width, im.height); ctx.drawImage(im, x + sz / 2 - im.width * s2 / 2, ty + (sz + 12) / 2 - im.height * s2 / 2, im.width * s2, im.height * s2); }
    }
    const msg = ci.set ? ci.set.msg : (3 - ci.tray.length) + ' more for a set';
    txt(msg, cx + 92, ty + sz / 2 + 10, 24, { fill: ci.set && ci.set.lives ? '#7dff8a' : '#fff', lw: 5 });
    if (ci.set && ci.set.lives && !ci.setFx) { ci.setFx = 1; Sound.fx('oneup'); }
  }
  if (stT > 3.8) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 4); txt(isTouch ? 'Tap to continue' : 'Press jump or Enter to continue', W / 2, H - 50, 26, { align: 'center', lw: 5 }); ctx.globalAlpha = 1; }
}
function drawCenterMsg(a, b, col = '#ffd447') {
  ctx.fillStyle = 'rgba(14,4,30,.65)'; ctx.fillRect(0, 0, W, H);
  txt(a, W / 2, H * 0.45, 72, { align: 'center', fill: col, lw: 14 });
  if (b) txt(b, W / 2, H * 0.45 + 60, 26, { align: 'center', lw: 5 });
}
function drawEnding() {
  coverImg(IMG.title_bg, 1.1, Math.sin(T * 0.1) * 20, 0);
  ctx.fillStyle = 'rgba(14,4,30,.45)'; ctx.fillRect(0, 0, W, H);
  godRays(W * 0.5, H * 0.36, 'rgba(255,230,170,', 0.08);
  drawMotes(T * 30, 0);
  const hero = IMG.retro_hero, hh = H * 0.8, hw = hero.width * hh / hero.height;
  ctx.drawImage(hero, W * 0.78 - hw / 2, H - hh + 10, hw, hh);
  const fin = game.level >= LEVELS.length;
  txt(fin ? 'The B-Side is fixed!' : 'Nostalgia restored!', W * 0.36, H * 0.3, 52, { align: 'center', fill: '#ffd447', lw: 11 });
  txt(fin ? 'GLITCH RETRO was only a scratched copy. Every one of the ' + LEVELS.length + ' stages plays perfectly!' : 'Time ticks on! The CHRONO CURATOR is beaten and all ' + MAIN_STAGES + ' stages sing again!', W * 0.36, H * 0.3 + 56, 24, { align: 'center', lw: 5 });
  txt('Score ' + game.score, W * 0.36, H * 0.52, 40, { align: 'center', fill: '#9ff3ff', lw: 8 });
  if (fin) txt('100% COMPLETE', W * 0.36, H * 0.68, 64, { align: 'center', fill: '#ff8af0', lw: 12 });
  else {
    let n = 0; for (let i = 1; i <= MAIN_STAGES; i++) n += Math.min(3, (save.golds || {})[i] || 0);
    txt(n >= MAIN_STAGES * 3 ? 'A SECRET WORLD HAS OPENED…' : 'A SECRET WORLD SLEEPS…', W * 0.36, H * 0.68, 50, { align: 'center', fill: '#fff', lw: 11 });
    txt(n >= MAIN_STAGES * 3 ? 'Head past the Clockwork Cosmos on the world map' : 'Find every golden cart to wake it   (' + n + ' / ' + MAIN_STAGES * 3 + ')', W * 0.36, H * 0.68 + 46, 22, { align: 'center', lw: 5 });
  }
  if (stT > 2) { ctx.globalAlpha = 0.5 + 0.5 * Math.sin(T * 4); txt('Press jump for the title screen', W * 0.36, H - 30, 22, { align: 'center', lw: 5 }); ctx.globalAlpha = 1; }
}
function drawPause() {
  ctx.fillStyle = 'rgba(14,4,30,.6)'; ctx.fillRect(0, 0, W, H);
  txt('PAUSED', W / 2, H * 0.36, 72, { align: 'center', fill: '#ffd447', lw: 14 });
  txt('Enter / Esc — resume', W / 2, H * 0.36 + 64, 26, { align: 'center', lw: 5 });
  txt('Down + Jump — back to the world map', W / 2, H * 0.36 + 102, 22, { align: 'center', lw: 5, fill: 'rgba(255,255,255,.8)' });
  txt('Move: arrows · Jump: Space/Z · Roll: Down · Throw: X', W / 2, H * 0.36 + 150, 20, { align: 'center', lw: 4, fill: '#9ff3ff' });
}

// ---------------- flow ----------------
function update(dt) {
  stT += dt; SHOP.apply();
  if (transition > 0) {
    transition += dt * 2.2;
    if (transition >= 1 && nextAction) { const f = nextAction; nextAction = null; f(); transition = 1.0001; }
    if (transition >= 2) transition = 0;
  }
  if (state === 'title') {
    if (menuMode === 'press') { if (inp.any) { menuMode = 'menu'; menuSel = 0; Sound.init(); Sound.play('title'); Sound.fx('confirm'); } }
    else {
      const o = menuOpts();
      if (menuMode === 'stages') {
        const n = LEVELS.length, back = menuSel >= n, col = back ? stageCol : Math.floor(menuSel / 5), row = back ? 5 : menuSel % 5;
        let nc = col, nr = row;
        if (inp.dp) nr = Math.min(5, row + 1); if (inp.up) nr = Math.max(0, row - 1);
        if (inp.rp && !back) nc = Math.min(LEVELS.length / 5 - 1, col + 1); if (inp.lp && !back) nc = Math.max(0, col - 1);
        if (nc !== col || nr !== row) { stageCol = nc; menuSel = nr === 5 ? n : nc * 5 + nr; Sound.fx('select'); }
      } else {
        if (inp.dp || inp.rp) { do { menuSel = (menuSel + 1) % o.length; } while (o[menuSel].dis); Sound.fx('select'); }
        if (inp.up || inp.lp) { do { menuSel = (menuSel - 1 + o.length) % o.length; } while (o[menuSel].dis); Sound.fx('select'); }
      }
      if ((inp.cp || TOUCH.tapSel) && !o[menuSel].dis && transition === 0) { Sound.fx('confirm'); o[menuSel].go(); }
    }
    if (state === 'title' && !Sound.current && menuMode === 'menu') Sound.play('title');
  } else if (state === 'mini') MG.update(dt);
  else if (state === 'shop') SHOP.update(dt);
  else if (state === 'controls') updateControls();
  else if (state === 'map') updateMap(dt);
  else if (state === 'story') { if (stT > 1.2 && inp.any && transition === 0) fade(() => openMap(1, false)); }
  else if (state === 'intro') { if (Sound.current) Sound.stop(); if (introHint) introHint.style.opacity = stT >= 5 ? '.55' : '0'; if (stT >= 5 && (inp.any || inp.p || inp.lp || inp.rp) && transition === 0) endIntro(); }
  else if (state === 'card') {
    updateParticles(dt);
    if (stT > 1.4) { setState('play'); if (L.luckyStar) { L.luckyStar = false; giveStar(); } }
  } else if (state === 'play') {
    if (inp.pp) { setState('pause'); Sound.fx('pause'); return; }
    if (inp.jp) P.jumpBuf = 0.13;
    if (inp.fp) P.fireBuf = 0.12;
    const n = Math.max(1, Math.ceil(dt * 120 - 0.01)), h = dt / n;
    for (let i = 0; i < n; i++) step(h);
    cam.shake = Math.max(0, cam.shake - dt * 30);
    updateParticles(dt);
  } else if (state === 'pause') {
    if (inp.pp) { setState('play'); Sound.fx('pause'); }
    if (inp.d && inp.jp) { Sound.stop(); fade(() => openMap(game.level, false)); }
  } else if (state === 'dying') {
    const h = 1 / 120; acc += dt; while (acc >= h) { updatePlayer(h); acc -= h; }
    updateParticles(dt);
    if (stT > 2.35 && transition === 0) {
      game.lives--;
      if (game.lives < 0) { setState('gameover'); Sound.play('over'); }
      else fade(() => { const keep = game.vinyl; game.vinyl = 0; void keep; startLevel(game.level, true); });
    }
  } else if (state === 'clear') {
    if (stT > 3.8 && inp.any && transition === 0) {
      game.score += clearInfo.total; save.best = Math.max(save.best, game.score); save.bank = (save.bank || 0) + game.vinyl;
      if (game.level === MAIN_STAGES) save.beat = true;
      if (game.level !== MAIN_STAGES && game.level < LEVELS.length) { const nx = game.level + 1, fresh = nx > save.unlocked; save.unlocked = Math.max(save.unlocked, nx); persist(); game.cp = null; game.vinyl = 0; fade(() => openMap(game.level, fresh)); }
      else { persist(); fade(() => { setState('ending'); Sound.play('title'); }); }
    }
  } else if (state === 'gameover') {
    if (stT > 2 && inp.any && transition === 0) { save.best = Math.max(save.best, game.score); persist(); fade(() => { setState('title'); menuMode = 'menu'; Sound.play('title'); }); }
  } else if (state === 'ending') {
    if (stT > 2 && inp.any && transition === 0) { save.beat = true; save.unlocked = Math.max(save.unlocked, game.level >= LEVELS.length ? LEVELS.length : MAIN_STAGES); syncSecret(); persist(); fade(() => { setState('title'); menuMode = 'menu'; }); }
  }
}
let acc = 0;
function render() {
  ctx.setTransform(SC, 0, 0, SC, 0, 0);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'medium';
  if (state === 'title') drawTitle();
  else if (state === 'story') drawStory();
  else if (state === 'intro' || state === 'introOut') { ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); }
  else if (state === 'controls') drawControls();
  else if (state === 'map') drawMap();
  else if (state === 'ending') drawEnding();
  else if (state === 'mini') MG.draw();
  else if (state === 'shop') SHOP.draw();
  else if (L) {
    renderWorld();
    if (state === 'dying' && P.dead) {
      if (stT < 0.12) { ctx.fillStyle = `rgba(255,255,255,${0.55 * (1 - stT / 0.12)})`; ctx.fillRect(0, 0, W, H); }
      // iris closes on the spot where Retro fell
      const k = clamp((stT - 1.15) / 1.0, 0, 1);
      if (k > 0) {
        const cx = clamp(P.deadAt.x - cam.x, 60, W - 60), cy = clamp(P.deadAt.y - cam.y, 60, H - 60), R = Math.hypot(W, H) * (1 - k * k * (3 - 2 * k)) * 1.05;
        ctx.fillStyle = '#12061f'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(cx, cy, Math.max(0, R), 0, TAU, true); ctx.fill('evenodd');
      }
    }
    if (state !== 'clear' && state !== 'gameover' && !(CAP && window.__noHUD)) drawHUD();
    if (state === 'card') drawCard();
    if (state === 'pause') drawPause();
    if (state === 'clear') drawClear();
    if (state === 'gameover') drawCenterMsg('GAME OVER', 'Press jump', '#ff5a6e');
  }
  if (transition > 0) {
    const k = transition < 1 ? transition : 2 - transition, r = Math.hypot(W, H) * (1 - k) * 0.6;
    ctx.fillStyle = '#12061f'; ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, Math.max(0, r), 0, TAU, true); ctx.fill('evenodd');
  }
}
let last = performance.now(), touchShown = null;
const touchEl = document.getElementById('touch');
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now; T += dt;
  pollInput();
  if (isTouch) { const show = ['play', 'pause', 'card', 'dying', 'mini'].includes(state); if (show !== touchShown) { touchShown = show; touchEl.classList.toggle('off', !show); } }
  try { update(dt); render(); } catch (e) { console.error(e); }
  requestAnimationFrame(frame);
}
cv.addEventListener('pointerup', e => {
  if (state === 'shop') { const r = cv.getBoundingClientRect(); SHOP.tap((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); return; }
  if (state === 'map') { if (Math.hypot(e.clientX - (TOUCH.dx ?? e.clientX), e.clientY - (TOUCH.dy ?? e.clientY)) <= 14) { const r = cv.getBoundingClientRect(); mapTap((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H); } return; }
  if (state === 'controls' && !rebind) {
    const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    for (let i = 0; i < CTRL_ROWS; i++) {
      if (i < ACTS.length) { for (let k = 0; k < 2; k++) { const c = ctrlCell(i, k); if (x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) { ctrlSel = i; ctrlSlot = k; ctrlActivate(i); return; } } }
      else { const yy = ctrlRowY(i); if (Math.abs(x - W / 2) < 150 && y > yy - 30 && y < yy + 10) { ctrlSel = i; ctrlActivate(i); return; } }
    }
    return;
  }
  if (state !== 'title' || menuMode === 'press') return;
  if (Math.hypot(e.clientX - (TOUCH.dx ?? e.clientX), e.clientY - (TOUCH.dy ?? e.clientY)) > 14) return; // a drag/scroll, not a tap
  const r = cv.getBoundingClientRect(), x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
  if (menuMode === 'stages') {
    const v = stageView(), gy0 = H * 0.36, gy1 = gy0 + Math.min(64, H * 0.085) * 5;
    if (y > gy0 && y < gy1 && (x < v.x0 || x > v.x0 + v.cw * v.VC)) { // the side arrows page through the worlds
      const nc = x < v.x0 ? Math.max(0, v.f - 1) : Math.min(v.NW - 1, v.f + v.VC); stageCol = nc; menuSel = nc * 5; Sound.fx('select'); return;
    }
    menuOpts().forEach((o, i) => { const c = stageCell(i); if (x > c.x && x < c.x + c.w && y > c.y && y < c.y + c.h) { menuSel = i; if (i < LEVELS.length) stageCol = Math.floor(i / 5); if (!o.dis) { Sound.fx('confirm'); o.go(); } else Sound.fx('bump'); } });
    return;
  }
  const op = menuOpts(), tp = menuTop(op.length); op.forEach((o, i) => { if (i < tp || i >= tp + MENU_ROWS) return; const yy = menuY0(op.length) + (i - tp) * menuGap(op.length); if (Math.abs(x - W * 0.36) < 210 && y > yy - 34 && y < yy + 8 && !o.dis) { menuSel = i; Sound.fx('confirm'); o.go(); } });
});

// boot
resize();
loadAll(async () => {
  try { await Promise.race([document.fonts.load(`64px 'Lilita One'`), new Promise(r => setTimeout(r, 2500))]); } catch (e) {}
  prepSprites(); blockArt(); buildLogo();
  const ld = document.getElementById('load'); ld.style.opacity = 0; setTimeout(() => ld.remove(), 500);
  setState('title'); menuMode = 'press';
  // debug hooks for automated testing
  if (CAP) Object.assign(window, { __cap: {
    step(dt = 1 / 60) { T += dt; pollInput(); update(dt); render(); if (window.__overlay) { ctx.setTransform(SC, 0, 0, SC, 0, 0); window.__overlay(ctx, dt); } },
    reset() { transition = 0; nextAction = null; hitStop = 0; }, get save() { return save; },
    cam, txt, drawLogo, drawItem, giveGroove, giveStar, sparkle, IMG, SPR, MAPV, mapLevel, get W() { return W; }, get H() { return H; }, get T() { return T; }
  } });
  window.__retro = { openMap, drawDecor, setCtx: c => { const o = ctx; ctx = c; return o; }, get P() { return P; }, get L() { return L; }, get state() { return state; }, newGame, startLevel, setState, get game() { return game; } };
  if (!CAP) requestAnimationFrame(frame);
});
