// The Adventures of Retro — level data + builder
'use strict';
const THEMES = {
  hills: {
    far: 'l1_far', mid: 'l1_mid', music: 'l1',
    earth: '#e9a15b', band: '#c25a34', bandHi: '#f6c58a', speck: '#a8462a',
    top: '#5ed23c', topHi: '#b6f56a', topLo: '#2b8f2a', lip: '#3aa82e',
    sky: ['#4fa3ff', '#bfe6ff'], haze: 'rgba(200,232,255,', hills: ['#7ccf6a', '#4fae5a'],
    sun: [0.78, 0.12], sunCol: 'rgba(255,244,200,', fg: '#1d5a2a', grade: 'rgba(255,220,160,0.06)', flora: 'flowers'
  },
  canyon: {
    far: 'l2_far', mid: 'l2_mid', music: 'l2',
    earth: '#c4553a', band: '#8e2f24', bandHi: '#e88a5a', speck: '#6e2018',
    top: '#f1b867', topHi: '#ffe2a0', topLo: '#b9763a', lip: '#d4914a',
    sky: ['#ff7a7a', '#ffd29a'], haze: 'rgba(255,170,140,', hills: ['#c0603f', '#93402e'],
    sun: [0.52, 0.26], sunCol: 'rgba(255,214,150,', fg: '#4a1a18', grade: 'rgba(255,120,80,0.07)', flora: 'pebbles'
  },
  neon: {
    far: 'l3_far', mid: 'l3_mid', music: 'l3', pattern: 'grid',
    earth: '#2a1650', band: '#ff3dd0', bandHi: '#7af6ff', speck: '#140a2c',
    top: '#3b2a78', topHi: '#7af6ff', topLo: '#22164a', lip: '#ff3dd0', glowEdge: true,
    sky: ['#1a0a3a', '#5a1a7a'], haze: 'rgba(120,40,190,', hills: ['#2a1458', '#120830'],
    sun: [0.5, 0.42], sunCol: 'rgba(255,110,220,', fg: '#07031a', grade: 'rgba(60,0,110,0.1)', flora: 'lights'
  },
  snow: {
    far: 'l4_far', mid: 'l4_mid', music: 'l4', ice: true, weather: 'snow',
    earth: '#86a6d4', band: '#5c79ac', bandHi: '#dcefff', speck: '#3e5583',
    top: '#eef8ff', topHi: '#ffffff', topLo: '#a9c8e8', lip: '#d4eaff',
    sky: ['#8fb4e8', '#ffd6e6'], haze: 'rgba(235,242,255,', hills: ['#d2e3f7', '#a7c2e4'],
    sun: [0.45, 0.3], sunCol: 'rgba(255,225,235,', fg: '#22385c', grade: 'rgba(170,200,255,0.06)', flora: 'snow'
  },
  castle: {
    far: 'l5_far', mid: 'l5_mid', music: 'l5', pattern: 'bricks', weather: 'embers',
    earth: '#40364a', band: '#1e1724', bandHi: '#8a7590', speck: '#352c3e',
    top: '#5d4d66', topHi: '#a690ad', topLo: '#2a2030', lip: '#463a50',
    sky: ['#2a0a1a', '#6a1a1a'], haze: 'rgba(255,70,50,', hills: ['#3a1424', '#1c0810'],
    sun: [0.32, 0.62], sunCol: 'rgba(255,90,50,', fg: '#10050a', grade: 'rgba(255,40,20,0.07)', flora: 'rubble'
  }
};
const LEVELS = ['Groove Hills', 'Cassette Canyon', 'Neon Arcade', 'Frosty Floppy Peaks', 'Cartridge Castle'];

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
  } else if (id === 2) {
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
    L.boss = { name: 'ARCADE BRUTE', img: 'e_boss', spd: 140, shotN: 1, arena: [12000, 13360], trigger: 12250, x: 12950, y: -200, hp: 5, state: 'wait', t: 0, vx: 0, vy: 0, dir: -1, flash: 0, alive: true, shots: [], waves: [] };
    L.goal = null; L.goalX = 12950;
    L.width = 13400;
  } else if (id === 3) {
    L.name = 'Neon Arcade'; L.zone = 'World 1-3'; L.theme = THEMES.neon; L.time = 360;
    G([[-300, 560], [900, 560], [1300, 640], [2000, 640], [2300, 540, 'q']]);
    T(-80, 'lamp', 1); T(300, 'cab', 1, 566); T(700, 'lamp', 1, 566); T(1150, 'cab', 1.1); T(2150, 'lamp', 1);
    row(320, 4, 60); B(520, 356, 'box', 'v'); B(584, 356, 'box', 'mix'); B(648, 356, 'brick'); B(712, 356, 'box', 'c');
    E('hop', 820); D(1000, 1);
    const lp = O(1650, 200); ring(lp.cx, lp.cy, 148, 12, 'v');
    arc(2330, 2460, 130, 4, 'v', 440);
    M(2440, 520, 160, 0, 140, 3); M(2690, 430, 160, 200, 0, 3.6); M(3080, 520, 160, 0, -150, 3.2);
    row(2470, 2, 60, 'v', 0, 430); row(2740, 3, 50, 'c', 0, 340);
    E('bat', 2850, 0); L.enemies[L.enemies.length - 1].ay = 300;
    G([[3300, 600], [4300, 600]]);
    T(3400, 'cab', 1.2); T(3800, 'lamp', 1.1); T(4200, 'cab', 1);
    B(3520, 376, 'brick'); B(3584, 376, 'box', 'v'); B(3648, 376, 'brick'); B(3584, 184, 'box', 'c');
    E('crt', 3700); E('hop', 3900); E('pad', 4100);
    S(4230, 1480);
    P(4320, 250, 150, 34, 'pink'); P(4560, 200, 150, 34, 'blue'); P(4800, 250, 150, 34, 'pink');
    row(4340, 3, 50, 'v', 0, 200); it(4635, 120, 'g'); row(4820, 3, 50, 'v', 0, 200);
    G([[4300, 600], [4800, 600], [5200, 520], [5600, 600], [6200, 600]]);
    E('bat', 5000, 0); L.enemies[L.enemies.length - 1].ay = 360; E('crt', 5500); E('hop', 5800);
    arc(5000, 5400, 100, 7, 'v'); T(5300, 'lamp', 1); T(5700, 'cab', 1.1); C(5950);
    M(6300, 540, 160, 0, 150, 3); M(6560, 420, 160, 0, -110, 2.8, 1); M(6830, 500, 160, 220, 0, 3.5); M(7220, 460, 160, 0, 140, 3);
    row(6330, 2, 60, 'v', 0, 470); row(6590, 2, 60, 'v', 0, 350); row(6880, 3, 50, 'c', 0, 420); row(7250, 2, 60, 'v', 0, 390);
    E('bat', 6700, 0); L.enemies[L.enemies.length - 1].ay = 300; E('bat', 7100, 0); L.enemies[L.enemies.length - 1].ay = 320;
    G([[7450, 600], [8000, 600], [8300, 680], [8900, 680], [9200, 600], [9600, 600]]);
    T(7600, 'cab', 1); T(9300, 'lamp', 1.1);
    D(8340, 1); const lp2 = O(8600, 200); ring(lp2.cx, lp2.cy, 148, 12, 'v');
    E('hop', 9400);
    G([[9600, 600], [11300, 600]]);
    S(9760, 1380); BR(9900, 312, 4, 'brick'); it(10060, 120, 'g'); row(9920, 4, 64, 'v', 0, 250);
    B(10300, 376, 'box', 'glasses'); BR(10364, 376, 2, 'brick');
    E('crt', 10500); E('hop', 10650); E('crt', 10800); E('pad', 10950); E('hop', 11100);
    row(10500, 8, 70, 'v'); T(10200, 'cab', 1.1); T(11000, 'lamp', 1);
    P(11420, 500, 140, 34, 'blue'); it(11490, 380, 'g'); row(11440, 2, 60, 'v', 0, 450);
    G([[11700, 620], [13400, 620]]);
    stair(12100, 5, 620); C(11800);
    T(12700, 'cab', 1.2); T(13100, 'lamp', 1);
    L.goal = { x: 12850, y: 620, hit: false, t: 0 };
    L.width = 13400;
  } else if (id === 4) {
    L.name = 'Frosty Floppy Peaks'; L.zone = 'World 1-4'; L.theme = THEMES.snow; L.time = 380;
    G([[-300, 540], [800, 540], [1200, 610], [1600, 560], [2200, 650], [2600, 650], [2900, 540, 'q']]);
    T(-60, 'pine', 1); T(380, 'snowman', 1); T(1000, 'pine', 1.2); T(1450, 'pine', 0.9); T(2400, 'pine', 1.1);
    row(300, 4, 60); B(520, 336, 'box', 'v'); B(584, 336, 'brick'); B(648, 336, 'box', 'mix');
    E('hop', 900); E('pad', 1400); D(2350, 1); arc(2950, 3300, 190, 6, 'v', 470);
    G([[3350, 600], [4450, 600]]);
    T(3500, 'pine', 1.2); T(4000, 'snowman', 0.9);
    B(3700, 376, 'box', 'c'); B(3764, 376, 'brick'); B(3828, 376, 'box', 'v');
    E('pad', 3900); E('crt', 4150); C(3600);
    G([[4450, 400], [5350, 400]]); S(4390, 1260);
    row(4550, 7, 60, 'v'); E('hop', 4900); E('bat', 5000, 0); L.enemies[L.enemies.length - 1].ay = 220;
    it(5250, 100, 'g'); B(5186, 208, 'stone'); B(5250, 208, 'stone');
    G([[5350, 600], [5550, 640], [6300, 640], [6500, 600]]);
    D(5600, 1); const lp = O(5920, 200); ring(lp.cx, lp.cy, 148, 12, 'v'); T(6400, 'pine', 1.1);
    M(6600, 540, 170, 0, 130, 3.2); M(6880, 450, 170, 230, 0, 4); M(7320, 520, 170, 0, -140, 3.3, 1);
    row(6640, 2, 60, 'v', 0, 470); row(6930, 3, 55, 'c', 0, 370); row(7360, 2, 60, 'v', 0, 430);
    E('bat', 7000, 0); L.enemies[L.enemies.length - 1].ay = 300;
    G([[7600, 600], [8200, 600], [8600, 520], [9000, 600], [9800, 600], [10100, 740], [10400, 600], [11000, 600]]);
    T(7800, 'pine', 1.2); T(8800, 'snowman', 1); T(9500, 'pine', 1);
    E('pad', 8300); E('pad', 8450); E('hop', 9200); E('crt', 9600); C(9400);
    row(9950, 5, 50, 'v', 40); arc(8400, 8800, 110, 7, 'v');
    B(10600, 376, 'box', 'glasses'); BR(10664, 376, 2, 'brick'); E('crt', 10800);
    P(11080, 520, 150, 34, 'blue'); P(11300, 450, 150, 34, 'pink'); it(11375, 330, 'g');
    G([[11500, 600], [12900, 600]]);
    stair(11700, 6, 600); T(12500, 'pine', 1.2); T(12800, 'snowman', 1);
    L.goal = { x: 12400, y: 600, hit: false, t: 0 };
    L.width = 12900;
  } else {
    L.name = 'Cartridge Castle'; L.zone = 'World 1-5'; L.theme = THEMES.castle; L.time = 450;
    L.lava = 760; L.deathY = 900; L.camBottom = 840;
    G([[-300, 560], [900, 560]]);
    T(-60, 'torch', 1); T(300, 'pillar', 1); T(650, 'torch', 1); T(850, 'pillar', 0.9);
    row(250, 4, 60); B(450, 336, 'box', 'mix'); B(514, 336, 'brick'); B(578, 336, 'box', 'v'); E('crt', 750);
    P(990, 520, 120, 34, 'pink'); it(1050, 470, 'v');
    G([[1150, 600], [2000, 600]]);
    stair(1350, 3, 600); E('hop', 1650); E('crt', 1850); T(1600, 'torch', 1); B(1700, 312, 'box', 'c');
    M(2080, 540, 150, 0, 120, 3); M(2340, 480, 150, 180, 0, 3.2);
    row(2110, 2, 55, 'v', 0, 480); row(2390, 3, 50, 'v', 0, 420);
    E('bat', 2300, 0); L.enemies[L.enemies.length - 1].ay = 330;
    G([[2700, 560], [3000, 560], [3400, 640], [4100, 640], [4400, 560]]);
    T(2800, 'pillar', 1); D(3450, 1); const lp = O(3750, 200); ring(lp.cx, lp.cy, 148, 12, 'v'); T(4300, 'torch', 1);
    P(4520, 520, 140, 34, 'pink'); E('bat', 4600, 0); L.enemies[L.enemies.length - 1].ay = 360; it(4590, 420, 'g');
    G([[4800, 600], [5800, 600]]);
    BR(5000, 432, 9, 'brick'); B(5256, 432, 'box', 'v'); E('pad', 5150); E('pad', 5450); E('hop', 5700);
    row(5040, 8, 64, 'v', 50); T(4900, 'torch', 1); T(5600, 'pillar', 1); C(5750);
    M(5880, 520, 150, 0, 140, 3); M(6130, 440, 150, 0, -140, 3, 1.5); M(6380, 520, 150, 220, 0, 3.5); M(6760, 460, 150, 0, 120, 3);
    row(5910, 2, 55, 'v', 0, 460); row(6160, 2, 55, 'v', 0, 330); row(6430, 3, 50, 'c', 0, 450); row(6790, 2, 55, 'v', 0, 400);
    E('bat', 6250, 0); L.enemies[L.enemies.length - 1].ay = 300; E('bat', 6650, 0); L.enemies[L.enemies.length - 1].ay = 330;
    G([[6950, 600], [7600, 600], [8000, 500], [8400, 600], [9000, 600]]);
    T(7100, 'torch', 1); T(7800, 'pillar', 1.1); T(8700, 'torch', 1);
    E('hop', 7300); E('crt', 7500); E('bat', 8000, 0); L.enemies[L.enemies.length - 1].ay = 330; E('crt', 8600); E('hop', 8800);
    B(7400, 376, 'box', 'glasses'); arc(7700, 8300, 110, 9, 'v');
    P(9100, 500, 130, 34, 'blue'); row(9120, 2, 50, 'v', 0, 450);
    G([[9300, 600], [10050, 600]]);
    T(9500, 'torch', 1); B(9600, 336, 'box', 'mix'); C(9800); S(9450, 1350); it(9450, 140, 't');
    G([[10050, 600], [11600, 600]]);
    T(10100, 'pillar', 1.2); T(11500, 'pillar', 1.2); T(10500, 'torch', 1); T(11100, 'torch', 1);
    L.boss = { name: 'GLITCH KING', img: 'e_king', spd: 190, shotN: 2, double: true, jumpV: 1250, arena: [10150, 11500], trigger: 10380, x: 11150, y: -200, hp: 9, state: 'wait', t: 0, vx: 0, vy: 0, dir: -1, flash: 0, alive: true, shots: [], waves: [] };
    L.goal = null; L.goalX = 11150;
    L.width = 11600;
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
