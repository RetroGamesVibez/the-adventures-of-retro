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
  },
  beach: {
    far: 'l6_far', mid: 'l6_mid', music: 'l6',
    earth: '#f2cf8a', band: '#d9a85e', bandHi: '#fff0c4', speck: '#c08c48',
    top: '#ffe7a8', topHi: '#fff8dc', topLo: '#e0b060', lip: '#f0c878',
    sky: ['#3cb6ff', '#c8f4ff'], haze: 'rgba(210,245,255,', hills: ['#6fd6c8', '#3fb0a8'],
    sun: [0.7, 0.14], sunCol: 'rgba(255,250,210,', fg: '#1a6a5a', grade: 'rgba(255,230,170,0.06)', flora: 'pebbles'
  },
  sunset: {
    far: 'l12_far', mid: 'l12_mid', music: 'l6',
    earth: '#c9845a', band: '#9a4e4a', bandHi: '#ffc08a', speck: '#7a3a3a',
    top: '#ffcf8a', topHi: '#fff0c8', topLo: '#d08a5a', lip: '#e8a070',
    sky: ['#6a2a7a', '#ffb07a'], haze: 'rgba(255,170,190,', hills: ['#8a4a8a', '#4a2a5a'],
    sun: [0.62, 0.42], sunCol: 'rgba(255,190,140,', fg: '#2a1030', grade: 'rgba(255,120,160,0.07)', flora: 'pebbles'
  },
  bayou: {
    far: 'l13_far', mid: 'l13_mid', music: 'l9',
    earth: '#4a4a2e', band: '#2e321e', bandHi: '#8a8a52', speck: '#22261a',
    top: '#6a9a3a', topHi: '#b8e07a', topLo: '#3a5a22', lip: '#4e7a2e',
    sky: ['#0e3a34', '#8ac89a'], haze: 'rgba(150,220,170,', hills: ['#1e4a3a', '#0e2a22'],
    sun: [0.55, 0.3], sunCol: 'rgba(220,255,170,', fg: '#06180f', grade: 'rgba(40,140,90,0.08)', flora: 'flowers'
  },
  jungle: {
    far: 'l7_far', mid: 'l7_mid', music: 'l2',
    earth: '#7a4f2e', band: '#4e301c', bandHi: '#a8744a', speck: '#3a2414',
    top: '#3fbf4a', topHi: '#9cf06a', topLo: '#1f7a32', lip: '#2e9a3c',
    sky: ['#3f9a7a', '#d8f0b0'], haze: 'rgba(200,240,200,', hills: ['#2f8a4a', '#1c5a34'],
    sun: [0.6, 0.1], sunCol: 'rgba(240,255,190,', fg: '#0c3a1c', grade: 'rgba(120,220,120,0.06)', flora: 'flowers'
  },
  factory: {
    far: 'l8_far', mid: 'l8_mid', music: 'l5', pattern: 'bricks',
    earth: '#5a4a46', band: '#33282a', bandHi: '#9a7a62', speck: '#2a2022',
    top: '#b87a3a', topHi: '#f0b060', topLo: '#6a4020', lip: '#8a5a2a',
    sky: ['#4a2a1a', '#e08a3a'], haze: 'rgba(255,170,90,', hills: ['#5a3a2a', '#2a1a14'],
    sun: [0.4, 0.4], sunCol: 'rgba(255,170,80,', fg: '#1a0e08', grade: 'rgba(255,140,40,0.07)', flora: 'rubble', weather: 'embers'
  },
  haunted: {
    far: 'l9_far', mid: 'l9_mid', music: 'l7',
    earth: '#3a3050', band: '#221a34', bandHi: '#6a5a8a', speck: '#1a1428',
    top: '#5a7a5a', topHi: '#9ad08a', topLo: '#2a3a2a', lip: '#3a5a3a',
    sky: ['#1a1038', '#5a3a7a'], haze: 'rgba(160,120,220,', hills: ['#2a2048', '#140e28'],
    sun: [0.72, 0.16], sunCol: 'rgba(220,220,255,', fg: '#08060f', grade: 'rgba(90,40,160,0.09)', flora: 'rubble'
  },
  space: {
    far: 'l10_far', mid: 'l10_mid', music: 'l3', pattern: 'grid', lowGrav: 0.72,
    earth: '#4a4a70', band: '#7af6ff', bandHi: '#c0c8ff', speck: '#2a2a48',
    top: '#8a8ab8', topHi: '#e0e4ff', topLo: '#4a4a78', lip: '#7af6ff', glowEdge: true,
    sky: ['#0a0a28', '#3a1a5a'], haze: 'rgba(120,90,220,', hills: ['#2a2a58', '#14143a'],
    sun: [0.3, 0.22], sunCol: 'rgba(160,240,255,', fg: '#04041a', grade: 'rgba(40,20,120,0.08)', flora: 'lights'
  },
  manor: {
    far: 'l14_far', mid: 'l14_mid', music: 'l7', pattern: 'bricks',
    earth: '#4a3048', band: '#2a1a2e', bandHi: '#8a5a7a', speck: '#22142a',
    top: '#7a4a3a', topHi: '#c08a5a', topLo: '#4a2a22', lip: '#6a3a2e',
    sky: ['#0e2a30', '#3a6a6a'], haze: 'rgba(140,200,200,', hills: ['#2a2a40', '#141428'],
    sun: [0.5, 0.05], sunCol: 'rgba(200,255,240,', fg: '#08060f', grade: 'rgba(60,120,140,0.08)', flora: 'rubble'
  },
  starfield: {
    far: 'l15_far', mid: 'l15_mid', music: 'l3', pattern: 'grid', lowGrav: 0.72,
    earth: '#3a2a5a', band: '#ff7ad0', bandHi: '#ffd0f0', speck: '#1a1430',
    top: '#6a5aa0', topHi: '#d8c8ff', topLo: '#3a2a6a', lip: '#ff7ad0', glowEdge: true,
    sky: ['#0a0a28', '#2a1a4a'], haze: 'rgba(160,110,230,', hills: ['#2a2058', '#120c30'],
    sun: [0.68, 0.22], sunCol: 'rgba(255,200,140,', fg: '#04041a', grade: 'rgba(80,30,140,0.08)', flora: 'lights'
  },
  core: {
    far: 'l11_far', mid: 'l11_mid', music: 'l5', pattern: 'grid', weather: 'embers',
    earth: '#2a0a2a', band: '#ff2a5a', bandHi: '#ff9ad0', speck: '#14041a',
    top: '#4a1a4a', topHi: '#ff6aa0', topLo: '#22082a', lip: '#ff2a5a', glowEdge: true,
    sky: ['#14021a', '#5a0a2a'], haze: 'rgba(255,40,110,', hills: ['#3a0a2a', '#1a0414'],
    sun: [0.5, 0.36], sunCol: 'rgba(255,60,120,', fg: '#0a020a', grade: 'rgba(255,20,80,0.08)', flora: 'lights'
  },
  // ---------------- World 4: Neo Retro City ----------------
  skate: {
    far: 'l16_far', mid: 'l16_mid', music: 'lv16',
    earth: '#b8b4c8', band: '#8a86a0', bandHi: '#e8e4f4', speck: '#6a6680',
    top: '#d8d4e4', topHi: '#ffffff', topLo: '#9a96b0', lip: '#ff4ab0',
    sky: ['#3ab0ff', '#c8f0ff'], haze: 'rgba(210,240,255,', hills: ['#8ad0e8', '#5ab0d0'],
    sun: [0.8, 0.12], sunCol: 'rgba(255,250,220,', fg: '#2a3a5a', grade: 'rgba(255,220,170,0.05)', flora: 'pebbles'
  },
  metro: {
    far: 'l17_far', mid: 'l17_mid', music: 'lv17', pattern: 'bricks',
    earth: '#4a3a4a', band: '#2a2030', bandHi: '#ffb02e', speck: '#1a1420',
    top: '#e8e0d0', topHi: '#ffffff', topLo: '#a09888', lip: '#ffb02e',
    sky: ['#1a1428', '#4a3048'], haze: 'rgba(255,200,140,', hills: ['#3a2a3a', '#1a1220'],
    sun: [0.5, 0.2], sunCol: 'rgba(255,220,160,', fg: '#0a0610', grade: 'rgba(255,170,60,0.06)', flora: 'rubble'
  },
  rooftop: {
    far: 'l18_far', mid: 'l18_mid', music: 'lv18', pattern: 'grid',
    earth: '#3a2a5a', band: '#ff3d9e', bandHi: '#ffb0e0', speck: '#1a1030',
    top: '#5a4a7a', topHi: '#c8b0ff', topLo: '#2a1a4a', lip: '#ff3d9e', glowEdge: true,
    sky: ['#1a0a3a', '#ff5a9e'], haze: 'rgba(255,120,200,', hills: ['#3a1a5a', '#1a0a30'],
    sun: [0.7, 0.3], sunCol: 'rgba(255,140,200,', fg: '#08041a', grade: 'rgba(160,40,200,0.07)', flora: 'lights'
  },
  disco: {
    far: 'l19_far', mid: 'l19_mid', music: 'lv19', pattern: 'grid',
    earth: '#1a0a2a', band: '#ffd447', bandHi: '#fff3b0', speck: '#0a0414',
    top: '#3a1a5a', topHi: '#ff8af0', topLo: '#1a0a2a', lip: '#7af6ff', glowEdge: true,
    sky: ['#0a0418', '#4a0a5a'], haze: 'rgba(200,90,255,', hills: ['#2a0a3a', '#14041e'],
    sun: [0.5, 0.15], sunCol: 'rgba(255,200,255,', fg: '#04020a', grade: 'rgba(200,40,255,0.08)', flora: 'lights'
  },
  mall: {
    far: 'l20_far', mid: 'l20_mid', music: 'lv20', pattern: 'bricks',
    earth: '#e8c8a8', band: '#c89878', bandHi: '#fff0dc', speck: '#a87858',
    top: '#f4ece0', topHi: '#ffffff', topLo: '#c8b8a0', lip: '#ff7a5a',
    sky: ['#5ac0ff', '#e0f4ff'], haze: 'rgba(255,240,220,', hills: ['#e8d0b8', '#c8a888'],
    sun: [0.5, 0.08], sunCol: 'rgba(255,250,230,', fg: '#5a3a2a', grade: 'rgba(255,230,200,0.05)', flora: 'none'
  },
  // ---------------- World 5: Wild Frontier ----------------
  cavern: {
    far: 'l21_far', mid: 'l21_mid', music: 'lv21',
    earth: '#3a3048', band: '#2a2038', bandHi: '#6af0e0', speck: '#1a1428',
    top: '#4a4060', topHi: '#8ae8ff', topLo: '#2a2040', lip: '#3ad0c0', glowEdge: true,
    sky: ['#0a1a24', '#1a4a50'], haze: 'rgba(90,220,220,', hills: ['#1a3040', '#0a1820'],
    sun: [0.75, 0.3], sunCol: 'rgba(120,255,240,', fg: '#04080c', grade: 'rgba(40,200,200,0.07)', flora: 'rubble'
  },
  volcano: {
    far: 'l22_far', mid: 'l22_mid', music: 'lv22', weather: 'embers',
    earth: '#3a1a1a', band: '#ff5a1a', bandHi: '#ffb05a', speck: '#1a0808',
    top: '#4a2a2a', topHi: '#ff8a4a', topLo: '#2a1010', lip: '#ff5a1a', glowEdge: true,
    sky: ['#3a0a0a', '#ff6a2a'], haze: 'rgba(255,110,50,', hills: ['#5a1a10', '#2a0a08'],
    sun: [0.3, 0.25], sunCol: 'rgba(255,120,40,', fg: '#100404', grade: 'rgba(255,60,20,0.08)', flora: 'rubble'
  },
  thunder: {
    far: 'l23_far', mid: 'l23_mid', music: 'lv23', weather: 'snow',
    earth: '#5a6070', band: '#3a4050', bandHi: '#a8b8d0', speck: '#2a3040',
    top: '#6a9a6a', topHi: '#b0e0a0', topLo: '#3a6a4a', lip: '#4a7a5a',
    sky: ['#1a2a40', '#5a7090'], haze: 'rgba(180,200,230,', hills: ['#3a4a60', '#1a2a3a'],
    sun: [0.6, 0.1], sunCol: 'rgba(220,240,255,', fg: '#0a1420', grade: 'rgba(120,150,220,0.07)', flora: 'pebbles'
  },
  pyramid: {
    far: 'l24_far', mid: 'l24_mid', music: 'lv24', pattern: 'bricks',
    earth: '#d8a85a', band: '#a8783a', bandHi: '#ffe0a0', speck: '#8a5a2a',
    top: '#f0c87a', topHi: '#fff0c0', topLo: '#b88a4a', lip: '#c8904a',
    sky: ['#ff9a4a', '#ffe0a0'], haze: 'rgba(255,210,150,', hills: ['#e0a860', '#b87838'],
    sun: [0.7, 0.2], sunCol: 'rgba(255,240,180,', fg: '#4a2a10', grade: 'rgba(255,180,80,0.06)', flora: 'pebbles'
  },
  sky: {
    far: 'l25_far', mid: 'l25_mid', music: 'lv25', pattern: 'bricks',
    earth: '#8a5a2a', band: '#5a3a14', bandHi: '#f0c87a', speck: '#3a2410',
    top: '#c8955a', topHi: '#ffe0a0', topLo: '#8a5a2a', lip: '#ffd447',
    sky: ['#ffb05a', '#fff0c8'], haze: 'rgba(255,230,190,', hills: ['#ffe0c0', '#f0c090'],
    sun: [0.55, 0.12], sunCol: 'rgba(255,245,200,', fg: '#3a2410', grade: 'rgba(255,200,120,0.06)', flora: 'none'
  },
  // ---------------- World 6: The Source ----------------
  badlands: {
    far: 'l26_far', mid: 'l26_mid', music: 'lv26', pattern: 'grid',
    earth: '#c8603a', band: '#8a3a20', bandHi: '#ffa060', speck: '#6a2a14',
    top: '#3ad07a', topHi: '#a0ffb0', topLo: '#1a8a4a', lip: '#2ab060',
    sky: ['#ff7a5a', '#ffd0a0'], haze: 'rgba(255,170,120,', hills: ['#c0603f', '#8a3a24'],
    sun: [0.3, 0.2], sunCol: 'rgba(255,220,150,', fg: '#3a1408', grade: 'rgba(255,120,60,0.06)', flora: 'pebbles'
  },
  circuit: {
    far: 'l27_far', mid: 'l27_mid', music: 'lv27', pattern: 'grid',
    earth: '#2a1a4a', band: '#ff4ad8', bandHi: '#7af6ff', speck: '#140a2a',
    top: '#3a2a6a', topHi: '#a0f0ff', topLo: '#1a0a3a', lip: '#7af6ff', glowEdge: true,
    sky: ['#2a0a5a', '#ff7ad0'], haze: 'rgba(200,120,255,', hills: ['#4a2a7a', '#2a1050'],
    sun: [0.65, 0.3], sunCol: 'rgba(255,170,220,', fg: '#0a0420', grade: 'rgba(160,60,255,0.07)', flora: 'lights'
  },
  tapes: {
    far: 'l28_far', mid: 'l28_mid', music: 'lv28', pattern: 'bricks',
    earth: '#6a4a2a', band: '#3a2a1a', bandHi: '#ffd447', speck: '#2a1a0a',
    top: '#a07a4a', topHi: '#ffe08a', topLo: '#5a3a1a', lip: '#ffd447',
    sky: ['#1a1030', '#6a3a5a'], haze: 'rgba(255,200,140,', hills: ['#3a2a3a', '#1a1220'],
    sun: [0.5, 0.15], sunCol: 'rgba(255,210,140,', fg: '#0a0608', grade: 'rgba(255,180,80,0.06)', flora: 'rubble'
  },
  paint: {
    far: 'l29_far', mid: 'l29_mid', music: 'lv29',
    earth: '#f4e8d8', band: '#ff4ab0', bandHi: '#ffe066', speck: '#3ad0ff',
    top: '#ffffff', topHi: '#ffffff', topLo: '#d8c8b8', lip: '#7dff8a',
    sky: ['#ffb0d0', '#fff0c0'], haze: 'rgba(255,230,240,', hills: ['#ffd0e0', '#f0a8c8'],
    sun: [0.7, 0.15], sunCol: 'rgba(255,250,220,', fg: '#5a2a4a', grade: 'rgba(255,200,230,0.05)', flora: 'flowers'
  },
  source: {
    far: 'l30_far', mid: 'l30_mid', music: 'lv30', pattern: 'grid', weather: 'embers',
    earth: '#140a2a', band: '#7af6ff', bandHi: '#ffffff', speck: '#0a0418',
    top: '#2a1a4a', topHi: '#7af6ff', topLo: '#140a2a', lip: '#ff4ad8', glowEdge: true,
    sky: ['#05020f', '#2a0a4a'], haze: 'rgba(120,200,255,', hills: ['#1a0a3a', '#0a0420'],
    sun: [0.5, 0.3], sunCol: 'rgba(160,240,255,', fg: '#02010a', grade: 'rgba(80,40,200,0.08)', flora: 'lights'
  },
  // ---- Worlds 7-11 ----
  kelp: {
    far: 'l31_far', mid: 'l31_mid', music: 'lv31', earth: '#2a6a6a', band: '#1a4a5a', bandHi: '#7af0e0', speck: '#123a40', top: '#3aa08a', topHi: '#9af0d0', topLo: '#1a5a50', lip: '#ff9ab0', sky: ['#0a3a5a', '#3aa0b0'], haze: 'rgba(160,240,255,', hills: ['#1a5a6a', '#0a3a4a'], sun: [0.5, 0.05], sunCol: 'rgba(200,250,255,', fg: '#021a20', grade: 'rgba(60,200,220,0.07)', flora: 'flowers'
  },
  sunken: {
    far: 'l32_far', mid: 'l32_mid', music: 'lv32', earth: '#1a3a5a', band: '#102a44', bandHi: '#ff7ad0', speck: '#0a1a30', top: '#2a5a7a', topHi: '#8ae0ff', topLo: '#14304a', lip: '#ff7ad0', sky: ['#040a24', '#1a4a7a'], haze: 'rgba(120,200,255,', hills: ['#12304a', '#081a30'], sun: [0.3, 0.08], sunCol: 'rgba(160,220,255,', fg: '#01060f', grade: 'rgba(40,120,220,0.08)', flora: 'lights', pattern: 'grid'
  },
  grotto: {
    far: 'l33_far', mid: 'l33_mid', music: 'lv33', earth: '#3a4a5a', band: '#2a3040', bandHi: '#6af0e0', speck: '#1a2030', top: '#4a7a7a', topHi: '#9affe8', topLo: '#2a4a4a', lip: '#6af0e0', sky: ['#0a1a2a', '#2a6a7a'], haze: 'rgba(150,255,240,', hills: ['#203a44', '#10202a'], sun: [0.6, 0.1], sunCol: 'rgba(180,255,240,', fg: '#040a10', grade: 'rgba(80,220,200,0.07)', flora: 'pebbles'
  },
  pipeline: {
    far: 'l34_far', mid: 'l34_mid', music: 'lv34', earth: '#6a5a3a', band: '#4a3a24', bandHi: '#ffd447', speck: '#2a2014', top: '#8a7a4a', topHi: '#ffe08a', topLo: '#4a3a1a', lip: '#7af0e0', sky: ['#062a4a', '#2a8ab0'], haze: 'rgba(160,230,255,', hills: ['#1a4a6a', '#0a2a40'], sun: [0.4, 0.06], sunCol: 'rgba(210,250,255,', fg: '#02101a', grade: 'rgba(60,180,220,0.06)', flora: 'pebbles', pattern: 'bricks'
  },
  lagoon: {
    far: 'l35_far', mid: 'l35_mid', music: 'lv35', earth: '#2a3a4a', band: '#1a2430', bandHi: '#7ad0ff', speck: '#10161e', top: '#3a5a5a', topHi: '#8ad8d0', topLo: '#1a3030', lip: '#ffd447', sky: ['#0a1020', '#3a4a6a'], haze: 'rgba(140,180,220,', hills: ['#1a2a3a', '#0a141e'], sun: [0.8, 0.2], sunCol: 'rgba(255,220,160,', fg: '#020408', grade: 'rgba(40,80,140,0.08)', flora: 'rubble'
  },
  blocks: {
    far: 'l36_far', mid: 'l36_mid', music: 'lv36', earth: '#f0c060', band: '#e04a4a', bandHi: '#ffffff', speck: '#3a6ae8', top: '#4ac060', topHi: '#9af08a', topLo: '#2a8a3a', lip: '#ffd447', sky: ['#5ab0ff', '#c8ecff'], haze: 'rgba(220,240,255,', hills: ['#8ad0a0', '#5ab080'], sun: [0.75, 0.15], sunCol: 'rgba(255,250,220,', fg: '#1a2a3a', grade: 'rgba(255,240,200,0.04)', flora: 'flowers', pattern: 'bricks'
  },
  domino: {
    far: 'l37_far', mid: 'l37_mid', music: 'lv37', earth: '#c8a070', band: '#8a5a30', bandHi: '#ffe0a0', speck: '#5a3a20', top: '#e8d0a0', topHi: '#fff0d0', topLo: '#a88050', lip: '#ff4a6a', sky: ['#3a2a4a', '#e8a070'], haze: 'rgba(255,220,180,', hills: ['#7a5a6a', '#4a3a4a'], sun: [0.3, 0.2], sunCol: 'rgba(255,230,180,', fg: '#1a1018', grade: 'rgba(255,200,140,0.06)', flora: 'pebbles'
  },
  workshop: {
    far: 'l38_far', mid: 'l38_mid', music: 'lv38', earth: '#8a5a3a', band: '#5a3a20', bandHi: '#ffd447', speck: '#3a2414', top: '#b8804a', topHi: '#ffd08a', topLo: '#6a4020', lip: '#d8b04a', sky: ['#2a1a14', '#8a5a3a'], haze: 'rgba(255,210,150,', hills: ['#4a3020', '#2a1a10'], sun: [0.5, 0.12], sunCol: 'rgba(255,220,150,', fg: '#0a0604', grade: 'rgba(255,180,90,0.07)', flora: 'rubble', pattern: 'bricks'
  },
  ballpit: {
    far: 'l39_far', mid: 'l39_mid', music: 'lv39', earth: '#ff8ab0', band: '#ff4a8a', bandHi: '#ffe066', speck: '#4ab0ff', top: '#7ad0ff', topHi: '#c8f0ff', topLo: '#3a8ad0', lip: '#ffe066', sky: ['#7ad0ff', '#fff0f8'], haze: 'rgba(255,240,250,', hills: ['#ffc0d8', '#ff9ac0'], sun: [0.7, 0.12], sunCol: 'rgba(255,255,230,', fg: '#3a1a3a', grade: 'rgba(255,220,240,0.04)', flora: 'flowers'
  },
  toyfort: {
    far: 'l40_far', mid: 'l40_mid', music: 'lv40', earth: '#4a4a7a', band: '#e04a4a', bandHi: '#ffd447', speck: '#2a2a4a', top: '#6a6aa0', topHi: '#b0b0ff', topLo: '#3a3a6a', lip: '#ffd447', sky: ['#2a1a3a', '#e0704a'], haze: 'rgba(255,200,170,', hills: ['#4a2a4a', '#2a1a2a'], sun: [0.5, 0.25], sunCol: 'rgba(255,200,140,', fg: '#0a0610', grade: 'rgba(255,140,100,0.06)', flora: 'pebbles', pattern: 'bricks'
  },
  cotton: {
    far: 'l41_far', mid: 'l41_mid', music: 'lv41', earth: '#ffd0e8', band: '#ffa0d0', bandHi: '#ffffff', speck: '#a0d0ff', top: '#ffffff', topHi: '#ffffff', topLo: '#ffd0e8', lip: '#a0e8ff', sky: ['#a0c8ff', '#ffe0f0'], haze: 'rgba(255,240,250,', hills: ['#ffd8f0', '#d8c8ff'], sun: [0.3, 0.15], sunCol: 'rgba(255,255,240,', fg: '#6a4a7a', grade: 'rgba(255,220,250,0.05)', flora: 'flowers'
  },
  coaster: {
    far: 'l42_far', mid: 'l42_mid', music: 'lv42', earth: '#d8703a', band: '#a04a2a', bandHi: '#ffd447', speck: '#6a2a1a', top: '#ff9a5a', topHi: '#ffd08a', topLo: '#a05a30', lip: '#ff4a8a', sky: ['#4a1a4a', '#ff9a5a'], haze: 'rgba(255,200,160,', hills: ['#8a3a4a', '#5a2a3a'], sun: [0.7, 0.3], sunCol: 'rgba(255,210,150,', fg: '#1a0810', grade: 'rgba(255,150,100,0.06)', flora: 'pebbles'
  },
  funhouse: {
    far: 'l43_far', mid: 'l43_mid', music: 'lv43', earth: '#5a2a7a', band: '#ffd447', bandHi: '#ffffff', speck: '#3a1a4a', top: '#8a4ab0', topHi: '#ff9ae0', topLo: '#4a2060', lip: '#ffd447', sky: ['#2a0a3a', '#8a3ab0'], haze: 'rgba(255,180,255,', hills: ['#4a1a5a', '#2a0a3a'], sun: [0.5, 0.2], sunCol: 'rgba(255,220,255,', fg: '#0a0210', grade: 'rgba(200,100,255,0.07)', flora: 'lights', pattern: 'grid'
  },
  midway: {
    far: 'l44_far', mid: 'l44_mid', music: 'lv44', earth: '#7a3a2a', band: '#c8402a', bandHi: '#ffe066', speck: '#3a1a10', top: '#a05a3a', topHi: '#ffc08a', topLo: '#5a2a1a', lip: '#ffe066', sky: ['#0a0a2a', '#3a2a5a'], haze: 'rgba(255,200,140,', hills: ['#2a1a3a', '#140a20'], sun: [0.8, 0.15], sunCol: 'rgba(255,240,200,', fg: '#04020a', grade: 'rgba(255,160,80,0.06)', flora: 'lights'
  },
  bigtop: {
    far: 'l45_far', mid: 'l45_mid', music: 'lv45', earth: '#8a1a2a', band: '#ffd447', bandHi: '#ffffff', speck: '#4a0a14', top: '#c83a4a', topHi: '#ff9a9a', topLo: '#6a1020', lip: '#ffd447', sky: ['#2a0a10', '#8a2a20'], haze: 'rgba(255,200,140,', hills: ['#4a1018', '#2a0810'], sun: [0.5, 0.1], sunCol: 'rgba(255,240,180,', fg: '#0a0204', grade: 'rgba(255,120,80,0.07)', flora: 'lights', pattern: 'bricks'
  },
  ferns: {
    far: 'l46_far', mid: 'l46_mid', music: 'lv46', earth: '#6a4a2a', band: '#4a3a1a', bandHi: '#c8e070', speck: '#3a2a14', top: '#5a9a3a', topHi: '#a8e070', topLo: '#3a6a20', lip: '#e0c060', sky: ['#4a7a5a', '#e8e0a0'], haze: 'rgba(230,240,200,', hills: ['#4a7a4a', '#2a5a3a'], sun: [0.65, 0.18], sunCol: 'rgba(255,245,200,', fg: '#0a1408', grade: 'rgba(200,230,140,0.05)'
  },
  tarpit: {
    far: 'l47_far', mid: 'l47_mid', music: 'lv47', earth: '#5a3a2a', band: '#2a1a14', bandHi: '#ffb04a', speck: '#1a100a', top: '#8a6a3a', topHi: '#e0b060', topLo: '#4a3018', lip: '#ffb04a', sky: ['#3a1a1a', '#ffa04a'], haze: 'rgba(255,190,120,', hills: ['#5a2a1a', '#3a1a10'], sun: [0.4, 0.3], sunCol: 'rgba(255,200,120,', fg: '#0a0402', grade: 'rgba(255,150,60,0.07)', flora: 'rubble'
  },
  boulder: {
    far: 'l48_far', mid: 'l48_mid', music: 'lv48', earth: '#b0703a', band: '#8a4a20', bandHi: '#ffc070', speck: '#5a2a10', top: '#c88a4a', topHi: '#ffd08a', topLo: '#7a4a20', lip: '#ffe0a0', sky: ['#e07a3a', '#ffe0a0'], haze: 'rgba(255,220,170,', hills: ['#c0704a', '#8a4a2a'], sun: [0.3, 0.2], sunCol: 'rgba(255,240,200,', fg: '#2a1008', grade: 'rgba(255,180,100,0.05)', flora: 'pebbles'
  },
  plains: {
    far: 'l49_far', mid: 'l49_mid', music: 'lv49', earth: '#7a6a3a', band: '#5a4a20', bandHi: '#e0d080', speck: '#3a3014', top: '#8aa04a', topHi: '#c8e070', topLo: '#5a7030', lip: '#e0d080', sky: ['#5a6a8a', '#e0d0a0'], haze: 'rgba(240,230,200,', hills: ['#6a7a5a', '#4a5a40'], sun: [0.75, 0.2], sunCol: 'rgba(255,240,200,', fg: '#14140a', grade: 'rgba(220,210,150,0.05)'
  },
  rexden: {
    far: 'l50_far', mid: 'l50_mid', music: 'lv50', earth: '#3a1a14', band: '#ff5a1a', bandHi: '#ffb05a', speck: '#1a0808', top: '#5a2a1a', topHi: '#ff8a4a', topLo: '#2a100a', lip: '#ff5a1a', sky: ['#1a0404', '#7a1a0a'], haze: 'rgba(255,140,80,', hills: ['#3a0a08', '#1a0404'], sun: [0.5, 0.4], sunCol: 'rgba(255,140,60,', fg: '#050101', grade: 'rgba(255,80,30,0.08)', flora: 'rubble', weather: 'embers'
  },
  gears: {
    far: 'l51_far', mid: 'l51_mid', music: 'lv51', earth: '#3a2a5a', band: '#ffd447', bandHi: '#fff0b0', speck: '#1a1030', top: '#6a4a9a', topHi: '#d0a0ff', topLo: '#2a1a4a', lip: '#ffd447', sky: ['#06041a', '#3a1a5a'], haze: 'rgba(220,190,255,', hills: ['#2a1a4a', '#140a2a'], sun: [0.3, 0.2], sunCol: 'rgba(255,230,180,', fg: '#02010a', grade: 'rgba(160,100,255,0.07)', flora: 'lights', pattern: 'grid'
  },
  pendulum: {
    far: 'l52_far', mid: 'l52_mid', music: 'lv52', earth: '#4a2a6a', band: '#2a1a40', bandHi: '#ffd447', speck: '#1a0a2a', top: '#7a4aa0', topHi: '#c8a0f0', topLo: '#3a2050', lip: '#ffd447', sky: ['#1a0a3a', '#8a4ab0'], haze: 'rgba(230,180,255,', hills: ['#3a1a5a', '#1a0a30'], sun: [0.7, 0.25], sunCol: 'rgba(255,220,255,', fg: '#06020e', grade: 'rgba(180,100,255,0.07)', flora: 'flowers'
  },
  crystal: {
    far: 'l53_far', mid: 'l53_mid', music: 'lv53', earth: '#3a5a8a', band: '#2a3a6a', bandHi: '#bfefff', speck: '#1a2a4a', top: '#8ac8ff', topHi: '#e8f8ff', topLo: '#4a7ab0', lip: '#ffd447', sky: ['#0a1a3a', '#6aa8e0'], haze: 'rgba(200,235,255,', hills: ['#2a4a7a', '#14284a'], sun: [0.5, 0.15], sunCol: 'rgba(230,250,255,', fg: '#020810', grade: 'rgba(140,200,255,0.07)', flora: 'snow', weather: 'snow'
  },
  hourglass: {
    far: 'l54_far', mid: 'l54_mid', music: 'lv54', earth: '#c8a05a', band: '#8a6a30', bandHi: '#ffe8a0', speck: '#5a4018', top: '#e0c080', topHi: '#fff0c0', topLo: '#a08040', lip: '#7af6ff', sky: ['#0a0a2a', '#3a3a7a'], haze: 'rgba(255,230,180,', hills: ['#2a2a5a', '#14143a'], sun: [0.2, 0.2], sunCol: 'rgba(255,240,200,', fg: '#04040e', grade: 'rgba(255,210,140,0.06)', flora: 'pebbles'
  },
  heart: {
    far: 'l55_far', mid: 'l55_mid', music: 'lv55', earth: '#2a1a0a', band: '#ffd447', bandHi: '#ffffff', speck: '#140a04', top: '#6a4a1a', topHi: '#ffe08a', topLo: '#3a2a0a', lip: '#7af6ff', glowEdge: true, sky: ['#04020a', '#3a2a0a'], haze: 'rgba(255,220,140,', hills: ['#2a1a08', '#140a04'], sun: [0.5, 0.3], sunCol: 'rgba(255,230,160,', fg: '#020100', grade: 'rgba(255,200,80,0.08)', flora: 'lights', weather: 'embers'
  },
  bside1: {
    far: 'l56_far', mid: 'l56_mid', music: 'lv56', earth: '#1a0a2a', band: '#ff3dd0', bandHi: '#7af6ff', speck: '#0a0414', top: '#3a1a5a', topHi: '#ff8af0', topLo: '#1a0a3a', lip: '#7af6ff', glowEdge: true, sky: ['#0a0218', '#3a0a4a'], haze: 'rgba(255,120,240,', hills: ['#2a0a3a', '#14041e'], sun: [0.6, 0.25], sunCol: 'rgba(255,140,240,', fg: '#04010a', grade: 'rgba(255,60,200,0.07)', flora: 'lights'
  },
  bside2: {
    far: 'l57_far', mid: 'l57_mid', music: 'lv57', earth: '#1a0a2a', band: '#3df0ff', bandHi: '#7af6ff', speck: '#0a0414', top: '#3a1a5a', topHi: '#ff8af0', topLo: '#1a0a3a', lip: '#7af6ff', glowEdge: true, sky: ['#0a0218', '#3a0a4a'], haze: 'rgba(255,120,240,', hills: ['#2a0a3a', '#14041e'], sun: [0.6, 0.25], sunCol: 'rgba(140,240,255,', fg: '#04010a', grade: 'rgba(255,60,200,0.07)', flora: 'lights'
  },
  bside3: {
    far: 'l58_far', mid: 'l58_mid', music: 'lv58', earth: '#1a0a2a', band: '#ff3dd0', bandHi: '#7af6ff', speck: '#0a0414', top: '#3a1a5a', topHi: '#ff8af0', topLo: '#1a0a3a', lip: '#7af6ff', glowEdge: true, sky: ['#0a0218', '#3a0a4a'], haze: 'rgba(255,120,240,', hills: ['#2a0a3a', '#14041e'], sun: [0.6, 0.25], sunCol: 'rgba(140,255,240,', fg: '#04010a', grade: 'rgba(255,60,200,0.07)', flora: 'lights'
  },
  bside4: {
    far: 'l59_far', mid: 'l59_mid', music: 'lv59', earth: '#1a0a2a', band: '#ff8a3d', bandHi: '#7af6ff', speck: '#0a0414', top: '#3a1a5a', topHi: '#ff8af0', topLo: '#1a0a3a', lip: '#7af6ff', glowEdge: true, sky: ['#0a0218', '#3a0a4a'], haze: 'rgba(255,120,240,', hills: ['#2a0a3a', '#14041e'], sun: [0.6, 0.25], sunCol: 'rgba(255,180,140,', fg: '#04010a', grade: 'rgba(255,60,200,0.07)', flora: 'lights'
  },
  bside5: {
    far: 'l60_far', mid: 'l60_mid', music: 'lv60', earth: '#1a0a2a', band: '#ff3dd0', bandHi: '#7af6ff', speck: '#0a0414', top: '#3a1a5a', topHi: '#ff8af0', topLo: '#1a0a3a', lip: '#7af6ff', glowEdge: true, sky: ['#0a0218', '#3a0a4a'], haze: 'rgba(255,120,240,', hills: ['#2a0a3a', '#14041e'], sun: [0.6, 0.25], sunCol: 'rgba(255,140,240,', fg: '#04010a', grade: 'rgba(255,60,200,0.07)', flora: 'lights', weather: 'embers'
  }
};
const LEVELS = ['Groove Hills', 'Cassette Canyon', 'Neon Arcade', 'Frosty Floppy Peaks', 'Cartridge Castle',
  'Boombox Beach', 'Walkman Waves', 'Jukebox Jungle', 'Bassline Bayou', 'Pressing Plant',
  'VHS Haunt', 'Rewind Manor', 'Synth Space Station', 'Starfield Stereo', 'Glitch Core',
  'Skate Park Plaza', 'Mixtape Metro', 'Rooftop Radio', 'Laser Disco', 'Mega Mall Mayhem',
  'Crystal Caverns', 'Volcano Vinyl', 'Thunder Tape Peaks', 'Pyramid of Pong', 'Sky Fortress Fidelity',
  '8-Bit Badlands', 'Speedrun Circuit', 'Tower of Tapes', 'Pixel Paint Studio', 'The Source Code',
  'Kelp Kassette Forest', 'Sunken Arcade', 'Geyser Grotto', 'Pearl Pipeline', 'Leviathan Lagoon',
  'Building Block Boulevard', 'Domino Dash', 'Wind-Up Workshop', 'Bouncy Ball Bay', 'Toy Tyrant Tower',
  'Cotton Candy Clouds', 'Coaster Canyon', 'Funhouse Mirrors', 'Popcorn Pavilion', "Ringmaster's Big Top",
  'Fern Fossil Forest', 'Tar Pit Turntables', 'Boulder Run', 'Stomping Grounds', "Rex's Volcano Den",
  'Gearwork Galaxy', 'Pendulum Planet', 'Time Freeze Tower', 'Hourglass Highway', 'The Final Second',
  'B-Side Boulevard', 'Static Speedway', 'Toy Box Overdrive', 'Echo Carnival', 'The Final Remix'];
// stages 1-55 are the main game; World 12 (56-60) is the secret B-Side
const MAIN_STAGES = 55;
const levelZone = id => 'World ' + (Math.floor((id - 1) / 5) + 1) + '-' + ((id - 1) % 5 + 1);
// Recipes for the generated levels (6+). Each word is a hand-tested section type.
const GEN = {
  // World 1 is hand-built; these add each stage's harder second half before its goal
  1: { d: 1, seq: 'cp tramps hills ! pits tramps cp gauntlet spring tramps goal', deco: ['tree', 'bush', 'flowers', 'cassette'], foes: ['crt', 'pad', 'crt'] },
  2: { d: 2, seq: 'cp drafts hills ! pits drafts cp gauntlet spring drafts boss', deco: ['cactus', 'rock', 'cactus'], foes: ['tumble', 'pad', 'crt'],
    boss: { name: 'ARCADE BRUTE', img: 'e_boss', spd: 150, shotN: 1, hp: 6 } },
  3: { d: 2, seq: 'cp bumpers fort ! pits bumpers cp gauntlet high bumpers goal', deco: ['cab', 'lamp', 'cab'], foes: ['dice', 'crt', 'pad'] },
  4: { d: 3, seq: 'cp icicles hills ! pits icicles cp gauntlet movers icicles goal', deco: ['pine', 'snowman', 'pine'], foes: ['snowy', 'pad', 'hop'] },
  5: { d: 3, seq: 'cp rising pits ! movers rising cp gauntlet pits boss', deco: ['torch', 'pillar', 'torch'], foes: ['knight', 'hop', 'knight'],
    boss: { name: 'GLITCH KING', img: 'e_king', spd: 195, shotN: 2, double: true, jumpV: 1250, hp: 10 } },
  // World 2: every stage is built around its own signature mechanic
  6: { theme: 'beach', d: 1, seq: 'start flat boomgap cp crabs boomtower cp loop boomgap ! cp pits crabs boomgap cp movers gauntlet boomtower goal', deco: ['palm', 'palm', 'bush', 'rock', 'cassette'], foes: ['crab', 'crab', 'crt'] },
  7: { theme: 'sunset', d: 2, water: true, seq: 'start flat lagoon cp crabs reef cp lagoon pits ! cp reef movers cp gauntlet lagoon pits goal', deco: ['palm', 'rock', 'palm', 'vinylprop'], foes: ['crab', 'pad', 'hop'] },
  8: { theme: 'jungle', d: 2, seq: 'start flat vines cp halfpipe canopy cp stairs vines hills ! cp canopy pits vines cp gauntlet canopy vines goal', deco: ['tree', 'mushroom', 'bush', 'tree', 'flowers'], foes: ['hop', 'crt', 'pad'] },
  9: { theme: 'bayou', d: 3, swamp: true, bpm: 100, seq: 'start flat beatpads cp gators beatstairs cp beatpads gators ! cp beatstairs pits cp beatpads gauntlet beatstairs goal', deco: ['tree', 'mushroom', 'bush', 'mushroom'], foes: ['gator', 'gator', 'hop'] },
  10: { theme: 'factory', d: 3, lava: true, seq: 'start flat presses cp belts fort cp beltpress presses ! cp belts pits beltpress cp presses gauntlet boss', deco: ['gear', 'pillar', 'torch', 'cassette'], foes: ['bot', 'crt', 'bot', 'pad'],
    boss: { name: 'PRESS-O-TRON', img: 'e_boss', spd: 175, shotN: 2, hp: 7 } },
  // World 3
  11: { theme: 'haunted', d: 3, dark: true, seq: 'start flat hauntrun cp pits fort cp hauntrun stairs high ! cp hauntrun pits cp gauntlet hauntrun movers goal', deco: ['deadtree', 'tomb', 'mushroom', 'tomb'], foes: ['crt', 'hop', 'pad'] },
  12: { theme: 'manor', d: 4, seq: 'start flat crumblebridge cp pendulums crumbleclimb cp pendulums crumblebridge ! cp crumbleclimb pendulums cp gauntlet crumblebridge pendulums goal', deco: ['lamp', 'pillar', 'torch', 'lamp'], foes: ['crt', 'hop', 'pad'] },
  13: { theme: 'space', d: 4, seq: 'start flat flipzone cp ufos stairs cp flipzone movers ! cp ufos flipzone cp gauntlet pits flipzone goal', deco: ['crystal', 'lamp', 'crystal', 'vinylprop'], foes: ['hop', 'crt', 'pad'] },
  14: { theme: 'starfield', d: 5, seq: 'start flat cannons cp asteroids high cp cannons asteroids ! cp cannons pits cp gauntlet asteroids cannons goal', deco: ['crystal', 'crystal', 'lamp', 'cab'], foes: ['hop', 'pad', 'crt'] },
  15: { theme: 'core', d: 5, lava: true, seq: 'start flat lasers cp chase cp lasers pits chase ! cp lasers movers cp gauntlet chase lasers boss', deco: ['crystal', 'pillar', 'cab', 'torch'], foes: ['virus', 'virus', 'hop', 'pad'],
    boss: { name: 'GLITCH KING MAX', img: 'e_king', spd: 215, shotN: 3, double: true, jumpV: 1300, hp: 12 } },
  // World 4: Neo Retro City
  16: { theme: 'skate', d: 3, seq: 'start flat grind cp halfpipe stairrail cp grind ramp ! cp stairrail pits grind cp gauntlet grind stairrail goal', deco: ['palm', 'rock', 'bush', 'cassette'], foes: ['skater', 'skater', 'crt'] },
  17: { theme: 'metro', d: 3, seq: 'start flat tracks cp commuter flat cp tracks commuter ! cp grind tracks cp gauntlet commuter tracks goal', deco: ['lamp', 'cab', 'pillar', 'lamp'], foes: ['rat', 'rat', 'crt'] },
  18: { theme: 'rooftop', d: 3, seq: 'start flat zips cp pits high cp zips movers ! cp zips grind cp gauntlet pits zips goal', deco: ['lamp', 'cab', 'vinylprop', 'lamp'], foes: ['crt', 'pigeon', 'hop'] },
  19: { theme: 'disco', d: 4, seq: 'start flat portals cp lasers stairs cp portals loop ! cp zips portals cp gauntlet lasers portals goal', deco: ['cab', 'lamp', 'vinylprop', 'crystal'], foes: ['dancer', 'dancer', 'crt'] },
  20: { theme: 'mall', d: 4, seq: 'start flat carts cp belts fort cp carts ! cp portals carts cp gauntlet tracks carts boss', deco: ['palm', 'lamp', 'bush', 'cab'], foes: ['crt', 'bot', 'pad'],
    boss: { name: 'MALL-BOT 3000', img: 'e_mallbot', spd: 200, shotN: 2, double: true, hp: 9 } },
  // World 5: Wild Frontier
  21: { theme: 'cavern', d: 4, seq: 'start flat ropes cp mines pits cp ropes mines ! cp ropes pits cp gauntlet mines ropes goal', deco: ['crystal', 'mushroom', 'rock', 'torch'], foes: ['mole', 'hop', 'crt'] },
  22: { theme: 'volcano', d: 4, lava: true, seq: 'start flat rafts cp meteors stairs cp rafts meteors ! cp ropes rafts cp gauntlet meteors rafts goal', deco: ['rock', 'deadtree', 'torch', 'rock'], foes: ['lizard', 'lizard', 'hop'] },
  23: { theme: 'thunder', d: 5, seq: 'start flat windy cp bolts pits cp windy bolts ! cp ropes windy cp gauntlet bolts windy goal', deco: ['pine', 'rock', 'pine', 'tree'], foes: ['kite', 'hop', 'crt'] },
  24: { theme: 'pyramid', d: 5, seq: 'start flat gates cp gates2 cp gates fort ! cp bolts gates2 cp gauntlet gates meteors gates2 goal', deco: ['palm', 'pillar', 'torch', 'cactus'], foes: ['mummy', 'mummy', 'hop'] },
  25: { theme: 'sky', d: 5, seq: 'start flat wheel cp deck high cp wheel deck ! cp windy wheel cp gauntlet deck wheel boss', deco: ['gear', 'lamp', 'pillar', 'gear'], foes: ['propbot', 'crt', 'pad'],
    boss: { name: 'CAPTAIN STATIC', img: 'e_captain', spd: 220, shotN: 3, jumpV: 1250, hp: 11 } },
  // World 6: The Source
  26: { theme: 'badlands', d: 5, seq: 'start flat rifts cp hills riftclimb cp rifts movers ! cp riftclimb rifts cp gauntlet pits rifts riftclimb goal', deco: ['cactus', 'rock', 'cactus', 'cab'], foes: ['pixel', 'pixel', 'hop'] },
  27: { theme: 'circuit', d: 5, seq: 'start flat rings cp loop ramp cp rings loop ! cp rifts rings cp gauntlet ramp rings goal', deco: ['lamp', 'cab', 'crystal', 'lamp'], foes: ['rc', 'rc', 'crt'] },
  28: { theme: 'tapes', d: 6, seq: 'start flat tower cp stairs tower cp pits tower ! cp rings tower cp gauntlet riftclimb tower goal', deco: ['cassette', 'pillar', 'torch', 'vinylprop'], foes: ['crt', 'hop', 'pad'] },
  29: { theme: 'paint', d: 6, seq: 'start flat paint cp paintpit hills cp paint paintpit ! cp tower paint cp gauntlet paintpit rifts paint goal', deco: ['flowers', 'bush', 'vinylprop', 'tree'], foes: ['brush', 'brush', 'hop'] },
  30: { theme: 'source', d: 6, lava: true, seq: 'start flat rifts cp rings lasers cp tower chase ! cp portals riftclimb cp grind zips cp rafts windy cp gauntlet carts boss', deco: ['crystal', 'cab', 'pillar', 'crystal'], foes: ['virus', 'pixel', 'rc'],
    boss: { name: 'NULL EMPEROR', img: 'e_null', spd: 235, shotN: 3, double: true, jumpV: 1320, hp: 14 } },
  // World 7: Coral Cassette Sea,
  31: { theme: 'kelp', d: 5, water: true, seq: 'start flat kelp cp hills kelp cp lagoon ! cp kelp pits cp gauntlet kelp seamines goal', deco: ['palm', 'rock', 'flowers', 'vinylprop'], foes: ['crab', 'puffer', 'fish'] },
  32: { theme: 'sunken', d: 5, water: true, seq: 'start flat seamines cp reef seamines cp kelp ! cp seamines movers cp gauntlet seamines kelp goal', deco: ['cab', 'rock', 'cab', 'crystal'], foes: ['puffer', 'crab', 'fish'] },
  33: { theme: 'grotto', d: 6, water: true, seq: 'start flat geysers cp hills geysers cp kelp ! cp geysers pits cp gauntlet geysers seamines goal', deco: ['crystal', 'mushroom', 'rock', 'crystal'], foes: ['puffer', 'squid', 'crab'] },
  34: { theme: 'pipeline', d: 6, water: true, seq: 'start flat rapids cp geysers rapids cp seamines ! cp rapids kelp cp gauntlet rapids geysers goal', deco: ['pillar', 'rock', 'gear', 'pillar'], foes: ['fish', 'puffer', 'squid'] },
  35: { theme: 'lagoon', d: 6, water: true, seq: 'start flat kelp cp seamines rapids cp geysers ! cp rapids kelp cp gauntlet seamines boss', deco: ['rock', 'deadtree', 'rock', 'torch'], foes: ['puffer', 'squid', 'crab'],
    boss: { name: 'TIDE TYRANT', img: 'e_tide', spd: 225, shotN: 3, hp: 12 } },
  // World 8: Toy Box Town,
  36: { theme: 'blocks', d: 6, seq: 'start flat jacks cp stairs jacks cp fort ! cp jacks pits cp gauntlet jacks movers goal', deco: ['tree', 'cassette', 'bush', 'vinylprop'], foes: ['soldier', 'mouse', 'crt'] },
  37: { theme: 'domino', d: 6, seq: 'start flat dominos cp hills dominos cp jacks ! cp dominos pits cp gauntlet dominos dominos goal', deco: ['cassette', 'lamp', 'vinylprop', 'cab'], foes: ['mouse', 'soldier', 'pad'] },
  38: { theme: 'workshop', d: 6, seq: 'start flat windups cp pits windups cp jacks ! cp windups dominos cp gauntlet windups movers goal', deco: ['gear', 'lamp', 'gear', 'pillar'], foes: ['mouse', 'soldier', 'mouse'] },
  39: { theme: 'ballpit', d: 7, seq: 'start flat balls cp windups balls cp tramps ! cp balls dominos cp gauntlet balls jacks goal', deco: ['flowers', 'bush', 'vinylprop', 'palm'], foes: ['mouse', 'soldier', 'hop'] },
  40: { theme: 'toyfort', d: 7, seq: 'start flat jacks cp dominos windups cp balls ! cp dominos jacks cp gauntlet windups balls boss', deco: ['pillar', 'torch', 'pillar', 'lamp'], foes: ['soldier', 'soldier', 'mouse'],
    boss: { name: 'GENERAL WIND-UP', img: 'e_general', spd: 230, shotN: 3, double: true, jumpV: 1280, hp: 12 } },
  // World 9: Candy Carnival,
  41: { theme: 'cotton', d: 7, seq: 'start flat balloons cp hills balloons cp pits ! cp balloons movers cp gauntlet balloons balls goal', deco: ['flowers', 'bush', 'flowers', 'vinylprop'], foes: ['popcorn', 'balloondog', 'hop'] },
  42: { theme: 'coaster', d: 7, seq: 'start flat coaster cp hills coaster cp balloons ! cp coaster pits cp gauntlet coaster balloons goal', deco: ['lamp', 'cab', 'palm', 'lamp'], foes: ['popcorn', 'balloondog', 'crt'] },
  43: { theme: 'funhouse', d: 7, seq: 'start flat portals cp balloons poppers cp loop ! cp portals poppers cp gauntlet balloons portals goal', deco: ['lamp', 'crystal', 'cab', 'vinylprop'], foes: ['popcorn', 'dancer', 'balloondog'] },
  44: { theme: 'midway', d: 7, seq: 'start flat poppers cp hills poppers cp balloons ! cp poppers coaster cp gauntlet poppers pits goal', deco: ['lamp', 'cab', 'lamp', 'vinylprop'], foes: ['popcorn', 'popcorn', 'balloondog'] },
  45: { theme: 'bigtop', d: 8, seq: 'start flat coaster cp balloons poppers cp portals ! cp poppers coaster cp gauntlet balloons boss', deco: ['pillar', 'lamp', 'pillar', 'torch'], foes: ['popcorn', 'balloondog', 'dancer'],
    boss: { name: 'RINGMASTER RAZZLE', img: 'e_ringmaster', spd: 240, shotN: 3, double: true, hp: 13 } },
  // World 10: Dino Disc Valley,
  46: { theme: 'ferns', d: 7, seq: 'start flat pteros cp hills pteros cp pits ! cp pteros movers cp gauntlet pteros stairs goal', deco: ['tree', 'bush', 'tree', 'rock'], foes: ['raptor', 'trike', 'hop'] },
  47: { theme: 'tarpit', d: 7, seq: 'start flat tarpits cp pteros tarpits cp hills ! cp tarpits pits cp gauntlet tarpits pteros goal', deco: ['deadtree', 'rock', 'deadtree', 'torch'], foes: ['raptor', 'trike', 'raptor'] },
  48: { theme: 'boulder', d: 8, seq: 'start flat boulders cp tarpits boulders cp hills ! cp boulders pits cp gauntlet boulders tarpits goal', deco: ['cactus', 'rock', 'palm', 'rock'], foes: ['trike', 'raptor', 'hop'] },
  49: { theme: 'plains', d: 8, seq: 'start flat quakes cp boulders quakes cp pteros ! cp quakes tarpits cp gauntlet quakes boulders goal', deco: ['tree', 'rock', 'bush', 'rock'], foes: ['trike', 'trike', 'raptor'] },
  50: { theme: 'rexden', d: 8, lava: true, seq: 'start flat quakes cp boulders pteros cp tarpits ! cp quakes boulders cp gauntlet pteros boss', deco: ['rock', 'torch', 'deadtree', 'torch'], foes: ['raptor', 'trike', 'lizard'],
    boss: { name: 'REX RECORDER', img: 'e_rex', spd: 245, shotN: 3, double: true, jumpV: 1300, hp: 14 } },
  // World 11: Clockwork Cosmos,
  51: { theme: 'gears', d: 8, seq: 'start flat hands cp stairs hands cp movers ! cp hands pits cp gauntlet hands hands goal', deco: ['gear', 'crystal', 'gear', 'lamp'], foes: ['gearbot', 'cuckoo', 'hourglass'] },
  52: { theme: 'pendulum', d: 8, seq: 'start flat pendulums cp hands pendulums cp freezes ! cp pendulums hands cp gauntlet pendulums freezes goal', deco: ['crystal', 'gear', 'pillar', 'crystal'], foes: ['cuckoo', 'hourglass', 'gearbot'] },
  53: { theme: 'crystal', d: 9, seq: 'start flat freezes cp hands freezes cp pendulums ! cp freezes hands cp gauntlet freezes pits goal', deco: ['crystal', 'pine', 'crystal', 'lamp'], foes: ['hourglass', 'gearbot', 'cuckoo'] },
  54: { theme: 'hourglass', d: 9, seq: 'start flat rings cp hands freezes cp boulders ! cp coaster freezes cp gauntlet hands rings goal', deco: ['cactus', 'pillar', 'rock', 'gear'], foes: ['hourglass', 'raptor', 'gearbot'] },
  55: { theme: 'heart', d: 9, lava: true, seq: 'start flat hands cp geysers dominos cp balloons coaster cp pteros ! cp freezes boulders cp jacks poppers cp gauntlet hands boss', deco: ['gear', 'crystal', 'pillar', 'gear'], foes: ['hourglass', 'gearbot', 'cuckoo'],
    boss: { name: 'CHRONO CURATOR', img: 'e_curator', spd: 255, shotN: 3, double: true, jumpV: 1350, hp: 16 } },
  // World 12: The B-Side (secret) - every world's set pieces, remixed
  56: { theme: 'bside1', d: 9, seq: 'start flat tramps cp vines drafts cp crumblebridge pendulums ! cp bumpers icicles cp gauntlet canopy crumbleclimb goal', deco: ['crystal', 'lamp', 'cab', 'vinylprop'], foes: ['crt', 'hop', 'snowy'] },
  57: { theme: 'bside2', d: 9, seq: 'start flat grind cp zips portals cp rings carts ! cp rifts stairrail cp gauntlet tower paint goal', deco: ['lamp', 'cab', 'pillar', 'lamp'], foes: ['skater', 'rat', 'pixel'] },
  58: { theme: 'bside3', d: 10, seq: 'start flat jacks cp dominos windups cp geysers presses ! cp belts beltpress cp gauntlet poppers jacks goal', deco: ['gear', 'cab', 'crystal', 'vinylprop'], foes: ['soldier', 'mouse', 'bot'] },
  59: { theme: 'bside4', d: 10, seq: 'start flat balloons cp coaster pteros cp flipzone cannons ! cp boulders quakes cp gauntlet poppers balloons goal', deco: ['crystal', 'torch', 'cab', 'crystal'], foes: ['popcorn', 'raptor', 'balloondog'] },
  60: { theme: 'bside5', d: 10, lava: true, seq: 'start flat hands cp lasers freezes cp gates wheel cp tarpits ! cp rifts geysers cp coaster boulders cp gauntlet hands boss', deco: ['crystal', 'gear', 'cab', 'crystal'], foes: ['hourglass', 'trike', 'virus'],
    boss: { name: 'GLITCH RETRO', img: 'e_glitch', spd: 270, shotN: 3, double: true, jumpV: 1380, hp: 18, glitch: true } }
};

function buildLevel(id) {
  const L = {
    id, chunks: [], rects: [], plats: [], movers: [], items: [], enemies: [], springs: [], pads: [],
    loops: [], decor: [], cps: [], cabinets: [], booms: [], water: [], vines: [], beatPlats: [], crushers: [], eshots: [], solids: [], lanterns: [], crumbles: [], pendulums: [], flipZones: [], cannons: [], lasers: [], chases: [], bombs: [], tramps: [], drafts: [], bumpers: [], icicles: [], snowballs: [], rises: [], tips: [], rails: [], zips: [], ropes: [], trains: [], portals: [], carts: [], rafts: [], meteorZones: [], meteors: [], winds: [], boltZones: [], bolts: [], switches: [], wheels: [], rifts: [], rings: [], paints: [], grips: [], walls: [], wind: 0, dimB: false, currents: [], mines: [], geysers: [], jacks: [], dominos: [], windups: [], poppers: [], balloons: [], pteros: [], tars: [], boulderZones: [], boulders: [], quakes: [], hands: [], freezes: [], frozenT: 0, goal: null, boss: null, start: { x: 120, y: 560 }, width: 10000,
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
  // World 2 pieces
  const BOOM = (x, per = 1.7, ph = 0) => { const y = gy(x), b = { x, top: y - 100, per, t: ph, blast: 0, fired: false }; L.booms.push(b); const pl = { x: x - 65, y: y - 100, w: 130, h: 100, col: 'pink', skin: 'boom' }; L.plats.push(pl); L.solids.push(pl); return b; };
  const VINE = (ax, ay, len, a = 0.6) => L.vines.push({ ax, ay, len, a, av: 0, cool: 0 });
  const BEAT = (x, y, w, grp) => { const p = { x, y, w, h: 30, col: 'pink', skin: 'beat', beat: grp, off: false }; L.plats.push(p); L.beatPlats.push(p); return p; };
  const BELT = (x, y, w, sp) => { const p = { x, y, w, h: 40, col: 'blue', skin: 'belt', belt: sp }; L.plats.push(p); return p; };
  // World 3 pieces
  const LANT = x => L.lanterns.push({ x, y: gy(x), lit: false });
  const CRUMB = (x, y, w = 140) => { const p = { x, y, w, h: 30, col: 'pink', skin: 'crumble', st: 'solid', t: 0, off: false }; L.plats.push(p); L.crumbles.push(p); return p; };
  const PEND = (ax, ay, len, per = 2.4, ph = 0, amp = 0.95) => L.pendulums.push({ ax, ay, len, per, ph, amp, r: 42, a: 0, bx: ax, by: ay + len });
  const CEIL = (x, y, w) => L.plats.push({ x, y, w, h: 40, col: 'blue', skin: 'ceil', ceil: true });
  const CANNON = (x, y, o) => { const c = Object.assign({ x, y, a: -0.6, held: 0, kick: 0 }, o); if (o.to) c.a = Math.atan2(o.to[1] - y, o.to[0] - x); L.cannons.push(c); return c; };
  const LASER = (x, h = 310, per = 2.4, ph = 0) => { const y1 = gy(x); L.lasers.push({ x, y0: y1 - h, y1, per, ph, on: false }); };
  const PRESS = (x, w = 150, per = 2.6, ph = 0) => { const y0 = gy(x); L.crushers.push({ x, w, gy: y0, y: y0 - 330, per, ph, u: 0, vy: 0 }); };
  // World 1 helpers
  const TRAMP = (x, y, w = 150, lab) => { const p = { x, y, w, h: 30, col: 'pink', skin: 'tramp', tramp: true, sq: 0, lab }; L.plats.push(p); L.tramps.push(p); return p; };
  const DRAFT = (x, w, top) => L.drafts.push({ x, w, top });
  const BUMP = (x, y, r = 40, col = '#ff4ad8') => L.bumpers.push({ x, y, r, col, hit: 0 });
  const ICE = (x, y, len = 70) => L.icicles.push({ x, y, len, st: 'hang', t: 0, vy: 0, ty: 0 });
  const TIP = (x, text, col) => { if (!L.tips.some(t => t.text === text)) L.tips.push({ x, text, col }); };
  // ---- Worlds 4-6 ----
  const RAIL = (x0, y0, x1, y1) => L.rails.push({ x0, y0, x1, y1 });
  const ZIP = (x0, y0, x1, y1) => L.zips.push({ x0, y0, x1, y1 });
  const ROPE = (x, y0, y1) => L.ropes.push({ x, y0, y1 });
  const TRAIN = (x0, x1, per = 6, ph = 0, warn = 1.6) => L.trains.push({ x0, x1, y: gy(x0), per, ph, warn, head: null });
  const PORTAL = (a, b, col = '#7af6ff') => L.portals.push({ a: { x: a[0], y: a[1], ex: a[2] || 0, ey: a[3] || 0 }, b: { x: b[0], y: b[1], ex: b[2] || 0, ey: b[3] || 0 }, col });
  const CART = x => L.carts.push({ x, y: gy(x) });
  const RAFT = (x, y, w = 170) => { const p = { x, y, w, h: 34, col: 'pink', skin: 'raft', by: y }; L.plats.push(p); L.rafts.push(p); };
  const METEORS = (x0, x1, every = 1.3) => L.meteorZones.push({ x0, x1, every });
  const WIND = (x0, x1, per = 4.5, ph = 0, f = 600) => L.winds.push({ x0, x1, per, ph, f, u: 0 });
  const BOLTS = (x0, x1, every = 1.7) => L.boltZones.push({ x0, x1, every });
  const GATE = (x, h = 380) => { const g = { x: x - 30, y: gy(x) - h, w: 60, h, open: 0 }; L.solids.push(g); return g; };
  const SWITCH = (x, time, gates) => L.switches.push({ x, y: gy(x), time, gates, on: false, left: 0 });
  const WHEEL = (cx, cy, r = 240, n = 6, per = 14) => {
    const cars = [];
    for (let i = 0; i < n; i++) { const a = i * Math.PI * 2 / n, m = { w: 140, h: 26, bx: cx + Math.cos(a) * r - 70, by: cy + Math.sin(a) * r, dx: 0, dy: 0, per: 1, ph: 0, vx: 0, vy: 0, skin: 'gond' }; m.x = m.bx; m.y = m.by; L.movers.push(m); cars.push(m); }
    L.wheels.push({ cx, cy, r, per, cars });
  };
  const FAN = (x, w, top) => L.drafts.push({ x, w, top, fan: true, base: gy(x + w / 2) });
  const RIFT = (x, y, r = 36) => L.rifts.push({ x, y, r, in: false });
  const DIM = (x, y, w, k) => L.plats.push({ x, y, w, h: 34, col: 'blue', skin: 'dim', dim: k, off: k === 'B' });
  const RING = (x, y, a, sp = 1500) => { const r = { x, y, a, sp, cd: 0, hit: 0 }; L.rings.push(r); return r; };
  const ringTrail = (r, n, dt = 0.08) => { let px = r.x, py = r.y, vx = Math.cos(r.a) * r.sp, vy = Math.sin(r.a) * r.sp; for (let i = 0; i < n; i++) { for (let k = 0; k < 8; k++) { px += vx * dt / 8; py += vy * dt / 8; vy += 2150 * dt / 8; } it(px, py); } };
  const PAINT = (x0, x1, kind) => L.paints.push({ x0, x1, kind });
  const GRIP = (x0, x1, y0, y1, face) => L.grips.push({ x0, x1, y0, y1, face });
  const ROCK = (x, y, len = 60) => L.icicles.push({ x, y, len, st: 'hang', t: 0, vy: 0, ty: 0, rock: true });
  // ---- Worlds 7-11 ----
  const CURRENT = (x0, x1, y0, y1, f) => L.currents.push({ x0, x1, y0, y1, f });
  const BUBBLE = (x, w, top) => L.drafts.push({ x, w, top, bub: true, base: gy(x + w / 2) });
  const MINE = (x, y) => L.mines.push({ x, y, by: y, st: 'idle', t: 0 });
  const GEYSER = (x, per = 2.6, ph = 0, top = 420) => L.geysers.push({ x, y: gy(x), per, ph, top, h: 0 });
  const JACK = (x, per = 2.4, ph = 0) => { const p = { x: x - 45, y: gy(x) - 70, w: 90, h: 70, col: 'blue', skin: 'jack' }; L.plats.push(p); L.jacks.push({ x, p, per, ph, pop: 0 }); };
  const DOMINOS = (x, n, y, gap = 0.21) => {
    const tiles = [], cs = ['#f4f0e8', '#ff5a7a', '#3a8aff', '#ffd447'];
    for (let i = 0; i < n; i++) { const p = { x: x + i * 80, y, w: 80, h: 30, col: 'pink', skin: 'domino', c: cs[i % 4], tip: 0, off: false }; L.plats.push(p); tiles.push(p); }
    L.dominos.push({ tiles, gap, go: false, t: 0 });
  };
  const WINDUP = (x, y, w, len, sp = 170) => { const m = { x, y, w, h: 26, bx: x, by: y, dx: 0, dy: 0, per: 1, ph: 0, vx: 0, vy: 0, skin: 'windup', x0: x, len, sp, u: 0 }; L.movers.push(m); L.windups.push(m); };
  const BALL = (cx, y, r = 70, c = '#ff5a8a') => { const p = { x: cx - r, y, w: r * 2, h: 30, col: 'pink', skin: 'tramp', tramp: true, sq: 0, ball: true, c }; L.plats.push(p); L.tramps.push(p); };
  const BALLOON = (x, y, col = '#ff5a8a') => L.balloons.push({ x, y, col, pop: 0 });
  const COASTER = pts => { let prev = null; for (let i = 0; i < pts.length - 1; i++) { const r = { x0: pts[i][0], y0: pts[i][1], x1: pts[i + 1][0], y1: pts[i + 1][1], coaster: true }; L.rails.push(r); if (prev) prev.next = r; prev = r; } };
  const POPPER = (x, w, low, high, per = 2.6, ph = 0) => { const m = { x, y: low, w, h: 26, bx: x, by: low, dx: 0, dy: 0, per, ph, vx: 0, vy: 0, skin: 'popper', low, high }; L.movers.push(m); L.poppers.push(m); };
  const PTERO = (x0, x1, y0, lift = 150) => L.pteros.push({ x0, x1, y0, lift, x: x0, y: y0, st: 'wait', vx: 0, flap: 0 });
  const TAR = (x0, x1) => L.tars.push({ x0, x1 });
  const BOULDERS = (x0, x1, every = 1.8) => L.boulderZones.push({ x0, x1, every, cd: 0.6 });
  const QUAKE = (x0, x1, per = 3.2, ph = 0) => L.quakes.push({ x0, x1, per, ph });
  const HAND = (cx, cy, r, n, per, dir = 1, a = 0) => {
    const cars = [];
    for (let i = 0; i < n; i++) { const m = { w: 110, h: 24, bx: cx, by: cy, x: cx, y: cy, dx: 0, dy: 0, per: 1, ph: 0, vx: 0, vy: 0, skin: 'hand' }; L.movers.push(m); cars.push(m); }
    L.hands.push({ cx, cy, r, per, dir, a, cars });
  };
  const FREEZE = (x, time = 6) => L.freezes.push({ x, y: gy(x), time, cd: 0 });
  const T = (x, type, s = 1, y) => L.decor.push({ x, y: y ?? gy(x) + 6, type, s, ph: Math.random() * 6 });

  let HX = null, HY = 600; // hand-built stages (World 1) hand over to the generated sections here
  if (id === 1) {
    L.name = 'Groove Hills'; L.zone = levelZone(1); L.theme = THEMES.hills; L.time = 300;
    // --- terrain ---
    G([[-300, 560], [1100, 560], [1450, 500], [1800, 560], [2250, 620], [3500, 620]]);
    G([[3950, 600], [6050, 600]]);
    G([[6050, 600], [6250, 520], [6900, 690], [7250, 690], [7560, 590, 'q']]);
    G([[7900, 620], [8460, 620]]);
    G([[9450, 600], [9800, 600], [10050, 560], [10350, 620], [11250, 620], [11600, 600], [11950, 600]]);
    // walls between 5900 and 6050 (step up)
    // --- start area ---
    T(-100, 'tree', 1.2); T(260, 'bush', 1); T(420, 'flowers', 1); T(980, 'tree', 0.9); T(1320, 'tree', 1.3);
    T(1650, 'bush', 1.2); T(2100, 'tree', 1.1); T(2450, 'cassette', 1); T(3380, 'tree', 1);
    row(420, 5, 60);
    B(640, 336, 'box', 'v'); B(704, 336, 'brick'); B(768, 336, 'box', 'mix'); B(832, 336, 'brick'); B(896, 336, 'box', 'v');
    B(768, 144, 'box', 'c');
    E('crt', 1050);
    arc(1250, 1650, 110, 7, 'v');
    E('crt', 1700); E('bee', 1500, 400);
    PG(1880, 192, 120, 'pink'); row(1912, 3, 64, 'c', 0, gy(1880) - 200);
    PG(2140, 128, 60, 'blue');
    D(2560, 1);
    row(2400, 3, 56, 'v');
    const lp = O(3000, 205); ring(lp.cx, lp.cy, 150, 12, 'v');
    T(3200, 'bush', 1.1);
    S(3420, 1380); it(3470, 210, 'g'); row(3520, 3, 50, 'v', 0, 240);
    // pit crossing
    TIP(3250, 'RECORD TRAMPOLINES! CHAIN BOUNCES TO GO HIGHER', '#ffe066');
    TRAMP(3565, 560, 150); TRAMP(3765, 520, 150, '#4a9aff'); it(3840, 250, 'c');
    E('bat', 3700, 0); L.enemies[L.enemies.length - 1].ay = 360;
    row(3580, 2, 60, 'v', 0, 480); row(3780, 2, 60, 'v', 0, 410);
    // --- block fortress ---
    T(4050, 'tree', 1); T(4600, 'flowers', 1.2); T(5200, 'tree', 1.4); T(5650, 'vinylprop', 1);
    B(4200, 376, 'box', 'v'); B(4264, 376, 'brick'); B(4328, 376, 'box', 'c'); B(4392, 376, 'brick'); B(4456, 376, 'box', 'v');
    BR(4264, 184, 3, 'brick'); it(4328, 130, 't');
    E('pad', 4550); E('pad', 4760); E('crt', 4900);
    stair(5000, 3, 600);
    P(5192, 408, 256, 34, 'green'); E('bee', 5320, 250); row(5220, 4, 56, 'v', 0, 360);
    stair(5448, 3, 600, -1);
    C(5700);
    // --- speed run downhill + ramp jump ---
    row(6300, 6, 70, 'v', 60);
    D(6950, 1); D(7100, 1); E('bee', 7450, 470);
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
    TRAMP(9550, 584, 160); it(9630, 440); it(9630, 360); it(9630, 280);
    P(9720, 260, 160, 34, 'pink'); P(9950, 220, 160, 34, 'blue'); P(10200, 260, 200, 34, 'yellow');
    row(9740, 3, 50, 'v', 0, 210); row(9970, 3, 50, 'v', 0, 170); it(10300, 160, 'g');
    E('bee', 10050, 380);
    D(10450, 1);
    const lp2 = O(10780, 200); ring(lp2.cx, lp2.cy, 145, 12, 'v');
    E('pad', 11150);
    B(11300, 416, 'box', 'glasses'); B(11364, 416, 'brick'); B(11236, 416, 'brick');
    E('crt', 11550); E('crt', 11650); E('crt', 11760); E('pad', 11850);
    row(11500, 6, 60, 'v');
    C(10000);
    HX = 11950;
  } else if (id === 2) {
    L.name = 'Cassette Canyon'; L.zone = levelZone(2); L.theme = THEMES.canyon; L.time = 400;
    G([[-300, 560], [700, 560], [1100, 500], [1400, 560], [1900, 650], [2150, 650], [2420, 540, 'q']]);
    T(-60, 'cactus', 1); T(330, 'rock', 1); T(800, 'cactus', 1.2); T(1500, 'rock', 1.3); T(1800, 'cactus', 0.9);
    row(300, 5, 60); B(560, 336, 'box', 'v'); B(624, 336, 'box', 'mix'); B(688, 336, 'box', 'v');
    E('tumble', 900); E('bat', 1300, 0); L.enemies[L.enemies.length - 1].ay = 340;
    D(1950, 1); arc(2450, 2780, 200, 7, 'v', 480);
    // canyon floor
    G([[2800, 600], [3500, 600], [3800, 740], [4100, 600], [4400, 600]]); // half-pipe
    row(3650, 5, 50, 'v', 40);
    E('pad', 3300); E('tumble', 4250);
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
    // canyon updrafts carry Retro over the gorge
    TIP(7250, 'UPDRAFTS! HOLD JUMP TO RISE FASTER', '#ffe0a0');
    DRAFT(7470, 140, 330); P(7700, 420, 150, 34, 'blue'); DRAFT(7930, 140, 210); DRAFT(8250, 140, 330);
    for (let k = 0; k < 3; k++) { it(7540, 640 - k * 100); it(8320, 640 - k * 100); }
    row(7730, 2, 60, 'v', 0, 370); it(8000, 150, 'g'); row(8130, 2, 60, 'c', 0, 240);
    E('bat', 7800, 0); L.enemies[L.enemies.length - 1].ay = 260;
    G([[8450, 600], [9000, 600], [9400, 520], [9800, 600], [10200, 600]]);
    B(8700, 376, 'box', 'glasses'); BR(8764, 376, 2, 'brick');
    E('tumble', 9050); E('tumble', 9300); E('pad', 9600); E('crt', 9900);
    arc(9100, 9700, 120, 9, 'v');
    // moving platforms + golden cart below
    DRAFT(10300, 150, 300); P(10540, 450, 220, 34, 'yellow'); DRAFT(10880, 150, 360);
    it(10640, 250, 'g'); for (let k = 0; k < 3; k++) it(10375, 620 - k * 100); row(10600, 3, 55, 'v', 0, 420);
    G([[11050, 600], [11800, 600]]);
    C(11200); T(11400, 'cactus', 1.2); T(11650, 'rock', 1.2);
    S(11500, 1250); it(11500, 200, 'g'); // spring launches you into it
    HX = 11800;
  } else if (id === 3) {
    L.name = 'Neon Arcade'; L.zone = levelZone(3); L.theme = THEMES.neon; L.time = 360;
    G([[-300, 560], [900, 560], [1300, 640], [2000, 640], [2300, 540, 'q']]);
    T(-80, 'lamp', 1); T(300, 'cab', 1, 566); T(700, 'lamp', 1, 566); T(1150, 'cab', 1.1); T(2150, 'lamp', 1);
    row(320, 4, 60); B(520, 356, 'box', 'v'); B(584, 356, 'box', 'mix'); B(648, 356, 'brick'); B(712, 356, 'box', 'c');
    E('dice', 820); D(1000, 1);
    const lp = O(1650, 200); ring(lp.cx, lp.cy, 148, 12, 'v');
    arc(2330, 2460, 130, 4, 'v', 440);
    M(2440, 520, 160, 0, 140, 3); M(2690, 430, 160, 200, 0, 3.6); M(3080, 520, 160, 0, -150, 3.2);
    row(2470, 2, 60, 'v', 0, 430); row(2740, 3, 50, 'c', 0, 340);
    E('bat', 2850, 0); L.enemies[L.enemies.length - 1].ay = 300;
    G([[3300, 600], [4300, 600]]);
    T(3400, 'cab', 1.2); T(3800, 'lamp', 1.1); T(4200, 'cab', 1);
    B(3520, 376, 'brick'); B(3584, 376, 'box', 'v'); B(3648, 376, 'brick'); B(3584, 184, 'box', 'c');
    E('crt', 3700); E('dice', 3900); E('pad', 4100);
    S(4230, 1480);
    P(4320, 250, 150, 34, 'pink'); P(4560, 200, 150, 34, 'blue'); P(4800, 250, 150, 34, 'pink'); BUMP(4520, 470, 34, '#7af6ff'); BUMP(4760, 470, 34);
    row(4340, 3, 50, 'v', 0, 200); it(4635, 120, 'g'); row(4820, 3, 50, 'v', 0, 200);
    G([[4300, 600], [4800, 600], [5200, 520], [5600, 600], [6200, 600]]);
    E('bat', 5000, 0); L.enemies[L.enemies.length - 1].ay = 360; E('crt', 5500); E('dice', 5800);
    arc(5000, 5400, 100, 7, 'v'); T(5300, 'lamp', 1); T(5700, 'cab', 1.1); C(5950);
    // pinball bumper bridge: land on top of a bumper to be flung up and on
    TIP(6050, 'BUMPERS! BOUNCE ACROSS ON THEIR TOPS', '#ff9ae0');
    BUMP(6490, 570, 44); BUMP(6900, 550, 44, '#7af6ff'); BUMP(7300, 570, 44);
    arc(6200, 6490, 200, 5, 'v', 430); arc(6490, 6900, 230, 5, 'c', 440); arc(6900, 7300, 230, 5, 'v', 440);
    G([[7450, 600], [8000, 600], [8300, 680], [8900, 680], [9200, 600], [9600, 600]]);
    T(7600, 'cab', 1); T(9300, 'lamp', 1.1);
    D(8340, 1); const lp2 = O(8600, 200); ring(lp2.cx, lp2.cy, 148, 12, 'v');
    E('dice', 9400);
    G([[9600, 600], [11300, 600]]);
    S(9760, 1380); BR(9900, 312, 4, 'brick'); it(10060, 120, 'g'); row(9920, 4, 64, 'v', 0, 250);
    B(10300, 376, 'box', 'glasses'); BR(10364, 376, 2, 'brick');
    E('crt', 10500); E('dice', 10650); E('crt', 10800); E('pad', 10950); E('dice', 11100);
    row(10500, 8, 70, 'v'); T(10200, 'cab', 1.1); T(11000, 'lamp', 1);
    P(11420, 500, 140, 34, 'blue'); BUMP(11620, 520, 36, '#7af6ff'); it(11490, 380, 'g'); row(11440, 2, 60, 'v', 0, 450);
    G([[11700, 620], [12000, 600]]); C(7700);
    HX = 12000;
  } else if (id === 4) {
    L.name = 'Frosty Floppy Peaks'; L.zone = levelZone(4); L.theme = THEMES.snow; L.time = 380;
    G([[-300, 540], [800, 540], [1200, 610], [1600, 560], [2200, 650], [2600, 650], [2900, 540, 'q']]);
    T(-60, 'pine', 1); T(380, 'snowman', 1); T(1000, 'pine', 1.2); T(1450, 'pine', 0.9); T(2400, 'pine', 1.1);
    row(300, 4, 60); B(520, 336, 'box', 'v'); B(584, 336, 'brick'); B(648, 336, 'box', 'mix');
    E('hop', 900); E('pad', 1400); D(2350, 1); arc(2950, 3300, 190, 6, 'v', 470);
    G([[3350, 600], [4450, 600]]);
    T(3500, 'pine', 1.2); T(4000, 'snowman', 0.9);
    B(3700, 376, 'box', 'c'); B(3764, 376, 'brick'); B(3828, 376, 'box', 'v');
    E('pad', 3900); C(3600);
    // icicle gallery under a frozen ledge
    TIP(3880, 'WATCH OUT FOR FALLING ICICLES!', '#bfe8ff');
    P(3980, 300, 400, 34, 'blue'); for (let k = 0; k < 4; k++) ICE(4030 + k * 100, 334, 70 + (k % 2) * 20);
    row(4030, 4, 100, 'v', 0, 520); E('snowy', 4415); row(4040, 4, 100, 'v', 0, 250);
    G([[4450, 400], [5350, 400]]); S(4390, 1260);
    row(4550, 7, 60, 'v'); E('snowy', 4950); E('bat', 5000, 0); L.enemies[L.enemies.length - 1].ay = 220;
    it(5250, 100, 'g'); B(5186, 208, 'stone'); B(5250, 208, 'stone');
    G([[5350, 600], [5550, 640], [6300, 640], [6500, 600]]);
    D(5600, 1); const lp = O(5920, 200); ring(lp.cx, lp.cy, 148, 12, 'v'); T(6400, 'pine', 1.1);
    M(6600, 540, 170, 0, 130, 3.2); M(6880, 450, 170, 230, 0, 4); M(7320, 520, 170, 0, -140, 3.3, 1);
    row(6640, 2, 60, 'v', 0, 470); row(6930, 3, 55, 'c', 0, 370); row(7360, 2, 60, 'v', 0, 430);
    E('bat', 7000, 0); L.enemies[L.enemies.length - 1].ay = 300; it(7160, 280, 'g'); // jump from the sliding platform
    G([[7600, 600], [8200, 600], [8600, 520], [9000, 600], [9800, 600], [10100, 740], [10400, 600], [11000, 600]]);
    T(7800, 'pine', 1.2); T(8800, 'snowman', 1); T(9500, 'pine', 1);
    E('pad', 8300); E('hop', 9200); E('snowy', 9650); C(9400);
    P(7700, 310, 480, 34, 'blue'); for (let k = 0; k < 5; k++) ICE(7750 + k * 95, 344, 70 + (k % 2) * 25);
    row(7760, 5, 95, 'v', 0, 520); it(7940, 250, 'c'); E('snowy', 8240);
    row(9950, 5, 50, 'v', 40); arc(8400, 8800, 110, 7, 'v');
    B(10600, 376, 'box', 'glasses'); BR(10664, 376, 2, 'brick'); E('snowy', 10850);
    P(11080, 520, 150, 34, 'blue'); P(11300, 450, 150, 34, 'pink'); it(11375, 330, 'g');
    G([[11500, 600], [11800, 600]]);
    HX = 11800;
  } else if (id === 5) {
    L.name = 'Cartridge Castle'; L.zone = levelZone(5); L.theme = THEMES.castle; L.time = 450;
    L.lava = 760; L.deathY = 900; L.camBottom = 840;
    G([[-300, 560], [900, 560]]);
    T(-60, 'torch', 1); T(300, 'pillar', 1); T(650, 'torch', 1); T(850, 'pillar', 0.9);
    row(250, 4, 60); B(450, 336, 'box', 'mix'); B(514, 336, 'brick'); B(578, 336, 'box', 'v'); E('knight', 760);
    TIP(560, 'SHIELD KNIGHTS BLOCK ROLLS FROM THE FRONT: STOMP THEM!', '#d8e0ff');
    P(990, 520, 120, 34, 'pink'); it(1050, 470, 'v');
    G([[1150, 600], [2000, 600]]);
    stair(1350, 3, 600); E('hop', 1650); E('knight', 1850); T(1600, 'torch', 1); B(1700, 312, 'box', 'c');
    M(2080, 540, 150, 0, 120, 3); M(2340, 480, 150, 180, 0, 3.2);
    row(2110, 2, 55, 'v', 0, 480); row(2390, 3, 50, 'v', 0, 420);
    E('bat', 2300, 0); L.enemies[L.enemies.length - 1].ay = 330;
    G([[2700, 560], [3000, 560], [3400, 640], [4100, 640], [4400, 560]]);
    T(2800, 'pillar', 1); D(3450, 1); const lp = O(3750, 200); ring(lp.cx, lp.cy, 148, 12, 'v'); T(4300, 'torch', 1);
    P(4520, 520, 140, 34, 'pink'); E('bat', 4600, 0); L.enemies[L.enemies.length - 1].ay = 360; it(4590, 420, 'g');
    G([[4800, 600], [5800, 600]]);
    BR(5000, 432, 9, 'brick'); B(5256, 432, 'box', 'v'); E('pad', 5150); E('pad', 5450); E('hop', 5700);
    row(5040, 8, 64, 'v', 50); it(5300, 240, 'g'); // jump from the top of the brick row
    T(4900, 'torch', 1); T(5600, 'pillar', 1); C(5750);
    M(5880, 520, 150, 0, 140, 3); M(6130, 440, 150, 0, -140, 3, 1.5); M(6380, 520, 150, 220, 0, 3.5); M(6760, 460, 150, 0, 120, 3);
    row(5910, 2, 55, 'v', 0, 460); row(6160, 2, 55, 'v', 0, 330); row(6430, 3, 50, 'c', 0, 450); row(6790, 2, 55, 'v', 0, 400);
    E('bat', 6250, 0); L.enemies[L.enemies.length - 1].ay = 300; E('bat', 6650, 0); L.enemies[L.enemies.length - 1].ay = 330;
    // the flooding hall: lava rises while Retro is inside, so climb!
    G([[6950, 600], [7180, 600], [7240, 650, 'l'], [8480, 650]]);
    G([[8480, 330], [8700, 330], [9000, 600]]);
    C(7020); T(7100, 'torch', 1); T(8600, 'torch', 1);
    L.lavaBase = L.lava; L.rises.push({ x0: 7230, x1: 8490, top: 470, rate: 58 });
    P(7330, 560, 160, 34, 'pink'); P(7580, 490, 150, 34, 'blue'); P(7820, 420, 150, 34, 'pink'); P(8050, 360, 150, 34, 'blue'); P(8270, 300, 210, 34, 'pink');
    row(7370, 2, 60, 'v', 0, 500); row(7620, 2, 60, 'v', 0, 430); row(7860, 2, 60, 'c', 0, 360); row(8090, 2, 60, 'v', 0, 300); row(8310, 2, 60, 'v', 0, 240);
    B(8560, 140, 'box', 'glasses'); E('knight', 8660); E('hop', 8850);
    P(9100, 500, 130, 34, 'blue'); row(9120, 2, 50, 'v', 0, 450);
    G([[9300, 600], [10050, 600]]);
    T(9500, 'torch', 1); B(9600, 336, 'box', 'mix'); E('knight', 9700); C(9800); S(9450, 1350); it(9450, 140, 'g');
    G([[10050, 600], [10400, 600]]);
    HX = 10400;
  }
  {
    // ---------- generated levels (and World 1's second half): seeded, built from hand-tested sections ----------
    const cfg = GEN[id]; let seed = id * 7919 + 17;
    const rnd = () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    const rr = (a, b) => a + rnd() * (b - a), pick = a => a[Math.floor(rnd() * a.length)];
    const cols = ['pink', 'blue', 'yellow', 'green'];
    if (HX === null) {
      L.name = LEVELS[id - 1]; L.zone = levelZone(id); L.theme = THEMES[cfg.theme];
      if (cfg.lava || cfg.swamp) { L.lava = 760; L.deathY = 900; L.camBottom = 840; L.swamp = !!cfg.swamp; }
      if (cfg.water) { L.camBottom = 1120; L.deathY = 1300; }
      L.dark = !!cfg.dark;
      L.bpm = cfg.bpm;
    }
    L.time = 600;
    let d = cfg.d; const golds = [];
    let x = HX ?? -300, y = HX === null ? 560 : HY;
    const foe = (ex, flying) => {
      const t = flying ? 'bat' : pick(cfg.foes);
      if (t === 'bat') { E('bat', ex, 0); L.enemies[L.enemies.length - 1].ay = gy(ex) - 190; }
      else if (t === 'soldier') { for (let i = 0; i < 3; i++) { E(t, ex + (i - 1) * 70); L.enemies[L.enemies.length - 1].sq = i; } }
      else E(t, ex);
    };
    const deco = (x0, x1) => { for (let dx = x0 + rr(60, 200); dx < x1 - 60; dx += rr(300, 560)) T(dx, pick(cfg.deco), rr(0.85, 1.3)); };
    const foes = (x0, x1, n) => { for (let i = 0; i < n; i++) foe(x0 + (x1 - x0) * (i + 0.5) / n + rr(-40, 40)); };
    const flatPts = (x0, len, amp) => { const pts = [[x0, y]], n = Math.max(1, Math.round(len / 340)); for (let i = 1; i <= n; i++) pts.push([x0 + len * i / n, i === n ? 600 : Math.round(Math.min(650, Math.max(530, 600 + rr(-amp, amp))))]); return pts; };
    const blockRow = (bx, by) => {
      const pw = rnd() < 0.5 ? 'mix' : rnd() < 0.5 ? 'glasses' : 'c';
      B(bx, by, 'box', 'v'); B(bx + 64, by, 'brick'); B(bx + 128, by, 'box', pw); B(bx + 192, by, 'brick'); B(bx + 256, by, 'box', 'v');
    };
    const SEG = {
      start() { G([[-300, 560], [700, 560], [1000, 600]]); if (L.dark) LANT(420); deco(-200, 900); row(300, 5, 60); blockRow(520, 336); x = 1000; y = 600; },
      flat() { const len = 1100; G(flatPts(x, len, 30)); row(x + 200, 6, 64); foes(x + 300, x + len - 100, 1 + (d > 2)); deco(x, x + len); x += len; y = 600; },
      hills() { const len = 1500; G(flatPts(x, len, 70)); arc(x + 300, x + 1100, 110, 9, 'v'); foes(x + 300, x + len - 150, 1 + Math.floor(d / 2)); deco(x, x + len); x += len; y = 600; },
      loop() { G([[x, y], [x + 250, 600], [x + 1150, 600]]); D(x + 300, 1); const lp = O(x + 750, 200); ring(lp.cx, lp.cy, 146, 12, 'v'); deco(x + 1000, x + 1150); x += 1150; y = 600; },
      halfpipe() { G([[x, y], [x + 250, 600], [x + 550, 740], [x + 850, 600], [x + 1100, 600]]); row(x + 450, 5, 50, 'v', 40); foes(x + 900, x + 1080, 1); deco(x + 850, x + 1100); x += 1100; y = 600; },
      pits() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 300); x += 300; y = 600;
        const n = 2 + (d > 3); let px = x + 140, prevY = 600;
        for (let i = 0; i < n; i++) {
          let py = Math.round(Math.max(420, Math.min(560, prevY - rr(-50, 110)))); if (i === n - 1) py = Math.max(py, 480);
          P(px, py, 150, 34, cols[i % 4]); row(px + 25, 2, 60, 'v', 0, py - 50);
          if (i === 1) golds.push([px + 75, py - 160]);
          prevY = py; px += 150 + rr(150, 200);
        }
        if (d > 1) foe(x + (px - x) / 2, true);
        x = px - 20 + rr(0, 30); G([[x, 600], [x + 400, 600]]); deco(x + 100, x + 400); x += 400; y = 600;
      },
      movers() {
        G([[x, y], [x + 400, 600]]); B(x + 336, 536, 'stone'); deco(x, x + 300); x += 400;
        M(x + 50, 560, 200, 0, 110, 3.4); M(x + 335, 470, 200, 210, 0, 4.2); M(x + 760, 540, 200, 0, 120, 3.6, 1.5);
        row(x + 100, 2, 60, 'v', 0, 470); row(x + 390, 3, 50, 'c', 0, 380); row(x + 810, 2, 60, 'v', 0, 450);
        if (d > 2) foe(x + 500, true);
        x += 990; G([[x, 600], [x + 300, 600]]); x += 300; y = 600;
      },
      spring() {
        G([[x, y], [x + 300, 600]]); S(x + 220, 1250); x += 300;
        G([[x, 420], [x + 800, 420]]); row(x + 100, 7, 64, 'v', 0, 360); foes(x + 300, x + 700, 1);
        B(x + 330, 228, 'box', 'c'); B(x + 394, 228, 'brick'); golds.push([x + 600, 200]); deco(x, x + 800);
        x += 800; G([[x, 600], [x + 300, 600]]); x += 300; y = 600;
      },
      high() {
        G([[x, y], [x + 1300, 600]]); S(x + 150, 1500);
        P(x + 220, 260, 160, 34, 'pink'); P(x + 450, 220, 160, 34, 'blue'); P(x + 700, 260, 200, 34, 'yellow');
        row(x + 240, 3, 50, 'v', 0, 210); row(x + 470, 3, 50, 'v', 0, 170); golds.push([x + 800, 160]);
        foes(x + 500, x + 1200, 1 + (d > 3)); row(x + 900, 5, 60); deco(x, x + 1300); x += 1300; y = 600;
      },
      fort() {
        G([[x, y], [x + 1300, 600]]); blockRow(x + 200, 376); BR(x + 264, 184, 3, 'brick'); golds.push([x + 328, 130]);
        foes(x + 600, x + 1250, 2 + Math.floor(d / 2)); row(x + 650, 6, 64); deco(x, x + 1300); x += 1300; y = 600;
      },
      stairs() {
        G([[x, y], [x + 1000, 600]]); stair(x + 150, 3, 600); P(x + 342, 408, 256, 34, pick(cols)); row(x + 370, 4, 56, 'v', 0, 360);
        stair(x + 598, 3, 600, -1); foes(x + 820, x + 980, 1); deco(x, x + 1000); x += 1000; y = 600;
      },
      ramp() {
        G([[x, y], [x + 200, 520], [x + 850, 690], [x + 1200, 690], [x + 1510, 590, 'q']]); D(x + 900, 1); D(x + 1050, 1);
        arc(x + 1550, x + 1830, 170, 6, 'v', 520); deco(x, x + 600); x += 1850;
        G([[x, 620], [x + 300, 620], [x + 600, 600]]); deco(x + 100, x + 600); x += 600; y = 600;
      },
      // ---- Boombox Beach: giant boomboxes blast Retro into the sky on every pulse ----
      boomgap() {
        G([[x, y], [x + 520, 600]]); BOOM(x + 300, 1.7, rr(0, 1)); deco(x, x + 200); for (let i = 0; i < 4; i++) it(x + 300, 380 - i * 70); x += 520;
        P(x + 110, 260, 220, 34, 'yellow'); row(x + 135, 3, 70, 'v', 0, 210);
        P(x + 470, 300, 220, 34, 'pink'); row(x + 495, 3, 70, 'v', 0, 250); golds.push([x + 580, 170]);
        if (d > 1) foe(x + 360, true);
        x += 760; G([[x, 600], [x + 500, 600]]); foes(x + 200, x + 480, 1); deco(x + 50, x + 500); x += 500; y = 600;
      },
      boomtower() {
        G([[x, y], [x + 520, 600], [x + 540, 230, 'l'], [x + 1300, 230], [x + 1560, 600], [x + 1900, 600]]);
        BOOM(x + 420, 1.6, rr(0, 1)); deco(x, x + 300); row(x + 640, 7, 80, 'v', 0, 170); golds.push([x + 980, 70]);
        E('crab', x + 1100); L.enemies[L.enemies.length - 1].y = 230; T(x + 1250, pick(cfg.deco), 0.9, 236);
        foes(x + 1600, x + 1880, 1); x += 1900; y = 600;
      },
      crabs() {
        const len = 1500; G(flatPts(x, len, 40)); for (let i = 0; i < 2 + (d > 2); i++) E('crab', x + 400 + i * 420);
        BOOM(x + 760, 1.9, rr(0, 1)); arc(x + 600, x + 920, 260, 7, 'v'); blockRow(x + 1050, 376); deco(x, x + len); x += len; y = 600;
      },
      // ---- Walkman Waves: lagoons to swim through while the tide rolls in and out ----
      lagoon() {
        const len = 1700, x0 = x;
        G([[x, y], [x + 220, 600], [x + 520, 980], [x + len - 520, 980], [x + len - 220, 600], [x + len, 600]]);
        L.water.push({ x0: x + 200, x1: x + len - 200, y: 650, floor: 980 });
        row(x + 560, 5, 70, 'v', 0, 880); arc(x + 900, x + 1200, 120, 5, 'v', 900);
        E('jelly', x + 720, 800); E('jelly', x + 1150, 760); golds.push([x + len / 2, 940]);
        deco(x0, x0 + 160); deco(x + len - 160, x + len); x += len; y = 600;
      },
      reef() {
        const len = 2300;
        G([[x, y], [x + 220, 600], [x + 520, 1000], [x + len - 520, 1000], [x + len - 220, 600], [x + len, 600]]);
        L.water.push({ x0: x + 200, x1: x + len - 200, y: 650, floor: 1000 });
        G([[x + 720, 1000], [x + 780, 615, 'o'], [x + 920, 615], [x + 980, 1000, 'q']]); row(x + 790, 3, 60, 'v', 0, 560); T(x + 850, 'palm', 0.8, 621);
        G([[x + 1360, 1000], [x + 1410, 700, 'o'], [x + 1530, 700], [x + 1580, 1000, 'q']]);
        E('jelly', x + 620, 820); E('jelly', x + 1150, 860); E('jelly', x + 1700, 800);
        row(x + 1000, 4, 70, 'v', 0, 940); row(x + 1600, 4, 70, 'c', 0, 950); golds.push([x + 1180, 960]); it(x + 1470, 640, 'v');
        x += len; y = 600;
      },
      // ---- Jukebox Jungle: swing across chasms on vines ----
      vines() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 260); x += 300;
        const n = 3 + (d > 2);
        for (let i = 0; i < n; i++) { const ax = x + 170 + i * 290; VINE(ax, 120, 300, i % 2 ? -0.7 : 0.7); arc(ax - 120, ax + 120, 60, 4, 'v', 470); }
        golds.push([x + 170 + 290 * (n - 1) / 2 + 145, 250]);
        x += 170 + (n - 1) * 290 + 250; G([[x, 600], [x + 500, 600]]); foes(x + 250, x + 480, 1); deco(x + 50, x + 500); x += 500; y = 600;
      },
      canopy() {
        G([[x, y], [x + 300, 600]]); x += 300;
        for (let i = 0; i < 4; i++) { const ax = x + 170 + i * 300; VINE(ax, 110, 300, i % 2 ? 0.7 : -0.7); arc(ax - 110, ax + 110, 50, 3, 'v', 480); }
        for (let i = 0; i < 3; i++) { const sx = x + 320 + i * 300; E('snake', sx, 140); const e = L.enemies[L.enemies.length - 1]; e.ay = 100; e.drop = 330; }
        golds.push([x + 620, 300]);
        x += 170 + 3 * 300 + 250; G([[x, 600], [x + 400, 600]]); deco(x + 50, x + 400); x += 400; y = 600;
      },
      // ---- Bassline Bayou: platforms that pop in and out on the beat ----
      beatpads() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 260); x += 300;
        const n = 6; for (let i = 0; i < n; i++) { BEAT(x + 60 + i * 230, 540 - (i % 2) * 50 - (i === 3 ? 60 : 0), 180, i % 2); row(x + 100 + i * 230, 2, 60, 'v', 0, 470 - (i % 2) * 50); }
        golds.push([x + 60 + 3 * 230 + 80, 330]);
        x += 60 + n * 230 + 40; G([[x, 600], [x + 400, 600]]); deco(x + 60, x + 400); x += 400; y = 600;
      },
      beatstairs() {
        G([[x, y], [x + 300, 600]]); x += 300;
        const st = [[60, 520], [290, 430], [520, 340], [750, 250], [980, 340], [1210, 430], [1440, 520]];
        st.forEach(([dx, yy], i) => { BEAT(x + dx, yy, 185, i % 2); row(x + dx + 40, 2, 70, 'v', 0, yy - 50); });
        it(x + 835, 160, 'c'); golds.push([x + 835, 100]); if (d > 2) foe(x + 700, true);
        x += 1680; G([[x, 600], [x + 400, 600]]); deco(x + 60, x + 400); x += 400; y = 600;
      },
      gators() {
        const len = 1600; G(flatPts(x, len, 30)); for (let i = 0; i < 2; i++) E('gator', x + 500 + i * 600);
        P(x + 700, 380, 200, 34, 'green'); row(x + 720, 3, 70, 'v', 0, 330); blockRow(x + 1200, 376); deco(x, x + len); x += len; y = 600;
      },
      // ---- Pressing Plant: record presses slam down, conveyor belts push you around ----
      presses() {
        const len = 1500; G([[x, y], [x + len, 600]]);
        for (let i = 0; i < 3; i++) { PRESS(x + 350 + i * 380, 150, 2.6, i * 0.75); row(x + 330 + i * 380, 2, 50, 'v', 0, 540); }
        golds.push([x + 730, 540]); foes(x + 1350, x + 1480, 1); deco(x, x + 200); x += len; y = 600;
      },
      belts() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 260); x += 300;
        BELT(x + 40, 560, 460, -150); row(x + 90, 5, 80, 'v', 0, 500);
        BELT(x + 620, 500, 420, 170); BELT(x + 1150, 430, 380, -190); row(x + 1180, 4, 80, 'v', 0, 370); golds.push([x + 1340, 250]);
        x += 1620; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); x += 400; y = 600;
      },
      beltpress() {
        G([[x, y], [x + 1500, 600]]); BELT(x + 150, 560, 1200, 200);
        for (let i = 0; i < 3; i++) PRESS(x + 400 + i * 330, 140, 2.2, i * 0.6);
        row(x + 380, 10, 90, 'v', 0, 500); golds.push([x + 730, 500]); x += 1500; y = 600;
      },
      // ---- VHS Haunt: lights out — the glasses glow, lanterns light the way, ghosts drift after you ----
      hauntrun() {
        const len = 1700; G(flatPts(x, len, 40)); LANT(x + 120); LANT(x + 900);
        for (let i = 0; i < 2 + (d > 3); i++) { E('ghost', x + 600 + i * 500, gy(x + 600 + i * 500) - 220); }
        row(x + 300, 5, 64); blockRow(x + 1150, 376); golds.push([x + 1278, 250]); foes(x + 1400, x + 1650, 1); deco(x, x + len); x += len; y = 600;
      },
      // ---- Rewind Manor: floors crumble away and rewind back; giant clock pendulums swing ----
      crumblebridge() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 260); x += 300;
        const n = 6 + (d > 4); for (let i = 0; i < n; i++) { CRUMB(x + 40 + i * 170, 560 - Math.round(Math.sin(i * 1.3) * 40)); row(x + 75 + i * 170, 2, 60, 'v', 0, 500 - Math.round(Math.sin(i * 1.3) * 40)); }
        E('book', x + 85 * n, 330); golds.push([x + 85 * n, 230]);
        x += 40 + n * 170 + 30; G([[x, 600], [x + 400, 600]]); deco(x + 50, x + 400); x += 400; y = 600;
      },
      crumbleclimb() {
        const len = 1500; G([[x, y], [x + len, 600]]);
        [[150, 500], [380, 410], [610, 320], [840, 230], [1070, 320]].forEach(([dx, yy]) => { CRUMB(x + dx, yy, 150); row(x + dx + 35, 2, 70, 'v', 0, yy - 50); });
        golds.push([x + 915, 120]); E('book', x + 700, 200); foes(x + 1250, x + 1480, 1); deco(x, x + len); x += len; y = 600;
      },
      pendulums() {
        const len = 1600; G([[x, y], [x + len, 600]]);
        for (let i = 0; i < 3 + (d > 4); i++) { PEND(x + 350 + i * 360, 110, 390, 2.4, i * 1.4); it(x + 350 + i * 360, 470, 'c'); }
        row(x + 200, 3, 60); E('book', x + 900, 260); golds.push([x + 530 + 360, 340]); deco(x, x + 150); x += len; y = 600;
      },
      // ---- Synth Space Station: gravity-flip zones — walk the ceiling, jump "down" across the gaps ----
      flipzone() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 250); x += 300;
        const z = x, len = 1700; L.flipZones.push({ x0: z - 60, x1: z + len });
        const ceils = [[z - 150, 150, 560], [z + 540, 150, 420], [z + 1090, 110, 360], [z + 1580, 150, 400]];
        ceils.forEach(([cx, cy, w]) => { CEIL(cx, cy, w); row(cx + 60, Math.floor((w - 80) / 80), 80, 'v', 0, cy + 100); });
        for (let i = 0; i < 3; i++) { const g0 = ceils[i][0] + ceils[i][2], g1 = ceils[i + 1][0], mx = (g0 + g1) / 2; arc(mx - 90, mx + 90, -140, 3, 'v', ceils[i][1] + 120); }
        golds.push([z + 1270, 380]); if (d > 3) E('ufo', z + 800, 470);
        x = z + len; G([[x, 600], [x + 600, 600]]); deco(x + 150, x + 600); x += 600; y = 600;
      },
      ufos() {
        const len = 1600; G(flatPts(x, len, 30)); for (let i = 0; i < 2; i++) E('ufo', x + 500 + i * 600, 260);
        blockRow(x + 650, 376); row(x + 200, 4, 64); BR(x + 1150, 440, 3, 'brick'); golds.push([x + 1214, 360]); deco(x, x + len); x += len; y = 600;
      },
      // ---- Starfield Stereo: speaker cannons fire Retro across the void; drifting asteroids ----
      cannons() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 260); x += 300;
        const c1 = [x + 140, 460], c2 = [x + 680, 230], c3 = [x + 1230, 380], land = [x + 1720, 560];
        CANNON(c1[0], c1[1], { sweep: [-1.3, -0.1], per: 2.6 }); CANNON(c2[0], c2[1], { to: c3, auto: true }); CANNON(c3[0], c3[1], { to: land, auto: true });
        for (const [a, b] of [[c1, c2], [c2, c3]]) for (let i = 1; i < 4; i++) it(a[0] + (b[0] - a[0]) * i / 4, a[1] + (b[1] - a[1]) * i / 4 - 36);
        golds.push([c2[0], c2[1] - 170]); it(c2[0], c2[1] - 110, 'c');
        x += 1600; G([[x, 600], [x + 600, 600]]); foes(x + 350, x + 580, 1); deco(x + 100, x + 600); x += 600; y = 600;
      },
      asteroids() {
        G([[x, y], [x + 300, 600]]); x += 300;
        M(x + 90, 520, 220, 0, 110, 3.2); M(x + 470, 430, 200, 250, 0, 4.4); M(x + 1000, 480, 220, 0, -140, 3.6, 1); M(x + 1330, 380, 200, 0, 120, 3, 2);
        for (const m of L.movers.slice(-4)) { m.skin = 'rock'; row(m.x + 50, 2, 70, 'v', 0, m.y - 60); }
        E('comet', 0, 0); Object.assign(L.enemies[L.enemies.length - 1], { ax: x + 400, ay: 300, r: 100 });
        E('comet', 0, 0); Object.assign(L.enemies[L.enemies.length - 1], { ax: x + 1180, ay: 300, r: 110, ph: 2 });
        golds.push([x + 1430, 220]);
        x += 1620; G([[x, 600], [x + 400, 600]]); deco(x + 60, x + 400); x += 400; y = 600;
      },
      // ---- Glitch Core: laser gates, and a wall of corruption that chases you ----
      lasers() {
        const len = 1700; G([[x, y], [x + len, 600]]);
        for (let i = 0; i < 4; i++) { LASER(x + 300 + i * 340, 320, 2.4, i * 0.55); row(x + 330 + i * 340, 3, 50, 'v', 0, 540); }
        E('virus', x + 800); golds.push([x + 980, 420]); deco(x, x + 200); x += len; y = 600;
      },
      chase() {
        G([[x, y], [x + 700, 600]]); row(x + 300, 6, 64); const x0 = x + 250;
        let cx = x + 700;
        for (let i = 0; i < 5; i++) { cx += 160; const len = 380 + (i * 97) % 140, h = 600 - (i % 2) * 40; G([[cx, h], [cx + len, h]]); row(cx + 60, 4, 70, 'v', 0, h - 64); if (i === 2) E('virus', cx + len - 80); if (i === 3) golds.push([cx - 80, h - 220]); cx += len; }
        cx += 160; G([[cx, 600], [cx + 700, 600]]); L.chases.push({ x0, x1: cx + 300, wx: 0, on: false, done: false });
        x = cx + 700; y = 600;
      },
      // ======== World 4: Neo Retro City ========
      // ---- Skate Park Plaza: grind rails across the gaps ----
      grind() {
        G([[x, y], [x + 450, 600]]); TIP(x + 40, 'Land on a rail to GRIND!', '#ffe27a'); row(x + 150, 3, 60); deco(x, x + 300);
        RAIL(x + 330, 470, x + 1330, 560); for (let i = 0; i < 8; i++) { const ix = x + 420 + i * 115; it(ix, 470 + (ix - x - 330) * 0.09 - 60); }
        RAIL(x + 700, 300, x + 1200, 350); row(x + 760, 4, 110, 'v', 0, 250); golds.push([x + 980, 190]);
        if (d > 2) foe(x + 900, true);
        x += 1400; G([[x, 600], [x + 500, 600]]); foes(x + 250, x + 480, 1); deco(x + 50, x + 500); x += 500; y = 600;
      },
      stairrail() {
        G([[x, y], [x + 300, 600], [x + 310, 400, 'l'], [x + 700, 400]]); S(x + 200, 1250); deco(x, x + 150);
        row(x + 360, 5, 64, 'v', 0, 340); foe(x + 560); golds.push([x + 500, 210]);
        RAIL(x + 720, 430, x + 1500, 580); for (let i = 0; i < 6; i++) { const ix = x + 800 + i * 120; it(ix, 430 + (ix - x - 720) * 0.192 - 60); }
        G([[x + 700, 640], [x + 1500, 640], [x + 1600, 600], [x + 1900, 600]]); deco(x + 1550, x + 1900);
        x += 1900; y = 600;
      },
      // ---- Mixtape Metro: express trains thunder through, commuter cars ferry you over the tracks ----
      tracks() {
        const len = 1900; G([[x, y], [x + len, 600]]); TIP(x + 40, 'Train coming? Get up on a platform!', '#ff8a8a');
        TRAIN(x + 250, x + 1650, 6.2, rr(0, 2));
        [[350, 400], [800, 410], [1250, 400]].forEach(([dx, py], i) => { P(x + dx, py, 200, 34, cols[i % 4]); row(x + dx + 40, 3, 60, 'v', 0, py - 50); });
        E('rat', x + 600); E('rat', x + 1100); golds.push([x + 900, 240]);
        deco(x, x + 200); deco(x + 1700, x + len); x += len; y = 600;
      },
      commuter() {
        G([[x, y], [x + 300, 600]]); deco(x, x + 250); x += 300;
        M(x + 60, 470, 380, 440, 0, 5.2); M(x + 940, 420, 380, 380, 0, 4.6, 1.2);
        for (const m of L.movers.slice(-2)) m.skin = 'car';
        row(x + 100, 4, 80, 'v', 0, 410); row(x + 980, 4, 80, 'v', 0, 360); golds.push([x + 900, 220]);
        if (d > 2) foe(x + 700, true);
        x += 1800; G([[x, 600], [x + 400, 600]]); deco(x + 50, x + 400); x += 400; y = 600;
      },
      // ---- Rooftop Radio: zip lines between the antenna towers ----
      zips() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Jump up and grab the zip line!', '#ffe27a'); deco(x, x + 200);
        ZIP(x + 220, 360, x + 1320, 470); for (let i = 0; i < 9; i++) { const ix = x + 350 + i * 110; it(ix, 360 + (ix - x - 220) * 0.1 + 60); }
        golds.push([x + 770, 290]); E('pigeon', x + 1000, 250);
        x += 1350; G([[x, 600], [x + 450, 600]]); foes(x + 250, x + 430, 1); deco(x + 100, x + 450); x += 450; y = 600;
      },
      // ---- Laser Disco: portals fold the dance floor ----
      portals() {
        G([[x, y], [x + 650, 600], [x + 660, 200, 'l'], [x + 1150, 200], [x + 1160, 600, 'l'], [x + 1800, 600]]);
        TIP(x + 40, 'Dive into the portal!', '#7af6ff'); deco(x, x + 300);
        PORTAL([x + 520, 545, -1, 0], [x + 760, 140, 1, 0], '#7af6ff');
        row(x + 860, 4, 64, 'v', 0, 140); E('dancer', x + 1000, 200); golds.push([x + 980, 60]);
        PORTAL([x + 1420, 545, -1, 0], [x + 1620, 380, 0, -1], '#ff6ad8');
        for (let i = 0; i < 3; i++) it(x + 1620, 300 - i * 60); golds.push([x + 1620, 140]);
        foes(x + 1300, x + 1380, 1); deco(x + 1250, x + 1800); x += 1800; y = 600;
      },
      // ---- Mega Mall Mayhem: shopping-cart rampage ----
      carts() {
        const len = 2600; G([[x, y], [x + 1450, 600]]); G([[x + 1650, 600], [x + len, 600]]);
        TIP(x + 40, 'Hop in a cart and SMASH through! (Down to bail)', '#ffd447'); CART(x + 240); deco(x, x + 180);
        for (const dx of [700, 1250, 1950]) { B(x + dx, 536, 'brick'); B(x + dx, 472, 'brick'); }
        row(x + 450, 4, 64); row(x + 1000, 3, 64); arc(x + 1400, x + 1700, 150, 5, 'v'); row(x + 2150, 3, 64);
        E('crt', x + 1000); E('bot', x + 1800); E('pad', x + 2250); golds.push([x + 1282, 360]);
        B(x + len - 150, 536, 'stone'); B(x + len - 150, 472, 'stone'); B(x + len - 150, 408, 'stone');
        x += len; y = 600;
      },
      // ======== World 5: Wild Frontier ========
      // ---- Crystal Caverns: ropes over the chasms, rockfalls, moles ----
      ropes() {
        G([[x, y], [x + 250, 600]]); TIP(x + 20, 'Grab a rope! Up and Down to climb.', '#7af6ff'); deco(x, x + 200); x += 250;
        const n = 3; for (let i = 0; i < n; i++) { const rx = x + 200 + i * 340; ROPE(rx, 60, 540); it(rx, 300); it(rx, 380); arc(rx + 60, rx + 280, 60, 3, 'v', 420); }
        golds.push([x + 540, 140]); if (d > 3) foe(x + 500, true);
        x += 200 + (n - 1) * 340 + 260; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      mines() {
        const len = 1600; G(flatPts(x, len, 30));
        for (let i = 0; i < 4; i++) ROCK(x + 300 + i * 320, 150 + (i % 2) * 40);
        E('mole', x + 500); E('mole', x + 1150); P(x + 700, 420, 200, 34, 'blue'); row(x + 720, 3, 70, 'v', 0, 370); golds.push([x + 800, 250]);
        row(x + 200, 4, 64); deco(x, x + len); x += len; y = 600;
      },
      // ---- Volcano Vinyl: sinking obsidian rafts, meteor showers ----
      rafts() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Rafts sink in the lava - keep moving!', '#ff9a5a'); deco(x, x + 250); x += 300;
        const n = 5; for (let i = 0; i < n; i++) { const rx = x + 80 + i * 300, ry = 540 - (i % 2) * 50; RAFT(rx, ry, 170); row(rx + 40, 2, 60, 'v', 0, ry - 50); }
        golds.push([x + 765, 300]); if (d > 3) foe(x + 700, true);
        x += 80 + n * 300 + 40; G([[x, 600], [x + 400, 600]]); deco(x + 50, x + 400); x += 400; y = 600;
      },
      meteors() {
        const len = 1800; G(flatPts(x, len, 40)); METEORS(x + 100, x + len - 100, 1.3); TIP(x + 40, 'Meteors! Dodge the red targets!', '#ff9a5a');
        E('lizard', x + 600); E('lizard', x + 1350); P(x + 900, 420, 200, 34, 'pink'); row(x + 920, 3, 70, 'v', 0, 370); golds.push([x + 1000, 260]);
        row(x + 200, 5, 64); deco(x, x + len); x += len; y = 600;
      },
      // ---- Thunder Tape Peaks: gusting wind and lightning ----
      windy() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Mind the wind gauge!', '#d8f0ff'); x += 300;
        WIND(x - 300, x + 1900, 4.5, rr(0, 2));
        for (let i = 0; i < 4; i++) { const py = 520 - (i % 2) * 60; P(x + 110 + i * 330, py, 220, 34, cols[i % 4]); row(x + 150 + i * 330, 3, 60, 'v', 0, py - 50); }
        golds.push([x + 705, 300]); if (d > 3) foe(x + 600, true);
        x += 120 + 4 * 330; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      bolts() {
        const len = 1700; G(flatPts(x, len, 40)); BOLTS(x + 100, x + len - 100, 1.6); TIP(x + 40, 'Lightning! Keep on the move!', '#d8f0ff');
        E('kite', x + 700); E('kite', x + 1300); blockRow(x + 900, 376); golds.push([x + 1028, 250]);
        row(x + 200, 5, 64); deco(x, x + len); x += len; y = 600;
      },
      // ---- Pyramid of Pong: pressure switches open the temple gates for a few seconds ----
      gates() {
        const len = 1800; G([[x, y], [x + len, 600]]); TIP(x + 20, 'Step on the switch, then race the gates!', '#ffe27a');
        const g1 = GATE(x + 700), g2 = GATE(x + 1200); SWITCH(x + 250, 5, [g1, g2]);
        E('mummy', x + 950); row(x + 350, 5, 64); row(x + 1300, 4, 64); golds.push([x + 950, 380]);
        deco(x, x + 180); deco(x + 1400, x + len); x += len; y = 600;
      },
      gates2() {
        const len = 2000; G([[x, y], [x + 700, 600], [x + 1000, 450], [x + 1500, 450], [x + 1700, 600], [x + len, 600]]);
        const g1 = GATE(x + 1100), g2 = GATE(x + 1400); SWITCH(x + 200, 7, [g1, g2]);
        E('mummy', x + 600); E('mummy', x + 1250); stair(x + 400, 2, 600); row(x + 800, 4, 64); golds.push([x + 1250, 230]);
        deco(x, x + 150); deco(x + 1550, x + len); x += len; y = 600;
      },
      // ---- Sky Fortress Fidelity: Ferris wheels, propeller fans, deck cannons ----
      wheel() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'All aboard the Ferris wheel!', '#ffd447'); deco(x, x + 250); x += 300;
        WHEEL(x + 330, 300, 240, 6, 14); P(x + 500, 90, 220, 34, 'yellow'); row(x + 530, 3, 60, 'v', 0, 40); golds.push([x + 610, -40]);
        ring(x + 330, 300, 150, 8, 'v');
        x += 900; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      deck() {
        const len = 1700; G([[x, y], [x + len, 600]]); TIP(x + 20, 'Ride the fans up!', '#ffd447');
        FAN(x + 300, 120, 160); P(x + 460, 200, 260, 34, 'yellow'); row(x + 490, 3, 70, 'v', 0, 150); golds.push([x + 590, 80]);
        CANNON(x + 1000, 540, { sweep: [-1.3, -0.3], per: 2.6 }); E('propbot', x + 800); E('propbot', x + 1450);
        row(x + 1150, 5, 64); deco(x, x + 200); x += len; y = 600;
      },
      // ======== World 6: The Source ========
      // ---- 8-Bit Badlands: rifts flip between two dimensions ----
      rifts() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Touch a rift to flip dimensions!', '#7af6ff'); deco(x, x + 250); x += 300;
        [['A', 80, 520], ['B', 420, 470], ['A', 760, 520], ['B', 1100, 460]].forEach(([k, dx, py]) => { DIM(x + dx, py, 200, k); row(x + dx + 40, 3, 60, 'v', 0, py - 50); });
        RIFT(x + 350, 330); RIFT(x + 690, 280); RIFT(x + 1030, 300); golds.push([x + 860, 300]);
        x += 1450; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      riftclimb() {
        const len = 1700; G([[x, y], [x + len, 600]]);
        DIM(x + 100, 480, 180, 'A'); DIM(x + 400, 380, 180, 'B'); DIM(x + 700, 280, 180, 'A'); DIM(x + 1000, 180, 180, 'B');
        RIFT(x + 340, 300); RIFT(x + 640, 200); RIFT(x + 940, 100);
        it(x + 190, 430); it(x + 490, 330); it(x + 790, 230); it(x + 1090, 130); golds.push([x + 1090, 30]);
        foes(x + 1250, x + 1650, 2); deco(x + 1250, x + len); x += len; y = 600;
      },
      // ---- Speedrun Circuit: boost rings ----
      rings() {
        G([[x, y], [x + 500, 600]]); TIP(x + 20, 'Boost rings launch you!', '#ffd447'); deco(x, x + 300);
        const r1 = RING(x + 430, 540, -0.62); ringTrail(r1, 8);
        G([[x + 1300, 600], [x + 2000, 600]]);
        const r2 = RING(x + 1640, 520, -Math.PI / 2, 1500); ringTrail(r2, 4, 0.07); P(x + 1720, 180, 220, 34, 'pink'); row(x + 1750, 3, 60, 'v', 0, 130); golds.push([x + 1830, 60]);
        foes(x + 1350, x + 1550, 1); deco(x + 1300, x + 2000); x += 2000; y = 600;
      },
      // ---- Tower of Tapes: wall-jump shafts ----
      tower() {
        G([[x, y], [x + 460, 600]]); G([[x + 460, -150], [x + 800, -150], [x + 2100, 600], [x + 2400, 600]]);
        for (let yy = 320; yy >= -460; yy -= 64) B(x + 216, yy, 'stone');
        GRIP(x + 240, x + 480, -500, 600, x + 460);
        TIP(x + 20, 'Wall jump: jump while touching a wall!', '#ffd447');
        for (let i = 0; i < 8; i++) it(x + 370, 500 - i * 90); golds.push([x + 370, -230]);
        E('spider', x + 1250, -200); Object.assign(L.enemies[L.enemies.length - 1], { range: 210, thread: true });
        for (let i = 0; i < 8; i++) { const ix = x + 900 + i * 140; it(ix, -150 + (ix - x - 800) * 750 / 1300 - 60); }
        x += 2400; y = 600;
      },
      // ---- Pixel Paint Studio: speed gel and bounce gel ----
      paint() {
        G([[x, y], [x + 900, 600]]); PAINT(x + 150, x + 850, 'speed'); TIP(x + 20, 'Blue paint = SPEED, pink paint = BOUNCE!', '#3ad0ff');
        row(x + 200, 6, 100); arc(x + 950, x + 1500, 180, 7, 'v', 450);
        G([[x + 1550, 600], [x + 2300, 600]]); PAINT(x + 1750, x + 1900, 'bounce'); P(x + 1650, 300, 300, 34, 'pink'); row(x + 1680, 4, 70, 'v', 0, 250); golds.push([x + 1800, 170]);
        foes(x + 2000, x + 2250, 1); deco(x + 1950, x + 2300); x += 2300; y = 600;
      },
      paintpit() {
        G([[x, y], [x + 200, 600], [x + 230, 740, 'l'], [x + 430, 740], [x + 460, 600, 'l'], [x + 700, 600], [x + 730, 740, 'l'], [x + 930, 740], [x + 960, 600, 'l'], [x + 1300, 600]]);
        PAINT(x + 240, x + 420, 'bounce'); PAINT(x + 740, x + 920, 'bounce');
        arc(x + 230, x + 430, 200, 4, 'v', 600); E('brush', x + 580); golds.push([x + 830, 300]);
        deco(x + 980, x + 1300); x += 1300; y = 600;
      },
      // ======== World 1 second halves (copies of the hand-tested World 1 set pieces) ========
      tramps() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Chain the trampolines!', '#ffe066'); deco(x, x + 250); x += 300;
        const n = 3 + (d > 2); for (let i = 0; i < n; i++) { TRAMP(x + 65 + i * 200, 560 - i * 30, 150, i % 2 ? '#4a9aff' : undefined); row(x + 95 + i * 200, 2, 50, 'v', 0, 430 - i * 40); }
        golds.push([x + 65 + n * 100, 250]); if (d > 1) foe(x + n * 100, true);
        x += 65 + n * 200 + 20; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      drafts() {
        G([[x, y], [x + 300, 600], [x + 400, 560]]); TIP(x + 20, 'Updrafts! Hold jump to rise faster', '#ffe0a0'); deco(x, x + 250); x += 400;
        DRAFT(x + 70, 140, 330); P(x + 300, 420, 150, 34, 'blue'); DRAFT(x + 530, 140, 210); DRAFT(x + 850, 140, 330);
        for (let k = 0; k < 3; k++) { it(x + 140, 640 - k * 100); it(x + 920, 640 - k * 100); }
        row(x + 330, 2, 60, 'v', 0, 370); golds.push([x + 600, 150]); row(x + 730, 2, 60, 'c', 0, 240);
        foe(x + 400, true); L.enemies[L.enemies.length - 1].ay = 260;
        x += 1050; G([[x, 600], [x + 500, 600]]); foes(x + 250, x + 480, 1); deco(x + 50, x + 500); x += 500; y = 600;
      },
      bumpers() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Bounce across on the bumpers!', '#ff9ae0'); deco(x, x + 250); x += 300;
        BUMP(x + 290, 570, 44); BUMP(x + 700, 550, 44, '#7af6ff'); BUMP(x + 1100, 570, 44);
        arc(x, x + 290, 200, 5, 'v', 430); arc(x + 290, x + 700, 230, 5, 'c', 440); arc(x + 700, x + 1100, 230, 5, 'v', 440);
        golds.push([x + 900, 200]); if (d > 2) foe(x + 500, true);
        x += 1250; G([[x, 600], [x + 500, 600]]); foes(x + 250, x + 480, 1); deco(x + 50, x + 500); x += 500; y = 600;
      },
      icicles() {
        const len = 1400; G([[x, y], [x + len, 600]]); TIP(x + 20, 'Watch out for falling icicles!', '#bfe8ff');
        P(x + 300, 300, 480, 34, 'blue'); for (let k = 0; k < 5; k++) ICE(x + 350 + k * 95, 334, 70 + (k % 2) * 25);
        row(x + 360, 5, 95, 'v', 0, 520); golds.push([x + 540, 240]);
        foes(x + 900, x + len - 80, 1 + (d > 2)); deco(x, x + len); x += len; y = 600;
      },
      rising() {
        // the flooding hall: the lava rises while Retro is inside, so climb!
        G([[x, y], [x + 230, 600], [x + 290, 650, 'l'], [x + 1530, 650]]); G([[x + 1530, 330], [x + 1750, 330], [x + 2050, 600]]);
        TIP(x + 20, 'The lava is rising - climb!', '#ff9a5a'); L.lavaBase = L.lava; L.rises.push({ x0: x + 280, x1: x + 1540, top: 470, rate: 58 + 8 * (d - 3) });
        P(x + 380, 560, 160, 34, 'pink'); P(x + 630, 490, 150, 34, 'blue'); P(x + 870, 420, 150, 34, 'pink'); P(x + 1100, 360, 150, 34, 'blue'); P(x + 1320, 300, 210, 34, 'pink');
        row(x + 420, 2, 60, 'v', 0, 500); row(x + 670, 2, 60, 'v', 0, 430); row(x + 910, 2, 60, 'c', 0, 360); row(x + 1140, 2, 60, 'v', 0, 300); row(x + 1360, 2, 60, 'v', 0, 240);
        golds.push([x + 1640, 200]); x += 2050; G([[x, 600], [x + 300, 600]]); x += 300; y = 600;
      },
      // ======== World 7: Coral Cassette Sea ========
      kelp() {
        const len = 2600, x0 = x;
        G([[x, y], [x + 220, 600], [x + 520, 980], [x + len - 520, 980], [x + len - 220, 600], [x + len, 600]]);
        L.water.push({ x0: x + 200, x1: x + len - 200, y: 650, floor: 980 }); TIP(x + 20, 'Ride the currents - bubble columns lift you up!', '#9af0ff');
        CURRENT(x + 560, x + 1150, 650, 1000, -240); CURRENT(x + 1400, x + 2000, 650, 1000, 320);
        G([[x + 1150, 980], [x + 1200, 760, 'o'], [x + 1330, 760], [x + 1380, 980, 'q']]); row(x + 1200, 3, 60, 'v', 0, 700);
        row(x + 600, 5, 100, 'v', 0, 900); row(x + 1450, 5, 100, 'v', 0, 820);
        BUBBLE(x + 2030, 120, 300); P(x + 2160, 380, 200, 34, 'blue'); row(x + 2190, 3, 60, 'v', 0, 330); golds.push([x + 2290, 300]);
        E('fish', x + 900, 860); E('fish', x + 1700, 800); if (d > 5) MINE(x + 1600, 880);
        deco(x0, x0 + 160); deco(x + len - 160, x + len); x += len; y = 600;
      },
      seamines() {
        const len = 2400, x0 = x;
        G([[x, y], [x + 220, 600], [x + 520, 980], [x + len - 640, 980], [x + len - 220, 600], [x + len, 600]]);
        L.water.push({ x0: x + 200, x1: x + len - 200, y: 650, floor: 980 }); TIP(x + 20, 'Sea mines! Swim past before they blow!', '#ff9a9a');
        for (const [mx, my] of [[700, 820], [1000, 900], [1250, 760], [1550, 880], [1850, 780]]) MINE(x + mx, my);
        if (d > 5) MINE(x + 1400, 700);
        row(x + 560, 6, 90, 'v', 0, 940); arc(x + 1100, x + 1400, 110, 5, 'v', 900); golds.push([x + 1200, 950]);
        E('puffer', x + 1500); deco(x0, x0 + 160); deco(x + len - 160, x + len); x += len; y = 600;
      },
      geysers() {
        const len = 2200; G([[x, y], [x + len, 600]]); TIP(x + 20, 'Stand on a geyser and ride the blast!', '#9af0ff');
        for (let i = 0; i < 3; i++) {
          const gx = x + 300 + i * 650; GEYSER(gx, 2.4, i * 0.8);
          for (let k = 0; k < 5; k++) B(gx + 200, 600 - 64 * (k + 1), 'stone');
          row(gx - 40, 3, 40, 'v', 0, 400); if (i === 1) golds.push([gx + 232, 170]);
          if (i < 2) foe(gx + 420);
        }
        deco(x, x + len); x += len; y = 600;
      },
      rapids() {
        const len = 2800, x0 = x;
        G([[x, y], [x + 220, 600], [x + 520, 980], [x + len - 520, 980], [x + len - 220, 600], [x + len, 600]]);
        L.water.push({ x0: x + 200, x1: x + len - 200, y: 650, floor: 980 }); TIP(x + 20, 'The rapids sweep you along - dodge the mines!', '#9af0ff');
        CURRENT(x + 400, x + len - 400, 650, 1000, 420);
        for (const [mx, my] of [[800, 700], [1100, 900], [1400, 760], [1700, 880], [2000, 720], [2300, 860]]) MINE(x + mx, my);
        row(x + 700, 8, 180, 'v', 0, 820); golds.push([x + 1550, 950]);
        deco(x0, x0 + 160); deco(x + len - 160, x + len); x += len; y = 600;
      },
      // ======== World 8: Toy Box Town ========
      jacks() {
        const len = 2000; G([[x, y], [x + len, 600]]); TIP(x + 20, 'Stand on a jack-in-the-box and wait for the BOING!', '#ffd447');
        for (let i = 0; i < 3; i++) {
          const jx = x + 300 + i * 560; JACK(jx, 2.2, i * 0.7);
          for (let k = 0; k < 6; k++) B(jx + 150, 600 - 64 * (k + 1), 'stone');
          row(jx + 150, 2, 40, 'v', 0, 160); if (i === 1) golds.push([jx + 182, 60]);
          if (i < 2) foe(jx + 330);
        }
        deco(x, x + len); x += len; y = 600;
      },
      dominos() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Dominoes topple behind you - RUN!', '#ff9a9a'); deco(x, x + 250); x += 300;
        const n = 14 + (d > 6 ? 2 : 0); DOMINOS(x + 40, n, 480, d > 6 ? 0.19 : 0.21);
        row(x + 80, n - 1, 80, 'v', 0, 430); golds.push([x + 40 + n * 40, 300]);
        x += 40 + n * 80 + 40; G([[x, 600], [x + 400, 600]]); deco(x + 50, x + 400); x += 400; y = 600;
      },
      windups() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Wind-up platforms only move while you ride them!', '#ffd447'); deco(x, x + 250); x += 300;
        WINDUP(x + 60, 540, 180, 520); WINDUP(x + 880, 470, 180, 480);
        row(x + 300, 4, 100, 'v', 0, 460); row(x + 1100, 4, 100, 'v', 0, 390); golds.push([x + 1150, 280]);
        if (d > 5) foe(x + 700, true);
        x += 1600; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      balls() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Bounce from ball to ball!', '#ff9ae0'); deco(x, x + 250); x += 300;
        const cs = ['#ff5a8a', '#3a8aff', '#ffd447', '#5ad06a', '#b05aff'];
        for (let i = 0; i < 5; i++) { BALL(x + 120 + i * 260, 540 - i * 20, 70, cs[i]); row(x + 100 + i * 260, 2, 40, 'v', 0, 380 - i * 20); }
        golds.push([x + 640, 120]); if (d > 6) foe(x + 500, true);
        x += 120 + 4 * 260 + 220; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      // ======== World 9: Candy Carnival ========
      balloons() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Pop balloons to bounce across!', '#ff9ae0'); deco(x, x + 250); x += 300;
        const cs = ['#ff5a8a', '#3a8aff', '#ffd447', '#5ad06a', '#b05aff', '#ff8a3a'];
        for (let i = 0; i < 6; i++) BALLOON(x + 150 + i * 250, 420 - (i % 2) * 40, cs[i]);
        arc(x + 150, x + 1400, 200, 10, 'v', 380); golds.push([x + 775, 150]);
        x += 150 + 5 * 250 + 200; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      coaster() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Jump into the coaster - jump the gaps!', '#ffd447'); deco(x, x + 250);
        COASTER([[x + 260, 540], [x + 700, 700], [x + 1100, 520]]);
        COASTER([[x + 1350, 470], [x + 1750, 690], [x + 2100, 480]]);
        COASTER([[x + 2350, 440], [x + 2800, 600]]);
        row(x + 400, 4, 80, 'v', 0, 560); row(x + 1500, 4, 80, 'v', 0, 520); golds.push([x + 1230, 260]);
        x += 2780; G([[x, 600], [x + 500, 600]]); foes(x + 250, x + 480, 1); deco(x + 50, x + 500); x += 500; y = 600;
      },
      poppers() {
        G([[x, y], [x + 300, 600]]); TIP(x + 20, 'Popper pistons pop up - hop across!', '#ffd447'); deco(x, x + 250); x += 300;
        for (let i = 0; i < 5; i++) { POPPER(x + 80 + i * 300, 160, 860, 470 - (i % 2) * 40, 2.6, (4 - i) * 0.45); row(x + 120 + i * 300, 2, 60, 'v', 0, 400 - (i % 2) * 40); }
        golds.push([x + 760, 250]); if (d > 6) foe(x + 700, true);
        x += 80 + 4 * 300 + 280; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      // ======== World 10: Dino Disc Valley ========
      pteros() {
        G([[x, y], [x + 350, 600]]); TIP(x + 20, 'Jump up and grab a pterodactyl!', '#ffb04a'); deco(x, x + 250);
        PTERO(x + 260, x + 1050, 330, 120); P(x + 1080, 470, 240, 34, 'yellow'); row(x + 1110, 3, 60, 'v', 0, 420); golds.push([x + 1200, 300]);
        PTERO(x + 1250, x + 2100, 400, 170); arc(x + 1400, x + 2000, 160, 6, 'v', 260);
        x += 2110; G([[x, 600], [x + 440, 600]]); foes(x + 240, x + 420, 1); deco(x + 50, x + 440); x += 440; y = 600;
      },
      tarpits() {
        const len = 2000; G([[x, y], [x + len, 600]]); TIP(x + 20, 'Sticky tar slows you down!', '#c8a0ff');
        TAR(x + 300, x + 700); B(x + 760, 536, 'stone'); B(x + 760, 472, 'stone'); TAR(x + 900, x + 1300); TAR(x + 1500, x + 1800);
        row(x + 350, 5, 70, 'v', 0, 470); golds.push([x + 1100, 330]); foe(x + 1100, true);
        E(cfg.foes.includes('raptor') ? 'raptor' : 'hop', x + 1400); foes(x + 1850, x + len - 50, 1); deco(x, x + len); x += len; y = 600;
      },
      boulders() {
        G([[x, y], [x + 300, 600], [x + 2000, 380], [x + 2400, 380], [x + 2600, 600]]); TIP(x + 20, 'Boulders! Jump over them!', '#ffb04a');
        BOULDERS(x + 300, x + 2000, Math.max(1.2, 1.9 - 0.1 * (d - 6)));
        P(x + 1200, 330, 200, 34, 'yellow'); golds.push([x + 1300, 270]); row(x + 500, 8, 180, 'v', 120);
        deco(x, x + 300); deco(x + 2000, x + 2600); x += 2600; y = 600;
      },
      quakes() {
        const len = 2000; G(flatPts(x, len, 30)); TIP(x + 20, 'When the ground shakes, JUMP!', '#ffb04a');
        QUAKE(x, x + len, Math.max(2.4, 3.2 - 0.1 * (d - 7)), 0);
        blockRow(x + 800, 376); golds.push([x + 928, 300]); foes(x + 300, x + len - 100, 2 + (d > 7)); row(x + 300, 10, 140, 'v', 60);
        deco(x, x + len); x += len; y = 600;
      },
      // ======== World 11: Clockwork Cosmos ========
      hands() {
        G([[x, y], [x + 300, 600], [x + 490, 600]]); TIP(x + 20, 'Ride the clock hands around!', '#ffd447'); deco(x, x + 250); x += 300;
        const per = d > 8 ? 7 : 8;
        HAND(x + 450, 380, 300, 3, per, 1, Math.PI); HAND(x + 1150, 380, 300, 3, per, -1, 0);
        ring(x + 450, 380, 220, 8, 'v'); golds.push([x + 450, 40]); ring(x + 1150, 380, 220, 8, 'v');
        x += 1500; G([[x, 600], [x + 400, 600]]); foes(x + 200, x + 380, 1); deco(x + 50, x + 400); x += 400; y = 600;
      },
      freezes() {
        G([[x, y], [x + 300, 600], [x + 1900, 420], [x + 2200, 420], [x + 2400, 600]]); TIP(x + 20, 'Hit the clock to FREEZE TIME!', '#9ae8ff');
        FREEZE(x + 200, 6); FREEZE(x + 1100, 6); BOULDERS(x + 300, x + 1900, d > 8 ? 0.65 : 0.75);
        MINE(x + 700, gy(x + 700) - 190); MINE(x + 1450, gy(x + 1450) - 190); golds.push([x + 1000, 280]);
        row(x + 400, 8, 180, 'v', 100); deco(x + 1900, x + 2400); x += 2400; y = 600;
      },
      // a crowded run: uneven ground, lots of walkers and a couple of bats
      gauntlet() {
        const len = 1700; G(flatPts(x, len, 60)); foes(x + 250, x + len - 120, 3 + Math.floor(d / 2)); foe(x + 600, true); foe(x + 1250, true);
        blockRow(x + 700, 376); row(x + 300, 8, 64); golds.push([x + 828, 300]); deco(x, x + len); x += len; y = 600;
      },
      cp() { G([[x, y], [x + 500, 600]]); if (L.dark) LANT(x + 160); C(x + 250); row(x + 100, 4, 64); deco(x, x + 500); x += 500; y = 600; },
      goal() {
        G([[x, y], [x + 300, 600], [x + 1700, 600]]); stair(x + 300, 6, 600);
        it(x + 750, 120, HX !== null && id !== 1 ? 'c' : 'g'); row(x + 650, 3, 60, 'v', 0, 200);
        L.goal = { x: x + 1050, y: 600, hit: false, t: 0 }; deco(x + 900, x + 1700); L.width = x + 1550; x += 1700;
      },
      boss() {
        G([[x, y], [x + 300, 600], [x + 2000, 600]]); C(x + 150); deco(x, x + 300);
        const a0 = x + 350, a1 = x + 1700, b = cfg.boss;
        L.boss = Object.assign({ arena: [a0, a1], trigger: a0 + 230, x: a0 + 950, y: -200, state: 'wait', t: 0, vx: 0, vy: 0, dir: -1, flash: 0, alive: true, shots: [], waves: [] }, b);
        T(a0 - 60, pick(cfg.deco), 1.2); T(a1 + 60, pick(cfg.deco), 1.2);
        L.goal = null; L.goalX = a0 + 950; L.width = a1 + 100; x += 2000;
      }
    };
    // '!' marks the start of the harder second half: every section after it gets tougher
    for (const k of cfg.seq.split(' ')) { if (k === '!') d++; else SEG[k](); }
    // exactly three golden carts, spread through the level; other spots get a cassette
    golds.sort((a, b) => a[0] - b[0]);
    const want = HX !== null ? 0 : cfg.boss ? 3 : 2, chosen = new Set();
    for (let i = 0; i < want && golds.length; i++) chosen.add(Math.min(golds.length - 1, Math.floor((i + 0.5) * golds.length / want)));
    golds.forEach((g, i) => it(g[0], g[1], chosen.has(i) ? 'g' : 'c'));
    L.cps.sort((a, b) => a.x - b.x);
  }
  // keep every bat low enough to bounce on
  for (const e of L.enemies) if (e.type === 'bat') e.ay = Math.max(e.ay, gy(e.ax) - 200);
  L.gy = gy;
  F7.makeElites(id, L);
  // one playable arcade cabinet per stage, up on a ledge a little off the main path
  if (id > 1) {
    const onChunk = x => L.chunks.some(c => x >= c.x0 && x <= c.x1), kinds = ['catch', 'blow', 'rewind'];
    for (let pass = 0; pass < 2 && !L.cabinets.length; pass++) for (let f = pass ? 0.15 : 0.36; f < (pass ? 0.92 : 0.8); f += 0.01) {
      const cx = Math.round(L.width * f / 10) * 10, y0 = gy(cx), R = pass ? 170 : 280; let ok = y0 < 700;
      for (let dx = -200; ok && dx <= 200; dx += 40) if (!onChunk(cx + dx) || Math.abs(gy(cx + dx) - y0) > 4) ok = false;
      const near = o => o.x < cx + R && o.x + (o.w || 64) > cx - R && o.y > y0 - 520 && o.y < y0 + 40;
      if (!ok || L.plats.some(near) || L.rects.some(near) || L.movers.some(o => Math.abs(o.bx - cx) < R + 200) || L.cps.some(c => Math.abs(c.x - cx) < 200)) continue;
      if ((L.water || []).some(w => cx > w.x0 - (pass ? 60 : 260) && cx < w.x1 + (pass ? 60 : 260)) || (L.boss && cx > L.boss.trigger - 600)) continue;
      P(cx - 120, y0 - 205, 240, 28); L.cabinets.push({ x: cx, y: y0 - 205, kind: kinds[id % 3], used: false }); break;
    }
  }
  // mark chunk ends that butt seamlessly against a neighbour (no cliff shading there)
  for (const c of L.chunks) for (const o of L.chunks) if (o !== c) {
    if (Math.abs(o.x0 - c.x1) <= 8 && Math.abs(o.ys[0] - c.ys[c.ys.length - 1]) < 6) { c.joinR = true; o.joinL = true; }
  }
  // auto-decorate terrain tops (grass blades / flowers / pebbles)
  for (const c of L.chunks) {
    for (let x = c.x0 + 10; x < c.x1 - 10; x += 14 + Math.random() * 22) {
      const r = Math.random();
      c.deco.push({ x, k: r < 0.72 ? 0 : r < 0.9 ? 1 : 2, s: 0.7 + Math.random() * 0.6, hue: Math.random() });
    }
  }
  return L;
}
