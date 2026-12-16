# The Adventures of Retro

An HD-2D side-scrolling platformer: Sonic-style momentum (slopes, loops, spin dash, springs, dash pads)
meets SMB3-style structure (mystery boxes, bricks, power-ups, stompable enemies, goal roulette card).
Retro the werewolf must save Nostalgia by recovering vinyls, cassettes and cartridges.

## Run locally
Any static server works:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Controls
- Move: Arrows / A D · gamepad stick or D-pad
- Jump: Space / Z (jump again in the air for a Groove Spin)
- Roll: hold Down while running · Spin dash: hold Down while still, tap Jump, release Down
- Throw vinyl (with the Mixtape power-up): X / Shift
- Pause: Enter / Esc · Mute: M
- Touch controls appear automatically on phones and tablets.
- Every key can be changed from **Controls** on the title menu (two keys per action, saved in the browser under `retro_keys`).

## Layout
- `index.html` — page shell, loader, touch controls
- `js/game.js` — engine, physics, rendering, HUD, menus and game flow
- `js/levels.js` — level builder + 15 stages in 3 worlds:
  - World 1: Groove Hills, Cassette Canyon (Arcade Brute boss), Neon Arcade, Frosty Floppy Peaks (ice physics), Cartridge Castle (lava, Glitch King boss)
  - World 2: Boombox Beach, Walkman Waves, Jukebox Jungle, Bassline Bayou, Pressing Plant (lava, Press-O-Tron boss)
  - World 3: VHS Haunt, Rewind Manor, Synth Space Station (low gravity), Starfield Stereo (low gravity), Glitch Core (lava, Glitch King MAX final boss)
  - Stages 6–15 are built from a per-stage recipe of tested sections (`GEN` in levels.js) with a fixed seed, so they are the same every time
- `js/audio.js` — streamed soundtrack (one looping track per level, world map, title and boss in `assets/music/`), plus procedural chiptune jingles and sound effects (WebAudio)
- `assets/` — generated art (fal.ai FLUX schnell / nano-banana edit, background-removed with BiRefNet)

The game is plain HTML5 canvas with no build step, so it can be wrapped with Electron or similar for Steam later.
