# The Adventures of Retro

An HD-2D side-scrolling platformer: Sonic-style momentum (slopes, loops, spin dash, springs, dash pads)
meets SMB3-style structure (Play blocks, record crates, power-ups, stompable enemies, goal roulette card).
Retro the werewolf must save Nostalgia by recovering vinyls, cassettes and cartridges.

**Goal card:** the card on the goal pole cycles vinyl / cassette / cartridge. It pays 5 / 15 / 30 vinyls,
and every 3 cards form a set shown on the results screen: three of a kind = 2 extra lives, one of each = 1 extra life.

**Story intro:** *Start adventure* plays a 97-second narrated cinematic (`assets/intro.webm`, with `assets/intro.mp4` as fallback). After 5 seconds any key or tap skips it; if the video can't play, the text story is shown instead. The 1080p cut is `promo/intro.mp4`, and the tools that made it are in `promo/tools/intro/`.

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
- World map: every world has a side trail to the RETROITIS store; walk onto it with the arrow key that points at the store, then Enter / Jump to go in (or tap the store)
- Pause: Enter / Esc · Mute: M
- Touch controls appear automatically on phones and tablets.
- Every key can be changed from **Controls** on the title menu (two keys per action, saved in the browser under `retro_keys`).

## Layout
- `index.html` — page shell, loader, touch controls
- `js/game.js` — engine, physics, rendering, HUD, menus and game flow
- `js/levels.js` — level builder + 55 stages in 11 worlds, plus a secret 12th:
  - World 1: Groove Hills, Cassette Canyon (Arcade Brute boss), Neon Arcade, Frosty Floppy Peaks (ice physics), Cartridge Castle (lava, Glitch King boss)
  - World 2: Boombox Beach, Walkman Waves, Jukebox Jungle, Bassline Bayou, Pressing Plant (lava, Press-O-Tron boss)
  - World 3: VHS Haunt, Rewind Manor, Synth Space Station (low gravity), Starfield Stereo (low gravity), Glitch Core (lava, Glitch King MAX final boss)
  - World 4 Neo Retro City: Skate Park Plaza (grind rails), Mixtape Metro (zip-lines, subway trains, commuter cars), Rooftop Radio, Laser Disco (portals), Mega Mall Mayhem (mine carts, MALL-BOT 3000 boss)
  - World 5 Wild Frontier: Crystal Caverns (ropes), Volcano Vinyl (sinking rafts, meteor showers), Thunder Tape Peaks (gusting wind, lightning), Pyramid of Pong (timed switch gates), Sky Fortress Fidelity (Ferris wheels, fans, CAPTAIN STATIC boss)
  - World 6 The Source: 8-Bit Badlands (dimension rifts), Speedrun Circuit (launch rings), Tower of Tapes (wall jumps), Pixel Paint Studio (speed and bounce paint), The Source Code (lava, NULL EMPEROR final boss)
  - World 7 Coral Cassette Sea: Kelp Kassette Forest (currents, bubble columns), Sunken Arcade (sea mines), Geyser Grotto, Pearl Pipeline (rapids), Leviathan Lagoon (TIDE TYRANT boss)
  - World 8 Toy Box Town: Building Block Boulevard (jack-in-the-boxes), Domino Dash (falling dominoes), Wind-Up Workshop (wind-up platforms), Bouncy Ball Bay, Toy Tyrant Tower (GENERAL WIND-UP boss)
  - World 9 Candy Carnival: Cotton Candy Clouds (pop balloons), Coaster Canyon (roller coaster), Funhouse Mirrors, Popcorn Pavilion (popper pistons), Ringmaster's Big Top (RINGMASTER RAZZLE boss)
  - World 10 Dino Disc Valley: Fern Fossil Forest (pterodactyl rides), Tar Pit Turntables, Boulder Run, Stomping Grounds (stomp quakes), Rex's Volcano Den (REX RECORDER boss)
  - World 11 Clockwork Cosmos: Gearwork Galaxy (rotating clock hands), Pendulum Planet, Time Freeze Tower (time-freeze switches), Hourglass Highway, The Final Second (CHRONO CURATOR final boss)
  - World 12 The B-Side (secret): B-Side Boulevard, Static Speedway, Toy Box Overdrive, Echo Carnival, The Final Remix (GLITCH RETRO true final boss). These are remixes of mechanics from every world, with remixed music. Unlock it by beating the CHRONO CURATOR with all 165 golden carts from stages 1–55; the path then continues off the top of the World 11 map
  - Every stage has a harder second half; stages 6–55 (and the World 1 extensions) are built from a per-stage recipe of tested sections (`GEN` in levels.js) with a fixed seed, so they are the same every time
- `js/world1.js`, `js/world2.js`, `js/world3.js`, `js/world456.js`, `js/world711.js` — per-world mechanics and enemies (world456.js holds every World 4–6 mechanic, world711.js every World 7–11 mechanic)
- `js/foes711.js` — the World 7–11 monsters each get their own behaviour: fish lunge, puffers spike up, squids ink, toy soldiers fire in squads on the beat, wind-up mice, popcorn bursts, balloon dogs, raptors that pounce when your back is turned, charging trikes, cuckoo clocks, orbiting gearbots and flipping hourglasses. From World 2 on, later stages add gold-glowing ELITE monsters (two stomps, +5 vinyls)
- `js/minigames.js` — Arcade cabinets (one per stage from stage 2; stand on one and press Down): Vinyl Catch, Needle Drop and Tape Rewind. Also holds the Mixtape Bonus rhythm stage (unlock it per world with 15/15 golden carts and play it on the arcade cabinet in the RETROITIS store; the first clear gives a 1UP)
- `js/shop.js` — RETROITIS, Rocco & Angel's game store, reached by a side trail on every world map. Inside, Retro walks the shop floor: Rocco's counter sells extra lives, the Lucky Star, Card Picker (goal card spins slowly on your next clear), Checkpoint Tape (hold Down 1s to save anywhere), Spare Mixtape (start in GROOVE), Shield Cassette (bubble blocks one hit), Gold Cart Radar (HUD beeps near golden carts) and the Vinyl Magnet; Angel's jacket rack sells jacket colours (in World 2 Katelyn runs the rack instead; in World 3 Damien runs the counter and Katelyn the rack; in World 4 Michael runs the rack); the jukebox plays songs from every stage you've reached; and the arcade cabinet runs that world's Mixtape Bonus. Banked vinyls pay for everything
- `js/audio.js` — original chiptune soundtrack (a song for every level, world map, title and boss) and sound effects, synthesized live with WebAudio
- `assets/` — generated art (fal.ai FLUX schnell / nano-banana edit, background-removed with BiRefNet)

The game is plain HTML5 canvas with no build step, so it can be wrapped with Electron or similar for Steam later.
