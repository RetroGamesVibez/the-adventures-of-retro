// The Adventures of Retro — procedural chiptune audio (WebAudio, no files)
'use strict';
const Sound = (() => {
  let ac = null, master, music, sfx, noise, pulse25, pulse12;
  let echoDelay = null, song = null, songStart = 0, songT0 = 0, nextStep = 0, stepIdx = 0, timer = null, muted = false;
  try { muted = localStorage.getItem('retro_mute') === '1'; } catch (e) {}

  const NOTE = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(n) { // "C#5" "Bb4"
    let i = 1, s = NOTE[n[0]];
    if (n[1] === '#') { s++; i++; } else if (n[1] === 'b') { s--; i++; }
    return s + 12 * (parseInt(n.slice(i), 10) + 1);
  }
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);

  function pulseWave(d) {
    const N = 40, re = new Float32Array(N), im = new Float32Array(N);
    for (let n = 1; n < N; n++) re[n] = (2 / (n * Math.PI)) * Math.sin(n * Math.PI * d);
    return ac.createPeriodicWave(re, im);
  }

  function init() {
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    buildGraph(muted ? 0 : 0.7);
  }
  function buildGraph(vol) {
    const comp = ac.createDynamicsCompressor();
    master = ac.createGain(); master.gain.value = vol;
    comp.connect(master); master.connect(ac.destination);
    music = ac.createGain(); music.gain.value = 0.3; music.connect(comp);
    sfx = ac.createGain(); sfx.gain.value = 0.42; sfx.connect(comp);
    // little echo on music for that "HD" sheen
    const dl = ac.createDelay(); dl.delayTime.value = 0.21; echoDelay = dl;
    const fb = ac.createGain(); fb.gain.value = 0.28;
    const wet = ac.createGain(); wet.gain.value = 0.16;
    const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2800;
    music.connect(dl); dl.connect(lp); lp.connect(fb); fb.connect(dl); lp.connect(wet); wet.connect(comp);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    pulse25 = pulseWave(0.25); pulse12 = pulseWave(0.125);
  }

  function osc(type, f, t, dur, vol, dest, opt = {}) {
    const o = ac.createOscillator(), g = ac.createGain();
    if (type === 'p25') o.setPeriodicWave(pulse25);
    else if (type === 'p12') o.setPeriodicWave(pulse12);
    else o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (opt.to) o.frequency.exponentialRampToValueAtTime(opt.to, t + (opt.slide || dur));
    if (opt.vib) {
      const l = ac.createOscillator(), lg = ac.createGain();
      l.frequency.value = 5.5; lg.gain.value = f * (opt.deep || 0.012); l.connect(lg); lg.connect(o.frequency);
      l.start(t + 0.12); l.stop(t + dur + 0.05);
    }
    const a = opt.a || 0.005, r = opt.r || 0.06;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + a);
    g.gain.setValueAtTime(vol * (opt.sus || 0.7), t + Math.max(a, dur * 0.4));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur + r);
    o.connect(g); g.connect(dest);
    o.start(t); o.stop(t + dur + r + 0.02);
  }
  function hit(t, dur, vol, dest, type, freq) {
    const s = ac.createBufferSource(); s.buffer = noise;
    const f = ac.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = 0.8;
    const g = ac.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  }
  // ---------- instruments ----------
  function voice(ins, f, t, dur, vol, dest) {
    switch (ins) {
      case 'saw': { // brassy saw through a lowpass
        const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(5000, f * 6), t); lp.frequency.exponentialRampToValueAtTime(Math.min(2400, f * 3), t + dur);
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.012); g.gain.setValueAtTime(vol * 0.75, t + dur * 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.07);
        o.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.1); return;
      }
      case 'bell': osc('sine', f, t, dur, vol, dest, { sus: 0.3, r: 0.45, a: 0.003 }); osc('sine', f * 4, t, 0.08, vol * 0.22, dest, { sus: 0.1, r: 0.12 }); osc('triangle', f * 2, t, dur * 0.5, vol * 0.18, dest, { sus: 0.2, r: 0.2 }); return;
      case 'steel': osc('sine', f, t, dur, vol, dest, { sus: 0.35, r: 0.3, a: 0.003 }); osc('sine', f * 2.01, t, dur * 0.6, vol * 0.4, dest, { sus: 0.2, r: 0.2 }); osc('sine', f * 3.9, t, 0.06, vol * 0.15, dest, { r: 0.08 }); return;
      case 'flute': osc('triangle', f, t, dur, vol, dest, { a: 0.035, sus: 0.85, vib: dur > 0.25, r: 0.09 }); osc('sine', f * 2, t, dur, vol * 0.12, dest, { a: 0.04, sus: 0.8, r: 0.08 }); return;
      case 'reed': osc('p12', f, t, dur, vol, dest, { a: 0.02, sus: 0.8, vib: dur > 0.2, r: 0.07 }); return;
      case 'theremin': osc('sine', f, t, dur, vol * 1.3, dest, { a: 0.07, sus: 0.9, vib: true, deep: 0.03, r: 0.15 }); osc('triangle', f, t, dur, vol * 0.4, dest, { a: 0.07, sus: 0.9, vib: true, deep: 0.03, r: 0.15 }); return;
      case 'organ': osc('sine', f, t, dur, vol, dest, { a: 0.008, sus: 0.95, r: 0.05 }); osc('sine', f * 2, t, dur, vol * 0.5, dest, { a: 0.008, sus: 0.95, r: 0.05 }); osc('p25', f * 3, t, dur, vol * 0.12, dest, { a: 0.008, sus: 0.9, r: 0.05 }); return;
      case 'pluck': osc('p25', f, t, Math.min(dur, 0.35), vol, dest, { sus: 0.15, r: 0.12 }); return;
      case 'harpsi': osc('p12', f, t, Math.min(dur, 0.5), vol, dest, { sus: 0.2, r: 0.25 }); osc('p25', f * 2, t, 0.1, vol * 0.3, dest, { sus: 0.1, r: 0.1 }); return;
      case 'harp': osc('triangle', f, t, Math.min(dur, 0.6), vol, dest, { sus: 0.25, r: 0.35, a: 0.003 }); return;
      case 'synbass': { // squelchy synth bass
        const o = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); lp.type = 'lowpass'; lp.Q.value = 6; lp.frequency.setValueAtTime(f * 10, t); lp.frequency.exponentialRampToValueAtTime(f * 2, t + Math.min(dur, 0.2));
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
        o.connect(lp); lp.connect(g); g.connect(dest); o.start(t); o.stop(t + dur + 0.08); return;
      }
      default: osc(ins, f, t, dur, vol, dest, { vib: dur > 0.3, r: 0.07 });
    }
  }
  function drum(k, t) {
    switch (k) {
      case 'k': osc('sine', 160, t, 0.12, 0.9, music, { to: 45, slide: 0.12, r: 0.05 }); break;
      case 's': hit(t, 0.16, 0.5, music, 'bandpass', 1800); osc('triangle', 220, t, 0.06, 0.25, music, { to: 120 }); break;
      case 'h': hit(t, 0.04, 0.16, music, 'highpass', 7000); break;
      case 'o': hit(t, 0.2, 0.15, music, 'highpass', 6000); break;
      case 'x': hit(t, 0.035, 0.09, music, 'highpass', 9000); break;
      case 'c': hit(t, 1.1, 0.22, music, 'highpass', 4500); break;
      case 'b': osc('sine', 330, t, 0.07, 0.42, music, { to: 230, slide: 0.07, r: 0.04 }); break;
      case 'B': osc('sine', 240, t, 0.08, 0.42, music, { to: 170, slide: 0.08, r: 0.05 }); break;
      case 't': osc('sine', 190, t, 0.16, 0.6, music, { to: 85, slide: 0.16, r: 0.06 }); break;
      case 'm': hit(t, 0.07, 0.25, music, 'bandpass', 5200); osc('square', 1180, t, 0.03, 0.06, music, { r: 0.03 }); break;
      case 'r': hit(t, 0.09, 0.35, music, 'bandpass', 1400); hit(t + 0.012, 0.07, 0.25, music, 'bandpass', 1900); break;
    }
  }

  // ---------- songs ----------
  // Melodies are written as note:length tokens (length in 16th steps, default 2); '_' is a rest.
  // A song is a set of sections (chords per bar + melody) arranged by `form`. All music is original.
  const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], maj7: [0, 4, 7, 11], sus: [0, 5, 7], dim: [0, 3, 6] };
  function chord(name, oct) {
    const m = name.match(/^([A-G][#b]?)(.*)$/);
    const root = midi(m[1] + oct);
    return (CH[m[2]] || CH['']).map(x => root + x);
  }
  const SCALE = { major: [0, 2, 4, 5, 7, 9, 11], minor: [0, 2, 3, 5, 7, 8, 10, 11], dorian: [0, 2, 3, 5, 7, 9, 10], blues: [0, 3, 4, 5, 7, 9, 10] };
  function build(def) {
    const bar = def.bar || 16, chords = [], ev = {}, crash = [];
    let step = 0;
    for (const name of def.form.trim().split(/\s+/)) {
      const sec = def.sec[name], cs = sec.ch.trim().split(/\s+/);
      crash.push(step);
      cs.forEach(c => chords.push(c.split('|')));
      let p = step;
      for (const tk of sec.mel.replace(/\|/g, ' ').trim().split(/\s+/)) {
        const [n, l] = tk.split(':'), len = l ? +l : 2;
        if (n !== '_') ev[p] = { m: midi(n), len };
        p += len;
      }
      if (p - step !== cs.length * bar) console.warn('song section length', name, (p - step) / bar, 'bars vs', cs.length);
      step += cs.length * bar;
    }
    const key = (def.key || 'C').match(/^([A-G][#b]?)/)[1], pcs = SCALE[def.mode || 'major'], kroot = midi(key + '0') % 12;
    const inScale = m => pcs.includes(((m - kroot) % 12 + 12) % 12);
    const harm = m => def.harm === 'oct' ? m - 12 : def.harm === 'sixth' ? (inScale(m - 8) ? m - 8 : m - 9) : (inScale(m - 3) && !inScale(m - 4) ? m - 3 : inScale(m - 4) && !inScale(m - 3) ? m - 4 : m - 3);
    return Object.assign({}, def, { bar, chords, ev, crash: new Set(crash), steps: step, harmOf: harm, D: def.drums ? def.drums.trim().split(/\s+/) : null, F: def.fill ? def.fill.trim().split(/\s+/) : null, B: def.bass.trim().split(/\s+/) });
  }
  const DEFS = {
    title: { bpm: 132, key: 'C', harm: 'third', lead: 'p25', lv: 0.2, bassIns: 'triangle', arp: 'p12',
      bass: 'r . . r . . 5 . o . . o . . 5 .', drums: 'k . h . s . h k . k h . s . h h', fill: 'k . s . s . s s k s s s s s s s',
      sec: {
        a: { ch: 'C G Am F', mel: 'G4 C5 E5 G5:4 E5 G5:4 | B5:6 A5 G5:4 D5:4 | C6:4 B5 A5 E5:4 A5:4 | F5 A5 C6 A5 G5:8' },
        a2: { ch: 'C G F C', mel: 'G4 C5 E5 G5:4 E5 G5:4 | B5:6 C6 D6:4 B5:4 | C6:4 A5 F5 A5 C6 F6:4 | E6 D6 B5 D6 C6:8' },
        b: { ch: 'Am F C G', mel: 'A5:4 C6:4 E6:6 D6 | C6:4 A5:4 F5:8 | G5:4 C6:4 E6:4 G6:4 | F6:4 E6:4 D6:8' },
        b2: { ch: 'Am F Dm G', mel: 'A5:4 C6:4 E6:6 F6 | E6:4 C6:4 A5:8 | D6 E6 F6:4 A6:4 F6:4 | G6:6 F6 E6 D6 B5:4' } },
      form: 'a a2 b b2 a a2' },
    map1: { bpm: 100, key: 'F', harm: 'sixth', lead: 'flute', lv: 0.2, bassIns: 'triangle', arp: 'harp', arpRate: 4, av: 0.05,
      bass: 'r . . . 5 . . . o . . . 5 . . .', drums: 'k . . x s . x . k . x . s . x x',
      sec: {
        a: { ch: 'F C Dm Bb|C', mel: 'C5 F5 A5:4 G5 F5 C5:4 | E5 G5 C6:4 Bb5 A5 G5:4 | A5 D6 C6 A5 F5:4 D5:4 | Bb4 D5 F5 Bb5 A5:4 G5:4' },
        a2: { ch: 'F C Bb|C F', mel: 'C5 F5 A5:4 G5 F5 C5:4 | E5 G5 C6:4 Bb5 A5 G5:4 | D6:4 C6 Bb5 A5:4 G5:4 | F5:12 _:4' },
        b: { ch: 'Bb F Gm C', mel: 'D6:6 C6 Bb5:4 F5:4 | A5:6 G5 F5:8 | G5 Bb5 D6:4 C6 Bb5 G5:4 | C6:8 E5:4 G5:4' } },
      form: 'a a2 b a2' },
    map2: { bpm: 104, key: 'G', harm: 'third', lead: 'steel', lv: 0.24, bassIns: 'triangle',
      bass: 'r . . 5 . . r . r . . 5 . . 5 .', drums: 'k . b . x b . b k . b . x b B .',
      sec: {
        a: { ch: 'G C D G', mel: 'D5 G5 B5:3 A5:1 G5 B5 D6:4 | E6:3 D6:1 C6 E6 G5:4 C6:4 | D6:3 C6:1 B5 A5 F#5 A5 D6:4 | B5:6 A5 G5:8' },
        b: { ch: 'Em C Am D', mel: 'B5:4 E6:4 D6 B5 G5:4 | C6:4 E6:4 G6:8 | A5 C6 E6 A6 G6:4 E6:4 | F#6:4 D6:4 A5:4 C6:4' } },
      form: 'a b a b' },
    map3: { bpm: 88, key: 'D', mode: 'minor', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', pad: 'triangle', arp: 'harp', arpRate: 4, av: 0.035,
      bass: 'r . . . . . . . 5 . . . . . . .', drums: 'k . . . . . . . x . . . . . . .',
      sec: {
        a: { ch: 'Dm Bb Gm A', mel: 'A5 D6 F6 A6 G6:4 F6:4 | F6:4 D6:4 Bb5:8 | Bb5 D6 G6:4 F6 E6 D6:4 | C#6:8 E6:8' },
        a2: { ch: 'Dm Bb Gm|A Dm', mel: 'A5 D6 F6 A6 G6:4 F6:4 | F6:4 D6:4 Bb5:8 | G6:4 F6:4 E6:4 C#6:4 | D6:16' },
        b: { ch: 'F C Bb A', mel: 'C6:4 F6:4 A6:8 | G6:4 E6:4 C6:8 | D6:4 F6:4 Bb6:4 A6 G6 | A6:8 C#6:8' } },
      form: 'a a2 b a2' },
    lv1: { bpm: 152, key: 'G', harm: 'third', lead: 'p25', lv: 0.2, bassIns: 'triangle', arp: 'p12',
      bass: 'r . o . 5 . o . r . o . 5 . o .', drums: 'k . h . s . h k . k h . s . h .', fill: 'k . h k s . s . k k s . s s s s',
      sec: {
        a: { ch: 'G C G D', mel: 'D5 G5 _ G5:1 A5:1 B5 G5 D6:4 | C6 B5 A5 G5 E5:4 G5:4 | B4 D5 G5 B5 D6 _ B5 G5 | A5:4 F#5 A5 D6:6 _' },
        a2: { ch: 'G C D G', mel: 'D5 G5 _ G5:1 A5:1 B5 G5 D6:4 | E6 D6 C6 B5 C6 E6 G6:4 | F#6 E6 D6 C6 A5:4 F#5:4 | G5:6 _ G5 D5 G5:4' },
        b: { ch: 'Em C D G', mel: 'E5:3 G5:3 B5 E6:4 D6:4 | C6:3 B5:3 A5 G5:4 E5:4 | F#5 A5 D6 F#6 E6 D6 A5:4 | B5:6 A5 G5:8' },
        b2: { ch: 'Em C Am D', mel: 'E5:3 G5:3 B5 E6:4 F#6:4 | G6:4 E6:4 C6:8 | A5 B5 C6 E6 D6 C6 A5:4 | D6:8 _:4 D5 D5' } },
      form: 'a a2 b b2 a a2' },
    lv2: { bpm: 128, key: 'A', mode: 'minor', harm: 'sixth', lead: 'saw', lv: 0.13, bassIns: 'triangle', arp: 'pluck', arpRate: 4, av: 0.05,
      bass: 'r . . r 5 . . 5 r . . r 5 . 3 .', drums: 'k . k k s . k k k . k k s . k s', fill: 'k . k k s . s s k s k s s s s s',
      sec: {
        a: { ch: 'Am Am G Am', mel: 'E5 A5 _:1 A5:1 B5 C6:4 B5 A5 | E5:6 D5 E5:8 | D5 G5 _:1 G5:1 A5 B5:4 A5 G5 | E5:12 _:4' },
        a2: { ch: 'Am F G E', mel: 'E5 A5 _:1 A5:1 B5 C6:4 B5 A5 | F5 A5 C6 D6 C6:4 A5:4 | B5 D6 G6 F6 E6:4 D6:4 | B5:4 G#5:4 E5:8' },
        b: { ch: 'Dm Am Dm E', mel: 'D6:4 F6:4 E6 D6 C6:4 | A5:6 B5 C6:4 E6:4 | F6:4 E6 D6 A5:4 F5:4 | G#5 B5 E6:4 _:8' } },
      form: 'a a2 b b a a2' },
    lv3: { bpm: 138, key: 'E', mode: 'minor', harm: 'third', lead: 'p12', lv: 0.19, bassIns: 'synbass', bv: 0.3, arp: 'p25', arpRate: 1, av: 0.03, pad: 'triangle',
      bass: 'r . o . r . o . r . o . r . o .', drums: 'k . h . s . h . k . h k s . h h', fill: 'k . h . s . s . k s s s s s s s', crashOn: true,
      sec: {
        a: { ch: 'Em C G D', mel: 'B4 E5 G5 B5:4 A5 G5 F#5 | G5:4 E5:4 _:4 E5 G5 | D6:3 B5:3 G5 D6:3 B5:3 G5 | F#5:4 A5:4 D6:8' },
        a2: { ch: 'Em C Am B', mel: 'B4 E5 G5 B5:4 A5 G5 F#5 | C6 B5 G5 E5 C6:4 E6:4 | D6 C6 A5 E5 A5:4 C6:4 | B5:4 D#6:4 F#6:8' },
        b: { ch: 'C D Bm Em', mel: 'G6:6 E6 C6:4 E6:4 | F#6:6 D6 A5:4 D6:4 | F#6:4 E6:4 D6:4 B5:4 | E6:12 _ B5' } },
      form: 'a a2 b a2' },
    lv4: { bpm: 112, key: 'D', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', arp: 'harp', arpRate: 2, av: 0.04,
      bass: 'r . . . 5 . . . o . . . 5 . . .', drums: 'k . x . s . x x k . x . s . x x', fill: 'k . x . s . x x k . s . s s s s',
      sec: {
        a: { ch: 'D Bm G A', mel: 'F#5 A5 D6:4 C#6 D6 E6:4 | D6:4 B5:4 F#5:8 | G5 B5 D6:4 E6 D6 B5:4 | C#6:4 E6:4 A5:8' },
        a2: { ch: 'D Bm G|A D', mel: 'F#5 A5 D6:4 C#6 D6 E6:4 | D6:4 F#6:4 B5:8 | G6:4 F#6:4 E6:4 C#6:4 | D6:12 _:4' },
        b: { ch: 'G A F#m Bm', mel: 'B5:6 A5 G5:4 B5:4 | C#6:6 B5 A5:4 E6:4 | F#6:6 E6 C#6:4 A5:4 | B5:8 D6:4 F#6:4' },
        b2: { ch: 'G A Em A', mel: 'B5:6 A5 G5:4 D6:4 | C#6:6 D6 E6:8 | G6:4 F#6 E6 D6:4 B5:4 | C#6:4 B5:4 A5:4 E5:4' } },
      form: 'a a2 b b2 a a2' },
    lv5: { bpm: 144, key: 'C', mode: 'minor', harm: 'oct', lead: 'organ', lv: 0.15, bassIns: 'synbass', bv: 0.28,
      bass: 'r r o r r r o r r r o r r o 5 o', drums: 'k . s s k . s . k . s s k s s s', fill: 'k s s s k s s s t t t t t t c .',
      sec: {
        a: { ch: 'Cm Cm Ab G', mel: 'C5 Eb5 G5:4 C6:4 B5 C6 | D6:4 Eb6 D6 C6:4 G5:4 | Ab5 C6 Eb6:4 D6 C6 Ab5:4 | B5:4 D6:4 G5:8' },
        a2: { ch: 'Cm Cm Fm G', mel: 'C5 Eb5 G5:4 C6:4 B5 C6 | Eb6:4 F6 Eb6 D6:4 C6:4 | F6:4 Eb6 D6 C6:4 Ab5:4 | B5 C6 D6 F6 G6:8' },
        b: { ch: 'Ab Bb Eb G', mel: 'Eb6:6 D6 C6:4 Ab5:4 | D6:6 C6 Bb5:4 F5:4 | G5 Bb5 Eb6:4 G6:4 F6 Eb6 | D6:4 B5:4 G5:4 F5 D5' } },
      form: 'a a2 b a2' },
    lv6: { bpm: 124, key: 'F', harm: 'third', lead: 'steel', lv: 0.24, bassIns: 'triangle', arp: 'pluck', arpRate: 4, av: 0.04,
      bass: 'r . . 5 . . r . r . . 5 . . 5 .', drums: 'k . b . s b . b k . b . s b B .', fill: 'k . b b s b b b k b B b s B b B',
      sec: {
        a: { ch: 'F Bb C F', mel: 'C5 F5 A5:3 G5:1 F5 A5 C6:4 | D6:3 C6:1 Bb5 D6 F6:4 D6:4 | C6:3 Bb5:1 A5 G5 E5 G5 C6:4 | A5:6 G5 F5:8' },
        a2: { ch: 'F Bb C F', mel: 'C5 F5 A5:3 G5:1 F5 A5 C6:4 | D6:3 C6:1 Bb5 D6 F6:4 D6:4 | E6:3 D6:1 C6 Bb5 G5 Bb5 E6:4 | F6:6 C6 F5:8' },
        b: { ch: 'Bb F Gm C', mel: 'D6:4 F6:4 D6 Bb5 D6:4 | C6:4 A5:4 F5:8 | G5 Bb5 D6 G6 F6:4 D6:4 | E6:4 C6:4 G5:4 C6:4' } },
      form: 'a a2 b a2' },
    lv7: { bpm: 156, key: 'A', harm: 'third', lead: 'p25', lv: 0.19, bassIns: 'triangle', arp: 'p12', arpRate: 2, av: 0.03,
      bass: 'r . r . 5 . 5 . o . o . 5 . 5 .', drums: 'k . h k s . h . k k h . s . h h', fill: 't t t t t t t t s s s s s s s s', crashOn: true,
      sec: {
        a: { ch: 'A D E A', mel: 'E5 A5 C#6 E6:4 C#6 E6:4 | F#6:4 E6 D6 A5:8 | B5 G#5 E5 B5 E6:4 D6:4 | C#6:4 B5 A5 E5:8' },
        a2: { ch: 'A D E A', mel: 'E5 A5 C#6 E6:4 C#6 E6:4 | F#6:4 A6:4 F#6:4 D6:4 | E6 D6 B5 G#5 B5:4 E6:4 | A5:12 _:4' },
        b: { ch: 'F#m D A E', mel: 'C#6:4 C#6 D6 E6:4 C#6:4 | D6:4 F#6:4 A6:8 | E6 C#6 A5:4 E6 C#6 A5:4 | B5:4 G#5:4 E5:4 E5 G#5' } },
      form: 'a a2 b a2' },
    lv8: { bpm: 118, key: 'D', mode: 'dorian', harm: 'sixth', lead: 'flute', lv: 0.21, bassIns: 'triangle', arp: 'steel', arpRate: 2, av: 0.05,
      bass: 'r . . r . . 5 . r . . r . . o .', drums: 'k . b t . b k . k . b t s b t .', fill: 't . t . t t . t B B b b t t t t',
      sec: {
        a: { ch: 'Dm C Dm C', mel: 'A4 D5 F5 A5:6 G5 F5 | E5 G5 C6:6 B5 G5:4 | A5 D6 C6 A5 G5 F5 D5:4 | E5 G5 E5 C5 D5:8' },
        a2: { ch: 'Dm C G A', mel: 'A4 D5 F5 A5:6 G5 F5 | E5 G5 C6:6 B5 G5:4 | B5 D6 G6:4 F6 D6 B5:4 | C#6:4 A5:4 E6:8' },
        b: { ch: 'F C G Dm', mel: 'A5:4 C6:4 F6:6 E6 | E6:4 C6:4 G5:8 | B5:4 D6:4 G6:4 F6 E6 | D6:12 _:4' } },
      form: 'a a2 b a2' },
    lv9: { bpm: 100, key: 'E', mode: 'blues', swing: 0.33, lead: 'reed', lv: 0.17, bassIns: 'triangle',
      bass: 'r . 3 . 5 . 6 . 7 . 6 . 5 . 3 .', drums: 'k . h . s . h . k . h k s . h .', fill: 'k . h . s . s . k . s s s . s s',
      sec: {
        a: { ch: 'E7 A7 E7 E7', mel: 'E5 G5 A5 Bb5:1 B5:5 G5 E5 | D5 E5 G5:4 E5:8 | B5 D6 B5 A5 G5 A5 G5 E5 | E5:8 _:4 B4 D5' },
        b: { ch: 'A7 A7 E7 E7', mel: 'E5 G5 A5:4 C6:4 A5:4 | G5 A5 G5 E5 D5:4 E5:4 | G5:4 Bb5 B5:6 G5:4 | E5:12 _:4' },
        c: { ch: 'B7 A7 E7 B7', mel: 'F#5 A5 B5:4 D#6:4 B5:4 | C#6 B5 A5 G5 E5:4 G5:4 | E5 G5 B5 E6:6 D6 B5 | B5:4 A5:4 F#5:4 D#5:4' } },
      form: 'a b c a b c' },
    lv10: { bpm: 132, key: 'G', mode: 'minor', harm: 'oct', lead: 'square', lv: 0.14, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 2, av: 0.03,
      bass: 'r r o r r r o r r r o r r 5 o 5', drums: 'k m h m s m h k k m h m s m s m', fill: 'k m s m s m s m k s s s m m s s', crashOn: true,
      sec: {
        a: { ch: 'Gm Gm Eb D', mel: 'G5 _ G5 Bb5 D6 _ C6 Bb5 | A5 Bb5 G5:4 D5:8 | Eb5 G5 Bb5 Eb6 D6 C6 Bb5:4 | A5:4 F#5:4 D5:8' },
        a2: { ch: 'Gm Gm Cm D', mel: 'G5 _ G5 Bb5 D6 _ C6 Bb5 | A5 Bb5 D6:4 G6:8 | Eb6 D6 C6 G5 Eb6:4 C6:4 | D6:4 C6 A5 F#5:8' },
        b: { ch: 'Eb F Bb D', mel: 'G6:4 F6 Eb6 Bb5:8 | A5 C6 F6:4 Eb6:4 C6:4 | D6 F6 Bb6:4 A6 F6 D6:4 | F#6:4 D6:4 A5:8' } },
      form: 'a a2 b a2' },
    lv11: { bpm: 116, key: 'E', mode: 'minor', swing: 0.3, lead: 'theremin', lv: 0.16, bassIns: 'triangle', arp: 'harpsi', arpRate: 4, av: 0.04,
      bass: 'r . . . 5 . . . o . . . 5 . 3 .', drums: 'k . h . s . h h k . h . s . h .', fill: 'k . h . s . s . k . s . s s s s',
      sec: {
        a: { ch: 'Em Em Am B7', mel: 'E5:4 G5 B5 A#5 B5:6 | G5 F#5 E5 D#5 E5:8 | A5:4 C6 E6 D#6 E6:6 | C6 B5 A5 F#5 B5:8' },
        a2: { ch: 'Em Em Am|B7 Em', mel: 'E5:4 G5 B5 A#5 B5:6 | G5 B5 E6:4 D6 B5:6 | C6:4 A5:4 B5:4 D#6:4 | E6:12 _:4' },
        b: { ch: 'C B7 Am B7', mel: 'G6:6 F#6 E6:4 C6:4 | D#6:6 C6 B5:4 F#5:4 | A5 C6 E6:4 G6:4 F#6 E6 | D#6:8 B5:8' } },
      form: 'a a2 b a2' },
    lv12: { bpm: 150, bar: 12, key: 'A', mode: 'minor', harm: 'third', lead: 'harpsi', lv: 0.2, bassIns: 'triangle',
      bass: 'r . . . 5 . . . 5 . . .', drums: 'k . . . h . . . h . . .', fill: 'k . . . s . . . s . s .',
      sec: {
        a: { ch: 'Am E Am E Am Dm E Am', mel: 'E5:4 A5:4 C6:4 | B5:8 G#5:4 | A5:4 C6:4 E6:4 | D6:8 B5:4 | C6:4 B5:4 A5:4 | F6:8 D6:4 | E6:4 D6:4 B5:4 | A5:12' },
        b: { ch: 'C G C G F C Dm|E Am', mel: 'E6:6 D6 C6:4 | D6:8 B5:4 | C6:4 E6:4 G6:4 | F6:8 D6:4 | A6:6 G6 F6:4 | E6:8 C6:4 | D6:4 B5:4 G#5:4 | A5:12' } },
      form: 'a b a' },
    lv13: { bpm: 126, key: 'F', mode: 'minor', harm: 'third', lead: 'p25', lv: 0.18, bassIns: 'synbass', bv: 0.28, arp: 'p12', arpRate: 1, av: 0.035, pad: 'triangle',
      bass: 'r . o r . o r . r . o r . o 5 .', drums: 'k . h . s . h . k . h . s . h h', fill: 'k . h . s . s . k . s s s s s s', crashOn: true,
      sec: {
        a: { ch: 'Fm Db Ab Eb', mel: 'C5 F5 Ab5 C6:4 Bb5 Ab5 G5 | Ab5:4 F5:4 Db5:8 | Eb5 Ab5 C6 Eb6:4 Db6 C6 Bb5 | G5:4 Bb5:4 Eb6:8' },
        a2: { ch: 'Fm Db Bbm C', mel: 'C5 F5 Ab5 C6:4 Bb5 Ab5 G5 | Ab5:4 C6:4 F6:8 | F6 Db6 Bb5 F5 Bb5:4 Db6:4 | C6:4 E6:4 G6:8' },
        b: { ch: 'Db Eb C Fm', mel: 'F6:4 Ab6:4 F6 Db6 Ab5:4 | G5:4 Bb5:4 Eb6:4 G6:4 | E6:6 F6 G6:4 C6:4 | F6:12 _:4' } },
      form: 'a a2 b a2' },
    lv14: { bpm: 112, key: 'Eb', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', arp: 'harp', arpRate: 2, av: 0.04, pad: 'triangle',
      bass: 'r . . . . . . . 5 . . . . . . .', drums: 'k . . . s . . h k . . . s . h .', crashOn: true,
      sec: {
        a: { ch: 'Eb Bb Cm Ab', mel: 'G5:4 Bb5:4 Eb6:6 D6 | D6:4 F6:4 Bb5:8 | C6:4 Eb6:4 G6:6 F6 | Eb6:8 C6:8' },
        a2: { ch: 'Eb Bb Ab Bb', mel: 'G5:4 Bb5:4 Eb6:6 D6 | D6:4 F6:4 Bb6:8 | Ab6:4 G6:4 F6:4 Eb6:4 | F6:16' },
        b: { ch: 'Cm Ab Eb Bb', mel: 'G6:6 F6 Eb6:8 | C6:6 Eb6 Ab6:8 | G6:4 Eb6:4 Bb5:4 Eb6:4 | D6:8 F6:8' } },
      form: 'a a2 b a' },
    lv15: { bpm: 160, key: 'C', mode: 'minor', harm: 'oct', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 1, av: 0.03,
      bass: 'r r o r r r o r r r o r r o 5 o', drums: 'k h s h k k s h k h s h k s s s', fill: 'k s s s k s s s s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'Cm Ab Bb G', mel: 'C5:1 C5:1 G5 C6 Bb5 G5 Eb5 F5 G5 | Ab5:4 C6:4 Eb6:4 C6:4 | D6 Bb5 F5 Bb5 D6 F6 D6:4 | B5:4 D6:4 G6:8' },
        a2: { ch: 'Cm Ab Fm G', mel: 'C5:1 C5:1 G5 C6 Bb5 G5 Eb5 F5 G5 | Ab5 C6 Eb6 Ab6 G6:4 Eb6:4 | F6 Eb6 C6 Ab5 F5:4 Ab5:4 | G5 B5 D6 F6 G6:8' },
        b: { ch: 'Eb Bb Ab G', mel: 'G6:6 F6 Eb6:4 Bb5:4 | F6:6 Eb6 D6:4 Bb5:4 | C6 Eb6 Ab6:4 G6 F6 Eb6:4 | D6:4 B5:4 G5:4 D6:4' } },
      form: 'a a2 b a2' },
    // ---- World 4: Neo Retro City ----
    map4: { bpm: 104, key: 'C', harm: 'third', lead: 'steel', lv: 0.24, bassIns: 'triangle', arp: 'pluck', arpRate: 4, av: 0.04,
      bass: 'r . . 5 . . r . r . . 5 . . 5 .', drums: 'k . b . x b . b k . b . x b B .',
      sec: {
        a: { ch: 'C Am Dm G', mel: 'E5 G5 C6:4 B5 A5 G5:4 | A5 C6 E6:4 D6:8 | F5 A5 D6:4 C6 A5 F5:4 | G5:4 B5:4 D6:8' },
        b: { ch: 'F G Em Am', mel: 'A5:6 G5 F5:4 C6:4 | B5:6 A5 G5:8 | E5 G5 B5:4 C6 B5 G5:4 | A5:12 _:4' } },
      form: 'a b a b' },
    lv16: { bpm: 168, key: 'E', harm: 'third', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.28, arp: 'p12', arpRate: 2, av: 0.03,
      bass: 'r r r r o o o o r r r r 5 5 5 5', drums: 'k h s h k k s h k h s h k k s s', fill: 'k s s s k s s s s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'E B C#m A', mel: 'E5 E5 G#5 B5 E6:4 D#6 B5 | C#6:4 B5 G#5 E5:8 | G#5 B5 C#6 E6 D#6:4 C#6 B5 | A5:4 C#6:4 B5:8' },
        a2: { ch: 'E B A|B E', mel: 'E5 E5 G#5 B5 E6:4 D#6 B5 | C#6:4 E6:4 F#6:8 | E6 C#6 A5 C#6 E6:4 F#6:4 | E6:12 _:4' },
        b: { ch: 'A B G#m C#m', mel: 'C#6:6 B5 A5:4 C#6:4 | D#6:6 C#6 B5:8 | B5 D#6 G#6:4 F#6 E6 D#6:4 | E6:4 C#6:4 G#5:8' } },
      form: 'a a2 b a2' },
    lv17: { bpm: 108, key: 'Bb', mode: 'dorian', swing: 0.25, harm: 'third', lead: 'reed', lv: 0.17, bassIns: 'synbass', bv: 0.3, arp: 'pluck', arpRate: 2, av: 0.04,
      bass: 'r . o r . . 5 . r . o r 5 . 3 .', drums: 'k . h k s . h . k k h . s . h h', fill: 'k . h k s . s . k s s s s s s s',
      sec: {
        a: { ch: 'Bbm Eb Bbm Eb', mel: 'F5:3 Ab5:1 Bb5:4 _:2 Db6 Bb5 Ab5 | G5:4 Eb5:4 _:8 | F5 Ab5 Bb5 Db6 Eb6:4 Db6 Bb5 | C6:4 Bb5:4 G5:4 Eb5:4' },
        a2: { ch: 'Bbm Eb Gb F', mel: 'F5:3 Ab5:1 Bb5:4 _:2 Db6 Bb5 Ab5 | G5 Bb5 Eb6:4 Db6:8 | Db6 Bb5 Gb5 Bb5 Db6:4 Gb6:4 | F6:4 Eb6 C6 A5:8' },
        b: { ch: 'Gb Ab Fm Bbm', mel: 'Bb6:4 Ab6 Gb6 Db6:8 | C6 Eb6 Ab6:4 Gb6:4 Eb6:4 | F6:4 Eb6 Db6 C6:4 Ab5:4 | Bb5:12 _:4' } },
      form: 'a a2 b a2' },
    lv18: { bpm: 100, key: 'F#', mode: 'minor', harm: 'third', lead: 'p25', lv: 0.18, bassIns: 'synbass', bv: 0.28, arp: 'harp', arpRate: 2, av: 0.04, pad: 'triangle',
      bass: 'r . o . r . o . r . o . r . o .', drums: 'k . h . s . h . k . h . s . h h', fill: 'k . h . s . s . k . s s s s s s', crashOn: true,
      sec: {
        a: { ch: 'F#m D A E', mel: 'C#5:4 F#5:4 A5:6 G#5 | F#5:4 D5:4 A4:8 | A5:4 C#6:4 E6:6 D6 | C#6:4 B5:4 G#5:8' },
        a2: { ch: 'F#m D Bm C#', mel: 'C#5:4 F#5:4 A5:6 G#5 | F#5:4 A5:4 D6:8 | D6:4 C#6:4 B5:4 F#5:4 | G#5:8 C#6:8' },
        b: { ch: 'D E C#m F#m', mel: 'F#6:6 E6 D6:4 A5:4 | G#5:6 B5 E6:8 | E6:4 C#6:4 G#5:4 C#6:4 | F#6:12 _:4' } },
      form: 'a a2 b a2' },
    lv19: { bpm: 120, key: 'D', mode: 'dorian', harm: 'third', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.3, arp: 'pluck', arpRate: 4, av: 0.04,
      bass: 'r o r o r o r o r o r o r o 5 o', drums: 'k h s h k h s h k h s h k h s h', fill: 'k h s h k h s h s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'Dm G Dm G', mel: 'A5 _ A5 C6 D6:4 C6 A5 | B5:4 G5:4 _:8 | A5 _ A5 C6 D6 F6 E6 D6 | C6:4 B5:4 G5:8' },
        a2: { ch: 'Dm G Bb A', mel: 'A5 _ A5 C6 D6:4 C6 A5 | B5 D6 G6:4 F6:8 | F6 D6 Bb5 D6 F6:4 Bb6:4 | A6:4 G6 E6 C#6:8' },
        b: { ch: 'F C G A', mel: 'A6:4 F6:4 C6:8 | G6:4 E6:4 C6:8 | B5 D6 G6 B6 A6:4 G6:4 | E6:4 C#6:4 A5:8' } },
      form: 'a a2 b a2' },
    lv20: { bpm: 116, key: 'Ab', swing: 0.2, harm: 'sixth', lead: 'flute', lv: 0.21, bassIns: 'triangle', arp: 'harp', arpRate: 4, av: 0.04,
      bass: 'r . . 5 . . r . r . . 5 . . 5 .', drums: 'k . b . x b . b k . b . x b B .', fill: 'k . b b s b b b k b B b s B b B',
      sec: {
        a: { ch: 'Ab Fm Db Eb', mel: 'C6:4 Bb5 Ab5 Eb5:8 | F5 Ab5 C6:4 Bb5:8 | Ab5 F5 Db5 F5 Ab5:4 Db6:4 | C6:4 Bb5:4 G5:8' },
        a2: { ch: 'Ab Fm Db|Eb Ab', mel: 'C6:4 Bb5 Ab5 Eb5:8 | F5 Ab5 C6:4 F6:8 | Eb6:4 Db6:4 C6:4 Bb5:4 | Ab5:12 _:4' },
        b: { ch: 'Db Eb Cm Fm', mel: 'F6:6 Eb6 Db6:8 | G6:6 F6 Eb6:8 | Eb6 C6 G5 C6 Eb6:4 G6:4 | F6:8 C6:8' } },
      form: 'a a2 b a2' },
    // ---- World 5: Wild Frontier ----
    map5: { bpm: 92, key: 'A', mode: 'dorian', harm: 'sixth', lead: 'flute', lv: 0.2, bassIns: 'triangle', arp: 'harp', arpRate: 4, av: 0.05,
      bass: 'r . . . 5 . . . o . . . 5 . . .', drums: 'k . . x s . x . k . x . s . x x',
      sec: {
        a: { ch: 'Am D Am G', mel: 'E5:4 A5:4 C6:6 B5 | A5:4 F#5:4 D5:8 | E5 A5 B5 C6 D6:4 E6:4 | D6:4 B5:4 G5:8' },
        b: { ch: 'F G Am D', mel: 'A5:6 C6 F6:8 | D6:6 E6 G6:8 | E6 C6 A5 C6 E6:4 A6:4 | F#6:8 D6:8' } },
      form: 'a b a b' },
    lv21: { bpm: 96, key: 'C#', mode: 'minor', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', arp: 'harp', arpRate: 2, av: 0.04, pad: 'triangle',
      bass: 'r . . . . . . . 5 . . . . . . .', drums: 'k . . . x . . h k . . . x . h .', crashOn: true,
      sec: {
        a: { ch: 'C#m A E B', mel: 'G#5:4 C#6:4 E6:8 | C#6:4 A5:4 E5:8 | B5:4 E6:4 G#6:8 | F#6:8 D#6:8' },
        a2: { ch: 'C#m A F#m G#', mel: 'G#5:4 C#6:4 E6:8 | E6:4 C#6:4 A5:8 | A5:4 C#6:4 F#6:8 | G#6:8 C6:8' },
        b: { ch: 'A B G#m C#m', mel: 'C#6 E6 A6:4 G#6 E6 C#6:4 | D#6 F#6 B6:4 A6 F#6 D#6:4 | G#6:4 D#6:4 B5:4 D#6:4 | C#6:16' } },
      form: 'a a2 b a2' },
    lv22: { bpm: 150, key: 'D', mode: 'minor', harm: 'oct', lead: 'organ', lv: 0.15, bassIns: 'synbass', bv: 0.28,
      bass: 'r r o r r r o r r r o r r o 5 o', drums: 'k . s s k . s . k . s s k s s s', fill: 'k s s s k s s s t t t t t t c .', crashOn: true,
      sec: {
        a: { ch: 'Dm Bb C Dm', mel: 'D5 F5 A5 D6:4 C6 A5 F5 | Bb5:4 F5:4 D5:8 | C5 E5 G5 C6:4 Bb5 G5 E5 | D5:12 _:4' },
        a2: { ch: 'Dm Bb Gm A', mel: 'D5 F5 A5 D6:4 C6 A5 F5 | Bb5 D6 F6:4 Bb6:8 | G6 F6 D6 Bb5 G5:4 D6:4 | C#6:4 E6:4 A6:8' },
        b: { ch: 'Gm Dm Bb A', mel: 'Bb6:4 A6 G6 D6:8 | F6:4 E6 D6 A5:8 | Bb5 D6 F6 Bb6 A6:4 G6:4 | E6:4 C#6:4 A5:8' } },
      form: 'a a2 b a2' },
    lv23: { bpm: 140, key: 'E', mode: 'minor', harm: 'third', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 1, av: 0.03,
      bass: 'r . o r . o r . r . o r . o 5 .', drums: 'k . h k s . h . k k h . s . h h', fill: 't t t t t t t t s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'Em C D B', mel: 'E5 G5 B5 E6 _ B5 E6 _ | C6:4 G5:4 E5:8 | D5 F#5 A5 D6 _ A5 D6 _ | B5:4 D#6:4 F#6:8' },
        a2: { ch: 'Em C Am B', mel: 'E5 G5 B5 E6 _ B5 E6 _ | G6:4 E6:4 C6:8 | A5 C6 E6 A6 G6:4 E6:4 | D#6:4 B5:4 F#5:8' },
        b: { ch: 'C D Em Em', mel: 'G6:6 F#6 E6:4 C6:4 | A6:6 G6 F#6:4 D6:4 | E6 G6 B6:4 A6 G6 F#6:4 | E6:12 _:4' } },
      form: 'a a2 b a2' },
    lv24: { bpm: 120, key: 'D', mode: 'minor', harm: 'third', lead: 'reed', lv: 0.17, bassIns: 'triangle', arp: 'harpsi', arpRate: 4, av: 0.035,
      bass: 'r . . r 5 . . 5 r . . r 5 . 3 .', drums: 'k . t . s t . t k . t t s . t .', fill: 't . t . t t . t B B b b t t t t',
      sec: {
        a: { ch: 'Dm A Dm A', mel: 'D5 E5 F5 G#5:1 A5:5 G#5 F5 | E5:8 A4:8 | D5 F5 A5 Bb5:4 A5 G#5 F5 | E5:12 _:4' },
        a2: { ch: 'Dm Gm A Dm', mel: 'D5 E5 F5 G#5:1 A5:5 G#5 F5 | G5 Bb5 D6:4 C6 Bb5 G5:4 | A5 C#6 E6:4 D6 C#6 Bb5 A5 | D6:12 _:4' },
        b: { ch: 'Bb A Gm A', mel: 'F6:6 E6 D6:8 | E6:6 D6 C#6:8 | D6 Bb5 G5 Bb5 D6:4 G6:4 | F6:4 E6:4 C#6:8' } },
      form: 'a a2 b a2' },
    lv25: { bpm: 138, bar: 12, key: 'G', mode: 'minor', harm: 'third', lead: 'harpsi', lv: 0.2, bassIns: 'triangle',
      bass: 'r . . 5 . . r . . 5 . .', drums: 'k . . s . . k . k s . .', fill: 'k . . s . s s . s s s s',
      sec: {
        a: { ch: 'Gm D Gm D', mel: 'D5:2 G5:2 Bb5:2 D6:4 C6:2 | A5:6 F#5:6 | G5:2 Bb5:2 D6:2 G6:4 F6:2 | F#6:6 D6:6' },
        a2: { ch: 'Gm Cm D Gm', mel: 'D5:2 G5:2 Bb5:2 D6:4 C6:2 | Eb6:4 D6:2 C6:6 | A5:2 C6:2 F#6:4 E6:2 D6:2 | G6:12' },
        b: { ch: 'Eb Bb F D', mel: 'G6:6 F6:2 Eb6:4 | F6:6 D6:6 | C6:2 F6:2 A6:4 G6:2 F6:2 | F#6:6 A5:6' } },
      form: 'a a2 b a2' },
    // ---- World 6: The Source ----
    map6: { bpm: 84, key: 'Bb', mode: 'minor', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', pad: 'triangle', arp: 'harp', arpRate: 4, av: 0.035,
      bass: 'r . . . . . . . 5 . . . . . . .', drums: 'k . . . . . . . x . . . . . . .',
      sec: {
        a: { ch: 'Bbm Gb Db F', mel: 'F5 Bb5 Db6 F6 Eb6:4 Db6:4 | Db6:4 Bb5:4 Gb5:8 | Ab5 Db6 F6:4 Eb6 Db6 C6:4 | C6:8 A5:8' },
        b: { ch: 'Gb Ab Ebm F', mel: 'Bb6:6 Ab6 Gb6:8 | Ab6:6 Gb6 F6:8 | Eb6:4 Gb6:4 Bb6:4 Ab6:4 | A6:8 C7:8' } },
      form: 'a b a b' },
    lv26: { bpm: 150, key: 'C', harm: 'third', lead: 'p12', lv: 0.2, bassIns: 'triangle', arp: 'p25', arpRate: 1, av: 0.03,
      bass: 'r . o . 5 . o . r . o . 5 . o .', drums: 'k . h . s . h k . k h . s . h .', fill: 'k . h k s . s . k k s . s s s s',
      sec: {
        a: { ch: 'C Am F G', mel: 'E5 G5 C6 E6 G6:4 E6 C6 | A5 C6 E6 A6 G6:8 | F6 E6 C6 A5 F5:4 A5:4 | B5 D6 G6 B6 A6:4 G6:4' },
        a2: { ch: 'C Am F|G C', mel: 'E5 G5 C6 E6 G6:4 E6 C6 | A5 C6 E6 A6 G6:8 | F6:4 E6:4 D6:4 B5:4 | C6:12 _:4' },
        b: { ch: 'F G Em Am', mel: 'A6:4 F6 C6 A5:8 | B5 D6 G6:4 F6 D6 B5:4 | G5 B5 E6:4 D6 B5 G5:4 | A5:8 C6:4 E6:4' } },
      form: 'a a2 b a2' },
    lv27: { bpm: 176, key: 'A', harm: 'third', lead: 'p25', lv: 0.19, bassIns: 'triangle', arp: 'p12', arpRate: 2, av: 0.03,
      bass: 'r o r o 5 o r o r o r o 5 o 5 o', drums: 'k h s h k k s h k h s h k k s s', fill: 't t t t t t t t s s s s s s s s', crashOn: true,
      sec: {
        a: { ch: 'A F#m D E', mel: 'A5 C#6 E6 A6 _ E6 A6 _ | F#6:4 C#6:4 A5:8 | D6 F#6 A6:4 F#6 D6 A5:4 | B5:4 E6:4 G#6:8' },
        a2: { ch: 'A F#m D|E A', mel: 'A5 C#6 E6 A6 _ E6 A6 _ | F#6 E6 C#6 A5 F#5:8 | D6:4 C#6:4 B5:4 G#5:4 | A5:12 _:4' },
        b: { ch: 'D E C#m F#m', mel: 'F#6:4 F#6 G#6 A6:8 | G#6:4 G#6 A6 B6:8 | G#6 E6 C#6:4 E6 G#6 C#7:4 | A6:12 _:4' } },
      form: 'a a2 b a2' },
    lv28: { bpm: 124, key: 'B', mode: 'minor', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', arp: 'harp', arpRate: 2, av: 0.04, pad: 'triangle',
      bass: 'r . . r . . 5 . r . . r . . o .', drums: 'k . h . s . h . k . h k s . h .', fill: 'k . h . s . s . k . s s s s s s',
      sec: {
        a: { ch: 'Bm G D A', mel: 'F#5:4 B5:4 D6:6 C#6 | B5:4 G5:4 D5:8 | A5:4 D6:4 F#6:6 E6 | E6:4 C#6:4 A5:8' },
        a2: { ch: 'Bm G Em F#', mel: 'F#5:4 B5:4 D6:6 C#6 | B5:4 D6:4 G6:8 | G6:4 F#6:4 E6:4 B5:4 | A#5:8 C#6:4 F#6:4' },
        b: { ch: 'G A F#m Bm', mel: 'B6:6 A6 G6:4 D6:4 | C#6:6 E6 A6:8 | F#6 E6 C#6 A5 C#6:4 F#6:4 | B5:12 _:4' } },
      form: 'a a2 b a2' },
    lv29: { bpm: 136, key: 'F', harm: 'sixth', lead: 'flute', lv: 0.21, bassIns: 'triangle', arp: 'pluck', arpRate: 4, av: 0.05,
      bass: 'r . . 5 . . r . r . . 5 . . 5 .', drums: 'k . b . s b . b k . b . s b B .', fill: 'k . b b s b b b k b B b s B b B',
      sec: {
        a: { ch: 'F Dm Bb C', mel: 'A5 C6 F6:4 E6 D6 C6:4 | D6 F6 A6:4 G6:8 | F6 D6 Bb5 D6 F6:4 Bb6:4 | A6:4 G6:4 E6:8' },
        a2: { ch: 'F Dm Bb|C F', mel: 'A5 C6 F6:4 E6 D6 C6:4 | D6 F6 A6:4 C7:8 | Bb6:4 A6:4 G6:4 E6:4 | F6:12 _:4' },
        b: { ch: 'Bb C Am Dm', mel: 'D7:4 C7 Bb6 F6:8 | E6 G6 C7:4 Bb6:8 | A6:4 E6:4 C6:4 E6:4 | D6:8 A5:8' } },
      form: 'a a2 b a2' },
    lv30: { bpm: 168, key: 'F#', mode: 'minor', harm: 'oct', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 1, av: 0.03,
      bass: 'r r o r r r o r r r o r r o 5 o', drums: 'k h s h k k s h k h s h k k s s', fill: 'k s s s k s s s s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'F#m D E C#', mel: 'F#5:1 F#5:1 C#6 F#6 E6 C#6 A5 B5 C#6 | D6:4 F#6:4 A6:4 F#6:4 | E6 C#6 G#5 C#6 E6 G#6 E6:4 | F6:4 G#6:4 C#7:8' },
        a2: { ch: 'F#m D Bm C#', mel: 'F#5:1 F#5:1 C#6 F#6 E6 C#6 A5 B5 C#6 | D6 F#6 A6 D7 C#7:4 A6:4 | B6 A6 F#6 D6 B5:4 D6:4 | C#6 F6 G#6 B6 C#7:8' },
        b: { ch: 'A E D C#', mel: 'C#7:6 B6 A6:4 E6:4 | B6:6 A6 G#6:4 E6:4 | F#6 A6 D7:4 C#7 B6 A6:4 | G#6:4 F6:4 C#6:4 G#6:4' } },
      form: 'a a2 b a2' },
    // ---- World 7: Coral Cassette Sea ----
    map7: { bpm: 92, key: 'Eb', harm: 'sixth', lead: 'flute', lv: 0.2, bassIns: 'triangle', pad: 'triangle', arp: 'harp', arpRate: 4, av: 0.04,
      bass: 'r . . . 5 . . . o . . . 5 . . .', drums: 'k . . x . . x . k . . x . . x .',
      sec: {
        a: { ch: 'Eb Cm Ab Bb', mel: 'G5 Bb5 Eb6:4 D6 C6 Bb5:4 | C6 Eb6 G6:4 F6:8 | Eb6 C6 Ab5 C6 Eb6:4 Ab6:4 | G6:4 F6:4 D6:8' },
        a2: { ch: 'Eb Cm Ab|Bb Eb', mel: 'G5 Bb5 Eb6:4 D6 C6 Bb5:4 | C6 Eb6 G6:4 Bb6:8 | Ab6:4 G6:4 F6:4 D6:4 | Eb6:12 _:4' },
        b: { ch: 'Ab Bb Gm Cm', mel: 'C6:6 Bb5 Ab5:8 | D6:6 C6 Bb5:8 | Bb5 D6 G6:4 F6 D6 Bb5:4 | C6:12 _:4' } },
      form: 'a a2 b a2' },
    lv31: { bpm: 120, key: 'D', mode: 'dorian', harm: 'sixth', lead: 'theremin', lv: 0.16, bassIns: 'triangle', arp: 'harp', arpRate: 2, av: 0.045, pad: 'triangle',
      bass: 'r . . 5 . . o . r . . 5 . . o .', drums: 'k . x . s . x x . k x . s . x .', fill: 'k . x . s . s . k . s s s s s s',
      sec: {
        a: { ch: 'Dm G Dm C', mel: 'A4 D5 F5 A5:6 C6 A5 | B5:4 G5 E5 D5:8 | D5 F5 A5 D6:6 C6 A5 | G5:4 E5:4 C5:8' },
        a2: { ch: 'Dm G Bb A', mel: 'A4 D5 F5 A5:6 C6 A5 | B5:4 D6 G6:6 F6 E6 | F6:4 D6:4 Bb5:4 D6:4 | C#6:8 E6:8' },
        b: { ch: 'F C G Dm', mel: 'C6:4 F6:4 A6:6 G6 | E6:4 C6:4 G5:8 | B5 D6 G6:4 F6 E6 D6:4 | D6:12 _:4' } },
      form: 'a a2 b a2' },
    lv32: { bpm: 144, key: 'G', harm: 'third', lead: 'p25', lv: 0.19, bassIns: 'synbass', bv: 0.28, arp: 'p12', arpRate: 1, av: 0.03,
      bass: 'r . o r . o r . r . o r 5 . o .', drums: 'k . m . s . m k . k m . s . m m', fill: 'k m s m s m s m k s s s m m s s', crashOn: true,
      sec: {
        a: { ch: 'G Em C D', mel: 'G5 B5 D6 _ B5 D6 G6:4 | F#6 E6 D6 B5 E6:4 D6:4 | C6 E6 G6 E6 C6:4 A5:4 | F#5 A5 D6 F#6 A6:8' },
        a2: { ch: 'G Em C|D G', mel: 'G5 B5 D6 _ B5 D6 G6:4 | F#6 E6 D6 B5 G6:4 B6:4 | A6 G6 E6 C6 D6:4 F#6:4 | G6:12 _:4' },
        b: { ch: 'C D Bm Em', mel: 'E6:1 E6:1 _ E6 G6 C7:4 B6:4 | F#6:1 F#6:1 _ F#6 A6 D7:4 C7:4 | B6 A6 F#6 D6 B5:4 D6:4 | E6:8 G6:4 B6:4' } },
      form: 'a a2 b a2' },
    lv33: { bpm: 132, key: 'A', harm: 'third', lead: 'bell', lv: 0.22, bassIns: 'triangle', arp: 'pluck', arpRate: 2, av: 0.04,
      bass: 'r . . r 5 . . . o . . r 5 . . .', drums: 'k . h . s . h b k . h b s . h .', fill: 'k . b b s . b b k b b b s s s s',
      sec: {
        a: { ch: 'A C#m D E', mel: 'E5 A5 _ A5 C#6 E6 A6:4 | G#6 E6 C#6 E6 G#6:4 _:4 | F#6 D6 A5 D6 F#6:4 A6:4 | E6:4 B5:4 G#5:4 B5:4' },
        a2: { ch: 'A C#m D|E A', mel: 'E5 A5 _ A5 C#6 E6 A6:4 | G#6 E6 C#6 E6 B6:4 G#6:4 | F#6:4 E6:4 D6:4 B5:4 | A5:12 _:4' },
        b: { ch: 'F#m D Bm E', mel: 'C#6 F#6 A6:4 _ A6 G#6 F#6 | F#6 D6 A5:4 _ D6 E6 F#6 | D6 B5 F#5 B5 D6:4 F#6:4 | E6:8 G#6:4 B6:4' } },
      form: 'a a2 b a2' },
    lv34: { bpm: 156, key: 'C', mode: 'dorian', harm: 'oct', lead: 'square', lv: 0.14, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 2, av: 0.03,
      bass: 'r r o r r r o r r r o r 5 r o r', drums: 'k h s h k h s k k h s h k k s h', fill: 't t t t s s s s t t s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'Cm F Cm Bb', mel: 'C5 Eb5 G5 C6 _ Bb5 C6 D6 | Eb6:4 D6 C6 A5:4 F5:4 | G5 C6 Eb6 G6 _ F6 Eb6 D6 | D6:4 Bb5:4 F5:8' },
        a2: { ch: 'Cm F Ab Bb', mel: 'C5 Eb5 G5 C6 _ Bb5 C6 D6 | Eb6:4 F6 Eb6 C6:4 A5:4 | Ab5 C6 Eb6 Ab6 G6:4 Eb6:4 | F6:4 D6:4 Bb5 C6 D6:4' },
        b: { ch: 'Eb F Gm Bb', mel: 'G6:6 F6 Eb6:4 Bb5:4 | A5 C6 F6:4 Eb6 D6 C6:4 | D6 G6 Bb6:4 A6 G6 D6:4 | F6:8 Bb5:4 D6:4' } },
      form: 'a a2 b a2' },
    lv35: { bpm: 148, key: 'E', mode: 'minor', harm: 'oct', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.3, arp: 'p25', arpRate: 1, av: 0.03, pad: 'triangle',
      bass: 'r . r o r . r o r . r o r 5 o 5', drums: 'k . s . k k s . k . s . k k s s', fill: 'k s s s k s s s t t t t t t c .', crashOn: true,
      sec: {
        a: { ch: 'Em C Am B', mel: 'E5:4 G5 B5 E6:4 D#6 E6 | C6:4 E6 G6 E6:4 C6:4 | A5 C6 E6 A6 G6:4 E6:4 | F#6:4 D#6:4 B5:8' },
        a2: { ch: 'Em C Am|B Em', mel: 'E5:4 G5 B5 E6:4 D#6 E6 | G6:4 F#6 E6 C6:4 G5:4 | A5 C6 E6:4 D#6 F#6 B6:4 | E6:12 _:4' },
        b: { ch: 'C D Bm Em', mel: 'E6:1 E6:1 G6 C7:4 B6 G6 E6:4 | F#6:1 F#6:1 A6 D7:4 C7 A6 F#6:4 | D7 B6 F#6 D6 B5:4 D6:4 | E6:4 B5:4 G5:4 E5:4' },
        b2: { ch: 'Am B C B', mel: 'A5 C6 E6 A6 _ A6 G6 E6 | F#6 D#6 B5 D#6 F#6:4 B6:4 | G6 E6 C6 E6 G6:4 C7:4 | B6:8 D#6:4 F#6:4' } },
      form: 'a a2 b b2 a2' },
    // ---- World 8: Toy Box Town ----
    map8: { bpm: 100, key: 'F', harm: 'third', lead: 'bell', lv: 0.22, bassIns: 'triangle', arp: 'pluck', arpRate: 2, av: 0.035,
      bass: 'r . . . 5 . . . r . . . 5 . . .', drums: 'k . . x . . x . k . . x . . x .',
      sec: {
        a: { ch: 'F Dm Gm C', mel: 'C6 F6 A6 F6 C6:4 A5:4 | D6 F6 A6 F6 D6:8 | Bb5 D6 G6 F6 E6:4 D6:4 | E6 G6 C7:4 Bb6:8' },
        a2: { ch: 'F Dm Gm|C F', mel: 'C6 F6 A6 F6 C6:4 A5:4 | D6 F6 A6 F6 D6:8 | G6:4 F6:4 E6:4 G6:4 | F6:12 _:4' },
        b: { ch: 'Bb C Am Dm', mel: 'D7:4 C7 Bb6 F6:8 | E6:4 F6 G6 C7:8 | A6 G6 F6 E6 C6:4 A5:4 | D6:12 _:4' } },
      form: 'a a2 b a2' },
    lv36: { bpm: 126, key: 'Bb', harm: 'third', lead: 'p25', lv: 0.19, bassIns: 'triangle', arp: 'p12', arpRate: 4, av: 0.035,
      bass: 'r . . . 5 . . . r . . . 5 . . .', drums: 'k . s . k s s . k . s . k s s .', fill: 'k . s s s . s s k . s s r r r r', crashOn: true,
      sec: {
        a: { ch: 'Bb F Bb Eb|F', mel: 'F5 Bb5 D6:4 Bb5 D6 F6:4 | Eb6 D6 C6 A5 F5:8 | F5 Bb5 D6:4 F6 D6 Bb6:4 | G6:4 Eb6:4 F6:8' },
        a2: { ch: 'Bb F Eb|F Bb', mel: 'F5 Bb5 D6:4 Bb5 D6 F6:4 | Eb6 D6 C6 A5 C6:4 F6:4 | G6:4 F6:4 Eb6:4 C6:4 | Bb5:8 F5 F5 Bb5:4' },
        b: { ch: 'Eb Bb Cm F', mel: 'G6:3 F6:1 Eb6 G6 Bb6:8 | F6:3 Eb6:1 D6 F6 Bb6:8 | G6 Eb6 C6 Eb6 G6:4 C7:4 | A6:4 F6:4 C6:4 A5:4' } },
      form: 'a a2 b a2' },
    lv37: { bpm: 176, key: 'D', harm: 'third', lead: 'square', lv: 0.14, bassIns: 'synbass', bv: 0.28, arp: 'p25', arpRate: 2, av: 0.03,
      bass: 'r o r o 5 o r o r o r o 5 o 5 o', drums: 'k h s h k h s k k h s h k k s s', fill: 'r r r r r r r r s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'D Bm G A', mel: 'A6 F#6 D6 A5 B5 D6 F#6:4 | F#6 D6 B5 F#5 G5 B5 D6:4 | B6 G6 D6 B5 D6 G6 B6:4 | A6:4 E6:4 C#6:4 A5:4' },
        a2: { ch: 'D Bm G|A D', mel: 'A6 F#6 D6 A5 B5 D6 F#6:4 | F#6 D6 B5 F#5 B5 D6 F#6:4 | G6:4 F#6:4 E6:4 C#6:4 | D6:4 A5 A5 D6:8' },
        b: { ch: 'G A F#m Bm', mel: 'B5:1 B5:1 D6 G6 B6 A6:4 G6:4 | C#6:1 C#6:1 E6 A6 C#7 B6:4 A6:4 | F#6 C#6 A5 C#6 F#6:4 A6:4 | B6:8 F#6:4 D6:4' } },
      form: 'a a2 b a2' },
    lv38: { bpm: 112, key: 'E', mode: 'minor', harm: 'third', lead: 'harpsi', lv: 0.2, bassIns: 'triangle', arp: 'pluck', arpRate: 2, av: 0.04,
      bass: 'r . 5 . o . 5 . r . 5 . o . 5 .', drums: 'k x b x s x b x k x b x s x b x', fill: 'k x b x s x b x b b b b s s s s',
      sec: {
        a: { ch: 'Em B7 Em Am', mel: 'E5 _ G5 _ B5 _ E6 D#6 | F#6 _ D#6 _ B5:8 | E6 F#6 G6 E6 B5:4 G5:4 | A5 B5 C6 E6 A6:8' },
        a2: { ch: 'Em B7 C|B7 Em', mel: 'E5 _ G5 _ B5 _ E6 D#6 | F#6 _ A6 _ B6:8 | C7 B6 A6 G6 F#6 E6 D#6 F#6 | E6:12 _:4' },
        b: { ch: 'C D G B7', mel: 'G6 _ E6 _ C6 _ E6 G6 | F#6 _ D6 _ A5 _ D6 F#6 | G6 D6 B5 D6 G6:4 B6:4 | A6:4 F#6:4 D#6:4 B5:4' } },
      form: 'a a2 b a2' },
    lv39: { bpm: 140, key: 'C', harm: 'sixth', lead: 'steel', lv: 0.24, bassIns: 'triangle', arp: 'p12', arpRate: 4, av: 0.035,
      bass: 'r . . o r . . o r . . o 5 . o .', drums: 'k . b . s . b B k . b . s . B b', fill: 'k . b b s b b b k b B b s B b B',
      sec: {
        a: { ch: 'C G Am F', mel: 'C5 C6 _ G5 E6:4 C6:4 | B4 B5 _ G5 D6:4 B5:4 | A4 A5 _ E5 C6:4 A5:4 | F5 A5 C6 F6 E6:4 D6:4' },
        a2: { ch: 'C G F|G C', mel: 'C5 C6 _ G5 E6:4 C6:4 | B4 B5 _ G5 D6:4 G6:4 | F6:4 E6:4 D6:4 B5:4 | C6:4 G5 E5 C5:8' },
        b: { ch: 'F G Em Am', mel: 'A5 F6 _ A5 F6 _ E6 F6 | B5 G6 _ B5 G6 _ F6 G6 | E6 G6 B6:4 A6 G6 E6:4 | A6:8 E6:4 C6:4' } },
      form: 'a a2 b a2' },
    lv40: { bpm: 132, key: 'G', mode: 'minor', harm: 'oct', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.28, pad: 'triangle',
      bass: 'r . . . 5 . . . r . . . 5 . r 5', drums: 'k . s s k . s . k . s s k s r .', fill: 'r r r r r r r r r r r r s s c .', crashOn: true,
      sec: {
        a: { ch: 'Gm D Gm Eb|D', mel: 'D5:3 D5:1 G5:4 Bb5:3 A5:1 G5:4 | F#5:3 G5:1 A5:4 D5:8 | D5:3 D5:1 G5:4 Bb5:3 C6:1 D6:4 | Eb6:4 C6:4 D6:8' },
        a2: { ch: 'Gm D Cm|D Gm', mel: 'D5:3 D5:1 G5:4 Bb5:3 A5:1 G5:4 | A5:3 Bb5:1 C6:4 D6:8 | Eb6:4 D6 C6 A5:4 F#5:4 | G5:12 _:4' },
        b: { ch: 'Eb Bb F D', mel: 'G6:6 F6 Eb6:4 Bb5:4 | F6:6 Eb6 D6:4 Bb5:4 | C6:3 C6:1 F6:4 A6:3 G6:1 F6:4 | F#6:4 D6:4 A5:4 D6:4' } },
      form: 'a a2 b a2' },
    // ---- World 9: Candy Carnival ----
    map9: { bpm: 104, bar: 12, key: 'G', harm: 'third', lead: 'organ', lv: 0.15, bassIns: 'triangle',
      bass: 'r . . . 5 . . . 5 . . .', drums: 'k . . . x . . . x . . .',
      sec: {
        a: { ch: 'G D7 G C G D7 D7 G', mel: 'D5:4 G5:4 B5:4 | A5:8 F#5:4 | G5:4 B5:4 D6:4 | E6:8 C6:4 | B5:4 D6:4 G6:4 | F#6:6 E6:2 D6:4 | C6:4 A5:4 F#5:4 | G5:12' },
        b: { ch: 'C G Am D7 C G D7 G', mel: 'E6:6 D6:2 C6:4 | B5:8 G5:4 | C6:4 E6:4 A6:4 | F#6:8 D6:4 | G6:6 F#6:2 E6:4 | D6:8 B5:4 | C6:4 B5:4 A5:4 | G5:12' } },
      form: 'a b a' },
    lv41: { bpm: 128, key: 'Ab', harm: 'sixth', lead: 'flute', lv: 0.21, bassIns: 'triangle', arp: 'harp', arpRate: 2, av: 0.04, pad: 'triangle',
      bass: 'r . . . 5 . . . o . . . 5 . . .', drums: 'k . x . s . x x k . x . s . x .', fill: 'k . x . s . s . k . s s s s s s',
      sec: {
        a: { ch: 'Ab Fm Db Eb', mel: 'C6 Eb6 Ab6:6 G6 F6 Eb6 | F6:4 C6:4 Ab5:8 | Ab5 Db6 F6:4 Eb6 Db6 C6:4 | Bb5:4 G5:4 Eb5:8' },
        a2: { ch: 'Ab Fm Db|Eb Ab', mel: 'C6 Eb6 Ab6:6 G6 F6 Eb6 | F6:4 Ab6:4 C7:8 | Bb6:4 Ab6:4 G6:4 Eb6:4 | Ab6:12 _:4' },
        b: { ch: 'Db Eb Cm Fm', mel: 'F6:6 Eb6 Db6:4 Ab5:4 | G6:6 F6 Eb6:4 Bb5:4 | C6 Eb6 G6:4 F6 Eb6 C6:4 | F6:8 Ab6:4 C7:4' } },
      form: 'a a2 b a2' },
    lv42: { bpm: 184, key: 'Eb', harm: 'third', lead: 'p25', lv: 0.19, bassIns: 'synbass', bv: 0.28, arp: 'p12', arpRate: 1, av: 0.03,
      bass: 'r o r o 5 o r o r o r o 5 o 5 o', drums: 'k h s h k k s h k h s h k k s s', fill: 'k k s s k k s s s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'Eb Bb Cm Ab', mel: 'Eb5 F5 G5 Bb5 Eb6 G6 Bb6:4 | Bb6 Ab6 F6 D6 Bb5:8 | C6 Eb6 G6 C7 Bb6 G6 Eb6:4 | Ab6:4 Eb6:4 C6:8' },
        a2: { ch: 'Eb Bb Ab|Bb Eb', mel: 'Eb5 F5 G5 Bb5 Eb6 G6 Bb6:4 | D7 C7 Bb6 F6 D6:4 F6:4 | Ab6:4 G6:4 F6:4 D6:4 | Eb6:12 _:4' },
        b: { ch: 'Cm Ab Bb G', mel: 'G6:1 G6:1 G6 Eb6 C6 G6 Eb6 C6 G5 | Ab6:1 Ab6:1 Ab6 Eb6 C6 Ab6 Eb6 C6 Ab5 | Bb5 D6 F6 Bb6 _ F6 Bb6 _ | B6:4 G6:4 D6:4 B5:4' } },
      form: 'a a2 b a2' },
    lv43: { bpm: 118, key: 'D', mode: 'minor', swing: 0.3, harm: 'third', lead: 'reed', lv: 0.17, bassIns: 'triangle', arp: 'harpsi', arpRate: 4, av: 0.04,
      bass: 'r . . . 5 . . . o . . . 5 . 3 .', drums: 'k . h . s . h h k . h . s . h .', fill: 'k . h . s . s . k . s . s s s s',
      sec: {
        a: { ch: 'Dm A7 Dm A7', mel: 'D5 E5 F5 F#5 G5:4 A5:4 | C#6 _ C6 _ B5 Bb5 A5:4 | D6 C#6 D6 F6 A6:4 G#6 A6 | E6:4 C#6:4 A5:8' },
        a2: { ch: 'Dm A7 Gm|A7 Dm', mel: 'D5 E5 F5 F#5 G5:4 A5:4 | C#6 _ C6 _ B5 Bb5 A5:4 | Bb5:4 G5:4 E5 G5 C#6:4 | D6:12 _:4' },
        b: { ch: 'Bb F Gm A7', mel: 'F6:3 E6:1 F6 D6 Bb5:8 | C6:3 B5:1 C6 A5 F5:8 | G5 Bb5 D6 G6 F6 E6 D6 Bb5 | A5 C#6 E6 G6 A6:8' } },
      form: 'a a2 b a2' },
    lv44: { bpm: 136, key: 'A', harm: 'third', lead: 'pluck', lv: 0.21, bassIns: 'synbass', bv: 0.28,
      bass: 'r . . r . . r . r . . r . o 5 .', drums: 'k . h k . k s . k . h k s . h h', fill: 'k . s k . k s . s s s s s s s s', crashOn: true,
      sec: {
        a: { ch: 'A D A E', mel: 'A5 _ C#6 A5 _ E6 _ A6 | F#6 _ D6 A5 _ F#5 A5 D6 | E6 _ C#6 A5 _ E6 _ A6 | G#6 _ E6 B5 _ G#5 B5 E6' },
        a2: { ch: 'A D E A', mel: 'A5 _ C#6 A5 _ E6 _ A6 | F#6 _ D6 A5 _ F#6 _ A6 | B6 _ G#6 E6 _ B5 D6 G#6 | A6:4 E6 C#6 A5:8' },
        b: { ch: 'F#m C#m D E', mel: 'C#6:3 C#6:3 F#6:4 E6 C#6 A5 | G#5:3 G#5:3 C#6:4 E6 G#6 E6 | F#6:3 F#6:3 A6:2 D7:4 A6 F#6 | E6 _ B5 E6 G#6:4 B6:4' } },
      form: 'a a2 b a2' },
    lv45: { bpm: 152, key: 'C', mode: 'minor', harm: 'oct', lead: 'organ', lv: 0.15, bassIns: 'synbass', bv: 0.28, arp: 'p12', arpRate: 2, av: 0.03,
      bass: 'r . . . 5 . . . r . . . 5 . . .', drums: 'k . s . k . s . k . s . k s s s', fill: 'k s s s k s s s t t t t s s c .', crashOn: true,
      sec: {
        a: { ch: 'Cm G Cm G', mel: 'G5 Ab5 G5 F#5 G5 Eb6 D6 C6 | B5 C6 B5 A#5 B5 F6 Eb6 D6 | C6 D6 Eb6 F6 G6:4 C7:4 | B6:4 G6:4 D6:8' },
        a2: { ch: 'Cm G Fm|G Cm', mel: 'G5 Ab5 G5 F#5 G5 Eb6 D6 C6 | B5 C6 B5 A#5 B5 F6 Eb6 D6 | Ab6:4 G6:4 F6:4 D6:4 | C6:12 _:4' },
        b: { ch: 'Ab Eb Bb G', mel: 'C7:6 Bb6 Ab6:4 Eb6:4 | G6:6 F6 Eb6:4 Bb5:4 | D6 F6 Bb6:4 Ab6 G6 F6:4 | G6:4 D6:4 B5:4 G5:4' } },
      form: 'a a2 b a2' },
    // ---- World 10: Dino Disc Valley ----
    map10: { bpm: 96, key: 'E', mode: 'dorian', harm: 'sixth', lead: 'reed', lv: 0.17, bassIns: 'triangle',
      bass: 'r . . r . . 5 . r . . r . . o .', drums: 'k . . t . . t . k . t . B b B .',
      sec: {
        a: { ch: 'Em D Em D', mel: 'E5:4 G5 A5 B5:6 A5 | G5 A5 F#5 D5 E5:8 | B5:4 D6 E6 D6:6 B5 | A5 B5 A5 F#5 E5:8' },
        b: { ch: 'C D G A', mel: 'G5:4 C6:4 B5 A5 G5:4 | F#5:4 A5:4 D6:8 | B5 D6 G6:4 F#6 E6 D6:4 | C#6:8 E6:8' } },
      form: 'a b a b' },
    lv46: { bpm: 140, key: 'G', harm: 'sixth', lead: 'flute', lv: 0.21, bassIns: 'triangle', arp: 'steel', arpRate: 2, av: 0.045,
      bass: 'r . . r . . 5 . r . . r . . o .', drums: 'k . h . s . h k . k h . s . t t', fill: 't t t t t t t t s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'G D Em C', mel: 'D5 G5 B5 D6:8 B5 | A5 D6 F#6 A6:8 F#6 | G6:4 E6 B5 G5:4 E5:4 | C6:4 E6:4 G6:8' },
        a2: { ch: 'G D C|D G', mel: 'D5 G5 B5 D6:8 B5 | A5 D6 F#6 A6:8 B6 | C7:4 B6:4 A6:4 F#6:4 | G6:12 _:4' },
        b: { ch: 'Em C G D', mel: 'B6:6 A6 G6:4 E6:4 | E6:6 D6 C6:4 G5:4 | B5 D6 G6:4 B6:4 A6 G6 | F#6:8 A6:8' } },
      form: 'a a2 b a2' },
    lv47: { bpm: 96, key: 'A', mode: 'blues', swing: 0.25, lead: 'p12', lv: 0.18, bassIns: 'synbass', bv: 0.32,
      bass: 'r . . r . o . r . . r . 7 . 5 .', drums: 'k . h . s . h k . k h . s . h .', fill: 'k . h . s . s k . k s . s s s s',
      sec: {
        a: { ch: 'Am7 Am7 D7 Am7', mel: 'A4 C5 _ D5 Eb5:1 E5:3 G5 E5 | A5:4 G5 E5 D5 C5 A4:4 | D5 F#5 A5 C6 A5:4 F#5 D5 | E5:4 _ C5 A4:8' },
        b: { ch: 'E7 D7 Am7 E7', mel: 'B5:4 G#5 B5 D6:4 B5:4 | A5:4 F#5 A5 C6:4 A5:4 | E5 G5 A5 C6 E6:4 D6 C6 | B5:8 G#5:4 E5:4' } },
      form: 'a a b a' },
    lv48: { bpm: 172, key: 'D', mode: 'minor', harm: 'oct', lead: 'square', lv: 0.14, bassIns: 'synbass', bv: 0.3, arp: 'p25', arpRate: 1, av: 0.03,
      bass: 'r r o r r r o r r r o r r o 5 o', drums: 'k h s h k k s h k h s h k k s s', fill: 't t t t t t t t s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'Dm Bb C Dm', mel: 'D5 F5 A5 D6 _ A5 D6 F6 | F6 D6 Bb5 F5 Bb5:4 D6:4 | E6 C6 G5 C6 E6 G6 E6:4 | D6:4 A5:4 D5:8' },
        a2: { ch: 'Dm Bb Gm A', mel: 'D5 F5 A5 D6 _ A5 D6 F6 | F6 D6 Bb5 F5 D6:4 F6:4 | G6 F6 D6 Bb5 G5:4 Bb5:4 | A5 C#6 E6 G6 A6:8' },
        b: { ch: 'Gm C F A', mel: 'Bb5:1 Bb5:1 D6 G6 Bb6 A6:4 G6:4 | C6:1 C6:1 E6 G6 C7 Bb6:4 G6:4 | A6 F6 C6 F6 A6:4 C7:4 | C#7:4 A6:4 E6:4 C#6:4' } },
      form: 'a a2 b a2' },
    lv49: { bpm: 120, key: 'C', mode: 'minor', harm: 'oct', lead: 'organ', lv: 0.15, bassIns: 'synbass', bv: 0.3, pad: 'triangle',
      bass: 'r . . . r . . . r r . . 5 . . .', drums: 'k . . . s . . . k k . . s . . .', fill: 'k . t . t . t . t t t t t t c .', crashOn: true,
      sec: {
        a: { ch: 'Cm Cm Ab G', mel: 'C5:4 C5:4 Eb5:4 G5:4 | C6:6 Bb5 G5:8 | Ab5:4 Ab5:4 C6:4 Eb6:4 | D6:6 B5 G5:8' },
        a2: { ch: 'Cm Cm Fm G', mel: 'C5:4 C5:4 Eb5:4 G5:4 | C6:6 D6 Eb6:8 | F6:4 Eb6:4 D6:4 C6:4 | B5:4 D6:4 G6:8' },
        b: { ch: 'Ab Bb Eb G', mel: 'Eb6 Eb6 _:4 C6 Eb6 Ab6:4 | F6 F6 _:4 D6 F6 Bb6:4 | G6:4 Eb6:4 Bb5:4 G6:4 | G6:4 F6:4 D6:4 B5:4' } },
      form: 'a a2 b a2' },
    lv50: { bpm: 164, key: 'F', mode: 'minor', harm: 'oct', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 1, av: 0.03,
      bass: 'r r o r r o r 5 r r o r 5 o r 5', drums: 'k h s h k k s h k h s h k k s s', fill: 'k s s s k s s s t t t t s s c .', crashOn: true,
      sec: {
        a: { ch: 'Fm Db Eb C', mel: 'F5 Ab5 C6 F6 E6 F6 G6 Ab6 | F6:4 Db6:4 Ab5:8 | G5 Bb5 Eb6 G6 F6 Eb6 Bb5:4 | C6 E6 G6 C7 Bb6:4 G6:4' },
        a2: { ch: 'Fm Db Bbm C', mel: 'F5 Ab5 C6 F6 E6 F6 G6 Ab6 | Bb6 Ab6 F6 Db6 Ab6:4 F6:4 | Db6 F6 Bb6 Db7 C7:4 Bb6:4 | C7:4 G6:4 E6:4 C6:4' },
        b: { ch: 'Db Eb Fm C', mel: 'Ab6:6 G6 F6:4 Db6:4 | Bb6:6 Ab6 G6:4 Eb6:4 | C7 Ab6 F6 C6 F6:4 Ab6:4 | G6:8 E6:8' } },
      form: 'a a2 b a2' },
    // ---- World 11: Clockwork Cosmos ----
    map11: { bpm: 90, key: 'C#', mode: 'minor', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', pad: 'triangle', arp: 'harpsi', arpRate: 2, av: 0.03,
      bass: 'r . . . . . . . 5 . . . . . . .', drums: 'x . . . x . . . x . . . x . . .',
      sec: {
        a: { ch: 'C#m A E G#', mel: 'G#5 C#6 E6 G#6 F#6:4 E6:4 | E6:4 C#6:4 A5:8 | B5 E6 G#6:4 F#6 E6 D#6:4 | C6:8 D#6:8' },
        b: { ch: 'A B G#m C#m', mel: 'C#7:6 B6 A6:8 | D#7:6 C#7 B6:8 | G#6:4 B6:4 D#7:4 C#7:4 | C#7:16' } },
      form: 'a b a b' },
    lv51: { bpm: 132, key: 'B', mode: 'minor', harm: 'third', lead: 'p25', lv: 0.18, bassIns: 'synbass', bv: 0.28, arp: 'pluck', arpRate: 1, av: 0.03, pad: 'triangle',
      bass: 'r . o . r . o . r . o . r . o .', drums: 'k x h x s x h k x k h x s x h x', fill: 'k x h x s x s x k x s s s s s s', crashOn: true,
      sec: {
        a: { ch: 'Bm G D A', mel: 'F#5 B5 D6 F#6 _ F#6 E6 D6 | D6 B5 G5 B5 D6:4 G6:4 | F#6 D6 A5 D6 F#6:4 A6:4 | E6:4 C#6:4 A5:8' },
        a2: { ch: 'Bm G Em F#', mel: 'F#5 B5 D6 F#6 _ F#6 E6 D6 | D6 B5 G5 B5 G6:4 B6:4 | G6 E6 B5 E6 G6:4 E6:4 | F#6:4 C#6:4 A#5:8' },
        b: { ch: 'G A F#m Bm', mel: 'B6:1 B6:1 _ B6 A6 G6:4 D6:4 | C#7:1 C#7:1 _ C#7 B6 A6:4 E6:4 | F#6 A6 C#7:4 B6 A6 F#6:4 | B6:12 _:4' } },
      form: 'a a2 b a2' },
    lv52: { bpm: 156, bar: 12, key: 'F', harm: 'third', lead: 'steel', lv: 0.24, bassIns: 'triangle', arp: 'harp', arpRate: 2, av: 0.04,
      bass: 'r . . . 5 . . . o . . .', drums: 'k . x . s . x . s . x .', fill: 'k . s . s . s s s . s s',
      sec: {
        a: { ch: 'F C Dm C F Bb C F', mel: 'C5:4 F5:4 A5:4 | G5:8 E5:4 | F5:4 A5:4 D6:4 | C6:8 G5:4 | A5:4 C6:4 F6:4 | D6:8 Bb5:4 | C6:4 E6:4 G6:4 | F6:12' },
        b: { ch: 'Bb F C F Bb F Gm|C F', mel: 'D6:6 C6:2 Bb5:4 | A5:8 F5:4 | G5:4 C6:4 E6:4 | F6:8 C6:4 | D6:6 F6:2 Bb6:4 | A6:8 F6:4 | G6:4 E6:4 C6:4 | F6:12' } },
      form: 'a b a' },
    lv53: { bpm: 124, key: 'F#', mode: 'minor', harm: 'sixth', lead: 'bell', lv: 0.22, bassIns: 'triangle', arp: 'harp', arpRate: 1, av: 0.03, pad: 'triangle',
      bass: 'r . . . 5 . . . o . . . 5 . . .', drums: 'k . x . s . x x k . x . s . x .', fill: 'k . x x s . x x k x x x s s s s',
      sec: {
        a: { ch: 'F#m D A E', mel: 'C#6:4 F#6:4 A6:6 G#6 | F#6:4 D6:4 A5:8 | A5 C#6 E6 A6 G#6:4 E6:4 | B5:4 E6:4 G#6:8' },
        a2: { ch: 'F#m D Bm C#', mel: 'C#6:4 F#6:4 A6:6 G#6 | F#6:4 A6:4 D7:8 | D7:4 C#7:4 B6:4 F#6:4 | F6:8 G#6:8' },
        b: { ch: 'D E C#m F#m', mel: 'A6:6 F#6 D6:4 A5:4 | B5:6 E6 G#6:4 B6:4 | C#7 B6 G#6 E6 C#6:4 E6:4 | F#6:12 _:4' } },
      form: 'a a2 b a2' },
    lv54: { bpm: 166, key: 'G', mode: 'minor', harm: 'oct', lead: 'p25', lv: 0.19, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 2, av: 0.03,
      bass: 'r o r o r o r o r o r o 5 o 5 o', drums: 'k h s h k h s k k h s h k k s s', fill: 'r r r r r r r r s s s s s s c .', crashOn: true,
      sec: {
        a: { ch: 'Gm Eb F D', mel: 'G5 Bb5 D6 G6 _ G6 F6 D6 | Eb6 G6 Bb6:4 G6 Eb6 Bb5:4 | C6 F6 A6:4 F6 C6 A5:4 | F#5 A5 D6 F#6 A6:8' },
        a2: { ch: 'Gm Eb Cm|D Gm', mel: 'G5 Bb5 D6 G6 _ G6 F6 D6 | Eb6 G6 Bb6:4 C7 Bb6 G6:4 | Eb6:4 C6:4 D6:4 F#6:4 | G6:12 _:4' },
        b: { ch: 'Bb F Eb D', mel: 'D6:1 D6:1 F6 Bb6:4 A6 F6 D6:4 | C6:1 C6:1 F6 A6:4 G6 F6 C6:4 | Bb5 Eb6 G6 Bb6 C7:4 Bb6:4 | A6:4 F#6:4 D6:4 A5:4' } },
      form: 'a a2 b a2' },
    lv55: { bpm: 160, key: 'D', mode: 'minor', harm: 'oct', lead: 'saw', lv: 0.13, bassIns: 'synbass', bv: 0.3, arp: 'p12', arpRate: 1, av: 0.03, pad: 'triangle',
      bass: 'r r o r r r o r r r o r r o 5 o', drums: 'k h s h k k s h k h s h k k s s', fill: 'k s s s k s s s t t t t s s c .', crashOn: true,
      sec: {
        i: { ch: 'Dm Bb C A', mel: 'D5:4 A5:4 D6:4 F6:4 | Bb5:4 D6:4 F6:4 Bb6:4 | C6:4 G6:4 E6:4 C7:4 | A6:4 E6:4 C#6:4 A5:4' },
        a: { ch: 'Dm Bb C A', mel: 'D6:3 D6:1 A5 D6 F6:4 E6 D6 | F6:3 F6:1 D6 Bb5 F5:4 Bb5:4 | C6 E6 G6 C7 Bb6:4 G6:4 | A6:4 E6 C#6 A5:8' },
        a2: { ch: 'Dm Bb Gm A', mel: 'D6:3 D6:1 A5 D6 F6:4 E6 D6 | F6:3 G6:1 A6 Bb6 D7:8 | Bb6 A6 G6 D6 Bb5:4 G6:4 | A6 C#7 E7 C#7 A6:8' },
        b: { ch: 'Bb C Am Dm', mel: 'F6:6 E6 D6:4 Bb5:4 | G6:6 F6 E6:4 C6:4 | A6 G6 E6 C6 E6:4 A6:4 | F6:8 D6:8' },
        b2: { ch: 'Bb C A A', mel: 'D7:6 C7 Bb6:4 F6:4 | E7:6 D7 C7:4 G6:4 | C#7 A6 E6 C#6 E6 A6 C#7 E7 | A6:8 _:4 A5 C#6' },
        c: { ch: 'F C Bb A', mel: 'C6:4 F6:4 A6:6 G6 | G6:4 E6:4 C6:8 | D6 F6 Bb6:4 A6 G6 F6:4 | E6:8 C#6:4 A5:4' } },
      form: 'i a a2 b b2 c a2' },
    boss: { bpm: 170, key: 'A', mode: 'minor', harm: 'oct', lead: 'square', lv: 0.14, bassIns: 'synbass', bv: 0.3,
      bass: 'r r o r r o r 5 r r o r 5 o r 5', drums: 'k h s h k k s h k h s h k k s s', fill: 'k s s s k s s s t t t t s s c .', crashOn: true,
      sec: {
        a: { ch: 'Am Am F E', mel: 'A5 A5 E5 A5 C6 B5 A5 E5 | A5 A5 E5 A5 D6 C6 B5 G#5 | F5 A5 C6 F6 E6 C6 A5:4 | G#5 B5 E6:4 D6 B5 G#5:4' },
        b: { ch: 'Dm Am Bb E', mel: 'D6:4 F6:4 A6:4 F6:4 | E6:4 C6:4 A5:8 | Bb5 D6 F6 Bb6 A6 F6 D6:4 | E6:8 G#6:8' } },
      form: 'a a b a' },
    // star power: short, relentless loop while Retro is invincible
    star: { bpm: 184, key: 'F', harm: 'oct', lead: 'p25', lv: 0.15, bassIns: 'synbass', bv: 0.3, arp: 'p12', av: 0.04,
      bass: 'r o r o r o r o r o r o 5 o 5 o', drums: 'k h s h k h s h k h s h k k s s', fill: 'k h s h k h s h t t t t s s s s', crashOn: true,
      sec: {
        a: { ch: 'F Eb F Bb|C', mel: 'F5 A5 C6 F6 _ C6 F6 _ | G6 F6 Eb6 Bb5 _ G5 Bb5 _ | F5 A5 C6 F6 A6:4 G6 F6 | Bb5 D6 F6 Bb6 C7:4 _:4' },
        b: { ch: 'Dm Bb C C', mel: 'D6:3 F6:3 A6:2 G6 F6 D6:4 | Bb5:3 D6:3 F6:2 Eb6 D6 Bb5:4 | C6 E6 G6 C7 Bb6 G6 E6 C6 | C6:1 C6:1 C6:1 C6:1 E6:4 G6:4 C7:4' } },
      form: 'a a b a' },
    clear: { bpm: 160, once: true, key: 'C', harm: 'third', lead: 'p25', lv: 0.2, bassIns: 'triangle', arp: 'p12',
      bass: 'r . . . r . . . r . . . r . . .', drums: 'k . . . s . . . k . k . s . s s',
      sec: { a: { ch: 'C F G C', mel: 'G5 C6 E6 G6:6 E6:4 | A5 C6 F6 A6:6 F6:4 | B5 D6 G6 B6:6 G6:4 | C7:12 _:4' } }, form: 'a' },
    over: { bpm: 90, once: true, key: 'A', mode: 'minor', lead: 'triangle', lv: 0.22, bassIns: 'triangle',
      bass: 'r . . . . . . . r . . . . . . .',
      sec: { a: { ch: 'Am F Dm E', mel: 'E5:4 C5:4 A4:8 | F5:4 D5:4 A4:8 | D5:4 F5:4 A4:8 | G#4:4 B4:4 E4:8' } }, form: 'a' }
  };
  // World 12 (the B-Side): remixes of earlier themes, faster and with a gritty lead
  const REMIX = { lv56: ['lv1', 'saw', 1.08], lv57: ['lv16', 'square', 1.06], lv58: ['lv31', 'saw', 1.1], lv59: ['lv41', 'square', 1.08], lv60: ['lv55', 'square', 1.04], map12: ['map1', 'theremin', 0.92] };
  for (const k in REMIX) { const [src, lead, sp] = REMIX[k]; if (DEFS[src]) DEFS[k] = Object.assign({}, DEFS[src], { bpm: Math.round(DEFS[src].bpm * sp), lead, mode: 'minor' }); }
  const SONGS = {}; for (const k in DEFS) SONGS[k] = build(DEFS[k]);

  function schedule(until) {
    if (!song || !ac) return;
    const sp = 60 / song.bpm / 4, bar = song.bar, lim = until ?? ac.currentTime + 0.18;
    while (nextStep < lim) {
      if (song.once && stepIdx >= song.steps) { stop(); return; }
      const i = stepIdx % song.steps, bi = Math.floor(i / bar), s = i % bar;
      const t = nextStep + (song.swing && s % 4 === 2 ? sp * song.swing : 0);
      const cn = song.chords[bi], cname = cn.length > 1 && s >= bar / 2 ? cn[1] : cn[0], ch = chord(cname, 3);
      const e = song.ev[i];
      if (e) {
        voice(song.lead, hz(e.m), t, e.len * sp * 0.92, song.lv, music);
        if (song.harm) voice(song.hlead || song.lead, hz(song.harmOf(e.m)), t, e.len * sp * 0.92, song.lv * 0.45, music);
      }
      const b = song.B[s];
      if (b && b !== '.') {
        const root = ch[0] - 12, off = { r: 0, o: 12, 5: 7, 3: ch[1] - ch[0], 6: 9, 7: 10 }[b] ?? 0;
        voice(song.bassIns || 'triangle', hz(root + off), t, sp * (song.bassIns === 'synbass' ? 0.9 : 1.6), song.bv || 0.42, music);
      }
      if (song.arp && s % (song.arpRate || 2) === 0) {
        const k = Math.floor(s / (song.arpRate || 2)), n = ch[k % ch.length] + 12 + (Math.floor(k / ch.length) % 2) * 12;
        voice(song.arp, hz(n), t, sp * (song.arpRate || 2) * 0.8, song.av || 0.045, music);
      }
      if (song.pad && s === 0) for (const n of ch) osc(song.pad, hz(n + 12), t, sp * bar * 0.95, 0.035, music, { a: 0.25, sus: 0.8, r: 0.3 });
      if (song.D) {
        const fillBar = song.F && bi % 4 === 3;
        const d = (fillBar ? song.F : song.D)[s % (fillBar ? song.F : song.D).length];
        if (d && d !== '.') drum(d, t);
        if (song.crashOn && s === 0 && song.crash.has(i)) drum('c', t);
      }
      nextStep += sp; stepIdx++;
    }
  }
  function playSynth(name) {
    if (!SONGS[name] || song === SONGS[name]) return;
    stopSynth(); song = SONGS[name]; stepIdx = 0; nextStep = ac.currentTime + 0.06; songT0 = nextStep;
    if (echoDelay) echoDelay.delayTime.setValueAtTime(Math.min(0.6, 3 * 60 / song.bpm / 4), ac.currentTime);
    timer = setInterval(schedule, 30); schedule();
  }
  function stopSynth() { song = null; if (timer) clearInterval(timer); timer = null; }
  // play(name[, fallback]): the named song, or the fallback when there is no song by that name
  function play(name, fallback) {
    init(); if (!ac) return;
    const n = SONGS[name] ? name : fallback;
    if (!n || song === SONGS[n]) return;
    playSynth(n);
  }
  function stop() { stopSynth(); }

  // Offline mix for trailers/recordings: music segments [{song, t0, t1, fadeOut}] and sound effects [{name, t}].
  async function renderMix(duration, segs, fxs) {
    const saved = { ac, master, music, sfx, noise, pulse25, pulse12, echoDelay, song, stepIdx, nextStep };
    ac = new OfflineAudioContext(2, Math.ceil(duration * 48000), 48000);
    buildGraph(0.7);
    try {
      for (const sg of segs) {
        song = SONGS[sg.song]; stepIdx = sg.fromStep || 0; nextStep = sg.t0;
        echoDelay.delayTime.setValueAtTime(Math.min(0.6, 3 * 60 / song.bpm / 4), sg.t0);
        schedule(sg.t1); song = null;
      }
      // music bus envelope: fade at segment ends that ask for it
      const mg = music.gain, base = 0.3; mg.setValueAtTime(base, 0);
      for (const sg of segs) {
        if (sg.fadeIn) { mg.setValueAtTime(0.0001, sg.t0); mg.linearRampToValueAtTime(base, sg.t0 + sg.fadeIn); }
        if (sg.fadeOut) { mg.setValueAtTime(base, sg.t1 - sg.fadeOut); mg.linearRampToValueAtTime(0.0001, sg.t1); mg.setValueAtTime(base, sg.t1 + 0.001); }
      }
      for (const f of fxs) { try { FX[f.name](f.t); } catch (e) {} }
      const buf = await ac.startRendering();
      return [buf.getChannelData(0), buf.getChannelData(1)];
    } finally { ({ ac, master, music, sfx, noise, pulse25, pulse12, echoDelay, song, stepIdx, nextStep } = saved); }
  }

  // ---------- sound effects ----------
  const FX = {
    jump: t => osc('p25', 330, t, 0.16, 0.35, sfx, { to: 880, slide: 0.14 }),
    spin: t => { osc('p12', 500, t, 0.12, 0.25, sfx, { to: 1400 }); hit(t, 0.12, 0.2, sfx, 'bandpass', 3000); },
    vinyl: t => { osc('p25', 1318, t, 0.05, 0.25, sfx); osc('p25', 1975, t + 0.05, 0.16, 0.25, sfx); },
    tape: t => { [988, 1318, 1568, 1976].forEach((f, i) => osc('p25', f, t + i * 0.045, 0.08, 0.22, sfx)); },
    cart: t => { [784, 988, 1175, 1568, 1976].forEach((f, i) => osc('p25', f, t + i * 0.05, 0.1, 0.22, sfx)); },
    gold: t => { [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) => osc('p25', f, t + i * 0.06, 0.18, 0.25, sfx, { vib: true })); },
    stomp: t => { osc('square', 260, t, 0.1, 0.3, sfx, { to: 90 }); hit(t, 0.08, 0.3, sfx, 'lowpass', 1200); },
    pop: t => { hit(t, 0.25, 0.4, sfx, 'lowpass', 2500); osc('square', 140, t, 0.2, 0.25, sfx, { to: 40 }); },
    bump: t => osc('triangle', 180, t, 0.08, 0.5, sfx, { to: 110 }),
    brick: t => { hit(t, 0.3, 0.5, sfx, 'lowpass', 1800); osc('square', 120, t, 0.15, 0.2, sfx, { to: 50 }); },
    spring: t => osc('p25', 220, t, 0.35, 0.35, sfx, { to: 1100, slide: 0.3, vib: true }),
    dash: t => { osc('sawtooth', 200, t, 0.3, 0.18, sfx, { to: 1600, slide: 0.25 }); hit(t, 0.3, 0.15, sfx, 'highpass', 2000); },
    charge: t => osc('sawtooth', 300 + Math.random() * 60, t, 0.14, 0.18, sfx, { to: 1200, slide: 0.12 }),
    release: t => { osc('sawtooth', 900, t, 0.25, 0.2, sfx, { to: 200, slide: 0.22 }); hit(t, 0.25, 0.25, sfx, 'bandpass', 1500); },
    skid: t => hit(t, 0.12, 0.2, sfx, 'bandpass', 900),
    power: t => { for (let i = 0; i < 10; i++) osc('p25', hz(60 + i * 2 + (i % 2) * 5), t + i * 0.04, 0.06, 0.2, sfx); },
    hurt: t => { osc('square', 600, t, 0.35, 0.3, sfx, { to: 120, slide: 0.35 }); },
    scatter: t => { for (let i = 0; i < 6; i++) osc('p25', 1600 - i * 120, t + i * 0.03, 0.06, 0.18, sfx); },
    die: t => { osc('p25', 700, t, 0.12, 0.3, sfx); osc('p25', 500, t + 0.15, 0.6, 0.3, sfx, { to: 80, slide: 0.6 }); },
    oneup: t => { [659, 784, 1318, 1046, 1175, 1568].forEach((f, i) => osc('p25', f, t + i * 0.08, 0.1, 0.25, sfx)); },
    shoot: t => osc('p12', 900, t, 0.1, 0.22, sfx, { to: 300 }),
    check: t => { [784, 1046, 1318, 1568].forEach((f, i) => osc('triangle', f, t + i * 0.07, 0.15, 0.3, sfx)); },
    select: t => osc('p25', 880, t, 0.06, 0.2, sfx),
    ping: t => osc('sine', 1760, t, 0.08, 0.12, sfx, { to: 1500 }),
    confirm: t => { osc('p25', 660, t, 0.07, 0.25, sfx); osc('p25', 1320, t + 0.07, 0.14, 0.25, sfx); },
    card: t => { for (let i = 0; i < 4; i++) osc('triangle', 1200 + i * 200, t + i * 0.03, 0.05, 0.2, sfx); },
    boom: t => { hit(t, 0.6, 0.6, sfx, 'lowpass', 600); osc('sine', 120, t, 0.5, 0.5, sfx, { to: 30, slide: 0.5 }); },
    bosshit: t => { osc('square', 200, t, 0.25, 0.35, sfx, { to: 60 }); hit(t, 0.2, 0.4, sfx, 'bandpass', 800); },
    splash: t => { hit(t, 0.35, 0.3, sfx, 'highpass', 1400); osc('sine', 500, t, 0.15, 0.15, sfx, { to: 180 }); },
    swim: t => osc('sine', 260, t, 0.14, 0.16, sfx, { to: 620 }),
    zap: t => osc('sawtooth', 1400, t, 0.2, 0.15, sfx, { to: 300 }),
    pause: t => { osc('p25', 988, t, 0.06, 0.2, sfx); osc('p25', 784, t + 0.08, 0.06, 0.2, sfx); }
  };
  let lastFx = {};
  function fx(name) {
    if (!ac || muted) return;
    const now = ac.currentTime;
    if (lastFx[name] && now - lastFx[name] < 0.03) return;
    lastFx[name] = now;
    try { FX[name](now + 0.005); } catch (e) {}
  }
  function toggleMute() {
    muted = !muted; try { localStorage.setItem('retro_mute', muted ? '1' : '0'); } catch (e) {}
    if (master) master.gain.value = muted ? 0 : 0.7; return muted;
  }
  // position of the playing song in beats (null when nothing plays)
  function beatPos(name) { return song && ac && song === SONGS[name] ? (ac.currentTime - songT0) * song.bpm / 60 : null; }
  return { init, play, stop, fx, beatPos, toggleMute, renderMix, get muted() { return muted; }, get current() { return song; } };
})();
