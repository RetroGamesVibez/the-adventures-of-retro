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

## Layout
- `index.html` — page shell, loader, touch controls
- `js/game.js` — engine, physics, rendering, HUD, menus and game flow
- `js/levels.js` — level builder + 5 stages: Groove Hills, Cassette Canyon (Arcade Brute boss), Neon Arcade, Frosty Floppy Peaks (ice physics), Cartridge Castle (lava, Glitch King final boss)
- `js/audio.js` — procedural chiptune music and sound effects (WebAudio)
- `assets/` — generated art (fal.ai FLUX schnell / nano-banana edit, background-removed with BiRefNet)

The game is plain HTML5 canvas with no build step, so it can be wrapped with Electron or similar for Steam later.
