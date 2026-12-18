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
- `js/levels.js` — level builder + 30 stages in 6 worlds:
  - World 1: Groove Hills, Cassette Canyon (Arcade Brute boss), Neon Arcade, Frosty Floppy Peaks (ice physics), Cartridge Castle (lava, Glitch King boss)
  - World 2: Boombox Beach, Walkman Waves, Jukebox Jungle, Bassline Bayou, Pressing Plant (lava, Press-O-Tron boss)
  - World 3: VHS Haunt, Rewind Manor, Synth Space Station (low gravity), Starfield Stereo (low gravity), Glitch Core (lava, Glitch King MAX final boss)
  - World 4 Neo Retro City: Skate Park Plaza (grind rails), Mixtape Metro (zip-lines, subway trains, commuter cars), Rooftop Radio, Laser Disco (portals), Mega Mall Mayhem (mine carts, MALL-BOT 3000 boss)
  - World 5 Wild Frontier: Crystal Caverns (ropes), Volcano Vinyl (sinking rafts, meteor showers), Thunder Tape Peaks (gusting wind, lightning), Pyramid of Pong (timed switch gates), Sky Fortress Fidelity (Ferris wheels, fans, CAPTAIN STATIC boss)
  - World 6 The Source: 8-Bit Badlands (dimension rifts), Speedrun Circuit (launch rings), Tower of Tapes (wall jumps), Pixel Paint Studio (speed and bounce paint), The Source Code (lava, NULL EMPEROR final boss)
  - Stages 6–30 are built from a per-stage recipe of tested sections (`GEN` in levels.js) with a fixed seed, so they are the same every time
- `js/world1.js`, `js/world2.js`, `js/world3.js`, `js/world456.js` — per-world mechanics and enemies (world456.js holds every World 4–6 mechanic)
- `js/audio.js` — original chiptune soundtrack (a song for every level, world map, title and boss) and sound effects, synthesized live with WebAudio
- `assets/` — generated art (fal.ai FLUX schnell / nano-banana edit, background-removed with BiRefNet)

The game is plain HTML5 canvas with no build step, so it can be wrapped with Electron or similar for Steam later.
