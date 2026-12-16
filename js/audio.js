// The Adventures of Retro — procedural chiptune audio (WebAudio, no files)
'use strict';
const Sound = (() => {
  let ac = null, master, music, sfx, noise, pulse25, pulse12;
  let song = null, songStart = 0, nextStep = 0, stepIdx = 0, timer = null, muted = false;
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
    const comp = ac.createDynamicsCompressor();
    master = ac.createGain(); master.gain.value = muted ? 0 : 0.7;
    comp.connect(master); master.connect(ac.destination);
    music = ac.createGain(); music.gain.value = 0.3; music.connect(comp);
    sfx = ac.createGain(); sfx.gain.value = 0.42; sfx.connect(comp);
    // little echo on music for that "HD" sheen
    const dl = ac.createDelay(); dl.delayTime.value = 0.21;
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
      l.frequency.value = 5.5; lg.gain.value = f * 0.012; l.connect(lg); lg.connect(o.frequency);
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
  function drum(k, t) {
    if (k === 'k') { osc('sine', 160, t, 0.12, 0.9, music, { to: 45, slide: 0.12, r: 0.05 }); }
    else if (k === 's') { hit(t, 0.16, 0.5, music, 'bandpass', 1800); osc('triangle', 220, t, 0.06, 0.25, music, { to: 120 }); }
    else if (k === 'h') { hit(t, 0.04, 0.18, music, 'highpass', 7000); }
    else if (k === 'o') { hit(t, 0.18, 0.16, music, 'highpass', 6000); }
  }

  // ---------- songs (all original) ----------
  const CH = { '': [0, 4, 7], m: [0, 3, 7], 7: [0, 4, 7, 10], m7: [0, 3, 7, 10], sus: [0, 5, 7] };
  function chord(name, oct) {
    const m = name.match(/^([A-G][#b]?)(.*)$/);
    const root = midi(m[1] + oct);
    return (CH[m[2]] || CH['']).map(x => root + x);
  }
  function parseLine(s) { // tokens per 16th step: note, '-' hold, '.' rest
    const tk = s.trim().split(/\s+/), ev = [];
    tk.forEach((t, i) => {
      if (t === '-') { if (ev.length && ev[ev.length - 1].open) ev[ev.length - 1].len++; }
      else if (t === '.') { if (ev.length) ev[ev.length - 1].open = false; }
      else ev.push({ step: i, m: midi(t), len: 1, open: true });
    });
    const map = {}; ev.forEach(e => map[e.step] = e); return { map, len: tk.length };
  }
  const SONGS = {
    title: {
      bpm: 108, chords: ['C', 'Am', 'F', 'G', 'C', 'Am', 'F', 'G'], bass: 'r . . . 5 . r . o . . . 5 . 3 .',
      drums: 'k . h . s . h . k . h k s . h h', arp: true, leadType: 'p25',
      lead: `E5 - - - G5 - C6 - - - B5 - G5 - - - A5 - - - C6 - E6 - - - D6 - C6 - - -
             F5 - A5 - C6 - - - A5 - C6 - F6 - E6 - D6 - - - B5 - G5 - - - A5 - B5 - - -
             E6 - - - D6 - C6 - - - G5 - E5 - - - A5 - - - B5 - C6 - - - E6 - D6 - - -
             C6 - A5 - F5 - A5 - D6 - - - C6 - - - B5 - - - - - G5 - A5 - B5 - D6 - - -`
    },
    l1: {
      bpm: 148, chords: ['F', 'Dm', 'Bb', 'C', 'F', 'Am', 'Bb', 'C'], bass: 'r . o r . r 5 . r . o r . 5 o 5',
      drums: 'k . h k s . h . k . h k s . h s', arp: true, leadType: 'p25',
      lead: `C5 - F5 - A5 - C6 - . . A5 - C6 - D6 - C6 - A5 - F5 - . . D5 - F5 - A5 - . .
             Bb5 - - - A5 - Bb5 - D6 - - - C6 - Bb5 - A5 - G5 - - - E5 - G5 - - - C6 - - -
             C5 - F5 - A5 - C6 - . . F6 - E6 - D6 - C6 - - - A5 - E5 - . . A5 - C6 - E6 -
             D6 - - - Bb5 - F5 - D6 - - - C6 - Bb5 - C6 - - - - - . . E5 - G5 - Bb5 - C6 -`
    },
    l2: {
      bpm: 124, chords: ['Am', 'Am', 'F', 'G', 'Am', 'Am', 'Dm', 'E'], bass: 'r . r o . r . 5 r . r o . 3 5 .',
      drums: 'k . h . s . h k . k h . s . h h', arp: true, leadType: 'p12',
      lead: `A4 - . C5 E5 - . A5 - . G5 - E5 - . . D5 - E5 - . . C5 - A4 - . . . . E5 -
             F5 - - - A5 - C6 - - - A5 - F5 - . . G5 - - - B5 - D6 - - - B5 - G5 - . .
             A5 - . G5 A5 - C6 - . B5 A5 - E5 - . . C6 - B5 - A5 - G5 - E5 - . . . . . .
             D5 - F5 - A5 - D6 - - - C6 - A5 - . . E5 - G#5 - B5 - E6 - - - D6 - B5 - G#5 -`
    },
    l3: {
      bpm: 132, chords: ['Am', 'F', 'C', 'G', 'Am', 'F', 'Dm', 'E'], bass: 'r r o r r o r 5 r r o r r o 5 o',
      drums: 'k . h . s . h . k . h k s . h o', arp: true, leadType: 'p25',
      lead: `E5 - - - A5 - - - C6 - B5 - A5 - G5 - F5 - - - A5 - C6 - F6 - - - E6 - C6 -
             G5 - - - C6 - E6 - G6 - - - E6 - C6 - D6 - - - B5 - G5 - D6 - - - B5 - . .
             A5 - C6 - E6 - A6 - - - G6 - E6 - . . F6 - E6 - C6 - A5 - - - C6 - F6 - . .
             D6 - - - F6 - A6 - - - F6 - D6 - . . E6 - - - G#5 - B5 - E6 - - - - - . .`
    },
    l4: {
      bpm: 112, chords: ['D', 'Bm', 'G', 'A', 'D', 'F#m', 'G', 'A'], bass: 'r . 5 . o . 5 . r . 5 . o . 5 .',
      drums: 'k . . h s . . h k . k h s . . h', arp: true, leadType: 'triangle',
      lead: `F#5 - - - A5 - D6 - - - C#6 - A5 - - - B5 - - - D6 - F#6 - - - E6 - D6 - - -
             G5 - B5 - D6 - - - B5 - D6 - G6 - F#6 - E6 - - - C#6 - A5 - - - B5 - C#6 - - -
             F#6 - - - E6 - D6 - - - A5 - F#5 - - - A5 - - - C#6 - F#6 - - - A6 - F#6 - - -
             D6 - B5 - G5 - B5 - E6 - - - D6 - - - C#6 - - - - - A5 - B5 - C#6 - E6 - - -`
    },
    l5: {
      bpm: 150, chords: ['Em', 'Em', 'C', 'B', 'Em', 'Em', 'Am', 'B'], bass: 'r r r o r r 5 r r r r o r 5 o r',
      drums: 'k h s h k k s h k h s h k s s s', arp: false, leadType: 'p12',
      lead: `E5 - G5 - B5 - - - A5 - G5 - F#5 - E5 - . . E5 - G5 - B5 - E6 - - - D6 - B5 -
             C6 - - - E6 - - - G6 - - - E6 - C6 - B5 - - - D#6 - - - F#6 - - - D#6 - B5 -
             E6 - D6 - B5 - G5 - E5 - G5 - B5 - E6 - G6 - F#6 - E6 - D6 - B5 - - - . . . .
             A5 - C6 - E6 - A6 - G6 - E6 - C6 - A5 - B5 - D#6 - F#6 - B6 - A6 - F#6 - D#6 - B5 -`
    },
    l6: {
      bpm: 128, chords: ['G', 'Em', 'C', 'D', 'G', 'Bm', 'C', 'D'], bass: 'r . 5 r . o 5 . r . 5 r . o 5 .',
      drums: 'k . h k s . h h k . h k s . h s', arp: true, leadType: 'p25',
      lead: `B4 - D5 - G5 - . B5 - . A5 G5 - E5 - . E5 - G5 - B5 - . E6 - . D6 B5 - G5 - .
             C5 - E5 - G5 - . C6 - . B5 A5 - G5 - . D5 - F#5 - A5 - . D6 - . C6 A5 - F#5 - .
             G5 - - - B5 - D6 - . . B5 - G5 - - - F#5 - - - B5 - D6 - . . F#6 - D6 - - -
             E6 - D6 - C6 - G5 - E5 - G5 - C6 - . . D6 - - - A5 - F#5 - D5 - . . . . . .`
    },
    l7: {
      bpm: 116, chords: ['Dm', 'Bb', 'Gm', 'A', 'Dm', 'F', 'Gm', 'A'], bass: 'r . . r . . 5 . r . . r . 5 . .',
      drums: 'k . . h s . . h k . . h s . h .', arp: true, leadType: 'triangle',
      lead: `D5 - - - F5 - A5 - - - G5 - F5 - E5 - D5 - - - . . Bb4 - D5 - F5 - Bb5 - - -
             G5 - - - Bb5 - D6 - - - C6 - Bb5 - A5 - C#6 - - - A5 - E5 - . . C#5 - E5 - A5 -
             F5 - E5 - D5 - A4 - . . D5 - F5 - A5 - C6 - - - A5 - F5 - . . A5 - C6 - F6 -
             D6 - C6 - Bb5 - G5 - D5 - G5 - Bb5 - D6 - C#6 - - - - - E5 - A5 - - - . . . .`
    },
    boss: {
      bpm: 168, chords: ['Am', 'Am', 'Bb', 'Bb', 'Am', 'Am', 'E', 'E'], bass: 'r r o r r o r 5 r r o r 5 o r 5',
      drums: 'k h s h k k s h k h s h k k s s', arp: false, leadType: 'p12',
      lead: `A5 - E5 - A5 - C6 - B5 - A5 - E5 - . . A5 - E5 - A5 - D6 - C6 - B5 - G5 - . .
             Bb5 - F5 - Bb5 - D6 - C6 - Bb5 - F5 - . . Bb5 - F5 - Bb5 - F6 - E6 - D6 - Bb5 - . .
             A5 - E5 - A5 - C6 - B5 - A5 - E5 - . . A5 - C6 - E6 - A6 - G6 - E6 - C6 - . .
             G#5 - E5 - B4 - E5 - G#5 - B5 - E6 - . . D6 - B5 - G#5 - E5 - D5 - B4 - G#4 - . .`
    },
    clear: {
      bpm: 160, once: true, chords: ['C', 'F', 'G', 'C'], bass: 'r . . . r . . . r . . . r . . .',
      drums: 'k . . . s . . . k . k . s . s s', arp: true, leadType: 'p25',
      lead: `G5 - C6 - E6 - G6 - - - E6 - - - A5 - C6 - F6 - A6 - - - F6 - - - B5 - D6 - G6 - B6 - - - G6 - - - C7 - - - - - - - - - - - . . . .`
    },
    over: {
      bpm: 90, once: true, chords: ['Am', 'F', 'Dm', 'E'], bass: 'r . . . . . . . r . . . . . . .',
      drums: '. . . . . . . . . . . . . . . .', arp: false, leadType: 'triangle',
      lead: `E5 - - - C5 - - - A4 - - - - - - - F5 - - - D5 - - - A4 - - - - - - - D5 - - - F5 - - - A4 - - - - - - - G#4 - - - B4 - - - E4 - - - - - - -`
    }
  };
  for (const k in SONGS) {
    const s = SONGS[k]; s.L = parseLine(s.lead); s.D = s.drums.split(/\s+/); s.B = s.bass.split(/\s+/);
    s.steps = Math.max(s.L.len, s.chords.length * 16);
  }
  // world-map songs: calmer, slower takes on each world's own tune
  for (const [k, base] of [['map1', 'l1'], ['map2', 'l6'], ['map3', 'l7']]) {
    const b = SONGS[base];
    SONGS[k] = Object.assign({}, b, { bpm: Math.round(b.bpm * 0.78), leadType: 'triangle', D: 'k . . . . . h . . . k . . . h .'.split(' '), B: 'r . . . . . 5 . r . . . o . . .'.split(' ') });
  }

  function schedule() {
    if (!song || !ac) return;
    const sp = 60 / song.bpm / 4;
    while (nextStep < ac.currentTime + 0.18) {
      const i = stepIdx % song.steps, t = nextStep, bar = Math.floor(i / 16), s16 = i % 16;
      if (song.once && stepIdx >= song.steps) { stop(); return; }
      const ch = chord(song.chords[bar % song.chords.length], 3);
      const e = song.L.map[i];
      if (e) osc(song.leadType, hz(e.m), t, e.len * sp * 0.92, 0.2, music, { vib: e.len > 2, r: 0.08 });
      const b = song.B[s16];
      if (b && b !== '.') {
        const root = ch[0] - 12, m = b === 'r' ? root : b === 'o' ? root + 12 : b === '5' ? root + 7 : root + (ch[1] - ch[0]);
        osc('triangle', hz(m), t, sp * 1.6, 0.42, music, { r: 0.04 });
      }
      if (song.arp && (s16 % 2 === 0)) {
        const n = ch[(s16 / 2) % ch.length] + 12;
        osc('p12', hz(n), t, sp * 0.7, 0.045, music, { r: 0.03 });
      }
      const d = song.D[s16]; if (d && d !== '.') drum(d, t);
      nextStep += sp; stepIdx++;
    }
  }
  function playSynth(name) {
    if (!SONGS[name] || song === SONGS[name]) return;
    stopSynth(); song = SONGS[name]; stepIdx = 0; nextStep = ac.currentTime + 0.06;
    timer = setInterval(schedule, 30); schedule();
  }
  function stopSynth() { song = null; if (timer) clearInterval(timer); timer = null; }

  // ---------- streamed soundtrack ----------
  // Each file is a seamless loop of TRACKS[name] seconds (plus a short tail pad so the decoder never runs dry).
  const TRACKS = {"title": 46.0, "map1": 53.32, "map2": 50.99, "map3": 50.88, "boss": 45.6, "lv1": 64.29, "lv2": 45.23, "lv3": 51.41, "lv4": 47.22, "lv5": 57.47, "lv6": 45.42, "lv7": 52.09, "lv8": 48.09, "lv9": 53.99, "lv10": 46.47, "lv11": 51.7, "lv12": 48.43, "lv13": 45.01, "lv14": 49.96, "lv15": 50.74};
  const raw = {}, bufs = {};
  let trk = null, want = null, trackBus = null;
  function fetchTrack(n) {
    if (!raw[n]) raw[n] = fetch('assets/music/' + n + '.mp3').then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
    return raw[n];
  }
  function getBuf(n) {
    if (!bufs[n]) bufs[n] = fetchTrack(n).then(ab => new Promise((res, rej) => ac.decodeAudioData(ab.slice(0), res, rej)));
    bufs[n].catch(() => { delete bufs[n]; delete raw[n]; });
    return bufs[n];
  }
  function preload(names) { for (const n of [].concat(names)) if (TRACKS[n]) fetchTrack(n).catch(() => {}); }
  function startTrack(name, buf) {
    if (!trackBus) { trackBus = ac.createGain(); trackBus.gain.value = 0.62; trackBus.connect(master); }
    const t = ac.currentTime, g = ac.createGain(), s = ac.createBufferSource();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.6); g.connect(trackBus);
    s.buffer = buf; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(TRACKS[name], buf.duration);
    s.connect(g); s.start(t); trk = { name, s, g };
  }
  function fadeTrack() {
    if (!trk) return; const { s, g } = trk, t = ac.currentTime;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.3);
    try { s.stop(t + 0.35); } catch (e) {}
    trk = null;
  }
  // play(name[, fallback]): a streamed track when one exists, otherwise (or if it fails to load) the synth song
  function play(name, fallback) {
    init(); if (!ac) return;
    if (TRACKS[name]) {
      if (want === name) return;
      stop(); want = name;
      getBuf(name).then(buf => { if (want === name && !trk) startTrack(name, buf); })
        .catch(() => { if (want === name) { want = null; playSynth(fallback || name); } });
    } else { if (song === SONGS[name] && !want) return; stop(); playSynth(name); }
  }
  function stop() { want = null; fadeTrack(); stopSynth(); }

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
    confirm: t => { osc('p25', 660, t, 0.07, 0.25, sfx); osc('p25', 1320, t + 0.07, 0.14, 0.25, sfx); },
    card: t => { for (let i = 0; i < 4; i++) osc('triangle', 1200 + i * 200, t + i * 0.03, 0.05, 0.2, sfx); },
    boom: t => { hit(t, 0.6, 0.6, sfx, 'lowpass', 600); osc('sine', 120, t, 0.5, 0.5, sfx, { to: 30, slide: 0.5 }); },
    bosshit: t => { osc('square', 200, t, 0.25, 0.35, sfx, { to: 60 }); hit(t, 0.2, 0.4, sfx, 'bandpass', 800); },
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
  return { init, play, stop, fx, toggleMute, preload, get muted() { return muted; }, get current() { return song || want; } };
})();
