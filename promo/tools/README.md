# Trailer tooling

Rebuilds `promo/trailer.mp4` (1080p60) from the live game.

1. Serve the repo root: `python3 -m http.server 8765`
2. `node trailer.js preview` writes 3 stills per shot for checking; `node trailer.js full` records every frame
   through the game's `?capture` hooks, renders the music + SFX offline (`Sound.renderMix`) and writes `trailer.mp4`.
3. Voiceover: lines and their start times are in `vo/lines.json` (ElevenLabs, voice "Brian").
   Put the trimmed `l01.wav`… next to `mix.py`, then `python3 mix.py trailer.mp4 trailer_vo.mp4`
   to mix them in with the music ducked under the voice.

Shots, captions and timing live at the top of `trailer.js`.
