// The Adventures of Retro — level data + builder
'use strict';
const THEMES = {
  hills: {
    far: 'l1_far', mid: 'l1_mid', music: 'l1',
    earth: '#e9a15b', band: '#c25a34', bandHi: '#f6c58a', speck: '#a8462a',
    top: '#5ed23c', topHi: '#b6f56a', topLo: '#2b8f2a', lip: '#3aa82e',
    sky: ['#4fa3ff', '#bfe6ff'], haze: 'rgba(200,232,255,', hills: ['#7ccf6a', '#4fae5a'],
    sun: [0.78, 0.12], sunCol: 'rgba(255,244,200,', fg: '#1d5a2a', grade: 'rgba(255,220,160,0.06)'
  },
  canyon: {
    far: 'l2_far', mid: 'l2_mid', music: 'l2',
    earth: '#c4553a', band: '#8e2f24', bandHi: '#e88a5a', speck: '#6e2018',
    top: '#f1b867', topHi: '#ffe2a0', topLo: '#b9763a', lip: '#d4914a',
    sky: ['#ff7a7a', '#ffd29a'], haze: 'rgba(255,170,140,', hills: ['#c0603f', '#93402e'],
    sun: [0.52, 0.26], sunCol: 'rgba(255,214,150,', fg: '#4a1a18', grade: 'rgba(255,120,80,0.07)'
  }
};

function buildLevel(id) {
  const L = {
    id, chunks: [], rects: [], plats: [], movers: [], items: [], enemies: [], springs: [], pads: [],
    loops: [], decor: [], cps: [], goal: null, boss: null, start: { x: 120, y: 560 }, width: 10000,
    deathY: 1150, camBottom: 780, camTop: -900
  };
  const step = 8;
  const G = pts => {
    const x0 = pts[0][0], x1 = pts[pts.length - 1][0], n = Math.floor((x1 - x0) / step) + 1;
    const ys = new Float32Array(n); let j = 0;
    for (let i = 0; i < n; i++) {
      const x = x0 + i * step;
      while (j < pts.length - 2 && x > pts[j + 1][0]) j++;
      const a = pts[j], b = pts[j + 1], t = Math.min(1, Math.max(0, (x - a[0]) / (b[0] - a[0])));
      const mode = b[2] || 'c';
      const s = mode === 'l' ? t : mode === 'q' ? t * t : mode === 'o' ? t * (2 - t) : (1 - Math.cos(Math.PI * t)) / 2;
      ys[i] = a[1] + (b[1] - a[1]) * s;
    }
    const ch = { x0, x1: x0 + (n - 1) * step, ys, step, deco: [] };
    L.chunks.push(ch); return ch;
  };
  const gy = x => {
    for (const c of L.chunks) if (x >= c.x0 && x <= c.x1) {
      const f = (x - c.x0) / c.step, i = Math.floor(f), t = f - i;
      return c.ys[i] + ((c.ys[i + 1] ?? c.ys[i]) - c.ys[i]) * t;
    }
    return 600;
  };
  const it = (x, y, t = 'v') => L.items.push({ x, y, t, bx: x, by: y, ph: Math.random() * 6 });
  const row = (x, n, dx, t = 'v', off = 64, y) => { for (let i = 0; i < n; i++) it(x + i * dx, y ?? gy(x + i * dx) - off, t); };
  const arc = (x0, x1, h, n, t = 'v', y0) => {
    for (let i = 0; i < n; i++) {
      const u = i / (n - 1), x = x0 + (x1 - x0) * u;
      const base = y0 ?? gy(x) - 60; it(x, base - Math.sin(u * Math.PI) * h, t);
    }
  };
  const ring = (cx, cy, r, n, t = 'v') => { for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2; it(cx + Math.cos(a) * r, cy + Math.sin(a) * r, t); } };
  const B = (x, y, type, content) => L.rects.push({ x, y, w: 64, h: 64, type, content, bump: 0, alive: true });
  const BR = (x, y, n, type, content) => { for (let i = 0; i < n; i++) B(x + i * 64, y, type, content); };
  const stair = (x, n, base, dir = 1) => { for (let c = 0; c < n; c++) for (let r = 0; r <= c; r++) B(x + (dir > 0 ? c : n - 1 - c) * 64, base - 64 * (r + 1), 'stone'); };
  const P = (x, y, w, h, col) => L.plats.push({ x, y, w, h, col });
  const PG = (x, w, h, col) => { let m = 9999; for (let xx = x; xx <= x + w; xx += 8) m = Math.min(m, gy(xx)); P(x, m - h, w, h + 40, col); };
  const M = (x, y, w, dx, dy, per, ph = 0) => L.movers.push({ x, y, w, h: 26, bx: x, by: y, dx, dy, per, ph, vx: 0, vy: 0 });
  const S = (x, power = 1250, y) => L.springs.push({ x, y: y ?? gy(x), power, t: 0 });
  const D = (x, dir = 1) => L.pads.push({ x, y: gy(x), dir, cd: 0 });
  const O = (cx, r = 200) => { const cy = gy(cx) - r; L.loops.push({ cx, cy, r, cool: 0 }); return { cx, cy, r }; };
  const E = (type, x, y) => L.enemies.push({ type, x, y: y ?? gy(x), ax: x, ay: y ?? 0, vx: 0, vy: 0, dir: -1, state: 'walk', alive: true, t: Math.random() * 6 });
  const C = x => L.cps.push({ x, y: gy(x), on: false });
  const T = (x, type, s = 1, y) => L.decor.push({ x, y: y ?? gy(x) + 6, type, s, ph: Math.random() * 6 });

  if (id === 1) {
    L.name = 'Groove Hills'; L.zone = 'World 1-1'; L.theme = THEMES.hills; L.time = 300;
    // --- terrain ---
    G([[-300, 560], [1100, 560], [1450, 500], [1800, 560], [2250, 620], [3500, 620]]);
    G([[3950, 600], [6050, 600]]);
    G([[6050, 600], [6250, 520], [6900, 690], [7250, 690], [7560, 590, 'q']]);
    G([[7900, 620], [8460, 620]]);
    G([[9450, 600], [9800, 600], [10050, 560], [10350, 620], [11250, 620], [11600, 600], [13600, 600]]);
    // walls between 5900 and 6050 (step up)
    // --- start area ---
    T(-100, 'tree', 1.2); T(260, 'bush', 1); T(420, 'flowers', 1); T(980, 'tree', 0.9); T(1320, 'tree', 1.3);
    T(1650, 'bush', 1.2); T(2100, 'tree', 1.1); T(2450, 'cassette', 1); T(3380, 'tree', 1);
    row(420, 5, 60);
    B(640, 336, 'box', 'v'); B(704, 336, 'brick'); B(768, 336, 'box', 'mix'); B(832, 336, 'brick'); B(896, 336, 'box', 'v');
    B(768, 144, 'box', 'c');
    E('crt', 1050);
    arc(1250, 1650, 110, 7, 'v');
    E('crt', 1700);
    PG(1880, 192, 120, 'pink'); row(1912, 3, 64, 'c', 0, gy(1880) - 200);
    PG(2140, 128, 60, 'blue');
    D(2560, 1);
    row(2400, 3, 56, 'v');
    const lp = O(3000, 205); ring(lp.cx, lp.cy, 150, 12, 'v');
    T(3200, 'bush', 1.1);
    S(3420, 1380); it(3470, 210, 'g'); row(3520, 3, 50, 'v', 0, 240);
    // pit crossing
    P(3560, 540, 128, 34, 'blue'); P(3760, 470, 128, 34, 'yellow');
    E('bat', 3700, 0); L.enemies[L.enemies.length - 1].ay = 360;
    row(3580, 2, 60, 'v', 0, 480); row(3780, 2, 60, 'v', 0, 410);
    // --- block fortress ---
    T(4050, 'tree', 1); T(4600, 'flowers', 1.2); T(5200, 'tree', 1.4); T(5650, 'vinylprop', 1);
    B(4200, 376, 'box', 'v'); B(4264, 376, 'brick'); B(4328, 376, 'box', 'c'); B(4392, 376, 'brick'); B(4456, 376, 'box', 'v');
    BR(4264, 184, 3, 'brick'); it(4328, 130, 't');
    E('pad', 4550); E('pad', 4760); E('crt', 4900);
    stair(5000, 3, 600);
    P(5192, 408, 256, 34, 'green'); row(5220, 4, 56, 'v', 0, 360);
    stair(5448, 3, 600, -1);
    C(5700);
    // --- speed run downhill + ramp jump ---
    row(6300, 6, 70, 'v', 60);
    D(6950, 1); D(7100, 1);
    arc(7600, 7880, 170, 6, 'v', 520);
    T(6400, 'tree', 1.2); T(7000, 'bush', 1); T(8300, 'tree', 1);
    // --- moving cassette platforms over the pit ---
    B(8396, 556, 'stone');
    M(8520, 560, 170, 0, 120, 3.2); M(8800, 470, 170, 220, 0, 4); M(9230, 540, 170, 0, 140, 3.4, 1.5);
    E('bat', 8820, 0); L.enemies[L.enemies.length - 1].ay = 300;
    E('bat', 9150, 0); L.enemies[L.enemies.length - 1].ay = 330;
    row(8560, 2, 60, 'v', 0, 470); row(8850, 3, 50, 'c', 0, 380); row(9270, 2, 60, 'v', 0, 450);
    // --- second act: high road ---
    T(9550, 'tree', 1.1); T(10000, 'flowers', 1); T(10900, 'tree', 1.3); T(11400, 'cassette', 1.2);
    S(9650, 1500);
    P(9720, 260, 160, 34, 'pink'); P(9950, 220, 160, 34, 'blue'); P(10200, 260, 200, 34, 'yellow');
    row(9740, 3, 50, 'v', 0, 210); row(9970, 3, 50, 'v', 0, 170); it(10300, 160, 'g');
    E('crt', 9900);
    D(10450, 1);
    const lp2 = O(10780, 200); ring(lp2.cx, lp2.cy, 145, 12, 'v');
    E('pad', 11150);
    B(11300, 416, 'box', 'glasses'); B(11364, 416, 'brick'); B(11236, 416, 'brick');
    E('crt', 11550); E('crt', 11650); E('crt', 11760); E('pad', 11850);
    row(11500, 6, 60, 'v');
    // --- end staircase + goal ---
    stair(12000, 7, 600);
    it(12560, 120, 'g'); row(12460, 3, 60, 'v', 0, 200);
    C(10000);
    T(12700, 'tree', 1.2); T(13200, 'tree', 1);
    L.goal = { x: 12850, y: gy(12850), hit: false, t: 0 };
    L.width = 13400;
    L.cps.sort((a, b) => a.x - b.x);
  } else {
    L.name = 'Cassette Canyon'; L.zone = 'World 1-2'; L.theme = THEMES.canyon; L.time = 400;
    G([[-300, 560], [700, 560], [1100, 500], [1400, 560], [1900, 650], [2150, 650], [2420, 540, 'q']]);
    T(-60, 'cactus', 1); T(330, 'rock', 1); T(800, 'cactus', 1.2); T(1500, 'rock', 1.3); T(1800, 'cactus', 0.9);
    row(300, 5, 60); B(560, 336, 'box', 'v'); B(624, 336, 'box', 'mix'); B(688, 336, 'box', 'v');
    E('crt', 900); E('bat', 1300, 0); L.enemies[L.enemies.length - 1].ay = 340;
    D(1950, 1); arc(2450, 2780, 200, 7, 'v', 480);
    // canyon floor
    G([[2800, 600], [3500, 600], [3800, 740], [4100, 600], [4400, 600]]); // half-pipe
    row(3650, 5, 50, 'v', 40);
    E('pad', 3300); E('crt', 4250);
    // plateau with walls (needs spring)
    G([[4400, 600], [4520, 600]]);
    G([[4520, 420], [5200, 420]]);
    S(4460, 1250);
    row(4600, 6, 60, 'v'); E('crt', 4900);
    B(4800, 228, 'box', 'c'); B(4864, 228, 'brick'); B(4928, 228, 'box', 'v');
    G([[5200, 600], [5900, 600]]);
    E('pad', 5500); T(5400, 'cactus', 1.1); T(5700, 'rock', 1);
    C(5750);
    // big loop valley
    G([[5900, 600], [6200, 640], [6900, 640], [7200, 600], [7400, 560]]);
    D(6250, 1); const lp = O(6600, 210); ring(lp.cx, lp.cy, 155, 12, 'v');
    T(6950, 'cassette', 1.3);
    // floating pastel tower + bats over pit
    P(7500, 500, 140, 34, 'pink'); P(7720, 420, 140, 34, 'blue'); P(7950, 350, 140, 34, 'yellow'); P(8200, 440, 160, 34, 'green');
    row(7520, 2, 60, 'v', 0, 450); row(7740, 2, 60, 'v', 0, 370); it(8020, 200, 'g'); row(8220, 3, 50, 'c', 0, 390);
    E('bat', 7800, 0); L.enemies[L.enemies.length - 1].ay = 280;
    E('bat', 8100, 0); L.enemies[L.enemies.length - 1].ay = 250;
    G([[8450, 600], [9000, 600], [9400, 520], [9800, 600], [10200, 600]]);
    B(8700, 376, 'box', 'glasses'); BR(8764, 376, 2, 'brick');
    E('crt', 9050); E('crt', 9150); E('pad', 9600); E('crt', 9900);
    arc(9100, 9700, 120, 9, 'v');
    // moving platforms + golden cart below
    M(10300, 540, 170, 240, 0, 4.2); M(10780, 470, 170, 0, 150, 3.4);
    it(10600, 330, 'g'); row(10340, 3, 55, 'v', 0, 470);
    G([[11050, 600], [11800, 600]]);
    C(11200); T(11400, 'cactus', 1.2); T(11650, 'rock', 1.2);
    S(11500, 1250); row(11500, 1, 0, 't', 0, 200);
    // boss arena
    G([[11800, 600], [13600, 600]]);
    T(12100, 'rock', 1.4); T(13300, 'cactus', 1.3);
    L.boss = { arena: [12000, 13360], trigger: 12250, x: 12950, y: -200, hp: 6, state: 'wait', t: 0, vx: 0, vy: 0, dir: -1, flash: 0, alive: true, shots: [], waves: [] };
    L.goal = null; L.goalX = 12950;
    L.width = 13400;
  }
  L.gy = gy;
  // auto-decorate terrain tops (grass blades / flowers / pebbles)
  for (const c of L.chunks) {
    for (let x = c.x0 + 10; x < c.x1 - 10; x += 14 + Math.random() * 22) {
      const r = Math.random();
      c.deco.push({ x, k: r < 0.72 ? 0 : r < 0.9 ? 1 : 2, s: 0.7 + Math.random() * 0.6, hue: Math.random() });
    }
  }
  return L;
}
